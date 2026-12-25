// Rastro da Serra on a rainy night: the road ahead of the car never washes out to a near-white spot (24. 12. 2026: the street lamps' pools
// and the headlights' beam add up, the lamp's reflection in the wet road and the wet night's bloom on top of them). The road 4-30 m ahead,
// from behind the car: its brightest place and how much of it is brighter than LIGHT (0..255); the pools' strength kept down in the world.
// PLACES: where a pool's middle lies in the brightest part of the beam, about 12 m ahead of the car (480 m the worst of all).
//   node tests/browser/rastro-lisa.test.mjs
//   VSE=1 node tests/browser/rastro-lisa.test.mjs   every 60 m of the road (about 2 min; not where a gantry's board hangs in front of it)
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('rastro: no white spot on the road'), PLACES = [60, 306, 480, 500, 560, 1080, 1320, 1470, 1500, 2580], LIGHT = 200, MAX = 215;
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'night', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=rastro&t=0.5&vreme=dez');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 180000 });
  const st = await page.evaluate(() => { window.__game.pause(); Render.resize(); return { tod: Render.atmos.tod, rain: window.__game.race.rain, k: (Render.world.floodLook || {}).k, wet: (Render.world.floodLook || {}).wet, beam: !!Render.viewOf(window.__game.race.player).beam }; });
  T.check('a rainy night, the headlights on', st.tod === 'night' && st.rain > 0 && st.beam, JSON.stringify(st));
  T.check('the lamps\' pools of light at 0.55 of the usual strength at most', st.k > 0 && st.k <= 0.55, 'k ' + st.k);
  T.check('on the wet road the pools and the lamps\' reflections weaker still', !!st.wet && st.wet[0] <= 0.65 && st.wet[1] <= 0.35, 'wet ' + st.wet);
  const all = process.env.VSE ? await page.evaluate(() => { const T = window.__game.race.track, L = T.finishS - T.startS, G = (T.def.cps || []).map(q => T.nearestIdx(q[0], q[1]) * T.ds - T.startS).concat(L), out = [];
    for (let m = 60; m < L; m += 60) if (!G.some(g => g - m > 0 && g - m < 60)) out.push(m); return out; }) : PLACES;
  for (const m of all) {
    const r = await page.evaluate(([m, LIGHT]) => {
      const R = window.__game.race, T = R.track, P = R.player, s = T.startS + m, i = T.idx(s), off = T.rl ? T.rl[i] : 0;
      P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;
      for (let k = 0; k < 60; k++) { for (const c of R.cars) c.vx = c.vz = c.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
      Render.resetCam(); for (let k = 0; k < 6; k++) Render.frame(1 / 60, 1, P, 'chase', {});
      for (const c of R.cars) if (c !== P) { const v = Render.viewOf(c); if (v) v.grp.visible = false; }
      // the picture and the camera it was taken with
      const beam = Render.viewOf(P).beam, was = beam.onBeforeRender; let cam = null;
      beam.onBeforeRender = (a, b, c) => { if (c.isPerspectiveCamera) cam = c.clone(); };
      const shot = Render.snapshot(P, 'chase', 640); beam.onBeforeRender = was; if (!cam) return { n: 0 };
      const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const x = cv.getContext('2d'); x.drawImage(shot, 0, 0, 640, 360);
      const D = x.getImageData(0, 0, 640, 360).data, lum = [], e = {};
      for (let a = 4; a < 30; a += 0.5) for (let d = -T.w + 0.5; d < T.w - 0.4; d += 0.5) {
        const j = T.idx(s + a), v = new THREE.Vector3(T.px[j] + T.nx[j] * d, T.elevAt(s + a, e).y + 0.05, T.pz[j] + T.nz[j] * d).project(cam), X = Math.round((v.x + 1) * 320), Y = Math.round((1 - v.y) * 180);
        if (X < 2 || Y < 2 || X > 637 || Y > 357) continue;
        const L = []; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const o = ((Y + p) * 640 + X + q) * 4; L.push(0.2126 * D[o] + 0.7152 * D[o + 1] + 0.0722 * D[o + 2]); }
        lum.push(L.sort((a, b) => a - b)[4]);   // (the middle one of 3 x 3: a raindrop's streak is no spot)
      }
      return { n: lum.length, max: Math.round(Math.max(...lum)), light: +(100 * lum.filter(l => l > LIGHT).length / lum.length).toFixed(1) };
    }, [m, LIGHT]);
    T.check(`${m} m: no near-white spot on the road ahead`, r.n > 300 && r.max > 60 && r.max <= MAX && r.light <= 1, JSON.stringify(r));
  }
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
