// Fewer draw calls on the phone (NIZKA, docs/telefon-manj-klicev.md): World.build is wrapped, and in the world it built the still meshes
// that share a parent and a material (and how they are drawn: shadows, order, culling, name) are joined into one mesh per square
// CELL m of the ground, in the parent's own space. The picture stays as it was: only opaque meshes with no children, no userData, no
// own drawing hooks, not culled by Render (world.cull) and not instanced; their points are put where the mesh's own matrix put them.
// The parent stays the parent, so a group that is moved or hidden takes the joined meshes with it. If anything later touches a
// joined mesh (its visible, material, geometry or matrix: a lamp switched on, a board swapped), its whole cell is split back into the
// meshes it was made of first, as they were, and the change then lands on its own mesh. What the season paints (js/render.js seasonWorld) is
// painted on the meshes a cell was made of (the joined mesh's `spoj`) and brought over to the cell (paint); what else was written into the
// cell's points since it was joined (js/world-prehod.js: the land's colour at the road's edge) goes back to its meshes with the split:
// joined or split, the picture is the same (tests/browser/zima-nizka-spoj.test.mjs). Cars, people and the rest are not in the world's
// tree (js/render.js draws them), the physics never reads these meshes.
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.build || typeof THREE === 'undefined') return;
  // the side of a cell (m; measured 400/600/1000), the indices of one joined piece at most (the cell's meshes in the road's order are cut
  // into pieces: one mesh over the whole cell put parts out of view on screen, katu 1070k vertices; measured 6000/8000/12000/16000:
  // docs/telefon-manj-klicev.md), meshes in a piece at least
  const CELL = 600, MAXV = 8000, MIN = 2;
  // a smaller cell where the road winds back beside itself: a piece of 600 m held parts out of view there and went over the vertices' limit
  // (caracoles 644k of 633k, rastro 886k of 879k; at 200 m 570k and 827k, with no more calls: docs/telefon-manj-klicev.md)
  // (portomoniz 909k of 900k, balea 652k of 615k, kanaba 808k of 799k, koror 642k of 631k, trebevic 478k of 474k; at 200 m 895k, 593k, 758k,
  // 598k, 446k, with no more calls but portomoniz: 262 of 300; ngorongoro 494k to 457k, mapileng 664k to 601k, santoantao 646k of 632k to 599k;
  // portomoniz with pieces of 3000 indices 867k and 267 calls, of 1500 876k; tianmen not joined at all: 835k, at 200 m 829k, of 821k, without 813k and 250 calls)
  const BY = { caracoles: { cell: 200 }, rastro: { cell: 200 }, portomoniz: { cell: 200, maxV: 3000 }, balea: { cell: 200 }, kanaba: { cell: 200 }, koror: { cell: 200 }, trebevic: { cell: 200 },
    santoantao: { cell: 200 }, tianmen: { off: true }, ngorongoro: { cell: 200 }, mapileng: { cell: 200 } };
  const S = { off: false, last: null, js: [], cfg: { cell: CELL, maxV: MAXV, min: 0 }, BY, undo() { for (const J of S.js) split(J); S.js = []; } };   // (undo: every cell back as it was, for a check of the picture)
  const _v = new THREE.Vector3(), _n = new THREE.Matrix3(), _c = new THREE.Vector3();

  // the attributes' layout of a geometry (a joined group must agree on it), or null when it is not a plain one
  function sig(g) {
    if (!g || !g.isBufferGeometry || g.isInstancedBufferGeometry || g.groups.length || Object.keys(g.morphAttributes).length) return null;
    if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return null;
    const A = g.attributes; if (!A.position || A.position.itemSize !== 3) return null;
    const k = [];
    for (const n of Object.keys(A).sort()) {
      const a = A[n]; if (a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.isGLBufferAttribute) return null;
      if ((n === 'tangent') ) return null;
      k.push(n + a.itemSize + (a.normalized ? 'n' : '') + a.array.constructor.name + (a.noSeason ? 's' : ''));
    }
    return k.join(',') + (g.index ? '|i' : '');
  }
  // a mesh that may be joined (and the key of its group, or null)
  function keyOf(m, skip, C) {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.children.length || skip.has(m) || !m.visible || m.matrixAutoUpdate) return null;
    const t = m.material;
    if (!t || Array.isArray(t) || t.transparent || t.wireframe || t.morphTargets || t.skinning || t.displacementMap) return null;
    if (m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || m.onAfterRender !== THREE.Object3D.prototype.onAfterRender) return null;
    if (m.customDepthMaterial || m.customDistanceMaterial || Object.keys(m.userData).length || m.morphTargetInfluences) return null;
    if (t.onBeforeCompile && t.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile && !m.matrix.equals(ID)) return null;   // (a shader that reads the points in the mesh's own space: only a mesh that does not move them)
    const s = sig(m.geometry); if (!s) return null;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    _c.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrix);
    const cell = Math.floor(_c.x / C) + ',' + Math.floor(_c.z / C);
    return [t.uuid, s, m.castShadow ? 1 : 0, m.receiveShadow ? 1 : 0, m.renderOrder, m.frustumCulled ? 1 : 0, m.layers.mask, m.name, cell].join('|');
  }
  const ID = new THREE.Matrix4();

  // one geometry of the group's meshes, their points and normals put by each mesh's matrix
  function join(ms) {
    const g0 = ms[0].geometry, names = Object.keys(g0.attributes), out = new THREE.BufferGeometry();
    let nv = 0, ni = 0; for (const m of ms) { nv += m.geometry.attributes.position.count; if (g0.index) ni += m.geometry.index.count; }
    for (const n of names) {
      const a0 = g0.attributes[n], arr = new a0.array.constructor(nv * a0.itemSize); let o = 0;
      for (const m of ms) {
        const a = m.geometry.attributes[n], id = m.matrix.equals(ID);
        if (id || (n !== 'position' && n !== 'normal')) arr.set(a.array.subarray(0, a.count * a.itemSize), o);
        else if (n === 'position') for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i).applyMatrix4(m.matrix); arr[o + i * 3] = _v.x; arr[o + i * 3 + 1] = _v.y; arr[o + i * 3 + 2] = _v.z; }
        else { _n.getNormalMatrix(m.matrix); for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i).applyMatrix3(_n).normalize(); arr[o + i * 3] = _v.x; arr[o + i * 3 + 1] = _v.y; arr[o + i * 3 + 2] = _v.z; } }
        o += a.count * a.itemSize;
      }
      const b = new THREE.BufferAttribute(arr, a0.itemSize, a0.normalized); if (a0.noSeason) b.noSeason = true;
      out.setAttribute(n, b);
    }
    if (g0.index) {
      const big = nv > 65535, arr = big ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, base = 0;
      for (const m of ms) { const ix = m.geometry.index; for (let i = 0; i < ix.count; i++) arr[o + i] = ix.getX(i) + base; o += ix.count; base += m.geometry.attributes.position.count; }
      out.setIndex(new THREE.BufferAttribute(arr, 1));
    }
    out.computeBoundingSphere(); out.computeBoundingBox();
    return out;
  }

  // the colours of the cell's meshes brought over to the cell (the season painted them)
  function paint(J) {
    const c = J.mesh.geometry.attributes.color; if (J.done || !c || c.noSeason) return; let o = 0;
    for (const m of J.ms) { const a = m.geometry.attributes.color, n = a.count * a.itemSize; c.array.set(n === a.array.length ? a.array : a.array.subarray(0, n), o); o += n; }
    c.needsUpdate = true;
  }
  // what was written into the cell's points after it was joined, back to its meshes (the colours are painted there already; the places and
  // the normals are the mesh's own, in its own space)
  function back(J) {
    const A = J.mesh.geometry.attributes;
    for (const n in A) {
      if (n === 'position' || n === 'normal' || n === 'color' || !A[n].version) continue; let o = 0;
      for (const m of J.ms) { const a = m.geometry.attributes[n], k = a.count * a.itemSize; a.array.set(A[n].array.subarray(o, o + k)); a.needsUpdate = true; o += k; }
    }
  }

  // the cell split back into its meshes (something wants one of them as it was)
  function split(J) {
    if (J.done) return; J.done = true; back(J);
    const p = J.mesh.parent;
    for (const m of J.ms) { for (const k of TRAP) { const v = m[k]; delete m[k]; m[k] = v; } delete m.updateMatrix; }   // (the value back as the mesh's own)
    if (p) { const at = p.children.indexOf(J.mesh); p.remove(J.mesh); for (const m of J.ms) { m.parent = null; p.add(m); } void at; }
    J.mesh.geometry.dispose(); S.split = (S.split || 0) + 1;
  }
  const TRAP = ['visible', 'material', 'geometry'];
  function trap(m, J) {
    for (const k of TRAP) {
      let v = m[k];
      Object.defineProperty(m, k, { configurable: true, enumerable: true, get() { return v; }, set(x) { if (x === v) return; split(J); m[k] = x; } });
    }
    m.updateMatrix = function () { split(J); return THREE.Object3D.prototype.updateMatrix.call(this); };
  }

  // the group's meshes in the order of the road beside them (the nearest of the track's points; a world with no track: Z-order of their
  // middles): the view from behind the car runs along the road, so the stretch of a joined mesh that is drawn, from the first part in
  // view to the last one (js/perf-mesta.js, markOne), holds few parts out of view
  function order(ms, track) {
    const px = track && track.px, pz = track && track.pz, N = px && pz ? Math.min(px.length, pz.length, track.N || Infinity) : 0, k = new Map();
    const sp = (v) => { v &= 0xffff; v = (v | (v << 8)) & 0x00ff00ff; v = (v | (v << 4)) & 0x0f0f0f0f; v = (v | (v << 2)) & 0x33333333; return (v | (v << 1)) & 0x55555555; };
    for (const m of ms) {
      _c.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrix);
      if (N > 0) { let bi = 0, bd = Infinity; for (let i = 0; i < N; i++) { const dx = _c.x - px[i], dz = _c.z - pz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } } k.set(m, bi); }
      else k.set(m, (sp(Math.floor(_c.x / 8) + 32768) | (sp(Math.floor(_c.z / 8) + 32768) << 1)) >>> 0);
    }
    return ms.slice().sort((a, b) => k.get(a) - k.get(b));
  }

  function spoji(w, scene, track) {
    const cfg = Object.assign({}, S.cfg, S.BY[track && track.def && track.def.id]); if (cfg.off) return null;
    const skip = new Set(); if (w.cull) for (const c of w.cull) if (c && c.m) skip.add(c.m);
    for (const k in w) { const v = w[k]; if (k !== 'root' && v && v.isObject3D) skip.add(v); }   // (a mesh the world hands out by name: its own)
    const parents = new Map();   // parent -> key -> meshes
    w.root.traverse((m) => {
      if (!m.parent) return; const k = keyOf(m, skip, cfg.cell); if (!k) return;
      let P = parents.get(m.parent); if (!P) parents.set(m.parent, P = new Map());
      let L = P.get(k); if (!L) P.set(k, L = []); L.push(m);
    });
    let groups = 0, from = 0, cut = 0;
    const pieces = [];   // (each piece is drawn from its first part in view to its last one, however few its indices: markOne's min)
    for (const [p, P] of parents) for (const ms0 of P.values()) {
      if (ms0.length < MIN) continue;
      let cur = [], nv = 0;
      for (const m of order(ms0, track)) {
        const c = m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
        if (cur.length && nv + c > cfg.maxV) { pieces.push([p, cur]); cur = []; nv = 0; }
        cur.push(m); nv += c;
      }
      if (cur.length) pieces.push([p, cur]);
    }
    for (const [p, ms] of pieces) {
      if (ms.length < MIN) continue;
      const zs = ms, g = join(zs), m0 = ms[0], M = new THREE.Mesh(g, m0.material);
      M.castShadow = m0.castShadow; M.receiveShadow = m0.receiveShadow; M.renderOrder = m0.renderOrder; M.frustumCulled = m0.frustumCulled;
      M.layers.mask = m0.layers.mask; M.name = m0.name; M.matrixAutoUpdate = false; M.updateMatrix();
      const J = M.spoj = { mesh: M, ms, done: false, paint() { paint(J); } };
      let at = Infinity; for (const m of ms) at = Math.min(at, p.children.indexOf(m)); for (const m of ms) p.remove(m);
      p.children.splice(Math.min(at, p.children.length), 0, M); M.parent = p;
      for (const m of ms) trap(m, J);
      S.js.push(J);
      if (World.perfMesta && World.perfMesta.markOne && World.perfMesta.markOne(M, scene, cfg.min)) cut++;
      groups++; from += ms.length;
    }
    return { groups, from, cut };
  }

  const build = World.build;
  World.build = function (scene, track, tex, opts) {
    const w = build.apply(this, arguments);
    const T = opts && opts.tier;
    if (!S.off && T === 0 && w && w.root) { S.js = []; try { S.last = spoji(w, scene, track); } catch (e) { console.warn('telefon-spoj', e); } }
    return w;
  };
  World.telefonSpoj = S;
})();
