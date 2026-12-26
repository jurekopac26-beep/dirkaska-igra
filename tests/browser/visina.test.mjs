// Clouds and snow high up (js/world-visina.js; the mechanism itself: tests/visina.test.js) in the game: Bâlea's world with an entry of this
// test's own (not the track's), built again and again as at every visit of the track (Render.buildWorldSteps), a frame of the camera behind
// the car near the top each time. The textures and the shapes on the graphics card do not grow from visit to visit and are back at their
// number without the entry; the clouds cost at most one draw call more, the snow none; the season chosen in the game moves the snow's line
// without building the world again; by day, dusk and night, dry and in the rain no error of the page or of a shader.
//   node tests/browser/visina.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('visina');
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 320, height: 180 }, { seed: 11 });
  await startTrack(page, 'balea');
  const r = await page.evaluate(async () => {
    const g = window.__game, R = g.race, T = R.track, P = R.player, D = T.def, raf = () => new Promise(q => requestAnimationFrame(q)); g.pause();
    let n = 0; const G = Object.getPrototypeOf(document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl'));
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = G[k]; if (f) G[k] = function () { n++; return f.apply(this, arguments); }; }
    const s = T.startS + 3225, i = T.idx(s); P.place(T.px[i], T.pz[i], T.hd[i]); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
    const frames = async (k) => { let c = 0; for (; k > 0; k--) { n = 0; Render.frame(1 / 60, 1, P, 'chase', {}); c = n; await raf(); } return c; };
    const visit = async (V) => {
      if (V) D.visina = V; else delete D.visina;
      const it = Render.buildWorldSteps(T, 1, 2); while (!it.next().done); Render.resetCam();
      const calls = await frames(4), I = Render.info().memory, X = Render.world.dyn.visina;
      return { tex: I.textures, geo: I.geometries, calls, on: !!(X && X.oblaki && X.oblaki.m.visible && X.oblaki.n) };
    };
    const C = { oblaki: { od: 1870, gostota: 0.4, cesta: 0.2 } }, S = { sneg: { jeseni: 2070 } }, B = { ...C, ...S };
    await visit(null); const none = await visit(null), snow = await visit(S), all = [await visit(B), await visit(B), await visit(B)], after = await visit(null), out = { none, snow, all, after, sky: [] };
    await visit(B);
    const X = Render.world.dyn.visina, W = Render.world, line = () => X.sneg.U.uViL.value.y; out.line = [line()];
    for (const [season, tod, rain] of [['autumn', 'day', 0], ['autumn', 'dusk', 0], ['autumn', 'night', 1], ['winter', 'day', 0], ['summer', 'dusk', 1]]) {
      Render.setAtmos({ season, tod }, true); R.setRain(rain); await frames(3); out.sky.push([season, tod, rain, line(), X.oblaki.m.visible]);
    }
    out.same = Render.world === W; return out;
  });
  const say = (v) => `${v.tex} textures, ${v.geo} shapes, ${v.calls} calls`, [a, b, c] = r.all;
  T.check('the clouds are drawn near the top', a.on && b.on && c.on && !r.none.on, `${say(r.none)} → ${say(a)}`);
  T.check('visited again: textures and shapes do not grow', a.tex === b.tex && b.tex === c.tex && a.geo === b.geo && b.geo === c.geo, r.all.map(say).join('; '));
  T.check('one texture more than without the entry, and gone with it', a.tex - r.none.tex === 1 && r.after.tex === r.none.tex && r.after.geo === r.none.geo, `without again: ${say(r.after)}`);
  T.check('at most one draw call more, for the snow none', a.calls - r.none.calls <= 1 && r.snow.calls === r.none.calls, `${r.none.calls}, snow ${r.snow.calls}, both ${a.calls}`);
  T.check('the season moves the snow, the world stays', r.same && r.line[0] > 9000 && r.sky.every(v => (v[0] === 'autumn') === (v[3] === 2070)), JSON.stringify(r.sky));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | ').slice(0, 600));
} finally {
  await browser.close(); await srv.close();
}
T.done();
