// The old bodies' black trim is no glass (#2098, K222; js/render.js GLASS_TRIM): the KAZE RS, the VIHAR V8, the STRELA EV and the SAMUM 4x4
// have bumpers, sills, slats and arches near the darker glass's colour. Only their real glass is a pane; every pane out, the trim keeps its
// colour, and the glass is frosted. And each pane's place in the list (lx, js/core.js SIPE11) is the middle of the glass the renderer breaks
// for it, for the eight cars still on that list (the nearest pane to a knock breaks first: a wrong lx breaks the wrong one).
//   node tests/browser/sipe-obrobe.test.mjs
// @run 90 s
// @run with ^js\/(render|core)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('sipe-obrobe'), TOL = 0.03;   // (of half the length: about 6 cm)
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { camera: 'chase', damage: 1, rivals: 0 }, undefined, { seed: 777 });
  // each pane of the player's car: its lx on the list and the middle of its glass (by area; an old body's pane is its whole group g, a kit's side glass is split at its door)
  const places = () => page.evaluate(() => {
    const P = window.__game.race.player, v = Render.viewOf(P), p = v.body.geometry.attributes.position.array, hl = P.m.len / 2, R = v.body.geometry.userData.ranges || {};
    const inDoor = (sd, t) => { const o = (R['door' + sd] || { o: [0, 0] }).o; return t * 3 >= o[0] && t * 3 < o[1]; };   // (as xtPanes: a side's glass in its door's range D, the rest Q)
    return Core.panesOf(P.m).map(q => { const L = v.glassTris[q.g].filter(t => q.g < 2 || !q.k || (q.k[0] === 'D') === inDoor(q.k[1], t)); let a = 0, x = 0;
      for (const t of L) { const o = t * 9, e = [0, 1, 2].map(k => p[o + 3 + k] - p[o + k]), f = [0, 1, 2].map(k => p[o + 6 + k] - p[o + k]), s = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]); a += s; x += s * (p[o] + p[o + 3] + p[o + 6]) / 3; }
      return { id: q.id, lx: q.lx, at: a ? +(x / a / hl).toFixed(3) : null }; });
  });
  const lxOk = (id, L, n) => T.check(id + ': each pane\'s lx is the middle of its glass', L.length === n && L.every(q => q.at !== null && Math.abs(q.at - q.lx) <= TOL), JSON.stringify(L));
  for (const id of ['kaze', 'muscle', 'ev', 'truck']) {
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id);
    await startTrack(page, 'jezero');
    lxOk(id, await places(), 4);
    const r = await page.evaluate(() => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, 'chase', {}); fr(); fr();
      const v = Render.viewOf(P), col = () => v.body.geometry.attributes.color.array, c0 = Float32Array.from(col()), dark = [], pane = new Set(v.glassTris.flat());
      const near = (o) => Math.abs(c0[o] - 0.04) < 0.021 && Math.abs(c0[o + 1] - 0.05) < 0.021 && Math.abs(c0[o + 2] - 0.08) < 0.021 && c0[o + 2] - c0[o] < 0.025;
      for (let t = 0; t < c0.length / 9; t++) if ([0, 3, 6].every(q => near(t * 9 + q))) dark.push(t);
      const PL = Core.panesOf(P.m); for (let i = 0; i < PL.length; i++) P.pane.out[i] = 1; fr();
      const c = col(), changed = (t) => { for (let q = 0; q < 9; q++) if (c[t * 9 + q] !== c0[t * 9 + q]) return true; return false; };
      const out = { model: P.m.id, glass: v.glassTris.map(G => G.length), trim: dark.length, trimPane: dark.filter(t => pane.has(t)).length, trimPainted: dark.filter(changed).length, frosted: [...pane].filter(changed).length };
      g.resume(); return out;
    });
    const j = JSON.stringify(r), n = r.glass.reduce((a, b) => a + b, 0);
    T.check(id + ': four panes of real glass', r.model === id && r.glass.every(k => k > 0), j);
    T.check(id + ': the dark trim is there and is no pane', r.trim > 0 && r.trimPane === 0, j);
    T.check(id + ': every pane out: the glass frosted, the trim as it was', r.frosted === n && r.trimPainted === 0, j);
  }
  for (const id of ['vortex', 'pico', 'strega', 'p206']) {
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id);
    await startTrack(page, 'jezero');
    lxOk(id, await places(), 6);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
