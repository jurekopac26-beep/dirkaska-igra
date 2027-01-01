/* =========================================================================
   WORLD — Chapman's Peak (theme 'chapman'): its own builder (World.ext.chapman), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  /* the measured plants and ground (js/world-rastje.js, MERITVE: what the numbers are; the frame of js/geo.js as it is, def.lc's class the same as WorldCover's in 92.6 % of the band's cells, in fewer with any shift) */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.chapman) {
    World.rastje.MERITVE.chapman = { podnebje: 'Csb', lat: -34.048739, lon: 18.361913, delez: { drevesa: 0.324, grmovje: 0.314, trava: 0.328, pozidano: 0.028, golo: 0.003, voda: 0.004 },
      barva: { drevesa: 0x373b27, grmovje: 0x434031, trava: 0x474532, odprto: 0x454232, pozidano: 0x5e5b4e, golo: 0x6f685e },
      drevesa: ['pinija', 'fynbos', 'protea', 'resa', 'restio'], odsek: 49.84,
      trave: ['---78--199998799997737899999999998989--026--6--835000-9999966454500044000136327001132000000000000035',
        '21-779999998013983075799869897----9-----2----7--4613-20288-424839----2549659644464785013000000000019'] };
  }
  const API = World.api;
  const {
    CAN, Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caCar, caNear, caProps, clamp, cone, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl, ico,
    lerp, ouCutMat, pkGroundMat, rng, rock, rpHash, sstep, stubExcl, stubGeo, stubProps, stubRails, stubVerge, tuftWindMat, waterMat, valueNoise2, vary,
    vrDem, vrDist, vrGritTex, vrHouse, vrLC, vrLCf, vrNear, vrPrep, vrStubH, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ================= CHAPMAN'S PEAK (theme 'chapman') =================
     Chapman's Peak Drive (the Cape Peninsula, South Africa), its north end: from Hout Bay along the cliffs of Chapman's Peak above the Atlantic to
     the view point at the highest point of the road, on a clear late-summer afternoon. Built on Vršič's corridor (vrPrep and caNear read the same
     forms: def.dem, def.lc, def.bld), with a look of its own: the sea at height 0 below the road (one plane, the land under it dug down: chFar),
     grey granite at the foot of the cliffs and the orange-brown banded sandstone above (chCol), fynbos on the slopes (low shrubs, proteas,
     restios), the beach and the white houses of Hout Bay at the start, low stone walls on the sea side and retaining walls where the ground
     falls away, rockfall nets on the steep slopes above the road, a generic toll plaza (def.toll: booths beside the road, a canopy over it, the
     barriers up, no names on it; the canopy fades over the followed car: dyn.tunnel), the view points' lay-bys (def.views) with parked cars and people, baboons by the road, kelp
     beds, boats and the beach at Hout Bay, generic signs (no words); the gulls: the render's flock by the sea (def.sea); winter without snow (noSnow). South African road
     markings: yellow edge lines, a white double centre line. */
  const CHCOL = [0, 0, 0], CH1 = [1, 1, 1];
  let CHT = null;   // the measured hue's multiplier for what grows on the ground (World.rastje.tla, Realizem G); null: the game's own colours, to the number
  function chFar(x, z) {   // the land away from the road: the real terrain, a little made-up relief inland; under the sea (the model's 0 m) dug down
    const P = API.VR, d = vrDem(x, z), alt = d + P.D.base;
    if (alt < 4) return d - (4 - Math.max(0, alt)) * 1.6 - Math.max(0, -alt);   // (the shore: the water line at ~2.5 m of the model)
    return d + ((P.n1(x, z) - 0.5) * 5 + (P.n2(x, z) - 0.5) * 2) * sstep(4, 20, alt);
  }
  function chH(x, z) {   // terrain height (as caH, on caNear: the road's blend near it, the real terrain and the sea floor farther out)
    const n = caNear(x, z), i = n.i, dd = n.dd; let h;
    if (i < 0) h = chFar(x, z);
    else { const hr = n.h - 0.3, f0 = chFar(x, z), seaL = -API.VR.D.base, ex = sstep(62, 32, n.d) * 0.7;   // (below the road the drop exaggerated, the model blurs the cliffs; never below halfway to the sea; gone by 64 m from the road, caNear's reach: cut off there it left a trench up to 14 m deep with a dark wall on its far side, 3750-3870 m)
      const f = f0 < hr ? Math.max(seaL + 0.5 * Math.max(0, f0 - seaL), f0 - (hr - f0) * ex) : f0; h = dd <= 1 ? hr : lerp(hr, f, sstep(1, 42, dd));
      if (dd > 1.5 && f > hr) h = Math.max(h, Math.min(f, hr + 1.7 * (dd - 1.5)));   // (uphill: the road cut into the rock, a steep face behind it)
      else if (dd > 2 && f < hr) h = Math.min(h, Math.max(f, hr - 2.4 * (dd - 2))); }   // (downhill: the cliff under the road, falling steeply to the ground (the model blurs it to a gentle slope))
    const pads = API.VR.pads; for (let k = 0; k < pads.length; k++) { const p = pads[k], d = Math.hypot(x - p.x, z - p.z), pb = p.b || 12; if (d < p.r + pb) h = lerp(p.h, h, sstep(p.r, p.r + pb, d)); }   // level plots: the lay-bys, the start
    if (i >= 0) h = Math.min(h, n.env);
    if (API.STG) h = vrStubH(x, z, h, i >= 0 ? dd : 999);   // the side roads: the ground levelled under them
    return h;
  }
  function chGH(i, j) {   // terrain height at grid vertex (i, j), computed once (VR.G: the same grid as Vršič's)
    const G = API.VR.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i; let h = G.h[k];
    if (h !== h) { h = chH(G.x0 + i * VRC, G.z0 + j * VRC); if (T.def.prostDoOgraje) h = API.vrClear(G.x0 + i * VRC, G.z0 + j * VRC, h); G.h[k] = h; G.dd[k] = CAN.i >= 0 ? CAN.dd : 999; }   // (def.prostDoOgraje: js/world-vrsic.js vrClear)
    return h;
  }
  function chDia(i, j) {   // a steep cell cut along its other diagonal, where that one runs along the edge of the cliff (one diagonal everywhere cut a cliff that runs along the other into a row of teeth).
    // Only below the road and 40 m or more from it: the hill beside the road stays as it was measured for the driving (def.hills, tools/chapman-hribi.mjs)
    const G = API.VR.G, D = G.dia || (G.dia = new Int8Array(G.nx * G.nz)), k = clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1); if (D[k]) return D[k] > 0;
    const a = chGH(i, j), b = chGH(i + 1, j), c = chGH(i, j + 1), d = chGH(i + 1, j + 1), u = Math.abs(b - c); let f = u > 2 && Math.abs(a - d) < u - 0.5;
    if (f && G.dd[k] < 40) { const o = Object.assign({}, CAN), n = caNear(G.x0 + (i + 0.5) * VRC, G.z0 + (j + 0.5) * VRC); f = n.i >= 0 && Math.max(a, b, c, d) < n.h + 0.5; Object.assign(CAN, o); }   // (CAN is shared: a caller may still be reading its own)
    D[k] = f ? 1 : -1; return f;
  }
  function chGround(x, z) {   // height of the terrain mesh surface (the same two triangles per cell as the tiles)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (chDia(i, j)) { const a = chGH(i, j), d = chGH(i + 1, j + 1); if (u >= v) { const b = chGH(i + 1, j); return a + u * (b - a) + v * (d - b); } const c = chGH(i, j + 1); return a + v * (c - a) + u * (d - c); }
    if (u + v <= 1) { const a = chGH(i, j); return a + u * (chGH(i + 1, j) - a) + v * (chGH(i, j + 1) - a); }
    const d = chGH(i + 1, j + 1); return d + (1 - u) * (chGH(i, j + 1) - d) + (1 - v) * (chGH(i + 1, j) - d);
  }
  function chSlope(x, z) { const a = chGround(x - 2.5, z), b = chGround(x + 2.5, z), c = chGround(x, z - 2.5), d = chGround(x, z + 2.5); return Math.hypot(b - a, d - c) / 5; }
  function chCol(x, z, h, ny, dd, hi) {   // hi: the slope (its normal's y) from which the rock begins to show, 0.8 if not given; ground colour (times the grey grit map): the fynbos as a mosaic (lc 1): grey-green shrubland, dark olive thickets, rusty
    // restio beds, silvery patches and dry ochre ground, sandy grey soil between them on the gentle slopes; darker under the trees (lc 2), gardens in
    // Hout Bay (lc 3), pale beach sand (lc 4) and wet sand at the water; the rock on every steep face and the outcrops (lc 0): grey granite low down,
    // the brown sandstone above (the line at ~110 m, ragged) in pale and dark layers; a trodden verge
    const P = API.VR, A = h + P.D.base, m = P.c1(x, z), q = P.c2(x, z), f = P.n4(x, z), fine = P.n6(x, z), mid = P.n7(x, z);
    const tr = vrLCf(x, z, 2), se = vrLCf(x, z, 3), sa = vrLCf(x, z, 4), bare = vrLCf(x, z, 0);
    let R = 0.285 + (m - 0.5) * 0.08, G = 0.275 + (m - 0.5) * 0.06, B = 0.155 + (m - 0.5) * 0.03;   // fynbos: olive-brown
    const dk = sstep(0.46, 0.66, P.c3(x, z) * 0.45 + mid * 0.55); R = lerp(R, 0.135, dk * 0.85); G = lerp(G, 0.155, dk * 0.85); B = lerp(B, 0.08, dk * 0.85);   // dense, dark olive thickets
    const rs = sstep(0.56, 0.8, q * 0.55 + f * 0.45) * (1 - dk); R = lerp(R, 0.37, rs * 0.7); G = lerp(G, 0.27, rs * 0.7); B = lerp(B, 0.145, rs * 0.7);   // restio beds: rusty brown
    const nr = 1 - 0.6 * sstep(40, 10, dd);   // (the pale patches at 40 % within 10 m of the road, whole from 40 m: by the road, seen from 10 m, each lay on the green as a round pale sticker)
    const sv = sstep(0.62, 0.84, P.n5(x * 1.3, z * 1.3)) * (1 - dk) * nr; R = lerp(R, 0.37, sv * 0.55); G = lerp(G, 0.37, sv * 0.55); B = lerp(B, 0.28, sv * 0.55);   // silvery leaves
    const och = sstep(0.6, 0.86, P.n3(x * 1.2, z * 1.2)) * (1 - dk) * nr; R = lerp(R, 0.45, och * 0.45); G = lerp(G, 0.375, och * 0.45); B = lerp(B, 0.225, och * 0.45);   // dry, ochre ground
    const soil = sstep(0.62, 0.84, fine * 0.55 + f * 0.45) * sstep(0.8, 0.92, ny) * (1 - dk) * 0.7 * nr; R = lerp(R, 0.53, soil); G = lerp(G, 0.445, soil); B = lerp(B, 0.31, soil);   // sandy grey soil between the bushes
    const mo = (fine - 0.5) * 0.11 + (f - 0.5) * 0.05; R += mo; G += mo * 0.93; B += mo * 0.55;   // the bushes' own light and shade (the 5 m grid's mottle)
    R = lerp(R, 0.15, tr * 0.8); G = lerp(G, 0.17, tr * 0.8); B = lerp(B, 0.09, tr * 0.8);
    const hm = CHT || CH1; R *= hm[0]; G *= hm[1]; B *= hm[2];   // (the fynbos and the ground under the trees; not the gardens, the rock, the sand and the trodden verge below)
    R = lerp(R, 0.4, se * 0.6); G = lerp(G, 0.5, se * 0.6); B = lerp(B, 0.28, se * 0.6);
    // by the road the bushes stand each on its own (js/world-chase-bt15.js, js/world-rastje.js), so the ground is what lies between them: the fynbos' dry, thin litter on grey-yellow
    // sand, not the shrubland's colour as a whole (that reads from afar); in it the flat ground beside the side roads was a mown lawn (30, 2805 m)
    if (dd < 70) { const t = sstep(70, 28, dd) * sstep(0.58, 0.78, ny) * (1 - sa) * clamp(0.76 + (mid - 0.5) * 0.9 + (fine - 0.5) * 0.6, 0.5, 0.92), q = sstep(0.3, 0.7, f), lt = 1 + (fine - 0.5) * 0.36, w = tr * 0.75;   // (w: under the trees their brown litter)
      R = lerp(R, lerp(lerp(0.3, 0.4, q), 0.27, w) * lt, t); G = lerp(G, lerp(lerp(0.265, 0.34, q), 0.235, w) * lt, t); B = lerp(B, lerp(lerp(0.16, 0.225, q), 0.15, w) * lt, t); }
    const line = 110 + (P.c4(x, z) - 0.5) * 50, ss = sstep(line - 15, line + 15, A), st = Math.max(sstep(hi || 0.8, 0.55, ny), bare * 0.4 * (0.5 + 0.5 * sstep(0.95, 0.8, ny)));   // the rock
    if (st > 0) { const band = 0.5 + 0.5 * Math.sin(A / 3.2 + P.c2(x * 0.5, z * 0.5) * 6), thin = 0.5 + 0.5 * Math.sin(A * 1.7 + fine * 4), k = 0.84 + 0.1 * band + 0.04 * thin, lich = sstep(0.5, 0.78, mid) * 0.45;
      let rr = lerp(0.4, 0.365, ss) * k, rg = lerp(0.391, 0.264, ss) * k, rb = lerp(0.372, 0.2, ss) * k;   // granite / sandstone, the sandstone's layers
      // (on the contact the Graafwater beds: some tens of metres of thin reddish and purple mudstone and sandstone between the granite and the pale sandstone of the cliffs)
      const gw = sstep(line - 5, line + 3, A) * sstep(line + 34, line + 22, A); if (gw > 0) { const bed = 0.5 + 0.5 * Math.sin(A * 2.3 + fine * 3), k2 = 0.78 + 0.12 * band + 0.16 * bed;
        rr = lerp(rr, lerp(0.44, 0.52, bed) * k2, gw); rg = lerp(rg, lerp(0.375, 0.455, bed) * k2, gw); rb = lerp(rb, lerp(0.335, 0.385, bed) * k2, gw); }
      R = lerp(R, lerp(rr, 0.42, lich) + (m - 0.5) * 0.04, st); G = lerp(G, lerp(rg, 0.43, lich) + (m - 0.5) * 0.03, st); B = lerp(B, lerp(rb, 0.38, lich), st); }   // (grey-green lichen)
    { const pads = P.pads; for (let k = 0; k < pads.length; k++) { const p = pads[k]; if (!p.gr) continue; const d = Math.hypot(x - p.x, z - p.z); if (d >= p.r + 2) continue;   // the lay-bys' plots: gravel (the parked cars stood on the fynbos' green)
      const t = sstep(p.r + 2, p.r - 3, d) * sstep(0.75, 0.9, ny), gm = (fine - 0.5) * 0.1 + (m - 0.5) * 0.06; R = lerp(R, 0.585 + gm, t); G = lerp(G, 0.555 + gm, t); B = lerp(B, 0.49 + gm * 0.9, t); } }
    const sn = Math.max(sa, sstep(4.5, 2.6, A) * sstep(0.6, 0.8, ny)); R = lerp(R, 0.86, sn); G = lerp(G, 0.8, sn); B = lerp(B, 0.66, sn);   // the beach
    if (A < 2.6) { const wet = sstep(2.6, 1.2, A); R = lerp(R, 0.58, wet); G = lerp(G, 0.54, wet); B = lerp(B, 0.46, wet); }   // wet sand, the sea floor
    if (dd < 4) { const t = sstep(4, 0.5, dd) * 0.4; R = lerp(R, 0.52, t); G = lerp(G, 0.49, t); B = lerp(B, 0.415, t); }
    CHCOL[0] = R; CHCOL[1] = G; CHCOL[2] = B; return CHCOL;
  }
  function chGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, as caGCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = chGH(ii, jj);
      const nx = (chGH(ii + 1, jj) - chGH(ii - 1, jj)) / (2 * VRC), nz = (chGH(ii, jj + 1) - chGH(ii, jj - 1)) / (2 * VRC), c = chCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / Math.hypot(nx, 1, nz), G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function chGNor(x, z) {   // the terrain tiles' own smooth normal at (x, z) (bilinear over the grid vertices, as chGCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b;
      let nx = (chGH(ii - 1, jj) - chGH(ii + 1, jj)) / (2 * VRC), nz = (chGH(ii, jj - 1) - chGH(ii, jj + 1)) / (2 * VRC); const q = chCliffN(ii, jj, nx, nz); if (q) { nx = q[0]; nz = q[1]; } const l = Math.hypot(nx, 1, nz); o[0] += nx / l * w; o[1] += w / l; o[2] += nz / l * w; }
    const l = Math.hypot(o[0], o[1], o[2]); return [o[0] / l, o[1] / l, o[2] / l];
  }
  function chTileOn(ti, tj) {   // 0: none, 1: full tile (5 m cells), 2: coarse outer ring (10 m cells, in the haze); round the start wider (the beach of Hout Bay)
    const G = API.VR.G, L = VRC * VRT, x = G.x0 + (ti + 0.5) * L, z = G.z0 + (tj + 0.5) * L, d = vrDist(x, z), df = Math.hypot(x - API.VR.st[0], z - API.VR.st[1]);
    return d < 300 ? 1 : d < 430 || df < 560 ? 2 : 0;
  }
  // the cliff below the road: its foot and edge run obliquely over the 5 m grid, so neighbouring vertices fall by turns on the verge and on the drop and
  // the grid's own normals drew it as a row of dark and light teeth (the worst in the moonlight). Its light from the mean slope of 25 m of the face
  // (heights untouched): -> [nx, nz] of the slope blended by the weight, or null away from such a face
  function chCliffN(i, j, nx, nz) {
    const G = API.VR.G, dd = G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]; if (!(dd > 2.5 && dd < 60) || Math.hypot(nx, nz) < 0.35) return null;
    const n = caNear(G.x0 + i * VRC, G.z0 + j * VRC); if (n.i < 0) return null;
    const w = sstep(2.5, 6, dd) * sstep(60, 45, dd) * sstep(0.8, 2.5, n.h - chGH(i, j)); if (w <= 0) return null;
    let a = 0, b = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { a += chGH(i + u - 1, j + v) - chGH(i + u + 1, j + v); b += chGH(i + u, j + v - 1) - chGH(i + u, j + v + 1); }
    return [lerp(nx, a / (50 * VRC), w), lerp(nz, b / (50 * VRC), w)];
  }
  // the ground's picture lies on it by its uv, and uv = x, z drew it out down every slope (1.6 times at 52 degrees). So the uv are moved along the fall line until a metre of the picture is a metre
  // of the slope: at each point of the grid the wanted stretch is (1/ny - 1) along the fall line, and the shift that comes nearest to it everywhere at once is found for the whole ground together
  // (least squares, conjugate gradients), so there is no seam between tiles. Steeper than 52 degrees, where the picture is laid on from the side, and on the rock nothing is asked for
  let CHUV = null;
  function chUvMake() {
    const G = API.VR.G, w = G.nx, h = G.nz, on = new Uint8Array(w * h), ax = [new Float32Array(w * h), new Float32Array(w * h)], az = [new Float32Array(w * h), new Float32Array(w * h)], N = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) if (chTileOn(ti, tj)) for (let b = 0; b <= VRT; b++) for (let a = 0; a <= VRT; a++) { const i = ti * VRT + a, j = tj * VRT + b; if (i < w && j < h) on[j * w + i] = 1; }
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; if (!on[k]) continue; N.push(k);
      const gx = (chGH(i + 1, j) - chGH(i - 1, j)) / (2 * VRC), gz = (chGH(i, j + 1) - chGH(i, j - 1)) / (2 * VRC), q = gx * gx + gz * gz, l = Math.sqrt(1 + q); if (q < 0.01) continue;
      const f = (l - 1) / q * sstep(0.5, 0.64, 1 / l) * VRC; ax[0][k] = f * gx * gx; az[0][k] = ax[1][k] = f * gx * gz; az[1][k] = f * gz * gz; }
    CHUV = [0, 1].map(c => { const X = ax[c], Z = az[c], u = new Float32Array(w * h), g = new Float32Array(w * h), d = new Float32Array(w * h), A = new Float32Array(w * h); let rr = 0;
      for (const k of N) { let b = 0; if (on[k + 1]) b -= (X[k] + X[k + 1]) / 2; if (on[k - 1]) b += (X[k] + X[k - 1]) / 2; if (on[k + w]) b -= (Z[k] + Z[k + w]) / 2; if (on[k - w]) b += (Z[k] + Z[k - w]) / 2; g[k] = d[k] = b; rr += b * b; }
      for (let t = 0; t < 30 && rr > 1e-3; t++) { let e = 0; for (const k of N) { const v = d[k]; let q = 1e-4 * v; if (on[k + 1]) q += v - d[k + 1]; if (on[k - 1]) q += v - d[k - 1]; if (on[k + w]) q += v - d[k + w]; if (on[k - w]) q += v - d[k - w]; A[k] = q; e += v * q; }
        const s = rr / e; let r1 = 0; for (const k of N) { u[k] += s * d[k]; const v = g[k] -= s * A[k]; r1 += v * v; } const f = r1 / rr; rr = r1; for (const k of N) d[k] = g[k] + f * d[k]; }
      return u; });
  }
  function chUv(x, z) {   // -> the ground's uv at (x, z), between the grid's points as the ground itself is
    const G = API.VR.G, w = G.nx, gx = clamp((x - G.x0) / VRC, 0, w - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * w + i, f = (U) => (U[k] * (1 - u) + U[k + 1] * u) * (1 - v) + (U[k + w] * (1 - u) + U[k + w + 1] * u) * v;
    return [(x + f(CHUV[0])) / 10, -(z + f(CHUV[1])) / 10];
  }
  // the ground seen along itself (from the road down the slope below it, or along a hillside): its flat picture is pressed together there to a sixth, and every bush in it becomes a stripe. So it gives way
  // to the same picture drawn out 3.5 x along the look, which the look presses back into round bushes (one of four fixed directions, or two of them mixed: so nothing swims when the camera goes by); where even
  // that one is pressed flat, to its own mean colour, and the sand between the bushes goes under them: the bushes that stand there are models. The shader is World's
  // (js/world-realizem3.js, set on the material after this file has run), so the change is laid over whatever is set; if its lines are not there, nothing is changed
  function chGraze(mat, hi) {
    let fn = mat.onBeforeCompile; const ex = 'k3Ex', mean = hi ? '0.343' : '0.38';   // (mean: the picture's mean height, of its 1024 and of its 512 points)
    const V = [['attribute float steep;', 'attribute float steep; varying float vChG; varying vec3 vChD;'],
      ['d *= 1.0 + 1.2 * g;', '{ float f = abs( dot( transformedNormal, mvPosition.xyz ) ) / d; vec3 e = mvPosition.xyz * mat3( viewMatrix ); vChD = vec3( e.x, - e.z, f ); vChG = ( 1.0 - smoothstep( 0.2, 0.7, f ) ) * clamp( 1.0 + steep, 0.0, 1.0 ); } d *= 1.0 + 1.2 * g;']];
    const F = [['uniform float k3Wet;', 'varying float vChG; varying vec3 vChD; uniform float k3Wet;'],
      ['vec3 k3Soil( float c, float d,', ['vec4 chLong( vec2 q ) { vec2 e = k3Sd > 0.5 ? vec2( 1.0, 0.0 ) : normalize( vChD.xy ), s = e * e, u = s.x > s.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ), v = vec2( 0.7071, e.x * e.y > 0.0 ? 0.7071 : -0.7071 );',
        '  float w = abs( s.x - s.y ); w = smoothstep( 0.3, 0.7, w / ( w + 2.0 * abs( e.x * e.y ) ) );',
        '  return mix( texture2D( k3Fy, ( q - v * dot( q, v ) * 0.714 ) / 17.0 + 0.37 ), texture2D( k3Fy, ( q - u * dot( q, u ) * 0.714 ) / 17.0 ), w ); }', 'vec3 k3Soil( float c, float d,'].join('\n')],
      ['k3Nr = 1.0 - 0.4 * fr - 0.6 * smoothstep( 160.0, 420.0, d ),', 'k3Ex = vChG * ( 1.0 - smoothstep( 0.05, 0.16, vChD.z ) ), k3Nr = ( 1.0 - 0.4 * fr - 0.6 * smoothstep( 160.0, 420.0, d ) ) * ( 1.0 - ' + ex + ' ),'],
      ['if ( fr < 0.99 ) a = texture2D( k3Fy, k3Ua ); if ( fr > 0.01 ) a = mix( a, texture2D( k3Fy, k3Ub ), fr );', 'if ( fr < 0.99 && vChG < 0.62 ) a = texture2D( k3Fy, k3Ua ); if ( fr > 0.01 && vChG < 0.62 ) a = mix( a, texture2D( k3Fy, k3Ub ), fr ); if ( vChG > 0.05 ) a = mix( a, chLong( k3Ua * 12.0 ), smoothstep( 0.1, 0.6, vChG ) ); a = mix( a, vec4( 0.5, 0.5, 0.5, ' + mean + ' ), 0.85 * k3Ex );'],   // (9 levels up: the picture's mean)
      ['- t ) / k3Fa +', '- t ) / max( k3Fa, ' + ex + ' ) +'], ['k3Rock( vK3a.w, false );', 'mix( k3Rock( vK3a.w, false ), vec3( 1.0 ), 0.7 * vChG );'], ['af = ( k3Al - af ) * 0.45;', 'af = ( k3Al - af ) * ( 0.45 - 0.36 * vChG );'], ['vec3( 1.0 ), fr * 0.6 )', 'vec3( 1.0 ), max( fr * 0.6, vChG ) )'],
      ['return mix( bare, pl, p );', 'return mix( bare, pl, mix( p, max( p, 0.8 ), ' + ex + ' * smoothstep( 0.1, 0.3, c ) ) );'], ['k3St + af ); }', 'k3St + af ) * ( 1.0 - 0.6 * vChG ); }']];   // (the last one: a pale band of pressed rock along a hillside, 4760 m)
    const put = (t, L) => L.reduce((a, [x, y]) => a.replace(x, y), t);
    Object.defineProperty(mat, 'onBeforeCompile', { configurable: true, enumerable: true, get: () => fn, set: f => { fn = function (sh, r) { f.call(this, sh, r);
      if (V.every(([x]) => sh.vertexShader.includes(x)) && F.every(([x]) => sh.fragmentShader.includes(x))) { sh.vertexShader = put(sh.vertexShader, V); sh.fragmentShader = put(sh.fragmentShader, F); } }; } });
    return mat;
  }
  function chTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by chCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = chGH(i, j);
      let nx = -(chGH(i + st, j) - chGH(i - st, j)) / (2 * VRC * st), nz = -(chGH(i, j + st) - chGH(i, j - st)) / (2 * VRC * st); { const q = st === 1 ? chCliffN(i, j, nx, nz) : null; if (q) { nx = q[0]; nz = q[1]; } }
      const l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      // (the colour by the slope over 20 m, and (off the cuttings) the rock's only from 45 degrees, where the shader lays the rock's picture too. By each point's own slope the sandstone's orange and the lichen's grey
      // changed from one point to the next all over the steepest fynbos, and seen from the road, along the slope, every such spot was a stripe down it: 3600 m)
      const dr = G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)], s2 = 2 * st, wn = 1 / Math.hypot((chGH(i + s2, j) - chGH(i - s2, j)) / (2 * VRC * s2), 1, (chGH(i, j + s2) - chGH(i, j - s2)) / (2 * VRC * s2));
      const nw = ny + (clamp(wn, ny - 0.12, ny + 0.12) - ny) * sstep(8, 20, dr), c = chCol(x, z, h, nw, dr, lerp(0.8, 0.7, sstep(8, 20, dr))); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      { const q = chUv(x, z); uv[k * 2] = q[0]; uv[k * 2 + 1] = q[1]; } stp[k] = sstep(0.78, 0.5, nw);   // (and the rock's picture by the same slope)
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? chTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    const idx = new Uint16Array(m * m * 6); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1, f = st === 1 && chDia(i0 + a, j0 + b); idx[k++] = p; idx[k++] = c; idx[k++] = f ? d : q; idx[k++] = f ? p : q; idx[k++] = f ? d : c; idx[k++] = f ? q : d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }
  function chJoin(grp, k, at) {   // the terrain tiles (100 m) joined k x k into one mesh each, the near and the coarse ones apart: the same triangles in fewer draw calls
    const by = new Map(); for (const [key, m] of at) { const [i, j, st] = key.split(',').map(Number), n = k[st - 1], q = Math.floor(i / n) + ',' + Math.floor(j / n) + ',' + st; (by.get(q) || by.set(q, []).get(q)).push(m); }
    for (const L of by.values()) { if (L.length < 2) continue;
      const nv = L.reduce((a, m) => a + m.geometry.attributes.position.count, 0), ni = L.reduce((a, m) => a + m.geometry.index.count, 0), g = new THREE.BufferGeometry(), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      for (const name in L[0].geometry.attributes) { const z = L[0].geometry.attributes[name].itemSize, A = new Float32Array(nv * z); let o = 0; for (const m of L) { const a = m.geometry.attributes[name].array; A.set(a, o); o += a.length; } g.setAttribute(name, new THREE.BufferAttribute(A, z)); }
      let o = 0, v = 0; for (const m of L) { const a = m.geometry.index.array; for (let q = 0; q < a.length; q++) I[o++] = a[q] + v; v += m.geometry.attributes.position.count; }
      g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, L[0].material); m.receiveShadow = true; m.matrixAutoUpdate = false; for (const q of L) { grp.remove(q); q.geometry.dispose(); } grp.add(m); }
  }
  // (VISOKA) what stands wholly behind a hill is not drawn. The ground as it is drawn (the meshes of the materials gm) is laid on a 4 m grid, each node the lowest of its neighbourhood, so a hill
  // hides a little less than it does in truth; a mesh of the materials pm (or a roadside layer, or a chunk of plants) is hidden only while the sight lines to all its samples (the highest point of each cell of an 8 x 8 net over it)
  // pass under that ground, from the camera and from where it will be in half a second. A few meshes a picture take their turn, all of them after a jump of the camera; what stands near is never tried
  function chHide(root, out, gm, pm) {
    const C = 4, v = new THREE.Vector3(), L = []; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; root.updateMatrixWorld(true);
    const gs = []; root.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; if (gm.includes(m.material) && m.name !== 'chVerge') { gs.push(m); const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); if (m.material === gm[0]) { x0 = Math.min(x0, b.min.x); z0 = Math.min(z0, b.min.z); x1 = Math.max(x1, b.max.x); z1 = Math.max(z1, b.max.z); } }
      if (pm.includes(m.material) || m.userData.rob) L.push(m); });
    const nx = Math.ceil((x1 - x0) / C) + 1, nz = Math.ceil((z1 - z0) / C) + 1, H = new Float32Array(nx * nz).fill(-1e9), K = new Float32Array(nx * nz);
    for (const m of gs) { const P = m.geometry.attributes.position.array, I = m.geometry.index && m.geometry.index.array, n = I ? I.length : P.length / 3;
      for (let t = 0; t < n; t += 3) { const a = (I ? I[t] : t) * 3, b = (I ? I[t + 1] : t + 1) * 3, c = (I ? I[t + 2] : t + 2) * 3, ax = P[a], az = P[a + 2], bx = P[b], bz = P[b + 2], cx = P[c], cz = P[c + 2], D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-6) continue;
        const i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / C)), j1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / C));
        for (let j = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / C)); j <= j1; j++) for (let i = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / C)); i <= i1; i++) { const x = x0 + i * C - cx, z = z0 + j * C - cz, u = ((bz - cz) * x + (cx - bx) * z) / D, w = ((cz - az) * x + (ax - cx) * z) / D; if (u < -1e-3 || w < -1e-3 || u + w > 1.001) continue;
          const y = u * P[a + 1] + w * P[b + 1] + (1 - u - w) * P[c + 1], q = j * nx + i; if (y > H[q]) H[q] = y; } } }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let y = 1e9; for (let q = -1; q < 3; q++) for (let p = -1; p < 3; p++) { const a = i + p, b = j + q; y = Math.min(y, a < 0 || b < 0 || a >= nx || b >= nz ? -1e9 : H[b * nx + a]); } K[j * nx + i] = y; }   // (the four corners of the cell and one more all round)
    // (h[q]: how far from the sample the hill stood that hid it the last time; it does not move, so it is tried first and nearly always settles the matter with one look)
    const at4 = (x, z) => { const i = Math.floor((x - x0) / C), j = Math.floor((z - z0) / C); return i >= 0 && j >= 0 && i < nx && j < nz ? K[j * nx + i] : -1e9; };
    const under = (ax, ay, az, bx, by, bz, h, q) => { const dx = ax - bx, dy = ay - by, dz = az - bz, d = Math.hypot(dx, dz), n = Math.floor(d / C) - 2; let k = h[q]; if (k > 0 && k <= n) { const f = k * C / d; if (at4(bx + dx * f, bz + dz * f) > by + dy * f + 0.3) return true; }
      for (k = 1; k <= n; k++) { const f = k * C / d; if (at4(bx + dx * f, bz + dz * f) > by + dy * f + 0.3) { h[q] = k; return true; } } return false; };
    const E = L.map(m => { const g = m.geometry, P = g.attributes.position, b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), e = b.max.x - b.min.x || 1, f = b.max.z - b.min.z || 1, S = new Map();
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = Math.min(7, Math.floor((x - b.min.x) / e * 8)) * 8 + Math.min(7, Math.floor((z - b.min.z) / f * 8)), o = S.get(q); if (!o || y > o[1]) S.set(q, [x, y, z]); }
      const s = [...S.values()].sort((a, b) => b[1] - a[1]); return { m, s: Float32Array.from([].concat(...s)), b, near: m.castShadow ? 190 : 60, on: false, last: 0 }; });
    for (const e of out.plantLod || []) { const m = e.m, g = e.g[0], b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), A = m.instanceMatrix.array, B = new THREE.Box3(), S = new Map();   // (the chunks of plants and stones: the highest tip in each cell)
      const at = []; for (let k = 0; k < m.count; k++) { const o = k * 16, sc = Math.hypot(A[o + 4], A[o + 5], A[o + 6]); at.push(v.set(m.position.x + A[o + 12], m.position.y + A[o + 13] + b.max.y * sc, m.position.z + A[o + 14]).clone()); B.expandByPoint(v); }
      for (const q of at) { const c = Math.floor((q.x - B.min.x) / 16) * 64 + Math.floor((q.z - B.min.z) / 16), o = S.get(c); if (!o || q.y > o.y) S.set(c, q); }
      if (at.length) E.push({ m, p: e, s: Float32Array.from([].concat(...[...S.values()].sort((a, b) => b.y - a.y).map(q => [q.x, q.y, q.z]))), b: B, near: m.castShadow ? 190 : 60, on: false, last: 0 }); }
    for (const e of E) e.w = new Uint16Array(e.s.length / 3);
    const set = (e, on) => { const p = e.p; e.on = on; if (p) { p.h = on; e.m.layers.mask = on || p.j ? 0 : p.ly; } else e.m.layers.mask = on ? 0 : 1; };
    const hid = (e, x, y, z) => { const b = e.b; if (Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)) < e.near) return false; const s = e.s, n = s.length;
      for (let k = 0, q = e.last; k < n; k += 3, q = q + 3 >= n ? 0 : q + 3) if (!under(x, y, z, s[q], s[q + 1] + 0.3 + 0.003 * Math.hypot(s[q] - x, s[q + 2] - z), s[q + 2], e.w, q / 3)) { e.last = q; return false; } return true; };
    const old = new THREE.Vector3(1e9, 0, 0), mv = new THREE.Vector3(), prev = out.dyn.afterCam; let at = 0, all = true;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); if (LOD.tier < 2) { if (!all) for (const e of E) if (e.on) set(e, false); all = true; return; }
      v.setFromMatrixPosition(cam.matrixWorld); if (v.distanceTo(old) > 12) all = true; else mv.lerp(old.sub(v).negate(), 0.2); if (all) mv.set(0, 0, 0); old.copy(v);
      const n = all ? E.length : Math.ceil(E.length / 15), a = mv.x * 30, b = mv.y * 30, c = mv.z * 30; all = false;
      for (let k = 0; k < n; k++) { const e = E[at = (at + 1) % E.length], on = hid(e, v.x, v.y, v.z) && (a * a + c * c < 1 || hid(e, v.x + a, v.y + b, v.z + c)); if (on !== e.on) set(e, on); } };
    out.hidden = E;
  }
  // (VISOKA) a mesh that runs the whole length of the track with a few triangles here and there (the signs, the kerbside things) is drawn only while one of its places is in the picture and
  // near enough to be a dot at least (its longest edge 1/450 of the distance); within 200 m always, for the shadows
  function chSparse(root, out) {
    const L = [], I4 = new THREE.Matrix4(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), v = new THREE.Vector3(), a = new THREE.Vector3(), prev = out.dyn.afterCam; root.updateMatrixWorld(true);
    root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.frustumCulled || m.renderOrder || !m.layers.mask || !m.matrixWorld.equals(I4) || Array.isArray(m.material)) return; const g = m.geometry, P = g.attributes.position, X = g.index && g.index.array, n = X ? X.length : P.count; if (!n || n > 3000) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius < 600) return; const by = new Map();
      for (let t = 0; t < n; t += 3) { let k = 0, e = 0, o = null; for (let q = 0; q < 3; q++) { v.fromBufferAttribute(P, X ? X[t + q] : t + q); a.fromBufferAttribute(P, X ? X[t + (q + 1) % 3] : t + (q + 1) % 3); e = Math.max(e, v.distanceTo(a)); if (!q) { k = Math.floor(v.x / 40) + ',' + Math.floor(v.z / 40); o = by.get(k) || by.set(k, { b: new THREE.Box3(), e: 0, s: new THREE.Sphere() }).get(k); } o.b.expandByPoint(v); } o.e = Math.max(o.e, e); }
      const C = [...by.values()]; for (const c of C) c.b.getBoundingSphere(c.s); L.push({ m, C, ly: m.layers.mask, on: true }); });
    out.sparse = L;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); v.setFromMatrixPosition(cam.matrixWorld); fr.setFromProjectionMatrix(pm.copy(cam.matrixWorld).invert().premultiply(cam.projectionMatrix)); const all = LOD.tier < 2;
      for (const e of L) { let on = all; for (const c of e.C) { if (on) break; const d = c.s.center.distanceTo(v) - c.s.radius; on = d < 200 || d < 450 * c.e && fr.intersectsSphere(c.s); } if (on !== e.on) { e.on = on; e.m.layers.mask = on ? e.ly : 0; } } };
  }
  // (VISOKA) of a big mesh only the stretch that is in the picture is drawn. Its triangles stand in the order they were laid, mostly along the road, so its index is cut into runs of 80 triangles
  // (a joined piece of ground: strip by strip), each with its own box; what lies before the first run in the picture and after the last one is left out (drawRange: the same triangles in the same
  // order, one call as before, none when no run is in the picture). A mesh that throws a shadow: the runs in the sun's own box count as well
  function chRange(root, scene, out) {
    const N = 240, I4 = new THREE.Matrix4(), pm = new THREE.Matrix4(), lk = new THREE.Matrix4(), fr = new THREE.Frustum(), fs = new THREE.Frustum(), one = new Map(), L = []; let sun = null, all = true;
    scene.traverse(o => { if (!sun && o.isDirectionalLight && o.castShadow) sun = o; }); root.updateMatrixWorld(true);
    root.traverse(m => { if (m.geometry) one.set(m.geometry, (one.get(m.geometry) || 0) + 1); });
    root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !m.frustumCulled || m.matrixAutoUpdate && m.parent !== root || Array.isArray(m.material) || !m.matrixWorld.equals(I4)) return;
      const g = m.geometry, P = g.attributes.position, X = g.index && g.index.array, n = X ? X.length : P.count; if (n < N * 5 || one.get(g) > 1 || g.drawRange.start || g.drawRange.count !== Infinity || P.usage !== THREE.StaticDrawUsage || Object.keys(g.morphAttributes).length) return;
      const k = Math.ceil(n / N), B = new Float32Array(k * 6), A = P.array;
      for (let r = 0; r < k; r++) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let q = r * N, e = Math.min(n, q + N); q < e; q++) { const o = (X ? X[q] : q) * 3, x = A[o], y = A[o + 1], z = A[o + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } B.set([x0 - 1, y0 - 1, z0 - 1, x1 + 1, y1 + 1, z1 + 1], r * 6); }   // (a metre round each: what sways)
      L.push({ m, g, n, k, B, R: (m.userData.reach || 0) ** 2 }); });
    const cut = (F, B, o) => { for (const p of F.planes) { const a = p.normal; if (a.x * B[a.x > 0 ? o + 3 : o] + a.y * B[a.y > 0 ? o + 4 : o + 1] + a.z * B[a.z > 0 ? o + 5 : o + 2] + p.constant < 0) return false; } return true; };
    const near = (M, B, o, R) => { let d = 0; for (let j = 0; j < 3; j++) d += Math.max(B[o + j] - M[12 + j], 0, M[12 + j] - B[o + j + 3]) ** 2; return d < R; };   // (userData.reach: a run farther than that from the camera isn't drawn)
    const whole = () => { if (!all) for (const e of L) e.g.setDrawRange(0, Infinity); all = true; };
    const prev = out.dyn.afterCam, pose = out.dyn.ext;
    out.dyn.ext = (t, car, cam, race) => { if (pose) pose(t, car, cam, race); if (!cam) whole(); };   // (no camera: as built)
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); if (LOD.tier < 2) return whole(); all = false;
      fr.setFromProjectionMatrix(pm.copy(cam.matrixWorld).invert().premultiply(cam.projectionMatrix)); let sh = null;
      if (sun && sun.castShadow) { const c = sun.shadow.camera, p = sun.position; lk.lookAt(p, sun.target.position, c.up); lk.setPosition(p); fs.setFromProjectionMatrix(pm.copy(lk).invert().premultiply(c.projectionMatrix)); sh = fs; }
      for (const e of L) { const { m, B, k } = e; if (!m.visible || !m.layers.mask) continue; const s = m.castShadow ? sh : null, see = (r) => (!e.R || near(cam.matrixWorld.elements, B, r * 6, e.R)) && cut(fr, B, r * 6) || s && cut(s, B, r * 6); let a = 0, b = k - 1;
        while (a < k && !see(a)) a++; while (b > a && !see(b)) b--; e.g.setDrawRange(a * N, a < k ? (b - a + 1) * N : 0); } };
    out.ranges = L;
  }
  function chAlong(T) {   // the track's point (of every fourth one) nearest to a place, by cells of 8 m: the order in which a joined mesh's triangles are laid, so that what chRange draws is the stretch in the picture and not the whole square
    const by = new Map(), n = T.px.length;
    return (x, z) => { const u = Math.floor(x / 8), w = Math.floor(z / 8), k = u * 16384 + w; let b = by.get(k); if (b === undefined) { let d = 1e18; const X = u * 8 + 4, Z = w * 8 + 4; for (let i = 0; i < n; i += 4) { const a = (T.px[i] - X) ** 2 + (T.pz[i] - Z) ** 2; if (a < d) { d = a; b = i; } } by.set(k, b); } return b; };
  }
  function chRecut(root, S, pick, along) {   // (VISOKA) the picked meshes joined by material (and name, order, shadow) and cut anew into squares of S m: the same triangles in the same order (along: in their order along the track), in fewer draw calls or fewer of them drawn outside the picture
    const by = new Map(), I4 = new THREE.Matrix4(), same = (m) => m.type === 'MeshLambertMaterial' && m.transparent && !m.map && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile ? ['fade', m.color.getHex(), m.opacity, m.side, m.depthWrite, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.vertexColors].join() : m.uuid;   // (same: each pass's soft patches have a material of their own with the same settings)
    root.updateMatrixWorld(true);
    root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !pick(m) || !m.matrixWorld.equals(I4) || Array.isArray(m.material)) return; const g = m.geometry, a = Object.keys(g.attributes).sort().map(n => n + g.attributes[n].itemSize).join(); const k = [m.name, same(m.material), m.renderOrder, m.castShadow, m.receiveShadow, m.visible, !!g.index, a].join('|'); (by.get(k) || by.set(k, []).get(k)).push(m); });
    for (const L of by.values()) { const cells = new Map(), names = Object.keys(L[0].geometry.attributes), p = L[0].parent;
      L.forEach((m, u) => { const g = m.geometry, P = g.attributes.position.array, X = g.index ? g.index.array : null, n = X ? X.length : P.length / 3;
        for (let q = 0; q < n; q += 3) { const a = X ? X[q] : q, b = X ? X[q + 1] : q + 1, c = X ? X[q + 2] : q + 2, x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3, k = Math.floor(x / S) + ',' + Math.floor(z / S), C = cells.get(k) || cells.set(k, []).get(k); C.push(u, a, b, c); if (along) (C.s || (C.s = [])).push(along(x, z)); } });
      for (let T of cells.values()) { const map = new Map(), src = [], I = [], ix = !!L[0].geometry.index;
        if (T.s) { const s = T.s, o = s.map((v, i) => i).sort((i, j) => s[i] - s[j] || i - j), R = []; for (const i of o) R.push(T[i * 4], T[i * 4 + 1], T[i * 4 + 2], T[i * 4 + 3]); T = R; }
        for (let q = 0; q < T.length; q += 4) for (let e = 1; e < 4; e++) { const k = T[q] * 4194304 + T[q + e]; let v = ix ? map.get(k) : undefined; if (v === undefined) { v = src.length / 2; src.push(T[q], T[q + e]); if (ix) map.set(k, v); } if (ix) I.push(v); }
        const g = new THREE.BufferGeometry(), nv = src.length / 2;
        for (const name of names) { const z = L[0].geometry.attributes[name].itemSize, A = new Float32Array(nv * z); for (let v = 0; v < nv; v++) { const B = L[src[v * 2]].geometry.attributes[name].array, o = src[v * 2 + 1] * z; for (let j = 0; j < z; j++) A[v * z + j] = B[o + j]; } g.setAttribute(name, new THREE.BufferAttribute(A, z)); }
        if (ix) g.setIndex(I); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, L[0].material); m.name = L[0].name; Object.assign(m.userData, L[0].userData); m.renderOrder = L[0].renderOrder; m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.visible = L[0].visible; m.matrixAutoUpdate = false; p.add(m); }
      for (const m of L) { const q = m.parent; q.remove(m); m.geometry.dispose(); if (!q.children.length && q.parent && q !== root) q.parent.remove(q); } }
  }
  function chFace(m, x, y, z) {   // the drawn colour of the face round a point (the steep points count most), and its normal (a terrain tile's own points within 9 m, the nearer the more): what a ledge has to match
    if (!m) return null; const A = m.geometry.attributes, p = A.position, n0 = m.userData.n0 || (m.userData.n0 = p.count), c = [0, 0, 0], n = [0, 0, 0]; let w = 0;
    for (let i = 0; i < n0; i++) { const d = Math.hypot(p.getX(i) - x, (p.getY(i) - y) * 0.7, p.getZ(i) - z); if (d > 9) continue; const q = (0.1 + A.steep.getX(i)) / (0.5 + d * d); w += q;
      c[0] += A.color.getX(i) * q; c[1] += A.color.getY(i) * q; c[2] += A.color.getZ(i) * q; n[0] += A.normal.getX(i) * q; n[1] += A.normal.getY(i) * q; n[2] += A.normal.getZ(i) * q; }
    if (!w) return null; const l = Math.hypot(...n) || 1, o = c.map(v => v / w); o.n = n.map(v => v / l); return o;
  }
  function chLedge(m, st, cols) {   // a rock ledge (st: stations of a rounded section, six points from the back of its top over the nose to the back of its underside, then a point inside; cols: the face's colour at each station) added to a terrain tile's mesh
    if (!m) return;
    const g = m.geometry, n0 = g.attributes.position.count, K = 6, P3 = [], N3 = [], C3 = [], U2 = [], S1 = [], I = [], F = [1.0, 1.02, 1.0, 0.92, 0.74, 0.62], SP = [0.4, 0.4, 0.55, 1, 1, 1], nr = st.map(() => F.map(() => [0, 0, 0]));
    // (one skin with its normals smoothed both ways: three flat strips with hard edges between them read from the chase camera as boards leaned on the face)
    for (let n = 0; n < st.length - 1; n++) for (let a = 0; a < K - 1; a++) {
      const A = st[n][a], B = st[n + 1][a], E = st[n][a + 1], D = st[n + 1][a + 1], u = [0, 1, 2].map(c => B[c] + D[c] - A[c] - E[c]), v = [0, 1, 2].map(c => E[c] + D[c] - A[c] - B[c]);
      let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const flip = [0, 1, 2].reduce((o, c) => o + N[c] * (A[c] + B[c] + E[c] + D[c] - 2 * st[n][K][c] - 2 * st[n + 1][K][c]), 0) < 0; if (flip) N = N.map(c => -c);
      for (const w of [n, n + 1]) for (const e of [a, a + 1]) for (let c = 0; c < 3; c++) nr[w][e][c] += N[c];
      const p = n0 + n * K + a, t = [p, p + K, p + 1, p + K, p + K + 1, p + 1]; if (flip) t.reverse(); I.push(...t);
    }
    st.forEach((S, n) => F.forEach((f, e) => { const V = S[e], q = nr[n][e], l = Math.hypot(...q) || 1; P3.push(...V); const fn = cols[n].n, u = q.map((c, a) => fn ? c / l * 0.4 + fn[a] * 0.6 : c / l), ul = Math.hypot(...u) || 1; N3.push(...u.map(c => c / ul));   // (leaned to the face's own normal: its top, turned to the sky, was paler than the wall it stands in)
      const fv = f * (1 + 0.07 * Math.sin(V[0] * 1.9 + e * 2.3) * Math.sin(V[2] * 1.3 + n * 1.7)); C3.push(...cols[n].map(c => c * fv)); U2.push(V[0] / 10, -V[2] / 10); S1.push(SP[e]); }));
    const add = (k, A, w) => { const o = g.attributes[k].array, r = new Float32Array(o.length + A.length); r.set(o); r.set(A, o.length); g.setAttribute(k, new THREE.BufferAttribute(r, w)); };
    add('position', P3, 3); add('normal', N3, 3); add('color', C3, 3); add('uv', U2, 2); add('steep', S1, 1);
    const o = g.index.array, r = new Uint16Array(o.length + I.length); r.set(o); r.set(I, o.length); g.setIndex(new THREE.BufferAttribute(r, 1)); g.computeBoundingSphere();
  }
  let chATex = null, chAKey = '', chA2Tex = null;   // (the board atlases, made once and reused by every build of the road)
  function chAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): START, FINISH, CP1-CP4 with the altitude, the view point's sign, the race's banner (only
    // place names and plain words: no names of firms, events or the road's operator)
    const key = cps.join('|') + '|' + finA; if (chATex && chAKey === key) return chATex;
    if (chATex) chATex.dispose(); chAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(312, 142, 400, 100); txt('FINISH', 512, 196, 90, '#111', 380);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#1e5c9a'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#6b3f22'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#f1e6cc'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);   // (a brown board: a sight to see)
    txt("CHAPMAN'S PEAK", 512, 812, 58, '#f3ead6', 900); txt(finA, 512, 862, 46, '#f3ead6', 900);
    x.fillStyle = '#0d5a75'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#f2c21b'; x.fillRect(0, 896, 1024, 10); x.fillRect(0, 1014, 1024, 10);
    txt("HOUT BAY  →  CHAPMAN'S PEAK", 512, 938, 56, '#fff', 960); txt('HILL CLIMB', 512, 990, 42, '#f2c21b', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (chATex = t);
  }
  let chRingT = null;
  function chRings() {   // the catch fences' net: interlocked steel rings (30 cm, each through its four neighbours), 0.7 x 0.7 m of it
    if (chRingT) return chRingT;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.clearRect(0, 0, 128, 128);
    for (const [w, col] of [[5, 'rgba(142,118,96,1)'], [2.8, 'rgba(206,180,150,1)']]) { x.lineWidth = w; x.strokeStyle = col;   // (a bundle of wires, lit from above: a darker rim; brown: the real nets are coated against the salt and to go with the rock)
      for (let a = -1; a < 5; a++) for (let b = -1; b < 5; b++) if (((a + b) & 1) === 0) { x.beginPath(); x.arc(a * 32 + 16, b * 32 + 16, 27, 0, TAU); x.stroke(); } }
    // (the holes carry the wire's own grey, not the canvas's black: from afar the smaller pictures mix the two, and the net went into a dark sheet instead of a light haze)
    const d = new Uint8Array(x.getImageData(0, 0, 128, 128).data); for (let k = 0; k < d.length; k += 4) if (d[k + 3] < 200) { d[k] = 184; d[k + 1] = 159; d[k + 2] = 132; }
    const t = new THREE.DataTexture(d, 128, 128, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return (chRingT = t);
  }
  const CH_BOARDS = [['HOUT BAY', '#7d4a28'], ['EAST FORT', '#7d4a28'], ['NOORDHOEK  →', '#1f5a3a'], ['THE SENTINEL', '#7d4a28']];
  function chAtlas2() {   // the small signs: row 0, two chevrons (black and white) and the rockfall warning (a red triangle, falling rocks, no words); rows 4-5,
    // the brown place boards and the green direction board (two a row, 512 x 128)
    if (chA2Tex) return chA2Tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (const [k, dir] of [[0, 1], [1, -1]]) { const x0 = k * 128, y0 = 0; x.fillStyle = '#f4f4f0'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#16181c';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    { const x0 = 256; x.fillStyle = '#d42a1e'; x.beginPath(); x.moveTo(x0 + 64, 6); x.lineTo(x0 + 124, 118); x.lineTo(x0 + 4, 118); x.closePath(); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(x0 + 64, 30); x.lineTo(x0 + 104, 106); x.lineTo(x0 + 24, 106); x.closePath(); x.fill();
      x.fillStyle = '#16181c'; x.beginPath(); x.moveTo(x0 + 40, 104); x.lineTo(x0 + 58, 56); x.lineTo(x0 + 66, 104); x.closePath(); x.fill();   // the slope
      for (const [cx, cy, r] of [[78, 60, 7], [88, 78, 6], [74, 92, 8]]) { x.beginPath(); x.arc(x0 + cx, cy, r, 0, TAU); x.fill(); } }   // the rocks
    { const x0 = 384; x.fillStyle = '#f4f4f0'; x.beginPath(); x.arc(x0 + 64, 64, 60, 0, TAU); x.fill(); x.strokeStyle = '#d42a1e'; x.lineWidth = 14; x.beginPath(); x.arc(x0 + 64, 64, 52, 0, TAU); x.stroke();   // a speed limit: 40
      txt('40', x0 + 64, 68, 58, '#16181c', 90); }
    { const x0 = 640; x.fillStyle = '#f4f4f0'; x.beginPath(); x.arc(x0 + 64, 64, 60, 0, TAU); x.fill(); x.strokeStyle = '#d42a1e'; x.lineWidth = 14; x.beginPath(); x.arc(x0 + 64, 64, 52, 0, TAU); x.stroke(); txt('20', x0 + 64, 68, 58, '#16181c', 90); }   // (20 past the picnic sites and East Fort)
    { const x0 = 512; x.fillStyle = '#6b3f22'; x.fillRect(x0 + 4, 4, 120, 120); x.strokeStyle = '#f1e6cc'; x.lineWidth = 5; x.strokeRect(x0 + 10, 10, 108, 108);   // a view point: a brown board, a camera and the hills (no words)
      x.fillStyle = '#f1e6cc'; x.beginPath(); x.moveTo(x0 + 18, 104); x.lineTo(x0 + 48, 70); x.lineTo(x0 + 66, 88); x.lineTo(x0 + 86, 60); x.lineTo(x0 + 110, 104); x.closePath(); x.fill();
      x.fillRect(x0 + 40, 26, 48, 30); x.fillRect(x0 + 54, 20, 20, 8); x.fillStyle = '#6b3f22'; x.beginPath(); x.arc(x0 + 64, 41, 10, 0, TAU); x.fill(); }
    CH_BOARDS.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128;
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = '#f2f2ee'; x.lineWidth = 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112); txt(n, x0 + 256, y0 + 66, 54, '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (chA2Tex = t);
  }
  function chOpenFoot(n, lim) {   // a shape without the faces that look at the ground (their normal's height under lim)
    const G = n.index ? n.toNonIndexed() : n, p = G.attributes.position.array, keep = [];
    for (let t = 0; t < p.length / 9; t++) { const q = t * 9, ax = p[q + 3] - p[q], ay = p[q + 4] - p[q + 1], az = p[q + 5] - p[q + 2], bx = p[q + 6] - p[q], by = p[q + 7] - p[q + 1], bz = p[q + 8] - p[q + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      if (ny / (Math.hypot(nx, ny, nz) || 1) > lim) keep.push(t); }
    const f = new THREE.BufferGeometry();
    for (const a in G.attributes) { const A = G.attributes[a], c = A.itemSize * 3, out = new A.array.constructor(keep.length * c); keep.forEach((t, k) => out.set(A.array.subarray(t * c, t * c + c), k * c)); f.setAttribute(a, new THREE.BufferAttribute(out, A.itemSize, A.normalized)); }
    return f;
  }
  function chPlantGeo(kind, far) {   // unit plants (height 1; the instances scale and tint them): 0 a restio (a tuft of reed-like stems), 1 a fynbos shrub (grey-green
    // lumps), 2 a protea bush (green with pink flower heads), 3 a granite boulder (rounded, grey), 4 a few stones, 5 a tree (a stone pine: a trunk, a flat crown)
    const g = new GB(), R = rng(760 + kind), rs = API.ROCK_SMOOTH;
    const dot = (x, y, z, r, col) => { const a = R() * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r, A = [x + c, y, z + s], B = [x - s, y + r * 0.5, z + c], C = [x - c, y, z - s], D = [x + s, y + r * 0.5, z - c];   // (a flower head: a little tent of two faces, seen from above)
      g.triO(A, B, C, col, [x, y - 1, z]); g.triO(A, C, D, col, [x, y - 1, z]); };
    // a narrow leaf or stem: one triangle from its foot (half width b) out by `out` and up to `up`, dark at the foot, light at the tip
    const blade = (x, y, z, an, out, up, b, lo, hi) => { const c = Math.cos(an), s = Math.sin(an), u = [c * 0.5, 0.86, s * 0.5]; g.triON([x - s * b, y, z + c * b], [x + s * b, y, z - c * b], [x + c * out, up, z + s * out], u, u, u, [0, -3, 0], lo, lo, hi); };
    // the leafy ends of a bush's twigs, n of them over the dome (its middle's height cy, half width r, half height ry)
    const twigs = (n, cy, r, ry, len, b, lo, hi) => { for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, an = k * 2.4 + R() * 0.8, e = Math.sqrt(1 - t * t * 0.96), l = len * (0.7 + R() * 0.7), q = 0.8 + R() * 0.35; blade(Math.cos(an) * r * t * 0.9, cy + ry * e * 0.8, Math.sin(an) * r * t * 0.9, an, l * (0.35 + t * 0.75), cy + ry * e * 0.8 + l * (0.95 - t * 0.75), b * (0.8 + R() * 0.4), lo, hi.map(v => v * q)); } };
    // a broken stone lying in the ground: five uneven sides, a smaller tilted top, every face its own shade
    const stone = (x, z, r, h, wd, col) => { const lo = [], up = [], o = R() * TAU, tx = (R() - 0.5) * 0.5, tz = (R() - 0.5) * 0.5, sh = (k) => { const f = k * (0.9 + R() * 0.2); return col.map(v => v * f); };
      for (let k = 0; k < 5; k++) { const a = o + (k + (R() - 0.5) * 0.6) / 5 * TAU, q = r * (0.82 + R() * 0.36), c = Math.cos(a) * q, d = Math.sin(a) * q * wd, f = 0.6 + R() * 0.24; lo.push([x + c, -0.07, z + d]); up.push([x + c * f, h * (0.85 + (c * tx + d * tz) / r + R() * 0.16), z + d * f]); }
      for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; g.quadO(lo[k], up[k], up[j], lo[j], sh(0.8), [x, 0, z]); } for (let k = 1; k < 4; k++) g.triO(up[0], up[k], up[k + 1], sh(1.03), [x, -1, z]); };
    if (kind === 0) {   // a clump of thin stems, the inner ones upright, the outer ones bent over, olive with straw-brown tips (nine broad ones read as an agave)
      for (let k = 0; k < 28; k++) { const t = Math.sqrt((k + 0.4) / 28), an = k * 2.4 + R() * 0.7, q = R(); blade(Math.cos(an) * 0.1 * t, 0, Math.sin(an) * 0.1 * t, an, 0.06 + 0.42 * t * (0.7 + 0.6 * R()), 1.02 - 0.5 * t * t - 0.2 * R(), 0.024 + 0.014 * R(), [0.2, 0.225, 0.125], q < 0.5 ? [0.56, 0.47, 0.29] : [0.43, 0.45, 0.255]); }
    } else if (kind === 1 || kind === 8) {   // a twiggy grey-green shrub: a leafy heart, all over it small leafy twigs, each its own shade, lit as the dome they stand on (24 broad ones read as a lump with
      // spikes; the twigs bluish enough that js/world-realizem3.js does not lay the ground's picture over them: under it the bush could not be told from the slope). 8, the tall thicket: four such
      // hearts of different height grown into one another (the single one, 4 to 5 m across, stood there as a ball with a six-sided outline)
      API.ROCK_SMOOTH = true;   // (the hearts green enough for the painted leaves: bare, the heart's side away from the sun showed as a smooth dark ball)
      for (const [hx, hy, hz, hr, hs, m] of kind === 1 ? [[0, 0.34, 0, 0.4, 0.8, 1]] : [[0.02, 0.43, 0, 0.29, 1, 1], [0.25, 0.29, 0.07, 0.24, 1.05, 0.93], [-0.16, 0.33, 0.21, 0.23, 1.1, 0.97], [-0.12, 0.27, -0.23, 0.26, 1, 0.9]]) {
        ico(g, hx, hy, hz, hr, hs, [0.3 * m, 0.316 * m, 0.2 * m], R, 0.34);
        const nL = kind === 1 ? (LOD.tier > 1 ? 34 : 24) : LOD.tier > 1 ? 13 : 9, wL = (LOD.tier > 1 ? 0.069 : 0.08) * (kind === 1 ? 1 : 0.85), rh = hr * 1.1, rv = hr * hs * 1.125;
        for (let k = 0; k < nL; k++) { const t = Math.sqrt((k + 0.5) / nL), an = k * 2.4 + R() * 0.9, e = Math.sqrt(1 - t * t * 0.94), q = (0.78 + R() * 0.45) * m, c = Math.cos(an), d = Math.sin(an), n = [c * t, e * 0.9 + 0.12, d * t], f = 0.84 + R() * 0.2, h = f + 0.2 + R() * 0.16, a2 = an + (R() - 0.5) * 1.6, wx = -Math.sin(a2) * wL * (0.8 + R() * 0.5), wz = Math.cos(a2) * wL * (0.8 + R() * 0.5);
          const x = hx + c * t * rh * f, y = hy - 0.02 + e * rv * f, z = hz + d * t * rh * f; g.triON([x - wx, y, z - wz], [x + wx, y, z + wz], [hx + c * t * rh * h, hy + 0.03 + e * rv * h, hz + d * t * rh * h], n, n, n, [hx, hy - 0.24, hz], [0.255 * m, 0.27 * m, 0.22 * m], [0.255 * m, 0.27 * m, 0.22 * m], [0.37 * q, 0.385 * q, 0.31 * q]); } }
    } else if (kind === 2) {   // a protea: a dark green bush of upright leathery leaves, four pink and cream flower heads among them
      API.ROCK_SMOOTH = true; ico(g, 0, 0.38, 0, 0.42, 0.88, [0.255, 0.29, 0.172], R, 0.28); twigs(20, 0.38, 0.43, 0.4, 0.25, 0.055, [0.212, 0.248, 0.142], [0.36, 0.4, 0.235]);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + R(), d = 0.12 + R() * 0.2; dot(Math.cos(a) * d, 0.84 - d * 0.35 + R() * 0.08, Math.sin(a) * d, 0.07, k % 2 ? [0.78, 0.45, 0.5] : [0.8, 0.66, 0.6]); }
    } else if (kind === 3) { API.ROCK_SMOOTH = true; rock(g, 0, 0.3, 0, 0.6, 0.55, 0.5, 0, [0.53, 0.515, 0.47], R, 0.3); }
    else if (kind === 4) {   // three stones, sunk in the ground, each of another shape (three seven-sided lumps with a point on top read as the same
      // little pyramid everywhere): a rounded grey granite cobble, an angular block of ochre sandstone lying flat, a small round pebble
      const a1 = R() * TAU, a2 = a1 + 2 + R() * 1.4;   // (each five-sided and broken, in the ground: a box with sharp edges read as a plank)
      stone(0, 0, 0.21, 0.13, 0.85, [0.43, 0.415, 0.375]); stone(Math.cos(a1) * 0.44, Math.sin(a1) * 0.44, 0.17, 0.1, 0.7, [0.42, 0.365, 0.3]); stone(Math.cos(a2) * 0.34, Math.sin(a2) * 0.34, 0.095, 0.07, 0.9, [0.4, 0.385, 0.35]);
    } else if (kind === 5) {   // a stone pine: a trunk flared at the foot and bent, boughs fanning out under the crown, a broad umbrella of nine ragged lumps, each at its own height
      // a stem through the points P [x, y, z, its half width], n sides, round in the light, one colour at its foot and one at its end
      const tube = (P, n, c0, c1) => { const L = P.length - 1, mix = (k) => c0.map((v, i) => v + (c1[i] - v) * k / L), W = P.map(([x, y, z, r], k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(L, k + 1)], d = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...d), u = Math.hypot(d[0], d[1]) || 1, U = [d[1] / u, -d[0] / u, 0], V = [-d[2] * U[1] / l, d[2] * U[0] / l, (d[0] * U[1] - d[1] * U[0]) / l];
          return Array.from({ length: n + 1 }, (_, j) => { const q = (j % n) / n * TAU, c = Math.cos(q), s = Math.sin(q), R1 = r * (L > 1 && !k ? 1 + 0.3 * Math.sin(q * 3 + 1) : 1), N = U.map((v, i) => v * c + V[i] * s); return [[x + N[0] * R1, y + N[1] * R1, z + N[2] * R1], N]; }); });
        for (let k = 0; k < L; k++) { const m = [0, 1, 2].map(i => (P[k][i] + P[k + 1][i]) / 2), ca = mix(k), cb = mix(k + 1); for (let j = 0; j < n; j++) { const [a, b] = [W[k][j], W[k][j + 1]], [d, c] = [W[k + 1][j], W[k + 1][j + 1]]; g.triON(a[0], b[0], c[0], a[1], b[1], c[1], m, ca, ca, cb); g.triON(a[0], c[0], d[0], a[1], c[1], d[1], m, ca, cb, cb); } } };
      const B0 = [0.35, 0.29, 0.245], B1 = [0.4, 0.31, 0.24];
      if (far) tube([[0, -0.03, 0, 0.044], [0.045, 0.44, 0.004, 0.027], [0.018, 0.66, -0.008, 0.02]], 4, B0, B1);
      else { tube([[0, -0.03, 0, 0.05], [0.028, 0.2, 0.014, 0.031], [0.045, 0.43, 0.004, 0.027], [0.018, 0.66, -0.008, 0.02]], 6, B0, B1);
        for (const [a, b] of [[[0.044, 0.42, 0.004], [0.25, 0.71, 0.11]], [[0.036, 0.49, 0], [-0.21, 0.71, 0.14]], [[0.03, 0.54, -0.003], [-0.1, 0.72, -0.22]], [[0.026, 0.58, -0.005], [0.18, 0.74, -0.19]], [[0.04, 0.46, 0.002], [0.02, 0.71, 0.24]]]) tube([[...a, 0.015], [...b, 0.008]], 3, B1, B1); }
      API.ROCK_SMOOTH = true; for (const [x, y, z, r, f, l] of [[0.02, 0.825, 0, 0.19, 0.56, 1.06], [0.27, 0.745, 0.1, 0.165, 0.6, 0.97], [0.04, 0.755, 0.28, 0.16, 0.58, 1.02], [-0.22, 0.765, 0.17, 0.17, 0.55, 1.0], [-0.27, 0.735, -0.08, 0.155, 0.62, 0.94], [-0.09, 0.755, -0.26, 0.165, 0.58, 1.03], [0.2, 0.775, -0.19, 0.16, 0.56, 0.99], [0.13, 0.85, 0.11, 0.125, 0.6, 1.08], [-0.12, 0.855, -0.05, 0.13, 0.58, 1.05]]) ico(g, x, y, z, r, f, [0.262 * l, 0.29 * l, 0.207 * l], R, 0.3);
    } else if (kind === 6) {   // a heath (erica) in flower: a low wide mat, dark green, its top sprinkled with small sprays of dusty pink (six broad magenta heads lay on it like a sticker)
      API.ROCK_SMOOTH = true; ico(g, 0, 0.2, 0, 0.46, 0.5, [0.29, 0.34, 0.2], R, 0.26); twigs(16, 0.2, 0.5, 0.2, 0.17, 0.05, [0.24, 0.285, 0.165], [0.42, 0.46, 0.29]);
      const C = [[0.6, 0.45, 0.49], [0.51, 0.375, 0.425], [0.64, 0.54, 0.555], [0.55, 0.41, 0.47]];
      for (let k = 0; k < 14; k++) { const a = k * 2.4 + R() * 0.5, d = 0.44 * Math.sqrt((k + 0.4) / 14), x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.46 - 0.75 * d * d, q = R() * TAU, r0 = 0.045 + 0.035 * R(), P = [0, 2.3, 4.1].map((u, i) => [x + Math.cos(q + u) * r0 * (i ? 1 : 1.5), y + (i ? 0 : 0.05), z + Math.sin(q + u) * r0 * (i ? 1 : 1.5)]);
        g.triO(P[0], P[1], P[2], C[k & 3], [x, y - 1, z]); }
    } else {   // a pincushion bush (leucospermum) in flower: a green dome, round orange and yellow heads on top
      API.ROCK_SMOOTH = true; ico(g, 0, 0.34, 0, 0.4, 0.8, [0.3, 0.365, 0.21], R, 0.26); twigs(18, 0.34, 0.42, 0.32, 0.2, 0.05, [0.25, 0.31, 0.175], [0.45, 0.52, 0.32]);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R() * 0.5, d = 0.12 + R() * 0.22; dot(Math.cos(a) * d, 0.7 - d * 0.3 + R() * 0.06, Math.sin(a) * d, 0.07, k % 3 ? [0.86, 0.5, 0.17] : [0.85, 0.7, 0.24]); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = kind === 1 || kind === 2 || kind > 5 ? chOpenFoot(g.geometry(), -0.5) : g.geometry(); geo.computeBoundingSphere(); if (kind === 5) chCrown(geo);   // (a bush stands in the ground: nobody sees the six faces under it)
    if (kind === 1 || kind === 5 || kind === 8) { geo.computeBoundingBox(); geo.userData.treeH = geo.boundingBox.max.y - geo.boundingBox.min.y; }   // (a tree whatever its mean colour: js/world.js treeGeo takes only a clearly green shape for one, and the paler pine fell out of the thinning by the road, the paler shrub out of the shared vertices)
    return geo;
  }
  function chCrown(geo) {   // a pine's crown: dark below, where no sun comes, and light on the young needles on top (js/world-chapman.js: kind 5)
    const c = geo.attributes.color, p = geo.attributes.position; for (let k = 0; k < p.count; k++) if (c.getY(k) > c.getX(k)) { const u = clamp((p.getY(k) - 0.67) / 0.2, 0, 1), f = 0.62 + 0.54 * u; c.setXYZ(k, c.getX(k) * f * (1 + 0.04 * u), c.getY(k) * f, c.getZ(k) * f * (1 - 0.06 * u)); }
  }
  function chPineFar() {   // the stone pine from afar: its own lumps without the faces that look at the ground and without the boughs (one flat dome instead of them changed the crown's outline in plain sight on the lower tiers, where the shapes change from 30 m)
    return chOpenFoot(chPlantGeo(5, true), -0.55);
  }
  function chPlantFar(kind, very, least) {   // the same plants from afar (a chunk's instances drawn with this shape beyond ~70 m from the camera): the same size, colours and
    // outline from a third of the faces. A restio of four broad stems, the bushes one five-sided dome open at the foot with the flowers' colour on its crown,
    // two of the three stones; very: beyond ~170 m, where a bush is a few points high, a ridge of six faces
    if (kind === 5 && !very) return chPineFar();
    const g = new GB(), R = rng(790 + kind);
    if (kind === 3) { const rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true; rock(g, 0, 0.3, 0, 0.6, 0.55, 0.5, 0, [0.53, 0.515, 0.47], R, 0.2, null, 5); API.ROCK_SMOOTH = rs; }   // (a boulder of five sides, not seven)
    else if (kind === 0) { const base = [0.38, 0.4, 0.25], tip = [0.56, 0.48, 0.31];
      const nS = very ? 2 : 4; for (let k = 0; k < nS; k++) { const a = k / nS * TAU + R() * 0.6, lean = 0.14 + R() * 0.14, hh = 0.78 + R() * 0.2, bx = Math.cos(a) * 0.05, bz = Math.sin(a) * 0.05, tx = Math.cos(a) * lean, tz = Math.sin(a) * lean, ox = -Math.sin(a) * (very ? 0.13 : 0.075), oz = Math.cos(a) * (very ? 0.13 : 0.075);
        g.triO([bx - ox, 0, bz - oz], [bx + ox, 0, bz + oz], [tx, hh, tz], base, [tx * 0.5, hh * 0.2, tz * 0.5], base, tip); g.triO([bx - ox, 0, bz - oz], [tx, hh, tz], [bx + ox, 0, bz + oz], base, [-tx, hh * 0.4, -tz], tip, base); }
    } else if (kind === 4) {   // the two bigger stones, at the places of the full shape's: five uneven sides, a small tilted face on top (a flat top read as a cube)
      const Q = rng(764), a1 = Q() * TAU, lump = (x, z, r, h, c0, c1) => { const f = Q() * TAU, at = (n, k, q, y) => { const a = f + (k + Q() * 0.5) / n * TAU, l = r * q * (0.75 + Q() * 0.5); return [x + Math.cos(a) * l, y, z + Math.sin(a) * l]; };
        const B = [0, 1, 2, 3, 4].map(k => at(5, k, 1, -0.05)), T3 = [0, 1, 2].map(k => at(3, k, 0.5, h * (0.6 + Q() * 0.5))), inn = [x, 0, z], to = [0, 0, 1, 2, 2];
        for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; g.triO(B[k], B[j], T3[to[k]], c0, inn); if (to[k] !== to[j]) g.triO(B[j], T3[to[j]], T3[to[k]], c0, inn); } g.triO(T3[0], T3[1], T3[2], c1, inn); };
      lump(0, 0, 0.23, 0.16, [0.4, 0.385, 0.35], [0.47, 0.455, 0.415]); lump(Math.cos(a1) * 0.44, Math.sin(a1) * 0.44, 0.18, 0.11, [0.345, 0.3, 0.245], [0.42, 0.37, 0.305]);
    } else {
      // (a stone pine's trunk, three faces to a point in the crown, and one flat dome, beyond ~85 m on the highest detail only; least: beyond 170 m a dome of four sides, not five)
      if (kind === 5) { const c = [0.36, 0.28, 0.22], at = (k) => [Math.cos(k / 3 * TAU) * 0.044, 0, Math.sin(k / 3 * TAU) * 0.044]; for (let k = 0; k < 3; k++) g.triO(at(k), at(k + 1), [0, 0.92, 0], c, [0, 0.2, 0]); }
      // [the middle, its height above the foot, the half width, the half height, the leaves' colour, the crown's colour and how far down it comes]; the tall thicket is three such domes, very far two
      for (const [cx, cz, cy, rr, ry, C, F] of kind === 8 ? [[0.02, 0, 0.47, 0.39, 0.36, [0.387, 0.406, 0.275], null], [-0.14, -0.01, 0.34, 0.42, 0.33, [0.36, 0.378, 0.256], null], [0.25, 0.07, 0.33, 0.32, 0.31, [0.348, 0.366, 0.248], null]].slice(0, very ? 2 : 3) : [kind === 5 ? [0.01, 0, 0.75, 0.4, 0.17, [0.262, 0.29, 0.207], null] : kind === 1 ? [0.08, 0.03, 0.4, 0.54, 0.4, [0.36, 0.378, 0.256], null] : kind === 2 ? [0, 0, 0.42, 0.48, 0.46, [0.268, 0.305, 0.18], [0.42, 0.4, 0.3]]
        : kind === 6 ? [0, 0, 0.22, 0.5, 0.27, [0.27, 0.325, 0.19], [0.45, 0.37, 0.34]] : [0, 0, 0.36, 0.44, 0.38, [0.3, 0.37, 0.21], [0.54, 0.47, 0.23]]]) {
      const ring = (y, k0, ph) => { const L = []; for (let k = 0; k < 5; k++) { const a = (k + ph) / 5 * TAU + (R() - 0.5) * 0.3, q = rr * k0 * (0.88 + R() * 0.24); L.push([cx + Math.cos(a) * q, cy + y * ry, cz + Math.sin(a) * q]); } return L; };
      const lo = ring(-0.75, 0.78, 0), mi = ring(0.3, 0.98, 0.5), top = [cx, cy + ry * 1.02, cz], inn = [cx, cy, cz];
      const nn = (p) => { const x = (p[0] - cx) / rr, y = (p[1] - cy) / ry * (rr / ry), z = (p[2] - cz) / rr, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
      const col = (p) => { const u = (p[1] - cy) / ry * 0.5 + 0.5, k = kind === 5 ? 0.82 + 0.3 * u : 1.0 + 0.16 * u, f = F ? clamp((u - 0.62) / 0.38, 0, 1) * 0.8 : 0; return [0, 1, 2].map(i => (C[i] + (F ? (F[i] - C[i]) * f : 0)) * k); };
      const tri = (a, b, c) => g.triON(a, b, c, nn(a), nn(b), nn(c), inn, col(a), col(b), col(c));
      if (very && kind !== 5) { const a = [cx - rr * 0.9, cy - ry * 0.7, cz - rr * 0.72], b = [cx + rr * 0.95, cy - ry * 0.7, cz - rr * 0.62], c = [cx + rr * 0.85, cy - ry * 0.7, cz + rr * 0.75], d = [cx - rr * 0.8, cy - ry * 0.7, cz + rr * 0.68], e = [cx - rr * 0.45, cy + ry * 0.95, cz + rr * 0.06], f = [cx + rr * 0.48, cy + ry * 0.85, cz - rr * 0.05];
        tri(a, b, f); tri(a, f, e); tri(c, d, e); tri(c, e, f); tri(d, a, e); tri(b, c, f);
      } else if (least) { const at = (k, q, y) => { const a = k / 4 * TAU + 0.6; return [cx + Math.cos(a) * rr * q, cy + y * ry, cz + Math.sin(a) * rr * q]; }, b = [0, 1, 2, 3].map(k => at(k, 0.84, -0.75)), t = [0, 1, 2, 3].map(k => at(k + 0.5, 1.06, 0.36));
        for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; tri(b[k], b[j], t[k]); tri(b[j], t[j], t[k]); tri(t[k], t[j], top); }
      } else for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; tri(lo[k], lo[j], mi[k]); tri(lo[j], mi[j], mi[k]); tri(mi[k], mi[j], top); } }
    }
    return g.geometry();
  }
  function chBaboonGeo() {   // a chacma baboon sitting (x forward, ~0.75 m): grey-brown body leaning forward, the long dark muzzle, arms on the ground, the tail's arch
    const g = new GB(), F = [0.52, 0.47, 0.39], D = [0.3, 0.27, 0.24], R = rng(3001);
    API.ROCK_SMOOTH = true; ico(g, -0.05, 0.3, 0, 0.24, 1.2, F, R, 0.1); ico(g, 0.14, 0.58, 0, 0.13, 1.0, F, R, 0.08); API.ROCK_SMOOTH = false;
    box(g, 0.26, 0.52, 0, 0.16, 0.08, 0.08, 0, D);   // the muzzle
    for (const sd of [-1, 1]) { box(g, 0.14, 0, 0.1 * sd, 0.07, 0.34, 0.07, 0, D); box(g, -0.12, 0, 0.13 * sd, 0.22, 0.1, 0.1, 0, F); }   // arms, haunches
    box(g, -0.3, 0.06, 0, 0.12, 0.3, 0.05, 0, D); box(g, -0.42, 0.24, 0, 0.2, 0.05, 0.05, 0.6, D);   // the tail
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function buildChapman(scene, tex, opts) {
    let farLand = null;
    const R = rng(3011), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: chGround, camFloor: chGround, props: [], farClip: true, ownTex: [], dust: [0.7, 0.64, 0.54], noSnow: true };   // (noSnow: the Cape's winter is green and rainy)
    vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base, seaY = -base;
    P.c1 = valueNoise2(731, 120); P.c2 = valueNoise2(732, 50); P.c3 = valueNoise2(733, 160); P.c4 = valueNoise2(734, 260);
    P.st = [T.px[T.idx(sStart)], T.pz[T.idx(sStart)]];
    // the buildings (def.bld [x, z, length, width, angle, height, kind]: the houses of Hout Bay): clear of the road and the sea
    const blds = [];
    for (const b of def.bld || []) {
      const [x, z, L, W, ang, hgt, kind] = b; if (L < 3 || W < 3) continue;
      const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
      for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const px = x + c * u - s * v, pz = z + s * u + c * v, n = vrNear(px, pz); if ((n.i >= 0 && n.dd < 2) || vrDem(px, pz) + base < 3) { ok = false; break; } }
      if (ok) blds.push({ x, z, L: Math.min(L, 40), W: Math.min(W, 24), ang, hgt, kind });
    }
    // the view points' lay-bys (def.views [metres after the start line, side]): a level plot beside the road; the start's (the road closed behind it)
    const padBeside = (s, sd, r) => { const i = T.idx(s), o = (sd > 0 ? T.br[i] : T.bl[i]) + r - 1.5; return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 10, h: T.hy[i] - 0.2, sd, i }; };
    const views = (def.views || []).map(([d, sd]) => { const p = padBeside(sStart + d, sd, 9); p.gr = 1; P.pads.push(p); return p; });
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the houses and boulders between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    stubExcl((x, z, r) => { const e = exclPush(x, z, r); e.st = 1; return e; });   // (nothing grows or stands on the side roads but their own edge, st)
    for (const S of T.stubs || []) { const H = S.hill, ds = S.Lend / Math.max(1, S.n - 1); if (H) for (let si = 0; si < 2; si++) for (let j = 0; j < S.n; j++) if (H.on[si][j]) {   // (nor on a hill beside one, Track.hill: up to 0.6 m past its soft limit, where the cars drive)
      const sd = si ? 1 : -1, l = H.lim[si][j], u = sd * (T.stubHw(S, j * ds, sd) + S.lim + l / 2); exclPush(S.x[j] - S.tz[j] * u, S.z[j] + S.tx[j] * u, l / 2 + 1.1); } }
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    for (const v of views) exclPush(v.x, v.z, v.r + 2);
    const sea = (x, z) => chGround(x, z) < seaY + 0.3; let nKelp = 0;

    /* ---- terrain tiles, the sea (one plane at height 0: turquoise over the sand near the shore, deep blue farther out) ---- */
    CHT = null;   // (the game's own colours first: World.rastje measures them on the fynbos 8–60 m from the road, off the rock of the steep slopes, then the ground's vertex colours take the measured hue of the open land)
    if (World.rastje) CHT = World.rastje.tla(def, { lc: (x, z) => (vrLC(x, z) === 1 && chSlope(x, z) < 0.75 ? 0 : 1), dist: vrDist, gcol: chGCol, x0: P.G.x0, z0: P.G.z0, x1: P.G.x0 + P.G.ntx * VRC * VRT, z1: P.G.z0 + P.G.ntz * VRC * VRT }, null, 'odprto');
    let nFar = 0, nOver = 0; const tileM = new Map(), tileS = [];
    const tMat = chGraze(pkGroundMat(), LOD.tier > 1), gMat = new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true });
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp; chUvMake();
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = chTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(chTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); tileM.set(ti + ',' + tj, m); tileS.push([ti + ',' + tj + ',' + on, m]);
      }
      const wMat = waterMat(tex, { vc: true, len: 2.4, amp: 1.25, refl: 0.3, shal: 0 });   // (the game's own water: the sky mirrored at a grazing look, wavelets, the sun's glints; the ocean swell, the wind's patches and the white crests are added below)
      // the sea after the photographs taken from the road: deep blue off the rocks, teal over the shallow ground, the surf a narrow white strip
      const sc = new Chunks(LOD.tier > 1 ? 1920 : 480, true), deep = [0.02, 0.135, 0.25], mid = [0.03, 0.215, 0.315], shal = [0.085, 0.32, 0.345], foam = [0.42, 0.6, 0.59];   // (480 m chunks, on VISOKA 1920: culled out of view)
      const wc = (x, z) => { const dpt = seaY - chFar(x, z), dr = vrDist(x, z) < 470 ? seaY - chGround(x, z) : dpt, k = Math.max(0, Math.min(dpt, dr));
        const c = k < 0.6 ? foam : k < 3 ? [0, 1, 2].map(q => lerp(foam[q], shal[q], sstep(0.6, 3, k))) : k < 10 ? [0, 1, 2].map(q => lerp(shal[q], mid[q], sstep(3, 10, k))) : [0, 1, 2].map(q => lerp(mid[q], deep[q], sstep(10, 30, k)));
        const ks = 0.06 * sstep(0.55, 0.85, P.n2(x * 2.4, z * 2.4)); return [0, 1, 2].map(q => lerp(c[q], 0.8, ks)); };
      const D = P.D, X0 = D.x0, Z0 = D.z0, X1 = D.x0 + (D.nx - 1) * D.cell, Z1 = D.z0 + (D.nz - 1) * D.cell, uv = (x, z) => [x / 14, -z / 14];
      const lo = (a, b) => (vrDist(a, b) < 470 ? chGround(a, b) : chFar(a, b)) < seaY + 0.4, wY = seaY + 0.05;   // (wY: 5 cm over the model's flat 0 m, or the sand there flickers through the water in stripes)
      // the kelp: how thick it stands (0..1), by the depth, in belts off the rocks; none off the sand of Hout Bay (the road's first 150 m)
      const kelpAt = (x, z) => { const d = vrDist(x, z), dpt = d > 460 ? 0 : seaY - chGround(x, z); if (dpt < 1 || dpt > 14) return 0;
        let b = 1e9, bi = 0; for (let i = 0; i < T.N; i += 20) { const q = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (q < b) { b = q; bi = i; } }
        return sstep(1, 2.4, dpt) * sstep(12, 6, dpt) * sstep(0.3, 0.5, P.n3(x * 1.3, z * 1.3)) * sstep(460, 380, d) * sstep(150, 320, bi * T.ds - T.startS); };
      for (let z0 = Z0; z0 < Z1; z0 += 48) for (let x0 = X0; x0 < X1; x0 += 48) {   // 48 m blocks where any corner is under water: 8 m cells by the shore near the road (the surf), 24 m out to 600 m, else one
        const d = vrDist(x0 + 24, z0 + 24), cs = d < 330 ? 8 : d < 620 ? 24 : 48, g = sc.get(x0 + 24, z0 + 24);
        for (let zz = z0; zz < z0 + 48; zz += cs) for (let xx = x0; xx < x0 + 48; xx += cs) {
          if (!(lo(xx, zz) || lo(xx + cs, zz) || lo(xx, zz + cs) || lo(xx + cs, zz + cs))) continue;
          const A = [xx, wY, zz], B = [xx + cs, wY, zz], C = [xx + cs, wY, zz + cs], E = [xx, wY, zz + cs];
          g.quadUp(A, B, C, E, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(E[0], E[2])], [uv(A[0], A[2]), uv(B[0], B[2]), uv(C[0], C[2]), uv(E[0], E[2])]);
        }
      }
      for (const [a, b, c2, d2] of [[X0 - 3000, Z0 - 3000, X0, Z1 + 3000], [X0, Z1, X1 + 3000, Z1 + 3000]]) {   // the open ocean beyond the model: west and south of it
        const A = [a, wY, b], B = [c2, wY, b], C = [c2, wY, d2], E = [a, wY, d2]; sc.get(-1e5, -1e5).quadUp(A, B, C, E, [deep, deep, deep, deep], [uv(a, b), uv(c2, b), uv(c2, d2), uv(a, d2)]); }
      // in the rain the sea mirrors the grey overcast instead of the blue sky: its colour drawn towards a grey green, the sun's glitter gone (js/world-realizem3.js hands over the water on the road, 0..1)
      // (the swell: three long trains from the open ocean in the south-west, 21-52 m, seen from the road 25-135 m above the bay, where the wavelets are too fine to show; the wind's darker
      // patches and a few white crests on it; every train turns a whole number of times per wrap of the picture's offset, the clock)
      { const W = { value: 0 }, G = { value: 1 }, base = wMat.onBeforeCompile, key = wMat.customProgramCacheKey(), f = (v) => v.toFixed(4); let sN = 0;
        out.dyn.seaWet = (w) => { W.value = w; G.value = (1 - 0.85 * w) * (1 - 0.7 * sN); }; out.dyn.seaNight = (n) => { if (n !== sN) { sN = n; out.dyn.seaWet(W.value); } };
        const SW = [[0.83, -0.56, 52, 3, 0.085], [0.95, -0.31, 33, 4, 0.08], [0.6, -0.8, 21, 5, 0.07]].map(([x, z, l, n, a]) => { const k = TAU / l; return [`dot( cP, vec2( ${f(x * k)}, ${f(z * k)} ) ) - cT * ${n}.0`, `vec2( ${f(x)}, ${f(z)} ) * ${f(a)}`]; });
        wMat.onBeforeCompile = (sh, rr) => { base(sh, rr); sh.uniforms.chWet = W; sh.uniforms.chGl = G;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float kelp;\nvarying float vKp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKp = kelp;');
          // (the sky's share in the water: a soft shoulder instead of the shared shader's hard limit, which drew the swell's far sides as flat grey slabs)
          sh.fragmentShader = sh.fragmentShader.replace(/min\( wF, [\d.]+ \)/, '0.38 * ( 1.0 - exp( - wF / 0.38 ) ) * ( 1.0 - 0.45 * cKp )').replace('#include <common>', '#include <common>\nuniform float chWet, chGl;\nvarying float vKp;')
            .replace('#include <color_fragment>', ['#include <color_fragment>', 'float cD = length( vWw - cameraPosition ), cT = 6.2831853 * vWt, cK = 1.0 - smoothstep( 250.0, 1100.0, cD );',
              'vec2 cP = vWw.xz + 9.0 * vec2( wNoise( vWw.xz * 0.021 ), wNoise( vWw.zx * 0.019 + 5.0 ) );',
              'float c1 = ' + SW[0][0] + ', c2 = ' + SW[1][0] + ', c3 = ' + SW[2][0] + ', cW = wNoise( vWw.xz * 0.011 + 3.0 ) * 0.65 + wNoise( vWw.xz * vec2( 0.05, 0.027 ) ) * 0.35;',
              'float cH = 0.45 * sin( c1 ) + 0.33 * sin( c2 ) + 0.22 * sin( c3 );',
              'diffuseColor.rgb *= 1.0 + cK * 0.16 * cH - 0.22 * smoothstep( 0.42, 0.72, cW );',
              'diffuseColor.rgb += vec3( 0.0, 0.035, 0.03 ) * smoothstep( 0.35, 0.95, cH ) * cK;',   // (the light through the crests)
              'float cF = smoothstep( 0.5, 0.86, cH ) * smoothstep( 0.6, 0.74, wNoise( vWw.xz * vec2( 0.19, 0.12 ) + 11.0 ) * 0.62 + wNoise( vWw.xz * 0.9 ) * 0.38 ) * ( 1.0 - smoothstep( 380.0, 800.0, cD ) );',
              // (the kelp's fronds on the water: brown olive streaks along the swell, thinning out to single ones at the belt's edge)
              'float cKp = 0.0; if ( vKp > 0.02 ) { vec2 kP = vec2( dot( cP, vec2( 0.83, -0.56 ) ), dot( cP, vec2( 0.56, 0.83 ) ) ); float kN = wNoise( kP * vec2( 0.06, 0.045 ) ) * 0.42 + wNoise( kP * vec2( 0.24, 0.12 ) + 3.0 ) * 0.34 + wNoise( kP * vec2( 1.1, 0.4 ) ) * 0.24;',
              'cKp = smoothstep( 0.87 - 0.38 * vKp, 1.03 - 0.38 * vKp, kN ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.19, 0.15, 0.058 ) * ( 0.55 + 0.9 * kN ), 0.72 * cKp ); }',
              'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.9, 0.9 ), 0.8 * cF );',
              'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.88, 1.03, 1.02 ) * ( dot( diffuseColor.rgb, vec3( 0.3, 0.5, 0.2 ) ) * 0.95 + 0.02 ), 0.72 * chWet );'].join('\n'))
            .replace('normal = normalize( ( viewMatrix * vec4( -wG.x', 'wG += cK * ( ' + [1, 2, 3].map(q => SW[q - 1][1] + ' * cos( c' + q + ' )').join(' + ') + ' );\nnormal = normalize( ( viewMatrix * vec4( -wG.x')
            .replace('outgoingLight += directionalLights[ 0 ].color * wSh', 'outgoingLight += directionalLights[ 0 ].color * chGl * wSh'); };
        wMat.customProgramCacheKey = () => 'chSea3|' + key; out.dyn.seaW = W; }
      { const n0 = root.children.length; sc.addTo(root, wMat, false, true); for (const m of root.children.slice(n0)) { const p = m.geometry.attributes.position, K = new Float32Array(p.count), C = new Map();
          for (let i = 0; i < p.count; i++) { const x = p.getX(i) + m.position.x, z = p.getZ(i) + m.position.z, k = x + ',' + z; let v = C.get(k); if (v === undefined) { v = kelpAt(x, z); C.set(k, v); if (v > 0.5) nKelp++; } K[i] = v; }
          m.geometry.setAttribute('kelp', new THREE.BufferAttribute(K, 1)); } }
      out.dyn.water = tex.water; out.sea = seaY;
      // the haze over the bay: 4 x the reach of the track's own (about 750 m instead of 190 m), so that from the road 25-135 m above the
      // water the blue surface shows wherever it is in the frame and fades into a soft horizon (with the short haze the whole right side
      // ended in a pale grey void); a constant over the whole drive, the camera's place is not needed (x, z of the camera; js/render.js, the fog)
      out.fogAt = () => 4;
      // the surf: a band of white foam along the shore within 420 m of the road (4 m cells where the water line runs, a fainter one a cell out to sea),
      // in the water's own moving picture (dyn.water scrolls it); 480 m chunks, on VISOKA 1920
      { const fc = new Chunks(LOD.tier > 1 ? 1920 : 480, true), fm = new THREE.MeshBasicMaterial({ map: tex.water, vertexColors: true, transparent: true, depthWrite: false }), cs = 4;
        const wet = (a, b) => chGround(a, b) < seaY + 0.15, F = (al) => [0.97, 0.99, 1, al];
        // (each corner's own strength, by how much dry land lies within 10 m of it, thinning out to sea: whole cells of one strength drew a sawtooth 4 m high along the beach)
        const sm = new Map(), surf = (a, b) => { const key = a + ',' + b; let v = sm.get(key); if (v !== undefined) return v; let n = 0, W = 0; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) { const h = p * p + q * q; if (h > 6) continue; const k = 1 / (1 + h * 0.5); W += k; if (!wet(a + p * cs, b + q * cs)) n += k; }
          v = 0.85 * Math.min(1, 2.2 * n / W) * (0.75 + 0.45 * rpHash(Math.round(a), Math.round(b))); if (v > 0.95) v = 0.95; sm.set(key, v); return v; };
        for (let z0 = D.z0; z0 < Z1; z0 += cs) for (let x0 = D.x0; x0 < X1; x0 += cs) {
          if (vrDist(x0, z0) > 420) { x0 += 28; continue; }
          const n = (wet(x0, z0) ? 1 : 0) + (wet(x0 + cs, z0) ? 1 : 0) + (wet(x0, z0 + cs) ? 1 : 0) + (wet(x0 + cs, z0 + cs) ? 1 : 0);
          const cr = [[x0, z0], [x0 + cs, z0], [x0 + cs, z0 + cs], [x0, z0 + cs]].map(([a, b]) => surf(a, b)); if (!n || Math.max(...cr) < 0.02) continue;
          const y = seaY + 0.12, A = [x0, y, z0], B = [x0 + cs, y, z0], C = [x0 + cs, y, z0 + cs], E = [x0, y, z0 + cs], c = cr.map(F);
          const gq = fc.get(x0, z0); gq.A = true; gq.quadUp(A, B, C, E, c, [uv(x0 * 3, z0 * 3), uv((x0 + cs) * 3, z0 * 3), uv((x0 + cs) * 3, (z0 + cs) * 3), uv(x0 * 3, (z0 + cs) * 3)]);
        }
        // (its own picture, not the water's: a lace of foam that thins out to sea, in lines rolling in towards the rocks; white by day, a dull grey in the rain)
        fm.onBeforeCompile = (sh) => { sh.uniforms.chWet = out.dyn.seaW;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = vec3( position.xz, 6.2831853 * uvTransform[ 2 ].x );');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', 'uniform float chWet;', 'varying vec3 vF;', 'float fH( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }',
            'float fN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( fH( i ), fH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( fH( i + vec2( 0.0, 1.0 ) ), fH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }'].join('\n'))
            .replace('#include <map_fragment>', '')
            .replace('#include <color_fragment>', ['float fa = vColor.a, fb = fN( vF.xy * 0.16 + 2.0 ), fl = 1.0 - abs( 2.0 * fN( vF.xy * 0.55 + 0.6 * vec2( sin( vF.z * 3.0 ), cos( vF.z * 2.0 ) ) ) - 1.0 ), fs = fN( vF.xy * 1.7 );',
              'float fr = 0.5 + 0.5 * sin( fa * 15.0 + fb * 5.0 - vF.z * 9.0 );',   // (the lines of the surf)
              'float fk = fa * ( 0.62 + 0.5 * fr ) + 0.5 * ( fb - 0.5 );',
              'diffuseColor.a *= 0.95 * smoothstep( 0.0, 0.12, fa ) * smoothstep( 1.0 - fk, 1.28 - fk, fl * 0.7 + fs * 0.3 );',
              'diffuseColor.rgb *= mix( vec3( 0.93, 0.96, 0.96 ), vec3( 0.6, 0.64, 0.64 ), chWet );'].join('\n')); };
        fm.customProgramCacheKey = () => 'chFoam2'; out.dyn.foam = fm; fc.addTo(root, fm, false, false); }
      // the land beyond the corridor (the bay's shores, The Sentinel, the mountain behind): a coarse 32 m mesh of the model, sunk under the corridor's tiles
      const fg = new GB(true), fc = (x, z, h) => { const c = chCol(x, z, h, 0.8, 999); return [c[0] * 0.92, c[1] * 0.94, c[2] * 0.98]; }, cs = D.cell;
      const fh = (x, z) => chFar(x, z) - 40 * sstep(480, 380, vrDist(x, z));
      for (let z = Z0; z < Z1; z += cs) for (let x = X0; x < X1; x += cs) {
        if (vrDist(x + cs / 2, z + cs / 2) < 300) continue;
        const A = [x, fh(x, z), z], B = [x + cs, fh(x + cs, z), z], C = [x + cs, fh(x + cs, z + cs), z + cs], E = [x, fh(x, z + cs), z + cs];
        if (Math.max(A[1], B[1], C[1], E[1]) < seaY - 0.5) continue;
        fg.quadUp(A, B, C, E, [fc(A[0], A[2], A[1]), fc(B[0], B[2], B[1]), fc(C[0], C[2], C[1]), fc(E[0], E[2], E[1])], [uv(A[0], A[2]), uv(B[0], B[2]), uv(C[0], C[2]), uv(E[0], E[2])]);
      }
      if (!fg.empty) { const fm = farLand = new THREE.Mesh(fg.geometry(), gMat); fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm); }
    }

    /* ---- the road: asphalt with yellow edge lines and a white double centre line (South Africa), a gravel shoulder, then the verge out past the
       barrier line, up or down onto the ground; where the ground falls away a retaining wall, its top flush with the verge (120 m chunks) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const onBr = new Uint8Array(N), sw = 0.6, PKW = [0, 1].map(() => new Float32Array(N));   // (PKW: how wide a pull-in's gravel is, left and right, from the shoulder's edge)
    // the thickets on the verges: 0 open gravel … 1 the middle of one (u from the asphalt's edge, denser away from it); the verge's colours, its plants and the cushions by the road all follow this one pattern
    const vThick = (x, z, u) => { const a = 0.1 * sstep(2, 6, u); return sstep(0.48 - a, 0.6 - a, P.n7(x + 31, z) * 0.4 + P.n6(x, z) * 0.6) * sstep(1, 2.6, u); };
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    const SB = stubGeo({ gCol: (x, z) => { const g = chGCol(x, z); return [lerp(g[0], 0.72, 0.55), lerp(g[1], 0.74, 0.55), lerp(g[2], 0.72, 0.55)]; }, paveC: [0.8, 0.8, 0.81], gravC: [0.75, 0.8, 0.83], shC: [1.2, 1.62, 1.95], line: 'solid', seal: true });   // the side roads (their mouths; their surfaces in the road's chunks below)   // (the side roads' gravel the colour of the road's own shoulder)
    // the verge's profile across the road's side, outwards: [offset from the centre line, height above the road]: the shoulder's edge, three points
    // across the (up to 11 m wide) verge (its colours: the fynbos' mosaic, not one smooth band), the barrier line, the ditch or wall, out onto the ground
    const vMid = (P5) => { const [a, b] = P5; return [a, [lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)], [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], [lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)], ...P5.slice(1)]; };
    const vProf = (i, side) => vMid(vProf5(i, side)), vProf5 = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];
      const ms = stubVerge(SB, i, side, e + sw, bar); if (ms) return ms;   // (a side road's mouth: no ditch, the verge at its surface)
      const y = T.hy[i], gAt = (o) => { const q = side * o; return chGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      const HL = T.hill && T.hill.on[side > 0 ? 1 : 0][i] ? T.hill : null;   // (a hill behind the barrier line, Track.hill: no ditch, the ground up the hill's foot as the cars find it)
      if (HL) { const Y = HL.y[side > 0 ? 1 : 0], D = HL.d, b = i * HL.k; return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.05), -0.02), [bar + D[0], Y[b]], [bar + D[1], Y[b + 1]], [bar + D[2], Y[b + 2]]]; }   // (the verge to 2.1 m past the line; the ground's mesh on up the hill)
      if (gAt(bar + 0.45) < -2.6) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (a retaining wall: its top flush with the verge)
      return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; };
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    const vp0 = vp.map(V => V.map(Q => Q.map(p => p.slice())));   // (as reckoned, before the lift below: where the gutter runs and the floor of knocked-over posts, physics, stay on it)
    // the drawn verge lies on the ground's mesh (5 m triangles), which came up through it in saw-toothed steps, by up to 1.5 m: its points are lifted
    // until the mesh is no longer above it, each at most to the ground's highest point close round it (the low walls stand on it: not buried). Only what is drawn: the cars drive on Track.hill and the road's own height, as before
    const vWall = (Q) => Q[5][1] < -2.6;
    // a side road's end past its gate: the ground laid over the asphalt's last metres and down to the terrain (the asphalt was cut off there, its edge standing free over the ground)
    // stubFin: how far along it a side road's surface can be drawn (past its rail the lookup strays: off it altogether, or, where it runs back beside a bend, onto the
    // main road, whose edge then pulled the asphalt askew, 2946 m): drawing only, S.Lend is put back at once
    const stubFin = (S) => { const F = {}, Q = {}; for (let t = S.L + 1; t <= S.Lend; t += 0.5) { const p = T.stubPt(S.k, t, F); if (T.queryLook(p.x, p.z, T.stubHint(S.k, t), Q).k !== S.k) return t - 1;
        for (const u of [-S.hw - 0.6, S.hw + 0.6]) { const q = T.queryLook(p.x - p.tz * u, p.z + p.tx * u, S.i0, Q); if (!q.deep && Math.abs(q.d) < w + 0.5) return t - 1; } } return S.Lend; };
    const stubFins = (T.stubs || []).map(S => { const e = stubFin(S); if (e < S.Lend && e > S.L + 12) return [S.L + 10, 1, 1];
      return e > S.L + 12 || S.Lend < S.L + 10 ? [Math.max(e, Math.min(S.Lend, S.L + 10)), 1] : [S.Lend, 0]; });   // ([end, the ground laid over it])
    // (the earth over it: f < 0 none yet, 0 its edge, where a film of sand lies on the asphalt, in tongues that reach in furthest along the two sides, then gravel, then the slope's own ground.
    // On a 0.4 m net: on the ten points across it had before, 0.7 m behind one another, its edge was a dozen straight cuts, like torn cardboard)
    const stubEnd = (S, E, g, uv, near) => { const hi = LOD.tier > 1, F = {}, Q = {}, t0 = Math.max(S.L + 1, E - (near ? 7.5 : 10)), H = S.hw + 1.7, rows = [];
      const nrm = (v) => { const a = chGround(v[0] - 1.5, v[2]) - chGround(v[0] + 1.5, v[2]), b = chGround(v[0], v[2] - 1.5) - chGround(v[0], v[2] + 1.5), l = Math.hypot(a, 3, b); return [a / l, 3 / l, b / l]; };
      const nt = Math.ceil((E + 0.4 - t0) / (hi ? 0.5 : 1)), nu = Math.ceil(2 * H / (hi ? 0.4 : 0.8)), P = API.VR;
      for (let r = 0; r <= nt + 1; r++) { const t = r > nt ? E + 2.6 : lerp(t0, E + 0.4, r / nt), p = T.stubPt(S.k, Math.max(S.L + 0.7, t), F), px = p.x, pz = p.z, tx = p.tx, tz = p.tz, py = p.y, row = [];
        for (let j = 0; j <= nu; j++) { const u = lerp(-H, H, j / nu), x = px - tz * u, z = pz + tx * u, e = chGround(x, z), s = (t - t0) / (E - 0.8 - t0), a = Math.min(1, Math.abs(u) / S.hw), ov = Math.max(0, Math.abs(u) - S.hw);
          let f = 1.3 * s - 0.72 + 0.34 * a * a * a - 0.45 * ov + (P.n6(x * 3.6 + 40, z * 3.6) - 0.5) * 0.8 + (P.n6(x * 11, z * 11 + 70) - 0.5) * 0.45; f = Math.max(f, (s - 0.8) * 3 - ov); if (r === 0) f = Math.min(f, -0.02);
          let y = e - 0.07;
          if (r <= nt && j > 0 && j < nu) { const q = T.queryLook(x, z, T.stubHint(S.k, t), Q), Y = (q.k === S.k ? T.yAt(q) : py) + 0.055; y = f < 0 ? (Math.abs(u) < S.hw ? Y + Math.max(f * 0.3, -0.06) : e - 0.07) : Math.max(Y + Math.min(f * 0.3, 0.12), e + 0.04); }
          const G = chGCol(x, z), m = 0.94 + 0.12 * rpHash(S.i0 + j * 7, 31 + r), k1 = sstep(0, 0.16, f), k2 = sstep(0.16, 0.62, f + 0.6 * ov + (P.n6(x * 7, z * 7) - 0.5) * 0.3);
          row.push([x, y, z, [0, 1, 2].map(c => lerp(lerp([0.5, 0.485, 0.45][c], [0.6, 0.562, 0.485][c], k1) * m, G[c], k2))]); } rows.push(row); }
      for (let r = 0; r <= nt; r++) for (let j = 0; j < nu; j++) { const c = [rows[r][j], rows[r][j + 1], rows[r + 1][j + 1], rows[r + 1][j]]; g.quadON(...c, ...c.map(nrm), [c[0][0], c[0][1] - 5, c[0][2]], ...c.map(v => v[3]), c.map(uv)); } };
    // the hills behind the barrier line (Track.hill; the user, 11. 11. 2026: no fence and no ditch where the ground rises behind it, the cars up onto
    // the hill's foot): hillOut, how far past the line a car gets there (its soft limit, Track.hill.lim: the most within 4 m); hillIn, a point (vrNear) nearer the road than that and
    // 0.6 m (no wall, post, sign, plant, stone or spectator there: the cars would drive through it)
    const hillOut = (i, si) => { if (!T.hill || !T.hill.on[si][i]) return 0; let m = 0; for (let k = Math.max(0, i - 2); k <= Math.min(N - 1, i + 2); k++) m = Math.max(m, T.hill.lim[si][k]); return m; };
    const hillIn = (nn) => !!(T.hill && nn.i >= 0 && T.hill.on[nn.lat > 0 ? 1 : 0][nn.i] && nn.dd < hillOut(nn.i, nn.lat > 0 ? 1 : 0) + 0.6);
    // (tools/chapman-hribi.mjs reads the ground behind the barrier line from here to write def.hills: g, the ground's height above the road o m out
    // from the centre line; skip, where no hill may be: the bridge, the side roads' mouths; nets, the rockfall nets' runs [side, i, j, off], filled below)
    out.hillProbe = { g: (i, side, o) => { const q = side * o; return chGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; },
      skip: (i, side) => !!(onBr[i] || SB.mouthV[side > 0 ? 1 : 0][i] || stubVerge(SB, i, side, w + sw, side > 0 ? T.br[i] : T.bl[i])), nets: [] };
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = 0.83 - 0.07 * Math.exp(-((o - rl) * (o - rl)) / 4); if (Math.abs(o) > w * 0.88) k -= 0.04; return [k, k * 0.99, k * 0.97]; };
      const wht = [0.95, 0.95, 0.92], ylw = [0.97, 0.78, 0.15];
      // the roadside pull-ins of OpenStreetMap (def.osm.parkirisca): the flat verge is gravel from the shoulder's edge out to their width (the game's road is wider than the real one: moved out by as much). In the verge's own colour, as the
      // view points' plots (chCol): a sheet of the shoulder's dark macadam laid over the grass was a dark brown rectangle with sharp edges (3750 m)
      const pk = [0, 1].map(() => new Float32Array(N));
      for (const [side, ...q] of (def.osm && def.osm.parkirisca) || []) for (let k = 0; k + 1 < q.length; k++) for (let i = T.idx(sStart + q[k][0]); i <= T.idx(sStart + q[k + 1][0]); i++) { const si = side > 0 ? 1 : 0;
        pk[si][i] = clamp(lerp(q[k][1], q[k + 1][1], clamp((i * T.ds - sStart - q[k][0]) / (q[k + 1][0] - q[k][0]), 0, 1)), 0, vp[si][i][4][0] - w - sw - 0.3); }
      PKW.forEach((a, q) => a.set(pk[q]));
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (onBr[i]) { if (o > bar - 0.3) return [0.5, 0.485, 0.45]; const m = (P.n6(x, z) - 0.5) * 0.12 + (rpHash(i, 60 + k) - 0.5) * 0.05; return [0.635 + m, 0.6 + m, 0.54 + m]; }   // (the bridge: the shoulder's sandy gravel runs on over it as over any fill, bare concrete only under the parapet; it was one white empty slab, cut off straight at both ends)
          const wl = vp[si][i][5][1] < -2.6; if (wl && (k === 4 || k === 5)) { const q = 0.9 + 0.14 * rpHash(i >> 2, 51 + si); return k === 4 ? [0.66 * q, 0.6 * q, 0.5 * q] : [0.56 * q, 0.5 * q, 0.42 * q]; }   // (the retaining wall: dressed sandstone)
          if (k === 7 || (k > 4 && !wl)) return chGCol(x, z);   // (past the barrier line the ground's own colour: no band along the hill's foot)
          const sl = k === 5 ? chSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl), col = chCol(x, z, T.hy[i] + y, 1 / l, Math.max(0, o - bar)).slice(), Wp = pk[si][i];
          // (the verge itself: a narrow strip of sandy gravel by the asphalt, then dry, thin fynbos on grey-yellow sand, as beside the real road; in the terrain's own green it was a mown lawn along the whole track)
          if (k <= 4) { const d = o - w - sw, nz = (P.n7(x, z) - 0.5) * 0.9 + (P.n6(x, z) - 0.5) * 0.5, t = clamp(lerp(0.9, 0.06, sstep(0.3, 2.6, d)) + 1.3 * nz * sstep(0.5, 3, d), 0.03, 0.92) * sstep(0, 2, bar - w - sw), e = sstep(0, 5, d), gm = (rpHash(i, 70 + k) - 0.5) * 0.04;
            for (let c = 0; c < 3; c++) col[c] = lerp(col[c], lerp([0.6, 0.565, 0.5][c], [0.53, 0.495, 0.415][c], e) + gm, t); }
          if (k <= 4) { const u = o - w, g = vThick(x, z, u) * (Wp > 0 ? sstep(Wp + 0.6, Wp + 2, u) : 1), q = 0.92 + 0.16 * rpHash(i >> 1, 74 + k); for (let c = 0; c < 3; c++) col[c] = lerp(col[c], [0.37, 0.37, 0.24][c] * q, 0.8 * g); }
          if (Wp > 0 && k <= 4) { const n7 = P.n7(x, z), n6 = P.n6(x, z), t = sstep(Wp + 1.5, Wp - 2.5, o - w - sw + (n7 - 0.5) * 3) * sstep(0, 1.5, Wp) * (1 - 0.45 * sstep(0.5, 0.75, n7)), gm = (rpHash(i, 60 + k) - 0.5) * 0.05 + (n6 - 0.5) * 0.34; col[0] = lerp(col[0], 0.435 + gm, t); col[1] = lerp(col[1], 0.412 + gm, t); col[2] = lerp(col[2], 0.365 + gm * 0.9, t); }
          return col; })); } return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // the verge's smooth normals, at its outer edge the terrain's own (flat ones drew every 2 m step of it as a light or dark bar beside the smooth ground); a retaining wall keeps its edges
      const vn = [-1, 1].map((side, si) => vp[si].map((Q, i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), wl = vWall(Q);
        return Q.map((q, k) => { if (k === 0) return [0, 1, 0]; const P = (m, n) => Pt(m, side * vp[si][m][n][0], vp[si][m][n][1]);
          if (k === 7) { const p = P(i, 7); return chGNor(p[0], p[2]); }
          const A = P(a, k), B = P(b, k), C = P(i, wl && k === 5 ? 5 : k - 1), D = P(i, wl && k === 4 ? 4 : k + 1), ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - C[0], vy = D[1] - C[1], vz = D[2] - C[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = (Math.hypot(nx, ny, nz) || 1) * (ny < 0 ? -1 : 1); return [nx / l, ny / l, nz / l]; }); }));
      const gut = [0, 1].map(si => { const a = new Uint8Array(N); for (let i = 0; i < N; i++) { let m = -9; for (let k = Math.max(0, i - 4); k <= Math.min(N - 1, i + 4); k++) m = Math.max(m, vp0[si][k][7][1]); a[i] = m > 1 && !onBr[i] ? 1 : 0; }
        // (the gutter runs on: a gap up to 60 m between two runs, where the ground only dips to the road's level, is closed; it stays open at a bridge, a side road's mouth and where the ground falls away)
        for (let i = 1, p = 0; i < N; i++) if (a[i]) { if (p && i - p > 1 && (i - p) * T.ds <= 60) { let ok = true; for (let k = p + 1; k < i; k++) if (onBr[k] || SB.mouthV[si][k] || vp0[si][k][7][1] < -0.2) ok = false; if (ok) a.fill(1, p, i); } p = i; }
        return a; });   // (the mountain side: where the ground rises beside the road, over a few samples: the grid's steps)
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gl = new GB(), gs = new GB(true), gv = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          for (const [o0, o1] of SB.edges(i, j, [[-(w - 0.3), -(w - 0.45)], [w - 0.45, w - 0.3]])) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [ylw, ylw, ylw, ylw]);
          for (const [o0, o1] of [[-0.21, -0.09], [0.09, 0.21]]) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [wht, wht, wht, wht]);
          if (i % 6 === 0) { const ce = [0.98, 0.98, 0.96]; gl.quadUp(Pt(i, -0.08, 0.04), Pt(i, 0.08, 0.04), Pt(j, 0.08, 0.04), Pt(j, -0.08, 0.04), [ce, ce, ce, ce]); }   // (a cat's eye stud on the centre line every ~12 m)
          { const ph = rpHash(i >> 3, 91), ln = ph < 0.12 ? (ph < 0.06 ? -1 : 1) : 0; if (ln && (i & 7) < 3) { const pq = 0.68 + 0.08 * rpHash(i >> 3, 92), pc = [pq, pq, pq], o0 = ln < 0 ? -w * 0.85 : 0.35, o1 = ln < 0 ? -0.35 : w * 0.85;   // (a patch of newer asphalt over one lane, ~6 m long: darker)
            gr.quadUp(Pt(i, o0, 0.028), Pt(i, o1, 0.028), Pt(j, o1, 0.028), Pt(j, o0, 0.028), [pc, pc, pc, pc], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); } }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j];
            { const mix = (A, B) => A.map((v, k) => (v + B[k]) / 2), row = (q, c, id) => { const u = rpHash(id, 193 + si), e = 0.02 + 0.24 * u * u, m = 0.2 + 0.2 * rpHash(id, 195 + si), G = [0.605, 0.565, 0.495].map(v => v * (0.93 + 0.17 * rpHash(id, 141 + si))), O = c[0]; return [Pt(q, side * (w - e), 0.027), Pt(q, side * (w + m), -0.004), Pt(q, side * (w + sw), -0.02), G, G.map((v, k) => lerp(v, O[k], 0.35)), O]; };
              const L = [row(i, ci, 2 * i), row(j, cj, 2 * j)]; if (LOD.tier > 1) L.splice(1, 0, row(i, ci, 2 * i + 1).map((v, k) => mix(v, row(j, cj, 2 * i + 1)[k])));
              for (let t = 0; t + 1 < L.length; t++) for (let k = 0; k < 2; k++) { const A = L[t], B = L[t + 1]; gv.quadUp(A[k], A[k + 1], B[k + 1], B[k], [A[k + 3], A[k + 4], B[k + 4], B[k + 3]], [wuv(A[k]), wuv(A[k + 1]), wuv(B[k + 1]), wuv(B[k])]); } }
            const W0 = pk[si][i], W1 = pk[si][j];
            if (W0 > 0 || W1 > 0) { /* a pull-in: no gutter (its gravel: the verge's colour, vc) */ }
            else if (gut[si][i] && gut[si][j]) {   // (on the mountain side a concrete gutter at the verge's foot: a V, its far half in shade; stained, sand lying in it, its rims broken, both its ends under the gravel)
              const yv = (q, o) => q[0][1] + (q[1][1] - q[0][1]) * (o - q[0][0]) / Math.max(1e-3, q[1][0] - q[0][0]) + 0.045, on = (q) => (gut[si][q - 1] && gut[si][q + 1] ? 1 : 0.12) * (rpHash(q >> 2, 151 + si) < 0.13 ? 0.45 : 1);
              const E = (q, V, c) => { const f = on(q), x = [0.05 + 0.1 * rpHash(q, 152 + si), 0.45, 0.45 + (0.32 + 0.16 * rpHash(q, 154 + si)) * f]; x[0] = 0.45 - (0.45 - x[0]) * f; return x.map((o, k) => { const kk = [0.9, 0.66, 0.78][k] * (0.72 + 0.24 * rpHash(q >> 1, 83 + si)), d = clamp([0.2, 0.55, 0.3][k] + 0.7 * (rpHash(q, 156 + k + si) - 0.4) + (1 - f), 0, 0.92); return [Pt(q, side * (w + sw + o), yv(V, w + sw + o)), [0.72, 0.69, 0.635].map((v, h) => lerp(v * kk, c[0][h], d))]; }); };
              const A = E(i, qi, ci), D = E(j, qj, cj); for (let k = 0; k < 2; k++) { const a = A[k][0], b = A[k + 1][0], c = D[k + 1][0], d = D[k][0]; gv.quadUp(a, b, c, d, [A[k][1], A[k + 1][1], D[k + 1][1], D[k][1]], [wuv(a), wuv(b), wuv(c), wuv(d)]); } }
            for (let k = 0; k < 7; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k === 4 && (qi[5][1] < -2.6 || qj[5][1] < -2.6)) gv.quadO(a, b, c, d, null, Pt(i, 0, Math.min(qi[5][1], qj[5][1]) * 0.5), [a, b, c, d].map(v => [v[0] / 10 + 1200, -v[2] / 10]), [ci[k], ci[k + 1], cj[k + 1], cj[k]]);   // (uv 1200 along, out of the map: this face is the wall, js/world-realizem3.js lays the masonry on it alone)
              else if (onBr[i] || onBr[j]) gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]);
              else gv.quadON(a, b, c, d, vn[si][i][k], vn[si][i][k + 1], vn[si][j][k + 1], vn[si][j][k], [(a[0] + c[0]) / 2, Math.min(a[1], b[1], c[1], d[1]) - 5, (a[2] + c[2]) / 2], ci[k], ci[k + 1], cj[k + 1], cj[k], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        const Le = (T.stubs || []).map(S => S.Lend); (T.stubs || []).forEach((S, n) => { S.Lend = stubFins[n][0]; });
        SB.emit(c0, c0 + 60, gr, gs, gl);   // (the side roads whose junctions are in this chunk)
        (T.stubs || []).forEach((S, n) => { S.Lend = Le[n]; if (stubFins[n][1] && S.end !== 2 && S.i0 >= c0 && S.i0 < c0 + 60) stubEnd(S, stubFins[n][0], gv, wuv, stubFins[n][2]); });
        { const m = addM(gr, aMat); if (m && (T.stubs || []).some(S => S.i0 >= c0 && S.i0 < c0 + 60)) m.name = 'chMouth'; } addM(gl, lMat); addM(gs, sMat); { const m = addM(gv, gMat); if (m) m.name = 'chVerge'; }
      }
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(LOD.tier > 1 ? 320 : 160), crg = new Chunks(LOD.tier > 1 ? 480 : 240), fac = new Chunks(LOD.tier > 1 ? 480 : 240, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    // (a place beside the road between the centre line's points: onSide takes the nearest of them, 2 m apart, and plants sown by it stood in straight rows across the verge; o from the centre line)
    const chSide = (s, side, o) => { const f = clamp(s / T.ds, 0, T.N - 1.001), i = Math.floor(f), t = f - i, j = i + 1, q = side * o; return [lerp(T.px[i] + T.nx[i] * q, T.px[j] + T.nx[j] * q, t), lerp(T.pz[i] + T.nz[i] * q, T.pz[j] + T.nz[j] * q, t), i, t]; };
    const shirts = [[0.95, 0.95, 0.95], [0.12, 0.4, 0.26], [0.98, 0.76, 0.12], [0.12, 0.2, 0.5], [0.84, 0.2, 0.16], [0.4, 0.62, 0.86], [0.92, 0.5, 0.2], [0.14, 0.14, 0.16]];
    const CR = crowdCtx({ gH: chGround, near: (x, z) => { const nn = vrNear(x, z); return hillIn(nn) ? 0 : nn.dd; }, excluded, maxSlope: 0.6, water: (x, z) => sea(x, z), shirts }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (as Los Caracoles')
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road (as Los Caracoles')
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro) => crowdPut(CR, x, chGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: shirts[Math.floor(R() * shirts.length)] }, 1);
    const carCols = [[0.92, 0.92, 0.9], [0.76, 0.78, 0.8], [0.88, 0.76, 0.42], [0.86, 0.3, 0.22], [0.36, 0.58, 0.86], [0.9, 0.86, 0.74], [0.6, 0.78, 0.68]];   // (light colours only: the grey, dark red and dark blue ones read as black blocks on the gravel)
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp, ground: chGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    const OSM = def.osm || {}, isWc = (b) => (OSM.wc || []).some(([x, z]) => Math.hypot(b.x - x, b.z - z) < 4),
      isRuin = (b) => (OSM.razvaline || []).some((q) => { let x = 0, z = 0; for (const p of q) { x += p[0] / q.length; z += p[1] / q.length; } return Math.hypot(b.x - x, b.z - z) < 5; });
    /* ---- the houses of Hout Bay: white and cream plastered walls, grey, slate and terracotta roofs ---- */
    let nBld = 0;
    {
      const RB = rng(3021), walls = [[0.96, 0.95, 0.92], [0.94, 0.9, 0.8], [0.9, 0.9, 0.88], [0.92, 0.86, 0.74], [0.97, 0.96, 0.94]], roofs = [[0.36, 0.38, 0.4], [0.62, 0.3, 0.2], [0.24, 0.26, 0.3], [0.52, 0.5, 0.48], [0.66, 0.36, 0.24]], woods = [[0.42, 0.3, 0.2], [0.56, 0.42, 0.28]];
      for (const b of blds) {
        if (isRuin(b)) { CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); continue; }   // (East Fort's ruins: walls without a roof, below)
        const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const y = chGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        if (isWc(b)) {   // a public toilet: a small plain block under a flat roof, a door at each end, dug into the slope; under its floor a stone footing
          const fy = Math.min(chGround(b.x, b.z), lo + 1.6), bx = (y, L, h, W, col, top) => box(g, b.x, y, b.z, L, h, W, b.ang, col, top || null, true);
          bx(lo - 0.3, b.L + 0.3, fy - lo + 0.3, b.W + 0.3, [0.5, 0.48, 0.44]); bx(fy, b.L, 2.5, b.W, [0.72, 0.64, 0.52]); bx(fy + 2.5, b.L + 0.5, 0.18, b.W + 0.5, [0.4, 0.4, 0.4], [0.5, 0.49, 0.46]);
          for (const u of [-0.3, 0.3]) box(g, b.x + c * b.L * u, fy, b.z + s * b.L * u, 0.9, 2.0, b.W + 0.08, b.ang, [0.3, 0.36, 0.3], null, true); }
        else if (b.kind === 3) { const mc = vary([0.8, 0.78, 0.74], RB, 0.1); box(g, b.x, lo - 0.3, b.z, b.L, hi - lo + 2.8, b.W, b.ang, mc, null, true); }
        else { const fl = b.hgt > 6.5 || b.L * b.W > 260 ? 2 : 1;
          vrHouse(g, fac.get(b.x, b.z), b.x, lo, fl === 1 ? Math.max(hi - 2, Math.min(hi, lo + 2.2)) : hi, b.z, b.ang, b.L, b.W, fl, { wall: walls[Math.floor(RB() * walls.length)], wood: woods[Math.floor(RB() * 2)], roof: vary(roofs[Math.floor(RB() * roofs.length)], RB, 0.1) }); }   // (on a slope a low house stands dug in up to 2 m at the back, not on a tall footing)
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++;
      }
    }

    /* ---- START (Hout Bay, by the beach): the gantry with the lights, the timing hut, the road closed behind; the checkpoints; the FINISH at the view
       point: a chequered gantry, the brown sign with the altitude, the green board on to Noordhoek, the road closed farther on ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 6, -1, 3.2), hy = chGround(hx, hz), gh = scen.get(hx, hz);
      box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.94, 0.93, 0.9], [0.4, 0.42, 0.45], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
      { const [bx, bz, bi] = onSide(sStart + 16, -1, 1.6), by = chGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.1, 0.3, 0.55]));
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const [sx, sz, si] = onSide(sFin + 20, 1, 2.2), sy = chGround(sx, sz), gs = scen.get(sx, sz), [v0, v1] = row(6);   // the view point's brown sign, facing the arriving cars
      for (const o of [-3, 3]) box(gs, sx + T.nx[si] * o, sy - 0.2, sz + T.nz[si] * o, 0.14, 2.2, 0.14, T.hd[si], [0.36, 0.26, 0.16]);
      bannerQ(sx, sy + 1.1, sz, -T.tx[si], -T.tz[si], 6.6, 0.82, v0, v1); exclPush(sx, sz, 4);
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
      const nm = (n) => T.names.find(q => q.n.startsWith(n));   // the brown place boards and the green one at the end of the road
      for (const [n, k, o] of [['Hout Bay', 0, 30], ['East Fort', 1, -30], ['Razgledišče · The Sentinel', 3, -40]]) { const q = nm(n); if (!q) continue;
        // (not in a rockfall net: the board stood in the mesh at 2848 m, dark behind it; moved along the road to the nearest place the slope does not rise steeply behind the edge, as the nets' own rule below)
        const steepL = (i) => { const at = (d) => { const f = -(T.bl[i] + d); return chGround(T.px[i] + T.nx[i] * f, T.pz[i] + T.nz[i] * f) - T.hy[i]; }; return at(12) > 6 && at(25) > 16; };
        let oo = o; for (const d of [0, 12, -12, 24, -24, 36, -36, 48, -48, 60]) { const i = T.idx(sStart + q.d + o + d); if (!steepL(i) && !steepL(Math.max(0, i - 3)) && !steepL(Math.min(N - 1, i + 3))) { oo = o + d; break; } }
        const bOff = Math.max(1.4, hillOut(T.idx(sStart + q.d + oo), 0) + 0.5), [bx, bz, bi] = onSide(sStart + q.d + oo, -1, steepL(T.idx(sStart + q.d + oo)) ? Math.min(bOff, 2.2) : bOff); /* (no free place within 60 m: in front of the net, which stands 3 m out or more) */ if (excluded(bx, bz)) continue;   // (on a hill past its soft limit, as the signs)
        const by = chGround(bx, bz), [bv0, bv1, bu0, bu1] = board(k); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, bv0, bv1, bu0, bu1, ban2); exclPush(bx, bz, 2); }
      { const [bx, bz, bi] = onSide(T.len - 60, -1, 1.4), by = chGround(bx, bz), [bv0, bv1, bu0, bu1] = board(2); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, bv0, bv1, bu0, bu1, ban2); exclPush(bx, bz, 2); }
    }

    /* ---- the toll plaza (def.toll; a generic one, no names): a booth on an island beside each edge (outside the barriers), a flat canopy on four
       columns over the road, the boom barriers up, rumble strips across the road before it ---- */
    if (def.toll != null) {
      const s0 = sStart + def.toll, i = T.idx(s0), x = T.px[i], z = T.pz[i], y = T.hy[i], hd = T.hd[i], g = scen.get(x, z), L1 = T.bl[i] + 1.6, L2 = T.br[i] + 1.6;
      const conc = [0.8, 0.79, 0.76], blue = [0.12, 0.3, 0.56], gl = [0.3, 0.42, 0.5];
      for (const [sd, L] of [[-1, L1], [1, L2]]) {
        const bx = x + T.nx[i] * sd * L, bz = z + T.nz[i] * sd * L;
        /* no paved island: the hill's foot stands 0.4 to 2.3 m over the road there (chGround), a flat box came up through it in pointed white patches; the booth, the columns and the
           boom's post stand in the ground, their feet 1.2 m under the road's height */
        box(g, bx, y - 1.2, bz, 3.2, 4.0, 2.0, hd, conc, null, true); box(g, bx, y + 1.0, bz, 3.25, 1.0, 2.05, hd, gl, null, true); box(g, bx, y + 2.8, bz, 3.8, 0.3, 2.6, hd, blue, blue, true);   // the booth
        for (const u of [-6, 6]) { const px = bx + T.tx[i] * u, pz = bz + T.tz[i] * u; box(g, px, y - 1.2, pz, 0.5, 7.1, 0.5, hd, conc); }   // the canopy's columns
        { const px = bx + T.tx[i] * 3 - T.nx[i] * sd * 1.0, pz = bz + T.tz[i] * 3 - T.nz[i] * sd * 1.0; box(g, px, y - 1.2, pz, 0.3, 2.4, 0.3, hd, [0.95, 0.85, 0.15]);   // the boom: up
          for (let k = 0; k < 6; k++) { const qx = px - T.nx[i] * sd * 0.2, qz = pz - T.nz[i] * sd * 0.2; box(g, qx, y + 1.3 + k * 0.6, qz, 0.1, 0.6, 0.1, hd, k % 2 ? [0.9, 0.12, 0.1] : [0.96, 0.96, 0.94]); } }
        exclPush(bx, bz, 10); CR.block(bx, bz, 16, 3, hd);
      }
      const cx = x + T.nx[i] * (L2 - L1) / 2, cz = z + T.nz[i] * (L2 - L1) / 2;
      { const cg = new GB(), W = L1 + L2 + 3, c = Math.cos(hd), sn = Math.sin(hd), steel = [0.6, 0.62, 0.64], at = (u, v) => [cx + c * u - sn * v, cz + sn * u + c * v];
        /* the canopy: the steel beams on the columns stay (opaque, in the scenery); the roof itself (a fascia along each edge, three girders, the lamps under the middle one and
           one thin sheet) is one mesh in its own material, which fades while the followed car is under it (dyn.tunnel). In the scenery's material the fascia got that
           material's screen-door hole in front of the car: a dotted front edge */
        for (const v of [-(L1 + L2) / 2, (L1 + L2) / 2]) { const q = at(0, v); box(g, q[0], y + 5.5, q[1], 12.5, 0.4, 0.3, hd, steel, null, true); }
        for (const v of [-W / 2 + 0.2, W / 2 - 0.2]) { const q = at(0, v); box(cg, q[0], y + 5.9, q[1], 14.2, 0.55, 0.4, hd, blue, blue, true); }
        for (const u of [-7.3, 7.3]) { const q = at(u, 0); box(cg, q[0], y + 5.9, q[1], 0.4, 0.55, W, hd, blue, blue, true); }
        for (const u of [-3.65, 0, 3.65]) { const q = at(u, 0); box(cg, q[0], y + 5.95, q[1], 0.25, 0.42, W - 0.8, hd, steel, null, true); }
        for (let v = -W / 2 + 3; v < W / 2 - 2; v += 4) { const q = at(0, v); box(cg, q[0], y + 5.83, q[1], 1.6, 0.12, 0.5, hd, [1, 0.97, 0.86], null, true); }
        box(cg, cx, y + 6.38, cz, 14.5, 0.1, W - 0.5, hd, [0.74, 0.76, 0.77], [0.86, 0.87, 0.86], true);   // the roof sheet
        const gm = new THREE.MeshLambertMaterial({ vertexColors: true, alphaTest: 0.2 }), m = new THREE.Mesh(cg.geometry(), gm);   // (alphaTest: faded under 0.2 the sheet is gone, not a pale pane over the car)
        m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 3; root.add(m);   // (renderOrder: while it fades it is drawn after the night's light under it)
        out.dyn.tunnel = { mat: gm, s0: s0 - 8, s1: s0 + 8, ranges: [[s0 - 8, s0 + 8]] };
        /* the plaza at night (the only lit place of the real road: no street lamps along the drive): the lamps under the canopy and the booths' windows glow, their light lies on
           the ground as a pool: a lamp's light on the flat, (h2 / (h2 + d2))2, brought to nothing at 21 m along the road and 7 m beyond its edges. The falloff's window is set for the
           eye and then raised to 2.2: these colours are added before the screen's own curve, on which a light of 0.02 still shows, so a window in plain numbers ended in a hard edge.
           Additive, shown only at night (below); the lamps in a mesh of their own: they fade with the roof they hang from */
        const ng = new GB(), nl = new GB(), warm = [1, 0.9, 0.7], h2 = 5.8 * 5.8, eL = T.bl[i], eR = T.br[i];
        const I = (u, o) => { const d = Math.max(0, o - eR, -eL - o), a = Math.pow(sstep(21, 5, Math.abs(u)) * sstep(7, 0, d), 2.2), e = h2 / (h2 + u * u + d * d), k = 0.3 * a * e * e; return [k, 0.85 * k, 0.6 * k]; };
        for (let v = -W / 2 + 3; v < W / 2 - 2; v += 4) { const q = at(0, v); box(nl, q[0], y + 5.8, q[1], 1.64, 0.14, 0.54, hd, warm, null, false); }
        for (const [sd, L] of [[-1, L1], [1, L2]]) box(ng, x + T.nx[i] * sd * L, y + 1.0, z + T.nz[i] * sd * L, 3.29, 1.0, 2.09, hd, [0.42, 0.36, 0.22], null, true);
        { const nU = 42, nO = 30, rows = [], ds = T.ds;   // (laid on what is there: the road, and beyond it the hill's foot, which stands over the road's height; between the road's points, as rows put on the nearest point fell together and the light changed in steps across the road)
          for (let a = 0; a <= nU; a++) { const u = -21 + a, f = i + u / ds, ia = Math.min(N - 2, Math.floor(f)), t = f - ia, row = []; for (let b = 0; b <= nO; b++) { const o = lerp(-eL - 7, eR + 7, b / nO), p = Pt(ia, o, 0.06), p2 = Pt(ia + 1, o, 0.06); for (let k = 0; k < 3; k++) p[k] = lerp(p[k], p2[k], t); if (o < -w || o > w) p[1] = Math.max(p[1], chGround(p[0], p[2]) + 0.08); row.push([p, I(u, o)]); } rows.push(row); }
          for (let a = 0; a < nU; a++) for (let b = 0; b < nO; b++) { const A = rows[a][b], B = rows[a][b + 1], C = rows[a + 1][b + 1], D = rows[a + 1][b]; ng.quadUp(A[0], B[0], C[0], D[0], [A[1], B[1], C[1], D[1]]); } }
        const nm = new THREE.Mesh(ng.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
        nm.name = 'chTollNight'; nm.visible = false; nm.matrixAutoUpdate = false; nm.renderOrder = 1; root.add(nm); out.dyn.tollNight = nm;
        const lm = new THREE.Mesh(nl.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); lm.name = 'chTollLamps'; lm.visible = false; lm.matrixAutoUpdate = false; lm.renderOrder = 4; root.add(lm); out.dyn.tollLamps = lm; }
      const gl2 = new GB(); for (const o of [-40, -34, -28]) for (let k = 0; k < 2; k++) { const s = s0 + o + k * 0.6; gl2.quadUp(Pt(T.idx(s), -w + 0.5, 0.04), Pt(T.idx(s), w - 0.5, 0.04), Pt(T.idx(s + 0.3), w - 0.5, 0.04), Pt(T.idx(s + 0.3), -w + 0.5, 0.04), [W1, W1, W1, W1]); }
      addM(gl2, lMat); out.marks = { toll: [x, z] };
    }

    /* ---- what OpenStreetMap maps beside the road (def.osm): the picnic sites' tables, litter bins, benches and boards, the street cabinets, the wooden
       footbridge beyond the toll plaza, East Fort's ruins, steps and zebra crossings. The game's road is wider than the real one (def.halfWidth), so what
       stands close to it moves straight out past the barrier line (and past the hill the cars can drive onto) ---- */
    const osmAt = [], osmStats = { mize: 0, kosi: 0, klopi: 0, table: 0, omare: 0, zid: 0, brv: 0 }, ruins = [];
    {
      const RO = rng(3047), conc = [0.7, 0.68, 0.63], wood = [0.42, 0.375, 0.32], steel = [0.5, 0.52, 0.52];   // (timber weathered grey by the sea air)
      const onStub = (x, z, r) => { for (const S of T.stubs || []) for (let j = 0; j < S.n; j++) if (Math.hypot(x - S.x[j], z - S.z[j]) < T.stubHw(S, j * S.Lend / Math.max(1, S.n - 1), 0) + S.lim + r) return true; return false; };
      const spot = (x, z, r) => {   // -> [x, z, the road's heading there] or null (on a side road, in the sea, in a building, on another thing)
        const n = vrNear(x, z); let hd = 0;
        if (n.i >= 0) { const i = n.i, sd = n.lat > 0 ? 1 : -1, need = Math.max(0.9, hillOut(i, sd > 0 ? 1 : 0) + 0.5) + r; hd = T.hd[i]; if (n.dd < need) { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + need); x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; } }
        if (sea(x, z) || onStub(x, z, r) || osmAt.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r) || blds.some(b => Math.hypot(b.x - x, b.z - z) < Math.min(b.L, b.W) / 2 + r)) return null;
        osmAt.push([x, z, r]); exclPush(x, z, r + 0.4); CR.avoid(x, z, r + 0.2); return [x, z, hd]; };
      const lohi = (x, z, r) => { let lo = 1e9, hi = -1e9; for (const [u, v] of [[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]]) { const y = chGround(x + u, z + v); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
      const flat = (x, z, r) => {   // the flattest place within 9 m of (x, z) on the same side of the road (the terrain model smooths the small terraces the tables stand on), or null on a slope
        const n0 = vrNear(x, z); let best = null, bs = 1e9;
        for (let q = 0; q <= 6; q++) for (let a = 0; a < (q ? 12 : 1); a++) { const u = x + Math.cos(a * PI / 6) * q * 1.5, v = z + Math.sin(a * PI / 6) * q * 1.5, n = vrNear(u, v); if ((n0.i >= 0 && n.i >= 0 && (n.lat > 0) !== (n0.lat > 0)) || onStub(u, v, r)) continue;
          if (n.i >= 0 && n.dd < Math.max(0.9, hillOut(n.i, n.lat > 0 ? 1 : 0) + 0.5) + r) continue; const [lo, hi] = lohi(u, v, 1), s = hi - lo + q * 0.06; if (hi - lo < 0.9 && s < bs) { bs = s; best = [u, v]; } }
        return best; };
      for (const [x0, z0, cc] of OSM.mize || []) { const f = flat(x0, z0, 1.2), p = f && spot(f[0], f[1], 1.2); if (!p) continue;   // a table and its two benches, on a slab where the ground slopes
        const [x, z, hd] = p, g = scen.get(x, z), [lo, hi] = lohi(x, z, 0.9), c = Math.cos(hd), s = Math.sin(hd), col = vary(cc ? conc : wood, RO, 0.12), top = col.map(v => v * 1.1), leg = cc ? conc : [0.36, 0.27, 0.18];
        box(g, x, lo - 0.2, z, 2.3, hi - lo + 0.26, 2.1, hd, [0.6, 0.57, 0.51], [0.66, 0.63, 0.56], true);
        const y = hi + 0.06; box(g, x, y + 0.68, z, 1.9, 0.09, 0.8, hd, col, top);
        for (const u of [-0.6, 0.6]) box(g, x + c * u, y, z + s * u, 0.16, 0.68, 0.6, hd, leg, null, true);
        for (const v of [-0.75, 0.75]) { box(g, x - s * v, y + 0.4, z + c * v, 1.9, 0.08, 0.32, hd, col, top); for (const u of [-0.6, 0.6]) box(g, x + c * u - s * v, y, z + s * u + c * v, 0.14, 0.4, 0.26, hd, leg, null, true); }
        osmStats.mize++; }
      for (const [x0, z0, cc] of OSM.kosi || []) { const p = spot(x0, z0, 0.4); if (!p) continue; const [x, z] = p, y = chGround(x, z), g = scen.get(x, z);
        cyl(g, x, y - 0.2, z, 0.3, 1.05, 8, cc ? conc : [0.22, 0.32, 0.24], cc ? [0.3, 0.3, 0.28] : [0.14, 0.18, 0.15]); osmStats.kosi++; }
      for (const [x0, z0] of OSM.klopi || []) { const p = spot(x0, z0, 0.9); if (!p) continue; const [x, z, hd] = p, y = lohi(x, z, 0.6)[1], g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd);
        box(g, x, y + 0.42, z, 1.8, 0.07, 0.45, hd, wood, wood.map(v => v * 1.15)); for (const u of [-0.7, 0.7]) box(g, x + c * u, y - 0.5, z + s * u, 0.1, 0.92, 0.4, hd, [0.3, 0.3, 0.32], null, true); osmStats.klopi++; }
      for (const [x0, z0] of OSM.table || []) { const p = spot(x0, z0, 0.8); if (!p) continue; const [x, z, hd] = p, y = chGround(x, z), g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd);   // a board on two posts, no words
        for (const u of [-0.6, 0.6]) box(g, x + c * u, y - 0.3, z + s * u, 0.1, 2.1, 0.1, hd, [0.36, 0.27, 0.18], null, true);
        box(g, x, y + 0.85, z, 1.3, 0.9, 0.07, hd, [0.42, 0.3, 0.2], null); box(g, x, y + 0.95, z, 1.1, 0.7, 0.1, hd, [0.82, 0.79, 0.68], null); osmStats.table++; }
      for (const [x0, z0] of OSM.voda || []) { const p = spot(x0, z0, 0.5); if (!p) continue; const [x, z, hd] = p, g = scen.get(x, z); box(g, x, chGround(x, z) - 0.2, z, 0.5, 1.15, 0.45, hd, conc, steel, true); }
      for (const [x0, z0] of OSM.drevo || []) { const p = spot(x0, z0, 0.6); if (!p) continue; const [x, z] = p, y = chGround(x, z), g = scen.get(x, z);   // the lone tree: low and broad in the wind
        cyl(g, x, y - 0.3, z, 0.2, 2.9, 6, [0.36, 0.28, 0.2], null, 0.13); for (const [u, h, v, r] of [[0, 2.1, 0, 1.9], [0.9, 2.5, 0.5, 1.4], [-0.8, 2.4, -0.6, 1.3]]) { cone(g, x + u, y + h, z + v, r, 1.5, 7, [0.2, 0.3, 0.14], [0.32, 0.42, 0.2]); } }
      for (const [x0, z0, L, W, a] of OSM.omare || []) { const p = spot(x0, z0, Math.max(L, W) / 2); if (!p) continue; const [x, z] = p, y = chGround(x, z), g = scen.get(x, z), c = Math.cos(a), s = Math.sin(a);
        // a street cabinet: grey sheet steel on a concrete plinth, a lid that reaches out over the doors, the gaps between the doors and a vent under the lid. The map gives the footprint, no height
        // and no colour (an approximation: the small ones to the hip, the long one to the shoulder)
        const h = L * W < 0.5 ? 1 : L * W < 2.4 ? 1.25 : 1.55, nd = L < 1 ? 1 : L < 2.2 ? 2 : 3, dark = [0.2, 0.22, 0.22];
        box(g, x, y - 0.4, z, L + 0.14, 0.52, W + 0.14, a, conc, [0.74, 0.72, 0.67], true); box(g, x, y + 0.12, z, L, h, W, a, [0.55, 0.57, 0.55], null, true); box(g, x, y + 0.12 + h, z, L + 0.1, 0.06, W + 0.1, a, [0.46, 0.48, 0.47], [0.62, 0.64, 0.63], true);
        for (let k = 1; k < nd; k++) { const u = (k / nd - 0.5) * L; box(g, x + c * u, y + 0.18, z + s * u, 0.025, h - 0.12, W + 0.016, a, dark, null, true); }
        box(g, x, y + h - 0.08, z, L - 0.16, 0.1, W + 0.016, a, [0.3, 0.32, 0.32], null, true); osmStats.omare++; }
      for (const [x0, z0] of OSM.vetrnik || []) { const p = spot(x0, z0, 0.4); if (!p) continue; const [x, z] = p, y = chGround(x, z), g = scen.get(x, z);   // a windsock: a sleeve of five bands, orange and white, drooping a little (the map has no colours: an approximation)
        cyl(g, x, y - 0.3, z, 0.07, 5.4, 6, [0.82, 0.83, 0.82], null, 0.05); const a = 0.5, q = (k) => [x + Math.cos(a) * (0.1 + k * 0.42), y + 5 - k * k * 0.022, z + Math.sin(a) * (0.1 + k * 0.42), 0.27 - k * 0.028];
        for (let k = 0; k < 5; k++) { const A = q(k), B = q(k + 1), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], col = k % 2 ? [0.93, 0.92, 0.88] : [0.93, 0.42, 0.12], at = (Q, t) => [Q[0] - Math.sin(a) * Math.cos(t) * Q[3], Q[1] + Math.sin(t) * Q[3], Q[2] + Math.cos(a) * Math.cos(t) * Q[3]];
          for (let r = 0; r < 8; r++) { const t = r / 8 * TAU, u = (r + 1) / 8 * TAU; g.quadO(at(A, t), at(A, u), at(B, u), at(B, t), col, mid); if (!k) g.quadO(at(A, t), at(A, u), at(B, u), at(B, t), [0.6, 0.27, 0.08], [2 * at(A, t)[0] - x, at(A, t)[1] * 2 - y - 5, 2 * at(A, t)[2] - z]); } } osmStats.vetrnik = 1; }
      const farOk = (x, z, m) => { const n = vrNear(x, z); return !sea(x, z) && (n.i < 0 || n.dd >= Math.max(m, hillOut(n.i, n.lat > 0 ? 1 : 0) + 0.4)) && !onStub(x, z, 0.4); };
      const strip = (q, step, f) => { for (let k = 0; k + 1 < q.length; k++) { const [ax, az] = q[k], [bx, bz] = q[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step)), a = Math.atan2(bz - az, bx - ax); for (let m = 0; m < n; m++) { const t = (m + 0.5) / n; f(ax + (bx - ax) * t, az + (bz - az) * t, L / n, a); } } };
      if (OSM.ograja) strip(OSM.ograja, 2, (x, z, L, a) => { if (!farOk(x, z, 0.8)) return; const g = scen.get(x, z), y = chGround(x, z), c = Math.cos(a), s = Math.sin(a);   // a fence of posts and three rails
        box(g, x - c * L / 2, y - 0.3, z - s * L / 2, 0.08, 1.8, 0.08, a, steel, null, true); for (const h of [0.4, 0.9, 1.4]) box(g, x, y + h, z, L, 0.05, 0.04, a, steel); });
      (OSM.razvaline || []).forEach((q0, qi, all) => { const round = qi === all.length - 1; let mv = 0, ux = 0, uz = 0;
        for (const [x, z] of q0) { const n = vrNear(x, z); if (n.i < 0) continue; const sd = n.lat > 0 ? 1 : -1, m = Math.max(0.9, hillOut(n.i, sd > 0 ? 1 : 0) + 0.4) + 0.3 - n.dd; if (m > mv) { mv = m; ux = T.nx[n.i] * sd; uz = T.nz[n.i] * sd; } }
        const q = q0.map(([x, z]) => [x + ux * mv, z + uz * mv]);   // (the whole outline out past the barrier line, not a piece of it cut off)
        // the ruins: rough stone walls of uneven height, broken through here and there
        const yTop = Math.max.apply(null, q.map(([x, z]) => chGround(x, z))) + 1.1;   // (one top line for the whole wall, the downhill side stands taller)
        strip(q.concat([q[0]]), 1.3, (x, z, L, a) => { if (!farOk(x, z, 0.9)) return; const yc = chGround(x, z), top = Math.min(yTop, yc + 3) - yc, h = round ? 0.8 : RO() < 0.14 ? Math.max(0.4, top - 1.1) : Math.max(0.9, top - 0.3 + RO() * 0.3), col = vary([0.68, 0.65, 0.59], RO, 0.08), y = lohi(x, z, 0.4);
          if (y[1] - y[0] > 1.6) return;   // (a cut the terrain model has here, no ground for a wall)
          const H = Math.max(h * 0.6 + y[1], h + yc) - y[0] + 0.4; for (let k = round || H < 1.5 ? 3 : 4; k; k--) RO();   // (as many draws as ever, so that what follows stays where it was)
          ruins.push([x, y[0] - 0.4, z, L + 0.05, H, a, col[1]]); exclPush(x, z, 0.9); CR.avoid(x, z, 0.8); osmStats.zid++; }); });
      for (const q of OSM.stopnice || []) strip(q, 0.45, (x, z, L, a) => { if (farOk(x, z, 0.8)) { box(scen.get(x, z), x, chGround(x, z) - 0.5, z, L * 0.9, 0.62, 1.3, a, [0.56, 0.5, 0.42], [0.68, 0.63, 0.54], true); exclPush(x, z, 0.9); } });
      if (OSM.brv) {   // the footbridge: a deck of planks on posts, a handrail on each side
        const pt = []; strip(OSM.brv, 1.5, (x, z) => { const n = vrNear(x, z); if (n.i >= 0) { const i = n.i, sd = n.lat > 0 ? 1 : -1, need = Math.max(0.9, hillOut(i, sd > 0 ? 1 : 0) + 0.5) + 1; if (n.dd < need) { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + need); x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; } } if (!onStub(x, z, 1) && !sea(x, z)) pt.push([x, lohi(x, z, 0.8)[1] + 0.3, z]); });
        for (let r = 0; r < 4; r++) for (let k = 1; k + 1 < pt.length; k++) pt[k][1] = Math.max(pt[k][1], (pt[k - 1][1] + pt[k + 1][1]) / 2);
        for (let k = 0; k + 1 < pt.length; k++) { const [ax, ay, az] = pt[k], [bx, by, bz] = pt[k + 1], L = Math.hypot(bx - ax, bz - az); if (L > 4 || L < 0.2) continue;
          const nx = -(bz - az) / L * 0.8, nz = (bx - ax) / L * 0.8, g = scen.get(ax, az), inn = [(ax + bx) / 2, Math.min(ay, by) - 3, (az + bz) / 2], tint = vary(wood, RO, 0.16);
          g.quadO([ax - nx, ay, az - nz], [bx - nx, by, bz - nz], [bx + nx, by, bz + nz], [ax + nx, ay, az + nz], tint.map(v => v * 1.15), inn);
          for (const e of [-1, 1]) { const A = [ax + nx * e, ay, az + nz * e], B = [bx + nx * e, by, bz + nz * e], mid = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2], up = (p, h) => [p[0], p[1] + h, p[2]];
            g.quadO(up(A, -0.25), up(B, -0.25), B, A, wood, mid); for (const h of [0.5, 0.95]) { g.quadO(up(A, h), up(B, h), up(B, h + 0.09), up(A, h + 0.09), wood, mid); g.quadO(up(A, h), up(B, h), up(B, h + 0.09), up(A, h + 0.09), wood, [ax + nx * e * 3, ay, az + nz * e * 3]); }
            const gy = chGround(A[0], A[2]); box(g, A[0], gy - 0.3, A[2], 0.12, A[1] - gy + 1.35, 0.12, Math.atan2(bz - az, bx - ax), wood, null, true); }
          exclPush(ax, az, 1.5); CR.avoid(ax, az, 1.4); osmAt.push([ax, az, 1]); osmStats.brv++; } }
      { const gz = new GB(); for (const d of OSM.prehodi || []) for (let v = -w + 0.5; v + 0.5 < w; v += 1) { const a = T.idx(sStart + d - 1.4), b = T.idx(sStart + d + 1.4); gz.quadUp(Pt(a, v, 0.04), Pt(a, v + 0.5, 0.04), Pt(b, v + 0.5, 0.04), Pt(b, v, 0.04), [W1, W1, W1, W1]); }   // the zebra crossings
        if ((OSM.prehodi || []).length) addM(gz, lMat); }
    }

    const kz = new Chunks(240, true), kzMat = new THREE.MeshLambertMaterial({ map: API.vrGritTex(), vertexColors: true }); kzMat.name = 'chZid'; kzMat.userData.k3Wall = true;   // (the low walls: a mesh of their own, their masonry in js/world-realizem3.js)
    // coping stones on a wall's top between a and b (its middle line; nr: the horizontal normal, w: half the width): three to a length, each with a height, an overhang and a shade of its own
    const cope = (g, a, b, nr, w, id, col) => {
      const st = [0, 0.18 + 0.27 * rpHash(id, 171), 0.55 + 0.27 * rpHash(id, 172), 1];
      for (let s = 0; s < 3; s++) {
        const h = 0.05 + 0.1 * rpHash(id, 173 + s), o = w + 0.02 + 0.05 * rpHash(id, 176 + s), t = 0.87 + 0.2 * rpHash(id, 179 + s), wm = 0.05 * (rpHash(id, 182 + s) - 0.5), cc = [col[0] * (t + wm), col[1] * t, col[2] * (t - wm)], cu = cc.map(v => v * 1.12), u = (id * 0.37) % 7, p = st[s] + 0.008, q = st[s + 1] - 0.008;
        const P = (f, e, y) => [a[0] + (b[0] - a[0]) * f + nr[0] * e, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f + nr[1] * e], inn = P((p + q) / 2, 0, 0), U = v => [[u + p * 0.2, v], [u + q * 0.2, v], [u + q * 0.2, v + 0.012], [u + p * 0.2, v + 0.012]];
        const A = P(p, o, -0.03), B = P(q, o, -0.03), C = P(q, o - 0.03, h), D = P(p, o - 0.03, h), A2 = P(p, -o, -0.03), B2 = P(q, -o, -0.03), C2 = P(q, 0.03 - o, h * 0.9), D2 = P(p, 0.03 - o, h * 0.9);
        g.quadO(A, B, C, D, cc, inn, U(0.02)); g.quadO(A2, B2, C2, D2, cc, inn, U(0.06)); g.quadO(D, C, C2, D2, cu, inn, U(0.1)); g.quadO(A, A2, D2, D, cc, inn, U(0.14)); g.quadO(B, B2, C2, C, cc, inn, U(0.18));
      }
    };
    // a free-standing length of masonry along the points pt ([x, z]): the foot in the ground, the top h over it and eased along the wall
    const masonry = (pt, h, w, id) => {
      const n = pt.length, L = [0], g0 = pt.map(q => chGround(q[0], q[1])), nr = pt.map((q, k) => { const a = pt[Math.max(0, k - 1)], b = pt[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });
      for (let k = 1; k < n; k++) L[k] = L[k - 1] + Math.hypot(pt[k][0] - pt[k - 1][0], pt[k][1] - pt[k - 1][1]);
      const tp = g0.map((y, k) => (y + g0[Math.max(0, k - 1)] + g0[Math.min(n - 1, k + 1)]) / 3 + h + 0.07 * (rpHash(id * 100 + k, 170) - 0.5));
      const V = (k, e, y) => [pt[k][0] + nr[k][0] * e, y, pt[k][1] + nr[k][1] * e], uv = (k, y) => [L[k] / 10, (y - g0[0]) / 10];
      for (let k = 0; k < n - 1; k++) {
        const g = kz.get(pt[k][0], pt[k][1]), t = 0.9 + 0.18 * rpHash(id * 100 + k, 169), col = [0.535 * t, 0.5 * t, 0.44 * t], inn = V(k, 0, g0[k] + 0.3);
        for (const e of [w, -w]) { const y0 = g0[k] - 0.5, y1 = g0[k + 1] - 0.5; g.quadO(V(k, e, y0), V(k + 1, e, y1), V(k + 1, e, tp[k + 1]), V(k, e, tp[k]), col, inn, [uv(k, y0), uv(k + 1, y1), uv(k + 1, tp[k + 1]), uv(k, tp[k])]); }
        g.quadO(V(k, w, tp[k]), V(k + 1, w, tp[k + 1]), V(k + 1, -w, tp[k + 1]), V(k, -w, tp[k]), col.map(v => v * 1.05), V(k, 0, g0[k] - 1), [[L[k] / 10, 0.31], [L[k + 1] / 10, 0.31], [L[k + 1] / 10, 0.365], [L[k] / 10, 0.365]]);
        if (LOD.tier > 1) cope(g, V(k, 0, tp[k]), V(k + 1, 0, tp[k + 1]), nr[k], w, id * 100 + k, col);
        if (!k) g.quadO(V(0, w, g0[0] - 0.5), V(0, -w, g0[0] - 0.5), V(0, -w, tp[0]), V(0, w, tp[0]), col, V(1, 0, g0[0] + 0.3), [[0, 0], [w / 5, 0], [w / 5, 0.1], [0, 0.1]]);
        if (k === n - 2) g.quadO(V(k + 1, w, g0[k + 1] - 0.5), V(k + 1, -w, g0[k + 1] - 0.5), V(k + 1, -w, tp[k + 1]), V(k + 1, w, tp[k + 1]), col, inn, [[0, 0], [w / 5, 0], [w / 5, 0.1], [0, 0.1]]);
      }
    };
    // the fort's ruins (def.osm.razvaline): the walls' masonry again, 0.6 m thick, the top broken off unevenly (the outlines are mapped, their height and masonry a guess)
    ruins.forEach(([x, y, z, len, H, a, sh], q) => {
      const g = kz.get(x, z), c = Math.cos(a), s = Math.sin(a), n = LOD.tier > 1 ? 4 : 2, t = sh * (1.25 + 0.3 * rpHash(q, 151)), col = [0.6 * t, 0.545 * t, 0.455 * t], cu = col.map(v => v * 1.06), tp = [];
      for (let k = 0; k <= n; k++) tp.push(H * (0.76 + 0.24 * rpHash(q * 8 + k, 152)));
      const V = (k, e, h) => { const f = (k / n - 0.5) * len; return [x + c * f - s * e, y + h, z + s * f + c * e]; }, uv = (k, h) => [(q + k / n) * 0.13, h / 10], mid = V(n / 2, 0, 0.4);
      for (let k = 0; k < n; k++) {
        for (const e of [0.3, -0.3]) g.quadO(V(k, e, 0), V(k + 1, e, 0), V(k + 1, e, tp[k + 1]), V(k, e, tp[k]), col, mid, [uv(k, 0), uv(k + 1, 0), uv(k + 1, tp[k + 1]), uv(k, tp[k])]);
        g.quadO(V(k, 0.3, tp[k]), V(k + 1, 0.3, tp[k + 1]), V(k + 1, -0.3, tp[k + 1]), V(k, -0.3, tp[k]), cu, V(k + 0.5, 0, -1), [uv(k, 3.1), uv(k + 1, 3.1), uv(k + 1, 3.7), uv(k, 3.7)]);
      }
      for (const k of [0, n]) g.quadO(V(k, 0.3, 0), V(k, -0.3, 0), V(k, -0.3, tp[k]), V(k, 0.3, tp[k]), col, mid, [[0, 0], [0.06, 0], [0.06, tp[k] / 10], [0, tp[k] / 10]]);
    });
    /* ---- the view points' lay-bys: a gravel plot beside the road behind a low stone wall, parked cars, people looking out (the benches and tables: def.osm) ---- */
    {
      const RV = rng(3031);
      for (const v of views) {
        const hh = T.hd[v.i], c = Math.cos(hh), sn = Math.sin(hh), nx = T.nx[v.i] * v.sd, nz = T.nz[v.i] * v.sd;
        for (let k = 0; k < 3; k++) { const a = (k - 1) * 5.2, px = v.x + c * a - nx * 1.5, pz = v.z + sn * a - nz * 1.5; if (vrNear(px, pz).dd < 1.2 || RV() < 0.3 || osmAt.some(([x, z]) => Math.hypot(px - x, pz - z) < 3.6)) continue;
          parkOn(caCar, chGround, 4.4, scen.get(px, pz), px, chGround(px, pz), pz, hh + PI / 2, carCols[Math.floor(RV() * carCols.length)]); }
        for (let u = -v.r; u < v.r; u += 2) vary([0.5, 0.45, 0.38], RV, 0.1);   // (the old plain wall's draws: the people stay where they stood)
        { const pt = []; for (let u = -v.r - 1; u <= v.r + 1.01; u += 1.8) { const e = Math.max(0, Math.abs(u) - v.r * 0.62), o = v.r - 0.6 - e * e * 0.11, px = v.x + c * u + nx * o, pz = v.z + sn * u + nz * o; if (vrNear(px, pz).dd > 0.6) pt.push([px, pz]); else if (pt.length > 1 && u > 0) break; else pt.length = 0; }
          if (pt.length > 2) masonry(pt, 0.72, 0.24, 7 + views.indexOf(v)); }   // the wall at the drop: masonry, bent in towards the road at both ends
        for (let k = 0; k < 4; k++) { const u = (RV() - 0.5) * v.r * 1.4, px = v.x + c * u + nx * (v.r - 1.6), pz = v.z + sn * u + nz * (v.r - 1.6); if (vrNear(px, pz).dd < 1) continue; person(px, pz, Math.atan2(nz, nx) - PI / 2); }
      }
    }

    /* ---- low stone walls on the sea side and wherever the ground falls away (a W-beam rail on the bridge's approach), black-and-white chevrons on the
       outside of the sharp bends; a marker post every ~50 m where there is neither (knockable where it fits: caProps) ---- */
    /* ---- the side roads' cones across their mouths, the rails and gates at their ends, the streets' names (stubProps) ---- */
    out.stubStats = stubProps({ scen, out, root, gH: chGround, loc: { closed: 'ROAD CLOSED', gate: 'CLOSED' }, posts: 'none' });
    const steelAt = (i, side) => ((def.osm && def.osm.odbojna) || []).some(([a, b, sd]) => sd === side && i >= T.idx(sStart + a) && i < T.idx(sStart + b));
    let nRail = 0, nWall = 0, nNet = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 6); k <= Math.min(N - 1, c.i1 + 6); k++) need[sd][k] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19]) { const o = side * (bar + d); if (chGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.2 : 2.2 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 20), vAt = new Uint8Array(N); for (const v of views) for (let k = v.i - 6; k <= v.i + 6; k++) if (k >= 0 && k < N) vAt[k] = v.sd > 0 ? 2 : 1;
      const stone = [[0.49, 0.455, 0.405], [0.445, 0.42, 0.38], [0.51, 0.48, 0.43], [0.475, 0.46, 0.43]];
      const stoneAt = (i, sd) => { const u = rpHash(i, 187 + sd) * 3.999, a = stone[u | 0], b = stone[(u + 1 | 0) % 4], f = u % 1, k = 0.95 + 0.1 * rpHash(i, 71 + sd); return a.map((v, c) => lerp(v, b[c], f) * k); };   // (the wall's shade at sample i, running from one sample into the next: picked anew for every other length the wall was a row of equal light and orange blocks)
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || onBr[i] || vAt[i] === (side > 0 ? 2 : 1)) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        if (side > 0) for (let i = 0; i < N; i++) if (!onBr[i] && vAt[i] !== 2) nd[i] = 1;   // (the edge towards the sea: the low wall all along, from the road's one end to the other, the user's decision of 31. 12. 2026; open only where the car may drive up a slope, across the side roads and at the lay-bys, which have a wall of their own at their outer edge)
        if (T.hill) for (let i = 0; i < N; i++) if (T.hill.on[side > 0 ? 1 : 0][i]) nd[i] = 0;   // (none on a hill: Track.hill)
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 5) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        stubRails(nd, side);   // (open across the side roads' mouths)
        nWall += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        const foot = (i, y, e) => { const p = Q(i, y, e); return Q(i, Math.max(-6, Math.min(y, chGround(p[0], p[2]) - T.hy[i] - 0.15)), e); };   // (a wall's or a post's foot: down into the ground where it falls away under the barrier line)
        // (the low wall's top: 0.75 m over the road, or half a metre over the ground it stands on where that swells above the road, eased along the wall: it dived under
        // the bumps and came up again in pieces with pointed ends. Only what is drawn: the barrier the cars meet is Track's own)
        const wT = new Float32Array(N).fill(0.75);
        { const g0 = new Float32Array(N); for (let i = 0; i < N; i++) if (nd[i]) { let m = -9; for (const e of [-0.05, 0.22, 0.5]) { const p = Q(i, 0, e); m = Math.max(m, chGround(p[0], p[2]) - T.hy[i]); } g0[i] = Math.min(2.2, Math.max(0.75, m + 0.55)); }
          for (let i = 0; i < N; i++) if (nd[i]) { let m = 0, a = 0, c = 0; for (let k = Math.max(0, i - 2); k <= Math.min(N - 1, i + 2); k++) if (nd[k]) { let q = 0; for (let l = Math.max(0, k - 2); l <= Math.min(N - 1, k + 2); l++) if (nd[l]) q = Math.max(q, g0[l]); a += q; c++; } wT[i] = c ? a / c : 0.75; }
          for (let i = 0; i < N; i++) if (nd[i]) wT[i] += 0.09 * (rpHash(i, 160 + side) - 0.5); }   // (no two lengths laid to the same height)
        for (let i = 0; i < N - 1; i++) {
          const g = scen.get(T.px[i], T.pz[i]);
          if (onBr[i] && onBr[i + 1]) {   // the bridge: a parapet of the walls' masonry under a concrete coping slab (assumed: the sources say of the new walling only that it was built of stone to match)
            const kb = 0.88 + 0.2 * rpHash(i, 83 + side), lo = [0.44 * kb, 0.415 * kb, 0.365 * kb], hi = [0.575 * kb, 0.545 * kb, 0.485 * kb], tp = [0.6 * kb, 0.595 * kb, 0.57 * kb], ts = tp.map(v => v * 0.82), bg = kz.get(T.px[i], T.pz[i]), u0 = i * T.ds / 10, u1 = (i + 1) * T.ds / 10;
            const F = (y0, y1, e, c0, c1, v0) => bg.quadO(Q(i, y0, e), Q(i + 1, y0, e), Q(i + 1, y1, e), Q(i, y1, e), c1, Q(i, (y0 + y1) / 2, 0.18), [[u0, v0], [u1, v0], [u1, v0 + (y1 - y0) / 10], [u0, v0 + (y1 - y0) / 10]], [c0, c0, c1, c1]);
            F(-0.1, 0.84, -0.05, lo, hi, 0); F(-0.1, 0.84, 0.4, lo, hi, 0); F(0.84, 0.97, -0.11, ts, tp, 0.31); F(0.84, 0.97, 0.46, ts, tp, 0.31);
            bg.quadO(Q(i, 0.97, -0.11), Q(i + 1, 0.97, -0.11), Q(i + 1, 0.98, 0.46), Q(i, 0.98, 0.46), tp, Q(i, 0.4, 0.18), [[u0, 0.31], [u1, 0.31], [u1, 0.365], [u0, 0.365]]); nRail++;
          } else if (nd[i] && nd[i + 1] && steelAt(i, side)) {   // the steel crash barrier OpenStreetMap maps (def.osm.odbojna): a W-beam as high as the wall, a front, a back and a top face, a post every 4 m
            const a = Q(i, 0.42), b = Q(i + 1, 0.42), c = Q(i + 1, 0.75), d = Q(i, 0.75), a2 = Q(i, 0.42, 0.09), b2 = Q(i + 1, 0.42, 0.09), c2 = Q(i + 1, 0.75, 0.09), d2 = Q(i, 0.75, 0.09), inn = Q(i, 0.6, 0.045);
            g.quadO(a, b, c, d, [0.72, 0.74, 0.76], inn); g.quadO(a2, b2, c2, d2, [0.6, 0.62, 0.64], inn); g.quadO(d, c, c2, d2, [0.74, 0.76, 0.78], inn);
            if (i % 2 === 0) { const p = foot(i, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.13, T.hy[i] + 0.73 - p[1], 0.13, T.hd[i], [0.5, 0.52, 0.54], null, true); }
          } else if (nd[i] && nd[i + 1]) {   // a low wall of rough sandstone blocks with a flat coping
            const col = stoneAt(i, side), cj = stoneAt(i + 1, side), up = (c, k) => c.map(v => v * k), FC = [up(col, 1.04), up(cj, 1.04), up(cj, 1.2), up(col, 1.2)], top = col.map(v => v * 1.05);   // (its foot darker: damp, dust and splashes from the road; the face to the road a fifth lighter than the stone: it is mostly in the shade, where it went nearly black)
            const a = foot(i, -0.15, -0.05), b = foot(i + 1, -0.15, -0.05), c = Q(i + 1, wT[i + 1], -0.05), d = Q(i, wT[i], -0.05), a2 = foot(i, -0.6, 0.5), b2 = foot(i + 1, -0.6, 0.5), c2 = Q(i + 1, wT[i + 1], 0.5), d2 = Q(i, wT[i], 0.5), inn = Q(i, 0.3, 0.22);
            const kg = kz.get(T.px[i], T.pz[i]), u0 = i * T.ds / 10, u1 = (i + 1) * T.ds / 10, uy = (p, u) => [u, (p[1] - T.hy[i]) / 10], fc = (p, q, r, t, cc, w0, w1, o, c4) => kg.quadO(p, q, r, t, cc, o, [uy(p, w0), uy(q, w1), uy(r, w1), uy(t, w0)], c4), es = side * 0.055;
            fc(a, b, c, d, col, u0, u1, inn, FC); fc(a2, b2, c2, d2, col.map(v => v * 0.85), u0 + 0.13, u1 + 0.13, inn); kg.quadO(d, c, c2, d2, top, Q(i, -2, 0.22), [[u0 + 0.07, 0.31], [u1 + 0.07, 0.31], [u1 + 0.07, 0.365], [u0 + 0.07, 0.365]]);
            if (LOD.tier > 1) cope(kg, Q(i, wT[i], 0.225), Q(i + 1, wT[i + 1], 0.225), [T.nx[i], T.nz[i]], 0.275, i * 2 + (side > 0 ? 1 : 0), col);
            if (!(i && nd[i - 1]) || steelAt(i - 1, side)) fc(a, a2, d2, d, col.map(v => v * 0.95), u0, u0 + es, Q(i + 1, 0.3, 0.22)); if (i + 2 >= N || !nd[i + 2] || steelAt(i + 1, side)) fc(b, b2, c2, c, col.map(v => v * 0.95), u1, u1 + es, inn);   // (closed square at both ends)
          } else if (!nd[i] && !onBr[i] && !vAt[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !SB.mouthV[side > 0 ? 1 : 0][i]) mkPosts.push([i, side]);
        }
      }
      kz.addTo(root, kzMat, true, true);
      out.barKind = (i, side) => (onBr[i] || need[side > 0 ? 1 : 0][i] ? (!onBr[i] && steelAt(i, side) ? 0 : 1) : -1);   // (Render: what stands on the barrier line at sample i: 1 the bridge's parapet and the low sandstone wall, 0 the steel crash barrier, -1 nothing)
      const kp = caProps(out, mkPosts, (i, side) => vp0[side > 0 ? 1 : 0][i]).spots;
      for (const sp of mkPosts) { if (kp.has(sp) || hillOut(sp[0], sp[1] > 0 ? 1 : 0)) continue;   // (the knockable ones on the verge; the fixed ones past the barrier line, none on a hill: the cars drive there)
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.1, 0.1, 0.1], null, true);
      }
      const lift = (x, z, i, r) => { const y = chGround(x, z); let t = y; for (const u of [-r, -r / 2, r / 2, r]) t = Math.max(t, chGround(x + T.nx[i] * u, z + T.nz[i] * u)); return Math.min(1.5, t - y); };   // how far the ground across the board's width stands above its post's foot (on a slope: the board clear of it)
      const sign = (s, side, cell, face) => { const [px, pz, ii] = onSide(s, side, Math.max(0.9, hillOut(T.idx(s), side > 0 ? 1 : 0) + 0.5)); if (excluded(px, pz)) return; const py = chGround(px, pz), up = lift(px, pz, ii, 0.45), u0 = cell / 8;   // a sign on a post beside the road (atlas row 0), facing the cars coming (face 1: up the road)
        box(scen.get(px, pz), px, py - 0.2, pz, 0.08, 2.2 + up, 0.08, T.hd[ii], [0.6, 0.61, 0.63]); bannerQ(px, py + 1.3 + up, pz, -T.tx[ii] * face, -T.tz[ii] * face, 0.8, 0.8, 7 / 8, 1, u0, u0 + 1 / 8, ban2); exclPush(px, pz, 1.2); CR.avoid(px, pz, 0.6); };
      for (const [d, sd, v, face] of (def.osm && def.osm.omejitve) || []) sign(sStart + d, sd, v === 20 ? 5 : 3, face);   // the speed limits, where OSM has them
      for (const v of views) sign(v.i * T.ds - 70, -1, 4, 1);   // a view point ahead
      for (const c of T.corners) { if (c.sev < 3) continue;   // chevrons on the outside of the sharp bends, facing the cars coming in (both ways)
        const out_ = -c.dir, sm = (c.i0 + c.i1) / 2 * T.ds;
        for (const o of [-12, 0, 12]) { const [cx, cz, ci] = onSide(sm + o, out_, Math.max(0.7, hillOut(T.idx(sm + o), out_ > 0 ? 1 : 0) + 0.5)); if (excluded(cx, cz)) continue;
          const cy = chGround(cx, cz), up = lift(cx, cz, ci, 0.4), g = scen.get(cx, cz), cell = c.dir > 0 ? 0 : 1, u0 = cell / 8;
          box(g, cx, cy - 0.2, cz, 0.08, 1.5 + up, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
          bannerQ(cx, cy + 0.75 + up, cz, -T.tx[ci], -T.tz[ci], 0.7, 0.7, 7 / 8, 1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); } }
    }

    const fallen = [];   // (where stones lie fallen on the shoulder under the nets: [s, side])
    const NET_STEEP = 2.48;
    /* ---- the rockfall nets: on the mountain side where the slope above the road is steep, a row of steel posts (4.5 m, leaning out over the road a
       little) 2-5 m behind the barrier line with a wire mesh between them, the anchor ropes up the slope; the rockfall warning sign before each
       run ---- */
    {
      const nMat = new THREE.MeshLambertMaterial({ map: chRings(), vertexColors: true, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, depthWrite: false }), ng = new GB(true), steel = [0.56, 0.48, 0.4], nc = [0.8, 0.78, 0.75];
      const want = [new Uint8Array(N), new Uint8Array(N)], steep = [new Float32Array(N), new Float32Array(N)];
      const rope = (a, b, ins) => scen.get(a[0], a[2]).quadO([a[0], a[1] - 0.025, a[2]], [b[0], b[1] - 0.025, b[2]], [b[0], b[1] + 0.025, b[2]], [a[0], a[1] + 0.025, a[2]], steel, ins);   // (a 5 cm ribbon, its face away from ins)
      const hiN = LOD.tier > 1;
      // a post: a rolled steel beam (two flanges and the web between them) from its concrete footing up to the net's top, leaning out over the slope's foot
      const post = (k, side, a, b) => { const g = scen.get(a[0], a[2]); if (!hiN) { box(g, a[0] - T.nx[k] * side * 0.3, a[1], a[2] - T.nz[k] * side * 0.3, 0.16, 4.7, 0.16, T.hd[k], steel); return; }
        const at = (p, u, v, y) => [p[0] + T.tx[k] * u + T.nx[k] * v, p[1] + (y || 0), p[2] + T.tz[k] * u + T.nz[k] * v], rust = [0.5, 0.41, 0.33];
        const pale = [0.6, 0.52, 0.44]; for (const [U, v0, v1, e] of [[0.1, -0.1, -0.08, 4], [0.1, 0.08, 0.1, 4], [0.009, -0.08, 0.08, 0]]) { const q = [[-U, v0], [U, v0], [U, v1], [-U, v1]], m = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], 0, (v0 + v1) / 2);
          for (let r = e ? 0 : 1; r < 4; r += e ? 1 : 2) { const A = q[r], B = q[(r + 1) % 4]; g.quadO(at(a, ...A), at(a, ...B), at(b, ...B, 0.16), at(b, ...A, 0.16), pale, m, null, [rust, rust, pale, pale]); } }
        box(g, a[0], a[1] - 0.3, a[2], 0.62, 0.62, 0.5, T.hd[k], [0.6, 0.585, 0.55]); };
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i], at = (d) => { const o = side * (bar + d); return chGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
        const h12 = at(12), h25 = at(25); if (h12 > 6 && h25 > 16) want[side > 0 ? 1 : 0][i] = 1; steep[side > 0 ? 1 : 0][i] = h12 / 12 + h25 / 25; }   // (the slope rising steeply right behind the road)
      // (drawn only over the steepest parts of those runs: the real road has ~1.6 km of nets, in sections, not one along the whole mountain side; the runs themselves stay whole
      // in hillProbe, as the cars' soft limit on the hills was measured from them)
      const drawn = [0, 1].map(si => { const A = steep[si], S = new Float32Array(N), a = new Uint8Array(N), H = 12; for (let i = 0; i < N; i++) { let m = 0, c = 0; for (let k = Math.max(0, i - H); k <= Math.min(N - 1, i + H); k++) { m += A[k]; c++; } S[i] = m / c; if (S[i] > NET_STEEP) a[i] = 1; }
        for (let i = 0, p = -1; i < N; i++) if (a[i]) { if (p >= 0 && i - p > 1 && (i - p) * T.ds < 40) a.fill(1, p, i); p = i; }
        for (let i = 0; i < N;) { if (!a[i]) { i++; continue; } let j = i; while (j < N && a[j]) j++; if ((j - i) * T.ds < 60) a.fill(0, i, j); i = j; }   // (no section under 60 m)
        return a; });
      for (const side of [-1, 1]) {
        const nd = want[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl, i0 = T.idx(sStart + 120), i1 = T.idx(sFin - 40);
        for (let i = 0; i < N; i++) if (i < i0 || i > i1 || onBr[i] || SB.mouthV[side > 0 ? 1 : 0][i] || (T.gap && (T.gap[side > 0 ? 1 : 0][Math.max(0, i - 3)] || T.gap[side > 0 ? 1 : 0][Math.min(N - 1, i + 3)]))) nd[i] = 0;   // (none across a side road)
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++;
          if ((j - i) * T.ds >= 40) {
            const off = 3 + 1.5 * rpHash(i, 81); out.hillProbe.nets.push([side, i, j, off]);   // (the cars' soft limit on a hill stops short of it: tools/chapman-hribi.mjs)
            const Qn = (k, y) => { const o = side * (bar[k] + off); const x = T.px[k] + T.nx[k] * o, z = T.pz[k] + T.nz[k] * o; return [x, chGround(x, z) + y, z]; };
            const dr = drawn[side > 0 ? 1 : 0];
            for (let i2 = i; i2 < j;) { if (!dr[i2]) { i2++; continue; } let j2 = i2; while (j2 < j && dr[j2]) j2++; const i = i2; { const j = j2;
            // (its top edge straight from post to post along the rope, as the real mesh hangs on it, its foot on the ground: with every sample 4.3 m over the bumps the edge ran in teeth)
            const nHd = (k) => { const p = Qn(k, 4.3); p[0] -= T.nx[k] * side * 0.6; p[2] -= T.nz[k] * side * 0.6; return p; }, nTop = (k) => { const p = i + ((k - i) >> 2) * 4, n = Math.min(j - 1, p + 4); if (k === p) return nHd(k); const A = nHd(p), B = nHd(n), u = (k - p) / (n - p), P = [0, 1, 2].map(q => lerp(A[q], B[q], u)); P[1] -= (0.2 + 0.25 * rpHash(p, 191)) * 4 * u * (1 - u); return P; };   // (the rope sags between two posts)
            // the mesh hangs loose on its rope: a belly towards the road between two posts, the foot dragged out a little under the weight of what has fallen into it
            const V = hiN ? [0, 0.22, 0.5, 1] : [0, 1], net = (k, v) => { const p = i + ((k - i) >> 2) * 4, n = Math.min(j - 1, p + 4), u = n > p ? (k - p) / (n - p) : 0, a = Qn(k, 0.1), d = nTop(k); a[1] = Math.min(a[1], d[1] - 0.4); const b = hiN ? 4 * u * (1 - u) * (0.6 + 0.8 * rpHash(p, 192)) * (0.36 * Math.sin(Math.PI * Math.pow(v, 0.7)) + 0.22 * (1 - v) * (1 - v)) : 0; return [lerp(a[0], d[0], v) - T.nx[k] * side * b, lerp(a[1], d[1], v), lerp(a[2], d[2], v) - T.nz[k] * side * b]; };
            const vv = (k, v) => 6 - Math.max(0.57, 6 * (nTop(k)[1] - Qn(k, 0.1)[1]) / 4.2) * (1 - v);
            for (let k = i; k < j - 1; k++) { nNet++; for (let r = 0; r < V.length - 1; r++) { const v0 = V[r], v1 = V[r + 1], c0 = nc.map(x => x * (0.86 + 0.14 * v0)), c1 = nc.map(x => x * (0.86 + 0.14 * v1)), x0 = (k - i) * T.ds / 0.7, x1 = (k + 1 - i) * T.ds / 0.7;   // (rust and dust towards the foot)
              ng.quadUp(net(k, v0), net(k + 1, v0), net(k + 1, v1), net(k, v1), [c0, c0, c1, c1], [[x0, vv(k, v0)], [x1, vv(k + 1, v0)], [x1, vv(k + 1, v1)], [x0, vv(k, v1)]]); } }
            if ((j - 1 - i) % 4) { const k = j - 1, a = Qn(k, -0.2); post(k, side, a, nHd(k)); }   // (a post at the section's very end too)
            for (let k = i; k < j; k += 3) fallen.push([k * T.ds + (rpHash(k, 7) - 0.5) * 4, side]);   // (stones come down through the nets: on the shoulder below)
            for (let k = i; k < j; k += 4) { const a = Qn(k, -0.2); post(k, side, a, nHd(k));
              const up = Qn(k, 0); exclPush(up[0], up[2], 1.4);
              // the steel ropes: along the net's top and foot to the next post, from the post's head back to an anchor in the slope
              const hd = (q, y) => { const p = Qn(q, y); p[0] -= T.nx[q] * side * 0.6 * (y / 4.3); p[2] -= T.nz[q] * side * 0.6 * (y / 4.3); return p; }, n = Math.min(j - 1, k + 4), o = side * (bar[k] + off + 4.5), ax = T.px[k] + T.nx[k] * o, az = T.pz[k] + T.nz[k] * o;
              if (n > k) { rope(hd(k, 0.14), hd(n, 0.14), [ax, a[1] + 0.14, az]); for (let q = k; q < n; q += hiN ? 1 : 4) rope(nTop(q), nTop(Math.min(n, q + (hiN ? 1 : 4))), [ax, a[1] + 4.3, az]); }
              rope(hd(k, 4.4), [ax, chGround(ax, az) - 0.1, az], [ax + T.tx[k] * 5, a[1] + 2, az + T.tz[k] * 5]); }
            } i2 = j2; }
            const [wx, wz, wi] = onSide(i * T.ds - 30, -side, Math.max(0.9, hillOut(T.idx(i * T.ds - 30), -side > 0 ? 1 : 0) + 0.5)); if (!excluded(wx, wz)) { const wy = chGround(wx, wz); box(scen.get(wx, wz), wx, wy - 0.2, wz, 0.08, 2.2, 0.08, T.hd[wi], [0.6, 0.61, 0.63]); bannerQ(wx, wy + 1.3, wz, -T.tx[wi], -T.tz[wi], 0.9, 0.8, 7 / 8, 1, 2 / 8, 3 / 8, ban2); exclPush(wx, wz, 1.2); }
          }
          i = j; }
      }
      if (!ng.empty) { const m = new THREE.Mesh(ng.geometry(), nMat); m.matrixAutoUpdate = false; root.add(m); }
    }

    /* ---- spectators (the race): the start and the finish, the checkpoints, the view points, a few groups on the lay-bys ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.25, flag: 0.1, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 60, sStart + 60, sd, { rows: 3, dens: 0.6, label: 'CH start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.6, label: 'CH finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 24, s0 + 20, side, { rows: 2, dens: 0.5, label: 'CH cp' }); });
      for (const q of T.names) if (/^Razgled/.test(q.n)) run(sStart + q.d - 40, sStart + q.d + 40, 1, { rows: 2, dens: 0.4, clump: 0.8, label: 'CH lookout' });
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the rock walls beside the road. On the terrain's 5 m grid a cut face is a smooth slope of 60 degrees; here the face itself stands before it: beds between level
       partings (the rows of the baked sandstone, js/world-realizem3.js), blocks between upright joints, ledges with soil on them, notches, a broken edge, a bed that leans out
       over the one below; in the granite irregular blocks with sloping tops. After the sources: which rock and at what height (docs/proge/chapman.md); a guess: the single
       block and ledge. Only drawn: the ground of the cars, the hills beside the road and the cameras stay as they were, and it stands behind the farthest place a car gets to.
       SK.y(nn): the height of the ledge at a place on the wall (vrNear), null beside it ---- */
    /* glades below the road, where baboons and dassies sit in the open and where the picnic table and the signpost stand (metres after the start, metres beyond the barrier): the animals'
       own module (js/world-zivali.js) puts nothing where something stands over the ground, and in a closed carpet it found room for hardly half of them */
    const GR = 11, GL = [[1312, 19], [1580, 12], [1638, 19], [1728, 15], [2110, 15], [2402, 18], [4074, 17], [4118, 16]].map(([m, b]) => { const i = T.idx(T.startS + m), o = T.br[i] + b; return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; });
    const glade = (x, z) => { let d = 1e9; for (const g of GL) d = Math.min(d, Math.hypot(x - g[0], z - g[1])); return sstep(GR, GR + 3, d); };
    const SK = { C: [[], []], of: [new Int32Array(N).fill(-1), new Int32Array(N).fill(-1)], len: 0, idx: 0 };
    {
      const hi = LOD.tier > 1, DU = hi ? 1.3 : 2.3, HM = hi ? 17 : 13, QS = 0.6, QN = 42, BED = [0, 2.14, 3.92, 6.54, 7.2, 8.95, 10.64, 12.07, 14.24], RK = rng(3081), CH = 96;
      const hs = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
      const md = (R) => ((R % 9) + 9) % 9, bed = (R) => BED[md(R)] + 16 * Math.floor(R / 9);
      const nz = (a, b, s) => { const i = Math.floor(a), j = Math.floor(b), u = sstep(0, 1, a - i), v = sstep(0, 1, b - j); return lerp(lerp(hs(i, j, s), hs(i + 1, j, s), u), lerp(hs(i, j + 1, s), hs(i + 1, j + 1, s), u), v); };
      // the height of parting R at a column: in the sandstone the picture's own wave, in the granite sloping and uneven
      const Y = (c, R) => { const b = bed(R), k = sstep(c.line - 3, c.line + 1, b); return b - 0.5 * Math.sin(c.u * 0.045) * k + (1 - k) * (0.5 * Math.sin(c.u * 0.31 + R * 0.5) + 0.26 * Math.sin(c.u * 0.83 + R * 0.6)); };
      SK.Y = Y; SK.lim = (c, y) => lim(c, y);
      // what has washed down onto a ledge lies there as a bank, not as a floor: bare earth at the edge, higher towards the wall behind (d: how deep the ledge is, more than 0.9 m)
      const rise = SK.rise = (c, R, d) => { if (!(d > 0.9)) return 0; const q = c.q; let j = R - c.r0 + 1; const shut = q && q[j] === q[j]; while (shut && q[j + 1] - q[j] < 0.5) j++;   // (as steep as the scree lies there, no higher than the rock behind it: between the bands of rock the mountain is a slope with its bushes, not a row of flat green lids)
        return Math.min(2.6, shut ? Math.max(0, Y(c, c.r0 + j + 1) - Y(c, R + 1) - 0.15) : 9, (0.42 + 0.36 * hs(c.k, R, 61)) * d); };
      const bank = SK.bank = (c, R, h, f) => { const m = h * (0.4 + 0.34 * (hs(c.k, R, 65) - 0.5)); return f < 0.4 ? m * f / 0.4 : m + (h - m) * (f - 0.4) / 0.6; };   // (its height at the part f of its depth: not one plane)
      const ax = new Float32Array(N), az = new Float32Array(N);   // (the normals over +-8 m: on the inside of a bend the columns must not cross)
      for (let i = 0; i < N; i++) { let a = 0, b = 0; for (let k = -4; k <= 4; k++) { const j = clamp(i + k, 0, N - 1); a += T.nx[j]; b += T.nz[j]; } const l = Math.hypot(a, b) || 1; ax[i] = a / l; az[i] = b / l; }
      const lim = (c, y) => { const h = c.h, t = y - c.hy; if (h[0] >= t) return 0; for (let q = 1; q <= QN; q++) if (h[q] >= t) return (q - 1 + (t - h[q - 1]) / (h[q] - h[q - 1])) * QS; let q = QN; while (q && h[q - 1] >= h[QN]) q--; return q * QS; };   // (how far back the ground reaches the height y; it never does: as far as its crest, or the wall's top would stand out over the sea as a slab)
      const mesh = new Map(), chunk = (c, si) => { const k = Math.floor(c.s / CH) * 2 + si; let M = mesh.get(k); if (!M) mesh.set(k, M = { p: [], n: [], c: [], t: [], s: [], i: [] }); return M; };
      // a joint is not a plumb line: its place along the wall changes from parting to parting (uu: the same in the picture)
      const tw = (c, R) => (hs(c.k, R, 31) - 0.5) * DU * (bed(R) > c.line ? 0.5 : 0.85), uu = (c, R) => c.u + tw(c, R), // (nor does a bed end in one line: every block stands out a little more or less than the next, and askew; never towards the road where the wall begins at its edge, never at the contact)
        wob = (c, q, R) => bed(R) > c.line + 1.2 ? Math.min(0.75, 0.6 * Math.max(0, q)) * (0.65 * hs(c.k, R, 83) + 0.35 * hs(Math.floor(c.k / 3), R, 84)) : 0,
        E = SK.E = (c, R) => c.e && c.e[R] || -9, pt = (c, q0, y, R, B = R) => { const q = Math.max(q0, E(c, B)), o = c.o + q - wob(c, q, R), t = tw(c, R); return [c.x + c.nx * o + c.tx * t, y, c.z + c.nz * o + c.tz * t]; };
      // a face of four points round it; n its outward normal (one per point), m the light on each point, uv in metres
      const quad = (M, P4, n4, col, m4, uv4, st) => {
        const [a, b, , d] = P4, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n0 = n4[0], v0 = M.p.length / 3;
        const k = (e[1] * f[2] - e[2] * f[1]) * n0[0] + (e[2] * f[0] - e[0] * f[2]) * n0[1] + (e[0] * f[1] - e[1] * f[0]) * n0[2];
        for (let q = 0; q < 4; q++) { const nn = n4[q], l = Math.hypot(nn[0], nn[1], nn[2]) || 1; M.p.push(P4[q][0], P4[q][1], P4[q][2]); M.n.push(nn[0] / l, nn[1] / l, nn[2] / l); { const cl = col[0].length ? col[q] : col; M.c.push(cl[0] * m4[q], cl[1] * m4[q], cl[2] * m4[q]); } M.t.push(uv4[q][0] / 10, uv4[q][1] / 10); M.s.push(st.length ? st[q] : st); }
        if (k > 0) M.i.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); else M.i.push(v0, v0 + 2, v0 + 1, v0, v0 + 3, v0 + 2); };
      for (let si = 0; si < 2; si++) {
        const sd = si ? 1 : -1, B = si ? T.br : T.bl, L = SK.C[si]; let u = 0;
        // the columns, DU apart along the wall; o: where its foot stands (from the road's middle)
        for (let s = 3; s < T.len - 3;) {
          const f = s / T.ds, i = Math.min(N - 2, Math.floor(f)), v = f - i, j = i + 1, a = lerp(ax[i], ax[j], v), b = lerp(az[i], az[j], v), l = Math.hypot(a, b), nx = a / l * sd, nz = b / l * sd, bar = lerp(B[i], B[j], v);
          const c = { k: L.length + si * 7919, s, i, u, tx: 0, tz: 0, x: lerp(T.px[i], T.px[j], v), z: lerp(T.pz[i], T.pz[j], v), hy: lerp(T.hy[i], T.hy[j], v), nx, nz, o: 0, no: !!(onBr[i] || onBr[j] || out.hillProbe.skip(i, sd)), h: null, top: 0, line: 0, r0: 0, q: null };
          let o = Math.max(bar + Math.max(0.9, hillOut(i, si) + 0.5) + 0.6, w + 3.75);
          for (const [ns, n0, n1, off] of out.hillProbe.nets) if (ns === sd && i >= n0 - 1 && i <= n1 + 1) o = Math.max(o, bar + off + 0.5);
          let last = -1; for (let q = 0; q < 9; q += 0.5) if (excluded(c.x + nx * (o + q), c.z + nz * (o + q))) last = q;   // (behind whoever stands at its foot)
          if (last > 7.5) c.no = true; else if (last >= 0) o += last + 0.9;
          const gx = T.px[j] + ax[j] * sd * o - T.px[i] - ax[i] * sd * o, gz = T.pz[j] + az[j] * sd * o - T.pz[i] - az[i] * sd * o, g = (gx * (T.px[j] - T.px[i]) + gz * (T.pz[j] - T.pz[i])) / (T.ds * T.ds);   // (how long the wall is per metre of road)
          if (g < 0.25) c.no = true;
          c.o = o; L.push(c); if (SK.of[si][i] < 0) SK.of[si][i] = L.length - 1;
          const st = clamp(DU / Math.max(g, 0.25), DU * 0.4, DU * 3); s += st; u += st * Math.max(g, 0.25);
        }
        for (let i = 1; i < N; i++) if (SK.of[si][i] < 0) SK.of[si][i] = SK.of[si][i - 1];
        const n = L.length, W = Math.round(5 / DU), run = (F, W, f0) => L.map((c, k) => { if (c.no) return 0; let r = F ? -1e9 : 0, m = 0; for (let e = -W; e <= W; e++) { const d = L[k + e]; if (!d || d.no) continue; if (F) r = Math.max(r, f0(d)); else { r += f0(d); m++; } } return F ? r : r / m; });
        { const a = run(1, W, c => c.o); L.forEach((c, k) => { c.o2 = a[k]; }); const b = run(0, W, c => c.o2); L.forEach((c, k) => { c.o = b[k]; const e = L[Math.max(0, k - 1)], f = L[Math.min(n - 1, k + 1)], x = f.x + f.nx * f.o - e.x - e.nx * e.o, z = f.z + f.nz * f.o - e.z - e.nz * e.o, l = Math.hypot(x, z) || 1; c.tx = x / l; c.tz = z / l; }); }
        // the ground behind it, and how high the steep part of it goes
        for (const c of L) { if (c.no) continue;
          const g = (q) => chGround(c.x + c.nx * (c.o + q), c.z + c.nz * (c.o + q)) - c.hy; if (Math.max(g(5), g(9), g(13)) < 2) { c.no = true; continue; }
          const h = c.h = new Float32Array(QN + 1); let m = -1e9; for (let q = 0; q <= QN; q++) h[q] = m = Math.max(m, g(q * QS));
          const ln = 110 + (P.c4(c.x + c.nx * c.o, c.z + c.nz * c.o) - 0.5) * 50 - base, sm0 = c.hy + h[0] + 4 > ln ? 0.95 : 0.65;   // (the sandstone: where the slope lies back, there is a slope with its bushes, not steps of metres with flat tops)
          let j0 = -1, gap = 0; for (let q = 0; q < QN - 1; q++) { const sl = (h[q + 2] - h[q]) / (2 * QS); if (j0 < 0) { if (q * QS > 8) break; if (sl > 0.85) j0 = q; } if (j0 >= 0) { if (sl > sm0) { c.top = h[q + 2]; gap = 0; } else if (++gap > 3) break; } }
          c.top = Math.min(c.top, HM + 2.5 * Math.sin(c.u * 0.041 + 1.3 * si)); if (c.top < h[0] + 1.6) { c.no = true; continue; }
          c.line = ln; if (si && (c.hy + c.h[0] + 2 > c.line || [0, 4, 8, 12].some(q => glade(c.x + c.nx * (c.o + q), c.z + c.nz * (c.o + q)) < 1))) c.no = true; }   // (on the sea side only the granite, and none in the glades: the beds on a low bank with nothing behind it read as a built wall)
        for (let a = 0; a < n;) { if (L[a].no) { a++; continue; } let b = a, m = 0; while (b < n && !L[b].no) { m = Math.max(m, L[b].top - L[b].h[0]); b++; }   // (no short pieces, they stood there like ruins; towards its ends the wall goes down into the slope)
          const no = L[b - 1].u - L[a].u < (si ? 20 : 12) || m < (si ? 3.6 : 2.6); for (let k = a; k < b; k++) { const c = L[k]; if (no) c.no = true; else { c.en = Math.min(c.u - L[a].u, L[b - 1].u - c.u); c.top = Math.min(c.top, c.h[0] + 0.8 + 0.7 * c.en); } } a = b; }
        { const a = run(0, 2, c => c.top); L.forEach((c, k) => { c.top = Math.min(c.top, a[k]); }); }
        for (const c of L) if (!c.no) { let R = Math.floor((c.hy + c.h[0]) / 16) * 9 - 2; while (Y(c, R + 1) < c.hy + c.h[0] + 0.1) R++; c.R0 = R; while (Y(c, R + 1) < c.hy + c.top + 0.5) R++; c.R1 = R - 1; }
        const wall = (k) => k >= 0 && k < n - 1 && !L[k].no && !L[k + 1].no, Q = (k, R) => { const c = L[k]; return k >= 0 && k < n - 1 && c.q && R >= c.r0 && R < c.r0 + c.q.length ? c.q[R - c.r0] : NaN; };
        // panels between the great joints, 4-12 m: each with its own first ledge and its own steps; then the blocks of every bed
        for (let a = 0; a < n;) { if (!wall(a)) { a++; continue; }
          let b = a + 1; const np = hi ? 3 + Math.floor(RK() * 7) : 2 + Math.floor(RK() * 4); while (b < a + np && wall(b)) b++;
          let ra = 1e9, rb = -1e9; for (let k = a; k <= b; k++) { ra = Math.min(ra, L[k].R0); rb = Math.max(rb, L[k].R1); }
          for (let k = a; k < b; k++) { const c = L[k]; c.r0 = ra; c.q = new Float32Array(Math.max(0, rb - ra + 1)).fill(NaN); }
          const lm = (R, k0, k1) => { let m = 1e9; for (let k = k0; k <= k1; k++) if (R >= L[k].R0) m = Math.min(m, lim(L[k], Y(L[k], R))); return m > 1e8 ? 0 : m; };
          const U = L[a].u, sw0 = 0.5 + 0.5 * Math.sin(U * 0.05 + 2 * Math.sin(U * 0.023)), sw1 = 0.5 + 0.5 * Math.sin(U * 0.037 + 1.3 + 1.7 * Math.sin(U * 0.019)), gr = bed(ra + 3) < L[a].line, D0 = (gr ? 2.2 : 1.6) + (gr ? 3.2 : 2.4) * (0.72 * sw0 + 0.28 * RK()), D = 1.7 + 2.2 * (0.68 * sw1 + 0.32 * RK()), O = [], e0 = RK(); let oc = 0.3 + (gr ? 2 : 0.9) * e0 * e0, first = true;
          for (let R = ra; R <= rb + 1; R++) { const m = lm(R, a, b); if (m - oc > (first ? D0 : D)) { oc = Math.max(oc, m - 0.15 - 0.5 * hs(a, R, 5)); first = false; } O.push(oc); }
          let was = null;
          for (let R = ra; R <= rb; R++) { const o = O[R - ra], on = O[R - ra + 1], bedded = bed(R) > L[a].line - 1, now = [];
            if (!bedded && was && O[R - ra - 1] === o && hs(a, R, 15) < 0.55) for (const x of was) now.push(x);   // (the granite: a block two or three rows tall)
            else { const Rj = hs(a, R, 9) < 0.5 ? R - 1 : R;   // (a joint goes on through two beds, or it does not)
              for (let k = a; k < b;) { const j7 = hs(k, Rj, 7); let e = k + 1 + Math.floor(bedded ? j7 * j7 * (hi ? 6.5 : 3.6) : j7 * (hi ? 3.4 : 2.2)); e = Math.min(b, e); const x = hs(k, R, 12); let q = o + (hs(k, R, 11) - 0.5) * (bedded ? 0.2 : 0.6) + (x < 0.08 ? -0.35 : x > 0.88 ? 0.4 : 0) + (bedded ? 0.62 * (hs(R, 5, 2) - 0.4) + (md(R) === 3 ? 0.35 : 0) : 0); const h13 = hs(k, R, 13), o2 = O[R - ra + 2]; if (on - o > 0.6 && h13 < (bedded ? 0.3 : 0.45)) q = on; else if (o2 - on > 0.6 && h13 < 0.2) q = o2;   // (fallen out)
                 now.push([k, e, q]); k = e; } }
            for (const [k0, k1, q0] of now) { const q = clamp(q0, 0, Math.max(0, lm(R, k0, k1) - 0.05)); for (let k = k0; k < k1; k++) if (R <= Math.min(L[k].R1, L[k + 1].R1)) L[k].q[R - ra] = q; }
            was = now; }
          SK.len += L[b].u - L[a].u; a = b; }
        // a corner is seldom square: where a bed stands out past its neighbour its end is broken off aslant, over one to three columns, and the beds above follow it as far as the next ledge (c.e: how far back a bed stands at least on that column, c.m: there every column is a block, one and more the first of its run)
        for (const c of L) { c.e = {}; c.m = {}; }
        for (let k = 1; k < n; k++) { const c = L[k]; for (let R = Math.min(c.R0, L[k - 1].R0); R <= Math.max(c.R1, L[k - 1].R1); R++) { const l = Q(k - 1, R), r = Q(k, R); if ((l !== l && r !== r) || bed(R) <= c.line - 1) continue;
          const z = lim(c, Y(c, R)), A = l === l ? l : Math.max(z, r), B = r === r ? r : Math.max(z, l), q0 = Math.min(A, B), d = Math.abs(A - B), s = B < A ? 1 : -1; if (d < 0.7) continue;
          const J = Math.min(0.85 * d, 3.6, z - q0) * (0.5 + 0.35 * hs(k, 3, 85) + 0.25 * hs(k, R, 86)), w0 = clamp(Math.round(J / DU * (0.6 + 1.1 * hs(k, 5, 87))), 1, 3); if (!(J > 0.3)) continue;
          let w = 0; while (w < w0 && Math.abs(Q(s > 0 ? k + w : k - 1 - w, R) - q0) < 0.5) w++;
          for (let i = 0; i < w; i++) { const e = L[k + s * i]; e.e[R] = Math.max(e.e[R] || 0, Math.min(q0 + J * (1 - i / w), lim(e, Y(e, R)) - 0.05)); } } }
        for (let k = 0; k < n; k++) { const c = L[k]; for (let R = c.R0 + 1; R <= c.R1; R++) { const lo = c.e[R - 1]; if (lo && (Q(k - 1, R) < lo - 0.1 || Q(k, R) < lo - 0.1)) c.e[R] = Math.max(c.e[R] || 0, Math.min(lo - 0.3 * hs(k, R, 88), lim(c, Y(c, R)) - 0.05)); } }
        for (let k = 0; k < n - 1; k++) for (const e of [L[k], L[k + 1]]) for (const R in e.e) if (e.e[R] > Q(k, +R) + 0.02) L[k].m[R] = k && L[k - 1].m[R] || k + 1;
        // the granite under the beds has no courses: one rough skin that leaves the slope and goes back into it, great joints aslant, hollows between them
        { const HS = hi ? 1.05 : 1.9, vn = (a, b, s) => { const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return 2 * ((hs(i, j, s) * (1 - u) + hs(i + 1, j, s) * u) * (1 - v) + (hs(i, j + 1, s) * (1 - u) + hs(i + 1, j + 1, s) * u) * v) - 1; };
          // stretches of the cutting where the granite has rotted to ochre earth: smoother, fluted from top to foot by the rain (the slopes south of the Blackburn ravine)
          const soft = (c) => c.we === undefined ? (c.we = sstep(0.24, 0.44, vn(c.u / 46, si + 0.5, 51) + 0.35 * vn(c.u / 13, si + 0.5, 52))) : c.we;
          const gp = (k, j) => { const c = L[k], g = c.g, old = g.get(j); if (old) return old;
            const f = c.hy + c.h[0], joins = c.hy + c.top > c.line + 0.6, t = joins ? c.line + 0.4 : c.hy + c.top, y = Math.max(f - 0.4, Math.min(j * HS + (hs(k, j, 40) - 0.5) * 0.5 * HS, joins ? t : 1e9)), u = c.u + (hs(k, j, 39) - 0.5) * 0.6 * DU;
            const we = soft(c), ce = Math.floor((u + 0.12 * y) / 3.4 + 0.35 * vn(u / 11, y / 9, 43)), ro = Math.floor((y + 0.2 * u) / 7.5 + hs(ce, 0, 44)), bl = (hs(ce, ro, 45) - 0.5) * (1 - 0.6 * we), fine = vn(u / 2.6, y / 4.5, 42);
            let T = 1.1 + 1.6 * vn(u / 9, y / 7, 41) + 0.6 * fine + 1.2 * bl; if (!joins) T = Math.min(T, (t - y) * 0.8 - 0.4); T = Math.min(T, 0.34 * c.en - 0.5);   // (and back into the ground towards the wall's ends)
           
            const l = lim(c, y); let q = Math.max(0.12 + (y - f) * lerp(0.08 + 0.18 * hs(ce, 1, 46), 0.2, we) + 0.7 * (0.5 + bl) + 0.25 * (0.5 + 0.5 * fine) + 0.42 * we * hs(k, 0, 53) * sstep(0, 2.5, y - f), l - T); if (joins && y > c.line - 0.4) { const x = Q(Math.min(k, n - 2), Math.max(c.R0, c.Rl)); q = Math.max(x === x ? x : l, E(c, Math.max(c.R0, c.Rl))) + 0.3; }
            const o = c.o + q, d = u - c.u, r = { p: [c.x + c.nx * o + c.tx * d, y, c.z + c.nz * o + c.tz * d], y, q, u, T: l - q, m: clamp(0.94 + 0.13 * fine + 0.2 * bl, 0.66, 1.08) * (y < f + 0.5 ? 0.76 : 1), id: ce * 31 + ro, we }; g.set(j, r); return r; };
          // its weathering: dark bands where the rain runs down it (long in height, narrow along the wall), a rusty stain where iron comes out of the joints, pale lichen between them; the rotten stretches ochre, paler and darker down their flutes
          const weath = (r) => { if (r.col) return r.col; const k0 = chCol(r.p[0], r.p[2], r.y, 0.42, 999), F = 0.9 + 0.2 * hs(r.id, 3, 23), run = sstep(0.05, 0.6, vn(r.u / 2.3, r.y / 13, 47) + 0.35 * vn(r.u / 7, r.y / 21, 48)), li = sstep(0.4, 0.8, vn(r.u / 3.1, r.y / 2.7, 50)) * (1 - run);
            const iron = sstep(0, 0.7, vn(r.u / 4.5, r.y / 6.5, 49) + 0.35 * vn(r.u / 1.7, r.y / 2.9, 56) + (hs(r.id, 2, 21) - 0.5) * 1.1) * (1 - 0.6 * run), fl = 0.5 + 0.5 * vn(r.u / 1.5, r.y / 16, 54), to = 0.5 + 0.5 * vn(r.u / 9, r.y / 5, 55);
            return r.col = [0.415, 0.395, 0.362].map((v, i) => lerp(lerp(lerp(lerp(k0[i], v, 0.75) * F * lerp(1, [0.72, 0.73, 0.75][i], run), [0.395, 0.322, 0.25][i], 0.8 * iron), [0.45, 0.455, 0.41][i], 0.35 * li), lerp([0.35, 0.298, 0.255][i], [0.455, 0.408, 0.36][i], 0.55 * fl + 0.45 * to), 0.85 * r.we)); };
          const gn = (k, j) => { const c = L[k], r = gp(k, j); if (r.n) return r.n; const a = gp(k > 0 && L[k - 1].g ? k - 1 : k, j).p, b = gp(L[k + 1] && L[k + 1].g ? k + 1 : k, j).p, d = gp(k, j - 1).p, e = gp(k, j + 1).p, X = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [e[0] - d[0], e[1] - d[1], e[2] - d[2]];
            let N = [X[1] * V[2] - X[2] * V[1], X[2] * V[0] - X[0] * V[2], X[0] * V[1] - X[1] * V[0]]; const s = N[0] * c.nx + N[2] * c.nz > 0 ? -1 : 1, l = Math.hypot(...N) || 1; return r.n = N.map(v => v * s / l); };
          for (let k = 0; k < n; k++) { const c = L[k]; if ((wall(k) || wall(k - 1)) && c.hy + c.h[0] < c.line - 1) { c.g = new Map(); let R = c.R0; while (bed(R) <= c.line - 1) R++; c.Rl = R; c.j0 = Math.floor((c.hy + c.h[0]) / HS) - 1; c.j1 = Math.ceil(Math.min(c.hy + c.top, c.line + 0.4) / HS) + 1; } }
          for (let k = 0; k < n - 1; k++) { const ca = L[k], cb = L[k + 1]; if (!wall(k) || !ca.g || !cb.g) continue; const M = chunk(ca, si);
            for (let j = Math.min(ca.j0, cb.j0); j < Math.max(ca.j1, cb.j1); j++) { const A = gp(k, j), B = gp(k + 1, j), C = gp(k + 1, j + 1), D = gp(k, j + 1); if (Math.max(A.T, B.T, C.T, D.T) < 0 || (C.y - B.y < 0.02 && D.y - A.y < 0.02)) continue;
              const E = [A, B, C, D], X = [B.p[0] - D.p[0], B.p[1] - D.p[1], B.p[2] - D.p[2]], V = [C.p[0] - A.p[0], C.p[1] - A.p[1], C.p[2] - A.p[2]]; let N = [X[1] * V[2] - X[2] * V[1], X[2] * V[0] - X[0] * V[2], X[0] * V[1] - X[1] * V[0]]; const s = N[0] * ca.nx + N[2] * ca.nz > 0 ? -1 : 1, l = Math.hypot(...N) || 1; N = N.map(v => v * s / l);
              quad(M, E.map(r => r.p), [[k, j], [k + 1, j], [k + 1, j + 1], [k, j + 1]].map(([a, b]) => gn(a, b).map((v, i) => 0.45 * v + 0.55 * N[i])), E.map(weath), E.map(r => r.m), E.map(r => [r.u, r.y]), E.map(r => 1.6 + 0.4 * clamp(r.T / 0.7, 0, 1))); } }   // (steep 1.6 .. 2: where the skin goes into the ground the bushes grow over it, js/world-realizem3.js; its bare border was a cut-out plate, 3080 m)
          for (const c of L) if (c.g && c.q) for (let e = 0; e < c.q.length; e++) if (bed(c.r0 + e) <= c.line - 1) c.q[e] = NaN; }
        // the faces
        for (let a = 0; a < n - 1; a++) { const ca = L[a]; if (!ca.q) continue;
          for (let R = ca.r0; R < ca.r0 + ca.q.length; R++) { const q = Q(a, R); if (q !== q || (a && Q(a - 1, R) === q && L[a - 1].b && L[a - 1].b[R] > a)) continue;
            let b = a + 1; while (b < n - 1 && b - a < (bed(R) > ca.line - 1 ? 6 : 3) && Q(b, R) === q && !L[b].m[R] && !L[b - 1].m[R]) b++; (ca.b = ca.b || {})[R] = b; for (let k = a + 1; k < b; k++) (L[k].b = L[k].b || {})[R] = b;
            const cb = L[b], M = chunk(ca, si), g0 = Math.min(ca.hy + ca.h[0], cb.hy + cb.h[0]), rock = bed(R) > ca.line - 1 ? 1 : 0, ext = rock ? 0.03 : 0.4, ya = Math.max(Y(ca, R) - ext, g0 - 0.5), yb = Math.max(Y(cb, R) - ext, g0 - 0.5), ta = Y(ca, R + 1), tb = Y(cb, R + 1); if (ta <= ya || tb <= yb) continue;
            let up = -1, upMin = 1e9, dn = -1, open = false; for (let k = a; k < b; k++) { const x = Math.max(Q(k, R + 1), E(L[k], R + 1), E(L[k + 1], R + 1)), y = Math.max(Q(k, R - 1), E(L[k], R - 1), E(L[k + 1], R - 1)); if (x === x) { up = Math.max(up, x); upMin = Math.min(upMin, x); } else open = true; if (y === y) dn = Math.max(dn, y); }
            const qe = Math.max(q, E(ca, R), E(cb, R)), la = lim(ca, ta) + 0.6, lb = lim(cb, tb) + 0.6, ea = open ? Math.max(la, up) : up, eb = open ? Math.max(lb, up) : up;
            const bt = Math.min((rock ? 0.16 : 0.5) * hs(a, R, 27) * Math.min(1.6, ta - ya), open && up < 0 ? 9 : Math.max(0, upMin - q)), qt = q + bt, A = pt(ca, q, ya, R), Bq = pt(cb, q, yb, R), tl = Math.hypot(Bq[0] - A[0], Bq[2] - A[2]) || 1, tx = (Bq[0] - A[0]) / tl, tz = (Bq[2] - A[2]) / tl, fs = tx * ca.nz - tz * ca.nx < 0 ? 1 : -1, N3 = (c, e, y) => [-c.nx + tx * e, y, -c.nz + tz * e];   // (fs: to which side of its own line the face looks)
            // its colour: the ground's own rock at that height, a little of its own for every bed and block, rust or grey on some
            const ah = ca.m[R] ? ca.m[R] - 1 : a;   // (a broken corner is of one colour)
            const mx = (A[0] + Bq[0]) / 2, mz = (A[2] + Bq[2]) / 2, my = (ya + ta) / 2, k0 = chCol(mx, mz, my, 0.42, 999), st = rock ? 0.45 * hs(ah, R, 21) + 0.55 * hs(Math.floor(ca.u / 15 + 0.37 * R), R, 22) : hs(ah, R, 21), F = (0.92 + 0.16 * hs(R, 3, 1)) * (0.92 + 0.16 * hs(ah, R, 23)), to = rock ? (st > 0.62 ? [0.38, 0.218, 0.14, (st - 0.62) * 1.6] : st < 0.2 ? [0.42, 0.325, 0.235, 0.65] : [0.345, 0.25, 0.185, 0.6]) : (st > 0.7 ? [0.53, 0.505, 0.47, 0.6] : [0, 0, 0, 0]);
            // (on the bedded rock: where blocks have fallen, the face is a little lighter and plainer, still the sandstone's brown: no source tells the colour of the fresh rock; the thin mudstone beds of its lowest 28 m are maroon)
            const scar = rock ? sstep(0.6, 0.7, nz(ca.u / 10, my / 7, 71) + 0.12 * (hs(ah, R, 72) - 0.5)) : 0;
            const col = [0, 1, 2].map(k => lerp((k0[k] + (to[k] - k0[k]) * to[3]) * F * (rock && md(R) === 3 ? (bed(R) < ca.line + 28 ? [0.86, 0.66, 0.59] : [0.84, 0.76, 0.72])[k] : 1), [0.48, 0.37, 0.27][k] * F, 0.4 * scar));
            const wv = (c, y) => y + (rock ? 0.5 * Math.sin(c.u * 0.045) : 0), foot = R <= Math.max(ca.R0, cb.R0), mB = foot ? 0.82 : dn >= 0 && q > dn + 0.2 ? 0.88 : 0.96, over = up >= 0 && upMin < q - 0.12, mT = over ? 0.78 : 1.03, cut = hi && !over && (open || upMin > qe + 0.25) && ta - ya > 0.5;
            // (the upper edge is broken off unevenly, more at one joint and less at the next, and once more between them on a long block: f its foot, e where the face ends, t where its top begins)
            const TA = pt(ca, qt, ta, R + 1, R), TB = pt(cb, qt, tb, R + 1, R), S = (cut && b - a > 2 ? [a, a + 1 + Math.floor(hs(a, R, 29) * (b - a - 1)), b] : [a, b]).map(k => { const v = (L[k].u - ca.u) / (cb.u - ca.u || 1), h = cut ? (0.08 + 0.62 * hs(k, R, 28) ** 2) * Math.min(1, (ta - ya) / 1.5) : 0, p = TA.map((x, i) => lerp(x, TB[i], v)), x = lerp(ca.nx, cb.nx, v), z = lerp(ca.nz, cb.nz, v), nn = (e, y) => [lerp(-x, -tz * fs, rock * 0.8) + tx * e * (2 * v - 1), y, lerp(-z, tx * fs, rock * 0.8) + tz * e * (2 * v - 1)];
              return { v, h, nn, f: A.map((x, i) => lerp(x, Bq[i], v)), e: [p[0], p[1] - h, p[2]], t: [p[0] + x * h * 1.3, p[1], p[2] + z * h * 1.3], u0: lerp(uu(ca, R), uu(cb, R), v), u1: lerp(uu(ca, R + 1), uu(cb, R + 1), v), y0: lerp(wv(ca, ya), wv(cb, yb), v), y1: lerp(wv(ca, ta), wv(cb, tb), v) }; }), cq = qt + 1.3 * Math.max(S[0].h, S[S.length - 1].h);
            for (let i = 0; i + 1 < S.length; i++) { const p = S[i], r = S[i + 1];
              quad(M, [p.f, r.f, r.e, p.e], [p.nn(0.24, -0.04), r.nn(0.24, -0.04), r.nn(0.24, 0.24), p.nn(0.24, 0.24)], col, [mB, mB, mT, mT], [[p.u0, p.y0], [r.u0, r.y0], [r.u1, r.y1 - r.h], [p.u1, p.y1 - p.h]], 3);
              if (cut) quad(M, [p.e, r.e, r.t, p.t], [p.nn(0.2, 0.7), r.nn(0.2, 0.7), r.nn(0.2, 1.2), p.nn(0.2, 1.2)], col, [1.06, 1.06, 1.1, 1.1], [[p.u1, p.y1 - p.h], [r.u1, r.y1 - r.h], [r.u1, r.y1], [p.u1, p.y1]], 3); }
            const brow = (v) => { let i = 0; while (i + 2 < S.length && v > S[i + 1].v) i++; const p = S[i], r = S[i + 1], w = (v - p.v) / (r.v - p.v || 1); return p.t.map((x, j) => lerp(x, r.t[j], w)); };
            if (Math.min(ea, eb) - Math.max(cq, qe) > 0.9) for (let k = a; k < b; k++) {   // (a column at a time, or the bank would be a plank again)
              const P = [k, k + 1].map(e => { const c = L[e], v = (c.u - ca.u) / (cb.u - ca.u || 1), y0 = lerp(ta, tb, v), h = rise(c, R, (open ? lerp(ea, eb, v) : up) - q), y = y0 + h, z = open ? Math.max(lerp(ea, eb, v), lim(c, y) + 0.6) : up, f = brow(v), b = pt(c, z + 0.1, y, R + 1);
                return { f, b, m: [lerp(f[0], b[0], 0.4), y0 + bank(c, R, h, 0.4), lerp(f[2], b[2], 0.4)], h, c, w: nz(c.u / 8, R * 1.7, 66) }; }), G = [P[0].f, P[1].f, P[1].b, P[0].b], deep = hi && Math.min(ea, eb) - cq > 1.5;
              // (its edge is half bare, behind it the plants in groups some 8 m long, w; the shader makes their ragged outline. Patches a column wide were a row of pale teeth, 3800 and 4400 m)
              const g = chCol((G[0][0] + G[2][0]) / 2, (G[0][2] + G[2][2]) / 2, ta, 1, 999), mixc = (a, b, k, f) => a.map((x, i) => lerp(x, b[i], k) * f), BUSH = [0.365, 0.37, 0.23], e = P.map(p => mixc(mixc([0.5, 0.44, 0.34], [0.45, 0.37, 0.28], 0.7 * hs(p.c.k, R, 62), 1), BUSH, 0.25 + 0.5 * sstep(0.3, 0.7, p.w), 1)), t = P.map(p => mixc(mixc(g, [0.47, 0.42, 0.28], 0.5, 1), BUSH, 0.55 + 0.4 * sstep(0.25, 0.65, p.w), 1)), md1 = P.map(p => mixc([0.5, 0.44, 0.34], BUSH, 0.45 + 0.5 * sstep(0.25, 0.65, p.w), 1));
              const nb = (p) => { const l = Math.max(0.5, Math.hypot(p.b[0] - p.f[0], p.b[2] - p.f[2])); return [-p.c.nx * p.h / l, 1, -p.c.nz * p.h / l]; };
              if (deep) { const g1 = [P[0].f, P[1].f, P[1].m, P[0].m], g2 = [P[0].m, P[1].m, P[1].b, P[0].b], n2 = (p, f) => { const r = nb(p); return [r[0] * f, 1, r[2] * f]; }; quad(M, g1, [n2(P[0], 1.3), n2(P[1], 1.3), nb(P[1]), nb(P[0])], [e[0], e[1], md1[1], md1[0]], [1, 1, 1, 1], g1.map(p => [p[0], -p[2]]), 0); quad(M, g2, [nb(P[0]), nb(P[1]), nb(P[1]), nb(P[0])], [md1[0], md1[1], t[1], t[0]], [1, 1, 0.84, 0.84], g2.map(p => [p[0], -p[2]]), 0); }
              else quad(M, G, [nb(P[0]), nb(P[1]), nb(P[1]), nb(P[0])], [e[0], e[1], t[1], t[0]], [1, 1, 0.84, 0.84], G.map(p => [p[0], -p[2]]), 0);
              for (const [p, on, s] of [[P[0], k === a, -1], [P[1], k === b - 1, 1]]) if (on && p.h > 0.15) quad(M, [p.f, [p.b[0], p.f[1], p.b[2]], p.b, p.f], [N3(p.c, s, 3), N3(p.c, s, 3), N3(p.c, s, 3), N3(p.c, s, 3)], e[0], [1, 0.95, 0.95, 1], (d => [[p.c.u, p.f[1]], [p.c.u + d, p.f[1]], [p.c.u + d, p.b[1]], [p.c.u, p.f[1]]])(Math.hypot(p.b[0] - p.f[0], p.b[2] - p.f[2])), 0); }   // (its open end: lit as the bank's top is, or it stood on the ledge as a thin black wedge; its picture laid along the face and up it, or it ran down it in stripes)
            else if (Math.max(ea, eb) > qt + 0.04) { const BA = pt(ca, ea + 0.1, ta, R + 1), BB = pt(cb, eb + 0.1, tb, R + 1);
              for (let i = 0; i + 1 < S.length; i++) { const p = S[i], r = S[i + 1]; quad(M, [p.t, r.t, BA.map((x, j) => lerp(x, BB[j], r.v)), BA.map((x, j) => lerp(x, BB[j], p.v))], [p.nn(0, 2), r.nn(0, 2), r.nn(0, 4), p.nn(0, 4)], col, [1, 1, 0.84, 0.84], [[p.u1, p.y1], [r.u1, r.y1], [r.u1, r.y1 + lerp(ea, eb, r.v) - qt], [p.u1, p.y1 + lerp(ea, eb, p.v) - qt]], 3); } }
            if (dn > q + 0.04) quad(M, [A, Bq, pt(cb, dn + 0.1, yb, R), pt(ca, dn + 0.1, ya, R)], [[-ca.nx * 0.3, -1, -ca.nz * 0.3], [-cb.nx * 0.3, -1, -cb.nz * 0.3], [0, -1, 0], [0, -1, 0]], col, [0.95, 0.95, 0.85, 0.85], [[ca.u, wv(ca, ya)], [cb.u, wv(cb, yb)], [cb.u, wv(cb, yb) - dn + q], [ca.u, wv(ca, ya) - dn + q]], 3);
            for (const [c, k, e, y0, y1, h] of [[ca, a - 1, -1, ya, ta, S[0].h], [cb, b, 1, yb, tb, S[S.length - 1].h]]) { let x = Q(k, R); const x1 = lim(c, y1) + 0.5; x = x === x ? Math.min(x, x1) : x1; if (x < q + 0.03) continue;
              const q1 = Math.min(qt + 1.3 * h, x + 0.28);
              quad(M, [pt(c, q, y0, R), pt(c, x + 0.3, y0, R), pt(c, x + 0.3, y1, R + 1, R), pt(c, q1, y1, R + 1, R)], [N3(c, e * 1.6, 0), N3(c, e * 4, 0), N3(c, e * 4, 0.3), N3(c, e * 1.6, 0.3)], col, [mB * 1.1, mB * 1.02, 1.02, 1.12], [[c.u, wv(c, y0)], [c.u + e * (x - q), wv(c, y0)], [c.u + e * (x - q), wv(c, y1)], [c.u + e * (q1 - q), wv(c, y1)]], 3);
              if (h > 0.1) { const r = [[q, y0, R], [q1, y1, R + 1], [qt, y1 - h, R + 1], [qt, y1 - h, R + 1]], n = N3(c, e * 1.6, 0.15); quad(M, r.map(z => pt(c, z[0], z[1], z[2], R)), [n, n, n, n], col, [mB * 1.1, 1.12, 1.1, 1.1], r.map(z => [c.u + e * (z[0] - q), wv(c, z[1])]), 3); } } } }
        for (const c of L) { c.b = null; }
      }
      for (const M of mesh.values()) { const g = new THREE.BufferGeometry(), nv = M.p.length / 3; for (const [k, a, z] of [['position', M.p, 3], ['normal', M.n, 3], ['color', M.c, 3], ['uv', M.t, 2], ['steep', M.s, 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), z));
        g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(M.i) : new Uint16Array(M.i), 1)); g.computeBoundingSphere(); SK.idx += M.i.length;
        const m = new THREE.Mesh(g, tMat); m.name = 'chSkin'; m.renderOrder = -1; m.receiveShadow = true; m.castShadow = hi; m.matrixAutoUpdate = false; root.add(m); }
    }
    SK.y = (nn) => { if (nn.i < 0) return null; const si = nn.lat > 0 ? 1 : 0, L = SK.C[si], k = SK.of[si][nn.i], c = L[k]; if (!c || !c.q) return null; const q = Math.abs(nn.lat) - c.o; if (q < -0.15) return null; if (c.g) { let h = null; for (const r of c.g.values()) if (r.q <= q + 0.1 && r.T > 0.05 && (h === null || r.y > h)) h = r.y; if (h !== null) return h; }   // (behind the topmost ledge the ground is seen again)
      for (let e = c.q.length - 1; e >= 0; e--) { const x = c.q[e]; if (x === x && q >= x - 0.1) { const y = SK.Y(c, c.r0 + e + 1); const up = c.q[e + 1], on = up > -99, d = (on ? up : SK.lim(c, y) + 0.6) - x; return on || q < x + d ? y + SK.bank(c, c.r0 + e, SK.rise(c, c.r0 + e, d), clamp((q - x) / d, 0, 1)) : null; } } return null; };

    let nCarpet = null, carpetAt = () => 0;
    /* ---- the carpet of shrubs: the overgrown slopes by the road, the bank below it above all, are seen from behind the car almost along themselves, and the ground's flat picture of
       the plants was drawn out into streaks there. So they get the relief of their bushes: low domes at uneven places, sunk into the ground at their feet, with the ground's own
       material. None where a car can drive, on the rock, the side roads and round what stands there (their size and density are a guess; the colours are the ground's) ---- */
    {
      const t0 = performance.now(), hi = LOD.tier > 1, S = hi ? 0.98 : 1.15, SZ = S * 0.866, FAR = hi ? 42 : 32, DC = hi ? 2.2 : 2.7, G = P.G, LEN = 24;   // (the mesh's side, how far from the road, the size of the bushes' cells, a piece's length in track points)
      const hs = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
      const side = (x, z) => { for (const O of T.stubs || []) for (let j = 0; j < O.n; j++) if (Math.hypot(x - O.x[j], z - O.z[j]) < T.stubHw(O, j * O.Lend / Math.max(1, O.n - 1), 0) + O.lim + 3) return true; return false; };
      const HUE = [[0.235, 0.245, 0.135], [0.155, 0.175, 0.09], [0.37, 0.265, 0.145], [0.34, 0.345, 0.26], [0.205, 0.22, 0.115]];
      const WF = [0, 3, 6, 9].flatMap(d => [-5, 0, 5].map(o => [o, d])), nodes = new Map(), node = (a, b) => {   // the conditions at a point of the terrain's grid
        const key = b * 8192 + a; let c = nodes.get(key); if (c !== undefined) return c; c = null;
        const x = G.x0 + a * VRC, z = G.z0 + b * VRC, nn = vrNear(x, z);
        if (nn.i >= 0 && nn.dd < FAR + VRC) {
          const si = nn.lat > 0 ? 1 : 0, e = nn.dd - Math.max(0.9, hillOut(nn.i, si) + 0.5);
          if (e > -2 * VRC) { const y = chGround(x, z), sl = chSlope(x, z), lc = vrLC(x, z), w = SK.y(nn) !== null, free = (lc === 1 || lc === 2) && y + base > 5 && !sea(x, z) && !side(x, z) && !w && (si || !WF.some(([o, d]) => SK.y({ i: nn.i + o, lat: nn.lat - d }) !== null));   // (on the mountain's side none before a rock wall's foot and between two of its pieces)
            c = { e, i: nn.i, si, w, sl, m: free ? sstep(0.18, 0.36, sl) * (si ? sstep(1.6, 1.15, sl) : sstep(1.3, 0.95, sl)) * sstep(FAR, FAR - 8, nn.dd) : 0, c: chCol(x, z, y, 1 / Math.hypot(1, sl), G.dd[clamp(b, 0, G.nz - 1) * G.nx + clamp(a, 0, G.nx - 1)]) }; }
        }
        nodes.set(key, c); return c; };
      const bushes = new Map(), bush = (a, b) => { const key = b * 16384 + a; let u = bushes.get(key); if (u !== undefined) return u; u = null; const r = hs(a, b, 1);
        if (r > 0.13) { const R = DC * (0.4 + 0.36 * hs(a, b, 4)); u = { x: (a + 0.12 + 0.76 * hs(a, b, 2)) * DC, z: (b + 0.12 + 0.76 * hs(a, b, 3)) * DC, r: R * R, h: R * (0.58 + 0.5 * hs(a, b, 5)), c: HUE[Math.floor(hs(a, b, 6) * 4.999)] }; }
        bushes.set(key, u); return u; };
      const UP = [0, 1, 0], steepAt = (sl) => sstep(0.4, 0.62, sl), pieces = new Map(), vert = (M, u, v) => {
        const key = v * 16384 + u; let k = M.of.get(key); if (k !== undefined) return k;
        const dx = (u + (v & 1) * 0.5 + (hs(u, v, 7) - 0.5) * 0.44) * S, dz = (v + (hs(u, v, 8) - 0.5) * 0.44) * SZ, x = G.x0 + dx, z = G.z0 + dz, fa = dx / VRC, fb = dz / VRC, a = Math.floor(fa), b = Math.floor(fb), q = fa - a, w = fb - b;
        const A = node(a, b), B = node(a + 1, b), C = node(a, b + 1), D = node(a + 1, b + 1); let m = 0, h = 0, t = 0, hue = null, col = [0.3, 0.32, 0.2];
        if (A && B && C && D) { const mix = (f) => (f(A) * (1 - q) + f(B) * q) * (1 - w) + (f(C) * (1 - q) + f(D) * q) * w; m = mix(o => o.m) * sstep(0.15, 1.5, mix(o => o.e)); if (m > 0.02) m *= excluded(x, z) ? 0 : glade(x, z); col = [0, 1, 2].map(j => mix(o => o.c[j])); }
        const uv = chUv(x, z), bx = uv[0] * 10 - G.x0 + 64 * DC, bz = -uv[1] * 10 - G.z0 + 64 * DC;
        if (m > 0.02) { const i = Math.floor(bx / DC), j = Math.floor(bz / DC); for (let o = -1; o < 2; o++) for (let p = -1; p < 2; p++) { const U = bush(i + o, j + p); if (!U) continue; const d = ((bx - U.x) * (bx - U.x) + (bz - U.z) * (bz - U.z)) / U.r; if (d < 1) { const y = U.h * Math.sqrt(1 - d); if (y > h) { h = y; t = Math.sqrt(1 - d); hue = U.c; } } } }
        h *= m; if (hue) h *= 1 - steepAt((A.sl * (1 - q) + B.sl * q) * (1 - w) + (C.sl * (1 - q) + D.sl * q) * w); const sh = 0.58 + 0.5 * t; if (hue) { const g = 0.85 * sstep(0.45, 0.9, (A.sl * (1 - q) + B.sl * q) * (1 - w) + (C.sl * (1 - q) + D.sl * q) * w), s2 = sh + (0.86 - sh) * 0.6 * g; col = col.map((c, j) => (c * 0.35 + (hue[j] + ([0.22, 0.235, 0.13][j] - hue[j]) * g) * 0.65) * s2); }   // (on a steep bank the bushes, laid out on the map, are drawn out down the slope: there their hues and shades lie close together, or the rusty ones run down it as brown stripes, 3600 m)
        const sk = 0.07 + 0.35 * (1 - sstep(0, 0.3, m)), N = M.si && h > 0.02 ? chGNor(x, z) : UP; k = M.p.length / 3; M.p.push(x + N[0] * h, chGround(x, z) + N[1] * h - sk, z + N[2] * h); M.c.push(col[0], col[1], col[2]); M.t.push(uv[0], uv[1]); M.h.push(h); M.of.set(key, k); return k; };
      // the bushes of a steep slope, each a shape of its own: a low crown on the slope, dark at its foot and light on top, its outline uneven
      const crown = (M, x, z, r, h, c, far, q0) => {
        if (far > 1) h *= 0.72; const n = far ? 5 + (far > 1) : 7 - (r < 0.7), N = chGNor(x, z), y = chGround(x, z), ax = [N[0] * 0.55, 0.45 + N[1] * 0.55, N[2] * 0.55], uv = chUv(x, z), at = M.p.length / 3, L = far > 1 ? [[1, 0, 0.82]] : far ? [[1, 0, 0.7], [0.8, 0.62, 1.05]] : [[1, 0, 0.62], [1, 0.42, 0.92], [0.6, 0.82, 1.14]];
        for (let i = L.length * n; i >= 0; i--) M.n.set(at + i, N);
        L.forEach(([w, u, k], l) => { for (let i = 0; i < n; i++) { const q = hs(i + l * 9, q0, 11), a = (i + (l & 1) * 0.5 + (q - 0.5) * 0.5) / n * TAU, d = r * w * (0.66 + 0.6 * hs(i, q0 + l, 12)), px = x + Math.cos(a) * d + ax[0] * h * u, pz = z + Math.sin(a) * d + ax[2] * h * u;
          const g = chGround(x + Math.cos(a) * d, z + Math.sin(a) * d), v = l ? Math.max(y + (g - y) * 0.75 + h * u * ax[1] * (0.7 + 0.6 * q), chGround(px, pz) + 0.05) : g - 0.12, f = k * (0.84 + 0.32 * q); M.p.push(px, v, pz); M.c.push(c[0] * f, c[1] * f, c[2] * f); const D = Math.hypot(px - x - ax[0] * h, v - y - ax[1] * h, pz - z - ax[2] * h) / 10; M.t.push(uv[0] + Math.cos(a) * D, uv[1] + Math.sin(a) * D); M.h.push(1); } });
        M.p.push(x + ax[0] * h, y + ax[1] * h, z + ax[2] * h); M.c.push(c[0] * 1.2, c[1] * 1.2, c[2] * 1.2); M.t.push(uv[0], uv[1]); M.h.push(1);
        const top = at + L.length * n; for (let l = 0; l < L.length; l++) for (let i = 0; i < n; i++) { const a = at + l * n + i, b = at + l * n + (i + 1) % n; if (l === L.length - 1) { M.i.push(a, top, b); continue; }
          const e = a + n, f = b + n; if (l & 1) M.i.push(a, f, b, a, e, f); else M.i.push(a, e, b, b, e, f); } };
      const tri = (M, a, b, c) => { if (Math.max(M.h[a], M.h[b], M.h[c]) > 0.1) M.i.push(a, b, c); };
      for (let b = 0; b < G.nz - 1; b++) for (let a = 0; a < G.nx - 1; a++) {
        if (G.on && !G.on[Math.min(G.ntz - 1, Math.floor(b / VRT)) * G.ntx + Math.min(G.ntx - 1, Math.floor(a / VRT))]) { a += VRT - 1 - a % VRT; continue; }
        const x = G.x0 + (a + 0.5) * VRC, z = G.z0 + (b + 0.5) * VRC; if (vrDist(x, z) > FAR + 30) continue;
        const A = node(a, b), B = node(a + 1, b), C = node(a, b + 1), D = node(a + 1, b + 1); if (!A || !B || !C || !D || Math.max(A.m, B.m, C.m, D.m) < 0.03 || Math.max(A.e, B.e, C.e, D.e) < 0.15) continue;
        const key = Math.floor(A.i / LEN) * 2 + A.si; let M = pieces.get(key); if (!M) pieces.set(key, M = { si: A.si, p: [], c: [], t: [], h: [], i: [], n: new Map(), of: new Map() });
        for (let v = Math.ceil(b * VRC / SZ); v * SZ < (b + 1) * VRC; v++) { const o = (v & 1) * 0.5; for (let u = Math.ceil(a * VRC / S - o); (u + o) * S < (a + 1) * VRC; u++) {
          const p = vert(M, u, v), q = vert(M, u + 1, v), r = vert(M, u, v + 1), s = vert(M, u + 1, v + 1); if (v & 1) { tri(M, p, s, q); tri(M, p, r, s); } else { tri(M, p, r, q); tri(M, q, r, s); } } }
      }
      const CB = hi ? 1.7 : 1.9, LEAF = [[0.31, 0.35, 0.225], [0.235, 0.285, 0.17], [0.35, 0.37, 0.26], [0.27, 0.315, 0.215], [0.36, 0.32, 0.225], [0.37, 0.39, 0.335]]; let nCrown = 0;   // (olive, dark green, light olive, grey-green, a rusty restio, silvery)
      for (let b = 0; b < G.nz - 1; b++) for (let a = 0; a < G.nx - 1; a++) {
        const A = nodes.get(b * 8192 + a), B = nodes.get(b * 8192 + a + 1), C = nodes.get(b * 8192 + a + 8192), D = nodes.get(b * 8192 + a + 8193); if (!A || !B || !C || !D || Math.max(A.m, B.m, C.m, D.m) < 0.1 || Math.max(A.sl, B.sl, C.sl, D.sl) < 0.4) continue;
        const M = pieces.get(Math.floor(A.i / LEN) * 2 + A.si); if (!M) continue;
        for (let v = Math.ceil(b * VRC / CB); v * CB < (b + 1) * VRC; v++) for (let u = Math.ceil(a * VRC / CB); u * CB < (a + 1) * VRC; u++) for (let e = 0; e < 2; e++) {
          const q = clamp((u + 0.9 * hs(u, v, 21 + e)) * CB / VRC - a, 0, 1), w = clamp((v + 0.9 * hs(u, v, 23 + e)) * CB / VRC - b, 0, 1), mix = (f) => (f(A) * (1 - q) + f(B) * q) * (1 - w) + (f(C) * (1 - q) + f(D) * q) * w, sl = mix(o => o.sl), x = G.x0 + (a + q) * VRC, z = G.z0 + (b + w) * VRC;
          const m = mix(o => o.m) * steepAt(sl) * sstep(0.3, 1.8, mix(o => o.e)) * (excluded(x, z) ? 0 : glade(x, z)); const E = mix(o => o.e), far = E > 14 ? 2 : E > (hi ? 6 : 9) ? 1 : 0; if (hs(u, v, 25 + e) > (far > 1 ? 0.58 : 1) * m * (e ? (Math.hypot(1, sl) - 1) * 1.3 : 0.95)) continue;
          const s = hs(u, v, 27 + e), rr = (0.45 + 0.75 * s * s) * (CB / 1.7) * (0.7 + 0.3 * m) * (far > 1 ? 1.28 : 1), H = LEAF[Math.floor(hs(u, v, 29 + e) * 5.999)], c = [0, 1, 2].map(j => mix(o => o.c[j]) * 0.3 + H[j] * 0.7);
          crown(M, x, z, rr, rr * (0.75 + 0.5 * hs(u, v, 31 + e)), c, far, u * 3 + v * 7 + e); nCrown++; }
      }
      let n = 0; for (const [, M] of [...pieces].sort((a, b) => a[0] - b[0])) { if (!M.i.length) continue; const g = new THREE.BufferGeometry(), to = new Map(); M.i = M.i.map(i => { let k = to.get(i); if (k === undefined) to.set(i, k = to.size); return k; });   // (only the points some triangle uses)
        const nv = to.size, pick = (a, z) => { const o = new Float32Array(nv * z); for (const [i, k] of to) for (let j = 0; j < z; j++) o[k * z + j] = a[i * z + j]; return o; };
        for (const [k, a, z] of [['position', pick(M.p, 3), 3], ['color', pick(M.c, 3), 3], ['uv', pick(M.t.map(q => q * 2.3), 2), 2], ['steep', pick(M.h.map(h => -0.02 - 0.98 * clamp(h / 0.35, 0, 1)), 1), 1]]) g.setAttribute(k, new THREE.BufferAttribute(a, z));
        g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(M.i) : new Uint16Array(M.i), 1)); g.computeVertexNormals(); g.computeBoundingSphere(); n += M.i.length;
        { const A = g.attributes.normal; for (const [i, N] of M.n) { const k = to.get(i); if (k === undefined) continue; const v = [A.getX(k) * 0.55 + N[0] * 0.3, A.getY(k) * 0.55 + N[1] * 0.3 + 0.35, A.getZ(k) * 0.55 + N[2] * 0.3], l = Math.hypot(...v) || 1; A.setXYZ(k, v[0] / l, v[1] / l, v[2] / l); } }   // (leaves let the light through: a crown lit as a smooth ball read as a boulder)
        const m = new THREE.Mesh(g, tMat); m.name = 'chCarpet'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noAO = true; root.add(m); }   // (noAO: the crowns' feet are dark of themselves)
      for (const o of out.ground ? out.ground.children : []) {   // between the bushes: shaded soil, and a dark cleft where the ground rises behind a rock wall's foot: the slope's pale rock showed through there as bright plates
        const A = o.isMesh && !o.name ? o.geometry.attributes : null; if (!A || !A.color || !A.steep) continue;
        for (let k = 0; k < A.position.count; k++) { const x = A.position.getX(k), z = A.position.getZ(k), c = nodes.get(Math.round((z - G.z0) / VRC) * 8192 + Math.round((x - G.x0) / VRC)), m = c ? c.m * sstep(0.15, 1.5, c.e) * glade(x, z) : 0; if (!c || (!c.w && m < 0.02)) continue; const f = c.w ? [0.72, 0.72, 0.72] : [0.86, 0.84, 0.8].map(v => 1 + (v - 1) * m);
          A.steep.setX(k, A.steep.getX(k) * (1 - m)); A.color.setXYZ(k, A.color.getX(k) * f[0], A.color.getY(k) * f[1], A.color.getZ(k) * f[2]); } }
      nCarpet = { pieces: pieces.size, idx: n, crowns: nCrown, ms: Math.round(performance.now() - t0) };
      carpetAt = (x, z) => { const c = node(Math.round((x - G.x0) / VRC), Math.round((z - G.z0) / VRC)); return c ? c.m * sstep(0.15, 1.5, c.e) * glade(x, z) : 0; };
    }

    /* ---- the fynbos (instanced per 96 m chunk): restios and low shrubs everywhere on the slopes, proteas in clumps, granite boulders low down, stone
       pines and milkwoods where the trees grow (lc 2) and round the houses; none in the sea, on the beach or the cliffs ---- */
    const pMat = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); pMat.name = 'chPlant';   // (its leaves: js/world-realizem3.js)
    const stoneMat = API.ownRnd(() => ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)); stoneMat.name = 'chStone'; const pineMat = API.ownRnd(() => ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)); pineMat.name = 'chPine';   // (the boulders', the stones' and the crags': their grain, js/world-realizem3.js)
    const wMat = tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), wB = wMat.onBeforeCompile; ouCutMat(wMat, cut);
    { const cB = wMat.onBeforeCompile; wMat.onBeforeCompile = (sh) => { wB(sh); cB(sh); }; wMat.customProgramCacheKey = () => 'tuftWindCut'; wMat.side = THREE.FrontSide; }
    const pk = [0, 1, 2, 3, 4, 5, 6, 7].map(k => new IChunks(chPlantGeo(k), k === 0 ? wMat : k === 3 || k === 4 ? stoneMat : k === 5 ? pineMat : pMat, LOD.tier > 1 ? [120, 120, 120, 360, 128, 120, 120, 120][k] : k === 4 ? 64 : k === 3 ? 200 : 120));
    API.ownRnd(() => pk.push(new IChunks(chPlantGeo(8), pMat, 120)));   // (8: the tall thicket, in chunks of its own: js/render-senca.js lets a chunk with a tree by the road cast whole, and the low shrubs' shadows are only crumbs)
    let nPlants = 0;
    // stone pines: at Hout Bay and in the two wooded ravines (Blackburn Kloof, Watervalletjie) as the photographs show; the open slopes carry none
    const grove = (x, z, r) => { let b = 1e9, m = 0; for (let i = 0; i < T.N; i += 6) { const a = T.px[i] - x, c = T.pz[i] - z, d = a * a + c * c; if (d < b) { b = d; m = i * T.ds - sStart; } }
      return m < 420 || (m < 900 && r < 0.45) || Math.abs(m - 1610) < 70 || Math.abs(m - 2320) < 120; };
    {   // (maxT is a safety stop, above what the whole track plants, ~92000: at 70000 the tiles ran out at 3.7 km and the last kilometre before the finish stood bare)
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(120000 * dens), RT = rng(3041), SP = 3.0 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(230)) continue;   // (LOD: a shorter plant/tree draw distance on the lower tiers)
          if (hd > LOD.radius(70) && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;
          const c = vrLC(x, z), y0 = chGround(x, z), A = y0 + base, sl = chSlope(x, z);
          if (A < 4 || c === 4 || c === 5) continue;
          const gb = sstep(0.56, 0.74, 0.62 * P.n3(x * 1.1 + 15, z * 1.1 - 60) + 0.38 * P.n4(x + 33, z)) * sstep(25, 50, hd);   // (the boulders lie in groups, below a broken edge or along a gully, with bare slope between them; by the road as they were)
          let kind = -1;
          if (c === 2) kind = r1 < 0.16 ? 5 : r1 < 0.4 ? 1 : hd > 55 || r1 > 0.8 ? -1 : r1 < 0.56 ? 0 : r1 < 0.7 ? 6 : 1;   // (close to the road the ground under the pines carries its undergrowth: painted on the slope alone it read, seen along the slope, as streaks)
          else if (c === 3) kind = r1 < 0.06 ? 5 : r1 < 0.12 ? 1 : hd > 45 || r1 > 0.4 ? -1 : r1 < 0.26 ? 0 : 1;
          else if (c === 0) { const q = 0.05 - 0.03 * sstep(25, 50, hd) + 0.16 * gb; kind = r1 < q ? 3 : r1 > 0.95 ? 0 : -1; }
          else { const pr = sstep(0.5, 0.8, P.c3(x * 1.6, z * 1.6)), er = sstep(0.6, 0.82, P.n5(x * 1.8 + 40, z * 1.8)), pc = sstep(0.62, 0.84, P.n3(x * 2.1 - 70, z * 2.1)), nr = sstep(70, 25, hd);   // (proteas, heaths and pincushions in patches; thicker by the road)
            kind = r1 < 0.24 ? 0 : r1 < 0.5 + 0.12 * nr ? 1 : r1 < 0.5 + 0.12 * nr + 0.16 * pr ? 2 : r1 < 0.62 + 0.12 * nr + 0.3 * er ? 6 : r1 < 0.7 + 0.12 * nr + 0.25 * pc ? 7 : r1 > 0.985 - 0.2 * gb && A < 150 ? 3 : -1; }
          if (kind < 0) continue;
          const scrub = kind === 5 && !grove(x, z, r3); if (scrub) kind = 1;   // (the map's trees on the open slopes: thickets higher than a man, no pines)
          const nn = vrNear(x, z); if (nn.i >= 0 && (nn.dd < 1.6 || hillIn(nn) || SK.y(nn) !== null)) continue;   // (the ledges get their own below)
          const below = sl > 0.95 && nn.i >= 0 && y0 < T.hy[nn.i] - 1.5 && (kind === 1 || kind === 6 || kind === 7);   // (the steep fall below the road carries low shrubs too, thinner; the cut faces above it stay bare rock)
          if (below ? sl > 1.9 || r4 > 0.75 : sl > (kind === 3 ? 1.2 : 0.95)) continue;
          if (c === 1 && kind < 2 && nn.i >= 0 && World.rastje) {   // (Realizem G: by the road a restio or a shrub by the measured grass among the open land of this section and side; the same plants at the same places, the game's own mix at the measured mean)
            const g = World.rastje.trave(def, nn.i * T.ds - sStart, nn.lat > 0); if (g != null) kind = r1 < 0.24 + 0.325 * (g - 0.511) ? 0 : 1;
          }
          if (excluded(x, z)) continue;
          const tint = [0.6 + r2 * 0.16, 0.62 + r3 * 0.12, 0.57 + r4 * 0.13];   // (the bushes of the photographs are dark: a third of the ground's light)
          const cp = kind !== 3 && kind !== 5 && carpetAt(x, z) > 0.5, cr = x * 7.31 + z * 3.17; if (cp && cr - Math.floor(cr) < 0.7) continue; const yb = y0 + (cp ? 0.22 : 0);   // (the carpet carries most of the bushes there; the single ones stand out of it)
          if (kind === 0) pk[0].add(x, yb - 0.05, z, r2 * TAU, 0.5 + r3 * 0.5, 0.5 + r4 * 0.5, tint);
          else if (scrub && r4 < 0.72 && !(nn.i >= 0 && nn.dd < 3)) pk[8].add(x, y0 - 0.5, z, r2 * TAU, 3.7 + r3 * 1.6, 4.1 + r4 * 2.3, [0.46 + r2 * 0.1, 0.52 + r3 * 0.1, 0.46 + r4 * 0.08], true);   // (3.3 to 4.6 m high)
          else if (scrub) pk[1].add(x, y0 - 0.5, z, r2 * TAU, 2.1 + r3 * 1.3, 1.5 + r4 * 1.1, [0.46 + r2 * 0.1, 0.52 + r3 * 0.1, 0.46 + r4 * 0.08]);
          else if (kind === 1) pk[1].add(x, yb - (below ? 0.4 : 0.1) - 0.25 * sstep(0.45, 0.9, sl), z, r2 * TAU, 0.8 + r3 * 1.1, 0.6 + r4 * 0.8, sl > 0.5 ? [0.7 + r3 * 0.2, 0.72 + r2 * 0.12, 0.66] : r2 < 0.16 ? [0.9 + r3 * 0.1, 0.96, 0.9] : r2 < 0.55 ? [0.5, 0.56, 0.49] : tint);   // (some greyer and silvery, some darker)
          else if (kind === 6) pk[6].add(x, yb - 0.06, z, r2 * TAU, 0.9 + r3 * 1.0, 0.6 + r4 * 0.5, tint);
          else if (kind === 7) pk[7].add(x, yb - 0.08, z, r2 * TAU, 0.9 + r3 * 0.7, 0.8 + r4 * 0.5, tint);
          else if (kind === 2) pk[2].add(x, yb - 0.08, z, r2 * TAU, 0.9 + r3 * 0.8, 0.9 + r4 * 0.7, tint);
          else if (kind === 3) { const k = 0.66 + r2 * 0.34, sb = (0.55 + 2.3 * r3 * r3) * (0.85 + 0.5 * gb); pk[3].add(x, y0 - (0.2 + 0.22 * Math.min(sl, 1.2)) * sb, z, r4 * TAU, sb, sb * (0.75 + r4 * 0.5), [k, k * (0.985 - r4 * 0.02), k * (0.97 - r4 * 0.07)]); }   // (its height with its width: a wide boulder with a low one's height lay on the slope as a pale flat disc)
          else if (nn.i < 0 || nn.dd > 4) { const k = 0.88 + r4 * 0.2; pk[5].add(x, y0 - 0.1, z, r2 * TAU, 5 + r3 * 5, 5 + r4 * 4, [k * (0.99 + r2 * 0.1), k, k * (0.93 + r3 * 0.07)]); }   // (lighter or darker, never bluer: red low and blue high at once made single crowns emerald green)
          if (++nPlants >= maxT) break grid;
        }
      }
    }
    {   // the bushes that stand out of the carpet on the slopes within 26 m of the road, by the sources' mix: beds of rusty restio, silvery and dark shrubs, here and there a protea
      // or a heath. The carpet alone read from the chase camera as a painted cloth; a stream of random numbers of its own, so every other plant stays where it was
      const RN = rng(3089), ST = (LOD.tier > 1 ? 1.5 : 1.9) / dens;
      for (let s = 12; s < T.len - 12; s += ST) for (const side of [-1, 1]) for (let q = 0; q < 3; q++) {
        const i = T.idx(s), o = 0.7 + 25 * Math.pow(RN(), 1.35), [x, z] = onSide(s + (RN() - 0.5) * ST, side, o), r1 = RN(), r2 = RN(), r3 = RN(), r4 = RN();
        if (onBr[i] || carpetAt(x, z) < 0.35 || (q && o > (LOD.tier > 1 ? 9 : 4) && !(LOD.tier > 1 && side > 0 && o < 14 && chSlope(x, z) > 0.6))) continue;   // (one of three from 9 m on, the lower tiers from 4 m: farther up the slope the carpet and the grid's own bushes stand close enough)
        const nn = vrNear(x, z); if (nn.i < 0 || nn.dd < 1.2 || hillIn(nn) || SK.y(nn) !== null || excluded(x, z) || sea(x, z)) continue;
        const y = chGround(x, z) + 0.2, bed = P.n5(x * 1.8 - 90, z * 1.8 + 30), re = 0.12 + 0.4 * sstep(0.45, 0.65, bed), t = 0.62 + r4 * 0.13;
        if (r1 < re) pk[0].add(x, y - 0.1, z, r2 * TAU, 0.9 + r3 * 0.7, 0.8 + r4 * 0.5, r2 < 0.6 ? [1.3 * t, 0.96 * t, 0.78 * t] : [t, t, 0.92 * t]);   // (rusty, some still olive)
        else if (r1 < 0.9) pk[1].add(x, y - 0.3, z, r2 * TAU, 1.2 + r3 * 1.3, 1 + r4 * 0.8, r2 < 0.22 ? [1.4 * t, 1.42 * t, 1.42 * t] : r2 < 0.75 ? [0.78 * t, 0.86 * t, 0.77 * t] : [t, t, 0.96 * t]);   // (silvery, dark olive, grey-green)
        else pk[r2 < 0.6 ? 2 : 6].add(x, y - 0.2, z, r3 * TAU, 0.9 + r3 * 0.6, 0.9 + r4 * 0.5, [t, t, t]);
        nPlants++;
      }
    }
    {   // the verge inside the barriers (up to 11 m of it): low restio tufts, flowering heaths and stones in the fynbos' patches, never on the shoulder
      // (cars drive over them as over grass); on the verge's own surface (the profile)
      const RG = rng(3043), maxG = Math.round(16000 * dens); let nG = 0;
      const vY = (i, side, o) => { const Q = vp[side > 0 ? 1 : 0][i]; let m = 0; while (m < Q.length - 2 && Q[m + 1][0] < o) m++; const a = Q[m], b = Q[m + 1]; return T.hy[i] + a[1] + (b[1] - a[1]) * clamp((o - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1); };
      // a place on the verge: [x, z, height] or null (a bridge, past the barrier line, a pull-in's gravel, an object's place)
      const vAt = (s, side, o) => { const [x, z, i, t] = chSide(s, side, o), B = side > 0 ? T.br : T.bl, q = PKW[side > 0 ? 1 : 0][i];
        return onBr[i] || onBr[i + 1] || o > lerp(B[i], B[i + 1], t) - 0.45 || (q > 0 && o - w < q + 1.2) || excluded(x, z) ? null : [x, z, lerp(vY(i, side, o), vY(i + 1, side, o), t)]; };
      // dry tufts and heaths crowd round the thickets and run out of them; in the open gravel between only here and there one, and stones
      verge: for (let s = 12; s < T.len - 12; s += 1.3 / dens) for (const side of [-1, 1]) {
        const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i]; if (onBr[i] || bar - w < 3) continue;
        for (let rep = bar - w > 14 ? 3 : bar - w > 9 ? 2 : 1; rep > 0; rep--) {
        const o = w + 1.2 + RG() * (bar - w - 1.7), q = vAt(s + (RG() - 0.5) * 3, side, o), r1 = RG(), r2 = RG(), r3 = RG(); if (!q) continue;
        const [x, z, y] = q, g = vThick(x, z, o - w); if (r1 > 0.14 + 0.86 * sstep(0, 0.3, g)) continue;
        const k1 = 0.55 + 0.75 * g, tint = r2 < 0.3 ? [1.0 + r3 * 0.1, 0.82 + r3 * 0.06, 0.64] : [0.66 + r2 * 0.16, 0.68 + r3 * 0.12, 0.64];
        if (r2 < 0.56 || (r2 >= 0.8 && g > 0.5)) pk[0].add(x, y - 0.06, z, r3 * TAU, (0.5 + r1 * 0.6) * k1, (0.5 + r3 * 0.4) * k1, tint);
        else if (r2 < 0.8) pk[6].add(x, y - 0.1, z, r3 * TAU, (0.7 + r1 * 0.8) * k1, (0.45 + r3 * 0.35) * k1, tint);
        else { const k = 0.84 + r3 * 0.28; pk[4].add(x, y - 0.04, z, r1 * TAU, 0.6 + r3, 0.6 + r1 * 0.6, [k, k, k]); }
        if (++nG >= maxG) break verge;
        }
      }
      // the thickets themselves: in the middle big bushes, their crowns grown into one another, low ones round them; one kind leads over some 14 m, the way it does beside the real road
      const RB = rng(3103), dB = LOD.tier > 1 ? 1.45 : 2.2 / Math.sqrt(dens);
      for (let s = 12; s < T.len - 12; s += dB) for (const side of [-1, 1]) {
        const i = T.idx(s), W = (side > 0 ? T.br[i] : T.bl[i]) - w - 0.45; if (onBr[i] || W < 2.2) continue;
        for (let o = 1.3 + RB() * dB; o < W + dB; o += dB) {
          const u = Math.min(o, W) + (RB() - 0.5) * dB * (o > W ? 0 : 1), q = vAt(s + (RB() - 0.5) * dB * 1.2, side, w + u), r1 = RB(), r2 = RB(), r3 = RB(), r4 = RB(); if (!q || u < 1.1) continue;
          const [x, z, y] = q, G = vThick(x, z, u); if (r1 > 1.15 * G) continue;
          const g = (0.5 + 0.55 * G) * (0.78 + 0.44 * r4) * (0.75 + 0.25 * sstep(1.5, 4.5, u)), v = clamp(r2 + (P.n4(x + 140, z - 60) - 0.5) * 1.6, 0, 1);
          if (v < 0.3) pk[0].add(x, y - 0.08, z, r3 * TAU, 1.5 * g, 1.0 * g, r3 < 0.45 ? [1.04, 0.86, 0.66] : [0.82 + r3 * 0.14, 0.84 + r4 * 0.1, 0.72]);
          else if (v < 0.72) pk[1].add(x, y - 0.24 * g, z, r3 * TAU, 1.95 * g, 1.2 * g, r3 < 0.3 ? [1.08, 1.08, 1.05] : [0.7 + r4 * 0.16, 0.77 + r4 * 0.16, 0.66 + r4 * 0.12]);
          else pk[6].add(x, y - 0.18 * g, z, r3 * TAU, 2.1 * g, 0.95 * g, [0.76 + r4 * 0.14, 0.8 + r4 * 0.12, 0.7]);
          nG++;
        }
      }
      nPlants += nG;
    }
    {   // stones fallen through the nets onto the shoulder, by the asphalt's edge (grey granite and brown sandstone, a few of them big)
      const RF = rng(3049);
      for (const [s0, side] of fallen) for (let q = 0; q < 2; q++) { const i = T.idx(s0 + (RF() - 0.5) * 3), o = w + 0.3 + RF() * 1.6, d = side * o, x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d, k = 0.75 + RF() * 0.3, sc = 0.5 + Math.pow(RF(), 3) * 1.4;
        pk[4].add(x, T.hy[i] - 0.03, z, RF() * TAU, sc, sc * 0.8, RF() < 0.5 ? [k, k, k] : [k * 1.03, k * 0.94, k * 0.83]); }
    }
    {   // stones strewn at the foot of the cuts beside the road
      const RS = rng(3047), maxS = Math.round(14000 * dens); let nS = 0;
      edge: for (let s = 12; s < T.len - 12; s += 1.4 / dens) for (const side of [-1, 1]) {
        const o = 1.7 + Math.pow(RS(), 2) * 30, [x, z] = onSide(s, side, o), r1 = RS(), r2 = RS(), r3 = RS();
        const nv = vrNear(x, z); if (nv.dd < 1.2 || hillIn(nv) || excluded(x, z) || sea(x, z) || chGround(x, z) + base < 4) continue;
        let y0 = chGround(x, z), sl = chSlope(x, z); const ky = SK.y(nv); if (ky !== null) { y0 = Math.max(y0, ky); sl = 0; } if (sl > 1.2 || (vrLC(x, z) === 1 && r1 < 0.5)) continue;
        const k = 0.84 + r3 * 0.28, sc = clamp(0.55 + r1 * r1 * 1.7 - 0.008 * o, 0.5, 2), sa = y0 + base > 110 + (P.c4(x, z) - 0.5) * 50; pk[4].add(x, y0 - 0.04, z, r2 * TAU, sc, sc * (0.7 + r3 * 0.7), sa ? [1.08 * k, 0.93 * k, 0.76 * k] : [k, k, k]);   // (sizes: many small, a few big; above the contact fallen sandstone: buff, not the granite's grey)
        if (++nS >= maxS) break edge;
      }
    }
    {   // on the ledges of the rock walls tufts of restio, heaths and low shrubs; at their foot what fell from them
      // the side roads (round 2 of the realism): beyond the rail the ground takes the road back, its plants stand in the gravel, thicker with every metre; and along both their edges tufts lean over the
      // asphalt, so that it does not end on a ruled line. Only what is low: a car may get there as far as the rail
      const RE = rng(3101), eF = {}, shut = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); return !!L && L.some(e => !e.st && (x - e.x) * (x - e.x) + (z - e.z) * (z - e.z) < e.r * e.r); };
      (T.stubs || []).forEach((O, n) => { const E = stubFins[n][0], over = stubFins[n][1] && O.end !== 2;
        const put = (t, u, big) => { const p = T.stubPt(O.k, t, eF), x = p.x - p.tz * u, z = p.z + p.tx * u, r1 = RE(), r2 = RE(), r3 = RE(), nn = vrNear(x, z); if (nn.dd < 1.2 || hillIn(nn) || SK.y(nn) !== null || shut(x, z) || sea(x, z)) return;
          const y = chGround(x, z) + 0.08, q = big * (0.75 + 0.5 * r3);
          if (r1 < 0.58) pk[0].add(x, y, z, r2 * 97, 1.15 * q, 0.95 * q, r2 < 0.4 ? [1.06, 0.87, 0.66] : [0.84 + r2 * 0.14, 0.86 + r3 * 0.1, 0.74]);
          else if (r1 < 0.84) pk[1].add(x, y - 0.06 * q, z, r2 * 97, 1.5 * q, 1.05 * q, r3 < 0.35 ? [1.1, 1.1, 1.08] : [0.74 + r2 * 0.16, 0.8 + r2 * 0.16, 0.7 + r2 * 0.12]);
          else if (r1 < 0.93) pk[6].add(x, y, z, r2 * 97, 1.05 * q, 0.85 * q, [0.8 + r2 * 0.14, 0.82 + r2 * 0.12, 0.74]);
          else pk[4].add(x, y - 0.03, z, r2 * 61, 0.5 * q, 0.42 * q, [0.98, 0.94, 0.86]); };
        for (let t = Math.max(6, O.hw * 2); t < E - 1; t += 0.8 / dens) for (const sd of [-1, 1]) { const r0 = RE(), rr = RE(); if (r0 < 0.3) continue; put(t + RE(), sd * (T.stubHw(O, t) + 0.12 + rr * rr * 1.3), 0.55 + 0.35 * rr); }
        if (over) for (let t = Math.max(O.L + 2, E - 6); t < E + 8; t += 0.32 / dens) { const k = clamp((t - E + 6) / 8, 0, 1), r0 = RE(), ru = RE(); if (r0 > 0.15 + 0.85 * k) continue; put(t, (ru * 2 - 1) * (O.hw + 2), 0.55 + 0.75 * k); } });
      // beyond the barriers, where the land is too flat for the shrubs' carpet and on the glades before the rock: there only the grid's few bushes stood, and the ground's picture of plants lay open.
      // Shrubs up to 2.4 m wide in patches, their crowns touching, restios in the light between them, and as far as the granite goes half-sunk blocks of it, a few together
      const RQ = rng(3105);
      for (let s = 12, dq; s < T.len - 12; s += dq) { const m = s - T.startS; dq = (LOD.tier > 1 ? (m < 1150 ? 1.8 : m > 1280 && m < 1650 ? 4 : 2.6) : 3.6) / Math.sqrt(dens);
        for (const side of [-1, 1]) for (let o = 1.3 + RQ() * 0.6; o < 15; o += dq * (o < 8 ? 1 : 1.35)) {
          const [x, z] = onSide(s + (RQ() - 0.5) * dq, side, o + (RQ() - 0.3) * dq), r1 = RQ(), r2 = RQ(), r3 = RQ(), r4 = RQ(), c = vrLC(x, z); if (c > 3 || carpetAt(x, z) >= 0.35) continue;
          const nn = vrNear(x, z); if (nn.i < 0 || nn.dd < 1.2 || onBr[nn.i] || hillIn(nn) || SK.y(nn) !== null || excluded(x, z) || sea(x, z) || chSlope(x, z) > 1) continue;
          const y = chGround(x, z); if (y + base < 4) continue;
          const pat = P.n6(x + 17, z - 40) * 0.45 + P.n4(x, z) * 0.55, th = (c === 1 ? 1 : 0.7) * sstep(0.36, 0.52, pat), rk = m < 2600 && c !== 2 ? sstep(0.6, 0.74, P.n4(x * 1.3 - 90, z * 1.3 + 60)) : 0;
          if (r1 < 0.3 * rk) { const sb = 0.7 + r3 * r3 * 1.9, k = 1 + r4 * 0.12; pk[3].add(x, y - 0.28 * sb, z, r2 * TAU, sb, sb * (0.7 + r4 * 0.4), [k, k, k * 0.97]); }
          else if (r2 < th) { const big = 0.8 + 0.45 * sstep(0.45, 0.62, pat);
            if (r1 < 0.72) pk[1].add(x, y - 0.25, z, r4 * TAU, (1.3 + r3 * 0.9) * big, (0.95 + r4 * 0.5) * big, r4 < 0.24 ? [1.04, 1.06, 1.04] : r4 < 0.7 ? [0.62 + r3 * 0.12, 0.7 + r3 * 0.12, 0.6 + r3 * 0.1] : [0.8, 0.82, 0.74]);
            else pk[r1 < 0.84 ? 2 : r1 < 0.93 ? 7 : 6].add(x, y - 0.15, z, r4 * TAU, (1.1 + r3 * 0.6) * big, (0.95 + r3 * 0.4) * big, [0.78 + r3 * 0.12, 0.8 + r3 * 0.12, 0.74]); }
          else if (r1 < 0.45) pk[0].add(x, y - 0.06, z, r4 * TAU, 1 + r3 * 0.5, 0.75 + r3 * 0.35, r4 < 0.5 ? [1.04, 0.84, 0.64] : [0.84, 0.86, 0.72]);
          else continue;
          nPlants++; } }
      const RL = rng(3083);
      for (const L of SK.C) for (const c of L) { if (!c.q) continue;
        if (c.g) { const E = [...c.g.values()].filter(r => r.T > 0.05).sort((p, q) => p.y - q.y); for (let e = 0; e + 1 < E.length; e++) { const p = E[e], q = E[e + 1], r1 = RL(), r2 = RL(), r3 = RL(); if (q.y - p.y > 1.5 * (q.q - p.q) || r1 > 0.4 * dens || P.n6(p.p[0] * 1.7, p.p[2] * 1.7 + p.y * 1.3) < 0.47) continue;   // (the granite: where its skin lies back, in the damp clefts, a few together: spread evenly they were buttons on the wall)
          const x = p.p[0] + (q.p[0] - p.p[0]) * r2, z = p.p[2] + (q.p[2] - p.p[2]) * r2, y = p.y + (q.y - p.y) * r2, sc = 0.42 + r3 * 0.5; if (excluded(x, z)) continue; pk[r3 < 0.74 ? 0 : r3 < 0.88 ? 1 : 6].add(x, y - (r3 < 0.74 ? 0.06 : 0.16), z, r1 * 97, sc * 1.15, sc * (0.7 + r2 * 0.35), [0.64 + r2 * 0.18, 0.66 + r1 * 0.14, 0.62 + r3 * 0.14]); } }
        for (let e = 0; e < c.q.length; e++) { const q = c.q[e]; if (q !== q) continue; const y = SK.Y(c, c.r0 + e + 1), up = c.q[e + 1], d = (up > -99 ? up : SK.lim(c, y)) - q, r1 = RL(), r2 = RL(), r3 = RL(), r4 = RL(); if (d < 0.35 || r1 > (d > 1 ? 0.72 : 0.2) * Math.min(1.2, dens)) continue;
          const w = d > 1 ? (d - 0.3) * r2 * r2 : (d - 0.3) * r2, qe = Math.max(q, SK.E(c, c.r0 + e)), o = c.o + qe + (0.12 + w) * Math.max(0.15, 1 - (qe - q) / d), x = c.x + c.nx * o, z = c.z + c.nz * o, sc = 0.42 + r4 * (d > 1 ? 0.75 : 0.5), h = SK.bank(c, c.r0 + e, SK.rise(c, c.r0 + e, d), clamp((w + 0.12) / d, 0, 1)); if (excluded(x, z) || chGround(x, z) > y + h + 0.6) continue;   // (most of them at the edge, over which they hang; up > -99: above the topmost ledge it is NaN or not there at all, and a plant without a place keeps its whole chunk drawn from everywhere)
          pk[r3 < 0.42 ? 0 : r3 < 0.7 ? 1 : r3 < 0.92 ? 6 : 7].add(x, y + h - 0.05, z, r1 * 97, sc, sc * (0.8 + r2 * 0.35), [0.62 + r2 * 0.18, 0.64 + r1 * 0.14, 0.6 + r4 * 0.14]); }
        for (let j = RL() < 0.55 ? 1 + (RL() < 0.3 ? 1 : 0) : 0; j > 0; j--) { const o = c.o + 0.15 - RL() * 0.8, x = c.x + c.nx * o, z = c.z + c.nz * o, nv = vrNear(x, z), r1 = RL(), r2 = RL(); if (nv.dd < 1.2 || hillIn(nv) || excluded(x, z)) continue;
          const y = chGround(x, z), sc = 0.35 + r1 * r1 * 1.15, k = 0.86 + r2 * 0.26, f = y > c.line - 2 ? [1.08, 0.93, 0.76] : [1, 1, 1]; pk[4].add(x, y - 0.05, z, r2 * 61, sc, sc * (0.7 + r2 * 0.6), f.map(v => v * k)); } }
      if (LOD.tier > 1) { const RN = rng(3107);   // (the deep ledges: the round bushes of the slopes between the bands of rock, and a few stones that came down)
        for (const L of SK.C) for (const c of L) { if (!c.q || c.g) continue;
          for (let e = 0; e < c.q.length; e++) { const q = c.q[e]; if (q !== q) continue; const R = c.r0 + e, y = SK.Y(c, R + 1), up = c.q[e + 1], d = (up > -99 ? up : SK.lim(c, y)) - q; if (!(d > 1.3)) continue;
            const H = SK.rise(c, R, d);
            for (let n = Math.min(3, Math.floor((d - 0.8) * 0.42 * dens + RN())); n > 0; n--) { const r1 = RN(), r2 = RN(), r3 = RN(), r4 = RN(), f = 0.14 + 0.8 * r1, qe = Math.max(q, SK.E(c, R)), o = c.o + qe + f * Math.max(0.15 * d, d - qe + q), a = (r2 - 0.5) * 1.3, x = c.x + c.nx * o + c.tx * a, z = c.z + c.nz * o + c.tz * a, h = SK.bank(c, R, H, f), s = (0.6 + 0.6 * f) * (0.75 + 0.5 * r4); if (excluded(x, z) || chGround(x, z) > y + h + 0.6) continue;
              if (r3 < 0.06) { const k = 0.9 + r4 * 0.2; pk[4].add(x, y + h - 0.06, z, r2 * 61, 0.5 + r4 * 0.7, 0.45 + r4 * 0.5, [1.08 * k, 0.93 * k, 0.76 * k]); }
              else if (r3 < 0.3) pk[0].add(x, y + h - 0.05, z, r2 * 97, 1.25 * s, 0.85 * s, r4 < 0.4 ? [1.0, 0.84, 0.66] : [0.8 + r4 * 0.12, 0.82 + r4 * 0.08, 0.7]);
              else if (r3 < 0.72) pk[1].add(x, y + h - 0.12, z, r2 * 97, 1.6 * s, 1.0 * s, [0.66 + r4 * 0.16, 0.72 + r4 * 0.16, 0.62 + r4 * 0.12]);
              else pk[6].add(x, y + h - 0.08, z, r2 * 97, 1.7 * s, 0.85 * s, [0.68 + r4 * 0.14, 0.72 + r4 * 0.12, 0.62]); nPlants++; } } } } }
    if (World.rastje) {   // (Realizem G: the measured hue on the plants' green vertices, each kind by its own measured class; the flowers, the stems' tips, the trunks and the stones stay)
      const lt = World.rastje.listje(def, [pk[5]]), lg = World.rastje.listje(def, [pk[1], pk[2], pk[6], pk[7], pk[8], pk[1], pk[8]], null, 'grmovje'), lr = World.rastje.listje(def, [pk[0]], null, 'trava');   // (the shrub and the thicket twice: their twigs keep the bluish grey, by which the leaves' picture passes them over)
      if (CHT || lt || lg || lr) out.rastje = { moc: World.rastje.MOC, tla: CHT, drevesa: lt, grmovje: lg, trava: lr };
    }
    { // the chunks farther than LOD.radius(70) m from the camera drawn with the light shapes (chPlantFar): the same instances, the same number of draw calls; VISOKA already from 40 m: compared picture by picture at 640 x 360, no plant looks different, and up to 100 thousand vertices less
      const sw = [], D = LOD.tier > 1 ? [40, 105] : [LOD.radius(70), LOD.radius(170)], v = new THREE.Vector3();
      pk.forEach((t, k) => { const n0 = root.children.length; if (k === 8) API.ownRnd(() => t.addTo(root, false)); else t.addTo(root, false); if (k !== 3 || LOD.tier > 1) for (const m of root.children.slice(n0)) sw.push({ m, k, L: 0, g: [m.geometry], ly: m.layers.mask }); });
      // (the pines beyond 170 m in the least shape)
      const pine = LOD.tier > 1 ? API.ownRnd(() => chPlantFar(5, true, true)) : null, leastOf = (b, bs) => { const f = new THREE.BufferGeometry(); for (const a in b.attributes) f.setAttribute(a, b.attributes[a]); if (b.index) f.setIndex(b.index); f.boundingSphere = bs; return f; };
      API.ownRnd(() => { const F = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => k === 3 ? (LOD.tier > 1 ? [chPlantFar(3)] : []) : k === 5 && LOD.tier > 1 ? [chPlantFar(k), chPlantFar(k, true)] : k === 4 || k === 5 ? [chPlantFar(k)] : [chPlantFar(k), chPlantFar(k, true)]);   // (World's own numbers: the seeded race as it was)
        for (const e of sw) for (const b of F[e.k]) { const f = new THREE.BufferGeometry(); for (const a in b.attributes) f.setAttribute(a, b.attributes[a]); if (b.index) f.setIndex(b.index); f.boundingSphere = e.g[0].boundingSphere; e.g.push(f); } if (LOD.tier > 1) for (const e of sw) if (e.k === 5) e.least = leastOf(pine, e.g[0].boundingSphere); });
      const late = new THREE.Group(); late.matrixAutoUpdate = false;   // (the meshes made on the way, below: one for each shape of each kind)
      // (VISOKA alone: the plants are drawn not chunk by chunk but shape by shape: one mesh for each shape of each kind, holding the plants of all the 40 m patches that stand in that shape and in
      // the picture. Twenty meshes at most instead of fifty to sixty, and a patch of 40 m takes the shape of its own distance, where a chunk of 120 m took it by its nearest edge. A mesh is filled
      // anew when a patch it lacks comes into the picture (with a rim of 10 m round it, so that this is not every picture) or when a sixth of it is no longer seen. The lower tiers draw the chunks:
      // Render's cull hides the far ones one by one)
      const CELL = 40, RIM = 10, BD = [D, D, D, [130], [14], [D[0], 85, 170], D, D, D];   // (BD: where each kind goes over to its next shape; a pine 85 m from its patch's edge, the least one at 170; a boulder at 130, a stone at 14)
      let sets = null, cells = null; const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere();
      const share = (b) => { const f = new THREE.BufferGeometry(); for (const a in b.attributes) f.setAttribute(a, b.attributes[a]); if (b.index) f.setIndex(b.index); return f; };
      const patches = () => { const u = new THREE.Sphere(), m4 = new THREE.Matrix4(); sets = []; cells = pk.map(() => []);
        for (const e of sw) { const A = e.m.instanceMatrix.array, X = e.m.position, by = new Map(), bs = pk[e.k].base.boundingSphere || (pk[e.k].base.computeBoundingSphere(), pk[e.k].base.boundingSphere), G = e.k === 5 ? [...e.g, e.least] : e.g;
          if (!sets[e.k]) sets[e.k] = G.map(b => { const g = share(b), m = new THREE.InstancedMesh(g, e.m.material, 1); m.matrixAutoUpdate = false; m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.count = 0; late.add(m); return { m, nv: (b.index || b.attributes.position).count, n: 0, use: 0, see: 0, up: 0, dirty: false, has: [] }; });
          for (let i = 0; i < e.m.count; i++) { const q = Math.floor((A[i * 16 + 12] + X.x) / CELL) + ',' + Math.floor((A[i * 16 + 14] + X.z) / CELL); (by.get(q) || by.set(q, []).get(q)).push(i); }
          const c = e.g[0].boundingSphere, E = { e, s: new THREE.Sphere(c.center.clone().add(X), c.radius), q: [] };
          for (const I of by.values()) { const M = new Float32Array(I.length * 16), s = new THREE.Sphere(); I.forEach((i, o) => { M.set(A.subarray(i * 16, i * 16 + 16), o * 16); M[o * 16 + 12] += X.x; M[o * 16 + 13] += X.y; M[o * 16 + 14] += X.z; u.copy(bs).applyMatrix4(m4.fromArray(M, o * 16)); if (o) s.union(u); else s.copy(u); });
            E.q.push({ I, M, s, L: 0, at: -1, d: 0 }); }
          cells[e.k].push(E); } };
      const shape = (k, q) => { const B = BD[k], d = q.d = Math.hypot(v.x - q.s.center.x, v.z - q.s.center.z) - q.s.radius; let l = 0; while (l < B.length && d > B[l] - (q.L > l ? 6 : 0)) l++; q.L = l; };   // (6 m nearer before it goes back: no flicker at the border)
      const fill = (k, L) => { const S = sets[k][L], has = []; let n = 0; S.dirty = false;
        for (const E of cells[k]) { if (E.e.h) continue; sp.copy(E.s).radius += RIM; if (!fr.intersectsSphere(sp)) continue;
          for (const q of E.q) { if (q.at >= 0) continue; sp.copy(q.s).radius += RIM; if (!fr.intersectsSphere(sp)) continue; shape(k, q); if (sets[k][q.L].up === L) { q.at = L; has.push([q, E.e]); n += q.I.length; } } }
        has.sort((a, b) => a[0].d - b[0].d); const m = S.m; S.n = n; S.has = has.map(h => h[0]); m.count = n; m.visible = n > 0; if (!n) return;   // (the nearest first: they hide the ones behind them)
        if (n > m.instanceMatrix.count || !m.instanceColor) { m.dispose(); const c = Math.ceil(n * 1.3); m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(c * 16), 16); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c * 3), 3); for (const a of [m.instanceMatrix, m.instanceColor]) { a.setUsage(THREE.DynamicDrawUsage); a.noSeason = true; } }
        const M = m.instanceMatrix, C = m.instanceColor, W = C.array; let o = 0;
        for (const [q, e] of has) { M.array.set(q.M, o * 16); const K = e.m.instanceColor && e.m.instanceColor.array; for (const i of q.I) { for (let j = 0; j < 3; j++) W[o * 3 + j] = K ? K[i * 3 + j] : 1; o++; } }
        M.updateRange.offset = C.updateRange.offset = 0; M.updateRange.count = n * 16; C.updateRange.count = n * 3; M.needsUpdate = C.needsUpdate = true; };
      // (a shape with only a few plants in the picture is a draw call for next to nothing: they stand in the next finer shape with the others, as long as that costs fewer than UP vertices; half as many
      // again before they part, so that it does not go to and fro)
      const UP = 12000; let tick = 0;
      const lift = (T, k) => { const up = k === 4 ? 4000 : UP; T[0].up = 0; let c = 0; for (let l = 1; l < T.length; l++) { const S = T[l], to = T[l - 1].up, w = S.see * (T[to].nv - S.nv) + (to < l - 1 ? c : 0); if (w < (S.up < l ? 1.5 : 1) * up) { S.up = to; c = w; } else { S.up = l; c = 0; } } };
      const drawPlants = () => { for (const T of sets) if (T) for (const S of T) S.use = S.see = 0; tick++;
        cells.forEach((Q, k) => { const T = sets[k]; for (const E of Q) { if (E.e.h || !fr.intersectsSphere(E.s)) continue; for (const q of E.q) { if (!fr.intersectsSphere(q.s)) continue; shape(k, q); T[q.L].use += q.I.length; T[q.L].see += q.I.length; q.seen = tick; } }
          lift(T, k); for (const E of Q) for (const q of E.q) { if (q.seen !== tick) continue; const l = T[q.L].up; if (l !== q.L) { T[q.L].use -= q.I.length; T[l].use += q.I.length; } if (q.at !== l) { T[l].dirty = true; if (q.at >= 0) T[q.at].dirty = true; } } });
        sets.forEach((T, k) => { if (!T) return; for (const S of T) if ((S.n - S.use) * S.nv > Math.max(1500, S.n * S.nv / 6)) S.dirty = true; for (const S of T) if (S.dirty) for (const q of S.has) q.at = -1; T.forEach((S, L) => { if (S.dirty) fill(k, L); }); }); };
      const chunks = (own) => { for (const e of sw) { e.j = !own; e.m.layers.mask = own && !e.h ? e.ly : 0; } }; let own = true;   // (own: every chunk draws itself)
      const prev = out.dyn.afterCam;
      out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); v.setFromMatrixPosition(cam.matrixWorld);
        if (LOD.tier > 1) { if (late.parent !== root) root.add(late); if (!sets) API.ownRnd(patches); if (own) { chunks(own = false); late.visible = true; }
          fr.setFromProjectionMatrix(pm.copy(cam.matrixWorld).invert().premultiply(cam.projectionMatrix)); drawPlants(); return; }
        if (!own) { chunks(own = true); late.visible = false; }
        for (const e of sw) { const m = e.m, d = Math.hypot(v.x - m.position.x, v.z - m.position.z) - e.g[0].boundingSphere.radius; let L = 0;
          while (L < e.g.length - 1 && d > D[L] - (e.L > L ? 6 : 0)) L++;
          if (L !== e.L) { e.L = L; m.geometry = e.g[L]; } } };
      // no camera (World.update(W, 0, null), the world test's pose): as built, every chunk whole in its full shape and none of the meshes made on the way in the world; what is in those meshes
      // follows where the camera has been, so the same world was another one at every look. The next picture's afterCam sets them all again
      const pose = out.dyn.ext;
      out.dyn.ext = (t, car, cam, race) => { if (pose) pose(t, car, cam, race); if (cam) return;
        for (const e of sw) { e.L = 0; e.m.geometry = e.g[0]; } chunks(own = true);
        for (const m of late.children) m.dispose(); sets = cells = null; late.clear(); root.remove(late); };   // (their shapes only borrow the chunks' vertices, so those stay)
      // the world let go (Render's buildWorld frees each mesh of it, with the one shape it has just then): the other shapes too, and the meshes made on the way, whether in the world or not (25 to 31 geometries stayed on the GPU after every visit)
      const freeAll = () => { for (const e of sw) for (const g of e.g) g.dispose();
        for (const m of late.children) { m.geometry.dispose(); if (late.parent !== root) m.dispose(); } };
      if (sw.length) sw[0].m.addEventListener('dispose', freeAll);
      out.plantLod = sw;
    }

    /* ---- the cliffs: crags where the slope beside the road is steep (granite boulders low down, the orange sandstone higher up) ---- */
    {
      const RV = rng(3051), RS = rng(3053), gran = [[0.5, 0.48, 0.435], [0.44, 0.425, 0.39], [0.48, 0.455, 0.4]], sand = [[0.42, 0.31, 0.225], [0.37, 0.27, 0.2], [0.45, 0.345, 0.25], [0.35, 0.3, 0.245]], graaf = [[0.38, 0.255, 0.19], [0.34, 0.235, 0.185], [0.41, 0.28, 0.2], [0.36, 0.25, 0.18]];
      // (the rock at a place, as the ground's colour: granite below the ragged contact, the reddish Graafwater beds in the first tens of metres above it, the sandstone higher up)
      const rockOf = (x, z, A) => { const line = 110 + (P.c4(x, z) - 0.5) * 50; return A < line ? gran : A < line + 28 ? graaf : sand; };
      for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {
        if (RV() < 0.35) continue;
        const [x, z] = onSide(s, side, 6 + RV() * 60); if (excluded(x, z) || vrNear(x, z).dd < 5 || sea(x, z)) continue;
        const sl = chSlope(x, z); if (sl < 0.75) continue;
        const y = chGround(x, z), A = y + base, L = rockOf(x, z, A), g = crg.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(L[Math.floor(RV() * L.length)], RV, 0.08);
        for (let q = 0; q < n; q++) { let r0 = 1.1 + RV() * 2.2; const kS = 0.6 + RS() * 0.55, s0 = RS(), qx = x + (RV() - 0.5) * 8, qz = z + (RV() - 0.5) * 8, qy = chGround(qx, qz), nq = vrNear(qx, qz); if (nq.dd < r0 + 1 || SK.y(nq) !== null || sea(qx, qz)) continue;
          // (on a cut face, steeper than ~48 degrees, a crag is a knob of the face itself: just over half the size, pushed into the face until only its nose stands out, and of the
          // face's own colour at that place; full-sized grey lumps stood out of the banded wall at the finish as blocks laid on it)
          const gX = chGround(qx + 2.5, qz) - chGround(qx - 2.5, qz), gZ = chGround(qx, qz + 2.5) - chGround(qx, qz - 2.5), gL = Math.hypot(gX, gZ), wall = gL / 5 > 1.1; if (wall) r0 *= 0.55;
          const shp = s0 * (L === gran || !wall ? 0.399 : 1);   // (and the sandstone's too wherever a crag lies on a slope among the bushes: a flat five-sided slab of it stood out as an orange plate at 3.8 km)
          const inX = wall ? gX / gL * r0 * 0.6 : 0, inZ = wall ? gZ / gL * r0 * 0.6 : 0;
          // (its foot down to the lowest ground under it, its top lowered by half as much: on these slopes a foot level with the middle hung in the air on the valley side)
          let lo = qy; for (let k = 0; k < 8; k++) lo = Math.min(lo, chGround(qx + Math.cos(k * TAU / 8) * r0 * 0.95, qz + Math.sin(k * TAU / 8) * r0 * 0.95));
          const ry = r0 * (A > 110 ? 0.6 + RV() * 0.4 : 0.8 + RV() * 0.6), yb = Math.min(qy + r0 * 0.35 - 0.4 * ry, lo - 0.3), yt = Math.max(qy + r0 * 0.35 + (A > 110 ? ry : 0) - (qy - lo) * 0.5, yb + 0.6);
          // (one of three shapes and its own size, from a sequence of its own: the same seven-sided lump with a narrow top everywhere read from the chase camera as a
          // field of pyramids. A rounded boulder, a low five-sided slab lying on the slope, and the crag as it was; the places are the same. The granite's are all rounded boulders:
          // so they lie on the slopes of the photographs (docs/proge/chapman.md), and a flat slab of it stood out as a grey plate)
          const rz = r0 * (0.7 + RV() * 0.4), rt = RV() * TAU, cq = vary(wall ? chCol(qx, qz, qy, 1 / Math.hypot(gL / 5, 1), 999).slice(0, 3) : b0, RV, wall ? 0.03 : 0.08), jt = A > 110 ? 0.2 : 0.35, hq = (yt - yb) * (shp < 0.4 ? 0.62 : shp < 0.72 ? 0.42 : 0.85) * kS, rq = kS * (shp < 0.4 ? 1 : shp < 0.72 ? 1.25 : 0.9);
          if (!wall && carpetAt(qx, qz) > 0.2) { const e = chCol(qx, qz, qy, 1 / Math.hypot(gL / 5, 1), 999); for (let k = 0; k < 3; k++) cq[k] = L === gran ? (cq[k] * 0.45 + e[k] * 0.55) * 0.8 : cq[k] * 0.25 + e[k] * 0.2 + [0.47, 0.45, 0.4][k] * 0.5; }   // (among the bushes a crag is overgrown and stained: its bare top, turned to the sun, was a pale flat plate at 3.6 km)
          // (below VISOKA a crag among the single bushes of a steep slope is low and rounded: at 3.6 km its bare flat sides stood out as a grey angular block once the carpet no longer hid them)
          const low = LOD.tier < 2 && !wall && carpetAt(qx, qz) > 0.2, hl = low ? hq * 0.5 : hq;
          if (shp < 0.4 || low) API.ROCK_SMOOTH = true;
          rock(g, qx + inX, yb + 0.4 * hl, qz + inZ, r0 * rq, hl, rz * rq, rt, cq, RV, jt, 0.6, shp < 0.4 ? (L === gran && LOD.tier > 1 ? 9 : 7) : shp < 0.72 ? 5 : 6); API.ROCK_SMOOTH = false; }
      }
      // the overhangs: where the road is cut deep into the mountain, ledges of the banded sandstone jut out of the cut face above the verge (as the
      // road's famous overhanging rock), layered slabs, their backs in the slope; at least 400 m apart
      let last = -1e9; const RO = rng(3052);   // (its own sequence)
      for (let s = sStart + 60; s < sFin - 40; s += 4) {
        if (s - last < 400) continue;
        const i = T.idx(s);
        for (const side of [-1]) {   // (the mountain's side)
          const at = (o) => { const q = side * o; return chGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; };
          if (onBr[i] || at(w + 10) < 7 || at(w + 8) < 4) continue;
          const [x, z] = onSide(s, side, 0); if (excluded(x, z) || SK.y({ i, lat: side * (w + 11) }) !== null) continue;   // (the new walls have their own)
          const rot = Math.atan2(T.tz[i], T.tx[i]), L = 7 + RV() * 6, y0 = T.hy[i] + 3.6 + RV() * 0.6, LO = rockOf(x, z, y0 + 1.5 + base), bedded = LO !== gran, b0 = vary(LO[Math.floor(RV() * LO.length)], RV, 0.06);
          // (the rock of the face they stand in: bedded ledges only in the Graafwater beds and the sandstone; the granite below the contact is massive and has none, so nothing is drawn there; the sequence of numbers runs on, the rest of the scene stays in its place)
          // (each bed is a ledge that follows the face's own contour: its back edge lies in the slope along its whole length, its broken front edge juts out and thins to nothing at both
          // ends, with a shaded underside; loose boulders set against the wall looked like shards hung on it)
          let u0 = 0, made = 0;
          for (let q = 0; q < 3; q++) { const hl = L * (0.55 + RO() * 0.4), dep = (1.3 - q * 0.2) * (0.8 + RO() * 0.4), th = bedded ? 0.6 + RO() * 0.5 : 1.3 + RO() * 0.7, yq = y0 + q * (bedded ? 1.35 : 2.1) + RO() * 0.3, M = 10; u0 = clamp(u0 + (RO() < 0.5 ? -1 : 1) * L * (0.12 + RO() * 0.2), -L * 0.4, L * 0.4);
            const st = []; let ok = true;
            for (let n = 0; n <= M && ok; n++) { const u = Math.sin((n / M - 0.5) * Math.PI), k = T.idx(s + u0 + u * hl), gO = (o) => chGround(T.px[k] + T.nx[k] * side * o, T.pz[k] + T.nz[k] * side * o);
              const pr = Math.pow(Math.max(0, 1 - u * u), 0.7) * (0.82 + RO() * 0.36), tk = 0.25 + 0.75 * Math.min(1, pr), yB = yq - th * 0.5 * tk + RO() * 0.1, yT = yq + th * 0.5 * tk + RO() * 0.1; let oB = w + 4.2; while (oB < w + 30 && gO(oB) < yB) oB += 0.25; let oT = oB; while (oT < w + 34 && gO(oT) < yT) oT += 0.25;
              if (oB >= w + 30 || oT >= w + 34 || oT - oB > 2.4) { ok = false; break; }
              // (the nose slides back into the slope at both ends, so the ledge runs out into the face instead of ending in a point in the air; its top falls outwards)
              const oF = Math.max(w + 3.75, oB + 0.35 - (dep + 0.35) * pr), h = yT - yB, dn = (1 - Math.min(1, pr)) * h * 0.75, at3 = (o, y) => [T.px[k] + T.nx[k] * side * o, y, T.pz[k] + T.nz[k] * side * o];
              st.push([at3(oT + 0.6, yT + 0.1), at3(lerp(oF, oT, 0.5), yT - h * 0.16 - dn), at3(lerp(oF, oT, 0.12), yT - h * 0.42 - dn), at3(oF, yB + h * 0.3 - dn), at3(lerp(oF, oB, 0.3), yB), at3(oB + 0.6, yB + 0.05), at3(oT + 0.3, yq)]); }
            if (!ok) continue;
            const mid = st[M >> 1][5], tint = vary(b0, RO, 0.04), tm = tileM.get(Math.floor((mid[0] - P.G.x0) / (VRC * VRT)) + ',' + Math.floor((mid[2] - P.G.z0) / (VRC * VRT))), cq = st.map(S => { const cw = chFace(tm, S[3][0], S[5][1], S[3][2]) || chGCol(S[0][0], S[0][2]); const o = [0, 1, 2].map(c => lerp(cw[c], tint[c], 0.05)); o.n = cw.n; return o; }); made++;
            // (part of the terrain tile it stands in: the face's own grit, cracks and wet look, no draw call of its own; smooth along its length)
            if (bedded) chLedge(tm, st, cq); }
          if (!made) continue;
          if (bedded) nOver++; last = s; break;
        }
      }
    }

    /* ---- life by the road and on the sea: chacma baboons (the cliffs' known residents) in troops on the lay-bys' walls and the verges, kelp beds in
       the shallows off the rocks, fishing boats and a yacht on the bay with their white wakes, people and sunshades on the beach at Hout Bay ---- */
    let nBab = 0, nBoat = 0;
    {
      const RB = rng(3061), bab = new IChunks(chBaboonGeo(), pMat, 160), troop = (x0, z0, hd0, n, spread) => {
        for (let k = 0; k < n; k++) { const x = x0 + (RB() - 0.5) * spread, z = z0 + (RB() - 0.5) * spread, nn = vrNear(x, z); if ((nn.i >= 0 && Math.abs(nn.lat) < w + 1.3) || sea(x, z) || chSlope(x, z) > 0.9) continue;   // (off the asphalt; on the verge inside the barriers: on its surface)
          const sc = RB() < 0.25 ? 0.7 + RB() * 0.15 : 1.15 + RB() * 0.3, gy = nn.i >= 0 && nn.dd < 0.5 ? Math.max(chGround(x, z), T.hy[nn.i] - 0.1) : chGround(x, z); bab.add(x, gy - 0.02, z, hd0 + (RB() - 0.5) * 2.4, sc, sc, [0.9 + RB() * 0.2, 0.9 + RB() * 0.16, 0.9 + RB() * 0.12]); nBab++; } };
      views.forEach((v, k) => { if (k % 3 !== 1) return; troop(v.x, v.z, Math.atan2(-T.nz[v.i] * v.sd, -T.nx[v.i] * v.sd), 3 + Math.floor(RB() * 4), v.r * 1.2); });   // (on the lay-by, facing the road)
      for (const d of [620, 1650, 2950, 3900, 4500]) { const sd = RB() < 0.6 ? -1 : 1, i0 = T.idx(sStart + d), bar = sd > 0 ? T.br[i0] : T.bl[i0], [x, z, i] = onSide(sStart + d, sd, w + 2.5 + RB() * 2 - bar); if (excluded(x, z)) continue; troop(x, z, Math.atan2(-T.nz[i] * sd, -T.nx[i] * sd), 4 + Math.floor(RB() * 4), 7); }   // (on the verge by the asphalt, as they sit by the real road)
      bab.addTo(root, false);
      // (the kelp's belts are drawn in the sea itself, kelpAt above; the dice of the old patches are still thrown, so the boats and the people after them keep their places)
      { const D = P.D; for (let z = D.z0; z < D.z0 + (D.nz - 1) * D.cell; z += 10) for (let x = D.x0; x < D.x0 + (D.nx - 1) * D.cell; x += 10) {
        if (vrDist(x, z) > 420 || P.n7(x * 1.4, z * 1.4) < 0.6 || RB() < 0.35) continue;
        const dpt = seaY - (vrDist(x, z) < 470 ? chGround(x, z) : chFar(x, z)); if (dpt >= 1.2 && dpt <= 10) { RB(); RB(); } } }
      // the boats: a hull tapered to the bow, a cabin or a mast, a white wake behind (those under way); on water 6 m deep or more, 70-380 m off the road
      const boat = (x, z, rot, L, kind, wake) => { const g = scen.get(x, z), c = Math.cos(rot), sn = Math.sin(rot), y = seaY, Q = (u, v, h) => [x + c * u - sn * v, y + h, z + sn * u + c * v], W = L * 0.32, hull = kind === 1 ? [0.95, 0.95, 0.93] : [[0.86, 0.22, 0.16], [0.2, 0.36, 0.62], [0.95, 0.95, 0.93]][Math.floor(RB() * 3)];
        g.quadO(Q(-L / 2, -W / 2, 0.6), Q(L * 0.25, -W / 2, 0.6), Q(L * 0.25, W / 2, 0.6), Q(-L / 2, W / 2, 0.6), [0.78, 0.7, 0.56], Q(0, 0, -2));   // the deck
        g.triO(Q(L * 0.25, -W / 2, 0.6), Q(L / 2, 0, 0.7), Q(L * 0.25, W / 2, 0.6), [0.8, 0.72, 0.58], Q(0, 0, -2));
        for (const [a, b] of [[Q(-L / 2, -W / 2, 0.6), Q(L * 0.25, -W / 2, 0.6)], [Q(L * 0.25, -W / 2, 0.6), Q(L / 2, 0, 0.7)], [Q(L / 2, 0, 0.7), Q(L * 0.25, W / 2, 0.6)], [Q(L * 0.25, W / 2, 0.6), Q(-L / 2, W / 2, 0.6)], [Q(-L / 2, W / 2, 0.6), Q(-L / 2, -W / 2, 0.6)]])
          g.quadO([a[0], y - 0.1, a[2]], [b[0], y - 0.1, b[2]], [b[0], b[1], b[2]], [a[0], a[1], a[2]], hull, Q(0, 0, 0.3));   // the sides
        if (kind === 1) { const m = Q(0, 0, 0.6); cyl(g, m[0], m[1], m[2], 0.06, L * 1.1, 4, [0.86, 0.86, 0.84]); }   // a yacht's mast
        else { const cb = Q(-L * 0.1, 0, 0.6); box(g, cb[0], cb[1], cb[2], L * 0.3, 1.2, W * 0.7, rot, [0.94, 0.94, 0.92], [0.5, 0.52, 0.55], true); }   // the wheelhouse
        if (wake) { const wc = [0.9, 0.94, 0.95]; for (const sd of [-1, 1]) { const a = Q(-L / 2, sd * W * 0.3, 0.02), b = Q(-L / 2 - L * 2.8, sd * L * 1.1, 0.02), b2 = Q(-L / 2 - L * 2.8, sd * L * 0.8, 0.02); g.triO(a, b, b2, wc, [a[0], y - 3, a[2]]); g.triO(a, b2, b, wc, [a[0], y + 3, a[2]]); }
          const t0 = Q(-L / 2, -W * 0.25, 0.02), t1 = Q(-L / 2, W * 0.25, 0.02), t2 = Q(-L * 2.2, W * 0.15, 0.02), t3 = Q(-L * 2.2, -W * 0.15, 0.02); g.quadUp(t0, t1, t2, t3, [wc, wc, wc, wc]); }
        nBoat++; };
      for (let k = 0, tries = 0; k < 7 && tries < 400; tries++) { const s = sStart + RB() * (sFin - sStart), sd = 1, [x, z] = onSide(s, sd, 70 + RB() * 310);   // (the sea is on the right)
        if (seaY - chFar(x, z) < 6 || excluded(x, z)) continue; boat(x, z, RB() * TAU, 6 + RB() * 7, k === 3 ? 1 : 0, k % 3 !== 0); exclPush(x, z, 30); k++; }
      // cyclists resting on the lay-bys (the road is a favourite climb): bikes leaning on the wall, their riders beside them in bright kit; on the lay-by
      // before the finish a fruit stall (a generic one: an awning in stripes, crates of oranges, apples and melons) and a tour bus (no names on it)
      const kit = [[0.95, 0.85, 0.12], [0.2, 0.55, 0.85], [0.92, 0.3, 0.2], [0.15, 0.15, 0.17], [0.95, 0.95, 0.95], [0.3, 0.75, 0.4]];
      views.forEach((v, k) => { if (k % 3 !== 2) return;
        const hh = T.hd[v.i], c = Math.cos(hh), sn = Math.sin(hh), nx = T.nx[v.i] * v.sd, nz = T.nz[v.i] * v.sd, n = 2 + Math.floor(RB() * 3);
        for (let q = 0; q < n; q++) { const u = (q - n / 2) * 1.1 + (RB() - 0.5) * 0.3, bx = v.x + c * u + nx * (v.r - 1.3), bz = v.z + sn * u + nz * (v.r - 1.3), by = chGround(bx, bz), g = scen.get(bx, bz), col = kit[Math.floor(RB() * kit.length)];
          box(g, bx, by + 0.33, bz, 0.9, 0.06, 0.05, hh + PI / 2, col); box(g, bx, by, bz, 1.7, 0.66, 0.03, hh + PI / 2 + 0.12, [0.12, 0.12, 0.13]);   // (a frame on its two wheels, seen from above a dark line)
          person(bx - nx * 1.0 + (RB() - 0.5), bz - nz * 1.0 + (RB() - 0.5), RB() * TAU); }
      });
      { const v = views[views.length - 1], hh = T.hd[v.i], c = Math.cos(hh), sn = Math.sin(hh), nx = T.nx[v.i] * v.sd, nz = T.nz[v.i] * v.sd;
        const sx = v.x - c * (v.r - 2.5) + nx * 2, sz = v.z - sn * (v.r - 2.5) + nz * 2, sy = chGround(sx, sz), g = scen.get(sx, sz);
        box(g, sx, sy, sz, 2.6, 0.85, 1.2, hh, [0.55, 0.38, 0.22], [0.5, 0.34, 0.2], true);   // the stall: its table
        for (let k = 0; k < 6; k++) { const u = -1.0 + (k % 3) * 1.0, w0 = k < 3 ? -0.3 : 0.3, px = sx + c * u - sn * w0, pz = sz + sn * u + c * w0; box(g, px, sy + 0.85, pz, 0.8, 0.2, 0.5, hh, [[0.98, 0.55, 0.1], [0.86, 0.15, 0.12], [0.4, 0.66, 0.2], [0.98, 0.82, 0.2], [0.98, 0.55, 0.1], [0.75, 0.2, 0.3]][k], null, true); }   // crates of fruit
        for (let k = 0; k < 6; k++) { const u = -1.5 + k * 0.6 + 0.3, px = sx + c * u, pz = sz + sn * u; box(g, px, sy + 2.2, pz, 0.6, 0.06, 2.0, hh, k % 2 ? [0.95, 0.95, 0.92] : [0.2, 0.5, 0.36], null, true); }   // the awning in stripes
        for (const u of [-1.5, 1.5]) for (const w0 of [-0.9, 0.9]) box(g, sx + c * u - sn * w0, sy, sz + sn * u + c * w0, 0.06, 2.2, 0.06, hh, [0.6, 0.6, 0.62]);
        exclPush(sx, sz, 3); CR.block(sx, sz, 3.4, 2.2, hh); person(sx - nx * 1.4, sz - nz * 1.4, Math.atan2(nz, nx));
        const v2 = views[views.length - 3] || v, h2 = T.hd[v2.i], bx = v2.x + T.nx[v2.i] * v2.sd * 1.5, bz = v2.z + T.nz[v2.i] * v2.sd * 1.5, by = chGround(bx, bz), gb = scen.get(bx, bz), c2 = Math.cos(h2), s2 = Math.sin(h2);   // the tour bus
        box(gb, bx, by + 0.35, bz, 12, 2.9, 2.5, h2, [0.95, 0.95, 0.94], [0.88, 0.9, 0.92], true); box(gb, bx, by + 1.6, bz, 11.6, 1.0, 2.52, h2, [0.18, 0.26, 0.34], null, true); box(gb, bx, by + 0.5, bz, 12.02, 0.35, 2.52, h2, [0.15, 0.42, 0.68], null, true);
        for (const u of [-4, 3.8]) for (const w0 of [-1.2, 1.2]) box(gb, bx + c2 * u - s2 * w0, by, bz + s2 * u + c2 * w0, 1.0, 1.0, 0.3, h2, [0.08, 0.08, 0.09], null, true);
        exclPush(bx, bz, 7); CR.block(bx, bz, 12.4, 2.8, h2); }
      // the beach at Hout Bay (lc 4 near the start): sunshades, towels and people
      const RBe = rng(3071); let nb = 0;
      for (let k = 0; k < 900 && nb < 40; k++) { const x = P.st[0] + (RBe() - 0.5) * 560, z = P.st[1] + (RBe() - 0.5) * 560; if (vrLC(x, z) !== 4 || vrNear(x, z).dd < 4 || excluded(x, z)) continue;
        const y = chGround(x, z); if (y + base < 2.8) continue; const g = scen.get(x, z);
        if (nb % 3 === 0) { cyl(g, x, y, z, 0.03, 2.1, 4, [0.9, 0.9, 0.88]); cone(g, x, y + 2.0, z, 1.1, 0.45, 8, [[0.92, 0.3, 0.22], [0.98, 0.82, 0.2], [0.18, 0.5, 0.78], [0.95, 0.95, 0.93]][nb % 4], [0.95, 0.95, 0.93], 0); box(g, x + 0.9, y, z + 0.3, 1.8, 0.03, 0.8, RBe() * PI, [[0.2, 0.55, 0.82], [0.92, 0.42, 0.32], [0.98, 0.9, 0.5]][nb % 3]); }
        person(x + 1.4, z - 0.6, RBe() * TAU); nb++; }
    }

    /* ---- finish the meshes (the gulls over the sea: the render's flock, def.sea) ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    API.ownRnd(() => crg.addTo(sceneryGroup, stoneMat, true, true));   // (the crags, with the boulders' grain)
    fac.addTo(sceneryGroup, ouCutMat(new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), cut), true, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: chAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: chAtlas2(), emissive: 0x262626, emissiveMap: chAtlas2(), side: THREE.FrontSide }), true);   // (reflective sheeting: the boards and signs read in the cliffs' shade too)
    if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    /* the fynbos shrubs of the roadside bands (js/world-chase-bt15.js, -bt25.js, -bt71.js) were six-sided cones: from the camera behind
       the car pointed pyramids, all of one shape. Here each is a low rounded bush: a dark twiggy heart
       and all over it the leafy ends of its twigs, that lean out and break its outline (a closed shell read as a mossy stone), in
       three builds (round, wide and flat, taller) and sizes by its place. The silvery and grey ones are held down to the dusty olive-grey
       of the real leaves: in the sun they went a pale mint. One R() as the cone. */
    const chLeaf = col => { const k = Math.min(1, 0.45 / ((col[0] + col[1] + col[2]) / 3)); return [col[0] * k * 1.02, col[1] * k, Math.min(col[2] * k * 0.9, col[1] * k * 0.68)]; };
    const chBush = (g, x, y, z, w, h, col, R) => {
      const rot = R() * TAU, ix = Math.round(x * 7), iz = Math.round(z * 7), h0 = rpHash(ix, iz), h1 = rpHash(iz + 11, ix - 5), kind = h0 < 0.4 ? 0 : h0 < 0.75 ? 1 : 2;
      const pat = P.n7(x + 31, z) * 0.4 + P.n6(x, z) * 0.6, G = sstep(0.47, 0.62, pat); if (pat < 0.44 + 0.05 * h0) return;   // (in thickets with open sand between, where the verge's own plants stand too; one by one they lay in rows as round green buttons)
      w *= 1.05 + 0.5 * G; h *= 0.95 + 0.4 * G; const wv = w * (0.75 + h1 * 0.6), m = wv > 1.25 ? 5 : wv > 0.9 ? 4 : 3;
      const ww = w * (0.75 + h1 * 0.6) * (kind === 1 ? 1.25 : kind === 2 ? 0.85 : 1), hh = h * (kind === 1 ? 0.55 : kind === 2 ? 1.25 : 0.9) * (0.8 + h1 * 0.4);
      const c0 = chLeaf(col), sh = (k, q) => { const f = k * (0.84 + 0.32 * q); return [c0[0] * f, c0[1] * f, c0[2] * f]; }, inn = [x, y - 0.1, z];
      const nor = (p, u) => { const a = p[0] - x, b = (p[1] - y) * 1.3 + hh * u, c = p[2] - z, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
      const nB = m + 1, sm = m > 3 ? 1 : 0.8, ax = [x, y + hh * 0.7, z], ca = sh(0.72, h1), B = [];   // (the dark twiggy heart, low and mostly hidden)
      for (let i = 0; i < nB; i++) { const q = rpHash(ix + i * 3, iz - i), a = rot + (i + (q - 0.5) * 0.5) / nB * TAU, f = 0.62 + 0.2 * q; B.push([x + Math.cos(a) * ww * f, y - 0.08, z + Math.sin(a) * ww * f]); }
      for (let i = 0; i < nB; i++) { const p = B[i], q = B[(i + 1) % nB]; g.triON(p, ax, q, nor(p, 0.35), [0, 1, 0], nor(q, 0.35), inn, sh(0.45, h0), ca, sh(0.45, h1)); }
      // (the crown: leafy ends of twigs all over the dome, each narrow at its stem and wide and uneven at its end; pointed blades in rings read as a star from above)
      const n = m * (LOD.tier > 1 ? 7 : 4), bw = LOD.tier > 1 ? 0.17 : 0.23;
      for (let i = 0; i < n; i++) {
        const q = rpHash(ix + 13 * i + n, iz - 9 * i), p = rpHash(iz + 17 * i, ix + 3 * i), t = Math.sqrt((i + 0.6) / n), a = rot + i * 2.4 + (q - 0.5) * 0.8, c = Math.cos(a), s = Math.sin(a), a0 = ww * 0.5 * t, a1 = ww * (0.14 + 0.8 * t) * (0.84 + 0.32 * p), b = ww * bw * (0.8 + 0.6 * q) * sm;
        const dm = hh * Math.sqrt(1 - 0.84 * t * t), yb = y + dm * (0.86 + 0.34 * q), A = [x + c * a1 - s * b, yb + hh * 0.12 * (p - 0.5), z + s * a1 + c * b], B1 = [x + c * a1 * 0.86 + s * b, yb - hh * 0.1 * p, z + s * a1 * 0.86 - c * b], F = [x + c * a0, y + dm * 0.5, z + s * a0];
        g.triON(F, A, B1, nor(F, 0.7), nor(A, 0.7), nor(B1, 0.7), [x, y - 3, z], sh(0.42, q), sh(1.12, p), sh(0.86, q)); }
    };
    /* the restio tufts of the same bands were five-sided cones, brown pyramids from above: a clump of thin stems that lean out from one
       root, each of its own length, dark at the root and straw at the tip. One R() as the cone */
    const chSnop = (g, x, y, z, w, h, col, R) => {
      const rot = R() * TAU, ix = Math.round(x * 7), iz = Math.round(z * 7), n = LOD.tier > 1 ? 17 : 8, under = [x, y - 3, z], c0 = chLeaf(col), lo = [c0[0] * 0.55, c0[1] * 0.58, c0[2] * 0.52];
      if (P.n7(x + 31, z) * 0.4 + P.n6(x, z) * 0.6 < 0.4 + 0.14 * rpHash(ix + 3, iz + 8)) return; w *= 1.18;   // (round the same thickets, the others fuller)
      for (let i = 0; i < n; i++) { const q = rpHash(ix + 5 * i, iz - i), p = rpHash(iz - 3 * i, ix + i), a = rot + i * 2.4 + (q - 0.5) * 0.9, c = Math.cos(a), s = Math.sin(a), b = w * (n > 8 ? 0.055 : 0.09) * (0.8 + 0.5 * q), l = w * (0.12 + 0.72 * p * p + 0.1 * q), f = 0.95 + 0.35 * q, u = [c * 0.45, 0.87, s * 0.45], hi = i & 1 ? [0.56 * f, 0.47 * f, 0.3 * f] : [c0[0] * f * 1.2, c0[1] * f * 1.15, c0[2] * f * 1.1];
        g.triON([x - s * b, y - 0.04, z + c * b], [x + s * b, y - 0.04, z - c * b], [x + c * l, y + h * (1.35 - 0.55 * p), z + s * l], u, u, u, under, lo, lo, hi); }
    };
    // the soft patches of sand and litter of the same bands are not built: smooth, without a grain of their own, they lay as blurred smudges over the painted ground, which has its own sand and
    // litter now. Each still takes its eight draws, so everything else stays in its place
    const chNoTla = () => ({ add: (gH, x, z, r, c, R) => { for (let q = 0; q < 8; q++) R(); }, done() {} });
    if (World.ext && World.ext.goreRob) { const BT = API.chaseBt, fs0 = BT && BT.fadeSoil; if (BT) { BT.bush = chBush; BT.snop = chSnop; if (fs0) BT.fadeSoil = chNoTla; }
      try { World.ext.goreRob({ excluded, root, out }, 'chapman', { gH: chGround, slope: chSlope, bad: (x, z) => sea(x, z) || vrLC(x, z) === 4 || carpetAt(x, z) > 0.35 }); } finally { if (BT) { BT.bush = BT.snop = null; BT.fadeSoil = fs0; } } }   // (the roadside ground for the chase camera: js/world-chase-bt15.js)
    /* ---- the night (the game's night is the same on every track: a dark sky and a weak moon overhead, js/render.js; this road has no street lamps, so it was all but black): a
       low moon over the open ocean west of the bay, the track's own light. It lights the cuts and the mountain's faces, which look out to sea, and glints on the water (the sea's
       Phong material); none by day (its strength follows the night: the fog's colour, the game's own measure of the hour), fainter under the rain's overcast (the cloud shadows'
       strength, which the rain takes away). The plaza's lamps come on with it ---- */
    // the plaza's pool of light laid on the drawn verge and the fillets at its foot (js/world-chase-bt15.js), which stand up to 0.6 m over the ground's own height and cut its edge
    // into teeth round the booths: once, the first time it is lit (the fillets are made last); each point is lifted to the highest triangle over it, by 1 m at most
    const chLay = (m, root) => { const G = m.geometry, P = G.attributes.position, y = Float32Array.from({ length: P.count }, (_, i) => P.getY(i)), top = y.slice(), v = new THREE.Vector3(), B = new Map(), key = (x, z) => Math.floor(x / 2) * 65536 + Math.floor(z / 2);
      for (let i = 0; i < P.count; i++) { const k = key(P.getX(i), P.getZ(i)); if (B.has(k)) B.get(k).push(i); else B.set(k, [i]); }
      G.computeBoundingBox(); const bb = G.boundingBox, q = new Float64Array(9);
      root.updateMatrixWorld(true);
      root.traverse(o => { if (!o.isMesh || (o.name !== 'chVerge' && o.name !== 'rob' && o.parent.name !== 'rob')) return; const g = o.geometry, a = g.attributes.position, ix = g.index, n = ix ? ix.count : a.count;
        if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox.clone().applyMatrix4(o.matrixWorld).intersectsBox(new THREE.Box3(new THREE.Vector3(bb.min.x, -1e4, bb.min.z), new THREE.Vector3(bb.max.x, 1e4, bb.max.z)))) return;
        for (let t = 0; t + 2 < n; t += 3) { for (let k = 0; k < 3; k++) { v.fromBufferAttribute(a, ix ? ix.getX(t + k) : t + k).applyMatrix4(o.matrixWorld); q[k * 3] = v.x; q[k * 3 + 1] = v.y; q[k * 3 + 2] = v.z; }
          const x0 = Math.min(q[0], q[3], q[6]), x1 = Math.max(q[0], q[3], q[6]), z0 = Math.min(q[2], q[5], q[8]), z1 = Math.max(q[2], q[5], q[8]);
          if (x1 < bb.min.x || x0 > bb.max.x || z1 < bb.min.z || z0 > bb.max.z) continue;
          const D = (q[5] - q[8]) * (q[0] - q[6]) + (q[6] - q[3]) * (q[2] - q[8]); if (Math.abs(D) < 1e-6) continue;
          for (let X = Math.floor(x0 / 2); X <= Math.floor(x1 / 2); X++) for (let Z = Math.floor(z0 / 2); Z <= Math.floor(z1 / 2); Z++) for (const i of B.get(X * 65536 + Z) || []) { const x = P.getX(i) - q[6], z = P.getZ(i) - q[8];
            const l0 = ((q[5] - q[8]) * x + (q[6] - q[3]) * z) / D, l1 = ((q[8] - q[2]) * x + (q[0] - q[6]) * z) / D, l2 = 1 - l0 - l1; if (l0 < -1e-3 || l1 < -1e-3 || l2 < -1e-3) continue;
            const h = l0 * q[1] + l1 * q[4] + l2 * q[7] + 0.06; if (h > top[i] && h < y[i] + 1) top[i] = h; } } });
      for (let i = 0; i < P.count; i++) P.setY(i, top[i]); P.needsUpdate = true; };
    { const moon = new THREE.DirectionalLight(0xb8c4e2, 0); moon.position.set(-117, 52, -57); moon.name = 'chMoon'; root.add(moon); out.dyn.moon = moon;   // (west by north-west, 22 degrees up: the road's sea side looks between west and north here, so all its cuts but the one at 1.2 km face it)
      const mf = new THREE.DirectionalLight(0x8ea6e8, 0); mf.position.set(104, 58, 66); mf.name = 'chMoonFill'; root.add(mf);   // (that one, by night: the moonlight thrown back by the bay and the slopes across it, a third of the moon's own)
      const prev = out.dyn.afterCam, fc = new THREE.Color();
      let dark = false, cut = LOD.tier > 1;
      out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car);
        if (cut) { cut = false; chRecut(root, Infinity, m => m.name === 'roadwear'); chRecut(root, Infinity, m => m.name === 'ao', chAlong(T));
          root.traverse(m => { if (m.name !== 'ao') return; m.userData.reach = 260; const M = m.material, f = M.onBeforeCompile;   // (the shade at the feet of things faded out from 180 m to 260 m: a strip of a metre is two or three pixels there, and it was drawn for the whole slope)
            M.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('( 1.0 - fogFactor )', '( 1.0 - fogFactor ) * ( 1.0 - smoothstep( 180.0, 260.0, fogDepth ) )'); }; M.customProgramCacheKey = () => 'aoFootCh'; M.needsUpdate = true; });
          chSparse(root, out); chRange(root, scene, out); }   // (the worn asphalt and the shade at the feet of things, laid by World after this file: some hundred triangles a piece)
        const f = scene.fog && scene.fog.color; if (!f) return;
        const h = fc.copy(f).getHex(), m = Math.max(h >> 16 & 255, h >> 8 & 255, h & 255) / 255, nk = sstep(0.3, 0.1, m), cl = out.dyn.clouds, rk = cl && cl.k0 > 0 ? 1 - cl.K.value / cl.k0 : 0;
        moon.intensity = 0.5 * nk * (1 - 0.35 * rk) + 0.4 * Math.max(0, 1 - 2 * nk) * (1 - 0.6 * rk); mf.intensity = 0.24 * nk * (1 - 0.1 * rk);
        if (nk > 0.25) { moon.color.setHex(0xb8c4e2); moon.position.set(-117, 52, -57); } else { moon.color.setHex(0xf0ece4); moon.position.set(92, 46, 60); }   // (by day the light thrown back by the sky and the bright sea, against the sun's own side: the cuts turned away from the sun were blue-black)
        if (LOD.tier > 1 && (nk > 0.5) !== dark) { dark = nk > 0.5; root.traverse(m => { if (m.isMesh && m.name === 'chSkin') m.castShadow = !dark; if (dark && m.isMesh && m.castShadow && m.userData.rob) m.castShadow = !(m.userData.cast = true); else if (!dark && m.userData.cast) m.castShadow = true; }); }   // (by night the low moon would lay the wall's shadow over the whole verge, quite black; and the shadows of the tufts at the roadside, which nobody sees in the dark, were three to five draw calls)
        out.dyn.seaNight(nk); if (out.dyn.foam) out.dyn.foam.color.setScalar(1 - 0.72 * nk);   // (the foam is unlit: by night it glowed)
        const tn = out.dyn.tollNight; if (tn) { tn.visible = nk > 0.02; if (tn.visible && !tn.userData.laid) { tn.userData.laid = true; chLay(tn, root); } tn.material.color.setScalar(nk);
          const lm = out.dyn.tollLamps, q = out.dyn.tunnel.mat.opacity; lm.visible = tn.visible && q > 0.2; lm.material.opacity = nk * q; } }; }
    if (!opts.tier) {   // (the phones' tier: the verge's tufts (chunks of 256 m) farther than ROB_R m from the camera aren't drawn: a tuft of half a metre is 2-3 px high there. A car turned back on the
      // straightest stretch, at 1500 and 1550 m, had fifty such chunks and over 900 thousand vertices in view)
      const ROB_R = 200, v = new THREE.Vector3(), prev = out.dyn.afterCam; let L = null, seen = -1;
      out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car);
        if (!L || seen !== out.root.children.length) { seen = out.root.children.length; const old = new Map((L || []).map(o => [o.m, o])); L = []; out.root.traverse(m => { if (!m.isMesh || !m.userData.rob) return; if (old.has(m)) { L.push(old.get(m)); return; }
          if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); m.updateWorldMatrix(true, false); const c = m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); L.push({ m, x: c.x, z: c.z, R: (ROB_R + m.geometry.boundingSphere.radius) ** 2, off: false }); }); }
        v.setFromMatrixPosition(cam.matrixWorld);
        for (const o of L) { const far = (o.x - v.x) ** 2 + (o.z - v.z) ** 2 > o.R; if (far) { if (o.m.visible) { o.m.visible = false; o.off = true; } } else if (o.off) { o.m.visible = true; o.off = false; } } };
    }
    root.traverse(m => { if (m.isMesh && m.userData.rob && m.material.vertexColors && !m.material.transparent) m.material = pMat; });   // (the bands' plants with the leaves of this track's own: theirs is the same material without them)
    if (opts.tier > 1) API.ownRnd(() => { const al = chAlong(T);
      chRecut(root, 400, m => m.userData.rob && !m.material.transparent, al); chRecut(root, 500, m => m.userData.rob && m.material.transparent);   // (the roadside layers, World.ext.goreRob: every pass had meshes of its own, 256 m)
      chRecut(root, 700, m => m === farLand); chRecut(root, 480, m => m.material === lMat); chRecut(root, 330, m => m.material === sMat || m.material === aMat && m.name !== 'chMouth' || m.name === 'chSkin', al); chRecut(root, 400, m => m.name === 'chVerge', al);   // (the edge lines, the shoulders, the asphalt, the wall and its foot, 120 m each. chMouth: a piece of road with a side road's mouth in it stays as laid: in a bigger piece the side road is too much of it, and js/world-cesta.js, which looks at the whole piece, then takes it for no road and lays no wear)
      chRecut(root, 240, m => m.name === 'chCarpet' && m.geometry.index.count < 20000); chRecut(root, 420, m => m.material === matV, al);   // (the plants' carpets by the road; houses, posts, boats: a few thousand vertices a piece, drawn twice where they throw a shadow)
      chHide(root, out, [tMat, gMat], [tMat, gMat, aMat, lMat, sMat, matV]); });
    API.ownRnd(() => chJoin(out.ground, LOD.tier > 1 ? [5, 8] : [1, 2], tileS));   // (after the overhangs' ledges: World's own numbers, the seeded race as it was)
    // the verge and then the hills are drawn last of everything solid: their shaders cost the most, and what stands before them (walls, bushes, cars, the road) then hides them first
    root.traverse(m => { if (m.isMesh && m.name === 'chVerge') m.renderOrder = 1; }); for (const m of out.ground.children) if (m.isMesh) m.renderOrder = 2;
    SK.C = [[], []]; SK.of = [[], []];
    out.stats = { carpet: nCarpet, plants: nPlants, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, walls: +(nWall / (2 * N)).toFixed(3), parapet: nRail, nets: nNet, views: views.length, baboons: nBab, kelp: nKelp, boats: nBoat, overhangs: nOver, faces: { len: Math.round(SK.len), idx: SK.idx }, sideRoads: out.stubStats.n, osm: osmStats };   // (read by the tests)
    return out;
  }

  World.ext.chapman = (scene, tex, opts) => buildChapman(scene, tex, opts);
})();
