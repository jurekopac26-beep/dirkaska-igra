/* =========================================================================
   WORLD — Montréal (theme 'montreal'): the circuit on Île Notre-Dame in the St. Lawrence. Its own builder (World.ext.montreal), in a file of
   its own: it uses World's shared helpers (extAPI) and the scenery data of js/data/montreal.js (OpenStreetMap, Copernicus DEM, ESA WorldCover).
   What it builds: the island on its real outline (the banks dropping into the river, the rowing basin, the lake with its beach, the canals),
   the island's roads, paths and car parks, the circuit (asphalt, red and white kerbs, concrete walls with catch fences, tyre walls at the
   slow corners), the pit lane on the left of the straight with the paddock building, the grandstands and the fans, the buildings of the
   island in their real outlines (the old exhibition pavilions, the casino plain and without any name), the geodesic dome on Île Sainte-
   Hélène, the Concorde bridge over the circuit, the junctions where the island's roads cross the circuit (closed by fences for the race,
   their traffic lights hung over the road on mast arms in the Québec way, stop signs, hydrants, bins, lamps, cabinets and bollards, all of
   it knockable: World props, Core's loose props), trees from the land cover, ships on the river and in the seaway, and the view beyond
   the near island (the towers of downtown Montréal, Mount Royal, the Jacques-Cartier bridge, the south shore), drawn as a backdrop
   that moves with the camera (inside its far plane). Only place names; no names of the circuit, events, people, firms or brands.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.ext) return;
  const { clamp, lerp, sstep, rng } = Core, TAU = Math.PI * 2;
  const { GB, box, cyl, cone, ico } = World;
  let K = null;   // (World's shared helpers, handed to World.ext.montreal on each build)
  const WL = -2.3;   // the water's level below the road (the island ~10 m a.s.l., the river and the basins ~5-8 m)

  // ---- decode helpers ----
  const b64 = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) a[k] = b.charCodeAt(k); return a; };
  const hash = (a, b) => { let h = Math.imul((a * 73856093) ^ (b * 19349663), 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca77); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

  /* ---- single surfaces as OpenStreetMap has them (extract of 25. 12. 2026, ODbL): a ring is known by the mean of its corners, a path by its class and first point ---- */
  // the loose car parks (surface gravel or unpaved: ways 433270360, 1193852235, 433270356, 439928582, 1208190872, 1555333561)
  const MT_GRAVEL = [[-20.2, -4.3], [-327.4, -289.4], [-277.4, -1145.6], [-272.0, -894.8], [132.0, -1759.9], [-375.7, -2029.0]];
  // the beach volleyball courts (surface sand: ways 440416969, 440416968, 440023379, 440416971, 440416970, 1208644097)
  const MT_COURTS = [[15.2, 158.3], [8.9, 128.2], [-3.0, 77.4], [27.0, 219.7], [21.8, 189.1], [368.6, -444.8]];
  const mtIs = (tab, ring) => { let x = 0, z = 0; for (const p of ring) { x += p[0] / ring.length; z += p[1] / ring.length; } return tab.some(q => Math.hypot(q[0] - x, q[1] - z) < 2); };
  // the paths that are not plain asphalt or have a width of their own: [class, first point, surface ('' asphalt), half the width (0: the usual)]
  const MT_PATHS = [['footway', -106.8, 396.1, 'concrete', 0], ['path', -114.3, 388.4, 'wood', 0], ['path', -444.3, -598.2, 'dirt', 0], ['footway', -525.1, -424.4, 'slabs', 0], ['footway', -343.7, -1222.5, 'slabs', 0],
    ['footway', -467, -345.7, 'concrete', 0], ['steps', -460.8, -348.6, 'concrete', 0], ['pedestrian', -416.7, -669, '', 2], ['pedestrian', -452.8, -325.6, '', 2], ['pedestrian', -389.4, -323.2, '', 2],
    ['pedestrian', -445.3, -488.8, '', 1.5], ['pedestrian', -443.9, -541.5, '', 1.5], ['cycleway', -220.1, 365.1, '', 1.5]];
  const MT_PCOL = { '': [1.0, 0.98, 0.95], concrete: [0.72, 0.73, 0.74], slabs: [0.84, 0.82, 0.76], dirt: [0.85, 0.7, 0.5], wood: [1.22, 1.05, 0.82] };   // (times the road's asphalt picture, or the slabs' for concrete and slabs)
  // the floating boardwalk between the two ponds (way 697836073: bridge=boardwalk, bridge:structure=floating); the path on it (440416973) is not drawn on the ground
  const MT_DECK = [[-69.9, -407], [-74.5, -400.7], [-78.4, -394.5], [-82.9, -389.8], [-87.3, -385.4], [-92.1, -381.2], [-97.1, -378.1], [-104.6, -374.1], [-110.4, -371.9], [-115.3, -370.3], [-121.3, -369], [-125.9, -368.7], [-132, -369.4],
    [-131.9, -372.7], [-134, -373], [-134.3, -369.6], [-162.1, -372.3], [-161.3, -381.5], [-163.6, -381.8], [-166.5, -358.8], [-165, -358.7], [-163.6, -358.6], [-163.4, -360.6], [-163, -364.2], [-162.7, -367.4], [-125.6, -363], [-117.7, -364],
    [-111.7, -365.4], [-104.9, -367.9], [-99.6, -370.4], [-95.7, -367.4], [-92.8, -370.4], [-89.1, -374.5], [-84.2, -379.9], [-79.4, -385.2], [-75.5, -389.4], [-72.8, -392.7], [-68.2, -400.6]];
  const mtOnDeck = (c0, pts) => { const a = pts[0], b = pts[pts.length - 1]; return c0 === 'footway' && Math.hypot(a[0] + 67.6, a[1] + 404.9) < 1 && Math.hypot(b[0] + 164.8, b[1] + 369.2) < 1; };

  // ---- a raster of polygons (even-odd, holes included) on a grid: fills M[k] = v where the cell centre lies inside ----
  function rasterPoly(M, G, rings, v) {
    let z0 = 1e9, z1 = -1e9; for (const r of rings) for (const p of r) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    const j0 = Math.max(0, Math.floor((z0 - G.z0) / G.c)), j1 = Math.min(G.nz - 1, Math.ceil((z1 - G.z0) / G.c)), xs = [];
    for (let j = j0; j <= j1; j++) {
      const z = G.z0 + j * G.c; xs.length = 0;
      for (const r of rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const za = r[a][1], zb = r[b][1]; if ((za > z) !== (zb > z)) xs.push(r[a][0] + (z - za) / (zb - za) * (r[b][0] - r[a][0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k] - G.x0) / G.c)), i1 = Math.min(G.nx - 1, Math.floor((xs[k + 1] - G.x0) / G.c)); for (let i = i0; i <= i1; i++) M[j * G.nx + i] = v; }
    }
  }
  // (the grid's vertices: (x0 + i c, z0 + j c))
  // two-pass chamfer distance (metres) to the cells where seed(k) is true
  function chamfer(G, seed) {
    const n = G.nx * G.nz, D = new Float32Array(n), c = G.c, d2 = c * Math.SQRT2;
    for (let k = 0; k < n; k++) D[k] = seed(k) ? 0 : 1e9;
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const k = j * G.nx + i; let v = D[k];
      if (i > 0) v = Math.min(v, D[k - 1] + c); if (j > 0) { v = Math.min(v, D[k - G.nx] + c); if (i > 0) v = Math.min(v, D[k - G.nx - 1] + d2); if (i < G.nx - 1) v = Math.min(v, D[k - G.nx + 1] + d2); } D[k] = v; }
    for (let j = G.nz - 1; j >= 0; j--) for (let i = G.nx - 1; i >= 0; i--) { const k = j * G.nx + i; let v = D[k];
      if (i < G.nx - 1) v = Math.min(v, D[k + 1] + c); if (j < G.nz - 1) { v = Math.min(v, D[k + G.nx] + c); if (i < G.nx - 1) v = Math.min(v, D[k + G.nx + 1] + d2); if (i > 0) v = Math.min(v, D[k + G.nx - 1] + d2); } D[k] = v; }
    return D;
  }

  /* ---- the island's ground: a 4 m grid over the near region (the track's box and 820 m round it): water (OSM polygons), the distance to the
     water and to the circuit, the height (the land a little under the road, the banks falling to below the water's level, the beds under it),
     the land's own kind (ESA WorldCover; OSM land use over it: beach, car parks, gardens, pitches) ---- */
  let MG = null;
  function mtPrep(T, D) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const c = 4, G = { c, x0: Math.floor((x0 - 820) / 64) * 64, z0: Math.floor((z0 - 820) / 64) * 64 };
    G.nx = Math.ceil((x1 + 820 - G.x0) / 64) * 16 + 1; G.nz = Math.ceil((z1 + 820 - G.z0) / 64) * 16 + 1;
    const n = G.nx * G.nz, wet = new Uint8Array(n), kind = new Uint8Array(n);   // kind: 0 grass, 1 trees, 2 built-up, 3 water, 4 sand, 5 car parks, 6 garden, 7 pitch, 8 plazas
    for (const [, rings] of D.water) rasterPoly(wet, G, rings, 1);
    // land cover (10 m cells) under the polygons
    const LC = D.lc, lcA = new Uint8Array(LC.nx * LC.nz); { const r = b64(LC.rle); let p = 0; for (const v of r) { lcA.fill(v >> 6, p, p + (v & 63)); p += v & 63; } }
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const x = G.x0 + i * c, z = G.z0 + j * c, a = Math.floor((x - LC.x0) / LC.cell), b = Math.floor((z - LC.z0) / LC.cell);
      const v = a >= 0 && b >= 0 && a < LC.nx && b < LC.nz ? lcA[b * LC.nx + a] : 0; kind[j * G.nx + i] = v === 3 ? 0 : v; }
    const LU = { sand: 4, beach: 4, parking: 5, pedestrian: 8, plaza: 8, garden: 6, flowerbed: 6, pitch: 7, grass: 0, park: 0, wood: 1, scrub: 1 };
    for (const [cl, ring] of D.lu) if (LU[cl] != null) rasterPoly(kind, G, [ring], LU[cl]);
    const pond = wet.slice(); rasterPoly(pond, G, [MT_DECK], 1);   // (under the floating boardwalk the two ponds are one water; G.wet stays as OpenStreetMap has the ponds: the plants' random numbers go by it)
    const sdW = chamfer(G, (k) => wet[k] === 1), sdL = chamfer(G, (k) => pond[k] === 0);   // (to the water; to the land)
    // distance to the circuit's centre line: its samples seeded, then the chamfer
    const seedT = new Uint8Array(n); for (let i = 0; i < T.N; i++) { const a = Math.round((T.px[i] - G.x0) / c), b = Math.round((T.pz[i] - G.z0) / c); if (a >= 0 && b >= 0 && a < G.nx && b < G.nz) seedT[b * G.nx + a] = 1; }
    const dT = chamfer(G, (k) => seedT[k] === 1);
    { const TH = new Map(), TC = 16;   // within 45 m of the road the true distance to its centre line (the chamfer's octagons would step the banks)
      for (let i = 0; i < T.N; i++) { const key = Math.floor(T.px[i] / TC) * 65536 + Math.floor(T.pz[i] / TC); let L = TH.get(key); if (!L) TH.set(key, L = []); L.push(i); }
      for (let k = 0; k < n; k++) { if (dT[k] > 45) continue; const x = G.x0 + (k % G.nx) * c, z = G.z0 + Math.floor(k / G.nx) * c, a0 = Math.floor(x / TC), b0 = Math.floor(z / TC); let best = 1e18;
        for (let a = a0 - 3; a <= a0 + 3; a++) for (let b = b0 - 3; b <= b0 + 3; b++) { const L = TH.get(a * 65536 + b); if (!L) continue;
          for (const i of L) { const j = (i + 1) % T.N, ax = T.px[i], az = T.pz[i], vx = T.px[j] - ax, vz = T.pz[j] - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1e-9), 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, dd = dx * dx + dz * dz; if (dd < best) best = dd; } }
        dT[k] = Math.sqrt(best); } }
    // near the shores the true distance to the water's outline (the polygons' edges, hashed in 16 m cells): smooth banks, no steps
    const EH = new Map(), EC = 16;
    for (const [, rings] of D.water) for (const r of rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
      const ax = r[b][0], az = r[b][1], bx = r[a][0], bz = r[a][1]; if (Math.max(ax, bx) < G.x0 - 20 || Math.min(ax, bx) > G.x0 + G.nx * c + 20 || Math.max(az, bz) < G.z0 - 20 || Math.min(az, bz) > G.z0 + G.nz * c + 20) continue;
      for (let qa = Math.floor(Math.min(ax, bx) / EC); qa <= Math.floor(Math.max(ax, bx) / EC); qa++) for (let qb = Math.floor(Math.min(az, bz) / EC); qb <= Math.floor(Math.max(az, bz) / EC); qb++) { const key = qa * 65536 + qb; let L = EH.get(key); if (!L) EH.set(key, L = []); L.push(ax, az, bx, bz); } }
    const edgeD = (x, z) => { let best = 1e9; const a0 = Math.floor(x / EC), b0 = Math.floor(z / EC);
      for (let a = a0 - 1; a <= a0 + 1; a++) for (let b = b0 - 1; b <= b0 + 1; b++) { const L = EH.get(a * 65536 + b); if (!L) continue;
        for (let q = 0; q < L.length; q += 4) { const ax = L[q], az = L[q + 1], vx = L[q + 2] - ax, vz = L[q + 3] - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1e-9), 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, dd = dx * dx + dz * dz; if (dd < best) best = dd; } }
      return Math.sqrt(best); };
    const H = new Float32Array(n), SD = new Float32Array(n), H0 = new Float32Array(n);   // (H0: the banks as they were drawn before; only where the paths' tree-free strips lie goes by it, and with them the trees' random numbers)
    for (let k = 0; k < n; k++) {
      let sd = pond[k] ? -sdL[k] : sdW[k];
      if (Math.abs(sd) < 14) { const e = edgeD(G.x0 + (k % G.nx) * c, G.z0 + Math.floor(k / G.nx) * c); if (e < 15) sd = pond[k] ? -e : e; }
      SD[k] = sd;   // (+ on the land, metres to the waterline)
      // the height, from the distance to the water only near its edge: the bed under the water, the bank rising out of it, steep (3 m) beside the
      // circuit, where the verges stay level with the road, gentle (9 m) elsewhere; one slope on both sides of the water's outline, so that the
      // mesh between two nodes meets the water where the outline runs (no teeth along the shore)
      const tgt = dT[k] < 26 ? lerp(-0.03, -0.14, sstep(17, 26, dT[k])) : -0.14;
      const up = (tgt - WL) / lerp(3, 9, sstep(26, 40, dT[k]));   // (the bank's slope)
      H[k] = sd > 0 ? Math.min(tgt, WL + sd * up) : WL + Math.max(-3.55, sd > -4 ? sd * up : -4 * up + (sd + 4) * 0.4);
      H0[k] = sd <= 0 ? WL - 0.35 + Math.max(-3.2, sd * 0.4) : lerp(lerp(WL - 0.35, tgt, sstep(0, 3, sd)), lerp(WL - 0.35, tgt, sstep(0, 9, sd)), sstep(26, 40, dT[k]));
    }
    for (const [d, sd, ang, hw] of T.def.junctions || []) {   // (a junction's mouth: the ground level with the road, the furniture stands on it)
      const a = ang * Math.PI / 180, JO = T.def.junctionOff || 11.5, ct = Math.cos(a) / Math.sin(a), e = hw / Math.sin(a), qa = Math.min(T.w * ct, (T.w + JO) * ct) - e - 4.5, qb = Math.max(T.w * ct, (T.w + JO) * ct) + e + 4.5;
      for (let q = qa - 2; q <= qb + 2; q += 1.5) for (let l = T.w; l <= T.w + JO + 1; l += 1.5) { const p = K.atSf(((T.startS + d + q) % T.len + T.len) % T.len, sd * l), ia = Math.round((p[0] - G.x0) / c), ib = Math.round((p[1] - G.z0) / c);
        for (let ee = -1; ee <= 1; ee++) for (let f = -1; f <= 1; f++) { const kk = (ib + f) * G.nx + ia + ee; if (kk >= 0 && kk < n && SD[kk] > 3) for (const A of [H, H0]) A[kk] = Math.max(A[kk], -0.02); } }
    }
    MG = Object.assign(G, { wet, kind, H, H0, SD, dT, x1: G.x0 + (G.nx - 1) * c, z1: G.z0 + (G.nz - 1) * c });
    return MG;
  }
  function gAt(A, x, z) {   // bilinear lookup in a grid array of MG
    const G = MG, gx = clamp((x - G.x0) / G.c, 0, G.nx - 1.001), gz = clamp((z - G.z0) / G.c, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.nx + i;
    return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + G.nx] * (1 - u) + A[k + G.nx + 1] * u) * v;
  }
  const mtGround = (x, z) => MG ? mtAt(MG.H, x, z) : -0.14;   // the ground mesh's surface
  function mtAt(A, x, z) {   // (a height array on the mesh's two triangles per cell)
    const G = MG;
    if (x < G.x0 || z < G.z0 || x > G.x1 || z > G.z1) return WL - 3;
    const gx = (x - G.x0) / G.c, gz = (z - G.z0) / G.c, i = Math.min(G.nx - 2, Math.floor(gx)), j = Math.min(G.nz - 2, Math.floor(gz)), u = gx - i, v = gz - j, k = j * G.nx + i;
    return u + v <= 1 ? A[k] + u * (A[k + 1] - A[k]) + v * (A[k + G.nx] - A[k]) : A[k + G.nx + 1] + (1 - u) * (A[k + G.nx] - A[k + G.nx + 1]) + (1 - v) * (A[k + 1] - A[k + G.nx + 1]);
  }
  // a convex polygon [[x, z], ...] cut by the half-plane a x + b z + c >= 0
  function mtCut(P, a, b, c) {
    const O = []; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], u = a * p[0] + b * p[1] + c, v = a * q[0] + b * q[1] + c;
      if (u >= 0) O.push(p); if ((u > 0 && v < 0) || (u < 0 && v > 0)) { const t = u / (u - v); O.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
    return O;
  }
  /* a convex polygon laid on the ground: out(points [x, y, z]) for the whole of it where the ground under it is level, else for its piece on each
     triangle of the ground mesh, `up` over it (nothing comes through it, nothing hangs in the air), the part lower than hMin left out (split: in pieces even on level ground) */
  function mtDrape(P, up, hMin, out, split) {
    const G = MG, H = G.H, c = G.c; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const i0 = clamp(Math.floor((x0 - G.x0) / c), 0, G.nx - 2), i1 = clamp(Math.floor((x1 - G.x0) / c), 0, G.nx - 2), j0 = clamp(Math.floor((z0 - G.z0) / c), 0, G.nz - 2), j1 = clamp(Math.floor((z1 - G.z0) / c), 0, G.nz - 2);
    let lo = 1e9, hi = -1e9; for (let j = j0; j <= j1 + 1; j++) for (let i = i0; i <= i1 + 1; i++) { const h = H[j * G.nx + i]; if (h < lo) lo = h; if (h > hi) hi = h; }
    if (!split && hi - lo < 0.012) { out(P.map(p => [p[0], hi + up, p[1]])); return; }
    for (let j = j0; j <= j1; j++) { const zc = G.z0 + j * c, R = mtCut(mtCut(P, 0, 1, -zc), 0, -1, zc + c); if (R.length < 3) continue;
      for (let i = i0; i <= i1; i++) { const xc = G.x0 + i * c, Q = mtCut(mtCut(R, 1, 0, -xc), -1, 0, xc + c); if (Q.length < 3) continue;
        const k = j * G.nx + i, a = H[k], b = H[k + 1], d = H[k + G.nx], e = H[k + G.nx + 1], s = xc + zc + c;
        for (const t of [-1, 1]) { let F = mtCut(Q, t, t, -t * s); if (F.length < 3) continue;
          const gx = (t < 0 ? b - a : e - d) / c, gz = (t < 0 ? d - a : e - b) / c, h0 = (t < 0 ? a : b + d - e) - gx * xc - gz * zc;   // (the triangle's plane)
          if (Math.min(a, b, d, e) < hMin) F = mtCut(F, gx, gz, h0 - hMin); if (F.length < 3) continue;
          let A2 = 0; for (let q = 1; q + 1 < F.length; q++) A2 += Math.abs((F[q][0] - F[0][0]) * (F[q + 1][1] - F[0][1]) - (F[q + 1][0] - F[0][0]) * (F[q][1] - F[0][1]));
          if (A2 > 0.004) out(F.map(p => [p[0], h0 + gx * p[0] + gz * p[1] + up, p[1]])); } } }
  }
  const mtFan = (g, F, col, m) => { const uv = (p) => m ? [p[0] / m, -p[2] / m] : [0, 0];   // (4 corners at a time)
    for (let k = 1; k + 1 < F.length; k += 2) { const q = [F[0], F[k], F[k + 1], F[Math.min(k + 2, F.length - 1)]]; const n0 = g.N.length; g.quadUp(q[0], q[1], q[2], q[3], [col, col, col, col], q.map(uv));
      for (let i = n0; i < g.N.length; i += 3) { g.N[i] = g.N[i + 2] = 0; g.N[i + 1] = 1; } } };   // (one even shade: the ground's facets do not show on it)
  // a flat piece F ([x, y, z] corners) cut along the circuit's barrier: only what lies more than `off` m behind its face is left
  const mtBehind = (near, F, off) => { const E = F.map(p => near(p[0], p[2]).d - off), O = [];
    for (let k = 0; k < F.length; k++) { const q = (k + 1) % F.length, u = E[k], v = E[q]; if (u >= 0) O.push(F[k]); if ((u > 0 && v < 0) || (u < 0 && v > 0)) O.push(F[k].map((w, i) => w + (F[q][i] - w) * u / (u - v))); }
    return O; };
  const mtKind = (x, z) => { const G = MG, i = Math.round((x - G.x0) / G.c), j = Math.round((z - G.z0) / G.c); return i < 0 || j < 0 || i >= G.nx || j >= G.nz ? 3 : G.wet[j * G.nx + i] ? 3 : G.kind[j * G.nx + i]; };

  /* Realizem G (docs/realizem/paket-g.md, docs/proge/montreal.md): the band 8-60 m from the road as tools/proga-podatki.py `cover` measured it
     (ESA WorldCover 2021, 5 m cells, 87 sections of 50 m; the frame of tools/montreal/montreal.json, whose WorldCover in D.lc lies on the
     measured trees with a correlation of 0.98 by section and side, the built-up 0.94, the water 0.99, no shift). Water 22.0 %, bare 2.9 % and
     crops 0.2 % besides these three. Only the hue of the plants moves (World.rastje.MOC); the builder draws no tree more. */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.montreal) {
    World.rastje.MERITVE.montreal = { podnebje: 'Dfb', lat: 45.50178, lon: -73.52325, delez: { drevesa: 0.352, trava: 0.101, pozidano: 0.296 },
      barva: { drevesa: 0x4b4d44, trava: 0x5c5a53, pozidano: 0x65625d }, drevesa: ['sibirski brest', 'pensilvanski jesen', 'zahodni koprivovec', 'vrba'] };
  }

  function buildMontreal(scene, tex, opts) {
    const T = K.T, D = MTL_DATA, def = T.def, N = T.N, w = T.w, ds = T.ds, L = T.len, sStart = T.startS, R = rng(4361);
    const root = new THREE.Group(); scene.add(root);
    mtPrep(T, D);
    const out = { root, dyn: {}, groundH: mtGround, camFloor: (x, z) => Math.max(mtGround(x, z), WL), props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    out.bounds = { minX: MG.x0, maxX: MG.x1, minZ: MG.z0, maxZ: MG.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const dS = (s) => { let d = s - sStart; d = ((d % L) + L) % L; return d > L / 2 ? d - L : d; }, sAt = (d) => (((sStart + d) % L) + L) % L;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, y, T.pz[i] + T.nz[i] * o];
    const atSf = K.atSf;
    const addM = (g, mat, cast, recv) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = recv !== false; m.castShadow = !!cast; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return m; };
    const scen = new K.Chunks(96);   // vertex coloured scenery in 96 m chunks
    // tree / building exclusion (hashed circles) and where the junctions' mouths are
    const eh = new Map(), EHC = 32;
    // (t 1: a thing put up since the trees were scattered, t 2: one since taken away; the trees' random numbers run as if neither had
    // happened (excluded(x, z, true)), so the trees that stand are the ones that stood)
    const exclPush = (x, z, r, t) => { const e = { x, z, r, t: t || 0 }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z, was) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)), skip = was ? 1 : 2; if (!Lc) return false; for (const e of Lc) if (e.t !== skip && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    // the winter has its own trees, car parks, courts and roofs: the world is built again when it comes or goes (render.js worldStale)
    const zima = opts && opts.season === 'winter'; out.season = zima ? 'winter' : 'summer'; out.paintFor = (q) => (q === 'winter' ? 'winter' : 'summer');
    const ctx = { zima, T, D, def, N, w, ds, L, sStart, R, root, out, tex, opts, ownTex, matV, dS, sAt, Pt, atSf, addM, scen, exclPush, excluded };
    ctx.near = mtNear(T);
    const tag = (f, nm) => { const n0 = root.children.length; f(); for (let k = n0; k < root.children.length; k++) if (!root.children[k].name) root.children[k].name = nm; };   // (each part's meshes named after it)
    tag(() => mtGroundMesh(ctx), 'mtGroundMesh');
    tag(() => mtWater(ctx), 'mtWater');
    tag(() => mtRoad(ctx), 'mtRoad');
    tag(() => mtWalls(ctx), 'mtWalls');
    mtLegs(ctx);
    tag(() => mtPits(ctx), 'mtPits');
    tag(() => mtStands(ctx), 'mtStands');
    tag(() => mtBuildings(ctx), 'mtBuildings');
    tag(() => mtRoads(ctx), 'mtRoads');
    tag(() => mtJunctions(ctx), 'mtJunctions');
    let fadeB = null; tag(() => { fadeB = mtBrv(ctx); }, 'mtBrv');
    let fade = null; tag(() => { fade = mtBridges(ctx); }, 'mtBridges');   // (before the trees: none through the ramp)
    tag(() => mtTrees(ctx), 'mtTrees'); mtShade(ctx); MG.H0 = null;
    tag(() => mtBasin(ctx), 'mtBasin');
    tag(() => mtKraj(ctx), 'mtKraj');
    const ships = mtShips(ctx), far = mtFar(ctx);
    out.dyn.ext = (t, car, cam) => { ships(t); far(cam); fade(t, car); fadeB(t, car); };
    tag(() => scen.addTo(root, matV, true, true), 'mtScen');
    if (World.ext.goreRob) tag(() => {   // (the roadside ground for the chase camera: js/world-chase-bt18.js)
      const nq = { i: -1, dd: 0 }, near = (x, z) => { const q = ctx.near(x, z); nq.i = q.i; nq.dd = Math.max(0, q.d); return nq; };
      const slope = (x, z) => Math.hypot(mtGround(x + 3, z) - mtGround(x - 3, z), mtGround(x, z + 3) - mtGround(x, z - 3)) / 6;
      const legs = ctx.legs || [], inLeg = (x, z) => { for (const g of legs) { const dx = x - g.cx, dz = z - g.cz, r = dx * g.ux + dz * g.uz, v = -dx * g.uz + dz * g.ux; if (r > g.r0 - 2 && r < g.rEnd + 4 && Math.abs(v) < g.hw + 3) return true; } return false; };
      const pitRoad = World.api && World.api.pitRoadAt;   // (nothing on the pit road's junctions: tests/browser/pitjoin.test.mjs)
      // nothing on the pit lane either, on the concrete strip behind the pit wall or on the apron in front of the paddock building (mtPits:
      // the bands reach past the pit wall as past any barrier, so tufts, bushes and the lawn's stripes lay on the lane's asphalt): on the
      // pits' side from the pit wall (on the way in and out, where the lane is still coming over, from 2.5 m before the lane's edge) out to
      // 2.5 m past the paved ground (Core Track.pitAt; the junctions themselves: pitRoad above)
      const PD = def.pit, PB = def.pitBld, pitB = PD ? { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 } : null, pSd = PD && PD[0] < 0 ? -1 : 1, pOut = PB ? PB[2] : 0;
      if (PD) for (let d = PD[1]; d <= PD[2]; d += 4) for (const o of [0, pSd * (Math.max(pOut, Math.abs(PD[0]) + 3.5) + 3)]) { const p = atSf(sStart + d, o); pitB.x0 = Math.min(pitB.x0, p[0]); pitB.x1 = Math.max(pitB.x1, p[0]); pitB.z0 = Math.min(pitB.z0, p[1]); pitB.z1 = Math.max(pitB.z1, p[1]); }
      const inPit = (x, z) => { if (!PD || x < pitB.x0 || x > pitB.x1 || z < pitB.z0 || z > pitB.z1) return false;
        const q = ctx.near(x, z); if (q.i < 0) return false; const dl = q.lat * pSd, p = T.pitAt(q.i * ds); if (!p) return false;
        return dl > (p.gap ? w + 0.1 : p.t > 0.999 ? p.wall : Math.max(p.wall, p.lin - 2.5)) && dl < Math.max(p.lout, pOut * p.t) + 2.5; };
      const bad = (x, z) => gAt(MG.SD, x, z) < 4 || (ctx.roadMask && ctx.roadMask(x, z)) || inLeg(x, z) || (pitRoad && pitRoad(x, z, 1.5)) || inPit(x, z);
      const n0 = root.children.length;
      World.ext.goreRob({ excluded, root, out }, 'montreal', { gH: mtGround, slope, lc: mtKind, near, bad });
      out.lise = mtPatches(ctx, n0);
    }, 'mtRob');
    K.crowdFinish(ctx.CR, root, out);
    out.junctionProps = ctx.nJ || 0; out.mg = MG;
    { let m = 1e9; for (let k = 0; k < MG.dT.length; k++) if (MG.SD[k] < 0) m = Math.min(m, MG.dT[k]); out.waterNear = m; }   // (how close the water comes to the centre line)
    return out;
  }

  /* ---- the patches on the lawn (the chosen "lise 1": smaller and nearer the lawn's colour): the roadside ground's flat patches (the
     mower's lighter and darker ones, its stripes, the leaf litter and bare soil: js/world-chase-bt58.js, bt83.js, shared code, left as
     it is) are each drawn in around their own middle and toned towards the lawn, here, after they are built. A patch is a connected
     flat piece wider than 2 m; the tufts, cushions and shrubs stay, and so do the dust and rubber on the asphalt. ---- */
  const MT_PATCH = { k: 0.5, green: 0.96, brown: 0.7 };   // (3rd look round: smaller and nearer still, each corner toned to the lawn under itself)
  function mtPatches(C, n0) {
    const { root, near } = C, st = { zelene: 0, rjave: 0 }, avg = C.tex.grass && C.tex.grass.avgCol || [0.35, 0.53, 0.23];   // (the grass picture's mean colour: the lawn's is this times its vertex colour)
    const ms = []; for (let q = n0; q < root.children.length; q++) root.children[q].traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.geometry && m.position.lengthSq() === 0 && m.parent.position.lengthSq() === 0) ms.push(m); });
    for (const m of ms) {
      const g = m.geometry, P = g.attributes.position, Cc = g.attributes.color; if (!P || !Cc || g.index) continue;
      const nv = P.count, pa = P.array, ca = Cc.array, par = new Int32Array(nv); for (let i = 0; i < nv; i++) par[i] = i;
      const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
      let x0 = 1e9, y0 = 1e9, z0 = 1e9; for (let i = 0; i < nv; i++) { x0 = Math.min(x0, pa[i * 3]); y0 = Math.min(y0, pa[i * 3 + 1]); z0 = Math.min(z0, pa[i * 3 + 2]); }
      const seen = new Map();   // (the corners the triangles share are welded by place: 2 cm)
      for (let i = 0; i < nv; i++) { const key = (Math.round((pa[i * 3] - x0) * 50) * 65536 + Math.round((pa[i * 3 + 2] - z0) * 50)) * 8192 + Math.round((pa[i * 3 + 1] - y0) * 50), j = seen.get(key); if (j == null) seen.set(key, i); else par[find(i)] = find(j); }
      for (let i = 0; i + 2 < nv; i += 3) { par[find(i)] = find(i + 1); par[find(i + 1)] = find(i + 2); }
      const comp = new Map();
      for (let i = 0; i < nv; i++) { const r = find(i), x = pa[i * 3], y = pa[i * 3 + 1], z = pa[i * 3 + 2], l = y - mtGround(x, z); let e = comp.get(r);
        if (!e) comp.set(r, e = { n: 0, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, lo: 1e9, hi: -1e9, sx: 0, sz: 0, r: 0, g: 0, v: [] });
        e.n++; e.v.push(i); e.sx += x; e.sz += z; e.r += ca[i * 3]; e.g += ca[i * 3 + 1];
        if (x < e.x0) e.x0 = x; if (x > e.x1) e.x1 = x; if (z < e.z0) e.z0 = z; if (z > e.z1) e.z1 = z; if (l < e.lo) e.lo = l; if (l > e.hi) e.hi = l; }
      let ch = false;
      for (const e of comp.values()) {
        // (the cushions and tufts behind the barrier: drawn towards the lawn's colour, darker at the foot, so that they grow out of it)
        if (e.hi > 0.12 && e.hi < 1.7 && e.g > 1.05 * e.r && Math.hypot(e.x1 - e.x0, e.z1 - e.z0) < 4) {
          const wd = Math.max(e.x1 - e.x0, e.z1 - e.z0), kh = Math.min(1, 0.3 * wd / e.hi), Nn = g.attributes.normal;   // (the steep ones stood on the lawn as dark cones: no taller than a third of their width, lit more like the lawn)
          if (C.zima) { const x = e.sx / e.n, z = e.sz / e.n, y = mtGround(x, z) - 0.05; for (const i of e.v) { pa[i * 3] = x; pa[i * 3 + 1] = y; pa[i * 3 + 2] = z; } st.blazine = (st.blazine || 0) + 1; ch = true; continue; }   // (under the snow)
          if (Nn) { for (const i of e.v) { const x = Nn.getX(i), y = Nn.getY(i) + 1, z = Nn.getZ(i), l = Math.hypot(x, y, z) || 1; Nn.setXYZ(i, x / l, y / l, z / l); } Nn.needsUpdate = true; }
          if (kh < 1) { for (const i of e.v) { const y = mtGround(pa[i * 3], pa[i * 3 + 2]); pa[i * 3 + 1] = y + (pa[i * 3 + 1] - y) * kh; } e.hi *= kh; }
          const lawn = C.gcol(e.sx / e.n, e.sz / e.n).map((v, q) => v * avg[q]), lm = (lawn[0] + lawn[1] + lawn[2]) / 3;
          for (const i of e.v) { const t = clamp((pa[i * 3 + 1] - mtGround(pa[i * 3], pa[i * 3 + 2])) / Math.max(0.1, e.hi), 0, 1), k = 0.84 + 0.42 * t, cm = (ca[i * 3] + ca[i * 3 + 1] + ca[i * 3 + 2]) / 3 || 1;
            for (let c = 0; c < 3; c++) ca[i * 3 + c] = lerp(ca[i * 3 + c] * Math.min(1.1, lm / cm), lawn[c], 0.55) * k; }
          st.blazine = (st.blazine || 0) + 1; ch = true; continue; }
        if (e.hi > 0.3 || e.lo < -0.3 || Math.hypot(e.x1 - e.x0, e.z1 - e.z0) < 2) continue;
        const cx = e.sx / e.n, cz = e.sz / e.n, green = e.g > 1.25 * e.r;
        if (!green && near(cx, cz).d < 0.3) continue;   // (the dust and the rubber by the asphalt, inside the walls)
        const kc = green ? MT_PATCH.green : MT_PATCH.brown, ks = C.zima ? 0 : MT_PATCH.k;   // (in the winter they lie under the snow: drawn in to nothing)
        for (const i of e.v) { const x = pa[i * 3], z = pa[i * 3 + 2], l = pa[i * 3 + 1] - mtGround(x, z), X = cx + (x - cx) * ks, Z = cz + (z - cz) * ks;
          pa[i * 3] = X; pa[i * 3 + 2] = Z; pa[i * 3 + 1] = mtGround(X, Z) + l;
          const lawn = C.gcol(X, Z).map((v, q) => v * avg[q]);
          for (let c = 0; c < 3; c++) ca[i * 3 + c] += (lawn[c] - ca[i * 3 + c]) * kc; }
        st[green ? 'zelene' : 'rjave']++; ch = true;
      }
      if (ch) { P.needsUpdate = true; Cc.needsUpdate = true; g.computeBoundingSphere(); if (g.boundingBox) g.computeBoundingBox(); }
    }
    return st;
  }

  /* ---- the ground mesh: 256 m chunks of the 4 m grid (cells deep under the water left out), one grass material, the land's kind in its
     vertex colours (soft edges); the car parks, plazas and beaches on top as their own OSM outlines (crisp edges) ---- */
  const KCOL = [[0.68, 0.74, 0.56], [0.52, 0.6, 0.42], [0.66, 0.66, 0.6], [0.6, 0.62, 0.55], [0.86, 0.82, 0.62], [0.62, 0.64, 0.58], [0.7, 0.76, 0.56], [0.67, 0.76, 0.55], [0.72, 0.72, 0.66]];
  function mtGroundMesh(C) {
    const G = MG, mat = new THREE.MeshLambertMaterial({ map: C.tex.grass, vertexColors: true }), grp = new THREE.Group(); C.root.add(grp); C.out.ground = grp;
    const S = 64;   // cells per chunk side (256 m)
    // Realizem G: the measured hue on the plants' colours (the grass, the trees' ground, the gardens and pitches; not the built-up land, car
    // parks, plazas, sand, banks and water), asked from the game's own colours of the open land before any chunk is made
    const PLANT = [1, 1, 0, 0, 0, 0, 1, 1, 0], cell = (x, z) => Math.max(0, Math.min(G.nx - 1, Math.round((x - G.x0) / G.c))) + Math.max(0, Math.min(G.nz - 1, Math.round((z - G.z0) / G.c))) * G.nx;
    const VG = World.rastje ? World.rastje.tla(C.def, { lc: (x, z) => { const k = cell(x, z); return G.wet[k] ? 3 : G.kind[k]; }, dist: (x, z) => G.dT[cell(x, z)],
      gcol: (x, z) => KCOL[G.kind[cell(x, z)]].slice(), avg: (C.tex.grass && C.tex.grass.avgCol || [0.35, 0.53, 0.23]).map(v => v * 255), x0: G.x0, z0: G.z0, x1: G.x1, z1: G.z1 }) : null;
    C.rastjeTla = VG;
    const nodeCol = (gi, gj) => {   // (the ground's colour at a node of the 4 m grid; C.gcol: the same anywhere, for what must melt into the lawn)
      const k = gj * G.nx + gi, x = G.x0 + gi * G.c, z = G.z0 + gj * G.c, h = G.H[k], kd = G.wet[k] ? 3 : G.kind[k];
      const n1 = hash(gi, gj), n2 = 0.92 + 0.16 * Math.sin(x * 0.031 + Math.sin(z * 0.027) * 2) * Math.sin(z * 0.023 + x * 0.007);
      let col = KCOL[kd].map(v => v * n2 * (0.96 + 0.08 * n1));
      if (kd === 0 || kd === 6 || kd === 7) {   // (the park's lawns, 2nd chase pass: paler sun-dried patches, the grass trampled by the fans along the fences)
        const dry = sstep(0.35, 0.9, Math.sin(x * 0.011 + Math.sin(z * 0.017) * 1.7) * Math.sin(z * 0.013 - x * 0.004)) * 0.7, dt = G.dT[k];
        const worn = dt > 7 && dt < 34 ? sstep(7, 11, dt) * sstep(34, 22, dt) * (0.45 + 0.35 * n1) : 0;
        const t = Math.min(0.85, dry + worn), gy = (col[0] + col[1] + col[2]) / 3; col = [lerp(col[0], gy * 1.22, t), lerp(col[1], gy * 1.06, t), lerp(col[2], gy * 0.72, t)];
      } else if (kd === 1) { const lit = sstep(0.55, 0.95, n1) * 0.45; col = [lerp(col[0], 0.6, lit), lerp(col[1], 0.52, lit), lerp(col[2], 0.38, lit)]; }   // (under the maples: leaf litter in the shade)
      if (VG && PLANT[kd]) col = col.map((v, q) => v * VG[q]);
      const sd = G.SD[k]; if (sd < 5) { const t = sstep(5, 0.5, sd); col = [lerp(col[0], 0.72, t), lerp(col[1], 0.69, t), lerp(col[2], 0.6, t)]; }   // (the banks: stony, rip-rap)
      if (h < WL) { const t = sstep(WL, WL - 2, h); col = [lerp(col[0], 0.42, t), lerp(col[1], 0.42, t), lerp(col[2], 0.36, t)]; }
      return col;
    };
    const shade = C.shade = new Float32Array(G.nx * G.nz).fill(1);   // (the soft shade on the ground under the crowns and along the houses' walls, mtShade; until then 1)
    const nodeSh = (gi, gj) => { const c = nodeCol(gi, gj), k = shade[gj * G.nx + gi]; return k < 1 ? c.map(v => v * k) : c; };
    C.gcol = (x, z) => {   // (between the nodes as the mesh's own two triangles show it)
      const u0 = clamp((x - G.x0) / G.c, 0, G.nx - 1.001), v0 = clamp((z - G.z0) / G.c, 0, G.nz - 1.001), i = Math.floor(u0), j = Math.floor(v0), u = u0 - i, v = v0 - j, b = nodeSh(i + 1, j), c = nodeSh(i, j + 1);
      const o = u + v <= 1 ? nodeSh(i, j) : nodeSh(i + 1, j + 1), ko = u + v <= 1 ? 1 - u - v : u + v - 1, kb = u + v <= 1 ? u : 1 - v, kc = u + v <= 1 ? v : 1 - u;
      return [0, 1, 2].map(q => o[q] * ko + b[q] * kb + c[q] * kc);
    };
    for (let cj = 0; cj < G.nz - 1; cj += S) for (let ci = 0; ci < G.nx - 1; ci += S) {
      const ni = Math.min(S, G.nx - 1 - ci), nj = Math.min(S, G.nz - 1 - cj);
      const P = [], Cl = [], U = [], I = [];
      for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) {
        const gi = ci + i, gj = cj + j, x = G.x0 + gi * G.c, z = G.z0 + gj * G.c, col = nodeCol(gi, gj);
        P.push(x, G.H[gj * G.nx + gi], z); Cl.push(col[0], col[1], col[2]); U.push(x / 14, -z / 14);
      }
      const W1 = ni + 1;
      for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
        const a = j * W1 + i, b = a + 1, c = a + W1, d = c + 1;
        if (Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) < WL - 0.6) continue;   // (deep under the water)
        I.push(a, c, b, b, c, d);
      }
      if (!I.length) continue;
      // NIZKA: a 2nd index on the same vertices, every 2nd row and column (8 m), for the chunk when the camera is far from it (the switch at the end);
      // with skirts 3 m deep along its edges, facing out, over the cracks where it meets a fine chunk (the camera on the fine one's side)
      const lo = World.api && World.api.LOD && World.api.LOD.tier === 0, Ic = [], sv = new Map();
      if (lo) {
        const xs = [], zs = []; for (let i = 0; i < ni; i += 2) xs.push(i); xs.push(ni); for (let j = 0; j < nj; j += 2) zs.push(j); zs.push(nj);
        const deep = (i0, j0, i1, j1) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (P[(j * W1 + i) * 3 + 1] >= WL - 0.6) return false; return true; };
        for (let b = 0; b + 1 < zs.length; b++) for (let a = 0; a + 1 < xs.length; a++) { const i0 = xs[a], i1 = xs[a + 1], j0 = zs[b], j1 = zs[b + 1]; if (deep(i0, j0, i1, j1)) continue;
          const A = j0 * W1 + i0, B = j0 * W1 + i1, Cc = j1 * W1 + i0, Dd = j1 * W1 + i1; Ic.push(A, Cc, B, B, Cc, Dd); }
        const low = (u) => { let q = sv.get(u); if (q === undefined) { q = P.length / 3; sv.set(u, q); P.push(P[u * 3], P[u * 3 + 1] - 3, P[u * 3 + 2]); Cl.push(Cl[u * 3], Cl[u * 3 + 1], Cl[u * 3 + 2]); U.push(U[u * 2], U[u * 2 + 1]); } return q; };
        const skirt = (e, out) => { for (let q = 0; q + 1 < e.length; q++) { const u = e[q], v = e[q + 1]; if (Math.max(P[u * 3 + 1], P[v * 3 + 1]) < WL - 0.6) continue; const u2 = low(u), v2 = low(v); if (out) Ic.push(u, v, u2, v, v2, u2); else Ic.push(u, u2, v, v, u2, v2); } };
        skirt(xs, true); skirt(xs.map(i => nj * W1 + i), false); skirt(zs.map(j => j * W1), false); skirt(zs.map(j => j * W1 + ni), true);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
      if (lo) {   // (the skirts shaded as the edge above them)
        const nr = g.attributes.normal; for (const [u, q] of sv) nr.setXYZ(q, nr.getX(u), nr.getY(u), nr.getZ(u));
        const f = g.index, c = new THREE.Uint16BufferAttribute(Ic, 1);
        (C.groundLo || (C.groundLo = [])).push({ g, f, c, x0: G.x0 + ci * G.c, x1: G.x0 + (ci + ni) * G.c, z0: G.z0 + cj * G.c, z1: G.z0 + (cj + nj) * G.c });
      }
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
    }
    // the car parks (asphalt), the plazas (paving) and the beaches (sand): OSM outlines, a few cm over the ground
    const OV = { parking: [C.tex.asphalt, [0.8, 0.8, 0.82], 8], gravel: [C.tex.makadam, [0.79, 0.9, 1.08], 5], pedestrian: [C.tex.paving, [0.95, 0.93, 0.88], 3], plaza: [C.tex.paving, [0.95, 0.93, 0.88], 3], sand: [C.tex.sand, [0.88, 0.88, 0.96], 6], beach: [C.tex.sand, [1.0, 0.95, 0.8], 6] };
    if (C.zima) { OV.gravel[1] = [0.97, 0.97, 0.97]; for (const k of ['sand', 'beach']) { OV[k][0] = C.tex.grass; OV[k][1] = [0.7, 0.72, 0.66]; } }   // (under snow: a picture that render.js's winter turns to snow, a neutral tone on the gravel, whose blue one is there against the brown picture)
    const ov = {}, near = C.near;
    for (const [lu, ring] of C.D.lu) { const cl = lu === 'parking' && mtIs(MT_GRAVEL, ring) ? 'gravel' : lu === 'pitch' && mtIs(MT_COURTS, ring) ? 'sand' : lu, o = OV[cl]; if (!o || ring.length < 3) continue;
      const pts = ring.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
      let tris; try { tris = THREE.ShapeUtils.triangulateShape(pts, []); } catch (e) { continue; }
      const key = cl === 'beach' ? 'sand' : cl === 'plaza' ? 'pedestrian' : cl, g = ov[key] || (ov[key] = new K.Chunks(256, true));
      for (const [a, b, c] of tris) { const A = pts[a], B = pts[b], Cc = pts[c], m = [(A.x + B.x + Cc.x) / 3, (A.y + B.y + Cc.y) / 3];
        const dm = near(m[0], m[1]).d, cut = dm < 0.5 + Math.max(...[A, B, Cc].map(p => Math.hypot(p.x - m[0], p.y - m[1])));   // (cut along the circuit's barrier, not dropped whole)
        mtDrape([[A.x, A.y], [B.x, B.y], [Cc.x, Cc.y]], 0.04, key === 'sand' ? WL + 0.02 : -1.2, F => {
          if (cut) F = mtBehind(near, F, 0.5);
          if (F.length > 2) mtFan(g.get(m[0], m[1]), F, o[1], o[2]); }, cut); }
    }
    for (const k in ov) { const o = OV[k]; ov[k].addTo(grp, new THREE.MeshLambertMaterial({ map: o[0], vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), false, true); }
    // NIZKA: each chunk on its coarse index while its outline lies more than MT_GLOD m from the camera, on its fine one nearer (each frame)
    // and each chunk of concrete walls (mtWalls, C.wallLo) on its coarse geometry while all its wall points lie that far
    const GL = C.groundLo;
    if (GL) { const prev = C.out.dyn.afterCam, D2 = MT_GLOD * MT_GLOD;
      C.out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); if (!cam) return; const x = cam.position.x, z = cam.position.z;
        for (const t of GL) { const dx = Math.max(t.x0 - x, 0, x - t.x1), dz = Math.max(t.z0 - z, 0, z - t.z1), want = dx * dx + dz * dz > D2 ? t.c : t.f; if (t.g.index !== want) t.g.setIndex(want); }
        if (C.wallLo) for (const t of C.wallLo) { let far = true; for (const q of t.pts) if ((q[0] - x) ** 2 + (q[2] - z) ** 2 < D2) { far = false; break; } const want = far ? t.c : t.f; if (t.m.geometry !== want) t.m.geometry = want; } };
    }
  }
  const MT_GLOD = 64;
  /* the soft shade on the ground (3rd look round): the open sky the crowns and the houses' walls take from the lawn round them, on the 4 m
     grid's own corners, in the vertex colours only (nothing more to draw); none inside the circuit's barriers, whose verge is made before */
  const MT_SHADE = { tree: 0.3, wall: 0.24, floor: 0.68 };
  function mtShadeAt(C, x, z, r, a) {
    const G = MG, i0 = Math.max(0, Math.ceil((x - r - G.x0) / G.c)), i1 = Math.min(G.nx - 1, Math.floor((x + r - G.x0) / G.c)), j0 = Math.max(0, Math.ceil((z - r - G.z0) / G.c)), j1 = Math.min(G.nz - 1, Math.floor((z + r - G.z0) / G.c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(G.x0 + i * G.c - x, G.z0 + j * G.c - z) / r; if (d < 1) C.shade[j * G.nx + i] *= 1 - a * (1 - d * d); }
  }
  function mtShade(C) {
    const G = MG, S = C.shade;
    for (let k = 0; k < S.length; k++) if (S[k] < 1) { const x = G.x0 + (k % G.nx) * G.c, z = G.z0 + Math.floor(k / G.nx) * G.c; S[k] = G.wet[k] || C.near(x, z).d < 0.5 ? 1 : Math.max(MT_SHADE.floor, S[k]); }
    for (const m of C.out.ground.children) { const g = m.geometry, P = g.attributes.position, c = g.attributes.color; if (!g.index || !c || m.material.map !== C.tex.grass) continue;
      for (let v = 0; v < P.count; v++) { const q = S[Math.round((P.getZ(v) - G.z0) / G.c) * G.nx + Math.round((P.getX(v) - G.x0) / G.c)]; if (q < 1) c.setXYZ(v, c.getX(v) * q, c.getY(v) * q, c.getZ(v) * q); } }
  }

  /* ---- the water: one plane at the water's level (the river, the seaway, the rowing basin, the lake, the canals: the ground keeps it out where
     it is land), the shore band along the waterline near the island (paler shallows, the foam lapping on the bank). Its colour: a dark grey-green,
     after the satellite's own mean over the water here (tools/montreal/montreal.json, cover: 393e3e), without the shared picture of blue water with
     light lines on it. ---- */
  function mtWater(C) {
    const G = MG, O = { color: 0x2a403c, len: 1.6, amp: 0.55, refl: 0.28, land: 0.45, shal: 0.25, lap: 0.25, plain: true };
    const wm = K.waterMat(C.tex, O), S = 7000, g = new THREE.PlaneGeometry(2 * S, 2 * S, 1, 1); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) - 0.5) * 2 * S / 9, (uv.getY(k) - 0.5) * 2 * S / 9);
    const m = new THREE.Mesh(g, wm); m.position.set((G.x0 + G.x1) / 2, WL, (G.z0 + G.z1) / 2); m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; C.root.add(m);
    C.out.dyn.water = C.tex.water;
    // the shared rules know a water by its picture, and this one has none: no cloud shadows on it (worked out per corner, four of them on 14 km),
    // and none of the shared picnic glades in the woods (js/world-zivali.js; under a pictured plane this wide it never found a free place either)
    wm.userData.noCloud = true; C.out.lifeAvoid = () => true;
    const sd = (x, z) => gAt(G.dT, x, z) > 320 ? 99 : -gAt(G.SD, x, z);   // (the band only along the shores near the circuit: the rest is open water to it)
    for (let z = G.z0; z < G.z1; z += 512) for (let x = G.x0; x < G.x1; x += 512) {   // (in 512 m tiles: culled apart)
      const band = K.shoreBand(x, z, Math.min(G.x1, x + 512), Math.min(G.z1, z + 512), WL + 0.01, sd, 9, { F: 4 }), sh = band && K.addShore(C.root, band, { map: C.tex.water, color: wm.color }, O); if (sh) sh.material.userData.noCloud = true; }   // (the waves' clock from the shared picture)
  }

  /* ---- the circuit: asphalt (the racing line rubbered in, darker in the braking zones), white edge lines, red and white kerbs, the verges
     inside the barriers (grass, or asphalt run-off where the barrier stands far out; the junctions' mouths paved), the start line and the grid ---- */
  // where OpenStreetMap has a rolled kerb (metres after the start, side: 1 right): the bends' insides and the exits' outsides. Drawn only: what
  // the tyres feel stays the shared model's (T.curb)
  const MT_KERBS = [[436, 480, -1], [502, 592, 1], [616, 672, -1], [914, 946, 1], [962, 1006, -1], [978, 1068, 1], [1436, 1490, -1], [1496, 1544, 1],
    [1600, 1640, -1], [2202, 2232, 1], [2246, 2296, -1], [2868, 2930, 1], [2974, 3034, -1], [4094, 4112, 1], [4120, 4146, -1], [4174, 4220, 1]];
  function mtRoad(C) {
    const { T, N, w, ds, tex, Pt, addM } = C, CH = 128, offs = [-w, -w * 2 / 3, -w / 3, 0, w / 3, w * 2 / 3, w], tileL = 8;
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); C.out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), cMat = new THREE.MeshLambertMaterial({ map: tex.curb, vertexColors: true }), gMat = new THREE.MeshLambertMaterial({ map: tex.grass, vertexColors: true });
    C.aMat = aMat; C.lMat = lMat;
    const kerb = [new Uint8Array(N), new Uint8Array(N)];
    for (const [a, b, side] of MT_KERBS) for (let d = a; d <= b; d += 1) kerb[side > 0 ? 1 : 0][T.idx(C.sAt(d))] = 1;
    K.pitKerbs(kerb);   // (none on the pit lane's side where it joins the circuit)
    const rise = (a, i) => { let f = 1; for (const q of [-2, -1, 1, 2]) if (!a[(i + q + N) % N]) f = Math.min(f, Math.abs(q) < 2 ? 0.25 : 0.65); return f; };   // (a kerb rises out of the verge over its first 4 m and sinks into it again)
    const brk = new Float32Array(N);
    for (const c of T.corners) if (c.sev >= 2) for (let k = -60; k <= 6; k++) { const i = (c.i0 + k + N) % N, f = k < -10 ? sstep(-60, -12, k) : sstep(6, -10, k); if (f > brk[i]) brk[i] = f; }
    const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = (0.84 - (0.15 + 0.12 * brk[i]) * Math.exp(-((o - rl) * (o - rl)) / 5)) * (0.96 + 0.06 * Math.sin(i * 0.013)); if (Math.abs(o) > w * 0.92) k -= 0.03; return [k, k, k * 1.02]; };
    const jMouth = C.jm = [new Float32Array(N), new Float32Array(N)];   // per sample: how far the junction mouth paving reaches (0: none)
    for (const [d, sd, ang, hw] of C.def.junctions || []) { const half = hw / Math.max(0.35, Math.sin(ang * Math.PI / 180)) + 4.5;
      for (let q = -half - 3; q <= half + 3; q += ds) { const i = T.idx(C.sAt(d + q)), f = Math.min(sstep(-half - 3, -half, q), sstep(half + 3, half, q)); jMouth[sd > 0 ? 1 : 0][i] = Math.max(jMouth[sd > 0 ? 1 : 0][i], f); } }
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new K.RB(true), gl = new K.RB(), gk = new K.RB(true), gv = new K.RB(true), gp = new K.RB(true);
      let pr = -1, pl = -1; const pk = [-1, -1], pv = [-1, -1], pp = [-1, -1];
      for (let ii = c0; ii <= Math.min(c0 + CH, N); ii++) {
        const i = ii % N, v = ii * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, offs.length - 1); pr = r;
        const wl = [0.94, 0.94, 0.9], l = gl.row([Pt(i, -w + 0.15, 0.034), Pt(i, -w + 0.45, 0.034), Pt(i, w - 0.45, 0.034), Pt(i, w - 0.15, 0.034)], [wl, wl, wl, wl]); if (pl >= 0) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } pl = l;
        for (const side of [-1, 1]) {
          const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br[i] : T.bl[i], kb = kerb[si][i], e0 = w + (kb ? T.curbW : 0);
          if (kb) { const cw = T.curbW, pf = [[w - 0.02, 0.035], [w + 0.14, 0.078], [w + cw - 0.12, 0.085], [w + cw + 0.02, 0.03]], vv = ii * ds / 2, sh = [0.84, 1, 1, 0.78].map(k => [k, k, k]), us = [0, 0.1, 0.92, 1], o = side > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
            const f = rise(kerb[si], i), rk = gk.row(o.map(k => Pt(i, side * pf[k][0], lerp(0.024, pf[k][1], f))), o.map(k => sh[k]), o.map(k => [us[k], vv])); if (pk[si] >= 0) gk.link(pk[si], rk, 0, 3); pk[si] = rk; } else pk[si] = -1;
          // the verge from the kerb (or the edge) to the barrier: grass, paved in the run-offs (the barrier far out) and the junctions' mouths
          const paved = (side > 0 ? T.gravR : T.gravL)[i] && !(jMouth[si][i] > 0.01), ys = -0.02;
          if (!kb) { const vp = [Pt(i, side * w, 0.022), Pt(i, side * (w + 0.7), -0.02)], op = side > 0 ? vp : vp.slice().reverse(), vc = op.map(p => C.gcol(p[0], p[2]));   // (a narrow edge along the asphalt in the colour of the ground beyond it)
            const rv = gv.row(op, vc, op.map(p => [p[0] / 14, -p[2] / 14])); if (pv[si] >= 0) gv.link(pv[si], rv, 0, 1); pv[si] = rv; } else pv[si] = -1;
          if (paved) { const pc = [1.02, 1.02, 1.04], q0 = Pt(i, side * (e0 + 0.05), 0.026), q1 = Pt(i, side * Math.max(e0 + 0.3, bar - 0.3), 0.026), qq = side > 0 ? [q0, q1] : [q1, q0];
            const rp = gp.row(qq, [pc, pc], qq.map(p => [p[0] / 8, -p[2] / 8])); if (pp[si] >= 0) gp.link(pp[si], rp, 0, 1); pp[si] = rp; } else pp[si] = -1;
        }
      }
      addM(gr, aMat); addM(gl, lMat); addM(gk, cMat); addM(gv, gMat); addM(gp, aMat);
    }
    // the start line and the grid
    { const sS = C.sStart, gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wh = [0.93, 0.93, 0.9], Q = (s, o, y) => { const p = C.atSf(s, o); return [p[0], y, p[1]]; };
      gq.quadUp(Q(sS - 0.8, -w, 0.04), Q(sS - 0.8, w, 0.04), Q(sS + 0.8, w, 0.04), Q(sS + 0.8, -w, 0.04), [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      for (let k = 1; k <= 14; k++) { const sb = sS - 9 - (k - 1) * 7.5 + 2.6, lat = (k % 2 === 1 ? -1 : 1) * 3.0;
        gw.quadUp(Q(sb, lat - 1.5, 0.037), Q(sb, lat + 1.5, 0.037), Q(sb + 0.35, lat + 1.5, 0.037), Q(sb + 0.35, lat - 1.5, 0.037), [wh, wh, wh, wh]);
        gw.quadUp(Q(sb - 1.6, lat - 1.5, 0.037), Q(sb + 0.35, lat - 1.5, 0.037), Q(sb + 0.35, lat - 1.25, 0.037), Q(sb - 1.6, lat - 1.25, 0.037), [wh, wh, wh, wh]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat); }
  }

  /* ---- the barriers: concrete walls (the street circuit's blocks, white with a grey foot, the game's own adverts on some), tyre walls round the
     outside of the slow corners, catch fences on poles above them; across a junction's mouth a fence over concrete blocks ---- */
  function mtWalls(C) {
    const { T, N, ds, Pt, addM, tex } = C, side2 = (s) => (s > 0 ? 1 : 0), CH = 128;
    const tyreOn = [new Uint8Array(N), new Uint8Array(N)];
    for (const c of T.corners) { if (c.sev < 3) continue; const i1c = c.i1 < c.i0 ? c.i1 + N : c.i1, si = side2(-c.dir);
      for (let k = c.i0 - 8; k <= i1c + 12; k++) { const ii = ((k % N) + N) % N, bar = si ? T.br[ii] : T.bl[ii]; if (bar > T.w + 6 && !C.jm[si][ii]) tyreOn[si][ii] = 1; } }
    const kindAt = (i, side) => {   // -1 none (the pit lane's way in and out), 1 concrete, 2 tyres
      if (side < 0 && C.def.pit) { if (K.pitOpen(i)) return -1; const p = T.pitAt(i * ds); if (p && p.gap) return -1; }   // (pitOpen: the deceleration and acceleration lanes too)
      return tyreOn[side2(side)][i] ? 2 : 1;
    };
    C.wallKind = kindAt;
    /* the steel guard rail in front of the concrete (def.steelRails [from, to, side], OSM: barrier=guard_rail): its face stands on the line
       the concrete's stood on (the collision edge, T.bl / T.br, is not touched), the concrete and its fence SGAP metres further back */
    const SGAP = 0.55, steel = [new Float32Array(N), new Float32Array(N)];
    for (const [d0, d1, sd] of C.def.steelRails || []) { const n = Math.round((d1 - d0) / ds), i0 = T.idx(C.sAt(d0)); for (let k = 0; k <= n; k++) steel[side2(sd)][(i0 + k) % N] = Math.min(1, k / 2, (n - k) / 2); }
    const back = (i, side) => steel[side2(side)][i] * SGAP;
    C.out.barKind = (i, side) => (steel[side2(side)][i] > 0 ? 0 : kindAt(i, side));   // (Render: what a car that knocks the barrier at sample i on that side breaks grit off, the concrete only; 0 the steel rail)
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), tyMat = new THREE.MeshLambertMaterial({ map: tex.tires, vertexColors: true });
    const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
    const conc = [0.9, 0.9, 0.88], concD = [0.62, 0.62, 0.6], W1 = [1, 1, 1];
    const wallRow = (gr, i, side) => { const bar = (side > 0 ? T.br[i] : T.bl[i]) + back(i, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), o3 = side * (bar + 0.7), dirt = 0.93 + 0.05 * Math.sin(i * 0.37 + side) + 0.04 * hash(i, 5 + side), ft = [0.5 * dirt, 0.49 * dirt, 0.45 * dirt], fc = conc.map(v => v * dirt * 0.95);   // (the foot dirty, the face unevenly weathered) a jersey profile: a sloped foot, the upright face, the top
      let p = [Pt(i, o - side * 0.1, -0.3), Pt(i, o - side * 0.08, 0.12), Pt(i, o + side * 0.12, 0.3), Pt(i, o + side * 0.2, 1.05), Pt(i, o2, 1.05), Pt(i, o3, 0.2)], c = [ft, ft, fc, conc, [0.96, 0.96, 0.94], concD];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    const tyreRow = (gt, i, side, u) => { const bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.1), o2 = side * (bar + 0.9), dk = [0.3, 0.3, 0.32];
      let p = [Pt(i, o, -0.1), Pt(i, o, 0.95), Pt(i, o2, 0.95)], uv = [[u, 0.02], [u, 0.98], [u, 0.98]], c = [W1, W1, dk];
      if (side < 0) { p = p.reverse(); uv = uv.slice().reverse(); c = c.slice().reverse(); }
      return gt.row(p, c, uv); };
    const fence = [new Uint8Array(N), new Uint8Array(N)];
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new K.RB(), gt = new K.RB(true);
      for (const side of [-1, 1]) {
        let prev = -1, pk = -2, acc = c0 * ds;
        for (let ii = c0; ii <= Math.min(c0 + CH, N); ii++, acc += ds) {
          const i = ii % N, k = kindAt(i, side);
          if (prev >= 0 && k !== pk) { if (pk === 2) gt.link(prev, tyreRow(gt, i, side, acc / 3), 0, 2); else if (pk >= 0) gr.link(prev, wallRow(gr, i, side), 0, 5); prev = -1; }
          if (k < 0) { pk = k; continue; }
          const r = k === 2 ? tyreRow(gt, i, side, acc / 3) : wallRow(gr, i, side);
          if (prev >= 0) { if (k === 2) gt.link(prev, r, 0, 2); else gr.link(prev, r, 0, 5); } prev = r; pk = k;
          fence[side2(side)][i] = k;
        }
      }
      // the joints between the 4 m blocks: a dark line down the face and over the top (in the walls' own mesh; not in NIZKA's far one)
      for (const side of [-1, 1]) for (let ii = c0 + (c0 & 1); ii < Math.min(c0 + CH, N - 1); ii += 2) { const i = ii % N, j = ii + 1; if (kindAt(i, side) !== 1 || kindAt(j, side) !== 1) continue;
        const e = 0.075 / ds, b = (side > 0 ? T.br[i] : T.bl[i]) + back(i, side), b1 = (side > 0 ? T.br[j] : T.bl[j]) + back(j, side), jc = [0.4, 0.4, 0.38], at = (f, o, y) => { const A = Pt(i, side * (b + o), y), B = Pt(j, side * (b1 + o), y); return [lerp(A[0], B[0], f), y, lerp(A[2], B[2], f)]; };
        const L = [[0.205, 0.3], [0.285, 1.058], [0.5, 1.058]], ra = gr.row(L.map(q => at(0, q[0], q[1])), [jc, jc, jc]), rb = gr.row(L.map(q => at(e, q[0], q[1])), [jc, jc, jc]); if (side > 0) gr.link(ra, rb, 0, 2); else gr.link(rb, ra, 0, 2); }
      const mr = addM(gr, rMat, true); addM(gt, tyMat, true);
      if (mr && World.api && World.api.LOD && World.api.LOD.tier === 0) {   // NIZKA: far off, the concrete on every 4th sample (C.wallLo, the switch at the end of mtGroundMesh)
        const gc = new K.RB(), e = Math.min(c0 + CH, N), pts = [];
        for (const side of [-1, 1]) { let prev = -1, pk = -2;
          for (let ii = c0; ii <= e; ii++) { const i = ii % N, k = kindAt(i, side);
            if (!(ii & 3)) pts.push(Pt(i, side * (side > 0 ? T.br[i] : T.bl[i]), 0));
            if (prev >= 0 && k !== pk) { if (pk === 1) gc.link(prev, wallRow(gc, i, side), 0, 5); prev = -1; }
            if (k !== 1) { pk = k; continue; }
            if ((ii & 3) && ii < e && prev >= 0 && kindAt((ii + 1) % N, side) === 1) continue;
            const r = wallRow(gc, i, side); if (prev >= 0) gc.link(prev, r, 0, 5); prev = r; pk = k; } }
        if (!gc.empty) { const t = { m: mr, f: mr.geometry, c: gc.geometry(), pts }; (C.wallLo || (C.wallLo = [])).push(t); (C.out.seasonGeos || (C.out.seasonGeos = [])).push([t.f, rMat], [t.c, rMat]);   // (the season paints the shape not shown just then too)
          // the world let go (Render's buildWorld frees the one shape the mesh has just then): the other one too, else one a chunk stayed on the GPU after every visit
          let gone = false; const free = () => { if (gone) return; gone = true; t.f.dispose(); t.c.dispose(); }; t.f.addEventListener('dispose', free); t.c.addEventListener('dispose', free); }
      }
    }
    // the places round the track on the concrete walls (Tex.krajiTex: 4 m boards), where the wall runs straight along the road
    { const sb = new K.Chunks(192, true);
      for (const side of [-1, 1]) for (let i = 0, n = 0; i + 2 <= N; i += 2) {
        const j = (i + 2) % N, bar = side > 0 ? T.br : T.bl; if (kindAt(i, side) !== 1 || kindAt(j, side) !== 1 || Math.abs(bar[i] - bar[j]) > 0.3 || steel[side2(side)][i] || steel[side2(side)][j] || C.jm[side2(side)][i] > 0 || (i >> 1) % 5 > 2) continue;
        const k = (n++ * 3 + (side > 0 ? 1 : 0)) % 8, u0 = (k % 2) * 0.5, v1 = 1 - Math.floor(k / 2) * 0.25, o = (ii) => side * (bar[ii] + 0.32);
        const A = Pt(i, o(i), 0.32), B = Pt(j, o(j), 0.32), Cq = Pt(j, o(j), 1.0), Dq = Pt(i, o(i), 1.0), uL = side < 0 ? u0 : u0 + 0.5, uR = side < 0 ? u0 + 0.5 : u0;
        sb.get(A[0], A[2]).quadO(A, B, Cq, Dq, W1, Pt(i, side * (bar[i] + 2), 0.6), [[uL, v1 - 0.25], [uR, v1 - 0.25], [uR, v1], [uL, v1]]); }
      sb.addTo(C.root, new THREE.MeshLambertMaterial({ map: Tex.krajiTex(T.def) }), false, true); }
    // catch fences on the walls (and taller behind the tyre walls)
    const fg = new K.Chunks(192, true);
    for (const side of [-1, 1]) {
      const fc = fence[side2(side)], bar = side > 0 ? T.br : T.bl; let acc = 0;
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N; if (!fc[i] || !fc[j]) { acc += ds; continue; }
        const e = fc[i] === 2 ? 1.2 : 0.55, top = fc[i] === 2 ? 4.4 : 3.6, Q = (ii, y) => Pt(ii, side * (bar[ii] + back(ii, side) + e), y);
        const u0 = acc / 2.5, u1 = (acc + ds) / 2.5, ins = Q(i, 1); ins[0] += T.nx[i] * side * 3; ins[2] += T.nz[i] * side * 3;
        fg.get(ins[0], ins[2]).quadO(Q(i, 1.0), Q(j, 1.0), Q(j, top), Q(i, top), W1, ins, [[u0, 0], [u1, 0], [u1, (top - 1) / 2.5], [u0, (top - 1) / 2.5]]);
        if (i % 2 === 0) { const p = Q(i, 0); box(C.scen.get(p[0], p[2]), p[0], 0.9, p[2], 0.09, top - 0.8, 0.09, T.hd[i], [0.55, 0.56, 0.58]); }
        acc += ds;
      }
    }
    fg.addTo(C.root, fMat, false, true);
    // the steel rail: a W-beam on posts 4 m apart (its height, 0.75 m, and the profile: the usual rail, not in the sources), its two ends led back to the concrete
    { const W = [[0.17, 0.42], [0.09, 0.5], [0.17, 0.585], [0.09, 0.67], [0.17, 0.75], [0.24, 0.75]], S1 = [0.74, 0.76, 0.78], S2 = [0.56, 0.58, 0.61];
      for (const [d0, d1, sd] of C.def.steelRails || []) { const n = Math.round((d1 - d0) / ds), i0 = T.idx(C.sAt(d0)), bar = sd > 0 ? T.br : T.bl;
        for (let k = 0; k < n; k++) { const i = (i0 + k) % N, j = (i + 1) % N, e0 = k ? 0 : 0.4, e1 = k + 1 < n ? 0 : 0.4, ins = Pt(i, sd * (bar[i] + 3), 0.3), g = C.scen.get(ins[0], ins[2]);
          for (let q = 0; q < 5; q++) g.quadO(Pt(i, sd * (bar[i] + W[q][0] + e0), W[q][1]), Pt(j, sd * (bar[j] + W[q][0] + e1), W[q][1]), Pt(j, sd * (bar[j] + W[q + 1][0] + e1), W[q + 1][1]), Pt(i, sd * (bar[i] + W[q + 1][0] + e0), W[q + 1][1]), q === 4 ? S1 : q % 2 ? S1 : S2, ins);
          if (k && k % 2 === 0) { const p = Pt(i, sd * (bar[i] + 0.31), 0); box(g, p[0], -0.2, p[2], 0.1, 0.92, 0.14, T.hd[i], S2); } } } }
    // the wall at the exit of the last chicane (right, -205 .. -135 m): white, the province's greeting painted on it in blue
    { const bt = mtBoardTex(C, ['BIENVENUE AU QUÉBEC'], '#f2f2ee', '#1d4f9e', null, 1024, 64);
      for (const [d, wd] of [[-186, 22], [-160, 22]]) { const s = C.sAt(d), i = T.idx(s), o = T.br[i] + 0.33, x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
        const m = mtPlane(C, bt, x, 0.3, z, wd, 0.62, Math.atan2(-T.nz[i], -T.nx[i])); m.castShadow = false; } }
  }

  /* ---- a canvas text board (a texture of its own): text on a colour, an edge stripe ---- */
  function mtBoardTex(C, lines, bg, fg, stripe, W, H) {
    const c = document.createElement('canvas'); c.width = W || 512; c.height = H || 128; const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); if (stripe) { x.fillStyle = stripe; x.fillRect(0, c.height - 10, c.width, 10); x.fillRect(0, 0, c.width, 5); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach((t, k) => { const px = Math.round(c.height * (lines.length > 1 ? 0.34 : 0.56)); x.font = '900 ' + px + 'px Arial, sans-serif'; x.fillText(t, c.width / 2, c.height * (k + 0.55) / lines.length, c.width - 24); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return C.ownTex(t);
  }
  function mtPlane(C, map, x, y, z, W, H, yaw, both) {   // an upright textured board (bottom centre x, y, z) facing along yaw
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map, side: both ? THREE.DoubleSide : THREE.FrontSide }));
    m.position.set(x, y + H / 2, z); m.rotation.y = Math.PI / 2 - yaw; m.castShadow = true; m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; C.root.add(m); return m;
  }

  /* ---- the pit lane on the left of the straight (Core.Track.pitAt, def.pit[0] < 0: sd -1, its offsets measured to the left): the lane and its lines, the apron, the
     teams' stands on the strip behind the pit wall, the crews' boxes (out.pitBoxes: their frames mirrored, so the renderer's crews work to the
     left), the paddock building on its OSM outline (garages open to the lane, two glazed floors over them, a roof terrace), the start gantry ---- */
  const TEAM = [[0.86, 0.1, 0.12], [0.12, 0.16, 0.36], [0.16, 0.46, 0.3], [0.96, 0.52, 0.1], [0.94, 0.94, 0.92], [0.14, 0.14, 0.16], [0.16, 0.36, 0.8], [0.1, 0.62, 0.72], [0.96, 0.78, 0.12], [0.55, 0.26, 0.7], [0.4, 0.42, 0.46], [0.7, 0.1, 0.1], [0.2, 0.3, 0.55]];
  function mtPits(C) {
    const { T, def, ds, sStart, out, scen, atSf, addM, exclPush } = C, PD = def.pit; if (!PD) return;
    const sg = PD[0] < 0 ? -1 : 1, [pq0, pq1] = def.pitRow, PB = def.pitBld, lMat = C.lMat, aMat = C.aMat;
    const at = (s, o, y) => { const p = atSf(s, sg * o); return [p[0], y, p[1]]; };   // (o: metres out towards the pits)
    const gl = new GB(true), gp = new GB(), one = [1, 1, 1], wl = [0.95, 0.95, 0.94], apC = [0.8, 0.81, 0.78];
    const quad = (g, s0, s1, o0, o1, o2, o3, y, c, uv) => { const A = at(s0, o0, y), B = at(s0, o1, y), Cq = at(s1, o2, y), Dq = at(s1, o3, y); g.quadUp(A, B, Cq, Dq, [c, c, c, c], uv ? [A, B, Cq, Dq].map(p => [p[0] / 8, -p[2] / 8]) : undefined); };
    for (let q = PD[1]; q < PD[2]; q += 2) {
      const s0 = sStart + q, s1 = s0 + 2, pi = T.pitAt(s0), pj = T.pitAt(s1); if (!pi || !pj) continue;
      const oi = pi.o, oj = pj.o;
      quad(gl, s0, s1, oi - 3.5, oi + 3.5, oj + 3.5, oj - 3.5, 0.024, one, true);
      quad(gp, s0, s1, oi + 3.18, oi + 3.36, oj + 3.36, oj + 3.18, 0.033, wl);
      if (((q / 2) | 0) % 2 === 0) quad(gp, s0, s1, oi - 3.36, oi - 3.18, oj - 3.18, oj - 3.36, 0.033, wl);
      if (pi.t > 0.999 && pj.t > 0.999) { quad(gp, s0, s1, pi.wall + 0.45, oi - 3.5, oj - 3.5, pj.wall + 0.45, 0.022, [0.72, 0.72, 0.7]);   // (the strip behind the pit wall: concrete)
        quad(gp, s0, s1, oi + 3.5, PB[2], PB[2], oj + 3.5, 0.022, apC); if ((q - PD[1]) % 20 === 0) quad(gp, s0, s1, oi + 3.5, oi + 3.7, oj + 3.7, oj + 3.5, 0.03, wl); }
      else if (pi.t > 0.05) quad(gl, s0, s1, oi + 3.5, Math.max(oi + 3.6, PB[2] * pi.t), Math.max(oj + 3.6, PB[2] * pj.t), oj + 3.5, 0.02, one, true);   // (the way in and out: asphalt out to the building line)
      if ((q - PD[1]) % 6 === 0) { const p = atSf(s0, sg * (oi + 2)); exclPush(p[0], p[1], 9.5); }   // (no trees in the lane, on its strip or apron; counted from PD[1], which is odd here: q % 6 was never 0)
    }
    K.pitJunction(gl, gp, null);   // the deceleration and acceleration lanes, the gores (in the lane's meshes; the ground flat)
    // the 80 km/h line across the lane at its two ends
    for (const q of [PD[1] + 45, PD[2] - 34]) { const p = T.pitAt(sStart + q); if (p) quad(gp, sStart + q, sStart + q + 0.4, p.o - 3.4, p.o + 3.4, p.o + 3.4, p.o - 3.4, 0.036, wl); }
    // the crews' boxes (13, 10 m apart), the dividers, the player's box (out.pitBox)
    const kb = (g, s, o, y, sx, sy, sz, col, top) => { const [x, z, hd] = atSf(s, sg * o); box(g, x, y, z, sx, sy, sz, hd, col, top); };
    let nb = 0;
    for (let q = pq0, k = 0; q <= pq1; q += 10, k++) {
      const s0 = sStart + q, i = T.idx(s0 + 5), p = T.pitAt(s0); if (!p || p.t < 0.999) continue;
      const base = p.o + 3.5, tx = T.tx[i], tz = T.tz[i], nx = T.nx[i] * sg, nz = T.nz[i] * sg, mine = Math.abs(q + 5 - PD[3]) < 1, tc = TEAM[k % TEAM.length];
      quad(gp, s0 - 0.09, s0 + 0.09, base, PB[2], PB[2], base, 0.034, wl);
      const oc = atSf(s0 + 5, 0);
      if (mine) { const sb = s0 + 5, lo = p.o, bp = T.bayPose(PD[3]);   // (the car stops at the edge of the shallow apron, parked straight: Core Track.bayDim, def.pitApron; mirrored to the left, sg)
        out.pitBox = { s: sb, x: oc[0] + nx * (base + 4), z: oc[1] + nz * (base + 4), hd: T.hd[i], tx, tz, nx, nz, lane: lo, wallO: p.wall, apron0: base, garage0: PB[2], stop: atSf(sb, bp.o * sg), stopO: bp.o, stopA: sg * bp.a }; }
      (out.pitBoxes = out.pitBoxes || []).push({ k: nb++, s: s0 + 5, ox: oc[0], oz: oc[1], tx, tz, nx, nz, hd: T.hd[i], base, lane: p.o, wall: p.wall, team: tc, mine, y: 0 });
      out.pitBoxes[out.pitBoxes.length - 1].gar = { band: [PB[2] - 0.14, 3.5, 4.0, 4.7], wall: [PB[2] + 13, 0.05, 4.15, 4.74], jamb: [PB[2], 4.88, 0.24, 3.4], road: 'band wall jamb' };   // (its garage below, for the renderer's team colours: the band, the back wall, the side walls' fronts, all built along the road)
      // the team's stand on the pit wall strip: a desk with screens under a roof in the team's colour, chairs
      const g = scen.get(oc[0], oc[1]), wv = p.wall;
      kb(g, s0 + 5, wv + 0.8, 0.96, 2.5, 0.06, 1.0, [0.3, 0.31, 0.34], [0.36, 0.37, 0.4]);
      for (const la of [-1.18, 1.18]) for (const lw of [0.35, 1.2]) kb(g, s0 + 5 + la, wv + lw, 0, 0.07, 0.96, 0.07, [0.22, 0.22, 0.24]);
      kb(g, s0 + 5, wv + 0.4, 1.02, 2.1, 0.42, 0.06, [0.07, 0.07, 0.08]);
      for (const sa of [-0.62, 0.62]) {   // the two chairs, under those who sit at the desk (js/render.js: 1.5 m past the wall's line): a seat, a low back, four legs
        kb(g, s0 + 5 + sa, wv + 1.5, 0.45, 0.44, 0.05, 0.42, [0.2, 0.22, 0.26], [0.3, 0.32, 0.37]); kb(g, s0 + 5 + sa, wv + 1.72, 0.45, 0.44, 0.45, 0.04, [0.2, 0.22, 0.26], [0.3, 0.32, 0.37]);
        for (const la of [-0.19, 0.19]) for (const lw of [1.32, 1.69]) kb(g, s0 + 5 + sa + la, wv + lw, 0, 0.04, 0.45, 0.04, [0.24, 0.25, 0.27]);
      }
      for (const pa of [-1.2, 1.2]) kb(g, s0 + 5 + pa, wv + 0.25, 0, 0.08, 2.5, 0.08, [0.25, 0.26, 0.28]);
      kb(g, s0 + 5, wv + 0.9, 2.5, 2.7, 0.07, 1.6, [0.22, 0.23, 0.26], tc);
    }
    { const pbs = out.pitBoxes; T.pitStands = null;
      if (pbs && pbs.length) T.pitStands = [C.dS(pbs[0].s) - 1.35, C.dS(pbs[pbs.length - 1].s) + 1.35]; }
    addM(gl, aMat); addM(gp, lMat);
    // the sign at the pit entry: an arrow and the 80 (no words), 2 m beyond the pit lane's outer edge on its side (pitAt().o: the lane's centre, a distance)
    { const sE = sStart + PD[1] + 22, pE = T.pitAt(sE); if (pE) { const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 160; const x2 = c2.getContext('2d');
      x2.fillStyle = '#1f3f8c'; x2.fillRect(0, 0, 256, 160); x2.strokeStyle = '#f4f1ec'; x2.lineWidth = 7; x2.strokeRect(5, 5, 246, 150); x2.fillStyle = '#f4f1ec';
      x2.beginPath(); x2.moveTo(70, 30); x2.lineTo(24, 64); x2.lineTo(70, 98); x2.lineTo(70, 76); x2.lineTo(120, 76); x2.lineTo(120, 52); x2.lineTo(70, 52); x2.closePath(); x2.fill();
      x2.beginPath(); x2.arc(190, 80, 46, 0, TAU); x2.fill(); x2.strokeStyle = '#c8261f'; x2.lineWidth = 11; x2.beginPath(); x2.arc(190, 80, 40, 0, TAU); x2.stroke();
      x2.fillStyle = '#16171a'; x2.font = '900 44px Arial, sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText('80', 190, 82);
      const [x, z] = atSf(sE, sg * (pE.o + 5.5)), i = T.idx(sE), hd = Math.atan2(-T.tz[i], -T.tx[i]);
      mtPlane(C, C.ownTex(new THREE.CanvasTexture(c2)), x, 1.8, z, 3.2, 2.0, hd); for (const q2 of [-1.2, 1.2]) box(scen.get(x, z), x + Math.cos(hd + Math.PI / 2) * q2, 0, z + Math.sin(hd + Math.PI / 2) * q2, 0.14, 2.0, 0.14, 0, [0.6, 0.62, 0.64]); } }

    /* the paddock building: 326 m along the lane (OSM), its front 22.2 m from the centre line; ground floor garages every 10 m (the crews'
       open, team colours inside; the rest behind grey shutters). Above it as the building of 2019 is described (its builders' and the park's own
       pages) and as an openly licensed photograph of its covered corner shows it (docs/proge/montreal.md): three storeys of concrete slabs, on
       the second and the third open lounges without outer walls, their tiers of seats facing the lane behind glass railings, and over them one
       timber roof of glued- and cross-laminated wood, its beams in triangles, out to the first row of seats (80,000 sq ft = 7,430 m2: 22.8 m
       deep on 326 m). The wood shows from below alone: the roof's edge is a tall band of white panels. It stands on white tapered steel tubes,
       in pairs from one foot (a V across the building) that lean over both floors, more than 12 m apart. The heights are measured on that
       photograph with its railing taken as 1.07 m: the third floor 4.5 m over the second, 3.5 m clear under the beams, the band 1.4 m, the
       slab's edge 0.65 m (the second floor's own height is as before). The pit side itself is on no picture we have: that the pairs stand here
       too, the number of rows and the triangles' size are simplified. The roof's top keeps its light tone (none is given). */
    const WH = [0.93, 0.93, 0.91], WT = [0.8, 0.8, 0.82], GLS = [0.42, 0.56, 0.68], GLD = [0.34, 0.47, 0.6], SH = [0.72, 0.74, 0.77], F0 = PB[2], BK = PB[3];
    const face = (g, s0, s1, o, y0, y1, col) => { const A = at(s0, o, y0), B = at(s1, o, y0), Cq = at(s1, o, y1), Dq = at(s0, o, y1), m = at((s0 + s1) / 2, o + 1, (y0 + y1) / 2); g.quadO(A, B, Cq, Dq, col, m); };
    const slab = (g, s0, s1, o0, o1, y0, y1, col, top) => {   // a block along the track between offsets o0 .. o1 (towards the pits), s0 .. s1
      const P8 = [at(s0, o0, y0), at(s1, o0, y0), at(s1, o1, y0), at(s0, o1, y0), at(s0, o0, y1), at(s1, o0, y1), at(s1, o1, y1), at(s0, o1, y1)], m = at((s0 + s1) / 2, (o0 + o1) / 2, (y0 + y1) / 2);
      for (const [a, b, c, d, cc] of [[0, 1, 5, 4, col], [1, 2, 6, 5, col], [2, 3, 7, 6, col], [3, 0, 4, 7, col], [4, 5, 6, 7, top || col]]) g.quadO(P8[a], P8[b], P8[c], P8[d], cc, m); };
    const CON = [0.76, 0.76, 0.74], FLR = [0.6, 0.6, 0.59], SEAT = [0.52, 0.55, 0.59], STL = [0.88, 0.88, 0.87], PANE = [0.5, 0.72, 0.85], glass = new GB(), WD = [0.9, 0.6, 0.45];
    const WDU = [1.2, 0.8, 0.62], WDB = [1.6, 1.12, 0.9], CONU = [1.25, 1.18, 1.9];   // (what faces down, over 1: the light from below is dim)
    const flat = (g, s0, s1, o0, o1, y, col, up) => g.quadO(at(s0, o0, y), at(s1, o0, y), at(s1, o1, y), at(s0, o1, y), col, at((s0 + s1) / 2, (o0 + o1) / 2, y - up));   // (a floor's or a roof's top, or its underside: up -1)
    const back = (g, s0, s1, o, y0, y1, col) => g.quadO(at(s0, o, y0), at(s1, o, y0), at(s1, o, y1), at(s0, o, y1), col, at((s0 + s1) / 2, o - 1, (y0 + y1) / 2));
    const end = (g, s, o0, o1, y0, y1, col, inn) => g.quadO(at(s, o0, y0), at(s, o1, y0), at(s, o1, y1), at(s, o0, y1), col, at(s + inn, (o0 + o1) / 2, (y0 + y1) / 2));
    const bar = (g, A, B, w, h, col, und) => {   // a beam from A to B (its underside's middle line): two sides and the underside
      const dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1, px = -dz / l * w / 2, pz = dx / l * w / 2, m = [(A[0] + B[0]) / 2, A[1] + h / 2, (A[2] + B[2]) / 2], v = (P, k, y) => [P[0] + px * k, P[1] + y, P[2] + pz * k];
      for (const k of [1, -1]) g.quadO(v(A, k, 0), v(B, k, 0), v(B, k, h), v(A, k, h), col, m); g.quadO(v(A, 1, 0), v(B, 1, 0), v(B, -1, 0), v(A, -1, 0), und, m); };
    const crewQ = new Set(); for (let q = pq0; q <= pq1; q += 10) crewQ.add(q);
    for (let q = pq0 - Math.floor((pq0 - PB[0]) / 10) * 10; q < PB[1] - 1; q += 10) {   // (the bays line up with the crews' boxes: the crews' garages open, each behind its box)
      const s0 = sStart + q, s1 = s0 + 10, mid = atSf(s0 + 5, sg * (F0 + 8)), g = scen.get(mid[0], mid[1]), crew = crewQ.has(q), k = crew ? ((q - pq0) / 10) | 0 : 0;
      slab(g, s0, s1, F0, F0 + 13, 4.2, 4.6, WH, WT);                                   // the ground floor's ceiling
      face(g, s0, s1, F0 + 13, 0, 4.2, crew ? TEAM[k % TEAM.length].map(v => v * 0.8 + 0.1) : [0.5, 0.52, 0.55]);   // the garage's back wall
      for (const e of [0.12, 9.88]) slab(g, s0 + e - 0.12, s0 + e + 0.12, F0, F0 + 13, 0, 4.2, WH);   // side walls
      slab(g, s0, s1, F0 - 0.1, F0 + 0.3, 3.4, 4.2, WH);                               // the header over the door
      if (crew) { slab(g, s0 + 0.3, s1 - 0.3, F0 - 0.14, F0 - 0.1, 3.5, 4.0, TEAM[k % TEAM.length]); slab(g, s0 + 0.3, s1 - 0.3, F0, F0 + 13, 0.0, 0.04, [0.44, 0.46, 0.49], [0.5, 0.52, 0.55]);
        for (const ca of [1.3, 8.7]) slab(g, s0 + ca - 0.55, s0 + ca + 0.55, F0 + 11.8, F0 + 12.6, 0, 1.0, [0.2, 0.21, 0.24]); }
      else { face(g, s0 + 0.25, s1 - 0.25, F0 + 0.3, 0, 3.4, SH); for (let y = 0.4; y < 3.3; y += 0.5) face(g, s0 + 0.25, s1 - 0.25, F0 + 0.29, y, y + 0.05, [0.6, 0.62, 0.65]); }
      slab(g, s0, s1, F0 + 13, BK, 0, 4.6, [0.84, 0.84, 0.82], WT);                     // the back half of the ground floor (offices)
      // floors 2 and 3: the slab's edge, the lounge open to the front (a glazed wall 9 m in), three tiers of seats behind a glass railing
      const e0 = q < PB[0] + 10, e1 = q + 10 >= PB[1] - 1;   // (a wall across the building only at its two ends)
      const belt = (o0, o1, y0, y1, col, tp, bk) => { face(g, s0, s1, o0, y0, y1, col); flat(g, s0, s1, o0, o1, y1, tp || col, 1); if (bk !== 0) back(g, s0, s1, o1, y0, y1, bk || col);
        if (e0) end(g, s0, o0, o1, y0, y1, col, 1); if (e1) end(g, s1, o0, o1, y0, y1, col, -1); };
      belt(F0, BK, 8.45, 9.1, WH, FLR); for (const [o0, o1, y] of [[F0, F0 + 9, 8.45], [BK - 0.5, BK, 8.45], [BK - 3.4, BK - 2.7, 12.6]]) flat(g, s0, s1, o0, o1, y, CONU, -1);
      for (const y of [9.05, 13.95]) flat(g, s0 + (e0 ? 0.3 : 0), s1 - (e1 ? 0.3 : 0), F0 + 0.3, F0 + 12, y, CONU, -1);   // (never seen: they shade the beams and the glazing right under the slab and the deck)
      for (const [y, o1] of [[4.6, BK - 0.5], [9.1, BK - 3.4]]) {
        belt(F0 + 9, o1, y, y < 5 ? 8.45 : 12.6, GLD, GLD, GLS);
        for (let r = 0; r < 3; r++) { const o = F0 + 0.5 + r * 0.85, yr = y + r * 0.42;
          if (r) face(g, s0, s1, o - 0.1, yr - 0.42, yr, CON);
          flat(g, s0, s1, o - 0.1, o + (r < 2 ? 0.75 : 1.6), yr + 0.01, FLR, 1);
          face(g, s0 + 0.5, s1 - 0.5, o + 0.2, yr, yr + 0.42, SEAT); flat(g, s0 + 0.5, s1 - 0.5, o + 0.2, o + 0.6, yr + 0.42, SEAT, 1); face(g, s0 + 0.5, s1 - 0.5, o + 0.6, yr + 0.42, yr + 0.82, SEAT); }
        back(g, s0, s1, F0 + 3.8, y, y + 0.84, CON);
        for (const [e, s, inn] of [[e0, s0, 1], [e1, s1, -1]]) if (e) {   // the building's two ends: the tiers' side, the railing round the corner
          for (const r of [1, 2]) end(g, s + inn * 0.06, F0 + 0.4 + r * 0.85, F0 + 3.8, y + (r - 1) * 0.42, y + r * 0.42, CON, inn);
          end(glass, s, F0 + 0.06, F0 + 9, y, y + 1.02, PANE, inn); end(g, s, F0 + 0.06, F0 + 9, y + 1.02, y + 1.07, STL, inn); }
        face(glass, s0, s1, F0 + 0.06, y, y + 1.02, PANE); face(g, s0, s1, F0 + 0.06, y + 1.02, y + 1.07, STL);
      }
      // the roof: its edge a band of white panels, inside it the deck's underside and the beams in triangles, of wood
      belt(F0 - 0.1, BK - 2.7, 12.6, 14.0, WH, [0.86, 0.87, 0.88]); back(g, s0, s1, F0 + 0.1, 12.6, 13.5, WT); flat(g, s0 + (e0 ? 0.2 : 0), s1 - (e1 ? 0.2 : 0), F0 + 0.1, F0 + 9, 13.5, WDU, -1); face(g, s0, s1, F0 + 9, 12.6, 13.5, GLD);
      if (e0) end(g, s0 + 0.2, F0 + 0.1, F0 + 9, 12.6, 13.5, WT, -1); if (e1) end(g, s1 - 0.2, F0 + 0.1, F0 + 9, 12.6, 13.5, WT, 1);
      // the deck's top: the joints of its sheets (5 m apart, one along the middle) and a drain on every third bay. An estimate: no picture shows it
      for (const u of [2.5, 7.5]) flat(g, s0 + u - 0.05, s0 + u + 0.05, F0 + 0.35, BK - 3.1, 14.03, [0.66, 0.67, 0.69], 1);
      for (const o of [F0 + 0.3, (F0 + BK) / 2 - 1.4, BK - 3.1]) flat(g, s0, s1, o - 0.06, o + 0.06, 14.03, [0.66, 0.67, 0.69], 1);
      if (Math.round((q - pq0) / 10) % 3 === 0) slab(g, s0 + 4.3, s0 + 5.7, BK - 7.2, BK - 5.4, 14, 14.7, [0.74, 0.76, 0.78], [0.66, 0.68, 0.7]);
      for (const [u, v] of [[0, 5], [10, 5]]) bar(g, at(s0 + (e0 && !u ? 0.35 : e1 && u ? 9.65 : u), F0 + 0.1, 12.6), at(s0 + v, F0 + 8.9, 12.6), 0.26, 0.9, WD, WDB);
      exclPush(mid[0], mid[1], 16);
    }
    // the roof's columns: tapered tubes, thickest in the middle; from a foot behind the second floor's seats one leans out to the roof's edge, one in
    for (let n = Math.round((PB[1] - PB[0]) / 13), k = 0; k < n; k++) { const s = sStart + PB[0] + (PB[1] - PB[0]) * (k + 0.5) / n, p = at(s, F0 + 2, 0), g = scen.get(p[0], p[2]);
      for (const d of [-3, 3]) { const ax = [[0, 4.6, 0.14], [d / 2, 8.6, 0.21], [d, 12.6, 0.12]], R6 = ax.map(([o, y, r]) => [0, 1, 2, 3, 4, 5].map(j => at(s + Math.cos(j * Math.PI / 3) * r, F0 + 3.45 + o + Math.sin(j * Math.PI / 3) * r, y)));
        for (let e = 0; e < 2; e++) for (let j = 0, m = at(s, F0 + 3.45 + (ax[e][0] + ax[e + 1][0]) / 2, ax[e][1] + 2); j < 6; j++) { const j1 = (j + 1) % 6; g.quadO(R6[e][j], R6[e][j1], R6[e + 1][j1], R6[e + 1][j], STL, m); } } }
    addM(glass, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false }));
    // the paddock behind the building: the teams' motorhomes and trucks in rows (between the building and the rowing basin)
    for (let q = PB[0] + 8, k = 0; q < PB[1] - 10; q += 16, k++) { const s0 = sStart + q, tc = TEAM[k % TEAM.length], [x, z, hd] = atSf(s0, sg * (BK + 7)), g = scen.get(x, z);
      if (k % 2) { box(g, x, 0.3, z, 13.6, 3.6, 2.5, hd, [0.92, 0.92, 0.93], tc); box(g, x + Math.cos(hd) * 7.9, 0.3, z + Math.sin(hd) * 7.9, 2.2, 3.2, 2.5, hd, tc, tc); }
      else { box(g, x, 0, z, 12, 6.0, 6.6, hd, [0.95, 0.95, 0.96], tc); box(g, x, 6.0, z, 12.6, 0.3, 7.2, hd, tc, tc); } exclPush(x, z, 9); }

    // the start gantry: two posts outside the walls, a beam over the road with the five lights, a banner with the town's name
    { const i = T.idx(sStart), [x, z] = [T.px[i], T.pz[i]], h = T.hd[i], g = scen.get(x, z), nx = T.nx[i], nz = T.nz[i], gray = [0.2, 0.22, 0.26];
      const oL = T.bl[i] + 1.0, oR = T.br[i] + 1.0;
      const TB = World.table ? World.table.on(out, T, { ring: true, name: ['MONTRÉAL · QUÉBEC', '#c8102e', '#ffffff', '#ffffff'], ground: mtGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
      if (TB) TB.frame(0, i, { aL: -oL, aR: oR, wall: -1 });
      else {
        for (const o of [-oL, oR]) box(g, x + nx * o, -0.3, z + nz * o, 0.8, 7.9, 0.8, h, gray);
        const cx = x + nx * (oR - oL) / 2, cz = z + nz * (oR - oL) / 2;
        box(g, cx, 6.4, cz, 1.1, 1.3, oL + oR + 0.8, h, [0.14, 0.15, 0.18], [0.24, 0.25, 0.3]);
        box(g, x, 5.2, z, 0.5, 1.4, 5.2, h, [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, 7.95, z + nz * o); m.rotation.y = -h; C.root.add(m); lights.push(m); }
        out.dyn.lights = lights;
        const bt = mtBoardTex(C, ['MONTRÉAL · QUÉBEC'], '#c8102e', '#ffffff', '#ffffff', 1024, 96);
        for (const sd of [-1, 1]) { const m = mtPlane(C, bt, cx - T.tx[i] * 0.6 * sd, 6.45, cz - T.tz[i] * 0.6 * sd, oL + oR - 1, 1.2, sd > 0 ? Math.atan2(-T.tz[i], -T.tx[i]) : Math.atan2(T.tz[i], T.tx[i])); m.castShadow = false; }
      }
      exclPush(x, z, Math.max(oL, oR) + 6);
    }
  }

  /* ---- grandstands (def.stands [from, to, side, rows, roof]): temporary steel stands behind the walls, tiers following the road with the
     seated crowd picture on them, a roof over the main one; fans on the grass along the circuit (def.ga), the crowd layer ---- */
  const MT_SHIRTS = [[0.86, 0.1, 0.12], [0.95, 0.95, 0.94], [0.86, 0.1, 0.12], [0.12, 0.16, 0.36], [0.98, 0.78, 0.12], [0.16, 0.36, 0.8], [0.12, 0.13, 0.16], [0.94, 0.5, 0.1], [0.18, 0.55, 0.3], [0.6, 0.18, 0.5], [0.86, 0.1, 0.12], [0.95, 0.95, 0.94]];   // (lots of red and white)
  // the stands as they stood when the trees were scattered (since moved to where OpenStreetMap has them; the start stand kept its place)
  const MT_STANDS_WAS = [[362, 452, 1, 10], [1440, 1530, 1, 9], [2785, 2860, -1, 10], [-430, -310, 1, 10], [880, 960, -1, 6]], MT_STANDS_KEPT = -175;
  function mtStands(C) {
    const { T, def, ds, sStart, scen, atSf, addM, exclPush, tex } = C, crowdG = new GB(true), W1 = [1, 1, 1];
    const near = (x, z) => { const i = T.nearestIdx(x, z), dx = x - T.px[i], dz = z - T.pz[i], lat = dx * T.nx[i] + dz * T.nz[i]; return Math.abs(lat) - (lat > 0 ? T.br[i] : T.bl[i]); };
    const CR = K.crowdCtx({ gH: mtGround, near, excluded: (x, z) => C.excluded(x, z), water: (x, z) => mtKind(x, z) === 3 || mtGround(x, z) < -0.6, maxSlope: 0.5, shirts: MT_SHIRTS, chunk: 256 });
    C.CR = CR;
    for (const [a, b, side, rows] of MT_STANDS_WAS) {   // (where a stand stood: nothing drawn, only the trees' random numbers step round it)
      const st = []; for (let d = a; d <= b + 0.01; d += Math.min(5, Math.max(1, b - d))) { const s = C.sAt(d), i = T.idx(s); st.push({ s, f0: (side > 0 ? T.br[i] : T.bl[i]) + 2.4 }); }
      st.forEach((q, m) => { let t = 0, n = 0; for (let e = -3; e <= 3; e++) { t += st[clamp(m + e, 0, st.length - 1)].f0; n++; } const p = atSf(q.s, side * (Math.max(q.f0 - 0.3, t / n) - 0.3 + rows * 0.95 * 0.5)); exclPush(p[0], p[1], rows * 0.95 / 2 + 5, 2); });
    }
    for (const [a, b, side, rows, roof] of def.stands || []) {
      const dep = 0.95, rise = 0.62, st = [];
      for (let d = a; d <= b + 0.01; d += Math.min(5, Math.max(1, b - d))) { const s = C.sAt(d), i = T.idx(s), f0 = (side > 0 ? T.br[i] : T.bl[i]) + 2.4; st.push({ s, f0 }); }
      const F0 = st.map((q, m) => { let t = 0, n = 0; for (let e = -3; e <= 3; e++) { t += st[clamp(m + e, 0, st.length - 1)].f0; n++; } return Math.max(q.f0 - 0.3, t / n); });
      const rowsP = st.map((q, m) => { const f0 = F0[m], prof = [[f0 - 0.3, -0.5]]; let y = 0;
        for (let k = 0; k < rows; k++) { const o = f0 + k * dep; y = 0.55 + k * rise; prof.push([o, y], [o + dep, y]); }
        const back = f0 + rows * dep; prof.push([back, y + 1.2], [back + 0.3, y + 1.2], [back + 0.3, -0.3]);
        return { s: q.s, prof, pts: prof.map(([o, yy]) => { const p = atSf(q.s, side * o); return [p[0], yy, p[1]]; }), top: y + 4.2, o0: f0 + rows * dep * 0.35, o1: back + 0.6 }; });
      (C.standFp = C.standFp || []).push({ sa: C.sAt(a), len: b - a, side, o0: Math.min(...F0) - 0.3, o1: Math.max(...F0) + rows * dep + 0.6 });   // (its footprint in the track's frame: no building of OSM drawn through it, mtBuildings)
      for (let m = 0; m + 1 < rowsP.length; m++) {
        const A = rowsP[m], B = rowsP[m + 1], g = scen.get(A.pts[1][0], A.pts[1][2]), n = A.pts.length;
        for (let e = 0; e + 1 < n; e++) { const a0 = A.pts[e], a1 = A.pts[e + 1], b0 = B.pts[e], b1 = B.pts[e + 1], up = Math.abs(a1[1] - a0[1]) < 0.05, om = (A.prof[e][0] + A.prof[e + 1][0]) / 2, ym = (a0[1] + a1[1]) / 2;
          const p = atSf(A.s, side * (up ? om : e >= n - 3 ? om - 1 : om + 1)); g.quadO(a0, a1, b1, b0, up ? [0.55, 0.57, 0.6] : e >= n - 3 ? [0.38, 0.4, 0.44] : [0.45, 0.47, 0.5], [p[0], up ? ym - 1 : ym, p[1]]); }
        for (let k = 0; k < rows; k++) { const a0 = A.pts[1 + k * 2], a1 = A.pts[2 + k * 2], b0 = B.pts[1 + k * 2], b1 = B.pts[2 + k * 2], v = (k * 0.11) % 1, u0 = (m * 5) / 12, len = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]);
          crowdG.quadUp([a0[0], a0[1] + 0.02, a0[2]], [a1[0], a1[1] + 0.02, a1[2]], [b1[0], b1[1] + 0.02, b1[2]], [b0[0], b0[1] + 0.02, b0[2]], [W1, W1, W1, W1], [[u0, v], [u0, v + 0.1], [u0 + len / 12, v + 0.1], [u0 + len / 12, v]]); }
        if (m % 2 === 0) for (let k = 0; k <= rows; k += 3) { const o = A.prof[0][0] + 0.3 + k * dep, y = 0.55 + Math.max(0, k - 1) * rise, p = atSf(A.s, side * o); box(g, p[0], -0.2, p[1], 0.08, y + 0.2, 0.08, 0, [0.5, 0.52, 0.55]); }   // (the scaffold's legs)
        if (roof) { const q = (Rr, o, y) => { const p = atSf(Rr.s, side * o); return [p[0], y, p[1]]; }, tA = A.top, tB = B.top;
          const rc = m % 2 ? [0.9, 0.91, 0.93] : [0.82, 0.84, 0.87];   // (the roof's panels, light and darker in turn; a red fascia along its front)
          g.quadO(q(A, A.o0 + 0.6, tA + 0.75), q(B, B.o0 + 0.6, tB + 0.75), q(B, B.o1, tB), q(A, A.o1, tA), rc, q(A, (A.o0 + A.o1) / 2, tA - 5));
          g.quadO(q(A, A.o0, tA + 0.8), q(B, B.o0, tB + 0.8), q(B, B.o0 + 0.6, tB + 0.75), q(A, A.o0 + 0.6, tA + 0.75), [0.78, 0.1, 0.12], q(A, A.o0 + 0.3, tA - 5));
          g.quadO(q(A, A.o0, tA + 0.5), q(B, B.o0, tB + 0.5), q(B, B.o1, tB - 0.3), q(A, A.o1, tA - 0.3), [0.6, 0.62, 0.66], q(A, (A.o0 + A.o1) / 2, tA + 5));
          if (m % 2 === 0) { const p = atSf(A.s, side * (A.o1 - 0.4)); box(g, p[0], -0.3, p[1], 0.4, tA + 0.3, 0.4, 0, [0.86, 0.87, 0.9]); } }
      }
      // flagpoles along the back of the stand, the flags of Canada and of Québec in turn (one every 15 m)
      for (let m = 1; m < rowsP.length - 1; m += 3) { const r = rowsP[m], p = atSf(r.s, side * (r.o1 + 0.3)); mtFlag(scen.get(p[0], p[1]), p[0], p[1], r.top + 3.2, T.hd[T.idx(r.s)], ((m / 3) | 0) % 2); }
      for (const r of rowsP) { const p = atSf(r.s, side * (r.prof[0][0] + rows * dep * 0.5)); exclPush(p[0], p[1], rows * dep / 2 + 5, a === MT_STANDS_KEPT ? 0 : 1); CR.exclAdd(p[0], p[1], rows * dep / 2 + 3); }
    }
    // the bleachers on their real outlines (def.bleachers; docs/realizem/paket-s.md, S2): steel rows rising from the front, the side towards the
    // road, up to 20 rows (the rest of a deeper outline a flat deck behind them), a rail along the back; no one on them (CLAUDE.md: few fans).
    // The front is kept 3 m beyond the road's edge
    for (const [bx, bz, L, W0, ang] of def.bleachers || []) {
      const c = Math.cos(ang), s = Math.sin(ang), P = (u, v) => [bx + u * c - v * s, bz + u * s + v * c];
      let v0 = -W0 / 2; for (let k = 0; k < 3; k++) { let m = 1e9; for (let u = -L / 2; u <= L / 2 + 0.01; u += L / 12) { const p = P(u, v0); m = Math.min(m, near(p[0], p[1])); } if (m >= 3) break; v0 += 3 - m; }
      const W = W0 / 2 - v0, rows = Math.min(20, Math.floor(W / 0.95)), dep = 0.95, rise = 0.62, g = scen.get(bx, bz);
      let y0 = 1e9; for (const [u, v] of [[-L / 2, v0], [L / 2, v0], [-L / 2, W0 / 2], [L / 2, W0 / 2], [0, 0]]) { const p = P(u, v); y0 = Math.min(y0, Math.max(-0.3, mtGround(p[0], p[1]))); }
      for (let k = 0; k < rows; k++) { const v = v0 + (k + 0.5) * dep, p = P(0, v), h = 0.55 + k * rise;
        box(g, p[0], y0 - 0.3, p[1], L, h + 0.3, dep, ang, k % 2 ? [0.45, 0.47, 0.5] : [0.4, 0.42, 0.46], k % 2 ? [0.62, 0.64, 0.67] : [0.56, 0.58, 0.62], true); }
      const top = 0.55 + (rows - 1) * rise, vb = v0 + rows * dep;
      if (W0 / 2 - vb > 0.5) { const p = P(0, (vb + W0 / 2) / 2); box(g, p[0], y0 - 0.3, p[1], L, top + 0.3, W0 / 2 - vb, ang, [0.42, 0.44, 0.48], [0.5, 0.52, 0.55], true); }
      { const p = P(0, Math.min(W0 / 2, vb + 0.4) - 0.1); box(g, p[0], y0 + top, p[1], L, 1.1, 0.12, ang, [0.6, 0.62, 0.66]); }   // (the rail along the back)
      const vm = (v0 + W0 / 2) / 2, rr = Math.hypot(W / 2, W / 4) + 1.5, nc = Math.max(1, Math.ceil(L / (W / 2)));   // (the clearing: circles along it)
      for (let k = 0; k <= nc; k++) { const p = P(-L / 2 + L * k / nc, vm); exclPush(p[0], p[1], rr + 1); CR.exclAdd(p[0], p[1], rr); }
    }
    if (!crowdG.empty) addM(crowdG, K.crowdUV(new THREE.MeshLambertMaterial({ map: tex.crowd, vertexColors: true }), 1, 0.11, 0.1));
    // fans on the grass
    for (const [a, b, side] of def.ga || []) K.crowdRun(CR, sStart + a, sStart + b, side, { rows: 3, dens: 0.55, first: 1.6, gap: 0.9, clump: 0.6, sit: 0.3, flag: 0.08, below: 1.2, above: 2, label: 'ga' });
    for (const [a, b, side] of def.stands || []) K.crowdRun(CR, sStart + a - 12, sStart + a, side, { rows: 2, dens: 0.4, first: 1.6, label: 'standEnd' });
  }

  /* ---- a flagpole (height h) with its flag flying along yaw: Canada (red, white, red, the leaf a red square: simplified) or Québec (blue, a white cross) ---- */
  function mtFlag(g, x, z, h, yaw, qc) {   // (the cloth waves: js/world-zastave.js; its cells: [u edges from the pole, v edges from the top, colours by row])
    const c = Math.cos(yaw), s = Math.sin(yaw), F = 1.3, red = [0.82, 0.1, 0.12], wh = [0.95, 0.95, 0.94], bl = [0.05, 0.25, 0.62];
    box(g, x, 0, z, 0.1, h + 0.1, 0.1, yaw, [0.78, 0.8, 0.82]);
    World.api.flags.add(x + c * 0.06 * F, h - 0.15 * F, z + s * 0.06 * F, yaw, qc ? { grid: [[0, 0.444, 0.556, 1], [0, 0.422, 0.578, 1], [[bl, wh, bl], [wh, wh, wh], [bl, wh, bl]]] }
      : { grid: [[0, 0.25, 0.411, 0.589, 0.75, 1], [0, 0.244, 0.756, 1], [[red, wh, wh, wh, red], [red, wh, red, wh, red], [red, wh, wh, wh, red]]] }, 1.8 * F, 0.9 * F);
  }

  /* ---- the nearest road sample to (x, z) through a 32 m hash of the samples; its lateral offset and the barrier on that side ---- */
  function mtNear(T) {
    const H = new Map(), c = 32;
    for (let i = 0; i < T.N; i++) { const k = Math.floor(T.px[i] / c) + ',' + Math.floor(T.pz[i] / c); let L = H.get(k); if (!L) H.set(k, L = []); L.push(i); }
    const o = { i: -1, lat: 0, bar: 0, d: 1e9 };
    return (x, z) => {
      const a0 = Math.floor(x / c), b0 = Math.floor(z / c); let bi = -1, bd = 1e18;
      for (let a = a0 - 1; a <= a0 + 1; a++) for (let b = b0 - 1; b <= b0 + 1; b++) { const L = H.get(a + ',' + b); if (L) for (const i of L) { const dx = x - T.px[i], dz = z - T.pz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } } }
      o.i = bi; if (bi < 0) { o.lat = 1e9; o.bar = 0; o.d = 1e9; return o; }
      o.lat = (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi]; o.bar = o.lat > 0 ? T.br[bi] : T.bl[bi]; o.d = Math.abs(o.lat) - o.bar; return o;
    };
  }

  /* ---- the island's roads and paths (OSM; not the circuit, not the bridges): asphalt with a yellow centre line on the roads (the Québec
     way), pale paths; the car parks' bays and parked cars; street lamps along the roads ---- */
  function mtRoads(C) {
    const { D, root, tex, addM, scen, exclPush } = C, near = C.near, G = MG;
    const road = new K.Chunks(192, true), path = new K.Chunks(192, true), mark = new K.Chunks(192), aMat = C.aMat;
    const legs = C.legs || [];
    const inLeg = (x, z) => { for (const L of legs) { const dx = x - L.cx, dz = z - L.cz, r = dx * L.ux + dz * L.uz, v = -dx * L.uz + dz * L.ux; if (r > L.r0 - 2 && r < L.rEnd + 4 && Math.abs(v) < L.hw + 3) return true; } return false; };
    const yel = [0.95, 0.75, 0.12], W1 = [1, 1, 1];
    const lampAt = [], rm = new Uint8Array(G.nx * G.nz), mk = (x, z, r) => { const i0 = Math.floor((x - r - G.x0) / G.c), i1 = Math.ceil((x + r - G.x0) / G.c), j0 = Math.floor((z - r - G.z0) / G.c), j1 = Math.ceil((z + r - G.z0) / G.c);
      for (let j = Math.max(0, j0); j <= Math.min(G.nz - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(G.nx - 1, i1); i++) rm[j * G.nx + i] = 1; };
    C.roadMask = (x, z) => { const i = Math.round((x - G.x0) / G.c), j = Math.round((z - G.z0) / G.c); return i >= 0 && j >= 0 && i < G.nx && j < G.nz && rm[j * G.nx + i] === 1; };
    for (const [cls, hw, lv, pts] of D.roads) {
      if (lv || mtOnBrv(pts)) continue;   // (the two paths of the footbridge at 2437 m are drawn as the bridge: mtBrv)
      const c0 = cls.split('.')[0], isPath = /^(footway|path|cycleway|steps|pedestrian|track)$/.test(c0), hm = isPath ? Math.min(hw, 1.1) : hw, up = isPath ? 0.04 : 0.055;
      const own = isPath && MT_PATHS.find(q => q[0] === c0 && Math.hypot(q[1] - pts[0][0], q[2] - pts[0][1]) < 1), surf = own ? own[3] : '', half = own && own[4] || hm;   // (hm: what is kept free of trees goes by the usual width)
      const tgt = surf === 'concrete' || surf === 'slabs' ? path : road, col = isPath ? MT_PCOL[surf] : [0.82, 0.82, 0.84], deck = mtOnDeck(c0, pts);
      // densify, drop the parts on the circuit's corridor or in a junction's leg
      const P = []; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let q = 0; q < n; q++) P.push([ax + (bx - ax) * q / n, az + (bz - az) * q / n]); }
      P.push(pts[pts.length - 1]);
      let run = [], byC = false;
      const MT_STUB = 30;   // (m: a path that OSM leads onto the circuit's road, its rest behind the barrier shorter than this, would be a scrap going nowhere: not drawn; its ground stays kept free, so no tree moves)
      const flush = (atC) => {   // (atC: the run ends at the circuit's barrier, byC: it began there)
        const stub = isPath && (atC || byC) && run.reduce((a, p, k) => k ? a + Math.hypot(p[0] - run[k - 1][0], p[1] - run[k - 1][1]) : 0, 0) < MT_STUB;
        if (run.length >= 2 && !stub) {
          let acc = 0, prevL = null, prevR = null;
          for (let k = 0; k < run.length; k++) {
            const a = run[Math.max(0, k - 1)], b = run[Math.min(run.length - 1, k + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, p = run[k];
            if (k) acc += Math.hypot(p[0] - run[k - 1][0], p[1] - run[k - 1][1]);
            const Lp = [p[0] + nx * half, p[1] + nz * half], Rp = [p[0] - nx * half, p[1] - nz * half];
            if (prevL) { const g = tgt.get(p[0], p[1]), Qd = [prevR, Rp, Lp, prevL], cut = Qd.some(q => near(q[0], q[1]).d < 0.5);   // (a road coming to the circuit at an angle: its corners cut along the barrier)
              mtDrape(Qd, up, WL + 0.05, F => { if (cut) F = mtBehind(near, F, 0.5); if (F.length > 2) mtFan(g, F, col, 8); }, cut);
              if (!isPath && half >= 3.5 && Math.floor(acc / 4) % 3 === 0) { const q0 = run[k - 1], ml = mark.get(p[0], p[1]);
                mtDrape([[q0[0] + nx * 0.07, q0[1] + nz * 0.07], [q0[0] - nx * 0.07, q0[1] - nz * 0.07], [p[0] - nx * 0.07, p[1] - nz * 0.07], [p[0] + nx * 0.07, p[1] + nz * 0.07]], up + 0.012, WL + 0.05, F => mtFan(ml, F, yel)); }
              if (!isPath && Math.floor(acc / 38) !== Math.floor((acc - 4) / 38)) lampAt.push([p[0] + nx * (half + 1.2), p[1] + nz * (half + 1.2), Math.atan2(-nz, -nx)]); }
            prevL = Lp; prevR = Rp;
          }
        }
        run = [];
      };
      if (deck) mtDeck(scen);
      for (const p of P) {
        if (deck) { mk(p[0], p[1], hm + 1); exclPush(p[0], p[1], 3.5, 1); continue; }
        const q = near(p[0], p[1]), atC = q.d < (isPath ? 1.5 : 1.0), off = atC || p[0] < G.x0 || p[1] < G.z0 || p[0] > G.x1 || p[1] > G.z1 || inLeg(p[0], p[1]), bad = off || mtGround(p[0], p[1]) < WL + 0.2;
        if (!off && mtAt(G.H0, p[0], p[1]) >= WL + 0.2) mk(p[0], p[1], hm + 1); else if (!bad) exclPush(p[0], p[1], hm + 1, 1);
        if (bad) { flush(atC); byC = atC; } else run.push(p);
      }
      flush();
    }
    road.addTo(root, aMat, false, true); path.addTo(root, new THREE.MeshLambertMaterial({ map: tex.paving, vertexColors: true }), false, true); mark.addTo(root, C.lMat, false, true);
    // street lamps along the roads (static: away from the circuit's junctions)
    const realLamp = (D.fur && D.fur.street_lamp) || [];   // (a lamp OpenStreetMap maps stands for the generated ones beside it)
    for (const [x, z, a] of lampAt) { if (near(x, z).d < 2 || C.excluded(x, z) || realLamp.some(l => Math.hypot(l[0] - x, l[1] - z) < 19)) continue; const g = scen.get(x, z);
      { const yb = Math.min(-0.2, mtGround(x, z) - 0.1); cyl(g, x, yb, z, 0.09, 8.4 - yb, 5, [0.55, 0.56, 0.58], null, 0.06); } box(g, x + Math.cos(a) * 1.0, 8.2, z + Math.sin(a) * 1.0, 2.0, 0.1, 0.1, a, [0.55, 0.56, 0.58]); box(g, x + Math.cos(a) * 2.0, 8.0, z + Math.sin(a) * 2.0, 0.7, 0.2, 0.3, a, [0.4, 0.42, 0.45], [0.5, 0.52, 0.55]); }
    // the car parks: white bays and parked cars (the teams', the staff's on race day)
    const carG = mtCarGeo(), cars = new K.IChunks(carG, new THREE.MeshLambertMaterial({ vertexColors: true }), 192), R = rng(767);
    const CARC = [[0.9, 0.9, 0.9], [0.62, 0.64, 0.68], [0.5, 0.52, 0.55], [0.74, 0.14, 0.13], [0.24, 0.4, 0.7], [0.78, 0.78, 0.8], [0.72, 0.68, 0.58], [0.95, 0.95, 0.95]];
    let nCars = 0;
    for (const [cl, ring] of D.lu) { if (cl !== 'parking') continue; const loose = mtIs(MT_GRAVEL, ring);
      let best = 0, ux = 1, uz = 0; for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; ux = (b[0] - a[0]) / l; uz = (b[1] - a[1]) / l; } }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const vx = -uz, vz = ux, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ext = Math.hypot(x1 - x0, z1 - z0) / 2;
      for (let a = -ext; a < ext; a += 2.6) for (let b = -ext; b < ext; b += 6.2) {
        const row = Math.round(b / 6.2), x = cx + ux * a + vx * b, z = cz + uz * a + vz * b;
        if (!K.inPoly(ring, x, z) || K.polyDist(ring, x, z) < 1.5 || near(x, z).d < 2) continue;
        const now = !C.excluded(x, z), ins = ring.length > 2 && !loose;   // (the bay lines by what stands now, the cars' random numbers by what stood: each car keeps its bay)
        if (now && ins && Math.abs(row) % 2 === 0) { const g = mark.get(x, z), yb = Math.max(mtGround(x, z), WL + 0.05) + 0.06, p = (s, t) => [x + ux * s + vx * t, yb, z + uz * s + vz * t]; g.quadUp(p(-1.3, -2.6), p(-1.18, -2.6), p(-1.18, 2.6), p(-1.3, 2.6), [W1, W1, W1, W1]); }
        if (C.excluded(x, z, true)) continue;
        if (R() < 0.5 && C.near(x, z).d < 260) { const yaw = Math.atan2(vz, vx) + (R() < 0.5 ? Math.PI : 0) + (R() - 0.5) * 0.06, col = CARC[Math.floor(R() * CARC.length)], k = 0.85 + 0.25 * R();
          const px = x + ux * (R() - 0.5) * 0.3, pz = z + uz * (R() - 0.5) * 0.3; if (now) { cars.add(px, Math.max(mtGround(x, z), WL + 0.05) + 0.04, pz, -yaw, 0.94 + 0.09 * hash(Math.round(px * 3), Math.round(pz)), 0.96 + 0.2 * hash(Math.round(pz * 3), Math.round(px)) ** 2, [col[0] * k, col[1] * k, col[2] * k]); nCars++; } }
      }
    }
    cars.addTo(root, true); C.out.parkedCars = nCars;
  }
  function mtDeck(scen) {   // the boardwalk: a flat deck a step over the water, its sides down into it
    const g = scen.get(-115, -385), y = WL + 0.35, W = [0.5, 0.47, 0.43], S = [0.22, 0.2, 0.18], pts = MT_DECK.map(p => new THREE.Vector2(p[0], p[1])), v = (p, h) => [p.x, h, p.y];
    if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    for (const f of THREE.ShapeUtils.triangulateShape(pts, [])) g.triUp(v(pts[f[0]], y), v(pts[f[1]], y), v(pts[f[2]], y), [W, W, W]);
    for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length], ex = q.x - p.x, ez = q.y - p.y, L = Math.hypot(ex, ez) || 1;
      g.quadO(v(p, y), v(q, y), v(q, WL - 0.1), v(p, WL - 0.1), S, [(p.x + q.x) / 2 - ez / L, y, (p.y + q.y) / 2 + ex / L]); }   // (counter-clockwise: the inside is on the left)
  }
  function mtCarGeo() {   // a parked car (4.5 m long along x, 1.8 m wide): the body in the instance colour with a sloped bonnet and tail, a tapered dark glasshouse, a roof, round dark wheels
    const g = new GB(), W1 = [1, 1, 1], gl = [0.12, 0.15, 0.18], tyre = [0.06, 0.06, 0.07], M = [0, 0.6, 0];
    const P = [[2.2, 0.25], [2.25, 0.62], [0.95, 0.92], [-2.1, 0.95], [-2.25, 0.6], [-2.2, 0.25]], hw = 0.89;
    for (const z of [-hw, hw]) for (let k = 1; k + 1 < P.length; k++) g.triO([P[0][0], P[0][1], z], [P[k][0], P[k][1], z], [P[k + 1][0], P[k + 1][1], z], W1, M);
    for (let k = 0; k + 1 < P.length; k++) { const [ax, ay] = P[k], [bx, by] = P[k + 1]; g.quadO([ax, ay, -hw], [bx, by, -hw], [bx, by, hw], [ax, ay, hw], W1, M); }
    for (const z of [-0.62, 0.62]) { g.quadO([2.245, 0.46, z - 0.2], [2.245, 0.46, z + 0.2], [2.262, 0.61, z + 0.2], [2.262, 0.61, z - 0.2], [1.15, 1.13, 1.0], M); g.quadO([-2.236, 0.45, z - 0.2], [-2.236, 0.45, z + 0.2], [-2.262, 0.6, z + 0.2], [-2.262, 0.6, z - 0.2], [0.75, 0.07, 0.06], M); }   // (the lamps)
    for (const z of [-0.9, 0.9]) g.quadO([-2.1, 0.25, z], [2.1, 0.25, z], [2.1, 0.37, z], [-2.1, 0.37, z], [0.2, 0.2, 0.21], M);   // (the dark sills)
    { const y = 0.025, c = [0.09, 0.09, 0.1]; g.quadUp([-2.3, y, -0.98], [2.3, y, -0.98], [2.3, y, 0.98], [-2.3, y, 0.98], [c, c, c, c]); }   // (the dark ground under it)
    const lo = [[0.95, -0.8], [0.95, 0.8], [-1.45, 0.8], [-1.45, -0.8]], hi = [[0.2, -0.62], [0.2, 0.62], [-0.95, 0.62], [-0.95, -0.62]], at = (p, y) => [p[0], y, p[1]];
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; g.quadO(at(lo[k], 0.92), at(lo[n], 0.92), at(hi[n], 1.42), at(hi[k], 1.42), gl, [-0.3, 0.9, 0]); }
    g.quadO(at(hi[0], 1.42), at(hi[1], 1.42), at(hi[2], 1.42), at(hi[3], 1.42), W1, M);
    for (const x of [-1.35, 1.35]) for (const z of [-0.9, 0.9]) { const w = (q) => [x + 0.32 * Math.cos(q * TAU / 6), 0.32 + 0.32 * Math.sin(q * TAU / 6), z]; for (let q = 1; q < 5; q++) g.triO(w(0), w(q), w(q + 1), tyre, [x, 0.32, 0]); }
    return g.geometry();
  }

  /* ---- the buildings of the island and round it (OSM outlines and heights): walls in their kind's colours, a band of windows on every
     floor, a flat roof with a darker rim; the casino (a former exhibition pavilion by the last straight, OSM outline, about 8 floors) clad in
     tall aluminium fins (plain, no name); the geodesic dome on
     Île Sainte-Hélène; the rest of the town within 2 km as boxes (OSM) ---- */
  const BCOL = [[0.86, 0.8, 0.7], [0.74, 0.62, 0.52], [0.8, 0.8, 0.78], [0.9, 0.89, 0.85], [0.72, 0.72, 0.7], [0.66, 0.6, 0.55], [0.88, 0.88, 0.86]];
  const BDEF = [6, 12, 10, 5.5, 8, 14, 7.5];
  function mtBuildings(C) {
    const { D, root, scen, exclPush, near, def, T, N, Pt } = C, glass = [0.3, 0.39, 0.47], glT = [0.15, 0.2, 0.25], roofC = [0.5, 0.5, 0.5];
    // a building of OSM inside a grandstand's footprint or the paddock building's (the hut at 4221-4227 m stood through the start stand's seats) is not drawn
    const fp = (C.standFp || []).slice(); if (def.pitBld) { const [a, b, o0, o1] = def.pitBld; fp.push({ sa: C.sAt(a), len: b - a, side: def.pit && def.pit[0] > 0 ? 1 : -1, o0, o1 }); }
    const inFp = (x, z) => { const q = near(x, z); if (q.i < 0) return false; const s = q.i * C.ds, lat = q.lat; for (const f of fp) if (lat * f.side > f.o0 && lat * f.side < f.o1 && (((s - f.sa) % C.L) + C.L) % C.L <= f.len) return true; return false; };
    const isRoof = (x, z) => { const q = near(x, z), s = q.i * C.ds; return q.i >= 0 && Math.abs(q.lat) < 60 && (def.openRoofs || []).some(([a, b, sd]) => q.lat * sd > 0 && (((s - C.sAt(a)) % C.L) + C.L) % C.L <= b - a); };
    // (def.bldGone: the centres of outlines that are no building, not drawn; def.bldAdd: a building the export left out, as D.bld's)
    // the small plain buildings (under 1500 m², near enough rectangles on the map, without a name: the houses, the sheds, the club houses)
    // by the builder of houses (js/world-stavbe.js: Canada's kit, flat roofs on most; docs/realizem/paket-s.md, S2), on their outlines'
    // smallest rectangles, as tall as the map says; the pavilions, the halls and the odd shapes stay on their own outlines below
    const gH = (x, z) => Math.max(mtGround(x, z), -0.3), list = [], put = [];
    const bldAll = D.bld.concat((def.bldAdd || []).map(b => b.concat(1)));
    for (const [kd, h0, mh, name, ring] of bldAll) {
      if (name || ring.length < 4 || mh) continue;
      const area = Math.abs(ring.reduce((a, p, k) => { const q = ring[(k + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
      if (area >= 1500) continue;
      let bx = null;   // (the smallest rectangle round the outline: along one of its edges)
      for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length], an = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(an), s = Math.sin(an);
        let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of ring) { const u = p[0] * c + p[1] * s, v = -p[0] * s + p[1] * c; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
        const A = (u1 - u0) * (v1 - v0); if (!bx || A < bx.A) { const um = (u0 + u1) / 2, vm = (v0 + v1) / 2; bx = { A, x: um * c - vm * s, z: um * s + vm * c, L: u1 - u0, W: v1 - v0, ang: an }; } }
      if (!bx || area < 0.8 * bx.A || bx.L < 2 || bx.W < 2) continue;
      if (near(bx.x, bx.z).d < 1) continue;
      { let cx = 0, cz = 0; for (const p of ring) { cx += p[0]; cz += p[1]; } cx /= ring.length; cz /= ring.length;   // (a roof on posts, no building at all, or inside a stand: below)
        if (isRoof(cx, cz) || (def.bldGone || []).some(q => Math.hypot(q[0] - cx, q[1] - cz) < 1) || inFp(cx, cz) || ring.some(q => inFp(q[0], q[1]))) continue; }
      // (no height on the map and an outline under 60 m²: a kiosk, a shed, a bus shelter, a carport, so one storey, not its kind's 6-8 m, which made towers of them)
      const H = h0 > 0 ? h0 : (area < 60 ? 2.95 : BDEF[kd]) * (0.85 + 0.3 * hash(Math.round(bx.x), Math.round(bx.z)));
      put.push(ring); list.push([bx.x, bx.z, bx.L, bx.W, bx.ang, H, 0]);
    }
    const HS = World.stavbe && list.length ? World.stavbe.setup({ Chunks: K.Chunks, list, T: C.T, near: (x, z) => { const n = near(x, z); return { i: n.i, dd: n.d }; }, gH }) : null;
    const byHS = new Set();
    if (HS) list.forEach((b, i) => { const [x, z, L, W, ang, H] = b, sm = H < 3.6 || L * W < 40, fl = H > 9 || L * W > 600;
      HS.put({ x, z, L, W, ang, y0: gH(x, z), hh: H, fl: Math.max(1, Math.round(H / 3.3)), type: sm ? 'small' : fl ? 'flats' : 'house', id: i });
      byHS.add(put[i]); });
    for (const [kd, h0, mh, name, ring, late] of bldAll) {
      if (name === 'Paddocks' || name === 'Biosphère' || ring.length < 3) continue;
      let cx = 0, cz = 0; for (const p of ring) { cx += p[0]; cz += p[1]; } cx /= ring.length; cz /= ring.length;
      const inWall = near(cx, cz).d < 1, roof = isRoof(cx, cz); if (inWall && !roof) continue;
      if ((def.bldGone || []).some(q => Math.hypot(q[0] - cx, q[1] - cz) < 1) || inFp(cx, cz) || ring.some(q => inFp(q[0], q[1]))) { let r = 0; for (const p of ring) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz)); exclPush(cx, cz, r * 0.9 + 1, 2); continue; }
      if (byHS.has(ring)) { let r = 0; for (const p of ring) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz)); exclPush(cx, cz, r * 0.9 + 1, late ? 1 : 0); if (C.CR) C.CR.exclAdd(cx, cz, r); continue; }   // (the builder's: its clearing as before)
      const area = Math.abs(ring.reduce((a, p, k) => { const q = ring[(k + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
      const H = h0 > 0 ? h0 : BDEF[kd] * (0.85 + 0.3 * hash(Math.round(cx), Math.round(cz))), y0 = Math.max(mtGround(cx, cz), -0.3) + (mh || 0) - 0.2, y1 = y0 + 0.2 + H;
      const hv = hash(Math.round(cz), Math.round(cx)), base = BCOL[kd], col = base.map(v => v * (0.92 + 0.14 * hv)), fins = area > 3000 && Math.hypot(cx + 195, cz + 405) < 30;   // (only the casino's main body)
      const g = scen.get(cx, cz), ins = [cx, (y0 + y1) / 2, cz], floors = H > 5 ? Math.max(1, Math.floor(H / 3.6)) : 0;
      // a roof on posts (def.openRoofs): a post at each corner and the slab, no walls (its height: unknown, 3.2 m here)
      if (roof) {
        const yt = y0 + 0.2 + 3.2, rc = roofC.map(v => v * (0.9 + 0.2 * hv)), up = [cx, yt + 5, cz], dn = [cx, yt - 5, cz];
        for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length];
          box(g, a[0] + (cx - a[0]) * 0.06, y0, a[1] + (cz - a[1]) * 0.06, 0.18, yt - 0.2 - y0, 0.18, 0, [0.5, 0.52, 0.55]);
          g.quadO([a[0], yt - 0.2, a[1]], [b[0], yt - 0.2, b[1]], [b[0], yt, b[1]], [a[0], yt, a[1]], col, [cx, yt - 0.1, cz]);
          g.triO([cx, yt, cz], [a[0], yt, a[1]], [b[0], yt, b[1]], rc, dn); g.triO([cx, yt - 0.2, cz], [a[0], yt - 0.2, a[1]], [b[0], yt - 0.2, b[1]], rc.map(v => v * 0.6), up); }
        let r = 0; for (const p of ring) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz)); exclPush(cx, cz, r * 0.9 + 1, inWall ? 1 : 0); if (C.CR) C.CR.exclAdd(cx, cz, r);   // (inWall: on the paved run-off inside the circuit's wall, nothing to hit)
        continue;
      }
      // the walls (and the fins or the windows): dirtier and in less light towards the ground
      const cLo = col.map((v, q) => v * (0.72 - 0.02 * q)), cHi = col.map(v => v * 1.03);
      for (let k = 0; k < ring.length; k++) {
        const a = ring[k], b = ring[(k + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue;
        g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, ins, null, [cLo, cLo, cHi, cHi]);
        if (near(cx, cz).d < 260) for (let t = 0; t < l; t += 4) mtShadeAt(C, a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l, 6.5, MT_SHADE.wall);   // (the ground along the walls)
        const ox = (b[1] - a[1]) / l, oz = -(b[0] - a[0]) / l, sgn = ((a[0] + b[0]) / 2 - cx) * ox + ((a[1] + b[1]) / 2 - cz) * oz > 0 ? 0.05 : -0.05;   // (outward)
        if (fins) { for (let t = 0.75; t < l - 0.5; t += 1.6) { const px = a[0] + (b[0] - a[0]) * t / l, pz = a[1] + (b[1] - a[1]) * t / l; box(g, px + ox * sgn * 6, y0 + 0.4, pz + oz * sgn * 6, 0.18, H - 0.4, 0.5, Math.atan2(b[1] - a[1], b[0] - a[0]), [0.82, 0.84, 0.87], [0.9, 0.91, 0.93]); } }
        else if (floors && l > 3) for (let f = 0; f < floors; f++) { const yb = y0 + 0.2 + f * 3.6 + 1.0, yt = yb + 1.5; if (yt > y1 - 0.3) break;
          const A = [a[0] + ox * sgn + (b[0] - a[0]) * 0.6 / l, yb, a[1] + oz * sgn + (b[1] - a[1]) * 0.6 / l], B = [b[0] + ox * sgn - (b[0] - a[0]) * 0.6 / l, yb, b[1] + oz * sgn - (b[1] - a[1]) * 0.6 / l];
          g.quadO(A, B, [B[0], yt, B[2]], [A[0], yt, A[2]], glass, ins, null, [glass, glass, glT, glT]); }
      }
      const rf = roofC.map(v => v * (0.96 + 0.2 * hv)), rfE = rf.map(v => v * 0.74);
      // the roof: a fan from the centre (the outlines are near enough convex; a darker rim)
      for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length]; g.triO([cx, y1, cz], [a[0], y1, a[1]], [b[0], y1, b[1]], rf, [cx, y1 - 5, cz], rfE, rfE);
        if (area > 60) { const rk = (p) => { const f = Math.min(0.4, 0.45 / (Math.hypot(p[0] - cx, p[1] - cz) || 1)); return [p[0] + (cx - p[0]) * f, y1 + 0.05, p[1] + (cz - p[1]) * f]; }; g.quadO([a[0], y1 + 0.05, a[1]], [b[0], y1 + 0.05, b[1]], rk(b), rk(a), [0.8, 0.8, 0.78], [cx, y1 - 5, cz]); } }   // (the light metal edge of the roof)
      if (area > 300) mtRoofKit(g, ring, cx, cz, y1, area, rf, hv);
      let r = 0; for (const p of ring) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz)); exclPush(cx, cz, r * 0.9 + 1, late ? 1 : 0); if (C.CR) C.CR.exclAdd(cx, cz, r);
    }
    /* narrow steel towers right behind the barrier (def.towers [metres after the start, side, from, to (metres from the axis), length along
       the road, height]): four posts with braces, a railed platform and a light roof; the height and the build are an estimate */
    for (const [d, sd, o0, o1, ln, h] of def.towers || []) { const i = T.idx(C.sAt(d)), hd = T.hd[i], g = scen.get(T.px[i] + T.nx[i] * sd * o0, T.pz[i] + T.nz[i] * sd * o0), st = [0.6, 0.62, 0.65], om = (o0 + o1) / 2, wd = o1 - o0, yp = h - 2.3;
      const at = (a, o, y) => [T.px[i] + T.tx[i] * a + T.nx[i] * sd * o, y, T.pz[i] + T.tz[i] * a + T.nz[i] * sd * o], bx = (a, o, y, sx, sy, sz, c) => { const p = at(a, o, y); box(g, p[0], y, p[2], sx, sy, sz, hd, c); };
      const nA = [T.tx[i], 0, T.tz[i]], nO = [T.nx[i], 0, T.nz[i]], a1 = ln / 2 - 0.06;
      for (const a of [-a1, a1]) for (const o of [o0 + 0.06, o1 - 0.06]) bx(a, o, -0.2, 0.12, h + 0.2, 0.12, st);
      for (let y = 0.2, k = 0; y < yp - 0.5; y += yp / 3, k++) { const y1 = Math.min(yp, y + yp / 3), f = k % 2;
        for (const o of [o0 + 0.06, o1 - 0.06]) mtBeam(g, at(f ? -a1 : a1, o, y), at(f ? a1 : -a1, o, y1), 0.07, st, nO);
        for (const a of [-a1, a1]) mtBeam(g, at(a, f ? o0 + 0.06 : o1 - 0.06, y), at(a, f ? o1 - 0.06 : o0 + 0.06, y1), 0.07, st, nA); }
      bx(0, om, yp, ln, 0.12, wd, [0.45, 0.47, 0.5]); bx(0, om, h, ln + 0.2, 0.1, wd, [0.86, 0.87, 0.88]);
      for (const y of [yp + 0.6, yp + 1.1]) { for (const o of [o0 + 0.06, o1 - 0.06]) bx(0, o, y, ln, 0.05, 0.05, st); for (const a of [-a1, a1]) bx(a, om, y, 0.05, 0.05, wd, st); } }
    // a roadside speed display (OSM: 6 m right of the axis; here just behind the barrier, nothing stands between the road and the wall):
    // a post and a dark board in a yellow frame, its face to the oncoming cars; no figures (what it shows: unknown)
    for (const [d, sd] of def.speedDisplays || []) { const i = T.idx(C.sAt(d)), p = Pt(i, sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 1.4), 0), j = (i + 1) % N, rot = Math.atan2(T.pz[j] - T.pz[i], T.px[j] - T.px[i]);
      const g = scen.get(p[0], p[2]), y = Math.max(mtGround(p[0], p[2]), -0.3);
      box(g, p[0], y, p[2], 0.1, 2.1, 0.1, rot, [0.5, 0.52, 0.55]); box(g, p[0], y + 2.1, p[2], 0.14, 1.0, 1.3, rot, [0.95, 0.8, 0.1]);
      box(g, p[0] - Math.cos(rot) * 0.03, y + 2.2, p[2] - Math.sin(rot) * 0.03, 0.14, 0.8, 1.1, rot, [0.08, 0.08, 0.09]); }
    // the dome: a geodesic sphere of steel struts (76 m across, 62 m tall), a museum inside it
    const bio = D.bld.find(b => b[3] === 'Biosphère');
    if (bio) { let cx = 0, cz = 0; for (const p of bio[4]) { cx += p[0]; cz += p[1]; } cx /= bio[4].length; cz /= bio[4].length; mtDome(C, cx, cz); exclPush(cx, cz, 42); }
    // the rest of the town within 2 km: boxes (OSM footprints as rectangles), merged per 256 m chunk
    const mb = new Int16Array(b64(D.bldMidB).buffer), mid = new K.Chunks(256), G = MG;
    for (let k = 0; k + 5 < mb.length; k += 6) {
      const x = mb[k], z = mb[k + 1], Lx = mb[k + 2], Wz = mb[k + 3], a = mb[k + 4] * Math.PI / 180, h = Math.max(4, mb[k + 5]);
      const hv = hash(x, z), col = h > 20 ? [0.7, 0.72, 0.74].map(v => v * (0.9 + 0.2 * hv)) : hv < 0.4 ? [0.62, 0.36, 0.28] : hv < 0.7 ? [0.82, 0.76, 0.66] : [0.76, 0.76, 0.74];
      const y0 = x > G.x0 && z > G.z0 && x < G.x1 && z < G.z1 ? Math.max(-0.3, mtGround(x, z)) : 0;
      box(mid.get(x, z), x, y0 - 0.5, z, Lx, h + 0.5, Wz, -a, col, [0.42, 0.42, 0.44]);
    }
    mid.addTo(root, C.matV, true, true);
    if (HS) { HS.addTo(root); C.out.stats = Object.assign(C.out.stats || {}, { stavbe: HS.stats }); }   // (the builder's houses: one material, the façade atlas)
  }
  function mtDome(C, cx, cz) {   // the dome: a 2x-subdivided icosahedron's edges as struts (the bottom quarter in the ground), an inner building
    const g = new GB(), R0 = 38, yc = 62 - R0 - 0.3, V = [], F = [], st = [0.78, 0.8, 0.84];
    const t = (1 + Math.sqrt(5)) / 2; [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].forEach(v => { const l = Math.hypot(...v); V.push(v.map(c => c / l)); });
    let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let lv = 0; lv < 2; lv++) { const mp = new Map(), mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mp.has(k)) return mp.get(k); const m = V[a].map((c, q) => (c + V[b][q]) / 2), l = Math.hypot(...m); V.push(m.map(c => c / l)); mp.set(k, V.length - 1); return V.length - 1; };
      const nf = []; for (const [a, b, c] of faces) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } faces = nf; }
    const P = (v) => [cx + v[0] * R0, yc + v[1] * R0, cz + v[2] * R0], E = new Set();
    for (const f of faces) for (let k = 0; k < 3; k++) { const a = f[k], b = f[(k + 1) % 3], key = a < b ? a + '_' + b : b + '_' + a; if (E.has(key)) continue; E.add(key);
      const A = P(V[a]), B = P(V[b]); if (A[1] < -0.5 && B[1] < -0.5) continue;
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], out = [m[0] - cx, m[1] - yc, m[2] - cz], ol = Math.hypot(...out), o = out.map(c => c / ol), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      let sx = d[1] * o[2] - d[2] * o[1], sy = d[2] * o[0] - d[0] * o[2], sz = d[0] * o[1] - d[1] * o[0]; const sl = Math.hypot(sx, sy, sz) || 1; sx *= 0.22 / sl; sy *= 0.22 / sl; sz *= 0.22 / sl;
      g.quadO([A[0] - sx, A[1] - sy, A[2] - sz], [A[0] + sx, A[1] + sy, A[2] + sz], [B[0] + sx, B[1] + sy, B[2] + sz], [B[0] - sx, B[1] - sy, B[2] - sz], st, [m[0] - o[0], m[1] - o[1], m[2] - o[2]]);
      g.quadO([A[0] - sx, A[1] - sy, A[2] - sz], [A[0] + sx, A[1] + sy, A[2] + sz], [B[0] + sx, B[1] + sy, B[2] + sz], [B[0] - sx, B[1] - sy, B[2] - sz], [0.5, 0.52, 0.56], [m[0] + o[0], m[1] + o[1], m[2] + o[2]]); }
    for (const [h, r] of [[8, 26], [16, 20], [24, 14]]) cyl(g, cx, h - 8, cz, r, 8, 12, [0.86, 0.86, 0.84], [0.62, 0.64, 0.66], r);   // the museum's floors inside
    const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; C.root.add(m);
  }

  /* ---- trees: from the land cover (ESA WorldCover's tree cells, 10 m), a few on the lawns too: broad open crowns (the park's forestry plan names
     Siberian elm, green ash and hackberry as its three commonest trees), taller narrow ones, willows by the water; instanced per 192 m chunk,
     kept off the road's corridor, the buildings, the roads ---- */
  /* a clump of leaves for the trees by the circuit: aPuff's shape and arguments on 80 faces instead of 20, its surface in small bosses, lighter on the
     bosses and darker between them (the plain clump's few big faces showed as a cut stone from behind the car) */
  let mtSph = null;
  function mtPuffFine(b, cx, cy, cz, r, sy, col, R, jit, lo, hi, cut) {
    if (!mtSph) { const p = new THREE.IcosahedronGeometry(1, 1).attributes.position, v = [], f = [], m = new Map(); for (let k = 0; k < p.count; k++) { const q = [p.getX(k), p.getY(k), p.getZ(k)], key = q.map(a => Math.round(a * 1000)).join(); let i = m.get(key); if (i == null) { m.set(key, i = v.length); v.push(q); } f.push(i); } mtSph = { v, f }; }
    const id = [], inn = [cx, cy, cz], cc = cut == null ? -0.8 : cut;
    for (const v of mtSph.v) { const e = R() - 0.5, k = 1.02 + e * 0.46, t = v[1] * 0.5 + 0.5, nx = v[0] + (R() - 0.5) * 1.1, ny = v[1] / sy + 0.25, nz = v[2] + (R() - 0.5) * 1.1, l = Math.hypot(nx, ny, nz) || 1, q = (lo + (hi - lo) * t * t) * (1 + e * 0.9);
      id.push(b.v(cx + v[0] * r * k, cy + v[1] * r * sy * k, cz + v[2] * r * k, nx / l, ny / l, nz / l, [col[0] * q * (1 + 0.1 * t), col[1] * q, col[2] * q * (1 - 0.18 * t)])); }   // (warmer on top, as aPuff's: the plain crowns behind have the same hue)
    const V = mtSph.v, f = mtSph.f; for (let k = 0; k < f.length; k += 3) if (V[f[k]][1] + V[f[k + 1]][1] + V[f[k + 2]][1] >= cc * 3) b.t(id[f[k]], id[f[k + 1]], id[f[k + 2]], inn);
  }
  function mtTreeGeo(kind, fine) {   // (the soft crowns of docs/drevesa-a.md, no more faces than the lumpy ones had; fine: by the circuit)
    const { AB, aTrunk } = World.api, aPuff = fine ? mtPuffFine : World.api.aPuff, b = new AB(), R = rng(900 + kind), bk = [0.36, 0.31, 0.26], sh = (c, k) => c.map(v => v * k);
    if (kind === 0) {   // a broad, open crown (108 faces)
      const lf = [0.3, 0.45, 0.21]; aTrunk(b, 0, -0.02, 0, 0.026, 0.48, 4, bk, 0.017);
      aPuff(b, 0.02, 0.67, 0, 0.25, 1.1, lf, R, 0.2, 0.5, 1.2); aPuff(b, 0.2, 0.58, 0.07, 0.17, 0.95, sh(lf, 0.96), R, 0.2, 0.5, 1.15);
      aPuff(b, -0.13, 0.6, 0.17, 0.18, 0.95, sh(lf, 1.04), R, 0.2, 0.5, 1.15); aPuff(b, -0.1, 0.55, -0.18, 0.18, 0.95, sh(lf, 0.93), R, 0.2, 0.5, 1.15);
      aPuff(b, 0.05, 0.87, -0.04, 0.15, 0.8, sh(lf, 1.06), R, 0.2, 0.7, 1.2, -0.3);
    } else if (kind === 1) {   // a taller, narrower one
      const lf = [0.27, 0.42, 0.19]; aTrunk(b, 0, -0.02, 0, 0.022, 0.4, 3, bk, 0.015);
      aPuff(b, 0, 0.57, 0, 0.18, 1.45, lf, R, 0.2, 0.5, 1.15); aPuff(b, 0.04, 0.82, 0.02, 0.13, 1.3, sh(lf, 1.06), R, 0.2, 0.7, 1.2, -0.3); aPuff(b, -0.08, 0.55, 0.06, 0.13, 1.2, sh(lf, 0.95), R, 0.2, 0.5, 1.1);
    } else {   // a willow by the water: a wide dome of hanging branches over a trunk that shows
      const lf = [0.38, 0.49, 0.26]; aTrunk(b, 0, -0.02, 0, 0.034, 0.5, 4, bk, 0.024);
      aPuff(b, 0, 0.72, 0, 0.26, 0.95, lf, R, 0.22, 0.55, 1.15); aPuff(b, 0.19, 0.55, 0.06, 0.16, 1.4, sh(lf, 0.96), R, 0.22, 0.5, 1.12);
      aPuff(b, -0.13, 0.54, 0.16, 0.16, 1.4, sh(lf, 1.04), R, 0.22, 0.5, 1.12); aPuff(b, -0.09, 0.55, -0.18, 0.16, 1.35, sh(lf, 0.93), R, 0.22, 0.5, 1.12);
    }
    const g = b.geometry(), P = g.attributes.position, Nn = g.attributes.normal, c = g.attributes.color, cy = kind === 1 ? 0.62 : 0.63, ry = kind === 1 ? 0.38 : 0.34, rx = kind === 1 ? 0.22 : 0.36;
    // one crown out of the clumps (3rd look round): their normals half turned to the whole crown's, and the light on them by where in the crown
    // a corner lies (deep between the clumps and underneath dark, out at the top sunlit); the trunk darker up under the leaves
    for (let v = 0; v < P.count; v++) { const x = P.getX(v), y = P.getY(v), z = P.getZ(v), leaf = c.getY(v) > c.getX(v) * 1.05;
      if (!leaf) { if (y > 0.3) c.setXYZ(v, c.getX(v) * 0.7, c.getY(v) * 0.7, c.getZ(v) * 0.7); continue; }
      const ex = x / rx, ey = (y - cy) / ry, ez = z / rx, d = Math.hypot(ex, ey, ez) || 1, nx = Nn.getX(v) + 1.1 * ex / d, ny = Nn.getY(v) + 1.1 * ey / d + 0.15, nz = Nn.getZ(v) + 1.1 * ez / d, l = Math.hypot(nx, ny, nz) || 1;
      Nn.setXYZ(v, nx / l, ny / l, nz / l);
      const k = (0.62 + 0.42 * sstep(0.25, 1, d)) * (0.8 + 0.32 * sstep(-0.8, 0.7, ey)), w = sstep(0.1, 0.9, ey); c.setXYZ(v, c.getX(v) * k * (1 + 0.1 * w), c.getY(v) * k * (1 + 0.03 * w), c.getZ(v) * k); }
    return g;
  }
  /* what lies on a big flat roof (over 300 m²; what stands on each one is on no open map: an estimate): the joints of its sheets every 5 m across
     its longest side, and ventilation boxes with a dark grille, all inside the outline */
  function mtRoofKit(g, ring, cx, cz, y1, area, col, hv) {
    let L = 0, ux = 1, uz = 0; for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; ux = (b[0] - a[0]) / l; uz = (b[1] - a[1]) / l; } }
    const loc = ring.map(([x, z]) => [(x - cx) * ux + (z - cz) * uz, (z - cz) * ux - (x - cx) * uz]), at = (u, v, y) => [cx + u * ux - v * uz, y, cz + u * uz + v * ux];
    const cut = (u) => { const r = []; for (let k = 0; k < loc.length; k++) { const a = loc[k], b = loc[(k + 1) % loc.length]; if ((a[0] <= u) !== (b[0] <= u)) r.push(a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0])); } return r.sort((p, q) => p - q); };
    const u0 = Math.min(...loc.map(p => p[0])), u1 = Math.max(...loc.map(p => p[0])), jc = col.map(v => v * 0.72), dn = [cx, y1 - 5, cz], n = Math.min(60, Math.floor((u1 - u0) / 5));
    for (let k = 1; k < n; k++) { const u = u0 + (u1 - u0) * k / n, c = cut(u); for (let i = 0; i + 1 < c.length; i += 2) if (c[i + 1] - c[i] > 2) g.quadO(at(u - 0.06, c[i] + 0.6, y1 + 0.04), at(u + 0.06, c[i] + 0.6, y1 + 0.04), at(u + 0.06, c[i + 1] - 0.6, y1 + 0.04), at(u - 0.06, c[i + 1] - 0.6, y1 + 0.04), jc, dn); }
    const m = Math.min(8, 1 + Math.floor(area / 450)), rot = Math.atan2(uz, ux);
    for (let k = 0; k < m; k++) { const h1 = hash(cx + k * 7.3, cz - k * 3.1), h2 = hash(cz + k * 5.7, cx + k * 2.9), u = u0 + (u1 - u0) * (k + 0.3 + 0.4 * h1) / m, sx = 2 + 1.6 * h2, sz = 1.6 + h1, c0 = cut(u - sx / 2), c1 = cut(u + sx / 2); if (c0.length !== 2 || c1.length !== 2) continue;
      const a = Math.max(c0[0], c1[0]) + sz / 2 + 1.5, b = Math.min(c0[1], c1[1]) - sz / 2 - 1.5; if (b <= a) continue;
      const v = a + (b - a) * (0.2 + 0.6 * h2), hh = 1 + 0.7 * h1, p = at(u, v, 0); box(g, p[0], y1, p[2], sx, hh, sz, -rot, [0.72, 0.74, 0.75], [0.62, 0.64, 0.66]);
      g.quadO(at(u - sx * 0.32, v - sz * 0.32, y1 + hh + 0.03), at(u + sx * 0.32, v - sz * 0.32, y1 + hh + 0.03), at(u + sx * 0.32, v + sz * 0.32, y1 + hh + 0.03), at(u - sx * 0.32, v + sz * 0.32, y1 + hh + 0.03), [0.26, 0.28, 0.3], dn); }
  }
  /* the same trees in the winter: elms, ashes and hackberries stand bare in Montréal from November to April (the willows' twigs yellowish). A trunk,
     limbs fanning up and out, twigs off each: an open lace instead of a closed crown; its colours are its own (noSeason) */
  function mtBareGeo(kind) {
    const { AB, aTrunk } = World.api, b = new AB(), R = rng(930 + kind), lo = World.api.LOD && World.api.LOD.tier === 0;
    const [rT, top, fork, reach, nl, bark, twig] = [[0.026, 0.62, 0.26, 0.36, 7, [0.36, 0.32, 0.29], [0.43, 0.38, 0.35]], [0.022, 0.78, 0.24, 0.2, 7, [0.38, 0.34, 0.3], [0.46, 0.41, 0.36]], [0.034, 0.55, 0.24, 0.36, 7, [0.38, 0.34, 0.27], [0.58, 0.5, 0.3]]][kind];
    const limb = (p, q, r, col) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d) || 1, u = d.map(v => v / L), h = Math.hypot(u[0], u[2]) || 1, e1 = [u[2] / h, 0, -u[0] / h], e2 = [u[1] * e1[2], u[2] * e1[0] - u[0] * e1[2], -u[1] * e1[0]], id = [], dk = col.map(v => v * 0.8);
      for (let k = 0; k < 3; k++) { const c = Math.cos(k / 3 * TAU), s = Math.sin(k / 3 * TAU), n = [0, 1, 2].map(i => e1[i] * c + e2[i] * s); id.push(b.v(p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r, n[0], n[1] + 0.3, n[2], dk)); }
      const tip = b.v(q[0], q[1], q[2], u[0], u[1], u[2], col), inn = p.map((v, i) => v + d[i] * 0.3); for (let k = 0; k < 3; k++) b.t(id[k], id[(k + 1) % 3], tip, inn); };
    aTrunk(b, 0, -0.02, 0, rT, top, 4, bark); const a0 = R() * TAU;
    for (let k = 0; k < nl; k++) { const a = a0 + (k * 0.382 + R() * 0.08) * TAU, f = k / (nl - 1), rr = reach * (0.7 + 0.35 * R()) * (1 - 0.45 * f), y0 = fork + (top - fork) * f * 0.85, y1 = (kind === 2 ? 0.72 : 0.7) + 0.27 * f + 0.05 * R(), p = [0, y0, 0], q = [Math.cos(a) * rr, y1, Math.sin(a) * rr]; limb(p, q, rT * 0.5, bark);
      for (const sd of lo ? [-1, 1] : [-1, 1, 0]) { const t = 0.35 + 0.3 * R(), m = p.map((v, i) => v + (q[i] - v) * t), a2 = a + sd * (0.55 + 0.4 * R()), r2 = rr * (sd ? 0.75 + 0.3 * R() : 0.55);
        limb(m, [Math.cos(a2) * r2, y1 + (kind === 2 ? -0.16 : 0.03) + 0.08 * R(), Math.sin(a2) * r2], rT * 0.26, twig); } }
    const g = b.geometry(); g.attributes.color.noSeason = true; return g;
  }
  const MT_FINE = 26;
  const MT_WOODS = 0.5;   // (the chance of a tree in each further 4 m cell of the woods)
  function mtTrees(C) {
    const { root, near } = C, G = MG, R = rng(1967), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const fine = !C.zima && !(World.api.LOD && World.api.LOD.tier === 0), IC = (fine ? [0, 1, 2, 3, 4, 5] : [0, 1, 2]).map(k => new K.IChunks(C.zima ? mtBareGeo(k) : mtTreeGeo(k % 3, k > 2), mat, 128)), icAt = (k, d) => IC[fine && d < MT_FINE ? k + 3 : k];   // (MT_FINE m from the asphalt the finer crowns, not on NIZKA)
      // (128 m chunks: the view from behind the car reaches ~60 m, 256 m ones drew 156k of trees off the picture at 2280 m)
    const roadM = C.roadMask; let n = 0;
    // the single trees OSM has, each on its own spot, before the scattered ones (which keep off them)
    const Ro = rng(1976);
    for (const [x, z] of C.D.trees || []) {
      const q = near(x, z); if (q.d < 1.5 || C.excluded(x, z, true)) continue;
      const h = 8 + Ro() * 6, tone = 0.85 + 0.3 * Ro(), yaw = Ro() * TAU, now = !C.excluded(x, z);   // (now: nothing put up there since)
      if (now) { icAt(0, q.d).add(x, mtGround(x, z) - 0.1, z, yaw, h, h, [tone, tone, tone * 0.95]); mtShadeAt(C, x, z, 0.5 * h + 1.5, MT_SHADE.tree); n++; } C.exclPush(x, z, 4, now ? 0 : 2);
    }
    for (let j = 1; j < G.nz - 1; j += 2) for (let i = 1; i < G.nx - 1; i += 2) {
      const k = j * G.nx + i, kd = G.kind[k]; if (G.wet[k] || kd === 4 || kd === 5 || kd === 7) continue;
      const p = kd === 1 ? 0.5 : kd === 0 ? 0.06 : kd === 6 ? 0.1 : 0.015; if (R() > p) continue;
      const x = G.x0 + i * G.c + (R() - 0.5) * 7, z = G.z0 + j * G.c + (R() - 0.5) * 7, q = near(x, z);
      if (q.d < 3 || C.excluded(x, z, true) || (roadM && roadM(x, z)) || G.SD[k] < 1.5 || G.dT[k] > 760) continue;
      const sd = G.SD[k], sp = sd < 14 && R() < 0.6 ? 2 : R() < 0.12 ? 1 : 0, h = sp === 1 ? 14 + R() * 7 : sp === 2 ? 9 + R() * 5 : 9 + R() * 8;   // (the broad crowns; the narrow ones; willows by the water)
      const tone = 0.85 + 0.3 * R(), col = [tone * (0.95 + 0.1 * R()), tone, tone * (0.9 + 0.1 * R())];
      const yaw = R() * TAU; if (C.excluded(x, z)) continue;
      icAt(sp, q.d).add(x, mtGround(x, z) - 0.1, z, yaw, sp === 1 ? h * 0.9 : h, h, col); mtShadeAt(C, x, z, (sp === 1 ? 0.35 : 0.5) * h + 1.5, MT_SHADE.tree); n++;
    }
    // the woods four times as dense (the chosen "gozd 1"): the cells the loop above leaves out, woods only, with their own random
    // numbers, so every tree above stays where it was
    const Rw = rng(1968); let nw = 0;
    for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < G.nx - 1; i++) {
      if ((i & 1) && (j & 1)) continue;
      const k = j * G.nx + i; if (G.kind[k] !== 1 || G.wet[k] || Rw() > MT_WOODS * (1 - 0.7 * sstep(220, 420, G.dT[k]))) continue;   // (thinner far from the circuit: the vertices)
      const x = G.x0 + i * G.c + (Rw() - 0.5) * 4.4, z = G.z0 + j * G.c + (Rw() - 0.5) * 4.4, q = near(x, z);
      if (q.d < 5.5 || C.excluded(x, z, true) || (roadM && roadM(x, z)) || G.SD[k] < 1.5 || G.dT[k] > 760) continue;
      const sd = G.SD[k], sp = sd < 14 && Rw() < 0.6 ? 2 : Rw() < 0.12 ? 1 : 0, h = sp === 1 ? 13 + Rw() * 7 : sp === 2 ? 8 + Rw() * 5 : 7.5 + Rw() * 8;
      const tone = 0.8 + 0.32 * Rw(), col = [tone * (0.95 + 0.1 * Rw()), tone, tone * (0.9 + 0.1 * Rw())];
      const yaw = Rw() * TAU; if (C.excluded(x, z)) continue;
      icAt(sp, q.d).add(x, mtGround(x, z) - 0.1, z, yaw, sp === 1 ? h * 0.9 : h, h, col); mtShadeAt(C, x, z, (sp === 1 ? 0.35 : 0.5) * h + 1.5, MT_SHADE.tree); n++; nw++;
    }
    const LT = World.rastje && !C.zima ? World.rastje.listje(C.def, IC) : null;   // (Realizem G: the leaves' measured hue, js/world-rastje.js)
    for (const ic of IC) ic.addTo(root, true);
    C.out.treeN = n; C.out.woodsN = nw;
    if (C.rastjeTla || LT) C.out.rastje = { moc: World.rastje.MOC, tla: C.rastjeTla, drevesa: LT };
  }

  /* ---- the junctions (def.junctions): the side road's leg from the circuit's edge out past its fence (the barrier opens into its mouth up to
     the fence, Core: def.walls), its sidewalks and street lamps beyond; in the mouth the paved corners, the zebra crossing and the stop line;
     the street furniture of the junction, all of it knockable (World props -> Core's loose props): traffic signals on poles with their mast
     arms over the road (the circuit's and the side road's), a controller cabinet, stop signs, other signs, a hydrant, a bin, a lamp, bollards ---- */
  function mtLegs(C) {
    const { T, def, w } = C, JOFF = def.junctionOff || 11.5;
    C.legs = (def.junctions || []).map(([d, sd, ang, hw, kind, len, what]) => {
      const s = C.sAt(d), i = T.idx(s), a = ang * Math.PI / 180, tx = T.tx[i], tz = T.tz[i], nx = T.nx[i] * sd, nz = T.nz[i] * sd, ca = Math.cos(a), sa = Math.sin(a);
      const ux = tx * ca + nx * sa, uz = tz * ca + nz * sa, sn = Math.max(0.35, sa);
      const ct = ca / sn, e = hw / sn, qa = Math.min(w * ct, (w + JOFF) * ct) - e - 4.5, qb = Math.max(w * ct, (w + JOFF) * ct) + e + 4.5;   // (the mouth along the road, as the track's def.walls opens it)
      return { d, sd, a, hw, kind, len, what, s, i, cx: T.px[i], cz: T.pz[i], ux, uz, vx: -uz, vz: ux, tx, tz, nx, nz, r0: w / sn, rF: (w + JOFF) / sn, rEnd: (w + JOFF) / sn + len, qa, qb };
    });
  }
  function mtJunctions(C) {
    const { T, w, root, scen, out, near, aMat, lMat, exclPush } = C, legs = C.legs || [], W1 = [1, 1, 1], wh = [0.94, 0.94, 0.9], walk = [0.78, 0.77, 0.74], curbC = [0.66, 0.65, 0.62];
    const gr = new K.Chunks(192, true), gm = new GB(), gs = new K.Chunks(192, true);
    const prop = (kind, x, z, yaw, col) => { const q = near(x, z); if (q.d > -0.7 || Math.abs(q.lat) < w + 0.7) return false; out.props.push({ kind, x, z, yaw: yaw || 0, col: col || 0, i: q.i }); C.nJ = (C.nJ || 0) + 1; return true; };
    for (const L of legs) {
      const P = (r, v) => [L.cx + L.ux * r + L.vx * v, L.cz + L.uz * r + L.vz * v], Q = (r, v, y) => { const p = P(r, v); return [p[0], y, p[1]]; };
      const yaw = (x, z) => Math.atan2(z, x), yU = yaw(L.ux, L.uz), yV = yaw(L.vx, L.vz), yN = yaw(-L.nx, -L.nz), yT = yaw(-L.tx, -L.tz);
      // the leg beyond the fence: asphalt, sidewalks with curbs, lamps
      for (let r = L.r0 - 0.3; r < L.rF + 0.6; r += 3) { const r1 = Math.min(L.rF + 0.6, r + 3), g = gr.get(...P(r, 0)), y = 0.024, A = Q(r, -L.hw, y), B = Q(r, L.hw, y), Cq = Q(r1, L.hw, y), Dq = Q(r1, -L.hw, y), uv = (p) => [p[0] / 8, -p[2] / 8], c = [0.8, 0.8, 0.82];   // the carriageway in the mouth
        g.quadUp(A, B, Cq, Dq, [c, c, c, c], [uv(A), uv(B), uv(Cq), uv(Dq)]); }
      // (where the straight leg would run into the water it ends on the bank: OpenStreetMap has no road on over the water at any of them)
      const low = (r) => Math.min(...[-1, 0, 1].map(k => mtGround(...P(r, k * (L.hw + 2.2)))));
      let rE = L.rF + 0.6; while (rE < L.rEnd && low(rE) > WL + 0.3) rE += 0.5;
      if (rE < L.rEnd) { while (rE > L.rF + 4 && low(rE) < -0.75) rE -= 0.5; } else rE = L.rEnd;
      for (let r = L.rF + 0.6; r < rE; r += 4) { const r1 = Math.min(rE, r + 4), g = gr.get(...P(r, 0));
        mtDrape([P(r, -L.hw), P(r, L.hw), P(r1, L.hw), P(r1, -L.hw)], 0.07, WL + 0.05, F => mtFan(g, F, [0.86, 0.86, 0.88], 8));
        for (const sg of [-1, 1]) { const gg = gs.get(...P(r, sg * L.hw)), v0 = sg * L.hw, v1 = sg * (L.hw + 2.2), a = Math.min(v0, v1), b = Math.max(v0, v1);
          mtDrape([P(r, a), P(r, b), P(r1, b), P(r1, a)], 0.2, WL + 0.05, F => mtFan(gg, F, walk, 1.5));
          for (let q = r; q < r1; q += 2) { const q1 = Math.min(r1, q + 2), y0 = mtGround(...P(q, v0)), y1 = mtGround(...P(q1, v0));
            gg.quadO(Q(q, v0, y0 - 0.1), Q(q1, v0, y1 - 0.1), Q(q1, v0, y1 + 0.2), Q(q, v0, y0 + 0.2), curbC, Q(q, sg * (L.hw + 1), y0)); } }
        if (Math.floor(r / 20) !== Math.floor((r + 4) / 20) && r > L.rF + 6) { const [lx, lz] = P(r, L.hw + 1.4), gL = scen.get(lx, lz), ly = mtGround(lx, lz);
          cyl(gL, lx, ly - 0.2, lz, 0.09, 8.4, 5, [0.55, 0.56, 0.58], null, 0.06); box(gL, lx - L.vx * 1.0, ly + 8.0, lz - L.vz * 1.0, 2.0, 0.1, 0.1, yV, [0.55, 0.56, 0.58]); box(gL, lx - L.vx * 1.9, ly + 7.8, lz - L.vz * 1.9, 0.7, 0.2, 0.3, yV, [0.4, 0.42, 0.45], [0.5, 0.52, 0.55]); }
      }
      // the road closed beyond the fence: a barricade striped orange and white
      { const r = L.rF + 2.5, g = scen.get(...P(r, 0)); for (const v of [-L.hw * 0.5, L.hw * 0.5]) { const [x, z] = P(r, v); box(g, x, 0, z, 0.08, 1.0, 0.08, yV, [0.4, 0.4, 0.42]); }
        for (let k = 0; k < 2; k++) { const [x, z] = P(r, 0), y = 0.55 + k * 0.32; box(g, x, y, z, L.hw * 1.4, 0.22, 0.05, yV, k ? [0.95, 0.95, 0.94] : [0.96, 0.45, 0.08]); } }
      // in the mouth: the paved corners either side of the leg (1 m cells: inside the barrier, off the circuit, off the leg's width)
      const sn = Math.sin(L.a);
      for (let q = L.qa - 3; q <= L.qb + 3; q += 0.5) {
        const s = L.s + q, i = T.idx(s), bar = L.sd > 0 ? T.br[i] : T.bl[i]; if (bar < w + 3) continue;
        for (let l = w + 0.6; l < bar - 0.3; l += 0.5) {
          const l1 = Math.min(bar - 0.3, l + 0.5), cs = [[q, l], [q + 0.5, l], [q + 0.5, l1], [q, l1]].map(([qq, ll]) => C.atSf(L.s + qq, L.sd * ll));
          const mx = (cs[0][0] + cs[2][0]) / 2, mz = (cs[0][1] + cs[2][1]) / 2, v = (mx - L.cx) * L.vx + (mz - L.cz) * L.vz, r = (mx - L.cx) * L.ux + (mz - L.cz) * L.uz, sg = v < 0 ? -1 : 1;
          if (r < L.r0 - 0.5 || Math.abs(v) < L.hw - 0.3 || Math.abs(v) > L.hw + 3.1) continue;   // (the sidewalks along the leg's edges; grass beyond them)
          const v0 = -sg * (L.cx * L.vx + L.cz * L.vz), F = mtCut(mtCut(cs, sg * L.vx, sg * L.vz, v0 - L.hw - 0.2), -sg * L.vx, -sg * L.vz, L.hw + 2.6 - v0);   // (cut straight along both edges)
          if (F.length > 2) mtFan(gs.get(mx, mz), F.map(p => [p[0], 0.06, p[1]]), walk, 1.5);
        }
      }
      // markings in the mouth: the zebra crossing over the leg, the stop line on the lane coming in
      const z0 = L.r0 + 2.4, z1 = L.r0 + 5.4, yM = 0.045;
      if (z1 < L.rF - 1) { for (let v = -L.hw + 0.4; v < L.hw - 0.3; v += 1.0) gm.quadUp(Q(z0, v, yM), Q(z0, v + 0.5, yM), Q(z1, v + 0.5, yM), Q(z1, v, yM), [wh, wh, wh, wh]);
        gm.quadUp(Q(z1 + 1.0, 0, yM), Q(z1 + 1.0, L.hw - 0.2, yM), Q(z1 + 1.4, L.hw - 0.2, yM), Q(z1 + 1.4, 0, yM), [wh, wh, wh, wh]);
        if (L.hw >= 3.5) for (let r = z1 + 1.6; r < L.rF - 0.6; r += 3) gm.quadUp(Q(r, -0.08, yM), Q(r, 0.08, yM), Q(Math.min(r + 1.6, L.rF - 0.6), 0.08, yM), Q(Math.min(r + 1.6, L.rF - 0.6), -0.08, yM), [[0.95, 0.75, 0.12], [0.95, 0.75, 0.12], [0.95, 0.75, 0.12], [0.95, 0.75, 0.12]]); }
      // a worn crossing over the circuit itself where the island's lights are (the island's roads are public outside race week)
      if (L.kind === 'sig') { const qc = -(L.hw / sn + 2.6), gw = [0.74, 0.74, 0.72]; for (let l = -w + 0.6; l < w - 0.4; l += 1.1) { const a = C.atSf(L.s + qc - 1.5, l), b = C.atSf(L.s + qc - 1.5, l + 0.55), c = C.atSf(L.s + qc + 1.5, l + 0.55), d = C.atSf(L.s + qc + 1.5, l);
        gm.quadUp([a[0], 0.04, a[1]], [b[0], 0.04, b[1]], [c[0], 0.04, c[1]], [d[0], 0.04, d[1]], [gw, gw, gw, gw]); } }
      if (L.what === 'beach') { const [bx, bz] = P(L.rF + 7, -(L.hw + 1.4)), g = scen.get(bx, bz);   // the bus stop's shelter beyond the fence (glass on a steel frame)   // its shelter beyond the fence (glass on a steel frame)
        box(g, bx, 0.06, bz, 3.6, 0.08, 1.5, yU, [0.5, 0.52, 0.55]); box(g, bx, 2.4, bz, 3.8, 0.12, 1.7, yU, [0.3, 0.32, 0.36], [0.4, 0.42, 0.46]);
        for (const e of [-1.7, 1.7]) box(g, bx + L.ux * e, 0, bz + L.uz * e, 0.1, 2.4, 1.4, yU, [0.6, 0.7, 0.78]);
        box(g, bx - L.vx * 0.7, 0, bz - L.vz * 0.7, 3.5, 2.4, 0.06, yU, [0.55, 0.68, 0.76]); }
      exclPush(...P(L.rF * 0.6, 0), Math.max(8, L.rF * 0.6));
    }
    // the furniture (def.furniture: on the corners of each mouth, facing its way), every piece knockable
    for (const [d, sd, kind, l, face, col, j] of C.def.furniture || []) {
      const L = legs[j], s = C.sAt(d), i = T.idx(s), [x, z] = C.atSf(s, sd * l), tx = T.tx[i], tz = T.tz[i];
      const yaw = face === 'N' ? Math.atan2(-T.nz[i] * sd, -T.nx[i] * sd) : face === 'F' ? Math.atan2(tz, tx) : face === 'B' ? Math.atan2(-tz, -tx) : Math.atan2(L.uz, L.ux);
      prop(kind, x, z, yaw, col);
    }
    gr.addTo(root, aMat, false, true); gs.addTo(root, new THREE.MeshLambertMaterial({ map: C.tex.paving, vertexColors: true }), false, true);
    if (!gm.empty) { const m = new THREE.Mesh(gm.geometry(), lMat); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
    // OSM's own street furniture round the circuit: inside the barriers knockable, outside it as scenery (hydrants, bollards, benches, signs)
    const F = C.D.fur || {}, KN = { fire_hydrant: 'hydrant', bollard: 'bollard', waste_basket: 'bin', street_lamp: 'lamp', traffic_signals: 'signal' };
    const steel = [0.5, 0.52, 0.55], wood = [0.5, 0.36, 0.22];
    const inBld = (x, z) => (C.D.bld || []).some(b => K.inPoly(b[4], x, z));   // (OSM also maps what stands under a building's roof)
    for (const cl in F) for (const [x, z, f] of F[cl]) {
      const q = near(x, z);
      if (q.d < -0.7 && Math.abs(q.lat) > w + 0.8 && KN[cl]) { prop(KN[cl], x, z, 0); continue; }
      if (q.d < 0.6) continue;
      const g = scen.get(x, z), y = mtGround(x, z);
      if (cl === 'fire_hydrant') { cyl(g, x, y, z, 0.16, 0.6, 6, [0.82, 0.1, 0.08], [0.93, 0.93, 0.9]); }
      else if (cl === 'bollard') cyl(g, x, y, z, 0.1, 0.95, 6, [0.25, 0.26, 0.28], [1, 0.8, 0.1]);
      else if (cl === 'bench') {   // (its back turned from the path: f is the way to the nearest one)
        const a = f + Math.PI / 2, bx = Math.cos(f), bz = Math.sin(f);
        box(g, x, y + 0.4, z, 1.8, 0.08, 0.5, a, wood); box(g, x, y, z, 1.6, 0.4, 0.06, a, [0.3, 0.3, 0.32], null, true); box(g, x - bx * 0.26, y + 0.55, z - bz * 0.26, 1.8, 0.34, 0.06, a, wood); }
      else if (cl === 'picnic_table') { if (C.excluded(x, z)) continue; const nx = -Math.sin(f), nz = Math.cos(f);
        box(g, x, y + 0.7, z, 1.8, 0.07, 0.75, f, wood, [0.6, 0.45, 0.29]); box(g, x, y, z, 1.2, 0.7, 0.1, f, [0.4, 0.29, 0.18], null, true);
        for (const e of [-0.72, 0.72]) { box(g, x + nx * e, y + 0.42, z + nz * e, 1.8, 0.06, 0.28, f, wood, [0.6, 0.45, 0.29]); }
        exclPush(x, z, 2.6); }
      else if (cl === 'lift_gate') { box(g, x, y, z, 0.35, 1.05, 0.35, f, [0.9, 0.72, 0.15]); box(g, x - Math.sin(f) * 2.2, y + 0.9, z + Math.cos(f) * 2.2, 4.4, 0.1, 0.06, f + Math.PI / 2, [0.93, 0.93, 0.92]); }
      else if (cl === 'gate') { const a = f + Math.PI / 2, cx = Math.cos(a), cz = Math.sin(a); for (const e of [-1.9, 1.9]) box(g, x + cx * e, y, z + cz * e, 0.12, 1.3, 0.12, a, steel, null, true);
        for (const h of [0.35, 0.75, 1.15]) box(g, x, y + h, z, 3.7, 0.06, 0.05, a, steel); }
      else if (cl === 'bus_stop') { box(g, x, y, z, 0.08, 2.6, 0.08, f, steel, null, true); box(g, x, y + 2.0, z, 0.05, 0.6, 0.45, f + Math.PI / 2, [0.2, 0.4, 0.75]); }
      else if (cl === 'bicycle_parking') { const a = f + Math.PI / 2, cx = Math.cos(a), cz = Math.sin(a); for (let e = -1.6; e <= 1.7; e += 0.8) { const px = x + cx * e, pz = z + cz * e, dx = Math.cos(f) * 0.35, dz = Math.sin(f) * 0.35;
        for (const k of [-1, 1]) box(g, px + dx * k, y, pz + dz * k, 0.05, 0.8, 0.05, f, steel, null, true); box(g, px, y + 0.8, pz, 0.75, 0.05, 0.05, f, steel); } }
      else if (cl === 'information' || cl === 'stop' || cl === 'give_way') { box(g, x, y, z, 0.07, 2.2, 0.07, 0, [0.4, 0.4, 0.42]); box(g, x, y + 1.6, z, 0.06, 0.6, 0.6, hash(x, z) * TAU, cl === 'stop' ? [0.85, 0.1, 0.1] : [0.2, 0.4, 0.75]); }
      else if (cl === 'drinking_water') cyl(g, x, y, z, 0.2, 0.95, 6, [0.3, 0.45, 0.35], [0.5, 0.52, 0.55]);
      else if (cl === 'vending_machine') {   // (a plain drinks machine, its front to the circuit; no signs. OSM's toilets are all rooms inside the buildings: not drawn)
        if (C.excluded(x, z) || inBld(x, z)) continue; const i = T.nearestIdx(x, z), a = Math.atan2(T.tz[i], T.tx[i]), sg = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? -1 : 1, nx = T.nx[i] * sg, nz = T.nz[i] * sg;
        box(g, x, y, z, 0.95, 1.85, 0.8, a, [0.27, 0.43, 0.62], [0.7, 0.72, 0.74], true); box(g, x + nx * 0.41, y + 0.55, z + nz * 0.41, 0.78, 1.15, 0.04, a, [0.86, 0.88, 0.9], null, true); }
      else if (cl === 'waste_basket') cyl(g, x, y, z, 0.26, 0.9, 8, [0.3, 0.42, 0.34], [0.22, 0.24, 0.24]);
      else if (cl === 'street_lamp') { const i = T.nearestIdx(x, z), sg = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? -1 : 1, a = Math.atan2(T.nz[i] * sg, T.nx[i] * sg);   // (a path lamp, its arm to the circuit)
        cyl(g, x, y, z, 0.09, 6.2, 6, steel, steel, 0.06); box(g, x + Math.cos(a) * 0.6, y + 6.1, z + Math.sin(a) * 0.6, 1.3, 0.1, 0.22, a, steel, [0.86, 0.86, 0.8]); }
      else if (cl === 'bicycle_rental') {   // (a bicycle hire station: a rail along the path, eight docks and a pay post; no signs)
        if (C.excluded(x, z) || inBld(x, z)) continue; const cx = Math.cos(f), cz = Math.sin(f);
        box(g, x, y, z, 7.4, 0.08, 0.5, f, [0.52, 0.54, 0.56]);
        for (let e = -3.15; e < 3.2; e += 0.9) box(g, x + cx * e, y + 0.08, z + cz * e, 0.14, 0.72, 0.3, f, [0.64, 0.66, 0.68], [0.25, 0.47, 0.7], true);
        box(g, x - cx * 4.1, y, z - cz * 4.1, 0.35, 1.7, 0.25, f, [0.58, 0.6, 0.62], [0.25, 0.47, 0.7], true); exclPush(x, z, 4.2); }
    }
    // OSM's fences, railings, hedges and chains in the park (D.lines): posts and rails every 3 m; not where a side road's leg, a stand or a house is
    for (const [kind, pts] of C.D.lines || []) for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[k + 1], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 3)), yaw = Math.atan2(bz - az, bx - ax), sl = l / m;
      for (let e = 0; e < m; e++) {
        const t = (e + 0.5) / m, x = ax + (bx - ax) * t, z = az + (bz - az) * t, q = near(x, z); if (q.d < 1 || q.d > 140 || C.excluded(x, z) || mtGround(x, z) < -0.3) continue;
        const g = scen.get(x, z), y = mtGround(x, z), px = ax + (bx - ax) * e / m, pz = az + (bz - az) * e / m;
        if (kind === 'hedge') { box(g, x, y - 0.1, z, sl + 0.1, 1.3 + 0.12 * hash(x, z), 0.8, yaw, [0.22, 0.36, 0.17], [0.29, 0.45, 0.21], true); continue; }
        const h = kind === 'fence' ? 1.5 : kind === 'chain' ? 0.8 : 1.05, c = kind === 'fence' ? [0.56, 0.58, 0.58] : [0.62, 0.64, 0.66];
        box(g, px, y, pz, 0.07, h, 0.07, yaw, c, null, true);
        for (const r of kind === 'chain' ? [0.62] : kind === 'fence' ? [0.12, 0.8, 1.45] : [0.5, 1.0]) box(g, x, y + r, z, sl, 0.05, 0.04, yaw, c, null, true);
      }
    }
  }

  /* ---- the footbridge over the circuit and the canal 2437 m after the start (OpenStreetMap, ODbL: ways 1566560232 and 143891409,
     highway=pedestrian, bridge=yes, layer 1; its line from their nodes). Its height, width, material and the way up to it are not in
     the sources (docs/proge/montreal.md: "neznano"): drawn as the chosen "brv 2", a light steel truss footbridge, blue-grey: a 3 m
     deck 5.6 m over the road between the walls, sloping down to the ground at both ends (over the canal on the right, along the
     path on the left), a truss of chords, posts and diagonals as its railing, slender legs outside the walls and on the canal's
     banks. Nothing to hit and nothing on the asphalt; it fades like the Concorde bridge while the followed car is under it. ---- */
  const MT_BRV = { pts: [[-396.05, -945.41], [-359.34, -935.57], [-334.95, -930.36], [-323.15, -927.73], [-298.14, -921.49]], h: 5.6, hw: 1.5, th: 1.3,
    legs: [[0, 0.5], [1, 0], [1, 1], [3, 0.55]] };   // (legs: the part of the line and how far along it)
  const mtOnBrv = (pts) => { const P = MT_BRV.pts; return pts.length < 4 && pts.every(([x, z]) => { for (let k = 0; k + 1 < P.length; k++) { const ax = P[k][0], az = P[k][1], dx = P[k + 1][0] - ax, dz = P[k + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < 4.5) return true; } return false; }); };
  // a square steel member from p to q, w thick; n: a level unit vector across it
  const mtBeam = (g, p, q, w, col, n) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz) || 1, d = [dx / l, dy / l, dz / l], h = w / 2;
    const u = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    const c = (e, a, b) => [e[0] + (n[0] * a + u[0] * b) * h, e[1] + (n[1] * a + u[1] * b) * h, e[2] + (n[2] * a + u[2] * b) * h];
    for (const [a0, b0, a1, b1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadO(c(p, a0, b0), c(p, a1, b1), c(q, a1, b1), c(q, a0, b0), col, mid);
  };
  function mtBrv(C) {
    const { near, addM, exclPush } = C, g = new GB(), P = MT_BRV.pts, HW = MT_BRV.hw, H = MT_BRV.h, TH = MT_BRV.th;
    const st = [0.4, 0.5, 0.63], stL = [0.47, 0.57, 0.69], stD = [0.36, 0.45, 0.57], dk = [0.66, 0.68, 0.7], conc = [0.72, 0.72, 0.7];
    const len = (k) => Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]), l2 = len(2), l3 = len(3);
    const y0 = mtGround(P[0][0], P[0][1]) + 0.04, y4 = mtGround(P[4][0], P[4][1]) + 0.04, Y = [y0, H, H, H + (y4 - H) * l2 / (l2 + l3), y4];   // (the deck's top at the points)
    for (let k = 0; k + 1 < P.length; k++) {
      const [ax, az] = P[k], [bx, bz] = P[k + 1], l = len(k), tx = (bx - ax) / l, tz = (bz - az) / l, nx = -tz, nz = tx, n3 = [nx, 0, nz], np = Math.max(1, Math.round(l / 2.5));
      const at = (t, o, dy) => [ax + (bx - ax) * t + nx * o, Y[k] + (Y[k + 1] - Y[k]) * t + (dy || 0), az + (bz - az) * t + nz * o];
      // the deck: its plates on top, the steel under them
      g.quadUp(at(0, HW), at(0, -HW), at(1, -HW), at(1, HW), [dk, dk, dk, dk]);
      g.quadO(at(0, HW, -0.16), at(1, HW, -0.16), at(1, -HW, -0.16), at(0, -HW, -0.16), stD, at(0.5, 0, 3));
      for (const sg of [-1, 1]) {
        const o = HW * sg;
        mtBeam(g, at(0, o, -0.08), at(1, o, -0.08), 0.18, st, n3); mtBeam(g, at(0, o, TH), at(1, o, TH), 0.14, stL, n3);   // the chords
        for (let q = 0; q < np; q++) { const t0 = q / np, t1 = (q + 1) / np, up = ((q + k) & 1) === 0;
          mtBeam(g, at(t0, o, 0), at(t0, o, TH), 0.09, st, n3);
          mtBeam(g, at(up ? t0 : t1, o, 0), at(up ? t1 : t0, o, TH), 0.07, st, n3); }
        mtBeam(g, at(1, o, 0), at(1, o, TH), 0.09, st, n3);
      }
      for (let d = 0; d <= l; d += 3) exclPush(ax + tx * d, az + tz * d, 5);   // (no tree through it)
    }
    for (const [k, t] of MT_BRV.legs) {
      const [ax, az] = P[k], [bx, bz] = P[k + 1], l = len(k), tx = (bx - ax) / l, tz = (bz - az) / l, nx = -tz, nz = tx, x = ax + (bx - ax) * t, z = az + (bz - az) * t, yd = Y[k] + (Y[k + 1] - Y[k]) * t - 0.16;
      if (near(x, z).d < 1.5) continue;   // (never inside the circuit's walls)
      const t3 = [tx, 0, tz], rot = Math.atan2(nz, nx), ft = [];
      for (const sg of [-1, 1]) { const px = x + nx * (HW + 0.25) * sg, pz = z + nz * (HW + 0.25) * sg, gy = mtGround(px, pz); ft.push([px, gy, pz]);
        box(g, px, gy - 0.6, pz, 0.7, 0.85, 0.7, rot, conc); box(g, px, gy + 0.25, pz, 0.2, yd - gy - 0.25, 0.2, rot, stD); }
      mtBeam(g, [ft[0][0], yd - 0.12, ft[0][2]], [ft[1][0], yd - 0.12, ft[1][2]], 0.22, stD, t3);
      const yb = Math.max(ft[0][1], ft[1][1]) + 0.5;
      if (yd - yb > 2.2) { mtBeam(g, [ft[0][0], yb, ft[0][2]], [ft[1][0], yd - 0.4, ft[1][2]], 0.07, st, t3); mtBeam(g, [ft[1][0], yb, ft[1][2]], [ft[0][0], yd - 0.4, ft[0][2]], 0.07, st, t3); }
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); addM(g, mat, true, true);
    const X0 = (P[1][0] + P[2][0]) / 2, Z0 = (P[1][1] + P[2][1]) / 2; let op = 1;   // (see-through while the followed car is under it: the camera behind the car is above the deck)
    return (t, car) => { const want = car && Math.hypot(car.x - X0, car.z - Z0) < 30 ? 0.18 : 1; if (Math.abs(op - want) < 0.01) return;
      op += (want - op) * 0.12; if (Math.abs(op - want) < 0.02) op = want;
      mat.transparent = op < 0.99; mat.opacity = op; mat.depthWrite = op >= 0.99; };
  }

  /* ---- the Concorde bridge over the circuit (OSM: the Pont de la Concorde and Avenue Pierre-Dupuy, level 1): decks 7.5 m up, concrete
     parapets, piers outside the circuit's barriers; and the small bridges and footbridges of the island over its canals ---- */
  function mtBridges(C) {
    const { D, def, root, aMat, near } = C, g = new K.Chunks(192), gd = new K.Chunks(192, true), conc = [0.74, 0.74, 0.72], concD = [0.56, 0.56, 0.55], HD = 7.5;
    const i0 = C.T.idx(C.sAt(2122)), X0 = C.T.px[i0], Z0 = C.T.pz[i0], cD = [0.9, 0.9, 0.92], RUN = 44;
    /* the bridge's second ramp (OpenStreetMap, ODbL: ways 413000974 and 456332448, highway=unclassified, bridge=yes, layer 1, one way,
       no name): from the island's road right of the circuit up and over the circuit 2130 m after the start, beside the avenue's deck.
       In the data it is a road on level 1 (D.roads) with its bridge's lines (D.bridges), not among the named bridge roads: taken from
       there, turned so its bridge comes first, with the share of its length that is bridge (as the other ramp's "between") */
    const more = [], along = (pts, x, z) => { let c = 0, best = [1e9, 0]; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], l = Math.hypot(bx - ax, bz - az) || 1e-6, t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l), 0, 1), d = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t); if (d < best[0]) best = [d, c + l * t]; c += l; } return [best[0], best[1], c]; };
    for (const [cls, , lv, pts] of D.roads) {
      const e0 = pts[0], e1 = pts[pts.length - 1], eq = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1;
      if (!lv || cls !== 'unclassified' || Math.hypot(e0[0] - X0, e0[1] - Z0) > 300) continue;
      if (D.bridgeRoads.some(b => { const q0 = b[2][0], q1 = b[2][b[2].length - 1]; return (eq(q0, e0) && eq(q1, e1)) || (eq(q0, e1) && eq(q1, e0)); })) continue;
      let c0 = 1e9, c1 = -1e9, len = 0;
      for (const [kind, , bp] of D.bridges) { if (kind !== 'line') continue; const a = along(pts, ...bp[0]), b = along(pts, ...bp[bp.length - 1]); len = a[2]; if (a[0] > 1.5 || b[0] > 1.5) continue; c0 = Math.min(c0, a[1], b[1]); c1 = Math.max(c1, a[1], b[1]); }
      if (c1 < len - 1 || c0 < 1 || c0 > c1) continue;   // (a bridge from part of the way to its end)
      more.push(['Pont de la Concorde', cls, pts.slice().reverse(), (len - c0) / len]);
    }
    /* the cycle and foot deck beside the avenue's (def.bikeDeck [x, z of the ramp's foot, x, z of the bridge's first point]; OpenStreetMap, ODbL:
       way 1566327490, highway=cycleway, bridge=yes, layer 1, and the path it goes on): on the right its path passes under it, turns back and
       climbs; an embankment up to the bridge's first point, the deck after it. The grade, the deck's height (as the avenue's), its width and
       railing are not in the sources: an estimate */
    const BK = def.bikeDeck, bkR = BK && D.bridgeRoads.find(b => b[1] === 'cycleway' && along(b[2], X0, Z0)[0] < 30);
    if (bkR) { const S = bkR[2], cb = along(S, BK[2], BK[3])[1]; let c = 0, c1 = 1e9;   // (c1: up at the deck's height 3 m before the circuit's wall)
      for (let k = 0; k + 1 < S.length && c1 > 1e8; k++) { const [ax, az] = S[k], [bx, bz] = S[k + 1], l = Math.hypot(bx - ax, bz - az); for (let t = 0; t < l; t += 1) if (c + t > cb && near(ax + (bx - ax) * t / l, az + (bz - az) * t / l).d < 3) { c1 = c + t; break; } c += l; }
      more.push(['Pont de la Concorde', 'bike', S, { c0: along(S, BK[0], BK[1])[1], cb, c1, by: more.map(m => m[2]) }]); }
    for (const [nm, cls, pts, lev] of D.bridgeRoads.concat(more)) {
      if (!/Concorde|Pierre-Dupuy/.test(nm) || cls === 'cycleway') continue;
      const bike = cls === 'bike' ? lev : null, th = bike ? 0.7 : 1.3, hw = bike ? 1.5 : cls === 'tertiary' ? 4.2 : 3.6, part = bike ? null : typeof lev === 'number' ? [0, lev] : /between': \[0\.0, (0\.\d+)\]/.exec(lev || ''), seg = [], S = [];
      for (let k = 0; k + 1 < pts.length; k++) { const l = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); if (l >= 0.5) seg.push([pts[k], pts[k + 1], l]); }
      // the stations along the way (every ~6 m), the corners mitred: the slabs share their edges (no gaps on the outside of a bend)
      let cum = 0;
      seg.forEach(([a, b, l], k) => { const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, n = Math.ceil(l / 6);
        for (let q = k ? 1 : 0; q <= n; q++) S.push({ x: a[0] + (b[0] - a[0]) * q / n, z: a[1] + (b[1] - a[1]) * q / n, nx, nz, c: cum + l * q / n });
        cum += l; const e = S[S.length - 1], nb = seg[k + 1];
        if (nb) { const mx = -(nb[1][1] - nb[0][1]) / nb[2] + nx, mz = (nb[1][0] - nb[0][0]) / nb[2] + nz, ml = Math.hypot(mx, mz) || 1, cs = Math.max(0.5, (mx * nx + mz * nz) / ml); e.nx = mx / ml / cs; e.nz = mz / ml / cs; } });
      // (the cycle deck: beside the second ramp, not into it: moved out to the edge of the ramp as it is drawn here, up to 0.95 m)
      if (bike) for (const s of S) if (s.c > bike.cb) for (const w of bike.by) for (let k = 0; k + 1 < w.length; k++) { const [ax, az] = w[k], ux = w[k + 1][0] - ax, uz = w[k + 1][1] - az, l2 = ux * ux + uz * uz || 1e-6, t = clamp(((s.x - ax) * ux + (s.z - az) * uz) / l2, 0, 1), dx = s.x - ax - ux * t, dz = s.z - az - uz * t, d = Math.hypot(dx, dz); if (d > 0.5 && d < 3.6 + hw + 0.05) { const f = (3.6 + hw + 0.05) / d - 1; s.x += dx * f; s.z += dz * f; } }
      /* the ramp down to the circuit (OSM: a bridge, layer 1, only over the first part of the way, the road on the ground after it):
         the deck comes down over RUN metres either side of the bridge's end (half its height there, an embankment between walls after
         it; the grade is not in the sources) and meets the ground outside the circuit's wall; the other ways stay HD up.
         The circuit's wall has no opening there: the ramp is on the ground at the last station whose two edges are still 2 m outside
         the wall (cE), and nothing of the way is drawn at or inside the wall (below) */
      const cB = part ? +part[1] * cum : 1e9, eD = (s) => Math.min(near(s.x + s.nx * hw, s.z + s.nz * hw).d, near(s.x - s.nx * hw, s.z - s.nz * hw).d);
      let cE = cB + RUN;
      if (part) { let ok = cB - RUN; for (const s of S) { if (s.c <= cB - RUN) continue; if (eD(s) < 2) { cE = Math.min(cE, Math.max(ok, cB - RUN + 30)); break; } ok = s.c; } }
      const hAt = bike ? (c) => HD * clamp((c - bike.c0) / (bike.c1 - bike.c0), 0, 1) : (c) => HD * clamp((cE - c) / (cE - cB + RUN), 0, 1);
      let lastP = -1e9;
      for (let q = 0; q + 1 < S.length; q++) {
        const s0 = S[q], s1 = S[q + 1], x0 = s0.x, z0 = s0.z, x1 = s1.x, z1 = s1.z, h0 = hAt(s0.c), h1 = hAt(s1.c), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        if (Math.hypot(x0 - X0, z0 - Z0) > 520) continue;
        const flat = h0 < 0.05 && h1 < 0.05, emb = bike ? s0.c < bike.cb - 0.01 : s0.c >= cB - 0.01, y0 = Math.max(h0, 0.04), y1 = Math.max(h1, 0.04);
        if (flat && near(mx, mz).d < 0.6) continue;   // (the mouth at the circuit: the junction's own asphalt, nothing on the circuit)
        if (Math.min(h0, h1) < 4 && Math.min(eD(s0), eD(s1)) < 0.3) continue;   // (no low slab or parapet through the circuit's wall)
        if (part && s0.c > cB - RUN) C.exclPush(mx, mz, hw + 2.5, typeof lev === 'number' ? 1 : 0);   // (no tree through the ramp; the second ramp's as "put up since": every other tree stays the one it was)
        if (bike && Math.hypot(mx - X0, mz - Z0) < 130) C.exclPush(mx, mz, hw + 2.5, 1);
        const A = [x0 + s0.nx * hw, y0, z0 + s0.nz * hw], B = [x0 - s0.nx * hw, y0, z0 - s0.nz * hw], Cq = [x1 - s1.nx * hw, y1, z1 - s1.nz * hw], Dq = [x1 + s1.nx * hw, y1, z1 + s1.nz * hw], uv = (p) => [p[0] / 8, -p[2] / 8];
        gd.get(x0, z0).quadUp(A, B, Cq, Dq, [cD, cD, cD, cD], [uv(A), uv(B), uv(Cq), uv(Dq)]);
        if (flat) continue;
        const gg = g.get(x0, z0), l0 = emb ? Math.min(-0.3, mtGround(x0, z0) - 0.3) : h0 - th, l1 = emb ? Math.min(-0.3, mtGround(x1, z1) - 0.3) : h1 - th;
        if (!emb) gg.quadO([A[0], l0, A[2]], [Dq[0], l1, Dq[2]], [Cq[0], l1, Cq[2]], [B[0], l0, B[2]], concD, [mx, y0 + 3, mz]);   // underside (seen from the road)
        for (const sg of [-1, 1]) { const e0 = [x0 + s0.nx * hw * sg, z0 + s0.nz * hw * sg], e1 = [x1 + s1.nx * hw * sg, z1 + s1.nz * hw * sg], f0 = [e0[0] - s0.nx * sg * 0.3, e0[1] - s0.nz * sg * 0.3], f1 = [e1[0] - s1.nx * sg * 0.3, e1[1] - s1.nz * sg * 0.3], ox = (s0.nx + s1.nx) / 2 * sg, oz = (s0.nz + s1.nz) / 2 * sg;
          gg.quadO([e0[0], l0, e0[1]], [e1[0], l1, e1[1]], [e1[0], y1 + 1.0, e1[1]], [e0[0], y0 + 1.0, e0[1]], conc, [mx - ox * 2, y0, mz - oz * 2]);   // the outer face and the parapet (the embankment's wall down to the ground)
          gg.quadO([f0[0], y0, f0[1]], [f1[0], y1, f1[1]], [f1[0], y1 + 1.0, f1[1]], [f0[0], y0 + 1.0, f0[1]], [0.82, 0.82, 0.8], [mx + ox * (hw + 2), y0, mz + oz * (hw + 2)]);
          gg.quadUp([f0[0], y0 + 1.0, f0[1]], [e0[0], y0 + 1.0, e0[1]], [e1[0], y1 + 1.0, e1[1]], [f1[0], y1 + 1.0, f1[1]], [[0.86, 0.86, 0.84], [0.86, 0.86, 0.84], [0.86, 0.86, 0.84], [0.86, 0.86, 0.84]]); }
        // piers under the bridge (not under the embankment), at least 30 m apart and 3 m clear of the circuit's walls
        if (!emb && l0 > 1.2 && s0.c - lastP >= 30 && near(x0, z0).d > 3 && !(bike && S.some(e => e.c < bike.cb && Math.hypot(e.x - x0, e.z - z0) < 4))) { const yb = Math.min(-0.2, mtGround(x0, z0)); box(gg, x0, yb - 1, z0, 1.4, l0 - yb + 1, hw * 1.6, Math.atan2(s0.nz, s0.nx), concD); lastP = s0.c; }
      }
    }
    const bm = new THREE.MeshLambertMaterial({ vertexColors: true }), ba = aMat.clone();
    g.addTo(root, bm, true, true); gd.addTo(root, ba, false, true);
    let op = 1;   // the decks fade out while the followed car drives under them (the high cameras would lose it)
    return (t, car) => { const under = car && Math.hypot(car.x - X0, car.z - Z0) < 34, want = under ? 0.18 : 1; if (Math.abs(op - want) < 0.01) return;
      op += (want - op) * 0.12; if (Math.abs(op - want) < 0.02) op = want;
      for (const m of [bm, ba]) { m.transparent = op < 0.99; m.opacity = op; m.depthWrite = op >= 0.99; } };
  }

  /* ---- the rowing basin beside the straight: the lanes' buoy lines (white, orange near the ends), the start pontoon, the finish
     tower and its small stand; boathouses come from OSM ---- */
  function mtBasin(C) {
    const B = C.D.water.filter(w => w[0] === 'basin').map(w => w[1][0]).sort((a, b) => b.length - a.length)[0]; if (!B) return;
    let cx = 0, cz = 0; for (const p of B) { cx += p[0]; cz += p[1]; } cx /= B.length; cz /= B.length;
    let sxx = 0, szz = 0, sxz = 0; for (const p of B) { const dx = p[0] - cx, dz = p[1] - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
    const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th), vx = -uz, vz = ux;
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of B) { const dx = p[0] - cx, dz = p[1] - cz, a = dx * ux + dz * uz, b = dx * vx + dz * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const geo = (() => { const g = new GB(); ico(g, 0, 0, 0, 0.22, 0.7, [1, 1, 1], rng(5), 0); return g.geometry(); })();
    const buoys = new K.IChunks(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), 256), y = WL + 0.05, bm = (b0 + b1) / 2, nl = 9, lw = 13.5;
    for (let k = 0; k < nl; k++) { const b = bm + (k - (nl - 1) / 2) * lw; if (b < b0 + 4 || b > b1 - 4) continue;
      for (let a = a0 + 30; a < a1 - 30; a += 12.5) { const x = cx + ux * a + vx * b, z = cz + uz * a + vz * b; if (!K.inPoly(B, x, z) || K.polyDist(B, x, z) < 3) continue;
        const end = a < a0 + 130 || a > a1 - 130; buoys.add(x, y, z, 0, 1, 1, end ? [1, 0.45, 0.08] : [0.96, 0.96, 0.94]); } }
    buoys.addTo(C.root, false);
    const g = C.scen, P = (a, b) => [cx + ux * a + vx * b, cz + uz * a + vz * b], yaw = Math.atan2(uz, ux);
    { const [x, z] = P(a0 + 22, bm); box(g.get(x, z), x, WL - 0.3, z, 3, 0.7, (b1 - b0) * 0.85, yaw, [0.55, 0.5, 0.44], [0.62, 0.58, 0.5]); }   // the start pontoon across the lanes
    { const [x, z] = P(a1 - 25, b1 + 14), gg = g.get(x, z);   // the finish tower beside the water and a small stand
      box(gg, x, -0.2, z, 7, 13, 7, yaw, [0.9, 0.9, 0.88], [0.6, 0.62, 0.64]); box(gg, x, 9, z, 8, 3, 8, yaw, [0.3, 0.42, 0.52], [0.86, 0.86, 0.84]); box(gg, x, 12, z, 9, 0.4, 9, yaw, [0.92, 0.92, 0.9]);
      for (let r = 0; r < 8; r++) { const [sx, sz] = P(a1 - 70, b1 + 8 + r * 0.9); box(gg, sx, -0.2, sz, 34, 0.5 + r * 0.45, 0.9, yaw, r % 2 ? [0.62, 0.64, 0.68] : [0.68, 0.7, 0.74]); }
      C.exclPush(x, z, 14); }
  }

  /* ---- the island's own character (4th look round): the built-up island's shores. Stones along the river, the canals and the rowing basin
     (the outline from OpenStreetMap, the stones an approximation: no open source has them one by one), the quays OpenStreetMap maps on the
     basin's shore, left empty (OSM: mooring=no), cattails along the lagoons and in the mapped wetland,
     the flower beds of the mapped gardens. Only where the camera behind the car sees them (within MT_KRAJ.r m of the centre line); its own
     random numbers, after the trees: none of them moves ---- */
  const MT_KRAJ = { r: 50, quays: [[[-175.3, -1112.4], [-177.1, -1112], [-173.8, -1097], [-172.1, -1097.3]], [[-171.6, -1077.4], [-168.2, -1077.9], [-166.4, -1068.9], [-169.7, -1068.1]], [[-168.1, -1058.8], [-164.5, -1059.5], [-164, -1057.3], [-167.6, -1056.6]],
    [[-80.4, -646.5], [-76.9, -647], [-70.7, -617.3], [-74.2, -616.4]], [[-67.9, -588.4], [-64.8, -588.9], [-62.7, -579.6], [-65.9, -578.9]], [[29.8, -134.2], [31.5, -134.5], [34.9, -119.6], [33.3, -119.3]]],
    bed: [-153.4, -659] };   // (the round garden beside the hairpin's run-up: its middle)
  function mtStoneGeo() {   // (a broken block: four uneven sides and a tilted top, 10 faces)
    const g = new GB(), b = [[-0.56, 0, -0.42], [-0.48, 0, 0.5], [0.52, 0, 0.44], [0.6, 0, -0.5]], t = [[-0.3, 0.56, -0.24], [-0.34, 0.7, 0.26], [0.26, 0.5, 0.3], [0.36, 0.42, -0.2]], c = [1, 1, 1], d = [0.6, 0.6, 0.6], o = [0, 0.2, 0];
    for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; g.triO(b[k], b[q], t[q], d, o, d, c); g.triO(b[k], t[q], t[k], d, o, c, c); }
    g.triO(t[0], t[1], t[2], c, o); g.triO(t[0], t[2], t[3], c, o); return g.geometry();
  }
  function mtReedGeo() {   // (a clump of cattails, 1 m tall: blades of one face each, two brown heads on their stalks)
    const g = new GB(), R = rng(77), a = [0.2, 0.29, 0.12], e = [0.5, 0.55, 0.26], br = [0.3, 0.18, 0.09];
    for (let k = 0; k < 7; k++) { const w = k * 2.4 + R(), r = 0.05 + 0.16 * R(), x = Math.cos(w) * r, z = Math.sin(w) * r, h = 0.62 + 0.38 * R(), l = 0.1 + 0.16 * R(), v = w + 1.3; g.tri([x - Math.cos(v) * 0.045, 0, z - Math.sin(v) * 0.045], [x + Math.cos(v) * 0.045, 0, z + Math.sin(v) * 0.045], [x + Math.cos(w) * l, h, z + Math.sin(w) * l], a, a, e); }
    for (const [x, z, h] of [[0.06, 0.03, 0.98], [-0.09, 0.05, 0.88]]) for (const v of [0, 1.57]) { const p = Math.cos(v) * 0.03, q = Math.sin(v) * 0.03; g.tri([x - p, h - 0.2, z - q], [x + p, h - 0.2, z + q], [x, h + 0.04, z], br, br, br); }
    return g.geometry();
  }
  function mtBloomGeo() {   // (a low mound: green at the foot, the colour of its flowers on top)
    const g = new GB(), n = 5, f = [0.16, 0.26, 0.1], c = [1, 1, 1], o = [0, 0, 0]; for (let k = 0; k < n; k++) { const a = k / n * TAU, b = (k + 1) / n * TAU, p = (w, r, y) => [Math.cos(w) * r, y, Math.sin(w) * r];
      g.triO(p(a, 0.5, 0), p(a, 0.36, 0.3), p(b, 0.36, 0.3), f, o, c, c); g.triO(p(a, 0.5, 0), p(b, 0.36, 0.3), p(b, 0.5, 0), f, o, c, f); g.triO(p(a, 0.36, 0.3), [0, 0.44, 0], p(b, 0.36, 0.3), c, o); }
    return g.geometry();
  }
  function mtKraj(C) {
    const { root, near } = C, G = MG, R = rng(2712), lo = World.api && World.api.LOD && World.api.LOD.tier === 0, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), st = C.out.kraj = { kamni: 0, rogoz: 0, cvet: 0 };
    const Q = MT_KRAJ.quays, inQuay = (x, z, m) => Q.some(q => K.inPoly(q, x, z) || K.polyDist(q, x, z) < m), dry = (x, z) => near(x, z).d > 1.2 && !(C.roadMask && C.roadMask(x, z)), free = (x, z) => dry(x, z) && !C.excluded(x, z);
    // the rowing basin's service road runs 5 m from the water: its coarse mask (4 m cells) kept every stone off the bank, so there the road's
    // own edge counts (its segments near the circuit, by 16 m cells)
    const segs = new Map(); for (const [cls, hw, lv, pts] of C.D.roads) { if (lv) continue; const e = (/^(footway|path|cycleway|steps|pedestrian|track)$/.test(cls.split('.')[0]) ? Math.min(hw, 1.1) : hw) + 0.45;
      for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1]; if (Math.min(gAt(G.dT, ax, az), gAt(G.dT, bx, bz), gAt(G.dT, (ax + bx) / 2, (az + bz) / 2)) > 200) continue;
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8)), sg = [ax, az, bx - ax, bz - az, e], was = new Set(); for (let q = 0; q <= n; q++) { const cx = Math.floor((ax + (bx - ax) * q / n) / 16), cz = Math.floor((az + (bz - az) * q / n) / 16); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const key = (cx + i) + ',' + (cz + j); if (was.has(key)) continue; was.add(key); let L = segs.get(key); if (!L) segs.set(key, L = []); L.push(sg); } } } }
    const offRoad = (x, z) => { const L = segs.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)); if (L) for (const [ax, az, dx, dz, e] of L) { const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < e * e) return false; } return true; };
    const bank = (x, z) => near(x, z).d > 1.2 && offRoad(x, z);   // (the stones lie on the bank itself: no house stands there, only the wide circles that keep the trees off one)
    const stone = new K.IChunks(mtStoneGeo(), C.matV, 64), reed = new K.IChunks(mtReedGeo(), mat, 64), bloom = new K.IChunks(mtBloomGeo(), C.matV, 64);
    const cattail = (x, z, y) => { const h = 1.5 + 0.9 * R(), k = 0.85 + 0.3 * R(); reed.add(x, y, z, R() * TAU, h * 0.95, h, [k * 1.06, k, k * 0.9]); st.rogoz++; };
    // along the water's outline: q metres from it onto the land (+) or into the water
    for (const [cl, rings] of C.D.water) for (const ring of rings) { const soft = cl === 'lagoon' || cl === 'pond' || cl === 'lake', ok = soft ? free : cl === 'basin' ? bank : dry;
      for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) { const ax = ring[b][0], az = ring[b][1], dx = ring[a][0] - ax, dz = ring[a][1] - az, l = Math.hypot(dx, dz); if (l < 0.3) continue;
        let nx = -dz / l, nz = dx / l; const mid = [ax + dx / 2, az + dz / 2]; if (gAt(G.SD, mid[0] + nx * 3, mid[1] + nz * 3) < gAt(G.SD, mid[0] - nx * 3, mid[1] - nz * 3)) { nx = -nx; nz = -nz; }
        const step = soft ? (lo ? 1.4 : 1.15) : lo ? 1.5 : 1.05; for (let u = R() * step; u < l; u += step) { const x0 = ax + dx * u / l, z0 = az + dz * u / l; if (gAt(G.dT, x0, z0) > MT_KRAJ.r) continue;
          const put = (q, r) => { const j = (R() - 0.5) * step, x = x0 + nx * q + dx / l * j, z = z0 + nz * q + dz / l * j; return mtKind(x, z) === 4 || inQuay(x, z, 0.6) || K.inPoly(MT_DECK, x, z) || !ok(x, z) || Math.abs(gAt(G.SD, x, z) - q) > 1.2 ? null : [x, mtGround(x, z) + r, z]; };
          if (soft) { const thick = Math.sin(x0 * 0.09 + Math.sin(z0 * 0.07) * 2) + Math.sin(z0 * 0.13); if (thick < -0.35) continue;
            for (const q of [-0.7 + R() * 0.6, 0.5 + R() * 0.7]) { if (R() < 0.2) continue; const p = put(q, 0); if (p) cattail(p[0], p[2], Math.max(p[1], WL - 0.25)); } continue; }
          for (const q0 of lo ? [0.9, 3.1] : [0.2, 1.6, 2.8, 3.8]) { const q = q0 + (R() - 0.5) * 1.1, p = put(q, -0.12); if (!p || R() < (q0 > 3.5 ? 0.45 : 0.08)) continue;
            const s = (lo ? 0.95 : 0.7) + 0.6 * R() * R() + 0.15 * R(), k = 0.36 + 0.24 * R(), wet = q < 0.7 ? 0.7 : 1; stone.add(p[0], p[1], p[2], R() * TAU, s, s * (0.75 + 0.4 * R()), [k * wet * 1.02, k * wet, k * wet * 0.93]); st.kamni++; } } } }
    // the wetland: cattails in drifts
    for (const [cl, ring] of C.D.lu) if (cl === 'wetland') { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const w = lo ? 2.4 : 2; for (let z = z0; z < z1; z += w) for (let x = x0; x < x1; x += w) { const X = x + (R() - 0.5) * 1.6, Z = z + (R() - 0.5) * 1.6, r = R(); if (Math.sin(X * 0.16 + Math.sin(Z * 0.1) * 2) + Math.sin(Z * 0.19) < 0.1 + r * 0.4 || gAt(G.dT, X, Z) > 42 || !K.inPoly(ring, X, Z) || !free(X, Z) || near(X, Z).d < 3) continue; cattail(X, Z, mtGround(X, Z)); } }
    // the quays, empty: OSM has mooring=no on five of the six
    for (const q of Q) { const cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2, top = WL + 0.75, g = C.scen.get(cx, cz), c = [0.56, 0.55, 0.52], d = [0.4, 0.39, 0.36], A = q.map(p => [p[0], top, p[1]]), B = q.map(p => [p[0], WL - 0.8, p[1]]);
      g.quadUp(A[0], A[1], A[2], A[3], [c, c, c, c]); for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; g.quadO(A[k], A[m], B[m], B[k], d, [cx, -1.5, cz]); } }
    // the flower beds: the round garden's rings, one colour each
    { const [bx, bz] = MT_KRAJ.bed, FC = [[0.86, 0.13, 0.12], [0.95, 0.75, 0.12], [0.93, 0.92, 0.88], [0.62, 0.22, 0.55]];
      for (let k = 0; k < 4; k++) { const r = 2.6 + k * 1.7, n = Math.round(TAU * r / 0.95); for (let j = 0; j < n; j++) { const a = (j + 0.3 * R()) / n * TAU, x = bx + Math.cos(a) * r, z = bz + Math.sin(a) * r; if (Math.abs(((a * 2 / Math.PI) % 1) - 0.5) > 0.42 || !free(x, z)) continue; const s = 0.95 + 0.35 * R(), m = 0.85 + 0.2 * R();
          bloom.add(x, mtGround(x, z) - 0.03, z, R() * TAU, s, s * 1.2, FC[k].map(v => v * m)); st.cvet++; } } }
    stone.addTo(root, false); reed.addTo(root, false); bloom.addTo(root, false);
  }

  /* ---- ships: a laker (a long bulk carrier) in the seaway east of the island, a tour boat on the river west of it, going up and down
     their channels (out.dyn.ext moves them) ---- */
  function mtShipGeo(kind) {
    const g = new GB(), hull = kind ? [0.92, 0.92, 0.9] : [0.55, 0.12, 0.1], dk = [0.15, 0.15, 0.17];
    if (!kind) {   // the laker: 190 m, the bridge at the stern, hatch covers along the deck
      box(g, 0, -3, 0, 190, 7.5, 23, 0, hull, [0.3, 0.32, 0.3]); box(g, 0, -3.2, 0, 191, 1.5, 23.4, 0, dk, dk);
      for (let x = -70; x < 70; x += 12) box(g, x, 4.5, 0, 9, 0.8, 16, 0, [0.42, 0.44, 0.42], [0.45, 0.48, 0.45]);
      box(g, -84, 4.5, 0, 16, 10, 20, 0, [0.95, 0.95, 0.93], [0.9, 0.9, 0.88]); box(g, -84, 13, 0, 12, 2.5, 22, 0, [0.2, 0.26, 0.32], [0.95, 0.95, 0.93]); box(g, -90, 15, 0, 4, 5, 4, 0, [0.15, 0.15, 0.16]);
      box(g, 88, 4.5, 0, 10, 2.5, 18, 0, hull, [0.4, 0.4, 0.38]);
    } else {   // the tour boat: 40 m, two decks, a sun deck
      box(g, 0, -1.4, 0, 40, 3, 9, 0, hull, [0.85, 0.85, 0.84]); box(g, -2, 1.6, 0, 30, 2.6, 8, 0, [0.3, 0.42, 0.52], [0.95, 0.95, 0.94]); box(g, -4, 4.2, 0, 22, 0.3, 7.4, 0, [0.9, 0.9, 0.9], [0.86, 0.3, 0.2]);
      box(g, -4, 4.5, 0, 22, 1.0, 0.1, 0, [0.85, 0.86, 0.88]);
    }
    return g.geometry();
  }
  function mtShips(C) {
    const L = [];
    C.D.ships.forEach((path, k) => {
      const m = new THREE.Mesh(mtShipGeo(k), C.matV); m.castShadow = true; m.receiveShadow = true; C.root.add(m);
      const segL = []; let tot = 0; for (let q = 0; q + 1 < path.length; q++) { const l = Math.hypot(path[q + 1][0] - path[q][0], path[q + 1][1] - path[q][1]); segL.push(l); tot += l; }
      L.push({ m, path, segL, tot, v: k ? 4.5 : 2.6, ph: k ? 0.35 : 0.62, dy: k ? WL + 0.2 : WL + 1.2 });
    });
    return (t) => { for (const S of L) {
      let u = ((t * S.v / S.tot + S.ph) % 2 + 2) % 2, dir = 1; if (u > 1) { u = 2 - u; dir = -1; }   // (up the channel, then back down)
      let d = u * S.tot, q = 0; while (q < S.segL.length - 1 && d > S.segL[q]) { d -= S.segL[q]; q++; }
      const a = S.path[q], b = S.path[q + 1], f = clamp(d / S.segL[q], 0, 1), x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
      S.m.position.set(x, S.dy, z); S.m.rotation.y = -Math.atan2((b[1] - a[1]) * dir, (b[0] - a[0]) * dir); } };
  }

  /* ---- beyond the near island: the backdrop (Copernicus DEM: the city, Mount Royal, the south shore, the river), the towers of downtown
     and of the shores (OSM heights), the Jacques-Cartier bridge's steel cantilever span; drawn on a shell just inside the camera's far plane
     round the camera, each vertex along its own direction (as Irohazaka's far view), hazed by the fog's colour ---- */
  function mtFar(C) {
    const { D } = C, F = D.far, n = F.n, raw = b64(F.b64), G = MG, P0 = [], Cl = [], I = [];
    const H = (i, j) => raw[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)] * F.step + F.base;
    // water on the coarse grid: the OSM water polygons at the grid's own vertices
    const wet = new Uint8Array(n * n), WG = { x0: F.x0, z0: F.z0, c: F.cell, nx: n, nz: n };
    for (const [, rings] of D.water) rasterPoly(wet, WG, rings, 1);
    const inNear = (x, z) => x > G.x0 + 60 && x < G.x1 - 60 && z > G.z0 + 60 && z < G.z1 - 60;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = F.x0 + i * F.cell, z = F.z0 + j * F.cell, w = wet[j * n + i]; let h = w ? WL - 0.4 : Math.max(0, H(i, j) * 0.85);
      const q = hash(i, j) - 0.5, c = w ? [0.36, 0.48, 0.55] : h > 45 ? [0.24 + q * 0.04, 0.36 + q * 0.04, 0.2] : [0.5 + q * 0.06, 0.5 + q * 0.06, 0.46 + q * 0.05];   // (the river; Mount Royal's woods; the city)
      P0.push(x, h, z); Cl.push(...c);
    }
    for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
      const xa = F.x0 + i * F.cell, za = F.z0 + j * F.cell; if (inNear(xa, za) && inNear(xa + F.cell, za + F.cell)) continue; I.push(a, c, b, b, c, d); }
    const vq = (p, col) => { P0.push(p[0], p[1], p[2]); Cl.push(col[0], col[1], col[2]); return P0.length / 3 - 1; };
    const quad = (a, b, c, d, col) => { const k = [a, b, c, d].map(p => vq(p, col)); I.push(k[0], k[1], k[2], k[0], k[2], k[3]); };
    const ground = (x, z) => { const i = Math.round((x - F.x0) / F.cell), j = Math.round((z - F.z0) / F.cell); return wet[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)] ? 0 : Math.max(0, H(i, j) * 0.85); };
    // the towers (not the ones of the near island: those are in the near world)
    for (const [h, ring] of D.towers) { let cx = 0, cz = 0; for (const p of ring) { cx += p[0]; cz += p[1]; } cx /= ring.length; cz /= ring.length; if (inNear(cx, cz)) continue;
      const y0 = ground(cx, cz) - 2, y1 = y0 + h, hv = hash(Math.round(cx), Math.round(cz)), wc = hv < 0.35 ? [0.42, 0.52, 0.62] : hv < 0.7 ? [0.72, 0.72, 0.7] : [0.56, 0.58, 0.6];
      for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length], ox = b[1] - a[1], oz = -(b[0] - a[0]), out = ((a[0] + b[0]) / 2 - cx) * ox + ((a[1] + b[1]) / 2 - cz) * oz > 0, sh = 0.82 + 0.18 * Math.abs(ox) / (Math.hypot(ox, oz) || 1);
        const col = wc.map(v => v * sh); if (out) quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col); else quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], col); }
      for (let k = 1; k + 1 < ring.length; k++) { const A = vq([ring[0][0], y1, ring[0][1]], [0.5, 0.5, 0.5]), B = vq([ring[k + 1][0], y1, ring[k + 1][1]], [0.5, 0.5, 0.5]), Cc = vq([ring[k][0], y1, ring[k][1]], [0.5, 0.5, 0.5]); I.push(A, B, Cc); }
    }
    // the Jacques-Cartier bridge: the deck from the city's shore over the river and Île Sainte-Hélène, the steel trusses over the main channel
    const JC = [[-2436, -2647, 22], [-2150, -2546, 40], [-1750, -2400, 49], [-1350, -2253, 42], [-1000, -2103, 32], [-895, -2093, 30], [-300, -2163, 30], [320, -2236, 26], [552, -2149, 12]];
    const st = [0.42, 0.5, 0.46];
    for (let k = 0; k + 1 < JC.length; k++) { const [ax, az, ah] = JC[k], [bx, bz, bh] = JC[k + 1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * 9, nz = (bx - ax) / l * 9;
      for (const sd of [-1, 1]) quad([ax + nx * sd, ah - 2, az + nz * sd], [bx + nx * sd, bh - 2, bz + nz * sd], [bx + nx * sd, bh, bz + nz * sd], [ax + nx * sd, ah, az + nz * sd], [0.52, 0.54, 0.52]);
      quad([ax - nx, ah, az - nz], [bx - nx, bh, bz - nz], [bx + nx, bh, bz + nz], [ax + nx, ah, az + nz], [0.45, 0.46, 0.46]);
      const truss = k <= 3 ? 1 : 0;
      if (truss) for (let q = 0; q < 8; q++) { const t0 = q / 8, t1 = (q + 1) / 8, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1, y0 = ah + (bh - ah) * t0, y1 = ah + (bh - ah) * t1;
        const top = (yy, xx) => yy + 14 + 30 * Math.exp(-((Math.hypot(xx + 1750, 0) / 260) ** 2));   // (the cantilever's towers over the main piers)
        for (const sd of [-1, 1]) { const ox = nx * sd, oz = nz * sd, T0 = top(y0, x0), T1 = top(y1, x1);
          quad([x0 + ox, y0, z0 + oz], [x0 + ox + (x1 - x0) * 0.08, y0, z0 + oz + (z1 - z0) * 0.08], [x1 + ox, T1, z1 + oz], [x1 + ox - (x1 - x0) * 0.08, T1, z1 + oz - (z1 - z0) * 0.08], st);
          quad([x0 + ox, T0 - 1.2, z0 + oz], [x1 + ox, T1 - 1.2, z1 + oz], [x1 + ox, T1, z1 + oz], [x0 + ox, T0, z0 + oz], st);
          quad([x0 + ox, y0, z0 + oz], [x0 + ox + 1.5, y0, z0 + oz + 1.5], [x0 + ox + 1.5, T0, z0 + oz + 1.5], [x0 + ox, T0, z0 + oz], st); } }
      if (k < JC.length - 1) { const px = ax, pz = az, y0 = ground(px, pz); quad([px - 4, y0 - 5, pz], [px + 4, y0 - 5, pz], [px + 4, ah - 2, pz], [px - 4, ah - 2, pz], [0.6, 0.6, 0.58]); }
    }
    const nv = P0.length / 3, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P0), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Cl), 3));
    g.setAttribute('aHz', new THREE.BufferAttribute(new Float32Array(nv).fill(0.5), 1)); g.setIndex(I); g.computeVertexNormals();
    const U = { uHz: { value: new THREE.Color(0xc8d6e2) } }, m = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { sh.uniforms.uHz = U.uHz;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHz;\nvarying float vHz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHz = aHz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHz;\nvarying float vHz;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix( gl_FragColor.rgb, uHz, vHz );'); };
    m.customProgramCacheKey = () => 'mtFar';
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -50; mesh.matrixAutoUpdate = false; mesh.name = 'mtFar';
    mesh.onBeforeRender = (r, sc) => { if (sc && sc.fog) U.uHz.value.copy(sc.fog.color); };
    C.root.add(mesh);
    const Pf = Float32Array.from(P0), S = { cx: 1e9, cy: 0, cz: 0, cf: 0 };
    return (cam) => {
      if (!cam) return; const c = cam.position;
      cam.getWorldDirection(_fd); const top = Math.asin(clamp(_fd.y, -1, 1)) + (cam.fov || 50) * Math.PI / 360 * 1.15; mesh.visible = top > -0.02; if (!mesh.visible) return;   // (the horizon out of the picture: the steep cameras of the race, nothing to draw or move)
      if (Math.abs(c.x - S.cx) + Math.abs(c.y - S.cy) + Math.abs(c.z - S.cz) < 2 && cam.far === S.cf) return;
      S.cx = c.x; S.cy = c.y; S.cz = c.z; S.cf = cam.far;
      const p = g.attributes.position.array, hz = g.attributes.aHz.array, R0 = cam.far - 60, R1 = cam.far - 5;
      for (let v = 0, k = 0; k < Pf.length; v++, k += 3) { const dx = Pf[k] - c.x, dy = Pf[k + 1] - c.y, dz = Pf[k + 2] - c.z, Dd = Math.max(1, Math.sqrt(dx * dx + dy * dy + dz * dz)), r = R0 + (R1 - R0) * (1 - Math.exp(-Math.max(0, Dd - 300) / 2500)), f = r / Dd;
        p[k] = c.x + dx * f; p[k + 1] = c.y + dy * f; p[k + 2] = c.z + dz * f; hz[v] = 0.28 + 0.55 * (1 - Math.exp(-Math.max(0, Dd - 400) / 4500)); }
      g.attributes.position.needsUpdate = true; g.attributes.aHz.needsUpdate = true;
    };
  }

  const _fd = new THREE.Vector3();
  Object.defineProperties(World.api, { MG: { get: () => MG, set: (v) => { MG = v; } } });
  World.keep('MG', 'montreal');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.montreal = (scene, tex, opts, api) => { K = api; return buildMontreal(scene, tex, opts); };
})();
