/* =========================================================================
   WORLD: clouds and snow high up, for the tracks that climb a mountain (`visina` in js/tracks/<id>.js; how to write it, the sources and
   the values: docs/realizem.md, »Oblaki in sneg v višinah«). On ONE stretch of the road's upper part a cloud hangs on the slope: soft white
   scraps drift over the ground and over the road itself, before the stretch and after it there is none. The ground above the season's real
   snow line, or the old patches a source shows, lies under snow. The looks only: no physics, no fog. A track without the entry, a test and a
   pending one: World.build's own result, nothing added, nothing read.

   The cloud is the one of Pikes Peak (pkCloudRidge, js/world-pikes.js): two blankets, 3.5 and 9 m over the ground, thickest in the middle of
   the stretch, soft at both ends, gone 78 m from the road, far below it and high above it. Here they are ONE mesh (one draw): a sheet over the
   ground without its folds (8 m cells, 4 m where two pieces of the road lie close; never under the road, `dvig` over it) for the lower blanket;
   the upper one is looked up 5.5 m higher along the line of sight. On a cliff the sheet lies level, like a cloud, and does not hang down the
   wall; of hairpins one above the other each has its own level, and where two meet the sheet is thin. Nothing lies over the pieces of the road
   before and after the stretch; `luknje` keeps it off a house, `gostota` makes it thinner (under 1) or, on pale ground, thicker (to 1.6). The
   light is the scene's own (the sun, the sky, the fog: found by drawing), so the dusk, the night and the rain come by themselves. The noise is each track's own texture (out.ownTex: gone with the track). NIZKA (tier 0) has no clouds at all: measured there, a
   sheet made a picture 9 to 46 % slower without a graphics chip. The snow stays.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.build || typeof THREE === 'undefined') return;
  const REACH = 78, LIFT = 3.5, UPPER = 5.5, FALL = 0.32, SHELF = 6;   // (m: how far from the road the cloud goes; the lower blanket over the ground; the upper one over the lower; the steepest it gets; a road this much higher or lower is another shelf)
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, fr = (v) => v - Math.floor(v);
  const sst = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const SEASON = { summer: 'poleti', autumn: 'jeseni', winter: 'pozimi' };
  const pick = (v, s) => v == null ? null : typeof v === 'object' && !Array.isArray(v) && ('poleti' in v || 'jeseni' in v || 'pozimi' in v) ? (v[SEASON[s]] == null ? null : v[SEASON[s]]) : v;
  const seasonNow = (out) => out.forceSeason ? out.forceSeason : out.ownSeason && out.season ? out.season : typeof Render !== 'undefined' && Render.atmos ? Render.atmos.season : 'summer';

  /* ---- the noise: 256 x 256, repeating; r (and g, b) the scraps, every value as often as any other, a another, coarser noise, spread the same way ---- */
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
    const o = new Uint8Array(N * 4); for (let k = 0; k < N; k++) { o[k * 4] = o[k * 4 + 1] = o[k * 4 + 2] = Math.round(r[k] * 255); o[k * 4 + 3] = Math.round(m[k] * 255); }
    return (BYTES = o);
  }
  function noiseTex(out) {
    const t = new THREE.DataTexture(bytes(), 256, 256, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    out.ownTex.push(t); return t;
  }

  // a piece of the road at x, y, z in the cells round it. First: the way to the nearest piece (squared) and its height. Then, with these: W, WY the heights of
  // the pieces on the same shelf, the nearer the more, and D2 the way to the nearest piece of another shelf (the next hairpin, a wall higher up or lower down)
  function near(M, x, y, z, then) {
    const { cell, nx, nz, x0, z0, rc, D, RY, D2, W, WY } = M, ci = Math.round((x - x0) / cell), cj = Math.round((z - z0) / cell), c0 = Math.max(0, ci - rc), c1 = Math.min(nx - 1, ci + rc), j1 = Math.min(nz - 1, cj + rc);
    for (let j = Math.max(0, cj - rc); j <= j1; j++) {
      const dz = z0 + j * cell - z, dz2 = dz * dz;
      for (let c = c0, k = j * nx + c0; c <= c1; c++, k++) {
        const dx = x0 + c * cell - x, d = dx * dx + dz2;
        if (!then) { if (d < D[k]) { D[k] = d; RY[k] = y; } } else if (Math.abs(y - RY[k]) < SHELF) { const w = 1 / ((d + 40) * (d + 40)); W[k] += w; WY[k] += w * y; } else if (d < D2[k]) D2[k] = d;
      }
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

  // the same over the eight cells round it, without the ones of another shelf
  function soft(F, nx, nz) {
    const o = new Float32Array(nx * nz);
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      let s = 0, n = 0; for (let b = Math.max(0, j - 1); b <= Math.min(nz - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(nx - 1, i + 1); a++) { const v = F[b * nx + a]; if (Math.abs(v - F[k]) < 5) { s += v; n++; } }
      o[k] = n ? s / n : NaN;
    }
    return o;
  }

  /* ---- the sheet: over the slope and the road along one stretch of it, O.pas = [from, to] in m from the start line ---- */
  function sheet(T, out, O) {
    const n = T.N, ds = T.ds, s0 = T.startS || 0, gH = out.groundH, B = out.bounds, a = O.pas[0], b = O.pas[1], L = b - a, R = Math.min(110, L * 0.22);
    const along = (m) => sst(a, a + R, m) * (1 - sst(b - R, b, m)) * (0.7 + 0.3 * Math.exp(-(((m - (a + b) / 2) / (L * 0.235)) ** 2)));
    const A = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;   // (the stretch every 4 m: x, y, z, how much of the cloud)
    for (let i = Math.ceil((s0 + a) / ds), st = Math.max(1, Math.round(4 / ds)); i * ds < s0 + b; i += st) {
      if (T.open && (i < 0 || i >= n)) continue; const p = ((i % n) + n) % n, x = T.px[p], z = T.pz[p], w = along(i * ds - s0); if (w < 0.01) continue;
      A.push(x, T.hy[p], z, w); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    if (!A.length) return null;
    // 8 m cells; 4 m ones where another shelf of the road runs right beside the stretch (hairpins one above another)
    const P0 = []; for (let i = 0, st = Math.max(1, Math.round(6 / ds)); i < n; i += st) P0.push(i);
    let cell = 8; for (let q = 0; q < A.length && cell > 4; q += 4) for (const i of P0) if (Math.abs(T.px[i] - A[q]) < 24 && Math.abs(T.pz[i] - A[q + 2]) < 24 && Math.abs(T.hy[i] - A[q + 1]) >= SHELF) { cell = 4; break; }
    const far = REACH + 24, far2 = far * far, O2 = [];   // (and the rest of the road round it)
    for (const i of P0) { const x = T.px[i], z = T.pz[i], m = i * ds - s0, c = T.open ? m : ((m % T.len) + T.len) % T.len; if ((c < a || c > b) && x > x0 - 2 * far && x < x1 + 2 * far && z > z0 - 2 * far && z < z1 + 2 * far) O2.push(x, z); }
    x0 = Math.floor((x0 - far) / cell) * cell; z0 = Math.floor((z0 - far) / cell) * cell;
    const nx = Math.ceil((x1 + far - x0) / cell) + 1, nz = Math.ceil((z1 + far - z0) / cell) + 1, NN = nx * nz, r = Math.round(16 / cell);
    const D = new Float32Array(NN).fill(1e9), RY = new Float32Array(NN), D2 = new Float32Array(NN).fill(1e9), W = new Float64Array(NN), WY = new Float64Array(NN), G = new Float32Array(NN).fill(NaN);
    const M = { cell, nx, nz, x0, z0, rc: Math.ceil(far / cell), D, RY, D2, W, WY };
    for (const then of [false, true]) for (const i of P0) near(M, T.px[i], T.hy[i], T.pz[i], then);
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      const x = x0 + i * cell, z = z0 + j * cell; if (D[k] > far2 || B && (x < B.minX || x > B.maxX || z < B.minZ || z > B.maxZ)) continue;
      let q = 0; while (q < A.length && (A[q] - x) * (A[q] - x) + (A[q + 2] - z) * (A[q + 2] - z) > far2) q += 4; if (q >= A.length) continue;
      const y = gH(x, z); if (isFinite(y)) G[k] = y;
    }
    // the lower blanket: the ground without its folds (two box means of 40 m), but from the road's edge on never steeper than FALL up or down: on a cliff the
    // cloud lies level, goes into the rock above the road and hangs over the drop below it. Each shelf of the road has its own, soft to nothing half way to the next one
    const lift = O.dvig || LIFT, F = mean(mean(G, G, nx, nz, r), G, nx, nz, r);
    for (let k = 0; k < NN; k++) if (G[k] === G[k]) { const y = WY[k] / W[k], f = FALL * Math.max(0, Math.sqrt(D[k]) - 10); F[k] = clamp(Math.max(F[k], G[k] - lift * 0.3), y - f, y + f) + lift; }
    const H = soft(F, nx, nz), E = new Float32Array(NN), Y = new Float32Array(NN), at = (i, j, y) => { const v = i < 0 || j < 0 || i >= nx || j >= nz ? NaN : H[j * nx + i]; return Math.abs(v - y) < 5 ? v : y; };
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      if (G[k] !== G[k]) continue; const x = x0 + i * cell, z = z0 + j * cell, y = H[k]; let e = 0, d1 = 1e9, d2 = 1e9;
      for (let q = 0; q < A.length; q += 4) { const d = Math.hypot(A[q] - x, A[q + 2] - z); if (d < d1) d1 = d; if (d < REACH && A[q + 3] > e) e = Math.max(e, A[q + 3] * (1 - sst(38, REACH, d)) * sst(-45, -18, y - lift - A[q + 1]) * (1 - sst(30, 60, y - lift - A[q + 1]))); }
      for (const q of O.luknje || []) e *= sst(q[2], q[2] + 12, Math.hypot(q[0] - x, q[1] - z));   // (a house the cloud would cut)
      if (!e) continue;
      for (let q = 0; q < O2.length; q += 2) { const d = Math.hypot(O2[q] - x, O2[q + 1] - z); if (d < d2) d2 = d; }
      e *= sst(0.15, 0.75, (d2 + 4) / (d1 + d2 + 4));   // (none over the road before the stretch and after it: the next hairpins)
      E[k] = e * sst(0, 5, (Math.sqrt(D2[k]) - Math.sqrt(D[k])) / 2) * (1 - sst(0.9, 1.8, Math.hypot(at(i + 1, j, y) - at(i - 1, j, y), at(i, j + 1, y) - at(i, j - 1, y)) / (2 * cell)));   // (none on a steep face)
      Y[k] = clamp(y - (D[k] < 170 && RY[k] > G[k] ? RY[k] : G[k]), -12, 24);   // (over the ground or over the bridge)
    }
    const vi = new Map(), P = [], Nn = [], EA = [], Q = [], ox = Math.round(x0 + nx * cell / 2), oz = Math.round(z0 + nz * cell / 2);
    const vtx = (k, y) => {   // (y: the height of the next shelf's cloud. There the corner has none of it, so that one fades out over the cell and does not end in an edge)
      const own = Math.abs(y - H[k]) < 5, id = own ? k : k + (y > H[k] ? NN : 2 * NN); if (vi.has(id)) return vi.get(id);
      const i = k % nx, j = (k - i) / nx, h = own ? H[k] : y, u = at(i - 1, j, h) - at(i + 1, j, h), v = at(i, j - 1, h) - at(i, j + 1, h), l = 1 / Math.hypot(u, 2 * cell, v);
      P.push(x0 + i * cell - ox, h, z0 + j * cell - oz); Nn.push(u * l, 2 * cell * l, v * l); EA.push(own ? E[k] : 0, own ? Y[k] : clamp(h - G[k], -12, 24));
      vi.set(id, P.length / 3 - 1); return P.length / 3 - 1;
    };
    const quad = (C, y) => { const V = C.map(k => vtx(k, y == null ? H[k] : Math.abs(H[k] - y) < 5 ? H[k] : y)); Q.push(V[0], V[2], V[3], V[0], V[3], V[1]); };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const p = j * nx + i, C = [p, p + 1, p + nx, p + nx + 1]; if (C.some(k => G[k] !== G[k])) continue;
      const e = (L) => L.reduce((m, k) => Math.max(m, E[k]), 0), hs = C.map(k => H[k]), top = Math.max(...hs), low = Math.min(...hs); if (e(C) < 0.02) continue;
      if (top - low <= 5) { quad(C); continue; }
      for (const up of [true, false]) { const L = C.filter(k => H[k] > (top + low) / 2 === up); if (e(L) >= 0.02) quad(C, L.reduce((m, k) => m + H[k], 0) / L.length); }   // (two shelves meet here)
    }
    if (!Q.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Nn), 3)); geo.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(EA), 2));
    geo.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(Q) : new Uint16Array(Q), 1)); geo.computeBoundingSphere();
    return { geo, ox, oz };
  }

  const VS = [
    'attribute vec2 aE;', 'varying vec3 vP;', 'varying vec3 vV;', 'varying vec3 vN;', 'varying vec2 vE;', '#include <fog_pars_vertex>',
    'void main() {',
    '  vec4 w = modelMatrix * vec4( position, 1.0 ); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;',
    '  vP = position; vN = normal; vV = cameraPosition - w.xyz; vE = aE;',
    '  #include <fog_vertex>', '}'].join('\n');
  const FS = [
    'uniform sampler2D uT;', 'uniform vec4 uO;', 'uniform vec3 uQ;', 'uniform vec3 uL;', 'uniform vec3 uS;',
    'varying vec3 vP;', 'varying vec3 vV;', 'varying vec3 vN;', 'varying vec2 vE;', '#include <fog_pars_fragment>',
    'void main() {',
    '  vec3 V = normalize( vV ); float s = abs( dot( V, normalize( vN ) ) ), e = min( vE.x * uQ.z, 1.6 );',
    '  float on = min( e, 1.0 ) * smoothstep( 0.2, 3.0, vE.y ) * smoothstep( 0.07, 0.42, s ) * smoothstep( 4.0, 12.0, length( vV ) ); if ( on < 0.01 ) discard;',   // (soft where it meets the ground, where it bends out of sight and just before the lens)
    '  vec2 p = vP.xz, q = p + V.xz / max( s, 0.5 ) * ' + UPPER.toFixed(1) + ';',   // (the same line of sight on the upper blanket)
    '  float a = texture2D( uT, p / 70.0 + uO.xy ).r * 0.65 + texture2D( uT, p / 26.0 + uO.zw ).r * 0.35;',
    '  float b = texture2D( uT, q / 95.0 + uQ.xy ).r * 0.65 + texture2D( uT, q / 26.0 + uO.zw + 0.37 ).r * 0.35;',
    '  float lo = 0.72 - 0.36 * e, hi = 1.04 - 0.14 * e, ca = smoothstep( lo, hi, a ) * on * 0.66, cb = smoothstep( lo, hi, b ) * on * 0.5, al = cb + ca * ( 1.0 - cb );',
    '  if ( al < 0.004 ) discard;',
    '  gl_FragColor = vec4( ( mix( uS, uL, smoothstep( 0.53, 0.98, b ) ) * cb + mix( uS, uL, smoothstep( 0.53, 0.98, a ) ) * ca * ( 1.0 - cb ) ) / al, al );',
    '  #include <fog_fragment>',
    '  gl_FragColor.rgb *= al;', '}'].join('\n');

  function clouds(T, out, V, tex) {
    const S = V.oblaki.pas ? sheet(T, out, V.oblaki) : null; if (!S) return null;
    const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);
    Object.assign(U, { uT: { value: tex() }, uO: { value: new THREE.Vector4() }, uQ: { value: new THREE.Vector3(0, 0, 1) }, uL: { value: new THREE.Color(1, 1, 1) }, uS: { value: new THREE.Color(0.74, 0.77, 0.82) } });
    const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, fog: true, transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(S.geo, mat); m.name = 'visina-oblaki'; m.position.set(S.ox, 0, S.oz); m.updateMatrix(); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.renderOrder = 5; m.visible = false;
    const C = { m, U, on: false, rain: 0, last: 0 };
    m.onBeforeRender = (r, scene, cam) => light(C, scene, cam);
    out.root.add(m); return C;
  }

  // the clouds' colours from the scene's own light (the sun's or the moon's, the sky's, the fog's)
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  function light(C, scene) {
    if (C.scene !== scene || !C.sun) { C.scene = scene; C.sun = C.sky = null; for (const o of scene.children) { if (o.isDirectionalLight && !C.sun) C.sun = o; else if (o.isHemisphereLight && !C.sky) C.sky = o; } }
    const sun = C.sun, sky = C.sky, L = C.U.uL.value, S = C.U.uS.value;
    c1.setRGB(0, 0, 0); if (sun) c1.copy(sun.color).multiplyScalar(0.55 * sun.intensity); c2.setRGB(0.5, 0.55, 0.6); if (sky) c2.copy(sky.color).multiplyScalar(0.6 * sky.intensity);
    L.copy(c1).add(c2); const mx = Math.max(L.r, L.g, L.b, 1e-3); if (mx > 1) L.multiplyScalar(1 / mx);
    const y = L.r * 0.3 + L.g * 0.59 + L.b * 0.11, w = 0.6; L.r += (y * 0.97 - L.r) * w; L.g += (y * 0.98 - L.g) * w; L.b += (y - L.b) * w;   // (white water, only a part of the light's own colour)
    L.r = Math.max(L.r, 0.16); L.g = Math.max(L.g, 0.19); L.b = Math.max(L.b, 0.27);
    S.setRGB(L.r * 0.74, L.g * 0.77, L.b * 0.82);
    if (scene.fog && scene.fog.color) { S.lerp(scene.fog.color, 0.2); L.lerp(scene.fog.color, 0.06 + 0.55 * C.rain); }
  }

  function step(C, V, out, t, car, cam, race) {   // (no camera: the world test's pose, nothing drawn)
    const O = V.oblaki, g = cam && car ? pick(O.gostota == null ? 1 : O.gostota, seasonNow(out)) || 0 : 0; C.m.visible = g > 0; if (!C.m.visible) { C.on = false; return; }
    const rain = clamp(race ? +race.rain || 0 : 0, 0, 1), dt = clamp(t - C.last, 0, 0.1) * 0.25, w = O.veter || [3.2, -2.5]; C.last = t;
    C.rain = C.on ? C.rain + clamp(rain - C.rain, -dt, dt) : rain; C.on = true;
    C.U.uO.value.set(fr(-t * w[0] / 70), fr(-t * w[1] / 70), fr(-t * w[0] * 0.75 / 26), fr(-t * w[1] * 1.24 / 26)); C.U.uQ.value.set(fr(-t * w[0] * 1.28 / 95), fr(-t * w[1] * 1.2 / 95), g);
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
    const X = { base, oblaki: V.oblaki && out.groundH && tier !== 0 ? clouds(T, out, V, tex) : null, sneg: V.sneg ? snow(out, V.sneg, base, id0, tex) : null };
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
