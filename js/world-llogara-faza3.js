// WORLD — Llogara, Albanija: the third phase (docs/proge/llogara.md, »Tretja faza«; the user's choices of 23. 12. 2026)
// Hooked by wrapping the look's own hooks (PL_LOOK.llogara.pre, .extra): loaded after js/world-llogara-obcestje.js.
//
// Drawn:
//  - two car parks at their outline on the map, empty: way 1319029126 by the drive at 2.15 km and way 1189458326 between two legs of the road
//    at 3.76 km. Draped on the slope as it is (no level plot: the terrain stays).
//  - the steps between the legs of the triple hairpin (way 1189458327, highway=steps).
//  - the guidepost of the footpath at 2.67 km (node 9700645643), its boards blank.
//  - on the drive at 2.15 km (way 527283423) the lift gate (node 5126484715) and the gate (node 12207208355).
//  - the buildings within 60 m of the road that OpenStreetMap does not have and Microsoft's machine-read footprints do (through Overture Maps).
//  - the masonry foot of the two houses right of the road at ~470 and ~510 m as a stone wall, in courses, up to under the windows, the first one's in storeys of
//    3 m with windows (the user's choices of 23. 12. 2026).
// The two new footpaths (ways 1414497629, 1189458324): js/world-realizem15-llogara.js, with the other four.
// Not drawn, no such thing in the data: a bus stop at 5.19 km (node 6470054941 is highway=stop, the stop sign that stands already) and boards at
//   2.45 km (way 724488386 is a building with information=office). The retaining wall 1319029074 stands already (the passes' masonry wall), so
//   do the four other footpaths and the guidepost at 5.69 km.
// Assumed: the car parks' gravel (no surface mapped); the steps' width (0.9 m), their stone and their place (the game's wider road leaves 2-3 m
//   between the legs there: they go down along the foot of the wall, not across it); the gates' look, both closed, and the gate's place (on
//   the map nearer the road, where the game's verge is: it stands farther out along the drive); of the buildings everything but the footprint: their height is a one-storey
//   house's or, under 30 m2, a shed's. A building the game's wider road would cut is moved straight back as in js/world-llogara.js (housesBack),
//   up to 10 m; one that still does not clear the road, or stands on another building or another thing's room, stays out. So do
//   the three above the triple hairpin (STEEP): the game's hillside is far steeper there than the real one, a hut would be a 5-9 m wall.
// Places are kept from the finish line, as in js/world-llogara-obcestje.js. The terrain, the road and the driving are untouched.
// Data: © OpenStreetMap contributors, ODbL 1.0; the buildings Microsoft ML Buildings, ODbL 1.0, both through Overture Maps Foundation
// (release 2026-12-16).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.llogara) return;
  const API = World.api, L = API.PL_LOOK.llogara;
  const { box, caGround, lerp, ouRod, rng, vrDist, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the car parks: [the OSM way, its outline, metres from the finish point: x east, z south]
  const PARKS = [
    [1319029126, [-1821.0, -3120.8, -1782.1, -3137.4, -1788.8, -3148.8, -1800.4, -3142.8, -1811.2, -3140.1, -1815.8, -3141.2, -1819.3, -3142.0, -1821.9, -3143.3, -1827.3, -3141.1]],
    [1189458326, [-1204.5, -1808.1, -1212.6, -1812.0, -1220.4, -1790.4, -1224.9, -1774.2, -1223.5, -1763.6, -1219.6, -1763.2, -1213.1, -1764.4, -1213.8, -1775.1, -1213.4, -1783.7, -1211.3, -1793.1, -1207.0, -1803.1]],
  ];
  // the steps: their upper and lower end along the upper leg (metres from the finish point), their width
  const STEPS = { top: [-1010.0, -1677.0], foot: [-1005.1, -1660.2], w: 0.9 };
  const GUIDE = [-1742.4, -2634.8], LIFT = [-1780.6, -3150.4], GATE = [-1761.7, -3116.4], DRIVE = [-1750.2, -3112.9, -1760.8, -3115, -1782.2, -3153.6, -1794.9, -3175.2];
  // the machine-read buildings: [the middle x, z, metres from the finish point, length, width, the angle of the length]
  const ML = [
    [-2179.9, -4635.1, 15.1, 11.9, -0.28], [-2168.6, -4684.2, 4.6, 2.5, 0.04], [-2163.1, -4689.0, 6.0, 2.7, -0.22], [-2017.6, -4626.6, 7.7, 6.3, 0.11], [-1936.7, -4668.6, 16.6, 14.4, -0.98],
    [-1959.3, -4560.5, 13.6, 6.3, -1.26], [-1800.8, -4638.4, 14.8, 12.7, 0.20], [-1875.0, -4537.2, 22.0, 18.1, -0.83], [-1900.5, -4501.8, 14.1, 10.4, -1.03], [-1879.2, -4461.8, 4.7, 3.4, -1.23],
    [-1780.8, -4118.3, 5.7, 4.2, 0.13], [-1748.1, -3015.0, 10.2, 6.3, 1.52], [-1733.0, -3010.6, 4.0, 3.8, 1.40], [-1779.9, -2947.0, 6.6, 5.2, -0.51], [-1798.8, -2923.4, 5.0, 4.8, 1.01],
    [-1761.9, -2889.6, 11.9, 5.4, 0.95], [-1756.2, -2878.2, 6.1, 3.9, 0.73], [-1763.8, -2837.3, 4.5, 3.2, 1.53], [-1562.1, -2154.4, 4.0, 3.5, -1.32], [-1536.6, -2203.3, 5.0, 4.1, -1.52],
    [-1535.1, -2128.3, 6.3, 5.8, -1.53], [-1020.7, -1631.8, 6.2, 6.0, 1.14], [-1017.6, -1626.7, 6.2, 4.9, -0.62], [-1014.4, -1623.3, 4.6, 3.4, -0.40], [-1011.9, -1653.1, 10.9, 3.2, 1.52],
    [-743.5, -1141.9, 5.7, 5.1, 0.29], [-399.4, -983.6, 9.3, 6.4, -1.55], [-376.6, -975.0, 9.7, 6.0, 0.41], [-362.8, -998.2, 7.5, 5.7, -0.96], [-339.6, -950.0, 9.9, 6.1, 1.40],
    [-343.4, -925.9, 5.5, 4.4, 0.27], [-324.1, -894.3, 8.6, 4.5, 0.12], [-131.9, -923.3, 5.0, 3.0, -0.53], [239.0, -450.9, 3.9, 3.2, -1.23], [-27.2, 9.2, 4.3, 3.5, -0.62],
    [-17.3, 14.7, 5.5, 5.1, 0.24], [-22.6, 35.8, 8.9, 5.3, -0.04],
  ];
  const STEEP = [21, 22, 23];   // (of ML, from 0: at 4.36 km, above the hairpin, where the game's hillside is a 5-9 m drop under a hut of 4-6 m)
  const MASONRY = [7, 8];   // (of ML: the two houses at ~470 and ~510 m, their smooth grey foot drawn as a stone wall)
  const STOREYS = 7;   // (of ML: the house at ~472 m, seen from ~440 m on: its foot in storeys of 3 m with windows)
  const PATH_R = 1.9;   // (the circles of the two new footpaths: js/world-realizem15-llogara.js, half the width + 1.4, sc; the side roads' are wider, the stop sign's narrower)
  // where a few people of the second phase stood and a building or a car park is now: [x, z, metres from the finish point, radius]. They are no longer
  // there and nor is their room, which the bands beside the road (below) had drawn around: it is still kept for them, or the plants behind it would move
  const GONE = [[-2159.744, -4688.082, 2.050], [-2161.704, -4687.642, 2.050], [-2163.663, -4687.207, 2.050], [-2165.612, -4686.779, 2.050], [-2167.554, -4686.357, 2.050], [-124.633, -926.473, 1.525], [-22.442, 20.033, 2.050], [-17.951, 21.270, 2.050], [-1211.788, -1810.524, 2.050], [-1205.849, -1807.738, 2.050]];
  const CELL = 1.5;   // (the car parks' grid)

  const inside = (p, x, z) => { let c = false; for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) { const zi = p[2 * i + 1], zj = p[2 * j + 1]; if ((zi > z) !== (zj > z) && x < (p[2 * j] - p[2 * i]) * (z - zi) / (zj - zi) + p[2 * i]) c = !c; } return c; };

  // a car park: rows across its longer way every 1.5 m, each from edge to edge of the outline; [x, z] of the rows' points, seven to thirteen in a row
  function parkRows(p) {
    let a = 0, b = 0, m = -1; const n = p.length / 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(p[2 * i] - p[2 * j], p[2 * i + 1] - p[2 * j + 1]); if (d > m) { m = d; a = j; b = i; } }
    const ux = (p[2 * b] - p[2 * a]) / m, uz = (p[2 * b + 1] - p[2 * a + 1]) / m, rows = []; let wide = 0;
    for (let k = 0, K = Math.round(m / CELL); k <= K; k++) { const t = lerp(0.3, m - 0.3, k / K); let lo = 1e9, hi = -1e9;
      for (let i = 0, j = n - 1; i < n; j = i++) { const q = e => { const x = p[2 * e] - p[2 * a], z = p[2 * e + 1] - p[2 * a + 1]; return [x * ux + z * uz, z * ux - x * uz]; }, A = q(j), B = q(i);
        if ((A[0] > t) === (B[0] > t)) continue; const v = lerp(A[1], B[1], (t - A[0]) / (B[0] - A[0])); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (hi > lo) { rows.push([t, lo, hi]); wide = Math.max(wide, hi - lo); } }
    const C = Math.max(6, Math.min(12, Math.round(wide / CELL)));
    return rows.map(([t, lo, hi]) => Array.from({ length: C + 1 }, (_, j) => { const v = lerp(lo, hi, j / C); return [p[2 * a] + ux * t - uz * v, p[2 * a + 1] + uz * t + ux * v]; }));
  }
  // the gravel 0.2 m above the slope (the way 312064075 runs along the second one, its own gravel up to 0.1 m above: under this one, not flickering through it), its outer points sunk into it; the shade drifts from place to place
  function drawPark(scen, rows, R) {
    const mak = L.llMak, K0 = rows.length - 1, C0 = rows[0].length - 1;
    if (mak) {   // (the seventh round: the gravel picture, thinning out into the ground at the outline; the worn, darker lane through the middle)
      const V = rows.map((r, k) => r.map(([x, z], j) => { const e = k === 0 || k === K0 || j === 0 || j === C0, sh = 0.9 + R() * 0.14, y = caGround(x, z); mak.taken([x, y + (e ? -0.1 : 0.2), z]); return [[x, y + (e ? 0.04 : 0.2), z], [...mak.col(x, z, e ? 0.6 : 0.12, sh), e ? 0 : 1]]; }));
      for (let k = 0; k < K0; k++) for (let j = 0; j < C0; j++) mak.quad(V[k][j], V[k][j + 1], V[k + 1][j + 1], V[k + 1][j]);
      return;
    }
    const gr = L.gravel, ed = gr.map((v, i) => lerp(v, L.grass[i], 0.5)), K = rows.length - 1, C = rows[0].length - 1;
    const S = rows.map((r, k) => r.map(([x, z], j) => { const e = k === 0 || k === K || j === 0 || j === C, sh = 0.92 + R() * 0.14; return [[x, caGround(x, z) + (e ? -0.1 : 0.2), z], (e ? ed : gr).map(v => v * sh)]; }));
    for (let k = 0; k < K; k++) for (let j = 0; j < C; j++) { const a = S[k][j], b = S[k][j + 1], c = S[k + 1][j + 1], d = S[k + 1][j];
      scen.get((a[0][0] + c[0][0]) / 2, (a[0][2] + c[0][2]) / 2).quadUp(a[0], b[0], c[0], d[0], [a[1], b[1], c[1], d[1]]); }
  }

  // the steps: from the upper leg's verge down along its wall (battered 1 in 20 under bar + 0.42) to the lower leg's shelf, each a block of stone
  // down into the ground; [x, z, the heading, the tread's height, the way's length per step]
  function stepLine(fx, fz) {
    const near = (p) => { let b = 0, m = 1e9; for (let i = 0; i < T.N; i++) { const d = Math.hypot(T.px[i] - p[0] - fx, T.pz[i] - p[1] - fz); if (d < m) { m = d; b = i; } } return b; };
    const i0 = near(STEPS.top), i1 = near(STEPS.foot), dir = i1 > i0 ? 1 : -1, p = STEPS.top, sd = (p[0] + fx - T.px[i0]) * T.nx[i0] + (p[1] + fz - T.pz[i0]) * T.nz[i0] > 0 ? 1 : -1;
    const at = (q, o) => { const i = Math.floor(q), f = q - i, m = (A) => lerp(A[i], A[i + 1], f), bar = m(sd > 0 ? T.br : T.bl) + o; return [m(T.px) + m(T.nx) * sd * bar, m(T.pz) + m(T.nz) * sd * bar, m(T.hy)]; };
    const top = T.hy[i0] - 0.3, F = at(i1, 1.6), foot = caGround(F[0], F[1]), H = top - foot, n = Math.round(H / 0.24); if (!(H > 2)) return [];
    return Array.from({ length: n }, (_, k) => { const y = lerp(top, foot + 0.24, k / (n - 1)), q = i0 + (i1 - i0) * (k + 0.5) / n, o = 0.42 + 0.05 * (T.hy[Math.round(q)] - y) + STEPS.w / 2, [x, z] = at(q, o), A = at(q - 0.5, o), B = at(q + 0.5, o);
      return [x, z, Math.atan2(B[1] - A[1], B[0] - A[0]), y, Math.abs(i1 - i0) * Math.hypot(B[0] - A[0], B[1] - A[1]) / n, dir]; });
  }

  /* ---- the buildings ---- */
  const corners = (x, z, l, w, a) => { const c = Math.cos(a), s = Math.sin(a); return [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]].map(([u, v]) => [x + c * u - s * v, z + s * u + c * v]); };
  const apart = (A, B) => [A, B].some(Q => Q.some((p, i) => { const q = Q[(i + 1) % 4], nx = q[1] - p[1], nz = p[0] - q[0], pr = R => R.map(r => r[0] * nx + r[1] * nz), a = pr(A), b = pr(B); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); }));
  const inRect = (b, x, z, r) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z; return Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - b.L / 2), Math.max(0, Math.abs(dz * c - dx * s) - b.W / 2)) < r; };
  function houses(k, room, fx, fz, rings) {
    const own = [], left = [];
    ML.forEach(([x, z, l, w, ang], id) => {
      x += fx; z += fz; let m = 0; // its outline against the barrier line, every quarter of a side (a road bending towards a long side cuts it between its corners): the
      // point nearest to the road or within its barrier. (vrNear answers in one object of its own: read before the next question.)
      const cut = () => { const C = corners(x, z, l, w, ang); let at = null, m = 1.2; for (let j = 0; j < 16; j++) { const A = C[j >> 2], B = C[((j >> 2) + 1) % 4], t = (j % 4) / 4, v = vrNear(lerp(A[0], B[0], t), lerp(A[1], B[1], t)); if (v.i >= 0 && v.dd < m) { m = v.dd; at = { i: v.i }; } } return at; };
      let hit = cut();
      for (; hit && m < 4; m++) { const i = hit.i, sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1; x += T.nx[i] * sd * 2.5; z += T.nz[i] * sd * 2.5; hit = cut(); }
      const b = { x, z, L: l, W: w, ang, h: 0, kind: l * w < 30 ? 1 : 0, ml: m * 2.5, wall: MASONRY.includes(id), fl: id === STOREYS }, C = corners(x, z, l + 0.8, w + 0.8, ang);
      const why = hit ? 'road' : k.blds.some(q => !apart(C, corners(q.x, q.z, q.L, q.W, q.ang))) ? 'building' : room.some(e => inRect(b, e.x, e.z, e.r)) || (k.P.pads || []).some(p => inRect(b, p.x, p.z, p.r)) ? 'room' : STEEP.includes(id) ? 'slope' : '';
      if (why) { left.push([id, why]); return; }
      k.blds.push(b); own.push(b); const e = k.exclPush(x, z, Math.hypot(l, w) / 2 + 1.5); e.sc = true; rings.push(e); });
    return { own, left };
  }

  /* The bands beside the road (js/world-chase-bt6.js, -bt28.js, -bt69.js) run after this file's extra, each on one random sequence for the whole
     track: a place refused in it would lay out everything behind it anew. So they are asked without the new things' circles (own: the car
     parks', the guidepost's, the buildings' and the two footpaths') and draw as in the second phase; what falls on a new place goes into a
     builder that is never shown (off). API.Chunks, the bands' own meshes, is put back at the end of the look's extra (L.pre). */
  function bands(k, own, fx, fz) {
    const ex0 = k.excluded, ex = (x, z, q) => (q !== 2 && GONE.some(([a, b, r]) => (x - a - fx) ** 2 + (z - b - fz) ** 2 < r * r)) || ex0(x, z, q), scen = k.scen, on = (x, z) => own.some(e => (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r), off = () => new API.GB();
    k.excluded = (x, z, q) => { if (!ex(x, z, q)) return false; if (!on(x, z)) return true;
      const r = own.map(e => e.r); for (const e of own) e.r = 0; const v = ex(x, z, q); own.forEach((e, i) => { e.r = r[i]; }); return v; };
    k.llOff = on;   // (the soft patches, js/world-llogara-obcestje.js: none there either)
    k.scen = Object.create(scen, { get: { value: (x, z) => on(x, z) ? off() : scen.get(x, z) } });
    API.Chunks = class extends API.Chunks { get(x, z) { return on(x, z) ? off() : super.get(x, z); } };
  }

  // The foot of a house as a stone wall: js/world-prelaz.js draws a house here with a smooth grey foot (1.69 m over the footprint's lowest corner,
  // on the road's side of the first house all in the ground) and timber over it. The stones go up to just under the windows of the floor (F0 + 1.6), so
  // 0.25 m over the ground at the highest corner: from the road a stone wall at the foot of both. On each side one face of mortar 0.04 m off the wall, the
  // stones 0.07 m in courses with the joints broken, each in its own shade, and the windows of the storey under the floor (its plLower: 1 x 0.9 m, the sill
  // 1.9 m under the floor, where clear of the ground) again in front of them. None under the ground. b.fl, the
  // first house: the foot in storeys of 3 m, a string course at each floor (F0, F0 - 3), rows of framed windows 3 m apart, the living floor's on the two
  // ends only (the long sides have the house's own over the stones). No draw from any random stream. Returns the stones.
  function stoneFoot(g, b) {
    const c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v], J = 0.035, col = [0.8, 0.76, 0.69];
    const hs = [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]].map(p => caGround(...at(...p))), lo = Math.min(...hs);
    const F0 = Math.max(lo, Math.max(...hs) - 1.6) + 0.25, top = F0 + 1.6, sill = F0 - 1.9, nC = Math.ceil((top - lo + 0.3) / 0.45);
    const rnd = (a, q) => Math.abs(Math.sin(a * 12.9898 + q * 78.233) * 43758.5453 % 1); let n = 0;
    const MO = b.fl ? 0.07 : 0.04, SO = MO + 0.03;   // (with storeys the mortar covers the plLower's windows, 0.06 m off the wall)
    for (let f = 0; f < 4; f++) { const long = f < 2, len = long ? b.L : b.W, half = (long ? b.W : b.L) / 2, sd = f & 1 ? 1 : -1, P = (a, o) => long ? at(a, sd * (half + o)) : at(sd * (half + o), a), gy = (a) => caGround(...P(a, SO));
      const face = (a, e, y0, y1, o, k) => { const A = P(a, o), B = P(e, o), I = P((a + e) / 2, o - 1); g.quadO([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], k, [I[0], (y0 + y1) / 2, I[1]]); };
      face(-len / 2 - MO, len / 2 + MO, lo - 0.3, top, MO, [0.42, 0.4, 0.36]);
      for (let q = 0; q < nC; q++) { const y1 = top - q * 0.45 - (q ? J : 0), y0 = top - (q + 1) * 0.45 + J;
        for (let a = -len / 2 - SO, i = 0; a < len / 2; i++) { const k = f * 97 + q * 31 + i, a0 = a; let e = a + (i ? 0.6 : 0.35) + 0.55 * rnd(k, 3); if (len / 2 - e < 0.4) e = len / 2 + SO;
          a = e; if (y1 < Math.min(gy(a0), gy(e))) continue;
          const sh = 0.62 + 0.42 * rnd(k, 7), w = 0.05 * (rnd(k, 11) - 0.5); face(a0 + J, e - J, y0, y1, SO, [col[0] * sh + w, col[1] * sh, col[2] * sh - w]); n++; } }
      if (b.fl) { const m = Math.floor(len / 3.6), light = [0.74, 0.71, 0.64];
        for (let y = F0; y > lo - 0.1; y -= 3) { face(-len / 2 - 0.13, len / 2 + 0.13, y - 0.12, y + 0.1, 0.13, light);
          for (let q = 0; q < m; q++) { const w = (q - (m - 1) / 2) * len / m, s0 = y + 0.6; if ((long && y === F0) || s0 < Math.max(gy(w - 0.6), gy(w + 0.6)) + 0.3) continue;
            face(w - 0.62, w + 0.62, s0 - 0.12, s0 + 0.92, 0.12, light); face(w - 0.5, w + 0.5, s0, s0 + 0.82, 0.14, [0.14, 0.17, 0.2]); b.win = (b.win || 0) + 1; } } }
      else if (sill >= lo + 0.3) for (const w of long ? [-len * 0.28, 0, len * 0.28] : [-len * 0.24, len * 0.24]) if (sill >= Math.max(gy(w - 0.5), gy(w + 0.5)) + 0.3) face(w - 0.5, w + 0.5, sill, sill + 0.9, 0.1, [0.14, 0.17, 0.2]); }
    return n;
  }

  let cur = null;
  const pre0 = L.pre, extra0 = L.extra;
  L.pre = function (k) {
    const seen = [], mine = (x, z, r) => { const e = k.exclPush(x, z, r); seen.push(e); return e; }, k2 = Object.assign({}, k, { exclPush: mine });   // (what the landmarks, the paths and the side roads keep free)
    if (pre0) pre0.call(this, k2);
    const own = seen.filter(e => e.sc && Math.abs(e.r - PATH_R) < 1e-6), f = T.idx(T.finishS), fx = T.px[f], fz = T.pz[f], room = seen.filter(e => !k.blds.some(b => b.x === e.x && b.z === e.z)), keep = (x, z, r) => { const e = k.exclPush(x, z, r); e.sc = true; room.push(e); own.push(e); };
    const parks = PARKS.map(([id, p]) => { const q = p.map((v, i) => v + (i % 2 ? fz : fx)); return { id, rows: parkRows(q), q }; });
    for (const { q } of parks) { const xs = q.filter((_, i) => !(i % 2)), zs = q.filter((_, i) => i % 2);
      for (let x = Math.min(...xs) + 0.7; x < Math.max(...xs); x += 2.5) for (let z = Math.min(...zs) + 0.7; z < Math.max(...zs); z += 2.5) if (inside(q, x, z)) keep(x, z, 2.4); }
    keep(GUIDE[0] + fx, GUIDE[1] + fz, 0.8);
    const h = houses(k, room, fx, fz, own);
    cur = { fx, fz, parks, h, own, blds: k.blds };
    const all = L.extra; L.extra = function (e) { L.extra = all; const C = API.Chunks; try { all.call(this, e); } finally { API.Chunks = C; if (e.llSoft) e.llSoft(); }
      if (e.tlaLlogara) e.tlaLlogara.konec();   // (the see-through mesh of the tracks' soft edges into the world, once: js/world-llogara-obcestje.js)
      if (L.lite) L.lite(e.root, e.out); };   // (the lighter plants, when all of them stand: js/world-llogara.js)
  };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    if (!cur) return;
    const { fx, fz, parks, h, own, blds } = cur, st = k.out.llogara, R = rng(L.seed + 1505); cur = null;
    for (const p of parks) drawPark(k.scen, p.rows, R);
    const steps = stepLine(fx, fz), stone = [0.6, 0.58, 0.53];
    const shade = (a, b) => 0.68 + 0.3 * Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453 % 1);
    steps.forEach(([x, z, hd, y, len], i) => {   // (their side in courses of half a metre, two steps to a stone, as the wall behind)
      const g = k.scen.get(x, z), g0 = Math.min(caGround(x, z), y) - 0.4, tone = [R(), R(), R()][0], top = stone.map(v => v * (0.94 + tone * 0.12));   // (one shade a tread; three draws, as before)
      for (let c = Math.floor(g0 / 0.5); c * 0.5 < y; c++) { const a = Math.max(g0, c * 0.5), b = Math.min(y, c * 0.5 + 0.5), sh = shade((i + (c & 1)) >> 1, c); if (b - a > 0.02) box(g, x, a, z, len + 0.02, b - a, STEPS.w, hd, stone.map(v => v * sh), b === y ? top : null, true); }
    });
    const foot = h.own.filter(b => b.wall).map(b => stoneFoot(k.scen.get(b.x, b.z), b)); if (st) { st.stoneFoot = foot; st.footWindows = h.own.filter(b => b.fl).map(b => b.win || 0); }   // (the stones of each; the windows in the first one's storeys)
    {   // the guidepost, as the pass's own (js/world-llogara.js): the boards blank
      const x = GUIDE[0] + fx, z = GUIDE[1] + fz, y = caGround(x, z), g = k.scen.get(x, z), hd = T.hd[Math.max(0, vrNear(x, z).i)], c = Math.cos(hd), s = Math.sin(hd);
      box(g, x, y - 0.2, z, 0.14, 2.6, 0.14, hd, [0.42, 0.3, 0.2]);
      box(g, x + c * 0.45, y + 2.0, z + s * 0.45, 0.9, 0.22, 0.04, hd, [0.5, 0.36, 0.22]);
      box(g, x - c * 0.4, y + 1.65, z - s * 0.4, 0.8, 0.22, 0.04, hd, [0.5, 0.36, 0.22]);
    }
    // across the drive: the point of its line nearest to the node, for the gate from there out until it is 1.5 m beyond the barrier line
    const line = []; for (let q = 0; q + 3 < DRIVE.length; q += 2) { const l = Math.hypot(DRIVE[q + 2] - DRIVE[q], DRIVE[q + 3] - DRIVE[q + 1]); for (let d = 0; d < l; d += 0.25) line.push([lerp(DRIVE[q], DRIVE[q + 2], d / l) + fx, lerp(DRIVE[q + 1], DRIVE[q + 3], d / l) + fz, Math.atan2(DRIVE[q + 3] - DRIVE[q + 1], DRIVE[q + 2] - DRIVE[q])]); }
    const on = (p) => { let b = 0, m = 1e9; line.forEach((q, i) => { const d = Math.hypot(q[0] - p[0] - fx, q[1] - p[1] - fz); if (d < m) { m = d; b = i; } }); return b; };
    let iG = on(GATE); const iG0 = iG; while (iG < line.length - 1) { const v = vrNear(line[iG][0], line[iG][1]); if (v.i < 0 || v.dd >= 1.5) break; iG++; }
    const steel = [0.6, 0.62, 0.64], P = (q, u, y) => [q[0] - Math.sin(q[2]) * u, y, q[1] + Math.cos(q[2]) * u];
    {   // the lift gate: a housing by the drive, the arm down across it in white and red, a rest on the other side
      const q = line[on(LIFT)], a = P(q, 2.5, 0), b = P(q, -2.4, 0), ya = caGround(a[0], a[2]), yb = caGround(b[0], b[2]), g = k.scen.get(q[0], q[1]), y0 = ya + 1.0, y1 = Math.max(yb + 0.8, Math.min(yb + 1.3, y0));
      box(g, a[0], ya - 0.3, a[2], 0.36, 1.45, 0.3, q[2], [0.72, 0.72, 0.7]); box(g, b[0], yb - 0.3, b[2], 0.08, y1 - yb + 0.26, 0.08, q[2], steel);
      for (let i = 0; i < 8; i++) ouRod(g, P(q, lerp(2.5, -2.5, i / 8), lerp(y0, y1, i / 8)), P(q, lerp(2.5, -2.5, (i + 1) / 8), lerp(y0, y1, (i + 1) / 8)), 0.045, i % 2 ? [0.72, 0.1, 0.09] : [0.93, 0.93, 0.92], 4);
    }
    {   // the gate: two posts, two leaves of steel tube, shut
      const q = line[iG], g = k.scen.get(q[0], q[1]);
      for (const s of [-1, 1]) { const a = P(q, s * 2.1, 0), c = P(q, s * 0.05, 0), ya = caGround(a[0], a[2]), yc = caGround(c[0], c[2]) + 0.15; box(g, a[0], ya - 0.3, a[2], 0.12, 1.65, 0.12, q[2], steel.map(v => v * 0.8));
        for (const h1 of [0.2, 0.55, 0.9, 1.2]) ouRod(g, P(q, s * 2.04, ya + h1), P(q, s * 0.05, yc + h1), 0.025, steel, 4);
        for (const u of [2.0, 1.02, 0.05]) { const t = (2.04 - u) / 1.99, y = lerp(ya, yc, t); ouRod(g, P(q, s * u, y + 0.2), P(q, s * u, y + 1.2), 0.025, steel, 4); } }
    }
    if (st) {
      const sS = T.startS || 0, dok = (x, z) => { const v = vrNear(x, z); return v.i < 0 ? null : [Math.round(v.i * T.ds - sS), Math.round(v.lat)]; };
      st.parks = parks.map(p => { const q = p.rows.flat(); return [p.id, q.length, Math.round(Math.min(...q.map(c => { const v = vrNear(c[0], c[1]); return v.i < 0 ? 99 : v.dd; })) * 10) / 10]; });   // ([the OSM way, its points, the least distance beyond the barrier line])
      st.steps = steps.length; st.stepsFree = steps.length ? Math.round(Math.min(...steps.map(q => { const v = vrNear(q[0], q[1]); return v.i < 0 ? 99 : v.dd; })) * 10) / 10 : 0;
      st.guide2 = 1; st.gates = [Math.round((iG - iG0) * 2.5) / 10];   // (metres the gate stands farther out than on the map)
      st.housesMl = h.own.map(b => [...(dok(b.x, b.z) || []), b.ml, b.kind]); st.housesMlOut = h.left;   // ([metres after the start, metres from the centre line, metres moved, the kind]; [the building, why it stays out])
    }
    bands(k, own, fx, fz);
    // the animals and the things by the road (World.life, js/world-zivali.js, after this): none in a building nor on a car park, the two here or
    // the older ones (def.pulls); 4 m more for one that walks to and fro
    const by = (q, x, z, r) => { if (inside(q, x, z)) return true; for (let i = 0, n = q.length, j = n - 2; i < n; j = i, i += 2) { const ax = q[j], az = q[j + 1], dx = q[i] - ax, dz = q[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < r) return true; } return false; };
    const pulls = k.pulls || [], avoid0 = k.out.lifeAvoid;
    k.out.lifeAvoid = (x, z, r) => !!(avoid0 && avoid0(x, z, r)) || blds.some(b => inRect(b, x, z, r + 4)) || parks.some(p => by(p.q, x, z, r + 4)) || pulls.some(p => Math.hypot(x - p.x, z - p.z) < p.r + r + 4);
    if (st) st.lifeKeep = { blds: blds.map(b => [b.x, b.z, b.L, b.W, b.ang]), parks: parks.map(p => p.q), pulls: pulls.map(p => [p.x, p.z, p.r]) };   // (for tests/browser/llogara.test.mjs)
  };
})();
