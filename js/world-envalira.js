/* =========================================================================
   WORLD — Envalira, Andora (theme 'envalira'): the ice circuit at 2,370 m under the Port d'Envalira (2,408 m), above Pas de la Casa, its own parts on
   the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.envalira) goes on API.rbLook;
   World.ext.envalira builds it with World.ext.rbring. The track: docs/proge/envalira.md (data: tools/envalira/).
   Its own parts: snow all round it in every season (out.forceSeason: the render paints the world in winter), the banks of ploughed snow
   along both edges of the ice instead of walls (LK.allWall, LK.wallLook), the road's ice pale blue-white, the few buildings by it (def.sk.bld:
   OpenStreetMap) under snow; no trees (above the tree line), hardly anyone watching; the Andorran flag on the podium. Round it, as OSM has
   them (def.sk: road, mark, park, pist, pow, can, fuel, side, bldP; tools/envalira/osm-okolica.json): the CG-2 pass road with its lines
   (two lanes up, one down, a cycle lane each side: OSM lanes and cycleway tags; the lines lie on the road's own triangles), the service
   roads and paths as one unbroken band of packed snow, the car parks, the pistes' marker poles, the 110 kV line and the lighter ones on
   lattice towers, the two fuel canopies and the fuel station by the pass (roof, kiosk, island, pumps; plain, no firm's colours), the
   L-shaped building by its OSM outline, plain windows by floors and a door on every building (their look is assumed: OSM has none), the
   ring's side loops under snow; and as on a race day: floodlights on the outside, race control on the building by the start, pit doors
   in the next one, one small wooden stand (8 people), three marshal posts with yellow flags, a snowcat. Only place names on its boards
   (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { box, cyl, lerp, nrGround, rng, sstep } = API;
  // the text boards: place names only (the pass, the village below it, the country), the start line's
  const EV_BAN = [['ENVALIRA', '#1d3f8e', '#fff', '#f2c21a'], ['PORT D\'ENVALIRA', '#1d3f8e', '#fff', '#d0103a'], ['START', '#16181c', '#fff', '#d0103a'], ['ANDORRA', '#d0103a', '#fff', '#f2c21a'],
    ['PAS DE LA CASA', '#1d3f8e', '#fff', '#f2c21a'], ['GRAU ROIG', '#1d3f8e', '#fff', '#d0103a'], ['CANILLO', '#245a8a', '#fff', '#fff'], ['PIRINEUS', '#245a8a', '#fff', '#f2c21a']];
  const EV_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const EV_SHIRTS = [[0.86, 0.14, 0.18], [0.95, 0.95, 0.93], [0.2, 0.36, 0.72], [0.95, 0.78, 0.12], [0.3, 0.6, 0.86], [0.92, 0.45, 0.12], [0.62, 0.64, 0.68], [0.8, 0.2, 0.5]];   // (ski jackets: bright)
  const AD = { grid: [[0, 8 / 25, 17 / 25, 1], [0, 1], [[[0.07, 0.24, 0.62], [0.98, 0.82, 0.08], [0.82, 0.06, 0.2]]]] };   // the Andorran flag: blue, yellow (a little wider), red, the blue at the pole
  // the banks of ploughed snow along the ice (LK.wallLook): white with a blue shade at the foot, a little higher in the corners' outsides
  const SNOW = [[0.84, 0.842, 0.85], [0.92, 0.92, 0.92], [0.95, 0.948, 0.944], [0.97, 0.967, 0.961], [0.955, 0.952, 0.946]];
  // the road's ice: grey-white, next to neutral beside the white snow (the tint of the asphalt's material: the render leaves the road's materials
  // alone in every season; a little warm, against the builder's own cool shade)
  const ICE = [2.37, 2.35, 2.31];   // (over the ice's picture, kept as dark as the asphalt's: brighter than 1)
  // value noise on a lattice which repeats after A and B cells (r: its own stream): for the pictures below, so each still meets itself
  const lattice = (r, A, B) => { const L = Float32Array.from({ length: A * B }, () => r()), f = (t) => t * t * (3 - 2 * t);
    return (p, q) => { const i = Math.floor(p), j = Math.floor(q), a = f(p - i), b = f(q - j), i0 = ((i % A) + A) % A * B, i1 = ((i + 1) % A + A) % A * B, j0 = ((j % B) + B) % B, j1 = ((j + 1) % B + B) % B; return lerp(lerp(L[i0 + j0], L[i1 + j0], a), lerp(L[i0 + j1], L[i1 + j1], a), b); }; };
  // the ice's own picture (8 m across the road and 16 m along it, tileable) in the asphalt's place: watered snow frozen to grey-white ice. All of it
  // is drawn out along the road: polished patches, darker and a little cooler, between them rubbed snow dust, over both the fine lines the
  // tyres brush, and loose crumbs of snow (the pattern is assumed; the scratches of the tyres on the racing line lie over it: scratches)
  function iceTex() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(6143), K = new Float32Array(S * S);
    const W = lattice(r, 3, 3), P = lattice(r, 4, 4), D = lattice(r, 13, 9), G = lattice(r, 74, 6), F = lattice(r, 190, 15);
    for (let k = 0; k < 900; k++) { const i = Math.floor(r() * S), j = Math.floor(r() * S), a = 10 + 26 * r(), n = r() < 0.25 ? 2 : 1; for (let q = 0; q < n * n; q++) K[((j + (q >> 1)) % S) * S + (i + (q & 1)) % S] = a; }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, v = j / S, w = W(u * 3, v * 3) - 0.5, t = 0.68 * P(u * 4 + 0.7 * w, v * 4 + 0.5 * w) + 0.32 * D(u * 13 + 1.1 * w, v * 9), dust = sstep(0.44, 0.78, t), clear = sstep(0.56, 0.24, t), o = (j * S + i) * 4;
      const k = 97 + 9 * dust - 8 * clear + (8 * (G(u * 74 + 2.4 * w, v * 6) - 0.5) + 6 * (F(u * 190 + 6 * w, v * 15) - 0.5)) * (1 - 0.6 * dust) + (r() - 0.5) * 6 + K[j * S + i] * (0.25 + 0.5 * dust);
      d[o] = k - 2 * clear; d[o + 1] = k; d[o + 2] = k + 1.5 * clear; d[o + 3] = 255; }
    x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 0.5); t.anisotropy = 8; return t;
  }

  // the white scratches of the winter tyres along the racing line, there from the start (the user's choice V2 = B, 25. 12. 2026,
  // docs/proge/envalira.md; their pattern is assumed): one ribbon SCR.w wide on Track's line over the whole lap (one draw, about 720
  // vertices), its picture the two wheel tracks polished to dark grey ice, here more and there less, over them fine white streaks along the
  // road, denser in the tracks, and short ones aslant where a car slid. Lit as the ice (dark in the shadows and at night), nothing the cars feel
  const SCR = { w: 3.4, tile: 24, edge: 0.45 };   // (m: its width, its picture's length along the lap, what stays free inside the road's edge)
  function scratchTex() {
    const W = 256, H = 1024, A = new Float32Array(W * H), d = new Uint8Array(W * H * 4), r = rng(2512), TAU = Math.PI * 2, TR = lattice(r, 9, 11), TF = lattice(r, 60, 23);
    for (let k = 0; k < 230; k++) {
      const long = k < 100, tr = k % 6 ? (k % 2 ? -0.75 : 0.75) + (r() + r() + r() - 1.5) * 0.7 : (r() - 0.5) * 2.9, x0 = (tr / SCR.w + 0.5) * W, a0 = (long ? 0.2 : 0.14) + 0.62 * r() * r(), wd = 0.5 + 0.7 * r();
      const f1 = r() * TAU, f2 = r() * TAU, m1 = 7 * r(), m2 = 3 * r(), sl = long ? (r() - 0.5) * 16 : (r() - 0.5) * 70, y0 = Math.floor(r() * H), L = Math.floor(H * (long ? 0.18 + 0.6 * r() : 0.03 + 0.14 * r()));
      for (let q = 0; q < L; q++) {
        const y = (y0 + q) % H, x = x0 + sl * (q / L - 0.5) + m1 * Math.sin(TAU * y / H + f1) + m2 * Math.sin(2 * TAU * y / H + f2), a = a0 * Math.min(1, q / 24, (L - q) / 24) * (0.55 + 0.45 * r());
        for (let i = Math.max(0, Math.floor(x - 2)); i <= Math.min(W - 1, Math.ceil(x + 2)); i++) { const o = y * W + i; A[o] += (1 - A[o]) * a * Math.max(0, Math.min(1, wd + 0.5 - Math.abs(i - x))); }
      }
    }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {   // (p: how far the ice is polished here, its grey under the white of the scratches)
      const o = j * W + i, m = (i / W - 0.5) * SCR.w, t = Math.exp(-((Math.abs(m) - 0.75) * (Math.abs(m) - 0.75)) / 0.16), e = Math.min(1, i / 34, (W - 1 - i) / 34), n = TR(i / W * 9, j / H * 11), f = TF(i / W * 60, j / H * 23);
      const p = e * (0.16 + 0.6 * t) * sstep(0.1, 0.66, n) * (0.66 + 0.5 * f), a = A[o] * Math.min(1, i / 12, (W - 1 - i) / 12), q = a + p * (1 - a), w = q > 0 ? a / q : 0;
      d[o * 4] = lerp(104, 250, w); d[o * 4 + 1] = lerp(110, 251, w); d[o * 4 + 2] = lerp(118, 253, w); d[o * 4 + 3] = Math.round(255 * Math.min(1, q)); }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);   // (a DataTexture: a canvas premultiplies the alpha and leaves dark fringes)
    t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }
  // the ribbon's rows [left, right, alpha, along (tiles)] round the lap, the last one on the first: its middle on the racing line, moved in where it would reach the road's edge
  function scratchRows(T) {
    const N = T.N, line = T.gl || T.rl, n = Math.round(T.len / 2), hw = SCR.w / 2, rep = Math.round(T.len / SCR.tile), rows = [], bk = { dy: 0, sl: 0 };
    for (let k = 0; k <= n; k++) {
      const i = Math.round(k / n * N) % N, u = i / N * Math.PI * 2, lim = (T.wAt ? T.wAt(i) : T.w) - SCR.edge - hw, o = Math.max(-lim, Math.min(lim, line[i] + 0.12 * Math.sin(u * 23)));
      const at = (q) => [T.px[i] + T.nx[i] * q, (T.hasElev ? T.hy[i] : 0) + 0.03 + (T.bank ? T.bankAt(i * T.ds, q, bk).dy : 0), T.pz[i] + T.nz[i] * q];
      rows.push([at(o - hw), at(o + hw), 0.79 + 0.12 * Math.sin(u * 7 + 1) + 0.09 * Math.sin(u * 17), k / n * rep]);
    }
    return rows;
  }
  // the two triangles between the rows k - 1 and k (corners: row * 2 left, + 1 right), facing up: the other way round they are not drawn
  function scratchFaces(rows, k) {
    const [l, r] = rows[k - 1], n = rows[k][0], b = k * 2 - 2, up = (r[2] - l[2]) * (n[0] - l[0]) - (r[0] - l[0]) * (n[2] - l[2]) > 0;
    return up ? [b, b + 1, b + 2, b + 1, b + 3, b + 2] : [b, b + 2, b + 1, b + 1, b + 2, b + 3];
  }
  function scratches(T, ownTex) {
    const rows = scratchRows(T), P = [], C = [], U = [], Q = [], I = [];
    rows.forEach(([l, r, a, v], k) => { P.push(...l, ...r); C.push(1, 1, 1, a, 1, 1, 1, a); U.push(0, v, 1, v); Q.push(0, 1, 0, 0, 1, 0);
      if (k) I.push(...scratchFaces(rows, k)); });
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n), col = F(C, 4); col.noSeason = true;   // (noSeason: the render's winter leaves its colours)
    g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(Q, 3)); g.setAttribute('uv', F(U, 2)); g.setAttribute('color', col); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(1.3, 1.3, 1.3), map: ownTex(scratchTex()), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.name = 'icescratches'; m.renderOrder = 1; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;   // (renderOrder 1: the baked tyre marks' place, js/world.js ROAD DECAL ORDER)
  }

  // the snow's own picture on the ground (512 px = 14 m, tileable; LK.ground), in the meadow's place: wind-packed snow of the open pass. Low
  // ridges drawn out along the wind, which blows over the pass from the west-north-west (1.5 m long, 0.3 m across, steeper where the wind meets them;
  // assumed), finer ones between them and a fine grain, lit from the day's sun (the look's sunOff, from the south-east): a relief of a few
  // centimetres, too low for the mesh. White, a little warm, as the satellite sees the snow here (docs/proge/envalira.md); only the sides away from the sun are blue
  function snowTex() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(8207), H = new Float32Array(S * S);
    const lat = (A, B) => lattice(r, A, B);
    const W = lat(3, 3), A1 = lat(5, 20), A2 = lat(11, 47), M = lat(3, 7);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {   // (p along the wind, q across it: whole turns of the tile, so it still meets itself)
      const u = i / S, v = j / S, w = W(u * 3, v * 3) - 0.5, p = 2 * u + v + 0.07 * w, q = 2 * v - u + 0.12 * w, a = A1(p * 5, q * 20), b = A2(p * 11, q * 47), m = sstep(0.38, 0.78, M(p * 3, q * 7));
      H[j * S + i] = (0.22 + 0.78 * m) * (a * a + 0.3 * b) + 0.25 * m; }   // (m: in patches, between them the snow lies smooth)
    let sr = 0, sg = 0, sb = 0; const N = S - 1;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const hx = H[j * S + (i + 2 & N)] - H[j * S + (i - 2 & N)], hz = H[(j + 2 & N) * S + i] - H[(j - 2 & N) * S + i], s = Math.max(-0.062, Math.min(0.034, -0.44 * (0.6 * hx + 0.8 * hz))), g = (r() - 0.5) * 0.026, k = s < 0 ? s : 0, o = (j * S + i) * 4;
      sr += d[o] = Math.min(255, 246 * (1 + s + 0.35 * k + g)); sg += d[o + 1] = Math.min(255, 245 * (1 + s + g)); sb += d[o + 2] = Math.min(255, 243 * (1 + s - 0.45 * k + g)); d[o + 3] = 255; }
    x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.avgCol = [sr / S / S, sg / S / S, sb / S / S]; return t;
  }
  // a picture from its colours (px: three numbers a place, j along the picture's v), tileable
  function picture(W, H, px) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H), d = img.data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = (j * W + i) * 3, o = ((H - 1 - j) * W + i) * 4; d[o] = px[a]; d[o + 1] = px[a + 1]; d[o + 2] = px[a + 2]; d[o + 3] = 255; }
    x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  const noiseOn = (r, W, H) => (A, B) => { const f = lattice(r, A, B); return (i, j) => f(i / W * A, j / H * B); };   // (A by B cells on a picture of W by H)

  // the ploughed snow's picture, 12 m along (v, growing towards the day's sun). Its left half is a bank, 4 m from the toe over the crest to
  // the toe behind: crumbs at the toe, the face cut in layers by the plough, clods thrown over the crest, some of them rolled down its
  // back; the right half is snow packed by wheels, 8 m across its middle. Both are lit as a relief of a few centimetres from the day's sun
  // and the sky, shaded in the hollows; the sides away from the sun a little blue. Each half has the same mean, so that far off it is
  // the plain white of the corners' colours. (The sizes of the clods and the layers: assumed, docs/proge/envalira.md)
  const PLUG = 0.86;   // (the picture's mean; its material's colour is 1 / PLUG)
  function plugTex() {
    const W = 512, H = 1024, M = W / 2, du = 8 / W, dp = 16 / W, dv = 12 / H, r = rng(5521), lat = noiseOn(r, W, H), h = new Float32Array(W * H), B = new Float32Array(W * H);
    const n1 = lat(10, 15), n2 = lat(32, 48), lay = lat(80, 20), p1 = lat(4, 5), p2 = lat(64, 24), wob = lat(4, 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (i < M) { const s = i * du, face = sstep(0.1, 0.45, s) * (1 - sstep(1.0, 1.5, s)); h[j * W + i] = 0.09 * n1(i, j) * (1 - 0.6 * face) + 0.035 * n2(i, j) + 0.03 * face * lay(i, j); } else {
        const o = (i - 1.5 * M) * dp + 0.5 * (wob(i, j) - 0.5); let w = 0; for (const c of [-2.5, -0.8, 0.8, 2.5]) w += Math.exp(-(((o - c) / 0.13) ** 2) / 2);
        h[j * W + i] = 0.02 * p1(i, j) + 0.014 * p2(i, j) - 0.016 * w; } }
    const base = h.slice();
    const clod = (i0, sx, v, a, k) => { const f1 = r() * 6.3, f2 = r() * 6.3, ci = i0 === 0 ? sx / du : M + sx / dp, px = i0 === 0 ? du : dp, cj = v / dv, ni = Math.ceil(a * 1.35 / px), nj = Math.ceil(a * 1.35 / dv);
      for (let q = -nj; q <= nj; q++) for (let p = -ni; p <= ni; p++) { const i = Math.round(ci) + p, j = ((Math.round(cj) + q) % H + H) % H; if (i < i0 || i >= i0 + M) continue;
        const e = p * px, g = q * dv, th = Math.atan2(g, e), d = Math.hypot(e, g) / (a * (1 + 0.22 * Math.sin(2 * th + f1) + 0.13 * Math.sin(3 * th + f2))); if (d >= 1) continue;
        const y = base[j * W + i] + k * a * (1 - d * d * d); if (y > h[j * W + i]) h[j * W + i] = y; } };
    for (let n = 0; n < 520; n++) { const e = r(), q = r(); clod(0, 0.02 + 0.55 * e * e, r() * 12, 0.02 + 0.06 * q * q, 0.75); }
    for (let n = 0; n < 240; n++) { const q = r(); clod(0, 0.35 + 0.8 * r(), r() * 12, 0.02 + 0.07 * q * q, 0.5); }
    for (let n = 0; n < 490; n++) { const q = r(); clod(0, 1.05 + 1.4 * r(), r() * 12, 0.035 + 0.15 * q * q * q, 0.7); }
    for (let n = 0; n < 150; n++) { const q = r(); clod(0, 2.3 + 1.7 * r(), r() * 12, 0.03 + 0.1 * q * q, 0.5); }
    for (let n = 0; n < 100; n++) { const q = r(); clod(M, 8 * r(), r() * 12, 0.025 + 0.05 * q * q, 0.45); }
    // (the mean height round a place, each half by itself: what lies under it is in a hollow)
    const A = new Float32Array(W * H), nu = 9, nv = 12;
    for (let j = 0; j < H; j++) for (const i0 of [0, M]) { let s = 0, n = 0; for (let i = i0; i < i0 + nu; i++) { s += h[j * W + i]; n++; }
      for (let i = i0; i < i0 + M; i++) { if (i + nu < i0 + M) { s += h[j * W + i + nu]; n++; } if (i - nu - 1 >= i0) { s -= h[j * W + i - nu - 1]; n--; } A[j * W + i] = s / n; } }
    for (let i = 0; i < W; i++) { let s = 0; for (let j = -nv; j <= nv; j++) s += A[((j + H) % H) * W + i]; for (let j = 0; j < H; j++) { B[j * W + i] = s / (2 * nv + 1); s += A[((j + nv + 1) % H) * W + i] - A[((j - nv + H) % H) * W + i]; } }
    const px = new Float32Array(W * H * 3);
    for (const i0 of [0, M]) { const sum = [0, 0, 0];
      for (let j = 0; j < H; j++) for (let i = i0; i < i0 + M; i++) { const o = j * W + i, a = Math.max(i0, i - 1), b = Math.min(i0 + M - 1, i + 1), d = i0 ? dp : du, hu = (h[j * W + b] - h[j * W + a]) / ((b - a) * d), hv = (h[((j + 1) % H) * W + i] - h[((j - 1 + H) % H) * W + i]) / (2 * dv);
        const up = i0 ? 0 : Math.max(-1, Math.min(1, (1.5 - i * du) / 0.7)), g = Math.max(-0.2, Math.min(0.06, -0.3 * hv - 0.2 * up * hu)), w = Math.max(-0.16, Math.min(0, 3.5 * (h[o] - B[o]))), m = 1 + g + w + (r() - 0.5) * 0.03, k = Math.min(0, g) + w;
        sum[0] += px[o * 3] = m + 0.11 * k; sum[1] += px[o * 3 + 1] = m; sum[2] += px[o * 3 + 2] = m - 0.14 * k; }
      for (let j = 0; j < H; j++) for (let i = i0; i < i0 + M; i++) for (let q = 0; q < 3; q++) px[(j * W + i) * 3 + q] *= PLUG * 255 * H * M / sum[q]; }
    return picture(W, H, px);
  }

  // the pass road's picture, 16 m along: its left half the whole width of the 10.5 m road (three lanes), its right half of the 7 m one.
  // Dry asphalt in winter: pale with dried salt, darker where the wheels run, damp in places; sealed joints at the lanes' borders and a few
  // cracks across it, and at its edges the dirty snow which the plough leaves, in uneven tongues. It is drawn as a share of the corners' own colours
  // (roadShade), which stand on a few strips only. (Where the wheels run and the cracks lie: assumed, docs/proge/envalira.md)
  const LANE = [0.46, 0.455, 0.445], EDGE = [0.8, 0.79, 0.775], ROADK = 1.5;   // (the corners' colours between the lanes and at the edge; the picture's 255 is ROADK times them)
  function roadTex() {
    const W = 1024, H = 512, M = W / 2, r = rng(5522), lat = noiseOn(r, W, H), px = new Float32Array(W * H * 3);
    const a1 = lat(44, 5), a2 = lat(128, 14), a3 = lat(8, 4), a4 = lat(32, 12), a5 = lat(160, 90), a6 = lat(12, 6), wb = lat(8, 3);
    const mix = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
    const DRY = [0.4, 0.395, 0.385], SALT = [0.6, 0.595, 0.585], DAMP = [0.31, 0.308, 0.305], SNOW = [0.83, 0.82, 0.8], SEAM = [0.27, 0.268, 0.265];
    const cracks = Array.from({ length: 7 }, (_, k) => ({ half: k < 4 ? 0 : 1, v: r() * 16, a: -5 + 5 * r(), b: 1 + 4 * r(), f: r() * 6.3 }));
    for (const half of [0, 1]) { const w = half ? 7 : 10.5, hw = w / 2, ns = half ? 3 : 5, cl = hw - 1.3, TR = half ? [0.35, 1.85] : [0.75, 1.88, 3.38], JO = half ? [0] : [1.317], e0 = (k) => 0.85 * sstep(hw - 2.4, hw, Math.abs(-hw + w * k / ns));
      for (let i = 0; i < M; i++) { const o = -hw + w * (i + 0.5) / M, ao = Math.abs(o), f = (o + hw) / w * ns, k = Math.min(ns - 1, Math.floor(f)), vc = mix(LANE, EDGE, lerp(e0(k), e0(k + 1), f - k));
        for (let j = 0; j < H; j++) { const I = i + half * M, v = j / H * 16, ow = Math.abs(o + 0.3 * (wb(I, j) - 0.5)); let T = 0; for (const c of TR) T = Math.max(T, Math.exp(-(((ow - c) / 0.3) ** 2) / 2));
          const salt = Math.max(0, Math.min(1, 0.12 + 0.5 * (1 - T) * (0.35 + 0.65 * a1(I, j)) + 0.25 * (a2(I, j) - 0.5) + 0.25 * sstep(cl - 0.5, cl, ao)));
          let c = mix(DRY, SALT, salt); c = mix(c, DAMP, 0.6 * T * sstep(0.6, 0.78, a3(I, j)));
          let q = 0; for (const s of JO) q = Math.max(q, 1 - sstep(0.012, 0.035, Math.abs(ao - s - 0.03 * (a2(I, j) - 0.5)))); for (const K of cracks) if (K.half === half && o > K.a && o < K.b) q = Math.max(q, 1 - sstep(0.015, 0.05, Math.abs(v - K.v - 0.22 * Math.sin(o * 1.3 + K.f) - 0.09 * Math.sin(o * 5.1 + 2 * K.f))));
          c = mix(c, SEAM, 0.65 * q); const gr = 1 + (r() - 0.5) * 0.07; c = [c[0] * gr, c[1] * gr, c[2] * gr];
          const sn = sstep(0.5, 0.62, 0.55 * a4(I, j) + 0.35 * a5(I, j) + 0.75 * (Math.min(1, (ao - cl + 0.45) / 1.75) - 0.42)), d = 0.94 + 0.1 * a6(I, j) + (r() - 0.5) * 0.04; c = mix(c, [SNOW[0] * d, SNOW[1] * d, SNOW[2] * d], sn);
          for (let z = 0; z < 3; z++) px[(j * W + I) * 3 + z] = Math.min(255, 255 * c[z] / vc[z] / ROADK); } } }
    return picture(W, H, px);
  }
  let GROUND = null;   // (the ground's material of the world being built)

  // the ice's shade across the road (LK.road; the builder's own, k, is the asphalt's with its resurfaced lengths): polished and greyer on the
  // racing line, the snow which the cars sweep off it whiter towards the edges, here wider and there narrower
  const iceShade = (i, o, k) => { const T = API.T, w = T.wAt ? T.wAt(i) : 5, L = T.gl || T.rl, u = i / T.N * Math.PI * 2, l = L ? o - L[i] : 9, s = o > 0 ? 2 : 0;
    return 0.79 - 0.2 * Math.exp(-l * l / 5) + sstep((0.42 + 0.1 * Math.sin(u * 13 + s)) * w, w, Math.abs(o)) * (0.15 + 0.045 * Math.sin(u * 31 + s) + 0.03 * Math.sin(u * 83 + 2 * s)); };

  // a thin square beam from A to B (r: its half-width), its four sides facing away from its axis (as js/world-gudauri-obcestje.js)
  function beam(g, A, B, r, col) {
    const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1, ex = dx / L, ey = dy / L, ez = dz / L;
    let ux = -ez, uy = 0, uz = ex; if (Math.hypot(ux, uz) < 0.1) { ux = 0; uy = ez; uz = -ey; }
    const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
    const vx = ey * uz - ez * uy, vy = ez * ux - ex * uz, vz = ex * uy - ey * ux, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
    const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [(ux * a + vx * b) * r, (uy * a + vy * b) * r, (uz * a + vz * b) * r]);
    for (let k = 0; k < 4; k++) { const p = C[k], q = C[(k + 1) % 4];
      g.quadO([A[0] + p[0], A[1] + p[1], A[2] + p[2]], [B[0] + p[0], B[1] + p[1], B[2] + p[2]], [B[0] + q[0], B[1] + q[1], B[2] + q[2]], [A[0] + q[0], A[1] + q[1], A[2] + q[2]], col, M); }
  }
  const pairs = (a, o = 0) => { const P = []; for (let k = o; k + 1 < a.length; k += 2) P.push([a[k], a[k + 1]]); return P; };
  // a prism over an outline (walls and a flat roof, ear-clipped): a building whose plan is not a box
  function prism(g, poly, y0, y1, col, top) {
    const n = poly.length; let a2 = 0; for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; a2 += p[0] * q[1] - q[0] * p[1]; }
    const sg = a2 > 0 ? 1 : -1;   // (the winding: the inside lies to the left of each edge for sg 1, x east, z south)
    for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const ix = (p[0] + q[0]) / 2 - (q[1] - p[1]) / L * sg, iz = (p[1] + q[1]) / 2 + (q[0] - p[0]) / L * sg;   // (a point 1 m inside the wall)
      g.quadO([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], col, [ix, (y0 + y1) / 2, iz]); }
    const idx = poly.map((_, i) => i), cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const inTri = (p, a, b, c) => cr(a, b, p) * sg >= 0 && cr(b, c, p) * sg >= 0 && cr(c, a, p) * sg >= 0;
    let guard = 4 * n;
    while (idx.length > 3 && guard-- > 0) for (let j = 0; j < idx.length; j++) {
      const ia = idx[(j + idx.length - 1) % idx.length], ib = idx[j], ic = idx[(j + 1) % idx.length], A = poly[ia], B = poly[ib], Cc = poly[ic];
      if (cr(A, B, Cc) * sg <= 0 || idx.some((m) => m !== ia && m !== ib && m !== ic && inTri(poly[m], A, B, Cc))) continue;
      g.triO([A[0], y1, A[1]], [B[0], y1, B[1]], [Cc[0], y1, Cc[1]], top, [B[0], y1 - 1, B[1]]); idx.splice(j, 1); break;
    }
    if (idx.length === 3) { const [A, B, Cc] = idx.map((i) => poly[i]); g.triO([A[0], y1, A[1]], [B[0], y1, B[1]], [Cc[0], y1, Cc[1]], top, [B[0], y1 - 1, B[1]]); }
  }
  // the height of a triangle's plane over (x, z)
  function triY(A, B, Cc, x, z) {
    const d = (B[2] - Cc[2]) * (A[0] - Cc[0]) + (Cc[0] - B[0]) * (A[2] - Cc[2]) || 1e-9;
    const a = ((B[2] - Cc[2]) * (x - Cc[0]) + (Cc[0] - B[0]) * (z - Cc[2])) / d, b = ((Cc[2] - A[2]) * (x - Cc[0]) + (A[0] - Cc[0]) * (z - Cc[2])) / d;
    return a * A[1] + b * B[1] + (1 - a - b) * Cc[1];
  }
  // the colours by the ring (no logos, no firms' colours: the fuel stations plain white and grey). side: the ground's own snow as its picture
  // and its colours give it, packed: the same, trodden and a little dirty. Snow is white: what is blue in its shadows is the sky's light, not its colour
  const C = { road: [0.3, 0.31, 0.33], line: [0.92, 0.92, 0.9], packed: [0.835, 0.832, 0.826], side: [0.9, 0.897, 0.892], foot: [0.875, 0.873, 0.87], bank: [0.97, 0.967, 0.96],
    steel: [0.56, 0.58, 0.61], wire: [0.36, 0.37, 0.4], conc: [0.7, 0.7, 0.68], white: [0.93, 0.93, 0.92], glass: [0.42, 0.56, 0.68],
    door: [0.74, 0.76, 0.8], eave: [0.9, 0.9, 0.905], win: [0.3, 0.38, 0.47], entr: [0.4, 0.33, 0.27], frame: [0.43, 0.33, 0.25], rubble: [0.53, 0.5, 0.46], hut: [0.94, 0.94, 0.92], pane: [0.13, 0.18, 0.26], riser: [0.36, 0.37, 0.39], tread: [0.87, 0.87, 0.87], orange: [0.95, 0.48, 0.1], cat: [0.84, 0.16, 0.14], track: [0.36, 0.37, 0.4], wood: [0.62, 0.52, 0.4],
    pist: [[0.2, 0.62, 0.3], [0.12, 0.36, 0.82], [0.84, 0.12, 0.14], [0.2, 0.2, 0.22]], lamp: [1.0, 0.98, 0.88], yellow: [0.98, 0.84, 0.1] };

  // LK.extra: what stands by the circuit, after OpenStreetMap (def.sk: tools/envalira/build.py), in a race day's order of things:
  // the buildings (OSM outlines as boxes under snow, the L-shaped one by its outline, windows by floors and a door: assumed look), the
  // pass road (CG-2) ploughed between its banks with its lane lines, the service roads and the car parks of
  // packed snow, the ring's other ways under snow (closed by its banks), the pistes' marker poles, the 110 kV line and the lighter lines on
  // their lattice towers, the fuel stations' roofs over their pumps, the ring's floodlights (lit=yes), race control and the pits in its
  // buildings, a small stand with few people, the marshals' posts, a snowcat. All into the scenery's chunks (no draws of their own).
  const TOPS = [];   // (the floodlights' lamps, for the glow at night: js/render.js floodlights, world.floodMasts)
  // the ring's other ways (sk.side, OSM), closed for the race: 10 m of older, rolled snow, a shade bluer than the open snow, which fades into
  // it over 3 m at its edges. A share 0 to 1 by the place, for the ground's own colours (colMod): it keeps the snow's picture and has no edge
  function sideShade(side) {
    const S = []; for (const p of side) for (let k = 0; k + 3 < p.length; k += 2) S.push(p.slice(k, k + 4));
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [ax, az, bx, bz] of S) { x0 = Math.min(x0, ax, bx); z0 = Math.min(z0, az, bz); x1 = Math.max(x1, ax, bx); z1 = Math.max(z1, az, bz); }
    return (x, z) => { if (x < x0 - 6.5 || x > x1 + 6.5 || z < z0 - 6.5 || z > z1 + 6.5) return 0;
      let m = 1e9; for (const [ax, az, bx, bz] of S) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z)); }
      return 1 - API.sstep(3.5, 6.5, m); };
  }

  // how much darker the snow is by the ring than on the untouched slopes (0 to 0.08): driven, trodden, with what the ploughs threw out; as the satellite
  // sees it (docs/proge/envalira.md): 0.77 of the slopes' light up to 25 m from the ring, 0.9 up to 60 m, with what stands there, so less is taken here
  function ringNear(T) {
    const P = []; if (T && T.px) for (let i = 0; i < T.N; i += 4) P.push([T.px[i], T.pz[i]]);
    return (x, z) => { let b = 1e9; for (const p of P) { const d = (x - p[0]) * (x - p[0]) + (z - p[1]) * (z - p[1]); if (d < b) b = d; } b = Math.sqrt(b); return 0.045 * (1 - API.sstep(18, 32, b)) + 0.035 * (1 - API.sstep(45, 75, b)); };
  }

  // the pass road's colour by the place on it (o: m from its middle, hw: half its width): asphalt pale with salt in the lanes, grey-white
  // with the ploughed snow's rest at its edges, in uneven tongues; what lies between its corners is in its picture (roadTex). Plain grey, a little
  // warm, as the satellite sees it in winter (docs/proge/envalira.md): the winter colours of js/render.js, which lay snow over plain grey, are kept off it (noSeason)
  function roadShade(x, z, o, hw) {
    const n = 0.5 + 0.5 * Math.sin(x * 0.23 + 2.1 * Math.sin(z * 0.19)), m = 0.5 + 0.5 * Math.sin(z * 0.71 + 1.7 * Math.sin(x * 0.53)), e = API.sstep(hw - 2.4, hw, Math.abs(o));
    const s = e * (0.7 + 0.3 * n), k = 0.95 + 0.08 * m;
    return LANE.map((v, q) => (v + (EDGE[q] - v) * s) * k);
  }

  // a building's outline moved out by d all round (the snow on its roof hangs over the walls)
  function eaves(poly, d) {
    const n = poly.length; let a2 = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % n]; a2 += p[0] * q[1] - q[0] * p[1]; });
    const sg = a2 > 0 ? 1 : -1, N = poly.map((p, i) => { const q = poly[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * sg, -(q[0] - p[0]) / l * sg]; });
    return poly.map((p, i) => { const a = N[(i + n - 1) % n], b = N[i], k = d / Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]; });
  }

  function evExtra({ scen, exclPush, excluded, CR, root, out: OUT }) {
    // (the ploughed and the packed snow, SB, and the pass road, AB, each in a batch of its own with its picture; not where the builder leaves a garage's place free, scen.off)
    const own = !!(root && OUT && OUT.ownTex && API.Chunks), mine = (B) => ({ get: (x, z) => { const g = scen.get(x, z); return scen.off && g === scen.off ? g : B.get(x, z); } });
    const SB = own ? new API.Chunks(256, true) : null, AB = own ? new API.Chunks(256, true) : null, SN = own ? mine(SB) : scen, AS = own ? mine(AB) : scen;
    const snV = (dx, dz) => (dx * 0.6 + dz * 0.8 >= 0 ? 1 : -1) * Math.hypot(dx, dz) / 12;   // (the way along the snow's picture: v grows towards the day's sun)
    const T = API.T, sk = T.def.sk || {}, R = rng(7231), st = { buildings: 0, road: 0, park: 0, side: 0, piste: 0, tower: 0, wire: 0, canopy: 0, flood: 0, stand: 0, people: 0, post: 0, cat: 0 };
    const dm = T.def.dem || { x0: -1e4, z0: -1e4, nx: 1e3, nz: 1e3, cell: 20 }, inDem = (x, z) => x > dm.x0 + 8 && z > dm.z0 + 8 && x < dm.x0 + dm.nx * dm.cell - 8 && z < dm.z0 + dm.nz * dm.cell - 8;
    const N = T.N, ringD = (x, z) => { let b = 1e9; for (let i = 0; i < N; i += 2) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
    let mx = 0, mz = 0; for (let i = 0; i < N; i++) { mx += T.px[i] / N; mz += T.pz[i] / N; }
    const gy = (x, z) => nrGround(x, z), keep = (x, z, r) => { exclPush(x, z, r); CR.avoid(x, z, r); };
    const foot = (x, z, L, W, rot) => { const c = Math.cos(rot), s = Math.sin(rot); let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) y = Math.min(y, gy(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2)); return y; };
    const up = (A, B, Cc, D, col) => scen.get((A[0] + Cc[0]) / 2, (A[2] + Cc[2]) / 2).quadUp(A, B, Cc, D, [col, col, col, col]);
    // seen(g): the chunk g without the faces that look away from every place the camera can stand at (within 47 m of
    // the ring's middle: the race's cameras and the photo mode, 40 m from the car) or stand 440 m and more from it (the fog closes at 400 m).
    // Only the slow flight before the start goes further out (to 98 m from the track): there a far bank's back may be missing. For the banks, the lattice towers with their cables and the pistes' poles
    const EYE = []; for (let i = 0; i < N; i += 6) EYE.push([T.px[i], T.hy[i] + 3, T.pz[i]]);
    const away = (a, b, c, d, ins) => { const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return false;
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4, mz = (a[2] + b[2] + c[2] + d[2]) / 4, q = ((mx - ins[0]) * nx + (my - ins[1]) * ny + (mz - ins[2]) * nz < 0 ? -1 : 1) / l; nx *= q; ny *= q; nz *= q;
      return !EYE.some((e) => (e[0] - mx) * nx + (e[1] - my) * ny + (e[2] - mz) * nz > -47 && Math.hypot(e[0] - mx, e[2] - mz) < 440); };
    const seen = (g) => ({ quadO: (a, b, c, d, col, ins, ...r) => { if (!away(a, b, c, d, ins)) g.quadO(a, b, c, d, col, ins, ...r); }, triO: (a, b, c, col, ins, ...r) => { if (!away(a, b, c, a, ins)) g.triO(a, b, c, col, ins, ...r); },
      quadON: (a, b, c, d, na, nb, nc, nd, ins, ...r) => { if (!away(a, b, c, d, ins)) g.quadON(a, b, c, d, na, nb, nc, nd, ins, ...r); } });
    const free = (x, z) => ringD(x, z) > 8.6;   // (beyond the ring's banks of snow)

    // the buildings: boxes on their lowest corner, roofs under snow; one by its OSM outline (sk.bldP: a prism, its plan an L); a fuel
    // station (sk.fuel) as a roof on two columns over its covered driveways (4.2 m clear, an island with two pumps between them) and a kiosk
    // beside it, plain: no signs, no firm's colours. One wall colour a building, drawn as before.
    const b6 = sk.bld || [], WALL = [[0.88, 0.86, 0.82], [0.62, 0.58, 0.52], [0.72, 0.66, 0.58], [0.8, 0.8, 0.8]], ROOF = [0.955, 0.952, 0.947], BL = [];
    const OL = new Map((sk.bldP || []).map((o) => [o[0], pairs(o, 1)])), FU = new Map((sk.fuel || []).map((f) => [f[0], f]));
    // (roofed: a building's height, or as much more as the hill behind it needs: its roof 0.6 m over the highest snow within its outline)
    const roofed = (poly, y, h) => { let t = -1e9, x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; poly.forEach(([ax, az], i) => { const [bx, bz] = poly[(i + 1) % poly.length], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5) || 1; x0 = Math.min(x0, ax); z0 = Math.min(z0, az); x1 = Math.max(x1, ax); z1 = Math.max(z1, az); for (let k = 0; k < n; k++) t = Math.max(t, gy(lerp(ax, bx, k / n), lerp(az, bz, k / n))); });
      for (let x = x0; x < x1; x += 1.5) for (let z = z0; z < z1; z += 1.5) if (API.inPoly(poly, x, z)) t = Math.max(t, gy(x, z)); return Math.max(h, t + 0.6 - y); };
    const rect = (x, z, L, W, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2]); };
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h0] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, wc = WALL[Math.floor(R() * WALL.length)], ol = OL.get(k / 6), fu = FU.get(k / 6), d = ringD(x, z);
      if (fu) { const [, rx, rz, rL, rW, kx, kz, kL, kW, fd] = fu, fr = fd * Math.PI / 180, c = Math.cos(fr), s = Math.sin(fr), g = scen.get(rx, rz), y = Math.min(foot(rx, rz, rL, rW, fr), foot(kx, kz, kL, kW, fr));
        box(scen.get(kx, kz), kx, y - 0.6, kz, kL, 3.8, kW, fr, wc, ROOF, true);
        box(g, rx, y + 4.2, rz, rL, 0.6, rW, fr, C.white, ROOF, false); box(g, rx, y - 0.2, rz, rL * 0.5, 0.38, 0.9, fr, C.conc, C.conc, true);
        for (const u of [-0.34, 0.34]) cyl(g, rx + u * rL * c, y - 0.3, rz + u * rL * s, 0.24, 4.6, 6, C.conc, C.conc);
        for (const u of [-0.11, 0.11]) { const px = rx + u * rL * c, pz = rz + u * rL * s; box(g, px, y + 0.15, pz, 0.6, 1.75, 0.45, fr, C.white, C.white, true); box(g, px, y + 1.2, pz, 0.62, 0.38, 0.47, fr, C.glass, C.glass, true); }
        BL.push({ x: kx, z: kz, L: kL, W: kW, rot: fr, y, h: 3.2, d, poly: rect(kx, kz, kL, kW, fr), face: [rx, rz] }); st.fuel = (st.fuel || 0) + 1;
      } else if (ol) { const y = Math.min(...ol.map(([px, pz]) => gy(px, pz))), h = roofed(ol, y, h0);
        prism(scen.get(x, z), ol, y - 0.6, y + h, wc, ROOF); BL.push({ x, z, L, W, rot, y, h, d, poly: ol });
      } else { const y = foot(x, z, L, W, rot), h = roofed(rect(x, z, L, W, rot), y, h0);
        box(scen.get(x, z), x, y - 0.6, z, L, h + 0.6, W, rot, wc, ROOF, true); BL.push({ x, z, L, W, rot, y, h, d, poly: rect(x, z, L, W, rot) }); }
      { const b = BL[BL.length - 1]; prism(scen.get(b.x, b.z), eaves(b.poly, 0.3), b.y + b.h - 0.02, b.y + b.h + 0.45, C.eave, ROOF); st.eaves = (st.eaves || 0) + 1; }   // (the winter's snow on the roof, 0.45 m of it, over the walls' edge: the depth is assumed)
      keep(x, z, Math.hypot(L, W) / 2 + 2); st.buildings++;
    }

    // a ribbon along a line (w wide, lift over the ground; its cells within the ring's banks left out), with a bank of ploughed snow along each
    // edge (bank: its height) and lines (lines: the edges' and the middle's dashes; mk [lanes forward, lanes backward], OSM lanes and
    // cycleway=lane: a cycle lane's line 1.3 m in from each edge, a full line between the directions where one of them has two lanes, dashes
    // between the lanes of one direction; the widths are not in OSM). The lines lie on the road's own triangles (0.03 m over them), not on
    // the ground under them. soft (m): a way under snow, cut to steps and strips this wide, 0.9 m skirts down into the snow at its edges, so
    // its light band is not broken by the ground. Where a bank passes the opening of a car park's bank (sk.berm) it is left out over the
    // opening's width and rises to its height over the next 1.2 m; a road's only on the car park's side.
    // heap: the two banks along a line as one heap of snow, flat on top (no trough between them).
    // A way's cells are 2.5 m long (a service road's to 2.9 m) and cut to strips of 2 m or so across, so the ground (a 3D mesh of its own) never comes through between
    // their corners. A bank runs out to the snow over its last 2.4 m at a way's open end and stops where its crest would stand on another
    // way (self: the way's own number in sk.road).
    // The service roads (kind 1) turn in a curve: each corner of OSM's line cut 3.5 m before and after it at most (within 1.3 m of the line).
    const round = (P) => { const Q = [P[0]]; for (let k = 1; k + 1 < P.length; k++) { const [a, b, c] = [P[k - 1], P[k], P[k + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(3.5, la * 0.45, lc * 0.45), p = [lerp(b[0], a[0], d / la), lerp(b[1], a[1], d / la)], q = [lerp(b[0], c[0], d / lc), lerp(b[1], c[1], d / lc)];
      if ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0.97 * la * lc) { Q.push(b); continue; }   // (a turn under 14 degrees: as it is)
      for (const t of [0, 0.25, 0.5, 0.75, 1]) Q.push([0, 1].map((m) => (1 - t) * (1 - t) * p[m] + 2 * t * (1 - t) * b[m] + t * t * q[m])); } Q.push(P[P.length - 1]); return Q; };
    const LINE = (sk.road || []).map((r) => { const P = pairs(r, 2); return r[0] === 1 && P.length > 2 ? round(P) : P; }), WAYS = (sk.road || []).map((r, i) => [r[1] / 20, r[0] < 2 ? LINE[i] : []]); st.ways = WAYS;
    const offWay = (x, z, self) => { let m = 1e9; WAYS.forEach(([hw, P], i) => { if (i !== self) for (let k = 0; k + 1 < P.length; k++) { const [ax, az] = P[k], dx = P[k + 1][0] - ax, dz = P[k + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z) - hw); } }); return m; };   // (m from the edge of the nearest other way)
    const PRO = [[0, 0], [0.35, 0.5], [0.68, 0.9], [1.0, 1], [1.6, 0.66], [2.4, 0]], HEAP = [[0, 1], [0.5, 0.97], [1.0, 0.82], [1.5, 0.5], [2.0, 0.18], [2.5, 0]], BC = [C.foot, C.bank, C.bank, C.bank, C.bank, C.side],
      BD = [[0.72, 0.705, 0.68], [0.87, 0.86, 0.845], C.bank, C.bank, C.bank, C.side];   // (BD: along the pass road, its face dirty with what the wheels throw up)   // (a bank's profile: m out, the share of its height; its shades)
    const OPEN = (sk.berm || []).map((b) => [b[2], b[3], b[4] / 20]), along = (o, ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L; return [(o[0] - ax) * ux + (o[1] - az) * uz, (o[1] - az) * ux - (o[0] - ax) * uz, L]; };   // ([m along a line to the opening's middle, m to its side, the line's length])
    // packed snow (the service roads, the driveways, the car parks) follows the ground with smooth normals: with one normal a triangle its cells
    // showed as a patchwork of facets on a slope. trod: its shade at a point: soft patches, a pair of wheel tracks 0.85 m either side of the middle
    const gn = (p) => { const e = 1.5, nx = gy(p[0] - e, p[2]) - gy(p[0] + e, p[2]), nz = gy(p[0], p[2] - e) - gy(p[0], p[2] + e), l = Math.hypot(nx, 2 * e, nz); return [nx / l, 2 * e / l, nz / l]; };
    const packed = (A, B, E, D, c, uv) => { const x = (A[0] + E[0]) / 2, z = (A[2] + E[2]) / 2; SN.get(x, z).quadON(A, B, E, D, gn(A), gn(B), gn(E), gn(D), [x, (A[1] + E[1]) / 2 - 6, z], c[0], c[1], c[2], c[3], uv); };
    const trod = ([x, , z], o) => { const k = 1.01 + 0.03 * Math.sin(x * 0.37 + 2 * Math.sin(z * 0.21)) + 0.025 * Math.sin(z * 0.83 + 1.4 * Math.sin(x * 0.59)) - (o == null ? 0.03 : 0.1 * Math.max(0, 1 - Math.abs(Math.abs(o) - 0.85) / 0.6) - 0.05 * sstep(1.4, 2.4, Math.abs(o))); return C.packed.map((c) => Math.min(1, c * k)); };
    function ribbon(pts, w, col, lift, bank, lines, mk, soft, heap, self) {
      const Q = [], BK = [], stp = soft || 2.5, hw = w / 2, ns0 = Math.max(1, Math.round(w / (soft || 2.1))), nsN = 2 * Math.max(1, Math.round(hw / 0.85)), cxz = (j) => [(Q[j][0] + Q[j + 1][0]) / 2, (Q[j][1] + Q[j + 1][1]) / 2];   // (the line cut to steps; BK: the bank's share of its height at a point, by the opening's side)
      for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L5 = Math.hypot(bx - ax, bz - az), n = soft ? Math.max(1, Math.ceil(L5 / stp)) : lines ? 2 * Math.max(1, Math.ceil(L5 / 5)) : Math.max(1, Math.ceil(L5 / 2.9)), ts = []; for (let j = 0; j < n; j++) ts.push(j / n);
        const o = bank ? OPEN.find((q) => { const [u, v, L] = along(q, ax, az, bx, bz); return u > 0 && u < L && Math.abs(v) < 6; }) : null, [u, v, L] = o ? along(o, ax, az, bx, bz) : [0, 0, 1];
        if (o) { for (const e of [-o[2] - 1.2, -o[2], o[2], o[2] + 1.2]) if (u + e > 0 && u + e < L) ts.push((u + e) / L); ts.sort((a, b) => a - b); }
        for (const t of ts) { if (o) BK[Q.length] = [w < 1 ? 0 : Math.sign(v), Math.max(0, Math.min(1, (Math.abs(t * L - u) - o[2]) / 1.2))]; Q.push([lerp(ax, bx, t), lerp(az, bz, t)]); } }
      Q.push(pts[pts.length - 1]); let n = 0;
      const xz = (j, o) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [Q[j][0] - (b[1] - a[1]) / L * o, Q[j][1] + (b[0] - a[0]) / L * o]; };
      const at = (j, o, l) => { const [x, z] = xz(j, o); return [x, gy(x, z) + l, z]; };
      const fold = (j, o) => { const [x, z] = xz(j, o); for (let k = Math.max(0, j - 8); k < Math.min(Q.length - 1, j + 8); k++) { const [ax, az] = Q[k], dx = Q[k + 1][0] - ax, dz = Q[k + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < Math.abs(o) - 0.12) return true; } return false; };
      const bt = (j, o, l) => { for (let d = 0; d < 6; d++) for (const k of d ? [j - d, j + d] : [j]) if (k >= 0 && k < Q.length && !fold(k, o)) return at(k, o, l); return at(j, o, l); };   // (a bank's point; inside a sharp bend, where the offsets cross over, the nearest one that does not)
      const CU = [0], last = Q.length - 1, open = (p) => self != null && offWay(p[0], p[1], self) > 0; for (let j = 0; j < last; j++) CU.push(CU[j] + Math.hypot(Q[j + 1][0] - Q[j][0], Q[j + 1][1] - Q[j][1]));
      const VV = [0], SEC = (heap ? [1.8, 2.2, 2.6, 3.0, 3.3, 3.6] : [0.02, 0.65, 1.2, 1.6, 2.3, 3.3]).map((s) => s / 8), COL = lines ? BD : BC; for (let j = 0; j < last; j++) VV.push(VV[j] + snV(Q[j + 1][0] - Q[j][0], Q[j + 1][1] - Q[j][1]));   // (the places on the snow's picture: along the way, and the bank's six points across it)
      const e0 = bank && open(Q[0]), e1 = bank && open(Q[last]), HK = new Map();
      // (the cells left out, by the ring's own banks and off the heights: a bank runs out over RUN metres before them and at a way's open end, never cut off square)
      const RUN = Math.min(8, CU[last] * 0.4), out = []; for (let j = 0; j < last; j++) { const cx = (Q[j][0] + Q[j + 1][0]) / 2, cz = (Q[j][1] + Q[j + 1][1]) / 2; out.push(!inDem(cx, cz) || ringD(cx, cz) < 7.6 + w / 2); }
      const toOut = (i) => { let m = 1e9; for (let j = i; j < last && CU[j] - CU[i] < RUN; j++) if (out[j]) { m = CU[j] - CU[i]; break; } for (let j = i - 1; j >= 0 && CU[i] - CU[j + 1] < m; j--) if (out[j]) { m = CU[i] - CU[j + 1]; break; } return m; };
      const hk = (i, sd) => { const key = 2 * i + (sd > 0 ? 1 : 0); if (HK.has(key)) return HK.get(key);   // (the bank's height at a point, by side)
        const b = BK[i], [x, z] = xz(i, heap ? 0 : sd * (hw + 1.0)); let f = b && (!b[0] || b[0] === sd) ? b[1] : 1;
        if (e0) f = Math.min(f, CU[i] / RUN); if (e1) f = Math.min(f, (CU[last] - CU[i]) / RUN); f = Math.min(f, toOut(i) / RUN);
        f = Math.min(f, Math.max(0, heap ? (offWay(x, z, self) - 1.2) / 1.2 : (offWay(x, z, self) - 0.4) / 0.6)); f *= Math.min(1, 0.76 + 0.3 * (0.5 + 0.5 * Math.sin(x * 0.55 + 1.3 * Math.sin(z * 0.47)))) * (1 - 0.1 * (0.5 + 0.5 * Math.sin(x * 2.3 + 1.7 * Math.sin(z * 1.9)))); HK.set(key, f * bank); return f * bank; };   // (an uneven crest, never over its height)
      // a bank's cross-section at a point: six points with smooth normals (as the ring's own mounds, js/world-envalira-okolica.js)
      // (it narrows as it falls: where it runs out its section closes to a hand's width 0.8 m out from the edge, so it ends in a point and not in a flat bright strip)
      const thin = (h) => bank ? Math.max(0.06, Math.min(1, Math.pow(h / bank / 0.7, 0.75))) : 1, C0 = heap ? 0 : 0.8;
      const sect = (j, sd, h) => { const t = thin(h), q = (heap ? HEAP : PRO).map(([o0, f], k) => { const o = C0 + (o0 - C0) * t; return heap ? at(j, sd * o, k < 5 ? h * f : -0.05) : bt(j, sd * (hw + o), k ? k < 5 ? h * f : -0.05 : lift * t); });
        return q.map((p, k) => { const a = q[Math.max(0, k - 1)], c = q[Math.min(5, k + 1)], dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2], l = Math.hypot(dx, dz), m = Math.hypot(l, dy);
          return { p, n: l < 0.05 || (heap && !k) ? [0, 1, 0] : [-dy * dx / l / m, l / m, -dy * dz / l / m] }; }); };
      for (let j = 0; j + 1 < Q.length; j++) {
        if (out[j]) continue;
        const L0 = at(j, -hw, lift), L1 = at(j + 1, -hw, lift), R1 = at(j + 1, hw, lift), R0 = at(j, hw, lift); n++;
        const ns = lines || soft || ringD(cxz(j)[0], cxz(j)[1]) > 70 ? ns0 : nsN, S0 = [L0], S1 = [L1];   // (the strips' corners across the cell)
        for (let k = 1; k <= ns; k++) { const o = -hw + w * k / ns; S0.push(k < ns ? at(j, o, lift) : R0); S1.push(k < ns ? at(j + 1, o, lift) : R1); const p = o - w / ns, A = S0[k - 1], B = S1[k - 1], E = S1[k], D = S0[k];
          if (lines) { const ua = (w > 9 ? 0 : 0.5) + 0.5 * (k - 1) / ns, ub = ua + 0.5 / ns, v0 = CU[j] / 16, v1 = CU[j + 1] / 16;
            AS.get((A[0] + E[0]) / 2, (A[2] + E[2]) / 2).quadUp(A, B, E, D, [roadShade(A[0], A[2], p, hw), roadShade(B[0], B[2], p, hw), roadShade(E[0], E[2], o, hw), roadShade(D[0], D[2], o, hw)], [[ua, v0], [ua, v1], [ub, v1], [ub, v0]]);
          } else { const ua = 0.75 + p / 16, ub = 0.75 + o / 16; packed(A, B, E, D, ns === nsN ? [trod(A, p), trod(B, p), trod(E, o), trod(D, o)] : [trod(A), trod(B), trod(E), trod(D)], [[ua, VV[j]], [ua, VV[j + 1]], [ub, VV[j + 1]], [ub, VV[j]]]); } }   // (quadUp: the triangles A B E and A E D)
        if (soft) { up(at(j, -hw - 0.9, -0.15), at(j + 1, -hw - 0.9, -0.15), L1, L0, col); up(R0, R1, at(j + 1, hw + 0.9, -0.15), at(j, hw + 0.9, -0.15), col);
        }
        if (bank) for (const sd of [-1, 1]) {   // (the bank: a rounded heap up from the edge to its top 1 m out, down to the snow 2.4 m out)
          const h0 = hk(j, sd), h1 = hk(j + 1, sd); if (h0 + h1 < 0.01) continue;   // (an opening, another way)
          const A = sect(j, sd, h0), B = sect(j + 1, sd, h1), m = A[3].p, g = seen(SN.get(m[0], m[2])), ins = [m[0], m[1] - 6, m[2]];
          const rd = ringD(m[0], m[2]), I = rd < 30 ? [0, 1, 2, 3, 4, 5] : rd > 60 ? [0, heap ? 2 : 3, 5] : heap ? [0, 2, 3, 5] : [0, 1, 3, 5];   // (30 m and more from the ring: three faces of the same rounded heap, from 60 m two)
          for (let q = 0; q + 1 < I.length; q++) { const k = I[q], l = I[q + 1]; g.quadON(A[k].p, B[k].p, B[l].p, A[l].p, A[k].n, B[k].n, B[l].n, A[l].n, ins, COL[k], COL[k], COL[l], COL[l], [[SEC[k], VV[j]], [SEC[k], VV[j + 1]], [SEC[l], VV[j + 1]], [SEC[l], VV[j]]]); }
        }
        if (lines) {
          const kOf = (o) => Math.max(0, Math.min(ns - 1, Math.floor((o + hw) / w * ns)));
          const P = (t, o) => { const a = xz(j, o), b = xz(j + 1, o), x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), k = kOf(o), A = S0[k], B = S1[k], E = S1[k + 1], D = S0[k + 1], dx = E[0] - A[0], dz = E[2] - A[2];
            return [x, ((dx * (z - A[2]) - dz * (x - A[0])) * (dx * (B[2] - A[2]) - dz * (B[0] - A[0])) >= 0 ? triY(A, B, E, x, z) : triY(A, E, D, x, z)) + 0.03, z]; };
          const ln = (o, t1) => { const f = (o + hw) / w * ns - kOf(o), cut = f > 0.05 && f < t1 - 0.05 ? [0, f, t1] : [0, t1];   // (cut where it crosses the strip's diagonal)
            for (let k = 0; k + 1 < cut.length; k++) up(P(cut[k], o - 0.08), P(cut[k + 1], o - 0.08), P(cut[k + 1], o + 0.08), P(cut[k], o + 0.08), C.line); };
          const dash = (o) => { if (j % 4 < 2) ln(o, j % 4 ? 0.2 : 1); };   // (3 m of each 10 m)
          if (mk) { const cl = hw - 1.3, nl = mk[0] + mk[1], lw = 2 * cl / nl; for (const o of [0.2 - hw, hw - 0.2, -cl, cl]) ln(o, 1);
            for (let k = 1; k < nl; k++) { if (k === mk[0] && nl > 2) ln(cl - k * lw, 1); else dash(cl - k * lw); }
          } else { ln(0.35 - hw, 1); ln(hw - 0.35, 1); if (lines > 1 && j % 4 < 2) ln(0, 1); }
        }
      }
      return n;
    }
    const MK = new Map((sk.mark || []).map((m) => [m[0], [m[1], m[2]]]));
    (sk.road || []).forEach((r, i) => {   // the pass road (kind 0: asphalt, ploughed, its lines) and the service roads, the driveways (packed snow)
      const kind = r[0], w = r[1] / 10, P = LINE[i];
      st.road += kind === 0 ? ribbon(P, w, C.road, 0.08, 1.1, 2, MK.get(i), 0, false, i) : ribbon(P, w, C.packed, 0.1, kind === 1 ? 0.7 : 0, 0, null, kind === 2 ? 2.5 : 0, false, i);
    });
    st.side = (sk.side || []).length;   // (the ring's other ways, closed for the race: under snow, in the ground's own colours: sideShade, colMod)
    // the packed snow of a car park: trodden darker in soft patches, a pair of wheel tracks along each driving aisle (every 16 m along its
    // longest edge), whiter where nobody drives: the corners' colours only
    const lotCol = (poly) => { let e = [1, 0, 0]; poly.forEach(([ax, az], i) => { const [bx, bz] = poly[(i + 1) % poly.length], L = Math.hypot(bx - ax, bz - az); if (L > e[2]) e = [(bx - ax) / L, (bz - az) / L, L]; });
      const [ox, oz] = poly[0]; return Object.assign((x, z) => { const v = (z - oz) * e[0] - (x - ox) * e[1], u = (x - ox) * e[0] + (z - oz) * e[1], a = ((v % 16) + 16) % 16 - 8 + 0.9 * Math.sin(u * 0.11), aisle = 1 - sstep(1.6, 4.2, Math.abs(a));
        const k = 1.03 - 0.08 * aisle + 0.035 * Math.sin(x * 0.37 + 2 * Math.sin(z * 0.21)) + 0.03 * Math.sin(z * 0.83 + 1.4 * Math.sin(x * 0.59)); return C.packed.map((c) => Math.min(1, c * k)); }, { to: ([x, z]) => [(x - ox) * e[0] + (z - oz) * e[1], (z - oz) * e[0] - (x - ox) * e[1]], at: ([u, v]) => [ox + u * e[0] - v * e[1], oz + u * e[1] + v * e[0]] }); };
    const BERM = new Map((sk.berm || []).map((b) => [b[0], b[1] / 10])), RW = rng(7233), HALF = (d) => 0.5625 + 0.375 * (1 - Math.abs((d / 6) % 2 - 1));   // (the middle of the picture's packed half, there and back every 12 m: no seam, nothing of the other half)
    for (const [i, pk] of (sk.park || []).entries()) {   // the car parks: packed snow on 2 m cells, banks of ploughed snow at their edges (0.9 m, or sk.berm's height)
      const poly = pairs(pk), lc = lotCol(poly); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
      for (let x = x0; x < x1; x += 2) for (let z = z0; z < z1; z += 2) {
        if (!API.inPoly(poly, x + 1, z + 1) || !free(x + 1, z + 1)) continue;
        packed([x, gy(x, z) + 0.1, z], [x, gy(x, z + 2) + 0.1, z + 2], [x + 2, gy(x + 2, z + 2) + 0.1, z + 2], [x + 2, gy(x + 2, z) + 0.1, z], [lc(x, z), lc(x, z + 2), lc(x + 2, z + 2), lc(x + 2, z)], ((a, b, v) => [[a, v], [a, v + 2 / 12], [b, v + 2 / 12], [b, v]])(HALF(x - x0), HALF(x + 2 - x0), z / 12)); st.park++;
      }
      // the wheels' tracks: along each driving aisle eight cars, a faint pair of lines each (1.5 m apart, 0.24 m wide), turning off into a bay somewhere and fading out there
      const UV = poly.map(lc.to), u0 = Math.min(...UV.map((p) => p[0])), u1 = Math.max(...UV.map((p) => p[0])), v0 = Math.min(...UV.map((p) => p[1])), v1 = Math.max(...UV.map((p) => p[1]));
      for (let k = Math.floor(v0 / 16); k * 16 + 8 < v1; k++) for (let n = 0; n < 8; n++) {
        const dark = 0.87 + 0.07 * RW(), dir = RW() < 0.5 ? 1 : -1, from = dir > 0 ? u0 : u1, end = lerp(u0, u1, 0.1 + 0.8 * RW()), side = RW() < 0.5 ? 1 : -1, o = (RW() - 0.5) * 3.2, ph = RW() * 6, Q = [];
        for (let u = from; (end - u) * dir > 0; u += 2 * dir) Q.push([u, k * 16 + 8 - 0.9 * Math.sin(u * 0.11) + o + 0.22 * Math.sin(u * 0.25 + ph)]);
        if (Q.length < 2) continue; const [eu, ev] = Q[Q.length - 1]; for (const a of [0.4, 0.8, 1.2, 1.57]) Q.push([eu + dir * 5 * Math.sin(a), ev + side * 5 * (1 - Math.cos(a))]); Q.push([eu + dir * 5, ev + side * 8]);
        const W = Q.map(lc.at), nr = W.map((p, i) => { const a = W[Math.max(0, i - 1)], b = W[Math.min(W.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), ok = W.map(([x, z]) => API.inPoly(poly, x, z) && free(x, z)), dk = W.map((p, i) => 1 - (1 - dark) * Math.min(1, (i + 1) / 4, (W.length - 1 - i) / 4));
        for (const w of [-0.75, 0.75]) for (let i = 0; i + 1 < W.length; i++) { if (!ok[i] || !ok[i + 1]) continue;
          const c = (j, d) => { const x = W[j][0] + nr[j][0] * (w + d), z = W[j][1] + nr[j][1] * (w + d); return [x, gy(x, z) + 0.14, z]; }, A = c(i, -0.12), B = c(i + 1, -0.12), E = c(i + 1, 0.12), D = c(i, 0.12), v = i / 6;
          packed(A, B, E, D, [A, B, E, D].map((p, m) => lc(p[0], p[2]).map((s) => s * dk[m === 1 || m === 2 ? i + 1 : i])), [[0.7, v], [0.7, v + 1 / 6], [0.715, v + 1 / 6], [0.715, v]]); }
      }
      // (the plough turns: each corner of the bank an arc from 4 m before it to 4 m after it; the line starts in the middle of a side without an opening)
      const op = OPEN.length ? OPEN[0] : [0, 0], np = poly.length, mid = (k) => { const a = poly[k], b = poly[(k + 1) % np]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; let k0 = 0;
      for (let k = 1; k < np; k++) if (Math.hypot(mid(k)[0] - op[0], mid(k)[1] - op[1]) > Math.hypot(mid(k0)[0] - op[0], mid(k0)[1] - op[1])) k0 = k;
      const edge = [mid(k0)]; for (let q = 1; q <= np; q++) { const a = poly[(k0 + q - 1) % np], b = poly[(k0 + q) % np], c = poly[(k0 + q + 1) % np], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), da = Math.min(4, la * 0.45) / la, dc = Math.min(4, lc * 0.45) / lc;
        for (const t of [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1]) edge.push([0, 1].map((m) => (1 - t) * (1 - t) * lerp(b[m], a[m], da) + 2 * t * (1 - t) * b[m] + t * t * lerp(b[m], c[m], dc))); } edge.push(edge[0]);
      st.park += ribbon(edge, 0.01, C.packed, 0.04, BERM.get(i) || 0.9, 0, null, 0, BERM.has(i));
    }

    // the pistes: marker poles (1.8 m, the piste's colour by its difficulty: green, blue, red, black) along an area's edge every 22 m, along
    // a line's both sides 12 m out every 30 m (7 cm thick: three-sided, without lids)
    for (const p of sk.pist || []) {
      const col = C.pist[p[0]] || C.pist[1], area = p[1], P = pairs(p, 2), step = area ? 22 : 30; let run = 0;
      for (let k = 0; k + 1 < P.length; k++) {
        const [ax, az] = P[k], [bx, bz] = P[k + 1], L = Math.hypot(bx - ax, bz - az) || 1;
        for (let d = (step - run) % step; d < L; d += step) {
          const x = lerp(ax, bx, d / L), z = lerp(az, bz, d / L), nx = -(bz - az) / L, nz = (bx - ax) / L;
          for (const o of area ? [0] : [-12, 12]) { const px = x + nx * o, pz = z + nz * o; if (!inDem(px, pz) || !free(px, pz) || excluded(px, pz)) continue;
            const g = seen(scen.get(px, pz)), y = gy(px, pz) - 0.2; cyl(g, px, y, pz, 0.035, 2.0, 3, col); cyl(g, px, y + 1.55, pz, 0.045, 0.3, 3, C.orange); st.piste++; }
        }
        run = (run + L) % step;
      }
    }

    // the power lines: the 110 kV line (kind 0: 3 cables on a lattice tower of 26 m, the arms across the line) and the lighter lines
    // (kind 1: towers of 14 m); the cables sag between the towers
    for (const ln of sk.pow || []) {
      const kind = ln[0], P = pairs(ln, 1), H = kind ? 14 : 26, b0 = kind ? 1.4 : 2.8, b1 = kind ? 0.45 : 0.8;
      const ATT = kind ? [[-2.6, H - 1.2], [2.6, H - 1.2], [0, H + 0.2]] : [[-4.2, H - 2.6], [-5.2, H - 8.6], [5.2, H - 8.6]];
      const tops = [];
      P.forEach(([x, z], k) => {
        const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, cx = -uz, cz = ux;
        const y = gy(x, z) - 0.3, g = seen(scen.get(x, z)), show = inDem(x, z);
        tops.push(ATT.map(([o, h]) => [x + cx * o, y + h - 1.6, z + cz * o]));
        if (!show) return;
        const NP = 5, lv = (j) => { const t = j / NP, r = lerp(b0, b1, Math.pow(t, 0.8)), hh = t * (ATT[1][1] + 0.6); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x + (ux * p + cx * q) * r, y + hh, z + (uz * p + cz * q) * r]); };
        for (let j = 0; j < NP; j++) { const A = lv(j), B = lv(j + 1); for (let q = 0; q < 4; q++) { beam(g, A[q], B[q], kind ? 0.06 : 0.1, C.steel); beam(g, B[q], B[(q + 1) % 4], 0.04, C.steel); beam(g, A[q], B[(q + 1) % 4], 0.035, C.steel); } }
        const T0 = lv(NP); beam(g, [x, T0[0][1], z], [x, y + H + 0.6, z], kind ? 0.12 : 0.2, C.steel);   // (the peak over the top arm)
        for (const [o, h] of ATT) if (o) { beam(g, [x, y + h, z], [x + cx * o, y + h, z + cz * o], kind ? 0.08 : 0.12, C.steel); beam(g, [x + cx * o, y + h, z + cz * o], [x + cx * o, y + h - 1.6, z + cz * o], 0.07, C.white); }
        keep(x, z, b0 + 2); st.tower++;
      });
      for (let k = 0; k + 1 < tops.length; k++) for (let c = 0; c < ATT.length; c++) {
        const A = tops[k][c], B = tops[k + 1][c], span = Math.hypot(B[0] - A[0], B[2] - A[2]), sag = 0.03 * span, n = 7;
        if (!inDem(A[0], A[2]) && !inDem(B[0], B[2])) continue;
        for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, p = (t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - 4 * sag * t * (1 - t), lerp(A[2], B[2], t)], P0 = p(t0), P1 = p(t1);
          if (inDem(P0[0], P0[2])) beam(seen(scen.get(P0[0], P0[2])), P0, P1, 0.035, C.wire); }
        st.wire++;
      }
    }

    // the fuel stations: the roof on its columns (4.2 m clear), under it two islands with two pumps each (plain, no firm's colours)
    for (const [x, z, L, W, deg] of sk.can || []) {
      const rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), y = foot(x, z, L, W, rot), g = scen.get(x, z), P = (u, v) => [x + u * c - v * s, z + u * s + v * c];
      box(g, x, y + 4.2, z, L, 0.7, W, rot, C.white, ROOF, false);
      for (const u of [-0.32, 0.32]) for (const v of [-0.3, 0.3]) { const [px, pz] = P(u * L, v * W); cyl(g, px, y - 0.3, pz, 0.22, 4.6, 6, C.conc, C.conc); }
      for (const v of [-0.22, 0.22]) { const [ix, iz] = P(0, v * W); box(g, ix, y - 0.2, iz, L * 0.44, 0.38, 1.2, rot, C.conc, C.conc, true);
        for (const u of [-0.12, 0.12]) { const [px, pz] = P(u * L, v * W); box(g, px, y + 0.15, pz, 0.6, 1.75, 0.45, rot, C.white, C.white, true); box(g, px, y + 1.2, pz, 0.62, 0.38, 0.47, rot, C.glass, C.glass, true); } }
      keep(x, z, Math.hypot(L, W) / 2 + 1); st.canopy++;
    }

    // the ring's floodlights (OSM lit=yes): a mast of 13 m on the ring's outside every 60 m, 11 m from its middle, its lamps turned to the ice
    const ds = T.ds || 1, out = (i) => { const sx = T.px[i] + T.nx[i] * 3, sz = T.pz[i] + T.nz[i] * 3; return Math.hypot(sx - mx, sz - mz) > Math.hypot(T.px[i] - mx, T.pz[i] - mz) ? 1 : -1; };
    const step = Math.max(1, Math.round(60 / ds)), spots = []; TOPS.length = 0;
    for (let i = Math.round(12 / ds); i < N; i += step) {
      const sd = out(i), x = T.px[i] + T.nx[i] * sd * 11, z = T.pz[i] + T.nz[i] * sd * 11;
      if (excluded(x, z) || ringD(x, z) < 10) continue;
      const g = scen.get(x, z), y = gy(x, z) - 0.3, hx = -T.nx[i] * sd, hz = -T.nz[i] * sd;
      cyl(g, x, y, z, 0.2, 13.6, 6, C.steel, C.steel, 0.11);
      // the head: a crossbar on the mast, three separate lamps on it, each a dark housing with its bright glass towards the ice
      { const rot = Math.atan2(hz, hx), tx = -hz, tz = hx; box(g, x + hx * 0.2, y + 13.3, z + hz * 0.2, 0.12, 0.12, 2.3, rot, C.steel, C.steel, false);
        for (const o of [-0.8, 0, 0.8]) { const lx = x + tx * o, lz = z + tz * o;
          box(g, lx + hx * 0.45, y + 13.15, lz + hz * 0.45, 0.34, 0.5, 0.62, rot, C.steel, C.steel, false); box(g, lx + hx * 0.65, y + 13.2, lz + hz * 0.65, 0.06, 0.4, 0.52, rot, C.lamp, C.lamp, false); } }
      TOPS.push([x + hx * 0.84, y + 13.6, z + hz * 0.84]); keep(x, z, 1.6); spots.push(i); st.flood++;
    }

    // race control and timing in the building nearest the start line (a glazed room on its roof, a mast), the pits in the next one (doors
    // along its face to the ring)
    const byD = BL.slice().sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
    if (byD[0]) { const b = byD[0], g = scen.get(b.x, b.z), top = b.y + b.h;
      box(g, b.x, top, b.z, Math.min(5, b.L * 0.5), 2.6, Math.min(4, b.W * 0.6), b.rot, C.glass, ROOF, true);
      box(g, b.x, top + 2.6, b.z, Math.min(5.6, b.L * 0.55), 0.25, Math.min(4.6, b.W * 0.65), b.rot, C.white, ROOF, true);
      cyl(g, b.x + Math.cos(b.rot) * 1.8, top + 2.85, b.z + Math.sin(b.rot) * 1.8, 0.05, 4.0, 4, C.steel, C.steel); st.control = 1; }
    const pit = BL.filter((b) => b !== byD[0] && b.L >= 12).sort((a, b) => a.d - b.d)[0];
    if (pit) { const c = Math.cos(pit.rot), s = Math.sin(pit.rot), nx = -s, nz = c, sd = ringD(pit.x + nx * pit.W, pit.z + nz * pit.W) < ringD(pit.x - nx * pit.W, pit.z - nz * pit.W) ? 1 : -1, g = scen.get(pit.x, pit.z);
      const n = Math.max(2, Math.floor(pit.L / 4.6)); for (let k = 0; k < n; k++) { const u = (k + 0.5 - n / 2) * pit.L / n, x = pit.x + c * u + nx * sd * (pit.W / 2 + 0.04), z = pit.z + s * u + nz * sd * (pit.W / 2 + 0.04);
        box(g, x, pit.y + 0.6, z, pit.L / n - 0.8, Math.min(3.4, pit.h - 0.4), 0.1, pit.rot, C.door, C.door, true); } st.pits = n; }

    // the windows by floors (a floor each 3.2 m or so: 10 m 3, 7 m 2, lower 1; a bay each 3.4 m of a wall) and one door a building (the
    // middle of the wall nearest the ring, at a fuel station nearest its roof); none where the snow lies against the wall or behind the pits'
    // doors. The look is assumed: OSM has the outlines only.
    const RF = rng(7232), GLASS = [[0.19, 0.24, 0.3], [0.44, 0.54, 0.64]];
    for (const b of BL) {
      const poly = b.poly, np = poly.length, g = scen.get(b.x, b.z), nf = Math.max(1, Math.round(b.h / 3.2)), fh = b.h / nf, bays = []; let a2 = 0, door = null;
      for (let i = 0; i < np; i++) { const p = poly[i], q = poly[(i + 1) % np]; a2 += p[0] * q[1] - q[0] * p[1]; }
      const sg = a2 > 0 ? 1 : -1, pc = Math.cos(b.rot), ps = Math.sin(b.rot);
      const on = (v, k, y, off) => [v.cx + v.ox * off + v.tx * k, y, v.cz + v.oz * off + v.tz * k];   // (a place on a wall: k along it, off out of it)
      const pane = (v, hw, y0, y1, col, off = 0.06, cols) => g.quadO(on(v, -hw, y0, off), on(v, hw, y0, off), on(v, hw, y1, off), on(v, -hw, y1, off), col, [v.cx - v.ox, (y0 + y1) / 2, v.cz - v.oz], null, cols);
      // a timber frame with a middle bar round each window, the sky in its upper half, snow on its sill; a foot of rubble stone along the walls
      const sill = (v, hw, y0, y1, off) => { pane(v, hw, y0, y1, C.eave, off); g.quadO(on(v, -hw, y1, 0.03), on(v, hw, y1, 0.03), on(v, hw, y1, off), on(v, -hw, y1, off), C.eave, [v.cx - v.ox, y0 - 1, v.cz - v.oz]); };
      for (let i = 0; i < np; i++) { const p = poly[i], q = poly[(i + 1) % np], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / 2.4)), hw = len / n / 2 + 0.045, tx = (q[0] - p[0]) / len, tz = (q[1] - p[1]) / len;
        if (len > 0.5) for (let j = 0; j < n; j++) { const k = 0.86 + RF() * 0.26; pane({ cx: p[0] + tx * (j + 0.5) * len / n, cz: p[1] + tz * (j + 0.5) * len / n, tx, tz, ox: tz * sg, oz: -tx * sg }, hw, b.y - 0.6, b.y + 0.75, C.rubble.map((c) => c * k), 0.03 + 0.015 * (j % 2)); } }
      for (let i = 0; i < np; i++) { const p = poly[i], q = poly[(i + 1) % np], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 3.2) continue;
        const tx = (q[0] - p[0]) / len, tz = (q[1] - p[1]) / len, ox = tz * sg, oz = -tx * sg, nb = Math.floor(len / 3.4), bw = len / nb;
        const pits = b === pit && Math.abs(ox * -ps + oz * pc) > 0.9 && ringD(b.x + ox * b.W, b.z + oz * b.W) < ringD(b.x - ox * b.W, b.z - oz * b.W);
        for (let j = 0; j < nb; j++) { const cx = p[0] + tx * (j + 0.5) * bw, cz = p[1] + tz * (j + 0.5) * bw, v = { cx, cz, tx, tz, ox, oz, pits, gr: gy(cx + ox * 0.4, cz + oz * 0.4) }; bays.push(v);
          const far = b.face ? Math.hypot(cx - b.face[0], cz - b.face[1]) : ringD(cx, cz);
          if (!pits && j === (nb >> 1) && v.gr < b.y + 0.8 && (!door || far < door.far)) { door = v; v.far = far; } }
      }
      for (const v of bays) for (let f = 0; f < nf; f++) {
        if (v === door && f === 0) { const y0 = Math.max(b.y - 0.2, v.gr - 0.1);   // (the door's leaf down to the wall's foot, 0.6 m under the snow: no contact shadow of its own, World's aoWorld)
          pane(v, 0.6, Math.min(b.y, v.gr) - 0.6, y0 + 2.15, C.entr); st.doors = (st.doors || 0) + 1; continue; }
        const y0 = b.y + f * fh + 0.95; if (y0 < v.gr + 0.3 || (v.pits && y0 < b.y + 4.2)) continue;
        const y1 = y0 + Math.min(1.35, fh - 1.5), low = y0 < v.gr + 0.45; pane(v, 0.79, low ? y0 : y0 - 0.09, y1 + 0.09, C.frame, 0.035);
        pane(v, 0.7, y0, y1, C.win, 0.06, [GLASS[0], GLASS[0], GLASS[1], GLASS[1]]); pane(v, 0.035, y0, y1, C.frame, 0.075); if (!low) sill(v, 0.86, y0 - 0.1, y0 - 0.01, 0.2); st.windows = (st.windows || 0) + 1;
      }
    }

    // a small stand by the straight (closed steps, 3 rows) on its outside, 15 m from the ring's middle, with a few people on it
    { const i = Math.round(45 / ds) % N, sd = out(i), x = T.px[i] + T.nx[i] * sd * 15, z = T.pz[i] + T.nz[i] * sd * 15, rot = Math.atan2(T.tz[i], T.tx[i]);
      if (!excluded(x, z)) { const g = scen.get(x, z), y = foot(x, z, 9, 4, rot), c = Math.cos(rot), s = Math.sin(rot), ox = T.nx[i] * sd, oz = T.nz[i] * sd;
        for (let r = 0; r < 3; r++) { const o = -1.2 + r * 1.2, bx = x + ox * o, bz = z + oz * o; box(g, bx, y - 0.2, bz, 9, 0.45 * (r + 1) + 0.26, 1.2, rot, C.riser, C.tread, true); }   // (closed steps: a dark face to each, trodden snow on it)
        box(g, x + ox * 1.9, y + 1.35, z + oz * 1.9, 9.2, 1.0, 0.08, rot, C.steel, C.steel, true);
        if (API.crowdPut) for (let k = 0; k < 8; k++) { const r = k % 3, u = -3.6 + k * 1.0 + R() * 0.3, o = -1.2 + r * 1.2, px = x + c * u + ox * o, pz = z + s * u + oz * o;
          if (API.crowdPut(CR, px, y + 0.45 * (r + 1) + 0.06, pz, -ox, -oz, { shirts: EV_SHIRTS, pose: 0 }, r)) st.people++; }
        keep(x, z, 6.5); st.stand = 1; } }

    // the marshals' posts: a hut (white, an orange stripe), a pole with a yellow flag, at a quarter of the lap each on the outside; a snowcat
    // parked by the large car park (its blade before it)
    for (const f of [0.22, 0.47, 0.72]) { const i = Math.round(f * N) % N, sd = out(i), x = T.px[i] + T.nx[i] * sd * 12.5, z = T.pz[i] + T.nz[i] * sd * 12.5;
      if (excluded(x, z)) continue; const g = scen.get(x, z), y = gy(x, z) - 0.2, rot = Math.atan2(T.tz[i], T.tx[i]);
      box(g, x, y, z, 2.2, 2.3, 1.8, rot, C.hut, ROOF, true); box(g, x, y + 0.55, z, 2.24, 0.3, 1.84, rot, C.orange, C.orange, true);
      box(g, x, y + 2.3, z, 2.7, 0.1, 2.3, rot, C.riser, C.riser, false); box(g, x, y + 2.4, z, 2.6, 0.16, 2.2, rot, C.foot, ROOF, true);   // (the roof's eaves, snow on it)
      { const c = Math.cos(rot), s = Math.sin(rot), a = -sd * Math.sign(T.nx[i] * -s + T.nz[i] * c); box(g, x - s * a * 0.9, y + 1.15, z + c * a * 0.9, 1.5, 0.75, 0.08, rot, C.pane, C.pane, true);   // (a window to the ring, one to the cars coming, the door behind)
        box(g, x - c * 1.1, y + 1.15, z - s * 1.1, 0.08, 0.75, 1.1, rot, C.pane, C.pane, true); box(g, x + s * a * 0.9, y + 0.2, z - c * a * 0.9, 0.8, 1.9, 0.08, rot, C.riser, C.riser, true); }
      const px = x + Math.cos(rot) * 1.6, pz = z + Math.sin(rot) * 1.6; cyl(g, px, y, pz, 0.04, 3.2, 4, C.steel, C.steel);
      box(g, px + Math.cos(rot) * 0.45, y + 2.75, pz + Math.sin(rot) * 0.45, 0.9, 0.6, 0.02, rot, C.yellow, C.yellow, true);
      keep(x, z, 2.6); st.post++; }
    { const pk = (sk.park || []).map(pairs).sort((a, b) => b.length - a.length)[0];
      if (pk) { let best = null; for (const [x, z] of pk) { const d = ringD(x, z); if (d > 14 && (!best || d < best[2])) best = [x, z, d]; }
        if (best) { const [x, z] = best, rot = Math.atan2(mz - z, mx - x), c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z), y = foot(x, z, 6, 4, rot);
          for (const v of [-1.35, 1.35]) box(g, x - s * v, y, z + c * v, 4.8, 0.9, 1.1, rot, C.track, C.track, true);
          box(g, x, y + 0.8, z, 4.2, 0.9, 2.4, rot, C.cat, C.cat, true); box(g, x - c * 0.6, y + 1.7, z - s * 0.6, 1.9, 1.3, 2.2, rot, C.glass, C.cat, true);
          box(g, x + c * 3.0, y, z + s * 3.0, 0.3, 1.1, 4.4, rot, C.yellow, C.yellow, true); keep(x, z, 4.5); st.cat = 1; } } }
    // the race day beside it (js/world-envalira-dan.js): fences and people behind the banks, marshals, recovery, the paddock
    if (World.ext.envaliraDan) st.dan = World.ext.envaliraDan({ scen, CR, excluded, keep, gy, ringD, out, foot, inDem, mx, mz, T, parks: (sk.park || []).map((p) => pairs(p)) });
    // closer to the place (js/world-envalira-okolica.js): the banks as mounds of ploughed snow over the builder's wall
    if (World.ext.envaliraOkolica) st.okolica = World.ext.envaliraOkolica({ scen, snow: own ? SN : null, excluded, gy, ringD, T });
    if (own) { const n0 = root.children.length, mat = (map, k) => { const m = new THREE.MeshLambertMaterial({ map, vertexColors: true }); m.color.setRGB(k, k, k); m.userData.vzm = true; OUT.ownTex.push(map); return m; };
      SB.addTo(root, mat(plugTex(), 1 / PLUG), true, true); AB.addTo(root, mat(roadTex(), ROADK), false, true);
      for (const o of root.children.slice(n0)) if (o.geometry && o.geometry.attributes.color) o.geometry.attributes.color.noSeason = true; }   // (snow and salt are in the colours already)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    envalira: { ban: EV_BAN, at: EV_AT, nums: 0, shirts: EV_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [0.97, 0.967, 0.96], gravel: true, noVid: true, noAds: true,
      vg: [0.93, 0.927, 0.92], edge: [0.94, 0.937, 0.93], mow: 1e-3, mowB: 0, noWear: true, road: iceShade, ck: 2,   // (mow, mowB: no mowing stripes on the snow, nor the lawns' bands: 5 cm over the ground they came through the pass road; ck: the short circuit much in view: bigger chunks, fewer draws)
      woods: { n: 1, geo: (k) => API.hjTreeGeo(1, k > 0), cr: [0.26, 0.33, 0.3], p: [0, 0, 0, 0], pick: () => [1, 6, 3] },   // (above the tree line: none)
      ground: (m, ownTex) => { const t = snowTex(); t.repeat.copy(m.map.repeat); m.map = ownTex(t); m.userData.vzm = true; GROUND = m; },   // (the snow's own picture; vzm: without the relief of js/vzmetenje.js, which is made for grass and lay on the snow as dark blotches)
      extra: evExtra, fl: { ad: AD },
      flags: { stand: [{ ad: 1 }], ga: { ad: 1 }, camp: { ad: 1 }, pole: 'ad', podium: 'ad' },
      vid: [], poles: [0, 0, -1], runoff: [], straight: [-8, 8, -1], fence: { sides: [], col: [1, 1, 1], top: 2 },
      // (noPosts: the ring has its own three huts, evExtra; the builder's one at 200 m stood in the banks between the two limbs)
      allWall: true, wallLook: () => ({ c: SNOW, h: 1.0 }),
      farm: { wall: [0.88, 0.86, 0.82], roof: [0.94, 0.95, 0.98], end: [0.86, 0.84, 0.8], barn: [0.6, 0.56, 0.5], barnRoof: [0.94, 0.95, 0.98], barnEnd: [0.58, 0.54, 0.48] },
      tvSkip: [0, 1, 2, 3, 4, 5], noPosts: true, recov: [], photo: [], jets: [[0.97, 0.97, 0.97], [0.97, 0.97, 0.97], [0.97, 0.97, 0.97]], air: false,
      colMod: (P) => { const side = sideShade((API.T.def.sk || {}).side || []), near = ringNear(API.T); return (x, z, c) => {   // the snow over the pass: white, in the noise of the hollows a shade darker, by the ring used and trodden
        const n = P.n5(x * 0.4 + 300, z * 0.4 - 120), m = P.n3(x * 1.4 - 80, z * 1.4 + 60), v = (0.965 + (n - 0.5) * 0.06 + (m - 0.5) * 0.04) * (1 - near(x, z) * (0.5 + m));
        c[0] = lerp(c[0], v, 0.97); c[1] = lerp(c[1], 0.996 * v, 0.97); c[2] = lerp(c[2], 0.99 * v, 0.97);
        const s = side(x, z); if (s > 0) { c[0] *= 1 - 0.065 * s; c[1] *= 1 - 0.055 * s; c[2] *= 1 - 0.04 * s; }
      }; } },
  });
  API.envaliraScratch = { SCR, rows: scratchRows, faces: scratchFaces };   // (tests/envalira.test.js)
  World.keep('NR', 'envalira');   // (its grids kept between its builds; World.build frees the others')
  // the ice in the rain: water on grey-white ice, not wet asphalt. js/render.js darkens every wet road by 0.36 (display values), which is the
  // tarmac's; the ice keeps the white of its bubbles under the film of water and is WET_ICE darker (»domneva«). Dry (no water): times 1, as it was
  const WET_ICE = 0.12;
  function wetIce(m) {
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => {
      if (before) before.call(m, sh, r);
      const C = typeof Render !== 'undefined' && Render.ext && Render.ext.cesta; if (!C) return;
      sh.uniforms.uEnW = C.U.P;   // (x: the water on the road, 0..1: js/render-cesta.js step)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uEnW;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= ( 1.0 - ' + WET_ICE + ' * uEnW.x ) / ( 1.0 - 0.36 * uEnW.x );');
    };
    m.customProgramCacheKey = function () { return key.call(this) + '|enWet'; };   // (its own program: no other road gets this shader)
  }

  World.ext.envalira = (scene, tex, opts) => API.extThen(World.ext.rbring(scene, tex, opts), (out) => {   // (the shared builder: js/world-rbring.js, a generator)
    if (out) {
      if (out.matV) out.matV.userData.vzm = true;
      for (const g of [out.root, out.ground]) if (g && g.traverse) g.traverse((o) => { if (o.isMesh && o.material && (o.material === out.matV || o.material === GROUND) && o.geometry.attributes.color) o.geometry.attributes.color.noSeason = true; });   // (winter as built: the season's recolouring, js/render.js, would lay its blue-white over every plain grey: the asphalt, the concrete, the trodden snow)
      if (out.root && out.root.traverse) { let L = null; out.root.traverse((o) => { const c = o.isMesh && o.material && !o.material.map && o.geometry.attributes.color; if (!c || L && o.material !== L || !L && !(Math.abs(c.getX(0) - 0.94) < 0.004 && Math.abs(c.getY(0) - 0.94) < 0.004 && Math.abs(c.getZ(0) - 0.9) < 0.004)) return; L = o.material; c.noSeason = true; }); }   // (the white lines along the ice stay white too, the user's choice V4 = A)
      if (GROUND) { GROUND.color.setRGB(1, 1, 1); GROUND = null; }   // (white: the builder's tint from the land cover is the meadow's)
      if (TOPS.length) out.floodMasts = TOPS.slice();   // (at night these masts glow, no others are added; the pools of light on the ice stay)
      out.forceSeason = 'winter';   // (snow all year: js/render.js seasonWorld)
      if (out.asphaltMat && out.asphaltMat.color) { const t = iceTex(); if (out.ownTex) out.ownTex.push(t); out.asphaltMat.map = t; out.asphaltMat.userData.wear = true; wetIce(out.asphaltMat); }   // (wear: darker in the rain and the sun's glint on it, as the asphalt: js/render.js)
      if (out.asphaltMat && out.asphaltMat.color) out.asphaltMat.color.setRGB(ICE[0], ICE[1], ICE[2]);
      if (out.root && API.T.rl) out.root.add(scratches(API.T, (t) => { if (out.ownTex) out.ownTex.push(t); return t; }));
    }
    return out;
  });
})();
