/* =========================================================================
   WORLD: clouds and snow high up, for the tracks that climb a mountain (`visina` in js/tracks/<id>.js; how to write it, the sources and
   the values: docs/realizem.md, »Oblaki in sneg v višinah«). A few thin scraps of cloud drift over the slopes, the hollows and the road's
   highest part; the ground above the season's real snow line, or the old patches a source shows, lies under snow. The looks only: no
   physics, no fog, nothing on the road but a thin wisp (at most `cesta`, never more than ROADA of its colour hidden). A track without the
   entry, a test and a pending one: World.build's own result, nothing added, nothing read.

   The clouds are ONE mesh (one draw): a sheet over the ground (8 m cells, `dvig` over it, 190 m each side of the road, inside the
   clouds' heights), only its cells near the car in the index buffer. Its fragments look up along the line of sight through a layer
   `debelina` m thick: at a few heights the noise says whether there is cloud, its slope against the sun how light it is; so a scrap has a
   thickness, a sunny and a shady side and thin, torn edges, all in one layer (a phone fills each pixel once). The light is the scene's
   own (the sun, the sky, the fog: found by drawing), so the dusk, the night and the rain come by themselves; rain brings more of them, and
   greyer. The noise is each track's own texture (out.ownTex: gone with the track). NIZKA (tier 0) has no clouds at all: measured there, even a
   lighter sheet (one look through the layer) made a picture 9 to 23 % slower without a graphics chip, the full one 17 to 46 %. The snow stays.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.build || typeof THREE === 'undefined') return;
  const CELL = 8, REACH = 190, SHOW = 175, STEP = 20;   // (m: a cell; the sheet's reach from the road; how far from the car it is drawn; the car's way between two fills)
  const ROADA = 0.22;                                   // (over the road at most this share of the road's colour hidden)
  const D1 = 97, D2 = 311, D3 = 23;                     // (m: a period of the scraps, of where they gather, of their torn edges)
  const MIX = 0.6;                                      // (the scraps' share against where they gather)
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, fr = (v) => v - Math.floor(v);
  const sst = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const SEASON = { summer: 'poleti', autumn: 'jeseni', winter: 'pozimi' };
  const pick = (v, s) => v == null ? null : typeof v === 'object' && !Array.isArray(v) && ('poleti' in v || 'jeseni' in v || 'pozimi' in v) ? (v[SEASON[s]] == null ? null : v[SEASON[s]]) : v;
  const seasonNow = (out) => out.forceSeason ? out.forceSeason : out.ownSeason && out.season ? out.season : typeof Render !== 'undefined' && Render.atmos ? Render.atmos.season : 'summer';

  /* ---- the noise: 256 x 256, repeating; r the scraps (every value as often as any other, so 1 - r > share is that share of the ground),
     g and b its slope along x and z, a where they gather (another, coarser noise, spread the same way) ---- */
  let BYTES = null;
  function bytes() {
    if (BYTES) return BYTES;
    const S = 256, N = S * S; let sd = 7411;
    const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; return ((sd >>> 9) & 0x7fff) / 32767; };
    const lat = (P) => { const g = new Float32Array(P * P); for (let k = 0; k < g.length; k++) g[k] = rnd(); return { P, g }; };
    const at = (L, u, v) => {   // (u, v in periods of the texture)
      const P = L.P, g = L.g, x = u * P, y = v * P, xf = Math.floor(x), yf = Math.floor(y), fx = x - xf, fy = y - yf, i = ((xf % P) + P) % P, j = ((yf % P) + P) % P, i1 = i + 1 === P ? 0 : i + 1, j1 = (j + 1 === P ? 0 : j + 1) * P;
      const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10), sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10), a = g[j * P + i], b = g[j * P + i1], c = g[j1 + i], d = g[j1 + i1];
      return a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy;
    };
    const even = (f) => {   // every value as often as any other
      let lo = 1e9, hi = -1e9; for (let k = 0; k < N; k++) { if (f[k] < lo) lo = f[k]; if (f[k] > hi) hi = f[k]; }
      const B = 4096, h = new Uint32Array(B + 1), q = (B - 1) / (hi - lo || 1); for (let k = 0; k < N; k++) h[((f[k] - lo) * q | 0) + 1]++;
      for (let k = 1; k <= B; k++) h[k] += h[k - 1];
      for (let k = 0; k < N; k++) { const b = (f[k] - lo) * q, i = b | 0; f[k] = (h[i] + (h[i + 1] - h[i]) * (b - i)) / N; }
      return f;
    };
    const W = [lat(3), lat(3), lat(7), lat(7)], F = [lat(4), lat(8), lat(16), lat(32), lat(64)], M = [lat(4), lat(8), lat(16)], bil = (v) => 1 - Math.abs(2 * v - 1);
    const r = new Float32Array(N), m = new Float32Array(N);
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k++) {
      const u = i / S, v = j / S, wu = (at(W[0], u, v) - 0.5) * 0.17 + (at(W[2], u, v) - 0.5) * 0.06, wv = (at(W[1], u, v) - 0.5) * 0.17 + (at(W[3], u, v) - 0.5) * 0.06, x = u + wu, y = v + wv;
      r[k] = at(F[0], x, y) * 0.5 + at(F[1], x, y) * 0.27 + bil(at(F[2], x, y)) * 0.13 + bil(at(F[3], x, y)) * 0.065 + at(F[4], u, v) * 0.03;
      m[k] = at(M[0], x, y) * 0.6 + at(M[1], u, v) * 0.28 + at(M[2], u, v) * 0.12;
    }
    even(r); even(m);
    const s = new Float32Array(N), I = (i, j) => ((j + S) % S) * S + (i + S) % S;   // (the slope from a softened copy: no speckle in the light)
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let a = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) a += r[I(i + x, j + y)]; s[I(i, j)] = a / 25; }
    const o = new Uint8Array(N * 4);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const k = I(i, j); o[k * 4] = Math.round(r[k] * 255); o[k * 4 + 3] = Math.round(m[k] * 255);
      o[k * 4 + 1] = Math.round(clamp(0.5 + (s[I(i + 2, j)] - s[I(i - 2, j)]) * 2.5, 0, 1) * 255);
      o[k * 4 + 2] = Math.round(clamp(0.5 + (s[I(i, j + 2)] - s[I(i, j - 2)]) * 2.5, 0, 1) * 255);
    }
    return (BYTES = o);
  }
  function noiseTex(out) {
    const t = new THREE.DataTexture(bytes(), 256, 256, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    out.ownTex.push(t); return t;
  }
  // the threshold for a share of the ground under cloud: MIX * r + (1 - MIX) * a, both evenly spread (a trapezoid)
  const thr = (p) => { const a = Math.max(MIX, 1 - MIX), b = 1 - a, q = b / (2 * a); p = clamp(p, 0, 1); return p <= q ? 1 - Math.sqrt(2 * a * b * p) : p <= 1 - q ? a - a * (p - q) : Math.sqrt(2 * a * b * (1 - p)); };

  // a piece of the road at x, y, z in the cells round it: the way to the road, its height there, and RB, a surface that falls gently from every piece of it
  function near(D, RY, RB, nx, nz, x0, z0, rc, x, y, z) {
    const ci = Math.round((x - x0) / CELL), cj = Math.round((z - z0) / CELL), c0 = Math.max(0, ci - rc), c1 = Math.min(nx - 1, ci + rc), j1 = Math.min(nz - 1, cj + rc);
    for (let j = Math.max(0, cj - rc); j <= j1; j++) {
      const dz = z0 + j * CELL - z, dz2 = dz * dz;
      for (let c = c0, k = j * nx + c0; c <= c1; c++, k++) {
        const dx = x0 + c * CELL - x, d = dx * dx + dz2, b = y - 0.55 * Math.max(0, Math.sqrt(d) - 10); if (d < D[k]) { D[k] = d; RY[k] = y; } if (b > RB[k]) RB[k] = b;
      }
    }
  }
  // the line of sight from a point of the road to the camera (dx, dy, dz from it), a step every 6 m: K, the cells in which it runs under the clouds (HX, a cell's highest corner)
  function ray(K, HX, nx, nz, x0, z0, x, y, z, dx, dy, dz) {
    const m = Math.ceil(Math.sqrt(dx * dx + dz * dz) / 6);
    for (let q = 0, was = false, pk = -1; q <= m; q++) {
      const w = q / m, a = Math.floor((x + dx * w - x0) / CELL), b = Math.floor((z + dz * w - z0) / CELL); if (a < 0 || b < 0 || a >= nx - 1 || b >= nz - 1) { pk = -1; was = false; continue; }
      const k = b * nx + a, under = y + dy * w < HX[k] + 1;
      if (under || was) { K[k] = 1; if (pk >= 0) K[pk] = 1; }
      was = under; pk = k;
    }
  }
  // a box mean of 2 r + 1 cells each way, over the cells the ground is known in
  function mean(F, G, nx, nz, r) {
    const N = nx * nz, a = new Float64Array(N), w = new Float64Array(N), b = new Float64Array(N), v = new Float64Array(N), o = new Float32Array(N).fill(NaN);
    for (let k = 0; k < N; k++) if (G[k] === G[k]) { a[k] = F[k]; w[k] = 1; }
    const run = (s, d, n, m, st, sm) => { for (let j = 0; j < m; j++) { const p = j * sm; let t = 0; for (let i = 0; i < r && i < n; i++) t += s[p + i * st]; for (let i = 0; i < n; i++) { if (i + r < n) t += s[p + (i + r) * st]; if (i > r) t -= s[p + (i - r - 1) * st]; d[p + i * st] = t; } } };
    run(a, b, nx, nz, 1, nx); run(b, a, nz, nx, nx, 1); run(w, v, nx, nz, 1, nx); run(v, w, nz, nx, nx, 1);
    for (let k = 0; k < N; k++) if (G[k] === G[k]) o[k] = a[k] / w[k];
    return o;
  }

  /* ---- the sheet ---- */
  function sheet(T, out, V, base) {
    const n = T.N, i0 = Math.round((T.startS || 0) / T.ds), i1 = Math.round((T.open ? T.finishS || T.len : T.len) / T.ds), gH = out.groundH;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hi = -1e9, lo = 1e9;
    for (let i = 0; i < n; i++) { const x = T.px[i], z = T.pz[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    for (let i = i0; i <= i1 && i < n; i++) { const y = T.hy[i]; if (y > hi) hi = y; if (y < lo) lo = y; }
    x0 = Math.floor((x0 - REACH) / CELL) * CELL; z0 = Math.floor((z0 - REACH) / CELL) * CELL;
    const nx = Math.ceil((x1 + REACH - x0) / CELL) + 1, nz = Math.ceil((z1 + REACH - z0) / CELL) + 1, NN = nx * nz, B = out.bounds;
    const D = new Float32Array(NN).fill(1e9), RY = new Float32Array(NN), RB = new Float32Array(NN).fill(-1e9), rc = Math.ceil(REACH / CELL), every = Math.max(1, Math.round(6 / T.ds));
    for (let i = 0; i < n; i += every) near(D, RY, RB, nx, nz, x0, z0, rc, T.px[i], T.hy[i], T.pz[i]);
    const R2 = REACH * REACH, G = new Float32Array(NN).fill(NaN);
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      if (D[k] > R2) continue; const x = x0 + i * CELL, z = z0 + j * CELL;
      if (B && (x < B.minX || x > B.maxX || z < B.minZ || z > B.maxZ)) continue;
      const y = gH(x, z); if (isFinite(y)) G[k] = y;
    }
    // the surface the clouds lie on: the ground without its folds (three box means of 56 m, about a Gauss of 28 m) and nowhere under the road. It hangs over the
    // hollows and the gaps between the road's legs and goes under a ridge or a bank: the cloud dies out where the ground comes up to it (the clearance, third number of aE)
    const O = V.oblaki, from = O.od == null ? -1e9 : O.od - base, to = O.do == null ? 1e9 : O.do - base, soft = O.mehko || 45, rA = clamp(O.cesta == null ? 0.18 : O.cesta, 0, ROADA), topY = lo + (hi - lo) * (O.vrh == null ? 0.72 : O.vrh), lift = O.dvig || 4.5;
    let F = G.slice(); for (let q = 0; q < 3; q++) F = mean(F, G, nx, nz, 3);
    for (let k = 0; k < NN; k++) if (G[k] === G[k]) F[k] = Math.max(F[k] + lift, RB[k] + 3.2);
    const H2 = mean(F, G, nx, nz, 1), GR = (k) => D[k] < 170 && RY[k] > G[k] ? RY[k] : G[k];
    // what stands before the road for the camera behind the car (30 m and 36 m off, 36 and 39 degrees down), 150 m of it: there only the thin wisp
    const M = new Float32Array(NN).fill(1e9), HX = new Float32Array(NN), K = new Uint8Array(NN), CAM = [[15.8, 18.6], [15, 23.7]], st = Math.max(1, Math.round(8 / T.ds)), ah = Math.round(150 / T.ds);
    for (let k = 0; k < NN; k++) { if (D[k] < 49) M[k] = 0; HX[k] = k + nx + 1 < NN ? Math.max(H2[k], H2[k + 1], H2[k + nx], H2[k + nx + 1]) : NaN; }
    for (let i = i0; i <= i1; i += st) for (const c of CAM) {
      const e = ((i % n) + n) % n, cx = T.px[e] - T.tx[e] * c[0], cz = T.pz[e] - T.tz[e] * c[0], cy = T.hy[e] + c[1];
      for (let f = st; f <= ah; f += st) {
        let p = i + f; if (T.open) { if (p >= n) break; } else p %= n;
        const hw = (T.wa ? T.wa[p] : T.w) + 1;
        for (let s = -1; s <= 1; s++) {
          const px = T.px[p] + T.nx[p] * hw * s, pz = T.pz[p] + T.nz[p] * hw * s, py = T.hy[p];
          ray(K, HX, nx, nz, x0, z0, px, py, pz, cx - px, cy - py, cz - pz);
        }
      }
    }
    // and every cell the road itself lies in, edge to edge: all four corners, or the cloud thickens over the road's edge between them
    for (let i = 0, on = Math.max(1, Math.round(2 / T.ds)); i < n; i += on) for (let hw = T.wa ? T.wa[i] : T.w, s = -4; s <= 4; s++) {
      const a = Math.floor((T.px[i] + T.nx[i] * hw * s / 4 - x0) / CELL), b = Math.floor((T.pz[i] + T.nz[i] * hw * s / 4 - z0) / CELL); if (a >= 0 && b >= 0 && a < nx - 1 && b < nz - 1) K[b * nx + a] = 1;
    }
    for (let k = 0; k < NN; k++) if (K[k]) M[k] = M[k + 1] = M[k + nx] = M[k + nx + 1] = 0;
    const R1 = CELL, R3 = CELL * Math.SQRT2;   // (the way to the nearest such cell, two sweeps)
    for (let j = 1; j < nz - 1; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) M[k] = Math.min(M[k], M[k - 1] + R1, M[k - nx] + R1, M[k - nx - 1] + R3, M[k - nx + 1] + R3);
    for (let j = nz - 2; j > 0; j--) for (let i = nx - 2, k = j * nx + i; i > 0; i--, k--) M[k] = Math.min(M[k], M[k + 1] + R1, M[k + nx] + R1, M[k + nx + 1] + R3, M[k + nx - 1] + R3);
    const E = new Float32Array(NN), A = new Float32Array(NN), Y = new Float32Array(NN), u = (i, j, d) => { const v = i < 0 || j < 0 || i >= nx || j >= nz ? NaN : H2[j * nx + i]; return v === v ? v : d; };
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      if (G[k] !== G[k]) continue;
      const y = H2[k], band = sst(from - soft, from + soft, y) * (1 - sst(to - soft, to + soft, y)); if (band <= 0) continue;
      const sl = Math.hypot(u(i + 1, j, y) - u(i - 1, j, y), u(i, j + 1, y) - u(i, j - 1, y)) / (2 * CELL), c = Y[k] = clamp(y - GR(k), -12, 24), o = rA * (0.35 + 0.65 * sst(topY - 14, topY + 8, RY[k]));
      E[k] = band * (0.8 + 0.2 * sst(4, 12, c)) * (1 - sst(0.8, 1.35, sl)) * (1 - sst(REACH - 45, REACH - 8, Math.sqrt(D[k])));   // (the hollows first; none on a steep face)
      A[k] = c < -6 ? 0 : o + (1 - o) * sst(0, 11, M[k]);
    }
    const vi = new Int32Array(NN).fill(-1), P = [], Nn = [], EA = [], Q = [], QC = [], ox = Math.round(x0 + nx * CELL / 2), oz = Math.round(z0 + nz * CELL / 2);
    const vtx = (k) => {
      if (vi[k] >= 0) return vi[k];
      const i = k % nx, j = (k - i) / nx, h = (a, b) => { const q = (j + b) * nx + i + a; return i + a < 0 || i + a >= nx || j + b < 0 || j + b >= nz || G[q] !== G[q] ? H2[k] : H2[q]; };
      const a = h(-1, 0) - h(1, 0), b = h(0, -1) - h(0, 1), l = 1 / Math.hypot(a, 2 * CELL, b);
      P.push(x0 + i * CELL - ox, H2[k], z0 + j * CELL - oz); Nn.push(a * l, 2 * CELL * l, b * l); EA.push(E[k], A[k], Y[k]);
      return (vi[k] = P.length / 3 - 1);
    };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const p = j * nx + i, q = p + 1, r = p + nx, s = r + 1;
      if (G[p] !== G[p] || G[q] !== G[q] || G[r] !== G[r] || G[s] !== G[s] || Math.max(E[p] * A[p], E[q] * A[q], E[r] * A[r], E[s] * A[s]) < 0.015) continue;
      const a = vtx(p), b = vtx(q), c = vtx(r), d = vtx(s); Q.push(a, c, d, a, d, b); QC.push(x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL);
    }
    if (!Q.length) return null;
    const geo = new THREE.BufferGeometry(), most = Math.min(Q.length, Math.ceil(Math.PI * (SHOW + CELL) * (SHOW + CELL) / (CELL * CELL)) * 6), ix = new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(most) : new Uint16Array(most), 1);
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Nn), 3)); geo.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(EA), 3));
    ix.setUsage(THREE.DynamicDrawUsage); geo.setIndex(ix); geo.setDrawRange(0, 0);
    return { geo, Q: new Uint32Array(Q), QC: new Float32Array(QC), ox, oz };
  }

  const VS = [
    'uniform vec4 uF;', 'attribute vec3 aE;', 'varying vec3 vP;', 'varying vec3 vV;', 'varying vec3 vN;', 'varying vec3 vE;', '#include <fog_pars_vertex>',
    'void main() {',
    '  vec4 w = modelMatrix * vec4( position, 1.0 ); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;',
    '  vP = position; vN = normal; vV = cameraPosition - w.xyz;',
    '  float c = length( vV );',
    '  vE = vec3( aE.x, aE.y * smoothstep( uF.w * 0.35, uF.w, c ) * ( 1.0 - smoothstep( uF.z - 42.0, uF.z - 6.0, distance( position.xz, uF.xy ) ) ), aE.z );',   // (nothing just before the lens; the far edge fades out)
    '  #include <fog_vertex>', '}'].join('\n');
  const FS = [
    'uniform sampler2D uT;', 'uniform vec4 uO;', 'uniform vec4 uK;', 'uniform vec4 uC;', 'uniform vec3 uL;', 'uniform vec3 uS;', 'uniform vec3 uN;', 'uniform vec2 uR;',
    'varying vec3 vP;', 'varying vec3 vV;', 'varying vec3 vN;', 'varying vec3 vE;', '#include <fog_pars_fragment>',
    'vec2 turn( vec2 p ) { return vec2( p.x * uR.x + p.y * uR.y, p.y * uR.x - p.x * uR.y ); }',
    'void main() {',
    '  vec3 V = normalize( vV ), N = normalize( vN ); float s = abs( dot( V, N ) );',
    '  float on = vE.y * smoothstep( 0.2, 4.2, vE.z ) * smoothstep( 0.07, 0.42, s ); if ( on < 0.004 ) discard;',   // (soft where it meets the ground and where it bends out of sight)
    '  s = max( s, 0.5 );',
    '  vec2 go = V.xz / s * uK.z;',                                             // (the way over the ground through the whole layer, m)
    '  vec2 mid = vP.xz + go * 0.35;',
    '  float ga = texture2D( uT, mid * ' + (1 / D2).toFixed(6) + ' + uO.zw ).a, fi = texture2D( uT, turn( mid ) * ' + (1 / D3).toFixed(6) + ' + uO.xy * 3.0 ).r;',
    '  float bias = ga * ' + (1 - MIX).toFixed(2) + ' - ( 1.0 - vE.x ) * 0.42 - uK.x - ( fi - 0.5 ) * 0.1;',
    '  float thin = 1.0, lit = 0.0, sum = 0.0, dl = uK.w * uK.z / ( s * float( STEPS ) );',
    '  for ( int i = 0; i < STEPS; i ++ ) {',
    '    float h = 1.0 - ( float( i ) + 0.5 ) / float( STEPS );',
    '    vec4 n = texture2D( uT, turn( vP.xz + go * h ) * ' + (1 / D1).toFixed(6) + ' + uO.xy );',
    '    float up = clamp( ( n.r * ' + MIX.toFixed(2) + ' + bias ) / uK.y, 0.0, 1.0 );',                        // (how high the cloud stands here, 0..1)
    '    float d = smoothstep( h - 0.4, h + 0.25, up ) * smoothstep( 0.0, 0.3, up );',
    '    float a = 1.0 - exp( - d * dl );',
    '    float l = 0.5 + 0.45 * h - dot( turn( uN.xz ), n.gb - 0.5 ) * uC.x;',
    '    lit += thin * a * clamp( l, 0.0, 1.0 ); sum += thin * a; thin *= 1.0 - a;',
    '  }',
    '  float al = 1.0 - thin; lit = al > 0.001 ? lit / sum : 0.5;',
    '  al = min( al, uC.y ) * on;',
    '  gl_FragColor = vec4( mix( uS, uL, lit ), al );',
    '  #include <fog_fragment>',
    '  float sh = 0.0;',
    '  #ifdef SHADE',
    '    float us = texture2D( uT, turn( vP.xz + uN.xz / uN.y * uC.w ) * ' + (1 / D1).toFixed(6) + ' + uO.xy ).r;',
    '    sh = smoothstep( 0.0, 1.0, ( us * ' + MIX.toFixed(2) + ' + bias ) / uK.y ) * uC.z * on;',
    '    #ifdef USE_FOG', '      sh *= 1.0 - fogFactor;', '    #endif',
    '  #endif',
    '  gl_FragColor = vec4( gl_FragColor.rgb * al, al + ( 1.0 - al ) * sh );', '}'].join('\n');

  function clouds(T, out, V, base, tier, tex) {
    const O = V.oblaki, S = sheet(T, out, V, base); if (!S) return null;
    const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), ang = 0.6;
    Object.assign(U, {
      uT: { value: tex() }, uO: { value: new THREE.Vector4() }, uF: { value: new THREE.Vector4(0, 0, SHOW, 24) }, uR: { value: new THREE.Vector2(Math.cos(ang), Math.sin(ang)) },
      uK: { value: new THREE.Vector4(1, 0.45, O.debelina || 5, 0.34) }, uC: { value: new THREE.Vector4(1.5, 0.8, 0.2, 5) },
      uL: { value: new THREE.Color(1, 1, 1) }, uS: { value: new THREE.Color(0.7, 0.75, 0.82) }, uN: { value: new THREE.Vector3(0, 1, 0) }
    });
    const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, fog: true, transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, defines: { STEPS: tier === 1 ? 3 : 4, SHADE: 1 } });
    const m = new THREE.Mesh(S.geo, mat); m.name = 'visina-oblaki'; m.userData.indeksPoKameri = true;   // (the index is written anew as the car moves: the world test takes the whole one)
    m.position.set(S.ox, 0, S.oz); m.updateMatrix(); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 5; m.visible = false;
    const C = { m, U, S, at: null, n: 0, dry: 0, rain: 0, last: 0 };
    m.onBeforeRender = (r, scene, cam) => light(C, scene, cam);
    out.root.add(m); return C;
  }

  // the clouds' colours from the scene's own light (the sun's or the moon's, the sky's, the fog's)
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  function light(C, scene, cam) {
    if (C.scene !== scene || !C.sun) { C.scene = scene; C.sun = C.sky = null; for (const o of scene.children) { if (o.isDirectionalLight && !C.sun) C.sun = o; else if (o.isHemisphereLight && !C.sky) C.sky = o; } }
    const U = C.U, sun = C.sun, sky = C.sky, L = U.uL.value, S = U.uS.value, N = U.uN.value;
    if (sun) { N.copy(sun.position); if (sun.target) N.sub(sun.target.position); if (N.lengthSq() < 1e-6) N.set(0, 1, 0); N.normalize(); N.y = Math.max(N.y, 0.25); }
    c1.setRGB(0, 0, 0); if (sun) c1.copy(sun.color).multiplyScalar(0.55 * sun.intensity); c2.setRGB(0.5, 0.55, 0.6); if (sky) c2.copy(sky.color).multiplyScalar(0.6 * sky.intensity);
    L.copy(c1).add(c2); const mx = Math.max(L.r, L.g, L.b, 1e-3); if (mx > 1) { L.multiplyScalar(1 / mx); c2.multiplyScalar(1 / mx); }
    const y = L.r * 0.3 + L.g * 0.59 + L.b * 0.11, w = 0.6; L.r += (y * 0.97 - L.r) * w; L.g += (y * 0.98 - L.g) * w; L.b += (y - L.b) * w;   // (white water, only a part of the light's own colour)
    L.r = Math.max(L.r, 0.16); L.g = Math.max(L.g, 0.19); L.b = Math.max(L.b, 0.27);
    S.setRGB(L.r * 0.74, L.g * 0.77, L.b * 0.82);
    if (scene.fog && scene.fog.color) { S.lerp(scene.fog.color, 0.2); L.lerp(scene.fog.color, 0.06 + 0.55 * C.rain); }
  }

  const DAY = { day: 1, dusk: 0.9, dawn: 0.8, night: 0.7 };
  function step(C, V, out, t, car, cam, race) {
    const O = V.oblaki, m = C.m, U = C.U, S = C.S;
    if (!cam || !car) { m.visible = false; S.geo.setDrawRange(0, 0); C.at = null; C.n = 0; return; }   // (no camera: the world test's pose, nothing drawn)
    const at = typeof Render !== 'undefined' && Render.atmos || {}, sh = pick(O.gostota == null ? 0.35 : O.gostota, seasonNow(out)), dt = clamp(t - C.last, 0, 0.1); C.last = t;
    const rain = clamp(race ? +race.rain || 0 : 0, 0, 1); C.rain = !C.at ? rain : C.rain + clamp(rain - C.rain, -dt * 0.25, dt * 0.25);
    const day = DAY[at.tod] || 1, noc = at.tod === 'night' ? 0.25 : 1; C.day = !C.at ? day : C.day + clamp(day - C.day, -dt * 0.02, dt * 0.02); C.noc = !C.at ? noc : C.noc + clamp(noc - C.noc, -dt * 0.1, dt * 0.1);   // (the time of day moves on in a race: its name changes at once, the cover and the shade in some seconds)
    if (!(sh > 0)) { m.visible = false; return; }
    const share = Math.min(0.9, sh * C.day * (1 + 0.6 * C.rain) + 0.08 * C.rain), w = O.veter || [3.2, -2.5], k = U.uK.value, o = U.uO.value, f = U.uF.value, r = U.uR.value;
    const wx = -(w[0] * r.x + w[1] * r.y) / D1, wz = -(w[1] * r.x - w[0] * r.y) / D1;
    o.set(fr(t * wx), fr(t * wz), fr(-t * w[0] * 0.62 / D2 + t * 0.0011), fr(-t * w[1] * 0.62 / D2 - t * 0.0008));
    k.x = thr(share); f.x = car.x - S.ox; f.y = car.z - S.oz; U.uC.value.z = 0.24 * (1 - C.rain) * C.noc;
    const a = C.at; if (!a || (car.x - a[0]) * (car.x - a[0]) + (car.z - a[1]) * (car.z - a[1]) > STEP * STEP) {
      C.at = [car.x, car.z]; const ix = S.geo.index, b = ix.array, R = SHOW * SHOW, q = S.QC, Q = S.Q; let n = 0;
      for (let i = 0, e = q.length; i < e; i += 2) { const dx = q[i] - car.x, dz = q[i + 1] - car.z; if (dx * dx + dz * dz > R || n + 6 > b.length) continue; const p = i * 3; b[n] = Q[p]; b[n + 1] = Q[p + 1]; b[n + 2] = Q[p + 2]; b[n + 3] = Q[p + 3]; b[n + 4] = Q[p + 4]; b[n + 5] = Q[p + 5]; n += 6; }
      ix.updateRange.offset = 0; ix.updateRange.count = n; ix.needsUpdate = true; S.geo.setDrawRange(0, n); C.n = n;
    }
    m.visible = C.n > 0;
  }

  /* ------------------------------------------------------------------- snow -------------------------------------------------------------
     On the ground's own material (no draw more): above the season's snow line (`sneg.poleti`, `sneg.jeseni`: m above the sea, where half
     of a north face is white) and in the old patches a source shows (`sneg.zaplate`: x, z, radius in m). By the measured autumn's first
     snow (Sentinel-2, Bâlea): the flat keeps it some 120 m higher than a north face, a south face not at all for hundreds of metres; the
     steeper the less, a rock wall stays bare; the edge is torn by the same noise as the clouds. The winter's snow is js/world-sneg.js's and the worlds' own. */
  const FRESH = [0.98, 1.0, 1.04], OLD = [0.86, 0.87, 0.9], ZN = 16, NONE = 3e4;   // (new snow, last winter's; at most so many patches; a line that no ground reaches)
  const NVD = 'varying vec3 vViP;\nvarying vec3 vViN;\n', NVB = '  vViP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vViN = ( vec4( transformedNormal, 0.0 ) * viewMatrix ).xyz;\n';
  const nfs = (n) => [
    'if ( viOn > 0.5 ) { vec3 viN = normalize( vViN ); vec2 viQ = vViP.xz;',   // (a season without snow costs nothing)
    '  vec4 viM = texture2D( viT, viQ / 149.0 + 0.17 ), viG = texture2D( viT, viQ / 9.7 ); float viA = viM.a, viB = viM.r, viE = viG.r, viF = viG.a;',
    '  float viS = smoothstep( - uViL.w, uViL.w, vViP.y + uViL.x - uViL.y - uViL.z * ( 120.0 + 300.0 * viN.z + 900.0 * max( viN.z, 0.0 ) ) - 520.0 * max( 0.74 - viN.y, 0.0 ) + ( viA - 0.5 ) * 110.0 + ( viB - 0.5 ) * 110.0 + ( viE - 0.5 ) * 62.0 );',
    '  viS = smoothstep( 0.0, 1.0, viS * 1.7 - 0.7 * viF ) * smoothstep( 0.26, 0.42, viN.y ); vec3 viC = vec3( ' + FRESH.map(v => v.toFixed(2)).join(', ') + ' );',
    n ? '  float viO = 0.0; for ( int i = 0; i < ' + n + '; i ++ ) viO = max( viO, 1.0 - smoothstep( 0.78, 0.9, length( viQ - uViZ[ i ].xy ) / uViZ[ i ].z + ( viB - 0.5 ) * 0.7 + ( viE - 0.5 ) * 0.22 ) );\n' +
      '  viC = mix( viC, vec3( ' + OLD.map(v => v.toFixed(2)).join(', ') + ' ) * ( 0.93 + 0.1 * viB ), viO ); viS = max( viS, viO );' : '',
    '  diffuseColor.rgb = mix( diffuseColor.rgb, viC * ( 0.95 + 0.06 * viE ), viS * 0.96 );',
    '  VI_REST }\n'].join('\n');
  function coat(m, U, n) {   // on top of what the material's shader has already
    const prev = m.onBeforeCompile, key = 'visina' + n + '|' + m.customProgramCacheKey(), at = '#include <specularmap_fragment>';
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      const vs = sh.vertexShader, end = vs.lastIndexOf('}');
      if (!sh.fragmentShader.includes(at) || end < 0 || !vs.includes('#include <defaultnormal_vertex>')) return;
      Object.assign(sh.uniforms, U);
      sh.vertexShader = vs.slice(0, end).replace('#include <common>', '#include <common>\n' + NVD) + NVB + vs.slice(end);
      const pk = /float pkE = /.test(sh.fragmentShader) ? 'pkE *= 1.0 - 0.8 * viS; pkW = max( pkW, viS );' : '';   // (js/world-pikes.js's ground: smoother, and it sparkles)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NVD + 'uniform sampler2D viT;\nuniform float viOn;\nuniform vec4 uViL;\n' + (n ? 'uniform vec3 uViZ[ ' + n + ' ];\n' : ''))
        .replace(at, nfs(n).replace('VI_REST', pk) + at);
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  }
  function snow(out, W, base, id0, tex) {   // null: none in any season
    const by = (k) => { const l = W[SEASON[k]], z = W.zaplate, Z = (Array.isArray(z) ? k === 'summer' && z : z && z[SEASON[k]]) || []; return { line: typeof l === 'number' ? l : NONE, Z: Z.slice(0, ZN) }; };
    const S = { by: { summer: by('summer'), autumn: by('autumn') }, sea: null, n: 0, U: null, mats: [] }, A = [S.by.summer, S.by.autumn];
    if (!out.ground || A.every(a => a.line === NONE && !a.Z.length)) return null;
    out.ground.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.isMeshLambertMaterial && m.id > id0 && !S.mats.includes(m)) S.mats.push(m); });
    if (!S.mats.length) return null;   // (only this build's own materials: one that other tracks use too would carry the snow to them)
    S.n = Math.max(A[0].Z.length, A[1].Z.length);
    S.U = { viT: { value: tex() }, viOn: { value: 0 }, uViL: { value: new THREE.Vector4(base, NONE, W.lega == null ? 1 : W.lega, W.mehko || 24) } };
    if (S.n) S.U.uViZ = { value: Array.from({ length: S.n }, () => new THREE.Vector3()) };
    for (const m of S.mats) coat(m, S.U, S.n);
    lie(S, out); return S;
  }
  function lie(S, out) {   // the season's line and patches (the season may change on a living world: Render.setAtmos)
    const sea = seasonNow(out); if (S.sea === sea) return; S.sea = sea;
    const A = S.by[sea]; S.U.uViL.value.y = A ? A.line : NONE; S.U.viOn.value = A && (A.line < NONE || A.Z.length) ? 1 : 0;
    for (let i = 0; i < S.n; i++) { const q = A && A.Z[i]; S.U.uViZ.value[i].set(q ? q[0] : 0, q ? q[1] : 0, q ? q[2] : 0.01); }
  }
  function add(out, T, opts, id0) {
    const V = T.def.visina, D = T.def.dem, tier = opts && opts.tier; if (!out.ownTex) out.ownTex = [];
    const base = V.base != null ? V.base : D && D.base != null ? D.base : T.def.alt ? T.def.alt[0] - T.hy[Math.round((T.startS || 0) / T.ds)] : 0;
    let tx = null; const tex = () => tx || (tx = noiseTex(out));   // (one texture for both)
    const X = { base, oblaki: V.oblaki && out.groundH && tier !== 0 ? clouds(T, out, V, base, tier == null ? 2 : tier, tex) : null, sneg: V.sneg ? snow(out, V.sneg, base, id0, tex) : null };
    out.dyn.visina = X;
    const prev = out.dyn.ext;
    out.dyn.ext = function (t, car, cam, race) { if (prev) prev.apply(this, arguments); if (X.sneg) lie(X.sneg, out); if (X.oblaki) step(X.oblaki, V, out, t, car, cam, race); };
  }

  // (a build in steps starts in World.begin: this build's materials are numbered after the mark set there)
  const entry = (track) => { const d = track && track.def; return d && !d.test && !d.pending && d.visina || null; }, MARK = new WeakMap();
  const mark = (track) => { const V = entry(track); if (V && V.sneg) MARK.set(track, new THREE.Material().id); };
  const build = World.build, begin = World.begin;
  if (begin) World.begin = function (scene, track) { mark(track); return begin.apply(this, arguments); };
  World.build = function (scene, track, tex, opts) {
    const V = entry(track); if (V && !MARK.has(track)) mark(track);
    const o = build.apply(this, arguments);
    if (V && o && o.root && o.dyn) { try { add(o, track, opts, MARK.get(track)); } catch (e) { if (typeof console !== 'undefined') console.warn('visina', e); } }
    if (V) MARK.delete(track);
    return o;
  };
})();
