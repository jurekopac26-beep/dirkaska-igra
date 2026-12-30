// The time, draw calls and vertices of Zürich's picture on LOW (844x390, normal quality, shadows, the camera behind the car): the race of 12 cars at its
// heaviest places, and the race with traffic there with the trams on their way (js/tramvaj.js; docs/proge/zurich.md, »Tramvaji«). One page, nothing beside it.
//   node tools/zurich/tram-hitrost.mjs dirka|promet [m,m,...]       GAME_ROOT=<an older checkout>: the same places in another state of the game
import { serve, launch, openGame } from '../../tests/browser/lib.mjs';
const mode = process.argv[2] || 'dirka', M = (process.argv[3] || '1700,3500,5000,5050,5100,5150,5200,5900').split(',').map(Number), srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, `${srv.base}/index.html?proga=zurich&nacin=${mode}&vreme=suho&t=3`, { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, camShake: 0, dmgDet: 1, difficulty: 1 }, { width: 844, height: 390 }, { menu: true, seed: 11 });
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const r = await page.evaluate(async (M) => {
    const gc = { calls: 0, verts: 0 }, cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), G = Object.getPrototypeOf(gl), px = new Uint8Array(4);
    const wrap = (n, c) => { const f = G[n]; if (f) G[n] = function (...a) { gc.calls++; gc.verts += c(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
    const g = window.__game, R = g.race, T = R.track, P = R.player, net = R.tf && R.tf.trams, out = []; g.pause(); Render.resize();
    const fr = () => { const t = performance.now(); Render.frame(1 / 60, 1, P, 'chase', {}); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    for (const m of M) {
      // the field of 12 stands before the car as it does in a crowd (two abreast, 9 m apart)
      R.cars.filter(c => c !== P).concat(P).forEach((c, k, a) => { const e = c === P ? 0 : (k >> 1) * 9 + 9, i = T.idx(T.startS + m + e), o = c === P ? 0 : k & 1 ? 2.2 : -2.2; c.place(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, T.hd[i]); if (T.hasElev) c.y = c.py = T.hy[i]; c.q = T.query(c.x, c.z, i, c.q); });
      let seen = 0;
      if (net) for (let n = 0; n < 120 * 60; n++) { R.tf.step(1 / 120); if (n % 60) continue; const c = Math.cos(P.h), s = Math.sin(P.h); seen = net.trams.filter(t => t.on && t.S.some(b => { const x = b.x - P.x, z = b.z - P.z, f = x * c + z * s; return f > 5 && f < 120 && Math.abs(z * c - x * s) < f * 0.7; })).length; if (seen) break; }
      Render.resetCam(); for (let i = 0; i < 3; i++) fr(); const c0 = gc.calls, v0 = gc.verts, f = []; for (let i = 0; i < 9; i++) f.push(fr()); f.sort((a, b) => a - b);
      out.push([m, +f[4].toFixed(1), Math.round((gc.calls - c0) / 9), Math.round((gc.verts - v0) / 9000), seen]);
    }
    return out;
  }, M);
  console.log(`${mode}: m | ms | klici | tisoč oglišč | tramvaji v sliki`); for (const q of r) console.log(q.join(' | ')); console.log('povprečje ms', (r.reduce((a, q) => a + q[1], 0) / r.length).toFixed(1), errors.length ? 'NAPAKE ' + errors.slice(0, 3).join(' / ') : '');
} finally { await browser.close(); srv.close(); }
