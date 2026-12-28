// The tracks a car leaves beside the road (26. 12.): every wheel that rolls off the road lays one, on every track, the player's and the others'. Grass
// is pressed flat and shows the earth, sand is a furrow with the sand pushed up on both sides, gravel and earth a paler rut, snow a pressed one.
// Drawing only: the race reads nothing here, and nothing draws from Math.random (a seeded race counts the renderer's calls). One mesh and one draw
// call for all the cars: a ring of quads whose shader lightens or darkens what is already drawn under it, so the ground's own light is on it by day,
// at night and in the headlights. The ground under a wheel comes from js/vzmetenje.js (spot), the hook is in js/render.js (updateCars).
const SlediTal = (function () {
  'use strict';
  const MAX = 7000, STEP = 1.1, LIFT = 0.04, HALF = 0.46, W = 128, ROW = 32, ROWS = 8, TL = 3.6, LAP = TL * 30, GRID = 0.5;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sst = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hump = (a, m, w) => { const t = clamp(1 - Math.abs(a - m) / w, 0, 1); return t * t * (3 - 2 * t); };
  function gen(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function own(fn) { const r = Math.random; Math.random = gen(77); try { return fn(); } finally { Math.random = r; } }   // (three.js names its objects with it)

  // ---- the picture: a row for a ground (0 green grass, 1 sand, 2 gravel and earth, 3 snow, 4 dry grass and pale earth), along the track to the right, across it upwards. Red, green
  // and blue: how much the colour under it changes (128: not at all), alpha: which way the ground leans across the track, for the sun
  function paint() {
    const D = new Uint8Array(W * ROW * ROWS * 4).fill(128), r = gen(2612), px = 2 * HALF / ROW;
    const noise = (nu, nv) => {   // (smooth, -1 .. 1, whole along the track)
      const g = new Float32Array(nu * (nv + 1)); for (let i = 0; i < g.length; i++) g[i] = r() * 2 - 1;
      return (u, v) => { const x = u * nu, y = v * nv, i = Math.floor(x), j = Math.min(nv - 1, Math.floor(y)), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), p = i % nu, q = (i + 1) % nu;
        return (g[j * nu + p] * (1 - s) + g[j * nu + q] * s) * (1 - t) + (g[(j + 1) * nu + p] * (1 - s) + g[(j + 1) * nu + q] * s) * t; };
    };
    for (let k = 0; k < 5; k++) {
      const lumps = noise(24, 7), fine = noise(64, 14), streak = noise(9, 20), patch = noise(8, 3), edge = noise(18, 2), h = new Float32Array(W * ROW), c = new Float32Array(W * ROW * 3);
      for (let j = 0; j < ROW; j++) for (let i = 0; i < W; i++) {
        const u = (i + 0.5) / W, v = (j + 0.5) / ROW, o = j * W + i, s = Math.abs(2 * v - 1), a = s + 0.05 * edge(u, v), f = fine(u, v), l = lumps(u, v), t = streak(u, v), out = 1 - sst(0.78, 0.94, s);
        let R, G, B, H;
        if (k === 0 || k === 4) {
          const core = 1 - sst(0.36, 0.54, a), p = sst(0.05, 0.6, patch(u, v) + 0.4 * l + 0.25) * (1 - sst(0.2, 0.44, a)), rim = hump(a, 0.56, 0.16);
          R = core * (-0.02 + 0.10 * t) + 0.08 * p - 0.13 * rim; G = core * (-0.09 + 0.10 * t) - 0.30 * p - 0.15 * rim; B = core * (-0.10 + 0.06 * t) - 0.13 * p - 0.14 * rim; H = 0.030 * (-core + 0.35 * hump(a, 0.66, 0.18));
          if (k === 4) { R = core * (-0.07 + 0.09 * t) - 0.20 * p - 0.10 * rim; G = core * (-0.08 + 0.09 * t) - 0.23 * p - 0.10 * rim; B = core * (-0.10 + 0.07 * t) - 0.25 * p - 0.10 * rim; }   // (what turns green to earth would turn earth pink)
        } else if (k === 1) {
          const core = 1 - sst(0.24, 0.46, a), rim = hump(a, 0.62, 0.26) * (1 + 0.5 * l);
          R = -0.19 * core + 0.09 * rim + 0.05 * f; G = -0.22 * core + 0.09 * rim + 0.05 * f; B = -0.26 * core + 0.08 * rim + 0.05 * f; H = 0.060 * (-core + 0.6 * rim) + 0.004 * core * f;
        } else if (k === 2) {
          const core = 1 - sst(0.28, 0.46, a), rim = hump(a, 0.54, 0.14) * (1 + 0.6 * f);
          R = 0.22 * core * (1 + 0.35 * t) - 0.13 * rim + 0.05 * f; G = 0.21 * core * (1 + 0.35 * t) - 0.13 * rim + 0.05 * f; B = 0.18 * core * (1 + 0.35 * t) - 0.12 * rim + 0.05 * f; H = 0.028 * (-core + 0.45 * hump(a, 0.62, 0.22) * (1 + 0.5 * l));
        } else {
          const core = 1 - sst(0.28, 0.40, a), rim = hump(a, 0.55, 0.18) * (1 + 0.4 * l), tread = Math.sin(u * 2 * Math.PI * 30) * core;
          R = -0.20 * core + 0.05 * rim + 0.03 * tread; G = -0.14 * core + 0.05 * rim + 0.03 * tread; B = -0.06 * core + 0.04 * rim + 0.02 * tread; H = 0.060 * (-core + 0.35 * rim);
        }
        h[o] = H * out; c[o * 3] = R * out; c[o * 3 + 1] = G * out; c[o * 3 + 2] = B * out;
      }
      for (let j = 0; j < ROW; j++) for (let i = 0; i < W; i++) {
        const o = j * W + i, e = j === 0 || j === ROW - 1 ? 0 : -(h[o + W] - h[o - W]) / (2 * px), n = (k * ROW * W + o) * 4;
        for (let m = 0; m < 3; m++) D[n + m] = Math.round(127.5 + 127.5 * clamp(c[o * 3 + m], -1, 1));
        D[n + 3] = Math.round(127.5 + 127.5 * clamp(e, -1, 1));
      }
    }
    return D;
  }

  // ---- the mesh. A quad's four corners: the left and the right one of its start, then of its end (the right is the driver's)
  const VS = 'attribute vec4 aT; varying vec4 vT; varying float vD;\nvoid main() { vT = aT; vec4 p = modelViewMatrix * vec4(position, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }';
  const FS = 'uniform sampler2D uT; uniform vec2 uR; varying vec4 vT; varying float vD;\nvoid main() {\n  vec4 t = (texture2D(uT, vT.xy) * 255.0 - 127.5) / 127.5; float k = vT.z * (1.0 - smoothstep(uR.x, uR.y, vD));\n  gl_FragColor = vec4(0.5 + 0.5 * k * clamp(t.rgb + t.a * vT.w, -1.0, 1.0), 1.0);\n}';   // (blended as 2 x this x what lies there)
  let mesh = null, P = null, A = null, laid = 0, era = 1, lo = 1e9, hi = -1, last = null, cell = null, worn = null;
  function make() {
    const t = new THREE.DataTexture(paint(), W, ROW * ROWS, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    const g = new THREE.BufferGeometry(), ix = new Uint16Array(MAX * 6); P = new Float32Array(MAX * 12); A = new Float32Array(MAX * 16); cell = new Uint16Array(MAX); worn = new Uint8Array(65536);
    for (let i = 0; i < MAX; i++) { const b = i * 4, o = i * 6; ix[o] = b; ix[o + 1] = b + 1; ix[o + 2] = b + 2; ix[o + 3] = b + 1; ix[o + 4] = b + 3; ix[o + 5] = b + 2; }
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aT', new THREE.BufferAttribute(A, 4).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: t }, uR: { value: new THREE.Vector2(70, 150) } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    mesh = new THREE.Mesh(g, m); mesh.name = 'sledi-tal'; mesh.frustumCulled = false; mesh.renderOrder = 1.95; mesh.matrixAutoUpdate = false;   // (just under the rubber marks, render.js Skids)
    mesh.onAfterRender = () => { lo = 1e9; hi = -1; };
  }
  function clear() { laid = 0; era++; lo = 1e9; hi = -1; last = null; if (mesh) { mesh.geometry.setDrawRange(0, 0); worn.fill(0); } }
  function ready() { clear(); if (!mesh) own(make); const s = Render.scene; if (s && mesh.parent !== s) s.add(mesh); }
  function touch(i) {
    if (i < lo) lo = i; if (i > hi) hi = i;
    const a = mesh.geometry.attributes; for (const b of [a.position, a.aT]) { const n = b.itemSize * 4; b.updateRange.offset = lo * n; b.updateRange.count = (hi - lo + 1) * n; b.needsUpdate = true; }
  }
  // one edge of a quad (end 0: its start, 1: its end) across the track at a place: n the right-hand normal, gy the ground's rise along it over the half width
  function edge(i, end, r, x, z, y, nx, nz, gy, s, L, hw) {
    const p = i * 12 + end * 6, a = i * 16 + end * 8, S = r.sun, w = clamp((S[0] * nx + S[2] * nz) / Math.max(0.25, S[1]), -1.5, 1.5) * 0.55;
    P[p] = x - nx * hw; P[p + 1] = y - gy; P[p + 2] = z - nz * hw; P[p + 3] = x + nx * hw; P[p + 4] = y + gy; P[p + 5] = z + nz * hw;
    A[a] = A[a + 4] = L / TL; A[a + 1] = (r.row + 0.03) / ROWS; A[a + 5] = (r.row + 0.97) / ROWS; A[a + 2] = A[a + 6] = s; A[a + 3] = A[a + 7] = w;
  }
  const NOON = [0.4, 0.8, 0.4];
  // a wheel's track goes on to a place on the ground u (Vzmetenje.spot), s: how strongly it shows there. The quad at its end follows the wheel until it is long enough
  function lay(r, u, x, z, s, hw) {
    const y = u.y + LIFT; r.row = r.next;
    if (!r.on) { r.on = true; r.open = false; r.n = -1; r.x = x; r.z = z; r.y = y; r.L = 0; r.s = 0; r.nx = r.nz = 0; return; }
    const dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz); if (d < 0.08) return;
    if (d > 4) { r.on = false; return lay(r, u, x, z, s, hw); }
    const ux = dx / d, uz = dz / d, nx = -uz, nz = ux, gy = (u.gx * nx + u.gz * nz) * hw, cs = r.nx || r.nz ? nx * r.nx + nz * r.nz : 1;
    if (cs < 0.2) { r.on = false; return lay(r, u, x, z, s, hw); }   // (it turned back)
    if (!r.open || laid - r.n > MAX) {   // a new quad, from the last one's end
      const i = laid % MAX; if (laid >= MAX && worn[cell[i]]) worn[cell[i]]--; r.n = laid++; r.open = true;
      if (!r.nx && !r.nz) { r.nx = nx; r.nz = nz; r.gy = gy; r.hw = hw; }
      edge(i, 0, r, r.x, r.z, r.y, r.nx, r.nz, r.gy, r.s, r.L, r.hw);
      const h = (Math.imul(Math.floor(x / GRID), 73856093) ^ Math.imul(Math.floor(z / GRID), 19349663)) >>> 0 & 65535; cell[i] = h; r.w = Math.pow(1 + 0.6 * worn[h], -1.5); if (worn[h] < 255) worn[h]++;   // (over a track that is there already it adds less and less)
      mesh.geometry.setDrawRange(0, Math.min(laid, MAX) * 6);
    }
    const i = r.n % MAX, k = s * r.w; edge(i, 1, r, x, z, y, nx, nz, gy, k, r.L + d, hw); touch(i);
    if (d >= STEP || (d > 0.3 && cs < 0.966)) { r.x = x; r.z = z; r.y = y; r.nx = nx; r.nz = nz; r.gy = gy; r.hw = hw; r.s = k; r.L = (r.L + d) % LAP; r.open = false; }
  }
  const Q = { i: -1 };
  function cut(r) {   // off the ground, back on the road: the track fades out over its last quad
    if (!r || !r.on) return; r.on = false;
    if (r.n < 0 || r.era !== era || laid - r.n > MAX) return;
    const a = (r.n % MAX) * 16; A[a + 10] = A[a + 14] = 0; touch(r.n % MAX);
  }

  // ---- a car, every frame (after js/vzmetenje.js has it on its springs): (x, z, h) where it is drawn, wet how wet the ground is
  function car(v, c, race, x, z, h, dt, wet) {
    const T = race && race.track; if (!T || dt <= 0) return;
    if (T.def.theme === 'pikes' || Vzmetenje.apart(T)) { if (last) clear(); return; }   // (Pikes Peak has its own tracks, render.js pkMarks; a free world its own ground)
    if (race !== last) { clear(); last = race; } if (!mesh || mesh.parent !== Render.scene) { ready(); last = race; }
    if (c === race.player) { const f = Render.scene.fog, far = f ? (f.far || (f.density ? 1.6 / f.density : 200)) : 200; mesh.material.uniforms.uR.value.set(Math.min(70, 0.35 * far), Math.min(150, 0.75 * far)); }
    const R = v.sl || (v.sl = [null, null, null, null]), M = c.m, V = Vzmetenje, up = c.air || c.rl || c.inPit; let ch = 0, sh = 0, tw = 0, sl = 0, hw = 0;
    for (let k = 0; k < 4; k++) {
      const w = c.ws[k]; let r = R[k];
      if (up || w < 2 || w === 4 || w === 7 || w === 8 || (v.wheelOff && v.wheelOff[k])) { if (r && r.on) cut(r); continue; }
      if (!tw) { ch = Math.cos(h); sh = Math.sin(h); tw = M.wid * 0.43; hw = HALF * clamp((M.rw || 0.34) / 0.34, 0.9, 1.8); sl = clamp(((c.latR || 0) - 1) / 3.5, 0, 1); }   // (sl: how much it slides)
      const lx = k < 2 ? M.a : -M.b, lz = k & 1 ? tw : -tw, px = x + lx * ch - lz * sh, pz = z + lx * sh + lz * ch;
      if (w === 3 && T.sandAt && (T.query(px, pz, c.q ? c.q.i : -1, Q), T.sandAt(Q))) { if (r && r.on) cut(r); continue; }   // (real sand: render.js sandRut draws the rut there)
      const u = V.spot(T, c, k, px, pz);
      const s = u.p < 0 || u.hard ? 0 : clamp((u.e - 0.08) / 0.4, 0, 1); if (s <= 0) { if (r && r.on) cut(r); continue; }   // (the gravel road itself is a road)
      if (!r) r = R[k] = { era: 0, on: false, open: false, n: -1, row: 0, next: 0, hw, sun: NOON, x: 0, z: 0, y: 0, nx: 0, nz: 0, gy: 0, s: 0, w: 1, L: 0 };
      if (r.era !== era) { r.era = era; r.on = false; }
      const row = u.p === 0 ? (V.winter ? 3 : u.dry ? 4 : 0) : u.p === 1 || wet > 0.1 ? 1 : 2; if (r.on && row !== r.row) cut(r);
      r.next = row; r.sun = V.sun || NOON; const g = Math.max(sl, c.lock ? 0.7 : 0, k < 2 ? 0 : Math.min(1, c.spin || 0)); lay(r, u, px, pz, (0.82 + 0.18 * g) * s, hw * (1 + 0.3 * g));   // (sliding, locked or spinning it digs deeper and wider)
    }
  }

  const on = (v, k) => { const r = v.sl && v.sl[k]; return !!(r && r.on && r.era === era); };   // is this wheel leaving its track now (then render.js lays no other mark there)
  const api = { car, clear, ready, paint, on, MAX, get mesh() { return mesh; }, get laid() { return laid; } };
  if (typeof Render !== 'undefined' && Render.ext) Render.ext.sledi = api;
  return api;
})();
