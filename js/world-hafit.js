/* =========================================================================
   WORLD — Jebel Hafeet, United Arab Emirates (docs/proge/hafit.md): the climb up the bare limestone ridge above the desert plain, built by the
   shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.hafit) and its own landmarks (L.pre,
   L.extra): the flat-roofed houses (OpenStreetMap's footprints, in place of the shared builder's huts), a few acacias low down on the gravel,
   the limestone's bedded ledges, angular boulders and loose stones, sparse dry tufts and shrubs; no street lamps (the decision of 24. 12. 2026:
   their loop below finds no free place). The road: the uphill carriageway of the divided road, two lanes; the Emirates' markings (the left edge
   by the median yellow, the right edge white, the lane line white and dashed); beside it on the left, behind a flush paved median, the downhill
   carriageway, one lane as OpenStreetMap has it (lanes=1, oneway=yes), drawn inside the left barrier. The barrier on both sides is of pale
   concrete, drawn round the shared builder's steel rail on the same line (barrier()); the car cannot fall (no def.drops). Places from
   OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs. The two car parks beside the road (OpenStreetMap's amenity=parking: low on
   the climb and beyond the finish) are plots of old asphalt with the sand blown over their edges, with the map's fence, bench and information
   boards (PARKS); the map's three towers, the water tank, the side road and the cliffs' rock ledges, all beyond the barrier (TOWERS, TANK,
   SERVICE, CLIFFS)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { Chunks, GB, IChunks, TAU, box, caGround, caSlope, clamp, cyl, inPoly, lerp, parkedCar, rng, vary, vrDist, vrNear } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ---- the look: Jebel Hafeet in late autumn: the pale limestone of the ridge, beige, cream and grey, the brown scree and the gravel below, no
     forest, a few dry shrubs; the desert's haze in the distance ---- */
  const LOOK = API.PL_LOOK.hafit = {
    seed: 7210, board: 'JEBEL HAFEET', sub: 'UAE', banner: ['FOOT · SUMMIT', '376 M → 769 M · 4.8 KM'],
    bkSmooth: 1, flatV: [[-200, 5100, -1], [-200, 5100, 1]], vergeN: 1,   // (no ditch beside the road, the look only: the shared one is a single dark furrow along the barrier from the chase camera, and no source has one here; the verge lit as the slope it runs into)
    grass: [0.57, 0.545, 0.505], grassDry: [0.625, 0.587, 0.54], grassLush: [0.5, 0.485, 0.42], shrub: [0.4, 0.39, 0.31],
    rock: [0.655, 0.63, 0.59], rockWarm: [0.69, 0.65, 0.59], lichen: [0.59, 0.57, 0.535], scree: [0.612, 0.572, 0.528],
    bank: [0.595, 0.565, 0.52], verge: [0.58, 0.547, 0.505, 0.45],
    sat: 0.42, satV: 1.12, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.74, 0.7, 0.63], [0.7, 0.66, 0.59], [0.77, 0.72, 0.64], [0.68, 0.645, 0.585], [0.73, 0.675, 0.59], [0.71, 0.68, 0.62]],   // (the limestone: cream, beige, pale grey, close to each other as the stones of one slope are)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 40, edgeL: [0.95, 0.76, 0.12],   // (the lane line white, dashed 3 m / 9 m; the left edge by the median yellow)
    chev: ['#16161a', '#f2c418'], warn: 'tri', rail: 'steel', shoulder: [0.9, 1.05, 1.24],   // (the gravel strip along the edge line in the verge's sand: the texture's own brown was a dark rusty band)
    fans: [[0.95, 0.95, 0.94], [0.92, 0.9, 0.84], [0.3, 0.32, 0.36], [0.62, 0.12, 0.12], [0.18, 0.4, 0.3], [0.78, 0.7, 0.55], [0.2, 0.26, 0.5], [0.55, 0.5, 0.42]],
    cars: [[0.94, 0.94, 0.93], [0.78, 0.79, 0.8], [0.9, 0.9, 0.88], [0.44, 0.46, 0.5], [0.72, 0.66, 0.55], [0.5, 0.52, 0.55]],   // (no black or very dark paint: the rule for the cars' colours)
    roofs: [[0.84, 0.8, 0.72], [0.78, 0.74, 0.67], [0.88, 0.85, 0.79]],   // (the flat roofs' concrete: the shared builder's huts are taken over)
    sheep: 0, portal: 0, cragSit: 1,   // (the crags stand on the lowest ground under their outline: on the steep slope they hung in the air on the downhill side)
    // (the far view: the pale ridge, the gravel plains and the dunes' sand round it, no forest, no snow, no water)
    far: { lo: [0.7, 0.6, 0.46], hi: [0.7, 0.64, 0.55], dw: [0.66, 0.58, 0.44], snow: 9000, tree: [9500, 9400], fc: [0.56, 0.5, 0.38], dwb: [9000, 9100, 9800, 9700], rk: [120, 600] },
  };

  /* ---- the ground itself (LOOK.gcol, over the shared builder's colour of each vertex): limestone grit and scree, greyer and darker in patches where
     the weathered stones of the surface lie close, paler in the hollows, where the water brings the fines down, and pale and dark streaks down the
     slope (the runnels), on the steep ground the beds of the limestone along the contours. No draw from any random stream ---- */
  const hsh = (a, b) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const nz2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), a), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), a), b); };
  const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  LOOK.gcol = (x, z, A, C, dd) => {
    const pv = sst(0.5, 0.62, nz2(x / 11, z / 11) * 0.5 + nz2(x / 4.6 + 40, z / 4.6 + 9) * 0.5);   // (the weathered pavement's patches)
    let k = 1 - 0.11 * pv, w = -0.3 * pv;   // (k the lightness, w the warmth)
    k += 0.09 * (nz2(x / 4.5 + 70, z / 4.5) - 0.5);
    const far = dd < 170 ? sst(0, 7, dd) : 0;   // (the slope's own pattern, from the barrier's line on)
    if (far > 0) {
      const d = 10, h0 = caGround(x, z), a = caGround(x + d, z), b = caGround(x - d, z), c = caGround(x, z + d), e = caGround(x, z - d), gx = (a - b) / (2 * d), gz = (c - e) / (2 * d), sl = Math.hypot(gx, gz);
      let q2 = clamp(((a + b + c + e) / 4 - h0) * 0.16, -0.08, 0.1);
      if (sl > 0.1) { const ux = gx / sl, uz = gz / sl; let q = 0; for (let m = -3; m <= 3; m++) q += nz2((x + ux * m * 7) / 6.5, (z + uz * m * 7) / 6.5); q2 += clamp((q / 7 - 0.5) * 1.5, -0.2, 0.2) * sst(0.1, 0.3, sl); }
      const s2 = sst(0.42, 0.75, sl); if (s2 > 0) q2 += s2 * 0.24 * (nz2(A / 2.6, 3.3) - 0.5);
      k += q2 * far;
    }
    C[0] *= 1.018 * k * (1 + 0.05 * w); C[1] *= 0.988 * k; C[2] *= 0.985 * k * (1 - 0.08 * w);   // (the limestone's faint pink)
  };

  let HOUSES = [], LC0 = null;   // (OpenStreetMap's buildings, taken from the shared builder; the land cover as the data has it)
  const LAMP_GAP = 42;   // (metres: the street lamps' spacing)
  // the downhill carriageway, metres left of the road's edge: the median's and the lane's far edges (the map has no widths: estimates; def.wide
  // of js/tracks/hafit.js keeps the left barrier beyond it)
  const MED_W = 1.25, LANE_O = 4.85;

  /* ---- OpenStreetMap's car parks beside the road, in the game's metres (x east, z south of the start line): o the outline of amenity=parking
     (way 199588095 low on the climb, right of the road at ~780 to 920 m; way 199594497 beyond the finish, its outline without the small loop
     at its west end), board the information boards (tourism=information, information=board), bench (amenity=bench, backrest=no), fence
     (barrier=fence, way 199631411). The map has no heights, bays or materials but surface=asphalt: the plots follow the road's height beside
     them, the fence's height (1.1 m) and its look, the boards' size and the few parked cars are estimates. The game's road is wider than the
     real carriageway and keeps its barrier: the plots begin beyond it ---- */
  const PARKS = [
    { o: [[-6.3, 595.7], [-16.8, 584.4], [-12.6, 574.7], [-17.7, 569.9], [27.5, 506.1], [31.4, 497.3], [35.5, 488.6], [41.8, 484.3], [49.7, 482.1], [60.3, 482.1], [63.6, 490.0], [65.3, 497.0], [65.3, 507.1], [63.1, 518.7], [56.0, 530.7]],
      board: [[-17.2, 576.9]], cars: 6 },
    { o: [[522.4, 2010.2], [528.1, 2007.7], [530.9, 2000.8], [534.6, 1994.7], [538.2, 1992.9], [545.4, 1992.9], [555.0, 1994.4], [554.7, 1987.8], [569.7, 1990.2], [587.8, 1989.7], [603.1, 1987.5], [614.5, 1983.3], [624.4, 2002.2], [609.7, 2007.5], [593.2, 2009.9], [575.2, 2011.0], [560.3, 2009.6], [545.6, 2008.0], [537.1, 2008.9]],
      board: [[527.0, 1987.3]], bench: [[580.9, 1991.9]], cars: 5,
      fence: [[450.0, 2019.7], [463.0, 2009.8], [476.0, 2003.4], [498.4, 2000.6], [498.9, 1995.1], [508.8, 1988.6], [516.1, 1984.2], [527.5, 1984.2], [536.2, 1988.1], [539.8, 1986.6], [561.4, 1983.7], [611.0, 1978.2], [616.5, 1978.5], [626.2, 1995.1], [625.0, 2002.2], [628.8, 2011.6]] },
  ];
  const ROOFS = [[527.5, 2129.8], [511.0, 2141.8]];   // (OpenStreetMap's building=roof: open canopies, not houses)
  /* ---- more of OpenStreetMap's objects beside the road, for the look only (nothing here can be hit: all of it stands beyond the barrier):
     TOWERS man_made=tower (nodes 2095840857, 2095840856, 2095895669; the map has no type or height: a plain grey mast, ~24 m, an estimate),
     TANK man_made=storage_tank, content=water (node 12463870599; its size an estimate), SERVICE highway=service, surface=asphalt (way
     199588778: the side road that leaves the climb on the left at ~3.6 km; no width in the map: 4 m), CLIFFS natural=cliff (17 ways, their
     points thinned to 1 m; by the map's rule the low side is on the right of the way's direction; no heights in the map: each block's height
     follows the fall of the game's own ground across the line, ~0.4 to 5.5 m) ---- */
  const TOWERS = [[154.4, 93.8], [-25.3, 331.1], [649.4, 1948.5]], TANK = [538.1, 2169.0];
  const SERVICE = [[453.4, 1434.9], [490.2, 1441.5], [497.3, 1442.3], [504.4, 1441.6], [511.2, 1439.5], [517.5, 1436.2], [540.4, 1421.0], [548.0, 1414.7], [555.8, 1408.0], [607.1, 1360.1], [614.6, 1354.2], [622.9, 1348.9], [657.7, 1329.6], [668.8, 1322.2], [678.0, 1312.4], [684.8, 1300.9], [688.7, 1288.1], [689.7, 1274.8], [688.8, 1188.6]];
  const SERVICE_HW = 2, CLIFF_FAR = 220;   // (m: the side road's half width; how far from the road the ledges are still built)
  const CLIFFS = [
    [[-1.8, -152.4], [9.7, -136.6], [29.4, -80.7], [24.5, -63.9], [12.5, -45.5], [7.5, -28.7], [-5, -10.2], [-16, 9.7], [-17, 22.9], [-13.8, 42.8], [9.3, 66.4], [26.3, 76.7], [44.3, 82.4], [62.8, 81.6], [80.5, 76.2], [108.3, 57.5], [123.3, 53.9], [137.8, 56.9], [150.9, 64.5], [156.9, 73.2], [160.2, 90], [150.3, 90.5], [150.1, 97], [159.1, 97], [159.6, 100.3], [155.5, 114.7], [143, 124.2], [110, 134.8], [95, 142.9], [83, 153.7], [74.2, 168.6], [71.5, 192.8], [77.5, 227.5], [76, 245.2], [68.8, 257.9], [57.9, 265.2], [24.4, 270.9], [8.3, 276.6], [-4, 286.1], [-11.9, 301], [-17.9, 316.7], [-19.3, 329.2], [-27.7, 328.1], [-27.7, 334.1], [-20.6, 334.6], [2.5, 432.2], [10, 443.4], [20.2, 453.8], [24.1, 502.3], [5.3, 524.2], [-14.1, 559.1], [-31.8, 578.4], [-43.6, 581.9], [-47.1, 588.4], [-35.6, 599], [-27.5, 609.6], [-27.5, 615.6], [-45.7, 628.3], [-55.8, 640.8], [-61, 660], [-62.1, 673.6], [-57.1, 698.3], [-44.3, 717.2], [-12.2, 745.2], [-5.6, 758.9], [-6.5, 769], [-9.5, 776.4], [-15.5, 783.4], [-35.9, 795.9], [-46.3, 797], [-64.8, 792.9], [-130.2, 750.2], [-146.1, 743], [-164.1, 740.3], [-178.3, 743], [-195.2, 750.6], [-211.3, 769.6], [-214.8, 777.5], [-218.4, 805.1], [-169.8, 1056], [-156.2, 1095.8], [-137.1, 1115.6], [-123.2, 1121.6], [-108.5, 1124.1], [-84.5, 1123.2], [-88.8, 1134.1], [-71.1, 1141.7]],   // (way 199588100)
    [[784.7, 1165.1], [783.5, 1186.2], [778.1, 1190.5], [772.1, 1189.7], [768.5, 1187], [766.6, 1181.3], [700.2, 1183.8], [698.5, 1287], [710.2, 1299.2], [682.9, 1331.8], [673.9, 1329.9], [622.9, 1358.1]],   // (way 199588413)
    [[616.4, 1145.2], [647.7, 1160.4], [667.9, 1184.5], [666.3, 1273.8], [664.7, 1288.9], [660, 1301.1], [648.6, 1312.5], [613.1, 1335], [508.7, 1425.9], [486, 1427.1], [464.6, 1421.7], [459.6, 1405.3], [465.1, 1370.1], [436.1, 1281.6]],   // (way 199588415)
    [[211.4, 368.8], [203.2, 384], [207.2, 403.1], [203.9, 420.4], [192.9, 432.2], [193, 451.3], [187.4, 472.9], [210.3, 493], [245.2, 511.4], [274.7, 548.8], [302, 578.7], [347.8, 608], [365.2, 628.6], [380.6, 643.9], [394.8, 666.1], [408.9, 693.7], [401.3, 729], [405.1, 749.1], [421.5, 762.1], [437.9, 785.4], [450.3, 842.8], [443.8, 887.3], [442.7, 913.3], [434.5, 930.1], [434.5, 969.2], [449.8, 995.8], [450.3, 1009.3], [464.5, 1044.6], [467.8, 1071.7], [482.1, 1109.8], [484.1, 1138.4], [480.3, 1154.7], [472.7, 1166.1], [473.8, 1176.9], [487.4, 1190], [504.3, 1200.8], [532.1, 1214.4], [538.2, 1226.9], [540.8, 1236.6], [572.5, 1253.4], [577.5, 1264.4], [577.4, 1284.9], [568.1, 1294.6], [553.4, 1294.6], [532.7, 1297.4], [509.9, 1305.6], [505.9, 1320.1], [516.3, 1335.9], [530.5, 1341.3], [535.4, 1355.9], [531.1, 1366.9], [525.7, 1373.9], [533.3, 1380.4], [558.1, 1382.9]],   // (way 199588416)
    [[548.2, 1425.3], [529.4, 1438.9], [511.7, 1448.1], [496.7, 1451.7], [467.8, 1448.4], [467.5, 1456], [471, 1464.1], [470.8, 1491.2], [478.4, 1512.7]],   // (way 199588884)
    [[15.1, 619.4], [10.7, 626.4], [-5.7, 643.2], [-20.4, 663.8], [-18.7, 680.6], [-11, 694.9], [0.5, 703.5], [11.8, 717.5], [20, 732.2], [24.4, 763.6], [24.4, 778.3], [21.6, 792.4], [5.3, 809.2]],   // (way 199591341)
    [[66.9, 549.9], [50.6, 570.6], [18.4, 604.7], [15.1, 619.4], [-19.7, 647.7], [-26.8, 662.3], [-26.9, 681.2], [-23.1, 695.8], [-5.5, 710], [6.3, 725.1], [28.2, 747.4], [39.7, 761.6], [44.1, 775.1], [63.2, 788.1], [98.5, 798.3]],   // (way 199591343)
    [[167.2, 137.7], [155.8, 165.9], [155.8, 204.4], [137.8, 247.3]],   // (way 199591344)
    [[44.1, 775.1], [45.1, 783.7], [35.2, 805.9]],   // (way 199591345)
    [[117.6, 611.2], [129.7, 589.1], [131.4, 557.6], [119.8, 527.7], [105.6, 512], [96.9, 525], [86.1, 528.3], [83.8, 512], [89.9, 483.9], [85.5, 464.3], [73, 446.5], [29.3, 415.4], [16.2, 381.3], [16.3, 354.2], [12.9, 316.7], [19.6, 310.3], [44.5, 306.4], [80, 287.4], [98.6, 260.4], [103.4, 239.2], [96.3, 201.2], [96.3, 183.8], [100.8, 171.5], [136.8, 154.7], [167.2, 137.7], [179.2, 120.4], [189.2, 96.1], [187, 71.7], [176.1, 54.3], [159.1, 34.7], [134.1, 27.2], [129.1, 22.2], [127, 10.9], [141.7, -6.4]],   // (way 199591346)
    [[475.7, 2039.4], [465.9, 2047.8], [459.7, 2066.3], [462.3, 2079.5], [466.9, 2091.7], [466.5, 2105.7], [459.8, 2137.3], [460.1, 2114.8], [464.2, 2103.9], [463.7, 2090.6], [458.2, 2076.8], [457.9, 2063], [461.5, 2050.2], [472.1, 2035.8], [483, 2028.8], [502.1, 2027.2], [585, 2052.4], [603.3, 2051.6], [625.4, 2048], [643.4, 2038.3], [669.8, 2010.9], [679.6, 1997.9], [693.9, 1967.5], [699.7, 1959.6], [706.4, 1954.1], [714, 1951], [723.9, 1949.3], [734.1, 1951.4], [794.1, 1978.3], [808.2, 1979.4], [821.2, 1974.2], [829.1, 1968.2], [834.4, 1957.2], [835.5, 1945.4], [833.7, 1934.8], [827.5, 1922.9], [795.7, 1902.3], [789.6, 1894.8], [786.3, 1887.4], [784.3, 1874], [785.3, 1865.5], [789, 1856], [795.3, 1846], [822.8, 1830.7], [835.2, 1820.1], [842.7, 1807.4], [847.1, 1795.3], [847.8, 1778.3], [844.2, 1763.2], [838.1, 1751.1], [820.3, 1734.7], [774.9, 1718.7], [762.1, 1718.7], [750.4, 1720.5], [736.8, 1728.7], [725.1, 1738.6], [719.1, 1751.6], [715.5, 1766.2], [714.3, 1789.3], [710.1, 1800.2], [700, 1807.7], [679.8, 1815], [669.8, 1816.7], [659.2, 1815], [607.9, 1794], [588.5, 1789.9], [565, 1787.3], [546, 1787.9], [523.5, 1792.2], [506.3, 1797.1], [485.5, 1805.8], [471.7, 1804.7], [461.4, 1798.9], [453, 1789.2], [449.6, 1778.2], [449.4, 1770.7], [450.5, 1764.5], [478.9, 1714.7], [483.1, 1704.1], [488.3, 1679.9], [487.7, 1658.6]],   // (way 199594492)
    [[449.2, 2018.8], [462.3, 2008.7], [475.7, 2002.2], [497.2, 1999.5], [497.8, 1994.4], [515.8, 1983], [527.8, 1983], [536.2, 1986.8], [561.3, 1982.4], [610.9, 1977], [617.2, 1977.3], [627.6, 1994.9], [626.3, 2002.1], [630, 2011.2]],   // (way 199594494)
    [[630, 2011.2], [651.6, 1988.9], [659.5, 1976.2], [627.3, 1956.1], [630.8, 1951.2], [644.7, 1948.5], [649.7, 1944.2], [666.9, 1963.3], [681, 1942.2], [693.1, 1932.1], [707, 1926.5], [724.4, 1923.6], [742, 1927.2], [800.6, 1953.4], [804.3, 1953.7], [808.8, 1951.8], [809.9, 1946.4], [807.7, 1939.9], [778.5, 1921.4], [767.7, 1908.1], [761.7, 1894.6], [758.6, 1874.4], [760.5, 1859.3], [766.2, 1844.6], [776.3, 1828.5], [787.7, 1820.2], [808.8, 1809.3], [815.4, 1803.7], [821.8, 1790.4], [822.2, 1780.8], [820.1, 1771.8], [817, 1765.6], [807.8, 1757.2], [770.5, 1744], [759.2, 1744.7], [745.9, 1754.2], [743.2, 1760], [741, 1769.1], [739.4, 1794.2], [736.1, 1805.5], [730.9, 1815.1], [722.4, 1824.1], [710.8, 1830.8], [686.4, 1839.5], [669.9, 1842.4], [652.8, 1839.6], [600.2, 1818.2], [564, 1812.6], [548.8, 1813.1], [529.5, 1816.8], [489.7, 1831.1], [465.1, 1829.3], [452.4, 1824.2], [444.1, 1817.5], [430.7, 1802], [424.2, 1781], [424, 1768.7], [426.2, 1755.8], [459, 1695.9], [462.9, 1678.1], [462.3, 1659.9]],   // (way 199631400)
    [[504.6, 2178.9], [499.6, 2163.1], [505.8, 2152.4], [506.9, 2138.8], [509.5, 2133.4], [515.6, 2128.5], [630.5, 2102], [673.6, 2129.2], [682.8, 2141.9]],   // (way 199631414)
    [[-858.4, -830.1], [-867.7, -822.5], [-896.3, -786.7], [-934.8, -723.4], [-925.3, -731.3], [-917.6, -723.1], [-917.8, -711.1], [-912.4, -733], [-875.1, -797.4], [-892.7, -753.4], [-881, -751.5], [-881.8, -730.9], [-854, -675.8], [-845.9, -652.9], [-842.6, -624.6], [-845.3, -596.9], [-852.4, -574.7], [-884.8, -525.6], [-883.4, -520.8], [-879.7, -517.7], [-871.2, -522.3], [-848.3, -552.7], [-830.4, -561.5], [-798.4, -563.5], [-692.9, -557.6], [-629.9, -566], [-612.7, -561.1], [-607, -551.9], [-604.5, -526.1], [-603.4, -416.6]],   // (way 207275474)
    [[-893.6, 373], [-827.6, 368.4], [-783.2, 352.9], [-765.7, 351.3], [-759.2, 354.2], [-757, 362.6], [-761.3, 372], [-771.1, 376.9], [-846.9, 386.7], [-849.9, 380.7], [-861.1, 382.3], [-866.7, 416.5], [-872, 485.6], [-868.8, 503], [-859.7, 524.7], [-817.2, 613.1], [-805.8, 618], [-788.3, 621.5], [-770.8, 618.8]],   // (way 207279839)
    [[-688.5, 355.2], [-689, 346], [-705.2, 346.5], [-735.1, 350.3], [-739.2, 357.1], [-737.3, 371.7], [-727, 375.7], [-678.1, 373.6]],   // (way 207279868)
  ];
  // a tower's place: the map's own, or, where the game's wider road and its barrier reach it, moved straight out from the road to 1.5 m beyond the barrier
  function towerAt([x, z]) {
    const n = vrNear(x, z); if (n.i < 0 || n.dd >= 1.5) return [x, z, 0];
    const sd = n.lat >= 0 ? 1 : -1, m = (sd > 0 ? T.br[n.i] : T.bl[n.i]) + 1.5 - Math.abs(n.lat);
    return [x + T.nx[n.i] * sd * m, z + T.nz[n.i] * sd * m, m];
  }
  const PARK_GAP = 8, PARK_OFF = 1.9;   // (m: the level plots' grid; how far beyond the barrier the asphalt begins: at the outer edge of the road's own verge strip)
  // how far a point lies beyond the line PARK_OFF outside the barrier of the road it is nearest to (negative: on the verge or the road, where no asphalt of a car park is laid)
  function beyondBar(x, z) {
    const n = vrNear(x, z); if (n.i < 0) return 50;
    return Math.abs(n.lat) - (n.lat >= 0 ? T.br[n.i] : T.bl[n.i]) - PARK_OFF;
  }

  // a place beside the road at s metres from the start line, o metres beyond the barrier on the side sd (+1 the right): [x, z, heading, sd, i]
  function atS(s, sd, o) {
    const i = T.idx(T.startS + s), bar = sd > 0 ? T.br[i] : T.bl[i], d = sd * (bar + o);
    return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i], sd, i];
  }

  // ---- the rock (P18, 1. 1. 2027): pale limestone in beds, split by upright joints, pitted and streaked, instead of smooth faceted boulders. Drawn by eye after photographs of the mountain
  // road (Wikimedia Commons; only looked at, nothing of them is in the game). The map's cliffs, the crags on the steep ground (L.crag) and the blocks at the foot of the cuts
  // share one material: a seamless picture of SKM metres of rock times the corners' own tone. Everything lies in SK, its own chunks, made in L.pre and handed over at the end of L.extra
  const SKM = 5.2, CRAG_R = 2.3;   // m: the picture's side; from this half-length on a block is an outcrop in beds
  let SK = null, OUT = [], OLD = null;   // (the chunks, the places of the outcrops and the corners of the shared builder's shapes while the world is being built)
  const noiseGrid = (seed, nx, ny) => { const r = rng(seed), L = new Float32Array(nx * ny); for (let k = 0; k < L.length; k++) L[k] = r();   // (a soft noise that runs on over the picture's edges)
    return (u, v) => { const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy), i0 = ((i % nx) + nx) % nx, i1 = (i0 + 1) % nx, j0 = ((j % ny) + ny) % ny, j1 = (j0 + 1) % ny;
      return (L[j0 * nx + i0] * (1 - a) + L[j0 * nx + i1] * a) * (1 - b) + (L[j1 * nx + i0] * (1 - a) + L[j1 * nx + i1] * a) * b; }; };
  const picture = (D, w, h) => { const t = new THREE.DataTexture(D, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = LOD.tier ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; t.anisotropy = LOD.tier ? 4 : 1; t.needsUpdate = true; return t; };
  function limestone() {   // the height of the rock first (beds, joints, pits, runnels), then its light from above left, its dark hollows and its stains
    const S = LOD.tier === 0 ? 256 : 512, H = new Float32Array(S * S), R = new Float32Array(S * S), D = new Uint8Array(S * S * 4);
    const cells = (seed, nx, ny) => { const r = rng(seed), L = new Float32Array(nx * ny * 3); for (let k = 0; k < L.length; k++) L[k] = r();   // (o: the nearest block's own number, how far its edge is)
      return (u, v, o) => { const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
        for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const a = (((j + q) % ny + ny) % ny * nx + ((i + p) % nx + nx) % nx) * 3, dx = Math.abs(i + p + 0.1 + 0.8 * L[a] - x), dy = Math.abs(j + q + 0.2 + 0.6 * L[a + 1] - y), d = Math.max(dx, dy) + 0.35 * Math.min(dx, dy); if (d < d1) { d2 = d1; d1 = d; id = L[a + 2]; } else if (d < d2) d2 = d; }
        o[0] = id; o[1] = d2 - d1; }; };
    const wide = noiseGrid(8101, 3, 3), mid = noiseGrid(8102, 9, 8), lump = noiseGrid(8109, 15, 19), knob = noiseGrid(8110, 37, 43), run = noiseGrid(8103, 31, 4), fine = noiseGrid(8104, 73, 73), grit = noiseGrid(8105, 151, 151), slab = cells(8106, 3, 6), chip = cells(8107, 9, 15), a = [0, 0], b = [0, 0];
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) {
      const u = (i + 0.5) / S, v = (j + 0.5) / S, m = mid(u, v) - 0.5, f = fine(u, v) - 0.5, l = lump(u + m * 0.04, v) - 0.5, t = knob(u + l * 0.02, v + m * 0.03) - 0.5; slab(u + m * 0.07 + l * 0.02, v + m * 0.06 - l * 0.018, a); chip(u - m * 0.06 + t * 0.012, v + l * 0.04, b);
      const crack = sst(0.13, 0, a[1]) * sst(0.3, 0.55, wide(v, u) + m * 0.6), split = sst(0.16, 0, b[1]) * sst(0.56, 0.72, mid(v, u) + t * 0.5), hole = sst(-0.24, -0.4, t + f * 0.35) * sst(0.45, 0.65, lump(v, u));
      H[n] = (a[0] - 0.5) * 0.7 + m * 1.1 + (b[0] - 0.5) * 0.36 - Math.abs(l) * 1.5 - Math.abs(t) * 0.75 + (run(u + m * 0.05, v) - 0.5) * 0.55 + f * 0.34 + (grit(u, v) - 0.5) * 0.18 - crack * 0.9 - split * 0.42 - hole * 0.5; R[n] = Math.max(crack, split * 0.6, hole * 0.7);
    }
    const at = (i, j) => H[((j + S) % S) * S + (i + S) % S], e = S / 256, w = 4 * e;
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) {
      const u = (i + 0.5) / S, v = (j + 0.5) / S, h = H[n], lit = (at(i, j - 1) - at(i, j + 1)) * 0.62 + (at(i + 1, j) - at(i - 1, j)) * 0.42, low = (at(i - w, j) + at(i + w, j) + at(i, j - w) + at(i, j + w)) / 4 - h;   // (v grows upwards: bright where the rock turns to the sky)
      const stain = sst(0.52, 0.74, run(u + 0.21, v * 0.5 + 0.3) * 0.5 + wide(u, v) * 0.5), rust = sst(0.5, 0.78, wide(u + 0.4, v + 0.6) * 0.6 + mid(v, u) * 0.4);
      const k = clamp(0.9 + lit * e * 0.6 - Math.max(-0.12, low) * 0.5 - R[n] * 0.26 + (grit(v, u) - 0.5) * 0.06, 0.24, 1.12) * (1 - stain * 0.17);
      D[n * 4] = clamp(k * (1 + rust * 0.02), 0, 1) * 255; D[n * 4 + 1] = clamp(k * (1 - rust * 0.03), 0, 1) * 255; D[n * 4 + 2] = clamp(k * (1 - rust * 0.085 + stain * 0.02), 0, 1) * 255; D[n * 4 + 3] = 255;
    }
    return picture(D, S, S);
  }
  // one face of rock: the picture laid along the face and up it, on a flat top by the compass; the normals lean a little to the sky, so a face in its own shade keeps its relief
  function rockFace(g, a, b, c, e, inn, ca, cb, cc, cd) {   // (e null: a triangle)
    const d = e || c, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    let nx = uy * wz - uz * wy + wy * vz - wz * vy, ny = uz * wx - ux * wz + wz * vx - wx * vz, nz = ux * wy - uy * wx + wx * vy - wy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nx * (a[0] - inn[0]) + ny * (a[1] - inn[1]) + nz * (a[2] - inn[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const hl = Math.hypot(nx, nz), flat = hl < 0.45, hx = flat ? 1 : -nz / hl, hz = flat ? 0 : nx / hl, uv = (p) => flat ? [p[0] / SKM, p[2] / SKM] : [(p[0] * hx + p[2] * hz) / SKM, p[1] / SKM];
    const q = Math.hypot(nx, ny + 0.45, nz) || 1, N = [nx / q, (ny + 0.45) / q, nz / q];
    if (e) g.quadON(a, b, c, d, N, N, N, N, inn, ca, cb, cc, cd, [uv(a), uv(b), uv(c), uv(d)]); else g.triON(a, b, c, N, N, N, inn, ca, cb, cc, uv(a), uv(b), uv(c));
  }
  const ROCK = [[0.84, 0.785, 0.705], [0.87, 0.805, 0.715], [0.8, 0.755, 0.69], [0.85, 0.78, 0.685]];   // cream, beige, pale grey, a little pink
  const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // an outcrop along a row of points V: { x, z, nx, nz (down the slope), h (how high it stands over its foot) }. Blocks of two or three points between upright joints, each with its own step out
  // and height; 2 or 3 beds, each set back behind a dark joint; the top runs back into the slope (on flat ground it leans down behind)
  function ledge(V, col, r_, wide) {
    const G = (x, z) => caGround(x, z), low = LOD.tier === 0, P = []; let left = 3, off = 0, hk = 1, tone = 1;
    for (let k = 0; k < V.length; k++) {
      const v = V[k], end = k === 0 || k === V.length - 1, q = [r_(), r_(), r_(), r_()];
      if (left <= 0 && !end) { if (P.length) P.push(make(v, V[k - 1], 0.5, off - 0.35 - 0.4 * q[3], hk * 0.86, 0.62, q)); left = 2 + Math.floor(q[0] * 2.4); off = (q[1] - 0.5) * 0.9; hk = 0.78 + 0.44 * q[2]; tone = 0.9 + 0.2 * q[3]; }
      left--; P.push(make(v, v, 0, end ? off * 0.3 : off + (q[3] - 0.5) * 0.25, end ? 0.05 : hk * (0.94 + 0.12 * q[0]), tone * (0.96 + 0.08 * q[1]), q));
    }
    function make(v, w, t, o, k, tn, q) {   // a column of points up the rock between v and w
      const x = v.x + (w.x - v.x) * t, z = v.z + (w.z - v.z) * t, nx = v.nx, nz = v.nz, h = (v.h + (w.h - v.h) * t) * k, nb = h < 1.5 || low ? 2 : 3, fx = x + nx * o, fz = z + nz * o, f = G(fx, fz), C = [[fx + nx * 0.3, f - 0.7, fz + nz * 0.3, 0.72]]; let y = f, d = o;
      for (let b = 0; b < nb; b++) {
        const bh = h * (b === 0 ? 0.46 : (nb === 2 ? 0.54 : 0.27)) * (0.88 + 0.24 * q[(b + 1) % 4]), lean = bh * (0.08 + 0.16 * q[(b + 2) % 4]), step = Math.min(0.55, h * 0.16) * (0.35 + q[b]);
        C.push([x + nx * (d - lean), y + bh, z + nz * (d - lean), 1.04]); y += bh; d -= lean + step;
        if (b < nb - 1) C.push([x + nx * d, y - 0.04, z + nz * d, 0.66]);
      }
      const back = clamp(h / 0.55, 1.2, wide || 4.5), bx = x + nx * (d - back), bz = z + nz * (d - back); C.push([bx, Math.min(G(bx, bz) - 0.25, y + 0.5), bz, 0.98]);
      while (C.length < 7) C.splice(C.length - 2, 0, C[C.length - 2].slice());   // (every column has as many points, so two of them join whatever their beds)
      return { C, tn, nx, nz, x, z, f };
    }
    for (let k = 1; k < P.length; k++) {
      const a = P[k - 1], b = P[k], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, g = SK.get(mx, mz), inn = [mx - a.nx * 3.2, Math.min(a.f, b.f) - 2.5, mz - a.nz * 3.2];
      for (let j = 1; j < 7; j++) {
        const p = a.C[j - 1], q = b.C[j - 1], r = b.C[j], s = a.C[j]; if (Math.abs(p[1] - s[1]) + Math.abs(q[1] - r[1]) + Math.hypot(p[0] - s[0], p[2] - s[2]) + Math.hypot(q[0] - r[0], q[2] - r[2]) < 0.02) continue;
        rockFace(g, p, q, r, s, inn, shade(col, a.tn * p[3]), shade(col, b.tn * q[3]), shade(col, b.tn * r[3]), shade(col, a.tn * s[3]));
      }
    }
  }
  // a single block: six or seven sides, squarer than round, its edges broken and its top uneven (cy, ry as the shared boulder's: the foot 0.4 ry under cy, the top 0.6 ry over it)
  function block(cx, cy, cz, rx, ry, rz, rot, col, R) {
    const g = SK.get(cx, cz), n = LOD.tier === 0 ? 5 : 7, c = Math.cos(rot), s = Math.sin(rot), yb = cy - 0.4 * ry, yt = cy + 0.6 * ry, inn = [cx, yb + (yt - yb) * 0.35, cz];
    const ring = (y, f, j) => { const o = []; for (let k = 0; k < n; k++) { const a = (k + (R() - 0.5) * 0.8) / n * TAU, m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), kk = f * (0.84 + 0.3 * R()) / Math.pow(m, 0.8), lx = Math.cos(a) * rx * kk, lz = Math.sin(a) * rz * kk; o.push([cx + lx * c - lz * s, y + (R() - 0.5) * j * ry, cz + lx * s + lz * c]); } return o; };
    const B = ring(yb, 0.9, 0), M = ring(yb + (yt - yb) * 0.66, 0.9, 0.36), U = ring(yt, 0.58, 0.24), t = [cx + (R() - 0.5) * rx * 0.5, yt + 0.06 * ry, cz + (R() - 0.5) * rz * 0.5], lo = shade(col, 0.68), me = shade(col, 0.99), up = shade(col, 1.06);
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; rockFace(g, B[k], B[j], M[j], M[k], inn, lo, lo, me, me); rockFace(g, M[k], M[j], U[j], U[k], inn, me, me, up, up); rockFace(g, U[k], U[j], t, null, inn, up, up, up); }
  }
  // the shared builder's crags and blocks in this rock. The numbers it would have drawn are drawn first, so everything set after them stays where it was; a block it leaves out (g is not on the ground's list) is not drawn.
  // Its own shape goes on the list of cells taken (OLD: brezSkal in js/world-zivali.js), so the herds stay where they stood
  const drawn = (g, cx, cy, cz, rx, ry, rz, rot, col, r_, jag) => { const q = []; for (let k = 0; k < 63; k++) q.push(r_()); let i = 0; const R = () => q[i++ % 63]; if (g.tla) API.rock(OLD, cx, cy, cz, rx, ry, rz, rot, col, R, jag); i = 0; return R; };
  function small(g, cx, cy, cz, rx, ry, rz, rot, col, r_, jag) { const R = drawn(g, cx, cy, cz, rx, ry, rz, rot, col, r_, jag); if (g.tla) block(cx, cy, cz, rx, ry, rz, rot, shade(ROCK[Math.floor(hsh(cx, cz) * 4) % 4], 0.92 + 0.16 * hsh(cz, cx)), R); }
  function crag(g, cx, cy, cz, rx, ry, rz, rot, col, r_, jag) {
    const R = drawn(g, cx, cy, cz, rx, ry, rz, rot, col, r_, jag), tone = shade(ROCK[Math.floor(hsh(cx, cz) * 4) % 4], 0.95 + 0.1 * hsh(cz, cx)); if (!g.tla) return;
    if (OUT.some(o => Math.hypot(o[0] - cx, o[1] - cz) < o[2] + rx * 0.5)) { const q = 0.5 + 0.9 * R(), y = Math.min(caGround(cx + q, cz), caGround(cx - q, cz), caGround(cx, cz + q), caGround(cx, cz - q)); block(cx, y + q * 0.35, cz, q * 1.25, q * 1.15, q, rot, tone, R); return; }   // (beside an outcrop: a block broken off it)
    const e = 3.5, gx = (caGround(cx + e, cz) - caGround(cx - e, cz)) / (2 * e), gz = (caGround(cx, cz + e) - caGround(cx, cz - e)) / (2 * e), sl = Math.hypot(gx, gz), nx = sl > 0.15 ? -gx / sl : Math.cos(rot), nz = sl > 0.15 ? -gz / sl : Math.sin(rot);
    const L = Math.min(rx, 6.5) * 0.95, m = Math.max(4, Math.round(2 * L / (LOD.tier === 0 ? 2.1 : 1.35))), H = clamp(0.5 * ry + sl * 1.1, 0.9, 3.4), V = [];
    for (let k = 0; k <= m; k++) { const s = (k / m * 2 - 1), b = -0.22 * L * s * s, a = s * 0.3; V.push({ x: cx - nz * s * L + nx * b, z: cz + nx * s * L + nz * b, nx: nx * Math.cos(a) - nz * Math.sin(a), nz: nz * Math.cos(a) + nx * Math.sin(a), h: H * (1 - 0.55 * Math.pow(Math.abs(s), 2.4)) * (0.85 + 0.3 * R()) }); }
    OUT.push([cx, cz, L]); ledge(V, tone, R, Math.min(4.2, rz * 1.15));
  }
  LOOK.crag = (rx) => rx >= CRAG_R ? crag : small;

  /* ---- the loose stones of the gravel: the shared builder's boulders and low stones stay where they are, as many and as big, but each is a block of the same limestone, broken
     flat, with its splinters round it, instead of a smooth near-white gem (a third of its triangles). Three shapes of each, a chunk of the ground has one of them ---- */
  const STONE = 0.72;   // (the instance colours are the shared builder's: L.rockCols times 1.4 to 1.85)
  function stone(g, R, x, z, rx, ry, rz, n, t) {   // n corners on the ground, a top broken aslant, one corner knocked off; no underside
    const lo = [], hi = [], a0 = R() * TAU, tx = (R() - 0.5) * 0.7, tz = (R() - 0.5) * 0.7, cut = Math.floor(R() * n), inn = [x, ry * 0.15, z];
    for (let k = 0; k < n; k++) {
      const a = a0 + (k + 0.6 * (R() - 0.5)) / n * TAU, c = Math.cos(a), s = Math.sin(a), q = 0.86 + R() * 0.28, w = q * (0.66 + R() * 0.28);
      lo.push([x + c * rx * q, -0.2 * ry - 0.04, z + s * rz * q]); hi.push([x + c * rx * w, ry * (0.84 + c * tx + s * tz) * (k === cut ? 0.55 : 1), z + s * rz * w]);
    }
    const foot = shade([t, t, t], 0.58), up = shade([t, t, t], 1.08);
    for (let k = 0; k < n; k++) { const e = (k + 1) % n, c = shade([t, t, t], 0.84 + R() * 0.22); rockFace(g, lo[k], lo[e], hi[e], hi[k], inn, foot, foot, c, c); }
    for (let k = 1; k + 1 < n; k++) rockFace(g, hi[0], hi[k], hi[k + 1], null, inn, up, up, up);
  }
  function chip(g, R, x, z, r, t) {   // a splinter: three faces up to a crooked tip
    const a = R() * TAU, P = [0, 1, 2].map(k => { const q = a + (k + 0.5 * (R() - 0.5)) / 3 * TAU, w = r * (0.8 + R() * 0.55); return [x + Math.cos(q) * w, -0.03, z + Math.sin(q) * w]; });
    const o = [x + (R() - 0.5) * r * 0.9, r * (0.6 + R() * 0.6), z + (R() - 0.5) * r * 0.9], foot = shade([t, t, t], 0.68);
    for (let k = 0; k < 3; k++) { const c = shade([t, t, t], 0.88 + R() * 0.26); rockFace(g, P[k], P[(k + 1) % 3], o, null, [x, -0.02, z], foot, foot, c); }
  }
  function stoneGeo(kind, v) {   // kind 2: a boulder ~1.2 m across with splinters at its foot; kind 3: a handful of stones
    const g = new GB(true), R = rng(7210 + 31 * kind + v), t = STONE;
    if (kind === 2) { stone(g, R, 0, 0, 0.58, 0.74, 0.47, 6, t); for (let k = 0; k < 4; k++) { const a = (k + 0.7 * R()) / 4 * TAU, d = 0.66 + R() * 0.1; chip(g, R, Math.cos(a) * d, Math.sin(a) * d * 0.86, 0.07 + R() * 0.07, t); } }
    else {
      for (let k = 0; k < 2; k++) { const a = (k * 0.5 + 0.2 * R()) * TAU, d = 0.16 + R() * 0.14; stone(g, R, Math.cos(a) * d, Math.sin(a) * d, 0.15 + R() * 0.07, 0.13 + R() * 0.09, 0.11 + R() * 0.05, 4, t); }
      for (let k = 0; k < 6; k++) { const a = (k + 0.8 * R()) / 6 * TAU, d = 0.32 + R() * 0.24; chip(g, R, Math.cos(a) * d, Math.sin(a) * d, 0.045 + R() * 0.06, t * (0.94 + 0.12 * R())); }
    }
    return g.geometry();
  }
  function looseStones(root, mat, st) {
    const same = (a, b) => { const p = a.attributes.position, q = b.attributes.position; if (p.count !== q.count) return false; for (let k = 0; k < 36; k++) if (p.array[k] !== q.array[k]) return false; return true; };
    for (const kind of [2, 3]) {
      const old = [API.btPlantGeo(kind), API.btPlantGeo(kind, true)], own = [0, 1, 2].map(v => stoneGeo(kind, v)); let n = 0;
      for (const m of root.children) {
        if (!m.isInstancedMesh || !old.some(o => same(m.geometry, o))) continue;
        const u = own[n++ % 3], g = new THREE.BufferGeometry(); for (const a in u.attributes) g.setAttribute(a, u.attributes[a]); if (u.index) g.setIndex(u.index);
        g.boundingSphere = m.geometry.boundingSphere.clone(); m.geometry = g; m.material = mat; st[kind === 2 ? 'boulders' : 'stones'] += m.count;
      }
    }
  }

  /* ---- the ground's picture: broken limestone, angular, from 3 to 40 cm across on its own fines, as the photographs show the slopes and the road's edge, in the place of the shared grit with
     its round pebbles. The same three channels as World.api.pkTex (r how light, of the same mean; g how high: pkGroundMat lights each stone's side to the sun; b no glints), 10 m a side ---- */
  function gravel(mean) {
    const S = LOD.tier === 0 ? 512 : 1024, M = S / 10, A = new Float32Array(S * S), H = new Float32Array(S * S), R = rng(8131), D = new Uint8Array(S * S * 4), big = noiseGrid(8132, 5, 5), mid = noiseGrid(8133, 41, 41), rim = 0.016 * M;
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) { const u = (i + 0.5) / S, v = (j + 0.5) / S, m = mid(u, v) - 0.5, r = R() - 0.5; A[n] = 0.84 + 0.07 * (big(u, v) - 0.5) + 0.09 * m + 0.1 * r; H[n] = 0.1 + 0.1 * m + 0.07 * r; }
    for (const [num, a, b] of [[5600, 0.015, 0.032], [1700, 0.032, 0.065], [300, 0.065, 0.12], [30, 0.12, 0.19]]) for (let k = 0; k < num; k++) {   // (how many, from and to what half-length in m; the small ones first)
      const u = R(), v = R(), r = lerp(a, b, R() ** 1.7), t = R() * TAU, ca = Math.cos(t), sa = Math.sin(t), fl = 0.58 + 0.36 * R(), n = 5 + Math.floor(R() * 3), E = [], soft = Math.min(1, 0.05 / r), tone = 0.92 + 0.32 * soft * (R() - 0.5), h = (0.15 + 1.7 * r) * (0.75 + 0.5 * R()), lx = (R() - 0.5) * 0.5, ly = (R() - 0.5) * 0.5;
      for (let e = 0; e < n; e++) { const q = (e + 0.6 * R()) / n * TAU; E.push(Math.cos(q), Math.sin(q), 0.7 + 0.3 * R()); }
      if (R() > 0.3 + 1.4 * sst(0.3, 0.75, big(v + 0.4, u))) continue;   // (they lie in drifts)
      const q = r * M, cx = u * S, cy = v * S, w = Math.ceil(q * 1.2 + rim);
      for (let y = Math.floor(cy) - w; y <= cy + w; y++) for (let x = Math.floor(cx) - w; x <= cx + w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, p = (dx * ca + dy * sa) / q, s = (dy * ca - dx * sa) / (q * fl); let d = 9; for (let e = 0; e < E.length; e += 3) d = Math.min(d, E[e + 2] - p * E[e] - s * E[e + 1]);
        const f = d * q * fl; if (f < -rim) continue;
        const o = ((y + S) % S) * S + (x + S) % S; if (f < 0) { A[o] *= 1 - 0.2 * soft * (1 + f / rim); continue; }   // (the earth in its shade at the foot; soft: the largest stones hardly stand out, pkGroundMat's second copy of the picture shows them 1 to 2 m across)
        A[o] = lerp(A[o], tone, Math.min(1, 0.4 + f)); H[o] = 0.12 + h * Math.min(1, 0.35 + d * 2.2) * (1 + p * lx + s * ly);
      }
    }
    let q = 0; for (const a of A) q += a; const c = mean * A.length / q;
    for (let n = 0; n < A.length; n++) { D[n * 4] = clamp(A[n] * c, 0, 1) * 255; D[n * 4 + 1] = clamp(H[n], 0, 1) * 255; D[n * 4 + 3] = 255; }
    return picture(D, S, S);
  }
  const SUN_L = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();';
  function ground(root, out) {   // the terrain's and the verge's own materials of this world take that picture; the verge, till now flat grit, the same light on the stones as the terrain beyond the barrier
    const old = API.vrGritTex(), mean = API.pkMean(), t = gravel(mean), lo = LOD.tier === 0; out.ownTex.push(t); for (const m of out.ground.children) if (m.material.map) m.material.map = t;
    for (const { material: m } of root.children) if (m && m.map === old) {
      m.map = t; m.customProgramCacheKey = () => 'hafitVerge' + (lo ? 'n' : ''); m.needsUpdate = true;
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', ['float hgE = 0.0; vec4 hgT = texture2D( map, vUv );',
        'diffuseColor.rgb *= hgT.r * mix( 1.0, texture2D( map, vUv * 0.173 + vec2( 0.31, 0.57 ) ).r / ' + mean.toFixed(3) + ', 0.55 );',
        lo ? '#if 0' : '#if NUM_DIR_LIGHTS > 0', 'vec3 hgL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 hgO = vec2( hgL.x, -hgL.z ); float hgN = length( hgO );',
        'hgE = ( hgT.g - texture2D( map, vUv + hgO / max( hgN, 1e-3 ) * 0.008 ).g ) * 1.6 * min( hgN / max( hgL.y, 0.2 ), 2.5 );', '#endif'].join('\n')).replace(SUN_L, SUN_L.replace(';', ' * clamp( 1.0 + hgE, 0.4, 1.7 );')); };
    }
    return t;
  }
  /* ---- what is laid flat on the ground (the car parks, the side road, the median and its lines): the road's own asphalt, bleached by the sun, in places cracked and sealed again, under a film of
     dust, and the ground's own sand and stones blown over it from its edges. uv: [how much sand lies there, how light the asphalt is]; the corners' colour is the ground's own there. Below 0
     the first number means clean asphalt without cracks, the second one the median's concrete or paint, in the corners' own colour ---- */
  function dust() {   // 12 m a side: r where the sand drifts to, g the asphalt's lighter and darker patches, b the fine grain, a the sealed cracks
    const S = 256, D = new Uint8Array(S * S * 4), C = new Float32Array(S * S).fill(1), R = rng(8141), g = [4, 11, 31, 97, 3, 7].map((n, k) => noiseGrid(8142 + k, n, n)), at = (x, y) => ((Math.floor(y) % S + S) % S) * S + (Math.floor(x) % S + S) % S;
    const run = (x, y, a, n, sub) => { let b = a; for (let k = 0; k < n; k++) { b += (a - b) * 0.2 + (R() - 0.5) * 0.7; x += Math.cos(b); y += Math.sin(b); C[at(x, y)] = Math.min(C[at(x, y)], 0.62); for (const o of [at(x + 1, y), at(x, y + 1)]) C[o] = Math.min(C[o], 0.84); if (sub && R() < 0.012) run(x, y, a + (R() < 0.5 ? -1 : 1) * (0.9 + R() * 0.7), 15 + R() * 35, false); } };
    for (let q = 0; q < 4; q++) run(((q >> 1) + R() * 0.6) * S / 2, ((q & 1) + R() * 0.6) * S / 2, (q === 1 || q === 2 ? 1.57 : 0) + (R() - 0.5) * 0.6, 70 + R() * 90, true);
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) {
      const u = (i + 0.5) / S, v = (j + 0.5) / S, f = g[3](u, v) - 0.5;
      D[n * 4] = clamp(0.5 + (g[0](u, v) * 0.5 + g[1](u, v) * 0.3 + g[2](u, v) * 0.2 - 0.5) * 2.1 + f * 0.25, 0, 1) * 255; D[n * 4 + 1] = clamp(0.84 + 0.15 * (g[4](u, v) - 0.5) + 0.13 * (g[5](v, u) - 0.5), 0, 1) * 255;
      D[n * 4 + 2] = clamp(0.5 + f * 0.8 + (R() - 0.5) * 0.5, 0, 1) * 255; D[n * 4 + 3] = C[n] * 255;
    }
    return picture(D, S, S);
  }
  function flatLook(m, tg, tn) {   // (m.map is the road's own asphalt: the rain and the road's shared look take it for road)
    const mean = API.pkMean().toFixed(3), lo = LOD.tier === 0;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.hfG = { value: tg }; sh.uniforms.hfN = { value: tn };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 hfP; varying vec2 hfU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nhfP = position.xz; hfU = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 hfP; varying vec2 hfU; uniform sampler2D hfG; uniform sampler2D hfN;').replace('#include <color_fragment>', '').replace('#include <map_fragment>', [
        'vec2 hfq = vec2( hfP.x, - hfP.y ) * 0.1; vec4 hfg = texture2D( hfG, hfq ), hfn = texture2D( hfN, hfP / 12.0 ), hfw = texture2D( hfN, hfP.yx / 53.0 + 0.37 ); float hfE = 0.0;',   // (hfw: the same picture much larger, so that nothing seems to repeat)
        'float hfk = smoothstep( 0.42, 0.6, hfU.x + ( hfn.r - 0.5 ) * 0.7 + ( hfw.r - 0.5 ) * 0.3 );',
        'vec3 hfs = vColor * hfg.r * mix( 1.0, texture2D( hfG, hfq * 0.173 + vec2( 0.31, 0.57 ) ).r / ' + mean + ', 0.55 );',   // (as pkGroundMat draws the ground)
        'vec3 hfa = mapTexelToLinear( texture2D( map, hfP * 0.125 ) ).rgb * hfU.y * hfn.g * mix( vec3( 1.19 ), vec3( 1.23, 1.19, 1.12 ), step( 0.0, hfU.x ) ) * ( 1.0 - ( 1.0 - hfn.a ) * step( 0.0, hfU.x ) * smoothstep( 0.8, 0.86, hfw.g ) );',
        'hfa = mix( hfa, vColor * ' + mean + ', step( 0.0, hfU.x ) * ( 0.16 + 0.8 * hfU.x ) * smoothstep( 0.1, 0.9, hfn.b * 0.4 + hfw.r * 0.6 ) );',
        'diffuseColor.rgb = hfU.y < 0.0 ? diffuseColor.rgb * vColor * ( 0.86 + 0.28 * hfn.b ) * ( 0.6 + 0.5 * hfn.g ) : mix( diffuseColor.rgb * hfa, hfs, hfk );',   // (the rain darkens the material's colour: the asphalt's alone, for the ground beside it stays as it is)
        lo ? '#if 0' : '#if NUM_DIR_LIGHTS > 0', 'if ( hfU.y > 0.0 ) { vec3 hfL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 hfO = vec2( hfL.x, - hfL.z ); float hfl = length( hfO );',
        'hfE = ( hfg.g - texture2D( hfG, hfq + hfO / max( hfl, 1e-3 ) * 0.008 ).g ) * 1.6 * min( hfl / max( hfL.y, 0.2 ), 2.5 ) * hfk; }', '#endif'].join('\n')).replace(SUN_L, 'reflectedLight.directDiffuse *= clamp( 1.0 + hfE, 0.4, 1.7 );\n' + SUN_L);
    };
    m.customProgramCacheKey = () => 'hafitFlat' + (lo ? 'n' : '');
  }
  function paleMat(map, both) {   // (both: also the back of a face, in the same light: the dry plants' thin blades)
    // the rock and the concrete: on a face in the shade also the light that the bright ground round it throws back (without it their shaded side came out olive and far too dark)
    const m = new THREE.MeshLambertMaterial({ map, vertexColors: true }); if (both) { m.side = THREE.DoubleSide; m.shadowSide = THREE.BackSide; }
    m.onBeforeCompile = (sh) => {
      if (both) for (const k of ['vertexShader', 'fragmentShader']) sh[k] = '#undef DOUBLE_SIDED\n' + sh[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHaN;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvHaN = transformedNormal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHaN;').replace(SUN_L, SUN_L + '\n#if NUM_DIR_LIGHTS > 0\n{ vec3 haC = directionalLights[ 0 ].color; float haK = 0.6 * smoothstep( 0.45, -0.1, dot( normalize( vHaN ), directionalLights[ 0 ].direction ) ) * clamp( max( haC.r, max( haC.g, haC.b ) ) - 0.45, 0.0, 1.0 ); reflectedLight.indirectDiffuse *= 1.0 + haK * vec3( 1.16, 1.0, 0.82 ); }\n#endif');
    };
    m.customProgramCacheKey = () => 'hafitPale'; return m;
  }
  const lay = (C, root, mat, rob) => { C.addTo(root, mat, true, true); for (const m of root.children) if (m.material === mat) { m.userData.noAO = true; if (rob) m.userData.rob = true; } };   // (noAO: without the shared dark strips at the foot of upright faces, which lie a metre off on a frozen track)

  /* ---- the road's barrier: pale concrete along both edges of the whole road, without a gap, as the photographs of the mountain road show it. Its slope to the road, top and back stand
     round the steel rail of the shared builder, which is no longer seen; the barrier's line, the posts and the driving are untouched (js/data/ograje.js counts this barrier as concrete) ---- */
  const BET = [[-0.09, -0.35], [0.05, 0.33], [0.09, 0.82], [0.36, 0.82], [0.5, -0.6]], BET_V = [0, 0.241, 0.411, 0.505, 1], BET_L = 16;   // (m beyond the barrier's line, m over the road; the picture's share up to each edge; the picture's length, four elements)
  function beton() {   // the picture along the barrier (u) and round it from the foot at the road over the top (v): elements of 4 m, each of its own tone, their joints, runs of dust from the top, a dusty foot
    const W = LOD.tier === 0 ? 512 : 1024, S = W / 8, D = new Uint8Array(W * S * 4), q = W / 1024, big = noiseGrid(8121, 24, 3), mid = noiseGrid(8122, 90, 9), run = noiseGrid(8123, 210, 2), fine = noiseGrid(8124, 340, 41), T4 = [1, 0.955, 1.025, 0.98];
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < W; i++, n++) {
      const u = (i + 0.5) / W, v = (j + 0.5) / S, e = Math.floor(u * 4), x = (u * 4 - e) * 4, d = Math.min(x, 4 - x), up = v < 0.458 ? v / 0.411 : (1 - v) / 0.495;   // (x, d: m along the element, m to its joint; up: 0 at either foot, 1 at the top)
      let k = T4[e] * (0.95 + 0.1 * (big(u, v) - 0.5) + 0.09 * (mid(u, v) - 0.5) + 0.07 * (fine(u, v) - 0.5));
      k *= 1 - 0.15 * sst(0.56, 0.78, run(u, v)) * sst(0.1, 0.95, up) - 0.16 * sst(0.55, 0.1, up) * (0.55 + 0.9 * mid(u + 0.3, v)) - 0.1 * sst(0.3, 0.02, d) * big(v, u);
      const w = 0.022 / Math.max(q, 0.7); if (d < w) k *= 0.5; else if (d < w * 2.4) k *= 0.88;
      const dust = sst(0.6, 0.05, up); D[n * 4] = clamp(k, 0, 1) * 255; D[n * 4 + 1] = clamp(k * (1 - 0.035 * dust), 0, 1) * 255; D[n * 4 + 2] = clamp(k * (1 - 0.1 * dust), 0, 1) * 255; D[n * 4 + 3] = 255;
    }
    return picture(D, W, S);
  }
  function barrier(C, st) {
    const N = T.N - 1, col = [[0.78, 0.73, 0.65], [0.86, 0.825, 0.76], [0.87, 0.84, 0.785], [0.88, 0.855, 0.8], [0.68, 0.635, 0.565]];
    const up = (i, sd, k) => { const a = BET[k], b = BET[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = sd * (a[1] - b[1]) / l, y = (b[0] - a[0]) / l + 0.3, q = Math.hypot(o, y); return [T.nx[i] * o / q, y / q, T.nz[i] * o / q]; };   // (the normal of a face of the profile, leaning to the sky)
    for (const sd of [-1, 1]) {
      const bar = sd > 0 ? T.br : T.bl, at = (i, o) => { const d = sd * (bar[i] + o); return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d]; }; let i = 0, len = 0;
      while (i < N) {
        let e = Math.min(N, i + 2); const a = at(i, 0), m = at(i + 1, 0); let b = at(e, 0);
        if (e === i + 2 && Math.hypot((a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1]) > 0.035) { e = i + 1; b = m; }   // (an element of 4 m where the line is straight enough, in the bends 2 m)
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = C.get((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), u0 = len / BET_L, u1 = (len + l) / BET_L, t0 = 0.95 + 0.1 * nz2(a[0] / 23, a[1] / 23), t1 = 0.95 + 0.1 * nz2(b[0] / 23, b[1] / 23);
        const P = BET.map(([o, y]) => { const p = at(i, o); return [p[0], T.hy[i] + y, p[1]]; }), Q = BET.map(([o, y]) => { const p = at(e, o); return [p[0], T.hy[e] + y, p[1]]; }), c = at(i, 0.22), inn = [c[0], T.hy[i] + 0.1, c[1]];
        for (let k = 0; k < 4; k++) { const na = up(i, sd, k), nb = up(e, sd, k); g.quadON(P[k], Q[k], Q[k + 1], P[k + 1], na, nb, nb, na, inn, shade(col[k], t0), shade(col[k], t1), shade(col[k + 1], t1), shade(col[k + 1], t0), [[u0, BET_V[k]], [u1, BET_V[k]], [u1, BET_V[k + 1]], [u0, BET_V[k + 1]]]); }
        len += l; i = e; st.barrier++;
      }
    }
  }

  /* ---- the dry plants: tufts of golden grass and round grey-green shrubs, few and in small groups on the slopes beyond the barrier, as the photographs of the mountain road show them: the
     grass mostly on the upper road, the shrubs where the water runs down. They go into the barrier's meshes (no draw call of their own), each blade one triangle ---- */
  const PLAIN = [2 / 16, 0.455];   // (a place without a joint or dust in the concrete's picture)
  function blade(g, a, b, c, out, foot, tip) { const l = Math.hypot(out[0], 1, out[1]), n = [out[0] / l, 1 / l, out[1] / l]; g.triN(a, b, c, n, n, n, foot, foot, tip, PLAIN, PLAIN, PLAIN); }
  function tuft(g, R, x, y, z, r, tip) {   // dry grass: eight bundles of blades leaning out, five steeper ones inside
    for (let k = 0; k < 13; k++) {
      const inn = k > 7, a = (k + 0.8 * R()) / (inn ? 5 : 8) * TAU, l = r * (0.8 + 0.45 * R()), q = inn ? 0.15 + 0.35 * R() : 0.75 + 0.35 * R(), w = r * (0.07 + 0.05 * R()), b = r * (0.06 + 0.12 * R()), ca = Math.cos(a), sa = Math.sin(a), e = b + l * Math.sin(q), t = 0.84 + 0.3 * R();
      blade(g, [x + ca * b - sa * w, y, z + sa * b + ca * w], [x + ca * b + sa * w, y, z + sa * b - ca * w], [x + ca * e, y + l * Math.cos(q), z + sa * e], [ca * 0.3, sa * 0.3], shade(tip, 0.55 * t), shade(tip, (inn ? 1.08 : 0.96) * t));
    }
  }
  function shrub(g, R, x, y, z, r, h, c) {   // a round dry shrub: stems from the foot out to a half ball, every other one a fork, wide at its end
    for (let k = 0; k < 28; k++) {
      const a = (k * 0.618 + 0.1 * R()) * TAU, e = Math.asin(((k + 0.5) / 28) ** 0.85), ce = Math.cos(e), se = Math.sin(e), ca = Math.cos(a), sa = Math.sin(a), f = 0.8 + 0.3 * R(), i = 0.12 + 0.3 * R(), fork = k % 2, w = r * (0.1 + 0.08 * R()), v = (R() - 0.5) * h * 0.3;
      const at = (q, u, o) => [x + (ca * ce * q * r) - sa * u, y + 0.03 + se * q * h + o, z + (sa * ce * q * r) + ca * u], t = (0.8 + 0.35 * R()) * (0.78 + 0.3 * se), foot = shade(c, 0.5 * t), tip = shade(c, t), n = [ca * ce * 0.7, sa * ce * 0.7];
      if (fork) { const l = Math.hypot(n[0], 1, n[1]), N = [n[0] / l, 1 / l, n[1] / l]; g.triN(at(i, 0, 0), at(f, w, v), at(f * 0.95, -w, -v), N, N, N, foot, tip, tip, PLAIN, PLAIN, PLAIN); } else blade(g, at(i, w * 0.8, 0), at(i, -w * 0.8, 0), at(f * 1.05, 0, 0), n, foot, tip);
    }
  }
  function dryPlants(C, clear, vergeAt, dens, st) {
    const R = rng(LOOK.seed + 127), G = caGround; let lo = 1e9; for (let i = 0; i < T.N; i += 20) lo = Math.min(lo, T.hy[i]);
    for (let i = 8; i < T.N - 8; i += 6) for (const sd of [-1, 1]) {   // (a group every 12 m of each side at most)
      const bar = sd > 0 ? T.br : T.bl, o0 = 1.8 + 32 * R() ** 1.7, num = 2 + Math.floor(R() * R() * 7), luck = R(), W = rng(7919 + i * 2 + (sd > 0 ? 1 : 0)), x0 = T.px[i] + T.nx[i] * sd * (bar[i] + o0), z0 = T.pz[i] + T.nz[i] * sd * (bar[i] + o0);
      const y0 = G(x0, z0), hi = sst(90, 260, y0 - lo), hol = clamp((G(x0 + 9, z0) + G(x0 - 9, z0) + G(x0, z0 + 9) + G(x0, z0 - 9) - 4 * y0) * 0.3, -0.25, 0.4);   // (hi: 1 on the upper road; hol: a hollow)
      if (luck > dens * (0.5 + hol + 0.35 * (nz2(x0 / 60, z0 / 60 + 11) - 0.5))) continue;
      for (let k = 0; k < num; k++) {
        const a = W() * TAU, d = k ? 0.7 + 3.6 * W() : 0, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, grass = W() < 0.3 + 0.5 * hi - 0.5 * hol + (k ? 0.15 : 0), q = W(), t = 0.88 + 0.24 * W();
        if (!clear(x, z) || caSlope(x, z) > 0.95) continue;
        const n = vrNear(x, z), v = n.i >= 0 && n.dd < 2.2 && k === 0 ? vergeAt(i, sd, bar[i] + o0) : -9, y = (v > -8 ? T.hy[i] + v : G(x, z)) - 0.04, g = C.get(x, z);   // (vergeAt: -8 or less where there is no verge)
        if (grass) { tuft(g, W, x, y, z, 0.42 + 0.34 * q, [lerp(0.72, 0.84, q) * t, lerp(0.56, 0.7, q) * t, lerp(0.33, 0.5, q) * t]); st.tufts++; }
        else { const r = 0.45 + 0.55 * q * q; shrub(g, W, x, y, z, r, r * (0.72 + 0.25 * W()), [lerp(0.47, 0.56, q) * t, lerp(0.465, 0.49, q) * t, lerp(0.315, 0.35, q) * t]); st.shrubs++; }
      }
    }
  }

  /* ---- before the terrain: the forest and the snow of the land cover (there is none: noise in the data) left to the shrubs and the rock, the
     shared builder's huts taken over (the flat-roofed houses: L.extra). No viewpoint of the game's own (till 24. 12. 2026 a parapet and a shade
     stood at 3750 m, where the map has none: OpenStreetMap's tourism=viewpoint is by the lower car park, ~895 m, and beyond the finish) ---- */
  LOOK.pre = function ({ P, exclPush, blds }) {
    SK = new Chunks(420, true); OUT = []; OLD = new GB();
    HOUSES = blds.splice(0, blds.length);
    const lc = P.lc; LC0 = Uint8Array.from(lc);
    for (let k = 0; k < lc.length; k++) { if (lc[k] === 1) lc[k] = 2; else if (lc[k] === 6) lc[k] = 4; }
    // the car parks: level plots on a grid inside the map's outline, each at the height of the road across from it (the plot climbs with the road)
    for (const K of PARKS) {
      const xs = K.o.map(v => v[0]), zs = K.o.map(v => v[1]);
      for (let px = Math.min(...xs) + PARK_GAP / 2; px < Math.max(...xs); px += PARK_GAP) for (let pz = Math.min(...zs) + PARK_GAP / 2; pz < Math.max(...zs); pz += PARK_GAP) {
        if (!inPoly(K.o, px, pz)) continue;
        const n = vrNear(px, pz); if (n.i < 0 || n.dd < 7) continue;
        P.pads.push({ x: px, z: pz, r: 6, b: 8, h: n.hn - 0.25 }); exclPush(px, pz, PARK_GAP);
      }
    }
    // room for the masts, the water tank and the side road (no boulders or shrubs on them)
    for (const t of TOWERS) { const [x, z] = towerAt(t); exclPush(x, z, 2.5); }
    exclPush(TANK[0], TANK[1], 8);
    for (let k = 1; k < SERVICE.length; k++) { const [ax, az] = SERVICE[k - 1], [bx, bz] = SERVICE[k], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let q = 0; q <= m; q++) exclPush(ax + (bx - ax) * q / m, az + (bz - az) * q / m, 3.5); }
    // a house the shared builder leaves out for standing too near the game's wider road: moved back from it, up to 5 m (the map's building in the lower car park: 5 m)
    for (const [bx, bz, Lb, Wb, ang, hb, kind] of (T.def && T.def.bld) || []) {
      if (Lb < 2 || Wb < 2 || HOUSES.some(b => Math.abs(b.ang - ang) < 1e-9 && Math.hypot(b.x - bx, b.z - bz) < 0.5)) continue;
      const c = Math.cos(ang), s = Math.sin(ang), n0 = vrNear(bx, bz); if (n0.i < 0 || vrDist(bx, bz) >= 430) continue;
      const i0 = n0.i, sd0 = n0.lat >= 0 ? 1 : -1;
      for (let m = 0.5; m <= 5; m += 0.5) {
        const hx = bx + T.nx[i0] * sd0 * m, hz = bz + T.nz[i0] * sd0 * m;
        if ([[0, 0], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2], [Lb / 2, Wb / 2], [-Lb / 2, Wb / 2]].some(([u, v]) => { const n = vrNear(hx + c * u - s * v, hz + s * u + c * v); return n.i >= 0 && n.dd < 1.2; })) continue;
        HOUSES.push({ x: hx, z: hz, L: Lb, W: Wb, ang, h: hb, kind, moved: m }); exclPush(hx, hz, Math.hypot(Lb, Wb) / 2 + 1); break;
      }
    }
  };

  function lampGeo() {   // a street lamp of the climb, in metres, its arm along +x: a tapered grey pole ~10 m, a short arm, a flat head
    const g = new GB(), grey = [0.62, 0.63, 0.64], dark = [0.3, 0.31, 0.33];
    box(g, 0, -0.3, 0, 0.5, 0.5, 0.5, 0, [0.7, 0.68, 0.64]);
    cyl(g, 0, 0.2, 0, 0.11, 9.8, 6, grey, grey, 0.07);
    box(g, 0.9, 9.75, 0, 1.9, 0.1, 0.1, 0, grey);
    box(g, 1.9, 9.6, 0, 0.7, 0.16, 0.3, 0, dark, [0.92, 0.9, 0.82]);
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function acaciaGeo() {   // an acacia of the gravel: a short forked trunk under a wide flat crown of grey-green (~80 faces)
    const b = new API.AB(), R = rng(7217), col = [0.38, 0.41, 0.25];
    API.aTrunk(b, 0, -0.02, 0, 0.04, 0.5, 5, [0.44, 0.38, 0.31]);
    for (const [x, y, z, r, sy] of [[0, 0.74, 0, 0.42, 0.32], [0.3, 0.68, 0.12, 0.3, 0.34], [-0.28, 0.7, -0.14, 0.32, 0.34], [0.06, 0.66, -0.3, 0.28, 0.36]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.3, 0.5, 1.1);
    return b.geometry();
  }

  /* ---- the landmarks, the houses, the lamps and the plants, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, root, out, P, excluded, matV, vergeAt }) {
    const G = (x, z) => caGround(x, z), dens = Math.min(1, LOD.dens != null ? LOD.dens : 1), sFin = T.finishS, y0 = T.hy[T.idx(T.startS)];
    const st = { houses: 0, windows: 0, tanks: 0, lamps: 0, acacias: 0, laneTris: 0, laneUp: 0, parks: 0, parkTris: 0, parkCars: 0, boards: 0, benches: 0, fencePosts: 0, canopies: 0, moved: 0, masts: 0, mastMoved: 0, storage: 0, serviceTris: 0, cliffRocks: 0, cliffBands: 0, boulders: 0, stones: 0, barrier: 0, tufts: 0, shrubs: 0 };
    const lime = [0.88, 0.84, 0.76];
    // what lies flat on the ground (the downhill lane, the median, the car parks, the side road): chunks and a material of their own, without the
    // scenery's cut for the camera (it would open a dotted hole in the lane beside the car), wet in the rain as the road is
    const flat = new Chunks(420, true), fMat = new THREE.MeshLambertMaterial({ map: out.asphaltMat.map, vertexColors: true }); fMat.userData.wet = true;
    const lcAt = (x, z) => { const L = P.L, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? 0 : LC0[j * L.nx + i]; };
    // the downhill carriageway (OpenStreetMap: way 260571371, highway=tertiary, lanes=1, oneway=yes, on the left of the uphill one all the way):
    // a flush median beside the yellow edge line (over the shoulder), one lane of asphalt, a yellow line by the median and a white one on
    // its far edge. Laid in the road's own frame just over the shared builder's verge (its first strip, from the shoulder to the barrier's foot
    // or up onto higher ground there: the higher of the two lines it may take)
    {
      const N = T.N, w = T.def.halfWidth, sw = 0.45, UP = [0, 1, 0], MED = [0.56, 0.552, 0.54], WHT = [0.93, 0.93, 0.9], ASPH = [-0.2, 0.8], FLAT = [0, -1];
      const o1 = new Float32Array(N), yB = new Float32Array(N);
      for (let i = 0; i < N; i++) { o1[i] = Math.max(w + sw + 0.6, T.bl[i] - 0.7); yB[i] = Math.max(-0.12, G(T.px[i] - T.nx[i] * o1[i], T.pz[i] - T.nz[i] * o1[i]) - T.hy[i] + 0.05); if (yB[i] > 0.3) st.laneUp++; }
      const hAt = (i, o) => o <= w + sw ? lerp(0.012, -0.02, clamp((o - w) / sw, 0, 1)) : Math.max(lerp(-0.02, -0.04, (o - w - sw) / (T.bl[i] + 0.3 - w - sw)), lerp(-0.02, yB[i], Math.min(1, (o - w - sw) / (o1[i] - w - sw))));
      const pt = (i, o, up) => [T.px[i] - T.nx[i] * o, T.hy[i] + hAt(i, o) + up, T.pz[i] - T.nz[i] * o];
      const tri = (g, A, B, C, tone) => { const ar = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]); g.triN(A, ar > 0 ? C : B, ar > 0 ? B : C, UP, UP, UP, tone); st.laneTris++; };
      // [from, to (metres left of the road's edge), tone, metres over the verge, uv (see flatLook)]; the median, as the photographs show it: a pale strip of concrete, 0.6 m, with the asphalt up to it
      // on both sides (the concrete in two strips: the shoulder's fall, then the verge's)
      const STR = [[-0.04, 0.3, LOOK.verge, 0.035, ASPH], [0.3, sw, MED, 0.035, FLAT], [sw, 0.9, MED, 0.035, FLAT], [0.9, MED_W, LOOK.verge, 0.035, ASPH], [MED_W + 0.15, MED_W + 0.3, LOOK.edgeL, 0.052, FLAT], [LANE_O - 0.35, LANE_O - 0.2, WHT, 0.052, FLAT]];
      // the lane's asphalt in the road's own texture (8 m a tile) and tone, a mesh per 420 m; a clone of the road's material, without its wear
      const lMat = out.asphaltMat.clone(), LN = Math.max(1, Math.round(420 / T.ds)); let lg = null, r0 = -1;
      const shade = (i, o) => { const k = 0.8 * (0.96 + 0.08 * P.n2(T.px[i] * 0.5 - o, T.pz[i] * 0.5)); return [k, k, k * 1.02]; };
      const layLane = () => { if (lg && !lg.empty) { const m = new THREE.Mesh(lg.geometry(), lMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'hafit downhill lane'; root.add(m); } };
      for (let i = 0; i + 1 < N; i++) {
        if (i % LN === 0) { layLane(); lg = new API.RB(true); r0 = -1; }
        if (Math.min(T.bl[i], T.bl[i + 1]) < w + LANE_O + 0.8) { r0 = -1; continue; }   // (the lane inside the barrier: everywhere, by def.wide)
        const g = flat.get(T.px[i] - T.nx[i] * (w + 2.5), T.pz[i] - T.nz[i] * (w + 2.5));
        for (const [a, b, tone, up, uv] of STR) { g.dUV = uv; const A = pt(i, w + a, up), B = pt(i, w + b, up), C = pt(i + 1, w + b, up), D = pt(i + 1, w + a, up); tri(g, A, B, C, tone); tri(g, A, C, D, tone); }
        const row = (k) => { const a = w + MED_W, b = w + LANE_O, v = k * T.ds / 8; return lg.row([pt(k, b, 0.035), pt(k, a, 0.035)], [shade(k, b), shade(k, a)], [[0, v], [(b - a) / 8, v]]); };   // (left to right: facing up)
        if (r0 < 0) r0 = row(i); const r1 = row(i + 1); lg.link(r0, r1, 0, 1); r0 = r1; st.laneTris += 2;
      }
      layLane();
    }

    // the houses: OpenStreetMap's footprints, flat-roofed blocks of rendered concrete in sand and white on a plinth down the slope, a parapet
    // round the roof, a water tank on some, the small dark windows of those near the road
    {
      const RB = rng(LOOK.seed + 21), WALL = [[0.9, 0.86, 0.77], [0.94, 0.92, 0.87], [0.86, 0.78, 0.64], [0.88, 0.8, 0.66], [0.92, 0.9, 0.84]];
      for (const b of HOUSES) {
        const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), d = vrDist(b.x, b.z); let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const yq = G(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, yq); hi = Math.max(hi, yq); }
        if (b.moved) st.moved++;
        if (ROOFS.some(([x, z]) => Math.hypot(b.x - x, b.z - z) < 1)) {   // (an open canopy: four posts under a flat roof)
          for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = b.x + c * u * (b.L / 2 - 0.2) - s * v * (b.W / 2 - 0.2), pz = b.z + s * u * (b.L / 2 - 0.2) + c * v * (b.W / 2 - 0.2); box(g, px, G(px, pz) - 0.3, pz, 0.16, hi + 3.3 - G(px, pz), 0.16, b.ang, [0.56, 0.56, 0.58]); }
          box(g, b.x, hi + 3.0, b.z, b.L + 0.3, 0.16, b.W + 0.3, b.ang, [0.84, 0.82, 0.76], [0.74, 0.72, 0.67]); st.canopies++; continue;
        }
        const area = b.L * b.W, fl = b.h > 0 ? clamp(Math.round(b.h / 3.2), 1, 3) : area > 200 && RB() < 0.5 ? 2 : 1, H = fl * 3.2;
        const wc = vary(WALL[Math.floor(RB() * WALL.length)], RB, 0.03), rc = vary(LOOK.roofs[Math.floor(RB() * LOOK.roofs.length)], RB, 0.04);
        box(g, b.x, lo - 0.6, b.z, b.L + 0.2, hi - lo + 1.0, b.W + 0.2, b.ang, [0.66, 0.6, 0.5], null, true);
        box(g, b.x, hi + 0.4, b.z, b.L, H - 0.4, b.W, b.ang, wc, rc, true);
        for (const [u, v, l, w] of [[0, -b.W / 2, b.L, 0.22], [0, b.W / 2, b.L, 0.22], [-b.L / 2, 0, 0.22, b.W], [b.L / 2, 0, 0.22, b.W]])   // (the parapet)
          box(g, b.x + c * u - s * v, hi + H, b.z + s * u + c * v, l + 0.1, 0.6, w + 0.1, b.ang, wc, wc, true);
        if (RB() < 0.45) { const u = (RB() - 0.5) * b.L * 0.5, v = (RB() - 0.5) * b.W * 0.5; cyl(g, b.x + c * u - s * v, hi + H, b.z + s * u + c * v, 0.7, 1.3, 8, [0.92, 0.92, 0.9], [0.86, 0.86, 0.84]); st.tanks++; }
        if (d < 110) { const n = Math.max(1, Math.min(3, Math.floor(b.L / 3.6)));
          for (let f = 0; f < fl; f++) for (const sd of [-1, 1]) for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * b.L / n, v = sd * (b.W / 2 + 0.03);
            box(g, b.x + c * u - s * v, hi + 1.2 + f * 3.2, b.z + s * u + c * v, 0.8, 1.0, 0.07, b.ang, [0.16, 0.15, 0.14], null, true); st.windows++; } }
        st.houses++;
      }
    }

    // the terrain's grid and the distance to a line
    const VG = API.VR.G, VC = API.VRC, x1 = VG.x0 + (VG.nx - 1) * VC - 20, z1 = VG.z0 + (VG.nz - 1) * VC - 20;
    const segD = (L, x, z) => { let d = 1e9; for (let k = 1; k < L.length; k++) { const ax = L[k - 1][0], az = L[k - 1][1], vx = L[k][0] - ax, vz = L[k][1] - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };

    // the car parks: the asphalt laid on the level plots inside the map's outline, the information boards, the bench, the fence and a few parked cars
    {
      const RP = rng(LOOK.seed + 83), steel = [0.6, 0.61, 0.62], Y = (x, z) => G(x, z) + 0.08, CE = VC / (LOD.tier === 0 ? 2 : 4);
      const cut = (pts, f) => { const o = []; for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length], fp = f(p), fq = f(q); if (fp >= 0) o.push(p);
        if ((fp > 0 && fq < 0) || (fp < 0 && fq > 0)) { const t = fp / (fp - fq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
      // a corner of the paving: on the drawn ground's own triangle, 8 cm over it where the asphalt is bare, almost level with it under sand, and then also in the ground's own light and colour
      const corner = (p, sand, tone, seen) => {
        const id = Math.round(p[0] * 64) * 1e7 + Math.round(p[1] * 64), x = VG.x0 + p[0] * CE, z = VG.z0 + p[1] * CE; let q = seen.get(id);
        if (!q) {
          const u = p[0] * CE / VC, v = p[1] * CE / VC, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, H = (a, b) => G(VG.x0 + a * VC, VG.z0 + b * VC), hx = H(i + 1, j), hz = H(i, j + 1), far = f + g > 1, h = far ? H(i + 1, j + 1) : H(i, j);
          const k = clamp(sand(x, z), 0, 1), nx = (G(x - VC, z) - G(x + VC, z)) * k, nz = (G(x, z - VC) - G(x, z + VC)) * k, l = Math.hypot(nx, 2 * VC, nz);
          seen.set(id, q = { y: h + (hx - h) * (far ? 1 - g : f) + (hz - h) * (far ? 1 - f : g) + 0.08 - 0.045 * k, n: [nx / l, 2 * VC / l, nz / l], c: API.plGCol(x, z).slice(0, 3), u: [k, tone] });
        }
        return { p: [x, q.y, z], n: q.n, c: q.c, u: q.u };
      };
      // a triangle of an outline, cut by a net of 1.25 m (the terrain's own triangles are in it, so the ground never shows through) and by the barrier's line
      const pave = (A, B, C, sand, tone, seen, key) => {
        const Q = [A, B, C].map(v => [(v[0] - VG.x0) / CE, (v[1] - VG.z0) / CE]), vs = Q.map(v => v[1]);
        for (let j = Math.floor(Math.min(...vs)); j <= Math.floor(Math.max(...vs)); j++) {
          const S = cut(cut(Q, p => j + 1 - p[1]), p => p[1] - j), us = S.map(v => v[0]); if (S.length < 3) continue;
          for (let i = Math.floor(Math.min(...us)); i <= Math.floor(Math.max(...us)); i++) for (const up of [0, 1]) {
            let R = cut(cut(S, p => up ? i + 1 - p[0] : p[0] - i), p => (up ? 1 : -1) * (p[0] - i + p[1] - j - 1)); if (R.length < 3) continue;
            if (beyondBar(VG.x0 + (i + 0.5) * CE, VG.z0 + (j + 0.5) * CE) < 2 * CE) R = cut(R, p => beyondBar(VG.x0 + p[0] * CE, VG.z0 + p[1] * CE));
            for (let k = 1; k + 1 < R.length; k++) {
              const ar = (R[k][0] - R[0][0]) * (R[k + 1][1] - R[0][1]) - (R[k][1] - R[0][1]) * (R[k + 1][0] - R[0][0]); if (Math.abs(ar) < 0.002) continue;
              const a = corner(R[0], sand, tone, seen), b = corner(R[ar > 0 ? k + 1 : k], sand, tone, seen), c = corner(R[ar > 0 ? k : k + 1], sand, tone, seen);
              flat.get((a.p[0] + b.p[0] + c.p[0]) / 3, (a.p[2] + b.p[2] + c.p[2]) / 3).triN(a.p, b.p, c.p, a.n, b.n, c.n, a.c, b.c, c.c, a.u, b.u, c.u); st[key]++;
            }
          }
        }
      };
      // how much sand: a fringe of changing width along the edge (d: how far in from it), a little all over, here and there a drift
      const sandy = (x, z, d, wide, all) => Math.max((0.55 + 0.75 * nz2(x / 3.7, z / 3.7 + 9)) * (1 - sst(0, wide * (0.25 + nz2(x / 6.3 + 5, z / 6.3)), d)), all + 0.3 * (nz2(x / 9 + 3, z / 9) - 0.5) + 0.3 * sst(0.62, 0.8, nz2(x / 17, z / 17 + 4)));
      for (const K of PARKS) {
        const seen = new Map(), sand = (x, z) => sandy(x, z, Math.min(API.polyDist(K.o, x, z), Math.max(0, beyondBar(x, z) - 0.5)), 1.9, 0.12);
        for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(K.o.map(v => new THREE.Vector2(v[0], v[1])), [])) pave(K.o[a], K.o[b], K.o[d], sand, 0.98, seen, 'parkTris');
        const free = (x, z, m) => { const n = vrNear(x, z); return inPoly(K.o, x, z) && API.polyDist(K.o, x, z) > m && !(n.i >= 0 && n.dd < m) && !HOUSES.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 2.5); };
        for (const [x, z] of K.board || []) {   // (a plain board on two posts, facing the plot's middle; no letters)
          const mx = K.o.reduce((a, v) => a + v[0], 0) / K.o.length, mz = K.o.reduce((a, v) => a + v[1], 0) / K.o.length, a = Math.atan2(mz - z, mx - x) + Math.PI / 2, g = scen.get(x, z), y = G(x, z), c = Math.cos(a), s = Math.sin(a);
          for (const u of [-0.7, 0.7]) box(g, x + c * u, y - 0.2, z + s * u, 0.09, 2.0, 0.09, a, [0.42, 0.36, 0.3]);
          box(g, x, y + 0.75, z, 1.7, 1.0, 0.07, a, [0.86, 0.82, 0.72]); st.boards++;
        }
        for (const [x, z] of K.bench || []) {   // (a stone bench without a back)
          const n = vrNear(x, z), a = n.i >= 0 ? T.hd[n.i] : 0, g = scen.get(x, z), y = G(x, z), c = Math.cos(a), s = Math.sin(a);
          for (const u of [-0.7, 0.7]) box(g, x + c * u, y - 0.1, z + s * u, 0.14, 0.52, 0.4, a, [0.6, 0.57, 0.52]);
          box(g, x, y + 0.42, z, 1.9, 0.09, 0.46, a, lime); st.benches++;
        }
        if (K.fence) for (let k = 1; k < K.fence.length; k++) {   // (posts every ~3 m, two rails)
          const [ax, az] = K.fence[k - 1], [bx, bz] = K.fence[k], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 3)), a = Math.atan2(bz - az, bx - ax);
          for (let q = k > 1 ? 1 : 0; q <= m; q++) {
            const x = ax + (bx - ax) * q / m, z = az + (bz - az) * q / m, nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 0.4) continue;
            const y = G(x, z); box(scen.get(x, z), x, y - 0.2, z, 0.07, 1.3, 0.07, a, steel); st.fencePosts++;
            if (!q) continue;
            const x0 = ax + (bx - ax) * (q - 0.5) / m, z0 = az + (bz - az) * (q - 0.5) / m, y0r = (y + G(ax + (bx - ax) * (q - 1) / m, az + (bz - az) * (q - 1) / m)) / 2;
            for (const h of [0.55, 1.02]) box(scen.get(x0, z0), x0, y0r + h, z0, l / m, 0.05, 0.05, a, steel);
          }
        }
        // a few parked cars, light colours, along the plot's long sides (the map has no bays; def.parkedLight: no black roofs)
        const COLS = [[0.94, 0.94, 0.93], [0.78, 0.79, 0.8], [0.72, 0.66, 0.55], [0.86, 0.3, 0.24], [0.3, 0.46, 0.7], [0.9, 0.9, 0.88]];
        for (let k = 0, tries = 0; k < Math.round((K.cars || 0) * (dens < 0.6 ? 0.5 : 1)) && tries < 400; tries++) {
          const e = Math.floor(RP() * K.o.length), A = K.o[e], B = K.o[(e + 1) % K.o.length], t = RP(), l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 8) continue;
          const ex = (B[0] - A[0]) / l, ez = (B[1] - A[1]) / l, x0 = A[0] + (B[0] - A[0]) * t, z0 = A[1] + (B[1] - A[1]) * t, sd = inPoly(K.o, x0 - ez * 4, z0 + ex * 4) ? 1 : -1, x = x0 - ez * sd * 4, z = z0 + ex * sd * 4;
          if (!free(x, z, 3.2) || (K.spots || (K.spots = [])).some(v => Math.hypot(v[0] - x, v[1] - z) < 3.4)) continue;
          K.spots.push([x, z]); parkedCar(scen.get(x, z), x, Y(x, z), z, Math.atan2(-ex * sd, ez * sd) + (RP() < 0.5 ? Math.PI : 0), COLS[(k + st.parks * 3) % COLS.length], [1, 3, 0, 5][k % 4]); st.parkCars++; k++;
        }
        K.spots = null; st.parks++;
      }
      // the side road: a 4 m strip of older, paler asphalt along the map's line, laid on the ground as it is (no cut, no fill), from the outer edge of the road's verge
      {
        const N = SERVICE.length, E = [], seen = new Map(), sand = (x, z) => sandy(x, z, Math.min(SERVICE_HW - segD(SERVICE, x, z), ...[SERVICE[0], SERVICE[N - 1]].map(e => Math.hypot(x - e[0], z - e[1]) * 0.5)), 0.9, 0.18);
        for (let k = 0; k < N; k++) {
          const a = SERVICE[Math.max(0, k - 1)], b = SERVICE[k], c = SERVICE[Math.min(N - 1, k + 1)], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
          let mx = -(b[1] - a[1]) / l1 * (k > 0) - (c[1] - b[1]) / l2 * (k < N - 1), mz = (b[0] - a[0]) / l1 * (k > 0) + (c[0] - b[0]) / l2 * (k < N - 1); const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
          const w = SERVICE_HW / Math.max(0.6, k > 0 ? mx * -(b[1] - a[1]) / l1 + mz * (b[0] - a[0]) / l1 : 1);   // (mitred corners)
          E.push([[b[0] + mx * w, b[1] + mz * w], [b[0] - mx * w, b[1] - mz * w]]);
        }
        for (let k = 1; k < N; k++) { pave(E[k - 1][0], E[k - 1][1], E[k][1], sand, 1.02, seen, 'serviceTris'); pave(E[k - 1][0], E[k][1], E[k][0], sand, 1.02, seen, 'serviceTris'); }
      }
    }
    flat.addTo(root, fMat, false, true);

    // the masts and the water tank (OpenStreetMap's nodes): plain, pale, no letters
    {
      const steelM = [0.74, 0.75, 0.76], conc = [0.82, 0.8, 0.75];
      for (const t of TOWERS) {
        const [x, z, m] = towerAt(t), g = scen.get(x, z), y = G(x, z);
        box(g, x, y - 0.8, z, 1.8, 1.1, 1.8, 0, conc);
        cyl(g, x, y + 0.3, z, 0.42, 12, 8, steelM, steelM, 0.3); cyl(g, x, y + 12.3, z, 0.3, 10, 8, steelM, steelM, 0.18); cyl(g, x, y + 22.3, z, 0.05, 2.2, 4, steelM, steelM, 0.03);
        for (let q = 0; q < 3; q++) { const a = q * TAU / 3 + 0.4; box(g, x + Math.cos(a) * 0.55, y + 19.6, z + Math.sin(a) * 0.55, 0.16, 2.0, 0.34, a, [0.9, 0.9, 0.88]); }
        st.masts++; if (m > 0) st.mastMoved = Math.max(st.mastMoved, Math.round(m * 10) / 10);
      }
      const [x, z] = TANK, R = 5; let lo = 1e9, hi = -1e9; for (let q = 0; q < 8; q++) { const yq = G(x + Math.cos(q * TAU / 8) * R, z + Math.sin(q * TAU / 8) * R); lo = Math.min(lo, yq); hi = Math.max(hi, yq); }
      cyl(scen.get(x, z), x, lo - 0.5, z, R, hi - lo + 5.5, 16, [0.86, 0.84, 0.79], [0.8, 0.78, 0.73]); st.storage++;
    }

    // where a rock or a plant may stand: on the grid, off the road's verge, the car parks, the houses, the towers, the tank and the side road
    const spots = TOWERS.map(t => towerAt(t)).concat([[TANK[0], TANK[1]]]);
    const clear = (x, z) => x > VG.x0 + 20 && z > VG.z0 + 20 && x < x1 && z < z1 && beyondBar(x, z) >= 1.5 && segD(SERVICE, x, z) > SERVICE_HW + 2
      && !PARKS.some(K => inPoly(K.o, x, z) || API.polyDist(K.o, x, z) < 2.5) && !HOUSES.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 2.5)
      && !spots.some(v => Math.hypot(v[0] - x, v[1] - z) < (v === spots[3] ? 9 : 3.5));

    // the cliffs: an outcrop in beds (ledge) along each of the map's lines, its face to the map's low side (the right of the way's direction), taller where the game's own ground falls more
    // there; none on the road's verge, the car parks, the houses or the side road; broken blocks lie at its foot
    {
      const RC = rng(LOOK.seed + 97), st0 = LOD.tier === 0 ? 2.3 : 1.5;
      CLIFFS.forEach((W, w) => {
        const S = [], tone = ROCK[w % ROCK.length];
        for (let k = 1; k < W.length; k++) { const [ax, az] = W[k - 1], [bx, bz] = W[k], m = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / st0)); for (let q = k > 1 ? 1 : 0; q <= m; q++) S.push([ax + (bx - ax) * q / m, az + (bz - az) * q / m]); }
        const N = S.length, span = Math.round(4 / st0); let V = [];
        const close = () => {
          const n = V.length; if (n < 4) { V = []; return; }
          V.forEach((v, k) => { v.h *= Math.min(1, (Math.min(k, n - 1 - k) + 1) * st0 / 4); });
          for (const v of V) for (const q of [-2, 0, 2]) OLD.P.push(v.x + v.nx * q, G(v.x, v.z) + v.h, v.z + v.nz * q);   // (no herd on an outcrop)
          ledge(V, tone, RC, 4.5); st.cliffBands++; st.cliffRocks += n;
          for (let k = 2; k < n - 2; k++) if (RC() < 0.16 * st0) {   // (a fallen block at the outcrop's foot)
            const v = V[k], q = 0.3 + RC() * RC() * 0.9, o = 0.8 + q + RC() * 1.6, fx = v.x + v.nx * o, fz = v.z + v.nz * o;
            block(fx, G(fx, fz) + q * 0.2, fz, q * (1 + RC() * 0.4), q * 1.1, q, RC() * TAU, vary(tone, RC, 0.1), RC); st.cliffRocks++;
          }
          V = [];
        };
        for (let k = 0; k < N; k++) {
          const a = S[Math.max(0, k - span)], b = S[Math.min(N - 1, k + span)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, wob = (nz2(k * st0 / 7, w * 9.7) - 0.5) * 2.2, x = S[k][0] + nx * wob, z = S[k][1] + nz * wob;
          const free = x > VG.x0 + 30 && z > VG.z0 + 30 && x < x1 - 10 && z < z1 - 10 && vrDist(x, z) < CLIFF_FAR && clear(x, z) && clear(x + nx * 3, z + nz * 3) && clear(x - nx * 2.5, z - nz * 2.5);
          if (!free) { close(); continue; }
          V.push({ x, z, nx, nz, h: clamp(0.42 * (G(x - nx * 8, z - nz * 8) - G(x + nx * 8, z + nz * 8)), 1.2, 4.6) * (0.7 + 0.6 * nz2(k * st0 / 11, w * 5.3 + 40)) });
        }
        close();
      });
      for (const [x, z] of [[103.7, 264], [446.2, 1284], [762.8, 1750.2]]) OLD.P.push(x, 1e4, z, x + 4, 1e4, z);   // (three places where the cliffs' former blocks kept the herds off: they stay where they stood)
    }

    // the street lamps: the whole climb is lit, a tall lamp every ~42 m just beyond the left barrier (the median's side), its arm over the road;
    // the acacias: sparse, low down on the gravel and the shrubs' cells, off the steep faces; instanced per 160 m chunk
    {
      const tl = new IChunks(lampGeo(), matV, 160), ta = new IChunks(acaciaGeo(), matV, 160), RT = rng(LOOK.seed + 61);
      for (let s = -60; s < sFin - T.startS + 120; s += LAMP_GAP) {
        const [x, z, , sd, i] = atS(s, -1, 0.9), n = vrNear(x, z);
        if (n.i >= 0 && n.dd < 1.2) continue;
        tl.add(x, G(x, z), z, Math.atan2(sd * T.nz[i], -sd * T.nx[i]), 1, 1, [1, 1, 1]); st.lamps++;   // (rotation.y a: +x to (cos a, -sin a), the arm toward the road)
      }
      const maxA = Math.round(300 * dens);
      for (let s = Math.max(6, T.startS - 150); s < Math.min(T.len - 6, sFin + 150) && st.acacias < maxA; s += 6) {
        const i = T.idx(s);
        for (const sd of [-1, 1]) {
          if (RT() > 0.1) continue;
          const o = (sd > 0 ? T.br[i] : T.bl[i]) + 4 + RT() * 60, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, y = G(x, z), c = lcAt(x, z);
          if (!(c === 0 || c === 2 || (c === 7 && RT() < 0.4)) || y > y0 + 140 || caSlope(x, z) > 0.45 || excluded(x, z)) continue;
          const n = vrNear(x, z); if (n.i >= 0 && n.dd < 3.5) continue;
          const r = RT(), h = 2.6 + r * 2.4; ta.add(x, y - 0.15, z, r * TAU, h * (1.3 + RT() * 0.3), h, [0.92 + r * 0.16, 0.95 + RT() * 0.08, 0.9]); st.acacias++;
        }
      }
      tl.addTo(root, true); ta.addTo(root, true);
    }
    API.ownRnd(() => {   // the rock, the loose stones, the barrier, the dry plants and the ground's picture (no number of the race's own stream; nothing of them stays behind in the module)
      const skT = limestone(), skM = paleMat(skT); out.ownTex.push(skT); lay(SK, root, skM, true); looseStones(root, skM, st);
      const td = dust(); out.ownTex.push(td); flatLook(fMat, ground(root, out), td);
      const C = new Chunks(420, true), tx = beton(); out.ownTex.push(tx); barrier(C, st); dryPlants(C, clear, vergeAt, dens, st); lay(C, root, paleMat(tx, true), true);
    });
    root.userData.brezSkal = OLD; SK = OLD = null; OUT = [];
    out.hafit = st;   // (what was built: the tests)
  };

  World.ext.hafit = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
