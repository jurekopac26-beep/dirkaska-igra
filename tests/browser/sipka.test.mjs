// Šipka, Bolgarija (js/world-sipka.js, docs/proge/sipka.md): the world as the game builds it. The beech forest of the north slopes (LOOK.tree
// over the shared builder's trees: beech most of the forest, the conifers of the plantings a small part, a few lone beeches on the meadows),
// the stone tower on the summit above the finish (one, its steps, the flagpole), the cannons (two on the summit, four in the battery), the
// two memorial stones, the spring by the road. The frame's cost in the game's own view (the chase camera) at the start and by the finish
// under the limits of CLAUDE.md (~300 draw calls, ~900 thousand vertices). The four ways to drive it start. No page errors.
//   node tests/browser/sipka.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Šipka: the beech forest, the tower on the summit, the cannons, the frame\'s cost');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase' }, { width: 640, height: 360 }, { seed: 7 });
  await startTrack(page, 'sipka');
  const r = await page.evaluate(() => {
    const g = window.__game, R = g.race, W = Render.world, def = R.track.def, T = R.track;
    const src = [...document.scripts].map(s => s.src).some(s => /world-sipka\.js/.test(s));
    g.pause();
    // (the game paused, the frames drawn here in the game's own view: the chase camera behind the player's car)
    // (the vertices: those of every WebGL draw call of the last of the four frames, as tests/browser/perf.test.mjs counts them)
    let verts = 0; const GP = Object.getPrototypeOf(document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl')), wrap = (name, count) => { const f = GP[name]; if (f) GP[name] = function (...a) { verts += count(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    const P = R.player, cost = () => { for (let k = 0; k < 4; k++) { verts = 0; Render.frame(1 / 30, 1, P, 'chase', {}); } const i = Render.info().render; return { calls: i.calls, tris: i.triangles, verts }; };
    const start = cost();
    // the same view by the finish: the player's car set on the road 60 m before the line (the summit's end of the road)
    const i = T.idx(T.finishS - 60);
    P.place(T.px[i], T.pz[i], T.hd[i]); if (T.hasElev) P.y = P.py = T.hy[i]; P.roadY = P.y; P.q = T.query(P.x, P.z, i, P.q); Render.resetCam();   // (its place on the road known and the camera there at once, else it looks from under the ground)
    const finish = cost();
    return { src, theme: def.id, modes: def.modes, st: W.sipka || null, start, finish };
  });
  const s = r.st || {};
  T.check('the world: js/world-sipka.js loaded, its stats (out.sipka) there', r.src && r.theme === 'sipka' && !!r.st, JSON.stringify(s));
  const forest = s.beech + s.conifer, pb = s.beech / Math.max(1, forest);
  T.check('forest: beech most of it (over 3/4), the conifers of the plantings a small part, a few lone beeches on the meadows',
    s.beech > 300 && s.conifer > 0 && pb > 0.75 && pb < 0.98 && s.edge > 0 && s.edge < s.beech / 5,
    `${s.beech} beeches, ${s.conifer} conifers (${Math.round(pb * 100)} % beech), ${s.edge} lone beeches`);
  T.check('summit: one stone tower, its 9 steps, one flagpole', s.towers === 1 && s.steps === 9 && s.flag === 1, `towers ${s.towers}, steps ${s.steps}, flag ${s.flag}`);
  T.check('places: 6 cannons (2 on the summit, 4 in the battery), 2 memorial stones, the spring by the road', s.cannons === 6 && s.memorials === 2 && s.spring === 1,
    `cannons ${s.cannons}, memorials ${s.memorials}, spring ${s.spring}`);
  T.check('paths (OpenStreetMap): the trodden paths over the pass and the ridge, the long stairs, one map board, one guidepost', s.poti > 700 && s.stopnice > 40 && Array.isArray(s.tabla) && s.kazipot === 1,
    `paths ${Math.round(s.poti)} m, built steps ${s.stopnice}, board ${s.tabla}, guidepost ${s.kazipot}`);
  T.check('cost: the frame at the start under ~300 draw calls', r.start.calls > 0 && r.start.calls <= 300, `${r.start.calls} calls, ${r.start.tris} triangles`);
  T.check('cost: the frame at the start under ~900 thousand vertices', r.start.verts > 0 && r.start.verts <= 900e3, `${Math.round(r.start.verts / 1000)} thousand vertices`);
  T.check('cost: the frame by the finish under ~300 draw calls', r.finish.calls > 0 && r.finish.calls <= 300, `${r.finish.calls} calls, ${r.finish.tris} triangles`);
  T.check('cost: the frame by the finish under ~900 thousand vertices', r.finish.verts > 0 && r.finish.verts <= 900e3, `${Math.round(r.finish.verts / 1000)} thousand vertices`);
  T.check('modes: the four ways to drive it on one card', (r.modes || []).join(',') === 'race,tt,traffic,police', (r.modes || []).join(','));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
