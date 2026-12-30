#!/usr/bin/env node
// Start dirke na telefonu (docs/telefon-start-dirke.md, PR #1422): koliko časa mine od tapa »Start« na izbrani progi do prve sličice dirke
// in kako dolga je najdaljša sličica vmes (zamrznitev: zaslon se ne osveži, dotik ne deluje). Profil Pixel 7 (ležeče, Playwright),
// CPU upočasnjen ×4 (CDP), programski WebGL. Prava zanka igre (rAF); merimo z lastnim rAF (razmik med sličicami) in z dolgimi opravili.
// Razčlenitev: getTrack, World.build, ogrevanje senčilnikov (Render.precompile), priprava dirke (newRace) do prve sličice.
//   node tools/start-dirke.mjs --izbor                  hitro, brez upočasnitve: čas nalaganja vseh pravih prog (izbor 5 najtežjih)
//   node tools/start-dirke.mjs [--proge=a,b,c] [--cpu=4] [--ponovi=1] [--izhod=pot.json]
// Igro iz druge mape (npr. main): GAME_ROOT=pot.
import { serve, launch, openGame, PROGA } from '../tests/browser/lib.mjs';
import { devices } from '../tests/lib/playwright.mjs';
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const IZBOR = process.argv.includes('--izbor'), CPU = +arg('cpu', 4), PON = +arg('ponovi', 1), IZHOD = arg('izhod', '');
const PROGE = arg('proge', 'nring,montreal,rbring,spa,bathurst').split(',');
const r0 = (x) => Math.round(x);
const PIXEL = devices['Pixel 7 landscape'];

async function izbor(browser, base) {
  const { page } = await openGame(browser, base + '/index.html', {}, { width: 844, height: 390 });
  const ids = await page.evaluate(() => Core.TRACKS.filter(d => !d.test && !d.pending && !d.variantOf).map(d => d.id));
  const out = [];
  for (const id of ids) {
    const r = await page.evaluate(async (id) => {
      const W = World, b0 = W.build; let wb = 0; W.build = function (...a) { const t = performance.now(); try { return b0.apply(this, a); } finally { wb = performance.now() - t; } };
      const g = window.__game; await new Promise((res) => { g.onAction('to-title'); setTimeout(() => { g.onAction('to-track'); setTimeout(res, 100); }, 100); });
      const c = document.querySelector(`[data-track="${id}"]`); if (!c) { W.build = b0; return null; }
      c.click(); g.onAction('start');
      for (let k = 0; k < 600 && !(g.race && g.race.track.def.id === id); k++) await new Promise(r => setTimeout(r, 50));
      W.build = b0; return { load: g.loadMs, world: wb };
    }, id);
    if (r) { out.push([id, r0(r.load), r0(r.world)]); console.log(id.padEnd(14), String(r0(r.load)).padStart(6), 'ms  World.build', r0(r.world)); }
  }
  out.sort((a, b) => b[1] - a[1]);
  console.log('\nnajtežje:', out.slice(0, 8).map(x => x[0] + ' ' + x[1]).join(', '));
}

async function ena(browser, base, id) {
  const { ctx, page, errors } = await openGame(browser, base + '/index.html', { track: PROGA }, PIXEL.viewport, { touch: true, context: { userAgent: PIXEL.userAgent, screen: PIXEL.screen, deviceScaleFactor: PIXEL.deviceScaleFactor, isMobile: true } });
  try {
    // na zaslon prog, kartica izbrana (brez upočasnitve), nato CPU ×4 in tap »Start«
    await page.evaluate(async (id) => {
      const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
      g.onAction('to-title'); await wait(300); g.onAction('to-track'); await wait(400);
      const c = document.querySelector(`[data-track="${id}"]`); if (!c) throw new Error('ni kartice ' + id); c.click(); await wait(300);
    }, id);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));
    const m = await page.evaluate(async (id) => {
      const g = window.__game, M = { parts: {}, frames: [], long: [], steps: [] };
      const lap = (name, obj, key) => { const f = obj[key]; obj[key] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { const d = performance.now() - t; M.parts[name] = (M.parts[name] || 0) + d; M.steps.push([name, Math.round(t - M.t0), Math.round(d)]); } }; return () => { obj[key] = f; }; };
      const un = [lap('World.build', World, 'build'), lap('World.step', World, 'step'), lap('buildWorld', Render, 'buildWorld'), lap('precompile', Render, 'precompile'), lap('attachRace', Render, 'attachRace')];
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) M.long.push([Math.round(e.startTime - M.t0), Math.round(e.duration)]); }).observe({ type: 'longtask' }); } catch (_) { }
      let first = 0, stop = false;
      const tick = (t) => { const now = performance.now(); M.frames.push(now - M.t0);
        if (!first && g.race && g.race.track.def.id === id && document.getElementById('loading').classList.contains('off') && g.phase !== 'title') first = now - M.t0;
        if (!stop) requestAnimationFrame(tick); };
      M.t0 = performance.now(); requestAnimationFrame(tick);
      g.onAction('start');
      for (let k = 0; k < 2400 && !first; k++) await new Promise(r => setTimeout(r, 50));
      await new Promise(r => setTimeout(r, 1500)); stop = true; un.forEach(f => f());
      // najdaljša sličica: največji razmik med zaporednimi rAF od tapa do 1 s po prvi sličici dirke
      let mx = 0, at = 0, prev = 0, over = 0; for (const f of M.frames) { if (f > first + 1000) break; if (f - prev > mx) { mx = f - prev; at = prev; } if (f - prev > 200) over += f - prev; prev = f; }
      return { first, maxFrame: mx, maxAt: at, over200: over, parts: M.parts, steps: M.steps, long: M.long.filter(x => x[1] >= 200) };
    }, id);
    return Object.assign(m, { errors });
  } finally { await ctx.close(); }
}

const srv = await serve(); const browser = await launch();
try {
  if (IZBOR) await izbor(browser, srv.base);
  else {
    const res = {};
    for (const id of PROGE) for (let p = 0; p < PON; p++) {
      const m = await ena(browser, srv.base, id);
      (res[id] = res[id] || []).push(m);
      const P = m.parts;
      console.log(`${id.padEnd(10)} do prve sličice ${r0(m.first)} ms · najdaljša sličica ${r0(m.maxFrame)} ms (pri ${r0(m.maxAt)}) · zamrznjeno (sličice > 200 ms) ${r0(m.over200)} ms · ` +
        `World.build ${r0((P['World.build'] || 0) + (P['World.step'] || 0))} (najdaljši kos ${r0(Math.max(0, ...m.steps.filter(x => x[0] === 'World.step' || x[0] === 'World.build').map(x => x[2])))}) · buildWorld ${r0(P.buildWorld || 0)} · precompile ${r0(P.precompile || 0)} · attachRace ${r0(P.attachRace || 0)}`);
      console.log('   koraki [ime, začetek, trajanje]:', JSON.stringify(m.steps), ' dolga opravila ≥200 ms:', JSON.stringify(m.long));
      if (m.errors.length) console.log('   napake:', m.errors.slice(0, 3).join(' | '));
    }
    if (IZHOD) fs.writeFileSync(IZHOD, JSON.stringify(res, null, 1));
  }
} finally { await browser.close(); await srv.close(); }
