/* =========================================================================
   WORLD — Tianmen (theme 'tianmen'): its own builder (World.ext.tianmen), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  /* the measured plants and ground (js/world-rastje.js, MERITVE: what the numbers are; the frame of js/geo.js, 0.85 with no shift, the best within 60 m; its built-up land, under 20 cells, has no colour and takes Rio do
     Rastro's concrete, which no ground of its uses) */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.tianmen) {
    World.rastje.MERITVE.tianmen = { podnebje: 'Cfa', lat: 29.06208, lon: 110.480365, delez: { drevesa: 0.847, trava: 0.139, pozidano: 0.002 },
      barva: { drevesa: 0x374539, trava: 0x566255, pozidano: 0x5a574c }, drevesa: ['listavec', 'bor', 'bambus'] };
  }
  const API = World.api;
  const {
    CAN, Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caH, caProps, caTileOn, clamp, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl, gable,
    ico, lerp, ouCutMat, ouRod, pkGroundMat, rng, rock, rpHash, sstep, valueNoise2, vary, vrDist, vrFar, vrGritTex, vrLC, vrLCf, vrNear, vrPrep
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ================= TIANMEN (theme 'tianmen') =================
     The upper half of the road of 99 bends up Tianmen Mountain above Zhangjiajie (China), from bend 54 (~731 m) to the square below
     Tianmen Cave (~1,214 m): hairpins stacked up the cliffs of a steep limestone mountain in thick subtropical forest (evergreen
     broadleaves, pines, bamboo, shrubs on the ledges), grey rock faces streaked dark by the rain, mist and low cloud in the valley.
     Built on Vršič's corridor with Los Caracoles' terrain (vrPrep, caH: the road's blend near it, the real terrain farther out), with its own
     look: the ground (tmCol), the plants, concrete retaining walls under the legs, guardrails, white-and-black concrete blocks round the
     hairpins, a blue sign with the number before every bend (the character for "bend" drawn as strokes into the texture: no font needed),
     the loop's bridge over its own road (bend 90: Track.cross), the 999 steps up to the cave and the cave itself, a great arch through the
     wall of the mountain with the sky behind it, a cable car over the hairpins, the far mountains and the town down in the valley, the tour
     buses at both ends. Only place names: no operator, no tickets, no adverts, no names of events. */
  let TMS = null;   // the footway along the cliff (def.stena, tmStena): its points every ~4 m and the deck's heights; tmH cuts its ledge into the slope
  let TMC = null;   // the cave and its steps (buildTianmen): tmH cuts the ground through the arch and levels it under the steps
  function tmH(x, z) {   // terrain height: Los Caracoles' (caH), the floor through the cave and down behind it, the slope of the steps
    let h = caH(x, z); const ddK = CAN.i >= 0 ? CAN.dd : 999;
    if (ddK > 58) {   // the cliffs (Realizem G, teren po meri): the public 30 m model smooths the limestone walls into even slopes; where it is steeper
      // than 0.6 (as def.echo's rock) and past the 60 m band by the road (there WorldCover has 1.2 % bare rock: the forest's slope, untouched)
      // the slope breaks into the karst's steps, short near-vertical walls and the ledges between them where the trees hold, the same height on average
      const D = API.vrDem, s = Math.hypot(D(x + 15, z) - D(x - 15, z), D(x, z + 15) - D(x, z - 15)) / 30, k = sstep(0.6, 0.85, s) * sstep(58, 85, ddK);
      if (k > 0) { const P = API.VR, B = 28, t = (h + (P.n2(x * 0.7, z * 0.7) - 0.5) * 16) / B, f = t - Math.floor(t);
        h = Math.min(h + k * ((f < 0.78 ? f / 0.78 * 0.22 : 0.22 + (f - 0.78) / 0.22 * 0.78) - f + 0.28) * B, CAN.i >= 0 ? CAN.env : 1e9); }
    }
    if (TMS && x > TMS.x0 && x < TMS.x1 && z > TMS.z0 && z < TMS.z1) {   // (the ledge: cut down to the deck, never filled up to it)
      let b = 1e9, y = 0; for (const p of TMS.p) { const q = (p[0] - x) * (p[0] - x) + (p[1] - z) * (p[1] - z); if (q < b) { b = q; y = p[2]; } }
      b = Math.sqrt(b); if (h > y - 0.6) h = lerp(h, y - 0.6, sstep(14, 7, b));
    }
    const C = TMC; if (!C) return h;
    const dx = x - C.x, dz = z - C.z, a = dx * C.ux + dz * C.uz, l = Math.abs(dz * C.ux - dx * C.uz);
    if (a > -8 && l < C.w / 2 + 26) h = lerp(h, Math.min(h, C.y - 0.4 - Math.max(0, a - C.d) * 0.6), sstep(C.w / 2 + 26, C.w / 2 - 2, l) * sstep(-8, 4, a));
    const S = C.st, ex = x - S.x0, ez = z - S.z0, al = ex * S.ux + ez * S.uz, q = Math.abs(ez * S.ux - ex * S.uz);
    if (al > -10 && al < S.L + 10 && q < 16) h = lerp(h, S.y0 + (S.y1 - S.y0) * clamp(al / S.L, 0, 1) - 0.35, sstep(16, 5, q) * sstep(-10, 0, al) * sstep(S.L + 10, S.L, al));
    return h;
  }
  function tmStena(L) {   // the cliff footway's deck: OpenStreetMap's line every ~4 m [x, z, y], on the public model's heights, evened out over ~40 m
    if (!L || L.length < 4) return null;
    const p = []; for (let k = 0; k + 3 < L.length; k += 2) { const n = Math.max(1, Math.round(Math.hypot(L[k + 2] - L[k], L[k + 3] - L[k + 1]) / 4)); for (let i = k ? 1 : 0; i <= n; i++) p.push([lerp(L[k], L[k + 2], i / n), lerp(L[k + 1], L[k + 3], i / n)]); }
    const h = p.map(q => API.vrDem(q[0], q[1])), X = p.map(q => q[0]), Z = p.map(q => q[1]);
    p.forEach((q, i) => { let s = 0, w = 0; for (let j = Math.max(0, i - 5); j <= Math.min(p.length - 1, i + 5); j++) { const k = 6 - Math.abs(j - i); s += h[j] * k; w += k; } q.push(s / w + 0.6); });
    return { p, x0: Math.min(...X) - 15, x1: Math.max(...X) + 15, z0: Math.min(...Z) - 15, z1: Math.max(...Z) + 15 };
  }
  function tmGH(i, j) {   // terrain height at grid vertex (i, j), computed once (VR.G)
    const G = API.VR.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i; let h = G.h[k];
    if (h !== h) { h = tmH(G.x0 + i * VRC, G.z0 + j * VRC); if (T.def.prostDoOgraje) h = API.vrClear(G.x0 + i * VRC, G.z0 + j * VRC, h); G.h[k] = h; G.dd[k] = CAN.i >= 0 ? CAN.dd : 999; }   // (def.prostDoOgraje: js/world-vrsic.js vrClear)
    return h;
  }
  function tmGround(x, z) {   // height of the terrain mesh surface (the same two triangles per cell as the tiles)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (u + v <= 1) { const a = tmGH(i, j); return a + u * (tmGH(i + 1, j) - a) + v * (tmGH(i, j + 1) - a); }
    const d = tmGH(i + 1, j + 1); return d + (1 - u) * (tmGH(i, j + 1) - d) + (1 - v) * (tmGH(i + 1, j) - d);
  }
  function tmGround0(x, z) {   // the same surface before def.prostDoOgraje's clearing (vrClear): the race day's barriers behind the hairpins' blocks keep their height
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    const H = (i, j) => tmH(G.x0 + i * VRC, G.z0 + j * VRC);
    if (u + v <= 1) { const a = H(i, j); return a + u * (H(i + 1, j) - a) + v * (H(i, j + 1) - a); }
    const d = H(i + 1, j + 1); return d + (1 - u) * (H(i, j + 1) - d) + (1 - v) * (H(i + 1, j) - d);
  }
  function tmSlope(x, z) { const a = tmGround(x - 2.5, z), b = tmGround(x + 2.5, z), c = tmGround(x, z - 2.5), d = tmGround(x, z + 2.5); return Math.hypot(b - a, d - c) / 5; }
  const TMCOL = [0, 0, 0];
  let TMT = null;   // the measured hue's multiplier for what grows on the ground (World.rastje.tla, Realizem G); null: the game's own colours, to the number
  function tmCol(x, z, h, ny, dd, sx, sz) {   // ground colour (times the grey grit map): the dark forest floor (lc 0), greener scrub and grass (lc 1), the
    // limestone on the steep faces (pale grey, streaked dark down the fall line where the rain runs, rusty stains, moss in the cracks), bare
    // rock (lc 2), concrete where it is built up (lc 3), a trodden verge of grit by the road
    const P = API.VR, m = P.c1(x, z), q = P.c2(x, z), f = P.n4(x, z);
    const sh = vrLCf(x, z, 1), bare = vrLCf(x, z, 2), built = vrLCf(x, z, 3), fld = vrLCf(x, z, 4);
    let R = 0.25, G = 0.31, B = 0.17;
    R = lerp(R, 0.37, sh * 0.8); G = lerp(G, 0.43, sh * 0.8); B = lerp(B, 0.22, sh * 0.8);
    R = lerp(R, 0.47, fld * 0.7); G = lerp(G, 0.5, fld * 0.7); B = lerp(B, 0.27, fld * 0.7);
    const lit = sstep(0.55, 0.85, m) * 0.6; R = lerp(R, 0.34, lit * 0.5); G = lerp(G, 0.37, lit * 0.5); B = lerp(B, 0.19, lit * 0.5);   // (the litter of leaves, browner)
    R += (f - 0.5) * 0.07; G += (f - 0.5) * 0.08; B += (f - 0.5) * 0.05;
    const fo = vrLCf(x, z, 0), ou = sstep(3, 10, dd), cl = sstep(0.78, 0.5, ny);   // (cl: the steep faces) the forest (Realizem G: in WorldCover it is dense right down to the road, 85 % of the 8-60 m band; the trees
    if (fo > 0) {   // by the road are thinned, World.js THIN): beyond the barrier its ground reads as the crowns seen from the road (dark, mottled, the gaps darker
      // still); inside the barrier, on the shoulder, as the shaded undergrowth under them (ferns and shrubs, flecks of sun), the grit thinner
      const cr = sstep(0.3, 0.72, P.c6(x + (h || 0) * 0.8 * cl, z - (h || 0) * 0.6 * cl))   // (on a steep face the crowns follow the height, not squeezed)
         * (0.75 + 0.25 * f), cf = fo * (0.85 * ou + 0.8 * (1 - ou));
      const r = lerp(lerp(0.14, 0.21, cr), lerp(0.12, 0.21, cr), ou), g = lerp(lerp(0.2, 0.28, cr), lerp(0.17, 0.29, cr), ou), b = lerp(lerp(0.1, 0.14, cr), lerp(0.11, 0.17, cr), ou);
      R = lerp(R, r, cf); G = lerp(G, g, cf); B = lerp(B, b, cf);
    }
    if (TMT) { R *= TMT[0]; G *= TMT[1]; B *= TMT[2]; }   // (the measured hue: what grows, not the rock, the concrete and the grit below)
    // the rock: the bare ground, and the steep faces. Measured (Realizem G, teren): WorldCover has 1.2 % bare rock 8-60 m from the road, the
    // steep faces between the legs are 48 % of that band, so where it grows (forest, scrub) a steep face keeps its plants and only the
    // near-vertical walls show the limestone, in patches (c4) where the trees cannot hold; the game's own look (TMT null) rocks every steep face
    const st = Math.max(cl * (TMT ? lerp(1, sstep(0.32, 0.14, ny) * sstep(0.45, 0.62, P.c4(x, z)), 1 - bare) : 1), bare * 0.8,
      sstep(58, 85, dd) * sstep(0.5, 0.36, ny) * 0.92);   // (past the 60 m band the karst's walls (tmH) are bare: no tree holds on them, the ledges keep the forest)
    if (st > 0) {
      const hz = Math.hypot(sx || 0, sz || 0) || 1, u = (z * (sx || 0) - x * (sz || 0)) / hz, streak = 0.5 + 0.5 * Math.sin(u * 0.31 + P.c5(x, z) * 7 + P.n2(x * 0.6, z * 0.6) * 5);
      let r = 0.68, g = 0.67, b = 0.63; const k = 0.78 + 0.26 * streak * streak; r *= k; g *= k; b *= k;
      const rust = sstep(0.62, 0.85, q) * 0.5; r = lerp(r, 0.62, rust); g = lerp(g, 0.52, rust); b = lerp(b, 0.42, rust);
      const moss = sstep(0.55, 0.8, P.c3(x, z)) * 0.55; r = lerp(r, 0.36, moss); g = lerp(g, 0.42, moss); b = lerp(b, 0.25, moss);
      R = lerp(R, r, st); G = lerp(G, g, st); B = lerp(B, b, st);
    }
    R = lerp(R, 0.6, built * 0.6); G = lerp(G, 0.59, built * 0.6); B = lerp(B, 0.56, built * 0.6);
    if (dd < 4) { const t = sstep(4, 0.5, dd) * 0.62; R = lerp(R, 0.36, t); G = lerp(G, 0.37, t); B = lerp(B, 0.27, t); }   // (the verge's damp dark earth under the forest)
    TMCOL[0] = R; TMCOL[1] = G; TMCOL[2] = B; return TMCOL;
  }
  function tmGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in tmTileGeo)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = tmGH(ii, jj);
      const nx = -(tmGH(ii + 1, jj) - tmGH(ii - 1, jj)) / (2 * VRC), nz = -(tmGH(ii, jj + 1) - tmGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = tmCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, G.dd[jj * G.nx + ii], nx / l, nz / l);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function tmTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by tmCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = tmGH(i, j);
      let nx = -(tmGH(i + st, j) - tmGH(i - st, j)) / (2 * VRC * st), nz = -(tmGH(i, j + st) - tmGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = tmCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)], nx, nz); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? caTileOn(a, b) : 0);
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
  // the character for "bend" (弯), drawn as strokes in a 100 x 100 box: the dot and the bar on top, the two short strokes between the two
  // downstrokes, below them the bow (弓) with its hook; the signs never need a Chinese font
  const TM_WAN = [[[50, 4], [55, 13]], [[12, 21], [88, 21]], [[37, 27], [37, 45]], [[63, 27], [63, 45]], [[24, 30], [15, 43]], [[76, 30], [86, 42]],
    [[24, 52], [74, 52], [72, 64]], [[30, 64], [72, 64]], [[30, 64], [27, 78], [78, 78], [75, 95], [62, 91]]];
  function tmGlyph(x, cx, cy, sz, col, lw) { x.strokeStyle = col; x.lineWidth = lw * sz / 100; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const s of TM_WAN) { x.beginPath(); s.forEach(([u, v], k) => { const px = cx + (u - 50) * sz / 100, py = cy + (v - 50) * sz / 100; if (k) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke(); } }
  let tmATex = null, tmAKey = '', tmA2Tex = null, tmA2Key = '';   // (the board atlases, made once and reused by every build of the road)
  function tmAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): START, FINISH, CP1-CP4 with the altitude, the place board at the top, the race's banner
    const key = cps.join('|') + '|' + finA; if (tmATex && tmAKey === key) return tmATex;
    if (tmATex) tmATex.dispose(); tmAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#9c1c1c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(282, 142, 460, 100); txt('FINISH', 512, 196, 92, '#111', 440);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#1e4fa0'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#2f4a3a'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#eef0e8'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('TIANMEN', 512, 812, 58, '#f3f2ea', 900); txt(finA, 512, 862, 46, '#f3f2ea', 900);
    x.fillStyle = '#b3201c'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#f2c84b'; x.fillRect(0, 900, 1024, 6); x.fillRect(0, 1014, 1024, 6);
    txt('99', 430, 962, 104, '#f2c84b', 300); tmGlyph(x, 600, 960, 92, '#f2c84b', 13);   // (the banner: "99 bends")
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (tmATex = t);
  }
  function tmAtlas2(curves) {   // the small signs: rows 0-5, the bends' numbers (8 a row, 128 x 128: a blue board, the number and 弯, as on the real road), two
    // chevrons in the last two cells of row 5; rows 6-7, the bus boards and the arrows of the steps (two a row, 512 x 128)
    const key = curves.map(c => c[3]).join(','); if (tmA2Tex && tmA2Key === key) return tmA2Tex;
    if (tmA2Tex) tmA2Tex.dispose(); tmA2Key = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    curves.slice(0, 46).forEach((cv, k) => { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128;
      x.fillStyle = '#f2f2ee'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#1e4fa0'; x.fillRect(x0 + 6, y0 + 6, 116, 116);
      txt(String(cv[3]), x0 + 50, y0 + 66, 60, '#f6f6f2', 80); tmGlyph(x, x0 + 102, y0 + 66, 34, '#f6f6f2', 12); });
    for (const [k, dir] of [[46, 1], [47, -1]]) {   // the chevrons: white arrows on blue, pointing the way the road turns
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#1e4fa0'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f6f2';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    const boards = [['TIANMEN', '#2f4a3a'], ['ZHANGJIAJIE  ↓', '#1e4fa0'], ['999  ↑', '#2f4a3a'], ['P', '#1e4fa0']];
    boards.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 768 + Math.floor(k / 2) * 128;
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = '#f2f2ee'; x.lineWidth = 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112); txt(n, x0 + 256, y0 + 66, 54, '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (tmA2Tex = t);
  }
  // ico()'s smooth lump (ROCK_SMOOTH) as an octahedron (8 faces for 20) at the same spot, size and shade, the same 12 draws of R: the far plants (tmFarLod)
  const OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], OCT_F = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  function tmOct(g, cx, cy, cz, r, sy, col, R, jit) {
    const ks = []; for (let q = 0; q < 12; q++) ks.push(1 + (R() - 0.5) * jit);
    const vs = OCT_V.map((v, q) => [cx + v[0] * r * ks[q * 2], cy + v[1] * r * sy * ks[q * 2], cz + v[2] * r * ks[q * 2]]), inn = [cx, cy, cz];
    const sc = (p) => { const k = 0.82 + 0.3 * ((p[1] - cy) / (r * sy) * 0.5 + 0.5); return [col[0] * k, col[1] * k, col[2] * k]; };
    const nn = (p) => { const x = (p[0] - cx) / r, y = (p[1] - cy) / (r * sy * sy), z = (p[2] - cz) / r, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    for (const f of OCT_F) { const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]]; g.triON(a, b, c, nn(a), nn(b), nn(c), inn, sc(a), sc(b), sc(c)); }
  }
  // NIZKA (the phones): a chunk of trees, bamboo or shrubs none of whose plants is within TM_FAR (m) of the camera drawn with the lighter shape
  // (tmPlantGeo(kind, true)); its geometry's buffers swapped in place every frame (dyn.afterCam): no new mesh, the shadow copy as it was
  const TM_FAR = [90, 90, 60, 60];
  // The roadside patches (js/world-chase-bt24.js verge, in the meshes 'rob') take each corner's height from the road sample nearest to it. Where the
  // legs lie stacked (before and round the loop, ~3140-3320 m) an upper leg's axis is nearer to some corners than the patch's own leg, so those
  // corners stood on the upper leg, 10-16 m up, and the patch hung over the retaining wall as a dark green sheet. Such a corner is laid back on its
  // own leg's verge (verge's own profile there), so the patch ends at the wall's foot. A patch is a fan round its middle (World's soil: the middle
  // first in every triangle, on its own leg); nothing else in those meshes spans 6 m of height from a corner on the road's level. Heights only.
  function tmRobLevel(root) {
    const w = T.w, N = T.px.length, win = Math.ceil(12 / T.ds); let n = 0;
    root.traverse(m => {
      const g = m.isMesh && m.userData.rob ? m.geometry : null, P = g && !g.index ? g.attributes.position : null; if (!P) return;
      const a = P.array, nr = g.attributes.normal; let ch = false;
      for (let k = 0; k + 8 < a.length; k += 9) {
        const cy = a[k + 1]; if (Math.abs(a[k + 4] - cy) < 6 && Math.abs(a[k + 7] - cy) < 6) continue;
        const i0 = vrNear(a[k], a[k + 2]).i; if (i0 < 0 || Math.abs(cy - T.hy[i0]) > 0.3) continue;   // (not a patch's middle on its own leg)
        for (const v of [k + 3, k + 6]) {
          if (Math.abs(a[v + 1] - cy) < 6) continue;
          const x = a[v], z = a[v + 2]; let j = i0, bd = 1e9;
          for (let q = Math.max(0, i0 - win); q <= Math.min(N - 1, i0 + win); q++) { const d = (x - T.px[q]) * (x - T.px[q]) + (z - T.pz[q]) * (z - T.pz[q]); if (d < bd) { bd = d; j = q; } }
          const lat = (x - T.px[j]) * T.nx[j] + (z - T.pz[j]) * T.nz[j], lip = Math.max(w + 1.1, (lat > 0 ? T.br[j] : T.bl[j]) - 0.7);
          a[v + 1] = T.hy[j] - 0.02 - 0.1 * clamp((Math.abs(lat) - (w + 0.5)) / Math.max(0.3, lip - (w + 0.5)), 0, 1) + 0.05; n++;
        }
        if (nr) {   // (the triangle's own normal again, upward as the patch lies)
          const ux = a[k + 3] - a[k], uy = a[k + 4] - cy, uz = a[k + 5] - a[k + 2], vx = a[k + 6] - a[k], vy = a[k + 7] - cy, vz = a[k + 8] - a[k + 2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = (ny < 0 ? -1 : 1) * (Math.hypot(nx, ny, nz) || 1); nx /= l; ny /= l; nz /= l;
          for (let q = 0; q < 3; q++) nr.setXYZ(k / 3 + q, nx, ny, nz);
        }
        ch = true;
      }
      if (ch) { P.needsUpdate = true; if (nr) nr.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); }
    });
    return n;
  }
  // def.bankina: the flat patches (js/world-chase-bt24.js: moss, leaves, earth) whose middle lies on the paved strip are left out: there the shoulder is
  // clean grey (the choice of 23. 12. 2026, »manj krp«); past the strip they lie on the forest floor as before. The streaks by the asphalt's edge stay
  function tmRobClean(root) {
    const w = T.w, lim = w + T.def.bankina + 0.45; let n = 0;
    root.traverse(m => {
      const g = m.isMesh && m.userData.rob ? m.geometry : null, P = g && !g.index ? g.attributes.position : null; if (!P) return;
      const a = P.array, keep = [];
      for (let k = 0; k + 8 < a.length; k += 9) { let out = false;
        if (Math.max(a[k + 1], a[k + 4], a[k + 7]) - Math.min(a[k + 1], a[k + 4], a[k + 7]) < 0.12) { const q = vrNear(a[k], a[k + 2]), d = Math.abs(q.lat); out = q.i >= 0 && q.dd <= 0 && d > w + 0.85 && d < lim && Math.abs(a[k + 1] - T.hy[q.i]) < 0.3; }
        if (out) n++; else keep.push(k / 3); }
      if (keep.length * 9 === a.length || !keep.length) return;
      for (const nm of Object.keys(g.attributes)) { const A = g.attributes[nm], z = A.itemSize, b = new A.array.constructor(keep.length * 3 * z); keep.forEach((v, q) => b.set(A.array.subarray(v * z, (v + 3) * z), q * 3 * z)); g.setAttribute(nm, new THREE.BufferAttribute(b, z, A.normalized)); }
      g.computeBoundingBox(); g.computeBoundingSphere();
    });
    return n;
  }
  // (25. 12. 2026) a bamboo cane's leaves (before one smooth lump at its tip): narrow blades in tufts along the cane's upper part, drooping outward
  function tmBambus(g, bx, bz, tx, hh, tz, col, R, n) {
    for (let k = 0; k < n; k++) {
      const f = 0.45 + 0.55 * (k + R() * 0.6) / n, a = k * 2.4 + R(), c = Math.cos(a), s = Math.sin(a), L = 0.13 + 0.1 * (1 - f) + R() * 0.05, wd = 0.028 + R() * 0.014, b = 0.75 + 0.4 * f + R() * 0.12;
      const x = lerp(bx, tx, f), z = lerp(bz, tz, f), y = hh * f, nn = [c * 0.4, 0.9, s * 0.4], K = (q) => [col[0] * q, col[1] * q, col[2] * q];
      const A = [x, y, z], B = [x + c * L * 0.5 - s * wd, y + 0.015, z + s * L * 0.5 + c * wd], D = [x + c * L * 0.5 + s * wd, y + 0.015, z + s * L * 0.5 - c * wd], E = [x + c * L, y - 0.06 - R() * 0.05, z + s * L], inn = [x, y - 1, z];
      g.triON(A, B, D, nn, nn, nn, inn, K(0.7 * b), K(b), K(b)); g.triON(B, E, D, nn, nn, nn, inn, K(b), K(1.15 * b), K(b));
    }
  }
  // (25. 12. 2026) the roadside patches (World's soil, js/world-chase-bt6.js, in every edge file) with an edge that thins out to nothing, as js/world-cusco.js
  // has them, not flat polygons with sharp sides: the same places, sizes and random numbers, the colour drawn a little to the forest floor's
  function tmKrpe(root, cut) {
    const B = API.chaseBt, map = new Map(), TILE = 512; if (!B) return () => {};
    const was = B.mehka;
    B.mehka = (ctr, P, col) => {
      const key = Math.floor(ctr[0] / TILE) + ',' + Math.floor(ctr[2] / TILE); let g = map.get(key); if (!g) map.set(key, g = new API.GB(true, true));
      const c = [0, 1, 2].map(k => lerp(col[k], [0.27, 0.29, 0.17][k], 0.45)), C = [c[0], c[1], c[2], 0.75], E = [c[0], c[1], c[2], 0], uv = (p) => [p[0] / 3, p[2] / 3];
      for (let q = 0; q < P.length; q++) { const a = P[q], b = P[(q + 1) % P.length]; g.triUp(ctr, a, b, [C, E, E], [uv(ctr), uv(a), uv(b)]); }
    };
    return () => {
      B.mehka = was; if (!map.size) return;
      const mat = ouCutMat(new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), cut), grp = new THREE.Group();
      for (const g of map.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.renderOrder = 1; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'rob'; m.userData.rob = m.userData.lj = true; grp.add(m); }
      root.add(grp);
    };
  }
  // (25. 12. 2026) the low shrubs and tufts of those files are smooth cones of six and five sides (cushion, tuft), read from the chase camera as little tents. Each one of them,
  // the triangles in a row round one tip over a level foot, becomes a clump of leaves at the same place, of the same width, height and colour
  // (26. 12. 2026) the undergrowth's green: ferns and roadside clumps came out a loud yellow-green among trees of the measured hue. Drawn towards the
  // measured forest's proportions of red, green and blue (World.rastje.MERITVE.tianmen, drevesa) and a third darker, as leaves in the crowns' shade
  function tmPodrast(c) {
    const M = World.rastje && World.rastje.MERITVE && World.rastje.MERITVE.tianmen, h = M && M.barva.drevesa; if (h == null) return c;
    const o = new THREE.Color(h), m = [o.r, o.g, o.b], l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], q = 0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2];
    return c.map((v, k) => lerp(v, m[k] / q * l, 0.5) * 0.68);
  }
  function tmRobGrm(root) {
    const hi = API.LOD.tier > 0, nLeaf = [hi ? 5 : 2, hi ? 9 : 4]; let n = 0;
    root.traverse(m => {
      const g = m.isMesh && m.userData.rob ? m.geometry : null, P = g && !g.index ? g.attributes.position : null; if (!P || !g.attributes.normal || !g.attributes.color || g.attributes.color.itemSize !== 3) return;
      const a = P.array, C = g.attributes.color.array, at = [], tipOf = (k) => { let t = k; for (const v of [k + 3, k + 6]) if (a[v + 1] > a[t + 1]) t = v; return t; };
      for (let k = 0; k + 8 < a.length;) {
        const t = tipOf(k), y0 = Math.min(a[k + 1], a[k + 4], a[k + 7]); let hit = 0;
        for (const m of [6, 5]) { if (hit || k + m * 9 > a.length) continue; let ok = a[t + 1] - y0 > 0.15 && a[t + 1] - y0 < 1.6, sx = 0, sz = 0;
        for (let q = 0; ok && q < m; q++) { const u = tipOf(k + q * 9); ok = a[u] === a[t] && a[u + 1] === a[t + 1] && a[u + 2] === a[t + 2];
          for (let v = k + q * 9; ok && v < k + q * 9 + 9; v += 3) if (v !== u) { ok = Math.abs(a[v + 1] - y0) < 1e-3; sx += a[v]; sz += a[v + 2]; } }
        if (ok && Math.hypot(sx / m / 2 - a[t], sz / m / 2 - a[t + 2]) < 0.02) hit = m; }   // (upright over its foot's middle)
        if (hit) { const f = k === t ? k + 3 : k; at.push([k / 9, a[t], y0, a[t + 2], Math.hypot(a[f] - a[t], a[f + 2] - a[t + 2]), a[t + 1] - y0, [C[t], C[t + 1], C[t + 2]], hit]); k += hit * 9; } else k += 9;
      }
      if (!at.length) return;
      const b = new GB(!!g.attributes.uv), R = rng(7100 + Math.round(Math.abs(at[0][1] * 7 + at[0][3] * 13)) % 9973), drop = new Set();
      for (const [k, x, y, z, r, h, col, m] of at) { const nl = nLeaf[m - 5]; for (let q = 0; q < m; q++) drop.add(k + q); n++;
        if (m === 6 && col[1] < col[0] * 1.06) { rock(b, x, y + h * 0.35, z, r * 0.85, h * 0.8, r * 0.65, R() * TAU, col.map(v => v * 0.8), R, 0.35, null, 5); continue; }   // (js/world-chase-bt86.js's limestone among them: a small angular stone)
        const lc = tmPodrast(col);
        for (let q = 0; q < nl; q++) {   // (each leaf spray two triangles from the clump's middle outward, the outer ones lower)
          const w = q / nl, A = q * 2.4 + R() * 0.8, c = Math.cos(A), s = Math.sin(A), L = r * (0.45 + 0.6 * w + R() * 0.15), top = y + h * (1.05 - 0.55 * w) * (0.85 + R() * 0.3), wd = r * (0.3 + R() * 0.16), v = 0.8 + R() * 0.35, K = (e) => lc.map(o => o * e * v);
          const p0 = [x + c * r * 0.08, y, z + s * r * 0.08], p1 = [x + c * L * 0.62 - s * wd, top, z + s * L * 0.62 + c * wd], p2 = [x + c * L * 0.62 + s * wd, top - h * 0.08, z + s * L * 0.62 - c * wd], p3 = [x + c * L * 1.2, top - h * 0.16, z + s * L * 1.2], nn = [c * 0.45, 0.89, s * 0.45], inn = [x, y - 1, z];
          b.triON(p0, p1, p2, nn, nn, nn, inn, K(0.45), K(0.95), K(0.9)); b.triON(p1, p3, p2, nn, nn, nn, inn, K(0.95), K(1.12), K(0.9)); } }
      const G2 = b.geometry(), keep = []; for (let k = 0; k * 9 + 8 < a.length; k++) if (!drop.has(k)) keep.push(k);
      for (const nm of Object.keys(g.attributes)) { const A = g.attributes[nm], B2 = G2.attributes[nm], z = A.itemSize; if (!B2) { console.error('tmRobGrm:', nm); return; }
        const o = new A.array.constructor(keep.length * 3 * z + B2.array.length); keep.forEach((v, q) => o.set(A.array.subarray(v * 3 * z, (v + 1) * 3 * z), q * 3 * z)); o.set(B2.array, keep.length * 3 * z); g.setAttribute(nm, new THREE.BufferAttribute(o, z, A.normalized)); }
      g.computeBoundingBox(); g.computeBoundingSphere();
    });
    return n;
  }
  function tmFarLod(root, pk, out) {
    if (API.LOD.tier !== 0) return 0;
    const L = [], lt = out.rastje && out.rastje.drevesa;   // (lt: the measured hue's multiplier; the lighter shape's leaves take it too, World.rastje.listje: the green vertices)
    pk.slice(0, 4).forEach((t, kind) => {
      const pos = t.base.attributes.position; let lg = null;
      for (const m of root.children) {
        if (!m.isInstancedMesh || m.geometry.attributes.position !== pos) continue;
        if (!lg) { lg = API.ownRnd(() => tmPlantGeo(kind, true)); const ca = lt && lg.attributes.color;
          if (ca) for (let k = 0, a = ca.array; k < a.length; k += ca.itemSize) if (a[k + 1] > a[k]) { a[k] *= lt[0]; a[k + 1] *= lt[1]; a[k + 2] *= lt[2]; } }
        if (Object.keys(lg.attributes).sort().join() !== Object.keys(m.geometry.attributes).sort().join()) return;
        const g = m.geometry, lo = API.ownRnd(() => new THREE.BufferGeometry());
        for (const k in g.attributes) lo.setAttribute(k, lg.attributes[k]);
        lo.boundingSphere = g.boundingSphere.clone(); if (g.boundingBox) lo.boundingBox = g.boundingBox.clone();
        const e = m.matrix.elements, a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2);
        for (let k = 0; k < m.count; k++) { const x = a[k * 16 + 12], y = a[k * 16 + 13], z = a[k * 16 + 14]; xz[k * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; xz[k * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
        L.push({ m, full: g, lo, xz, d2: TM_FAR[kind] * TM_FAR[kind] });
      }
    });
    if (!L.length) return 0;
    // (the world let go: Render's buildWorld frees each mesh's shape of that moment only; the other one too, else one geometry a mesh stayed on the GPU after every visit)
    L[0].m.addEventListener('dispose', () => { for (const c of L) { c.full.dispose(); c.lo.dispose(); } });
    const prev = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car);
      const cx = cam.position.x, cz = cam.position.z;
      for (const c of L) { const P = c.xz; let near = false;
        for (let k = 0; k < P.length && !near; k += 2) { const dx = P[k] - cx, dz = P[k + 1] - cz; near = dx * dx + dz * dz < c.d2; }
        const g = near ? c.full : c.lo; if (c.m.geometry !== g) c.m.geometry = g; }
    };
    return L.length;
  }
  const TM_FAR_CHUNK = 24;   // (the far mountains' pieces: 24 cells of 96 m, ~2.3 km a side)
  // (25. 12. 2026) a crown of leaf sprays: a dark octahedron inside (so no sky shows through its middle) and n leaning triangles over an
  // ellipsoid's surface, their corners uneven, so the outline is ragged as leaves are, not a ball's; the light of the whole crown (the ellipsoid's
  // normals), each spray its own shade, dark underneath. An icosahedron lump had 60 vertices; here 24 + 3 n. lim: no corner farther from the trunk
  function tmSprays(g, cx, cy, cz, r, sy, col, R, n, size, lim) {
    const inn = [cx, cy, cz], GA = Math.PI * (3 - Math.sqrt(5)), a0 = R() * TAU;
    tmOct(g, cx, cy, cz, r * 0.88, sy, col.map(v => v * 0.62), R, 0.15);
    for (let k = 0; k < n; k++) {
      const y = 1 - (k + 0.5) / n * 1.8, h = Math.sqrt(1 - y * y), a = a0 + k * GA + (R() - 0.5) * 0.5, d = [Math.cos(a) * h, y, Math.sin(a) * h], e = 0.84 + R() * 0.16;
      const c = [cx + d[0] * r * e, cy + d[1] * r * sy * e, cz + d[2] * r * e], t1 = [-Math.sin(a), 0, Math.cos(a)], t2 = [-d[1] * Math.cos(a), h, -d[1] * Math.sin(a)];
      const p0 = R() * TAU, sh = 0.86 + R() * 0.3, P = [], N = [], K = [];
      for (let q = 0; q < 3; q++) {
        const p = p0 + q * TAU / 3 + (R() - 0.5) * 0.7, m = r * size * (q ? 0.6 + R() * 0.45 : 1.15 + R() * 0.45), u = Math.cos(p) * m, v = Math.sin(p) * m, o = (R() - 0.35) * r * 0.22;
        const X = [c[0] + t1[0] * u + t2[0] * v + d[0] * o, c[1] + (t1[1] * u + t2[1] * v + d[1] * o) * sy, c[2] + t1[2] * u + t2[2] * v + d[2] * o];
        const l = Math.hypot(X[0], X[2]); if (lim && l > lim) { X[0] *= lim / l; X[2] *= lim / l; }
        const nx = X[0] - cx, ny = (X[1] - cy) / sy + r * 0.15, nz = X[2] - cz, nl = Math.hypot(nx, ny, nz) || 1, b = sh * (0.72 + 0.42 * clamp((X[1] - cy) / (r * sy) * 0.5 + 0.5, 0, 1));
        P.push(X); N.push([nx / nl, ny / nl, nz / nl]); K.push([col[0] * b, col[1] * b, col[2] * b]);
      }
      g.triON(P[0], P[1], P[2], N[0], N[1], N[2], inn, K[0], K[1], K[2]);
    }
  }
  // (25. 12. 2026) a clump of ferns and low leaves on the forest floor: n fronds, each two triangles bent over at the middle, rising from the root and
  // leaning outwards, the inner ones steeper, darker at the root (before a single smooth lump, read as a small green tent)
  function tmFern(g, col, R, n) {
    const inn = [0, -0.6, 0];
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + R() * 0.7, u = k / n, L = 0.24 + 0.24 * u + R() * 0.06, h = (0.95 - 0.5 * u) * (0.8 + R() * 0.25), c = Math.cos(a), s = Math.sin(a), wd = 0.09 + R() * 0.05, b = 0.85 + R() * 0.35;
      const A = [c * 0.03, 0, s * 0.03], B = [c * L * 0.6 - s * wd, h * 0.8, s * L * 0.6 + c * wd], D = [c * L * 0.6 + s * wd, h * 0.8, s * L * 0.6 - c * wd], E = [c * L * 1.15, h * 0.72, s * L * 1.15];
      const nB = [c * 0.35, 0.94, s * 0.35], K = (q) => [col[0] * q, col[1] * q, col[2] * q], ka = K(0.5 * b), kb = K(0.95 * b), ke = K(1.12 * b);
      g.triON(A, B, D, nB, nB, nB, inn, ka, kb, kb); g.triON(B, E, D, nB, nB, nB, inn, kb, ke, kb);
    }
  }
  // (25. 12. 2026) a limestone outcrop on the slope (before a seven-sided boulder with flat faces): four rings of nine corners, upright flutes and
  // a set-back at the beds as karst weathers, darker in the flutes and at the foot, moss and grass on its ledges and top; the same place and size
  function tmCrag(g, cx, cy, cz, rx, ry, rz, rot, col, R) {
    const n = 9, c = Math.cos(rot), s = Math.sin(rot), inn = [cx, cy, cz], moss = [0.22, 0.3, 0.14], fl = [], V = [], K = [];
    for (let k = 0; k < n; k++) fl.push(k % 2 ? 0.68 + R() * 0.14 : 0.95 + R() * 0.25);
    [[-0.6, 1.12], [0.1, 0.92], [0.16, 0.7], [0.52, 0.56]].forEach(([y, f], j) => { const row = [], kc = [];
      for (let k = 0; k < n; k++) { const a = (k + (R() - 0.5) * 0.35) / n * TAU, m = f * fl[k] * (0.94 + R() * 0.12), lx = Math.cos(a) * rx * m, lz = Math.sin(a) * rz * m;
        row.push([cx + lx * c - lz * s, cy + ry * (y + (j ? (R() - 0.5) * (j > 2 ? 0.3 : 0.12) : 0)), cz + lx * s + lz * c]);
        const b = (0.7 + 0.1 * j) * (k % 2 ? 0.8 : 1), g0 = j > 1 ? 0.25 + R() * 0.45 : j ? R() * 0.3 : 0.25; kc.push(col.map((v, q) => lerp(v * b, moss[q], g0))); }
      V.push(row); K.push(kc); });
    const nn = (p) => { const x = (p[0] - cx) / rx, y = (p[1] - cy) / ry * 0.8 + 0.15, z = (p[2] - cz) / rz, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const mix = (p, q, w) => { const u = nn(p), fx = q[0] + (u[0] - q[0]) * w, fy = q[1] + (u[1] - q[1]) * w, fz = q[2] + (u[2] - q[2]) * w, l = Math.hypot(fx, fy, fz) || 1; return [fx / l, fy / l, fz / l]; };
    const dv = (u) => [u[0] * 2, u[1] * 2, u[2] * 2];   // (normals of length 2 mark the outcrops in the merged scenery: tmPecKamen makes the attribute 'kamen' of them)
    const tri = (a, b, d, ka, kb, kd) => {   // (the face's own normal, six tenths of the lump's: the joints come from the stone's picture, not from the facets)
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let q = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(q[0], q[1], q[2]) || 1;
      const o = q[0] * (a[0] - cx) + q[1] * (a[1] - cy) + q[2] * (a[2] - cz) < 0 ? -1 : 1; q = q.map(v => v * o / l); g.triON(a, b, d, dv(mix(a, q, 0.6)), dv(mix(b, q, 0.6)), dv(mix(d, q, 0.6)), inn, ka, kb, kd); };
    const top = [cx, cy + ry * 0.56, cz], kt = moss.map((v, q) => lerp(v, col[q], 0.25));
    for (let k = 0; k < n; k++) { const j = (k + 1) % n;
      for (let q = 0; q < 3; q++) { tri(V[q][k], V[q][j], V[q + 1][k], K[q][k], K[q][j], K[q + 1][k]); tri(V[q][j], V[q + 1][j], V[q + 1][k], K[q][j], K[q + 1][j], K[q + 1][k]); }
      tri(V[3][k], V[3][j], top, K[3][k], K[3][j], kt); }
  }
  // the outcrops' vertices (tmCrag: normals of length 2) in the merged scenery: the attribute 'kamen' 1, their normals back to length 1. Only the
  // pieces that have any get it (without it WebGL reads 0: the scenery as it was)
  function tmPecKamen(group) {
    let n = 0;
    group.children.forEach(m => { const N = m.geometry && m.geometry.attributes.normal; if (!N) return; const a = N.array; let k = null;
      for (let i = 0; i < N.count; i++) { const q = i * 3; if (a[q] * a[q] + a[q + 1] * a[q + 1] + a[q + 2] * a[q + 2] < 2.25) continue; a[q] /= 2; a[q + 1] /= 2; a[q + 2] /= 2; (k || (k = new Float32Array(N.count)))[i] = 1; n++; }
      if (k) m.geometry.setAttribute('kamen', new THREE.BufferAttribute(k, 1)); });
    return n;
  }
  function tmPlantGeo(kind, lo) {   // (lo: the lighter far shape, each lump an octahedron: tmFarLod)   // unit plants (height 1; the instances scale and tint them): 0 an evergreen broadleaf tree (a trunk, a crown of soft lumps), 1 a
    // pine (a bare trunk, flat tiers of needles up top), 2 a clump of bamboo (thin canes, feathery tops), 3 a shrub of the ledges, 4 a limestone boulder
    const g = new GB(), R = rng(880 + kind), rs = API.ROCK_SMOOTH, ico = lo ? tmOct : API.ico, fine = API.LOD.tier > 0 ? 2.4 : 1;   // (fine: more, smaller sprays past the phones)
    if (kind === 0) {
      cyl(g, 0, 0, 0, 0.035, 0.45, 5, [0.3, 0.24, 0.18]);
      API.ROCK_SMOOTH = true; const C = [[0.2, 0.33, 0.14], [0.17, 0.3, 0.13], [0.24, 0.37, 0.16]];
      if (lo) { ico(g, 0.04, 0.68, 0.02, 0.34, 0.8, C[0], R, 0.2); ico(g, -0.14, 0.52, -0.08, 0.26, 0.75, C[2], R, 0.22); }
      else { const z = 0.5 / Math.sqrt(fine); tmSprays(g, 0.05, 0.7, 0.03, 0.31, 0.88, C[0], R, Math.round(18 * fine), z, 0.43); tmSprays(g, -0.15, 0.53, -0.09, 0.24, 0.8, C[2], R, Math.round(11 * fine), z * 1.1, 0.43);
        if (fine > 1) tmSprays(g, 0.13, 0.5, -0.12, 0.2, 0.8, C[1], R, 14, z * 1.1, 0.43); }
    } else if (kind === 1) {
      cyl(g, 0, 0, 0, 0.025, 0.7, 5, [0.36, 0.26, 0.2]);
      API.ROCK_SMOOTH = true; const C = [0.16, 0.27, 0.15];
      if (lo) { ico(g, 0, 0.78, 0, 0.27, 0.36, C, R, 0.2); ico(g, 0.06, 0.9, -0.03, 0.18, 0.3, [0.18, 0.3, 0.16], R, 0.2); }
      else { const z = 0.52 / Math.sqrt(fine); tmSprays(g, 0.03, 0.72, 0, 0.26, 0.24, C, R, Math.round(13 * fine), z, 0.3); tmSprays(g, -0.04, 0.84, 0.04, 0.2, 0.26, C, R, Math.round(9 * fine), z * 1.1, 0.3);
        if (fine > 1) tmSprays(g, 0.03, 0.94, -0.02, 0.13, 0.36, [0.18, 0.3, 0.16], R, 12, z * 1.2, 0.3); }
    } else if (kind === 2) {
      const cane = [0.42, 0.52, 0.24], leaf = [0.33, 0.47, 0.18];
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + R() * 0.5, r0 = 0.04 + R() * 0.06, lean = 0.08 + R() * 0.14, hh = 0.75 + R() * 0.25, bx = Math.cos(a) * r0, bz = Math.sin(a) * r0, tx = Math.cos(a) * (r0 + lean), tz = Math.sin(a) * (r0 + lean);
        ouRod(g, [bx, 0, bz], [tx, hh, tz], 0.012, cane, 3);
        API.ROCK_SMOOTH = true; if (lo) ico(g, tx * 1.2, hh * 0.86, tz * 1.2, 0.13, 0.9, vary(leaf, R, 0.15), R, 0.3);
        else { const lc = vary(leaf, R, 0.15), nl = fine > 1 ? 13 : 6; tmBambus(g, bx, bz, tx, hh, tz, lc, R, nl); } }
    } else if (kind === 3) {
      API.ROCK_SMOOTH = true; const col = [0.25, 0.36, 0.16];
      if (!lo) { const z = 0.55 / Math.sqrt(fine); tmSprays(g, 0, 0.42, 0, 0.4, 0.85, col, R, Math.round(18 * fine), z); tmSprays(g, 0.28, 0.3, 0.12, 0.28, 0.8, [0.22, 0.33, 0.15], R, Math.round(9 * fine), z * 1.1); tmSprays(g, -0.25, 0.28, -0.15, 0.28, 0.8, [0.28, 0.39, 0.17], R, Math.round(9 * fine), z * 1.1); }
      else { ico(g, 0, 0.42, 0, 0.42, 0.85, col, R, 0.28); ico(g, 0.3, 0.3, 0.14, 0.3, 0.8, [0.22, 0.33, 0.15], R, 0.3); ico(g, -0.26, 0.28, -0.16, 0.3, 0.8, [0.28, 0.39, 0.17], R, 0.3); }
    } else if (kind === 5) { API.ROCK_SMOOTH = true; tmFern(g, [0.24, 0.35, 0.16], R, fine > 1 ? 15 : 10);   // 5 the forest's undergrowth: a clump of ferns (60 vertices on the phones, as the lump before)
    } else { API.ROCK_SMOOTH = false; rock(g, 0, 0.3, 0, 0.6, 0.62, 0.5, 0, [0.66, 0.65, 0.61], R, 0.3); }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // a tour bus of the scenic area (12 m, plain livery, no lettering; x along it, the front at +x): parked at both ends of the road
  function tmBus(g, x, y, z, rot, col) {
    const c = Math.cos(rot), s = Math.sin(rot), K = [0.08, 0.08, 0.09], Gl = [0.13, 0.17, 0.21];
    box(g, x, y + 0.45, z, 12, 2.8, 2.5, rot, col, [0.9, 0.9, 0.9], true);
    box(g, x + c * 0.2, y + 1.75, z + s * 0.2, 11.2, 1.0, 2.52, rot, Gl, null, true);   // the band of windows
    box(g, x + c * 5.98, y + 1.4, z + s * 5.98, 0.08, 1.7, 2.2, rot, Gl, null, true);   // the windscreen
    for (const u of [3.8, -3.6]) for (const v of [-1.15, 1.15]) box(g, x + c * u - s * v, y, z + s * u + c * v, 1.0, 1.0, 0.32, rot, K, null, true);
  }
  function buildTianmen(scene, tex, opts) {
    const R = rng(3911), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: tmGround, camFloor: tmGround, props: [], farClip: true, ownTex: [], dust: [0.6, 0.57, 0.5] };
    TMC = null; TMS = null; vrPrep(); TMS = tmStena(def.stena);
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base;
    P.c1 = valueNoise2(811, 150); P.c2 = valueNoise2(812, 64); P.c3 = valueNoise2(813, 40); P.c4 = valueNoise2(814, 120); P.c5 = valueNoise2(815, 26); P.c6 = valueNoise2(816, 9);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the cave (def.cave: its mouth's foot, the axis into the mountain, the arch's width, height and depth) and the steps up to it from the end of the road
    const CV = def.cave, sp = def.steps.p, ux = Math.cos(CV.ang), uz = Math.sin(CV.ang), mx0 = sp[2], mz0 = sp[3], yE = T.hy[iE];
    const st = { x0: sp[0], z0: sp[1], L: Math.hypot(sp[2] - sp[0], sp[3] - sp[1]), y0: yE + 0.2, y1: CV.y }; st.ux = (sp[2] - sp[0]) / st.L; st.uz = (sp[3] - sp[1]) / st.L;
    TMC = { x: mx0 + ux * 12, z: mz0 + uz * 12, y: CV.y, ux, uz, w: CV.w, d: CV.d, st };
    P.pads.push({ x: mx0 + ux * 4, z: mz0 + uz * 4, r: 16, b: 18, h: CV.y - 0.3 });   // (the terrace at the cave's mouth)
    // the buildings by the road (def.bld: the pavilions at the top), clear of the road
    const blds = [];
    for (const [x, z, L0, W0, ang, hgt] of def.bld || []) { const L = Math.min(L0, 30), W = Math.min(W0, 16); if (L < 2.5 || W < 2.5) continue;
      const c = Math.cos(ang), s = Math.sin(ang); let ok = true; for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const n = vrNear(x + c * u - s * v, z + s * u + c * v); if (n.i >= 0 && n.dd < 2) ok = false; }
      if (ok) blds.push({ x, z, L, W, ang, hgt }); }
    for (const b of blds) { b.pad = { x: b.x, z: b.z, r: Math.hypot(b.L, b.W) / 2 + 1.5, b: 10, h: caH(b.x, b.z) }; P.pads.push(b.pad); }
    // the bus park at the top (beside the road past the finish, where the ground lies nearer the road's height) and the lay-by below the start
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * r, T.pz[i] + T.nz[i] * sd * r) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 14, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(Math.min(sFin + 120, T.len - 30), 15); P.pads.push(padF);
    const padS = padBeside(Math.max(20, sStart - 70), 11); P.pads.push(padS);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (what stands between the camera and the car fades out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots) for the plants and the boulders, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    exclPush(padF.x, padF.z, padF.r + 4); exclPush(padS.x, padS.z, padS.r + 4);
    for (let a = -10; a < st.L + 6; a += 8) exclPush(st.x0 + st.ux * a, st.z0 + st.uz * a, 6);
    out.marks = { cave: [TMC.x, TMC.z], steps: [st.x0, st.z0] };   // (where the landmarks stand: the tests look for them)

    TMT = null;   // (the game's own colours first: World.rastje measures them on the open land 8-60 m from the road, scrub and fields, lc 1 and 4; then the ground's vertex colours take the measured hue)
    if (World.rastje) TMT = World.rastje.tla(def, { lc: (x, z) => { const c = vrLC(x, z); return c === 1 || c === 4 ? 0 : 1; }, dist: vrDist, gcol: tmGCol, x0: P.G.x0, z0: P.G.z0, x1: P.G.x0 + P.G.ntx * VRC * VRT, z1: P.G.z0 + P.G.ntz * VRC * VRT });

    /* ---- terrain tiles ---- */
    let nFar = 0;
    const tMat = pkGroundMat(), SL = API.sled(T, { ground: tmGround, gCol: tmGCol }), grit = () => new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true }), gMat = grit(), bMat = out.bankinaMat = SL ? SL.mat() : grit();   // (bMat: the verge, its forest floor drawn by tmGozdTla)
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(tmTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
      }
    }

    /* ---- the far mountains (def.far: 96 m cells, out to ~5 km): one coarse mesh, forest green, the steep faces grey; under the corridor's
       tiles it sinks out of sight; behind the cave it falls away, so the sky shows through the arch ---- */
    const FD = def.far, fb = atob(FD.b64), farH = (i, j) => FD.lo + fb.charCodeAt(clamp(j, 0, FD.nz - 1) * FD.nx + clamp(i, 0, FD.nx - 1)) * FD.step;
    const farAt = (x, z) => { const gx = clamp((x - FD.x0) / FD.cell, 0, FD.nx - 1.001), gz = clamp((z - FD.z0) / FD.cell, 0, FD.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
      return (farH(i, j) * (1 - u) + farH(i + 1, j) * u) * (1 - v) + (farH(i, j + 1) * (1 - u) + farH(i + 1, j + 1) * u) * v; };
    const inCorr = (x, z) => { const G = P.G, L = VRC * VRT, ti = Math.floor((x - G.x0) / L), tj = Math.floor((z - G.z0) / L); return ti >= 0 && tj >= 0 && ti < G.ntx && tj < G.ntz && caTileOn(ti, tj) > 0; };
    const behind = (x, z) => { const dx = x - TMC.x, dz = z - TMC.z, a = dx * ux + dz * uz, l = Math.abs(dz * ux - dx * uz); return a > TMC.d && l < 90 + a * 0.35; };
    {
      const gs = new Map(), n = FD.nx, Y = new Float32Array(n * FD.nz), C3 = [];   // (in pieces of TM_FAR_CHUNK cells a side: the frustum leaves out those behind the camera)
      for (let j = 0; j < FD.nz; j++) for (let i = 0; i < n; i++) { const x = FD.x0 + i * FD.cell, z = FD.z0 + j * FD.cell; let y = farH(i, j);
        if (inCorr(x, z) || inCorr(x - 50, z) || inCorr(x + 50, z) || inCorr(x, z - 50) || inCorr(x, z + 50)) y -= 45;
        if (behind(x, z)) y = Math.min(y, TMC.y - 80);
        Y[j * n + i] = y; }
      for (let j = 0; j < FD.nz - 1; j++) for (let i = 0; i < n - 1; i++) {
        const x = FD.x0 + i * FD.cell, z = FD.z0 + j * FD.cell; if (inCorr(x + 48, z + 48)) continue;
        const key = Math.floor(i / TM_FAR_CHUNK) + ',' + Math.floor(j / TM_FAR_CHUNK); let g = gs.get(key); if (!g) gs.set(key, g = new GB());
        const a = [x, Y[j * n + i], z], b = [x + FD.cell, Y[j * n + i + 1], z], c = [x + FD.cell, Y[(j + 1) * n + i + 1], z + FD.cell], d = [x, Y[(j + 1) * n + i], z + FD.cell];
        const sl = Math.hypot(b[1] - a[1], d[1] - a[1]) / FD.cell, k = 0.9 + 0.2 * rpHash(i, j), rk = sstep(0.7, 1.3, sl);
        const col = [lerp(0.2, 0.6, rk) * k, lerp(0.29, 0.6, rk) * k, lerp(0.15, 0.56, rk) * k];
        g.quadUp(a, b, c, d, [col, col, col, col]);
      }
      if (gs.size) {   // (one material; made with World's own numbers, then the three names the one mesh drew: the seeded race as it was)
        API.ownRnd(() => { const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
          for (const g of gs.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.matrixAutoUpdate = false; m.userData.daljave = true; root.add(m); } });
        for (let u = 0; u < 3; u++) THREE.MathUtils.generateUUID(); }
      out.farChunks = gs.size;
    }

    /* ---- the road: asphalt with white edge lines and a yellow centre line, a grit shoulder, then the verge out to a ditch past the barrier line,
       up or down onto the ground; where the ground falls away under the road a concrete retaining wall; on the loop's bridge the deck out to its
       parapets (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const onBr = new Uint8Array(N), sw = 0.5, BK = def.bankina ? w + def.bankina : 0, X0 = T.cross[0] || null;
    if (def.loopBridge) for (let s = sStart + def.loopBridge[0]; s <= sStart + def.loopBridge[1]; s += T.ds / 2) onBr[T.idx(s)] = 1;
    // (the short bridge, 23. 12. 2026: the deck is open only over the lower road's corridor, skewed with it (dk, each edge its own); the rest of the span
    // stands on wing walls. loLat: a point's signed distance from the lower road's axis; abA: the abutments' faces, just behind the lower road's low walls)
    const dk = [new Uint8Array(N), new Uint8Array(N)], abA = X0 ? Math.max(T.bl[T.idx(X0.lo * T.ds)], T.br[T.idx(X0.lo * T.ds)]) + 0.6 : 0;
    const nearI = (x, z, c) => { let m = 1e18, b = 0; for (let k = -30; k <= 30; k++) { const j = T.idx((Math.round(c) + k) * T.ds), d = (x - T.px[j]) ** 2 + (z - T.pz[j]) ** 2; if (d < m) { m = d; b = j; } } return b; };
    const loLat = (x, z) => { const j = nearI(x, z, X0.lo); return (x - T.px[j]) * T.nx[j] + (z - T.pz[j]) * T.nz[j]; };
    for (let i = 0; i < N; i++) if (onBr[i]) for (const si of [0, 1]) { const o = (si ? T.br[i] : -T.bl[i]) + (si ? 0.6 : -0.6); dk[si][i] = !X0 || Math.abs(loLat(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o)) < abA ? 1 : 0; }
    const dkP = (bar) => [[w + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (dk[side > 0 ? 1 : 0][i]) return dkP(bar);
      const y = T.hy[i], gAt = (o) => { const q = side * o; return tmGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (gAt(bar + 0.45) < -2.6) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (a retaining wall: its top flush with the verge)
      const p = [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; return SL ? SL.prof(i, side, p) : p; };   // (js/world-sled.js: no ditch and no edge on the barrier's line where no barrier stands)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = 0.8 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.88) k -= 0.04; return [k, k, k * 1.02]; };
      // (the shoulder, 23. 12. 2026: grey and paved, no brown strip. gc: the 0.5 m strip by the edge line keeps the shared gravel texture (the road's
      // broken edge reads its tint from it, js/world-cesta.js), tinted against the texture's brown so it comes out grey; pv: the verge on to the barrier)
      const wht = [0.95, 0.95, 0.92], ylw = [0.95, 0.74, 0.14], gc = [0.86, 1.02, 1.26], pv = def.bankina ? [0.47, 0.485, 0.52] : [0.57, 0.57, 0.55], deck = [0.62, 0.61, 0.58];
      const dkC = [deck, deck, deck, [0.5, 0.49, 0.47], [0.5, 0.49, 0.47]];
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (dk[si][i]) return dkC[k];
          const wl = vp[si][i][2][1] < -2.6; if (wl && (k === 1 || k === 2)) { const q = 0.92 + 0.12 * rpHash(i >> 2, 51 + si); return k === 1 ? [0.72 * q, 0.71 * q, 0.68 * q] : [0.5 * q, 0.5 * q, 0.47 * q]; }   // (the retaining wall's coping, its stained face)
          if (k === 4) return tmGCol(x, z);
          const sl = k === 2 ? tmSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl), c = tmCol(x, z, T.hy[i] + y, 1 / l, Math.max(0, o - bar), 0, 0).slice();
          if (BK && k === 1 && o - 0.05 > BK + 0.9) return c;   // (def.bankina: past the paved strip the forest floor)
          if (k < 2 && !(wl && k)) { const q = 0.94 + 0.1 * rpHash(i >> 3, 57 + si); for (let u = 0; u < 3; u++) c[u] = lerp(c[u], pv[u] * q, 0.85); }   // (paved to the ditch's lip)
          return c; })); } return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // (def.bankina, 25. 12. 2026: the paved shoulder that many metres wide from the asphalt's edge, then within 0.9 m the forest floor's own colour out
      // to the barrier: the forest comes right down to this road (ESA WorldCover, the canopy height maps), the wide bays were one pale concrete apron. The
      // profile is the same: the strip's one face cut along its own plane; bkP: the cuts of sample i, [offset, height, colour], the same four on both ends)
      const bkP = (i, si) => { const side = si ? 1 : -1, q = vp[si][i], [o0, y0] = q[0], [o1, y1] = q[1], bar = side > 0 ? T.br[i] : T.bl[i], wl = q[2][1] < -2.6, e = Math.max(o0, wl ? bar - 0.35 : o1), a = Math.min(e, BK), b = Math.min(e, BK + 0.9), c0 = vc[si][i][0], c1 = vc[si][i][1];
        const at = (o, c) => [o, lerp(y0, y1, clamp((o - o0) / (o1 - o0), 0, 1)), c], fl = (o) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, k = 0.9 + 0.22 * P.n4(x, z); return tmCol(x, z, T.hy[i], 1, 0, 0, 0).map(v => v * k); };
        const g = (o) => o > BK + 0.45 ? fl(o) : c0; return [at(o0, c0), at(a, c0), at(b, g(b)), at(e, wl ? g(e) : c1), at(o1, c1)]; };
      const fuv = (p, i) => [i * T.ds / 10, p[1] / 10];
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gl = new GB(), gs = new GB(true), gv = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          for (const [o0, o1] of [[-(w - 0.25), -(w - 0.4)], [w - 0.4, w - 0.25]]) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [wht, wht, wht, wht]);
          gl.quadUp(Pt(i, -0.08, 0.036), Pt(i, 0.08, 0.036), Pt(j, 0.08, 0.036), Pt(j, -0.08, 0.036), [ylw, ylw, ylw, ylw]);
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, tr = dk[si][i] !== dk[si][j], sc = gc;   // (tr: the deck's last piece, on to the wing wall's first sample; sc: grey on the bridge too, the deck's own colour came out brown under the gravel texture)
            const ci = tr ? dkC : vc[si][i], cj = tr ? dkC : vc[si][j], qi = tr ? dkP(side > 0 ? T.br[i] : T.bl[i]) : vp[si][i], qj = tr ? dkP(side > 0 ? T.br[j] : T.bl[j]) : vp[si][j];
            gs.quadUp(Pt(i, side * w, 0.012), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * w, 0.012), [sc, sc, sc, sc], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (!k && BK && !tr && !dk[si][i]) { const A = bkP(i, si), B = bkP(j, si);
                for (let u = 0; u < 4; u++) { if (A[u + 1][0] - A[u][0] < 0.02 && B[u + 1][0] - B[u][0] < 0.02) continue;
                  const e = [Pt(i, side * A[u][0], A[u][1]), Pt(i, side * A[u + 1][0], A[u + 1][1]), Pt(j, side * B[u + 1][0], B[u + 1][1]), Pt(j, side * B[u][0], B[u][1])]; gv.quadUp(...e, [A[u][2], A[u + 1][2], B[u + 1][2], B[u][2]], e.map(wuv)); }
                continue; }
              if ((k === 1 && (qi[2][1] < -2.6 || qj[2][1] < -2.6)) || ((dk[si][i] || tr) && k === 2)) gv.quadO(a, b, c, d, null, Pt(i, 0, Math.min(qi[2][1], qj[2][1]) * 0.5), [fuv(a, i), fuv(b, i), fuv(c, j), fuv(d, j)], [ci[k], ci[k + 1], cj[k + 1], cj[k]]);   // (the wall's face: out, towards the leg below; fuv: the grit along the road and up the face. wuv, laid flat, has no height: on a face it smeared into vertical streaks)
              else gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
          if (onBr[i] && onBr[j]) { const a = Pt(i, -T.bl[i] - 0.68, -1.4), b = Pt(i, T.br[i] + 0.68, -1.4), c = Pt(j, T.br[j] + 0.68, -1.4), d = Pt(j, -T.bl[j] - 0.68, -1.4); gv.quadO(a, b, c, d, null, Pt(i, 0, 2), [wuv(a), wuv(b), wuv(c), wuv(d)], [deck, deck, deck, deck]); }   // (the deck's underside)
        }
        if (SL) SL.tla(gv, vp, c0, Math.min(c0 + 60, N - 1));
        addM(gr, aMat); addM(gl, lMat); addM(gs, sMat); addM(gv, bMat);
      }
      // chequered start and finish lines, a white line at each checkpoint
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), fac = new Chunks(110, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (fac: the walls with windows; ban: the race's boards, ban2: the signs)
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.86, 0.13, 0.12], [0.95, 0.95, 0.95], [0.98, 0.8, 0.15], [0.2, 0.42, 0.75], [0.95, 0.95, 0.95], [0.12, 0.14, 0.2], [0.86, 0.13, 0.12], [0.3, 0.6, 0.35], [1, 0.55, 0.1], [0.6, 0.62, 0.66]];
    const CR = crowdCtx({ gH: tmGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: () => false, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const qx = tz, qz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - qx * hw, cy + oy, cz + oz - qz * hw], B = [cx + ox + qx * hw, cy + oy, cz + oz + qz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (6 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a board of the second atlas: [v0, v1, u0, u1]
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 11.5, 1.45, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, tmGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const busCols = [[0.94, 0.94, 0.92], [0.24, 0.5, 0.36], [0.92, 0.92, 0.9], [0.2, 0.36, 0.62], [0.95, 0.95, 0.93], [0.64, 0.16, 0.14]];

    /* ---- the pavilions at the top: white walls, grey tiled roofs with upturned eaves ---- */
    let nBld = 0;
    for (const b of blds) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const y = tmGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const H = b.hgt > 2 ? Math.min(b.hgt, 9) : 4.2;
      box(g, b.x, lo - 0.4, b.z, b.L, hi - lo + 0.4 + H, b.W, b.ang, [0.92, 0.91, 0.87], [0.4, 0.3, 0.24], true);
      box(g, b.x, hi + H - 0.1, b.z, b.L + 1.4, 0.3, b.W + 1.4, b.ang, [0.3, 0.31, 0.33], null, true);
      gable(g, b.x, hi + H + 0.2, b.z, b.L + 0.8, b.W + 0.8, Math.min(b.L, b.W) * 0.3, b.ang, [0.28, 0.29, 0.31], [0.92, 0.91, 0.87]);
      CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++;
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp, ground: tmGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- START: gantry with the start lights, the timing hut, the road closed behind it; buses held back in the lay-by ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = tmGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut
      box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.92, 0.9, 0.84], [0.5, 0.3, 0.2], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.4, 3.2, 1.1, T.hd[i], [0.3, 0.31, 0.33], [0.92, 0.9, 0.84]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.4), by = tmGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-2.6, 2.6]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 5.2, 0.65, v0, v1); exclPush(bx, bz, 4); }
      const hh = T.hd[padS.i], c = Math.cos(hh), sn = Math.sin(hh), RB = rng(3931);   // the buses in the lay-by, side by side
      for (let k = 0; k < 2; k++) { const b = (k - 0.5) * 3.6, px = padS.x - sn * b, pz = padS.z + c * b; if (vrNear(px, pz).dd < 1.5) continue; tmBus(scen.get(px, pz), px, tmGround(px, pz), pz, hh, busCols[Math.floor(RB() * busCols.length)]); }
      for (let k = 0; k < 6; k++) { const px = padS.x + (R() - 0.5) * 14, pz = padS.z + (R() - 0.5) * 14; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
    }

    /* ---- the checkpoints: a blue gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.12, 0.3, 0.6]));

    /* ---- FINISH (under the cave): chequered gantry and flags, the TIANMEN board, the bus park with the tour buses, the road's end at the foot of the steps ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      for (const side of [-1, 1]) for (let s = sFin - 28; s < sFin + 12; s += 7) { const [px, pz, ii] = onSide(s, side, 1.2), py = tmGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5, 5, [0.9, 0.9, 0.92]);
        API.flags.add(px + T.tx[ii] * 0.085, py + 4.9, pz + T.tz[ii] * 0.085, T.hd[ii], { chq: [3, 2, [0.08, 0.08, 0.08], [0.96, 0.96, 0.96]] }, 1.65, 1.1, 1); }   // (the chequered cloth waves: js/world-zastave.js)
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 20, sdP, 2.6), sy = tmGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 6, H2 = W2 / 8;   // the TIANMEN board on a plinth, facing the arriving cars
      for (const o of [-2.4, 2.4]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.24, 1.2, 0.24, T.hd[si], [0.32, 0.3, 0.28]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.24, 1.15 + H2 * Math.cos(tl), 0.24, T.hd[si], [0.32, 0.3, 0.28]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.4, 0.6, W2 + 1, T.hd[si], [0.62, 0.61, 0.58], [0.7, 0.69, 0.66]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.1, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 4.5);
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh), RB = rng(3941);
      for (let k = 0; k < 8; k++) { const a = -9 + (k % 4) * 6, b = (k < 4 ? -4.5 : 4.5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 5) continue;
        tmBus(scen.get(px, pz), px, tmGround(px, pz), pz, hh + PI / 2, busCols[Math.floor(RB() * busCols.length)]); }
      { const [bx, bz, bi] = onSide(sFin + 60, -sdP, 1.4), by = tmGround(bx, bz), gb = scen.get(bx, bz), [v0, v1, u0, u1] = board(3);   // the parking board
        box(gb, bx, by - 0.2, bz, 0.1, 2.8, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.9, bz, -T.tx[bi], -T.tz[bi], 2.4, 0.6, v0, v1, u0, u1, ban2); exclPush(bx, bz, 1.5); }
      for (let k = 0; k < 24; k++) { const px = padF.x + (R() - 0.5) * 24, pz = padF.z + (R() - 0.5) * 24; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: a low wall across it, the steps beyond
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.6, 0.8, 1.95, T.hd[iE], [0.8, 0.79, 0.76], [0.86, 0.85, 0.82]); }
    }

    /* ---- the 999 steps from the end of the road up to the cave: pale stone, a handrail each side and one up the middle
       (OpenStreetMap, way 345999260: handrail:left, :right and :center; step_count 890) ---- */
    let nSteps = 0;
    {
      const g = scen.get(st.x0, st.z0), wS = 3.2, stone = [0.74, 0.72, 0.67], riser = [0.56, 0.55, 0.52], qx = -st.uz, qz = st.ux, n = Math.round(st.L / 0.26);
      for (let k = 0; k < n; k++) {
        const a0 = k * st.L / n, a1 = (k + 1) * st.L / n, y0 = st.y0 + (st.y1 - st.y0) * k / n, y1 = st.y0 + (st.y1 - st.y0) * (k + 1) / n, P0 = (a, o, y) => [st.x0 + st.ux * a + qx * o, y, st.z0 + st.uz * a + qz * o];
        const gk = scen.get(st.x0 + st.ux * a0, st.z0 + st.uz * a0);
        gk.quadUp(P0(a0, -wS, y1), P0(a0, wS, y1), P0(a1, wS, y1), P0(a1, -wS, y1), [stone, stone, stone, stone]);
        gk.quadO(P0(a0, -wS, y0), P0(a0, wS, y0), P0(a0, wS, y1), P0(a0, -wS, y1), riser, P0(a0 + 1, 0, y1));
        for (const o of [-wS, wS]) gk.quadO(P0(a0, o, y0 - 1.2), P0(a1, o, y1 - 1.2), P0(a1, o, y1), P0(a0, o, y0), riser, P0((a0 + a1) / 2, 0, y1));
        nSteps++;
      }
      for (const o of [-wS - 0.1, 0, wS + 0.1]) { const A = [st.x0 + qx * o, st.y0 + 1.0, st.z0 + qz * o], B = [st.x0 + st.ux * st.L + qx * o, st.y1 + 1.0, st.z0 + st.uz * st.L + qz * o]; ouRod(g, A, B, 0.04, [0.82, 0.8, 0.74], 4);
        for (let a = 0; a <= st.L; a += 4) { const y = st.y0 + (st.y1 - st.y0) * a / st.L, px = st.x0 + st.ux * a + qx * o, pz = st.z0 + st.uz * a + qz * o; box(scen.get(px, pz), px, y, pz, 0.12, 1.0, 0.12, Math.atan2(st.uz, st.ux), [0.82, 0.8, 0.74], null, true); } }
      const [v0, v1, u0, u1] = board(2), bx = st.x0 - st.ux * 3 + qx * (wS + 1.2), bz = st.z0 - st.uz * 3 + qz * (wS + 1.2), by = tmGround(bx, bz);   // the board at their foot
      box(g, bx, by - 0.2, bz, 0.1, 2.4, 0.1, 0, [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.5, bz, -st.ux, -st.uz, 2.6, 0.65, v0, v1, u0, u1, ban2);
    }

    /* ---- Tianmen Cave: a wall of limestone across the cave's axis (~300 m wide, from below the floor to ~200 m above it, as deep as the arch),
       the arch through it (57 m wide, 131 m high: upright sides, a rounded crown), its faces streaked and stained, the soffit darker; star-shaped
       about the arch's middle, so each face is a ring of quads from the arch's edge out to the wall's ---- */
    {
      const g = new GB(), C = TMC, qx = -uz, qz = ux, hw = C.w / 2, Hh = CV.h, Wd = 300, top = Hh + 75, bot = -88, cy = Hh * 0.46, RS = rng(3951), M = 72;
      const hole = (t) => {   // the arch's outline at angle t round (0, cy): [l, y]
        const dx = Math.cos(t), dy = Math.sin(t); let best = 1e9, out = null;
        const seg = (a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) return; const s = (a[0] * ey - (a[1] - cy) * ex) / den, u = (a[0] * dy - (a[1] - cy) * dx) / den; if (s > 0 && u >= 0 && u <= 1 && s < best) { best = s; out = [dx * s, cy + dy * s]; } };
        const pts = [[-hw, 0], [hw, 0], [hw, Hh * 0.6]]; for (let k = 0; k <= 12; k++) { const a = k / 12 * PI; pts.push([Math.cos(a) * hw, Hh * 0.6 + Math.sin(a) * Hh * 0.4]); } pts.push([-hw, Hh * 0.6], [-hw, 0]);
        for (let k = 0; k < pts.length - 1; k++) seg(pts[k], pts[k + 1]);
        return out;
      };
      const rect = (t) => { const dx = Math.cos(t), dy = Math.sin(t), sx = dx ? (dx > 0 ? Wd / 2 : -Wd / 2) / dx : 1e9, sy = dy ? (dy > 0 ? top - cy : bot - cy) / dy : 1e9, k = Math.round(t / TAU * M) % M, s = Math.min(Math.abs(sx), Math.abs(sy)) * (dy > -0.3 ? 0.78 + 0.3 * rpHash(k, 3953) : 1); return [dx * s, cy + dy * s]; };   // (the wall's edge ragged, but for its foot in the ground)
      const jit = (l, y, a) => { const n = rpHash(Math.round(l / 6) + 400, Math.round(y / 6) + Math.round(a / 20) * 7 + 400); return (n - 0.5) * 5; };
      const W3 = (l, y, a) => [C.x + qx * l + ux * (a + jit(l, y, a)), C.y + y, C.z + qz * l + uz * (a + jit(l, y, a))];
      const rockC = (l, y, k) => { const s = 0.5 + 0.5 * Math.sin(l * 0.21 + rpHash(Math.round(l / 9), 9) * 6), q = 0.78 + 0.24 * s * s - 0.1 * k; const v = rpHash(Math.round(l / 14), Math.round(y / 30)) < 0.12 ? 0.2 : 0;
        return [lerp(0.66 * q, 0.36, v), lerp(0.65 * q, 0.42, v), lerp(0.61 * q, 0.25, v)]; };
      for (let k = 0; k < M; k++) {
        const t0 = k / M * TAU, t1 = (k + 1) / M * TAU, h0 = hole(t0), h1 = hole(t1), r0 = rect(t0), r1 = rect(t1);
        for (const [a, sg] of [[0, -1], [C.d, 1]]) {   // the front face and the back face, the ring from the arch out to the wall's edge in three bands
          for (let b = 0; b < 3; b++) { const f0 = b / 3, f1 = (b + 1) / 3, L = (p, q, f) => [lerp(p[0], q[0], f), lerp(p[1], q[1], f)];
            const A = L(h0, r0, f0), B = L(h1, r1, f0), Cq = L(h1, r1, f1), D = L(h0, r0, f1);
            g.quadO(W3(A[0], A[1], a), W3(B[0], B[1], a), W3(Cq[0], Cq[1], a), W3(D[0], D[1], a), rockC(A[0], A[1], 0), [C.x + ux * (a - sg * 30), C.y + cy, C.z + uz * (a - sg * 30)], null, [rockC(A[0], A[1], 0), rockC(B[0], B[1], 0), rockC(Cq[0], Cq[1], 0), rockC(D[0], D[1], 0)]); }
        }
        const s0 = W3(h0[0], h0[1], 0), s1 = W3(h1[0], h1[1], 0), e1 = W3(h1[0], h1[1], C.d), e0 = W3(h0[0], h0[1], C.d), sc = rockC(h0[0], h0[1], 1);   // the soffit and the sides of the arch, inside
        if (h0[1] > 0.5 || h1[1] > 0.5) g.quadO(s0, s1, e1, e0, sc, [C.x + ux * C.d / 2, C.y + cy, C.z + uz * C.d / 2], null, [sc, rockC(h1[0], h1[1], 1), rockC(h1[0], h1[1], 1), sc]);
        const o0 = W3(r0[0], r0[1], 0), o1 = W3(r1[0], r1[1], 0), p1 = W3(r1[0], r1[1], C.d), p0 = W3(r0[0], r0[1], C.d), oc = rockC(r0[0], r0[1], 0.5);   // the wall's outer edge (its sides and top)
        g.quadO(o0, o1, p1, p0, oc, [C.x + ux * C.d / 2, C.y + cy, C.z + uz * C.d / 2]);
      }
      for (let k = 0; k < 40; k++) { const l = (RS() - 0.5) * Wd * 0.9, y = Hh + 10 + RS() * 50; if (Math.abs(l) < hw + 6 && y < Hh + 8) continue;   // shrubs on the ledges above the arch
        const p = W3(l, y, -1.5); API.ROCK_SMOOTH = true; ico(g, p[0], p[1], p[2], 3 + RS() * 4, 0.6, [0.24, 0.35, 0.16], RS, 0.3); API.ROCK_SMOOTH = false; }
      const m = new THREE.Mesh(g.geometry(), ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m);
    }

    /* ---- guardrails where the ground falls away, white-and-black concrete blocks round the outside of the hairpins (not on the bridge: its
       concrete parapets), low concrete walls along the lower road under the bridge; chevrons on the outside of every hairpin; a marker post every
       ~50 m where there is nothing (knockable where it fits: caProps) ---- */
    let nRail = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)], blk = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 6); k <= Math.min(N - 1, c.i1 + 6); k++) { need[sd][k] = 1; blk[sd][k] = 1; } }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, tmGH, tmH) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      if (X0) for (let i = 0; i < N; i++) if (Math.abs(i - X0.lo) * T.ds < X0.loZ + 24) { need[0][i] = need[1][i] = 1; blk[0][i] = blk[1][i] = 2; }   // (the lower road under the bridge: between low walls)
      const iS0 = T.idx(sStart + 40), iS1 = T.idx(sFin - 40), steel = [0.8, 0.82, 0.84], steelB = [0.56, 0.58, 0.6], postC = [0.48, 0.49, 0.52], cw = [0.92, 0.92, 0.9], ck = [0.1, 0.1, 0.11], cg = [0.66, 0.65, 0.62];
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bk = blk[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || onBr[i]) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N - 1; i++) {
          const g = scen.get(T.px[i], T.pz[i]), both = (a) => a[i] && a[i + 1];
          if (both(onBr)) {   // the bridge: a concrete parapet
            const a = Q(i, -0.1, -0.05), b = Q(i + 1, -0.1, -0.05), c = Q(i + 1, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(i + 1, -0.1, 0.4), c2 = Q(i + 1, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            g.quadO(a, b, c, d, [0.7, 0.69, 0.66], inn); g.quadO(a2, b2, c2, d2, [0.6, 0.59, 0.56], inn); g.quadO(d, c, c2, d2, [0.78, 0.76, 0.72], inn);
          } else if (nd[i] && nd[i + 1] && bk[i] && bk[i + 1]) {   // concrete: blocks striped white and black round a hairpin, a plain low wall under the bridge
            const col = bk[i] === 2 ? cg : (i >> 1) % 2 ? cw : ck, a = Q(i, -0.15, -0.05), b = Q(i + 1, -0.15, -0.05), c = Q(i + 1, 0.8, -0.05), d = Q(i, 0.8, -0.05), a2 = Q(i, -0.15, 0.45), b2 = Q(i + 1, -0.15, 0.45), c2 = Q(i + 1, 0.8, 0.45), d2 = Q(i, 0.8, 0.45), inn = Q(i, 0.3, 0.2);
            g.quadO(a, b, c, d, col, inn); g.quadO(a2, b2, c2, d2, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8], inn); g.quadO(d, c, c2, d2, col, inn);
          } else if (nd[i] && nd[i + 1]) {   // W-beam: a front and a back face, a post every 4 m
            const a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8), ins = Q(i, 0.6, 3), ino = Q(i, 0.6, -3);
            g.quadO(a, b, c, d, steel, ins); g.quadO(a, b, c, d, steelB, ino);
            if (i % 2 === 0) { const p = Q(i, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.13, 1.13, 0.13, T.hd[i], postC, null, true); }
          } else if (!nd[i] && !onBr[i] && i % 25 === 0 && i > 2 && i < iE - 2) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => { const si = side > 0 ? 1 : 0; return onBr[i] ? 1 : need[si][i] ? (blk[si][i] ? 1 : 0) : -1; };   // (Render: what stands on the barrier line at sample i: 1 the bridge's parapet, the hairpins' concrete blocks and the low walls under the bridge, 0 the W-beam, -1 nothing)
      const kp = caProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      for (const sp2 of mkPosts) { if (kp.has(sp2)) continue;
        const [i, side] = sp2, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.1, 0.1, 0.1], null, true);
      }
      if (X0) {   // the bridge's abutments: a concrete face along either side of the lower road, from the ground to the deck, closed to the wing walls at the deck's edges
        const col = [0.72, 0.71, 0.68], lp = (f) => { const j0 = T.idx(Math.floor(f) * T.ds), j1 = T.idx((Math.floor(f) + 1) * T.ds), t = f - Math.floor(f); return [lerp(T.px[j0], T.px[j1], t), lerp(T.pz[j0], T.pz[j1], t), T.nx[j0], T.nz[j0]]; };
        const post = (x, z, top, f, e) => ({ x, z, y0: tmGround(x, z) - 0.5, y1: top, f, e });   // (f: its place along the lower road, in samples)
        const ga = new GB(true);   // (the faces under the wall's grit, as the retaining walls: plain, they were one flat sheet)
        for (const sd of [-1, 1]) { const pl = [];
          for (let f = X0.lo - 16; f <= X0.lo + 16; f += 0.25) { const [lx, lz, nx, nz] = lp(f), x = lx + nx * sd * abA, z = lz + nz * sd * abA, u = nearI(x, z, X0.up), q = (x - T.px[u]) * T.nx[u] + (z - T.pz[u]) * T.nz[u];
            if (q > -T.bl[u] - 0.6 && q < T.br[u] + 0.6) pl.push(post(x, z, T.hy[u] - 1.4, f, 0)); }
          if (pl.length < 2) continue;
          for (const si of [0, 1]) { let i0 = -1, i1 = -1; for (let i = 0; i < N; i++) if (dk[si][i]) { if (i0 < 0) i0 = i; i1 = i; }
            if (i0 >= 0) for (const c of [i0 - 1, i1 + 1]) { const o = si ? T.br[c] + 0.5 : -T.bl[c] - 0.5, x = T.px[c] + T.nx[c] * o, z = T.pz[c] + T.nz[c] * o; if (loLat(x, z) * sd <= 0) continue;
              const j = nearI(x, z, X0.lo); pl.push(post(x, z, T.hy[c] - 0.04, j + ((x - T.px[j]) * T.tx[j] + (z - T.pz[j]) * T.tz[j]) / T.ds, 1)); } }
          { const ef = pl.filter(q => q.e).map(q => q.f), f0 = Math.min(...ef), f1 = Math.max(...ef), keep = pl.filter(q => q.e || ef.length < 2 || (q.f > f0 && q.f < f1)).sort((a, b) => a.f - b.f); pl.length = 0; pl.push(...keep); }
          if (pl.length < 2) continue;
          const ui = nearI(pl[pl.length >> 1].x, pl[pl.length >> 1].z, X0.up), sg = loLat(T.px[T.idx((ui + 4) * T.ds)], T.pz[T.idx((ui + 4) * T.ds)]) * sd > loLat(T.px[ui], T.pz[ui]) * sd ? 1 : -1, ii = T.idx((ui + sg * 5) * T.ds), ins = [T.px[ii], T.hy[ii] - 6, T.pz[ii]];
          // (the faces lean: their foot 0.4 m out over the lower road's side at the wing walls, so the rock and the wall behind them, battered back 8 cm a
          // metre, stay behind the concrete all the way down to the lower road; the lean closed at the end with a return back into the wing wall)
          for (const q of pl) { q.xb = q.x; q.zb = q.z; if (!q.e) continue; const j = nearI(q.x, q.z, X0.lo), d = Math.sign(loLat(q.x, q.z)) * -0.4; q.xb += T.nx[j] * d; q.zb += T.nz[j] * d; }
          for (let k = 0, u = 0; k + 1 < pl.length; k++) { const a = pl[k], b = pl[k + 1], u1 = u + Math.hypot(b.x - a.x, b.z - a.z) / 10; ga.quadO([a.xb, a.y0, a.zb], [b.xb, b.y0, b.zb], [b.x, b.y1, b.z], [a.x, a.y1, a.z], null, ins, [[u, a.y0 / 10], [u1, b.y0 / 10], [u1, b.y1 / 10], [u, a.y1 / 10]], [col, col, col, col]); u = u1; }
          for (const [q, r] of [[pl[0], pl[1]], [pl[pl.length - 1], pl[pl.length - 2]]]) { if (!q.e) continue;
            const j = nearI(q.x, q.z, X0.up), l = Math.sign((q.x - T.px[j]) * T.nx[j] + (q.z - T.pz[j]) * T.nz[j]), x = q.x - T.nx[j] * l, z = q.z - T.nz[j] * l;   // (1 m back)
            ga.quadO([q.xb, q.y0, q.zb], [x, q.y0, z], [x, q.y1, z], [q.x, q.y1, q.z], null, [r.x, (q.y0 + q.y1) / 2, r.z], [[0, q.y0 / 10], [0.1, q.y0 / 10], [0.1, q.y1 / 10], [0, q.y1 / 10]], [col, col, col, col]); }
        }
        addM(ga, gMat, true);
      }
    }

    /* ---- the bends' signs (a blue board, the number and 弯) 30 m before each, on the right, facing the cars coming up; three chevrons on the
       outside of each hairpin, facing the cars coming into it ---- */
    (def.curves || []).forEach(([d, , turn], k) => {
      if (k > 45) return;
      const [px, pz, ii] = onSide(sStart + d - 30, 1, 0.8);
      if (!excluded(px, pz)) { const py = tmGround(px, pz), g = scen.get(px, pz), u0 = (k % 8) / 8, v1 = 1 - Math.floor(k / 8) / 8;
        box(g, px, py - 0.2, pz, 0.08, 2.1, 0.08, T.hd[ii], [0.6, 0.61, 0.63]);
        bannerQ(px, py + 1.2, pz, -T.tx[ii], -T.tz[ii], 0.85, 0.85, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2);
        exclPush(px, pz, 1.5); CR.avoid(px, pz, 0.8); }
      const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
      const out_ = -turn, cell = turn > 0 ? 46 : 47, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
      for (const o of [-12, 0, 12]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.75); if (excluded(cx, cz) || onBr[ci]) continue;
        const cy = tmGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
        box(g, cx, cy - 0.2, cz, 0.08, 1.7, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
        bannerQ(cx, cy + 0.95, cz, tx / tl, tz / tl, 0.7, 0.7, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
    });

    /* ---- the cable cars over the mountain (def.cables: OpenStreetMap's lines, their vertices the towers): grey lattice towers, the two
       hauling ropes, a gondola every ~110 m; only within ~1.2 km of the road ---- */
    let nCab = 0;
    {
      const stl = [0.5, 0.52, 0.55], rope = [0.12, 0.12, 0.13], gnd = (x, z) => (vrDist(x, z) < 420 ? tmGround(x, z) : farAt(x, z));
      (def.cables || []).forEach((L, li) => {
        const big = ((def.cabOs || [])[li] || 0) > 12, cw = big ? 3.4 : 2.3, cd = big ? 2.3 : 2.0;   // (a cabin for 26 people is longer than one for a few)
        const n = L.length / 2, tops = [];
        for (let k = 0; k < n; k++) { const x = L[2 * k], z = L[2 * k + 1]; if (vrDist(x, z) > 1200) { tops.push(null); continue; }
          let px = x, pz = z; const nn = vrNear(px, pz); if (nn.i >= 0 && nn.dd < 4) { px += 9; pz += 9; }
          const y = gnd(px, pz), g = scen.get(px, pz), end = k === 0 || k === n - 1, h = end ? 9 : 24 + 6 * rpHash(k, 77), rot = Math.atan2(L[Math.min(n - 1, k + 1) * 2 + 1] - L[Math.max(0, k - 1) * 2 + 1], L[Math.min(n - 1, k + 1) * 2] - L[Math.max(0, k - 1) * 2]);
          if (end) { box(g, px, y - 0.5, pz, 16, 9.5, 12, rot, [0.86, 0.86, 0.84], [0.32, 0.33, 0.35], true); exclPush(px, pz, 11); }
          else { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ouRod(g, [px + a * 2.2, y - 0.3, pz + b * 2.2], [px + a * 0.7, y + h, pz + b * 0.7], 0.14, stl, 4);
            for (let q = 1; q < 5; q++) { const yy = y + h * q / 5, r = 2.2 - 1.5 * q / 5; box(g, px, yy, pz, r * 2, 0.16, r * 2, 0, stl); }
            box(g, px, y + h, pz, 1.2, 0.5, 7.5, rot, stl); exclPush(px, pz, 4); }
          tops.push([px, y + h + (end ? 0.5 : 0.3), pz, rot]);
        }
        for (let k = 0; k < n - 1; k++) { const a = tops[k], b = tops[k + 1]; if (!a || !b) continue;
          const dx = b[0] - a[0], dz = b[2] - a[2], Ls = Math.hypot(dx, dz) || 1, qx = -dz / Ls, qz = dx / Ls;
          for (const sd of [-3.4, 3.4]) { const g = scen.get((a[0] + b[0]) / 2, (a[2] + b[2]) / 2), A = [a[0] + qx * sd, a[1], a[2] + qz * sd], B = [b[0] + qx * sd, b[1], b[2] + qz * sd];
            ouRod(g, A, B, 0.05, rope, 3);
            for (let t = 55 + 40 * (sd > 0 ? 1 : 0); t < Ls - 20; t += 110) { const f = t / Ls, cx = lerp(A[0], B[0], f), cz = lerp(A[2], B[2], f), cy = lerp(A[1], B[1], f) - 0.6 * Math.sin(f * PI), gg = scen.get(cx, cz), ro = Math.atan2(dz, dx);
              ouRod(gg, [cx, cy, cz], [cx, cy - 1.6, cz], 0.04, stl, 3); box(gg, cx, cy - 4.1, cz, cw, 2.4, cd, ro, [0.86, 0.2, 0.16], [0.9, 0.9, 0.9], false); box(gg, cx, cy - 3.2, cz, cw + 0.04, 0.9, cd + 0.04, ro, [0.14, 0.18, 0.22]); nCab++; } }
        }
      });
    }

    /* ---- the streams down the ladder of hairpins (def.streams, OpenStreetMap): a ribbon of water ~1.6 m wide in a bed of wet grey stones (one can jump over a
       stream in OpenStreetMap: the width an assumption within that), each edge on its own ground, whiter where it falls; not on the road (the culverts and the
       two bridges). The mesh is named 'brook': the sounds by the road hear it (js/sfx-okolje.js) ---- */
    let nBrook = 0, nSide = 0;
    // the concrete heads of the culverts (def.obcestje.culv), just past the barrier: before the water, whose own circles keep things off the stream
    out.marks.culv = [];
    { const conc = [0.66, 0.65, 0.62], dark = [0.07, 0.07, 0.08];
      for (const C of (def.obcestje || {}).culv || []) for (const e of [0, 1]) {
        const ox = C[2 - e * 2], oz = C[3 - e * 2], L = Math.hypot(C[e * 2] - ox, C[e * 2 + 1] - oz) || 1, ux = (C[e * 2] - ox) / L, uz = (C[e * 2 + 1] - oz) / L; let x = C[e * 2], z = C[e * 2 + 1];
        for (let k = 0; k < 12 && vrNear(x, z).dd < 1.2; k++) { x += ux * 0.25; z += uz * 0.25; }   // (an end the map has at the barrier itself: out past it)
        if (vrNear(x, z).dd < 1 || excluded(x, z)) continue;
        const ro = Math.atan2(uz, ux), y = tmGround(x, z), g = scen.get(x, z);
        box(g, x, y - 0.7, z, 0.45, 1.75, 3.2, ro, conc); box(g, x + ux * 0.23, y - 0.25, z + uz * 0.23, 0.04, 0.8, 1.0, ro, dark);
        exclPush(x, z, 2.5); out.marks.culv.push([x, z]); nSide++; }
    }
    if (tex.water && (def.streams || []).length) {
      const pos = [], col = [], uv = [], idx = [], STEP = 3, CLEAR = [0.3, 0.36, 0.32], FOAM = [0.6, 0.65, 0.65];
      def.streams.forEach((q, si) => {
        const p = []; for (let k = 0; k + 3 < q.length; k += 2) { const n = Math.max(1, Math.ceil(Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]) / STEP)); for (let i = k ? 1 : 0; i <= n; i++) p.push([lerp(q[k], q[k + 2], i / n), lerp(q[k + 1], q[k + 3], i / n)]); }
        // (where it goes under the road or comes out: a point of its own at the culvert's mouth, not up to a step short of it)
        const by = (a) => vrNear(a[0], a[1]).dd < 1.6;
        for (let i = p.length - 1; i > 0; i--) { let a = p[i - 1], b = p[i]; const A = by(a); if (A === by(b)) continue; if (!A) [a, b] = [b, a];
          for (let k = 0; k < 7; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]; if (by(m)) a = m; else b = m; } p.splice(i, 0, [b[0], b[1], 1]); }
        const y = p.map(([x, z]) => tmGround(x, z)), dn = y[0] >= y[y.length - 1] ? 1 : -1; let prev = -1, pb = null, al = si * 37;   // (al: metres along it, growing downhill; the bed's edges uneven)
        for (let i = 0; i < p.length; i++) {
          const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, w = p[i][2] ? 0 : Math.sin(i * 0.9 + si * 2) * 0.5, x = p[i][0] + nx * w, z = p[i][1] + nz * w;
          if ((!p[i][2] && by([x, z])) || (Math.abs((x - st.x0) * st.uz - (z - st.z0) * st.ux) < 5 && (x - st.x0) * st.ux + (z - st.z0) * st.uz > -4)) { prev = -1; pb = null; continue; }   // (nor under the steps)
          const u = Math.max(0, i - 2), v = Math.min(p.length - 1, i + 2), f = clamp((Math.abs(y[v] - y[u]) / (Math.hypot(p[v][0] - p[u][0], p[v][1] - p[u][1]) || 1) - 0.25) / 0.4, 0, 1);
          const at = (o, up) => { const ex = x + nx * o, ez = z + nz * o; return [ex, tmGround(ex, ez) + up, ez]; }, bed = [at(-1.2 - 1.1 * rpHash(i, 111 + si), 0.05), at(1.2 + 1.1 * rpHash(i, 113 + si), 0.05)], n0 = pos.length / 3;
          if (i) al += dn * Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
          for (const o of [0.8, -0.8]) { const e = at(o, 0.12); pos.push(...e); col.push(...CLEAR.map((c, k) => lerp(c, FOAM[k], f))); uv.push(o, al); }
          if (prev >= 0) { idx.push(prev, prev + 1, n0 + 1, prev, n0 + 1, n0); nBrook += STEP; const sh = 0.17 + 0.08 * rpHash(i, 91 + si), bc = [sh, sh * 0.99, sh * 0.88]; scen.get(x, z).quadUp(pb[0], pb[1], bed[1], bed[0], [bc, bc, bc, bc]); }
          for (const sd of [-1, 1]) { const o = sd * (1.1 + 0.9 * rpHash(i, 93 + sd + si * 3)), e = at(o, 0), r = 0.16 + 0.34 * rpHash(i, 97 + sd + si * 3), g = 0.42 + 0.16 * rpHash(i, 101 + sd); box(scen.get(e[0], e[2]), e[0], e[1] - 0.1, e[2], r * 2, r * 1.3, r * 1.5, rpHash(i, 103 + sd) * PI, [g, g * 0.99, g * 0.95]); }
          exclPush(x, z, 2.4); prev = n0; pb = bed;
        }
      });
      if (idx.length) {
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
        const mat = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 70, specular: 0x2a3a44, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
        // (the lake's picture only gives the clock, its drift; the water itself runs in threads down the bed, broken white where it is steep, from the rock's smooth noise)
        mat.onBeforeCompile = (sh) => { sh.uniforms.uLica = { value: out.licaTex }; sh.uniforms.uTok = { get value() { return tex.water.offset.x; } };
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTok;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTok = uv;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLica;\nuniform float uTok;\nvarying vec2 vTok;').replace('#include <map_fragment>', [
            'float tA = texture2D( uLica, vec2( vTok.x * 0.22, vTok.y / 14.0 - uTok * 8.0 ) ).b, tB = texture2D( uLica, vec2( vTok.x * 0.47 + 0.4, vTok.y / 9.0 - uTok * 13.0 ) ).b;',
            'diffuseColor.rgb *= 0.45 + 1.5 * smoothstep( 0.35, 0.75, 0.5 * ( tA + tB ) ) * ( 1.0 - 0.45 * smoothstep( 0.45, 0.8, abs( vTok.x ) ) );'].join('\n')); };
        mat.customProgramCacheKey = () => 'tm-brook';
        const m = new THREE.Mesh(geo, mat);
        m.name = 'brook'; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); out.dyn.water = tex.water;
      }
    }

    /* ---- the footway along the cliff below the cave (def.stena, OpenStreetMap: bridge=yes, wood and concrete): planks on concrete beams, a railing each side,
       concrete legs down to the rock where it falls away; its ledge is cut into the slope (tmH). Its width is not mapped (2 m assumed) ---- */
    let nStena = 0;
    if (TMS) {
      const S = TMS.p, wood = [0.47, 0.37, 0.27], con = [0.66, 0.65, 0.61], rail = [0.6, 0.53, 0.43], E = S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
      const Q = (i, o, up) => [S[i][0] + E[i][0] * o, S[i][2] + up, S[i][1] + E[i][1] * o];
      for (let i = 0; i < S.length; i++) {
        const [x, z, y] = S[i], g = scen.get(x, z); exclPush(x, z, 3);
        for (const o of [-1, 1]) { const c = Q(i, o, 0), gy = tmGround(c[0], c[2]); box(g, c[0], y, c[2], 0.12, 1.1, 0.12, 0, rail, null, true); if (y - 0.4 - gy > 0.3) box(g, c[0], gy - 0.5, c[2], 0.35, y + 0.1 - gy, 0.35, 0, con); }
        if (!i) continue;
        const k = 0.92 + 0.16 * rpHash(i, 107), wc = wood.map(c => c * k); g.quadUp(Q(i - 1, -1.1, 0), Q(i - 1, 1.1, 0), Q(i, 1.1, 0), Q(i, -1.1, 0), [wc, wc, wc, wc]);
        for (const o of [-1.1, 1.1]) g.quadO(Q(i - 1, o, -0.4), Q(i, o, -0.4), Q(i, o, 0), Q(i - 1, o, 0), con, Q(i, 0, -0.2));
        for (const o of [-1, 1]) for (const up of [0.55, 1.1]) ouRod(g, Q(i - 1, o, up), Q(i, o, up), 0.04, rail, 4);
        nStena += Math.hypot(x - S[i - 1][0], z - S[i - 1][1]);
      }
      for (const [e, k] of [[0, 1], [S.length - 1, S.length - 2]]) scen.get(S[e][0], S[e][1]).quadO(Q(e, -1.1, -0.4), Q(e, 1.1, -0.4), Q(e, 1.1, 0), Q(e, -1.1, 0), con, Q(k, 0, -0.2));   // (the deck's two ends)
    }

    /* ---- the town in the valley (def.town: OpenStreetMap footprints, within the far mountains' ring): pale blocks of flats and houses, instanced ---- */
    let nTown = 0;
    {
      const ug = new THREE.BoxGeometry(1, 1, 1); ug.translate(0, 0.5, 0); const tw = new IChunks(ug, new THREE.MeshLambertMaterial({ vertexColors: false }), 512), RT = rng(3961);
      for (const [x, z, L, W, a, hg] of def.town || []) {
        if (x < FD.x0 + 100 || z < FD.z0 + 100 || x > FD.x0 + (FD.nx - 2) * FD.cell || z > FD.z0 + (FD.nz - 2) * FD.cell || inCorr(x, z)) continue;
        const H = hg > 2 ? hg : L * W > 900 ? 18 + RT() * 30 : 6 + RT() * 12, k = 0.8 + 0.25 * RT(), y = farAt(x, z) - 2;
        tw.add(x, y, z, a, Math.sqrt(L * W), H + 2, [0.86 * k, 0.85 * k, 0.81 * k]); nTown++;
      }
      tw.addTo(root, false);
    }

    /* ---- limestone towers in the far valleys (where the far ring is steep): grey pillars with forest on top ---- */
    {
      const g = new GB(), RP = rng(3971); let n = 0;
      for (let t = 0; t < 400 && n < 16; t++) {
        const x = FD.x0 + (0.1 + 0.8 * RP()) * FD.nx * FD.cell, z = FD.z0 + (0.1 + 0.8 * RP()) * FD.nz * FD.cell, d = vrDist(x, z); if (d < 700 || inCorr(x, z) || behind(x, z)) continue;
        const sl = Math.hypot(farAt(x + 60, z) - farAt(x - 60, z), farAt(x, z + 60) - farAt(x, z - 60)) / 120; if (sl < 0.45) continue;
        const y = farAt(x, z) - 10, r = 16 + RP() * 22, h = 60 + RP() * 120, rk = [0.64, 0.63, 0.59];
        cyl(g, x, y, z, r, h, 9, vary(rk, RP, 0.12), [0.2, 0.3, 0.15], r * 0.8);
        API.ROCK_SMOOTH = true; ico(g, x, y + h + r * 0.15, z, r * 0.95, 0.45, [0.2, 0.31, 0.15], RP, 0.3); API.ROCK_SMOOTH = false; n++;
      }
      if (!g.empty) { const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; root.add(m); }
    }

    /* ---- by the road (def.obcestje: OpenStreetMap's, 23. 11. 2026): the footway along the ridge (pale stone, a step where the ground falls), the
       viewpoint at its end (a paved terrace, a railing on the three far sides), the mast (a grey three-legged lattice, 15 m: OpenStreetMap gives
       no height), the bus stop below the finish (a pole and a blank blue plate), each past the barrier, clear of the buildings, out of
       the forest (the culverts: with the streams, above) ---- */
    { const S = def.obcestje || {}, RS = rng(5233), stone = [0.7, 0.68, 0.64], pav = [0.36, 0.355, 0.33], rail = [0.55, 0.57, 0.6], conc = [0.66, 0.65, 0.62], stl = [0.58, 0.6, 0.63];
      const clear = (x, z, m) => { const n = vrNear(x, z); return !(n.i >= 0 && n.dd < m) && !excluded(x, z); };
      const away = (x, z, m) => { for (let k = 0; k < 14; k++) { const n = vrNear(x, z); if (n.i < 0 || n.dd >= m) return excluded(x, z) ? null : [x, z, n.i];
        const i = n.i, sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1; x += T.nx[i] * sd * 0.5; z += T.nz[i] * sd * 0.5; } return null; };
      // (25. 12. 2026) where the map's footway runs along the road closer than the game's barrier, its slab lies just past the barrier, along it, if the
      // ground there carries it (nothing on a face, over another leg or on a slab already laid); the shoulder inside the barrier stays as it is
      // (25. 12. 2026) a piece of the footway: its top slopes with the ground from end to end (before level blocks, a step at every joint), plain sides
      const slab = (x, z, ux, uz, ga, gb) => { const l = Math.hypot(ux, uz) || 1, e = 1 + 0.12 / l, nx = -uz / l * 0.8, nz = ux / l * 0.8, g = scen.get(x, z), col = vary(pav, RS, 0.04), dk = col.map(v => v * 0.72), inn = [x, (ga + gb) / 2 - 0.2, z];
        const q = (f, d, y) => [x + ux * e * f + nx * d, y, z + uz * e * f + nz * d], ya = ga + 0.07, yb = gb + 0.07, A = q(-1, -1, ya), B = q(1, -1, yb), C = q(1, 1, yb), D = q(-1, 1, ya), lo = (p) => [p[0], p[1] - 0.45, p[2]];
        g.quadUp(A, B, C, D, [col, col, col, col]); g.quadO(A, B, lo(B), lo(A), dk, inn); g.quadO(D, C, lo(C), lo(D), dk, inn); g.quadO(A, D, lo(D), lo(A), dk, inn); g.quadO(B, C, lo(C), lo(B), dk, inn); };
      // (25. 12. 2026) the paved area at the road's end and on the ridge by the viewpoint (def.obcestje.trg, OpenStreetMap's own outline): laid on the
      // ground as it is, only past the barrier and off the steep faces and the buildings; the map gives no paving, plain grey slabs stand in for it
      const inRing = (L, x, z) => { let c = false; for (let a = 0, b = L.length - 2; a < L.length; b = a, a += 2) if ((L[a + 1] > z) !== (L[b + 1] > z) && x < (L[b] - L[a]) * (z - L[a + 1]) / (L[b + 1] - L[a + 1]) + L[a]) c = !c; return c; };
      const trg = out.marks.trg = [], CT = 2;
      for (const L of S.trg || []) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < L.length; k += 2) { x0 = Math.min(x0, L[k]); x1 = Math.max(x1, L[k]); z0 = Math.min(z0, L[k + 1]); z1 = Math.max(z1, L[k + 1]); }
        for (let x = x0 + CT / 2; x < x1; x += CT) for (let z = z0 + CT / 2; z < z1; z += CT) { if (!inRing(L, x, z) || tmSlope(x, z) > 0.45 || !clear(x, z, 1.9)) continue;
          const h = CT / 2, p = (u, v) => [x + u, tmGround(x + u, z + v) + 0.09, z + v], c = vary(pav, RS, 0.05); scen.get(x, z).quadUp(p(-h, -h), p(h, -h), p(h, h), p(-h, h), [c, c, c, c]); trg.push([x, z]); } }
      const laid = [], side = (x0, z0, L) => { const n = vrNear(x0, z0); if (n.i < 0 || n.dd >= 0.8 || n.d < w) return false; const p = away(x0, z0, 1.25); if (!p) return false; const [x, z, i] = p;
        if (tmSlope(x, z) > 0.7 || Math.abs(tmGround(x, z) - T.hy[i]) > 2 || laid.some(q => Math.hypot(q[0] - x, q[1] - z) < 2)) return false;
        const ux = T.tx[i] * L / 2, uz = T.tz[i] * L / 2, ga = tmGround(x - ux, z - uz), gb = tmGround(x + ux, z + uz); if (Math.abs(ga - gb) > 0.9) return false;
        slab(x, z, ux, uz, ga, gb); laid.push([x, z]); return true; };
      for (const L of S.path || []) { let on = 0;
        for (let k = 0; k + 3 < L.length; k += 2) { const ax = L[k], az = L[k + 1], dx = L[k + 2] - ax, dz = L[k + 3] - az, Ls = Math.hypot(dx, dz), m = Math.max(1, Math.round(Ls / 3));
          for (let q = 0; q < m; q++) { const f0 = q / m, f1 = (q + 1) / m, x = ax + dx * (f0 + f1) / 2, z = az + dz * (f0 + f1) / 2; if (!clear(x, z, 0.8)) { if (side(x, z, Ls / m)) on = 1; continue; }
            const ga = tmGround(ax + dx * f0, az + dz * f0), gb = tmGround(ax + dx * f1, az + dz * f1);
            slab(x, z, dx / m / 2, dz / m / 2, ga, gb); exclPush(x, z, 1.8); on = 1; } }
        nSide += on; }
      for (const [x, z] of laid) exclPush(x, z, 1.4); for (const [x, z] of trg) exclPush(x, z, 1.5);
      out.marks.pot = laid;
      for (const [x0, z0] of S.view || []) { const p = away(x0, z0, 3); if (!p) continue; const [x, z, i] = p, ro = Math.atan2(z - T.pz[i], x - T.px[i]), c = Math.cos(ro), s = Math.sin(ro), g = scen.get(x, z);
        let lo = 1e9, hi = -1e9; for (const [u, v] of [[-3.5, -2.5], [3.5, -2.5], [3.5, 2.5], [-3.5, 2.5], [0, 0]]) { const h = tmGround(x + c * u - s * v, z + s * u + c * v); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        const y = hi + 0.12; box(g, x, lo - 0.6, z, 7, y - lo + 0.6, 5, ro, conc, stone, true);
        for (const [u0, v0, u1, v1] of [[3.4, -2.4, 3.4, 2.4], [-3.4, -2.4, 3.4, -2.4], [-3.4, 2.4, 3.4, 2.4]]) { const Ls = Math.hypot(u1 - u0, v1 - v0), n = Math.round(Ls / 1.2);
          for (let q = 0; q <= n; q++) { const u = lerp(u0, u1, q / n), v = lerp(v0, v1, q / n); box(g, x + c * u - s * v, y, z + s * u + c * v, 0.07, 1.05, 0.07, ro, rail); }
          const um = (u0 + u1) / 2, vm = (v0 + v1) / 2; box(g, x + c * um - s * vm, y + 1.02, z + s * um + c * vm, u0 === u1 ? 0.08 : Ls, 0.07, u0 === u1 ? Ls : 0.08, ro, rail); }
        exclPush(x, z, 5.5); nSide++; }
      for (const [x0, z0] of S.mast || []) { const p = away(x0, z0, 2.5); if (!p) continue; const [x, z] = p, y = tmGround(x, z), g = scen.get(x, z), h = 15, leg = [];
        box(g, x, y - 0.6, z, 3.2, 0.85, 3.2, 0, conc, null, true);
        for (let a = 0; a < 3; a++) { const t = a * TAU / 3 + 0.4; leg.push([Math.cos(t), Math.sin(t)]); }
        const at = (k, yy) => { const r = lerp(1.1, 0.3, (yy - y) / h); return [x + leg[k][0] * r, yy, z + leg[k][1] * r]; };
        for (let k = 0; k < 3; k++) ouRod(g, at(k, y + 0.2), at(k, y + h), 0.07, stl, 4);
        for (let q = 1; q <= 6; q++) { const yy = y + h * q / 6.4; for (let k = 0; k < 3; k++) ouRod(g, at(k, yy), at((k + 1) % 3, yy), 0.03, stl, 3); }
        ouRod(g, [x, y + h, z], [x, y + h + 3, z], 0.05, stl, 4);
        for (let k = 0; k < 2; k++) { const [ux, uz] = leg[k]; box(g, x + ux * 0.55, y + h - 2.6, z + uz * 0.55, 0.45, 1.5, 0.18, Math.atan2(uz, ux) + PI / 2, [0.88, 0.88, 0.86]); }
        exclPush(x, z, 3); nSide++; }
      for (const [x0, z0] of S.stop || []) { const p = away(x0, z0, 1); if (!p) continue; const [x, z, i] = p, y = tmGround(x, z), g = scen.get(x, z), ro = Math.atan2(T.tz[i], T.tx[i]);
        ouRod(g, [x, y - 0.3, z], [x, y + 2.75, z], 0.04, rail, 5); box(g, x, y + 2.2, z, 0.6, 0.48, 0.04, ro, [0.12, 0.33, 0.66]);
        exclPush(x, z, 1.5); nSide++; }
    }

    if (World.ext && World.ext.tianmenDan) World.ext.tianmenDan({ scen, CR, excl, crSoft, N, sStart, sFin, onBr, padS, padF }, { gy: tmGround, gy0: tmGround0, bar: out.barKind, near: vrNear, slope: tmSlope, exclPush, onSide });   // the race day: js/world-tianmen-dan.js

    /* ---- spectators: the start and the finish, the checkpoints, every fourth bend, a few groups along the road ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.2, gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.25, flag: 0.14, keepBar: 1.4 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 60, sStart + 60, sd, { rows: 3, dens: 0.55, label: 'TM start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.6, label: 'TM finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 24, s0 + 20, side, { rows: 2, dens: 0.5, label: 'TM cp+' }); run(s0 - 20, s0 + 16, -side, { rows: 2, dens: 0.35, label: 'TM cp-' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k % 4 !== 2 || d > T.raceLen - 40) return; const sm = sStart + d; for (const sd of [-1, 1]) run(sm - 20, sm + 20, sd, { rows: 2, dens: sd === turn ? 0.45 : 0.3, label: 'TM bend ' + k }); });
      for (let s = sStart + 300; s < sFin - 300; s += 520) { const sd = rpHash(Math.round(s), 6) < 0.5 ? -1 : 1; if (onBr[T.idx(s)]) continue; run(s, s + 22, sd, { rows: 2, dens: 0.3, clump: 0.9, label: 'TM group' }); }
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the forest (instanced per 96 m chunk): evergreen broadleaves and pines thick on the slopes, bamboo near the road lower down, shrubs on
       the ledges of the cliffs; none on the bare faces, the road, the plots; limestone boulders at the foot of the cuts ---- */
    const pMat = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const pk = [0, 1, 2, 3, 4, 5].map(k => new IChunks(tmPlantGeo(k), pMat, 128));
    let nPlants = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(40000 * dens), RT = rng(3981), SP = 5.6 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > 210) continue;
          if (hd > 80 && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;   // (farther out every other spot)
          const c = vrLC(x, z), y0 = tmGround(x, z), sl = tmSlope(x, z), A = y0 + base;
          let kind = -1;
          if (c === 0) kind = r1 < 0.6 ? 0 : r1 < 0.8 ? 1 : r1 < 0.86 && A < 1050 ? 2 : 3;
          else if (c === 1 || c === 4) kind = r1 < 0.55 ? 3 : r1 < 0.61 ? 0 : -1;   // (scrub and grass by WorldCover: shrubs, a lone tree in ~16 spots, before one in 5)
          else if (c === 2) kind = r1 < 0.15 ? 3 : r1 < 0.2 ? 4 : -1;
          if (kind < 0) continue;
          // (the trees cling to the steep slopes too: in the forest (WorldCover lc 0, 85 % of the band 8-60 m from the road) the broadleaves and
          // pines stand on the karst up to ~68 degrees, as between the stacked legs; elsewhere the cliffs bare but for a shrub on a ledge here and there)
          if (sl > 1.7) { if (c === 0 && kind < 2 ? sl > 2.5 || r2 < 0.25 : kind !== 3 || sl > 2.6 || r2 < 0.4) continue; }
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < (kind < 2 ? 1.3 : 1.0)) continue;   // (the crowns lean over the barrier, as the forest stands right at the road)
          if (excluded(x, z)) continue;
          // (the trees' heights, 23. 12. 2026: 5-12 m, half of them under ~7 m, as the canopy height model has the low forest of these slopes
          // (High Resolution Canopy Height Maps, Meta and World Resources Institute 2024; before 8-21 m). The crowns as wide as the trees are tall by 0.62-0.84)
          let xt = x, zt = z, yt = y0;
          if (def.stopaPod && kind < 2 && nn.i >= 0) {   // (24. 12. 2026) a crown under 2.6 m above the road stays beyond the barrier line: the tree moves outwards by the difference, or it is left out (the high crowns still lean over)
            const ht = kind ? 5.5 + 6.5 * Math.pow(r4, 1.6) : 5 + 7 * Math.pow(r4, 1.8), rc = kind ? ht * (0.5 + r3 * 0.16) * 0.3 : ht * (0.62 + r3 * 0.22) * 0.44;
            if (nn.dd < rc && y0 + ht * (kind ? 0.62 : 0.3) < T.hy[nn.i] + 2.6) {
              const o = (nn.lat > 0 ? 1 : -1) * (rc + 0.1 - nn.dd); xt = x + T.nx[nn.i] * o; zt = z + T.nz[nn.i] * o;
              if (vrNear(xt, zt).dd < rc || excluded(xt, zt) || tmSlope(xt, zt) > 2.5) continue;
              yt = tmGround(xt, zt); }
          }
          if (kind === 0) { const ht = 5 + 7 * Math.pow(r4, 1.8); pk[0].add(xt, yt - 0.2, zt, r2 * TAU, ht * (0.62 + r3 * 0.22), ht, [0.85 + r2 * 0.3, 0.88 + r3 * 0.24, 0.85 + r4 * 0.2]); }
          else if (kind === 1) { const ht = 5.5 + 6.5 * Math.pow(r4, 1.6); pk[1].add(xt, yt - 0.2, zt, r2 * TAU, ht * (0.5 + r3 * 0.16), ht, [0.88 + r2 * 0.2, 0.9 + r3 * 0.16, 0.9]); }
          else if (kind === 2) pk[2].add(x, y0 - 0.1, z, r2 * TAU, 2.2 + r3 * 1.3, 5 + r4 * 5, [0.9 + r2 * 0.2, 0.95 + r3 * 0.1, 0.9]);
          else if (kind === 3) pk[3].add(x, y0 - 0.1, z, r2 * TAU, 1.2 + r3 * 1.6, 1.0 + r4 * 1.3, [0.88 + r2 * 0.24, 0.9 + r3 * 0.2, 0.88]);
          else { const k = 0.85 + r3 * 0.3; pk[4].add(x, y0 - 0.15, z, r4 * TAU, 0.6 + r3 * 1.6, 0.5 + r4 * 1.0, [k, k, k]); }
          if (++nPlants >= maxT) break grid;
        }
      }
    }
    const lt = World.rastje ? World.rastje.listje(def, [...pk.slice(0, 4), pk[5]]) : null;   // (Realizem G: the measured hue on the leaves, the unit plants' green vertices; the trunks and the boulders keep theirs)
    if (lt) { const ca = pk[5].base.attributes.color; for (let k = 0, a = ca.array; k < a.length; k += ca.itemSize) if (a[k + 1] > a[k]) { const c = tmPodrast([a[k], a[k + 1], a[k + 2]]); a[k] = c[0]; a[k + 1] = c[1]; a[k + 2] = c[2]; } }   // (after the measure: the trees' hue stays)
    if (TMT || lt) out.rastje = { moc: World.rastje.MOC, tla: TMT, drevesa: lt };
    {   // the undergrowth by the road: in the forest within 30 m of the road (WorldCover lc 0) shrubs and saplings under the crowns, so the
      // shoulder and the slopes between the legs read as the forest's edge, not a lawn (one in ~30 m2; none on the road, the plots, the cliffs)
      const G = P.G, Lt = VRC * VRT, RU = rng(3987), SU = 6.4 / Math.sqrt(dens);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SU) for (let xx = xa; xx < xa + Lt - 0.01; xx += SU) {
          const x = xx + (RU() - 0.5) * SU * 0.9, z = zz + (RU() - 0.5) * SU * 0.9, r1 = RU(), r2 = RU(), r3 = RU();
          if (vrDist(x, z) > 30 || vrLC(x, z) !== 0 || tmSlope(x, z) > 2.2) continue;
          const nn = vrNear(x, z);
          // (inside the barrier, on the wide verge the car may run onto, only the low ground cover of the forest's edge, ferns and grass
          // to the knee, in its outer 4 m and not within 2.5 m of the asphalt: nothing the car could seem to drive through)
          let low = false;
          if (nn.i >= 0 && nn.dd < 0.9) { const bar = nn.lat > 0 ? T.br[nn.i] : T.bl[nn.i]; if (nn.dd > 0 || nn.d < Math.max(w + 2.5, bar - 4) || nn.d > bar - 0.3) continue; low = true; }
          if (excluded(x, z)) continue;
          const y0 = tmGround(x, z);
          if (low) pk[5].add(x, y0 - 0.05, z, r2 * TAU, 1.0 + r3 * 0.9, 0.5 + r2 * 0.5, [0.78 + r2 * 0.18, 0.84 + r3 * 0.16, 0.8]);
          else if (r1 < 0.9) pk[5].add(x, y0 - 0.1, z, r2 * TAU, 1.2 + r3 * 1.6, 0.8 + r2 * 1.2, [0.82 + r2 * 0.22, 0.86 + r3 * 0.2, 0.84]);
          else pk[0].add(x, y0 - 0.1, z, r2 * TAU, 2.2 + r3 * 1.5, 3.0 + r2 * 2.2, [0.85 + r2 * 0.25, 0.9 + r3 * 0.2, 0.86]);   // (a sapling, under 5.2 m)
        }
      }
    }
    pk.forEach((t, k) => t.addTo(root, k < 3));   // (the trees cast shadows, the shrubs and the boulders do not)
    {   // crags: limestone boulders where the slope beside the road is steep
      const no = new GB(), RV = rng(3991), RC = rng(3997), crags = out.marks.pec = [], rockC = [[0.68, 0.67, 0.63], [0.6, 0.6, 0.57], [0.64, 0.6, 0.54], [0.52, 0.53, 0.5]];
      const wet = (x, z, m) => (def.streams || []).some(q => { for (let k = 0; k + 3 < q.length; k += 2) { const ux = q[k + 2] - q[k], uz = q[k + 3] - q[k + 1], t = clamp(((x - q[k]) * ux + (z - q[k + 1]) * uz) / (ux * ux + uz * uz || 1), 0, 1);
        if (Math.hypot(x - q[k] - ux * t, z - q[k + 1] - uz * t) < m) return true; } return false; });   // (no outcrop in a stream's bed: one stood on the culvert's mouth at ~1140 m)
      for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {
        if (RV() < 0.35) continue;
        const [x, z] = onSide(s, side, 6 + RV() * 60); if (excluded(x, z) || vrNear(x, z).dd < 5) continue;
        const sl = tmSlope(x, z); if (sl < 0.75) continue;
        const y = tmGround(x, z), g = scen.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(rockC[Math.floor(RV() * rockC.length)], RV, 0.08);
        // (23. 12. 2026: none on the walls themselves, where a boulder hung in the air (a slope over ~58°: drawn into `no`, so the others keep their
        // places), and on a steep slope each sits deeper, its downhill side in the ground)
        for (let q = 0; q < n; q++) { const r0 = 2 + RV() * 4, qx = x + (RV() - 0.5) * 8, qz = z + (RV() - 0.5) * 8, qy = tmGround(qx, qz); if (vrNear(qx, qz).dd < r0 + 1) continue;
          const ql = tmSlope(qx, qz);
          const cy = qy + r0 * (0.4 - 0.45 * Math.max(0, Math.min(1.6, ql) - 0.75)), ry = r0 * (1.1 + RV() * 1.0), rz = r0 * (0.6 + RV() * 0.4), ro = RV() * TAU, bc = vary(b0, RV, 0.08);
          rock(no, qx, cy, qz, r0 * 0.8, ry, rz, ro, bc, RV, 0.35);   // (the old shape only for its draws of RV: the others keep their places)
          if (!(sl > 1.6 || ql > 1.6 || excluded(qx, qz) || wet(qx, qz, r0 * 0.9 + 1.2))) { crags.push([qx, qz, r0]); tmCrag(g, qx, cy, qz, r0 * 0.8, ry, rz, ro, bc.map(v => v * 0.86), RC); } }
      }
    }

    /* ---- the mist: soft white banks of low cloud in the valley below the road and against the cliffs above it (no depth writes, in the fog) ---- */
    {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c); out.ownTex.push(t);
      const mat = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.7, side: THREE.DoubleSide, emissive: 0x9aa4ac }), RM = rng(3999), pos = [], uvs = [], nor = [];
      let n = 0;
      for (let k = 0; k < 600 && n < 36; k++) {
        const x2 = P.bx0 - 300 + RM() * (P.bx1 - P.bx0 + 600), z2 = P.bz0 - 300 + RM() * (P.bz1 - P.bz0 + 600), d = vrDist(x2, z2); if (d < 90 || d > 520) continue;
        const gy = d < 420 ? tmGround(x2, z2) : farAt(x2, z2), lowR = T.hy[0], y = gy + 18 + RM() * 30;
        if (y > lowR - 25 && RM() < 0.7) continue;   // (mostly down in the valley, below the road's foot)
        const nn = vrNear(x2, z2); if (nn.i >= 0 && Math.abs(nn.h - y) < 30 && nn.d < 140) continue;   // (never over the road itself)
        const sc = 120 + RM() * 160, sb = sc * (0.5 + RM() * 0.4), a = RM() * PI, ca = Math.cos(a), sa = Math.sin(a), Q = (u, v) => [x2 + ca * u * sc / 2 - sa * v * sb / 2, y, z2 + sa * u * sc / 2 + ca * v * sb / 2];
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(...Q(u, v)); uvs.push((u + 1) / 2, (v + 1) / 2); nor.push(0, 1, 0); }
        n++;
      }
      if (n) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.computeBoundingSphere();
        const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; m.matrixAutoUpdate = false; root.add(m); }   // (one mesh: one draw)
      out.mist = n;
    }

    /* ---- finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true); out.marks.pecKamen = tmPecKamen(sceneryGroup);
    fac.addTo(sceneryGroup, ouCutMat(new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), cut), true, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: tmAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: tmAtlas2(def.curves || []), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    const krpe = tmKrpe(root, cut);
    try { if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'tianmen', { gH: tmGround, slope: tmSlope }); } finally { krpe(); }   // (the roadside ground for the chase camera: js/world-chase-bt13.js)
    tmRobLevel(root);   // (no patch of the verge hung from an upper leg over the wall)
    if (def.bankina) out.robBankina = tmRobClean(root);
    out.robGrm = tmRobGrm(root);
    const nLod = tmFarLod(root, pk, out);   // (NIZKA: the far plants lighter)
    out.stats = { plants: nPlants, farLod: nLod, farChunks: out.farChunks, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), steps: nSteps, cabins: nCab, brook: nBrook, stena: Math.round(nStena), side: nSide, town: nTown, mist: out.mist };   // (read by the tests)
    return out;
  }

  /* ---- the faces beside the road, the valley's far side and the mountains behind (26. 12. 2026). The faces' mesh (js/world-realizem1.js, tmWalls) and the
     valley's (js/world-dolina-bt.js) join the world after this builder: tmLica takes them as they come and gives them this file's own look, the
     shapes as they were (no draw call, no vertex more). One picture for all of them (tmLicaTex), in its channels:
     r the limestone, 16 x 16 m of a wall: beds of 1-3 m with ledges, upright joints, the dark streaks of the rain; g the low forest and shrubs on a steep
     slope, 16 x 16 m: leafy clumps with no hard edge; b a soft noise for what is large. Sources: the rock and its cover ESA WorldCover (def's lc: forest on
     85 % of the band 8-60 m from the road, bare rock on 1.2 %) and the slope of the height model; the green the measured hue (World.rastje, TMT). The
     size of the beds and the joints is not in the sources: an assumption for thick-bedded limestone ---- */
  let licaCan = null;
  const LICA_S = 512, LICA_M = 16;
  function tmLicaTex() {
    if (!licaCan) {
      const S = LICA_S, d0 = new Float32Array(S * S), RL = rng(4111);
      // (value noise that wraps: nx, ny cells over the picture)
      const vn = (x, y, nx, ny, s) => { const fx = x / S * nx, fy = y / S * ny, i = Math.floor(fx), j = Math.floor(fy); let u = fx - i, v = fy - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v);
        const h = (a, b) => rpHash(((a % nx) + nx) % nx + s * 131, ((b % ny) + ny) % ny + s * 57);
        return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
      const beds = []; for (let y = 0; y < S - 24;) { beds.push([y, 0.4 + 0.9 * RL()]); y += 32 + RL() * 64; }   // (1-3 m thick)
      const hr = new Float32Array(S * S), hg = new Float32Array(S * S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const k = y * S + x, yb = (y + 44 * (vn(x, y, 3, 4, 1) - 0.5) + 16 * (vn(x, y, 14, 16, 2) - 0.5) + S) % S;
        let b = 0; while (b + 1 < beds.length && beds[b + 1][0] <= yb) b++;
        const y0 = beds[b][0], y1 = b + 1 < beds.length ? beds[b + 1][0] : S, f = (yb - y0) / (y1 - y0);
        const joint = Math.abs(vn(x + 14 * vn(x, y, 9, 13, 39), y0 + 7, 20, 16, 3 + b) - 0.5), crack = Math.abs(vn(x + 18 * vn(x, y, 6, 9, 38), y, 23, 5, 40) - 0.5), rough = sstep(0.35, 0.7, vn(x, y, 5, 6, 37));
        hr[k] = 9 * beds[b][1] * Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.02)), 0.35) + 16 * vn(x, y, 13, 6, 41) + 9 * vn(x, y, 34, 19, 42) + 4 * vn(x, y, 88, 60, 43) + 2 * vn(x, y, 200, 170, 47) - 3 * sstep(0.05, 0, joint) * rough - 5 * sstep(0.03, 0, crack) * (1 - rough);
        hg[k] = 26 * Math.pow(vn(x, y, 9, 11, 50), 1.2) + 14 * vn(x, y, 21, 25, 51) + 8 * vn(x, y, 50, 56, 52) + 5 * vn(x, y, 120, 128, 53);
        d0[k] = 0.5 * vn(x, y, 5, 5, 60) + 0.28 * vn(x, y, 11, 11, 61) + 0.14 * vn(x, y, 27, 27, 62) + 0.08 * vn(x, y, 70, 70, 63);
      }
      const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), id = g.createImageData(S, S), D = id.data, w = (a) => (a + S) % S;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {   // (lit from above and a little from the left; the picture's top is the wall's)
        const k = y * S + x, dr = (h) => [(h[y * S + w(x + 1)] - h[y * S + w(x - 1)]) / 2, (h[w(y + 1) * S + x] - h[w(y - 1) * S + x]) / 2], a = dr(hr), q = dr(hg);
        const streak = sstep(0.55, 0.85, vn(x, y, 34, 2, 44)) * (0.5 + 0.5 * vn(x, y, 60, 6, 45));
        const lr = 0.66 + 0.1 * Math.tanh(a[1] * 0.7) + 0.05 * Math.tanh(a[0] * 0.7) + 0.011 * (hr[k] - 22) - 0.2 * streak + 0.08 * (vn(x, y, 6, 3, 46) - 0.5);
        const lg = 0.5 + 0.13 * Math.tanh(q[1] * 0.6) + 0.06 * Math.tanh(q[0] * 0.6) + 0.013 * (hg[k] - 25);
        D[k * 4] = 255 * clamp(lr, 0.05, 1); D[k * 4 + 1] = 255 * clamp(lg, 0.05, 1); D[k * 4 + 2] = 255 * clamp(d0[k], 0, 1); D[k * 4 + 3] = 255;
      }
      g.putImageData(id, 0, 0); licaCan = c;
    }
    const t = new THREE.CanvasTexture(licaCan); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = API.LOD.tier === 0 ? 1 : 4; return t;
  }
  // the faces: limestone where the attribute 'kamen' has it (the forest's clumps cut its edge), the vertex colours the green's; both pictures laid upright
  // on the wall in metres of the world, so neither is squeezed or runs down the fall line
  function tmLicaMat(t, out) {
    const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float kamen;\nvarying float vKam;\nvarying vec3 vLp;\nvarying vec2 vLn;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKam = kamen; vLp = position / ' + LICA_M.toFixed(1) + '; vLn = abs( normal.xz );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKam;\nvarying vec3 vLp;\nvarying vec2 vLn;\n' + TM_TLA).replace('#include <map_fragment>', [
        'float lW = smoothstep( 0.35, 0.65, vLn.x / ( vLn.x + vLn.y + 1e-4 ) );',
        'vec4 lT = mix( texture2D( map, vLp.xy ), texture2D( map, vLp.zy + vec2( 0.37, 0.0 ) ), lW );',
        'float lB = texture2D( map, ( vLp.xz + vLp.y * 0.7 ) * 0.21 ).b;',   // (large patches, so the 16 m do not repeat in the eye)
        'float lK = smoothstep( 0.42, 0.58, vKam + ( lB - 0.5 ) * 1.1 - ( lT.g - 0.5 ) * 0.9 );',
        'vec3 lR = mix( vec3( 0.60, 0.595, 0.56 ), vec3( 0.56, 0.49, 0.40 ), smoothstep( 0.52, 0.7, lT.b ) * 0.45 ) * ( 0.25 + 1.15 * lT.r );',
        'vec3 lG = diffuseColor.rgb * vColor * ( 0.1 + 1.8 * lT.g ) * ( 0.7 + 0.6 * lB );',
        'lG = mix( lG, tmTla( map, vLp.xz, vColor * 0.85, 0.2 ), 1.0 - smoothstep( 0.74, 0.9, length( vLn ) ) );',   // (26. 12. 2026: where the slope lies flatter than 48 to 64 degrees, the forest floor from above)
        'diffuseColor.rgb = mix( lG, tmSneg( lR, 1.0 - length( vLn ), lT.r, lT.g ), lK );'].join('\n')).replace('#include <color_fragment>', '');
    };
    m.customProgramCacheKey = () => 'tm-lica'; tmZima(m, out);
    return m;
  }
  // (26. 12. 2026) the forest floor from above, p in the picture's units (16 m), c the vertices' green, s how much litter: low plants in clumps of two
  // sizes (g, turned against each other so no grid shows), between them the brown leaf litter and dark earth, in patches of 2-10 m (b)
  // (27. 12. 2026) under snow (the season winter, TM_ZIMA 1): the pictures' own browns, greens and limestone do not go through Render's seasonWorld, which
  // whitens only the vertices, so the snow is laid here: the floor under it whole but for a few dark tufts (tmTla), the rock where it lies flat and on its
  // ledges (tmSneg: f how flat, r the rock's picture); in the other seasons everything as it was
  const TM_SNEG = [
    'vec3 tmBel( float g ) { return vec3( 0.78, 0.82, 0.88 ) * ( 0.7 + 0.5 * g ); }',
    'vec3 tmSneg( vec3 c, float f, float r, float g ) {',
    '  if ( TM_ZIMA < 0.5 ) return c;',
    '  float k = max( smoothstep( 0.3, 0.55, f + ( g - 0.5 ) * 0.7 ), 0.75 * smoothstep( 0.68, 0.8, r + ( g - 0.5 ) * 0.25 ) );',
    '  return mix( mix( c, vec3( dot( c, vec3( 0.34 ) ) ), 0.5 ) * 1.12, tmBel( g ), k );',
    '}\n'].join('\n');
  // TM_ZIMA is a #define (three.js keeps it in the program's key), so the other seasons' programs carry none of it and cost what they did; Render sets
  // world.seasonKey when it paints the season: when that turns to winter or from it, the materials are compiled again
  const tmZima = (m, out) => {
    if (!out.tmZima) { let key = out.seasonKey; const list = out.tmZima = [], z = () => key === 'winter' ? '1.0' : '0.0';
      list.of = z; Object.defineProperty(out, 'seasonKey', { configurable: true, enumerable: true, get: () => key, set: (k) => { const was = z(); key = k; if (z() !== was) for (const q of list) { q.defines.TM_ZIMA = z(); q.needsUpdate = true; } } }); }
    m.defines = Object.assign({}, m.defines, { TM_ZIMA: out.tmZima.of() }); out.tmZima.push(m); };
  const TM_TLA = TM_SNEG + [
    'vec3 tmTla( sampler2D t, vec2 p, vec3 c, float s ) {',
    '  vec2 q = vec2( p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8 );',
    '  float a = texture2D( t, p * 2.3 ).g, d = texture2D( t, q * 1.13 + vec2( 0.23, 0.61 ) ).g, b = texture2D( t, q * 0.67 ).b, e = texture2D( t, p * 4.7 + vec2( 0.4, 0.1 ) ).b;',
    '  float g = 0.55 * a + 0.45 * d, k = smoothstep( 0.44, 0.6, b * 0.75 + ( 0.5 - g ) * 0.8 + ( e - 0.5 ) * 0.5 + s * 0.4 );',
    '  vec3 l = mix( vec3( 0.215, 0.175, 0.12 ), vec3( 0.13, 0.115, 0.085 ), smoothstep( 0.42, 0.62, e ) ) * ( 0.55 + 0.9 * d );',
    '  if ( TM_ZIMA > 0.5 ) return mix( tmBel( g ), vec3( 0.2, 0.205, 0.175 ), 0.6 * smoothstep( 0.6, 0.72, d * 0.6 + e * 0.4 ) );',
    '  return mix( c * ( 0.12 + 1.6 * g ), l, k * 0.7 );',
    '}\n'].join('\n');
  // the verge between the paved shoulder and the barrier: that forest floor where the vertices are green, its edge on the grey ragged (weeds and litter
  // come in over the paving), not a straight blurred band; the walls' faces, the copings and the decks as they were
  function tmGozdTla(m, t, out) {
    m.onBeforeCompile = (sh) => { sh.uniforms.uLica = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;\nvarying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position / ' + LICA_M.toFixed(1) + '; vUp = abs( normal.y );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLica;\nvarying vec3 vLp;\nvarying float vUp;\n' + TM_TLA).replace('#include <color_fragment>', [
        'float gR = ( vColor.g - vColor.b ) / max( vColor.g, 0.01 ), gN = texture2D( uLica, vLp.xz * 2.3 ).g * 0.6 + texture2D( uLica, vLp.zx * 0.9 ).b * 0.4;',
        'float gF = smoothstep( -0.03, 0.03, gR - 0.11 + ( gN - 0.5 ) * 0.45 ) * smoothstep( 0.0, 0.05, gR ) * smoothstep( 0.35, 0.6, vUp );',
        'float gP = smoothstep( -0.075, -0.04, gR ) * smoothstep( 0.8, 0.9, vUp ) * ( 1.0 - smoothstep( 0.52, 0.58, vColor.r ) );',   // (the paving's own grey up to that edge)
        'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.909 ), 0.55 * gP ) * mix( vColor, vec3( 0.485, 0.48, 0.465 ) * ( 0.8 + 0.4 * gN ), gP );',   // (0.909: the picture's mean, its pebbles calmed)
        'if ( gF > 0.004 ) diffuseColor.rgb = mix( diffuseColor.rgb, tmTla( uLica, vLp.xz, vColor * 0.85, 0.25 ), gF );'].join('\n')); };
    m.customProgramCacheKey = () => 'tm-gozdtla'; tmZima(m, out); m.needsUpdate = true;
  }
  // the outcrops in the merged scenery ('kamen' 1, tmPecKamen): the same limestone as the faces, beds and joints in the world's metres, moss where the
  // stone lies flat (before, flat facets of one green-grey each)
  function tmPecina(m, t, out) {
    const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { ob.call(m, sh, r); sh.uniforms.uLica = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float kamen;\nvarying float vKam;\nvarying vec3 vLp;\nvarying vec3 vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKam = kamen; vLp = position / ' + LICA_M.toFixed(1) + '; vLn = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLica;\nvarying float vKam;\nvarying vec3 vLp;\nvarying vec3 vLn;\n' + TM_SNEG).replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'if ( vKam > 0.5 ) {',
        '  vec4 lT = mix( texture2D( uLica, vLp.xy * 1.7 ), texture2D( uLica, vLp.zy * 1.7 + vec2( 0.37, 0.0 ) ), smoothstep( 0.35, 0.65, abs( vLn.x ) / ( abs( vLn.x ) + abs( vLn.z ) + 1e-4 ) ) );',
        '  vec4 lU = texture2D( uLica, vLp.xz * 1.9 ); float lM = smoothstep( 0.45, 0.6, vLn.y * 0.75 + ( lU.b - 0.5 ) * 0.9 + ( lU.g - 0.5 ) * 0.5 );',
        '  vec3 lR = mix( vec3( 0.56, 0.555, 0.52 ), vec3( 0.50, 0.45, 0.38 ), smoothstep( 0.5, 0.7, lT.b ) * 0.4 ) * ( 0.2 + 1.15 * lT.r );',
        '  diffuseColor.rgb = mix( lR, vec3( 0.150, 0.190, 0.105 ) * ( 0.25 + 1.5 * lU.g ), lM * 0.85 * ( 1.0 - TM_ZIMA ) );',
        '  diffuseColor.rgb = tmSneg( diffuseColor.rgb, vLn.y * 0.8, lT.r, lU.g );',
        '}'].join('\n')); };
    m.customProgramCacheKey = () => key + '|tm-pec'; tmZima(m, out); m.needsUpdate = true;
  }
  // the steep ground of the terrain's own tiles, the same way (before, the vertices' streaks 2 m apart ran together into grey folds, as cloth): the rock
  // where the vertices are grey, the forest's clumps where they are green; the gentle ground as it was
  function tmStrme(m, t, out) {
    const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { ob.call(m, sh, r); sh.uniforms.uLica = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;\nvarying vec2 vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position / ' + LICA_M.toFixed(1) + '; vLn = abs( normal.xz );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLica;\nvarying vec3 vLp;\nvarying vec2 vLn;\n' + TM_TLA).replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'if ( vSteep > 0.02 && vSteep < 1.5 ) {',
        '  vec4 lT = mix( texture2D( uLica, vLp.xy ), texture2D( uLica, vLp.zy + vec2( 0.37, 0.0 ) ), smoothstep( 0.35, 0.65, vLn.x / ( vLn.x + vLn.y + 1e-4 ) ) );',
        '  float lB = texture2D( uLica, mix( vLp.xz, vec2( vLp.x + vLp.z, vLp.y ), step( 0.8, length( vLn ) ) ) * 0.21 ).b, lS = max( vColor.r, max( vColor.g, vColor.b ) );',
        '  float lK = smoothstep( 0.42, 0.58, smoothstep( 0.2, 0.62, lS ) * 0.75 + ( lB - 0.5 ) * 0.9 - ( lT.g - 0.5 ) * 0.9 );',
        '  vec3 lG = mix( vColor, vec3( 0.15, 0.2, 0.105 ), smoothstep( 0.24, 0.4, lS ) ) * ( 0.1 + 1.8 * lT.g ) * ( 0.7 + 0.6 * lB );',
        // (27. 12. 2026: flatter than 48 to 64 degrees the forest floor from above here too, as on the faces: the upright picture ran down such a slope in smooth folds)
        '  float lF = 1.0 - smoothstep( 0.74, 0.9, length( vLn ) );',
        '  if ( lF > 0.01 ) lG = mix( lG, tmTla( uLica, vLp.xz, min( vColor, vec3( 0.21, 0.27, 0.15 ) ), 0.3 ), lF );',
        '  vec3 lR = mix( vec3( 0.60, 0.595, 0.56 ), vec3( 0.56, 0.49, 0.40 ), smoothstep( 0.52, 0.7, lT.b ) * 0.45 ) * ( 0.25 + 1.15 * lT.r );',
        '  diffuseColor.rgb = mix( diffuseColor.rgb, mix( lG, tmSneg( lR, 1.0 - length( vLn ), lT.r, lT.g ), lK ), smoothstep( 0.05, 0.6, vSteep ) );',
        '}',
        // (26. 12. 2026: the forest's gentler ground too, before one smooth green: the undergrowth's clumps and the litter between them, laid flat)
        'if ( vSteep < 0.6 ) {',
        '  float fW = smoothstep( 0.12, 0.26, ( vColor.g - vColor.b ) / max( vColor.g, 0.01 ) ) * ( 1.0 - smoothstep( 0.05, 0.6, vSteep ) );',
        '  diffuseColor.rgb = mix( diffuseColor.rgb, tmTla( uLica, vLp.xz, vColor, 0.3 ), fW );',
        '}'].join('\n')); };
    m.customProgramCacheKey = () => key + '|tm-strme'; tmZima(m, out);
  }
  // the valley's haze lets the forest through in places (g), as mist lying in it; uJas: 1 in clear weather, 0 where the fog ends under 175 m (tmDaljave)
  const tmJas = (sh, out, g) => { sh.uniforms.uJas = { get value() { const p = out.root.parent, f = p && p.fog; return f ? Math.max(0, Math.min(1, (f.far - 175) / 45)) : 1; } };
    sh.fragmentShader = 'uniform float uJas;\n' + sh.fragmentShader.replace('mix( gl_FragColor.rgb, uHz, vHz )', 'mix( gl_FragColor.rgb, uHz, vHz * mix( 1.0, 1.0 - uJas + uJas * ( 0.48 + 0.42 * smoothstep( 0.35, 0.65, ' + g + ' ) ), smoothstep( 0.6, 0.95, vHz ) ) )'); };
  // far away: the forest's light and dark in patches of ~40-250 m, the steep faces' limestone broken by it. 'lega': the point on the ground (the valley's
  // own positions are moved every frame)
  function tmDaljave(m, t, attr, out) {
    const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { ob.call(m, sh, r); sh.uniforms.uLica = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (attr ? 'attribute vec3 lega;\n' : '') + 'varying vec3 vLg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLg = ' + (attr ? 'lega' : 'position') + ';');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLica;\nvarying vec3 vLg;').replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'float dA = texture2D( uLica, ( vLg.xz + vLg.y * vec2( 0.8, -0.6 ) ) / 760.0 ).b, dB = texture2D( uLica, ( vLg.zx + vLg.y * vec2( 0.8, 0.6 ) ) / 170.0 ).b;',
        'float dS = texture2D( uLica, vec2( ( vLg.x + vLg.z ) / 420.0, vLg.y / 480.0 ) ).b;',
        // (26. 12. 2026: the crowns themselves, 4-12 m, and their stands; only smooth patches read as cloth. dR: the slope upright, for the rock's beds)
        'float dC = texture2D( uLica, ( vLg.xz + vLg.y * vec2( 0.8, 0.6 ) ) / 83.0 ).g, dD = texture2D( uLica, ( vLg.zx + vLg.y * vec2( -0.6, 0.8 ) ) / 290.0 ).g;',
        'float dR = texture2D( uLica, vec2( ( vLg.x - vLg.z ) / 130.0, vLg.y / 110.0 ) ).r;',
        'float dK = smoothstep( 0.03, 0.12, diffuseColor.r - diffuseColor.g * 0.86 + ( dS - 0.5 ) * 0.5 + ( dB - 0.5 ) * 0.25 - ( dD - 0.5 ) * 0.35 );',   // (the grey of the vertices: the steep faces)
        'diffuseColor.rgb = mix( vec3( 0.150, 0.205, 0.118 ), vec3( 0.50, 0.50, 0.47 ) * ( 0.3 + 1.05 * dR ), dK * 0.85 ) * ( 0.25 + 0.9 * dA + 0.6 * dB ) * mix( ( 0.3 + 0.85 * dC + 0.55 * dD ), 1.0, dK );',
        // (winter: the evergreen forest under snow, its crowns dark between the white, and the steep rock with the snow on its beds; the vertices are whitened then, so where the rock is comes from the picture)
        'if ( TM_ZIMA > 0.5 ) { float dZ = min( dK, smoothstep( 0.5, 0.62, dS + ( dB - 0.5 ) * 0.5 ) );',
        '  diffuseColor.rgb = mix( mix( vec3( 0.30, 0.335, 0.32 ), vec3( 0.80, 0.84, 0.89 ), smoothstep( 0.36, 0.6, dC * 0.6 + dD * 0.4 + ( dA - 0.5 ) * 0.4 ) ), mix( vec3( 0.46, 0.465, 0.46 ) * ( 0.7 + 0.5 * dR ), vec3( 0.80, 0.84, 0.89 ), smoothstep( 0.5, 0.72, dR * 0.5 + dA * 0.5 ) ), dZ ); }'].join('\n'));
      // (27. 12. 2026) the valley where the near world ends lay wholly in the fog's colour, one blank pale patch beside the road's edge: the haze there now lets
      // the forest through, more in some places than in others, as mist lying in it
      // (in the rain and the mist the near world ends sooner, its last trees in the fog's colour: before a darker valley they would stand white, so there it
      // stays in the haze; uJas 1 in clear weather, 0 where the fog ends under 175 m)
      if (attr) tmJas(sh, out, 'dA * 0.6 + dS * 0.4'); };
    m.customProgramCacheKey = () => key + '|tm-dalj' + (attr ? 'L' : ''); tmZima(m, out);
    m.needsUpdate = true;
  }
  /* ---- NIZKA (28. 12. 2026): the same looks from ONE reading of the picture for each pixel. The full materials above read it 5 to 11 times, and that alone
     made this track's frame twice as long as before them; the large patches are waves worked out at the corners here (tmVal), and the ground's and the
     verge's own grit picture (the ground reads it up to 5 times) is left out under them. The picture is laid from the side the face looks to, with no blend between two sides ---- */
  const TM_VAL = 'float tmVal( vec2 p ) { return 0.5 + 0.15 * ( sin( p.x + 1.7 * sin( p.y * 0.6 ) ) + sin( p.y * 1.3 + 1.3 * sin( p.x * 0.8 ) ) ); }\n',
    TM_LO_V = TM_VAL + 'varying vec3 vLp;\nvarying vec2 vLn;\nvarying float vLb;\n',
    TM_LO_VB = '\nvLp = position / ' + LICA_M.toFixed(1) + '; vLn = abs( normal.xz ); vLb = tmVal( ( vLp.xz + vLp.y * 0.7 ) * 4.0 );',
    TM_LO_F = 'uniform sampler2D uLica;\nvarying vec3 vLp;\nvarying vec2 vLn;\nvarying float vLb;\n' + TM_SNEG + [
      'vec2 tmUv( vec3 p, vec2 n ) { return dot( n, n ) < 0.67 ? p.xz * 1.6 : n.x > n.y ? p.zy : p.xy; }',
      'vec3 tmTla0( vec3 t, vec3 c, float s ) {',
      '  if ( TM_ZIMA > 0.5 ) return mix( tmBel( t.g ), vec3( 0.2, 0.205, 0.175 ), 0.6 * smoothstep( 0.6, 0.72, t.g * 0.6 + t.b * 0.4 ) );',
      '  float k = clamp( ( t.b * 0.5 + vLb * 0.25 + ( 0.5 - t.g ) * 0.8 + s * 0.4 - 0.44 ) * 6.0, 0.0, 1.0 );',
      '  return mix( c * ( 0.12 + 1.6 * t.g ), vec3( 0.175, 0.147, 0.104 ) * ( 0.55 + 0.9 * t.g ), k * 0.7 );',
      '}',
      'vec3 tmStena0( vec3 t, vec3 c, float k ) {',   // (k: how much rock)
      '  vec3 r = vec3( 0.588, 0.565, 0.512 ) * ( 0.25 + 1.15 * t.r );',
      '  return mix( mix( c * ( 0.1 + 1.8 * t.g ), vec3( 0.36, 0.385, 0.37 ) * ( 0.4 + 1.2 * t.g ), TM_ZIMA * 0.75 ) * ( 0.7 + 0.6 * vLb ), tmSneg( r, 1.0 - length( vLn ), t.r, t.g ), clamp( ( k - ( t.g - 0.5 ) * 0.9 - 0.42 ) * 6.0, 0.0, 1.0 ) );',
      '}\n'].join('\n');
  const TM_LO = {
    lica: { v: 'attribute float kamen;\nvarying float vKam;\n', vb: ' vKam = kamen + ( vLb - 0.5 ) * 1.1 + 0.1;', f: 'varying float vKam;\n', c: [
      'vec3 lT = texture2D( uLica, tmUv( vLp, vLn ) ).rgb;',
      'diffuseColor.rgb = dot( vLn, vLn ) < 0.67 ? mix( tmTla0( lT, vColor * 0.85, 0.2 ), tmStena0( lT, vColor, vKam ), step( 0.75, vKam ) ) : tmStena0( lT, vColor, vKam );'] },
    strme: { c: ['#include <color_fragment>',
      'if ( vSteep < 1.5 ) {',
      '  vec3 lT = texture2D( uLica, vSteep > 0.3 ? tmUv( vLp, vLn ) : vLp.xz * 1.6 ).rgb;',
      '  float lS = max( vColor.r, max( vColor.g, vColor.b ) ), lW = clamp( vSteep * 1.8 - 0.09, 0.0, 1.0 ), fW = clamp( ( ( vColor.g - vColor.b ) / max( vColor.g, 0.01 ) - 0.12 ) * 7.0, 0.0, 1.0 );',
      '  vec3 lG = mix( tmTla0( lT, min( vColor, vec3( 0.21, 0.27, 0.15 ) ), 0.3 ), tmStena0( lT, mix( vColor, vec3( 0.15, 0.2, 0.105 ), clamp( ( lS - 0.24 ) * 6.0, 0.0, 1.0 ) ), clamp( ( lS - 0.2 ) * 2.4, 0.0, 1.0 ) * 0.75 + ( vLb - 0.5 ) * 0.9 ), clamp( ( dot( vLn, vLn ) + ( lT.g - 0.5 ) * 0.5 - 0.42 ) * 3.0, 0.0, 1.0 ) );',
      '  diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.62 + 0.55 * lT.g ), lG, max( lW, fW ) );',
      '}'] },
    gozdtla: { c: [
      'float gR = ( vColor.g - vColor.b ) / max( vColor.g, 0.01 ), gU = 1.0 - dot( vLn, vLn ); vec3 lT = texture2D( uLica, vLp.xz * 1.8 ).rgb; float gN = lT.g * 0.6 + lT.b * 0.4;',
      'float gF = clamp( ( gR - 0.11 + ( gN - 0.5 ) * 0.45 ) * 16.0 + 0.5, 0.0, 1.0 ) * clamp( gR * 20.0, 0.0, 1.0 ) * step( 0.25, gU );',
      'float gP = clamp( ( gR + 0.075 ) * 28.0, 0.0, 1.0 ) * step( 0.7, gU ) * ( 1.0 - clamp( ( vColor.r - 0.52 ) * 16.0, 0.0, 1.0 ) );',
      'diffuseColor.rgb = mix( mix( vColor, vec3( 0.485, 0.48, 0.465 ), gP ) * ( 0.62 + 0.58 * gN ), tmTla0( lT, vColor * 0.85, 0.25 ), gF );'] },
    pec: { v: 'attribute float kamen;\nvarying float vKam;\nvarying float vNy;\n', vb: ' vKam = kamen; vNy = normal.y;', f: 'varying float vKam;\nvarying float vNy;\n', c: ['#include <color_fragment>',
      'if ( vKam > 0.5 ) {',
      '  vec3 lT = texture2D( uLica, tmUv( vLp, vLn ) * 1.7 ).rgb; float lM = clamp( ( vNy * 0.75 + ( lT.b - 0.5 ) * 0.9 + ( lT.g - 0.5 ) * 0.5 - 0.45 ) * 6.0, 0.0, 1.0 );',
      '  diffuseColor.rgb = mix( vec3( 0.55, 0.53, 0.48 ) * ( 0.2 + 1.15 * lT.r ), vec3( 0.150, 0.190, 0.105 ) * ( 0.25 + 1.5 * lT.g ), lM * 0.85 * ( 1.0 - TM_ZIMA ) );',
      '  diffuseColor.rgb = tmSneg( diffuseColor.rgb, vNy * 0.8, lT.r, lT.g );',
      '}'] },
  };
  function tmNizka(m, t, kind, out) {
    const ob = m.onBeforeCompile, key = m.customProgramCacheKey(), K = TM_LO[kind], own = kind === 'lica' || kind === 'gozdtla'; const bare = kind === 'strme' || kind === 'gozdtla';   // (the grit picture stays on the material, tmWalls knows the verge by it; only its readings go)
    m.onBeforeCompile = (sh, r) => { if (!own) ob.call(m, sh, r); sh.uniforms.uLica = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (K.v || '') + TM_LO_V).replace('#include <begin_vertex>', '#include <begin_vertex>' + TM_LO_VB + (K.vb || ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (K.f || '') + TM_LO_F).replace('#include <color_fragment>', K.c.join('\n')); if (bare) sh.fragmentShader = '#undef USE_MAP\n' + sh.fragmentShader; };
    m.customProgramCacheKey = () => (own ? '' : key + '|') + 'tm-' + kind + '0'; tmZima(m, out); m.needsUpdate = true; return m;
  }
  // (far away: the patches at the corners, on each pixel only the crowns and the rock's beds, one reading)
  function tmDaljave0(m, t, attr, out) {
    const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { ob.call(m, sh, r); sh.uniforms.uLica = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (attr ? 'attribute vec3 lega;\n' : '') + TM_VAL + 'varying vec2 vLu;\nvarying vec3 vLd;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 vLg = ' + (attr ? 'lega' : 'position') + '; vLu = ( vLg.xz + vLg.y * vec2( 0.8, 0.6 ) ) / 97.0;\n' + [
          'float dA = tmVal( vLg.xz * 0.03 ), dB = tmVal( vLg.zx * 0.13 + 2.0 ), dS = tmVal( vec2( ( vLg.x + vLg.z ) * 0.045, vLg.y * 0.05 ) );',
          'vLd = vec3( ( dS - 0.5 ) * 0.5 + ( dB - 0.5 ) * 0.25, 0.25 + 0.9 * dA + 0.6 * dB, dA * 0.6 + dS * 0.4 );'].join('\n'));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLica;\nvarying vec2 vLu;\nvarying vec3 vLd;').replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec3 lT = texture2D( uLica, vLu ).rgb;',
        'float dK = clamp( ( diffuseColor.r - diffuseColor.g * 0.86 + vLd.x - ( lT.g - 0.5 ) * 0.35 - 0.07 ) * 11.0, 0.0, 1.0 );',
        'if ( TM_ZIMA > 0.5 ) diffuseColor.rgb = mix( mix( vec3( 0.30, 0.335, 0.32 ), vec3( 0.80, 0.84, 0.89 ), smoothstep( 0.36, 0.6, lT.g + ( vLd.z - 0.5 ) * 0.4 ) ), mix( vec3( 0.46, 0.465, 0.46 ) * ( 0.7 + 0.5 * lT.r ), vec3( 0.80, 0.84, 0.89 ), smoothstep( 0.5, 0.72, lT.r * 0.5 + vLd.z * 0.5 ) ), min( dK, smoothstep( 0.5, 0.62, vLd.x + 0.5 ) ) );',
        'else diffuseColor.rgb = mix( vec3( 0.150, 0.205, 0.118 ) * ( 0.3 + 1.4 * lT.g ), vec3( 0.45, 0.455, 0.42 ) * ( 0.3 + 1.05 * lT.r ), dK ) * vLd.y;'].join('\n'));
      if (attr) tmJas(sh, out, 'vLd.z'); };
    m.customProgramCacheKey = () => key + '|tm-dalj0' + (attr ? 'L' : ''); tmZima(m, out);
    m.needsUpdate = true;
  }
  function tmLica(out) {
    const lo = API.LOD.tier === 0, dalj = lo ? tmDaljave0 : tmDaljave;   // (NIZKA: one reading for each pixel)
    const root = out.root, own = Object.prototype.hasOwnProperty.call(root, 'add'), add0 = root.add; let mat = null; const L = out.marks.lica = { faces: 0, far: 0, valley: 0 };
    const tx = () => out.licaTex || (out.ownTex.push(out.licaTex = tmLicaTex()), out.licaTex);
    root.children.forEach(o => { if (o.userData.daljave && !o.material.userData.lica) { o.material.userData.lica = 1; dalj(o.material, tx(), false, out); L.far++; } });
    out.ground.traverse(o => { if (o.isMesh && o.geometry.attributes.steep && !o.material.userData.lica) { o.material.userData.lica = 1; if (lo) tmNizka(o.material, tx(), 'strme', out); else tmStrme(o.material, tx(), out); L.ground = (L.ground || 0) + 1; } });
    if (out.bankinaMat) { if (lo) tmNizka(out.bankinaMat, tx(), 'gozdtla', out); else tmGozdTla(out.bankinaMat, tx(), out); L.bankina = 1; }
    if (out.matV && out.marks.pecKamen) { if (lo) tmNizka(out.matV, tx(), 'pec', out); else tmPecina(out.matV, tx(), out); L.pec = out.marks.pecKamen; }
    const face = (o) => { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, kam = new Float32Array(p.count), P = API.VR, H = TMT || [1, 1, 1];
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), ny = Math.abs(n.getY(k)), fo = vrLCf(x, z, 0), bare = vrLCf(x, z, 2);
        // (the steepest, ~65 degrees and more, bares its rock in patches, less under WorldCover's forest)
        kam[k] = Math.max(bare * 0.9, sstep(0.52, 0.2, ny) * lerp(0.6, 0.46, fo));
        const q = 0.86 + 0.28 * P.n2(x * 0.09 + y * 0.05, z * 0.09), s = 1 - fo;
        c.setXYZ(k, lerp(0.175, 0.27, s) * q * H[0], lerp(0.225, 0.3, s) * q * H[1], lerp(0.115, 0.15, s) * q * H[2]); }
      g.setAttribute('kamen', new THREE.BufferAttribute(kam, 1)); c.needsUpdate = true;
      o.material = mat || (mat = lo ? tmNizka(new THREE.MeshLambertMaterial({ vertexColors: true }), tx(), 'lica', out) : tmLicaMat(tx(), out)); o.userData.lica = true; L.faces++; };
    root.add = function (...a) {
      for (const o of a) { const m = o && o.isMesh && o.material;
        // (tmWalls' slopes: the picture of the crowns, 512 px; its concrete's has 256)
        if (m && m.isMeshLambertMaterial && m.map && m.map.isCanvasTexture && m.map.image && m.map.image.width === 512 && m.vertexColors && o.geometry.attributes.uv) face(o);
        else if (m && o.name === 'dolina') { o.geometry.setAttribute('lega', new THREE.BufferAttribute(Float32Array.from(o.geometry.attributes.position.array), 3)); dalj(m, tx(), true, out); L.valley++; }
        add0.call(this, o); }
      return this; };
    Promise.resolve().then(() => { if (own) root.add = add0; else delete root.add; });   // (the world's other files add theirs in the same call)
  }

  World.ext.tianmen = (scene, tex, opts) => { const out = buildTianmen(scene, tex, opts); try { API.ownRnd(() => tmLica(out)); } catch (e) { console.error('tianmen, lica:', e); } return out; };
})();
