/* ===================================================================================================================================
   WORLD — Cusco, Peru: what OpenStreetMap (21. 12. 2026) has round the road and the import of js/tracks/cusco.js did not take
   -----------------------------------------------------------------------------------------------------------------------------------
   How: as js/world-cusco-obcestje.js, World.ext.cusco is wrapped; while World.gore.build runs, def.bld and def.lc are swapped for longer ones
   (put back after it: the game itself reads def.bld, so nothing but the drawing changes), and it gets this file's keepOut and extra.
   Drawn (OSM):
     BLD   77 buildings up to 250 m from the road (the import went to ~100 m), as rectangles; the angular ones in 2-4 parts;
     WOODS the woods and the scrub (natural=wood, landuse=forest, natural=scrub) into the land cover's 16 m cells: the builder plants its trees
           there and colours the ground;
     ROWS  the tree rows (natural=tree_row), only the trees past the barrier line; w1039912209 (2367-2529 m, right) stands on the game's verge,
           so its trees are moved out to 1.5 m past the barrier line (ROWOUT; the user's choice 23. 12. 2026, the 1.5 m is an estimate);
     WALLS the retaining walls by the junction (height=2), only past the barrier line;
     the gate n6668272936 on the concrete path w709383930 and the bus stop n13785272260, both moved out past the barrier line (OSM: 5 and
     2 m from the road's middle; with no collisions a car would go through them).
     COURTS the lines of the seven volleyball courts by the road (leisure=pitch, sport=volleyball), on the grass: three of them, the other
           four reach the game's asphalt (a corner 3.3-4.6 m from the road's middle) and are left out; no nets (OSM has none);
     BARE  the two bare rocks (natural=bare_rock w1039912189, w1185062994), low humps of grey stone in the ground;
     the map board n13673060468 (tourism=information, information=map), moved out past the barrier line (OSM: 8 m from the road's middle),
     with no lettering on it.
   Assumed (not in OSM): the courts' white lines 8 cm wide and the worn earth inside them (OSM gives no surface); the rocks up to 0.9 m high; the board's size;
     the buildings' storeys (one under 70 m2, else two), the rows' trees every 8 m and their kind (the builder's gum), the
     walls' stone (fitted limestone with rough caps, like the terraces of the park), how they run into the ground over their last 7 m and the earth behind them, out over 12 m; the gate's look (a steel leaf, shut), the stop's pole.
   Not drawn: the rest area n4760950921 (a point, OSM says nothing of what is there), the retaining wall w1185062985 (no height).
   Driving, physics and collisions are unchanged; one draw call of its own (the courts' earth), the rest in the scenery's chunks, no random numbers of the world's.
   Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«)
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.cusco !== 'function') return;
  const API = World.api, { box, clamp, cyl, lerp, rng, sstep, vrGround, vrNear, vrStubAt } = API;

  // x east, z south, metres from the track's origin
  const BLD = [   // [x, z, length, width, angle, height] as def.bld
    [235.6, 306.8, 21.1, 19.5, 1.13, 6], [244.9, 318, 22.7, 7, 2.71, 6], [221, 282.7, 20.6, 9, 2.71, 6], [226.3, 292.3, 43.8, 13.5, 2.73, 6], [285.2, 236.4, 51.4, 5.8, 2.67, 6], [287.7, 241.7, 51.1, 5.8, 2.67, 6],
    [280, 227.9, 14.1, 13.4, 1.1, 6], [318.1, 168.5, 27.8, 12.9, 2.71, 6], [319.4, 158.5, 5.4, 4.3, 2.68, 6], [1.7, -234.3, 19.8, 6.9, 0.13, 6], [-13.8, 288.2, 27.6, 20.2, 2.39, 6], [-75.1, 211.3, 17.6, 7.1, 2.3, 6],
    [-194, 155.1, 11.9, 10.3, 0.84, 6], [82.5, 347.1, 24.5, 12.1, 2.37, 6], [164.6, 356.8, 18.5, 12.1, 0.71, 6], [386.9, 156.7, 12.8, 5.4, 1.12, 3], [402.2, 164.4, 11.7, 4.5, 0.99, 3], [370.6, 173.1, 15.3, 14.1, 1.06, 6],
    [46, 332.7, 14.4, 6.8, 2.4, 6], [53.5, 340.6, 15.5, 14.6, 0.8, 6], [61.9, 327.5, 15.9, 8.4, 2.36, 6], [64.8, 343.3, 18.5, 7.4, 0.76, 6], [106, 360.6, 13.7, 9.1, 0.83, 6], [102.8, 348, 21.6, 9.2, 2.4, 6],
    [116.2, 332.9, 5.9, 4, 0.87, 6], [115.2, 339.5, 14.7, 6.1, 0.87, 6], [143.7, 332.7, 9.7, 9.3, 0.84, 6], [152.1, 342.8, 12.9, 9.7, 0.8, 6], [163.9, 312.9, 6.1, 5.5, 2.48, 6], [155.8, 308.4, 12.7, 12.7, 0.8, 6],
    [-37.2, 278.8, 14, 13.6, 2.32, 6], [48.4, 274, 14.3, 9.4, 0.65, 6], [75.1, 291, 17.6, 8, 0.61, 6], [8, 280.3, 13.2, 4.7, 0.86, 6], [7.8, 272.9, 24.6, 4.7, 0.86, 6], [15.2, 285.6, 16.1, 4.3, 2.44, 6],
    [17, 253, 22.4, 9.1, 0.6, 6], [2.7, 239.9, 11.9, 9, 0.63, 6], [-9.4, 234.4, 11.8, 6.9, 2.23, 6], [-42.9, 208.9, 12.4, 8.5, 0.66, 6], [-31.7, 215, 7.8, 5.7, 0.63, 3], [-99.8, 165.1, 24.8, 12.3, 0.73, 6],
    [-135.5, 155.9, 25.7, 13.6, 2.36, 6], [-230.3, 131.1, 15.7, 10.8, 0.7, 6], [1.9, 308.5, 31.4, 23.4, 0.84, 6], [101.4, 269, 26.9, 11.8, 0.63, 6], [-61.7, 248.8, 6.8, 6.2, 0.66, 3], [-52.7, 248.8, 6, 4.1, 0.83, 3],
    [-83.2, 231, 18.7, 14.5, 2.25, 6], [-67.1, 222.6, 20.5, 8.5, 2.28, 6], [-135, 214.3, 42.2, 15.5, 0.86, 6], [-167.9, 172.7, 23.5, 6.6, 0.82, 6], [-209.4, 165, 12.1, 9.8, 1.06, 6], [-119.6, 173.8, 10.1, 7.6, 2.54, 6],
    [-114.2, 179.2, 13, 7.6, 2.54, 6], [347.9, 259.4, 36.7, 8.2, 2.59, 6], [381.7, 223, 10, 6.8, 2.81, 3], [376.7, 202.7, 16.6, 6, 1.2, 6], [375.6, 188.2, 14.7, 11.1, 2.77, 6], [339.7, 147, 13, 6.9, 1.28, 6],
    [352, 153.1, 9.8, 5.5, 1.18, 3], [353.8, 141.6, 8.8, 5.4, 2.73, 3], [402.4, 114.7, 11, 9.2, 0.56, 6], [405.5, 100.9, 9.8, 6.5, 2.35, 3], [389.1, 98.9, 9.3, 5.4, 0.38, 3], [366.2, 89.8, 13.3, 3.7, 2.62, 3],
    [371.3, 116.1, 9.6, 3.5, 2.12, 6], [372.7, 125.9, 15.8, 5.3, 1.21, 6], [350.2, 129.7, 7.6, 3.1, 1.19, 3], [353.5, 129.7, 8.6, 3.1, 1.19, 3], [333.2, 112.4, 11.3, 3.2, 1.57, 3], [345.8, 162.9, 5.8, 3.9, 2.63, 3],
    [346, 166.9, 9.6, 3.2, 2.63, 3], [361.2, 156.6, 5.5, 2.6, 1.13, 3], [381.1, 148, 5.4, 4.4, 3.05, 6], [379.1, 141.8, 13.9, 8.2, 3.05, 6], [391.4, 131.9, 4.2, 3.6, 2.32, 3], [363.3, 109.2, 7.2, 4.1, 0.5, 3],
    [373.1, 95.3, 5.2, 4.3, 2.51, 3], [-471.3, -532.1, 14.9, 9.4, 0.56, 6], [-442.3, -531.2, 4.6, 3.7, 0.48, 6], [-446.1, -524.8, 16.6, 11.2, 0.48, 6], [-421.1, -529.8, 22.4, 5.6, 2.11, 6], [-429.9, -530.7, 15, 10.4, 2.11, 6],
    [-128.5, 186.4, 15.4, 15.1, 2.37, 6], [-488.8, -560.5, 17.1, 14.8, 1.83, 6], [-258.6, 99.4, 20.5, 18.6, 0.82, 6], [-227.9, 144.8, 5.9, 3.7, 2.95, 3], [-222.3, 142.9, 5.9, 5.3, 2.95, 3], [-12.7, -1066.7, 9.3, 5.8, 3.11, 3],
    [-37.2, -1052.4, 11.2, 7.2, 0.43, 6], [34.9, -1081.7, 10.9, 7.1, 2.32, 6], [-23.1, -1037, 13.8, 8.4, 1.53, 6], [-5.7, -1071.4, 10.7, 5, 1.23, 6], [-1.2, -1075.4, 6.1, 6, 2.81, 6], [-32.2, -1043.2, 5.9, 5.9, 0.25, 3],
    [-154.3, 188.4, 18.6, 7.1, 0.87, 6], [-161, 198, 16.7, 8.7, 2.57, 6],
  ].map((b) => b.concat(0));
  const WOODS = [   // [land cover class, x, z, ...]
    [1, 170, 25, 35, -51, -109, -98, -153, -129, -178, -169, -152, -169, 88, -61, 87, -104, 69, -143, 77, -217, 90, -221, 144, -206, 177, -224, 202, -229, 225, -223, 231, -168, 240, -141, 271, -78, 272, -51, 245, -38, 231, -26, 230, 1, 195, 7],   // w640965436
    [1, -287, -36, -273, -71, -293, -112, -293, -161, -267, -188, -335, -261, -380, -238, -443, -356, -438, -412, -587, -559, -650, -486, -612, -406],   // w584963016
    [1, -360, -435, -390, -431, -403, -408, -335, -290, -323, -277, -341, -307, -358, -354, -361, -409],   // w83127651
    [1, -391, -433, -357, -437, -351, -433, -354, -409, -350, -382, -334, -388, -311, -380, -263, -315, -241, -305, -212, -313, -189, -359, -178, -399, -174, -431, -174, -472, -183, -509, -214, -588, -281, -639, -300, -678, -306, -657, -247, -581, -282, -542, -310, -528, -322, -543, -332, -544, -358, -556, -378, -572, -388, -573, -414, -551, -385, -542, -347, -525],   // w83127653
    [1, 431, -858, 461, -859, 491, -870, 495, -896, 506, -926, 582, -1074, 655, -1062, 712, -1037, 744, -1029, 788, -818, 713, -738, 598, -642, 403, -731],   // w808201332
    [1, 620, -1664, 640, -1575, 671, -1508, 667, -1449, 694, -1389, 677, -1346, 684, -1314, 656, -1354, 607, -1393, 547, -1423, 476, -1469, 457, -1486, 462, -1497, 538, -1482, 567, -1507, 565, -1562, 567, -1608],   // w1039912225
    [1, 1627, -830, 1531, -728, 1476, -650, 1468, -678, 1423, -746, 1393, -761, 1386, -747, 1369, -746, 1355, -751, 1364, -775, 1316, -798, 1295, -787, 1272, -821, 1227, -820, 1210, -842, 1217, -854, 1152, -870, 1156, -899, 1141, -913, 1114, -914, 1101, -962, 1107, -1021, 1100, -1102, 1056, -1156, 1041, -1215, 1026, -1226, 1007, -1325, 1022, -1329, 1055, -1423, 1170, -1248, 1244, -1169, 1226, -1139, 1240, -1110, 1266, -1087, 1310, -1082, 1324, -1052, 1362, -1018, 1383, -962, 1385, -940, 1434, -937, 1484, -917],   // w27884435
    [2, 981, -1338, 984, -1357, 996, -1365, 992, -1375, 968, -1400, 928, -1451, 915, -1462, 880, -1515, 873, -1518, 880, -1495, 847, -1469, 882, -1451, 882, -1430, 905, -1413, 933, -1424, 946, -1415, 943, -1405, 924, -1414, 914, -1410, 925, -1386, 965, -1346],   // w1185066611
  ];
  const ROWS = [
    [-136.9, -737.9, 4.2, -733.0],   // w1039906927
    [743.7, -1040.2, 765.5, -1153.0, 926.0, -1268.1, 961.6, -1272.1, 972.5, -1328.1],   // w1039912206
    [854.9, -1371.7, 878.7, -1374.4, 901.9, -1365.1, 910.1, -1330.1, 904.8, -1302.2, 887.4, -1279.9, 865.3, -1260.6, 835.2, -1243.6, 801.8, -1224.0],   // w1039912207
    [771.6, -1223.4, 688.8, -1169.1] ];   // w1039912208
  const ROWOUT = [2367, 2529, 1, 1.5];   // w1039912209: metres after the start (from, to), side (right), metres past the barrier line (estimate)
  const ROWIN = 0.7;   // inside the hairpin (2367-2423 m): a tree stands only where it is this far past both arms' barrier lines (the most there is: ~0.8 m)
  const WALLS = [
    [993.2, -1350.4, 1001.3, -1356.6, 1007.8, -1363.1, 1014.2, -1374.3],   // w1184905354
    [986.6, -1351.9, 996.6, -1358.1, 1004.9, -1366.2, 1008.1, -1374.3, 1010.0, -1384.4, 1009.6, -1396.2, 1024.1, -1410.7] ];   // w1184905355
  const COURTS = [   // w1120930472 ... w1120930478, four corners each
    [760.9, -1327.2, 766.3, -1328.5, 769, -1317.6, 763.6, -1316.3], [769.1, -1328.8, 774.5, -1330.1, 777.2, -1319.3, 771.8, -1317.9], [776.5, -1331.2, 781.9, -1332.5, 784.6, -1321.6, 779.2, -1320.3],
    [771.9, -1347.1, 777.3, -1348.5, 780, -1337.6, 774.6, -1336.2], [764.3, -1345, 769.7, -1346.4, 772.4, -1335.5, 767, -1334.2], [756.9, -1342.2, 762.3, -1343.5, 765, -1332.7, 759.6, -1331.3],
    [749, -1340, 754.4, -1341.3, 757.1, -1330.4, 751.7, -1329.1] ];
  const BARE = [
    [147.8, -710.3, 150, -716.7, 146.1, -724.5, 140, -728.9, 134, -729.6, 127.4, -724.7, 123.9, -721, 126.8, -713.6, 128.1, -711.2, 133.7, -707.3, 138.1, -706.4, 142.9, -706.8],   // w1039912189
    [955.3, -1587.1, 942.6, -1586.5, 941.1, -1571.4, 950.9, -1551.3, 964.4, -1547.2, 973.6, -1554.9, 967.3, -1570.1, 959.6, -1570.5, 963.2, -1575.2] ];   // w1185062994
  const BOARD = [1020, -1];   // n13673060468: metres after the start, side
  const GATE = [-273.9, -313.3, -285.3, -300.0], STOP = [2938, 1];   // the gate and the next point of its path; the stop: metres after the start, side
  const CO = World.cuscoRealizem = { stats: null, naTerasi };

  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const dd = (x, z) => { const n = vrNear(x, z); return n.i < 0 ? 1e9 : n.dd; };   // metres past the barrier line
  const points = (L, step, fn) => { let left = 0; for (let q = 0; q + 3 < L.length; q += 2) { const dx = L[q + 2] - L[q], dz = L[q + 3] - L[q + 1], l = Math.hypot(dx, dz); let t = left; for (; t <= l; t += step) fn(L[q] + dx * t / l, L[q + 1] + dz * t / l); left = t - l; } };

  // ---- the land cover with the woods: decoded, the cells whose middle is in a polygon set, coded again (js/world-vrsic.js's vrPrep: a symbol = class * 8 + run - 1; here runs of at most 7) ----
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function woods(L) {
    const lc = new Uint8Array(L.nx * L.nz);
    for (let p = 0, k = 0; k < lc.length && p < L.rle.length;) { const v = A64.indexOf(L.rle[p++]); let n = (v & 7) + 1; if ((v & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); n += e; } while (e === 63 && p < L.rle.length); } lc.fill(v >> 3, k, Math.min(lc.length, k + n)); k += n; }
    for (const W of WOODS) for (let j = 0; j < L.nz; j++) { const z = L.z0 + (j + 0.5) * L.cell;
      for (let i = 0; i < L.nx; i++) { const x = L.x0 + (i + 0.5) * L.cell; let c = false;
        for (let a = 1, b = W.length - 2; a < W.length; b = a, a += 2) if ((W[a + 1] > z) !== (W[b + 1] > z) && x < (W[b] - W[a]) * (z - W[a + 1]) / (W[b + 1] - W[a + 1]) + W[a]) c = !c;
        if (c && (lc[j * L.nx + i] === 0 || (W[0] === 1 && lc[j * L.nx + i] === 2))) lc[j * L.nx + i] = W[0]; } }
    let rle = ''; for (let k = 0; k < lc.length;) { let n = 1; while (n < 7 && k + n < lc.length && lc[k + n] === lc[k]) n++; rle += A64[lc[k] << 3 | n - 1]; k += n; }
    return Object.assign({}, L, { rle });
  }

  const mid = (L) => { let x = 0, z = 0; for (let q = 0; q < L.length; q += 2) { x += L[q]; z += L[q + 1]; } return [x * 2 / L.length, z * 2 / L.length]; };
  function boardAt() { const T = API.T, i = T.idx(T.startS + BOARD[0]), o = BOARD[1] * ((BOARD[1] > 0 ? T.br[i] : T.bl[i]) + 1.2); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, Math.atan2(T.tz[i], T.tx[i])]; }

  function keepOut(push) {
    for (const C of COURTS) { const [x, z] = mid(C); push(x, z, 7.5); }
    for (const L of BARE) { const [x, z] = mid(L); push(x, z, 11); }
    { const [x, z] = boardAt(); push(x, z, 2); }
    for (const L of WALLS) points(L, 2, (x, z) => push(x, z, 4));
    push(GATE[0], GATE[1], 2); push(GATE[2], GATE[3], 2);
    const [x, z] = stopAt(); push(x, z, 2);
  }
  function stopAt() { const T = API.T, i = T.idx(T.startS + STOP[0]), o = STOP[1] > 0 ? T.br[i] + 0.6 : -T.bl[i] - 0.6; return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, Math.atan2(T.nz[i], T.nx[i])]; }

  function rows(ctx, st) {
    const E = World.ext.cuscoEvkalipt, mat = API.ownRnd(() => E.mat(ctx.out.dyn.ouCut)), tk = API.ownRnd(() => new API.IChunks(E(), mat, 192));   // (the eucalyptus of world-cusco.js: tall, a narrow crown)
    ROWS.forEach((L, r) => { let k = 0;
      points(L, 8, (x0, z0) => { const q = ++k + r * 100, h1 = hash(q, 3), h2 = hash(q, 7), h3 = hash(q, 11), x = x0 + (h1 - 0.5) * 1.6, z = z0 + (h2 - 0.5) * 1.6, hgt = 9 + 5 * h3, wid = hgt * (0.38 + 0.1 * h1), n = vrNear(x, z);
        if ((n.i >= 0 && (n.dd < 1.5 || n.d - wid / 2 < 9)) || ctx.excluded(x, z) || (vrStubAt && vrStubAt(x, z, 2))) { st.rowsOut++; return; }
        tk.add(x, vrGround(x, z) - 0.15, z, h2 * 70, wid, hgt, E.ton(h1 * 5.1, h2, h3), true); st.rows++; }); });
    { const T = API.T, [m0, m1, side, out] = ROWOUT, put = []; let k = 0;   // the row moved out: by the road's metres, no nearer than OSM has it
      for (let m = m0; m <= m1; m += 8) { const i = T.idx(T.startS + m), q = ++k + 900, h1 = hash(q, 3), h2 = hash(q, 7), h3 = hash(q, 11), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + out + h1 * 0.5),
        hgt = 8 + 4 * h3, wid = hgt * 0.4; let x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, n = vrNear(x, z);
        if (n.i >= 0 && n.dd < 1) {   // inside the hairpin at 2394 m the road's two arms leave a strip under 1 m wide past both barrier lines: the place on this normal farthest past them, one tree to 6 m
          let b = -1, bo = 0; for (let e = side * ((side > 0 ? T.br[i] : T.bl[i]) - 1), q = 0; q <= 40; q++, e += side * 0.1) { const d = dd(T.px[i] + T.nx[i] * e, T.pz[i] + T.nz[i] * e); if (d > b) { b = d; bo = e; } }
          x = T.px[i] + T.nx[i] * bo; z = T.pz[i] + T.nz[i] * bo; n = vrNear(x, z);
          if (b < ROWIN || put.some(p => Math.hypot(p[0] - x, p[1] - z) < 6)) { st.rowsOut++; continue; } }
        if (ctx.excluded(x, z) || (vrStubAt && vrStubAt(x, z, 2))) { st.rowsOut++; continue; }
        put.push([x, z]);
        tk.add(x, vrGround(x, z) - 0.15, z, h2 * 70, wid, hgt, E.ton(h1 * 5.1, h2, h3), true); st.rows++; st.rowMoved = (st.rowMoved || 0) + 1; } }
    API.ownRnd(() => { tk.addTo(ctx.root, true); E.sence(ctx.root, mat); });
  }

  // is (x, z), with m to a side, on a wall or on the earth walls() puts behind it (up to TERASA m to the left of the way; none where the wall is left out by the road)
  const TERASA = 12;
  function naTerasi(x, z, m) {
    for (const L of WALLS) for (let q = 0; q + 3 < L.length; q += 2) { const dx = L[q + 2] - L[q], dz = L[q + 3] - L[q + 1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, px = x - L[q], pz = z - L[q + 1], t = px * ux + pz * uz, o = px * uz - pz * ux;
      if (t > -m && t < l + m && o > -0.3 - m && o < TERASA + m && dd(L[q] + ux * t, L[q + 1] + uz * t) >= 0.5) return true; }
    return false;
  }

  // ---- the retaining walls: 2 m over the foot, the lower side on the right of the way (OSM). Fitted limestone in uneven courses with dark joints, rough caps, the ends running into the ground. The earth
  //      behind them lies level with the caps and runs out to the ground TERASA m further (the elevation model knows no wall), the first one's to the foot of the second, in the meadow's own material ----
  function walls(ctx, st) {
    const E = World.ext.cuscoEvkalipt, NIZ = E.nizka(), [K0, K1] = E.kamen, uk = (K1 - K0) / 3.5, ch = new API.Chunks(128, true), g = ch.get(1000, -1380), R = rng(9107), M = { position: [], normal: [], color: [], uv: [], steep: [] }, I = [];
    const gladi = (A, n) => { while (n--) for (let i = 1, a = A[0]; i + 1 < A.length; i++) { const b = A[i]; A[i] = (a + 2 * b + A[i + 1]) / 4; a = b; } return A; }, en = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const CR = WALLS.map(L => { const X = [], Z = []; points(L, 0.5, (x, z) => { X.push(x); Z.push(z); }); return [gladi(X, 40), gladi(Z, 40)]; });   // (every half metre, the corners rounded)
    CR.forEach(([X, Z], w) => {
      const n = X.length - 1, len = n / 2, smer = (A, B) => A.map((x, i) => { const a = Math.max(0, i - 1), b = Math.min(n, i + 1); return (A[b] - A[a]) / Math.hypot(A[b] - A[a], B[b] - B[a]); }), UX = smer(X, Z), UZ = smer(Z, X);
      const G = gladi(X.map((x, i) => vrGround(x, Z[i])), 12), F = gladi(X.map((x, i) => Math.min(vrGround(x, Z[i]), vrGround(x - UZ[i] * 0.5, Z[i] + UX[i] * 0.5))), 12);
      const D = gladi(X.map((x, i) => w ? TERASA : clamp(CR[1][0].reduce((m, a, k) => Math.min(m, Math.hypot(a - x, CR[1][1][k] - Z[i])), 99) - 0.7, 3, TERASA)), 12);
      const val = (A, s) => { const i = clamp(Math.floor(s * 2), 0, n - 1); return lerp(A[i], A[i + 1], s * 2 - i); }, Qy = (s, o, y) => [val(X, s) - val(UZ, s) * o, y, val(Z, s) + val(UX, s) * o], Q = (s, o, h) => Qy(s, o, val(F, s) + h);   // (o to the face's side)
      const dvig = (s) => (val(F, s) + 1.95 - val(G, s)) * sstep(0, 7, s) * sstep(0, 7, len - s), vrh = (s) => val(G, s) + dvig(s) + 0.05, lic = (h) => 0.36 - 0.08 * h;   // (the earth over the ground at the wall, the caps' top, the face leaning back)
      const nasip = (s, b) => { const P = Qy(s, -b, 0), u = Math.min(1, b / val(D, s)), r = dvig(s) * (1 - u) * (1 - u) * (1 + 2 * u); P[1] = vrGround(P[0], P[2]) + r; P.r = r; return P; }, prost = (s) => dd(...[0, 2].map(i => Qy(s, 0.5, 0)[i])) >= 0.5;
      // the stones: bed l0 under, l1 over; the beds and the joints wander, the tops stop under the caps
      const lega = (s, l) => { const q = s / 0.9, i = Math.floor(q), f = q - i; return 0.12 * (lerp(hash(i, l + 40 * w), hash(i + 1, l + 40 * w), f * f * (3 - 2 * f)) - 0.5); }, stik = (s) => 0.12 * (hash(Math.round(s * 100), w + 80) - 0.5), SU = [-1, 1, 1, -1], HU = [-1, -1, 1, 1];
      const kamen = (a, b, l0, l1, ha, hb, k) => {
        const H = (j) => hash(k, 1000 * w + 100 + j), m = (a + b) / 2, r = NIZ ? 0.02 : 0.012, S = [a + r, b - r, b + stik(b) - r, a + stik(a) + r], T = S.map((s, i) => i < 2 ? ha + lega(s, l0) + r : Math.min(hb + lega(s, l1), vrh(s) - val(F, s) - 0.17) - r);
        if (Math.max(T[3] - T[0], T[2] - T[1]) < 0.06 || Math.max(T[2], T[3]) < -0.1) return;
        T[3] = Math.max(T[3], T[0] + 0.03); T[2] = Math.max(T[2], T[1] + 0.03);
        const ux = val(UX, m), uz = val(UZ, m), t = 0.66 + 0.3 * H(1), c = [t, t * (0.965 + 0.025 * H(2)), t * (0.87 + 0.09 * H(3))], C = (i, q) => { const e = q * lerp(0.7, 1, sstep(-0.1, 0.55, T[i])); return [c[0] * e, c[1] * e, c[2] * e]; };
        const h0 = Math.min(T[0], T[1]), u0 = K0 + H(4) * (K1 - K0 - (b - a) * uk), v0 = 0.02 + H(5) * (0.46 - (Math.max(T[2], T[3]) - h0) / 4), rb = Math.min(0.035 + 0.02 * H(6), 0.2 * (b - a), 0.25 * Math.max(T[3] - T[0], T[2] - T[1])), iz = NIZ ? 0.04 : 0.05 + 0.045 * H(7);
        const P = (i, q, d) => Q(S[i] - SU[i] * q, lic(T[i]) + d, T[i] - HU[i] * q), N = (i, o, s, v, y) => en(-uz * o + ux * SU[i] * s, HU[i] * v + y, ux * o + uz * SU[i] * s), inn = Q(m, -1, (ha + hb) / 2);
        const A = S.map((s, i) => P(i, NIZ ? 0 : rb, iz + 0.03 * (H(10 + i) - 0.5))), Na = S.map((s, i) => N(i, 1, 0.34, 0.22, 0.32)), Ca = S.map((s, i) => C(i, i < 2 ? 0.86 : 1.05)), uv = S.map((s, i) => [u0 + (s - a) * uk, v0 + (T[i] - h0) / 4]);
        g.quadON(A[0], A[1], A[2], A[3], Na[0], Na[1], Na[2], Na[3], inn, Ca[0], Ca[1], Ca[2], Ca[3], uv); st.stones++; if (NIZ) return;
        const O = S.map((s, i) => P(i, 0, -0.01)), No = S.map((s, i) => N(i, 0.45, 0.8, 0.7, 0.2)), Co = S.map((s, i) => C(i, 0.36));
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.quadON(O[i], O[j], A[j], A[i], No[i], No[j], Na[j], Na[i], inn, Co[i], Co[j], Ca[j], Ca[i], [uv[i], uv[j], uv[j], uv[i]]); }
      };
      const VR = NIZ ? [0.6, 0.55, 0.5, 0.45] : [0.62, 0.42, 0.37, 0.34, 0.35]; let h = -0.28, zas = [];   // (zas: where a tall stone of the course under it stands in this one)
      VR.forEach((dh, c) => { const nov = [], mer = (NIZ ? 1.15 : 0.95) - 0.09 * c;
        for (let s = 0.05, k = c * 400; s < len - 0.15; k++) { const z = zas.find(q => q[1] > s + 0.02 && q[0] < s + 0.28); if (z) { s = z[1]; continue; }
          let e = s + mer * (0.6 + 0.8 * hash(k, w + 61)); const p = zas.find(q => q[0] > s && q[0] < e + 0.25); e = Math.min(p ? p[0] : e, len - 0.05);
          const vis = c + 1 < VR.length && e - s < 0.75 && hash(k, w + 62) < 0.2; if (vis) nov.push([s, e]);
          if (prost((s + e) / 2)) kamen(s, e, c, vis ? c + 2 : c + 1, h, h + dh + (vis ? VR[c + 1] : 0), k); s = e; }
        h += dh; zas = nov; });
      // the caps
      for (let s = 0.05, k = 0; s < len - 0.3; k++) { const H = (j) => hash(k, 1000 * w + 200 + j), l = Math.min(0.42 + 0.5 * H(0), len - s), a = s + 0.01 + 0.012 * H(1), b = s + l - 0.01, m = s + l / 2; s += l; if (!prost(m)) continue;
        const d = 0.15 + 0.08 * H(2), dv = 0.06 * (H(3) - 0.5), ng = 0.04 * (H(4) - 0.5), o = 0.25 + 0.05 * H(5), y = [vrh(a) + dv + ng, vrh(b) + dv - ng], ux = val(UX, m), uz = val(UZ, m), t = 0.8 + 0.2 * H(6), c = (q) => [t * q, t * q * 0.98, t * q * 0.92], inn = Qy(m, 0, y[0] - 0.1);
        const u0 = K0 + H(7) * (K1 - K0 - l * uk), u1 = u0 + l * uk, v0 = 0.52 + 0.3 * H(8), v1 = 0.03 + 0.38 * H(9), V = [0, 1, 0], Z1 = en(-uz, 0.9, ux), Z0 = en(-uz, 0.3, ux), A = Qy(a, -0.25, y[0]), B = Qy(b, -0.25, y[1]), C = Qy(b, o - 0.035, y[1]), K = Qy(a, o - 0.035, y[0]), B1 = Qy(b, o, y[1] - 0.04), A1 = Qy(a, o, y[0] - 0.04), B0 = Qy(b, o - 0.02, y[1] - d), A0 = Qy(a, o - 0.02, y[0] - d);
        g.quadON(A, B, C, K, V, V, V, V, inn, c(0.9), c(0.94), c(1.04), c(1), [[u0, v0 + 0.14], [u1, v0 + 0.14], [u1, v0], [u0, v0]]); g.quadON(A1, B1, B0, A0, Z0, Z0, Z0, Z0, inn, c(1), c(1), c(0.62), c(0.62), [[u0, v1 + d / 4], [u1, v1 + d / 4], [u1, v1], [u0, v1]]); st.caps++; if (NIZ) continue;
        g.quadON(K, C, B1, A1, V, V, Z1, Z1, inn, c(1), c(1.04), c(1), c(1), [[u0, v0], [u1, v0], [u1, v0 + 0.01], [u0, v0 + 0.01]]);
        for (const [p, q, r, z, f] of [[A, K, A0, a, -1], [B, C, B0, b, 1]]) { const Ns = en(f * ux, 0.3, f * uz), L = [p[0], p[1] - d, p[2]]; g.quadON(p, q, r, L, Ns, Ns, Ns, Ns, inn, c(0.55), c(0.7), c(0.3), c(0.25), [[u0, v0 + 0.14], [u0, v0], [u0 + 0.01, v0], [u0 + 0.01, v0 + 0.14]]); } }
      // what is behind the joints: dark, and it casts the wall's shadow
      for (let k = 0, q = Math.ceil(len); k < q; k++) { const a = len * k / q, b = len * (k + 1) / q; if (!prost((a + b) / 2)) { st.wallOut++; continue; }
        const s = ctx.scen.get(X[0], Z[0]), hv = (t) => Math.max(-0.35, vrh(t) - val(F, t) - 0.09), P = (t, h1, o) => Q(t, o === undefined ? lic(h1) - 0.03 : o, h1), c = [0.17, 0.16, 0.14], inn = Q((a + b) / 2, -2, -2);
        s.quadO(P(a, -0.4), P(b, -0.4), P(b, hv(b)), P(a, hv(a)), c, inn); s.quadO(P(a, hv(a)), P(b, hv(b)), P(b, hv(b), -0.25), P(a, hv(a), -0.25), c, inn); st.wallM += b - a; }
      // the earth
      const BR = NIZ ? [0.2, 0.4, 0.65, 1] : [0.12, 0.22, 0.33, 0.45, 0.57, 0.7, 0.84, 1], nr = BR.length + 2, nc = Math.ceil(len / 1.5), v0 = M.steep.length;
      for (let i = 0; i <= nc; i++) { const s = len * i / nc, d = val(D, s);
        for (let j = 0; j < nr; j++) { const b = j > 1 ? BR[j - 2] * d : j ? 0.4 : 0.15, P = nasip(s, b), y = P[1] - (j ? 0.1 * (1 - sstep(0, 0.2, P.r)) : 0.06), s0 = nasip(s - 0.5, b), s1 = nasip(s + 0.5, b), b0 = nasip(s, b - 0.3), b1 = nasip(s, b + 0.3);
          const p = [0, 1, 2].map(q => s1[q] - s0[q]), q = [0, 1, 2].map(k => b1[k] - b0[k]), N = en(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]), c = ctx.gColAt(P[0], P[2]);
          M.position.push(P[0], y, P[2]); M.normal.push(...N); M.color.push(c[0], c[1], c[2]); M.uv.push(P[0] / 10, -P[2] / 10); M.steep.push(sstep(0.78, 0.5, N[1]));
          if (i < nc && j < nr - 1) { const k = v0 + i * nr + j; I.push(k, k + nr, k + 1, k + nr, k + nr + 1, k + 1); } } }
      // ichu and low shrubs at the foot, along the caps and over the earth
      const sop = (P, h1) => E.ichu(ctx, g, P[0], P[1] - 0.04, P[2], h1, R, NIZ ? 2 : 5);
      for (let s = 0.6; s < len - 0.4; s += (NIZ ? 1.5 : 0.6) + 0.5 * R()) { const P = Qy(s, 0.55 + 0.5 * R(), 0); P[1] = vrGround(P[0], P[2]); sop(P, 0.25 + 0.3 * R() * R()); if (R() < 0.6) sop(nasip(s + 0.3, 0.32 + 0.5 * R()), 0.2 + 0.25 * R()); }
      for (let k = Math.round(len * (w ? 2.2 : 0.9) / (NIZ ? 3 : 1)); k > 0; k--) { const s = 1 + R() * (len - 2); sop(nasip(s, 1 + R() * (val(D, s) - 1.5)), 0.22 + 0.4 * R() * R()); }
      for (let s = 2 + 3 * R(); s < len - 2; s += 5 + 5 * R()) { const P = R() < 0.5 ? nasip(s, 0.7 + R()) : Qy(s, 0.8 + 0.5 * R(), 0), r = 0.35 + 0.3 * R(), t = R(); if (!P.r) P[1] = vrGround(P[0], P[2]); E.grm(g, P[0], P[1] - 0.06, P[2], r, 0.9 + 0.3 * R(), [0.33 + 0.12 * t, 0.365 + 0.1 * t, 0.265 + 0.11 * t], R, NIZ ? 5 : 14); }
    });
    ch.addTo(ctx.root, E.listje(), false, true);
    const zg = new THREE.BufferGeometry(); for (const k of Object.keys(M)) zg.setAttribute(k, new THREE.Float32BufferAttribute(M[k], M[k].length / M.steep.length)); zg.setIndex(I); zg.computeBoundingSphere();
    const m = new THREE.Mesh(zg, ctx.out.ground.children[0].material); m.name = 'cuTerasa'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m);
  }

  function gate(ctx, st) {
    const [x0, z0, x1, z1] = GATE, l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; let t = 0; while (t < l && dd(x0 + ux * t, z0 + uz * t) < 0.6) t += 0.25; if (t >= l) return;
    const x = x0 + ux * t, z = z0 + uz * t, y = vrGround(x, z), g = ctx.scen.get(x, z), rot = Math.atan2(ux, -uz), S1 = [0.42, 0.44, 0.46], S2 = [0.55, 0.57, 0.58];   // (across the path)
    for (const e of [-1.1, 1.1]) cyl(g, x - uz * e, y - 0.4, z + ux * e, 0.06, 2.0, 6, S1);
    for (const h of [0.25, 0.8, 1.35]) box(g, x, y + h, z, 2.1, 0.06, 0.05, rot, S2);
    for (let k = -4; k <= 4; k++) box(g, x - uz * k * 0.24, y + 0.25, z + ux * k * 0.24, 0.035, 1.12, 0.035, rot, S2);
    st.gate = 1;
  }

  // a court: its sides and the line across the middle, worn strips on the ground (flat, nothing to hit: on the verge too)
  function courts(ctx, st) {
    const T = API.T, tla = World.cuscoObcestje.tla, g = new API.GB(true, true), niz = World.ext.cuscoEvkalipt.nizka(), S1 = niz ? 1.3 : 0.85, S2 = niz ? 1.4 : 0.4, sum = API.valueNoise2(7717, 2.6), sum2 = API.valueNoise2(7718, 0.9);
    for (const C of COURTS) {
      if ([0, 2, 4, 6].some((q) => { const n = vrNear(C[q], C[q + 1]); return n.i >= 0 && n.d < (T.wAt ? T.wAt(n.i) : T.w) + 1; })) { st.courtsOut++; continue; }
      // the trodden ground of the court: in the grass worn down to earth, most in the two middles where people stand, its rim uneven (assumed: OSM gives no surface)
      { const L1 = Math.hypot(C[2] - C[0], C[3] - C[1]), L2 = Math.hypot(C[4] - C[2], C[5] - C[3]), n1 = Math.round(L1 * 1.3 / S1), n2 = Math.round(L2 * 1.4 / S1), V = [];
        for (let a = 0; a <= n1; a++) for (let b = 0; b <= n2; b++) { const u = a / n1 * 1.3 - 0.15, v = b / n2 * 1.4 - 0.2, x = C[0] + (C[2] - C[0]) * u + (C[6] - C[0]) * v, z = C[1] + (C[3] - C[1]) * u + (C[7] - C[1]) * v, rim = a && b && a < n1 && b < n2, h = hash(Math.round(x * 7), Math.round(z * 7)), h2 = hash(Math.round(z * 3), Math.round(x * 3) + 9);
            const mid = Math.exp(-(((u - 0.5) / 0.36) ** 2)) * Math.max(Math.exp(-(((v - 0.25) / 0.2) ** 2)), Math.exp(-(((v - 0.75) / 0.2) ** 2)), 0.7 * Math.exp(-(((v + 0.04) / 0.07) ** 2)), 0.7 * Math.exp(-(((v - 1.04) / 0.07) ** 2))), s = sum(x, z) - 0.5, s2 = sum2(x, z) - 0.5, k = 0.92 + 0.12 * h2 + 0.2 * s2;
            V.push([[x, tla(x, z) + 0.035, z], [0.605 * k, 0.56 * k, 0.43 * k, rim ? Math.max(0, Math.min(0.9, 1.15 * mid - 0.16 + 0.75 * s + 0.6 * s2 + 0.12 * (h - 0.5))) : 0], [x / 3, z / 3]]); }
          for (let a = 0; a < n1; a++) for (let b = 0; b < n2; b++) { const q = [a * (n2 + 1) + b, (a + 1) * (n2 + 1) + b, (a + 1) * (n2 + 1) + b + 1, a * (n2 + 1) + b + 1].map((e) => V[e]); for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) g.triUp(q[i][0], q[j][0], q[k][0], [q[i][1], q[j][1], q[k][1]], [q[i][2], q[j][2], q[k][2]]); } }
      const m = (a, b) => [(C[a] + C[b]) / 2, (C[a + 1] + C[b + 1]) / 2], LN = [0, 2, 4, 6].map((q) => [C[q], C[q + 1], C[(q + 2) % 8], C[(q + 3) % 8]]).concat([m(2, 4).concat(m(6, 0))]);
      // (the lines: lime on grass, 6 to 9 cm, trodden away in places and nowhere quite even; assumed)
      for (const [x0, z0, x1, z1] of LN) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / S2), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, c = [0.79, 0.775, 0.71];
        const at = (k, s) => { const t = k / n, X = x0 + (x1 - x0) * t, Z = z0 + (z1 - z0) * t, e = 0.05 * (sum2(X + 40, Z) - 0.5) + s * (0.028 + 0.016 * hash(k, Math.round(x0 * 9 + z1))), x = X + nx * e, z = Z + nz * e; return [x, tla(x, z) + 0.06, z]; };
        const bel = (k) => { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; return c.concat(Math.max(0.04, Math.min(0.85, 0.5 + 1.5 * (sum(x + 90, z) - 0.5) + 1.3 * (sum2(x, z + 90) - 0.5) + 0.3 * (hash(k, Math.round(z0 * 9 + x1)) - 0.5)))); };
        for (let k = 0; k < n; k++) { const c0 = bel(k), c1 = bel(k + 1), p = [at(k, -1), at(k + 1, -1), at(k + 1, 1), at(k, 1)]; g.quadUp(p[0], p[1], p[2], p[3], [c0, c1, c1, c0], p.map((q) => [q[0] / 3, q[2] / 3])); } }
      st.courts++;
    }
    if (g.empty) return;
    const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ map: World.cuscoObcestje.gritT, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'roadside-ways'; ctx.root.add(m);
  }
  // a bare rock: rings from its outline (in the ground) in to the middle, each corner raised a little differently
  function bare(ctx, st) {
    BARE.forEach((L, r) => { const n = L.length / 2, [cx, cz] = mid(L), g = ctx.scen.get(cx, cz); if (Array.from({ length: n }, (_, k) => dd(L[2 * k], L[2 * k + 1])).some((v) => v < 0.5)) return;
      const ring = [[1, -0.25], [0.84, 0.35], [0.5, 0.65]].map(([f, h], j) => Array.from({ length: n }, (_, k) => { const ff = j ? f * (0.88 + 0.24 * hash(r * 100 + k, j)) : f, x = cx + (L[2 * k] - cx) * ff, z = cz + (L[2 * k + 1] - cz) * ff; return [x, vrGround(x, z) + h * (j ? 0.6 + 0.8 * hash(r * 100 + k, j + 9) : 1), z]; }));
      const top = [cx, vrGround(cx, cz) + 0.8, cz], inn = [cx, vrGround(cx, cz) - 8, cz], col = (k, j) => { const t = 0.42 + 0.1 * hash(r * 100 + k, j + 20); return [t, t * 0.98, t * 0.91]; };
      for (let k = 0; k < n; k++) { const m = (k + 1) % n; for (let j = 0; j < 2; j++) g.quadO(ring[j][k], ring[j][m], ring[j + 1][m], ring[j + 1][k], col(k, j), inn); g.triO(ring[2][k], ring[2][m], top, col(k, 2), inn); }
      st.bare++; });
  }
  // the map board: two posts and a panel with a plain map's fields (no lettering), facing the road
  function board(ctx, st) {
    const [x, z, a] = boardAt(), y = vrGround(x, z), g = ctx.scen.get(x, z), c = Math.cos(a), s = Math.sin(a), P = [0.33, 0.25, 0.17]; if (dd(x, z) < 0.5) return;
    for (const e of [-0.75, 0.75]) cyl(g, x + c * e, y - 0.5, z + s * e, 0.055, 2.5, 6, P);
    box(g, x, y + 0.85, z, 1.6, 1.0, 0.06, a, P); box(g, x, y + 0.92, z, 1.44, 0.86, 0.09, a, [0.7, 0.68, 0.56]);
    for (const [u, v, w, h, k] of [[-0.35, 1.0, 0.5, 0.4, [0.5, 0.58, 0.38]], [0.28, 1.25, 0.6, 0.42, [0.6, 0.55, 0.4]], [0.1, 1.02, 0.3, 0.14, [0.45, 0.52, 0.36]]]) box(g, x + c * u, y + v, z + s * u, w, h, 0.11, a, k);
    st.board = 1;
  }

  function extra(ctx) {
    const st = CO.stats = { bld: ctx && ctx.blds ? ctx.blds.length : 0, rows: 0, rowsOut: 0, wallM: 0, wallOut: 0, stones: 0, caps: 0, gate: 0, stop: 0, courts: 0, courtsOut: 0, bare: 0, board: 0 };
    if (!ctx || !ctx.scen) return;
    rows(ctx, st); walls(ctx, st); gate(ctx, st); courts(ctx, st); bare(ctx, st); board(ctx, st);
    if (World.cesta && World.cesta.postaja) { const [x, z, a] = stopAt(); World.cesta.postaja(ctx.scen.get(x, z), x, vrGround(x, z), z, a, false); st.stop = 1; }
  }

  // ---- the hook: as js/world-cusco-obcestje.js's, and the longer def.bld and def.lc only while the world is built ----
  const ext = World.ext, baseExt = ext.cusco;
  ext.cusco = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const def = API.T.def, bld = def.bld, lc = def.lc;
      const S2 = Object.assign({}, S, {
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx); return r; },
      });
      try { def.bld = (bld || []).concat(BLD); if (lc) def.lc = woods(lc); return build.call(this, sc, tx, op, S2); } finally { def.bld = bld; def.lc = lc; }
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
