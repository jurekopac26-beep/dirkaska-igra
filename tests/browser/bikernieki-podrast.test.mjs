// The low plants of Biķernieki's woods (bkFloor in js/world-bikernieki.js) and the ways beside the lap (js/world-realizem15-bikernieki.js, laid
// after them; js/world-bikernieki-poti.js's paths before them): no plant stands on a drawn way. On 25. 12. 2026 some
// 200 did, 38 of them through the asphalt of the side branch at ~960 m. Measured on the built meshes, seen from above: no corner of a plant
// inside a triangle of js/world-realizem15-bikernieki.js's ways, no plant's middle on any way; and most of the plants still there.
//   node tests/browser/bikernieki-podrast.test.mjs
// @run 40 s
// @run with ^js/world(-bikernieki(-poti|-obcestje)?|-realizem15-bikernieki|-rbring)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: no low plants on the side roads and paths');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
  await startTrack(page, 'bikernieki');
  const r = await page.evaluate(() => {
    const C = 8, grid = new Map(), ways = {}, plants = [];
    const tris = (m, f) => { const g = m.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count; for (let k = 0; k < n; k += 3) f([0, 1, 2].map(q => { const v = I ? I.getX(k + q) : k + q; return [P.getX(v), P.getZ(v), P.getY(v)]; })); };
    Render.world.root.traverse(m => {
      if (m.name === 'woodFloor') tris(m, t => plants.push(t));
      if (['osmWays', 'poti', 'roadside-asphalt'].includes(m.name)) tris(m, t => {
        t.way = m.name; ways[m.name] = (ways[m.name] || 0) + 1; const X = t.map(p => p[0]), Z = t.map(p => p[1]);
        for (let i = Math.floor(Math.min(...X) / C); i <= Math.floor(Math.max(...X) / C); i++) for (let j = Math.floor(Math.min(...Z) / C); j <= Math.floor(Math.max(...Z) / C); j++) { const k = i + ',' + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); }
      });
    });
    const side = (a, b, x, z) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
    const on = ([x, z], osm) => (grid.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || []).some(t3 => { if (osm && t3.way !== 'osmWays') return false; const [a, b, c] = t3, s = side(a, b, x, z), t = side(b, c, x, z), u = side(c, a, x, z); return (s > 1e-6 && t > 1e-6 && u > 1e-6) || (s < -1e-6 && t < -1e-6 && u < -1e-6); });
    const top = (t) => t.reduce((a, b) => (b[2] > a[2] ? b : a));   // (a plant's middle)
    const hit = plants.filter(t => t.some(p => on(p, true)) || on(top(t), false)), TR = window.__game.race.track, at = {};
    for (const t of hit) { const i = TR.nearestIdx(t[0][0], t[0][1]), d = (((i * TR.ds - TR.startS) % TR.len) + TR.len) % TR.len, k = Math.floor(d / 50) * 50; at[k] = (at[k] || 0) + 1; }
    return { plants: plants.length, ways, hit: hit.length, at };
  });
  T.check('the plants and the ways are there', r.plants > 20000 && r.ways.osmWays > 1000, `${r.plants} triangles of plants, ${JSON.stringify(r.ways)} of ways`);
  T.check('no plant on a way', r.hit === 0, `${r.hit} triangles of plants over a way, by metres after the start: ${JSON.stringify(r.at)}`);
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
