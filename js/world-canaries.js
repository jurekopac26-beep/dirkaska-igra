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
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look (as it was in js/world-prelaz.js's PL_LOOK until this file): the green of the wet season's forest on the slopes, the dry
     grass by the road, the warm grey of the volcanic rock; Saint Lucia's road markings (white, the centre line dashed 3 m / 9 m), black and
     white chevrons, warning triangles, steel barriers ---- */
  const LOOK = API.PL_LOOK.canaries = {
    seed: 5600, board: 'CANARIES', sub: 'SAINT LUCIA', banner: ['CANARIES', 'ANSE LA VERDUE'], trop: 1,
    grass: [0.32, 0.5, 0.17], grassDry: [0.5, 0.52, 0.26], grassLush: [0.24, 0.47, 0.14], shrub: [0.13, 0.3, 0.1],
    rock: [0.48, 0.44, 0.4], rockWarm: [0.58, 0.44, 0.34], lichen: [0.36, 0.36, 0.3], scree: [0.6, 0.48, 0.38],
    sat: 0.58, satV: 1.3, satNear: 0.25, satL: 0.4, verge: [0.38, 0.47, 0.22, 0.3], snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.5, 0.47, 0.44], [0.56, 0.52, 0.48], [0.42, 0.4, 0.38], [0.6, 0.48, 0.38], [0.46, 0.44, 0.41], [0.53, 0.5, 0.46]],
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,
    chev: ['#1c1c1c', '#f4f4f0'], warn: 'tri', rail: 'steel', shoulder: [0.36, 0.36, 0.34],
    fans: [[0.98, 0.84, 0.12], [0.12, 0.3, 0.7], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.2, 0.55, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.4, 0.75, 0.85]],
    cars: [[0.92, 0.92, 0.9], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.86, 0.78, 0.52], [0.55, 0.57, 0.6], [0.2, 0.42, 0.3]],
    roofs: [[0.62, 0.22, 0.16], [0.5, 0.52, 0.54], [0.2, 0.38, 0.5], [0.3, 0.46, 0.28]],
    sheep: 0, portal: 0,
    far: { lo: [0.15, 0.3, 0.12], hi: [0.36, 0.42, 0.28], dw: [0.11, 0.24, 0.09], snow: 9000 }
  };

  /* ---- the beach of the bay at Canaries (OpenStreetMap natural=beach; game metres: x east, z south from the start line) ---- */
  /* CN_DATA (tools/canaries/build.py from OpenStreetMap, ODbL 1.0, read 15. 12. 2026; not by hand) */
  const CN = {"streets":[[4.0,0,-301.1,79.5,-251.4,48.4,-230.6,34.9,-204.2,17.5,-190.2,8.1],[4.0,0,-285.7,98.8,-258.1,81.5,-238.7,68.1,-215.3,52.9,-174.9,27.3,-190.2,8.1,-195.2,0.6,-199.9,-6.8,-227.6,11.5,-231.5,14.0,-261.8,33.1,-311.7,64.6],[4.0,0,-238.7,68.1,-251.4,48.4,-251.9,47.6,-261.8,33.1],[3.2,0,-233.9,423.8,-248.2,411.1,-282.9,387.9],[1.8,1,-212.5,-29.8,-225.1,-46.0,-247.5,-75.1],[4.0,0,-206.1,278.1,-201.1,290.3,-193.9,303.7,-160.6,348.1,-147.5,367.4,-131.6,379.4,-114.8,382.7,-93.3,383.1,-80.2,381.9,-62.4,374.6,-46.9,365.8,-10.5,342.8,3.4,336.3,25.3,330.0,54.4,320.7,73.0,317.4,84.2,318.4,95.2,321.8,120.3,342.2,132.9,350.1,158.4,368.1,257.9,442.5,294.4,477.3,313.7,492.0,338.4,509.9,413.6,550.3,493.0,597.8,552.2,636.0,595.9,663.4,617.1,678.1,628.4,684.7,694.0,732.5,708.8,746.6,723.4,767.1,747.3,799.1,786.9,851.5,792.0,860.7,797.5,888.7],[4.0,0,-199.9,-6.8,-205.3,-15.8,-207.6,-18.0,-211.7,-21.3,-213.0,-24.9,-212.5,-29.8],[4.0,0,-190.6,88.8,-167.2,120.7],[4.0,0,-174.9,27.3,-156.9,49.7,-153.3,54.4,-153.1,57.1,-154.4,61.1,-158.2,66.2,-167.7,74.0,-169.0,76.7,-168.9,79.9,-164.1,91.6,-162.4,100.4,-163.3,105.6,-165.3,113.2,-167.2,120.7,-145.1,153.4,-125.7,194.0,-94.1,217.8,-72.9,234.4,-31.6,259.5,-26.9,261.8,-18.0,264.7,33.0,282.6],[4.0,0,-174.9,27.3,-161.4,18.0,-150.3,8.2,-144.5,3.3,-140.1,1.1,-138.8,0.3,-138.4,-1.1,-138.6,-2.8,-139.4,-3.9,-143.3,-8.2],[4.0,0,-145.1,153.4,-178.4,174.5,-182.5,173.8,-188.9,168.4,-211.9,136.5,-231.9,110.2,-244.1,98.4,-258.1,81.5],[4.6,0,-138.2,214.4,-147.6,212.8,-163.8,212.6,-173.8,209.8,-191.2,201.9,-207.8,194.9,-215.2,189.9,-225.9,180.3,-234.2,168.0,-285.7,98.8,-301.1,79.5,-311.7,64.6],[4.0,0,-117.8,148.0,-110.9,148.5,-99.8,149.2,-87.8,149.4,-77.2,148.3,-73.4,148.7,-68.5,151.8],[4.0,0,-94.1,217.8,-90.5,213.2,-85.1,210.5,-74.8,208.2,-64.7,207.4,-54.8,205.9],[3.2,0,-82.4,-65.2,-84.6,-67.2,-83.9,-68.5,-82.1,-68.1,-79.4,-68.4,-77.5,-68.0,-73.6,-69.4,-67.5,-71.4,-65.9,-71.9,-58.6,-66.0,-54.9,-62.5,-53.1,-63.8,-51.2,-62.1,-49.7,-60.2,-48.4,-61.0,-44.0,-67.1],[4.0,0,-68.5,151.8,-64.1,167.3,-59.7,172.1,-56.2,167.7,-51.1,156.4,-49.2,149.0,-52.3,141.2,-61.2,120.2,-63.9,108.3],[4.0,0,-59.7,172.1,-37.7,184.2,-21.9,188.7,-8.6,194.3],[4.0,0,-49.5,-6.0,-39.5,19.3,-31.9,41.9,-28.4,59.8,-27.1,83.1,-23.3,100.4],[4.0,0,959.0,-585.6,915.5,-605.2,876.1,-626.3,841.3,-640.6,817.0,-651.2,789.0,-657.2,782.2,-667.0]],"beach":[-94.6,-182.3,-119.0,-119.3,-188.9,-49.8,-257.7,-1.4,-326.0,45.3,-364.9,55.6,-378.6,33.8,-365.8,35.3,-353.3,35.8,-335.1,28.4,-316.0,18.9,-291.2,1.2,-226.5,-44.9,-225.1,-46.0,-223.4,-47.3,-179.0,-83.9,-150.3,-112.7],"pier":[-226.5,-44.9,-249.2,-73.8,-247.5,-75.1,-246.1,-76.2,-223.4,-47.3,-225.1,-46.0],"greens":[[0,-244.4,45.8,-248.0,48.2,-237.6,63.8,-234.0,61.5],[1,-141.3,303.2,-140.6,298.0,-111.3,267.9,-83.0,235.6,-63.0,249.0,-46.8,260.1,-38.1,264.0,-30.0,267.2,-21.9,269.6,-15.6,271.2,-10.0,272.8,-5.3,275.9,-3.2,278.5,-2.9,283.7,-3.8,287.9,-6.0,292.6,-9.1,298.6,-16.5,305.3,-23.0,311.2,-30.4,315.6,-42.3,321.5,-53.2,326.1,-71.9,333.6,-89.8,339.5,-99.7,341.5,-108.4,341.9,-115.4,341.6,-124.1,340.0,-126.8,338.0,-130.9,334.6,-135.2,327.8,-137.8,323.0,-139.9,315.0,-141.6,307.5],[0,-260.5,33.3,-251.9,47.6,-243.8,42.6,-253.5,28.5]]};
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
  for (const st of CN.streets) { const w = st[0], f = st.slice(2);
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
  const SAND = [0.56, 0.5, 0.42], WET = [0.36, 0.33, 0.29], MOWN = [0.36, 0.52, 0.18], WORN = [0.55, 0.47, 0.33];
  // the band between the asphalt and the barrier (dd 0) and the first metre past it: not a lawn but the floor under the band's grass and bushes
  // (OSM natural=wood up to the road): shaded olive, leaf litter and patches of the island's red-brown clay (an assumption: no source
  // gives the soil's colour by the road; docs/proge/canaries-raziskava.md), in patches of a few metres
  const LITTER = [0.25, 0.35, 0.13], CLAY = [0.45, 0.33, 0.22];
  const vh = (i, j, c) => { let h = Math.imul(i | 0, 73856093) ^ Math.imul(j | 0, 19349663) ^ Math.imul(c, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, z, c) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (vh(i, j, c) * (1 - su) + vh(i + 1, j, c) * su) * (1 - sv) + (vh(i, j + 1, c) * (1 - su) + vh(i + 1, j + 1, c) * su) * sv; };
  LOOK.gcol = (x, z, A, c, dd) => {
    if (dd != null && dd < 1.5 && A > 2) { const k = (dd <= 0 ? 1 : 1 - dd / 1.5) * Math.min(1, (A - 2) / 1.5), n = vn(x / 4.5, z / 4.5, 3), e = Math.max(0, Math.min(1, (vn(x / 3, z / 3, 7) - 0.66) / 0.14));
      for (let q = 0; q < 3; q++) c[q] += ((LITTER[q] + (CLAY[q] - LITTER[q]) * e) * (0.88 + 0.24 * n) - c[q]) * k * 0.7; }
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
  // a frond or a leaf (both its faces, lit from above): from its base along a, rising, then drooping to its tip (as Ella's)
  function frond(b, cx, cy, cz, a, L, lift, droop, wd, col, tip) {
    const ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = cx + ux * L * 0.5, mz = cz + uz * L * 0.5, my = cy + lift, k = Math.hypot(0.25, 0.8);
    const i0 = b.v(cx, cy, cz, ux * 0.25 / k, 0.8 / k, uz * 0.25 / k, col), i1 = b.v(mx + px, my - wd * 0.3, mz + pz, 0, 1, 0, col), i2 = b.v(mx - px, my - wd * 0.3, mz - pz, 0, 1, 0, col);
    const i3 = b.v(cx + ux * L, cy + lift - droop, cz + uz * L, ux * 0.3, 0.95, uz * 0.3, tip), above = [mx, my + 1, mz], below = [mx, my - 1, mz];
    b.t(i0, i1, i3, below); b.t(i0, i3, i2, below); b.t(i0, i1, i3, above); b.t(i0, i3, i2, above);
  }
  function rainGeo() {   // the rainforest's canopy tree (gommier, chatanier, laurier: the pale smooth trunk bare to over half its height, two
    // limbs, a broad flat-topped crown in layers; 78 vertices: lighter than the shared broadleaf's 92)
    const b = new API.AB(), R = rng(5611), col = [0.15, 0.3, 0.11], bark = [0.72, 0.7, 0.64];
    API.aTrunk(b, 0, -0.02, 0, 0.035, 0.52, 5, bark);
    tube(b, [0, 0.42, 0], [0.2, 0.6, 0.06], 0.02, 0.012, 3, bark); tube(b, [0, 0.44, 0], [-0.17, 0.62, -0.1], 0.018, 0.011, 3, bark);
    API.aPuff(b, 0, 0.78, 0, 0.38, 0.4, col, R, 0.25, 0.5, 1.3);
    API.aPuff(b, 0.26, 0.64, 0.1, 0.26, 0.5, vary(col, R, 0.1), R, 0.3, 0.5, 1.25, -0.2);
    API.aPuff(b, -0.24, 0.66, -0.14, 0.26, 0.5, vary(col, R, 0.1), R, 0.3, 0.5, 1.25, -0.2);
    API.aPuff(b, 0.04, 0.6, -0.27, 0.24, 0.5, vary(col, R, 0.1), R, 0.3, 0.5, 1.25, -0.2);
    API.aPuff(b, -0.06, 0.58, 0.26, 0.22, 0.5, vary(col, R, 0.1), R, 0.3, 0.5, 1.25, -0.2);
    return b.geometry();
  }
  function palmGeo() {   // the coconut palm: a slim grey trunk curving away from the wind, the crown of long arching fronds (9), the nuts'
    // dark cluster under them (52 vertices)
    const b = new API.AB(), R = rng(5613), bark = [0.6, 0.55, 0.47];
    const P = [[0, -0.02, 0], [0.025, 0.34, 0], [0.07, 0.66, 0], [0.11, 0.93, 0]];
    for (let k = 0; k < 3; k++) tube(b, P[k], P[k + 1], 0.024 - k * 0.003, 0.021 - k * 0.003, 4, bark);
    API.aPuff(b, 0.11, 0.9, 0, 0.035, 0.9, [0.38, 0.34, 0.12], R, 0.3, 0.7, 1.0);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + R() * 0.4, L = 0.44 + R() * 0.1;
      frond(b, 0.11, 0.93, 0, a, L, 0.03 + R() * 0.03, 0.12 + R() * 0.06, 0.07, k % 2 ? [0.26, 0.42, 0.14] : [0.33, 0.48, 0.17], [0.52, 0.52, 0.26]); }
    return b.geometry();
  }
  function bananaGeo() {   // a banana stool: three pseudostems of a height and their broad paddle leaves, arching out, the old ones torn
    // and yellowing at the tips (46 vertices)
    const b = new API.AB(), R = rng(5617), stem = [0.42, 0.5, 0.26];
    for (const [x, z, h] of [[0, 0, 0.6], [0.12, 0.08, 0.5], [-0.1, 0.1, 0.42]]) tube(b, [x, -0.02, z], [x * 1.1, h, z * 1.1], 0.05, 0.035, 3, stem);
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + R() * 0.5, h = k < 4 ? 0.6 : 0.48;
      frond(b, 0, h, 0, a, 0.4 + R() * 0.12, 0.22, 0.32, 0.13, k % 3 ? [0.36, 0.58, 0.16] : [0.44, 0.62, 0.2], k % 2 ? [0.62, 0.58, 0.24] : [0.44, 0.56, 0.2]); }
    return b.geometry();
  }

  let PP = null, st = null, own = [], hc = null;
  const HC = 24, hKey = (i, j) => i * 100003 + j;   // (the houses' cells: a banana plot, a palm or a fruit tree near a house)
  const nearHouse = (x, z) => hc.has(hKey(Math.floor(x / HC), Math.floor(z / HC)));

  /* ---- before the terrain: out of the shared builder's buildings the houses drawn here (all of them), their cells ---- */
  LOOK.pre = ({ P, blds }) => {
    PP = P; own = blds.splice(0, blds.length); hc = new Set();
    for (const b of own) { const i0 = Math.floor(b.x / HC), j0 = Math.floor(b.z / HC); for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) hc.add(hKey(i0 + di, j0 + dj)); }
    st = { rain: 0, emergent: 0, fruit: 0, palm: 0, banana: 0, houses: 0, piers: 0, verandas: 0, boats: 0, fern: 0, heli: 0, wild: 0, croton: 0, culverts: 0, shelters: 0, grass: 0, ferns: 0, bush: 0 };
  };
  LOOK.treeGeo = () => [rainGeo(), palmGeo(), bananaGeo()];   // (the kinds own, own + 1, own + 2 of LOOK.tree)

  /* ---- the trees: every one of the shared builder's tall trees one of these (its kind left empty: no draw calls of its own), by the height
     above the sea (alt) and the houses near: the palms on the low slopes above the bay (below ~16-26 m), by the houses the banana plots, the
     palms and the fruit trees (breadfruit, mango: the rain tree's shape, lower and rounder); elsewhere the rainforest, its canopy 8-22 m and a
     tree in a dozen an emergent (to ~28 m; the canopy height map's tallest 27 m). Of the shrubs, on the shore a young palm. No random draws of its own: the shared draws (r2-r4) and the world's noise ---- */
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
        st.fruit++; const h = 6 + r4 * 6; return [own, h, h * (1.0 + r2 * 0.25), [0.86 + r2 * 0.2, 0.96 + r4 * 0.12, 0.86 + r3 * 0.1]]; }
      if (r2 > 0.92) { st.emergent++; const h = 22 + r4 * 6; return [own, h, h * (0.78 + (r2 - 0.92) * 2), [0.96 + r4 * 0.1, 0.98 + r3 * 0.08, 0.92]]; }
      st.rain++; const h = 8 + r4 * 14, sh = PP.n2(x * 0.05 - 7, z * 0.05 + 11);   // (the canopy's patches: some greener, some greyer)
      return [own, h, h * (0.72 + r2 * 0.24), [0.86 + sh * 0.2 + r3 * 0.06, 0.9 + r4 * 0.16, 0.84 + (1 - sh) * 0.18]];
    }
    if (sp === 1 && alt < 12 && r4 < 0.2) return palm(4 + r2 * 8);   // (a young palm on the shore; by the houses the tall trees' plots only: each own kind in a chunk a draw call and its shadow's)
    return [sp, hgt, wid, col];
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
    const sheet = (cc, k) => { const rs = R() < 0.1, f = k % 2 ? 0.94 : 1.02, b = rs ? [0, 1, 2].map(q => cc[q] * 0.5 + RUST[q] * 0.5) : cc; return [b[0] * f, b[1] * f, b[2] * f]; };
    const far = [col[0] * 0.9, col[1] * 0.9, col[2] * 0.9];
    if (!det) { const b0 = P(-L / 2, 0, -D / 2), b1 = P(L / 2, 0, -D / 2), b2 = P(L / 2, 0, D / 2), b3 = P(-L / 2, 0, D / 2), r0 = P(-r, h, 0), r1 = P(r, h, 0);
      g.quadO(b0, b1, r1, r0, col, inn); g.quadO(b2, b3, r0, r1, far, inn); g.triO(b1, b2, r1, far, inn); g.triO(b3, b0, r0, col, inn); return; }
    for (const [sd, cc] of [[-1, col], [1, far]]) { const n = Math.max(3, Math.round(L / 0.9));
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n;
        g.quadO(P(-L / 2 + t0 * L, 0, sd * D / 2), P(-L / 2 + t1 * L, 0, sd * D / 2), P(-r + t1 * 2 * r, h, 0), P(-r + t0 * 2 * r, h, 0), sheet(cc, k), inn); } }
    for (const [su, cc] of [[-1, col], [1, far]]) { const m = Math.max(2, Math.round(D / 0.9)), tip = P(su * r, h, 0);
      for (let k = 0; k < m; k++) g.triO(P(su * L / 2, 0, -D / 2 + k / m * D), P(su * L / 2, 0, -D / 2 + (k + 1) / m * D), tip, sheet(cc, k), inn); }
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
     concrete parapets); a bus shelter at the village and one at the hamlet (an assumption: the island's minibuses stop along the highway,
     OpenStreetMap maps no stops here). Only into the scenery chunks the world already fills (no new draw call), but the two shelters and
     the culverts ---- */
  const hh = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const FERN = [0.2, 0.38, 0.12], FERN2 = [0.27, 0.44, 0.15], TRUNKF = [0.22, 0.18, 0.14], HELI = [0.2, 0.4, 0.13], BRACT = [0.84, 0.16, 0.1], BRACTY = [0.92, 0.74, 0.16];
  const WILD = [0.3, 0.5, 0.15], WILDS = [0.4, 0.46, 0.24], CROTON = [[0.6, 0.24, 0.12], [0.68, 0.56, 0.14], [0.28, 0.4, 0.12], [0.52, 0.16, 0.18]], HIB = [0.14, 0.3, 0.1];
  const CONC2 = [0.66, 0.64, 0.6], SHELTER = [[0.86, 0.82, 0.62], [0.6, 0.78, 0.82], [0.9, 0.74, 0.6]];
  function leaf(g, A, B, C, D, col) { const m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2]; g.quadO(A, B, C, D, col, [m[0], m[1] - 1, m[2]]); g.quadO(A, B, C, D, col, [m[0], m[1] + 1, m[2]]); }
  // a crown of n fronds from (x, y, z): each out L, its middle up by lift, its tip down by drop, wd wide
  function crown(g, x, y, z, n, L, lift, drop, wd, c1, c2, a0) {
    for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = x + ux * L * 0.5, mz = z + uz * L * 0.5;
      leaf(g, [x, y, z], [mx + px, y + lift, mz + pz], [x + ux * L, y + lift - drop, z + uz * L], [mx - px, y + lift, mz - pz], k % 2 ? c1 : c2); }
  }
  function treeFern(g, x, y, z, h, q) { box(g, x, y - 0.2, z, 0.2, h + 0.2, 0.2, q * 3, TRUNKF); crown(g, x, y + h, z, 7, 1.7 + 0.7 * q, 0.35, 0.75, 0.32, FERN, FERN2, q * 9); st.fern++; }
  function wildBanana(g, x, y, z, h, q) { box(g, x, y - 0.2, z, 0.24, h + 0.2, 0.24, q * 3, WILDS); crown(g, x, y + h, z, 6, 1.9, 0.6, 0.9, 0.42, WILD, vary(WILD, rng(q * 1e4 | 0), 0.08), q * 7); st.wild++; }
  function heliconia(g, x, y, z, q) {   // a clump of upright paddle leaves, two hanging red bracts tipped yellow
    for (let k = 0; k < 5; k++) { const a = q * 11 + k * 1.26, ux = Math.cos(a), uz = Math.sin(a), px = -uz * 0.24, pz = ux * 0.24, hb = 0.7 + 0.25 * k % 0.6, r0 = 0.1, r1 = 0.75;
      leaf(g, [x + ux * r0, y + hb, z + uz * r0], [x + ux * 0.45 + px, y + hb + 0.6, z + uz * 0.45 + pz], [x + ux * r1, y + hb + 1.3, z + uz * r1], [x + ux * 0.45 - px, y + hb + 0.6, z + uz * 0.45 - pz], k % 2 ? HELI : FERN2); }
    for (let k = 0; k < 2; k++) { const a = q * 5 + k * 3.1, bx = x + Math.cos(a) * 0.3, bz = z + Math.sin(a) * 0.3, px = -Math.sin(a) * 0.12, pz = Math.cos(a) * 0.12;
      leaf(g, [bx - px, y + 1.75, bz - pz], [bx + px, y + 1.75, bz + pz], [bx + px * 0.4, y + 1.2, bz + pz * 0.4], [bx - px * 0.4, y + 1.2, bz - pz * 0.4], BRACT);
      leaf(g, [bx - px * 0.4, y + 1.2, bz - pz * 0.4], [bx + px * 0.4, y + 1.2, bz + pz * 0.4], [bx, y + 1.0, bz], [bx, y + 1.0, bz], BRACTY); }
    st.heli++;
  }
  function shrub(g, x, y, z, q) {   // a garden's croton (its leaves red, yellow and green) or a hibiscus with its red flowers: two rosettes of leaves
    const hib = q < 0.4, col = hib ? HIB : CROTON[Math.floor(q * 97) % CROTON.length], col2 = hib ? FERN2 : vary(col, rng(q * 1e4 | 0), 0.14), w = 0.75 + q * 0.4;
    crown(g, x, y + 0.05, z, 7, w, 0.45, -0.35, 0.26, col, col2, q * 9);
    crown(g, x, y + 0.35, z, 5, w * 0.75, 0.45, -0.3, 0.22, col2, col, q * 9 + 0.6);
    if (hib) for (let k = 0; k < 4; k++) { const a = q * 13 + k * 1.6; box(g, x + Math.cos(a) * w * 0.6, y + 0.65 + 0.12 * (k % 2), z + Math.sin(a) * w * 0.6, 0.18, 0.12, 0.18, a, BRACT); }
    st.croton++;
  }
  const GRASS = [0.36, 0.5, 0.16], GRASS2 = [0.5, 0.54, 0.22], SWORD = [0.18, 0.36, 0.1], BUSH = [0.15, 0.3, 0.08], BUSH2 = [0.22, 0.4, 0.11];
  // the band's low plants: their leaves one-sided (the face up; the chase camera looks down on them), half the vertices of leaf()
  function leaf1(g, A, B, C, D, col) { g.quadO(A, B, C, D, col, [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2 - 1, (A[2] + C[2]) / 2]); }
  function crown1(g, x, y, z, n, L, lift, drop, wd, c1, c2, a0) {
    for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = x + ux * L * 0.5, mz = z + uz * L * 0.5;
      leaf1(g, [x, y, z], [mx + px, y + lift, mz + pz], [x + ux * L, y + lift - drop, z + uz * L], [mx - px, y + lift, mz - pz], k % 2 ? c1 : c2); }
  }
  function tallGrass(g, x, y, z, h, q) {   // a tussock of guinea grass (the verges' tall grass, 1-2.5 m): five broad arching blades
    for (let k = 0; k < 5; k++) { const a = q * 7 + k * 1.26, ux = Math.cos(a), uz = Math.sin(a), px = -uz * 0.16, pz = ux * 0.16, r = (0.35 + 0.2 * (k % 3)) * h;
      leaf1(g, [x - px, y, z - pz], [x + ux * r * 0.4 + px * 1.5, y + h * 0.72, z + uz * r * 0.4 + pz * 1.5], [x + ux * r, y + h * (0.8 + 0.2 * (k % 2)), z + uz * r], [x + ux * r * 0.4 - px * 1.5, y + h * 0.72, z + uz * r * 0.4 - pz * 1.5], k % 2 ? GRASS : GRASS2); }
    st.grass++;
  }
  function fernClump(g, x, y, z, q) { crown1(g, x, y + 0.05, z, 6, 1.1 + 0.4 * (q % 1), 0.5, 0.3, 0.24, SWORD, FERN2, q * 9); st.ferns++; }   // (a clump of sword fern on the bank)
  function bushMound(g, x, y, z, sz, q) {   // the bush at the forest's edge (its shrubs and vines): a low mound of broad dark leaves
    const c2 = vary(BUSH2, rng(q * 1e4 | 0), 0.06);
    crown1(g, x, y + 0.1, z, 6, 1.3 * sz, 0.75 * sz, 0.15 * sz, 0.55 * sz, BUSH, c2, q * 9);
    crown1(g, x, y + 0.75 * sz, z, 4, 0.9 * sz, 0.55 * sz, 0.45 * sz, 0.5 * sz, c2, BUSH, q * 9 + 0.6);
    st.bush++;
  }
  function roadside(scen, excluded, onSide) {
    if (!onSide || !T || !T.idx) return;
    const G = (x, z) => caGround(x, z), base = PP.D.base;
    const chunk = (x, z) => { const g = scen.map.get(Math.floor(x / scen.size) + ',' + Math.floor(z / scen.size)); return g && !g.empty ? g : null; };
    const inHouse = (x, z, r) => own.some(b => Math.abs(b.x - x) < b.L / 2 + b.W / 2 + r && Math.abs(b.z - z) < b.L / 2 + b.W / 2 + r && Math.hypot(b.x - x, b.z - z) < Math.max(b.L, b.W) / 2 + r);
    const slope = (x, z) => Math.hypot(G(x + 1, z) - G(x - 1, z), G(x, z + 1) - G(x, z - 1)) / 2;
    const village = (s) => s < 330 || (s > 2560 && s < 2860);
    const s0 = T.startS || 0, sF = T.finishS || T.len;
    for (let s = s0 + 25; s < sF - 25; s += 2.9) for (const side of [-1, 1]) {
      const q = hh(Math.round(s * 10), side + 31), q2 = hh(Math.round(s * 7), side + 43), o = 1.6 + q * q * 12.5, [x, z] = onSide(s, side, o);
      if (excluded(x, z)) continue;
      const g = chunk(x, z); if (!g) continue;
      const y = G(x, z); if (y + base < 2.5 || slope(x, z) > 1.1 || inHouse(x, z, 1.2)) continue;
      if (village(s) || nearHouse(x, z)) { if (q2 < 0.34) shrub(g, x, y, z, q); else if (q2 < 0.42 && o > 3) wildBanana(g, x, y, z, 2.2 + q, q); continue; }
      const hi = y + base > 70;
      if (q2 < (hi ? 0.2 : 0.1)) treeFern(g, x, y, z, 2 + 3 * q, q);
      else if (q2 < (hi ? 0.36 : 0.3)) heliconia(g, x, y, z, q);
      else if (q2 < 0.44 && o > 2.5) wildBanana(g, x, y, z, 2.2 + 1.2 * q, q);
    }
    // the band between the asphalt and the barrier (on the outside of the bends up to ~11 m wide): OpenStreetMap's wood (natural=wood)
    // reaches the road almost all the way, so no mown lawn here but the roadside's tall grass and ferns, a narrow strip by the edge left short
    // (its ditch); thicker towards the forest. Outside the village and the hamlet, off the lanes and the green
    for (let s = s0 + 25; s < sF - 25; s += 2.1) for (const side of [-1, 1]) {
      if (village(s)) continue;
      const i = T.idx(s), ed = T.wa ? T.wa[i] : T.w, band = (side > 0 ? T.br[i] : T.bl[i]) - ed; if (band < 1.6) continue;
      for (let k = 0; k < 3; k++) {
        const f = hh(Math.round(s * 10) + k * 7919, side + 57), q2 = hh(Math.round(s * 13) + k * 104729, side + 61);   // (f: across the band, 0 by the ditch, 1 at the barrier)
        if (q2 > 0.12 + 0.38 * f) continue;
        const d = ed + 1.2 + f * (band - 0.6), along = (hh(Math.round(s * 17) + k, side + 67) - 0.5) * 1.6;
        const x = T.px[i] + T.nx[i] * side * d + T.tx[i] * along, z = T.pz[i] + T.nz[i] * side * d + T.tz[i] * along;
        if (excluded(x, z) || inHouse(x, z, 4) || onLane(x, z, 1.5) || inPoly(PIER, x, z) || GREENS.some(gr => inPoly(gr.R, x, z))) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = G(x, z); if (y + base < 2.5 || slope(x, z) > 1.3) continue;
        const q = hh(Math.round(s * 3) + k, side + 71), yard = nearHouse(x, z);   // (by the houses: the grass alone, lower)
        if (yard) { if (q2 < 0.1 + 0.2 * f) tallGrass(g, x, y, z, 0.8 + 0.6 * q, q2 * 7 + q); }
        else if (d - ed > 2.6 && q2 < 0.1 + 0.4 * f) bushMound(g, x, y, z, 0.8 + 0.7 * f * q + 0.3 * f, q2 * 7 + q);
        else if (q2 < 0.06 + 0.12 * f) fernClump(g, x, y, z, q2 * 9 + q);
        else tallGrass(g, x, y, z, 0.9 + 1.1 * f * q + 0.2 * q, q2 * 7 + q);
      }
    }
    // the culverts: where a stream of OpenStreetMap's (def.streams) passes under the road, a concrete parapet each side behind the edge
    const done = [];
    for (const sm of T.def.streams || []) { const p = sm.p || [];
      for (let j = 0; j + 3 < p.length; j += 2) { const ax = p[j], az = p[j + 1], bx = p[j + 2], bz = p[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2));
        for (let m = 0; m <= n; m++) { const x = ax + (bx - ax) * m / n, z = az + (bz - az) * m / n, r = vrNear(x, z); if (r.i < 0 || r.d > 4) continue;
          const sc = r.i * T.ds; if (sc < s0 + 40 || sc > sF - 20 || done.some(d => Math.abs(d - sc) < 40)) continue; done.push(sc);
          const i = T.idx(sc), hd = T.hd[i];
          for (const side of [-1, 1]) { const [cx, cz] = onSide(sc, side, 1.15), cy = G(cx, cz); box(scen.get(cx, cz), cx, cy - 0.3, cz, 7, 1.05, 0.32, hd, vary(CONC2, rng(i + side), 0.04));
            for (const e of [-3.6, 3.6]) { const [ex, ez] = [cx + Math.cos(hd) * e, cz + Math.sin(hd) * e]; box(scen.get(ex, ez), ex, G(ex, ez) - 0.3, ez, 0.4, 1.25, 0.4, hd, [0.9, 0.9, 0.88]); } }
          st.culverts++; } } }
    // the bus shelters: on the left of the northbound road (the island drives on the left), on the first level spot near s
    for (const sw of [150, 2720]) for (let d = 0; d < 80; d += 4) {
      const sc = sw + d, [x, z] = onSide(sc, -1, 2.2); if (excluded(x, z) || slope(x, z) > 0.25 || inHouse(x, z, 2)) continue;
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

  /* ---- the village's lanes and the bay's pier (OpenStreetMap: CN.streets, CN.pier; tools/canaries/build.py). The lanes: ribbons of their
     width laid on the ground (2.5 m steps), the asphalt grey and patched, the path down to the pier concrete; no markings (the island's
     village lanes have none); where a lane meets the highway it stops at the road's edge. The pier: a concrete deck on piles 1.3 m over
     the sea, its low kerbs, the bollards, two fishing boats tied up alongside (afloat) ---- */
  const ASPH = [0.4, 0.4, 0.39], PATCH = [0.33, 0.33, 0.32], PATH = [0.63, 0.61, 0.57];
  function lanes(scen, excluded) {
    const G = (x, z) => caGround(x, z), lift = 0.14, off = (x, z) => { const n = vrNear(x, z); return (n.i >= 0 && n.dd < 0.3) || excluded(x, z, 2) || inPoly(PIER, x, z) || caGround(x, z) + PP.D.base < 0.25; };   // (not under the houses' circles: the lanes run between them)
    let n = 0;
    for (const st of CN.streets) { const hw = st[0] / 2, col0 = st[1] ? PATH : ASPH, f = st.slice(2), P = [];
      for (let i = 0; i + 1 < f.length; i += 2) P.push([f[i], f[i + 1]]);
      for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.1) continue;
        const ux = (bx - ax) / l, uz = (bz - az) / l, nx = -uz * hw, nz = ux * hw, m = Math.max(1, Math.ceil(l / 2.5));
        // (the corners: each segment reaches half a width past its ends, under the next)
        const e0 = i > 0 ? -hw : 0, e1 = i + 2 < P.length ? hw : 0;
        for (let k = 0; k < m; k++) { const t0 = e0 + (l - e0 + e1) * k / m, t1 = e0 + (l - e0 + e1) * (k + 1) / m;
          const x0 = ax + ux * t0, z0 = az + uz * t0, x1 = ax + ux * t1, z1 = az + uz * t1;
          if (off(x0, z0) || off(x1, z1) || off(x0 + nx, z0 + nz) || off(x0 - nx, z0 - nz) || off(x1 + nx, z1 + nz) || off(x1 - nx, z1 - nz)) continue;
          const q = hh(Math.round(x0 * 3), Math.round(z0 * 3)), c = st[1] ? vary(col0, rng(q * 1e5 | 0), 0.03) : (q < 0.18 ? PATCH : [col0[0] + (q - 0.5) * 0.04, col0[1] + (q - 0.5) * 0.04, col0[2] + (q - 0.5) * 0.035]);
          const A = [x0 - nx, G(x0 - nx, z0 - nz) + lift, z0 - nz], B = [x0 + nx, G(x0 + nx, z0 + nz) + lift, z0 + nz], C = [x1 + nx, G(x1 + nx, z1 + nz) + lift, z1 + nz], D = [x1 - nx, G(x1 - nx, z1 - nz) + lift, z1 - nz];
          const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; scen.get(mx, mz).quadO(A, B, C, D, c, [mx, Math.min(A[1], B[1], C[1], D[1]) - 2, mz]); n++; } } }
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

  LOOK.extra = ({ scen, out, excluded, onSide }) => {
    const RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z);
    for (const b of own) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v];
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const [x, z] = at(u, v), y = G(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const det = vrDist(b.x, b.z) < 260, piers = hi - lo > 0.7, y0 = hi + (piers ? 0.6 : 0.3);
      // the foot: on a slope the concrete piers and the floor's slab over them, on the level a low plinth
      if (piers) { st.piers++;
        const us = b.L > 7 ? [-b.L / 2 + 0.25, 0, b.L / 2 - 0.25] : [-b.L / 2 + 0.25, b.L / 2 - 0.25];
        for (const u of us) for (const v of [-b.W / 2 + 0.25, b.W / 2 - 0.25]) { const [x, z] = at(u, v), yg = G(x, z); box(g, x, yg - 0.3, z, 0.4, y0 - yg + 0.1, 0.4, b.ang, CONC, null, true); }
        box(g, b.x, y0 - 0.25, b.z, b.L, 0.25, b.W, b.ang, CONC);
      } else box(g, b.x, lo - 0.4, b.z, b.L, y0 - lo + 0.4, b.W, b.ang, CONC, null, true);
      const wi = Math.floor(RL() * WALLS.length), wall = vary(WALLS[wi], RL, 0.05), shut = SHUT[(wi + 1 + Math.floor(RL() * (SHUT.length - 1))) % SHUT.length], tin = vary(TIN[Math.floor(RL() * TIN.length)], RL, 0.06);
      if (b.kind === 1) {   // a shed or a stall: walls of tin sheet, a lean-to roof
        const H = 2.3; box(g, b.x, y0, b.z, b.L, H, b.W, b.ang, vary([0.6, 0.6, 0.58], RL, 0.08), null, true);
        const A = at(-b.L / 2 - 0.3, -b.W / 2 - 0.4), B = at(b.L / 2 + 0.3, -b.W / 2 - 0.4), C = at(b.L / 2 + 0.3, b.W / 2 + 0.4), D = at(-b.L / 2 - 0.3, b.W / 2 + 0.4);
        g.quadO([A[0], y0 + H + 0.45, A[1]], [B[0], y0 + H + 0.45, B[1]], [C[0], y0 + H, C[1]], [D[0], y0 + H, D[1]], tin, [b.x, y0, b.z]);
        st.houses++; continue;
      }
      // the side towards the road (the veranda's): the long side facing it
      const n = vrNear(b.x, b.z), vs = n.i >= 0 && (-s * (T.px[n.i] - b.x) + c * (T.pz[n.i] - b.z)) < 0 ? -1 : 1;
      const big = b.kind === 2 && b.L * b.W > 55, dv = b.W >= 5.5 ? Math.min(2.2, b.W * 0.3) : 0, Wc = b.W - dv, [ex, ez] = at(0, -vs * dv / 2);
      let yT = y0;
      if (big) { box(g, ex, y0, ez, b.L, 2.8, Wc, b.ang, vary(BLOCK, RL, 0.04), null, true); yT += 2.8; }   // (a big house's block ground floor)
      box(g, ex, yT, ez, b.L, 2.7, Wc, b.ang, wall, null, true);
      const yTop = yT + 2.7;
      if (dv > 0) { st.verandas++;   // the veranda: its floor (upstairs over the block floor), the posts to the roof, the white railing
        const ve = vs * (b.W / 2 - 0.1), [vx, vz] = at(0, vs * (b.W / 2 - dv / 2));
        if (big) box(g, vx, yT - 0.2, vz, b.L, 0.2, dv, b.ang, CONC);
        const np = Math.max(2, Math.round(b.L / 2.6) + 1);
        for (let k = 0; k < np; k++) { const [x, z] = at(-b.L / 2 + 0.15 + k * (b.L - 0.3) / (np - 1), ve); box(g, x, y0, z, 0.16, yTop - y0, 0.16, b.ang, TRIM, null, true); }
        if (det) { const [x, z] = at(0, ve); box(g, x, yT + 0.05, z, b.L - 0.3, 0.85, 0.06, b.ang, TRIM, null, true); }
      }
      if (det) {   // the windows' louvred shutters (and the door onto the veranda): on the long sides and on the ends of the bigger houses
        const nw = Math.max(1, Math.floor(b.L / 3.2));
        for (const yy of big ? [y0 + 0.9, yT + 0.8] : [y0 + 0.8]) {
          for (const v of [-vs * (b.W / 2 + 0.03), vs * (b.W / 2 - dv + 0.03)]) for (let k = 0; k < nw; k++) {
            const u = (k + 0.5) / nw * b.L - b.L / 2, door = v * vs > 0 && k === Math.floor(nw / 2) && yy === (big ? yT + 0.8 : y0 + 0.8), [x, z] = at(u, v);
            box(g, x, door ? yy - 0.75 : yy, z, door ? 1.0 : 0.95, door ? 2.05 : 1.2, 0.06, b.ang, door ? DOOR : shut, null, true); }
          if (b.W > 5) for (const su of [-1, 1]) { const [x, z] = at(su * (b.L / 2 + 0.03), -vs * dv / 2); box(g, x, yy, z, 0.06, 1.2, 0.95, b.ang, shut, null, true); }
        }
      }
      tinRoof(g, b.x, yTop, b.z, b.L + 0.8, b.W + 0.8, Math.min(Math.min(b.L, b.W), 10) * 0.3, b.ang, tin, RL, det);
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
    st.lanes = lanes(scen, excluded || (() => false)); pier(scen);
    roadside(scen, excluded || (() => false), onSide);
    out.canaries = st;   // (what was planted and built: the tests)
  };

  World.keep('caBank', 'canaries');   // (the walls' terrain kept between its builds, as the passes' in js/world-prelaz.js)
  World.ext.canaries = (scene, tex, opts) => API.buildPrelaz(scene, tex, opts, LOOK);
})();
