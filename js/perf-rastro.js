// Serra do Rio do Rastro on NIZKA: fewer vertices and draw calls with the picture unchanged (docs/proge/rastro.md, »Zmogljivost«).
//
// 1. The trees. World's IChunks keep them in 96 m chunks, and a chunk is drawn whole when any of it is in view (the same for its shadow
//    copy and the sun's box). Here, inside the renderer's render only, each kind of tree is one instanced mesh for the view and one for
//    the shadow map, filled that render with just the trees whose own box is in the camera's view (or in the sun's box) and whose chunk
//    the game shows: the same trees with the same places, sizes, colours and material, those outside the picture left out. The chunks
//    themselves stay in the world as they were built (the culling, the season's colours, the shadows' list and the tests see them so);
//    during the render they are only taken off the camera's layer, and put back after it.
// 2. The grass by the road, the scenery and the ground: big meshes of triangles in no order along the road. Each gets an index that runs
//    along the track (every vertex stays where it was, so colours, seasons and heights too), and js/perf-mesta.js then draws of it only the
//    stretch in view, for the camera and for the shadow map.
//
// World.perfRastro.off = true: everything drawn as built (the comparison of the pictures).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.build || typeof THREE === 'undefined') return;
  const PR = World.perfRastro = { off: false, st: null };
  const LIVE = [], HOOKED = new WeakSet(), DEAF = new WeakSet();
  const M4 = new THREE.Matrix4(), FR = new THREE.Frustum(), PV = new Float64Array(24), PS = new Float64Array(24);
  const SEEN = { visible: true, userData: {} };   // (the shadow copies' list: a pool is shown whenever the shadow map is drawn)

  // names of new things under other numbers: the race's seeded Math.random is not moved
  function own(f) { const r = Math.random; let s = 77003; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; try { return f(); } finally { Math.random = r; } }

  /* ---------- the trees ---------- */
  function plant(m) {   // a chunk of trees: still, opaque, nothing else per tree than its matrix and colour
    const g = m.geometry, t = m.material;
    if (!m.isInstancedMesh || !m.userData.vb || !m.instanceColor || !g || !g.index || g.index.count < 90 || !t || Array.isArray(t) || t.type !== 'MeshLambertMaterial' || t.transparent || t.alphaTest) return false;
    for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) return false;
    return true;
  }
  function pool(g, mat, n, col) {
    const m = new THREE.InstancedMesh(g, mat, n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (col) { m.instanceColor = new THREE.BufferAttribute(new Float32Array(n * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0;
    return m;
  }
  const same = (g, names) => { const o = new THREE.BufferGeometry(); for (const k of names) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); return o; };
  function trees(L) {
    const w = L.w, lo = new Map(), by = new Map(); L.kinds = [];
    for (const [s, m] of w.shadowLo || []) lo.set(m, s);
    for (const c of w.cull || []) {
      const m = c.m; if (!m || !plant(m)) continue;
      let K = by.get(m.geometry.index); if (!K) by.set(m.geometry.index, K = { list: [], n: 0, m0: m }); if (K.m0.material !== m.material) continue;
      K.list.push({ m, s: lo.get(m) || null, v: -1, B: null }); K.n += m.count;
    }
    for (const K of by.values()) {
      if (K.list.length < 2) continue;
      const m0 = K.m0, g = m0.geometry, P = g.attributes.position; let r = 0, a = Infinity, b = -Infinity;
      for (let i = 0; i < P.count; i++) { r = Math.max(r, Math.hypot(P.getX(i), P.getZ(i))); a = Math.min(a, P.getY(i)); b = Math.max(b, P.getY(i)); }
      K.r = r; K.a = a; K.b = b;
      K.view = pool(same(g, Object.keys(g.attributes)), m0.material, K.n, true); K.view.receiveShadow = m0.receiveShadow; K.view.userData.src = m0.userData.src;
      const s0 = K.list.find(c => c.s); K.sh = null;
      if (s0) { K.sh = pool(same(s0.s.geometry, ['position']), s0.s.material, K.n, false); K.sh.castShadow = true; K.sh.visible = false; K.sh.userData.src = s0.s.userData.src; }
      L.kinds.push(K);
    }
  }
  // each tree's upright box (round): the middle, the reach, the foot and the top, 0.3 m to spare
  function measure(c, K) {
    const m = c.m, A = m.instanceMatrix.array, n = m.instanceMatrix.count, B = new Float64Array(n * 5), px = m.position.x, py = m.position.y, pz = m.position.z;
    for (let i = 0, o = 0, q = 0; i < n; i++, o += 16, q += 5) {
      const sx = Math.hypot(A[o], A[o + 1], A[o + 2]), sy = Math.hypot(A[o + 4], A[o + 5], A[o + 6]), y = A[o + 13] + py;
      B[q] = A[o + 12] + px; B[q + 1] = A[o + 14] + pz; B[q + 2] = K.r * sx + 0.3; B[q + 3] = y + K.a * sy - 0.3; B[q + 4] = y + K.b * sy + 0.3;
    }
    c.B = B; c.v = m.instanceMatrix.version;
  }
  function planes(fr, P) { for (let i = 0; i < 6; i++) { const p = fr.planes[i]; P[i * 4] = p.normal.x; P[i * 4 + 1] = p.normal.y; P[i * 4 + 2] = p.normal.z; P[i * 4 + 3] = p.constant; } }
  function seen(B, q, P) {
    for (let o = 0; o < 24; o += 4) {
      const x = P[o], y = P[o + 1], z = P[o + 2];
      if (x * B[q] + z * B[q + 1] + y * (y > 0 ? B[q + 4] : B[q + 3]) + P[o + 3] + B[q + 2] * Math.sqrt(x * x + z * z) < 0) return false;
    }
    return true;
  }
  const byD = (a, b) => a.d - b.d;
  function fill(K, ox, oz, sun) {
    const V = K.view, S = K.sh, VM = V.instanceMatrix.array, VC = V.instanceColor.array, SM = S && S.instanceMatrix.array; let nv = 0, ns = 0;
    for (const c of K.list) c.d = (c.m.position.x - ox) ** 2 + (c.m.position.z - oz) ** 2;
    K.list.sort(byD);   // (near to far, as three orders the chunks)
    for (const c of K.list) {
      const m = c.m, view = m.visible, sh = S && sun && c.s && (view || !!m.userData.ov); if (!view && !sh) continue;
      if (c.v !== m.instanceMatrix.version) measure(c, K);
      const A = m.instanceMatrix.array, C = m.instanceColor.array, B = c.B, dx = m.position.x - ox, dy = m.position.y, dz = m.position.z - oz;
      for (let i = 0, q = 0, o = 0; i < m.count; i++, q += 5, o += 16) {
        if (view && seen(B, q, PV)) {
          const t = nv * 16; for (let j = 0; j < 16; j++) VM[t + j] = A[o + j]; VM[t + 12] = A[o + 12] + dx; VM[t + 13] = A[o + 13] + dy; VM[t + 14] = A[o + 14] + dz;
          VC[nv * 3] = C[i * 3]; VC[nv * 3 + 1] = C[i * 3 + 1]; VC[nv * 3 + 2] = C[i * 3 + 2]; nv++;
        }
        if (sh && seen(B, q, PS)) { const t = ns * 16; for (let j = 0; j < 16; j++) SM[t + j] = A[o + j]; SM[t + 12] = A[o + 12] + dx; SM[t + 13] = A[o + 13] + dy; SM[t + 14] = A[o + 14] + dz; ns++; }
      }
    }
    put(V, nv, ox, oz); if (S) put(S, ns, ox, oz);
    V.instanceColor.updateRange.count = nv * 3; V.instanceColor.needsUpdate = nv > 0;
    V.material = K.m0.material; V.receiveShadow = K.m0.receiveShadow; V.renderOrder = K.m0.renderOrder; V.layers.mask = 1;
  }
  function put(m, n, x, z) { m.count = n; m.position.set(x, 0, z); m.updateMatrix(); m.matrixWorld.copy(m.matrix); m.instanceMatrix.updateRange.count = n * 16; if (n) m.instanceMatrix.needsUpdate = true; }

  /* ---------- the big meshes ---------- */
  const STEP = 12;   // (m of the road whose triangles stay in the order they had)
  function lay(L) {
    const PM = World.perfMesta, T = L.track; L.st.laid = 0; if (!PM || !PM.markOne || !T || !T.px) return;
    const N = T.N || T.px.length, H = 24, grid = new Map(), jump = Math.max(1, Math.round(4 / (T.len / N))), per = Math.max(1, Math.round(STEP / (T.len / N)));
    for (let i = 0; i < N; i += jump) { const k = Math.floor(T.px[i] / H) + ',' + Math.floor(T.pz[i] / H); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); }
    const near = (x, z) => {
      const gx = Math.floor(x / H), gz = Math.floor(z / H); let best = 1e18, at = 0;
      for (let r = 0; r < 60; r++) {
        if (best < ((r - 1) * H) ** 2 && r > 0) break;
        for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b += (Math.abs(a) === r || r === 0) ? 1 : 2 * r) {
          const l = grid.get((gx + a) + ',' + (gz + b)); if (l) for (const i of l) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < best) { best = d; at = i; } }
        }
      }
      return at;
    };
    const use = new Map(), list = [];
    L.root.traverse(o => { if (o.geometry) use.set(o.geometry, (use.get(o.geometry) || 0) + 1); });
    L.root.traverse(o => {
      const g = o.geometry, t = o.material;
      if (!o.isMesh || o.type !== 'Mesh' || !g || g.index || use.get(g) !== 1 || !t || Array.isArray(t) || t.transparent || !t.depthWrite || !t.depthTest || g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity) return;
      const p = g.attributes.position; if (!p || !p.isBufferAttribute || p.count < 900 || p.count % 3 || o.matrixAutoUpdate && (o.position.lengthSq() || o.rotation.y)) return;
      list.push(o);
    });
    for (const o of list) {
      const g = o.geometry, A = g.attributes.position.array, n = g.attributes.position.count / 3, K = new Float64Array(n), memo = new Map();
      for (let i = 0, q = 0; i < n; i++, q += 9) {
        const x = (A[q] + A[q + 3] + A[q + 6]) / 3, z = (A[q + 2] + A[q + 5] + A[q + 8]) / 3, k = Math.round(x / 3) * 100003 + Math.round(z / 3); let v = memo.get(k);
        if (v === undefined) memo.set(k, v = Math.floor(near(x, z) / per)); K[i] = v * 1048576 + i;
      }
      K.sort();
      const I = n * 3 > 65535 ? new Uint32Array(n * 3) : new Uint16Array(n * 3);
      for (let i = 0; i < n; i++) { const t = (K[i] % 1048576) * 3; I[i * 3] = t; I[i * 3 + 1] = t + 1; I[i * 3 + 2] = t + 2; }
      g.setIndex(new THREE.BufferAttribute(I, 1));
      if (PM.markOne(o, L.scene, 288)) L.st.laid++;
    }
  }

  /* ---------- inside the render ---------- */
  let ON = null;
  function swapIn(scene, cam) {
    swapOut(); if (PR.off || !cam || !cam.isCamera) return;
    for (const L of LIVE) {
      if (L.scene !== scene || L.root.parent !== scene || L.broken) continue;
      try {
        if (!L.kinds) { const t0 = performance.now(); own(() => { trees(L); lay(L); }); L.st.kinds = L.kinds.map(K => [K.list.length, K.n]); L.st.ms = Math.round(performance.now() - t0); }
        if (!L.kinds.length) continue;
        let sun = null; for (const o of scene.children) if (o.isDirectionalLight && o.castShadow && o.visible) { sun = o; break; }
        FR.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); planes(FR, PV);
        if (sun) { sun.shadow.updateMatrices(sun); planes(sun.shadow.getFrustum(), PS); }
        const e = cam.matrixWorld.elements, ox = Math.round(e[12] / 64) * 64, oz = Math.round(e[14] / 64) * 64, ch = L.root.children, sl = L.w.shadowLo;
        ON = { L, ch, n: ch.length, sl, ns: sl ? sl.length : 0 };
        for (const K of L.kinds) {
          fill(K, ox, oz, sun);
          for (const c of K.list) { c.lm = c.m.layers.mask; c.m.layers.mask = 0; if (c.s) { c.ls = c.s.layers.mask; c.s.layers.mask = 0; } }
          if (K.view.count) { K.view.parent = L.root; ch.push(K.view); }
          if (K.sh && K.sh.count) { K.sh.parent = L.root; ch.push(K.sh); sl.push([K.sh, SEEN]); }
        }
      } catch (err) { L.broken = true; swapOut(); console.warn('perf-rastro', err); }
      break;
    }
    if (ON) queueMicrotask(() => { if (ON) { DEAF.add(scene); swapOut(); } });   // (our onAfterRender was not called: never again in this scene)
  }
  function swapOut() {
    if (!ON) return;
    const o = ON; ON = null; o.ch.length = o.n; if (o.sl) o.sl.length = o.ns;
    for (const K of o.L.kinds) { if (K.sh) K.sh.visible = false; for (const c of K.list) { if (c.lm !== undefined) c.m.layers.mask = c.lm; if (c.s && c.ls !== undefined) c.s.layers.mask = c.ls; c.lm = c.ls = undefined; } }
  }
  function hook(scene) {
    if (HOOKED.has(scene)) return; HOOKED.add(scene);
    const b0 = scene.onBeforeRender, a0 = scene.onAfterRender;
    scene.onBeforeRender = function () { const r = b0.apply(this, arguments); if (!DEAF.has(scene)) swapIn(scene, arguments[2]); return r; };
    scene.onAfterRender = function () { swapOut(); return a0.apply(this, arguments); };
  }

  const build = World.build;
  World.build = function (scene, track, tex, opts) {
    for (let n = LIVE.length - 1; n >= 0; n--) {   // (the worlds taken out of their scenes: their pools freed)
      const L = LIVE[n]; if (L.root.parent) continue;
      for (const K of L.kinds || []) for (const m of [K.view, K.sh]) if (m) { m.dispose(); m.geometry.dispose(); }
      LIVE.splice(n, 1);
    }
    const w = build.apply(this, arguments);
    if (w && w.root && track && track.def && track.def.id === 'rastro' && (opts && opts.tier) === 0 && !PR.off && w.root.parent && w.root.parent.isScene) {
      const L = { scene, root: w.root, w, track, kinds: null, st: {}, broken: false }; PR.st = L.st;
      LIVE.push(L); hook(w.root.parent); L.scene = w.root.parent;
    }
    return w;
  };
})();
