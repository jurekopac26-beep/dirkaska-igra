/* =========================================================================
   RENDER — parkirani avti ob progi kot avti iz dirke (naloga P12; fizika: js/trki/parkirani.js, ista rešitev kot v šoli vožnje,
   js/sola/parkirani.js in js/sola/vozila.js).
   Svet proge mest parkiranih avtov ne zgradi, ampak jih zapiše (World.build opts.parked → world.parked). Tukaj:
     - avti, ki še stojijo, so zliti v skupine (avti do GROUP m skupaj): ena mreža na skupino = en klic risanja, dve natančnosti
       (SolaVozila.geo: podrobna blizu, groba od BLIZU naprej), pod vsakim temna lisa kot pod prejšnjim preprostim avtom;
     - avto, ki ga je kdo zadel (race.parked.hit), se v svoji skupini skrije (njegovi trikotniki v indeksih na nič) in se riše sam:
       najbližja eden ali dva cela kot avto dirke s škodo (Render.garageCar, garageQuiet), drugi kot ena mreža z vtisnjenimi udarci;
     - odpadli deli so kosi dirke (race.debris, id avta od 2000): preprosta plošča v barvi avta ali kolo.
   Render.ext.parkirani: { hoce(track), clear(), dirka(race, world, tier), frame(camera, tier), info(), blizu(f), debug } (kliče js/render.js)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const g = typeof window !== 'undefined' ? window : globalThis;
  const GROUP = 22;                       // cars within so many metres of a group's first one: one mesh
  const BLIZU = [28, 60, 100];            // the fine copy up to here (by the tier; NIZKA as it was measured), the coarse one beyond
  const DALEC = [240, 420, 600];          // not drawn past this (nor past the fog's end)
  const NEAR = 30, WHOLE = [1, 2, 2];     // a hit car whole (with its damage, as a race car) when among the nearest WHOLE within NEAR m
  const SHY = 0.042, TILT = 0.3;
  const debug = { on: null };             // (0, 1: the harness and the tests; null: as the track says, TRKI_PARKIRANI.velja)
  let root = null, world = null, race = null, park = null, groups = [], byCar = [], mat_ = null, shMat = null, nHit = 0;
  const st = new Map(), bits = [], mine = new Set(), _q = { i: -1 };
  const VO = () => g.SolaVozila, ID0 = () => (typeof TRKI_PARKIRANI !== 'undefined' ? TRKI_PARKIRANI.ID0 : 2000);
  const rgb = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const mat = () => mat_ || (mat_ = VO().mat());

  // does this track's world leave its parked cars to us? (asked by js/render.js before World.build)
  function hoce(track) {
    const id = track && track.def && track.def.id, V = VO();
    if (typeof TRKI_PARKIRANI === 'undefined' || !V || !V.geo || !V.mreza || !Render.garageCar) return false;
    return debug.on != null ? !!debug.on : TRKI_PARKIRANI.velja(id);
  }

  /* ---------------- the standing ones: merged by the group ---------------- */
  // one group's cars in one mesh (as SolaVozila.mreza; each car's run of indices kept, od: it is taken out when the car is hit)
  function merge(K, far) {
    const V = VO(), Gs = K.cars.map(q => V.geo(q.m.id, far)); let nv = 0, ni = 0; for (const G of Gs) { nv += G.n + 4; ni += G.i.length + 6; }
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), od = [];
    let v = 0, k = 0;
    K.cars.forEach((q, j) => {
      const G = Gs[j], c = Math.cos(q.a0), s = Math.sin(q.a0), col = rgb(q.col), p = G.p, n = G.nr, k0 = k;
      for (let i = 0; i < G.i.length; i++) I[k++] = G.i[i] + v;
      for (let i = 0; i < G.n; i++, v++) {
        const t = i * 3, a = v * 3, b = v * 4;
        P[a] = q.x0 + c * p[t] - s * p[t + 2]; P[a + 1] = q.y + p[t + 1]; P[a + 2] = q.z0 + s * p[t] + c * p[t + 2];
        N[b] = Math.round((c * n[t] - s * n[t + 2]) * 127); N[b + 1] = Math.round(n[t + 1] * 127); N[b + 2] = Math.round((s * n[t] + c * n[t + 2]) * 127);
        for (let e = 0; e < 3; e++) C[b + e] = Math.min(255, Math.round((G.c[t + e] + G.w[i] * col[e]) * 255));
      }
      // the dark patch under it (the old simple car's: js/world.js parkedCar)
      const hl = q.m.len / 2, hw = q.m.wid / 2 - 0.02, a0 = v;
      for (const e of [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]]) { const a = v * 3, b = v * 4; P[a] = q.x0 + c * e[0] - s * e[1]; P[a + 1] = q.y + 0.015; P[a + 2] = q.z0 + s * e[0] + c * e[1]; N[b + 1] = -127; C[b] = 122; C[b + 1] = 124; C[b + 2] = 122; v++; }   // (its normal down: no sun and no shine on it, so lit from below only and lighter in itself)
      I[k++] = a0; I[k++] = a0 + 2; I[k++] = a0 + 1; I[k++] = a0; I[k++] = a0 + 3; I[k++] = a0 + 2;
      od.push([k0, k]);
    });
    const B = new THREE.BufferGeometry(), four = (arr) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(arr, 4), 3, 0, true);
    B.setAttribute('position', new THREE.BufferAttribute(P, 3)); B.setAttribute('normal', four(N)); B.setAttribute('color', four(C)); B.setIndex(new THREE.BufferAttribute(I, 1));
    B.computeBoundingSphere();
    const M = new THREE.Mesh(B, mat()); M.matrixAutoUpdate = false; M.castShadow = !far; M.receiveShadow = true; M.name = far ? 'parkirani-dalec' : 'parkirani-blizu';
    M.userData.od = od; M.userData.I0 = I.slice(); M.userData.nv = nv; return M;
  }
  function make(W, P) {
    root = new THREE.Group(); root.name = 'parkirani'; W.root.add(root); world = W;
    for (const q of P.list) {
      let K = null; for (const k of groups) if (Math.abs(q.x0 - k.x) < GROUP && Math.abs(q.z0 - k.z) < GROUP && Math.abs(q.y - k.y) < 6) { K = k; break; }
      if (!K) groups.push(K = { x: q.x0, z: q.z0, y: q.y, cars: [], live: 0, near: false, fine: null, far: null, c: null, r: 0 });
      byCar[q.i] = { K, j: K.cars.length, on: true }; K.cars.push(q); K.live++;
    }
    for (const K of groups) {
      K.fine = merge(K, false); K.far = merge(K, true); K.fine.visible = false;
      const s = K.far.geometry.boundingSphere; K.c = s.center; K.r = s.radius;
      root.add(K.fine); root.add(K.far); K.fine.userData.sred = K.fine.geometry.boundingSphere.center;
    }
  }
  // a car in or out of its group's meshes
  function show(i, on) {
    const e = byCar[i]; if (!e || e.on === on) return; e.on = on; e.K.live += on ? 1 : -1;
    for (const M of [e.K.fine, e.K.far]) {
      const I = M.geometry.index.array, r = M.userData.od[e.j], I0 = M.userData.I0;
      for (let k = r[0]; k < r[1]; k++) I[k] = on ? I0[k] : 0;
      M.geometry.index.needsUpdate = true;
    }
  }

  /* ---------------- the hit ones: each its own (js/sola/parkirani.js) ---------------- */
  // a plain copy of one car, its knocks pressed in (one draw call); far: the coarse one with no shadow
  function plain(q, far) {
    const m = VO().mreza([{ id: q.m.id, x: 0, z: 0, a: 0, col: q.col }], mat(), far), p = m.geometry.attributes.position, hl = q.m.len / 2, hw = q.m.wid / 2;
    for (const d of q.car.dents) {
      if (d.top) continue; const l = Math.hypot(d.lx / hl, d.lz / hw) || 1, side = Math.abs(d.lx) / hl < Math.abs(d.lz) / hw, R = 0.55 + d.amt, D = Math.min(0.32, d.amt * 0.6), cx = d.lx / l * Math.min(1.1, l), cz = d.lz / l * Math.min(1.1, l);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), k = 1 - Math.hypot(x - cx, z - cz) / R; if (k <= 0) continue;
        if (side) p.setZ(i, z - Math.sign(cz) * D * k); else p.setX(i, x - Math.sign(cx) * D * k);
      }
    }
    m.castShadow = !far; m.receiveShadow = true; m.matrixAutoUpdate = true; m.rotation.order = 'YXZ'; m.name = 'parkirani-zadet'; return m;
  }
  // the dark patch under a hit car (soft, over the ground it has slid onto)
  function patch(q) {
    const hl = q.m.len / 2 - 0.1, hw = q.m.wid / 2 - 0.12, X = [-hl - 0.45, -hl, hl, hl + 0.45], Z = [-hw - 0.4, -hw, hw, hw + 0.4], p = [], c = [], I = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { p.push(X[i], 0, Z[j]); const k = i % 3 && j % 3 ? 0.5 : 1; c.push(k, k, k); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 4; I.push(a, a + 1, b + 1, a, b + 1, b); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setIndex(I);
    if (!shMat) { shMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); shMat.premultipliedAlpha = false; }
    const m = new THREE.Mesh(G, shMat); m.renderOrder = 0.3; m.rotation.order = 'YXZ'; m.name = 'parkirani-zadet-senca'; return m;
  }
  const drop = (m) => { if (m) { if (m.parent) m.parent.remove(m); if (m.geometry) m.geometry.dispose(); } };
  function noView(s) { if (s.view) { if (s.view.grp.parent) s.view.grp.parent.remove(s.view.grp); Render.garageFree(s.view); s.view = null; } }
  function whole(q, s) {
    let v = null; try { v = Render.garageCar(q.m, q.col, 0, false); } catch (e) { return false; }
    if (!v || !v.grp) return false;
    v.grp.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; const G = o.geometry && o.geometry.parameters; if (G && G.width === 0.86 && G.height === 0.86) o.visible = false; });   // (no number on a parked car)
    for (const w of [].concat(v.wf || [], v.wr || [], v.wm || [])) if (w && w.traverse) w.traverse(o => { o.castShadow = false; });   // (the wheels' shadow falls into the body's own)
    v.grp.rotation.order = 'YXZ'; root.add(v.grp); s.view = v; s.nd = -1; return true;
  }
  const mark = (c) => c.dents.length + c.dmg + c.winOut.reduce((a, b) => a + (+b || 0), 0) + c.lightOut.reduce((a, b) => a + (+b || 0), 0) + Object.keys(c.lost).length * 10;
  function dress(q, s) {
    const c = q.car;
    Render.garageQuiet(s.view, { dmg: c.dmg, dz: c.dz, cd: c.cd, roof: c.roofDmg, lost: Object.keys(c.lost), luc: c.lightOut, lamp1: c.lamp1, okna: c.winOut.slice(), wl: 0, udarci: c.dents }, { m: q.m, color: q.col, num: 0, stripe: false });
  }
  // the ground under a point: the road's own surface on the road, the world's terrain from 1.5 m beyond its edge, between them from one to the other
  function surf(x, z, hint) {
    const T = race.track, G = world && world.groundH; T.query(x, z, hint, _q); const ry = T.yAt(_q); if (!G) return ry;
    const t = Math.max(0, Math.min(1, (Math.abs(_q.d) - T.w) / 1.5)); if (t <= 0) return ry;
    const h = G(x, z); return Number.isFinite(h) ? ry + (h - ry) * t : ry;
  }
  // a car's height and lean on the ground at (x, z, h): [y, pitch, roll] from the ground under its four wheels
  function lie(m, x, z, h, hint, out) {
    const ch = Math.cos(h), sh = Math.sin(h), u = m.len * 0.32, w = m.wid * 0.4;
    const f = surf(x + ch * u, z + sh * u, hint), b = surf(x - ch * u, z - sh * u, hint), l = surf(x + sh * w, z - ch * w, hint), r = surf(x - sh * w, z + ch * w, hint);
    out[0] = (f + b + l + r) / 4; out[1] = Math.max(-TILT, Math.min(TILT, Math.atan2(f - b, 2 * u))); out[2] = Math.max(-TILT, Math.min(TILT, Math.atan2(l - r, 2 * w))); return out;
  }
  const _l = [0, 0, 0];
  // where it is drawn: as it stood (level, at its place's height) where it was parked, on the ground as it lies from 3 m on
  function pose(q, s) {
    const c = q.car; if (s.px === c.x && s.pz === c.z && s.ph === c.h) return;
    s.px = c.x; s.pz = c.z; s.ph = c.h;
    if (s.dy == null) s.dy = q.y - lie(q.m, q.x0, q.z0, q.a0, q.qi, _l)[0];
    lie(q.m, c.x, c.z, c.h, c.q && c.q.i >= 0 ? c.q.i : q.qi, _l);
    const k = Math.min(1, Math.hypot(c.x - q.x0, c.z - q.z0) / 3);
    s.y = _l[0] + s.dy * (1 - k); s.pitch = _l[1] * k; s.roll = _l[2] * k;
  }
  function cars(p, t, now, far) {
    const K = WHOLE[t], bl = BLIZU[t], order = [];
    for (const [q, s] of st) { s.d = Math.hypot(q.car.x - p.x, q.car.z - p.z); order.push(q); }
    order.sort((a, b) => { const A = st.get(a), B = st.get(b); return A.d - (A.view ? 4 : 0) - (B.d - (B.view ? 4 : 0)); });   // (one with a view keeps it unless another is 4 m nearer)
    let made = false;
    order.forEach((q, k) => {
      const s = st.get(q), c = q.car, near = k < K && s.d < NEAR + (s.view ? 8 : 0), m0 = mark(c), vis = s.d < far;
      if ((!near || !vis) && s.view) noView(s);
      if (near && vis && !s.view && !made) made = whole(q, s);   // (one a frame)
      if (s.view) { if (s.nd !== m0 && (s.nd < 0 || now - s.dt > 150)) { dress(q, s); s.nd = m0; s.dt = now; } if (s.one) { drop(s.one); s.one = null; } }
      else if (vis) { const f = s.d > bl + (s.f1 ? -3 : 3); if (!s.one || s.n1 !== m0 || s.f1 !== f) { drop(s.one); s.one = plain(q, f); s.n1 = m0; s.f1 = f; root.add(s.one); } }
      if (!s.sh) { s.sh = patch(q); root.add(s.sh); }
      pose(q, s);
      s.sh.visible = vis; s.sh.position.set(c.x, s.y + SHY, c.z); s.sh.rotation.set(s.roll, -c.h, s.pitch);
      const o = s.view ? s.view.grp : s.one; if (o) { o.visible = vis; o.position.set(c.x, s.y, c.z); o.rotation.set(s.roll, -c.h, s.pitch); }
    });
  }
  // the parts knocked off them: the race's own pieces (Core: they fly, roll and lie, a car runs into them), drawn as a plain panel or a wheel
  function debris() {
    const D = race.debris; if (!D) return; const id0 = ID0();
    for (const d of D) {
      if (d.dead || d.car < id0 || mine.has(d)) continue; const q = park.list[d.car - id0]; if (!q) continue;
      const w = d.wh, r = d.r || 0.3, G = w ? new THREE.CylinderGeometry(r, r, 0.22, 14).rotateX(Math.PI / 2) : new THREE.BoxGeometry(Math.max(0.3, r * 1.5), Math.max(0.03, Math.min(0.08, (d.h || 0.05) * 2)), Math.max(0.25, r * 1.1));
      const m = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ color: w || /bumper|splitter|skirt/.test(d.part) ? 0x3a3b3e : q.col })); m.castShadow = true; m.rotation.order = 'YXZ'; m.name = 'parkirani-kos';
      d.mesh = m; mine.add(d); root.add(m); bits.push({ d, m });
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const d = bits[i].d, m = bits[i].m; if (d.dead || D.indexOf(d) < 0) { drop(m); m.material.dispose(); bits.splice(i, 1); mine.delete(d); continue; }
      if (!d.mesh) d.mesh = m;   // (the race drawn afresh: still ours)
      m.position.set(d.x, d.y, d.z); m.rotation.set(d.rx, -d.yaw, d.rz);
    }
  }

  /* ---------------- called by js/render.js ---------------- */
  function loose() {
    for (const s of st.values()) { noView(s); drop(s.one); drop(s.sh); } st.clear();
    for (const b of bits) { drop(b.m); b.m.material.dispose(); if (b.d.mesh === b.m) b.d.mesh = true; } bits.length = 0; mine.clear(); nHit = 0;
  }
  // before the old world is let go (and whenever there is nothing of ours to draw)
  function clear() {
    loose();
    for (const K of groups) { drop(K.fine); drop(K.far); } groups = []; byCar = [];
    if (mat_) mat_.dispose(); if (shMat) shMat.dispose(); mat_ = shMat = null;
    if (root && root.parent) root.parent.remove(root); root = world = race = park = null;
  }
  // a race beside the world's parked cars (attachRace): a new race on the same world has them all back at their places
  function dirka(R, W) {
    const P = R && R.parked;
    if (!P || !W || !W.root || !P.list.length || !VO()) { clear(); return; }
    if (root && world === W && root.parent === W.root && park && park.list.length === P.list.length) { loose(); for (let i = 0; i < byCar.length; i++) show(i, true); }
    else { clear(); make(W, P); }
    race = R; park = P; nHit = 0;
  }
  function frame(cam, tier) {
    if (!root || !race || !park || !cam) return;
    const p = cam.position, t = tier === 0 ? 0 : tier === 1 ? 1 : 2, now = g.performance ? g.performance.now() : 0;
    while (nHit < park.hit.length) { const q = park.hit[nHit++]; show(q.i, false); st.set(q, { view: null, one: null, sh: null, d: 0, nd: -1, dt: 0, n1: -1, f1: false, dy: null, y: q.y, pitch: 0, roll: 0, px: NaN, pz: NaN, ph: NaN }); }
    let far = DALEC[t]; { let s = root; while (s.parent) s = s.parent; if (s.fog && s.fog.far) far = Math.min(far, s.fog.far + 20); }
    const bl = BLIZU[t];
    for (const K of groups) {
      if (!K.live) { K.fine.visible = K.far.visible = false; continue; }
      const d = Math.hypot(p.x - K.c.x, p.y - K.c.y, p.z - K.c.z) - K.r, vis = d < far;
      K.near = d < bl + (K.near ? 3 : -3);
      K.fine.visible = vis && K.near; K.far.visible = vis && !K.near;
    }
    if (st.size) cars(p, t, now, far);
    if (bits.length || park.hit.length) debris();
  }
  function info() {
    let whole = 0, one = 0, fine = 0, coarse = 0; for (const s of st.values()) { if (s.view) whole++; if (s.one) one++; }
    for (const K of groups) { if (K.fine.visible) fine++; if (K.far.visible) coarse++; }
    return { on: !!root, cars: park ? park.list.length : 0, groups: groups.length, fine, coarse, hit: st.size, whole, one, bits: bits.length };
  }
  // the groups near by, one after another (SREDNJA, VISOKA: only their triangles that count are drawn, js/render-tekmeci.js and js/render-gneca.js)
  const blizu = (f) => { for (const K of groups) if (K.fine.visible) f(K.fine); };
  Render.ext.parkirani = { hoce, clear, dirka, frame, info, blizu, debug };
})();
