/* =========================================================================
   RENDER — the rivals of a full field (P6, 1. 1. 2027; docs/igra.md, docs/gneca-meritve.md).
   Every rival has his own parts on his car (Core.dressField): 22 cars are 280 thousand points of bodies and 84 wheels, each wheel a draw call
   of the 300. Two things here, and the picture stays the same (but for the rounding of a few pixels at the outlines):
   - the bodies: a body is drawn from its outside only, so its triangles turned away from the camera never show (a third of them and more).
     The body goes to the graphics card with a list of those turned to the camera; the list is made with a margin and again only when the
     camera, as the car sees it, has moved by more than the margin, so none that could show is ever missing. NIZKA draws straight to the
     screen with nothing to soften the outlines, so there the almost edge-on ones stay on the list too (thin below).
   - the wheels: all the rivals' in one draw for every NW wheels. Their points stand side by side in one buffer with the wheel's row beside
     each, the rows (where the wheel is, seen from the camera) go over once a frame. A wheel in another material (a burnt car) or out of
     shape is drawn on its own, as it was.
   Only for the race's own picture: the shadow map, the mirrors and every other camera get the cars whole. The player's car is never touched.
   Render.ext.tekmeci: { on(yes, views, scene, camera, exact (NIZKA)) (js/render.js blobBatch, round the race's picture), hold (true: as it was), n, bodies, wheels, fills, builds }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || !Render.ext.gneca || typeof THREE === 'undefined') return;
  const NW = 48, MIN = 6, GAP = 0.05, FLIP = Math.SQRT2 / 16;   // (wheels in one draw: three vectors each; fewer in the view: on their own; the margin: this part of the distance; a triangle lower than this, in pixels, can turn over on the card: see thin)
  const T = { hold: false, n: 0, bodies: 0, wheels: 0, fills: 0, builds: 0, on };
  const plain = THREE.Object3D.prototype.onBeforeRender, tied = new WeakSet(), lists = new WeakMap(), _m = new THREE.Matrix4(), _c = new THREE.Vector3();
  const _v = new THREE.Vector4(); let views = null, cam = null, exact = false, px = 0;

  function on(yes, vs, scene, camera, ex) {
    if (!yes || T.hold) { views = null; return; }
    views = vs; cam = camera; exact = !!ex; T.n = T.bodies = T.wheels = 0;
    if (!tied.has(scene)) { tied.add(scene); const b = scene.onBeforeRender, a = scene.onAfterRender;   // (every mesh stands where it will be drawn by then)
      scene.onBeforeRender = function (r, s, c) { if (views && c === cam) wheelsOn(r, s); return b.apply(this, arguments); };
      scene.onAfterRender = function (r, s, c) { if (c === cam) wheelsOff(); return a.apply(this, arguments); }; }
    for (const v of vs) { const b = v.body; if (b && !v.car.isPlayer && b.onBeforeRender === plain) { b.onBeforeRender = before; b.onAfterRender = after; } }
    if (!exact && Render.ext.parkirani) Render.ext.parkirani.blizu(tie);   // (the cars parked near by the same way; NIZKA draws them whole)
  }
  const tie = (m) => { if (m.onBeforeRender === plain) { m.onBeforeRender = before; m.onAfterRender = after; } };

  // ---- the bodies: the triangles turned to the camera ----
  function before(r, s, c, g, m) {
    if (!views || c !== cam || (exact && this.userData.sred) || m.side !== THREE.FrontSide || m.wireframe || Array.isArray(this.material)) return;
    px = exact ? r.getCurrentViewport(_v).w / 2 * cam.projectionMatrix.elements[5] / FLIP : 0;
    const q = list(this, g); if (!q) return;
    q.i0 = g.index; q.s0 = g.drawRange.start; q.c0 = g.drawRange.count; q.on = true;
    g.index = q.ix; g.drawRange.start = 0; g.drawRange.count = q.n; T.bodies++; T.n++;
  }
  function after(r, s, c, g) {
    const q = lists.get(this); if (!q || !q.on) return;
    q.on = false; g.index = q.i0; g.drawRange.start = q.s0; g.drawRange.count = q.c0;
  }
  function list(b, g) {
    const p = g.attributes.position, I = g.index; if (!p || p.isInterleavedBufferAttribute || p.itemSize !== 3 || g.morphAttributes.position) return null;
    const a = g.drawRange.start, z = Math.min(I ? I.count : p.count, a + g.drawRange.count), ver = p.version + (I ? I.version : 0);
    let q = lists.get(b); if (!q) { const o = b.userData.sred; lists.set(b, q = { on: false, d: -1, mx: o ? o.x : 0, my: o ? o.y : 0, mz: o ? o.z : 0 }); }   // (mx: its middle, the parked cars' points are the world's)
    if (q.g !== g || q.p !== p || q.src !== I || q.ver !== ver || q.a !== a || q.z !== z) { const n = Render.ext.gneca.planes(q, p, I, a, z) * 3, big = p.count > 65535;   // (each triangle's plane in the car's own frame)
      if (!q.ix || q.ix.count < n || (q.ix.array instanceof Uint32Array) !== big) { q.ix = new THREE.BufferAttribute(big ? new Uint32Array(n) : new Uint16Array(n), 1); q.ix.setUsage(THREE.DynamicDrawUsage); q.up = false; }
      q.g = g; q.p = p; q.src = I; q.ver = ver; q.a = a; q.z = z; q.d = -1; q.thin = null; }
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(b.matrixWorld).invert());
    const x = _c.x - q.cx, y = _c.y - q.cy, w = _c.z - q.cz;
    if (q.d < 0 || !(x * x + y * y + w * w <= q.d * q.d * 0.81) || (px && !(q.px > 0 && q.px <= px))) fill(q, _c.x, _c.y, _c.z);
    return q;
  }
  // NIZKA (nothing softens its picture afterwards): a triangle turned away but almost edge on. The card puts every corner on its grid of pixels (at
  // least 16 steps to a pixel, so each corner moves by up to half a step each way) and one lower than FLIP pixels can turn over there and show at the
  // outline: it stays on the list. By the triangle: one over its height over its longest side, and that side
  function thin(q) {
    const A = q.p.array, I = q.src && q.src.array, H = q.thin = new Float32Array(q.k * 2);
    for (let k = 0; k < q.k; k++) { const o = q.at[k], i = (I ? I[o] : o) * 3, j = (I ? I[o + 1] : o + 1) * 3, l = (I ? I[o + 2] : o + 2) * 3;
      const ux = A[j] - A[i], uy = A[j + 1] - A[i + 1], uz = A[j + 2] - A[i + 2], vx = A[l] - A[i], vy = A[l + 1] - A[i + 1], vz = A[l + 2] - A[i + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const side = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) * (ux - vx) + (uy - vy) * (uy - vy) + (uz - vz) * (uz - vz)));
      H[k * 2] = side / Math.max(1e-10, Math.sqrt(nx * nx + ny * ny + nz * nz)); H[k * 2 + 1] = side; }
    return H;
  }
  function fill(q, x, y, z) {
    const P = q.pl, O = q.at, X = q.ix.array, I = q.src && q.src.array, A = q.p.array, H = px ? q.thin || thin(q) : null; let n = 0;
    q.cx = x; q.cy = y; q.cz = z; q.d = Math.max(0.1, GAP * Math.hypot(x - q.mx, y - q.my, z - q.mz)); q.px = px * 0.9;
    for (let k = 0, i = 0, e = -q.d; k < q.k; k++, i += 4) { const s = P[i] * x + P[i + 1] * y + P[i + 2] * z - P[i + 3], o = O[k];
      if (s <= e) { if (!H) continue;
        const j = (I ? I[o] : o) * 3, u = A[j] - x, v = A[j + 1] - y, w = A[j + 2] - z, far = Math.sqrt(u * u + v * v + w * w) + H[k * 2 + 1] + q.d; if (s <= e - far * far * H[k * 2] / q.px) continue; }
      if (I) { X[n] = I[o]; X[n + 1] = I[o + 1]; X[n + 2] = I[o + 2]; } else { X[n] = o; X[n + 1] = o + 1; X[n + 2] = o + 2; } n += 3; }
    q.n = n; q.ix.needsUpdate = true; if (q.up) { q.ix.updateRange.offset = 0; q.ix.updateRange.count = n; } q.up = true; T.fills++;
  }

  // ---- the wheels: NW in one draw ----
  const B = [], slots = new Map(), hid = [], L = [], _f = new THREE.Frustum(); let src = null, cap = NW;
  const rim = (m) => !!m && m.type === 'MeshPhongMaterial' && m.side === THREE.FrontSide && !m.transparent && m.customProgramCacheKey() === 'wheelRim';
  const F3 = (a, n) => a && a.array instanceof Float32Array && !a.isInterleavedBufferAttribute && a.itemSize === 3 && a.count === n;
  const fits = (w) => { const g = w.geometry, A = g.attributes, n = A.position ? A.position.count : 0; return w.isMesh && !w.isInstancedMesh && !w.isSkinnedMesh && !w.castShadow && !w.receiveShadow && n > 0 && F3(A.position, n) && F3(A.normal, n) && F3(A.color, n) && g.drawRange.start === 0 && g.drawRange.count === Infinity; };
  const wheels = (v, f) => { for (let k = 0; k < 3; k++) { const W = k === 0 ? v.wf : k === 1 ? v.wr : v.wm; if (W) for (const w of W) f(w, v); } };
  const shown = (o, scene) => { for (; o; o = o.parent) { if (!o.visible) return false; if (!o.parent) return o === scene; } return false; };
  const age = (g) => g.attributes.position.version + g.attributes.normal.version + g.attributes.color.version + (g.index ? g.index.version : 0);

  function batch(i) {
    if (B[i]) return B[i];
    const U = { value: new Float32Array(cap * 12) }, from = src, m = src.clone();
    m.onBeforeCompile = function (s, r) {
      from.onBeforeCompile(s, r); s.uniforms.tekM = U;
      s.vertexShader = 'attribute float tekI;\nuniform vec4 tekM[' + cap * 3 + '];\n' + s.vertexShader
        .replace('#include <defaultnormal_vertex>', 'int tI = int(tekI + 0.5) * 3;\nvec3 transformedNormal = vec3(dot(tekM[tI].xyz, objectNormal), dot(tekM[tI + 1].xyz, objectNormal), dot(tekM[tI + 2].xyz, objectNormal));')
        .replace('#include <project_vertex>', 'vec4 tP = vec4(transformed, 1.0);\nvec4 mvPosition = vec4(dot(tekM[tI], tP), dot(tekM[tI + 1], tP), dot(tekM[tI + 2], tP), 1.0);\ngl_Position = projectionMatrix * mvPosition;')
        .replace('#include <worldpos_vertex>', '#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined( USE_SHADOWMAP )\n\tvec4 worldPosition = vec4((vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz + cameraPosition, 1.0);\n#endif');
    };
    m.customProgramCacheKey = () => 'tekmeci' + cap + from.customProgramCacheKey();
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); mesh.name = 'tekmeci-kolesa'; mesh.visible = false; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    return B[i] = { mesh, m, U, ver: src.version, now: [], was: [] };
  }
  // one wheel's points into its place in the buffer; a mirrored one (the car's left side) mirrored here, its triangles the other way round
  function write(s, w) {
    const g = w.geometry, A = g.attributes, n = A.position.count, G = s.b.mesh.geometry.attributes, X = g.index, N = X ? X.count : n, I = s.I = new Uint32Array(N), k = s.k * 3;
    G.position.array.set(A.position.array, k); G.normal.array.set(A.normal.array, k); G.color.array.set(A.color.array, k);
    if (s.sg < 0) for (let i = k + 2, e = k + n * 3; i < e; i += 3) { G.position.array[i] *= -1; G.normal.array[i] *= -1; }
    for (let i = 0; i < N; i++) I[i] = s.k + (X ? X.array[i] : i);
    if (s.sg < 0) for (let i = 0; i + 2 < N; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
    s.g = g; s.ver = age(g); s.fresh = true;
  }
  function build() {
    T.builds++; slots.clear(); for (const b of B) { b.now.length = b.was.length = 0; b.fresh = true; b.on = false; }
    const all = [], M = new Map(); for (const v of views) if (!v.car.isPlayer) wheels(v, (w) => { if (rim(w.material) && fits(w)) { all.push(w); M.set(w.material, (M.get(w.material) || 0) + 1); } });
    let best = null; for (const [m, n] of M) if (!best || n > M.get(best)) best = m;
    if (!best) return; if (best !== src) { for (const b of B) { if (b.mesh.parent) b.mesh.parent.remove(b.mesh); b.mesh.geometry.dispose(); b.m.dispose(); } B.length = 0; src = best; }
    World.api.ownRnd(() => {
      for (let i = 0, j = 0; i < all.length; i += cap, j++) {
        const W = all.slice(i, i + cap), b = batch(j), geo = new THREE.BufferGeometry(); let nv = 0, ni = 0;
        for (const w of W) { const g = w.geometry, n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n; }
        for (const k of ['position', 'normal', 'color']) geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
        const R = new Float32Array(nv); geo.setAttribute('tekI', new THREE.BufferAttribute(R, 1)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(ni + 3), 1));
        b.mesh.geometry.dispose(); b.mesh.geometry = geo; b.on = true; let k = 0;
        W.forEach((w, row) => { const n = w.geometry.attributes.position.count, s = { b, row, k, n, ni: w.geometry.index ? w.geometry.index.count : n, sg: w.matrixWorld.determinant() < 0 ? -1 : 1 }; R.fill(row, k, k + n); write(s, w); slots.set(w, s); k += n; });
      }
    });
  }
  // the wheel's rows: the car's place seen from the camera; false: out of shape (squashed), so on its own
  function rows(s, w, V) {
    const e = _m.multiplyMatrices(V, w.matrixWorld).elements, z = s.sg, u = s.b.U.value, o = s.row * 12;
    if (Math.abs(e[0] * e[0] + e[1] * e[1] + e[2] * e[2] - 1) > 1e-4 || Math.abs(e[4] * e[4] + e[5] * e[5] + e[6] * e[6] - 1) > 1e-4 || Math.abs(e[8] * e[8] + e[9] * e[9] + e[10] * e[10] - 1) > 1e-4) return false;
    if (Math.abs(e[0] * e[4] + e[1] * e[5] + e[2] * e[6]) > 1e-4 || (e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5])) * z < 0.99) return false;
    u[o] = e[0]; u[o + 1] = e[4]; u[o + 2] = e[8] * z; u[o + 3] = e[12]; u[o + 4] = e[1]; u[o + 5] = e[5]; u[o + 6] = e[9] * z; u[o + 7] = e[13]; u[o + 8] = e[2]; u[o + 9] = e[6]; u[o + 10] = e[10] * z; u[o + 11] = e[14];
    return true;
  }
  function wheelsOn(r, scene) {
    if (hid.length) wheelsOff(); if (views.length < 3) return;
    if (!B.length) { cap = Math.min(NW, Math.floor((r.capabilities.maxVertexUniforms - 64) / 3)); if (cap < 8) return; }
    _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); L.length = 0; let stale = false, other = 0;
    for (const v of views) { if (v.car.isPlayer) continue; const V = shown(v.grp, scene);
      wheels(v, (w) => { const own = w.material !== src; if ((own && !rim(w.material)) || !fits(w)) return; if (own) { other++; return; } other--;
        if (!V || !w.visible || !w.layers.test(cam.layers) || (w.parent !== v.grp && !shown(w, scene)) || (w.frustumCulled && !_f.intersectsObject(w))) return;
        const s = slots.get(w), g = w.geometry; if (!s || ((s.g !== g || s.ver !== age(g)) && (g.attributes.position.count !== s.n || (g.index ? g.index.count : s.n) !== s.ni))) stale = true; L.push(w); }); }
    if (other > 0) { build(); return; }   // (the first picture, or the wheels' material is a new one: on their own this once)
    if (stale) build(); if (!B.length) return;
    for (const b of B) b.now.length = 0;
    if (L.length >= MIN) for (const w of L) { const s = slots.get(w); if (!s || !rows(s, w, cam.matrixWorldInverse)) continue;
      if (s.g !== w.geometry || s.ver !== age(w.geometry)) { write(s, w); const A = s.b.mesh.geometry.attributes; A.position.needsUpdate = A.normal.needsUpdate = A.color.needsUpdate = true; s.b.was.length = 0; }   // (other tyres on: written over in their place)
      s.b.now.push(s); hid.push(w, w.layers.mask); w.layers.mask = 0; T.wheels++; T.n++; }
    for (let i = 0; i < B.length; i++) { const b = B[i], N = b.now; if (!b.on || (!N.length && i)) continue;   // (the first is drawn with no wheel in the view too, one empty triangle: its shader is ready whenever a rival comes by)
      const X = b.mesh.geometry.index; let same = !b.fresh && N.length === b.was.length, c = 0; for (let j = 0; same && j < N.length; j++) same = b.was[j] === N[j];
      if (!same) { if (N.length) for (const s of N) { X.array.set(s.I, c); c += s.I.length; } else { X.array[0] = X.array[1] = X.array[2] = 0; c = 3; }
        X.needsUpdate = true; if (!b.fresh) { X.updateRange.offset = 0; X.updateRange.count = c; } b.mesh.geometry.setDrawRange(0, c); b.was = N.slice(); b.fresh = false; }
      const m = b.m; m.envMap = src.envMap; m.reflectivity = src.reflectivity; m.combine = src.combine; m.shininess = src.shininess; m.color.copy(src.color); m.specular.copy(src.specular); m.emissive.copy(src.emissive); m.emissiveIntensity = src.emissiveIntensity;
      if (b.ver !== src.version) { b.ver = src.version; m.needsUpdate = true; }
      if (b.mesh.parent !== scene) scene.add(b.mesh); b.mesh.visible = true; }
  }
  function wheelsOff() { for (let i = 0; i < hid.length; i += 2) hid[i].layers.mask = hid[i + 1]; hid.length = 0; for (const b of B) b.mesh.visible = false; }
  Render.ext.tekmeci = T;
})();
