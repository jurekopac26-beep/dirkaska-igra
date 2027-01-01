/* =========================================================================
   RENDER — the crowd's shadows in one draw (SREDNJA, VISOKA; P6, 1. 1. 2027; docs/igra.md, docs/gneca-meritve.md).
   Every rival throws his shadow from two meshes, his body (or the shape kept for its shadow, v.shadowOnly) and his parts (v.partsM): with
   22 cars 42 draw calls of the 300, for two to three thousand plain triangles each. Here, just for the shadow map's pass, the rivals' meshes
   are one: their points stand side by side in one buffer with the car's row beside each, the rows (the car's place as the shadow's camera
   sees it) go over once a frame. The same triangles at the same places: the shadow does not change. A car whose shadow cannot fall into the
   view (js/render.js castSeen) is left out. The buffer is made again only when a car gets other parts (remerge: a lost panel, a smashed
   lamp), a dented body's points are written over in their place. The player's car is never in it; NIZKA draws its own simple shadows.
   Render.ext.gneca: { senca(on, sm, views, sun, cam, seen) (js/render.js, round the shadow map's pass), hold (true: each on its own, as it was), n, cars, builds }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const NC = 32, MIN = 6;   // (the cars in it at most: three vectors each, 128 in all on the weakest phone; fewer meshes than this: as they are)
  const FACE = [THREE.BackSide, THREE.FrontSide, THREE.DoubleSide];   // (which faces three.js draws into the shadow map by the material's side)
  const U = { value: new Float32Array(NC * 12) }, rows = new Map(), B = new Map(), out = [], _mv = new THREE.Matrix4();
  const G = { hold: false, n: 0, cars: 0, builds: 0, senca };

  function depthMat() {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = (s) => {
      s.uniforms.gncM = U;
      s.vertexShader = 'attribute float gncI;\nuniform vec4 gncM[' + NC * 3 + '];\n' + s.vertexShader.replace('#include <project_vertex>',
        'int gI = int(gncI + 0.5) * 3; vec4 gP = vec4(transformed, 1.0);\n' +
        'vec4 mvPosition = vec4(dot(gncM[gI], gP), dot(gncM[gI + 1], gP), dot(gncM[gI + 2], gP), 1.0);\n' +
        'gl_Position = projectionMatrix * mvPosition;');
    };
    return m;
  }
  function batch(face) {
    let b = B.get(face); if (b) return b;
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: face, shadowSide: face }));
    mesh.name = 'gneca-sence'; mesh.customDepthMaterial = depthMat(); mesh.castShadow = true; mesh.visible = false; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    B.set(face, b = { mesh, slots: new Map(), now: [], was: [] });
    return b;
  }
  const rootOf = (o) => { for (; o; o = o.parent) { if (!o.visible) return null; if (!o.parent) return o.isScene ? o : null; } return null; };
  const face = (m) => m.material.shadowSide !== null && m.material.shadowSide !== undefined ? m.material.shadowSide : FACE[m.material.side];
  // a mesh that may go into the batch: the car's own, whole, standing where the car stands
  function fits(v, m) {
    if (!m || !m.castShadow || m.parent !== v.bodyG || m.customDepthMaterial || Array.isArray(m.material) || !m.material.visible) return false;
    const g = m.geometry, p = g.attributes.position; if (!p || p.isInterleavedBufferAttribute || p.itemSize !== 3 || g.morphAttributes.position || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
    return m.position.x === 0 && m.position.y === 0 && m.position.z === 0 && m.quaternion.w === 1 && m.scale.x === 1 && m.scale.y === 1 && m.scale.z === 1;
  }
  const sameAt = (a, c) => { for (let i = 0; i < 16; i++) if (a[i] !== c[i]) return false; return true; };
  const each = (v, f) => { f(v, v.body); f(v, v.partsM); if (v.shadowOnly) for (const m of v.shadowOnly) f(v, m); };

  function build(views) {
    G.builds++; rows.clear(); const L = new Map();
    for (const v of views) { if (v.car.isPlayer || rows.size >= NC) continue;
      each(v, (w, m) => { if (!fits(w, m)) return; if (!rows.has(w)) rows.set(w, rows.size); const f = face(m); if (!L.has(f)) L.set(f, []); L.get(f).push([w, m]); }); }
    for (const b of B.values()) { b.slots.clear(); b.was.length = 0; }
    for (const [f, l] of L) {
      let nv = 0, ni = 0; for (const [, m] of l) { const g = m.geometry, n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n; }
      const P = new Float32Array(nv * 3), R = new Float32Array(nv), b = World.api.ownRnd(() => batch(f)), geo = World.api.ownRnd(() => new THREE.BufferGeometry()); let k = 0;
      for (const [v, m] of l) { const g = m.geometry, p = g.attributes.position, n = p.count, I = new Uint32Array(g.index ? g.index.count : n);
        for (let i = 0; i < I.length; i++) I[i] = k + (g.index ? g.index.array[i] : i);
        P.set(p.array.length === n * 3 ? p.array : p.array.subarray(0, n * 3), k * 3); R.fill(rows.get(v), k, k + n);
        b.slots.set(m, { g, p, ver: p.version, k, n, I }); k += n; }
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('gncI', new THREE.BufferAttribute(R, 1)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(ni), 1));
      b.mesh.geometry.dispose(); b.mesh.geometry = geo; b.fresh = true;
    }
  }

  function senca(on, sm, views, sun, cam, seen) {
    if (!on) { for (const m of out) m.castShadow = true; out.length = 0; for (const b of B.values()) b.mesh.visible = false; return; }
    G.n = G.cars = 0;
    if (G.hold || views.length < 3 || !sun.castShadow || !sm.enabled || (!sm.autoUpdate && !sm.needsUpdate)) return;
    sun.shadow.updateMatrices(sun); const fr = sun.shadow.getFrustum(), V = sun.shadow.camera.matrixWorldInverse;
    let root = null, n = 0, stale = false; const L = [];
    for (const v of views) {
      if (v.car.isPlayer) continue; const r = rootOf(v.bodyG); if (!r) continue; root = r;
      each(v, (w, m) => { if (!m || !m.visible || !m.layers.test(cam.layers) || !fits(w, m) || !sameAt(m.matrixWorld.elements, w.bodyG.matrixWorld.elements) || (m.frustumCulled && !fr.intersectsObject(m))) return;
        if (seen && !seen(m, fr)) { m.castShadow = false; out.push(m); return; }   // (its shadow falls where nobody looks)
        L.push(w, m); n++; });
    }
    if (n < MIN) return;
    for (let pass = 0; pass < 2; pass++) {
      stale = false; for (const b of B.values()) b.now.length = 0;
      for (let i = 0; i < L.length && !stale; i += 2) { const v = L[i], m = L[i + 1], b = B.get(face(m)), s = b && b.slots.get(m);
        if (s && s.g === m.geometry && s.p === m.geometry.attributes.position && rows.has(v)) b.now.push(s, m);
        else if (rows.has(v) || rows.size < NC || [...rows.keys()].some((w) => !views.includes(w))) stale = true; }   // (a field of more than NC cars: the rest on their own)
      if (!stale) break; if (pass) return;
      for (const m of out) m.castShadow = true; build(views); for (const m of out) m.castShadow = false;
    }
    for (const b of B.values()) {
      const N = b.now; if (!N.length) continue; const geo = b.mesh.geometry, P = geo.attributes.position, X = geo.index; let lo = Infinity, hi = 0, same = N.length === b.was.length, c = 0;
      for (let i = 0; i < N.length; i += 2) { const s = N[i], m = N[i + 1]; same = same && b.was[i] === s;
        if (s.ver !== s.p.version) { s.ver = s.p.version; P.array.set(s.p.array.subarray(0, s.n * 3), s.k * 3); lo = Math.min(lo, s.k * 3); hi = Math.max(hi, (s.k + s.n) * 3); }
        m.castShadow = false; out.push(m); }
      if (hi) { P.needsUpdate = true; if (!b.fresh) { P.updateRange.offset = lo; P.updateRange.count = hi - lo; } }
      if (!same) { for (let i = 0; i < N.length; i += 2) { X.array.set(N[i].I, c); c += N[i].I.length; } X.needsUpdate = true; if (!b.fresh) { X.updateRange.offset = 0; X.updateRange.count = c; }
        geo.setDrawRange(0, c); b.was = N.slice(); }
      if (b.mesh.parent !== root) root.add(b.mesh);
      b.mesh.visible = true; b.fresh = false; G.n += N.length / 2;
    }
    for (const [v, r] of rows) { const e = _mv.multiplyMatrices(V, v.bodyG.matrixWorld).elements, o = r * 12, u = U.value;
      u[o] = e[0]; u[o + 1] = e[4]; u[o + 2] = e[8]; u[o + 3] = e[12]; u[o + 4] = e[1]; u[o + 5] = e[5]; u[o + 6] = e[9]; u[o + 7] = e[13]; u[o + 8] = e[2]; u[o + 9] = e[6]; u[o + 10] = e[10]; u[o + 11] = e[14]; }
    G.cars = rows.size;
  }
  Render.ext.gneca = G;
})();
