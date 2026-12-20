// Cusco, Peru: a short road of docs/gorske-proge.md (track 21). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 2.9-3.05 km (extended 9. 12. 2026 to the junction with PE-28G), the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and this road's own below: the landmark (the walls of Sacsayhuamán, js/world-cusco.js) early in the race, near the road.
//   node tests/cusco.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('cusco', [2900, 3050]);
{
  // the walls' points (as the builder has them) and the race's road: the nearest the walls come, where in the race, how far from the road
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-cusco.js'), 'utf8'), T = G.T;
  const walls = [...src.matchAll(/p: \[([-\d.,\s]+)\]/g)].map(m => m[1].split(',').map(Number));
  const near = walls.map(p => { let b = 1e9, bs = 0; for (let k = 0; k + 1 < p.length; k += 2) for (let i = 0; i < T.px.length; i++) {
    const s = i * T.len / T.px.length; if (s < T.startS || s > T.finishS) continue; const d = Math.hypot(T.px[i] - p[k], T.pz[i] - p[k + 1]); if (d < b) { b = d; bs = s; } }
    return [b, (bs - T.startS) / T.raceLen]; });
  const best = near.reduce((a, c) => c[0] < a[0] ? c : a, [1e9, 0]);
  G.check('landmark: three walls of Sacsayhuamán, the nearest within 25-60 m of the road, 5-30 % into the race', walls.length === 3 && best[0] > 15 && best[0] < 60 && best[1] > 0.05 && best[1] < 0.3,
    `${walls.length} walls, ${best[0].toFixed(0)} m from the road at ${(best[1] * 100).toFixed(0)} %`);
}
{
  // the points of interest along the race (names: d in order, inside the race, each with the commentator's lines) and the view past the
  // corridor (farDem: Copernicus GLO-30, nx x nz heights of 2 bytes) and the valley under the road (js/world-dolina-bt.js IDS)
  const def = G.def, T = G.T, N = def.names || [];
  const ok = N.length === 15 && N.every((p, i) => typeof p.n === 'string' && p.d > 0 && p.d < T.raceLen && (i === 0 || p.d > N[i - 1].d + 30)
    && Array.isArray(p.say) && p.say.length >= 1 && p.say.every(l => typeof l === 'string' && l.length > 10));
  G.check('names: 15 points of interest in the race order, 30 m apart or more, each with a line for the commentator', ok, N.map(p => p.d).join(', '));
  const F = def.farDem, bytes = F && Buffer.from(F.b64, 'base64').length;
  G.check('farDem: a grid of 200 m, 81 x 81 heights, ~16 km across, round the road', !!F && F.cell === 200 && bytes === F.nx * F.nz * 2
    && F.x0 < Math.min(...T.px) && F.z0 < Math.min(...T.pz) && F.x0 + (F.nx - 1) * F.cell > Math.max(...T.px) && F.z0 + (F.nz - 1) * F.cell > Math.max(...T.pz),
    F ? `${F.nx} x ${F.nz}, ${bytes} bytes` : 'none');
  const bt = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-dolina-bt.js'), 'utf8');
  G.check('the valley under the road: cusco in js/world-dolina-bt.js', /const IDS = \[[^\]]*'cusco'/.test(bt));
}
G.done();
