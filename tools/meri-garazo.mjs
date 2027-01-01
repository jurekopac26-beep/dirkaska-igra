// The garage's opening timed (Matej 5. 12. 2026, garaza/prednalaganje): the game loaded as on a phone (navigator.webdriver hidden, so
// the game preloads as for a player), the menu shown, then the car tapped after `cakaj` ms; from the tap to the garage shown (the frame
// visible, its scene on the car, Odpiram garažo gone). Also: the menu's own start (to window.__game and the menu drawn) and what the
// frame spent on its way (its scripts, Garage3D's build, the first picture).
//   node tools/meri-garazo.mjs [cakaj ms ...]      (default: 1500 and 12000)
//   MEM=2 node tools/meri-garazo.mjs              (navigator.deviceMemory as on a weak phone)
import { serve, launch, PROGA } from '../tests/browser/lib.mjs';
const waits = process.argv.slice(2).map(Number).filter(n => n >= 0); if (!waits.length) waits.push(1500, 12000);
const mem = process.env.MEM ? +process.env.MEM : 8;
const srv = await serve(), browser = await launch();
const T0 = Date.now(), log = (m) => console.error(((Date.now() - T0) / 1000).toFixed(1) + ' s · ' + m);   // (the stages on stderr, where a wait stops)
try {
  for (const cakaj of waits) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    await page.addInitScript(({ mem, PROGA }) => {
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
      Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => mem });
      for (const k of ['tdgp-defaults-v2', 'tdgp-defaults-v3', 'tdgp-defaults-v4', 'tdgp-defaults-v5', 'tdgp-nu1', 'tdgp-noadapt']) localStorage.setItem(k, '1');
      localStorage.setItem('tdgp-settings', JSON.stringify({ sound: 0, comm: 0, track: PROGA }));
      localStorage.setItem('tdgp-prvi', '1');
    }, { mem, PROGA });
    const t0 = Date.now();
    await page.goto(srv.base + '/index.html', { timeout: 180000 });
    await page.waitForFunction(() => window.__game && __game.screen && __game.screen !== 'none', null, { timeout: 180000 });
    const menuMs = Date.now() - t0; log('meni ' + menuMs + ' ms');
    await page.waitForTimeout(cakaj);
    const pre = await page.evaluate(() => { const f = document.getElementById('garaza'); const w = f && f.contentWindow; return !f ? 'ni začeta' : w.__garage ? 'pripravljena' : w.__garageEmbed ? 'samo skripte' : 'se nalaga'; });
    log('klik (' + pre + ')');
    // (timed in the page itself, performance.now(): from the tap to the first picture with the garage shown, the frame visible, its scene
    // built (__garage), Odpiram garažo gone and its loop on (__garageEmbed.shown); Playwright's own polling would add its delay)
    const odprtoMs = await page.evaluate(() => new Promise((res) => {
      const t0 = performance.now(); __game.onAction('menu-garage');
      const ok = () => { try { const f = document.getElementById('garaza'), w = f && f.contentWindow; return !!(f && !f.classList.contains('off') && w.__garage && w.__garageEmbed && w.__garageEmbed.shown && w.document.getElementById('g-load').classList.contains('done')); } catch (_) { return false; } };
      const chk = () => { if (ok()) requestAnimationFrame(() => res(Math.round(performance.now() - t0))); else requestAnimationFrame(chk); };
      requestAnimationFrame(chk); setTimeout(() => res(-1), 120000);
    }));
    const fr = page.frames().find(f => /garaza\.html/.test(f.url()));
    const fi = await fr.evaluate(() => { const n = performance.getEntriesByType('navigation')[0] || {}, R = performance.getEntriesByType('resource');
      const js = R.filter(r => /\.js(\?|$)/.test(r.name)), tx = R.filter(r => /\.(png|jpe?g|webp|glb|ktx2?)(\?|$)/.test(r.name));
      return { dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), js: js.length, jsKB: Math.round(js.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1024), tex: tx.length, prep: window.__garPrep || null }; });
    const draws = await page.evaluate(() => window.Render && Render.renderer ? Render.renderer.info.render.calls : null).catch(() => null);
    console.log(JSON.stringify({ mem, cakaj, menuMs, pre, odprtoMs, okvir: fi, draws, napake: errors.slice(0, 3) }));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
