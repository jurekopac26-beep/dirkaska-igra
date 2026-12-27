// Phone budget: on a phone-size screen (844x390, quality 'normal', graphics detail 'low' = NIZKA, shadows on, chase
// camera, its shake on: SHAKE) every track is driven on autopilot and the WebGL work per frame is counted (draw calls and vertices of all
// passes: shadows and scene) at six places around the lap. The NIZKA tier is the one the weakest phones run, so this is
// the budget from CLAUDE.md (up to ~300 draw calls and ~900k vertices per track); the higher tiers may exceed it.
// Fails when the busiest of them needs more than tests/golden/perf.json allows (+10 % +5 draw
// calls, +10 % +20k vertices), e.g. a change that makes a track or car too heavy for phones; and when a real track (not one
// marked test: true, kept for testing only) needs more than the budget itself, 300 draw calls or 900k vertices, on average or at the
// busiest of the six places (maxCalls, maxKverts; the new map not: it has only its reference's margin). The JavaScript time of
// physics+AI and of the render-side updates is only printed (it depends on the machine).
// Then the new map of NEW VERSION · TEST 1 (js/newmap.js over Toskana, its still meshes merged by js/nvbake.js): the same budget at
// twelve places round it (HOME, the garages, the infield, the hill, the motocross, the coast), behind the car (the
// game's one camera), as 'newmap'.
// And the crowd (#1180), as 'spa101': Spa with 101 cars from the grid, stepped through the start and the jam at the first corner; the
// frame's counts after every second, the cars the physics steps per step and the JavaScript time over the lone car's, against the limits
// written in its entry (crowd() below). Its average is within the budget; the busiest second (the jam) has only its reference's margin.
//   node tests/browser/perf.test.mjs            check
//   node tests/browser/perf.test.mjs --update   write new reference values
//   PERF_ONLY=newmap,toskana node tests/browser/perf.test.mjs [--update]   only these (--update: the others' values kept; gneca: the big fields, below)
//   PERF_ONLY=spa101 node tests/browser/perf.test.mjs [--update]           only the crowd (about a minute)
//   PERF_DVA=1 node tests/browser/perf.test.mjs, perf-2.test.mjs   every other track of those above, each part its half (tests/run.js sets
//                                                   it when both run; the big fields, the new map and the crowd in the first)
//   PERF_TEZKE=2 [PERF_ONLY=jezero,seoul] node tests/browser/perf.test.mjs   only the real tracks with the most vertices in perf.json (the busiest place's and the
//                                                   average's; .github/workflows/meja-telefona.yml on every pull request with graphics)
// A track over its limit is also told in Slovenian (proga, klici risanja, oglišča, meja): on the console, on GitHub as an error
// annotation and in the step summary (GITHUB_STEP_SUMMARY), with a table of every track measured.
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, startTrack, trackIds, checker, tapNewVersion } from './lib.mjs';

const FILE = path.join(REPO, 'tests', 'golden', 'perf.json');
// the camera's shake on (Nastavitve · Tresenje kamere, off by default since 2. 11. 2026), as when the references were recorded: its jitter
// draws from Math.random, which the seeded run shares with the race, so with it off the race goes otherwise and the six samples fall
// elsewhere on the lap (the jitter itself adds no draw call); tools/obremenitev.mjs the same. And the knocks between cars as when the
// references were recorded (Trki med avti: Stara, crV 4; the game's default is Realistična since 12. 11. 2026): the knock moves the cars otherwise,
// so where the six samples fall and how many rivals are in view there goes with it (the cost of a car is the same in every version; on the
// Nordschleife the busiest sample took 361k vertices against 354k, the fleet's heaviest one-make fields 430k against 402k: where the cars
// were, not what they cost). tests/browser/fleet.test.mjs, which measures its fields against these references, the same. And the steering's
// pull after a knock only for the player's car, as when the references were recorded (Vleka krmila po trku: Samo moj avto, pullAll 0; the
// default is Vsi avti since 17. 11. 2026, in every version of the knocks): a rival with a crushed front corner steers otherwise, so the six
// samples fall elsewhere (Zandvoort's busiest 910k vertices against 885k and Sakhir's 902k against 860k: the scenery in view there, the
// same objects cost the same; with the pull as recorded Sakhir's six samples are the recorded ones)
const SHAKE = { camShake: 1, camLand: 1, camKerb: 1, camMis: 1, crV: 4, pullAll: 0, dmgDet: process.env.PERF_DET === '0' ? 0 : 1 };   // (dmgDet 1: Podrobnosti poškodb Podrobne, the game's default, is what the budget is measured with; lib.mjs pins 0 for the other tests)
// the new map (NEW VERSION · TEST 1, the title's button in the new menu): built and merged, the game stood still, the car put at each
// place, the camera behind it; the busiest frame is checked as a track's is
async function newMap() {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, ...SHAKE }, { width: 844, height: 390 }, { seed: 12345, menu: true });
  await page.evaluate(() => {
    window.__gl = { calls: 0, verts: 0 };
    const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
    const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
  });
  await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 120000 });
  await tapNewVersion(page);
  await page.waitForFunction(() => { const g = window.__game; return g && g.race && g.race.nv && !document.getElementById('nv-load') && g.phase === 'racing'; }, null, { timeout: 600000, polling: 500 });
  const r = await page.evaluate(() => {
    const g = window.__game, P = g.race.player, H3 = window.__H3; g.pause();
    const st = (k) => { const f = NVMenu.floors().find(q => q.key === k); return { x: f.x, z: f.z, h: f.h }; }, a0 = MK.at(0);
    const places = [{ x: H3.home.x, z: H3.home.z, h: H3.home.h }, { x: a0.x, z: a0.z, h: 0 }, st('school'), st('circuit'), st('home'), st('police'), st('multi'),
      { x: 40, z: 20, h: 0 }, { x: 20, z: 120, h: -1.6 }, { x: -205, z: -105, h: 0 }, { x: -272, z: -216, h: 0 }, { x: 300, z: -250, h: 1.6 }];
    const s = [];
    for (const cam of ['chase']) for (const p of places) {
      P.place(p.x, p.z, p.h); P.vx = P.vz = 0; g.sim(0.2, true);
      Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, cam, {});
      const c0 = __gl.calls, v0 = __gl.verts; Render.frame(1 / 60, 1, P, cam, {}); s.push([__gl.calls - c0, __gl.verts - v0]);
    }
    const c = s.map(x => x[0]), v = s.map(x => x[1]);
    return { calls: Math.round(c.reduce((a, b) => a + b) / c.length), maxCalls: Math.max(...c), kverts: Math.round(v.reduce((a, b) => a + b) / v.length / 1000), maxKverts: Math.round(Math.max(...v) / 1000), jsMs: 0 };
  });
  out.newmap = r;
  const gd = golden.newmap, line = `calls/frame ${r.calls} (max ${r.maxCalls}), vertices/frame ${r.kverts}k (max ${r.maxKverts}k)`;
  if (update) console.log(`${'newmap'.padEnd(10)} ${line}`);
  else if (!gd) T.check('newmap: within the phone budget', false, 'no reference');
  else {
    const why = [];
    if (r.maxCalls > gd.maxCalls * 1.1 + 5) why.push(`draw calls ${r.maxCalls} > ${Math.round(gd.maxCalls * 1.1 + 5)}`);
    if (r.maxKverts > gd.maxKverts * 1.1 + 20) why.push(`vertices ${r.maxKverts}k > ${Math.round(gd.maxKverts * 1.1 + 20)}k`);
    T.check('newmap (NEW VERSION · TEST 1): within the phone budget', !why.length, line + (why.length ? ' — ' + why.join(', ') : ''));
  }
  T.check('newmap: no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
}
const WRAP = () => {
  window.__gl = { calls: 0, verts: 0 };
  const gl = Render.info && document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
  const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
  wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]);
  wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
};
// one track's samples (the race just started on it): the gate's and the H0 report's (--h0) the same
const SAMPLE = async () => {
  if (Render.world.landmarkLoad) await Render.world.landmarkLoad;   // (a landmark made in Blender, js/znamenitost.js: its model loaded first, else the counts depend on how fast it came: El Jem 316k with the fallback, 376k with the model)
  // a fresh race with Math.random seeded, paused at once: nothing moves by itself, the race is stepped and drawn only
  // here, in one go, so the counts are the same every run
  const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  g.onAction('restart'); g.pause();
  g.race.lch = null; for (const c of g.race.cars) c.lch = null;   // (the start's reaction off: the samples measure what is drawn, at the same spots on the lap as ever)
  g.race.player.kt = null;   // (the player's own tyres too, Car.kt, every vehicle's since 1. 11. 2026: their wear changes the grip and so the car's way round the lap)
  const P = g.race.player, s = [];
  let tPhys = 0, tRend = 0;
  for (let k = 0; k < 6; k++) {
    const dt = Math.min(30, g.race.track.len / 45 / 6); for (let i = 0; i < dt; i++) g.sim(1, true);
    Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});   // the camera settles
    const c0 = __gl.calls, v0 = __gl.verts; Render.frame(1 / 60, 1, P, g.S.camera, {}); s.push([__gl.calls - c0, __gl.verts - v0]);
    let t0 = performance.now(); for (let i = 0; i < 30; i++) g.sim(1 / 60, true); tPhys += performance.now() - t0;
    Render.scene.visible = false; t0 = performance.now(); for (let i = 0; i < 30; i++) Render.frame(1 / 60, 1, g.race.player, g.S.camera, {}); tRend += performance.now() - t0; Render.scene.visible = true;
  }
  const c = s.map(x => x[0]), v = s.map(x => x[1]);
  return { calls: Math.round(c.reduce((a, b) => a + b) / c.length), maxCalls: Math.max(...c), kverts: Math.round(v.reduce((a, b) => a + b) / v.length / 1000), maxKverts: Math.round(Math.max(...v) / 1000),
    jsMs: +((tPhys + tRend) / 180).toFixed(2) };
};
// H0 (docs/grafika-aaa.md, »Vrata in povečava«): the gate above measures NIZKA at zoom 1.2 on a phone held sideways; the game's default zoom
// is 1.4 (DEF.zoom, js/game.js) and a phone is held upright too. --h0 measures the same way (the same counter over every WebGL draw, the
// rivals on the track, the same six places) at zoom 1.4: NIZKA sideways and upright, SREDNJA, VISOKA, and writes tests/golden/perf-h0.json.
// A report only: no check reads it, the gate and tests/golden/perf.json stay as they are, --update (npm run golden:update) does not write it.
//   node tests/browser/perf.test.mjs --h0                                   every track, every row of H0_ROWS
//   H0_ONLY=nizka,nizka-pokoncno PERF_ONLY=spa,killar node ... --h0         only these rows / tracks (the others' values kept)
//   H0_OUT=/tmp/a.json                                                      written there instead (rows measured side by side, joined after)
// (h7: the fitted shadow box on SREDNJA and VISOKA, Render.ext.senca of js/render-senca.js: 0 off, today's box, measured without the
// module too; 1 on, measured only where the module is loaded)
const H0_FILE = path.join(REPO, 'tests', 'golden', 'perf-h0.json'), H0_ZOOM = 1.4;
const H0_ROWS = {
  'nizka': { detail: 'low', quality: 'normal', vp: [844, 390] },
  'nizka-pokoncno': { detail: 'low', quality: 'normal', vp: [390, 844] },
  'srednja': { detail: 'med', quality: 'normal', vp: [844, 390], h7: 0 },
  'srednja-h7': { detail: 'med', quality: 'normal', vp: [844, 390], h7: 1 },
  'visoka': { detail: 'high', quality: 'high', vp: [1600, 900], h7: 0 },
  'visoka-h7': { detail: 'high', quality: 'high', vp: [1600, 900], h7: 1 },
};
async function h0() {
  const file = process.env.H0_OUT || H0_FILE, rep = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const rows = process.env.H0_ONLY ? process.env.H0_ONLY.split(',') : Object.keys(H0_ROWS);
  rep.kako = `tests/browser/perf.test.mjs --h0: povečava ${H0_ZOOM}, kamera za avtom, sence, nasprotniki, števec nad vsemi klici WebGL, največ in povprečje šestih mest kroga; poročilo, ne vrata`;
  for (const key of rows) {
    const R = H0_ROWS[key]; if (!R) throw new Error('no H0 row ' + key);
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: R.quality, detail: R.detail, shadows: 1, camera: 'chase', zoom: H0_ZOOM, ...SHAKE }, { width: R.vp[0], height: R.vp[1] }, { seed: 12345 });
    await page.evaluate(WRAP);
    if (R.h7 != null && !(await page.evaluate((on) => { const s = Render.ext.senca; if (!s || !s.debug) return !on; s.debug.fit = on; return true; }, R.h7))) { console.log(`${key}: skipped (no Render.ext.senca)`); await ctx.close(); continue; }
    const ids = await trackIds(page), row = rep[key] && rep[key].proge || {};
    for (const id of ids) {
      if (only && !only.includes(id)) continue;
      await startTrack(page, id);
      const r = await page.evaluate(SAMPLE); delete r.jsMs; row[id] = r;
      console.log(`${key.padEnd(15)} ${id.padEnd(12)} calls/frame ${r.calls} (max ${r.maxCalls}), vertices/frame ${r.kverts}k (max ${r.maxKverts}k)${r.maxCalls > 300 || r.maxKverts > 900 ? '  OVER 300 / 900k' : ''}`);
      rep[key] = { stopnja: R.detail, kakovost: R.quality, zaslon: R.vp.join('x'), ...(R.h7 != null ? { h7: R.h7 } : {}), proge: row };
      fs.writeFileSync(file, JSON.stringify(rep, null, 1) + '\n');   // (after every track: a long run cut short keeps what it measured)
    }
    if (errors.length) console.log(`${key}: page errors: ${errors.slice(0, 5).join(' | ')}`);
    await ctx.close();
  }
  for (const key of Object.keys(rep)) { const P = rep[key] && rep[key].proge; if (!P) continue; const over = Object.keys(P).filter(id => P[id].maxCalls > 300 || P[id].maxKverts > 900); console.log(`${key}: over 300 draw calls or 900k vertices at the busiest place: ${over.length ? over.map(id => `${id} (${P[id].maxCalls} / ${P[id].maxKverts}k)`).join(', ') : 'none'}`); }
  console.log('written ' + file);
}
// Gneča (the user's, 25. 11. 2026: a field of 100 ran badly, the game stuttered in the dust of all its cars): the biggest field the menu's
// Opponents gives (rivals: 100; a track that takes fewer, def.maxRivals: its most) on GNECA's tracks, the player at the back of it on the
// autopilot. The race is stepped and drawn 60 times a second from 3 s before each of four moments of the first half minute (so the smoke and
// dust in the air are what a player has there), and at each the frame's draw calls and vertices are counted as above. As
// 'gneca-<id>' in perf.json: the busiest moment within +10 % +5 draw calls, +10 % +20k vertices, the budget of CLAUDE.md on a real track.
// Then how much of the screen the live puffs of smoke and dust cover, in screens (Render.fxStats().fill: the see-through sprites over each
// other are what the phone's graphics chip pays for): the race again from the start for each of GNECA_SEEDS, taken at every second of
// GNECA_S; seen = the mean of all of them, seenTop = their 95th percentile (a short thick cloud).
// WHY SO (24. 12. 2026): it was the highest of the four moments of one race, each puff counted whole, also where it is off the screen. One
// puff right before the camera counted as up to 40 screens, so the measure was which car happened to be where at four moments: on an
// unchanged main 3 of 8 seeds were over the limit, and a change of the race's course alone turned it red with no more smoke in it.
// The limits (GNECA_SEEN) are main's own (8c8b8c3ef) +25 % +0.05, written here and not taken from perf.json, so that a re-recorded
// reference cannot raise them; with twice the smoke and dust a track that has any is over them.
//   PERF_ONLY=gneca node tests/browser/perf.test.mjs [--update]   only these (PERF_ONLY=gneca-spa: only that track's)
const GNECA = ['nring', 'spa', 'killar'], GNECA_T = [6, 12, 20, 30], GNECA_S = 45, GNECA_SEEDS = [12345, 111, 2222];
const GNECA_SEEN = { nring: [0.05, 0.24], spa: [0.08, 0.9], killar: [1.47, 2.53] };   // [seen, seenTop] of main 8c8b8c3ef
async function gneca(ids) {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, rivals: 100, ...SHAKE }, { width: 844, height: 390 }, { seed: 12345 });
  await page.evaluate(() => {
    window.__gl = { calls: 0, verts: 0 };
    const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
    const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
  });
  for (const id of ids) {
    await startTrack(page, id);
    const r = await page.evaluate(async ([T, SEC, SEEDS]) => {
      if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
      const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // the rubber and the marbles on the road (js/render.js) are meshes built the first time they show, each named by three.js with
      // draws of Math.random, which the race shares. The real frames after the menu had them built already or not, by the machine's speed,
      // and the race went one of several ways (Spa: 212 or 243 draw calls). Marked as another line's, they are always built again in the
      // measured race, as when perf.json was recorded (docs/nestabilni-testi.md, 16)
      for (const n of ['marbles', 'rubberline']) { const o = Render.scene.getObjectByName(n); if (o) o.userData.gl = NaN; }
      g.onAction('restart'); g.pause();
      const P = g.race.player, s = []; let t = 0, ms = 0, nf = 0;
      for (const at of T) {
        Render.scene.visible = false;
        while (t < at) { g.sim(1 / 60, true); t += 1 / 60; if (t > at - 3) { const t0 = performance.now(); Render.frame(1 / 60, 1, P, g.S.camera, {}); ms += performance.now() - t0; nf++; } }
        Render.scene.visible = true;
        const c0 = __gl.calls, v0 = __gl.verts; Render.frame(1 / 60, 1, P, g.S.camera, {}); s.push([__gl.calls - c0, __gl.verts - v0]);
      }
      const quiet = Render.fxStats().quiet, f = [];
      Render.scene.visible = false;
      for (const sd of SEEDS) {
        seed = sd; for (const n of ['marbles', 'rubberline']) { const o = Render.scene.getObjectByName(n); if (o) o.userData.gl = NaN; }
        g.onAction('restart'); g.pause();
        for (let i = 1; i <= SEC * 60; i++) { g.sim(1 / 60, true); Render.frame(1 / 60, 1, g.race.player, g.S.camera, {}); if (i % 60 === 0) f.push(Render.fxStats().fill); }
      }
      Render.scene.visible = true; f.sort((a, b) => a - b);
      const c = s.map(x => x[0]), v = s.map(x => x[1]);
      return { cars: g.race.cars.length, calls: Math.round(c.reduce((a, b) => a + b) / c.length), maxCalls: Math.max(...c), kverts: Math.round(v.reduce((a, b) => a + b) / v.length / 1000), maxKverts: Math.round(Math.max(...v) / 1000),
        seen: +(f.reduce((a, b) => a + b) / f.length).toFixed(2), seenTop: +f[Math.floor(f.length * 0.95)].toFixed(2), jsMs: +(ms / nf).toFixed(2), quiet };
    }, [GNECA_T, GNECA_S, GNECA_SEEDS]);
    const key = 'gneca-' + id; out[key] = r;
    const gd = golden[key], line = `${r.cars} cars, calls/frame ${r.calls} (max ${r.maxCalls}), vertices/frame ${r.kverts}k (max ${r.maxKverts}k), smoke and dust over ${r.seen} screens (95 % of the time under ${r.seenTop}), JS ${r.jsMs} ms/frame`;
    if (update) { console.log(`${key.padEnd(12)} ${line}`); continue; }
    if (!gd) { T.check(`${key}: within the phone budget`, false, 'no reference'); continue; }
    const why = [];
    if (r.cars !== gd.cars) why.push(`${r.cars} cars, the reference's ${gd.cars}`);
    if (r.maxCalls > gd.maxCalls * 1.1 + 5) why.push(`draw calls ${r.maxCalls} > ${Math.round(gd.maxCalls * 1.1 + 5)}`);
    if (r.maxKverts > gd.maxKverts * 1.1 + 20) why.push(`vertices ${r.maxKverts}k > ${Math.round(gd.maxKverts * 1.1 + 20)}k`);
    if (r.quiet < r.cars - 13) why.push(`smoke, dust and sparks from ${r.cars - r.quiet} cars, more than the 12 nearest`);   // (FX_K, js/render.js)
    const top = GNECA_SEEN[id].map(x => +(x * 1.25 + 0.05).toFixed(2));
    if (r.seen > top[0]) why.push(`smoke and dust over ${r.seen} screens > ${top[0]}`);
    if (r.seenTop > top[1]) why.push(`the thickest smoke and dust over ${r.seenTop} screens > ${top[1]}`);
    if (!(await page.evaluate((id) => !!(Core.TRACKS.find(d => d.id === id) || {}).test, id)) && (r.maxCalls > 300 || r.maxKverts > 900)) why.push('over the budget of CLAUDE.md at the busiest moment (300 draw calls, 900k vertices)');
    T.check(`${key} (gneča): within the phone budget`, !why.length, line + (why.length ? ' — ' + why.join(', ') : ''));
  }
  T.check('gneča: no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
}
// the crowd (the big field, #1180): Spa with 100 rivals from the grid, the player 50th of 101 (the game gives a field over 22 cars a flying
// start with the player last; here the standing start in the middle of it, the heaviest there is). The race is stepped second by second
// through the start and the jam at the first corner; after every second a frame is counted and ten render-side updates are timed, and of
// the racing seconds the time of physics+AI and the cars stepped per physics step (Core LOD, Race._lodPlan: about two thirds of the 101).
// Then the same with no rival in the same page: the crowd's JavaScript time over the lone car's (x) is the one measure of time that
// does not go with the machine (a busy one slows both alike), so it is checked, but it is a coarse guard: between runs it is 5.1-6.1,
// hence the limit of 1.4 times the reference, and over it the measure is taken again (twice at most, the lowest counts). It catches
// what makes every car dearer (about +40 % of the crowd's time); it does NOT see the rivals' LOD going (all 101 cars stepped: the step
// +26 %, x only +13 %, within its noise). That is what the exact guards are for: the cars per step and the frame's counts repeat to the unit.
// The limits are written into the entry (limits): the tracks' margins for the counts, +5 % +1 car per step, 1.4 times the time
const CROWD_S = 34, CROWD_X = (r) => ({ maxCalls: Math.round(r.maxCalls * 1.1 + 5), maxKverts: Math.round(r.maxKverts * 1.1 + 20), cars: +(r.cars * 1.05 + 1).toFixed(1), x: +(r.x * 1.4).toFixed(2) });
async function crowd() {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, rivals: 100, ...SHAKE }, { width: 844, height: 390 }, { seed: 12345 });
  await page.evaluate(() => {
    window.__gl = { calls: 0, verts: 0 };
    const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
    const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    const R0 = Core.Race; Core.Race = class extends R0 { constructor(t, o) { super(t, o && o.numAI > 21 ? Object.assign({}, o, { playerGrid: 50, flying: 0 }) : o); } };
    const st = window.__st = { steps: 0, cars: 0 }, step = R0.prototype.step;   // (the cars the step computed: all of them, or the Core LOD's plan)
    R0.prototype.step = function (dt) { step.call(this, dt); st.steps++; const L = this._lod; if (L && L.on) { for (let i = 0; i < this.cars.length; i++) st.cars += L.st[i]; } else st.cars += this.cars.length; };
  });
  await startTrack(page, 'spa');
  const measure = () => page.evaluate(async (S) => {
    if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
    const g = window.__game, st = window.__st;
    const run = (rivals) => {
      let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.S.rivals = rivals; g.onAction('restart'); g.pause();
      g.race.lch = null; for (const c of g.race.cars) c.lch = null;
      g.race.player.kt = null;
      const P = g.race.player, s = [];
      let tPhys = 0, tRend = 0, steps = 0, cars = 0;
      for (let k = 0; k < S; k++) {
        const racing = g.phase === 'racing', s0 = st.steps, c0 = st.cars;
        let t0 = performance.now(); g.sim(1, true); if (racing) { tPhys += performance.now() - t0; steps += st.steps - s0; cars += st.cars - c0; }
        Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});   // the camera settles
        const c1 = __gl.calls, v1 = __gl.verts; Render.frame(1 / 60, 1, P, g.S.camera, {}); s.push([__gl.calls - c1, __gl.verts - v1]);
        Render.scene.visible = false; t0 = performance.now(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, g.S.camera, {}); tRend += performance.now() - t0; Render.scene.visible = true;
      }
      const c = s.map(x => x[0]), v = s.map(x => x[1]);
      return { n: g.race.cars.length, grid: P.grid, state: g.race.state, calls: Math.round(c.reduce((a, b) => a + b) / c.length), maxCalls: Math.max(...c), kverts: Math.round(v.reduce((a, b) => a + b) / v.length / 1000),
        maxKverts: Math.round(Math.max(...v) / 1000), cars: steps ? cars / steps : 0, js: steps ? 2 * tPhys / steps + tRend / (10 * S) : 0 };   // (a frame: two physics steps and one update)
    };
    const A = run(100), B = run(0);
    return { n: A.n, grid: A.grid, state: A.state, n1: B.n, state1: B.state, calls: A.calls, maxCalls: A.maxCalls, kverts: A.kverts, maxKverts: A.maxKverts,
      jsMs: +A.js.toFixed(2), jsMs1: +B.js.toFixed(2), cars: +A.cars.toFixed(1), x: B.js ? +(A.js / B.js).toFixed(2) : 0 };
  }, CROWD_S);
  const r = await measure(), gd = golden.spa101;
  for (let i = 0; i < 2 && !update && gd && gd.limits && r.x > gd.limits.x; i++) { const q = await measure(); if (q.x < r.x) Object.assign(r, { jsMs: q.jsMs, jsMs1: q.jsMs1, x: q.x }); }
  const e = { calls: r.calls, maxCalls: r.maxCalls, kverts: r.kverts, maxKverts: r.maxKverts, jsMs: r.jsMs, jsMs1: r.jsMs1, cars: r.cars, x: r.x };
  out.spa101 = Object.assign(e, { limits: CROWD_X(e) });
  const line =`calls/frame ${r.calls} (max ${r.maxCalls}), vertices/frame ${r.kverts}k (max ${r.maxKverts}k), ${r.cars} cars per physics step, JS ${r.jsMs} ms/frame = ${r.x}x the lone car's ${r.jsMs1} ms`;
  if (update) console.log(`${'spa101'.padEnd(10)} ${line}`);
  else if (!gd || !gd.limits) T.check('spa101: within the phone budget', false, 'no reference');
  else {
    const L = gd.limits, why = [];
    if (r.maxCalls > L.maxCalls) why.push(`draw calls ${r.maxCalls} > ${L.maxCalls}`);
    if (r.maxKverts > L.maxKverts) why.push(`vertices ${r.maxKverts}k > ${L.maxKverts}k`);
    if (r.calls > 300 || r.kverts > 900 || r.maxKverts > 900) why.push('over the budget of CLAUDE.md (300 draw calls on average, 900k vertices)');
    if (r.cars > L.cars) why.push(`cars per physics step ${r.cars} > ${L.cars}`);
    if (r.x > L.x) why.push(`JavaScript time ${r.x}x the lone car's > ${L.x}x`);
    T.check('spa101 (Spa, 101 cars from the grid): within the phone budget and the crowd no slower', !why.length, line + (why.length ? ' — ' + why.join(', ') : ''));
  }
  T.check('spa101: 101 cars racing from the grid, the player 50th; then the car alone', r.n === 101 && r.grid === 50 && r.state === 'racing' && r.n1 === 1 && r.state1 === 'racing' && r.cars > 1 && r.cars < 101,
    `${r.n} cars, grid ${r.grid}, ${r.state}; alone ${r.n1}, ${r.state1}; ${r.cars} cars per step`);
  T.check('spa101: no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
}
const update = process.argv.includes('--update');
const DVA = process.env.PERF_DVA === '1' && !update, DRUGI = process.env.PERF_DEL === '2';
if (DRUGI && !DVA) { console.log('OK: the phone budget is not split (PERF_DVA): every track is measured in perf.test.mjs'); process.exit(0); }
let only = process.env.PERF_ONLY ? process.env.PERF_ONLY.split(',') : null;   // (only these tracks, 'newmap' among them)
const tezke = Math.max(0, Math.floor(+process.env.PERF_TEZKE || 0));   // (only the N heaviest real tracks: PERF_TEZKE, above)
// the N real tracks (ids) with the most vertices per frame in perf.json: the busiest place's (maxKverts) first, then the average's
// (kverts), then the busiest places' in turn, each once
function najtezje(ids, n) {
  const z = ids.filter(id => golden[id] && golden[id].maxKverts), out = [];
  const po = (k) => [...z].sort((a, b) => golden[b][k] - golden[a][k] || golden[b].maxCalls - golden[a].maxCalls);
  for (const id of [po('maxKverts')[0], po('kverts')[0], ...po('maxKverts')]) if (id && !out.includes(id) && out.length < n) out.push(id);
  return out;
}
// the Slovenian lines of the step summary (GITHUB_STEP_SUMMARY): one row per track, the failed ones told in full below
const povzetek = [], napake = [];
const tisoc = (k) => `${k} tisoč`;
const golden = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const T = checker('phone budget (844x390, normal quality, NIZKA detail, shadows)');
const srv = await serve();
const browser = await launch();
const out = {};
if (process.argv.includes('--h0')) { try { await h0(); } finally { await browser.close(); await srv.close(); } process.exit(0); }
try {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, ...SHAKE }, { width: 844, height: 390 }, { seed: 12345 });
  await page.evaluate(WRAP);   // count every WebGL draw (all render passes)
  // (Jezero too, a test track trackIds leaves out: tests/browser/fleet.test.mjs reads its budget from here)
  const ids = await trackIds(page); if (!ids.includes('jezero')) ids.unshift('jezero');
  if (tezke) {
    if (update) throw new Error('PERF_TEZKE with --update: the references would be written for only these tracks (update without it)');
    const tez = najtezje(ids, tezke);   // (with PERF_ONLY too, both: tests/run.js's quick round, the heaviest and the changed tracks)
    console.log(`najtežje proge po tests/golden/perf.json (PERF_TEZKE=${tezke}): ${tez.join(', ')}${only ? '; in še ' + only.join(', ') : ''}`);
    T.check(`PERF_TEZKE=${tezke}: ${tezke} real tracks with a reference to measure`, tez.length === tezke, tez.join(', ') || 'none');
    only = [...new Set([...tez, ...(only || [])])];
  }
  for (const id of ids.filter(id => !only || only.includes(id)).filter((id, i) => !DVA || i % 2 === (DRUGI ? 1 : 0))) {
    await startTrack(page, id);
    const r = await page.evaluate(SAMPLE);
    out[id] = r;
    const g = golden[id], line = `calls/frame ${r.calls} (max ${r.maxCalls}), vertices/frame ${r.kverts}k (max ${r.maxKverts}k), JS ${r.jsMs} ms/frame`;
    if (update) { console.log(`${id.padEnd(10)} ${line}`); continue; }
    if (!g) { T.check(`${id}: within the phone budget`, false, 'no reference'); continue; }
    const why = [], zakaj = [], mc = Math.round(g.maxCalls * 1.1 + 5), mk = Math.round(g.maxKverts * 1.1 + 20);
    if (r.maxCalls > mc) { why.push(`draw calls ${r.maxCalls} > ${mc}`); zakaj.push(`klici risanja ${r.maxCalls} nad referenco proge ${mc}`); }
    if (r.maxKverts > mk) { why.push(`vertices ${r.maxKverts}k > ${mk}k`); zakaj.push(`oglišča ${tisoc(r.maxKverts)} nad referenco proge ${tisoc(mk)}`); }
    const def = await page.evaluate((id) => { const d = Core.TRACKS.find(d => d.id === id) || {}; return { test: !!d.test, name: d.name || id }; }, id);
    if (!def.test) {   // (the budget of CLAUDE.md, on a real track: on average and at its busiest place)
      if (r.calls > 300 || r.kverts > 900) { why.push('over the budget of CLAUDE.md (300 draw calls, 900k vertices on average)'); zakaj.push(`povprečje ${r.calls} klicev in ${tisoc(r.kverts)} oglišč nad mejo telefona`); }
      if (r.maxCalls > 300 || r.maxKverts > 900) { why.push('over the budget of CLAUDE.md at the busiest place (300 draw calls, 900k vertices)'); zakaj.push(`najbolj obremenjeno mesto ${r.maxCalls} klicev in ${tisoc(r.maxKverts)} oglišč nad mejo telefona`); }
    }
    T.check(`${id}: within the phone budget`, !why.length, line + (why.length ? ' — ' + why.join(', ') : ''));
    povzetek.push(`| ${def.name} (\`${id}\`) | ${r.calls} / ${r.maxCalls} | ${tisoc(r.kverts)} / ${tisoc(r.maxKverts)} | ${def.test ? '–' : '300 / 900 tisoč'} | ${mc} / ${tisoc(mk)} | ${why.length ? '**presežena**' : 'v meji'} |`);
    if (zakaj.length) {
      const msg = `Meja telefona presežena: proga ${def.name} (${id}) — klici risanja ${r.maxCalls} (povprečje ${r.calls}), oglišča ${tisoc(r.maxKverts)} (povprečje ${tisoc(r.kverts)}); `
        + `meja telefona 300 klicev in 900 tisoč oglišč${def.test ? ' (testna proga: samo referenca)' : ''}, referenca proge ${mc} klicev in ${tisoc(mk)} oglišč (tests/golden/perf.json). Razlog: ${zakaj.join('; ')}.`;
      napake.push(msg); console.log(msg);
      if (process.env.GITHUB_ACTIONS) console.log(`::error title=Meja telefona::${msg.replace(/%/g, '%25')}`);
    }
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();   // (the tracks' game closed first: still running beside the new map's, it slowed that one's loading past page.goto's limit)
  const polja = GNECA.filter(id => !DRUGI && (!only || only.includes('gneca') || only.includes('gneca-' + id)));
  if (polja.length) await gneca(polja);
  if (!DRUGI && (!only || only.includes('newmap'))) await newMap();
  if (!DRUGI && ids.includes('spa') && (!only || only.includes('spa101'))) await crowd();
} finally {
  await browser.close(); await srv.close();
}
// (the keys that are not a track's, _wreck: the fleet test's allowance for a wreck with its doors open, are kept as they are)
// ('izjema-…' entries: the user's recorded exceptions to the budget, with their reason; not measured here, so an update keeps them)
const izjeme = Object.fromEntries(Object.entries(golden).filter(([k]) => k.startsWith('izjema-')));
if (!update && povzetek.length && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
  `### Meja telefona (844 × 390, NIZKA, sence): ${napake.length ? `presežena na ${napake.length} od ${povzetek.length} prog` : `v meji na vseh ${povzetek.length} progah`}`, '',
  '| Proga | Klici risanja (povprečje / največ) | Oglišča (povprečje / največ) | Meja telefona (klici / oglišča) | Referenca proge (največ) | Stanje |',
  '|---|---|---|---|---|---|', ...povzetek, '', ...napake.map(m => '- ' + m), ''].join('\n'));
if (update) { const keep = {}; for (const k in golden) if (k[0] === '_') keep[k] = golden[k];
  fs.writeFileSync(FILE, JSON.stringify(only ? Object.assign({}, golden, out) : Object.assign(keep, out, izjeme), null, 1) + '\n'); console.log('written ' + FILE); }
else T.done();
