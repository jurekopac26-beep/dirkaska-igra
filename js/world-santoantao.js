/* =========================================================================
   WORLD — Santo Antão (theme 'santoantao'): its own builder (World.ext.santoantao). What it uses of World comes from World.api: the helpers
   bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T) copied in at each build. Built on
   Vršič's corridor (vrPrep and Los Caracoles' terrain helpers caH / caGround read the same forms: def.dem, def.lc), as Dadès; the walls
   between the legs of the hairpins as the shared world of the passes builds them (js/world-prelaz.js: copied here, that file is not changed
   for this road). The basalt cobbles of the road (saCobbleTex) are there for the other cobbled roads too: API.saCobble.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caCar, caGH, caGround, caSlope, caTileOn, clamp, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl,
    lerp, ouCutMat, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep, valueNoise2, vary, vrDist, vrFar, vrLC,
    vrLCf, vrNear, vrPrep, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); saOut = null; saSnL = []; });   // (they hold the whole world they are from: not through the other tracks)

  /* ================= SANTO ANTÃO (theme 'santoantao') =================
     The cobbled road EN1-SA-01 on the island of Santo Antão (Cape Verde): along the narrow ridge of Delgadim, over its saddle and its top and
     down six hairpins towards Ribeira Grande, on a bright afternoon with the haze of the trade wind over the sea. A look of its own: the
     ground's colours (saCol: the grassy volcanic slopes in olive green and straw with the red-brown soil showing, darker shrubs and trees, the
     bands of the terraced fields, the dark basalt and the reddish tuff in bands on the steep faces, the footpaths), the road of dark basalt
     cobbles with a kerb of bigger stones (no lines on it), the masonry walls holding the legs of the hairpins, the low basalt parapets on the
     drops (whitewashed in blocks round the hairpins), the chevrons, the two viewpoints on the saddle (def.views: a terrace on either side of
     the ridge), the plants (saTreeGeo: cypresses, eucalyptus, acacias, shrubs, agaves, tufts of grass), the small houses scattered on the
     slopes below (def.bld; generic), the land beyond the corridor and the sea (irFar). Only geographic names on the boards. */
  const SCOL = [0, 0, 0];
  let PA = null;   // the footpaths (def.paths, prepared at each build): { x, z: their points, H: a hash of their segments by PAC m cells }
  const PAC = 16;
  function pathD(x, z) {   // the distance to the nearest footpath within ~PAC m (or 1e9)
    if (!PA) return 1e9;
    const L = PA.H.get(Math.floor(x / PAC) * 65536 + Math.floor(z / PAC)); if (!L) return 1e9;
    let best = 1e9;
    for (let q = 0; q < L.length; q++) { const k = L[q], ax = PA.x[k], az = PA.z[k], ux = PA.x[k + 1] - ax, uz = PA.z[k + 1] - az, ll = ux * ux + uz * uz || 1;
      const t = clamp(((x - ax) * ux + (z - az) * uz) / ll, 0, 1), dx = x - ax - ux * t, dz = z - az - uz * t, d = dx * dx + dz * dz; if (d < best) best = d; }
    return Math.sqrt(best);
  }
  let RK = null;   // the map's bare rock (def.rocks), filled in at each build on RKC m cells: { x0, z0, nx, nz, a: 1 inside an outline }
  const RKC = 8;
  function saRocks(def, bx0, bz0, bx1, bz1) {   // the outlines filled row by row (even-odd), clipped to the corridor's box
    const nx = Math.ceil((bx1 - bx0) / RKC) + 1, nz = Math.ceil((bz1 - bz0) / RKC) + 1, a = new Uint8Array(nx * nz);
    for (const p of def.rocks || []) for (let j = 0; j < nz; j++) {
      const z = bz0 + j * RKC, xs = [];
      for (let k = 0, q = p.length - 2; k < p.length; q = k, k += 2) if ((p[k + 1] > z) !== (p[q + 1] > z)) xs.push((p[q] - p[k]) * (z - p[k + 1]) / (p[q + 1] - p[k + 1]) + p[k]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - bx0) / RKC)), e = Math.min(nx - 1, Math.floor((xs[k + 1] - bx0) / RKC)); i <= e; i++) a[j * nx + i] = 1;
    }
    return { x0: bx0, z0: bz0, nx, nz, a };
  }
  function rockF(x, z) {   // 0..1: how far (x, z) lies on the map's bare rock (softened over one cell at the outline)
    if (!RK) return 0; const gx = (x - RK.x0) / RKC, gz = (z - RK.z0) / RKC, i = Math.floor(gx), j = Math.floor(gz); if (i < 0 || j < 0 || i >= RK.nx - 1 || j >= RK.nz - 1) return 0;
    const u = gx - i, v = gz - j, k = j * RK.nx + i, a = RK.a; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + RK.nx] * (1 - u) + a[k + RK.nx + 1] * u) * v;
  }
  function saCol(x, z, h, ny, dd, nx, nz) {   // ground colour (times the grey grit map): the grass of the slopes (lc 0) olive green with patches of straw and of the
    // red-brown soil, the shrubs (lc 2) and the trees (lc 1) darker, the terraced fields (lc 6) fresh green in bands along the contours with their
    // walls between, the yards (lc 3) grey, the bare ground (lc 4) dark; on the steep faces the basalt's dark grey and the tuff's reddish bands, the
    // grass hanging on in the ledges; the footpaths and the verge trodden
    const P = API.VR, A = h + P.D.base, f = P.n4(x, z), q = P.c2(x, z), m = P.c1(x, z), s5 = P.c5(x * 1.3, z * 1.3);
    let R = 0.465, G = 0.462, B = 0.305;
    const fc = clamp((nx || 0) * 0.8 + (nz || 0) * 0.5, -0.4, 0.4) * 2.5;   // (-1 west and north .. 1 east and south: the satellite's slopes, greener and browner)
    R += fc * 0.022; G -= fc * 0.014;
    const dry = sstep(0.45, 0.8, m) * 0.6; R = lerp(R, 0.6, dry); G = lerp(G, 0.555, dry); B = lerp(B, 0.375, dry);   // (straw)
    const soil = sstep(0.55, 0.84, q) * 0.6; R = lerp(R, 0.53, soil); G = lerp(G, 0.405, soil); B = lerp(B, 0.29, soil);   // (the red-brown soil)
    const sh = vrLCf(x, z, 2) * 0.55; R = lerp(R, 0.37, sh); G = lerp(G, 0.385, sh); B = lerp(B, 0.25, sh);
    const tr = vrLCf(x, z, 1) * 0.65; R = lerp(R, 0.29, tr); G = lerp(G, 0.32, tr); B = lerp(B, 0.205, tr);
    const fd = vrLCf(x, z, 6) * 0.85;
    if (fd > 0) { const band = 0.5 + 0.5 * Math.sin(A / 2.4 + P.c3(x, z) * 3), wall = sstep(0.8, 0.95, band) * 0.8;
      const fr = lerp(0.4, 0.56, s5), fg = lerp(0.5, 0.52, s5), fb = lerp(0.24, 0.33, s5);   // (green crops and the stubble)
      R = lerp(R, lerp(fr, 0.44, wall), fd); G = lerp(G, lerp(fg, 0.41, wall), fd); B = lerp(B, lerp(fb, 0.34, wall), fd); }
    const bu = vrLCf(x, z, 3) * 0.6; R = lerp(R, 0.6, bu); G = lerp(G, 0.57, bu); B = lerp(B, 0.52, bu);
    const ba = vrLCf(x, z, 4) * 0.8; R = lerp(R, 0.44, ba); G = lerp(G, 0.4, ba); B = lerp(B, 0.345, ba);
    R += (f - 0.5) * 0.08; G += (f - 0.5) * 0.08; B += (f - 0.5) * 0.055;
    const st = Math.max(sstep(0.7, 0.42, ny), rockF(x, z) * 0.7) * (1 - 0.6 * fd) * 0.35;   // (steep faces and the map's bare rock: poorer soil; the rock itself is saGround's)
    R = lerp(R, 0.42, st); G = lerp(G, 0.38, st); B = lerp(B, 0.3, st);
    const pd = pathD(x, z); if (pd < 1.3) { const t = sstep(1.3, 0.4, pd) * 0.7; R = lerp(R, 0.52, t); G = lerp(G, 0.44, t); B = lerp(B, 0.33, t); }
    if (dd < 1.8) { const t = sstep(1.8, 0.2, dd) * 0.45; R = lerp(R, 0.5, t); G = lerp(G, 0.45, t); B = lerp(B, 0.31, t); }
    SCOL[0] = R; SCOL[1] = G; SCOL[2] = B; return SCOL;
  }
  /* ---- the ground and the rock up close (25. 12. 2026, »kot v resnici«): the island's rock is chiefly basaltic lava flows with scoria between them, on
     this ridge patchily overgrown even where it is steepest (the sources: issue #2308). Pictures of our own, made once in the
     browser and kept: the jointed basalt (r: the blocks lit from above, mean 0.5; g: where plants hold; b: slow noise), the dry grass on brown soil
     (colour ratios round 0.5) and the shrubs seen from afar (r: tone, g: cover, b: a second cover) ---- */
  let saTx = null;
  // (the pictures read many times a pixel take the nearest of their smaller copies, not a mix of two)
  const saAn = () => { for (const k of ['rock','clump','leaf','turf']) if (saTx[k]) saTx[k].minFilter = THREE.LinearMipmapNearestFilter; for (const k in saTx) saTx[k].anisotropy = k === 'cob' ? 8 : LOD.tier === 0 || k === 'rock' || k === 'clump' || k === 'leaf' || k === 'turf' ? 1 : k === 'edge' ? 4 : 2; return saTx; };   // (the lowest detail reads its pictures plainly, and every one the rock and the shrubs, which are read many times a pixel; they are sent to the card anew at every visit, so this holds for that visit's tier)
  function saGroundTex() {
    if (saTx) return saAn();
    const tex = (S, f, Sy) => { const c = document.createElement('canvas'); c.width = S; c.height = Sy || S; f(c.getContext('2d'), S, Sy); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    const noise = (S, n, sd) => { const r = rng(sd), g = new Float32Array(n * n); for (let k = 0; k < g.length; k++) g[k] = r();   // (a tileable value noise, n cells across S pixels)
      const o = new Float32Array(S * S); for (let y = 0; y < S; y++) { const fy = y * n / S, j = Math.floor(fy), v = sstep(0, 1, fy - j), a = j * n, b = ((j + 1) % n) * n;
        for (let x = 0; x < S; x++) { const fx = x * n / S, i = Math.floor(fx), u = sstep(0, 1, fx - i), i1 = (i + 1) % n; o[y * S + x] = lerp(lerp(g[a + i], g[a + i1], u), lerp(g[b + i], g[b + i1], u), v); } } return o; };
    const rockT = tex(512, (x, S) => {   // 8 x 8 m
      const H = new Float32Array(S * S), Q = new Float32Array(S * S).fill(1), wob = noise(S, 24, 5204), wob2 = noise(S, 24, 5205);
      const blocks = (nx, ny, sd, amp, gap, tone) => { const r = rng(sd), cx = S / nx, cy = S / ny, px = [], py = [], h = [], q = [];
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { px.push((i + 0.12 + r() * 0.76) * cx); py.push((j + 0.12 + r() * 0.76) * cy); h.push(r()); q.push(1 - tone / 2 + r() * tone); }
        for (let y = 0; y < S; y++) for (let xx = 0; xx < S; xx++) { const k0 = y * S + xx, X = xx + (wob[k0] - 0.5) * cx * 0.5, Y = y + (wob2[k0] - 0.5) * cy * 0.5, ci = Math.floor(X / cx), cj = Math.floor(Y / cy); let f1 = 9, f2 = 9, kk = 0;
          for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ia = ci + a, jb = cj + b, k = ((jb + ny) % ny) * nx + (ia + nx) % nx;
            const dx = (X - px[k] - Math.floor(ia / nx) * S) / cx, dy = (Y - py[k] - Math.floor(jb / ny) * S) / cy, e = Math.max(Math.abs(dx) + Math.abs(dy) * 0.35, Math.abs(dy) + Math.abs(dx) * 0.35);   // (a boxy distance: blocks, not cells)
            if (e < f1) { f2 = f1; f1 = e; kk = k; } else if (e < f2) f2 = e; }
          const t = sstep(0, gap, f2 - f1); H[k0] += amp * t * (0.45 + 0.55 * h[kk]); Q[k0] *= lerp(0.62, q[kk], sstep(0, gap * 0.7, f2 - f1)); } };
      blocks(8, 6, 5201, 1, 0.16, 0.34); blocks(25, 21, 5202, 0.42, 0.2, 0.3);
      const fine = noise(S, 128, 5203), low = noise(S, 5, 5206), low2 = noise(S, 11, 5207), mid = noise(S, 34, 5208), R = new Float32Array(S * S); let m = 0;
      for (let y = 0; y < S; y++) for (let xx = 0; xx < S; xx++) { const k = y * S + xx, up = ((y + S - 2) % S) * S + xx, dn = ((y + 2) % S) * S + xx, lf = y * S + (xx + S - 2) % S, rt = y * S + (xx + 2) % S;
        R[k] = clamp(Q[k] * (1 + clamp((H[dn] - H[up]) * 0.55 + (H[rt] - H[lf]) * 0.22, -0.5, 0.55)) * (0.86 + 0.28 * fine[k]), 0.1, 2); m += R[k]; }
      m /= R.length; const im = x.createImageData(S, S), d = im.data;
      for (let k = 0; k < R.length; k++) { d[k * 4] = clamp(R[k] / m * 127, 0, 255); d[k * 4 + 1] = 255 * clamp(low2[k] * 0.55 + mid[k] * 0.45, 0, 1); d[k * 4 + 2] = 255 * clamp(low[k] * 0.7 + low2[k] * 0.3, 0, 1); d[k * 4 + 3] = 255; }
      x.putImageData(im, 0, 0); });
    const wallT = tex(LOD.tier > 0 ? 1024 : 512, (x, S, Sy) => {   // 8 x 4 m: rubble masonry of basalt, stones of 0.2-0.5 m in rough courses, the joints dark or with what is left of the mortar; on some of the stones crusts of lichen, pale grey or ochre (that there are lichens on the island's terrace walls: docs/proge/santoantao.md; how much of them: an estimate)
      const nx = 21, ny = 14, r = rng(5231), cx = S / nx, cy = Sy / ny, px = [], py = [], q = [], h = [], hue = [], F = noise(S, 128, 5232), M = noise(S, 26, 5233), W = noise(S, 60, 5234), n = S * Sy, z = S / 512, L1 = noise(S, 74, 5235), L2 = noise(S, 21, 5236), lr = rng(5237), li = [], fc = [], big = [], br = rng(5238), H = new Float32Array(n), C = new Float32Array(n * 3);
      for (let k = 0; k < nx * ny; k++) { const t = lr(); li.push(t < 0.3 ? 0.2 + lr() * 0.2 : t < 0.42 ? -0.2 - lr() * 0.2 : 0); const a = lr() * TAU, m = 0.1 + lr() * 0.3; fc.push(Math.cos(a) * m, Math.sin(a) * m); const u = br(); big.push(u < 0.18 ? 0.62 + br() * 0.1 : u < 0.5 ? 1.15 + br() * 0.4 : 0.85 + br() * 0.25, 0.1 + br() * 0.45); }   // (li: how much lichen, below nought the ochre kind; fc: the slant of the stone's face)
      for (let j = 0; j < ny; j++) { const o = r(); for (let i = 0; i < nx; i++) { px.push((i + o + (r() - 0.5) * 0.62) * cx); py.push((j + 0.5 + (r() - 0.5) * 0.5) * cy); q.push(0.62 + r() * 0.78); h.push(r()); const t = r(); hue.push(t < 0.07 ? [1.1, 0.97, 0.87] : t < 0.4 ? [1.04, 1, 0.93] : [0.98, 1, 1.02]); } }
      for (let y = 0; y < Sy; y++) for (let xx = 0; xx < S; xx++) { const k0 = y * S + xx, X = xx + (W[k0] - 0.5) * 9 * z, Y = y + (W[((y + 97) % S) * S + xx] - 0.5) * 7 * z, ci = Math.floor(X / cx), cj = Math.floor(Y / cy); let f1 = 9, f2 = 9, kk = 0, gx = 0, gy = 0;
        for (let b = -1; b <= 1; b++) for (let a = -2; a <= 1; a++) { const ia = ci + a, jb = cj + b, k = ((jb + ny) % ny) * nx + (ia + nx * 2) % nx;
          const dx = (X - px[k] - Math.floor(ia / nx) * S) / cx, dy = (Y - py[k] - Math.floor(jb / ny) * Sy) / cy, e = Math.max(Math.abs(dx) + Math.abs(dy) * big[k * 2 + 1], Math.abs(dy) + Math.abs(dx) * 0.3) * big[k * 2];   // (big: some stones large, others small ones wedged between them; how slanted their ends are)
          if (e < f1) { f2 = f1; f1 = e; kk = k; gx = dx; gy = dy; } else if (e < f2) f2 = e; }
        const lq = Math.abs(li[kk]), le = lq ? sstep(0, 0.07, L1[k0] * 0.55 + L2[k0] * 0.45 - 0.72 + lq) * 0.72 : 0, lc = li[kk] < 0 ? [1.3, 1.08, 0.66] : [1.32, 1.34, 1.2];
        const t = sstep(0.03, 0.2, f2 - f1), jn = lerp(0.36, 0.95, sstep(0.5, 0.66, M[k0])) * (0.8 + 0.4 * F[k0]), st = q[kk] * (0.82 + 0.36 * F[k0]) * (1 + gx * fc[kk * 2] + gy * fc[kk * 2 + 1]);
        H[k0] = t * (0.6 + 0.4 * h[kk]); for (let a = 0; a < 3; a++) C[k0 * 3 + a] = lerp(jn, lerp(st * hue[kk][a], lc[a] * (0.8 + 0.4 * F[k0]), le), t); }
      const im = x.createImageData(S, Sy), d = im.data, m = [0, 0, 0];
      for (let y = 0; y < Sy; y++) for (let xx = 0; xx < S; xx++) { const k = y * S + xx, up = ((y + Sy - z) % Sy) * S + xx, dn = ((y + z) % Sy) * S + xx, lf = y * S + (xx + S - z) % S, rt = y * S + (xx + z) % S, l = 1 + clamp((H[dn] - H[up]) * 0.75 + (H[rt] - H[lf]) * 0.3, -0.5, 0.5);
        for (let a = 0; a < 3; a++) { C[k * 3 + a] *= l; m[a] += C[k * 3 + a] / n; } }
      for (let k = 0; k < n; k++) { for (let a = 0; a < 3; a++) d[k * 4 + a] = clamp(C[k * 3 + a] / m[a] * 127, 0, 255); d[k * 4 + 3] = 255; }
      x.putImageData(im, 0, 0); }, LOD.tier > 0 ? 512 : 256);
    const turfT = tex(512, (x, S) => {   // 6 x 6 m
      const r = rng(5211), n1 = noise(S, 16, 5212), n2 = noise(S, 96, 5213), im = x.createImageData(S, S), d = im.data;
      for (let k = 0; k < S * S; k++) { const a = 0.72 + 0.34 * n1[k] + 0.5 * (n2[k] - 0.5); d[k * 4] = 138 * a; d[k * 4 + 1] = 116 * a; d[k * 4 + 2] = 84 * a; d[k * 4 + 3] = 255; }
      x.putImageData(im, 0, 0);
      const wrap = (v, R) => (v < R ? [0, S] : v > S - R ? [0, -S] : [0]);   // (near an edge also on the opposite one, so the tiles join)
      const at = (X, Y, R, f) => { for (const a of wrap(X, R)) for (const b of wrap(Y, R)) { x.save(); x.translate(X + a, Y + b); f(); x.restore(); } };
      for (let k = 0; k < 420; k++) { const X = r() * S, Y = r() * S, q = 1 + r() * r() * 4.5, g = 78 + r() * 74; at(X, Y, 8, () => { x.fillStyle = 'rgba(30,24,18,0.5)'; x.beginPath(); x.ellipse(0.8, 1.2, q * 1.1, q * 0.85, 0, 0, TAU); x.fill(); x.fillStyle = `rgb(${g},${g * 0.93},${g * 0.84})`; x.beginPath(); x.ellipse(0, 0, q, q * 0.75, k, 0, TAU); x.fill(); }); }   // (gravel)
      const pal = [[196, 178, 118], [178, 160, 100], [150, 146, 88], [126, 132, 76], [164, 138, 88], [108, 118, 66]];
      for (let k = 0; k < 520; k++) { const X = r() * S, Y = r() * S, R = 9 + r() * 17, nb = 12 + Math.floor(r() * 14), c = pal[Math.floor(r() * r() * pal.length)], sd = 5300 + k;
        at(X, Y, 28, () => { const q = rng(sd); const gr = x.createRadialGradient(0, 0, 0, 0, 0, R * 0.8); gr.addColorStop(0, 'rgba(46,40,24,0.62)'); gr.addColorStop(1, 'rgba(46,40,24,0)'); x.fillStyle = gr; x.fillRect(-R, -R, 2 * R, 2 * R);
          for (let b = 0; b < nb; b++) { const a = q() * TAU, l = R * (0.45 + q() * 0.6), w = 0.7 + q() * 0.5; x.strokeStyle = `rgb(${c.map(v => Math.round(v * w))})`; x.lineWidth = 1 + q() * 1.1; const bx = Math.cos(a), by = Math.sin(a), o = (q() - 0.5) * 0.9;
            x.beginPath(); x.moveTo(bx * R * 0.08, by * R * 0.08); x.quadraticCurveTo(bx * l * 0.6, by * l * 0.6, (bx - by * o) * l, (by + bx * o) * l); x.stroke(); } }); }
      const jm = x.getImageData(0, 0, S, S), e = jm.data, m = [0, 0, 0]; for (let k = 0; k < e.length; k += 4) for (let a = 0; a < 3; a++) m[a] += e[k + a]; for (let a = 0; a < 3; a++) m[a] /= S * S;
      for (let k = 0; k < e.length; k += 4) for (let a = 0; a < 3; a++) e[k + a] = clamp(e[k + a] / m[a] * 127, 0, 255);
      x.putImageData(jm, 0, 0); });
    const clumpT = tex(512, (x, S) => {   // 28 x 28 m
      const r = rng(5221), tone = new Float32Array(S * S).fill(0.5), cov = new Float32Array(S * S), cov2 = new Float32Array(S * S), n3 = noise(S, 128, 5222), ed = noise(S, 80, 5223);
      const put = (C, n, r0, r1) => { for (let k = 0; k < n; k++) { const X = r() * S, Y = r() * S, R = r0 + r() * r() * (r1 - r0), t = 0.8 + r() * 0.4, B = Math.ceil(R * 1.5);
        for (let b = -B; b <= B; b++) for (let a = -B; a <= B; a++) { const kx = (Math.floor(X) + a + 2 * S) % S, ky = (Math.floor(Y) + b + 2 * S) % S, q = ky * S + kx, l = Math.hypot(a, b) / R + (ed[q] - 0.5) * 0.7;
          if (l < 1) { const v = Math.min(1, (1 - l) * 4); if (v > C[q]) { C[q] = v; if (C === cov) tone[q] = clamp((0.5 - (a + b) / R * 0.17 + (n3[q] - 0.5) * 0.45) * t, 0.12, 0.95); } }
          else if (C === cov && Math.hypot(a - R * 0.35, b - R * 0.35) < R * 1.02 && cov[q] < 0.05) tone[q] = Math.min(tone[q], 0.3); } } };   // (its shadow on the ground, down and to the right)
      put(cov, 330, 5, 19); put(cov2, 60, 14, 46);
      const im = x.createImageData(S, S), d = im.data; for (let k = 0; k < S * S; k++) { d[k * 4] = 255 * tone[k]; d[k * 4 + 1] = 255 * cov[k]; d[k * 4 + 2] = 255 * cov2[k]; d[k * 4 + 3] = 255; } x.putImageData(im, 0, 0); });
    const leafT = tex(512, (x, S) => {   // crowns and bushes: rosettes of leaves over dark gaps (as many metres to the tile as the plant's uv says)
      const r = rng(5241), gy = (v) => { v = Math.round(clamp(v, 0, 255)); return `rgb(${v},${v},${v})`; };
      x.fillStyle = gy(30); x.fillRect(0, 0, S, S);
      for (let k = 0; k < 760; k++) { const X = r() * S, Y = r() * S, R = 11 + r() * 15, nb = 7 + Math.floor(r() * 5), t = 92 + r() * 74, a0 = r() * TAU, L = []; for (let b = 0; b < nb; b++) L.push(0.72 + r() * 0.4, 0.86 + r() * 0.28);
        for (const ox of X < 32 ? [0, S] : X > S - 32 ? [0, -S] : [0]) for (const oy of Y < 32 ? [0, S] : Y > S - 32 ? [0, -S] : [0]) { x.save(); x.translate(X + ox, Y + oy);
          const gr = x.createRadialGradient(0, 0, 0, 0, 0, R * 1.2); gr.addColorStop(0, 'rgba(12,12,12,0.7)'); gr.addColorStop(0.7, 'rgba(12,12,12,0.42)'); gr.addColorStop(1, 'rgba(12,12,12,0)'); x.fillStyle = gr; x.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
          for (let b = 0; b < nb; b++) { const a = a0 + b / nb * TAU, l = R * L[b * 2]; x.fillStyle = gy(t * L[b * 2 + 1] * (1 - 0.3 * Math.sin(a))); x.beginPath(); x.ellipse(Math.cos(a) * l * 0.52, Math.sin(a) * l * 0.52, l * 0.5, l * 0.17, a, 0, TAU); x.fill(); }
          x.restore(); } }
      const im = x.getImageData(0, 0, S, S), d = im.data; let m = 0; for (let k = 0; k < d.length; k += 4) m += d[k]; m /= S * S;
      /* green and blue: 4 x 4 sprays of the spurge's rosettes, seen from above (green: where there is a leaf, blue: how bright it is), one to each of a bush's outer cards */
      x.clearRect(0, 0, S, S); const C = S / 4;
      for (let n = 0; n < 16; n++) { const cx = (n % 4 + 0.5) * C, cy = (Math.floor(n / 4) + 0.5) * C, Q = [];
        for (let k = 0; k < 11; k++) { const a = k * 2.4 + r(), q = C * (0.045 + 0.078 * Math.sqrt(k)) * (0.85 + r() * 0.3); Q.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q, C * (0.105 + r() * 0.055), 1 - k / 26]); }
        for (let k = Q.length - 1; k >= 0; k--) { const [X, Y, R, h] = Q[k], nb = 8 + Math.floor(r() * 4), a0 = r() * TAU, t = (120 + r() * 70) * h;
          x.globalCompositeOperation = 'source-atop'; const gr = x.createRadialGradient(X, Y, 0, X, Y, R * 1.15); gr.addColorStop(0, 'rgba(18,18,18,0.8)'); gr.addColorStop(0.7, 'rgba(18,18,18,0.45)'); gr.addColorStop(1, 'rgba(18,18,18,0)'); x.fillStyle = gr; x.fillRect(X - R * 1.2, Y - R * 1.2, R * 2.4, R * 2.4);
          x.globalCompositeOperation = 'source-over'; for (let b = 0; b < nb; b++) { const a = a0 + (b + (r() - 0.5) * 0.4) / nb * TAU, l = R * (0.78 + r() * 0.4); x.fillStyle = gy(t * (0.75 + r() * 0.5)); x.beginPath(); x.ellipse(X + Math.cos(a) * l * 0.52, Y + Math.sin(a) * l * 0.52, l * 0.5, l * 0.16, a, 0, TAU); x.fill(); }
          x.fillStyle = gy(t * 1.35); x.beginPath(); x.arc(X, Y, R * 0.16, 0, TAU); x.fill(); } }
      const e = x.getImageData(0, 0, S, S).data;
      for (let k = 0; k < d.length; k += 4) { d[k] = clamp(d[k] / m * 127, 0, 255); d[k + 1] = e[k + 3]; d[k + 2] = e[k + 3] > 8 ? e[k] : 70; d[k + 3] = 255; }
      x.putImageData(im, 0, 0); });
    const vergeT = tex(LOD.tier > 0 ? 1024 : 512, (x, S) => {   // 7.2 x 7.2 m of the verge, red: the bare earth with its gravel and straw litter; green: the grass over it, tussock by tussock; blue: how eagerly each tussock grows (0: none), so that a thinner sward loses whole tussocks
      const r = rng(5231), z = S / 1024, n1 = noise(256, 14, 5232), im = x.createImageData(S, S), d = im.data, sh = S / 256, N1 = (X, Y) => n1[(Math.floor(Y / sh) & 255) * 256 + (Math.floor(X / sh) & 255)];
      for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k += 4) { d[k] = d[k + 1] = d[k + 2] = 84 + 34 * N1(i, j) + 34 * r(); d[k + 3] = 255; }
      x.putImageData(im, 0, 0);
      const at = (X, Y, R, f) => { for (const a of X < R ? [0, S] : X > S - R ? [0, -S] : [0]) for (const b of Y < R ? [0, S] : Y > S - R ? [0, -S] : [0]) { x.save(); x.translate(X + a, Y + b); f(); x.restore(); } }, gy = (v, a) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
      x.lineCap = 'round';
      for (let k = 0; k < 1300; k++) { const X = r() * S, Y = r() * S, l = z * (5 + r() * 15), a = r() * TAU; x.strokeStyle = gy(128 + r() * 50, 0.55); x.lineWidth = z * (0.9 + r() * 0.8); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }   // (broken straws)
      for (let k = 0; k < 2600; k++) { const X = r() * S, Y = r() * S; if (N1(X, Y) < 0.5 && r() < 0.72) continue; const q = z * (1.4 + r() * r() * 8.8), v = 92 + r() * 118, e = 0.62 + r() * 0.3, w = r() * 3.14;
        at(X, Y, 14, () => { x.fillStyle = gy(34, 0.5); x.beginPath(); x.ellipse(q * 0.28, q * 0.34, q * 1.08, q * e * 1.05, w, 0, TAU); x.fill(); x.fillStyle = gy(v, 1); x.beginPath(); x.ellipse(0, 0, q, q * e, w, 0, TAU); x.fill(); if (q > 2.4) { x.fillStyle = gy(v * 1.2, 0.8); x.beginPath(); x.ellipse(-q * 0.2, -q * 0.22, q * 0.55, q * e * 0.5, w, 0, TAU); x.fill(); } }); }   // (gravel, in patches)
      const so = x.getImageData(0, 0, S, S).data, L = []; x.clearRect(0, 0, S, S);
      for (let k = 0; k < 1450; k++) { const u = r(); L.push([26 + 229 * r(), r() * S, r() * S, z * (12 + 28 * u * Math.sqrt(u)), 108 + r() * 38, 5400 + k]); } L.sort((a, b) => a[0] - b[0]);   // (the eager ones lie on top: whole at every density)
      for (const [g, X, Y, R, t, sd] of L) at(X, Y, R * 1.7, () => { const q = rng(sd), W = R * (0.15 + q() * 0.4), wx = W * 0.9, wy = W * 0.5;   // (leaning with the wind)
        x.fillStyle = `rgb(${t * 0.42 | 0},${g | 0},0)`; x.beginPath(); x.ellipse(wx * 0.3 + R * 0.05, wy * 0.3 + R * 0.07, R * 0.4, R * (0.26 + q() * 0.12), q() * 3.14, 0, TAU); x.fill();
        for (let c = 0; c < 4; c++) { x.fillStyle = `rgb(${Math.min(255, t * [0.5, 0.82, 1.2, 1.6][c]) | 0},${g | 0},0)`; x.beginPath();   // (blades in bundles 2 to 4 cm wide at the foot, tapering: what the chase camera can still tell apart)
          for (let b = 0; b < [8, 9, 8, 4][c]; b++) { const a = q() * TAU, l = R * (0.5 + q() * 0.85), h = z * (1.4 + q() * 1.2) * [1.2, 1.1, 1, 0.8][c], bx = Math.cos(a), by = Math.sin(a), o = (q() - 0.5) * 0.7, s0 = R * q() * 0.2, mx = bx * l * 0.5, my = by * l * 0.5, ex = (bx - by * o) * l + wx, ey = (by + bx * o) * l + wy;
            x.moveTo(bx * s0 - by * h, by * s0 + bx * h); x.quadraticCurveTo(mx - by * h, my + bx * h, ex, ey); x.quadraticCurveTo(mx + by * h, my - bx * h, bx * s0 + by * h, by * s0 - bx * h); x.closePath(); }
          x.fill(); } });
      const e = x.getImageData(0, 0, S, S).data; let ms = 0, mg = 0, ng = 0; for (let k = 0; k < e.length; k += 4) { ms += so[k]; if (e[k + 3] > 127) { mg += e[k]; ng++; } } ms /= S * S; mg /= ng;
      for (let k = 0; k < e.length; k += 4) { d[k] = clamp(so[k] / ms * 127, 0, 255); d[k + 1] = e[k + 3] > 12 ? clamp(e[k] / mg * 127, 0, 255) : 110; d[k + 2] = e[k + 3] / 255 * e[k + 1]; }
      x.putImageData(im, 0, 0); });
    /* the setts and the road's edge: each stone drawn on its own (a squared oval, its rim worn round, a tone of its own), never a cell pattern */
    const wob = noise(256, 22, 5261), grit = noise(256, 90, 5262);
    const stone = (S, Sy, cx, cy, a, b, rot, wrap, put) => { const c = Math.cos(rot), s = Math.sin(rot), Bx = Math.ceil(Math.max(a, b * 0.6) * 1.12) + 3, By = Math.ceil(Math.max(b, a * 0.35) * 1.12) + 3, X0 = Math.floor(cx), Y0 = Math.floor(cy), m = Math.min(a, b);
      for (let j = -By; j <= By; j++) { let y = Y0 + j; if (wrap) y = (y + Sy) % Sy; else if (y < 0 || y >= Sy) continue;
        for (let i = -Bx; i <= Bx; i++) { const xx = (X0 + i + S) % S, dx = X0 + i + 0.5 - cx, dy = Y0 + j + 0.5 - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b, uu = u * u, vv = v * v;
          const e = (1 - Math.sqrt(Math.sqrt(uu * uu + vv * vv)) * (1 + (wob[(y & 255) * 256 + (xx & 255)] - 0.5) * 0.26)) * m; if (e > -5) put(y * S + xx, e, u, v); } } };
    const cobT = tex(1024, (x, S) => {   // 9.6 x 9.6 m of the road: 60 rows of basalt setts across it, 11 to 22 cm wide, hand laid (the rows a little wavy, the odd stone lighter, darker or sunk)
      const r = rng(5101), R = new Float32Array(S * S), C = new Float32Array(S * S), n = 60, h = S / n, TW = TAU / S;
      for (let y = 0; y < S; y++) for (let xx = 0; xx < S; xx++) R[y * S + xx] = 0.2 + 0.1 * grit[(y & 255) * 256 + (xx & 255)];
      for (let j = 0; j < n; j++) { const L = []; let sum = 0, x0 = r() * 24; while (sum < S - 9) { const l = (0.112 + r() * 0.108) * S / 9.6; L.push(l); sum += l; }
        for (const l0 of L) { const l = l0 * S / sum, cx = x0 + l / 2, k = r(), tn = k < 0.05 ? 1.26 + r() * 0.22 : k < 0.11 ? 0.62 + r() * 0.1 : 0.82 + r() * 0.36, sunk = r() < 0.07 ? 0.82 : 1, ky = r(), kd = ky < 0.05 ? 2 : ky < 0.34 ? 1 : 0, ti = kd === 2 ? 1.05 + r() * 0.5 : kd ? 0.35 + r() * 0.5 : -0.6 + r() * 0.6, fa = r() * TAU, fk = 0.05 + r() * 0.17, fx = Math.cos(fa) * fk, fy = Math.sin(fa) * fk, fo = (r() - 0.5) * 0.9;   // (kd: dense blue-grey basalt, weathered brownish, reddish scoria with its pits; f*: the split top is two planes meeting along an edge)
          const cy = (j + 0.5) * h + 2 * Math.sin(cx * TW * 2 + j * TAU / 20) + 1.3 * Math.sin(cx * TW * 5 - j * TAU / 30);
          stone(S, S, cx, cy, l / 2 - 0.15 - r() * 0.8, h / 2 - 0.1 - r() * 0.9, (r() - 0.5) * 0.16, true, (q, e, u, v) => { const g = sstep(-0.3, 1.1, e); if (g <= 0) return; const rim = sstep(5.5, 0.5, e), f = grit[((q >> 10) * 3 & 255) * 256 + (q * 3 & 255)];
            const k2 = tn * sunk * (0.45 - 0.15 * (u * 0.55 + v * 0.75) * rim) * (0.84 + 0.16 * sstep(0.3, 4, e)) * (0.88 + 0.24 * f) * (1 + clamp((u * fx + v * fy) * 1.5 + (u * fy - v * fx > fo * fk ? 0.05 : -0.05), -0.2, 0.2)) * (kd && f > 0.68 && rim < 0.5 ? (kd === 2 ? 0.66 : 0.82) : 1); R[q] = lerp(R[q], k2, g); C[q] = lerp(C[q], ti, g); });
          x0 += l; } }
      const im = x.createImageData(S, S), d = im.data; for (let k = 0; k < S * S; k++) { const v = R[k] * 255, c = C[k], s = sstep(0.36, 0.24, R[k]); d[k * 4] = clamp(v * (1 + c * 0.09 + 0.06 * s), 0, 255); d[k * 4 + 1] = clamp(v, 0, 255); d[k * 4 + 2] = clamp(v * (1.03 - c * 0.07 - 0.13 * s), 0, 255); d[k * 4 + 3] = 255; } x.putImageData(im, 0, 0); });
    cobT.anisotropy = 8;
    const edgeT = tex(2048, (x, S, Sy) => {   // 12.8 m of the road's edge, 4.2 to 5.8 m from its middle: r the lit tone (0.5: plain ground), g where a stone lies, b the stone's own number (which are missing: the shader)
      const r = rng(5271), M = S / 12.8, R = new Float32Array(S * Sy).fill(0.5), G = new Float32Array(S * Sy), I = new Float32Array(S * Sy).fill(0.5);
      const put = (cx, o, a, b, rot, tn, id) => { stone(S, Sy, cx, (o - 4.2) * M, a, b, rot, false, (q, e, u, v) => { const g = sstep(0, 2, e); if (g <= 0) { if (G[q] < 0.05) R[q] = Math.min(R[q], lerp(0.27, 0.5, sstep(0, -5, e))); return; }   // (the ground darker along the stone)
          const f = grit[((q >> 11) * 2 & 255) * 256 + (q * 2 & 255)], k = tn * (1 - 0.36 * (u * 0.5 + v * 0.8) * sstep(9, 1, e)) * (0.78 + 0.22 * sstep(0.5, 6, e)) * (0.84 + 0.32 * f); R[q] = lerp(R[q], k, g); G[q] = Math.max(G[q], g); I[q] = id; }); };
      for (let j = 0; j < 80; j++) { let o = 4.2 + r() * 0.1; const end = 4.38 + r() * 0.13; while (o < end) { const l = 0.11 + r() * 0.1, k = r(); put((j + 0.5) * 0.16 * M, o + l / 2, 0.075 * M - 1 - r(), l / 2 * M - 1 - r(), (r() - 0.5) * 0.16, 0.45 * (k < 0.06 ? 1.3 : k < 0.12 ? 0.68 : 0.82 + r() * 0.36), r()); o += l; } }   // (the last setts of the rows, no two rows as long)
      { const L = []; let sum = 0; while (sum < 12.5) { const l = 0.2 + r() * r() * 0.42; L.push(l); sum += l + 0.02; } const k = 12.8 / sum; let s = 0; for (const l of L) { const q = r(), hw = 0.105 + r() * 0.06;   // (the row of bigger, lighter stones along the edge)
          if (r() > 0.07) put((s + l * k / 2) * M, 4.6 + (r() - 0.5) * 0.09, (l * k / 2 - 0.004 - r() * 0.02) * M, hw * M, (r() - 0.5) * 0.24, q < 0.12 ? 0.3 + r() * 0.07 : 0.4 + r() * 0.17, r()); s += (l + 0.02) * k; } }
      for (let k = 0; k < 520; k++) { const o = 4.68 + r() * r() * 1.05, a = (0.008 + r() * r() * r() * 0.05) * M; put(r() * S, o, a, a * (0.6 + r() * 0.35), r() * 3, 0.34 + r() * 0.26, r()); }   // (gravel and small stones, thinning out)
      const im = x.createImageData(S, Sy), d = im.data; for (let k = 0; k < S * Sy; k++) { d[k * 4] = clamp(255 * R[k], 0, 255); d[k * 4 + 1] = k >= S * (Sy - 1) ? 0 : 255 * G[k]; d[k * 4 + 2] = 255 * I[k]; d[k * 4 + 3] = 255; } x.putImageData(im, 0, 0); }, 256);
    edgeT.wrapT = THREE.ClampToEdgeWrapping; edgeT.flipY = false; edgeT.anisotropy = 8;
    saTx = { rock: rockT, turf: turfT, clump: clumpT, wall: wallT, leaf: leafT, cob: cobT, edge: edgeT, verge: vergeT }; return saAn();
  }
  /* a picture read inside a branch that not all four pixels of a block take has no sure steps to its neighbours, so its level of detail may come out wrong
     along the branch's edge: where the read counts fully there, its steps are taken before the branch (WebGL 1 has none: read as before) */
  const SA_TG = `#if __VERSION__ >= 300
#define saTG( t, u, x, y ) textureGrad( t, u, x, y )
#define saDX( v ) dFdx( v )
#define saDY( v ) dFdy( v )
#else
#define saTG( t, u, x, y ) texture2D( t, u )
#define saDX( v ) ( v )
#define saDY( v ) ( v )
#endif
`;
  const SA_GLSL = `
uniform sampler2D saRockT, saTurfT, saClumpT, saVergeT;
float saH1( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
vec3 saMx( sampler2D t, vec2 a, vec2 b, float k ) { return k < 0.004 ? texture2D( t, a ).rgb : k > 0.996 ? texture2D( t, b ).rgb : mix( texture2D( t, a ).rgb, texture2D( t, b ).rgb, k ); }   // (two views of a picture: only the one that counts is read)
vec3 saLook( vec3 base, vec2 p, float y, vec3 n, float st, float dist ) {   // base: the vertex colour; p: world x, z (m); st: 0 gentle .. 1 a rock face
  vec3 nz = texture2D( saRockT, p / 61.0 ).rgb; base = mix( base, vec3( 0.44, 0.437, 0.335 ) * ( 0.78 + 0.44 * nz.b ), ( 0.6 + 0.2 * smoothstep( 14.0, 60.0, dist ) ) * smoothstep( 0.08, 0.45, st ) );   // (a steep slope is baked in the grey of its rock: between the faces grows dry grass)
  float low = nz.b, away = smoothstep( 14.0, 34.0, dist ), nr = 1.0 - smoothstep( 30.0, 64.0, dist ), fc = 1.0 - smoothstep( 0.77, 0.81, n.y );
  vec2 pf = vec2( abs( n.x ) > abs( n.z ) ? p.y : p.x, - y );   // (steep ground seen from the side: its grass is not drawn out down the slope)
  float ax = smoothstep( 0.47, 0.53, abs( n.x ) / ( abs( n.x ) + abs( n.z ) + 1e-4 ) );
  float hy = y + ( low - 0.5 ) * 10.0 + ( nz.g - 0.5 ) * 2.2, fl = hy / 4.1, id = floor( fl ), f = fl - id, h = saH1( id + 3.0 );
  float want = st * mix( 1.3, 0.92, away ) + ( h - 0.5 ) * 0.45 + ( nz.g - 0.5 ) * 0.9 - 0.4, edge = 1.0 - want / 0.6;   // (a flow's face stands out in its upper part, the scree and the plants below it: rock where f > edge)
  float rk = smoothstep( 0.0, 0.07, f - edge ) * step( 0.004, st );
  vec3 c = vec3( 0.0 ), g; float pl = 1.0;
  if ( rk > 0.003 ) {
    float o = h * 7.0, up = smoothstep( 0.76, 0.84, n.y );
    vec2 u1 = mix( vec2( p.x, y ), p, step( 0.5, up ) ), u2 = mix( vec2( p.y, y ), p.yx, step( 0.5, up ) );   // (upright faces from the side, flat rock from above)
    vec3 q = saMx( saRockT, u1 / 8.0 + vec2( o, 0.0 ), u2 / 8.0 + vec2( o, 0.0 ), ax );
    float big = 0.5; if ( dist < 40.0 ) big = mix( saMx( saRockT, u1 / 29.0 + vec2( 0.0, o ), u2 / 29.0 + vec2( 0.0, o ), ax ).r, 0.5, smoothstep( 28.0, 40.0, dist ) );
    c = mix( vec3( 0.385, 0.364, 0.336 ), vec3( 0.525, 0.478, 0.418 ), h ) * ( 0.74 + 0.52 * q.b );
    float cq = mix( p.x, p.y, step( 0.5, ax ) ) / mix( 0.9, 1.9, h ) + ( nz.g - 0.5 ) * 3.0 + ( q.b - 0.5 ) * 0.55 + h * 9.0, cf = fract( cq ), top = smoothstep( 0.7, 0.8, f + ( q.g - 0.5 ) * 0.16 );
    float bs = step( 0.3, saH1( id + 17.0 ) ) * ( 1.0 - up ) * ( 1.0 - top ) * ( 1.0 - smoothstep( 55.0, 120.0, dist ) );
    c *= mix( 1.0, ( 0.8 + 0.4 * saH1( floor( cq ) + id * 7.0 ) ) * ( 0.56 + 0.44 * smoothstep( 0.0, 0.085, min( cf, 1.0 - cf ) ) ), bs * 0.85 );   // (upright cooling joints: the massive middle of a flow stands in rough columns)
    c = mix( c, vec3( 0.545, 0.372, 0.28 ) * ( 0.7 + 0.6 * q.g ), step( 0.52, saH1( id + 41.0 ) ) * top * 0.78 );   // (red-brown scoria on top of some flows)
    c *= min( q.r * 2.0, mix( 2.0, 1.25, away ) ) * mix( 1.0, 0.86, away ) * mix( 1.0, big * 2.0, 0.6 ) * mix( 1.0, 0.68 + 0.32 * smoothstep( 0.0, 0.2, f - max( edge, 0.0 ) ), 1.0 - up );   // (darker at its foot)
    pl = smoothstep( 0.55, 0.68, q.g + ( 1.0 - st ) * 0.12 + smoothstep( 0.84, 1.0, f ) * 0.25 );   // (plants in the joints and on the ledges)
  }
  if ( rk * ( 1.0 - pl ) > 0.996 ) g = c;   // (bare rock hides the ground: that is not even read there)
  else {
  vec3 t1 = vec3( 1.0 ), vg = vec3( 0.45 ), cl = vec3( 0.5, 0.0, 0.0 ), t2 = texture2D( saTurfT, vec2( p.y, -p.x ) / 17.3 ).rgb * 2.0;
  if ( nr < 0.996 ) t1 = saMx( saTurfT, p / 6.0, pf / 6.0, fc ) * 2.0;   // (each picture only where it has a share)
  if ( nr > 0.004 ) vg = saMx( saVergeT, vec2( p.y, -p.x ) / 7.2 + 0.37, pf / 7.2, fc );
  if ( away > 0.004 ) cl = saMx( saClumpT, p / 28.0, pf / 28.0, fc );
  g = base * mix( mix( vec3( 1.0 ), t1, 0.85 ), vec3( 0.25 + 1.5 * vg.g ), nr ) * mix( vec3( 1.0 ), t2, 0.55 );   // (near the camera the verge's own tussocks and earth)
  float green = smoothstep( -0.03, 0.03, base.g - base.r );
  float sl = 1.0 - smoothstep( 0.86, 0.965, n.y );
  vec2 gw = vec2( ( nz.g - 0.5 ) * 17.0, y * 0.42 + ( low - 0.5 ) * 24.0 );
  float ri = 0.5; if ( sl > 0.0 ) ri = saMx( saRockT, ( vec2( p.x, 0.0 ) + gw ) / 118.0, ( vec2( p.y, 37.0 ) + gw ) / 118.0, ax ).g;
  float cr = ( 1.0 - smoothstep( 0.0, 0.17, abs( ri - 0.5 ) ) ) * sl * ( 0.35 + 0.65 * away ) * smoothstep( 0.34, 0.6, nz.g );   // (gullies washed down the slope, ~10 m apart; between them the drier ribs)
  g *= mix( vec3( 1.0 ), mix( vec3( 0.84, 0.9, 0.84 ), vec3( 1.13, 1.07, 1.02 ), smoothstep( 0.36, 0.64, ri ) ), sl * ( 0.45 + 0.55 * away ) ) * ( 1.0 - 0.3 * cr );
  float sh = smoothstep( 0.36, 0.6, cl.g * ( 0.33 + 0.5 * low + 0.34 * green + 0.3 * cr ) + ( vg.b - 0.45 ) * 0.22 * nr ) * away;   // (shrubs painted only from ~20 m on: nearer stand the real ones; most of them in the gullies)
  g *= mix( 1.0, min( 1.0, cl.r * 2.0 ), 0.7 * ( 1.0 - sh ) * away );
  g = mix( g, vec3( 0.28, 0.305, 0.18 ) * ( 0.45 + 1.15 * cl.r ) * mix( mix( vec3( 1.0 ), t1, 0.35 ), vec3( 0.25 + 1.5 * vg.g ), nr * 0.85 ), sh * 0.85 );
  vec3 so = texture2D( saRockT, p / 2.9 ).rgb; so.r = mix( so.r, 0.5, 0.65 * smoothstep( 45.0, 110.0, dist ) );   // (bare earth and stones between the grass, spots of a metre or two)
  g = mix( g, mix( base, mix( vec3( 0.465, 0.41, 0.34 ), vec3( 0.54, 0.392, 0.282 ), smoothstep( 0.4, 0.6, low ) ), 0.75 ) * ( 0.4 + 1.15 * mix( so.r, vg.r, nr ) ), smoothstep( 0.55, 0.65, texture2D( saRockT, p.yx / 19.0 ).g * 0.7 + so.g * 0.3 + ( low - 0.5 ) * 0.16 + ( 0.45 - vg.b ) * 0.24 * nr ) * 0.72 * ( 1.0 - sh ) );
  float scr = smoothstep( 0.02, 0.3, st ) * smoothstep( -0.55, -0.05, f - edge ) * ( 1.0 - rk ) * smoothstep( 0.4, 0.55, nz.g * 0.5 + so.g * 0.5 + 0.05 ) * mix( 1.0, smoothstep( 0.46, 0.57, ri + ( so.g - 0.5 ) * 0.12 ), sl * away );   // (farther down in tongues, the grass between them)
  g = mix( g, mix( vec3( 0.455, 0.43, 0.39 ), vec3( 0.5, 0.415, 0.335 ), smoothstep( 0.4, 0.6, low ) ) * ( 0.26 + 1.36 * so.r ), scr * mix( 0.8, 0.5, away ) * ( 1.0 - sh ) );   // (the scree fallen from a face, thinning out downhill)
  g = mix( g, mix( c, g * 0.9, pl ), rk ); }
  g = base * pow( max( g / max( base, 0.02 ), 0.03 ), vec3( 1.0 + 0.5 * smoothstep( 35.0, 130.0, dist ) ) );   // (the haze takes the contrast of what lies farther: drawn stronger there)
  return g * vec3( 1.04, 1.0, 1.02 );
}
`;
  /* the same look for the lowest detail (telephones): 3 to 5 reads of the pictures instead of 12 to 16, so that a picture takes about as long as with the
     plain material; the same zones, gullies, shrubs, flows and scree, without the finest layer of grass and of the rock's own shading */
  const SA_GLSL_LO = `
uniform sampler2D saRockT, saTurfT, saClumpT, saVergeT;
float saH1( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
vec3 saLook( vec3 base, vec2 p, float y, vec3 n, float st, float dist ) {
  vec3 nz = texture2D( saRockT, p / 61.0 ).rgb; bool ew = abs( n.x ) > abs( n.z ), tp = n.y > 0.79;
  float low = nz.b, away = smoothstep( 14.0, 34.0, dist ), u = ew ? p.y : p.x, sl = 1.0 - smoothstep( 0.86, 0.965, n.y );
  base = mix( base, vec3( 0.44, 0.437, 0.335 ) * ( 0.78 + 0.44 * low ), ( 0.6 + 0.2 * away ) * smoothstep( 0.08, 0.45, st ) );
  vec2 pf = tp ? p : vec2( u, - y ), gu = vec2( u + ( ew ? 37.0 : 0.0 ) + ( nz.g - 0.5 ) * 17.0, y * 0.42 + ( low - 0.5 ) * 24.0 ) / 118.0;
  float hy = y + ( low - 0.5 ) * 10.0 + ( nz.g - 0.5 ) * 2.2, fl = hy / 4.1, id = floor( fl ), f = fl - id, h = saH1( id + 3.0 );
  float want = st * mix( 1.3, 0.92, away ) + ( h - 0.5 ) * 0.45 + ( nz.g - 0.5 ) * 0.9 - 0.4, edge = 1.0 - want / 0.6, rk = smoothstep( 0.0, 0.07, f - edge ) * step( 0.004, st );
  vec2 rq = ( tp ? p : vec2( u, y ) ) / 8.0 + vec2( h * 7.0, 0.0 );
  vec3 c = vec3( 0.0 ), g; float pl = 1.0;
  if ( rk > 0.003 ) {
    vec3 q = texture2D( saRockT, rq ).rgb; c = mix( vec3( 0.385, 0.364, 0.336 ), vec3( 0.525, 0.478, 0.418 ), h ) * ( 0.74 + 0.52 * q.b );
    c = mix( c, vec3( 0.545, 0.372, 0.28 ) * ( 0.7 + 0.6 * q.g ), step( 0.52, saH1( id + 41.0 ) ) * smoothstep( 0.7, 0.8, f + ( q.g - 0.5 ) * 0.16 ) * 0.78 );
    c *= min( q.r * 2.0, mix( 2.0, 1.25, away ) ) * mix( 1.0, 0.86, away ) * ( tp ? 1.0 : 0.68 + 0.32 * smoothstep( 0.0, 0.2, f - max( edge, 0.0 ) ) );
    pl = smoothstep( 0.55, 0.68, q.g + ( 1.0 - st ) * 0.12 + smoothstep( 0.84, 1.0, f ) * 0.25 );
  }
  if ( rk * ( 1.0 - pl ) > 0.996 ) g = c;
  else {
  vec3 vg = tp ? texture2D( saVergeT, p / 7.2 ).rgb : texture2D( saVergeT, pf / 7.2 ).rgb, cl = tp ? texture2D( saClumpT, p / 28.0 ).rgb : texture2D( saClumpT, pf / 28.0 ).rgb;
  float green = smoothstep( -0.03, 0.03, base.g - base.r ), ri = 0.5; if ( sl > 0.0 ) ri = texture2D( saRockT, gu ).g;
  float cr = ( 1.0 - smoothstep( 0.0, 0.17, abs( ri - 0.5 ) ) ) * sl * ( 0.35 + 0.65 * away ) * smoothstep( 0.34, 0.6, nz.g );
  g = base * mix( 0.25 + 1.5 * vg.g, 0.62 + 0.76 * vg.g, smoothstep( 30.0, 64.0, dist ) );
  g *= mix( vec3( 1.0 ), mix( vec3( 0.84, 0.9, 0.84 ), vec3( 1.13, 1.07, 1.02 ), smoothstep( 0.36, 0.64, ri ) ), sl * ( 0.45 + 0.55 * away ) ) * ( 1.0 - 0.3 * cr );
  float sh = smoothstep( 0.36, 0.6, cl.g * ( 0.33 + 0.5 * low + 0.34 * green + 0.3 * cr ) ) * away;
  g *= mix( 1.0, min( 1.0, cl.r * 2.0 ), 0.7 * ( 1.0 - sh ) * away ); g = mix( g, vec3( 0.28, 0.305, 0.18 ) * ( 0.45 + 1.15 * cl.r ), sh * 0.85 );
  g = mix( g, mix( base, mix( vec3( 0.465, 0.41, 0.34 ), vec3( 0.54, 0.392, 0.282 ), smoothstep( 0.4, 0.6, low ) ), 0.75 ) * ( 0.4 + 1.15 * vg.r ), smoothstep( 0.55, 0.65, nz.g * 0.85 + 0.08 + ( 0.45 - vg.b ) * 0.24 ) * 0.72 * ( 1.0 - sh ) );
  float scr = smoothstep( 0.02, 0.3, st ) * smoothstep( -0.55, -0.05, f - edge ) * ( 1.0 - rk ) * smoothstep( 0.4, 0.55, nz.g + 0.05 ) * mix( 1.0, smoothstep( 0.46, 0.57, ri ), sl * away );
  g = mix( g, mix( vec3( 0.455, 0.43, 0.39 ), vec3( 0.5, 0.415, 0.335 ), smoothstep( 0.4, 0.6, low ) ) * ( 0.26 + 1.36 * vg.r ), scr * mix( 0.8, 0.5, away ) * ( 1.0 - sh ) );
  g = mix( g, mix( c, g * 0.9, pl ), rk ); }
  g *= mix( vec3( 1.0 ), g / max( base, 0.02 ), 0.5 * smoothstep( 35.0, 130.0, dist ) );
  return g * vec3( 1.04, 1.0, 1.02 );
}
`;
  /* the higher details: the full look only near the camera, where its finest layers can be seen; from 18 to 26 m it goes over into the simple one, and
     farther off only that one is read (most of a picture's ground lies there) */
  const saBody = (g, name) => g.slice(g.indexOf('vec3 saLook(')).replace('vec3 saLook(', `vec3 ${name}(`), SA_GLSL_HI = '\n#define SA_DW\nuniform float saDw;\nfloat saRn() { return smoothstep( 0.0, 0.25, saDw ); }' + SA_GLSL.slice(0, SA_GLSL.indexOf('vec3 saLook(')) + saBody(SA_GLSL, 'saLookN') + saBody(SA_GLSL_LO, 'saLookF') + `
vec3 saLook( vec3 base, vec2 p, float y, vec3 n, float st, float dist ) {
  float e = mix( 26.0, 12.0, saRn() );   // (in the rain sooner: its streaks and haze hide the finest layers)
  bool w = saDw > 0.2; vec3 f = vec3( 0.0 );   // (the two looks overlap: each is read from where it does not count yet, so that no branch's edge falls where a picture is seen fully)
  if ( dist > 70.0 && w ) f = base * ( 0.62 + 0.7 * texture2D( saClumpT, vec2( p.x + p.y, y * 1.4 ) / 28.0 ).r );   // (there the haze leaves only the tones)
  if ( dist > e * 0.7 && ! ( dist > 85.0 && w ) ) { vec3 l = saLookF( base, p, y, n, st, dist ); f = w ? mix( l, f, smoothstep( 70.0, 85.0, dist ) ) : l; }
  if ( dist > e ) return f;
  return mix( saLookN( base, p, y, n, st, dist ), f, smoothstep( e * 0.7, e, dist ) );
}
`;
  /* a face turned from the sun gets light back from the sunlit slopes across the valley: only while the sun is stronger than the sky (day 2.0 : 1,
     evening and morning 1.7-2.0; the rain's overcast 0.8 and less: none); the slopes, the strip along the road and the road alike, so that no step
     of light shows between them */
  /* the winter's snow (the season is the player's choice; on the island itself it does not snow: docs/proge/santoantao.md): the ground's, the verge's and
     the far slopes' own, drawn by the place in the world and by the steepness, so that it is one cover from the last setts to the ridges beyond; on
     steep faces it breaks up along the noise and the rock stays bare. z, b: two noises 0..1, up: the normal's y, k: how much of it lies there. */
  /* SA_SNEG is a #define, as js/world-tianmen.js's TM_ZIMA: the snow's reads of the picture were paid in summer too (a uniform's branch is not skipped
     everywhere). Render sets world.seasonKey when it paints the season: when that turns to winter or from it, these materials are compiled again */
  let saOut = null, saSnL = [];
  const saSneg = (m) => { m.defines = Object.assign({}, m.defines, { SA_SNEG: saOut && saOut.seasonKey === 'winter' ? 1 : 0 }); saSnL.push(m); };
  // (one get and set for every build, their data by the world: the browser keeps an accessor in the object's hidden class after the object is gone, and one made in the build would hold the whole world with it)
  const saSk = new WeakMap(), saSkP = { configurable: true, enumerable: true, get() { return saSk.get(this).key; },
    set(k) { const q = saSk.get(this); q.key = k; const z = k === 'winter' ? 1 : 0; for (const m of q.L) if (m.defines.SA_SNEG !== z) { m.defines.SA_SNEG = z; m.needsUpdate = true; } } };
  const saSnegOut = (out) => { saOut = out; saSk.set(out, { key: out.seasonKey, L: saSnL }); Object.defineProperty(out, 'seasonKey', saSkP); };
  const SA_SNOW = `
vec3 saSnow( vec3 g, float z, float b, float up, float k ) { float s = smoothstep( 0.0, 0.16, up - 0.72 - ( z - 0.5 ) * 0.62 + ( k - 1.0 ) * 0.8 ); return mix( g * vec3( 0.8, 0.8, 0.84 ), vec3( 0.7, 0.725, 0.765 ) * ( 0.8 + 0.32 * b ), s ); }
`;
  const SA_FILL = `#if NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
  { vec3 saM = vec3( 0.333 ); float saSu = max( dot( directionalLights[ 0 ].color, saM ), 1e-3 );
    float saSt = smoothstep( 0.95, 1.35, saSu / max( dot( hemisphereLights[ 0 ].skyColor, saM ), 1e-3 ) );
    reflectedLight.indirectDiffuse *= 1.0 + 0.6 * saSt * ( 1.0 - smoothstep( 0.0, 0.2, dot( vLightFront, saM ) / ( saSu * PI ) ) );
    float saE = smoothstep( 1.35, 2.0, directionalLights[ 0 ].color.r / max( directionalLights[ 0 ].color.b, 1e-3 ) );   // (the low sun's red: at dusk the glow of half the sky lights the shade too, not the blue above alone, so the grey setts stay grey)
    if ( saE > 0.0 ) { vec3 saK = max( hemisphereLights[ 0 ].skyColor, vec3( 1e-3 ) ); reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), sqrt( dot( saK, saM ) / saK ), saE ); }
    reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), vec3( 0.9, 1.0, 1.14 ), saSt * ( 1.0 - saE ) ); reflectedLight.directDiffuse *= mix( vec3( 1.0 ), vec3( 1.09, 1.01, 0.91 ), saSt ); }   // (in the shade the sky's cooler light, in the sun its warm one; under the rain's overcast neither)
#endif
#include <aomap_fragment>`;
  // a wall or a rock stands across from dry ground: in the shade it gets that ground's warm light too, not the blue sky's alone (how much: an estimate; only while the sun shines, as in SA_FILL); c: which faces
  const saWarm = (c) => `#if NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
  if ( ${c} ) reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), vec3( 1.36, 1.08, 0.89 ), smoothstep( 0.95, 1.35, dot( directionalLights[ 0 ].color, vec3( 1.0 ) ) / max( dot( hemisphereLights[ 0 ].skyColor, vec3( 1.0 ) ), 1e-3 ) ) );
#endif\n`;
  function saGround(m) {   // the terrain's shared material (js/world-pikes.js pkGroundMat) with this track's look over its vertex colours
    const tx = saGroundTex(), lo = LOD.tier === 0, base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { base(sh, r); const mean = +(/pkG = mix\( pkG, mix\( pkR, ([\d.]+)/.exec(sh.fragmentShader) || [0, 0.8])[1];
      if (lo) sh.fragmentShader = sh.fragmentShader.replace('#ifdef USE_MAP\n  vec4 pkT', '#if 0\n  vec4 pkT');   // (its own grit is not seen under this look)
      else sh.fragmentShader = sh.fragmentShader.replace(/  vec4 pkT = [\s\S]*?(?=  #if NUM_DIR_LIGHTS)/, '  float pkFa = 1.0 - smoothstep( mix( 16.0, 10.0, saRn() ), mix( 23.0, 15.0, saRn() ), length( vPkV ) );\n  if ( pkFa > 0.0 ) { vec4 pkT = texture2D( map, vUv );\n').replace(/(    pkE = \( pkT[^\n]*\n  #endif\n)/, '$1  pkE *= pkFa; }\n');   // (of its own grit only the relief is seen under this look, and only near)
      Object.assign(sh.uniforms, saDez()); sh.uniforms.saRockT = { value: tx.rock }; sh.uniforms.saTurfT = { value: tx.turf }; sh.uniforms.saClumpT = { value: tx.clump }; sh.uniforms.saVergeT = { value: tx.verge };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (lo ? SA_GLSL_LO : SA_GLSL_HI) + SA_SNOW)
        .replace('#include <color_fragment>', `#include <color_fragment>\n  diffuseColor.rgb = mix( saLook( vColor * ${mean.toFixed(4)}, vec2( vUv.x, -vUv.y ) * 10.0, vPkY, normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ), pkSt, length( vPkV ) ), diffuseColor.rgb, pkW );
  if ( SA_SNEG == 1 ) { vec2 saQ = vec2( vUv.x, -vUv.y ) * 10.0; ${lo ? 'vec2 saB = texture2D( saRockT, saQ / 23.0 ).gb;' : 'vec2 saB = vec2( texture2D( saRockT, saQ / 23.0 ).g, texture2D( saRockT, saQ.yx / 9.0 ).g );'} diffuseColor.rgb = saSnow( diffuseColor.rgb, saB.x, saB.y, normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ).y, 1.0 ); }`)
        .replace('#include <aomap_fragment>', SA_FILL); };
    saSneg(m); m.customProgramCacheKey = () => key + 'saGround' + (lo ? 'L' : ''); return saHaze(m);
  }
  /* the setts' look by the place on the road (o: metres from its middle) and in the world: a slow change of tone, the joints full of earth and a film
     of dust towards the edges and between the wheels, the stones bare where the wheels run (their place: an assumption). The road's own material and
     the strip along its edge (saVerge) both read it, so no seam shows between them. */
  const SA_PAVE = `
#ifndef SA_DW
uniform float saDw;
#endif
uniform vec3 saDs;
vec3 saShine( vec3 c, float e, float k ) { e = clamp( e, 0.0, 1.0 ); return mix( c, saDs, saDw * k * mix( 0.02 + 0.8 * pow( e, 5.0 ), 0.1 + 0.7 * pow( e, 1.5 ), 0.6 ) ); }   // (the rain's shine of js/world-dez.js without its puddles and rings; e: how flat the look is)
vec3 saPave( vec3 c, vec2 p, float o ) {
  float a = abs( o ), n1 = texture2D( saRockT, p / 21.0 ).b, n2 = texture2D( saRockT, p.yx / 7.3 ).g, n3 = texture2D( saRockT, p / 83.0 ).b, l = c.g;
  float q = a + ( n1 - 0.5 ) * 0.7, tr = exp( - ( q - 1.4 ) * ( q - 1.4 ) / 0.13 ) + exp( - ( q - 3.0 ) * ( q - 3.0 ) / 0.15 );
  float d = clamp( 0.3 + 0.55 * smoothstep( 3.1, 4.5, a + ( n2 - 0.5 ) * 1.3 ) + ( n1 - 0.5 ) * 1.1 + ( n2 - 0.5 ) * 0.5 - 0.3 * tr, 0.0, 0.95 );
  c *= ( 0.8 + 0.4 * n3 ) * ( 0.88 + 0.24 * n2 );
  c = mix( c, vec3( 0.39, 0.345, 0.285 ), ( 1.0 - smoothstep( 0.24, 0.35, l ) ) * d * 0.9 );
  c = mix( c, vec3( 0.43, 0.388, 0.325 ), d * 0.3 );
  float cv = smoothstep( 0.0, 0.2, ( a - 4.38 ) * 0.5 + ( n2 - 0.5 ) * 0.75 + ( n1 - 0.5 ) * 0.6 ) * smoothstep( 3.3, 3.95, a );
  return mix( c, vec3( 0.42, 0.37, 0.303 ) * ( 0.62 + 0.76 * n2 ), cv * mix( 0.95, 0.5, smoothstep( 0.36, 0.52, l ) ) );
}`;
  const saPv = () => LOD.tier < 2 ? SA_PAVE.replace('float a = abs( o ), n1 = texture2D( saRockT, p / 21.0 ).b, n2 = texture2D( saRockT, p.yx / 7.3 ).g, n3 = texture2D( saRockT, p / 83.0 ).b,', 'vec3 z = texture2D( saRockT, p / 16.0 ).rgb; float a = abs( o ), n1 = z.b, n2 = z.g, n3 = 0.5,') : SA_PAVE;   // (below the highest detail: one read for the three)
  const saDez = () => { const U = World.dez && World.dez.U || {}; return { saDw: U.dzW || { value: 0 }, saDs: U.dzSky || { value: new THREE.Color(0.6, 0.63, 0.66) } }; };   // (the rain's shared uniforms)
  function saRoad(m, w) {   // the road: the setts; the sun's shine fades out before the strip along the edge begins, the rain's goes over into the strip's own (saShine). On top of saHaze: the haze is the second fog's
    const tx = saGroundTex(), lo = LOD.tier === 0, base = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { base.call(m, sh, r); Object.assign(sh.uniforms, saDez()); sh.uniforms.saRockT = { value: tx.rock };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSaP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSaP = vec3( position.xz, 1.0 - abs( dot( normalize( ( modelViewMatrix * vec4( position, 1.0 ) ).xyz ), normalize( normalMatrix * normal ) ) ) );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSaP;\nuniform sampler2D saRockT;' + saPv()).replace('#include <aomap_fragment>', SA_FILL)
        .replace('#include <map_fragment>', `float saO = vUv.x * 9.6 - ${w.toFixed(2)};\n  diffuseColor.rgb *= saPave( texture2D( map, vUv ).rgb, vSaP.xy, saO );`)
        .replace('#include <envmap_fragment>', `float saEn = 0.5; ${lo ? '' : 'if ( abs( saO ) > 3.05 && abs( saO ) < 4.18 ) saEn = texture2D( saRockT, vSaP.xy / 5.0 ).g; '}float saEd = smoothstep( 3.5, 4.15, abs( saO ) + ( saEn - 0.5 ) * 0.9 );\n  saEd = max( saEd, smoothstep( 4.0, 4.18, abs( saO ) ) ); vec3 saOut = outgoingLight;\n#include <envmap_fragment>\n  outgoingLight = mix( outgoingLight, saOut, saEd );`)
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\n#define SA_FG\n#undef USE_FOG\n#endif\n  vec3 saGf = gl_FragColor.rgb;\n#include <fog_fragment>\n  gl_FragColor.rgb = mix( gl_FragColor.rgb, saShine( saGf, vSaP.z, 1.0 ), saEd * smoothstep( 0.0, 0.25, saDw ) );\n#ifdef SA_FG\n#define USE_FOG\n#endif\n#include <fog_fragment>'); };   // (the clouds' shadow, js/world.js, and the rain's shine, js/world-dez.js, are put before the first of the two; saGf: without them. In the rain there is no such shadow)
    m.customProgramCacheKey = () => 'saRoad' + (lo ? 'L' : '') + key; return m;
  }
  /* the verge and the retaining walls: one material, its map the setts' own. What it draws is told by the uv: uv.x > 1000: a wall's rubble masonry
     (`fuv`: 2000 + metres / 10 along it, metres / 10 up); -7500 < uv.x < -1000: the strip from the last setts to the full grass (-2000 - metres along
     the road, metres from its middle); uv.x < -7500: the ditch and the cut bank (`duv`: -8000 - metres along the road, the point of the section);
     else the ground by the place in the world: straw-coloured grass with bare earth, its colour ratios near the satellite's (R:G:B 1.07:0.99:0.79).
     The strip has no line of its own: the rows of setts end unevenly, the bigger stones along the edge are single stones, some missing or grown over
     for a stretch, then earth and gravel, single tufts, thin dry grass and only then the full grass, each where the noise lets it (the row of bigger
     lighter stones: the sources; which of them are missing: an assumption) */
  function saVerge(m, wet) {
    const tx = saGroundTex(), lo = LOD.tier === 0, mid = LOD.tier === 1;   // (mid: the patches read from one picture, not four)
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, saDez(), { saTurfT: { value: tx.turf }, saWallT: { value: tx.wall }, saRockT: { value: tx.rock }, saClumpT: { value: tx.clump }, saEdgeT: { value: tx.edge }, saVergeT: { value: tx.verge }, saWet: { value: wet } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float sled, steep;\nvarying float vSled, vSaSt;\nvarying vec4 vSaP;\nvarying vec3 vSaN;\nvarying float vSaD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 saV = ( modelViewMatrix * vec4( position, 1.0 ) ).xyz; vSaD = length( saV ); vSaN = normal; vSled = sled; vSaSt = steep; vSaP = vec4( position, 1.0 - abs( dot( saV / vSaD, normalize( normalMatrix * normal ) ) ) );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSaP;\nvarying vec3 vSaN;\nvarying float vSaD;\nvarying float vSled, vSaSt;\nuniform sampler2D saWallT, saEdgeT;\nuniform vec3 saWet;' + (lo ? SA_GLSL_LO : SA_GLSL_HI) + SA_SNOW + saPv()).replace('#include <map_fragment>', '').replace('#include <aomap_fragment>', saWarm('vUv.x > 1000.0') + SA_FILL).replace('#include <fog_fragment>', '  gl_FragColor.rgb = saShine( gl_FragColor.rgb, vSaP.w, saSh );\n#include <fog_fragment>').replace('#include <color_fragment>', `#include <color_fragment>
  float saSh = 0.0;
  if ( vUv.x > 1000.0 ) { vec2 q = vec2( vUv.x - 2000.0, vUv.y ) * 10.0; diffuseColor.rgb *= texture2D( saWallT, vec2( q.x / 8.0, q.y / 4.0 ) ).rgb * 2.0 * ( 0.78 + 0.44 * texture2D( saRockT, q / 37.0 ).b ) * mix( vec3( 1.1, 1.06, 0.98 ), vec3( 0.86, 0.85, 0.84 ), smoothstep( 0.0, 3.5, - q.y ) ); }
  else { vec2 p = vSaP.xz; vec3 md = texture2D( saRockT, p.yx / 19.0 ).rgb; vec2 q2 = vec2( p.y, - p.x ) / 7.2 + 0.37; ${lo ? 'float nb = 0.45;' : 'bool fr = vSaD > 18.0 && saDw > 0.2; ' + (mid ? '' : 'bool fn = vSaD < 19.0 || saDw <= 0.2; float f9 = 0.0, f43 = 0.0; if ( fn ) { f9 = texture2D( saRockT, p / 9.1 ).g; f43 = texture2D( saRockT, p / 43.0 ).b; } ') + 'float fc = fr ? 1.0 - step( 0.5, md.b ) : smoothstep( 0.47, 0.53, ' + (mid ? 'md.b' : 'f9') + ' ), nb = 0.45, na = 1.0 - smoothstep( mix( 14.0, 7.0, saRn() ), mix( 22.0, 11.0, saRn() ), vSaD ); if ( na > 0.0 ) nb = mix( nb, fc < 0.004 ? texture2D( saVergeT, p / 7.2, 3.0 ).b : fc > 0.996 ? texture2D( saVergeT, q2, 3.0 ).b : mix( texture2D( saVergeT, p / 7.2, 3.0 ).b, texture2D( saVergeT, q2, 3.0 ).b, fc ), na );'}   // (nb: how much grows round about: the same picture, blurred; fr: far in the rain, its haze hides the finer spots: fewer reads, as on the low tier; fn: those reads end a metre further on, so that at the 18 m each pixel's neighbours have read too and the level of detail is right)
    vec3 vg = ${lo ? 'md.b > 0.5 ? texture2D( saVergeT, p / 7.2 ).rgb : texture2D( saVergeT, q2 ).rgb' : 'saMx( saVergeT, p / 7.2, q2, fc )'};   // (the one picture laid two ways, so that it does not repeat: the earth, the grass, how eagerly each tussock grows)
    float wt = ${lo || mid ? 'md.b' : 'fr ? md.b : f43'}, t = vUv.x < - 7500.0 ? abs( vUv.y ) : 0.0, rg = ( vg.b - 0.45 ) * 0.4 + ( md.g - 0.5 ) * 0.7, wd = 0.14 + 0.29 * smoothstep( 14.0, 80.0, vSaD );   // (t: the point of the section, 1 the ditch's near lip, 2 its bottom, 3 the top of the bank, 4 the slope)
    float gn = smoothstep( 0.4, 0.68, wt + ( md.g - 0.5 ) * 0.35 ), hu = abs( fract( vg.b * 5.0 ) - 0.5 ) * 2.0;
    vec3 sw = mix( diffuseColor.rgb, dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) * vec3( 1.1, 1.07, 0.93 ), 0.84 ) * ( 0.8 + 0.4 * md.b ), g0 = sw * ( 0.24 + 1.52 * vg.g ) * mix( vec3( 0.93, 0.915, 0.84 ), vec3( 0.76, 0.84, 0.7 ), clamp( gn * 0.6 + 0.75 * hu * hu * hu, 0.0, 1.0 ) );   // (bleached on the dry rises, greener where the water stays, each tussock a tone of its own)
    float op = 1.0 - smoothstep( 0.04, 0.32, vSled );   // (0 where no barrier stands: js/world-sled.js filled the ditch there, no bank and no dark bottom either)
    float dn = clamp( 0.74 + 1.6 * ( wt - 0.5 ) - 1.4 * ( md.g - 0.5 ), 0.14, 1.0 ) * ( 1.0 - 0.75 * exp( - ( t - 2.0 ) * ( t - 2.0 ) / 0.1 ) * op );
    vec3 er = mix( vec3( 0.508, 0.392, 0.297 ), vec3( 0.465, 0.402, 0.335 ), smoothstep( 0.42, 0.56, md.g ) ) * ( 0.08 + 1.84 * vg.r ) * ( 0.75 + 0.5 * wt ), g; er = mix( er, sw * mix( vec3( 0.93, 0.87, 0.77 ), vec3( 0.7, 0.75, 0.6 ), gn * 0.6 ) * ( 0.3 + 1.1 * vg.r ), 0.62 * smoothstep( 0.35, 1.0, dn + 1.3 * nb - 0.1 ) );   // (dead leaves and thatch lie round the tussocks, thicker where more of them stand)
    g0 = mix( er * 1.12, g0, 0.62 + 0.38 * dn ) * mix( vec3( 1.0 ), saWet, 0.2 ); float tb = vg.b + ( vg.g - 0.5 ) * 0.6 * step( 0.05, vg.b ); g = mix( er * mix( vec3( 1.0 ), saWet, 0.25 ), g0, smoothstep( 1.0 - dn - wd, 1.0 - dn + wd, tb ) );   // (tb: a tussock frays at its dark foot, its light blades stay)   // (thinner grass: fewer tussocks, the earth and its gravel between them)
    if ( t > 1.5 && op > 0.0 ) { float s = - 8000.0 - vUv.x; vec3 bk = texture2D( saRockT, vec2( s / 2.3, t / 3.1 ) ).rgb;
      vec3 bc = mix( vec3( 0.4, 0.335, 0.265 ), vec3( 0.47, 0.41, 0.34 ), wt ) * ( 0.36 + 1.2 * bk.r ) * mix( 1.0, 0.7, smoothstep( 2.5, 2.85, t ) );   // (the cut bank: earth and stones, darker under the sod)
      g = mix( g, bc, smoothstep( 2.0, 2.3, t + rg * 0.5 ) * ( 1.0 - smoothstep( 2.7, 2.95, t + rg * 0.7 ) ) * 0.9 * op ); }
    float so = max( smoothstep( 3.0, 3.7, t + rg ) * step( 1.5, t ), smoothstep( 0.3, 0.75, vSled + ( rg * 0.9 + ( wt - 0.5 ) * 1.6 ) * 4.0 * vSled * ( 1.0 - vSled ) ) * ( 1.0 - op ) );
    if ( so > 0.0 ) { vec3 n = normalize( vSaN ); g = mix( g, saLook( diffuseColor.rgb * ${API.pkMean().toFixed(4)}, p, vSaP.y, n, vSaSt, vSaD ), so ); }   // (the last metre is the slope's own ground, with a ragged limit; the factor is the terrain's own (mean in saGround): a lower one drew a dark band along the road)
    if ( vUv.x < - 1000.0 && t == 0.0 ) { float s = - 2000.0 - vUv.x, sd = step( 0.0, vUv.y ), o = abs( vUv.y );
      ${lo ? 'vec3 rs = texture2D( saRockT, vec2( s / 29.0 + sd * 0.37, 0.31 ) ).rgb; float run = rs.b, spot = rs.g;' : 'vec3 rs = texture2D( saRockT, vec2( s / 67.0 + sd * 0.37, 0.31 ) ).rgb; float run = rs.b, spot = rs.g;' + (mid ? '' : ' if ( fn ) { float f13 = texture2D( saRockT, vec2( s / 13.0, 0.77 - sd * 0.4 ) ).g; if ( ! fr ) spot = f13; }')} float lost = smoothstep( 0.49, 0.62, run * 0.6 + spot * 0.4 );   // (stretches where the edge has gone)
      vec3 e = texture2D( saEdgeT, vec2( ( s + sd * 4.8 ) / 12.8, ( o - 4.2 ) / 1.6 ) ).rgb;
      float d = o - 4.6 + ( md.g - 0.5 ) * 1.5 - 0.85 * smoothstep( 0.5, 0.6, spot ) * ( 1.0 - lost ) + 0.3 * ( 1.0 - smoothstep( 0.42, 0.52, spot ) ) + lost * 0.42 + 3.0 * max( 0.0, o - 5.5 );   // (the bare strip: now a metre of dust and gravel, now none, the grass up to the stones)
      vec3 ee = er * mix( ( 0.5 + e.r ) * ( 0.84 + 0.32 * spot ), 1.0, smoothstep( 0.5, 1.2, d ) );   // (the earth at the edge, darker beside the stones)
      float kb = smoothstep( 4.45, 4.49, o ), th = mix( 1.02, mix( 0.62, 0.2, kb ), lost ), st = e.g * ( 1.0 - smoothstep( th - 0.04, th + 0.04, e.b ) );
      float pm = 1.0 - smoothstep( 4.22, 4.3, o + ( vg.r - 0.5 ) * 0.2 );
      vec3 pv = vec3( 0.0 ); if ( max( pm, st * ( 1.0 - kb ) ) > 0.002 ) pv = saPave( mix( texture2D( map, vec2( ( vUv.y + 4.5 ) / 9.6, s / 9.6 ) ).rgb, vec3( e.r ), st * ( 1.0 - kb ) ), p, vUv.y ) * vec3( 0.9, 0.9, 0.918 );
      vec3 c = mix( ee, pv, max( pm, st * ( 1.0 - kb ) ) );
      c = mix( c, mix( vec3( 1.0, 0.985, 0.95 ) * e.r * ( 0.96 + 0.4 * smoothstep( 0.35, 0.95, e.b ) ), ee, 0.08 + 0.34 * spot * md.g ), st * kb );   // (some of them paler: they show the edge in the dusk too)
      float de = dn * smoothstep( - 0.3, 1.15, d ), gr = smoothstep( 1.0 - de - wd, 1.0 - de + wd, tb ), sn = max( pm, st ); saSh = ( 1.0 - gr ) * mix( 0.45 * ( 1.0 - smoothstep( - 0.2, 0.9, d ) ), 1.0, sn );
      g = mix( c * mix( vec3( 1.0 ), saWet, mix( 0.8 - 0.55 * smoothstep( - 0.2, 0.45, d ), 1.0, sn ) ), g0, gr ); }   // (towards the setts tussock after tussock gives up)
    if ( SA_SNEG == 1 ) g = saSnow( g, md.g * 0.7 + vg.r * 0.3, ${lo ? 'vg.r' : 'texture2D( saRockT, p.yx / 9.0 ).g'}, 1.0 - 0.3 * vSaSt, vUv.x < - 1000.0 && t == 0.0 ? smoothstep( 4.3, 5.3, abs( vUv.y ) + ( md.g - 0.5 ) * 1.4 ) : 1.0 );   // (the road is cleared: the snow begins unevenly beyond the last stones)
    diffuseColor.rgb = g; }`); };
    saSneg(m); m.customProgramCacheKey = () => 'saVerge' + (lo ? 'L' : mid ? 'M' : ''); return saHaze(m);
  }
  // the scenery's one material (out.matV) with a surface told by the uv (v = 64 * kind + 8 + metres of height, u: metres along): 0 plain (all that has
  // no uv), 1 the ground's basalt by the place in the world (the vertex colour: a factor round 1), 2 rubble masonry, 3 the same under worn whitewash,
  // 4 masonry by the place in the world (boxes), 5 the parapet's masonry with the whitewashed 2 m blocks
  const SA_ROCK = [0, 72], SA_WALL = [0, 264], saMw = (x0, x1, y0, y1, white) => { const v = white ? 200 : 136; return [[x0, v + y0], [x1, v + y0], [x1, v + y1], [x0, v + y1]]; };   // (a wall's quad: metres along it, metres of height)
  const SA_SCEN = `
uniform sampler2D saRockT, saWallT;
varying vec2 vSaU; varying vec3 vSaN;
${SA_TG}float saH1( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
vec2 saGu( vec3 d, float s, float up ) { return mix( mix( d.xy, d.xz, up ), mix( d.zy, d.zx, up ), s ); }   // (a step of the place in the world as a step of the chosen view)
vec3 saRk( vec2 p, float y, vec3 n, float cd, vec3 dx, vec3 dy ) {   // (cd: metres from the camera; dx, dy: the place's steps to the next pixels, taken outside every branch)
  vec3 nz = texture2D( saRockT, p / 61.0 ).rgb; float h = saH1( floor( ( y + ( nz.b - 0.5 ) * 10.0 + ( nz.g - 0.5 ) * 2.2 - 0.9 ) / 4.1 ) + 3.0 );
  float ax = smoothstep( 0.42, 0.58, abs( n.x ) / ( abs( n.x ) + abs( n.z ) + 1e-4 ) ), up = step( 0.75, n.y ), o = h * 7.0;
  vec2 u1 = mix( vec2( p.x, y ), p, up ), u2 = mix( vec2( p.y, y ), p.yx, up );
  vec3 q = vec3( 0.0 ); if ( ax < 0.996 ) q = texture2D( saRockT, u1 / 5.0 + vec2( o, 0.0 ) ).rgb * ( 1.0 - ax ); if ( ax > 0.004 ) q += texture2D( saRockT, u2 / 5.0 + vec2( o, 0.0 ) ).rgb * ax;
  vec3 c = mix( vec3( 0.36, 0.338, 0.31 ), vec3( 0.48, 0.44, 0.385 ), h ) * ( 0.8 + 0.4 * nz.b ) * q.r * 2.0;
  float sd = 1.0 - up, sk = texture2D( saRockT, vec2( mix( p.x, p.y, ax ) / 2.6, y / 31.0 ) ).g;
#ifdef SA_NEAR
  float sx = step( 0.5, ax );
  if ( cd < 45.0 ) c *= mix( 1.0, 0.45 + 1.1 * saTG( saRockT, mix( u1, u2, sx ) / 1.37 + 0.31, saGu( dx, sx, up ) / 1.37, saGu( dy, sx, up ) / 1.37 ).r, 0.7 * ( 1.0 - smoothstep( 18.0, 45.0, cd ) ) );   // (its grain and hairline cracks, only from near)
#endif
  c *= 1.0 - 0.3 * sd * smoothstep( 0.52, 0.68, sk );   // (dark streaks where the water runs down)
  c = mix( c, vec3( 0.46, 0.46, 0.4 ) * ( 0.5 + q.r ), sd * smoothstep( 0.6, 0.7, q.g + ( 0.5 - sk ) * 0.25 ) * 0.5 );   // (crusts of pale lichen beside them)
  return mix( c, vec3( 0.42, 0.4, 0.27 ) * ( 0.6 + 0.8 * q.r ), up * smoothstep( 0.52, 0.66, q.g ) * 0.75 );   // (lichen and dry grass on its top)
}
`;
  function saScen(m) {
    const tx = saGroundTex(), base = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { base(sh, r); sh.uniforms.saRockT = { value: tx.rock }; sh.uniforms.saWallT = { value: tx.wall };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSaU; varying vec3 vSaN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSaU = uv; vSaN = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (LOD.tier > 0 ? '#define SA_NEAR\n' : '') + SA_SCEN).replace('#include <aomap_fragment>', saWarm('vSaU.y > 64.0 && vSaN.y < 0.7') + '#include <aomap_fragment>').replace('#include <color_fragment>', `#include <color_fragment>
  float saK = floor( vSaU.y / 64.0 ); vec3 saDx = saDX( vOuW ), saDy = saDY( vOuW );
  if ( saK > 0.5 ) { vec3 saV = normalize( vSaN );
    if ( saK < 1.5 ) diffuseColor.rgb *= saRk( vOuW.xz, vOuW.y, saV, distance( ouCam, vOuW ), saDx, saDy );
    else { bool saM = saK < 3.5 || saK > 4.5; vec2 saQ = saM ? vec2( vSaU.x, vSaU.y - saK * 64.0 - 8.0 ) : abs( saV.y ) > 0.7 ? vOuW.xz : vec2( dot( vOuW.xz, normalize( vec2( -saV.z, saV.x ) ) ), vOuW.y );
      vec3 saW = texture2D( saWallT, vec2( saQ.x / 8.0, saQ.y / 4.0 ) ).rgb * 2.0, saB = texture2D( saRockT, vOuW.xz / 3.1 + saQ.y / 5.0 ).rgb; float saL = texture2D( saRockT, vOuW.xz / 47.0 ).b, cj = 1.0;
      if ( saM && saV.y > 0.7 ) {   // the coping: single flat stones, half a metre to 80 cm each, their joints and outer edges worn
        float cu = saQ.x / 0.62, ci = floor( cu ), cf = cu - ci, j0 = 0.26 * saH1( ci ), j1 = 1.0 + 0.26 * saH1( ci + 1.0 );
        if ( cf < j0 ) { ci -= 1.0; cf += 1.0; j0 = 0.26 * saH1( ci ); j1 = 1.0 + 0.26 * saH1( ci + 1.0 ); }
        float ct = mod( saQ.y + 0.3, 1.1 ), ch0 = saH1( ci + 7.0 );
        cj = smoothstep( 0.0, 0.06, min( cf - j0, j1 - cf ) + ( saB.r - 0.5 ) * 0.05 ) * ( 0.66 + 0.34 * smoothstep( 0.0, 0.03 + 0.06 * ch0, min( ct, 0.5 - ct ) + ( saB.r - 0.5 ) * 0.05 ) );
        saW = vec3( ( 0.74 + 0.5 * ch0 ) * ( 0.7 + 0.6 * saB.r ) ) * mix( 0.4, 1.0, cj ); }
      if ( saK > 2.5 && saK < 3.5 || saK > 4.5 ) { float ch = max( smoothstep( 0.56, 0.7, saB.g + ( saL - 0.5 ) * 0.5 ), ( 1.0 - cj ) * 0.8 );   // (the whitewash worn off in places, the stones showing through it)
        if ( saK > 4.5 ) { ch = max( ch, smoothstep( 0.9, 1.04, abs( fract( saQ.x / 4.0 ) * 4.0 - 2.0 ) + ( saB.g - 0.5 ) * 0.4 ) );   // (2 m blocks painted by hand, down over the edge of the top stones)
          if ( saV.y < 0.7 ) ch = max( ch, 1.0 - smoothstep( 0.6, 0.68, mod( saQ.y, 1.1 ) + ( saB.r - 0.5 ) * 0.25 ) ); }
        diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.7 + 0.3 * min( saW.g, 1.25 ) ) * ( 0.86 + 0.28 * saB.b ), vec3( 0.56, 0.545, 0.51 ) * saW, ch );
        if ( saV.y < 0.7 ) diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.7, 0.66, 0.56 ), 0.75 * smoothstep( 0.5, 0.68, texture2D( saRockT, vec2( saQ.x / 2.3, saQ.y / 19.0 ) ).g ) ); }   // (what the rain washes down over it)
      else diffuseColor.rgb *= saW * ( 0.78 + 0.44 * saL );
      if ( saK > 4.5 && saV.y < 0.7 ) diffuseColor.rgb *= 0.7 + 0.3 * smoothstep( 0.0, 0.34, mod( saQ.y, 1.1 ) ); } }`); };   // (dust and shade where a parapet stands on the ground)
    m.customProgramCacheKey = () => 'ouCutsaScen' + (LOD.tier > 0 ? '' : 'L'); return saHaze(m);
  }
  // the plants' material: a crown or a bush (uv 1, metres to the tile) wears the leaves' texture by its place in the world, darker underneath, and its
  // outline is ragged (the gaps between the leaves let through where the crown turns away from the camera); a blade (uv 2) is lit alike on both sides
  function saLeaf(m) {
    const tx = saGroundTex(), base = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { base(sh, r); sh.uniforms.saLeafT = { value: tx.leaf }; sh.uniforms.saDw = saDez().saDw;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLfU; varying vec3 vLfN;').replace('#include <begin_vertex>', `#include <begin_vertex>
vLfU = uv; vLfN = normal;
#ifdef USE_INSTANCING
mat3 lfM = mat3( instanceMatrix ); vLfN = lfM * ( vLfN / vec3( dot( lfM[ 0 ], lfM[ 0 ] ), dot( lfM[ 1 ], lfM[ 1 ] ), dot( lfM[ 2 ], lfM[ 2 ] ) ) );
#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront')
        .replace('#include <common>', '#include <common>\nuniform float saDw; uniform sampler2D saLeafT; varying vec2 vLfU; varying vec3 vLfN;').replace('#include <color_fragment>', `#include <color_fragment>
  if ( vLfU.x > 0.5 && vLfU.x < 1.5 ) { vec3 lfN = normalize( vLfN ), lfW = pow( abs( lfN ), vec3( 5.0 ) ), lfP = vOuW / vLfU.y; float lfD = distance( ouCam, vOuW ), lfR = smoothstep( 0.0, 0.25, saDw ); lfW = max( lfW / ( lfW.x + lfW.y + lfW.z ) - mix( 0.1, 0.33, smoothstep( 14.0 - 8.0 * lfR, 26.0 - 14.0 * lfR, lfD ) ), 0.0 ); lfW /= lfW.x + lfW.y + lfW.z;
    float lfT = 0.0; if ( lfW.x > 0.0 ) lfT += texture2D( saLeafT, lfP.zy ).r * lfW.x; if ( lfW.y > 0.0 ) lfT += texture2D( saLeafT, lfP.xz ).r * lfW.y; if ( lfW.z > 0.0 ) lfT += texture2D( saLeafT, lfP.xy ).r * lfW.z;   // (each side only where it has a share)
    float lfC = 0.5; if ( lfD < 44.0 - 24.0 * lfR ) lfC = mix( texture2D( saLeafT, lfP.xz * 0.31 + lfP.y * 0.23 ).r, 0.5, smoothstep( 28.0 - 16.0 * lfR, 44.0 - 24.0 * lfR, lfD ) );   // (clumps, a few leaves' breadth; lfR: the rain hides the finer ones sooner)
    if ( lfT < 0.5 * ( 1.0 - smoothstep( 0.05, 0.65, abs( dot( lfN, normalize( ouCam - vOuW ) ) ) ) ) ) discard;
    diffuseColor.rgb *= ( 0.42 + 1.18 * lfT ) * ( 0.7 + 0.9 * lfC ) * mix( 0.7, 1.08, smoothstep( -0.6, 0.6, lfN.y ) ); }
  else if ( vLfU.x > 3.5 ) { float lfK = floor( vLfU.x * 0.25 ) - 1.0; vec2 lfQ = vec2( mod( vLfU.x, 4.0 ) - 1.0, vLfU.y );   // (a card: its spray's number, the place on it)
    if ( abs( lfQ.x - 0.5 ) > 0.5 || abs( lfQ.y - 0.5 ) > 0.5 ) discard;
    vec3 lfS = texture2D( saLeafT, ( vec2( mod( lfK, 4.0 ), floor( lfK * 0.25 ) ) + lfQ ) * 0.25 ).rgb; if ( lfS.g < 0.42 ) discard;
    diffuseColor.rgb *= 0.3 + 1.7 * lfS.b; }`); };
    m.customProgramCacheKey = () => 'ouCutsaLeaf'; return saHaze(m);
  }
  // a block of basalt: its foot half a metre in the ground (dark where it goes in, so World's contact strips are not needed round it), an outline of
  // 5-7 uneven corners, steep sides, a low top; the light between its faces and a round stone's
  function saBoulder(g, x, z, r, h, R, gY) {   // (gY(x, z): the surface it lies on, the terrain if none)
    const caGround = gY || API.caGround;
    const n = r > 0.6 ? 7 : r > 0.3 ? 6 : 5, a0 = R() * TAU, y0 = caGround(x, z), t = 0.8 + R() * 0.34, ex = 0.78 + R() * 0.44, ca = Math.cos(a0), sa = Math.sin(a0), ft = [], sh = [], tx = (R() - 0.5) * 0.35 * r, tz = (R() - 0.5) * 0.35 * r, inn = [x, y0, z];
    for (let k = 0; k < n; k++) { const a = (k + (R() - 0.5) * 0.75) / n * TAU, q = 0.8 + R() * 0.36, u = Math.cos(a) * q * ex, v = Math.sin(a) * q / ex, X = (u * ca - v * sa) * r, Z = (u * sa + v * ca) * r, w = 0.66 + R() * 0.26;
      const gy = caGround(x + X, z + Z), dy = clamp(gy - y0, -r, r) * 0.7;   // (it lies with the slope)
      ft.push([x + X * (gy < y0 ? 0.92 : 1), gy - 0.5, z + Z * (gy < y0 ? 0.92 : 1)]); sh.push([x + X * w + tx, y0 + dy + h * (0.55 + R() * 0.32), z + Z * w + tz]); }
    const top = [x + tx * 1.5, y0 + h, z + tz * 1.5], c1 = [t * 1.06, t * 1.01, t * 0.94], c0 = [t * 0.66, t * 0.61, t * 0.55], c2 = [t * 1.2, t * 1.15, t * 1.08];
    const nr = (p, f, up) => { let a = (p[0] - x) / r * 0.8 + f[0], b = up + f[1], c = (p[2] - z) / r * 0.8 + f[2]; const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
    const fn = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; const l = Math.hypot(X, Y, Z) || 1, s = X * (a[0] - x) + Z * (a[2] - z) + Y * (a[1] - y0 + 0.3) < 0 ? -1 / l : 1 / l; return [X * s, Y * s, Z * s]; };
    g.dUV = SA_ROCK;
    for (let k = 0; k < n; k++) { const j = (k + 1) % n, f = fn(ft[k], ft[j], sh[j]), e = fn(sh[k], sh[j], top);
      g.quadON(ft[k], ft[j], sh[j], sh[k], nr(ft[k], f, 0), nr(ft[j], f, 0), nr(sh[j], f, 0.35), nr(sh[k], f, 0.35), inn, c0, c0, c1, c1);
      g.triON(sh[k], sh[j], top, nr(sh[k], e, 0.35), nr(sh[j], e, 0.35), nr(top, e, 0.6), inn, c1, c1, c2); }
    g.dUV = null;
  }
  // the sky's light on the ground: a hollow and a cliff's foot see less of it, a rib and an edge more (the height against the mean of eight places 20 and
  // 50 m round about); in the vertex colours, so it costs a picture nothing
  function saSky(i, j) {
    const h = caGH(i, j); let a = 0, b = 0; for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { a += caGH(i + u * 4, j + v * 4); b += caGH(i + u * 7 + v * 7, j + v * 7 - u * 7); }
    return clamp(1.02 - (a / 4 - h) * 0.05 - (b / 4 - h) * 0.018, 0.8, 1.14);
  }
  function saGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (as caGCol, coloured by saCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = saCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, G.dd[jj * G.nx + ii], nx / l, nz / l), k = w * saSky(ii, jj);
      o[0] += c[0] * k; o[1] += c[1] * k; o[2] += c[2] * k; }
    return o;
  }
  function saSteep(g) {   // the verge's geometry g (saVerge) with the terrain's own share of rock (`steep`, saTileGeo) where it shows the slope's ground: guessed from its normal it missed the map's bare rock and broke the colour along the joint
    const G = API.VR.G, P = g.attributes.position.array, U = g.attributes.uv.array, A = new Float32Array(U.length / 2), M = new Map();
    const at = (i, j) => { const k = j * G.nx + i; let v = M.get(k); if (v === undefined) { const a = (caGH(i + 1, j) - caGH(i - 1, j)) / (2 * VRC), b = (caGH(i, j + 1) - caGH(i, j - 1)) / (2 * VRC); v = Math.max(sstep(0.78, 0.5, 1 / Math.hypot(a, 1, b)), rockF(G.x0 + i * VRC, G.z0 + j * VRC) * 0.5); M.set(k, v); } return v; };
    for (let q = 0; q < A.length; q++) if (U[q * 2] < -7500) { const gx = clamp((P[q * 3] - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((P[q * 3 + 2] - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
      A[q] = lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); }
    g.setAttribute('steep', new THREE.BufferAttribute(A, 1)); return g;
  }
  function saTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by saCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      let nx = -(caGH(i + st, j) - caGH(i - st, j)) / (2 * VRC * st), nz = -(caGH(i, j + st) - caGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = saCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)], nx, nz), ks = saSky(i, j); col[k * 3] = c[0] * ks; col[k * 3 + 1] = c[1] * ks; col[k * 3 + 2] = c[2] * ks;
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = Math.max(sstep(0.78, 0.5, ny), rockF(x, z) * 0.5);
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
  function saMergeRoad(root, mats, K) {   // the root's static vertex-coloured meshes of these materials (non-indexed, as GB makes them) joined in the order they were
    // added, K at a time: neighbouring stretches of road in one draw call; the same triangles, materials and shadow flags, so the same picture
    const by = new Map();
    for (const m of root.children) {
      if (!m.isMesh || m.isInstancedMesh || mats.indexOf(m.material) < 0 || m.matrixAutoUpdate || m.geometry.index || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) continue;
      const key = mats.indexOf(m.material) + (m.castShadow ? 'c' : '') + (m.receiveShadow ? 'r' : ''); if (!by.has(key)) by.set(key, []); by.get(key).push(m);
    }
    for (const list of by.values()) for (let a = 0; a + 1 < list.length; a += K) {
      const part = list.slice(a, a + K), g0 = part[0].geometry, names = Object.keys(g0.attributes);
      if (part.some(m => Object.keys(m.geometry.attributes).join() !== names.join())) continue;
      const g = new THREE.BufferGeometry();
      for (const nm of names) { const sz = g0.attributes[nm].itemSize, arr = new Float32Array(part.reduce((s, m) => s + m.geometry.attributes[nm].array.length, 0)); let o = 0;
        for (const m of part) { arr.set(m.geometry.attributes[nm].array, o); o += m.geometry.attributes[nm].array.length; } g.setAttribute(nm, new THREE.BufferAttribute(arr, sz)); }
      g.computeBoundingSphere(); part[0].geometry.dispose(); part[0].geometry = g;
      for (let q = 1; q < part.length; q++) { part[q].geometry.dispose(); root.remove(part[q]); }
    }
  }
  /* the roadside ground (run(): the shared chase groups) without its flat pieces: its patches of bare soil (js/world-chase-bt6.js soil: seven-sided
     fans of one colour) are left out, the ground's own shaders paint the bare earth (saLook, saVerge); its tufts, cushions and agaves (cones of
     five and six sides, little pyramids from the chase camera) are taken out and drawn by saPlants */
  function saRoadside(root, run, plantMat) {
    const own = GB.prototype.triO, K = new Map();
    GB.prototype.triO = function (a, b, c, col, inside, ...r) {
      if (inside && a[0] === inside[0] && a[2] === inside[2] && Math.abs(a[1] - inside[1] - 5) < 1e-6) return;
      if (inside && b[0] === inside[0] && b[2] === inside[2] && a[1] === c[1] && Math.abs((b[1] - a[1]) * 0.3 - (inside[1] - a[1])) < 1e-6) {
        let L = K.get(b); if (!L) K.set(b, L = { n: 0, col, tip: r[0], y: a[1], h: b[1] - a[1], r: Math.hypot(a[0] - b[0], a[2] - b[2]) }); L.n++; return; }
      return own.call(this, a, b, c, col, inside, ...r); };
    try { run(); } finally { GB.prototype.triO = own; }
    saPlants(root, K, plantMat);
  }
  /* the roadside ground's plants where its cones stood (K: apex -> { n sides, foot's height y, height h, radius r, colours }), as large as they were:
     a tuft of grass blades for a five-sided cone, a low leafy bush for a six-sided one, an agave's rosette for the pair of a cushion and its heart.
     All in one mesh per 256 m square, one material (saLeaf: uv.x 1 a leafy crown, 2 a blade) */
  // the bushes' shadow is their core's: a leaf is cut out of its triangle by the picture only (uv.x from 5 on), the whole triangles laid a dark patch round each bush
  const SA_PDEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  SA_PDEPTH.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nif ( uv.x > 3.9 ) transformed = vec3( 0.0, - 1.0e4, 0.0 );'); };
  SA_PDEPTH.customProgramCacheKey = () => 'saPlantDepth';
  function saPlants(root, K, mat) {
    const R = rng(7717), ch = new Chunks(256, true), low = LOD.tier === 0, at = (b) => b[0].toFixed(2) + ',' + b[2].toFixed(2), hearts = new Map(), base = new Map(), U = [0, 1, 2, 3, 4].map(k => k / 5 * TAU);
    for (const [b, L] of K) if (L.n === 6) { if (L.col[2] / L.tip[2] < 0.633) hearts.set(at(b), L); else base.set(at(b), L); }
    const foot = [0.27, 0.25, 0.17], tips = [[0.66, 0.6, 0.43], [0.57, 0.53, 0.38], [0.5, 0.49, 0.34]], bush = [[0.4, 0.43, 0.265], [0.43, 0.435, 0.28], [0.36, 0.41, 0.25], [0.47, 0.44, 0.295]], ag0 = [0.45, 0.47, 0.34], ag1 = [[0.33, 0.4, 0.31], [0.38, 0.45, 0.34]], dry = [0.5, 0.42, 0.29];
    const blade = (g, x, y, z, a, r0, len, h, wb, c0, c1, up) => { const ux = Math.cos(a), uz = Math.sin(a), px = -uz * wb, pz = ux * wb, n = [ux * up, 0.95, uz * up], bx = x + ux * r0, bz = z + uz * r0;
      g.triON([bx + px, y, bz + pz], [bx - px, y, bz - pz], [x + ux * (r0 + len), y + h, z + uz * (r0 + len)], n, n, n, [x, y - 9, z], c0, c0, c1); };
    // a low bush: a dark core of five faces and sprays of leaves over it (one triangle each, the leaves' picture cuts it out: saLeaf), wider than it is
    // high and longer one way, no ball; fewer corners on the lowest detail than the ball had
    const shrub = (g, x, y, z, r, h, c) => {
      const a0 = R() * TAU, ex = 0.8 + R() * 0.5, ca = Math.cos(a0), sa = Math.sin(a0), at = (u, v) => [x + (u * ca * ex - v * sa / ex) * r, z + (u * sa * ex + v * ca / ex) * r], up = [0, 1, 0], inn = [x, y - 1, z], dk = [c[0] * 0.42, c[1] * 0.42, c[2] * 0.42], d2 = [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6];
      const A = U.map(u => { const k = 0.62 + R() * 0.3, [X, Z] = at(Math.cos(u) * k, Math.sin(u) * k); return [X, y - h * 0.15, Z]; }), C = [x, y + h * 0.62, z]; g.dUV = [2, 0];
      for (let k = 0; k < 5; k++) g.triON(A[k], A[(k + 1) % 5], C, up, up, up, inn, dk, dk, d2);
      const n = low ? 7 : 15, w0 = R() * 6;
      for (let k = 0; k < n; k++) {
        const e = Math.sqrt((k + 0.4) / n), a = w0 + k * 2.4 + R() * 0.7, [X, Z] = at(Math.cos(a) * e * 0.86, Math.sin(a) * e * 0.86), Y = y + h * (0.12 + 0.8 * (1 - e * e) + (R() - 0.5) * 0.3), ox = (X - x) / r, oz = (Z - z) / r;
        let nx = ox * 0.9 + (R() - 0.5) * 0.8, ny = 0.55 + R() * 0.5, nz = oz * 0.9 + (R() - 0.5) * 0.8, l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        const ql = Math.hypot(nz, nx) || 1, px = nz / ql, pz = -nx / ql, qx = ny * pz, qy = nz * px - nx * pz, qz = -ny * px, s = r * (low ? 0.62 : 0.46) * (0.8 + R() * 0.45), w = R() * TAU, K4 = Math.floor(R() * 16) * 4 + 5, t = (0.8 + 0.45 * (1 - e)) * (0.8 + R() * 0.4) * (low ? 0.82 : 1), cc = [c[0] * t, c[1] * t, c[2] * t], nn = [ox * 0.45, 0.9, oz * 0.45];
        const V = [1.571, 3.665, 5.76].map(d => { const u = Math.cos(d + w) * 2 * s, v = Math.sin(d + w) * 2 * s; return [X + px * u + qx * v, Y + qy * v, Z + pz * u + qz * v]; }), T3 = [1.571, 3.665, 5.76].map(d => [K4 + 0.5 + Math.cos(d), 0.5 + Math.sin(d)]);
        g.triON(V[0], V[1], V[2], nn, nn, nn, [X - nx, Y - ny, Z - nz], cc, cc, cc, T3[0], T3[1], T3[2]);
      } };
    // a furcraea's flower stalk, 4.5-7 m high (a plant flowers once and dies, so only the odd one has it): a slim pole, from its middle up loose drooping branches with pale flowers
    const RF = rng(7719), stalk = (g, x, y, z) => { const H = 4.5 + RF() * 2.5, a0 = RF() * TAU, lx = (RF() - 0.5) * 0.09, lz = (RF() - 0.5) * 0.09, pt = (t) => [x + lx * H * t * t, y + H * t, z + lz * H * t * t], up = [0, 1, 0], c0 = [0.42, 0.42, 0.27], c1 = [0.6, 0.58, 0.4], n = low ? 8 : 20; g.dUV = [2, 0];
      const top = pt(1), V = [0, 1, 2].map(k => { const a = a0 + k / 3 * TAU; return [[x + Math.cos(a) * 0.13, y, z + Math.sin(a) * 0.13], [Math.cos(a), 0.35, Math.sin(a)]]; });
      for (let k = 0; k < 3; k++) { const A = V[k], B = V[(k + 1) % 3]; g.triON(A[0], B[0], top, A[1], B[1], up, [x, y, z], c0, c0, c1); }
      for (let k = 0; k < n; k++) { const t = 0.42 + 0.56 * (k + RF() * 0.6) / n, P = pt(t), a = a0 + k * 2.4 + RF() * 0.5, l = H * 0.17 * (1.12 - t) * (1.5 + RF() * 0.6), ux = Math.cos(a), uz = Math.sin(a), w = low ? 0.12 : 0.085, s = 0.86 + RF() * 0.28, T = [P[0] + ux * l, P[1] + l * 0.22, P[2] + uz * l], N = [ux * 0.4, 0.9, uz * 0.4], f = [0.66 * s, 0.67 * s, 0.47 * s];
        g.triON(P, [T[0] - uz * w, T[1], T[2] + ux * w], [T[0] + uz * w, T[1] - 0.1, T[2] - ux * w], N, N, N, [P[0], P[1] - 9, P[2]], c1, f, f);
        if (!low) g.triON([P[0] + ux * l * 0.55, P[1] + l * 0.15, P[2] + uz * l * 0.55], [T[0] + ux * 0.1, T[1] + 0.12, T[2] + uz * 0.1], [T[0] - ux * 0.05, T[1] - 0.3, T[2] - uz * 0.05], N, N, N, [P[0], P[1] - 9, P[2]], c1, f, f); } };
    for (const [b, L] of K) {
      const x = b[0], z = b[2], g = ch.get(x, z), d = vrNear(x, z).d, q = 0.88 + R() * 0.24, w = L.r;
      if (L.n === 5) {   // grass: thin blades leaning out, the middle ones upright
        const nb = low ? 4 : d < 13 ? 8 : 5, y = L.y + 0.05, h = L.h * 1.25, t = tips[Math.floor(R() * 3)], a0 = R() * TAU, c0 = foot.map(v => v * q); g.dUV = [2, 0];
        for (let k = 0; k < nb; k++) { const e = k < nb * 0.4 ? 0.25 : 1, s = (0.8 + R() * 0.4) * q; blade(g, x, y, z, a0 + k * 2.4 + R() * 0.6, w * 0.12, w * e * (0.75 + R() * 0.6), h * (e < 1 ? 0.85 + R() * 0.3 : 0.5 + R() * 0.35), (nb < 8 ? 0.034 : 0.024) + w * 0.05, c0, [t[0] * s, t[1] * s, t[2] * s], 0.3); }
      } else if (hearts.get(at(b)) === L) {   // an agave: two rings of stiff leaves
        const o = base.get(at(b)), y = L.y - 0.12, l = Math.max(0.42, (o ? o.r : w * 2) * 1.25), a0 = R() * TAU, g1 = ag1[Math.floor(R() * 2)]; g.dUV = [2, 0];
        for (const [n, e, f] of low ? [[6, 0.7, 1]] : [[7, 0.42, 1], [5, 0.98, 0.95]]) for (let k = 0; k < n; k++) { const a = a0 + (k + (n === 5 ? 0.5 : 0)) / n * TAU + (R() - 0.5) * 0.3, el = e + (R() - 0.5) * 0.24, s = (0.88 + R() * 0.24) * q, c = n === 7 && R() < 0.14 ? dry : g1;
          blade(g, x, y + 0.03, z, a, 0.05, Math.cos(el) * l * f, Math.sin(el) * l * f, 0.05 + l * 0.035, ag0.map(v => v * s), c.map(v => v * s), 0.35); }
        if (d > 11 && RF() < 0.2) stalk(g, x, y, z);
      } else if (!hearts.has(at(b)) && R() < (d < 13 ? 0.7 : 0.5)) {   // a low bush (of the old cushions somewhat more than a half, each larger)
        const c = bush[Math.floor(R() * 4)]; shrub(g, x, L.y + 0.02, z, w * 1.25, L.h * 1.15, [c[0] * q, c[1] * q, c[2] * q]);
      }
      g.dUV = null;
    }
    for (const g of ch.map.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), mat); m.name = 'rob'; m.renderOrder = 0.6; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.rob = m.userData.lj = m.userData.noAO = true; m.customDepthMaterial = SA_PDEPTH; root.add(m); }
  }
  function saMergeRob(root, S) {   // the roadside ground's meshes (name 'rob': the chase groups' tufts, cushions and patches, each group its own 256 m
    // chunks, js/world-chase-bt6.js softScen) joined where they fall in the same S m square: one draw call there instead of one per group;
    // the same triangles, material, shadow flags and userData, so the same picture and the same free-place tests
    const by = new Map(), c = new THREE.Vector3();
    root.traverse(m => {
      if (!m.isMesh || m.name !== 'rob' || m.isInstancedMesh || m.geometry.index || m.parent === root) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(c);
      const key = m.material.id + (m.castShadow ? 'c' : '') + (m.receiveShadow ? 'r' : '') + ':' + Math.floor(c.x / S) + ',' + Math.floor(c.z / S);
      if (!by.has(key)) by.set(key, []); by.get(key).push(m);
    });
    const groups = new Set();
    for (const part of by.values()) {
      if (part.length < 2) continue;
      const g0 = part[0].geometry, names = Object.keys(g0.attributes);
      if (part.some(m => Object.keys(m.geometry.attributes).join() !== names.join())) continue;
      const g = new THREE.BufferGeometry();
      for (const nm of names) { const sz = g0.attributes[nm].itemSize, arr = new Float32Array(part.reduce((s, m) => s + m.geometry.attributes[nm].array.length, 0)); let o = 0;
        for (const m of part) { arr.set(m.geometry.attributes[nm].array, o); o += m.geometry.attributes[nm].array.length; } g.setAttribute(nm, new THREE.BufferAttribute(arr, sz)); }
      g.computeBoundingSphere(); g0.dispose(); part[0].geometry = g;
      for (let q = 1; q < part.length; q++) { const p = part[q].parent; part[q].geometry.dispose(); p.remove(part[q]); groups.add(p); }
    }
    for (const p of groups) if (!p.children.length && p.parent) p.parent.remove(p);
  }
  function saFarCol(A, sl, q) {   // the land beyond the corridor (irFar; the sea it paints itself): green slopes, the dark basalt and the red-brown tuff of the
    // ridges' steep faces, the pine woods up high, the drier brown coast
    const rk = Math.min(1, sstep(0.5, 0.95, sl) * 0.85), pine = sstep(900, 1200, A) * 0.6, dry = sstep(140, 30, A) * 0.5;
    let c = [0.38 + q * 0.05, 0.45 + q * 0.04, 0.25 + q * 0.03];
    c = [lerp(c[0], 0.22, pine), lerp(c[1], 0.3, pine), lerp(c[2], 0.17, pine)];
    c = [lerp(c[0], 0.56, dry), lerp(c[1], 0.5, dry), lerp(c[2], 0.36, dry)];
    return [lerp(c[0], 0.36 + q * 0.1, rk), lerp(c[1], 0.33 + q * 0.03, rk), lerp(c[2], 0.3, rk)];
  }
  /* the far slopes: the valley's mesh (js/world-dolina-bt.js, cells of 49 m) and the view beyond (js/world-iroha.js, nodes 300 m apart) are smooth facets
     in one soft colour; here their shader draws what stands on them, by the place in the world: the relief of the track's own height model (its 20 m
     nodes' normals in a small texture), gullies and ribs down the slope between them, greener in the folds and drier on the ribs, the woods, shrubs and
     bare ground of the track's land cover (cells of 16 m), bushes, the flows' edges in broken bands on the steep. No vertex, no draw call more. The
     vertices do not stand at their own places (moved along the sight lines to just inside the far plane): aP is the place, f how far it was drawn in,
     and ( aP f, f ) interpolated and divided gives back the true place of every pixel */
  const SA_FOG = `
float saFog( float d, float n, float f ) {   // the haze d m away: the fog's own ramp, held at a light haze on a clear day (thicker where the fog is short: the ridge's cloud, the rain), then slowly more with the distance
  float c = mix( 0.8, 0.38, smoothstep( 165.0, 215.0, f ) ); return min( smoothstep( n, f, d ), c + ( 1.0 - c ) * 0.6 * ( 1.0 - exp( - max( d, 0.0 ) / 5000.0 ) ) ); }
`;
  function saHaze(m) {   // this track's own materials in the same haze as the far slopes behind them (the shared fog is all white by ~200 m, so the valley's mesh had to begin white there)
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { base(sh, r);   // (the shared fog, clouds and rain stay as they are: only the depth they read is the one that gives this haze, by the ramp's inverse)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_FOG\nuniform float fogNear, fogFar; varying float vSaFd;\n#endif' + SA_FOG).replace('#include <fog_vertex>', `#include <fog_vertex>
#ifdef USE_FOG
  vSaFd = fogDepth; if ( fogDepth > fogNear + ( fogFar - fogNear ) * 0.35 ) vSaFd = fogNear + ( fogFar - fogNear ) * ( 0.5 - sin( asin( 1.0 - 2.0 * saFog( fogDepth, fogNear, fogFar ) ) / 3.0 ) );   // (nearer than that the ramp is below every cap: the two are the same. At the vertices: the pieces are small, and the ramp is slow)
#endif`);
      if (LOD.tier === 0) { sh.vertexShader = sh.vertexShader.replace('varying float vSaFd;', 'float vSaFd;').replace('( fogDepth, fogNear, fogFar ) ) / 3.0 ) );', '( fogDepth, fogNear, fogFar ) ) / 3.0 ) ); fogDepth = vSaFd;'); return; }   // (low: into the fog's own depth, no value more to carry to every pixel)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#ifdef USE_FOG\nvarying float vSaFd;\n#endif').replace('#include <fog_fragment>', `#ifdef USE_FOG
  #define fogDepth vSaFd
#endif
#include <fog_fragment>
#ifdef USE_FOG
  #undef fogDepth
#endif`); };
    m.customProgramCacheKey = () => key + 'saHz'; return m;
  }
  const SA_FAR = `
uniform sampler2D saRockT, saClumpT, saDemT, saLcT, saLnT; uniform vec4 saDemB, saLcB; uniform vec2 saHz; uniform float saFS;
varying vec4 vSaP; varying vec3 vSaN, vSaL;
vec3 saMx( sampler2D t, vec2 a, vec2 b, float k ) { return k < 0.004 ? texture2D( t, a ).rgb : k > 0.996 ? texture2D( t, b ).rgb : mix( texture2D( t, a ).rgb, texture2D( t, b ).rgb, k ); }
float saInside( vec2 w ) { vec2 e = min( w, 1.0 - w ); return smoothstep( 0.0, 0.03, min( e.x, e.y ) ); }
vec3 saFarLook( vec3 c ) {
  vec3 p = vSaP.xyz / vSaP.w, n = normalize( vSaN ), L = normalize( vSaL ); vec2 wd = ( p.xz - saDemB.xy ) * saDemB.zw;
  vec4 dm = texture2D( saDemT, wd ); float dmI = saInside( wd ); vec3 N = normalize( mix( n, dm.xyz * 2.0 - 1.0, dmI * 0.9 ) );
  if ( saHz.y < 165.0 ) {   // (the rain, the ridge's cloud: four fifths of it is haze, so only what still shows through: the folds, the patches, the woods, the bare ground)
    vec3 q = texture2D( saRockT, p.xz / 96.0 ).rgb; vec2 wl = ( p.xz - saLcB.xy ) * saLcB.zw; vec4 l4 = texture2D( saLcT, wl ); float wi = saInside( wl ), l = dot( c, vec3( 0.3, 0.59, 0.11 ) ), lit = ( 0.36 + max( 0.0, dot( N, L ) ) ) / ( 0.36 + max( 0.0, dot( n, L ) ) );
    c = mix( c, l * vec3( 1.07, 0.99, 0.79 ), 0.65 ) * ( 0.6 + 0.6 * q.g );
    return c * mix( vec3( 1.0 ), vec3( 0.52, 0.6, 0.5 ), l4.r * wi * 0.8 + 0.15 ) * mix( vec3( 1.0 ), vec3( 1.2, 1.05, 0.9 ), l4.b * wi * 0.5 ) * lit * mix( 1.0, 0.55 + 0.6 * dm.a, dmI ); }
  vec3 big = texture2D( saRockT, p.xz / 330.0 ).rgb, mid = texture2D( saRockT, p.zx / 96.0 + 0.37 ).rgb;   // (g: patches of ~30 and ~10 m; ~9 and ~3 m)
  float ax = smoothstep( 0.44, 0.56, abs( N.x ) / ( abs( N.x ) + abs( N.z ) + 1e-4 ) ), st = 1.0 - smoothstep( 0.8, 0.96, N.y ), k = 1.0 / ( 380.0 * saFS ), e = 4.0 * saFS;
  float v = p.y * 0.45 + ( big.b - 0.5 ) * 60.0, w = ( big.g - 0.5 ) * 44.0 + ( mid.g - 0.5 ) * 14.0;   // (the ribs and gullies down the slopes, bent and broken by the patches)
  float x0 = 0.5, x1 = 0.5, z0 = 0.5, z1 = 0.5;   // (each read only where it has a share)
  if ( st > 0.004 ) {
    if ( ax < 0.5 ) { x0 = texture2D( saRockT, vec2( p.x + w - e, v ) * k ).g; x1 = texture2D( saRockT, vec2( p.x + w + e, v ) * k ).g; }
    if ( ax >= 0.5 ) { z0 = texture2D( saRockT, vec2( p.z + w - e, v + 90.0 ) * k ).g; z1 = texture2D( saRockT, vec2( p.z + w + e, v + 90.0 ) * k ).g; } }
  ax = step( 0.5, ax ); float rib = mix( x0 + x1, z0 + z1, ax ) * 0.5; vec3 M = normalize( N - vec3( ( x1 - x0 ) * ( 1.0 - ax ), 0.0, ( z1 - z0 ) * ax ) * 1.5 * st );
  float lit = ( 0.36 + max( 0.0, dot( M, L ) ) ) / ( 0.36 + max( 0.0, dot( n, L ) ) );
  float ao = mix( 1.0, 0.55 + 0.6 * dm.a, dmI );   // (saFarTex: how much of the sky a place sees, less where a ridge stands before the sun)
  float cs = step( N.y, 0.76 ); vec3 cl = vec3( 0.0 ); if ( cs < 0.996 ) cl = texture2D( saClumpT, p.xz / ( 74.0 * saFS ) ).rgb; if ( cs > 0.004 ) cl = mix( cl, saMx( saClumpT, p.xy / ( 52.0 * saFS ), p.zy / ( 52.0 * saFS ), ax ), cs );   // (on the steep seen from the side, not stretched down it)
  vec2 wl = ( p.xz + ( mid.rg - 0.5 ) * 26.0 - saLcB.xy ) * saLcB.zw; vec4 l4 = texture2D( saLcT, wl ); vec3 lc = l4.rgb * saInside( wl );   // (r woods, g shrubs, b bare or built)
  float fd = smoothstep( 0.3, 0.62, 1.0 - l4.a ) * saInside( wl ) * step( saFS, 1.5 );   // (the terraced fields of the valleys)
  float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ); c = mix( c, l * vec3( 1.07, 0.99, 0.79 ), 0.65 ) * 0.9;   // (the near ground's hue)
  vec3 c0 = max( c, 0.01 ); float cr = ( 1.0 - smoothstep( 0.0, 0.16, abs( rib - 0.5 ) ) ) * st * smoothstep( 0.35, 0.6, mid.g );   // (cr: the gullies between the ribs)
  c *= 1.0 + ( big.g - 0.5 ) * 0.55 + ( mid.g - 0.5 ) * 0.45;   // (patches as strong as the satellite's: about +-15 %)
  c *= mix( vec3( 1.0 ), mix( vec3( 0.86, 0.92, 0.86 ), vec3( 1.12, 1.05, 1.0 ), smoothstep( 0.38, 0.62, rib ) ), st ) * ( 1.0 - 0.3 * cr );   // (greener folds, browner ribs)
  float ea = smoothstep( 0.55, 0.72, mid.g * 0.6 + rib * 0.4 + ( 0.5 - big.g ) * 0.2 ) * ( 0.35 + 0.65 * st ); c = mix( c, l * vec3( 1.34, 1.0, 0.74 ) * 1.1, ea * 0.7 );   // (spots of bare earth)
  float sh = smoothstep( 0.44, 0.6, cl.g * ( 0.52 + 0.55 * lc.r + 0.4 * lc.g + 0.5 * cr + 0.9 * ( big.g - 0.5 ) ) + lc.r * 0.25 );
  c = mix( c, c * mix( vec3( 0.6, 0.69, 0.56 ), vec3( 0.5, 0.61, 0.52 ), lc.r ) * ( 0.55 + 0.9 * cl.r ), sh );
  c = mix( c, vec3( 0.5, 0.45, 0.385 ) * ( 0.7 + 0.6 * mid.r ), lc.b * 0.55 * ( 1.0 - sh ) );
  float hy = p.y + ( big.b - 0.5 ) * 46.0 + ( rib - 0.5 ) * 9.0, fl = hy / ( 13.0 * saFS ), id = floor( fl ), h = fract( sin( id * 12.9898 ) * 43758.5453 ), f = fl - id;
  float rk = ( 1.0 - smoothstep( 0.7, 0.92, N.y ) ) * smoothstep( 0.1, 0.22, f ) * ( 1.0 - smoothstep( 0.72, 0.98, f ) ) * smoothstep( 0.42, 0.62, h * 0.55 + mid.g * 0.35 + ( rib - 0.45 ) * 0.9 );
  vec3 q = vec3( 0.5 ); if ( max( rk, fd ) > 0.04 ) q = saMx( saRockT, vec2( p.x, p.y * 1.6 ) / ( 58.0 * saFS ), vec2( p.z, p.y * 1.6 ) / ( 58.0 * saFS ), ax );
  c = mix( c, mix( vec3( 0.36, 0.335, 0.31 ), vec3( 0.49, 0.415, 0.34 ), h ) * ( 0.36 + 1.28 * q.r ) * ( 0.6 + 0.4 * smoothstep( 0.12, 0.36, f ) ), rk * 0.9 * ( 1.0 - 0.6 * sh ) );   // (ledges of basalt, in shade at their foot)
  if ( fd > 0.0 ) {   // the terraces: level strips held by dry stone walls along the contours, a wall every 4 m of height, each strip in plots of its own crop (cane, bananas, stubble, the turned soil)
    float ty = p.y / 4.0 + ( mid.b - 0.5 ) * 0.9, ti = floor( ty ), tf = ty - ti, tu = ( ax > 0.5 ? p.z : p.x ) / 21.0 + fract( ti * 0.618 ) * 7.0 + ( mid.r - 0.5 ) * 0.8, fu = abs( fract( tu ) - 0.5 ), th = fract( sin( ti * 12.9898 + floor( tu ) * 78.233 ) * 43758.5453 );
    float nr = 1.0 - smoothstep( 420.0, 1300.0, length( cameraPosition - p ) ), sl = smoothstep( 0.01, 0.06, 1.0 - N.y ) * nr, wa = smoothstep( 0.0, 0.05, tf ) * ( 1.0 - smoothstep( 0.24, 0.34, tf ) );
    vec3 cr0 = th < 0.4 ? vec3( 0.36, 0.4, 0.235 ) : th < 0.62 ? vec3( 0.27, 0.33, 0.2 ) : th < 0.84 ? vec3( 0.5, 0.455, 0.32 ) : vec3( 0.41, 0.33, 0.255 );
    cr0 *= ( 0.7 + 0.6 * cl.r ) * ( 1.0 - 0.4 * smoothstep( 0.84, 1.0, tf ) * sl ) * ( 1.0 - 0.35 * smoothstep( 0.44, 0.49, fu ) * nr );   // (in the shade of the wall above; the bank between two plots)
    c = mix( c, mix( cr0, vec3( 0.3, 0.275, 0.25 ) * ( 0.55 + 0.9 * q.r ), wa * sl ), fd * 0.9 );
  }
  if ( saFS < 1.5 ) { vec2 ws = ( p.xz - saLcB.xy ) * saLcB.zw; float wi = saInside( ws ); vec3 li = vec3( 0.0 ); if ( wi > 0.0 ) li = texture2D( saLnT, ws ).rgb * wi;
    c = mix( c, l * vec3( 0.5, 0.62, 0.42 ) * ( 0.6 + 0.8 * cl.r ), smoothstep( 0.1, 0.6, li.b + ( cl.g - 0.5 ) * 0.35 * step( 0.05, li.b ) ) * 0.75 );   // (the green, damp bed of a ribeira)
    c = mix( c, vec3( 0.3, 0.275, 0.25 ), li.g * 0.7 );
    c = mix( c, vec3( 0.62, 0.55, 0.45 ), smoothstep( 0.2, 0.8, li.r ) * 0.85 ); }   // (the trodden mule tracks)
  if ( SA_SNEG == 1 ) return saSnow( c * 0.6, mid.g * 0.6 + big.g * 0.4, mid.b, N.y + 0.06, 1.0 ) * lit * ao;
  return c0 * pow( max( c / c0, 0.05 ), vec3( 1.45 ) ) * lit * ao * mix( vec3( 0.88, 0.98, 1.16 ), vec3( 1.07, 1.0, 0.9 ), smoothstep( 0.62, 1.08, lit * ao ) );   // (stronger than life, for the haze takes half of it)
}
`;
  function saFar(mesh, P0, k, tx) {
    const g = mesh.geometry, m = mesh.material, base = m.onBeforeCompile, t = saGroundTex(), hz = { value: new THREE.Vector2(50, 225) }, old = mesh.onBeforeRender;
    mesh.onBeforeRender = function (r, sc) { old.apply(this, arguments); if (sc && sc.fog) hz.value.set(sc.fog.near, sc.fog.far); };
    g.setAttribute('aP', new THREE.BufferAttribute(Float32Array.from(P0), 3));
    m.onBeforeCompile = (sh, r) => { base(sh, r);
      Object.assign(sh.uniforms, { saRockT: { value: t.rock }, saClumpT: { value: t.clump }, saDemT: { value: tx.dem }, saLcT: { value: tx.lc }, saLnT: { value: tx.ln }, saDemB: { value: tx.demB }, saLcB: { value: tx.lcB }, saFS: { value: k }, saHz: hz });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aP;\nuniform vec2 saHz;\nuniform float saFS;\nvarying vec4 vSaP;\nvarying vec3 vSaN, vSaL;\n' + SA_FOG)
        .replace('vHz = aHz;', `{ vec3 sc = - vec3( dot( viewMatrix[ 3 ].xyz, viewMatrix[ 0 ].xyz ), dot( viewMatrix[ 3 ].xyz, viewMatrix[ 1 ].xyz ), dot( viewMatrix[ 3 ].xyz, viewMatrix[ 2 ].xyz ) ), sd = aP - sc; float sD = max( 1.0, length( sd ) ), sF = projectionMatrix[ 3 ][ 2 ] / ( projectionMatrix[ 2 ][ 2 ] + 1.0 );
    if ( saFS < 1.5 && sD < 171.0 && length( sd.xz ) > 80.0 ) transformed = sc + sd * ( ( sF - 75.0 ) / sD );   // (only the cells right under the camera stay gathered there: a cell is 69 m across)
    float h = saFog( - ( viewMatrix * vec4( aP, 1.0 ) ).z, saHz.x, saHz.y ); vHz = sD > 3000.0 ? max( h, aHz ) : h; }`)
        .replace('#include <project_vertex>', `#include <project_vertex>
  { float f = length( mvPosition.xyz ) / max( 1.0, length( ( modelViewMatrix * vec4( aP, 1.0 ) ).xyz ) ); vSaP = vec4( aP * f, f ); vSaN = normal; vSaL = vec3( -0.5, 0.75, 0.42 );
  #if NUM_DIR_LIGHTS > 0
    vSaL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;
  #endif
  }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SA_SNOW + SA_FAR).replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = saFarLook( diffuseColor.rgb );'); };
    saSneg(m); m.customProgramCacheKey = () => 'saFar'; m.needsUpdate = true;
    mesh.renderOrder = k < 1.5 ? 3.5 : 3.6;   // (drawn last of the opaque: what the near world hides costs nothing; its depth, just inside the camera's far end, is the same in any order)
  }
  /* the same slopes on the lowest detail: one read of a picture instead of a dozen, at the true place of every pixel (aP, f: as above): the dry hue of the
     near ground, patches of grass and earth, darker rock on the steep, the winter's snow. Without it they were one smooth pale green. */
  function saFarLo(mesh, P0) {
    const m = mesh.material, base = m.onBeforeCompile, t = saGroundTex(), hz = { value: new THREE.Vector2(50, 225) }, old = mesh.onBeforeRender;
    mesh.onBeforeRender = function (r, sc) { old.apply(this, arguments); if (sc && sc.fog) hz.value.set(sc.fog.near, sc.fog.far); };   // (the near ground's haze, as in saFar)
    // (drawn first, as the far view's mesh is: drawn last, as in saFar, it cost a tenth more here, the sky being painted under it)
    mesh.geometry.setAttribute('aP', new THREE.BufferAttribute(Float32Array.from(P0), 3));
    m.onBeforeCompile = (sh, r) => { base(sh, r); sh.uniforms.saRockT = { value: t.rock }; sh.uniforms.saHz = hz;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aP;\nuniform vec2 saHz;\nvarying vec4 vSaP;\nvarying float vSaNy;' + SA_FOG).replace('vHz = aHz;', '{ float h = saFog( - ( viewMatrix * vec4( aP, 1.0 ) ).z, saHz.x, saHz.y ); vHz = distance( aP.xz, cameraPosition.xz ) > 3000.0 ? max( h, aHz ) : h; }').replace('#include <project_vertex>', `#include <project_vertex>
  { float f = length( mvPosition.xyz ) / max( 1.0, length( ( modelViewMatrix * vec4( aP, 1.0 ) ).xyz ) ); vSaP = vec4( ( aP.xz + aP.y * vec2( 0.35, -0.2 ) ) / 260.0 * f, 0.0, f ); vSaNy = 0.7 * ( 1.0 - smoothstep( 0.72, 0.95, normal.y ) ); }`).replace('#include <color_vertex>', `#include <color_vertex>
#ifdef USE_COLOR
  vColor.rgb = mix( vColor.rgb, dot( vColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) * vec3( 1.07, 0.99, 0.79 ), 0.65 );
#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D saRockT;\nuniform vec2 saHz;\nvarying vec4 vSaP;\nvarying float vSaNy;' + SA_SNOW).replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 q = vec2( 0.5 ); if ( saHz.y >= 165.0 ) q = texture2D( saRockT, vSaP.xy / vSaP.w ).gb;   // (in the rain four fifths is haze: the hue and the steep's darker rock are all that shows)
    float s = clamp( q.y * 4.0 - 1.5, 0.0, 1.0 ), k = vSaNy * clamp( q.x * 4.0 - 1.4, 0.0, 1.0 );
    if ( SA_SNEG == 1 ) diffuseColor.rgb = saSnow( diffuseColor.rgb * 0.6, q.x, q.y, 1.01 - 0.23 * vSaNy, 1.0 );
    else diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.231 + 0.506 * q.x + mix( vec3( 0.266, 0.309, 0.249 ), vec3( 0.531, 0.437, 0.39 ), s ) ), vec3( 0.34, 0.31, 0.28 ) * ( 0.5 + q.x ), k ); }`); };
    saSneg(m); m.customProgramCacheKey = () => 'saFarLo'; m.needsUpdate = true;
  }
  function saFarTex(def, groundH) {   // the height model's normals with the light on it (alpha: the sky seen, the ridges' soft shadows towards def.look.sunOff) and the land cover's shares, a texel a node
    const D = def.dem, H = new Float32Array(D.nx * D.nz), a = new Uint8Array(D.nx * D.nz * 4), C = def.lc, b = new Uint8Array(C.nx * C.nz * 4), byte = v => Math.round(clamp(v, 0, 1) * 255);
    for (let j = 0, k = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++, k++) H[k] = groundH(D.x0 + i * D.cell, D.z0 + j * D.cell);
    const SO = def.look.sunOff, sA = Math.atan2(SO[2], SO[0]), sE = Math.atan2(SO[1], Math.hypot(SO[0], SO[2])), at = (x, z) => { const i = clamp(Math.round(x), 0, D.nx - 1), j = clamp(Math.round(z), 0, D.nz - 1); return H[j * D.nx + i]; };
    const hor = (i, j, h, a, st) => { const u = Math.cos(a), v = Math.sin(a); let t = 0; for (const d of st) t = Math.max(t, (at(i + u * d, j + v * d) - h) / (d * D.cell)); return Math.atan(t); }, S8 = [1.5, 3, 6, 11, 19], SS = [1, 2, 3, 4.5, 6, 8, 11];
    const sky = (i, j, h) => { let o = 0; for (let q = 0; q < 8; q++) o += 1 - Math.sin(hor(i, j, h, q / 8 * TAU, S8)); return clamp((o / 8 - 0.35) / 0.6, 0, 1) * (1 - 0.6 * sstep(sE - 0.16, sE + 0.06, hor(i, j, h, sA, SS))); };
    for (let j = 0, k = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++, k++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(D.nx - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(D.nz - 1, j + 1);
      const gx = (H[j * D.nx + i1] - H[j * D.nx + i0]) / ((i1 - i0) * D.cell), gz = (H[j1 * D.nx + i] - H[j0 * D.nx + i]) / ((j1 - j0) * D.cell), l = Math.hypot(gx, 1, gz);
      a[k * 4] = byte(0.5 - gx / l / 2); a[k * 4 + 1] = byte(0.5 + 0.5 / l); a[k * 4 + 2] = byte(0.5 - gz / l / 2); a[k * 4 + 3] = byte(sky(i, j, H[k])); }
    for (let j = 0, k = 0; j < C.nz; j++) for (let i = 0; i < C.nx; i++, k++) { const c = vrLC(C.x0 + (i + 0.5) * C.cell, C.z0 + (j + 0.5) * C.cell); b[k * 4] = c === 1 ? 255 : 0; b[k * 4 + 1] = c === 2 ? 255 : 0; b[k * 4 + 2] = c === 3 || c === 4 ? 255 : 0; b[k * 4 + 3] = c === 6 ? 0 : 255; }   // (alpha: 1 but on the fields)
    // the lines of OpenStreetMap on the land cover's box, ~2 m to a texel (red: the mule tracks and paths, green: the walls round the fields, blue: the streams' beds)
    const cv = document.createElement('canvas'), W = 1024, K = W / (C.nx * C.cell); cv.width = W; cv.height = Math.round(C.nz * C.cell * K); const x2 = cv.getContext('2d');
    x2.fillStyle = '#000'; x2.fillRect(0, 0, cv.width, cv.height); x2.globalCompositeOperation = 'lighter'; x2.lineJoin = x2.lineCap = 'round';
    const lines = (L, col, w, shut) => { x2.strokeStyle = col; x2.lineWidth = w * K; for (const q of L || []) { x2.beginPath(); for (let k = 0; k < q.length; k += 2) x2.lineTo((q[k] - C.x0) * K, (q[k + 1] - C.z0) * K); if (shut) x2.closePath(); x2.stroke(); } };
    lines(def.poti, '#f00', 3.4); lines(def.njive, '#0f0', 3, 1); lines(def.potoki, '#006', 26); lines(def.potoki, '#009', 9);
    const ln = new THREE.CanvasTexture(cv); ln.flipY = false; ln.minFilter = ln.magFilter = THREE.LinearFilter; ln.generateMipmaps = false; ln.wrapS = ln.wrapT = THREE.ClampToEdgeWrapping;
    const tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.needsUpdate = true; return t; };
    return { dem: tex(a, D.nx, D.nz), demB: new THREE.Vector4(D.x0 - D.cell / 2, D.z0 - D.cell / 2, 1 / (D.nx * D.cell), 1 / (D.nz * D.cell)), lc: tex(b, C.nx, C.nz), ln, lcB: new THREE.Vector4(C.x0, C.z0, 1 / (C.nx * C.cell), 1 / (C.nz * C.cell)) };
  }
  // the road's cobbles: the dark basalt stones of the island's roads (~16 cm, hand laid in rows across the road): saGroundTex, `cob`, 9.6 m of road
  // to one picture (API.saCobble: for the other cobbled roads)
  function saCobbleTex() { return saGroundTex().cob; }
  API.saCobble = saCobbleTex;
  let sATex = null, sAKey = '', sA2Tex = null;   // (the board atlases, made once and reused by every build of the road)
  function saAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): PARTIDA (the start), CHEGADA (the finish), CP1-CP4 with the altitude, the board at the finish, the race's banner
    const key = cps.join('|') + '|' + finA; if (sATex && sAKey === key) return sATex;
    if (sATex) sATex.dispose(); sAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('PARTIDA', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(262, 142, 500, 100); txt('CHEGADA', 512, 196, 92, '#111', 470);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#1f4f8f'; x.fillRect(0, y, 1024, 128); x.fillStyle = '#f7d116'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#f7d116', 520); });
    x.fillStyle = '#2f5a34'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#eef0e6'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('RIBEIRA GRANDE', 512, 812, 58, '#f2f4ea', 900); txt(finA, 512, 862, 46, '#f2f4ea', 900);
    x.fillStyle = '#1f4f8f'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#cf2027'; x.fillRect(0, 956, 1024, 8);
    txt('SANTO ANTÃO', 512, 930, 52, '#fff', 980); txt('DELGADIM · EN1-SA-01', 512, 994, 44, '#f7d116', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (sATex = t);
  }
  const SA_BOARDS = [['RIBEIRA GRANDE', '#2f5a34'], ['PORTO NOVO', '#2f5a34'], ['CORDA', '#2f5a34'], ['MIRADOURO', '#6b4a22'], ['CURVAS PERIGOSAS', '#f2f0ea'], ['DEVAGAR', '#f2f0ea'], ['DELGADIM', '#6b4a22'], ['SANTO ANTÃO', '#6b4a22']];
  function saAtlas2() {   // the small signs: cells 30-31 the chevrons (white on red, pointing the way the road turns), cells 28-29 the viewpoint's board (a
    // picture of the island's ridges and the sea, no words); rows 4-7, the place boards (two a row, 512 x 128)
    if (sA2Tex) return sA2Tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (const [k, dir] of [[30, 1], [31, -1]]) {
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#c8261c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f5f0';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    { const x0 = 512, y0 = 384, W = 256, H = 128;   // the viewpoint's board: the sky, the ridges in green, the sea, the road's line in red and its two viewpoints
      x.fillStyle = '#6b4a22'; x.fillRect(x0, y0, W, H); x.fillStyle = '#dfe9ee'; x.fillRect(x0 + 8, y0 + 8, W - 16, H - 16);
      x.fillStyle = '#4f7fa6'; x.fillRect(x0 + 8, y0 + 84, W - 16, H - 92);
      for (const [cx, hw, hh, col] of [[60, 70, 52, '#7d9a5a'], [150, 80, 64, '#5f7f46'], [222, 52, 40, '#6f8d50']]) { x.fillStyle = col; x.beginPath(); x.moveTo(x0 + cx - hw, y0 + 96); x.lineTo(x0 + cx, y0 + 96 - hh); x.lineTo(x0 + cx + hw, y0 + 96); x.closePath(); x.fill(); }
      x.fillStyle = '#8a5a3a'; x.fillRect(x0 + 8, y0 + 92, W - 16, 6);
      x.strokeStyle = '#c8261c'; x.lineWidth = 4; x.beginPath(); x.moveTo(x0 + 30, y0 + 70); x.lineTo(x0 + 90, y0 + 52); x.lineTo(x0 + 150, y0 + 40); x.lineTo(x0 + 175, y0 + 62); x.lineTo(x0 + 205, y0 + 54); x.lineTo(x0 + 236, y0 + 82); x.stroke();
      x.fillStyle = '#f7d116'; for (const [px, py] of [[148, 40], [158, 46]]) { x.beginPath(); x.arc(x0 + px, y0 + py, 6, 0, TAU); x.fill(); } }
    SA_BOARDS.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#f2f0ea';
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#c8261c' : '#f2f2ee'; x.lineWidth = warn ? 12 : 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(n, x0 + 256, y0 + 66, 52, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (sA2Tex = t);
  }
  function saTreeGeo(kind) {   // unit plants (height 1; the instances scale and tint them), the trees' crowns soft balls: 0 a cypress (a slim cone), 1 a eucalyptus (a tall
    // pale trunk, an open crown), 2 an acacia (a low spreading crown), 3 a bush of spurge (Euphorbia tuckeyana: a dome of uneven clumps), 4 an agave or a
    // furcraea (a rosette of sword leaves), 5 a grass tuft, 6 the verge's small one, 7 the bush's young ones round it, 8-11 the cypress, the eucalyptus,
    // the acacia and the bush as they stand far from the road (fewer clumps)
    const g = new GB(true), R = rng(980 + kind), rs = API.ROCK_SMOOTH, dn = [0, -9, 0], mx = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const bark = () => { g.dUV = [0, 0]; }, leaf = (m) => { g.dUV = [1, m]; };
    const blade = (a, r0, L, h, wb, c0, c1, bent) => {   // (one or two triangles, seen from both sides; its light the ground's: the normal up and a little outwards)
      const ux = Math.cos(a), uz = Math.sin(a), n = [ux * 0.3, 0.95, uz * 0.3], px = -uz * wb, pz = ux * wb, b = [ux * r0, 0, uz * r0], t = [ux * (r0 + L), h, uz * (r0 + L)];
      if (bent) { const X = ux * (r0 + L * 0.42), Z = uz * (r0 + L * 0.42), y = h * 0.82, l = [X + px, y, Z + pz], q = [X - px, y, Z - pz], cm = mx(c0, c1, 0.65); t[1] = h * 0.9; g.triON(b, l, q, n, n, n, dn, c0, cm, cm); g.triON(l, q, t, n, n, n, dn, cm, cm, c1); }
      else g.triON([b[0] + px, 0, b[2] + pz], [b[0] - px, 0, b[2] - pz], t, n, n, n, dn, c0, c0, c1); };
    const sword = (a, el, L, w, c0, c1) => {   // (a stiff leaf, a channel along it: its halves catch the light each in its own way)
      const ux = Math.cos(a), uz = Math.sin(a), px = -uz, pz = ux, ce = Math.cos(el), se = Math.sin(el) * 1.6, X = L * ce, Y = L * se, b = [ux * 0.03, 0.02, uz * 0.03], t = [ux * X, 0.02 + Y * 0.94, uz * X], k = 0.4;
      const l = [ux * X * k + px * w, 0.05 + Y * k + w * 0.5, uz * X * k + pz * w], r = [ux * X * k - px * w, 0.05 + Y * k + w * 0.5, uz * X * k - pz * w];
      const nn = (q) => { const v = [-ux * se * 0.5 - px * q, ce + 0.35, -uz * se * 0.5 - pz * q], d = Math.hypot(v[0], v[1], v[2]); return [v[0] / d, v[1] / d, v[2] / d]; }, nl = nn(0.6), nr = nn(-0.6), cm = mx(c0, c1, 0.3);
      g.triON(b, l, t, nl, nl, nl, dn, c0, cm, c1); g.triON(b, r, t, nr, nr, nr, dn, c0, cm, c1); };
    const lump = (x, y, z, r, sy, col, jit) => {   // (a clump of leaves: a ball lighter on top and darker at its foot, without its underside: it stands on the ground or on the clump below)
      const a0 = R() * TAU, V = [], pt = (el, az) => { const q = r * (1 + (R() - 0.5) * jit), ce = Math.cos(el), se = Math.sin(el), nx = ce * Math.cos(az), nz = ce * Math.sin(az), ny = se / sy, d = Math.hypot(nx, ny, nz), k = 0.88 + 0.24 * se;
        V.push([[x + q * nx, y + q * sy * se, z + q * nz], [nx / d, ny / d, nz / d], [col[0] * k, col[1] * k, col[2] * (0.88 + 0.16 * se)]]); };
      pt(1.571, 0); for (let k = 0; k < 5; k++) pt(0.464, a0 + k / 5 * TAU); for (let k = 0; k < 5; k++) pt(-0.464, a0 + (k + 0.5) / 5 * TAU);
      const t = (i, j, k) => { const a = V[i], b = V[j], c = V[k]; g.triON(a[0], b[0], c[0], a[1], b[1], c[1], [x, y, z], a[2], b[2], c[2]); };
      for (let k = 0; k < 5; k++) { const n = (k + 1) % 5; t(0, 1 + k, 1 + n); t(1 + k, 1 + n, 6 + k); t(6 + k, 6 + n, 1 + n); } };
    const card = (c, n, s, col, sh) => {   // (a spray of leaf rosettes: one triangle round its picture's circle, facing n; sh: the normal it takes the light with)
      const w = R() * TAU, a = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let p = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; const l = Math.hypot(p[0], p[1], p[2]); p = p.map(v => v / l);
      const q = [n[1] * p[2] - n[2] * p[1], n[2] * p[0] - n[0] * p[2], n[0] * p[1] - n[1] * p[0]], K = Math.floor(R() * 16) * 4 + 5, V = [90, 210, 330].map(d => { const A = d / 360 * TAU, x = Math.cos(A + w) * 2 * s, y = Math.sin(A + w) * 2 * s; return [[c[0] + p[0] * x + q[0] * y, c[1] + p[1] * x + q[1] * y, c[2] + p[2] * x + q[2] * y], [K + 0.5 + Math.cos(A), 0.5 + Math.sin(A)]]; });
      g.triON(V[0][0], V[1][0], V[2][0], sh, sh, sh, [c[0] - n[0], c[1] - n[1], c[2] - n[2]], col, col, col, V[0][1], V[1][1], V[2][1]); };
    const spray = (L, N, s0, cs) => {   // (N cards over the balls L = [x, y, z, r, squash]: each looks outwards and up, a little askew; the odd one in its yellow-green flower)
      const W = L.map(b => b[3] * b[3]), sum = W.reduce((a, b) => a + b, 0);
      for (let i = 0, k = 0, left = W[0] / sum * N; i < N; i++) { while (i >= left && k < L.length - 1) left += W[++k] / sum * N;
        const [x, y, z, r, sq] = L[k], el = Math.asin(clamp((i + 0.5 - (left - W[k] / sum * N)) / (W[k] / sum * N) * 1.12 - 0.12 + (R() - 0.5) * 0.12, -0.15, 1)), az = i * 2.4 + R() * 0.8, d = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
        const u = (v) => { const m = Math.hypot(v[0], v[1], v[2]); return v.map(e => e / m); }, n = u([d[0] + (R() - 0.5) * 0.7, d[1] + 0.25 + (R() - 0.5) * 0.4, d[2] + (R() - 0.5) * 0.7]), sh = u([d[0] * 0.8 + n[0] * 0.5, d[1] * 0.8 + n[1] * 0.5 + 0.25, d[2] * 0.8 + n[2] * 0.5]);
        const q = r * (0.88 + R() * 0.24), t = (0.66 + 0.42 * Math.max(0, d[1])) * (0.82 + R() * 0.36), c = R() < 0.12 ? cs[2] : mx(cs[0], cs[1], R());
        card([x + d[0] * q, y + d[1] * q * sq, z + d[2] * q], n, s0 * (0.8 + R() * 0.45), [c[0] * t, c[1] * t, c[2] * t], sh); } };
    API.ROCK_SMOOTH = true;
    if (kind === 0) {
      bark(); cyl(g, 0, -0.02, 0, 0.022, 0.16, 4, [0.4, 0.34, 0.27], null, 0.018); leaf(5);
      lump(0, 0.25, 0, 0.158, 1.55, [0.205, 0.258, 0.16], 0.25); lump(0.008, 0.45, -0.006, 0.16, 1.55, [0.215, 0.27, 0.168], 0.25); lump(-0.004, 0.66, 0.006, 0.124, 1.7, [0.225, 0.283, 0.176], 0.25); lump(0, 0.84, 0, 0.07, 2.3, [0.24, 0.3, 0.186], 0.25);   // (a spindle: each clump grows out of the one below)
    } else if (kind === 1) {
      bark(); cyl(g, 0, -0.02, 0, 0.02, 0.72, 4, [0.66, 0.62, 0.55], null, 0.011); cyl(g, 0.05, 0.46, 0.03, 0.009, 0.26, 3, [0.62, 0.58, 0.51], null, 0.006); leaf(8);
      const cs = [[0.33, 0.385, 0.27], [0.37, 0.42, 0.3], [0.3, 0.35, 0.245]];
      lump(0.0, 0.86, 0.02, 0.15, 0.95, cs[1], 0.45); lump(0.15, 0.7, 0.07, 0.13, 0.8, cs[0], 0.45); lump(-0.14, 0.74, -0.08, 0.135, 0.85, cs[2], 0.45); lump(-0.05, 0.56, 0.12, 0.09, 0.8, cs[0], 0.45);
    } else if (kind === 2) {
      bark(); cyl(g, 0, -0.02, 0, 0.032, 0.6, 4, [0.35, 0.3, 0.25], null, 0.02); cyl(g, 0.09, 0.42, 0.03, 0.016, 0.3, 3, [0.35, 0.3, 0.25], null, 0.01); leaf(6);
lump(0.02, 0.72, 0.01, 0.3, 0.28, [0.24, 0.27, 0.155], 0.5);
      spray([[0.04, 0.78, 0.02, 0.3, 0.42], [0.3, 0.7, 0.16, 0.22, 0.4], [-0.27, 0.72, -0.11, 0.24, 0.38], [0.11, 0.66, -0.31, 0.2, 0.42], [-0.14, 0.65, 0.3, 0.21, 0.4]], 56, 0.105, [[0.38, 0.43, 0.24], [0.54, 0.57, 0.33], [0.64, 0.61, 0.33]]);   // (an open, flat umbrella of feathery sprays, dark within)
    } else if (kind === 3) {
      const cs = [[0.28, 0.315, 0.205], [0.4, 0.415, 0.295], [0.52, 0.5, 0.25]], a0 = R() * TAU;
      const L = [[0.02, 0.2, -0.01, 0.36, 1.75]]; leaf(2.4); lump(0, 0.1, 0, 0.4, 1.45, [0.13, 0.14, 0.09], 0.3);   // (dark within; the middle one the highest, the rest lean out of it, each its own height)
      for (let k = 0; k < 5; k++) { const a = a0 + (k + (R() - 0.5) * 0.7) / 5 * TAU, d = 0.25 + R() * 0.17, r = 0.16 + R() * 0.12; L.push([Math.cos(a) * d, r * (0.45 + R() * 0.35), Math.sin(a) * d, r, 1.1 + R() * 0.6]); }
      spray(L, 50, 0.165, cs);
    } else if (kind === 7) {
      spray([[0.02, 0.16, -0.02, 0.4, 1.6]], 22, 0.2, [[0.28, 0.315, 0.205], [0.4, 0.415, 0.295], [0.52, 0.5, 0.25]]);
    } else if (kind === 8) {
      leaf(5); lump(0, 0.36, 0, 0.165, 2.1, [0.212, 0.266, 0.165], 0.25); lump(0, 0.7, 0, 0.115, 2.4, [0.228, 0.287, 0.178], 0.25);
    } else if (kind === 9) {
      bark(); cyl(g, 0, -0.02, 0, 0.02, 0.72, 3, [0.66, 0.62, 0.55], null, 0.011); leaf(8);
      lump(0.02, 0.83, 0.02, 0.17, 0.95, [0.355, 0.41, 0.287], 0.45); lump(0.14, 0.68, 0.06, 0.14, 0.8, [0.33, 0.385, 0.27], 0.45); lump(-0.13, 0.69, -0.05, 0.145, 0.95, [0.305, 0.355, 0.25], 0.45);
    } else if (kind === 10) {
      bark(); cyl(g, 0, -0.02, 0, 0.03, 0.62, 3, [0.35, 0.3, 0.25], null, 0.02); leaf(6);
      lump(0.05, 0.79, 0.02, 0.25, 0.62, [0.31, 0.36, 0.205], 0.45); lump(0.2, 0.68, 0.2, 0.22, 0.58, [0.335, 0.38, 0.22], 0.5); lump(-0.2, 0.69, -0.13, 0.24, 0.6, [0.285, 0.335, 0.193], 0.5);
    } else if (kind === 11) {
      leaf(2.4); lump(0.02, 0.24, -0.01, 0.37, 1.7, [0.33, 0.352, 0.25], 0.45); lump(0.3, 0.12, 0.12, 0.25, 1.4, [0.352, 0.37, 0.267], 0.5); lump(-0.24, 0.11, -0.2, 0.27, 1.25, [0.3, 0.323, 0.233], 0.5);
    } else if (kind === 4) {
      g.dUV = [2, 0]; const c0 = [0.47, 0.5, 0.36], cg = [[0.33, 0.4, 0.31], [0.38, 0.45, 0.34]], dry = [0.5, 0.42, 0.29], tp = [0.3, 0.29, 0.21];
      for (const [n, e0, e1, L, w] of [[9, 0.16, 0.42, 0.56, 0.05], [8, 0.62, 0.86, 0.55, 0.052], [5, 1.08, 1.32, 0.5, 0.045]]) { const a0 = R() * TAU; for (let k = 0; k < n; k++) { const c = e0 < 0.2 && k % 4 === 1 ? dry : cg[k % 2]; sword(a0 + (k + (R() - 0.5) * 0.5) / n * TAU, lerp(e0, e1, R()), L * (0.88 + R() * 0.2), w, mx(c0, c, e0 < 0.2 ? 0.7 : 0.35), mx(c, tp, 0.45)); } }
    } else {
      g.dUV = [2, 0]; const big = kind === 5, c0 = [0.27, 0.25, 0.17], tip = [[0.66, 0.615, 0.48], [0.57, 0.54, 0.41], [0.49, 0.49, 0.35]], n1 = big ? 11 : 4, n2 = big ? 13 : 4, wd = big ? 1 : 1.22, a0 = R() * TAU;   // (the verge's: 12 triangles, there are thousands of them)
      for (let k = 0; k < n1; k++) blade(a0 + (k + (R() - 0.5) * 0.7) / n1 * TAU, 0.03, 0.34 + R() * 0.16, 0.5 + R() * 0.3, 0.034 * wd, c0, tip[k % 3], true);
      for (let k = 0; k < n2; k++) blade(a0 + (k + 0.5 + (R() - 0.5) * 0.7) / n2 * TAU, 0.02 + R() * 0.06, 0.06 + R() * 0.2, 0.7 + R() * 0.3, 0.036 * wd, c0, tip[(k + 1) % 3], false);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); if (kind === 2) geo.userData.treeH = 0.94; return geo;   // (the acacia's olive is too brown for World's test of a tree by its colour: said here, so it is thinned by the road and cast as the other trees)
  }
  // the tree crowns by the road (def.ch: tools/santoantao/krosnje.py, from the canopy height model of Meta and World Resources Institute, CC BY 4.0;
  // 8 m cells within 280 m of the line): per cell its top height (m: 4-26, the model's 90th percentile of 3 m and more) and its cover's level
  // (1 under 35 %, 2 under 65 %, 3 more; 0 none: under 10 % or under 3 m); rle as tools/silkeborg/build.py's (c < 36 a cell with crowns, else
  // c - 35 cells without)
  function saCrowns(def) {
    const ch = def.ch; if (!ch) return null;
    const n = ch.nx * ch.nz, top = new Uint8Array(n), cov = new Uint8Array(n), A = API.NR_A64; let k = 0;
    for (let i = 0; i < ch.rle.length && k < n; i++) { const c = A.indexOf(ch.rle[i]); if (c < 36) { top[k] = 4 + 2 * (c % 12); cov[k] = 1 + ((c / 12) | 0); k++; } else k += c - 35; }
    return { ch, top, cov, at(x, z) { const i = Math.floor((x - ch.x0) / ch.cell), j = Math.floor((z - ch.z0) / ch.cell); return i < 0 || j < 0 || i >= ch.nx || j >= ch.nz ? -1 : j * ch.nx + i; } };
  }
  // the knockable roadside posts: white with a red top
  function saProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }

  function buildSantoAntao(scene, tex, opts) {
    saOut = null; saSnL = [];
    const R = rng(4811), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: Object.values(saGroundTex()), dust: [0.5, 0.43, 0.34] };   // (ownTex: the pictures only the shaders know, in no material's map: Render frees them with the scenery)
    vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS;
    P.c1 = valueNoise2(921, 150); P.c2 = valueNoise2(922, 64); P.c3 = valueNoise2(923, 90); P.c4 = valueNoise2(924, 120); P.c5 = valueNoise2(925, 26);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the footpaths (def.paths: [x, z, ...]): their points and a hash of their segments
    PA = null;
    { const xs = [], zs = [], H = new Map();
      for (const p of def.paths || []) { const n = p.length / 2; if (n < 2) continue; const k0 = xs.length;
        for (let k = 0; k < n; k++) { xs.push(p[2 * k]); zs.push(p[2 * k + 1]); }
        for (let k = k0; k < k0 + n - 1; k++) { const a0 = Math.floor((Math.min(xs[k], xs[k + 1]) - 2) / PAC), a1 = Math.floor((Math.max(xs[k], xs[k + 1]) + 2) / PAC), b0 = Math.floor((Math.min(zs[k], zs[k + 1]) - 2) / PAC), b1 = Math.floor((Math.max(zs[k], zs[k + 1]) + 2) / PAC);
          for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const kk = a * 65536 + b; let L = H.get(kk); if (!L) H.set(kk, L = []); L.push(k); } }
        xs.push(NaN); zs.push(NaN); }   // (a gap between two paths: the segment across it is never hashed)
      if (xs.length) PA = { x: Float32Array.from(xs), z: Float32Array.from(zs), H }; }
    RK = def.rocks && def.rocks.length ? saRocks(def, P.bx0 - 170, P.bz0 - 170, P.bx1 + 170, P.bz1 + 170) : null;
    // the level plots: the viewpoints (def.views: on the saddle, on the road itself in the map, so each one a terrace beside it, the first on the side
    // the ground falls the more, the next on the other), the cars' park past the finish
    const views = [];
    { let sd0 = 0;
      for (const [x, z] of def.views || []) { const n = vrNear(x, z); if (n.i < 0 || n.dd > 25) continue; const i = n.i, s = i * T.ds; if (s < sStart + 20 || s > sFin - 20) continue;
        if (n.dd > w + 1.5) { const pad = { x, z, r: 6, b: 8, h: T.hy[i] - 0.15, i }; P.pads.push(pad); views.push(pad); continue; }
        const gd = (sd) => vrFar(T.px[i] + T.nx[i] * sd * 14, T.pz[i] + T.nz[i] * sd * 14) - T.hy[i];
        if (!sd0) sd0 = gd(1) < gd(-1) ? 1 : -1; else sd0 = -sd0;
        const r = 5, o = (sd0 > 0 ? T.br[i] : T.bl[i]) + r + 0.8, pad = { x: T.px[i] + T.nx[i] * sd0 * o, z: T.pz[i] + T.nz[i] * sd0 * o, r, b: 8, h: T.hy[i] - 0.15, i, sd: sd0 };
        P.pads.push(pad); views.push(pad); } }
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * r, T.pz[i] + T.nz[i] * sd * r) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 14, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(sFin + 60, 12); P.pads.push(padF);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees between the camera and the car fade out)
    const matV = saScen(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (crowds, plots, signs) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    for (const p of views) exclPush(p.x, p.z, p.r + 2);
    exclPush(padF.x, padF.z, padF.r + 4);
    out.marks = {}; if (views.length) out.marks.view = [views[0].x, views[0].z];   // (where the landmarks stand: the tests look for them)

    /* ---- the retaining walls between the legs of the hairpins (as js/world-prelaz.js builds them): the game's road is wider than the real one
       (9 m against ~6 m), so where two legs lie close the lower one's barrier comes within a few metres of the upper one's and the climb between
       them falls in between: the terrain's 5 m grid could only draw that as a sheer face over jagged teeth. There a masonry wall stands under
       the upper verge's edge (bar + 0.42), battered 1 in 20, its foot on a level shelf at the lower leg's height; the terrain kept down to the
       shelf from under the upper verge out to the lower leg's barrier (API.caBank in caH). bk[si][i]: { p: [[offset, height above the road]
       top, foot], o1: where the shelf ends, hl: the lower leg's height } or null ---- */
    const BKC = 24, BKH = new Map(), bk = [-1, 1].map((side, si) => { const a = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], o0 = bar + 0.42, y = T.hy[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const other = (o) => { const [x, z] = at(o), n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && T.hy[n.i] < y - 4 ? n : null; };
        if (![1, 6, 12, 18].some(d => { const n = other(o0 + d); return n && n.dd < 3; })) continue;
        let oL = -1, hl = 0;
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = other(o); if (n && n.dd < 0.5) { oL = o; hl = T.hy[n.i]; break; } }
        const H = y - hl; if (oL < 0 || H / Math.max(0.5, oL - o0) < 1.2) continue;
        const ob = Math.max(o0, Math.min(o0 + 0.05 * H, oL - 0.5)), o1 = Math.max(ob + 0.8, oL + 0.4);
        const p = Math.max(0, i - 1), q = Math.min(N - 1, i + 1), spr = Math.hypot(T.px[q] + T.nx[q] * side * o1 - T.px[p] - T.nx[p] * side * o1, T.pz[q] + T.nz[q] * side * o1 - T.pz[p] - T.nz[p] * side * o1) / ((q - p) * T.ds);
        a[i] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1, hl, fan: Math.max(0, spr - 1) / o1 }; }   // (fan: outside a bend the cross sections spread, by this much per metre out)
      for (let i = 1; i < N - 1; i++) if (a[i] && !a[i - 1] && !a[i + 1]) a[i] = null;
      for (let i = 0; i < N; i++) if (a[i]) { const o0 = a[i].p[0][0];
        for (const o of [o0 - 6, o0, a[i].o1]) { const k = Math.floor((T.px[i] + T.nx[i] * side * o) / BKC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * side * o) / BKC);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const kk = k + da * 65536 + db; let Lq = BKH.get(kk); if (!Lq) BKH.set(kk, Lq = []); if (Lq[Lq.length - 1] !== si * N + i) Lq.push(si * N + i); } } }
      return a; });
    const saBank = (x, z, h) => {
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC));
      if (Lq) for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, side = si ? 1 : -1, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i];
        const o = (dx * T.nx[i] + dz * T.nz[i]) * side; if (o < b.p[0][0] - 6 || o > b.o1) continue;
        if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75 * (1 + b.fan * Math.max(0, o))) continue;   // (without the spread the ground between two sections stayed up as a cone in front of the wall)
        if (b.hl - 0.35 < h) h = b.hl - 0.35; }
      return h; };
    API.caBank = { T, f: saBank };

    /* ---- terrain tiles ---- */
    let nFar = 0;
    const tMat = saGround(pkGroundMat());
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(saTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noAO = true; m.renderOrder = 0.5; grp.add(m);   // (renderOrder: after the road, before the leaves (0.6) and the far slopes (3.5))
          // (noAO: a steep piece of the slope is no wall, aoWorld laid 61 dark planks on them)
      }
    }

    /* ---- the road: the dark basalt cobbles (no lines), darker where the wheels polish them, a kerb of bigger stones along each edge, then the
       verge out to a ditch past the barrier line; where the ground falls far below, the stone retaining wall that holds the road (its face out
       over the drop); by a leg below, the wall's coping, then the bank (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const cob = saCobbleTex(), aMat = saRoad(saHaze(new THREE.MeshLambertMaterial({ map: cob, vertexColors: true })), w); aMat.userData.wear = true; out.asphaltMat = aMat;   // (wear: the rain darkens it as a road)
    const lMat = saHaze(new THREE.MeshLambertMaterial({ vertexColors: true })), SL = API.sled(T, { ground: caGround, gCol: saGCol }), gMat = saVerge(new THREE.MeshLambertMaterial({ map: cob, vertexColors: true }), aMat.color);
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const sw = 0.45;
    const along = (i, side, L, k) => { const t = i * T.ds / L + (side > 0 ? 41 : 0), a = Math.floor(t), f = t - a; return lerp(rpHash(a, k), rpHash(a + 1, k), f * f * (3 - 2 * f)); };   // (0..1, a slow change along the road, L metres to the step)
    const vProf = (i, side, plain) => {   // (plain: as if no wall to a leg below stood there, for the piece where such a wall ends)
      const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      const y = T.hy[i], gAt = (o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (!plain && bk[side > 0 ? 1 : 0][i]) return [[e + sw, -0.02], [bar - 0.15, -0.04], [bar - 0.1, -0.03], [bar + 0.42, -0.08], [bar + 0.42, -0.08]];   // (a bank down to the leg below: the grass up to the wall's coping, 0.5 m of stones)
      if (gAt(bar + 0.45) < -2.6) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (a retaining wall: its top flush with the verge)
      const A = along(i, side, 7, 91), B = along(i, side, 19, 92), C = along(i, side, 4.3, 93), o2 = bar + 0.25 + 0.4 * A;   // (a ditch dug by hand: its line, width and depth change, in places the earth has filled it)
      const p = [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.95 + 0.5 * C), -0.1), [o2, Math.min(-0.2 - 0.24 * B, gAt(o2) - 0.25)], lift(bar + 1.0 + 0.35 * C, -0.3 + 0.16 * (1 - B)), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; return SL ? SL.prof(i, side, p) : p; };   // (js/world-sled.js: no ditch and no edge on the barrier's line where no barrier stands)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    let nWall = 0;
    {
      const E0 = w - 0.3, offs = [-E0, -w * 0.5, 0, w * 0.5, E0], tileL = 9.6;   // (E0: from here on the strip along the edge, in the verge's material: the last setts, the kerb's stones, earth, the first grass)
      const rc = [0.9, 0.9, 0.918], shade = () => rc, euv = (i, side, o) => [-2000 - i * T.ds, side * o];   // (the road's tones: saPave)
      const wallC = [0.62, 0.6, 0.56], copeC = [0.72, 0.7, 0.66];
      const straw = (x, z, k) => {   // the verge from the kerb to the barrier line (the user's choice, card `bankina 1`): dry straw-coloured grass, the soil showing in places, a little dustier by the kerb
        const a = P.n6(x, z), b = P.n2(x, z), t = clamp(0.5 + (b - 0.5) * 1.1, 0.1, 0.9), q = 0.9 + 0.2 * a, d = (k ? 0.12 : 0.3) * (0.6 + 0.8 * a);
        return [lerp(lerp(0.55, 0.43, t), 0.47, d) * q, lerp(lerp(0.51, 0.44, t), 0.39, d) * q, lerp(lerp(0.34, 0.27, t), 0.3, d) * q]; };
      const vCol = (i, side, prof, wall) => { const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br[i] : T.bl[i];
        return prof.map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (wall) { const q = 0.92 + 0.12 * rpHash(i >> 2, 61 + si); return k < 2 ? straw(x, z, k) : k < 4 ? [copeC[0] * q, copeC[1] * q, copeC[2] * q] : [wallC[0] * q, wallC[1] * q, wallC[2] * q]; }
          const wl = prof[2][1] < -2.6; if (wl && (k === 1 || k === 2)) { const q = 0.92 + 0.12 * rpHash(i >> 2, 51 + si); return k === 1 ? straw(x, z, k) : [wallC[0] * 0.85 * q, wallC[1] * 0.85 * q, wallC[2] * 0.85 * q]; }
          if (k === 4) return saGCol(x, z);
          if (k < 2) return straw(x, z, k);
          const sl = k === 2 ? caSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl), c = saCol(x, z, T.hy[i] + y, 1 / l, Math.max(0, o - bar)).slice();
          if (k === 2) { const t = clamp((y + 1.2) / 0.5, 0, 1), q = clamp(1.05 + y * 0.9, 0.5, 0.95) * (0.8 + 0.4 * P.n6(x, z)); [0.4, 0.355, 0.28].forEach((e, m) => { c[m] = lerp(c[m], e * q, t); }); }   // (washed-in earth on the ditch's bottom)
          const op = SL ? SL.w(i, side) : 0; if (op) { const g = saGCol(x, z); for (let m = 0; m < 3; m++) c[m] = lerp(c[m], g[m], op); }   // (no barrier, no ditch: the slope's colour, not the bottom's dark earth)
          return c; }); };
      const vc = [-1, 1].map((side, si) => vp[si].map((prof, i) => vCol(i, side, prof, !!bk[si][i])));
      /* where such a wall ends: its face goes on up to 5 sections further, into the slope beside it, till the ground there reaches the verge (the terrain's
         5 m grid climbs from the shelf to the slope over about that length, a wall cut off at the last section stood open at its end) */
      const wx = [-1, 1].map((side, si) => { const a = bk[si].slice(), out = (i) => (side > 0 ? T.br[i] : T.bl[i]) + 0.42;
        for (const d of [-1, 1]) for (let i = 1; i < N - 1; i++) { const b = bk[si][i]; if (!b || bk[si][i + d]) continue;
          for (let n = 1, up = false; n <= 5 && !up; n++) { const j = i + d * n; if (j < 0 || j >= N || a[j]) break;
            const o = out(j), H = T.hy[j] - b.hl, g = caGround(T.px[j] + T.nx[j] * side * o, T.pz[j] + T.nz[j] * side * o) - T.hy[j]; up = g > -0.6 || n === 5;
            if (H < 1) break;
            a[j] = { p: [[o, up ? Math.min(-0.5, g - 0.1) : -0.08], [o + b.p[1][0] - b.p[0][0], -H - 0.6]], end: true }; } }
        return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      const duv = (i, side, k) => [-8000 - i * T.ds, side * k], fuv = (q, p) => [2000 + q * T.ds / 10, p[1] / 10], cuv = (q, o) => [2000 + q * T.ds / 10, o / 10];   // (upright faces: along the road and up the height; seen from above, as the ground, 10 m of a wall got 0.4 of the picture and its grit stood as upright planks; + 2000: masonry, saVerge. cuv: a coping seen from above)
      const vn = (i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), g = (T.hy[b] - T.hy[a]) / ((b - a) * T.ds), l = Math.hypot(g, 1); return [-T.tx[i] * g / l, 1 / l, -T.tz[i] * g / l]; };   // (the verge's normal: the road's grade)
      const vnk = (i, side, q, k) => {   // the normal at point k of a section: the grade along the road, the section's own slope across it, at its outer end the terrain's
        const o = side * q[k][0], x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; let X, Y = 1, Z;
        if (k === 4) { X = (caGround(x - 1, z) - caGround(x + 1, z)) / 2; Z = (caGround(x, z - 1) - caGround(x, z + 1)) / 2; }
        else { const g = vn(i), a = q[Math.max(0, k - 1)], b = q[k + 1], m = k ? side * (b[1] - a[1]) / Math.max(0.3, b[0] - a[0]) : 0; X = g[0] - m * T.nx[i]; Y = g[1]; Z = g[2] - m * T.nz[i]; }
        const l = Math.hypot(X, Y, Z); return [X / l, Y / l, Z / l]; };
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gv = new GB(true), gw = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, bi = bk[si][i], bj = bk[si][j]; let ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j];
            if (!bi !== !bj) { if (bi) { qi = vProf(i, side, true); ci = vCol(i, side, qi, false); } else { qj = vProf(j, side, true); cj = vCol(j, side, qj, false); } }   // (a wall's end: both sections in the same shape, a coping joined to a slope was a twisted sheet with a hole behind)
            gv.quadON(Pt(i, side * E0, 0.02), Pt(i, side * qi[0][0], qi[0][1]), Pt(j, side * qj[0][0], qj[0][1]), Pt(j, side * E0, 0.02), vn(i), vn(i), vn(j), vn(j), Pt(i, side * w, -5), ci[0], ci[0], cj[0], cj[0], [euv(i, side, E0), euv(i, side, qi[0][0]), euv(j, side, qj[0][0]), euv(j, side, E0)]);   // (the strip along the edge: saVerge)
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k === 1 && (qi[2][1] < -2.6 || qj[2][1] < -2.6) && !(bi && bj)) gv.quadO(a, b, c, d, null, Pt(i, 0, Math.min(qi[2][1], qj[2][1]) * 0.5), [fuv(i, a), fuv(i, b), fuv(j, c), fuv(j, d)], [copeC, ci[k + 1], cj[k + 1], copeC]);   // (the wall's face: out, over the drop)
              else if (k === 0) gv.quadON(a, b, c, d, vn(i), vn(i), vn(j), vn(j), Pt(i, side * (qi[0][0] + qi[1][0]) / 2, -5), ci[0], ci[1], cj[1], cj[0], [euv(i, side, qi[0][0]), euv(i, side, Math.max(6.2, qi[1][0])), euv(j, side, Math.max(6.2, qj[1][0])), euv(j, side, qj[0][0])]);   // (smooth: inside a tight bend the outer points meet in one place at different heights, flat triangles there are dark rays)
              else if (!bi && !bj && qi[2][1] > -2.6 && qj[2][1] > -2.6) gv.quadON(a, b, c, d, vnk(i, side, qi, k), vnk(i, side, qi, k + 1), vnk(j, side, qj, k + 1), vnk(j, side, qj, k), Pt(i, side * (qi[k][0] + qi[k + 1][0]) / 2, -5), ci[k], ci[k + 1], cj[k + 1], cj[k], [duv(i, side, k), duv(i, side, k + 1), duv(j, side, k + 1), duv(j, side, k)]);   // (a rounded ditch and bank: of flat faces it was two straight dark lines)
              else gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], bi && bj && k === 2 ? [cuv(i, qi[2][0]), cuv(i, qi[3][0]), cuv(j, qj[3][0]), cuv(j, qj[2][0])] : [wuv(a), wuv(b), wuv(c), wuv(d)]); }
            const xi = wx[si][i], xj = wx[si][j];   // the wall down to the leg below: its battered face from the coping to the shelf, the shelf out to the lower barrier
            if (xi && xj) { const top = (q, b2) => Pt(q, side * b2.p[0][0], b2.p[0][1]), foot = (q, b2) => Pt(q, side * b2.p[1][0], b2.p[1][1]), A = top(i, xi), B = top(j, xj), C = foot(j, xj), D = foot(i, xi);
              const q = 0.9 + 0.14 * rpHash(i >> 1, 71 + si), wc2 = [wallC[0] * q, wallC[1] * q, wallC[2] * q], dk = [wallC[0] * 0.78 * q, wallC[1] * 0.78 * q, wallC[2] * 0.78 * q];
              gw.quadO(A, B, C, D, null, Pt(i, 0, -xi.p[1][1] * 0.2 - 1), [fuv(i, A), fuv(j, B), fuv(j, C), fuv(i, D)], [wc2, wc2, dk, dk]);
              if (bi && bj) { const E = Pt(i, side * bi.o1, -(T.hy[i] - bi.hl) - 0.32), F = Pt(j, side * bj.o1, -(T.hy[j] - bj.hl) - 0.32), sc = [0.44, 0.4, 0.33];
              gw.quadUp(D, C, F, E, [sc, sc, sc, sc], [wuv(D), wuv(C), wuv(F), wuv(E)]); nWall++; } }
          }
        }
        if (SL) { SL.tla(gv, vp, c0, Math.min(c0 + 60, N - 1)); SL.nic(gw); }   // (nic: saMergeRoad joins the two)
        for (const g of [gv, gw]) { const f = g.geometry; g.geometry = function () { return saSteep(f.call(this)); }; }
        addM(gr, aMat); addM(gv, gMat); addM(gw, gMat);
      }
      const gq = new GB(true), gw2 = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wht = [0.94, 0.93, 0.88];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw2.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw2, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110, true), scenN = new Chunks(110, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the race's boards, ban2: the signs)
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.84, 0.16, 0.14], [0.95, 0.95, 0.94], [0.12, 0.26, 0.56], [0.97, 0.82, 0.1], [0.18, 0.46, 0.3], [0.5, 0.32, 0.2], [0.12, 0.14, 0.2], [0.86, 0.62, 0.42], [0.46, 0.66, 0.86], [0.7, 0.2, 0.36]];
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: () => false, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
    const signAt = (s, side, k, o) => { const [bx, bz, bi] = onSide(s, side, o || 1.4); if (excluded(bx, bz)) return;   // a place board on a post, facing the cars
      const by = caGround(bx, bz), [v0, v1, u0, u1] = board(k); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, v0, v1, u0, u1, ban2); exclPush(bx, bz, 2); };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const carCols = [[0.9, 0.9, 0.88], [0.72, 0.12, 0.1], [0.62, 0.6, 0.56], [0.45, 0.47, 0.5], [0.82, 0.76, 0.62], [0.24, 0.36, 0.5], [0.95, 0.95, 0.94]];
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp, ground: caGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- the houses on the slopes below the road (def.bld: small, scattered, all a few hundred metres off; generic): plastered cubes in the
       island's pale colours or the bare grey of the blocks, a flat concrete roof; only where the terrain is drawn under them (one mesh) ---- */
    let nBld = 0;
    {
      const RB = rng(4821), G = P.G, Lt = VRC * VRT, gh = new GB();
      const cols = [[0.92, 0.9, 0.84], [0.9, 0.82, 0.58], [0.88, 0.7, 0.66], [0.66, 0.78, 0.86], [0.86, 0.66, 0.42], [0.62, 0.61, 0.58], [0.95, 0.94, 0.9]], roofC = [0.56, 0.55, 0.52];
      for (const [x, z, L0, W0, ang] of def.bld || []) {
        const ti = Math.floor((x - G.x0) / Lt), tj = Math.floor((z - G.z0) / Lt); if (ti < 0 || tj < 0 || ti >= G.ntx || tj >= G.ntz || !caTileOn(ti, tj)) continue;
        const L = Math.max(4, L0), W = Math.max(3.5, W0), c = Math.cos(ang), s = Math.sin(ang); let lo = 1e9;   // (the map's own outlines, not enlarged: about 10 x 6 m)
        for (const [u, v] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) lo = Math.min(lo, caGround(x + c * u - s * v, z + s * u + c * v));
        const col = vary(cols[Math.floor(RB() * cols.length)], RB, 0.05), H = RB() < 0.3 ? 5.8 : 3.1;
        box(gh, x, lo - 1.2, z, L, H + 1.2, W, -ang, col, col);
        box(gh, x, lo + H, z, L + 0.3, 0.22, W + 0.3, -ang, roofC, roofC);
        nBld++;
      }
      addM(gh, lMat);
    }

    /* ---- PARTIDA (the start, on the ridge above the saddle): gantry with the start lights, the timing hut, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut: plastered white, a flat roof
      box(gh, hx, hy - 0.4, hz, 4.0, 3.1, 2.8, T.hd[i], [0.9, 0.89, 0.85], [0.58, 0.57, 0.54]); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.26, 0.3], null, true);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      signAt(sStart - 60, -1, 1);   // PORTO NOVO (behind, for the cars coming the other way)
      signAt(sStart - 140, 1, 2);   // CORDA
    }

    /* ---- the checkpoints: a blue gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.12, 0.3, 0.56]));

    /* ---- CHEGADA (low on the slope above Ribeira Grande): chequered gantry, the board of the town, the cars' park with cars, people about; the road
       closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 18, sdP, 3.2), sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the board: on posts, leaning back
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.3, 0.3, 0.3]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.3, 0.3, 0.3]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.38, 0.37, 0.35], [0.5, 0.49, 0.46]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 5);
      signAt(sFin + 110, -sdP, 0);   // RIBEIRA GRANDE ahead
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh);
      for (let k = 0; k < 10; k++) { const a = -12 + (k % 5) * 6, b = (k < 5 ? -4.5 : 4.5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 7) continue;
        parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); }
      for (let k = 0; k < 8; k++) { const px = padF.x + (R() - 0.5) * 22, pz = padF.z + (R() - 0.5) * 22; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      out.marks.finish = [padF.x, padF.z];
    }

    /* ---- the viewpoints on the saddle (def.views): a level terrace beside the road on either side of the ridge, a low basalt wall round its outer
       half with a whitewashed top, a few people looking out; on the first a board with a picture of the island (no words) ---- */
    {
      const st = [0.54, 0.525, 0.49], top = [0.88, 0.87, 0.83];
      views.forEach((v, kv) => {
        const g = scen.get(v.x, v.z), y = v.h, rx = v.x - T.px[v.i], rz = v.z - T.pz[v.i], rl = Math.hypot(rx, rz) || 1, oa = Math.atan2(rz / rl, rx / rl), rr = v.r;
        const at = (a, r, yy) => [v.x + Math.cos(a) * r, yy, v.z + Math.sin(a) * r];   // the wall: one curve of 16 pieces, its inner face, its outer face down onto the slope, its top
        for (let k = 0; k < 16; k++) { const a = oa - 1.35 + 2.7 * k / 16, b = oa - 1.35 + 2.7 * (k + 1) / 16, am = (a + b) / 2, mx = v.x + Math.cos(am) * rr, mz = v.z + Math.sin(am) * rr; if (vrNear(mx, mz).dd < 1.2) continue;
          const q = 0.9 + 0.16 * rpHash(k, 91 + kv), fc = [st[0] * q, st[1] * q, st[2] * q], inn = at(am, rr, y + 0.1), lo = Math.min(caGround(mx, mz), y) - 1.2, u0 = 2.7 * k / 16 * rr, u1 = u0 + 2.7 / 16 * rr;
          g.quadO(at(a, rr - 0.25, y - 0.3), at(b, rr - 0.25, y - 0.3), at(b, rr - 0.25, y + 0.6), at(a, rr - 0.25, y + 0.6), fc, inn, saMw(u0, u1, 0, 0.9));
          g.quadO(at(a, rr + 0.25, lo), at(b, rr + 0.25, lo), at(b, rr + 0.25, y + 0.6), at(a, rr + 0.25, y + 0.6), fc, inn, saMw(u0, u1, lo - y, 0.6));
          g.quadO(at(a, rr - 0.25, y + 0.6), at(b, rr - 0.25, y + 0.6), at(b, rr + 0.25, y + 0.6), at(a, rr + 0.25, y + 0.6), top, inn, saMw(u0, u1, 0.8, 1.3, true)); }
        for (let k = 0; k < 3; k++) { const a = oa + (R() - 0.5) * 1.6, d = rr - 1 - R(); const px = v.x + Math.cos(a) * d, pz = v.z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5) continue;
          crowdPut(CR, px, y + 0.05, pz, Math.cos(a), Math.sin(a), { col: fans[Math.floor(R() * fans.length)] }, 1); }
        CR.block(v.x, v.z, 2 * rr, 2 * rr, 0);
        if (kv === 0) {   // the board: on two posts at the terrace's edge by the road, facing it
          const fx = -rx / rl, fz = -rz / rl, bx = v.x + fx * (rr - 1.2), bz = v.z + fz * (rr - 1.2), ux = -fz, uz = fx;
          for (const o of [-0.75, 0.75]) box(g, bx + ux * o, y - 0.2, bz + uz * o, 0.1, 1.9, 0.1, -oa, [0.36, 0.26, 0.16]);
          bannerQ(bx, y + 0.75, bz, fx, fz, 1.8, 0.9, 1 - 4 / 8, 1 - 3 / 8, 4 / 8, 6 / 8, ban2, -0.15);
        }
      });
      { const q = T.names.find(n => n.n.startsWith('Delgadim')); if (q) { signAt(sStart + q.d - 70, 1, 6); signAt(sStart + q.d - 30, -1, 3); } }   // DELGADIM, MIRADOURO
    }

    /* ---- the low parapets where the ground falls away and round the outside of the bends (dry basalt masonry, the top whitewashed in blocks
       round the hairpins), a marker post every ~50 m where there is none (knockable where it fits: saProps); chevrons on the outside of each
       hairpin ---- */
    let nRail = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)], hp = new Uint8Array(N);
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) { need[sd][k] = 1; hp[k] = 1; } }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30), white = [0.9, 0.89, 0.85], stone = [0.54, 0.525, 0.49], back = [0.46, 0.45, 0.42];
      // the ground casts no shadow, so a wall on a steep bank would throw its own through the bank onto the leg below: a sun's ray (def.look.sunOff)
      // from the coping at sample i that goes into the ground and comes out again within 60 m: that piece of the new walls casts none (scenN),
      // nor does the one on the top of a retaining wall (a thin arc on the leg below, the wall under it casting nothing)
      const noSh = [new Uint8Array(N), new Uint8Array(N)], SO = def.look.sunOff, sh = Math.hypot(SO[0], SO[2]);
      const sunThrough = (i, o) => { let un = false;
        for (let k = 1; k < 60; k++) { const d = T.hy[i] + 0.6 - SO[1] / sh * k - caGround(T.px[i] + T.nx[i] * o - SO[0] / sh * k, T.pz[i] + T.nz[i] * o - SO[2] / sh * k); if (d < -0.8) un = true; else if (un && d > 0.3) return true; }
        return false; };
      const nearPad = (i) => { for (const p of views) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 4) return true; return false; };
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || nearPad(i) || bk[si][i]) nd[i] = 0;
        for (const [a, b, sd, , e] of def.walls || []) if ((sd > 0 ? 1 : 0) === si) {   // (the inside of the tight bends: one joined parapet, on over the top of a retaining wall it meets)
          let i = T.idx(sStart + a - (e || 20)), j = T.idx(sStart + b + (e || 20)); while (i > iS0 && bk[si][i]) i--; while (j < iS1 && bk[si][j]) j++;
          for (; i <= j; i++) { nd[i] = 1; if (bk[si][i] || sunThrough(i, side * (bar[i] + 0.3))) noSh[si][i] = 1; } }
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        nRail += nd.reduce((a, b) => a + b, 0);
        const topY = (k) => { let n = 0; while (n < 3 && nd[k - n - 1] && nd[k + n + 1]) n++; const r = rpHash(k, 87 + si); return n === 0 ? -0.12 : n === 1 ? 0.24 + 0.16 * r : n === 2 ? 0.46 + 0.1 * r : 0.6 + 0.07 * (along(k, side, 3.1, 88) - 0.5); };   // (broken down towards its ends, into the ground; its line never quite straight)
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.15 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N - 1; i++) {
          if (nd[i] && nd[i + 1]) {   // the parapet: its face to the road in stones of a shade each, its top (whitewashed in 2 m blocks round the hairpins), the back
            const g = (noSh[si][i] ? scenN : scen).get(T.px[i], T.pz[i]), blk = Math.floor(i * T.ds / 2), q = 0.95 + 0.08 * rpHash(blk, 83 + si), u0 = (i * T.ds) % 64, u1 = u0 + T.ds, v0 = 1.1 * Math.floor(rpHash(Math.floor(i * T.ds / 48), 84 + si) * 3), fc = [stone[0] * q, stone[1] * q, stone[2] * q];
            const tc = hp[i] ? white : [stone[0] * q * 1.2, stone[1] * q * 1.2, stone[2] * q * 1.2], K = hp[i] ? 328 : 136, h0 = topY(i), h1 = topY(i + 1);   // (whitewashed in blocks: saScen's kind 5)
            const a = Q(i, -0.2), b = Q(i + 1, -0.2), c = Q(i + 1, h1), d = Q(i, h0);
            const a2 = Q(i, -0.6, 0.5), b2 = Q(i + 1, -0.6, 0.5), c2 = Q(i + 1, h1, 0.5), d2 = Q(i, h0, 0.5), inn = [0, 1, 2].map(q => (Q(i, -0.3, 0.25)[q] + Q(i + 1, -0.3, 0.25)[q]) / 2);
            const wv = (K, u, y, hi, hj) => [[u, K + y], [u + T.ds, K + y], [u + T.ds, K + y + hj], [u, K + y + hi]];
            g.quadO(a, b, c, d, hp[i] ? white : fc, inn, wv(K, u0, v0, h0 + 0.2, h1 + 0.2)); g.quadO(a2, b2, c2, d2, back, inn, wv(136, u0 + 3, v0, h0 + 0.6, h1 + 0.6)); g.quadO(d, c, c2, d2, tc, inn, wv(K, u0, v0 + 0.8, 0.5, 0.5));
          } else if (!nd[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !bk[si][i]) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => (need[side > 0 ? 1 : 0][i] ? 1 : -1);   // (Render: what stands on the barrier line at sample i: 1 the low parapet of basalt masonry, -1 nothing)
      const kp = saProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      for (const sp of mkPosts) { if (kp.has(sp)) continue;
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.76, 0.12, 0.1], null, true);
      }
      (def.curves || []).forEach(([d, , turn]) => {   // three chevrons on the outside of each hairpin, facing the cars
        const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
        const out_ = -turn, cell = turn > 0 ? 30 : 31, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
        for (const o of [-10, 0, 10]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.9); if (excluded(cx, cz)) continue;
          const cy = caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
          box(g, cx, cy - 0.2, cz, 0.08, 1.5, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
          bannerQ(cx, Math.max(cy, T.hy[ci]) + 0.75, cz, tx / tl, tz / tl, 0.7, 0.7, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
      });
      { const cv = def.curves || [];   // CURVAS PERIGOSAS before the first hairpin and before the fourth, DEVAGAR at the top before the long way down, SANTO ANTÃO
        if (cv[0]) signAt(sStart + cv[0][0] - 120, 1, 4);
        if (cv[3]) signAt(sStart + cv[3][0] - 140, 1, 4);
        const q = T.names.find(n => n.n.startsWith('Vrh grebena')); if (q) { signAt(sStart + q.d + 60, 1, 5); signAt(sStart + q.d - 50, -1, 7); } }
    }

    /* ---- spectators, few (fewFans): the start and the finish, the checkpoints, the insides of two hairpins, a group on the saddle ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.1, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.3, flag: 0.1, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 50, sStart + 40, sd, { rows: 2, dens: 0.45, label: 'SA start' }); run(sFin - 50, sFin + 14, sd, { rows: 2, dens: 0.45, label: 'SA finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 16, s0 + 14, side, { rows: 1, dens: 0.4, label: 'SA cp' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k !== 1 && k !== 4) return; const sm = sStart + d; run(sm - 14, sm + 14, turn, { rows: 1, dens: 0.4, label: 'SA hairpin ' + (k + 1) }); });
      { const q = T.names.find(n => n.n.startsWith('Delgadim')); if (q) run(sStart + q.d + 14, sStart + q.d + 50, -1, { rows: 1, dens: 0.35, clump: 0.9, label: 'SA saddle' }); }
    }
    // the race day beside the road (js/world-santoantao-dan.js; option C since 9. 12.)
    if (World.ext.santoantaoDan) World.ext.santoantaoDan({ scen, CR, excl, crSoft, exclPush, sStart, sFin, padF, fans });
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the verge's own surface (vp, between the samples too) and what grows and lies on it from the kerb to the barrier line (the user's choice,
       card `bankina 1`): tufts of dry grass, small basalt stones; nothing on the cobbles, nothing to hit (the physics do not know of them) ---- */
    const vergeAt = (x, z) => {   // { i, side, o, y: the verge's height } or null off the verge
      const n = vrNear(x, z), i = n.i; if (i < 1 || i > N - 2 || n.dd > 1.9) return null;
      const dx = x - T.px[i], dz = z - T.pz[i], q = dx * T.nx[i] + dz * T.nz[i], side = q > 0 ? 1 : -1, o = Math.abs(q), f = clamp((dx * T.tx[i] + dz * T.tz[i]) / T.ds, -1, 1), j = f < 0 ? i - 1 : i + 1;
      const at = (m) => { const p = vp[side > 0 ? 1 : 0][m]; let k = 0; while (k < 3 && o > p[k + 1][0]) k++; const a = p[k], b = p[k + 1]; return T.hy[m] + (b[0] > a[0] ? lerp(a[1], b[1], clamp((o - a[0]) / (b[0] - a[0]), 0, 1)) : b[1]); };
      return { i, side, o, y: lerp(at(i), at(j), Math.abs(f)) }; };
    const vergeTufts = () => {
      const RV = rng(4871), lo = LOD.tier === 0 ? 0.45 : 1;
      for (let i = 2; i < N - 2; i++) for (const side of [-1, 1]) {
        const bar = side > 0 ? T.br[i] : T.bl[i], a = w + 0.75, b = bar - 0.1, cnt = (b - a) * 0.75 * lo;
        for (let q = RV(); q < cnt; q++) {
          const u = RV(), s = (RV() - 0.5) * T.ds, r1 = RV(), r2 = RV(), r3 = RV(), o = side * (a + (b - a) * u), x = T.px[i] + T.nx[i] * o + T.tx[i] * s, z = T.pz[i] + T.nz[i] * o + T.tz[i] * s;
          if (P.n6(x, z) < 0.22 + r3 * 0.25) continue;   // (in patches, not a lawn)
          const v = vergeAt(x, z); if (!v || Math.abs(v.i - i) > 1 || v.o < w + 0.7 || excluded(x, z) || pathD(x, z) < 0.8) continue;
          const h = (0.3 + r1 * 0.32) * (0.7 + 0.5 * u);
          tk[6].add(x, v.y - 0.04, z, r2 * 70, 0.6 + r2 * 0.55, h, [0.88 + r3 * 0.22, 0.9 + r3 * 0.16 + r1 * 0.06, 0.88 + r3 * 0.18]);
        }
      }
      API.ROCK_SMOOTH = false;
      for (let i = 2; i < N - 2; i++) for (const side of [-1, 1]) {
        if (RV() > 0.6 * lo) continue;
        const bar = side > 0 ? T.br[i] : T.bl[i], u = Math.pow(RV(), 0.6), r1 = RV(), r2 = RV(), sz = 0.07 + r1 * 0.12 * (0.4 + u), o = side * lerp(w + 0.8, bar - 0.1, u), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, v = vergeAt(x, z);
        if (!v || v.o < w + 0.7 || excluded(x, z)) continue;
        const c = 0.33 + r2 * 0.1; rock(scen.get(x, z), x, v.y + sz * 0.15, z, sz * 1.4, sz, sz, r2 * TAU, [c, c * 0.97, c * 0.92], RV, 0.35);
      }
      const vY = (x, z) => { const v = vergeAt(x, z); return v ? v.y : caGround(x, z); };
      for (let i = 2; i < N - 2; i++) for (const side of [-1, 1]) if (out.barKind(i, side) === 1) for (const d of [-1, 1]) if (out.barKind(i + d, side) !== 1) {   // the stones fallen off a parapet's end, along its last metres and beyond it, on the slope's side
        const bar = side > 0 ? T.br[i] : T.bl[i], cnt = Math.round((5 + 4 * RV()) * lo);
        for (let q = 0; q < cnt; q++) { const s = d * (2.6 - 4.4 * RV() * RV()), o = side * (bar + 0.1 + 1.5 * RV()), r = 0.11 + 0.15 * RV() * RV(), x = T.px[i] + T.nx[i] * o + T.tx[i] * s, z = T.pz[i] + T.nz[i] * o + T.tz[i] * s;
          if (!excluded(x, z)) saBoulder(scen.get(x, z), x, z, r, r * (0.8 + 0.5 * RV()), RV, vY); } }
    };

    /* ---- the plants (instanced per 96 m chunk): on the grassy slopes tufts of grass near the road, shrubs and agaves; in the shrubland the shrubs,
       agaves and a few acacias; the trees (cypresses, eucalyptus, acacias) where the canopy height model has crowns (def.ch: saCrowns), at their
       heights; where it has none (by the road it covers all) the land cover's trees are shrubs; a few by the fields; none on the bare rock ---- */
    const tMatT = saLeaf(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)), tMatB = saLeaf(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cut));   // (the second one the blades': single triangles)
    tMatT.shadowSide = THREE.FrontSide;   // (the clumps have no underside: their shadow from the side to the sun)
    const hi = LOD.tier > 0, tk = [96, 96, 96, 96, 96, 64, 48, 64, 160, 160, 160, 128].map((s, k) => new IChunks(saTreeGeo(k), k > 3 && k < 7 ? tMatB : tMatT, hi ? s : 96));
    const kOf = (sp, hd) => !hi || sp > 3 || hd < 55 ? sp : sp === 3 ? 11 : 8 + sp;   // (far from the road the shapes with fewer clumps)
    const small = [], sAt = { x: 1e9, z: 0 };   // the small plants' meshes, drawn only within the reach they are seen in (the high tier; on the middle one the shared cull of js/render.js decides after it, with its own longer reach): [mesh, x, z, the camera's distance]
    const keepSmall = (m, R) => { const g = m.geometry, b = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere); small.push([m, b.center.x + m.position.x, b.center.z + m.position.z, R + b.radius]); };
    const showSmall = (cam) => { const c = cam && cam.position; if (c ? Math.abs(c.x - sAt.x) + Math.abs(c.z - sAt.z) < 2 : sAt.x === 1e9) return;   // (no camera: all of them, the world test's pose)
      sAt.x = c ? c.x : 1e9; sAt.z = c ? c.z : 0; for (const s of small) s[0].visible = !c || Math.hypot(s[1] - c.x, s[2] - c.z) < s[3]; };
    const shrubCol = (q, t) => q < 0.52 ? [t, t * 1.03, t * 0.9] : q < 0.8 ? [t * 1.1, t * 1.06, t * 1.16] : [t * 1.24, t * 1.06, t * 0.88];   // (the spurge's green, a greyer shrub, a dry one)
    const KR = saCrowns(def);
    let nTrees = 0, nShrubs = 0, nCrowns = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(60000 * dens), RT = rng(4841), RS = rng(4843), SP = 4 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(260)) continue;
          const c = vrLC(x, z), p = c === 1 ? 0.35 : c === 2 ? 0.3 : c === 0 ? 0.07 : c === 6 ? 0.035 : c === 3 ? 0.05 : 0.006;
          if (r1 > p || (c !== 1 && r1 > p * (1 - 0.7 * rockF(x, z)))) continue;   // (on the map's bare rock only what grows in its ledges)
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.4) continue; if (nn.i >= 0 && nn.dd < 6 && r2 < 0.3) continue;
          if (excluded(x, z) || pathD(x, z) < 1.2) continue;
          const sl = caSlope(x, z); if (sl > 1.25 || (sl > 0.7 && r2 < (sl - 0.7) / 0.55)) continue;
          let sp = c === 1 ? (r3 < 0.3 ? 0 : r3 < 0.58 ? 1 : r3 < 0.86 ? 2 : 3) : c === 2 ? (r3 < 0.5 ? 3 : r3 < 0.75 ? 4 : r3 < 0.88 ? 2 : 5)
            : c === 0 ? (r3 < 0.62 ? 5 : r3 < 0.8 ? 3 : r3 < 0.95 ? 4 : 2) : c === 6 ? (r3 < 0.5 ? 4 : r3 < 0.8 ? 2 : 1) : (r3 < 0.5 ? 3 : 2);
          if (KR && sp < 3 && KR.at(x, z) >= 0) sp = 3;   // (the trees from the crowns below; under 3 m the model's are shrubs)
          if ((sp === 5 && hd > LOD.radius(70)) || (sp === 4 && hd > LOD.radius(140)) || (sp === 3 && hd > LOD.radius(150))) continue;   // (farther shrubs are in the slopes' look: saLook, saFarLook)
          let hgt, wid, col;
          if (sp === 0) { hgt = 9 + r4 * 7; wid = hgt * 0.9; col = [0.95 + r2 * 0.1, 1, 0.95]; }
          else if (sp === 1) { hgt = 14 + r4 * 10; wid = hgt * 0.95; col = [0.95 + r2 * 0.1, 1, 0.96]; }
          else if (sp === 2) { hgt = 5 + r4 * 3; wid = hgt * 1.15; col = [0.94 + r2 * 0.12, 1, 0.94]; }
          else if (sp === 3) { hgt = 0.6 + r4 * r4 * 1.6; wid = hgt * (0.95 + r2 * 0.6); col = shrubCol(r3 * 13 % 1, 0.9 + r2 * 0.2); nShrubs++; }
          else if (sp === 4) { hgt = 0.9 + r4 * 0.7; wid = 1.3 + r2 * 0.8; col = [0.95 + r3 * 0.1, 1, 0.96]; nShrubs++; }
          else { hgt = 0.35 + r4 * 0.35; wid = 0.6 + r2 * 0.5; col = [0.92 + r3 * 0.18, 0.95 + r4 * 0.1, 0.9]; nShrubs++; }
          tk[kOf(sp, hd)].add(x, caGround(x, z) - 0.1, z, r1 * 70, wid, hgt, col);
          if (sp === 3 && LOD.tier > 0 && hd < 80) for (let q = Math.floor(RS() * 3.6); q > 0; q--) {   // (its young ones round it)
            const a = RS() * TAU, d = wid * 0.5 + 0.2 + RS() * 1.2, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h1 = 0.26 + RS() * 0.4, nq = vrNear(X, Z);
            if ((nq.i >= 0 && nq.dd < 2.4) || excluded(X, Z) || pathD(X, Z) < 1.2) continue;
            tk[7].add(X, caGround(X, Z) - 0.06, Z, RS() * 70, h1 * (1.1 + RS() * 0.7), h1, shrubCol(RS() < 0.6 ? r3 * 13 % 1 : RS(), 0.9 + RS() * 0.2)); }
          if (++nTrees >= maxT) break grid;
        }
      }
      if (KR) {   // the trees where the canopy height model has crowns: in each of its 8 m cells up to four (spots of 4 m), as many as its cover, about
        // as high as its top (the model's 90th percentile); the tallest eucalyptus and cypresses, the lower ones mostly acacias
        const ch = KR.ch, RC = rng(4842), h2 = ch.cell / 2, PC = [0, 0.22, 0.5, 0.9], rCr = [0.19, 0.3, 0.52];   // (rCr: the crowns' reach of saTreeGeo's cypress, eucalyptus and acacia, in the tree's width)
        for (let j = 0; j < ch.nz; j++) for (let i = 0; i < ch.nx; i++) {
          const k = j * ch.nx + i, lv = KR.cov[k]; if (!lv) continue;
          const top = KR.top[k];
          for (let q = 0; q < 4; q++) {
            const x = ch.x0 + i * ch.cell + ((q & 1) + 0.15 + RC() * 0.7) * h2, z = ch.z0 + j * ch.cell + ((q >> 1) + 0.15 + RC() * 0.7) * h2;
            const r1 = RC(), r2 = RC(), r3 = RC(), r4 = RC();
            if (r1 > PC[lv] * Math.min(1, dens) || vrDist(x, z) > LOD.radius(260)) continue;
            const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.4) continue; if (nn.i >= 0 && nn.dd < 6 && r2 < 0.3) continue;
            if (excluded(x, z) || pathD(x, z) < 1.2 || caSlope(x, z) > 1.25) continue;
            const sp = top >= 13 ? (r3 < 0.6 ? 1 : 0) : top >= 7 ? (r3 < 0.5 ? 0 : r3 < 0.8 ? 2 : 1) : (r3 < 0.85 ? 2 : 0);
            const hgt = top * (0.78 + r4 * 0.22), wid = hgt * (sp === 0 ? 0.9 : sp === 1 ? 0.95 : 1.15);
            if (nn.i >= 0 && nn.dd < rCr[sp] * wid + 0.1 && caGround(x, z) + hgt > T.hy[nn.i]) continue;   // (no crown over the barrier line)
            tk[kOf(sp, vrDist(x, z))].add(x, caGround(x, z) - 0.1, z, r2 * 70, wid, hgt, [0.94 + r2 * 0.12, 1, 0.95]);
            nTrees++; nCrowns++;
          }
        }
      }
      for (let [x, z] of def.trees || []) {   // (the map's lone tree: an old acacia; where the game's road, wider than the real one, takes its place it stands just behind the barrier line on the same side)
        const n = vrNear(x, z), i = n.i; if (i >= 0 && n.dd < 2.2) { const sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? 1 : -1, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 2.2); x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; }
        if (excluded(x, z) || vrNear(x, z).dd < 1.5) continue; tk[2].add(x, caGround(x, z) - 0.1, z, 1.3, 8, 7, [1, 1, 0.95]); nTrees++; }
      vergeTufts();
    }
    tk.forEach((t, k) => { const n0 = root.children.length, R = hi ? [0, 0, 0, 0, 170, 105, 90, 105][k] : 0; t.addTo(root, hi ? k < 5 || k > 7 : k < 3); if (R) for (const m of root.children.slice(n0)) keepSmall(m, R);
      for (const m of root.children.slice(n0)) m.renderOrder = 0.6; });   // (NIZKA: only the trees cast shadows; renderOrder: after the ground tiles (0.5), before the far slopes)
    saMergeRoad(root, [aMat, gMat, lMat], 3);   // (fewer draw calls: the road's 60-segment chunks joined by threes, the same geometry: docs/optimizacija-santoantao.md)

    /* ---- the stones and the rock: basalt stones strewn on the grass by the road, blocks at the foot of the cuts, crags of the dark basalt where the
       slope rises steep beside the road, along the map's cliffs and on its bare rock (def.cliffs, def.rocks) ---- */
    {
      const RW = rng(4851); let nB = 0;
      const free = (x, z, r) => !excluded(x, z) && !(vrNear(x, z).dd < r), far = (x, z, m) => { const d = vrDist(x, z); return d > m || d > LOD.cap(m); };   // (far: past m metres from the road, at every quality: the camera behind the car sees no stone there)
      const block = (x, z, r) => { if (!free(x, z, r + 0.5) || vrLC(x, z) === 6 || caSlope(x, z) > 0.9) return; saBoulder(scen.get(x, z), x, z, r, r * (0.4 + RW() * 0.85), RW); nB++; };
      const heap = (x, z, n, r0, r1, w) => { for (; n > 0; n--) block(x + (RW() - 0.5) * w, z + (RW() - 0.5) * w, r0 + Math.pow(RW(), 2.6) * (r1 - r0)); };
      for (let s = 6; s < T.len - 6; s += 5) for (const side of [-1, 1]) {   // stones beside the road, the most of them near it
        if (RW() > 0.34) continue; const o = 1.8 + Math.pow(RW(), 1.6) * 30, [x, z] = onSide(s, side, o); block(x, z, 0.14 + Math.pow(RW(), 2) * 0.42); }
      for (let s = 10; s < T.len - 10; s += 9) for (const side of [-1, 1]) {   // blocks fallen from the steep faces: where the slope eases below them
        const o = 2 + Math.pow(RW(), 1.4) * 34, [x, z] = onSide(s, side, o); if (excluded(x, z) || far(x, z, 80)) continue; const e = 2, sl = caSlope(x, z); if (sl > 0.8) continue;
        const gx = caGround(x + e, z) - caGround(x - e, z), gz = caGround(x, z + e) - caGround(x, z - e), l = Math.hypot(gx, gz) || 1; if (caSlope(x + gx / l * 7, z + gz / l * 7) < 0.85) continue;
        heap(x, z, 2 + Math.floor(RW() * 5), 0.16, 1.25, 6); }
      for (const p of def.cliffs || []) for (let k = 0; k + 3 < p.length; k += 2) {   // the map's cliffs: blocks along them
        const ax = p[k], az = p[k + 1], bx = p[k + 2], bz = p[k + 3], L = Math.hypot(bx - ax, bz - az);
        for (let q = 4; q < L; q += 9) { const w = RW() < 0.5 ? -5 : 5, x = ax + (bx - ax) * q / L - (bz - az) / L * w, z = az + (bz - az) * q / L + (bx - ax) / L * w; if (far(x, z, 110) || vrNear(x, z).dd < 3) continue; heap(x, z, 1 + Math.floor(RW() * 3), 0.4, 1.3, 5); }
      }
      for (const p of def.rocks || []) {   // the map's bare rock: heads of rock inside its outlines
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
        const inside = (x, z) => { let c = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) { const ya = p[a + 1], yb = p[b + 1]; if ((ya > z) !== (yb > z) && x < (p[b] - p[a]) * (z - ya) / (yb - ya) + p[a]) c = !c; } return c; };
        for (let z = z0 + 5; z < z1; z += 12) for (let x = x0 + 5; x < x1; x += 12) { const X = x + (RW() - 0.5) * 6, Z = z + (RW() - 0.5) * 6; if (!inside(X, Z) || RW() < 0.35 + vrDist(X, Z) / 170 || far(X, Z, 110) || vrNear(X, Z).dd < 3) continue;
          heap(X, Z, 2 + Math.floor(RW() * 3), 0.6, 1.5, 3.4); }
      }
      out.saRock = nB;
    }

    /* ---- the view beyond the corridor (def.farDem: the island's ridges and valleys, the sea all round: def.far.lake; irFar, World.update moves it with
       the camera); finish the meshes ---- */
    const FAR = API.irFar ? API.irFar(saFarCol) : null; if (FAR) { FAR.mesh.visible = false; root.add(FAR.mesh); out.dyn.irFar = FAR; }   // (hidden until the first World.update)
    if (FAR && LOD.tier > 0) { let near = 0, tx = null;   // (the far slopes' look: this mesh's at once, the valley's as soon as js/world-dolina-bt.js has made it, before it first moves it)
      FAR.upd = (F, cam) => { API.irFarUpdate(F, cam); showSmall(cam); if (near || !cam) return; if (!tx) { tx = saFarTex(def, caGround); out.ownTex.push(tx.dem, tx.lc, tx.ln); saFar(F.mesh, F.P0, 2.6, tx); }
        const d = root.children.find(c => c.name === 'dolina'); if (d) { near = 1; saFar(d, d.geometry.attributes.position.array, 1, tx); } }; }
    if (FAR && LOD.tier === 0) { let near = 0, far = 0; const upd = FAR.upd; FAR.upd = (F, cam) => { (upd || API.irFarUpdate)(F, cam); if (near || !cam) return; if (!far) { far = 1; saFarLo(F.mesh, F.P0); }
      const d = root.children.find(c => c.name === 'dolina'); if (d) { near = 1; saFarLo(d, d.geometry.attributes.position.array); } }; }
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true); scenN.addTo(sceneryGroup, matV, false, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: saAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: saAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) saRoadside(root, () => World.ext.goreRob({ excluded, root, out }, 'santoantao', { gH: caGround, slope: caSlope }), saLeaf(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cut)));   // (the roadside ground for the chase camera: js/world-chase-bt12.js)
    saMergeRob(root, hi ? 128 : 256); if (hi) root.traverse(m => { if (m.isMesh && m.name === 'rob') keepSmall(m, 105); });   // (fewer draw calls: the roadside groups' grass in one mesh per 128 m square, 256 m on the phone, the same geometry: docs/optimizacija-santoantao.md)
    saSnegOut(out); root.traverse(o => { const m = o.material, a = o.geometry && o.geometry.attributes.color; if (a && (m === tMat || m === gMat)) a.noSeason = true; });   // (their snow is their own: SA_SNOW)
    out.stats = { trees: nTrees, shrubs: nShrubs, crowns: nCrowns, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), walls: nWall, views: views.length, far: !!FAR };   // (read by the tests)
    return out;
  }

  World.keep('VR', 'santoantao');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.santoantao = (scene, tex, opts) => buildSantoAntao(scene, tex, opts);
})();
