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
        if (on) try { fn(out, (api && api.T) || World.api.T); } catch (e) { console.error('realizem3 (' + id + '):', e); }
        return out;
      });
    };
  };

  /* ---- Chapman's Peak: the rock, the ground and the bush, seen from the chase camera ten metres away. The steep faces of the terrain (pkGroundMat,
     js/world-pikes.js) were a pattern of thin lines on a smooth sheet; now three small tileable textures are made here once (k3Tex: r, g the
     surface's slope along and up the face, b its tone, a the shade in its hollows), and the light of the sun and of the sky falls on that relief:
       0 the granite, low down: weathered blocks between its joints, each face leaning its own way, their edges rounded;
       1 the quartz sandstone above it: beds 0.25-1.6 m thick, each standing out or back as its own, blocks between the joints across them, the
         clefts and the undersides of the ledges in shade (docs/proge/chapman.md, »Skale«);
       2 the fynbos: domed bushes and restio tufts of many sizes packed close, the ground's litter and small stones between them.
     Each is laid twice, the second time 5-6 times as large, so neither its repeat nor its loss in the distance shows. No draw calls, no vertices. ---- */
  const k3Tex = (kind, S) => {
    const r = Core.rng(9100 + kind), wr = (i) => i & (S - 1), mf = (x, m) => x - m * Math.floor(x / m), H = new Float32Array(S * S), T = new Float32Array(S * S).fill(0.5), M = [14, 16, 9, 4][kind], px = M / S;   // (M: the tile's side, m; S a power of two; mf: x % m of fractions, several times quicker than %)
    const noise = (n, ny) => { const N = ny || n, L = new Float32Array(n * N); for (let k = 0; k < L.length; k++) L[k] = r();   // smooth value noise, n x N cells to the tile
      const at = (u, v) => { const x = u / S * n, y = v / S * N, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), I = ((i % n) + n) % n, J = ((j % N) + N) % N, I1 = (I + 1) % n, J1 = (J + 1) % N;
        const p = L[J * n + I], q = L[J * n + I1], c = L[J1 * n + I], d = L[J1 * n + I1]; return p + (q - p) * s + (c + (d - c) * s - p - (q - p) * s) * t; };
      const tab = (c) => { const I = new Int32Array(S), J = new Int32Array(S), W = new Float64Array(S); for (let k = 0; k < S; k++) { const x = k / S * c, i = Math.floor(x), a = x - i; I[k] = i % c; J[k] = (i + 1) % c; W[k] = a * a * (3 - 2 * a); } return [I, J, W]; };
      const [XI, XJ, XW] = tab(n), [YI, YJ, YW] = tab(N), m = S - 1;   // (whole texels: the cells and the weights from a table; f.at takes fractions)
      const f = (u, v) => { u &= m; v &= m; const s = XW[u], y = YI[v] * n, y1 = YJ[v] * n, i = XI[u], j = XJ[u], p = L[y + i], q = L[y + j], c = L[y1 + i], d = L[y1 + j]; return p + (q - p) * s + (c + (d - c) * s - p - (q - p) * s) * YW[v]; };
      f.at = at; return f; };
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const f1 = noise(5), f2 = noise(11), f3 = noise(24), f4 = noise(56), f5 = noise(110);
    if (kind === 0) {
      // the blocks: cells round scattered points (two sizes), wider than tall, leaning; the distance to the next cell rounds the edge
      const cells = (n, m, jit) => { const P = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) P.push([(i + 0.5 + (r() - 0.5) * jit + (j % 2) * 0.5) / n * S, (j + 0.5 + (r() - 0.5) * jit) / m * S, r() - 0.5, r() - 0.5, r(), r()]);
        const X = new Float64Array(n * m), Y = new Float64Array(n * m), o = [[null, 0, 0], 0]; P.forEach((p, k) => { X[k] = p[0]; Y[k] = p[1]; });
        return (u, v) => { let d1 = 1e9, d2 = 1e9, b = 0, bx = 0, by = 0; const I = Math.floor(u / S * n), J = Math.floor(v / S * m);   // (-> o, one array for every texel)
          for (let y = J - 1; y <= J + 1; y++) { const row = ((y % m) + m) % m * n; for (let x = I - 2; x <= I + 1; x++) { const k = row + ((x % n) + n) % n, dx = mf(u - X[k] + S * 1.5, S) - S / 2, dy = mf(v - Y[k] + S * 1.5, S) - S / 2, d = Math.max(Math.abs(dx * 0.92 + dy * 0.28) * n, Math.abs(dy * 0.96 - dx * 0.18) * m) / S;
            if (d < d1) { d2 = d1; d1 = d; b = k; bx = dx; by = dy; } else if (d < d2) d2 = d; } }
          const q = o[0]; q[0] = P[b]; q[1] = bx * px; q[2] = by * px; o[1] = d2 - d1; return o; }; };
      const big = cells(4, 6, 0.75), sml = cells(10, 14, 0.8);
      // the long joints: straight lines right across the tile (whole turns of it both ways, so that it repeats), the rock a little further out on one side
      const JL = [[1, 3], [-1, 2], [3, -1]].map(([a, b]) => ({ a, b, c: r(), l: Math.hypot(a, b), h: 0.12 + r() * 0.16 }));
      const joint = (u, v) => { let h = 0; for (const q of JL) { const w = q.a * u / S + q.b * v / S + q.c, f = w - Math.floor(w), e = Math.min(f, 1 - f) * M / q.l; h += (q.h * (0.5 - f) - 0.05 * (1 - sm(0, 0.08, e))) * sm(0.38, 0.62, f2.at(u + q.c * S, v)); } return h; };
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) {
        const wu = u + (f1(u, v) - 0.5) * S * 0.07 + (f3(u, v) - 0.5) * S * 0.016, wv = v + (f1(v, u) - 0.5) * S * 0.05 + (f3(v, u) - 0.5) * S * 0.014, k = v * S + u, [A, ea] = big(wu, wv), [B, eb] = sml(wu, wv), br = sm(0.45, 0.7, f2(u, v));   // (br: where the block is broken up smaller)
        H[k] = A[0][4] * 0.34 + A[1] * A[0][2] * 0.5 + A[2] * A[0][3] * 0.62 + sm(0.42, 0.66, f2(v, u)) * (0.12 * (sm(0, 0.2, ea) - 1) - 0.12 * (1 - sm(0, 0.05, ea))) * 0.7 + joint(u + (wu - u) * 0.35, v + (wv - v) * 0.35)
          + br * (B[0][4] * 0.13 + B[1] * B[0][2] * 0.42 + B[2] * B[0][3] * 0.5 + 0.035 * (sm(0, 0.2, eb) - 1)) + (f2(u, v) - 0.5) * 0.24;
        T[k] = 0.5 + (A[0][5] - 0.5) * 0.12 + br * (B[0][5] - 0.5) * 0.08 + (f1(u + 9, v) - 0.5) * 0.2 + (f4(v, u) - 0.5) * 0.12 + (f5(v, u) - 0.5) * 0.2; }
      // (the weather has rounded every step over 0.2-0.3 m: cut sharp they drew a net of black lines on the face; the grain of the rock stays on top)
      const Q = new Float32Array(S); for (let pass = 0; pass < 4; pass++) for (let a = 0; a < S; a++) { const at = pass & 1 ? (b) => wr(b) * S + a : (b) => a * S + wr(b); let q = 0; for (let b = -4; b <= 4; b++) q += H[at(b)]; for (let b = 0; b < S; b++) { Q[b] = q / 9; q += H[at(b + 5)] - H[at(b - 4)]; } for (let b = 0; b < S; b++) H[at(b)] = Q[b]; }
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) H[v * S + u] += (f3(u, v) - 0.5) * 0.17 + (f4(u, v) - 0.5) * 0.1 + (f5(u, v) - 0.5) * 0.045;
    } else if (kind === 1 || kind === 3) {
      const wl = kind === 3, z = wl ? 0.22 : 1, jo = wl ? 1 : 0.24, en = wl ? 0.1 : 0.3;   // (wl: masonry; jo: the share of the joints that stand open)
      const beds = []; let y = 0; while (y < M - en) { let t = wl ? 0.13 + r() * 0.2 : r() < 0.4 ? 0.22 + r() * 0.3 : 0.5 + r() * 1.0; if (y + t > M - en - 0.05) t = M - y; const J = []; let x = r() * 2; const x0 = x; while (x < x0 + M - (wl ? 0.15 : 0.5)) { J.push([x, (r() - 0.5) * (wl ? 0.05 : 0.2), (r() - 0.5) * z, r(), (r() - 0.5) * 0.35, r()]); x += wl ? Math.max(0.16, t * (1 + r() * 1.7)) : Math.max(0.35, t * (0.9 + r() * 3.2)); } beds.push({ y, t, J, o: (r() - 0.5) * (wl ? 0.03 : 0.5), c: r(), w: 0.02 + r() * 0.05, s: r() }); y += t; }
      const at = new Float32Array(S);
      for (let u = 0; u < S; u++) for (let v = 0; v < S; v++) {
        const k = v * S + u, Y = mf(v * px + (f1(u, 40) - 0.5) * 0.5 * z + (f3(u, v) - 0.5) * 0.12 * z, M); let b = beds[beds.length - 1]; for (const q of beds) if (Y >= q.y && Y < q.y + q.t) { b = q; break; }
        const fy = Y - b.y, X = u * px + (f3(v, u) - 0.5) * 0.16 * z, J = b.J; let ji = -1, x = X, d0 = 9, d1 = 9;
        for (let q = 0; q < J.length; q++) { const a = mf(X - J[q][0] - J[q][4] * fy, M); const nx = J[(q + 1) % J.length]; const e = mf(nx[0] + nx[4] * fy - X, M); if (a < d0) { d0 = a; ji = q; } if (e < d1) d1 = e; }
        const g = J[ji], ey = Math.min(fy, b.t - fy), ex = Math.min(d0, d1), rd = Math.min(0.12, b.t * 0.25), op = g[3] < jo ? 1 : 0, bo = wl ? 1 : 0.3 + 0.7 * sm(0.35, 0.65, f2(v, u + 31) * 0.6 + b.s * 0.4);   // (rd: how far the weather has rounded the block's edge)
        H[k] = b.o + (g[1] + g[2] * d0 * 0.12) * (wl || op ? 1 : 0.2) - z * (0.13 * (1 - sm(0, rd, ey)) * bo + 0.13 * (1 - sm(0, b.w * (wl ? 0.5 : 1) + 0.03 * z, ey)) * bo + 0.1 * (1 - sm(0, rd, ex)) * (0.12 + 0.88 * op) + 0.1 * (1 - sm(0, 0.05 * (wl ? 0.5 : 1), ex)) * op)   // (bo: a bed's line is open here and closed there)
          + z * ((f2(u, v) - 0.5) * 0.34 + (f3(u, v * 2) - 0.5) * 0.13 + (f4(u, v * 2) - 0.5) * 0.06 + (f5(u, v) - 0.5) * 0.02);
        T[k] = wl ? 0.56 + (g[5] - 0.5) * 0.42 + (f5(v, u) - 0.5) * 0.16 + (f3(v, u) - 0.5) * 0.12 - 0.3 * (1 - sm(0.004, 0.03, Math.min(ex, ey)))
          : 0.5 + (b.c - 0.5) * 0.2 + op * (g[5] - 0.5) * 0.1 + (f1(v, u) - 0.5) * 0.2 + (f5(v, u) - 0.5) * 0.14 + (f4(u, v * 3) - 0.5) * 0.14; }
    } else {
      for (let k = 0; k < S * S; k++) { const u = k % S, v = (k / S) | 0; H[k] = (f3(u, v) - 0.5) * 0.05 + (f5(u, v) - 0.5) * 0.04; T[k] = 0.42 + (f4(u, v) - 0.5) * 0.3 + (f5(v, u) - 0.5) * 0.3; }
      const dome = (cx, cy, R, h, t, rough) => { const n = Math.ceil(R * 1.25 / px), a0 = r() * 6.3, l = 3 + Math.floor(r() * 4); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const an = Math.atan2(j, i), q = Math.hypot(i, j) * px / (R * (1 + 0.13 * Math.sin(an * l + a0) + 0.07 * Math.sin(an * (l * 2 + 1) - a0))); if (q >= 1) continue;
        const u = wr(cx + i), v = wr(cy + j), k = v * S + u, z = h * Math.sqrt(1 - q * q) * (1 + (f5(u, v) - 0.5) * rough + (f4(u, v) - 0.5) * rough * 0.7); if (z > H[k]) { H[k] = z; T[k] = t + (f5(v, u) - 0.5) * 0.12; } } };
      for (let k = 0; k < 420; k++) dome(Math.floor(r() * S), Math.floor(r() * S), 0.04 + r() * r() * 0.12, 0.05, 0.36 + r() * 0.2, 0.2);   // stones
      for (let k = 0; k < 260; k++) { const R = 0.13 + r() * r() * 0.62; dome(Math.floor(r() * S), Math.floor(r() * S), R, 0.12 + R * (0.55 + r() * 0.35), 0.62 + r() * 0.32, 1.1); }   // (tone from 0.56 up: a plant, its hue from the tone)
    }
    // the shade: how far the surface above (up the face; for the bush, all round) stands out over the point
    const D = new Uint8Array(S * S * 4), m = S - 1, QS = [1, 2, 3, 5, 8, 12, 18].filter(q => q <= Math.round(S / 16)), QW = QS.map(q => 1 / (1 + q * 0.12)), nq = QS.length;
    for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const k = v * S + u, h = H[k]; let s = 0, o = 0;
      for (let g = 0; g < nq; g++) { const q = QS[g], l = q * px, a = H[((v + q) & m) * S + u] - h; if (kind !== 2) s = Math.max(s, (a - l * 0.55) / (0.12 + l * 0.5) * QW[g]);
        o += Math.max(0, a, H[((v - q) & m) * S + u] - h, H[v * S + ((u + q) & m)] - h, H[v * S + ((u - q) & m)] - h) / (l + 0.08) * 0.16; }
      const dx = (H[v * S + wr(u + 1)] - H[v * S + wr(u - 1)]) / (2 * px), dy = (H[wr(v + 1) * S + u] - H[wr(v - 1) * S + u]) / (2 * px), e = (x) => Math.max(0, Math.min(255, Math.round(127.5 + x * 63)));
      D[k * 4] = e(dx); D[k * 4 + 1] = e(dy); D[k * 4 + 2] = Math.max(0, Math.min(255, T[k] * 255)); D[k * 4 + 3] = 255 * Math.max(0.12, (1 - 0.72 * Math.min(1, Math.max(0, s))) * (1 - Math.min(0.62, o))); }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'k3Tex' + kind;
    return t;
  };
  let k3TT = null;   // (made once, kept over the builds: the world teardown frees materials, not these maps)
  const k3Maps = () => k3TT || (k3TT = [0, 1, 2, 3].map(k => k3Tex(k, k === 3 ? 256 : 512)));
  const K3_COMMON = [
    'uniform float k3Wet; uniform sampler2D k3Gr; uniform sampler2D k3Sa; uniform sampler2D k3Fy; uniform sampler2D k3Mz; float k3Dk = 0.0, k3Ao = 1.0; vec3 k3Tint = vec3( 1.0 ); vec2 k3Sl = vec2( 0.0 );',
    'float k3H( float p ) { p = fract( p * 0.1031 ); p *= p + 33.33; p *= p + p; return fract( p ); }',   // (hashes without sin)
    'vec2 k3H2( vec2 p ) { vec3 q = fract( p.xyx * vec3( 0.1031, 0.103, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }',
    // the bush and the ground (q: metres on the plan, cov: how much bush); -> the colour's factor; k3Sl, k3Ao
    'vec3 k3Bush( vec2 q, float cov, float dist ) {',
    '  vec4 a = texture2D( k3Fy, q / 9.0 ), b = texture2D( k3Fy, vec2( -q.y, q.x ) / 41.0 + 0.37 );',
    '  float pl = smoothstep( 0.53, 0.6, a.b ) * smoothstep( 0.02, 0.3, cov + ( b.b - 0.62 ) * 1.1 ), pb = smoothstep( 0.53, 0.6, b.b ) * smoothstep( 0.45, 0.95, cov ), far = smoothstep( 25.0, 120.0, dist );',
    '  float hu = fract( a.b * 7.3 + b.b * 3.1 ); vec3 leaf = mix( vec3( 0.5, 0.62, 0.46 ), vec3( 0.74, 0.86, 0.68 ), smoothstep( 0.1, 0.55, hu ) ); leaf = mix( leaf, vec3( 0.96, 0.86, 0.64 ), smoothstep( 0.66, 0.8, hu ) * 0.7 ); leaf = mix( leaf, vec3( 0.92, 1.02, 0.96 ), smoothstep( 0.9, 0.96, hu ) * 0.7 );',
    '  k3Sl = ( a.rg * 4.05 - 2.025 ) * mix( 0.35, 1.0, pl ) * ( 1.0 - 0.3 * far ) + vec2( b.g * 4.05 - 2.025, 2.025 - b.r * 4.05 ) * 0.8 * pb;',
    '  k3Ao = mix( mix( 1.0, a.a, 0.45 ), mix( 0.5, 1.05, a.a ), smoothstep( 0.1, 0.5, cov ) ) * mix( 1.0, mix( 0.55, 1.1, b.a ), pb );',
    '  vec3 soil = vec3( 0.8 + 0.44 * a.b ) * mix( vec3( 1.0 ), vec3( 0.93, 0.9, 0.84 ), smoothstep( 0.35, 0.75, b.b ) );',
    '  return mix( soil, leaf * ( 0.8 + 0.3 * b.b ), pl );',
    '}',
    // the rock: p along the face (m), height (m), warm 0 the granite .. 1 the sandstone; -> a brightness around 1 (k3Sl, k3Ao, k3Tint: its relief, shade and stains)
    'float k3Rock( vec2 p, float warm, float dist ) {',
    '  vec4 a = vec4( 0.5 ), b = a, c = a, d = a; vec2 w = vec2( 0.0, 0.5 * sin( p.x * 0.045 ) );',
    '  if ( warm < 0.99 ) { a = texture2D( k3Gr, p / 14.0 ); b = texture2D( k3Gr, vec2( p.x + p.y * 0.2, p.y ) / 67.0 + 0.31 ); }',
    '  if ( warm > 0.01 ) { c = texture2D( k3Sa, ( p + w ) / 16.0 ); d = texture2D( k3Sa, ( p + w * 2.0 ) / 83.0 + 0.23 ); }',
    '  a = mix( a, c, warm ); b = mix( b, d, warm ); float far = smoothstep( 30.0, 160.0, dist );',
    '  k3Sl = ( a.rg * 4.05 - 2.025 ) * mix( 0.8, 0.5, far ) + ( b.rg * 4.05 - 2.025 ) * mix( 0.5, 0.95, far ); k3Ao = mix( mix( 0.42, 0.36, warm ), 1.1, a.a ) * mix( 0.6, 1.1, b.a );',
    // stains: iron (rusty) in patches and under the beds, black water marks down the granite, pale lichen
    '  float st = smoothstep( 0.5, 0.72, b.b + 0.25 * ( a.b - 0.5 ) ), bk = smoothstep( 0.46, 0.3, texture2D( k3Gr, vec2( p.x / 9.0, p.y / 90.0 ) ).b + 0.2 * ( a.b - 0.5 ) );',
    '  k3Tint = mix( vec3( 1.0 ), mix( vec3( 1.1, 0.98, 0.84 ), vec3( 1.06, 0.95, 0.82 ), warm ), st ) * mix( vec3( 1.0 ), vec3( 0.62, 0.63, 0.65 ), bk * mix( 0.8, 0.45, warm ) );',
    '  return ( 0.66 + 0.72 * a.b ) * ( 0.8 + 0.42 * b.b );',
    '}',
    // in the rain: water running down the face below its joints and ledges, darker: in about half the 2.4 m columns a streak 0.2-1 m wide,
    // wavering, broken every 6-8 m; gone with distance (a fine line there only flickers)
    'float k3Streak( vec2 p, float dist ) {',
    '  float x = p.x * 0.42 + 0.12 * sin( p.y * 0.45 + p.x * 0.3 ), X = floor( x ), f = x - X; vec2 h = k3H2( vec2( X, 71.0 ) );',
    '  float w = mix( 0.08, 0.2, h.y ), a = 1.0 - smoothstep( w * 0.4, w, abs( f - 0.5 ) ), s = p.y * mix( 0.1, 0.16, h.x ) + h.y * 5.0, S = floor( s ), fs = s - S;',
    '  return step( 0.5, h.x ) * a * step( 0.4, k3H( X * 3.1 + S * 17.0 ) ) * smoothstep( 0.0, 0.2, fs ) * ( 1.0 - smoothstep( 0.8, 1.0, fs ) ) * ( 1.0 - smoothstep( 60.0, 200.0, dist ) );',
    '}'].join('\n');
  /* ---- Chapman's Peak in the rain. The road darkens (Render: wetMats), its own ground did not (World.ext.chapman gives Render no dyn.wet): the
     cut face, the verge and the slopes stayed as pale as dry beside the dark asphalt. Wet rough ground and rock are darker than dry (the water in
     the pores and in the film keeps the light in: Lekner & Dorf 1988, Applied Optics 27(7); Twomey, Bohren & Mergenthaler 1986, Applied Optics
     25(3)), the porous sandstone more than the granite, the bush of the slopes least; water runs down the face in darker streaks. Render's water
     (0..1, the drying too) comes through a dyn.wet of this world's own, whose ground.color.setScalar(1 - 0.2 w) is read back as w, into one
     uniform on the terrain's and the verge's shaders: their colours, which the season repaints (seasonWorld), stay as they are. ---- */
  const K3_WET = { slope: 0.15, verge: 0.2, granite: 0.28, sand: 0.38, streak: 0.16 };   // (darker by this much, fully wet)
  const k3f = (v) => v.toFixed(3);
  const K3_STEEP = /pkG = mix\( pkG, mix\( pkR, ([0-9.]+), 0\.25 \), pkSt \);/;
  const k3Steep = (M) => [
    'pkSt = smoothstep( 0.36, 0.6, pkSt + ( texture2D( k3Fy, vUv * 10.0 / 9.0 ).b - 0.5 ) * 0.5 + ( texture2D( k3Fy, vUv.yx * 10.0 / 41.0 ).b - 0.5 ) * 0.45 );',   // (where the rock ends and the ground begins: a ragged edge, not a long blend of the two)
    'float k3W = smoothstep( 0.1, 0.22, ( vColor.r - vColor.b ) / max( vColor.r, 0.02 ) ), k3D = length( vPkV );',
    'float k3S = 0.0; bool k3X = pkWx > 0.5; vec2 k3P = vec2( k3X ? vUv.y * 10.0 + 37.0 : vUv.x * 10.0, vPkY );',   // (one face, one projection: two blended draw a lattice)
    'float k3L = k3Rock( k3P, k3W, k3D ); if ( k3Wet > 0.0 ) k3S = k3Streak( k3P, k3D );',
    'k3Dk = mix( ' + k3f(K3_WET.granite) + ', ' + k3f(K3_WET.sand) + ', k3W ) + ' + k3f(K3_WET.streak) + ' * k3S; k3Up = k3X ? vec3( 0.0, 0.0, -1.0 ) : vec3( 1.0, 0.0, 0.0 );',
    'pkG = mix( pkG, ' + M + ' * k3L, pkSt );'].join('\n    ');
  // the ground that is not steep: bush or litter (cov: from the ground's own colour, chCol: the pale sand and gravel bare, the darker green overgrown); snow and the merged scenery left alone
  const K3_COV = 'float k3Lm = dot( vColor.rgb, vec3( 0.3, 0.55, 0.15 ) ), k3C = 0.8 * smoothstep( 0.58, 0.36, k3Lm ) + 0.6 * smoothstep( 0.0, 0.06, vColor.g - vColor.r );';
  // the relief in the sun (the sun's direction in the world's axes; k3Up: the way the face runs) and in the light of the sky
  const K3_SUN = (dn) => '#if NUM_DIR_LIGHTS > 0\n{ vec3 k3Ld = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; ' + dn + ' }\n#endif';
  const K3_DARK = [
    '#include <color_fragment>',
    'if ( pkSc < 0.5 ) { ' + K3_COV,
    '  vec2 k3Rs = k3Sl; float k3Ra = k3Ao; vec3 k3Bc = vec3( 1.0 );',
    '  if ( pkSt < 0.99 ) { k3Bc = k3Bush( vUv * 10.0, k3C, length( vPkV ) ); k3Bs = k3Sl; k3Bc = mix( k3Bc / 1.0, vec3( 1.0 ), pkW ); }',
    '  float k3Fr = smoothstep( 70.0, 260.0, length( vPkV ) ) * ( 1.0 - pkSt ) * ( 1.0 - pkW );',
    '  if ( k3Fr > 0.01 ) { vec4 m = texture2D( k3Fy, vUv * 10.0 / 151.0 + 0.13 ), n = texture2D( k3Fy, vUv.yx * 10.0 / 47.0 + 0.6 ); float l = dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) );',
    '    diffuseColor.rgb = mix( diffuseColor.rgb, l * mix( vec3( 1.02, 1.0, 0.66 ), vec3( 1.2, 1.02, 0.72 ), smoothstep( 0.45, 0.75, m.b ) ) * ( 0.62 + 0.42 * m.b + 0.34 * n.b ), 0.62 * k3Fr ); }',   // (the slopes across the bay: fynbos is olive and grey, in patches; one smooth bright green read as a lawn)
    '  diffuseColor.rgb *= mix( k3Bc, k3Tint, pkSt ); k3Ao = mix( mix( k3Ao, 1.0, pkW ), k3Ra, pkSt ); k3Sl = k3Rs;',
    K3_SUN('float k3Nl = max( dot( normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ), k3Ld ), 0.3 ); pkE = mix( pkE * 0.3 - ( k3Bs.x * k3Ld.x - k3Bs.y * k3Ld.z ) * 0.55 / k3Nl * ( 1.0 - pkW ), -( k3Sl.x * dot( k3Up, k3Ld ) + k3Sl.y * k3Ld.y ) * 0.54 / k3Nl, pkSt );'),
    '}',
    'diffuseColor.rgb *= 1.0 - k3Wet * mix( ' + k3f(K3_WET.slope) + ', k3Dk, pkSt ) * ( 1.0 - pkW );'].join('\n');   // (pkW: snow)
  const k3Uni = (sh) => { const t = k3Maps(); sh.uniforms.k3Gr = { value: t[0] }; sh.uniforms.k3Sa = { value: t[1] }; sh.uniforms.k3Fy = { value: t[2] }; sh.uniforms.k3Mz = { value: t[3] }; };
  const rockFace = (out, K3W) => {
    let n = 0; const seen = new Set();
    for (const m of (out.ground ? out.ground.children : [])) {
      const mat = m.material; if (!mat || seen.has(mat) || !mat.onBeforeCompile || !mat.customProgramCacheKey || mat.customProgramCacheKey() !== 'pkGround2') continue;
      seen.add(mat); const prev = mat.onBeforeCompile;
      mat.onBeforeCompile = function (sh, r) {
        prev.call(this, sh, r); const M = sh.fragmentShader.match(K3_STEEP); if (!M) return;   // (the material changed: leave it as it is)
        sh.uniforms.k3Wet = K3W; k3Uni(sh);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + K3_COMMON + '\nvec3 k3Up = vec3( 1.0, 0.0, 0.0 ); vec2 k3Bs = vec2( 0.0 );').replace(K3_STEEP, k3Steep(M[1])).replace('#include <color_fragment>', K3_DARK)
          .replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\nreflectedLight.indirectDiffuse *= ( 1.0 + 0.6 * pkSt * ( 1.0 - pkW ) ) * k3Ao * ( 1.0 - 0.3 * pkSt * clamp( k3Sl.y, -1.5, 1.5 ) );').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= mix( 1.0, k3Ao, 0.75 );');   // (a cut face out of the sun is lit by the sky, the sea and the road before it: with the ground's ambient light alone the face at 1.1-1.5 km stood nearly black beside the sunlit verge)
      };
      mat.customProgramCacheKey = () => 'pkGround2k3'; mat.needsUpdate = true; n++;
    }
    return n;
  };
  // the verge beside the road and the land beyond the corridor: World.ext.chapman's other ground material (the grit, World.api.vrGritTex)
  const K3_WALL = [   // the walls (k3Wl 1: the low walls by the road, laid along their own uv; else a steep face of the verge: the retaining walls, along the axis they run by)
    'float k3Mq = max( k3Wl, 1.0 - smoothstep( 0.35, 0.6, abs( k3Nw.y ) ) ); vec3 k3Mt = normalize( vec3( k3Nw.z, 0.0, -k3Nw.x ) + 1e-4 );',
    'if ( k3Mq > 0.01 ) { bool k3Mx = abs( k3Nw.x ) > abs( k3Nw.z ); vec2 k3Mp = k3Wl > 0.5 ? vUv * 10.0 : vec2( k3Mx ? vK3p.z : vK3p.x, vK3p.y ); vec4 m = texture2D( k3Mz, k3Mp / 4.0 ), n = texture2D( k3Fy, k3Mp / 13.0 );',
    '  vec2 l = m.rg * 4.05 - 2.025; float t = k3Mx ? sign( k3Mt.z ) : sign( k3Mt.x ); k3Mw = mix( 1.0, ( 0.5 + 0.86 * m.b ) * ( 0.84 + 0.34 * n.b ), k3Mq ); k3Mo = mix( 1.0, mix( 0.3, 1.1, m.a ), k3Mq );',
    '  ' + K3_SUN('k3Me = -( l.x * t * dot( k3Mt, k3Ld ) + l.y * k3Ld.y ) * 0.5 / max( dot( k3Nw, k3Ld ), 0.3 ) * k3Mq;'),
    '}'].join('\n');
  const wetVerge = (out, K3W) => {
    const grit = World.api && World.api.vrGritTex ? World.api.vrGritTex() : null, seen = new Set(); if (!grit || !out.root) return 0;
    out.root.traverse((o) => {
      const mat = o.material; if (!mat || Array.isArray(mat) || seen.has(mat) || mat.map !== grit || !mat.isMeshLambertMaterial || Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile')) return;
      seen.add(mat);
      const wl = !!mat.userData.k3Wall;
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.k3Wet = K3W; k3Uni(sh);   // (the same litter and bush as on the slopes, so that no line shows between them)
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vK3d;\nvarying vec3 vK3n, vK3p;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvK3n = transformedNormal;').replace('#include <project_vertex>', '#include <project_vertex>\nvK3d = length( mvPosition.xyz ); vK3p = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK3d;\nvarying vec3 vK3n, vK3p;\nconst float k3Wl = ' + (wl ? '1.0' : '0.0') + ';\nfloat k3Mw = 1.0, k3Mo = 1.0, k3Me = 0.0;\n' + K3_COMMON)
          .replace('#include <color_fragment>', ['#include <color_fragment>', K3_COV, 'float k3E = 0.0, k3Sn = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) ); vec3 k3Nw = normalize( ( vec4( vK3n, 0.0 ) * viewMatrix ).xyz );',
            K3_WALL, 'k3Sn = max( k3Sn, 1.0 - smoothstep( 0.35, 0.6, abs( k3Nw.y ) ) );',   // (snow, and the retaining walls below the verge: no bush)
            'k3Sn = max( k3Sn, k3Wl ); diffuseColor.rgb *= mix( k3Bush( vUv * 10.0, k3C, vK3d ), vec3( 1.0 ), k3Sn ); diffuseColor.rgb *= k3Mw; k3Ao = mix( k3Ao, 1.0, k3Sn );', K3_SUN('k3E = -( k3Sl.x * k3Ld.x - k3Sl.y * k3Ld.z ) * 0.55 / max( dot( k3Nw, k3Ld ), 0.3 ) * ( 1.0 - k3Sn );'), 'k3Ao *= k3Mo; k3E += k3Me; if ( k3Wl > 0.5 ) { k3E = k3Me; k3Ao = k3Mo; }',
            'diffuseColor.rgb *= 1.0 - ' + k3f(K3_WET.verge) + ' * k3Wet;'].join('\n'))
          .replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\nreflectedLight.indirectDiffuse *= k3Ao;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= clamp( 1.0 + k3E, 0.4, 1.7 ) * mix( 1.0, k3Ao, 0.75 );');
      };
      mat.customProgramCacheKey = () => wl ? 'k3Wall' : 'k3WetVerge'; mat.needsUpdate = true;
    });
    K3W.zid = [...seen].filter(m => m.userData.k3Wall).length;   // (the low walls: their own count, keyed 'k3Wall')
    return seen.size - K3W.zid;
  };
  /* the bushes and the pines' crowns (js/world-chapman.js: pMat, 'chPlant'): smooth lumps of a few faces. Leaves in clumps laid over them where the colour is a
     plant's (not the boulders, the stones, the trunks and the flowers), lit by the sun on their own relief, dark between them, and the lump's outline eaten away
     between the clumps. No vertices. */
  const leaves = (out) => {
    const seen = new Set();
    out.root.traverse((o) => {
      const mat = o.material; if (!mat || Array.isArray(mat) || seen.has(mat) || mat.name !== 'chPlant') return;
      seen.add(mat); const prev = mat.onBeforeCompile;
      mat.onBeforeCompile = function (sh, r) {
        prev.call(this, sh, r); if (sh.vertexShader.indexOf('vOuW') < 0) return; sh.uniforms.k3Fy = { value: k3Maps()[2] };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK3n;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvK3n = ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK3n; uniform sampler2D k3Fy; float k3Ao = 1.0, k3E = 0.0;')
          .replace('#include <color_fragment>', ['#include <color_fragment>', '{ float g = vColor.g, lf = smoothstep( 1.1, 1.24, g / max( vColor.b, 0.01 ) ) * smoothstep( 0.86, 0.96, g / max( vColor.r, 0.01 ) );',
            '  if ( lf > 0.01 ) { vec3 n = normalize( vK3n ), m = abs( n ), v = ( vec4( - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz - vOuW; float d = length( v ), nv = dot( n, v ) / d; vec2 q; vec3 U, V;',
            '    if ( m.y > max( m.x, m.z ) * 0.8 ) { q = vOuW.xz; U = vec3( 1.0, 0.0, 0.0 ); V = vec3( 0.0, 0.0, 1.0 ); } else if ( m.x > m.z ) { q = vOuW.zy; U = vec3( 0.0, 0.0, 1.0 ); V = vec3( 0.0, 1.0, 0.0 ); } else { q = vOuW.xy; U = vec3( 1.0, 0.0, 0.0 ); V = vec3( 0.0, 1.0, 0.0 ); }',
            '    vec4 a = texture2D( k3Fy, q / 4.6 ), b = texture2D( k3Fy, q.yx / 11.3 + 0.41 ); float far = smoothstep( 40.0, 140.0, d ), h = a.a * 0.6 + b.a * 0.4;',
            '    if ( nv < 0.62 * lf * smoothstep( 0.78, 0.42, h ) * ( 1.0 - 0.6 * far ) ) discard;',
            '    diffuseColor.rgb *= mix( vec3( 1.0 ), ( 0.62 + 0.62 * a.b ) * ( 0.8 + 0.4 * b.b ) * mix( vec3( 0.94, 1.0, 0.9 ), vec3( 1.1, 1.02, 0.9 ), smoothstep( 0.6, 0.85, a.b ) ), lf ); k3Ao = mix( 1.0, mix( 0.42, 1.12, a.a ) * mix( 0.72, 1.1, b.a ), lf );',
            '    vec2 l = ( a.rg * 4.05 - 2.025 ) * ( 1.0 - 0.5 * far ) + ( b.gr * 4.05 - 2.025 ) * 0.5;', '    ' + K3_SUN('k3E = -dot( l.x * U + l.y * V, k3Ld ) * 0.5 / max( dot( n, k3Ld ), 0.35 ) * lf;'), '  } }'].join('\n'))
          .replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\nreflectedLight.indirectDiffuse *= k3Ao;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= clamp( 1.0 + k3E, 0.35, 1.7 ) * mix( 1.0, k3Ao, 0.75 );');
      };
      mat.customProgramCacheKey = () => 'ouCutK3'; mat.needsUpdate = true;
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
  wrap('chapman', (out) => {
    const K3W = { value: 0 };
    (out.stats = out.stats || {}).kamera3 = { skala: rockFace(out, K3W), rob: wetVerge(out, K3W), mokro: wetHook(out, K3W), listje: leaves(out), zid: K3W.zid || 0 };
  });
})();
