/* =========================================================================
   WORLD — Killar (theme 'killar'): its own builder (World.ext.killar). It is a copy of the Uncompahgre Gorge's builder (js/world-uncompahgre.js: the cliff road
   on a shelf, the creeks, the headframes and the signs), with the Himalaya's look added behind UNK (grey schist, the gravel road, stone houses with tin roofs,
   its own signs, prayer flags and animals). Uncompahgre is a test track (frozen since 6. 11. 2026), so Killar has its own copy and the original stays as it was;
   when the test tracks are deleted, this file is the builder that is left. What it uses of World comes from World.api: the helpers bound here once, the state
   that changes as API.<name>, the track being built and its theme (LOD, T) copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const KL_V = new WeakMap(), KL_FAR = { configurable: true, enumerable: true, get() { return undefined; }, set(V) { Object.defineProperty(this, 'irFar', { configurable: true, enumerable: true, writable: true, value: KL_V.get(this)(V) }); } };   // (an accessor that holds nothing of the world: V8 keeps it in the shape of `out`, shared by all the tracks, docs/nestabilni-testi.md, 51)
  const {
    CAN, Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, brookMat, caCar, caCondors, caNear, clamp, cone, crowdCtx, crowdFinish, crowdPut,
    crowdRun, cyl, gable, ico, lerp, ouCutMat, ouRod, pkGroundMat, propFloorTable, puff, rng, roadsideProps, rock, rpHash, sstep, starCone,
    stubExcl, stubGeo, stubProps, stubVerge, tuftGeo, tuftWindMat, valueNoise2, vary, vrDem, vrDist, vrFar, vrGritTex, vrLC, vrLCf, vrNear,
    vrPrep, vrStubH, vrWater, parkOn, ownRnd
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push((other) => {   // (klRM's materials hold the whole world they are from: not through the other tracks; nor the creeks' and drops' tables)
    ({ LOD, T } = API); klRM.length = 0; klRn = false; UNW = UNC = null;
    if (other) { klGT = klCT = klPT = klVT = klBT = null; if (ukNetT) { ukNetT.dispose(); ukNetT = null; } }   // (nor the pictures' pixels: with the same track again they are still here)
  });

  /* ================= UNCOMPAHGRE (theme 'uncompahgre') =================
     The Uncompahgre Gorge (Colorado): U.S. Route 550 south of Ouray, the Million Dollar Highway, on a shelf cut into the cliffs of the San Juan
     Mountains above the drop to the river, no guard rails. Built on Vršič's corridor (vrPrep and the terrain helpers read the same forms: def.dem,
     def.lc, def.lakes, def.bridges, def.bld) and Los Caracoles' height blend (caNear), with a look of its own: on the drops (def.drops, Track.dropAt)
     the ground falls away steeply right past the shoulder (unH), the cliffs of grey quartzite streaked with rust and iron-red, spruce and fir
     forest with groves of aspen (green in summer, gold in autumn: the world is painted for the season, UNS, as Vršič), the streams down in the gorge
     and Bear Creek Falls under the bridge (def.creeks, def.falls: Spa's flowing water), the little rock tunnel and the Riverside snow shed (def.galleries:
     their roofs fade while the followed car is inside), the old mines (def.mines: generic timber buildings, a headframe and the orange tailings),
     yellow warning signs and chevrons, the closed road's queue at both ends. */
  let UNS = 'summer';                          // the season the world is painted in ('summer' or 'autumn': buildUncompahgre, from opts.season; winter: the autumn look, snowed over)
  let UNK = false;                             // Killar (theme 'killar'): the same builder with the Himalaya's look (grey schist, the gravel road, stone houses with tin roofs, its own signs and animals)
  const UNCOL = [0, 0, 0];
  let UNW = null;                              // per road sample and side ([0] left, [1] right): how much of a drop is there (0..1, eased over ~24 m)
  let UNC = null;                              // the creeks' courses for their beds: { L: [{ hw, x, z, y }] (3 m steps, y the water's level, falling downstream), cells: 16 m hash of [creek, step] }
  const UNCQ = { d: 1e9, y: 0, hw: 0 };
  function unCreekAt(x, z) {   // the nearest creek within its bed's reach: lateral distance, water level and half width there (UNCQ; d 1e9: none)
    UNCQ.d = 1e9; const L = UNC.cells.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)); if (!L) return UNCQ;
    for (let q = 0; q < L.length; q += 2) { const C = UNC.L[L[q]], k = L[q + 1], ax = C.x[k], az = C.z[k], bx = C.x[k + 1], bz = C.z[k + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), px = ax + dx * t - x, pz = az + dz * t - z, d = Math.sqrt(px * px + pz * pz);
      if (d < UNCQ.d) { UNCQ.d = d; UNCQ.y = C.y[k] + (C.y[k + 1] - C.y[k]) * t; UNCQ.hw = C.hw; } }
    return UNCQ;
  }
  let UNF = null;                              // Bear Creek Falls: where the creek drops off below the bridge ({ x, z: the lip, dx, dz: out over the gorge, y: the lip's height })
  function unH(x, z) {   // terrain height (as caH; on a drop the ground falls at ~62 degrees from the edge of the shoulder down to the real terrain)
    const n = caNear(x, z), i = n.i, dd = n.dd; let h;
    if (i < 0) h = vrFar(x, z);
    else {
      const hr = n.h - 0.3, f = vrFar(x, z); h = dd <= 1 ? hr : lerp(hr, f, sstep(1, 42, dd));
      if (UNW) { const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], w = UNW[lat > 0 ? 1 : 0][i];
        if (w > 0 && dd > 0) { const fk = UNK ? f - 14 * sstep(1, 16, dd) * (1 - sstep(24, 56, dd)) : f;   // (Killar: the shelf cut deeper into the mountainside, the cliff below it higher)
          const q = UNC && fk < f ? unCreekAt(x, z) : null, lo = q && q.d < q.hw + 24 ? Math.max(fk, lerp(Math.min(f, q.y), fk, sstep(q.hw + 9, q.hw + 24, q.d))) : fk;   // (but never below a creek there: it runs along the gorge's lowest line)
          h = lerp(h, Math.min(h, Math.max(lo, T.hy[i] - 0.35 - 2.75 * Math.max(0, dd - 0.15))), w); } }
    }
    if (UNC && (i < 0 || dd > 7)) { const q = unCreekAt(x, z); if (q.d < q.hw + 7) {   // a creek's bed: a shallow bowl under the water, the banks rising to the slope over 7 m
      const dep = 0.3 + 0.05 * q.hw * 2, t = q.d < q.hw ? q.y - dep * (1 - (q.d / q.hw) * (q.d / q.hw)) : lerp(q.y + 0.04, h, sstep(q.hw, q.hw + 7, q.d)); h = Math.min(h, lerp(h, t, i >= 0 ? sstep(7, 12, dd) : 1)); } }   // (none right by the road: the culverts)
    if (UNF) { const F = UNF, a = (x - F.x) * F.dx + (z - F.z) * F.dz, b = Math.abs((x - F.x) * F.dz - (z - F.z) * F.dx);   // the falls' slot: a narrow, ragged ravine from the lip, widening down to the pool and on
      if (a > -5 && a < 36) { const wd = 2.4 + 0.3 * Math.max(0, a) + (API.VR.n6(x, z) - 0.5) * 3.2; if (b < wd + 7) { const f = vrFar(x, z), bed = Math.max(f - 1.5, F.y - 1 - 34 * sstep(1.2, 5, a)) + Math.max(0, a - 20) * 0.55;
        h = Math.min(h, lerp(bed, h, clamp(sstep(wd, wd + 6, b) + sstep(-0.5, -4.5, a), 0, 1))); } } }
    const pads = API.VR.pads; for (let k = 0; k < pads.length; k++) { const p = pads[k], d = Math.hypot(x - p.x, z - p.z), pb = p.b || 12; if (d < p.r + pb) h = lerp(p.h, h, sstep(p.r, p.r + pb, d)); }   // level plots: the car parks, the mines
    for (const b of API.VR.gul) {   // the creek's bed under the bridge (as vrH)
      if (i < 0 || Math.abs(i - b.i) * T.ds > b.half + 30) continue;
      const dx = x - b.x, dz = z - b.z, al = Math.abs(dx * b.tx + dz * b.tz), lat = Math.abs(dx * b.nx + dz * b.nz);
      if (al < b.half + 14 && lat < 60) h = Math.min(h, lerp(h, b.y, sstep(60, 22, lat)) + Math.max(0, al - b.bw / 2) * 1.2);
    }
    if (i >= 0) h = Math.min(h, n.env);
    if (API.STG) h = vrStubH(x, z, h, i >= 0 ? dd : 999);   // the side roads: the ground levelled under them
    return h;
  }
  function unGH(i, j) {   // terrain height at grid vertex (i, j), computed once (VR.G: the same grid as Vršič's)
    const G = API.VR.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i; let h = G.h[k];
    if (h !== h) { h = G.h[k] = unH(G.x0 + i * VRC, G.z0 + j * VRC); G.dd[k] = CAN.i >= 0 ? CAN.dd : 999; (G.rh || (G.rh = new Float32Array(G.nx * G.nz)))[k] = CAN.i >= 0 ? CAN.h - h : 0; }
    return h;
  }
  function unDeep(k) { return API.VR.G.rh ? API.VR.G.rh[k] : 0; }   // how far below the road around a grid vertex lies (the gorge's shade: unTileGeo)
  function unGround(x, z) {   // height of the terrain mesh surface (the same two triangles per cell as the tiles)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (u + v <= 1) { const a = unGH(i, j); return a + u * (unGH(i + 1, j) - a) + v * (unGH(i, j + 1) - a); }
    const d = unGH(i + 1, j + 1); return d + (1 - u) * (unGH(i, j + 1) - d) + (1 - v) * (unGH(i + 1, j) - d);
  }
  function unSlope(x, z) { const a = unGround(x - 2.5, z), b = unGround(x + 2.5, z), c = unGround(x, z - 2.5), d = unGround(x, z + 2.5); return Math.hypot(b - a, d - c) / 5; }
  function unSnow(x, z, A, ny, sz) {   // how much snow lies at (x, z): old patches on the shady (north-facing: sz < 0) slopes from ~3450 m in summer, the first
    // snow of the autumn from ~3250 m (lower on the north faces), off the steepest faces; and what WorldCover maps as snow (lc 6)
    const P = API.VR, au = UNS !== 'summer', line = (au ? 3330 : 3620) + 260 * clamp(sz * 2.2, -1, 1) + (P.c4(x, z) - 0.5) * 200;
    const k = sstep(line, line + 140, A) * sstep(0.45, 0.72, ny) * sstep(0.4, 0.66, P.c5(x, z) + 0.3 * sstep(line, line + 400, A));
    return Math.max(k, UNK ? 0 : vrLCf(x, z, 6) * sstep(0.32, 0.6, ny));   // (Killar: WorldCover's three lone snow cells at ~2400 m, among grass and scree, are its mistakes: scree in unCol)
  }
  function unCol(x, z, h, ny, sz, dd, sx) {   // ground colour (times the grey grit map): the forest floor under the spruce (lc 1: dark, needles and moss), mountain
    // meadows (lc 0: green in summer, straw and russet in autumn), willow scrub (lc 2), the rock and scree (lc 4) and the cliffs: grey quartzite and slate
    // streaked with rust, iron-red and ochre (the iron oxides of the San Juans), banded on the steep faces; the snow; a gravel verge by the road
    const P = API.VR, A = h + P.D.base, m = P.c1(x, z), q = P.c2(x, z), r = P.c3(x, z), f = P.n4(x, z), au = UNS !== 'summer';
    const fo = vrLCf(x, z, 1), gr = vrLCf(x, z, 0), sh = vrLCf(x, z, 2), ro = vrLCf(x, z, 4) + (UNK ? vrLCf(x, z, 6) : 0), se = vrLCf(x, z, 3);
    let R = UNK ? 0.42 : 0.41, G = UNK ? 0.405 : 0.4, B = UNK ? 0.355 : 0.4;   // grey quartzite and slate (Killar: the ratios of the bare ground in the Sentinel-2 scenes of js/world-realizem5.js, G/R 0.95-1.01, B/R 0.83-0.88)
    const kr = UNK ? 0.25 : 1, rust = sstep(0.58, 0.86, m) * kr, red = sstep(0.64, 0.88, q) * (1 - 0.5 * rust) * kr, dark = sstep(0.52, 0.8, r);
    R = lerp(R, 0.5, rust * 0.75); G = lerp(G, 0.38, rust * 0.75); B = lerp(B, 0.29, rust * 0.75);   // (rust and iron-red, not too pink under the warm grit)
    R = lerp(R, 0.46, red * 0.7); G = lerp(G, 0.32, red * 0.7); B = lerp(B, 0.26, red * 0.7);
    R = lerp(R, UNK ? 0.3 : 0.29, dark * 0.8); G = lerp(G, 0.29, dark * 0.8); B = lerp(B, UNK ? 0.26 : 0.31, dark * 0.8);
    const och = sstep(0.66, 0.88, P.c4(x * 1.3, z * 1.3)) * (1 - dark) * (UNK ? 0.5 : 1); R = lerp(R, 0.62, och * 0.4); G = lerp(G, 0.5, och * 0.4); B = lerp(B, 0.32, och * 0.4);
    R += (f - 0.5) * 0.1; G += (f - 0.5) * 0.095; B += (f - 0.5) * 0.09;
    const st = sstep(0.8, 0.5, ny);   // the steep faces: rock in bands along the height, streaked with rust down the fall line
    if (st > 0) { const band = 0.5 + 0.5 * Math.sin(A / 5.5 + P.c2(x * 0.4, z * 0.4) * 7), k = 0.78 + 0.24 * band, sk = sstep(0.55, 0.85, P.n3(x * 2.4 + z * 0.3, A * 0.05)) * 0.5;
      if (UNK) { R = lerp(R, 0.47 * k + rust * 0.1 + red * 0.06 + sk * 0.09, st); G = lerp(G, 0.41 * k + rust * 0.03 + sk * 0.045, st); B = lerp(B, 0.375 * k + rust * 0.01 + sk * 0.03, st); }   // (Killar: the grey-brown of the rocks by the road; the user's decision of 23. 12. 2026)
      else { R = lerp(R, 0.38 * k + rust * 0.12 + red * 0.08 + sk * 0.14, st); G = lerp(G, 0.37 * k + rust * 0.03 + sk * 0.05, st); B = lerp(B, 0.37 * k, st); } }
    const veg = 1 - st * 0.8;
    const mg = Math.min(1, gr + ro * 0.5 * sstep(24, 4, dd)) * veg * (0.75 + 0.25 * P.n2(x * 1.7, z * 1.7));   // meadows (and the grassy verges in WorldCover's bare strip along the road itself)
    if (au) { R = lerp(R, 0.6 + (m - 0.5) * 0.12, mg); G = lerp(G, 0.52 + (q - 0.5) * 0.08, mg); B = lerp(B, 0.33, mg); }
    else if (UNK) { R = lerp(R, 0.32 + (m - 0.5) * 0.12, mg); G = lerp(G, 0.42 + (q - 0.5) * 0.08, mg); B = lerp(B, 0.19, mg); }   // (Killar: the slopes of the Pangi Valley, a drier olive green)
    else { R = lerp(R, 0.31 + (m - 0.5) * 0.1, mg); G = lerp(G, 0.45 + (q - 0.5) * 0.08, mg); B = lerp(B, 0.19, mg); }
    const ff = fo * veg; R = lerp(R, UNK ? 0.31 : au ? 0.36 : 0.3, ff); G = lerp(G, UNK ? 0.355 : au ? 0.32 : 0.33, ff); B = lerp(B, UNK ? 0.19 : 0.2, ff);   // the forest floor (in autumn the aspens' leaves on it)
    R = lerp(R, au ? 0.58 : 0.4, sh * veg * 0.7); G = lerp(G, au ? 0.42 : 0.45, sh * veg * 0.7); B = lerp(B, 0.24, sh * veg * 0.7);
    R = lerp(R, 0.55 + rust * 0.08, ro * 0.35 * (1 - st)); G = lerp(G, 0.52, ro * 0.35 * (1 - st)); B = lerp(B, UNK ? 0.46 : 0.48, ro * 0.35 * (1 - st));   // the scree: paler
    R = lerp(R, 0.62, se * 0.5); G = lerp(G, 0.6, se * 0.5); B = lerp(B, 0.56, se * 0.5);
    const sn = unSnow(x, z, A, ny, sz); R = lerp(R, 1.02, sn); G = lerp(G, 1.04, sn); B = lerp(B, 1.09, sn);
    if (dd < 4 && !UNK) { const t = sstep(4, 0.5, dd) * 0.5 * (1 - sn); R = lerp(R, 0.52, t); G = lerp(G, 0.5, t); B = lerp(B, 0.46, t); }   // (the gravel verge; Killar: none, the meadow up to the road's edge: the user's decision of 9. 11. 2026 at ~22.17)
    UNCOL[0] = R; UNCOL[1] = G; UNCOL[2] = B; return UNCOL;
  }
  function unGN(x, z) {   // the drawn ground's own normal there (Killar's verge takes the terrain's light: no seam beside the road)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, nx = -(unGH(ii + 1, jj) - unGH(ii - 1, jj)) / (2 * VRC), nz = -(unGH(ii, jj + 1) - unGH(ii, jj - 1)) / (2 * VRC), l = w / Math.hypot(nx, 1, nz); o[0] += nx * l; o[1] += l; o[2] += nz * l; }
    const l = Math.hypot(o[0], o[1], o[2]); return [o[0] / l, o[1] / l, o[2] / l];
  }
  function unGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in unTileGeo)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = unGH(ii, jj);
      const nx = -(unGH(ii + 1, jj) - unGH(ii - 1, jj)) / (2 * VRC), nz = -(unGH(ii, jj + 1) - unGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = unCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, nz / l, G.dd[jj * G.nx + ii], nx / l);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  /* ================= KILLAR, the ground (25. 12. 2026) =================
     World's grit (js/world-pikes.js) has 8 cm a texel, so by the road it read as soft lumps of one colour. Here, in the same material: on the flat ground dust with angular
     slabs of slate between clumps of dry grass (klGround: 1.25 cm a texel, two turned copies, so no repeat shows), where the cover is scree more stone, by the road the road's own
     gravel, ragged into the meadow ('steep' below 0: the shoulder's edge -1); on the steep faces the layers, blocks and cracks of schist (klCliff), from the side, not stretched
     (the user's decision of 23. 12. 2026), in the colour of the roadside rocks. Lit by the sun over their heights. No vertices of its own */
  let klGT = null, klCT = null, klPT = null;
  const klPat = () => klPT || (klPT = klPattern(256));
  function klPack(S, F) {   // S x S texels of four channels (F: their values 0-255), repeating; r and b scaled to a mean of a half (so the far copies keep the ground's colour)
    const D = new Uint8Array(S * S * 4);
    for (let c = 0; c < 4; c++) { const A = F[c]; let k = 1; if (!(c & 1)) { let q = 0; for (let i = 0; i < A.length; i++) q += A[i]; k = 127.5 * A.length / Math.max(q, 1); } for (let i = 0; i < A.length; i++) D[i * 4 + c] = clamp(Math.round(A[i] * k), 0, 255); }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
  }
  function klDraw(S, base) {   // a grey canvas, its shapes repeated over the edges
    const e = document.createElement('canvas'); e.width = e.height = S; const c = e.getContext('2d', { willReadFrequently: true }); c.fillStyle = klGrey(base, 1); c.fillRect(0, 0, S, S); c.lineCap = 'round';
    return { c, read: () => { const d = c.getImageData(0, 0, S, S).data, A = new Float32Array(S * S); for (let i = 0; i < A.length; i++) A[i] = d[i * 4]; return A; } };
  }
  const klGrey = (v, a) => 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',' + a + ')';
  function klWrap(S, x, y, R, f) { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) if (x + u > -R && x + u < S + R && y + v > -R && y + v < S + R) f(x + u, y + v); }
  function klGround() {   // 6.4 x 6.4 m: r dust and slate, g the stones' height, b dry grass, a its clumps' height
    if (klGT) return klGT;
    const S = 512, r = rng(5711), T0 = klDraw(S, 120), H0 = klDraw(S, 0), G0 = klDraw(S, 92), Q0 = klDraw(S, 0), t = T0.c, h = H0.c, g = G0.c, q = Q0.c;
    const path = (c, P, x, y, m) => { c.beginPath(); for (let k = 0; k < P.length; k++) (k ? c.lineTo(x + P[k][0] * m, y + P[k][1] * m) : c.moveTo(x + P[k][0] * m, y + P[k][1] * m)); c.closePath(); };
    const slab = (R, x, y) => {   // an angular slab, R texels its half length: a dark foot, a face with an edge of another tone, the layers along it
      const n = 4 + (r() * 3 | 0), a0 = r() * TAU, sq = 0.45 + r() * 0.4, ca = Math.cos(a0), sa = Math.sin(a0), P = [], tone = 104 + r() * 92, top = Math.min(255, 78 + R * 6 + r() * 50), tl = r() * TAU, cut = r() * n | 0, e = tone + (r() - 0.4) * 62, ly = [r(), r(), r()];
      for (let k = 0; k < n; k++) { const a = (k + 0.1 + r() * 0.75) / n * TAU, l = 0.8 + r() * 0.3, u = Math.cos(a) * l * R, v = Math.sin(a) * l * sq * R; P.push([u * ca - v * sa, u * sa + v * ca]); }
      klWrap(S, x, y, R * 1.5, (X, Y) => {
        t.fillStyle = klGrey(26, R > 4 ? 0.42 : 0.25); path(t, P, X, Y, R > 4 ? 1 + 2.2 / R : 1.35); t.fill(); t.fillStyle = klGrey(tone, 1); path(t, P, X, Y, 1); t.fill();
        const gr = h.createLinearGradient(X - Math.cos(tl) * R, Y - Math.sin(tl) * R, X + Math.cos(tl) * R, Y + Math.sin(tl) * R); gr.addColorStop(0, klGrey(top * 0.55, 1)); gr.addColorStop(1, klGrey(top, 1)); h.fillStyle = gr; path(h, P, X, Y, 1); h.fill();
        if (R < 5) return;
        const A = P[cut], B = P[(cut + 1) % n], f = 0.62; t.fillStyle = klGrey(e, 0.85); t.beginPath(); t.moveTo(X + A[0], Y + A[1]); t.lineTo(X + B[0], Y + B[1]); t.lineTo(X + B[0] * f, Y + B[1] * f); t.lineTo(X + A[0] * f, Y + A[1] * f); t.closePath(); t.fill();
        t.save(); path(t, P, X, Y, 1); t.clip(); t.lineWidth = 0.8; for (let k = 0; k < 3; k++) { const o = (ly[k] - 0.5) * 1.5 * R * sq; t.strokeStyle = klGrey(k & 1 ? 208 : 58, 0.34); t.beginPath(); t.moveTo(X - ca * R - sa * o, Y - sa * R + ca * o); t.lineTo(X + ca * R - sa * o, Y + sa * R + ca * o); t.stroke(); } t.restore();
      });
    };
    for (const [n, a, b] of [[3400, 0.7, 1.7], [900, 1.8, 3.6], [330, 3.6, 7], [92, 7, 13], [13, 14, 22]]) for (let k = 0; k < n; k++) slab(a + (b - a) * r() * r(), r() * S, r() * S);
    for (let k = 0; k < 430; k++) {   // the clumps of grass: blades from the middle out, dark at the foot, their tips bleached
      const x = r() * S, y = r() * S, R = 9 + r() * r() * 17, n = 13 + R * 0.5 | 0, B = []; for (let i = 0; i < n; i++) { const a = r() * TAU, l = R * (0.55 + r() * 0.65), w = a + (r() - 0.5) * 1.3; B.push([Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.5, Math.cos(a) * l * 0.5 + Math.cos(w) * l * 0.55, Math.sin(a) * l * 0.5 + Math.sin(w) * l * 0.55, 96 + r() * 50, 146 + r() * 92, 0.9 + r() * 0.7]); }
      klWrap(S, x, y, R * 1.4, (X, Y) => {
        let f = g.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, klGrey(48, 0.7)); f.addColorStop(1, klGrey(48, 0)); g.fillStyle = f; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
        f = q.createRadialGradient(X, Y, 0, X, Y, R * 1.15); f.addColorStop(0, klGrey(235, 0.85)); f.addColorStop(0.55, klGrey(200, 0.6)); f.addColorStop(1, klGrey(150, 0)); q.fillStyle = f; q.fillRect(X - R * 1.2, Y - R * 1.2, 2.4 * R, 2.4 * R);
        for (const b of B) { g.lineWidth = q.lineWidth = b[6]; g.strokeStyle = klGrey(b[4], 0.95); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + b[0], Y + b[1], X + b[2], Y + b[3]); g.stroke();
          g.strokeStyle = klGrey(b[5], 0.9); g.beginPath(); g.moveTo(X + b[0] * 0.95, Y + b[1] * 0.95); g.lineTo(X + b[2], Y + b[3]); g.stroke(); q.strokeStyle = klGrey(225, 0.8); q.beginPath(); q.moveTo(X, Y); q.quadraticCurveTo(X + b[0], Y + b[1], X + b[2], Y + b[3]); q.stroke(); }
      });
    }
    const F = [T0.read(), H0.read(), G0.read(), Q0.read()]; for (let i = 0; i < S * S; i++) { const n = (r() - 0.5) * 26; F[0][i] += n; F[2][i] += n * 0.7; F[1][i] += (r() - 0.5) * 16; }
    return (klGT = klPack(S, F));
  }
  function klCliff() {   // 9.6 x 9.6 m of a schist face: r its tone, g how far it stands out: blocks and splinters stretched along the layers (two sizes), thin wavy layers in them, cracks between
    if (klCT) return klCT;
    const S = LOD.tier ? 512 : 256, r = rng(5713), A = new Float32Array(S * S), B = new Float32Array(S * S), O = new Float32Array(S * S);
    const noise = (nx, ny) => { const g = new Float32Array(nx * ny); for (let i = 0; i < g.length; i++) g[i] = r() - 0.5;
      return (x, y) => { x *= nx; y *= ny; let i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); i = ((i % nx) + nx) % nx; j = ((j % ny) + ny) % ny; const i1 = (i + 1) % nx, j1 = (j + 1) % ny;
        return (g[j * nx + i] * (1 - u) + g[j * nx + i1] * u) * (1 - v) + (g[j1 * nx + i] * (1 - u) + g[j1 * nx + i1] * u) * v; }; };
    const w1 = noise(4, 5), w2 = noise(11, 17), w3 = noise(3, 4), big = noise(5, 9), f1 = noise(6, 80), f2 = noise(14, 170), rag = noise(60, 90), BD = [], LY = new Uint16Array(4096);
    for (let y = 0; y < 1;) { let t = 0.011 + 0.075 * Math.pow(r(), 1.8); if (1 - y - t < 0.014) t = 1 - y; const b = { y, t, h: r(), c: r(), o: r(), s: (r() - 0.5) * 3, P: [] };   // the beds, 11-83 cm, each broken into plates 3-13 times as long as it is thick
      for (let x = 0; x < 1;) { let w = clamp(t * (3 + 10 * r() * r()), 0.09, 0.5); if (1 - x - w < 0.07) w = 1 - x; const p = b.P[b.P.length - 1], on = p && r() < 0.45; b.P.push({ x, w, h: on ? p.h : r(), c: on ? p.c : r(), q: r() - 0.4, l: on ? 0 : 0.25 + r() * 0.75, m: 1 }); if (p) p.m = b.P[b.P.length - 1].l; x += w; }   // (l, m: how open the crack at its left and right)
      BD.push(b); y += t; }
    for (let i = 0, k = 0; i < 4096; i++) { while (k < BD.length - 1 && (i + 0.5) / 4096 >= BD[k].y + BD[k].t) k++; LY[i] = k; }
    const fr = (v) => v - Math.floor(v);
    let lo = 9, hi = -9; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x0 = i / S, y0 = j / S, rg = rag(x0, y0), y = fr(y0 + w1(x0, y0) * 0.05 + w2(x0, y0) * 0.014 + rg * 0.006), b = BD[LY[Math.min(4095, Math.floor(y * 4096))]], x = fr(x0 + b.o + (y - b.y) * b.s + w3(x0, y0) * 0.05 + (rag(y0, x0) + rag(x0 * 2, y0 * 2)) * 0.013);   // (s: the joints slant, each bed's its own way; ragged, no bricks)
      let n = 0; while (n < b.P.length - 1 && x >= b.P[n].x + b.P[n].w) n++; const p = b.P[n], v = (y - b.y) / b.t, jt = Math.max(Math.max(0, 1 - (x - p.x) * S / 3) * p.l, Math.max(0, 1 - (p.x + p.w - x) * S / 3) * p.m), ft = Math.max(0, 1 - (y - b.y) * S / 3.4), up = Math.max(0, 1 - (b.y + b.t - y) * S / 2), m = clamp(0.5 + big(x0, y0) * 1.5, 0, 1), cl = clamp(0.5 + w2(y0, x0) * 2.4, 0, 1), fo = f1(x0, y) * 0.6 + f2(x0, y) * 0.4, k = j * S + i;   // (cl: where the bedding is open and where it closes up again)
      B[k] = b.h * 0.5 + p.h * 0.36 + p.q * (v - 0.5) * 0.6 + fo * 0.24 - jt * 0.16 - ft * 0.24 * cl;
      A[k] = 117 + (b.c - 0.5) * 34 + (p.c - 0.5) * 15 + (p.h - 0.5) * 15 + (m - 0.5) * 26 + fo * (44 + 44 * m) - jt * 30 - ft * (14 + 54 * cl) + up * 18 * cl + (r() - 0.5) * 16; if (B[k] < lo) lo = B[k]; if (B[k] > hi) hi = B[k]; }
    for (let i = 0; i < B.length; i++) { B[i] = (B[i] - lo) / (hi - lo) * 255; O[i] = 255; }
    return (klCT = klPack(S, [A, B, A, O]));
  }
  let klVT = null;
  function klTurf() {   // how much of the ground is turf, by WorldCover's class (a texel per 10 m cell): the meadows 1, the forest's floor a third, the houses' yards 0.4,
    // rock and scree none (but up to a half in the bare strip along the road itself, as in unCol); not from the ground's colour, which js/world-realizem5.js greys to
    // the satellite's measured khaki after the build
    if (klVT) return klVT; const P = API.VR, L = P.L, n = L.nx * L.nz, A = new Uint8Array(n * 4), TF = [1, 0.34, 0.8, 0.4, 0, 0, 0];
    for (let j = 0, k = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++, k++) { const c = P.lc[k], v = c === 4 ? 0.5 * sstep(28, 8, vrDist(L.x0 + (i + 0.5) * L.cell, L.z0 + (j + 0.5) * L.cell)) : TF[c] || 0; A[k * 4] = Math.round(v * 255); A[k * 4 + 1] = c === 1 ? 255 : 0; A[k * 4 + 3] = 255; }
    klVT = new THREE.DataTexture(A, L.nx, L.nz, THREE.RGBAFormat); klVT.magFilter = klVT.minFilter = THREE.LinearFilter; klVT.generateMipmaps = false; klVT.needsUpdate = true;
    klVT.o = new THREE.Vector4(L.x0, L.z0, 1 / (L.nx * L.cell), 1 / (L.nz * L.cell)); return klVT;
  }
  const klRain = { value: 0 };   // how far the rain's air has come in (klValley's w): the relief of the ground needs the sun, so in the rain its texture reads are left out
  const klRM = []; let klRn = false;   // the materials with a shader of their own for the full rain (KL_RAIN: compiled without what the rain leaves out; a branch alone would still cost it)
  function klRainOn(on) { if (on === klRn) return; klRn = on; for (const m of klRM) { m.defines = Object.assign({}, m.defines); if (on) m.defines.KL_RAIN = 1; else delete m.defines.KL_RAIN; m.needsUpdate = true; } }
  function klRainMat(m) { if (klRM.includes(m)) return; klRM.push(m); if (klRn) { m.defines = Object.assign({}, m.defines, { KL_RAIN: 1 }); m.needsUpdate = true; } }
  // The other weather's shaders made ready while the track loads (28. 12. 2026): when the rain first came down in full in a race begun in the dry, its three programs were
  // compiled and first drawn in that one frame, ~0.8 s more. So: a mesh of one point for each such material (js/render.js precompile links it with the rest), its twin (all
  // the material's own, but KL_RAIN the other way round), drawn once (the driver builds a program only at its first draw) and hidden from then on. The material itself then
  // finds the program ready in the renderer's cache
  function klPre(root) { const el = new Set(), L = [];
    root.traverse(o => { const m = o.isMesh && o.material; if (!klRM.includes(m) || el.has(m)) return; el.add(m);
      const g = new THREE.BufferGeometry(); for (const n in o.geometry.attributes) { const a = o.geometry.attributes[n]; g.setAttribute(n, new THREE.BufferAttribute(new a.array.constructor(3 * a.itemSize), a.itemSize, a.normalized)); }
      const t = Object.create(m, { _listeners: { value: undefined, writable: true }, defines: { get: () => { const d = Object.assign({}, m.defines); if (d.KL_RAIN) delete d.KL_RAIN; else d.KL_RAIN = 1; return d; } } });
      const q = new THREE.Mesh(g, t); q.name = 'klPre'; q.receiveShadow = o.receiveShadow; q.renderOrder = o.renderOrder; q.frustumCulled = q.matrixAutoUpdate = false; q.userData.rob = q.userData.lj = true; q.onAfterRender = () => { q.visible = false; }; L.push(q); });
    if (L.length) root.add(...L);
    let k0 = null, n = 0; return (r) => { const s = r.shadowMap, k = s.enabled + '|' + s.type;   // (the cheaper shadows switched on in a race: every program is built anew, so the twins are drawn once more, one a frame; else the first rain would build its own three in one frame)
      if (k0 !== null && k !== k0) n = L.length; k0 = k; if (n > 0) L[--n].visible = true; };
  }
  // the shade of the ground's own relief (js/vzmetenje.js draws its slopes three times steeper than they are, over a tile of 48 m): k of it is left. On this track's hard, trodden
  // ground it read as smeared dark stripes across the verge, and over the bridge's concrete too. For the eye alone: the wheels feel what they felt
  const klRel = (k) => '\n#define uVzK ( uVzK * ' + k.toFixed(2) + ' )';
  function klFlat(m) { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + klRel(0)); }; m.customProgramCacheKey = () => 'klFlat'; return m; }   // (concrete: none)
  function unSharp(m, krpe) {   // (krpe: the soft patches' own copy)
    klRainMat(m);
    const f0 = m.onBeforeCompile, hi = LOD.tier > 0, au = UNS !== 'summer';   // (au: painted for autumn, which winter snows over: the vertex colours' darkest part is then over a half, as never in the other seasons)
    m.onBeforeCompile = (sh, rr) => {
      f0(sh, rr); sh.uniforms.uKw = klRain; sh.uniforms.uKG = { value: klGround() }; sh.uniforms.uKC = { value: klCliff() }; sh.uniforms.uKP = { value: klPat() }; sh.uniforms.uKV = { value: klTurf() }; sh.uniforms.uKVo = { value: klTurf().o }; const mean = +/pkG = mix\( pkG, mix\( pkR, ([\d.]+)/.exec(sh.fragmentShader)[1];
      sh.fragmentShader = sh.fragmentShader.replace(/#ifdef USE_MAP\n  vec4 pkT = [\s\S]*?\n  #endif\n[\s\S]*?#endif/, '#ifdef USE_MAP\n  diffuseColor.rgb *= ' + mean.toFixed(3) + ';\n  #if NUM_DIR_LIGHTS > 0\n    vec3 pkL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 pkO = vec2( pkL.x, -pkL.z ); float pkOl = length( pkO );\n  #endif\n#endif');   // (World's grit is not even read: its own below; up to five texture reads a pixel less)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + (hi ? klRel(0.35) : '') + '\n#ifdef KL_RAIN\n#define KSUN false\n#else\n#define KSUN ( uKw < 0.99 )\n#endif\nuniform float uKw;\nuniform sampler2D uKG;\nuniform sampler2D uKC;\nuniform sampler2D uKP;\nuniform sampler2D uKV;\nuniform vec4 uKVo;\n#if __VERSION__ >= 300\n#define kTg( s, p, x, y ) textureGrad( s, p, x, y )\n#define kDx( v ) dFdx( v )\n#define kDy( v ) dFdy( v )\n#else\n#define kTg( s, p, x, y ) texture2D( s, p )\n#define kDx( v ) ( v )\n#define kDy( v ) ( v )\n#endif').replace('pkSt = min( vSteep, 1.0 )', 'pkSt = clamp( vSteep, 0.0, 1.0 )').replace('#include <color_fragment>', [
        '#ifdef USE_MAP',
        '  vec3 kVc = vColor.rgb, kC = kVc, kQ = vec3( vUv, vPkY * 0.1 ), kQx = kDx( kQ ), kQy = kDy( kQ );',   // (the rock's place and how fast it changes from one pixel to the next: before the conditions, as at their edges the neighbouring pixels have neither, and the picture's level would be undefined there)
        '  if ( pkSc < 0.5 ) {',
        '    vec2 kX = vUv * 1.5625, kO = vec2( 0.0 ); float kEd = max( -vSteep, 0.0 ), kE = 0.0;',
        '    vec4 kP = texture2D( uKP, vUv * 0.078125 )' + (hi ? '; float kS = smoothstep( 0.44, 0.56, kP.a ); vec4 kA = kS < 0.98 ? texture2D( uKG, kX ) : vec4( 0.0 );' : ', kA = texture2D( uKG, kX );'),
        '    float kDry = clamp( ( kP.b - 0.46 ) / 0.12, 0.0, 1.0 );',
        '#if NUM_DIR_LIGHTS > 0',
        '    kO = pkO / max( pkOl, 1e-3 ) * 0.0034;',
        '#endif',
        hi ? '    { mat2 kR = mat2( 0.61, -0.47, 0.47, 0.61 ); vec2 kY = kR * kX + vec2( 0.37, 0.11 ), kOy = normalize( kR * kO + 1e-6 ) * 0.0034;   // (two turned copies of the tile by turns; both read only where one goes over into the other)\n' +
          '      vec2 kH = kS < 0.98 && KSUN ? kA.ga - texture2D( uKG, kX + kO ).ga : vec2( 0.0 ); if ( kS > 0.02 ) { vec4 kB = texture2D( uKG, kY ); if ( KSUN ) kH = mix( kH, kB.ga - texture2D( uKG, kY + kOy ).ga, kS ); kA = mix( kA, kB, kS ); } kO = kH * ( 1.0 - uKw ); }' : '    kO = vec2( 0.0 );',
        '    float kGn = texture2D( uKV, ( vec2( vUv.x, -vUv.y ) * 10.0 + ( kP.rb - 0.45 ) * 9.0 - uKVo.xy ) * uKVo.zw ).r;',   // (WorldCover's grass: klTurf; its cells' edges broken up)
        krpe ? '    kGn *= smoothstep( -0.05, 0.02, kVc.g - kVc.r );' : '',   // (the soft patches: bare where their colour is of earth)
        '    float kGv = smoothstep( -0.17, 0.17, mix( 1.05, 0.22 - 0.24 * kDry, kGn ) + ( kP.r - 0.38 ) * 1.1 * kGn + kEd * 1.5 - 0.12 - kA.a * 0.72 );',   // (1: bare; the clumps stand over the dust)
        '    vec3 kDu = mix( kVc, vec3( 0.47, 0.40, 0.315 ), max( kGn * 0.5, min( kEd * 1.6, 1.0 ) ) ) * kA.r * 2.0;',
        '    float kGb = clamp( 0.5 + ( kA.b - 0.5 ) * 1.6, 0.0, 1.0 );',
        au ? '    float kSn = smoothstep( 0.49, 0.54, min( kVc.r, min( kVc.g, kVc.b ) ) );' : '',
        '    vec3 kGs = mix( ' + (au ? 'kVc' : 'kVc * vec3( 0.93, 1.06, 0.9 )') + ', vec3( 0.5, 0.455, 0.31 ), kGn * ( 0.12 + 0.42 * kDry ) ) * mix( vec3( 0.86, 0.95, 0.9 ), vec3( 1.12, 1.05, 0.95 ), kGb ) * ( 0.6 + 0.8 * kGb );',
        '    kC = mix( kGs, kDu, kGv );',
        au ? '    kC = mix( kC, mix( mix( kVc, vec3( 0.92, 0.95, 0.99 ), 0.6 ), vec3( 0.62, 0.55, 0.4 ), 0.5 * kGn * smoothstep( 0.7, 0.95, kGb ) ), kSn );' : '',   // (snow on the slopes too steep for World's; a few dry blades through it)
        '    kE = ( kO.x * kGv * 1.5 + kO.y * ( 1.0 - kGv ) * 1.1 ) * ( 1.0 - 0.85 * pkW );',
        '    if ( pkSt > 0.01 ) {',
        '      vec3 kN = ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz; float kWx = smoothstep( 0.35, 0.65, abs( kN.x ) / ( abs( kN.x ) + abs( kN.z ) + 1e-4 ) );',
        '      mat2 kR = mat2( 0.98, 0.33, -0.33, 0.98 ); vec2 kU = kR * kQ.xz, kV = kR * vec2( kQ.y + 0.5, kQ.z ), kUx = kR * kQx.xz, kUy = kR * kQy.xz, kVx = kR * kQx.yz, kVy = kR * kQy.yz;',
        '      float kSd = step( 0.5, kWx ); vec2 kUV = mix( kU, kV, kSd ), kGx = mix( kUx, kVx, kSd ), kGy = mix( kUy, kVy, kSd );',   // (the side it is laid on from most)
        '      vec4 kT = kWx < 0.02 ? kTg( uKC, kU, kUx, kUy ) : kWx > 0.98 ? kTg( uKC, kV, kVx, kVy ) : mix( kTg( uKC, kU, kUx, kUy ), kTg( uKC, kV, kVx, kVy ), kWx );',
        '      float kFa = smoothstep( 35.0, 100.0, 1.0 / gl_FragCoord.w ); if ( kFa > 0.02 ) kT = mix( kT, kTg( uKC, kUV * 0.19 + 0.37, kGx * 0.19, kGy * 0.19 ), kFa * 0.85 );',   // (far off the beds of a whole face, five times as large: the 10 m tile's repeats showed as rows of dots)
        '      float kSt = smoothstep( 0.3, 0.62, pkSt + ( kT.g - 0.55 ) * 0.5 + ( kP.g - 0.49 ) * 1.1 ), kEr = 0.0;',   // (the blocks that stand out come through the grass first)
        hi ? '#if NUM_DIR_LIGHTS > 0\n' +
          '      vec2 kW = mix( kU + kR * normalize( vec2( pkL.x, pkL.y + 1e-3 ) ) * 0.0036, kV + kR * normalize( vec2( -pkL.z, pkL.y + 1e-3 ) ) * 0.0036, kSd ); if ( KSUN ) kEr = ( 1.0 - uKw ) * ( ( kWx < 0.02 || kWx > 0.98 ? kT.g : kTg( uKC, kUV, kGx, kGy ).g ) - kTg( uKC, kW, kGx, kGy ).g ) * 1.3 * min( 1.0, abs( kWx - 0.5 ) * 3.0 );\n#endif' : '',
        '      kC = mix( kC, mix( kVc, vec3( 0.49, 0.43, 0.375 ), 0.35 ) * mix( vec3( 0.93, 0.97, 1.04 ), vec3( 1.07, 1.02, 0.94 ), kT.r ) * kT.r * 2.0, kSt ); kC = mix( kC, dot( kC, vec3( 0.3, 0.5, 0.2 ) ) * vec3( 1.03, 1.0, 0.96 ), 0.55 * uKw * kSt ); kE = mix( kE, kEr * ( 1.0 - 0.85 * pkW ), kSt );',
        '    }',
        '    pkE = kE; kC = mix( kC, kVc, pkW );',   // (snow keeps World's look)
        '  }',
        '  diffuseColor.rgb *= kC;',
        '#ifdef USE_COLOR_ALPHA',
        '  diffuseColor.a *= vColor.a;',
        '#endif',
        '#endif'].join('\n'));
    };
    m.customProgramCacheKey = () => 'pkGround2-killar' + (krpe ? '|krpe' : '') + (au ? '|au' : '') + (hi ? '' : '|lo');
    return m;
  }
  /* ================= KILLAR, the plants and stones by the road (25. 12. 2026) =================
     dry hill grass in thin blades, slabs of slate, blocks of schist in beds (the vertex counts of the shapes they stand in for: World's tuftGeo, unStoneGeo, rock) */
  let klBT = null;
  function klBlades() {   // 256 x 128 texels: four clumps of dry grass (128 x 64 each) for the tufts' cards: single blades leaning out, straw and olive, dark at the foot; the smaller copies keep the blades' share, so that a clump does not thin out with the distance
    if (klBT) return klBT;
    const W = 256, H = 128, r = rng(5721), D = new Uint8Array(W * H * 4);
    for (let q = 0; q < 4; q++) { const X0 = (q & 1) * 128, Y0 = (q >> 1) * 64, T = new Float32Array(128 * 64 * 3).fill(-1);
      for (let b = 0; b < 46; b++) {   // (the first blade over a texel keeps it: the front ones)
        const u = r() * 2 - 1, foot = 64 + u * 24, h = (26 + r() * 35) * (1 - 0.34 * u * u), lean = u * (10 + r() * 24) + (r() - 0.5) * 20, w0 = 0.9 + r() * 0.8, d = 0.78 + r() * 0.4, c = r() < 0.68 ? [1, 0.93, 0.7] : [0.72, 0.84, 0.5];
        for (let y = 0; y < h && y < 63; y++) { const t = y / h, x = foot + lean * Math.pow(t, 1.8), w = w0 * (1 - 0.8 * t), k = d * (0.42 + 0.58 * Math.min(1, t * 1.5));
          for (let i = Math.round(x - w); i <= Math.round(x + w); i++) if (i > 0 && i < 127) { const p = (y * 128 + i) * 3; if (T[p] < 0) { T[p] = c[0] * k; T[p + 1] = c[1] * k; T[p + 2] = c[2] * k; } } } }
      let m = [0.4, 0.37, 0.27]; for (let y = 0; y < 64; y++) { const a = [0, 0, 0]; let n = 0; for (let i = 0; i < 128; i++) { const p = (y * 128 + i) * 3; if (T[p] >= 0) { n++; for (let e = 0; e < 3; e++) a[e] += T[p + e]; } } if (n) m = a.map(v => v / n);   // (between the blades their row's mean colour: no dark rims)
        for (let i = 0; i < 128; i++) { const p = (y * 128 + i) * 3, o = ((Y0 + y) * W + X0 + i) * 4, f = T[p] >= 0; for (let e = 0; e < 3; e++) D[o + e] = clamp(Math.round((f ? T[p + e] : m[e]) * 215), 0, 255); D[o + 3] = f ? 255 : 0; } } }
    const cov = (A, f) => { let n = 0; for (let i = 3; i < A.length; i += 4) if (A[i] * f >= 114.75) n++; return n / (A.length / 4); }, c0 = cov(D, 1), M = [{ data: D, width: W, height: H }];
    for (let L = M[0]; L.width > 1 || L.height > 1;) { const w = Math.max(1, L.width >> 1), h = Math.max(1, L.height >> 1), sx = L.width / w, sy = L.height / h, E = new Uint8Array(w * h * 4);   // (each half as big as the last; alpha raised until the share over the test is the first one's)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let e = 0; e < 4; e++) { let a = 0; for (let v = 0; v < sy; v++) for (let u = 0; u < sx; u++) a += L.data[((y * sy + v) * L.width + x * sx + u) * 4 + e]; E[(y * w + x) * 4 + e] = Math.round(a / (sx * sy)); }
      L = { data: E, width: w, height: h }; M.push(L); }
    for (const L of M.slice(1)) { let a = 1, b = 12; for (let k = 0; k < 18; k++) { const f = (a + b) / 2; if (cov(L.data, f) < c0) a = f; else b = f; } for (let i = 3; i < L.data.length; i += 4) L.data[i] = Math.min(255, Math.round(L.data[i] * b)); }
    const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.mipmaps = M; t.generateMipmaps = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.needsUpdate = true; return (klBT = t);
  }
  function klTuftGeo(n, seed) {   // a clump of dry grass (the unit about 1.2 m across and a metre tall, scaled by each one planted): n cards leaning out round its middle, each with one of the four drawn clumps (klBlades)
    const P = [], C = [], N = [], U = [], R = rng(seed), a0 = R() * TAU;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k + (R() - 0.5) * 0.4) / n * Math.PI, cx = Math.cos(a), cz = Math.sin(a), sd = k % 2 ? 1 : -1, l = (0.16 + R() * 0.16) * sd, o = (0.03 + R() * 0.08) * sd, w = 0.56 + R() * 0.1, h = 0.94 + R() * 0.12, q = (k + (seed & 3)) % 4, u0 = (q & 1) * 0.5 + 0.004, u1 = u0 + 0.492, v0 = (q >> 1) * 0.5 + 0.004, v1 = v0 + 0.49;
      const at = (s, y) => [cx * s * w - cz * (o + l * y), y * h - 0.02, cz * s * w + cx * (o + l * y)], A = at(-1, 0), B = at(1, 0), E = at(1, 1), F = at(-1, 1);
      P.push(...A, ...B, ...E, ...A, ...E, ...F); U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let e = 0; e < 6; e++) { C.push(1, 1, 1); N.push(0, 1, 0); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeBoundingSphere(); return g;
  }
  function klSlabGeo() {   // two slabs of slate lying in the ground (the unit about a metre across): broken to angles, thin, a little askew (23 faces)
    const g = new GB(), R = rng(5723);
    for (const [n, cx, cz, r, h, t, c] of [[5, 0, 0, 0.27, 0.1, 0.2, [0.45, 0.425, 0.385]], [4, 0.33, 0.15, 0.13, 0.07, -0.26, [0.43, 0.39, 0.34]]]) {
      const a0 = R() * TAU, ta = R() * TAU, tx = Math.cos(ta) * t, tz = Math.sin(ta) * t, B = [], M = [], lo = c.map(v => v * 0.5), sd = c.map(v => v * 0.82), top = c.map(v => v * 1.14), inn = [cx, 0, cz];
      for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.6) / n * TAU, f = 0.78 + R() * 0.42, X = Math.cos(a) * r * f * 1.25, Z = Math.sin(a) * r * f * 0.85, y = X * tx + Z * tz; B.push([cx + X * 1.05, y - 0.13, cz + Z * 1.05]); M.push([cx + X, y + h * (0.85 + R() * 0.3), cz + Z]); }
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(B[k], B[j], M[j], M[k], sd, inn, null, [lo, lo, sd, sd]); if (k > 0 && k < n - 1) g.triO(M[0], M[k], M[k + 1], top, [cx, -5, cz]); }
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function klRock(g, x, y, z, rx, ry, rz, rot, col, R, gnd, crag) { if (crag) { rx *= 0.9; rz *= 0.9; ry *= 0.72; }   // a block of schist (up to 32 faces): two beds, the upper one broken back, lying askew (a crag's beds all dip one way); its foot follows the ground (gnd) into it: nothing hangs
    const n = R() < 0.5 ? 5 : 6, c = Math.cos(rot), s = Math.sin(rot), da = crag ? 0.7 + (R() - 0.5) * 0.5 : R() * TAU, dp = (crag ? 0.14 : 0.08) + R() * 0.16, kf = crag ? 0.86 : 0.45, km = crag ? 2.2 : 1.1, gx = Math.cos(da) * dp + clamp((gnd(x + rx, z) - gnd(x - rx, z)) / (2 * rx), -km, km) * kf, gz = Math.sin(da) * dp + clamp((gnd(x, z + rx) - gnd(x, z - rx)) / (2 * rx), -km, km) * kf, U = 1 / 4.2, uo = R() * 7, vo = R() * 7, ph = R() * TAU;
    if (crag) { let o = 0; for (let k = 0; k < 8; k++) { const X = Math.cos(k * TAU / 8) * rx, Z = Math.sin(k * TAU / 8) * rx; o = Math.max(o, y + X * gx + Z * gz - gnd(x + X, z + Z)); } if (o > 1.6) return; y -= o * 0.8; }   // (a ledge of the wall, no fin over it)
    const L = []; for (let k = 0; k < n; k++) { const a = ph + (k + (R() - 0.5) * 0.66) / n * TAU, f = 0.8 + R() * 0.32; L.push([Math.cos(a) * rx * f, Math.sin(a) * rz * f]); }
    const h1 = ry * (0.34 + R() * 0.3), h2 = ry * (0.8 + R() * 0.3), f2 = 0.58 + R() * 0.3, ox = (R() - 0.5) * rx * 0.36, oz = (R() - 0.5) * rz * 0.36;
    const at = (lx, lz, h) => { const X = lx * c - lz * s, Z = lx * s + lz * c; return [x + X, y + h + X * gx + Z * gz, z + Z]; }, sh = (k) => [col[0] * k, col[1] * k, col[2] * k];
    const bed = (Q, lo, hi, foot, t) => { const inn = [x, y + (lo + hi) / 2, z], A = Q.map(p => { let v = at(p[0], p[1], lo); if (foot) { const e = 1 + Math.min(0.5, Math.max(0, v[1] - gnd(v[0], v[2])) * 0.24 / Math.max(rx, rz)); if (e > 1.01) v = at(p[0] * e, p[1] * e, lo); v[1] = Math.min(v[1], gnd(v[0], v[2])) - 0.12; } return v; }), B = Q.map((p, k) => at(p[0] * 0.95, p[1] * 0.95, hi)); let u = uo;
      for (let k = 0; k < n; k++) { const j = (k + 1) % n, l = Math.hypot(Q[j][0] - Q[k][0], Q[j][1] - Q[k][1]) * U, d = t * (0.8 + R() * 0.16), a = sh(d * (foot ? 0.78 : 0.88)), b = sh(d), V = (p) => p * U + vo;
        g.quadO(A[k], A[j], B[j], B[k], b, inn, [[u, V(A[k][1] - y)], [u + l, V(A[j][1] - y)], [u + l, V(hi)], [u, V(hi)]], [a, a, b, b]); u += l; }
      const top = sh(t * 1.1), T = (p) => [p[0] * U + uo, p[1] * U + vo]; for (let k = 1; k < n - 1; k++) g.triO(B[0], B[k], B[k + 1], top, [x, y - 60, z], top, top, T(Q[0]), T(Q[k]), T(Q[k + 1])); };
    bed(L, 0, h1, true, 0.98); bed(L.map(p => [p[0] * f2 + ox, p[1] * f2 + oz]), h1 - 0.03, h2, false, 1.04);
  }
  function klRockMat(cut) {   // the blocks' material: their own colours times the cliff's grain along their beds (klCliff), its edges lit and shaded by its height
    const m = API.ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), f0 = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => { f0(sh); sh.uniforms.uKC = { value: klCliff() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vRk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk = uv;').replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>\nvIndirectFront += vec3( 0.3, 0.26, 0.2 ) * ( 1.0 - abs( normal.y ) );');   // (the light the sunny ground throws on the steep faces)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uKC;\nvarying vec2 vRk;').replace('#include <color_fragment>', '#include <color_fragment>\n' +
        'vec4 rkT = texture2D( uKC, vRk );\ndiffuseColor.rgb *= mix( vec3( 0.95, 0.98, 1.02 ), vec3( 1.05, 1.01, 0.95 ), rkT.r ) * rkT.r * 2.0 * clamp( 1.0 + ( rkT.g - texture2D( uKC, vRk + vec2( 0.002, 0.005 ) ).g ) * 2.2, 0.62, 1.45 );'); };
    m.customProgramCacheKey = () => 'klRock'; return m;
  }

  /* ================= KILLAR, the view over the edge (25. 12. 2026) =================
     js/world-dolina-bt.js hands its valley mesh to out.dyn.irFar: one colour a 42 m node, a third of the light lost in haze, every node moved each frame. Here
     (klValley) the same nodes stay at their true places and only their DEPTH goes behind the near world (the vertex shader: nothing computed or uploaded per
     frame), and every pixel looks up what is there: the slope from the elevation model (Copernicus GLO-30, 12 m), the land cover (ESA WorldCover, 16 m:
     deodar forest, rock and scree, dry meadow, the Chenab), the wood from crowns baked beforehand (klCrowns) and a pattern in metres (klPattern: strata and joints, tufts, gullies), lit by the
     scene's own sun; the haze is the air's own (def.megla: the visibility of 23 km), the rain's thicker. No more triangles than before. */
  function klPattern(n) {   // n x n texels, 128 m a side, repeating: r the scree, g the rock, b the dry meadow (brightness / 2), a the gullies (their slope along the contour)
    const R = rng(5701), D = new Uint8Array(n * n * 4), N = n * n, m = n / 128, wr = (k) => ((k % n) + n) % n;
    const noise = (fu, fv) => { const a = new Float32Array(fu * fv); for (let i = 0; i < a.length; i++) a[i] = R();
      return (u, v) => { const x = u * fu, y = v * fv, i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, s = p * p * (3 - 2 * p), w = q * q * (3 - 2 * q);
        const i0 = ((i % fu) + fu) % fu, i1 = (i0 + 1) % fu, j0 = (((j % fv) + fv) % fv) * fu, j1 = ((((j + 1) % fv) + fv) % fv) * fu;
        return lerp(lerp(a[j0 + i0], a[j0 + i1], s), lerp(a[j1 + i0], a[j1 + i1], s), w); }; };
    const C = new Float32Array(N).fill(0.72), H = new Float32Array(N), M = new Float32Array(N), G = new Float32Array(N);
    const warp = noise(3, 3), beds = noise(3, 11), thin = noise(9, 31), block = noise(11, 13), fine = noise(83, 89), m1 = noise(9, 11), m2 = noise(31, 27), m3 = noise(93, 89), g1 = noise(6, 2), g2 = noise(15, 4);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, k = j * n + i, w = v + (warp(u, v) - 0.5) * 0.11;
      H[k] = 0.5 * beds(u, w) + 0.26 * thin(u, w) + 0.34 * block(u, w) + 0.22 * fine(u, v) - 0.06;   // (the rock stands out: beds, thin layers, ledges; no drawn joints: their lines closed into loops like worms)
      M[k] = 0.86 + 0.2 * m1(u, v) + 0.2 * m2(u, v) + 0.24 * (m3(u, v) - 0.5);
      G[k] = Math.pow(Math.abs(g1(u + (m2(u, v) - 0.5) * 0.03, v) * 2 - 1), 0.8) + 0.45 * Math.pow(Math.abs(g2(u, v) * 2 - 1), 0.8); }
    const dots = (num, r0, r1, dark, top) => { for (let q = 0; q < num; q++) { const x = R() * n, y = R() * n, r = (r0 + R() * R() * (r1 - r0)) * m, c = dark * (0.85 + R() * 0.3), rr = Math.ceil(r);   // (shrubs dark, stones pale, both lit from above)
      for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const d = Math.hypot(a, b * 1.25) / r; if (d < 1) M[wr(Math.floor(y) + b) * n + wr(Math.floor(x) + a)] = c + top * (b / r) * (1 - d * 0.4); } } };
    dots(330, 0.7, 2.1, 0.62, 0.2); dots(150, 0.5, 1.7, 1.12, 0.3);
    for (let q = 0; q < 5200; q++) { const x = R() * n, y = R() * n, r = (0.35 + R() * R() * R() * 2.2) * m, c = 0.8 + R() * 0.42, rr = Math.ceil(r);   // (the scree: stones over stones)
      for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const d = Math.hypot(a, b) / r; if (d < 1) C[wr(Math.floor(y) + b) * n + wr(Math.floor(x) + a)] = c * (1.1 - 0.45 * d); } }
    const by = (x) => clamp(Math.round(x * 127.5), 0, 255);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, dv = (H[wr(j - 1) * n + i] - H[wr(j + 1) * n + i]) * m, du = (H[j * n + wr(i - 1)] - H[j * n + wr(i + 1)]) * m;
      D[k * 4] = by(C[k]); D[k * 4 + 1] = by(0.98 + clamp(dv * 1.15, -0.42, 0.34) + clamp(du * 0.9, -0.22, 0.22) + (H[k] - 0.5) * 0.5); D[k * 4 + 2] = by(M[k]);
      D[k * 4 + 3] = by(1 + clamp((G[j * n + wr(i + 1)] - G[j * n + wr(i - 1)]) * m * 6, -1, 1)); }
    const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
  }
  function klCrowns(n) {   // n x n texels, 128 m a side, repeating: the conifers from above, their light worked out beforehand: r, g the crown's slope (towards x, z), b its height (/ 27 m), alpha the tree's own number (a thin wood lacks the high ones)
    const R = rng(5703), H = new Float32Array(n * n), I = new Uint8Array(n * n).fill(255), D = new Uint8Array(n * n * 4), K = 20, wr = (k) => ((k % n) + n) % n;
    for (let r = 0; r < K; r++) for (let c = 0; c < K; c++) { const x = Math.round((c + 0.5 * (r % 2) + (R() - 0.5) * 0.85) * n / K), y = Math.round((r + (R() - 0.5) * 0.85) * n / K), h = 0.42 + 0.58 * R(),
      q = (1.7 + 2.9 * h * (0.75 + 0.4 * R())) * n / 128, b = 6 + Math.floor(R() * 4), f = R() * TAU, id = Math.floor(R() * 245), w = Math.ceil(q);
      for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) { const e = Math.hypot(i, j) / q / (0.82 + 0.18 * Math.cos(Math.atan2(j, i) * b + f)); if (e > 1) continue;
        const k = wr(y + j) * n + wr(x + i), v = h * (1 - 0.76 * e); if (v > H[k]) { H[k] = v; I[k] = id; } } }
    const d = Math.max(1, Math.round(n / 128)), m = 27 / (2 * d * 128 / n) / 2.5;   // (the slope over 2 m, as if the trees leant 2.5 to 1)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, gx = (H[j * n + wr(i - d)] - H[j * n + wr(i + d)]) * m, gz = (H[wr(j - d) * n + i] - H[wr(j + d) * n + i]) * m, l = Math.hypot(gx, 1, gz);
      D[k * 4] = Math.round(127.5 + 127.5 * gx / l); D[k * 4 + 1] = Math.round(127.5 + 127.5 * gz / l); D[k * 4 + 2] = Math.round(255 * H[k]); D[k * 4 + 3] = I[k]; }
    const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function klSoft(P) {   // the elevation model for the view: 400 to 700 m from the road it goes over to nodes 96 m apart with straight lines between them (creases, steps at the join); there rounded off (two means over 9 cells: a cubic curve through the same nodes), by the road untouched
    const { nx, nz } = P.D, h = P.dem, n = nx * nz, C = new Float32Array(n), box = (A, r) => { const B = new Float32Array(n), O = new Float32Array(n);
      for (let j = 0; j < nz; j++) { const o = j * nx; let q = 0; for (let i = -r; i <= r; i++) q += A[o + clamp(i, 0, nx - 1)]; for (let i = 0; i < nx; i++) { B[o + i] = q / (2 * r + 1); q += A[o + Math.min(nx - 1, i + r + 1)] - A[o + Math.max(0, i - r)]; } }
      for (let i = 0; i < nx; i++) { let q = 0; for (let j = -r; j <= r; j++) q += B[clamp(j, 0, nz - 1) * nx + i]; for (let j = 0; j < nz; j++) { O[j * nx + i] = q / (2 * r + 1); q += B[Math.min(nz - 1, j + r + 1) * nx + i] - B[Math.max(0, j - r) * nx + i]; } }
      return O; };
    for (let j = 0; j < nz; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; C[k] = Math.abs(h[k + 1] - 2 * h[k] + h[k - 1]) < 0.06 ? 1 : 0; }   // (a straight line: between the far nodes)
    const s = box(box(h, 4), 4), w = box(box(C, 3).map((v) => (v > 0.7 ? 1 : 0)), 5);
    return h.map((v, k) => lerp(v, s[k], clamp(w[k] * 2, 0, 1)));
  }
  // the air of the near world: this track's own materials get the haze of the view (klValley) instead of the thick fog that used to hide the end of the near
  // world, so the slope and the trees under the road go over into the valley; the plants melt away dot by dot over the last 46 m before it takes over (A.y..A.z)
  function klAir(m, A, melt) {
    if (!m || m.userData.klAir) return; m.userData.klAir = true; m.userData.klAirA = A; const f0 = m.onBeforeCompile, key = m.customProgramCacheKey() + (melt ? '|klAirM' : '|klAir') + (LOD.tier === 0 ? '|lo' : '');
    m.onBeforeCompile = (sh, r) => { f0.call(m, sh, r); sh.uniforms.uKlA = A;
      if (sh.vertexShader.includes('#include <fog_vertex>')) {   // (the same air worked out at the corners, not at every pixel)
        sh.vertexShader = 'uniform vec3 uKlA;\n#ifdef USE_FOG\nuniform float fogNear;\nuniform float fogFar;\nvarying float klZ;\n#endif\n' + sh.vertexShader.replace('#include <fog_vertex>', ['#include <fog_vertex>', '#ifdef USE_FOG', 'klZ = fogDepth;',
          'float klF = min( smoothstep( fogNear, fogFar, klZ ), 1.0 - exp( -max( klZ, 0.0 ) * 0.001 * uKlA.x ) );', 'fogDepth = mix( fogNear, fogFar, 0.5 - sin( asin( clamp( 1.0 - 2.0 * klF, -1.0, 1.0 ) ) / 3.0 ) );',
          ...(melt ? ['#ifdef USE_INSTANCING', 'if ( - ( modelViewMatrix * instanceMatrix[ 3 ] ).z > uKlA.z + 25.0 ) gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );   // (a plant melted away whole: not drawn at all)', '#endif'] : []), '#endif'].join('\n'));
        if (melt) sh.fragmentShader = 'uniform vec3 uKlA;\n#ifdef USE_FOG\nvarying float klZ;\n#endif\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n#ifdef USE_FOG\n  if ( klZ > uKlA.y && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) < ( klZ - uKlA.y ) / ( uKlA.z - uKlA.y ) ) discard;\n#endif');
        return; }
      sh.fragmentShader = 'uniform vec3 uKlA;\n' + sh.fragmentShader.replace('#include <fog_fragment>', ['#ifdef USE_FOG',
        'float klF = min( smoothstep( fogNear, fogFar, fogDepth ), 1.0 - exp( -fogDepth * 0.001 * uKlA.x ) ), klD = mix( fogNear, fogFar, 0.5 - sin( asin( 1.0 - 2.0 * klF ) / 3.0 ) );   // (the depth at which the fog is as thick as the air here)',
        '#define fogDepth klD', '#endif', '#include <fog_fragment>'].join('\n'));
      if (melt) sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'void main() {\n#ifdef USE_FOG\n  if ( fogDepth > uKlA.y && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) < ( fogDepth - uKlA.y ) / ( uKlA.z - uKlA.y ) ) discard;\n#endif'); };
    m.customProgramCacheKey = () => key;
  }
  function klValley(V, def, air, own, dyn) {   // V: the shared valley { mesh, P0, rim, .. }: its own material and place in depth (own: out.ownTex, dyn: out.dyn)
    const P = API.VR, Q = P.D, L = P.L, lo = LOD.tier === 0, tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
    // the slope at every node of the elevation model, and how hollow the ground is there (the gullies darker, the ribs paler)
    const nx = Q.nx, nz = Q.nz, h = klSoft(P), A = new Uint8Array(nx * nz * 4), at = (i, j) => h[clamp(j, 0, nz - 1) * nx + clamp(i, 0, nx - 1)];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const gx = (at(i + 1, j) - at(i - 1, j)) / (2 * Q.cell), gz = (at(i, j + 1) - at(i, j - 1)) / (2 * Q.cell), l = Math.hypot(gx, 1, gz), k = (j * nx + i) * 4;
      let s = 0; for (const [a, b] of [[5, 0], [-5, 0], [0, 5], [0, -5], [3, 3], [-3, 3], [3, -3], [-3, -3]]) s += at(i + a, j + b);
      A[k] = Math.round(127.5 - 127.5 * gx / l); A[k + 1] = Math.round(127.5 - 127.5 * gz / l); A[k + 2] = clamp(Math.round(127.5 + (at(i, j) - s / 8) * 7), 0, 255); A[k + 3] = 255; }
    // the land cover's shares (r forest, g rock and scree, b water), softened over 3 x 3 cells
    const lx = L.nx, lz = L.nz, B = new Uint8Array(lx * lz * 4), W = [1, 2, 1], CH = { 1: 0, 4: 1, 5: 2 };
    for (let j = 0; j < lz; j++) for (let i = 0; i < lx; i++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const c = CH[P.lc[clamp(j + b, 0, lz - 1) * lx + clamp(i + a, 0, lx - 1)]]; if (c != null) B[(j * lx + i) * 4 + c] += W[a + 1] * W[b + 1] * 15; }
    const U = { tN: { value: tex(A, nx, nz) }, tL: { value: tex(B, lx, lz) }, tP: { value: klPat() }, tC: { value: klCrowns(lo ? 256 : 512) }, uCam: { value: new THREE.Vector3() }, uKR: { value: new THREE.Vector2(196, 260) }, uHz: { value: new THREE.Color(0xc4d0de) }, uAir: air, uFg: { value: new THREE.Vector3(56, 231, 0) },
      uDem: { value: new THREE.Vector4(Q.x0 - Q.cell / 2, Q.z0 - Q.cell / 2, 1 / (nx * Q.cell), 1 / (nz * Q.cell)) }, uLc: { value: new THREE.Vector4(L.x0, L.z0, 1 / (lx * L.cell), 1 / (lz * L.cell)) } };
    own.push(U.tN.value, U.tL.value, U.tC.value);   // (made for this build and only in the uniforms, where Render does not look: freed with the scenery)
    // alpha: broad patches of the meadow and the rapids (0.5 without them), instead of the built-up share, which nothing reads
    { const R = rng(5705), n = 24, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = R(); const sm = (t) => t * t * (3 - 2 * t), v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), p = sm(x - i), q = sm(y - j), g = (i, j) => a[(j % n) * n + i % n]; return lerp(lerp(g(i, j), g(i + 1, j), p), lerp(g(i, j + 1), g(i + 1, j + 1), p), q); };
      for (let j = 0; j < lz; j++) for (let i = 0; i < lx; i++) { const x = i * L.cell, y = j * L.cell; B[(j * lx + i) * 4 + 3] = clamp(Math.round(255 * (0.5 + (v(x / 95, y / 95) - 0.5) * 0.5 + (v(x / 37, y / 37) - 0.5) * 0.45)), 0, 255); } }
    let far = 271; const vis = (def.megla && def.megla.vid) || 23, m = new THREE.MeshLambertMaterial({ fog: false, color: new THREE.Color(0.5, 0.4, 0.3) }), mesh = V.mesh, g = mesh.geometry, au = UNS !== 'summer';   // (the colour is not drawn: it is earth, which winter's season code snows over, and kWi reads the snow from it)
    m.onBeforeCompile = (sh, r) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRim;\nuniform vec3 uCam;\nuniform vec2 uKR;\nvarying vec3 vKW;\nvarying float vKr;')
        .replace('#include <project_vertex>', ['#include <project_vertex>', 'vKW = position; vKr = aRim;',
          'float kD = length( position - uCam ), kR = uKR.x + ( uKR.y - uKR.x ) * ( 1.0 - exp( -max( 0.0, kD - 400.0 ) / 3000.0 ) );',
          'gl_Position.z = -projectionMatrix[ 2 ][ 2 ] * gl_Position.w + projectionMatrix[ 3 ][ 2 ] * kD / kR;   // (as if it stood at kR on the same line of sight)'].join('\n'));
      const KL = lo ? [0.74, 0.56, 0.41, 0.28, 0.17, 0.07] : [0.78, 0.62, 0.48, 0.35, 0.22, 0.09];
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', '#ifdef KL_RAIN', '#define KWET true', '#else', '#define KWET ( uFg.z > 0.5 )', '#endif', 'uniform sampler2D tN, tL, tP, tC;', 'uniform vec3 uCam, uHz;', 'uniform vec3 uAir;', 'uniform vec3 uFg;', 'uniform vec4 uDem, uLc;', 'varying vec3 vKW;', 'varying float vKr;', 'vec3 kDir, kInd;'].join('\n'))
        .replace('#include <map_fragment>', [
          'vec4 kn = texture2D( tN, ( vKW.xz - uDem.xy ) * uDem.zw ), kl = texture2D( tL, ( vKW.xz - uLc.xy ) * uLc.zw );',
          'vec3 kN; kN.xz = kn.xy * 2.0 - 1.0; kN.y = sqrt( max( 0.03, 1.0 - dot( kN.xz, kN.xz ) ) );',
          'vec3 kS = vec3( 0.0, 1.0, 0.0 ), kSc = vec3( 0.0 );', '#if NUM_DIR_LIGHTS > 0', 'kS = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; kSc = directionalLights[ 0 ].color;', '#endif',
          'float kwa = smoothstep( 0.42, 0.56, kl.b ), kst = 1.0 - smoothstep( 0.6, 0.8, kN.y + ( kl.a - 0.5 ) * 0.3 ), kf = smoothstep( 0.2, 0.75, kl.r ) * ( 1.0 - 0.85 * kst ) * ( 1.0 - kwa );   // (water; steep: bare rock; how thick the wood)',
          'vec3 kc = vec3( 0.0 ), kM = kN; float kNL = dot( kN, kS ), kLit = smoothstep( -0.04, 0.1, kNL ), kAo = mix( 0.7, 1.25, kn.b ), kT = 0.0, kr = 0.0;',
          '// the wood: the baked crowns looked at in ' + KL.length + ' layers from the top down along the line of sight; the first one a crown reaches is seen',
          'if ( kf > 0.03 ) {',
          '  vec3 kv = vKW - uCam; float kse = max( 0.3 * length( kv ), - kv.y - dot( kN.xz, kv.xz ) / kN.y ); vec2 kb = vKW.xz / 128.0, kd = kv.xz * ( 27.0 / 128.0 / kse ); vec4 kC; float kg = 0.0, kp = -0.3, kH = 0.0, kY = 1.0;',
          ...KL.map((y, i) => '  ' + 'if ( ' + (i ? 'kg <= 0.0' : 'true') + (i % 2 === 0 ? ' && ! KWET' : '') + ' ) { ' + (i ? 'if ( kY < 1.0 ) kp = min( kg, -1e-3 ); ' : '') + 'kC = texture2D( tC, kb - kd * ' + y.toFixed(3) + ' ); kg = kC.b * smoothstep( kC.a - 0.03, kC.a + 0.03, kf * 1.2 - 0.1 ) - ' + y.toFixed(3) + '; kH = mix( ' + y.toFixed(3) + ', kY, clamp( kg / ( kg - kp ), 0.0, 1.0 ) ); kY = ' + y.toFixed(3) + '; }'),   // (in the rain every other one)
          '  kT = smoothstep( -0.03, 0.02, kg ); kH = max( kH, kC.b * 0.7 );',
          '  vec3 kCn; kCn.xz = kC.xy * 2.0 - 1.0; kCn.y = sqrt( max( 0.05, 1.0 - dot( kCn.xz, kCn.xz ) ) );',
          '  kc = mix( vec3( 0.11, 0.18, 0.14 ), vec3( 0.225, 0.345, 0.27 ), kH * 1.1 ) * ( 0.8 + 0.4 * fract( kC.a * 7.31 ) ); kM = mix( kN, kCn, kT ); kAo = mix( kAo * ( 1.0 - 0.45 * kf ), 0.4 + 0.85 * kH, kT );',
          '}',
          'if ( kT < 0.99 ) {   // (the ground between the crowns)',
          '  kr = max( kst, smoothstep( 0.3, 0.7, kl.g ) * ( 1.0 - smoothstep( 0.7, 0.88, kN.y ) ) ); vec4 kg = texture2D( tP, vKW.xz / 128.0 );',
          '  vec3 kq = mix( ' + (au ? 'vec3( 0.45, 0.395, 0.215 ), vec3( 0.54, 0.46, 0.29 )' : 'vec3( 0.33, 0.36, 0.205 ), vec3( 0.49, 0.44, 0.295 )') + ', clamp( 0.45 + ( kl.a - 0.5 ) * 2.4 + dot( kN.xz, vec2( -0.5, 0.75 ) ) * 0.5, 0.0, 1.0 ) ) * kg.b * 2.0;   // (the meadow: drier towards the south-west)',
          '  kq = mix( kq, vec3( 0.47, 0.435, 0.39 ) * kg.r * 2.0, smoothstep( 0.3, 0.7, kl.g + ( kg.g - 0.5 ) * 0.4 ) * 0.75 );   // (scree)',
          '  kq = mix( kq, vec3( 0.145, 0.155, 0.11 ) * ( 0.6 + kg.b ), kf * 0.9 );   // (the wood\'s floor)',
          '  float kpg = 0.5;',
          '  if ( kr > 0.02 ) {   // (rock: along the contour and up, by the nearer of two directions; the warm brown of the rocks by the road)',
          '    vec2 ka = abs( kN.xz ); float kA = smoothstep( 0.42, 0.58, ka.x / ( ka.x + ka.y + 1e-3 ) ); vec4 kp = kA < ( KWET ? 0.5 : 0.02 ) ? texture2D( tP, vKW.xy / 128.0 ) : kA > ( KWET ? 0.5 : 0.98 ) ? texture2D( tP, vKW.zy / 128.0 ) : mix( texture2D( tP, vKW.xy / 128.0 ), texture2D( tP, vKW.zy / 128.0 ), kA );',
          '    kpg = kp.g; kr = smoothstep( 0.0, 1.0, clamp( kr + ( kpg - 0.5 ) * 0.6 * kr, 0.0, 1.0 ) ); kq = mix( kq, vec3( 0.47, 0.41, 0.36 ) * ( 0.86 + 0.28 * kl.a ) * kpg * 2.0, kr ); if ( kT < 0.5 ) kM.xz += ( kA > 0.5 ? vec2( 0.0, 1.0 ) : vec2( 1.0, 0.0 ) ) * ( 0.5 - kp.a ) * 0.9 * kr;',
          '  }',
          '  kq = mix( kq, vec3( 0.52, 0.5, 0.46 ) * kg.r * 2.0, smoothstep( 0.16, 0.36, kl.b ) * ( 1.0 - kr ) );   // (the river\'s gravel)',
          '  kq = mix( kq, mix( vec3( 0.36, 0.45, 0.43 ), vec3( 0.8, 0.84, 0.83 ), smoothstep( 0.52, 0.72, kg.g * 0.6 + kl.a * 0.4 ) ), kwa ); kM = mix( kM, vec3( 0.0, 1.0, 0.0 ), kwa );   // (the Chenab: silty, white over the rapids)',
          ...(au ? ['  kq = mix( kq, vec3( 0.86, 0.89, 0.94 ) * ( 0.94 + 0.12 * kg.b ), clamp( ( diffuse.b - 0.3 ) * 2.42, 0.0, 1.0 ) * 0.95 * ( 1.0 - kwa ) * ( 1.0 - 0.8 * smoothstep( 0.3, 0.7, kr + ( 0.5 - kpg ) * 0.5 ) ) );   // (winter: snow on all but the river and the steep rock)'] : []),
          '  kc = mix( kq, kc, kT );',
          '}',
          ...(au ? ['kc = mix( kc, vec3( 0.86, 0.9, 0.95 ), kT * clamp( ( diffuse.b - 0.3 ) * 2.42, 0.0, 1.0 ) * 0.3 );'] : []),
          'kM = normalize( kM );',
          'kc = mix( kc, dot( kc, vec3( 0.3, 0.5, 0.2 ) ) * vec3( 1.02, 1.0, 0.97 ), 0.62 * uFg.z * kr * ( 1.0 - kT ) );   // (wet schist: dark grey, its rust-brown gone)',
          'diffuseColor.rgb = kc * ( 1.0 - 0.36 * uFg.z * ( 1.0 - kwa )' + (au ? ' * ( 1.0 - clamp( ( diffuse.b - 0.3 ) * 2.42, 0.0, 1.0 ) )' : '') + ' );   // (wet in the rain)',
          'kDir = kSc * saturate( dot( kM, kS ) ) * kLit * ( 1.0 - 0.5 * kf * ( 1.0 - kT ) ); kInd = ambientLightColor + kSc * 0.1 * saturate( - dot( kN.xz, kS.xz ) * 1.4 );   // (the floor in the trees\' shade; and the sunlit slope opposite shines back)',
          '#if NUM_HEMI_LIGHTS > 0', 'kInd += mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, 0.5 * kM.y + 0.5 );', '#endif',
          'kInd = kAo * mix( kInd, dot( kInd, vec3( 0.3333 ) ) * vec3( 1.12, 1.0, 0.88 ), 0.8 * kr * ( 1.0 - kT ) );   // (the rock stays warm in the shade too, like the rocks by the road)'].join('\n'))
        .replace(/reflectedLight\.directDiffuse \*= BRDF_Diffuse_Lambert\( diffuseColor\.rgb \) \* getShadowMask\(\);/, 'reflectedLight.directDiffuse = kDir * diffuseColor.rgb; reflectedLight.indirectDiffuse = kInd * diffuseColor.rgb;')
        .replace('#include <dithering_fragment>', ['#include <dithering_fragment>', 'float kDist = distance( vKW, uCam ), kHz = min( smoothstep( uFg.x, uFg.y, kDist ), 1.0 - exp( -kDist * 0.001 * uAir.x ) );   // (as klAir)',
          'vec2 kEu = ( vKW.xz - uDem.xy ) * uDem.zw, kEm = min( kEu, 1.0 - kEu ) / uDem.zw; kHz = max( max( kHz, vKr ), smoothstep( 520.0, 40.0, min( kEm.x, kEm.y ) + ( kl.a - 0.5 ) * 260.0 ) );   // (the model\'s end in thickening air, worked out for every pixel: over the large triangles of the rim it was drawn out into a comb)',
          ' gl_FragColor.rgb = mix( gl_FragColor.rgb, uHz * mix( vec3( 0.74, 0.88, 1.04 ), vec3( 1.0 ), kHz ), kHz );   // (thin air blue, thick air pale)'].join('\n')); };
    m.customProgramCacheKey = () => 'klValley' + (au ? '-au' : '') + (lo ? '-lo' : '');
    g.attributes.position.array.set(V.P0); g.attributes.position.needsUpdate = true; { const F = new Float32Array(V.rim);   // (the model's end hidden in 520 m of thickening air: in the fragment shader)
      for (let k = 0; k < F.length; k++) { const x = V.P0[k * 3], z = V.P0[k * 3 + 2];
        const u = clamp((x - Q.x0) / Q.cell, 0, nx - 1.001), v = clamp((z - Q.z0) / Q.cell, 0, nz - 1.001), o = Math.floor(v) * nx + Math.floor(u), a = u % 1, b = v % 1, d = (i) => h[i] - P.dem[i];
        g.attributes.position.array[k * 3 + 1] += lerp(lerp(d(o), d(o + 1), a), lerp(d(o + nx), d(o + nx + 1), a), b); } g.setAttribute('aRim', new THREE.BufferAttribute(F, 1)); }
    g.deleteAttribute('color'); g.deleteAttribute('aHz');
    klRainMat(m); mesh.material = m; mesh.renderOrder = 0.4;   // (after the plants and the road, before the terrain tiles, some of which lie under it)
    mesh.userData.rob = mesh.userData.lj = true;   // (its true places reach over the near ground, where it is not drawn: no roof over the animals, World.life)
    mesh.onBeforeRender = (r, sc) => { if (sc && sc.fog) { U.uHz.value.copy(sc.fog.color); const C = dyn && dyn.clouds, w = C && C.k0 > 0 ? clamp(1 - C.K.value / C.k0, 0, 1) : 0; U.uFg.value.set(sc.fog.near, sc.fog.far, w); klRain.value = w; if (w > 0.99) klRainOn(true); else if (w < 0.9) klRainOn(false); air.value.set(3.912 / lerp(vis, 2.2, w), far - lerp(121, 95, w), far - 79); if (air.low) air.low.value.set(air.value.x, lerp(air.value.y, 70, w), lerp(air.value.z, 105, w)); } };   // (w: how much it rains, read from the clouds' shadows, which Render takes away with the rain; the air is then clear to 2.2 km)
    const twins = klPre(mesh.parent), before = mesh.onBeforeRender; mesh.onBeforeRender = (r, sc) => { before(r, sc); twins(r); };
    V.upd = (v, cam) => { mesh.visible = !!cam; if (cam) { U.uCam.value.copy(cam.position); far = cam.far; U.uKR.value.set(far - 75, far - 11); } };
    return V;
  }
  function unTileOn(ti, tj) {   // 0: none, 1: full tile (5 m cells), 2: coarse outer ring (10 m cells, in the haze)
    const G = API.VR.G, L = VRC * VRT, d = vrDist(G.x0 + (ti + 0.5) * L, G.z0 + (tj + 0.5) * L);
    return d < 300 ? 1 : d < 440 ? 2 : 0;
  }
  /* Killar: the road's surface is drawn with its hollows and its tilt (def.cross: up to ~0.35 m under its profile), the ground under it lies 0.3 m
     under the profile: in the deepest hollows the ground's 5 m triangles came up through the gravel. Where the drawn ground is less than 5 cm
     under the drawn road, the tiles' vertices under the road (only those) go down by what is missing. Only the picture: unGround, def.floor and
     def.rock keep their heights. Returns Map(grid vertex -> metres down) */
  function unSink(T, w) {
    const G = API.VR.G, M = new Map(), o2 = { dy: 0, sl: 0 }, LAT = 21, A = new Float32Array(LAT), B = new Float32Array(LAT), oAt = (c) => w * (c / 10 - 1);
    const row = (i, a) => { for (let c = 0; c < LAT; c++) { T.bankAt(i * T.ds, oAt(c), o2); a[c] = T.hy[i] + 0.02 + o2.dy; } };
    row(0, B);
    for (let i = 0; i < T.N - 1; i++) { A.set(B); row(i + 1, B);
      for (const u of [0, 0.5]) for (let c = 0; c < LAT; c++) {
        const o = oAt(c), x = lerp(T.px[i] + T.nx[i] * o, T.px[i + 1] + T.nx[i + 1] * o, u), z = lerp(T.pz[i] + T.nz[i] * o, T.pz[i + 1] + T.nz[i + 1] * o, u);
        const gx = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), a = Math.floor(gx), b = Math.floor(gz), p = gx - a, q = gz - b;
        const V = p + q <= 1 ? [[a, b, 1 - p - q], [a + 1, b, p], [a, b + 1, q]] : [[a + 1, b + 1, p + q - 1], [a, b + 1, 1 - p], [a + 1, b, 1 - q]];   // (unGround's two triangles)
        let g = 0; for (const [k, l, t] of V) g += t * (unGH(k, l) - (M.get(l * G.nx + k) || 0));
        const d = g + 0.05 - lerp(A[c], B[c], u); if (d <= 0) continue;
        const under = V.filter(([k, l]) => Math.abs((G.x0 + k * VRC - T.px[i]) * T.nx[i] + (G.z0 + l * VRC - T.pz[i]) * T.nz[i]) < w + 0.3), W = under.reduce((e, v) => e + v[2], 0);
        if (W > 0.15) for (const [k, l] of under) { const n = l * G.nx + k; M.set(n, (M.get(n) || 0) + d / W); }
      } }
    return M;
  }
  function unTileGeo(ti, tj, st, sink) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by unCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = unGH(i, j);
      let nx = -(unGH(i + st, j) - unGH(i - st, j)) / (2 * VRC * st), nz = -(unGH(i, j + st) - unGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h - ((sink && sink.get(j * G.nx + i)) || 0); pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const gk = clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1), c = unCol(x, z, h, ny, nz, G.dd[gk], nx), dk = 1 - 0.4 * sstep(3, 45, unDeep(gk));   // (down in the gorge, below the road: in its shade, a bluer haze)
      col[k * 3] = c[0] * dk; col[k * 3 + 1] = c[1] * dk; col[k * 3 + 2] = UNK ? c[2] * dk : c[2] * (0.08 + 0.92 * dk) + 0.04 * (1 - dk);
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? unTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    const idx = new Uint16Array(m * m * 6); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1; idx[k++] = p; idx[k++] = c; idx[k++] = q; idx[k++] = q; idx[k++] = c; idx[k++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }
  let unATex = null, unAKey = '', unA2Tex = null;   // (the board atlases, made once and reused by every build of the road)
  function unAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): START, FINISH, CP1-CP4 with the altitude, the finish's board, the race's banner
    const key = cps.join('|') + '|' + finA + (UNK ? '|K' : ''); if (unATex && unAKey === key) return unATex;
    if (unATex) unATex.dispose(); unAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(312, 142, 400, 100); txt('FINISH', 512, 196, 92, '#111', 380);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#7a2e1c'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#5b3a22'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#efe3c8'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt(UNK ? 'KILLAR · PANGI VALLEY' : 'UNCOMPAHGRE GORGE', 512, 812, 56, '#f3ead6', 900); txt((UNK ? 'ALT. ' : 'ELEV. ') + finA, 512, 862, 46, '#f3ead6', 900);
    if (UNK) {   // (Killar: the race's banner, a row of prayer-flag colours at the left)
      x.fillStyle = '#7a1f16'; x.fillRect(0, 896, 1024, 128); ['#2a5cb8', '#f0f0ec', '#c8281f', '#2f8a43', '#f2c21b'].forEach((col, k) => { x.fillStyle = col; x.fillRect(12 + k * 40, 912, 34, 96); });
      txt('PANGI HILL RACE', 620, 944, 50, '#fff', 760); txt('KILLAR · HIMACHAL PRADESH', 620, 990, 36, '#ffd23a', 760);
      const t = new THREE.CanvasTexture(c); t.anisotropy = 1; return (unATex = t); }
    x.fillStyle = '#f2f2ee'; x.fillRect(0, 896, 1024, 128); for (let k = 0; k < 7; k++) { x.fillStyle = k % 2 ? '#f2f2ee' : '#b22234'; x.fillRect(0, 896 + k * 128 / 7, 1024, 128 / 7 + 0.5); }   // (the stripes of the US flag, the canton at the left)
    x.fillStyle = '#3c3b6e'; x.fillRect(0, 896, 200, 69); x.fillStyle = '#fff'; for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { x.beginPath(); x.arc(20 + a * 40, 912 + b * 18, 4, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = 'rgba(22,24,28,0.82)'; x.fillRect(230, 916, 780, 92); txt('SAN JUAN HILL CLIMB', 620, 944, 50, '#fff', 760); txt('US 550 · OURAY · COLORADO', 620, 990, 36, '#ffd23a', 760);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 1; return (unATex = t);
  }
  let ukNetT = null;
  function ukNetMat() {   // Killar's rockfall nets (the barrier's and the mesh draped over the slope): one tile 0.6 m square, steel rings ~26 cm across
    // (bundles of wire, each linked with its four neighbours across) over a fine diamond wire mesh; the colour galvanised grey with a little rust
    // everywhere, the alpha only where the wire is (RGBA data, so that the mipmaps far off grey the net to a veil and darken no edge)
    if (!ukNetT) {
      const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
      x.strokeStyle = 'rgba(255,255,255,0.42)'; x.lineWidth = 1.6;
      for (let k = -S; k <= 2 * S; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + S, S); x.stroke(); x.beginPath(); x.moveTo(k, S); x.lineTo(k + S, 0); x.stroke(); }   // (the fine mesh behind)
      x.strokeStyle = '#fff'; x.lineWidth = 6;
      for (const [cx, cy] of [[0, 0], [128, 0], [0, 128], [128, 128], [64, 64], [192, 64], [64, 192], [192, 192]]) for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.beginPath(); x.arc(cx + ox, cy + oy, 52, 0, Math.PI * 2); x.stroke(); }
      const a = x.getImageData(0, 0, S, S).data, d = new Uint8Array(S * S * 4), R = rng(4471);
      for (let p = 0; p < S * S; p++) { const ru = R() < 0.04 ? 0.6 : 0.12 * R(), g = 124 + Math.round((R() - 0.5) * 18);
        d[p * 4] = Math.round(g * (1 - ru) + 118 * ru); d[p * 4 + 1] = Math.round((g + 2) * (1 - ru) + 86 * ru); d[p * 4 + 2] = Math.round((g + 4) * (1 - ru) + 64 * ru); d[p * 4 + 3] = a[p * 4 + 3]; }
      const t = ukNetT = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true;
    }
    return new THREE.MeshLambertMaterial({ map: ukNetT, vertexColors: true, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, depthWrite: false });   // (no depth offset: a tree in front of the net hides it; the draped mesh lies 0.2 m off the rock)
  }
  const UN_BOARDS = [['BEAR CREEK FALLS', '#6b4a22'], ['UNCOMPAHGRE GORGE', '#6b4a22'], ['ALPINE LOOP', '#6b4a22'], ['AVALANCHE AREA', '#e2b21a'], ['FALLING ROCK', '#e2b21a'], ['SLIDE PATH', '#f2f2ee'], ['RIVERSIDE SLIDE', '#f2f2ee'], ['US 550 SOUTH', '#f2f2ee']];
  const KL_BOARDS = [['CHENAB RIVER', '#6b4a22'], ['HANGRUNG NALA', '#6b4a22'], ['NARROW ROAD', '#e2b21a'], ['DRIVE SLOWLY', '#e2b21a'], ['FALLING ROCK', '#e2b21a'], ['LANDSLIDE AREA', '#e2b21a'], ['KILLAR', '#f2f2ee'], ['KISHTWAR 99 KM', '#f2f2ee']];   // (Killar's)
  let unA2K = false;
  function unAtlas2() {   // the small signs: row 0, the yellow warning diamonds (a curve to the right, to the left; the narrow road) and the chevrons (right, left);
    // rows 4-7, the place boards (two a row, 512 x 128: brown for the sights, yellow warnings, white for the slide paths and the road)
    if (unA2Tex && unA2K === UNK) return unA2Tex;
    if (unA2Tex) unA2Tex.dispose(); unA2K = UNK;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (let k = 0; k < 3; k++) {   // the diamonds: a yellow square turned 45 degrees with a black rim, a black arrow
      const x0 = k * 128 + 64, y0 = 64; x.fillStyle = '#16181c'; x.beginPath(); x.moveTo(x0, y0 - 62); x.lineTo(x0 + 62, y0); x.lineTo(x0, y0 + 62); x.lineTo(x0 - 62, y0); x.closePath(); x.fill();
      x.fillStyle = '#f2c21b'; x.beginPath(); x.moveTo(x0, y0 - 55); x.lineTo(x0 + 55, y0); x.lineTo(x0, y0 + 55); x.lineTo(x0 - 55, y0); x.closePath(); x.fill();
      x.strokeStyle = '#16181c'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath();
      if (k < 2) { const d = k ? -1 : 1; x.moveTo(x0 - 8 * d, y0 + 32); x.lineTo(x0 - 8 * d, y0); x.quadraticCurveTo(x0 - 8 * d, y0 - 18, x0 + 12 * d, y0 - 22); x.stroke(); x.fillStyle = '#16181c'; x.beginPath(); x.moveTo(x0 + 24 * d, y0 - 23); x.lineTo(x0 + 8 * d, y0 - 36); x.lineTo(x0 + 8 * d, y0 - 9); x.closePath(); x.fill(); }
      else { x.moveTo(x0 - 14, y0 - 30); x.quadraticCurveTo(x0 - 5, y0, x0 - 14, y0 + 30); x.moveTo(x0 + 14, y0 - 30); x.quadraticCurveTo(x0 + 5, y0, x0 + 14, y0 + 30); x.stroke(); }
    }
    for (const [k, dir] of [[3, 1], [4, -1]]) {   // the chevrons: black arrows on yellow, pointing the way the road turns
      const x0 = k * 128; x.fillStyle = '#f2c21b'; x.fillRect(x0, 0, 128, 128); x.fillStyle = '#16181c';
      const cx = x0 + 64; x.beginPath(); x.moveTo(cx - 22 * dir, 18); x.lineTo(cx + 22 * dir, 64); x.lineTo(cx - 22 * dir, 110); x.lineTo(cx - 46 * dir, 110); x.lineTo(cx - 2 * dir, 64); x.lineTo(cx - 46 * dir, 18); x.closePath(); x.fill(); }
    (UNK ? KL_BOARDS : UN_BOARDS).forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, dark = bg === '#e2b21a' || bg === '#f2f2ee';
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = dark ? '#16181c' : '#f2f2ee'; x.lineWidth = 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(n, x0 + 256, y0 + 66, 54, dark ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 1; return (unA2Tex = t);
  }
  function unTreeGeo(kind, lo) {   // (lo: the lighter shape of the far chunks, farLo: fewer tiers and tips, the same outline) unit trees (height 1; the instances scale and tint them), shaped for the high cameras: 0 Engelmann spruce and subalpine fir (four drooping
    // tiers, the sunlit tips lighter), 1 the same far from the road (three tiers of four tips: the outline from above is what reads), 2 quaking aspen (a white trunk, a
    // round, lumpy crown of light leaves: green in summer, gold in autumn), 4 the spruce under snow
    const g = new GB(), R = rng(560 + kind), rs = API.ROCK_SMOOTH, au = UNS !== 'summer', snow = [0.93, 0.95, 0.99];
    API.ROCK_SMOOTH = false;
    if (kind === 0 || kind === 4) {
      const col = [0.075, 0.16, 0.115], tip = [0.19, 0.31, 0.22];
      (lo ? [[0.02, 0.31, 0.4, 0.06], [0.32, 0.23, 0.36, 0.05], [0.56, 0.15, 0.3, 0.035]] : [[0.02, 0.31, 0.32, 0.06], [0.23, 0.25, 0.31, 0.05], [0.44, 0.19, 0.28, 0.045], [0.61, 0.13, 0.24, 0.035]]).forEach(([y, r, h, dr], k) => {
        const kk = k % 2 ? 1.1 : 1, c = [col[0] * kk, col[1] * kk, col[2] * kk]; starCone(g, 0, y, 0, r, h, lo ? 3 : 5, kind === 4 ? snow : c, kind === 4 ? c : tip, k * 0.66, dr); });
      cone(g, 0, 0.78, 0, 0.055, 0.22, lo ? 3 : 4, kind === 4 ? snow : col, tip, 0.4);
    } else if (kind === 1) {
      const col = [0.08, 0.165, 0.12], tip = [0.18, 0.3, 0.21];
      (lo ? [[0.03, 0.31, 0.5, 0.06], [0.4, 0.19, 0.42, 0.04]] : [[0.03, 0.31, 0.4, 0.06], [0.33, 0.22, 0.34, 0.045], [0.58, 0.14, 0.27, 0.035]]).forEach(([y, r, h, dr], k) => starCone(g, 0, y, 0, r, h, lo ? 3 : 4, k % 2 ? [col[0] * 1.1, col[1] * 1.1, col[2] * 1.1] : col, tip, k * 0.8, dr));
      cone(g, 0, 0.8, 0, 0.05, 0.2, 3, col, tip, 0.3);
    } else {
      const leaf = au ? [0.95, 0.72, 0.18] : [0.38, 0.55, 0.2], bark = [0.86, 0.86, 0.8];
      cyl(g, 0, -0.02, 0, 0.026, 0.6, 3, bark, null, 0.014);
      API.ROCK_SMOOTH = true;
      puff(g, 0.02, 0.68, -0.02, 0.28, 1.05, leaf, R, 0.5, 0.6, 1.12);   // (one lumpy clump: the outline from above irregular)
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  /* Killar's own trees (the user's choice »cedre, bori, orehi, topoli«, 24. 12. 2026), unit trees as unTreeGeo's: 0 the deodar cedar (broad, blue-grey-green, four
     wide tiers with air between them), 1 the same far from the road, 2 the walnut (a broad, round, lumpy crown on a short trunk), 4 the cedar under snow, 5 the pine
     (a bare trunk, the crown only at the top), 6 the poplar (a tall, narrow crown almost from the ground); lo: the lighter shape of the far chunks */
  // one tier of a conifer's boughs (the faces of World's starCone, as many vertices): the bough tips in the light, the notches between them darker, the top of
  // a tier that hides under the next one (top: false) dark, each lower tier in more shade (f 0 the lowest .. 1 the top one); the normals half the face's own,
  // half out from the trunk: the crown round in the sun, no longer a stack of flat facets
  function klTier(g, y, r, h, n, col, tip, rot, droop, f, top) {
    const m = 2 * n, pts = [], inn = [0, y + h * 0.3, 0], apex = [0, y + h, 0], q = 0.74 + 0.3 * f, mx = (t, k) => [0, 1, 2].map((c) => lerp(col[c], tip[c], t) * k * q);
    const cT = mx(1, 1.16), cN = mx(0.2, 0.8), cA = top ? mx(1, 1.12) : mx(0, 0.62);
    for (let k = 0; k < m; k++) { const a = rot + k / m * TAU, t = k % 2 === 0, rr = t ? r : r * 0.58; pts.push([Math.cos(a) * rr, y + (t ? -droop : h * 0.12), Math.sin(a) * rr]); }
    const out = (p, u) => { const l = Math.hypot(p[0], p[2]) || 1, L = Math.hypot(1, u); return [p[0] / l / L, u / L, p[2] / l / L]; };
    for (let k = 0; k < m; k++) { const a = pts[k], b = pts[(k + 1) % m], mid = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]; g.triON(a, b, apex, out(a, 0.55), out(b, 0.55), out(mid, 1.1), inn, k % 2 ? cN : cT, k % 2 ? cT : cN, cA); }
  }
  function klTreeGeo(kind, lo) {
    const g = new GB(), R = rng(660 + kind), rs = API.ROCK_SMOOTH, au = UNS !== 'summer', snow = [0.93, 0.95, 0.99];
    API.ROCK_SMOOTH = false;
    if (kind === 0 || kind === 1 || kind === 4) {
      const col = kind === 4 ? snow : [0.13, 0.215, 0.18], tip = kind === 4 ? [0.8, 0.86, 0.86] : [0.225, 0.345, 0.29], n = lo ? 3 : kind === 1 ? 4 : 5;
      (lo && kind === 1 ? [[0.08, 0.5, 0.5, 0.03], [0.46, 0.3, 0.54, 0.02]] : lo ? [[0.06, 0.5, 0.36, 0.03], [0.36, 0.38, 0.32, 0.025], [0.62, 0.23, 0.38, 0.02]] : kind === 1 ? [[0.08, 0.5, 0.36, 0.03], [0.36, 0.36, 0.33, 0.025], [0.63, 0.21, 0.37, 0.015]]
        : [[0.06, 0.5, 0.28, 0.035], [0.31, 0.41, 0.23, 0.03], [0.51, 0.3, 0.22, 0.025], [0.7, 0.18, 0.3, 0.015]]).forEach(([y, r, h, dr], k, L) => {
        const kk = k % 2 ? 1.12 : 1, m = n > 4 && k > 1 ? 4 : n; if (kind === 4) starCone(g, 0, y, 0, r, h, m, [col[0] * kk, col[1] * kk, col[2] * kk], tip, k * 0.7, dr);
        else klTier(g, y, r, h, m, col, tip, k * 0.7, dr, k / (L.length - 1), k === L.length - 1); });
    } else if (kind === 5) {
      const col = [0.15, 0.228, 0.15], tip = [0.225, 0.318, 0.222], n = lo ? 3 : 4;
      if (!lo) cyl(g, 0, -0.02, 0, 0.032, 0.6, 3, [0.36, 0.28, 0.22], null, 0.02);
      (lo ? [[0.42, 0.37, 0.3, 0.02], [0.64, 0.27, 0.36, 0.015]] : [[0.4, 0.38, 0.2, 0.05], [0.55, 0.35, 0.2, 0.04], [0.69, 0.27, 0.31, 0.03]]).forEach(([y, r, h, dr], k, L) => klTier(g, y, r, h, n, col, tip, k * 0.9, dr, k / (L.length - 1), k === L.length - 1));
    } else if (kind === 6) {
      const leaf = au ? [0.95, 0.74, 0.18] : [0.36, 0.54, 0.22];
      if (!lo) cyl(g, 0, -0.02, 0, 0.026, 0.3, 3, [0.72, 0.7, 0.62], null, 0.02);
      API.ROCK_SMOOTH = true; puff(g, 0, 0.56, 0, 0.19, 2.3, leaf, R, 0.22, 0.6, 1.15);
    } else {
      const leaf = au ? [0.85, 0.62, 0.2] : [0.3, 0.47, 0.17];
      if (!lo) cyl(g, 0, -0.02, 0, 0.05, 0.42, 3, [0.45, 0.4, 0.34], null, 0.035);
      API.ROCK_SMOOTH = true;
      if (lo) puff(g, 0, 0.6, 0, 0.68, 0.56, leaf, R, 0.22, 0.55, 1.12);
      else for (const [x, y, z, r, sy, k] of [[0.06, 0.79, 0.02, 0.36, 0.52, 1.05], [0.36, 0.6, 0.16, 0.36, 0.56, 0.96], [-0.3, 0.56, 0.26, 0.38, 0.54, 1], [-0.12, 0.62, -0.36, 0.37, 0.56, 0.9]]) puff(g, x, y, z, r, sy, leaf.map(v => v * k), R, 0.42, 0.5, 1.12);   // (four boughs of leaves with dark hollows between them, no one ball)
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // a standing dead spruce (the spruce beetle's grey stands in the San Juans): a bare tapering trunk, three tiers of stiff grey branch stubs; red: one killed
  // last year, its needles still on, rusty red-brown
  function unSnag(g, x, y, z, h, w, rot, red, R) {
    const bk = vary(red ? [0.36, 0.28, 0.22] : [0.55, 0.52, 0.48], R, 0.12), br = red ? vary([0.34, 0.2, 0.13], R, 0.1) : [bk[0] * 0.82, bk[1] * 0.82, bk[2] * 0.82];
    cyl(g, x, y - 0.3, z, Math.max(0.12, h * 0.016), h + 0.3, 3, bk, null, 0.03);
    for (const [f, r] of [[0.3, 0.5], [0.52, 0.36], [0.72, 0.22]]) starCone(g, x, y + h * f, z, w * r * (red ? 0.7 : 1), h * (red ? 0.24 : 0.1), red ? 5 : 3, br, red ? [br[0] * 1.15, br[1] * 1.08, br[2]] : br, rot + f * 5, h * 0.03);
  }
  function unFlowerGeo(lo) {   // (lo: the far chunks' shape, farLo: no stems, two crossed petals a head)   // a clump of wildflowers (the unit about a metre across, height 1; the instance tints the petals): five heads on short stems, each a little
    // star of petals facing up (both faces), a darker heart
    const g = new GB(), R = rng(571), stem = [0.26, 0.36, 0.16];
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R(), d = k ? 0.18 + R() * 0.25 : 0, cx = Math.cos(a) * d, cz = Math.sin(a) * d, h = 0.35 + R() * 0.3, r = 0.07 + R() * 0.04, w = [1, 1, 1], hc = [0.9, 0.85, 0.6];
      if (!lo) { g.triO([cx - 0.012, 0, cz], [cx + 0.012, 0, cz], [cx, h, cz], stem, [cx, h * 0.5, cz + 1]); g.triO([cx - 0.012, 0, cz], [cx, h, cz], [cx + 0.012, 0, cz], stem, [cx, h * 0.5, cz - 1]); }
      for (let q = 0, nq = lo ? 2 : 4; q < nq; q++) { const b = q / nq * TAU + a, c = Math.cos(b), s = Math.sin(b), c2 = Math.cos(b + 0.6), s2 = Math.sin(b + 0.6), P0 = [cx, h + 0.02, cz], P1 = [cx + c * r, h, cz + s * r], P2 = [cx + c2 * r * 0.7, h + 0.01, cz + s2 * r * 0.7];
        g.triO(P0, P1, P2, w, [cx, h - 1, cz], hc, w); g.triO(P0, P2, P1, w, [cx, h + 1, cz], hc, w); } }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }  function unTuftLo() {   // the far chunks' tuft (farLo; as World's tuftGeo, lit like the ground): a low mound of four faces, four of its eight blades
    const P = [], C = [], D = [0.64, 0.66, 0.6], M = [0.8, 0.82, 0.76], TIP = [1.16, 1.12, 0.9];
    for (let k = 0; k < 4; k++) { const a0 = k / 4 * TAU, a1 = (k + 1) / 4 * TAU; P.push(0, 0.3, 0, Math.cos(a0) * 0.36, 0.02, Math.sin(a0) * 0.36, Math.cos(a1) * 0.36, 0.02, Math.sin(a1) * 0.36); C.push(...M, ...D, ...D); }
    for (let k = 0; k < 8; k += 2) { const a = k / 8 * TAU, lean = 0.36 + 0.07 * (k % 3), h = 0.72 + 0.14 * ((k * 5) % 3), w = 0.11, bx = Math.cos(a) * 0.12, bz = Math.sin(a) * 0.12, px = -Math.sin(a) * w, pz = Math.cos(a) * w;
      P.push(bx - px, 0.05, bz - pz, bx + px, 0.05, bz + pz, Math.cos(a) * (0.12 + lean), h, Math.sin(a) * (0.12 + lean)); C.push(...D, ...D, ...TIP); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, k) => (k % 3 === 1 ? 1 : 0)), 3)); return g;
  }
  function unTileLoIdx(m) {   // a full tile's far index (farLo) on its own vertices: 10 m cells of two faces inside, its rim at 5 m (fans from the cells' centres), so no cracks against a neighbour drawn whole
    const n = m + 1, v = (a, b) => b * n + a, I = [];
    for (let b = 0; b < m; b += 2) for (let a = 0; a < m; a += 2) {
      if (a && b && a + 2 < m && b + 2 < m) { const p = v(a, b), q = v(a + 2, b), c = v(a, b + 2), d = v(a + 2, b + 2); I.push(p, c, q, q, c, d); continue; }
      const R = [v(a, b)]; if (!b) R.push(v(a + 1, b)); R.push(v(a + 2, b)); if (a + 2 === m) R.push(v(a + 2, b + 1)); R.push(v(a + 2, b + 2)); if (b + 2 === m) R.push(v(a + 1, b + 2)); R.push(v(a, b + 2)); if (!a) R.push(v(a, b + 1));
      const e = v(a + 1, b + 1); for (let k = 0; k < R.length; k++) I.push(e, R[(k + 1) % R.length], R[k]);
    }
    return new THREE.BufferAttribute(new Uint16Array(I), 1);
  }
  // a chunk of plants none of which is within far metres of the camera drawn with its lighter shape, on NIZKA (LOD.tier 0) a terrain tile as far with its far index (as
  // Kanaba's farLod; dyn.afterCam swaps the geometry every frame: no draws more); L: the list, lg: the lighter geometry, xz: the plants' places (null: a tile, box: its x0, z0, x1, z1)
  function farLo(L, m, lg, far, box) {
    const g = m.geometry, lo = ownRnd(() => new THREE.BufferGeometry());   // (World's own numbers: the seeded race's draws as ever)
    for (const k in lg.attributes) lo.setAttribute(k, lg.attributes[k]); lo.setIndex(lg.index); lo.boundingSphere = g.boundingSphere;
    let xz = null;
    if (!box) { const a = m.instanceMatrix.array; xz = new Float32Array(m.count * 2); for (let k = 0; k < m.count; k++) { xz[k * 2] = m.position.x + a[k * 16 + 12]; xz[k * 2 + 1] = m.position.z + a[k * 16 + 14]; } }
    L.push({ m, full: g, lo, xz, box, d2: far * far, r: g.boundingSphere.radius });
  }
  function farLoAll(L, root, ic, lg, far) {   // every chunk of an IChunks drawn (not its shadow copies: their own material)
    if (!L.hold) { L.hold = new THREE.Group(); L.hold.visible = false; root.add(L.hold); }   // (a hidden mesh of each lighter shape: the seasons (render.js seasonWorld) paint it as the full one, no draws)
    L.hold.add(ownRnd(() => new THREE.Mesh(lg, ic.mat)));
    const pa = ic.base.attributes.position; for (const m of root.children) if (m.isInstancedMesh && m.geometry.attributes.position === pa && m.material === ic.mat) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); farLo(L, m, lg, far); }
  }
  function farLoRun(L, cam, air) {   // (air: klAir's, where the plants have melted away: a chunk wholly behind that is not drawn at all)
    if (air) cam.updateMatrixWorld();   // (this frame's place, also after a cut)
    const cx = cam.position.x, cz = cam.position.z, E = cam.matrixWorld.elements;
    for (const c of L) {
      if (air && !c.box) { const s = c.full.boundingSphere.center, p = c.m.position, A = c.m.material.userData.klAirA || air, z = -((p.x + s.x - cx) * E[8] + (p.y + s.y - cam.position.y) * E[9] + (p.z + s.z - cz) * E[10]) - c.r;
        c.m.layers.mask = z > A.value.z ? 0 : 1; if (!c.m.layers.mask) continue; }
      let near;
      if (c.box) { const b = c.box, dx = Math.max(b[0] - cx, 0, cx - b[2]), dz = Math.max(b[1] - cz, 0, cz - b[3]); near = dx * dx + dz * dz < c.d2; }
      else { const dx = c.m.position.x - cx, dz = c.m.position.z - cz, d = Math.sqrt(dx * dx + dz * dz) - c.r; near = d < 0 || d * d < c.d2;   // (the whole chunk far: lo at once)
        if (near) { near = false; const P = c.xz; for (let k = 0; k < P.length && !near; k += 2) { const ex = P[k] - cx, ez = P[k + 1] - cz; near = ex * ex + ez * ez < c.d2; } } }
      const g = near ? c.full : c.lo; if (c.m.geometry !== g) c.m.geometry = g;
    }
  }

  // the animals of the gorge, life size and a little more (they read from the high cameras), merged into the scenery: 0 a bighorn sheep (brown, the white rump,
  // a ram's heavy curls), 1 a mountain goat (white, short black horns), 2 a mule deer (grey-brown, the white rump, big ears), 3 an elk (tan, the dark neck and
  // head, the pale rump, a bull's antlers). +x forward; graze: the head down in the grass
  function unBeast(g, x, y, z, h, kind, sc, R, male, graze) {
    const D = [[1.5, 0.95, [0.46, 0.36, 0.26], [0.42, 0.32, 0.23], [0.9, 0.86, 0.78]], [1.45, 0.95, [0.9, 0.88, 0.82], [0.88, 0.86, 0.8], [0.92, 0.9, 0.84]], [1.6, 1.0, [0.48, 0.41, 0.33], [0.44, 0.37, 0.3], [0.9, 0.88, 0.82]], [2.3, 1.45, [0.6, 0.46, 0.3], [0.32, 0.24, 0.16], [0.84, 0.74, 0.55]]][kind];
    const L = D[0] * sc, H = D[1] * sc, coat = vary(D[2], R, 0.08), neck = vary(D[3], R, 0.06), rump = D[4], c = Math.cos(h), s = Math.sin(h), Pp = (u, v, w) => [x + c * u - s * w, y + v, z + s * u + c * w], dark = [0.1, 0.09, 0.08];
    const rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true; const br = H * 0.3;
    let p = Pp(0.2 * L, 0.64 * H, 0); ico(g, p[0], p[1], p[2], br * 1.05, 0.86, coat, R, 0.12);
    p = Pp(-0.2 * L, 0.62 * H, 0); ico(g, p[0], p[1], p[2], br, 0.86, coat, R, 0.12);
    p = Pp(-0.4 * L, 0.64 * H, 0); ico(g, p[0], p[1], p[2], br * 0.62, 0.95, rump, R, 0.1);
    const hx = graze ? 0.5 : 0.56, hy = graze ? 0.3 : 1.02; p = Pp(0.42 * L, (graze ? 0.62 : 0.86) * H, 0); ico(g, p[0], p[1], p[2], br * 0.5, graze ? 0.9 : 1.3, neck, R, 0.1);
    const hp = Pp(hx * L, hy * H, 0); ico(g, hp[0], hp[1], hp[2], br * 0.42, 0.85, neck, R, 0.1);
    if (kind === 2) for (const w of [-1, 1]) { const e = Pp(hx * L - 0.05, hy * H + br * 0.45, w * br * 0.45); ico(g, e[0], e[1], e[2], br * 0.22, 0.6, neck, R, 0.1); }   // (the mule deer's ears)
    API.ROCK_SMOOTH = false;
    for (const [u, w] of [[0.28, 0.13], [0.28, -0.13], [-0.3, 0.13], [-0.3, -0.13]]) { const q = Pp(u * L, 0, w * H); box(g, q[0], q[1] - 0.05, q[2], 0.08 * H, 0.52 * H, 0.08 * H, h, kind === 1 ? [0.84, 0.82, 0.76] : [coat[0] * 0.85, coat[1] * 0.85, coat[2] * 0.85]); }
    if (kind === 0 && male) for (const w of [-1, 1]) { const q = Pp(hx * L - 0.06, hy * H + br * 0.15, w * br * 0.55); ico(g, q[0], q[1], q[2], br * 0.36, 0.9, [0.78, 0.68, 0.5], R, 0.15); }   // (the ram's curls)
    if (kind === 1) for (const w of [-1, 1]) { const q = Pp(hx * L - 0.05, hy * H + br * 0.3, w * br * 0.2); cone(g, q[0], q[1], q[2], 0.04 * sc, 0.22 * sc, 3, dark, dark, 0); }
    if (kind === 3 && male) for (const w of [-1, 1]) { const a = Pp(hx * L - 0.1, hy * H + br * 0.3, w * br * 0.25), b = Pp(hx * L - 0.5, hy * H + br * 0.3 + 0.9 * sc, w * 0.55 * sc), m = Pp(hx * L - 0.25, hy * H + 0.5 * sc, w * 0.4 * sc);
      ouRod(g, a, b, 0.04 * sc, [0.62, 0.54, 0.42], 3); ouRod(g, m, [m[0] + c * 0.35 * sc, m[1] + 0.3 * sc, m[2] + s * 0.35 * sc], 0.03 * sc, [0.62, 0.54, 0.42], 3); }   // (the bull's antlers)
    API.ROCK_SMOOTH = rs;
  }
  function unRavenGeo() {   // a raven, wings spread for soaring (x forward, ~1.6 m across at scale 1): the black body and head, the long wedge tail, both faces of the wings
    const g = new GB(), K = [0.05, 0.05, 0.06], R = rng(577);
    API.ROCK_SMOOTH = true; ico(g, 0, 0, 0, 0.16, 0.55, K, R, 0.1); ico(g, 0.2, 0.02, 0, 0.08, 0.8, K, R, 0.1); API.ROCK_SMOOTH = false;
    for (const sd of [-1, 1]) { const A = [0.12, 0, sd * 0.08], B = [-0.12, 0, sd * 0.08], C = [-0.08, 0.08, sd * 0.8], D = [0.1, 0.07, sd * 0.78]; g.quadO(A, B, C, D, K, [0, -1, sd * 0.4]); g.quadO(A, B, C, D, K, [0, 1, sd * 0.4]); }
    g.triO([-0.14, 0, -0.07], [-0.14, 0, 0.07], [-0.46, 0.01, 0], K, [-0.3, -1, 0]); g.triO([-0.14, 0, -0.07], [-0.46, 0.01, 0], [-0.14, 0, 0.07], K, [-0.3, 1, 0]);
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function unStoneGeo() {   // two stones of the scree, sunk in it (the unit about a metre across): four-sided, the tops lit, the feet darker (24 faces)
    const g = new GB(), R = rng(579), C = [[0.6, 0.57, 0.53], [0.55, 0.47, 0.41]];
    for (let k = 0; k < 2; k++) { const a0 = R() * TAU, d = k ? 0.3 : 0, cx = Math.cos(a0) * d, cz = Math.sin(a0) * d, rx = k ? 0.12 : 0.22, ry = rx * (0.6 + R() * 0.3), col = C[k], lo = col.map(v => v * 0.66), hi = col.map(v => v * 1.15), B = [], M = [], top = [cx, ry, cz], inn = [cx, ry * 0.2, cz];
      for (let q = 0; q < 4; q++) { const a = (q + (R() - 0.5) * 0.5) / 4 * TAU + a0, f = 0.8 + R() * 0.4; B.push([cx + Math.cos(a) * rx * f, -ry * 0.25, cz + Math.sin(a) * rx * f]); M.push([cx + Math.cos(a) * rx * f * 0.8, ry * 0.5, cz + Math.sin(a) * rx * f * 0.8]); }
      for (let q = 0; q < 4; q++) { const j = (q + 1) % 4; g.quadO(B[q], B[j], M[j], M[q], col, inn, null, [lo, lo, col, col]); g.triO(M[q], M[j], top, col, inn, col, hi); } }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // a weathered timber building of an old mine (L along x, the downhill side at -z): a stone footing, plank walls grey-brown with age, a rusty tin roof
  // (one end of it caved in: a few sheets missing), dark window holes
  function unMineHouse(g, x, y0, y1, z, rot, L, D, fl, R) {
    const c = Math.cos(rot), s = Math.sin(rot), wood = vary([0.42, 0.36, 0.3], R, 0.15), roof = vary([0.5, 0.3, 0.2], R, 0.2), H = fl * 3.0, yb = y1 + 0.2;
    box(g, x, y0 - 0.4, z, L + 0.3, yb - y0 + 0.4, D + 0.3, rot, [0.5, 0.47, 0.43], null, true);
    box(g, x, yb, z, L, H, D, rot, wood, null, true);
    for (let k = 0; k < Math.floor(L / 2.6); k++) { const u = -L / 2 + 1.3 + k * 2.6; for (let f = 0; f < fl; f++) for (const v of [-D / 2 - 0.02, D / 2 + 0.02]) box(g, x + c * u - s * v, yb + 1.1 + f * 3.0, z + s * u + c * v, 0.8, 1.0, 0.06, rot, [0.08, 0.07, 0.06], null, true); }
    gable(g, x - c * L * 0.12, yb + H, z - s * L * 0.12, L * 0.76 + 0.6, D + 0.8, D * 0.28, rot, roof, wood);
  }
  // Killar: a village house of the Pangi Valley (OpenStreetMap footprint): a stone base levelled into the slope, walls of grey stone or whitewashed, a dark
  // timber band at each floor, small dark windows, a low gable of painted corrugated tin (red, green, blue or bare grey: what the high cameras see)
  function klHouse(g, x, y0, y1, z, rot, L, D, R) {
    const c = Math.cos(rot), s = Math.sin(rot), fl = L * D > 70 ? 2 : 1, H = fl * 2.7, yb = y1 + 0.15, wht = R() < 0.35;
    const wall = vary(wht ? [0.86, 0.84, 0.78] : [0.55, 0.51, 0.46], R, 0.08), wood = vary([0.3, 0.22, 0.15], R, 0.1), roof = vary([[0.62, 0.18, 0.14], [0.2, 0.42, 0.28], [0.22, 0.34, 0.56], [0.6, 0.6, 0.6], [0.6, 0.6, 0.6]][Math.floor(R() * 5)], R, 0.1);
    box(g, x, y0 - 0.4, z, L + 0.3, yb - y0 + 0.4, D + 0.3, rot, [0.48, 0.45, 0.41], null, true);
    box(g, x, yb, z, L, H, D, rot, wall, null, true);
    for (let f = 1; f <= fl; f++) box(g, x, yb + f * 2.7 - 0.25, z, L + 0.08, 0.22, D + 0.08, rot, wood, null, true);
    for (let k = 0; k < Math.floor(L / 2.4); k++) { const u = -L / 2 + 1.2 + k * 2.4; for (let f = 0; f < fl; f++) for (const v of [-D / 2 - 0.02, D / 2 + 0.02]) box(g, x + c * u - s * v, yb + 0.95 + f * 2.7, z + s * u + c * v, 0.7, 0.9, 0.06, rot, [0.08, 0.07, 0.06], null, true); }
    gable(g, x, yb + H, z, L + 0.7, D + 0.8, D * 0.16, rot, roof, wall);
  }
  // a timber headframe over an old shaft: four legs leaning in, cross braces, the sheave wheel at the top
  function unHeadframe(g, x, y, z, rot, R) {
    const wood = vary([0.38, 0.32, 0.26], R, 0.12), H = 9 + R() * 3, c = Math.cos(rot), s = Math.sin(rot);
    for (const [u, v] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) ouRod(g, [x + c * u - s * v, y - 0.3, z + s * u + c * v], [x + c * u * 0.3 - s * v * 0.3, y + H, z + s * u * 0.3 + c * v * 0.3], 0.16, wood, 4);
    for (const hh of [2.8, 5.6]) { const k = 1 - hh / H * 0.7; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) ouRod(g, [x + 1.6 * k * (c * a[0] - s * a[1]), y + hh, z + 1.6 * k * (s * a[0] + c * a[1])], [x + 1.6 * k * (c * b[0] - s * b[1]), y + hh, z + 1.6 * k * (s * b[0] + c * b[1])], 0.1, wood, 4); }
    box(g, x, y + H - 0.1, z, 1.4, 0.4, 1.4, rot, wood); cyl(g, x, y + H + 0.3, z, 0.9, 0.18, 10, [0.32, 0.22, 0.16]);
  }
  function buildUncompahgre(scene, tex, opts) {
    const R = rng(5511), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    klRM.length = 0; klRn = false; UNS = opts.season === 'autumn' || opts.season === 'winter' ? 'autumn' : 'summer';   // (as Vršič: summer green; autumn and winter the autumn look, which winter's season code snows over)
    UNK = T.def.theme === 'killar';
    const out = { root, dyn: {}, groundH: unGround, camFloor: unGround, props: [], farClip: true, ownTex: [], dust: [0.66, 0.6, 0.52], season: UNS, paintFor: (s) => (s === 'autumn' || s === 'winter' ? 'autumn' : 'summer') };
    vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base;
    P.c1 = valueNoise2(811, 140); P.c2 = valueNoise2(812, 60); P.c3 = valueNoise2(813, 200); P.c4 = valueNoise2(814, 110); P.c5 = valueNoise2(815, 26);
    UNW = null;
    if (T.dropAt) { UNW = [new Float32Array(N), new Float32Array(N)]; for (let sd = 0; sd < 2; sd++) { const D = T.dropAt[sd], W = UNW[sd]; for (let i = 0; i < N; i++) { let s = 0; for (let o = -6; o <= 6; o++) s += D[clamp(i + o, 0, N - 1)]; W[i] = sstep(0.1, 0.75, s / 13); } } }
    UNC = null;   // the creeks' courses (def.creeks, every 3 m), their water's level falling downstream (the real terrain along them, a running minimum, smoothed)
    if (def.creeks && def.creeks.length) {
      const L = [], cells = new Map();
      for (const cr of def.creeks) {
        const W = cr[0] <= 2 ? 1.3 : cr[0] >= 6 ? 7 : cr[0], xs = [], zs = [];   // (the brooks narrower, the river a little wider)
        for (let k = 1; k + 3 < cr.length; k += 2) { const ax = cr[k], az = cr[k + 1], bx = cr[k + 2], bz = cr[k + 3], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 3)); for (let m = 0; m < n; m++) { xs.push(ax + (bx - ax) * m / n); zs.push(az + (bz - az) * m / n); } }
        xs.push(cr[cr.length - 2]); zs.push(cr[cr.length - 1]);
        let y = xs.map((x, k) => vrDem(x, zs[k])); if (y[0] < y[y.length - 1]) { xs.reverse(); zs.reverse(); y.reverse(); }   // (upstream first)
        for (let it = 0; it < 3; it++) { for (let k = 1; k < y.length; k++) y[k] = Math.min(y[k], y[k - 1]); const o = y.slice(); for (let k = 1; k < y.length - 1; k++) y[k] = (o[k - 1] + 2 * o[k] + o[k + 1]) / 4; }
        for (let k = 1; k < y.length; k++) y[k] = Math.min(y[k], y[k - 1]);
        const C = { hw: W / 2, x: xs, z: zs, y: y.map(v => v - 0.4) }, ci = L.length; L.push(C);
        for (let k = 0; k < xs.length - 1; k++) { const m = C.hw + 24, x0 = Math.floor((Math.min(xs[k], xs[k + 1]) - m) / 16), x1 = Math.floor((Math.max(xs[k], xs[k + 1]) + m) / 16), z0 = Math.floor((Math.min(zs[k], zs[k + 1]) - m) / 16), z1 = Math.floor((Math.max(zs[k], zs[k + 1]) + m) / 16);
          for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const key = a + ',' + b; let A = cells.get(key); if (!A) cells.set(key, A = []); A.push(ci, k); } }
      }
      UNC = { L, cells };
    }
    UNF = null;
    if (def.falls) { const i = T.nearestIdx(def.falls[0], def.falls[1]), up = (sd) => vrFar(T.px[i] + T.nx[i] * sd * 40, T.pz[i] + T.nz[i] * sd * 40), sd = up(1) < up(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + 1.5;   // (out: the gorge's side)
      UNF = { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, dx: T.nx[i] * sd, dz: T.nz[i] * sd, y: T.hy[i] - 4.6, i }; }
    // the galleries ([from, to, the mountain's side, 1: a tunnel], metres after the start line) per sample
    const galAt = new Int8Array(N), GAL = (def.galleries || []).map(([a, b, sd, k]) => ({ s0: sStart + a, s1: sStart + b, sd, rock: k === 1 }));
    for (const G of GAL) for (let s = G.s0; s <= G.s1; s += T.ds / 2) galAt[T.idx(s)] = G.sd;
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const dropAt = (i, side) => !!(T.dropAt && T.dropAt[side > 0 ? 1 : 0][i]);
    // the buildings (def.bld: OpenStreetMap footprints, small timber sheds and cabins here): clear of the road
    const blds = [];
    for (const b of def.bld || []) {
      const [x, z, L, W, ang] = b; if (L < 2.5 || W < 2.5) continue;
      const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
      for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const n = vrNear(x + c * u - s * v, z + s * u + c * v); if (n.i >= 0 && n.dd < 1.5) ok = false; }
      if (ok) blds.push({ x, z, L, W, ang });
    }
    // the old mines (def.mines [metres after the start line, side, metres out]): a level plot for the ore house, the headframe beside it, the tailings below
    const mines = (def.mines || []).map(([d, sd, o]) => { const [x, z, i] = onSide(sStart + d, sd, o - (sd > 0 ? T.br[T.idx(sStart + d)] : T.bl[T.idx(sStart + d)])); return { x, z, i, sd, d, rot: T.hd[i] }; });
    for (const M of mines) { M.pad = { x: M.x, z: M.z, r: 7, b: 9, h: vrFar(M.x, M.z) }; P.pads.push(M.pad); }
    // the car parks: at the finish (beside the road past the line, on the side where the ground lies nearer the road's height) and before the start
    // (the cars held at the closed road)
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * (r + 6), T.pz[i] + T.nz[i] * sd * (r + 6)) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 14, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(sFin + 60, 13); P.pads.push(padF);
    const padS = padBeside(Math.max(30, sStart - 70), 10); P.pads.push(padS);
    const pulls = [];   // the turnouts where the spectators left their cars (the overlook by Bear Creek Falls, the Alpine Loop junction, two more): a level plot beside the road, never on a drop's side
    for (const d of def.pulls || [655, 935, 2640, 4690]) { const s0 = sStart + d, i = T.idx(s0); if (s0 > sFin - 60 || galAt[i] || galAt[T.idx(s0 - 25)] || galAt[T.idx(s0 + 25)]) continue;
      const far = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * 18, T.pz[i] + T.nz[i] * sd * 18) - T.hy[i]), sd = dropAt(i, 1) || dropAt(T.idx(s0 + 15), 1) ? -1 : dropAt(i, -1) || dropAt(T.idx(s0 + 15), -1) ? 1 : far(1) < far(-1) ? 1 : -1;
      if (dropAt(i, sd) || dropAt(T.idx(s0 - 15), sd) || dropAt(T.idx(s0 + 15), sd)) continue;
      const r = 8.5, o = (sd > 0 ? T.br[i] : T.bl[i]) + r - 1.2, pad = { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 12, h: T.hy[i] - 0.22, sd, i };
      P.pads.push(pad); pulls.push(pad); }
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees and buildings between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots, the water) for the trees and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    stubExcl(exclPush);   // (nothing grows or stands on the side roads)
    if (UNK && World.killarObcestje) World.killarObcestje.keepOut(exclPush, T);   // (the roads by the track from OSM, js/world-killar-obcestje.js: nothing grows or stands on them)
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    for (const M of mines) exclPush(M.x, M.z, 11);
    exclPush(padF.x, padF.z, padF.r + 4); exclPush(padS.x, padS.z, padS.r + 4);
    for (const p of pulls) exclPush(p.x, p.z, p.r + 3);
    out.marks = {};   // (where the landmarks stand: the tests look for them)

    /* ---- terrain tiles, the reservoir below the start ---- */
    let nFar = 0;
    const tMat = UNK ? unSharp(pkGroundMat()) : pkGroundMat(), loT = LOD.tier === 0, FL = loT || UNK ? [] : null, FAR = { tile: 115, tree: 90, plant: loT ? 60 : 75, tuft: loT ? 60 : 45 };   // (farLo's list; SREDNJA and VISOKA: the plants only, from further away)
    {
      const G = P.G, grp = new THREE.Group(), sink = UNK && T.bankAt ? unSink(T, T.w) : null; root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = unTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(unTileGeo(ti, tj, on, sink), tMat); m.receiveShadow = true; if (UNK) m.renderOrder = 0.5;   // (after the plants and the road: no ground shaded where they stand)
        m.matrixAutoUpdate = false; grp.add(m);
        if (loT && on === 1) { const L = VRC * VRT, x0 = G.x0 + ti * L, z0 = G.z0 + tj * L; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
          if (UNK) m.userData.klLo = true;   // (its own mesh, not joined by js/telefon-spoj.js: the first swap to the far index split the joined ones again, after winter had painted only those: no snow on the ground on NIZKA)
          farLo(FL, m, { attributes: m.geometry.attributes, index: FL.tIdx || (FL.tIdx = unTileLoIdx(VRT)) }, FAR.tile, [x0, z0, x0 + L, z0 + L]); }
      }
      const wMat = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 50, specular: 0x24343c });
      for (const L of P.lakes) {
        const deep = [0.08, 0.24, 0.24], shal = [0.3, 0.46, 0.4], sky = [0.48, 0.62, 0.72], g = new GB(true), uv = (q) => [q[0] / 14, -q[2] / 14];
        for (let z0 = Math.floor((L.z0 - 8) / 4) * 4; z0 < L.z1 + 8; z0 += 4) for (let x0 = Math.floor((L.x0 - 8) / 4) * 4; x0 < L.x1 + 8; x0 += 4) {
          if (!(unGround(x0, z0) < L.h + 0.4 || unGround(x0 + 4, z0) < L.h + 0.4 || unGround(x0, z0 + 4) < L.h + 0.4 || unGround(x0 + 4, z0 + 4) < L.h + 0.4)) continue;
          const wc = (x, z) => { const e = vrWater(x, z).e, ks = 0.4 * sstep(0.55, 0.8, P.n2(x * 2.2, z * 2.2)); return [0, 1, 2].map(k => lerp(lerp(shal[k], deep[k], sstep(2, 14, e)), sky[k], ks)); };
          const A = [x0, L.h, z0], B = [x0 + 4, L.h, z0], C = [x0 + 4, L.h, z0 + 4], D = [x0, L.h, z0 + 4];
          g.quadUp(A, B, C, D, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(D[0], D[2])], [uv(A), uv(B), uv(C), uv(D)]);
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); out.dyn.water = tex.water; }
      }
    }

    /* ---- the road: asphalt with white edge lines and a double yellow centre line, a gravel shoulder, then the verge out past the edge: up to the foot
       of the cut on the mountain's side, on a drop a rough lip of rock and the cliff straight down; on the bridge the deck out to its parapets (Killar: none, to its bare edge), in the
       tunnel and the shed a concrete floor out to the walls (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    const gMat = new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true });
    if (UNK) { klFlat(gMat); klFlat(sMat); }   // (Killar: only the bridge's bare concrete)
    const rMat = UNK ? new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 4, specular: 0x14110d, vertexColors: true }) : null;   // (Killar: the gravel road, on the asphalt's uvs)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const onBr = new Uint8Array(N), sw = 0.5;
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    const SB = stubGeo({ gCol: unGCol, paveC: [0.8, 0.8, 0.81], gravC: [0.7, 0.65, 0.58], shC: [0.7, 0.65, 0.58], line: 'solid' });   // the side roads (their mouths; their surfaces in the road's chunks below)   // (the side roads' gravel the colour of the road's own shoulder: gc below)
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];
      const ms = stubVerge(SB, i, side, e + sw, bar); if (ms) return ms;   // (a side road's mouth: no ditch, the verge at its surface)
      if (galAt[i]) return [[e + sw, -0.02], [bar - 0.3, -0.02], [bar + 0.2, 0.18], [bar + 0.5, 0.2], [bar + 0.9, 0.2]];   // (a gallery: a concrete kerb along its walls)
      const y = T.hy[i], gAt = (o) => { const q = side * o; return unGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (UNW && UNW[side > 0 ? 1 : 0][i] > 0.5) return [[e + sw, -0.02], [bar - 0.15, -0.05], [bar + 0.25, gAt(bar + 0.25) * 0.5 - 0.1], [bar + 0.9, gAt(bar + 0.9) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (the edge of a drop: a rough lip, then the cliff)
      if (UNK) {   // Killar: no ditch and no verge of its own (the user's decision of 9. 11. 2026 at ~22.17, »zbrisi ta koridor«): from the shoulder on the meadow, level with the road, then down
        // or up to the slope, drawn as the terrain (mead: the terrain's own colours and material, below)
        const y4 = gAt(bar + 1.9) + 0.03, y2 = Math.max(-0.12, gAt(bar + 0.4) + 0.05), r = [[e + sw, -0.02], lift(Math.max(e + sw + 0.4, bar - 0.6), -0.1), [bar + 0.4, y2], [bar + 1.1, Math.max(lerp(y2, y4, 0.47), gAt(bar + 1.1) + 0.05)], [bar + 1.9, y4]];
        r.mead = 1; return r; }
      return [[e + sw, -0.02], lift(Math.max(e + sw + 0.4, bar - 0.6), -0.1), [bar + 0.4, Math.min(-0.35, gAt(bar + 0.4) - 0.2)], lift(bar + 1.1, -0.25), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; };
    const klAirM = [], klWet = [tMat];   // (klWet: what the rain darkens besides the road)
    const klG = [], klWin = opts.season === 'winter';   // (Killar's ground by the road, for the shade under the trees; under winter's snow no shade in the colours: they tell it where the snow lies)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    {
      const RLF = !!T.bank, offs = RLF ? [-w, -w * 0.8, -w * 0.62, -w * 0.44, -w * 0.22, 0, w * 0.22, w * 0.44, w * 0.62, w * 0.8, w] : [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;   // (RLF: the road's relief across, below)
      // Killar's undulation (def.roadBase: the road without its crests and dips, js/tracks/killar.js): the road's normals face up, so the light
      // does not see them; shaded by their own height b and slope b' along the road instead (k x clamp(1 - 7 b' + 0.2 b, 0.5, 1.35): the
      // face that rises ahead darker, the one that falls away lighter), a crest or a dip 35-45 m ahead a clear band from the chase camera
      const UB = def.roadBase && def.roadBase.length === N ? def.roadBase : null, ub = (j) => T.hy[j] - UB[j];
      const uk = UB ? Float32Array.from({ length: N }, (_, i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); return clamp(1 - 7 * (ub(b) - ub(a)) / ((b - a) * T.ds) + 0.2 * ub(i), 0.5, 1.35); }) : null;
      const shade = (i, o) => { const rl = T.rl[i]; let k = 0.86 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.88) k -= 0.04; if (galAt[i]) k *= 0.9; if (uk) k *= rk ? rk[i * NO + offs.indexOf(o)] : uk[i]; return [k, k, k * 1.02]; };
      // Killar's relief across the road (def.cross, Track.bankAt: ruts, hollows and ridges on one half of the road, js/tracks/killar.js; the user,
      // 10. 11. 2026, »3d naj bodo tla pod kolesi«): the road's surface drawn at its height (ry: ten strips across, under a metre each, the last
      // two each side back to the edge's own height) and shaded as the crests and dips are, by its height r and its slopes along (r') and across
      // (r_d, from the sun's side sg): k x clamp(1 - 7 (b' + r') - 4.5 r_d sg + 0.2 b + 0.7 r, 0.45, 1.4), a hollow dark at its bottom and on
      // the flank away from the sun, a ridge light: from the chase camera, high over the car, the shape reads by its light
      const NO = offs.length, ry = RLF ? new Float32Array(N * NO) : null, rk = RLF && UB ? new Float32Array(N * NO) : null;
      if (RLF) { const o2 = { dy: 0, sl: 0 }, rs = new Float32Array(N * NO), su = (def.look && def.look.sunOff) || [0, 1, 0], sh = Math.hypot(su[0], su[2]) || 1;
        for (let i = 0; i < N; i++) for (let c = 0; c < NO; c++) { T.bankAt(i * T.ds, offs[c], o2); ry[i * NO + c] = o2.dy; rs[i * NO + c] = o2.sl; }
        if (rk) for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), g = (ub(b) - ub(a)) / ((b - a) * T.ds), lit = (su[0] * T.nx[i] + su[2] * T.nz[i]) / sh, sg = lit < 0 ? Math.min(-0.5, lit) : Math.max(0.5, lit);
          for (let c = 0; c < NO; c++) rk[i * NO + c] = clamp(1 - 7 * (g + (ry[b * NO + c] - ry[a * NO + c]) / ((b - a) * T.ds)) - 4.5 * rs[i * NO + c] * sg + 0.2 * ub(i) + 0.7 * ry[i * NO + c], 0.45, 1.4); } }
      const PtR = RLF ? (i, c) => [T.px[i] + T.nx[i] * offs[c], T.hy[i] + 0.02 + ry[i * NO + c], T.pz[i] + T.nz[i] * offs[c]] : (i, c) => Pt(i, offs[c], 0.02);
      const wht = [0.95, 0.95, 0.92], ylw = [0.95, 0.74, 0.14], gc = [0.7, 0.65, 0.58], deck = UNK ? [0.5, 0.49, 0.465] : [0.62, 0.61, 0.58], conc = [0.6, 0.59, 0.56], rockL = [0.5, 0.46, 0.42];
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (UNK && onBr[i] && k < 3) { const u = k ? 0.12 * (2 - k) : 0.62 + 0.38 * rpHash(i, 61 + si), q = k === 2 ? 0.86 + 0.1 * rpHash(i, 63 + si) : 1; return [lerp(deck[0], 0.55, u) * q, lerp(deck[1], 0.46, u) * q, lerp(deck[2], 0.365, u) * q]; }   // (Killar's bare deck: the gravel's dust by the road, thinning out to the concrete at its edge)
          if (onBr[i]) return k < 3 ? deck : [0.5, 0.49, 0.47];
          if (galAt[i]) return k < 2 ? [0.55, 0.54, 0.51] : conc;
          const lip = UNW && UNW[si][i] > 0.5; if (lip && (k === 1 || k === 2)) { const q = 0.9 + 0.16 * rpHash(i >> 1, 51 + si); return k === 1 ? [rockL[0] * q * 1.1, rockL[1] * q * 1.08, rockL[2] * q * 1.05] : [rockL[0] * q, rockL[1] * q * 0.94, rockL[2] * q * 0.9]; }   // (the rock lip of a drop)
          if (vp[si][i].mead) { const c = unGCol(x, z), q = vp[si][i], up = k ? clamp((q[4][1] - q[2][1]) / 1.5, 0, 1) : 0, d = klWin ? 1 : 1 - [0, 0.14, 0.34, 0.2, 0][k] * up; return [c[0] * d, c[1] * d, c[2] * d]; }   // (Killar: the crease where the slope rises from the road in its own shade)
          if (k === 4) return unGCol(x, z);
          const sl = k === 2 ? unSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl); return unCol(x, z, T.hy[i] + y, 1 / l, 0, Math.max(0, o - bar)).slice(); })); } return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // Killar in the rain: water standing in the deepest places of the road's own relief (the ruts and the dips, Track.bankAt, def.roadBase), at least 11 m apart and none on
      // the bridge; brown and muddy at the rim, the grey sky in the middle. For the eye alone: the car's grip knows nothing of them. One group, hidden in the dry
      // (Render: world.dyn.wet, which also darkens the road and the ground)
      const klPuddles = () => {
        if (!RLF) return; const RP = rng(7543), C = [], ds2 = 1.5;
        const yAt = (s, d) => { const f = clamp(s / T.ds, 0, N - 1.001), i = Math.floor(f), t = f - i; let c = 0; while (c < NO - 2 && d > offs[c + 1]) c++; const u = clamp((d - offs[c]) / (offs[c + 1] - offs[c]), 0, 1), h = (j) => T.hy[j] + lerp(ry[j * NO + c], ry[j * NO + c + 1], u); return lerp(h(i), h(i + 1), t); };
        for (let s = sStart + 14; s < sFin - 6; s += ds2) { const i = T.idx(s); if (onBr[i] || galAt[i]) continue; let b = null;   // (the lowest place across the road here)
          for (let d = -w * 0.7; d <= w * 0.7; d += 0.35) { const y = yAt(s, d) - T.hy[i], e = y + (UB ? 0.35 * ub(i) : 0) + 0.02 * Math.abs(d); if (!b || e < b[0]) b = [e, s, d]; } C.push(b); }
        C.sort((a, b) => a[0] - b[0]); const L = [], most = Math.round((sFin - sStart) / 17);
        for (const c of C) { if (L.length >= most) break; if (L.every((o) => Math.abs(o[1] - c[1]) > 11)) L.push(c); }
        const n = 18, CH = 24, m = new THREE.Group(), pm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), RG = [[0.45, [0.275, 0.295, 0.305], 0.9], [0.78, [0.23, 0.237, 0.235], 0.84], [0.9, [0.17, 0.16, 0.14], 0.7], [1.15, [0.09, 0.078, 0.064], 0]];   // (its rings: how far out, the colour, how solid; the last one, wet mud, runs out into the road)
        L.sort((a, b) => a[1] - b[1]);
        for (let q0 = 0; q0 < L.length; q0 += CH) { const P3 = [], C4 = [], I3 = [];   // (in pieces of about 400 m: only the near ones are drawn)
        for (const [, s, d] of L.slice(q0, q0 + CH)) { const hl = 2.1 + RP() * 3, hw = Math.min(0.75 + RP() * 0.6, w * 0.95 - Math.abs(d)), ph = RP() * TAU, v = P3.length / 3;
          const put = (a, o, c, al) => { const f = clamp(a / T.ds, 0, N - 1.001), i = Math.floor(f), t = f - i; P3.push(lerp(T.px[i] + T.nx[i] * o, T.px[i + 1] + T.nx[i + 1] * o, t), yAt(a, clamp(o, -w, w)) + 0.04, lerp(T.pz[i] + T.nz[i] * o, T.pz[i + 1] + T.nz[i + 1] * o, t)); C4.push(c[0], c[1], c[2], al); };
          put(s, d, [0.305, 0.33, 0.345], 0.92);
          RG.forEach(([f, c, al], q) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, r = f * (0.84 + 0.13 * Math.sin(a * 3 + ph) + 0.09 * Math.sin(a * 5 - ph * 2)); put(s + Math.cos(a) * hl * r, d + Math.sin(a) * hw * r, c, al);
            const m = (k + 1) % n, b = v + 1 + q * n; if (!q) I3.push(v, b + k, b + m); else I3.push(b + k, b + m, b - n + k, b + m, b - n + m, b - n + k); } }); }
        { const p = P3, [a, b, c] = I3; if ((p[b * 3 + 2] - p[a * 3 + 2]) * (p[c * 3] - p[a * 3]) - (p[b * 3] - p[a * 3]) * (p[c * 3 + 2] - p[a * 3 + 2]) < 0) I3.reverse(); }   // (face up)
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C4, 4)); g.setIndex(I3); g.computeBoundingSphere();
          const pc = new THREE.Mesh(g, pm); pc.matrixAutoUpdate = false; m.add(pc); }
        m.name = 'puddles'; m.visible = false; m.matrixAutoUpdate = false; root.add(m); klAirM.push(pm);
        out.dyn.wet = { puddles: m, road: rMat, base: { sh: rMat.shininess, sp: rMat.specular.getHex() }, ground: { color: { setScalar: (v) => { for (const q of klWet) { if (!q.userData.dry) q.userData.dry = q.color.clone(); q.color.copy(q.userData.dry).multiplyScalar(0.5 + v * 0.5); } } } } };
        out.klPuddles = L.map((q) => [q[1] - sStart, q[2]]);   // (read by the tests)
      };
      /* Killar: the shoulder, the verge and the lip of a drop in the terrain's own material (gt; the user's decision of 9. 11. 2026: no strip beside the road). vn: each vertex's normal (at the road level,
         at its outer edge the terrain's), ks: its cover for the shader (-1 the road's gravel, 0 the meadow, 1 bare rock); the places and heights stay vProf's */
      const UP = [0, 1, 0], gravK = [0.5, 0.43, 0.345], ES = w + sw, vn = UNK && [-1, 1].map((side, si) => vp[si].map((q, i) => { const g = unGN(T.px[i] + T.nx[i] * side * q[4][0], T.pz[i] + T.nz[i] * side * q[4][0]);
        return q.map(([o]) => { const t = sstep(q[0][0], q[4][0], o), n = [g[0] * t, 1 + (g[1] - 1) * t, g[2] * t], l = Math.hypot(n[0], n[1], n[2]); return [n[0] / l, n[1] / l, n[2] / l]; }); }));
      const ks = UNK && [-1, 1].map((side, si) => vp[si].map((q, i) => { const s4 = sstep(0.78, 0.5, vn[si][i][4][1]); if (UNW && UNW[si][i] > 0.5) return [-1, -0.75, 0.75, Math.max(0.45, s4), s4];
        const sl = (q[4][1] - q[2][1]) / (q[4][0] - q[2][0]), sv = sstep(0.78, 0.5, 1 / Math.hypot(1, sl)); return q.map(([o], k) => k < 2 ? -clamp(1 - (o - ES) / 1.7, 0, 1) : k === 2 ? sv * 0.5 - 0.5 * clamp(1 - (o - ES) / 1.7, 0, 1) : k === 3 ? Math.max(sv, s4 * 0.5) : s4); }));
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gl = new GB(), gs = new GB(true), gv = new GB(true), gt = { P: [], N: [], C: [], U: [], S: [] };   // (gt: Killar's ground by the road, in the terrain's material)
        const gq = (V, ref) => {   // a quad of gt: its corners [place, colour, normal (null: the face's own), cover]; ref: the side it faces
          const [a, b, c, d] = V.map(v => v[0]), nf = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
          for (const [p, q, r] of [[0, 1, 2], [0, 2, 3]]) { let n = nf(V[p][0], V[q][0], V[r][0]), T3 = [p, q, r]; if (n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2] < 0) { n = [-n[0], -n[1], -n[2]]; T3 = [p, r, q]; }
            for (const k of T3) { const v = V[k]; gt.P.push(v[0][0], v[0][1], v[0][2]); gt.N.push(...(v[2] || n)); gt.C.push(v[1][0], v[1][1], v[1][2]); gt.U.push(v[0][0] / 10, -v[0][2] / 10); gt.S.push(v[3]); } } };
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(PtR(i, c), PtR(i, c + 1), PtR(j, c + 1), PtR(j, c), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          if (!UNK) for (const [o0, o1] of SB.edges(i, j, [[-(w - 0.25), -(w - 0.4)], [w - 0.4, w - 0.25]])) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [wht, wht, wht, wht]);
          if (!UNK) for (const [o0, o1] of [[-0.21, -0.09], [0.09, 0.21]]) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [ylw, ylw, ylw, ylw]);
          for (const side of [-1, 1]) {
            const ie = UNK && onBr[i] && !onBr[j] ? j : i, je = UNK && onBr[j] && !onBr[i] ? i : j;   // (Killar: the piece between the bridge's end and the ground is ground, the concrete ends at its edge)
            const si = side > 0 ? 1 : 0, ci = vc[si][ie], cj = vc[si][je], qi = vp[si][i], qj = vp[si][j], sc = onBr[i] ? (UNK ? [0.68, 0.64, 0.6] : deck) : galAt[i] ? [0.55, 0.54, 0.51] : gc;
            const soil = UNK && !(onBr[i] && onBr[j]) && !galAt[i] && !galAt[j], ni = soil && vn[si][ie], nj = soil && vn[si][je], ki = soil && ks[si][ie], kj = soil && ks[si][je];
            if (soil) gq([[Pt(i, side * w, 0.012), gravK, UP, -1], [Pt(i, side * ES, -0.02), gravK, UP, -1], [Pt(j, side * ES, -0.02), gravK, UP, -1], [Pt(j, side * w, 0.012), gravK, UP, -1]], UP);
            else gs.quadUp(Pt(i, side * w, 0.012), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * w, 0.012), [sc, sc, sc, sc], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (soil) { const lip = UNW && (UNW[si][i] > 0.5 || UNW[si][j] > 0.5), face = lip && (k === 1 || k === 2), g0 = (q, k) => lip && k < 2 ? gravK : q[k], o = Pt(i, -side * 2, -6);   // (the lip: gravel to its edge, a face of rock, then the slope)
                gq([[a, g0(ci, k), face ? null : ni[k], ki[k]], [b, g0(ci, k + 1), face ? null : ni[k + 1], ki[k + 1]], [c, g0(cj, k + 1), face ? null : nj[k + 1], kj[k + 1]], [d, g0(cj, k), face ? null : nj[k], kj[k]]], lip && k >= 1 ? [a[0] - o[0], a[1] - o[1], a[2] - o[2]] : UP); }
              else if (k >= 1 && UNW && (UNW[si][i] > 0.5 || UNW[si][j] > 0.5)) gv.quadO(a, b, c, d, null, Pt(i, -side * 2, -6), [wuv(a), wuv(b), wuv(c), wuv(d)], [ci[k], ci[k + 1], cj[k + 1], cj[k]]);   // (the lip and the cliff's top: facing up and out over the drop)
              else gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        SB.emit(c0, c0 + 60, gr, gs, gl);   // (the side roads whose junctions are in this chunk)
        addM(gr, UNK ? rMat : aMat); addM(gl, lMat); addM(gs, sMat); addM(gv, gMat);
        if (gt.P.length) { const tg = new THREE.BufferGeometry(); for (const [k, A, n] of [['position', gt.P, 3], ['normal', gt.N, 3], ['color', gt.C, 3], ['uv', gt.U, 2], ['steep', gt.S, 1]]) tg.setAttribute(k, new THREE.Float32BufferAttribute(A, n)); const m = new THREE.Mesh(tg, tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); klG.push(m); }
      }
      if (UNK && !klWin) klPuddles();   // (in winter it snows)
      // chequered start and finish lines, a white line at each checkpoint
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- NIZKA's draws and vertices: the scenery and the plants planted in small cells, then each block of 2 x 2 cells that holds fewer than T
       vertices in all drawn as one (and so on up, lv times): the dense cells by the road culled finely, the sparse ones away from it in few draws ---- */
    function cellMerge(map, w, cat, T, lv) {
      let E = [...map].map(([k, v]) => { const [i, j] = k.split(',').map(Number); return { i, j, P: [v], w: w(v), ok: true }; });
      for (let l = 0; l < lv; l++) {
        const G = new Map(), N = [];
        for (const e of E) { if (!e.ok) { N.push(e); continue; } const k = Math.floor(e.i / 2) + ',' + Math.floor(e.j / 2); let g = G.get(k); if (!g) G.set(k, g = []); g.push(e); }
        for (const g of G.values()) { const s = g.reduce((a, e) => a + e.w, 0);
          if (s < T) N.push({ i: Math.floor(g[0].i / 2), j: Math.floor(g[0].j / 2), P: g.flatMap(e => e.P), w: s, ok: true }); else for (const e of g) { e.ok = false; N.push(e); } }
        E = N;
      }
      map.clear(); E.forEach((e, n) => map.set('m' + n, e.P.length > 1 ? cat(e.P) : e.P[0]));   // (keys of their own: never a cell's, IChunks.gone)
    }
    const MT = { scen: 6000, tree: 12000, tuft: 12000 };   // (the scenery merged less: no lighter shape of its own far away, as farLo the plants')
    const gbCat = (L) => { const g = new GB(!!L[0].U, L[0].A); for (const k of ['P', 'N', 'C', 'U']) if (g[k]) g[k] = [].concat(...L.map(b => b[k])); return g; };
    const icMerge = (ic, T) => { const b = ic.base, n = b.index ? b.index.count : b.attributes.position.count; cellMerge(ic.map, (L) => L.length / 9 * n, (P) => [].concat(...P), T, 2); };

    /* ---- scenery (vertex coloured, 55 m cells, merged as above) ---- */
    const rkG = UNK ? new Chunks(110, true) : null, rkMat = UNK ? klRockMat(cut) : null, RB1 = rng(5727); if (UNK) klWet.push(rkMat);
    const klS = UNK ? [] : null;   // (what stands on the ground: [x, z, radius, kind: 0 a conifer, 1 a broadleaf, 2 a bush, 3 a rock], for the shade at its foot: klShade)
    const rk = !UNK ? rock : (g, x, y, z, rx, ry, rz, rot, col, R, jit) => { for (let q = 0; q < 63; q++) R(); if (jit > 0.38 && unSlope(x, z) > 1.2) return; klS.push([x, z, Math.max(rx, rz), 3]); klRock(rkG.get(x, z), x, unGround(x, z), z, rx, ry, rz, rot, col, RB1, unGround, jit > 0.38); };   // (Killar's own blocks where World's boulders stood; as many draws of the seeded row as they took: the rest keeps its place; no crags on walls over 50 degrees, where they would stand out like fins: the wall shows its own beds)
    const scen = new Chunks(55), det = scen, ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (det: the flat details on the ground, in the scenery's chunks: no draws of their own; ban: the race's boards, ban2: the signs)
    const fans = [[0.7, 0.13, 0.17], [0.95, 0.95, 0.95], [0.16, 0.2, 0.42], [0.36, 0.5, 0.3], [0.95, 0.95, 0.95], [0.9, 0.62, 0.16], [0.24, 0.26, 0.3], [0.5, 0.3, 0.2], [0.2, 0.42, 0.62], [0.95, 0.5, 0.12]];
    const CR = crowdCtx({ gH: unGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => vrWater(x, z).e > -4, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
    const sign = (s, side, k, tx, tz, W, H, hgt) => {   // a board of the second atlas on one post beside the road, facing (tx, tz)
      const [px, pz, ii] = onSide(s, side, side > 0 && dropAt(T.idx(s), 1) ? -0.5 : 0.9); if (excluded(px, pz)) return;
      const py = unGround(px, pz), [v0, v1, u0, u1] = board(k); box(scen.get(px, pz), px, py - 0.2, pz, 0.1, hgt + 0.2, 0.1, T.hd[ii], [0.6, 0.61, 0.63]);
      bannerQ(px, py + hgt - H * 0.5, pz, tx == null ? -T.tx[ii] : tx, tz == null ? -T.tz[ii] : tz, W, H, v0, v1, u0, u1, ban2); exclPush(px, pz, 1.6); CR.avoid(px, pz, 0.8); };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the edges, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = Math.min(T.bl[i] - 0.3, w + 1.4) + 0.3, L2 = Math.min(T.br[i] - 0.3, w + 1.4) + 0.3, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 11.6, 1.45, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, unGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const flagUS = (g, x, y, z, rot, h) => {   // a pole with the US flag: red and white stripes, the blue canton (both faces)
      cyl(g, x, y - 0.2, z, 0.06, h + 0.2, 5, [0.94, 0.94, 0.92], [0.9, 0.78, 0.2]);
      const c = Math.cos(rot), s = Math.sin(rot), fw = 1.9, fh = 1.0, y0 = y + h - fh - 0.15;
      for (let k = 0; k < 5; k++) { const fx = x + c * (fw / 2 + 0.06), fz = z + s * (fw / 2 + 0.06); box(g, fx, y0 + k * fh / 5, fz, fw, fh / 5, 0.04, rot, k % 2 ? [0.95, 0.95, 0.94] : [0.7, 0.13, 0.17]); }
      box(g, x + c * (fw * 0.21 + 0.06), y0 + fh * 0.45, z + s * (fw * 0.21 + 0.06), fw * 0.42, fh * 0.55, 0.06, rot, [0.2, 0.2, 0.42]);
    };
    const klFlags = (g, x, y, z, rot) => {   // Killar: a pole with a string of prayer flags down from its top along the road (blue, white, red, green, yellow, both faces)
      const c = Math.cos(rot), s = Math.sin(rot), cols = [[0.16, 0.36, 0.72], [0.94, 0.94, 0.92], [0.78, 0.16, 0.14], [0.2, 0.52, 0.26], [0.95, 0.78, 0.16]];
      cyl(g, x, y - 0.2, z, 0.07, 5.6, 5, [0.5, 0.42, 0.32], null);
      for (let k = 0; k < 7; k++) { const f = (k + 0.5) / 7, u = -f * 6.5, fy = y + 5.2 - f * 3.2 - Math.sin(f * PI) * 0.4; box(g, x + c * u, fy - 0.45, z + s * u, 0.62, 0.45, 0.03, rot, cols[k % 5]); }
    };
    const carCols = [[0.85, 0.85, 0.83], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.2, 0.2, 0.22], [0.5, 0.52, 0.54], [0.24, 0.38, 0.26], [0.95, 0.95, 0.94]];
    const camper = (g, x, y, z, rot, col) => {   // a camper van: a tall box on a van chassis, the cab at +x
      const c = Math.cos(rot), s = Math.sin(rot);
      box(g, x - c * 0.6, y + 0.5, z - s * 0.6, 5.4, 2.6, 2.3, rot, [0.94, 0.93, 0.9], null, true); box(g, x + c * 2.6, y + 0.45, z + s * 2.6, 1.6, 1.6, 2.2, rot, col, null, true);
      box(g, x + c * 3.35, y + 1.25, z + s * 3.35, 0.08, 0.7, 2.0, rot, [0.14, 0.18, 0.22], null, true); box(g, x - c * 0.6, y + 1.9, z - s * 0.6, 5.0, 0.3, 2.32, rot, col, null, true);
      for (const [a, b] of [[2.4, 1.0], [2.4, -1.0], [-2.2, 1.0], [-2.2, -1.0]]) box(g, x + c * a - s * b, y, z + s * a + c * b, 0.72, 0.72, 0.26, rot, [0.08, 0.08, 0.09], null, true); };

    /* ---- the buildings: the two OpenStreetMap sheds as weathered timber cabins; the old mines (generic): an ore house on its plot, the headframe over
       the shaft, the tailings pouring down the slope below in orange, ochre and grey, a few rotten timbers ---- */
    let nBld = 0, nMine = 0;
    {
      const RB = rng(5521);
      const lowHigh = (x, z, L, W, ang) => { const c = Math.cos(ang), s = Math.sin(ang); let lo = 1e9, hi = -1e9; for (const [u, v] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const y = unGround(x + c * u - s * v, z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
      for (const b of blds) { const [lo, hi] = lowHigh(b.x, b.z, b.L, b.W, b.ang); if (UNK) klHouse(scen.get(b.x, b.z), b.x, lo, hi, b.z, b.ang, b.L, b.W, RB); else unMineHouse(scen.get(b.x, b.z), b.x, lo, hi, b.z, b.ang, b.L, b.W, 1, RB); CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++; }
      const tail = [[0.72, 0.5, 0.28], [0.66, 0.42, 0.24], [0.74, 0.6, 0.36], [0.56, 0.5, 0.44], [0.62, 0.36, 0.22]];
      for (const M of mines) {
        const L = 9 + RB() * 4, D = 6 + RB() * 2, rot = M.rot, [lo, hi] = lowHigh(M.x, M.z, L, D, rot), g = scen.get(M.x, M.z);
        unMineHouse(g, M.x, lo, hi, M.z, rot, L, D, RB() < 0.5 ? 2 : 1, RB); CR.block(M.x, M.z, L + 1, D + 1, rot);
        const ox = -T.nx[M.i] * M.sd, oz = -T.nz[M.i] * M.sd;   // (towards the road: the headframe on the plot's road side, the tailings tip downhill of it)
        const hx = M.x + T.tx[M.i] * (L / 2 + 4), hz = M.z + T.tz[M.i] * (L / 2 + 4); unHeadframe(scen.get(hx, hz), hx, unGround(hx, hz), hz, rot, RB);
        let dx = 0, dz = 0; { const a = vrFar(M.x - 16, M.z), b = vrFar(M.x + 16, M.z), c = vrFar(M.x, M.z - 16), d = vrFar(M.x, M.z + 16); dx = a - b; dz = c - d; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; }   // (downhill, on the real slope round the plot)
        if (Math.abs(dx * ox + dz * oz) > 0.85) { dx = T.tx[M.i]; dz = T.tz[M.i]; }   // (not onto the road)
        { const Rl = 15 + RB() * 6, Rw = 8 + RB() * 3, Hh = 2.6 + RB() * 1.2, cx = M.x + dx * (Rl * 0.55 + 9), cz = M.z + dz * (Rl * 0.55 + 9), tg = scen.get(cx, cz), ph = RB() * 10;   // the tailings: a fan of spoil poured down the slope
          const V = (r, th) => { const u = Math.cos(th) * r * Rl, v = Math.sin(th) * r * Rw, x = cx + dx * u - dz * v, z = cz + dz * u + dx * v, n = vrNear(x, z), cut = n.i >= 0 ? sstep(1.5, 5, n.dd) : 1;
            return [x, unGround(x, z) + Hh * (1 - r * r) * (0.8 + 0.2 * Math.sin(th * 3 + ph)) * cut + 0.05, z]; };
          const C = (r, th) => vary(tail[Math.floor((Math.sin(th * 5 + r * 7 + ph) * 0.5 + 0.5) * 4.99)], () => 0.5 + 0.5 * Math.sin(th * 11 + r * 13), 0.14);
          for (let a = 0; a < 4; a++) for (let b = 0; b < 14; b++) { const r0 = a / 4, r1 = (a + 1) / 4, t0 = b / 14 * TAU, t1 = (b + 1) / 14 * TAU, inn = [cx, unGround(cx, cz) - 30, cz];
            tg.quadO(V(r0, t0), V(r1, t0), V(r1, t1), V(r0, t1), null, inn, null, [C(r0, t0), C(r1, t0), C(r1, t1), C(r0, t1)]); }
          for (let k = 0; k < 7; k++) { const th = RB() * TAU, rr = 0.2 + RB() * 0.7, p = V(rr, th), sz = 0.4 + RB() * 0.7; rock(tg, p[0], p[1] + sz * 0.2, p[2], sz, sz * 0.7, sz, RB() * TAU, vary(tail[Math.floor(RB() * tail.length)], RB, 0.1), RB, 0.3); }
          { const rl = [], rail = [0.24, 0.16, 0.12];   // the track along the dump's crest from the ore house to its end, a rusty ore car at the end of it
            for (let k = 0; k <= 8; k++) { const f = k / 8, p = f < 0.5 ? V(1 - f * 2, PI) : V((f - 0.5) * 2 * 0.86, 0); rl.push([p[0], p[1] + 0.12, p[2]]); }
            for (const o of [-0.45, 0.45]) for (let k = 0; k < 8; k++) { const a = rl[k], b = rl[k + 1]; ouRod(tg, [a[0] - dz * o, a[1], a[2] + dx * o], [b[0] - dz * o, b[1], b[2] + dx * o], 0.05, rail, 3); }
            for (let k = 0; k < 16; k++) { const f = k / 16, a = rl[Math.floor(f * 8)], b = rl[Math.floor(f * 8) + 1], t2 = f * 8 - Math.floor(f * 8), px = a[0] + (b[0] - a[0]) * t2, pz = a[2] + (b[2] - a[2]) * t2, py = a[1] + (b[1] - a[1]) * t2; box(tg, px, py - 0.08, pz, 0.25, 0.08, 1.4, Math.atan2(dz, dx), [0.3, 0.25, 0.2]); }   // (the sleepers)
            const e = rl[7]; box(tg, e[0], e[1] + 0.25, e[2], 1.3, 0.75, 0.95, Math.atan2(dz, dx), [0.46, 0.27, 0.16], [0.2, 0.14, 0.1], true); }
          { const ax = M.x - dx * (L / 2 + 3.5), az = M.z - dz * (L / 2 + 3.5), ay = unGround(ax, az), rot = Math.atan2(dz, dx), wood = [0.36, 0.3, 0.25];   // the adit: a timbered portal in the slope behind the house, black inside
            for (const v of [-1, 1]) box(tg, ax - dz * v * 1.1, ay - 0.2, az + dx * v * 1.1, 0.3, 2.6, 0.3, rot, wood); box(tg, ax, ay + 2.3, az, 0.35, 0.35, 2.6, rot, wood);
            box(tg, ax - dx * 0.25, ay, az - dz * 0.25, 0.1, 2.3, 1.9, rot, [0.03, 0.03, 0.03]); }
          if (nMine % 2 === 1) {   // an old aerial tramway up the mountainside from the mine: timber towers, the cables sagging between them
            let prev = null; for (let k = 0; k <= 4; k++) { const tx2 = M.x - dx * (12 + k * 38), tz2 = M.z - dz * (12 + k * 38), n2 = vrNear(tx2, tz2); if (n2.i >= 0 && n2.dd < 6) { prev = null; continue; }
              const ty = unGround(tx2, tz2), H2 = 7 + RB() * 2, gw = scen.get(tx2, tz2), wood = vary([0.38, 0.32, 0.26], RB, 0.1), top = [];
              for (const v of [-1, 1]) { ouRod(gw, [tx2 - dz * v * 1.6, ty - 0.3, tz2 + dx * v * 1.6], [tx2 - dz * v * 0.7, ty + H2, tz2 + dx * v * 0.7], 0.14, wood, 4); top.push([tx2 - dz * v * 1.1, ty + H2 + 0.2, tz2 + dx * v * 1.1]); }
              box(gw, tx2, ty + H2, tz2, 0.3, 0.3, 2.8, Math.atan2(dz, dx), wood); exclPush(tx2, tz2, 2.5);
              if (prev) for (const v of [0, 1]) { const a = prev[v], b = top[v], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.4, (a[2] + b[2]) / 2]; ouRod(gw, a, m, 0.03, [0.1, 0.1, 0.1], 3); ouRod(gw, m, b, 0.03, [0.1, 0.1, 0.1], 3); }
              prev = top; } }
          exclPush(cx, cz, Rw + 2); exclPush(cx + dx * Rl * 0.5, cz + dz * Rl * 0.5, Rw); }
        for (let k = 0; k < 3; k++) { const px = M.x + (RB() - 0.5) * 14, pz = M.z + (RB() - 0.5) * 14, n = vrNear(px, pz); if (n.i >= 0 && n.dd < 2.5) continue; const a = RB() * TAU, l = 3 + RB() * 3, y = unGround(px, pz) + 0.15;
          ouRod(scen.get(px, pz), [px, y, pz], [px + Math.cos(a) * l, y + 0.1, pz + Math.sin(a) * l], 0.13, [0.34, 0.29, 0.24], 4); }   // (rotten timbers)
        nMine++; out.marks['mine' + nMine] = [M.x, M.z];
      }
    }
    /* ---- the avalanche and rockfall works: a rockfall net (steel posts, the grey mesh between them) at the foot of the highest cuts above the road
       (on Killar a barrier more like a real one and a mesh draped over the highest cut, below); rows of timber snow fences high in the big
       slide paths; at each mine a log cabin fallen in and a timber ore bin ---- */
    let nNet = 0, nFence = 0;
    {
      const RF = rng(6113), steel = [0.3, 0.31, 0.33], mesh = [0.5, 0.51, 0.5], wood = [0.26, 0.2, 0.15], step = 5;
      const busy = UNK ? (d) => d < 70 || d > sFin - sStart - 40 || (def.bridges || []).some(([a, b]) => d > a - 40 && d < b + 40) : (d) => d < 70 || d > 4830 || Math.abs(d - 541) < 40 || Math.abs(d - 985.6) < 45 || Math.abs(d - 2642.7) < 40 || mines.some(M => Math.abs(M.d - d) < 40);
      const net = (pts) => {   // pts: [x, y(ground), z] along the foot of the cut, a post at each, the mesh 3 m high between them, the cables top and bottom
        const H = 3.1; for (let k = 0; k < pts.length; k++) { const [x, y, z] = pts[k], g = scen.get(x, z); ouRod(g, [x, y - 0.3, z], [x, y + H + 0.2, z], 0.07, steel, 4); exclPush(x, z, 2.5);
          if (k) { const [a, ay, az] = pts[k - 1], mx = (a + x) / 2, mz = (az + z) / 2, nx = -(z - az), nz = x - a, l = Math.hypot(nx, nz) || 1, ux = nx / l * 0.6, uz = nz / l * 0.6;
            const A = [a, ay + 0.15, az], B = [x, y + 0.15, z], C = [x, y + H, z], D = [a, ay + H, az];
            g.quadO(A, B, C, D, mesh, [mx + ux, (ay + y) / 2 + H / 2, mz + uz]); g.quadO(A, B, C, D, mesh, [mx - ux, (ay + y) / 2 + H / 2, mz - uz]);
            ouRod(g, [a, ay + H + 0.1, az], [x, y + H + 0.1, z], 0.03, [0.15, 0.15, 0.16], 3); ouRod(g, [a, ay + 0.2, az], [x, y + 0.2, z], 0.03, [0.15, 0.15, 0.16], 3); } }
        nNet++; if (nNet === 1) out.marks.rockNet = [pts[0][0], pts[0][2]]; };
      let run = [], total = 0;
      const flush = () => { if (run.length >= 5 && total < 520) { net(run); total += (run.length - 1) * step; } run = []; };
      if (!UNK) for (let d = 60; d < 4900; d += step) {
        if (busy(d)) { flush(); continue; }
        const i = T.idx(sStart + d); let best = null;
        for (const sd of [-1, 1]) { const e = sd > 0 ? T.br[i] : T.bl[i], at = (o) => vrFar(T.px[i] + T.nx[i] * sd * (e + o), T.pz[i] + T.nz[i] * sd * (e + o)) - T.hy[i];
          const r16 = at(16); if (at(6) > 2 && r16 > 10 && (!best || r16 > best.r)) best = { sd, e, r: r16 }; }
        if (!best || (run.length && run.sd !== best.sd)) { flush(); if (!best) continue; }
        const o = best.sd * (best.e + 3.4), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, n = vrNear(x, z);
        if (n.i >= 0 && n.dd < 2.2) { flush(); continue; }
        run.sd = best.sd; run.push([x, unGround(x, z), z]);
      }
      flush();
      if (UNK && T.rock) {   // Killar (the user's decisions of 9. 11. 2026 between ~18.10 and ~18.20: the net back and more like a real one, only a look, no
        // barrier on the right; the rock stops the car, Track.rock): a rockfall barrier at the foot of the cuts (the same stretch as before,
        // below): steel I-posts every ~9 m leaning into the slope, the support ropes along their heads and feet, a rope from each head
        // up to its anchor in the slope (and out along the road at the ends), a net of steel rings with a fine wire mesh behind them (one texture,
        // see-through and mipmapped: no shimmer far off), sagging between the heads, galvanised grey with a little rust; where the cut is highest a
        // wire mesh draped over the slope above it. Posts and ropes in the scenery's chunks, the nets one mesh of their own (one draw)
        const gal = [0.55, 0.57, 0.6], galD = [0.44, 0.45, 0.47], rope = [0.36, 0.37, 0.39], gn = new GB(true, true), Hp = 3.6, lean = 0.4;   // (the nets' colours with an alpha: the barrier's whole, the draped mesh a veil)
        const bar = (g, F, Tp, ax, az, ox, oz, a0, a1, b0, b1, col) => {   // a straight steel section from F to Tp: [a0, a1] along the barrier x [b0, b1] into the slope
          const c = (P, a, b) => [P[0] + ax * a + ox * b, P[1], P[2] + az * a + oz * b], v = [c(F, a0, b0), c(F, a1, b0), c(F, a1, b1), c(F, a0, b1), c(Tp, a0, b0), c(Tp, a1, b0), c(Tp, a1, b1), c(Tp, a0, b1)];
          const inn = c([(F[0] + Tp[0]) / 2, (F[1] + Tp[1]) / 2, (F[2] + Tp[2]) / 2], (a0 + a1) / 2, (b0 + b1) / 2);
          g.quadO(v[0], v[1], v[5], v[4], col, inn); g.quadO(v[1], v[2], v[6], v[5], col, inn); g.quadO(v[2], v[3], v[7], v[6], col, inn); g.quadO(v[3], v[0], v[4], v[7], col, inn); g.quadO(v[4], v[5], v[6], v[7], col, inn); };
        const sag = (g, A, B, s, r, col) => { let p = A; for (let k = 1; k <= 3; k++) { const t = k / 3, q = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - s * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t]; ouRod(g, p, q, r, col, 3); p = q; } };
        const barrier = (pts, top) => {   // pts: the foot line every 5 m ({ x, z, i, sd, r: the cut's height 16 m out }); top: the highest cut's (the draped mesh)
          const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z));
          const L = cum[cum.length - 1], ns = Math.max(2, Math.round(L / 9)), posts = [];
          for (let m = 0, k = 0; m <= ns; m++) { const s = L * m / ns; while (k < pts.length - 2 && cum[k + 1] < s) k++; const u = clamp((s - cum[k]) / ((cum[k + 1] - cum[k]) || 1), 0, 1), A = pts[k], B = pts[k + 1];
            const x = A.x + (B.x - A.x) * u, z = A.z + (B.z - A.z) * u, i = u < 0.5 ? A.i : B.i, sd = A.sd, ox = T.nx[i] * sd, oz = T.nz[i] * sd, y = unGround(x, z);
            posts.push({ x, z, y, ox, oz, s, r: A.r + (B.r - A.r) * u, top: [x + ox * lean, y + Hp, z + oz * lean] }); }
          const sk = Math.max(...posts.map(p => p.r)), RF2 = rng(Math.round(posts[0].x * 7 + posts[0].z * 13));
          for (let k = 0; k < posts.length; k++) {
            const p = posts[k], q = posts[Math.min(k + 1, posts.length - 1)], r0 = posts[Math.max(k - 1, 0)], g = scen.get(p.x, p.z), dl = Math.hypot(q.x - r0.x, q.z - r0.z) || 1, ax = (q.x - r0.x) / dl, az = (q.z - r0.z) / dl;
            const F = [p.x, p.y - 0.4, p.z], Tp = p.top, cp = vary(gal, RF2, 0.12);
            bar(g, F, Tp, ax, az, p.ox, p.oz, -0.11, 0.11, -0.1, -0.08, cp); bar(g, F, Tp, ax, az, p.ox, p.oz, -0.11, 0.11, 0.08, 0.1, cp); bar(g, F, Tp, ax, az, p.ox, p.oz, -0.008, 0.008, -0.08, 0.08, vary(galD, RF2, 0.1));   // (the I: two flanges and the web)
            const an = [p.x + p.ox * 7.5, 0, p.z + p.oz * 7.5]; an[1] = unGround(an[0], an[2]) + 0.15; ouRod(g, [Tp[0], Tp[1] - 0.1, Tp[2]], an, 0.013, rope, 3);   // (the upslope rope to its anchor)
            bar(g, [an[0], an[1] - 0.25, an[2]], an, ax, az, p.ox, p.oz, -0.12, 0.12, -0.12, 0.12, galD);
            exclPush(p.x + p.ox * 1.5, p.z + p.oz * 1.5, 3);
            if (k === 0 || k === posts.length - 1) { const e = k ? 1 : -1, b = [p.x + ax * e * 6 + p.ox * 1.2, 0, p.z + az * e * 6 + p.oz * 1.2]; b[1] = unGround(b[0], b[2]) + 0.15; ouRod(g, [Tp[0], Tp[1] - 0.1, Tp[2]], b, 0.013, rope, 3); }   // (the end's lateral anchor)
            if (k) {   // the span from the previous post: the ropes along the heads (sagging a little) and the feet, the net behind them on the slope's side
              const o = posts[k - 1], hA = [o.top[0], o.top[1] - 0.12, o.top[2]], hB = [Tp[0], Tp[1] - 0.12, Tp[2]];
              sag(g, hA, hB, 0.1, 0.016, rope); sag(g, [o.x, o.y + 0.3, o.z], [p.x, p.y + 0.3, p.z], -0.02, 0.016, rope);
              for (let m = 0; m <= 4; m++) { const t = m / 4, ox = o.ox + (p.ox - o.ox) * t, oz = o.oz + (p.oz - o.oz) * t, x = o.x + (p.x - o.x) * t, z = o.z + (p.z - o.z) * t; exclPush(x + ox * 0.5, z + oz * 0.5, 3.2); }   // (no tree or boulder through the net between the posts)
              const M = 4, ru = vary([1, 1, 1], RF2, 0.1), rc = RF2() < 0.3 ? [ru[0] * 1.02, ru[1] * 0.93, ru[2] * 0.84, 1] : [ru[0], ru[1], ru[2], 1];   // (a span a little rustier than the next)
              let pb = null, pt = null, ub = 0;
              for (let m = 0; m <= M; m++) { const t = m / M, x = o.x + (p.x - o.x) * t, z = o.z + (p.z - o.z) * t, ox = o.ox + (p.ox - o.ox) * t, oz = o.oz + (p.oz - o.oz) * t;
                const bx = x + ox * 0.14, bz = z + oz * 0.14, B = [bx, unGround(bx, bz) + 0.12, bz], tx = x + ox * (lean + 0.14), tz = z + oz * (lean + 0.14), Tt = [tx, o.top[1] + (Tp[1] - o.top[1]) * t - 0.2 - 0.28 * 4 * t * (1 - t), tz];
                const u = (o.s + (p.s - o.s) * t) / 0.6;
                if (pb) gn.quadO(pb, B, Tt, pt, rc, [x - ox * 3, B[1] + 1.5, z - oz * 3], [[ub, 0], [u, 0], [u, (Tt[1] - B[1]) / 0.6], [ub, (pt[1] - pb[1]) / 0.6]]);
                pb = B; pt = Tt; ub = u; }
            }
          }
          if (top && sk > 12) {   // the highest cut: the wire mesh draped over the slope above the barrier, 2 to 10 m up from it (a finer mesh than the
            // barrier's, from behind the car a grey veil over the ground), held by a grid of ropes: one down the face at each post, one across every
            // 4 m and along the crest; no boulder lies on it (they are under it)
            let j0 = posts.findIndex(p => p.r === sk), j1 = j0;   // (around the highest post, as far as the cut stays above three quarters of it)
            while (j0 > 0 && posts[j0 - 1].r > sk * 0.75 && j1 - j0 < 8) j0--; while (j1 < posts.length - 1 && posts[j1 + 1].r > sk * 0.75 && j1 - j0 < 8) j1++;
            const rows = 6, U = 0.3, NC = 3, at2 = (p, w) => { const x = p.x + p.ox * (2 + w * 8 / rows), z = p.z + p.oz * (2 + w * 8 / rows); return [x, unGround(x, z) + 0.2, z]; };
            const mid = (o, p, t) => ({ x: o.x + (p.x - o.x) * t, z: o.z + (p.z - o.z) * t, ox: o.ox + (p.ox - o.ox) * t, oz: o.oz + (p.oz - o.oz) * t, s: o.s + (p.s - o.s) * t });
            for (let k = Math.max(1, j0); k <= j1; k++) {
              const o = posts[k - 1], p = posts[k], g = scen.get(p.x, p.z);
              for (let c = 0; c < NC; c++) { const e = mid(o, p, c / NC), f = mid(o, p, (c + 1) / NC);   // (in thirds between the posts: it lies on the rock, none of it under it)
                for (let w = 0; w < rows; w++) { const A = at2(e, w), B = at2(f, w), C = at2(f, w + 1), D = at2(e, w + 1), v0 = w * 8 / rows / U, v1 = (w + 1) * 8 / rows / U;
                  gn.quadO(A, B, C, D, [0.84, 0.85, 0.87, opts.season === 'winter' ? 0.2 : 0.6], [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2 - 3, (A[2] + C[2]) / 2], [[e.s / U, v0], [f.s / U, v0], [f.s / U, v1], [e.s / U, v1]]);
                  if (w % 3 === 0) ouRod(g, A, B, 0.018, rope, 3); }
                ouRod(g, at2(e, rows), at2(f, rows), 0.018, rope, 3); }
              for (const q of k === j1 ? [o, p] : [o]) for (let w = 0; w < rows; w++) ouRod(g, at2(q, w), at2(q, w + 1), 0.018, rope, 3);
              const c = at2({ x: (o.x + p.x) / 2, z: (o.z + p.z) / 2, ox: (o.ox + p.ox) / 2, oz: (o.oz + p.oz) / 2 }, rows / 2); exclPush(c[0], c[2], Math.max(6, Math.hypot(p.x - o.x, p.z - o.z) * 0.7));
            }
          }
          nNet++; if (nNet === 1) out.marks.rockNet = [posts[0].x, posts[0].z];
          const ph = posts.reduce((b, p) => (p.r > b.r ? p : b), posts[0]); if (!out.marks.rockNetHi || sk > out.marks.rockNetHi[2]) out.marks.rockNetHi = [ph.x, ph.z, sk];   // (the highest cut's)
        };
        // the places: the net's runs before c29086e2, by the same rule and the same limit (one run on the right, from 70 to 1775 m after the
        // start, now broken where the turnout's cars stand at 1150 m); its foot where the car meets the rock (Track.rock), elsewhere at the foot of the slope 3 m beyond the 10 m rule's reach (a car
        // is put back before it gets there: none drives through it), eased along the road outward only (never nearer the road than the rock or
        // that reach: where the rock comes nearer, the net stays behind it on the cut)
        // (the ground over the road measured from the road without its crests and dips, def.roadBase: the nets stay where they were before them)
        const reach = T.w + T.unf[0] + 3, runs = [], hb = def.roadBase && def.roadBase.length === N ? def.roadBase : T.hy; let rn = [], tot = 0;
        const fl = () => { if (rn.length >= 5 && tot < 520) { runs.push(rn); tot += (rn.length - 1) * step; } rn = []; };
        for (let d = 60; d < 4900; d += step) {
          if (busy(d)) { fl(); continue; }
          const i = T.idx(sStart + d); let best = null;
          for (const sd of [-1, 1]) { const e = sd > 0 ? T.br[i] : T.bl[i], at = (o) => vrFar(T.px[i] + T.nx[i] * sd * (e + o), T.pz[i] + T.nz[i] * sd * (e + o)) - hb[i];
            const r16 = at(16); if (at(6) > 2 && r16 > 10 && (!best || r16 > best.r)) best = { sd, e, r: r16 }; }
          if (!best || (rn.length && rn[0].sd !== best.sd)) { fl(); if (!best) continue; }
          const o = best.sd * (best.e + 3.4), n = vrNear(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o);
          if (n.i >= 0 && n.dd < 2.2) { fl(); continue; }
          rn.push({ i, sd: best.sd, r: best.r });
        }
        fl();
        const rTop = Math.max(...runs.flat().map(p => p.r));   // (one draped mesh: under the highest cut of them all)
        for (const run of runs) {
          const sd = run[0].sd, A = T.rock[sd > 0 ? 1 : 0], W = run.map(p => (A[p.i] > 0 ? A[p.i] + 0.3 : reach));
          for (let pass = 0; pass < 2; pass++) { for (let j = 1; j < W.length; j++) W[j] = Math.max(W[j], W[j - 1] - step / 2); for (let j = W.length - 2; j >= 0; j--) W[j] = Math.max(W[j], W[j + 1] - step / 2); }
          { const at = (A, j) => A[clamp(j, 0, A.length - 1)], M = W.map((v, j) => { let m = v; for (let o = -4; o <= 4; o++) m = Math.max(m, at(W, j + o)); return m; });   // (then its bends drawn out over ±20 m, outward only still: the mean of the widest near by; no zigzag from post to post)
            for (let j = 0; j < W.length; j++) { let m = 0; for (let o = -4; o <= 4; o++) m += at(M, j + o); W[j] = m / 9; } }
          let cur = []; const put = () => { if (cur.length >= 5) barrier(cur, cur.some(p => p.r === rTop)); cur = []; };
          run.forEach((p, j) => { const o = sd * W[j], x = T.px[p.i] + T.nx[p.i] * o, z = T.pz[p.i] + T.nz[p.i] * o, n = vrNear(x, z);
            if ((n.i >= 0 && n.dd < 2.2 && Math.abs(n.i - p.i) * T.ds > 30) || pulls.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 6)) { put(); return; }   // (clear of another stretch of the road and of the turnouts' cars)
            cur.push({ x, z, i: p.i, sd, r: p.r }); });
          put();
        }
        if (!gn.empty) { const m = new THREE.Mesh(gn.geometry(), ukNetMat()); m.matrixAutoUpdate = false; m.renderOrder = 2; m.receiveShadow = true; root.add(m); }   // (in the mountain's shadow with the rock under it)
      }
      // snow fences: staggered rows across the slide path, 24 to 57 m up the slope from the road
      for (const dc of UNK ? [] : [3382.9, 4800]) {
        const i0 = T.idx(sStart + dc), up = (sd) => vrFar(T.px[i0] + T.nx[i0] * sd * 50, T.pz[i0] + T.nz[i0] * sd * 50), sd = up(1) > up(-1) ? 1 : -1;
        for (let row = 0; row < 4; row++) { const off = 24 + row * 11, d0 = dc - 52 + (row % 2) * 9;
          for (let seg = 0; seg < 4; seg++) { const pts = [];
            for (let k = 0; k <= 4; k++) { const i = T.idx(sStart + d0 + seg * 26 + k * 3.5), o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + off + (RF() - 0.5) * 1.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; pts.push([x, unGround(x, z), z]); }
            const g = scen.get(pts[2][0], pts[2][2]);
            for (const [x, y, z] of pts) { ouRod(g, [x, y - 0.3, z], [x, y + 2.6, z], 0.09, wood, 4); exclPush(x, z, 2.5); }
            for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; for (let h = 0.7; h < 2.7; h += 0.5) ouRod(g, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.06, vary(wood, RF, 0.12), 3); }
            nFence++; if (nFence === 1) out.marks.snowFence = [pts[0][0], pts[0][2]]; } } }
      // at each mine: a log cabin fallen in (low log walls, no roof, the roof timbers on the ground), a timber ore bin on legs with its chute
      for (const M of mines) {
        const c = Math.cos(M.rot), s = Math.sin(M.rot), logc = [0.31, 0.25, 0.19], bw = [0.37, 0.3, 0.23];
        const cx = M.x - T.tx[M.i] * 10 + T.nx[M.i] * M.sd * 6, cz = M.z - T.tz[M.i] * 10 + T.nz[M.i] * M.sd * 6, n = vrNear(cx, cz);
        if (!(n.i >= 0 && n.dd < 4)) { const g = scen.get(cx, cz), y = unGround(cx, cz), W = 4.4, Dp = 3.6;
          const P = (u, v) => [cx + c * u - s * v, cz + s * u + c * v];
          for (const [u0, v0, u1, v1] of [[-W / 2, -Dp / 2, W / 2, -Dp / 2], [W / 2, -Dp / 2, W / 2, Dp / 2], [W / 2, Dp / 2, -W / 2, Dp / 2], [-W / 2, Dp / 2, -W / 2, -Dp / 2]]) {
            const lv = 2 + Math.floor(RF() * 3), [ax, az] = P(u0, v0), [bx2, bz2] = P(u1, v1);
            for (let k = 0; k < lv; k++) { const yy = y + 0.15 + k * 0.32, f = k === lv - 1 ? 0.45 + RF() * 0.55 : 1; ouRod(g, [ax, yy, az], [ax + (bx2 - ax) * f, yy, az + (bz2 - az) * f], 0.16, vary(logc, RF, 0.1), 4); } }
          for (let k = 0; k < 3; k++) { const a = RF() * TAU, l = 2 + RF() * 2.5, px = cx + (RF() - 0.5) * 2, pz = cz + (RF() - 0.5) * 2; ouRod(g, [px, y + 0.2, pz], [px + Math.cos(a) * l, y + 0.5 + RF() * 0.6, pz + Math.sin(a) * l], 0.15, logc, 4); }
          exclPush(cx, cz, 4.5); }
        const bx = M.x + T.tx[M.i] * 11 - T.nx[M.i] * M.sd * 2, bz = M.z + T.tz[M.i] * 11 - T.nz[M.i] * M.sd * 2, nb = vrNear(bx, bz);
        if (!(nb.i >= 0 && nb.dd < 3)) { const g = scen.get(bx, bz), y = unGround(bx, bz);
          for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = bx + c * u * 1.4 - s * v * 1.1, pz = bz + s * u * 1.4 + c * v * 1.1; ouRod(g, [px, y - 0.2, pz], [px, y + 2.4, pz], 0.12, bw, 4); }
          box(g, bx, y + 2.3, bz, 3.2, 2.2, 2.6, M.rot, bw, [0.24, 0.2, 0.16]); box(g, bx + c * 1.9, y + 1.6, bz + s * 1.9, 1.2, 0.25, 1.0, M.rot, [0.29, 0.23, 0.18]);
          exclPush(bx, bz, 3.5); }
      }
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp, ground: unGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- START: gantry with the start lights, the timing hut, US flags along the grid, the road closed behind it; the cars and campers held back in the
       lay-by; the checkpoints (brown gantries "CPn altitude"); FINISH: the chequered gantry and flags, the board, the car park, the road closed on ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const hs = dropAt(T.idx(sStart - 5), -1) ? 1 : -1, [hx, hz] = onSide(sStart - 5, hs, 3.0), hy = unGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut (on the side away from a drop)
      box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.84, 0.8, 0.72], [0.4, 0.3, 0.22], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.4, 3.2, 1.1, T.hd[i], [0.46, 0.28, 0.2], [0.84, 0.8, 0.72]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      for (let s = 8; s < sStart + 50; s += 12) for (const side of [-1, 1]) { const ii = T.idx(s); if (dropAt(ii, side)) continue; const [px, pz] = onSide(s, side, 1.0); if (excluded(px, pz) && s > sStart - 8) continue; if (UNK) klFlags(scen.get(px, pz), px, unGround(px, pz), pz, T.hd[ii]); else flagUS(scen.get(px, pz), px, unGround(px, pz), pz, T.hd[ii], 6); }
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const bs = dropAt(T.idx(sStart + 16), 1) ? -1 : 1, [bx, bz, bi] = onSide(sStart + 16, bs, 1.4), by = unGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi] * bs, -T.nz[bi] * bs, 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      const hh = T.hd[padS.i], c = Math.cos(hh), sn = Math.sin(hh), RT = rng(5531);   // the queue in the lay-by
      for (let k = 0; k < 4; k++) { const a = (k - 1.5) * 5.6, px = padS.x + c * a, pz = padS.z + sn * a; if (vrNear(px, pz).dd < 1.5) continue;
        if (k === 1) parkOn(camper, unGround, 7, scen.get(px, pz), px, unGround(px, pz), pz, hh, carCols[Math.floor(RT() * carCols.length)]); else parkOn(caCar, unGround, 4.4, scen.get(px, pz), px, unGround(px, pz), pz, hh, carCols[Math.floor(RT() * carCols.length)]); }
      for (let k = 0; k < 6; k++) { const px = padS.x + (R() - 0.5) * 14, pz = padS.z + (R() - 0.5) * 14; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
    }
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.42, 0.2, 0.12]));
    { const RP = rng(5631);   // the turnouts: the spectators' cars and campers nosed in along the plot, people at its edge looking at the gorge and the race
      for (const p of pulls) { const hh = T.hd[p.i], c = Math.cos(hh), sn = Math.sin(hh), n = 3 + Math.floor(RP() * 3);
        for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 3.1 + (RP() - 0.5) * 0.6, b = p.sd * (1.5 + RP() * 1.2), px = p.x + c * a - sn * b, pz = p.z + sn * a + c * b; if (vrNear(px, pz).dd < 1.2) continue;
          const g = scen.get(px, pz), col = vary(carCols[Math.floor(RP() * carCols.length)], RP, 0.15), rot = hh + PI / 2 * p.sd + (RP() - 0.5) * 0.2;
          if (RP() < 0.25) parkOn(camper, unGround, 7, g, px, unGround(px, pz), pz, rot, col); else parkOn(caCar, unGround, 4.4, g, px, unGround(px, pz), pz, rot, col); }
        for (let k = 0; k < 5; k++) { const a = (RP() - 0.5) * 14, b = -p.sd * (p.r - 2.5), px = p.x + c * a - sn * b, pz = p.z + sn * a + c * b; if (vrNear(px, pz).dd < 0.8) continue; person(px, pz, hh - PI / 2 * p.sd + (RP() - 0.5)); }
        out.marks['turnout' + Math.round(p.i * T.ds - sStart)] = [p.x, p.z]; } }
    { const RP = rng(5641), tc = [[0.92, 0.92, 0.9], [0.72, 0.16, 0.14], [0.16, 0.3, 0.56], [0.24, 0.42, 0.26], [0.94, 0.72, 0.18]];   // the teams' canopies by the start's lay-by and the finish's car park: plain colours, no names
      const tent = (x, z, rot, col) => { const g = scen.get(x, z), y = unGround(x, z), c = Math.cos(rot), sn = Math.sin(rot), W = 3, H = 2.4;
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = x + (c * u - sn * v) * W / 2, pz = z + (sn * u + c * v) * W / 2; ouRod(g, [px, unGround(px, pz) - 0.1, pz], [px, y + H, pz], 0.035, [0.75, 0.76, 0.78], 4); }
        box(g, x, y + H, z, W + 0.1, 0.12, W + 0.1, rot, col, col, true); box(g, x, y + H + 0.12, z, W * 0.7, 0.32, W * 0.7, rot, col, [col[0] * 1.08, col[1] * 1.08, col[2] * 1.08], true);   // (the roof and its peak)
        for (const v of [-1, 1]) { const px = x - sn * v * W / 2, pz = z + c * v * W / 2; box(g, px, y + H - 0.32, pz, W + 0.1, 0.32, 0.03, rot, [col[0] * 0.85, col[1] * 0.85, col[2] * 0.85]); }   // (the valances)
        box(g, x, y + 0.7, z, 1.8, 0.05, 0.7, rot, [0.86, 0.86, 0.84]); CR.block(x, z, W + 0.6, W + 0.6, rot); };
      for (const [pd, n] of [[padS, 2], [padF, 3]]) { const hh = T.hd[pd.i], c = Math.cos(hh), sn = Math.sin(hh);
        for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 4.4, b = -(pd.sd || 1) * (pd.r - 2.6), px = pd.x + c * a - sn * b, pz = pd.z + sn * a + c * b; if (vrNear(px, pz).dd < 2) continue; tent(px, pz, hh, tc[Math.floor(RP() * tc.length)]); } } }
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      for (const side of [-1, 1]) for (let s = sFin - 28; s < sFin + 12; s += 7) { const ii0 = T.idx(s); if (dropAt(ii0, side)) continue; const [px, pz, ii] = onSide(s, side, 1.2), py = unGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5, 5, [0.9, 0.9, 0.92]);
        for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) box(gg, px + T.tx[ii] * (0.36 + a * 0.55), py + 3.8 + b * 0.55, pz + T.tz[ii] * (0.36 + a * 0.55), 0.55, 0.55, 0.05, T.hd[ii], (a + b) % 2 ? [0.08, 0.08, 0.08] : [0.96, 0.96, 0.96], null, true); }
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 18, sdP, 3.0), sy = unGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the board: on posts leaning back, facing the arriving cars
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.36, 0.24, 0.14]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.56, 0.5, 0.46], [0.62, 0.56, 0.5]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 5);
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh), RT = rng(5541);
      for (let k = 0; k < 10; k++) { const a = -14 + (k % 5) * 7, b = (k < 5 ? -4.5 : 4.5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5) continue;
        if (k === 2 || k === 7) parkOn(camper, unGround, 7, scen.get(px, pz), px, unGround(px, pz), pz, hh + PI / 2, carCols[Math.floor(RT() * carCols.length)]);
        else if (k !== 4) parkOn(caCar, unGround, 4.4, scen.get(px, pz), px, unGround(px, pz), pz, hh + PI / 2, vary(carCols[(k * 3) % carCols.length], R, 0.2)); }
      for (let k = 0; k < 18; k++) { const px = padF.x + (R() - 0.5) * 24, pz = padF.z + (R() - 0.5) * 24; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
    }

    /* ---- the little rock tunnel (raw rock walls, an arched roof, the rock mass over it and the portals in the cliff face) and the Riverside snow shed
       (a concrete wall against the mountain, the roof on pillars on the valley side, portal frames). The roofs and what lies on them fade while
       the followed car is inside (dyn.tunnel: their ranges) ---- */
    const galG = new GB(), galRanges = [];
    {
      const conc = [0.64, 0.63, 0.59], concD = [0.48, 0.47, 0.45], top = [0.5, 0.46, 0.4], rk = [0.42, 0.39, 0.36], rkD = [0.3, 0.28, 0.26], H = 6.2, th = 0.9, RK = rng(5551);
      for (const G of GAL) {
        galRanges.push([G.s0, G.s1]);
        const i0 = T.idx(G.s0), i1 = T.idx(G.s1), msd = G.sd, Q = (i, side, o, y) => { const bar = side > 0 ? T.br[i] : T.bl[i], d = side * (bar + o); return [T.px[i] + T.nx[i] * d, T.hy[i] + y, T.pz[i] + T.nz[i] * d]; };
        if (G.rock) {   // the tunnel: both walls rock, an arch of four facets up to the crown, the mass on top
          for (let i = i0; i < i1; i++) {
            const j = i + 1, g = scen.get(T.px[i], T.pz[i]), inn = [T.px[i], T.hy[i] + 2.5, T.pz[i]], q = 0.9 + 0.2 * rpHash(i, 61);
            for (const sd of [-1, 1]) g.quadO(Q(i, sd, 0.1, -0.3), Q(j, sd, 0.1, -0.3), Q(j, sd, 0.1, 4.0), Q(i, sd, 0.1, 4.0), [rk[0] * q, rk[1] * q, rk[2] * q], inn);
            const arc = (ii, k) => { const a = k / 4 * PI, bl = T.bl[ii] + 0.1, br = T.br[ii] + 0.1, hw = (bl + br) / 2, cx = (br - bl) / 2, o = cx - Math.cos(a) * hw; return [T.px[ii] + T.nx[ii] * o, T.hy[ii] + 4.0 + Math.sin(a) * 2.4, T.pz[ii] + T.nz[ii] * o]; };
            for (let k = 0; k < 4; k++) galG.quadO(arc(i, k), arc(j, k), arc(j, k + 1), arc(i, k + 1), [rkD[0] * q, rkD[1] * q, rkD[2] * q], inn);
          }
          for (let s = G.s0 - 6; s <= G.s1 + 6; s += 5) { const i = T.idx(s);   // its flanks: tall rock from the ground up to the top, on both sides
            for (const o of [-1.75, 1.75]) { const d = o * (w + 2) * msd, px = T.px[i] + T.nx[i] * d, pz = T.pz[i] + T.nz[i] * d, gy = Math.min(unGround(px, pz), T.hy[i]), top = T.hy[i] + 10, r0 = 5 + RK() * 2.5;
              rock(galG, px, (gy + top) / 2, pz, r0, (top - gy) / 2 + 1, r0, RK() * TAU, vary(rk, RK, 0.15), RK, 0.3); } }
          for (let s = G.s0 - 4; s <= G.s1 + 4; s += 5) { const i = T.idx(s), x = T.px[i], z = T.pz[i];   // the rock over it: boulders sunk into one another
            for (const o of [-1.1, 0.1, 1.2]) { const p = [x + T.nx[i] * o * (w + 2) * msd, z + T.nz[i] * o * (w + 2) * msd], r0 = 5 + RK() * 2.5, mid = Math.abs(o) < 0.5; rock(galG, p[0], T.hy[i] + (mid ? 10.6 : 8 + (o > 0 ? 2.5 : 0)), p[1], r0, r0 * (mid ? 0.5 : 0.75), r0, RK() * TAU, vary(rk, RK, 0.15), RK, 0.35); } }   // (over the middle high enough to stay above the crown)
          for (const ie of [i0, i1]) {   // the portals: the cliff face round the opening
            const n = [T.tx[ie] * (ie === i0 ? -1 : 1), T.tz[ie] * (ie === i0 ? -1 : 1)], c0 = [T.px[ie] + n[0] * 0.3, T.pz[ie] + n[1] * 0.3], y0 = T.hy[ie], inn = [T.px[ie] - n[0] * 3, y0 + 3, T.pz[ie] - n[1] * 3];
            for (let k = 0; k < 8; k++) { const a0 = k / 8 * PI, a1 = (k + 1) / 8 * PI, hw = w + 1.9, r0 = 6.4 + 1.5 * rpHash(ie + k, 63), r1 = 6.4 + 1.5 * rpHash(ie + k + 1, 63);
              const P0 = (a, rr, hh) => [c0[0] - T.nx[ie] * Math.cos(a) * rr, y0 + 4 + Math.sin(a) * hh, c0[1] - T.nz[ie] * Math.cos(a) * rr];
              galG.quadO(P0(a0, hw, 2.4), P0(a1, hw, 2.4), P0(a1, hw + r1, 2.4 + r1), P0(a0, hw + r0, 2.4 + r0), rk, inn); }
            for (const cs of [1, -1]) { const hw = w + 1.9, r0 = 6.4, P1 = (rr, yy) => [c0[0] - T.nx[ie] * cs * rr, y0 + yy, c0[1] - T.nz[ie] * cs * rr];   // (and beside the opening, down to the road)
              galG.quadO(P1(hw, -0.6), P1(hw, 4), P1(hw + r0, 4), P1(hw + r0, -0.6), rk, inn); }
          }
          for (let i = i0; i <= i1; i += 3) { exclPush(T.px[i], T.pz[i], w + 4); }
          out.marks.Predor = [T.px[(i0 + i1) >> 1], T.pz[(i0 + i1) >> 1]];
          continue;
        }
        for (let i = i0; i < i1; i++) {   // the snow shed (as Los Caracoles' galleries)
          const j = i + 1, g = scen.get(T.px[i], T.pz[i]), inn = [T.px[i], T.hy[i] + H / 2, T.pz[i]];
          g.quadO(Q(i, msd, 0.1, -0.3), Q(j, msd, 0.1, -0.3), Q(j, msd, 0.1, H), Q(i, msd, 0.1, H), conc, Q(i, msd, 3, H / 2));
          const ia = Q(i, -msd, 0.7, H), ja = Q(j, -msd, 0.7, H), ib = Q(i, msd, 0.1, H), jb = Q(j, msd, 0.1, H);
          galG.quadO(ia, ja, jb, ib, concD, [inn[0], T.hy[i] + H + 5, inn[2]]);
          const ta = Q(i, -msd, 0.7, H + th), tja = Q(j, -msd, 0.7, H + th), tb = Q(i, msd, 2.5, H + th + 1.4), tjb = Q(j, msd, 2.5, H + th + 1.4);
          galG.quadO(ta, tja, tjb, tb, top, [inn[0], inn[1], inn[2]]);
          galG.quadO(ia, ja, tja, ta, conc, inn);
          if (i % 3 === 0) { const p = Q(i, -msd, 0.35, -0.3); box(galG, p[0], p[1], p[2], 0.7, H + 0.3, 0.9, T.hd[i], conc, null, true); }   // a pillar every 6 m
          { const a = Q(i, -msd, 0.1, -0.2), b = Q(j, -msd, 0.1, -0.2), c2 = Q(j, -msd, 0.1, 1.0), d = Q(i, -msd, 0.1, 1.0), a2 = Q(i, -msd, 0.6, -0.2), b2 = Q(j, -msd, 0.6, -0.2), c3 = Q(j, -msd, 0.6, 1.0), d2 = Q(i, -msd, 0.6, 1.0);
            galG.quadO(a, b, c2, d, conc, Q(i, -msd, 3, 0.4)); galG.quadO(a2, b2, c3, d2, concD, inn); galG.quadO(d, c2, c3, d2, conc, Q(i, -msd, 0.35, -1)); }   // the parapet between the pillars
        }
        for (const ie of [i0, i1]) {   // the portals: a frame round the opening, a band of yellow and black on the lintel
          const n = [T.tx[ie] * (ie === i0 ? -1 : 1), T.tz[ie] * (ie === i0 ? -1 : 1)], a = Q(ie, -msd, 0.9, -0.3), b = Q(ie, msd, 0.6, -0.3), cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, W = Math.hypot(b[0] - a[0], b[2] - a[2]);
          box(galG, cx + n[0] * 0.4, T.hy[ie] + H, cz + n[1] * 0.4, 0.9, th + 0.4, W + 0.4, T.hd[ie], conc, top, true);
          for (let k = 0; k < 8; k++) { const u = (k + 0.5) / 8 - 0.5, px = cx + n[0] * 0.87 + T.nx[ie] * u * W, pz = cz + n[1] * 0.87 + T.nz[ie] * u * W; box(galG, px, T.hy[ie] + H - 0.05, pz, 0.04, 0.5, W / 8, T.hd[ie], k % 2 ? [0.95, 0.75, 0.1] : [0.1, 0.1, 0.1]); }
          for (const p of [a, b]) box(galG, p[0] + n[0] * 0.4, p[1], p[2] + n[1] * 0.4, 0.9, H + 0.3, 1.0, T.hd[ie], conc, null, true);
        }
        sign(G.s0 - 120, 1, 3, null, null, 3.0, 0.75, 2.6); sign(G.s0 - 60, 1, 6, null, null, 3.0, 0.75, 2.6);   // AVALANCHE AREA, RIVERSIDE SLIDE before it
        for (let i = i0; i <= i1; i += 3) { const p = Q(i, msd, -T.w, 0); exclPush(p[0], p[2], T.w + 3); }
        out.marks['Galerija Riverside'] = [T.px[(i0 + i1) >> 1], T.pz[(i0 + i1) >> 1]];
      }
      if (!galG.empty) {
        const gm = new THREE.MeshLambertMaterial({ vertexColors: true }), m = new THREE.Mesh(galG.geometry(), gm); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m);
        out.dyn.tunnel = { mat: gm, s0: galRanges[0][0], s1: galRanges[galRanges.length - 1][1], ranges: galRanges };   // (Render: the roof fades while the followed car is inside one; Sfx: the engine rings)
      }
    }

    /* ---- no guard rails: only the bridge has its concrete parapets (Killar: not even those, the user's decision of 9. 11. 2026: a car goes off the
       deck or over the edge of a drop, Track.fallAt); a white post with a reflector every ~50 m where there is no drop (knockable where
       it fits), yellow warning diamonds before the sharper bends and chevrons round their outside, the sights' and the slides' boards ---- */
    /* ---- the side roads' cones across their mouths, the rails and gates at their ends, the streets' names (stubProps) ---- */
    out.stubStats = stubProps({ scen, out, root, gH: unGround, loc: { closed: 'ROAD CLOSED', gate: 'CLOSED', plate: ['#0f6b3e', '#f4f6f2'] }, posts: 'none' });
    out.barKind = (i, side) => (galAt[i] || (!UNK && onBr[i]) ? 1 : -1);   // (Render: what stands on the barrier line at sample i: 1 the walls of a tunnel or a shed and a bridge's parapet (Killar has none of them), -1 nothing: the open edge, the rock of the terrain; the wooden fence below)
    let nPost = 0;
    {
      const mkPosts = [];
      for (const side of [-1, 1]) {
        const bar = side > 0 ? T.br : T.bl, Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N - 1; i++) {
          const g = scen.get(T.px[i], T.pz[i]);
          if (onBr[i] && onBr[i + 1]) {   // the bridge: a concrete parapet (Killar: none, the deck's bare edge, then the stream below)
            if (UNK) continue;
            const a = Q(i, -0.1, -0.05), b = Q(i + 1, -0.1, -0.05), c = Q(i + 1, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(i + 1, -0.1, 0.4), c2 = Q(i + 1, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            g.quadO(a, b, c, d, [0.68, 0.67, 0.64], inn); g.quadO(a2, b2, c2, d2, [0.6, 0.59, 0.56], inn); g.quadO(d, c, c2, d2, [0.76, 0.74, 0.7], inn);
          } else if (!onBr[i] && !galAt[i] && !dropAt(i, side) && i % 25 === 0 && i > 2 && i < iE - 2 && !SB.mouthV[side > 0 ? 1 : 0][i]) mkPosts.push([i, side]);
        }
      }
      for (let i = 0; i < N; i += 8) for (const side of [-1, 1]) {   // the tall snow poles the ploughs steer by, right at the edge of every drop: from above a row of strokes (and their shadows) that marks the brink
        if (!dropAt(i, side) || galAt[i] || onBr[i]) continue;
        const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.12), px = T.px[i] + T.nx[i] * o, pz = T.pz[i] + T.nz[i] * o, g = scen.get(px, pz), hp = 2.4 + 0.3 * rpHash(i, 91);
        const pr = vp[side > 0 ? 1 : 0][i], ao = Math.abs(o) + 0.1, k = clamp(pr.findIndex((q) => q[0] >= ao), 1, pr.length - 1), q0 = pr[k - 1], q1 = pr[k], fy = Math.min(-0.25, lerp(q0[1], q1[1], clamp((ao - q0[0]) / Math.max(0.01, q1[0] - q0[0]), 0, 1)) - 0.25);   // (its foot in the lip as drawn, which falls away under the edge: the tops stay where they were)
        box(g, px, T.hy[i] + fy, pz, 0.14, hp - 0.25 - fy, 0.14, T.hd[i], [0.3, 0.26, 0.22], null, true); box(g, px, T.hy[i] - 0.25 + hp, pz, 0.16, 0.55, 0.16, T.hd[i], [1.0, 0.55, 0.06], [1.0, 0.75, 0.3], true); nPost++; }
      out.propR = 150; out.propFloor = propFloorTable(null, (i, side) => vp[side > 0 ? 1 : 0][i]);
      const sA = sStart + 30, sB = sFin - 30;
      out.propStats = roadsideProps(out.props, { spots: mkPosts, postEdge: [1.0, 1.4], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.2, 1.6], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
        floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB || galAt[i]; } });
      const kp = out.propStats.spots;
      for (const sp of mkPosts) { if (kp.has(sp)) continue;
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.35), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        box(g, p[0], p[1] - 0.2, p[2], 0.12, 1.3, 0.12, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.85, p[2], 0.13, 0.16, 0.13, T.hd[i], [0.9, 0.62, 0.1], null, true); nPost++; }
      // the warning diamonds 70 m before the sharper bends (on the right), three chevrons round the outside of each
      for (const c of T.corners) { if (c.sev < 2) continue; const sm = ((c.i0 + c.i1) / 2) * T.ds; if (sm < sStart + 80 || sm > sFin - 20) continue;
        const turn = c.dir > 0 ? 1 : -1, sd = T.idx(sm - 70); if (galAt[sd]) continue;
        const [px, pz, ii] = onSide(sm - 70, 1, dropAt(sd, 1) ? -0.5 : 0.9);
        if (!excluded(px, pz)) { const py = unGround(px, pz), g = scen.get(px, pz), u0 = (turn > 0 ? 0 : 1) / 8; box(g, px, py - 0.2, pz, 0.08, 2.1, 0.08, T.hd[ii], [0.6, 0.61, 0.63]);
          bannerQ(px, py + 1.4, pz, -T.tx[ii], -T.tz[ii], 0.95, 0.95, 7 / 8, 1, u0, u0 + 1 / 8, ban2); exclPush(px, pz, 1.5); CR.avoid(px, pz, 0.8); }
        const out_ = -turn, cell = turn > 0 ? 3 : 4, u0 = cell / 8;
        for (const o of [-16, 0, 16]) { const s = sm + o, ci = T.idx(s); if (galAt[ci] || onBr[ci]) continue; const [cx, cz] = onSide(s, out_, dropAt(ci, out_) ? -0.45 : 0.6); if (excluded(cx, cz)) continue;
          const cy = unGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
          box(g, cx, cy - 0.2, cz, 0.08, 1.5, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
          bannerQ(cx, cy + 0.75, cz, tx / tl, tz / tl, 0.7, 0.7, 7 / 8, 1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
      }
      const nm = (n) => T.names.find(q => q.n.startsWith(n));   // the place boards
      if (UNK) {   // Killar: the river's and the stream's boards, the road's (the next towns: Kishtwar), the warnings
        for (const [n, k, o] of [['Reka Chenab', 0, -30], ['Hangrung', 1, -60]]) { const q = nm(n); if (q) sign(sStart + q.d + o, 1, k, null, null, 3.2, 0.8, 2.7); }
        sign(sStart + 60, 1, 7, null, null, 3.0, 0.75, 2.6); sign(sStart + 400, 1, 4, null, null, 3.0, 0.75, 2.6); sign(sStart + 1700, 1, 3, null, null, 3.0, 0.75, 2.6); sign(sStart + 2953, 1, 4, null, null, 3.0, 0.75, 2.6); sign(sStart + 3553, 1, 5, null, null, 3.0, 0.75, 2.6);
      } else {
      for (const [n, k, o] of [['Soteska', 1, 20], ['Slap Bear', 0, -40], ['Alpine', 2, -50], ['Velik plaz', 5, -40]]) { const q = nm(n); if (q) sign(sStart + q.d + o, 1, k, null, null, 3.2, 0.8, 2.7); }
      sign(sStart + 60, 1, 7, null, null, 3.0, 0.75, 2.6); sign(sStart + 1500, 1, 4, null, null, 3.0, 0.75, 2.6); sign(sStart + 3800, 1, 4, null, null, 3.0, 0.75, 2.6);   // US 550 SOUTH, FALLING ROCK
      }
    }

    /* ---- the streams (def.creeks): the Uncompahgre River at the bottom of the gorge, Bear Creek, the brooks: flowing water (Spa's brook shader: white
       where it runs steep) on the ground, grey cobbles along it; Bear Creek Falls (def.falls): the creek drops off under the bridge, a sheet of white water
       down the cliff into the gorge, a pool of foam at its foot ---- */
    // the creek as drawn: its course moved (up to 4.5 m) into the lowest line of the ground there (the ground is a 5 m mesh and falls away under the road's
    // shelf: along the mapped line it lies across the slope and tears), the shortest smooth way of all (steps of 0.5 m across, a sharp sideways step costs);
    // every point's own normal (shared by the pieces on either side), the water just over the ground's lowest point across it
    const ukCourse = (C, SUB) => {
      const n = C.x.length, R = 9, S = 0.5, W = 2 * R + 1, nx = [], nz = [], cost = [], from = [];
      const nrm = (X, Z, j) => { const a = Math.max(0, j - 1), b = Math.min(X.length - 1, j + 1), dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
      for (let k = 0; k < n; k++) {
        const [ax, az] = nrm(C.x, C.z, k); nx.push(ax); nz.push(az); const G = [], F = [];
        for (let q = 0; q < W; q++) { const o = (q - R) * S, h = unGround(C.x[k] + ax * o, C.z[k] + az * o); let b = 0, bq = q;
          if (k) { b = 1e9; for (let p = 0; p < W; p++) { const d = (p - q) * S, c = cost[k - 1][p] + d * d * 0.8; if (c < b) { b = c; bq = p; } } }
          G.push(b + h + 0.03 * Math.abs(o)); F.push(bq); }
        cost.push(G); from.push(F);
      }
      const off = new Array(n); { let q = 0; for (let p = 1; p < W; p++) if (cost[n - 1][p] < cost[n - 1][q]) q = p; for (let k = n - 1; k >= 0; k--) { off[k] = (q - R) * S; q = from[k][q]; } }
      const so = off.map((o, k) => (off[Math.max(0, k - 1)] + 2 * o + off[Math.min(n - 1, k + 1)]) / 4), px = C.x.map((x, k) => x + nx[k] * so[k]), pz = C.z.map((z, k) => z + nz[k] * so[k]), D = { x: [], z: [], y: [], nx: [], nz: [] };
      for (let k = 0; k < n; k++) for (let u = 0; u < (k < n - 1 ? SUB : 1); u++) { const t = u / SUB; D.x.push(k < n - 1 ? px[k] + (px[k + 1] - px[k]) * t : px[k]); D.z.push(k < n - 1 ? pz[k] + (pz[k + 1] - pz[k]) * t : pz[k]); }
      for (let j = 0; j < D.x.length; j++) { const [a, b] = nrm(D.x, D.z, j); D.nx.push(a); D.nz.push(b);
        const h = (o) => unGround(D.x[j] + a * o, D.z[j] + b * o), hc = h(0), hw = C.hw; D.y.push(clamp((h(-hw) + h(hw)) / 2, hc, hc + 0.3) + 0.12); }
      return D;
    };
    let nCreek = 0;
    {
      const wg = new Chunks(200, true), wcr = new Chunks(320, true), shal = UNK ? [0.17, 0.165, 0.135] : [0.5, 0.22, 0.15], deep = UNK ? [0.09, 0.115, 0.112] : [0.28, 0.13, 0.09], white = UNK ? [0.68, 0.71, 0.71] : [2.2, 1.1, 0.85], wet = UNK ? [0.27, 0.25, 0.22] : [0.12, 0.12, 0.11], dry = UNK ? [0.47, 0.43, 0.375] : [0.22, 0.21, 0.19], RC = rng(5581);   // (wcr: the creeks' water, times the blue water map: a dark grey-green, white riffles; wg: the falls' white water)
      const cob = [[0.5, 0.48, 0.45], [0.44, 0.42, 0.4], [0.56, 0.5, 0.44], [0.38, 0.37, 0.36]];
      for (const C of UNC ? UNC.L : []) {
        let dist = 0; const hw = C.hw, W = hw * 2, bw = (0.6 + W * 0.18) * (UNK ? 0.6 : 1), SUB = 2, n = C.x.length, D = ukCourse(C, SUB), m = D.x.length;   // (bw: the wet gravel bank either side)
        const dry1 = D.x.map((x, j) => { const v = vrNear(x, D.z[j]); return v.i >= 0 && v.dd < 7 + hw; });   // (under the road: a culvert)
        for (let k = 0; k < n - 1; k++) {
          const j0 = k * SUB, ax = D.x[j0], az = D.z[j0], bx = D.x[j0 + SUB], bz = D.z[j0 + SUB], l = Math.hypot(bx - ax, bz - az) || 1; dist += l;
          if (vrDist(ax, az) > 330) continue;
          if (UNK && dry1[j0] !== dry1[j0 + SUB]) { const e = dry1[j0] ? j0 + SUB : j0, q = dry1[j0] ? -1 : 1, tx = q * (bx - ax) / l, tz = q * (bz - az) / l, RE = rng(5729 + k);   // (where the water ends short of the road: it goes in among boulders, not at a cut edge)
            for (let b = 0, nb = Math.round(5 + hw * 2.5); b < nb; b++) { const o = ((b + 0.5) / nb * 2 - 1) * (hw + bw * 0.6), f = (RE() - 0.35) * 1.1, r0 = 0.42 + RE() * 0.38, cx = D.x[e] + D.nx[e] * o + tx * f, cz = D.z[e] + D.nz[e] * o + tz * f;
              rk(null, cx, unGround(cx, cz), cz, r0 * 1.25, r0 * 0.95, r0, RE() * TAU, vary(cob[Math.floor(RE() * cob.length)], RE, 0.12), RE, 0.3); } }
          if (dry1[j0] || dry1[j0 + SUB]) continue;
          const nx = D.nx[j0], nz = D.nz[j0], st = clamp((D.y[Math.max(0, j0 - 4)] - D.y[Math.min(m - 1, j0 + 6)]) / 15 / 0.14, 0, W >= 6 ? 0.45 : 0.9), g = wcr.get(ax, az), gd = det.get(ax, az);
          const rip = (j) => { const q = st * (UNK ? 0.62 + 0.18 * rpHash(j * 5 + (j & 1), 77 + n) : 0.45 + 0.55 * rpHash(j * 5 + (j & 1), 77 + n)); return [lerp(shal[0], white[0], q), lerp(shal[1], white[1], q), lerp(shal[2], white[2], q)]; }, mid = [lerp(deep[0], white[0], st * 0.6), lerp(deep[1], white[1], st * 0.6), lerp(deep[2], white[2], st * 0.6)];   // (riffles of white where it runs steep)
          const Pw = (j, o) => [D.x[j] + D.nx[j] * o, D.y[j], D.z[j] + D.nz[j] * o], uvw = (p) => [p[0] / 9, -p[2] / 9];   // the water: level across
          const Pb = (j, o, lo, hi) => { const X = D.x[j] + D.nx[j] * o, Z = D.z[j] + D.nz[j] * o; return [X, clamp(unGround(X, Z) + 0.06, D.y[j] + lo, D.y[j] + hi), Z]; };   // the bank: on the ground, but never a wall (where the slope beside it rises, it runs under it)
          for (let j = j0; j < j0 + SUB; j++) {
            const A0 = Pw(j, -hw), A1 = Pw(j, 0), A2 = Pw(j, hw), B0 = Pw(j + 1, -hw), B1 = Pw(j + 1, 0), B2 = Pw(j + 1, hw);
            g.quadUp(A0, A1, B1, B0, [rip(j * 2), mid, mid, rip(j * 2 + 2)], [uvw(A0), uvw(A1), uvw(B1), uvw(B0)]);
            g.quadUp(A1, A2, B2, B1, [mid, rip(j * 2 + 1), rip(j * 2 + 3), mid], [uvw(A1), uvw(A2), uvw(B2), uvw(B1)]);
            for (const sd of [-1, 1]) { const q = [Pb(j, sd * (hw - 0.1), -0.06, 0.04), Pb(j, sd * (hw + bw), -0.5, 0.35), Pb(j + 1, sd * (hw + bw), -0.5, 0.35), Pb(j + 1, sd * (hw - 0.1), -0.06, 0.04)]; if (UNK) rkG.get(q[0][0], q[0][2]).quadUp(...q, [wet, dry, dry, wet], q.map(p => [p[0] / 4.2, p[2] / 4.2])); else gd.quadUp(...q, [wet, dry, dry, wet]); }   // (the wet gravel along it)
          }
          if (RC() < 0.35 + 0.3 * st) { const sd = RC() < 0.5 ? -1 : 1, o = sd * (hw * (0.4 + RC() * 0.7) + RC() * bw), f = RC(), cx = ax + (bx - ax) * f + nx * o, cz = az + (bz - az) * f + nz * o, r0 = 0.25 + RC() * 0.45 * (W > 3 ? 1.6 : 1);   // (cobbles and boulders in and beside it)
            rk(gd, cx, unGround(cx, cz) + r0 * 0.15, cz, r0 * 1.2, r0 * 0.8, r0, RC() * TAU, vary(cob[Math.floor(RC() * cob.length)], RC, 0.12), RC, 0.3); }
          if (k % 2 === 0) { exclPush(ax, az, hw + bw + 0.8); CR.block(ax, az, l + 0.4, W + 2 * bw + 1, Math.atan2(bz - az, bx - ax)); }
          nCreek++;
        }
      }
      if (UNF) {   // the falls: a curtain of white water from the lip below the bridge down the chasm (bulging out, so the high cameras see its face), a pool of
        // foam at its foot, the white run-out down to the river, a cloud of spray over the pool
        const F = UNF, i = F.i, g = wg.get(F.x, F.z), wc = [0.9, 0.93, 0.95], wc2 = [0.62, 0.68, 0.72], tx = F.dz, tz = -F.dx, bxp = F.x + F.dx * 6, bzp = F.z + F.dz * 6, yb = unGround(bxp, bzp);
        const row = (t) => { const o = 0.4 + 2.6 * Math.pow(t, 1.5), cx = F.x + F.dx * o, cz = F.z + F.dz * o, y = F.y + 0.2 - (F.y + 0.2 - yb - 0.3) * t, hw = 1.0 + 1.4 * t, P = [];
          for (let j = 0; j <= 4; j++) { const ph = (j / 4 - 0.5) * 1.7, u = Math.sin(ph) * hw, v = (Math.cos(ph) - 1) * hw * 0.55; P.push([cx + tx * u + F.dx * v, y, cz + tz * u + F.dz * v]); } return { P, cx, cz, y }; };
        let prev = row(0), dl = 0;
        for (let k = 1; k <= 14; k++) { const cur = row(k / 14), d1 = dl + Math.hypot(cur.cx - prev.cx, cur.y - prev.y, cur.cz - prev.cz);
          for (let j = 0; j < 4; j++) g.quadO(prev.P[j], prev.P[j + 1], cur.P[j + 1], cur.P[j], null, [cur.cx - F.dx * 6, cur.y, cur.cz - F.dz * 6], [[20 + j / 4, dl], [20.25 + j / 4, dl], [20.25 + j / 4, d1], [20 + j / 4, d1]], j === 0 || j === 3 ? [wc2, wc, wc, wc2] : [wc, wc, wc, wc]);
          prev = cur; dl = d1; }
        { const L = [F.x - tx * 1.6, F.y + 0.2, F.z - tz * 1.6], Rr = [F.x + tx * 1.6, F.y + 0.2, F.z + tz * 1.6], bx = T.px[i], bz = T.pz[i];   // (the creek under the bridge up to the lip)
          g.quadUp([bx - tx * 1.6, F.y + 0.2, bz - tz * 1.6], [bx + tx * 1.6, F.y + 0.2, bz + tz * 1.6], Rr, L, [wc2, wc2, wc, wc], [[16, 0], [17, 0], [17, 8], [16, 8]]); }
        for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, b = (k + 1) / 12 * TAU, r = 3.6;   // the pool of foam at the foot
          g.quadUp([bxp, yb + 0.3, bzp], [bxp + Math.cos(b) * r * 0.5, yb + 0.3, bzp + Math.sin(b) * r * 0.5], [bxp + Math.cos(b) * r, unGround(bxp + Math.cos(b) * r, bzp + Math.sin(b) * r) + 0.25, bzp + Math.sin(b) * r], [bxp + Math.cos(a) * r, unGround(bxp + Math.cos(a) * r, bzp + Math.sin(a) * r) + 0.25, bzp + Math.sin(a) * r], [wc, wc, wc2, wc2], [[20, 0], [20.5, 0], [21, 2], [21, 2]]); }
        { let best = null; for (const cr of def.creeks || []) { if (cr[0] < 6) continue; for (let k = 1; k + 1 < cr.length; k += 2) { const d = Math.hypot(cr[k] - bxp, cr[k + 1] - bzp); if (d > 20 && (!best || d < best.d)) best = { d, x: cr[k], z: cr[k + 1] }; } }   // the run-out: white water down to the river
          if (best && best.d < 170) { const n = Math.ceil(best.d / 3), ux = (best.x - bxp) / best.d, uz = (best.z - bzp) / best.d, nx = -uz, nz = ux; let d0 = 0;
            for (let k = 0; k < n; k++) { const f0 = k / n, f1 = (k + 1) / n, ax = bxp + (best.x - bxp) * f0 + nx * Math.sin(k * 0.9) * 1.2, az = bzp + (best.z - bzp) * f0 + nz * Math.sin(k * 0.9) * 1.2, cx = bxp + (best.x - bxp) * f1 + nx * Math.sin((k + 1) * 0.9) * 1.2, cz = bzp + (best.z - bzp) * f1 + nz * Math.sin((k + 1) * 0.9) * 1.2;
              if (k * 3 < 4) continue; const hw = 1.5, Q = (x, z, o) => [x + nx * o, unGround(x + nx * o, z + nz * o) + 0.16, z + nz * o], st = clamp((unGround(ax, az) - unGround(cx, cz)) / 3 / 0.12, 0.4, 1), S2 = 2 * Math.round(st * 10), d1 = d0 + 3, gg = wg.get(ax, az);
              gg.quadUp(Q(ax, az, -hw), Q(ax, az, hw), Q(cx, cz, hw), Q(cx, cz, -hw), [shal, shal, shal, shal], [[S2, d0], [S2 + 1, d0], [S2 + 1, d1], [S2, d1]]); d0 = d1;
              if (k % 2 === 0) exclPush(ax, az, hw + 1.5); } } }
        { const RM = rng(5591), pts = [];   // the spray: soft white clouds over the pool and along the fall (points with a soft round sprite: one draw)
          for (let k = 0; k < 30; k++) { const t = k < 18 ? 0.85 + RM() * 0.15 : RM() * 0.85, o = 0.4 + 2.6 * Math.pow(t, 1.5) + (RM() - 0.2) * (k < 18 ? 5 : 2), x = F.x + F.dx * o + tx * (RM() - 0.5) * (k < 18 ? 6 : 3), z = F.z + F.dz * o + tz * (RM() - 0.5) * (k < 18 ? 6 : 3);
            pts.push(x, k < 18 ? yb + 0.6 + RM() * 6 : F.y - (F.y - yb) * t, z); }
          const c = document.createElement('canvas'); c.width = c.height = 64; const x2 = c.getContext('2d'), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
          gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
          const st = new THREE.CanvasTexture(c); out.ownTex.push(st);
          const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.computeBoundingSphere();
          const pm = new THREE.Points(pg, new THREE.PointsMaterial({ size: 7, map: st, color: 0xf4f8fb, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true })); pm.matrixAutoUpdate = false; pm.renderOrder = 2; root.add(pm); }
        exclPush(F.x + F.dx * 8, F.z + F.dz * 8, 12);
        out.marks['Slap Bear Creek'] = [F.x, F.z]; out.fallsH = F.y - yb;
      }
      out.dyn.brook = { uT: { value: 0 } }; wg.addTo(root, brookMat(out.dyn.brook), false, true);
      const cM = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 60, specular: 0x2a3a44 });
      if (UNK) { cM.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\nfloat kq = smoothstep( 0.2, 0.42, texture2D( map, vUv ).r ), kw = smoothstep( 0.22, 0.4, texture2D( map, vUv * vec2( 5.3, 4.1 ) + 0.31 ).r ); diffuseColor.rgb *= 0.55 + 0.45 * kq + 0.75 * kw * ( 0.4 + 0.6 * kq );\n#endif'); }; cM.customProgramCacheKey = () => 'klCreek'; }   // (Killar: no rust in the water; the water map only as its ripples)
      wcr.addTo(root, cM, false, true); out.dyn.water = tex.water;   // (the water map drifts: World.update)
    }

    /* ---- spectators: the start and the finish, the checkpoints, the Bear Creek Falls overlook and the Alpine Loop junction, a few groups along the road
       (never on the edge of a drop) ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.2, gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.25, flag: 0.14, keepBar: 1.4 };
      const run = (sa, sb, side, o) => { sa = Math.max(sa, 8); sb = Math.min(sb, T.len - 8); for (let s = sa; s < sb; s += 6) if (dropAt(T.idx(s), side)) { if (s - sa > 8) crowdRun(CR, sa, s - 2, side, Object.assign({}, M, o)); sa = s + 6; } if (sb - sa > 8) crowdRun(CR, sa, sb, side, Object.assign({}, M, o)); };
      for (const sd of [-1, 1]) { run(sStart - 70, sStart + 70, sd, { rows: 3, dens: 0.6, label: 'UN start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.6, label: 'UN finish' }); }
      T.cpS.forEach((s0) => { for (const sd of [-1, 1]) run(s0 - 22, s0 + 18, sd, { rows: 2, dens: 0.5, label: 'UN cp' }); });
      for (const [n, a, b] of [['Slap Bear', -110, -15], ['Alpine', -60, 60]]) { const q = T.names.find(e => e.n.startsWith(n)); if (q) for (const sd of [-1, 1]) run(sStart + q.d + a, sStart + q.d + b, sd, { rows: 3, dens: 0.45, clump: 0.8, label: 'UN ' + n }); }
      for (let s = sStart + 300; s < sFin - 300; s += 520) { const sd = rpHash(Math.round(s), 7) < 0.5 ? -1 : 1; if (galAt[T.idx(s)]) continue; run(s, s + 24, sd, { rows: 2, dens: 0.35, clump: 0.9, label: 'UN group' }); }
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the forest (instanced per 96 m chunk): Engelmann spruce and subalpine fir (tall and narrow), groves of aspen on the gentler slopes (white trunks,
       green in summer, gold and orange in autumn), willow scrub; lone conifers on the ledges of the cliffs; none on the sheerest faces, the road or
       the water; under the snow the spruces white ---- */
    const tMatT = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const tk = [0, 1, 2, 4].map(k => new IChunks((UNK ? klTreeGeo : unTreeGeo)(k), tMatT, k === 1 ? 64 : 48)), tkK = UNK ? ownRnd(() => [5, 6].map(k => new IChunks(klTreeGeo(k), tMatT, 56))) : [];   // (0 / 1 spruce near / far from the road, 2 aspen, 3 spruce under snow; the far spruce in bigger chunks: fewer draws)
    let nTrees = 0, nSnag = 0, nShrub = 0, nLog = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(70000 * dens), RT = rng(5561), SP = 5.2 / Math.sqrt(dens), au = UNS !== 'summer', NEAR = 46;
      const shrubC = au ? [[0.78, 0.6, 0.2], [0.66, 0.36, 0.14], [0.5, 0.42, 0.2], [0.82, 0.48, 0.16]] : UNK ? [[0.3, 0.365, 0.2], [0.26, 0.315, 0.18], [0.34, 0.385, 0.225], [0.29, 0.34, 0.22]] : [[0.3, 0.42, 0.17], [0.25, 0.36, 0.15], [0.36, 0.44, 0.2], [0.28, 0.38, 0.22]];
      const logC = [[0.5, 0.45, 0.4], [0.42, 0.36, 0.3], [0.56, 0.52, 0.47]];
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(250)) continue;
          if (hd > LOD.radius(90) && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;   // (farther out every other spot)
          const c = vrLC(x, z), road = sstep(34, 6, hd), p = c === 1 ? 0.9 : c === 2 ? 0.45 : c === 0 ? 0.12 + 0.25 * sstep(0.6, 0.8, P.n5(x * 1.3 + 40, z * 1.3)) : c === 4 ? 0.1 + 0.22 * sstep(0.5, 0.75, P.n5(x * 1.7, z * 1.7 + 90)) + 0.16 * road : c === 3 ? 0.04 : 0;   // (WorldCover's bare strip along the road itself: more trees in it than on the real scree; more near the road)
          if (r1 > p) continue;
          if (vrWater(x, z).e > -4) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 1.8) continue; if (nn.i >= 0 && nn.dd < 5 && r2 < 0.2) continue;
          if (nn.i >= 0 && nn.dd < 11 && UNW && UNW[nn.lat > 0 ? 1 : 0][nn.i] > 0.3) continue;   // (the edge of a drop: nothing but the cliff right below it)
          if (excluded(x, z)) continue;
          const y = unGround(x, z), A = y + base, sl = unSlope(x, z); if (sl > 1.45) continue;
          const asp = sstep(0.5, 0.66, P.n7(x * 0.8 + 300, z * 0.8)) * (1 - sstep(3050, 3250, A)) * (1 - sstep(0.75, 1.05, sl)) * (UNK ? 0.45 : 1);   // (aspen groves: patches on the gentler, lower slopes)
          const near = hd < NEAR;
          if (c === 2 || (c === 0 && r3 < 0.18) || (c === 4 && r3 < 0.1 && hd < 40)) {   // willow and currant scrub, a lone bush on the meadows and the scree (merged: no draw of their own)
            if (hd < 70) { const sz = 0.8 + r4 * 1.4, g = scen.get(x, z); API.ROCK_SMOOTH = true; puff(g, x, y + sz * 0.32, z, sz, 0.62, vary(shrubC[Math.floor(r2 * shrubC.length)], RT, 0.16), RT, 0.35, 0.62, 1.12); API.ROCK_SMOOTH = false; nShrub++; if (UNK) klS.push([x, z, sz, 2]); }
            continue; }
          const sp = r3 < asp * 0.95 ? 1 : 0, shrink = lerp(1, 0.6, sstep(3200, 3500, A)) * (sl > 0.95 ? 0.75 : 1);
          let hgt, wid, col, kind;
          if (sp === 0) {
            const snag = r4 < 0.07 + 0.05 * sstep(2700, 2900, A);   // (standing dead spruce: the beetle's grey trees among the green)
            hgt = (14 + r4 * 13) * shrink; wid = hgt * (r2 < 0.45 ? 0.3 + r3 * 0.06 : 0.4 + r3 * 0.1);
            if (snag && hd < 95 && !UNK) { unSnag(scen.get(x, z), x, y, z, hgt * 0.9, wid * 0.55, r1 * 9, r2 < 0.75 ? 0 : 1, RT); nSnag++; continue; }   // (merged: grey, a few still red-brown)
            col = r2 < 0.45 ? [0.86 + r3 * 0.12, 0.95 + r4 * 0.1, 1.02 + r3 * 0.12] : [0.95 + r2 * 0.15, 0.95 + r4 * 0.12, 0.88 + r3 * 0.12];   // (the firs narrower and bluer)
            kind = unSnow(x, z, A, 1 / Math.sqrt(1 + sl * sl), 0) > 0.4 ? 3 : near ? 0 : 1;
          } else {
            hgt = (10 + r4 * 7) * shrink; wid = hgt * (0.46 + r2 * 0.16);
            col = au ? (r2 < 0.1 ? [0.84, 1.0, 0.76] : r2 < 0.8 ? [1.04, 1.0, 0.9] : [1.06, 0.72, 0.56]) : (r2 < 0.3 ? [0.92, 1.05, 0.86] : r2 < 0.85 ? [1, 1, 1] : [1.06, 1.06, 0.9]);   // (autumn: gold, a few still green, some orange)
            kind = 2;
          }
          if (UNK && kind === 2) col = au ? [col[0] * 0.72, col[1] * 0.78, col[2] * 0.68] : [col[0] * 0.78, col[1] * 0.7, col[2] * 0.94];   // (Killar: walnuts and poplars, a darker and greyer green than the aspen: towards the G/R 1.14-1.23, B/R 0.77-0.91 of the Sentinel-2 scenes' trees)
          if (UNK) {   // (Killar: the same trees at the same places, their kind from the place alone, so the seeded order stays: one conifer in four a pine, two broadleaves in five a poplar; a broad crown near the road no wider than the spruce's or than its room)
            const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, alt = h - Math.floor(h) < (kind === 2 ? 0.4 : 0.25), room = Math.max(0.31 * wid, hd * 0.9);
            if (kind === 2) { if (alt) hgt *= 1.3; else { hgt *= 0.85; wid = Math.min(wid * 1.1, room / 0.72); } }
            else if (alt && kind !== 3) { tkK[0].add(x, y - 0.15, z, r1 * 70, Math.min(wid, room / 0.4), hgt * 0.9, col); }
            else wid = Math.min(wid, room / 0.5);
            klS.push([x, z, wid * (kind === 2 ? (alt ? 0.2 : 0.62) : alt ? 0.38 : 0.5), kind === 2 ? 1 : 0]);
            if (kind === 2 && alt) tkK[1].add(x, y - 0.15, z, r1 * 70, wid, hgt, col); else if (kind === 2 || kind === 3 || !alt) tk[kind].add(x, y - 0.15, z, r1 * 70, wid, hgt, col);
          } else tk[kind].add(x, y - 0.15, z, r1 * 70, wid, hgt, col);
          if (sp === 0 && c === 1 && r2 > 0.86 && hd > 6 && hd < 80 && sl < 0.9) {   // a fallen trunk on the forest floor, along the slope's contour (merged)
            const gx = unGround(x + 2, z) - unGround(x - 2, z), gz = unGround(x, z + 2) - unGround(x, z - 2), a = Math.atan2(gx, -gz) + (r3 - 0.5) * 0.6, L = 5 + r4 * 6, ox = Math.cos(a) * L / 2, oz = Math.sin(a) * L / 2;
            const lx = x + Math.sin(r1 * 9) * 3, lz = z + Math.cos(r1 * 9) * 3, ya = unGround(lx - ox, lz - oz), yb = unGround(lx + ox, lz + oz), n2 = vrNear(lx, lz);
            if (!(n2.i >= 0 && n2.dd < 3) && !excluded(lx, lz)) { ouRod(scen.get(lx, lz), [lx - ox, ya + 0.22, lz - oz], [lx + ox, yb + 0.18, lz + oz], 0.2 + r2 * 0.08, logC[Math.floor(r4 * 3)], 5); nLog++; } }
          if (++nTrees >= maxT) break grid;
        }
      }
    }
    for (const t of tk) { icMerge(t, MT.tree); t.addTo(root, true); }
    if (UNK) ownRnd(() => { for (const t of tkK) { icMerge(t, MT.tree); t.addTo(root, true); } });
    if (FL) (UNK ? [0, 1, 2, 4] : [0, 1, -1, 4]).forEach((k, n) => { if (k >= 0) farLoAll(FL, root, tk[n], ownRnd(() => new IChunks((UNK ? klTreeGeo : unTreeGeo)(k, true), tMatT).base), UNK ? FAR.plant : FAR.tree); });   // (welded as the full ones: IChunks; the aspens as they are)
    if (FL) tkK.forEach((t, k) => farLoAll(FL, root, t, ownRnd(() => new IChunks(klTreeGeo(5 + k, true), tMatT).base), FAR.plant));

    /* ---- the ground cover (instanced per 64 m chunk, no shadow pass): tufts of grass bending in the wind on the meadows, along the verges and in the
       clearings, green in summer and straw in autumn; in summer the wildflowers of the high meadows in patches (purple lupine, red paintbrush, yellow
       and white daisies) ---- */
    let nTufts = 0, nFlowers = 0;
    {
      const wMat = tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), wB = wMat.onBeforeCompile; ouCutMat(wMat, cut);
      { const cB = wMat.onBeforeCompile; wMat.onBeforeCompile = (sh) => { wB(sh); cB(sh); }; wMat.customProgramCacheKey = () => 'tuftWindCut'; wMat.side = UNK ? THREE.DoubleSide : THREE.FrontSide; if (UNK) { wMat.map = klBlades(); wMat.alphaTest = 0.45; } }   // (Killar's cards of drawn blades, from both sides)
      const tu = new IChunks(UNK ? klTuftGeo(3, 5721) : tuftGeo(false), wMat, 64), kPa = UNK ? klPat().image : null, kDry = (x, z) => { const n = kPa.width, u = Math.floor(((x / 128) % 1 + 1) % 1 * n), v = Math.floor(((-z / 128) % 1 + 1) % 1 * n); return clamp((kPa.data[(v * n + u) * 4 + 2] / 255 - 0.46) / 0.12, 0, 1); },   // (kDry: how dry the meadow is there, as the ground's own pattern paints it)
         fl = UNS === 'summer' && !UNK ? new IChunks(unFlowerGeo(), ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), 64) : null;
      const G = P.G, Lt = VRC * VRT, RG = rng(5601), SPg = (UNK ? 1.75 : 2.5) / Math.sqrt(dens), au = UNS !== 'summer', maxT = Math.round((UNK ? 64000 : 30000) * dens);
      const flC = [[0.55, 0.36, 0.86], [0.5, 0.32, 0.8], [0.9, 0.22, 0.16], [0.98, 0.82, 0.22], [0.97, 0.96, 0.92]];
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SPg) for (let xx = xa; xx < xa + Lt - 0.01; xx += SPg) {
          const x = xx + (RG() - 0.5) * SPg, z = zz + (RG() - 0.5) * SPg, r1 = RG(), r2 = RG(), r3 = RG();
          const hd = vrDist(x, z); if (hd > 72) continue;
          const c = vrLC(x, z), patch = P.n5(x * 2.3 + 17, z * 2.3), p = c === 0 ? 0.5 + 0.35 * patch : c === 4 ? (hd < 22 ? 0.2 : 0.06) * (0.5 + patch) : c === 1 ? 0.22 : c === 2 ? 0.3 : 0;
          if (r1 > p) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 0.7) continue;
          if (excluded(x, z) || vrWater(x, z).e > -2) continue;
          const sl = unSlope(x, z); if (sl > 0.95) continue;
          const y = unGround(x, z); if (unSnow(x, z, y + base, 1 / Math.sqrt(1 + sl * sl), 0) > 0.3) continue;
          if (fl && c === 0 && patch > 0.55 && r2 < 0.22) { const fc = flC[Math.floor(r3 * flC.length)]; fl.add(x, y - 0.02, z, r1 * TAU, 0.8 + r2 * 2, 0.7 + r3 * 0.5, fc); nFlowers++; continue; }
          if (UNK) { const d = 0.3 + 0.6 * kDry(x, z), k = 0.9 + r3 * 0.25; tu.add(x, y - 0.03, z, r2 * TAU, 0.7 + r3 * 0.6, 0.34 + r1 * 0.3, [lerp(0.52, 0.74, d) * k, lerp(0.58, 0.69, d) * k, lerp(0.42, 0.6, d) * k]); if (++nTufts >= maxT) break grid; continue; }   // (Killar: straw where the ground is dry, olive where it is not)
          const tint = au ? [0.62 + r2 * 0.08, 0.53 + r3 * 0.06, 0.3 + r2 * 0.05] : UNK ? [0.4 + r2 * 0.08, 0.44 + r3 * 0.06, 0.22 + r2 * 0.05] : [0.27 + r2 * 0.08, 0.42 + r3 * 0.08, 0.15 + r2 * 0.05];   // (the clump's colours times the meadow's: green, straw in autumn; Killar's drier)
          tu.add(x, y - 0.05, z, r2 * TAU, 1.0 + r3 * 1.1, 0.45 + r1 * 0.45, tint);
          if (++nTufts >= maxT) break grid;
        }
      }
      icMerge(tu, MT.tuft); tu.addTo(root, false); if (fl) { icMerge(fl, MT.tuft); fl.addTo(root, false); }
      if (FL) { farLoAll(FL, root, tu, ownRnd(UNK ? () => klTuftGeo(2, 5721) : unTuftLo), FAR.tuft); if (fl) farLoAll(FL, root, fl, ownRnd(() => unFlowerGeo(true)), FAR.plant); }
      for (const m of root.children) if (m.isInstancedMesh && m.instanceColor && m.material === wMat) m.instanceColor.ground = true;   // (the seasons' code: the tufts are grass)
    }

    /* ---- the rocks: boulders and scree at the foot of the cuts (grey, rust, red), crags where the slope rises steep beside the road and on the cliffs
       below the drops, loose stones along the verges ---- */
    {
      const RV = rng(5571), rockC = UNK ? [[0.44, 0.41, 0.37], [0.48, 0.43, 0.37], [0.4, 0.385, 0.36], [0.5, 0.46, 0.41], [0.44, 0.395, 0.345], [0.38, 0.36, 0.34]] : [[0.44, 0.42, 0.4], [0.5, 0.4, 0.32], [0.4, 0.39, 0.38], [0.47, 0.44, 0.41], [0.46, 0.35, 0.29], [0.35, 0.34, 0.34]];   // (grey quartzite and slate, rusty ones)
      for (let s = 10; s < T.len - 10; s += 5) for (const side of [-1, 1]) {   // at the foot of the cuts and out on the scree
        const i = T.idx(s); if (galAt[i] || RV() > 0.34) continue;
        const o = 1.4 + Math.pow(RV(), 1.5) * 36, [x, z] = onSide(s, side, o), sz = 0.35 + RV() * 1.2; if (vrNear(x, z).dd < sz + 0.5 || excluded(x, z) || vrWater(x, z).e > -3) continue;
        const y = unGround(x, z), sl = unSlope(x, z); if (sl < 0.3 && vrLC(x, z) !== 4) continue;
        rk(scen.get(x, z), x, y + sz * 0.3, z, sz * 1.2, sz, sz, RV() * TAU, vary(rockC[Math.floor(RV() * rockC.length)], RV, 0.12), RV, 0.32);
      }
      for (let s = 16; s < T.len - 16; s += 12) for (const side of [-1, 1]) {   // crags where the slope is steep (on the drops: the cliff below the road)
        if (RV() < 0.35) continue;
        const i = T.idx(s), dr = dropAt(i, side), [x, z] = onSide(s, side, (dr ? 3 : 7) + RV() * 60); if (excluded(x, z) || vrNear(x, z).dd < (dr ? 2.5 : 5)) continue;
        const sl = unSlope(x, z); if (sl < 0.75) continue;
        const y = unGround(x, z), g = scen.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(rockC[Math.floor(RV() * rockC.length)], RV, 0.08);
        for (let q = 0; q < n; q++) { const r0 = 1.4 + RV() * 2.6, qx = x + (RV() - 0.5) * 7, qz = z + (RV() - 0.5) * 7, qy = unGround(qx, qz); if (vrNear(qx, qz).dd < r0 + 0.8 || (UNK && (excluded(qx, qz) || excluded(qx + r0, qz) || excluded(qx - r0, qz) || excluded(qx, qz + r0) || excluded(qx, qz - r0)))) continue;
          rk(g, qx, qy + r0 * 0.12, qz, r0, r0 * (0.8 + RV() * 0.8), r0 * (0.7 + RV() * 0.4), RV() * TAU, vary(b0, RV, 0.08), RV, 0.4); }   // (sunk into the slope: outcrops rather than loose blocks)
      }
      const pk = new IChunks(UNK ? klSlabGeo() : unStoneGeo(), ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), 96), RS = rng(5577), maxS = Math.round(13000 * dens); let nS = 0;   // the loose stones
      edge: for (let s = 12; s < T.len - 12; s += 1.1 / dens) for (const side of [-1, 1]) {
        if (galAt[T.idx(s)]) continue;
        const o = 1.5 + Math.pow(RS(), 2) * 30, [x, z] = onSide(s, side, o), r1 = RS(), r2 = RS(), r3 = RS();
        if (vrNear(x, z).dd < 1.0 || excluded(x, z) || vrWater(x, z).e > -3) continue;
        const y0 = unGround(x, z), sl = unSlope(x, z); if (sl > 1.2 || (vrLC(x, z) === 0 && r1 < 0.5)) continue;
        const k = 0.8 + r3 * 0.3, sc = UNK ? 0.36 + 1.2 * r3 * r3 * r3 : 0.8 + r1 * 1.1 - 0.006 * o; pk.add(x, y0 - 0.04, z, r2 * TAU, sc, sc * (0.8 + r3 * 0.5), [k, k * 0.96, k * 0.92]);
        if (++nS >= maxS) break edge;
      }
      { const G = P.G, Lt = VRC * VRT, SPt = 3.4 / Math.sqrt(dens), maxT2 = Math.round(11000 * dens); let nT = 0;   // the talus: the bare rocky slopes (WorldCover's rock) strewn with stones, thickest on the steeper ones
        talus: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
          if (!G.on[tj * G.ntx + ti]) continue; const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
          for (let zz = za; zz < za + Lt - 0.01; zz += SPt) for (let xx = xa; xx < xa + Lt - 0.01; xx += SPt) {
            const x = xx + (RS() - 0.5) * SPt, z = zz + (RS() - 0.5) * SPt, r1 = RS(), r2 = RS(), r3 = RS(); if (vrDist(x, z) > 75 || vrLC(x, z) !== 4) continue;
            const sl = unSlope(x, z); if (r1 > 0.25 + 0.5 * sstep(0.35, 0.9, sl) || sl > 1.25) continue;
            const nn = vrNear(x, z); if ((nn.i >= 0 && nn.dd < 1.5) || excluded(x, z)) continue;
            const y0 = unGround(x, z), k = 0.78 + r3 * 0.32, sc = UNK ? 0.45 + 1.7 * r3 * r3 * r3 : 0.9 + r2 * 1.6; pk.add(x, y0 - 0.06, z, r2 * TAU, sc, sc * (0.7 + r3 * 0.5), [k * 1.02, k * 0.95, k * 0.9]);
            if (++nT >= maxT2) break talus; } } }
      if (UNK) { const RK = rng(5725);   // Killar: slabs broken off the cut, strewn at its foot in patches, small ones mostly
        for (let s = 14; s < T.len - 14; s += 0.8 / dens) for (const side of [-1, 1]) { const i = T.idx(s), a = RK(), b = RK(), r = RK(), q = RK(); if (dropAt(i, side) || galAt[i] || onBr[i]) continue;
          const [x, z] = onSide(s, side, 0.5 + a * a * 6), sl = unSlope(x, z); if (b > 0.1 + 0.8 * P.n5(x * 5.1 + 3, z * 5.1) * sstep(0.1, 0.6, sl) || sl > 1.3 || vrNear(x, z).dd < 0.35 || excluded(x, z) || vrWater(x, z).e > -3) continue;
          const sc = 0.26 + 0.9 * r * r * r, k = 0.86 + q * 0.26; pk.add(x, unGround(x, z) - 0.03, z, q * 40, sc, sc * (0.7 + b * 0.6), [k, k * 0.97, k * 0.93]); nS++; } }
      if (UNK && LOD.tier > 0) { const RD = rng(7549);   // (small slabs broken off round the blocks and washed against the trunks by the road)
        for (const [x, z, r, k] of klS.slice()) { if (k === 2 || (k === 3 && r < 0.45) || vrDist(x, z) > 22) continue;
          for (let q = k === 3 ? 4 : 2; q > 0; q--) { const a = RD() * TAU, l = (k === 3 ? r * 0.95 : 0.5) + RD() * RD() * 1.6, sc = 0.24 + 0.42 * RD() * RD(), rt = RD() * TAU, c = 0.84 + RD() * 0.28, X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l; if (vrDist(X, Z) < w + 1.2 || onBr[Math.max(0, vrNear(X, Z).i)] || unSlope(X, Z) > 1.1) continue; pk.add(X, unGround(X, Z) - 0.02, Z, rt, sc, sc * 0.9, [c, c * 0.97, c * 0.93]); nS++; } } }
      pk.addTo(root, false);
      for (let s = sStart + 40; s < sFin - 40; s += 9) for (const side of [-1, 1]) {   // a few rocks fallen from the cut onto the mountain side's shoulder (beyond the edge line, clear of the lane)
        const i = T.idx(s); if (dropAt(i, side) || galAt[i] || onBr[i] || RV() > 0.08) continue;
        const bar = side > 0 ? T.br[i] : T.bl[i]; if (bar < w + 1.6) continue;
        const [x, z] = onSide(s, side, UNK ? 0.7 + RV() * 0.9 : -(0.4 + RV() * (bar - w - 1.2))), r0 = 0.18 + RV() * 0.28; if (excluded(x, z)) continue;   // (Killar: past the road's edge, at the foot of the cut: the whole width of the gravel is driven on)
        rk(scen.get(x, z), x, (UNK ? unGround(x, z) : T.hy[i]) + r0 * 0.2, z, r0 * 1.2, r0 * 0.8, r0, RV() * TAU, vary(rockC[Math.floor(RV() * rockC.length)], RV, 0.1), RV, 0.35); }
    }

    /* ---- wildlife: bands of bighorn sheep on the rocky slopes above and below the road, mountain goats on the cliffs, mule deer at the forest's edge, elk
       grazing on the big meadow (merged into the scenery; placed on spots the cameras look at: 10-45 m from the road) ---- */
    let nBeast = 0;
    {
      const RA = rng(5651);
      const find = (sa, sb, sl0, sl1, lc) => { let best = null;
        for (let s = sa; s <= sb; s += 6) for (const side of [-1, 1]) for (const e of [12, 18, 26, 36]) { const [x, z, i] = onSide(sStart + s, side, e), n = vrNear(x, z); if (n.i >= 0 && n.dd < 7) continue;
          if (excluded(x, z) || vrWater(x, z).e > -3 || (UNC && unCreekAt(x, z).d < unCreekAt(x, z).hw + 3)) continue;
          const sl = unSlope(x, z), c = vrLC(x, z); if (sl < sl0 || sl > sl1 || (lc != null && c !== lc)) continue;
          const sc = -Math.abs(sl - (sl0 + sl1) / 2) - e * 0.01 + RA() * 0.15; if (!best || sc > best.sc) best = { x, z, i, sc }; }
        return best; };
      const band = (sa, sb, kind, n, sl0, sl1, lc) => { const b = find(sa, sb, sl0, sl1, lc); if (!b) return;
        for (let k = 0, tries = 0; k < n && tries < 60; tries++) { const x = b.x + (RA() - 0.5) * 12, z = b.z + (RA() - 0.5) * 12, nn = vrNear(x, z); if ((nn.i >= 0 && nn.dd < 5) || excluded(x, z)) continue;
          const sl = unSlope(x, z); if (sl > sl1 + 0.15) continue;
          const gx = unGround(x + 1, z) - unGround(x - 1, z), gz = unGround(x, z + 1) - unGround(x, z - 1), h = (Math.hypot(gx, gz) > 0.1 ? Math.atan2(gx, -gz) + (RA() < 0.5 ? PI : 0) : RA() * TAU) + (RA() - 0.5) * 0.9;   // (across the slope)
          const male = k === 0, sc = (kind === 3 ? 1.05 : 1.15) * (male ? 1.08 : k > n - 2 && RA() < 0.4 ? 0.65 : 0.92 + RA() * 0.12);
          unBeast(scen.get(x, z), x, unGround(x, z) - 0.04, z, h, kind, sc, RA, male, RA() < 0.55); nBeast++; }
        exclPush(b.x, b.z, 9); out.marks['beast' + kind + '@' + sa] = [b.x, b.z]; };
      if (UNK) {   // Killar: bands of blue sheep (the bharal, built as the bighorn) on the rocky slopes, the villagers' goats
        band(600, 950, 0, 5, 0.45, 1.0, null); band(2300, 2650, 0, 4, 0.45, 1.0, null); band(3653, 3953, 0, 5, 0.45, 1.0, null);
        band(1300, 1600, 1, 6, 0.3, 1.2, null); band(3053, 3353, 1, 5, 0.3, 1.2, null);
      } else {
      band(1350, 1700, 0, 5, 0.45, 1.0, null);   // bighorn sheep
      band(3150, 3500, 0, 6, 0.45, 1.0, null);
      band(4050, 4400, 0, 4, 0.45, 1.0, null);
      band(2250, 2550, 1, 3, 0.8, 1.35, 4);    // mountain goats on the rock
      band(3800, 4000, 1, 2, 0.8, 1.35, 4);
      band(450, 900, 2, 3, 0.05, 0.45, null);  // mule deer
      band(2700, 3000, 2, 2, 0.05, 0.45, null);
      band(1500, 2100, 3, 6, 0.0, 0.35, 0);    // elk on the meadow
      }
    }

    /* ---- Killar: the shade at the foot of what stands on the ground (klS), baked: no light and no shadow pass of its own. The ground's own colours darker under
       the crowns (its 5 m cells: free), and by the road a soft dark patch under every tree (brown: its needles and leaves), bush and block, so they sit in the slope (not on NIZKA: the see-through patches
       cost 7-10 % of the frame there, only the ground's own colours) ---- */
    if (UNK) {
      const G = P.G, F = new Float32Array(G.nx * G.nz).fill(1), K = [0.3, 0.3, 0.16, 0.12];
      if (!klWin) {
        for (const [x, z, r, k] of klS) { if (k === 3 && r < 1.2) continue; const R = r + (k < 2 ? 3.2 : 2.6), i0 = Math.ceil((x - R - G.x0) / VRC), i1 = Math.floor((x + R - G.x0) / VRC), j0 = Math.ceil((z - R - G.z0) / VRC), j1 = Math.floor((z + R - G.z0) / VRC);
          for (let j = Math.max(0, j0); j <= Math.min(G.nz - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(G.nx - 1, i1); i++) { const d = Math.hypot(G.x0 + i * VRC - x, G.z0 + j * VRC - z); if (d < R) F[j * G.nx + i] *= 1 - K[k] * sstep(R, r * 0.4, d); } }
        const f = (x, z) => { const u = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), v = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * G.nx + i; return Math.max(0.58, lerp(lerp(F[o], F[o + 1], a), lerp(F[o + G.nx], F[o + G.nx + 1], a), b)); };
        for (const m of out.ground.children.concat(klG)) { const p = m.geometry.attributes.position.array, c = m.geometry.attributes.color.array; for (let k = 0; k < p.length; k += 3) { const q = f(p[k], p[k + 2]); c[k] *= q; c[k + 1] *= q; c[k + 2] *= q; } }
      }
      const B = new Map(), n = 7, S = [[0.095, 0.07, 0.045, 0.46], [0.09, 0.075, 0.04, 0.36], [0.05, 0.055, 0.035, 0.5], [0.05, 0.045, 0.04, 0.55]];
      if (LOD.tier > 0 && !klWin) for (const [x, z, r, k] of klS) { if (vrDist(x, z) > 34 || (k === 3 && r < 0.3)) continue; const R = k < 2 ? Math.min(3.4, r * 0.85 + 0.3) : r * 1.3 + 0.25, nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < R * 0.35) continue;
        const key = Math.floor(x / 160) + ',' + Math.floor(z / 160); let b = B.get(key); if (!b) B.set(key, b = { P: [], C: [], I: [] }); const v = b.P.length / 3, [cr, cg, cb, a] = S[k], h = rpHash(Math.round(x * 7) & 1023, Math.round(z * 7) & 1023) * TAU;
        b.P.push(x, unGround(x, z) + 0.06, z); b.C.push(cr, cg, cb, a);
        for (let q = 0; q < n; q++) { const w0 = h + q / n * TAU, l = R * (q % 2 ? 1.12 : 0.92), px = x + Math.cos(w0) * l, pz = z + Math.sin(w0) * l; b.P.push(px, unGround(px, pz) + 0.05, pz); b.C.push(cr, cg, cb, 0); b.I.push(v, v + 1 + (q + 1) % n, v + 1 + q); } }
      const sm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); klAirM.push(sm);
      for (const b of B.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 4)); g.setIndex(b.I); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, sm); m.name = 'klSence'; m.matrixAutoUpdate = false; root.add(m); }
    }

    /* ---- finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    cellMerge(scen.map, (g) => g.P.length / 3, gbCat, MT.scen, 2); scen.addTo(sceneryGroup, matV, true, true); if (rkG) { cellMerge(rkG.map, (g) => g.P.length / 3, gbCat, MT.scen, 2); rkG.addTo(sceneryGroup, rkMat, true, true); }
    {   // ravens soaring over the gorge (one instanced mesh; Los Caracoles' condors' flight: caCondors poses them, here through stand-ins that write the instances)
      const im = new THREE.InstancedMesh(unRavenGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 4), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(1.15, 1.15, 1.15), i0 = T.idx(sStart);
      im.castShadow = true; im.frustumCulled = false; im.matrixAutoUpdate = false; root.add(im);
      const L = [[24, 0.22, 24, 20, -14, 0], [31, -0.17, 30, -24, 18, 2.1], [19, 0.27, 20, 6, 30, 4.2], [36, 0.14, 34, 30, 34, 1.0]].map(([r, sp, hh, ox, oz, ph], k) => { const pv = new THREE.Vector3();
        return { r, sp, h: hh, ox, oz, ph, bank: 0.42, m: { position: { set: (x, y, z) => pv.set(x, y, z) }, rotation: { set: (a, b, c, o) => { e.set(a, b, c, o); q.setFromEuler(e); m4.compose(pv, q, sv); im.setMatrixAt(k, m4); im.instanceMatrix.needsUpdate = true; } } } }; });
      out.dyn.condors = { L, x0: T.px[i0], z0: T.pz[i0], y0: T.hy[i0], ax: T.px[i0], az: T.pz[i0], ay: T.hy[i0], t: null };
      caCondors(out.dyn.condors, 0, null); }
    if (UNK && T.fence) {   // Killar: the wooden fence on the left (Track.fence, the user's decision of 9. 11. 2026 between ~18.10 and ~18.20): a post every P m on the verge's
      // edge (the barrier's line, bl), two rails on the road's side of them. In chunks of 40 panels (culled out of view), each panel its own run of
      // vertices: a panel the race broke (Race.fence.brk) is folded away and its two rails fly off, over the edge and down (by the race's time:
      // the replay shows each standing until it broke; World.dyn.fence, from Render.frame)
      const Fn = T.fence, CH = 40, VP = 52, IP = 78, W0 = new THREE.Color(0x6e5034), W1 = new THREE.Color(0xa0805a), cc = new THREE.Color();
      const at = (s, o) => {   // the point on the fence's line (bl + o out from the centre, on the left) at track s, the way out, the road's height
        const f = clamp(s / T.ds, 0, N - 1.001), i = Math.floor(f), u = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * u, nx = L(T.nx), nz = L(T.nz), b = L(T.bl) + o;
        return { x: L(T.px) - nx * b, z: L(T.pz) - nz * b, y: L(T.hy), ox: -nx, oz: -nz, i }; };
      const chunks = [], shown = new Uint8Array(Fn.n).fill(1), pl = [];
      { const hard = out.barKind, fk = new Int32Array(N).fill(-1); for (let k = 0; k < Fn.n; k++) if (Fn.on[k]) for (let i = Math.max(0, Math.ceil((Fn.s0 + k * Fn.P) / T.ds)); i < N && i * T.ds <= Fn.s0 + (k + 1) * Fn.P; i++) fk[i] = k;
        out.barKind = (i, side) => { const k = side < 0 ? fk[i] : -1; return k >= 0 && shown[k] ? 4 : hard(i, side); }; }   // (4 the timber fence on the left: the panel at sample i, while it stands)
      let P = null, Nr = null, Co = null, I = null, v = 0, ii = 0;
      const quad = (a, b, c, d, wx, wy, wz, col) => {   // a face, its normal turned to (wx, wy, wz)
        let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], tx = d[0] - a[0], ty = d[1] - a[1], tz = d[2] - a[2];
        let nx = uy * tz - uz * ty, ny = uz * tx - ux * tz, nz = ux * ty - uy * tx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        const fl = nx * wx + ny * wy + nz * wz < 0; if (fl) { nx = -nx; ny = -ny; nz = -nz; }
        for (const p of fl ? [a, d, c, b] : [a, b, c, d]) { P[v * 3] = p[0]; P[v * 3 + 1] = p[1]; P[v * 3 + 2] = p[2]; Nr[v * 3] = nx; Nr[v * 3 + 1] = ny; Nr[v * 3 + 2] = nz; Co[v * 3] = col.r; Co[v * 3 + 1] = col.g; Co[v * 3 + 2] = col.b; v++; }
        I[ii++] = v - 4; I[ii++] = v - 3; I[ii++] = v - 2; I[ii++] = v - 4; I[ii++] = v - 2; I[ii++] = v - 1; void ux; };
      const beam = (A, B, y0, y1, t0, t1, col, post) => {   // from A to B (on the line), t0..t1 out from it, y0..y1 over the road; a post: its ends and top too
        const p = (Q, t, y) => [Q.x + Q.ox * t, Q.y + y, Q.z + Q.oz * t], dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz) || 1, ax = dx / l, az = dz / l;
        const a00 = p(A, t0, y0), a01 = p(A, t0, y1), a10 = p(A, t1, y0), a11 = p(A, t1, y1), b00 = p(B, t0, y0), b01 = p(B, t0, y1), b10 = p(B, t1, y0), b11 = p(B, t1, y1);
        quad(a00, b00, b01, a01, -A.ox, 0, -A.oz, col); quad(a10, b10, b11, a11, A.ox, 0, A.oz, col); quad(a01, b01, b11, a11, 0, 1, 0, col);
        if (post) { quad(a00, a10, a11, a01, -ax, 0, -az, col); quad(b00, b10, b11, b01, ax, 0, az, col); } else quad(a00, b00, b10, a10, 0, -1, 0, col); };
      for (let k0 = 0; k0 < Fn.n; k0 += CH) {
        const k1 = Math.min(Fn.n, k0 + CH), nv = (k1 - k0) * VP; P = new Float32Array(nv * 3); Nr = new Float32Array(nv * 3); Co = new Float32Array(nv * 3); I = new Uint16Array((k1 - k0) * IP); v = 0; ii = 0;
        for (let k = k0; k < k1; k++) {
          const sa = Fn.s0 + k * Fn.P, A = at(sa, 0), B = at(sa + Fn.P, 0), h = API.VR.n6(A.x * 0.7, A.z * 0.7), v0 = v;
          if (Fn.on[k]) {
            cc.copy(W0).multiplyScalar(0.85 + 0.3 * h); beam(at(sa - 0.06, 0.02), at(sa + 0.06, 0.02), -1.2, 1.0, 0, 0.12, cc, true);   // the post, 12 cm square, from the cliff's lip to 1 m over the road
            cc.copy(W1).multiplyScalar(0.8 + 0.35 * h); beam(A, B, 0.38, 0.5, -0.04, 0, cc, false); beam(A, B, 0.78, 0.9, -0.04, 0, cc, false);   // the two rails
            const M = at(sa + Fn.P / 2, 0); pl[k] = { x: M.x, y: M.y, z: M.z, ox: M.ox, oz: M.oz, hd: Math.atan2(B.z - A.z, B.x - A.x), drop: !!(T.dropAt && T.dropAt[0][M.i]) };
          }
          while (v < v0 + VP) { P[v * 3] = A.x; P[v * 3 + 1] = A.y; P[v * 3 + 2] = A.z; v++; }   // (a gap, the rest of the run: one point)
          while (ii < (k - k0 + 1) * IP) I[ii++] = v - 1;
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nr, 3)); g.setAttribute('color', new THREE.BufferAttribute(Co, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
        g.computeBoundingSphere(); const m = new THREE.Mesh(g, matV); m.matrixAutoUpdate = false; m.receiveShadow = true; root.add(m);
        chunks.push({ g, k0, k1, orig: P.slice() });
      }
      // the rails of the panels broken last (at most 4 panels, two rails each): out over the edge and down, turning (gone below after 3 s); on
      // flat ground they land and lie
      const pk = new THREE.InstancedMesh(new THREE.BoxBufferGeometry(Fn.P, 0.12, 0.04), new THREE.MeshLambertMaterial({ color: 0xa0805a }), 8), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), eu = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3(1, 1, 1), z4 = new THREE.Matrix4().makeScale(0, 0, 0);
      pk.frustumCulled = false; pk.matrixAutoUpdate = false; for (let j = 0; j < 8; j++) pk.setMatrixAt(j, z4); root.add(pk);
      const rec = []; let hid = 0, flying = false;
      out.dyn.fence = (race, rp) => {   // every frame (Render.frame): the race's broken panels as they are at its time (a replay: at the replay's)
        const FS = race && race.fence && race.fence.brk.length === Fn.n ? race.fence : null, now = rp ? rp.t : race ? race.time : 0;
        if (!(FS && FS.n) && !hid && !flying) return;
        rec.length = 0;
        for (const C2 of chunks) {
          let dirty = false;
          for (let k = C2.k0; k < C2.k1; k++) {
            const tb = FS ? FS.brk[k] : 0, br = tb > 0 && tb <= now + 1e-6 ? 1 : 0;
            if (br && now - tb < 20) rec.push(k);
            if (!Fn.on[k] || br === 1 - shown[k]) continue;
            shown[k] = 1 - br; hid += br ? 1 : -1; dirty = true;
            const a = C2.g.attributes.position.array, o = (k - C2.k0) * VP * 3;
            if (br) { const x = a[o], y = a[o + 1], z = a[o + 2]; for (let q = 3; q < VP * 3; q += 3) { a[o + q] = x; a[o + q + 1] = y; a[o + q + 2] = z; } }
            else a.set(C2.orig.subarray(o, o + VP * 3), o);
          }
          if (dirty) C2.g.attributes.position.needsUpdate = true;
        }
        rec.sort((x, y) => FS.brk[y] - FS.brk[x]); flying = rec.length > 0;
        for (let j = 0; j < 8; j++) {
          const k = rec[j >> 1], p = k != null ? pl[k] : null; if (!p) { pk.setMatrixAt(j, z4); continue; }
          const t = now - FS.brk[k], r1 = API.VR.n6(k * 3.1, j * 7.7), r2 = API.VR.n6(j * 5.3, k * 1.9), y0 = p.y + (j & 1 ? 0.84 : 0.44), vo = 3 + 3 * r1, va = 4 + 4 * r2, vy = 1.5 + 2 * r1;
          if (p.drop && t > 3) { pk.setMatrixAt(j, z4); continue; }
          const land = p.y - 0.25, tl = p.drop ? t : Math.min(t, (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, y0 - land))) / 9.8), lie = !p.drop && t >= tl;   // (tl: when it lands)
          pv.set(p.x + (p.ox * vo + Math.cos(p.hd) * va) * tl, lie ? land + 0.02 : y0 + vy * tl - 4.9 * tl * tl, p.z + (p.oz * vo + Math.sin(p.hd) * va) * tl);
          if (lie) eu.set(Math.PI / 2, -p.hd + (1.5 - 3 * r1) * 0.4, 0); else eu.set((2 + 3 * r2) * tl, -p.hd + (1.5 - 3 * r1) * tl, (j & 1 ? 1 : -1) * (1 + 2 * r1) * tl);
          qq.setFromEuler(eu); m4.compose(pv, qq, sv); pk.setMatrixAt(j, m4);
        }
        pk.instanceMatrix.needsUpdate = true;
      };
    }
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: unAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: unAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    if (UNK && World.killarObcestje) World.killarObcestje.extra({ root, T, ground: unGround, blds, pads: P.pads }, tex);   // (their meshes)
    crowdFinish(CR, root, out);
    let dropM = 0; if (T.dropAt) for (let i = 0; i < N; i++) dropM += (T.dropAt[0][i] | T.dropAt[1][i]) * T.ds;
    const onDeck = (x, z) => { const n = vrNear(x, z), i = n.i; if (i < 0 || !(onBr[Math.max(0, i - 1)] || onBr[Math.min(N - 1, i + 1)])) return false;   // (the bridge's bare concrete deck and 2 m past its edges: no grit, stones or grass on it)
      const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(lat) < (lat > 0 ? T.br[i] : T.bl[i]) + 2; };
    const tlaM = UNK ? Object.assign(unSharp(pkGroundMat(), true), { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, userData: { tla: true } }) : null; if (UNK) klWet.push(tlaM);
    const tla = UNK && API.chaseBt && API.chaseBt.fadeSoil ? API.chaseBt.fadeSoil(root, { mix: 0.9, tone: unGCol,   // (the patches by the road: a soft edge, a colour near the ground's and its grain; the user's decision of 23. 12. 2026)
      mat: tlaM }) : null;
    const rob = (i, lat) => { const P = vp[lat > 0 ? 1 : 0][i], o = Math.abs(lat); if (o <= w) return 0; let a = w, b = 0;   // (the verge as drawn, m over the road at i, lat from its middle; null past it: the ground itself)
      for (const [c, d] of P) { if (o <= c) return lerp(b, d, (o - a) / Math.max(0.01, c - a)); a = c; b = d; } return null; };
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root: new THREE.Group(), out: { matV: out.matV } }, 'killar', { gH: unGround, slope: unSlope, bad: onDeck, tla, rob });   // (the roadside ground for the chase camera: js/world-chase-bt13.js)
    if (tla) tla.done();
    out.stats = { trees: nTrees, nets: nNet, snowFences: nFence, snags: nSnag, shrubs: nShrub, logs: nLog, tufts: nTufts, flowers: nFlowers, animals: nBeast, turnouts: pulls.length, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, mines: nMine, posts: nPost, creeks: nCreek, galleries: GAL.length, drops: Math.round(dropM), sideRoads: out.stubStats.n };   // (read by the tests)
    if (FL && FL.length) { for (const c of FL) out.ownTex.push(c.full, c.lo);   // (both shapes freed with the scenery: Render finds only the one hung at the switch)
      const prev = out.dyn.afterCam; out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); farLoRun(FL, cam, UNK ? AIR : null); }; }
    const AIR = UNK ? { value: new THREE.Vector3(0.17, 150, 192) } : null;   // (per km; the plants melt away between these two distances)
    if (UNK) AIR.low = { value: AIR.value.clone() };   // (the tufts: in the rain sooner, 70 to 105 m, where they are a few pixels)
    if (UNK) { const own = new Set([aMat, lMat, sMat, gMat, rMat, tMat, rkMat, ...klAirM]); root.traverse(o => { for (const m of [].concat(o.material || [])) { const k = m && m.fog && m.customProgramCacheKey ? m.customProgramCacheKey() : ''; const pl = /^(ouCut|tuftWindCut)$/.test(k); if (pl || own.has(m) || /^(pkGround2-killar|klCreek)/.test(k)) klAir(m, /^tuft/.test(k) ? AIR.low : AIR, pl); } }); }
    if (UNK) out.ownTex.push(klGround(), klCliff(), klPat(), klTurf(), klBlades());   // (kept between the builds, but in the uniforms, where Render does not look: off the GPU with the scenery, up again at the next build)
    if (UNK) { KL_V.set(out.dyn, (V) => V && V.mesh && V.P0 && V.rim ? klValley(V, T.def, AIR, out.ownTex, out.dyn) : V); Object.defineProperty(out.dyn, 'irFar', KL_FAR); }   // (js/world-dolina-bt.js hands the view over the edge over after this build: klValley draws it)
    return out;
  }

  World.keep('VR', 'killar');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.killar = (scene, tex, opts) => buildUncompahgre(scene, tex, opts);   // Killar: the cliff road builder, the Himalaya's own look (UNK)
})();
