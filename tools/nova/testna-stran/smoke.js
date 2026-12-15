// a browser smoke test of the separate test copy (Fizika Test V1): the page loads, the service worker's first-visit burst gets every
// file, /nova sets the physics and a quick dry race runs with the new model on Jezero and Toskana
// usage: node smoke.js <base url> [out.json]   (screenshots smoke-*.png next to out.json, else in the temp folder)
const { chromium } = require('playwright');
const fs = require('fs');

const BASE = (process.argv[2] || 'https://physics-test-v1.rra-test.workers.dev').replace(/\/+$/, '');
const OUT = process.argv[3] || '';
const SLIKE = OUT ? require('path').dirname(require('path').resolve(OUT)) : require('os').tmpdir();

async function visit(browser, path, opts) {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, serviceWorkers: opts.sw ? 'allow' : 'block' });
  ctx.setDefaultNavigationTimeout(180000);
  const page = await ctx.newPage();
  const log = { path, errors: [], bad: [], failed: [], n: 0, bytes: 0, byStatus: {} };
  const note = (r) => {
    log.n++; const s = r.status(); log.byStatus[s] = (log.byStatus[s] || 0) + 1;
    if (s >= 400) log.bad.push(s + ' ' + r.url().replace(BASE, ''));
  };
  page.on('response', note);
  ctx.on('serviceworker', (w) => { log.sw = w.url().replace(BASE, ''); });
  page.on('pageerror', (e) => log.errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push('console: ' + m.text() + ' @ ' + ((m.location() || {}).url || '').replace(BASE, '')); });
  page.on('requestfailed', (r) => { const why = (r.failure() || {}).errorText || ''; if (why !== 'net::ERR_ABORTED') log.failed.push(r.url().replace(BASE, '') + ' (' + why + ')'); });
  const t0 = Date.now();
  await page.goto(BASE + path, { timeout: 180000 });
  await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
  log.loadMs = Date.now() - t0;
  log.url = page.url().replace(BASE, '');
  return { ctx, page, log };
}

(async () => {
  const browser = await chromium.launch({
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const res = { base: BASE, date: new Date().toISOString(), visits: [] };
  try {
    // 1. first visit through /nova with the quick entry, the service worker on (as a tester's phone would do it)
    for (const proga of ['jezero', 'toskana']) {
      const { ctx, page, log } = await visit(browser, '/nova?proga=' + proga + '&avto=pico&vreme=suho&tekmeci=3&seme=7', { sw: proga === 'jezero' });
      // wait for the race the quick entry starts
      await page.waitForFunction((id) => { const g = window.__game; return !!(g.race && g.race.track && g.race.track.def.id === id); }, proga, { timeout: 180000 }).catch((e) => { log.errors.push('race did not start: ' + e.message.split('\n')[0]); });
      const st = await page.evaluate(async () => {
        const g = window.__game, out = {};
        try { out.settings = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'); } catch (_) { out.settings = 'unreadable'; }
        out.screen = g.screen; out.hasRace = !!g.race;
        if (!g.race) return out;
        const r = g.race, p = r.player || r.cars[0];
        out.track = r.track.def.id; out.cars = r.cars.length; out.car = p.model && p.model.id; out.assist = g.S.assist; out.sPhys = g.S.phys; out.phase = g.phase; out.phys = p.phys;
        out.nv1Before = p.nv1 ? { on: p.nv1.on, lat: p.nv1.lat, cls: p.nv1.c && p.nv1.c.cls } : null;
        let nan = false, vmax = 0; const t0 = performance.now();
        for (let i = 0; i < 40; i++) {
          g.sim(1, true); await new Promise((q) => requestAnimationFrame(q));
          for (const c of r.cars) if (!Number.isFinite(c.x) || !Number.isFinite(c.z) || !Number.isFinite(c.speed)) nan = true;
          vmax = Math.max(vmax, Math.abs(p.speed) * 3.6);
        }
        out.simMs = Math.round(performance.now() - t0); out.nan = nan; out.vmaxKmh = +vmax.toFixed(1);
        out.nv1After = p.nv1 ? { on: p.nv1.on, lat: p.nv1.lat, cls: p.nv1.c && p.nv1.c.cls, mu: p.nv1.c && p.nv1.c.mu } : null;
        out.lap = p.lap; out.dist = p.dist !== undefined ? +(+p.dist).toFixed(1) : null; out.raceTime = r.time !== undefined ? +(+r.time).toFixed(2) : null;
        out.rivalPhys = r.cars.filter((c) => c !== p).map((c) => c.phys + ':' + (c.nv1 ? c.nv1.on : '-')).join(' ');
        // which rivals drive a speed profile of their own car (the approved Race._prof change: the new model on a dry road) and not the race's own
        out.rivalOwnProf = r.cars.filter((c) => c !== p).map((c) => (c.vprof && c.vprof !== r.vprof ? 1 : 0)).join(''); out.playerOwnProf = !!(p.vprof && p.vprof !== r.vprof);
        return out;
      });
      log.state = st;
      if (proga === 'jezero') {
        // let the service worker finish saving the page (its first-visit burst), then count what it stored
        for (let k = 0; k < 90; k++) {
          const c = await page.evaluate(async () => { const ks = await caches.keys(); let n = 0; for (const k of ks) n += (await (await caches.open(k)).keys()).length; return { ks, n, ctl: !!navigator.serviceWorker.controller }; });
          log.cache = c; if (c.n >= 900) break; await page.waitForTimeout(2000);
        }
      }
      await page.screenshot({ path: SLIKE + '/smoke-' + proga + '.png' });
      res.visits.push(log); await ctx.close();
    }
    // 2. the plain address on a fresh profile (the game's own default physics, the first-visit flow): must load cleanly too
    {
      const { ctx, page, log } = await visit(browser, '/', { sw: false });
      log.state = await page.evaluate(() => { const g = window.__game; let s = null; try { s = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'); } catch (_) { } return { screen: g.screen, settingsPhys: s && s.phys, prvi: !!g.prvi }; });
      await page.screenshot({ path: SLIKE + '/smoke-root.png' });
      res.visits.push(log); await ctx.close();
    }
  } catch (e) { res.fatal = String(e && e.stack || e); }
  await browser.close();
  for (const v of res.visits) { v.bad = v.bad.slice(0, 30); v.failed = v.failed.slice(0, 30); v.errors = v.errors.slice(0, 30); }
  const txt = JSON.stringify(res, null, 1);
  if (OUT) fs.writeFileSync(OUT, txt);
  console.log(txt);
})();
