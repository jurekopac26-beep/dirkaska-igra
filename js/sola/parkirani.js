/* Šola vožnje · the parked cars of the parking lot, knocked (js/sola/parkirani.js, K1618, #2406 point B): driven into they move and get
   damaged as a rival in the race does. Until somebody comes at one it is a solid body (js/sola/telesa.js) in the lot's merged mesh, as ever;
   just before the touch the body gives way to a Core.Car (outside race.cars: no driver, no physics step of its own), the knock is the race's
   own (Core.carCollide: the push, the dents, the glass, the parts), it slides on its four locked tyres, pushes the next one and is stopped by
   the fence and the lamp posts. At rest and with nobody near it is a solid body again, where it stands. Knocked it leaves the merged mesh
   and is drawn whole (Render.garageCar with the race's dents), the nearest few; the others as one dented mesh each (one draw call).
   The player's own driving is not touched: nothing is swapped until a car is at arm's length. The four the game has no model as long as
   (the bus, the fire engine and the two with a semi-trailer, P28) move too, each as one stiff box of its own length and weight in the same
   knock: a car's push moves 12 to 35 t by a hand's breadth, a lorry's by more; always drawn as the lot's own mesh with the dents pressed in.
   - knocked(): the cars knocked so far [{ i, car, x0, z0, a0 }]; count(): active, whole meshes, plain meshes (tests, measurements) */
(function () {
  'use strict';
  const g = typeof window !== 'undefined' ? window : globalThis, S = g.Sola;
  if (!S || !S.add) return;
  const MU = 0.75, GR = 9.81, LEAD = 0.12, MARGIN = 0.35, BACK = 3, REST = 1, FAR = 170, NEAR = 30, BLIZU = 45, WHOLE = 2, ID0 = 300;
  let race = null, list = [], act = [], hit = [], bits = [], back = [], L = null, root = null, api = null, rs = 1;
  const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };   // (the thrown parts' own numbers: the race's stay as they were)
  const T7 = () => g.SolaTelesa || (S.ctx && S.ctx.parts && S.ctx.parts.telesa);
  const lot = () => S.ctx && S.ctx.parts && S.ctx.parts['svet-parkirisce'];
  const reach = (m) => Math.hypot(m.len, m.wid) / 2;

  // one the game has no model as long as: a lorry's model (its own tractor's, where it has one) stretched to the vehicle's own box, with
  // the whole vehicle's weight (kg; the semi-trailer's as the game has it, full) and a turning mass that grows with the length. One stiff
  // box: the trailer does not fold
  const TEZA = { bus: 12500, gasilsko: 14000 }, VLEK = 'kamen';
  function heavy(c, M, len, wid) {
    const own = M.get(c.id), b = own || M.get(VLEK); if (!b || !(len > 0) || !(wid > 0)) return null;
    const m = Object.assign({}, b, { len, wid, mass: (TEZA[c.id] || b.mass) + (own && own.trailer ? own.trailer.mass : 0), kI: b.kI * len / b.len });
    delete m.trailer; return m;
  }
  // the lot's vehicles that can move: those the game has a model of as long as the one that stands there, the others as one heavy box
  function build() {
    const P = lot(), T = race && race.track; list = []; act = []; hit = []; L = null;
    if (!P || !P.layout || !T || !T.px || typeof Core === 'undefined' || !P.bodies.length) return;
    L = P.layout(T);
    const M = new Map(); for (const m of Core.MODELS) M.set(m.id, m);
    L.cars.concat(L.trucks).forEach((c, i) => {
      const len = c.L || c.len; let m = M.get(c.id), big = false;
      if (!m || m.len < len - 0.4) { m = heavy(c, M, len, c.W || c.w); big = true; if (!m) return; }
      list.push({ i, src: c, m, big, body: P.bodies[i], x: c.x, z: c.z, a: c.a, r: reach(m), car: null, on: false, moved: false, still: 0, view: null, one: null, nd: 0, dt: 0 });
    });
  }

  // from a solid body to a car, and back
  function wake(q, P) {
    const t = T7(); if (!t || !q.body || !t.remove(q.body)) return false;
    if (!q.car) {
      const c = q.car = new Core.Car(q.m, { id: ID0 + q.i, name: '', color: q.src.col, phys: P.phys }); c.dmgMode = Math.max(1, P.dmgMode);   // (dented whatever Nastavitve say; the school's own car as a race's, P28)
      c.locked = true;
      if (P.q) Object.assign(c.q, P.q);
    }
    const c = q.car; c.x = c.px = q.x; c.z = c.pz = q.z; c.h = c.ph = q.a; c.vx = c.vz = c.w = 0; c.y = c.py = c.roadY = P.y || 0; c.hitCar = c.hitWall = 0;
    q.on = true; q.still = 0; act.push(q); return true;
  }
  function sleep(q) {
    const t = T7(), k = act.indexOf(q); if (k >= 0) act.splice(k, 1); q.on = false; if (!t) return;
    const c = q.car; if (c && q.moved) { q.x = c.x; q.z = c.z; q.a = c.h; q.body = { x: q.x, z: q.z, hx: q.m.len / 2, hz: q.m.wid / 2, a: q.a, kind: 'car' }; }
    t.add(q.body); back.push(q.body);
  }

  // four locked tyres on the asphalt: each brakes its own way over the ground
  function slide(c, dt) {
    const v = Math.hypot(c.vx, c.vz);
    if (v < 0.06 && Math.abs(c.w) < 0.05) { c.vx = c.vz = c.w = 0; return; }
    const ch = Math.cos(c.h), sh = Math.sin(c.h), u = c.m.len * 0.3, s = c.m.wid * 0.42, im = c.m.mass / c.I; let ax = 0, az = 0, aw = 0;
    for (let k = 0; k < 4; k++) {
      const a = k < 2 ? u : -u, b = k & 1 ? s : -s, rx = ch * a - sh * b, rz = sh * a + ch * b, px = c.vx - c.w * rz, pz = c.vz + c.w * rx, p = Math.hypot(px, pz), f = MU * GR / 4 / Math.max(p, 0.25);
      ax -= px * f; az -= pz * f; aw -= (rx * pz - rz * px) * f * im;
    }
    c.vx += ax * dt; c.vz += az * dt; c.w += aw * dt;
    c.x += c.vx * dt; c.z += c.vz * dt; c.h += c.w * dt;
  }

  // who may touch it in the next moment: a race's car, or another of the lot's on the move
  function closing(q, c, more) {
    const dx = c.x - q.x, dz = c.z - q.z, d = q.r + reach(c.m) + MARGIN + more + Math.hypot(c.vx, c.vz) * LEAD;
    return dx * dx + dz * dz < d * d;
  }
  function rouse(c, P) {
    const k = reach(c.m) + MARGIN + Math.sqrt(c.vx * c.vx + c.vz * c.vz) * LEAD;
    for (let i = 0; i < list.length; i++) { const q = list[i]; if (q.on) continue; const dx = c.x - q.x, d = q.r + k; if (dx > d || dx < -d) continue; const dz = c.z - q.z; if (dx * dx + dz * dz < d * d) wake(q, P); }
  }
  function step(dt, P) {
    if (!race || !list.length || !P || !(dt > 0)) return;
    const cars = race.cars, C = Core;
    for (const c of cars) if (!c.net) rouse(c, P);
    for (let k = 0, n = act.length; k < n; k++) { const c = act[k].car; if (c.vx * c.vx + c.vz * c.vz > 0.01) rouse(c, P); }
    if (!act.length) return;
    const tel = T7();
    for (const q of act) { const c = q.car; c.px = c.x; c.pz = c.z; c.ph = c.h; c.hitCar = c.hitWall = 0; if (c.vx || c.vz || c.w) slide(c, dt); }
    for (let i = 0; i < act.length; i++) {
      const c = act[i].car;
      for (const o of cars) if (!o.net) C.carCollide(o, c);
      for (let j = i + 1; j < act.length; j++) { const o = act[j].car; if (Math.abs(c.vx) + Math.abs(c.vz) + Math.abs(c.w) + Math.abs(o.vx) + Math.abs(o.vz) + Math.abs(o.w) > 0) C.carCollide(c, o); }
    }
    if (tel && tel.moving) tel.moving(act);   // (their whole boxes meet the lamps, the fence, the cars that stand)
    for (let i = act.length - 1; i >= 0; i--) {
      const q = act[i], c = q.car, go = c.vx || c.vz || c.w;
      if (go) C.wallCollide(c, race.track, false, null, dt);
      if (!q.moved && (go || c.x !== q.x || c.z !== q.z || c.dents.length || c.dmg > 0)) { q.moved = true; hit.push(q); }
      if (c.detach.length) { if (race.spawnDebris && !q.big) for (const n of c.detach) race.spawnDebris(c, n, rnd); c.detach.length = 0; }   // (a heavy one is drawn with all its parts on: none lies beside it)
      if (go) { q.still = 0; q.x = c.x; q.z = c.z; q.a = c.h; }
      else {
        q.x = c.x; q.z = c.z; q.a = c.h; q.still += dt;
        if (q.still >= (q.moved ? REST : 0.1) && !cars.some(o => !o.net && closing(q, o, BACK))) { let near = false; for (const o of act) if (o !== q && (o.car.vx || o.car.vz) && closing(q, o.car, 0.5)) near = true; if (!near) sleep(q); }
      }
    }
  }

  /* ---------------- the look ---------------- */
  const glass = (c) => c.winOut.slice();
  // a plain copy of one car, its knocks pressed in (one draw call); far: as the lot's own cells from BLIZU on, the coarse one with no shadow
  function plain(q, far) {
    const VO = g.SolaVozila, m = VO.mreza([{ id: q.src.id, x: 0, z: 0, a: 0, col: q.src.col }], mat(), far), p = m.geometry.attributes.position, hl = q.m.len / 2, hw = q.m.wid / 2;
    for (const d of q.car.dents) {
      if (d.top) continue; const l = Math.hypot(d.lx / hl, d.lz / hw) || 1, side = Math.abs(d.lx) / hl < Math.abs(d.lz) / hw, R = 0.55 + d.amt, D = Math.min(0.32, d.amt * 0.6), cx = d.lx / l * Math.min(1.1, l), cz = d.lz / l * Math.min(1.1, l);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), k = 1 - Math.hypot(x - cx, z - cz) / R; if (k <= 0) continue;
        if (side) p.setZ(i, z - Math.sign(cz) * D * k); else p.setX(i, x - Math.sign(cx) * D * k);
      }
    }
    m.castShadow = !far; m.receiveShadow = true; m.name = 'sola-park-zadet'; return m;
  }
  let mat_ = null; const mat = () => mat_ || (mat_ = g.SolaVozila.mat());
  // the dark patch under a car (as the lot's own, svet-parkirisce.js: that one goes with its place in the merged mesh)
  let shMat = null;
  function patch(q) {
    const THREE = g.THREE, hl = q.m.len / 2 - 0.1, hw = q.m.wid / 2 - 0.12, X = [-hl - 0.45, -hl, hl, hl + 0.45], Z = [-hw - 0.4, -hw, hw, hw + 0.4], p = [], c = [], I = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { p.push(X[i], 0, Z[j]); const k = i % 3 && j % 3 ? 0.5 : 1; c.push(k, k, k); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 4; I.push(a, a + 1, b + 1, a, b + 1, b); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setIndex(I);
    if (!shMat) { shMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); shMat.premultipliedAlpha = false; }
    const m = new THREE.Mesh(G, shMat); m.renderOrder = 0.3; m.name = 'sola-park-zadet-senca'; return m;
  }
  const drop = (m) => { if (m) { if (m.parent) m.parent.remove(m); if (m.geometry) m.geometry.dispose(); } };
  function noView(q) { if (q.view) { root.remove(q.view.grp); Render.garageFree(q.view); q.view = null; } }
  function whole(q) {
    const R = typeof Render === 'undefined' ? null : Render; if (!R || !R.garageCar) return false;
    let v = null; try { v = R.garageCar(q.m, q.src.col, 0, false); } catch (e) { return false; }
    if (!v || !v.grp) return false;
    v.grp.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; const G = o.geometry && o.geometry.parameters; if (G && G.width === 0.86 && G.height === 0.86) o.visible = false; });   // (no number on a parked car)
    for (const w of [].concat(v.wf || [], v.wr || [], v.wm || [])) if (w && w.traverse) w.traverse(o => { o.castShadow = false; });   // (the wheels' shadow falls into the body's own: a pass less of them)
    root.add(v.grp); q.view = v; q.nd = -1; return true;
  }
  const mark = (c) => c.dents.length + c.dmg + c.winOut.reduce((a, b) => a + (+b || 0), 0) + c.lightOut.reduce((a, b) => a + (+b || 0), 0) + Object.keys(c.lost).length * 10;
  function dress(q) {
    const c = q.car;
    Render.garageQuiet(q.view, { dmg: c.dmg, dz: c.dz, cd: c.cd, roof: c.roofDmg, lost: Object.keys(c.lost), luc: c.lightOut, lamp1: c.lamp1, okna: glass(c), wl: 0, udarci: c.dents }, { m: q.m, color: q.src.col, num: 0, stripe: false });
  }
  function frame(cam) {
    if (!cam || !root || !hit.length) { if (bits.length || (race && hit.length)) debris(); return; }
    const p = cam.position, y = api && api.y != null ? api.y : 0, now = g.performance ? g.performance.now() : 0, P = lot(), K = WHOLE;
    for (const q of hit) q.d = Math.hypot(q.x - p.x, q.z - p.z);
    const order = hit.slice().sort((a, b) => a.d - (a.view ? 4 : 0) - (b.d - (b.view ? 4 : 0))); let made = false;   // (one with a view keeps it unless another is 4 m nearer: no swapping back and forth)
    order.forEach((q, k) => {
      const c = q.car, near = !q.big && k < K && q.d < NEAR + (q.view ? 8 : 0), m0 = mark(c);
      if (!near && q.view) noView(q);
      if (near && !q.view && !made) made = whole(q);   // (one a frame)
      if (q.view) { if (q.nd !== m0 && (q.nd < 0 || now - q.dt > 150)) { dress(q); q.nd = m0; q.dt = now; } if (q.one) { drop(q.one); q.one = null; } }
      else { const far = q.d > BLIZU + (q.f1 ? -3 : 3); if (!q.one || q.n1 !== m0 || q.f1 !== far) { drop(q.one); q.one = plain(q, far); q.n1 = m0; q.f1 = far; root.add(q.one); } }
      if (!q.sh) { q.sh = patch(q); root.add(q.sh); if (P && P.skrij) P.skrij(q.i, true); }
      const vis = q.d < FAR; q.sh.visible = vis; q.sh.position.set(c.x, y + SHY, c.z); q.sh.rotation.y = -c.h;
      const o = q.view ? q.view.grp : q.one; o.visible = vis; o.position.set(c.x, y, c.z); o.rotation.set(0, -c.h, 0);
    });
    debris();
  }
  const SHY = 0.042;   // (as the lot's own contact shadows: over the paint)
  // the parts knocked off them: the race's own pieces (Core: they fly, roll and lie, a car runs into them), drawn as a plain panel or a wheel
  function debris() {
    if (!race || !g.THREE || !root) return; const THREE = g.THREE;
    for (const d of race.debris) {
      if (d.mesh || d.dead || d.car < ID0) continue; const q = hit.find(o => o.car.id === d.car); if (!q) continue;
      const w = d.wh, r = d.r || 0.3, G = w ? new THREE.CylinderGeometry(r, r, 0.22, 14).rotateX(Math.PI / 2) : new THREE.BoxGeometry(Math.max(0.3, r * 1.5), Math.max(0.03, Math.min(0.08, (d.h || 0.05) * 2)), Math.max(0.25, r * 1.1));
      const m = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ color: w || /bumper|splitter|skirt/.test(d.part) ? 0x3a3b3e : q.src.col })); m.castShadow = true; m.rotation.order = 'YXZ'; m.name = 'sola-park-kos';
      d.mesh = m; root.add(m); bits.push(d);
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const d = bits[i], m = d.mesh; if (d.dead || !race.debris.includes(d)) { drop(m); m.material.dispose(); bits.splice(i, 1); continue; }
      m.position.set(d.x, d.y, d.z); m.rotation.set(d.rx, -d.yaw, d.rz);
    }
  }

  function clear() {
    const P = lot();
    for (const q of hit) { if (root) noView(q); drop(q.one); drop(q.sh); q.one = q.sh = null; if (P && P.skrij) P.skrij(q.i, false); }
    for (const d of bits) { drop(d.mesh); if (d.mesh && d.mesh.material) d.mesh.material.dispose(); } bits = [];
    list = []; act = []; hit = []; back = []; L = null; rs = 1;
  }
  const del = {
    id: 'parkirani',
    made(R) {
      const t = T7(); if (t && race === R) for (const b of back) t.remove(b);   // (the same drive again: the bodies put back go, the lot lists its own anew)
      clear(); race = R || null;
    },
    begin() { if (race && !list.length) build(); },
    stop() { clear(); race = null; },
    step(dt, P) { if (race && !list.length && !L) build(); step(dt, P); },
    world(r, tex, a) { clear(); root = r; api = a || null; mat_ = null; shMat = null; return { frame }; },
    knocked: () => hit.map(q => ({ i: q.i, id: q.src.id, big: q.big, car: q.car, x0: q.src.x, z0: q.src.z, a0: q.src.a, on: q.on })),
    count: () => ({ list: list.length, act: act.length, hit: hit.length, whole: hit.filter(q => q.view).length, plain: hit.filter(q => q.one).length, bits: bits.length })
  };
  g.SolaParkirani = del;
  S.add(del);
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})();
