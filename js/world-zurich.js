/* =========================================================================
   WORLD — Zürich (theme 'zurich'): a city race from the lake of Zürich up the hill and through the town over the Limmat (docs/proge/zurich.md). Its own builder (World.ext.zurich) in a
   file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover, as Livorno) and the
   scenery data of js/data/zurich.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the town's tall houses in their OSM
   footprints (pastel plaster, window rows, steep brown roofs) from the lake up the hill, the church with the slim spire, a small church, the
   opera house, the art museum and the theatre, the stone quay of the lake, the lime trees, the lamps, the tram's metre-gauge grooved rails and
   overhead line where OSM's trams run (one or two tracks), the road's own markings by OSM's lanes (Swiss: white lane lines, yellow cycle and
   bus lanes, yellow zebra crossings at OSM's crossings), its flush granite kerbs (none across the mouths of side streets), the concrete blocks and catch fences of a street race, boats along the quay; the side streets out to 150 m as in OSM (their course,
   width, surface, kerbs, centre lines, tram rails), on to the race's asphalt under the barriers. Farther out only the terrain, the lake to the horizon and
   the far hills. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable, hjCutMat,
    ico, inPoly, lerp, nrDem, nrDist, nrGH, nrGround, nrLC, nrLCf, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T, LOD;   // (World's, for the build under way)
  API.sync.push(() => { ({ T, LOD } = API); });
  const LAKE = 0;   // the lake's and the Limmat's level: the track's heights are metres above the lake (405.9 m)

  // ---- the leaves' texture (256 x 256, tiles, a tile ~3.3 m of a crown; the trees' material below): some 1500 leaves over one another, each with its
  // own light (r, a lighter midrib, darker at its edge) and number (g), the dark of the crown's inside in the gaps; painted once ----
  let LEAF = null;
  function zhLeafTex() {
    if (LEAF) return LEAF;
    const N = 256, d = new Uint8Array(N * N * 4), R = rng(1221);
    for (let i = 0; i < N * N; i++) { d[i * 4] = 70; d[i * 4 + 1] = 235; d[i * 4 + 3] = 255; }
    for (let q = 0; q < 1500; q++) {
      const cx = R() * N, cz = R() * N, a = R() * TAU, ca = Math.cos(a), sa = Math.sin(a), l = 7 + R() * 4.5, w = l * (0.44 + R() * 0.16), b = 0.4 + 0.42 * (q / 1500) + R() * 0.22, id = Math.floor(R() * 256);
      for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) {
        const u = (i * ca + j * sa) / l, v = (j * ca - i * sa) / w, e = Math.abs(v) / Math.max(0.01, 1 - u * u); if (Math.abs(u) >= 1 || e > 1) continue;
        const k = (((Math.floor(cz) + j + N) % N) * N + (Math.floor(cx) + i + N) % N) * 4;
        d[k] = Math.min(255, 255 * b * (1.08 - 0.3 * e * e + (e < 0.14 ? 0.1 : 0))); d[k + 1] = id;
      }
    }
    LEAF = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); LEAF.wrapS = LEAF.wrapT = THREE.RepeatWrapping; LEAF.magFilter = THREE.LinearFilter; LEAF.minFilter = THREE.LinearMipmapLinearFilter; LEAF.generateMipmaps = true; LEAF.needsUpdate = true;
    return LEAF;
  }

  // ---- the trees (unit height 1, instanced; OSM's leaf_type, genus / species: tools/zurich/side.py's kinds): 0 a broadleaved tree (a lime's,
  // a maple's crown: a main mass and three lobes on a clear trunk), 1 a plane (wider and flatter, lighter leaves, a pale mottled trunk),
  // 2 a conifer (five stacked skirts of boughs), 3 a maple (genus Acer: a round, full, darker crown, set low), 4 a horse chestnut (Aesculus: a tall broad
  // dome of dark leaves nearly down to the ground on a short thick trunk), 5 a broadleaved tree of any kind seen from more than 60 m off (its
  // main mass and two lobes, fewer faces: `plant` tints it with its own kind's leaves) ----
  function zhTreeGeo(kind) {
    const g = new GB(), R = rng(1218 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const lobes = (c, y, r, sy, n, o, lr, ly, lsy) => { ico(g, 0, y, 0, r, sy, c, R, 0.16);
      for (let q = 0; q < n; q++) { const a = (q + R() * 0.4) / n * TAU, k = 0.9 + R() * 0.2; ico(g, Math.cos(a) * o * k, ly + (R() - 0.5) * 0.06, Math.sin(a) * o * k, lr * k, lsy, [c[0] * (0.92 + R() * 0.12), c[1] * (0.92 + R() * 0.12), c[2] * 0.95], R, 0.16); } };
    if (kind === 0) { cyl(g, 0, -0.02, 0, 0.032, 0.62, 4, [0.36, 0.31, 0.26], null, 0.022); lobes([0.29, 0.41, 0.19], 0.7, 0.3, 0.95, 3, 0.19, 0.23, 0.6, 0.9); }
    else if (kind === 1) { cyl(g, 0, -0.02, 0, 0.036, 0.6, 4, [0.56, 0.53, 0.44], null, 0.026); lobes([0.31, 0.43, 0.2], 0.66, 0.33, 0.72, 3, 0.25, 0.24, 0.58, 0.72); }
    else if (kind === 3) { cyl(g, 0, -0.02, 0, 0.03, 0.55, 4, [0.34, 0.31, 0.27], null, 0.022); lobes([0.25, 0.39, 0.16], 0.62, 0.35, 1.02, 3, 0.12, 0.27, 0.5, 0.9); }
    else if (kind === 4) { cyl(g, 0, -0.02, 0, 0.042, 0.5, 4, [0.33, 0.28, 0.24], null, 0.032); lobes([0.21, 0.34, 0.14], 0.6, 0.36, 1.08, 4, 0.2, 0.25, 0.42, 1); }
    else if (kind === 5) { cyl(g, 0, 0, 0, 0.034, 0.5, 3, [0.4, 0.36, 0.29]); const c = [0.29, 0.41, 0.19]; ico(g, 0, 0.66, 0, 0.35, 0.95, c, R, 0.24);
      for (const [x, y, z, q, k] of [[0.2, 0.52, 0.08, 0.24, 0.94], [-0.17, 0.56, -0.13, 0.24, 1.05]]) {   // (an eight-faced lobe)
        const o = [x, y, z], V = [[q, 0, 0], [0, 0, q], [-q, 0, 0], [0, 0, -q], [0, q, 0], [0, -q, 0]], pt = (v) => [x + v[0], y + v[1], z + v[2]], nn = (v) => [v[0] / q, v[1] / q, v[2] / q], sc = (v) => { const m = k * (0.97 + 0.15 * v[1] / q); return [c[0] * m, c[1] * m, c[2] * m]; };
        for (let i = 0; i < 4; i++) for (const e of [V[4], V[5]]) { const a = V[i], b = V[(i + 1) % 4]; g.triON(pt(a), pt(b), pt(e), nn(a), nn(b), nn(e), o, sc(a), sc(b), sc(e)); } } }
    else { cyl(g, 0, -0.02, 0, 0.03, 0.2, 4, [0.33, 0.27, 0.22], null, 0.02); const c = [0.16, 0.29, 0.17];
      // (five skirts of boughs, each a smooth cone of eight sides turned against the one below, darker under and lighter at the tips: a spruce's stepped outline, no prism)
      for (const [y, r, h, q] of [[0.12, 0.31, 0.3, 0], [0.27, 0.27, 0.28, 1], [0.42, 0.22, 0.26, 0], [0.57, 0.165, 0.25, 1], [0.72, 0.105, 0.3, 0]]) { const k = 0.78 + y * 0.42; cone(g, 0, y, 0, r, h, 8, [c[0] * k, c[1] * k, c[2] * k], [c[0] * k * 1.3, c[1] * k * 1.25, c[2] * k * 1.2], q * TAU / 16); } }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // ---- the ground under the vertex colours, every surface in one picture, so that a pixel of it needs one look-up (512 px = 14 m, tileable): in R
  // stone slabs (courses of ~0.54 m, 0.45-1.1 m long, each its own shade), in G small setts laid in fans 1.4 m wide, in B a mown lawn, in A the
  // grain of asphalt and gravel. Which of them a place shows, its vertex colour says (blue by red, green: zhSurf's pave) ----
  function zhPaveTex() {
    const S = 512, d = new Uint8Array(S * S * 4), r = rng(1219), n1 = valueNoise2(1220, 40), n2 = valueNoise2(1242, 14), CR = 26, F = 10, FC = 13, W = S / F;
    const wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    const slab = new Float32Array(S * S);
    for (let k = 0; k < CR; k++) { const y0 = Math.round(k * S / CR), y1 = Math.round((k + 1) * S / CR), x0 = Math.floor(r() * 24); let x = 0;
      while (x < S) { let w = 16 + Math.floor(r() * 25); if (S - x - w < 16) w = S - x; const t = 0.88 + r() * 0.12;
        for (let j = y0; j < y1; j++) for (let i = x; i < x + w; i++) slab[j * S + (i + x0) % S] = i === x || j === y0 ? 0.66 : t; x += w; } }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, a = wr(n1, i, j), b = wr(n2, i, j), f = Math.floor(i / W), u = (i + 0.5) / W - f, y = (j + 14 * Math.cos((u - 0.5) * Math.PI)) / 4, ro = Math.floor(y), p = u * FC + (ro % 2) * 0.5, co = Math.floor(p);
      d[o] = 255 * clamp(slab[j * S + i] + (a - 0.5) * 0.06 + (r() - 0.5) * 0.05, 0, 1);
      d[o + 1] = 255 * clamp((y - ro < 0.24 || p - co < 0.24 ? 0.42 : 0.62 + crH(ro % (S / 4), f * 16 + co, 7) * 0.3) + (r() - 0.5) * 0.06, 0, 1);
      d[o + 2] = 255 * clamp(0.72 + a * 0.16 + b * 0.16 + (r() - 0.5) * 0.16, 0, 1);
      d[o + 3] = 255 * clamp(0.5 + (r() - 0.5) * 0.34 + (r() < 0.02 ? 0.3 : 0) + (b - 0.5) * 0.12, 0, 1); }
    for (let q = 0; q < 5200; q++) { const i = Math.floor(r() * S), j = Math.floor(r() * S), e = q % 9 < 5 ? -38 : 30, l = 1 + Math.floor(r() * 3), g = r() - 0.5; for (let k = 0; k <= l; k++) { const o = (((j - k + S) % S) * S + (i + Math.round(g * k) + S) % S) * 4 + 2; d[o] = clamp(d[o] + e, 0, 255); } }   // (the grass's blades)
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  // ---- the facades (one window bay by one storey a tile, drawn in 64 units (y down), tileable; near white, tinted by the walls' vertex colours; the
  // glass bluish: Render's litWindows and zhFacade below know it by that, out.winMaps): alt the old town's plaster with sandstone window surrounds and
  // white casements (no shutters), sht the hill's houses with shutters, hist the 19th century's blocks (ashlar lines, tall windows under a cornice,
  // sills on brackets), com the shops' and offices' stone piers between wide windows; gnd the ground floors, GR rows (clamped: one storey): 0 a shop
  // front (a stone fascia and piers, a wide window), 1 an arcade's arch (the shop's window inside it in the shade), 2 rusticated stone with an arched
  // window, 3 a house's ground floor (a stone plinth, a smaller window); 4 the main station's upper wall: a great half-round window (plain glass:
  // no source shows its bars) under an ashlar arch with a keystone and a cornice. ZO: the openings [left, top, right, bottom, the arch's radius] in
  // those units and their depth in metres ----
  const GR = 8, gRow = (k) => [1 - (k + 1) / GR + 0.002, 1 - k / GR - 0.002];   // (gnd's rows; a row's v)
  const ZO = { alt: [[22, 14, 42, 48, 0, 0.26]], sht: [[23, 14, 41, 47, 0, 0.24]], hist: [[22, 14, 42, 52, 0, 0.32]], com: [[7, 9, 57, 48, 0, 0.26]],
    gnd: [[5, 14, 59, 57, 0, 0.32], [9, 8, 55, 62, 23, 1.3], [19, 9, 45, 54, 13, 0.4], [23, 15, 41, 41, 0, 0.3], [8.5, 20.5, 55.5, 44, 23.5, 0.6], [21, 21, 43, 63.4, 0, 0.42], [18, 14, 46, 63.4, 14, 0.55], [5, 14, 59, 61, 0, 0.36]] };
  function zhFacadeTex(C) {   // (C: px a tile)
    const mk = (rows, draw, rep) => { const c = document.createElement('canvas'); c.width = C; c.height = C * rows; const x = c.getContext('2d'), r = rng(1230 + 64 * rows + 64); x.scale(C / 64, C / 64);
      const f = (col, a, b, ww, hh) => { x.fillStyle = col; x.fillRect(a, b, ww, hh); };
      draw(x, f, r); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 8; return t; };
    const GL = '#56708e';
    // plaster: a fine grain and broad, faint trowel marks
    const plas = (f, r, oy, k) => { for (let q = 0; q < 1500; q++) f(r() < 0.55 ? 'rgba(60,50,35,' + 0.05 * k + ')' : 'rgba(255,255,255,' + 0.09 * k + ')', r() * 64, oy + r() * 63.6, 0.25 + r() * 0.5, 0.25 + r() * 0.4);
      for (let q = 0; q < 70; q++) f('rgba(70,60,45,' + 0.018 * k + ')', r() * 60, oy + r() * 60, 2 + r() * 9, 0.7 + r() * 3); };
    // ashlar: courses of blocks, each a shade apart, a light upper edge and a dark joint
    const ashl = (f, r, oy, h, bw, j) => { for (let y = 0, k = 0; y < 63.9; y += h, k++) { for (let a = (k % 2) * bw / 2 - bw / 2; a < 64; a += bw) { const v = r(); f(v < 0.5 ? 'rgba(70,58,40,' + (0.09 * (0.5 - v)) + ')' : 'rgba(255,255,255,' + (0.3 * (v - 0.5)) + ')', Math.max(0, a), oy + y, bw, h);
        if (a > 0) { f('rgba(40,30,20,' + j + ')', a, oy + y, 0.4, h); f('rgba(255,255,255,0.3)', a + 0.4, oy + y, 0.3, h); } }
      f('rgba(40,30,20,' + j * 1.3 + ')', 0, oy + y, 64, 0.5); f('rgba(255,255,255,0.35)', 0, oy + y + 0.5, 64, 0.35); } };
    // a casement window: the glass, its frame, the middle post, a transom and glazing bars, the shade the frames throw on the glass
    const win = (x, f, a, b, w, h, o) => { f(GL, a, b, w, h); const F = o.f || '#f4f1ea', t = o.t || 1.3, bar = (p, q, ww, hh) => { f('rgba(20,30,48,0.4)', p + 0.35, q + 0.5, ww, hh); f(F, p, q, ww, hh); };
      if (o.tr) bar(a, b + h * o.tr, w, t); for (const m of o.m || [0.5]) bar(a + w * m - t * 0.6, b, t * 1.2, h); for (const m of o.g || []) bar(a, b + h * m, w, t * 0.45);
      f(F, a, b, w, t); f(F, a, b + h - t * 1.3, w, t * 1.3); f(F, a, b, t, h); f(F, a + w - t, b, t, h); f('rgba(0,0,0,0.12)', a, b + h - 0.4, w, 0.4); };
    // a stone surround with its edges, and the projecting sill with the shade and the rain's marks under it
    const surr = (f, a, b, w, h, t, c) => { f('rgba(50,40,25,0.3)', a - t + 0.5, b - t + 0.7, w + 2 * t, h + t); f(c, a - t, b - t, w + 2 * t, h + t); f('rgba(255,255,255,0.4)', a - t, b - t, w + 2 * t, 0.4); f('rgba(255,255,255,0.25)', a - t, b - t, 0.35, h + t); f('rgba(50,40,25,0.3)', a - 0.5, b - 0.5, w + 1, h + 0.5); };
    const sill = (x, f, a, b, w, c) => { const g = x.createLinearGradient(0, b + 2, 0, b + 12); g.addColorStop(0, 'rgba(60,50,35,0.17)'); g.addColorStop(1, 'rgba(60,50,35,0)'); x.fillStyle = g; x.fillRect(a + 1, b + 2, w - 2, 10);
      f('rgba(30,24,16,0.42)', a + 0.4, b + 2, w - 0.4, 1.3); f(c, a, b, w, 2.1); f('rgba(255,255,255,0.6)', a, b, w, 0.7); };
    const alt = mk(1, (x, f, r) => { f('#efebe3', 0, 0, 64, 64); plas(f, r, 0, 1);
      surr(f, 22, 14, 20, 34, 3, '#d8cfbd'); win(x, f, 22, 14, 20, 34, { tr: 0.3 }); sill(x, f, 17.5, 48, 29, '#dbd3c2'); }, true);
    const sht = mk(1, (x, f, r) => { f('#efebe3', 0, 0, 64, 64); plas(f, r, 0, 1);
      surr(f, 23, 14, 18, 33, 1.8, '#e2dbcd'); win(x, f, 23, 14, 18, 33, { g: [0.33, 0.66] });
      for (const a of [11.2, 42.8]) { f('rgba(30,24,16,0.34)', a + 0.8, 14.6, 10, 33.6); f('#a8a8a8', a, 13.6, 10, 33.6);   // (the open shutters, grey: zhFacade gives each house its colour)
        for (let y = 15; y < 46; y += 1.5) if (Math.abs(y - 30.4) > 1) { f('#6c6c6c', a + 1.2, y, 7.6, 0.6); f('#c6c6c6', a + 1.2, y + 0.6, 7.6, 0.35); } f('#8c8c8c', a + 9.6, 13.6, 0.4, 33.6); }
      sill(x, f, 21, 47, 22, '#dbd3c2'); }, true);
    const hist = mk(1, (x, f, r) => { f('#ece6da', 0, 0, 64, 64); plas(f, r, 0, 0.6); ashl(f, r, 0, 8, 32, 0.13);
      surr(f, 22, 14, 20, 38, 3.4, '#f1ecdf'); win(x, f, 22, 14, 20, 38, { tr: 0.28 });
      f('rgba(30,24,16,0.45)', 16, 8.6, 33, 2.2); f('#f3eee2', 15, 5.6, 34, 3.2); f('rgba(255,255,255,0.7)', 15, 5.6, 34, 0.8);              // the cornice over the window
      x.fillStyle = '#ede7da'; x.beginPath(); x.moveTo(16, 5.6); x.lineTo(32, 0.9); x.lineTo(48, 5.6); x.closePath(); x.fill(); x.strokeStyle = 'rgba(60,48,30,0.4)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(19.5, 5.2); x.lineTo(32, 1.9); x.lineTo(44.5, 5.2); x.stroke();   // its low pediment
      sill(x, f, 17, 52, 30, '#ebe5d8'); for (const a of [19, 42]) { f('#d9d1c0', a, 54, 3, 4); f('rgba(30,24,16,0.35)', a + 3, 54.4, 0.8, 4); } }, true);   // sill on brackets
    const com = mk(1, (x, f, r) => { f('#ebe7de', 0, 0, 64, 64); plas(f, r, 0, 0.7);
      for (const y of [0, 21.3, 42.6]) { f('rgba(40,30,20,0.16)', 0, y, 6, 0.4); f('rgba(40,30,20,0.16)', 58, y, 6, 0.4); }
      f('rgba(60,50,35,0.11)', 7, 51, 50, 11); for (const a of [23.6, 40.2]) f('rgba(40,30,20,0.2)', a, 51, 0.4, 11);   // the spandrel
      win(x, f, 7, 9, 50, 39, { f: '#6e7072', t: 0.9, m: [0.333, 0.667], tr: 0.24 });
      f('rgba(255,255,255,0.35)', 0, 0, 0.7, 64); f('rgba(40,30,20,0.25)', 6.2, 8.4, 0.8, 40); f('rgba(40,30,20,0.25)', 6.2, 8.2, 51, 0.8); sill(x, f, 5.6, 48, 52.8, '#dedace'); }, true);
    const gnd = mk(GR, (x, f, r) => { const at = (k, fn) => { x.save(); x.beginPath(); x.rect(0, k * 64, 64, 64); x.clip(); x.translate(0, k * 64); fn(); x.restore(); }, arch = (R, y, b, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(32 - R, b); x.lineTo(32 - R, y); x.arc(32, y, R, Math.PI, 0); x.lineTo(32 + R, b); x.closePath(); x.fill(); };
      at(0, () => { f('#ddd7ca', 0, 0, 64, 64); plas(f, r, 0, 0.8); f('rgba(30,24,16,0.4)', 0, 3, 64, 0.8);   // a shop front: the fascia, the piers, the wide window and its stone plinth
        f('#8f8f8f', 3.4, 5, 57.2, 7.6); f('#b9b9b9', 3.4, 5, 57.2, 0.8); f('rgba(0,0,0,0.4)', 3.4, 12.6, 57.2, 1.6);
        f('#6c6c6c', 3.4, 13.6, 57.2, 44); win(x, f, 5, 14, 54, 43, { f: '#77797c', t: 1, m: [0.36, 0.64], tr: 0.2 }); f('#a39e94', 0, 57, 64, 7); f('rgba(255,255,255,0.35)', 0, 57, 64, 0.6); });
      at(1, () => { f('#dfd8ca', 0, 0, 64, 64); plas(f, r, 0, 0.7); ashl(f, r, 0, 8, 64, 0.1); arch(26, 31, 64, '#efe8da'); arch(23.6, 31, 64, 'rgba(40,30,20,0.35)'); arch(23, 31, 64, '#6b665d');   // an arcade's arch, the shop's window inside
        f('#4a4742', 9, 8, 46, 26); win(x, f, 14, 26, 36, 32, { f: '#4d4a45', t: 1, m: [0.5] }); f('#efe8da', 29.6, 4.5, 4.8, 5.4); for (const a of [0, 55]) { f('#ece5d6', a, 29, 9, 2.4); f('rgba(30,24,16,0.35)', a, 31.4, 9, 0.8); f('#c4bdae', a, 58, 9, 6); } });
      at(2, () => { f('#e6e0d4', 0, 0, 64, 64); plas(f, r, 0, 0.8); for (let y = 0, k = 0; y < 58; y += 8, k++) { f('rgba(35,26,16,0.36)', 0, y, 64, 1.3); f('rgba(255,255,255,0.5)', 0, y + 1.3, 64, 0.7); for (const a of k % 2 ? [8, 56] : [0, 52]) f('rgba(35,26,16,0.25)', a, y, 1, 8); }   // rusticated stone, an arched window
        arch(17, 22, 55, '#f2ecdf'); arch(13.6, 22, 54.6, 'rgba(35,26,16,0.4)'); arch(13, 22, 54, GL); f('#f4f1ea', 31.2, 9, 1.6, 45); f('#f4f1ea', 19, 21.4, 26, 1.4); f('#f4f1ea', 19, 22, 1.2, 32); f('#f4f1ea', 43.8, 22, 1.2, 32); x.strokeStyle = '#f4f1ea'; x.lineWidth = 1.2; x.beginPath(); x.arc(32, 22, 12.4, Math.PI, 0); x.stroke();
        f('#fbf7ee', 29, 3, 6, 7); sill(x, f, 16, 54, 32, '#e6dfd1'); f('#bfb8a9', 0, 58, 64, 6); f('rgba(255,255,255,0.4)', 0, 58, 64, 0.7); });
      at(3, () => { f('#efebe3', 0, 0, 64, 64); plas(f, r, 0, 1); surr(f, 23, 15, 18, 26, 2.6, '#d8cfbd'); win(x, f, 23, 15, 18, 26, {}); sill(x, f, 19, 41, 26, '#dbd3c2');   // a house's ground floor
        f('#bdb6a7', 0, 51, 64, 13); for (const a of [10, 31, 52]) f('rgba(40,30,20,0.2)', a, 51, 0.5, 13); f('rgba(255,255,255,0.45)', 0, 51, 64, 0.7); });
      at(4, () => { f('#efeade', 0, 0, 64, 64); plas(f, r, 0, 0.7); ashl(f, r, 0, 5.4, 21.4, 0.1); arch(29, 44, 44, '#f6f1e6'); arch(25, 44, 44, '#b7af9c'); arch(23.5, 44, 44, GL);   // the main station's great window
        for (let a = -2; a <= 2; a++) f('#d9d2c2', 32 + a * 8.6 - 0.4, 20, 0.8, Math.abs(a) === 2 ? 0 : 24); f('#d9d2c2', 9, 34, 46, 0.8);
        f('#f8f3e8', 29, 13, 6, 8); f('#f6f1e6', 4, 44, 56, 3); f('rgba(30,24,16,0.35)', 4, 47, 56, 1.4); f('#f8f4ea', 0, 0, 64, 5); f('rgba(30,24,16,0.4)', 0, 5, 64, 1.6); });
      // the entrances (v7): a house's door under its light, a portal in the rustication, a shop's glazed door between two windows
      const leaf = (a, b, w, h, c, n) => { f(c, a, b, w, h); for (let i = 0; i < n; i++) { const u = a + w * i / n + 1.1, v = w / n - 2.2; f('rgba(0,0,0,0.34)', u, b + 2, v, h * 0.42); f('rgba(255,255,255,0.12)', u + 0.7, b + 2.8, v - 1.4, h * 0.42 - 1.6); f('rgba(0,0,0,0.34)', u, b + h * 0.55, v, h * 0.36); f('rgba(255,255,255,0.12)', u + 0.7, b + h * 0.55 + 0.8, v - 1.4, h * 0.36 - 1.6); } if (n > 1) f('rgba(0,0,0,0.5)', a + w / 2 - 0.3, b, 0.6, h); f('#d9b866', a + w / 2 + 1.2, b + h * 0.47, 1.6, 0.8); };
      at(5, () => { f('#efebe3', 0, 0, 64, 64); plas(f, r, 0, 1); f('#bdb6a7', 0, 51, 64, 13); f('rgba(255,255,255,0.45)', 0, 51, 64, 0.7); surr(f, 21, 21, 22, 43, 3, '#d8cfbd'); f('#e9e1d0', 15.6, 14.4, 32.8, 3.4); f('rgba(30,24,16,0.35)', 15.6, 17.8, 32.8, 0.8);
        win(x, f, 21, 21, 22, 8.6, { f: '#6a5844', t: 1, m: [0.333, 0.667] }); leaf(21, 30.4, 22, 33, '#6b4d34', 1); f('#a9a294', 14, 62.4, 36, 1.6); });
      at(6, () => { f('#e6e0d4', 0, 0, 64, 64); plas(f, r, 0, 0.8); for (let y = 0, k = 0; y < 58; y += 8, k++) { f('rgba(35,26,16,0.36)', 0, y, 64, 1.3); f('rgba(255,255,255,0.5)', 0, y + 1.3, 64, 0.7); for (const a of k % 2 ? [8, 56] : [0, 52]) f('rgba(35,26,16,0.25)', a, y, 1, 8); } f('#bfb8a9', 0, 58, 64, 6);
        arch(18.5, 28, 64, '#f2ecdf'); arch(14.6, 28, 64, 'rgba(35,26,16,0.45)'); arch(14, 28, 64, '#4c3826'); arch(12.6, 27, 27, GL); for (const a of [-7, 0, 7]) f('#4c3826', 32 + a - 0.5, 14, 1, 13); leaf(18, 28.6, 28, 35, '#5d432d', 2); f('#fbf7ee', 28.4, 7, 7.2, 8); f('#a9a294', 15, 62.4, 34, 1.6); });
      at(7, () => { f('#ddd7ca', 0, 0, 64, 64); plas(f, r, 0, 0.8); f('rgba(30,24,16,0.4)', 0, 3, 64, 0.8); f('#8f8f8f', 3.4, 5, 57.2, 7.6); f('#b9b9b9', 3.4, 5, 57.2, 0.8); f('rgba(0,0,0,0.4)', 3.4, 12.6, 57.2, 1.6); f('#6c6c6c', 3.4, 13.6, 57.2, 49);
        win(x, f, 5, 14, 17.5, 43, { f: '#77797c', t: 1, tr: 0.2 }); win(x, f, 41.5, 14, 17.5, 43, { f: '#77797c', t: 1, tr: 0.2 }); f('#8a857b', 5, 57, 17.5, 5); f('#8a857b', 41.5, 57, 17.5, 5); win(x, f, 24, 14, 16, 48, { f: '#5b5d60', t: 1.5, m: [0.5], tr: 0.2 }); f('#d9b866', 33.6, 38, 1, 7); f('#a9a294', 0, 62.4, 64, 1.6); });
    }, false);
    return { alt, sht, hist, com, gnd };
  }
  // the facades in relief, without a vertex more: behind each opening's edge (ZO) the window stands back in the wall (the view's ray goes on to it, so
  // the reveals and the sill show and shift as one drives by), the wall's edge throws the sun's shade on it, and every window has its own curtains, blind
  // or dark room and its own glint of the street, the houses opposite and the sky; under the eaves a cornice and its shade (the walls' u carries the
  // number of storeys: 64 a storey), over the ground floor a string course, at the foot the damp and the shade of the pavement; the bare walls and the
  // plaster weathered in broad patches. m: a hjCutMat's (vOuW), under nightLit (uCity)
  function zhFacade(m, kind) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey(), G = kind === 'gnd', K = G ? GR : 1, fx = (v) => v.toFixed(4);
    const rect = (o) => 'zO = vec4( ' + [o[0] / 64, 1 - o[3] / 64, o[2] / 64, 1 - o[1] / 64].map(fx).join(', ') + ' ); zR = ' + fx(o[4] / 64) + '; zD = ' + fx(o[5]) + ';', Z = ZO[kind], lo = LOD.tier === 0;   // (lo, NIZKA: no sun's edge in the reveals and no houses mirrored in the glass)
    m.extensions = { derivatives: true, shaderTextureLOD: true };
    m.onBeforeCompile = (sh, rr) => { prev.call(m, sh, rr);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZhN;').replace('#include <begin_vertex>', 'vZhN = mat3( modelMatrix ) * normal;\n#include <begin_vertex>');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vZhN;\n' +
        'float zhH( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }\n' +
        'bool zhIn( vec2 p, vec4 o, float r ) { return p.x > o.x && p.x < o.z && p.y > o.y && ( p.y < o.w - r || ( r > 0.0 && length( p - vec2( ( o.x + o.z ) * 0.5, o.w - r ) ) < r ) ); }')
        .replace('#include <color_fragment>', '').replace('#include <map_fragment>', [
          'vec3 zCam = ( vec4( - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz;',   // (cameraPosition: r128 does not hand it to a Lambert material)
          'vec2 zU = vUv, zX = dFdx( zU ), zY = dFdy( zU ); vec3 zN = normalize( vZhN ), zV = normalize( zCam - vOuW ), zT = normalize( vec3( zN.z, 1e-5, - zN.x ) );',
          'float zt = dot( vOuW - zCam, zT ), zF = floor( zU.x / 64.0 ), zVn = max( dot( zV, zN ), 0.14 );',
          'vec2 zdt = vec2( dFdx( zt ), dFdy( zt ) ), zdy = vec2( dFdx( vOuW.y ), dFdy( vOuW.y ) );',
          'vec2 zS = vec2( dot( vec2( zX.x, zY.x ), zdt ) / max( dot( zdt, zdt ), 1e-8 ), dot( vec2( zX.y, zY.y ), zdy ) / max( dot( zdy, zdy ), 1e-8 ) * ' + fx(K) + ' );',   // (tiles a metre)
          'vec2 zK = vec2( 1.0, ' + fx(K) + ' ), zc = fract( zU * zK ), zid = floor( zU * zK ); float zpx = max( length( zX * zK ), length( zY * zK ) ), zfar = 1.0 - smoothstep( 0.05, 0.14, zpx );',
          'float zb = floor( dot( vColor.rgb, vec3( 7.1, 3.7, 5.3 ) ) * 4.0 + 0.5 ), zR = 0.0, zD = 0.0, zrow = ' + (G ? 'floor( ( 1.0 - zU.y ) * ' + fx(K) + ' )' : '-1.0') + '; vec4 zO = vec4( 0.0 );',
          G ? Z.map((o, k) => (k ? 'else ' : '') + 'if ( zrow < ' + (k + 0.5).toFixed(1) + ' ) { ' + rect(o) + ' }').join('\n') : rect(Z[0]),
          'if ( mod( zU.x, 64.0 ) > 47.9 ) zD = 0.0;',   // (rfWalls: a rounded front)
          'float zh1 = zhH( vec3( zid, zb ) ), zh2 = zhH( vec3( zid.yx, zb + 3.0 ) ), zh3 = zhH( vec3( zid + 7.0, zb ) );',
          'vec2 zo = - vec2( dot( zV, zT ), zV.y ) * zS / zVn, zq = zc; float zrev = 0.0, zsh = 1.0, zin = zhIn( zc, zO, zR ) ? 1.0 : 0.0;',
          'if ( zin > 0.5 ) { zq = zc + zo * zD * zfar; if ( ! zhIn( zq, zO, zR ) ) { vec2 zg = vec2( zo.x > 0.0 ? zO.z - zc.x : zO.x - zc.x, zO.y - zc.y ), zw = zg / ( zo + vec2( 1e-5 ) ); zrev = zo.y < 0.0 && zw.y < zw.x ? 1.0 : 0.62; }',
          '  zq = clamp( zq, zO.xy + 0.004, zO.zw - 0.004 );',
          lo ? '' : '  #if NUM_DIR_LIGHTS > 0\n' +
          '  vec3 zL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float zLn = dot( zL, zN );\n' +
          '  if ( zLn > 0.02 && zrev < 0.5 ) { vec2 zl = zq + vec2( dot( zL, zT ), zL.y ) * zS / zLn * zD; if ( ! zhIn( zl, zO, zR ) ) zsh = 1.0 - 0.5 * zfar; }\n' +
          '  #endif',
          '}',
          lo ? 'float zld = log2( max( sqrt( length( zX * zK ) * length( zY * zK ) ) * ' + fx(m.map.image.width) + ', 1.0 ) );' : '',
          'vec2 vUv = zU + ( zq - zc ) / zK;',   // (from here on, litWindows' look-up too, the window where the ray meets it)
          'vec3 ztx = mapTexelToLinear( ' + (lo ? 'texture2DLodEXT( map, vUv, zld )' : 'texture2DGradEXT( map, vUv, zX, zY )') + ' ).rgb; float zgl = zin * smoothstep( 0.05, 0.16, ztx.b - ztx.r );',
          'vec3 zwall = ztx * vColor.rgb; float zam = ' + (lo ? '0.3' : 'sin( zt0( vOuW, zT ) * 0.37 + sin( vOuW.y * 0.31 ) * 1.3 ) * sin( vOuW.y * 0.43 + zt0( vOuW, zT ) * 0.11 )') + ';',
          'float zhm = zU.y / max( abs( zS.y ), 1e-4 );',   // (metres up the storeys' wall)
          kind === 'sht' ? 'if ( zc.y > 0.262 && zc.y < 0.788 && ( abs( zc.x - 0.253 ) < 0.079 || abs( zc.x - 0.747 ) < 0.079 ) ) { float zs = fract( zb * 0.37 ); zwall = ztx * ( zs < 0.45 ? vec3( 0.3, 0.42, 0.34 ) : zs < 0.65 ? vec3( 0.46, 0.5, 0.52 ) : zs < 0.85 ? vec3( 0.5, 0.36, 0.28 ) : vec3( 0.36, 0.46, 0.55 ) ); }' : '',
          G ? 'if ( ( zrow < 0.5 || zrow > 6.5 ) && zc.x > 0.052 && zc.x < 0.948 && zc.y > 0.1 && zc.y < 0.925 ) { float zs = fract( zb * 0.37 ); zwall = ztx * ( zs < 0.3 ? vec3( 0.34, 0.35, 0.37 ) : zs < 0.5 ? vec3( 0.27, 0.4, 0.34 ) : zs < 0.65 ? vec3( 0.52, 0.27, 0.24 ) : zs < 0.82 ? vec3( 0.66, 0.56, 0.42 ) : vec3( 0.28, 0.36, 0.48 ) ); }\n' +
            'if ( zin < 0.5 ) { float zy = zc.y / max( abs( zS.y ), 1e-4 ); zwall *= ( 1.0 - 0.42 * exp( - max( zy - 0.45, 0.0 ) * 1.5 ) ) * ( 1.0 - 0.3 * smoothstep( 0.93, 1.0, zc.y ) ); }' :
            'if ( abs( zS.x ) < 1e-3 ) zwall *= 0.93 + 0.1 * zam;\n' +   // (a bare wall)
            'if ( zF > 0.5 ) { float zd = ( zF - zU.y ) / max( abs( zS.y ), 1e-4 ); zwall *= zd < 0.42 ? ( zd < 0.1 ? 1.12 : zd < 0.16 ? 0.72 : zd < 0.36 ? 1.06 : 0.62 ) : 1.0 - 0.4 * exp( - ( zd - 0.42 ) * 2.2 );' +
            ' zwall *= zhm < 0.3 ? ( zhm > 0.24 ? 1.12 : zhm < 0.07 ? 0.66 : 1.06 ) : 1.0; }',
          'zwall *= 0.985 + 0.05 * zam; if ( zrev > 0.0 ) zwall = vColor.rgb * vec3( 0.9, 0.87, 0.8 ) * ( zrev > 0.9 ? 0.95 : zrev ) * ( 1.0 - 0.25 * step( zrev, 0.9 ) );',
          // the glass: its room (dark, a curtain at the sides, a net across, a blind part way down), or the shop's display; over it the glint
          'if ( zgl < 0.004 ) diffuseColor.rgb *= zwall * zsh; else {',   // (most of a front is wall: the glass is worked out only where there is some)
          'vec2 zp = ( zq - zO.xy ) / max( zO.zw - zO.xy, vec2( 1e-3 ) ); vec3 zroom = vec3( 0.1, 0.112, 0.132 ) * ( 0.7 + 0.9 * zh2 );',
          'float zcl = smoothstep( 0.35, 0.6, zpx ); vec3 zcu = mix( vec3( 0.62, 0.6, 0.55 ), vec3( 0.55, 0.47, 0.38 ), step( 0.72, zh3 ) ) ' + (lo ? ';' : '* ( 0.88 + 0.12 * sin( zp.x * 60.0 ) );'),
          G ? 'if ( ( zrow < 1.5 || zrow > 6.5 ) ) { float zby = zp.y, zbx = floor( ( zq.x + zid.x ) * 9.0 ), zg1 = zhH( vec3( zbx, zb, 1.0 ) ), zg2 = zhH( vec3( zbx, zb, 5.0 ) );\n' +
            '  vec3 zgd = zg2 < 0.25 ? vec3( 0.55, 0.5, 0.42 ) : zg2 < 0.45 ? vec3( 0.5, 0.2, 0.17 ) : zg2 < 0.6 ? vec3( 0.2, 0.32, 0.46 ) : zg2 < 0.8 ? vec3( 0.62, 0.6, 0.57 ) : vec3( 0.55, 0.44, 0.18 );\n' +
            '  zroom = mix( vec3( 0.34, 0.29, 0.23 ), vec3( 0.12, 0.115, 0.11 ), smoothstep( 0.05, 0.8, zp.y ) ); if ( zby < 0.12 ) zroom = vec3( 0.46, 0.42, 0.36 ); else if ( zby < 0.2 + 0.36 * zg1 && fract( ( zq.x + zid.x ) * 9.0 ) > 0.18 ) zroom = zgd * ( 0.75 + 0.5 * zp.y );\n' +
            '  totalEmissiveRadiance += zroom * vec3( 1.0, 0.8, 0.55 ) * ( zgl * ( 0.1 + 1.5 * uCity ) ); }\nelse ' : '',
          'if ( zh1 < 0.34 ) zroom = mix( zroom, zcu, step( 0.27, abs( zp.x - 0.5 ) ) ); else if ( zh1 < 0.5 ) zroom = zcu * 0.72; else if ( zh1 < 0.68 ) zroom = mix( zroom, vec3( 0.66, 0.65, 0.62 ) * ' + (lo ? '0.9' : '( 0.9 + 0.1 * sin( zp.y * 90.0 ) )') + ', step( 1.0 - 0.75 * zh2, zp.y ) );',
          lo ? 'vec3 zrc = mix( vec3( 0.36, 0.35, 0.34 ), vec3( 0.62, 0.66, 0.7 ), smoothstep( 0.2, 0.9, zp.y + zh2 * 0.5 - 0.25 ) );' :
          'vec3 zNr = normalize( zN + zT * ( zh2 - 0.5 ) * 0.07 + vec3( 0.0, ( zh3 - 0.4 ) * 0.16, 0.0 ) ), zRf = reflect( - zV, zNr ); float zrn = max( dot( zRf, zN ), 0.08 ), zyh = ' + (G ? 'zc.y * 4.0' : '4.0 + zhm') + ' + zRf.y / zrn * 15.0, ztr = zt0( vOuW, zT ) + dot( zRf, zT ) / zrn * 15.0;\n' +
          'vec2 zcw = abs( fract( vec2( ztr / 3.4, zyh / 3.3 ) ) - 0.5 ); vec3 zop = vec3( 0.66, 0.62, 0.54 ) * ( 1.0 - 0.5 * step( zcw.x, 0.18 ) * step( zcw.y, 0.27 ) );\n' +
          'vec3 zsky = vec3( 0.7, 0.8, 0.9 );\n#ifdef USE_FOG\nzsky = fogColor;\n#endif\n' +
          'vec3 zrc = mix( vec3( 0.2, 0.205, 0.22 ), mix( zop, vec3( 0.86, 0.9, 0.96 ), smoothstep( 15.0, 17.0, zyh ) ), smoothstep( -0.6, 0.4, zyh ) ) * dot( zsky, vec3( 0.33 ) );',
          'float zfr = 0.22 + 0.55 * pow( 1.0 - clamp( dot( zV, zN ), 0.0, 1.0 ), 3.0 );',
          'diffuseColor.rgb *= mix( zwall * zsh, zroom * mix( 1.0, zsh, 0.6 ), zgl );',
          'totalEmissiveRadiance += zrc * ( zfr * zgl * ( 1.0 - 0.8 * uCity ) ); }'].join('\n'))
        .replace('void main() {', 'float zt0( vec3 p, vec3 t ) { return p.x * t.x + p.z * t.z; }\nvoid main() {'); };
    const pv2 = m.onBeforeCompile; m.onBeforeCompile = (sh, rr) => { pv2.call(m, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', ZBNC(1.34, 1.24, 1.08)); };
    m.customProgramCacheKey = () => key + '|zhF' + kind + ( LOD.tier === 0 ); return m;
  }
  // ---- the roofs (128 px a repeat, tileable; near white, tinted by the roofs' vertex colours): four courses of plain clay tiles (the old
  // town's beaver tails, their lower ends rounded), each course half a tile along from the one below, in the shadow of the one above at its
  // top, the tiles a shade apart (weathered, some replaced); one tile plain white (ZRW: where the roofs' chunk puts what has no tiles, the
  // gable ends, the chimneys, the flat roofs' parapets and gravel). The tiles at 1.6 m a repeat (courses of 0.4 m), the mansards' slate at
  // 1 m; a sheet-metal or copper roof takes one row of it along the eave, its joints the standing seams (0.5 m) ----
  const ZRW = [8.5 / 128, 1 - 15.5 / 128], ZRS = 1 - 15.5 / 128;
  function zhRoofTex() {
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(1240);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const row = j >> 5, y = j & 31, ii = (i + (row & 1) * 8) % S, col = ii >> 4, xi = ii & 15, o = (j * S + i) * 4;
      let k;
      if (row === 0 && col === 0) k = y < 3 ? 0.7 : xi === 0 ? 0.8 : 1;   // (the plain tile: ZRW)
      else {
        const dx = Math.abs(xi - 7.5) / 8, tip = y > 31 - 5 * dx * dx;   // (the tile's rounded lower end: the course below shows at its corners)
        k = y < 3 ? 0.62 + y * 0.07 : xi === 0 || tip ? 0.76 : (0.88 + 0.12 * (y - 3) / 24) * (0.93 + 0.12 * crH(col, row, 41)) + (r() - 0.5) * 0.04;
      }
      const v = Math.min(255, Math.round(255 * k)); d[o] = v; d[o + 1] = v; d[o + 2] = v; d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // ---- the surfaces' wear (256 px, tileable, one texture for all of them: zhSurf): r broad patches in four octaves, g a net of cracks (the
  // edges of a jittered cell pattern), b finer blotches, a grain ----
  let ZN = null;
  function zhNoiseTex() {
    if (ZN) return ZN;
    const S = 256, d = new Uint8Array(S * S * 4), sm = (t) => t * t * (3 - 2 * t), r = rng(1260);
    const pn = (i, j, n, sd) => { const u = i * n / S, v = j * n / S, a = Math.floor(u), b = Math.floor(v), fu = sm(u - a), fv = sm(v - b), h = (p, q) => crH(p % n, q % n, sd);
      return (h(a, b) * (1 - fu) + h(a + 1, b) * fu) * (1 - fv) + (h(a, b + 1) * (1 - fu) + h(a + 1, b + 1) * fu) * fv; };
    const C = 7, px = [], pz = []; for (let k = 0; k < C * C; k++) { px.push(k % C + 0.1 + r() * 0.8); pz.push(Math.floor(k / C) + 0.1 + r() * 0.8); }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const o = (j * S + i) * 4, wx = (pn(i, j, 16, 61) - 0.5) * 0.4, wz = (pn(i, j, 16, 62) - 0.5) * 0.4, x = i * C / S + wx, z = j * C / S + wz; let d1 = 9, d2 = 9;
      for (let k = 0; k < C * C; k++) { let ax = Math.abs(px[k] - x), az = Math.abs(pz[k] - z); if (ax > C / 2) ax = Math.abs(C - ax); if (az > C / 2) az = Math.abs(C - az); const q = Math.hypot(ax, az); if (q < d1) { d2 = d1; d1 = q; } else if (q < d2) d2 = q; }
      d[o] = 255 * clamp(0.5 + 1.25 * (0.5 * pn(i, j, 4, 63) + 0.27 * pn(i, j, 8, 64) + 0.15 * pn(i, j, 16, 65) + 0.08 * pn(i, j, 32, 66) - 0.5), 0, 1);
      d[o + 1] = 255 * clamp(1 - (d2 - d1) / 0.07, 0, 1);
      d[o + 2] = 255 * clamp(0.5 + 1.2 * (0.5 * pn(i, j, 16, 67) + 0.3 * pn(i, j, 32, 68) + 0.2 * pn(i, j, 64, 69) - 0.5), 0, 1);
      d[o + 3] = 255 * r(); }
    ZN = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); ZN.wrapS = ZN.wrapT = THREE.RepeatWrapping; ZN.magFilter = THREE.LinearFilter; ZN.minFilter = THREE.LinearMipmapLinearFilter; ZN.generateMipmaps = true; ZN.anisotropy = 1; ZN.needsUpdate = true;
    return ZN;
  }
  // ---- the asphalt's wear drawn beforehand, so that a pixel of the road needs one look-up for all of it: 13.6 m across (four of the paver's lanes) by
  // 54.4 m along a repeat, 128 = as it was laid, three different sheets in the three channels (zhSurf takes one of them for each 54.4 m of a street;
  // what crosses a sheet's ends, the seams and the tyres' bands, is the same in all three). On a sheet: a long mended trench and some across to the
  // houses, small patches, their sealed joints, cracks, bitumen poured into some of them, manhole covers and valve caps, oil. Drawn in metres ----
  const ZWR = [];
  function zhWearTex() {
    const lo = LOD.tier === 0 ? 1 : 0; if (ZWR[lo]) return ZWR[lo];
    const W = lo ? 256 : 512, LX = 13.6, LY = 54.4, TU = Math.PI * 2, c = document.createElement('canvas'); c.width = W; c.height = W * 4;
    const x = c.getContext('2d'), r = rng(1262), u = (a, b) => a + (b - a) * r(); let q = -1;   // (q: the sheet drawn on, -1 all three)
    x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, W, W * 4); x.scale(W / LX, W / LX); x.lineCap = x.lineJoin = 'round';
    const rgb = (v, o) => 'rgb(' + [0, 1, 2].map(i => (q < 0 || i === q ? v : o)).join() + ')';
    const tone = (k) => { x.globalCompositeOperation = k > 1 ? 'lighter' : 'multiply'; return k > 1 ? rgb(Math.round(128 * (k - 1)), 0) : rgb(Math.round(255 * k), 255); };
    const each = (f) => { for (const d of [-LX, 0, LX]) { x.save(); x.translate(d, 0); f(); x.restore(); } };   // (what crosses the texture's sides comes in again across them)
    const spot = (cx, cy, rx, ry, k) => { const a = tone(k), n = k > 1 ? 'rgb(0,0,0)' : 'rgb(255,255,255)'; each(() => { x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, a); g.addColorStop(0.45, a); g.addColorStop(1, n); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); }); };
    const line = (P, w, k, dash) => { const a = tone(k); each(() => { x.strokeStyle = a; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); }); };
    const walk = (a, b, len, dir, wob) => { const P = [[a, b]]; let t = 0, w = dir; while (t < len) { const s = u(0.12, 0.45); w += u(-wob, wob) - (w - dir) * 0.35; a += Math.cos(w) * s; b += Math.sin(w) * s; t += s; if (b < 1 || b > LY - 1) break; P.push([a, b]); } return P; };
    const patch = (a, b, w, h, k) => {   // (a mended place: its cut edges not quite straight, its own coarser grain, the joint sealed, in places worn away)
      const P = [], rim = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.6)); for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n + u(-0.02, 0.02), y0 + (y1 - y0) * i / n + u(-0.02, 0.02)]); };
      rim(a, b, a + w, b); rim(a + w, b, a + w, b + h); rim(a + w, b + h, a, b + h); rim(a, b + h, a, b);
      const f = tone(k); each(() => { x.fillStyle = f; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); });
      for (const g of [0.94, 1.05]) { const G = [], f2 = tone(g); for (let i = 0; i < Math.min(700, w * h * 26); i++) G.push([a + r() * w, b + r() * h, u(0.03, 0.12), u(0.03, 0.1)]); each(() => { x.fillStyle = f2; for (const e of G) x.fillRect(e[0], e[1], e[2], e[3]); }); }
      line(P.concat([P[0]]), 0.045, 0.74, [u(1.5, 5), u(0.2, 1.4), u(0.6, 3), u(0.1, 0.5)]); };
    // the tyres' polished bands in each lane and the drips between them, the paver's seams
    for (let l = 0; l < 4; l++) for (const [o, w, k] of [[0.95, 0.42, 1.045], [2.45, 0.42, 1.045], [1.7, 0.5, 0.95], [0, 0.4, 0.96]]) { const a = tone(k), n = k > 1 ? 'rgb(0,0,0)' : 'rgb(255,255,255)', m = l * 3.4 + o;
      each(() => { const g = x.createLinearGradient(m - w, 0, m + w, 0); g.addColorStop(0, n); g.addColorStop(0.5, a); g.addColorStop(1, n); x.fillStyle = g; x.fillRect(m - w, 0, 2 * w, LY); }); }
    for (let l = 0; l < 4; l++) { const P = []; for (let k = 0; k <= 68; k++) P.push([l * 3.4 + 0.03 * Math.sin(k / 68 * TU * 3 + l) + 0.015 * Math.sin(k / 68 * TU * 11), k * 0.8]); line(P, 0.03, 0.74); }
    for (q = 0; q < 3; q++) {
      for (let k = 0; k < 34; k++) { const b = u(3.5, LY - 3.5); spot(u(0, LX), b, u(0.5, 1.7), u(1, 3.4), k % 2 ? u(0.92, 0.97) : u(1.03, 1.06)); }
      const lane = (q * 2 + 1) % 4; patch(lane * 3.4 + u(0.5, 1.6), u(2, 9), u(0.65, 1.1), u(24, 40), [0.87, 1.09, 0.9][q]);   // a pipe's trench along the street
      for (let k = 0; k < 2; k++) patch((q + k * 2) % 4 * 3.4 + u(-0.1, 0.1), u(4 + k * 26, 24 + k * 24), k ? 3.4 : 6.8, u(0.7, 1.15), u(0, 1) < 0.6 ? u(0.86, 0.92) : u(1.06, 1.1));   // to the houses, across
      for (let k = 0; k < 4; k++) patch(u(0, LX), u(2 + k * 13, 11 + k * 13), u(0.5, 1.7), u(0.8, 2.8), r() < 0.55 ? u(0.86, 0.93) : u(1.05, 1.1));
      for (let k = 0; k < 9; k++) spot(Math.floor(u(0, 4)) * 3.4 + 1.7 + u(-0.3, 0.3), u(2, LY - 2), u(0.12, 0.4), u(0.2, 0.9), u(0.78, 0.88));   // oil, between the wheels
      for (let k = 0; k < 7; k++) { const P = walk(u(0, LX), u(3, LY - 14), u(3, 11), Math.PI / 2 + (k % 3 === 2 ? 1.35 : 0), 0.75), se = k % 3 === 1; line(P, se ? 0.07 : 0.024, se ? 0.72 : 0.6);   // cracks; every third with bitumen poured in
        for (let b = 0; b < 3 && P.length > 6; b++) { const e = P[Math.floor(u(2, P.length - 2))]; line(walk(e[0], e[1], u(0.5, 1.9), u(0, TU), 0.9), se ? 0.05 : 0.02, se ? 0.76 : 0.66); } }
      for (let k = 0; k < 2; k++) { const cx = Math.floor(u(0, 4)) * 3.4 + 1.7 + u(-0.5, 0.5), cy = u(4 + k * 26, 24 + k * 26);   // a manhole: the iron frame, the cover with its studs, the asphalt made good around it
        const ring = (rr, k2) => { const a = tone(k2); each(() => { x.fillStyle = a; x.beginPath(); x.arc(cx, cy, rr, 0, TU); x.fill(); }); };
        ring(0.62, k ? 0.93 : 1.05); ring(0.36, 0.62); ring(0.3, 1.3); const a = tone(0.74); each(() => { x.fillStyle = a; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 7) x.fillRect(cx + i * 0.1 - 0.025, cy + j * 0.1 - 0.025, 0.05, 0.05); }); }
      for (let k = 0; k < 5; k++) { const cx = u(0, LX), cy = u(2, LY - 2), a = tone(0.6); each(() => { x.fillStyle = a; x.beginPath(); x.arc(cx, cy, 0.1, 0, TU); x.fill(); }); }   // the valves' caps
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = lo ? 2 : 4; return (ZWR[lo] = t);
  }
  // the surfaces as they wear, by the place in the world, without a vertex more. kind: 'asph' (zhWearTex's sheets), 'pave' (the slabs' larger courses, stains; on the green the lawn's
  // uneven growth), 'line' (paint worn off, the granite's grain), 'wall' (concrete: rain runs, the damp foot), 'tile' (clay tiles of many shades, soot and
  // moss, the gutter, the snow guard along the eaves), 'grav' (the flat roofs' stains and damp hollows). wet (the first three): the rain's sheen, puddles
  // in the hollows and the street mirrored in them (how wet: by Render's own darkening of the material's colour, applyRoad)
  // the light a street throws back into its own shade (the sunlit setts and the plaster across it), warm: the more, the less sun the surface has
  const ZBNC = (a, b, c) => 'float zlt = clamp( dot( reflectedLight.directDiffuse, vec3( 0.6 ) ) / max( dot( reflectedLight.indirectDiffuse, vec3( 1.0 ) ), 1e-3 ), 0.0, 1.0 );\n' +
    'outgoingLight = totalEmissiveRadiance + ( outgoingLight - totalEmissiveRadiance ) * mix( vec3( ' + [a, b, c].map(v => v.toFixed(2)).join(', ') + ' ), vec3( 1.0 ), zlt );\n#include <envmap_fragment>';
  function zhSurf(m, kind) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey(), wet = kind === 'asph' || kind === 'pave' || kind === 'line', lines = {
      asph: ['vec2 zq = vUv * 8.0; float zsg = zhS( vec2( floor( zq.y / 54.4 ), 7.0 ) ); vec3 zwe = texture2D( uWe, zq * vec2( 1.0 / 13.6, 1.0 / 54.4 ) ).rgb;',
        'float zk = 2.0 * ( zsg < 0.34 ? zwe.r : zsg < 0.67 ? zwe.g : zwe.b ) * ( 0.95 + 0.1 * fract( zsg * 17.0 ) ) * ( 0.82 + 0.36 * z1.r );',
        'diffuseColor.rgb *= zk * mix( vec3( 1.13, 1.05, 0.96 ), vec3( 1.07, 1.05, 1.02 ), z1.b );'],
      // (the vertex colour's blue by its red: gravel to 0.8, setts to 0.9, slabs to 0.965, over that asphalt; green by its excess a lawn)
      pave: ['float zgn = smoothstep( 0.004, 0.03, vColor.g - max( vColor.r, vColor.b ) ), zq = vColor.b / max( vColor.r, 0.01 );',
        'float zk = mix( 0.5 + 0.44 * zhP.a, 0.12 + 0.76 * zhP.g, smoothstep( 0.8, 0.85, zq ) );',
        'zk = mix( zk, 0.04 + 0.68 * zhP.r, smoothstep( 0.9, 0.93, zq ) ); zk = mix( zk, 0.31 + 0.24 * zhP.a, smoothstep( 0.965, 0.995, zq ) );',
        'zk *= 1.0 + ( z1.r - 0.5 ) * 0.16 + ( z2.b - 0.5 ) * 0.14 - 0.12 * smoothstep( 0.62, 0.82, z2.r );',
        'vec3 zgc = vec3( 0.7, 0.785, 0.54 ) * ( zhP.b * ( 0.8 + 0.4 * z2.b ) ) * mix( vec3( 0.76, 0.75, 0.7 ), vec3( 1.05, 0.96, 0.82 ), smoothstep( 0.25, 0.75, z1.r ) );',
        'diffuseColor.rgb *= mix( vec3( zk ), zgc, zgn );'],
      line: ['float zp = smoothstep( 0.8, 0.86, max( vColor.r, vColor.g ) ), zwr = smoothstep( 0.5, 0.72, z2.b * 0.6 + texture2D( uZn, vSw.xz * 0.9 ).b * 0.25 + z1.r * 0.25 );',
        'diffuseColor.rgb = mix( diffuseColor.rgb * mix( 0.8 + 0.36 * z2.b, 0.88 + 0.1 * z2.r, zp ), vec3( 0.5, 0.5, 0.5 ) * diffuse, zp * zwr * mix( 0.75, 0.4, clamp( ( 1.0 - diffuse.r ) / 0.36, 0.0, 1.0 ) ) ) * mix( 1.0, 1.0 / max( diffuse.r, 0.6 ), zp );'],
      wall: ['float zx = vSw.x * 0.8 + vSw.z * 0.6; vec4 z3 = texture2D( uZn, vec2( zx * 0.31, vSw.y * 0.04 ) );',
        'diffuseColor.rgb *= ( 0.74 + 0.5 * z3.b ) * ( 0.84 + 0.32 * z2.r ) * mix( vec3( 1.0 ), vec3( 0.9, 0.92, 0.84 ), smoothstep( 0.5, 0.75, z1.r ) );'],
      tile: ['float zpl = fwidth( vUv.x ) + fwidth( vUv.y ), zred = smoothstep( 0.05, 0.16, vColor.r - vColor.b );',
        'if ( zpl > 1e-5 ) { float zst = step( abs( vUv.y - ' + (1 - 15.5 / 128).toFixed(5) + ' ), 1e-4 ), zn = ( 1.0 - smoothstep( 0.06, 0.16, zpl ) ) * ( 1.0 - zst ); vec2 zr = vec2( vUv.x * 8.0, vUv.y * 4.0 ); float zrw = floor( zr.y ), zh = zhS( vec2( floor( zr.x - 0.5 * mod( zrw, 2.0 ) ), zrw ) );',
        '  vec3 zt = zh < 0.08 ? vec3( 0.82, 0.78, 0.78 ) : zh < 0.24 ? vec3( 1.07, 1.05, 1.0 ) : zh < 0.34 ? vec3( 1.03, 0.94, 0.86 ) : vec3( 0.94 + 0.1 * fract( zh * 9.0 ) ); diffuseColor.rgb *= mix( vec3( 1.0 ), zt, zn * mix( 0.45, 1.0, zred ) );',
        '  vec4 z3 = texture2D( uZn, vec2( vUv.x * 0.32, vUv.y * 0.035 ) ); float zso = smoothstep( 0.42, 0.8, z1.r * 0.6 + z3.r * 0.4 );',
        '  diffuseColor.rgb *= mix( vec3( 1.0, 0.99, 0.96 ), vec3( 0.62, 0.62, 0.64 ), zso ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.34, 0.31, 0.24 ) * diffuse, zred * 0.32 * smoothstep( 0.6, 0.8, z2.r * 0.5 + z1.b * 0.5 ) * smoothstep( 0.45, 0.6, z1.r ) );',
        '  float zv = vUv.y * mix( UVM, 1.0, 1.0 - zred );',
        '  if ( zst < 0.5 && zv >= 0.0 ) { if ( zv < 0.16 ) diffuseColor.rgb = vec3( 0.44, 0.4, 0.35 ) * ( 0.7 + 3.0 * zv ); else if ( zv < 0.24 ) diffuseColor.rgb *= 0.55; else if ( zv > 0.7 && zv < 0.78 ) diffuseColor.rgb = vec3( 0.3, 0.27, 0.24 ); else if ( zv > 0.6 && zv <= 0.7 ) diffuseColor.rgb *= 0.72; } }',
        'else diffuseColor.rgb *= ( 0.84 + 0.32 * z2.r ) * mix( vec3( 1.0 ), vec3( 0.86, 0.87, 0.84 ), smoothstep( 0.45, 0.7, z1.r ) );'],
      grav: ['diffuseColor.rgb *= ( 0.8 + 0.4 * z1.r ) * ( 0.86 + 0.28 * z2.b ) * mix( vec3( 1.0 ), vec3( 0.74, 0.78, 0.66 ), smoothstep( 0.56, 0.72, z2.r * 0.55 + z1.b * 0.45 ) );'] }[kind];
    m.extensions = Object.assign(m.extensions || {}, { derivatives: true });
    if (kind === 'pave' || kind === 'line') m.userData.wet = true;   // (Render's applyRoad darkens it in the rain, as the asphalt)
    m.onBeforeCompile = (sh, rr) => { prev.call(m, sh, rr); sh.uniforms.uZn = { value: zhNoiseTex() }; if (kind === 'asph') sh.uniforms.uWe = { value: zhWearTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSw;').replace('#include <project_vertex>', '#include <project_vertex>\nvSw = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uZn;\nvarying vec3 vSw;\nfloat zhS( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }' + (kind === 'asph' ? '\nuniform sampler2D uWe;' : '') + (/uCity/.test(sh.fragmentShader) || !wet ? '' : '\nuniform float uCity;'))
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 z1 = texture2D( uZn, vSw.xz * 0.021 )' + (kind === 'asph' ? '' : ', z2 = texture2D( uZn, vSw.xz * 0.13 )') + ';\n' + lines.join('\n').replace('UVM', '0.8'));
      if (wet) sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', [
        '{ float zwt = clamp( ( 1.0 - diffuse.r ) / 0.36, 0.0, 1.0 );', 'if ( zwt > 0.01 ) {' + (kind === 'line' ? '' : ' outgoingLight *= mix( vec3( 1.0 ), vec3( 0.63, 0.67, 0.73 ), zwt );'),
        '  vec3 zcm = ( vec4( - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz, zvv = zcm - vSw; float zds = length( zvv ); zvv /= zds;',
        '  float zpd = smoothstep( 0.5, 0.6, z1.b * 0.35 + z1.r * 0.3 + ' + (kind === 'asph' ? 'texture2D( uZn, vSw.xz * 0.13 )' : 'z2') + '.r * 0.35 ), zfr = 0.08 + 0.92 * pow( 1.0 - clamp( zvv.y, 0.0, 1.0 ), 3.0 );',
        '  vec2 zdr = normalize( zvv.xz + 1e-4 ), zst = vec2( dot( vSw.xz, vec2( - zdr.y, zdr.x ) ), dot( vSw.xz, zdr ) );',
        '  float zmr = texture2D( uZn, vec2( atan( zdr.x, zdr.y ) * 2.2, 0.31 + zst.y * 0.002 ) ).r, zsk = smoothstep( 0.12, 0.5, zvv.y + ( zmr - 0.5 ) * 0.5 );',   // (the houses mirrored: dark and light bands towards the viewer, over them the sky)
        '  vec3 zsc = vec3( 0.62, 0.66, 0.7 );\n#ifdef USE_FOG\nzsc = fogColor;\n#endif',
        '  vec3 zrc = zsc * mix( vec3( 0.42, 0.4, 0.37 ), vec3( 1.12 ), zsk );',
        '  outgoingLight = mix( outgoingLight, zrc, zwt * zfr * mix( ' + (kind === 'line' ? '0.15, 0.4' : '0.42, 1.3') + ', zpd ) );',
        '  outgoingLight += vec3( 1.0, 0.68, 0.36 ) * ( uCity * zwt * mix( 0.05, 0.3, zpd ) * smoothstep( 0.5, 0.75, zmr ) );', '} }', '#include <envmap_fragment>'].join('\n')); };
    if (kind !== 'wall' && kind !== 'line') { const pv2 = m.onBeforeCompile, c = kind === 'tile' || kind === 'grav' ? [1.16, 1.1, 1.02] : [1.22, 1.15, 1.03]; m.onBeforeCompile = (sh, rr) => { pv2.call(m, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', ZBNC(...c)); }; }
    m.customProgramCacheKey = () => key + '|zhS' + kind + ( LOD.tier === 0 ); return m;
  }
  // ---- the flat roofs' covering (128 px a repeat at 8 m, tileable; near white, tinted by the vertex colours): its grain (2 px pebbles,
  // ~12 cm), the puddles' and the moss's patches of ~1 m and of ~4 m, a shade apart. OSM tags no flat roof's roof:material along the route,
  // so they are all gravel (docs/proge/zurich.md, Približki) ----
  function zhGravelTex() {
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(1241);
    const sm = (t) => t * t * (3 - 2 * t), pn = (i, j, n, sd) => {   // (periodic value noise: n cells a repeat)
      const u = i * n / S, v = j * n / S, a = Math.floor(u), b = Math.floor(v), fu = sm(u - a), fv = sm(v - b), h = (p, q) => crH(((p % n) + n) % n, ((q % n) + n) % n, sd);
      return (h(a, b) * (1 - fu) + h(a + 1, b) * fu) * (1 - fv) + (h(a, b + 1) * (1 - fu) + h(a + 1, b + 1) * fu) * fv; };
    const peb = new Float32Array((S / 2) * (S / 2)); for (let k = 0; k < peb.length; k++) peb[k] = r();
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const o = (j * S + i) * 4, k = 0.78 + 0.1 * pn(i, j, 8, 51) + 0.08 * pn(i, j, 2, 52) + (peb[(j >> 1) * (S / 2) + (i >> 1)] - 0.5) * 0.16 + (r() - 0.5) * 0.04;
      const v = Math.max(0, Math.min(255, Math.round(255 * k))); d[o] = v; d[o + 1] = v; d[o + 2] = v; d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const RUV = [(u, v) => [u / 1.6, v / 0.8], (u, v) => [u, v], (u) => [u / 4, ZRS]];   // (the tiles, the slate, the seams: metres along the eave and up the slope to the texture)
  const flat2 = (fl) => { const p = []; for (let k = 0; k + 1 < fl.length; k += 2) p.push([fl[k], fl[k + 1]]); return p; };
  function obb(pts) {   // the oriented box of a footprint along its longest wall
    let bl = 0, ba = 0, cx = 0, cz = 0; for (const p of pts) { cx += p[0]; cz += p[1]; } cx /= pts.length; cz /= pts.length;
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; ba = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const c = Math.cos(ba), s = Math.sin(ba);
    for (const p of pts) { const u = (p[0] - cx) * c + (p[1] - cz) * s, v = -(p[0] - cx) * s + (p[1] - cz) * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    return { x: cx + c * (u0 + u1) / 2 - s * (v0 + v1) / 2, z: cz + s * (u0 + u1) / 2 + c * (v0 + v1) / 2, L: u1 - u0, W: v1 - v0, ang: ba, c, s };
  }

  /* ---- the static meshes in lap order: the triangles of every material sorted along the lap (the nearest first for a car that drives it),
     those within 45 m of the road and the rest apart, cut every 128 samples. js/perf-mesta.js then draws of each mesh only the stretch in
     view, in the picture and in the shadow: the 256 m cells drew up to 36 times the triangles the camera saw. A quad's two triangles share
     their corners (a third fewer runs of the vertex shader, less memory). ORD: material -> [renderOrder, samples a cut] ---- */
  function lapOrder(root, ORD) {
    const N = T.N, C = 12, cells = new Map(), grp = new Map(), NM = ['position', 'normal', 'color', 'uv'];
    const key = (x, z) => {   // the nearest sample * 2, + 1 beyond 45 m (of a 12 m cell's middle)
      const kx = Math.floor(x / C), kz = Math.floor(z / C), k = kx * 65536 + kz; let e = cells.get(k); if (e !== undefined) return e;
      const cx = (kx + 0.5) * C, cz = (kz + 0.5) * C, D = (i) => (T.px[i] - cx) ** 2 + (T.pz[i] - cz) ** 2; let b = 0, bd = Infinity;
      for (let i = 0; i < N; i += 4) { const d = D(i); if (d < bd) { bd = d; b = i; } }
      for (let q = b - 3, e1 = b + 3, b0 = b; q <= e1; q++) { const i = ((q % N) + N) % N, d = D(i); if (i !== b0 && d < bd) { bd = d; b = i; } }
      cells.set(k, e = b * 2 + (bd > 2025 ? 1 : 0)); return e;
    };
    root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.name || m.renderOrder || !m.frustumCulled || !ORD.has(m.material) || m.children.length || !m.position.equals(root.position)) return;
      const k = m.material.uuid + m.castShadow + m.receiveShadow, L = grp.get(k); if (L) L.push(m); else grp.set(k, [m]);
    });
    let nM = 0;
    for (const L of grp.values()) {
      const mat = L[0].material, [ro, SEC] = ORD.get(mat), uv = !!L[0].geometry.attributes.uv, W = uv ? 4 : 3, WD = [3, 3, 3, 2];
      const A = L.map(m => NM.slice(0, W).map(n => m.geometry.attributes[n].array)), X = L.map(m => m.geometry.index && m.geometry.index.array);
      // the items: a triangle or a quad of a mesh without an index (kind 0 one, 1 and 2 two triangles, by the turn), a triangle of an index (3)
      let cap = 0; L.forEach((m, q) => { cap += (X[q] ? X[q].length : A[q][0].length / 3) / 3; });
      const iM = new Uint16Array(cap), iT = new Uint32Array(cap), iK = new Uint8Array(cap), iS = new Uint32Array(cap); let n = 0, nFar = 0;
      const same = (a, u, v) => { for (let w = 0; w < W; w++) { const B = a[w], d = WD[w]; for (let c = 0; c < d; c++) if (B[u * d + c] !== B[v * d + c]) return false; } return true; };
      L.forEach((m, q) => {
        const a = A[q], P = a[0], I = X[q], nt = (I ? I.length : P.length / 3) / 3;
        for (let t = 0; t < nt; t++) {
          const v0 = I ? I[t * 3] : t * 3, v1 = I ? I[t * 3 + 1] : v0 + 1, v2 = I ? I[t * 3 + 2] : v0 + 2; let kd = I ? 3 : 0;
          if (!I && t + 1 < nt && same(a, v0, v0 + 3)) { if (same(a, v0 + 2, v0 + 4)) kd = 1; else if (same(a, v0 + 1, v0 + 5)) kd = 2; }
          const e = key((P[v0 * 3] + P[v1 * 3] + P[v2 * 3]) / 3, (P[v0 * 3 + 2] + P[v1 * 3 + 2] + P[v2 * 3 + 2]) / 3);
          iM[n] = q; iT[n] = t; iK[n] = kd; iS[n++] = e; if (e & 1) nFar++; if (kd === 1 || kd === 2) t++;
        }
      });
      // sorted by (far, sample), stable; few far ones: all together
      const split = nFar > 1500 && nFar < n - 500, kOf = (e) => (e >> 1) + (split && e & 1 ? N : 0), cnt = new Uint32Array(2 * N + 1), ord = new Uint32Array(n);
      for (let k = 0; k < n; k++) cnt[kOf(iS[k]) + 1]++;
      for (let k = 0; k < 2 * N; k++) cnt[k + 1] += cnt[k];
      const at = cnt.slice(); for (let k = 0; k < n; k++) ord[at[kOf(iS[k])]++] = k;
      const seen = L.map((m, q) => X[q] ? new Int32Array(A[q][0].length / 3).fill(-1) : null), par = L[0].parent;
      for (let h = 0; h < 2; h++) for (let i0 = 0; i0 < N; i0 += SEC) {
        const s0 = cnt[h * N + i0], s1 = cnt[h * N + Math.min(N, i0 + SEC)]; if (s1 <= s0) continue;
        let nv = 0, ni = 0; for (let k = s0; k < s1; k++) { const kd = iK[ord[k]]; nv += kd === 1 || kd === 2 ? 4 : 3; ni += kd === 1 || kd === 2 ? 6 : 3; }
        const O = WD.slice(0, W).map(d => new Float32Array(nv * d)), J = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), touched = []; let v = 0, j = 0;
        const put = (a, u) => { for (let w = 0; w < W; w++) { const B = a[w], R = O[w], d = WD[w]; for (let c = 0; c < d; c++) R[v * d + c] = B[u * d + c]; } return v++; };
        for (let k = s0; k < s1; k++) {
          const e = ord[k], q = iM[e], a = A[q], t = iT[e] * 3, kd = iK[e];
          if (kd === 3) { const I = X[q], S = seen[q]; for (let c = 0; c < 3; c++) { const u = I[t + c]; if (S[u] < 0) { S[u] = put(a, u); touched.push(q, u); } J[j++] = S[u]; } continue; }
          const b = put(a, t); put(a, t + 1); put(a, t + 2); J[j++] = b; J[j++] = b + 1; J[j++] = b + 2;
          if (kd === 1) { put(a, t + 5); J[j++] = b; J[j++] = b + 2; J[j++] = b + 3; } else if (kd === 2) { put(a, t + 4); J[j++] = b; J[j++] = b + 3; J[j++] = b + 1; }
        }
        for (let k = 0; k < touched.length; k += 2) seen[touched[k]][touched[k + 1]] = -1;
        const g = new THREE.BufferGeometry(); O.forEach((R, w) => g.setAttribute(NM[w], new THREE.BufferAttribute(v < nv ? R.slice(0, v * WD[w]) : R, WD[w])));
        g.setIndex(new THREE.BufferAttribute(J, 1)); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mat); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.matrixAutoUpdate = false; m.renderOrder = ro; par.add(m); nM++;
      }
      L.forEach(m => { m.parent.remove(m); m.geometry.dispose(); });
    }
    return nM;
  }

  function buildZurich(scene, tex, opts) {
    const R = rng(1218), N = T.N, ds = T.ds, sStart = T.startS, def = T.def, L = T.len, ZD = ZH_DATA;
    if (!def.dem) { def.dem = ZD.dem; def.lc = ZD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: (x, z) => Math.max(nrGround(x, z), LAKE), props: [], farClip: true, ownTex: [], winMaps: [] };
    // the night's street lamps (js/render.js floodlights): a warmer light, its pool on the road by the
    // lamp's own post (off: 0.8 of the half width from the middle, not in mid-road), a little wider and softer
    out.floodLook = { col: 0xffbf78, w: 3.7, k: 0.9, off: 0.8 };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => ((s - sStart) % L + L) % L, sAt = (d) => ((sStart + d) % L + L) % L;
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    // the drawing order inside the world (lapOrder; the cars stay at 0, the road's decals begin at 0.25): the houses first, then what
    // stands by the road, the road, the ground and the water last: what a house hides is not shaded
    const ORD = new Map([[matV, [0.05, 128]]]), ordM = (m, ro, sec) => { ORD.set(m, [ro, sec || 128]); return m; };
    // the night in a town: the street lamps' and shop fronts' warm light on the paving and on the lower floors (nightLit: k its strength; mode 1 a
    // facade, falling off floor by floor, 2 the ground, weaker on grass), and the lamps on the water, on the paving and round their lanterns (NL, the
    // night mesh below). Both come on with the windows (out.nightK from Render's litWindows: 0 by day, when nothing of it shows), no light of three.js
    const uCity = { value: 0 }, NL = []; let nightM = null;
    out.nightK = (k) => { uCity.value = k; if (nightM) nightM.visible = k > 0.02; };
    // (the ground's one material: its picture's four surfaces, zhSurf's pave chooses between them)
    const turf = (m) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec4 zhP = texture2D( map, vUv );'); }; m.customProgramCacheKey = () => 'zhTurf'; return m; };
    const nightLit = (m, k, mode) => { const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.uCity = uCity;
        const f = mode === 1 ? 'exp( - max( vUv.y, 0.0 ) * 0.5 )' : mode === 2 ? 'mix( 1.0, 0.4, smoothstep( 0.0, 0.08, diffuseColor.g - diffuseColor.r ) )' : '1.0';
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCity;').replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.7, 0.4 ) * ( uCity * ' + k.toFixed(3) + ' * ' + f + ' );' +
          (mode === 3 ? '\nif ( vUv.y > ' + gRow(4)[0].toFixed(4) + ' && vUv.y < ' + gRow(4)[1].toFixed(4) + ' ) { vec4 cw = texture2D( map, vUv ); totalEmissiveRadiance += vec3( 1.0, 0.76, 0.46 ) * ( 0.36 * uCity * smoothstep( 0.05, 0.13, cw.b - cw.r ) ); }' : '')); };   // (3: the ground floors; the station's great windows all lit from its hall)
      m.customProgramCacheKey = () => key + '|city' + k + (mode || 0); return m; };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) }, uA: { value: new THREE.Vector4(0, 0, -1e6, 1) }, uB: { value: new THREE.Vector4(0, 0, -1e6, 1) } };   // (hjCutMat: what of a building hides the car or the road just ahead of it on the screen fades)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    const eh = new Map(), EHC = 32;   // what keeps the trees off (the buildings, the start, the landmarks), hashed circles
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- the water (the Limmat, the lake, the moat): a 2 m mask of OSM's rings and the distance to their edges (+ on the water) ---- */
    const DM = ZD.dem, MC = 2, MX0 = DM.x0, MZ0 = DM.z0, MNX = Math.ceil(DM.nx * DM.cell / MC), MNZ = Math.ceil(DM.nz * DM.cell / MC), mask = new Uint8Array(MNX * MNZ);
    const RINGS = ZD.water.map(([nm, fl]) => flat2(fl));
    for (const pts of RINGS) for (let j = 0; j < MNZ; j++) {   // (each ring filled on its own: the Limmat's and the lake's overlap stays water)
      const z = MZ0 + (j + 0.5) * MC, xs = [];
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xa, za] = pts[a], [xb, zb] = pts[b]; if ((za > z) !== (zb > z)) xs.push(xa + (z - za) / (zb - za) * (xb - xa)); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k] - MX0) / MC - 0.5)), i1 = Math.min(MNX - 1, Math.floor((xs[k + 1] - MX0) / MC - 0.5)); for (let i = i0; i <= i1; i++) mask[j * MNX + i] = 1; }
    }
    const isWater = (x, z) => { const i = Math.floor((x - MX0) / MC), j = Math.floor((z - MZ0) / MC); return i >= 0 && j >= 0 && i < MNX && j < MNZ ? mask[j * MNX + i] === 1 : nrDem(x, z) < LAKE - 0.5; };
    const ED = [], CH = 32, chash = new Map();   // the shore edges (an edge with water on both sides is no shore: where the river meets the lake)
    for (const pts of RINGS) for (let k = 0; k < pts.length; k++) { const [ex, ez] = pts[k], [fx, fz] = pts[(k + 1) % pts.length], el = Math.hypot(fx - ex, fz - ez), ne = el > 80 ? Math.ceil(el / 24) : 1; if (el < 0.05 || el > 400) continue;
      for (let q = 0; q < ne; q++) {   // (a long straight quay in pieces; over 400 m only the lines that close the rings far out)
      const ax = ex + (fx - ex) * q / ne, az = ez + (fz - ez) * q / ne, bx = ex + (fx - ex) * (q + 1) / ne, bz = ez + (fz - ez) * (q + 1) / ne, len = el / ne;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, nx = -(bz - az) / len, nz = (bx - ax) / len;
      const w1 = isWater(mx + nx * 3, mz + nz * 3), w2 = isWater(mx - nx * 3, mz - nz * 3); if (w1 === w2) continue;
      ED.push([ax, az, bx, bz, w1 ? -1 : 1]); } }   // (the last: the land's side along the normal, +1 = +n)
    ED.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    const edgeD = (x, z) => {
      let bd = 1e9; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = chash.get(i + ',' + j); if (!Lc) continue;
        for (const k of Lc) { const [ax, az, bx, bz] = ED[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < bd) bd = d; } }
      return Math.min(bd, 120); };
    const seaD = (x, z) => edgeD(x, z) * (isWater(x, z) ? 1 : -1);
    // the road on its bridges (the Walchebrücke over the Limmat, the Quaibrücke where it leaves the lake): the ground under them the water's floor
    // (OSM's bridge is the way's own; where the game's rounded line crosses the water beside it, the span is carried on, up to 60 m, to dry land)
    const wetS = (s) => { const i = T.idx(s); for (const o of [-T.bl[i] - 1, 0, T.br[i] + 1]) if (isWater(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o)) return true; return false; };
    const BR = (ZD.bridges || []).filter(([a, b]) => b - a > 20).map(([a, b]) => { let s0 = sAt(a), s1 = s0 + (b - a); const a0 = s0, b0 = s1;
      while (s0 > a0 - 60 && wetS(s0 - 1)) s0 -= 1; while (s1 < b0 + 60 && wetS(s1 + 1)) s1 += 1; return [s0, s1]; });
    const BRC = BR.map(([a, b]) => { const i = T.idx((a + b) / 2); return [T.px[i], T.pz[i], ((b - a) / 2 + 40) ** 2]; });
    const onBridgeS = (s) => { for (const [a, b] of BR) if (s > a - 6 && s < b + 6) return true; return false; };
    const underBridge = (n) => n.i >= 0 && n.dd <= 30 && onBridgeS(n.i * ds);
    // one deck as in the town: OSM draws the Quaibrücke and the Walchebrücke as several ways side by side (the other carriageway, the cycle lanes,
    // the pavements); those that run along the race's bridge (most of their length within 30 m of it, on its span) go into the race's own deck,
    // which is widened to their outer edge (deckL / deckR: the deck's edge from the centre line, per sample), with one parapet on each outer side
    // (cwL / cwR: the outer edge of another carriageway merged into the deck, from the centre line: the road's asphalt runs on out to it)
    const deckL = new Float32Array(N), deckR = new Float32Array(N), cwL = new Float32Array(N), cwR = new Float32Array(N), merged = new Set();
    for (const [a, b] of BR) for (let s = a - 8; s <= b + 8.01; s += ds * 0.5) { const i = T.idx(s); deckL[i] = T.bl[i] + 3.0; deckR[i] = T.br[i] + 3.0; }
    ZD.roads.forEach(([hw, lanes, wd, brg, fl], k) => {
      if (!brg || !BR.length) return; const pts = flat2(fl); if (pts.length < 2) return;
      const foot = /foot|path|cycle|steps/.test(hw), W = parseFloat(wd) || ((parseInt(lanes) || 0) * 3.2 + 0.6) || (foot ? 3 : 7), hits = [];
      let n = 0;
      for (let q = 0; q + 1 < pts.length; q++) { const [ax, az] = pts[q], [bx, bz] = pts[q + 1], len = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(len));
        for (let t = 0; t <= m; t++) { const x = ax + (bx - ax) * t / m, z = az + (bz - az) * t / m, nn = nrNear(x, z); n++;
          if (nn.i >= 0 && Math.abs(nn.lat) < 30 && onBridgeS(nn.i * ds)) hits.push([nn.i, nn.lat]); } }
      if (hits.length < n * 0.6) return;
      merged.add(k);
      for (const [i, lat] of hits) { const e = Math.abs(lat) + W / 2 + 0.6; if (lat > 0) deckR[i] = Math.max(deckR[i], e); else deckL[i] = Math.max(deckL[i], e);
        if (!foot) { if (lat > 0) cwR[i] = Math.max(cwR[i], e - 0.6); else cwL[i] = Math.max(cwL[i], e - 0.6); } }
    });
    for (const D of [deckL, deckR, cwL, cwR]) for (const [a, b] of BR) {   // (the gaps between the hits filled: the widest within ±5 samples, then smoothed)
      const ii = []; for (let s = a - 8; s <= b + 8.01; s += ds) ii.push(T.idx(s));
      const v = ii.map((i, k) => { let m = 0; for (let q = Math.max(0, k - 5); q <= Math.min(ii.length - 1, k + 5); q++) m = Math.max(m, D[ii[q]]); return m; });
      ii.forEach((i, k) => { let s = 0, c = 0; for (let q = Math.max(0, k - 2); q <= Math.min(ii.length - 1, k + 2); q++) { s += v[q]; c++; } D[i] = s / c; });
    }
    // the race's lamps by the road at night (js/render.js floodlights, every 30 m by turns left and right): where a house stands in the usual place,
    // nearer the barrier or on the other side of the road
    const lampPole = (k, i) => { const s0 = k % 2 ? 1 : -1; let d0 = 0;
      for (const s of [s0, -s0]) { const e = Math.max(T.w, Math.min(s > 0 ? T.br[i] : T.bl[i], T.w + 6)); if (s === s0) { d0 = s * (e + 1.2); if (onBridgeS(i * ds)) break; }
        for (const a of [1.2, 0.8, 0.45]) { const d = s * (e + a), x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d; if (!inBld(x, z) && !inBld(x + 0.6, z) && !inBld(x - 0.6, z) && !inBld(x, z + 0.6) && !inBld(x, z - 0.6)) {
          let w = 0; for (const o of [0.8, 1.4, 2, 2.6]) if (inBld(x + T.nx[i] * s * o, z + T.nz[i] * s * o)) { w = o; break; } return [s, d, w ? 1.6 + w * 1.2 : 5.5]; } } }   // (by a wall a smaller glow: a full one would end on it in a hard line)
      return [s0, d0]; };
    out.floodLook.pole = lampPole;
    const inDeck = (n) => underBridge(n) && n.lat > -(deckL[n.i] + 1.0) && n.lat < deckR[n.i] + 1.0;   // (under the widened deck, its edges and a metre)
    P.pad = (x, z, h) => { if (isWater(x, z)) h = Math.min(h, LAKE - 1.8 - Math.min(edgeD(x, z), 40) * 0.04); return h; };
    const deckH = (x, z) => { for (const [bx, bz, r2] of BRC) if ((x - bx) ** 2 + (z - bz) ** 2 < r2) { const n = nrNear(x, z); if (!underBridge(n)) return null; const i = n.i, lat = n.lat, hn = n.hn;
      return lat > -(Math.max(T.bl[i] + 1.2, deckL[i])) && lat < Math.max(T.br[i] + 1.2, deckR[i]) ? hn - 0.05 : null; } return null; };
    const groundH = (x, z) => { const g = nrGround(x, z), d = BRC.length ? deckH(x, z) : null; return d != null ? Math.max(g, d) : g; };
    // (on a bridge the lamps' pools of light end at the deck's edges: nothing lit in the air over the water)
    out.floodLook.at = (i, sd) => { if (!onBridgeS(i * ds)) return null; const L = deckL[i], R = deckR[i], w = Math.min(T.w * out.floodLook.w, (L + R) * 0.98), r = w / 2; return [clamp(sd * T.w * out.floodLook.off, r - L, R - r), w]; };
    out.groundH = groundH; out.camFloor = (x, z) => Math.max(groundH(x, z), LAKE);
    // the ground's colours. Which surface the ground has that OSM maps as neither street nor pavement: that of its nearest footway or pedestrian area
    // within 24 m (an estimate: in the town the pavement runs on to the houses), else asphalt; among the hill's houses, off the footways, their
    // gardens (an estimate too); the lawns of the parks and under the limes by the land cover
    const sideL = (x, z) => { const n = nrNear(x, z); return n.i >= 0 && n.lat < 0 && n.dd < 22; };
    const GCOL = [[0.75, 0.755, 0.77], [0.62, 0.59, 0.545], [0.8, 0.79, 0.755], [0.8, 0.8, 0.785], [0.78, 0.72, 0.6]]; let sfK = null, sfD, sfG;
    const sfMap = () => {
      const M = G.nx * G.nz, foot = (ZD.side && ZD.side.foot) || [], DQ = (ZD.fac && ZD.fac.q) || ''; sfK = new Uint8Array(M); sfD = new Float32Array(M).fill(24); sfG = new Uint8Array(M);
      const near = (x, z, R, f) => { const a = (x - G.x0) / NRC, b = (z - G.z0) / NRC, n = Math.ceil(R / NRC), a0 = Math.round(a), b0 = Math.round(b);
        for (let j = Math.max(0, b0 - n); j <= Math.min(G.nz - 1, b0 + n); j++) for (let i = Math.max(0, a0 - n); i <= Math.min(G.nx - 1, a0 + n); i++) f(j * G.nx + i, Math.hypot(i - a, j - b) * NRC); };
      for (const [kd, , sf, pf] of foot) { if (kd === 2) continue; const p = flat2(pf);
        for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
          for (let t = 0; t < m; t++) near(lerp(ax, bx, t / m), lerp(az, bz, t / m), 24, (q, d) => { if (d < sfD[q]) { sfD[q] = d; sfK[q] = sf; } }); } }
      for (const [sf, pf] of (ZD.side && ZD.side.ped) || []) { const p = flat2(pf); if (p.length < 3) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        near((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + NRC, (q) => { if (inPoly(p, G.x0 + (q % G.nx) * NRC, G.z0 + Math.floor(q / G.nx) * NRC)) { sfD[q] = 0; sfK[q] = sf; } }); }
      ZD.bld.forEach(([x, z, L, W, , , kind], n) => { if (DQ[n] === '5' && (kind === 0 || kind === 4 || kind === 9)) near(x, z, Math.max(L, W) / 2 + 12, (q) => { sfG[q] = 1; }); });
    };
    P.colFn = (x, z, ny, dd, cov, o) => {
      if (!sfK) sfMap();
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), pk = nrLCf(x, z, 2), se = nrLCf(x, z, 3), k = clamp(Math.round((z - G.z0) / NRC), 0, G.nz - 1) * G.nx + clamp(Math.round((x - G.x0) / NRC), 0, G.nx - 1), c = GCOL[sfK[k]], t0 = 0.96 + m * 0.08;
      let r = c[0] * t0, g = c[1] * t0, b = c[2] * t0;
      if (x > -48 && x < 26 && z > -145 && z < 16 && sideL(x, z)) { r = 0.67 * t0; g = 0.675 * t0; b = 0.635 * t0; }   // (between the square's slabs and the cycle track along the race's road: its stone's grey)
      const gr = Math.max(clamp(pk * 0.9 + fo * 0.6 - se * 0.3, 0, 1) * (1 - clamp(cov, 0, 1) * 0.4), sfG[k] ? sstep(3, 8, sfD[k]) * 0.92 : 0) * (dd < 6 ? sstep(1, 6, dd) : 1);
      r = lerp(r, 0.46 + m * 0.08, gr); g = lerp(g, 0.6 + m * 0.06, gr); b = lerp(b, 0.32 + q * 0.02, gr);
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gTex = ownTex(zhPaveTex()), gMat = zhSurf(nightLit(turf(new THREE.MeshLambertMaterial({ map: gTex, vertexColors: true })), 0.13, 2), 'pave');
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    // a side street's half width: OSM's width, else its lanes, else its class's
    const CLW = { primary: 12, primary_link: 7, secondary: 10, secondary_link: 6.5, tertiary: 8, tertiary_link: 6, unclassified: 6, residential: 6.5, living_street: 5, service: 3.6, pedestrian: 6, track: 3 };
    const streetW = (hw, lanes, wd) => { const ln = parseInt(lanes) || 0; return (parseFloat(wd) || (ln ? ln * 3.2 + (ln > 1 ? 0.4 : 0.6) : CLW[hw] || 6)) / 2; };

    /* ---- the road: asphalt in sections; on its edges the town's granite kerb and sett gutter (none across the mouth of a street that meets
       it); the lane lines as OSM's lanes, in Swiss practice (white, dashed 3 m / 6 m, solid between the two directions of a road of four lanes
       or a divided one; a cycle lane's line and a bus lane's yellow); OSM's marked crossings, yellow bars along the road; the trams' grooved
       rails, metre gauge, where OSM's tracks run (all flush with the asphalt: only drawn) ---- */
    const aMat = zhSurf(nightLit(new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }), 0.13), 'asph'); out.asphaltMat = aMat; out.wearBare = () => true; ordM(aMat, 0.1); ordM(gMat, 0.2);
    const lMat = ordM(zhSurf(nightLit(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.13), 'line'), 0.12);
    const RC = 128, tileL = 8, secT = new Float32Array(N);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 30 + Math.floor(crH(k, 3, 41) * 50), t = 0.9 + crH(k, 5, 41) * 0.14; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.8 - 0.1 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    const PtF = (s, o, y) => { const f = (((s % L) + L) % L) / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), a = Pt(i, o, y), b = Pt(j, o, y);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    // the tram's tracks (ZD.tram): per sample its span's track centres, + right of the race (by default the two tracks at +-1.5 m)
    const TRK = [], tramI = new Uint8Array(N);
    for (const [a, b, ...oo] of (ZD.tram || [])) { const k = TRK.push(oo.length ? oo : [-1.5, 1.5]); for (let d = a; d <= b; d += ds * 0.5) tramI[T.idx(sAt(d))] = k; }
    const tracksAt = (i) => (tramI[i] ? TRK[tramI[i] - 1] : null);
    // the crossings (ZD.cross; 3 m deep, 4 m on a road of four lanes) and the lanes (ZD.lanes) per sample
    const laneI = new Int16Array(N).fill(-1); (ZD.lanes || []).forEach(([a, b], k) => { for (let d = a; d < b; d += ds * 0.5) laneI[T.idx(sAt(d))] = k; });
    const lanesN = (i) => (laneI[i] >= 0 ? ZD.lanes[laneI[i]][2] + ZD.lanes[laneI[i]][3] : 0);
    const CRS = (ZD.cross || []).map(sAt), crossI = new Uint8Array(N);
    for (const s of CRS) { const m = Math.ceil(3.5 / ds); for (let q = -m; q <= m; q++) crossI[(T.idx(s) + q + N) % N] = 1; }   // (the lane lines stop short of a crossing)
    // the lines at a sample: [offset, kind] (0 white dashed, 1 white solid, 2 yellow dashed: a cycle lane, 3 yellow solid: a bus lane); the lanes
    // spread over the race's width (no lane under 2.75 m: the lanes of the widest roads fewer), none on the tram's tracks
    const lineSet = (i) => {
      const k = laneI[i]; if (k < 0 || crossI[i]) return [];
      const w = T.wAt(i), f = ZD.lanes[k][4], all = ZD.lanes[k][2] + ZD.lanes[k][3], ls = []; let nl = ZD.lanes[k][2], nr = ZD.lanes[k][3], a = -w, b = w;
      if (f & 1) { a += 1.5; ls.push([a, 2]); } if (f & 2) { b -= 1.5; ls.push([b, 2]); }   // (a cycle lane 1.5 m wide from the kerb)
      while (nl + nr > Math.max(1, Math.floor((b - a) / 2.75))) { if (nr >= nl) nr--; else nl--; }
      const n = nl + nr; for (let q = 1; q < n; q++) ls.push([a + (b - a) * q / n, q === nl ? (all >= 4 || f & 16 ? 1 : 0) : (f & 4 && q === 1 ? 3 : 0)]);
      const tc = tracksAt(i); return tc ? ls.filter(([o]) => tc.every(c => Math.abs(o - c) > 1.9)) : ls;
    };
    const LS = []; for (let i = 0; i < N; i++) LS.push(lineSet(i));
    const LCOL = [[0.9, 0.9, 0.87], [0.9, 0.9, 0.87], [0.9, 0.76, 0.16], [0.9, 0.76, 0.16]], LDASH = [[9, 3], null, [3, 1.5], null];   // (period, dash: m)
    // the kerbs: none across the mouth of a street that meets the race (OSM's streets; at a service road's or a pedestrian area's a lowered kerb runs on)
    const kerbOff = [new Uint8Array(N), new Uint8Array(N)];
    for (const [hw, lanes, wd, brg, fl] of ZD.roads) {
      if (brg || /foot|path|cycle|steps|bridleway|service|pedestrian|track/.test(hw)) continue;
      const pts = flat2(fl), W = streetW(hw, lanes, wd);
      for (let k = 0; k + 1 < pts.length; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.1) continue;
        const tx = (bx - ax) / len, tz = (bz - az) / len;
        for (let t = 0; t <= len; t += 1) { const nn = nrNear(ax + tx * t, az + tz * t), i = nn.i, lat = nn.lat; if (i < 0 || nn.dd > 2 || Math.abs(lat) < T.wAt(i) - 0.5) continue;
          const ca = Math.abs(tx * T.tx[i] + tz * T.tz[i]); if (ca > 0.8) continue;   // (a street along the race, beside it: the kerb between them)
          const m = Math.ceil((W / Math.max(0.5, Math.sqrt(1 - ca * ca)) + 3) / ds), ko = kerbOff[lat > 0 ? 1 : 0];
          for (let q = -m; q <= m; q++) ko[(i + q + N) % N] = 1; }
      }
    }
    for (let i = 0; i < N; i++) { const w = T.wAt(i), tc = tracksAt(i);   // (nor where the tram's tracks run by the edge, or another carriageway on the bridge beyond it: one road)
      for (const sd of [0, 1]) if ((tc && tc.some(c => (sd ? c : -c) > w - 2.2)) || (sd ? cwR[i] - T.br[i] : cwL[i] - T.bl[i]) > 2) kerbOff[sd][i] = 1; }
    const GRAN = [0.72, 0.71, 0.68], FACE = [0.36, 0.36, 0.35], SETT = [0.47, 0.46, 0.44], STEEL = [0.77, 0.76, 0.73], GROOVE = [0.09, 0.09, 0.09], SEAL = [0.15, 0.15, 0.155], YEL = [0.92, 0.78, 0.16];
    const KC = [GRAN, GRAN, FACE, FACE, SETT, SETT], KO = [-0.1, 0.12, 0.12, 0.16, 0.16, 0.46];   // (from the edge in: the granite top, its face's shadow, the gutter of setts)
    const quad = (g, a0, a1, b0, b1, c) => { const r0 = g.row([a0, a1], [c, c]), r1 = g.row([b0, b1], [c, c]); g.link(r0, r1, 0, 1); };
    // strips along the race, a row of points per sample: the samples between which everything lies in one line (1 cm sideways, 5 mm in height) make one
    // piece, 40 m at most. add(null): a gap; key: the strip breaks where it changes
    const strips = (g) => { let run = [], cols = null, key = 0;
      const fits = (p) => { const a = run[0]; for (let e = 0; e < p.length; e++) { const A = a[e], B = p[e], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l2 = dx * dx + dz * dz; if (l2 > 1600) return false;
        for (let k = 1; k < run.length; k++) { const M = run[k][e], mx = M[0] - A[0], mz = M[2] - A[2], u = (mx * dx + mz * dz) / l2; if (Math.abs(mx * dz - mz * dx) > 0.01 * Math.sqrt(l2) || Math.abs(M[1] - A[1] - dy * u) > 0.005) return false; } } return true; };
      const flush = () => { if (run.length > 1) { const r0 = g.row(run[0], cols), r1 = g.row(run[run.length - 1], cols); for (let k = 0; k < cols.length; k += 2) g.link(r0, r1, k, k + 1); } };
      const add = (p, c, k) => { if (!p) { flush(); run = []; return; } if (run.length && (k !== key || p.length !== run[0].length)) { flush(); run = []; } else if (run.length > 1 && !fits(p)) { flush(); run = [run[run.length - 1]]; } run.push(p); cols = c; key = k; };
      return { add, flush: () => { flush(); run = []; } }; };
    const KR = KC.slice().reverse();
    const roadG = [];   // (a chunk's asphalt: drawn with its asphalt pavements in one piece, added with the verges below)
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB(true), gl = new RB(), kerbS = [strips(gl), strips(gl)], railS = strips(gl); let pr = -1; roadG.push(gr);
      for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
        const i = ii % N, w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = ii * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        for (const sd of [0, 1]) kerbS[sd].add(kerbOff[sd][i] ? null : sd ? KO.map(o => Pt(i, w - o, 0.034)).reverse() : KO.map(o => Pt(i, -w + o, 0.034)), sd ? KR : KC, 0);
        const tc = tracksAt(i);
        if (tc) { const rp = [], rcs = [];
          for (const c of tc) for (const [o, col] of [[-0.64, SEAL], [-0.565, SEAL], [-0.565, STEEL], [-0.495, STEEL], [-0.495, GROOVE], [-0.41, SEAL], [0.41, SEAL], [0.495, GROOVE], [0.495, STEEL], [0.565, STEEL], [0.565, SEAL], [0.64, SEAL]]) { rp.push(Pt(i, c + o, 0.046)); rcs.push(col); }
          railS.add(rp, rcs, tramI[i]); } else railS.add(null);
        if (ii < Math.min(c0 + RC, N)) {   // the lane lines from this sample to the next (a line whose place changes there breaks off)
          const j = (ii + 1) % N, A = LS[i], B = LS[j], u = ii * ds;
          if (A.length === B.length) for (let q = 0; q < A.length; q++) { const [oa, ka] = A[q], [ob, kb] = B[q]; if (ka !== kb) continue;
            const P = (f, d) => { const a = Pt(i, oa + d, 0.034), b = Pt(j, ob + d, 0.034); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
            const piece = (f0, f1) => quad(gl, P(f0, -0.06), P(f0, 0.06), P(f1, -0.06), P(f1, 0.06), LCOL[ka]), dsh = LDASH[ka];
            if (!dsh) { piece(0, 1); continue; }
            for (let x = Math.floor(u / dsh[0]) * dsh[0]; x < u + ds; x += dsh[0]) { const e0 = Math.max(x, u), e1 = Math.min(x + dsh[1], u + ds); if (e1 > e0) piece((e0 - u) / ds, (e1 - u) / ds); }
          }
        }
      }
      kerbS[0].flush(); kerbS[1].flush(); railS.flush();
      for (const s of CRS) { const i = T.idx(s); if (i < c0 || i >= c0 + RC) continue;   // the crossings: bars of 0.5 m, 0.5 m apart, across the road
        const w = T.wAt(i), D = lanesN(i) >= 4 ? 4 : 3, nb = Math.floor(2 * w - 0.5);
        for (let q = 0; q < nb; q++) { const o = -(nb - 0.5) / 2 + q; quad(gl, PtF(s - D / 2, o, 0.034), PtF(s - D / 2, o + 0.5, 0.034), PtF(s + D / 2, o, 0.034), PtF(s + D / 2, o + 0.5, 0.034), YEL); } }
      addM(gl, lMat);
    }
    {   // the chequered line on the Utoquai
      const gq = new GB(true), i = T.startIdx, w = T.wAt(i), uM = Math.round(w * 2 / 0.8) / 16, HYp = (p) => T.hy[p[3]];
      const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br): the concrete blocks of a street race, 2 m each in two greys, red and white on the bends; the catch
       fence over them all the way round ---- */
    const rMat = ordM(zhSurf(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'wall'), 0.04);
    const CON = [0.74, 0.74, 0.72], COND = [0.58, 0.58, 0.57], RED = [0.78, 0.18, 0.16], WHT = [0.92, 0.92, 0.9];
    const bend = new Uint8Array(N); for (let i = 0; i < N; i++) { const a = T.hd[i], b = T.hd[(i + 4) % N]; let d = Math.abs(b - a); if (d > Math.PI) d = TAU - d; if (d > 0.22) for (let k = -6; k <= 10; k++) bend[(i + k + N) % N] = 1; }
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (let ii = c0; ii < Math.min(c0 + RC, N); ii++) {
        const i = ii % N, j = (ii + 1) % N, s0 = ii * ds, blk = Math.floor(s0 / 2) % 2, bi = side > 0 ? T.br[i] : T.bl[i], bj = side > 0 ? T.br[j] : T.bl[j];
        const top = bend[i] ? (blk ? RED : WHT) : (blk ? CON : CON.map(v => v * 0.93)), face = bend[i] ? top : (blk ? COND : COND.map(v => v * 0.95));
        let p = [Pt(i, side * (bi + 0.1), -0.4), Pt(i, side * (bi + 0.1), 0.82), Pt(i, side * (bi + 0.6), 0.82)], q = [Pt(j, side * (bj + 0.1), -0.4), Pt(j, side * (bj + 0.1), 0.82), Pt(j, side * (bj + 0.6), 0.82)];
        if (side < 0) { p = p.reverse(); q = q.reverse(); }
        const c = side < 0 ? [top, face, face] : [face, face, top];
        const ra = gr.row(p, c), rb = gr.row(q, c); gr.link(ra, rb, 0, 2);
      }
      addM(gr, rMat, true);
    }
    {
      const fMat = ordM(new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0.06);
      for (let c0 = 0; c0 < N; c0 += RC) { const gf = new RB(true);
        for (const side of [-1, 1]) { let pr = -1;
          for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) { const i = ii % N, bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.35), acc = ii * ds;
            let p = [Pt(i, o, 0.8), Pt(i, o, 3.4)]; if (side < 0) p = p.reverse();
            const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; } }
        addM(gf, fMat); }
    }

    /* ---- the verges between the asphalt, the blocks and the pavements (paving, lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.6, 0.0], lift(Math.max(w + 0.9, bar - 0.2), 0.0), lift(bar + 0.8, 0.0), lift(bar + 3.0, -0.12)];
    };

    const scen = new Chunks(256), scenN = new Chunks(256), scenW = LOD.tier === 0 ? scenN : scen;   // (scenN: the small street furniture, casting no shadow: from the chase camera's height it would be a speck; scenW: the tram's poles and wires, with it on NIZKA)
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.5 });
    let nAttW = 0, nFar = 0;
    let nBld = 0, nPolyR = 0, nFitR = 0, nMark = 0, nCan = 0, nEnd = 0; const CAN = new Set((ZD.street && ZD.street.canopy) || []);

    /* ---- the quays: stone walls along the Limmat and the lake within ~110 m of the road, a paved strip behind them over the terrain's slope ---- */
    let nQuay = 0; const quayE = [], quayStrips = [];   // (the paving behind the quay walls: built with the terrain tiles, in their colours)
    {
      const st = [0.7, 0.67, 0.6], stD = [0.56, 0.53, 0.48], cop = [0.8, 0.78, 0.74], gq = new Chunks(256);
      // (near a bridge the edges are cut into pieces of ~4 m: those under its deck only up to the deck)
      const nearBr = (x, z) => BRC.some(([cx, cz, r2]) => (x - cx) ** 2 + (z - cz) ** 2 < r2);
      // (at a joint of two edges the paving and the wall's foot turn along the mean of their normals: no wedge of water between the strips of a curved quay)
      const jN = new Map(), jK = (x, z) => Math.round(x * 10) + ',' + Math.round(z * 10);
      for (const [ex, ez, fx, fz, ls] of ED) { const l = Math.hypot(fx - ex, fz - ez); if (l < 1e-6) continue; const nx = -(fz - ez) / l * ls, nz = (fx - ex) / l * ls;
        for (const k of [jK(ex, ez), jK(fx, fz)]) { const v = jN.get(k); if (v) { v[0] += nx; v[1] += nz; v[2]++; } else jN.set(k, [nx, nz, 1]); } }
      const jn = (x, z, nx, nz) => { const v = jN.get(jK(x, z)), l = v ? Math.hypot(v[0], v[1]) : 0; if (l < 0.3) return [nx, nz, nx, nz, true];
        const ux = v[0] / l, uz = v[1] / l, c = Math.max(0.6, ux * nx + uz * nz); return [ux / c, uz / c, ux, uz, v[2] < 2]; };   // (.., the mean itself; an open end)
      for (const [ex, ez, fx, fz, ls] of ED) {
        if (nrDist((ex + fx) / 2, (ez + fz) / 2) > 110 + Math.hypot(fx - ex, fz - ez) / 2) continue;
        const np = nearBr(ex, ez) || nearBr(fx, fz) || nearBr((ex + fx) / 2, (ez + fz) / 2) ? Math.max(1, Math.ceil(Math.hypot(fx - ex, fz - ez) / 4)) : 1;
        for (let q = 0; q < np; q++) {
        const ax = ex + (fx - ex) * q / np, az = ez + (fz - ez) * q / np, bx = ex + (fx - ex) * (q + 1) / np, bz = ez + (fz - ez) * (q + 1) / np;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (nrDist(mx, mz) > 110) continue;
        const nm = nrNear(mx, mz); if (underBridge(nm) && nm.dd < 2) continue;
        const len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len * ls, nz = (bx - ax) / len * ls;   // (n toward the land)
        // under a bridge's deck the wall runs on as its abutment, up to the deck's underside (no parapet; its paving under the deck, out to its end)
        quayE.push([ax, az, nx, nz, bx, bz]);
        const ndd = nm.i >= 0 ? nm.dd : 99, under = inDeck(nm), cap = under ? T.hy[nm.i] - 1.45 : 1e9;
        const yl = (x, z, ux, uz) => Math.min(cap, Math.max(1.0, nrGround(x + ux * 9, z + uz * 9)) + 0.04);
        // (the heights at a joint by the joint's own normal: the same for both its edges, the top of a curved quay without steps)
        const [nax, naz, uax, uaz, oa] = q === 0 ? jn(ax, az, nx, nz) : [nx, nz, nx, nz, false], [nbx, nbz, ubx, ubz, ob] = q === np - 1 ? jn(bx, bz, nx, nz) : [nx, nz, nx, nz, false];
        const ya = yl(ax, az, uax, uaz), yb = yl(bx, bz, ubx, ubz), g = gq.get(mx, mz);
        const ia = [ax - nax * 0.4, az - naz * 0.4], ib = [bx - nbx * 0.4, bz - nbz * 0.4], inside = [mx + nx * 4, -5, mz + nz * 4];
        g.quadO([ia[0], -2.2, ia[1]], [ib[0], -2.2, ib[1]], [ib[0], yb, ib[1]], [ia[0], ya, ia[1]], vary(stD, R, 0.04), inside, null, [stD, stD, st, st]);
        // (the strip stops short of the road, unless it lies well under it: by a bridge's end the road climbs to its deck, and the strip runs on
        // under the verges to the deck, with no gap down to the water between them; nrNear's answer is one shared object: read it at once)
        const wOf = (x, z, ux, uz, y) => { let n = nrNear(x, z); const dd = n.dd, low = n.i >= 0 && y < n.hn - 0.25; n = nrNear(x + ux * 9, z + uz * 9); return low && (n.i < 0 || y < n.hn - 0.25) ? 9 : clamp(Math.min(9, dd - 0.8), 0, 9); };
        const wA = wOf(ax, az, nax, naz, ya), wB = wOf(bx, bz, nbx, nbz, yb);
        if (wA > 0.5 || wB > 0.5) { const q4 = [[ia[0], ya, ia[1]], [ia[0] + nax * wA, ya, ia[1] + naz * wA], [ib[0] + nbx * wB, yb, ib[1] + nbz * wB], [ib[0], yb, ib[1]]];   // (in the ground's own paving and colour)
          quayStrips.push(q4); }
        if (under || ndd < 0.6) { nQuay++; continue; }   // (nor where the road's own wall stands on the quay)
        { // a low parapet, mitred at the joints, its top along the quay's slope
          const PA = (o, h) => [ax + nax * o, ya + h, az + naz * o], PB = (o, h) => [bx + nbx * o, yb + h, bz + nbz * o], inn = [mx - nx * 0.2, (ya + yb) / 2 + 0.3, mz - nz * 0.2];
          g.quadO(PA(-0.45, -0.05), PB(-0.45, -0.05), PB(-0.45, 0.7), PA(-0.45, 0.7), stD, inn); g.quadO(PA(0.05, -0.05), PB(0.05, -0.05), PB(0.05, 0.7), PA(0.05, 0.7), stD, inn);
          g.quadUp(PA(-0.45, 0.7), PB(-0.45, 0.7), PB(0.05, 0.7), PA(0.05, 0.7), [cop, cop, cop, cop]);
          if (oa || np > 1 && q === 0) g.quadO(PA(-0.45, -0.05), PA(0.05, -0.05), PA(0.05, 0.7), PA(-0.45, 0.7), stD, inn); if (ob || np > 1 && q === np - 1) g.quadO(PB(-0.45, -0.05), PB(0.05, -0.05), PB(0.05, 0.7), PB(-0.45, 0.7), stD, inn); }
        nQuay++;
        }
      }
      gq.addTo(root, matV, true, true);
    }

    /* ---- the road's bridges: a stone-grey deck under the road and its verges, piers in the water every ~22 m ---- */
    //     (one deck across the ways OSM draws side by side: the pavement's slabs out to the outer edge, a stone parapet with an iron railing on it)
    let nDeckW = 0;
    for (const [a, b] of BR) {
      const ga = new RB(true), pa = [-1, -1], gd = new RB(), gt = new RB(true), dk = [0.7, 0.68, 0.64], dkD = [0.5, 0.49, 0.47], pv = [0.72, 0.71, 0.68], pvE = [0.64, 0.63, 0.6]; let pr = -1, pt = -1;
      for (let s = a - 3; s <= b + 3.01; s += 2) { const i = T.idx(s), er = deckR[i], el = deckL[i];
        const r = gd.row([Pt(i, er, -0.05), Pt(i, er, -1.4), Pt(i, -el, -1.4), Pt(i, -el, -0.05)], [dk, dkD, dkD, dk]); if (pr >= 0) gd.link(pr, r, 0, 3); pr = r;
        // the pavements' tops beyond the verges (under them where they overlap)
        const bl = T.bl[i] + 0.8, br = T.br[i] + 0.8, tp = [Pt(i, -el, -0.12), Pt(i, -bl, -0.12), Pt(i, br, -0.12), Pt(i, er, -0.12)], t = gt.row(tp, [pvE, pv, pv, pvE], tp.map(p => [p[0] / 14, -p[2] / 14]));
        if (pt >= 0) { gt.link(pt, t, 0, 1); gt.link(pt, t, 2, 3); } pt = t; nDeckW = Math.max(nDeckW, el + er);
        // the other carriageway's asphalt (and the tram's between them), from the race's asphalt out to its kerb, over the verge
        const w = T.wAt(i), ap = [[-cwL[i], -w + 0.02, cwL[i] - T.bl[i] > 2], [w - 0.02, cwR[i], cwR[i] - T.br[i] > 2]], ac = [0.74, 0.74, 0.76];
        ap.forEach(([o0, o1, on], q) => { const r = ga.row([Pt(i, o0, 0.01), Pt(i, o1, 0.01)], [ac, ac], [[o0 / 8, s / 8], [o1 / 8, s / 8]]); if (on && pa[q] >= 0) ga.link(pa[q], r, 0, 1); pa[q] = on ? r : -1; }); }
      addM(gd, rMat, true); addM(gt, gMat); addM(ga, aMat);
      for (let s = a + 11; s < b - 6; s += 22) { const i = T.idx(s), x = T.px[i], z = T.pz[i], top = T.hy[i] - 1.4, mid = (deckR[i] - deckL[i]) / 2;
        box(scen.get(x, z), x + T.nx[i] * mid, -2.4, z + T.nz[i] * mid, 2.2, top + 2.4, (deckL[i] + deckR[i]) * 0.9, T.hd[i], dkD, null, true); }
      // the parapets: a low stone base, the railing's posts every 2 m and its top rail (dark green-grey iron)
      const st = [0.76, 0.74, 0.7], stT = [0.82, 0.8, 0.76], ir = [0.2, 0.25, 0.23];
      for (const side of [-1, 1]) for (let s = a - 2; s < b + 2; s += 2) {
        const i = T.idx(s), j = T.idx(s + 2), oi = side * ((side > 0 ? deckR[i] : deckL[i]) - 0.25), oj = side * ((side > 0 ? deckR[j] : deckL[j]) - 0.25);
        const A = Pt(i, oi, -0.12), B = Pt(j, oj, -0.12), mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2, y = (A[1] + B[1]) / 2, len = Math.hypot(B[0] - A[0], B[2] - A[2]) + 0.04, ang = Math.atan2(B[2] - A[2], B[0] - A[0]), g = scen.get(mx, mz);
        box(g, mx, y - 0.3, mz, len, 0.75, 0.5, ang, st, stT, true);
        box(g, A[0], A[1] + 0.45, A[2], 0.07, 0.65, 0.07, ang, ir, ir);
        box(g, mx, y + 1.08, mz, len, 0.07, 0.09, ang, ir, ir);
      }
    }
    // the other bridges of OSM over the river (the streets and footbridges): a deck along the line, a parapet each side
    ZD.roads.forEach(([hw, , wd, brg, fl], k) => {
      if (!brg || merged.has(k)) return; const pts = flat2(fl); if (pts.length < 2) return;
      if (!pts.some(([x, z]) => isWater(x, z)) && !isWater((pts[0][0] + pts[pts.length - 1][0]) / 2, (pts[0][1] + pts[pts.length - 1][1]) / 2)) return;
      const foot = /foot|path|cycle/.test(hw), W = parseFloat(wd) || (foot ? 4 : 12), y0 = Math.max(1.5, nrGround(...pts[0])), y1 = Math.max(1.5, nrGround(...pts[pts.length - 1]));
      let tot = 0; for (let k = 0; k + 1 < pts.length; k++) tot += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
      let acc = 0;
      for (let k = 0; k + 1 < pts.length; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); acc += len; if (nn.i >= 0 && nn.dd < 1) continue;
        const y = lerp(y0, y1, (acc - len / 2) / (tot || 1)), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz);
        box(g, mx, y - 1.2, mz, len + 0.3, 1.2, W, ang, [0.56, 0.55, 0.53], [0.44, 0.43, 0.42]);
        for (const sd of [-1, 1]) box(g, mx - Math.sin(ang) * sd * W / 2, y, mz + Math.cos(ang) * sd * W / 2, len + 0.3, 1.0, 0.35, ang, [0.66, 0.65, 0.62], null, true);
        if (isWater(mx, mz) && crH(mx, mz, 3) < 0.5) box(g, mx, -2.4, mz, 2, y + 1.2, W * 0.8, ang, [0.52, 0.51, 0.49], null, true);
      }
    });

    const flC = new Chunks(256, true), facC = new Chunks(256, true), roofs = new Chunks(256, true), rget = (x, z) => { const g = roofs.get(x, z); g.dUV = ZRW; return g; };   // (the walls with windows: tex.facade's, with shutters; the roofs)
    const FA = new Chunks(256, true), FH = new Chunks(256, true), FM = new Chunks(256, true), gfl = new Chunks(256, true), ZF = zhFacadeTex(LOD.tier > 0 ? 256 : 128);   // (zhFacadeTex's alt, hist, com, gnd)
    // the arcades along the walls (ZD.fac.arc: OSM's covered=arcade and the covered sidewalks), as segments
    const ARC = []; for (const fl of (ZD.fac && ZD.fac.arc) || []) { const p = flat2(fl); for (let k = 0; k + 1 < p.length; k++) ARC.push([p[k], p[k + 1]]); }
    const arcAt = (a, b) => { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, ex = b[0] - a[0], ez = b[1] - a[1], el = Math.hypot(ex, ez) || 1;
      for (const [p, q] of ARC) { const sx = q[0] - p[0], sz = q[1] - p[1], sl = Math.hypot(sx, sz) || 1; if (Math.abs(ex * sx + ez * sz) / (el * sl) < 0.85) continue;
        const t = clamp(((mx - p[0]) * sx + (mz - p[1]) * sz) / (sl * sl), 0, 1); if (Math.hypot(mx - p[0] - sx * t, mz - p[1] - sz * t) < 4.5) return true; }
      return false; };
    let nArc = 0;
    // the outlines' helpers (the landmarks' and the flat roofs'): the outline without its doubled points, its signed area, moved inwards, a cap on it
    const cleanP = (pts) => { const o = []; for (const p of pts) if (!o.length || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > 0.4) o.push(p);
      while (o.length > 3 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < 0.4) o.pop(); return o; };
    const areaP = (P) => { let a = 0; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
    function insetP(P, d) {   // the outline moved d inwards (mitred, the mitre at most 3 d); null where an edge would turn round
      const n = P.length, sg = areaP(P) > 0 ? 1 : -1, N = [];
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); N.push([-(b[1] - a[1]) / l * sg, (b[0] - a[0]) / l * sg]); }
      const o = [];
      for (let k = 0; k < n; k++) { const n1 = N[(k + n - 1) % n], n2 = N[k], dt = n1[0] * n2[0] + n1[1] * n2[1]; let mx = (n1[0] + n2[0]) / Math.max(0.05, 1 + dt), mz = (n1[1] + n2[1]) / Math.max(0.05, 1 + dt); const ml = Math.hypot(mx, mz); if (ml > 3) { mx *= 3 / ml; mz *= 3 / ml; } o.push([P[k][0] + mx * d, P[k][1] + mz * d]); }
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], c = o[k], e = o[(k + 1) % n]; if ((b[0] - a[0]) * (e[0] - c[0]) + (b[1] - a[1]) * (e[1] - c[1]) <= 0) return null; }
      return o;
    }
    const capP = (g, P, y, col, below, us) => { const ix = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []), inn = [0, y - 5, 0], uv = (p) => typeof us === 'function' ? us(p[0], p[1]) : us ? [p[0] / us, p[1] / us] : undefined;   // (us: metres a repeat of the texture, laid on the plan, or RUV's own)
      for (const [a, b, c] of ix) { inn[0] = (P[a][0] + P[b][0] + P[c][0]) / 3; inn[2] = (P[a][1] + P[b][1] + P[c][1]) / 3; if (below) inn[1] = y + 5; g.triO([P[a][0], y, P[a][1]], [P[b][0], y, P[b][1]], [P[c][0], y, P[c][1]], col, inn, col, col, uv(P[a]), uv(P[b]), uv(P[c])); } };
    // an outline that reaches over the race's barriers (the street race is wider than the street): cut back along the road, 1.2 m behind the
    // barrier, at the point that stands furthest in front of it, till none is less than mg (1 m) behind it (nrNear answers in one shared object: its numbers copied)
    const behindB = (pts, mg = 1) => {
      let cut = false;
      for (let it = 0; it < 40 && pts.length > 2; it++) {
        let wd = 0.02, wi = -1, sd = 1;
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
          for (let q = 0; q < m; q++) { const nn = nrNear(a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m); if (nn.i < 0) continue;
            const dp = (nn.lat >= 0 ? T.br : T.bl)[nn.i] + mg - Math.abs(nn.lat); if (dp > wd) { wd = dp; wi = nn.i; sd = nn.lat >= 0 ? 1 : -1; } } }
        if (wi < 0) break;
        const keep = (sd > 0 ? T.br : T.bl)[wi] + mg + 0.2, f = (p) => ((p[0] - T.px[wi]) * T.nx[wi] + (p[1] - T.pz[wi]) * T.nz[wi]) * sd - keep, o2 = [];
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], fa = f(a), fb = f(b);
          if (fa >= 0) o2.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); o2.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
        pts = o2; cut = true;
      }
      return { pts: cut ? cleanP(pts) : pts, cut };   // (without the cut's edges under 0.4 m: wallsOf draws none, the roofs' cleanP drops them, a gap between the two)
    };
    /* ---- the landmarks: built from their OSM outlines (the town's own houses inside them left out) ---- */
    const marks = ZD.marks.map(([lab, kind, s, d, fl], k) => ({ lab, kind, s, d, k, pts: flat2(fl) })).filter(m => m.pts.length > 2);
    const partOf = new Set((ZD.parts || []).map(p => p[0]));   // (the landmarks OSM draws in parts: built from them, below)
    const inMark = (x, z) => marks.some(m => m.kind !== 'park' && inPoly(m.pts, x, z));
    const COPPER = [0.38, 0.6, 0.5], TILEB = [0.5, 0.3, 0.22], SLATE = [0.32, 0.33, 0.36];
    const tower = (g, x, y, z, sz, h, ang, col) => box(g, x, y - 1, z, sz, h + 1, sz, ang, col, null, true);
    // a Gothic basilica on its OSM outline (H: OSM's height): the aisles' walls on the outline itself, 12 m (pale stone, a darker plinth, tall
    // pointed windows of dark glass every ~4.2 m), lean-to roofs from them up to the nave; the nave down the middle of the main body (where
    // the outline is at least 60 % full along its length: the annexes left out), 0.46 of its width, its clerestory with a row of small
    // pointed windows, its steep slate roof (~60°) in courses of ~1 m to H; the outline's annexes capped flat at the aisles' eaves
    function gothic(g, pts, y, o, H) {
      const P = cleanP(pts), sg = areaP(P) > 0 ? 1 : -1, ST = [0.84, 0.82, 0.76], STp = [0.66, 0.64, 0.6], GL = [0.16, 0.18, 0.22], HA = 12, n = P.length;
      const W = (u, v) => [o.x + o.c * u - o.s * v, o.z + o.s * u + o.c * v], ctr = [o.x, y + 6, o.z];
      const win = (a, b, nx, nz, l, h0, h1, wd, step) => {   // the pointed windows along a wall a-b (its outward normal nx, nz), spaced ~step
        const k = Math.floor((l - 1.2) / step); if (k < 1) return; const ex = (b[0] - a[0]) / l, ez = (b[1] - a[1]) / l, inn = [(a[0] + b[0]) / 2 - nx, y + h0, (a[1] + b[1]) / 2 - nz];
        for (let q = 0; q < k; q++) { const t = (q + 0.5) * l / k, at = (dt, h) => [a[0] + ex * (t + dt) + nx * 0.06, y + h, a[1] + ez * (t + dt) + nz * 0.06];
          g.quadO(at(-wd / 2, h0), at(wd / 2, h0), at(wd / 2, h1), at(-wd / 2, h1), GL, inn); g.triO(at(-wd / 2, h1), at(wd / 2, h1), at(0, h1 + wd * 0.75), GL, inn); } };
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue;
        const nx = (b[1] - a[1]) / l * sg, nz = -(b[0] - a[0]) / l * sg, inn = [(a[0] + b[0]) / 2 - nx, y + 5, (a[1] + b[1]) / 2 - nz];   // (n: outwards)
        g.quadO([a[0], y - 0.5, a[1]], [b[0], y - 0.5, b[1]], [b[0], y + 1.3, b[1]], [a[0], y + 1.3, a[1]], STp, inn);
        g.quadO([a[0], y + 1.3, a[1]], [b[0], y + 1.3, b[1]], [b[0], y + HA, b[1]], [a[0], y + HA, a[1]], ST, inn);
        if (l > 2.6) win(a, b, nx, nz, l, 3.2, 8.4, 1.35, 4.2); }
      capP(g, P, y + HA, [0.5, 0.5, 0.5]);
      // the main body's band across (v), where the outline is at least 60 % full along the axis (u), and its length
      let v0 = 1e9, v1 = -1e9, u0 = 1e9, u1 = -1e9;
      for (let v = -o.W / 2; v <= o.W / 2; v += 0.5) { let f = 0, c = 0; for (let u = -o.L / 2; u <= o.L / 2; u += 1) { c++; if (inPoly(P, ...W(u, v))) f++; } if (f >= c * 0.6) { v0 = Math.min(v0, v); v1 = Math.max(v1, v); } }
      if (!(v1 - v0 > 6)) return;
      const vm = (v0 + v1) / 2, wn = (v1 - v0) * 0.46, rh = Math.min(H - HA - 5, wn / 2 * 1.7), hn = H - rh;
      for (let u = -o.L / 2; u <= o.L / 2; u += 0.5) if (inPoly(P, ...W(u, vm))) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); }
      const ln = u1 - u0 - 1, um = (u0 + u1) / 2, Q = (u, h, v) => { const [x, z] = W(um + u, vm + v); return [x, y + h, z]; }, SL = [0.32, 0.33, 0.36];
      // the aisles' lean-to roofs (slate) from their eaves (the band's edges) up to the nave's walls, 3.2 m higher
      for (const sd of [-1, 1]) { const e = sd < 0 ? v0 - vm - 0.3 : v1 - vm + 0.3, f = sd * wn / 2;
        g.quadO(Q(-ln / 2, HA, e), Q(ln / 2, HA, e), Q(ln / 2, HA + 3.2, f), Q(-ln / 2, HA + 3.2, f), SL.map(c => c * 0.92), Q(0, HA - 2, 0)); }
      // the nave: its walls (the clerestory's windows on the long sides), its gable ends in stone, its roof in courses
      for (const [a, b, l, sd] of [[[-ln / 2, -wn / 2], [ln / 2, -wn / 2], ln, -1], [[ln / 2, wn / 2], [-ln / 2, wn / 2], ln, 1], [[ln / 2, -wn / 2], [ln / 2, wn / 2], wn, 0], [[-ln / 2, wn / 2], [-ln / 2, -wn / 2], wn, 0]]) {
        const A = Q(a[0], 0, a[1]), B = Q(b[0], 0, b[1]), aw = [A[0], A[2]], bw = [B[0], B[2]], ll = Math.hypot(bw[0] - aw[0], bw[1] - aw[1]), nx = (bw[1] - aw[1]) / ll, nz = -(bw[0] - aw[0]) / ll, inn = Q(0, hn - 3, 0);
        const ox = (aw[0] + bw[0]) / 2 - Q(0, 0, 0)[0], oz = (aw[1] + bw[1]) / 2 - Q(0, 0, 0)[2], fl = ox * nx + oz * nz < 0 ? -1 : 1;   // (outwards, whichever way round)
        g.quadO([aw[0], y + HA, aw[1]], [bw[0], y + HA, bw[1]], [bw[0], y + hn, bw[1]], [aw[0], y + hn, aw[1]], ST, inn);
        if (sd) win(aw, bw, nx * fl, nz * fl, ll, HA + 4.2, hn - 2.2, 1.0, 4.2);
        else { const m = Q(a[0], rh, 0); g.triO([aw[0], y + hn, aw[1]], [bw[0], y + hn, bw[1]], [m[0], y + hn + rh, m[2]], ST, inn);
          // (the gable end's great pointed window, a third of the nave wide, from above the aisles' eaves into the gable)
          const wd = Math.min(5, wn * 0.32), h0 = HA + 1.6, h1 = hn + rh * 0.62 - wd * 0.75, ex = (bw[0] - aw[0]) / ll, ez = (bw[1] - aw[1]) / ll, ux = nx * fl, uz = nz * fl;
          win(aw, bw, ux, uz, ll, h0, h1, wd, ll - 1.25); nEnd++;
          for (const t of [-wd / 6, wd / 6]) { const at = (dt, h) => [aw[0] + ex * (ll / 2 + t + dt) + ux * 0.1, y + h, aw[1] + ez * (ll / 2 + t + dt) + uz * 0.1];   // (its two stone mullions: three lights)
            g.quadO(at(-0.13, h0), at(0.13, h0), at(0.13, h1 - wd * 0.05), at(-0.13, h1 - wd * 0.05), ST, inn); }
          // (its tracery: a stone frame, the three lights' pointed arches, over them a rose, a ring of eight with a cross of thin bars)
          const Wt = (u, h) => [aw[0] + ex * (ll / 2 + u) + ux * 0.12, y + h, aw[1] + ez * (ll / 2 + u) + uz * 0.12];
          const bar = (u0, ha, u1, hb, t) => { const du = u1 - u0, dh = hb - ha, l = Math.hypot(du, dh) || 1, p = -dh / l * t, q = du / l * t; g.quadO(Wt(u0 - p, ha - q), Wt(u1 - p, hb - q), Wt(u1 + p, hb + q), Wt(u0 + p, ha + q), ST, inn); };
          for (const s of [-1, 1]) { bar(s * wd / 2, h0, s * wd / 2, h1, 0.16); bar(s * wd / 2, h1, 0, h1 + wd * 0.75, 0.16); }
          bar(-wd / 2 - 0.3, h0, wd / 2 + 0.3, h0, 0.2);
          const hs = h1 - wd * 0.05, hr0 = h1 + wd * 0.27, rr = wd * 0.15;
          for (const c of [-wd / 3, 0, wd / 3]) for (const s of [-1, 1]) bar(c + s * wd / 6, hs - wd * 0.12, c, hs + wd * 0.08, 0.09);
          for (let q = 0; q < 8; q++) { const a = (q + 0.5) / 8 * TAU, b = (q + 1.5) / 8 * TAU; bar(Math.cos(a) * rr, hr0 + Math.sin(a) * rr, Math.cos(b) * rr, hr0 + Math.sin(b) * rr, 0.09); }
          bar(-rr, hr0, rr, hr0, 0.05); bar(0, hr0 - rr, 0, hr0 + rr, 0.05); } }
      const nc = Math.max(6, Math.round(Math.hypot(wn / 2, rh) / 1.05)), hr = rng((Math.round(o.x * 10) * 73856093) ^ (Math.round(o.z * 10) * 19349663)), SL2 = vary(SL, hr, 0.06), inR = Q(0, hn + rh * 0.3, 0);
      for (const [sd, cc] of [[-1, SL], [1, SL2]]) for (let k = 0; k < nc; k++) {
        const t0 = k / nc, t1 = (k + 1) / nc, f = k === 0 ? 0.82 : k === nc - 1 ? 0.88 : k % 2 ? 0.93 : 1.04, cb = cc.map(c => c * f), e0 = sd * (wn / 2 + 0.35) * (1 - t0), e1 = sd * (wn / 2 + 0.35) * (1 - t1);
        g.quadO(Q(-ln / 2 - 0.3, hn + rh * t0, e0), Q(-ln / 2 - 0.3, hn + rh * t1, e1), Q(ln / 2 + 0.3, hn + rh * t1, e1), Q(ln / 2 + 0.3, hn + rh * t0, e0), cb, inR); }
    }
    // (the town's offices, the art museum, the theatre: drawn among the houses below, with their measured roofs; here only where the survey has none)
    const survK = new Map(); for (const m of marks) if (/uradna hiša|muzej|gledališče/i.test(m.lab) && !partOf.has(m.k)) { const n = ZD.bld.findIndex(b => inPoly(m.pts, b[0], b[1])); if (n >= 0 && (ZD.rf || {})[n]) survK.set(n, m); }
    const survM = new Set(survK.values());
    for (const m of marks) {
      if (m.kind === 'park') continue;
      const o = obb(m.pts), g = scen.get(o.x, o.z), y = m.y0 = Math.min(...m.pts.map(([x, z]) => isWater(x, z) ? -2 : nrGround(x, z))) - 0.3, lab = m.lab;
      const end = (t) => [o.x + o.c * o.L / 2 * t, o.z + o.s * o.L / 2 * t];   // (t = ±1: either end along the long axis)
      // the tower stands at the end nearer the road
      const nE = nrDist(...end(1)) < nrDist(...end(-1)) ? 1 : -1;
      nMark++; exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 3);
      if (/vitkim zvonikom/.test(lab)) {   // the church with the slim spire: a pale nave, a tall square tower, a green copper spire
        box(g, o.x, y, o.z, o.L, 17, o.W, o.ang, [0.88, 0.86, 0.8], null, true); gable(g, o.x, y + 17, o.z, o.L + 0.4, o.W + 0.4, Math.min(8, o.W * 0.4), o.ang, SLATE, [0.88, 0.86, 0.8]);
        const [tx, tz] = end(nE * 0.86); tower(g, tx, y, tz, 6.5, 38, o.ang, [0.86, 0.84, 0.78]); cone(g, tx, y + 38, tz, 4.4, 24, 4, COPPER, COPPER, o.ang + Math.PI / 4);
      } else if (/^Gotska cerkev/.test(lab)) {   // a Gothic church by the river (OSM: 30 m high): a basilica in pale stone on OSM's outline
        gothic(g, behindB(m.pts).pts, y, o, 30);
      } else if (/^Zvonik/.test(lab)) {   // its bell tower (OSM: 80 m, 40 of them a four-sided pyramid roof in pale green copper, #43b3ae)
        const sz = Math.min(o.L, o.W), GC = [0.3, 0.66, 0.62], ST = [0.84, 0.82, 0.76], STd = [0.74, 0.72, 0.67], GL = [0.15, 0.16, 0.19];
        tower(g, o.x, y, o.z, sz, 40, o.ang, ST); cone(g, o.x, y + 40, o.z, sz / 2 * Math.SQRT2, 40, 4, GC, GC, o.ang + Math.PI / 4);
        // its storeys' string courses and the cornice under the spire, the belfry's two tall pointed openings a face, the finial
        for (const [h, e, t] of [[13, 0.3, 0.4], [26, 0.3, 0.4], [39.4, 0.7, 0.6]]) box(g, o.x, y + h, o.z, sz + e, t, sz + e, o.ang, STd, STd);
        const P = (u, h, v) => [o.x + o.c * u - o.s * v, y + h, o.z + o.s * u + o.c * v], hs = sz / 2 + 0.04;
        for (const [fu, fv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const q of [-1, 1]) {
          const at = (t, h) => P(fu * hs - fv * t, h, fv * hs + fu * t), a = q * sz * 0.19 - 0.42, b = q * sz * 0.19 + 0.42, inn = P(0, 33, 0);
          g.quadO(at(a, 30.5), at(b, 30.5), at(b, 36), at(a, 36), GL, inn); g.triO(at(a, 36), at(b, 36), at((a + b) / 2, 37.2), GL, inn); }
        box(g, o.x, y + 79.6, o.z, 0.16, 3.2, 0.16, o.ang, [0.3, 0.32, 0.3], [0.3, 0.32, 0.3]);
      } else if (survM.has(m)) { continue;
      } else if (/uradna hiša/.test(lab)) {   // the town's office buildings (OSM, public): pale plaster, rows of windows, a steep tile roof
        const fac = FH.get(o.x, o.z); wallsOf(fac, behindB(m.pts).pts, y, 17, [0.9, 0.87, 0.8], 3.6, 2);
        gable(g, o.x, y + 17, o.z, o.L + 0.4, o.W + 0.4, Math.min(8, o.W * 0.4), o.ang, TILEB, [0.9, 0.87, 0.8]);
      } else if (/ob reki|Majhna cerkev|Cerkev na trgu/.test(lab)) {   // a small church: a late-Gothic hall, a ridge turret
        box(g, o.x, y, o.z, o.L, 12, o.W, o.ang, [0.86, 0.82, 0.74], null, true); gable(g, o.x, y + 12, o.z, o.L + 0.4, o.W + 0.4, Math.min(7, o.W * 0.5), o.ang, TILEB, [0.86, 0.82, 0.74]);
        cone(g, o.x, y + 12 + Math.min(7, o.W * 0.5) - 0.5, o.z, 1.2, 7, 6, COPPER, COPPER, 0);
      } else if (!partOf.has(m.k)) {   // the art museum, the theatre (and the opera house, but OSM draws it in parts: below): a pale block with a shallow roof
        const fac = FH.get(o.x, o.z); wallsOf(fac, behindB(m.pts).pts, y, 20, [0.94, 0.92, 0.86], 4.6, 2);
        box(g, o.x, y + 20, o.z, o.L * 0.96, 2.5, o.W * 0.96, o.ang, [0.5, 0.56, 0.54], [0.45, 0.52, 0.5]);
      }
    }

    /* ---- the buildings (OSM within 140 m): the town's tall houses and the shops in their quarters' facades (zhFacadeTex: the old town's
       plaster, the 19th century's blocks, the shops' and offices' piers; tex.facade's shutters on the hill), the ground floors' shop fronts,
       arcades, rusticated stone or plinths, steep brown tile roofs (slate on the 19th century's mansards, copper now and then); the big blocks
       flat roofed ---- */
    // a house's walls: its ground floor (gf: a row of ZF.gnd, 0 a shop front, 2 rusticated, 3 a plinth; -1 none, the windows down to the
    // street; an arcade's arches where one runs along the wall) and its storeys above in rows of windows (lv: OSM's building:levels, the
    // ground floor among them; 0 or a storey under 2.4 m or over 5.5 m: the height / 3.3 m)
    function wallsOf(g, pts, y0, H, col, bay, gf, lv) {
      if (gf === true) gf = 0; else if (gf === false || gf == null) gf = -1;
      let G0 = gf < 0 ? 0 : gf === 3 ? 3.6 : 4.2; if (H - G0 < 2.6) { gf = -1; G0 = 0; }
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length, inside = [cx, y0 + H / 2, cz];
      const nf = lv > 0 ? lv - (G0 > 0 ? 1 : 0) : 0, fl = nf > 0 && (H - G0) / nf > 2.4 && (H - G0) / nf < 5.5 ? nf : Math.max(1, Math.round((H - G0) / 3.3)), gc = gf === 0 ? col.map(v => Math.min(1, v * 0.97)) : col;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.4) continue;
        const bays = Math.max(1, Math.round(len / bay));
        if (gf >= 0) { const row = ARC.length && len > 3 && arcAt(a, b) ? 1 : gf, [v0, v1] = gRow(row), gb = Math.max(1, Math.round(len / (row === 1 ? 3.8 : bay)));
          if (row === 1) nArc++;
          gfl.get(cx, cz).quadO([a[0], y0 - 0.5, a[1]], [b[0], y0 - 0.5, b[1]], [b[0], y0 + G0, b[1]], [a[0], y0 + G0, a[1]], gc, inside, [[0, v0], [gb, v0], [gb, v1], [0, v1]]); }
        g.quadO([a[0], y0 + G0, a[1]], [b[0], y0 + G0, b[1]], [b[0], y0 + H, b[1]], [a[0], y0 + H, a[1]], col, inside, [[fl * 64, 0], [fl * 64 + bays, 0], [fl * 64 + bays, fl], [fl * 64, fl]]);
        if (REL && len > 2) { const sw = (inside[0] - a[0]) * (b[1] - a[1]) - (inside[2] - a[1]) * (b[0] - a[0]) > 0; reliefJob(g, sw ? b : a, sw ? a : b, y0, G0, H, fl, bays, col, -1, 0, null, 1, 1, false, true, false); }   // (64 a storey: zhFacade)
      }
    }
    // a row of shed dormers (Schleppgauben) on a slope whose eave runs along local x at z = sd * D2, rising ks a metre inwards: at xs, 1.5 m
    // wide, their fronts 1.5 m high (plaster with a window, fg: the facades' chunk) 0.9 m in from the eave, their roofs at a low pitch back
    // to the slope (in its tiles: tu), cheeks in the roof's colour; none where the slope is too low or too short for one
    function shedD(g, fg, P, xs, sd, D2, ks, col, wall, tu) {
      const df = Math.max(0.8, D2 * 0.15), hw = 1.5, w = 0.75, k2 = 0.27; if (ks < 0.55) return 0;
      const dm = df + hw / (ks - k2), y0 = ks * df - 0.05, Y = ks * df + hw, ym = ks * dm, zf = sd * (D2 - df), zm = sd * (D2 - dm), cw = col.map(v => v * 0.82);
      if (dm > D2 - 0.6) return 0;
      for (const x of xs) {
        const ci = P(x, (y0 + Y) / 2, sd * (D2 - (df + dm) / 2));
        fg.quadO(P(x - w, y0, zf), P(x + w, y0, zf), P(x + w, Y, zf), P(x - w, Y, zf), wall, ci, [[0.1, 0.08], [0.9, 0.08], [0.9, 0.92], [0.1, 0.92]]);
        const zo = sd * (D2 - df + 0.15), u0 = x - w - 0.1, u1 = x + w + 0.1;
        g.quadO(P(u0, Y, zo), P(u1, Y, zo), P(u1, ym, zm), P(u0, ym, zm), col, P(x, Y - 1, sd * (D2 - df - 0.6)), [tu(u0, 0), tu(u1, 0), tu(u1, dm - df), tu(u0, dm - df)]);
        for (const e of [-w, w]) g.triO(P(x + e, y0, zf), P(x + e, Y, zf), P(x + e, ym, zm), cw, ci);
      }
      return xs.length;
    }
    // the wall above the eaves (a gable's end, the wall up to a cut roof) in the house's own plaster (the pier between its facade's windows:
    // u = 0) and, where a storey fits under the slope, a row of its windows in the attic (two rows at most). A, B: the base's ends; prof: the
    // top over the base [[t, h], ...] (t 0..1 from A to B, h over the base; a gable's or a single slope's: not hollow); bay: the facade's
    function atticW(fg, A, B, prof, col, inn, bay) {
      const l = Math.hypot(B[0] - A[0], B[2] - A[2]), FHt = 2.8, bw = bay * 0.85, Pt = (t, h) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + h, A[2] + (B[2] - A[2]) * t];
      const hAt = (t) => { for (let k = 0; k + 1 < prof.length; k++) { const [ta, ha] = prof[k], [tb, hb] = prof[k + 1]; if (t <= tb + 1e-9) return ha + (hb - ha) * (tb > ta ? (t - ta) / (tb - ta) : 0); } return prof[prof.length - 1][1]; };
      const span = (y) => {   // (where the top stands at y or over it; its ends: on the slope, or upright at the base's end)
        let t0 = null, t1 = null, e0 = false, e1 = false; const n = prof.length;
        if (prof[0][1] >= y) { t0 = prof[0][0]; e0 = true; } else for (let k = 0; k + 1 < n; k++) { const [ta, ha] = prof[k], [tb, hb] = prof[k + 1]; if (ha < y && hb >= y) { t0 = ta + (y - ha) / (hb - ha) * (tb - ta); break; } }
        if (prof[n - 1][1] >= y) { t1 = prof[n - 1][0]; e1 = true; } else for (let k = n - 1; k > 0; k--) { const [ta, ha] = prof[k], [tb, hb] = prof[k - 1]; if (ha < y && hb >= y) { t1 = ta + (y - ha) / (hb - ha) * (tb - ta); break; } }
        return t0 == null || t1 == null || t1 - t0 < 1e-6 ? null : [t0, t1, e0, e1]; };
      let y0 = 0, s0 = span(0.001);
      for (let r = 0; r < 2 && s0 && l > 0.5; r++) {
        const y1 = y0 + FHt, s1 = span(y1); if (!s1) break;
        const mg = (s1[2] ? 0 : 0.35) + (s1[3] ? 0 : 0.35), w = (s1[1] - s1[0]) * l - mg, n = s1[2] && s1[3] ? Math.max(1, Math.round(w / bw)) : Math.floor(w / bw); if (n < 1) break;
        const ww = (s1[2] && s1[3] ? w : n * bw) / l, q0 = s1[2] && s1[3] ? s1[0] : s1[2] ? s1[0] : s1[3] ? s1[1] - ww : (s1[0] + s1[1] - ww) / 2, q1 = q0 + ww;
        fg.quadO(Pt(q0, y0), Pt(q1, y0), Pt(q1, y1), Pt(q0, y1), col, inn, [[0, 0], [n, 0], [n, 1], [0, 1]]);
        if (q0 - s0[0] > 1e-4) fg.quadO(Pt(s0[0], y0), Pt(q0, y0), Pt(q0, y1), Pt(s1[0], y1), col, inn, [[0, 0], [0, 0], [0, 1], [0, 1]]);
        if (s0[1] - q1 > 1e-4) fg.quadO(Pt(q1, y0), Pt(s0[1], y0), Pt(s1[1], y1), Pt(q1, y1), col, inn, [[0, 0], [0, 0], [0, 1], [0, 1]]);
        for (const e of [0, 1]) {   // (and up to the top where it bends, or stands upright at the base's end, between the two rows: no gap under the roof)
          let c = [s1[e], y1]; for (const p of e ? prof : prof.slice().reverse()) if ((e ? p[0] >= s1[1] && p[0] <= s0[1] + 1e-9 : p[0] <= s1[0] && p[0] >= s0[0] - 1e-9) && p[1] > y0 + 0.01 && p[1] < y1) {
            fg.triO(Pt(s0[e], y0), Pt(...c), Pt(...p), col, inn, col, col, [0, 0], [0, (c[1] - y0) / FHt], [0, (p[1] - y0) / FHt]); c = p; } }
        y0 = y1; s0 = s1; nAttW += n;
      }
      if (!s0) return;
      const Q = [[s0[0], y0], [s0[1], y0]], hb = hAt(s0[1]), ha = hAt(s0[0]);   // (what is left under the ridge)
      if (hb > y0 + 0.01) Q.push([s0[1], hb]);
      for (let k = prof.length - 1; k >= 0; k--) if (prof[k][0] > s0[0] + 1e-6 && prof[k][0] < s0[1] - 1e-6 && prof[k][1] > y0 + 0.01) Q.push(prof[k]);
      if (ha > y0 + 0.01) Q.push([s0[0], ha]);
      for (let k = 1; k + 1 < Q.length; k++) fg.triO(Pt(Q[0][0], Q[0][1]), Pt(Q[k][0], Q[k][1]), Pt(Q[k + 1][0], Q[k + 1][1]), col, inn, col, col, [0, Q[0][1] / FHt], [0, Q[k][1] / FHt], [0, Q[k + 1][1] / FHt]);
    }
    // a gabled roof as World's gable() (the courses from the eave to the ridge a shade apart, the far slope a shade apart, the same chimney
    // where it had one), its slopes in the roofs' tiles (tu); dorm: a row of shed dormers on both slopes (OSM's roof:levels, the attic lived in)
    function gableT(g, fg, cx, cy, cz, L, D, h, rot, col, colEnd, tu, dorm, bay) {
      const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c];
      const b0 = P(-L / 2, 0, -D / 2), b1 = P(L / 2, 0, -D / 2), b2 = P(L / 2, 0, D / 2), b3 = P(-L / 2, 0, D / 2), r0 = P(-L / 2, h, 0), r1 = P(L / 2, h, 0), inn = [cx, cy + h * 0.3, cz];
      const hr = rng((Math.round(cx * 10) * 73856093) ^ (Math.round(cz * 10) * 19349663) ^ (Math.round(cy * 10) * 83492791)), col2 = vary(col, hr, 0.08), Ls = Math.hypot(D / 2, h);
      const n = Math.max(2, Math.min(5, Math.round(Ls / 1.1)));
      for (const [sd, cc] of [[-1, col], [1, col2]]) for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n, f = k === 0 ? 0.84 : k === n - 1 ? 0.9 : k % 2 ? 0.94 : 1.03, cb = [cc[0] * f, cc[1] * f, cc[2] * f];
        g.quadO(P(-L / 2, h * t0, sd * D / 2 * (1 - t0)), P(-L / 2, h * t1, sd * D / 2 * (1 - t1)), P(L / 2, h * t1, sd * D / 2 * (1 - t1)), P(L / 2, h * t0, sd * D / 2 * (1 - t0)), cb, inn,
          [tu(-L / 2, Ls * t0), tu(-L / 2, Ls * t1), tu(L / 2, Ls * t1), tu(L / 2, Ls * t0)]);
      }
      if (fg && bay) { const pf = [[0, 0], [0.5, h], [1, 0]]; atticW(fg, b0, b3, pf, colEnd || col, inn, bay); atticW(fg, b1, b2, pf, colEnd || col, inn, bay); }
      else if (fg) { const ce = colEnd || col, u0 = [0, 0], u1 = [0, h / 2.8]; fg.triO(b0, b3, r0, ce, inn, ce, ce, u0, u0, u1); fg.triO(b1, r1, b2, ce, inn, ce, ce, u0, u1, u0); }   // (the gable ends in the facade's own plaster: its pier's column of the texture, no bare triangle in the roof's chunk)
      else { g.triO(b0, b3, r0, colEnd || col, inn); g.triO(b1, r1, b2, colEnd || col, inn); }
      if (L * D > 70 && L > 5 && hr() < 0.6) {   // (gable()'s chimney: on one slope near the ridge, its top black with soot)
        const lx = (hr() - 0.5) * L * 0.6, sd = hr() < 0.5 ? -1 : 1, t = 0.72, lz = sd * D / 2 * (1 - t), w = 0.55 + hr() * 0.3, br = hr() < 0.5 ? [0.56, 0.31, 0.24] : (colEnd || col).map(v => v * 0.86), q = P(lx, 0, lz);
        box(g, q[0], cy + h * t - 0.5, q[2], w, 1.5 + h * (1 - t), w, rot, br, [0.17, 0.16, 0.16]);
      }
      if (!dorm) return 0;
      const nd = Math.min(4, Math.floor((L - 2.4) / 3.4)), xs = []; for (let k = 0; k < nd; k++) xs.push((k - (nd - 1) / 2) * (L - 2.4) / Math.max(1, nd));
      return nd > 0 ? shedD(g, fg, P, xs, -1, D / 2, 2 * h / D, col, dorm, tu) + shedD(g, fg, P, xs, 1, D / 2, 2 * h / D, col2, dorm, tu) : 0;
    }
    // a hipped roof (Walmdach: the ridge along the longer side, the ends sloped as steeply as the sides; a square one is a pyramid), in
    // courses of tiles from the eave to the ridge as gable()'s; the far slope and the ends a shade apart; its slopes in the roofs' tiles (tu);
    // a chimney as gable()'s on most (hashed); dorm: shed dormers on the long sides where they fit under the hips
    function hipR(g, cx, cy, cz, L, D, h, rot, col, tu, fg, dorm) {
      if (D > L) { [L, D] = [D, L]; rot += Math.PI / 2; }
      tu = tu || RUV[0];
      const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], inn = [cx, cy + h * 0.3, cz];
      const col2 = vary(col, rng((Math.round(cx * 10) * 73856093) ^ (Math.round(cz * 10) * 19349663)), 0.08), ce = col.map(v => v * 0.95), ce2 = col2.map(v => v * 0.95);
      const Ls = Math.hypot(D / 2, h), n = Math.max(2, Math.min(4, Math.round(Ls / 1.4))), hx = (t) => L / 2 - t * D / 2, hz = (t) => D / 2 * (1 - t);
      for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n, f = k === 0 ? 0.84 : k === n - 1 ? 0.9 : k % 2 ? 0.94 : 1.03, sh = (cc) => cc.map(v => v * f);
        const a0 = hx(t0), a1 = hx(t1), b0 = hz(t0), b1 = hz(t1), y0 = h * t0, y1 = h * t1, v0 = Ls * t0, v1 = Ls * t1;
        const us = [tu(-a0, v0), tu(a0, v0), tu(a1, v1), tu(-a1, v1)], ue = [tu(-b0, v0), tu(b0, v0), tu(b1, v1), tu(-b1, v1)];
        g.quadO(P(-a0, y0, -b0), P(a0, y0, -b0), P(a1, y1, -b1), P(-a1, y1, -b1), sh(col), inn, us);
        g.quadO(P(-a0, y0, b0), P(a0, y0, b0), P(a1, y1, b1), P(-a1, y1, b1), sh(col2), inn, us);
        if (k === n - 1) { g.triO(P(a0, y0, -b0), P(a0, y0, b0), P(a1, y1, 0), sh(ce), inn, sh(ce), sh(ce), ue[0], ue[1], tu(0, v1)); g.triO(P(-a0, y0, -b0), P(-a0, y0, b0), P(-a1, y1, 0), sh(ce2), inn, sh(ce2), sh(ce2), ue[0], ue[1], tu(0, v1)); }
        else { g.quadO(P(a0, y0, -b0), P(a0, y0, b0), P(a1, y1, b1), P(a1, y1, -b1), sh(ce), inn, [ue[0], ue[1], ue[2], ue[3]]); g.quadO(P(-a0, y0, -b0), P(-a0, y0, b0), P(-a1, y1, b1), P(-a1, y1, -b1), sh(ce2), inn, [ue[0], ue[1], ue[2], ue[3]]); }
      }
      if (L * D > 70 && L > 5 && crH(cx, cz, 35) < 0.6) {   // a chimney as gable()'s (on one long slope near the ridge)
        const t = 0.72, sd = crH(cx, cz, 36) < 0.5 ? -1 : 1, lx = (crH(cx, cz, 37) - 0.5) * 2 * Math.max(0, hx(t) - 0.6), w = 0.55 + crH(cx, cz, 38) * 0.3, q = P(lx, 0, sd * hz(t));
        box(g, q[0], cy + h * t - 0.5, q[2], w, 1.5 + h * (1 - t), w, rot, crH(cx, cz, 39) < 0.5 ? [0.56, 0.31, 0.24] : col.map(v => v * 0.86), [0.17, 0.16, 0.16]);
      }
      if (!dorm || !fg) return 0;
      const ks = 2 * h / D, dm = Math.max(0.8, D / 2 * 0.15) + 1.5 / Math.max(0.3, ks - 0.27), span = 2 * hx(Math.min(1, dm / (D / 2))) - 1.8, nd = Math.min(4, Math.floor(span / 3.4)), xs = [];
      for (let k = 0; k < nd; k++) xs.push((k - (nd - 1) / 2) * span / nd);
      return nd > 0 ? shedD(g, fg, P, xs, -1, D / 2, ks, col, dorm, tu) + shedD(g, fg, P, xs, 1, D / 2, ks, col2, dorm, tu) : 0;
    }
    // a mansard roof (the town's blocks of the 19th century): a steep lower slope (the attic storey, ~2.8 m) with a row of dormers on the
    // long sides (their fronts plaster with a window, fg: the facades' chunk), and a low hipped roof over it; the slopes in the roofs'
    // texture (tu: the mansards' slate, or the tiles or seams by OSM)
    function mansR(g, fg, cx, cy, cz, L, D, rot, col, wall, tu) {
      if (D > L) { [L, D] = [D, L]; rot += Math.PI / 2; }
      tu = tu || RUV[1];
      const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], inn = [cx, cy + 1, cz];
      const m = Math.min(1.1, D * 0.12), h1 = 2.8, lo = col.map(v => v * 0.96), lo2 = col.map(v => v * 0.9), lx = L / 2, lz = D / 2, Lm = Math.hypot(m, h1);
      const ul = [tu(-lx, 0), tu(lx, 0), tu(lx - m, Lm), tu(-lx + m, Lm)], ue = [tu(-lz, 0), tu(lz, 0), tu(lz - m, Lm), tu(-lz + m, Lm)];
      g.quadO(P(-lx, 0, -lz), P(lx, 0, -lz), P(lx - m, h1, -lz + m), P(-lx + m, h1, -lz + m), lo, inn, ul);
      g.quadO(P(-lx, 0, lz), P(lx, 0, lz), P(lx - m, h1, lz - m), P(-lx + m, h1, lz - m), lo2, inn, ul);
      g.quadO(P(lx, 0, -lz), P(lx, 0, lz), P(lx - m, h1, lz - m), P(lx - m, h1, -lz + m), lo2, inn, ue);
      g.quadO(P(-lx, 0, -lz), P(-lx, 0, lz), P(-lx + m, h1, lz - m), P(-lx + m, h1, -lz + m), lo, inn, ue);
      hipR(g, cx, cy + h1, cz, L - 2 * m, D - 2 * m, Math.min(2.2, (D / 2 - m) * 0.4), rot, col, tu);
      mansD(g, fg, P, L, D, m, lo, lo2, wall);
    }
    // the mansard's dormers (keep: on a roof cut to the house's outline, only those that stand over the house)
    function mansD(g, fg, P, L, D, m, lo, lo2, wall, keep) {
      const lz = D / 2, h1 = 2.8, nd = Math.min(6, Math.floor((L - 2 * m - 1) / 3.4)), y0 = 0.45, y1 = 2.15, zf = lz - m * y0 / h1 + 0.02, zb = lz - m * y1 / h1, w = 0.75;
      if (nd < 1 || m < 0.5) return;
      for (const sd of [-1, 1]) for (let k = 0; k < nd; k++) {
        const x = (k - (nd - 1) / 2) * (L - 2 * m) / nd, ci = P(x, 1, 0); if (keep && !keep(x, sd * (lz - 0.4), w + 0.2)) continue;
        fg.quadO(P(x - w, y0, sd * zf), P(x + w, y0, sd * zf), P(x + w, y1, sd * zf), P(x - w, y1, sd * zf), wall, ci, [[0.1, 0.08], [0.9, 0.08], [0.9, 0.92], [0.1, 0.92]]);
        g.quadO(P(x - w - 0.1, y1, sd * (zf + 0.12)), P(x + w + 0.1, y1, sd * (zf + 0.12)), P(x + w + 0.1, y1 + 0.12, sd * zb), P(x - w - 0.1, y1 + 0.12, sd * zb), lo, ci);
        for (const e of [-w, w]) g.triO(P(x + e, y0, sd * zf), P(x + e, y1, sd * zf), P(x + e, y1, sd * zb), lo2, ci);
      }
    }
    // a pitched roof on the outline itself, for a house whose box would reach over the race's barrier (a cut or an angled one): its slopes from
    // the eaves inwards (sl: [metres in, metres up] by course; a narrow one in smaller steps, at the same pitch), a flat top in the same covering
    function polyR(g, pts, y, sl, col, tu) {
      const P = cleanP(pts); if (P.length < 3) return false;
      for (const q of [1, 0.7, 0.45, 0.25, 0.12]) {
        let A = P, h0 = 0, v0 = 0, d0 = 0, n = 0;
        for (const [d, h] of sl) {
          const B = insetP(P, d * q); if (!B || !B.every(([x, z]) => inPoly(P, x, z)) || areaP(B) * areaP(P) <= 0) break;
          const h1 = h * q, v1 = v0 + Math.hypot((d * q - d0), h1 - h0);
          for (let k = 0; k < P.length; k++) { const j = (k + 1) % P.length, a = A[k], b = A[j], c = B[j], e = B[k], l = Math.hypot(P[j][0] - P[k][0], P[j][1] - P[k][1]) || 1, ux = (P[j][0] - P[k][0]) / l, uz = (P[j][1] - P[k][1]) / l;
            const U = (p) => (p[0] - P[k][0]) * ux + (p[1] - P[k][1]) * uz, f = 0.92 + 0.1 * ux * ux, cc = col.map(t => t * f);
            g.quadO([a[0], y + h0, a[1]], [b[0], y + h0, b[1]], [c[0], y + h1, c[1]], [e[0], y + h1, e[1]], cc, [(c[0] + e[0]) / 2, y + h0 - 4, (c[1] + e[1]) / 2], [tu(U(a), v0), tu(U(b), v0), tu(U(c), v1), tu(U(e), v1)]); }
          A = B; h0 = h1; v0 = v1; d0 = d * q; n++;
        }
        if (n) { capP(g, A, y + h0, col, false, tu); return true; }
      }
      capP(g, P, y, col, false, tu); return true;
    }
    // a pitched roof cut to the house's own outline (OSM's, where it is not its box: an L, a U, a wing round a yard, a corner cut off). The box's
    // roof reached over all the box: over the yard too, its eaves and its gable's end in the air there. This is the same roof (rs: gabled,
    // hipped, mansard; the same ridge, height and covering), but only over the footprint: each of its planes cut to the outline, and where the
    // outline stands inside the box the wall goes on up to the roof (plain plaster, as a gable's end). The chimney and the dormers only where
    // they stand over the house. Returns the dormers built, -1 where there is no outline to cut to.
    function clipR(g, fg, pts, o, y, rs, H, col, wall, tu, dorm, bx, bz, bay) {
      const P0 = cleanP(pts); if (P0.length < 3) return -1;
      let L = o.L, D = o.W, rot = o.ang; const gab = rs !== 2 && rs !== 3 && rs !== 5; if (!gab && D > L) { [L, D] = [D, L]; rot += Math.PI / 2; }
      const c = Math.cos(rot), s = Math.sin(rot), a = L / 2, b = D / 2, W3 = (u, h, v) => [o.x + u * c - v * s, y + h, o.z + u * s + v * c];
      const Pl = P0.map(([x, z]) => [(x - o.x) * c + (z - o.z) * s, -(x - o.x) * s + (z - o.z) * c]), col2 = vary(col, rng((Math.round(o.x * 10) * 73856093) ^ (Math.round(o.z * 10) * 19349663)), 0.08);
      const F = [];   // the roof's planes: [the plane's outline on the plan (convex), its height there, the eave's height, the rise, the slope's length, along the eave, the colour]
      const hip = (a2, b2, h2, hb, ca, cb) => { const e = a2 - b2, ls = Math.hypot(b2, h2);
        for (const sd of [-1, 1]) F.push([[[-a2, sd * b2], [a2, sd * b2], [e, 0], [-e, 0]], (u, v) => hb + h2 * (1 - sd * v / b2), hb, h2, ls, 0, sd < 0 ? ca : cb]);
        for (const se of [-1, 1]) F.push([[[se * a2, -b2], [se * a2, b2], [se * e, 0]], (u, v) => hb + h2 * (a2 - se * u) / b2, hb, h2, ls, 1, (se > 0 ? ca : cb).map(t => t * 0.95)]); };
      if (gab) { const ls = Math.hypot(b, H); for (const sd of [-1, 1]) F.push([[[-a, 0], [a, 0], [a, sd * b], [-a, sd * b]], (u, v) => H * (1 - sd * v / b), 0, H, ls, 0, sd < 0 ? col : col2]); }
      else if (rs === 3) { const m = Math.min(1.1, D * 0.12), h1 = 2.8, lm = Math.hypot(m, h1), lo = col.map(t => t * 0.96), lo2 = col.map(t => t * 0.9);
        for (const sd of [-1, 1]) F.push([[[-a, sd * b], [a, sd * b], [a - m, sd * (b - m)], [-a + m, sd * (b - m)]], (u, v) => h1 * (b - sd * v) / m, 0, h1, lm, 0, sd < 0 ? lo : lo2]);
        for (const se of [-1, 1]) F.push([[[se * a, -b], [se * a, b], [se * (a - m), b - m], [se * (a - m), -b + m]], (u, v) => h1 * (a - se * u) / m, 0, h1, lm, 1, se > 0 ? lo2 : lo]);
        hip(a - m, b - m, Math.min(2.2, (b - m) * 0.4), h1, col, col2); }
      else hip(a, b, H, 0, col, col2);
      const onEdge = (u, v) => { for (let k = 0; k < Pl.length; k++) { const A = Pl[k], B = Pl[(k + 1) % Pl.length], dx = B[0] - A[0], dz = B[1] - A[1], t = Math.max(0, Math.min(1, ((u - A[0]) * dx + (v - A[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(u - A[0] - dx * t, v - A[1] - dz * t) < 0.02) return true; } return false; };
      const cutQ = (S, q, mu, mv) => {   // (an outline cut to a plane's own, edge by edge)
        for (let k = 0; k < q.length && S.length > 2; k++) {
          const A = q[k], B = q[(k + 1) % q.length], nx = -(B[1] - A[1]), nz = B[0] - A[0]; if (!nx && !nz) continue;
          const sg = (mu - A[0]) * nx + (mv - A[1]) * nz > 0 ? 1 : -1, dd = (p) => ((p[0] - A[0]) * nx + (p[1] - A[1]) * nz) * sg, O = [];
          for (let i = 0; i < S.length; i++) { const p = S[i], r = S[(i + 1) % S.length], dp = dd(p), dr = dd(r); if (dp >= 0) O.push(p); if ((dp >= 0) !== (dr >= 0)) { const t = dp / (dp - dr); O.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); } }
          S = O; }
        const Q = []; for (const p of S) if (!Q.length || Math.hypot(p[0] - Q[Q.length - 1][0], p[1] - Q[Q.length - 1][1]) > 0.02) Q.push(p);
        while (Q.length > 2 && Math.hypot(Q[0][0] - Q[Q.length - 1][0], Q[0][1] - Q[Q.length - 1][1]) <= 0.02) Q.pop();
        return Q; };
      const tri2 = (Q) => THREE.ShapeUtils.triangulateShape(Q.map(p => new THREE.Vector2(p[0], p[1])), []);
      let T0 = null;
      for (const [q, hF, hb, hr, ls, end, cc] of F) {
        let mu = 0, mv = 0; for (const p of q) { mu += p[0] / q.length; mv += p[1] / q.length; }
        const put = (Q, ar, tr) => {
          const hs = Q.map(p => Math.max(hb, hF(p[0], p[1]))), V = Q.map((p, i) => W3(p[0], hs[i], p[1])), tt = hs.map(h => (h - hb) / (hr || 1));
          const C = tt.map(t => cc.map(x => x * (0.86 + 0.16 * Math.min(1, t)))), U = Q.map((p, i) => tu(p[end], ls * tt[i]));
          for (const [i, j, k] of tr) g.triO(V[i], V[j], V[k], C[i], [(V[i][0] + V[j][0] + V[k][0]) / 3, y - 9, (V[i][2] + V[j][2] + V[k][2]) / 3], C[j], C[k], U[i], U[j], U[k]);
          for (let i = 0; i < Q.length; i++) {   // (the wall up to the roof where the outline stands inside the box)
            const j = (i + 1) % Q.length, p = Q[i], r = Q[j], l = Math.hypot(r[0] - p[0], r[1] - p[1]); if (Math.max(hs[i], hs[j]) < 0.05 || l < 0.05 || !onEdge((p[0] + r[0]) / 2, (p[1] + r[1]) / 2)) continue;
            const sg = ar > 0 ? 1 : -1, inn = W3((p[0] + r[0]) / 2 - (r[1] - p[1]) / l * sg, hs[i] / 2, (p[1] + r[1]) / 2 + (r[0] - p[0]) / l * sg);
            if (fg && bay) atticW(fg, W3(p[0], 0, p[1]), W3(r[0], 0, r[1]), [[0, Math.max(0, hs[i])], [1, Math.max(0, hs[j])]], wall, inn, bay);
            else { const wg = fg || g, u0 = [0, 0], ui = [0, hs[i] / 2.8], uj = [0, hs[j] / 2.8];   // (in the facade's plaster, as the gable ends)
              if (hs[i] < 0.05) wg.triO(W3(p[0], 0, p[1]), W3(r[0], 0, r[1]), V[j], wall, inn, wall, wall, u0, u0, uj); else if (hs[j] < 0.05) wg.triO(W3(p[0], 0, p[1]), W3(r[0], 0, r[1]), V[i], wall, inn, wall, wall, u0, u0, ui);
              else wg.quadO(W3(p[0], 0, p[1]), W3(r[0], 0, r[1]), V[j], V[i], wall, inn, [u0, u0, uj, ui]); } } };
        const Q = cutQ(Pl, q, mu, mv), ar = Q.length > 2 ? areaP(Q) : 0; if (Math.abs(ar) < 0.2) continue;
        const tr = tri2(Q); let sum = 0, ok = true;   // (an outline with a yard can come out of the cut in pieces joined along the plane's edge: then piece by piece)
        for (const [i, j, k] of tr) { const ta = Math.abs((Q[j][0] - Q[i][0]) * (Q[k][1] - Q[i][1]) - (Q[k][0] - Q[i][0]) * (Q[j][1] - Q[i][1])) / 2; sum += ta;
          if (ta > 0.05 && !inPoly(Pl, (Q[i][0] + Q[j][0] + Q[k][0]) / 3, (Q[i][1] + Q[j][1] + Q[k][1]) / 3)) ok = false; }
        if (ok && Math.abs(sum - Math.abs(ar)) < 0.02 * Math.abs(ar) + 0.1) { put(Q, ar, tr); continue; }
        T0 = T0 || tri2(Pl);
        for (const [i, j, k] of T0) { const Qt = cutQ([Pl[i], Pl[j], Pl[k]], q, mu, mv), at = Qt.length > 2 ? areaP(Qt) : 0; if (Math.abs(at) < 0.02) continue;
          put(Qt, at, Qt.slice(2).map((_, m) => [0, m + 1, m + 2])); }
      }
      const over = (u, v, w) => inPoly(Pl, u - w, v) && inPoly(Pl, u + w, v);
      if (rs === 3) { const m = Math.min(1.1, D * 0.12); mansD(g, fg, W3, L, D, m, col.map(t => t * 0.96), col.map(t => t * 0.9), wall, over); return 0; }
      if (L * D > 70 && L > 5 && crH(bx, bz, 35) < 0.6) {   // (the chimney as gable()'s: on one slope near the ridge, where the house stands under it)
        const t = 0.72, sd = crH(bx, bz, 36) < 0.5 ? -1 : 1, lu = (crH(bx, bz, 37) - 0.5) * 2 * Math.max(0, gab ? a * 0.6 : a - t * b - 0.6), lv = sd * b * (1 - t), w = 0.55 + crH(bx, bz, 38) * 0.3, q = W3(lu, 0, lv);
        if (over(lu, lv - 0.5, 0.5) && over(lu, lv + 0.5, 0.5)) box(g, q[0], y + H * t - 0.5, q[2], w, 1.5 + H * (1 - t), w, rot, crH(bx, bz, 39) < 0.5 ? [0.56, 0.31, 0.24] : wall.map(v => v * 0.86), [0.17, 0.16, 0.16]); }
      if (!dorm) return 0;
      const ks = H / b, dm = Math.max(0.8, b * 0.15) + 1.5 / Math.max(0.3, ks - 0.27), span = gab ? L - 2.4 : 2 * (a - Math.min(1, dm / b) * b) - 1.8, nd = Math.min(4, Math.floor(span / 3.4)); let nb = 0;
      for (const sd of [-1, 1]) { const xs = []; for (let k = 0; k < nd; k++) { const x = (k - (nd - 1) / 2) * span / Math.max(1, nd); if (over(x, sd * (b - 0.4), 1) && over(x, sd * (b - dm), 1)) xs.push(x); }
        if (xs.length) nb += shedD(g, fg, W3, xs, sd, b, ks, sd < 0 ? col : col2, dorm, tu); }
      return nb;
    }
    // a flat roof over the footprint itself (not its box): a parapet round the edge, the gravel inside it, on the bigger blocks now and then
    // a setback top storey (Attikageschoss, 2.6 m in from the walls, windows all round) and a plant room or two
    // Its covering (flC, zhGravelTex's grain at 8 m a repeat): OSM's roof:colour where tagged; untagged (OSM tags no flat roof's
    // roof:material along the route) gravel everywhere (the user's choice, 25. 12. 2026)
    const GRV = [0.61, 0.6, 0.56];
    // what stands on the roofs by the road. An estimate: neither OSM nor swissBUILDINGS3D has it (docs/proge/zurich.md, Približki); it goes where it fits
    // on the measured roof. A flat one: the lift's house, ventilation, skylights, pipes, chimneys, solar panels, a line of slabs, a terrace. R: rings of
    // [x, z], the outline first; y: the gravel's height
    let nKit = 0, nTop = 0;
    function roofKit(g, R, y, col, bx, bz, st, cell) {
      const P = R[0]; if (!P || P.length < 3) return; let A = Math.abs(areaP(P)), ln = 0, ax = 1, az = 0; for (let k = 1; k < R.length; k++) A -= Math.abs(areaP(R[k])); if (A < 40) return; if (cell) A = cell[4];
      P.forEach((a, k) => { const b = P[(k + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > ln) { ln = l; ax = (b[0] - a[0]) / l; az = (b[1] - a[1]) / l; } });
      const ang = Math.atan2(az, ax), at = (u, v) => [u * ax - v * az, u * az + v * ax], h = (k) => crH(bx + k * 1.7, bz - k * 0.9, 84), used = cell ? cell[5] : [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of P) { const u = x * ax + z * az, v = z * ax - x * az; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const inR = (u, v) => { const [x, z] = at(u, v); return inPoly(P, x, z) && !R.some((r, k) => k && inPoly(r, x, z)); };
      if (cell) [u0, u1, v0, v1] = cell;
      else if (A > 480) { const nu = Math.max(1, Math.round((u1 - u0) / 24)), nv = Math.max(1, Math.round((v1 - v0) / 24)), du = (u1 - u0) / nu, dv = (v1 - v0) / nv; if (nu * nv > 1) { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { let q = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (inR(u0 + (i + (a + 0.5) / 4) * du, v0 + (j + (b + 0.5) / 4) * dv)) q++;
          const [x, z] = at(u0 + (i + 0.5) * du, v0 + (j + 0.5) * dv); if (q > 3 && nrDist(x, z) < 62) roofKit(g, R, y, col, bx + i * 13.7, bz + j * 9.1, st, [u0 + i * du, u0 + (i + 1) * du, v0 + j * dv, v0 + (j + 1) * dv, du * dv * q / 16, used]); } return; } }
      const fits = (u, v, a, b, m = 0.7) => { for (const q of used) if (Math.abs(q[0] - u) < q[2] + a + 0.35 && Math.abs(q[1] - v) < q[3] + b + 0.35) return false;
        const nu = Math.max(1, Math.ceil(a / 2)), nv = Math.max(1, Math.ceil(b / 2)); for (let i = -nu; i <= nu; i++) for (let j = -nv; j <= nv; j++) if ((Math.abs(i) === nu || Math.abs(j) === nv) && !inR(u + i / nu * (a + m), v + j / nv * (b + m))) return false; return true; };
      let sp = 0; const put = (a, b, tries = 8) => { let c = null, cd = 1e9, m = 0; for (let t = 0; t < tries && m < 3; t++) { sp++; const u = u0 + (u1 - u0) * (0.06 + 0.88 * h(sp)), v = v0 + (v1 - v0) * (0.08 + 0.84 * h(sp + 40)); if (!fits(u, v, a, b)) continue; m++; const [x, z] = at(u, v), d = nrDist(x, z); if (d < cd) { cd = d; c = [u, v]; } } if (c) used.push([c[0], c[1], a, b]); return c; };
      const B = (u, v, yb, w, ht, d, c, ct) => { const [x, z] = at(u, v); box(g, x, yb, z, w, ht, d, ang, c, ct, true); }, Q = (u, v, a, b, yy, c) => { const p = (i, j) => { const [x, z] = at(u + i * a, v + j * b); return [x, yy, z]; }; g.quadUp(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [c, c, c, c]); };
      const metal = [0.6, 0.61, 0.61], lead = [0.46, 0.46, 0.45], dark = [0.13, 0.135, 0.14], pl = col.map(v => v * 0.94), off = st === 3; nKit++;
      // the solar panels first (they need the most room): rows of dark panels, tilted to the south as far as the roof lets them
      if (A > 110 && h(1) < (off ? 0.4 : 0.24)) { const s = ax > 0 ? 1 : -1, np = Math.min(8, Math.floor((u1 - u0 - 3) / 1.75)), nr = Math.min(4, Math.floor((v1 - v0 - 2.5) / 1.7)); if (np > 2 && nr > 0) for (let q = np; q > 2; q -= 2) { const c = put(q * 0.875, nr * 0.85, 5); if (!c) continue;
        for (let r = 0; r < nr; r++) for (let i = 0; i < q; i++) { const u = c[0] + (i - (q - 1) / 2) * 1.75, v = c[1] + (r - (nr - 1) / 2) * 1.7, p = (a, b, yy) => { const [x, z] = at(u + a, v + b * s); return [x, yy, z]; }, k = 0.9 + 0.25 * h(r * 9 + i + 90), cl = [0.1 * k, 0.13 * k, 0.21 * k];
          g.quadUp(p(-0.84, 0.5, y + 0.14), p(0.84, 0.5, y + 0.14), p(0.84, -0.5, y + 0.44), p(-0.84, -0.5, y + 0.44), [cl, cl, cl, cl]); g.quadO(p(-0.84, -0.5, y), p(0.84, -0.5, y), p(0.84, -0.5, y + 0.44), p(-0.84, -0.5, y + 0.44), metal, p(0, 0, y)); } nTop += q * nr; break; } }
      // the lift's house, in the wall's plaster, with its own flat cap; a line of slabs leads to it
      if (A > 130 && h(2) < 0.85) { const w = 2.5 + 1.3 * h(3), d = 2.1 + 0.7 * h(4), c = put(w / 2, d / 2, 12); if (c) { const ht = 2 + 0.4 * h(5); B(c[0], c[1], y, w, ht, d, off ? metal : pl.map(v => v * 0.9)); B(c[0], c[1], y + ht, w + 0.3, 0.16, d + 0.3, lead, [0.52, 0.52, 0.5]); B(c[0] + w * 0.2, c[1], y + ht + 0.16, 0.7, 0.45, 0.7, metal, dark); nTop++;
        const s = c[0] > (u0 + u1) / 2 ? -1 : 1; for (let k = 0; k < 16; k++) { const u = c[0] + s * (w / 2 + 0.5 + k * 1.04); if (!fits(u, c[1], 0.45, 0.3, 0.4)) break; Q(u, c[1], 0.48, 0.3, y + 0.05, k % 3 ? [0.6, 0.59, 0.56] : [0.56, 0.55, 0.53]); } } }
      // ventilation: grey boxes with their fans' dark rings on top, a duct beside them
      for (let q = off ? Math.min(5, Math.max(1, Math.floor(A / 130))) : h(6) < 0.4 && A > 100 ? 1 : 0; q > 0; q--) { const w = 1.9 + 1.1 * h(q + 7), c = put(w / 2 + 0.2, 0.9, 6); if (!c) continue; B(c[0], c[1], y + 0.12, w, 1.05, 1.25, metal, [0.66, 0.67, 0.67]); nTop++;
        for (const i of w > 2.3 ? [-1, 1] : [0]) { const o = (k) => { const a = k / 8 * Math.PI * 2, [x, z] = at(c[0] + i * w / 4 + Math.cos(a) * 0.42, c[1] + Math.sin(a) * 0.42); return [x, y + 1.19, z]; }, m = at(c[0] + i * w / 4, c[1]); for (let k = 0; k < 8; k++) g.triUp([m[0], y + 1.19, m[1]], o(k), o(k + 1), [lead, dark, dark]); }
        const s = h(q + 14) < 0.5 ? -1 : 1, l = 2.4 + 2 * h(q + 16); if (fits(c[0] + s * (w / 2 + l / 2 + 0.6), c[1], l / 2, 0.25)) { used.push([c[0] + s * (w / 2 + l / 2), c[1], l / 2, 0.3]); B(c[0] + s * (w / 2 + l / 2), c[1], y + 0.3, l, 0.42, 0.46, [0.68, 0.69, 0.69]); B(c[0] + s * (w / 2 + l), c[1], y, 0.5, 0.8, 0.5, [0.64, 0.65, 0.65], dark); } }
      // a terrace: a wooden floor, green in tubs, a parasol
      if (!off && A > 70 && h(20) < 0.34) { const w = 4 + 2.4 * h(21), d = 3 + h(22), c = put(w / 2, d / 2, 10); if (c) { const nb = 6; for (let k = 0; k < nb; k++) { const t = 0.86 + 0.24 * h(k + 23); Q(c[0], c[1] + (k - (nb - 1) / 2) * d / nb, w / 2, d / nb / 2 - 0.03, y + 0.09, [0.5 * t, 0.37 * t, 0.26 * t]); } nTop++;
        for (const [i, j] of [[-1, -1], [1, -1], [-1, 1]]) { const gr = 0.8 + 0.4 * h(30 + i + 2 * j); B(c[0] + i * (w / 2 - 0.8), c[1] + j * (d / 2 - 0.3), y + 0.05, 1.5, 0.45, 0.5, [0.42, 0.4, 0.38]); B(c[0] + i * (w / 2 - 0.8), c[1] + j * (d / 2 - 0.3), y + 0.5, 1.4, 0.4, 0.44, [0.17 * gr, 0.28 * gr, 0.11 * gr], [0.24 * gr, 0.38 * gr, 0.15 * gr]); }
        const [px, pz] = at(c[0] + w * 0.16, c[1] + d * 0.12), pc = [[0.88, 0.85, 0.76], [0.62, 0.2, 0.16], [0.2, 0.34, 0.42]][Math.floor(h(34) * 2.99)]; cone(g, px, y + 2.1, pz, 1.35, 0.45, 8, pc.map(v => v * 0.86), pc, 0); } }
      // skylights in a row
      { const nl = Math.min(6, Math.floor(A / 90)), w = 0.6 + 0.2 * h(36); for (let q = nl; q > 0; q -= 2) { const c = put(q * 1.35, w, 6); if (!c) continue; for (let i = 0; i < q; i++) { const u = c[0] + (i - (q - 1) / 2) * 2.7, p = (a, b, yy) => { const [x, z] = at(u + a, c[1] + b); return [x, yy, z]; }, e = w * 0.72, gl = [0.62, 0.7, 0.76], gd = [0.5, 0.58, 0.65];
          B(u, c[1], y, w * 2, 0.35, w * 2, [0.7, 0.7, 0.68], [0.72, 0.72, 0.7]); g.quadUp(p(-e, -e, y + 0.56), p(e, -e, y + 0.56), p(e, e, y + 0.56), p(-e, e, y + 0.56), [gl, gl, gl, gl]);
          for (const [a, b, a2, b2] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadUp(p(a * w * 0.95, b * w * 0.95, y + 0.36), p(a2 * w * 0.95, b2 * w * 0.95, y + 0.36), p(a2 * e, b2 * e, y + 0.56), p(a * e, b * e, y + 0.56), [gd, gd, gd, gd]); } nTop += q; break; } }
      // chimneys and pipes
      if (!off) for (let q = A > 260 ? 2 : 1; q > 0; q--) { const c = put(0.7, 0.5); if (!c) continue; const w = 0.9 + 0.7 * h(q + 44); B(c[0], c[1], y, w, 1.5, 0.66, pl); B(c[0], c[1], y + 1.5, w + 0.18, 0.1, 0.84, lead); for (let i = -1; i < 2; i += 2) { const [x, z] = at(c[0] + i * w * 0.24, c[1]); cyl(g, x, y + 1.6, z, 0.13, 0.32, 6, [0.5, 0.33, 0.26], dark); } nTop++; }
      for (let q = Math.min(7, 2 + Math.floor(A / 70)); q > 0; q--) { const c = put(0.2, 0.2, 6); if (!c) continue; const [x, z] = at(c[0], c[1]), r = 0.11 + 0.1 * h(q + 50); cyl(g, x, y, z, r, 0.5 + 0.4 * h(q + 56), 6, [0.62, 0.62, 0.61], dark); nTop++; }
    }
    // a pitched one: the ridges' and hips' row of tiles and the valleys' sheet metal, the snow guards over the eaves (EV), windows in the slope
    function tileKit(rg, M, y0, rc, tk, EV) {
      const V = M.V, rd = rc.map(v => v * (tk === 1 ? 1.12 : 0.8)), val = tk === 2 ? rc.map(v => v * 0.8) : [0.36, 0.36, 0.35], four = (c) => [c, c, c, c], hp = (f, x, z) => y0 + f.gx * x + f.gz * z + f.c;
      for (const [[p, a, b], [q]] of M.inn) { const f = M.F[p], g = M.F[q]; if (f.fl || g.fl || f.gr < 0.2 || g.gr < 0.2 || f.gr > 3 || g.gr > 3 || Math.abs(f.h(a) - g.h(a)) > 0.04 || Math.abs(f.h(b) - g.h(b)) > 0.04) continue;
        const A = V[a], B = V[b], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 1.3) continue; const nx = -(B[1] - A[1]) / l, nz = (B[0] - A[0]) / l, df = f.gx * nx + f.gz * nz, dg = -g.gx * nx - g.gz * nz;   // (how the two planes go on from the edge: both down a ridge or a hip, both up a valley)
        const top = df < -0.12 && dg < -0.12; if (!top && !(df > 0.12 && dg > 0.12)) continue; const w = top ? 0.17 : 0.24, up = top ? 0.13 : 0.05, c = top ? rd : val, ya = y0 + f.h(a), yb = y0 + f.h(b); nTop++;
        for (const [s, d] of [[1, df], [-1, dg]]) rg.quadUp([A[0], ya + up, A[1]], [B[0], yb + up, B[1]], [B[0] + nx * s * w, yb + d * w + 0.05, B[1] + nz * s * w], [A[0] + nx * s * w, ya + d * w + 0.05, A[1] + nz * s * w], four(c)); }
      for (const [f, a, b, nx, nz, l] of EV) { if (l < 4 || f.gr < 0.3 || f.gr > 1.4) continue; const A = V[a], B = V[b], ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, p = (t, d, e) => { const x = A[0] + ux * t - nx * d, z = A[1] + uz * t - nz * d; return [x, hp(f, x, z) + e, z]; };
        const c = [0.34, 0.33, 0.32]; rg.quadUp(p(0.7, 0.62, 0.2), p(l - 0.7, 0.62, 0.2), p(l - 0.7, 0.72, 0.2), p(0.7, 0.72, 0.2), four(c)); rg.quadO(p(0.7, 0.62, 0.03), p(l - 0.7, 0.62, 0.03), p(l - 0.7, 0.62, 0.2), p(0.7, 0.62, 0.2), c, p(l / 2, 2, 0)); }
      for (const f of M.F) { if (f.fl || f.gr < 0.35 || f.gr > 1.5 || f.a < 16 || !f.R.length) continue; const r = f.R.map(q => q.map(i => V[i])), ex = f.gz / -f.gr, ez = f.gx / f.gr, sx = f.gx / f.gr, sz = f.gz / f.gr, k = 1 / Math.hypot(1, f.gr);
        let e0 = 1e9, e1 = -1e9, s0 = 1e9, s1 = -1e9; for (const [x, z] of r[0]) { const e = x * ex + z * ez, t = x * sx + z * sz; e0 = Math.min(e0, e); e1 = Math.max(e1, e); s0 = Math.min(s0, t); s1 = Math.max(s1, t); }
        const h = crH(r[0][0][0], r[0][0][1], 86), n = Math.min(5, Math.floor((e1 - e0) / 3.4)); if (h > 0.7 || s1 - s0 < 2.6) continue;
        for (let i = 0; i < n; i++) { if (crH(e0 + i * 3, s0, 87) < 0.3) continue; const e = e0 + (e1 - e0) * (i + 0.5) / n, t = s0 + (s1 - s0) * (0.42 + 0.1 * h), at = (a, b, u) => { const x = (e + a) * ex + (t + b * k) * sx, z = (e + a) * ez + (t + b * k) * sz; return [x, hp(f, x, z) + u, z]; };
          if (![[-0.7, -0.9], [0.7, -0.9], [0.7, 0.9], [-0.7, 0.9]].every(([a, b]) => { const p = at(a, b, 0); return inPoly(r[0], p[0], p[2]) && !r.some((q, j) => j && inPoly(q, p[0], p[2])); })) continue; nTop++;
          const fc = [0.3, 0.3, 0.31], gt = [0.44, 0.52, 0.59], gb = [0.26, 0.32, 0.38]; rg.quadUp(at(-0.48, -0.68, 0.1), at(0.48, -0.68, 0.1), at(0.48, 0.68, 0.1), at(-0.48, 0.68, 0.1), four(fc)); rg.quadUp(at(-0.36, -0.54, 0.13), at(0.36, -0.54, 0.13), at(0.36, 0.54, 0.13), at(-0.36, 0.54, 0.13), [gb, gb, gt, gt]); } }
    }
    function flatR(g, fg, pts, y, col, bx, bz, oc) {
      const P = cleanP(pts); if (P.length < 3) return false;
      const I = insetP(P, 0.35); if (!I) return false;
      const R2 = rng((Math.round(bx * 10) * 73856093) ^ (Math.round(bz * 10) * 19349663)), fr = flC.get(bx, bz);
      const sg = areaP(P) > 0 ? 1 : -1, cop = [0.66, 0.65, 0.62], cov = oc || vary(GRV, R2, 0.05), cw = col.map(v => v * 0.92), ci = col.map(v => v * 0.8);
      for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], a1 = I[k], b1 = I[(k + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const nx = -(b[1] - a[1]) / l * sg, nz = (b[0] - a[0]) / l * sg, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, inIn = [mx + nx, y, mz + nz], inOut = [mx - nx, y + 0.4, mz - nz];
        g.quadO([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 0.7, b[1]], [a[0], y + 0.7, a[1]], cw, inIn);
        g.quadO([a[0], y + 0.7, a[1]], [b[0], y + 0.7, b[1]], [b1[0], y + 0.7, b1[1]], [a1[0], y + 0.7, a1[1]], cop, [mx, y, mz]);
        g.quadO([a1[0], y + 0.7, a1[1]], [b1[0], y + 0.7, b1[1]], [b1[0], y + 0.15, b1[1]], [a1[0], y + 0.15, a1[1]], ci, inOut); }
      capP(fr, I, y + 0.15, cov, false, 8);
      const A = Math.abs(areaP(P)), h = crH(bx, bz, 17); let top = y + 0.15, Q = I;
      if (A > 450 && h < 0.55) {   // the setback top storey
        const I2 = insetP(P, 2.6);
        if (I2 && Math.abs(areaP(I2)) > A * 0.3 && I2.every(([x, z]) => inPoly(P, x, z))) {
          const wc = col.map(v => Math.min(1, v * 1.04));
          for (let k = 0; k < I2.length; k++) { const a = I2[k], b = I2[(k + 1) % I2.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.4) continue;
            const nx = -(b[1] - a[1]) / l * sg, nz = (b[0] - a[0]) / l * sg, bays = Math.max(1, Math.round(l / 3.4)), inIn = [(a[0] + b[0]) / 2 + nx, y + 1, (a[1] + b[1]) / 2 + nz];
            fg.quadO([a[0], y + 0.15, a[1]], [b[0], y + 0.15, b[1]], [b[0], y + 3.1, b[1]], [a[0], y + 3.1, a[1]], wc, inIn, [[0, 0.05], [bays, 0.05], [bays, 0.95], [0, 0.95]]);
            g.quadO([a[0], y + 3.1, a[1]], [b[0], y + 3.1, b[1]], [b[0], y + 3.4, b[1]], [a[0], y + 3.4, a[1]], cop, inIn); }
          capP(fr, I2, y + 3.4, cov.map(v => v * 0.95), false, 8); top = y + 3.4; Q = I2;
        }
      }
      // a plant room or two (lift and ventilation), where they fit on the roof
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of Q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const nb = REL ? 0 : A > 1500 ? 2 : A > 200 ? 1 : 0, ang = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]); if (REL) roofKit(g, [Q], top, col, bx, bz, REL.st);
      for (let q = 0; q < nb; q++) { const x = x0 + (x1 - x0) * (0.25 + 0.5 * crH(bx, bz, 18 + q)), z = z0 + (z1 - z0) * (0.25 + 0.5 * crH(bx, bz, 20 + q));
        if (inPoly(Q, x, z) && inPoly(Q, x + 1.6, z) && inPoly(Q, x - 1.6, z) && inPoly(Q, x, z + 1.6) && inPoly(Q, x, z - 1.6)) box(g, x, top, z, 3 + 2 * crH(bx, bz, 22 + q), 2.2, 2.4, ang, [0.6, 0.6, 0.58], [0.48, 0.48, 0.47]); }
      return true;
    }
    const RF = [[0.48, 0.27, 0.2], [0.42, 0.24, 0.19], [0.54, 0.32, 0.24], [0.46, 0.3, 0.26], [0.35, 0.36, 0.38], [0.38, 0.56, 0.48]];
    // the facades by OSM (ZD.fac, tools/zurich/facade.py): building:colour, building:material, roof:colour, building:levels and start_date
    // where they are tagged (along the route the colour of 7 houses, the levels of 541), the quarter (OSM's admin_level 10) for the rest.
    // Untagged, a house takes its quarter's and its age's look (docs/proge/zurich.md, Približki): the style, 0 tex.facade (shutters: the
    // hill's houses and villas), 1 alt (the old town's plaster, sandstone surrounds), 2 hist (the 19th century's sandstone blocks), 3 com
    // (the 20th century's shops and offices); the colour from the style's palette; the ground floor a shop front, an arcade, rusticated
    // stone or a plinth
    const FAC = ZD.fac || {}, FQ = FAC.q || '', FLV = FAC.lv || '', FY = FAC.yr || {}, FCOL = FAC.col || {}, FRC = FAC.rcol || {}, FMAT = FAC.mat || {};
    const hexC = (h) => /^[0-9a-f]{6}$/i.test(h || '') ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255) : null;
    const lvOf = (n) => { const c = FLV[n] || '0'; return c >= 'a' ? c.charCodeAt(0) - 87 : +c; };
    // the roofs by OSM too: roof:material (ZD.fac.rmat: 1 tiles, 2 slate, 3 sheet metal, 4 copper) and roof:levels (ZD.fac.rl, as lv: the attic
    // lived in, its shed dormers, the roof as high as its storeys need)
    const FRL = FAC.rl || '', FRM = FAC.rmat || {}, rlOf = (n) => { const c = FRL[n] || '0'; return c >= 'a' ? c.charCodeAt(0) - 87 : +c; };
    const PALS = [
      [[0.96, 0.95, 0.9], [0.96, 0.92, 0.8], [0.95, 0.9, 0.74], [0.92, 0.88, 0.82], [0.9, 0.9, 0.86], [0.94, 0.86, 0.78]],   // the hill: white, cream, light yellow, light grey, a pale salmon
      [[0.92, 0.78, 0.52], [0.95, 0.86, 0.66], [0.94, 0.75, 0.62], [0.95, 0.84, 0.8], [0.8, 0.86, 0.74], [0.86, 0.86, 0.84], [0.96, 0.95, 0.92],
        [0.96, 0.92, 0.8], [0.78, 0.83, 0.88], [0.86, 0.62, 0.5]],   // the old town: ochre, light ochre, salmon, pale pink, pale green, light grey, white, cream, grey-blue, terracotta
      [[0.8, 0.8, 0.72], [0.84, 0.82, 0.72], [0.86, 0.8, 0.68], [0.93, 0.89, 0.8], [0.86, 0.85, 0.82], [0.9, 0.84, 0.72]],   // the 19th century: grey-green and warm sandstone, cream, light grey, buff
      [[0.9, 0.88, 0.83], [0.8, 0.8, 0.79], [0.93, 0.92, 0.89], [0.84, 0.82, 0.78], [0.86, 0.84, 0.8]]];   // the shops and offices: light stone, greys
    const styleOf = (n, x, z, kind) => {
      const m = FMAT[n]; if (m === 3 || m === 5 || m === 7) return 3; if (m === 2) return 2;
      if (kind === 1 || kind === 2 || kind === 3) return 2;
      const y = parseInt(FY[n]) || 0, q = +FQ[n] || 0, h = crH(x, z, 31);
      if (y >= 1935) return 3; if (y && y < 1840) return q === 5 ? 0 : 1; if (y) return q === 1 && h < 0.3 ? 1 : 2;
      if (q === 1) return kind === 5 || kind === 6 ? (h < 0.5 ? 2 : 1) : h < 0.68 ? 1 : 0;   // the old town (Rathaus, Lindenhof)
      if (q === 2) return h < 0.6 ? 2 : 3;   // the City (Bahnhofstrasse)
      if (q === 3) return kind === 6 || h < 0.6 ? 2 : 0;   // the Hochschulen
      if (q === 4) return kind === 5 ? 3 : h < 0.75 ? 2 : 0;   // the lake (Mühlebach, Seefeld: Utoquai's blocks)
      return h < 0.65 ? 0 : 1;   // the hill (Hottingen, Fluntern, Hirslanden, Oberstrass)
    };
    const FS = [facC, FA, FH, FM], nSty = [0, 0, 0, 0]; let nCol = 0, nLv = 0, nRc = 0, nRl = 0, nRm = 0, nDorm = 0; const nTk = [0, 0, 0];
    const outOf = new Map(ZD.out.map(([k, fl]) => [k, flat2(fl)]));
    const BH = new Map(), BHC = 24;   // the footprints built, hashed (where the street trees and the poles may not stand)
    const bhPush = (pts) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let a = Math.floor(x0 / BHC); a <= Math.floor(x1 / BHC); a++) for (let b = Math.floor(z0 / BHC); b <= Math.floor(z1 / BHC); b++) { const k = a + ',' + b; let Lc = BH.get(k); if (!Lc) BH.set(k, Lc = []); Lc.push(pts); } };
    const inBld = (x, z) => { const Lc = BH.get(Math.floor(x / BHC) + ',' + Math.floor(z / BHC)); if (!Lc) return false; for (const p of Lc) if (inPoly(p, x, z)) return true; return false; };
    const freeAt = (x, z, r) => !inBld(x, z) && !inBld(x + r, z) && !inBld(x - r, z) && !inBld(x, z + r) && !inBld(x, z - r) && !isWater(x, z);
    // a house without a height in OSM takes the median of its tagged neighbours within 60 m (the blocks of one street are of one height: 4-6 storeys
    // in the town, 3-4 on the hill), when there are three of them; otherwise the defaults below
    const KH = new Map(), KHC = 60, homeK = (k) => k === 0 || k === 5 || k === 6 || k === 9;
    for (const [bx, bz, Lb, Wb, , Hb, kind] of ZD.bld) if (Hb > 3 && Lb * Wb >= 60 && homeK(kind)) { const k = Math.floor(bx / KHC) + ',' + Math.floor(bz / KHC); let Lc = KH.get(k); if (!Lc) KH.set(k, Lc = []); Lc.push(bx, bz, Hb); }
    const nbH = (x, z) => { const hs = [], cx = Math.floor(x / KHC), cz = Math.floor(z / KHC);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const Lc = KH.get((cx + a) + ',' + (cz + b)); if (Lc) for (let q = 0; q < Lc.length; q += 3) if ((Lc[q] - x) ** 2 + (Lc[q + 1] - z) ** 2 < KHC * KHC) hs.push(Lc[q + 2]); }
      if (hs.length < 3) return 0; hs.sort((p, q) => p - q); return hs[hs.length >> 1]; };
    let nNbH = 0;
    // the roof's shape: OSM's roof:shape where it is tagged (ZD.roof, one digit a house: 1 gabled, 2 hipped, 3 mansard, 4 flat, 5 pyramidal;
    // tools/zurich/roof.py); an untagged house draws from its tagged neighbours within 60 m (three of them at least), else from the mix
    // that OSM tags within 400 m of the route (pitched: gabled 36 %, mansard 30 %, hipped 24 %; flat 10 %); the big blocks flat as before
    const RS = ZD.roof || '', RK = new Map(), nRoof = [0, 0, 0, 0, 0, 0]; let nFlatP = 0;
    ZD.bld.forEach(([bx, bz], n) => { const c = +RS[n] || 0; if (!c) return; const k = Math.floor(bx / KHC) + ',' + Math.floor(bz / KHC); let Lc = RK.get(k); if (!Lc) RK.set(k, Lc = []); Lc.push(bx, bz, c); });
    const roofOf = (n, x, z, big, small, kind) => {
      const c = +RS[n] || 0; if (c) return c;
      if (big) return 4; if (small || !homeK(kind)) return 1;
      const cs = [], cx = Math.floor(x / KHC), cz = Math.floor(z / KHC), h = crH(x, z, 16);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const Lc = RK.get((cx + a) + ',' + (cz + b)); if (Lc) for (let q = 0; q < Lc.length; q += 3) if (Lc[q + 2] < 5 && (Lc[q] - x) ** 2 + (Lc[q + 1] - z) ** 2 < KHC * KHC) cs.push(Lc[q + 2]); }
      if (cs.length >= 3) return cs[Math.floor(h * cs.length)];
      return h < 0.36 ? 1 : h < 0.66 ? 3 : h < 0.9 ? 2 : 4; };
    /* ---- the true roofs: swisstopo's swissBUILDINGS3D 3.0 (ZD.rf, tools/zurich/stavbe.py: the encoding) for the buildings within 75 m of the
       race: the roof as faces (planes over a partition of its plan), the walls round it up to each edge's own height (rows of windows up to the
       eaves, the gables' in the attic), the steps between its faces (a higher wing's wall, a setback storey, a big dormer's front) ---- */
    const RFD = ZD.rf || [], rfN = (s, k) => { const d = (c) => c > 92 ? c - 36 : c - 35; return d(s.charCodeAt(k)) * 90 + d(s.charCodeAt(k + 1)); };
    function rfOf(n, bx, bz) {
      const s = RFD[n]; if (!s) return null;
      let k = 0; const nx = () => { const v = rfN(s, k); k += 2; return v; };
      const x0 = bx + (nx() - 4050) / 10, z0 = bz + (nx() - 4050) / 10, nv = nx(), nf = nx(), V = [], F = [];
      for (let q = 0; q < nv; q++) V.push([x0 + nx() / 10, z0 + nx() / 10]);
      for (let q = 0; q < nf; q++) { const gx = (nx() - 4050) / 500, gz = (nx() - 4050) / 500, h = (nx() - 4050) / 10, R3 = []; let nr = nx();
        while (nr--) { let m = nx(); const r = []; while (m--) { if (nv > 90) r.push(nx()); else { r.push(rfN('#' + s[k], 0)); k++; } } R3.push(r); }
        F.push({ gx, gz, gr: Math.hypot(gx, gz), h: V.map(() => 0), R: R3, c: h - gx * x0 - gz * z0 }); }
      // the edges: a face's own ring's, its inside on the left (sg); E: a|b -> its faces
      let aF = 0, aS = 0, aA = 0; const out = [], inn = [];
      const edges = () => { const E = new Map(); out.length = inn.length = 0; F.forEach((f, q) => (f.E || f.R).forEach((r, w) => { const o = (areaP(r.map(i => V[i])) > 0) === (w === 0) ? r : r.slice().reverse();
        for (let j = 0; j < o.length; j++) { const a = o[j], b = o[(j + 1) % o.length], key = a < b ? a * 8192 + b : b * 8192 + a, e = E.get(key); if (e) e.push([q, a, b]); else E.set(key, [[q, a, b]]); } }));
        for (const e of E.values()) if (e.length === 1) out.push(e[0]); else inn.push(e); };
      F.forEach((f) => { f.h = (i) => f.gx * V[i][0] + f.gz * V[i][1] + f.c; f.a = 0;
        f.R.forEach((r, w) => { const A = Math.abs(areaP(r.map(i => V[i]))); f.a += w ? -A : A; });
        aA += f.a; if (f.gr < 0.08) aF += f.a; else if (f.gr > 1.1) aS += f.a; });
      edges();
      for (const [, i, j] of out) { const A = V[i], B = V[j]; if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 0.15) { B[0] = A[0]; B[1] = A[1]; } }   // (an edge too short for a wall of its own closed up: no gap at the corner)
      // (the corners closed up above, and those that fell together when the data was rounded, out of the rings: triangulateShape drops a ring's
      // last point when it equals the first, and every index after it would name the wrong corner; a hole with nothing left in it goes too)
      // (a spike too, where the rounded ring runs out and back along one line: its sides cross and the triangles spill over the neighbour's roof. Of 0.1 m² at
      // most, a real sliver of the roof leaves a gap at the eaves; a wider one only where the ring's sides still cross)
      const spike = (A, B, C, w) => { const ax = A[0] - B[0], az = A[1] - B[1], cx = C[0] - B[0], cz = C[1] - B[1]; const p = Math.hypot(ax, az), q = Math.hypot(cx, cz); return ax * cx + az * cz > 0 && Math.abs(ax * cz - az * cx) < (w ? 0.12 * Math.max(p, q) : Math.min(0.05 * Math.max(p, q), 0.2)); };
      const side = (A, B, C) => (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), crosses = (A, B, C, D) => side(A, B, C) * side(A, B, D) < -1e-9 && side(C, D, A) * side(C, D, B) < -1e-9;
      const thin = [];   // (the spikes cut off a face's own side: its thin triangles, or a slit stays open where the neighbour keeps the corner)
      const tidy = () => { const at = new Map(), id = V.map((p, i) => { const k = p[0] + ',' + p[1]; if (!at.has(k)) at.set(k, i); return at.get(k); });   // (one index a place; f.E: the rings with their spikes still on, as the neighbour has the same corners: the edges' own)
        const one = (r) => r.map(i => id[i]).filter((i, k) => { const A = V[i], B = V[r[(k + 1) % r.length]]; return A[0] !== B[0] || A[1] !== B[1]; });
        for (const f of F) f.E = (f.E || f.R).map(one).filter(r => r.length > 1), f.R = f.R.map((r, h) => { r = one(r); const s0 = (areaP(r.map(i => V[i])) > 0) === (h === 0);
        for (let w = 0; w < 2 && (!w || r.some((i, j) => r.some((g, h) => h > j && crosses(V[i], V[r[(j + 1) % r.length]], V[g], V[r[(h + 1) % r.length]])))); w++) for (let k = 0; k < r.length && r.length > 2; k++) { const m = r.length, A = V[r[(k + m - 1) % m]], B = V[r[k]], C = V[r[(k + 1) % m]]; if (A[0] === B[0] && A[1] === B[1] || spike(A, B, C, w) && !r.some((i, j) => crosses(A, C, V[i], V[r[(j + 1) % m]]))) { const t = side(A, B, C); if (Math.abs(t) > 0.01 && (t > 0) === s0) thin.push([f, [r[(k + m - 1) % m], r[k], r[(k + 1) % m]]]); r.splice(k, 1); k = -1; } }
        return r; }).filter((r, k) => r.length > 2 && Math.abs(areaP(r.map(i => V[i]))) > (k ? 0.15 : 0.02)); };   // (a hole smaller than a flue is closed)
      tidy();
      // (a steep plane's corner that no other face has, beside a flatter one's edge: onto that edge, else the steep part's own jagged line leaves
      // notches under the roof over it (a mansard's: up to 0.8 m deep))
      const use = V.map(() => 0), lone = []; for (const f of F) for (const r of f.R) for (const i of r) use[i]++;
      for (const f of F) if (f.gr > 1.1) for (const r of f.R) for (const i of r) { if (use[i] !== 1) continue; const p = V[i], hp = f.h(i); let bd = 0.3, bq = null;
        for (const g of F) if (g.gr < f.gr * 0.5) for (const o of g.R) for (let k = 0; k < o.length; k++) { const a = o[k], b = o[(k + 1) % o.length], A = V[a], B = V[b], dx = B[0] - A[0], dz = B[1] - A[1], l = dx * dx + dz * dz; if (l < 0.01) continue;
          const t = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / l, 0, 1), x = A[0] + dx * t, z = A[1] + dz * t, e = Math.hypot(p[0] - x, p[1] - z);
          if (e < bd && Math.abs(g.h(a) + (g.h(b) - g.h(a)) * t - hp) < Math.min(1, f.gr * 0.35)) { bd = e; bq = [f, i, g, a, b, t, x, z, o]; } }
        if (bq) lone.push(bq); }
      for (const [, i, , , , , x, z] of lone) V[i] = [x, z];
      // (and that edge gets them too, so that it is one shared edge and no wall is drawn along it)
      for (const [, i, g, a, , t, , , o] of lone.slice().sort((p, q) => q[5] - p[5])) if (t > 0.001 && t < 0.999 && !o.includes(i)) {
        o.splice(o.indexOf(a) + 1, 0, i); for (const r of g.E) { const k = r.indexOf(a); if (k >= 0 && !r.includes(i)) { r.splice(k + 1, 0, i); break; } } }
      if (lone.length) tidy(); edges();
      // (a gap up to a flue's size between the planes, off by the corners' rounding, takes the flattest one's plane: its edges were drawn as
      // outer walls, a pale speck in the roof; one inside a single plane is closed already)
      const nxt = new Map(), left = new Set(out), nF = F.length; for (const e of out) { let l = nxt.get(e[1]); if (!l) nxt.set(e[1], l = []); l.push(e); }
      for (const e0 of out) { if (!left.has(e0)) continue; const l = [e0]; let k = -1;
        for (let e = e0; k < 0;) { const A = V[e[1]], B = V[e[2]], turn = (q) => { const C = V[q[2]], ux = B[0] - A[0], uz = B[1] - A[1], vx = C[0] - B[0], vz = C[1] - B[1]; return Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz); };
          const c = (nxt.get(e[2]) || []).filter(q => left.has(q) && (q === e0 || !l.includes(q))).sort((p, q) => turn(p) - turn(q))[0]; if (!c) break; if (c !== e0) l.push(e = c); k = c === e0 ? 0 : l.findIndex(q => q[1] === c[2]); }
        if (k < 0) { left.delete(e0); continue; }
        const g = l.slice(k), r = g.map(q => q[1]), A = areaP(r.map(i => V[i])); for (const q of g) left.delete(q); if (A >= 0 || A < -0.15) continue;
        const f = g.map(q => F[q[0]]).sort((p, q) => p.gr - q.gr)[0]; r.reverse();
        F.push({ gx: f.gx, gz: f.gz, gr: f.gr, c: f.c, h: f.h, a: -A, R: g.every(q => q[0] === g[0][0]) ? [] : [r], E: [r] }); }
      if (F.length > nF) edges();
      for (const [f, r] of thin) { const a = Math.abs(areaP(r.map(i => V[i]))); if (a > 0.005) F.push({ gx: f.gx, gz: f.gz, gr: f.gr, c: f.c, h: f.h, a, R: [r], E: [] }); }
      // (planes that meet within 0.2 m at a corner get one height there: a slit left open between two of them showed the lit rooms below. A steep
      // one's height is off by its slope times the corners' rounding: a mansard's steep part takes the height of the flatter one over it)
      const at = V.map(() => []); for (const f of F) for (const i of new Set([].concat(...f.R, ...f.E))) at[i].push([f, f.h(i)]);
      // (the flatter ones first among themselves, then every steep one to the nearest height it finds there: it must not pull a roof and the terrace under it together)
      at.forEach((l, i) => { const st = l.filter(e => e[0].gr > 1.1), H = []; l = l.filter(e => e[0].gr <= 1.1); if (!l.length) l = st.splice(0); l.sort((p, q) => p[1] - q[1]);
        const put = (f, h) => (f.wh = f.wh || new Map()).set(i, h);
        for (let k = 0, j; k < l.length; k = j) { let t = 0; for (j = k; j < l.length && l[j][1] - l[k][1] < 0.2; j++) t += l[j][1]; H.push(t / (j - k)); for (let q = k; q < j; q++) put(l[q][0], t / (j - k)); }
        for (const [f, h] of st) { let b = h, d = clamp(f.gr * 0.25, 0.2, 0.8); for (const y of H) if (Math.abs(y - h) < d) { d = Math.abs(y - h); b = y; } put(f, b); } });
      const hw = (g, i) => { const v = g.wh && g.wh.get(i); return v === undefined ? g.h(i) : v; }; for (const [f, i, g, a, b, t] of lone) { const h = hw(g, a) + (hw(g, b) - hw(g, a)) * t; for (const e of [f, g]) if (e.wh) e.wh.set(i, h); }
      for (const f of F) { const h = f.h; f.h = (i) => { const v = f.wh.get(i); return v === undefined ? h(i) : v; }; }
      const flat = aF > aA * 0.6; for (const f of F) f.fl = f.gr < 0.08 && (flat || f.a > 12);   // (a corner's small level piece on a tiled roof has no parapet)
      return { V, F, out, inn, flat, man: aS > aA * 0.15, area: aA };
    }
    // the race's street is wider than the true one: a house that stands in front of the barrier moves back along the road's normal, whole, instead
    // of being cut (6 m at most; null: it cannot, the old cut then)
    function rfBack(M) {
      let sx = 0, sz = 0;
      for (let it = 0; it < 8; it++) {
        let wd = 0.05, wi = -1, sd = 1;
        for (const [, a, b] of M.out) { const A = M.V[a], B = M.V[b], m = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 1.5));
          for (let q = 0; q < m; q++) { const nn = nrNear(A[0] + sx + (B[0] - A[0]) * q / m, A[1] + sz + (B[1] - A[1]) * q / m); if (nn.i < 0) continue;
            const dp = (nn.lat >= 0 ? T.br : T.bl)[nn.i] + 0.5 - Math.abs(nn.lat); if (dp > wd) { wd = dp; wi = nn.i; sd = nn.lat >= 0 ? 1 : -1; } } }
        if (wi < 0) { if (sx || sz) for (const p of M.V) { p[0] += sx; p[1] += sz; } M.sx = sx; M.sz = sz; if (sx || sz) for (const f of M.F) f.c -= f.gx * sx + f.gz * sz; return Math.hypot(sx, sz); }
        sx += T.nx[wi] * sd * (wd + 0.1); sz += T.nz[wi] * sd * (wd + 0.1); if (Math.hypot(sx, sz) > 6) return -1;
      }
      return -1;
    }
    // the walls round it (runs of outer edges in one line, their tops a profile), the ground floor and the storeys as wallsOf's
    // ---- the houses' relief (v7) ----
    // Real ledges on the walls that the lap sees, within 45 m of it: the chase camera looks down on them, so what stands out by a few decimetres shows most. A part
    // is its front and its top (its ends where they are deep enough to show), plain plaster in the facades' own material (PU: a spot of the tiles without a window),
    // so it goes with its house in the camera's cut-away. The sills, hoods and shop fascias lie on the painted ones. The roofs' heights and outlines are measured
    // (swissBUILDINGS3D), the styles from OSM; which house has balconies, a bay window, awnings or window boxes is chosen by its place: an estimate (docs/proge/zurich.md)
    let REL = null, nRel = 0; const RJ = [], PU = [0.05, 0.9], PU4 = [PU, PU, PU, PU], STO = [0.87, 0.84, 0.77], SILL = [[21, 43, 47], [17.5, 46.5, 48], [17, 47, 52], [5.6, 58.4, 48]], DROW = { 0: 7, 2: 6, 3: 5 };
    const AWN = [[0.86, 0.82, 0.72], [0.5, 0.13, 0.12], [0.14, 0.3, 0.2], [0.16, 0.22, 0.36], [0.52, 0.53, 0.54], [0.8, 0.62, 0.32], [0.86, 0.84, 0.8]], FASC = [[0.2, 0.21, 0.22], [0.16, 0.26, 0.2], [0.36, 0.13, 0.13], [0.78, 0.74, 0.66], [0.42, 0.33, 0.22], [0.17, 0.2, 0.3], [0.6, 0.6, 0.58]], RAIL = [[0.27, 0.28, 0.28], [0.27, 0.28, 0.28], [0.42, 0.3, 0.2], null];
    const clearOf = (x, z, m) => { const q = nrNear(x, z); return q.i < 0 || Math.abs(q.lat) > (q.lat >= 0 ? T.br : T.bl)[q.i] + m; };
    // whether the lap's camera, coming up to the wall, has it in front of it and on its outer side
    const seenW = (mx, mz, nx, nz) => { const i0 = nrNear(mx, mz).i; if (i0 < 0) return false; for (let d = 0; d <= 80; d += 10) { const j = (i0 - Math.round(d / T.ds) + T.N * 2) % T.N; if (nx * (T.px[j] - mx) + nz * (T.pz[j] - mz) > 1) return true; } return false; };
    // the ground floor's bays with a door: one for every ~16 m of a wall over 7 m
    const doorsOf = (a, len, gb) => { const n = Math.max(1, Math.round(len / 16)), o = []; for (let i = 0; i < n; i++) { const j = Math.min(gb - 1, Math.floor((i + 0.3 + 0.4 * crH(a[0] + i, a[1], 72)) / n * gb)); if (!o.length || j > o[o.length - 1]) o.push(j); } return o; };
    const reliefJob = (fg, A, B, y0, g0, lo, fl, bays, col, row, gb, dj, e0, e1, fr, ev, ch) => { if (REL && fl > 0) RJ.push({ ...REL, fg, A, B, y0, g0, lo, fl, bays, col, row, gb, dj, e0, e1, fr, ev, ch }); };
    function relief(J) {
      const { fg, A, B, y0, g0, lo, fl, bays, col, row, gb, dj, st, h1, h2 } = J, len = Math.hypot(B[0] - A[0], B[1] - A[1]), tx = (B[0] - A[0]) / len, tz = (B[1] - A[1]) / len, nx = tz, nz = -tx, mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
      const far = Math.max(0, nrDist(mx, mz) - len * 0.25); if (far > 55 || len < (J.ch ? 0.3 : 1.2) || !seenW(mx, mz, nx, nz)) return; nRel++;
      const lowT = LOD.tier === 0, near = far < (lowT ? 26 : 42), sh = (lo - g0) / fl, bw = len / bays, h3 = crH(mx, mz, 73), h4 = crH(mx, mz, 74), up = g0 > 0 ? 0 : 1;   // (up: the first storey over the street's)
      const O = (t, y, d) => [A[0] + tx * t + nx * d, y0 + y, A[1] + tz * t + nz * d], mix = (c, k) => col.map((v, i) => Math.min(1, v * (1 - k) + c[i] * k)), sc = mix(STO, st === 3 ? 0.35 : 0.65);
      const fr = (t0, t1, ya, yb, d, c) => fg.quadO(O(t0, ya, d), O(t1, ya, d), O(t1, yb, d), O(t0, yb, d), c, O((t0 + t1) / 2, (ya + yb) / 2, d - 1), PU4), top = (t0, t1, y, da, db, c, yb) => fg.quadUp(O(t0, y, da), O(t1, y, da), O(t1, yb ?? y, db), O(t0, yb ?? y, db), [c, c, c, c], PU4);
      const end = (t, s, ya, yb, da, db, c) => fg.quadO(O(t, ya, da), O(t, ya, db), O(t, yb, db), O(t, yb, da), c, O(t - s, (ya + yb) / 2, (da + db) / 2), PU4);
      const under = (t0, t1, y, d, c) => fg.quadO(O(t0, y, 0), O(t1, y, 0), O(t1, y, d), O(t0, y, d), c.map(v => v * 0.8), O((t0 + t1) / 2, y + 1, d / 2), PU4);   // (the underside: hardly seen, but without it the shadow shows a slit of light)
      const led = (t0, t1, y, d, h, c, e) => { fr(t0, t1, y - h, y, d, c); top(t0, t1, y, 0, d, c); if (d > 0.25) under(t0, t1, y - h, d, c); if (e) { end(t0, -1, y - h, y, 0, d, c); end(t1, 1, y - h, y, 0, d, c); } };
      const open = (t, d) => { const p = O(t, 0, d); return !inBld(p[0], p[2]) && clearOf(p[0], p[2], 0.35); }, cor = (t) => { const p = O(t, 0, -0.5); return !inBld(p[0], p[2]); }, x0 = J.ch ? 0.22 : J.e0 && cor(-0.6) ? 1 : 0, x1 = J.ch ? 0.22 : J.e1 && cor(len + 0.6) ? 1 : 0;   // (a free outer corner: the ledges go round it)
      const [w0, w1, wy] = SILL[st], bz = [], blk = new Set();   // (blk: the bays and storeys behind a balcony or a bay window: no sill there)
      // the cornice under the eaves (the roof's edge of a flat roof: the parapet's cap), a course over the ground floor, the corners' strips, a downpipe
      if (J.fr) { const d = st === 2 ? 0.34 : 0.17 + 0.09 * h1; led(-x0 * d, len + x1 * d, lo + 0.47, d, st === 2 ? 0.55 : 0.3, st === 2 ? sc.map(v => v * 0.93) : h2 < 0.6 ? [0.5, 0.51, 0.5] : [0.47, 0.42, 0.37], true); }
      else if (st === 2 && J.ev) { const d = 0.52 + 0.16 * h1; led(-x0 * d, len + x1 * d, lo - 0.04, d, 0.3, sc, true); if (near) fr(-x0 * 0.2, len + x1 * 0.2, lo - 0.75, lo - 0.34, 0.2, mix(STO, 0.4)); }
      if (g0 > 0 && (J.ch || len > 2.5)) led(-x0 * 0.16, len + x1 * 0.16, g0 + 0.16, st === 2 ? 0.2 : 0.14, 0.28, sc, false);
      if (J.ch) return;
      if (st === 2 && len > 5) for (const [t, s] of [[0, 1], [len - 0.55, 1]]) { fr(t, t + 0.55, g0 + 0.16, lo - 0.34, 0.08, sc); end(t, -1, g0 + 0.16, lo - 0.34, 0, 0.08, sc); end(t + 0.55, 1, g0 + 0.16, lo - 0.34, 0, 0.08, sc); }
      if (near && st < 3 && !J.fr && len > 4) { const t = h3 < 0.5 ? 0.62 : len - 0.74, c = h4 < 0.4 ? [0.36, 0.5, 0.44] : [0.4, 0.38, 0.35]; fr(t, t + 0.13, 0.2, lo - 0.3, 0.15, c); end(t, -1, 0.2, lo - 0.3, 0, 0.15, c); end(t + 0.13, 1, 0.2, lo - 0.3, 0, 0.15, c); }
      // bay windows: a storey to three over the street, their front with the wall's own window
      if (near && (st === 1 && h1 < 0.36 || st === 2 && h1 > 0.62 && h1 < 0.86) && len > 6 && bays > 1 && fl - up > 1 && g0 + up * sh > 3.4) {
        const j = st === 2 && bays > 2 ? Math.floor(bays / 2) : Math.floor(h3 * bays * 0.999), n = Math.min(fl - up - (st === 2 ? 1 : 0), st === 1 ? 1 + (h4 < 0.45 ? 1 : 0) : 3), t0 = (j + 0.06) * bw, t1 = (j + 0.94) * bw, d = st === 1 ? 0.75 : 0.95, ya = g0 + up * sh + 0.12, yb = g0 + (up + n) * sh - 0.1;
        if (n > 0 && open((t0 + t1) / 2, d + 0.4)) { const c = st === 1 ? [col, mix([0.62, 0.45, 0.3], 0.7), mix([0.5, 0.62, 0.52], 0.7), mix([0.9, 0.88, 0.82], 0.8)][Math.floor(h2 * 3.99)] : sc, u0 = fl * 64 + j, cp = h2 < 0.55 ? [0.42, 0.6, 0.53] : [0.45, 0.4, 0.38];
          fg.quadO(O(t0, ya, d), O(t1, ya, d), O(t1, yb, d), O(t0, yb, d), c, O((t0 + t1) / 2, (ya + yb) / 2, 0), [[u0 + 0.06, up], [u0 + 0.94, up], [u0 + 0.94, up + n], [u0 + 0.06, up + n]]);
          for (const [t, s] of [[t0, -1], [t1, 1]]) end(t, s, ya, yb, 0, d, c.map(v => v * 0.94));
          for (let k = 0; k <= n; k++) { const y = k < n ? g0 + (up + k) * sh + (k ? 0.12 : 0.3) : yb + 0.12, e = k < n ? 0.08 : 0.16; fr(t0 - e, t1 + e, y - 0.24, y, d + e, sc); for (const [t, s] of [[t0 - e, -1], [t1 + e, 1]]) end(t, s, y - 0.24, y, 0, d + e, sc); }
          const ry = yb + 0.12, rh = 0.75; fg.quadUp(O(t0 + 0.3, ry + rh, 0), O(t1 - 0.3, ry + rh, 0), O(t1 + 0.16, ry, d + 0.16), O(t0 - 0.16, ry, d + 0.16), [cp, cp, cp, cp], PU4);
          fg.triUp(O(t0 + 0.3, ry + rh, 0), O(t0 - 0.16, ry, d + 0.16), O(t0 - 0.16, ry, 0), [cp, cp, cp], [PU, PU, PU]); fg.triUp(O(t1 - 0.3, ry + rh, 0), O(t1 + 0.16, ry, d + 0.16), O(t1 + 0.16, ry, 0), [cp, cp, cp], [PU, PU, PU]);
          for (let k = 0; k < n; k++) blk.add(j + ',' + (up + k)); bz.push(j); nBay++; } }
      // balconies: one or two columns of them over the street
      if (near && (st === 0 && h2 < 0.55 || st === 2 && h2 < 0.42 || st === 1 && h2 < 0.05) && len > 5.5 && fl > up) {
        const two = bays > 4 && h4 < 0.5, js = two ? [1, bays - 2] : [Math.min(bays - 1, Math.floor(bays * (0.25 + 0.5 * h3)))], w = Math.min(bw * 0.88, st === 2 ? 2.7 : 3.2), d = st === 2 ? 0.95 : 1.25, rc = RAIL[Math.floor(h1 * 3.99)] || mix([0.93, 0.91, 0.86], 0.5);
        for (const j of js) { if (bz.includes(j)) continue; const t = (j + 0.5) * bw, t0 = t - w / 2, t1 = t + w / 2; if (!open(t0, d + 0.3) || !open(t1, d + 0.3)) continue;
          for (let k = up; k < fl - (st === 2 ? 1 : 0); k++) { const y = g0 + k * sh + 0.1; if (y < 2.6) continue; blk.add(j + ',' + k); nBalc++;
            fr(t0, t1, y - 0.22, y, d, sc); under(t0, t1, y - 0.22, d, sc); end(t0, -1, y - 0.22, y, 0, d, sc); end(t1, 1, y - 0.22, y, 0, d, sc); top(t0, t1, y, 0, d, mix([0.62, 0.6, 0.56], 0.8));
            const ra = y + (st === 2 ? 0.1 : 0.06), rb = y + 0.98; fr(t0, t1, ra, rb, d - 0.03, rc); fg.quadO(O(t0, ra, d - 0.09), O(t1, ra, d - 0.09), O(t1, rb, d - 0.09), O(t0, rb, d - 0.09), rc.map(v => v * 0.8), O(t, ra + 0.4, d + 1), PU4); top(t0, t1, rb, d - 0.12, d, rc.map(v => Math.min(1, v * 1.25)));
            for (const [q, s] of [[t0, 1], [t1, -1]]) { end(q, -s, ra, rb, 0, d, rc); end(q + s * 0.05, s, ra, rb, 0, d, rc.map(v => v * 0.8)); }
            if (crH(mx + k * 3.1, mz + j, 75) < 0.4) { const g = [0.24, 0.36, 0.16], fc = crH(mx + k, mz, 76) < 0.6 ? [0.78, 0.2, 0.2] : [0.85, 0.5, 0.6]; fr(t0 + 0.15, t1 - 0.15, rb - 0.22, rb + 0.08, d + 0.2, g); top(t0 + 0.15, t1 - 0.15, rb + 0.08, d - 0.02, d + 0.2, fc); } } } }
      // sills, and the 19th century's hoods over the windows (pediments on the first floor of some); offices: one line a storey, piers between the bays of some
      if (near) { const sl = mix(STO, 0.32), boxy = st < 2 && h4 < 0.3, ped = st === 2 && h3 < 0.45, hood = st === 2 && h2 < 0.8, fin = st === 3 && h1 > 0.35 && h1 < 0.75;
        if (fin) for (let j = 0; j <= bays; j++) { const t = Math.min(len - 0.34, Math.max(0, j * bw - 0.17)), c = mix(STO, 0.25); fr(t, t + 0.34, g0 + 0.16, lo - 0.1, 0.3, c); end(t, -1, g0 + 0.16, lo - 0.1, 0, 0.3, c); end(t + 0.34, 1, g0 + 0.16, lo - 0.1, 0, 0.3, c); }
        for (let k = 0; k < fl; k++) { const y = g0 + (k + (64 - wy) / 64) * sh + 0.02;
          if (st === 3) { const d = h1 < 0.35 ? 0.4 : 0.14; led(0, len, y, d, h1 < 0.35 ? 0.22 : 0.12, sc, h1 < 0.35); continue; }
          for (let j = 0; j < bays; j++) { if (blk.has(j + ',' + k)) continue; const t0 = (j + w0 / 64) * bw, t1 = (j + w1 / 64) * bw;
            if (boxy && k < up + 2 && crH(mx + j * 2.3, mz + k * 5.1, 77) < 0.75) { fr(t0, t1, y - 0.1, y + 0.2, 0.3, [0.25, 0.38, 0.17]); top(t0, t1, y + 0.2, 0.05, 0.3, crH(mx, mz + j, 78) < 0.7 ? [0.8, 0.22, 0.2] : [0.86, 0.52, 0.62]); }
            else led(t0, t1, y, 0.11, 0.09, sl, false);
            if (hood && !(k === fl - 1 && h2 > 0.5)) { const yh = g0 + (k + 0.9125) * sh, a = (j + 14 / 64) * bw, b = (j + 50 / 64) * bw, m = (a + b) / 2;
              if (ped && k === up) { const d = 0.2, p = 0.42; fr(a, b, yh - 0.14, yh, d, sl); fg.triO(O(a, yh, d), O(b, yh, d), O(m, yh + p, d), sl, O(m, yh, d - 1), sl, sl, PU, PU, PU); for (const [t, u] of [[a, m], [m, b]]) { const ya = t === a ? yh : yh + p, yb = t === a ? yh + p : yh; fg.quadUp(O(t, ya, 0), O(u, yb, 0), O(u, yb, d + 0.05), O(t, ya, d + 0.05), [sl, sl, sl, sl], PU4); } }
              else led(a, b, yh + 0.05, 0.18, 0.15, sl, false); } } } }
      // the street: shop fascias and awnings, a canopy and a step at the doors
      if (near && row >= 0 && g0 > 3 && gb > 0) { const w = len / gb;
        if (row === 0) for (let j = 0; j < gb;) { const h = crH(mx + j * 1.7, mz - j, 79), n = Math.min(gb - j, 1 + Math.floor(h * 2.99)), a = j * w + 0.22, b = (j + n) * w - 0.22, hh = crH(mz + j, mx, 80); j += n; if (b - a < 1.5) continue;
          led(a, b, g0 - 0.36, 0.16, 0.6, FASC[Math.floor(hh * 6.99)], false);
          if (crH(mx - j, mz + j, 81) < 0.62 && open(a, 1.7) && open(b, 1.7)) { const c = AWN[Math.floor(crH(mx + j, mz, 82) * 6.99)], ya = 3.2, yb = 2.55, d = 1.35, c2 = c.map(v => v * 0.88), ns = crH(mx, mz - j, 83) < 0.3 ? Math.max(4, Math.round((b - a) / 0.5)) : 1; nAwn++;
            for (let i = 0; i < ns; i++) { const u = a + (b - a) * i / ns, v = a + (b - a) * (i + 1) / ns, k = i % 2 ? [0.9, 0.88, 0.82] : c; top(u, v, ya, 0.1, d, k, yb); fr(u, v, yb - 0.24, yb, d, k.map(q => q * 0.92)); }
            for (const [t, s] of [[a, -1], [b, 1]]) fg.triO(O(t, ya, 0.1), O(t, yb, d), O(t, yb, 0.1), c2, O(t - s, 2.8, 0.5), c2, c2, PU, PU, PU); } }
        for (const j of dj || []) { const t = (j + 0.5) * w; if (!open(t, 1.3)) continue; led(t - 0.95, t + 0.95, 0.16, 0.5, 0.6, [0.66, 0.64, 0.6], true); if (row !== 0) led(t - 1.05, t + 1.05, row === 2 ? 3.75 : 3.05, row === 2 ? 0.55 : 0.95, 0.14, row === 2 ? sc : [0.42, 0.42, 0.42], true); } }
    }
    let nBay = 0, nBalc = 0, nAwn = 0, nRound = 0;
    function rfWalls(M, y0, col, bay, gf, lv, fg) {
      const nxt = new Map(), V = M.V; for (const e of M.out) { let l = nxt.get(e[1]); if (!l) nxt.set(e[1], l = []); l.push(e); }
      const left = new Set(M.out), hs = M.out.map(([q, a, b]) => [Math.min(M.F[q].h(a), M.F[q].h(b)), Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1])]).sort((p, q) => p[0] - q[0]);
      let tl = 0, H = 3; for (const h of hs) tl += h[1]; let ac = 0; for (const h of hs) { ac += h[1]; if (ac > tl * 0.5) { H = h[0]; break; } }   // (the eaves' height: the median)
      if (H < 6.8 && gf !== 0) gf = -1; const G0 = gf < 0 ? 0 : gf === 4 ? 5.4 : gf === 3 ? 3.6 : 4.2, nf = lv > 0 ? lv - (G0 > 0 ? 1 : 0) : 0, sh0 = (H - G0) / Math.max(1, nf), sh = nf > 0 && sh0 > 2.4 && sh0 < 5.5 ? sh0 : Math.max(2.6, (H - G0) / Math.max(1, Math.round((H - G0) / 3.3)));
      const run = (es, ch) => {
        const a = V[es[0][1]], b = V[es[es.length - 1][2]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.15) return;
        const tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len, I = [(a[0] + b[0]) / 2 - tz, 0, (a[1] + b[1]) / 2 + tx], P = (t, y) => [a[0] + tx * t, y0 + y, a[1] + tz * t];
        const prof = [], tAt = (i) => (V[i][0] - a[0]) * tx + (V[i][1] - a[1]) * tz; let lo = 1e9, hi = -1e9;
        for (const [q, i, j] of es) { const f = M.F[q], ha = Math.max(1.5, f.h(i)), hb = Math.max(1.5, f.h(j)), fl = f.fl ? 0.45 : 0; prof.push([tAt(i) / len, ha + fl], [tAt(j) / len, hb + fl]); lo = Math.min(lo, ha + fl, hb + fl); hi = Math.max(hi, ha + fl, hb + fl); }
        const h0 = prof[0][1], h1 = prof[prof.length - 1][1], flat = hi - lo < 0.35 && prof.every(([t, h]) => Math.abs(h - h0 - (h1 - h0) * t) < 0.05); if (flat) lo = (lo + hi) / 2;
        const bays = Math.max(1, Math.round(len / bay)), pl = len < 2 && !ch; let grw = -1, gbn = 0, dj = null; let g0 = 0; I[1] = y0 + lo / 2;
        if (gf >= 0 && lo > G0 + 1 && !pl) { const row = gf === 4 || ARC.length && len > 3 && arcAt(a, b) ? 1 : gf, [v0, v1] = gRow(row), gb = Math.max(1, Math.round(len / (gf === 4 ? 4.6 : row === 1 ? 3.8 : bay))); g0 = G0; if (row === 1) nArc++; grw = row; gbn = gb;
          const gc = gf === 0 ? col.map(v => Math.min(1, v * 0.97)) : col, w = len / gb, gq = (t0, t1, u0, u1, r) => { const [v0, v1] = gRow(r); gfl.get(a[0], a[1]).quadO(P(t0, -0.5), P(t1, -0.5), P(t1, G0), P(t0, G0), gc, I, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); };
          if (ch) gq(0, len, ch[0], ch[1], row);
          else { if (REL && len > 7 && DROW[row]) dj = doorsOf(a, len, gb); let j = 0; for (const d of dj || []) { if (d > j) gq(j * w, d * w, j, d, row); gq(d * w, (d + 1) * w, d, d + 1, DROW[row]); j = d + 1; } if (j < gb) gq(j * w, len, j, gb, row); } }
        if (gf === 4 && g0 && lo - g0 > 3.6 && len > 7) {   // (the main station: its great windows over the arcade, a cornice, plain ashlar above)
          const [v0, v1] = gRow(4), gb = Math.round(len / 8.6), h = Math.min(lo, g0 + 9); gfl.get(a[0], a[1]).quadO(P(0, g0), P(len, g0), P(len, h), P(0, h), col, I, [[0, v0], [gb, v0], [gb, v1], [0, v1]]);
          for (const y of [g0, h]) { const c = col.map(v => Math.min(1, v * 1.12)), n = (t) => { const q = P(t, y); return [q[0] + tz * 0.5, q[1], q[2] - tx * 0.5]; }; fg.quadUp(P(0, y + 0.1), P(len, y + 0.1), n(len), n(0), [c, c, c, c]); }
          g0 = h; if (lo - g0 < 0.1) g0 = lo - 0.1; }
        const fl = pl ? 0 : Math.max(1, Math.round((lo - g0) / sh)), u = pl || gf === 4 && g0 > G0 ? 0 : bays; const e0 = flat ? h0 : lo, e1 = flat ? h1 : lo;   // (nearly level eaves: the wall's top follows them, no slit under the roof's higher end)
        fg.quadO(P(0, g0 || -0.5), P(len, g0 || -0.5), P(len, e1), P(0, e0), col, I, ch ? [[fl * 64 + ch[0], 0], [fl * 64 + ch[1], 0], [fl * 64 + ch[1], fl], [fl * 64 + ch[0], fl]] : [[fl * 64, 0], [fl * 64 + u, 0], [fl * 64 + u, fl], [fl * 64, fl]]);
        if (REL && !pl && gf !== 4) { const pe = M.out.find(e => e[2] === es[0][1]), ne = (nxt.get(es[es.length - 1][2]) || [])[0], dt = (e) => e ? (V[e[2]][0] - V[e[1]][0]) * tz - (V[e[2]][1] - V[e[1]][1]) * tx : 0;   // (dt: how far the next wall leads out of this one's plane: its corner is an outer one or not)
          reliefJob(fg, a, b, y0, g0, Math.min(e0, e1), fl, bays, col, grw, gbn, dj, dt(pe) > 0.05, dt(ne) < -0.05, M.F[es[0][0]].fl, flat, !!ch); }
        if (flat) return;
        let up = true, uni = true; for (let k = 1; k < prof.length; k++) { const d = prof[k][1] - prof[k - 1][1]; if (d < -0.05) up = false; else if (d > 0.05 && !up) uni = false; if (prof[k][0] - prof[k - 1][0] < 1e-4 && Math.abs(d) > 0.2) uni = false; }
        if (uni) { const pf = []; for (const [t, h] of prof) if (!pf.length || t - pf[pf.length - 1][0] > 1e-4) pf.push([t, Math.max(0, h - lo)]); pf[0][0] = 0; pf[pf.length - 1][0] = 1; if (pf.length > 1) atticW(fg, P(0, lo), P(len, lo), pf, col, I, bay); }
        else for (let k = 0; k < prof.length; k += 2) { const [t0, h0] = prof[k], [t1, h1] = prof[k + 1]; if (Math.max(h0, h1) - lo < 0.05) continue; I[0] = a[0] + tx * len * (t0 + t1) / 2 - tz; I[2] = a[1] + tz * len * (t0 + t1) / 2 + tx;
          fg.quadO(P(t0 * len, lo), P(t1 * len, lo), P(t1 * len, h1), P(t0 * len, h0), col, I, [[0, 0], [0, 0], [0, 1], [0, 1]]); }
      };
      const okN = (e, f) => { const a = V[e[1]], b = V[e[2]], c = V[f[2]], ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1], l = Math.hypot(ux, uz) * Math.hypot(vx, vz);
        return ux * vx + uz * vz > l * 0.996 && Math.abs(M.F[e[0]].h(e[2]) - M.F[f[0]].h(f[1])) < 1.2; };
      const RN = []; for (const e0 of M.out) { if (!left.has(e0)) continue;
        let s = e0; for (let g = 0; g < 400; g++) { const p = M.out.find(e => e[2] === s[1] && left.has(e) && okN(e, s)); if (!p || p === e0) break; s = p; }   // (back to where its line begins)
        const es = [s]; left.delete(s); for (;;) { const l = es[es.length - 1], c = (nxt.get(l[2]) || []).find(e => left.has(e) && okN(l, e)); if (!c) break; es.push(c); left.delete(c); }
        RN.push(es); }
      // (a rounded front, short pieces that turn a little from one to the next: together they get the windows of one wall, not bare plaster)
      const dir = (es) => { const p = V[es[0][1]], q = V[es[es.length - 1][2]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; }, beg = new Map(RN.map(es => [es[0][1], es])), fin = new Map(RN.map(es => [es[es.length - 1][2], es])), dn = new Set();
      const bend = (e, f) => { const p = dir(e), q = dir(f); return p[2] < 3 && q[2] < 3 && p[0] * q[0] + p[1] * q[1] > 0.8; };
      for (const es of RN) { if (dn.has(es)) continue; let s = es; for (let g = 0; g < 80; g++) { const p = fin.get(s[0][1]); if (!p || p === es || dn.has(p) || !bend(p, s)) break; s = p; }
        const ch = [s]; dn.add(s); for (;;) { const l = ch[ch.length - 1], q = beg.get(l[l.length - 1][2]); if (!q || dn.has(q) || !bend(l, q)) break; ch.push(q); dn.add(q); }
        const L = ch.reduce((t, e) => t + dir(e)[2], 0); if (ch.length < 2 || L < 2.2) { for (const e of ch) run(e); continue; }
        const nB = Math.max(1, Math.round(L / bay)); let t = 0, k = 0; nRound++; for (const e of ch) { const l = dir(e)[2], h = Math.max(l / bay / 2, 0.34), c = 48.5 + k++ % 15; run(e, l > 1.3 ? [c - h, c + h] : [48 + t / L * nB, 48 + (t + l) / L * nB]); t += l; } }
      return H;
    }
    function rfRoof(M, y0, col, bay, fg, rg, fr, rc, tk, cov, cop, near) {
      const V = M.V, tu = RUV[tk], cw = col.map(v => v * 0.92), rs = rc.map(v => v * 0.62), ck = rc.map(v => v * 0.9);   // (a low step between two planes: the roof's own colour, no white bar across it)
      let n3 = 0;
      // (a plane under 2.5 m wide on average; whether it has an edge of its own; whether a wall over 1.5 m stands on it)
      for (const f of M.F) f.slim = f.a * 2 <= 2.5 * f.R.reduce((s, r) => s + r.reduce((t, i, k) => t + Math.hypot(V[i][0] - V[r[(k + 1) % r.length]][0], V[i][1] - V[r[(k + 1) % r.length]][1]), 0), 0);
      for (const [q, a, b] of M.out) if (Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1]) > 2) M.F[q].edge = true;
      for (const [[p, a, b], [q]] of M.inn) { const f = M.F[p], g = M.F[q], d = Math.min(f.h(a) - g.h(a), f.h(b) - g.h(b)), e = Math.max(f.h(a) - g.h(a), f.h(b) - g.h(b)); if (d > 1.5) g.foot = true; else if (e < -1.5) f.foot = true; }
      const covT = cov.map(v => v * 0.55);   // (a narrow terrace between the parapet and the wall behind it: hardly any sky; the shadow map also lets the sun in along a wall's foot)
      M.F.forEach((f, q) => {
        const cs = f.R.map(r => r.map(i => new THREE.Vector2(V[i][0], V[i][1]))), ids = [].concat(...f.R); if (!cs.length) return;
        const ix = THREE.ShapeUtils.triangulateShape(cs[0], cs.slice(1)), fl = f.fl, fz = f.gr < 0.08, ex = fz ? 1 : f.gz / -f.gr, ez = fz ? 0 : f.gx / f.gr, sl = Math.hypot(1, f.gr);
        let lo = 1e9, hi = -1e9; for (const i of ids) { const h = f.h(i); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        const sd = 0.96 + 0.08 * crH(V[ids[0]][0], V[ids[0]][1], 60), at = (i) => [V[i][0], y0 + f.h(i), V[i][1]], uv = fl ? (i) => [V[i][0] / 8, V[i][1] / 8] : fz ? (i) => tu(V[i][0], V[i][1]) : (i) => tu(V[i][0] * ex + V[i][1] * ez, (V[i][0] * f.gx + V[i][1] * f.gz) / f.gr * sl);
        const c = fl ? () => f.slim && f.foot ? covT : cov : (i) => { const k = sd * (0.88 + 0.16 * (f.h(i) - lo) / Math.max(0.5, hi - lo)); return [rc[0] * k, rc[1] * k, rc[2] * k]; }, g = fl ? fr : rg;
        for (const [a, b, d] of ix) { const A = at(ids[a]), B = at(ids[b]), D = at(ids[d]); g.triUp(A, B, D, [c(ids[a]), c(ids[b]), c(ids[d])], [uv(ids[a]), uv(ids[b]), uv(ids[d])]); n3++; }
      });
      for (const [q, a, b] of M.out) { const f = M.F[q]; if (!f.fl) continue;   // (a flat roof's edge: a parapet's coping)
        const A = V[a], B = V[b], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 0.5) continue; const nx = -(B[1] - A[1]) / l * 0.45, nz = (B[0] - A[0]) / l * 0.45, ha = y0 + f.h(a), hb = y0 + f.h(b);
        rg.quadUp([A[0], ha + 0.45, A[1]], [B[0], hb + 0.45, B[1]], [B[0] + nx, hb + 0.03, B[1] + nz], [A[0] + nx, ha + 0.03, A[1] + nz], [cop, cop, cop, cop]); }
      // (a step's windows: only in one tall enough for them, not onto a slot between two roofs (a narrow terrace has an edge of its own) and not round the end of a vault, whose short steps carry its roof)
      for (const e of M.inn) { const f = M.F[e[0][0]], g = M.F[e[1][0]], [, a, b] = e[0], da = f.h(a) - g.h(a), db = f.h(b) - g.h(b); if (Math.max(Math.abs(da), Math.abs(db)) < 0.03) continue;
        const A = V[a], B = V[b], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 0.1) continue; const m = (da + db) / 2, s = m > 0 ? 1 : -1, hi = m > 0 ? f : g, lw = m > 0 ? g : f;   // (f lies on the left of a -> b)
        const I = [(A[0] + B[0]) / 2 - (B[1] - A[1]) / l * s, y0 + (hi.h(a) + lw.h(a)) / 2, (A[1] + B[1]) / 2 + (B[0] - A[0]) / l * s], mn = Math.min(da * s, db * s), P = (i, h) => [V[i][0], y0 + h, V[i][1]];
        const mx = Math.max(Math.abs(da), Math.abs(db)), fall = Math.abs(lw.h(a) - lw.h(b)) / l, tiled = !lw.fl && lw.gr > 0.25 && lw.gr < 2.5;
        // (on a pitched roof up to a storey high: a dormer. Its cheek runs down the slope and is clad as the roof is, its front lies along the eaves and has a window)
        const cheek = mx < 3.4 && tiled && fall > lw.gr * 0.5, front = !cheek && mn > 0.7 && Math.abs(m) > 1.05 && mx < 3.4 && l > 0.9 && tiled;
        const w = front || !cheek && mn > 1.9 && l > (hi.gr > 0.02 && hi.gr < 1.5 ? 2.2 : 0.9) && !(lw.slim && !lw.edge), cs = mx < 0.75 ? rs : cheek || mx < 3.4 && l < 0.9 && !lw.fl ? ck : cw, u = w ? Math.max(1, Math.round(l / (front ? 1.7 : mn < 2.2 ? 2.4 : bay))) : 0;
        if (cheek) nCheek++; if (front) nFrontD++; const v = w ? Math.max(1, Math.round((da + db) * s / 2 / 3.2)) : 1;
        // (what is clad as the roof goes with the roofs, in their tiles: in the facades' material it would shine at night)
        const rf = cs !== cw && !w, G = rf ? rg : fg, uh = (x, h, d) => rf ? tu(x, h) : d;
        if (da * s <= 0.02) G.triO(P(a, hi.h(a)), P(b, lw.h(b)), P(b, hi.h(b)), cs, I, cs, cs, uh(0, hi.h(a), [0, 0]), uh(l, lw.h(b), [0, 0]), uh(l, hi.h(b), [0, 1]));
        else if (db * s <= 0.02) G.triO(P(b, hi.h(b)), P(a, lw.h(a)), P(a, hi.h(a)), cs, I, cs, cs, uh(l, hi.h(b), [0, 0]), uh(0, lw.h(a), [0, 0]), uh(0, hi.h(a), [0, 1]));
        else G.quadO(P(a, lw.h(a)), P(b, lw.h(b)), P(b, hi.h(b)), P(a, hi.h(a)), w ? col : cs, I, [uh(0, lw.h(a), [0, 0]), uh(l, lw.h(b), [u, 0]), uh(l, hi.h(b), [u, v]), uh(0, hi.h(a), [0, v])]); }
      if (!near) return n3;
      // (near the road: the gutter along the eaves, a dark strip 0.3 m out of the wall that also draws the eaves' line; the chimneys by the ridge)
      // (the eaves: the tiles carried on for 0.42 m over the wall (not over the 19th century's cornice, nor at a mansard's foot), then the gutter)
      const EV = []; for (const [q, a, b] of M.out) { const f = M.F[q]; if (f.gr < 0.08 || Math.abs(f.h(a) - f.h(b)) > 0.3) continue;
        const A = V[a], B = V[b], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 1.5) continue; const nx = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l; if (nx * f.gx + nz * f.gz > 0) continue;   // (the roof falls towards the edge)
        EV.push([f, a, b, nx, nz, l]); }
      for (const [f, a, b, nx, nz, l] of EV) { const A = V[a], B = V[b], ov = REL && REL.st !== 2 && f.gr > 0.15 && f.gr < 1.3 ? 0.42 : 0, gw = ov ? 0.16 : 0.3, ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, sl = Math.hypot(1, f.gr), dh = (nx * f.gx + nz * f.gz) * ov;
        const e0 = ov && EV.some(e => e[2] === a && e[3] * ux + e[4] * uz < -0.3) ? ov : 0, e1 = ov && EV.some(e => e[1] === b && e[3] * ux + e[4] * uz > 0.3) ? ov : 0, ha = y0 + f.h(a) + 0.04, hb = y0 + f.h(b) + 0.04;   // (e0, e1: the next side has eaves too: round the corner)
        const p0 = [A[0] + nx * ov - ux * e0, ha + dh, A[1] + nz * ov - uz * e0], p1 = [B[0] + nx * ov + ux * e1, hb + dh, B[1] + nz * ov + uz * e1];
        if (ov) { const uv = (p) => tu((p[0] * f.gz + -p[2] * f.gx) / -f.gr, (p[0] * f.gx + p[2] * f.gz) / f.gr * sl), k = 0.86, c = [rc[0] * k, rc[1] * k, rc[2] * k], q0 = [A[0], ha, A[1]], q1 = [B[0], hb, B[1]]; rg.quadUp(q0, q1, p1, p0, [c, c, c, c], [uv(q0), uv(q1), uv(p1), uv(p0)]); }
        rg.quadUp(p0, p1, [p1[0] + nx * gw, p1[1] - 0.02, p1[2] + nz * gw], [p0[0] + nx * gw, p0[1] - 0.02, p0[2] + nz * gw], [GUT, GUT, GUT, GUT]);
        if (ov) rg.quadO([p0[0] + nx * gw, p0[1] - 0.16, p0[2] + nz * gw], [p1[0] + nx * gw, p1[1] - 0.16, p1[2] + nz * gw], [p1[0] + nx * gw, p1[1] - 0.02, p1[2] + nz * gw], [p0[0] + nx * gw, p0[1] - 0.02, p0[2] + nz * gw], [0.4, 0.38, 0.35], [(A[0] + B[0]) / 2, ha - 0.1, (A[1] + B[1]) / 2]); }
      let nc = M.area > 70 && !M.flat ? 1 + (M.area > 260 ? 1 : 0) : 0;
      for (const f of M.F.filter(f => f.gr > 0.25 && f.gr < 1.2 && f.a > 18).sort((p, q) => q.a - p.a)) { if (nc-- <= 0) break;
        const r = f.R[0]; let i1 = r[0], cx = 0, cz = 0; for (const i of r) { if (f.h(i) > f.h(i1)) i1 = i; cx += V[i][0] / r.length; cz += V[i][1] / r.length; }
        const t = 0.45, x = cx + (V[i1][0] - cx) * t, z = cz + (V[i1][1] - cz) * t, y = y0 + f.gx * x + f.gz * z + f.c;
        const an = Math.atan2(f.gx, -f.gz), h = crH(x, z, 88), wd = h < 0.4 ? 1.5 : 0.9, c = h < 0.25 || h > 0.8 ? [0.5, 0.35, 0.29] : h < 0.55 ? [0.74, 0.7, 0.64] : [0.62, 0.55, 0.5], [ux, uz] = [Math.cos(an), Math.sin(an)];   // (brick or plaster; one flue or two; a slab on top and the pots)
        box(rg, x, y - 0.5, z, wd, 1.9, 0.7, an, c, null, true); box(rg, x, y + 1.4, z, wd + 0.2, 0.11, 0.9, an, [0.5, 0.49, 0.47]); for (const o of wd > 1 ? [-0.45, 0, 0.45] : [-0.2, 0.2]) cyl(rg, x + ux * o, y + 1.51, z + uz * o, 0.12, 0.34, 6, [0.5, 0.33, 0.26], [0.1, 0.1, 0.1]); }
      tileKit(rg, M, y0, rc, tk, EV);
      if (REL || M.area > 600) for (const f of M.F) if (f.fl && !f.slim && f.R.length) roofKit(rg, f.R.map(r => r.map(i => V[i])), y0 + f.h(f.R[0][0]), col, V[f.R[0][0]][0], V[f.R[0][0]][1], REL ? REL.st : 3);
      return n3;
    }
    // (the main station, OSM's building=train_station by the Bahnhofquai: its sandstone, arcades, great half-round windows and dark sheet-metal hall
    // roof as on the CC0 photograph listed in README's credits)
    const HBF = ZD.bld.findIndex(b => Math.hypot(b[0] + 410, b[1] + 1413) < 8 && b[2] > 140);
    out.roofAt = new Map();   // (the houses with their measured roof: how far each stands back from its place; tests/zurich.test.js)
    let nRf = 0, nRfB = 0, nCheek = 0, nFrontD = 0; const GUT = [0.3, 0.29, 0.27], COP = [0.5, 0.5, 0.48];   // (the gutters; a parapet's sheet-metal coping: a pale one stood out as a white line round the roof)
    for (const [n, m] of survK) {   // (the landmarks with a measured roof: plain plaster, a rusticated ground floor; the offices' tiles, the others' grey as before)
      const [bx, bz] = ZD.bld[n], M = rfOf(n, bx, bz), civ = /uradna/i.test(m.lab); if (!M || rfBack(M) < 0) { console.warn('zurich: brez izmerjene strehe', n); continue; }
      let y0 = 1e9; for (const [x, z] of M.V) y0 = Math.min(y0, nrGround(x, z)); y0 -= 0.2; out.roofAt.set(n, [M.sx, M.sz]); nRf++;
      const col = civ ? [0.9, 0.87, 0.8] : [0.94, 0.92, 0.86], bay = civ ? 3.6 : 4.6, fg = FH.get(bx, bz); rfWalls(M, y0, col, bay, 2, 0, fg);
      rfRoof(M, y0, col, bay, fg, rget(bx, bz), flC.get(bx, bz), civ ? TILEB : [0.45, 0.5, 0.49], civ ? 0 : 1, [0.61, 0.6, 0.56], COP, true); }
    ZD.bld.forEach(([bx, bz, Lb, Wb, ang, Hb, kind], n) => {
      if (inMark(bx, bz) || isWater(bx, bz)) return;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      let pts = outOf.get(n) || [[Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let M = CAN.has(n) ? null : rfOf(n, bx, bz), mv = M ? rfBack(M) : 0; if (mv < 0) M = null; if (mv > 0) { pts = pts.map(p => [p[0] + M.sx, p[1] + M.sz]); nRfB++; } if (M) out.roofAt.set(n, [M.sx, M.sz]);
      const bb = behindB(pts), cut = bb.cut; pts = bb.pts;
      let ar = 0; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
      if (pts.length < 3 || Math.abs(ar) / 2 < 20 || Lb < 2.5 || Wb < 2.5) return;
      let y0 = 1e9; for (const [cx, cz] of pts) y0 = Math.min(y0, nrGround(cx, cz));
      if (CAN.has(n)) {   // an open roof (OSM building=roof: the tram stops' shelters, the bicycle stands): a thin slab in OSM's outline (Bellevue's with its
        // rounded ends) on a row of posts (two on a wide one); OSM maps no walls under it (Bellevue's: a footway, a ticket machine, open sides)
        const o = outOf.has(n) || cut ? obb(pts) : { x: bx, z: bz, L: Lb, W: Wb, ang }, g = facC.get(bx, bz), H = Hb > 2 ? Hb : 3.3, ca2 = Math.cos(o.ang), sa2 = Math.sin(o.ang), P = cleanP(pts);
        if (P.length < 3) box(g, o.x, y0 + H - 0.28, o.z, o.L, 0.28, o.W, o.ang, [0.74, 0.75, 0.76], [0.5, 0.52, 0.54]);
        else { const yt = y0 + H, yb = yt - 0.28, SC = [0.74, 0.75, 0.76], cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz = P.reduce((a, p) => a + p[1], 0) / P.length;
          capP(rget(bx, bz), P, yt, [0.56, 0.58, 0.6], false, RUV[2]); capP(g, P, yb, [0.62, 0.63, 0.64], true);
          for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; g.quadO([a[0], yb, a[1]], [b[0], yb, b[1]], [b[0], yt, b[1]], [a[0], yt, a[1]], SC, [cx, (yt + yb) / 2, cz]); } }
        const np = Math.max(2, Math.round(o.L / 5)), rows = o.W > 6 ? [-o.W / 2 + 0.9, o.W / 2 - 0.9] : [0];
        for (let q = 0; q < np; q++) { const u = (q + 0.5) / np * o.L - o.L / 2;
          for (const v of rows) { let px = o.x + ca2 * u - sa2 * v, pz = o.z + sa2 * u + ca2 * v; const nn = nrNear(px, pz), sg = nn.lat >= 0 ? 1 : -1, b = nn.i < 0 ? 0 : (sg > 0 ? T.br : T.bl)[nn.i] + 1.4 - Math.abs(nn.lat);
            if (b > 0) { px += T.nx[nn.i] * sg * b; pz += T.nz[nn.i] * sg * b; }   // (a cut slab's posts stand under what is left of it, behind the barrier)
            box(g, px, y0 - 0.1, pz, 0.2, H - 0.18, 0.2, o.ang, [0.36, 0.38, 0.4], [0.36, 0.38, 0.4]); } }
        CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 1); nCan++; return; }
      const hk = crH(bx, bz, 11), area = Lb * Wb, small = kind === 4 || area < 30;
      const hN = Hb > 3 || small || !homeK(kind) ? 0 : nbH(bx, bz); if (hN) nNbH++;
      const H = Hb > 3 ? Hb : hN ? hN * (0.92 + hk * 0.16) : small ? 3.5 + hk * 2 : kind === 5 ? 18 + hk * 6 : kind === 6 ? 16 + hk * 6 : kind === 1 ? 14 : 13 + hk * 6;
      const hb = n === HBF && M, st = hb ? 2 : styleOf(n, bx, bz, kind), oc = hb ? [0.83, 0.785, 0.68] : hexC(FCOL[n]), mt = FMAT[n], q = +FQ[n] || 0, PS = PALS[st], lv = lvOf(n), hg = crH(bx, bz, 32);
      const col = oc ? oc : mt === 4 ? vary([0.7, 0.44, 0.34], R, 0.04) : vary(PS[Math.floor(crH(bx, bz, 12) * PS.length)], R, 0.03), fg = FS[st].get(bx, bz);
      const gf = hb ? 4 : small ? -1 : kind === 5 ? 0 : nrDist(bx, bz) < 30 && q !== 5 ? (st === 2 && hg < 0.4 ? 2 : 0) : st === 2 ? 2 : st === 3 ? 0 : 3;
      if (oc) nCol++; if (lv) nLv++; nSty[st]++;
      const bay = kind === 5 || st === 3 ? 4.2 : st === 2 ? 3.8 : 3.4;
      y0 -= 0.2; const nearR = Math.abs(ZD.bld[n][8]) - Math.min(Lb, Wb) / 2 < 38; REL = nearR && !hb ? { st, kind, h1: crH(bx, bz, 70), h2: crH(bx, bz, 71) } : null; if (M) rfWalls(M, y0, col, bay, gf, lv, fg); else wallsOf(fg, pts, y0, H, col, bay, gf, lv);
      const o = outOf.has(n) || cut ? obb(pts) : { x: bx, z: bz, L: Lb, W: Wb, ang };
      const big = area > 900 || kind === 5 && area > 500, rg = rget(bx, bz), rs = M ? M.flat ? 4 : M.man ? 3 : 1 : roofOf(n, bx, bz, big, small, kind);
      if (!M && rs === 4 && flatR(rg, fg, pts, y0 + H, col, bx, bz, hexC(FRC[n]))) { nFlatP++; if (FRC[n]) nRc++; }
      else if (!M && rs === 4) { const rc = [0.5, 0.5, 0.5]; box(rg, o.x, y0 + H - 0.2, o.z, o.L * 0.98, 0.8, o.W * 0.98, o.ang, col.map(v => v * 0.9), rc); if (area > 150) box(rg, o.x, y0 + H + 0.6, o.z, o.L * 0.7, 2.6, o.W * 0.7, o.ang, [0.44, 0.45, 0.46], [0.4, 0.4, 0.42]); }
      else { const orc = hexC(FRC[n]), slM = !orc && st === 2 && rs === 3 && crH(bx, bz, 33) < 0.7, ri = orc || slM ? -1 : Math.floor(crH(bx, bz, 14) * (crH(bx, bz, 15) < 0.85 ? 4 : RF.length));
        let rc = orc ? orc.map((v, i) => (v + RF[0][i]) / 2) : slM ? vary(RF[4], R, 0.03) : RF[ri], rh = Math.min(8, Math.min(o.L, o.W) * (0.38 + hk * 0.12)), gh = Math.min(8, o.W * (0.38 + hk * 0.12));
        // the roof's covering (tk: 0 the tiles, 1 slate, 2 sheet metal's standing seams): OSM's roof:material where tagged, else as its colour (the
        // 19th century's mansards in slate, the copper green in seams, the rest in plain tiles: Zürich's roofs are tiled but for the Gründerzeit's mansards)
        let tk = slM || ri === 4 ? 1 : ri === 5 ? 2 : 0; if (hb) { rc = [0.4, 0.42, 0.44]; tk = 2; } const rm = FRM[n] || 0, rl = rlOf(n);
        if (rm) { nRm++; if (rm === 1) { if (tk) rc = RF[Math.floor(crH(bx, bz, 14) * 4)]; tk = 0; } else if (rm === 2) { if (!orc) rc = RF[4]; tk = 1; } else if (rm === 3 || rm === 4) { if (!orc) rc = rm === 4 ? RF[5] : [0.56, 0.58, 0.6]; tk = 2; } }
        // the attic: OSM's roof:levels (its storeys under the roof: the roof as high as they need, ~2.7 m each, a row of shed dormers); in the old
        // town (OSM's quarters of the Altstadt) half of the old houses untagged with dormers too (Približki)
        if (rl) { nRl++; const hr = Math.min(Math.min(o.L, o.W) * 0.62, rl * 2.7 + 0.4); rh = Math.max(rh, hr); gh = Math.max(gh, Math.min(o.W * 0.62, rl * 2.7 + 0.4)); }
        const dorm = (rl >= 1 || q === 1 && st === 1 && crH(bx, bz, 34) < 0.5) && !small ? col : null;
        if (orc) nRc++;   // (OSM's roof:colour: its 'maroon' halfway to the tiles' red brown, the plain name's colour too bright for a tile)
        nTk[tk]++;
        if (M) { const R2 = rng((Math.round(bx * 10) * 73856093) ^ (Math.round(bz * 10) * 19349663)); nRf++;   // (the flat faces' covering as flatR's)
          rfRoof(M, y0, col, bay, fg, rg, flC.get(bx, bz), rc, tk, orc && M.flat ? orc : vary(GRV, R2, 0.05), COP, nearR);
          bhPush(pts); CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 1.5); nBld++; nRoof[rs]++; return; }
        let fitD = 0;
        const over = behindB([[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => { const u = a * (o.L / 2 + 0.25), v = b * (o.W / 2 + 0.25), c = Math.cos(o.ang), s = Math.sin(o.ang); return [o.x + c * u - s * v, o.z + s * u + c * v]; }), 0.3).cut, hw = Math.min(o.L, o.W) / 2;
        if (over && polyR(rg, pts, y0 + H, rs === 3 ? [[1.1, 2.8], [Math.max(1.6, hw * 0.6), 4.2]] : [[hw * 0.35, rh * 0.35], [hw * 0.7, rh * 0.7]], rc, RUV[tk])) nPolyR++;
        else if ((outOf.has(n) || cut) && (fitD = clipR(rg, fg, pts, o, y0 + H, rs, rs === 2 || rs === 3 || rs === 5 ? rh : gh, rc, col, RUV[tk], dorm, bx, bz, bay)) >= 0) { nDorm += fitD; nFitR++; }
        else if (rs === 2 || rs === 5) nDorm += hipR(rg, o.x, y0 + H, o.z, o.L + 0.5, o.W + 0.5, rh, o.ang, rc, RUV[tk], fg, dorm);
        else if (rs === 3) mansR(rg, fg, o.x, y0 + H, o.z, o.L + 0.4, o.W + 0.4, o.ang, rc, col, RUV[tk]);
        else nDorm += gableT(rg, fg, o.x, y0 + H, o.z, o.L + 0.5, o.W + 0.5, gh, o.ang, rc, col, RUV[tk], dorm, bay); }
      nRoof[rs]++;
      bhPush(pts); CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 1.5); nBld++;
    });
    REL = null; for (const J of RJ) relief(J); RJ.length = 0;
    // (the menu's picture only: OSM's houses wholly beyond the 140 m of ZD.bld, inside the loop, in their outlines (tools/zurich/maketa.py ->
    // tools/zurich/zurich-maketa.js, which the picture's tool loads before it builds the world, maketa-menija/orodja/proge_igra.json: pre; the game
    // never loads it, so the race does not draw them). Height: OSM's where tagged, else the median of the tagged within 60 m, else 13-18 m; plaster
    // and roof by the block of 110 m (not in OSM here): tiles, the mix of roofOf)
    const FARB = typeof ZH_MAKETA !== 'undefined' && ZH_MAKETA && ZH_MAKETA.bld;
    if (FARB) { const FK = new Map();
      for (const r of FARB) if (r[0] > 3) { const k = Math.floor(r[1] / KHC) + ',' + Math.floor(r[2] / KHC); let Lc = FK.get(k); if (!Lc) FK.set(k, Lc = []); Lc.push(r[1], r[2], r[0]); }
      const farH = (x, z) => { const hs = [], cx = Math.floor(x / KHC), cz = Math.floor(z / KHC);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const Lc = FK.get((cx + a) + ',' + (cz + b)); if (Lc) for (let q = 0; q < Lc.length; q += 3) if ((Lc[q] - x) ** 2 + (Lc[q + 1] - z) ** 2 < KHC * KHC) hs.push(Lc[q + 2]); }
        if (hs.length < 3) return 0; hs.sort((p, q) => p - q); return hs[hs.length >> 1]; };
      for (const r of FARB) { const pts = flat2(r.slice(1)), o = obb(pts), x = o.x, z = o.z;
        if (pts.length < 3 || o.L < 2.5 || o.W < 2.5 || isWater(x, z) || inMark(x, z)) continue;
        let y0 = 1e9; for (const p of pts) y0 = Math.min(y0, nrGround(p[0], p[1])); y0 -= 0.2;
        const hk = crH(x, z, 42), bkx = Math.floor(x / 110), bkz = Math.floor(z / 110), area = Math.abs(areaP(pts)), small = area < 60, hN = r[0] > 3 || small ? 0 : farH(x, z);
        const H = r[0] > 3 ? r[0] : hN ? hN * (0.92 + hk * 0.16) : small ? 3.5 + hk * 2 : 13 + crH(bkx, bkz, 49) * 5;
        const st = crH(bkx, bkz, 47) < 0.6 ? 0 : 1, PS = PALS[st], col = PS[Math.floor(crH(x, z, 48) * PS.length)], fg = FS[st].get(x, z), rg = rget(x, z), rc = RF[Math.floor(crH(x, z, 43) * 4)];
        const hr = crH(x, z, 50), rs = area > 900 ? 4 : small ? 1 : hr < 0.36 ? 1 : hr < 0.66 ? 3 : hr < 0.9 ? 2 : 4, rh = Math.min(8, Math.min(o.L, o.W) * (0.38 + hk * 0.12)), gh = Math.min(8, o.W * (0.38 + hk * 0.12));
        wallsOf(fg, pts, y0, H, col, 3.4, -1, 0);
        if (rs === 4 && flatR(rg, fg, pts, y0 + H, col, x, z, null)) { }
        else if (rs === 4) box(rg, o.x, y0 + H - 0.2, o.z, o.L * 0.98, 0.8, o.W * 0.98, o.ang, col.map(v => v * 0.9), [0.5, 0.5, 0.5]);
        else if (clipR(rg, fg, pts, o, y0 + H, rs, rs === 1 ? gh : rh, rc, col, RUV[0], null, x, z, 3.4) >= 0) { }
        else if (rs === 2) hipR(rg, o.x, y0 + H, o.z, o.L + 0.5, o.W + 0.5, rh, o.ang, rc, RUV[0], fg, null);
        else if (rs === 3) mansR(rg, fg, o.x, y0 + H, o.z, o.L + 0.4, o.W + 0.4, o.ang, rc, col, RUV[0]);
        else gableT(rg, fg, o.x, y0 + H, o.z, o.L + 0.5, o.W + 0.5, gh, o.ang, rc, col, RUV[0], null, 3.4);
        nFar++; } }
    /* ---- the landmarks OSM draws in parts (ZD.parts; the opera house: its wings, the stage house with the mansard roof, the corner pavilions'
       domes): each part's walls from its min_height up to its eaves (OSM's beige plaster, tall windows), its roof by roof:shape (none: flat) ---- */
    let nPart = 0;
    for (const [k, h0, h1, rs, rh, fl] of ZD.parts || []) {
      const m = marks.find(q => q.k === k), P = cleanP(behindB(flat2(fl)).pts); if (!m || m.y0 == null || P.length < 3) continue;
      const o = obb(P), y = m.y0, eave = h1 - (rs && rs !== 4 ? rh : 0), col = [0.92, 0.88, 0.77], RC = [0.42, 0.44, 0.47], rg = rget(o.x, o.z);
      if (eave - h0 > 0.25) wallsOf(FH.get(o.x, o.z), P, y + h0, eave - h0, col, 4.6, h0 < 0.5 ? 2 : -1, 0);
      if (rs === 3) mansR(rg, FH.get(o.x, o.z), o.x, y + eave, o.z, o.L + 0.3, o.W + 0.3, o.ang, RC, col, RUV[1]);
      else if (rs === 2 || rs === 5) hipR(rg, o.x, y + eave, o.z, o.L + 0.3, o.W + 0.3, rh, o.ang, RC, RUV[1]);
      else if (rs === 1) gableT(rg, null, o.x, y + eave, o.z, o.L + 0.3, o.W + 0.3, rh, o.ang, RC, col, RUV[1]);
      else capP(rg, P, y + h1, [0.62, 0.61, 0.58]);
      nPart++;
    }
    const fMat = (t) => hjCutMat(new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), cut), matB = hjCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const wMat = (k) => ordM(nightLit(zhFacade(fMat(ZF[k]), k), 0.26, 1), 0.02);
    for (const t of [ZF.alt, ZF.sht, ZF.hist, ZF.com, ZF.gnd]) { ownTex(t); out.winMaps.push(t); }   // (their windows lit at night: Render's litWindows)
    for (const [k, g] of [...flC.map]) { const r = roofs.map.get(k); if (!r || g.P.length > 750) continue;   // (a chunk with only a few flat roofs: they go in with the tiled ones, plain, a draw call less)
      for (const q of ['P', 'N', 'C']) for (const v of g[q]) r[q].push(v); for (let q = 0; q < g.P.length / 3; q++) r.U.push(ZRW[0], ZRW[1]); flC.map.delete(k); }
    facC.addTo(root, wMat('sht'), true, true); FA.addTo(root, wMat('alt'), true, true); FH.addTo(root, wMat('hist'), true, true); FM.addTo(root, wMat('com'), true, true);
    gfl.addTo(root, ordM(nightLit(zhFacade(fMat(ZF.gnd), 'gnd'), 0.3, 3), 0.02), true, true); roofs.addTo(root, ordM(nightLit(zhSurf(fMat(ownTex(zhRoofTex())), 'tile'), 0.1), 0.01), LOD.tier > 0, true);   // (NIZKA: the roofs cast no shadow, the walls up to the eaves do)
    flC.addTo(root, ordM(nightLit(zhSurf(fMat(ownTex(zhGravelTex())), 'grav'), 0.1), 0.01, 64), false, true);   // (the flat roofs' gravel, zhGravelTex)

    // the flat strips laid piece by piece (the side streets' 4 m, the kerbs, the lane lines, the pedestrian areas' cells): pieces of one colour that
    // run on in one line become one quad, where every corner left out lies within 1 cm of the long one's edge (8 mm in height): the same picture
    // in fewer vertices. A quad: qUp's two triangles; joined over the edge the next begins with; `from`: a chunk's quads from there on
    let nJoin = 0;
    const joinQ = (ch, from) => { for (const [ck, g] of ch.map) { const P = g.P, w = g.A ? 4 : 3, n = P.length / 3, Q = [], at = new Map(), f0 = from ? from.get(ck) || 0 : 0;
      const kp = (v) => Math.round(P[v * 3] * 200) + ',' + Math.round(P[v * 3 + 1] * 200) + ',' + Math.round(P[v * 3 + 2] * 200), eq = (a, b) => P[a * 3] === P[b * 3] && P[a * 3 + 1] === P[b * 3 + 1] && P[a * 3 + 2] === P[b * 3 + 2];
      for (let v = f0; v + 5 < n; v += 3) { if (!eq(v, v + 3)) continue; let q = null; if (eq(v + 2, v + 4)) q = [v, v + 1, v + 2, v + 5]; else if (eq(v + 1, v + 5)) q = [v, v + 2, v + 1, v + 4]; if (!q) continue;   // (a b c d of qUp, whichever way its triangles were turned)
        let ok = true; for (let e = 1; e < 6 && ok; e++) for (let c = 0; c < 3; c++) if (g.N[(v + e) * 3 + c] !== g.N[v * 3 + c] || g.C[(v + e) * w + c] !== g.C[v * w + c]) ok = false;
        if (!ok) continue; q.v = v; Q.push(q); const k = kp(q[0]) + ';' + kp(q[1]); let l = at.get(k); if (!l) at.set(k, l = []); l.push(q); v += 3; }
      const dead = new Uint8Array(n), has = new Set(); for (const q of Q) has.add(q);
      const near = (a, m, b) => { const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], dx = P[b * 3] - ax, dy = P[b * 3 + 1] - ay, dz = P[b * 3 + 2] - az, l2 = dx * dx + dz * dz; if (l2 < 1e-6) return false;
        const mx = P[m * 3] - ax, mz = P[m * 3 + 2] - az, t = (mx * dx + mz * dz) / l2; if (t <= 0 || t >= 1) return false; return Math.abs(mx * dz - mz * dx) < 0.01 * Math.sqrt(l2) && Math.abs(P[m * 3 + 1] - ay - dy * t) < 0.008; };
      for (const q of Q) { if (dead[q.v]) continue; const mid = [[], []]; let end = q;
        for (;;) { const nx = (at.get(kp(end[3]) + ';' + kp(end[2])) || []).find(o => o !== q && !dead[o.v] && g.C[o.v * w] === g.C[q.v * w] && g.C[o.v * w + 1] === g.C[q.v * w + 1] && g.C[o.v * w + 2] === g.C[q.v * w + 2] && g.N[o.v * 3 + 1] === g.N[q.v * 3 + 1] && g.N[o.v * 3] === g.N[q.v * 3]);
          if (!nx || Math.hypot(P[nx[3] * 3] - P[q[0] * 3], P[nx[3] * 3 + 2] - P[q[0] * 3 + 2]) > 60) break;
          const a = mid[0].concat(end[3]), b = mid[1].concat(end[2]); if (!a.every(m => near(q[0], m, nx[3])) || !b.every(m => near(q[1], m, nx[2]))) break;
          mid[0] = a; mid[1] = b; end = nx; dead[nx.v] = 1; nJoin += 6; }
        if (end !== q) { const v = q.v, put = (to, fr) => { for (let c = 0; c < 3; c++) P[to * 3 + c] = P[fr * 3 + c]; if (g.U) for (let c = 0; c < 2; c++) g.U[to * 2 + c] = g.U[fr * 2 + c]; };
          put(q[2], end[2]); put(q[3], end[3]); put(q[2] === v + 2 ? v + 4 : v + 5, end[2]); } }
      for (const [k, m] of [['P', 3], ['N', 3], ['C', w], ['U', 2]]) if (g[k]) { const A = g[k]; let o = 0; for (let v = 0; v < n; v += 3) { if (dead[v]) { v += 3; continue; } for (let e = v * m; e < (v + 3) * m; e++) A[o++] = A[e]; } A.length = o; } } };
    /* ---- the side streets: OSM's whole (tools/zurich/side.py, ZD.side: within 230 m of the line, each on to 250 m, so none ends in the open
       where the chase camera sees it; user 15. 12.), drawn as the race's road is: the race's asphalt (its material, its colour), OSM's setts and
       slabs in the ground's paving, the lane lines by OSM's lanes in the race's rules (white dashed 3 m / 6 m, solid between the directions of a
       road of four lanes; a cycle lane's yellow), OSM's marked crossings in the race's yellow bars, the race's kerb (the granite top, its face's
       shadow, the gutter of setts; none where another street meets it, along a pedestrian street or a living street), the trams' grooved rails
       and their overhead line, the bridges on their decks, the tunnels' mouths (the ramp's walls, the dark of the tunnel); the footways, the
       pavements, the cycle tracks and the steps (within 160 m) and the pedestrian areas in their surfaces; beyond 165 m (the fog, behind the
       houses) the surfaces alone ---- */
    let nStreet = 0, nTramS = 0, nCrossS = 0, nPortal = 0, nFoot = 0, nPed = 0, nWireS = 0, nLineS = 0, nKerbS = 0, onSideSt = () => false, sideAt = () => null, sideGp = null, sideGk = null;
    {
      const SD = ZD.side || { ways: [], foot: [], ped: [], portal: [], trams: [] };
      const ga = new Chunks(256, true), gp = new Chunks(256, true), gk = new Chunks(256);   // (the asphalt: aMat; setts, slabs: the ground's paving, gMat; the markings, kerbs, rails: lMat)
      const ACOL = [0.77, 0.77, 0.785], FCOL = [0.8, 0.8, 0.81], PCOL = [null, ...GCOL.slice(1)], PUV = 1 / 14;
      const WHITE = [0.9, 0.9, 0.87], CONC = [0.62, 0.61, 0.58], DARK = [0.06, 0.06, 0.07], STEP = [0.66, 0.64, 0.6], NOSE = [0.44, 0.43, 0.41];
      const REACH = 230, FD = 165, FS = 30, UP = [0, 1, 0];   // (FS: beyond it from the race the side streets' fine parts are drawn in fewer pieces: the kerb as its granite alone, a tram's rail as its steel alone, every third nose of the steps; nothing of OSM's is left out)
      const surfOf = (sf) => (sf ? [gp, PCOL[sf], PUV] : [ga, ACOL, 1 / 8]);   // ([chunks, colour, UV per metre]: the asphalt's 8 m tile as the race's)
      // an up-facing triangle with the up normal (the strips on a slope no longer shade in facets), its UVs the world's
      const tUp = (g, a, b, c, ca, cb, cc, us) => {
        if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) { const t = b; b = c; c = t; const u = cb; cb = cc; cc = u; }
        g.triN(a, b, c, UP, UP, UP, ca, cb, cc, us ? [a[0] * us, a[2] * us] : null, us ? [b[0] * us, b[2] * us] : null, us ? [c[0] * us, c[2] * us] : null); };
      const qUp = (g, P, c, us) => { tUp(g, P[0], P[1], P[2], c, c, c, us); tUp(g, P[0], P[2], P[3], c, c, c, us); };
      const st = [];
      SD.ways.forEach(([hw, lanes, wd, sf, fl, nb, pf, cr]) => {
        const pts = flat2(pf); if (pts.length < 2) return;
        st.push({ hw, ln: parseInt(lanes) || 0, W: streetW(hw, lanes, wd), sf, fl, nb, pts, cr, lift: 0.05 + crH(pts[0][0], pts[0][1], 4) * 0.02,
          kerb: !/pedestrian|living_street|track/.test(hw) && !(fl & 32) });
      });
      // a street whose end node is left on the race's verge (the race's line rounds OSM's corners) carried on straight to the race's asphalt
      for (const r of st) for (const e of [0, 1]) {
        const P = r.pts, p = e ? P[P.length - 1] : P[0], q = e ? P[P.length - 2] : P[1], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l < 0.2) continue;
        const dx = (p[0] - q[0]) / l, dz = (p[1] - q[1]) / l, n0 = nrNear(p[0], p[1]); if (n0.i < 0 || n0.dd > 1.5 || Math.abs(n0.lat) < T.wAt(n0.i) - 0.5) continue;
        let a = Math.abs(n0.lat);
        for (let t = 0.5; t <= 15; t += 0.5) { const x = p[0] + dx * t, z = p[1] + dz * t, nn = nrNear(x, z), o = Math.abs(nn.lat); if (nn.i < 0 || o >= a) break; a = o;
          if (o < T.wAt(nn.i) - 0.5) { if (e) P.push([x, z]); else { P.unshift([x, z]); r.cr = r.cr.map(c => c + t); } break; } }
      }
      // the bridges: those along the race's own (its deck, widened to them) left out; over the water a deck as the other bridges' (where the
      // 170 m of ZD.roads had none), the street on it; over the land on the ground
      const oldDeck = new Set(); ZD.roads.forEach(([hw, , , brg, fl]) => { if (brg) for (const [x, z] of flat2(fl)) oldDeck.add(Math.round(x) + ',' + Math.round(z)); });
      for (const r of st) {
        if (!(r.fl & 2)) continue; const P = r.pts; let n = 0, hit = 0;
        for (let q = 0; q + 1 < P.length; q++) { const [ax, az] = P[q], [bx, bz] = P[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
          for (let t = 0; t <= m; t++) { const nn = nrNear(ax + (bx - ax) * t / m, az + (bz - az) * t / m); n++; if (nn.i >= 0 && Math.abs(nn.lat) < 30 && onBridgeS(nn.i * ds)) hit++; } }
        if (BR.length && hit >= n * 0.6) { r.skip = true; continue; }
        if (!P.some(([x, z]) => isWater(x, z))) continue;
        const y0 = Math.max(1.5, nrGround(...P[0])), y1 = Math.max(1.5, nrGround(...P[P.length - 1])), acc = [0];
        for (let q = 0; q + 1 < P.length; q++) acc.push(acc[q] + Math.hypot(P[q + 1][0] - P[q][0], P[q + 1][1] - P[q][1]));
        const tot = acc[acc.length - 1] || 1;
        r.deckY = (x, z) => { let bd = 1e9, bs = 0; for (let q = 0; q + 1 < P.length; q++) { const [ax, az] = P[q], [bx, bz] = P[q + 1], vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1,
          t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < bd) { bd = d; bs = acc[q] + t * Math.sqrt(l2); } } return lerp(y0, y1, bs / tot); };
        if (P.slice(1, -1).concat([P[0]]).some(([x, z]) => oldDeck.has(Math.round(x) + ',' + Math.round(z)))) continue;
        const W = r.W + 0.6;
        for (let q = 0; q + 1 < P.length; q++) { const [ax, az] = P[q], [bx, bz] = P[q + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
          const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 1) continue;
          const y = r.deckY(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz);
          box(g, mx, y - 1.2, mz, len + 0.3, 1.2, W * 2, ang, [0.56, 0.55, 0.53], [0.44, 0.43, 0.42]);
          for (const sd of [-1, 1]) box(g, mx - Math.sin(ang) * sd * W, y, mz + Math.cos(ang) * sd * W, len + 0.3, 1.0, 0.35, ang, [0.66, 0.65, 0.62], null, true); }
      }
      // a 16 m grid of the streets' segments: is a point on some other street (its kerb not drawn there: the street meets it)
      const GC = 16, grid = new Map(), key = (i, j) => i * 100003 + j;
      st.forEach((r, n) => { if (r.skip) return; for (let k = 0; k + 1 < r.pts.length; k++) { const [ax, az] = r.pts[k], [bx, bz] = r.pts[k + 1], m = r.W + 1;
        for (let i = Math.floor((Math.min(ax, bx) - m) / GC); i <= Math.floor((Math.max(ax, bx) + m) / GC); i++) for (let j = Math.floor((Math.min(az, bz) - m) / GC); j <= Math.floor((Math.max(az, bz) + m) / GC); j++) {
          const q = key(i, j); let a = grid.get(q); if (!a) grid.set(q, a = []); a.push(n, k); } } });
      // the street a point lies on (other than self): [street, its centre's point, its normal, the offset] of the nearest
      const streetAt = (x, z, self, slack) => { const a = grid.get(key(Math.floor(x / GC), Math.floor(z / GC))); if (!a) return null; let best = null, bd = 1e9;
        for (let q = 0; q < a.length; q += 2) { if (a[q] === self) continue; const r = st[a[q]], [ax, az] = r.pts[a[q + 1]], [bx, bz] = r.pts[a[q + 1] + 1], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz || 1,
          t = clamp(((x - ax) * ux + (z - az) * uz) / l2, 0, 1), d = Math.hypot(x - ax - ux * t, z - az - uz * t); if (d < r.W + slack && d < bd) { bd = d; const l = Math.sqrt(l2); best = [r, [ax + ux * t, az + uz * t], [-uz / l, ux / l]]; } }
        return best; };
      const onOther = (x, z, self) => !!streetAt(x, z, self, -0.2);
      onSideSt = (x, z) => !!streetAt(x, z, -1, -0.3);   // (a side street's carriageway: no lamp, no tree on it)
      sideAt = (x, z) => streetAt(x, z, -1, 0.5);   // (the side street a point lies on or by: [street, its centre's point, its normal])
      // the trams' tracks hashed (no lane line on them)
      const TR = (SD.trams && SD.trams.length ? SD.trams : ZD.trams || []).map(flat2), tgrid = new Map();
      TR.forEach((pts, n) => pts.forEach(([x, z], k) => { const q = key(Math.floor(x / GC), Math.floor(z / GC)); let a = tgrid.get(q); if (!a) tgrid.set(q, a = []); a.push(n, k); }));
      const nearTram = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = tgrid.get(key(Math.floor(x / GC) + i, Math.floor(z / GC) + j)); if (!a) continue;
        for (let q = 0; q < a.length; q += 2) { const P = TR[a[q]], k = Math.min(a[q + 1], P.length - 2), [ax, az] = P[k], [bx, bz] = P[k + 1], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz || 1,
          t = clamp(((x - ax) * ux + (z - az) * uz) / l2, 0, 1); if (Math.hypot(x - ax - ux * t, z - az - uz * t) < r) return true; } } return false; };
      // the side streets run on to the race's asphalt (user 14. 12.: only the barrier stands across a street's mouth, not the paving): kept
      // wherever the point is off the asphalt; on the race's verge (paving out to 3 m behind the barrier, at road height) laid on top of it
      const keep = (x, z, tx, tz) => { if (isWater(x, z)) return false; const nn = nrNear(x, z); if (nn.i < 0 || nn.dd >= 3.0) return true;
        return Math.abs(nn.lat) > T.wAt(nn.i) + 0.05 && Math.abs(tx * T.tx[nn.i] + tz * T.tz[nn.i]) < 0.8; };
      const inFront = (x, z) => { const nn = nrNear(x, z); return nn.i >= 0 && nn.dd < 0.6; };   // (on the race's side of its barrier, or in it)
      const DSV = T.len / T.N * 0.6 + 0.05;   // (half a sample's step along the race: the verge's row a point lies on)
      // (the ground's grid slopes down to the water over its last cell: a street along a quay stays level up to the wall, at the height of the land behind it)
      const landY = (x, z) => { const y = nrGround(x, z); let m = y, E = null, bd = 100; if (y > LAKE + 6) return y;
        for (const k of chash.get(Math.floor(x / CH) + ',' + Math.floor(z / CH)) || []) { const e = ED[k], vx = e[2] - e[0], vz = e[3] - e[1], t = clamp(((x - e[0]) * vx + (z - e[1]) * vz) / (vx * vx + vz * vz), 0, 1), d = (x - e[0] - vx * t) ** 2 + (z - e[1] - vz * t) ** 2; if (d < bd) { bd = d; E = e; } }
        if (E) { const l = Math.hypot(E[2] - E[0], E[3] - E[1]), h = nrGround(x - (E[3] - E[1]) / l * E[4] * 9, z + (E[2] - E[0]) / l * E[4] * 9); if (h - y < 3 || y < LAKE) m = Math.max(m, h); }
        return m; };
      const surfY = (x, z, y) => { const gy = landY(x, z) + y, nn = nrNear(x, z); if (nn.i < 0) return gy;
        const i = nn.i, o = Math.abs(nn.lat), bar = nn.lat > 0 ? T.br[i] : T.bl[i], hn = nn.hn; if (o > bar + 4.4) return gy;   // (the paving ends at 3.0: a street's 1 m pieces across its edge stay above it to their far corners)
        if (o < T.wAt(i)) return hn - 0.25;   // (a corner over the race's asphalt: tucked under it)
        let vy = Math.max(hn + (o <= bar + 0.8 ? 0 : -0.12 * (o - bar - 0.8) / 2.2), nrGround(x, z) + 0.06);   // (the verge's height, as vergeRow)
        // (inside a tight bend the verge's rows fold over each other: the street on the highest row that covers it)
        for (let d = -40; d <= 40; d++) { const j = ((i + d) % T.N + T.N) % T.N, dx = x - T.px[j], dz = z - T.pz[j]; if (Math.abs(dx * T.tx[j] + dz * T.tz[j]) > DSV) continue;
          const oj = dx * T.nx[j] + dz * T.nz[j], ao = Math.abs(oj), bj = oj > 0 ? T.br[j] : T.bl[j]; if (ao < T.wAt(j) || ao > bj + 4.4) continue;
          vy = Math.max(vy, T.hy[j] + (ao <= bj + 0.8 ? 0 : -0.12 * (ao - bj - 0.8) / 2.2)); }
        return Math.max(gy, vy + 0.03 + y - 0.05); };
      const yOf = (r) => (r && r.deckY ? (x, z, y) => (isWater(x, z) || r.deckY(x, z) > nrGround(x, z) + 0.3 ? r.deckY(x, z) + 0.02 + y - 0.05 : surfY(x, z, y)) : surfY);
      // bands along the piece (x0, z0)-(x1, z1) between the lateral offsets O[k] and O[k + 1] (+ along N), at y above the ground (or the verge, or the deck)
      // (N: the way's normals at the two ends [x, z, x, z], mitred at its bends, so the edges run on without teeth; each point's height once)
      const band = (g, x0, z0, x1, z1, N, O, y, cols, us, hf) => {
        const A = O.map(o => { const x = x0 + N[0] * o, z = z0 + N[1] * o; return [x, hf(x, z, y), z]; }), B = O.map(o => { const x = x1 + N[2] * o, z = z1 + N[3] * o; return [x, hf(x, z, y), z]; });
        for (let k = 0; k + 1 < O.length; k++) if (cols[k]) qUp(g, [A[k], A[k + 1], B[k + 1], B[k]], cols[k], us); };
      // a polygon [[x, z], ...] cut to where f >= 0 (f along its edges taken as straight)
      const clipBy = (Q, f) => { const R = [], F = Q.map(f);
        for (let k = 0; k < Q.length; k++) { const a = Q[k], b = Q[(k + 1) % Q.length], fa = F[k], fb = F[(k + 1) % Q.length]; if (fa >= 0) R.push(a);
          if ((fa >= 0) !== (fb >= 0)) { const u = fa / (fa - fb); R.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }
        return R; };
      // the race's bridge deck's own asphalt (the carriageways merged into it, OSM's ways beside the race's on the bridge: the deck's rows every
      // 2 m from a - 3 to b + 3, from the race's asphalt out to cwL / cwR where that lies 2 m past the barrier): a side street that meets the
      // bridge (the Walchebrücke's ends) stops at its edge, so the two asphalts do not lie one over the other (user 15. 12.: the grey slab)
      const DK = BR.map(([a, b]) => [a - 3, a - 3 + 2 * Math.floor((b - a + 6.01) / 2)]);
      const nearDk = (x, z) => { for (const [bx, bz, r2] of BRC) if ((x - bx) ** 2 + (z - bz) ** 2 < r2) return true; return false; };
      const deckOut = ([x, z]) => { const n = nrNear(x, z); if (n.i < 0) return 1; const i = n.i, lat = n.lat, al = Math.abs(lat), s = i * ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
        for (const [s0, s1] of DK) { if (s < s0 - 4 || s > s1 + 4) continue; const cw = lat > 0 ? cwR[i] : cwL[i]; if (cw - (lat > 0 ? T.br[i] : T.bl[i]) <= 2) return 1;
          return Math.max(s0 - s, s - s1, T.wAt(i) - 0.02 - al, al - cw); }
        return 1; };
      // the same strip cut at the race's asphalt edge (sample i, side sd): on the verge it meets the race's asphalt exactly, none of it over the race
      // (dk: cut at the bridge deck's asphalt too)
      const stripCut = (g, x0, z0, x1, z1, N, o0, o1, y, c, i, sd, us, dk, ov) => {
        if (ov) { const X = x1 - ov[0], Z = z1 - ov[1], w = i < 0 ? 0 : T.wAt(i) + 0.02;   // (whole, up to the next piece's edge, where nothing cuts it: joinQ joins these; a cut one runs ov on under the next)
          const Q = [[x0 + N[0] * o0, z0 + N[1] * o0], [x0 + N[0] * o1, z0 + N[1] * o1], [X + N[2] * o1, Z + N[3] * o1], [X + N[2] * o0, Z + N[3] * o0]];
          if (Q.every(([x, z]) => (i < 0 || ((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]) * sd >= w) && (!dk || deckOut([x, z]) >= 0))) { qUp(g, Q.map(([x, z]) => [x, surfY(x, z, y), z]), c, us); return; } }
        const w = i < 0 ? 0 : T.wAt(i) + 0.02, f = ([x, z]) => i < 0 ? 1 : ((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]) * sd - w;
        let R = clipBy([[x0 + N[0] * o0, z0 + N[1] * o0], [x0 + N[0] * o1, z0 + N[1] * o1], [x1 + N[2] * o1, z1 + N[3] * o1], [x1 + N[2] * o0, z1 + N[3] * o0]], f);
        if (dk && R.length >= 3) R = clipBy(R, deckOut);
        if (R.length < 3) return; const P = R.map(([x, z]) => [x, surfY(x, z, y), z]);
        for (let k = 1; k + 1 < P.length; k++) tUp(g, P[0], P[k], P[k + 1], c, c, c, us); };
      // the mitred normals at a way's points (at most twice as long at a sharp bend)
      const nrm = (dx, dz) => { const l = Math.hypot(dx, dz); return l < 1e-6 ? null : [-dz / l, dx / l]; };
      const vnorm = (pts) => pts.map((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
        const n1 = k > 0 ? nrm(p[0] - a[0], p[1] - a[1]) : null, n2 = k + 1 < pts.length ? nrm(b[0] - p[0], b[1] - p[1]) : null, u = n1 || n2, v = n2 || n1;
        if (!u) return [0, 0]; let mx = u[0] + v[0], mz = u[1] + v[1]; const ml = Math.hypot(mx, mz); if (ml < 1e-6) return u; mx /= ml; mz /= ml;
        const sc = Math.min(2, 1 / Math.max(0.5, mx * u[0] + mz * u[1])); return [mx * sc, mz * sc]; });
      const lerpN = (A, B, f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f];
      const stepAt = (x, z) => (nrNear(x, z).dd < 6 ? 1 : 4);   // (short pieces by the race's edge, so they end close to it)
      // a way's point at the length s along it and the offset o across (its mitred normals between its points)
      const along = (r) => { if (!r.acc) { r.acc = [0]; for (let k = 0; k + 1 < r.pts.length; k++) r.acc.push(r.acc[k] + Math.hypot(r.pts[k + 1][0] - r.pts[k][0], r.pts[k + 1][1] - r.pts[k][1])); r.VN = r.VN || vnorm(r.pts); }
        return (s, o) => { const A = r.acc; let k = 0; while (k + 2 < A.length && A[k + 1] < s) k++; const f = clamp((s - A[k]) / (A[k + 1] - A[k] || 1), 0, 1), p = r.pts[k], q = r.pts[k + 1], n = lerpN(r.VN[k], r.VN[k + 1], f);
          return [p[0] + (q[0] - p[0]) * f + n[0] * o, p[1] + (q[1] - p[1]) * f + n[1] * o]; }; };
      // the lane lines of a side street as the race's lineSet: [offset, kind] (0 white dashed, 1 white solid, 2 yellow dashed: a cycle lane)
      const lineOffs = (r) => {
        if ((r.fl & 32) || r.sf || !/primary|secondary|tertiary|unclassified|residential/.test(r.hw)) return [];
        const n = r.ln || (/primary|secondary|tertiary/.test(r.hw) && !(r.fl & 1) && r.W >= 2.9 ? 2 : 0), ls = []; let a = -r.W, b = r.W;
        if (r.fl & 4) { a += 1.5; ls.push([a, 2]); } if (r.fl & 8) { b -= 1.5; ls.push([b, 2]); }
        if (n >= 2) { let nl = r.fl & 1 ? 0 : (r.nb >= 0 ? Math.min(r.nb, n) : Math.floor(n / 2)), nr = n - nl;
          while (nl + nr > Math.max(1, Math.floor((b - a) / 2.75))) { if (nr >= nl) nr--; else nl--; }
          const m = nl + nr; for (let q = 1; q < m; q++) ls.push([a + (b - a) * q / m, q === nl ? (n >= 4 ? 1 : 0) : 0]); }
        return ls; };
      const LDS = [[9, 3], null, [3, 1.5]];   // (the lines, the bars and the rails 5-6 cm over the asphalt: its pieces' corners stand elsewhere than theirs, and 2 cm let it show through in patches; from the chase camera's height it lies flat)
      st.forEach((r, n) => {
        if (r.skip) return;
        const [gS, col, us] = surfOf(r.sf), VN = r.VN = vnorm(r.pts), hf = yOf(r);
        for (let k = 0; k + 1 < r.pts.length; k++) {
          const [ax, az] = r.pts[k], [bx, bz] = r.pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.2) continue;
          const tx = (bx - ax) / len, tz = (bz - az) / len, px = -tz, pz = tx;
          for (let t = 0, h = 4; t < len; t += h) { h = stepAt(ax + tx * t, az + tz * t); const t1 = Math.min(len, t + h + (h > 1 ? 0 : 0.1)), x0 = ax + tx * t, z0 = az + tz * t, x1 = ax + tx * t1, z1 = az + tz * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            const na = lerpN(VN[k], VN[k + 1], t / len), te = Math.min(len, t + h), nb = lerpN(VN[k], VN[k + 1], te / len), NN = [na[0], na[1], nb[0], nb[1]], dl = nrDist(mx, mz), ov = [tx * (t1 - te), tz * (t1 - te)];
            if (dl > REACH || (isWater(mx, mz) && !r.deckY)) continue;
            const nn = nrNear(mx, mz), ni = nn.i, nlat = nn.lat, ndd = nn.dd, g = gS.get(mx, mz);   // (nrNear's answer is shared: kept before the next call)
            let dk = 0;   // (by a bridge of the race: 2 wholly on its deck's asphalt, 1 partly)
            if (BR.length && !r.deckY && nearDk(mx, mz)) { const C = [[x0 + NN[0] * r.W, z0 + NN[1] * r.W], [x0 - NN[0] * r.W, z0 - NN[1] * r.W], [x1 - NN[2] * r.W, z1 - NN[3] * r.W], [x1 + NN[2] * r.W, z1 + NN[3] * r.W]].map(deckOut);
              dk = C.every(v => v < 0) ? 2 : C.some(v => v < 0) ? 1 : 0; }
            if (dk === 2) continue;
            const byV = (o) => { const e = nrNear(mx + px * o, mz + pz * o); return e.i >= 0 && e.dd < 3.5; };
            if (!r.deckY && ((ni >= 0 && ndd < 3.5) || byV(r.W) || byV(-r.W))) {   // on the race's verge (its middle or an edge): the whole width laid over the paving in 1 m strips, each cut at the race's asphalt edge nearest to it
              if (ni >= 0 && Math.abs(nlat) + Math.hypot(r.W, h / 2) < T.wAt(ni) - 0.2) continue;   // (wholly on the race's asphalt)
              const m = Math.ceil(r.W * 2); for (let q = 0; q < m; q++) { const o0 = r.W - q * 2 * r.W / m, o1 = r.W - (q + 1) * 2 * r.W / m, oc = (o0 + o1) / 2, e = nrNear(mx + (NN[0] + NN[2]) / 2 * oc, mz + (NN[1] + NN[3]) / 2 * oc);
                stripCut(g, x0, z0, x1, z1, NN, o0, o1, r.lift, col, e.i, e.lat >= 0 ? 1 : -1, us, dk, ov); }
            } else if (dk) { const R = clipBy([[x0 + NN[0] * r.W, z0 + NN[1] * r.W], [x0 - NN[0] * r.W, z0 - NN[1] * r.W], [x1 - NN[2] * r.W, z1 - NN[3] * r.W], [x1 + NN[2] * r.W, z1 + NN[3] * r.W]], deckOut);
              if (R.length >= 3) { const P = R.map(([x, z]) => [x, hf(x, z, r.lift), z]); for (let q = 1; q + 1 < P.length; q++) tUp(g, P[0], P[q], P[q + 1], col, col, col, us); }
            } else band(g, x0, z0, x1, z1, NN, [r.W, -r.W], r.lift, [col], us, hf);
            nStreet++;
            if (!r.kerb || dl > FD) continue;
            for (const sd of [1, -1]) { const ex = mx + px * sd * r.W, ez = mz + pz * sd * r.W; if (!keep(ex, ez, tx, tz) || onOther(ex, ez, n) || (dk && deckOut([ex, ez]) < 0.5)) continue;   // the race's kerb, from the edge in
              if (inFront(x0 + NN[0] * sd * r.W, z0 + NN[1] * sd * r.W) || inFront(x1 + NN[2] * sd * r.W, z1 + NN[3] * sd * r.W)) continue;   // (none on the run-off: the paving alone goes on under the barrier)
              if (dl > FS) band(gk.get(mx, mz), x0, z0, x1, z1, NN, [sd * (r.W + 0.1), sd * (r.W - 0.16)], r.lift + 0.014, [GRAN], 0, hf);
              else band(gk.get(mx, mz), x0, z0, x1, z1, NN, [sd * (r.W + 0.1), sd * (r.W - 0.12), sd * (r.W - 0.16), sd * (r.W - 0.46)], r.lift + 0.014, [GRAN, FACE, SETT], 0, hf);
              nKerbS++; }
          }
        }
        // the lane lines and the crossings (the lines stop 3.5 m short of a crossing, short of another street and off the trams' tracks)
        const LO = lineOffs(r); if (!LO.length && !r.cr.length) return;
        const at = along(r), tot = r.acc[r.acc.length - 1];
        const quadS = (s0, s1, o0, o1, y, c) => { const P = [at(s0, o0), at(s0, o1), at(s1, o1), at(s1, o0)], mx = (P[0][0] + P[2][0]) / 2, mz = (P[0][1] + P[2][1]) / 2;
          qUp(gk.get(mx, mz), P.map(([x, z]) => [x, hf(x, z, y), z]), c); };
        for (const [o, kd] of LO) { const dsh = LDS[kd] || [4, 4];
          for (let x = 0; x < tot; x += dsh[0]) { const e1 = Math.min(x + dsh[1], tot), m = at((x + e1) / 2, o), mx = m[0], mz = m[1];
            if (e1 - x < 0.5 || nrDist(mx, mz) > FD || (isWater(mx, mz) && !r.deckY) || nrNear(mx, mz).dd < 3.5 || (nearDk(mx, mz) && deckOut([mx, mz]) < 0.3) || onOther(mx, mz, n) || nearTram(mx, mz, 1.6) || r.cr.some(c => Math.abs(c - (x + e1) / 2) < 3.5 + dsh[1] / 2)) continue;
            quadS(x, e1, o - 0.06, o + 0.06, r.lift + 0.05, kd === 2 ? YEL : WHITE); nLineS++; } }
        for (const c of r.cr) { const p = at(c, 0); if (nrDist(p[0], p[1]) > FD || nrNear(p[0], p[1]).dd < 4 || (nearDk(p[0], p[1]) && deckOut(p) < 0.3)) continue;   // the crossings: the race's bars of 0.5 m, 0.5 m apart, across the street
          const D = r.ln >= 4 ? 4 : 3, nbar = Math.floor(2 * r.W - 0.5);
          for (let q = 0; q < nbar; q++) { const o = -(nbar - 0.5) / 2 + q; quadS(c - D / 2, c + D / 2, o, o + 0.5, r.lift + 0.06, YEL); }
          nCrossS++; }
      });
      // the trams' tracks in the side streets: the race's grooved rails (two per track, metre gauge, each its steel head and its groove)
      const RAIL = [[-0.64, SEAL], [-0.565, STEEL], [-0.495, GROOVE], [-0.42, null], [0.42, GROOVE], [0.495, STEEL], [0.565, SEAL], [0.64, null]], RAILF = [[-0.565, STEEL], [-0.46, null], [0.46, STEEL], [0.565, null]];
      const wireP = [], WH = 6.3;
      TR.forEach((pts) => { const VN = vnorm(pts), tr = { pts, VN }, at = along(tr), tot = tr.acc[tr.acc.length - 1];
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.2) continue;
          const tx = (bx - ax) / len, tz = (bz - az) / len;
          for (let t = 0, h = 4; t < len; t += h) { h = stepAt(ax + tx * t, az + tz * t) > 1 ? 4 : 1; const t1 = Math.min(len, t + h + (h > 1 ? 0 : 0.05)), x0 = ax + tx * t, z0 = az + tz * t, x1 = ax + tx * t1, z1 = az + tz * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            const na = lerpN(VN[k], VN[k + 1], t / len), nb = lerpN(VN[k], VN[k + 1], t1 / len), NN = [na[0], na[1], nb[0], nb[1]];
            const dl = nrDist(mx, mz); if (dl > FD || !keep(mx, mz, tx, tz)) continue; const sa = streetAt(mx, mz, -1, 0.5), y = sa ? sa[0].lift + 0.055 : 0.1, RL = dl > FS ? RAILF : RAIL;
            band(gk.get(mx, mz), x0, z0, x1, z1, NN, RL.map(q => q[0]), y, RL.map(q => q[1]), 0, yOf(sa && sa[0])); nTramS++; }
        }
        // the overhead line: a span every ~34 m (on poles at the street's edges, or 3.6 m off a track of its own), the contact wire over the track
        let prev = null;
        for (let s = 2; s < tot; s += 34) { const [x, z] = at(s, 0); if (nrDist(x, z) > FD || isWater(x, z) || nrNear(x, z).dd < 6) { prev = null; continue; }
          const sa = streetAt(x, z, -1, 0.5), y = nrGround(x, z) + WH;
          if (prev) { const [px0, pz0, py0] = prev, l = Math.hypot(x - px0, z - pz0); box(scenW.get(x, z), (x + px0) / 2, (y + py0) / 2, (z + pz0) / 2, l, 0.04, 0.04, Math.atan2(z - pz0, x - px0), [0.16, 0.16, 0.17], [0.16, 0.16, 0.17]); }
          prev = [x, z, y]; wireP.push(sa ? [sa[1][0], sa[1][1], sa[2][0], sa[2][1], sa[0].W + 0.7] : [x, z, at(s, 1)[0] - x, at(s, 1)[1] - z, 3.6]); }
      });
      {   // the spans: the poles at the two edges (one per 3 m: the tracks of one street share them), the wire across
        const seen = new Map(), pc = [0.42, 0.44, 0.45], wc = [0.16, 0.16, 0.17], has = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b] of seen.get(key(Math.floor(x / 3) + i, Math.floor(z / 3) + j)) || []) if (Math.hypot(a - x, b - z) < 3) return true; return false; };
        for (const [cx, cz, nx, nz, w] of wireP) { const A = [cx + nx * w, cz + nz * w], B = [cx - nx * w, cz - nz * w]; if (has(...A) && has(...B)) continue;
          const g = scenW.get(cx, cz), y = nrGround(cx, cz) + WH + 0.25;
          for (const [x, z] of [A, B]) { if (has(x, z) || !freeAt(x, z, 0.4) || nrNear(x, z).dd < 4) continue; const q = key(Math.floor(x / 3), Math.floor(z / 3)); let a = seen.get(q); if (!a) seen.set(q, a = []); a.push([x, z]);
            cyl(g, x, nrGround(x, z) - 0.2, z, 0.12, WH + 1.1, 6, pc, pc); exclPush(x, z, 1.0); }
          box(g, cx, y, cz, 2 * w, 0.04, 0.04, Math.atan2(nz, nx), wc, wc); nWireS++; }
      }
      // the tunnels' mouths: the street's ramp on into the dark between two low concrete walls, the portal's lintel across
      for (const [x, z, dx, dz, w] of SD.portal || []) {
        if (nrDist(x, z) > FD || isWater(x, z) || nrNear(x, z).dd < 6 || nrNear(x + dx * 12, z + dz * 12).dd < 6) continue;
        const nx = -dz, nz = dx, g = gk.get(x, z), ang = Math.atan2(dz, dx), y = nrGround(x, z), gs = scen.get(x, z);
        for (let q = 0; q < 4; q++) { const s0 = q * 3.5, s1 = s0 + 3.6, c0 = 0.42 * (1 - q / 4) + 0.06, c1 = 0.42 * (1 - (q + 1) / 4) + 0.06;
          const P = [[s0, -w], [s0, w], [s1, w], [s1, -w]].map(([s, o]) => [x + dx * s + nx * o, surfY(x + dx * s + nx * o, z + dz * s + nz * o, 0.08), z + dz * s + nz * o]);
          tUp(g, P[0], P[1], P[2], [c0, c0, c0], [c0, c0, c0], [c1, c1, c1]); tUp(g, P[0], P[2], P[3], [c0, c0, c0], [c1, c1, c1], [c1, c1, c1]); }
        for (const sd of [-1, 1]) box(gs, x + dx * 7 + nx * sd * (w + 0.2), y - 0.3, z + dz * 7 + nz * sd * (w + 0.2), 14, 1.3, 0.35, ang, CONC, CONC);
        box(gs, x + dx * 14, y - 0.3, z + dz * 14, 0.7, 1.4, 2 * w + 0.7, ang, CONC, CONC);
        nPortal++;
      }
      // the square left of the start and of the last 150 m: OSM's own pedestrian area (relation 15900079, paving stones), its outline to 0.5 m,
      // one stone floor of large grey slabs up to the cycle track along the race's road
      const SQ = [[95.3, -15.5], [109.4, -22.4], [107, -27.4], [105.7, -27.7], [106.1, -30.3], [107.6, -29.9], [127.5, -47.1], [106.1, -65], [92.9, -77.9], [35.5, -144.4], [24.7, -155.8], [17.1, -162.6], [15, -163.3], [12.5, -163], [-26, -138.1], [-29.9, -133.1], [-32.5, -127], [-33.4, -120.4], [-32.6, -113.6], [13.9, 1.3], [10.9, 2.6], [17.8, 20.1], [38.6, 9.9], [36.9, 6.4], [40.1, 5.1], [40.9, 7], [49.4, 2.8], [48.5, 1.1], [52.7, -1], [56.8, 8.2], [60.3, 6.6], [66.2, 3.3], [64.3, -0.4], [65.4, -0.9], [63.5, -5.1], [68.2, -7.4], [67.9, -8.1], [71.2, -8.8], [70.8, -9.6], [72.4, -10.3], [72.8, -9.6], [75.4, -11.8], [75.7, -11.1], [80.5, -13.4], [82.5, -9.2], [83.7, -9.8], [85.5, -6], [91.5, -9], [102.4, 14.6], [103.3, 14.2], [116.9, 42.7], [121.4, 40.5]];
      const inSq = (x, z) => inPoly(SQ, x, z) && inPoly(SQ, x + 2.5, z) && inPoly(SQ, x - 2.5, z) && inPoly(SQ, x, z + 2.5) && inPoly(SQ, x, z - 2.5);   // (well inside: the paths across it are the floor itself)
      // the footways, the pavements, the cycle tracks (asphalt, or their paving) and the steps (stone, their noses), under the streets
      for (const [kd, wd, sf, pf] of SD.foot || []) {
        const pts = flat2(pf); if (pts.length < 2) continue;
        const W = wd ? wd / 2 : kd === 2 ? 1.5 : kd === 1 ? 0.9 : 1.0, VN = vnorm(pts), [gS, col0, us] = surfOf(sf), col = sf ? col0 : FCOL; let ss = 0, drew = false;
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.2) continue;
          const tx = (bx - ax) / len, tz = (bz - az) / len;
          for (let t = 0, h = 4; t < len; t += h) { const t1 = Math.min(len, t + h), x0 = ax + tx * t, z0 = az + tz * t, x1 = ax + tx * t1, z1 = az + tz * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            const dl = nrDist(mx, mz); if (dl > FD || isWater(mx, mz) || nrNear(mx, mz).dd < 3.5 || inBld(mx, mz) || (kd !== 2 && inSq(mx, mz))) continue;
            const na = lerpN(VN[k], VN[k + 1], t / len), nb = lerpN(VN[k], VN[k + 1], t1 / len), NN = [na[0], na[1], nb[0], nb[1]];
            if (kd === 2) { band(gk.get(mx, mz), x0, z0, x1, z1, NN, [W, -W], 0.035, [STEP], 0, surfY); const nd = dl > FS ? 1.05 : 0.35;
              for (let e = Math.ceil(ss + t / nd) * nd - ss; e < t1; e += nd) { const ex = ax + tx * e, ez = az + tz * e, n2 = lerpN(VN[k], VN[k + 1], e / len); band(gk.get(mx, mz), ex, ez, ex + tx * 0.07, ez + tz * 0.07, [n2[0], n2[1], n2[0], n2[1]], [W, -W], 0.045, [NOSE], 0, surfY); } }
            else band(gS.get(mx, mz), x0, z0, x1, z1, NN, [W, -W], 0.035, [col], us, surfY);
            drew = true; }
          ss += len;
        }
        if (drew) nFoot++;
      }
      // the pedestrian areas: OSM's rings in their surface, filled in 4 m cells (each cut to the ring), on the ground
      const clipC = (R, ax, az, bx, bz) => { let P = R; for (const [cx, cz, v] of [[1, 0, ax], [-1, 0, -bx], [0, 1, az], [0, -1, -bz]]) { const Q = [];
        for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], fa = a[0] * cx + a[1] * cz - v, fb = b[0] * cx + b[1] * cz - v; if (fa >= 0) Q.push(a);
          if ((fa >= 0) !== (fb >= 0)) { const u = fa / (fa - fb); Q.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }
        P = Q; if (P.length < 3) return P; } return P; };
      const SQC = [0.67, 0.675, 0.635];   // (the square's quartzite: grey with a green cast)
      for (const [sf, pf, sq] of (SD.ped || []).concat([[2, SQ.flat(), 1]])) {
        const R = flat2(pf); if (R.length < 3) continue; const [gS, col0, us0] = surfOf(sf), col = sq ? SQC : sf ? col0 : FCOL, us = us0, C = sq ? 8 : 4, up = sq ? 0.055 : 0.04; let drew = false;
        const xs = R.map(p => p[0]), zs = R.map(p => p[1]);
        for (let i = Math.floor(Math.min(...xs) / C); i <= Math.floor(Math.max(...xs) / C); i++) for (let j = Math.floor(Math.min(...zs) / C); j <= Math.floor(Math.max(...zs) / C); j++) {
          const cx = (i + 0.5) * C, cz = (j + 0.5) * C; if (nrDist(cx, cz) > FD || isWater(cx, cz) || nrNear(cx, cz).dd < 3.5) continue;
          const Q = clipC(R, i * C, j * C, (i + 1) * C, (j + 1) * C); if (Q.length < 3) continue;
          const full = Q.length === 4 && Q.every(([x, z]) => (x === i * C || x === (i + 1) * C) && (z === j * C || z === (j + 1) * C));   // (a whole cell, its corners in one order: joinQ)
          const P = (full ? [[i * C, j * C], [i * C, (j + 1) * C], [(i + 1) * C, (j + 1) * C], [(i + 1) * C, j * C]] : Q).map(([x, z]) => [x, surfY(x, z, up), z]), g = gS.get(cx, cz); for (let k = 1; k + 1 < P.length; k++) tUp(g, P[0], P[k], P[k + 1], col, col, col, us);
          drew = true; }
        if (drew && !sq) nPed++;
      }
      // the opera's front steps (OSM way 1577985059, a stone area of steps; the way 1577985058 up them: 11 steps): from the area's outer edge up to
      // its inner one, 0.15 m a step (the height is not in OSM: Približki), a landing from there to the front
      { const O = [[48.8, 0.8], [46.6, -3.6], [44.8, -7.9], [56.9, -13.9]], I = [[52.3, -0.9], [50.9, -3.75], [49.5, -6.6], [55.4, -9.4]], N = 11, H = 0.15, g = gk.get(50, -7), gy = Math.max(...O.concat(I).map(([x, z]) => surfY(x, z, 0.05)));
        const P = (k, j, y) => [O[j][0] + (I[j][0] - O[j][0]) * k / N, y, O[j][1] + (I[j][1] - O[j][1]) * k / N];
        // (a riser or an end, its normal away from the landing's middle (60, 0))
        const wall = (a, b, c, d, col) => { let nx = -(b[2] - a[2]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1, s = nx * (a[0] - 60) + nz * a[2] < 0 ? -1 : 1, M = [nx * s / l, 0, nz * s / l], q = s > 0 ? [a, b, c, d] : [b, a, d, c];
          g.triN(q[0], q[2], q[1], M, M, M, col, col, col); g.triN(q[0], q[3], q[2], M, M, M, col, col, col); };
        for (let k = 0; k < N; k++) for (let j = 0; j < 3; j++) { const y0 = k ? gy + H * k : gy - 0.4, y1 = gy + H * (k + 1), a = P(k, j, y0), b = P(k, j + 1, y0), c = P(k, j + 1, y1), d = P(k, j, y1);
          wall(a, b, c, d, NOSE); qUp(g, [d, c, P(k + 1, j + 1, y1), P(k + 1, j, y1)], STEP); }
        for (const j of [0, 3]) for (let k = 0; k < N; k++) { const y1 = gy + H * (k + 1), a = P(k, j, gy - 0.4), b = P(k + 1, j, gy - 0.4), c = P(k + 1, j, y1), d = P(k, j, y1); wall(a, b, c, d, STEP); }
        const L = [I[0], I[2], I[3], [57.1, -7.3], [59.4, -6.2], [62.4, -6.3], [64, -5.4], [72, 4], [60, 12]].map(([x, z]) => [x, gy + H * N, z]); for (let k = 1; k + 1 < L.length; k++) tUp(g, L[0], L[k], L[k + 1], STEP, STEP, STEP); }
      joinQ(ga); joinQ(gk); ga.addTo(root, aMat, false, true); sideGk = gk; sideGp = gp;   // (the paving: added with the quays' below, in the same cells)
    }

    /* ---- the start: a gantry over the road with its five lights (no words); the crowd behind the fences, few ---- */
    {
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.0, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.4, 0.5, h, [0.3, 0.3, 0.32]);
      box(g, x, gy + 6.0, z, 0.6, 1.2, span * 2, h, [0.22, 0.22, 0.24]);
      for (let k = -2; k <= 2; k++) box(g, x + nx * k * 1.1 - T.tx[i] * 0.32, gy + 6.25, z + nz * k * 1.1 - T.tz[i] * 0.32, 0.1, 0.7, 0.7, h, [0.7, 0.08, 0.06]);
      exclPush(x, z, span + 4);
    }
    let nFans = 0;
    {
      const runs = [[-120, 60, 2, 0.4]];
      const at = { 'Paradeplatz': [50, 1, 0.3], 'Bellevue': [60, 1, 0.3], 'Srednji most': [40, 1, 0.3] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 30, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5); return !isWater(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) && !onBridgeS(s); };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
        nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
    }

    /* ---- the lamps of OSM within 150 m: dark green posts with a lantern; those OSM hangs on a wire across the street (ZD.street.hang:
       lamp_mount=suspended, support=wire; the hill's, over the road) at their place: a flat round luminaire under the span wire, the wire to
       the nearest wall within 13 m (its anchor at 7.6 m), else to a slim grey pole behind the barrier or at the street's edge ---- */
    const HANG = (ZD.street && ZD.street.hang) || []; let nHang = 0;
    const SDL = ((ZD.side && ZD.side.lamps) || []).filter(([x, z]) => nrDist(x, z) > 60 && !inBld(x, z) && !onSideSt(x, z));   // (the side streets' lamps on to 150 m, as OSM has them: tools/zurich/side.py)
    // the lamps OSM puts on a wall (ZD.street.wall: lamp_mount=wall): on the nearest facade within 4 m (OSM's point on it or just off it), a
    // wall plate 4.8 m up, a bracket 0.9 m out from the wall and a lantern under its end (dark green as the posts; no post)
    const WL = []; let nWallL = 0;
    { const LG = [0.2, 0.26, 0.22], GL = [0.9, 0.88, 0.76];
      for (const [x, z] of (ZD.street && ZD.street.wall) || []) { if (nrDist(x, z) > 150 || isWater(x, z)) continue;
        let b = null;   // (the nearest edge of a footprint built: its point, the normal out of the house)
        for (let i = Math.floor((x - 4) / BHC); i <= Math.floor((x + 4) / BHC); i++) for (let j = Math.floor((z - 4) / BHC); j <= Math.floor((z + 4) / BHC); j++) for (const P of BH.get(i + ',' + j) || []) {
          const sg = areaP(P) > 0 ? 1 : -1;
          for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz; if (l2 < 0.25) continue;
            const t = Math.max(0.05, Math.min(0.95, ((x - p[0]) * dx + (z - p[1]) * dz) / l2)), wx = p[0] + dx * t, wz = p[1] + dz * t, d = Math.hypot(wx - x, wz - z), l = Math.sqrt(l2);
            if (d < 4 && (!b || d < b[0])) b = [d, wx, wz, dz / l * sg, -dx / l * sg]; } }
        if (!b) continue;
        const [, wx, wz, nx, nz] = b, lx = wx + nx * 0.9, lz = wz + nz * 0.9; if (inBld(wx + nx * 0.3, wz + nz * 0.3) || inBld(lx, lz)) continue;
        const y = nrGround(lx, lz) + 4.8, a = Math.atan2(nz, nx), g = scen.get(lx, lz);
        box(g, wx + nx * 0.04, y - 0.3, wz + nz * 0.04, 0.08, 0.55, 0.22, a, LG, LG);   // (the plate, the bracket, its strut, the lantern and its roof)
        box(g, wx + nx * 0.47, y + 0.02, wz + nz * 0.47, 0.94, 0.06, 0.06, a, LG, LG);
        for (const sd of [-1, 1]) { const tx = -nz * 0.025, tz = nx * 0.025, A = [wx + nx * 0.06, y - 0.5, wz + nz * 0.06], B = [wx + nx * 0.6, y, wz + nz * 0.6];
          g.quadO([A[0] - tx, A[1], A[2] - tz], [B[0] - tx, B[1], B[2] - tz], [B[0] + tx, B[1], B[2] + tz], [A[0] + tx, A[1], A[2] + tz], LG, [wx + nx * 0.33 - sd * nx * 0.2, y - 0.25 + sd * 0.2, wz + nz * 0.33 - sd * nz * 0.2]); }
        box(g, lx, y - 0.62, lz, 0.28, 0.46, 0.28, a, GL, LG, true); cyl(g, lx, y - 0.16, lz, 0.22, 0.14, 4, LG, LG, 0.04);
        WL.push([x, z]); nWallL++; NL.push([lx, y - 0.4, lz, y - 4.8]); } }
    for (const [x, z] of ZD.lamps.concat(SDL)) { if (nrDist(x, z) > 150 || isWater(x, z) || HANG.some(h => Math.hypot(h[0] - x, h[1] - z) < 1) || WL.some(h => Math.hypot(h[0] - x, h[1] - z) < 1)) continue; const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 0.8) continue;
      const y = nrGround(x, z), g = scen.get(x, z); cyl(g, x, y, z, 0.09, 5, 5, [0.2, 0.26, 0.22]); box(g, x, y + 5, z, 0.4, 0.6, 0.4, 0, [0.9, 0.88, 0.76], [0.2, 0.26, 0.22]); CR.avoid(x, z, 0.4); NL.push([x, y + 5.3, z, y]); }
    { const wc = [0.16, 0.16, 0.17], pc = [0.42, 0.44, 0.45], LB = [0.58, 0.6, 0.62], GLW = [0.96, 0.93, 0.8];
      const wire = (g, a, b, r) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, ux = -dz / l * r, uz = dx / l * r, inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const P = (p, su, sv) => [p[0] + ux * su, p[1] + r * sv, p[2] + uz * su];
        for (const [s1, v1, s2, v2] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) g.quadO(P(a, s1, v1), P(b, s1, v1), P(b, s2, v2), P(a, s2, v2), wc, inn); };
      for (const [x, z, a] of HANG) { if (nrDist(x, z) > 150 || isWater(x, z)) continue;
        const n0 = nrNear(x, z), onR = n0.i >= 0 && n0.dd < 0.8, i = n0.i, lat = n0.lat, y = onR ? n0.hn : nrGround(x, z), g = scen.get(x, z), sa = onR ? null : sideAt(x, z);
        const dx = onR ? T.nx[i] : -Math.sin(a), dz = onR ? T.nz[i] : Math.cos(a), yl = y + 6.7, ends = [];
        for (const sd of [-1, 1]) { const o0 = onR ? (sd > 0 ? T.br[i] - lat : T.bl[i] + lat) + 1.3 : sa ? sa[0].W + 0.6 : 3.6; let e = null;   // (o0: the barrier's, or the street's edge, along the wire)
          for (let o = Math.max(1.5, o0 - 1); o <= 13; o += 0.25) { const px = x + dx * sd * o, pz = z + dz * sd * o; if (inBld(px, pz)) { e = [px - dx * sd * 0.05, nrGround(px, pz) + 7.6, pz - dz * sd * 0.05, 1]; break; } }
          if (!e) for (const o of [o0, o0 + 0.8, o0 + 1.6]) { const px = x + dx * sd * o, pz = z + dz * sd * o, q = nrNear(px, pz); if (freeAt(px, pz, 0.4) && !(q.i >= 0 && q.dd < 0.6)) { e = [px, nrGround(px, pz) + 7.6, pz, 0]; break; } }
          if (!e) break; ends.push(e); }
        if (ends.length < 2) continue;
        for (const e of ends) { if (e[3]) box(g, e[0], e[1] - 0.12, e[2], 0.16, 0.24, 0.16, Math.atan2(dz, dx), wc, wc); else { cyl(g, e[0], e[1] - 7.8, e[2], 0.1, 7.95, 6, pc, pc, 0.07); CR.avoid(e[0], e[2], 0.5); exclPush(e[0], e[2], 1.1); }
          wire(g, [e[0], e[1] - 0.1, e[2]], [x, yl + 0.55, z], 0.025); }
        cyl(g, x, yl + 0.22, z, 0.03, 0.35, 4, wc);   // (the drop from the wire, the luminaire's flat dome and its glowing underside)
        cyl(g, x, yl, z, 0.42, 0.24, 10, LB, LB, 0.16);
        for (let k = 0; k < 10; k++) { const a0 = k / 10 * TAU, a1 = (k + 1) / 10 * TAU; g.triO([x, yl - 0.01, z], [x + Math.cos(a0) * 0.4, yl - 0.01, z + Math.sin(a0) * 0.4], [x + Math.cos(a1) * 0.4, yl - 0.01, z + Math.sin(a1) * 0.4], GLW, [x, yl + 1, z]); }
        nHang++; NL.push([x, yl - 0.05, z, onR ? null : y]); }
    }

    /* ---- the benches and the drinking fountains of OSM within 150 m (ZD.street; none on a side street's carriageway): wooden slats on dark iron legs with a back, along the nearest
       path and facing it (OSM's direction where it has one); the town's stone troughs with a column and a spout at one end ---- */
    let nBench = 0, nFount = 0;
    { const SD = ZD.street || {}, WD = [0.6, 0.44, 0.28], WDt = [0.68, 0.51, 0.33], FE = [0.26, 0.3, 0.28], SN = [0.6, 0.6, 0.57], SNt = [0.68, 0.67, 0.64], WA = [0.3, 0.42, 0.48];
      const ok = (x, z) => { if (nrDist(x, z) > 150 || isWater(x, z) || inBld(x, z) || onSideSt(x, z)) return false; const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < 0.8) && !inDeck(nn); };
      for (const [x, z, a] of SD.bench || []) { if (!ok(x, z)) continue;
        const y = nrGround(x, z), g = scen.get(x, z), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, z + s * u + c * v];
        for (const u of [-0.75, 0.75]) { const [px, pz] = at(u, -0.04); box(g, px, y, pz, 0.07, 0.42, 0.5, a, FE, FE, true); }
        box(g, x, y + 0.42, z, 1.8, 0.06, 0.46, a, WD, WDt);
        const [bx, bz] = at(0, -0.26); box(g, bx, y + 0.52, bz, 1.8, 0.36, 0.05, a, WD, WD, true);
        CR.avoid(x, z, 1); nBench++; }
      for (const [x, z, a] of SD.fount || []) { if (!ok(x, z)) continue;
        const y = nrGround(x, z), g = scen.get(x, z), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, z + s * u + c * v];
        box(g, x, y - 0.2, z, 1.7, 0.85, 0.8, a, SN, WA, true);   // (the trough, full to the brim)
        const [cx, cz] = at(-0.66, 0); box(g, cx, y - 0.2, cz, 0.36, 1.85, 0.36, a, SN, SNt, true);
        const [sx, sz] = at(-0.4, 0); box(g, sx, y + 1.2, sz, 0.2, 0.06, 0.06, a, FE, FE, true);
        CR.avoid(x, z, 1.2); nFount++; }
    }

    /* ---- the street furniture OSM maps within 150 m (ZD.street; nothing of it inside the race's barriers): the traffic signals (a grey pole
       behind the barrier on each side of the road, or at the side street's edges, a dark head with its three lenses unlit, back to back), the
       bollards (grey steel posts, OSM's rows of them every 1.6 m), the bicycle stands (galvanised hoops in a row along the nearest way, OSM's
       capacity / 2 of them), the tram and bus stops' platforms (OSM's outline raised 0.27 m, a line of them 2.6 m wide; light concrete) ---- */
    let nSig = 0, nBoll = 0, nBike = 0, nPlat = 0, nBin = 0, nPost = 0, nSign = 0, nHyd = 0;
    { const SD = ZD.street || {}, PG = [0.42, 0.44, 0.45], HD = [0.13, 0.13, 0.14], LN = [[0.36, 0.1, 0.08], [0.42, 0.31, 0.08], [0.1, 0.3, 0.22]], BO = [0.36, 0.37, 0.38], BOt = [0.55, 0.55, 0.54],
        GV = [0.6, 0.61, 0.62], PC = [0.6, 0.6, 0.58], PLt = [0.8, 0.79, 0.755];
      const off = (x, z, m) => { if (nrDist(x, z) > 150 || isWater(x, z) || inBld(x, z)) return false; const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < m) && !inDeck(nn); };
      const offN = (x, z, m) => nrDist(x, z) <= 90 && off(x, z, m);   // (the small things, drawn without a shadow: bollards, bicycle stands, bins, post boxes, signs, hydrants; beyond 90 m from the race they are under a pixel or two, and with them the frame at 5100 m had 20 thousand vertices more)
      const sigAt = (x, z, ux, uz) => { const y = nrGround(x, z), g = scen.get(x, z), a = Math.atan2(uz, ux);   // (ux, uz: along the street; the head's faces across it)
        cyl(g, x, y - 0.1, z, 0.07, 3.55, 6, PG, PG); box(g, x, y + 2.35, z, 0.26, 0.95, 0.32, a, HD, HD);
        for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const yy = y + 3.0 - k * 0.3, fx = x + ux * sd * 0.135, fz = z + uz * sd * 0.135, vx = -uz * 0.09, vz = ux * 0.09;
          g.quadO([fx - vx, yy + 0.09, fz - vz], [fx + vx, yy + 0.09, fz + vz], [fx + vx, yy - 0.09, fz + vz], [fx - vx, yy - 0.09, fz - vz], LN[k], [x, yy, z]); }
        CR.avoid(x, z, 0.5); exclPush(x, z, 0.9); nSig++; };
      for (const [x, z, a] of SD.sig || []) { if (nrDist(x, z) > 150 || isWater(x, z)) continue;
        const n0 = nrNear(x, z), i = n0.i, lat = n0.lat;
        if (i >= 0 && n0.dd < 0.8) { for (const sd of [-1, 1]) { const o = sd > 0 ? T.br[i] + 0.9 : -(T.bl[i] + 0.9), px = T.px[i] + T.nx[i] * o, pz = T.pz[i] + T.nz[i] * o; if (Math.abs(o - lat) < 14 && freeAt(px, pz, 0.3) && off(px, pz, 0.5)) sigAt(px, pz, T.tx[i], T.tz[i]); } continue; }
        // (a side street's: at its two edges, OSM's width or its lanes'; else 3.6 m off the node)
        const sa = sideAt(x, z), ux = sa ? sa[2][1] : Math.cos(a), uz = sa ? -sa[2][0] : Math.sin(a), cx = sa ? sa[1][0] : x, cz = sa ? sa[1][1] : z, o = sa ? sa[0].W + 0.6 : 3.6;
        for (const sd of [-1, 1]) { const px = cx - uz * sd * o, pz = cz + ux * sd * o; if (freeAt(px, pz, 0.3) && off(px, pz, 0.9)) sigAt(px, pz, ux, uz); } }
      const B = SD.boll || []; for (let k = 0; k + 1 < B.length; k += 2) { const x = B[k], z = B[k + 1]; if (!offN(x, z, 0.9)) continue;
        cyl(scenN.get(x, z), x, nrGround(x, z) - 0.1, z, 0.1, 0.95, 6, BO, BOt); CR.avoid(x, z, 0.3); nBoll++; }
      for (const [x, z, a, n] of SD.bike || []) { const c = Math.cos(a), s = Math.sin(a), L = (n - 1) * 0.9; if (!offN(x, z, 0.9) || onSideSt(x, z) || !offN(x + c * L / 2, z + s * L / 2, 0.9) || !offN(x - c * L / 2, z - s * L / 2, 0.9)) continue;
        const g = scenN.get(x, z);
        for (let q = 0; q < n; q++) { const u = q * 0.9 - L / 2, px = x + c * u, pz = z + s * u, y = nrGround(px, pz);   // (a hoop across the row: its two legs, its top)
          for (const v of [-0.33, 0.33]) box(g, px - s * v, y - 0.05, pz + c * v, 0.05, 0.85, 0.05, a, GV, GV, true);
          box(g, px, y + 0.76, pz, 0.05, 0.05, 0.71, a, GV, GV, true); }
        CR.avoid(x, z, Math.max(1, L / 2 + 0.5)); nBike++; }
      // (a platform lies on the plane through the ground under its edge: level at the lowest corner, a long one ran into the rising street as a pale wedge)
      const slab = (P) => { let cx = 0, cz = 0, cy = 0, n = 0; const S = [];
        for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let q = 0; q < m; q++) { const x = lerp(a[0], b[0], q / m), z = lerp(a[1], b[1], q / m), y = nrGround(x, z); S.push([x, z, y]); cx += x; cz += z; cy += y; n++; } }
        cx /= n; cz /= n; cy /= n; let xx = 1e-3, xz = 0, zz = 1e-3, xy = 0, zy = 0; for (const [x, z, y] of S) { const u = x - cx, v = z - cz, h = y - cy; xx += u * u; xz += u * v; zz += v * v; xy += u * h; zy += v * h; }
        const de = xx * zz - xz * xz, ok = de > 1e-3 * xx * zz, gx = ok ? (xy * zz - zy * xz) / de : 0, gz = ok ? (zy * xx - xy * xz) / de : 0; let up = -1e9; for (const [x, z, y] of S) up = Math.max(up, y - cy - gx * (x - cx) - gz * (z - cz));
        const Y = (p) => cy + gx * (p[0] - cx) + gz * (p[1] - cz) + clamp(up + 0.05, 0.27, 0.45), g = scen.get(cx, cz), gt = sideGp.get(cx, cz), uv = (p) => [p[0] / 14, p[1] / 14], ix = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []), v3 = (p, d) => [p[0], Y(p) - d, p[1]];
        for (const f of ix) gt.triUp(v3(P[f[0]], 0), v3(P[f[1]], 0), v3(P[f[2]], 0), [PLt, PLt, PLt], [uv(P[f[0]]), uv(P[f[1]]), uv(P[f[2]])]);   // (in the paving's texture: a plain slab stood out white)
        for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; g.quadO(v3(a, 0.5), v3(b, 0.5), v3(b, 0), v3(a, 0), PC, [cx, cy, cz]); } };
      const PA = (SD.plat || []).filter(p => p[0] === 1).map(p => cleanP(flat2(p.slice(1)))).filter(P => P.length > 2);
      for (const P of PA) { if (!P.every(([x, z]) => off(x, z, 1.2))) continue;
        slab(P);         nPlat++; }
      for (const p of SD.plat || []) { if (p[0] === 1) continue; const P = flat2(p.slice(1)); let drew = false;
        for (let k = 0; k + 1 < P.length; k++) { const [ax, az] = P[k], [bx, bz] = P[k + 1], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(l / 2)); let t0 = -1;
          for (let q = 0; q <= m; q++) { const t = q / m, x = ax + (bx - ax) * t, z = az + (bz - az) * t, ok = off(x, z, 1.2) && !PA.some(Q => inPoly(Q, x, z)) && freeAt(x, z, 1.3);
            if (ok && t0 < 0) t0 = t; if ((!ok || q === m) && t0 >= 0) { const t1 = ok ? t : (q - 1) / m; if ((t1 - t0) * l >= 3) {
              const x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1, ox = -(bz - az) / l * 1.3, oz = (bx - ax) / l * 1.3;
              slab([[x0 + ox, z0 + oz], [x1 + ox, z1 + oz], [x1 - ox, z1 - oz], [x0 - ox, z0 - oz]]); drew = true; }
              t0 = -1; } } }
        if (drew) nPlat++; }
      // the waste baskets (a grey steel drum on its post), the post boxes (OSM's colour: yellow; a box on a short post, its slot toward the
      // nearest way, no lettering) and the give way and stop signs (a plain red-rimmed white triangle point down, a plain red octagon with a white
      // rim, no lettering; on a grey post at the right edge of the street the traffic it faces comes along, its back grey)
      const BN = [0.44, 0.47, 0.46], BNt = [0.17, 0.18, 0.18], PY = [0.95, 0.77, 0.12], PYt = [0.98, 0.84, 0.3], RD = [0.74, 0.1, 0.1], WH = [0.94, 0.94, 0.92], BK = [0.5, 0.51, 0.52];
      const BI = SD.bin || []; for (let k = 0; k + 1 < BI.length; k += 2) { const x = BI[k], z = BI[k + 1]; if (!offN(x, z, 0.9) || onSideSt(x, z)) continue;
        const y = nrGround(x, z), g = scenN.get(x, z); cyl(g, x, y - 0.1, z, 0.035, 0.55, 4, BK); cyl(g, x, y + 0.35, z, 0.22, 0.62, 6, BN, BNt); CR.avoid(x, z, 0.4); nBin++; }
      for (const [x, z, a] of SD.post || []) { if (!offN(x, z, 0.9) || onSideSt(x, z)) continue;
        const y = nrGround(x, z), g = scenN.get(x, z); cyl(g, x, y - 0.1, z, 0.04, 1.0, 4, BK); box(g, x, y + 0.85, z, 0.42, 0.55, 0.32, a, PY, PYt); CR.avoid(x, z, 0.4); nPost++; }
      for (const [x0, z0, kd, a] of SD.sign || []) { const ux = Math.cos(a), uz = Math.sin(a), rx = -uz, rz = ux, sa = sideAt(x0, z0), c = sa ? sa[1] : [x0, z0], o = sa ? sa[0].W + 0.5 : 3.5;
        const x = c[0] + rx * o, z = c[1] + rz * o; if (!offN(x, z, 0.9) || !freeAt(x, z, 0.3) || onSideSt(x, z)) continue;
        const y = nrGround(x, z), g = scenN.get(x, z), yc = y + 2.05, P = (r, t, b) => [x + rx * Math.cos(t) * r - ux * b, yc + Math.sin(t) * r, z + rz * Math.cos(t) * r - uz * b];
        cyl(g, x + ux * 0.04, y - 0.1, z + uz * 0.04, 0.035, 2.15, 4, BK);
        const ring = (n, t0, r1, r2, b, cOut, cIn) => { for (let q = 0; q < n; q++) { const ta = t0 + q / n * TAU, tb = t0 + (q + 1) / n * TAU, inn = [x + ux, yc, z + uz];
          g.triO(P(0, 0, b), P(r2, ta, b), P(r2, tb, b), cIn, inn); g.quadO(P(r2, ta, b + 0.002), P(r1, ta, b + 0.002), P(r1, tb, b + 0.002), P(r2, tb, b + 0.002), cOut, inn);
          g.triO(P(0, 0, -0.01), P(r1, tb, -0.01), P(r1, ta, -0.01), BK, [x - ux, yc, z - uz]); } };
        if (kd === 1) ring(8, TAU / 16, 0.4, 0.36, 0, WH, RD); else ring(3, -TAU / 4, 0.52, 0.36, 0, RD, WH);
        CR.avoid(x, z, 0.3); nSign++; }
      // the fire hydrants (OSM's pillar ones, ZD.street.hyd; OSM's colour grey, two light grey): a column 0.85 m on a flange, its domed cap, its
      // two outlets across it along the street (a plain generic pillar, no lettering)
      const HY = [[0.56, 0.57, 0.58], [0.7, 0.71, 0.72]];
      for (const [x, z, a, k] of SD.hyd || []) { if (!offN(x, z, 0.6) || !freeAt(x, z, 0.2) || onSideSt(x, z)) continue;
        const y = nrGround(x, z), g = scenN.get(x, z), c = HY[k] || HY[0], ct = c.map(v => v * 0.85);
        cyl(g, x, y - 0.05, z, 0.14, 0.12, 6, ct, ct); cyl(g, x, y + 0.07, z, 0.1, 0.72, 6, c); cyl(g, x, y + 0.79, z, 0.125, 0.16, 6, ct, ct, 0.05);
        box(g, x, y + 0.5, z, 0.36, 0.1, 0.1, a, ct, ct, true); CR.avoid(x, z, 0.3); nHyd++; }
    }

    /* ---- the trams' overhead line: a pair of grey poles every ~34 m behind the fences, the span wire across the road and the two contact wires
       along it (thin: seen against the sky from the chase camera) ---- */
    let nPole = 0;
    {
      const pc = [0.42, 0.44, 0.45], wc = [0.16, 0.16, 0.17], HP = 7.2, HW = 6.3, poles = [];
      for (let d = 14; d < L - 10; d += 34) {
        const s0 = sAt(d), i = T.idx(s0); if (onBridgeS(s0) || bend[i] || !tramI[i]) { poles.push(null); continue; }
        const pp = []; for (const side of [-1, 1]) { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 1.3), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; pp.push(freeAt(x, z, 0.6) ? [x, z, o] : null); }
        if (!pp[0] || !pp[1]) { poles.push(null); continue; }
        const g = scenW.get(T.px[i], T.pz[i]), y = T.hy[i];
        for (const [x, z] of pp) { cyl(g, x, nrGround(x, z) - 0.2, z, 0.14, HP + 0.2, 6, pc, pc); CR.avoid(x, z, 0.5); exclPush(x, z, 1.2); nPole++; }
        box(g, T.px[i] + T.nx[i] * (pp[0][2] + pp[1][2]) / 2, y + HW + 0.25, T.pz[i] + T.nz[i] * (pp[0][2] + pp[1][2]) / 2, 0.05, 0.05, pp[1][2] - pp[0][2], T.hd[i], wc, wc);
        poles.push([i, d]);
      }
      for (let k = 0; k + 1 < poles.length; k++) { const A = poles[k], B = poles[k + 1]; if (!A || !B) continue;   // (the contact wires over the two tracks, between spans)
        for (const o of tracksAt(A[0])) { const a = Pt(A[0], o, HW), b = Pt(B[0], o, HW), len = Math.hypot(b[0] - a[0], b[2] - a[2]);
          box(scenW.get(a[0], a[2]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, len, 0.04, 0.04, Math.atan2(b[2] - a[2], b[0] - a[0]), wc, wc); } }
    }

    /* ---- the trees: OSM's (the street trees and the quay's), the parks' and the gardens' from the land cover, within 60 m ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      // the leaves: a small texture of leaves laid over the crowns in metres (zhLeafTex: r their light, g each leaf's own number; by the side the
      // surface faces, one look-up), with broad clumps of light and shade, darker underneath, and whole leaves missing where the surface turns away
      // from the camera, so the outline is ragged; not on the trunks (by the distance from the tree's axis, so in every season)
      sh.uniforms.uLeaf = { value: zhLeafTex() }; sh.uniforms.uZn = { value: zhNoiseTex() };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLeaf, uZn;\nvarying float vLt;\nvarying vec4 vLf;\nvarying vec3 vLn;\nvarying vec2 vLh;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 lfN = abs( vLn );\nvec2 lfU = lfN.y > lfN.x && lfN.y > lfN.z ? vLf.xz : ( lfN.x > lfN.z ? vLf.zy : vLf.xy );\nvec4 lfT = texture2D( uLeaf, lfU * 0.3 );\n' +
        'if ( vLh.y > 0.046 || vLh.x > 0.64 ) {\nfloat lfA = sin( vLf.x * 2.1 + sin( vLf.y * 1.7 ) ) * sin( vLf.y * 2.4 + sin( vLf.z * 1.9 ) ) * sin( vLf.z * 2.2 + 1.3 );\n' +
        'if ( vLf.w < 0.06 + 0.5 * lfT.g + 0.14 * lfA ) discard;\n' +
        // (the crown's boughs: clumps of ~1-2 m lit from above and dark in between, the greens a shade apart from tree to tree and from the shade to the tips)
        'vec4 lfB = texture2D( uZn, lfU * 0.085 ), lfC = texture2D( uZn, lfU * 0.085 + vec2( 0.01, 0.03 ) );\nfloat lfH = lfB.r * 0.55 + lfB.b * 0.45, lfE = lfH - ( lfC.r * 0.55 + lfC.b * 0.45 ), lfD = smoothstep( 0.3, 0.68, lfH + 0.1 * lfA );\n' +
        'if ( vLf.w < 0.36 - 0.6 * lfH + 0.3 * lfT.g ) discard;\n' +
        'diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, 0.84 );\n' +
        'diffuseColor.rgb *= mix( vec3( 0.66, 0.72, 0.72 ), vec3( 1.12, 1.03, 0.86 ), lfD ) * clamp( 1.0 + 1.5 * lfE, 0.74, 1.3 ) * ( 0.34 + 1.0 * lfT.r ) * mix( 0.62, 1.08, smoothstep( 0.3, 0.8, vLh.x ) ) * mix( vec3( 0.86, 0.92, 0.9 ), vec3( 1.12, 1.03, 0.86 ), vLt );\n}');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;\nvarying float vLt;\nvarying vec4 vLf;\nvarying vec3 vLn;\nvarying vec2 vLh;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLh = vec2( position.y, length( position.xz ) );\nvLn = normal;\nvLf = vec4( position, abs( dot( normalize( transformedNormal ), normalize( mvPosition.xyz ) ) ) );\n' +
        '#ifdef USE_INSTANCING\nvLf.xyz = position * vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) ) + instanceMatrix[3].zxy * 0.37;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\nvLt = fract( wPh * 13.7 );\n' +
        'if ( length( position.xz ) > 0.05 && position.y > 0.22 ) { vec3 wQ = position * 9.0 + wPh * 31.0; transformed += normal * 0.055 * ( sin( wQ.x + wQ.y * 0.7 ) * sin( wQ.z - wQ.y * 0.9 ) + 0.5 * sin( wQ.y * 1.9 + wQ.x * 1.3 ) ); }\n' +
        'float wK = position.y * position.y * 0.014;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'zhTreeWind';
    const TK = [0, 1, 2, 3, 4, 5].map(k => new IChunks(zhTreeGeo(k), tMat, k && k < 5 ? 640 : 256));
    // OSM's kinds and crowns (tools/zurich/side.py: every tree within 150 m, the near ones' too): a plane's shape for genus Platanus, a maple's
    // for Acer, a horse chestnut's for Aesculus, a conifer's for leaf_type=needleleaved, else a broadleaved crown; diameter_crown (64 trees) sets the crown's width and, by it, the height
    const OSMT = new Map(), okey = (x, z) => Math.round(x) + ',' + Math.round(z);
    for (const t of (ZD.side && ZD.side.trees) || []) OSMT.set(okey(t[0], t[1]), t);
    const osmT = (x, z) => { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = OSMT.get(okey(x + a, z + b)); if (t) return t; } return null; };
    const CROWN = [0.84, 0.98, 0.6, 0.78, 0.9], FARC = [[1, 1, 1], [1.07, 1.05, 1.05], null, [0.86, 0.95, 0.84], [0.72, 0.83, 0.74]];   // (the unit trees' crown widths; the far tree's tint by kind)
    const treeSz = (sp, x, z, dc) => { const hq = crH(x, z, 28);
      if (dc > 0 && sp !== 2) { const h = Math.min(26, Math.max(7, dc * 1.2 + 3)); return [h, dc / CROWN[sp], 1]; }
      const h = sp === 2 ? 11 + hq * 7 : 10 + hq * 6; return [h, h * (sp === 2 ? 0.6 : 0.67 / CROWN[sp]), 0]; };   // (untagged: a crown ~0.67 of the height across, as the tagged ones' (median ~10 m across, 15 m high))
    const spOf = (kd) => (kd === 'p' ? 1 : kd === 'c' ? 2 : kd === 'm' ? 3 : kd === 'k' ? 4 : 0);
    let nOsmCrown = 0; const nTrK = [0, 0, 0, 0, 0];
    let nTrees = 0;
    const TG = new Set(), tgK = (x, z) => Math.floor(x / 5) + ',' + Math.floor(z / 5), OT = new Map(), otK = (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6);
    const nearTree = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (TG.has(tgK(x + a * 5, z + b * 5))) return true; return false; };
    const nearOsmT = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = OT.get(otK(x + a * 6, z + b * 6)); if (L) for (const [p, q] of L) if ((x - p) ** 2 + (z - q) ** 2 < 36) return true; } return false; };   // (an OSM tree within 6 m)
    const osmAt = (x, z) => { const k = otK(x, z); (OT.get(k) || OT.set(k, []).get(k)).push([x, z]); };
    const plant = (sp, x, z, hgt, wid, c) => { TG.add(tgK(x, z)); nTrK[sp]++; const y = nrGround(x, z) - 0.1; const fr = sp !== 2 && nrDist(x, z) > 60, f = FARC[sp];
      if (fr) TK[5].add(x, y, z, crH(x, z, 21) * TAU, wid * CROWN[sp] / 0.82, hgt, [c[0] * f[0], c[1] * f[1], c[2] * f[2]]); else TK[sp].add(x, y, z, crH(x, z, 21) * TAU, wid, hgt, c); nrShade(x, z, wid * 0.42, 1); nTrees++; };
    let nStreetT = 0, nLowT = 0;
    // a tree rooted more than 1 m below the road (the embankments, the bridges' ends) holds its crown down at the cars' height: its crown is
    // kept behind the barrier, narrower, or the tree up to 4 m further off; where neither will do, no tree. Answers [x, z, width] or null
    const lowT = (x, z, wid) => { const nn = nrNear(x, z); if (nn.i < 0) return [x, z, wid];
      const i = nn.i, sg = nn.lat >= 0 ? 1 : -1, la = Math.abs(nn.lat), bar = (sg > 0 ? T.br : T.bl)[i], need = bar + wid / 2 - la; if (need <= 0 || T.hy[i] - nrGround(x, z) < 1) return [x, z, wid];
      nLowT++; const w = Math.max(wid * 0.65, wid - 2 * need), mv = bar + w / 2 - la; if (mv <= 0) return [x, z, w]; if (mv > 4) return null;
      const qx = x + T.nx[i] * sg * mv, qz = z + T.nz[i] * sg * mv; return isWater(qx, qz) || !freeAt(qx, qz, 0.6) || inMark(qx, qz) ? null : [qx, qz, w]; };
    const crowdNear = (x, z) => { const cx = Math.floor(x / 0.8), cz = Math.floor(z / 0.8);   // (a spectator within 1.2 m: the crowds stand before the trees are planted)
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const Lc = CR.sp.get((cx + a) + ',' + (cz + b)); if (Lc) for (let q = 0; q < Lc.length; q += 2) if ((x - Lc[q]) ** 2 + (z - Lc[q + 1]) ** 2 < 1.44) return true; }
      return false; };
    const ZT = new Set(); for (const [x, z] of ZD.trees) ZT.add(okey(x, z));
    for (let [x, z, kd0] of ZD.trees) {
      const ot = osmT(x, z), sp = spOf((ot && ot[2]) || kd0), dc = ot ? ot[3] || 0 : 0;
      if (nrDist(x, z) > 70 || isWater(x, z) || inMark(x, z)) continue; const nn = nrNear(x, z);
      if (nn.i >= 0 && nn.dd < 1.0) {   // a street tree on the pavement (the Bahnhofstrasse's limes, 6-6.7 m from the middle, inside the race's barriers at 7.6 m): 1.1 m behind the barrier
        const i = nn.i, sg = nn.lat > 0 ? 1 : -1, bar = sg > 0 ? T.br[i] : T.bl[i]; if (Math.abs(nn.lat) < T.wAt(i) - 1 || bar + 1.1 - Math.abs(nn.lat) > 4 || inDeck(nn)) continue;   // (not off the carriageway, nor more than 4 m)
        const qx = T.px[i] + T.nx[i] * sg * (bar + 1.1), qz = T.pz[i] + T.nz[i] * sg * (bar + 1.1), qn = nrNear(qx, qz);
        if (qn.i >= 0 && qn.dd < 0.9 || !freeAt(qx, qz, 0.6) || CR.avoidL.some(([ax, az]) => (qx - ax) ** 2 + (qz - az) ** 2 < 2.25)) continue; x = qx; z = qz; nStreetT++;
      }
      if (crowdNear(x, z)) continue;
      const [hgt, wid0, o] = treeSz(sp, x, z, dc), lt = lowT(x, z, wid0); if (!lt) continue; let wid; [x, z, wid] = lt; plant(sp, x, z, hgt, wid, [0.95, 1, 0.95]); exclPush(x, z, 3); osmAt(x, z); nOsmCrown += o;
    }
    let nSideT = 0;
    for (const [x, z, kd, dc] of (ZD.side && ZD.side.trees) || []) {   // the side streets' and the squares' trees of OSM on to 150 m (tools/zurich/side.py), at their places
      const d = nrDist(x, z); if (d <= 58 || ZT.has(okey(x, z)) || d > 150 || isWater(x, z) || inMark(x, z) || !freeAt(x, z, 0.5) || onSideSt(x, z)) continue;
      const sp = spOf(kd), [hgt, wid, o] = treeSz(sp, x, z, dc); plant(sp, x, z, hgt, wid, [0.95, 1, 0.95]); exclPush(x, z, 3); osmAt(x, z); nSideT++; nOsmCrown += o;
    }
    // OSM's woods with a leaf_type (ZD.side.woods): the share of conifers among the land cover's trees there (mixed: a third); elsewhere broadleaved
    const WOODS = ((ZD.side && ZD.side.woods) || []).map(([k, fl]) => { const p = flat2(fl), X = p.map(q => q[0]), Z = p.map(q => q[1]); return { p, f: k === 'c' ? 1 : k === 'x' ? 0.34 : 0, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) }; });
    const conif = (x, z) => { for (const w of WOODS) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1 && inPoly(w.p, x, z)) return w.f; return 0; };
    let nLcT = 0; const LCR = 100;   // (the land cover's woods and parks on to 100 m, where OSM maps no tree within 6 m: OSM's trees at their places)
    {
      const Lt = NRC * 32;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 7) for (let xx = xa; xx < xa + Lt; xx += 7) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5, z = zz + (crH(xx, zz, 23) - 0.5) * 5; if (nrDist(x, z) > LCR) continue;
          const cl = nrLC(x, z), p = cl === 1 ? 0.7 : cl === 2 ? 0.22 : 0; if (crH(x, z, 24) > p) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z) || isWater(x, z) || seaD(x, z) > -3 || inMark(x, z) || nearOsmT(x, z)) continue;
          const hq = crH(x, z, 25), cv = 0.86 + crH(x, z, 27) * 0.26, sp = crH(x, z, 26) < conif(x, z) ? 2 : 0, hgt = sp ? 12 + hq * 8 : 10 + hq * 6;
          const lt = lowT(x, z, hgt * (sp ? 0.6 : 0.62 + 0.14 * crH(x, z, 29))); if (!lt) continue; plant(sp, lt[0], lt[1], hgt, lt[2], [cv, cv, cv * 0.96]); nLcT++;
        }
      }
    }
    TK.forEach((t, k) => t.addTo(root, k < 5));   // (the far ones' shadows fall behind the houses: none)

    /* ---- OSM's walls, hedges, fences and railings within 150 m (ZD.street.barr: tools/zurich/street.py; before it, zurich.json's within 40 m): low
       stone walls, hedges, dark fences, railings of posts and rails; OSM's height where it has one ---- */
    let nBarr = 0;
    { const SB = ZD.street && ZD.street.barr, BW = SB ? SB.map(b => [b[0], b[1], b.slice(2)]) : ZD.walls.map(([k, fl]) => [k, 0, fl]), WR = SB ? 150 : 40, RL = [0.3, 0.32, 0.32];
      // the pieces [ax, az, bx, bz] of the line a-b at least 0.8 m behind the race's barriers (tried every ~0.5 m; the whole line where none
      // of it is nearer, nothing where its middle is)
      const behindBar = (a, b) => {
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); if (len < 0.6) return [];
        if (nrDist(a[0] + dx / 2, a[1] + dz / 2) > len / 2 + 30) return [[a[0], a[1], b[0], b[1]]];
        const nm = nrNear(a[0] + dx / 2, a[1] + dz / 2); if (nm.i >= 0 && nm.dd < 0.8) return [];
        const m = Math.ceil(len * 2), R = []; let t0 = -1;
        for (let t = 0; t <= m + 1; t++) { let ok = false; if (t <= m) { const nn = nrNear(a[0] + dx * t / m, a[1] + dz * t / m); ok = nn.i < 0 || nn.dd >= 0.8; }
          if (ok) { if (t0 < 0) t0 = t; } else if (t0 >= 0) { if (t - 1 > t0) R.push([a[0] + dx * t0 / m, a[1] + dz * t0 / m, a[0] + dx * (t - 1) / m, a[1] + dz * (t - 1) / m]); t0 = -1; } }
        return R; };
      for (const [k, h0, fl] of BW) {
        if (k === 4) continue;
        const pts = flat2(fl); let drew = false;
        for (let q = 0; q + 1 < pts.length; q++) {
          for (const [ax, az, bx, bz] of behindBar(pts[q], pts[q + 1])) {
            const len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
            const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nrDist(mx, mz) > WR || inDeck(nn) || isWater(mx, mz) || onSideSt(mx, mz)) continue;
            const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = (k === 5 ? scenN : scen).get(mx, mz); drew = true;
            if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, (h0 || 1.2) + 0.2, 1.0, ang, vary([0.26, 0.36, 0.2], R, 0.08), [0.3, 0.42, 0.22], true);
            else if (k === 3) box(g, mx, y, mz, len + 0.1, h0 || 1.1, 0.08, ang, [0.24, 0.26, 0.26], null, true);
            else if (k === 5) { const h = h0 || 1.0, c = Math.cos(ang), s_ = Math.sin(ang), n = Math.max(1, Math.round(len / 2));   // (a railing: its top rail and posts every ~2 m)
              box(g, mx, y + h - 0.05, mz, len + 0.05, 0.05, 0.05, ang, RL, RL, true);
              for (let p = 0; p < n; p++) { const t = (p + 0.5) / n - 0.5; box(g, mx + c * t * len, y - 0.05, mz + s_ * t * len, 0.05, h, 0.05, ang, RL, RL, true); } }
            else box(g, mx, y - 0.4, mz, len + 0.2, (h0 || 1.0) + 0.4, 0.45, ang, [0.7, 0.67, 0.6], [0.78, 0.76, 0.72], true);
          }
        }
        if (drew) nBarr++;
      }
    }

    /* ---- boats moored along the quays (the lake and the river, within ~70 m of the road): white hulls, a small cabin on some ---- */
    let nBoat = 0;
    for (let z = Math.ceil(P.z0 / 9) * 9; z < P.z1; z += 9) for (let x = Math.ceil(P.x0 / 9) * 9; x < P.x1; x += 9) {
      if (crH(x, z, 41) > 0.16) continue; const bx = x + (crH(x, z, 42) - 0.5) * 6, bz = z + (crH(x, z, 43) - 0.5) * 6;
      const rd = nrDist(bx, bz); if (rd < 22 || rd > 70 || !isWater(bx, bz)) continue; const ed = edgeD(bx, bz); if (ed < 4 || ed > 16) continue;
      const nn = nrNear(bx, bz); if (underBridge(nn) || nn.dd < 6) continue;
      const g = scen.get(bx, bz), L0 = 5 + crH(x, z, 44) * 4, rot = crH(x, z, 45) * TAU, hull = crH(x, z, 46) < 0.8 ? [0.94, 0.94, 0.92] : [0.3, 0.4, 0.55];
      box(g, bx, -0.35, bz, L0, 0.75, L0 * 0.36, rot, hull, [0.72, 0.6, 0.44]);
      if (crH(x, z, 47) < 0.55) box(g, bx - Math.cos(rot) * L0 * 0.08, 0.4, bz - Math.sin(rot) * L0 * 0.08, L0 * 0.36, 0.8, L0 * 0.26, rot, [0.92, 0.92, 0.9], [0.86, 0.86, 0.84]);
      nBoat++;
    }

    /* ---- the lamps at night: one instanced additive mesh, one draw call, none by day (out.nightK) nor on the lowest tier. Kinds: 0 a soft pool on
       the paving under a lamp of OSM (in the ground's plane; the race's own lamps have theirs from Render), 1 the glow round its lantern, 2 a light's
       streak on the water: about the point where flat water mirrors it (lamp h above the water, the eye c: h / (h + c) of the way to the eye), drawn
       out by the ripples; the quays and the houses hide it as they hide the water. Lights by the water: the race's lamps, OSM's, and, weaker, the
       lit windows of the houses within 22 m of the bank (one each 9 m of it) ---- */
    const nightMesh = () => {
      const I = [], put = (x, y, z, kind, size, a, seed, gx, gz, c) => I.push([x, y, z, kind, size, a, seed, gx, gz, c]), hs = (q) => { const v = Math.sin(q * 91.37 + 17.1) * 43758.5453; return v - Math.floor(v); };
      const byWater = (x, z, d) => isWater(x, z) || edgeD(x, z) < d;
      for (const [x, y, z, g] of NL) {
        put(x, y, z, 1, 2.6, 0.5, 0, 0, 0, 0); if (byWater(x, z, 30)) put(x, y, z, 2, 1, 0.8, hs(x + z), 0, 0, 0);
        if (g == null || isWater(x, z)) continue;
        const r = Math.min(6.5, Math.max(0, edgeD(x, z) - 0.4)); if (r < 2) continue;
        const gx = (nrGround(x + 2, z) - nrGround(x - 2, z)) / 4, gz = (nrGround(x, z + 2) - nrGround(x, z - 2)) / 4; if (Math.hypot(gx, gz) > 0.35) continue;
        put(x, g + 0.1, z, 0, r * 2, 0.42, 0, gx, gz, 0); }
      for (let k = 0, n = Math.floor(L / 30); k < n; k++) { const i = T.idx(k * 30 + 10), d = lampPole(k, i)[1], x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d;   // (as Render's floodlights place them)
        if (byWater(x, z, 30)) put(x, T.hy[i] + 8.7, z, 2, 1.2, 1, hs(k), 0, 0, 0); }
      let run = 0, nWin = 0;
      for (const [ax, az, bx, bz] of ED) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 0.01) continue; run += l; if (run < 9) continue; run = 0; if (nrDist(ax, az) > 200) continue;
        for (const s of [1, -1]) { let o = 1; while (o <= 22 && !inBld(ax - dz / l * s * o, az + dx / l * s * o)) o += 1.5; if (o > 22) continue;
          const x = ax - dz / l * s * o, z = az + dx / l * s * o, h = hs(x * 1.3 + z); if (h < 0.25) break;
          put(x, nrGround(x, z) + 2 + h * 9, z, 2, 0.9, 0.3 + 0.25 * hs(z), h, 0, 0, hs(x) < 0.12 ? 1 : 0); nWin++; break; } }
      if (!I.length) return;
      const g = new THREE.InstancedBufferGeometry(), at = (name, n, f) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array([].concat(...I.map(f))), n));
      g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      at('iPos', 3, q => q.slice(0, 3)); at('iA', 4, q => q.slice(3, 7)); at('iB', 3, q => q.slice(7, 10)); g.instanceCount = I.length;
      const mat = new THREE.ShaderMaterial({
        uniforms: { uK: uCity, uT: { get value() { return tex.water.offset.x; } } },
        vertexShader: ['attribute vec3 iPos; attribute vec4 iA; attribute vec3 iB; varying vec2 vQ; varying vec4 vI; varying vec2 vM;',
          'void main(){',
          '  vec3 w = iPos; vec2 d = cameraPosition.xz - iPos.xz; float D = max(length(d), 0.01); d /= D; float a = iA.z; vM = vec2(0.0);',
          '  if (iA.x < 0.5) { vec2 o = position.xy * iA.y; w += vec3(o.x, dot(o, iB.xy), -o.y); }',
          '  else if (iA.x < 1.5) { vec4 v = viewMatrix * vec4(w, 1.0); v.xy += position.xy * iA.y; v.z += 0.4; w = (inverse(viewMatrix) * v).xyz; }',
          '  else { float h = iPos.y - ' + LAKE.toFixed(3) + ', c = max(cameraPosition.y - ' + LAKE.toFixed(3) + ', 0.5), f = h / (h + c), t0 = D * f * 0.62, t1 = D * min(f * 1.75, 0.5 + f * 0.5);',
          '    float t = mix(t0, t1, position.y + 0.5), W = iA.y * (0.55 + 0.014 * (D - t));',
          '    w = vec3(iPos.x + d.x * t - d.y * position.x * W, ' + (LAKE + 0.05).toFixed(3) + ', iPos.z + d.y * t + d.x * position.x * W); vM = vec2(t, W); }',
          '  vec4 mv = viewMatrix * vec4(w, 1.0); gl_Position = projectionMatrix * mv;',
          '  vQ = position.xy; vI = vec4(iA.x, a * (1.0 - smoothstep(160.0, 420.0, -mv.z)), iA.w, iB.z);',
          '}'].join('\n'),
        fragmentShader: ['uniform float uK; uniform float uT; varying vec2 vQ; varying vec4 vI; varying vec2 vM;',
          'void main(){',
          '  float a, r = length(vQ) * 2.0;',
          '  if (vI.x < 0.5) a = pow(max(1.0 - r, 0.0), 1.5) * 0.9;',
          '  else if (vI.x < 1.5) { a = max(1.0 - r, 0.0); a = a * a * a + smoothstep(0.24, 0.1, r) * 0.6; }',
          '  else { float y = vQ.y + 0.5, p = 6.2831853 * uT;',
          '    a = exp(-vQ.x * vQ.x * 15.0) * smoothstep(0.0, 0.3, y) * pow(1.0 - y, 0.8);',
          '    float wv = sin(vM.x * 2.3 + vQ.x * 2.4 + vI.z * 40.0 + p * 37.0) * 0.6 + sin(vM.x * 1.07 - vQ.x * 3.1 + vI.z * 23.0 + p * 23.0) * 0.5;',
          '    a *= 0.42 + 0.58 * smoothstep(-0.25, 0.6, wv); }',   // (the ripples break it into bars)
          '  gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.42), vec3(0.62, 0.76, 1.0), vI.w), a * vI.y * uK);',
          '}'].join('\n'),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide });
      nightM = new THREE.Mesh(g, mat); nightM.name = 'zhNight'; nightM.frustumCulled = false; nightM.matrixAutoUpdate = false; nightM.renderOrder = 2; nightM.visible = uCity.value > 0.02; root.add(nightM);
      out.nightN = [NL.length, I.length, nWin]; };

    /* ---- the lake and the river to the horizon ---- */
    {
      const WO = { len: 2.2, amp: 0.7, refl: 0.5, shal: 0.5, lap: 0.5, surf: 0.4 }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x4f8a9e }, WO))); sea.position.set(0, LAKE, 6000); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); sea.renderOrder = 0.21; root.add(sea);
      out.dyn.water = tex.water; out.sea = sea;
      // the band along the quay walls where the lake comes within 250 m of the road (the water lapping at the stone: little foam)
      const WB = Object.assign({}, WO, { surf: 0.15, lap: 0.35 });
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {
        let near = false; for (const e of ED) if (e[0] >= x - 40 && e[0] < x + 552 && e[1] >= z - 40 && e[1] < z + 552 && nrDist(e[0], e[1]) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, LAKE + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, LAKE), 18, { F: 4 });
        if (!band || !band.attributes.shore.array.some(v => v <= -1.99) || !band.attributes.shore.array.some(v => v >= 9.99)) continue;
        // (the picture at the open water's own scale and place: no line of another picture where the band ends)
        const bp = band.attributes.position, bu = band.attributes.uv; for (let k = 0; k < bu.count; k++) bu.setXY(k, bp.getX(k) / 40000 + 0.5, 0.5 - (bp.getZ(k) - 6000) / 40000);
        addShore(root, band, sea.material, WB).renderOrder = 0.22;
      }
      if (LOD.tier > 0) nightMesh();
    }

    /* ---- the far land beyond the corridor (200 m cells, ±12 km): the town on the hills round the lake ---- */
    {
      const F = ZD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 300, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15, town = h < 80 ? 0.6 : 0.2;
        return [lerp(lerp(0.44, 0.3, t), 0.66, town) * k, lerp(lerp(0.5, 0.42, t), 0.62, town) * k, lerp(lerp(0.34, 0.27, t), 0.56, town) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      // (beyond ~3.6 km 400 m cells: a quarter of the vertices; on the seam the fine cells' middle points lie on the coarse cells' edges, so no gap)
      const c0 = [2 * Math.round((-F.x0 / F.cell - 18) / 2), 2 * Math.round((-F.z0 / F.cell - 18) / 2)], c1 = [c0[0] + 36, c0[1] + 36];
      const E0 = c0.map(v => (v - 8) & ~3), E1 = c1.map(v => (v + 11) & ~3);   // (and beyond ~5.2 km 800 m cells, the seam closed the same way)
      const q0 = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell, hv = H(a, b); return [xx, hv <= F.lo + 0.01 ? LAKE - 3 : hv - (inner(xx, zz) ? 14 : 0.3), zz]; };
      const q = (a, b) => { const v = q0(a, b), inA = a >= c0[0] && a <= c1[0], inB = b >= c0[1] && b <= c1[1];
        if ((a === c0[0] || a === c1[0]) && inB && b & 1) v[1] = (q0(a, b - 1)[1] + q0(a, b + 1)[1]) / 2;
        else if ((b === c0[1] || b === c1[1]) && inA && a & 1) v[1] = (q0(a - 1, b)[1] + q0(a + 1, b)[1]) / 2;
        else if ((a === E0[0] || a === E1[0]) && b >= E0[1] && b <= E1[1] && b & 3) v[1] = (q0(a, b - 2)[1] + q0(a, b + 2)[1]) / 2;
        else if ((b === E0[1] || b === E1[1]) && a >= E0[0] && a <= E1[0] && a & 3) v[1] = (q0(a - 2, b)[1] + q0(a + 2, b)[1]) / 2;
        return v; };
      const cell = (i, j, w) => {
        const x = F.x0 + (i + (w + 1) / 2) * F.cell, z = F.z0 + (j + (w + 1) / 2) * F.cell; if (inner(x, z)) return;
        const A = q(i, j), B2 = q(i + w, j), C = q(i + w, j + w), Dd = q(i, j + w); if (Math.max(A[1], B2[1], C[1], Dd[1]) < LAKE - 0.5) return;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      };
      for (let j = 0; j + 1 < n; j += 2) for (let i = 0; i + 1 < n; i += 2) {
        if (i < E0[0] || i >= E1[0] || j < E0[1] || j >= E1[1]) { if (!(i & 3) && !(j & 3)) cell(i, j, 4); } else if (i >= c0[0] && i < c1[0] && j >= c0[1] && j < c1[1]) { cell(i, j, 1); cell(i + 1, j, 1); cell(i, j + 1, 1); cell(i + 1, j + 1, 1); } else cell(i, j, 2);
      }
      const fm = addM(gf, matV); if (fm) { fm.castShadow = false; fm.name = 'zhFar'; }   // (not in the lap's order: beyond the fog)
    }

    /* ---- the terrain tiles and the verges ---- */
    let nTiles = 0; const nVs = [0, 0, 0, 0, 0];
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      // (the grid's 8 m slope from the land to the lake's bed must not come out in front of a quay's wall: the triangles that cross a wall are
      // cut at it, the land's side kept; and a triangle wholly under the opaque water is left out)
      const QH = new Map(); quayE.forEach((e) => { for (let i = Math.floor((Math.min(e[0], e[4]) - 1) / 8); i <= Math.floor((Math.max(e[0], e[4]) + 1) / 8); i++) for (let j = Math.floor((Math.min(e[1], e[5]) - 1) / 8); j <= Math.floor((Math.max(e[1], e[5]) + 1) / 8); j++) {
        const k = i + ',' + j, L = QH.get(k); if (L) L.push(e); else QH.set(k, [e]); } });
      const crossT = (e, P) => { let s0 = 0, s1 = 1; const w = P.reduce((v, p, k) => v + p[0] * P[(k + 1) % 3][2] - P[(k + 1) % 3][0] * p[2], 0) > 0 ? 1 : -1;   // (does the wall's line run through the triangle)
        for (let k = 0; k < 3; k++) { const a = P[k], b = P[(k + 1) % 3], f = (x, z) => ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) * w, f0 = f(e[0], e[1]), f1 = f(e[4], e[5]);
          if (f0 < 0 && f1 < 0) return false; if (f0 < 0) s0 = Math.max(s0, f0 / (f0 - f1)); else if (f1 < 0) s1 = Math.min(s1, f0 / (f0 - f1)); }
        return s1 - s0 > 1e-3; };
      const tileG = (i, j, st) => { const g = nrTileGeo(i, j, st), at = g.attributes, A = at.position.array, I = g.index.array, K = [], NV = [], n0 = A.length / 3; let cut = false;
        for (let k = 0; k < I.length; k += 3) { const ya = A[I[k] * 3 + 1], yb = A[I[k + 1] * 3 + 1], yc = A[I[k + 2] * 3 + 1]; if (Math.max(ya, yb, yc) <= LAKE - 0.4) { cut = true; continue; }
          let ES = null;
          if (st === 1 && Math.min(ya, yb, yc) < LAKE - 0.2) { const P = [0, 1, 2].map(q => [A[I[k + q] * 3], 0, A[I[k + q] * 3 + 2]]), x0 = Math.floor(Math.min(P[0][0], P[1][0], P[2][0]) / 8), x1 = Math.floor(Math.max(P[0][0], P[1][0], P[2][0]) / 8), z0 = Math.floor(Math.min(P[0][2], P[1][2], P[2][2]) / 8), z1 = Math.floor(Math.max(P[0][2], P[1][2], P[2][2]) / 8);
            for (let u = x0; u <= x1; u++) for (let v = z0; v <= z1; v++) for (const e of QH.get(u + ',' + v) || []) if (!(ES && ES.includes(e)) && crossT(e, P)) (ES = ES || []).push(e); }
          if (!ES) { if (st === 1 && Math.min(ya, yb, yc) < LAKE - 0.2 && [0, 1, 2].every(q => { const x = A[I[k + q] * 3], z = A[I[k + q] * 3 + 2]; return isWater(x, z) || edgeD(x, z) < 1.2; })) { cut = true; continue; }   // (all over the water, a corner of it just off the wall)
            K.push(I[k], I[k + 1], I[k + 2]); continue; }
          cut = true; const V = (q) => { const m = I[k + q]; return [A[m * 3], A[m * 3 + 1], A[m * 3 + 2], ...at.normal.array.subarray(m * 3, m * 3 + 3), ...at.color.array.subarray(m * 3, m * 3 + 3), at.uv.array[m * 2], at.uv.array[m * 2 + 1]]; };
          let Q = [V(0), V(1), V(2)];
          for (const e of ES) { const f = (p) => (p[0] - e[0]) * e[2] + (p[2] - e[1]) * e[3] + 0.3, R = [];
            for (let q = 0; q < Q.length; q++) { const a = Q[q], b = Q[(q + 1) % Q.length], fa = f(a), fb = f(b); if (fa >= 0) R.push(a); if ((fa >= 0) !== (fb >= 0)) { const u = fa / (fa - fb); R.push(a.map((c, w) => c + (b[w] - c) * u)); } }
            Q = R; if (Q.length < 3) break; }
          if (Q.length < 3) continue; const b0 = n0 + NV.length; NV.push(...Q); for (let q = 1; q + 1 < Q.length; q++) K.push(b0, b0 + q, b0 + q + 1); }
        if (!K.length) return null; if (!cut) return g;
        if (NV.length) for (const [nm, o, w] of [['position', 0, 3], ['normal', 3, 3], ['color', 6, 3], ['uv', 9, 2]]) { const old = at[nm].array, a = new Float32Array(old.length + NV.length * w); a.set(old); NV.forEach((v, q) => { for (let c = 0; c < w; c++) a[old.length + q * w + c] = v[o + c]; }); g.setAttribute(nm, new THREE.BufferAttribute(a, w)); }
        g.setIndex(new THREE.BufferAttribute(new Uint16Array(K), 1)); return g; };
      for (let k = 0; k < tiles.length; k += 3) { const tg = tileG(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4); if (!tg) continue; const m = new THREE.Mesh(tg, gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      // the pavements beside the race in OSM's surface (footway=sidewalk ways along the route, 0.5-9 m beyond the asphalt's edge, voted per
      // sample and side over +-15 m): asphalt in the race's asphalt (Zurich's pavements, OSM: almost all), setts (the hill's lanes, OSM:
      // s ~2000-2750 m), slabs, concrete in the ground's paving; where OSM maps none within 40 m, asphalt
      const VSC = [[0.8, 0.8, 0.81], ...GCOL.slice(1)], VSU = [1 / 8, 1 / 14, 1 / 14, 1 / 14, 1 / 14];
      const vsf = [new Uint8Array(N), new Uint8Array(N)];
      {
        const vote = [new Float32Array(N * 5), new Float32Array(N * 5)];
        for (const [kd, , sf, pf] of (ZD.side && ZD.side.foot) || []) { if (kd === 2) continue;
          const pts = flat2(pf);
          for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.3) continue;
            const tx = (bx - ax) / len, tz = (bz - az) / len;
            for (let t = 0.5; t < len; t += 1) { const nn = nrNear(ax + tx * t, az + tz * t), i = nn.i; if (i < 0) continue;
              const e = Math.abs(nn.lat) - T.wAt(i); if (e < 0.5 || e > 9 || Math.abs(tx * T.tx[i] + tz * T.tz[i]) < 0.8) continue;
              vote[nn.lat > 0 ? 1 : 0][i * 5 + sf] += Math.min(1, len - t + 0.5); } }
        }
        const W = Math.max(1, Math.round(15 / ds)), WF = Math.round(40 / ds);
        for (const si of [0, 1]) { const V = vote[si], has = new Int32Array(N).fill(-1);
          for (let i = 0; i < N; i++) { const a = [0, 0, 0, 0, 0];
            for (let q = -W; q <= W; q++) { const j = ((i + q) % N + N) % N; for (let f = 0; f < 5; f++) a[f] += V[j * 5 + f]; }
            let b = -1, bv = 0.5; for (let f = 0; f < 5; f++) if (a[f] > bv) { bv = a[f]; b = f; } has[i] = b; }
          for (let i = 0; i < N; i++) { let f = has[i];   // (no OSM pavement here: the nearest voted one within 40 m, else asphalt)
            for (let q = 1; f < 0 && q <= WF; q++) { const a = has[(i + q) % N], b = has[(i - q + N) % N]; f = a >= 0 ? a : b; }
            vsf[si][i] = f < 0 ? 0 : f; nVs[f < 0 ? 0 : f]++; } }
      }
      for (let c0 = 0; c0 < N; c0 += RC) {
        const gv = new RB(true), ga = roadG[c0 / RC], pv = [null, null];   // (the asphalt's pavements: aMat, in the road's own piece; the others: the ground's paving, gMat)
        for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
          const i = ii % N, ip = (ii - 1 + N) % N;
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), ordered = side > 0 ? pts : pts.slice().reverse();
            const put = (f) => { const g = f === 0 ? ga : gv, c = VSC[f], u = VSU[f], cols = vr.map((_, k) => k === 0 ? [c[0] * 0.88, c[1] * 0.88, c[2] * 0.88] : c);
              return [g, g.row(ordered, side > 0 ? cols : cols.reverse(), ordered.map(p => [p[0] * u, -p[2] * u])), f]; };
            const f = vsf[si][i], P = pv[si];
            if (P && P[2] !== f) { const r = put(P[2]); P[0].link(P[1], r[1], 0, 4); pv[si] = null; }   // (the old surface up to this sample, the new one on)
            const r = put(f); if (pv[si] && ii > c0 && vsf[si][ip] === f) r[0].link(pv[si][1], r[1], 0, 4); pv[si] = r;
          }
        }
        addM(gv, gMat); addM(ga, aMat);
      }
      const gp = sideGp;
      for (const q4 of quayStrips) gp.get(q4[0][0], q4[0][2]).quadUp(q4[0], q4[1], q4[2], q4[3], q4.map(p => API.nrGCol(p[0], p[2]).slice()), q4.map(p => [p[0] / 14, -p[2] / 14]));
      joinQ(gp); gp.addTo(root, gMat, false, true);
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    // (the furniture that casts no shadow joins the side streets' markings and kerbs, the same material and cells: one draw call a cell, not two)
    for (const [k, g] of scenN.map) { const h = sideGk.map.get(k); if (!h) { sideGk.map.set(k, g); continue; } for (const a of ['P', 'N', 'C']) { const A = g[a], B = h[a]; for (let v = 0; v < A.length; v++) B.push(A[v]); } }
    sideGk.addTo(sceneryGroup, lMat, false, true);
    crowdFinish(CR, root, out);
    out.stats = { relief: { roofs: nKit, onRoofs: nTop, walls: nRel, bay: nBay, balconies: nBalc, awnings: nAwn, rounded: nRound }, bridgeS: BR.map(([a, b]) => [Math.round(a), Math.round(b)]), deckMerged: merged.size, deckW: Math.round(nDeckW), tiles: nTiles, pavement: nVs, trees: nTrees, treeKinds: nTrK, osmCrowns: nOsmCrown, lcTrees: nLcT, streetTrees: nStreetT, lowTrees: nLowT, buildings: nBld, realRoofs: nRf, joined: nJoin, movedBack: nRfB, dormerCheeks: nCheek, dormerFronts: nFrontD, canopies: nCan, nbHeights: nNbH, roofs: nRoof.slice(1), roofsCut: nPolyR, roofsFit: nFitR, flatOutline: nFlatP, landmarks: nMark, markParts: nPart, gableWindows: nEnd, atticWindows: nAttW, farHouses: nFar, benches: nBench, fountains: nFount, hungLamps: nHang, wallLamps: nWallL, signals: nSig, bollards: nBoll, bikeStands: nBike, platforms: nPlat, bins: nBin, postBoxes: nPost, signs: nSign, hydrants: nHyd, barriers: nBarr, quays: nQuay, streets: nStreet, tramRails: nTramS, sideCross: nCrossS, portals: nPortal, footways: nFoot, pedAreas: nPed, sideWires: nWireS, sideLines: nLineS, sideKerbs: nKerbS, sideLamps: SDL.length, sideTrees: nSideT, boats: nBoat, poles: nPole, fans: nFans, facades: { styles: nSty, osmColour: nCol, osmLevels: nLv, osmRoofColour: nRc, osmRoofLevels: nRl, osmRoofMaterial: nRm, roofCover: nTk, dormers: nDorm, arcadeWalls: nArc } };   // (read by the tests)
    out.stats.lapMeshes = lapOrder(root, ORD);
    if (World.perfMesta) World.perfMesta.BY.zurich = (w, t, o, sc) => World.perfMesta.mark(w, t, o, sc, 300);   // (only the stretch in view)
    return out;
  }

  World.ext.zurich = (scene, tex, opts) => buildZurich(scene, tex, opts);
})();
