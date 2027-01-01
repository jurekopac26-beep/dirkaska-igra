// The winter on NIZKA (js/render.js seasonWorld) where a world paints or swaps shapes itself. Isuna: the gravel's snow greyed by the world
// (js/world-isuna-faza3.js, dust) has to reach the joined cells too (js/telefon-spoj.js), else the strip beside the road is turquoise.
// Montréal: the concrete walls' far shape (js/world-montreal.js, C.wallLo) is painted like the near one (world.seasonGeos), whichever is shown.
// Trebević: the trees' light shape past 60 m (js/world-prelaz.js, treeLod) too: a race begun in winter had them in the summer's green.
//   node tests/browser/zima-nizka-izven-spoja.test.mjs          (GAME_ROOT=<folder>: another copy of the game)
// @run 90 s
// @run with ^js\/(telefon-spoj|render|world-isuna-faza3|world-montreal|world-prelaz|world-gore)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('NIZKA pozimi: barve, ki jih svet zapiše sam');
const srv = await serve(), browser = await launch();
const probe = (page) => page.evaluate(() => {
  const g = __game, t = g.race.track, P = g.race.player, js = World.telefonSpoj.js; g.pause();
  const ms = [], shapes = new Map(); Render.world.root.traverse(o => { if (o.isMesh) for (const m of o.spoj ? o.spoj.ms : [o]) { ms.push(m); shapes.set(m, new Set([m.geometry])); } });
  const frame = () => Render.frame(1 / 60, 1, P, 'chase', {});
  // the joined cells whose colours are not their meshes' own
  const stale = () => js.filter(J => { const c = J.mesh.geometry.attributes.color; if (J.done || !c || c.noSeason) return false; let o = 0;
    for (const m of J.ms) { const a = m.geometry.attributes.color, k = a.count * a.itemSize; for (let i = 0; i < k; i++) if (Math.abs(a.array[i] - c.array[o + i]) > 1e-4) return true; o += k; } return false; }).length;
  // the meshes with two shapes: the share of the points of the one with fewer that lie on a point of the other, none of which has its colour
  const apart = () => { let n = 0, bad = 0; for (const [m, G] of shapes) if (G.size > 1 && !m.isInstancedMesh) {
    const [a, b] = [...G].sort((p, q) => p.attributes.position.count - q.attributes.position.count), key = (p, i) => [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(), at = new Map();
    const A = a.attributes, B = b.attributes; for (let i = 0; i < B.position.count; i++) { const k = key(B.position, i); if (!at.has(k)) at.set(k, []); at.get(k).push(i); }
    for (let i = 0; i < A.position.count; i++) { const q = at.get(key(A.position, i)); if (!q) continue; n++;
      if (!q.some(j => Math.abs(A.color.getX(i) - B.color.getX(j)) + Math.abs(A.color.getY(i) - B.color.getY(j)) + Math.abs(A.color.getZ(i) - B.color.getZ(j)) < 0.02)) bad++; } }
    r.points = n; return n ? +(bad / n).toFixed(4) : 0; };
  frame(); const r = { cells: js.length, winter: stale() };
  for (let k = 0; k < 14; k++) { const i = t.idx(t.len * k / 14); P.place(t.px[i], t.pz[i], t.hd[i]); if (t.hasElev) P.y = P.py = t.hy[i]; P.q = t.query(P.x, P.z, i, P.q); Render.resetCam(); frame(); frame(); for (const m of ms) shapes.get(m).add(m.geometry); }
  r.swapped = [...shapes].filter(([m, G]) => G.size > 1 && !m.isInstancedMesh).length; r.apart = apart();
  // the trees' two shapes: their colours as the race began in winter against those of the summer and of the winter after it
  const trees = new Map(); for (const [m, G] of shapes) if (G.size > 1 && m.isInstancedMesh) for (const q of G) { const c = q.attributes.color; if (c && !c.noSeason) trees.set(c, c.array.slice()); }
  const same = () => [...trees].filter(([c, a]) => a.every((v, i) => Math.abs(v - c.array[i]) < 1e-4)).length; r.trees = trees.size;
  Render.setAtmos({ season: 'summer', tod: 'day' }); frame(); frame(); r.summer = stale(); r.apartSummer = apart(); r.treesSummer = same();
  Render.setAtmos({ season: 'winter', tod: 'day' }); frame(); frame(); r.again = stale(); r.apartAgain = apart(); r.treesAgain = same();
  return r;
});
try {
  await Promise.all(['isuna', 'montreal', 'trebevic'].map(async (id) => {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { detail: 'low', quality: 'normal', shadows: 1, camera: 'chase', weather: 'dry', season: 'winter', tod: 'day', mode: 'tt' }, { width: 480, height: 270 }, { seed: 11 });
    await startTrack(page, id); const r = await probe(page); console.log('  ' + id + ' ' + JSON.stringify(r));
    T.check(id + ': joined cells in the winter as their meshes', r.cells > 20 && r.winter === 0, r.winter + ' of ' + r.cells);
    T.check(id + ': in the summer after it and the winter again too', r.summer === 0 && r.again === 0, r.summer + ', ' + r.again);
    if (id === 'montreal') T.check(id + ': the walls\' far shape coloured as the near one', r.swapped > 5 && r.points > 1000 && Math.max(r.apart, r.apartSummer, r.apartAgain) < 0.02, [r.swapped, r.points, r.apart, r.apartSummer, r.apartAgain].join(' '));
    if (id === 'trebevic') T.check(id + ': the trees near and far in the winter\'s colours from the start of the race', r.trees > 3 && r.treesSummer === 0 && r.treesAgain === r.trees, [r.trees, r.treesSummer, r.treesAgain].join(' '));
    T.check(id + ': no page errors', !errors.length, errors.slice(0, 3).join(' | '));
  }));
} finally { await browser.close(); await srv.close(); }
T.done();
