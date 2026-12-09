/* =========================================================================
   WORLD — Koli, Finska (theme 'koli'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's own style and
   its own things in S.extra (decision O-28-11, docs/proge/koli-dodelava.md). Sources: OpenStreetMap (the road, the buildings, the lifts, the
   runs), Copernicus DEM GLO-30 (the ridge), ESA WorldCover 2021 (the forest), nationalparks.fi/koli (the rock, the tykky, the trees).
   The upper Ylä-Kolintie climbs out of the taiga to Ylä-Koli under the bare summit of Ukko-Koli (347 m, 253 m over the lake Pielinen). Its own
   things, all merged into the scenery's chunks (no draw calls of their own):
   - the quartzite: the white quartzite of Ukko-Koli and Akka-Koli in tilted slabs, stepping down the dip in clusters, a thin snow cap on the flatter
     ones; thick on the ridge east of the finish (x 1350-1650, z 1640-2190 in the game: crest over ~310 m) and beside the upper road where it is
     steep or high (the upper road from ~2.4 km on, 4-60 m off the asphalt);
   - the tykky: tall spruces under thick crown snow and rime, bent into white columns with a little green showing, above ~270 m (the village, the
     ridge, the summit), 5-150 m off the road; lower down the shared builder's snowy spruces;
   - the birches of the lower slopes: bare white trunks with dark marks and a black foot, thin dark twigs, in groups of one to three at the forest's
     edge beside the lower road up to ~2.4 km (6-40 m out);
   - the taiga itself (S.trees): denser, spruce before pine 2 : 1, taller (9-19 m); the summit's bare rock kept clear of trees;
   - Ylä-Koli's buildings (S.bld): walls in the Finnish red and yellow ochre, white and grey timber; dark and grey sheet roofs.
   - the places by the road from OpenStreetMap (O-28-49, the second round): the 60 m lattice mast by the finish, the funicular over the hairpin
     on its low deck, the concrete stairs with handrails (117, 70, 58 and 10 steps), the zebra crossing and the bicycle stands at the upper car
     park, the hotel's retaining wall, the ski tracks' map at the start, the groomed ski tracks (a skating lane and a classic track), and the bare
     quartzite and cliffs the map has beside the upper road (OSM); the third round (O-28-6): the bus stops' signs (seven since the lower road, 9. 12. 2026) (a pole, the blue square
     with a white bus) and the drinking-water tap past the finish; the fourth (5. 12. 2026): the open snowy fields beside the lower road kept clear
     of trees (landuse=farmland, meadow)
   No signs, inscriptions or names. The roadside ground of the chase camera stays js/world-chase-bt*.js's (goreRob).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  const QZ = [[0.78, 0.78, 0.77], [0.72, 0.72, 0.71], [0.84, 0.83, 0.81], [0.66, 0.66, 0.66]];   // quartzite: pale to mid grey (against the snow)
  const SNOWC = [0.93, 0.95, 0.99], RIME = [0.88, 0.91, 0.96], NEEDLE = [0.16, 0.26, 0.17], NEEDLE2 = [0.2, 0.31, 0.2];
  const BIRCH = [0.9, 0.89, 0.85], BIRCH2 = [0.84, 0.83, 0.79], FOOT = [0.3, 0.27, 0.25], MARK = [0.2, 0.19, 0.18], TWIG = [0.34, 0.25, 0.24];   // (the winter crown of the birch: a red-brown haze)
  const SUMMIT = [1514, 1960];   // Ukko-Koli's top in the game's DEM (x east, z south)
  let PLAN = null;   // (the positions keepOut chose, drawn by extra)

  /* ---- the places by the road from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0; the map of 28. 11. 2026, api.openstreetmap.org),
     in the game's metres (the import's origin, tools/proga-uvoz.mjs geo()); only those within ~60 m of the road ---- */
  const OSM = {
    // the funicular from the lower car park over the hairpin up to the hotel (railway=funicular, layer 1), and its stairs (117 steps, handrail)
    funi: [[1227.6, 1791.5], [1229.4, 1787.8], [1270.5, 1757.2], [1312.8, 1724.4]],
    // the concrete stairs with handrails: beside the funicular; up from the finish to the summit's path (70 and 58 steps); at the hotel's wall
    steps: [[[1225.7, 1798.3], [1270.5, 1757.2], 117], [[1393.2, 1776], [1412.2, 1795.5], 70], [[1420.4, 1803.2], [1441.5, 1815.7], 58], [[1316.2, 1713.1], [1314.4, 1706.8], 10]],
    mast: [1361, 1858.8, 60],   // (man_made=mast, a lattice tower, 60 m)
    zebra: [1217.5, 1777.1],   // (highway=crossing, crossing:markings=yes: from the bus stop to the upper car park)
    bikes: [1221.9, 1776.9, 12],   // (bicycle_parking=stands, 12 places)
    board: [236.3, 1157.5],   // (tourism=information, information=map: the ski tracks' map at the start, no text drawn)
    // the bus stops (highway=bus_stop; shelter=no, bench=no, bin=no: a sign on a pole only): the two at the Jerontie turning, the one under Ukko-Koli;
    // on the lower road (9. 12. 2026) the two of Ylä-Kolintie and the two at Suopelto (nodes 801071958, 801072443, 801072710, 9764370745)
    // (nodes 6270986172, 801072184, 6270986173)
    stops: [[461.7, 1397.7], [518.3, 1480.4], [1228.8, 1808.1], [11.0, 255.1], [42.0, 327.2], [133.1, 846.1], [151.6, 888.1]],
    tap: [1339.6, 1754.7],   // (man_made=water_tap, amenity=drinking_water, node 14077985736: past the finish, 11 m from the road)
    wall: [[1303.2, 1697.4], [1308.6, 1709.5], [1314.4, 1706.8], [1315.5, 1706.3], [1321.4, 1718.9]],   // (barrier=retaining_wall)
    // the groomed ski tracks (piste:type=nordic, classic and skating), the parts near the road
    ski: [[[1371.7, 1806.9], [1367.6, 1823.5], [1371.8, 1854], [1372.6, 1861.9], [1379.7, 1872.3], [1384.5, 1877.9], [1387.9, 1884], [1396.8, 1889.9], [1401.4, 1896.1], [1407.6, 1907.3]],
      [[1211.1, 1498.9], [1196.4, 1490.8], [1187, 1485.9], [1182, 1481.3], [1176.7, 1477.7], [1170.6, 1472.4], [1162, 1465], [1152.4, 1460.2], [1138.7, 1454.7], [1099.9, 1458], [1095.1, 1471.2], [1092.8, 1481.6], [1090.8, 1508.3], [1088.1, 1535.2], [1087.5, 1541.5], [1085.6, 1555.2], [1083.4, 1566.1], [1081.7, 1579.2], [1079.1, 1593.1], [1075.4, 1604.2], [1074.1, 1610.5], [1076.4, 1620.6], [1071.2, 1630.2], [1072, 1643.7], [1068.3, 1650.6], [1062.7, 1662.8], [1059.1, 1674.3], [1048, 1687.7], [1024.9, 1706.3], [1014.2, 1715.1]],
      [[1263.6, 1637.8], [1258.9, 1647.6], [1256.7, 1653.6], [1256.3, 1663.4], [1257.1, 1670.7], [1261.9, 1682.7]]],
    // the bare quartzite (natural=bare_rock) and its cliffs (natural=cliff) near the upper road
    rock: [[[1267.7, 1818.4], [1271.7, 1835.2], [1279, 1847.9], [1289.1, 1859.5], [1293.4, 1868.5], [1302.1, 1884.7], [1305.6, 1903.4], [1305.3, 1916.9], [1298.5, 1928], [1290.7, 1931.2], [1275.2, 1928.8], [1268.5, 1925], [1259, 1903.6], [1256.8, 1885.8], [1255.5, 1876.6], [1252.8, 1864.1], [1249, 1849.3], [1241.9, 1836.3], [1238.1, 1819.2], [1236.2, 1805.4], [1233.5, 1797.8], [1226.5, 1779.2], [1221.1, 1762.9], [1218.6, 1752.7], [1218.6, 1747.5], [1217.7, 1737], [1215.5, 1725.6], [1216.3, 1724.5], [1218.4, 1728.1], [1224.5, 1747], [1233.5, 1759.7], [1238.9, 1766.2], [1243.8, 1769.2], [1256.3, 1783], [1263, 1796.8], [1266.8, 1806.8]],
      [[1413.7, 1783], [1422.6, 1788.4], [1425, 1797], [1426.7, 1814.4], [1426.4, 1821.9], [1424.2, 1832.2], [1421.5, 1843.8], [1417.2, 1851.4], [1410.7, 1853.6], [1403.1, 1850.9], [1398.2, 1842.2], [1392.5, 1831.4], [1390.8, 1822.3], [1390.8, 1796.4], [1397.5, 1786.8], [1406.6, 1780]],
      [[1241.9, 1670.2], [1244, 1679], [1246.9, 1688.7], [1246.5, 1698.4], [1245.6, 1706.8], [1243.8, 1713.8], [1241.1, 1713.7], [1238.9, 1709.8], [1236.9, 1705], [1236.2, 1690.1], [1236.1, 1677.8], [1235.6, 1668.4], [1232.3, 1663.7], [1224.3, 1653.9], [1219.7, 1648.4], [1221.5, 1646.4], [1224.4, 1645], [1231.4, 1649.9], [1235.4, 1655.7], [1241, 1663.7]],
      [[1434.5, 1799.2], [1436.7, 1809.5], [1438, 1823.5], [1437.8, 1830.6], [1438.6, 1841.9], [1441.3, 1850.1], [1443.5, 1859.5], [1443.7, 1867.7], [1441.6, 1873.9], [1436.4, 1869.8], [1434.3, 1860.1], [1431, 1851.4], [1430.2, 1842.2], [1428.6, 1829.5], [1430.2, 1818.1], [1430.2, 1813.8], [1431, 1804.3], [1431, 1798.1]],
      [[1286.2, 1637.3], [1282.3, 1643.8], [1277.8, 1650.2], [1273.2, 1658], [1274.8, 1665.7], [1276.3, 1669.5], [1280.7, 1677.1], [1282.1, 1683.3], [1280.9, 1688.7], [1277.7, 1692.2], [1271.9, 1689.1], [1268.2, 1685.6], [1263.5, 1671], [1263, 1663.4], [1264.5, 1652.6], [1266.4, 1646.1], [1272.4, 1636.9], [1274.2, 1630.8], [1276.8, 1627.5], [1290.2, 1627.8], [1302.2, 1629.7], [1317.1, 1637.4], [1323.2, 1638.8], [1331.2, 1641.4], [1337.1, 1647.3], [1338.4, 1659.1], [1338.1, 1666.5], [1333.2, 1664.4], [1325.9, 1659.2], [1319.5, 1650.7], [1314.1, 1641.2], [1305, 1636.1], [1296.8, 1634.7], [1290.9, 1634.5]]],
    cliff: [[[1261.3, 1848.9], [1286.5, 1909.5]], [[1238.4, 1661.8], [1238.4, 1702.6]], [[1216.2, 1725.5], [1230.2, 1771.3]], [[1397.5, 1786.8], [1390.8, 1796.4], [1390.8, 1822.3]]],

    // the open fields beside the lower road (landuse=farmland w665923079, 9 m from the road at d 1280-1495; landuse=meadow w665922939 at d ~1280, 49 m out;
    // the map of 5. 12. 2026; on the lower road, 9. 12. 2026: landuse=farmland w665923083 7 m out at d ~155, landuse=meadow w665922940 44 m out at
    // d ~525): under the snow in winter, no trees on them
    field: [[[302.2, 1198.9], [334.3, 1223.5], [356.7, 1243.6], [381.8, 1270.4], [420, 1325.3], [406.5, 1332.1], [378.9, 1347.7], [360.7, 1355.2], [350.7, 1347.5], [330.2, 1325.2], [319.3, 1316.7], [303.6, 1298.2], [293.2, 1271.7], [291.9, 1270.3], [288.4, 1261.9], [277.5, 1240], [278.1, 1221], [288.3, 1216.5], [295.3, 1211.3], [302.2, 1198.9]],
      [[176.3, 1334.9], [168.5, 1318.7], [173.8, 1306.1], [197.2, 1290.7], [181.6, 1257.2], [168.1, 1261.8], [157.9, 1251.6], [138.3, 1258.2], [86.1, 1229.8], [87.9, 1111.1], [116.4, 1121.6], [122.8, 1138.6], [172.7, 1172.3], [198.7, 1186.7], [226.7, 1213.5], [234.4, 1212.9], [247.1, 1207.2], [262.9, 1223.1], [260.1, 1242.8], [259.7, 1275.3], [255.3, 1300.7], [224.2, 1314.6], [209.6, 1319], [197.6, 1326], [176.3, 1334.9]],
      [[98.5, 110.8], [105.3, 122.2], [101.8, 133.8], [109.9, 143.0], [119.8, 152.4], [127.2, 185.6], [89.4, 202.8], [90.9, 209.5], [135.2, 198.9], [136.8, 212.1], [99.5, 221.0], [86.4, 218.4], [44.3, 237.4], [40.1, 246.5], [27.5, 248.3], [24.2, 238.4], [18.8, 228.6], [21.8, 217.9], [18.1, 199.1], [14.2, 179.7], [6.9, 152.4], [1.2, 153.8], [0.5, 129.5], [77.6, 91.7], [86.0, 94.1], [93.7, 103.2], [38.2, 138.4], [41.0, 147.3], [98.5, 110.8]],
      [[-25.6, 537.1], [-63.8, 491.8], [-32.9, 466.1], [-15.4, 484.2], [-19.2, 509.0], [-14.3, 510.6], [0.4, 508.1], [4.6, 513.1], [-7.8, 520.1], [-22.0, 529.7], [-25.6, 537.1]]],
  };
  const inPoly = (x, z, pl) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], b = pl[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // (along a polyline every step metres: [x, z, heading, the metres so far])
  function along(pl, step) {
    const out = []; let acc = 0;
    for (let k = 0; k + 1 < pl.length; k++) {
      const a = pl[k], b = pl[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let t = k ? (step - (acc % step)) % step : 0; t < L; t += step) out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L, h, acc + t]);
      acc += L;
    }
    const e = pl[pl.length - 1], q = pl[pl.length - 2]; out.push([e[0], e[1], Math.atan2(e[1] - q[1], e[0] - q[0]), acc]);
    return out;
  }

  const STEEL = [0.6, 0.62, 0.65], STEEL2 = [0.48, 0.5, 0.53], CONC = [0.62, 0.62, 0.6], CONC2 = [0.52, 0.52, 0.5], GROOVE = [0.76, 0.81, 0.9], LANE = [0.86, 0.9, 0.96];
  const WOOD = [0.42, 0.3, 0.2], BOARD = [0.86, 0.87, 0.83], SIGN = [0.08, 0.32, 0.66], WHITE = [0.95, 0.95, 0.93], TAP = [0.3, 0.38, 0.34];

  // the lattice mast: three legs closing from a 4.5 m triangle at its foot to 1 m at its top, a horizontal and an X of bracing on each face every
  // 5 m, a small platform near the top with a few panel antennas
  function mast(g, x, z, H, A) {
    const y0 = A.vrGround(x, z) - 0.3, rod = A.ouRod, leg = (k, t) => { const r = 2.6 - 2.0 * t, a = k * A.TAU / 3 + 0.3; return [x + Math.cos(a) * r, y0 + H * t, z + Math.sin(a) * r]; };
    const n = Math.round(H / 5);
    let rods = 0;
    for (let j = 0; j < n; j++) {
      const t0 = j / n, t1 = (j + 1) / n;
      for (let k = 0; k < 3; k++) {
        const a0 = leg(k, t0), a1 = leg(k, t1), b0 = leg((k + 1) % 3, t0), b1 = leg((k + 1) % 3, t1);
        rod(g, a0, a1, 0.13 - 0.06 * t0, STEEL, 4); rod(g, a1, b1, 0.05, STEEL2, 3); rod(g, a0, b1, 0.04, STEEL2, 3); rod(g, b0, a1, 0.04, STEEL2, 3); rods += 4;
      }
    }
    const tp = y0 + H * 0.9;
    A.cyl(g, x, tp, z, 1.6, 0.12, 6, STEEL2, STEEL);
    for (let k = 0; k < 3; k++) { const a = k * A.TAU / 3 + 0.3 + Math.PI / 3; A.box(g, x + Math.cos(a) * 1.2, tp + 0.4, z + Math.sin(a) * 1.2, 0.3, 1.8, 0.12, a + Math.PI / 2, [0.84, 0.85, 0.86]); }
    rod(g, [x, y0 + H, z], [x, y0 + H + 3, z], 0.05, STEEL, 3);
    return rods;
  }

  // the funicular: two rails on a narrow steel deck on piers ~1 m over the ground (its OSM line, layer 1), left out within 7 m of the road (how
  // it meets the road the map does not say)
  function funicular(scen, A, roadOff) {
    const pts = along(OSM.funi, 3), gH = A.vrGround, ys = pts.map(p => gH(p[0], p[1]) + 1.1);
    for (let it = 0; it < 3; it++) for (let k = 1; k + 1 < ys.length; k++) ys[k] = Math.max(gH(pts[k][0], pts[k][1]) + 0.6, (ys[k - 1] + ys[k] * 2 + ys[k + 1]) / 4);
    let n = 0;
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1];
      if (roadOff(a[0], a[1]) < 7 || roadOff(b[0], b[1]) < 7) continue;
      const g = scen.get(a[0], a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(h), nz = Math.cos(h);
      for (const sd of [-0.55, 0.55]) A.ouRod(g, [a[0] + nx * sd, ys[k] + 0.12, a[1] + nz * sd], [b[0] + nx * sd, ys[k + 1] + 0.12, b[1] + nz * sd], 0.05, STEEL, 3);
      const p = [a[0] + nx * 0.62, ys[k] - 0.1, a[1] + nz * 0.62], q = [a[0] - nx * 0.62, ys[k] - 0.1, a[1] - nz * 0.62], p2 = [b[0] + nx * 0.62, ys[k + 1] - 0.1, b[1] + nz * 0.62], q2 = [b[0] - nx * 0.62, ys[k + 1] - 0.1, b[1] - nz * 0.62];
      g.quadUp(p, q, q2, p2, [SNOWC, SNOWC, SNOWC, SNOWC]);
      if (k % 2 === 0) A.box(g, a[0], gH(a[0], a[1]) - 0.3, a[1], 0.3, ys[k] - gH(a[0], a[1]) + 0.2, 1.3, h, STEEL2);
      n++;
    }
    return n;
  }

  // concrete stairs under snow: a step each ~0.5 m along the OSM line (the map's count of steps), the steps' tops on the ground and never
  // going down, the treads snow; a steel handrail on posts each side
  function stairs(scen, A, st) {
    const [a, b, nSteps] = st, gH = A.vrGround, L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const up = gH(b[0], b[1]) >= gH(a[0], a[1]), [p0, p1] = up ? [a, b] : [b, a], hh = up ? h : h + Math.PI, nx = -Math.sin(hh), nz = Math.cos(hh);
    const n = Math.max(2, Math.min(nSteps, Math.round(L / 0.45))), step = L / n, rail = [[], []];
    let y = gH(p0[0], p0[1]);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = p0[0] + (p1[0] - p0[0]) * t, z = p0[1] + (p1[1] - p0[1]) * t, gy = gH(x, z);
      y = Math.max(y, gy + 0.05); const g = scen.get(x, z);
      A.box(g, x, Math.min(gy, y) - 0.4, z, step + 0.02, y - Math.min(gy, y) + 0.4, 1.6, hh, CONC2, SNOWC, true);
      if (k % 6 === 0 || k === n - 1) for (const sd of [0, 1]) { const o = sd ? 0.75 : -0.75; rail[sd].push([x + nx * o, y + 0.95, z + nz * o]); A.ouRod(g, [x + nx * o, y, z + nz * o], [x + nx * o, y + 0.95, z + nz * o], 0.025, STEEL, 3); }
    }
    for (const r of rail) for (let k = 0; k + 1 < r.length; k++) A.ouRod(scen.get(r[k][0], r[k][2]), r[k], r[k + 1], 0.025, STEEL, 3);
    return n;
  }

  // the zebra: stripes 0.5 m wide, 0.5 m apart across the road, each 3 m along it (on the asphalt, 0.036 m up as at Bangsaen)
  function zebra(scen, A) {
    const T = A.T, [x, z] = OSM.zebra, i = A.vrNear(x, z).i; if (i < 0) return 0;
    const h = T.hd[i], fx = Math.cos(h), fz = Math.sin(h), nx = T.nx[i], nz = T.nz[i], y = T.hy[i] + 0.036, w = T.w, cx = T.px[i], cz = T.pz[i], g = scen.get(cx, cz), wc = [0.95, 0.95, 0.93];
    let n = 0;
    for (let o = -w + 0.4; o + 0.5 < w - 0.3; o += 1.0, n++) {
      const P = (u, v) => [cx + fx * u + nx * v, y, cz + fz * u + nz * v];
      g.quadUp(P(-1.5, o), P(-1.5, o + 0.5), P(1.5, o + 0.5), P(1.5, o), [wc, wc, wc, wc]);
    }
    return n;
  }

  // the bicycle stands: hoops of steel tube in a row, two places to each, beside the road (snow on the ground round them)
  function bikes(scen, A) {
    const T = A.T, [x0, z0, places] = OSM.bikes, nr = A.vrNear(x0, z0); if (nr.i < 0) return 0;
    const i = nr.i, h = T.hd[i], fx = Math.cos(h), fz = Math.sin(h), side = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1;
    const o = Math.max(T.w + 2.2, Math.abs(nr.dd)), cx = T.px[i] + T.nx[i] * side * o, cz = T.pz[i] + T.nz[i] * side * o, y = A.vrGround(cx, cz), g = scen.get(cx, cz), n = Math.ceil(places / 2);
    for (let k = 0; k < n; k++) {
      const u = (k - (n - 1) / 2) * 0.9, bx = cx + fx * u, bz = cz + fz * u, ex = T.nx[i] * 0.35, ez = T.nz[i] * 0.35;
      A.ouRod(g, [bx - ex, y - 0.1, bz - ez], [bx - ex, y + 0.75, bz - ez], 0.03, STEEL, 3); A.ouRod(g, [bx + ex, y - 0.1, bz + ez], [bx + ex, y + 0.75, bz + ez], 0.03, STEEL, 3);
      A.ouRod(g, [bx - ex, y + 0.75, bz - ez], [bx + ex, y + 0.75, bz + ez], 0.03, STEEL, 3);
    }
    return n;
  }

  // the retaining wall at the hotel: 1.6 m of concrete along its OSM line, a snow top
  function wall(scen, A) {
    const gH = A.vrGround; let n = 0;
    for (let k = 0; k + 1 < OSM.wall.length; k++) {
      const a = OSM.wall[k], b = OSM.wall[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
      if (L < 0.3) continue;
      A.box(scen.get(cx, cz), cx, Math.min(gH(a[0], a[1]), gH(b[0], b[1])) - 0.4, cz, L + 0.35, 2.0, 0.4, Math.atan2(b[1] - a[1], b[0] - a[0]), CONC, SNOWC); n++;
    }
    return n;
  }

  // the ski tracks' map at the start: a pale board on two wooden posts under a little roof, facing the road; on it only coloured lines (the
  // tracks), no text
  function board(scen, A) {
    const T = A.T, [x, z] = OSM.board, nr = A.vrNear(x, z); if (nr.i < 0) return 0;
    const i = nr.i, face = Math.atan2(T.pz[i] - z, T.px[i] - x), rot = face + Math.PI / 2, y = A.vrGround(x, z), g = scen.get(x, z), c = Math.cos(rot), s = Math.sin(rot);
    for (const u of [-0.8, 0.8]) A.box(g, x + c * u, y - 0.2, z + s * u, 0.12, 2.3, 0.12, rot, WOOD);
    A.box(g, x, y + 1.0, z, 1.6, 1.0, 0.06, rot, BOARD);
    A.box(g, x, y + 2.1, z, 1.9, 0.08, 0.6, rot, WOOD, SNOWC);
    const fx = Math.cos(face), fz = Math.sin(face), P = (u, v) => [x + c * u + fx * 0.04, y + v, z + s * u + fz * 0.04];
    const lines = [[[-0.65, 1.2], [-0.2, 1.55], [0.3, 1.4], [0.6, 1.8]], [[-0.6, 1.8], [-0.1, 1.3], [0.55, 1.15]], [[-0.5, 1.1], [0, 1.85]]], cols = [[0.2, 0.36, 0.7], [0.72, 0.18, 0.15], [0.2, 0.5, 0.25]];
    lines.forEach((ln, j) => { for (let k = 0; k + 1 < ln.length; k++) A.ouRod(g, P(ln[k][0], ln[k][1]), P(ln[k + 1][0], ln[k + 1][1]), 0.02, cols[j], 3); });
    return 1;
  }

  // the bus stops: a grey steel pole by the roadside with the square blue sign at the top, a white bus pictogram on both faces (no text, no
  // number), facing along the road; snow on the sign's top edge
  function stops(scen, A) {
    const T = A.T; let n = 0;
    for (const [x0, z0] of OSM.stops) {
      const nr = A.vrNear(x0, z0); if (nr.i < 0 || nr.dd > 60) continue;
      const i = nr.i, h = T.hd[i], side = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, o = Math.max(T.w + 0.9, Math.min(nr.dd, T.w + 3));
      const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, y = A.vrGround(x, z), g = scen.get(x, z), rot = h + Math.PI / 2, fx = Math.cos(h), fz = Math.sin(h);
      A.ouRod(g, [x, y - 0.2, z], [x, y + 2.85, z], 0.035, STEEL, 4);
      A.box(g, x, y + 2.25, z, 0.6, 0.6, 0.03, rot, SIGN, SNOWC);
      for (const f of [-1, 1]) {   // (the pictogram: the body, the windows' band in the blue, the two wheels)
        const px = x + fx * f * 0.02, pz = z + fz * f * 0.02;
        A.box(g, px, y + 2.42, pz, 0.38, 0.22, 0.03, rot, WHITE);
        A.box(g, px + fx * f * 0.003, y + 2.56, pz + fz * f * 0.003, 0.3, 0.05, 0.03, rot, SIGN);
        for (const u of [-0.11, 0.11]) A.box(g, px + Math.cos(rot) * u, y + 2.37, pz + Math.sin(rot) * u, 0.07, 0.06, 0.03, rot, WHITE);
      }
      n++;
    }
    return n;
  }

  // the drinking-water tap: a short green-grey cast post with a spout and a little basin of stone at its foot, a snow cap
  function tap(scen, A) {
    const [x, z] = OSM.tap, nr = A.vrNear(x, z); if (nr.i < 0 || nr.dd > 60) return 0;
    const y = A.vrGround(x, z), g = scen.get(x, z), face = Math.atan2(A.T.pz[nr.i] - z, A.T.px[nr.i] - x), fx = Math.cos(face), fz = Math.sin(face);
    A.box(g, x + fx * 0.25, y - 0.1, z + fz * 0.25, 0.5, 0.25, 0.4, face, CONC, SNOWC);
    A.cyl(g, x, y - 0.1, z, 0.09, 1.1, 6, TAP, SNOWC);
    A.ouRod(g, [x, y + 0.85, z], [x + fx * 0.22, y + 0.8, z + fz * 0.22], 0.03, TAP, 4);
    return 1;
  }

  // the groomed ski tracks: a skating lane of combed snow and beside it the two grooves of the classic track, on the ground along the OSM line
  // (only 4-60 m from the road)
  function skiTracks(scen, A, roadOff) {
    const gH = A.vrGround; let n = 0;
    for (const pl of OSM.ski) {
      const pts = along(pl, 2.5);
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1], ra = roadOff(a[0], a[1]), rb = roadOff(b[0], b[1]);
        if (Math.min(ra, rb) < 4 || Math.max(ra, rb) > 60) continue;
        const h = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(h), nz = Math.cos(h), ya = gH(a[0], a[1]) + 0.07, yb = gH(b[0], b[1]) + 0.07, g = scen.get(a[0], a[1]);
        const strip = (o0, o1, col) => g.quadUp([a[0] + nx * o0, ya, a[1] + nz * o0], [a[0] + nx * o1, ya, a[1] + nz * o1], [b[0] + nx * o1, yb, b[1] + nz * o1], [b[0] + nx * o0, yb, b[1] + nz * o0], [col, col, col, col]);
        strip(-2.2, 0.2, LANE);
        for (const o of [0.7, 1.25, 1.75, 2.3]) strip(o, o + 0.1, GROOVE);
        n++;
      }
    }
    return n;
  }

  // a slab of quartzite: a box tilted down its dip (rot: the strike's heading, dip: the tilt down the direction (-sin rot, cos rot)), its top face
  // snow when it is flat enough, else the bare rock; the sides darker
  function slab(g, c, L, W, H, rot, dip, col, top) {
    const e1 = [Math.cos(rot), 0, Math.sin(rot)], d = [-Math.sin(rot), 0, Math.cos(rot)], cd = Math.cos(dip), sd = Math.sin(dip);
    const e2 = [d[0] * cd, -sd, d[2] * cd], e3 = [d[0] * sd, cd, d[2] * sd];
    const P = (a, b, h) => [c[0] + e1[0] * a * L / 2 + e2[0] * b * W / 2 + e3[0] * h * H / 2, c[1] + e2[1] * b * W / 2 + e3[1] * h * H / 2, c[2] + e1[2] * a * L / 2 + e2[2] * b * W / 2 + e3[2] * h * H / 2];
    const side = [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8];
    const v = [P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1), P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)];
    g.quadO(v[4], v[5], v[6], v[7], top, c);
    g.quadO(v[0], v[1], v[5], v[4], side, c); g.quadO(v[1], v[2], v[6], v[5], side, c);
    g.quadO(v[2], v[3], v[7], v[6], col, c); g.quadO(v[3], v[0], v[4], v[7], side, c);
    g.quadO(v[0], v[1], v[2], v[3], side, c);
  }

  // a cluster of 2-4 slabs stepping down the dip from (x, z), half buried; the dip follows the slope with some noise
  function outcrop(g, x, z, size, R, A) {
    const gH = A.vrGround, gx = gH(x + 2, z) - gH(x - 2, z), gz = gH(x, z + 2) - gH(x, z - 2), sl = Math.hypot(gx, gz) / 4;
    const down = sl > 0.02 ? Math.atan2(-gz, -gx) : R() * A.TAU, rot = down - Math.PI / 2 + (R() - 0.5) * 0.5;
    const dip = Math.min(0.75, Math.atan(sl) * 0.6 + 0.08 + R() * 0.3), n = 2 + Math.floor(R() * 3), dx = Math.cos(down), dz = Math.sin(down);
    let k = 0;
    for (; k < n; k++) {
      const L = size * (0.8 + R() * 0.6), W = size * (0.5 + R() * 0.4), H = 0.45 + size * (0.18 + R() * 0.1), o = k * W * 0.75;
      const px = x + dx * o + (R() - 0.5) * size * 0.4, pz = z + dz * o + (R() - 0.5) * size * 0.4, col = QZ[Math.floor(R() * QZ.length)];
      const top = dip < 0.6 && R() < 0.75 ? SNOWC : [col[0] * 1.04, col[1] * 1.04, col[2] * 1.04];
      slab(g, [px, gH(px, pz) + H * 0.2, pz], L, W, H, rot + (R() - 0.5) * 0.2, dip * (0.85 + R() * 0.3), col, top);
    }
    return k;
  }

  // a spruce under tykky: a stack of white rime-snow blobs tapering up a leaning column, a green core showing between them, a white cap
  function tykky(g, x, y, z, h, R, A) {
    const la = R() * A.TAU, lean = R() * 0.05, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean;
    A.ico(g, x + lx * h * 0.3 + (R() - 0.5) * h * 0.08, y + h * 0.36, z + lz * h * 0.3 + (R() - 0.5) * h * 0.08, h * 0.15, 2.4, R() < 0.5 ? NEEDLE : NEEDLE2, R, 0.3);
    for (let k = 0; k < 4; k++) {
      const f = 0.18 + k * 0.2, r = h * (0.2 - k * 0.035), w = 0.95 + R() * 0.05, col = k === 1 && R() < 0.4 ? RIME : SNOWC;
      A.ico(g, x + lx * h * f, y + h * f, z + lz * h * f, r, 1.25, [col[0] * w, col[1] * w, col[2] * w], R, 0.35);
    }
    A.ico(g, x + lx * h * 0.92, y + h * 0.9, z + lz * h * 0.92, h * 0.06, 1.7, SNOWC, R, 0.25);
  }

  // a birch in winter: a white trunk (its foot black, two dark marks), a lean, thin dark twigs reaching up and out from its upper half
  function birch(g, x, y, z, h, R, A) {
    const la = R() * A.TAU, lean = R() * 0.07, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean, ouRod = A.ouRod;
    const at = (f) => [x + lx * h * f, y + h * f, z + lz * h * f], col = R() < 0.5 ? BIRCH : BIRCH2;
    ouRod(g, [x, y - 0.2, z], at(0.08), 0.17, FOOT, 5);
    ouRod(g, at(0.08), at(0.55), 0.14, col, 5); ouRod(g, at(0.55), at(1), 0.08, col, 5);
    for (let k = 0; k < 3; k++) { const f = 0.15 + R() * 0.5; ouRod(g, at(f), at(f + 0.03), f < 0.55 ? 0.15 : 0.09, MARK, 5); }
    for (let k = 0; k < 8; k++) {
      const f = 0.4 + k * 0.07 + R() * 0.05, a = R() * A.TAU, L = h * (0.22 + R() * 0.12), p = at(Math.min(0.95, f));
      ouRod(g, p, [p[0] + Math.cos(a) * L * 0.7, p[1] + L * 0.75, p[2] + Math.sin(a) * L * 0.7], 0.06, TWIG, 3);
    }
  }

  // the plan, made in keepOut (before the trees): where each thing stands, kept free of the buildings, the lifts, the runs, the water and the road
  function plan(push) {
    const A = World.api, T = A.T, def = T.def, gH = A.vrGround, R = A.rng(17171), S0 = T.startS || 0;
    const blds = (def.bld || []).map(b => [b[0], b[1], Math.max(b[2], b[3]) / 2 + 4]);
    const lines = [];
    for (const L of def.lifts || []) { const p = L[2] || []; for (let k = 0; k + 5 < p.length; k += 3) lines.push([p[k], p[k + 1], p[k + 3], p[k + 4]]); }
    const segD = (x, z, s) => { const vx = s[2] - s[0], vz = s[3] - s[1], l2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - s[0]) * vx + (z - s[1]) * vz) / l2)); return Math.hypot(x - s[0] - vx * t, z - s[1] - vz * t); };
    const roadOff = (x, z) => { const n = A.vrNear(x, z); return n.i < 0 ? 1e9 : n.dd; };
    const free = (x, z, r) => {
      if (roadOff(x, z) < 4 + r) return false;
      const lc = A.vrLC(x, z); if (lc === 5 || lc === 6 || lc === 3) return false;
      if (A.vrWater && A.vrWater(x, z).e > -3) return false;
      for (const b of blds) if (Math.hypot(x - b[0], z - b[1]) < b[2] + r) return false;
      for (const s of lines) if (segD(x, z, s) < 8 + r) return false;
      for (const p of def.pulls || []) if (Math.hypot(x - p[0], z - p[1]) < Math.max(p[2], p[3]) / 2 + 4 + r) return false;
      for (const pl of OSM.field) if (inPoly(x, z, pl)) return false;
      return true;
    };
    const P = { rock: [], tyk: [], bir: [] }, taken = [];
    const clash = (x, z, r) => taken.some(t => Math.hypot(x - t[0], z - t[1]) < t[2] + r);
    const take = (x, z, r, e) => { taken.push([x, z, r]); push(x, z, e); };
    const grid = (pl, st, fn) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pl) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let gx = x0; gx <= x1; gx += st) for (let gz = z0; gz <= z1; gz += st) fn(gx, gz); };
    // the summit's bare rock: no trees on its top
    push(SUMMIT[0], SUMMIT[1], 35);
    // the quartzite of the ridge: a jittered grid over the crest (high, or steep and high), within the terrain's reach of the road
    for (let gx = 1354; gx <= 1654; gx += 13) for (let gz = 1640; gz <= 2190; gz += 13) {
      const x = gx + (R() - 0.5) * 11, z = gz + (R() - 0.5) * 11, h = gH(x, z), sl = A.vrSlope(x, z);
      if (h < 168 || !(sl > 0.25 || h > 183) || A.vrDist(x, z) > 185 || R() > 0.55) continue;
      const size = 2.2 + R() * 3.2; if (!free(x, z, size) || clash(x, z, size)) continue;
      P.rock.push([x, z, size]); take(x, z, size, size * 0.8);
    }
    // the quartzite beside the upper road: where it is steep, high or rock (9-60 m out)
    const sEnd = S0 + T.len;
    for (let s = S0 + 2380; s < sEnd; s += 8) for (const sd of [-1, 1]) {
      if (R() > 0.5) continue;
      const i = T.idx(s), o = 9 + Math.pow(R(), 1.3) * 50, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, h = gH(x, z);
      if (!(A.vrSlope(x, z) > 0.3 || h > 158 || A.vrLC(x, z) === 4)) continue;
      const size = 1.6 + R() * (o < 18 ? 1.4 : 2.6); if (!free(x, z, size) || clash(x, z, size)) continue;
      P.rock.push([x, z, size]); take(x, z, size, size * 0.8);
    }
    // the tykky spruces: above ~270 m (h 128 over the DEM's base), forest or open, off the runs, not too steep, 5-150 m from the road
    const cand = [];
    for (let gx = 984; gx <= 1664; gx += 8) for (let gz = 1570; gz <= 2200; gz += 8) {
      const x = gx + (R() - 0.5) * 7, z = gz + (R() - 0.5) * 7, h = gH(x, z), lc = A.vrLC(x, z), dr = A.vrDist(x, z);
      if (h < 128 || (lc !== 0 && lc !== 1) || dr > 150 || A.vrSlope(x, z) > 0.9 || Math.hypot(x - SUMMIT[0], z - SUMMIT[1]) < 30) continue;
      if (lc === 0 && R() < 0.6) continue;
      cand.push([x, z, roadOff(x, z)]);
    }
    for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)), t = cand[k]; cand[k] = cand[j]; cand[j] = t; }
    // (first those 7-45 m from the road, which the camera behind the car sees, then the rest out to the ridge)
    cand.sort((a, b) => (a[2] >= 7 && a[2] <= 45 ? 0 : 1) - (b[2] >= 7 && b[2] <= 45 ? 0 : 1));
    for (const [x, z] of cand) { if (P.tyk.length >= 110) break; if (!free(x, z, 1.5) || roadOff(x, z) < 5 || clash(x, z, 2)) continue; P.tyk.push([x, z, 7 + R() * 6]); take(x, z, 2, 2.5); }
    // the birches: in groups of 1-3 at the forest's edge beside the lower road up to ~2.4 km (6-40 m out)
    for (let s = S0; s < S0 + 2380 && P.bir.length < 200; s += 6) for (const sd of [-1, 1]) {
      if (R() > 0.35) continue;
      const i = T.idx(s), o = 6 + R() * 34, x0 = T.px[i] + T.nx[i] * sd * o, z0 = T.pz[i] + T.nz[i] * sd * o, lc = A.vrLC(x0, z0);
      if (lc > 2) continue;
      const n = 1 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) { const x = x0 + (R() - 0.5) * 5, z = z0 + (R() - 0.5) * 5; if (!free(x, z, 0.5) || roadOff(x, z) < 6 || clash(x, z, 0.8)) continue; P.bir.push([x, z, 8 + R() * 6]); take(x, z, 0.8, 1.6); }
    }
    // the OSM places: the trees kept off them
    const line = (pl, r) => { for (const p of along(pl, 3)) push(p[0], p[1], r); };
    push(OSM.mast[0], OSM.mast[1], 6); push(OSM.board[0], OSM.board[1], 3); push(OSM.bikes[0], OSM.bikes[1], 6);
    line(OSM.funi, 3); line(OSM.wall, 2); for (const st of OSM.steps) line([st[0], st[1]], 2.5);
    for (const pl of OSM.ski) for (const p of along(pl, 4)) { const o = roadOff(p[0], p[1]); if (o > 3 && o < 70) push(p[0], p[1], 3.5); }
    // the bare quartzite the map has beside the upper road (natural=bare_rock): its outcrops on a jittered grid inside each polygon, 5-60 m out;
    // its cliffs (natural=cliff) a row of tall slabs along the line
    P.osmRock = 0; P.cliff = [];
    for (const pl of OSM.rock) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pl) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let gx = x0; gx <= x1; gx += 6.5) for (let gz = z0; gz <= z1; gz += 6.5) {
        const x = gx + R() * 6, z = gz + R() * 6, o = roadOff(x, z);
        if (!inPoly(x, z, pl) || o < 8 || o > 60 || R() > 0.75) continue;
        const size = 1.4 + R() * (o < 20 ? 1.2 : 2.2); if (!free(x, z, size) || clash(x, z, size)) continue;
        P.rock.push([x, z, size]); take(x, z, size, size * 0.8); P.osmRock++;
      }
    }
    for (const cl of OSM.cliff) for (const p of along(cl, 4.2)) {
      const x = p[0] + (R() - 0.5), z = p[1] + (R() - 0.5), o = roadOff(x, z);
      if (o < 10 || o > 70 || clash(x, z, 1.2)) continue;
      P.cliff.push([x, z, p[2], (o < 25 ? 1.3 : 2.2) + R() * 1.4]); take(x, z, 1.5, 3);
    }
    // the fields: kept clear of trees (a keep-out every 7 m inside each), an open white field beside the road
    for (const pl of OSM.field) grid(pl, 7, (x, z) => { if (inPoly(x, z, pl)) push(x, z, 6); });
    return P;
  }

  function extra(ctx) {
    const { scen, out } = ctx, A = World.api, gH = A.vrGround, R = A.rng(27172);
    const P = PLAN || { rock: [], tyk: [], bir: [], cliff: [] };
    let slabs = 0;
    for (const [x, z, size] of P.rock) slabs += outcrop(scen.get(x, z), x, z, size, R, A);
    const rs = A.ROCK_SMOOTH; A.ROCK_SMOOTH = true;   // (the snow round and soft)
    for (const [x, z, h] of P.tyk) tykky(scen.get(x, z), x, gH(x, z) - 0.3, z, h, R, A);
    A.ROCK_SMOOTH = rs;
    for (const [x, z, h] of P.bir) birch(scen.get(x, z), x, gH(x, z), z, h, R, A);
    for (const [x, z, h, H] of P.cliff || []) {   // (the cliff: a tall slab, its face to the road's side, bare grey, the snow on its top)
      const col = QZ[Math.floor(R() * QZ.length)]; slab(scen.get(x, z), [x, gH(x, z) + H * 0.25, z], 4.4 + R(), 1.6 + R(), H, h, 0.12 + R() * 0.15, col, SNOWC); slabs++;
    }
    const roadOff = (x, z) => { const n = A.vrNear(x, z); return n.i < 0 ? 1e9 : n.dd; };
    const osm = { mast: mast(scen.get(OSM.mast[0], OSM.mast[1]), OSM.mast[0], OSM.mast[1], OSM.mast[2], A), funicular: funicular(scen, A, roadOff),
      steps: OSM.steps.reduce((a, st) => a + stairs(scen, A, st), 0), zebra: zebra(scen, A), bikes: bikes(scen, A), wall: wall(scen, A), board: board(scen, A), stops: stops(scen, A), tap: tap(scen, A),
      ski: skiTracks(scen, A, roadOff), rock: P.osmRock || 0, cliff: (P.cliff || []).length };
    out.koli = { outcrops: P.rock.length, slabs, tykky: P.tyk.length, birches: P.bir.length, osm };
    World.ext.koli.plan = P;   // (for the checks: tests/browser)
    if (World.ext.goreRob) World.ext.goreRob(ctx, 'koli');   // (the roadside ground from the chase camera: js/world-chase-bt*.js)
  }

  World.ext.koli = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 1717, snow: 'all',
    road: { line: 'none' },
    trees: { kinds: ['fir', 'pine'], forest: 0.4, h: [9, 19] },
    bld: { walls: [[0.55, 0.16, 0.12], [0.8, 0.62, 0.3], [0.88, 0.87, 0.83], [0.5, 0.42, 0.34], [0.7, 0.7, 0.68], [0.6, 0.2, 0.15]],
      roofs: [[0.28, 0.29, 0.31], [0.4, 0.18, 0.14], [0.5, 0.52, 0.54]] },
    skiers: 50, nets: true, snowbanks: true,
    animals: [],
    keepOut: (push) => { PLAN = plan(push); },
    extra,
  });
})();
