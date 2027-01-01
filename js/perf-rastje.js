/* The plants and loose stones by the road, and the far view, drawn only where the camera sees them (VISOKA and SREDNJA; a track asks for it: BY below).
   The builders stand them in chunks some 100 m across, one mesh per kind and chunk, and a chunk with one plant in sight is drawn whole: at the edge of the view, and by the
   sun's shadow, most of what is drawn is never seen. Here every kind (one shape, one material) has one mesh filled before each picture with those of its plants that the camera
   sees, the nearest chunks first, and one for the shadow map with those whose shadow falls into the view. The chunks' own meshes stay where they are, unseen (layers): who is
   within sight, hidden, painted for the season or moved is still theirs to say, and is read from them for each picture. Past BY's lod metres a plant has the lighter shape that
   NIZKA draws past 60 m (js/world-prelaz.js, treeLite: the same lumps with fewer faces; its shadow keeps the full shape). The far view (irFar) is one mesh all round the camera:
   its triangles lie in heaps, and the heaps to the sides and behind are left out of its index, the rest in their old order.
   The picture stays as it was (tests/browser/rastje.test.mjs compares the two). ?rastje=0 turns it off. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.build || !World.api) return;
  const API = World.api, BY = {}, ST = new WeakMap(), HOOKED = new WeakSet(), OBR = THREE.Object3D.prototype.onBeforeRender;
  const PR = { BY, hold: false, of: (w) => (w && ST.get(w.root)) || null, off: typeof location !== 'undefined' && /[?&]rastje=0\b/.test(location.search || '') };
  const WIND = 0.6, PAST = 1, HEAP = 256;   // m a plant may sway out of its ball; m a shadow reaches past its caster's line (js/render.js, CAST_M); the far view's triangles in one heap
  const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _f = new THREE.Frustum(), _v = new THREE.Vector3(), _l = new THREE.Vector3(), SUN = [], PL = [0, 1, 2, 3, 4, 5].map(() => new THREE.Plane());
  const own = (n, s) => new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage);
  // a ball against the planes: -1 out, 0 over an edge, 1 in
  const side = (P, x, y, z, r) => { let o = 1; for (let i = 0; i < P.length; i++) { const q = P[i].normal, d = q.x * x + q.y * y + q.z * z + P[i].constant; if (d < -r) return -1; if (d < r) o = 0; } return o; };

  /* ---- the plants: what may be drawn together (the same points, index, material, shadow material) ---- */
  function kinds(w, pick) {
    const out = [], skip = new Set(); for (const p of w.shadowLo || []) { skip.add(p[0]); skip.add(p[1]); }
    w.root.traverse((m) => {
      if (!m.isInstancedMesh || !m.count || m.layers.mask !== 1 || skip.has(m) || m.children.length || !pick(m)) return;
      const M = m.material, g = m.geometry, A = g.attributes; if (!M || !M.isMaterial || M.transparent || m.onBeforeRender !== OBR) return;
      for (const a in A) if (A[a].isInstancedBufferAttribute) return;   // (spectators and tufts, which carry more, stay as they are)
      const cd = m.customDepthMaterial || null, col = !!m.instanceColor;
      let e = out.find((e) => e.pos === A.position && e.idx === g.index && e.mat === M && e.cd === cd && e.rs === m.receiveShadow && e.ro === m.renderOrder && e.col === col);
      if (!e) out.push(e = { S: [], L: [], pos: A.position, idx: g.index, mat: M, cd, rs: m.receiveShadow, ro: m.renderOrder, col, n: 0, po: !!M.userData.gpO,
        ball: new THREE.Box3().setFromBufferAttribute(A.position).getBoundingSphere(new THREE.Sphere()) });
      const n = m.instanceMatrix.count; e.S.push({ m, n, ver: -1 }); e.n += n;
    });
    return out;
  }
  function leaf(D) {   // js/render-senca.js, leafDepth: its holes lie by the plant's place in its chunk; here gpO carries it
    const M = D.clone(), k = D.customProgramCacheKey() + '|gpO';
    M.onBeforeCompile = (sh, r) => { D.onBeforeCompile.call(D, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 gpO;').split('fract( instanceMatrix[ 3 ].xz * 0.37 )').join('( gpO.xz - 2.0 )'); };
    M.customProgramCacheKey = () => k; return M;
  }
  function place(e, s) {   // a chunk's plants in the world: their matrices, balls, and a ball round them all (again when the chunk's matrices change)
    const m = s.m, I = m.instanceMatrix.array, n = s.n, W = s.W || (s.W = new Float32Array(n * 16)), B = s.B || (s.B = new Float32Array(n * 4)), O = e.po ? s.O || (s.O = new Float32Array(n * 3)) : null, Q = e.ball;
    let x = 0, y = 0, z = 0, r = 0; s.ver = m.instanceMatrix.version; m.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i++) {
      _w.fromArray(I, i * 16).premultiply(m.matrixWorld).toArray(W, i * 16); _l.copy(Q.center).applyMatrix4(_w); const k = i * 4;
      B[k] = _l.x; B[k + 1] = _l.y; B[k + 2] = _l.z; B[k + 3] = Q.radius * _w.getMaxScaleOnAxis() + WIND; x += _l.x; y += _l.y; z += _l.z;
      if (O) for (let c = 0; c < 3; c++) { const t = I[i * 16 + 12 + c] * 0.37; O[i * 3 + c] = 2 + t - Math.floor(t); }   // (2 and more: an absent attribute reads 0 or 1)
    }
    s.x = x / n; s.y = y / n; s.z = z / n; for (let k = 0; k < n * 4; k += 4) r = Math.max(r, Math.hypot(B[k] - s.x, B[k + 1] - s.y, B[k + 2] - s.z) + B[k + 3]); s.r = r;
  }
  function pool(w, e, cam, lite) {   // cam: the camera's mesh of this kind is there, this one is the shadow map's; lite: another shape of it, for the far ones
    const g = new THREE.BufferGeometry(), A = (lite || e.S[0].m.geometry).attributes, P = { n: 0 };
    for (const a in A) g.setAttribute(a, A[a]); g.setIndex(lite ? lite.index : e.idx);
    if (e.po) g.setAttribute('gpO', P.O = own(e.n, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const m = P.m = new THREE.InstancedMesh(g, e.mat, e.n); P.A = m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (e.col) { if (cam) m.instanceColor = cam.C; else { m.instanceColor = P.C = own(e.n, 3); P.C.noSeason = true; } }   // (the shadow map's has them too: the same program)
    m.name = 'perfRastje'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; m.renderOrder = e.ro; m.receiveShadow = !cam && e.rs; m.castShadow = !!cam;
    if (cam && e.cd) m.customDepthMaterial = e.po ? leaf(e.cd) : e.cd;
    w.root.add(m); return P;
  }
  const LITE = new WeakMap(), paint = (e) => e.S[0].m.geometry.attributes.color || e.pos;
  function lighter(e) {   // the lighter shape of this kind, when it saves a quarter of the points or more, in the colours the plants have now: made again once the season has painted them (stale)
    const C = paint(e); let R = LITE.get(C);
    if (!R || (R.l && R.v !== C.version)) {
      let l = e.pos.count > 60 ? API.treeLite(e.S[0].m.geometry) : null; if (l && l.index.count > 0.75 * (e.idx ? e.idx.count : e.pos.count)) l = null;
      if (l && l.attributes.color) l.attributes.color.noSeason = true;   // (js/render.js, seasonWorld: it paints the plants' own shape, this one is its copy)
      LITE.set(C, R = { l, v: C.version });
    }
    e.hue = R.v; return R.l;
  }
  function make(w, cfg) {
    const V = kinds(w, cfg.pick);
    for (const e of V) {
      e.a = pool(w, e, null); e.c = null;
      const l = cfg.lod && lighter(e); if (l) e.c = pool(w, e, null, l);
      if (e.S.some((s) => s.m.castShadow)) { e.b = pool(w, e, e.a); (w.shadowLo || (w.shadowLo = [])).push(e.pair = [e.b.m, { visible: true, userData: {} }]); }   // (shown only while the shadow map is drawn: js/render.js, show)
      for (const s of e.S) { place(e, s); s.m.layers.mask = 0; }
    }
    return V;
  }
  function undo(w, V) {   // the chunks' own meshes back (the shapes are theirs: only what was made here is freed)
    for (const e of V) {
      for (const s of e.S) s.m.layers.mask = 1;
      for (const P of [e.a, e.b, e.c]) if (P) { const g = P.m.geometry; w.root.remove(P.m); for (const a in g.attributes) if (!g.attributes[a].isInstancedBufferAttribute) g.deleteAttribute(a); g.setIndex(null); g.dispose(); P.m.dispose(); }
      if (e.pair) w.shadowLo.splice(w.shadowLo.indexOf(e.pair), 1);
    }
  }
  const near = (a, b) => a.d - b.d, stale = (V) => V.some((e) => (e.c && e.hue !== paint(e).version) || e.S.some((s) => s.m.material !== e.mat || (s.m.customDepthMaterial || null) !== e.cd));
  function fill(e, P, planes, sun, cx, cy, cz, lod) {
    const L = e.L; L.length = 0;
    for (const s of e.S) {
      const m = s.m; if (!(m.visible || (sun && m.userData.ov)) || (sun && !m.castShadow) || !m.parent.visible) continue;   // (ov: only out of the view, not too far)
      if (m.instanceMatrix.version !== s.ver) place(e, s);
      s.o = side(planes, s.x, s.y, s.z, s.r); if (s.o < 0) continue;
      s.d = Math.hypot(s.x - cx, s.y - cy, s.z - cz); L.push(s);
    }
    if (!sun) L.sort(near);   // (as three.js drew the chunks: what the near ones hide costs no pixels)
    const Q = sun ? null : e.c, l2 = lod * lod, col = !sun && e.col; P.n = 0; if (Q) Q.n = 0;
    for (const s of L) {
      const W = s.W, B = s.B, S = s.O, K = col ? s.m.instanceColor.array : null, c = Math.min(s.n, s.m.count);
      for (let i = 0; i < c; i++) {
        const b = i * 4, w = i * 16; if (!s.o && side(planes, B[b], B[b + 1], B[b + 2], B[b + 3]) < 0) continue;
        const x = W[w + 12] - cx, y = W[w + 13] - cy, z = W[w + 14] - cz, R = Q && x * x + y * y + z * z > l2 ? Q : P, n = R.n++, a = n * 16, A = R.A.array;
        for (let k = 0; k < 16; k++) A[a + k] = W[w + k];
        if (K) { const C = R.C.array; for (let k = 0; k < 3; k++) C[n * 3 + k] = K[i * 3 + k]; }
        if (S) { const O = R.O.array; for (let k = 0; k < 3; k++) O[n * 3 + k] = S[i * 3 + k]; }
      }
    }
    for (const R of Q ? [P, Q] : [P]) {
      R.m.count = R.n; if (!sun) R.m.visible = R.n > 0;
      if (R.n) for (const a of [R.A, col && R.C, R.O]) if (a) { a.updateRange.count = R.n * a.itemSize; a.needsUpdate = true; }   // (none: three.js would send the whole array)
    }
  }

  /* ---- the far view: F.P0 its points' true places; drawn, each lies on a shell round the camera in its own direction (the irFar update), so a plane through the camera has
     the drawn point on the same side as the true one. A heap of neighbouring triangles is left out when its ball is past one of the view's four sides ---- */
  const zbits = (v) => { v = (v | v << 8) & 0xff00ff; v = (v | v << 4) & 0xf0f0f0f; v = (v | v << 2) & 0x33333333; return (v | v << 1) & 0x55555555; };
  function heaps(F) {
    const g = F.mesh.geometry, ix = g.index, P = F.P0; if (!ix || !P || ix.count < 12 * HEAP) return null;
    const I = ix.array, nt = ix.count / 3, key = new Float64Array(nt), ord = new Uint32Array(nt), of = new Uint16Array(nt); let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let k = 0; k < P.length; k += 3) { x0 = Math.min(x0, P[k]); x1 = Math.max(x1, P[k]); z0 = Math.min(z0, P[k + 2]); z1 = Math.max(z1, P[k + 2]); }
    const u = 1023 / Math.max(1, x1 - x0, z1 - z0);
    for (let t = 0; t < nt; t++) { let x = 0, z = 0; for (let c = 0; c < 3; c++) { x += P[I[3 * t + c] * 3] / 3; z += P[I[3 * t + c] * 3 + 2] / 3; } key[t] = zbits((x - x0) * u) + 2 * zbits((z - z0) * u); ord[t] = t; }
    ord.sort((a, b) => key[a] - key[b] || a - b);
    const nh = Math.ceil(nt / HEAP), B = new Float32Array(nh * 4), bx = new THREE.Box3();
    for (let h = 0; h < nh; h++) {
      const a = h * HEAP, b = Math.min(nt, a + HEAP), each = (fn) => { for (let q = a; q < b; q++) for (let c = 0; c < 3; c++) fn(_v.fromArray(P, I[3 * ord[q] + c] * 3)); };
      bx.makeEmpty(); each((p) => bx.expandByPoint(p)); bx.getCenter(_l); let r = 0; each((p) => { r = Math.max(r, p.distanceTo(_l)); }); B.set([_l.x, _l.y, _l.z, r], h * 4);
      for (let q = a; q < b; q++) of[ord[q]] = h;
    }
    return { g, ix, I, nt, of, B, nh, on: new Uint8Array(nh).fill(2), my: new THREE.BufferAttribute(new I.constructor(ix.count), 1).setUsage(THREE.DynamicDrawUsage) };
  }
  function whole(H) { if (H.g.index === H.my) { H.g.setIndex(H.ix); H.g.setDrawRange(0, Infinity); } H.on.fill(2); }
  function farCut(H, F, cam, x, y, z) {
    if (!cam.isPerspectiveCamera) { whole(H); return; }
    const posed = F.cx < 1e8, L = posed ? Math.hypot(x - F.cx, y - F.cy, z - F.cz) : 0, R0 = posed ? F.cf - 70 : 1, B = H.B, on = H.on; let ch = false;
    for (let h = 0; h < H.nh; h++) {
      const k = h * 4, e = posed ? L * (2 + (Math.hypot(B[k] - x, B[k + 1] - y, B[k + 2] - z) + B[k + 3]) / R0) + 0.01 : 0; let v = 1;   // (the shell is moved only when the camera is half a metre on)
      for (let i = 0; v && i < 4; i++) { const q = _f.planes[i].normal; if (q.x * B[k] + q.y * B[k + 1] + q.z * B[k + 2] + _f.planes[i].constant < -B[k + 3] - e) v = 0; }
      if (on[h] !== v) { on[h] = v; ch = true; }
    }
    if (H.g.index !== H.my) { H.g.setIndex(H.my); ch = true; } if (!ch) return;
    const I = H.I, J = H.my.array, of = H.of; let n = 0;
    for (let t = 0, k = 0; t < H.nt; t++, k += 3) if (on[of[t]]) { J[n] = I[k]; J[n + 1] = I[k + 1]; J[n + 2] = I[k + 2]; n += 3; }
    H.g.setDrawRange(0, n); if (n) { H.my.updateRange.count = n; H.my.needsUpdate = true; }
  }

  /* ---- before each picture ---- */
  function draw(r, scene, cam, st) {
    const w = st.w, F = st.cfg.far && st.cfg.far(w);
    if (PR.hold) { if (st.V) { undo(w, st.V); st.V = null; } if (st.H) whole(st.H); return; }   // (the tests: the picture as it was)
    if (!st.V || stale(st.V)) { if (st.V) undo(w, st.V); st.V = API.ownRnd(() => make(w, st.cfg)); }   // (own random numbers: the race's stay as they were)
    if (F && (!st.H || st.H.g !== F.mesh.geometry)) st.H = heaps(F);
    if (!r.info.autoReset) r.info.render.frame++;   // (three.js sends a shape's own attributes once per frame number)
    _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); _v.setFromMatrixPosition(cam.matrixWorld);
    const x = _v.x, y = _v.y, z = _v.z, sm = r.shadowMap; let sun = null;
    if (sm.enabled && (sm.autoUpdate || sm.needsUpdate)) for (const o of scene.children) if (o.isDirectionalLight && o.castShadow && o.visible) sun = o;
    if (sun) {   // a shadow's caster: in the sun's box, and not past a side of the view that the light leads away from
      sun.shadow.updateMatrices(sun); SUN.length = 0; for (const p of sun.shadow.getFrustum().planes) SUN.push(p); _l.copy(sun.target.position).sub(sun.position);
      _f.planes.forEach((p, i) => { if (p.normal.dot(_l) <= 0) { PL[i].copy(p).constant += PAST; SUN.push(PL[i]); } });
    }
    for (const e of st.V) { fill(e, e.a, _f.planes, false, x, y, z, st.cfg.lod); if (e.b) { if (sun) fill(e, e.b, SUN, true, x, y, z); else e.b.m.count = 0; } }
    if (st.H && F.mesh.visible) farCut(st.H, F, cam, x, y, z);
  }
  function hook(scene) {
    if (HOOKED.has(scene)) return; HOOKED.add(scene);
    const pre = scene.onBeforeRender;
    scene.onBeforeRender = function (r, sc, cam) { for (const o of scene.children) { const st = ST.get(o); if (st) draw(r, scene, cam, st); } return pre.apply(this, arguments); };
  }

  const build = World.build;
  World.build = function (scene, track, tex, opts) {
    const w = build.apply(this, arguments), id = track && track.def && track.def.id, cfg = !PR.off && id && BY[id];
    if (cfg && w && w.root && opts && opts.tier > 0) { ST.set(w.root, { w, cfg, V: null, H: null }); hook(scene); }
    return w;
  };
  // pick: which meshes (vb: the shared builder's chunks of plants and stones, cut by the view already); lod: the lighter shapes from here on, m from the camera; far: the far view
  BY.gudauri = { lod: 180, pick: (m) => !!m.userData.vb, far: (w) => w.dyn && w.dyn.irFar };
  BY.seoul = { pick: (m) => !!m.userData.vb && !!m.material.userData.vrste };   // (the far pictures of its oaks and pines; the other trees have a pool of their own: js/world-seoul.js, vidnaDrevesa)
  World.perfRastje = PR;
})();
