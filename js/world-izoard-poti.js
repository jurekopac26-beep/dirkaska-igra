/* =========================================================================
   WORLD — Izoard, France: the walkers' paths and the gravel tracks by the road, and two poles of the power line as OpenStreetMap has them
   (docs/proge/izoard.md, »Poti in kolovozi«), on top of the shared world of the passes (js/world-prelaz.js, PL_LOOK.izoard; its hooks pre and
   extra wrapped). The lines are OpenStreetMap's (ODbL 1.0, read 21. 12. 2026), cut to 60 m from the road; the widths are not in the map: a path
   0.8 m, an asphalt one and the steps 1.5 m, a track 2.5 m, all assumed. The game's road is wider than the real one: a path ends at the barrier,
   which has no gap in it (graphics only). Into the scenery's chunks: no new draw calls. The driving and the physics untouched.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.izoard) return;
  const API = World.api, LK = API.PL_LOOK.izoard;
  const { box, cyl, rng, ouRod, caGround, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // [kind, OpenStreetMap's way, x, z, x, z, ...] in the game's metres (x east, z south, from the start line). Kind: p a path, pa an asphalt
  // path, s steps, k a gravel track
  const WAYS = [
    ['p', 47844451, 1043.3, 1905.4, 1051.9, 1900.9, 1065.6, 1895, 1072.4, 1890.9, 1075.9, 1887.7],
    ['p', 77798917, 1033.3, 1771.4, 1034.8, 1766.6, 1034.1, 1765.2, 1025.4, 1760.4, 1021.1, 1755.4, 1017, 1745, 1015.5, 1732.5, 1013.4, 1727.4, 1014.2, 1724.5, 998.7, 1695.8, 997.1, 1691.3, 993.5, 1686.4, 982.8, 1677.5, 980.5, 1671.3, 978.5, 1660.9, 976.9, 1658.4, 973.5, 1649.5, 968.9, 1644.1, 951.7, 1631, 943.6, 1626.7, 934.2, 1623.6, 930, 1620.8, 925.6, 1620, 919.5, 1621.9, 898.9, 1617.1, 895.9, 1615.1, 889.8, 1613, 880.9, 1607.3, 870.4, 1608.3, 868.8, 1607.3, 865.5, 1603.4, 860.3, 1599.4],
    ['k', 77798921, 805.1, 1624.6, 794.1, 1630.7, 775.9, 1638.4, 760.6, 1644, 752.6, 1651.1, 744.4, 1663.2, 740.5, 1667.2],
    ['p', 182819884, 755.7, 1488.6, 737.9, 1465.7, 728.7, 1456.7, 721.7, 1438.3],
    ['p', 182819884, 330.9, 1132, 309.9, 1101, 301.2, 1089.6, 290.4, 1081.6],
    ['p', 182819885, 662.5, 1096.4, 662.4, 1103.3, 663.6, 1126.5, 666.3, 1142.4, 672.3, 1165.3, 672.2, 1185.6, 668.6, 1197.5, 681.3, 1221.3, 686.7, 1229.2, 690.6, 1237.6, 696.7, 1247.5, 711.5, 1265.1, 715.3, 1270.5, 720, 1282, 723.3, 1287.2, 731.7, 1296.2, 738.7, 1309.5, 739.5, 1314.9, 742.8, 1319.4, 745.2, 1324, 746.6, 1333.1],
    ['k', 242863685, 94.8, 708.8, 70.6, 695.9, 60.8, 688, 52.8, 676.9, 47.9, 668.4],
    ['p', 301034312, 1159.4, 1634.8, 1154.9, 1636.1, 1134.5, 1645.2, 1127.6, 1645.4, 1120.1, 1648.1, 1116.1, 1647.7, 1105.8, 1651.1, 1097.7, 1655, 1094.2, 1657.4, 1088.6, 1667.3, 1082.5, 1674.6],
    ['k', 375066220, 1018.8, 1959.4, 1029.1, 1968.5, 1047.5, 1983.4, 1060.9, 1993.4],
    ['k', 701383912, 860.3, 1599.4, 857.6, 1595.5, 856.4, 1581.6, 856.9, 1560.9, 858.3, 1552.6, 860.6, 1545.3, 867.7, 1538.2],
    ['k', 766663132, 228.6, 679.4, 214.3, 685.4, 201.5, 687.8, 198.9, 688.9, 195, 692.4, 194.9, 702.5, 200.4, 718.3, 200.3, 722, 199, 724.5],
    ['p', 837624345, 1043.3, 1905.4, 1042.1, 1917.5, 1045, 1928.9, 1052.1, 1945.6, 1052.7, 1949.5, 1051.8, 1952.3, 1050.1, 1954.4, 1041, 1959],
    ['k', 837624346, 1002.2, 1963.8, 1011.2, 1960.2, 1017, 1959.3, 1018.8, 1959.4, 1025.7, 1963.2, 1028.5, 1963.9, 1031.4, 1963.7, 1035.1, 1962.8, 1041, 1959],
    ['p', 1214276041, 856.9, 1560.9, 844.6, 1556.9, 837.9, 1553.7, 835.5, 1551.2, 833.7, 1547.9, 832.7, 1547.4, 827.3, 1548.9, 818.7, 1533, 812.2, 1522.7, 802.1, 1515.5, 795.5, 1511.7, 779.8, 1505.2, 762, 1494.8, 755.7, 1488.6],
    ['p', 1214276042, 290.4, 1081.6, 263, 1006.8, 241.8, 910, 237.1, 884.1],
    ['p', 1214276042, 226.9, 786.3, 225.9, 780.6, 223.6, 774.3, 220.4, 769.7, 199.5, 752.7, 186.5, 740.5],
    ['p', 1214276043, 1016.9, 1837.3, 1024, 1831.8, 1029.6, 1819.4, 1032.2, 1794.5, 1031.4, 1787.5, 1031.7, 1778, 1033.3, 1771.4],
    ['k', 1233476095, 195.4, 728.2, 188.7, 734.7],
    ['k', 1233476096, 199, 724.5, 195.4, 728.2],
    ['p', 1321631633, 953.5, 1843.2, 955.5, 1841.1, 960, 1840.5, 962.5, 1841.7, 971, 1847.9, 977.2, 1855.9, 988.5, 1873.3, 991.2, 1873.6, 992.4, 1872.4, 994.8, 1867.6, 999.6, 1863.7, 1002.9, 1862.2, 1007.2, 1862],
    ['p', 1328506471, 924.8, 1824.9, 924.3, 1820.6, 920.9, 1812.2, 915.6, 1793.8],
    ['p', 1332426567, 1009.1, 1908.7, 999.4, 1907.8, 994.3, 1947.3, 991.9, 1953.2, 989.8, 1954.6, 986.7, 1953.8, 980, 1943.5, 975.7, 1935.4, 971.4, 1919.8, 962, 1903, 960.4, 1897.9, 957.7, 1884, 953.6, 1871.4],
    ['pa', 1332426568, 1030, 1899.1, 1027, 1922.8],
    ['p', 1332426569, 1034.4, 1917, 1042.1, 1917.5],
    ['s', 1332426570, 1032, 1916.8, 1034.4, 1917],
    ['pa', 1332426571, 1020.1, 1909.8, 1027.9, 1915.3, 1032, 1916.8],
    ['s', 1332426572, 1033.1, 1907, 1035.9, 1907.2],
    ['pa', 1332426573, 1009.1, 1908.7, 1020.1, 1909.8, 1028.9, 1907.5, 1033.1, 1907],
    ['p', 1365495989, 1035.9, 1907.2, 1043.3, 1905.4],
    ['p', 1419596429, 668.6, 1197.5, 667.2, 1202.9, 661.2, 1210.5],
  ];
  const HALF = { p: 0.4, pa: 0.75, s: 0.75, k: 1.25 }, STEP = 2, STEEP = 1;   // (half the width, a sample every ~2 m, none on a cliff face)
  const COL = { p: [0.62, 0.55, 0.43], pa: [0.42, 0.42, 0.42], k: [0.64, 0.6, 0.51], mid: [0.45, 0.46, 0.29], s: [0.66, 0.63, 0.58] };
  // the power line's poles (js/world-prelaz.js draws them, all wooden): the transformer on n9485990413, the concrete one n9485990399
  const TRAFO = [832.8, 1527.3], CONCRETE = [94.0, 297.4];

  const tone = (c, x, z) => { const h = Math.sin(x * 12.99 + z * 78.23) * 43758.5, f = 0.92 + 0.14 * (h - Math.floor(h)); return [c[0] * f, c[1] * f, c[2] * f]; };
  const hitB = (blds, x, z, r) => (blds || []).some((b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c + dz * s) < b.L / 2 + r && Math.abs(-dx * s + dz * c) < b.W / 2 + r; });

  // the runs of the ways past the barriers, off the houses, the levelled car parks, the obelisk and the cliff faces (before the terrain: x, z only)
  let runs = null;
  function plan(blds, pads, ob) {
    const out = [];
    for (const [k, id, ...p] of WAYS) {
      const h = HALF[k], q = [];
      const open = (x, z) => { const n = vrNear(x, z); return n.i >= 0 && n.dd > h + 0.35 && !hitB(blds, x, z, h + 0.4) && !(ob && Math.hypot(x - ob[0], z - ob[1]) < 2.9 + h) &&
        pads.every((o) => Math.hypot(x - o.x, z - o.z) > o.r + h); };
      for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], m = Math.max(1, Math.round(Math.hypot(dx, dz) / STEP));
        for (let j = 0; j < m; j++) q.push([p[i] + dx * j / m, p[i + 1] + dz * j / m]); }
      q.push([p[p.length - 2], p[p.length - 1]]);
      let cur = []; const end = () => { if (cur.length > (k === 's' ? 1 : 2)) out.push({ k, id, p: cur }); cur = []; };
      for (const c of q) if (open(c[0], c[1])) cur.push(c); else end();
      end();
    }
    return out;
  }

  const pre0 = LK.pre, extra0 = LK.extra;
  LK.pre = function (o) {
    const r = pre0 ? pre0.call(this, o) : undefined;
    if (!T) T = API.T; if (!T) return r;
    runs = plan(o.blds, (o.P && o.P.pads) || [], T.def && T.def.obelisk);
    for (const w of runs) for (const [x, z] of w.p) { const e = o.exclPush(x, z, HALF[w.k] + 0.7); if (e) e.sc = 1; }   // (sc: the plants and the stones kept off, not the poles)
    return r;
  };
  LK.extra = function (o) {
    const r = extra0 ? extra0.call(this, o) : undefined;
    if (!T) T = API.T; if (!T || !runs) return r;
    const st = ways(o.scen, runs); poles(o.scen, st);
    if (o.out) o.out.izoardWays = st;
    return r;
  };

  function ways(scen, list) {
    const st = { path: 0, asphalt: 0, track: 0, steps: 0, trafo: 0, concrete: 0, ids: [] };   // (metres laid; the poles)
    const sl = API.vrSlope || (() => 0);
    const yAt = (x, z) => Math.max(caGround(x, z), (caGround(x - 0.9, z) + caGround(x + 0.9, z)) / 2, (caGround(x, z - 0.9) + caGround(x, z + 0.9)) / 2) + 0.05;   // (over the terrain's folds, not through them)
    for (const w of list) {
      const { k, p } = w, h = HALF[k], n = p.length; let laid = 0;
      if (k === 's') {   // eight steps (OpenStreetMap's step_count) up between the two ends
        const [a, b] = [p[0], p[n - 1]], dx = b[0] - a[0], dz = b[1] - a[1], an = Math.atan2(dz, dx), L = Math.hypot(dx, dz) || 1;
        for (let q = 0; q < 8; q++) { const t = (q + 0.5) / 8, x = a[0] + dx * t, z = a[1] + dz * t; box(scen.get(x, z), x, caGround(x, z) - 0.3, z, L / 8 * 0.86, 0.42, h * 2, an, COL.s, tone(COL.s, x, z)); }
        st.steps += 8; st.ids.push(w.id); continue;
      }
      const off = k === 'k' ? [-h, -0.4, 0.4, h] : [-h, h], row = p.map(([x, z], i) => {   // (a track: two wheel ruts, the grass between them)
        const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, wob = k === 'p' ? 0.85 + 0.3 * Math.abs(Math.sin(x * 1.7 + z)) : 1;
        return { x, z, ok: sl(x, z) <= STEEP, e: off.map((o) => { const X = x - dz / l * o * wob, Z = z + dx / l * o * wob; return [X, yAt(X, Z), Z]; }), c: tone(COL[k], x, z), m: tone(COL.mid, x, z) };
      });
      for (let i = 0; i + 1 < n; i++) {
        const A = row[i], B = row[i + 1]; if (!A.ok || !B.ok) continue;
        const g = scen.get(A.x, A.z);
        for (let q = 0; q + 1 < off.length; q++) { const mid = k === 'k' && q === 1, a = mid ? A.m : A.c, b = mid ? B.m : B.c; g.quadUp(A.e[q], A.e[q + 1], B.e[q + 1], B.e[q], [a, a, b, b]); }
        laid += Math.hypot(B.x - A.x, B.z - A.z);
      }
      if (laid) { st[k === 'k' ? 'track' : k === 'pa' ? 'asphalt' : 'path'] += laid; if (st.ids.indexOf(w.id) < 0) st.ids.push(w.id); }
    }
    return st;
  }

  // the two poles stand where js/world-prelaz.js put them: the same point of def.power, moved past the barrier the same way, the same height
  function poles(scen, st) {
    const def = T.def, RW = rng(LK.seed + 51), GREY = [0.66, 0.65, 0.62], BOXC = [0.56, 0.6, 0.58], DARK = [0.2, 0.2, 0.21], INS = [0.74, 0.77, 0.8];
    const tow = new Set(); for (let k = 0; k + 2 < (def.poles || []).length; k += 3) if (def.poles[k + 2]) tow.add(Math.round(def.poles[k]) + ',' + Math.round(def.poles[k + 1]));
    for (const { p } of def.power || []) for (let k = 0; k + 1 < p.length; k += 2) {
      if (tow.has(Math.round(p[k]) + ',' + Math.round(p[k + 1]))) continue;
      const H = 9.5 + RW() * 1.5, is = (q) => Math.hypot(p[k] - q[0], p[k + 1] - q[1]) < 1; if (!is(TRAFO) && !is(CONCRETE)) continue;
      let x = p[k], z = p[k + 1]; const nn = vrNear(x, z);
      if (nn.i >= 0 && nn.dd < 2) { const i = nn.i, sd = nn.lat >= 0 ? 1 : -1, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 3.5); x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; }
      const g = scen.get(x, z), y = caGround(x, z);
      if (is(CONCRETE)) { cyl(g, x, y - 0.4, z, 0.21, H + 0.42, 6, GREY, GREY, 0.14); st.concrete = [x, z]; continue; }
      // the transformer (20 kV / 400 V): a finned tank on a bracket under the cross-arm, on the road's side, three bushings, the cable down the pole
      const n2 = vrNear(x, z), i = Math.max(0, n2.i), dx = T.px[i] - x, dz = T.pz[i] - z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, a = Math.atan2(uz, ux), yb = y + H - 3.1;
      box(g, x + ux * 0.55, yb - 0.1, z + uz * 0.55, 1.0, 0.1, 0.5, a, DARK, DARK, true);
      box(g, x + ux * 0.6, yb, z + uz * 0.6, 0.62, 0.95, 0.8, a, BOXC, null, true);
      for (const v of [-0.3, 0, 0.3]) cyl(g, x + ux * 0.6 - uz * v, yb + 0.95, z + uz * 0.6 + ux * v, 0.05, 0.3, 4, INS, INS, 0.035);
      ouRod(g, [x + ux * 0.17, y - 0.1, z + uz * 0.17], [x + ux * 0.15, yb, z + uz * 0.15], 0.04, DARK, 3);
      box(g, x + ux * 0.2, y + 1.2, z + uz * 0.2, 0.22, 0.6, 0.4, a, BOXC, null, true);   // (the fuse box at a man's height)
      st.trafo = [x, z];
    }
  }
})();
