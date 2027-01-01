/* =========================================================================
   WORLD — Bâlea, Romania (docs/proge/balea.md, docs/proge/balea-raziskava.md): the top of the Transfăgărășan from the hairpins of the Bâlea
   valley up the cirque to Bâlea Lake, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its
   own (PL_LOOK.balea) and its own roadside: the last stunted spruces low in the valley and above them the dwarf pine's mats, the juniper and
   the alpine rose on the pasture; the buildings at the lake (OpenStreetMap's footprints, their parts, kind and levels) each as what it is:
   the cable car's top station (the hall on its schist storey, the concrete upper storey with the glass band to the lake, the rope bay's
   tower with the cable's mouth and a cabin waiting in it; the shared builder's plain station box left out), the three chalets by the lake
   (the motel of the 1970s, the hut on the peninsula, the house on the north shore: a schist ground storey, white plaster over it, timber
   balconies to the lake, steep tin roofs, each of its footprint's parts on its own), the ice hotel's ground left bare (it stands in winter
   only), the round kiosk at the viewpoint over the hairpins with its schist parapet, the mountain rescue's house, the weather station (WMO
   15279, 2070 m: its hut, the fenced instrument plot with the louvred screen, the mast and the rain gauge), the huts (a schist ground floor,
   timber over it, steep tin roofs), the stalls (timber frames under tarps), the concrete canopy over the tunnel's mouth at the pass; the
   footbridge over the lake's outflow, the schist boulders along the lake's shore; the snow fences on the slope over the valley
   (OpenStreetMap's barrier=fence, fence_type=snow), the two masts above the lake, the metal cross by the lake, the barrier of the side road,
   the picnic tables. Positions from OpenStreetMap (ODbL, 5. 12. 2026); the styles general knowledge of the place (the assumptions:
   docs/proge/balea-raziskava.md); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { box, gable, cyl, rock, caGround, rng, vary, vrDem, vrDist, vrFar, vrNear } = API;
  let T;   // (World's, for the build under way)
  API.sync.push((other) => {
    ({ T } = API);
    if (other) { for (const t of [tlaTex, iglTex]) if (t) t.dispose(); tlaTex = iglTex = null; }   // (the ground's picture and the needles': 1.3 MB, not through the other tracks)
  });

  /* ---- the look (as it was in js/world-prelaz.js's PL_LOOK until this file) ---- */
  // Bâlea (the Făgăraș Mountains, Romania): the glacial valley of the Bâlea under the cirque, green alpine pasture on the slopes with mats of
  // dwarf pine and juniper, grey-brown crystalline schist in crags, slabs and scree under the walls, snow lying on into the summer in the shady
  // gullies high up; the lake in the cirque with the huts and the stalls by it, the cable car up the valley, the tunnel's portal at the end
  const LOOK = API.PL_LOOK.balea = {
    seed: 4100, board: 'LACUL BÂLEA', sub: 'FĂGĂRAȘ', banner: ['TRANSFĂGĂRĂȘAN', '9 SERPENTINE · LACUL BÂLEA'],
    grass: [0.4, 0.5, 0.24], grassDry: [0.55, 0.55, 0.32], grassLush: [0.33, 0.48, 0.2], shrub: [0.17, 0.27, 0.14],
    rock: [0.5, 0.48, 0.45], rockWarm: [0.56, 0.5, 0.44], lichen: [0.34, 0.34, 0.3], scree: [0.62, 0.6, 0.56],
    sat: 0.5, satV: 1.35, snowLine: 2120, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.47, 0.47, 0.46], [0.53, 0.52, 0.5], [0.41, 0.41, 0.41], [0.57, 0.56, 0.54], [0.46, 0.44, 0.42], [0.44, 0.45, 0.42]],   // (the schist: grey, a little brown, lichened)
    centre: [0.95, 0.95, 0.92], dash: [3, 6], solidNear: 70,   // (white centre line: dashed 3 m / 6 m, solid through the hairpins)
    // edgeL: the left edge line's colour when it is not white (a divided road's median edge: yellow in the Emirates; Jebel Hafeet)
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.5, 0.51, 0.49],
    cragSit: 1,   // (the shared builder's blocks at the foot of the cuts stand on the lowest ground under them, as Sa Calobra's)
    cragFar: -1, gcol: (x, z, A, C, dd) => meadow(x, z, C, dd),   // (the shared builder's flat slabs off: the schist's own outcrops here, outcrops(); its blocks at the foot of the cuts stay, in the schist's picture: blocksTo())
    verge: [0.5, 0.5, 0.46, 0], flowers: 0.35,   // (no grey over the whole verge: turf up to the gravel along the asphalt, tlaFrag)
    mostovi: 1,   // (the road's bridges, def.bridges: their decks drawn here, js/world-prelaz.js leaves out its retaining walls there)
    fans: [[0.84, 0.14, 0.14], [0.95, 0.95, 0.95], [0.12, 0.24, 0.62], [0.98, 0.82, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
    cars: [[0.85, 0.85, 0.83], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.16, 0.16, 0.18], [0.5, 0.52, 0.55], [0.72, 0.7, 0.66]],
    roofs: [[0.32, 0.18, 0.12], [0.26, 0.27, 0.28], [0.44, 0.2, 0.14], [0.2, 0.24, 0.22]],
    deckTone: 0.45,   // (the bridges' verges in the verge's own colour, a little greyer, and that ends in patches: js/world-prelaz.js)
    bkFine: 1,   // (the steep banks between the legs in seven rows with a pattern that is not drawn out down them)
    bkZlit: [0.88, 1],   // (those banks in the colour of the grass by the road, a trace of their own pattern left)
    embank: 0.8, bkCap: 2.5, bkGrass: [0.5, 0.53, 0.33], sheep: 1, portal: 1, far: { lo: [0.36, 0.44, 0.26], hi: [0.5, 0.49, 0.45], dw: [0.18, 0.26, 0.16], snow: 2250 },
  };

  /* ---- the roadside from OpenStreetMap (game metres: x east, z south from the start line) ---- */
  // the origin: the old start line. If the track's origin moves (a longer road), O is its shift in metres and every position below moves with it
  const O = [0, 0];
  // the buildings that are something of their own (their footprint's centre; the rest huts, stalls and the annexes by kind)
  const SPEC = [[153.7, 656.1, 'station'], [15.1, 791.8, 'chalet'], [281.2, 642.0, 'chalet'], [300.5, 737.7, 'chalet'], [220.5, 617.5, 'ice'],
    [-37.8, 664.0, 'rescue'], [2.1, 748.0, 'meteo'], [-27.5, 937.9, 'shelter'], [196.4, 601.4, 'kiosk']];
  // the chalets' footprints in parts (OpenStreetMap's outlines in rectangles): the frame's centre and angle, then [u, v, length, width, upper storeys]
  const CHALETS = {
    '15.1,791.8': { c: [16.3, 788.6], ang: -1.278, up: 2, parts: [[-11.55, 2.9, 18.7, 18.0], [4.65, 1.3, 13.7, 14.8], [5.8, -9.8, 15.6, 7.4, 1]] },   // (the motel of 1972)
    '300.5,737.7': { c: [300.7, 738.9], ang: 0.303, up: 1, parts: [[-7.3, -3.55, 16.6, 17.9], [10.2, -1.7, 18.4, 11.85], [-2.4, 7.95, 15.8, 5.1, 0]] },   // (the hut on the peninsula)
    '281.2,642': { up: 2 },   // (the house on the north shore: its own rectangle)
  };
  // the top station: its frame, the hall and the rope bay ([u, v, length, width]), the cable's end on the bay's north wall
  const STN = { c: [151.7, 650.9], ang: -0.193, hall: [1.4, 6.65, 34, 17.3], bay: [-0.95, -4.7, 12.1, 5.4], end: [148.3, 644.1] };
  const KIOSK = [196.9, 601.3], BRIDGE = [[294.1, 660.3], [306.4, 663.1]];
  // the snow fences on the slope over the valley (barrier=fence, fence_type=snow)
  const SNOW = [[[-616.2, 181.2], [-617.1, 194.0]], [[-595.1, 180.0], [-597.6, 196.2]], [[-575.8, 178.5], [-578.2, 199.6]], [[-549.3, 231.9], [-536.5, 245.0], [-527.5, 270.7]],
    [[-562.7, 179.6], [-558.9, 203.3]], [[-543.6, 178.1], [-539.9, 188.7], [-542.4, 205.2], [-538.0, 221.3], [-528.8, 231.9], [-520.8, 246.1]],
    [[-527.7, 158.9], [-523.1, 209.2], [-510.6, 231.5]], [[-495.3, 229.8], [-498.6, 215.2], [-513.3, 181.7], [-515.4, 159.7]], [[-375.2, 117.2], [-353.0, 158.5]],
    [[-386.6, 119.5], [-368.1, 160.0]], [[-405.1, 115.7], [-404.7, 131.2], [-397.0, 161.2], [-382.3, 187.1]], [[-388.0, 217.3], [-400.1, 207.9], [-425.2, 156.0], [-427.7, 136.2], [-425.0, 115.1]],
    [[-436.3, 169.5], [-428.8, 207.5], [-421.9, 219.8], [-405.3, 228.8]], [[-437.3, 124.5], [-440.9, 138.9], [-438.6, 153.3]], [[-453.2, 205.8], [-462.9, 179.6], [-470.4, 148.1]],
    [[-439.2, 248.4], [-449.3, 236.5], [-453.5, 222.5]], [[-454.5, 256.5], [-467.5, 241.5], [-489.0, 190.2], [-493.8, 155.2]]];
  const METEO = [3.7, 707.6], MASTS = [[77.6, 713.2], [87.9, 712.8]], CROSS = [-64.2, 723.2], GATE = [-38.3, 827.9], TABLES = [[372.5, 679.6], [-126.6, 906.3], [-152.3, 919.3]];
  if (O[0] || O[1]) {   // (all the positions with the origin)
    const sh = (p) => { p[0] += O[0]; p[1] += O[1]; };
    for (const q of SPEC) sh(q); for (const w of SNOW) w.forEach(sh); [METEO, CROSS, GATE, KIOSK, STN.c, STN.end, ...MASTS, ...TABLES, ...BRIDGE].forEach(sh);
    for (const k of Object.keys(CHALETS)) if (CHALETS[k].c) sh(CHALETS[k].c);
  }
  const chaletOf = (q) => CHALETS[[q[0] - O[0], q[1] - O[1]].map(v => +v.toFixed(1)).join(',')];

  let PP = null, st = null, own = [], WI = { value: 0 };   // (WI: 1 while the world is painted for winter, js/render.js seasonWorld: this file's shaders lay the snow by it)

  /* ---- the stream beds under the bridges: where a stream of the map (def.streams) passes under one of the longer bridges (def.bridges, 15 m
     and more) its bed follows the stream's own line, not vrPrep's straight gully across the road: ~4 m wide at the gully's depth under the
     deck (vrPrep's: 3-6.5 m below the road), its banks up to the road's ends of the bridge, the bed rising to ~1 m in the ground 25-60 m up
     and down the stream and fading out by 70 m; only where the bridge's own stretch is the nearest road (no other leg of the hairpins
     undercut). The bridges with no stream on the map keep vrPrep's gully ---- */
  let BEDS = [];
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function bedOf(g) {
    const ST = T.def.streams || [], n = Math.ceil((g.half + 6) / T.ds), N = T.N;
    for (const S of ST) { const q = S.p;
      for (let k = 0; k + 3 < q.length; k += 2) { const ax = q[k], az = q[k + 1], bx = q[k + 2], bz = q[k + 3];
        for (let i = Math.max(0, g.i - n); i < Math.min(N - 1, g.i + n); i++) {
          const cx = T.px[i], cz = T.pz[i], dx = T.px[i + 1] - cx, dz = T.pz[i + 1] - cz, ex = bx - ax, ez = bz - az, den = dx * ez - dz * ex;
          if (Math.abs(den) < 1e-9) continue;
          const t = ((ax - cx) * ez - (az - cz) * ex) / den, u = ((ax - cx) * dz - (az - cz) * dx) / den;
          if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          const pts = [], cum = []; let L = 0, u0 = 0;   // (the stream's whole line, 2 m apart, and the distance along it)
          for (let m = 0; m + 3 < q.length; m += 2) { const sx = q[m], sz = q[m + 1], fx = q[m + 2], fz = q[m + 3], l = Math.hypot(fx - sx, fz - sz), c = Math.max(1, Math.ceil(l / 2));
            if (m === k) u0 = L + u * l;
            for (let j = m ? 1 : 0; j <= c; j++) { pts.push([sx + (fx - sx) * j / c, sz + (fz - sz) * j / c]); cum.push(L + l * j / c); } L += l; }
          const X = cx + dx * t, Z = cz + dz * t, depth = T.hy[g.i] - g.y, keep = pts.map((_, j) => Math.abs(cum[j] - u0) < 74);
          const P2 = pts.filter((_, j) => keep[j]), C2 = cum.filter((_, j) => keep[j]);
          let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P2) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
          return { pts: P2, cum: C2, u0, cx: X, cz: Z, tx: g.tx, tz: g.tz, half: g.half, y: g.y, bw: 4,
            bank: Math.min(1.2, Math.max(0.35, depth / Math.max(1, g.half - 4))), x0: x0 - 60, x1: x1 + 60, z0: z0 - 60, z1: z1 + 60 };
        } } }
    return null;
  }
  function bedFix(x, z, h, dd) {
    for (const B of BEDS) {
      if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) continue;
      const p = B.pts; let r2 = 1e18, bu = 0;
      for (let k = 0; k + 1 < p.length; k++) { const ax = p[k][0], az = p[k][1], ex = p[k + 1][0] - ax, ez = p[k + 1][1] - az, l2 = ex * ex + ez * ez || 1;
        const t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / l2)), qx = ax + ex * t - x, qz = az + ez * t - z, d2 = qx * qx + qz * qz;
        if (d2 < r2) { r2 = d2; bu = B.cum[k] + (B.cum[k + 1] - B.cum[k]) * t; } }
      const r = Math.sqrt(r2), au = Math.abs(bu - B.u0); if (r > 60 || au > 72) continue;
      const al = Math.abs((x - B.cx) * B.tx + (z - B.cz) * B.tz), k = dd < 12 && al > B.half + 2 ? sstep(4, 12, dd) : 1;
      if (k <= 0) continue;
      const bed = B.y + (h - sstep(70, 50, au) - B.y) * sstep(25, 60, au), tg = bed + Math.max(0, r - B.bw / 2) * B.bank;
      if (tg < h) h += (tg - h) * k;
    }
    return h;
  }

  /* ---- the outer slope of 3056-3416 m (right): vrH takes 42 m from the road's level to the real terrain, so a flat shelf ~15 m wide stood
     beyond the barrier where the land falls away at once (Copernicus DEM GLO-30: 10-17 m below the road 10 m out). Here an embankment of
     ~40 degrees from 2.5 m beyond the barrier down to the real terrain; only lower than vrH's, never by a level plot, never inside the barrier ---- */
  const SLOPE = [3056, 3416, 0.85];
  function slopeFix(P, x, z, h, dd) {
    if (dd < 2.5 || dd > 42) return h;
    const n = vrNear(x, z); if (n.i < 0 || n.lat < 0) return h;
    const r = n.i * T.ds - T.startS, f = sstep(SLOPE[0], SLOPE[0] + 25, r) * sstep(SLOPE[1], SLOPE[1] - 25, r); if (f <= 0) return h;
    for (const p of P.pads) if (Math.hypot(x - p.x, z - p.z) < p.r + (p.b || 12)) return h;
    const tg = Math.max(vrFar(x, z), vrDem(x, z) - 0.8, n.hn - 0.3 - (dd - 2.5) * SLOPE[2]);
    return tg < h ? h + (tg - h) * f : h;
  }

  function slopeBox() {   // (the slope's bounds, for the terrain grid)
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let s = SLOPE[0]; s <= SLOPE[1]; s += 10) { const i = Math.round((T.startS + s) / T.ds), x = T.px[i], z = T.pz[i];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { x0: x0 - 65, x1: x1 + 65, z0: z0 - 65, z1: z1 + 65 };
  }

  /* ---- the rock of the cirque from OpenStreetMap (ODbL, 15. 12. 2026; tools/balea/skale.py): the scree and the bare rock (natural=scree,
     bare_rock: the cirque's headwall under the ridge, the slopes over the valley; OpenStreetMap's polygons from the CORINE land cover) and the
     walls (natural=cliff, arete: the ridge from the Paltinu to the Iezerul's saddle, the crags over the lake). Game metres; the polygons'
     outlines, the walls' lines, [kind (0 cliff, 1 arete), x, z, ...] ---- */
  const SCREE = [
    [-2174, 2481, -2190, 2451, -2155, 2464, -2096, 2433, -2151, 2480, -2162, 2517, -2119, 2541, -2074, 2501, -2138, 2479, -2090, 2439, -1988, 2396, -1954, 2500, -1973, 2541, -1892, 2548, -1878, 2490, -1905, 2442, -1898, 2395, -1868, 2361, -1910, 2312, -1879, 2279, -1970, 2337, -1964, 2361, -2039, 2379, -2150, 2454, -2246, 2426, -2213, 2467],
    [-1515, 1348, -1480, 1344, -1524, 1199, -1471, 1009, -1312, 854, -1209, 825, -1118, 710, -1076, 705, -1028, 741, -1130, 881, -1128, 944, -1024, 982, -947, 906, -966, 821, -925, 800, -830, 897, -806, 1018, -713, 1061, -587, 1047, -462, 1125, -495, 1178, -638, 1233, -685, 1304, -655, 1406, -657, 1500, -692, 1605, -742, 1644, -758, 1688, -852, 1711, -963, 1774, -1202, 1770, -1235, 1752, -1230, 1721, -1269, 1717, -1120, 1421, -1106, 1310, -1121, 1269, -1160, 1251, -1207, 1271, -1385, 1506, -1417, 1653, -1573, 1756, -1633, 1886, -1747, 2026, -1848, 2107, -1846, 2139, -1876, 2142, -1852, 2182, -1864, 2220, -1922, 2205, -1875, 2251, -1879, 2279, -1970, 2337, -1964, 2361, -2039, 2379, -2150, 2454, -2246, 2426, -2381, 2227, -2338, 2206, -2236, 2277, -2175, 2232, -2153, 2155, -2303, 1930, -2348, 1817, -2385, 1564, -2311, 1431, -2253, 1410, -2186, 1467, -2062, 1469, -1987, 1395, -1883, 1399, -1797, 1350, -1775, 1274, -1784, 1188, -1722, 1101, -1683, 1093, -1592, 1141, -1573, 1184, -1598, 1272, -1698, 1275, -1705, 1333, -1638, 1355],
    [-210, 1026, -172, 999, -148, 1022, -147, 1102, -121, 1118, -83, 1117, -15, 1067, 109, 1051, 219, 1136, 297, 1151, 408, 1081, 464, 933, 561, 918, 620, 956, 532, 1016, 530, 1053, 583, 1211, 572, 1250, 398, 1245, 296, 1335, -152, 1420, -275, 1424, -366, 1388, -371, 1281, -455, 1203, -362, 1172, -373, 1114, -252, 1068],
    [1628, 1255, 1589, 1283, 1528, 1268, 1415, 1156, 1408, 1090, 1450, 1023, 1565, 1003, 1747, 1019, 1773, 969, 1676, 879, 1641, 792, 1666, 714, 1653, 659, 1614, 633, 1619, 598, 1589, 524, 1489, 505, 1466, 456, 1492, 406, 1518, 383, 1650, 385, 1779, 279, 1803, 300, 1820, 532, 1836, 551, 1868, 525, 1977, 236, 2030, 258, 2033, 399, 2073, 422, 2117, 347, 2153, 359, 2247, 315, 2270, 290, 2252, 247, 2283, 162, 2342, 133, 2389, 134, 2462, 175, 2444, 394, 2411, 422, 2431, 537, 2411, 599, 2260, 704, 2097, 681, 2082, 698, 2121, 755, 2114, 783, 1957, 892, 1848, 928, 1850, 972, 1879, 1043, 2294, 1012, 2298, 1077, 2199, 1146, 2016, 1178, 1894, 1133, 1714, 1173, 1649, 1215],
    [1721, 1306, 1816, 1340, 2019, 1309, 2101, 1399, 2174, 1566, 2138, 1613, 1990, 1617, 1916, 1578, 1761, 1662, 1642, 1672, 1611, 1640, 1608, 1535, 1661, 1473, 1631, 1391]];
  const CLIFFS = [
    [0, [-869, 628, -915, 635, -928, 659, -908, 678, -911, 708, -957, 694, -930, 727, -954, 737]],
    [0, [-1425, 1504, -1480, 1649, -1606, 1753, -1735, 1910, -1855, 2006, -1920, 2266, -2091, 2411, -2261, 2506, -2386, 2517, -2571, 2562, -2755, 2682, -2846, 2771, -2930, 2920, -3004, 2982, -3329, 3067, -3392, 3133, -3488, 3179]],
    [0, [27, 1345, -192, 1396, -288, 1374, -345, 1376, -377, 1367, -400, 1376]],
    [1, [1464, 854, 1491, 876, 1572, 887, 1618, 903, 1692, 947, 1713, 979, 1741, 986]],
    [0, [425, 1116, 336, 1161, 328, 1191, 304, 1224, 324, 1290, 305, 1287, 275, 1304, 206, 1291, 163, 1316, 136, 1306, 101, 1324, 80, 1324, 29, 1285, -39, 1297, -89, 1271, -139, 1309, -293, 1308, -334, 1316]],
    [0, [-353, 1295, -356, 1267, -389, 1235, -413, 1187, -435, 1176]]];

  /* ---- the paths from OpenStreetMap (ODbL, 15. 12., with the lower part 24. 12. 2026; tools/balea/poti.py): highway=path, footway, steps, track, service (not the parking aisles) within ~480 m of the road
     (the hikers' paths up to the ridge and round the lake, the old works' tracks), without the tunnel's and the bridges' pieces; Douglas-Peucker
     1.5 m. [kind (0 path, 1 faint path: trail_visibility or informal, 2 track, 3 paved footway, 4 asphalt service lane, 5 gravel driveway), x, z, ...] in game metres ---- */
  const PATHS = [
    [0, -443.2, 1165.7, -439.8, 1163.3, -428.6, 1165.1, -421.9, 1170.6, -416.0, 1171.6, -413.9, 1169.5, -421.4, 1159.5, -428.5, 1155.8, -428.9, 1149.5, -403.9, 1151.9, -389.2, 1155.9, -383.7, 1153.7, -404.9, 1119.3, -414.1, 1094.6, -410.8, 1085.3, -414.1, 1071.3, -411.9, 1048.2, -400.9, 1040.9],
    [0, 375.4, 690.6, 382.4, 683.5, 403.0, 682.0, 423.6, 671.7, 419.5, 686.5, 430.2, 683.2, 429.0, 691.2, 434.4, 689.4, 438.7, 693.1, 433.9, 698.8, 438.7, 699.0, 438.3, 705.2, 453.7, 696.3, 456.4, 728.1, 453.3, 732.1, 458.6, 734.0, 458.3, 743.1, 464.2, 747.3, 464.8, 758.6, 461.4, 766.0, 469.1, 771.7, 467.6, 776.9, 475.3, 778.5, 471.2, 782.4, 465.6, 797.6, 479.0, 804.8, 502.2, 801.4, 501.3, 809.3, 504.7, 812.2, 528.1, 816.2, 530.6, 820.8, 528.7, 828.1, 516.5, 837.6, 513.8, 842.3, 513.9, 850.6, 516.7, 856.2, 539.7, 854.5, 554.0, 851.0, 557.3, 852.7, 557.3, 875.4, 560.0, 880.8, 563.8, 882.3, 566.7, 880.5, 571.4, 873.1, 590.3, 855.7, 597.2, 850.4, 601.9, 850.5, 605.4, 865.4, 612.8, 875.4, 620.4, 895.3, 620.8, 914.6, 625.5, 938.5],
    [3, 339.4, 716.0, 317.9, 734.0],
    [0, -58.9, 867.1, -61.2, 830.8, -60.9, 777.6, -55.8, 771.2],
    [0, 375.4, 690.6, 376.0, 709.8, 384.8, 740.3, 396.4, 764.2, 395.0, 783.5, 402.0, 793.3, 399.1, 806.5, 405.3, 838.5, 414.8, 856.4, 416.2, 877.0, 414.1, 889.3, 418.0, 924.7, 415.9, 937.3, 397.3, 967.4, 389.1, 999.1, 375.5, 1038.4, 336.9, 1097.4, 301.3, 1117.2, 280.6, 1132.2, 271.8, 1146.6, 250.3, 1155.3, 234.9, 1165.5, 212.7, 1186.8, 177.0, 1196.2, 160.5, 1205.3, 119.5, 1216.4],
    [0, 119.5, 1216.4, 103.3, 1227.4, 54.6, 1234.9, 39.3, 1241.1, 23.8, 1240.5, 9.9, 1247.0, -27.2, 1250.5, -78.9, 1260.6, -126.0, 1264.5, -151.3, 1270.1, -184.6, 1269.4, -197.1, 1263.7, -214.1, 1261.5, -277.8, 1239.3, -299.4, 1219.9, -343.3, 1200.6, -368.0, 1184.6, -373.4, 1193.6, -377.7, 1186.6, -391.5, 1179.1, -411.4, 1179.2, -443.2, 1165.7],
    [0, 196.2, 609.2, 197.6, 624.4, 205.2, 641.5, 204.6, 651.5, 198.2, 664.4],
    [0, 836.3, 226.5, 816.1, 233.9],
    [0, -6.9, 865.4, 26.0, 849.6, 60.4, 842.9, 68.4, 834.3, 72.5, 822.8, 72.6, 815.4, 69.9, 809.2, 129.6, 744.0, 140.9, 743.5, 176.5, 750.6, 187.8, 747.2, 200.4, 738.1, 217.2, 714.9, 220.1, 703.8, 217.0, 693.6, 207.2, 684.4, 208.3, 672.0, 214.0, 660.9],
    [0, -400.9, 1040.9, -416.4, 1020.0, -440.5, 1014.3, -466.9, 997.9, -482.1, 996.7, -498.7, 998.8, -509.1, 1002.7],
    [0, -523.3, 959.4, -516.5, 955.3, -491.9, 921.7, -490.5, 904.4, -508.2, 855.3, -520.7, 838.5, -526.0, 825.4, -533.6, 819.9],
    [0, -48.0, 885.0, -6.9, 865.4],
    [1, 795.0, 137.7, 802.1, 125.7, 812.3, 117.1, 826.8, 111.1, 856.5, 83.2],
    [0, 795.0, 137.7, 773.4, 140.7, 764.7, 147.0, 737.0, 154.6, 728.5, 164.5, 700.3, 187.9, 686.0, 229.5, 675.9, 238.5, 660.8, 267.8, 654.0, 291.2, 634.2, 315.3, 630.0, 328.8, 627.8, 357.2, 632.3, 368.2, 630.1, 388.2, 625.2, 402.1, 628.1, 440.5, 621.9, 452.8, 602.5, 471.5, 563.4, 494.0, 541.9, 517.3, 535.6, 532.3, 528.9, 541.3, 512.4, 549.5, 499.8, 558.9, 478.6, 568.0, 462.8, 581.3, 444.6, 605.5, 420.7, 628.0, 410.5, 648.3, 385.6, 669.7, 375.4, 690.6],
    [0, -202.6, 813.1, -205.1, 806.1, -244.9, 773.1, -272.9, 739.7, -274.2, 706.8, -250.7, 657.6, -242.8, 651.3, -236.1, 632.5, -206.4, 590.4, -196.3, 558.3, -194.7, 531.4, -173.9, 537.0, -157.0, 534.7, -159.5, 517.4, -151.1, 503.9],
    [4, -55.8, 817.7, -43.3, 814.8, -37.8, 810.7, -17.6, 775.9, -12.7, 771.5, -7.2, 768.6, 3.4, 767.9, 34.5, 776.4, 60.0, 758.5, 129.5, 723.8, 163.5, 683.1, 172.2, 676.1, 198.2, 664.4, 233.5, 658.5],
    [0, 862.0, -102.3, 854.9, -93.1, 836.1, -78.5, 851.2, -49.7, 862.0, -56.0, 863.7, -64.3],
    [0, 346.4, 700.7, 375.4, 690.6],
    [4, 233.5, 658.5, 261.9, 656.4, 294.1, 660.2],
    [4, 306.4, 663.1, 329.0, 666.6],
    [4, -23.4, 680.6, -22.0, 761.2, -17.6, 775.9],
    [0, 282.1, 591.1, 271.4, 594.7, 266.3, 599.2, 258.8, 614.9, 246.6, 631.8, 212.7, 654.8, 206.8, 662.4],
    [0, -400.9, 1040.9, -393.6, 1043.3, -387.9, 1050.6, -386.2, 1066.6, -379.9, 1066.8, -375.8, 1076.0, -358.0, 1077.1, -352.0, 1068.2, -352.2, 1057.4, -343.6, 1041.6, -339.4, 1019.7, -330.3, 1013.3, -295.2, 1019.6, -284.8, 1018.8, -272.7, 1009.6, -245.9, 1016.2, -232.9, 1015.0, -223.9, 1010.8, -216.4, 1000.0, -226.2, 968.9, -225.4, 962.8, -220.8, 958.7, -196.3, 951.8, -196.2, 938.7, -175.3, 919.1, -163.0, 919.9],
    [0, 38.3, 1390.5, 7.0, 1378.2, -31.9, 1381.9, -84.5, 1392.0],
    [0, -313.7, -828.3, -317.9, -890.4, -327.4, -915.4, -334.7, -944.1, -350.3, -967.4, -358.1, -989.3, -363.3, -1008.9, -365.8, -1052.7, -383.2, -1117.5, -388.7, -1124.5, -390.3, -1154.4],
    [2, -303.2, -461.2, -303.1, -447.1, -297.4, -438.8, -294.9, -426.0, -297.8, -409.9, -296.5, -396.0, -285.4, -331.9, -280.6, -318.7, -268.6, -301.3, -254.1, -258.3, -245.2, -213.1, -241.0, -167.1, -243.4, -110.8, -225.9, -84.6, -219.1, -54.0, -219.0, -30.5, -223.6, -11.7, -221.1, 4.4],
    [2, -241.0, -167.1, -259.7, -215.0, -316.6, -305.9, -335.7, -346.3, -367.7, -386.4],
    [2, -241.0, -167.1, -233.6, -143.7, -192.5, -103.8, -163.5, -55.5],
    [2, -230.2, -258.5, -220.6, -231.9, -214.9, -152.8, -211.6, -140.3, -192.5, -103.8],
    [2, -230.2, -258.5, -210.8, -240.8, -185.6, -174.3, -163.3, -145.3, -104.0, -92.8, -63.7, -68.6],
    [0, -285.2, 132.5, -294.3, 130.2, -313.3, 130.4, -318.8, 125.0, -335.5, 125.2, -335.0, 115.0, -320.0, 105.0, -316.2, 96.8, -310.4, 101.8, -279.4, 76.8, -277.3, 68.8, -278.8, 49.9, -287.5, 41.8, -287.3, 31.6, -283.4, 23.4, -271.9, 28.9, -252.4, 17.8, -236.5, -17.4, -219.0, -30.5],
    [2, -151.1, 503.9, -176.0, 471.6, -198.2, 426.1, -204.1, 379.8, -213.5, 352.1, -212.2, 301.8, -229.6, 254.9, -224.2, 220.7, -230.6, 193.4, -285.2, 132.5],
    [2, -379.6, 184.1, -371.0, 197.5, -362.4, 200.0, -336.1, 197.1, -312.8, 200.0, -298.8, 213.7, -260.8, 218.5, -255.7, 224.2, -252.6, 238.3, -257.0, 268.6, -241.7, 321.8, -219.1, 365.8, -195.1, 388.1, -178.7, 433.7, -171.3, 443.7, -166.0, 448.6, -156.1, 452.3, -141.3, 453.9],
    [2, -393.2, 301.5, -395.1, 291.1, -406.2, 280.1, -446.5, 256.1, -455.5, 236.3, -462.7, 205.6, -461.6, 200.6, -435.2, 234.0, -425.8, 238.1, -433.2, 226.3, -444.2, 124.3, -439.8, 112.8, -432.9, 122.4, -432.3, 165.6, -422.7, 196.4, -408.5, 216.2, -376.9, 231.1, -367.0, 230.0, -327.7, 246.3, -322.3, 257.7, -326.5, 278.0, -340.0, 296.1, -337.3, 308.4, -279.8, 388.7, -246.1, 407.0, -182.9, 482.5, -163.9, 500.2, -151.1, 503.9],
    [0, -303.2, -461.2, -298.1, -488.9, -287.8, -490.1, -281.3, -484.0, -277.7, -484.3, -277.3, -489.2, -298.7, -555.0, -304.4, -701.2, -314.5, -708.9, -317.3, -717.8, -313.4, -742.2, -319.2, -782.4, -315.4, -800.8, -313.7, -828.3],
    [0, 371.0, 599.3, 371.7, 591.0, 378.2, 582.9, 397.8, 565.8, 402.1, 565.9, 406.8, 562.6, 408.9, 556.2, 406.8, 542.4, 411.4, 528.0, 417.6, 512.6, 426.5, 507.1],
    [0, 140.5, 214.0, 149.9, 217.8, 179.1, 238.1, 176.6, 242.0, 121.9, 257.4, 118.8, 260.4, 120.3, 266.9, 155.9, 287.8, 158.0, 293.9, 156.6, 297.6, 143.7, 307.4, 146.6, 314.9, 173.4, 320.3, 197.6, 313.8, 202.7, 304.6, 206.1, 304.4, 207.8, 312.3, 209.1, 308.2, 211.9, 308.8, 210.7, 318.5, 213.1, 324.4, 221.8, 335.4, 244.4, 355.8, 278.4, 371.7, 302.9, 378.6, 322.0, 377.6, 357.7, 384.5, 385.4, 383.8, 401.1, 396.5, 405.0, 404.4, 406.5, 418.3, 411.1, 424.6, 419.9, 425.2, 420.6, 429.8],
    [0, 795.0, 137.7, 809.9, 144.3, 820.3, 145.7, 812.7, 176.5, 816.1, 233.9],
    [2, -268.6, -301.3, -230.2, -258.5],
    [2, -303.2, -461.2, -305.5, -484.2, -315.6, -504.8, -350.3, -546.1, -367.0, -599.5, -399.7, -654.9, -401.1, -738.7, -414.9, -819.4],
    [0, 211.9, 308.8, 219.4, 306.7, 235.0, 324.8, 255.4, 327.8, 276.4, 327.3, 292.9, 322.3, 332.7, 318.2, 337.4, 328.9, 368.0, 352.0, 381.3, 354.8, 382.1, 378.7, 388.3, 385.0],
    [0, 420.6, 429.8, 419.7, 454.5, 426.2, 463.1, 442.8, 473.1, 435.9, 486.8],
    [0, 342.5, 657.9, 353.9, 650.4, 364.5, 631.4, 369.7, 613.6, 369.1, 602.9, 371.0, 599.3],
    [4, 329.0, 666.6, 336.5, 669.9, 342.4, 678.1, 346.4, 700.7],
    [4, 346.4, 700.7, 339.4, 716.0],
    [0, 435.9, 486.8, 463.5, 488.8, 466.3, 490.9, 456.3, 505.0, 449.7, 521.2, 407.7, 569.6, 403.7, 570.0, 400.7, 565.9],
    [1, 863.4, -89.8, 862.0, -102.3],
    [2, -138.7, 834.9, -127.4, 832.1, -118.7, 837.0],
    [0, -221.0, 984.9, -229.8, 982.9, -244.9, 959.5, -235.2, 869.9, -223.1, 833.6, -218.1, 828.6, -210.5, 830.2],
    [5, -138.5, 910.3, -139.1, 896.4, -134.4, 869.6, -138.7, 834.9, -152.3, 829.4, -162.0, 829.4, -173.5, 835.1, -180.2, 835.3, -186.1, 831.5, -188.8, 825.1, -186.5, 810.5, -187.0, 808.0, -191.4, 806.6, -202.6, 813.1, -210.5, 830.2],
    [5, -163.0, 919.9, -158.1, 914.9, -138.5, 910.3, -118.0, 917.8, -93.9, 918.2, -86.4, 916.1, -70.0, 905.4],
    [0, 123.2, 620.5, 161.5, 638.2, 173.0, 638.3, 204.6, 651.5],
    [0, 342.5, 657.9, 355.9, 660.6, 361.8, 664.8, 366.4, 664.3, 380.4, 647.2, 385.1, 630.8, 383.3, 621.2, 371.0, 599.3],
    [0, 329.0, 666.6, 342.5, 657.9],
    [1, 339.4, 716.0, 352.9, 731.1, 354.1, 739.7, 345.9, 761.6, 339.7, 771.2, 330.4, 776.5, 326.6, 792.7, 327.3, 808.5, 318.4, 840.7, 305.0, 874.2, 303.1, 888.4, 284.0, 907.8, 260.0, 922.5, 227.3, 962.3, 198.9, 978.1, 191.3, 998.7],
    [0, 180.6, 594.5, 177.9, 599.7, 178.3, 607.0, 188.0, 629.7, 189.2, 645.3],
    [5, -70.0, 905.4, -56.0, 896.8, -48.0, 885.0],
    [1, 888.9, 336.2, 893.1, 345.9, 890.2, 376.3, 894.5, 382.3, 897.9, 426.4, 895.5, 435.7, 881.5, 449.2, 879.8, 454.4, 887.9, 477.5, 889.6, 495.4, 886.7, 504.6, 897.0, 524.4, 909.1, 557.8],
    [0, 151.4, 698.7, 171.8, 702.8, 183.2, 710.5],
    [0, 764.7, 147.0, 772.1, 159.6, 779.5, 180.1, 793.9, 237.9, 800.5, 244.2, 811.3, 240.7, 816.1, 233.9],
    [0, 79.6, 748.8, 96.0, 752.2, 110.3, 765.1],
    [0, 79.6, 748.8, 71.4, 769.5, 69.9, 809.2],
    [0, 69.9, 809.2, 47.0, 825.8, 26.0, 849.6],
    [1, 1.7, 861.3, 7.9, 877.2, 7.0, 881.7, -1.6, 887.2, -14.0, 925.7, -7.1, 925.7, 3.6, 956.3, -1.2, 956.8, -0.6, 973.4, -29.4, 1005.2, -31.8, 1016.8, -40.5, 1020.2, -55.4, 1018.3, -64.2, 1022.2, -87.8, 1003.3, -98.5, 1005.0, -107.7, 1002.3, -128.2, 989.8, -136.4, 990.4, -149.4, 979.7, -147.7, 975.2, -151.4, 938.9, -148.3, 935.1, -126.0, 930.1, -118.0, 917.8],
    [0, 23.7, 850.7, 29.5, 860.3, 41.7, 864.1, 63.7, 857.0, 71.1, 858.7, 89.2, 857.5, 98.9, 851.1],
    [0, 60.4, 842.9, 53.9, 859.7, 62.3, 871.6, 66.2, 884.3, 81.1, 894.2, 87.8, 904.4, 89.8, 912.7],
    [0, 60.4, 842.9, 75.3, 845.0, 83.1, 856.9],
    [0, 98.1, 753.4, 129.6, 744.0],
    [0, 196.7, 605.2, 196.2, 609.2],
    [1, -96.1, 1025.4, -113.6, 998.0],
    [1, 816.1, 233.9, 826.9, 220.9],
    [0, 513.8, 842.3, 487.0, 816.7, 479.0, 804.8]];
  const SCREE_BB = SCREE.map(p => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); } return [x0, x1, z0, z1]; });
  function inScree(x, z) {   // inside one of the scree polygons (even-odd)
    for (let q = 0; q < SCREE.length; q++) { const b = SCREE_BB[q]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      const p = SCREE[q], n = p.length; let ins = false;
      for (let a = 0, c = n - 2; a < n; c = a, a += 2) { const xa = p[a], za = p[a + 1], xc = p[c], zc = p[c + 1]; if ((za > z) !== (zc > z) && x < xa + (z - za) / (zc - za) * (xc - xa)) ins = !ins; }
      if (ins) return true; }
    return false;
  }
  const CL = { d: 0, x: 0, z: 0, ux: 1, uz: 0 };
  function cliffAt(x, z) {   // the nearest wall: its distance, the nearest point on it, its direction there (CL, reused)
    let best = 1e9;
    for (const [, p] of CLIFFS) for (let a = 0; a + 3 < p.length; a += 2) { const ax = p[a], az = p[a + 1], dx = p[a + 2] - ax, dz = p[a + 3] - az, l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(x - qx, z - qz);
      if (d < best) { best = d; const l = Math.sqrt(l2); CL.x = qx; CL.z = qz; CL.ux = dx / l; CL.uz = dz / l; } }
    CL.d = best; return CL;
  }
  // the ground by the road: the satellite's 10 m pixels there are half asphalt and the land cover calls them built, so the meadow between the
  // legs came out as grey gravel; where it is that grey (not the rock, the scree, the water or the snow) it is the meadow again, to 26 m past
  // the barrier, with a worn patch here and there
  // the pasture's own hue place by place (def.col, Sentinel-2: only its grass cells more than 24 m from the road, averaged over ~160 m): how far its
  // green and blue against its red lie from the whole valley's mean, HUE times as far (the measured spread is small: green over red ~1.07 at the start, ~1.14 at 1800-1850 m, ~1.09 at the end)
  const HUE = 2.4; let hueF = null;
  function hueAt(x, z) {
    const D = T.def.dem;
    if (!hueF || hueF.def !== T.def) {
      const b = atob(T.def.col.b64), n = D.nx * D.nz, A = new Float32Array(n * 3), F = new Float32Array(n * 2), m = [0, 0, 0]; let q = 0;
      for (let j = 0; j < D.nz; j++) { const [s, c] = D.rows[j]; for (let i = s; i < s + c; i++, q += 2) { const v = b.charCodeAt(q) * 256 + b.charCodeAt(q + 1), X = D.x0 + i * D.cell, Z = D.z0 + j * D.cell; if (API.vrLC(X, Z) !== 0 || vrDist(X, Z) < 24) continue;
        const k = (j * D.nx + i) * 3; A[k] = (v >> 11) / 31; A[k + 1] = (v >> 5 & 63) / 63; A[k + 2] = (v & 31) / 31; for (let e = 0; e < 3; e++) m[e] += A[k + e]; } }
      for (let j = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++) { let R = m[0] * 1e-4, G = m[1] * 1e-4, B = m[2] * 1e-4;   // (a cell with no grass near it: the mean)
        for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const a = i + u, c = j + v; if (a < 0 || c < 0 || a >= D.nx || c >= D.nz) continue; const k = (c * D.nx + a) * 3; R += A[k]; G += A[k + 1]; B += A[k + 2]; }
        const k = (j * D.nx + i) * 2; F[k] = (G / R) / (m[1] / m[0]) - 1; F[k + 1] = (B / R) / (m[2] / m[0]) - 1; }
      hueF = { def: T.def, F };
    }
    const u = Math.max(0, Math.min(D.nx - 1.001, (x - D.x0) / D.cell)), v = Math.max(0, Math.min(D.nz - 1.001, (z - D.z0) / D.cell)), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, F = hueF.F, k = (j * D.nx + i) * 2, l = k + D.nx * 2;
    const f = (e) => Math.max(-0.16, Math.min(0.16, HUE * ((F[k + e] * (1 - a) + F[k + 2 + e] * a) * (1 - c) + (F[l + e] * (1 - a) + F[l + 2 + e] * a) * c)));
    return [f(0), f(1)];
  }
  const meadow = (x, z, C, dd) => {
    if (!(dd < 26)) return; const lc = API.vrLC(x, z); if (lc === 4 || lc === 5) return;
    let f = Math.min(1, (26 - dd) / 10);   // (the land cover's bare ground (7) this near is the road's own asphalt in its 10 m pixels, unless OpenStreetMap maps scree there)
    if (lc === 7) { if (inScree(x, z)) return; f = Math.min(f, (24 - vrDist(x, z)) / 8); } if (f <= 0) return;
    const mx = Math.max(C[0], C[1], C[2]), mn = Math.min(C[0], C[1], C[2]); if (mn > 0.72 || mx < 0.05) return;
    const gr = Math.max(1 - Math.max(0, (mx - mn) / mx - 0.2) / 0.16, Math.min(1, (C[0] - C[1]) / mx * 12)); if (gr <= 0) return;
    const w = hash2(Math.round(x / 9) + 811, Math.round(z / 9)) < 0.1 ? 0.35 : 1, k = Math.min(1, gr) * f * w, l = Math.max(0.82, Math.min(1.08, mx / 0.47));
    const h = hueAt(x, z);
    C[0] += (0.4 * l * (1 - 0.6 * h[0]) - C[0]) * k; C[1] += (0.465 * l * (1 + 0.4 * h[0]) - C[1]) * k; C[2] += (0.295 * l * (1 + h[1] - 0.6 * h[0]) - C[2]) * k;
  };
  const hash2 = (i, j) => { let h = (i * 374761393 + j * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function demSlope(x, z) { const D = API.vrDem; return Math.hypot(D(x + 16, z) - D(x - 16, z), D(x, z + 16) - D(x, z - 16)) / 32; }
  // the land cover (16 m cells: the shared builder's ground colours, plants and stones read it) under OpenStreetMap's rock: its grass, where
  // the slope is steep, bare rock (4); less steep, scree (7, in patches); under the walls the rock, below them the scree fanning out; the
  // flat floors of the cirque stay pasture, the road's own 25 m too
  function rockCover(P) {
    const L = P.L, lc = P.lc; let nR = 0, nS = 0;
    for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) {
      const k = j * L.nx + i; if (lc[k] !== 0) continue;
      const x = L.x0 + (i + 0.5) * L.cell, z = L.z0 + (j + 0.5) * L.cell; if (vrDist(x, z) < 25) continue;
      const sc = inScree(x, z), cl = cliffAt(x, z); if (!sc && cl.d > 40) continue;
      const sl = demSlope(x, z), r = hash2(i, j); let c = 0;
      if (cl.d < 12 && sl > 0.35) c = 4;
      else if (cl.d < 40 && API.vrDem(x, z) < API.vrDem(cl.x, cl.z) - 3 && r < 0.75) c = 7;
      else if (sc && sl > 0.75) c = 4;
      else if (sc && sl > 0.4 && r < 0.7) c = 7;
      if (c) { lc[k] = c; if (c === 4) nR++; else nS++; }
    }
    st.lcRock = nR; st.lcScree = nS;
  }

  /* ---- before the terrain: out of the shared builder's buildings the ones drawn here (all of them); the room of the small things ---- */
  LOOK.pre = ({ P, exclPush, blds }) => {
    PP = P; own = blds.splice(0, blds.length);
    exclPush(METEO[0], METEO[1], 7); exclPush(CROSS[0], CROSS[1], 2); exclPush(GATE[0], GATE[1], 3);
    for (const [x, z] of MASTS) exclPush(x, z, 4);
    for (const [x, z] of TABLES) exclPush(x, z, 3);
    exclPush(KIOSK[0], KIOSK[1], 11); exclPush((BRIDGE[0][0] + BRIDGE[1][0]) / 2, (BRIDGE[0][1] + BRIDGE[1][1]) / 2, 8);
    for (const { o } of PARKS) {   // (nothing grows or lies on the car parks and the lay-bys)
      for (let x = -81; x < 25; x += 6) for (let z = 819; z < 969; z += 6) if (inPoly(o, x, z)) exclPush(x, z, 4.5); }
    for (const q of PATHS) if (q[0] === 4 || q[0] === 2) for (let k = 1; k + 3 < q.length; k += 2) { const dx = q[k + 2] - q[k], dz = q[k + 3] - q[k + 1], m = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 4));   // (nor on the lanes and the tracks in sight of the road)
      for (let i = 0; i < m; i++) { const x = q[k] + dx * i / m, z = q[k + 1] + dz * i / m; if (vrDist(x, z) < 120) exclPush(x, z, q[0] === 4 ? 2.8 : 1.6); } }
    for (const [s, sd] of LAYBYS) for (const u of [-8, -4, 0, 4, 8]) { const i = Math.round((T.startS + s + u) / T.ds); exclPush(T.px[i] + T.nx[i] * sd * (T.w + 2), T.pz[i] + T.nz[i] * sd * (T.w + 2), 3); }
    st = { ropes: 0, tracks: 0, sharedBlocks: 0, stones: 0, culverts: 0, spruce: 0, mugo: 0, juniper: 0, rose: 0, huts: 0, stalls: 0, big: 0, station: 0, chalets: 0, balconies: 0, kiosk: 0, parapet: 0, bridge: 0, boulders: 0,
      meteo: 0, fencePosts: 0, masts: 0, tables: 0, brook: 0, cascade: 0, decks: 0, piers: 0,
      paths: 0, gravel: 0, tufts: 0, tussocks: 0, tall: 0, verge: 0, crags: 0, cragsRock: 0, cragsWall: 0, ribs: 0, blocks: 0, bedRocks: 0, brookM: 0, lcRock: 0, lcScree: 0, farRock: 0 };
    BEDS = []; P.gul = P.gul.filter(g => { const B = bedOf(g); if (B) BEDS.push(B); return !B; });
    { const was = P.hfix; P.hfix = (x, z, h, dd) => bedFix(x, z, slopeFix(P, x, z, was ? was(x, z, h, dd) : h, dd), dd); }
    // (the terrain grid is filled lazily and the shared builder has read some of it already: those cells around the beds and the slope are read again)
    const G = P.G, C = API.VRC;
    for (const B of BEDS.concat(slopeBox())) for (let j = Math.max(0, Math.floor((B.z0 - G.z0) / C)); j <= Math.min(G.nz - 1, Math.ceil((B.z1 - G.z0) / C)); j++)
      for (let i = Math.max(0, Math.floor((B.x0 - G.x0) / C)); i <= Math.min(G.nx - 1, Math.ceil((B.x1 - G.x0) / C)); i++) G.h[j * G.nx + i] = NaN;
    rockCover(P);   // (the cirque's rock and scree of OpenStreetMap in the land cover, before the terrain's colours)
  };
  // the cable's top station is drawn here: the shared builder leaves out its plain box there (js/world-prelaz.js, the cable car's ends)
  LOOK.ownSt = (x, z) => Math.hypot(x - STN.end[0], z - STN.end[1]) < 15;

  /* ---- the plants' own shapes (js/world-prelaz.js places them: L.treeGeo's kinds and its tufts' mesh). brushGeo: a unit shrub, 1 high and 1
     wide, as the camera sees a thicket of dwarf pine: low domes grown into one another, each of overlapping sprays of shoots, the rim and the top
     uneven, dark in the hollows and at the foot, a skirt into the ground; the shoots themselves are the picture's (iglMap, needles). tuftGeo: a unit tussock of the mat-grass and the fescue
     (Nardus stricta, Festuca airoides: the valley's meadows), n stiff thin blades from one foot, one triangle each and seen from both sides, a
     third of them last year's straw ---- */
  const geoOf = (p, n, c) => { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), 3)); return g; };
  const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // one shrub (1 across, -0.5 to `hi` high): B = its domes [x, z, radius, height, sprays]. In each a dark cone, over it the sprays like shingles: a branch's
  // end lifted off the dome, two faces, lit round like a cushion; its rim is cut out of the picture of shoots (needles below), so no edge is a line.
  // bgU: the place on that picture (in widths) and in the spray (-1 to 1; 0, 0: never cut); bgS: the light that gets there (the colours only give the hue)
  function brushGeo(B, seed, hi, dark, mid, tip) {
    const R = rng(seed), p = [], nn = [], cc = [], uu = [], ss = [], TA = Math.PI * 2, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const put = (...L) => { for (const [v, n, c, u, q] of L) { p.push(...v); nn.push(...n); cc.push(...c); uu.push(...u); ss.push(q); } }, at = ([bx, bz, r, h], x, z) => h * (1 - Math.pow(Math.min(1, Math.hypot(x - bx, z - bz) / r), 2.6));
    B.forEach((D, j) => { const [bx, bz, r, h, n] = D, a0 = R() * TA, foot = k => { const a = a0 + k / 6 * TA, c = Math.cos(a), s = Math.sin(a); return [[bx + c * r * 0.84, -0.5, bz + s * r * 0.84], unit([c, 0.5, s]), dark, [c * r, s * r, 0, 0], 0.3]; };
      for (let k = 0; k < 6; k++) put([[bx, h * 0.84, bz], [0, 1, 0], dark, [0, 0, 0, 0], 0.3], foot(k + 1), foot(k));
      for (let k = 0; k < n; k++) { const f = Math.sqrt((k + 0.35) / n), t = a0 + k * 2.39996 + 0.6 * (R() - 0.5), d = r * f, c = Math.cos(t), s = Math.sin(t), x = bx + c * d, z = bz + s * d, y = at(D, x, z), w = r * (1.75 / Math.sqrt(n)) * (0.8 + 0.45 * R()), q = R() * TA, lv = 0.82 + 0.36 * R(), o = [R() * 8, R() * 8];
        const over = Math.max(0, ...B.map((E, i) => i === j ? 0 : at(E, x, z) - y)); if (over > 0.16) continue;   // (inside another dome)
        const m = -h * 2.6 * Math.pow(f, 1.6) / r * (0.5 + 0.25 * R()), T1 = unit([c, m * 0.33, s]), T2 = [-s, 0, c], N = [T1[1] * -c, Math.hypot(T1[0], T1[2]), T1[1] * -s], C = mix(mid, tip, Math.max(0, Math.min(1, (y / h - 0.35) * 1.5))), low = Math.min(1, over * 5 + Math.max(0, 0.25 - y) * 1.6);
        const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const a = u * Math.cos(q) - v * Math.sin(q), b = u * Math.sin(q) + v * Math.cos(q);   // (a: outwards, b: across)
          return [[x + (T1[0] * a + T2[0] * b) * w, y + 0.03 + T1[1] * a * w * 3, z + (T1[2] * a + T2[2] * b) * w], unit([N[0] + 0.95 * (T1[0] * a + T2[0] * b), N[1] + 0.12, N[2] + 0.95 * (T1[2] * a + T2[2] * b)]), C, [o[0] + u * w, o[1] + v * w, u, v], lv * (1 - 0.72 * Math.min(1, 0.75 * low + Math.max(0, -0.6 * a)))]; });
        put(P[0], P[2], P[1], P[0], P[3], P[2]); } });
    let top = 0; for (let k = 1; k < p.length; k += 3) top = Math.max(top, p[k]); for (let k = 1; k < p.length; k += 3) p[k] = p[k] > 0 ? p[k] * hi / top : Math.max(-0.5, p[k]);   // (exactly `hi` high: js/world.js IChunks and js/world-zivali.js take the shrubs over 3.2 m for trees, the herds' glades hang on that)
    const g = geoOf(p, nn, cc); g.setAttribute('bgU', new THREE.BufferAttribute(new Float32Array(uu), 4)); g.setAttribute('bgS', new THREE.BufferAttribute(new Float32Array(ss), 1)); return g;
  }
  // one tussock of mat-grass: broad blades, each a hand-wide bunch of leaves (the camera sees ~28 pixels a metre by the car: a single leaf not at all),
  // the inner ones upright, the outer lying, dark at the foot, the tips green or straw
  function tuftGeo(n, seed) {
    const R = rng(seed), p = [], nn = [], cc = [], la = R() * 6.2832, lx = Math.cos(la) * 0.16, lz = Math.sin(la) * 0.16;   // (la: the way the whole tuft leans)
    for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, t = k * 2.39996 + (R() - 0.5) * 1.6, c = Math.cos(t), s = Math.sin(t), r = (0.04 + 0.13 * Math.sqrt(f)) * (0.6 + 0.8 * R()), l = 0.05 + 0.28 * f * (0.5 + R()), h = (1 - 0.5 * f) * (0.7 + 0.36 * R()), w = 0.055 + 0.035 * R(), b = R() * 3.1416, u = Math.cos(b) * w, v = Math.sin(b) * w, q = 0.86 + 0.28 * R(), dry = R() < 0.42;
      p.push(c * r - u, -0.14, s * r - v, c * r + u, -0.14, s * r + v, c * (r + l) + lx * h, h, s * (r + l) + lz * h);
      const a = unit([c * 0.4, 1, s * 0.4]), b2 = unit([c * 0.6, 1, s * 0.6]), F = dry ? [0.25, 0.235, 0.15] : [0.19, 0.22, 0.12], E = (dry ? [0.47, 0.45, 0.3] : [0.35, 0.4, 0.215]).map(v => v * q); nn.push(...a, ...a, ...b2); cc.push(...F, ...F, ...E); }
    return geoOf(p, nn, cc);
  }
  // the shared tufts and flower cushions in these shapes, and more tussocks in clumps along both sides of the road, where the camera sees the ground from near
  // (a bridge's deck: the samples of the road on it)
  let DK = {}; const decksOf = (T) => { DK = {}; for (const [a, b] of T.def.bridges || []) for (let s = T.startS + a; s <= T.startS + b; s += T.ds / 2) DK[T.idx(s)] = 1; }, onDeck = (q) => q.i >= 0 && !!DK[q.i] && q.dd < 0.6;
  // the cable car's ropes (js/world-prelaz.js: three-sided rods of 12 cm): each rod's two ends drawn in to half their width about their middles
  function ropes(root) {
    for (const o of root.children) { const G = o.isMesh && !o.isInstancedMesh && o.geometry, c = G && G.attributes.color, p = G && G.attributes.position; if (!c || !p) continue;
      if (Math.abs(c.getX(0) - 0.12) > 0.012 || Math.abs(c.getY(0) - 0.12) > 0.012 || Math.abs(c.getZ(0) - 0.13) > 0.012 || p.count % 3) continue;
      const nv = p.count % 18 === 0 && !G.index ? 18 : 12; if (p.count % nv) continue;
      for (let r = 0; r < p.count; r += nv) { const E = [[], []];
        for (let k = 0; k < nv; k++) E[Math.hypot(p.getX(r + k) - p.getX(r), p.getY(r + k) - p.getY(r), p.getZ(r + k) - p.getZ(r)) < 0.3 ? 0 : 1].push(r + k);
        for (const e of E) { const u = new Map(); for (const i of e) u.set(p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3), i);
          if (u.size !== 3) continue; let x = 0, y = 0, z = 0; for (const i of u.values()) { x += p.getX(i) / 3; y += p.getY(i) / 3; z += p.getZ(i) / 3; }
          for (const i of e) p.setXYZ(i, x + (p.getX(i) - x) * 0.5, y + (p.getY(i) - y) * 0.5, z + (p.getZ(i) - z) * 0.5); st.ropes++; } }
      p.needsUpdate = true; }
  }
  // the shared stones by the road (faceted balls) as blocks of schist: a low slab with broken corners in the old one's box, two on a block's
  const blockGeo = (bb, seed, two) => {
    const B = new API.GB(), R = rng(seed), w = [1, 1, 1];
    slab(B, 0, 0, 0, 1, 1.2, 0.72, 0.3, 0.45, w, R); if (two) slab(B, 0.35, 0.5, 0.1, 0.62, 0.85, 0.5, 0.75, -0.4, w, R);
    const g = B.geometry(); g.computeBoundingBox(); const a = g.boundingBox, p = g.attributes.position, f = (v, a0, a1, b0, b1) => b0 + (v - a0) / ((a1 - a0) || 1) * (b1 - b0);
    for (let k = 0; k < p.count; k++) p.setXYZ(k, f(p.getX(k), a.min.x, a.max.x, bb.min.x, bb.max.x), f(p.getY(k), a.min.y, a.max.y, bb.min.y, bb.max.y), f(p.getZ(k), a.min.z, a.max.z, bb.min.z, bb.max.z));
    g.computeVertexNormals(); return g;
  };
  function plants(root, T, excluded, inLake, onSide, top) {
    let wM = null; const stones = new Set(), bus = tuftGeo(API.LOD.tier === 0 ? 9 : 13, 61), cus = API.ownRnd(() => API.btPlantGeo(1, true));
    const put = (o, g) => { const G = o.geometry; for (const a in G.attributes) if (!g.attributes[a]) G.deleteAttribute(a); for (const a in g.attributes) G.setAttribute(a, g.attributes[a]); G.setIndex(g.index); };
    // (each stone lies along the slope under it, not level with its lower edge in the air, and is longer one way or the other)
    const Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), NV = new THREE.Vector3(), M4 = new THREE.Matrix4(), TM = new THREE.Matrix4();
    const lay = (o) => { const A = o.instanceMatrix.array, h = (v) => { const w = Math.sin(v) * 43758.5453; return w - Math.floor(w); };
      for (let k = 0; k < o.count; k++) { const x = A[k * 16 + 12], y = A[k * 16 + 13], z = A[k * 16 + 14], a = x + o.position.x, b = z + o.position.z, s = Math.hypot(A[k * 16], A[k * 16 + 1], A[k * 16 + 2]), [gx, gz] = slopeAt(a, b, Math.max(0.5, 0.5 * s)), u = h(a * 12.9898 + b * 78.233), v = h(a * 39.346 + b * 11.135), w = 0.72 + 0.28 * u;
        M4.fromArray(A, k * 16).setPosition(0, 0, 0).scale(NV.set(v < 0.5 ? 1 : w, 0.75 + 0.4 * h(a * 7.13 + b * 3.37), v < 0.5 ? w : 1)); TM.makeRotationFromQuaternion(Q.setFromUnitVectors(UP, NV.set(-gx * 0.92, 1, -gz * 0.92).normalize())).multiply(M4).setPosition(x, y, z).toArray(A, k * 16); }
      o.instanceMatrix.needsUpdate = true; o.geometry.boundingSphere.radius += 0.6; for (const b of o.userData.vb || []) { b.min.y -= 1; b.max.y += 1; } o.userData.kamen = true; };
    const grey = (A) => { for (let k = 0; k < A.length; k += 3) { const l = (A[k] + A[k + 1] + A[k + 2]) / 3; A[k] = l * 0.6; A[k + 1] = l * 0.615; A[k + 2] = l * 0.62; } };   // (the stones: schist, not limestone)
    root.traverse(o => { if (!o.isInstancedMesh) return; if (o.material.customProgramCacheKey() === 'tuftWindCut') { wM = o.material; put(o, bus); st.tufts += o.count; const M = o.instanceMatrix.array; for (let k = 0; k < o.count; k++) { const q = vrNear(M[k * 16 + 12] + o.position.x, M[k * 16 + 14] + o.position.z); if (onDeck(q)) for (let j = 0; j < 11; j++) M[k * 16 + j] = 0; } } else if (o.geometry.attributes.position.count === 600) put(o, cus); else if (o.instanceColor && [99, 207, 297].includes(o.geometry.attributes.position.count)) { grey(o.instanceColor.array); stones.add(o.geometry); lay(o); } });
    const BG = new Map();   // (six shapes of each size, shared by the cells)
    for (const G of stones) { G.computeBoundingBox(); const q = G.boundingBox, two = G.attributes.position.count > 99, key = [two, st.stones++ % 6, ...[q.min, q.max].flatMap(v => [v.x, v.y, v.z].map(e => e.toFixed(3)))].join(); if (!BG.has(key)) { q.min.y -= 0.6 * (q.max.y - q.min.y); BG.set(key, blockGeo(q, LOOK.seed + 501 + BG.size, two)); } put({ geometry: G }, BG.get(key)); }   // (the foot under the turf; G keeps its ball round the whole cell: one round a single stone had three.js leave nearly all of them out)
    st.stoneShapes = BG.size;
    if (!wM) return; wM.side = THREE.DoubleSide;
    const P2 = PP.n2, R = rng(LOOK.seed + 433), few = API.LOD.tier === 0, ic = new API.IChunks(tuftGeo(few ? 9 : 13, 67), wM, 64), grp = new THREE.Group(), pads = (PP && PP.pads) || [];
    // (h: the height, w: the width; dv: how far beyond the asphalt's edge on the verge, 0: beyond the barrier)
    const one = (x, z, w, h, d, e, on, dry = 0) => { const lc = API.vrLC(x, z), v = vrNear(x, z), off = v.d - T.w, dd = on && v.i >= 0 ? v.d - (v.lat > 0 ? T.br[v.i] : T.bl[v.i]) : v.dd;
      if ((on ? off < 0.55 || dd > -0.1 : dd < 0.15) || onDeck(v)) return; if (((lc === 4 || lc === 7) && d < 0.7) || inLake(x, z) || pathNear(x, z) < 0.6 || excluded(x, z, 0) || pads.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 0.6)) return;
      const sl = Math.hypot(caGround(x + 1.5, z) - caGround(x - 1.5, z), caGround(x, z + 1.5) - caGround(x, z - 1.5)) / 3; if (sl > 0.95) return;
      const y = top(x, z); ic.add(x, y - 0.02, z, d * 97, w, h, [0.88 + 0.1 * d + 0.22 * dry, 0.92 + 0.12 * e + 0.12 * dry, 0.86 + 0.1 * e + 0.04 * dry]); st.tussocks++; if (on) st.verge++; };
    for (let s = 1; s < T.len - 1; s += 1.2) for (const side of [-1, 1]) {
      const i = T.idx(s), wv = (side > 0 ? T.br[i] : T.bl[i]) - T.w, r1 = R(), r2 = R(), r3 = R(), r4 = R(), n = 3 + Math.floor(R() * 5), m = Math.min(5, 1 + Math.floor(R() * wv * 0.55));
      if (r1 < (few ? 0.3 : 0.62)) { const [cx, cz] = onSide(s + r4 - 0.5, side, 0.2 + 8.6 * Math.pow(r2, 1.3));
        for (let k = 0; k < n; k++) { const a = R() * 6.2832, q = (0.15 + 0.9 * R()) * (0.5 + 0.9 * r3); one(cx + Math.cos(a) * q, cz + Math.sin(a) * q, 0.45 + 0.42 * R(), 0.22 + 0.22 * R(), R(), r4, false); } }
      if (R() < (few ? 0.35 : 0.8)) { const f = 1 - Math.pow(R(), 1.5), [cx, cz] = onSide(s + r3 - 0.5, side, -(wv - 0.7) * (1 - f));
        for (let k = 0; k < m; k++) { const a = R() * 6.2832, q = R() * 0.7; one(cx + Math.cos(a) * q, cz + Math.sin(a) * q, 0.34 + 0.36 * R(), (0.12 + 0.2 * R()) * (0.65 + 0.35 * f), R(), r2, true); } } }
    // the grass nobody cuts: tall and half dry along the barrier's posts, thin elsewhere
    { const RT = rng(LOOK.seed + 709); for (let s = 1; s < T.len - 1; s += 0.8) for (const side of [-1, 1]) {
      const i = T.idx(s), r = RT(), a = RT(), b = RT(), d = RT(), wv = (side > 0 ? T.br[i] : T.bl[i]) - T.w, thin = P2(s * 0.045 + side * 31, 7.3); if (wv < 1.5 || r > (few ? 2.2 : 3.4) * thin * thin) continue;
      const [x, z] = onSide(s + a - 0.5, side, -0.14 - 0.55 * b * b), n0 = st.tussocks; one(x, z, 0.75 + 0.45 * a, 0.5 + 0.4 * d, d, b, true, 0.45 + 0.55 * thin); st.tall += st.tussocks - n0; } }
    ic.addTo(grp, false); for (const m of grp.children.slice()) { m.name = 'rob'; m.userData.rob = m.userData.lj = true; root.add(m); }
  }

  /* ---- the trees: the shared kinds and, for the shrubs, the shapes above. Low in the valley, below ~1780-1820 m, the last spruces, stunted
     (the forest's edge is below the track's start); above them the dwarf pine (Pinus mugo) in wide low mats; the shrubs juniper and, a
     few, the alpine rose (Rhododendron myrtifolium) in a darker olive green. No random draws of its own: the shared draws (r2-r4) ---- */
  LOOK.treeGeo = () => [brushGeo([[-0.03, 0.02, 0.38, 1, 17], [0.25, 0.16, 0.25, 0.74, 9], [-0.12, -0.27, 0.23, 0.82, 9]], 41, 0.9207, [0.16, 0.2, 0.12], [0.198, 0.24, 0.146], [0.272, 0.32, 0.192]),
    brushGeo([[0.02, -0.04, 0.36, 1, 13], [-0.25, 0.14, 0.24, 0.72, 8], [0.2, 0.24, 0.22, 0.82, 8]], 43, 0.8794, [0.18, 0.22, 0.15], [0.222, 0.262, 0.184], [0.294, 0.34, 0.238])];
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    const alt = caGround(x, z) + PP.D.base;
    if (sp === 0) {
      if (alt < 1780 + 40 * r2) { st.spruce++; const k = 0.5 + r4 * 0.25; return [0, hgt * k, wid * k, col]; }
      st.mugo++; return [own, 1.1 + r4 * 1.3, 3.4 + r2 * 3.6, [0.84 + r3 * 0.12, 0.92 + r4 * 0.1, 0.82 + r2 * 0.08]];
    }
    if (sp === 1) { st.mugo++; return [own, hgt * (alt > 2000 ? 0.7 : 1), wid * 1.15, col]; }
    if (sp === 2) {
      if (r4 < 0.18) { st.rose++; return [own + 1, hgt * 0.8, wid, [0.96, 0.95 + r2 * 0.06, 0.78]]; }
      st.juniper++; return [own + 1, hgt, wid, [0.86 + r3 * 0.1, 0.94, 0.9 + r2 * 0.1]];
    }
    return [sp, hgt, wid, col];
  };

  /* ---- the buildings' materials: schist, plaster, timber, galvanised and painted tin; no very dark colours ---- */
  const STONE = [0.485, 0.495, 0.515], SCHIST = [0.52, 0.5, 0.47], CONC = [0.66, 0.65, 0.62], GLASS = [0.3, 0.37, 0.44], FRAME = [0.6, 0.62, 0.64], WIN = [0.28, 0.33, 0.38];
  const PLASTER = [[0.9, 0.87, 0.8], [0.86, 0.84, 0.78], [0.92, 0.9, 0.86], [0.84, 0.8, 0.7]];
  const TIMBER = [[0.5, 0.36, 0.24], [0.56, 0.42, 0.28], [0.44, 0.33, 0.24], [0.6, 0.5, 0.38]];
  const TIN = [[0.6, 0.62, 0.64], [0.55, 0.25, 0.17], [0.32, 0.45, 0.34], [0.48, 0.49, 0.5], [0.5, 0.3, 0.22]];
  const TARP = [[0.8, 0.2, 0.16], [0.2, 0.4, 0.7], [0.9, 0.9, 0.88], [0.26, 0.52, 0.34], [0.92, 0.7, 0.2]];
  const WOODG = [0.58, 0.54, 0.48];   // (weathered timber: the snow fences, the tables)

  // a row of windows along a wall (u from -L/2 to L/2 at v, the face out at side sd), at y
  function windows(g, at, ang, L, v, y, h, w, step, col) {
    const n = Math.max(1, Math.floor(L / step));
    for (let k = 0; k < n; k++) { const [x, z] = at((k + 0.5) / n * L - L / 2, v); box(g, x, y, z, w, h, 0.08, ang, col, null, true); }
  }

  const lakeOf = () => { let best = null; for (const l of T.def.lakes || []) if (!best || l[0] > best[0]) best = l; return best; };

  // a chalet by the lake: each part of its footprint a plinth of schist down to its own lowest corner, the schist ground storey, white plaster
  // over it, the timber eaves, a steep tin roof (the ridge along the part's longer side, timber in the gables), windows on every face, and on
  // the eave side to the lake a timber balcony on each upper storey. One floor level for all the parts (the highest corner's)
  function chalet(g, cx, cz, ang, parts, up, RL, det, lake) {
    const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [cx + c * u - s * v, cz + s * u + c * v];
    let top = -1e9;
    const P = parts.map(([u, v, L, W, n]) => { let lo = 1e9;
      for (const [du, dv] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const [x, z] = at(u + du, v + dv), y = caGround(x, z); lo = Math.min(lo, y); top = Math.max(top, y); }
      return { u, v, L, W, n: n == null ? up : n, lo }; });
    const y0 = top + 0.2, wall = vary(PLASTER[2], RL, 0.02), tim = vary(TIMBER[0], RL, 0.04), tin = vary(TIN[[1, 4, 0][Math.floor(RL() * 3)]], RL, 0.04), stone = vary(SCHIST, RL, 0.04);
    const dx = lake[0] - cx, dz = lake[1] - cz, lu = c * dx + s * dz, lv = -s * dx + c * dz;   // (the lake's side, in the frame)
    for (const p of P) {
      const [x, z] = at(p.u, p.v), H = 3.0 + p.n * 2.8, along = p.L >= p.W;
      box(g, x, p.lo - 0.5, z, p.L, y0 - p.lo + 3.5, p.W, ang, stone, null, true);
      if (p.n) box(g, x, y0 + 3.0, z, p.L, p.n * 2.8, p.W, ang, wall, null, true);
      box(g, x, y0 + H - 0.3, z, p.L + 0.12, 0.3, p.W + 0.12, ang, tim, null, true);
      const rl = along ? p.L : p.W, rw = along ? p.W : p.L;
      gable(g, x, y0 + H, z, rl + 1.2, rw + 1.6, Math.min(6, 0.42 * rw), along ? ang : ang + Math.PI / 2, tin, tim);
      if (!det) continue;
      const atU = (a, b) => at(p.u + a, p.v + b), atV = (a, b) => at(p.u + b, p.v + a);
      for (let k = 0; k <= p.n; k++) { const yy = y0 + (k ? 3.0 + (k - 1) * 2.8 + 0.8 : 1.0), wh = k ? 1.3 : 1.0;
        for (const sd of [-1, 1]) { windows(g, atU, ang, p.L - 1.5, sd * (p.W / 2 + 0.04), yy, wh, 1.1, 2.6, WIN); windows(g, atV, ang + Math.PI / 2, p.W - 1.5, sd * (p.L / 2 + 0.04), yy, wh, 1.1, 2.6, WIN); } }
      if (!p.n || rl < 8) continue;
      const sd = along ? Math.sign(lv - p.v) || 1 : Math.sign(lu - p.u) || 1;   // (the balconies: on the eave side to the lake)
      for (let k = 1; k <= p.n; k++) { const yf = y0 + 3.0 + (k - 1) * 2.8;
        if (along) { const [bx, bz] = atU(0, sd * (p.W / 2 + 0.6)), [rx, rz] = atU(0, sd * (p.W / 2 + 1.17));
          box(g, bx, yf, bz, p.L - 1, 0.16, 1.2, ang, tim); box(g, rx, yf + 0.16, rz, p.L - 1, 0.95, 0.06, ang, tim, null, true); }
        else { const [bx, bz] = atU(sd * (p.L / 2 + 0.6), 0), [rx, rz] = atU(sd * (p.L / 2 + 1.17), 0);
          box(g, bx, yf, bz, 1.2, 0.16, p.W - 1, ang, tim); box(g, rx, yf + 0.16, rz, 0.06, 0.95, p.W - 1, ang, tim, null, true); }
        st.balconies++; }
    }
    st.chalets++;
  }

  // the cable car's top station: the hall (a plinth of concrete, the lower storey of schist, the concrete upper storey with the glass band to the
  // lake on the south and windows on the north, a low tin roof) and on its north side the rope bay, a concrete tower whose north wall has the
  // cable's mouth at the ropes' height (9 m over the ground: the shared builder's) with a red cabin waiting half out of it
  function station(g, RL, det) {
    const ang = STN.ang, c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [STN.c[0] + c * u - s * v, STN.c[1] + s * u + c * v];
    const lowOf = ([u, v, L, W]) => { let lo = 1e9, hi = -1e9; for (const [du, dv] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const [x, z] = at(u + du, v + dv), y = caGround(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
    const [hu, hv, hL, hW] = STN.hall, [bu, bv, bL, bW] = STN.bay, [hlo, hhi] = lowOf(STN.hall), [blo, bhi] = lowOf(STN.bay), y0 = Math.max(hhi, bhi) + 0.2;
    const [x, z] = at(hu, hv), stone = vary(SCHIST, RL, 0.03), tin = vary(TIN[3], RL, 0.03);
    box(g, x, hlo - 0.5, z, hL, y0 - hlo + 0.5, hW, ang, CONC, null, true);
    box(g, x, y0, z, hL, 3.4, hW, ang, stone, null, true);
    box(g, x, y0 + 3.4, z, hL, 4.2, hW, ang, CONC, null, true);
    box(g, x, y0 + 7.6, z, hL + 0.8, 0.35, hW + 0.8, ang, FRAME, null, true);
    gable(g, x, y0 + 7.95, z, hL + 0.8, hW + 0.8, hW * 0.12, ang, tin, CONC);
    { const [gx, gz] = at(hu, hv + hW / 2 + 0.05); box(g, gx, y0 + 4.0, gz, hL - 3, 2.8, 0.1, ang, GLASS, null, true); }   // (the glass band to the lake)
    if (det) { const atU = (a, b) => at(hu + a, hv + b), n = Math.round((hL - 3) / 3);
      for (let q = 0; q <= n; q++) { const [fx, fz] = atU(-(hL - 3) / 2 + q * (hL - 3) / n, hW / 2 + 0.1); box(g, fx, y0 + 4.0, fz, 0.16, 2.8, 0.08, ang, FRAME, null, true); }
      windows(g, atU, ang, hL - 2, -(hW / 2 + 0.04), y0 + 4.6, 1.4, 1.6, 3.4, WIN);
      for (const sd of [-1, 1]) windows(g, atU, ang, hL - 2, sd * (hW / 2 + 0.04), y0 + 1.0, 1.0, 1.0, 4.2, WIN); }
    // the rope bay: the cable's end on its north wall, the ropes 9 m over the ground there
    const yR = caGround(STN.end[0], STN.end[1]) + 9, yT = Math.max(yR + 2.6, y0 + 9), [qx, qz] = at(bu, bv), eu = (STN.end[0] - STN.c[0]) * c + (STN.end[1] - STN.c[1]) * s;
    box(g, qx, blo - 0.5, qz, bL, yT - blo + 0.5, bW, ang, CONC, [0.56, 0.56, 0.55], true);
    { const [mx, mz] = at(eu, bv - bW / 2 - 0.05); box(g, mx, yR - 4.6, mz, 8, 5.4, 0.1, ang, [0.24, 0.26, 0.29], null, true); }   // (the mouth: the bay's dark inside)
    { const [kx, kz] = at(eu, bv - bW / 2 - 1.0), RED = [0.8, 0.14, 0.12];   // (the cabin waiting: red, its window band, the hanger and the carriage on the ropes)
      box(g, kx, yR - 4.0, kz, 2.2, 2.5, 3.2, ang, RED, [0.86, 0.86, 0.86]); box(g, kx, yR - 2.9, kz, 2.26, 0.9, 3.26, ang, GLASS, null, true);
      box(g, kx, yR - 1.5, kz, 0.16, 1.4, 0.16, ang, FRAME, null, true); box(g, kx, yR - 0.35, kz, 0.6, 0.4, 1.6, ang, FRAME); }
    st.station++;
  }

  LOOK.extra = (ctx) => {
    { const w = ctx.out; WI = { get value() { return w.seasonKey === 'winter' ? 1 : 0; } }; }
    const { scen, root, out, P, excluded, inLake, onSide, vergeAt, tMat } = ctx;
    const RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z), lake = lakeOf();
    let lc = [STN.c[0], STN.c[1] + 150];   // (the lake's middle: the balconies' side)
    if (lake) { let sx = 0, sz = 0, n = 0; for (let k = 1; k + 1 < lake.length; k += 2) { sx += lake[k]; sz += lake[k + 1]; n++; } lc = [sx / n, sz / n]; }
    const rks = new API.Chunks(160);   // (what is of schist: the plinths, the blocks in the brook's bed, the outcrops: one batch with the rock's picture)
    const bld = new API.Chunks(160);   // (the buildings: one batch with their materials worked out up close, bldMat(); drawn first, so that the ground a wall hides is not worked out for nothing)
    blocksTo(scen, rks);   // (first: only the shared builder's own parts are in its batches yet)
    for (const b of own) {
      const g = bld.get(b.x, b.z), gS = g, c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v];
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const [x, z] = at(u, v), y = G(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const det = vrDist(b.x, b.z) < 260, sp = SPEC.find(q => Math.hypot(q[0] - b.x, q[1] - b.z) < 6), what = sp ? sp[2] : b.kind === 1 ? 'stall' : b.kind === 2 && b.L * b.W > 120 ? 'annex' : 'hut';
      const y0 = hi + 0.2, tin = vary(TIN[Math.floor(RL() * TIN.length)], RL, 0.05), L = b.L, W = b.W, wl = Math.min(L, W);
      if (what === 'ice') continue;   // (the ice hotel: built of the lake's ice each winter and gone by the summer; its ground left bare)
      if (what === 'station') { station(g, RL, det); continue; }
      if (what === 'chalet') { const ch = chaletOf(sp);
        if (ch && ch.parts) chalet(g, ch.c[0], ch.c[1], ch.ang, ch.parts, ch.up, RL, det, lc);
        else chalet(g, b.x, b.z, b.ang, [[0, 0, L, W]], ch ? ch.up : 2, RL, det, lc);
        continue; }
      if (what === 'kiosk') {   // the viewpoint's round kiosk: a schist base, white plaster, the glass band, a conical tin roof
        const [kx, kz] = KIOSK, yk = G(kx, kz) + 0.15, R = 4.0;
        cyl(g, kx, lo - 0.4, kz, R + 0.15, yk - lo + 0.9, 10, vary(SCHIST, RL, 0.03));
        cyl(g, kx, yk + 0.5, kz, R, 2.9, 10, PLASTER[2]); cyl(g, kx, yk + 1.4, kz, R + 0.04, 1.3, 10, GLASS);
        cyl(g, kx, yk + 3.4, kz, R + 0.8, 1.9, 10, tin, tin, 0.3);
        st.kiosk++; continue; }
      if (what === 'stall') {   // a stall: four timber posts, the counter, a tarp over a ridge pole (open at the front)
        const tim = vary(TIMBER[Math.floor(RL() * TIMBER.length)], RL, 0.05), tarp = vary(TARP[Math.floor(RL() * TARP.length)], RL, 0.05), H = 2.2;
        for (const u of [-L / 2 + 0.1, L / 2 - 0.1]) for (const v of [-W / 2 + 0.1, W / 2 - 0.1]) { const [x, z] = at(u, v), yg = G(x, z); box(g, x, yg - 0.2, z, 0.12, y0 + H - yg + 0.2, 0.12, b.ang, tim, null, true); }
        box(g, b.x, lo - 0.2, b.z, L, y0 - lo + 1.0, W, b.ang, tim, [0.66, 0.56, 0.42], true);   // (the counter and the goods' table)
        gable(g, b.x, y0 + H, b.z, L + 0.4, W + 0.6, Math.max(0.6, W * 0.3), b.ang, tarp, tarp);
        st.stalls++; continue;
      }
      if (what === 'shelter') {   // the concrete canopy over the tunnel's mouth at the pass: square pillars, the slab with its edge beams
        const n = Math.max(2, Math.round(L / 5) + 1), yS = y0 + 4.6;
        for (let k = 0; k < n; k++) for (const v of [-W / 2 + 0.35, W / 2 - 0.35]) { const [x, z] = at(-L / 2 + 0.35 + k * (L - 0.7) / (n - 1), v), yg = G(x, z); box(g, x, yg - 0.3, z, 0.6, yS - yg + 0.3, 0.6, b.ang, CONC, null, true); }
        box(g, b.x, yS, b.z, L + 0.4, 0.55, W + 0.6, b.ang, CONC, [0.6, 0.6, 0.58]);
        for (const v of [-W / 2 - 0.1, W / 2 + 0.1]) { const [x, z] = at(0, v); box(g, x, yS - 0.5, z, L + 0.4, 0.5, 0.3, b.ang, [0.62, 0.61, 0.58], null, true); }
        st.huts++; continue;
      }
      // the plinth: schist, down to the lowest corner
      box(gS, b.x, lo - 0.5, b.z, L, y0 - lo + 1.1, W, b.ang, STONE, null, true);
      const yT = y0 + 0.6;
      if (what === 'annex' || what === 'rescue') {   // two storeys of plaster, window bands, a low tin roof
        const nS = 2, H = 2.9 * nS, wall = vary(PLASTER[Math.floor(RL() * PLASTER.length)], RL, 0.03);
        box(g, b.x, yT, b.z, L, H, W, b.ang, wall, null, true);
        if (det) for (let k = 0; k < nS; k++) { const yy = yT + 0.9 + k * 2.9;
          for (const v of [-W / 2 - 0.04, W / 2 + 0.04]) windows(g, at, b.ang, L - 1, v, yy, 1.3, 1.2, 2.6, WIN);
          if (what === 'rescue' && k === 0) { const [x, z] = at(0, W / 2 + 0.05); box(g, x, yT, z, 3.0, 2.8, 0.1, b.ang, [0.62, 0.6, 0.58], null, true); } }   // (the rescue's garage door)
        box(g, b.x, yT + H - 0.35, b.z, L + 0.1, 0.35, W + 0.1, b.ang, vary(TIMBER[0], RL, 0.04), null, true);   // (the eaves' timber band)
        gable(g, b.x, yT + H, b.z, L + 1.0, W + 1.2, Math.min(wl, 14) * 0.22, b.ang, tin, wall);
        st.big++; continue;
      }
      if (what === 'meteo') {   // the weather station's house: white, one storey, a flat roof
        box(g, b.x, yT, b.z, L, 2.8, W, b.ang, [0.92, 0.92, 0.9], [0.62, 0.62, 0.62], true);
        if (det) for (const v of [-W / 2 - 0.04, W / 2 + 0.04]) windows(g, at, b.ang, L - 1, v, yT + 0.9, 1.2, 1.1, 2.6, WIN);
        st.meteo++; continue;
      }
      // a hut: a schist ground floor, timber over it, a steep tin roof (the snow), windows on the long sides
      const tim = vary(TIMBER[Math.floor(RL() * TIMBER.length)], RL, 0.05), two = wl > 6 && RL() < 0.6;
      if (two) { box(gS, b.x, yT, b.z, L, 2.5, W, b.ang, vary(STONE, RL, 0.04), null, true); }
      const yU = yT + (two ? 2.5 : 0); box(g, b.x, yU, b.z, L, 2.5, W, b.ang, tim, null, true);
      if (det) for (const v of [-W / 2 - 0.04, W / 2 + 0.04]) windows(g, at, b.ang, L - 0.6, v, yU + 0.8, 1.0, 0.9, 2.8, WIN);
      gable(g, b.x, yU + 2.5, b.z, L + 0.8, W + 0.9, Math.min(wl, 10) * 0.45, b.ang, tin, tim);
      st.huts++;
    }

    // the weather station's instrument plot (WMO 15279): a low fence round a square, the louvred screen on its legs, the rain gauge, the mast
    { const [mx, mz] = METEO, g = scen.get(mx, mz), y = G(mx, mz), a = 0.6, ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [mx + ca * u - sa * v, mz + sa * u + ca * v], R = 5, WH = [0.94, 0.94, 0.92];
      for (let k = 0; k < 4; k++) { const u0 = [-R, R, R, -R][k], v0 = [-R, -R, R, R][k], u1 = [R, R, -R, -R][k], v1 = [-R, R, R, -R][k];
        for (let q = 0; q < 4; q++) { const [x, z] = at(u0 + (u1 - u0) * q / 4, v0 + (v1 - v0) * q / 4); box(g, x, G(x, z) - 0.1, z, 0.1, 1.4, 0.1, a, WH, null, true); }
        const [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2); box(g, x, y + 1.1, z, k % 2 ? 0.05 : 2 * R, 0.08, k % 2 ? 2 * R : 0.05, a, WH, null, true); }
      { const [x, z] = at(-1.5, 0); for (const [du, dv] of [[-0.4, -0.3], [0.4, -0.3], [0.4, 0.3], [-0.4, 0.3]]) { const [px, pz] = at(-1.5 + du, dv); box(g, px, y, pz, 0.08, 1.2, 0.08, a, WH, null, true); }
        box(g, x, y + 1.2, z, 1.0, 0.8, 0.8, a, WH); gable(g, x, y + 2.0, z, 1.2, 1.0, 0.2, a, WH, WH); }
      { const [x, z] = at(2, -2); cyl(g, x, y, z, 0.12, 1.1, 6, [0.7, 0.72, 0.74], [0.4, 0.42, 0.44]); }
      { const [x, z] = at(2, 2.5); cyl(g, x, y, z, 0.07, 10, 5, [0.74, 0.74, 0.72]); box(g, x, y + 9.6, z, 1.4, 0.06, 0.06, a, [0.74, 0.74, 0.72]); cyl(g, x, y + 9.7, z, 0.1, 0.25, 6, [0.8, 0.8, 0.8]); }
      st.meteo++; }

    // the two masts above the lake: steel lattice (in the far view a tapered three-sided shaft), a platform, two dishes (their height ~18 m: an assumption)
    for (const [x, z] of MASTS) { const g = scen.get(x, z), y = G(x, z), ST = [0.72, 0.72, 0.7];
      cyl(g, x, y - 0.3, z, 0.9, 18.3, 3, ST, ST, 0.25); box(g, x, y + 14, z, 1.6, 0.12, 1.6, 0, ST);
      for (const [dx, dz, r] of [[0.5, 0, 0], [0, 0.5, 1.6]]) { const yy = y + 15.2; box(g, x + dx, yy, z + dz, 0.12, 0.9, 0.9, r, [0.88, 0.88, 0.86]); }
      st.masts++; }

    // the metal cross by the lake (generic; no name), the side road's barrier (red and white), the picnic tables (benches on both sides)
    { const [x, z] = CROSS, g = scen.get(x, z), y = G(x, z), M = [0.62, 0.62, 0.64]; box(g, x, y - 0.2, z, 0.14, 3.2, 0.14, 0.3, M); box(g, x, y + 2.2, z, 1.4, 0.14, 0.14, 0.3, M); }
    { const [x, z] = GATE, g = scen.get(x, z), y = G(x, z), n = vrNear(x, z), ang = n.i >= 0 ? T.hd[n.i] : 0, c = Math.cos(ang), s = Math.sin(ang);
      box(g, x, y - 0.1, z, 0.25, 1.2, 0.25, ang, [0.66, 0.66, 0.66]);
      for (let k = 0; k < 6; k++) { const u = 0.4 + k * 0.6; box(g, x + c * u, y + 0.95, z + s * u, 0.6, 0.12, 0.12, ang, k % 2 ? [0.95, 0.95, 0.93] : [0.82, 0.16, 0.14], null, true); } }
    for (const [x, z] of TABLES) { const g = scen.get(x, z), y = G(x, z), a = (x * 0.13 + z * 0.07) % 3;
      box(g, x, y + 0.72, z, 1.8, 0.06, 0.8, a, WOODG); box(g, x, y - 0.1, z, 0.12, 0.82, 0.6, a, [0.5, 0.46, 0.4], null, true);
      for (const v of [-0.7, 0.7]) box(g, x - Math.sin(a) * v, y + 0.42, z + Math.cos(a) * v, 1.8, 0.05, 0.28, a, WOODG);
      st.tables++; }

    // the snow fences: timber posts every ~2.5 m, three boards between them (both faces), on the ground; far off (beyond ~650 m) left out
    for (const way of SNOW) {
      if (Math.min(...way.map(([x, z]) => vrDist(x, z))) > 650) continue;
      for (let k = 0; k + 1 < way.length; k++) { const [ax, az] = way[k], [bx, bz] = way[k + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.5)), ang = Math.atan2(bz - az, bx - ax);
        const nx = -Math.sin(ang) * 0.6, nz = Math.cos(ang) * 0.6;
        for (let q = 0; q <= n; q++) { const t = q / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = G(x, z), g = scen.get(x, z);
          if (q < n || k + 2 === way.length) { box(g, x, y - 0.3, z, 0.14, 2.6, 0.14, ang, [0.5, 0.46, 0.4], null, true); st.fencePosts++; }
          if (q === n) continue;
          const x1 = ax + (bx - ax) * (q + 1) / n, z1 = az + (bz - az) * (q + 1) / n, y1 = G(x1, z1);
          for (const h of [0.7, 1.3, 1.9]) { const A = [x, y + h, z], B = [x1, y1 + h, z1], C = [x1, y1 + h + 0.32, z1], D = [x, y + h + 0.32, z];
            const m = [(x + x1) / 2, (y + y1) / 2 + h, (z + z1) / 2]; g.quadO(A, B, C, D, WOODG, [m[0] + nx, m[1], m[2] + nz]); g.quadO(A, B, C, D, [0.52, 0.48, 0.43], [m[0] - nx, m[1], m[2] - nz]); } } } }
    // the viewpoint's parapet: a low schist wall in an arc on the kiosk's north side, over the valley and its hairpins (left open where the road is)
    { const [kx, kz] = KIOSK, R = 9, n = 11, PAR = vary(SCHIST, RL, 0.03);
      for (let k = 0; k < n; k++) { const a = -Math.PI * (0.1 + 0.8 * (k + 0.5) / n), x = kx + Math.cos(a) * R, z = kz + Math.sin(a) * R;
        if (vrDist(x, z) < 5) continue;
        box(scen.get(x, z), x, G(x, z) - 0.3, z, Math.PI * 0.8 * R / n + 0.1, 1.2, 0.45, a + Math.PI / 2, PAR, [0.6, 0.58, 0.55], true); st.parapet++; } }

    // the footbridge over the lake's outflow (a service road, 3 m): the deck from bank to bank, its edge beams, steel railings on posts
    { const [[ax, az], [bx, bz]] = BRIDGE, ang = Math.atan2(bz - az, bx - ax), len = Math.hypot(bx - ax, bz - az), nx = -Math.sin(ang), nz = Math.cos(ang), g = scen.get(ax, az);
      const ya = G(ax, az) + 0.45, yb = G(bx, bz) + 0.45, D = [0.56, 0.55, 0.53], RAIL = FRAME;
      const Pt = (t, o, h) => [ax + (bx - ax) * t + nx * o, (ya + (yb - ya) * t) + h, az + (bz - az) * t + nz * o];
      g.quadO(Pt(0, -1.5, 0), Pt(1, -1.5, 0), Pt(1, 1.5, 0), Pt(0, 1.5, 0), D, Pt(0.5, 0, -2));
      for (const o of [-1.5, 1.5]) { g.quadO(Pt(0, o, 0), Pt(1, o, 0), Pt(1, o, -0.6), Pt(0, o, -0.6), [0.6, 0.6, 0.58], Pt(0.5, -o, -0.3));
        const n = Math.max(2, Math.round(len / 2));
        for (let q = 0; q <= n; q++) { const [x, y, z] = Pt(q / n, o * 0.95, 0); box(g, x, y, z, 0.07, 1.05, 0.07, ang, RAIL, null, true); }
        g.quadO(Pt(0, o * 0.95, 1.0), Pt(1, o * 0.95, 1.0), Pt(1, o * 0.95, 1.08), Pt(0, o * 0.95, 1.08), RAIL, Pt(0.5, o * 0.95 - Math.sign(o), 1.04));
        g.quadO(Pt(0, o * 0.95, 1.0), Pt(1, o * 0.95, 1.0), Pt(1, o * 0.95, 1.08), Pt(0, o * 0.95, 1.08), RAIL, Pt(0.5, o * 0.95 + Math.sign(o), 1.04)); }
      for (const t of [0, 1]) { const [x, , z] = Pt(t, 0, 0); box(g, x, G(x, z) - 0.6, z, 1.0, (t ? yb : ya) - G(x, z) + 0.6, 3.4, ang, CONC, null, true); }   // (the abutments)
      st.bridge++; }

    // the lake's shore: the schist boulders the glacier left and the ice of the winters pushed up, about one each 11 m along the water's edge,
    // half in the water (not where the road, the buildings or the footbridge are)
    if (lake) { const RB = rng(LOOK.seed + 83), pts = []; for (let k = 1; k + 1 < lake.length; k += 2) pts.push([lake[k], lake[k + 1]]);
      const near = (x, z) => own.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.L, b.W) / 2 + 5) || Math.hypot(x - (BRIDGE[0][0] + BRIDGE[1][0]) / 2, z - (BRIDGE[0][1] + BRIDGE[1][1]) / 2) < 12;
      let carry = 0;
      for (let k = 0; k < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[(k + 1) % pts.length], len = Math.hypot(bx - ax, bz - az);
        for (let t = carry; t < len; t += 11) { const f = t / len, sx = ax + (bx - ax) * f, sz = az + (bz - az) * f, ox = sx - lc[0], oz = sz - lc[1], ol = Math.hypot(ox, oz) || 1;
          const j = (RB() - 0.3) * 1.6, x = sx + ox / ol * j, z = sz + oz / ol * j, rx = 0.7 + RB() * 1.0, ry = 0.5 + RB() * 0.6, rz = rx * (0.7 + RB() * 0.4), rot = RB() * 6.28, col = LOOK.rockCols[Math.floor(RB() * LOOK.rockCols.length)];
          if (vrDist(x, z) < 9 || near(x, z)) continue;
          rock(rks.get(x, z), x, G(x, z) + ry * 0.15, z, rx, ry, rz, rot, vary(col, RB, 0.04), RB, 0.25); st.boulders++; }
        carry = (carry - len) % 11; if (carry < 0) carry += 11; } }
    decksOf(T); decks(scen); ropes(root);
    brook(root, out, scen, rks);
    ground(root, out, tMat); cloudlets(root);   // (before the paths: their gravel keeps its own picture)
    paths(root, P, inLake, topOf(T, vergeAt), vergeAt);
    const rockMat = tlaMat(new THREE.MeshLambertMaterial({ vertexColors: true }), 1); outcrops(rks, T, excluded, inLake, onSide);
    plants(root, T, excluded, inLake, onSide, topOf(T, vergeAt));
    // the shared roadside (js/world-chase-bt8.js, js/world-chase-bt26.js) comes after this: at the places of its ribs of rock (each asks for
    // its batch once) stand this file's low outcrops, its flat patches and faceted tufts are not shown: the ground's picture and the
    // tussocks above draw both. It has random numbers of its own, so nothing else moves
    const add0 = scen.addTo, reb = ribs(rks), sink = { triO() {}, quadO() {} }; ctx.scen = { get: (x, z) => { reb(x, z); return sink; } }; ctx.root = new THREE.Group();
    scen.addTo = function (...a) { scen.addTo = add0; const n0 = root.children.length; trim(rks); rks.addTo(root, rockMat, true, true); const n1 = root.children.length; bld.addTo(root, bldMat(), true, true);
      root.children.slice(n0).forEach((o, k) => { o.renderOrder = k < n1 - n0 ? -1 : -2; if (k >= n1 - n0) bldKind(o); }); return add0.apply(this, a); };
    out.balea = st;   // (what was planted and built: the tests)
  };

  /* ---- the far view (def.farDem, 250 m): its nodes on OpenStreetMap's scree and bare rock and by its walls the schist's grey (the snow stays) ---- */
  LOOK.farPost = (F) => {
    const a = F.mesh.geometry.attributes.color, P0 = F.P0, n = Math.min(a.count, P0.length / 3), R = [0.46, 0.45, 0.42];   // (the schist, a little darker than the far view's high ground: the haze lightens it)
    let m = 0;
    for (let k = 0; k < n; k++) {
      const x = P0[k * 3], z = P0[k * 3 + 2], sc = inScree(x, z), d = sc ? 0 : cliffAt(x, z).d; if (!sc && d > 160) continue;
      const r = a.getX(k), gg = a.getY(k), b = a.getZ(k); if (r > 0.8 && b > 0.8) continue;
      const w = sc ? 0.72 : 0.8 * (1 - d / 160), q = (hash2(k, 7) - 0.5) * 0.07;
      a.setXYZ(k, r + (R[0] + q - r) * w, gg + (R[1] + q - gg) * w, b + (R[2] + q - b) * w); m++;
    }
    a.needsUpdate = true; if (st) st.farRock = m;
    // the valley's floor goes into the haze over a longer way than the ridges do (js/world-iroha.js: 800 to 1400 m from the road): past the hairpins
    // its nearest corner stood over the railing as a dark wedge with a hard edge
    if (F.rim) for (let k = 0; k < n; k++) { const x = P0[k * 3], y = P0[k * 3 + 1], z = P0[k * 3 + 2]; if (y > 150 || F.rim[k] >= 1) continue; let q = 1e12;
      for (let i = 0; i < T.N; i += 40) { const dx = x - T.px[i], dz = z - T.pz[i], d = dx * dx + dz * dz; if (d < q) q = d; }
      F.rim[k] = Math.max(F.rim[k], sstep(150, -150, y) * sstep(7000, 2200, Math.sqrt(q))); }
  };

  /* ---- the ground seen from the chase camera (the user, 25. 12. 2026: »čim bolj podobna resničnemu kraju«): the terrain, the verges and the
     banks take one own tiling picture, drawn here from numbers (no photograph, no canvas: the Node test builds it too), instead of the shared grey
     grit: R turf in tussocks (single blades out of a dark foot, a little straw), G the schist's flat, angular fragments (gravel, scree), B the schist in a face (beds
     along the contour, each broken by joints, the lit edge on top, the shade under it), A large soft patches. What lies where is still the
     ground's own colour (the land cover, the verge, the banks: js/world-prelaz.js): green = turf, grey = fragments, a steep face = the rock
     coming out through the turf. Relief: the picture's height against its height a hand towards the sun, on the sun's light only. Snow (near
     white, the winter's too) stays smooth. No draw call and no vertex of its own ---- */
  const TLA = 512;
  let tlaTex = null; const tlaLow = () => API.LOD.tier === 0, tlaAni = () => 1;   // (NIZKA: two reads of the picture a pixel instead of six: tlaFrag; no anisotropy on any: 28. 12. 2026, a third of the frame on VISOKA for no difference seen)
  function tlaMap() {
    if (tlaTex) { if (tlaTex.anisotropy !== tlaAni()) { tlaTex.anisotropy = tlaAni(); tlaTex.needsUpdate = true; } return tlaTex; }
    const S = TLA, D = new Uint8Array(S * S * 4), R = rng(9161), W = S - 1, F = new Float32Array(S * S);
    const put = (n, amp, sx, sy) => {   // one octave of tiling noise, n cells across (sx, sy: more cells one way), added to F
      const nx = n * (sx || 1), ny = n * (sy || 1), a = new Float32Array(nx * ny); for (let k = 0; k < a.length; k++) a[k] = R();
      for (let j = 0; j < S; j++) { const v = j / S * ny, j0 = Math.floor(v), fv = v - j0, tv = fv * fv * (3 - 2 * fv), r0 = j0 % ny * nx, r1 = (j0 + 1) % ny * nx;
        for (let i = 0; i < S; i++) { const u = i / S * nx, i0 = Math.floor(u), fu = u - i0, tu = fu * fu * (3 - 2 * fu), i1 = (i0 + 1) % nx, p = a[r0 + i0] + (a[r0 + i1] - a[r0 + i0]) * tu, q = a[r1 + i0] + (a[r1 + i1] - a[r1 + i0]) * tu;
          F[j * S + i] += (p + (q - p) * tv - 0.5) * amp; } }
    };
    const out = (ch, k0, k1) => { for (let k = 0; k < F.length; k++) D[k * 4 + ch] = Math.max(0, Math.min(255, (k0 + F[k] * k1) * 255)); F.fill(0); };
    // A: the patches (four octaves)
    put(4, 0.62); put(8, 0.34); put(16, 0.2); put(48, 0.1); out(3, 0.5, 1);
    // R: the turf (4 m across the picture), blade by blade: 1800 tussocks 10-25 cm across, each a sheaf of bent blades that rise from a dark foot to a lit tip, all leaning a little
    // one way, every sheaf of its own tone; the last few are last year's straw (over 0.45: tlaFrag lets it through in patches only). Its mean is set to 0.35 (the colours below reckon with it)
    { const r = rng(4477), H = new Float32Array(S * S), N = 1800; for (let k = 0; k < H.length; k++) H[k] = 0.13 + 0.16 * r();
      for (let t = 0; t < N; t++) {
        const s = t >= N - 34, cx = r() * S, cy = r() * S, L = s ? 13 + 15 * r() : 8 + 15 * r() * r() + 4 * r(), tone = 0.55 + 0.9 * r(), n = Math.round(L * (s ? 0.9 : 1.3));
        for (let q = 0; q < n; q++) {
          const a = r() * 6.2832, l = L * (0.45 + 0.65 * r()), v = s ? 1.5 + 0.9 * r() : tone * (0.62 + 0.8 * r()), b = (r() - 0.5) * 0.07;
          let x = cx + (r() - 0.5) * L * 0.5, y = cy + (r() - 0.5) * L * 0.5, u = Math.cos(a) + 0.35, w = Math.sin(a) + 0.5; const d = 1 / (Math.hypot(u, w) + 0.01); u *= d; w *= d;
          for (let e = 0; e < l; e++) { const f = e / l, k = (Math.floor(y) & W) * S, h = v * (0.2 + 0.8 * f), o = u; H[k + (Math.floor(x) & W)] = h; if (f < 0.7) H[k + (Math.floor(x + 1) & W)] = h * 0.9; x += u; y += w; u -= w * b; w += o * b; } } }
      let m = 0; for (let k = 0; k < H.length; k++) m += Math.min(H[k], 2.4); m = 0.35 * H.length / m;
      for (let k = 0; k < H.length; k++) D[k * 4] = Math.min(1, H[k] * m) * 255; }
    // G: the fragments: flat angular pieces (5-6 straight sides), the big ones last, over grit
    { const H = new Float32Array(S * S);
      put(128, 0.24); put(200, 0.2); for (let k = 0; k < H.length; k++) H[k] = 0.24 + F[k];
      F.fill(0);
      const N = 2300;
      for (let t = 0; t < N; t++) { const big = t / N, r = 2.2 + 3.5 * R() + (big > 0.8 ? 7 * R() : 0) + (big > 0.965 ? 9 * R() : 0), cx = R() * S, cy = R() * S, tone = 0.42 + R() * R() * 0.5, n = 5 + Math.floor(R() * 2), ph = R() * 6.2832, L = 0.6 + R() * 0.35, tilt = (R() - 0.5) * 0.3;
        const nx = [], ny = [], ir = []; for (let q = 0; q < n; q++) { const a = ph + q / n * 6.2832 + (R() - 0.5) * 0.7, rr = r * (0.62 + R() * 0.38) * (1 - (1 - L) * Math.abs(Math.sin(a - ph))); nx.push(Math.cos(a)); ny.push(Math.sin(a)); ir.push(1 / rr); }
        const e = Math.min(0.45, 1.6 / r);   // (the bevel ~1.5 texels wide)
        for (let v = Math.floor(cy - r); v <= cy + r; v++) for (let u = Math.floor(cx - r); u <= cx + r; u++) {
          const dx = u - cx, dy = v - cy; let d = 0; for (let q = 0; q < n; q++) d = Math.max(d, (dx * nx[q] + dy * ny[q]) * ir[q]); if (d >= 1) continue;
          const k = (v & W) * S + (u & W), h = tone * (1 + tilt * (dx * nx[0] + dy * ny[0]) / r) * Math.min(1, 0.35 + (1 - d) / e * 0.65); H[k] = d < 0.8 ? h : Math.min(H[k], h) * 0.62; } }
      for (let k = 0; k < H.length; k++) D[k * 4 + 1] = Math.max(0, Math.min(1, H[k])) * 255; }
    // B: the face (5 m wide, 5 m high) of a layered schist, worked out as a relief in the light from above: slabs split along the layers, in two sizes, each standing out or back a little
    // and leaning its own way, open cracks between some of them, the layers' own long thin lines, and under what stands out its shadow. Its mean is set to 0.54 (tlaFrag reckons with it)
    { const r = rng(6229), H = new Float32Array(S * S), E = new Float32Array(S * S).fill(1), T = new Float32Array(S * S);
      const slabs = (nx, ny, amp, lean, gap) => {
        const n = nx * ny, X = new Float32Array(n), Y = new Float32Array(n), p = new Float32Array(n), u = new Float32Array(n), v = new Float32Array(n), o = new Float32Array(ny);
        for (let b = 0; b < ny; b++) o[b] = r();
        for (let k = 0; k < n; k++) { X[k] = o[(k / nx) | 0] + r() * 0.95; Y[k] = r() * 0.95; p[k] = (r() - 0.5) * 2 * amp; u[k] = (r() - 0.5) * lean; v[k] = (r() - 0.5) * lean; }
        for (let j = 0; j < S; j++) { const y = j / S * ny, b0 = Math.floor(y);
          for (let i = 0; i < S; i++) { const x = i / S * nx; let d1 = 9, d2 = 9, k1 = 0, k2 = 0, ax = 0, ay = 0;
            for (let b = b0 - 1; b <= b0 + 1; b++) { const br = (b + ny) % ny, a0 = Math.floor(x - o[br]); for (let a = a0 - 1; a <= a0 + 1; a++) { const k = br * nx + (a + nx) % nx, dx = x - a - X[k], dy = y - b - Y[k], d = dx * dx + dy * dy; if (d < d1) { d2 = d1; k2 = k1; d1 = d; k1 = k; ax = dx; ay = dy; } else if (d < d2) { d2 = d; k2 = k; } } }
            const q = j * S + i, e = 1 - (Math.sqrt(d2) - Math.sqrt(d1)) * 10; H[q] += p[k1] + ax * u[k1] + ay * v[k1]; if (e > 0) { const c = (k1 + k2) * 0.618; E[q] *= 1 - gap * e * Math.max(0, Math.min(1, (c - Math.floor(c)) * 1.7 - 0.45)); } } } };
      slabs(3, 9, 8, 9, 0.9); slabs(7, 30, 3.6, 5, 0.75);
      put(4, 2.6, 1, 16); put(9, 2.2, 1, 14); put(128, 0.9);
      for (let k = 0; k < H.length; k++) H[k] += F[k]; F.fill(0);
      let m = 0;
      for (let i = 0; i < S; i++) { let occ = -99; for (let j = 2 * S - 1; j >= 0; j--) { const jj = j & W, q = jj * S + i, h = H[q]; occ = Math.max(occ - 1.1, h); if (j < S) {
        const sl = (H[((jj - 1) & W) * S + i] - H[((jj + 1) & W) * S + i]) * 0.5, sd = (H[jj * S + ((i + 1) & W)] - H[jj * S + ((i - 1) & W)]) * 0.5;
        T[q] = Math.max(0.04, Math.min(1.8, (1 + 0.8 * sl + 0.35 * sd) / Math.sqrt(1 + sl * sl + sd * sd) * (1 - 0.6 * Math.min(1, (occ - h) / 2.6)) * E[q] * (0.96 + 0.016 * h))); m += T[q]; } } }
      m = 0.54 * S * S / m;
      for (let i = 0; i < S; i++) { const w = Math.round(7 * Math.sin(i / S * 6.2832 + 1.3) + 3.4 * Math.sin(2 * i / S * 6.2832 + 0.4) + 1.2 * Math.sin(5 * i / S * 6.2832)) + S; for (let j = 0; j < S; j++) D[(j * S + i) * 4 + 2] = Math.min(1, T[((j + w) & W) * S + i] * m) * 255; } }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = tlaAni(); t.needsUpdate = true;
    return (tlaTex = t);
  }
  // the ground's own colour (vColor) and place (P: metres, N: the world's normal) -> its picture; own: a plain Lambert (the verges', banks' and
  // crags': its own varyings), else the shared terrain's (js/world-pikes.js pkGroundMat: vUv in tens of metres, vPkY, vPkN, its relief pkE)
  // few (NIZKA): the picture read twice, the middle patches and then either the turf or the rock's face, whichever stands there; the large
  // patches from two folded lines, the face's large beds, the wet streaks and the relief towards the sun left out; the winter's and the concrete's part only where there is any
  // rim: the sheet of the verge and the banks: bgL grows from 0 to 1 over the last metres before its outer edge, where it meets the terrain and has to be of the terrain's own colours and patches
  // mid (SREDNJA): as few, two reads; the large patches, the turf that hangs on the ledges and the face's relief towards the sun stay
  const tlaFrag = (own, few, mid, rim) => `
	float bgE = 0.0, bgR = 0.0, bgK = 1.0;
	{	vec3 bL = vec3( 0.0, 1.0, 0.0 );
	#if NUM_DIR_LIGHTS > 0
		bL = normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz );
	#endif
		vec3 P = ${own ? 'bgP' : 'vec3( vUv.x * 10.0, vPkY, -vUv.y * 10.0 )'}, N = normalize( ${own ? 'bgN' : '( vec4( vPkN, 0.0 ) * viewMatrix ).xyz'} ), c = vColor;
		float mx = max( c.r, max( c.g, c.b ) ), mn = min( c.r, min( c.g, c.b ) ), sn = smoothstep( 0.76, 0.9, mn ), g = ${own ? 'smoothstep( 0.13, 0.33, ( mx - mn ) / max( mx, 0.001 ) )' : 'smoothstep( 0.1, 0.22, ( mx - mn ) / max( mx, 0.001 ) ) * smoothstep( - 0.05, 0.0, ( c.g - c.r ) / max( mx, 0.001 ) )'};
		vec4 md = texture2D( bgT, vec2( P.z, - P.x ) * 0.071 );
${rim ? `		float bB = smoothstep( 0.3, 1.4, bgF.x ) * bgF.y * smoothstep( 0.32, 0.44, N.y ), bY; vec3 bC = - vec3( dot( viewMatrix[ 0 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 1 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 2 ].xyz, viewMatrix[ 3 ].xyz ) ) - P; bY = dot( normalize( bC ), N ) < 0.3 && bgF.x > 0.3 ? bgF.x / max( bC.y, 0.01 ) : 9.0; N.y = max( N.y, 0.76 * bB );
` : ''}		${few ? '' : 'vec2 lw = P.xz + ( md.a - 0.5 ) * vec2( 26.0, 30.0 ); '}vec4 lo = ${few ? 'vec4( 0.24 + 0.52 * ( abs( fract( P.x * 0.0113 + P.z * 0.0041 ) - 0.5 ) + abs( fract( P.z * 0.0154 - P.x * 0.0059 + 0.3 ) - 0.5 ) ) )' : 'vec4( 0.14 + 0.72 * ( abs( fract( lw.x * 0.0113 + lw.y * 0.0041 ) - 0.5 ) + abs( fract( lw.y * 0.0154 - lw.x * 0.0059 + 0.3 ) - 0.5 ) ) )'};
		vec2 q = P.xz * 0.25 + ( lo.a - 0.5 ) * ${few ? '0.8' : '0.2'};${few ? '' : `
		vec2 sl = bL.xz / max( bL.y, 0.3 ) * 0.02;
`}		float kx = step( 0.5, N.x * N.x / max( N.x * N.x + N.z * N.z, 0.0001 ) + ( md.a - 0.5 ) * 0.6 ), tp = ${own ? 'smoothstep( 0.62, 0.7, N.y ) * ( 1.0 - step( 0.5, bgD ) ) * ( 1.0 - g )' : '0.0'};
		vec3 G = N;   // (the triangle's own slope: the smoothed normal of a gully's edge is steeper than its ground)
	#if __VERSION__ >= 300
		G = normalize( cross( dFdx( P ), dFdy( P ) ) );
	#endif
		q = mix( q, ${rim ? 'bY < 0.85 ? q + bC.xz * 0.25 * bY : ' : ''}vec2( abs( G.x ) > abs( G.z ) ? P.z : P.x, P.y * 1.15 ) * 0.25 + ( lo.a - 0.5 ) * 0.2, step( abs( G.y ) + ( md.a - 0.5 ) * 0.22, 0.77 ) );   // (a steep bank's turf laid on its face, not drawn out down it from above)
${few ? '' : `		float bz = 1.0 - smoothstep( 0.006, 0.014, gl_FragCoord.w );   // (from 70 to 170 m the broad patches of the turf's 4 m picture go and its grain stays, on SREDNJA it only grows fainter, without another read: in the longer view they stood in a grid)
`}${few || mid ? '' : `		vec4 a = texture2D( bgT, q );
`}		vec2 rk = mix( vec2( mix( P.x, P.z + 1.9, kx ), P.y + P.x * 0.2 + P.z * 0.11 ), P.xz, step( 0.5, tp ) );   // (the layers: planes that dip one way, so that they run on round a corner, in broad folds)
		rk.y += 0.6 * sin( P.x * 0.19 + P.z * 0.13 + P.y * 0.23 ) + 0.17 * sin( P.z * 0.61 - P.x * 0.43 + P.y * 0.3 );
${few ? `		float up = step( 0.5, max( 1.0 - smoothstep( 0.42, 0.66, N.y + ( ( md.a - 0.5 ) * 0.3 + ( lo.a - 0.5 ) * 0.4 ) * g ), tp ) );
		vec4 a = texture2D( bgT, mix( q, rk * 0.2, up ) ), s = a, S = vec4( 0.35, 0.29, 0.54, 0.5 );
` : `		float uq = step( 0.5, max( 1.0 - smoothstep( 0.42, 0.66, N.y + ( ( md.a - 0.5 ) * 0.3 + ( lo.a - 0.5 ) * 0.4 ) * g ), tp ) );   // (one read: the face's large beds, or the turf again a little towards the sun)
		bz *= 1.0 - uq;
${mid ? `		vec4 S = vec4( 0.35, 0.29, 0.54, 0.5 ), a = mix( texture2D( bgT, mix( q, rk * 0.2, uq ) ), S, 0.55 * bz ), s = a, b = a;
` : `		vec2 rb = rk * vec2( 0.047, 0.056 ) + vec2( 0.4, 0.0 );
		vec4 s = texture2D( bgT, rk * 0.2 ), b = texture2D( bgT, mix( q + sl, rb, uq ), 2.4 * bz ), S = mix( vec4( 0.35, 0.29, 0.54, 0.5 ), b, uq ); a += ( S - b ) * bz;
`}`}		float wi = 0.0; ${few ? 'if ( bgW > 0.5 ) ' : ''}{ wi = bgW * smoothstep( 0.4, 0.62, N.y + ( md.a - 0.5 ) * 0.3 + ( a.a - 0.5 ) * 0.2 ); c = mix( c, vec3( 0.4, 0.38, 0.325 ), 0.85 * bgW * g ); }
		float dry = clamp( ( md.a - 0.5 ) * 0.8 + ( lo.a - 0.5 ) * 1.0 + 0.45, 0.0, 1.0 ), st = ${few ? 'up' : 'max( 1.0 - smoothstep( 0.42, 0.66, N.y + ( ( md.a - 0.5 ) * 0.3 + ( lo.a - 0.5 ) * 0.4 ) * g ), tp )'};
		float fc = max( 1.0 - smoothstep( 0.32, 0.5, N.y ), tp ), kb = mix( 0.1, 0.86, fc ), kg = mix( 1.54, 0.12, fc ), hf = s.b * kb + s.g * kg, hb = S.b * kb + S.g * kg, led = ${few ? '0.0' : `smoothstep( 0.53, 0.63, S.a * 0.5 + md.a * 0.5 ) * st * ( 1.0 - g ) * ( 1.0 - tp ) * ( 1.0 - smoothstep( 0.0, 0.012, c.b - c.g ) ) * ( 1.0 - bgW )${own ? ' * step( 0.5, bgD )' : ''}`};
${own ? `		// (gr: the asphalt's gravel; where it runs out over the meadow's sheet it is gravel there too, not fragments in the grass's own green)
		float dE = bgD - 1.0, by = step( 0.5, bgD ), con = ${few ? 'bgS.z < 0.5 ? 0.0 : ' : 'step( 0.5, bgS.z ) * '}smoothstep( 0.3, 0.75, dE + ( md.a - 0.5 ) * 1.3 + ( a.a - 0.5 ) * 0.5 ) * smoothstep( 0.3, 1.0, bgS.y + ( md.a - 0.5 ) * 2.4 + ( a.a - 0.5 ) * 0.8 ), vW = max( 1.0 - smoothstep( 2.0, 4.0, dE ), ( 1.0 - smoothstep( 11.5, 13.5, dE ) ) * smoothstep( 0.55, 0.8, N.y ) ), gr = by * ( 1.0 - smoothstep( 0.2, 0.95, dE + ( md.a - 0.5 ) * 1.5 + ( a.a - 0.5 ) * 0.7 ) );
		c = mix( c, vec3( 0.5, 0.5, 0.47 ), gr * smoothstep( 0.015, 0.05, c.g - max( c.r, c.b ) ) );
		c = mix( c, mix( vec3( 0.42, 0.46, 0.29 ), vec3( 0.42, 0.385, 0.29 ), bgW ), ( 1.0 - g ) * by * step( mn, 0.76 ) * ( 1.0 - gr ) * vW ); g = mix( g, ( 1.0 - gr ) * ( 1.0 - 0.75 * smoothstep( 2.5, 5.0, dE ) * smoothstep( 0.5, 0.74, lo.a + ( md.a - 0.5 ) * 0.55 + ( a.a - 0.5 ) * 0.4 ) ), by * vW );
` : ''}		float wG = max( smoothstep( 0.4, 0.6, g + ( a.r - a.g ) * 0.45 + ( md.a - 0.5 ) * 0.55 ), led );
		vec3 cm = mix( c, vec3( 0.41, 0.45, 0.28 ), led ); float lm = dot( cm, vec3( 0.3, 0.59, 0.11 ) ); cm = mix( mix( vec3( lm ), cm, 0.56 ), lm * ${rim ? 'mix( vec3( 0.93, 0.98, 0.76 ), vec3( 0.99, 1.04, 0.88 ), bgL )' : own ? 'vec3( 0.93, 0.98, 0.76 )' : 'vec3( 0.99, 1.04, 0.88 )'}, ${rim ? '( 0.6 + 0.2 * bgL )' : own ? '0.6' : '0.8'} * ( 1.0 - bgW ) * ( 1.0 - led ) );
		float sw = 0.8 - 0.8 * smoothstep( 0.44, 0.66, md.a * 0.55 + lo.a * 0.45 ), ar = a.r - max( a.r - 0.44, 0.0 ) * sw;   // (ar: the turf; its straw only in patches)
		vec3 cG = cm * mix( vec3( 0.79, 0.86, 0.7 ), vec3( 1.01, 0.95, 0.78 ), dry ) * ( 0.38 + 1.46 * ar ) * ( 0.84 + 0.32 * md.a ) * mix( vec3( 0.98, 1.0, 0.98 ), vec3( 1.16, 1.03, 0.95 ), smoothstep( 0.4, 0.75, ar ) );
${own && !rim ? '' : `		float hp = smoothstep( 0.55, 0.7, 1.0 - lo.a + ( md.a - 0.5 ) * 0.3 ) * g${rim ? ' * smoothstep( 0.0, 0.8, bgL )' : ''}; cG = mix( cG, vec3( 0.27, 0.29, 0.18 ) * ( 0.5 + 0.95 * md.a ) * ( 0.5 + 1.4 * ar ), hp * 0.7 );
`}		vec3 cS = mix( c, vec3( 0.47, 0.46, 0.43 ), g ) * mix( vec3( 0.93, 0.95, 1.0 ), vec3( 1.05, 1.0, 0.93 ), md.a ) * ( 0.42 + 1.4 * a.g );
		vec3 cR = mix( mix( c, vec3( 0.42, 0.405, 0.38 ), 0.5 + 0.5 * g ), mix( vec3( 0.29, 0.28, 0.25 ), vec3( 0.45, 0.385, 0.3 ), step( 0.5, lo.a ) ), smoothstep( 0.5, 0.72, md.a ) * 0.5 ) * ${own ? 'mix( vec3( 0.98, 1.0, 1.02 ), vec3( 1.0 ), by ) * mix( 1.0, ( 0.08 + 1.84 * hf ) * ( 0.26 + 1.48 * hb ), 0.56 + 0.44 * by )' : '( 0.08 + 1.84 * hf ) * ( 0.26 + 1.48 * hb )'};
		bgR = st * mix( 1.0 - 0.92 * led, smoothstep( 0.5, 0.6, s.a * 0.3 + S.a * 0.35 + S.b * 0.35 + ( 1.0 - smoothstep( 0.2, 0.5, N.y ) ) * 0.16 - 0.03 ), g );
		vec3 col = mix( mix( cS, cG, wG ), cR, bgR ); c = mix( c, vec3( 0.775, 0.812, 0.85 ) * ( 0.9 + 0.12 * md.a + 0.1 * lo.a ), wi ); sn = max( sn, wi );
		${few ? '' : `float up = step( 0.5, bgR ); b = mix( b, a, max( uq, bz ) );   // (the relief towards the sun: the turf's from its second read, the face's from its own beds)
		bgE = mix( ( a.g - b.g ) * 1.1, ( ar - b.r + max( b.r - 0.44, 0.0 ) * sw ) * 0.9, wG ) * min( length( bL.xz ) / max( bL.y, 0.3 ), 1.6 ) * ( 1.0 - st ); bgE = mix( bgE * ( 1.0 - up ), ( hf - 0.5 ) * 0.5 * up, bgR ) * ( 1.0 - sn );${own ? ' bgK = mix( 1.0, 0.36 + 0.8 * smoothstep( 0.06, 0.52, hf ), bgR * ( 1.0 - sn ) * ( 0.5 + 0.5 * by ) );' : ''} `}bgR *= 1.0 - sn;
		${own ? (few ? 'if ( con > 0.0 ) ' : '') + '{ float jF = bgS.x / 5.0, jN = floor( jF ), jD = abs( fract( jF ) - 0.5 ); col = mix( col, vec3( 0.405, 0.41, 0.395 ) * ( 0.95 + 0.1 * fract( sin( jN * 12.9898 ) * 43758.5453 ) ) * ( 0.89 + 0.22 * md.a ) * ( 0.92 + 0.16 * a.a ) * ( 0.86 + 0.28 * a.g ) * ( 1.0 - 0.36 * smoothstep( 0.482, 0.492, jD ) ), con ); bgE *= 1.0 - con; bgR *= 1.0 - con; bgK = mix( bgK, 1.0, con ); } diffuseColor.rgb = bgC = diffuse * mix( col, c, sn );' : 'diffuseColor.rgb = mix( diffuse * mix( col, c, sn ), diffuseColor.rgb, pkSc ); bgR *= 1.0 - pkSc; pkE = mix( bgE, pkE, max( pkSc, sn ) );'}
	}`;
  /* ---- no shadow through the hill: the terrain casts none in the game's one shadow map (js/render.js), so whatever stands on a crest, or sticks out of
     the slope's far side, drew its shadow through the whole hill, a black wedge on a sunny meadow with nothing above it. Every spot of the ground knows
     how far towards the day's sun the hill begins (bgH, shade() below; 0: nothing in the way for 128 m); what casts from beyond that is left out. The
     four texels round the spot are read again for it, only where there is a shadow and a hill. Other suns (morning, evening, the moon): as before ---- */
  const sunDay = () => { const o = (T.def.look || {}).sunOff || [-80, 86, 62], l = Math.hypot(o[0], o[1], o[2]); return o.map(v => v / l); }, HILL = 128;
  const HILLV = () => `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	{ vec3 hD = vec3( directionalShadowMatrix[ 0 ][ 0 ].z, directionalShadowMatrix[ 0 ][ 1 ].z, directionalShadowMatrix[ 0 ][ 2 ].z ); float hL = length( hD ); if ( abs( dot( hD, vec3( ${sunDay().map(v => v.toFixed(5)).join(', ')} ) ) ) > 0.9995 * hL ) vBgA.y = ( 1.0 - bgH ) * ${HILL}.0 * hL; }
#endif`;
  function hillSun(sh) {
    sh.fragmentShader = sh.fragmentShader.replace(/getShadowMask\(\)/g, 'bgMask()').replace('#include <shadowmask_pars_fragment>', `#include <shadowmask_pars_fragment>
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
float bgTap( vec2 p, float z ) { float d = unpackRGBAToDepth( texture2D( directionalShadowMap[ 0 ], p ) ); return max( step( z, d ), step( vBgA.y, z - d ) ); }
#endif
float bgMask() {
	float m = getShadowMask();
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	if ( m < 1.0 && vBgA.y < 0.4 ) {
		vec3 c = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; float z = c.z + directionalLightShadows[ 0 ].shadowBias;
		vec2 s = directionalLightShadows[ 0 ].shadowMapSize, e = 1.0 / s, f = fract( c.xy * s + 0.5 ), p = c.xy - f * e;
		m = max( m, mix( mix( bgTap( p, z ), bgTap( p + vec2( e.x, 0.0 ), z ), f.x ), mix( bgTap( p + vec2( 0.0, e.y ), z ), bgTap( p + e, z ), f.x ), f.y ) );
	}
#endif
	return m;
}`);
  }
  /* ---- the bank that falls away under the road's own barrier: turf, not a rock face; the car's camera sees it nearly along its slope, so its picture is laid as
     that camera sees level ground (bgF: the shift back along the road for every metre down), and its blades stand upright, so that they catch the sun that
     only grazes the bank itself (the normal for the light bent half way up) ---- */
  const BANK = `
	objectNormal = normalize( mix( objectNormal, vec3( 0.0, 1.0, 0.0 ), 0.5 * smoothstep( 0.3, 1.4, bgF0.x ) * smoothstep( 0.32, 0.44, normal.y ) * ( 1.0 - smoothstep( 0.55, 0.8, normal.y ) ) ) );`;
  function tlaMat(m, own) {
    const key = m.customProgramCacheKey(), rim = own && /^sled/.test(key), prev = rim ? null : m.onBeforeCompile, t = tlaMap(), few = tlaLow(), mid = API.LOD.tier === 1, w = WI, sun = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask()';
    // (js/world-sled.js, the verge where no barrier stands: its filled shape, slope and colours come with the vertices and stay; its own grit would only be painted over by the picture below)
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(m, sh, r); sh.uniforms.bgT = { value: t }; sh.uniforms.bgW = w;
      if (own) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float bgD0;\nattribute vec3 bgS0;\nvarying float bgD;\nvarying vec3 bgS;\nvarying vec3 bgP;\nvarying vec3 bgN;' + (rim ? '\nattribute float sled;\nattribute vec2 bgF0;\nvarying float bgL;\nvarying vec2 bgF;' : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tbgP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; bgN = mat3( modelMatrix ) * normal; bgD = bgD0; bgS = bgS0;' + (rim ? ' bgL = sled; bgF = bgF0;' : '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + (rim ? BANK : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nuniform float bgW;' + (own ? '\nvarying float bgD;\nvarying vec3 bgS;\nvarying vec3 bgP;\nvarying vec3 bgN;' : '') + (rim ? '\nvarying float bgL;\nvarying vec2 bgF;' : '') + (few ? '' : ROB('bgW')))
        .replace('#include <color_fragment>', '#include <color_fragment>' + tlaFrag(own, few, mid, rim))
        .replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\n\treflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), mix( vec3( 1.56, 1.38, 1.36 ), vec3( 1.08, 0.94, 0.97 ), bgW ), bgR );');
      // the shared grit's reads (js/world-pikes.js pkGroundMat, the verges' map) would only be painted over by the picture above: the plain mean, that the merged scenery keeps, is enough
      { const mean = /\* mix\( 1\.0, (0\.\d+), pkSc \)/.exec(sh.fragmentShader);
        if (own) { if (!m.transparent && !m.alphaTest) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', ''); }
        else if (mean) sh.fragmentShader = sh.fragmentShader.replace(/#ifdef USE_MAP\n  vec4 pkT = /, '\tdiffuseColor.rgb *= ' + mean[1] + ';\n#if 0\n  vec4 pkT = '); }
      // (winter: the earth and dust that js/world-prehod.js lays along the asphalt's rim, bleached pink by the shared winter: under the snow the plough threw there)
      // (and further out nothing of it: its tufts' rims and dust stood in the clean snow as brown blots)
      if (own) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvec3 bgC;').replace('#include <specularmap_fragment>', `	if ( bgW > 0.5 && bgD > 0.5 && bgD < 2.6 ) { float zl = dot( diffuseColor.rgb, vec3( 0.333 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.72, 0.755, 0.8 ) * ( 0.7 + 0.45 * zl ), smoothstep( 0.02, 0.09, ( diffuseColor.r - diffuseColor.b ) / max( zl, 0.02 ) ) * ( 1.0 - smoothstep( 1.8, 2.6, bgD ) ) ); }
#ifdef PR_KNJ
	if ( bgW > 0.5 ) diffuseColor.rgb = mix( diffuseColor.rgb, bgC, smoothstep( 1.1, 2.0, bgD ) );
#endif
#include <specularmap_fragment>`);
      if (own) sh.fragmentShader = sh.fragmentShader.replace(sun, sun + ' * clamp( 1.0 + bgE, 0.4, 1.7 )');
      hillSun(sh);
      // (the cracks are shade, not colour: js/render-svetloba.js lifts every colour to a fifth, so a crack drawn in the colour alone stays grey)
      if (own && !few) sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', '\toutgoingLight *= bgK;\n#include <envmap_fragment>');
      // the light: the sun a little warm (not on the winter's snow), the sky's a little blue and only as much of it as the place sees (shade() below; bgA missing: open)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float bgA;\nattribute float bgH;\nvarying vec2 vBgA;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvBgA = vec2( bgA, 9.0 );' + HILLV());
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBgA;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n\treflectedLight.indirectDiffuse *= vec3( 0.97, 1.01, 1.08 ) * ( 1.0 - vBgA.x ); reflectedLight.directDiffuse *= mix( vec3( 1.13, 1.07, 0.96 ), vec3( 1.0 ), bgW ) * ( 1.0 - 0.4 * vBgA.x );');
    };
    m.customProgramCacheKey = () => key + 'baleaTla' + (own ? 1 : 0) + (few ? 'n' : mid ? 's' : ''); m.needsUpdate = true; return m;
  }
  /* ---- the buildings' materials up close: what a face is follows from its colour (the palettes above) and its slope: a sloped one tin in sheets with
     standing seams down the fall, a few streaks of rust; an upright one timber boards, plaster with the weather's streaks under the eaves,
     concrete with the formwork's panels, schist masonry in courses, glass with the sky in it. No vertex of its own; fades out where it gets finer than
     the pixels ---- */
  // (what each vertex is of, kept beside its colour, which the winter paints over: 0 schist, 1 timber, 2 plaster, 3 glass, 4 concrete)
  function bldKind(o) {
    const C = o.geometry.attributes.color, K = new Float32Array(C.count);
    for (let i = 0; i < K.length; i++) { const x = C.getX(i), y = C.getY(i), z = C.getZ(i), mn = Math.min(x, y, z); K[i] = x - z > 0.13 && mn < 0.62 ? 1 : mn > 0.665 ? 2 : z > x + 0.045 && x < 0.42 ? 3 : mn > 0.56 ? 4 : 0; }
    o.geometry.setAttribute('bgK', new THREE.BufferAttribute(K, 1));
  }
  function bldMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), t = tlaMap(), w = WI, few = API.LOD.tier < 2;   // (few, NIZKA and SREDNJA: one read of the picture, and its coarser pixels lose the seams sooner)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.bgT = { value: t }; sh.uniforms.bgW = w;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float bgK;\nvarying float bgM;\nvarying vec3 bgP;\nvarying vec3 bgN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tbgM = bgK; bgP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; bgN = mat3( modelMatrix ) * normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nuniform float bgW;\nvarying float bgM;\nvarying vec3 bgP;\nvarying vec3 bgN;\nfloat bH( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }')
        .replace('#include <color_fragment>', `
	{	vec3 N = normalize( bgN ), c = vColor; float l = length( N.xz ), u = l > 0.05 ? dot( bgP.xz, vec2( - N.z, N.x ) / l ) : bgP.x, y = l > 0.05 ? bgP.y : bgP.z;
		vec4 pt = texture2D( bgT, vec2( u, y ) * 0.11 + 0.3 ), sk = ${few ? 'pt' : 'texture2D( bgT, vec2( u * 0.19, y * 0.03 ) )'}; float f = smoothstep( ${few ? '0.014, 0.034' : '0.007, 0.022'}, gl_FragCoord.w );
		if ( N.y > 0.12 && N.y < 0.985 ) {   // tin (l: the seams run down the fall)
			float a = u / 0.6, k = fract( a ), id = floor( a ), v = floor( y / l / 1.7 + bH( vec2( id, 3.0 ) ) );
			c *= ( 0.9 + 0.2 * bH( vec2( id, v ) ) ) * ( 0.86 + 0.28 * pt.a ) * ( 1.0 + f * ( 0.22 * smoothstep( 0.86, 0.9, k ) * step( k, 0.94 ) - 0.42 * smoothstep( 0.93, 0.96, k ) ) );
${few ? '' : `			c = mix( c, vec3( 0.44, 0.29, 0.19 ), 0.5 * smoothstep( 0.6, 0.76, sk.a * 0.7 + pt.a * 0.3 ) );
`}			c = mix( c, vec3( 0.86, 0.89, 0.93 ), bgW * 0.92 );
		} else if ( l < 0.05 ) { c = mix( c * ( 0.84 + 0.32 * pt.a ), vec3( 0.86, 0.89, 0.93 ), bgW * 0.92 * step( 0.0, N.y ) );
		} else if ( abs( bgM - 1.0 ) < 0.5 ) {   // timber: boards along the wall
			float a = y / 0.21, k = fract( a ), id = floor( a ), v = floor( u / 3.4 + bH( vec2( id, 7.0 ) ) );
			c *= ( 0.8 + 0.4 * bH( vec2( id, v ) ) ) * ( 0.8 + 0.4 * ${few ? 'pt.a' : 'texture2D( bgT, vec2( u * 0.05, y * 0.7 ) ).a'} ) * ( 1.0 - 0.5 * f * smoothstep( 0.84, 0.92, k ) );
			c = mix( c, vec3( dot( c, vec3( 0.34 ) ) ) * vec3( 1.08, 1.03, 0.96 ), 0.45 * smoothstep( 0.45, 0.65, sk.a ) );
		} else if ( abs( bgM - 2.0 ) < 0.5 ) {   // plaster
			c *= ( 0.84 + 0.32 * pt.a ) * ( 0.9 + 0.28 * pt.r ) * mix( vec3( 1.03, 1.02, 1.0 ), vec3( 0.86, 0.85, 0.83 ), smoothstep( 0.25, 0.85, sk.a * 0.6 + pt.a * 0.4 ) );
		} else if ( abs( bgM - 3.0 ) < 0.5 ) {   // glass: the sky in it, a pane at a time
			c = mix( c, vec3( 0.56, 0.66, 0.76 ), 0.22 + 0.5 * bH( floor( vec2( u / 1.3, y / 2.7 ) ) ) * ( 0.5 + pt.a ) );
		} else if ( bgM > 3.5 ) {   // concrete
			vec2 q = vec2( u / 2.4, y / 1.2 ), k = abs( fract( q ) - 0.5 );
			c *= ( 0.93 + 0.14 * bH( floor( q ) ) ) * ( 0.82 + 0.36 * pt.a ) * ( 1.0 - 0.26 * f * max( smoothstep( 0.484, 0.492, k.x ), smoothstep( 0.468, 0.484, k.y ) ) ) * mix( 1.0, 0.76, smoothstep( 0.5, 0.75, sk.a ) );
		} else {   // schist masonry: flat stones in uneven courses, the joints in shadow
			vec4 wv = ${few ? 'pt' : 'texture2D( bgT, vec2( u, y ) * 0.23 )'};
			float a = ( y + 0.09 * sin( y * 2.3 ) + ( pt.a - 0.5 ) * 0.16 + ( wv.a - 0.5 ) * 0.14 ) / 0.27, id = floor( a ), k = fract( a ), r = bH( vec2( id, 1.0 ) ), b = ( u + ( wv.a - 0.5 ) * 0.5 ) / ( 0.32 + 0.6 * r ) + 7.0 * fract( r * 57.0 ), j = fract( b ), h = bH( vec2( id, floor( b ) ) );
			c = c * ( 0.8 + 0.36 * h ) * mix( vec3( 0.97, 0.99, 1.03 ), vec3( 1.05, 1.0, 0.92 ), fract( h * 7.0 ) ) * ( 0.62 + 0.55 * wv.g + 0.4 * pt.a );
			c *= 1.0 - 0.42 * f * max( smoothstep( 0.78, 0.95, k ), 0.8 * smoothstep( 0.41, 0.48, abs( j - 0.5 ) ) );
		}
		diffuseColor.rgb = diffuse * c; }`);
    };
    m.customProgramCacheKey = () => 'balea-bld' + (few ? 1 : 0); return m;
  }
  // the terrain, the verges and the banks (and the bridges' copies of them), the gravel strip along the asphalt (the verge's ground now, no band of its own)
  function ground(root, out, tMat) {
    const grit = World.api.vrGritTex(), done = new Set(); let gM = null, n = 0;
    tlaMat(tMat, 0); done.add(tMat); out.ownTex.push(tlaMap());
    root.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const m = o.material; if (m.map !== grit || !m.isMeshLambertMaterial || !m.vertexColors || done.has(m) || /pkGround/.test(m.customProgramCacheKey())) return;
      tlaMat(m, 1); done.add(m); if (!gM) gM = m; });
    const NP = T.px.length, rimE = [new Float32Array(NP), new Float32Array(NP)], rims = [];   // (rimE: how far out the sheet reaches, by side and sample of the road)
    /* how far below its own road a corner of the sheet lies, as a shift back along that road (BANK in tlaMat). The sheet is made sample by sample from the asphalt
       outwards, so its own road is that of the last corner at the asphalt's edge; the nearest one is the lower road for the foot of a bank between two. Every
       corner lies square to its sample, which is the check */
    const off = (x, z, i) => Math.abs((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]);
    const below = (g, p, a, rw) => { const F = new Float32Array(a.length * 2), I = new Int32Array(a.length), Y = new Uint8Array(NP); let c = -1, nf = 0, dm = 0, X = 0, Z = 0;
      const toe = () => { if (dm > 1.5) for (let j = 40; j < NP - 40 && !Y[c]; j += 3) { const u = (c + j) % NP; if ((T.px[u] - X) ** 2 + (T.pz[u] - Z) ** 2 < 400) Y[c] = 1; } dm = 0; };
      for (let k = 0; k < a.length; k++) { const x = p[k * 3], z = p[k * 3 + 2], e = Math.abs(rw[k]) - 1; if (e >= 0 && a[k] < 1.6 && off(x, z, e) < 0.02 && e !== c) { toe(); c = e; } if (c < 0) continue;
        let i = -1, m = 0.02; for (let s = -2; s <= 2; s++) { const j = (c + s + NP) % NP, u = off(x, z, j); if (u < m) { m = u; i = j; } }
        const d = i < 0 ? 0 : T.hy[i] - p[k * 3 + 1]; if (d > 0) { F[k * 2] = d; I[k] = i; if (d > 0.3) nf++; if (d > dm) { dm = d; X = x; Z = z; } } }
      if (nf) toe(); for (let k = 0; k < a.length; k++) if (F[k * 2] > 0) { let t = 0; for (let j = -4; j <= 4; j++) t += Y[(I[k] + j + NP) % NP]; F[k * 2 + 1] = Math.min(1, t / 3); }
      if (nf) g.setAttribute('bgF0', new THREE.BufferAttribute(F, 2)); st.bank = (st.bank || 0) + nf; };
    const HW = T.w, dist = (g) => { if (g.attributes.bgD0) return; const rw = g.attributes.sled ? new Int32Array(g.attributes.sled.count) : null; if (rw) rims.push([g, rw]); const p = g.attributes.position.array, a = new Float32Array(p.length / 3), b = new Float32Array(p.length); let dk = 0;   // (a vertex's distance out from the asphalt's edge + 1; 0: not known, the crags; bgS0: metres along the road, in from the barrier, 1 on a bridge's deck, concrete)
      for (let k = 0; k < a.length; k++) { const q = vrNear(p[k * 3], p[k * 3 + 2]); if (q.i < 0) continue; a[k] = 1 + Math.max(0, q.d - HW); if (rw) { const e = rimE[q.lat > 0 ? 1 : 0]; rw[k] = q.lat > 0 ? q.i + 1 : - q.i - 1; if (a[k] > e[q.i]) e[q.i] = a[k]; }
        const i = q.i; b[k * 3] = i * T.ds + (p[k * 3] - T.px[i]) * T.tx[i] + (p[k * 3 + 2] - T.pz[i]) * T.tz[i]; b[k * 3 + 1] = (q.lat > 0 ? T.br[i] : T.bl[i]) - q.d; if (onDeck(q) && Math.abs(p[k * 3 + 1] - T.hy[i]) < 0.9) { b[k * 3 + 2] = 1; dk++; } }
      g.setAttribute('bgD0', new THREE.BufferAttribute(a, 1)); if (rw) below(g, p, a, rw); if (dk) g.setAttribute('bgS0', new THREE.BufferAttribute(b, 3)); };
    root.traverse(o => { if (!gM || !o.isMesh || Array.isArray(o.material)) return; if (o.material.map && o.material.map === TEX.makadam && o.material.vertexColors) { o.material = gM; n++; } if (done.has(o.material) && o.material !== tMat) dist(o.geometry); });
    for (const [g, rw] of rims) { const A = g.attributes.sled, d = g.attributes.bgD0.array, P = g.attributes.position.array, M = g.attributes.normal.array;   // (the ribbon's own attribute, not read here otherwise: 1 along the sheet's outer edge, 0 from 3.7 m before it; there it rolls down onto the terrain and is lit as the terrain is, not as a kerb of light; not on a wall: there all its rows lie as far out, and a vertex up on it with the normal of level ground would paint a tongue of turf, in winter of snow)
      for (let k = 0; k < rw.length; k++) { let v = 0; if (rw[k]) { const e = rimE[rw[k] > 0 ? 1 : 0], i = Math.abs(rw[k]) - 1; for (let q = -2; q <= 2; q++) v = Math.max(v, e[(i + q + NP) % NP]); v = Math.max(0, Math.min(1, 1 - (v - 0.7 - d[k]) / 3)) * Math.max(0, Math.min(1, (M[k * 3 + 1] - 0.35) * 4)); } A.array[k] = v;
        const x = P[k * 3], z = P[k * 3 + 2]; if (v === 1 && Math.abs(P[k * 3 + 1] - caGround(x, z)) < 0.7) { const sx = (caGround(x + 1.2, z) - caGround(x - 1.2, z)) / 2.4, sz = (caGround(x, z + 1.2) - caGround(x, z - 1.2)) / 2.4, l = Math.hypot(sx, 1, sz); M[k * 3] = -sx / l; M[k * 3 + 1] = 1 / l; M[k * 3 + 2] = -sz / l; } }
      A.needsUpdate = g.attributes.normal.needsUpdate = true; }
    root.traverse(o => { if (o.isMesh && o.material === tMat && !o.renderOrder) o.renderOrder = 3; });   // (the terrain, the dearest ground, last of the opaque things: the road, the verges, the rocks and the turf in front of it spare its pixels)
    st.ground = [done.size, n];
    shade(root, done);
  }

  /* ---- the low cloud in the valley (Bâlea's afternoons: the damp air comes up it from the north): thin sheets hanging over the slope below the
     hairpins, only over ground well off the road (none of it over a road; from above it may veil a lower bend far off) and only where the ground falls away
     under them; soft where they meet the slope. One mesh: one draw call, one read of the ground's picture a pixel; its colour the haze's own ---- */
  function cloudlets(root) {
    const R = rng(LOOK.seed + 907), N = 7, pos = [], al = [], idx = [], few = API.LOD.tier === 0, sst = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    for (let s = T.startS + 40; s < T.startS + T.raceLen; s += few ? 74 : 52) for (const side of [-1, 1]) {
      const i = T.idx(s + R() * 30), a = R(), b = R(), c = R(), far = 62 + 70 * a, cx = T.px[i] + T.nx[i] * side * far, cz = T.pz[i] + T.nz[i] * side * far, g0 = caGround(cx, cz), y0 = Math.min(T.hy[i] - 5 - 7 * b, g0 + 20);
      if (y0 - g0 < 5 || vrDist(cx, cz) < 40) continue;
      const L = 48 + 34 * c, W = 24 + 16 * b, tx = T.tx[i], tz = T.tz[i], A = [], Q = [], O = [], id = {}; let mx = 0;
      for (let q = 0; q <= N; q++) for (let p = 0; p <= N; p++) { const u = p / N * 2 - 1, v = q / N * 2 - 1, x = cx + tx * u * L + T.nx[i] * v * W, z = cz + tz * u * L + T.nz[i] * v * W, y = y0 + 2.5 * Math.sin(u * 2.4 + a * 6) - 1.5 * v * v;
        const w = sst(1, 0.15, Math.hypot(u, v)) * sst(0.5, 7, y - caGround(x, z)) * sst(30, 48, vrDist(x, z)); mx = Math.max(mx, w); Q.push(x, y, z); A.push(w); O.push(vrDist(x, z) < 14); }
      if (mx < 0.35) continue;
      const at = (k) => { if (id[k] === undefined) { id[k] = pos.length / 3; pos.push(Q[3 * k], Q[3 * k + 1], Q[3 * k + 2]); al.push(A[k]); } return id[k]; };   // (only the corners in use; a quad that reaches the road, all but clear there anyway, is left out)
      st.cloudlets = (st.cloudlets || 0) + 1;
      for (let q = 0; q < N; q++) for (let p = 0; p < N; p++) { const k = q * (N + 1) + p; const c = [k, k + 1, k + N + 2, k + N + 1]; if (c.every(e => A[e] <= 0) || c.some(e => O[e])) continue; const [e0, e1, e2, e3] = c.map(at); idx.push(e0, e1, e2, e0, e2, e3); }
    }
    if (!idx.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ca', new THREE.Float32BufferAttribute(al, 1)); g.setIndex(idx);
    const uT = { value: 0 }, m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide }), t = tlaMap();
    m.onBeforeCompile = (sh) => { sh.uniforms.bgT = { value: t }; sh.uniforms.uT = uT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float ca;\nvarying vec3 cV;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tcV = vec3( position.xz, ca );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nuniform float uT;\nvarying vec3 cV;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n\tfloat cn = texture2D( bgT, cV.xy * 0.0085 + vec2( uT, uT * 0.4 ) ).a;\n\tdiffuseColor.a = smoothstep( 0.3, 0.95, cV.z * 0.75 + ( cn - 0.5 ) * 1.5 + 0.12 ) * smoothstep( 0.0, 0.35, cV.z ) * 0.62;\n\tdiffuseColor.rgb *= 0.95 + 0.12 * cn;'); };
    m.customProgramCacheKey = () => 'balea-cloudlets';
    const o = new THREE.Mesh(g, m); o.name = 'cloudlets'; o.renderOrder = 4; o.matrixAutoUpdate = false; o.userData.noShadow = true;
    o.onBeforeRender = (r, sc) => { uT.value = performance.now() * 1.6e-6 % 5; if (sc && sc.fog) m.color.copy(sc.fog.color).multiplyScalar(0.99); };   // (~0.2 m/s: it creeps)
    root.add(o);
  }

  /* ---- the light of the place: how much of the sky each spot of the ground sees, from the terrain itself (the height model with the road's cuts):
     the horizon in eight directions, up to 70 m away, on a 4 m grid between the vertices; small hollows a little darker, the edges of the cuts a
     little lighter; along the foot of a cut and under the barrier the narrow dark of the corner. One number per vertex (bgA: the part of the sky
     covered), worked out once when the world is built: nothing more to draw ---- */
  function shade(root, mats) {
    const BED = new Map(), NIC = new Map();
    const g = API.VR.G, Q = 4, W = Math.ceil(g.nx * API.VRC / Q) + 1, N = Math.ceil(g.nz * API.VRC / Q) + 1, H = new Float32Array(W * N).fill(NaN), S = new Float32Array(W * N).fill(NaN);
    const at = (i, j) => { i = i < 0 ? 0 : i >= W ? W - 1 : i; j = j < 0 ? 0 : j >= N ? N - 1 : j; const k = j * W + i; return H[k] === H[k] ? H[k] : (H[k] = caGround(g.x0 + i * Q, g.z0 + j * Q)); };
    const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], LEN = [0, 1].map(d => [1, 3, 7, 16].map(r => d ? Math.max(1, Math.round(r * 0.71)) : r)), y5 = new Float64Array(8);   // (all of it on the grid's own nodes: each height is read once)
    const node = (i, j) => { i = i < 0 ? 0 : i >= W ? W - 1 : i; j = j < 0 ? 0 : j >= N ? N - 1 : j; const key = j * W + i; if (S[key] === S[key]) return S[key];
      const h = at(i, j); let s = 0, m = 0; for (let k = 0; k < 8; k++) y5[k] = (at(i + DIR[k][0], j + DIR[k][1]) - h) / (k & 1 ? 5.66 : 4);
      for (let k = 0; k < 8; k++) { const [c, d] = DIR[k], own = Math.max(0, (y5[k] - y5[k ^ 4]) / 2); m += y5[k];   // (the slope's own tilt is in its normal already: only what stands above it)
        let t = y5[k]; for (let q = 1; q < 4; q++) { const r = LEN[k & 1][q]; t = Math.max(t, (at(i + c * r, j + d * r) - h) / (r * Q * (k & 1 ? 1.414 : 1))); } t = Math.max(0, t - own); s += t * t / (1 + t * t); }
      return S[key] = s / 8 + Math.max(-0.12, Math.min(0.3, m / 8 * 1.1)); };
    // (between the four nodes round it, those at its own height first: the edge of a wall does not take the dark of its foot, nor does a verge that stands over the terrain)
    const sky = (x, y, z) => { const a = (x - g.x0) / Q, b = (z - g.z0) / Q, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; let s = 0, w = 0;
      for (let k = 0; k < 4; k++) { const p = k & 1, q = k >> 1, n = node(i + p, j + q), up = y - at(i + p, j + q), e = (0.02 + (p ? u : 1 - u) * (q ? v : 1 - v)) / (0.5 + Math.abs(up)); s += (n > 0 ? n * Math.max(0, Math.min(1, 1.6 - up * 0.6)) : n) * e; w += e; } return s / w; };
    // (towards the day's sun: how near the ground stands over its ray by more than half a metre, 127 at the spot itself, 0 none within HILL metres; of the four
    // nodes round a vertex the nearest hill, what rightly shades the ground there, turf, barriers, the car, is nearer still; not of a node over 3 m below it, and up on a wall from the vertex itself)
    // (the steps along the ray are the same from every node: which four nodes and how much of each, how high the ray is, what is written down; only where the
    // car's shadow map reaches, by the road: RD, cells of 32 m)
    const SUN = sunDay(), Z = new Int8Array(W * N).fill(-1), RAY = [], hk = (k) => H[k] === H[k] ? H[k] : (H[k] = caGround(g.x0 + k % W * Q, g.z0 + Math.floor(k / W) * Q));
    for (let t = 6; t < HILL; t += t < 42 ? 4 : 8) { const a = SUN[0] * t / Q, b = SUN[2] * t / Q, p = Math.floor(a), q = Math.floor(b), u = a - p, v = b - q; RAY.push({ p, q, k: q * W + p, a: (1 - u) * (1 - v), b: u * (1 - v), c: (1 - u) * v, d: u * v, up: SUN[1] * t + 0.5, far: Math.round((1 - t / HILL) * 127) }); }
    const RW = (W >> 3) + 1, RN = (N >> 3) + 1, RD = new Uint8Array(RW * RN); for (let e = 0; e < T.px.length; e += 4) { const a = (T.px[e] - g.x0) / Q >> 3, b = (T.pz[e] - g.z0) / Q >> 3; for (let q = Math.max(0, b - 3); q <= Math.min(RN - 1, b + 3); q++) for (let p = Math.max(0, a - 3); p <= Math.min(RW - 1, a + 3); p++) RD[q * RW + p] = 1; }
    const sunward = (i, j, y) => { for (let n = 0; n < RAY.length; n++) { const r = RAY[n], m = i + r.p, q = j + r.q, k = j * W + i + r.k; if (m < 0 || q < 0 || m > W - 2 || q > N - 2) break; if (y + r.up < hk(k) * r.a + hk(k + 1) * r.b + hk(k + W) * r.c + hk(k + W + 1) * r.d) return r.far; } return 0; };
    const hill = (k, i, j, y) => { const h = hk(k); return h < y - 3 ? 0 : Z[k] >= 0 ? Z[k] : (Z[k] = sunward(i, j, h + 0.3)); };
    const behind = (o) => { const P = o.geometry.attributes.position.array, a = new Int8Array(P.length / 3); let n = 0; for (let e = 0; e < a.length; e++) { const x = (P[e * 3] - g.x0) / Q, z = (P[e * 3 + 2] - g.z0) / Q, i = Math.floor(x), j = Math.floor(z), y = P[e * 3 + 1], k = j * W + i; if (i < 0 || j < 0 || i > W - 2 || j > N - 2 || !RD[(j >> 3) * RW + (i >> 3)]) continue;
        if ((a[e] = y > Math.max(hk(k), hk(k + 1), hk(k + W), hk(k + W + 1)) + 1 ? sunward(Math.round(x), Math.round(z), y + 0.3) : Math.max(hill(k, i, j, y), hill(k + 1, i + 1, j, y), hill(k + W, i, j + 1, y), hill(k + W + 1, i + 1, j + 1, y)))) n++; }
      if (n) o.geometry.setAttribute('bgH', new THREE.BufferAttribute(a, 1, true)); st.hill = (st.hill || 0) + n; };
    // (the gully beside the bridge at 3532 m, in the bridge's and the bank's shadow all day: a black hole in the green slope from the road. Its bed is the
    // torrent's grey rubble, and the concrete and the rock round it throw some light into it)
    const bed = (x, y, z) => { const d = Math.hypot(x + 43, z - 487); if (d > 13) return 0; const v = vrNear(x, z); return v.i < 0 ? 0 : Math.max(0, Math.min(1, (T.hy[v.i] - y - 1.2) / 1.6)) * Math.min(1, (13 - d) / 6); };
    root.traverse(o => { if (!o.isMesh || !mats.has(o.material) || o.geometry.attributes.bgA) return; const p = o.geometry.attributes.position, a = new Int8Array(p.count), C = o.geometry.attributes.color;
      for (let k = 0; k < p.count; k++) { const q = bed(p.getX(k), p.getY(k), p.getZ(k)); if (q <= 0) continue; BED.set(o.geometry, (BED.get(o.geometry) || new Map()).set(k, q)); st.bed = (st.bed || 0) + 1; if (C) C.setXYZ(k, C.getX(k) + (0.3 - C.getX(k)) * 0.8 * q, C.getY(k) + (0.31 - C.getY(k)) * 0.8 * q, C.getZ(k) + (0.275 - C.getZ(k)) * 0.8 * q); }
      for (let k = 0; k < p.count; k++) { const q = (BED.get(o.geometry) || NIC).get(k) || 0, w = Math.max(-0.12, Math.min(0.45, 1.2 * sky(p.getX(k), p.getY(k), p.getZ(k)))) * (1 - q) - 0.65 * q; a[k] = Math.round(w * 127); st.shade = Math.max(st.shade || 0, w); st.shaded = (st.shaded || 0) + (w > 0.25 ? 1 : 0); }
      o.geometry.setAttribute('bgA', new THREE.BufferAttribute(a, 1, true)); if (!o.castShadow) behind(o); });
  }

  /* ---- the schist's outcrops: not boulders lying on the slope but the rock coming out of it, long along the contour, the downhill face high,
     the uphill side under the turf (the foliation of the crystalline schist; js/world-prelaz.js's flat slabs are off here, LOOK.cragFar -1).
     By the road where the slope is steep (as the shared ones), on the terrain's tiles over OpenStreetMap's rock and scree, in rows along
     its walls. In the scenery's batches: no draw calls of their own ---- */
  const CAP = [0.37, 0.44, 0.27], FOOT = [0.42, 0.66];
  function crag(g, x, z, len, wid, hgt, ang, col, R) {
    const G = caGround, c = Math.cos(ang), s = Math.sin(ang), vx = -s, vz = c, near = vrDist(x, z) < 45, r = rng(Math.abs(Math.round(x * 31 + z * 57)) + 7);
    const gv = (G(x + vx * 2, z + vz * 2) - G(x - vx * 2, z - vz * 2)) / 4, up = gv > 0 ? 1 : -1, n = near ? 9 : 6, ru = (r() - 0.5) * 0.3, run = 0.5 / Math.max(0.3, Math.abs(gv) - 0.1 - r() * 0.25);
    for (let k = 4 + 2 * n + (near ? Math.max(3, Math.min(5, Math.round(hgt / 0.5))) : 2) * (4 + 3 * n); k > 0; k--) R();   // (the places' own numbers: the next ones stay where they stood)
    // a bed of the schist: its broken face stands downhill, its top runs back flatter than the slope until the turf covers it (run: how far, for its height).
    // a, b: half its length and depth, h: the face's height
    const bed = (u0, v0, a, b, h, tw, t0) => {
      b = Math.max(0.3, Math.min(b, h * run)); a = Math.min(a, b * 1.9 + 0.35); h = Math.min(h, a * 0.6); b = Math.max(0.3, Math.min(b, h * run));   // (on a steep slope a bed is shallow, so it is short too: no long beams; and lower than it is long: a ledge, no tooth)
      const ct = Math.cos(tw), st = Math.sin(tw), F = [], B = [], A = [], lean = 0.05 + r() * 0.25, J = [-1, -0.5 + (r() - 0.5) * 0.4, 0.5 + (r() - 0.5) * 0.4, 1];
      const pt = (u, v) => { const p = u0 + u * ct - v * st, q = v0 + u * st + v * ct; return [x + c * p + vx * q, z + s * p + vz * q]; };
      const y1 = G(...pt(0, -up * b)) + h, tv = (G(...pt(0, up * b)) - 0.12 - y1) / 2;   // (the top's plane: from the face's upper edge down into the turf)
      J.forEach((j, k) => { const e = (k & 1 ? -0.3 : 0.25) * r() + (k % 3 ? 0 : 0.25), [fx, fz] = pt(j * a * (0.86 + r() * 0.18), -up * b * (1 - e)), [bx, bz] = pt(j * a * (0.62 + r() * 0.4), up * b * (0.72 + r() * 0.5));
        const gy = G(fx, fz), yp = y1 + ru * j * a + e * tv + (r() - 0.5) * 0.24 * h, y = k % 3 ? Math.max(gy + h * 0.45, Math.min(gy + h * 1.25, yp)) : Math.min(gy + h * 0.32, yp - h * 0.3),   // (its two ends sink into the turf)
          dx = -vx * up * lean * h, dz = -vz * up * lean * h;
        F.push([fx, y, fz]); A.push([fx + dx, Math.min(gy, G(fx + dx, fz + dz)) - 0.25, fz + dz]); B.push([bx, G(bx, bz) - 0.08 - r() * 0.1, bz]); });
      const cen = pt(0, 0), I = [cen[0], y1 - h * 2 - 1, cen[1]], m = (v, f) => v.map(q => q * f), top = [col[0] * t0, col[1] * t0, col[2] * t0 * 0.98], turf = r() < 0.45, E = J.map(() => turf ? top.map((v, i) => v + (CAP[i] - v) * (0.35 + 0.45 * r())) : m(top, 0.85));
      for (let k = 0; k < 3; k++) { const d = m(col, t0 * (0.72 + r() * 0.24)), w = m(d, FOOT[1]);
        g.quadO(A[k], A[k + 1], F[k + 1], F[k], null, I, null, [w, w, d, d]); g.triO(F[k], B[k], F[k + 1], top, I, E[k], top); g.triO(F[k + 1], B[k], B[k + 1], top, I, E[k], E[k + 1]); }
      for (const k of [0, 3]) { const d = m(col, t0 * (0.66 + r() * 0.24)), w = m(d, FOOT[1]), q = [B[k][0], B[k][1] - 0.3, B[k][2]]; g.quadO(A[k], q, B[k], F[k], null, I, null, [w, w, d, d]); }
    };
    // side by side along the slope and a little one above another, as the turf lets them through; in front of them lower ones that broke down
    const q = near ? 2 + Math.floor(r() * 2) : 2; let u = -len;
    for (let k = 0; k < q; k++) { const a = len / q * (0.7 + r() * 0.6); u += a * (k ? 0.9 : 1); bed(u, up * wid * ((k & 1 ? 0.3 : -0.3) + (r() - 0.5) * 0.5), a, wid * (0.5 + r() * 0.35), hgt * (0.35 + 0.4 * r()), (r() - 0.5) * 0.5, 0.96 + r() * 0.24); u += a * 0.9; }
    if (near) for (let k = 0, e = 1 + Math.floor(r() * 2); k < e; k++) bed((r() - 0.5) * 1.6 * len, -up * wid * (0.6 + r() * 0.5), len * (0.14 + r() * 0.16), wid * (0.22 + r() * 0.2), hgt * (0.18 + r() * 0.2), (r() - 0.5) * 0.9, 0.9 + r() * 0.25);
    // what broke off it: a few slabs lying on the turf below
    if (near) for (let k = 0, q = 2 + Math.floor(R() * 4); k < q; k++) { const u = (R() - 0.5) * 2 * len, v = -up * (wid * (1 + R() * 0.8) + R() * 2.5), px = x + c * u + vx * v, pz = z + s * u + vz * v; if (vrNear(px, pz).dd < 7.6 + 1) continue;
      slab(g, px, G(px, pz), pz, 0.2 + R() * R() * 0.7, 0.12 + R() * 0.3, 0.15 + R() * 0.4, R() * 3.14, (R() - 0.5) * 0.7, vary(col, R, 0.06), R, 1); }
  }
  // what of a body (its faces: flat polygons) lies behind the plane n [x, y, z, distance], closed with a face of its own (kind t)
  const clip = (F, n, t) => {
    const O = [], E = [], D = (p) => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - n[3];
    for (const f of F) { const o = []; o.t = f.t;
      f.forEach((p, k) => { const q = f[(k + 1) % f.length], u = D(p), v = D(q); if (u <= 0) o.push(p); if (u * v < 0) { const w = p.map((e, i) => e + (q[i] - e) * u / (u - v)); o.push(w); E.push(w); } });
      if (o.length > 2) O.push(o); }
    if (E.length < 3) return O;
    const c = [0, 1, 2].map(i => E.reduce((m, p) => m + p[i] / E.length, 0)), l = Math.hypot(n[0], n[1], n[2]), U = Math.abs(n[1]) > 0.8 * l ? [1, -n[0] / n[1], 0] : [-n[2], 0, n[0]];
    const V = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]], W = (p, B) => (p[0] - c[0]) * B[0] + (p[1] - c[1]) * B[1] + (p[2] - c[2]) * B[2], k = Math.hypot(...U) / Math.hypot(...V);
    const S = E.map(p => [Math.atan2(W(p, V) * k, W(p, U)), p]).sort((i, j) => i[0] - j[0]).map(e => e[1]), N = S.filter((p, i) => { const q = S[(i + 1) % S.length]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-4; });
    if (N.length > 2) { N.t = t; O.push(N); } return O;
  };
  // (how the ground falls under a stone r metres long, no steeper than the stone would still lie on)
  const slopeAt = (x, z, r) => { const e = Math.max(r, 0.3), gx = (caGround(x + e, z) - caGround(x - e, z)) / (2 * e), gz = (caGround(x, z + e) - caGround(x, z - e)) / (2 * e), k = Math.min(1, 1.1 / (Math.hypot(gx, gz) || 1)); return [gx * k, gz * k]; };
  // a loose slab of the schist: half length and width, thickness, turned, tilted: cut out by planes (the layer's, five broken sides, a split corner
  // or two), so that every face is flat (with a height for each corner its top was a sheet folded over); no underside
  function slab(g, x, y, z, lx, h, lz, rot, tilt, col, R, lie) {
    const q = Array.from({ length: 21 }, R), c = Math.cos(rot), s = Math.sin(rot), a0 = q[0] * 6.2832, n = 5, low = -(lie ? 0.2 + 0.15 * lx : 0.2) / h, [gx, gz] = lie ? slopeAt(x, z, lx) : [0, 0];
    // (in units of the slab: along, up, across)
    let F = [[[-4, low, -4], [4, low, -4], [4, 4, -4], [-4, 4, -4]], [[-4, low, 4], [4, low, 4], [4, 4, 4], [-4, 4, 4]], [[-4, low, -4], [-4, low, 4], [-4, 4, 4], [-4, 4, -4]], [[4, low, -4], [4, low, 4], [4, 4, 4], [4, 4, -4]], [[-4, 4, -4], [4, 4, -4], [4, 4, 4], [-4, 4, 4]]];
    for (let k = 0; k < n; k++) { const a = a0 + (k + (q[1 + k] - 0.5) * 0.7) / n * 6.2832; F = clip(F, [Math.cos(a), 0.02 + 0.3 * q[6 + k] * q[6 + k], Math.sin(a), 0.74 + q[11 + k] * 0.26], k); }
    let tu = tilt * lx / h, tv = tilt * 0.4 * lz / h; const tl = Math.hypot(tu, tv), m = Math.min(1, 0.85 / (tl || 1)); tu *= m; tv *= m;
    F = clip(F, [-tu, 1, -tv, 1], 7);
    for (let k = 0; k < (lx < 0.5 ? 0 : lx < 1 ? 1 : 2); k++) { const a = q[16 + k] * 6.2832, d = [Math.cos(a), 0.35 + 0.6 * q[18 + k], Math.sin(a)]; let M = -9; for (const f of F) for (const p of f) M = Math.max(M, p[0] * d[0] + p[1] * d[1] + p[2] * d[2]); F = clip(F, [...d, M - 0.14 - 0.24 * q[19 + k]], 8 + k); }
    const cen = [x, y + h * 0.3, z], at = (p) => { const u = p[0] * lx, v = p[2] * lz, X = c * u - s * v, Z = s * u + c * v; return [x + X, y + p[1] * h + gx * X + gz * Z, z + Z]; };
    for (const f of F) { const f0 = f.t < 7 ? 0.62 + q[16 + f.t] * 0.24 : 0.8 + 0.12 * q[11 + f.t - 7];
      // (the top: lichen and wet make every corner another grey, now and then one is mossy; the sides darker, to the foot)
      const C = f.map((p, k) => { if (f.t === 7) { const w = Math.sin((a0 + k * 1.7) * 127.1) * 43758.5, u = w - Math.floor(w), e = 0.66 + 0.34 * u, o = u > 0.84 ? 0.6 : 0; return [0.74, 0.78, 0.56].map((v, i) => col[i] * e * (1 - o + o * v)); }
        const t = Math.max(0, Math.min(1, (p[1] - low) / (0.7 - low))), e = f0 * (FOOT[0] + (1 - FOOT[0]) * t); return [col[0] * e, col[1] * e, col[2] * e]; });
      const P = f.map(at); for (let k = 1; k + 1 < f.length; k++) g.triO(P[0], P[k], P[k + 1], C[0], cen, C[k], C[k + 1]); }
  }
  // the schist's grey for the outcrops, and a low rib of it at a place of the shared roadside's: a low outcrop along the contour or a row of
  // half sunk slabs, all tilted the same way (the foliation), every fourth left out
  const schist = (R) => { const rc = LOOK.rockCols, c = vary(rc[Math.floor(R() * rc.length)], R, 0.05); return [c[0] * 0.72, c[1] * 0.75, c[2] * 0.785]; };
  function ribs(scen) {
    const R = rng(LOOK.seed + 977), G = caGround;
    return (x, z) => {
      const e = 2, gx = G(x + e, z) - G(x - e, z), gz = G(x, z + e) - G(x, z - e), ang = Math.atan2(gx, -gz) + (R() - 0.5) * 0.5, k = R(), col = schist(R), g = scen.get(x, z);
      if (k < 0.25 || pathNear(x, z) < 2) return; st.ribs++;
      if (k < 0.5) { const len = 1.8 + R() * 2.2; crag(g, x, z, len, len * (0.35 + R() * 0.2), 0.35 + R() * 0.45, ang, col, R); return; }
      const c = Math.cos(ang), s = Math.sin(ang), n = 2 + Math.floor(R() * 2), tl = (R() < 0.5 ? -1 : 1) * (0.2 + R() * 0.3); let u = -n * 0.8;
      for (let q = 0; q < n; q++) { const l = 0.45 + R() * R() * 1.1, v = (R() - 0.5) * 1.1, px = x + c * (u + l) - s * v, pz = z + s * (u + l) + c * v; u += l * 2 + 0.1 + R() * 0.7;
        slab(g, px, G(px, pz) - 0.12, pz, l, 0.22 + l * (0.2 + R() * 0.3), l * (0.45 + R() * 0.3), ang + (R() - 0.5) * 0.5, tl, vary(col, R, 0.04), R, 1); }
    };
  }
  // the shared builder's blocks at the foot of the cuts (js/world-prelaz.js; since the decision of 25. 12. 2026 they stand on the ground, none in
  // the air): each stays where it stands, as big as it is, only out of the shared batches into the schist's, for its picture, its grey and its break. A
  // block is what rock() draws: 33 faces one after another in its three shades (seven times two at the foot and two above them, five on top) of one of LOOK.rockCols
  function blocksTo(scen, to) {
    const SH = [...Array(28)].map((_, k) => k % 4 < 2 ? 0.84 : 0.98).concat([1.1, 1.1, 1.1, 1.1, 1.1]), W = [0.73, 0.75, 0.78], n = SH.length;   // (W, the bluer grey of the loose stones: no turf on its ledges, tlaFrag led)
    const same = (a, b) => Math.abs(a - b) < 1e-6, ours = (r, g, b) => LOOK.rockCols.some(q => same(r * q[1], g * q[0]) && same(b * q[1], g * q[2]));
    for (const g of scen.map.values()) {
      const { P, N, C } = g, m = P.length / 9, runs = [];
      for (let t = 0; t + n <= m; t++) { const o = t * 9, c = [C[o] / SH[0], C[o + 1] / SH[0], C[o + 2] / SH[0]]; if (!(c[0] > 0) || !ours(c[0], c[1], c[2])) continue;
        let k = 0; for (; k < n * 9; k++) if (!same(C[o + k], c[k % 3] * SH[Math.floor(k / 9)])) break;
        if (k === n * 9) { runs.push(t); t += n - 1; } }
      if (!runs.length) continue;
      const R = { P: [], N: [], C: [] }; let from = 0;
      const stay = (a, b) => { for (let k = a * 9; k < b * 9; k++) { R.P.push(P[k]); R.N.push(N[k]); R.C.push(C[k]); } };
      for (const t of runs) { stay(from, t); from = t + n; const o = t * 9, q = to.get(P[o], P[o + 2]); broken(P, o, n, q); for (let k = o; k < o + n * 9; k += 3) { const l = (C[k] + C[k + 1] + C[k + 2]) / 3; q.C.push(l * W[0], l * W[1], l * W[2]); } st.sharedBlocks++; }
      stay(from, m); g.P = R.P; g.N = R.N; g.C = R.C;
    }
  }
  // such a block as the schist breaks, its n faces from P[o] into q: five corners instead of seven (two of them drawn in to the edge between their
  // neighbours), on top one cleavage plane, tilted and nearly as wide as the block. Its foot's ring only moves inwards, at its height: it stands as it stood
  function broken(P, o, n, q) {
    const V = [], id = new Map(), F = [];
    for (let k = 0; k < n * 3; k++) { const p = [P[o + k * 3], P[o + k * 3 + 1], P[o + k * 3 + 2]], key = p.map(v => v.toFixed(3)).join(); if (!id.has(key)) { id.set(key, V.length); V.push(p); } F.push(id.get(key)); }
    const rg = [0, 1, 2, 3, 4, 5, 6], B = rg.map(k => V[F[k * 12]]), M = rg.map(k => V[F[k * 12 + 6]]), U = rg.map(k => { const f = ((k + 6) % 7) * 12 + 6; return V[F[f + 1]] === M[k] ? V[F[f + 2]] : V[F[f + 1]]; });
    const R = rng(Math.abs(Math.round(B[0][0] * 10) * 73856093 ^ Math.round(B[0][2] * 10) * 19349663)), avg = (g, i) => g.reduce((s, p) => s + p[i], 0) / 7, cx = avg(M, 0), cz = avg(M, 2), ym = avg(M, 1), yt = avg(U, 1), th = R() * 6.2832, tl = 0.35 + R() * 0.5, out = 0.5 + R() * 0.3;
    const a = Math.floor(R() * 7), b = (a + 2 + Math.floor(R() * 3)) % 7, e = Math.max(...M.map(p => Math.hypot(p[0] - cx, p[2] - cz)));
    for (let k = 0; k < 7; k++) { const f = out + (R() - 0.5) * 0.25; for (const i of [0, 2]) U[k][i] += (M[k][i] - U[k][i]) * f; }
    for (const g of [B, M, U]) for (const k of [a, b]) { const l = g[(k + 6) % 7], r = g[(k + 1) % 7], f = 0.35 + R() * 0.3; for (const i of [0, 2]) g[k][i] = l[i] + (r[i] - l[i]) * f; }
    const low = (p) => tl * (yt - ym) * (0.5 - ((p[0] - cx) * Math.cos(th) + (p[2] - cz) * Math.sin(th)) / (2 * e));   // (how far under its highest edge the cleavage plane lies here)
    for (const p of U) p[1] = yt - low(p); for (const p of M) p[1] -= 0.7 * low(p);
    for (let k = 0; k < n * 3; k += 3) { const [x, y, z] = [V[F[k]], V[F[k + 1]], V[F[k + 2]]], u = [y[0] - x[0], y[1] - x[1], y[2] - x[2]], v = [z[0] - x[0], z[1] - x[1], z[2] - x[2]];
      const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1; for (const p of [x, y, z]) { q.P.push(...p); q.N.push(m[0] / l, m[1] / l, m[2] / l); } }
  }
  // the glades by the road where the flocks, the chamois and the bears graze: js/world-zivali.js chooses the places itself and leaves one empty when a second
  // stone or a path's edge comes into it, so none of these outcrops lies there and the trodden path keeps to its own width (each still takes its random numbers: all the others stay where they are)
  const GLADES = [[-96, -304, 16], [-114, -187, 13.2], [-172, -87, 10.5], [302, 83, 14]], glade = (x, z) => GLADES.some(g => Math.hypot(x - g[0], z - g[1]) < g[2]);
  /* ---- the rocks' feet are cut off a hand under the turf: nobody sees what lies deeper, but the terrain casts no shadow, so the sun reached it
     through the hill and it drew dark blots on the meadow beyond, with nothing above them ---- */
  function trim(ch) {
    const D = 0.2;
    for (const g of ch.map.values()) {
      const P = g.P, N = g.N, C = g.C, p = [], n = [], c = [], V = P.length / 3, cut = (i, j, t) => { const o = []; for (const A of [P, N, C]) for (let q = 0; q < 3; q++) o.push(A[i * 3 + q] + (A[j * 3 + q] - A[i * 3 + q]) * t); return o; };
      const H = (v) => v[1] - caGround(v[0], v[2]), put = (...L) => { for (const v of L) { p.push(v[0], v[1], v[2]); n.push(v[3], v[4], v[5]); c.push(v[6], v[7], v[8]); } }, half = (a, b) => H([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
      // (the edge from a corner above, u, to one deep down, d: where it is D under the ground; the ground is no plane, so the place is looked up again)
      const edge = (u, d, hu, hd) => { let t = (hu + D) / (hu - hd), v = cut(u, d, t), h = H(v); if (h > - 0.5 * D) { t += (1 - t) * Math.min(1, (h + D) / (h - hd)); v = cut(u, d, t); h = H(v); } return h > - 0.4 * D ? null : v; };
      for (let k = 0; k < V; k += 3) {
        const v = [cut(k, k, 0), cut(k + 1, k, 0), cut(k + 2, k, 0)], h = v.map(H), deep = h.map((q) => q < - D - 0.15), m = deep.filter(Boolean).length;
        if (Math.max(...h) < - 0.05 && Math.max(half(v[0], v[1]), half(v[1], v[2]), half(v[2], v[0])) < - 0.05) continue;
        if (m === 2) { const i = deep.indexOf(false), j = (i + 1) % 3, l = (i + 2) % 3, a = h[i] > - D && edge(k + i, k + j, h[i], h[j]), b = a && edge(k + i, k + l, h[i], h[l]); if (b && half(a, b) < - 0.3 * D) { put(v[i], a, b); continue; } }
        else if (m === 1) { const i = deep.indexOf(true), j = (i + 1) % 3, l = (i + 2) % 3; if (h[i] < - 0.7 && h[j] > - D && h[l] > - D) { const a = edge(k + j, k + i, h[j], h[i]), b = a && edge(k + l, k + i, h[l], h[i]); if (b && half(a, b) < - 0.3 * D) { put(v[j], v[l], b, v[j], b, a); continue; } } }
        put(...v);
      }
      g.P = p; g.N = n; g.C = c;
    }
  }
  function outcrops(scen, T, excluded, inLake, onSide) {
    const R = rng(LOOK.seed + 131), G = caGround, P = PP, LOD = API.LOD, none = new API.Chunks(160), at = (x, z) => (glade(x, z) ? none : scen).get(x, z);   // (none: never added to the scene)
    const grad = (x, z) => [G(x + 3, z) - G(x - 3, z), G(x, z + 3) - G(x, z - 3)];
    const ok = (x, z, r) => !(excluded(x, z, 1) || inLake(x, z) || vrNear(x, z).dd < r + 3 || pathNear(x, z) < r * 0.6 + 1);
    const put = (x, z, len, wid, hgt, ang) => {   // (no taller than half their length: the schist's outcrops low, layered)
      if (!ok(x, z, len)) return false; crag(at(x, z), x, z, len, wid, Math.min(hgt, len * 0.5), ang, tone(), R); return !glade(x, z); };
    const tone = () => schist(R);
    const contour = (x, z) => { const [gx, gz] = grad(x, z); return Math.atan2(gx, -gz) + (R() - 0.5) * 0.6; };
    // by the road: where the slope is steep or the land cover rock (as the shared crags, 8-88 m off the road)
    for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {
      if (R() < 0.4) continue;
      const [x, z] = onSide(s, side, 8 + R() * 80); if (vrDist(x, z) > LOD.cap(130)) continue;
      const [gx, gz] = grad(x, z), sl = Math.hypot(gx, gz) / 6; if (sl < 0.6 && API.vrLC(x, z) !== 4) continue;
      const n = 1 + Math.floor(R() * 3);
      for (let q = 0; q < n; q++) { const qx = x + (R() - 0.5) * 12, qz = z + (R() - 0.5) * 12, len = 2.5 + R() * 4.5;
        if (put(qx, qz, len, len * (0.4 + R() * 0.25), 0.7 + R() * 1.3 + Math.min(1.2, sl * 0.8), contour(qx, qz))) st.crags++; }
    }
    // what fell from the cuts: clusters of the schist's slabs at their foot and on the bank below, small ones among bigger ones
    for (let s = 12; s < T.len - 12; s += 6) for (const side of [-1, 1]) {
      if (R() < 0.45) continue;
      const [x, z] = onSide(s, side, 1.2 + Math.pow(R(), 1.6) * 34); if (vrDist(x, z) > LOD.cap(90)) continue;
      const [gx, gz] = grad(x, z), sl = Math.hypot(gx, gz) / 6, c = API.vrLC(x, z); if (sl < 0.3 && c !== 4 && c !== 7) continue;
      for (let q = 0, n = 2 + Math.floor(R() * 5), sz = 0.25 + R() * R() * 0.9; q < n; q++, sz = 0.14 + R() * R() * 0.6) { const a = R() * 6.2832, d = q ? 0.5 + R() * 2.6 : 0, qx = x + Math.cos(a) * d, qz = z + Math.sin(a) * d;
        if (vrNear(qx, qz).dd < sz + 0.7 || excluded(qx, qz, 1) || inLake(qx, qz) || pathNear(qx, qz) < sz + 0.8) continue;
        slab(at(qx, qz), qx, G(qx, qz) - 0.03, qz, sz * 1.2, sz * (0.4 + R() * 0.5), sz * (0.7 + R() * 0.3), R() * 3.14, (R() - 0.5) * 0.8, tone(), R, 1); if (!glade(qx, qz)) st.blocks++; }
    }
    // the terrain's tiles over OpenStreetMap's rock and scree
    const Gt = P.G, Lt = API.VRC * API.VRT;
    for (let tj = 0; tj < Gt.ntz; tj++) for (let ti = 0; ti < Gt.ntx; ti++) {
      const on = API.vrTileOn(ti, tj); if (!on) continue;
      const M = LOD.count(on === 1 ? 40 : 16);
      for (let q = 0; q < M; q++) { const x = Gt.x0 + (ti + R()) * Lt, z = Gt.z0 + (tj + R()) * Lt, c = API.vrLC(x, z), r = R();
        if (!(c === 4 && r < 0.7) && !(c === 7 && r < 0.18)) continue;
        const [gx, gz] = grad(x, z), sl = Math.hypot(gx, gz) / 6, big = on === 1 ? 1 : 1.5, len = (3 + R() * 5) * big;
        if (put(x, z, len, len * (0.3 + R() * 0.25), (0.9 + R() * 1.5 + Math.min(1.5, sl)) * big, contour(x, z))) st.cragsRock++; }
    }
    // in rows along the walls (on the terrain's tiles: beyond them the far view's grey)
    for (const [, p] of CLIFFS) for (let a = 0; a + 3 < p.length; a += 2) {
      const ax = p[a], az = p[a + 1], dx = p[a + 2] - ax, dz = p[a + 3] - az, l = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
      for (let t = R() * 9; t < l; t += 7 + R() * 5) { const x = ax + dx * t / l, z = az + dz * t / l;
        if (!API.vrTileOn(Math.floor((x - Gt.x0) / Lt), Math.floor((z - Gt.z0) / Lt))) continue;
        const len = 4 + R() * 5; if (put(x, z, len, len * (0.4 + R() * 0.2), 2.5 + R() * 3.5, ang + (R() - 0.5) * 0.3)) st.cragsWall++; }
    }
  }

  /* ---- the road's bridges (def.bridges, OpenStreetMap: bridge=yes, layer 1; the DN7C's over the streams of the cirque): a reinforced
     concrete slab, its edge beams' faces ~1.1 m deep along both sides from the paved verge's edge (js/world-prelaz.js: the verge ends there,
     the steel rail on the barrier line), its underside, at each end the abutment's wall down to the ground, under the longer ones piers
     ~22 m apart across the deck (their number an assumption: OpenStreetMap maps no piers). In the scenery's batches: no draw calls of their own ---- */
  function decks(scen) {
    const DK = [0.7, 0.69, 0.66], SOF = [0.5, 0.5, 0.48], AB = [0.62, 0.61, 0.58], E = 0.42, Y0 = -0.08, Y1 = -1.2;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    for (const [a, b] of T.def.bridges || []) {
      const i0 = T.idx(T.startS + a), i1 = T.idx(T.startS + b), lo = Math.min(i0, i1), hi = Math.max(i0, i1);
      for (let i = lo; i < hi; i++) { const j = i + 1, g = scen.get(T.px[i], T.pz[i]), oL = -(T.bl[i] + E), oR = T.br[i] + E, pL = -(T.bl[j] + E), pR = T.br[j] + E;
        for (const [oi, oj] of [[oL, pL], [oR, pR]]) g.quadO(Pt(i, oi, Y0), Pt(j, oj, Y0), Pt(j, oj, Y1), Pt(i, oi, Y1), DK, Pt(i, 0, -0.6));
        g.quadO(Pt(i, oL, Y1), Pt(j, pL, Y1), Pt(j, pR, Y1), Pt(i, oR, Y1), SOF, Pt(i, 0, 0)); }
      const wall = (i, w) => { const c = Pt(i, (T.br[i] - T.bl[i]) / 2, 0), W = T.bl[i] + T.br[i] + 2 * E - 0.2, ang = Math.atan2(T.tz[i], T.tx[i]);
        let yg = 1e9; for (const o of [-T.bl[i], 0, T.br[i]]) { const q = Pt(i, o, 0); yg = Math.min(yg, caGround(q[0], q[2])); }
        const top = T.hy[i] + Y1 - 0.02; if (top - yg < 0.4) return false;
        const gb = scen.get(c[0], c[2]), Wp = W * (w > 1.1 ? 1 : 0.62), nl = Math.max(1, Math.round((top - yg) / 1.6)), hl = (top - 0.45 - yg + 0.6) / nl;   // (cast in lifts ~1.6 m high, each a little narrower than the one under it, darker towards the damp foot)
        for (let k = 0; k < nl; k++) { const u = nl > 1 ? k / (nl - 1) : 1, q = 0.7 + 0.2 * u + 0.06 * (k % 2), e = 0.05 * (nl - k); box(gb, c[0], yg - 0.6 + hl * k, c[2], w + e, hl, Wp + e, ang, [AB[0] * q * (0.94 + 0.06 * u), AB[1] * q, AB[2] * q * (0.9 + 0.1 * u)], null, true); }
        box(gb, c[0], top - 0.45, c[2], w + 0.3, 0.45, Wp + 0.4, ang, AB, null); return true; };
      wall(lo, 1.2); wall(hi, 1.2);
      const len = Math.abs(b - a), np = Math.floor(len / 22);
      for (let k = 1; k <= np; k++) if (wall(Math.round(lo + (hi - lo) * k / (np + 1)), 1.0)) st.piers++;
      st.decks++;
    }
  }

  /* ---- a culvert where a stream of def.streams passes under the road and no bridge of def.bridges carries the road there (OpenStreetMap: its
     line crosses the DN7C's; a culvert is how a mountain road takes a brook under it, mapped or not, as the one tunnel=culvert by the lake's
     outflow): a low concrete headwall across the stream's end ~2.8 m wide and 0.35 m thick, ~0.35 m above the ground behind it, 0.5 to 1.2 m
     above the stream's (it holds the bank, no slab standing free: the survey of 23. 12. 2026), the pipe's dark round mouth (~1 m at the most,
     OpenStreetMap gives no size: an assumption) at its foot facing down (or up) the stream. In the scenery's batches: no draw calls of their own ---- */
  function culvert(scen, x, z, ux, uz) {
    const g = scen.get(x, z), yg = caGround(x, z), back = Math.max(caGround(x - ux * 1.2, z - uz * 1.2), caGround(x - ux * 2.4, z - uz * 2.4));
    const top = yg + Math.min(1.2, Math.max(0.5, back - yg + 0.35)), ang = Math.atan2(uz, ux), CON = [0.64, 0.63, 0.6], DARK = [0.1, 0.11, 0.11];
    const cx = x - ux * 0.5, cz = z - uz * 0.5;   // (the wall a little back towards the road, the ribbon's end at its face)
    box(g, cx, yg - 0.6, cz, 0.35, top - yg + 0.6, 2.8, ang, CON, [0.7, 0.69, 0.66], true);
    const mx = cx + ux * 0.19, mz = cz + uz * 0.19, R = Math.min(0.5, top - yg - 0.15), sd = 10, ca = Math.cos(ang + Math.PI / 2), sa = Math.sin(ang + Math.PI / 2), P = [];
    for (let k = 0; k <= sd; k++) { const a = Math.PI * k / sd; P.push([mx + ca * Math.cos(a) * R, yg + 0.05 + Math.sin(a) * R, mz + sa * Math.cos(a) * R]); }
    const c0 = [mx, yg + 0.05, mz]; for (let k = 0; k < sd; k++) g.triO(c0, P[k], P[k + 1], DARK, [cx - ux, yg + 0.3, cz - uz]);
    st.culverts++;
  }

  /* ---- the brook: the Pârâul Bâlea out of the lake down the valley and the rills into it (OpenStreetMap's waterway=stream, def.streams):
     a ribbon of water ~2.2 m wide on the ground (a stream in OpenStreetMap is one a man can jump over: its width an assumption within that),
     each edge on its own ground, in the water's texture; one mesh named 'brook': the sounds by the road hear a brook all along it
     (js/sfx-okolje.js), whatever its tilt across a slope (the line crosses the elevation model's slopes, its gully finer than the grid:
     its shape alone would tell a waterfall there; OpenStreetMap maps no waterfall by the road). Under the road's bridges it goes on (where the
     ground is 1.6 m and more below the deck), elsewhere it ends at the road (its culverts, none within 12 m of a bridge); not in the
     lake, only within 600 m of the road (the near terrain); clear grey-green over the schist, whiter where it falls steeply ---- */
  // the brook's bed and water: across the ribbon (bk.x: metres from its line) the ragged edge of the bed, its schist blocks (the ground's picture), dry
  // outside, dark and wet by the water; the water clear over the dark stones, the higher ones standing out of it, white where it falls (bk.z)
  function brookMat(U) {
    const m = new THREE.MeshPhongMaterial({ map: TEX.water, shininess: 60, specular: 0x55605f, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), t = tlaMap(), few = tlaLow();   // (few, NIZKA: four reads of the picture instead of nine: the foam's second layer from the stones' picture, no ripples' relief)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.bgT = { value: t }; sh.uniforms.uT = U.uT; sh.uniforms.uWHor = API.WSKY.hor;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bk;\nvarying vec3 bkV;\nvarying vec2 bkP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tbkV = bk; bkP = ( modelMatrix * vec4( position, 1.0 ) ).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nuniform float uT;\nuniform vec3 uWHor;\nvarying vec3 bkV;\nvarying vec2 bkP;')
        .replace('#include <map_fragment>', `
	vec4 k0 = texture2D( bgT, bkP * 0.043 + 0.17 ), k1 = texture2D( bgT, bkP * 0.145 ), k2 = texture2D( bgT, bkP * 0.37 + 0.4 );
	float fa = bkV.z, u = bkV.x + ( k0.a - 0.5 ) * 1.2 + ( k1.a - 0.5 ) * 0.6, au = abs( u );
	if ( au > 1.6 + ( k0.r - 0.35 ) * 1.4 + ( k1.g - 0.3 ) * 1.6 + ( k2.g - 0.3 ) * 0.7 ) discard;
	float hs = k1.g * 0.8 + k2.g * 0.4, dp = 1.0 - au / ( 1.02 + ( k1.a - 0.5 ) * 0.5 );   // (the stones' height; the water's depth, 0 at its edge)
	float wa = smoothstep( - 0.05, 0.05, dp - max( hs - 0.36, 0.0 ) * 1.7 );
	float sp = 0.6 + 1.8 * fa, t1 = bkV.y - uT * sp, n1 = texture2D( bgT, vec2( u * 0.2, t1 * 0.052 ) ).a, n2 = ${few ? 'k2.a' : 'texture2D( bgT, vec2( u * 0.6 + 0.3, ( bkV.y - uT * sp * 1.4 ) * 0.13 ) ).a'};
	float fo = smoothstep( mix( 0.86, 0.5, fa ), mix( 1.12, 0.86, fa ), n1 * 0.62 + n2 * 0.5 + k1.g * 0.5 ) * wa;
	vec3 sto = mix( vec3( 0.46, 0.46, 0.44 ), vec3( 0.35, 0.37, 0.27 ), smoothstep( 0.45, 0.75, k0.a ) * 0.6 ) * ( 0.42 + 1.5 * hs ) * mix( 0.52, 1.0, smoothstep( 0.05, 0.6, - dp ) );
	vec3 wat = mix( vec3( 0.25, 0.27, 0.235 ) * ( 0.5 + 1.5 * k2.g ), vec3( 0.12, 0.165, 0.155 ), smoothstep( 0.1, 0.8, dp ) * 0.75 );
	diffuseColor.rgb = mix( mix( sto, wat, wa ), vec3( 0.78, 0.81, 0.82 ), fo * 0.92 );`)
        .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\n\tspecularStrength = mix( 0.12, 1.0, wa ) * ( 1.0 - 0.8 * fo );')
        .replace('#include <normal_fragment_maps>', few ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
	{ vec2 rq = vec2( u * 0.33, t1 * 0.16 ); float r0 = texture2D( bgT, rq ).a, r1 = texture2D( bgT, rq + vec2( 0.014, 0.0 ) ).a, r2 = texture2D( bgT, rq + vec2( 0.0, 0.014 ) ).a;
	normal = normalize( normal + ( viewMatrix * vec4( r0 - r1, 0.0, r0 - r2, 0.0 ) ).xyz * 2.2 * wa ); }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += uWHor * ( 0.02 + 0.98 * pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 5.0 ) ) * wa * ( 1.0 - fo ) * 0.7;');
    };
    m.customProgramCacheKey = () => 'balea-brook' + (few ? 'n' : ''); return m;
  }
  function brook(root, out, scen, rks) {
    if (!TEX || !TEX.water || !(T.def.streams || []).length) return;
    const lakes = (T.def.lakes || []).map(l => { const p = []; for (let k = 1; k + 1 < l.length; k += 2) p.push([l[k], l[k + 1]]); return p; });
    const inLake = (x, z) => lakes.some(p => { let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
      return c; });
    // (across: the water's half width HW, the stony bed's BW; the pieces up to ~300 m, by cells: a mesh each, so that only the near ones are drawn)
    const HW = 1.1, BW = 2.4, OFF = [-BW, -HW, 0, HW, BW], STEP = 3, NEW = 1431, runs = [], R = rng(LOOK.seed + 977), few = API.LOD.tier === 0; let run = null;
    const sec = (q, fine) => { const [x, z, nx, nz, f, v] = q, a = run.p.length / 3, h = OFF.map((o, j) => caGround(x + nx * o, z + nz * o) + (j % 4 ? 0.1 : 0.03)); if (!fine) h[2] = (h[1] + h[3]) / 2;
      OFF.forEach((o, j) => { const ex = x + nx * o, ez = z + nz * o; run.p.push(ex, h[j], ez); run.k.push(o, v, f); run.u.push(ex / 14, -ez / 14); }); return a; };
    const join = (a, b) => { for (let j = 0; j < 4; j++) run.i.push(a + j, a + j + 1, b + j + 1, a + j, b + j + 1, b + j); };
    for (const s of T.def.streams) {
      const q = s.p, pts = [];
      for (let k = 0; k + 3 < q.length; k += 2) { const ax = q[k], az = q[k + 1], bx = q[k + 2], bz = q[k + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / STEP));
        for (let i = k ? 1 : 0; i <= n; i++) pts.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n]); }
      const y = pts.map(([x, z]) => caGround(x, z));
      let prev = -1, last = -1, cut = false, first = 0, from = false, was = null, way = 0;
      // (the nearest road at one of its bridges, m metres round it)
      const atBridge = (n, m) => { if (n.i < 0) return false; const r = n.i * T.ds - T.startS; return (T.def.bridges || []).some(([a, b]) => r > a - m && r < b + m); };
      const under = (x, z) => { const n = vrNear(x, z); return atBridge(n, 1) && (n.dd > 0 || T.hy[n.i] - caGround(x, z) > 1.6); };
      const mouth = (i, j) => { const [x, z] = pts[i], [ox, oz] = pts[j], l = Math.hypot(ox - x, oz - z) || 1; if (!atBridge(vrNear(x, z), 12)) culvert(scen, x, z, (ox - x) / l, (oz - z) / l); };
      for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i], d = vrDist(x, z), road = d < 7 || (d < 40 && vrNear(x, z).dd < 3.6);   // (the road, its verge and barrier: 1.9 m past the barrier line, the ribbon's half width beyond)
        if ((road && !BEDS.some(B => Math.hypot(x - B.cx, z - B.cz) < B.half + 4) && !under(x, z)) || d > 600 || inLake(x, z)) {   // (under a bridge it goes on)
          if (road && from && prev >= 0 && (last - first) * STEP < 9 && atBridge(vrNear(x, z), 12)) { runs.pop(); prev = -1; }   // (a scrap under 9 m between two barriers by a bridge: left out)
          if (road && prev >= 0 && last > 0) mouth(last, last - 1);   // (the run ends at the road: a culvert's inlet)
          cut = road; prev = -1; continue; }
        if (prev < 0) { runs.push(run = { p: [], k: [], u: [], i: [], x, z }); first = i; from = cut; }
        if (prev < 0 && cut && i + 1 < pts.length) mouth(i, i + 1);   // (it comes out from under the road: the outlet)
        cut = false; last = i;
        const a = Math.max(0, i - 3), b = Math.min(pts.length - 1, i + 3), dl = Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]) || 1;   // (the fall over ~18 m)
        const e = pts[Math.min(pts.length - 1, i + 1)], w = pts[Math.max(0, i - 1)], el = Math.hypot(e[0] - w[0], e[1] - w[1]) || 1, nx = -(e[1] - w[1]) / el, nz = (e[0] - w[0]) / el;
        const f = Math.min(1, Math.max(0, (Math.abs(y[b] - y[a]) / dl - 0.25) / 0.3)), n = vrNear(x, z), fine = n.i >= 0 && n.i * T.ds - T.startS < NEW, near = n.i >= 0 && n.dd > 1.4;
        if (i) way += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
        const at = [x, z, nx, nz, f, way];
        if (prev < 0) prev = sec(at, fine);
        else {
          // (by the road's first NEW metres four pieces between two points, each on its own ground: over a break of slope the terrain stood out of a
          // straight 3 m piece and cut the water. The brook further up keeps its line, its pieces and its width: the user's decision of 23 December)
          const m = fine ? 4 : 1; for (let k = 1; k <= m; k++) { const v = sec(k === m ? at : at.map((e, j) => was[j] + (e - was[j]) * k / m), fine); join(prev, v); prev = v; }
          st.brook += STEP; if (f > 0.5) st.cascade += STEP;
          if (run.i.length > (fine ? 9600 : 2400)) { runs.push(run = { p: [], k: [], u: [], i: [], x, z }); prev = sec(at, fine); } }
        was = at;
        // the blocks in the bed and along it, where the camera comes near: schist slabs, larger where it falls steeply
        if (near) for (let k = 0, m = (few ? 1 : 2) + Math.floor(R() * 2.4); k < m; k++) { const q = R(), o = (q < 0.2 ? q * 3.5 : 0.75 + 1.5 * R()) * (R() < 0.5 ? -1 : 1), l = (R() - 0.5) * STEP, bx = x + nx * o + nz * l, bz = z + nz * o - nx * l, w = (0.2 + 0.5 * R() * R()) * (1 + 0.45 * f);
          const wet = Math.abs(o) < 1.1 ? 0.62 : 0.86, g = (0.33 + 0.1 * R()) * wet; if (vrNear(bx, bz).dd < 0.8) continue;
          slab(rks.get(bx, bz), bx, caGround(bx, bz), bz, w, w * (0.45 + 0.6 * R()), w * (0.55 + 0.4 * R()), R() * 6.2832, (R() - 0.5) * 0.5, [g, g * 1.01, g * 0.98], R, 1); st.bedRocks++; }
      }
    }
    const cells = new Map(), U = { uT: { value: 0 } }; for (const r of runs) { if (!r.i.length) continue; const k = Math.floor(r.x / 320) + ',' + Math.floor(r.z / 320); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(r); }
    if (!cells.size) return;
    const mat = brookMat(U);
    for (const L of cells.values()) {
      const P = [], K = [], V = [], I = []; for (const r of L) { const o = P.length / 3; for (const v of r.p) P.push(v); for (const v of r.k) K.push(v); for (const v of r.u) V.push(v); for (const v of r.i) I.push(v + o); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('bk', new THREE.Float32BufferAttribute(K, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); geo.setIndex(I); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.name = 'brook'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); st.brookM++; }
    out.dyn.brook = U;   // (World.update makes it flow, downstream: OpenStreetMap draws the streams that way)
    out.dyn.water = TEX.water;
  }

  /* ---- the paths and tracks (PATHS): an earth ribbon on the ground, its width and colour by the kind (OSM gives no width: a path ~0.9 m,
     a faint one ~0.6 m, a track ~2.8 m with its grassy middle, the paved footway ~1.6 m); one mesh, off the road, the lake and the buildings ---- */
  // the distance from a point to the nearest path's or lane's edge (its half width by the kind as paths() draws it), hashed: no rock on them
  // (OSM's lines have straight legs with sharp corners: the corners rounded over up to 4 m on each side, the trodden paths wander by some 0.35 m)
  PATHS.forEach((q, n) => { const o = [q[0]], foot = q[0] < 2;
    for (let k = 1; k + 1 < q.length; k += 2) { const x = q[k], z = q[k + 1]; if (k === 1 || k + 3 >= q.length) { o.push(x, z); continue; }
      const ax = q[k - 2] - x, az = q[k - 1] - z, bx = q[k + 2] - x, bz = q[k + 3] - z, la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1, a = Math.min(4, la * 0.45) / la, b = Math.min(4, lb * 0.45) / lb;
      for (const t of [0, 0.33, 0.67, 1]) { const u = (1 - t) * (1 - t) * a, v = t * t * b; o.push(x + ax * u + bx * v, z + az * u + bz * v); } }
    if (foot) { const w = [o[0], o[1], o[2]]; let s = n * 7.3;
      for (let k = 3; k + 1 < o.length; k += 2) { const x0 = o[k - 2], z0 = o[k - 1], dx = o[k] - x0, dz = o[k + 1] - z0, l = Math.hypot(dx, dz), m = Math.max(1, Math.round(l / 5));
        for (let j = 1; j <= m; j++) { s += l / m; const e = j === m && k + 3 >= o.length ? 0 : 0.35 * Math.sin(s * 0.42) + 0.2 * Math.sin(s * 0.97 + n), nx = -dz / (l || 1), nz = dx / (l || 1); w.push(x0 + dx * j / m + nx * e, z0 + dz * j / m + nz * e); } }
      q.length = 0; q.push(...w); } else { q.length = 0; q.push(...o); } });
  const PHW = [0.45, 0.3, 1.4, 0.8, 2.6, 1.3];
  let PH = null;
  function pathNear(x, z) {
    const C = 24;
    if (!PH) { PH = new Map();
      for (const q of PATHS) for (let k = 1; k + 3 < q.length; k += 2) { const sg = [q[k], q[k + 1], q[k + 2], q[k + 3], PHW[q[0]]];
        for (let a = Math.floor((Math.min(sg[0], sg[2]) - 2) / C); a <= Math.floor((Math.max(sg[0], sg[2]) + 2) / C); a++)
          for (let b = Math.floor((Math.min(sg[1], sg[3]) - 2) / C); b <= Math.floor((Math.max(sg[1], sg[3]) + 2) / C); b++) { const key = a + ',' + b; let L = PH.get(key); if (!L) PH.set(key, L = []); L.push(sg); } } }
    let best = 1e9;
    for (let a = Math.floor(x / C) - 1; a <= Math.floor(x / C) + 1; a++) for (let b = Math.floor(z / C) - 1; b <= Math.floor(z / C) + 1; b++) {
      const L = PH.get(a + ',' + b); if (!L) continue;
      for (const [ax, az, bx, bz, hw] of L) { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
        best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t) - hw); } }
    return best;
  }

  // the colour a gravel or an earth is to have, over the shared gravel texture's own brown: the Făgăraș's crystalline schists crumble grey
  const tint = (r, g, b) => [r / 0.57, g / 0.48, b / 0.38];

  // the drawn ground: by the road the verge (js/world-prelaz.js: vergeAt), which lies over the terrain's mesh; the terrain everywhere else
  const topOf = (T, vergeAt) => (x, z) => {
    const g = caGround(x, z); if (!vergeAt || vrDist(x, z) > 24) return g;
    const n = vrNear(x, z), i = n.i, lat = n.lat, a = Math.abs(lat); if (i < 1 || a > (lat > 0 ? T.br : T.bl)[i] + 1.9) return g;
    if (i > T.N - 2) { const o = Math.abs((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]); return o > T.ds ? g : Math.max(g, T.hy[i] + vergeAt(i, lat > 0 ? 1 : -1, a)); }   // (the road's last section, by the tunnel's portal; past it the terrain)
    const tx = T.px[i + 1] - T.px[i - 1], tz = T.pz[i + 1] - T.pz[i - 1], l2 = tx * tx + tz * tz || 1, t = Math.max(-0.5, Math.min(0.5, ((x - T.px[i]) * tx + (z - T.pz[i]) * tz) / l2));
    return Math.max(g, T.hy[i] + (T.hy[i + 1] - T.hy[i - 1]) * t + vergeAt(i, lat > 0 ? 1 : -1, a));
  };

  /* ---- the car parks by the lake (OpenStreetMap: amenity=parking, the outlines; the first surface=gravel, the second without a surface, drawn
     the same) with their aisles, and the lay-bys (highway=rest_area, nodes: metres after the start line, the length and the depth by eye):
     gravel sheets on the ground, cut along the outline and the asphalt's edge ---- */
  const PARKS = [
    { o: [-37.1, 901.1, -43.6, 883.8, -47.3, 870, -50.5, 852.9, -51.5, 840.4, -51.3, 834.4, -46.5, 828.1, -37.5, 820.2, -33.8, 820, -22.2, 829.2, -7.4, 840.8, -1.5, 845.4, 4.5, 847.3, 11.7, 848.1, 19.6, 848.6, 24.2, 854.2, 16.9, 858.8, 5.8, 866.5, -3.4, 873.2, -10.5, 880.5, -17, 888, -24.5, 896.3, -28.9, 900.3],
      a: [-49.4, 816.8, -44.2, 823.8, -38.3, 827.8, -6.9, 849.3, 6.9, 858.8] },
    { o: [-80.9, 912.3, -48.9, 898.9, -37.2, 924.8, -23.4, 953.6, -57.5, 968.4],
      a: [-70, 905.4, -57.9, 932.3, -54.1, 941.1, -50.8, 944.5, -47, 944.5, -42.6, 943.7, -39.7, 941.5, -38.3, 938.4, -38.2, 935, -56, 896.8] }];
  const inPoly = (o, x, z) => { let c = false; for (let i = 0, j = o.length - 2; i < o.length; j = i, i += 2) if ((o[i + 1] > z) !== (o[j + 1] > z) && x < (o[j] - o[i]) * (z - o[i + 1]) / (o[j + 1] - o[i + 1]) + o[i]) c = !c; return c; };
  const LAYBYS = [[2859, 1], [2933, 1], [3089, 1], [4657, 1], [4869, 1]];
  function gravel(B, T, P, top, vergeAt) {
    const E = T.w + 0.12, H = (x, z) => P.n2(x * 0.21 + 9, z * 0.21 - 4);
    // (a car park's gravel runs down from the verge's outer lip at 12 %, not over the step of half a metre behind it; that fill ends at the sheet's outline)
    let rim = null; const fill = (x, z) => { const n = vrNear(x, z), i = n.i, sd = n.lat > 0 ? 1 : -1, a = Math.abs(n.lat); if (i < 1 || i > T.N - 2) return -1e9;
      const o = (sd > 0 ? T.br : T.bl)[i] + 0.4; if (a <= o || a > o + 8) return -1e9;
      const u = Math.max(-0.5, Math.min(0.5, ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / T.ds)), f = Math.min(1, segs(rim, x, z) / 3), g = caGround(x, z);
      return g + (T.hy[i] + (T.hy[i + 1] - T.hy[i - 1]) * u + vergeAt(i, sd, o) - (a - o) * 0.12 - g) * f; };
    const liftOf = (x, z) => { const a = vrDist(x, z); return Math.max(top(x, z), rim && a < 24 ? fill(x, z) : -1e9) + (a > 20 ? 0.08 : a > T.w + 1.5 ? 0.17 : 0.06); };
    const dip = (x, z, u, v) => { const h = liftOf(x, z), a = liftOf(x - u, z - v) - h, b = h - liftOf(x + u, z + v); return Math.abs(a) < Math.abs(b) ? a : b; };   // (the gentler side's slope: at a lip the sheet's own, not the bank's behind it)
    const segs = (L, x, z) => { let best = 1e9; for (let k = 0; k + 3 < L.length; k += 2) { const ax = L[k], az = L[k + 1], dx = L[k + 2] - ax, dz = L[k + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-9))); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return best; };
    const segsP = (F, x, z) => { let best = 1e9; for (const q of F) best = Math.min(best, segs(q, x, z)); return best; };
    const cut = (p, k, v, sg) => {   // (Sutherland-Hodgman against one side of a cell)
      const r = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[k] - v) * sg, db = (b[k] - v) * sg; if (da >= 0) r.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return r; };
    const sheet = (poly, aisle) => {
      const p = [];
      for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));   // (the outline in short steps, slightly ragged; never on the asphalt, nor past the road's end in the tunnel's mouth, 12 m deep)
        for (let i = 0; i < m; i++) { let x = a[0] + (b[0] - a[0]) * i / m, z = a[1] + (b[1] - a[1]) * i / m; const j = (H(x * 3, z * 3) - 0.5) * 0.9; x += j; z -= j;
          const n = vrNear(x, z), q = n.i; if (vrDist(x, z) < E + 6 || (q === T.N - 1 && n.d < E + 8)) { if (q >= 0 && Math.abs(n.lat) < E) { const d = (n.lat > 0 || (aisle && aisle.right) ? E : -E) - n.lat; x += T.nx[q] * d; z += T.nz[q] * d; } }
          p.push([x, z]); } }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      rim = aisle && vergeAt ? [...p.flat(), ...p[0]] : null;
      const free = []; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; if (vrDist(a[0], a[1]) > E + 0.35 || vrDist(b[0], b[1]) > E + 0.35) free.push([...a, ...b]); }   // (the outline away from the asphalt: there the gravel runs out into the turf, pathMat's kind 3)
      const C = API.VRC, G = P.G, cell = (ax, az, c) => {
        let q = cut(cut(cut(cut(p, 0, ax, 1), 0, ax + c, -1), 1, az, 1), 1, az + c, -1); q = q.filter((v, i) => { const w = q[(i + 1) % q.length]; return Math.hypot(v[0] - w[0], v[1] - w[1]) > 1e-3; });
        if (q.length < 3) return;
        const v0 = B.pos.length / 3;
        for (const [x, z] of q) { const t = aisle ? Math.max(0, 1 - segs(aisle.l, x, z) / 4.5) : 0, k = 0.86 + 0.16 * H(x, z) + 0.14 * t; B.nor.push([B.pos.length / 3, dip(x, z, 0.8, 0), 0.8, dip(x, z, 0, 0.8)]); B.pu[B.pos.length / 3] = [free ? Math.min(9, segsP(free, x, z)) : 9, aisle ? 0 : 1, 3, 0]; B.pos.push(x, liftOf(x, z), z); B.col.push(...tint(0.51 * k, 0.485 * k, 0.44 * k)); B.uv.push(x / 4, -z / 4); }
        for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(q.map(v => new THREE.Vector2(v[0], v[1])), [])) { const [A, Q, D] = [q[a], q[b], q[d]], up = (Q[1] - A[1]) * (D[0] - A[0]) - (Q[0] - A[0]) * (D[1] - A[1]) > 0; B.idx.push(v0 + a, v0 + (up ? b : d), v0 + (up ? d : b)); } };
      // (by the road a cell in quarters, down to 0.4 m, where the drawn ground still stands through it: the verge's outer lip and the ditch are narrower than a cell)
      const fine = (ax, az, c, lv) => {
        let thr = false; if (lv < 2) { const h = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => liftOf(ax + u * c, az + v * c));
          for (let u = 0; u <= 4 && !thr; u++) for (let v = 0; v <= 4 && !thr; v++) { const f = u / 4, g = v / 4, x = ax + f * c, z = az + g * c;
            const y = f + g <= 1 ? h[0] * (1 - f - g) + h[1] * f + h[2] * g : h[3] * (f + g - 1) + h[1] * (1 - g) + h[2] * (1 - f), y2 = f >= g ? h[0] * (1 - f) + h[1] * (f - g) + h[3] * g : h[0] * (1 - g) + h[2] * (g - f) + h[3] * f;
            thr = Math.min(y, y2) < top(x, z) + 0.03; } }
        if (!thr) return cell(ax, az, c);
        for (const u of [0, 1]) for (const v of [0, 1]) fine(ax + u * c / 2, az + v * c / 2, c / 2, lv + 1); };
      for (let j = Math.floor((z0 - G.z0) / C); j * C + G.z0 < z1; j++) for (let i = Math.floor((x0 - G.x0) / C); i * C + G.x0 < x1; i++) {
        const ax = G.x0 + i * C, az = G.z0 + j * C;
        if (vrDist(ax + C / 2, az + C / 2) > 18) cell(ax, az, C); else for (const u of [0, 1, 2]) for (const v of [0, 1, 2]) fine(ax + u * C / 3, az + v * C / 3, C / 3, 0); }
      st.gravel++;
    };
    for (const { o, a } of PARKS) { const q = []; for (let k = 0; k < o.length; k += 2) q.push([o[k], o[k + 1]]); sheet(q, { l: a, right: o === PARKS[1].o }); }
    for (const [s, sd] of LAYBYS) { const q = [], L = 13, at = (u, d) => { const i = Math.round((T.startS + s + u) / T.ds); return [T.px[i] + T.nx[i] * sd * d, T.pz[i] + T.nz[i] * sd * d]; };
      const i = Math.round((T.startS + s) / T.ds), D = Math.min(T.w + 4.2, (sd > 0 ? T.br : T.bl)[i] - 0.5);
      for (let u = -L; u <= L; u += 2) q.push(at(u, E)); for (let u = L - 2; u > -L; u -= 2) { const e = Math.min(1, (L - Math.abs(u)) / 8); q.push(at(u, E + (D - E) * e * e * (3 - 2 * e))); }
      sheet(q, null); }
  }

  // the paths' and gravel sheets' ground: schist grit from this file's texture; a trodden path and the two ruts of a cart track with a ragged
  // edge, the real turf standing between and beside them (pu: metres across, half width, kind, share of a mouth's pale gravel)
  function pathMat(m) {
    const key = m.customProgramCacheKey(), t = tlaMap(), w = WI;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.bgT = { value: t }; sh.uniforms.bgW = w;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pu;\nvarying vec4 vPu;\nvarying vec2 vPx;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvPu = pu; vPx = ( modelMatrix * vec4( position, 1.0 ) ).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nuniform float bgW;\nvarying vec4 vPu;\nvarying vec2 vPx;').replace('#include <color_fragment>', `#include <color_fragment>
	{	vec4 md = texture2D( bgT, vec2( vPx.y, - vPx.x ) * 0.071 ), a = texture2D( bgT, vPx * 0.25 ), h = texture2D( bgT, vPx.yx * 0.61 + 0.37 );
		vec3 c = vColor * vec3( 0.52, 0.475, 0.405 ); float e = 1.0;
		if ( vPu.z > 2.5 ) {   // (a lay-by's or a car park's loose gravel: ragged and earthy along its rim, tufts standing through it there; vPu.y = 1: two wheel tracks of packed grit along a lay-by)
			e = vPu.x - 0.1 + ( md.a - 0.5 ) * 1.5 + ( h.a - 0.5 ) * 0.8 + ( 0.35 - a.r ) * 1.3 + ( a.a - 0.5 ) * 0.6;
			float w = 1.0 - smoothstep( 0.1, 1.6, e ), t = vPu.x + ( a.a - 0.5 ) * 0.5 + ( h.a - 0.5 ) * 0.25;
			if ( e < 0.0 || a.r * 0.6 + a.a * 0.5 + h.r * 0.3 > 0.84 - 0.3 * w ) discard;
			t = ( 1.0 - smoothstep( 0.16, 0.5, min( abs( t - 1.2 ), abs( t - 2.8 ) ) ) ) * smoothstep( 0.2, 0.5, md.a ) * vPu.y;
			c = mix( mix( vec3( 0.475, 0.445, 0.365 ), vec3( 0.385, 0.365, 0.31 ), t * 0.9 ), vec3( 0.34, 0.32, 0.21 ), w * 0.5 ) * mix( 0.2 + 1.5 * a.g + 1.25 * h.g, 0.74 + 0.5 * a.g + 0.4 * h.g, t ) * ( 0.8 + 0.4 * md.a );
			c = mix( c, vec3( 0.52, 0.515, 0.49 ) * ( 0.55 + 1.5 * a.g ), 0.85 * smoothstep( 0.5, 0.62, md.g ) * ( 1.0 - 0.8 * t ) ) * vColor.g * 1.05;
		} else if ( vPu.z > 0.5 ) {
			float n = ( md.a - 0.5 ) * 0.55 + ( a.a - 0.5 ) * 0.3 + ( 0.36 - a.r ) * 0.55, u = abs( vPu.x );
			e = vPu.z > 1.5 ? 0.36 * vPu.y - abs( u - 0.8 * vPu.y ) + n * 0.8 : vPu.y - u + n;
			e = max( e, 1.55 * vPu.y * smoothstep( 0.15, 0.7, vPu.w ) - u + n * 1.25 );
			if ( vPu.w > 1.001 ) e = min( e, 0.35 - ( vPu.w - 1.0 ) + n );
			if ( e < 0.0 ) discard;
			if ( e < 0.16 && a.r * 0.6 + a.a * 0.5 + h.r * 0.3 > 0.72 ) discard;   // (single tufts in the rim)
			c = mix( vec3( 0.33, 0.315, 0.2 ), c * vec3( 1.06, 1.0, 0.87 ), smoothstep( 0.0, 0.26, e ) ) * ( 0.4 + 1.0 * a.g + 1.1 * h.g ) * ( 0.8 + 0.4 * md.a );   // (trodden earth and fine grit, warm: not a strip of concrete)
		} else c = mix( vec3( dot( c, vec3( 0.3, 0.59, 0.11 ) ) ), c, 0.5 ) * ( 0.5 + 0.75 * a.g + 0.95 * h.g ) * ( 0.86 + 0.28 * md.a );
		diffuseColor.rgb = diffuse * mix( c, vec3( 0.7, 0.735, 0.78 ) * ( 0.78 + 0.26 * h.g + 0.22 * md.a ), bgW * ( vPu.z > 0.5 && vPu.z < 2.5 ? 0.7 + 0.25 * smoothstep( 0.0, 0.2, e ) : 0.86 ) );   // (winter: trodden snow)
	}`);
    };
    m.customProgramCacheKey = () => key + 'baleaPot'; m.needsUpdate = true;
  }
  function paths(root, P, inLake, top, vergeAt) {
    if (!TEX || !TEX.makadam || !PATHS.length) return;
    const STEP = 3, TAPER = 12, DIRT = tint(0.42, 0.385, 0.33), FAINT = tint(0.39, 0.38, 0.29), RUT = tint(0.45, 0.42, 0.365), MID = tint(0.33, 0.36, 0.21), PAVE = tint(0.5, 0.48, 0.44), LANE = [0.78, 0.78, 0.78], WORN = [0.62, 0.61, 0.58], GRIT = tint(0.49, 0.465, 0.42), PALE = tint(0.6, 0.56, 0.49);
    const PROF = [   // (the cross-sections: few vertices, the phone's budget; a: on the asphalt's own mesh; y: the lift, the lanes over the paths that cross them)
      { o: [-0.85, 0.85], c: [DIRT, DIRT], k: 1, w: 0.42 },   // (k: 1 a trodden path, 2 a cart track's two ruts, drawn in the shader with the turf between and beside them; w: its half width, the ribbon wider for the ragged edge)
      { o: [-0.7, 0.7], c: [FAINT, FAINT], k: 1, w: 0.26 },
      { o: [-1.75, -0.6, 0.6, 1.75], c: [RUT, RUT, RUT, RUT], k: 2, w: 1 },
      { o: [-0.8, 0.8], c: [PAVE, PAVE] },
      { o: [-2, -1.7, 0, 1.7, 2], c: [WORN, LANE, LANE, LANE, WORN], a: 1, y: 0.12 },
      { o: [-1.3, 0, 1.3], c: [GRIT, GRIT, GRIT], y: 0.1 }];
    const segD = (x, z, skip) => {   // (the distance to the nearest other line: where a path ends on another one, it goes on)
      let best = 1e9;
      for (const q of PATHS) { if (q === skip) continue;
        for (let k = 1; k + 3 < q.length; k += 2) { const ax = q[k], az = q[k + 1], dx = q[k + 2] - ax, dz = q[k + 3] - az, l2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
          best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } }
      return best;
    };
    // (what a path stops at: the asphalt of a side road to its edge, the buildings' own footprints (not the plants' round room about
    // them: a lane runs by a house's wall, a path up to its door), the weather station's fence and the kiosk; the bridge's deck lies on it)
    const onStub = (x, z) => { const r = API.vrStubAt && API.vrStubAt(x, z, 0.3); return !!r && Math.abs(r.u) < r.hw + 0.2; };
    // (the mouth of a side road from def.stranske: the track goes on where it fades out)
    const onSide2 = (x, z) => (T.def.stranske || []).some(r => { const g = r[6]; let l = 0, tot = 0; for (let k = 2; k + 1 < g.length; k += 2) tot += Math.hypot(g[k] - g[k - 2], g[k + 1] - g[k - 1]);
      for (let k = 2; k + 1 < g.length; k += 2) { const ax = g[k - 2], az = g[k - 1], dx = g[k] - ax, dz = g[k + 1] - az, L = Math.hypot(dx, dz) || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (L * L)));
        if (Math.hypot(x - ax - dx * t, z - az - dz * t) < 1 && l + L * t < tot - 5) return true; l += L; }
      return false; });
    const solid = (x, z) => Math.hypot(x - METEO[0], z - METEO[1]) < 5.5 || Math.hypot(x - KIOSK[0], z - KIOSK[1]) < 4.5 ||
      own.some(b => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang), s = Math.sin(b.ang);
        return Math.abs(c * dx + s * dz) < b.L / 2 + 0.6 && Math.abs(-s * dx + c * dz) < b.W / 2 + 0.6; });
    const G = [{ pos: [], col: [], uv: [], idx: [], nor: [], pu: [] }, { pos: [], col: [], uv: [], idx: [], nor: [], pu: [] }];
    for (const q of PATHS) {
      const pr = PROF[q[0]], n = pr.o.length, pts = [], B = G[pr.a && TEX.asphalt ? 1 : 0];
      for (let k = 1; k + 3 < q.length; k += 2) { const ax = q[k], az = q[k + 1], bx = q[k + 2], bz = q[k + 3], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / STEP));
        for (let i = k > 1 ? 1 : 0; i <= m; i++) { const x = ax + (bx - ax) * i / m, z = az + (bz - az) * i / m, l = pts[pts.length - 1];
          if (l && Math.min(vrDist(x, z), vrDist(l[0], l[1])) < 16) for (const t of [1 / 3, 2 / 3]) pts.push([l[0] + (x - l[0]) * t, l[1] + (z - l[1]) * t]);   // (by the road in steps of a metre: over the verge)
          pts.push([x, z]); } }
      const D = [0]; for (let i = 1; i < pts.length; i++) D.push(D[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      // why each point is out: 0 in, 1 it meets something (the asphalt's edge, the side road, the water, a building or the bridge), 2 the far ground
      const why = pts.map(([x, z]) => { const d = vrDist(x, z);
        if (d > 380) return 2;
        if ((d < 30 && vrNear(x, z).d < T.w + 0.25) || onStub(x, z) || onSide2(x, z) || inLake(x, z) || solid(x, z) || (!pr.a && PARKS.some(p => inPoly(p.o, x, z)))) return 1;
        return 0; });
      for (let i0 = 0; i0 < pts.length; i0++) {
        if (why[i0]) continue;
        let i1 = i0; while (i1 + 1 < pts.length && !why[i1 + 1]) i1++;
        if (i1 > i0) {   // (a run: its ends go on where they meet the road, a lane, the water, a building or another path; else the path fades out in the grass, as the real ones do)
          const open = (i, o) => { const j = i + o; if (j >= 0 && j < pts.length) return why[j] !== 1; return segD(pts[i][0], pts[i][1], q) > 2.5; };
          const o0 = open(i0, -1), o1 = open(i1, 1), len = D[i1] - D[i0], wide = (i, o) => { const p = pts[i + o]; return !!p && (pr.a ? onStub(p[0], p[1]) : onSide2(p[0], p[1])); }, w0 = wide(i0, -1), w1 = wide(i1, 1);
          let prev = -1, ps = -1;
          for (let i = i0; i <= i1; i++) {
            const [x, z] = pts[i], e = pts[Math.min(pts.length - 1, i + 1)], w = pts[Math.max(0, i - 1)], el = Math.hypot(e[0] - w[0], e[1] - w[1]) || 1, nx = -(e[1] - w[1]) / el, nz = (e[0] - w[0]) / el;
            const mo = Math.max(w0 ? 1 - (D[i] - D[i0]) / (pr.a ? 12 : 24) : 0, w1 ? 1 - (D[i1] - D[i]) / (pr.a ? 12 : 24) : 0, 0), pale = pr.a ? 0 : mo;
            const fa = o0 ? Math.min(1, (D[i] - D[i0]) / Math.min(TAPER, len / 2)) : 1, fb = o1 ? Math.min(1, (D[i1] - D[i]) / Math.min(TAPER, len / 2)) : 1, f = (0.2 + 0.8 * Math.min(fa, fb)) * (1 + (pr.a ? 0.2 : 0.35) * mo);   // (a lane widens to the junction's asphalt, a track to its mouth, whose pale gravel wears off along it)
            const v0 = B.pos.length / 3;
            const lim = pr.k && glade(x, z) ? pr.w * 1.15 : 9;   // (in a glade no wider than it is trodden)
            for (let j = 0; j < n; j++) { const o = Math.max(-lim, Math.min(lim, pr.o[j])) * f, ex = x + nx * o, ez = z + nz * o; B.pos.push(ex, top(ex, ez) + (pr.y || 0.07), ez); B.col.push(...pr.c[j].map((v, q) => v + (PALE[q] - v) * pale)); B.uv.push(ex / 4, -ez / 4); if (pr.k) B.pu[v0 + j] = [o, pr.w * f, pr.k, pale]; }
            if (prev >= 0) { for (let j = 0; j + 1 < n; j++) B.idx.push(prev + j, prev + j + 1, v0 + j + 1, prev + j, v0 + j + 1, v0 + j); st.paths += D[i] - D[i - 1]; }
            prev = v0;
            if (pr.a) {   // (the lane's gravel shoulders, under it)
              const S = G[0], s0 = S.pos.length / 3;
              for (const sd of [-1, 1]) for (const w of [1.85, 2.45 + 0.35 * P.n2(x * 0.3 + sd * 7, z * 0.3)]) { const o = sd * f * w, ex = x + nx * o, ez = z + nz * o; S.pos.push(ex, top(ex, ez) + 0.06, ez); S.col.push(...GRIT); S.uv.push(ex / 4, -ez / 4); }
              if (ps >= 0) for (const k of [0, 2]) S.idx.push(ps + k, ps + k + 1, s0 + k + 1, ps + k, s0 + k + 1, s0 + k); ps = s0; }
          }
        }
        i0 = i1;
      }
    }
    gravel(G[0], T, P, top, vergeAt);
    G.forEach((B, a) => {
      if (!B.idx.length) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2)); geo.setIndex(B.idx); geo.computeVertexNormals();
      for (const [i, x, y, z] of B.nor) { const l = Math.hypot(x, y, z); geo.attributes.normal.setXYZ(i, x / l, y / l, z / l); }   // (the gravel sheets' light from the ground's slope, not from their cells)
      const pu = new Float32Array(B.pos.length / 3 * 4); B.pu.forEach((q, i) => pu.set(q, i * 4)); geo.setAttribute('pu', new THREE.BufferAttribute(pu, 4));
      const mat = new THREE.MeshPhongMaterial({ map: a ? TEX.asphalt : TEX.makadam, vertexColors: true, shininess: 4, specular: 0x0d0c0a, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      if (!a) pathMat(mat);
      const m = new THREE.Mesh(geo, mat); m.name = a ? 'lanes' : 'paths'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m);
    });
    // (the mouths of the two cart tracks from OSM are strips of their own, World.cesta.stranske: drawn as the tracks they lead to, two ruts with
    // turf between, loose gravel at the mouth; pu's w over 1: how far inside the asphalt's edge, so that the road shows to its own edge)
    root.traverse((m) => {
      if (!m.isMesh || !m.userData.stranska) return;
      const p = m.geometry.attributes.position, c = m.geometry.attributes.color, pu = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i); let u = 1e9;
        for (const r of T.def.stranske) { const g = r[6]; for (let k = 2; k + 1 < g.length; k += 2) {
          const ax = g[k - 2], az = g[k - 1], dx = g[k] - ax, dz = g[k + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-9))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
          if (d < Math.abs(u)) u = (x - ax) * dz - (z - az) * dx > 0 ? d : -d; } }
        const d = vrNear(x, z).d - T.w;
        pu.set([u, 1.75, 2, d < 0 ? 1 - d : Math.max(0, 1 - d / 9)], i * 4); c.setXYZ(i, ...RUT);
      }
      m.geometry.setAttribute('pu', new THREE.BufferAttribute(pu, 4));
      m.material = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 4, specular: 0x0d0c0a, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      pathMat(m.material); st.tracks++;
    });
  }

  let TEX = null;   // (the build's textures: the brook's water)

  /* ---- the plants and the road's rim in winter, and the shrubs' shadow on NIZKA ----
     The shared winter (js/render.js seasonWorld) bleaches every plant's colour alike: the shrubs came out mint and pink like corals. Here they
     keep their own dark green and carry snow on what faces up; the tufts stand lower, their foot in the snow, only the dull tips out of it; the bare
     earth along the asphalt's rim lies under grey, driven-over snow. */
  const SNEG = 'vec3( 0.80, 0.835, 0.88 )';
  /* the shared way from the asphalt into the land (js/world-prehod.js) makes its grass and its dust out of the land's vertex colours, but the meadow's
     hue is made in the shader here: beside it that grass was emerald and the dust a red-brown band. Its two functions, called through these names
     from here on (its text stands before this one), get the meadow's hue and the narrow pale gravel of the real verge (docs/proge/balea.md); in
     winter they stay as they are. rob: the asphalt's own rim, where the full grass is a vertex colour too */
  const ROB = (z, rob) => `
#ifdef PR_BARVA
vec3 bgPrah( vec3 c ) { return mix( mix( vec3( dot( c, vec3( 0.3, 0.59, 0.11 ) ) ), vec3( 0.42 ), 0.65 ) * vec3( 1.03, 1.0, 0.91 ), prPrah( c ), ${z} ); }
vec3 bgHue( vec3 c ) { float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ); return mix( mix( mix( vec3( l ), c, 0.56 ), l * vec3( 0.93, 0.98, 0.76 ), 0.6 ) * vec3( 0.9, 0.88, 0.73 ), c, ${z} ); }
vec3 bgBarva( vec3 a, vec3 c, vec3 o, vec3 d ) { return prBarva( ${rob ? 'bgHue( a )' : 'a'}, bgHue( c ), o, d ); }
#define prPrah( c ) bgPrah( c )
#define prBarva( a, b, c, d ) bgBarva( a, b, c, d )
#endif`;
  function winterize(m, w, key, vert, frag, head) {
    if (m.userData.bgZima) return m; m.userData.bgZima = true;
    const prev = m.onBeforeCompile, k0 = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.uniforms.bgZ = w;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float bgZ;\nvarying float vBgZ;').replace('#include <color_vertex>', '#include <color_vertex>\n\tvBgZ = position.y;' + vert);
      if (frag) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float bgZ;\nvarying float vBgZ;' + (head || '')).replace('#include <specularmap_fragment>', frag + '\n#include <specularmap_fragment>'); };
    m.customProgramCacheKey = () => k0 + '|' + key; m.needsUpdate = true; return m;
  }
  // (NIZKA: World's shadow of a green plant is an octahedron as wide as the crown, a square on the snow or the turf, and the low shrub itself stands in it, almost
  // black; here a low uneven cushion inside the shrub instead: the shadow falls beside it, round, and the shrub is lit)
  function cushion(B) {   // (B: the octahedron's box, its waist 1.2 times the crown)
    const cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, rx = (B.max.x - B.min.x) / 2.4, rz = (B.max.z - B.min.z) / 2.4, H = B.max.y, P = [cx, H * 0.72, cz], I = [], N = 8, R = [0.84, 1.0, 0.78, 0.95, 0.89, 1.05, 0.81, 0.97];
    for (const [f, y] of [[0.6, 0.55], [0.98, 0.12], [0.85, -0.4]]) for (let k = 0; k < N; k++) { const a = (k + (f > 1 ? 0.3 : 0)) / N * 6.2832; P.push(cx + Math.cos(a) * R[k] * f * rx, y * H, cz + Math.sin(a) * R[k] * f * rz); }
    for (let k = 0; k < N; k++) { const n = (k + 1) % N; I.push(0, 1 + n, 1 + k); for (let q = 0; q < 2; q++) { const a = 1 + q * N + k, b = 1 + q * N + n; I.push(a, b, a + N, b, b + N, a + N); } }
    return [new THREE.BufferAttribute(new Float32Array(P), 3), new THREE.BufferAttribute(new Uint16Array(I), 1)];
  }
  // the shrubs' shoots from above (2.56 m across, 1 cm a texel): every ~32 cm the end of one branch, of some eighteen brushes of needles
  // (~16 cm each, lighter in the middle), under them a darker layer and black between (~28 pixels a metre by the car: a brush is four or five pixels, a needle none). And their material: that picture on brushGeo's
  // sprays, the outline of shoots instead of a line; the dark between them is taken from the light, not the colour (js/render-svetloba.js lifts every dark colour to FLOOR); no draw call (the light shapes of NIZKA's far chunks carry the same coordinates: treeLod)
  let iglTex = null;
  function iglMap() {
    if (iglTex) return iglTex;
    const S = 256, W = S - 1, M = 8, H = new Float32Array(S * S).fill(0.05), R = rng(9377), D = new Uint8Array(S * S * 4);
    for (let q = 0; q < 2; q++) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {   // (q 0: the dark layer under)
      const X = (i + (j & 1) * 0.5 + 0.9 * (R() - 0.5)) * S / M, Y = (j + 0.9 * (R() - 0.5)) * S / M, r0 = 17 + 9 * R(), lev = (0.66 + 0.34 * R()) * (q ? 1 : 0.5), N = 15 + Math.floor(R() * 6), a0 = R() * 6.2832;
      for (let k = 0; k < N; k++) { const g = Math.sqrt((k + 0.3) / N), t0 = a0 + k * 2.39996 + 0.7 * (R() - 0.5), x = Math.round(X + Math.cos(t0) * r0 * g * 0.86), y = Math.round(Y + Math.sin(t0) * r0 * g * 0.86), r = 6.5 + 3.5 * R(), n = 15 + Math.floor(R() * 8), a = R() * 6.2832, l = lev * (1 - 0.5 * g * g) * (0.74 + 0.4 * R()), ox = Math.cos(t0) * 2.4 * g, oy = Math.sin(t0) * 2.4 * g;
        for (let v = -11; v < 12; v++) for (let u = -11; u < 12; u++) { const p = u - ox, w = v - oy, d = Math.hypot(p, w), s = Math.cos((Math.atan2(w, p) - a) * n / 2), e = r * (0.72 + 0.28 * s * s); if (d >= e) continue;
          const o = ((y + v) & W) * S + ((x + u) & W), f = d / e, h = l * (1 - 0.62 * f * f) * (0.8 + 0.2 * s * s) * (0.9 + 0.2 * R()); if (h > H[o]) H[o] = h; } } }
    let m = 0; for (const v of H) m += v; m = 0.36 * H.length / m; for (let k = 0; k < H.length; k++) { D[k * 4] = D[k * 4 + 1] = D[k * 4 + 2] = Math.min(255, H[k] * m * 255); D[k * 4 + 3] = 255; }   // (its mean: 0.36)
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return (iglTex = t);
  }
  function needles(m0) {
    const m = m0.clone(), t = iglMap(); m.userData = {};
    m.onBeforeCompile = (sh, r) => { m0.onBeforeCompile.call(m, sh, r); sh.uniforms.bgT = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bgU;\nattribute float bgS;\nvarying vec4 vBgU;\nvarying float vBgS;').replace('#include <project_vertex>', `#include <project_vertex>
	#ifdef USE_INSTANCING
	vBgU = vec4( bgU.xy * length( instanceMatrix[ 0 ].xyz ) * 0.39 + fract( instanceMatrix[ 3 ].xz * 0.371 ), bgU.zw ); vBgS = bgS;
	#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nvarying vec4 vBgU;\nvarying float vBgS;').replace('#include <color_fragment>', `#include <color_fragment>
	float bgL;
	{ float q = texture2D( bgT, vBgU.xy, - 0.7 ).r, d = dot( vBgU.zw, vBgU.zw ), sn = smoothstep( 0.3, 0.6, min( vColor.r, min( vColor.g, vColor.b ) ) );
	if ( q < 0.9 * smoothstep( 0.5, 1.15, d ) ) discard;
	diffuseColor.rgb *= mix( mix( vec3( 0.94, 0.98, 0.98 ), vec3( 1.1, 1.04, 0.92 ), smoothstep( 0.2, 0.8, q ) ), vec3( 1.0 ), sn );
	bgL = vBgS * mix( mix( 0.42, 1.2, smoothstep( 0.02, 0.62, q ) ) * ( 1.1 - 0.35 * d ), 0.8 + 0.5 * q, sn ); }`).replace('#include <envmap_fragment>', '\toutgoingLight *= bgL;\n#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => m0.customProgramCacheKey() + '|baleaIgl'; return m;
  }
  // (the pasture's stones: the picture of the schist on their faces too, its layers along the sides; every face is flat, so its place in the picture is a vertex's)
  function slate(m0) {
    const m = m0.clone(), t = tlaMap(); m.userData = {};
    m.onBeforeCompile = (sh, r) => { m0.onBeforeCompile.call(m, sh, r); sh.uniforms.bgT = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBgQ;').replace('#include <project_vertex>', `#include <project_vertex>
	#ifdef USE_INSTANCING
	{ vec3 k = vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) ), p = position * k, n = abs( normal / k );
	vBgQ = ( n.y > max( n.x, n.z ) ? p.xz * 0.24 : vec2( n.x > n.z ? p.z : p.x, p.y + 0.15 * p.x ) * 0.36 ) + fract( instanceMatrix[ 3 ].xz * 0.371 ); }
	#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bgT;\nvarying vec2 vBgQ;').replace('#include <color_fragment>', `#include <color_fragment>
	float bgL = texture2D( bgT, vBgQ ).b; diffuseColor.rgb *= 0.56 + 0.82 * bgL; bgL = 0.72 + 0.28 * smoothstep( 0.18, 0.5, bgL );`).replace('#include <envmap_fragment>', '\toutgoingLight *= bgL;\n#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => m0.customProgramCacheKey() + '|baleaKam'; return m;
  }
  const twin = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = {}; return c; };   // (the same material apart, its shader kept)
  function winterAndShade(out) {
    const w = { get value() { return out.seasonKey === 'winter' ? 1 : 0; } }, SM = new Map(), SC = new Map(), SK = new Map(), CU = new Map();
    out.root.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const G = o.geometry, m = o.material, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
      if (o.isInstancedMesh && o.castShadow && G.attributes.position.count === 6) { if (!G.boundingBox) G.computeBoundingBox(); const q = G.boundingBox, h = q.max.y, k = [h, q.min.x, q.max.x].map(v => v.toFixed(3)).join(); if (h < 1.6) { let cu = CU.get(k); if (!cu) CU.set(k, cu = cushion(q)); st.blazine = (st.blazine || 0) + 1; G.setAttribute('position', cu[0]); G.setIndex(cu[1]); for (const a in G.attributes) if (a !== 'position') G.deleteAttribute(a); } return; }
      if (o.isInstancedMesh && /ouCut/.test(key) && G.attributes.color) { if (!G.boundingBox) G.computeBoundingBox(); if (G.boundingBox.max.y > 1.6) return;
        G.attributes.color.noSeason = true; if (o.instanceColor) o.instanceColor.noSeason = true;
        const K = G.attributes.bgU ? SM : o.userData.kamen ? SK : SC;   // (the pasture's stones share the shrubs' material but have no needles: without the shrubs' own numbers they came out black)
        // (a flower's colour is the whole cushion's, js/world-prelaz.js: blue ones had teal leaves, yellow ones brown; a leaf keeps its own green)
        if (!K.has(m)) K.set(m, winterize(K === SM ? needles(m) : K === SK ? slate(m) : twin(m), w, 'baleaGrm', (K === SM ? '' : `
	#if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )
	if ( color.g > 1.25 * color.r ) vColor = color * vec3( 0.98, 0.9, 0.82 );
	#endif`) + `
	{ float bh = fract( sin( dot( position.xz, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); vColor = mix( vColor, mix( vColor * vec3( 0.8, 0.86, 0.86 ), ${SNEG}, 0.92 * smoothstep( 0.72, 1.0, normal.y * 0.8 + ( bh - 0.5 ) * 0.7 + position.y * 0.22 ) ), bgZ ); }`));
        o.material = K.get(m); st.zimaGrm = (st.zimaGrm || 0) + 1; return; }
      if (key === 'tuftWindCut') { const c0 = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { c0.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront * ( gl_FrontFacing ? 1.0 : 0.76 )').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront * ( gl_FrontFacing ? 1.0 : 0.88 )'); }; }   // (the sun shines through a blade: its far side nearly as bright)
      if (key === 'tuftWindCut') winterize(m, w, 'baleaSop', '', `	diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.76, 0.79, 0.83 ), vec3( 0.56, 0.52, 0.43 ), smoothstep( 0.3, 0.8, vBgZ ) ), bgZ );`);
      else if (TEXA && m.map === TEXA) winterize(m, w, 'baleaRob', '', `	if ( bgZ > 0.5 ) { float zl = dot( diffuseColor.rgb, vec3( 0.333 ) ), zw = smoothstep( 0.03, 0.1, ( diffuseColor.r - diffuseColor.b ) / max( zl, 0.02 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.7, 0.735, 0.78 ) * ( 0.75 + 0.5 * zl ), zw ); }`, ROB('bgZ', 1)); });
  }
  let TEXA = null;
  // ---- the valley: on a dry day the air up here is clear, and the road is known for what is seen from its hairpins, the serpentines far
  // below. The haze closed at 231 m and left a flat grey past the barrier. The two higher tiers see further now, in the rain as before; the
  // small things are not drawn past their own distance, where they are a pixel or less. NIZKA keeps the near haze: it has no draw calls to spare ----
  const VIEW = [1, 2, 2.5];   // (times the haze's distance, by tier)
  const FAR_D = [[/baleaSop|baleaGrm/, 190], [/baleaKam|cestaBarva|ouCut$|aoFoot/, 260], [/baleaIgl/, 420]];   // (m from the camera to a cell's near edge, the last that fits: tufts and flowers; the pasture's stones, the lines painted on the road, the railings, the shade at the foot of things; the dwarf pines)
  function farView(out) {
    const V = VIEW[API.LOD.tier]; if (!(V > 1)) return;
    let L = null;
    const list = () => { L = [];   // (at the first frame: the shared code adds to the world after this file has had its turn)
      out.root.traverse(m => { const mt = m.material, k = !m.isMesh || Array.isArray(mt) ? '' : m.name === 'roadwear' || m.name === 'tyremarks' ? 'cestaBarva' : mt.customProgramCacheKey ? mt.customProgramCacheKey() : '';
        let D = 0; for (const [re, d] of FAR_D) if (re.test(k)) D = d; if (!D) return;
        const g = m.geometry; if (!g.boundingSphere) { if (m.isInstancedMesh) return; g.computeBoundingSphere(); }
        const b = g.boundingSphere, d = D + b.radius, c = { x: m.position.x + b.center.x, z: m.position.z + b.center.z, q: d * d, far: false };
        let on = m.visible; L.push(c);   // (the mesh's own switch stays Render's, its culling by distance and by view sets it every frame: 'far' stands beside it)
        Object.defineProperty(m, 'visible', { configurable: true, enumerable: true, get: () => on && !c.far, set: (v) => { on = v; } }); }); };
    out.fogAt = (px, pz) => { const S = World.dez && World.dez.S, r = S && S.o === out ? Math.min(1, Math.max(0, S.r)) : 0; if (!L) list();
      for (const c of L) { const dx = c.x - px, dz = c.z - pz; c.far = dx * dx + dz * dz > c.q; }
      return V + (1 - V) * r; };
  }

  // ---- autumn: the shared season (js/render.js seasonCol) takes green on steep ground for leaves, red, orange and rust vertex by vertex; here that is the turf
  // of the whole valley's sides. What is turf gets the meadow's own autumn there too, straw and olive, by the same formula. Painted over once, when the autumn comes ----
  function autumnTurf(out) {
    const L = [], c = new THREE.Color(), h = {}, prev = out.dyn.afterCam; let sea = 'summer'; st.jesen = 0;
    out.root.traverse(m => { const mt = m.material; if (!m.isMesh || Array.isArray(mt) || !/baleaTla|baleaPot|irFar/.test(String(mt.customProgramCacheKey()))) return;
      const C = m.geometry.attributes.color, N = m.geometry.attributes.normal, I = [], K = []; if (!C || !N) return;
      for (let v = 0; v < C.count; v++) { if (N.getY(v) > 0.8) continue; c.setRGB(C.getX(v), C.getY(v), C.getZ(v)).getHSL(h);
        if (h.h > 0.14 && h.h < 0.47 && h.s > 0.1 && h.l > 0.04) { c.setHSL(0.13 + (h.h - 0.14) * 0.3, h.s * 0.72, h.l * 0.97); I.push(v); K.push(c.r * 255, c.g * 255, c.b * 255); } }
      if (I.length) { L.push([C, new (C.count > 65535 ? Uint32Array : Uint16Array)(I), new Uint8ClampedArray(K)]); st.jesen += I.length; } });
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); if (out.seasonKey === sea) return; sea = out.seasonKey; if (sea !== 'autumn') return;
      for (const [C, I, K] of L) { for (let k = 0; k < I.length; k++) C.setXYZ(I[k], K[k * 3] / 255, K[k * 3 + 1] / 255, K[k * 3 + 2] / 255); C.needsUpdate = true; }
      out.root.traverse(m => { if (m.spoj) m.spoj.paint(); });   // (NIZKA's joined meshes: js/telefon-spoj.js)
      if (out.prehod) out.prehod.sea = null; };   // (the shoulder's copy of the land's colour once more: js/world-prehod.js)
  }

  World.ext.balea = (scene, tex, opts) => { TEX = tex; const out = API.buildPrelaz(scene, tex, opts, LOOK); TEX = null; TEXA = tex.asphalt; winterAndShade(out); TEXA = null; farView(out); autumnTurf(out); WI = { value: 0 }; return out; };   // (WI let go: its getter holds this build's whole scenery, ~100 MB, on after the track is left)
})();
