/* =========================================================================
   WORLD — Kanaba, Uganda (docs/proge/kanaba.md): the trees along the road from Kabale over the Kanaba gap, in the shared world of the mountain
   passes (js/world-prelaz.js, buildPrelaz, PL_LOOK.kanaba) with trees of their own (L.treeGeo, L.tree) in place of the shared builder's
   spruce: in the Echuya forest reserve (its bounds from OpenStreetMap, way 711261246; the first half of the track) the montane forest's
   broad-crowned hardwoods (Hagenia, Rapanea) and the thickets of the mountain bamboo (Arundinaria alpina); outside it, on the farmland of the
   western slope, the woodlots of eucalyptus and the black wattle, and a few of them on their own between the fields. The species from the
   sources (README »Zasluge«), their shares estimated; the trees' places the land cover's (the shared builder's), not the real ones; all generic
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kanaba) return;
  const API = World.api;
  const { TAU, box, caGround, rng, vary, vrNear } = API;
  const LOOK = API.PL_LOOK.kanaba;
  let T;   // (World's track, for the build under way)
  API.sync.push(() => { ({ T } = API); PP = null; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)

  /* ---- the Echuya reserve near the road (OpenStreetMap way 711261246, boundary=protected_area, simplified; game metres: x east, z south from
     the start line; to the east, beyond the world's edge, closed by a box): the track's points 0..523 lie in it ---- */
  const ECHUYA = [[542.7, -1774.1], [542.7, 453.8], [-1018.1, 453.8], [-1089.9, 306.9], [-1265.0, 115.5], [-1303.9, 35.6], [-1316.6, -32.9], [-1327.3, -151.9],
    [-1343.5, -209.3], [-1379.3, -291.0], [-1386.5, -460.6], [-1406.6, -545.8], [-1392.9, -600.5], [-1407.8, -634.0], [-1433.1, -654.9], [-1434.0, -684.3],
    [-1421.4, -745.4], [-1440.2, -775.1], [-1465.5, -796.0], [-1524.3, -822.5], [-1565.7, -881.9], [-1596.5, -968.0], [-1590.3, -1029.3], [-1542.2, -1137.1],
    [-1558.7, -1229.4], [-1614.3, -1367.0], [-1625.0, -1422.2], [-1620.6, -1451.5], [-1624.3, -1539.7], [-1608.0, -1597.0], [-1576.3, -1645.0], [-1486.2, -1718.1],
    [-1472.8, -1774.1]];
  let ex0 = Infinity, ex1 = -Infinity, ez0 = Infinity, ez1 = -Infinity;
  for (const [x, z] of ECHUYA) { ex0 = Math.min(ex0, x); ex1 = Math.max(ex1, x); ez0 = Math.min(ez0, z); ez1 = Math.max(ez1, z); }
  function inEchuya(x, z) {   // (the even-odd rule)
    if (x < ex0 || x > ex1 || z < ez0 || z > ez1) return false;
    let inside = false;
    for (let i = 0, j = ECHUYA.length - 1; i < ECHUYA.length; j = i++) {
      const xi = ECHUYA[i][0], zi = ECHUYA[i][1], xj = ECHUYA[j][0], zj = ECHUYA[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }

  /* ---- the trees in the soft look of the game's trees (Drevesa A, docs/drevesa-a.md: AB, aPuff, aTrunk); unit height 1, the instances
     scale and tint them ---- */
  // a slim tube from a to b (n sides: 2n faces, 2n vertices), radius ra at a and rb at b, darker at a: a limb, a bamboo's culm
  function tube(b, a, e, ra, rb, n, col) {
    const dx = e[0] - a[0], dy = e[1] - a[1], dz = e[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, ux = dx / l, uy = dy / l, uz = dz / l;
    let px = -uz, py = 0, pz = ux, pl = Math.hypot(px, pz); if (pl < 1e-6) { px = 1; pz = 0; pl = 1; } px /= pl; pz /= pl;
    const qx = uy * pz - uz * py, qy = uz * px - ux * pz, qz = ux * py - uy * px, lo = [col[0] * 0.78, col[1] * 0.78, col[2] * 0.78], bot = [], top = [];
    for (let k = 0; k < n; k++) {
      const an = k / n * TAU + 0.3, c = Math.cos(an), s = Math.sin(an), nx = px * c + qx * s, ny = py * c + qy * s, nz = pz * c + qz * s;
      bot.push(b.v(a[0] + nx * ra, a[1] + ny * ra, a[2] + nz * ra, nx, ny, nz, lo)); top.push(b.v(e[0] + nx * rb, e[1] + ny * rb, e[2] + nz * rb, nx, ny, nz, col));
    }
    const i1 = [a[0] + dx / 3, a[1] + dy / 3, a[2] + dz / 3], i2 = [a[0] + dx * 2 / 3, a[1] + dy * 2 / 3, a[2] + dz * 2 / 3];   // (each face turned away from the axis by it)
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(bot[k], bot[j], top[j], i1); b.t(bot[k], top[j], top[k], i2); }
  }
  function eucGeo() {   // the eucalyptus of the woodlots: a tall pale trunk, bare to half its height, under a narrow loose crown of grey-green clumps (66 vertices)
    const b = new API.AB(), R = rng(5407), col = [0.3, 0.38, 0.27];
    API.aTrunk(b, 0, -0.02, 0, 0.02, 0.78, 5, [0.7, 0.66, 0.58]);
    for (const [x, y, z, r, sy] of [[0, 0.9, 0, 0.13, 0.9], [0.08, 0.78, 0.04, 0.12, 0.95], [-0.07, 0.74, -0.05, 0.12, 0.95], [0.03, 0.64, -0.08, 0.11, 1.0], [-0.04, 0.6, 0.08, 0.1, 1.0]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.35, 0.55, 1.15);
    return b.geometry();
  }
  function broadGeo() {   // the broad-crowned hardwood (Hagenia, Rapanea; the black wattle): a short stout trunk forking into two limbs under a wide crown of dark clumps (82 vertices)
    const b = new API.AB(), R = rng(5411), col = [0.14, 0.25, 0.11], bark = [0.38, 0.3, 0.24];
    API.aTrunk(b, 0, -0.02, 0, 0.05, 0.45, 5, bark, 0.035);
    tube(b, [0, 0.36, 0], [0.2, 0.56, 0.05], 0.026, 0.014, 3, bark); tube(b, [0, 0.38, 0], [-0.18, 0.55, -0.08], 0.024, 0.013, 3, bark);
    for (const [x, y, z, r, sy] of [[0, 0.72, 0, 0.3, 0.55], [0.26, 0.62, 0.08, 0.24, 0.55], [-0.25, 0.63, -0.1, 0.24, 0.55], [0.06, 0.6, -0.26, 0.22, 0.6], [-0.08, 0.6, 0.25, 0.22, 0.6]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.1), R, 0.3, 0.55, 1.12);
    return b.geometry();
  }
  function bambooGeo() {   // a clump of the mountain bamboo: six slim culms leaning out from one foot, each in two long narrow plumes of light leaves from about a sixth of its height up (the leafy branches of its upper nodes), the culms bare below and their tips above (180 vertices)
    const b = new API.AB(), R = rng(5413), culm = [0.5, 0.55, 0.28], leaf = [0.34, 0.46, 0.18];
    for (let k = 0; k < 6; k++) {
      const an = (k + R() * 0.6) / 6 * TAU, rt = 0.18 + R() * 0.12, yt = 0.88 + R() * 0.12, c = Math.cos(an), s = Math.sin(an);
      tube(b, [c * 0.04, -0.02, s * 0.04], [c * rt, yt, s * rt], 0.009, 0.006, 3, culm);
      for (const [t, r, sy] of [[0.42, 0.085, 2.6], [0.7, 0.075, 2.4]]) {   // (along the leaning culm: the clump spreads like a fountain)
        const rr = 0.04 + (rt - 0.04) * t;
        API.aPuff(b, c * rr, -0.02 + (yt + 0.02) * t, s * rr, r * (0.9 + R() * 0.2), sy, vary(leaf, R, 0.08), R, 0.3, 0.6, 1.15);
      }
    }
    return b.geometry();
  }

  let PP = null, st = null;   // (the build's terrain (its noise) and what it planted: the tests)
  /* ---- the kiosks of Kanaba village at the gap: OpenStreetMap's roadside shops there (amenity convenience, mobile money: nodes 8273273215,
     -216, -217, -219; ~1-21 m off the road, d ~2400-2450), each a small painted kiosk of planks and iron sheet, its open front to the road, a
     lean-to roof over it, a counter with goods in heaps; no names, letters or signs, none of the lodge or the camp site (no names of the
     lodges, the shops) ---- */
  const KIOSKS = [[-1507, -867], [-1526, -854], [-1527, -849], [-1567, -869]];
  const kiosks = [];
  function kioskPlan(exclPush) {
    kiosks.length = 0;
    const N = T.px.length, at = (i, sd) => { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 3.4); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; };
    /* (never on a side road of OpenStreetMap (def.stranske, js/world-cesta.js): the kiosk's plan, its lean-to and its poles clear of the strip
       and its verge; a kiosk whose node lies on one stands at the junction's corner, the nearest free place to its node) */
    const free = (i, sd) => { const [x, z] = at(i, sd), ox = T.nx[i] * sd, oz = T.nz[i] * sd;
      for (const r of T.def.stranske || []) { const p = r[6], lim = r[3] / 2 + 1.2;
        for (const u of [-1.7, 0, 1.7]) for (const v of [-1.8, 0.4, 2.5]) { const qx = x + T.tx[i] * u + ox * v, qz = z + T.tz[i] * u + oz * v;
          for (let j = 0; j + 3 < p.length; j += 2) { const ax = p[j], az = p[j + 1], dx = p[j + 2] - ax, dz = p[j + 3] - az, t = Math.max(0, Math.min(1, ((qx - ax) * dx + (qz - az) * dz) / (dx * dx + dz * dz || 1)));
            if (Math.hypot(qx - ax - dx * t, qz - az - dz * t) < lim) return false; } } }
      return true; };
    for (const [x0, z0] of KIOSKS) {
      const n = vrNear(x0, z0); if (!n || n.i < 0) continue;
      let i = n.i; const sd = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] > 0 ? 1 : -1;
      if (!free(i, sd)) { let best = -1, bd = 1e9;
        for (const dir of [-1, 1]) for (let q = 1; q <= 60; q++) { const j = ((i + dir * q) % N + N) % N; if (!free(j, sd)) continue; const [x, z] = at(j, sd), d = Math.hypot(x - x0, z - z0); if (d < bd) { bd = d; best = j; } break; }
        if (best >= 0) i = best; }
      const bar = sd > 0 ? T.br[i] : T.bl[i];
      const o = sd * (bar + 3.4), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;   // (at the road's edge, beyond the barrier: its front to the road)
      if (kiosks.some(k => Math.hypot(k.x - x, k.z - z) < 4.2)) { let s2 = (i + 5) % N; for (let q = 0; q < 60 && !free(s2, sd); q++) s2 = (s2 + 1) % N; const [x2, z2] = at(s2, sd); kiosks.push({ x: x2, z: z2, i: s2, sd }); }
      else kiosks.push({ x, z, i, sd });
      const k = kiosks[kiosks.length - 1]; exclPush(k.x, k.z, 3.6);
    }
  }
  function kioskBuild(scen) {
    const R = rng(LOOK.seed + 97), walls = [[0.86, 0.72, 0.5], [0.72, 0.8, 0.86], [0.9, 0.86, 0.74], [0.78, 0.52, 0.38], [0.74, 0.84, 0.68]];
    const iron = [[0.56, 0.57, 0.58], [0.6, 0.42, 0.3], [0.5, 0.52, 0.54]], goods = [[0.94, 0.78, 0.16], [0.36, 0.56, 0.16], [0.8, 0.22, 0.14], [0.96, 0.92, 0.84], [0.88, 0.56, 0.2]];
    for (const k of kiosks) {
      const { x, z, i, sd } = k, g = scen.get(x, z), hd = T.hd[i], ox = T.nx[i] * sd, oz = T.nz[i] * sd, y = caGround(x, z);
      const col = vary(walls[Math.floor(R() * walls.length)], R, 0.05), rf = vary(iron[Math.floor(R() * iron.length)], R, 0.06);
      box(g, x + ox * 1.0, y - 0.4, z + oz * 1.0, 3.0, 3.0, 2.2, hd, col, rf);   // the kiosk: planks painted, its iron roof
      box(g, x - ox * 0.12, y + 0.6, z - oz * 0.12, 2.2, 1.4, 0.06, hd, [0.16, 0.13, 0.11], null, true);   // (its open front, dark)
      box(g, x - ox * 0.9, y + 2.5, z - oz * 0.9, 3.4, 0.08, 1.8, hd, rf, rf);   // the lean-to roof over the front, on two poles
      for (const u of [-1.5, 1.5]) box(g, x + T.tx[i] * u - ox * 1.7, y - 0.2, z + T.tz[i] * u - oz * 1.7, 0.1, 2.7, 0.1, hd, [0.42, 0.32, 0.22]);
      box(g, x - ox * 0.7, y, z - oz * 0.7, 2.2, 0.85, 0.7, hd, [0.44, 0.31, 0.2], [0.5, 0.36, 0.24]);   // the counter, the goods on it in heaps
      for (let q = 0; q < 5; q++) { const u = -0.8 + q * 0.4; box(g, x - ox * 0.7 + T.tx[i] * u, y + 0.85, z - oz * 0.7 + T.tz[i] * u, 0.32, 0.14 + R() * 0.12, 0.5, hd, vary(goods[(q + kiosks.indexOf(k)) % goods.length], R, 0.08)); }
      st.kiosks++;
    }
  }
  /* ---- the terraced fields below the gap: the cropland of ESA WorldCover 2021 (class 40; 20 m cells within 190 m of the road, a cell where two
     of its four 10 m samples are cropland: rows [row, first cell, cells, ...], game metres) drawn as terraces along the contours of the height
     model (Copernicus DEM): every DV metres of height a grassy bank and a level strip above it (~60 % of the step to the next contour), each plot in a colour of its own; none in the
     reserve, by the houses, the kiosks and the viewpoint, or within the barriers (the pasture between the fields, WorldCover's grassland, stays
     as it was) ---- */
  const CROPS = { x0: -2960, z0: -1560, cell: 20, nx: 165, rows: [[8,22,2,40,1],[9,23,1],[11,43,2],[12,46,1],[13,46,2],[14,25,1,48,2],[18,4,1],[19,3,2],[20,2,3,63,6],[21,1,3,31,1,65,5],[22,1,1,20,2,30,1,64,6],[23,1,4,62,7],[24,1,4,62,6],[25,1,4,62,7],[26,2,1,34,1,63,6],[27,2,2,31,2,34,1,64,5],[28,2,2,25,3,32,2,66,3],[29,3,1,25,10,67,2],[30,3,1,24,12,68,1],[31,3,1,25,10,64,3],[32,24,1,26,2,29,5,63,5],[33,24,2,30,3,62,5],[34,23,3,62,5],[35,12,1,24,2,30,3,42,1,63,1,67,3],[36,12,2,19,2,24,2,29,4,38,1,64,1,68,2],[37,12,2,19,2,24,2,31,2,69,1],[38,18,3,23,3,69,2],[39,16,1,18,3,23,1,39,3,43,2,69,3],[40,39,4,70,1],[44,71,2],[45,71,2],[46,71,2]] };
  const cropSet = new Set();
  for (const [j, ...r] of CROPS.rows) for (let q = 0; q < r.length; q += 2) for (let i = r[q]; i < r[q] + r[q + 1]; i++) cropSet.add(j * CROPS.nx + i);
  const FIELDS = [[0.5, 0.34, 0.23], [0.46, 0.56, 0.24], [0.3, 0.44, 0.2], [0.6, 0.6, 0.3], [0.58, 0.47, 0.29], [0.38, 0.52, 0.22]];   // (tilled earth, young and full green, ripe, stubble)
  function terraceBuild(scen, excluded) {
    const S = 10, DV = 2.4, hs = new Map(), ps = new Map(), bank = [0.27, 0.34, 0.15];   // (the bank: the grass on the riser, darker than the strips)
    const gh = (a, b) => { const k = a * 4096 + b; let v = hs.get(k); if (v === undefined) hs.set(k, v = caGround(CROPS.x0 + a * S, CROPS.z0 + b * S)); return v; };
    const inRoad = (x, z) => { let best = Infinity, bi = 0; for (let i = 0; i < T.px.length; i += 3) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < best) { best = d; bi = i; } } return Math.sqrt(best) < Math.max(T.bl[bi] || 0, T.br[bi] || 0, 8) + 5; };
    const pt = (key, x, z, top, h) => {   // (a point of a contour, once: both squares at an edge share it, so the strips join)
      let p = ps.get(key); if (p !== undefined) return p;
      const e = 2, gx = (caGround(x + e, z) - caGround(x - e, z)) / (2 * e), gz = (caGround(x, z + e) - caGround(x, z - e)) / (2 * e), g = Math.hypot(gx, gz);
      if (g < 0.07 || g > 0.8 || excluded(x, z) || inEchuya(x, z) || inRoad(x, z)) p = null;
      else { const ux = gx / g, uz = gz / g, len = Math.min(h / g, 14), bx = x - ux * 0.45, bz = z - uz * 0.45, fx = x + ux * len, fz = z + uz * len;
        p = { x, z, ux, uz, b: [bx, caGround(bx, bz) - 0.25, bz], t: [x, top, z], u: [fx, Math.min(top, caGround(fx, fz) + 0.04), fz] }; }
      ps.set(key, p); return p;
    };
    for (const c of cropSet) {
      const ci = c % CROPS.nx, cj = (c - ci) / CROPS.nx;
      for (let a = ci * 2; a < ci * 2 + 2; a++) for (let b = cj * 2; b < cj * 2 + 2; b++) {
        const h0 = gh(a, b), h1 = gh(a + 1, b), h2 = gh(a + 1, b + 1), h3 = gh(a, b + 1), x = CROPS.x0 + a * S, z = CROPS.z0 + b * S;
        for (let k = Math.ceil(Math.min(h0, h1, h2, h3) / DV + 1e-4); k <= Math.floor(Math.max(h0, h1, h2, h3) / DV - 1e-4); k++) {
          const Lv = k * DV, h = DV * (0.56 + (k * 7 % 5) * 0.02), top = Lv + h, q = [];   // (the strip as deep as ~60 % of the step between two contours: the rest, the slope up to the next one, is its riser)
          if ((h0 - Lv) * (h1 - Lv) < 0) q.push(pt('h' + a + ',' + b + ',' + k, x + S * (Lv - h0) / (h1 - h0), z, top, h));
          if ((h1 - Lv) * (h2 - Lv) < 0) q.push(pt('v' + (a + 1) + ',' + b + ',' + k, x + S, z + S * (Lv - h1) / (h2 - h1), top, h));
          if ((h3 - Lv) * (h2 - Lv) < 0) q.push(pt('h' + a + ',' + (b + 1) + ',' + k, x + S * (Lv - h3) / (h2 - h3), z + S, top, h));
          if ((h0 - Lv) * (h3 - Lv) < 0) q.push(pt('v' + a + ',' + b + ',' + k, x, z + S * (Lv - h0) / (h3 - h0), top, h));
          for (let n = 0; n + 1 < q.length; n += 2) {
            const A = q[n], B = q[n + 1]; if (!A || !B) continue;
            const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, g = scen.get(mx, mz);
            const r = Math.abs(Math.sin(k * 12.9898 + Math.floor(mx / 26) * 78.233 + Math.floor(mz / 26) * 37.719) * 43758.5453) % 1;
            const f = FIELDS[Math.floor(r * FIELDS.length)], w = 0.92 + (r * 7 % 1) * 0.16, col = [f[0] * w, f[1] * w, f[2] * w];
            g.quadUp(A.t, B.t, B.u, A.u, [col, col, col, col]);   // the level strip
            g.quadO(A.b, B.b, B.t, A.t, bank, [mx + A.ux * 4, top - 3, mz + A.uz * 4]);   // its bank, to the valley
            st.terraces++;
          }
        }
      }
    }
  }

  /* ---- the viewpoint at the gap (OpenStreetMap node 8537010017, tourism=viewpoint, 11 m from the road's line in the village; game metres): a
     levelled gravel plot beyond the barrier on its side of the road, a timber rail on its far edge and a bench (no telescope, no board: neither
     is in the source); a plot a house would stand on is moved along the road ---- */
  const VIEW = [-1544.5, -850.8];
  let view = null;
  function viewPlan(exclPush, blds) {
    view = null;
    const n = vrNear(VIEW[0], VIEW[1]); if (!n || n.i < 0) return;
    const sd = (VIEW[0] - T.px[n.i]) * T.nx[n.i] + (VIEW[1] - T.pz[n.i]) * T.nz[n.i] > 0 ? 1 : -1, N = T.px.length;
    for (const di of [0, 6, -6, 12, -12, 18, -18]) {
      const i = ((n.i + di) % N + N) % N, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 4.6), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      if ((blds || []).some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 5.5) || kiosks.some(k => Math.hypot(k.x - x, k.z - z) < 8)) continue;
      view = { x, z, i, sd }; exclPush(x, z, 6); return;
    }
  }
  function viewBuild(scen) {
    if (!view) return;
    const { x, z, i, sd } = view, g = scen.get(x, z), hd = T.hd[i], ox = T.nx[i] * sd, oz = T.nz[i] * sd, tx = T.tx[i], tz = T.tz[i];
    const y = Math.max(caGround(x, z), caGround(x - ox * 2.2, z - oz * 2.2)) + 0.06, wood = [0.46, 0.35, 0.24];
    box(g, x, y - 3, z, 8, 3, 4.4, hd, [0.5, 0.46, 0.4], [0.62, 0.58, 0.5]);   // the plot: levelled, gravel on it, its stone bank to the valley
    for (const u of [-3.8, -1.27, 1.27, 3.8]) box(g, x + tx * u + ox * 2.05, y, z + tz * u + oz * 2.05, 0.12, 1.02, 0.12, hd, wood);   // the rail's posts
    for (const v of [0.52, 0.94]) box(g, x + ox * 2.05, y + v, z + oz * 2.05, 7.7, 0.08, 0.06, hd, wood);   // (its two rails)
    box(g, x - tx * 1.6 + ox * 0.9, y + 0.42, z - tz * 1.6 + oz * 0.9, 1.8, 0.07, 0.42, hd, wood);   // the bench, facing the valley
    for (const u of [-0.75, 0.75]) box(g, x + tx * (u - 1.6) + ox * 0.9, y, z + tz * (u - 1.6) + oz * 0.9, 0.08, 0.42, 0.36, hd, wood);
    box(g, x - tx * 1.6 + ox * 0.68, y + 0.5, z - tz * 1.6 + oz * 0.68, 1.8, 0.38, 0.05, hd, wood);
    st.viewpoint = 1;
  }
  LOOK.pre = ({ P, exclPush, blds }) => { PP = P; st = { eucalyptus: 0, wattle: 0, hagenia: 0, rapanea: 0, bamboo: 0, kiosks: 0, terraces: 0, viewpoint: 0 }; if (T && exclPush) { kioskPlan(exclPush); viewPlan(exclPush, blds); } };
  /* ---- far from the road (NIZKA, the phones: O-3-14), the same plants lighter: each clump of leaves an octahedron (8 faces, 6 vertices) for
     the icosahedron (20, 12) at the same spot, size and shade, the bamboo's culms and the hardwood's limbs (a few pixels there) left out. A
     chunk is swapped only when all its plants are at least that far beyond the barrier: its geometry's buffers, in place (no new mesh and no
     new name: the seeded race as it was; the shadow copy as it was) ---- */
  const OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], OCT_F = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  // aPuff's clump as an octahedron (12 draws of R, as aPuff: the next clump's numbers where they were)
  function octPuff(b, cx, cy, cz, r, sy, col, R, jit, lo, hi) {
    const ks = []; for (let q = 0; q < 12; q++) ks.push(1 + (R() - 0.5) * jit);
    const id = OCT_V.map((v, q) => { const k = ks[q * 2], t = v[1] * 0.5 + 0.5, nx = v[0], ny = v[1] / sy + 0.25, nz = v[2], l = Math.hypot(nx, ny, nz) || 1, s = lo + (hi - lo) * t * t;
      return b.v(cx + v[0] * r * k, cy + v[1] * r * sy * k, cz + v[2] * r * k, nx / l, ny / l, nz / l, [col[0] * s * (1 + 0.1 * t), col[1] * s, col[2] * s * (1 - 0.18 * t)]); });
    for (const f of OCT_F) b.t(id[f[0]], id[f[1]], id[f[2]], [cx, cy, cz]);
  }
  // ico()'s smooth lump (ROCK_SMOOTH: the shrubs of the shared builder) as an octahedron (12 draws of R, as ico)
  function octLump(b, cx, cy, cz, r, sy, col, R, jit) {
    const ks = []; for (let q = 0; q < 12; q++) ks.push(1 + (R() - 0.5) * jit);
    const id = OCT_V.map((v, q) => { const k = ks[q * 2], x = v[0] * r * k, y = v[1] * r * sy * k, z = v[2] * r * k, s = 0.82 + 0.3 * (y / (r * sy) * 0.5 + 0.5);
      const nx = x / r, ny = y / (r * sy * sy), nz = z / r, l = Math.hypot(nx, ny, nz) || 1;
      return b.v(cx + x, cy + y, cz + z, nx / l, ny / l, nz / l, [col[0] * s, col[1] * s, col[2] * s]); });
    for (const f of OCT_F) b.t(id[f[0]], id[f[1]], id[f[2]], [cx, cy, cz]);
  }
  function shrubLo(kind) {   // plTreeGeo's shrubs 1 (the dwarf mat: six lumps) and 2 (the smaller grey-green one: four), its numbers (rng(4140 + kind))
    const b = new API.AB(), R = rng(4140 + kind), col = kind === 1 ? [0.1, 0.2, 0.11] : [0.2, 0.28, 0.2], n = kind === 1 ? 6 : 4;
    for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * 0.5, d = k ? 0.32 : 0; octLump(b, Math.cos(a) * d, 0.4 - d * 0.45, Math.sin(a) * d, 0.32, 0.7, vary(col, R, 0.18), R, 0.35); }
    return b.geometry();
  }
  function eucLo() {
    const b = new API.AB(), R = rng(5407), col = [0.3, 0.38, 0.27];
    API.aTrunk(b, 0, -0.02, 0, 0.02, 0.78, 5, [0.7, 0.66, 0.58]);
    for (const [x, y, z, r, sy] of [[0, 0.9, 0, 0.13, 0.9], [0.08, 0.78, 0.04, 0.12, 0.95], [-0.07, 0.74, -0.05, 0.12, 0.95], [0.03, 0.64, -0.08, 0.11, 1.0], [-0.04, 0.6, 0.08, 0.1, 1.0]])
      octPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.35, 0.55, 1.15);
    return b.geometry();
  }
  function broadLo() {
    const b = new API.AB(), R = rng(5411), col = [0.14, 0.25, 0.11], bark = [0.38, 0.3, 0.24];
    API.aTrunk(b, 0, -0.02, 0, 0.05, 0.45, 5, bark, 0.035);
    for (const [x, y, z, r, sy] of [[0, 0.72, 0, 0.3, 0.55], [0.26, 0.62, 0.08, 0.24, 0.55], [-0.25, 0.63, -0.1, 0.24, 0.55], [0.06, 0.6, -0.26, 0.22, 0.6], [-0.08, 0.6, 0.25, 0.22, 0.6]])
      octPuff(b, x, y, z, r, sy, vary(col, R, 0.1), R, 0.3, 0.55, 1.12);
    return b.geometry();
  }
  function bambooLo() {
    const b = new API.AB(), R = rng(5413), leaf = [0.34, 0.46, 0.18];
    for (let k = 0; k < 6; k++) {
      const an = (k + R() * 0.6) / 6 * TAU, rt = 0.18 + R() * 0.12, yt = 0.88 + R() * 0.12, c = Math.cos(an), s = Math.sin(an);
      for (const [t, r, sy] of [[0.42, 0.085, 2.6], [0.7, 0.075, 2.4]]) { const rr = 0.04 + (rt - 0.04) * t; octPuff(b, c * rr, -0.02 + (yt + 0.02) * t, s * rr, r * (0.9 + R() * 0.2), sy, vary(leaf, R, 0.08), R, 0.3, 0.6, 1.15); }
    }
    return b.geometry();
  }
  let ownGeo = null;   // (this build's own trees: their chunks known by their buffers)
  const FAR = { shrub: 60, tree: 90, low: 50 };   // (from the camera, metres: a chunk none of whose plants is nearer is drawn with the lighter plant; low: the stones and the cushions, Beartooth's own NIZKA shapes)
  const same = (g, r) => { const a = g.attributes.position.array, b = r.attributes.position.array; if (a.length !== b.length) return false; for (let k = 0; k < a.length; k += 7) if (Math.abs(a[k] - b[k]) > 1e-6) return false; return true; };
  function farLod(root, out) {   // NIZKA: the far chunks of shrubs and of this build's own trees with their lighter shape (dyn.afterCam: every frame)
    if (!root || API.LOD.tier !== 0) return;
    const lod = new Map(), mk = (key, fn) => lod.has(key) ? lod.get(key) : (lod.set(key, API.ownRnd(fn)), lod.get(key)), L = [];
    for (const m of root.children) {
      if (!m.isInstancedMesh || !m.visible || !m.instanceColor) continue;
      const g = m.geometry, pc = g.attributes.position.count, ic = g.index ? g.index.count : 0, oi = ownGeo ? ownGeo.findIndex(o => o.attributes.position === g.attributes.position) : -1;
      const pk = !ic && (pc === 297 || pc === 600) ? (pc === 297 ? 3 : 1) : -1;   // (the plants of World.prelaz: 3 the stones, 1 the cushions of flowers)
      if (pk >= 0 && !same(g, mk('ref' + pk, () => API.btPlantGeo(pk)))) continue;
      const kind = oi >= 0 ? 'own' + oi : pk >= 0 ? 'bt' + pk : pc === 72 && ic === 360 ? 'shrub1' : pc === 48 && ic === 240 ? 'shrub2' : null;
      if (!kind) continue;
      const lg = mk(kind, () => kind === 'shrub1' ? shrubLo(1) : kind === 'shrub2' ? shrubLo(2) : pk >= 0 ? API.btPlantGeo(pk, true) : [eucLo, broadLo, bambooLo][oi]());
      if (Object.keys(lg.attributes).sort().join() !== Object.keys(g.attributes).sort().join()) continue;
      if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingSphere) g.computeBoundingSphere();
      const lo = API.ownRnd(() => new THREE.BufferGeometry());
      for (const k in lg.attributes) lo.setAttribute(k, lg.attributes[k]);
      lo.setIndex(lg.index); lo.boundingBox = g.boundingBox.clone(); lo.boundingSphere = g.boundingSphere.clone();
      m.updateMatrix(); const e = m.matrix.elements, a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2);
      for (let k = 0; k < m.count; k++) { const x = a[k * 16 + 12], y = a[k * 16 + 13], z = a[k * 16 + 14]; xz[k * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; xz[k * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
      L.push({ m, full: g, lo, xz, d2: (oi >= 0 ? FAR.tree : pk >= 0 ? FAR.low : FAR.shrub) ** 2 });
    }
    st.farLod = L.length;
    if (!L.length) return;
    const prev = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car);
      const cx = cam.position.x, cz = cam.position.z;
      for (const c of L) { const P = c.xz; let near = false;
        for (let k = 0; k < P.length && !near; k += 2) { const dx = P[k] - cx, dz = P[k + 1] - cz; near = dx * dx + dz * dz < c.d2; }
        const g = near ? c.full : c.lo; if (c.m.geometry !== g) c.m.geometry = g; }
    };
  }
  LOOK.treeGeo = () => (ownGeo = [eucGeo(), broadGeo(), bambooGeo()]);   // (the kinds own, own + 1, own + 2 of LOOK.tree)

  /* ---- each tree the shared builder plants (its place by the land cover, its random numbers r2..r4: none of our own): in the reserve the
     forest's tall trees (lc 1) are bamboo in its thickets (a slow noise, about a third of the forest), else Hagenia (two in three) and Rapanea;
     outside it the woodlots' trees are eucalyptus (four in five) and black wattle, a tenth of them left out, and a few of the shrubs on the
     farmland (lc 0) lone trees of the two; the shrubs elsewhere as the shared builder's ---- */
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    const res = inEchuya(x, z);
    if (c === 1 && sp === 0) {
      const u = r3 / 0.7;   // (sp 0 in the forest: r3 < 0.7)
      if (res) {
        if (PP && PP.n2(x * 0.5 - 130, z * 0.5 + 60) + (r4 - 0.5) * 0.2 > 0.58) { st.bamboo++; const h = 6 + r4 * 5; return [own + 2, h, h * (0.55 + r2 * 0.2), [0.92 + r2 * 0.16, 0.95 + r4 * 0.1, 0.9 + u * 0.12]]; }
        if (u < 0.65) { st.hagenia++; const h = 9 + r4 * 9; return [own + 1, h, h * (0.55 + r2 * 0.15), [0.9 + r2 * 0.18, 0.92 + r4 * 0.14, 0.88 + u * 0.12]]; }
        st.rapanea++; const h = 7 + r4 * 6; return [own + 1, h, h * (0.42 + r2 * 0.08), [0.78 + r2 * 0.12, 0.84 + r4 * 0.1, 0.8 + u * 0.1]];
      }
      if (r2 > 0.9) return null;   // (the woodlots a tenth thinner: more trees fewer than the lone ones between the fields add, no more trees than the spruce were: the user's rule of fewer trees along the roads)
      if (u < 0.8) { st.eucalyptus++; const h = 14 + r4 * 12; return [own, h, h * (0.38 + r2 * 0.12), [0.92 + r2 * 0.16, 0.95 + r4 * 0.1, 0.92 + u * 0.1]]; }
      st.wattle++; const h = 6 + r4 * 8; return [own + 1, h, h * (0.55 + r2 * 0.15), [0.8 + r2 * 0.12, 0.86 + r4 * 0.1, 0.8 + u * 0.1]];
    }
    if (!res && c === 0 && r2 < 0.15) {   // (a lone tree between the fields)
      const v = r2 / 0.15;
      if (r3 < 0.7) { st.eucalyptus++; const h = 12 + r4 * 10; return [own, h, h * (0.4 + v * 0.12), [0.92 + v * 0.16, 0.95 + r4 * 0.1, 0.92]]; }
      st.wattle++; const h = 5 + r4 * 6; return [own + 1, h, h * (0.6 + v * 0.15), [0.8 + v * 0.12, 0.86 + r4 * 0.1, 0.8]];
    }
    return [sp, hgt, wid, col];
  };
  LOOK.extra = ({ scen, root, out, excluded }) => { if (T) { kioskBuild(scen); viewBuild(scen); terraceBuild(scen, excluded); farLod(root, out); } out.kanaba = st; };   // (what was planted: the tests)
})();
