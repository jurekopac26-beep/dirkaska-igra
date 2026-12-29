// Portobelo: the fort's outer walls (OSM city_wall, ways 945302751 and 945302752, right of the road at 1580-1650 m of the race) and the steps to the
// view point (way 113896860), in the world built in Node (tests/lib/svet.js). Each wall is one unbroken line from its first point on the map to
// its last, drawn whole, none of it in front of the barrier; no spectator, tree or bush is kept in it (the exclusions). The steps' line is drawn
// from the asphalt's edge on, without a gap at the barrier.
//   node tests/portobelo-obzidje.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

// (js/world-realizem15-portobelo.js wraps the track's builder, so index.html loads it after js/world-portobelo.js; buildWorld runs the track's own file last,
// and the pavements, the steps and the cobbles were missing here: it is run as soon as the builder is set)
const pred = (ctx) => { const E = ctx.World.ext; Object.defineProperty(E, 'portobelo', { configurable: true, enumerable: true, set(f) {
  Object.defineProperty(E, 'portobelo', { value: f, writable: true, configurable: true, enumerable: true });
  const js = 'js/world-realizem15-portobelo.js'; vm.runInContext(fs.readFileSync(path.join(__dirname, '..', js), 'utf8'), ctx, { filename: js }); } }); };
const { T, scene, out, ctx } = buildWorld(loadCore(), 'portobelo', { pred }), A = ctx.World.api;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// the up-facing triangles near the two places, in the world's metres: [three corners]
const up = [], near = (x, z) => (x > 1375 && x < 1420 && z > -652 && z < -640) || (x > 1440 && x < 1516 && z > -712 && z < -685);
scene.traverse((o) => {
  if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position) return;
  const p = o.geometry.attributes.position, ix = o.geometry.index, e = o.matrixWorld.elements, c = o.geometry.attributes.color, q = ix ? ix.count : p.count;
  const at = (k) => { const v = ix ? ix.getX(k) : k, x = p.getX(v), y = p.getY(v), z = p.getZ(v); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], c ? c.getX(v) - c.getZ(v) : 1]; };
  for (let k = 0; k + 2 < q; k += 3) { const a = at(k); if (!near(a[0], a[2])) continue; const b = at(k + 1), d = at(k + 2);
    if ((b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 1e-6) up.push([a, b, d]); }
});
// the heights of what lies over (x, z), only of stone and concrete (a little more red than blue: the steel rail has less, the grass far more)
const over = (x, z) => up.filter(([a, b, c]) => { const s = (p, q) => (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0]), u = s(a, b), v = s(b, c), w = s(c, a); return a[3] > 0.005 && a[3] < 0.09 && ((u >= -1e-6 && v >= -1e-6 && w >= -1e-6) || (u <= 1e-6 && v <= 1e-6 && w <= 1e-6)); })
  .map(([a, b, c]) => { const D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), l = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D, m = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D; return l * a[1] + m * b[1] + (1 - l - m) * c[1]; });

// 1. the walls: walked along OSM's line every 0.5 m, moved out to 1.05 m behind the barrier where the map's wall lies nearer the road
const MAP = [[[1447.5, -691.2], [1447.1, -695], [1464.3, -698], [1465.7, -694.2]], [[1483.8, -698.7], [1483.5, -702.4], [1500.3, -705.2], [1503, -694.2], [1510.2, -694.5]]];
for (const [w, L] of MAP.entries()) {
  let gap = 0, all = 0, front = 0, far = 0;
  for (let k = 0; k + 1 < L.length; k++) for (let t = 0.25; t < 1; t += 0.05) {
    const x0 = L[k][0] + (L[k + 1][0] - L[k][0]) * t, z0 = L[k][1] + (L[k + 1][1] - L[k][1]) * t, g = (x, z) => over(x, z).some((y) => y > A.nrGround(x, z) + 0.8);
    all++; let hit = false;
    for (let r = 0; r <= 3.2 && !hit; r += 0.2) for (let a = 0; a < 16 && !hit; a++) { const x = x0 + Math.cos(a * Math.PI / 8) * r, z = z0 + Math.sin(a * Math.PI / 8) * r; if (g(x, z)) { hit = true; far = Math.max(far, r); if (A.nrNear(x, z).dd < 0.5) front++; } }
    if (!hit) gap++;
  }
  check(`wall ${w + 1}: drawn along the whole of the map's line (within 3.2 m of it), nothing of it in front of the barrier`, gap === 0 && front === 0, `${gap} of ${all} points without a wall, ${front} in front of the barrier, at most ${far.toFixed(1)} m off`);
}
const cw = out.cityWalls || [];
check('the walls: two unbroken lines, no step over 2.6 m, all at least 1 m behind the barrier', cw.length === 2 && cw.every((P) => P.every(([x, z], k) => A.nrNear(x, z).dd > 0.99 && (!k || Math.hypot(x - P[k - 1][0], z - P[k - 1][1]) < 2.6))),
  cw.map((P) => `${P.length} points, ${Math.min(...P.map(([x, z]) => A.nrNear(x, z).dd)).toFixed(2)} m`).join('; '));

// 1b. the town's wall (way 744925773, 2300 m): from the map's first point to its last with one opening, at the map's entrance; behind the barrier, along the map's line, in no house
{
  const W = out.stena || [], M = [[2173.1, -672.4], [2150.7, -664.7], [2139.2, -659.7], [2107.3, -645.4], [2108.7, -695.5], [2168.8, -705.1]], all = W.flat(), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const off = (p) => Math.min(...M.slice(1).map((b, k) => { const a = M[k], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / D(a, b) ** 2)); return D(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }));
  const two = W.length === 2, gate = two ? D(W[0][W[0].length - 1], W[1][0]) : 0, near = Math.min(...all.map((p) => A.nrNear(p[0], p[1]).dd)), far = Math.max(...all.map(off));
  const house = (p) => ctx.PB_DATA.bld.some((b) => { const c = Math.cos(b[4]), s = Math.sin(b[4]), x = p[0] - b[0], z = p[1] - b[1]; return Math.abs(x * c + z * s) < b[2] / 2 && Math.abs(-x * s + z * c) < b[3] / 2; }), inside = all.filter(house).length;
  check('the town\'s wall: whole as on the map, open only at its entrance, behind the barrier, in no house', two && gate > 2 && gate < 5 && D(W[0][0], M[0]) < 3 && D(W[1][W[1].length - 1], M[5]) < 3 && near > 0.9 && far < 5 && !inside && W.every((L) => L.every((p, k) => !k || D(p, L[k - 1]) < 3)),
    `${all.length} points, the entrance ${gate.toFixed(1)} m, ${near.toFixed(2)} m behind the barrier, at most ${far.toFixed(1)} m off the line, ${inside} in a house`);
}
// 2. the steps: from the asphalt's edge (half the road's width from the axis) along the first 30 m of the line
{
  const a = [1382.2, -645.2], b = [1419.2, -646.8], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let from = 0, gap = 0, all = 0;
  for (let t = 0.1; t < 30; t += 0.25) {
    const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L; let d = 1e9, i = 0;
    for (let k = 0; k < T.N; k++) { const e = Math.hypot(x - T.px[k], z - T.pz[k]); if (e < d) { d = e; i = k; } }
    const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; if (lat < T.wAt(i) + 1) continue;
    if (!all) from = t; all++; if (!over(x, z).some((y) => y > (A.nrNear(x, z).dd > 0 ? A.nrGround(x, z) : T.hy[i] - 0.6))) gap++;
  }
  check('the steps: concrete from the asphalt\'s edge on, no gap at the barrier', all > 60 && gap === 0, `${gap} of ${all} points without it, from ${from.toFixed(1)} m along the line`);
}
// 3. the pavements of the side streets (OpenStreetMap maps them only there, the main road has none): each of the three streets with room for one has its own, all behind the barrier
{
  const pl = out.plocniki || [], by = {}; for (const [m] of pl) by[m] = (by[m] || 0) + 1;
  const near = Math.min(...pl.map(([, x, z]) => A.nrNear(x, z).dd));
  check('the pavements: along the three side streets with one on the map, none in front of the barrier', [1908, 1947, 2041].every((m) => by[m] >= 10) && Object.keys(by).length === 3 && near > 0.8,
    `${Object.entries(by).map(([m, k]) => `${m} m: ${k} pieces`).join(', ')}; the nearest ${near.toFixed(1)} m behind the barrier`);
}
// 4. the old town's cobbled streets (OSM surface=unhewn_cobblestone: 1803, 1908 and 1947 m): stones along the whole of each strip, no asphalt left under them, no other street cobbled
{
  const S = [], tri = { tlak: 0, both: 0 }, tl = out.tlak, ob = {}; for (const c of T.def.stranske) for (let k = 0; k + 3 < c[6].length; k += 2) S.push([c[0], ...c[6].slice(k, k + 4)]);
  const street = (x, z) => { let d = 1e9, m = 0; for (const [q, x0, z0, x1, z1] of S) { const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))), e = Math.hypot(x - x0 - dx * t, z - z0 - dz * t); if (e < d) { d = e; m = q; } } return m; };
  const cen = (g, f) => { const p = g.attributes.position, ix = g.index.array; for (let k = 0; k < ix.length; k += 3) f([0, 1, 2].reduce((s, j) => s + p.getX(ix[k + j]), 0) / 3, [0, 1, 2].reduce((s, j) => s + p.getZ(ix[k + j]), 0) / 3); };
  if (tl) cen(tl.geometry, (x, z) => { tri.tlak++; const m = street(x, z); ob[m] = (ob[m] || 0) + 1; });
  scene.traverse((o) => { if (o.userData.stranska && !o.userData.tlak && o.visible) cen(o.geometry, (x, z) => { if ([1803, 1908, 1947].includes(street(x, z))) tri.both++; }); });
  check('the cobbled streets: stones on the three the map paves so and on no other, no asphalt left in them', !!tl && Object.keys(ob).join() === '1803,1908,1947' && tri.both === 0 && tl.material.map === A.saCobble(),
    `${Object.entries(ob).map(([m, k]) => `${m} m: ${k} triangles`).join(', ')}; ${tri.both} of asphalt`);
}
// 5. the town's streets away from the road (26. 12. 2026): on the ground, behind the barrier, none through a mapped house, cobbles only where the map has them
{
  const M = [], st = out.stats.mesto, B = ctx.PB_DATA.bld; scene.traverse((o) => { if (o.userData.ulica) M.push(o); });
  let front = 0, house = 0, buried = 0, all = 0, y1 = 0;
  for (const m of M) { const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k += 5) for (const j of [1, 2, 3]) {   // (rows of five: the outer two are the skirts)
    const x = p.getX(k + j), z = p.getZ(k + j), q = A.nrNear(x, z), h = p.getY(k + j) - A.nrGround(x, z); all++; if (q.i >= 0 && q.dd < 0.75) front++; if (h < 0.05) buried++; y1 = Math.max(y1, h);
    if (B.some((b) => { const c = Math.cos(b[4]), s = Math.sin(b[4]), u = x - b[0], v = z - b[1]; return Math.abs(u * c + v * s) < b[2] / 2 && Math.abs(-u * s + v * c) < b[3] / 2; })) house++; } }
  check('the town\'s streets: two meshes, on the ground, behind the barrier, in no house', M.length === 2 && all > 900 && !front && !house && !buried && y1 < 0.2, `${all} points, ${front} in front, ${house} in a house, ${buried} buried, at most ${y1.toFixed(2)} m over the ground`);
  check('the town\'s streets: each on the map is drawn, with pavements; four masts at the lit pitch', st.ulice.length === 14 && st.ulice.every((m) => m >= 10) && st.plocnik > 150 && st.stebri === 4, `${st.ulice.join(', ')} m, pavements ${st.plocnik} m, ${st.stebri} masts`);
}
console.log(`${n - bad}/${n} OK`); process.exit(bad ? 1 : 0);
