/* =========================================================================
   WORLD — Bathurst, Avstralija: the summit boardwalk (docs/proge/bathurst.md, »Raziskava«). Along the ridge, behind the walls on top of
   the hill (s ≈ 1560-2510 m), a public walkway runs beside the circuit: a concrete path about 2 m wide over the slope, short bridges over
   the drains and a raised stretch of metal grid with railings, the lookout over the town and the plains at its far end. Its line is
   OpenStreetMap's (© OpenStreetMap contributors, ODbL: the footways of the walkway, 2026), in the track's metres (x east, z south from the
   start line, as js/tracks/bathurst.js), each point at its OSM distance from the road (at least 9 m) off the track's own centre line, which
   lies a few metres from OSM's here. The walkway goes on past the ridge (s ≈ 2510-3610 m): down the back of the hill, two long stretches
   of raised metal grid above the esses (s ≈ 2890-3160 and 3290-3360 m) and, off the first of them, the lookout's platform (OSM: a metal
   grid deck, tourism=viewpoint, about 11 x 15 m at s ≈ 3080 m). Round the whole lap stand the marshals' shelters (OSM: amenity=shelter,
   building=yes, each about 2 x 3.5 m, 33 of them within 35 m of the road; their OSM names are not used): a small open hut on a slab, its
   open side to the road, placed like the walkway's points; where the game's fence pushes a shelter back onto the
   walkway (s 3152 m), and at the marshal hut at s 1640 m, the walkway goes round behind it. It all lies on the terrain in the builder's own scenery chunks (no draw calls of its own); only
   where it is past the walls (nrNear: dd), off the build's excluded places and within 60 m of the centre line. The terrain, the road,
   the walls and the driving stay.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, L = (API.rbLook || {}).bathurst;
  if (!L) return;
  // the walkway's ways: 'c' concrete path, 'g' the raised metal-grid boardwalk (railings both sides); [x, z, x, z, ...]
  const WAYS = [
    ['c', [-629.9, 1050.7, -631.2, 1051.2]],
    ['c', [-611, 1037.8, -627.4, 1050, -629.9, 1050.7]],
    ['c', [-816.5, 1166.4, -817.8, 1174, -826.6, 1245.3, -829.2, 1255.5, -832.3, 1263, -836, 1268, -851.6, 1285.5, -861.4, 1296.1, -868, 1301]],
    ['c', [-816.2, 1165.2, -816.5, 1166.4]],
    ['c', [-815.4, 1161.2, -816.2, 1165.2]],
    ['c', [-815.1, 1159.9, -815.4, 1161.2]],
    ['c', [-869.7, 1301.7, -892.7, 1309.9, -898.2, 1312.8, -905.1, 1318.2, -918.1, 1325.4]],
    ['c', [-868, 1301, -869.7, 1301.7]],
    ['c', [-942, 1333.6, -946.2, 1336.2, -948.6, 1338.9, -950.7, 1343.5, -952.8, 1345.8, -956, 1347.4, -960, 1348.7, -973.6, 1361.8, -1024, 1416.6, -1033.8, 1428.6, -1044.5, 1444.4, -1055.1, 1467.9, -1063.7, 1492.9]],
    ['g', [-918.1, 1325.4, -942, 1333.6]],
    ['c', [-823.1, 1151.8, -823.1, 1151.8]],
    ['c', [-851.6, 1285.5, -852.7, 1284.9]],
    ['c', [-813.5, 1153.1, -819.8, 1152.1]],
    ['c', [-631.2, 1051.2, -633.2, 1051.4, -635.4, 1051.3, -639.1, 1049, -645.8, 1043.7, -650.7, 1040.7, -653, 1040.8, -655.3, 1041.7, -656.5, 1041.9, -658, 1041.5, -685.3, 1020.5, -687.9, 1019.2, -691, 1018.8, -694.3, 1018.8, -697.6, 1018.9, -700.8, 1018.9, -703.8, 1018.1, -706.3, 1016.5, -708.5, 1014.1, -710.6, 1011.3, -712.6, 1008.5, -714.9, 1006.1, -717.4, 1004.5, -740.6, 994.4, -744.9, 993.4, -748.8, 993.5, -753, 995.3, -756, 999.6, -759.4, 1009.6, -772, 1119.8, -775.1, 1122, -787.3, 1122.9, -794.5, 1128.5, -802, 1131.7, -805.3, 1134.8, -810.4, 1143.6, -813.5, 1153.1, -815.1, 1159.9]],
    // the rest of the walkway, past the ridge and above the esses (s 2510-3610 m)
    ['c', [-1065.2, 1497.4, -1065.6, 1498.9, -1071.3, 1521.6, -1073.0, 1534.1, -1074.0, 1548.3, -1073.7, 1557.7, -1072.4, 1563.9, -1068.4, 1570.8, -1067.6, 1575.7, -1067.5, 1577.2]],
    ['c', [-1067.5, 1577.2, -1068.0, 1581.8, -1067.4, 1587.9, -1057.4, 1612.6, -1045.5, 1630.5, -1041.1, 1635.2, -1038.3, 1639.0, -1034.5, 1648.2, -1015.7, 1674.3, -1002.7, 1684.2]],
    ['c', [-953.1, 1765.1, -950.4, 1768.5, -940.3, 1781.8, -929.5, 1791.7, -914.9, 1800.7, -907.7, 1803.9]],
    ['g', [-907.7, 1803.9, -893.3, 1809.5, -881.6, 1812.6, -858.2, 1813.8, -805.0, 1814.0, -758.7, 1815.3, -740.1, 1815.0, -722.6, 1815.7, -711.8, 1815.7, -660.3, 1815.6, -655.6, 1813.5, -647.2, 1813.7, -643.7, 1817.2]],   // (round the back of the shelter at s 3152)
    ['c', [-643.7, 1817.2, -622.3, 1820.1, -603.2, 1824.8, -540.7, 1839.0, -526.9, 1840.4]],
    ['g', [-526.9, 1840.4, -518.2, 1840.5, -484.7, 1847.5, -437.7, 1871.3]],
    ['c', [-437.7, 1871.3, -426.9, 1880.9, -423.8, 1881.7, -414.1, 1883.2, -409.8, 1886.5, -405.9, 1889.5, -395.7, 1892.7, -395.4, 1892.9]],
    ['c', [-395.4, 1892.9, -381.1, 1897.1, -367.6, 1905.8, -344.7, 1915.7, -340.7, 1918.4, -336.9, 1922.4, -328.2, 1936.0, -324.1, 1946.7, -320.2, 1958.8, -315.7, 1965.2, -310.5, 1969.8, -302.2, 1974.2, -289.1, 1978.9, -278.8, 1981.3, -276.7, 1981.8, -256.6, 1986.0, -244.0, 1987.0]],
    ['g', [-717.2, 1802.9, -717.2, 1815.7], 5.4]   // the lookout's platform (its width's half; a rail across its far end)
  ];
  // the marshals' shelters: [x, z, the road's heading there (rad), the side of the road (1 / -1)]
  const HUTS = [[-66.4, -22.6, -2.98, 1], [-260.6, -32.8, 2.41, 1], [-318.9, 285.1, 1.74, 1], [-370.7, 681.5, 1.74, -1], [-432.2, 1034.6, 1.80, -1], [-652.6, 1033.3, -2.64, -1], [-802.9, 941.7, -2.92, 1], [-911.8, 973.7, 2.11, 1], [-862.6, 1047.6, 0.86, -1], [-834.5, 1085.9, 1.16, -1], [-826.0, 1153.1, 1.68, -1], [-858.5, 1280.2, 2.26, -1], [-965.3, 1329.6, 2.43, 1], [-1051.7, 1419.9, 2.15, 1], [-1098.2, 1554.9, 1.55, 1], [-1007.6, 1726.2, 1.01, 1], [-962.1, 1790.4, 0.78, 1], [-769.4, 1840.5, 0.01, 1], [-651.4, 1819.4, 0.03, -1], [-516.5, 1846.0, -0.10, -1], [-452.9, 1885.4, 1.21, -1], [-220.8, 2045.7, 1.01, -1], [-174.5, 2138.6, 0.13, 1], [-42.7, 1968.3, -1.13, 1], [2.4, 1735.7, -1.41, 1], [69.9, 1316.6, -1.43, 1], [93.0, 1138.3, -1.42, 1], [132.7, 874.6, -1.41, 1], [251.9, 614.1, -1.25, 1], [164.2, 547.4, -2.04, -1], [198.8, 439.1, -1.43, 1], [259.4, 64.1, -1.53, 1], [132.2, 10.5, -2.98, 1]];
  const WALL = [0.86, 0.85, 0.8], ROOF = [0.6, 0.65, 0.68], SLAB = [0.66, 0.65, 0.61];
  const CON = [0.71, 0.69, 0.64], CON2 = [0.62, 0.6, 0.56], GRID = [0.5, 0.51, 0.5], RAIL = [0.66, 0.67, 0.66];
  const W0 = 1.0, LIFT = 0.15, STEP = 1.5, GH = 0.45, RH = 1.0;   // (half its width, over the ground, a slab's length: the terrain's own triangles do not come through it; the grid's deck and its rail height)
  const build = (ctx) => {
    const { nrGround: gH, nrNear } = API, scen = ctx.scen, st = { steza: 0, mreza: 0, zavetja: 0 };
    if (!scen || !gH || !nrNear) return st;
    const ok = (x, z) => { const q = nrNear(x, z), i = q.i, d = q.d, dd = q.dd; return !(i >= 0 && dd < 1.2) && d < 60 && !ctx.excluded(x, z); };
    const rail = (g, P0, P1) => {   // a top rail and a post
      const hi0 = [P0[0], P0[1] + RH, P0[2]], hi1 = [P1[0], P1[1] + RH, P1[2]], t0 = [hi0[0], hi0[1] - 0.08, hi0[2]], t1 = [hi1[0], hi1[1] - 0.08, hi1[2]];
      g.tri(hi0, hi1, t1, RAIL, RAIL, RAIL); g.tri(hi0, t1, hi1, RAIL, RAIL, RAIL); g.tri(hi0, t1, t0, RAIL, RAIL, RAIL); g.tri(hi0, t0, t1, RAIL, RAIL, RAIL);
      g.tri(P0, hi0, [P0[0] + 0.04, P0[1], P0[2] + 0.04], RAIL, RAIL, RAIL); g.tri(P0, [P0[0] + 0.04, P0[1], P0[2] + 0.04], hi0, RAIL, RAIL, RAIL);
    };
    for (const [k, P, hw] of WAYS) {
      const grid = k === 'g', lift = grid ? GH : LIFT, W = hw || W0;
      for (let j = 0; j + 3 < P.length; j += 2) {
        const x0 = P[j], z0 = P[j + 1], x1 = P[j + 2], z1 = P[j + 3], len = Math.hypot(x1 - x0, z1 - z0);
        if (len < 0.2) continue;
        const nx = -(z1 - z0) / len * W, nz = (x1 - x0) / len * W, n = Math.max(1, Math.ceil(len / STEP));
        for (let q = 0; q < n; q++) {
          const a = q / n, b = (q + 1) / n, ax = x0 + (x1 - x0) * a, az = z0 + (z1 - z0) * a, bx = x0 + (x1 - x0) * b, bz = z0 + (z1 - z0) * b;
          if (!ok(ax, az) || !ok(bx, bz) || !ok(ax + nx, az + nz) || !ok(ax - nx, az - nz)) continue;
          const y = (x, z) => gH(x, z) + lift;
          const A = [ax + nx, y(ax + nx, az + nz), az + nz], B = [ax - nx, y(ax - nx, az - nz), az - nz], C = [bx - nx, y(bx - nx, bz - nz), bz - nz], D = [bx + nx, y(bx + nx, bz + nz), bz + nz];
          const g = scen.get((ax + bx) / 2, (az + bz) / 2), under = [(ax + bx) / 2, Math.min(A[1], B[1], C[1], D[1]) - 5, (az + bz) / 2];
          const c = grid ? GRID : (q >> 1 & 1 ? CON : CON2);
          g.triO(A, B, C, c, under, c, c); g.triO(A, C, D, c, under, c, c);
          const ec = grid ? GRID : CON2, dy = lift + (grid ? 0.1 : 0.2);   // the edges down into the ground; the grid's with a railing (a top rail) on each side
          for (const [P0, P1] of [[A, D], [B, C]]) {
            const lo0 = [P0[0], P0[1] - dy, P0[2]], lo1 = [P1[0], P1[1] - dy, P1[2]], mid = [(ax + bx) / 2, P0[1], (az + bz) / 2];
            g.triO(P0, P1, lo1, ec, mid, ec, ec); g.triO(P0, lo1, lo0, ec, mid, ec, ec);
            if (grid) rail(g, P0, P1);
          }
          if (grid) {
            if (hw && j === 0 && q === 0) for (let e = 0; e < 4; e++) { const f0 = e / 4, f1 = (e + 1) / 4, m = (f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f]; rail(g, m(f0), m(f1)); }
            st.mreza++;
          } else st.steza++;
        }
      }
    }
    // the marshals' shelters: a slab, three walls, a low front and a flat roof, the open side to the road
    const quad2 = (g, a, b, c, d, col) => { g.tri(a, b, c, col, col, col); g.tri(a, c, d, col, col, col); g.tri(a, c, b, col, col, col); g.tri(a, d, c, col, col, col); };
    for (const [hx, hz, ang, side] of HUTS) {
      const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz * side, vz = ux * side;   // (u along the road, v away from it)
      let x = hx, z = hz, fits = false;
      for (let t = 0; t < 4 && !fits; t++) {   // (where the game's wall or fence stands further out than the real one: a step back, up to 4.5 m)
        x = hx + vx * t * 1.5; z = hz + vz * t * 1.5;
        fits = true;
        for (const [a, b] of [[0, 0], [-1.9, -1.2], [1.9, -1.2], [-1.9, 1.2], [1.9, 1.2]]) { const X = x + ux * a + vx * b, Z = z + uz * a + vz * b, q = nrNear(X, Z); if ((q.i >= 0 && q.dd < 0.8) || ctx.excluded(X, Z)) fits = false; }
      }
      if (!fits) continue;
      const pt = (a, b, y) => [x + ux * a + vx * b, y, z + uz * a + vz * b];
      let lo = 1e9, hi = -1e9; for (const [a, b] of [[-1.75, -1], [1.75, -1], [-1.75, 1], [1.75, 1]]) { const h = gH(x + ux * a + vx * b, z + uz * a + vz * b); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      const g = scen.get(x, z), y0 = hi + 0.12, yb = lo - 0.3, U = 1.75, V = 1, mid = [x, y0 + 1, z];
      g.triO(pt(-U, -V, y0), pt(U, -V, y0), pt(U, V, y0), SLAB, [x, yb - 5, z], SLAB, SLAB); g.triO(pt(-U, -V, y0), pt(U, V, y0), pt(-U, V, y0), SLAB, [x, yb - 5, z], SLAB, SLAB);
      for (const [a0, b0, a1, b1] of [[-U, -V, U, -V], [U, -V, U, V], [U, V, -U, V], [-U, V, -U, -V]]) g.quadO(pt(a0, b0, yb), pt(a1, b1, yb), pt(a1, b1, y0), pt(a0, b0, y0), SLAB, mid);   // (the slab's sides down into the slope)
      quad2(g, pt(-U, V, y0), pt(U, V, y0), pt(U, V, y0 + 2.05), pt(-U, V, y0 + 2.05), WALL);   // the back
      quad2(g, pt(-U, -V, y0), pt(-U, V, y0), pt(-U, V, y0 + 2.05), pt(-U, -V, y0 + 2.2), WALL); quad2(g, pt(U, -V, y0), pt(U, V, y0), pt(U, V, y0 + 2.05), pt(U, -V, y0 + 2.2), WALL);   // the ends
      quad2(g, pt(-U, -V, y0), pt(U, -V, y0), pt(U, -V, y0 + 0.95), pt(-U, -V, y0 + 0.95), WALL);   // the low front
      const R0 = pt(-U - 0.3, -V - 0.5, y0 + 2.26), R1 = pt(U + 0.3, -V - 0.5, y0 + 2.26), R2 = pt(U + 0.3, V + 0.2, y0 + 2.07), R3 = pt(-U - 0.3, V + 0.2, y0 + 2.07), dn = (P) => [P[0], P[1] - 0.1, P[2]];
      quad2(g, R0, R1, R2, R3, ROOF);
      for (const [P0, P1] of [[R0, R1], [R1, R2], [R2, R3], [R3, R0]]) g.quadO(P0, P1, dn(P1), dn(P0), ROOF, mid);
      st.zavetja++;
    }
    return st;
  };
  const base = L.extra;
  L.extra = function (ctx) {
    const r = (base ? base.call(this, ctx) : null) || {};
    try { r.btSteza = build(ctx); } catch (e) { console.error('bathurst-steza:', e); }
    return r;
  };
})();
