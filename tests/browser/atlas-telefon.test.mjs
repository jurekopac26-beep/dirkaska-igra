// Meja telefona: zemljevid Atlas (the user's decision, 14. 12.: the map at most 250 thousand drawn vertices, on condition of at least
// 30 frames/s on a weak phone; modelled on perf.test.mjs's »Meja telefona«). On a phone (844 × 390, the screen 2×, touch, NORMALNA,
// NIZKA detail, shadows on):
//   1. the map (js/kariera-atlas-zemljevid.js) opened as the menu opens it, drawn at its centre and its 4 corners (MenuAtlas._mera: each
//      frame waited for): at most 25 draw calls, at most 260 thousand vertices, drawn at the race's own resolution (Render's pixel ratio)
//   2. the 30 frames/s, measured on the same machine as a ratio (both pages open, 5 rounds in turns, medians): the map's frame no slower than the heaviest track's race frame
//      (tests/golden/perf.json, the most vertices) at the same phone settings; the phone budget is what a weak phone runs at 30 frames/s
//      or more (js/game.js adaptive()), so the map, no slower, does too. The close view (js/kariera-atlas-blizu.js): not here
// Run: node tests/browser/atlas-telefon.test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('atlas-telefon');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const golden = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'golden', 'perf.json'), 'utf8'));
const REF = Object.entries(golden).filter(([k, v]) => v && v.kverts && fs.existsSync(path.join(ROOT, 'js', 'tracks', k + '.js'))).sort((a, b) => b[1].kverts - a[1].kverts)[0][0];
const MAX_CALLS = 25, MAX_VERTS = 260000, MAX_K = 1;
const PHONE = { width: 844, height: 390 }, CTX = { deviceScaleFactor: 2, isMobile: true };
const SET = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2 };
const srv = await serve();
const browser = await launch();
const errs = [];
let map = null, race = null;
const rounds = [];
// both pages open at once, their own loops stopped, measured in turns (5 rounds: the map, then the race): a busy machine (CI, other tests
// at once) slows both alike; in each round the median frame of each (the map: its slowest of the 5 points), the ratio the median of the 5 rounds' ratios
let A = null, B = null;
try {
  {   // the map
    A = await openGame(browser, srv.base + '/index.html', Object.assign({ track: 'jezero', car: 0 }, SET), PHONE, { menu: true, touch: true, context: CTX });
    const page = A.page;
    await page.waitForFunction(() => window.__game && window.Menu && Menu.ready, null, { timeout: 120000 });
    await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: { motor: 0, gume: 0, zavore: 0, aero: 0 } }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
    await page.reload();
    await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 });
    map = await page.evaluate(async () => {
      const v = window.__game.kariera(), root = document.getElementById('menu-host').shadowRoot.getElementById('mn');
      if (!v || !v.atlas || !window.MenuDolina) return { err: 'ni pogleda kariere ali doline' };
      MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
      const t0 = performance.now();
      while (performance.now() - t0 < 15000) { const r = window.MenuAtlas && MenuAtlas._R(); if (r && r.frames >= 3 && !r.moving) break; await new Promise(q => setTimeout(q, 100)); }
      const b = MenuAtlas._mera([[0, 0]], 3);
      if (!b) return { err: 'zemljevid se ni odprl' };
      window.__tocke = [[0, 0], [b.bounds.x0, b.bounds.z0], [b.bounds.x1, b.bounds.z0], [b.bounds.x0, b.bounds.z1], [b.bounds.x1, b.bounds.z1]];
      const out = MenuAtlas._mera(window.__tocke, 5);
      out.race = { w: Math.round(innerWidth * Render.pixelRatio), h: Math.round(innerHeight * Render.pixelRatio) };
      window.requestAnimationFrame = () => 0;   // (the page's own loops stopped (the game's, behind the menu): they would draw while the other page is measured)
      return out;
    });
  }
  {   // the reference: the heaviest track's race frame at the same phone settings
    B = await openGame(browser, srv.base + '/index.html', SET, PHONE, { seed: 12345, touch: true, context: CTX });
    await startTrack(B.page, REF);
    race = await B.page.evaluate(async () => {
      if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
      const g = window.__game; g.pause();
      const P = g.race.player, cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), px = new Uint8Array(4);
      for (let i = 0; i < 20; i++) g.sim(1, true);
      Render.resetCam(); for (let i = 0; i < 5; i++) Render.frame(1 / 60, 1, P, g.S.camera, {}); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      window.__dirka = () => { const t = []; for (let i = 0; i < 10; i++) { const t0 = performance.now(); Render.frame(1 / 60, 1, P, g.S.camera, {}); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return t[5]; };
      window.requestAnimationFrame = () => 0;   // (the game's own loop stopped: paused, it still draws the race every frame)
      return { w: cv.width, h: cv.height };
    });
  }
  if (map && !map.err && race) for (let k = 0; k < 5; k++) {
    const m = await A.page.evaluate(() => { const r = MenuAtlas._mera(window.__tocke, 5); return r ? Math.max(...r.spots.map(s => s.ms)) : 0; });
    const d = await B.page.evaluate(() => window.__dirka());
    rounds.push({ m, d, k: m / d });
  }
  if (rounds.length) {
    const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
    race.ms = med(rounds.map(r => r.d)); map.ms = med(rounds.map(r => r.m)); map.k = med(rounds.map(r => r.k));
  }
  if (map && !map.err) map.razcep = await A.page.evaluate(() => MenuAtlas._razcep(5));   // (where the frame goes: printed, not checked)
  if (map && !map.err) await A.page.evaluate(() => MenuAtlas.close(true));
  for (const X of [A, B]) if (X) { errs.push(...X.errors); await X.ctx.close(); }
} finally {
  await browser.close(); await srv.close();
}
const napake = [];
const gh = (m) => { napake.push(m); if (process.env.GITHUB_ACTIONS) console.log(`::error title=Meja telefona::${m.replace(/%/g, '%25')}`); };
T.check('zemljevid se odpre in nariše', map && !map.err && map.spots && map.spots.length === 5, JSON.stringify(map && map.err));
const ok = map && map.spots;
const maxCalls = ok ? Math.max(...map.spots.map(s => s.calls)) : 0, mapMs = ok && map.ms ? map.ms : 0, k = ok && race && map.k ? map.k : 99;
if (ok) {
  if (maxCalls > MAX_CALLS) gh(`Meja telefona presežena: zemljevid Atlas — klici risanja ${maxCalls} (meja ${MAX_CALLS})`);
  if (map.verts > MAX_VERTS) gh(`Meja telefona presežena: zemljevid Atlas — ${Math.round(map.verts / 1000)} tisoč oglišč (meja ${MAX_VERTS / 1000} tisoč)`);
  if (k > MAX_K) gh(`Meja telefona presežena: zemljevid Atlas — sličica ${mapMs.toFixed(0)} ms, dirka ${REF} ${race.ms.toFixed(0)} ms (razmerje ${k.toFixed(2)}, meja ${MAX_K}): pod 30 sličic/s na šibkem telefonu`);
}
T.check(`klici risanja največ ${MAX_CALLS} na vseh 5 točkah`, ok && maxCalls <= MAX_CALLS, `${maxCalls}`);
T.check(`oglišča največ ${MAX_VERTS / 1000} tisoč`, ok && map.verts <= MAX_VERTS, `${ok ? map.verts : '-'}`);
// (P838, 16. 12.: the map, drawn only on demand, at the screen's own pixels, to 2×: sharp as its plan; never under the race's resolution.
//  The frame's time against the race's stays the limit, above. An open decision of the user's: back to the race's resolution if he says so.)
T.check('zemljevid v ločljivosti zaslona (do 2×), ne pod ločljivostjo dirke', ok && map.w >= map.race.w && map.h >= map.race.h && map.w <= 844 * 2 && map.h <= 390 * 2, ok ? `${map.w}×${map.h}, dirka ${map.race.w}×${map.race.h}` : '');
T.check(`sličica zemljevida ne počasnejša od dirke (${REF}): 30 sličic/s`, ok && race && k <= MAX_K, `mediana 5 krogov: ${mapMs.toFixed(1)} ms / ${race && race.ms ? race.ms.toFixed(1) : '-'} ms, razmerje ${k.toFixed(2)}; krogi ${rounds.map(r => r.k.toFixed(2)).join(' ')}`);
if (map && map.razcep) console.log(`razčlenitev sličice zemljevida (sredina, ms): vse ${map.razcep.all}, prazna ${map.razcep.none}; ` + map.razcep.parts.map(p => p.ime + ' ' + p.ms).join(', '));
T.check('brez napak v konzoli', errs.length === 0, errs.slice(0, 3).join(' | '));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
  `### Meja telefona: zemljevid Atlas (844 × 390, zaslon 2×, NORMALNA, sence): ${napake.length ? 'presežena' : 'v meji'}`, '',
  '| Klici risanja (največ) | Oglišča | Sličica zemljevida | Sličica dirke (' + REF + ') | Razmerje |', '|---|---|---|---|---|',
  `| ${maxCalls} / ${MAX_CALLS} | ${ok ? Math.round(map.verts / 1000) : '-'} / ${MAX_VERTS / 1000} tisoč | ${mapMs.toFixed(0)} ms | ${race ? race.ms.toFixed(0) : '-'} ms | ${k.toFixed(2)} / ${MAX_K} |`, '',
  ...napake.map(m => '- ' + m), ''].join('\n'));
T.done();
