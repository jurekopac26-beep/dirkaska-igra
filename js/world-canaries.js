/* =========================================================================
   WORLD — Canaries, Saint Lucia (docs/proge/canaries.md, docs/proge/canaries-raziskava.md): the west coast road north from the village of
   Canaries over the forested ridge and through the hamlet of Anse La Verdue, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz)
   with a look of its own (PL_LOOK.canaries) and its own trees and houses: the lowland rainforest of the Caribbean's volcanic islands in
   place of the shared builder's broadleaf (tall trees with pale trunks under layered umbrella crowns, a few emergents over the canopy),
   the coconut palms along the shore and on the low slopes above the bay, the banana plots by the houses; the houses of the village
   (OpenStreetMap's footprints, kind and size) as the island's: timber and block walls painted in bright colours, on concrete piers where
   the slope falls away, a veranda along the side towards the road, louvred shutters, hipped roofs of corrugated tin (red oxide, green,
   blue, galvanised, some rusting); the bay's fishing boats pulled up on the beach (OpenStreetMap's natural=beach). The sea from the
   track's def.sea (the shared sea plane). The species, the houses' style and the boats general knowledge of the island (the assumptions:
   docs/proge/canaries-raziskava.md); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { TAU, box, caGround, rng, vary, vrDist, vrNear } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); PP = null; });   // (PP: this track's grid, not kept in memory through the other tracks)

  /* ---- the look (as it was in js/world-prelaz.js's PL_LOOK until this file): the green of the wet season's forest on the slopes, the dry
     grass by the road, the warm grey of the volcanic rock; Saint Lucia's road markings (white, the centre line dashed 3 m / 9 m), black and
     white chevrons, warning triangles, steel barriers ---- */
  const LOOK = API.PL_LOOK.canaries = {
    seed: 5600, blend: 22, bkSmooth: 1, board: 'CANARIES', sub: 'SAINT LUCIA', banner: ['CANARIES', 'ANSE LA VERDUE'], trop: 1,
    grass: [0.36, 0.44, 0.21], grassDry: [0.48, 0.46, 0.28], grassLush: [0.25, 0.38, 0.17], shrub: [0.15, 0.25, 0.11],
    rock: [0.48, 0.44, 0.4], rockWarm: [0.58, 0.44, 0.34], lichen: [0.36, 0.36, 0.3], scree: [0.6, 0.48, 0.38],
    sat: 0.58, satV: 1.12, satNear: 0.25, satL: 0.4, verge: [0.4, 0.42, 0.24, 0.35], snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.39, 0.37, 0.32], [0.44, 0.41, 0.35], [0.34, 0.34, 0.28], [0.47, 0.38, 0.29], [0.36, 0.37, 0.28], [0.41, 0.39, 0.33]],
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,
    chev: ['#1c1c1c', '#f4f4f0'], warn: 'tri', railDrop: 1e9, shoulder: [0.36, 0.36, 0.34],
    fans: [[0.98, 0.84, 0.12], [0.12, 0.3, 0.7], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.2, 0.55, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.4, 0.75, 0.85]],
    cars: [[0.92, 0.92, 0.9], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.86, 0.78, 0.52], [0.55, 0.57, 0.6], [0.2, 0.42, 0.3]],
    roofs: [[0.62, 0.22, 0.16], [0.5, 0.52, 0.54], [0.2, 0.38, 0.5], [0.3, 0.46, 0.28]],
    sheep: 0, portal: 0, noRockLC: [0, 1],   // (no rocks where the land cover is grass or forest: docs/proge/canaries.md, canaries-skale)
    far: { lo: [0.17, 0.27, 0.14], hi: [0.35, 0.39, 0.28], dw: [0.13, 0.22, 0.11], snow: 9000 }
  };
  // No rail beside the road (the user, 31. 12. 2026): OpenStreetMap knows no barrier along it (read again 1. 1. 2027), so railDrop above
  // leaves none. The shared builder sets its white posts where no rail stands; on the stretches the rail stood on before they stay out, so
  // that the posts are the same 84 as before: [from, to (m of the race), side (-1 left)].
  const NO_POST = [[100, 450, -1], [550, 1000, -1], [1050, 1400, -1], [1600, 2250, -1], [2350, 3350, -1], [3400, 4050, -1], [4100, 4150, -1], [4200, 4350, -1], [4450, 4960, -1],
    [750, 900, 1], [1000, 1200, 1], [1250, 1350, 1], [1500, 1600, 1], [2250, 2350, 1], [2600, 2700, 1], [2850, 3000, 1], [3350, 3450, 1], [3900, 4000, 1], [4100, 4250, 1], [4350, 4450, 1], [4500, 4550, 1]];

  /* ---- the beach of the bay at Canaries (OpenStreetMap natural=beach; game metres: x east, z south from the start line) ---- */
  /* CN_DATA (tools/canaries/build.py from OpenStreetMap, ODbL 1.0, read 21. 12. 2026; not by hand) */
  const CN = {"ways":[[0,4.0,3,1,-280.4,66.5,-251.4,48.4,-230.6,34.9,-204.2,17.5,-190.2,8.1],[0,4.0,3,3,-270.0,88.9,-258.1,81.5,-238.7,68.1,-215.3,52.9,-174.9,27.3,-190.2,8.1,-195.2,0.6,-199.9,-6.8,-227.6,11.5,-231.5,14.0,-261.8,33.1,-286.7,48.9],[0,4.0,1,1,-238.7,68.1,-251.4,48.4,-251.9,47.6,-261.8,33.1],[1,1.8,1,0,-212.5,-29.8,-225.1,-46.0,-247.5,-75.1],[0,4.0,1,1,-199.9,-6.8,-205.3,-15.8,-207.6,-18.0,-211.7,-21.3,-213.0,-24.9,-212.5,-29.8],[0,4.0,0,1,-190.6,88.8,-167.2,120.7],[0,4.0,1,0,-174.9,27.3,-161.4,18.0,-150.3,8.2,-144.5,3.3,-140.1,1.1,-138.8,0.3,-138.4,-1.1,-138.6,-2.8,-139.4,-3.9,-143.3,-8.2],[4,9,1,3,-167.9,246.0],[0,4.0,1,1,-145.1,153.4,-178.4,174.5,-182.5,173.8,-188.9,168.4,-211.9,136.5,-231.9,110.2,-244.1,98.4,-258.1,81.5],[0,4.6,1,3,-138.2,214.4,-147.6,212.8],[0,4.0,1,1,-125.7,194.0,-145.1,153.4,-167.2,120.7,-165.3,113.2,-163.3,105.6,-162.4,100.4,-164.1,91.6,-168.9,79.9,-169.0,76.7,-167.7,74.0,-158.2,66.2,-154.4,61.1,-153.1,57.1,-153.3,54.4,-156.9,49.7,-174.9,27.3],[0,4.0,1,3,-125.7,194.0,-94.1,217.8,-83.5,226.1],[0,4.0,1,1,-117.8,148.0,-110.9,148.5,-99.8,149.2,-87.8,149.4,-77.2,148.3,-73.4,148.7,-68.5,151.8],[0,4.0,1,0,-94.1,217.8,-90.5,213.2,-85.1,210.5,-74.8,208.2,-64.7,207.4,-54.8,205.9],[4,9,1,3,-75.6,16.5,-68.3,48.2,-71.4,62.3,-77.4,73.5,-88.1,83.2,-128.1,99.4,-134.8,105.2,-136.9,113.2,-132.6,125.3,-117.8,148.0,-113.4,158.6,-115.3,171.4,-125.7,194.0,-138.2,214.4,-167.9,246.0],[0,4.0,1,0,-68.5,151.8,-64.1,167.3,-59.7,172.1,-56.2,167.7,-51.1,156.4,-49.2,149.0,-52.3,141.2,-61.2,120.2,-63.9,108.3],[0,4.0,1,0,-59.7,172.1,-37.7,184.2,-21.9,188.7,-8.6,194.3],[0,4.0,2,0,-49.5,-6.0,-39.5,19.3,-31.9,41.9,-28.4,59.8,-27.1,83.1,-23.3,100.4],[1,3.4,2,0,-45.7,-64.8,-46.4,-63.9,-47.6,-62.7,-48.9,-61.9,-50.3,-61.8,-51.7,-62.2,-53.2,-62.8,-54.6,-63.4,-56.1,-64.2,-57.6,-65.2,-59.1,-66.4,-60.7,-67.6,-62.2,-68.9,-63.8,-69.9,-65.5,-70.7,-67.2,-70.9,-69.0,-70.7,-70.9,-70.3,-72.8,-69.6,-74.7,-69.0,-76.6,-68.3,-77.5,-68.0,-79.4,-68.4,-82.1,-68.1,-83.9,-68.5,-84.6,-67.2,-82.4,-65.2],[0,4.0,2,0,0.3,2.6,22.7,19.7,47.2,59.4],[1,3.4,2,0,348.7,-32.6,325.2,20.8,315.1,24.1],[2,3.0,2,3,595.3,36.0,599.0,16.7,568.4,-10.0,521.9,-177.5],[3,1.1,2,0,718.1,42.0,729.7,75.3,716.1,96.2,696.4,111.0,651.5,125.9,619.0,125.4,607.3,136.0,611.0,144.4,625.4,154.5,666.0,154.5,703.3,157.2,736.4,172.0,765.2,178.9,812.2,169.4,811.1,162.5,799.4,153.5,799.4,147.6,819.6,99.4,826.0,77.1,816.4,57.0,816.4,48.0,843.6,22.0,858.6,7.1,885.8,5.0,909.3,11.4,924.2,9.8],[1,3.4,3,3,758.5,-824.0,727.1,-848.4],[2,3.0,2,3,792.6,-412.1,751.1,-423.9,692.7,-410.1,613.8,-431.3,577.6,-474.6],[3,1.1,2,3,858.1,-1041.6,824.6,-1032.2,801.1,-1041.3,773.1,-1074.4,759.4,-1106.8,764.0,-1142.9,782.2,-1185.1,805.7,-1203.2,785.2,-1231.8,779.5,-1239.3],[2,3.0,3,1,863.9,-1307.7,867.8,-1304.7,894.1,-1274.1,915.9,-1255.6],[2,3.0,2,1,899.3,-1060.1,906.4,-1049.8,929.9,-1035.9,961.2,-1017.8],[2,3.0,1,0,929.9,-1035.9,903.1,-1021.1],[0,4.0,2,0,959.0,-585.6,915.5,-605.2,876.1,-626.3,841.3,-640.6,817.0,-651.2,789.0,-657.2,782.2,-667.0],[1,3.4,2,3,984.1,-726.1,932.0,-730.9,814.2,-780.6,783.9,-788.5],[2,3.0,2,3,984.1,-100.5,993.0,-100.5,1012.3,-88.3,1048.0,-68.2,1061.9,-67.6,1097.1,-77.2,1125.4,-81.4,1155.3,-82.5,1193.2,-86.3],[1,3.4,2,1,1000.7,-1138.3,997.6,-1146.7,997.3,-1156.3,996.7,-1167.1,990.9,-1175.1,985.4,-1187.1,983.6,-1197.2,975.8,-1207.6,963.2,-1219.7,915.9,-1255.6],[2,3.0,1,1,1032.2,-935.5,1020.9,-938.7,1013.5,-944.0,993.8,-964.5,974.4,-991.7,961.2,-1017.8],[2,3.0,1,1,1032.2,-935.5,1065.0,-925.5],[3,1.1,2,3,1060.2,-306.5,1075.3,-300.9,1093.6,-304.4,1109.5,-286.2,1130.2,-258.0,1158.0,-238.6,1184.0,-212.2,1215.4,-192.8,1231.9,-187.7],[2,3.0,1,1,1065.0,-925.5,1081.2,-919.7,1091.6,-913.5,1101.6,-906.7,1111.2,-899.5,1118.0,-893.9,1125.3,-883.5],[2,3.0,2,0,1090.3,-799.1,1112.1,-769.5,1116.8,-723.4,1117.5,-671.9,1108.9,-653.6,1104.9,-645.0],[2,3.0,1,1,1108.9,-653.6,1196.9,-744.3],[2,3.0,1,1,1125.3,-883.5,1168.7,-824.4],[2,3.0,3,0,1190.7,-110.6,1178.7,-116.9,1152.1,-127.6,1097.1,-138.7,1077.9,-148.2,1040.0,-179.0,1014.9,-197.0,1003.7,-210.8,976.5,-221.4,949.3,-236.8,923.4,-255.7,889.1,-278.0,861.9,-311.5,838.8,-329.1,832.9,-332.0],[2,3.0,1,1,1196.9,-744.3,1200.6,-764.4,1168.7,-824.4],[3,1.1,3,3,1242.5,-202.2,1229.0,-223.4,1208.8,-251.0,1188.2,-275.6,1186.4,-292.1,1194.7,-312.1,1208.8,-327.3,1218.3,-345.5,1216.0,-357.3,1206.5,-364.9,1207.7,-373.7,1220.1,-376.1,1239.0,-378.4,1256.0,-372.6],[2,3.0,2,3,1532.6,-840.4,1539.1,-835.3,1545.7,-830.4,1546.0,-822.6,1549.2,-812.3,1552.4,-807.6,1558.5,-801.9,1562.0,-795.8,1568.9,-788.4,1573.6,-784.0,1575.9,-780.0,1580.5,-777.1,1583.1,-771.6,1588.3,-762.1,1598.8,-755.2,1605.7,-751.8,1620.8,-744.3,1633.0,-737.7,1648.3,-729.0,1646.6,-678.9,1650.1,-671.7,1653.9,-666.8,1657.9,-662.5,1662.0,-657.9,1667.2,-653.8,1671.8,-651.2,1676.8,-650.1,1680.2,-648.7,1685.5,-646.3,1691.3,-641.2,1695.6,-638.0,1699.1,-634.8,1702.6,-629.6,1712.7,-621.9,1720.2,-617.5,1726.3,-613.5,1728.8,-612.4],[4,9,1,3,1848.0,-981.1,1851.3,-977.5,1856.2,-971.2,1859.3,-961.5,1859.4,-952.5,1862.3,-929.3,1865.8,-912.9,1879.4,-894.3,1905.5,-874.4,1945.5,-850.8,1991.3,-837.0,2021.7,-825.5,2031.9,-822.7,2037.5,-822.1],[4,9,1,3,2027.7,-1108.6,2028.8,-1055.3,2033.6,-1032.1,2046.7,-1016.3,2060.0,-1002.7,2061.0,-993.7,2059.1,-986.5,2055.4,-980.7,2050.3,-977.4,2042.3,-972.5,2023.6,-960.7,2020.9,-956.2,2018.5,-950.9,2019.0,-943.5,2022.3,-934.9,2035.9,-914.0,2044.8,-890.6,2051.7,-851.8]],"beach":[-94.6,-182.3,-119.0,-119.3,-188.9,-49.8,-257.7,-1.4,-326.0,45.3,-364.9,55.6,-378.6,33.8,-365.8,35.3,-353.3,35.8,-335.1,28.4,-316.0,18.9,-291.2,1.2,-226.5,-44.9,-225.1,-46.0,-223.4,-47.3,-179.0,-83.9,-150.3,-112.7],"pier":[-226.5,-44.9,-249.2,-73.8,-247.5,-75.1,-246.1,-76.2,-223.4,-47.3,-225.1,-46.0],"greens":[[0,-244.4,45.8,-248.0,48.2,-237.6,63.8,-234.0,61.5],[1,-141.3,303.2,-140.6,298.0,-111.3,267.9,-83.0,235.6,-63.0,249.0,-46.8,260.1,-38.1,264.0,-30.0,267.2,-21.9,269.6,-15.6,271.2,-10.0,272.8,-5.3,275.9,-3.2,278.5,-2.9,283.7,-3.8,287.9,-6.0,292.6,-9.1,298.6,-16.5,305.3,-23.0,311.2,-30.4,315.6,-42.3,321.5,-53.2,326.1,-71.9,333.6,-89.8,339.5,-99.7,341.5,-108.4,341.9,-115.4,341.6,-124.1,340.0,-126.8,338.0,-130.9,334.6,-135.2,327.8,-137.8,323.0,-139.9,315.0,-141.6,307.5],[0,-260.5,33.3,-251.9,47.6,-243.8,42.6,-253.5,28.5]],"graves":null};
  /* CN_DATA end */
  const pairs = (f) => { const r = []; for (let i = 0; i + 1 < f.length; i += 2) r.push([f[i], f[i + 1]]); return r; };
  const BEACH = pairs(CN.beach), PIER = pairs(CN.pier);
  const GREENS = CN.greens.map(g => ({ pitch: g[0], R: pairs(g.slice(1)) }));
  function inPoly(R, x, z) { let inside = false;
    for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const xi = R[i][0], zi = R[i][1], xj = R[j][0], zj = R[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
    return inside; }

  /* ---- the ground of the bay and the village (LOOK.gcol, after the shared ground colour): the beach's sand (OpenStreetMap natural=beach),
     the grey-brown of the island's volcanic sand (an assumption: OSM tags no colour; docs/proge/canaries-raziskava.md), darker and wet at
     the water's edge; the village's green and its football pitch (leisure park, pitch) mown, the pitch worn bare in its goalmouths. A mask
     of each at 2.5 m, blurred: soft edges ---- */
  function mask(R, pad) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of R) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const c = 2.5; x0 -= pad; z0 -= pad; const nx = Math.ceil((x1 + pad - x0) / c) + 1, nz = Math.ceil((z1 + pad - z0) / c) + 1, a = new Float32Array(nx * nz), b = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = inPoly(R, x0 + i * c, z0 + j * c) ? 1 : 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let t = 0, n = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; t += a[jj * nx + ii]; n++; }
      b[j * nx + i] = t / n; }
    return { x0, z0, x1: x0 + (nx - 1) * c, z1: z0 + (nz - 1) * c, nx, nz, c, b };
  }
  function mAt(M, x, z) { if (x <= M.x0 || z <= M.z0 || x >= M.x1 || z >= M.z1) return 0;
    const gx = (x - M.x0) / M.c, gz = (z - M.z0) / M.c, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, b = M.b, n = M.nx;
    return (b[j * n + i] * (1 - u) + b[j * n + i + 1] * u) * (1 - v) + (b[(j + 1) * n + i] * (1 - u) + b[(j + 1) * n + i + 1] * u) * v; }
  // the lanes' segments in cells of 20 m: what lies on a lane (a tree, a shrub)
  const LC = 20, LH = new Map();
  for (const st of CN.ways) { const w = st[1], f = st.slice(4);
    for (let i = 0; i + 3 < f.length; i += 2) { const sg = [f[i], f[i + 1], f[i + 2], f[i + 3], w / 2];
      for (let j = Math.floor((Math.min(sg[1], sg[3]) - 4) / LC); j <= Math.floor((Math.max(sg[1], sg[3]) + 4) / LC); j++)
        for (let k = Math.floor((Math.min(sg[0], sg[2]) - 4) / LC); k <= Math.floor((Math.max(sg[0], sg[2]) + 4) / LC); k++) { const key = k + ',' + j; if (!LH.has(key)) LH.set(key, []); LH.get(key).push(sg); } } }
  function onLane(x, z, pad) { const L = LH.get(Math.floor(x / LC) + ',' + Math.floor(z / LC)); if (!L) return false;
    for (const [ax, az, bx, bz, hw] of L) { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
      if (Math.hypot(ax + dx * t - x, az + dz * t - z) < hw + pad) return true; }
    return false; }
  // the distance from a polygon's outline (0 inside), on the same 2.5 m grid: the foreshore under the beach's mapped edge
  function dmask(R, pad) { const M = mask(R, pad), d = new Float32Array(M.b.length);
    for (let j = 0; j < M.nz; j++) for (let i = 0; i < M.nx; i++) { const x = M.x0 + i * M.c, z = M.z0 + j * M.c; if (inPoly(R, x, z)) continue; let best = 1e9;
      for (let k = 0; k < R.length; k++) { const [ax, az] = R[k], [bx, bz] = R[(k + 1) % R.length], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
        best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z)); } d[j * M.nx + i] = best; }
    M.b = d; return M; }
  let MB = null, MG = null, MF = null;
  const SAND = [0.56, 0.5, 0.42], WET = [0.36, 0.33, 0.29], MOWN = [0.38, 0.48, 0.22], WORN = [0.55, 0.47, 0.33];
  // the band between the asphalt and the barrier (dd 0) and the first metre past it: not a lawn but the floor under the band's grass and bushes
  // (OSM natural=wood up to the road): shaded olive, leaf litter and patches of the island's red-brown clay (an assumption: no source
  // gives the soil's colour by the road; docs/proge/canaries-raziskava.md), in patches of about ten metres: the band between the asphalt
  // and the barrier is one face across (6-14 m) and 2 m along, so finer patches came out as bars across it (docs/proge/canaries.md)
  // (round 8) past the barrier the forest's floor and the bush on the bare slopes: OpenStreetMap's wood (natural=wood) lies over almost all the hill, so
  // no pale dry grass between the trees but dark leaves, in clumps of about 5 and 25 m. In the yards by half
  const LUSH = [0.16, 0.24, 0.1], LUSH2 = [0.25, 0.34, 0.15];
  const LITTER = [0.25, 0.29, 0.15], CLAY = [0.45, 0.33, 0.22];
  const vh = (i, j, c) => { let h = Math.imul(i | 0, 73856093) ^ Math.imul(j | 0, 19349663) ^ Math.imul(c, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, z, c) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (vh(i, j, c) * (1 - su) + vh(i + 1, j, c) * su) * (1 - sv) + (vh(i, j + 1, c) * (1 - su) + vh(i + 1, j + 1, c) * su) * sv; };
  LOOK.gcol = (x, z, A, c, dd) => {
    const yard = hc && nearHouse(x, z), out = yard ? 14 : 1.5;   // (by the houses it fades out over the yards: no edge of two greens along the barrier)
    const kl = Math.max(0, Math.min(1, (A - 5) / 6)) * (dd == null ? 1 : Math.max(0, Math.min(1, dd / 3))) * (yard ? 0.45 : 0.78);
    if (kl > 0) { const n = Math.max(0, Math.min(1, 0.5 + (vn(x / 5, z / 5, 11) - 0.5) * 0.9 + (vn(x / 25, z / 25, 13) - 0.5) * 1.1)); for (let q = 0; q < 3; q++) c[q] += (LUSH[q] + (LUSH2[q] - LUSH[q]) * n - c[q]) * kl; }
    if (dd != null && dd < out && A > 2) { const k = (dd <= 0 ? 1 : 1 - dd / out) * Math.min(1, (A - 2) / 1.5), n = vn(x / 12, z / 12, 3), e = Math.max(0, Math.min(1, (vn(x / 12, z / 12, 7) - 0.66) / 0.14));
      for (let q = 0; q < 3; q++) c[q] += ((LITTER[q] + (CLAY[q] - LITTER[q]) * e) * (0.88 + 0.24 * n) - c[q]) * k * 0.8; }
    if (!MB) { MB = mask(BEACH, 5); MF = dmask(BEACH, 30); MG = GREENS.map(g => { const R = g.R; let cx = 0, cz = 0, ex = 1, ez = 0, best = 0, el = 0;
      for (const [px, pz] of R) { cx += px; cz += pz; } cx /= R.length; cz /= R.length;
      for (let i = 0; i < R.length; i++) { const [ax, az] = R[i], [bx, bz] = R[(i + 1) % R.length], l = Math.hypot(bx - ax, bz - az); if (l > best) { best = l; ex = (bx - ax) / l; ez = (bz - az) / l; } }
      for (const [px, pz] of R) el = Math.max(el, Math.abs((px - cx) * ex + (pz - cz) * ez));
      return { pitch: g.pitch, M: mask(R, 3), cx, cz, ex, ez, el }; }); }
    // (OpenStreetMap's beach stops a few metres short of the game's waterline: the sand runs on down to the water, 1.6 m over the sea and under)
    const df = x > MF.x0 && z > MF.z0 && x < MF.x1 && z < MF.z1 ? mAt(MF, x, z) : 1e9, kf = Math.max(0, Math.min(1, 1 - (df - 18) / 10)) * Math.max(0, Math.min(1, (1.6 - A) / 0.6));
    const kb = Math.max(mAt(MB, x, z), kf);
    if (kb > 0) { const n = PP ? PP.n2(x * 0.15, z * 0.15) : 0.5, w = 1 - Math.min(1, Math.max(0, (A - 0.4) / 1.4)), k = Math.min(1, kb * 1.15) * (0.9 + 0.1 * n);
      for (let q = 0; q < 3; q++) c[q] += ((SAND[q] + (WET[q] - SAND[q]) * w) * (0.94 + 0.12 * n) - c[q]) * k; }
    for (const g of MG) { const k = mAt(g.M, x, z); if (k <= 0) continue;
      let col = MOWN; if (g.pitch) {   // (the goalmouths: at both ends of the pitch's long axis)
        const u = Math.abs((x - g.cx) * g.ex + (z - g.cz) * g.ez), v = Math.abs(-(x - g.cx) * g.ez + (z - g.cz) * g.ex), wo = Math.max(0, 1 - Math.hypot(Math.max(0, g.el - 8 - u) / 9, v / 10));
        col = [0, 1, 2].map(q => MOWN[q] + (WORN[q] - MOWN[q]) * wo * 0.8); }
      for (let q = 0; q < 3; q++) c[q] += (col[q] - c[q]) * k * 0.8; }
  };

  /* ---- the patches of soil, grass and grit the roadside files lay by the road (js/world-chase-bt8.js, -bt38.js: fans round a middle, the rim's
     colour made from the middle's) melt into the ground: the rim takes the colour of the ground it lies on, the middle only a part of its
     own, so no sharp angular shapes stand on the grass. The ground's colours are kept while it is built (LOOK.gcol sees every vertex,
     within 80 m of the road; its colours stay as they are) ---- */
  let TLA = null, wrapped = null;
  const gcol0 = LOOK.gcol, tk = (x, z) => (Math.floor(x / 2) + 32768) * 65536 + Math.floor(z / 2) + 32768;
  LOOK.gcol = (x, z, A, c, dd) => { gcol0(x, z, A, c, dd); if (TLA && dd < 80) TLA.set(tk(x, z), [x, z, c[0], c[1], c[2]]); };
  const gritMean = () => {   // (the grit's picture over the ground's colours, its mean; the patches carry none)
    try { const im = API.vrGritTex().image, d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let m = 0; for (let o = 0; o < d.length; o += 4) m += d[o]; return m / (d.length / 4) / 255 || 1; } catch (_) { return 1; } };
  const tlaBarva = (x, z, m) => {   // the drawn ground's colour at (x, z), from the kept vertices about it (null: none near)
    let w = 0, r = 0, g = 0, b = 0;
    for (const n of [2, 5, 8]) if (!w) for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const q = TLA.get(tk(x + i * 2, z + j * 2)); if (!q) continue;
      const k = 1 / ((q[0] - x) ** 2 + (q[1] - z) ** 2 + 0.3) ** 2; w += k; r += q[2] * k; g += q[3] * k; b += q[4] * k; }
    return w ? [r / w * m, g / w * m, b / w * m] : null; };
  const vPasu = (x, z) => {   // (x, z) lies on the strip between the asphalt and the barrier where the growth's ground (band, below) is drawn
    const q = API.vrNear(x, z); if (q.i < 0) return false; const ed = T.wa ? T.wa[q.i] : T.w, bar = q.lat > 0 ? T.br[q.i] : T.bl[q.i], o = Math.abs(q.lat);
    return bar - 0.75 - ed >= 1.7 && o > ed && o < bar; };
  const mehkeZaplate = (extra) => function (k) {
    const map = TLA; if (!map || !map.size || !k.scen) return extra.call(this, k);
    const m = gritMean(), seen = new Set(), Ch = API.Chunks, S0 = k.scen, near = (c, t, f) => [t[0] + (c[0] - t[0]) * f, t[1] + (c[1] - t[1]) * f, t[2] + (c[2] - t[2]) * f];
    // (P18) the tall grass of js/world-realizem8.js is a five-sided cone, 0.9-1.7 m, its tip in this look's own grassDry: in the undergrowth they stood
    // like little tents. Here one tuft (among the houses a low one) for the cone's five faces, which share one colour
    let zad = null; const DRY9 = LOOK.grassDry, visoka = (g, a, top, col) => { if (col === zad) return; zad = col; const x = top[0], z = top[2], h = top[1] - a[1], q = hh(Math.round(x * 50), Math.round(z * 50)), dom = nearHouse(x, z);
      tuft(g, x, a[1], z, dom ? h * 0.5 : h, q, dom); if (!dom) tuft(g, x + 0.3 * Math.cos(q * 40), a[1], z + 0.3 * Math.sin(q * 40), h * 0.8, q + 0.05, false); };
    const mehka = (g) => { if (seen.has(g)) return g; seen.add(g); const triO = g.triO, triON = g.triON;
      g.triON = function (a, b, c, na, nb, nc, inn, ca, cb, cc, ...uv) { return cb === DRY9 && cc === ca ? visoka(this, a, b, ca) : triON.call(this, a, b, c, na, nb, nc, inn, ca, cb, cc, ...uv); };
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {
        if (cb === DRY9 && cc === col) return visoka(this, a, b, col);
        if (cb && cb === cc && Math.abs(cb[0] - col[0] * 0.9 - 0.05) + Math.abs(cb[1] - col[1] * 0.9 - 0.07) + Math.abs(cb[2] - col[2] * 0.9 - 0.03) < 1e-6) {
          if (vPasu(a[0], a[2])) return;   // (a patch there hid the strip's earth, grass and litter under one flat colour)
          const t = tlaBarva(a[0], a[2], m), u = tlaBarva(b[0], b[2], m), v = tlaBarva(c[0], c[2], m); if (t && u && v) return triO.call(this, a, b, c, near(col, t, 0.18), inn, u, v, ...uv); }
        return triO.call(this, a, b, c, col, inn, cb, cc, ...uv); };
      return g; };
    API.Chunks = class extends Ch { get(x, z) { return mehka(super.get(x, z)); } };
    k.scen = { __proto__: S0, get: (x, z) => mehka(S0.get(x, z)) };
    const BT = API.chaseBt, bush0 = BT && BT.bush, snop0 = BT && BT.snop; if (BT) { BT.bush = blazina; BT.snop = snop9; }   // (round 9: the roadside files' low shrubs; P18: their tufts of grass)
    try { return extra.call(this, k); } finally { calmRob(k.root); if (BT) { BT.bush = bush0; BT.snop = snop0; } API.Chunks = Ch; k.scen = S0; for (const g of seen) { delete g.triO; delete g.triON; } TLA = null; }
  };

  /* ---- the trees in the soft look of the game's trees (Drevesa A, docs/drevesa-a.md: AB, aPuff, aTrunk); unit height 1, the instances
     scale them (wid across, hgt up) and tint them ---- */
  function tube(b, a, e, ra, rb, n, col) {   // a slim tube from a to b (n sides, 2n vertices), darker at a: a palm's trunk, a limb, a banana's stem
    const dx = e[0] - a[0], dy = e[1] - a[1], dz = e[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, ux = dx / l, uy = dy / l, uz = dz / l;
    let px = -uz, pz = ux, pl = Math.hypot(px, pz); if (pl < 1e-6) { px = 1; pz = 0; pl = 1; } px /= pl; pz /= pl;
    const py = 0, qx = uy * pz - uz * py, qy = uz * px - ux * pz, qz = ux * py - uy * px, lo = [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8], bot = [], top = [];
    for (let k = 0; k < n; k++) {
      const an = k / n * TAU + 0.3, c = Math.cos(an), s = Math.sin(an), nx = px * c + qx * s, ny = py * c + qy * s, nz = pz * c + qz * s;
      bot.push(b.v(a[0] + nx * ra, a[1] + ny * ra, a[2] + nz * ra, nx, ny, nz, lo)); top.push(b.v(e[0] + nx * rb, e[1] + ny * rb, e[2] + nz * rb, nx, ny, nz, col));
    }
    const i1 = [a[0] + dx / 3, a[1] + dy / 3, a[2] + dz / 3], i2 = [a[0] + dx * 2 / 3, a[1] + dy * 2 / 3, a[2] + dz * 2 / 3];
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(bot[k], bot[j], top[j], i1); b.t(bot[k], top[j], top[k], i2); }
  }
  // (round 8) the plants' builder: every vertex keeps how near the rim of its leaves it lies (b.e: 0 inside a crown, 1 on its rim), as the
  // attribute aCa below 0, by which the close-up shader cuts the outline leaf by leaf (closeUp): no vertices and no draw calls of its own
  function leafAB() {   // (b.e: how far a vertex's leaves are cut at the rim; -1 marks bark: closeUp draws no leaves on it)
    const b = new API.AB(), v = b.v, geo = b.geometry, E = []; b.e = 0;
    b.v = function (x, y, z, nx, ny, nz, c) { E.push(-this.e); return v.call(this, x, y, z, nx, ny, nz, c); };
    b.geometry = function () { const g = geo.call(this); g.setAttribute('aCa', new THREE.Float32BufferAttribute(E, 1)); return g; };
    return b;
  }
  // a frond or a leaf (both its faces, lit from above): from its base along a, rising, then drooping to its tip (as Ella's)
  function frond(b, cx, cy, cz, a, L, lift, droop, wd, col, tip, rag = 0.9) {   // (rag: how far its rim is cut into leaflets)
    const ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = cx + ux * L * 0.5, mz = cz + uz * L * 0.5, my = cy + lift, k = Math.hypot(0.25, 0.8);
    const i0 = b.v(cx, cy, cz, ux * 0.25 / k, 0.8 / k, uz * 0.25 / k, col); b.e = rag; const i1 = b.v(mx + px, my - wd * 0.3, mz + pz, 0, 1, 0, col), i2 = b.v(mx - px, my - wd * 0.3, mz - pz, 0, 1, 0, col);
    b.e = rag * 0.7; const i3 = b.v(cx + ux * L, cy + lift - droop, cz + uz * L, ux * 0.3, 0.95, uz * 0.3, tip), above = [mx, my + 1, mz], below = [mx, my - 1, mz]; b.e = 0;
    b.t(i0, i1, i3, below); b.t(i0, i3, i2, below); b.t(i0, i1, i3, above); b.t(i0, i3, i2, above);
  }
  // a spray of leaves (round 4 of the appearance): a ragged star seen from above, its middle high and light, its tips drooping, the notches between them
  // lower and darker (n tips, 2n + 1 vertices; its face up only: the chase camera looks down on the crowns)
  function spray(b, x, y, z, r, up, n, col, R, notch, tipK) {
    const nt = notch || 0.55, tk = tipK || 1.2, id = [], inn = [x, y - r * 2, z], a0 = R() * TAU, c = b.v(x, y + up, z, 0, 1, 0, [col[0] * 1.12, col[1] * 1.12, col[2] * 1.05]); b.e = 1;
    for (let k = 0; k < 2 * n; k++) { const tip = !(k & 1), a = a0 + (k + (R() - 0.5) * 0.5) / (2 * n) * TAU, q = r * (tip ? 0.85 + R() * 0.35 : nt * (0.85 + R() * 0.3)), ux = Math.cos(a), uz = Math.sin(a), f = tip ? tk : 0.74;
      id.push(b.v(x + ux * q, y + (tip ? -up * (0.35 + R() * 0.7) : -up * 0.05), z + uz * q, ux * 0.55, 0.83, uz * 0.55, [col[0] * f, col[1] * f, col[2] * f * 0.9])); }
    b.e = 0; for (let k = 0; k < 2 * n; k++) b.t(id[k], id[(k + 1) % (2 * n)], c, inn);
  }
  // (P18, round 1) a cluster of leaves on the crown's dome, turned outward with it: at the angle a, rd from the trunk's line, y high, its face leaning
  // t from straight up; n tips, 2n + 1 vertices, its middle raised, its lower half darker, its outline cut leaf by leaf (b.e, closeUp)
  function clump(b, a, rd, y, r, t, n, col, R) {
    const ca = Math.cos(a), sa = Math.sin(a), sn = Math.sin(t), cn = Math.cos(t), N = [sn * ca, cn, sn * sa], A = [-sa, 0, ca], B = [cn * ca, -sn, cn * sa], id = [], a0 = R() * TAU;
    const at = (p, q, h) => [ca * rd + A[0] * p + B[0] * q + N[0] * h, y + B[1] * q + N[1] * h, sa * rd + A[2] * p + B[2] * q + N[2] * h];
    const put = (p, q, h, c, d, f) => { const P = at(p, q, h), nx = N[0] * 0.8 + (A[0] * c + B[0] * d) * 0.5, ny = N[1] * 0.8 + B[1] * d * 0.5 + 0.4, nz = N[2] * 0.8 + (A[2] * c + B[2] * d) * 0.5, l = Math.hypot(nx, ny, nz);
      return b.v(P[0], P[1], P[2], nx / l, ny / l, nz / l, [col[0] * f, col[1] * f, col[2] * f]); };
    b.e = 0; const c = put(0, -r * 0.08, r * 0.4, 0, 0, 1.1); b.e = 1;
    for (let k = 0; k < 2 * n; k++) { const tip = !(k & 1), f = a0 + (k + (R() - 0.5) * 0.5) / (2 * n) * TAU, q = r * (tip ? 0.95 + R() * 0.35 : 0.8 + R() * 0.2), u = Math.cos(f), v = Math.sin(f);
      id.push(put(u * q, v * q * 0.9, -r * (tip ? 0.15 + R() * 0.3 : 0.02), u, v, (tip ? 1 : 0.86) * (1 - 0.34 * Math.max(0, v) * sn))); }
    b.e = 0; const inn = at(0, 0, -2 * r); for (let k = 0; k < 2 * n; k++) b.t(id[k], id[(k + 1) % (2 * n)], c, inn);
  }
  function rainGeo() {   // the rainforest's canopy tree (gommier, chatanier, laurier: the pale smooth trunk bare to over half its height; a broad crown
    // of thirteen clusters of leaves over its dome, each turned outward, light above and darker below, the dark of its inside between them: no smooth ball)
    const b = leafAB(), R = rng(5611), bark = [0.72, 0.7, 0.64], V = (x, y, z, l) => { const q = Math.hypot(x, l, z) || 1; return b.v(x, y, z, x / q, l / q, z / q, [0.172, 0.214, 0.12]); };   // (the core: the darkest leaves, but not under a brightness of ~0.19: js/render-svetloba.js lifts all that is darker to one tone, without the leaves' pattern)
    b.e = -1; API.aTrunk(b, 0, -0.02, 0, 0.035, 0.7, 5, bark); b.e = 0;
    const top = V(0, 0.84, 0, 1), low = V(0, 0.54, 0, -0.3), ring = []; b.e = 0.9; for (let k = 0; k < 5; k++) ring.push(V(Math.cos(k / 5 * TAU) * 0.25, 0.67, Math.sin(k / 5 * TAU) * 0.25, 0.1)); b.e = 0;
    for (let k = 0; k < 5; k++) { b.t(ring[k], ring[(k + 1) % 5], top, [0, 0.6, 0]); b.t(ring[k], ring[(k + 1) % 5], low, [0, 0.8, 0]); }
    const set = (m, a, rd, y, r, t, n, col) => { for (let k = 0; k < m; k++) clump(b, a + (k + (R() - 0.5) * 0.4) / m * TAU, rd * (0.92 + R() * 0.16), y + (R() - 0.5) * 0.06, r * (0.92 + R() * 0.16), t, n, vary(col, R, 0.16), R); };
    set(1, 0, 0.03, 0.95, 0.21, 0.12, 4, [0.265, 0.315, 0.18]);
    set(4, 0.5, 0.23, 0.87, 0.21, 0.66, 3, [0.24, 0.288, 0.163]);
    set(5, 0.1, 0.39, 0.73, 0.21, 1.15, 3, [0.215, 0.264, 0.146]);
    set(3, 0.9, 0.3, 0.59, 0.2, 1.9, 3, [0.172, 0.218, 0.12]);
    return b.geometry();
  }
  function mountainPalmGeo() {   // the mountain palm of the island's rainforest (palmiste, FAO: docs/proge/canaries-raziskava.md): the straight pale trunk, the green
    // crownshaft, the feather of arching fronds that stands out over the canopy (45 vertices)
    const b = leafAB(), R = rng(5623);
    b.e = -1; API.aTrunk(b, 0, -0.02, 0, 0.02, 0.8, 4, [0.7, 0.67, 0.6], 0.014); b.e = 0; API.aTrunk(b, 0, 0.76, 0, 0.022, 0.14, 4, [0.4, 0.56, 0.2]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + R() * 0.3; frond(b, 0, 0.87, 0, a, 0.46 + R() * 0.1, 0.07 + R() * 0.04, 0.13 + R() * 0.07, 0.1, k % 2 ? [0.2, 0.265, 0.143] : [0.25, 0.318, 0.175], [0.32, 0.375, 0.208]); }
    return b.geometry();
  }
  function cecropiaGeo() {   // the trumpet tree (Cecropia schreberiana: the first on the Windward Islands' cleared ground): the pale ringed trunk, a few limbs
    // turned up as a candlestick's, on each a flat umbrella of great hand-shaped leaves, grey-green above
    const b = leafAB(), R = rng(5627), bark = [0.78, 0.77, 0.72];
    b.e = -1; API.aTrunk(b, 0, -0.02, 0, 0.026, 0.9, 4, bark); b.e = 0;
    const U = [[0, 0.95, 0, 0.3], [0.27, 0.78, 0.07, 0.27], [-0.17, 0.72, 0.23, 0.27], [-0.13, 0.83, -0.25, 0.26], [0.12, 0.66, -0.22, 0.24], [-0.27, 0.62, -0.05, 0.23]];
    U.forEach(([x, y, z, r], k) => { if (k && k < 4) { b.e = -1; tube(b, [0, y - 0.2, 0], [x, y, z], 0.014, 0.01, 3, bark); b.e = 0; } spray(b, x, y, z, r, 0.05, 7, k % 2 ? [0.35, 0.42, 0.28] : [0.28, 0.36, 0.2], R, 0.66, 1.0); });
    return b.geometry();
  }
  // the African tulip trees in flower (Spathodea campanulata: along the island's roads and on disturbed ground): few, so in the scenery's own
  // chunks (no draw call of their own): a dense dark crown of leaf clusters, on it the bunches of orange-red flowers
  let TUL = [];
  function star(g, x, y, z, r, up, n, a0, c1, c2) {   // (a cluster as spray's, its faces up, in a scenery chunk)
    const at = (k) => { const m = k % (2 * n), tip = !(m & 1), a = a0 + m / (2 * n) * TAU, q = tip ? r : r * 0.9; return [x + Math.cos(a) * q, y - (tip ? up : up * 0.25), z + Math.sin(a) * q]; };
    const n0 = g.P.length / 3; for (let k = 0; k < 2 * n; k++) g.triO(at(k), at(k + 1), [x, y + up, z], k & 1 ? c1 : c2, [x, y - r * 2, z], null, null);
    if (n > 3) rim(g, n0, (vx, vy, vz) => (vx === x && vz === z ? 0 : 1));   // (the leaves, not the flowers)
  }
  function tulipTree(g, x, y, z, h, w, q) {
    const R = rng(q * 1e6 | 0), C1 = [0.155, 0.222, 0.113], C2 = [0.178, 0.25, 0.128];
    box(g, x, y - 0.4, z, 0.5, h * 0.6 + 0.4, 0.5, q * 3, [0.55, 0.5, 0.42]);
    for (let k = 0; k < 7; k++) { const top = k > 4, a = k * 1.2566 + q * 9, d = k === 6 ? 0 : top ? w * 0.13 : w * 0.3, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = y + h * (k === 6 ? 0.92 : top ? 0.8 : 0.58 + 0.08 * R()), r = w * (0.22 + 0.05 * R());
      star(g, cx, cy, cz, r, h * 0.07, 5, a, vary(C1, R, 0.1), vary(C2, R, 0.1));
      for (let m = 0; m < 3; m++) { const e = R() * TAU, f = r * (0.25 + 0.6 * R()), fx = cx + Math.cos(e) * f, fz = cz + Math.sin(e) * f; star(g, fx, cy + h * 0.07 * (1 - f / r * 0.9) + 0.25, fz, 0.42 + 0.2 * R(), 0.16, 3, e, [0.7, 0.17, 0.04], [0.78, 0.29, 0.07]); } }
  }
  function underGeo() {   // the forest's undergrowth, in place of the shared round shrubs (48 vertices each): broad leaves and ferns in two ragged tiers (20 vertices)
    const b = leafAB(), R = rng(5631);
    spray(b, 0, 0.42, 0, 0.5, 0.2, 5, [0.17, 0.218, 0.12], R, 0.8, 1.1); spray(b, 0.06, 0.8, 0.04, 0.36, 0.2, 4, [0.2, 0.252, 0.143], R, 0.8, 1.1);
    return b.geometry();
  }
  function palmGeo() {   // the coconut palm: a slim grey trunk curving away from the wind, the crown of long arching fronds (9), the nuts'
    // dark cluster under them (52 vertices)
    const b = leafAB(), R = rng(5613), bark = [0.6, 0.55, 0.47];
    const P = [[0, -0.02, 0], [0.025, 0.34, 0], [0.07, 0.66, 0], [0.11, 0.93, 0]];
    b.e = -1; for (let k = 0; k < 3; k++) tube(b, P[k], P[k + 1], 0.024 - k * 0.003, 0.021 - k * 0.003, 4, bark); b.e = 0;
    API.aPuff(b, 0.11, 0.9, 0, 0.035, 0.9, [0.38, 0.34, 0.12], R, 0.3, 0.7, 1.0);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + R() * 0.4, L = 0.44 + R() * 0.1;
      frond(b, 0.11, 0.93, 0, a, L, 0.03 + R() * 0.03, 0.12 + R() * 0.06, 0.07, k % 2 ? [0.285, 0.355, 0.185] : [0.34, 0.4, 0.225], [0.52, 0.5, 0.29]); }
    return b.geometry();
  }
  function bananaGeo() {   // a banana stool: three pseudostems of a height and their broad paddle leaves, arching out, the old ones torn
    // and yellowing at the tips (46 vertices)
    const b = leafAB(), R = rng(5617), stem = [0.42, 0.5, 0.26];
    b.e = -1; for (const [x, z, h] of [[0, 0, 0.6], [0.12, 0.08, 0.5], [-0.1, 0.1, 0.42]]) tube(b, [x, -0.02, z], [x * 1.1, h, z * 1.1], 0.05, 0.035, 3, stem); b.e = 0;
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + R() * 0.5, h = k < 4 ? 0.6 : 0.48;
      frond(b, 0, h, 0, a, 0.4 + R() * 0.12, 0.22, 0.32, 0.13, k % 3 ? [0.25, 0.345, 0.165] : [0.295, 0.38, 0.185], k % 2 ? [0.37, 0.41, 0.215] : [0.315, 0.375, 0.19], 0.55); }
    return b.geometry();
  }

  let PP = null, st = null, own = [], hc = null;
  const HC = 24, hKey = (i, j) => i * 100003 + j;   // (the houses' cells: a banana plot, a palm or a fruit tree near a house)
  const nearHouse = (x, z) => hc.has(hKey(Math.floor(x / HC), Math.floor(z / HC)));

  /* ---- the houses the shared builder leaves out because the game's road is wider than the real one (its barrier 14 m from the middle, the real
     houses from 5 m on): moved straight back from the road, 10 m at the most, where they then stand clear of the barrier, the other
     houses, the lanes, the side roads, the sea and the bus shelter; the rest stay out ---- */
  const corners = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang); return [[0, 0], [-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2]].map(([u, v]) => [b.x + c * u - s * v, b.z + s * u + c * v]); };
  function overlap(a, b) {   // two footprints, by their four axes, half a metre apart at least
    if (Math.hypot(a.x - b.x, a.z - b.z) > (a.L + a.W + b.L + b.W) / 2 + 1) return false;
    const A = corners(a), B = corners(b);
    for (const an of [a.ang, a.ang + Math.PI / 2, b.ang, b.ang + Math.PI / 2]) { const c = Math.cos(an), s = Math.sin(an), p = A.map(([x, z]) => x * c + z * s), q = B.map(([x, z]) => x * c + z * s);
      if (Math.max(...p) + 0.5 < Math.min(...q) || Math.max(...q) + 0.5 < Math.min(...p)) return false; }
    return true;
  }
  function movedBack(P, keep) {
    const got = [];
    for (const [x0, z0, L0, W0, ang, h, kind] of T.def.bld) { if (L0 < 2 || W0 < 2) continue;
      const b = { x: x0, z: z0, L: Math.min(L0, 34), W: Math.min(W0, 20), ang, h, kind }, cut = () => { for (const [x, z] of corners(b)) { const n = vrNear(x, z); if (n.i >= 0 && n.dd < 1.2) return n.i; } return -1; };
      if (own.some(o => o.x === x0 && o.z === z0) || vrDist(x0, z0) >= 430) continue;
      let i = cut(); if (i < 0) continue;
      const sd = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1;
      for (let k = 0; k < 8; k++) { b.x += T.nx[i] * sd * 1.25; b.z += T.nz[i] * sd * 1.25;
        const j = cut(); if (j >= 0) { i = j; continue; }
        if (keep.some(q => Math.hypot(q.x - b.x, q.z - b.z) < Math.hypot(b.L, b.W) / 2 + q.r) || own.some(o => overlap(o, b)) || corners(b).some(([x, z]) => onLane(x, z, 0.5) || API.vrStubAt(x, z, 1) || caGround(x, z) < P.sea + 0.4)) continue;
        own.push(b); got.push(b); break; } }
    return got;
  }

  /* ---- before the terrain: out of the shared builder's buildings the houses drawn here (all of them), their cells ---- */
  LOOK.pre = ({ P, blds, exclPush }) => {
    TUL = []; TLA = new Map(); if (LOOK.extra !== wrapped) LOOK.extra = wrapped = mehkeZaplate(LOOK.extra);   // (outside every file's own chain on LOOK.extra)
    PP = P; own = blds.splice(0, blds.length); hc = new Set();
    const iz = T.idx(2720), oz = T.bl[iz] + 2.2, zav = { x: T.px[iz] - T.nx[iz] * oz, z: T.pz[iz] - T.nz[iz] * oz, r: 3 };   // (the hamlet's old bus shelter's spot: the shelter is gone, the level ground stays, so that nothing else moves)
    P.pads.push({ x: zav.x, z: zav.z, r: zav.r, b: 4, h: T.hy[iz] - 0.3, i: iz });
    for (const b of movedBack(P, [zav])) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    for (const b of own) { const i0 = Math.floor(b.x / HC), j0 = Math.floor(b.z / HC); for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) hc.add(hKey(i0 + di, j0 + dj)); }
    st = { rain: 0, emergent: 0, gorska: 0, trobentovec: 0, tulipanovec: 0, fruit: 0, palm: 0, banana: 0, houses: 0, piers: 0, verandas: 0, trdo: [], boats: 0, fern: 0, heli: 0, shrubs: 0, wild: 0, croton: 0, culverts: 0, shelters: 0, grass: 0, ferns: 0, bush: 0, tufts: 0, band: 0, coping: 0, litter: 0, leaves: 0, fronds: 0 };
  };
  LOOK.treeGeo = () => [rainGeo(), palmGeo(), bananaGeo(), mountainPalmGeo(), cecropiaGeo(), underGeo()];   // (the kinds own, own + 1 ... own + 5 of LOOK.tree)

  /* ---- the trees: every one of the shared builder's tall trees one of these (its kind left empty: no draw calls of its own), by the height
     above the sea (alt) and the houses near: the palms on the low slopes above the bay (below ~16-26 m), by the houses the banana plots, the
     palms and the fruit trees (breadfruit, mango: the rain tree's shape, lower and rounder); elsewhere the rainforest, its canopy 8-22 m and a
     tree in a dozen an emergent (to ~28 m; the canopy height map's tallest 27 m). Of the shrubs, on the shore a young palm. No random draws of its own: the shared draws (r2-r4) and the world's noise ---- */
  // (by the road: the crowns no nearer than the barrier and their tops at most 8 m above the road at it, half a metre more for every metre
  // farther out, no tree under 6 m, so that no crown stands between the chase camera and the road; the forest as dense as before, up the
  // slope and below the road its tall trees stay)
  const byRoad = (x, z, h, w) => { const n = vrNear(x, z); if (n.i < 0 || n.dd > 26) return [h, w];
    const f = Math.min(1, Math.max(Math.min(6, h), T.hy[n.i] + 8 + 0.5 * n.dd - caGround(x, z)) / h); return [h * f, Math.min(w * (0.4 + 0.6 * f), Math.max(4.5, 2 * n.dd))]; };
  const GREENF = [[1, 1, 1], [0.79, 0.9, 0.87], [1.01, 0.97, 0.9], [1.05, 1.07, 1]];
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (onLane(x, z, sp === 0 ? 2 : 0.8) || inPoly(PIER, x, z) || GREENS.some(g => inPoly(g.R, x, z))) return null;   // (nothing grows on a lane, the pier or the mown green)
    const alt = caGround(x, z) + PP.D.base, nh = nearHouse(x, z), lowC = 16 + 10 * PP.n2(x * 0.02 + 31, z * 0.02 - 17);
    const palm = (h) => { st.palm++; return [own + 1, h, 6.5 + r2 * 3.5, [0.92 + r3 * 0.16, 0.94 + r4 * 0.12, 0.9 + r2 * 0.1]]; };
    const banana = () => { st.banana++; return [own + 2, 3.0 + r4 * 2.6, 3.2 + r2 * 2.2, [0.92 + r2 * 0.16, 0.95 + r4 * 0.1, 0.9]]; };
    if (alt < 1.6 && inPoly(BEACH, x, z)) return null;   // (the open sand below the beach's crest: bare; the palms stand above it)
    if (sp === 0) {
      if (alt < lowC) return palm(10 + r4 * 13);
      if (nh) { const q = r3 / 0.7;
        if (q < (alt < 70 ? 0.34 : 0.4)) return banana();
        if (q < 0.56 && alt < 70) return palm(9 + r4 * 11);   // (the palms by the houses of the bay; up the ridge the breadfruit and the mango)
        st.fruit++; const h = 6 + r4 * 6; return [own, ...byRoad(x, z, h, h * (1.0 + r2 * 0.25)), [0.9 + r2 * 0.12, 0.96 + r4 * 0.12, 0.9 + r3 * 0.1]]; }
      // (round 4) by the road and in the clearings the trumpet trees, now and then an African tulip tree in flower; in the forest every eighth tree a mountain palm, more of them higher up
      const n = vrNear(x, z), dd = n.i < 0 ? 99 : n.dd, g = (r4 * 7.31 + r2 * 3.17) % 1;
      if (dd < 34 && dd > 3 && g < 0.2) { const h = 8 + r4 * 6;
        if (g < 0.035) { st.tulipanovec++; TUL.push([x, z, ...byRoad(x, z, h, h * 0.85), r3 / 0.7 % 1]); return null; }
        st.trobentovec++; return [own + 4, ...byRoad(x, z, h, h * 0.8), [0.94 + r3 * 0.1, 0.96 + r4 * 0.08, 0.95]]; }
      if (dd > 5 && g > (alt > 90 ? 0.82 : 0.89)) { st.gorska++; const h = 14 + r4 * 8; return [own + 3, dd < 26 ? Math.min(h, byRoad(x, z, h, h)[0] * 1.2) : h, 7 + r2 * 2.5, [0.92 + r3 * 0.12, 0.95 + r4 * 0.1, 0.92]]; }
      if (r2 > 0.92) { st.emergent++; const h = 22 + r4 * 6; return [own, ...byRoad(x, z, h, h * (0.78 + (r2 - 0.92) * 2)), [0.96 + r4 * 0.1, 0.98 + r3 * 0.08, 0.92]]; }
      st.rain++; const h = 8 + r4 * 14, sh = PP.n2(x * 0.05 - 7, z * 0.05 + 11), q = (r3 * 5.3 + r4 * 11.7) % 1;   // (the canopy's patches: some greener, some greyer; P18: and its kinds side by side: the dark bluish crowns, the olive ones, the pale ones in young leaf)
      const F = q < 0.46 ? GREENF[0] : q < 0.68 ? GREENF[1] : q < 0.87 ? GREENF[2] : GREENF[3];
      const g1 = 0.93 + r4 * 0.13; return [own, ...byRoad(x, z, h, h * (0.72 + r2 * 0.24)), [g1 * (0.94 + sh * 0.08 + r3 * 0.03) * F[0], g1 * F[1], g1 * (1.02 - sh * 0.1) * F[2]]];
    }
    if (sp === 1 && alt < 12 && r4 < 0.2) return palm(4 + r2 * 8);   // (a young palm on the shore; by the houses the tall trees' plots only: each own kind in a chunk a draw call and its shadow's)
    const gt = col[1] * (0.9 + r4 * 0.2); return [own + 5, hgt * 1.25, wid * 1.1, [Math.min(col[0] * (0.85 + r3 * 0.4), 1.06 * gt), gt, Math.min(col[2], gt)]];   // (the shared round shrubs' places: the forest's own undergrowth)
  };

  /* ---- the houses and the boats, after the rest of the pass is built ---- */
  const WALLS = [[0.96, 0.86, 0.46], [0.52, 0.8, 0.76], [0.95, 0.68, 0.62], [0.72, 0.86, 0.52], [0.62, 0.74, 0.92], [0.95, 0.93, 0.86], [0.93, 0.76, 0.52], [0.86, 0.62, 0.78]];
  const SHUT = [[0.16, 0.5, 0.46], [0.6, 0.22, 0.16], [0.95, 0.95, 0.92], [0.2, 0.36, 0.62], [0.46, 0.33, 0.2]];
  const TIN = [[0.64, 0.22, 0.15], [0.22, 0.44, 0.32], [0.66, 0.68, 0.7], [0.2, 0.38, 0.58], [0.64, 0.24, 0.16], [0.6, 0.62, 0.64]], RUST = [0.5, 0.28, 0.16];
  const TRIM = [0.95, 0.95, 0.92], CONC = [0.64, 0.63, 0.6], BLOCK = [0.76, 0.74, 0.7], DOOR = [0.36, 0.26, 0.18], DARK = [0.16, 0.17, 0.18];
  // a hipped roof of corrugated tin (its eaves at cy): the slopes in strips from the eave to the ridge, lighter and darker in turn (the
  // corrugations seen from above), now and then a rusty sheet; far off (det false) the four faces only
  function tinRoof(g, cx, cy, cz, L, D, h, rot, col, R, det) {
    if (L < D) { const t = L; L = D; D = t; rot += Math.PI / 2; }
    const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], r = (L - D) / 2, inn = [cx, cy + h * 0.3, cz];
    const sheet = (cc, k) => { const rs = R() < 0.1, f = k % 2 ? 0.965 : 1.01, b = rs ? [0, 1, 2].map(q => cc[q] * 0.66 + RUST[q] * 0.34) : cc; return [b[0] * f, b[1] * f, b[2] * f]; };
    const far = [col[0] * 0.9, col[1] * 0.9, col[2] * 0.9];
    if (!det) { const b0 = P(-L / 2, 0, -D / 2), b1 = P(L / 2, 0, -D / 2), b2 = P(L / 2, 0, D / 2), b3 = P(-L / 2, 0, D / 2), r0 = P(-r, h, 0), r1 = P(r, h, 0);
      g.quadO(b0, b1, r1, r0, col, inn); g.quadO(b2, b3, r0, r1, far, inn); g.triO(b1, b2, r1, far, inn); g.triO(b3, b0, r0, col, inn); return; }
    // (round 7: the sheets lie side by side down the slope and the hip cuts them, as laid; before they all narrowed to the ridge's end, a fan)
    const span = (n, e, r) => { const o = [-e]; if (r > 0.05) { const w = 2 * r / Math.max(1, Math.round(n * r / e)); for (let v = -r; v < r + 1e-6; v += w) o.push(v); } else o.push(0); o.push(e);
      for (let q = o.length; q < n + 1; q++) { let i = 0; for (let j = 1; j < o.length - 1; j++) if (o[j + 1] - o[j] > o[i + 1] - o[i] + 1e-6) i = j; o.splice(i + 1, 0, (o[i] + o[i + 1]) / 2); } return o; };
    const face = (n, e, r, cc, at) => { const o = span(n, e, r), up = (v) => Math.min(1, (e - Math.abs(v)) / Math.max(0.01, e - r));
      for (let k = 0; k < n; k++) { const c1 = sheet(cc, k); if (k + 1 >= o.length) continue; const a0 = o[k], a1 = o[k + 1], u0 = up(a0), u1 = up(a1);
        if (u0 < 0.001) g.triO(at(a0, 0), at(a1, 0), at(a1, u1), c1, inn); else if (u1 < 0.001) g.triO(at(a0, 0), at(a1, 0), at(a0, u0), c1, inn); else g.quadO(at(a0, 0), at(a1, 0), at(a1, u1), at(a0, u0), c1, inn); } };
    for (const [sd, cc] of [[-1, col], [1, far]]) face(Math.max(3, Math.round(L / 0.9)), L / 2, r, cc, (v, u) => P(v, u * h, sd * D / 2 * (1 - u)));
    for (const [su, cc] of [[-1, col], [1, far]]) face(Math.max(2, Math.round(D / 0.9)), D / 2, 0, cc, (v, u) => P(su * (L / 2 + (r - L / 2) * u), u * h, v));
    box(g, P(0, 0, 0)[0], cy + h - 0.06, P(0, 0, 0)[2], Math.max(0.3, 2 * r + 0.2), 0.12, 0.22, rot, [col[0] * 0.75, col[1] * 0.75, col[2] * 0.75]);   // (the ridge cap)
  }
  // a fishing boat of the bay (a pirogue: a long narrow open hull, pointed bow, square stern), pulled up on the sand, its bow up the beach;
  // the hull in one bright colour, a band of another under the gunwale, the inside dark; front +x along rot
  function boat(g, x, y, z, rot, col, band) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, yy, v) => [x + c * u - s * v, y + yy, z + s * u + c * v], inn = [x, y + 0.4, z];
    const G = [P(-2.9, 0.75, -0.66), P(0.5, 0.78, -0.74), P(3.1, 0.95, 0), P(0.5, 0.78, 0.74), P(-2.9, 0.75, 0.66)];   // (the gunwale)
    const M = [P(-2.85, 0.58, -0.62), P(0.5, 0.6, -0.7), P(2.95, 0.8, 0), P(0.5, 0.6, 0.7), P(-2.85, 0.58, 0.62)];   // (the band's foot)
    const K = [P(-2.7, 0.06, -0.34), P(0.5, 0.0, -0.36), P(2.7, 0.3, 0), P(0.5, 0.0, 0.36), P(-2.7, 0.06, 0.34)];   // (the bottom)
    for (let k = 0; k < 4; k++) { g.quadO(G[k], G[k + 1], M[k + 1], M[k], band, inn); g.quadO(M[k], M[k + 1], K[k + 1], K[k], col, inn); }
    g.quadO(G[0], G[4], K[4], K[0], col, inn);   // (the transom)
    const F = [P(-2.75, 0.35, -0.5), P(0.5, 0.35, -0.56), P(2.6, 0.55, 0), P(0.5, 0.35, 0.56), P(-2.75, 0.35, 0.5)], dn = [x, y - 3, z];
    g.quadO(F[0], F[1], F[3], F[4], DARK, dn); g.triO(F[1], F[2], F[3], DARK, dn);   // (the floor inside, seen over the gunwale)
    for (const u of [-1.3, 0.9]) box(g, P(u, 0, 0)[0], y + 0.5, P(u, 0, 0)[2], 0.22, 0.06, 1.3, rot, [0.6, 0.5, 0.36]);   // (the thwarts)
  }

  /* ---- round 2: by the road (docs/proge/canaries-raziskava.md). The ground, the red earth of the cuttings, the grass tufts and the low
     undergrowth are the shared chase packages' (js/world-chase-bt8.js, bt38.js); here the taller plants of the road's edge, 1.5-14 m past
     the track's barrier (onSide measures from it; the band inside it below): in the forest tree ferns (Cyathea), heliconias (the red bracts of the wild ones on the wet slopes) and wild bananas; in
     the village and the hamlet the gardens' crotons and hibiscus; the two culverts where OpenStreetMap's streams pass under the road (their
     concrete parapets); a bus shelter at the village (an assumption: the island's minibuses stop along the highway, OpenStreetMap maps
     no stops here). Only into the scenery chunks the world already fills (no new draw call), but the shelter and
     the culverts ---- */
  const hh = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const FERN = [0.245, 0.335, 0.175], FERN2 = [0.325, 0.415, 0.215], TRUNKF = [0.3, 0.255, 0.2], HELI = [0.2, 0.3, 0.155], BRACT = [0.84, 0.16, 0.1], BRACTY = [0.92, 0.74, 0.16];
  const WILD = [0.21, 0.295, 0.15], WILDS = [0.4, 0.46, 0.24], CROTON = [[0.215, 0.3, 0.145], [0.2, 0.295, 0.145], [0.26, 0.335, 0.16]], CROTR = [[0.42, 0.16, 0.1], [0.5, 0.3, 0.12]], HIB = [0.16, 0.245, 0.125];
  const CONC2 = [0.66, 0.64, 0.6], SHELTER = [[0.86, 0.82, 0.62], [0.6, 0.78, 0.82], [0.9, 0.74, 0.6]];
  function quadRim(g, n0, B, C, D, e) { rim(g, n0, (x, y, z) => (x === B[0] && y === B[1] && z === B[2]) || (x === D[0] && y === D[1] && z === D[2]) ? e : x === C[0] && y === C[1] && z === C[2] ? e * 0.7 : 0); }   // (a leaf's two sides cut, its tip less, its foot whole)
  function leaf(g, A, B, C, D, col, e) { const n0 = g.P.length / 3, m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2]; g.quadO(A, B, C, D, col, [m[0], m[1] - 1, m[2]]); g.quadO(A, B, C, D, col, [m[0], m[1] + 1, m[2]]); if (e) quadRim(g, n0, B, C, D, e); }
  // a crown of n fronds from (x, y, z): each out L, its middle up by lift, its tip down by drop, wd wide
  function crown(g, x, y, z, n, L, lift, drop, wd, c1, c2, a0) {
    for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = x + ux * L * 0.5, mz = z + uz * L * 0.5;
      leaf(g, [x, y, z], [mx + px, y + lift, mz + pz], [x + ux * L, y + lift - drop, z + uz * L], [mx - px, y + lift, mz - pz], k % 2 ? c1 : c2, 0.9); }
  }
  function treeFern(g, x, y, z, h, q) { box(g, x, y - 0.2, z, 0.16, h + 0.2, 0.16, q * 3, TRUNKF); crown1(g, x, y + h, z, 13, 1.9 + 0.8 * q, 0.45, 0.85, 0.2, FERN, FERN2, q * 9); st.fern++; }
  function wildBanana(g, x, y, z, h, q) { box(g, x, y - 0.2, z, 0.24, h + 0.2, 0.24, q * 3, WILDS); crown1(g, x, y + h, z, 7, 2.1, 0.65, 0.9, 0.44, WILD, vary(WILD, rng(q * 1e4 | 0), 0.08), q * 7, 0.6); st.wild++; }
  function heliconia(g, x, y, z, q) {   // a clump of upright paddle leaves from the ground, two hanging red bracts tipped yellow
    for (let k = 0; k < 5; k++) { const a = q * 11 + k * 1.26, ux = Math.cos(a), uz = Math.sin(a), px = -uz * 0.24, pz = ux * 0.24, hb = 0.7 + 0.25 * k % 0.6, r0 = 0.1, r1 = 0.75;
      leaf1(g, [x + ux * r0, y - 0.12, z + uz * r0], [x + ux * 0.45 + px, y + hb + 0.6, z + uz * 0.45 + pz], [x + ux * r1, y + hb + 1.3, z + uz * r1], [x + ux * 0.45 - px, y + hb + 0.6, z + uz * 0.45 - pz], k % 2 ? HELI : FERN2); }
    for (let k = 0; k < 2; k++) { const a = q * 5 + k * 3.1, bx = x + Math.cos(a) * 0.3, bz = z + Math.sin(a) * 0.3, px = -Math.sin(a) * 0.12, pz = Math.cos(a) * 0.12;
      leaf(g, [bx - px, y + 1.75, bz - pz], [bx + px, y + 1.75, bz + pz], [bx + px * 0.4, y + 1.2, bz + pz * 0.4], [bx - px * 0.4, y + 1.2, bz - pz * 0.4], BRACT);
      leaf(g, [bx - px * 0.4, y + 1.2, bz - pz * 0.4], [bx + px * 0.4, y + 1.2, bz + pz * 0.4], [bx, y + 1.0, bz], [bx, y + 1.0, bz], BRACTY); }
    st.heli++;
  }
  function shrub(g, x, y, z, q) {   // a garden's croton (a green bush with a smaller, paler one grown into it, its young leaves red) or a hibiscus with its red flowers: bushes of uneven boughs (grm9; P18: they were two flat stars of leaves)
    const hib = q < 0.4, Q = []; for (let k = 0; k < 12; k++) Q.push(hh(Math.round(x * 50) + k * 37, Math.round(z * 50) - k * 29));
    const w = 0.62 + q * 0.34, h = 0.85 + 0.45 * Q[0], a = Q[1] * TAU;
    grm9(g, x, y, z, w, h, hib ? HIB : CROTON[Math.floor(q * 97) % 2], Q, 3);
    if (hib) for (let k = 0; k < 4; k++) { const b = q * 13 + k * 1.6; box(g, x + Math.cos(b) * w * 0.55, y + h * (0.72 + 0.14 * (k % 2)), z + Math.sin(b) * w * 0.55, 0.14, 0.1, 0.14, b, BRACT); }
    else { const bx = x + Math.cos(a) * w * 0.6, bz = z + Math.sin(a) * w * 0.6; grm9(g, bx, y, bz, w * 0.72, h * 0.6, CROTON[2], Q.slice().reverse(), 2);
      for (let k = 0; k < 6; k++) { const c = q * 19 + k * 1.05, ux = Math.cos(c), uz = Math.sin(c), px = -uz * 0.07, pz = ux * 0.07, r0 = w * (0.1 + 0.16 * (k % 3)), y1 = y + h * (0.74 - 0.13 * (k % 3));
        leaf1(g, [bx + ux * r0, y1, bz + uz * r0], [bx + ux * (r0 + 0.16) + px, y1 + 0.1, bz + uz * (r0 + 0.16) + pz], [bx + ux * (r0 + 0.34), y1 + 0.04, bz + uz * (r0 + 0.34)], [bx + ux * (r0 + 0.16) - px, y1 + 0.1, bz + uz * (r0 + 0.16) - pz], CROTR[k % 2]); } }
    st.croton++;
  }
  const GRASS = [0.33, 0.39, 0.183], GRASS2 = [0.355, 0.41, 0.203], SWORD = [0.225, 0.32, 0.145], BUSH = [0.172, 0.24, 0.122], BUSH2 = [0.225, 0.305, 0.16], TUFT = [0.285, 0.355, 0.165], TUFT2 = [0.345, 0.395, 0.19], STRAW = [0.42, 0.405, 0.235], LOW = [0.265, 0.335, 0.15], LOW2 = [0.305, 0.365, 0.17];
  // the band's low plants: their leaves one-sided (the face up; the chase camera looks down on them), half the vertices of leaf()
  function leaf1(g, A, B, C, D, col, e) {   // (P18: lit mostly from above: with the faces' own normals one half of every leaf stood black)
    const n0 = g.P.length / 3, inn = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2 - 1, (A[2] + C[2]) / 2];
    const N = (P, Q, S) => { const ax = Q[0] - P[0], ay = Q[1] - P[1], az = Q[2] - P[2], bx = S[0] - P[0], by = S[1] - P[1], bz = S[2] - P[2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
      const l = (Math.hypot(x, y, z) || 1) * (y < 0 ? -1 : 1); x = x / l * 0.5; y = y / l * 0.5 + 0.8; z = z / l * 0.5; const m = Math.hypot(x, y, z); return [x / m, y / m, z / m]; };
    const u = N(A, B, C), w = N(A, C, D); g.triON(A, B, C, u, u, u, inn, col, col, col); g.triON(A, C, D, w, w, w, inn, col, col, col);
    if (e) quadRim(g, n0, B, C, D, e);
  }
  function crown1(g, x, y, z, n, L, lift, drop, wd, c1, c2, a0, e = 0.95) {
    for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = x + ux * L * 0.5, mz = z + uz * L * 0.5;
      leaf1(g, [x, y, z], [mx + px, y + lift, mz + pz], [x + ux * L, y + lift - drop, z + uz * L], [mx - px, y + lift, mz - pz], k % 2 ? c1 : c2, e); }
  }
  function dryFrond(g, x, y, z, L, a) {   // a palm's fallen frond: its midrib and five pairs of drooped leaflets
    const c = Math.cos(a), n = Math.sin(a), at = (u, v, h) => [x + c * u - n * v, y + h, z + n * u + c * v];
    leaf1(g, at(-L / 2, -0.04, 0.02), at(-L / 2, 0.04, 0.02), at(L / 2, 0.02, 0.06), at(L / 2, -0.02, 0.06), DEAD[2]);
    for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) { const u = -L * 0.32 + k * L * 0.18, w = L * (0.26 - 0.03 * k); leaf1(g, at(u, 0, 0.06), at(u + 0.1, sd * w * 0.5, 0.08), at(u + 0.3, sd * w, 0.01), at(u + 0.2, sd * w * 0.4, 0.06), k % 2 ? DRY : DEAD[0]); }
    st.fronds++;
  }
  function tallGrass(g, x, y, z, h, q) {   // a tussock of guinea grass (the verges' tall grass, 1-2.5 m): six arching blades
    for (let k = 0; k < 6; k++) { const a = q * 7 + k * 1.047, ux = Math.cos(a), uz = Math.sin(a), px = -uz * 0.1, pz = ux * 0.1, r = (0.35 + 0.2 * (k % 3)) * h;
      leaf1(g, [x - px, y, z - pz], [x + ux * r * 0.4 + px * 1.5, y + h * 0.72, z + uz * r * 0.4 + pz * 1.5], [x + ux * r, y + h * (0.8 + 0.2 * (k % 2)), z + uz * r], [x + ux * r * 0.4 - px * 1.5, y + h * 0.72, z + uz * r * 0.4 - pz * 1.5], k % 2 ? GRASS : GRASS2); }
    st.grass++;
  }
  function tuft(g, x, y, z, h, q, far) {   // the verge's grass left to grow: a tuft of narrow blades leaning out, each one triangle (its face up); far: a low one, of the lawn's greens
    const n = far ? 4 : 6;
    for (let k = 0; k < n; k++) { const a = q * 17 + k * 2.4, ux = Math.cos(a), uz = Math.sin(a), r0 = 0.1 + 0.16 * (k % 3), r = r0 + (0.3 + 0.16 * (k * 5 % 4)) * h, px = -uz * 0.085, pz = ux * 0.085, hh_ = h * (0.62 + 0.13 * (k * 3 % 4)), bx = x + ux * r0, bz = z + uz * r0, N = [ux * 0.4, 0.92, uz * 0.4], c = far ? (k % 2 ? LOW : LOW2) : k % 4 === 3 ? STRAW : k % 2 ? TUFT : TUFT2, c0 = [c[0] * 0.66, c[1] * 0.7, c[2] * 0.66];
      g.triON([bx - px, y, bz - pz], [bx + px, y, bz + pz], [x + ux * r, y + hh_, z + uz * r], N, N, N, [x + ux * r * 0.5, y - 2, z + uz * r * 0.5], c0, c0, c); }
    st.tufts++;
  }
  function fernClump(g, x, y, z, q) {
    for (let k = 0; k < 8; k++) { const r = (k * 5 + 3) % 8 / 7, a = q * 9 + (k + 0.7 * (r - 0.5)) * 0.785, L = (0.75 + 0.3 * (q % 1)) * (0.75 + 0.75 * r), ux = Math.cos(a), uz = Math.sin(a), px = -uz * 0.15, pz = ux * 0.15, mx = x + ux * L * 0.55, mz = z + uz * L * 0.55, up = 0.35 + 0.3 * (1 - r);
      leaf1(g, [x, y, z], [mx + px, y + up, mz + pz], [x + ux * L, y + up * 0.45, z + uz * L], [mx - px, y + up, mz - pz], k % 3 ? SWORD : FERN2, 0.85); }
    st.ferns++;
  }   // (a clump of sword fern on the bank)
  function bushMound(g, x, y, z, sz, q) {   // the bush at the forest's edge (its shrubs and vines): a low mound of broad dark leaves
    const c2 = vary(BUSH2, rng(q * 1e4 | 0), 0.06);
    crown1(g, x, y + 0.1, z, 6, 1.3 * sz, 0.75 * sz, 0.15 * sz, 0.55 * sz, BUSH, c2, q * 9);
    crown1(g, x, y + 0.75 * sz, z, 4, 0.9 * sz, 0.55 * sz, 0.45 * sz, 0.5 * sz, c2, BUSH, q * 9 + 0.6);
    st.bush++;
  }
  /* ---- (round 9) the bushes by the road, in place of the shared twenty-faced balls and six-sided cones (LOOK.grm: js/world-realizem8.js; chaseBt.bush: the
     roadside files, js/world-chase-bt6.js). A shrub grown of uneven boughs: a tall one off the middle and lower ones about it, each a fan of leaves
     over its own top, leaning out, its outline in and out and up and down, cut leaf by leaf at the rim, dark there and in the hollows between, lighter
     on top, no two boughs of one green; the whole lies along the slope. About as many faces as before (a ball had 20, a cone 12) ---- */
  function grm9(g, x, y0, z, r, h, col, q, nb) {   // y0: the ground at x, z; r, h: the radius and the height; q: twelve numbers of the place, 0 to 1; nb: the lower boughs
    const cl = (v) => Math.max(-1.2, Math.min(1.2, v)), sx = cl((caGround(x + 1, z) - caGround(x - 1, z)) / 2), sz = cl((caGround(x, z + 1) - caGround(x, z - 1)) / 2);
    const n0 = g.P.length / 3, a0 = q[0] * TAU, tops = [], lim = col[1] > col[0] * 1.1 ? col[1] * 0.8 : 9, C = (t, w) => [Math.min(col[0] * (1 + w * 0.5), lim) * t, col[1] * t, col[2] * t * (1 - w * 0.3)];   // (lim: a green bush stays green also where it is warmer)
    const bough = (ox, oz, dir, w, y1, y2, n, k) => {   // its top's place, the way it leans, its reach, the heights of its top and rim, its faces, its number
      const T0 = [x + ox, y0 + y1 + sx * ox + sz * oz, z + oz], tone = 0.82 + 0.4 * q[(k * 5 + 1) % 12], warm = q[(k * 7 + 2) % 12] * 0.5, pt = [];
      for (let m = 0; m < n; m++) { const j = q[(k * 3 + m * 5 + 4) % 12], a = dir + (m + 0.5 + (j - 0.5) * 0.7) / n * TAU, out = 0.62 + 0.38 * Math.cos(a - dir), l = w * (0.55 + 0.6 * out) * (0.75 + 0.5 * q[(k + m * 7) % 12]), dx = Math.cos(a) * l, dz = Math.sin(a) * l, up = m % 2;
        pt.push([[T0[0] + dx, y0 + y2 * (up ? 1.5 : 0.45) * (0.6 + 0.8 * j) + sx * (ox + dx) + sz * (oz + dz), T0[2] + dz], [Math.cos(a) * 0.88, 0.47, Math.sin(a) * 0.88], C(tone * (up ? 0.86 : 0.62), up ? warm : 0)]); }
      for (let m = 0; m < n; m++) { const A = pt[m], B = pt[(m + 1) % n]; g.triON(T0, A[0], B[0], [0, 1, 0], A[1], B[1], [T0[0], y0 - 4 * w - 4, T0[2]], C(tone * 1.12, warm), A[2], B[2]); }
      tops.push(T0);
    };
    bough(Math.cos(a0) * r * 0.2, Math.sin(a0) * r * 0.2, a0, r * (nb > 2 ? 0.76 : 1.02), h * (nb > 2 ? 0.95 + 0.4 * q[3] : 0.7 + 0.25 * q[3]), h * 0.5, 5, 0);   // (P18: the low one of five leaves and flatter, no four-sided point on a lawn)
    for (let k = 1; k <= nb; k++) { const u = q[(k * 4 + 1) % 12], a = a0 + (k + (u - 0.5) * 0.7) / nb * TAU + 0.5, l = r * (nb > 2 ? 0.4 + 0.24 * q[(k * 5) % 12] : 0.34); bough(Math.cos(a) * l, Math.sin(a) * l, a, r * (0.5 + 0.22 * u), h * (0.5 + 0.38 * q[(k * 7 + 5) % 12]), h * 0.16, 4, k); }
    rim(g, n0, (px, py, pz) => tops.some(t => t[0] === px && t[1] === py && t[2] === pz) ? 0 : 0.95);
    st.shrubs++;
  }
  // (P18) the roadside files' own greens for their bushes and tufts are more vivid than any leaf on the island's slopes: drawn in to this track's
  // (the red at least 0.7 and the blue at least 0.5 of the green; what is over top comes half way down to it); stones, straw and flowers stay as they are
  const calm = (c, top) => { if (c[1] < c[0] * 1.1 || c[1] < c[2]) return c; const G = c[1] > top ? (c[1] + top) / 2 : c[1], f = G / c[1]; return [Math.max(c[0] * f, G * 0.7), G, Math.max(c[2] * f, G * 0.5)]; };
  function calmRob(root) {
    if (root) root.traverse(o => { const c = o.name === 'rob' && o.isMesh && !o.isInstancedMesh && o.geometry.attributes.color; if (!c) return;
      for (let v = 0; v < c.count; v++) { const q = calm([c.getX(v), c.getY(v), c.getZ(v)], 1); c.setXYZ(v, q[0], q[1], q[2]); } });
  }
  LOOK.grm = (g, x, y, z, r, sy, col, R) => { const q = []; for (let k = 0; k < 12; k++) q.push(R());   // (the ball's twelve draws: all that is sown after it stays where it was)
    grm9(g, x, y - r * sy * 0.45, z, r * 1.1, r * sy * 1.8, calm(col, 0.3), q, 4); };
  function blazina(g, x, y, z, w, h, col, R) {   // chaseBt.bush while this track is built; the cone's one draw. The stones among them stay stones
    const r = R(); if (col[1] < col[0] * 1.1) return API.cone(g, x, y - 0.1, z, w, h, 6, [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7], [col[0] * 1.12, col[1] * 1.14, col[2] * 1.05], r * TAU);
    const q = [r]; for (let k = 1; k < 12; k++) q.push(hh(Math.round(x * 50) + k * 31, Math.round(z * 50) - k * 17));
    grm9(g, x, y, z, w * 1.15, h * 1.45, calm(col, 0.3), q, 2);
  }
  // (P18) chaseBt.snop: the roadside files' tufts of grass, in place of the dark five-sided cones that stood on the lawns: as many faces, each a narrow
  // blade leaning out from the root; one draw, as the cone's, so what is sown after it stays where it was
  function snop9(g, x, y, z, w, h, col, R) {
    const a0 = R() * TAU, q = calm(col, 0.34), c = q[1] > q[0] * 1.1 ? [Math.max(q[0], q[1] * 0.8), q[1], Math.min(q[2], q[1] * 0.5)] : q, lo = [c[0] * 0.72, c[1] * 0.74, c[2] * 0.72], X = Math.round(x * 50), Z = Math.round(z * 50);
    for (let k = 0; k < 5; k++) { const u = hh(X + k * 31, Z - k * 17), a = a0 + (k + (u - 0.5) * 0.8) / 5 * TAU, ux = Math.cos(a), uz = Math.sin(a), r0 = w * (0.1 + 0.35 * u), r = r0 + w * (0.5 + 0.6 * u), b = 0.05 + 0.05 * w, bx = x + ux * r0, bz = z + uz * r0, N = [ux * 0.4, 0.92, uz * 0.4];
      g.triON([bx + uz * b, y - 0.03, bz - ux * b], [bx - uz * b, y - 0.03, bz + ux * b], [x + ux * r, y + h * (0.6 + 0.5 * hh(X - k * 13, Z + k * 29)), z + uz * r], N, N, N, [x + ux * r * 0.5, y - 2, z + uz * r * 0.5], lo, lo, c); }
  }
  /* ---- the verge's own surface (round 1 of the appearance, docs/proge/canaries.md): the shared builder draws the band between the asphalt and the
     barrier as one face across, one green right to the asphalt. Over its first metres, 2 cm up, a strip in the verge's own grit picture that fades out
     into it: washed earth at the broken edge of the asphalt, its outline coming and going, then trodden grass; on the hill's side of the forest
     road a shallow earth ditch (its colours only: the drawn top and the cars' ground stay). No source gives the ditch, its place or depth:
     an approximation. Its own meshes, one to 260 m of the road (2-3 draw calls in view) ---- */
  const EARTH = [0.47, 0.36, 0.25], GRIT = [0.56, 0.5, 0.4], SHORT = [0.4, 0.41, 0.22], DITCH = [0.13, 0.125, 0.075], WASH = [0.4, 0.31, 0.19];
  // the forest's edge (an approximation: docs/proge/canaries-raziskava.md has leaves over the olive earth, no source their amount): along the
  // barrier a strip of shaded leaf litter that thins out towards the road, on it single dead leaves and here and there a palm's dry frond;
  // in the strip's and the tufts' own meshes, no new draw call
  const MULCH = [0.27, 0.185, 0.095], DEAD = [[0.5, 0.33, 0.15], [0.6, 0.47, 0.19], [0.36, 0.22, 0.11], [0.55, 0.27, 0.12]], DRY = [0.47, 0.37, 0.2];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // where the growth begins, metres from the asphalt: it comes and goes between ~1.2 and ~4 m (a slow wander and a quick one)
  const front = (s, side) => 1.2 + 1.9 * vn(s / 17, side * 9.5, 21) + 0.9 * vn(s / 4.3, side * 9.5, 22);
  const frontW = (s, side, w) => Math.max(0.8, Math.min(w - 0.4 - 0.9 * vn(s / 2.3, side * 9.5, 48), front(s, side)));   // (P18: on a verge w wide; on a narrow one too the line wanders)
  let bandM = null, tuftM = null, FARS = [];   // (FARS: the verge's meshes with the distance past which each is not drawn)
  const farOff = (m, d) => { if (m) { m.geometry.computeBoundingSphere(); FARS.push([m, m.geometry.boundingSphere, d]); } };
  // (P18, round 1) the growth past the fringe: how high it stands o metres off the asphalt at s (fr: where it begins, front()), 0 at the fringe, at most 0.8 m
  const coverH = (s, side, o, fr) => { const a = Math.min(1, Math.max(0, (o - fr) / 1.4)); return a * (2 - a) * (0.14 + 0.34 * vn(s / 8, o / 3.1 + side * 37, 41) + 0.24 * vn(s / 2.2, o / 1.6 + side * 37, 42)) * (0.75 + 0.1 * Math.min(4, Math.max(0, o - fr))); };
  const COVER = [[0.335, 0.37, 0.2], [0.235, 0.285, 0.145], [0.165, 0.22, 0.115], [0.275, 0.315, 0.165]], FADE = [0.255, 0.265, 0.145];   // (guinea grass, ferns, the bush's broad leaves, its vines; FADE: what its edges pass into, the trodden grass)
  // it is one cover of leaves from the fringe to past the barrier (the wood's undergrowth reaches the road, OpenStreetMap: natural=wood), not a lawn: a bumpy strip, a row to a
  // metre and seven points across, its kinds in patches of a few metres, its edges and gaps cut leaf by leaf (aCa, closeUp); in the low growth's meshes (no draw call of its own)
  function cover(low, verge, bare, G, s0, sF, lawn, trim) {
    const X = [0, 0.17, 0.38, 0.68, 1], smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (const side of [-1, 1]) { const B = side > 0 ? T.br : T.bl, rows = [];
      for (let s = s0 + 25; s < sF - 25; s += 1) {
        const i = Math.floor(s / T.ds), t = s / T.ds - i, j = Math.min(i + 1, T.px.length - 1), L = (A) => A[i] + (A[j] - A[i]) * t, ed = T.wa ? L(T.wa) : T.w, w = L(B) - ed, fr = frontW(s, side, w);
        if (w < 1.7 || lawn(s)) { rows.push(null); continue; }
        const f0 = Math.min(w - 0.3, fr - 0.5 + 1.5 * vn(s / 1.4, side * 9.5, 46)), O = X.map(k => f0 + (w - f0) * k); O.push(w + 1.5, w + 3 + 1.6 * vn(s / 1.7, side * 9.5, 47)); const tr = trim(s);
        const px = L(T.px), pz = L(T.pz), nx = L(T.nx) * side, nz = L(T.nz) * side, hy = L(T.hy), row = []; let y0 = 0;
        for (let k = 0; k < 7; k++) { const o = O[k], d = ed + o, x = px + nx * d, z = pz + nz * d; if (bare(x, z)) break;
          const h = tr * coverH(s, side, o, fr), e = 0.35, hs = tr * (coverH(s + e, side, o, fr) - coverH(s - e, side, o, fr)) / (2 * e), ho = tr * (coverH(s, side, o + e, fr) - coverH(s, side, o - e, fr)) / (2 * e);
          const v = o <= w ? hy + verge(i, side, d) + (verge(j, side, d) - verge(i, side, d)) * t : -1e9, gr = o > w - 0.5 ? G(x, z) : -1e9, y = o > w ? gr : Math.max(v, Math.min(gr, v + 0.5));
          if (o > w && Math.abs(y - y0) > 1.2 * (o - O[k - 1])) break; y0 = y;   // (a wall or a steep face past the barrier stays bare: the hairpin's masonry is to be seen)
          const g1 = vn(s / 6.5, o / 2.6 + side * 37, 43), g2 = vn(s / 2.4, o / 1.5 + side * 37, 44), tx = nz * -side, tz = nx * side;
          let c = mix(COVER[0], COVER[1], smooth(0.3, 0.46, g1 + 0.03 * k)); c = mix(c, COVER[2], smooth(0.5, 0.68, g1 + 0.03 * k)); c = mix(c, COVER[3], smooth(0.55, 0.8, g2) * 0.8);
          const f = (0.8 + 0.34 * g2) * (0.62 + 0.66 * Math.min(0.8, h)), l = Math.hypot(hs, 1, ho) || 1, hole = vn(s / 1.9, o / 1.2 + side * 37, 45);
          row.push({ h, p: [x, y + h + 0.02, z], n: [(-hs * tx - ho * nx) / l, 1 / l, (-hs * tz - ho * nz) / l], c: mix([c[0] * f, c[1] * f, c[2] * f], FADE, [0.85, 0.5, 0.12, 0, 0, 0.1, 0.5][k]), e: k === 0 || k === 6 ? 1 : k === 1 ? 0.7 : 0.3 + 0.55 * smooth(0.62, 0.85, hole) }); }
        const e = row[row.length - 1]; if (row.length > 1 && row.length < 7) { e.p[1] -= 0.6 * e.h; e.e = 1; }
        rows.push(row.length > 1 ? row : null);
      }
      rows.forEach((P, r) => { if (P) P[Math.min(P.length, (rows[r - 1] || P).length, (rows[r + 1] || P).length) - 1].e = 1; });
      for (let r = 0; r + 1 < rows.length; r++) { const P = rows[r], Q = rows[r + 1]; if (!P || !Q) continue; const g = low(s0 + 25 + r), last = !rows[r - 1] ? P : !rows[r + 2] ? Q : null; kinds(g);
        if (last) for (const v of last) { v.e = 1; v.c = mix(v.c, FADE, 0.6); }
        for (let k = 0; k + 1 < Math.min(P.length, Q.length); k++) for (let [a, b, c] of (r + k) & 1 ? [[P[k], Q[k], Q[k + 1]], [P[k], Q[k + 1], P[k + 1]]] : [[P[k], Q[k], P[k + 1]], [Q[k], Q[k + 1], P[k + 1]]]) {
          if ((b.p[2] - a.p[2]) * (c.p[0] - a.p[0]) - (b.p[0] - a.p[0]) * (c.p[2] - a.p[2]) < 0) [b, c] = [c, b];
          const n0 = g.P.length / 3; g.triN(a.p, b.p, c.p, a.n, b.n, c.n, a.c, b.c, c.c); g.caE.push(n0, -2 - a.e, n0 + 1, -2 - b.e, n0 + 2, -2 - c.e); }
        st.cover = (st.cover || 0) + 1; }
    }
  }
  function band(addM, verge, skip, village, hill) {
    if (!bandM) bandM = new THREE.MeshLambertMaterial({ map: API.vrGritTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    closeUp(bandM, { scale: 1.3, rag: 0, gain: 1.1 });
    const i0 = Math.ceil(T.idx((T.startS || 0) + 20) / 2) * 2, i1 = T.idx((T.finishS || T.len) - 20), part = Math.round(260 / T.ds / 2) * 2, up = [0, 1, 0];
    const wet = [0, 0], prev = [null, null], pl = [null, null];   // (wet: how much of a ditch there is, per side, eased in and out over some 10 m)
    for (let p0 = i0; p0 < i1; p0 += part) { const g = new API.GB(true, true);
      for (let i = p0; i <= Math.min(i1, p0 + part); i += 2) for (const side of [-1, 1]) { const q = side > 0 ? 1 : 0;
        const s = i * T.ds, ed = T.wa ? T.wa[i] : T.w, w = (side > 0 ? T.br[i] : T.bl[i]) - 0.75 - ed; if (w < 1.7) { prev[q] = null; continue; }
        const inV = village(s), n = vn(s / 9, side * 5.5, 24), n2 = vn(s / 3.1, side * 5.5, 25), n3 = vn(s / 1.7, side * 7.5, 26);
        if (i > p0 || p0 === i0) wet[q] += ((hill(i, side) && !inV && w > 3.4 ? 1 : 0) - wet[q]) * 0.3;
        const d = wet[q], f = Math.min(w - 0.7, front(s, side)), e = 0.3 + 0.75 * n3 * (0.4 + n), c = Math.max(e + 0.55, 1.35 + 0.75 * n), hw = 0.3 + 0.4 * n2;   // (e: the earth's outer edge, c: the ditch's middle, hw: half its width)
        const O = [0.02, e, Math.max(e + 0.1, c - hw), c + 0.1, Math.max(c + 0.35 + 1.3 * hw, f + 0.2)], base = mix(EARTH, GRIT, n2), run = 0.25 + 0.75 * n;
        const C = [[...mix(base, SHORT, 0.15), 0.95], [...mix(base, SHORT, 0.5), 0.8 * run], [...mix(SHORT, WASH, d), 0.35 + 0.35 * d], [...mix(SHORT, DITCH, d), 0.3 + 0.5 * d * (0.35 + 0.65 * n3)], [...SHORT, 0]];
        const row = []; for (let k = 0; k < 5; k++) { const o = Math.min(O[k], w), x = T.px[i] + T.nx[i] * side * (ed + o), z = T.pz[i] + T.nz[i] * side * (ed + o); if (skip(x, z)) break; row.push([x, T.hy[i] + verge(i, side, ed + o) + 0.02, z]); }
        if (row.length < 5) { prev[q] = null; continue; }
        const P = prev[q], uv = (v) => [v[0] / 10, -v[2] / 10];   // (the picture as the verge's, wuv in js/world-prelaz.js)
        if (P && i > p0) { const lo = [row[2][0], row[2][1] - 60, row[2][2]];
          for (let k = 0; k < 4; k++) g.quadON(P[0][k], row[k], row[k + 1], P[0][k + 1], up, up, up, up, lo, P[1][k], C[k], C[k + 1], P[1][k + 1], [uv(P[0][k]), uv(row[k]), uv(row[k + 1]), uv(P[0][k + 1])]);
          st.band++; }
        prev[q] = [row, C];
        // (the litter: from the barrier in by 1.2 to 5 m, its inner edge wandering)
        const wx = w + 0.75, re = Math.min(wx - 1.1, 1.2 + 3.8 * vn(s / 13, side * 5.5, 27)), wood = inV || nearHouse(T.px[i] + T.nx[i] * side * (ed + w), T.pz[i] + T.nz[i] * side * (ed + w)) ? 0 : 1, lr = [];
        const LC = [[...MULCH, 0], [...MULCH, wood * (0.2 + 0.28 * n3)], [...MULCH, wood * (0.38 + 0.26 * n2)], [...MULCH, 0]];
        for (let k = 0; k < 4; k++) { const o = ed + wx - [re, re * 0.62, Math.min(0.9, re * 0.35), 0][k]; lr.push([T.px[i] + T.nx[i] * side * o, T.hy[i] + verge(i, side, o) + 0.03, T.pz[i] + T.nz[i] * side * o]); }
        const Q = pl[q]; pl[q] = [lr, LC, i, wood]; if (Q && Q[2] === i - 2 && i > p0 && (wood || Q[3]) && !skip(lr[2][0], lr[2][2])) { const lo = [lr[1][0], lr[1][1] - 60, lr[1][2]];
          for (let k = 0; k < 3; k++) g.quadON(Q[0][k], lr[k], lr[k + 1], Q[0][k + 1], up, up, up, up, lo, Q[1][k], LC[k], LC[k + 1], Q[1][k + 1], [uv(Q[0][k]), uv(lr[k]), uv(lr[k + 1]), uv(Q[0][k + 1])]); st.litter++; }
      }
      const m = addM(g, bandM); if (m) { m.renderOrder = -1; farOff(m, 220); }
    }
  }
  // the shared builder gives the barrier's line at a wall the coping's grey, and as the band is one face across, that grey ran from the wall over the whole
  // verge to the asphalt. Those corners (known by the grey's own proportions) take the colour of the ground about them; the colours only: L.vergeSoft
  // does it too, but moves the verge's heights at the tight bends
  function copingOff(root) {
    root.traverse(o => { const c = o.isMesh && !o.isInstancedMesh && o.geometry.attributes.color, p = c && o.geometry.attributes.position; if (!c) return;
      for (let v = 0; v < c.count; v++) { const g = c.getY(v); if (g < 0.53 || g > 0.63 || Math.abs(c.getX(v) - g * 0.62 / 0.6) > 2e-4 || Math.abs(c.getZ(v) - g * 0.56 / 0.6) > 2e-4) continue;
        const t = tlaBarva(p.getX(v), p.getZ(v), 1); if (t) { c.setXYZ(v, t[0], t[1], t[2]); st.coping++; } } });
  }
  function roadside(scen, excluded, onSide, verge, addM, gate) {
    if (!onSide || !T || !T.idx) return;
    const G = (x, z) => caGround(x, z), base = PP.D.base;
    const chunk = (x, z) => { const g = scen.map.get(Math.floor(x / scen.size) + ',' + Math.floor(z / scen.size)); return g && (!g.empty || g.skala) ? g : null; };   // (skala: a chunk a left-out rock would have filled, L.noRockLC)
    const inHouse = (x, z, r) => own.some(b => Math.abs(b.x - x) < b.L / 2 + b.W / 2 + r && Math.abs(b.z - z) < b.L / 2 + b.W / 2 + r && Math.hypot(b.x - x, b.z - z) < Math.max(b.L, b.W) / 2 + r);
    const yardAt = (x, z) => nearHouse(x, z) && inHouse(x, z, 9);   // (P18: a yard is the 9 m about a house; nearHouse alone is the cells of 24 m around it, so up to 48 m of bare lawn)
    const slope = (x, z) => Math.hypot(G(x + 1, z) - G(x - 1, z), G(x, z + 1) - G(x, z - 1)) / 2;
    const start = (s) => s < 330, village = (s) => start(s) || (s > 2560 && s < 2860), trim = (s) => (village(s) ? 0.55 : 1);   // (P18: between the hamlet's yards the growth reaches the road too, kept lower; the village at the start has its lawns)
    const onRoad = (x, z) => { const n = vrNear(x, z); return n.i >= 0 && n.d < (T.wa ? T.wa[n.i] : T.w) + 1.2; };   // (inside a tight bend the place past one leg's barrier lies on the other leg: nothing grows on the asphalt)
    const s0 = T.startS || 0, sF = T.finishS || T.len;
    // the culverts' parapets (built below), found first: they hold a car, so no plant of ours stands on them or before them (within 7 m along, 4 m across)
    const PAR = [], done = [];
    for (const sm of T.def.streams || []) { const p = sm.p || [];
      for (let j = 0; j + 3 < p.length; j += 2) { const ax = p[j], az = p[j + 1], bx = p[j + 2], bz = p[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2));
        for (let m = 0; m <= n; m++) { const x = ax + (bx - ax) * m / n, z = az + (bz - az) * m / n, r = vrNear(x, z); if (r.i < 0 || r.d > 4) continue;
          const sc = r.i * T.ds; if (sc < s0 + 40 || sc > sF - 20 || done.some(d => Math.abs(d - sc) < 40)) continue; done.push(sc);
          for (const side of [-1, 1]) { const [cx, cz] = onSide(sc, side, 1.15); PAR.push([sc, side, cx, cz, T.hd[T.idx(sc)]]); } } } }
    const atPar = (x, z) => PAR.some(([, , cx, cz, hd]) => { const c = Math.cos(hd), n = Math.sin(hd), dx = x - cx, dz = z - cz; return Math.abs(dx * c + dz * n) < 7 && Math.abs(dz * c - dx * n) < 4; });
    for (let s = s0 + 25; s < sF - 25; s += 2.2) for (const side of [-1, 1]) {
      const q = hh(Math.round(s * 10), side + 31), q2 = hh(Math.round(s * 7), side + 43), o = 1.6 + q * q * 12.5, [x, z] = onSide(s, side, o);
      if (excluded(x, z) || onRoad(x, z) || atPar(x, z)) continue;
      const g = chunk(x, z); if (!g) continue;
      const y = G(x, z); if (y + base < 2.5 || slope(x, z) > 1.6 || inHouse(x, z, 1.2)) continue;
      if (village(s) || yardAt(x, z)) { if (q2 < 0.34) shrub(g, x, y, z, q); else if (q2 < 0.42 && o > 3) wildBanana(g, x, y, z, 2.2 + q, q); continue; }
      const hi = y + base > 70;
      if (q2 < (hi ? 0.3 : 0.18)) treeFern(g, x, y, z, 2 + 3 * q, q);
      else if (q2 < (hi ? 0.46 : 0.4)) heliconia(g, x, y, z, q);
      else if (q2 < 0.56 && o > 2.5) wildBanana(g, x, y, z, 2.2 + 1.2 * q, q);
      else if (q2 < 0.9) bushMound(g, x, y, z, 1.1 + 0.8 * q, q2 * 7 + q);
    }
    // the band between the asphalt and the barrier (on the outside of the bends up to ~11 m wide): OpenStreetMap's wood (natural=wood)
    // reaches the road almost all the way, so no mown lawn here but the roadside's tall grass and ferns, a narrow strip by the edge left short
    // (its ditch); thicker towards the forest. In the village and within 9 m of a house the yards' edge: low grass, a garden shrub here and there
    // by the barrier. Off the lanes and the green
    const skip = (x, z) => onLane(x, z, 1) || API.vrStubAt(x, z, 1) || inPoly(PIER, x, z) || GREENS.some(gr => inPoly(gr.R, x, z));
    // (the hill's side: the ground 5 m past the barrier over the road's edge)
    const hill = (i, side) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 5); return G(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) > T.hy[i] + 0.4; };
    if (verge && addM) band(addM, verge, skip, village, hill);
    // the grass's fringe: tufts thick along the line where the growth begins, thinner behind it, a few low ones at the earth by the asphalt
    // (meshes of their own, one to 65 m, no shadow, not drawn past 95 m, where a blade is under a pixel: in the scenery's chunks they came to 140 thousand vertices in view, half of them in the shadow pass)
    // (round 4: the band's bush, ferns and tall grass and the banks' low plants in them too, for the same reason; drawn to 120 m)
    const FG = new Map(), low = (s) => { const p = Math.floor(s / 65); let g = FG.get(p); if (!g) FG.set(p, g = new API.GB()); return g; }; let fg = null;
    if (!tuftM) { tuftM = new THREE.MeshLambertMaterial({ vertexColors: true }); closeUp(tuftM, { scale: 1.1, rag: 0, gain: 1.4, rim: 1, cover: 1 }); tuftM.userData.noVz = true; }
    const off = (x, z) => excluded(x, z) && !gate(x, z);   // (round 8: under the checkpoints' gantries, which keep a circle of up to 20 m clear, the low growth stays: no mown lawn there)
    if (verge && addM) cover(low, verge, (x, z) => off(x, z) || skip(x, z) || onRoad(x, z) || atPar(x, z) || yardAt(x, z), G, s0, sF, start, trim);
    if (verge && addM) for (let s = s0 + 25; s < sF - 25; s += 0.7) for (const side of [-1, 1]) {
      fg = low(s);
      const i = T.idx(s), ed = T.wa ? T.wa[i] : T.w, w = (side > 0 ? T.br[i] : T.bl[i]) - ed; if (w < 1.7) continue;
      if (!village(s)) for (let k = 0; k < 2; k++) {   // (the dead leaves: thickest by the barrier)
        const f = hh(Math.round(s * 20) + k * 7919, side + 91), e = hh(Math.round(s * 20) + k * 7919, side + 93), d = ed + w - 0.05 - f * f * Math.min(w - 0.9, 6), x = T.px[i] + T.nx[i] * side * d + T.tx[i] * e, z = T.pz[i] + T.nz[i] * side * d + T.tz[i] * e;
        if (yardAt(x, z) || off(x, z) || skip(x, z)) continue;
        const y = T.hy[i] + verge(i, side, d) + 0.05; if (e > 0.985) { dryFrond(fg, x, y, z, 1.5 + f, f * 40); continue; }
        const an = e * 57, L = 0.13 + 0.14 * f, W = L * 0.55, c = Math.cos(an), n = Math.sin(an);
        leaf1(fg, [x - c * L, y, z - n * L], [x - n * W, y + 0.05, z + c * W], [x + c * L, y + 0.02, z + n * L], [x + n * W, y + 0.05, z - c * W], DEAD[Math.floor(e * 997) % DEAD.length]); st.leaves++; }
      // (round 7: the wide verges' short grass is not one even face: low tufts in patches of a few metres, from a metre off the asphalt to the barrier; P18: they stand in the cover's leaves)
      const wide = Math.min(w - 0.4, 9) - 1; if (wide > 2.2) for (let k = 0; k < (start(s) ? 2 : 5); k++) {
        const f = hh(Math.round(s * 20) + k * 6151, side + 95), e = hh(Math.round(s * 20) + k * 6151, side + 97), d = ed + 1 + f * wide;
        if (e > 0.12 + 0.75 * hh(Math.floor(s / 3.5) * 31 + Math.floor(f * wide / 1.6), side + 99)) continue;
        const x = T.px[i] + T.nx[i] * side * d + T.tx[i] * (e - 0.5), z = T.pz[i] + T.nz[i] * side * d + T.tz[i] * (e - 0.5);
        if (off(x, z) || skip(x, z) || inHouse(x, z, 1.5)) continue;
        const lo = start(s) || yardAt(x, z), h = lo ? 0 : trim(s) * coverH(s, side, d - ed, frontW(s, side, w)), y = T.hy[i] + verge(i, side, d) + h * 0.65; tuft(fg, x, y - 0.02, z, lo ? 0.14 + 0.14 * f : (k ? 0.24 + 0.3 * f : 0.34 + 0.3 * f) + h * 0.5, e * 90, k > 0 || lo); st.weeds = (st.weeds || 0) + (k ? 0 : 1); }
      const a = hh(Math.round(s * 20), side + 81), b = hh(Math.round(s * 20), side + 83), inV = start(s), lw = a < 0.14, fr = frontW(s, side, w);
      if (inV && !lw && a > 0.4) continue;
      const o = lw ? 0.55 + 0.5 * b : fr + 0.15 + b * b * b * Math.max(0, Math.min(4.5, w - 0.5 - fr)), d = ed + o, x = T.px[i] + T.nx[i] * side * d, z = T.pz[i] + T.nz[i] * side * d;
      if (off(x, z) || skip(x, z) || inHouse(x, z, 1.5)) continue; const lo = lw || inV || yardAt(x, z);
      tuft(fg, x, T.hy[i] + verge(i, side, d) - 0.02 + (lo ? 0 : 0.5 * trim(s) * coverH(s, side, o, fr)), z, lo ? 0.22 + 0.2 * b : 0.6 + 0.7 * hh(Math.round(s * 20), side + 85), a * 9 + b, lo);
    }
    for (let s = s0 + 25; s < sF - 25; s += 2.1) for (const side of [-1, 1]) {
      const inV = village(s), i = T.idx(s), ed = T.wa ? T.wa[i] : T.w, band = (side > 0 ? T.br[i] : T.bl[i]) - ed; if (band < 1.6) continue;
      for (let k = 0; k < 3; k++) {
        const f = hh(Math.round(s * 10) + k * 7919, side + 57), q2 = hh(Math.round(s * 13) + k * 104729, side + 61);   // (f: across the band, 0 by the ditch, 1 at the barrier)
        if (q2 > (inV ? 0.14 : 0.2) + (inV ? 0.36 : 0.6) * f) continue;
        const d = ed + 1.2 + f * (band - 0.6), along = (hh(Math.round(s * 17) + k, side + 67) - 0.5) * 1.6;
        const x = T.px[i] + T.nx[i] * side * d + T.tx[i] * along, z = T.pz[i] + T.nz[i] * side * d + T.tz[i] * along;
        if (off(x, z) || onRoad(x, z) || atPar(x, z) || inHouse(x, z, inV ? 1.5 : 4) || onLane(x, z, 1.5) || inPoly(PIER, x, z) || GREENS.some(gr => inPoly(gr.R, x, z))) continue;
        const g = verge && addM ? low(s) : chunk(x, z); if (!g) continue;
        const y = Math.max(G(x, z), verge ? T.hy[i] + verge(i, side, d) - 0.03 : -1e9) + (verge && addM && !inV && !yardAt(x, z) ? 0.45 * coverH(s, side, d - ed, frontW(s, side, band)) : 0); if (y + base < 2.5 || slope(x, z) > 1.3) continue;   // (on the verge's drawn top: the terrain lies lower under it)
        const q = hh(Math.round(s * 3) + k, side + 71), yard = inV || inHouse(x, z, 9);
        if (yard) { if (f > 0.55 && q2 < 0.09) shrub(g, x, y, z, q); else if (q2 < 0.22 + 0.24 * f) tuft(g, x, y, z, 0.2 + 0.18 * q, q2 * 7 + q, true); }
        else if (excluded(x, z)) tuft(g, x, y, z, 0.3 + 0.3 * q, q2 * 7 + q, true);
        else if (d - ed > 2.2 && q2 < 0.06 + 0.42 * f) bushMound(g, x, y, z, 0.8 + 0.9 * f * q + 0.35 * f, q2 * 7 + q);
        else if (q2 < 0.1 + 0.55 * f) fernClump(g, x, y, z, q2 * 9 + q);
        else tallGrass(g, x, y, z, 0.9 + 1.1 * f * q + 0.2 * q, q2 * 7 + q);
      }
    }
    // (round 4) the steep cuttings, where no tree stands: tree ferns, sword ferns and bush up the bank to 46 m from the barrier (only in the scenery's chunks there are)
    for (let s = s0 + 25; s < sF - 25; s += 2.3) for (const side of [-1, 1]) {
      const q = hh(Math.round(s * 10), side + 131), q2 = hh(Math.round(s * 7), side + 143), o = 6 + q * 40, [x, z] = onSide(s, side, o);
      if (excluded(x, z) || onRoad(x, z) || atPar(x, z) || onLane(x, z, 1)) continue; const g = chunk(x, z), gl = verge && addM ? low(s) : g, sl = slope(x, z); if (!g || sl < 0.5 || sl > 2.6) continue;
      const y = G(x, z); if (y + base < 4 || inHouse(x, z, 3)) continue;
      if (q2 < 0.3) treeFern(g, x, y, z, 1.6 + 2.6 * q, q); else if (q2 < 0.8) bushMound(gl, x, y - 0.2, z, 1.6 + 1.4 * q, q2 * 7 + q); else fernClump(gl, x, y, z, q2 * 9 + q);
    }
    if (addM) for (const g of FG.values()) if (!g.empty) farOff(addM(g, tuftM), 120);
    for (const [x, z, h, w, q] of TUL) tulipTree(scen.get(x, z), x, G(x, z), z, h, w, q);
    // the culverts: where a stream of OpenStreetMap's (def.streams) passes under the road, a concrete parapet each side behind the edge
    for (const [sc, side, cx, cz, hd] of PAR) {
      const i = T.idx(sc), cy = G(cx, cz); box(scen.get(cx, cz), cx, cy - 0.3, cz, 7, 1.05, 0.32, hd, vary(CONC2, rng(i + side), 0.04)); st.trdo.push([cx, cz, 7.6, 0.4, hd]);   // (st.trdo: walls that hold a car, tools/canaries-ovire.mjs: x, z, length, width, angle)
      for (const e of [-3.6, 3.6]) { const [ex, ez] = [cx + Math.cos(hd) * e, cz + Math.sin(hd) * e]; box(scen.get(ex, ez), ex, G(ex, ez) - 0.3, ez, 0.4, 1.25, 0.4, hd, [0.9, 0.9, 0.88]); }
      if (side > 0) st.culverts++;
    }
    // the bus shelter at the village (the hamlet's, ~2570 m past the start, left out: canaries-zid-zavetisce): on the left of the northbound road (the island drives on the left), on the first level spot near s
    for (let d = 0; d < 80; d += 4) {
      const sc = 150 + d, [x, z] = onSide(sc, -1, 2.2); if (excluded(x, z) || slope(x, z) > 0.25 || inHouse(x, z, 2)) continue;
      const i = T.idx(sc), hd = T.hd[i], g = scen.get(x, z), y = G(x, z), c = Math.cos(hd), s = Math.sin(hd), nx = -s, nz = c, at = (u, v) => [x + c * u + nx * v, z + s * u + nz * v];
      const wall = SHELTER[st.shelters % SHELTER.length], tin = [0.62, 0.24, 0.17], [bx, bz] = at(0, -1.1);
      box(g, x, y - 0.3, z, 3.4, 0.45, 2.0, hd, CONC);   // (the slab)
      box(g, bx, y, bz, 3.4, 2.3, 0.18, hd, wall, null, true);   // (the back wall, away from the road)
      for (const u of [-1.6, 1.6]) { const [px, pz] = at(u, -0.4); box(g, px, y, pz, 0.16, 2.3, 1.3, hd, wall, null, true); }
      const [kx, kz] = at(0, -0.75); box(g, kx, y + 0.42, kz, 2.8, 0.08, 0.4, hd, [0.55, 0.4, 0.26]);   // (the bench)
      const A = at(-1.9, -1.4), B = at(1.9, -1.4), C2 = at(1.9, 1.0), D = at(-1.9, 1.0);
      g.quadO([A[0], y + 2.45, A[1]], [B[0], y + 2.45, B[1]], [C2[0], y + 2.2, C2[1]], [D[0], y + 2.2, D[1]], tin, [x, y, z]);
      g.quadO([A[0], y + 2.45, A[1]], [B[0], y + 2.45, B[1]], [C2[0], y + 2.2, C2[1]], [D[0], y + 2.2, D[1]], vary(tin, rng(7), 0.1), [x, y + 5, z]);
      st.shelters++; break;
    }
  }

  /* ---- the roads beside the track and the bay's pier (OpenStreetMap: CN.ways, CN.pier; tools/canaries/build.py). Every road and path of the
     map within 210 m of the track, cut only where the forest or the slope hides
     the end from the chase camera: [surface, width, end, end, x, z, ...]. A ribbon laid on the ground, mitred in its bends,
     seven columns: soft ground, edge, wheel track, crown, wheel track, edge, soft ground. The surfaces: 0 worn patched asphalt, 1
     concrete in slabs, 2 the island's red-brown earth with two wheel tracks and a grassy crown, 3 a trodden path, 4 the coast road past the
     track's ends (asphalt, its lines). A road that meets the track begins under World.cesta.stranske's strip (def.stranske). No lines on
     the lanes (the map tags none) ---- */
  const ROAD = [[0.4, 0.4, 0.39], [0.52, 0.51, 0.47], [0.32, 0.25, 0.185], [0.34, 0.27, 0.2], [0.33, 0.33, 0.34]], EDGE = [0.4, 0.4, 0.24], CROWN = [0.28, 0.32, 0.16], MOUTH = 30;
  function lanes(scen) {
    let n = 0;
    const wet = PP.D.base + 0.25;
    CN.ways.forEach((st, wi) => {
      const kind = st[0], hw0 = st[1] / 2, e0 = st[2], e1 = st[3], f = st.slice(4), P = [], K = [0];
      for (let i = 0; i + 1 < f.length; i += 2) if (!P.length || Math.hypot(f[i] - P[P.length - 1][0], f[i + 1] - P[P.length - 1][1]) > 0.4) P.push([f[i], f[i + 1]]);
      if (P.length < 2) return;
      for (let i = 1; i < P.length; i++) K.push(K[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const L = K[K.length - 1], u0 = e0 === 2 && hw0 >= 1.5 ? MOUTH : 0, u1 = e1 === 2 && hw0 >= 1.5 ? L - MOUTH : L; if (u1 - u0 < 1) return;
      const at = (u) => { let k = 1; while (k < P.length - 1 && K[k] < u) k++; const t = (u - K[k - 1]) / (K[k] - K[k - 1]); return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t]; };
      const soft = kind === 3 ? 0.35 : 0.8, m = Math.max(1, Math.ceil((u1 - u0) / 2.6)), base = 0.1 + 0.012 * (wi % 5);
      let prev = null;
      for (let k = 0; k <= m; k++) {
        const u = u0 + (u1 - u0) * k / m, [x, z] = at(u), a = at(u - 1.6), b = at(u + 1.6), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        const nr = vrNear(x, z), dd = nr.i >= 0 ? nr.dd : 1e9;
        if (dd < 0.3 || inPoly(PIER, x, z)) { prev = null; continue; }   // (on the track or its verge; on the pier's deck)
        const far = dd > 70, hw = hw0, O = far ? [-hw, 0, hw] : [-hw - soft, -hw, -hw * 0.5, 0, hw * 0.5, hw, hw + soft];
        const lift = base - (u0 && u - u0 < 6 ? 0.1 * (1 - (u - u0) / 6) : 0), q = hh(Math.round(x * 3), Math.round(z * 3)), slab = Math.floor(u / 5), sq = hh(slab, wi), ps = hh(Math.floor(u / 9), wi + 50);
        const C0 = ROAD[kind], row = [];
        for (let j = 0; j < O.length; j++) {
          const X = x + nx * O[j], Z = z + nz * O[j], g = caGround(X, Z), s = far ? (j === 1 ? 3 : 1) : j; let c, y = g + lift;
          if (!far && (j === 0 || j === 6)) { c = EDGE; y = g - 0.04; }
          else if (kind === 2) c = s === 3 ? CROWN : s === 1 || s === 5 ? [C0[0] * 0.92, C0[1] * 0.98, C0[2] * 0.95] : [C0[0] * 1.12, C0[1] * 1.08, C0[2] * 1.05];
          else if (kind === 1) { const v = 0.94 + 0.12 * sq; c = [C0[0] * v, C0[1] * v, C0[2] * v]; }
          else if (kind === 0) { const v = (ps < 0.2 && (s < 3) === (ps < 0.1) ? 0.8 : 1) * (s === 1 || s === 5 ? 1.08 : 1); c = [C0[0] * v, C0[1] * v, C0[2] * v]; }
          else c = C0;
          const w = 0.96 + 0.08 * q; row.push([X, y, Z, [c[0] * w, c[1] * w, c[2] * w], g]);
        }
        // (level across: the middle never under its two edges, the ground between them does not show through)
        if (!far) { const lo = Math.max(row[1][1], row[5][1]) - 0.35; for (let j = 1; j < 6; j++) row[j][1] = Math.max(row[j][1], Math.min(lo, row[j][4] + 0.25)); }
        const under = row.some(v => v[4] < wet);
        if (prev && !under && prev.length === row.length) {
          const mx = x, mz = z, g = scen.get(mx, mz), lo = Math.min(row[0][1], prev[0][1]) - 6;
          for (let j = 0; j + 1 < row.length; j++) { const A = prev[j], B = prev[j + 1], C = row[j + 1], D = row[j], c = [0, 1, 2].map(i => (A[3][i] + B[3][i] + C[3][i] + D[3][i]) / 4);
            g.quadO(A, B, C, D, c, [mx, lo, mz]); }
          if (kind === 4) for (const o of [-hw + 0.35, hw - 0.35]) { const p = prev.p, ax = p[0] + p[2] * o, az = p[1] + p[3] * o, bx = x + nx * o, bz = z + nz * o, y0 = caGround(ax, az) + lift + 0.05, y1 = caGround(bx, bz) + lift + 0.05;
            g.quadO([ax - p[2] * 0.07, y0, az - p[3] * 0.07], [ax + p[2] * 0.07, y0, az + p[3] * 0.07], [bx + nx * 0.07, y1, bz + nz * 0.07], [bx - nx * 0.07, y1, bz - nz * 0.07], [0.86, 0.86, 0.84], [mx, lo, mz]); }
          n++;
        }
        if (under) prev = null; else { prev = row; prev.p = [x, z, nx, nz]; }
      }
    });
    return n;
  }
  function pier(scen) {
    if (PIER.length < 4) return;
    const base = PP.D.base, R = PIER; let cx = 0, cz = 0, ex = 1, ez = 0, best = 0;
    for (const [x, z] of R) { cx += x; cz += z; } cx /= R.length; cz /= R.length;
    for (let i = 0; i < R.length; i++) { const [ax, az] = R[i], [bx, bz] = R[(i + 1) % R.length], l = Math.hypot(bx - ax, bz - az); if (l > best) { best = l; ex = (bx - ax) / l; ez = (bz - az) / l; } }
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of R) { const u = (x - cx) * ex + (z - cz) * ez, v = -(x - cx) * ez + (z - cz) * ex; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const at = (u, v) => [cx + ex * u - ez * v, cz + ez * u + ex * v];
    // (which end is the shore's: the higher ground)
    if (caGround(...at(u0, 0)) < caGround(...at(u1, 0))) { ex = -ex; ez = -ez; const t = u0; u0 = -u1; u1 = -t; const w = v0; v0 = -v1; v1 = -w; }
    const rot = Math.atan2(ez, ex), W = v1 - v0, vm = (v0 + v1) / 2, dy = Math.max(1.3, caGround(...at(u0, vm)) + base + 0.05) - base, CPI = [0.5, 0.49, 0.46], DECK = [0.54, 0.53, 0.5];
    for (let u = u0; u < u1 - 0.01; u += 4) { const l = Math.min(4, u1 - u), [x, z] = at(u + l / 2, vm); box(scen.get(x, z), x, dy - 0.35, z, l + 0.02, 0.35, W, rot, vary(DECK, rng(u * 10 | 0), 0.02)); }   // (the deck, in its pours)
    for (const sd of [v0 + 0.12, v1 - 0.12]) for (let u = u0; u < u1 - 0.01; u += 4) { const l = Math.min(4, u1 - u), [x, z] = at(u + l / 2, sd); box(scen.get(x, z), x, dy, z, l - 0.3, 0.18, 0.24, rot, CPI); }   // (the kerbs)
    for (let u = u0 + 3; u < u1 - 0.3; u += 3.6) for (const sd of [v0 + 0.3, v1 - 0.3]) { const [x, z] = at(u, sd), g = caGround(x, z); if (g > dy - 0.6) continue;
      box(scen.get(x, z), x, Math.min(g, -base - 0.5) - 1, z, 0.4, dy - Math.min(g, -base - 0.5) + 0.65, 0.4, rot, [0.5, 0.49, 0.46], null, true); }   // (the piles, down through the water)
    for (const u of [u1 - 0.6, u1 - 12, u1 - 24]) for (const sd of [v0 + 0.25, v1 - 0.25]) { const [x, z] = at(u, sd); box(scen.get(x, z), x, dy, z, 0.3, 0.4, 0.3, rot, [0.25, 0.26, 0.27], null, true); }   // (the bollards)
    { const [x, z] = at(u1 + 0.1, vm); box(scen.get(x, z), x, dy - 1.4, z, 0.25, 1.4, W + 0.2, rot, [0.24, 0.3, 0.26]); }   // (the weed on the head's face, at the water)
    // two boats tied up on the lee side, afloat (the hull's floor 0.18 m under the water, empty)
    const HULL = [[0.18, 0.46, 0.7], [0.92, 0.92, 0.88], [0.86, 0.72, 0.16], [0.72, 0.2, 0.16]];
    [[u1 - 6, 1, 0], [u1 - 15, 1, 2], [u1 - 9, -1, 3]].forEach(([u, sd, k], j) => { const [x, z] = at(u, sd > 0 ? v1 + 1.05 : v0 - 1.05), a = rot + (sd > 0 ? 0.06 : -0.08) + (j === 1 ? Math.PI : 0);
      boat(scen.get(x, z), x, -base - 0.18, z, a, HULL[k], HULL[(k + 1) % HULL.length]); st.boats++; });
    st.piers++;
  }

  /* ---- round 5: the materials from close up (docs/proge/canaries.md). The crowns, the low growth, the houses and the rock are plain
     coloured faces; here their materials get a pattern in the fragment shader, out of one small picture made in memory: overlapping
     leaves with a midrib and dark gaps (R), the grain of rock, earth and plaster (G), bark and weathered wood (B), stains and rust (A).
     Laid by the place in the world (no UVs, no vertices, no draw calls), it fades with the distance by its mip levels, each channel's
     mean 0.5 leaving the colour as it was. In the rain everything darkens a little and the faces turned to the sky shine in its colour
     (the wetness out of the material's own colour, which Render dims with the water on the road: userData.wet) ---- */
  let leafT = null;
  const leafTex = () => {
    if (leafT) return leafT;
    const N = 256, F = N * N, R = rng(5605), px = new Uint8Array(F * 4), L = new Float32Array(F).fill(0.05), W = (a) => ((a % N) + N) % N;
    const noise = (nx, ny, seed) => { const q = rng(seed), V = Array.from({ length: nx * ny }, () => q()); return (x, y) => { const u = x / N * nx, v = y / N * ny, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), r = b * b * (3 - 2 * b), g = (m, n) => V[(n % ny) * nx + m % nx];
      return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - r) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * r; }; };
    for (let k = 0; k < 400; k++) {   // the leaves, the later over the earlier and lighter: the lower ones in the shade
      const cx = R() * N, cy = R() * N, an = R() * TAU, len = 15 + R() * 13, wd = len * (0.42 + R() * 0.2), c = Math.cos(an), s = Math.sin(an), lit = 0.2 + 0.62 * (k / 400) + R() * 0.2, m = Math.ceil(len) + 2;
      for (let dy = -m; dy <= m; dy++) for (let dx = -m; dx <= m; dx++) {
        const u = (dx * c + dy * s) / len, v = (-dx * s + dy * c) / wd; if (u < -1 || u > 1) continue;
        const e = Math.abs(v) / Math.max(0.02, (1 - u * u) * (1 - 0.3 * u)); if (e > 1.12) continue;
        const o = W(Math.round(cy + dy)) * N + W(Math.round(cx + dx));
        L[o] = e > 1 ? L[o] * 0.45 : lit * (v > 0 ? 1.1 : 0.82) * (1 - 0.3 * e * e) * (Math.abs(v) < 0.09 ? 1.3 : 1) * (0.92 + 0.12 * Math.sin((u * 5 + Math.abs(v) * 2) * TAU));
      } }
    const g1 = noise(16, 16, 11), g2 = noise(48, 48, 12), g3 = noise(128, 128, 13), b1 = noise(40, 5, 14), b2 = noise(110, 12, 15), a1 = noise(5, 5, 16), a2 = noise(14, 14, 17), a3 = noise(40, 40, 18);
    const ch = [L, new Float32Array(F), new Float32Array(F), new Float32Array(F)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x, cr = Math.abs(g1(x, y) - 0.5);
      ch[1][o] = 0.3 * g1(x, y) + 0.4 * g2(x, y) + 0.45 * g3(x, y) - (cr < 0.035 ? 0.3 : 0); ch[2][o] = 0.55 * b1(x, y) + 0.45 * b2(x, y); ch[3][o] = 0.5 * a1(x, y) + 0.32 * a2(x, y) + 0.18 * a3(x, y); }
    ch.forEach((A, q) => { let s = 0, d = 0; for (const v of A) s += v; s /= F; for (const v of A) d += (v - s) * (v - s); const k = 0.2 / Math.sqrt(d / F); for (let o = 0; o < F; o++) px[o * 4 + q] = Math.max(0, Math.min(255, (0.5 + (A[o] - s) * k) * 255)); });
    const mk = () => new THREE.DataTexture(px, N, N, THREE.RGBAFormat); leafT = API.ownRnd ? API.ownRnd(mk) : mk();
    leafT.wrapS = leafT.wrapT = THREE.RepeatWrapping; leafT.minFilter = THREE.LinearMipmapLinearFilter; leafT.magFilter = THREE.LinearFilter; leafT.generateMipmaps = true; leafT.anisotropy = 1; leafT.needsUpdate = true;
    return leafT;
  };
  // the kinds of the houses' faces (the attribute aCa of the scenery's chunks; 0: by the colour, green for leaves, the rest rock, earth, bark)
  const K_TIN = 1,   // (1 to 1.4: how much of the sheet has rusted, each roof its own)
     K_WOOD = 2, K_BLOCK = 3, K_LOUV = 4;
  // (round 8) the rim of a chunk's leaves from the vertex n0 on: aCa below 0, as leafAB's; f: how near the rim a vertex at x, y, z lies (0 inside .. 1)
  function rim(g, n0, f) { kinds(g); const P = g.P; for (let k = n0; k < P.length / 3; k++) { const e = f(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); if (e) g.caE.push(k, -e); } }
  function mark(g, n0, kind) { kinds(g); g.caK.push([n0, g.P.length / 3, kind]); return g.P.length / 3; }
  function kinds(g) {
    if (!g.caK) { g.caK = []; g.caE = [];
      g.geometry = function () { const geo = API.GB.prototype.geometry.call(this), A = new Float32Array(this.P.length / 3); for (const [a, b, k] of this.caK) A.fill(k, a, b); for (let k = 0; k < this.caE.length; k += 2) A[this.caE[k]] = this.caE[k + 1]; geo.setAttribute('aCa', new THREE.BufferAttribute(A, 1)); return geo; }; }
  }
  // o.cover: the verge's cover by aCa (below -1.5); o.scale: metres of one picture on leaves; o.rag: how ragged the edges of the crowns; o.gain: the leaves' contrast; o.kinds: the houses' faces by aCa; o.rim: the leaves' rims by aCa (both: below 0)
  function closeUp(m, o) {
    if (!m || m.userData.caUp) return; m.userData.caUp = true; m.userData.wet = true;
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey() + '|ca' + JSON.stringify(o), D = { value: leafTex() }, aca = o.kinds || o.rim;
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); sh.uniforms.caT = D;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCaP;\nvarying vec4 vCaN;' + (aca ? '\nattribute float aCa;\nvarying float vCaK;' : ''))
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 caW = vec4( transformed, 1.0 );\nvec3 caN = objectNormal;\n#ifdef USE_INSTANCING\ncaW = instanceMatrix * caW;\ncaN = mat3( instanceMatrix ) * caN;\n#endif\n' +
          'vCaP = ( modelMatrix * caW ).xyz;\nvCaN = vec4( normalize( mat3( modelMatrix ) * caN ), dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) ) );' + (aca ? '\nvCaK = aCa;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D caT;\nvarying vec3 vCaP;\nvarying vec4 vCaN;' + (aca ? '\nvarying float vCaK;' : '') + '\nfloat caGloss = 0.0;')
        .replace('#include <color_fragment>', `#include <color_fragment>
  {   // (one read of the picture for a pixel, outside the branches: where it is read is chosen first)
    float caWet = clamp( ( 1.0 - diffuse.r ) / 0.36, 0.0, 1.0 ), caUp = clamp( vCaN.y, 0.0, 1.0 );
    vec3 caC = diffuseColor.rgb / max( diffuse, vec3( 0.2 ) ), caA = abs( vCaN.xyz );
    vec3 caS = abs( cross( dFdx( vCaP ), dFdy( vCaP ) ) );   // (round 8: the leaves' picture laid by the face itself, not its soft normal: no streaks down the steep faces)
    vec2 caQ = caA.y > max( caA.x, caA.z ) * 0.8 ? vCaP.xz : caA.x > caA.z ? vCaP.zy : vCaP.xy;
    float caG = ${o.crown ? 'vCaK > 0.5 ? 0.0 : smoothstep( 0.02, 0.07, 1.0 - max( caC.r, caC.b ) / max( caC.g, 0.01 ) )' : aca ? 'max( smoothstep( 0.0, 0.05, caC.g - max( caC.r, caC.b ) * 1.02 ), smoothstep( 0.1, 0.16, 1.0 - max( caC.r, caC.b ) / max( caC.g, 0.01 ) ) )' : 'smoothstep( 0.0, 0.05, caC.g - max( caC.r, caC.b ) * 1.02 )'};
${o.crown ? '    if ( vCaK > 0.5 ) caC = mix( caC, vec3( 1.04, 1.0, 0.9 ) * caC.g, 0.75 ) * 0.86;   // (bark: the crown\'s own tint is not on it)\n' : ''}    vec2 caO = caG > 0.5 ? ( caS.y > max( caS.x, caS.z ) * 0.8 ? vCaP.xz : caS.x > caS.z ? vCaP.zy : vCaP.xy ) * ${(1 / o.scale).toFixed(4)} : caUp > 0.35 ? caQ * 0.45 : vec2( ( vCaP.x + vCaP.z ) * 0.7, vCaP.y * 0.28 );
${o.kinds ? `    float caH = caA.x > caA.z ? vCaP.z : vCaP.x, caU = 0.0, caV = 0.0;
    if ( vCaK > 0.5 ) {
      vec2 caE = normalize( vec2( vCaN.z, - vCaN.x ) + 1e-4 ); caU = dot( vCaP.xz, caE ); caV = dot( vCaP.xz, vec2( caE.y, - caE.x ) );
      caO = vCaK < 1.5 ? vec2( caU * 0.42, caV * 0.07 ) : vCaK < 2.5 ? vec2( vCaP.y * 0.5, caH * 0.12 ) : caQ * 0.4;
    }
    float caFu = fwidth( caU / 0.24 ), caFy = fwidth( vCaP.y );
` : ''}${o.cover ? `    float caE0 = - vCaK, caCl = 0.0;
    if ( vCaK < - 1.5 ) {   // (P18) the cover: the picture bent a little so that its repeats do not stand in rows, and clumps with darker gaps between them
      vec2 p = vCaP.xz; caE0 -= 2.0; caG = 1.0;
      caO = p * 0.7 + 0.08 * vec2( sin( p.y * 1.33 + 1.6 * sin( p.x * 0.47 ) ), sin( p.x * 1.17 + 1.8 * sin( p.y * 0.53 ) ) );
      caCl = sin( p.x * 2.9 + 2.1 * sin( p.y * 1.7 ) ) * sin( p.y * 3.3 + 2.1 * sin( p.x * 1.9 ) ) * ( 1.0 - 0.7 * smoothstep( 0.2, 0.9, length( fwidth( p ) ) ) );
    }
` : ''}    vec4 caX = texture2D( caT, caO${o.crown || o.kinds ? ', -0.7' : ''} );
${o.kinds ? `    if ( vCaK > 0.5 ) {
      if ( vCaK < 1.5 ) {   // corrugated tin: the ribs down the slope, the sheets' laps, rust running down from them
        float caF = 1.0 - smoothstep( 0.25, 0.8, caFu ), caR = sin( caU * 26.18 );
        float caL = smoothstep( 0.06, 0.0, abs( fract( caU / 0.96 ) - 0.5 ) ) + 0.8 * smoothstep( 0.03, 0.0, abs( fract( caV / 2.1 ) - 0.5 ) );
        float caRu = smoothstep( 1.02 - ( vCaK - 1.0 ) * 1.35, 1.2 - ( vCaK - 1.0 ) * 1.1, 0.06 + 0.72 * caX.a + 0.36 * caX.b + 0.12 * caL );
        caC = mix( caC, vec3( 0.42, 0.2, 0.1 ) * ( 0.7 + 0.6 * caX.g ), caRu * 0.72 );
        caC *= ( 1.0 + 0.3 * caR * caF ) * ( 1.0 - 0.35 * min( caL, 1.0 ) * ( 0.3 + 0.7 * caF ) ); caGloss = caWet * 0.75 * ( 0.75 + 0.25 * caR * caF );
      } else if ( vCaK < 2.5 ) {   // painted boards: the shadow under each, the paint worn to the grey wood
        float caB = fract( vCaP.y / 0.2 ), caF = 1.0 - smoothstep( 0.06, 0.18, caFy );
        caC = mix( caC, vec3( 0.5, 0.47, 0.42 ), smoothstep( 0.68, 0.9, 0.5 * caX.b + 0.55 * caX.a ) * 0.6 );
        caC *= 1.0 - caF * 0.42 * smoothstep( 0.72, 1.0, caB ) + caF * 0.1 * smoothstep( 0.2, 0.0, caB );
        caC *= 0.8 + 0.4 * caX.a - 0.1 * caWet;
      } else if ( vCaK < 3.5 ) {   // concrete and block: the joints, damp and moss
        vec2 caB = vec2( caH / 0.42, vCaP.y / 0.21 ); caB.x += 0.5 * floor( mod( caB.y, 2.0 ) );
        float caF = 1.0 - smoothstep( 0.063, 0.19, caFy ); vec2 caJ = abs( fract( caB ) - 0.5 );
        caC *= ( 1.0 - 0.3 * caF * ( 1.0 - caUp ) * max( smoothstep( 0.44, 0.5, caJ.x ), smoothstep( 0.4, 0.5, caJ.y ) ) ) * ( 0.75 + 0.5 * caX.g );
        caC = mix( caC, vec3( 0.24, 0.27, 0.17 ), smoothstep( 0.55, 0.85, caX.a ) * 0.6 ); caC *= 1.0 - 0.22 * caWet;
      } else caC *= 1.0 - 0.45 * ( 1.0 - smoothstep( 0.04, 0.105, caFy ) ) * smoothstep( 0.45, 1.0, fract( vCaP.y / 0.11 ) );
    } else
` : ''}    if ( caG > 0.5 ) {   // leaves
      if ( caX.r < ${o.rag.toFixed(3)} * ( 1.0 - smoothstep( 0.08, 0.6, abs( vCaN.w ) ) ) ) discard;
${aca ? `      if ( caX.r * 0.6 + caX.a * 0.4 < 0.78 * smoothstep( 0.3, 1.0, ${o.cover ? 'caE0' : '- vCaK'} ) ) discard;   // (round 8: the rim leaf by leaf)
` : ''}      float caK = ( caX.r - 0.5 ) * ${o.gain.toFixed(2)} + ( caX.a - 0.5 ) * ${(o.gain * 0.35).toFixed(2)}, caM = clamp( caK, -1.0, 1.0 );
      vec3 caD = caC * max( 0.2, 1.0 + caK ) * ( caM > 0.0 ? vec3( 1.0 + 0.1 * caM, 1.0 + 0.04 * caM, 1.0 - 0.1 * caM ) : vec3( 1.0 + 0.2 * caM, 1.0 + 0.04 * caM, 1.0 - 0.08 * caM ) );
      caC = mix( caC, caD * ( 1.0 - 0.16 * caWet ), caG );${o.cover ? ' if ( vCaK < - 1.5 ) caC *= ( 0.9 + 0.2 * caCl ) * ( 0.7 + 0.66 * caX.r ) * ( 1.0 - 0.45 * smoothstep( 0.1, 0.75, 0.8 * ( 0.5 - caX.r ) - caCl ) );' : ''} caGloss = caWet * caG * smoothstep( 0.45, 0.95, caX.r ) * ( 0.25 + 0.6 * caUp );
    } else {   // rock, earth, bark
      caC *= ( 1.0 + ( ( caUp > 0.35 ? caX.g : caX.b ) - 0.5 ) * 1.1 + ( caX.a - 0.5 ) * 0.4 ) * ( 1.0 - 0.28 * caWet ); caGloss = caWet * 0.4 * caUp;
    }
    diffuseColor.rgb = caC;
  }`)
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\nfloat caZ = 1.0 - min( abs( vCaN.w ), 1.0 );\ngl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, clamp( caGloss * ( 0.16 + 0.5 * caZ * caZ * caZ ), 0.0, 0.6 ) );\n#endif\n#include <fog_fragment>');
    };
    m.customProgramCacheKey = () => key; m.extensions = { derivatives: true }; m.needsUpdate = true;
  }

  LOOK.extra = ({ scen, root, out, excluded, onSide, verge, addM, tMat, excl, crSoft }) => {
    copingOff(root);
    for (let k = out.props.length - 1; k >= 0; k--) { const p = out.props[k], m = p.i * T.ds - T.startS, sd = (p.x - T.px[p.i]) * T.nx[p.i] + (p.z - T.pz[p.i]) * T.nz[p.i] > 0 ? 1 : -1;
      if (p.kind === 'post' && NO_POST.some(([a, b, s]) => s === sd && m > a && m < b)) { out.props.splice(k, 1); out.propStats.posts--; } }
    closeUp(out.matV, { scale: 2.2, rag: 0, gain: 1.5, kinds: 1 });
    closeUp(tMat, { scale: 3.2, rag: 0, gain: 1.6 });   // (round 7: the bare slopes past the barrier: the low growth on them, as on the patches lying on them)
    root.traverse(o => { if (o.isInstancedMesh && o.material.customProgramCacheKey() === 'ouCut') closeUp(o.material, { scale: 2.2, rag: 0.55, gain: 1.7, rim: 1, crown: 1 }); });
    const RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z);
    for (const b of own) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v];
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const [x, z] = at(u, v), y = G(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const kTin = K_TIN + 0.4 * hh(Math.round(b.x * 10), Math.round(b.z * 10)); let n0 = g.P.length / 3;   // (the kinds of the faces from here on: mark)
      const det = vrDist(b.x, b.z) < 260, piers = hi - lo > 0.7, y0 = hi + (piers ? 0.6 : 0.3);
      // the foot: on a slope the concrete piers and the floor's slab over them, on the level a low plinth
      if (piers) { st.piers++;
        const us = b.L > 7 ? [-b.L / 2 + 0.25, 0, b.L / 2 - 0.25] : [-b.L / 2 + 0.25, b.L / 2 - 0.25];
        for (const u of us) for (const v of [-b.W / 2 + 0.25, b.W / 2 - 0.25]) { const [x, z] = at(u, v), yg = G(x, z); box(g, x, yg - 0.3, z, 0.4, y0 - yg + 0.1, 0.4, b.ang, CONC, null, true); }
        box(g, b.x, y0 - 0.25, b.z, b.L, 0.25, b.W, b.ang, CONC);
      } else box(g, b.x, lo - 0.4, b.z, b.L, y0 - lo + 0.4, b.W, b.ang, CONC, null, true);
      n0 = mark(g, n0, K_BLOCK);
      const wi = Math.floor(RL() * WALLS.length), wall = vary(WALLS[wi], RL, 0.05), shut = SHUT[(wi + 1 + Math.floor(RL() * (SHUT.length - 1))) % SHUT.length], tin = vary(TIN[Math.floor(RL() * TIN.length)], RL, 0.06);
      if (b.kind === 1) {   // a shed or a stall: walls of tin sheet, a lean-to roof
        const H = 2.3; box(g, b.x, y0, b.z, b.L, H, b.W, b.ang, vary([0.6, 0.6, 0.58], RL, 0.08), null, true);
        const A = at(-b.L / 2 - 0.3, -b.W / 2 - 0.4), B = at(b.L / 2 + 0.3, -b.W / 2 - 0.4), C = at(b.L / 2 + 0.3, b.W / 2 + 0.4), D = at(-b.L / 2 - 0.3, b.W / 2 + 0.4);
        g.quadO([A[0], y0 + H + 0.45, A[1]], [B[0], y0 + H + 0.45, B[1]], [C[0], y0 + H, C[1]], [D[0], y0 + H, D[1]], tin, [b.x, y0, b.z]);
        mark(g, n0, kTin); st.houses++; continue;
      }
      // the side towards the road (the veranda's): the long side facing it
      const n = vrNear(b.x, b.z), vs = n.i >= 0 && (-s * (T.px[n.i] - b.x) + c * (T.pz[n.i] - b.z)) < 0 ? -1 : 1;
      const big = b.kind === 2 && b.L * b.W > 55, dv = b.W >= 5.5 ? Math.min(2.2, b.W * 0.3) : 0, Wc = b.W - dv, [ex, ez] = at(0, -vs * dv / 2);
      let yT = y0;
      if (big) { box(g, ex, y0, ez, b.L, 2.8, Wc, b.ang, vary(BLOCK, RL, 0.04), null, true); n0 = mark(g, n0, K_BLOCK); yT += 2.8; }   // (a big house's block ground floor)
      box(g, ex, yT, ez, b.L, 2.7, Wc, b.ang, wall, null, true);
      const yTop = yT + 2.7; n0 = mark(g, n0, K_WOOD);
      if (dv > 0) { st.verandas++;   // the veranda: its floor (upstairs over the block floor), the posts to the roof, the white railing
        const ve = vs * (b.W / 2 - 0.1), [vx, vz] = at(0, vs * (b.W / 2 - dv / 2));
        if (big) box(g, vx, yT - 0.2, vz, b.L, 0.2, dv, b.ang, CONC);
        const np = Math.max(2, Math.round(b.L / 2.6) + 1);
        for (let k = 0; k < np; k++) { const [x, z] = at(-b.L / 2 + 0.15 + k * (b.L - 0.3) / (np - 1), ve); box(g, x, y0, z, 0.16, yTop - y0, 0.16, b.ang, TRIM, null, true); }
        if (det) { const [x, z] = at(0, ve); box(g, x, yT + 0.05, z, b.L - 0.3, 0.85, 0.06, b.ang, TRIM, null, true); }
      }
      n0 = g.P.length / 3;
      if (det) {   // the windows' louvred shutters (and the door onto the veranda): on the long sides and on the ends of the bigger houses
        const nw = Math.max(1, Math.floor(b.L / 3.2));
        for (const yy of big ? [y0 + 0.9, yT + 0.8] : [y0 + 0.8]) {
          for (const v of [-vs * (b.W / 2 + 0.03), vs * (b.W / 2 - dv + 0.03)]) for (let k = 0; k < nw; k++) {
            const u = (k + 0.5) / nw * b.L - b.L / 2, door = v * vs > 0 && k === Math.floor(nw / 2) && yy === (big ? yT + 0.8 : y0 + 0.8), [x, z] = at(u, v);
            box(g, x, door ? yy - 0.75 : yy, z, door ? 1.0 : 0.95, door ? 2.05 : 1.2, 0.06, b.ang, door ? DOOR : shut, null, true); }
          if (b.W > 5) for (const su of [-1, 1]) { const [x, z] = at(su * (b.L / 2 + 0.03), -vs * dv / 2); box(g, x, yy, z, 0.06, 1.2, 0.95, b.ang, shut, null, true); }
        }
        n0 = mark(g, n0, K_LOUV);
      }
      tinRoof(g, b.x, yTop, b.z, b.L + 0.8, b.W + 0.8, Math.min(Math.min(b.L, b.W), 10) * 0.3, b.ang, tin, RL, det); mark(g, n0, kTin);
      st.houses++;
    }
    // the fishing boats on the beach of the bay: on the sand above the water (0.3-1.6 m above the sea), their bows up the beach
    { const RB = rng(LOOK.seed + 73), base = PP.D.base, HULL = [[0.92, 0.92, 0.88], [0.18, 0.46, 0.7], [0.86, 0.72, 0.16], [0.72, 0.2, 0.16], [0.24, 0.58, 0.46]];
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of BEACH) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const placed = [];
      for (let k = 0; k < 400 && placed.length < 7; k++) {
        const x = x0 + RB() * (x1 - x0), z = z0 + RB() * (z1 - z0), r1 = RB(), r2 = RB(), r3 = RB();
        if (!inPoly(BEACH, x, z)) continue;
        const a = G(x, z) + base; if (a < 0.3 || a > 1.6) continue;
        if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 5)) continue;
        const gx = G(x + 1, z) - G(x - 1, z), gz = G(x, z + 1) - G(x, z - 1), rot = Math.atan2(gz, gx) + (r1 - 0.5) * 0.6;   // (up the beach)
        const col = HULL[Math.floor(r2 * HULL.length)], band = HULL[(Math.floor(r2 * HULL.length) + 1 + Math.floor(r3 * 3)) % HULL.length];
        boat(scen.get(x, z), x, G(x, z) - 0.05, z, rot, col, band); placed.push([x, z]); st.boats++;
      }
    }
    st.lanes = lanes(scen); pier(scen);
    FARS = []; const inC = (e, x, z) => (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r, GT = crSoft ? [...crSoft] : [], GN = GT.map(e => excl.filter(o => !crSoft.has(o) && Math.hypot(o.x - e.x, o.z - e.z) < o.r + e.r));
    roadside(scen, excluded || (() => false), onSide, verge, addM, (x, z) => { let k = false; for (let i = 0; i < GT.length; i++) if (inC(GT[i], x, z)) { if (GN[i].some(o => inC(o, x, z))) return false; k = true; } return k; });
    { const L = FARS, prev = out.dyn.afterCam;
      out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const p = cam.position; for (const [m, b, d] of L) m.visible = b.center.distanceTo(p) - b.radius < d; }; }
    // the view over the bay at the start: the haze thinner there (2.2 x the reach, about 500 m), so the sea below shows, and back to the
    // track's own haze in the forest from ~330 m on, where the trees close the view (x, z of the camera; js/render.js, the fog)
    out.fogAt = (x, z) => { const t = Math.min(1, Math.max(0, (Math.hypot(x + 65, z + 106) - 170) / 160)); return 2.2 - 1.2 * t * t * (3 - 2 * t); };
    out.canaries = st;   // (what was planted and built: the tests)
    out.canariesHise = own.map(b => [b.x, b.z, b.L, b.W, b.ang]);   // (the houses as they stand, the moved ones too: tools/canaries-ovire.mjs)
    FARS = [];   // (the list goes with its world: a mesh left here would keep all of it, 250 MB)
  };

  World.keep('caBank', 'canaries');   // (the walls' terrain kept between its builds, as the passes' in js/world-prelaz.js)
  World.ext.canaries = (scene, tex, opts) => API.buildPrelaz(scene, tex, opts, LOOK);
})();
