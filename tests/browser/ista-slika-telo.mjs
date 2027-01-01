// What VISOKA leaves out of a frame without a change in the picture (js/perf-rastje.js, js/render-ekipa.js, js/render-gneca.js): each has a
// hold, which draws as before. The helper of rastje, ekipa and gneca-sence: a full field of 22 cars is stood before the player, the same
// frame is drawn with hold and without it, and the two pictures, the draw calls and the vertices (shadows included) are compared.
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

// The quality the limits are for (docs/igra.md: some 300 draw calls, 900 thousand vertices), as on a computer: the rivals in detail too
const SET = { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', zoom: 1.4, carDet: 'high', rivals: 21, pullAll: 0, dmgDet: 1, crV: 4 };
export const MEJA = { c: 300, v: 900 };

export async function odpri(title) {
  const T = checker(title), srv = await serve(), browser = await launch(), vse = [];
  return {
    T,
    // a track, its race held still on the grid: what comes in late (the landmarks) is waited for, what grows while cars drive (marbles, rubber) is as new
    async dirka(id, set = {}) {
      const { page, errors } = await openGame(browser, srv.base + '/index.html', { ...SET, ...set }, { width: 960, height: 540 }, { seed: 12345 });
      vse.push([id, errors]); await startTrack(page, id);
      await page.evaluate(async () => {
        const g = window.__game; if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
        g.onAction('restart'); g.pause(); g.race.player.kt = null; Render.ext.tekmeci.join = 0;   // (the far rivals' lighter shape comes in its own time and changes single pixels: tekmeci.test.mjs looks at it by itself)
      });
      return page;
    },
    konec: async () => { for (const [id, e] of vse) T.check(id + ': no page errors', !e.length, e.slice(0, 3).join(' | ')); await browser.close(); srv.close(); T.done(); },
  };
}

// the player at s metres of the lap, the field two by two ahead of them, all standing; the camera settled behind the player
export const postavi = (page, s) => page.evaluate((s0) => {
  const g = window.__game, P = g.race.player, T = g.race.track, n = T.n || T.px.length, ds = T.len / n;
  const put = (c, s, off) => {
    const i = ((Math.round((T.startS + s) / ds) % n) + n) % n; c.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) c.y = c.py = T.hy[i];
    c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0;
  };
  put(P, s0, 0); let k = 0; for (const c of g.race.cars) if (c !== P) { put(c, s0 + 11 + 7.5 * (k >> 1), k % 2 ? 2 : -2); k++; }
  for (let i = 0; i < 24; i++) { for (const c of g.race.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; g.race.step(1 / 120); }
  const was = Render.scene.visible; Render.scene.visible = false; Render.resetCam();   // (the camera's way to its place needs no picture)
  for (let i = 0; i < 8; i++) Render.frame(i < 6 ? 1 / 60 : 0.1, 1, P, 'chase', {}); Render.scene.visible = was; Render.frame(1 / 60, 1, P, 'chase', {});
  return g.race.cars.length;
}, s);

// the frame as before (hold) and now: same = before against before once more (nothing else may change meanwhile), now = now against before,
// back = hold again; each [pixels off by more than 2 of 255, pixels off by more than 24, the most]; c the draw calls, v thousands of vertices
export const primerjaj = (page, kaj) => page.evaluate((kaj) => {
  const X = kaj === 'rastje' ? World.perfRastje : Render.ext[kaj], P = window.__game.race.player, I = Render.info(), cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl');
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, fr = () => Render.frame(0, 1, P, 'chase', {});
  const pic = () => { fr(); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
  const cost = () => { I.autoReset = false; I.reset(); fr(); const r = { c: I.render.calls, v: Math.round(I.render.triangles * 3 / 1000) }; I.autoReset = true; return r; };
  const off = (a, b) => { const r = [0, 0, 0]; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > 2) r[0]++; if (d > 24) r[1]++; if (d > r[2]) r[2] = d; } return r; };
  X.hold = true; for (let i = 0; i < 6; i++) fr(); const a = pic(), a2 = pic(), was = cost();
  X.hold = false; fr(); const b = pic(), now = cost(), n = X.n;
  X.hold = true; fr(); const c = pic(); X.hold = false; fr();
  return { was, now, n, px: w * h, same: off(a, a2), pic: off(a, b), back: off(a, c) };
}, kaj);
export const izpis = (r) => `${r.was.c} > ${r.now.c} calls, ${r.was.v} > ${r.now.v} thousand vertices; pixels off ${r.pic.join('/')} of ${r.px}, nothing changed ${r.same.join('/')}, as before again ${r.back.join('/')}`;
// still: nothing else in the frame moves, and hold gives back what was there
export const miruje = (r) => r.same[0] === 0 && r.back[0] === 0;
