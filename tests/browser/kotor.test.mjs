// Kotor on the phone (844 x 390, normal quality, NIZKA, shadows, the chase camera): at 3900-4050 m, where the clear day shows the lower legs
// and the world draws the most, no more than CLAUDE.md's 300 draw calls and 900 thousand vertices, by day and by night, at the zoom 1.2,
// the game's default 1.4 and 1.7, where the haze stands farther off still (perf.test.mjs drives past: none of its six places is there). The car stands on the ideal line, alone on the road.
// The factor of the haze (JASNO, js/world-kotor.js) decides it: 1.4 up to 823 thousand, 1.6 904, 2.2 1079 (by night, zoom 1.4, 4000 m);
// at 1.7 922 before the far small things were left out (farOff there, K567), 815 with it.
//   node tests/browser/kotor.test.mjs
// @run 60 s
// @run with ^js/(world-(kotor|prelaz)|tracks/kotor)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Kotor: the phone budget at 3900-4050 m');
const srv = await serve();
const browser = await launch();
try {
  for (const tod of ['day', 'night']) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.4, tod, weather: 'dry', rivals: 0, camShake: 1, camLand: 1, camKerb: 1, camMis: 1, crV: 4, dmgDet: 1 }, { width: 844, height: 390 }, { seed: 12345 });
    await page.evaluate(() => {
      window.__gl = { calls: 0, verts: 0 };   // (counted as perf.test.mjs counts them)
      const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
      const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
      wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    });
    await startTrack(page, 'kotor');
    const rows = await page.evaluate(() => {
      const g = window.__game, R = g.race, W = R.track, P = R.player, out = []; g.pause();
      for (const m of [3900, 3950, 4000, 4050]) {
        const i = W.idx(W.startS + m), off = W.rl ? W.rl[i] : 0;
        P.place(W.px[i] + W.nx[i] * off, W.pz[i] + W.nz[i] * off, W.hd[i]); P.y = P.py = W.hy[i]; P.q = W.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;
        for (let k = 0; k < 60; k++) { P.vx = P.vz = P.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }   // (it settles on its wheels)
        for (const zoom of [1.2, 1.4, 1.7]) {
          g.S.zoom = zoom; Render.cam.userZoom = zoom; Render.resetCam(); for (let k = 0; k < 10; k++) Render.frame(1 / 60, 1, P, 'chase', {});
          const c = __gl.calls, v = __gl.verts; Render.frame(1 / 60, 1, P, 'chase', {});
          out.push({ m, zoom, calls: __gl.calls - c, kverts: Math.round((__gl.verts - v) / 1000) });
        }
      }
      return out;
    });
    for (const zoom of [1.2, 1.4, 1.7]) {
      const z = rows.filter(r => r.zoom === zoom);
      T.check(`${tod}, zoom ${zoom}: at most 300 draw calls and 900k vertices`, z.length === 4 && z.every(r => r.calls > 50 && r.calls <= 300 && r.kverts > 100 && r.kverts <= 900), z.map(r => `${r.m} m ${r.calls} / ${r.kverts}k`).join(', '));
    }
    T.check(`${tod}: no errors on the page`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
T.done();
