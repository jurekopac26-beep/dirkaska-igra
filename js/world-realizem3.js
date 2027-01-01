/* =========================================================================
   WORLD — realizem, skupina 3 (Montréal, Štajerska, Chapman's Peak; docs/realizem.md; Medvode is pending, so frozen): what the chase camera
   sees of these real tracks, on top of their own worlds: World.ext.montreal, .rbring and .chapman wrapped as js/world-realizem1.js and
   js/world-realizem2.js wrap theirs, loaded after them (index.html). The track's own builder runs first and stays as it is; this changes only
   what is listed here. Sources: OSM and the public elevation models only.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.ext) return;

  // (World.ext.rbring is the shared builder of many circuits (js/world-bathurst.js, -batangas.js, ...), which call it by name: so the change
  // goes only on the track whose id is asked, read off the track the world is built for)
  const trackId = (api) => { const T = (api && api.T) || (World.api && World.api.T); return T && T.def ? T.def.id : ''; };
  const wrap = (id, fn) => {
    const base = World.ext[id]; if (!base) return;
    World.ext[id] = function (scene, tex, opts, api) {
      const on = trackId(api) === id;
      return World.api.extThen(base.call(this, scene, tex, opts, api), (out) => {   // (a world built over several frames: what follows waits for it)
        if (on) try { fn(out, (api && api.T) || World.api.T, opts || {}); } catch (e) { console.error('realizem3 (' + id + '):', e); }
        return out;
      });
    };
  };
  /* ==== Chapman's Peak seen close (js/world-chapman.js): the ground, the rock and the walls are painted once, at the start, onto five tiles that repeat
     without a seam: the grey Cape granite, the bedded Peninsula sandstone, the fynbos from above, the masonry of the old guard walls and the bare sandy
     ground. Each tile is a relief (heights) with its own colours; the sun on its slopes, the shadows it throws and the shade in its hollows are
     worked out there and then (k3Bake) and stay in the picture, so that a pixel of the ground costs two or three reads and no light of its own:
     the ground that worked its relief out in every pixel took 40 percent of the frame. The colours stay those of the terrain (chCol, chGCol): a tile's
     mean is 1. ==== */
  const K3M = [14, 16, 12, 4, 6, 3];   // (the tiles' sides, m: granite, sandstone, fynbos, masonry, gravel, the stone pine's needles)
  // the beds of the sandstone tile from the foot up: [thickness m, 0 thick, 1 blocky, 2 thin, 3 shale]; together 16 m. Beds of 10 to 60 cm, as the
  // cuttings of the road show them; the partings of js/world-chapman.js's ledges (BED) are all among them
  const K3_BED = [[0.42, 1], [0.18, 2], [0.5, 1], [0.26, 2], [0.54, 0], [0.24, 2], [0.46, 1], [0.2, 2], [0.29, 2], [0.13, 3], [0.44, 1], [0.26, 2], [0.32, 2], [0.55, 0], [0.22, 2], [0.48, 1], [0.16, 2], [0.61, 0], [0.28, 2],
    [0.2, 2], [0.16, 3], [0.3, 2], [0.52, 0], [0.2, 2], [0.43, 1], [0.24, 2], [0.36, 2], [0.14, 3], [0.5, 1], [0.21, 2], [0.56, 0], [0.28, 2], [0.36, 2], [0.22, 2], [0.45, 1], [0.4, 1], [0.12, 3], [0.58, 0], [0.24, 2], [0.47, 1],
    [0.19, 2], [0.57, 0], [0.4, 1], [0.34, 2], [0.42, 1], [0.22, 2], [0.38, 2]];
  const k3Tex = (kind, S) => {
    const r = Core.rng(9100 + kind), M = K3M[kind], px = M / S, m = S - 1, N = S * S, H = new Float32Array(N), C = new Float32Array(N * 3), A = new Float32Array(N);
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mod = (x, q) => x - q * Math.floor(x / q);
    const noise = (n, ny) => {   // smooth value noise, n x ny cells to the tile, of whole texels
      const h = ny || n, L = new Float32Array(n * h); for (let k = 0; k < L.length; k++) L[k] = r();
      const tab = (c) => { const I = new Int32Array(S), J = new Int32Array(S), W = new Float32Array(S); for (let k = 0; k < S; k++) { const x = k / S * c, i = Math.floor(x), a = x - i; I[k] = i % c; J[k] = (i + 1) % c; W[k] = a * a * (3 - 2 * a); } return [I, J, W]; };
      const [XI, XJ, XW] = tab(n), [YI, YJ, YW] = tab(h);
      return (u, v) => { u &= m; v &= m; const s = XW[u], y = YI[v] * n, y1 = YJ[v] * n, i = XI[u], j = XJ[u], p = L[y + i], c = L[y1 + i], a = p + (L[y + j] - p) * s; return a + (c + (L[y1 + j] - c) * s - a) * YW[v]; }; };
    const put = (x, y, h, a, b, c, w) => { const k = (y & m) * S + (x & m); if (h > H[k]) { H[k] = h; A[k] = w; C[k * 3] = a; C[k * 3 + 1] = b; C[k * 3 + 2] = c; } };
    // a blade: L long from its foot, its height a curve h0, h1, h2; colour c at the foot, d at the tip; w: how early the plant shows where the ground is only partly overgrown
    const blade = (x, y, an, L, h0, h1, h2, wd, c, d, w) => { const n = Math.max(2, Math.ceil(L / px)), ca = Math.cos(an), sa = Math.sin(an);
      for (let i = 0; i <= n; i++) { const t = i / n, W = wd / px * (1 - t * 0.8) / 2, X = (x + ca * L * t) / px, Y = (y + sa * L * t) / px, h = h0 * (1 - t) * (1 - t) + 2 * h1 * t * (1 - t) + h2 * t * t;
        for (let j = -W; j <= W + 1e-6; j++) put(Math.round(X - sa * j), Math.round(Y + ca * j), h, c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t, c[2] + (d[2] - c[2]) * t, w * (0.8 + 0.2 * (1 - t))); } };
    const disc = (x, y, R, h, b, c, l, w) => { const n = Math.ceil(R / px), X = Math.round(x / px), Y = Math.round(y / px), q = 1 / (R * R / px / px + 0.5); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = (i * i + j * j) * q; if (d < 1) put(X + i, Y + j, h - d * b, c[0] * l, c[1] * l, c[2] * l, w); } };
    let sun = [-0.917, 0.399, 0.74], amb = 0.5, lift = 1, far = 1, soft = 0.05;   // (the sun along u, along v, off the surface; on the plan the sun of the track's day, look.sunOff)
    const f1 = noise(5), f2 = noise(11), f3 = noise(24), f4 = noise(56), f5 = noise(110), f6 = noise(230);
    if (kind === 2) {   // the fynbos from above
      const P = () => [r() * M, r() * M], jt = (c, q) => { const l = 1 + (r() - 0.5) * q, g = (r() - 0.5) * q * 0.4; return [c[0] * (l + g), c[1] * l, c[2] * (l - g)]; };
      for (let k = 0; k < N; k++) { const u = k & m, v = k / S | 0, t = 0.62 + f5(u, v) * 0.4 + f6(u, v) * 0.3 + f3(u, v) * 0.2; H[k] = f4(u, v) * 0.03 + f6(u, v) * 0.012; C[k * 3] = 0.44 * t; C[k * 3 + 1] = 0.38 * t; C[k * 3 + 2] = 0.27 * t; A[k] = 0.02 + 0.06 * f6(u, v); }
      for (let k = 0; k < 900; k++) { const [x, y] = P(), R = 0.012 + r() * r() * 0.06; disc(x, y, R, 0.03 + R * 0.8, R * 0.9, [0.55, 0.52, 0.46], 0.7 + r() * 0.5, 0.1); }   // stones
      for (let k = 0; k < 1500; k++) { const [x, y] = P(); blade(x, y, r() * 6.3, 0.06 + r() * 0.2, 0.03, 0.05, 0.03, 0.012, [0.34, 0.27, 0.19], [0.5, 0.42, 0.3], 0.1); }   // litter
      // the shrubs: cushions of twig tips, [half width, its spread, height, tip, colour, how many]
      const SH = [[0.55, 0.45, 0.62, 0.032, [0.2, 0.235, 0.115], 24], [0.5, 0.4, 0.5, 0.036, [0.29, 0.305, 0.15], 30], [0.4, 0.35, 0.42, 0.026, [0.26, 0.285, 0.14], 30], [0.34, 0.3, 0.36, 0.024, [0.37, 0.375, 0.27], 16], [0.3, 0.3, 0.3, 0.026, [0.23, 0.26, 0.125], 84], [0.2, 0.2, 0.2, 0.022, [0.35, 0.33, 0.185], 120], [0.26, 0.25, 0.24, 0.024, [0.42, 0.3, 0.165], 34], [0.16, 0.14, 0.14, 0.02, [0.45, 0.31, 0.165], 20]];
      for (const [R0, dR, h0, tp, col, cnt] of SH) for (let k = 0; k < cnt; k++) {
        const [x, y] = P(), R = R0 + (r() - 0.4) * dR, h = h0 * (0.75 + r() * 0.5), a0 = r() * 6.3, l = 3 + Math.floor(r() * 3), c = jt(col, 0.3), w = 0.25 + 0.75 * r(), n = Math.ceil(2.4 * R * R / (tp * tp)), gap = r() * 0.5;
        for (let q = 0; q < n; q++) { const an = r() * 6.2832, e = Math.sqrt(r()), RR = R * (1 + 0.16 * Math.sin(an * l + a0) + 0.08 * Math.sin(an * (l * 2 + 1) - a0)), X = x + Math.cos(an) * e * RR, Y = y + Math.sin(an) * e * RR, u = Math.round(X / px), v = Math.round(Y / px), g = f4(u, v);
          if (g < 0.2 + gap * e * 0.4) continue; const hh = h * (Math.sqrt(1 - e * e * 0.9) * (0.75 + 0.5 * g) + (r() - 0.5) * 0.12); disc(X, Y, tp * (0.7 + r() * 0.6), hh, 0.03, c, (0.62 + 0.38 * hh / h) * (0.78 + r() * 0.44), w * (1 - 0.45 * e * e)); } }
      // the proteas and conebushes: heads of broad leaves
      for (let k = 0; k < 15; k++) { const [x, y] = P(), R = 0.4 + r() * 0.4, c = jt(r() < 0.5 ? [0.35, 0.37, 0.18] : [0.29, 0.335, 0.185], 0.16), w = 0.4 + r() * 0.6; for (let q = 0; q < 16 + R * 34; q++) { const an = r() * 6.3, e = Math.sqrt(r()), X = x + Math.cos(an) * e * R, Y = y + Math.sin(an) * e * R, h = 0.62 * Math.sqrt(1 - e * e * 0.85) + r() * 0.1, a0 = r() * 6.3, l = 0.75 + r() * 0.4, c1 = [c[0] * l * 0.6, c[1] * l * 0.6, c[2] * l * 0.6], c2 = [c[0] * l * 1.12, c[1] * l * 1.12, c[2] * l]; for (let b = 0; b < 11; b++) blade(X, Y, a0 + b * 2.4, 0.055 + 0.055 * b / 11 + r() * 0.02, h + 0.05 - b * 0.004, h + 0.05 - b * 0.004, h - 0.01 - b * 0.004, 0.036, c1, c2, w * (1 - 0.4 * e * e)); } }
      // the restios (reeds in clumps, green at the foot and brown at the tip) and the grass
      for (let k = 0; k < 95; k++) { const [x, y] = P(), R = 0.22 + r() * 0.34, c = jt([0.22, 0.235, 0.115], 0.2), d = jt(r() < 0.65 ? [0.48, 0.385, 0.205] : [0.37, 0.375, 0.19], 0.2), w = 0.35 + 0.65 * r(), ln = r() * 6.3; for (let q = 0; q < 46 + R * 90; q++) { const an = r() * 6.2832, L = R * (0.45 + r() * 0.75) * (1 + 0.25 * Math.cos(an - ln)), f = (r() - 0.5) * 0.12; blade(x + f, y + (r() - 0.5) * 0.12, an, L, 0.1, 0.55 + r() * 0.15, 0.32 + r() * 0.3, 0.012, c, d, w); } }
      for (let k = 0; k < 420; k++) { const [x, y] = P(), R = 0.08 + r() * 0.17, d = jt([0.56, 0.465, 0.27], 0.3), w = 0.12 + 0.5 * r() * r(); for (let q = 0; q < 26; q++) blade(x + (r() - 0.5) * 0.05, y + (r() - 0.5) * 0.05, r() * 6.2832, R * (0.4 + r() * 0.8), 0.04, 0.16, 0.05 + r() * 0.1, 0.01, [d[0] * 0.6, d[1] * 0.66, d[2] * 0.6], d, w); }
      amb = 0.46; soft = 0.06; far = 0.5;
    }
    // faces broken along planes: nx x ny cells to the tile, each its own small plane
    const planes = (nx, ny, gr, os) => { const Q = new Float32Array(nx * ny * 5), F = new Float32Array(N); for (let k = 0; k < Q.length; k++) Q[k] = r();
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const X = u / S * nx, Y = v / S * ny, i0 = X | 0, j0 = Y | 0; let e = 9, e2 = 9, h = 0;
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = ((j0 + j + ny) % ny * nx + (i0 + i + nx) % nx) * 5, a = X - i0 - i - Q[c], b = Y - j0 - j - Q[c + 1], d = a * a + b * b; if (d < e) { e2 = e; e = d; h = (Q[c + 2] - 0.5) * os + ((Q[c + 3] - 0.5) * a + (Q[c + 4] - 0.5) * b) * gr; } else if (d < e2) e2 = d; }
        const z = sm(0.5, 0.72, f2(u, v)); F[v * S + u] = h * (z + (1 - z) * sm(0, 0.45, Math.sqrt(e2) - Math.sqrt(e))); } return F; };   // (their edges sharp only where the rock is broken, else run out)
    // rock and masonry in courses. rows: [height m, length of a block m, how far it stands out, how much its blocks differ, tone, reddish]
    const courses = (rows, q) => {
      const B = [], at = new Uint8Array(S * 4), P1 = planes(q.p1[0], q.p1[1], 1.8, q.os), P2 = planes(q.p2[0], q.p2[1], 1.8, 0.3); let y = 0;
      for (const w of rows) { const n = Math.max(2, Math.round(M / w[1])), J = [], tb = new Uint8Array(S), o = r() * M, l = []; let sum = 0, x = 0; for (let k = 0; k < n; k++) { l.push(q.even + r() * r() * 2); sum += l[k]; }
        for (let k = 0; k < n; k++) { const L = l[k] / sum * M; J.push([x, L, w[2] + (r() - 0.5) * w[3] - (r() < q.out ? 0.3 : 0), (r() - 0.5) * q.tilt, (r() - 0.65) * q.tilt, w[4] * (r() < q.fresh ? 1.12 : 1) * (1 + (r() - 0.5) * q.tone), w[5] * (0.6 + r() * 0.8), r() < 0.5 ? (r() - 0.5) * 0.9 : 0, r() < q.shut ? 0.12 + r() * 0.2 : 0.5 + r() * 0.5]); for (let i = Math.floor(x / px); i < (x + L) / px && i < S; i++) tb[i] = k; x += L; }
        for (let i = Math.floor(y / M * S * 4); i < Math.min(S * 4, (y + w[0]) / M * S * 4); i++) at[i] = B.length; B.push([y, w[0], o, J, tb, (r() - 0.5) * q.lean, r() < q.shut ? 0.12 + r() * 0.2 : 0.5 + r() * 0.5]); y += w[0]; }
      const st = noise(q.st || 60, 3), s2 = noise(9, 2), s3 = noise(13, 5), ter = (a) => { const b = a * 6, i = Math.floor(b); return (i + sm(0, 0.3, b - i)) / 6; };
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) {
        const k = v * S + u, a1 = f1(u, v), a2 = f2(u, v), a3 = f3(u, v), a4 = f4(u, v), a5 = f5(u, v), a6 = f6(u, v), jag = (ter(a4) - 0.5) * q.wob, yy = mod(v * px + (a1 - 0.5) * q.warp + (a3 - 0.5) * q.wob * 0.7 + jag * 0.6, M), bi = at[Math.min(S * 4 - 1, yy / M * S * 4 | 0)], b = B[bi], dy = yy - b[0];
        const x = mod(u * px + b[2] + b[5] * dy + (a2 - 0.5) * q.warp + (a5 - 0.5) * q.wob * 0.5 + (ter(a3) - 0.5) * q.wob * 1.6, M), ji = b[4][Math.min(S - 1, x / px | 0)], j = b[3][ji], dx = x - j[0], left = dx < j[1] - dx, du = left ? dx : j[1] - dx, low = dy < b[1] - dy, dv = low ? dy : b[1] - dy;
        const fj = (left ? j[8] : b[3][(ji + 1) % b[3].length][8]) * (0.3 + 0.7 * sm(0.3, 0.55, a2)), fp = (low ? b[6] : B[(bi + 1) % B.length][6]) * (0.12 + 0.88 * sm(q.pf || 0.36, q.pf ? q.pf + 0.26 : 0.66, s3(u, v))), ch = q.chip * (sm(0.45, 0.95, a4) + 0.6 * sm(0.55, 0.9, a5));
        const eu = Math.max(0, du - ch), ev = Math.max(0, dv - ch * 0.8), ru = 1 - Math.min(1, eu / q.R), rv = 1 - Math.min(1, ev / q.R), gu = q.gap * fj * (0.3 + 1.4 * a3), gv = q.gap * fp * (0.3 + 1.4 * a3) * 1.3, cu = eu < gu ? 1 - eu / gu * 0.6 : 0, cv = ev < gv ? 1 - ev / gv * 0.6 : 0, cr = Math.max(cu * fj, cv * fp);
        const lam = q.lam && j[7] && b[1] > 0.5 ? Math.sin((dy + dx * j[7]) * 44 + a3 * 7) * q.lam * a2 : 0;
        H[k] = j[2] + j[3] * (dx / j[1] - 0.5) + j[4] * (dy / b[1] - 0.5) + P1[k] * q.f1 + P2[k] * q.f2 + (a3 - 0.5) * q.ro * 1.2 + (a4 - 0.5) * q.ro + (a5 - 0.5) * q.ro * 0.5 + (a6 - 0.5) * q.ro * 0.25 + lam - q.rd * Math.max(ru * ru * ru * fj, rv * rv * rv * fp) - q.dep * cr;
        const run = sm(0.6, 0.86, st(u, v)) * sm(0.35, 0.7, s2(u, v)) * q.run, iron = sm(0.5, 0.85, a1 * 0.4 + a2 * 0.2 + st(u, v) * 0.4) * q.iron + j[6], t = j[5] * (0.78 + a5 * 0.2 + a6 * 0.16 + a1 * 0.12) * (1 - 0.45 * run) * (1 - q.mor * Math.min(1, cr * 1.6));
        C[k * 3] = t * (1 + 0.07 * iron); C[k * 3 + 1] = t * (1 - 0.07 * iron + run * 0.02); C[k * 3 + 2] = t * (1 - 0.24 * iron + run * 0.1); } };
    // a crack: a broken line across the courses
    const crack = (x, y, an, L, d, w) => { let a = an; for (let t = 0; t < L; t += px * 0.7) { if (r() < px * 2.2) a = an + (r() - 0.5) * 1.1; x += Math.cos(a) * px * 0.7; y += Math.sin(a) * px * 0.7; const n = w * (0.5 + r() * 0.6) / px; for (let j = -n / 2; j <= n / 2; j++) { const k = (Math.round(y / px) & m) * S + (Math.round(x / px + j) & m); H[k] = Math.min(H[k], G[k] - d); for (let c = 0; c < 3; c++) C[k * 3 + c] *= 0.93; } } };
    let G = null; const wall = () => { let a = 9, b = -9; for (const h of H) { if (h < a) a = h; if (h > b) b = h; } const q = a + (b - a) * 0.35; for (let k = 0; k < N; k++) A[k] = Math.max(0, Math.min(1, (H[k] - q) / (b - q))); };
    if (kind === 1) {   // the sandstone: thin beds of squared blocks, partings of red shale between (the rows from the foot up, K3_BED)
      const bt = K3_BED.map(() => r());   // (each bed its own tone and its own red, as they were laid down)
      courses(K3_BED.map(([h, t], i) => t === 0 ? [h, 3.4, 0.05, 0.16, 0.92 + 0.2 * bt[i], 0.25 * bt[i]] : t === 1 ? [h, 2.1, 0.02, 0.16, 0.86 + 0.22 * bt[i], 0.1 + 0.6 * bt[(i + 5) % 47]] : t === 2 ? [h, 1.3, -0.03, 0.14, 0.8 + 0.2 * bt[i], 0.2 + 0.8 * bt[(i + 9) % 47]] : [h, 0.7, -0.08, 0.1, 0.68, 1.1]), { p1: [30, 52], p2: [70, 110], os: 0.6, f1: 0.05, f2: 0.02, even: 0.08, out: 0.012, shut: 0.66, tone: 0.26, fresh: 0.05, tilt: 0.1, lean: 0.5, warp: 0.2, wob: 0.11, pf: 0.47, chip: 0.022, gap: 0.013, R: 0.06, rd: 0.05, dep: 0.05, ro: 0.026, lam: 0.005, run: 0.5, iron: 0.62, mor: 0.14 });
      G = H.slice(); for (let k = 0; k < 11; k++) crack(r() * M, r() * M, 1.57 + (r() - 0.5) * 0.34, 0.6 + r() * 2, 0.045, 0.03);   // (upright fractures through several beds)
      wall(); lift = 0.42; sun = [-0.36, 0.62, 0.7]; amb = 0.5; far = 0.3; soft = 0.04;
    }
    if (kind === 0) {   // the granite: tall steep blocks with rounded edges and few joints, coarse grain, fluted by the water that runs down it; some faces rusty
      courses([[8.3, 2.9, 0.06, 0.34, 1, 0.05], [5.7, 3.6, 0, 0.3, 1.02, 0.05]], { p1: [7, 5], p2: [18, 9], os: 0.25, f1: 0.2, f2: 0.03, even: 0.25, out: 0, shut: 0.7, tone: 0.18, fresh: 0.1, tilt: 0.34, lean: 0.24, warp: 0.7, wob: 0.12, chip: 0.05, gap: 0.014, R: 0.34, rd: 0.1, dep: 0.045, ro: 0.036, lam: 0, run: 0.45, iron: 0.12, mor: 0.1, st: 44 });
      const fl = noise(26, 2), f0 = noise(8, 2), ru = noise(6, 3), rs = noise(30, 4), li = noise(20, 14);
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const k = v * S + u, g = r(), a = fl(u, v), q = f2(u, v), w = sm(0.4, 0.85, ru(u, v) * 0.5 + rs(u, v) * 0.3 + q * 0.2), l = sm(0.6, 0.85, li(u, v)) * (1 - w), t = (g < 0.06 ? 1.22 : g > 0.95 ? 0.74 : 0.94 + g * 0.12) * (1 - 0.14 * l);
        H[k] += (a - 0.5) * 0.12 * sm(0.3, 0.7, q) + (f0(u, v) - 0.5) * 0.2; C[k * 3] *= t * (1 + 0.07 * w); C[k * 3 + 1] *= t * (1 - 0.06 * w); C[k * 3 + 2] *= t * (1 - 0.2 * w - 0.05 * l); }
      G = H.slice(); for (let k = 0; k < 4; k++) crack(r() * M, r() * M, 1.5 + (r() - 0.5) * 0.3, 1 + r() * 3, 0.04, 0.03);
      wall(); lift = 0.4; sun = [-0.36, 0.62, 0.7]; amb = 0.46; far = 0.4; soft = 0.08;
    }
    if (kind === 3) {   // the wall by the sea: dressed stones in rough courses
      const w = []; let y = 0; while (y < M - 0.36) { const h = 0.17 + r() * 0.16; w.push([h, 0.3 + r() * 0.24, 0, 0.05, 0.82 + r() * 0.3, r() * 0.5]); y += h; } w.push([M - y, 0.4, 0, 0.05, 1, 0.2]);
      courses(w, { p1: [14, 14], p2: [30, 30], os: 0.6, f1: 0.02, f2: 0.014, even: 0.4, out: 0, shut: 0, tone: 0.28, fresh: 0.1, tilt: 0.04, lean: 0.4, warp: 0.05, wob: 0.03, chip: 0.02, gap: 0.016, R: 0.045, rd: 0.035, dep: 0.03, ro: 0.024, lam: 0, run: 0.2, iron: 0.5, mor: 0.26 });
      wall(); sun = [-0.36, 0.62, 0.7]; amb = 0.42; far = 0.14; soft = 0.02;
    }
    if (kind === 4) {   // bare ground: sand and grit, small stones, a little litter
      for (let k = 0; k < N; k++) { const u = k & m, v = k / S | 0, t = 0.86 + (f2(u, v) - 0.5) * 0.2 + (f5(u, v) - 0.5) * 0.16 + (r() - 0.5) * 0.16; H[k] = f3(u, v) * 0.02 + f5(u, v) * 0.012 + r() * 0.004; C[k * 3] = t; C[k * 3 + 1] = t * 0.99; C[k * 3 + 2] = t * 0.95; A[k] = 0.1; }
      const stone = (R, l) => { const x = r() * M, y = r() * M, g = f4(Math.round(x / px), Math.round(y / px)); if (g < 0.3 + r() * 0.3) return; const t = r(), c = t < 0.5 ? [0.98, 0.96, 0.92] : t < 0.8 ? [0.92, 0.84, 0.72] : [0.74, 0.73, 0.72], an = r() * 6.3, e = 0.6 + r() * 0.4, n = Math.ceil(R / px), X = Math.round(x / px), Y = Math.round(y / px), ca = Math.cos(an), sa = Math.sin(an), q1 = r() * 3;
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = (i * ca + j * sa) * px / R, b = (j * ca - i * sa) * px / R / e, d = Math.pow(Math.pow(Math.abs(a), 2.6) + Math.pow(Math.abs(b), 2.6), 1 / 2.6) + 0.12 * Math.sin(a * 5 + q1); if (d < 1 || n < 2 && !i && !j) put(X + i, Y + j, 0.02 + R * 0.75 * (1 - d * d * d * 0.75) + a * R * 0.2, c[0] * l, c[1] * l, c[2] * l, 0.2 + Math.min(0.8, R * 9)); } };
      for (let k = 0; k < 5200; k++) stone(0.01 + r() * 0.014, 0.75 + r() * 0.5); for (let k = 0; k < 900; k++) stone(0.022 + r() * 0.03, 0.78 + r() * 0.4); for (let k = 0; k < 60; k++) stone(0.05 + r() * 0.06, 0.85 + r() * 0.3);
      for (let k = 0; k < 420; k++) blade(r() * M, r() * M, r() * 6.3, 0.05 + r() * 0.16, 0.03, 0.04, 0.03, 0.01, [0.5, 0.4, 0.28], [0.75, 0.64, 0.44], 0.1);
      amb = 0.5; soft = 0.02; far = 0.25;
    }
    if (kind === 5) {   // the stone pine: the crown's tufts of needles, one over the other, twigs and dark between them; A: its bark, upright plates with dark cracks round them
      for (let k = 0; k < N; k++) { const u = k & m, v = k / S | 0, t = 0.7 + f5(u, v) * 0.6; H[k] = f4(u, v) * 0.03; C[k * 3] = 0.2 * t; C[k * 3 + 1] = 0.2 * t; C[k * 3 + 2] = 0.13 * t; }
      // [how many, their height, the needles' length, the colour at their foot and at the tip]
      for (const [cnt, h, L, c, d] of [[300, 0.03, 0.15, [0.16, 0.19, 0.095], [0.24, 0.28, 0.135]], [230, 0.13, 0.16, [0.23, 0.27, 0.125], [0.37, 0.42, 0.195]], [170, 0.24, 0.17, [0.29, 0.335, 0.155], [0.5, 0.555, 0.265]]]) for (let k = 0; k < cnt; k++) {
        const x = r() * M, y = r() * M, n = 40 + Math.floor(r() * 24), l = 0.82 + r() * 0.36, g = (r() - 0.5) * 0.1, a0 = r() * 6.3, b = h + (r() - 0.5) * 0.05, s = 0.75 + r() * 0.5, q = [l + g, l, l - g];
        for (let i = 0; i < n; i++) { const e = r(), an = a0 + i * 2.4 + r() * 0.3, z = L * s * (0.45 + 0.55 * e); blade(x + Math.cos(an) * 0.012, y + Math.sin(an) * 0.012, an, z, b + 0.03, b + 0.06 + 0.05 * (1 - e), b + 0.01 - 0.03 * e, 0.008, c.map((v, j) => v * q[j]), d.map((v, j) => v * q[j]), 0); }
        disc(x, y, 0.011, b + 0.06, 0.01, [0.3, 0.315, 0.155], l, 0); }   // (the bud in the middle)
      // the bark: plates some 9 cm wide and 24 high, each of its own tone, flaking; dark where two meet
      const nx = 30, ny = 9, X = [], Y = [], T = []; for (let k = 0; k < nx * ny; k++) { X.push((k % nx + 0.15 + r() * 0.7) / nx); Y.push(((k / nx | 0) + 0.1 + r() * 0.8) / ny); T.push(0.44 + r() * 0.3); }
      for (let k = 0; k < N; k++) { const u = (k & m) / S + (f4(k & m, k / S | 0) - 0.5) * 0.02, v = (k / S | 0) / S + (f3(k & m, k / S | 0) - 0.5) * 0.03, i0 = Math.floor(u * nx), j0 = Math.floor(v * ny); let d1 = 9, d2 = 9, c = 0;
        for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const q = mod(j, ny) * nx + mod(i, nx), a = (X[q] + Math.floor(i / nx) - u) * nx, b = (Y[q] + Math.floor(j / ny) - v) * ny, d = Math.sqrt(a * a + b * b); if (d < d1) { d2 = d1; d1 = d; c = T[q]; } else if (d < d2) d2 = d; }
        A[k] = (0.1 + (c - 0.1) * sm(0.03, 0.2, d2 - d1)) * (0.84 + 0.32 * f6(k & m, (k / S | 0) >> 2)); }
      sun = [-0.6, 0.45, 0.8]; amb = 0.42; soft = 0.03; far = 0.3; lift = 0.8;
    }
    return { H, C, A, S, M, px, m, N, sun, amb, lift, far, soft, r };
  };
  // the light on the painted surface: the sun on its slopes, its shadows (up to `far` m long), the shade in the hollows; -> RGB around 0.5, each channel's mean 1 (x 0.5), A
  const k3Bake = (P) => {
    const { H, C, A, S, px, m, N, sun, amb, lift, far, soft } = P, D = new Uint8Array(N * 4), F = new Float32Array(N * 3), l = Math.hypot(sun[0], sun[1]), tan = sun[2] / l, Q = [], mean = [0, 0, 0];
    for (let q = 1.5; q * px < far; q *= 1.5) Q.push([Math.round(sun[0] / l * q), Math.round(sun[1] / l * q), q * px * tan]);
    const O = [0.024, 0.07, 0.17].map(q => Math.max(1, Math.round(q / px)));
    for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) {
      const k = v * S + u, h = H[k], a = (H[v * S + ((u + 1) & m)] - H[v * S + ((u - 1) & m)]) / (2 * px), b = (H[((v + 1) & m) * S + u] - H[((v - 1) & m) * S + u]) / (2 * px);
      const nl = Math.max(0, sun[2] - a * sun[0] - b * sun[1]) / Math.sqrt(1 + (a * a + b * b)) / sun[2]; let s = 1, o = 0;
      for (const q of Q) { const e = 1 - (H[((v + q[1]) & m) * S + ((u + q[0]) & m)] - h - q[2]) / (soft + q[2] * 0.25); if (e < s) s = e; }
      for (const q of O) { const e = (H[v * S + ((u + q) & m)] + H[v * S + ((u - q) & m)] + H[((v + q) & m) * S + u] + H[((v - q) & m) * S + u]) / 4 - h; if (e > 0) o += e / (q * px + 0.02); }
      const L = amb * Math.max(0.35, 1 - 0.55 * o) + (1 - amb) * Math.min(1.9, nl) * Math.max(0, Math.min(1, s));
      for (let c = 0; c < 3; c++) { const x = C[k * 3 + c] * L; F[k * 3 + c] = x; mean[c] += x; } }
    for (let k = 0; k < N; k++) { const g = F[k * 3 + 1] * N / mean[1], f = g < 0.64 ? (0.64 - (0.64 - g) * lift) / Math.max(g, 0.02) : 1;   // (lift: the light thrown back into a crack by its own walls)
      for (let c = 0; c < 3; c++) D[k * 4 + c] = Math.max(0, Math.min(255, 127.5 * f * F[k * 3 + c] * N / mean[c])); D[k * 4 + 3] = A[k] * 255; }
    return { D, mean: mean.map(x => x / N) };
  };
  let k3TT = null;
  // the five as textures; big: twice as fine (the high quality only). One set at a time; render.js frees them with the world (out.ownTex), a second visit sends the same ones again
  const k3Maps = (big) => {
    if (k3TT && k3TT.big === big) return k3TT.t;
    const t = [0, 1, 2, 3, 4, 5].map((kind) => {
      const S = kind === 3 ? 256 : kind === 4 ? 512 : big ? (kind === 5 ? 512 : 1024) : kind === 5 ? 256 : 512, t = new THREE.DataTexture(k3Bake(k3Tex(kind, S)).D, S, S, THREE.RGBAFormat);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = !big ? 2 : kind === 2 || kind === 4 ? 8 : 4; t.name = 'k3Tex' + kind; t.needsUpdate = true; return t; });
    k3TT = { big, t }; return t;
  };
  /* ---- Chapman's Peak in the rain. The road darkens (Render: wetMats), its own ground did not (World.ext.chapman gives Render no dyn.wet): the
     cut face, the verge and the slopes stayed as pale as dry beside the dark asphalt. Wet rough ground and rock are darker than dry (the water in
     the pores and in the film keeps the light in: Lekner & Dorf 1988, Applied Optics 27(7); Twomey, Bohren & Mergenthaler 1986, Applied Optics
     25(3)), the porous sandstone more than the granite, the bush of the slopes least; water runs down the face in darker streaks. Render's water
     (0..1, the drying too) comes through a dyn.wet of this world's own, whose ground.color.setScalar(1 - 0.2 w) is read back as w, into one
     uniform on the terrain's and the verge's shaders: their colours, which the season repaints (seasonWorld), stay as they are. ---- */
  const K3_WET = { slope: 0.15, verge: 0.2, granite: 0.28, sand: 0.38, streak: 0.16 };   // (darker by this much, fully wet)
  const k3f = (v) => v.toFixed(3);
  // what the pixels of the ground need, worked out at its corners: vK3a (steep, height, how much of it is overgrown, granite 0 .. 1 sandstone), vK3t (the plants' colour, the distance), vK3n (the way it faces, a slow change over 20-60 m)
  const k3Vert = (sh, steep, gr = -1e4) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (steep ? 'attribute float steep;\n' : '') + 'varying vec4 vK3a, vK3t, vK3n;')
    .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvK3n.xyz = ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz;')
    .replace('#include <project_vertex>', ['#include <project_vertex>',
      '{ vec3 w = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; float l = dot( color, vec3( 0.3, 0.55, 0.15 ) ), c = 0.14 + 0.85 * ( 1.0 - smoothstep( 0.3, 0.5, l ) ) + 0.6 * smoothstep( 0.0, 0.06, color.g - color.r );' + (steep ? ' c += max( - steep, 0.0 );' : ' c *= smoothstep( 0.13, 0.19, ( color.r - color.b ) / max( color.r, 0.02 ) );'),   // (beside the road plain grey is concrete: nothing grows on it)
      '  float d = length( mvPosition.xyz );' + (steep ? ' { float g = 1.0 - smoothstep( 0.15, 0.62, abs( dot( transformedNormal, mvPosition.xyz ) ) / d ); c += 0.4 * g * smoothstep( 0.12, 0.35, c ); d *= 1.0 + 1.2 * g; }' : ''),   // (a slope seen along itself: the bushes hide the sand between them, and a flat picture of them would be drawn out into streaks)
      '  vK3n.w = 0.5 + 0.28 * sin( w.x * 0.13 + 2.1 * sin( w.z * 0.071 ) ) + 0.22 * sin( w.z * 0.21 + 1.7 * sin( w.x * 0.093 ) );',
      '  vK3a = vec4( ' + (steep ? 'steep' : '0.0') + ', w.y, clamp( c + ( vK3n.w - 0.5 ) * 0.35 * smoothstep( 0.02, 0.25, c ), 0.0, 1.1 ), ' + (steep ? 'steep > 2.5 ? 1.0 : steep > 1.5 ? 0.0 : ' : '') + 'smoothstep( 0.07, 0.12, ( color.r - color.g ) / max( color.r, 0.02 ) ) * smoothstep( ' + gr.toFixed(1) + ', ' + (gr + 10).toFixed(1) + ', w.y ) );',   // (the skin says itself which rock it is, 2 granite and 3 sandstone: granite too has rusty faces. Elsewhere the red in the colour, and only above the height gr: granite with some of the slope's yellow soil in its colour had the sandstone's thin pale layers, a row of planks along the foot of every granite wall)
      '  vK3t = vec4( mix( color, vec3( 0.25, 0.25, 0.14 ), 0.75 * ( 1.0 - min( c, 1.0 ) ) ) * ( 0.84 + 0.32 * vK3n.w ), d ); }'].join('\n')); };
  const K3_COMMON = [
    'uniform float k3Wet; uniform sampler2D k3Gr; uniform sampler2D k3Sa; uniform sampler2D k3Fy; uniform sampler2D k3Mz; uniform sampler2D k3Gv; varying vec4 vK3a, vK3t, vK3n; float k3Al = 0.5, k3St = 0.0, k3V = 1.0, k3Sd = 0.0; vec2 k3Ua, k3Ub, k3Ug, k3R0, k3R1, k3B0, k3B1;',
    // where the pictures are read (q metres on the ground, p metres on the rock): called before any condition, for every pixel. A coordinate made inside one has no
    // value in the pixels beside it that skip the condition, so the picture's level there was anybody's guess: a stray light or dark dot, another one every frame
    'void k3SoilAt( vec2 q ) { k3Ua = q / 12.0; k3Ub = vec2( - q.y, q.x ) / 31.0 + 0.37; k3Ug = q / 6.0; }',
    'void k3RockAt( vec2 p ) { k3R1 = p / 16.0; k3R0 = p / 14.0; k3B1 = vec2( p.x + p.y * 0.2, p.y ) / 83.0 + 0.23; k3B0 = vec2( p.x + p.y * 0.2, p.y ) / 67.0 + 0.31; }',
    // the ground: c how much of it is overgrown (the plants that show first are the tallest), d the distance; bare: the colour of the sand, plant: of the plants
    'vec3 k3Soil( float c, float d, vec3 bare, vec3 plant ) {',
    '  c *= mix( 0.3 + 1.95 * texture2D( k3Fy, k3Ua * 0.13 + 0.61 ).a, 1.0, smoothstep( 0.45, 0.9, c ) );',   // (where the ground is half bare the plants stand in groups, with open sand between: single ones all over it, one as far from the next as the other, were spots)
    '  float fr = smoothstep( 26.0, 100.0, d ), k3Fa = 0.1 + 0.2 * fr + 0.7 * smoothstep( 180.0, 700.0, d ), k3Nr = 1.0 - 0.4 * fr - 0.6 * smoothstep( 160.0, 420.0, d ), t = 1.04 - c * 1.1; vec4 a = vec4( 0.5 );',
    '  if ( fr < 0.99 ) a = texture2D( k3Fy, k3Ua ); if ( fr > 0.01 ) a = mix( a, texture2D( k3Fy, k3Ub ), fr );',
    '  float p = clamp( ( a.a - t ) / k3Fa + 0.5, 0.0, 1.0 ); k3Al = a.a;',
    '  if ( p < 0.99 ) bare *= mix( texture2D( k3Gv, k3Ug ).rgb * 2.0, vec3( 1.0 ), fr * 0.6 ) * ( 1.0 - 0.62 * smoothstep( t - 0.34, t, a.a ) * k3Nr );',   // (the shade round their feet)
    '  a.rgb *= mix( vec3( 0.29, 0.3, 0.21 ), vec3( 1.0 ), max( smoothstep( 0.1, 0.28, a.a ), smoothstep( -0.13, -0.08, t ) ) );',   // (a crown is overgrown whole, c 1.1: between its leaves it is dark, there is no sand on it)
    '  a.rgb = mix( a.rgb, 2.0 * a.rgb * a.rgb, 0.45 * k3Nr ) * mix( 1.0, 0.56 + 0.62 * smoothstep( -0.04, 0.36, a.a - max( t, 0.0 ) ), k3Nr );',   // (near by every bush is dark at its foot and light on its crown: the height tells where its middle is. The mean stays what it was)
    '  vec3 pl = plant * a.rgb * 2.0; pl /= 1.0 + 1.2 * max( dot( pl, vec3( 0.3, 0.55, 0.15 ) ) - 0.38, 0.0 ); pl.r = max( pl.r, 0.76 * pl.g ); pl = mix( vec3( dot( pl, vec3( 0.3, 0.55, 0.15 ) ) ), pl, 0.8 );',   // (the palest plants are silvery, not white; none is a lawn's green; and a fifth greyer: in the sun the picture's green and the ground's together were more yellow than any fynbos)
    '  return mix( bare, pl, p );',
    '}',
    'vec3 k3Lift( vec3 c, vec3 bare, float rock ) { const vec3 W = vec3( 0.299, 0.587, 0.114 ); k3V = mix( clamp( dot( c, W ) / max( dot( mix( bare, vK3t.rgb, clamp( vK3a.z, 0.0, 1.0 ) ), W ), 0.01 ), 0.2, 3.0 ), 1.0, rock ); c /= k3V; k3V = mix( k3V, sqrt( k3V ), 0.5 ) * mix( 1.06, 1.0, rock ); return c; }',
    // the rock: warm 0 the granite .. 1 the sandstone; one: a face with its own joints (no second, larger picture over it)
    'vec3 k3Rock( float warm, bool one ) {',
    '  vec4 a, b = vec4( 0.5 );',
    '  if ( warm > 0.5 ) a = texture2D( k3Sa, k3R1 ); else a = texture2D( k3Gr, k3R0 );',
    '  if ( ! one ) { if ( warm > 0.5 ) b = texture2D( k3Sa, k3B1, 3.0 ); else b = texture2D( k3Gr, k3B0 ); }',
    '  k3Al = a.a; return a.rgb * 2.0 * mix( vec3( 1.0 ), b.rgb * 2.0, 0.5 );',
    '}'].join('\n');
  // in the rain: water running down the face below its joints and ledges, darker: in about half the 2.4 m columns a streak 0.2-1 m wide,
  // wavering, broken every 6-8 m; gone with distance (a fine line there only flickers)
  const K3_STREAK = [
    'float k3H( float p ) { p = fract( p * 0.1031 ); p *= p + 33.33; p *= p + p; return fract( p ); }',   // (hashes without sin)
    'vec2 k3H2( vec2 p ) { vec3 q = fract( p.xyx * vec3( 0.1031, 0.103, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }',
    'float k3Streak( vec2 p, float dist ) {',
    '  float x = p.x * 0.42 + 0.12 * sin( p.y * 0.45 + p.x * 0.3 ), X = floor( x ), f = x - X; vec2 h = k3H2( vec2( X, 71.0 ) );',
    '  float w = mix( 0.08, 0.2, h.y ), a = 1.0 - smoothstep( w * 0.4, w, abs( f - 0.5 ) ), s = p.y * mix( 0.1, 0.16, h.x ) + h.y * 5.0, S = floor( s ), fs = s - S;',
    '  return step( 0.5, h.x ) * a * step( 0.4, k3H( X * 3.1 + S * 17.0 ) ) * smoothstep( 0.0, 0.2, fs ) * ( 1.0 - smoothstep( 0.8, 1.0, fs ) ) * ( 1.0 - smoothstep( 60.0, 200.0, dist ) );',
    '}'].join('\n');
  const k3Uni = (sh, K3W) => { const t = K3W.maps; sh.uniforms.k3Wet = K3W; ['k3Gr', 'k3Sa', 'k3Fy', 'k3Mz', 'k3Gv'].forEach((n, k) => { sh.uniforms[n] = { value: t[k] }; }); };
  // the terrain (its material World.api.pkGroundMat, here with a shader of this track's own) and the rock skin on it (js/world-chapman.js: steep 2 granite, 3 sandstone, uv = metres of rock / 10)
  const K3_GROUND = [
    'float k3D = vK3t.w, k3S = 0.0; vec2 k3Q = vUv * 10.0, k3F = vec2( abs( vK3n.x ) > abs( vK3n.z ) ? - k3Q.y : k3Q.x, vK3a.x < -0.01 ? vK3a.y * 2.3 : vK3a.y ), k3P = vK3a.x > 1.5 ? k3Q : k3F; k3St = clamp( vK3a.x, 0.0, 1.0 ); vec3 k3C;',
    'k3Sd = vK3a.x > 1.5 || vK3n.y < ( vK3a.x < -0.01 ? 0.72 : 0.62 ) ? 1.0 : 0.0; k3SoilAt( k3Sd > 0.5 && vK3a.x < 1.5 ? k3F : k3Q ); k3RockAt( vK3a.x > 1.5 ? k3Q : k3F + vec2( 0.0, 0.5 * sin( k3F.x * 0.045 ) ) );',
    'if ( vK3a.x > 1.5 ) { k3C = vColor * k3Rock( vK3a.w, true );',
    '  if ( vK3a.x < 1.98 ) { float t = clamp( ( vK3a.x - 1.6 ) * 2.5, 0.0, 1.0 ), rk = k3Al; vec3 so = k3Soil( 0.72, k3D, vec3( 0.36, 0.3, 0.2 ), vec3( 0.25, 0.25, 0.14 ) * ( 0.84 + 0.32 * vK3n.w ) ); k3St = smoothstep( 0.42, 0.6, t + ( rk - k3Al ) * 3.2 * t * ( 1.0 - t ) ); k3C = mix( so, k3C, k3St ); } }',   // (steep 1.6 .. 2: the border of the skin, where it goes into the ground: overgrown from there, with a ragged edge)
    'else { vec3 so = vec3( 0.0 ), ro = so; float af = 0.5;',   // (one face, one projection: two blended draw a lattice; along +x or +z the painted sun falls from the side the real one does)
    '  if ( k3St < 0.97 ) { so = k3Soil( vK3a.z, k3D, vColor, vK3t.rgb ); af = k3Al; }',   // (steeper than 52 degrees: the plants too are laid on from the side, or they are drawn out down the slope)
    '  if ( k3St > 0.03 ) { ro = mix( mix( vec3( 0.4, 0.383, 0.352 ), vec3( 0.34, 0.25, 0.19 ), vK3a.w ), vColor, smoothstep( 0.55, 0.95, k3St ) ) * k3Rock( vK3a.w, false ); af = ( k3Al - af ) * 0.45; k3V = smoothstep( 60.0, 200.0, k3D ); k3St = smoothstep( 0.5 - 0.2 * k3V, 0.68 + 0.14 * k3V, k3St + af ); }',   // (where the rock ends and the ground begins: a ragged edge, not a long blend of the two; and there the rock has its own colour, not half the dark bush's: the corners' colour is a mixture)
    '  k3C = mix( so, ro, k3St ); }',
    '{ float f = smoothstep( 70.0, 260.0, k3D ) * ( 1.0 - k3St ); k3C = mix( k3C, dot( k3C, vec3( 0.3, 0.55, 0.15 ) ) * mix( vec3( 1.02, 1.0, 0.78 ), vec3( 1.18, 1.02, 0.82 ), vK3n.w ), 0.62 * f ); }',   // (the slopes across the bay: fynbos is olive and grey, in patches; one smooth bright green read as a lawn)
    'if ( k3Wet > 0.0 ) { if ( k3St > 0.03 ) k3S = k3Streak( k3P, k3D ); k3C *= 1.0 - k3Wet * mix( ' + k3f(K3_WET.slope) + ', mix( ' + k3f(K3_WET.granite) + ', ' + k3f(K3_WET.sand) + ', vK3a.w ) + ' + k3f(K3_WET.streak) + ' * k3S, k3St ); }',
    'diffuseColor.rgb *= k3Lift( k3C, vColor, k3St );'].join('\n');
  const rockFace = (out, K3W) => {
    let n = 0; const seen = new Set();
    for (const m of (out.ground ? out.ground.children : [])) {
      const mat = m.material; if (!mat || seen.has(mat) || !mat.onBeforeCompile || !mat.customProgramCacheKey || mat.customProgramCacheKey() !== 'pkGround2') continue;
      seen.add(mat);
      mat.onBeforeCompile = function (sh) {
        k3Uni(sh, K3W); k3Vert(sh, true, K3W.gr);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + K3_COMMON + '\n' + K3_STREAK).replace('#include <map_fragment>', '').replace('#include <color_fragment>', K3_GROUND)
          .replace('#include <lightmap_fragment>', 'diffuseColor.rgb *= k3V;\n#include <lightmap_fragment>\nreflectedLight.indirectDiffuse *= 1.0 + 0.8 * k3St;');   // (a cut face out of the sun is lit by the sky, the sea and the road before it: with the ground's ambient light alone the face at 1.1-1.5 km stood nearly black beside the sunlit verge)
      };
      mat.customProgramCacheKey = () => 'pkGround2k3'; mat.needsUpdate = true; n++;
    }
    return n;
  };
  /* the verge beside the road and the land beyond the corridor (World.ext.chapman's other ground material, whose map is the grit World.api.vrGritTex): the same sand
     and bush as on the slopes, so that no line shows between them. Its steep faces: the retaining walls below the road masonry (js/world-chapman.js moves their uv 1200
     along, out of the map), every other the rock of the place, as on the terrain behind it: the short steep faces at the foot of the cuts were walled up too, and stood
     before the granite as pale planks. And the low walls (userData.k3Wall): masonry along their own uv (metres / 10). */
  const K3_VERGE = [
    'float k3Z = step( 600.0, vUv.x ), k3M = abs( normalize( vK3n.xyz ).y ), af = 0.5; k3M = 1.0 - mix( smoothstep( 0.55, 0.85, k3M ), smoothstep( 0.35, 0.55, k3M ), k3Z ); vec2 q = vUv * 10.0; vec3 k3C = vec3( 0.0 );',
    'vec2 qs = vec2( abs( vK3n.x ) > abs( vK3n.z ) ? - q.y : q.x, vK3a.y ), qz = qs / 4.0; k3SoilAt( abs( vK3n.y ) < 0.62 ? qs : q ); k3RockAt( qs + vec2( 0.0, 0.5 * sin( qs.x * 0.045 ) ) );',
    'if ( k3M < 0.97 ) { k3C = k3Soil( vK3a.z, vK3t.w, vColor, vK3t.rgb ); af = k3Al; }',
    'if ( k3M > 0.03 ) { if ( k3Z > 0.5 ) k3C = mix( k3C, vColor * texture2D( k3Mz, qz ).rgb * 2.0, k3M ); else { vec3 ro = vColor * k3Rock( vK3a.w, false ); k3C = mix( k3C, ro, smoothstep( 0.5, 0.68, k3M + ( k3Al - af ) * 0.45 ) ); } }',
    'diffuseColor.rgb *= k3Lift( k3C * ( 1.0 - ' + k3f(K3_WET.verge) + ' * k3Wet ), vColor, smoothstep( 0.03, 0.97, k3M ) );'].join('\n');
  const wetVerge = (out, K3W) => {
    const grit = World.api && World.api.vrGritTex ? World.api.vrGritTex() : null, seen = new Set(); if (!grit || !out.root) return 0;
    out.root.traverse((o) => {
      const mat = o.material; if (!mat || Array.isArray(mat) || seen.has(mat) || mat.map !== grit || !mat.isMeshLambertMaterial || Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile')) return;
      seen.add(mat); const wl = !!mat.userData.k3Wall;
      mat.onBeforeCompile = function (sh) {
        k3Uni(sh, K3W);
        if (wl) { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float k3Wet; uniform sampler2D k3Mz;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor * texture2D( k3Mz, vUv * 2.5 ).rgb * 2.0 * ( 1.0 - ' + k3f(K3_WET.verge) + ' * k3Wet );'); return; }
        k3Vert(sh, false, K3W.gr);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + K3_COMMON).replace('#include <map_fragment>', '').replace('#include <color_fragment>', K3_VERGE).replace('#include <lightmap_fragment>', 'diffuseColor.rgb *= k3V;\n#include <lightmap_fragment>');
      };
      mat.customProgramCacheKey = () => wl ? 'k3Wall' : 'k3WetVerge'; mat.needsUpdate = true;
    });
    K3W.zid = [...seen].filter(m => m.userData.k3Wall).length;   // (the low walls: their own count, keyed 'k3Wall')
    return seen.size - K3W.zid;
  };
  /* the bushes and the pines' crowns (js/world-chapman.js: pMat, 'chPlant'): smooth lumps of a few faces. The painted fynbos laid over them where the colour is a
     plant's (not the boulders, the stones, the trunks and the flowers), and the lump's outline eaten away between its clumps. No vertices, two reads:
     farther off the leaves run together into one plain green, there the painting stands for the boughs, at nearly three times its size.
     js/render-svetloba.js lifts whatever is darker than its FLOOR to it, point by point: a dark bush's leaves and gaps all lay under it and came out as
     one smooth green ball (1. 1. 2027). So the bush is lifted as a whole, by its colour times LF, and the painting over LF goes on after that
     (NIZKA has no floor of its own: the same lift stands here, before the painting). LF: the painting's mean, set by eye so that a bush is as bright as it was.
     The pines ('chPine') take the sixth painting instead: needles in tufts over the crown, and its A as the bark's plates on the trunk and the boughs. */
  const leaves = (out, K3W) => {
    const seen = new Set();
    out.root.traverse((o) => {
      const mat = o.material; if (!mat || Array.isArray(mat) || seen.has(mat) || mat.name !== 'chPlant' && mat.name !== 'chPine') return;
      seen.add(mat); const prev = mat.onBeforeCompile, pine = mat.name === 'chPine';
      mat.onBeforeCompile = function (sh, r) {
        prev.call(this, sh, r); if (sh.vertexShader.indexOf('vOuW') < 0) return; sh.uniforms.k3Fy = { value: K3W.maps[pine ? 5 : 2] };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vK3n;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvK3n.xyz = ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz;')
          .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_COLOR\n' + (pine ? 'vK3n.w = smoothstep( 0.94, 1.0, vColor.g / max( vColor.r, 0.01 ) );' : 'vK3n.w = smoothstep( 1.1, 1.24, vColor.g / max( vColor.b, 0.01 ) ) * smoothstep( 0.86, 0.96, vColor.g / max( vColor.r, 0.01 ) );') + '\n#else\nvK3n.w = 0.0;\n#endif');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vK3n; uniform sampler2D k3Fy;')
          .replace('#include <color_fragment>', ['#include <color_fragment>\nvec3 k3Lf = vec3( 1.0 );', '{ vec3 m = abs( vK3n.xyz ); vec2 q = m.y > max( m.x, m.z ) * 0.8 ? vOuW.xz : m.x > m.z ? vOuW.zy : vOuW.xy; vec3 v = ( vec4( - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz - vOuW; ' + (pine ? 'vec4 b = texture2D( k3Fy, q / 3.0 ); vec3 g = texture2D( k3Fy, q / 9.7 + 0.37 ).rgb * 2.0, a = b.rgb * 2.0 * mix( vec3( 1.0 ), g, 0.85 ); float e = dot( g, vec3( 0.3, 0.5, 0.2 ) ); k3Lf = vec3( mix( 1.0, 0.2 + 1.75 * b.a, 1.0 - vK3n.w ) );' : 'vec3 a = mix( texture2D( k3Fy, q / 5.2 ).rgb, texture2D( k3Fy, q / 14.3 ).rgb, 0.8 * smoothstep( 14.0, 42.0, length( v ) ) ) * 2.0;') + ' if ( vK3n.w > 0.01 ) {',   // (read before the condition: inside it the card's choice of the picture's size is undefined at its edge, the same frame could come out two ways)
            '  float h = dot( a, vec3( 0.3, 0.5, 0.2 ) ), u = 1.0 / ( 1.0 + 0.7 * max( h - 0.8, 0.0 ) ); a *= u; h *= u;',   // (the painting's brightest leaves held back: times the sun and the bush's own green they came out lime yellow)
            '  if ( dot( normalize( vK3n.xyz ), normalize( v ) ) < ' + (pine ? '0.8 * vK3n.w * ( 1.0 - smoothstep( 0.3, 1.0, e * ( 0.55 + 0.45 * h ) ) )' : '0.6 * vK3n.w * ( 1.0 - smoothstep( 0.35, 0.95, h ) )') + ' ) discard;',
            '  k3Lf = mix( vec3( 1.0 ), mix( vec3( h ), a, 0.6 ) * ( ' + (pine ? '0.3 + 0.95 * h' : '0.45 + 0.62 * h') + ' ) * ( 0.72 + 0.5 * clamp( vK3n.y, 0.0, 1.0 ) ) / LF, vK3n.w ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) ) ), 0.18 * vK3n.w ) * mix( 1.0, LF, vK3n.w ); } }'].join('\n').replace( /LF/g, '0.62' ) )
          .replace('#include <lightmap_fragment>', '#ifdef SV_LOW\n{ float l = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) + 0.002, q = l * l; diffuseColor.rgb = ( diffuseColor.rgb + 0.002 ) * ( sqrt( sqrt( q * q + uSvF ) ) / l ); }\n#endif\ndiffuseColor.rgb *= k3Lf;\n#include <lightmap_fragment>');   // (the lowest quality has no floor under dark colours, js/render-svetloba.js SV_LOW: without the same lift here its thickets stood by the road as black balls)
      };
      mat.customProgramCacheKey = () => mat.name === 'chPine' ? 'ouCutK3p' : 'ouCutK3'; mat.needsUpdate = true;
    });
    return seen.size;
  };
  /* the boulders, the stones and the crags on the slopes (js/world-chapman.js: stoneMat, 'chStone'): the granite of the walls laid over them from the side each point looks to, its blocks at under half
     their size and its grain once more, finer; darker where a face hangs over, and in the rain all over. Bare, they lay on the slope as smooth pale eggs. No vertices, two reads. */
  const stones = (out, K3W) => {
    const seen = new Set();
    out.root.traverse((o) => {
      const mat = o.material; if (!mat || Array.isArray(mat) || seen.has(mat) || mat.name !== 'chStone') return;
      seen.add(mat); const prev = mat.onBeforeCompile;
      mat.onBeforeCompile = function (sh, r) {
        prev.call(this, sh, r); if (sh.vertexShader.indexOf('vOuW') < 0) return; sh.uniforms.k3Gr = { value: K3W.maps[0] }; sh.uniforms.k3Wet = K3W;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK3n;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvK3n = ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK3n; uniform sampler2D k3Gr; uniform float k3Wet;')
          .replace('#include <color_fragment>', ['#include <color_fragment>\nvec3 k3Lf;', '{ vec3 n = normalize( vK3n ), m = abs( n ); vec2 q = m.y > max( m.x, m.z ) ? vOuW.xz : m.x > m.z ? vOuW.zy : vOuW.xy;',
            '  vec3 a = texture2D( k3Gr, q / 4.3 ).rgb * 2.0, b = texture2D( k3Gr, q.yx / 1.57 + 0.37 ).rgb * 2.0;',
            '  k3Lf = mix( vec3( 1.0 ), a, 0.9 ) * mix( vec3( 1.0 ), b, 0.55 ) * ( 0.84 + 0.22 * smoothstep( -0.3, 0.7, n.y ) ) * ( 1.0 - 0.3 * k3Wet );',
            '  float l = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ); k3Lf *= mix( 1.0, 0.36 / max( l, 0.36 ), 0.8 ); }'].join('\n'))   // (no stone is chalk-white in the sun)
          .replace('#include <lightmap_fragment>', 'diffuseColor.rgb *= k3Lf;\n#include <lightmap_fragment>');
      };
      mat.customProgramCacheKey = () => 'ouCutK3s'; mat.needsUpdate = true;
    });
    return seen.size;
  };
  // Render's water into the uniform (render.js applyRoad: W.ground.color.setScalar(1 - 0.2 * w), the rest of it on stand-ins)
  const wetHook = (out, K3W) => {
    if (!out.dyn || out.dyn.wet) return false;   // (a world with its own: leave it)
    const nop = { setScalar() {}, setHex() {} };
    out.dyn.wet = { puddles: {}, road: { color: nop, specular: nop }, ground: { color: { setScalar: (v) => { K3W.value = Math.min(1, Math.max(0, (1 - v) / 0.2)); if (out.dyn.seaWet) out.dyn.seaWet(K3W.value); } } }, base: { sh: 0, sp: 0 } };
    return true;
  };
  wrap('montreal', (out) => { (out.stats = out.stats || {}).kamera3 = {}; });
  wrap('rbring', (out) => { (out.stats = out.stats || {}).kamera3 = {}; });
  wrap('chapman', (out, T, opts) => {
    const VR = World.api && World.api.VR, K3W = { value: 0, maps: k3Maps(opts.tier > 1), gr: VR && VR.D ? 85 - VR.D.base : -1e4 };   // (gr: the height in the game's world, 85 m above the sea, below which there is granite only: js/world-chapman.js, chCol)
    (out.ownTex = out.ownTex || []).push(...K3W.maps);
    (out.stats = out.stats || {}).kamera3 = { skala: rockFace(out, K3W), rob: wetVerge(out, K3W), mokro: wetHook(out, K3W), listje: leaves(out, K3W), kamni: stones(out, K3W), zid: K3W.zid || 0 };
  });
})();
