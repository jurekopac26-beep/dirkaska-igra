/* Šola vožnje · the parked cars of the parking lot, knocked (js/sola/parkirani.js, K1618, #2406 point B): driven into they move and get
   damaged as a rival in the race does. Until somebody comes at one it is a solid body (js/sola/telesa.js) in the lot's merged mesh, as ever;
   just before the touch the body gives way to a Core.Car (outside race.cars: no driver, no physics step of its own), the knock is the race's
   own (Core.carCollide: the push, the dents, the glass, the parts), it slides on its four locked tyres, pushes the next one and is stopped by
   the fence and the lamp posts. At rest and with nobody near it is a solid body again, where it stands. Knocked it leaves the merged mesh
   and is drawn whole (Render.garageCar with the race's dents), the nearest few; the others as one dented mesh each (one draw call).
   The player's own driving is not touched: nothing is swapped until a car is at arm's length. The four the game has no model as long as
   (the bus, the fire engine and the two with a semi-trailer, P28) move too, each as one stiff box of its own length and weight in the same
   knock: a car's push moves 12 to 35 t by a hand's breadth, a lorry's by more; always drawn as the lot's own mesh with the race's damage laid
   on it (the dents pressed in and creased, the paint scraped, the panes and the lamps the knock broke), as are the cars past the nearest few.
   - knocked(): the cars knocked so far [{ i, car, x0, z0, a0 }]; count(): active, whole meshes, plain meshes (tests, measurements);
     shape(i, far): the mesh of the knocked vehicle `i` with its damage on, as the plain copy draws it (tests) */
(function () {
  'use strict';
  const g = typeof window !== 'undefined' ? window : globalThis, S = g.Sola;
  if (!S || !S.add) return;
  const MU = 0.75, GR = 9.81, LEAD = 0.12, MARGIN = 0.35, BACK = 3, REST = 1, FAR = 170, NEAR = 40, BLIZU = 45, WHOLE = 4, ID0 = 300;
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
  // a plain copy of one vehicle with the race's damage on it (one draw call; far: the coarse copy from BLIZU on, no shadow). What the knock
  // left on the car (Core.carCollide: its dents, panes, lamps) is laid on the lot's own mesh: the sheet cut finer round a dent (a bus's side
  // is one panel: nothing to bend), pressed in and creased, its normals anew (the light shows the hollow), the paint scraped to the metal,
  // the panes there broken (a hole with pale splinters) and the lamps of a broken corner dark. The heavy ones are always drawn so (P28)
  const rgb = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
  const EDGE = 0.26, TRIS = 60000, BARE = [0.47, 0.48, 0.5], HOLE = [0.05, 0.06, 0.07], SHARD = [0.8, 0.84, 0.86], DEAD = [0.13, 0.11, 0.11];
  const noise = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
  // the dents as the mesh takes them: the centre on the box's edge, the reach and the depth by the knock (a heavy one's sheet gives more)
  function dentsOf(q) {
    const hl = q.m.len / 2, hw = q.m.wid / 2, D = [];
    for (const d of q.car.dents) {
      if (d.top || !(d.amt > 0)) continue; const l = Math.hypot(d.lx / hl, d.lz / hw) || 1, k = Math.min(1.1, l) / l;
      D.push({ x: d.lx * k, z: d.lz * k, side: Math.abs(d.lx) / hl < Math.abs(d.lz) / hw, R: q.big ? Math.min(1.5, 0.7 + d.amt * 2) : 0.55 + d.amt, D: q.big ? Math.min(0.42, 0.06 + d.amt * 2.2) : Math.min(0.32, 0.03 + d.amt * 0.6), a: d.amt });
    }
    return D;
  }
  // the triangles with an edge longer than EDGE within a dent's reach cut in two at that edge, till none is left (an edge is cut the same
  // in both triangles that share it: no slit between them)
  function cut(P, N, C, W, I, D) {
    const mid = new Map(), out = [], st = I.slice();
    const reach = (a, b) => {
      const ax = P[a * 3], az = P[a * 3 + 2], bx = P[b * 3], bz = P[b * 3 + 2], dy = P[b * 3 + 1] - P[a * 3 + 1], L2 = (bx - ax) * (bx - ax) + dy * dy + (bz - az) * (bz - az); if (L2 <= EDGE * EDGE) return 0;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, h = Math.hypot(bx - ax, bz - az) / 2;
      for (const d of D) if (Math.hypot(mx - d.x, mz - d.z) < d.R + h) return L2;
      return 0;
    };
    const half = (a, b) => {
      const k = a < b ? a * 2097152 + b : b * 2097152 + a; let v = mid.get(k); if (v !== undefined) return v;
      v = W.length; mid.set(k, v); W.push((W[a] + W[b]) / 2);
      for (let e = 0; e < 3; e++) { P.push((P[a * 3 + e] + P[b * 3 + e]) / 2); N.push((N[a * 3 + e] + N[b * 3 + e]) / 2); C.push((C[a * 3 + e] + C[b * 3 + e]) / 2); }
      return v;
    };
    while (st.length) {
      const t2 = st.pop(), t1 = st.pop(), t0 = st.pop(), e0 = reach(t0, t1), e1 = reach(t1, t2), e2 = reach(t2, t0), m = Math.max(e0, e1, e2);
      if (!m || out.length + st.length > TRIS * 3) { out.push(t0, t1, t2); continue; }
      const a = m === e0 ? t0 : m === e1 ? t1 : t2, b = m === e0 ? t1 : m === e1 ? t2 : t0, o = m === e0 ? t2 : m === e1 ? t0 : t1, v = half(a, b);
      st.push(a, v, o, v, b, o);
    }
    return out;
  }
  // the mesh of `q` as it is after its knocks: { P, N, C (0..1), I, n0 (the points of the whole one), bent (points moved), dark (points of panes and lamps out), deep (m, the deepest) }
  function shape(q, far) {
    const G = g.SolaVozila.geo(q.src.id, far), c = q.car, hl = q.m.len / 2, col = rgb(q.src.col), n0 = G.n, D = dentsOf(q); let bent = 0, dark = 0, deep = 0;
    const P = Array.from(G.p), N = Array.from(G.nr), W = Array.from(G.w), C = new Array(n0 * 3); let I = Array.from(G.i);
    for (let i = 0; i < n0; i++) for (let e = 0; e < 3; e++) C[i * 3 + e] = Math.min(1, G.c[i * 3 + e] + G.w[i] * col[e]);
    if (D.length) {
      I = cut(P, N, C, W, I, D);
      const n = W.length, moved = new Uint8Array(n), X = P.slice(), CAP = q.big ? 0.5 : 0.38, lerp3 = (i, to, t) => { for (let e = 0; e < 3; e++) C[i * 3 + e] += (to[e] - C[i * 3 + e]) * t; };
      for (let i = 0; i < n; i++) {
        const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2], r = C[i * 3], gr = C[i * 3 + 1], b = C[i * 3 + 2], nx = N[i * 3], nz = N[i * 3 + 2];
        // (what the point is: the paint, a pane (dark, bluish, over the wheels), a lamp at an end)
        const paint = W[i] > 0.5, pane = !paint && W[i] < 0.2 && y > 1.05 && Math.max(r, gr, b) < 0.56 && b > r + 0.03, lamp = !paint && W[i] < 0.3 && y > 0.3 && y < 1.7 && Math.abs(x) > hl - 0.45 && (x > 0 ? Math.min(r, gr) > 0.8 : r > 0.6 && gr < 0.4);
        const win = pane ? c.winOut[nx > 0.6 ? 0 : nx < -0.6 ? 1 : nz < 0 ? 2 : 3] : 0; let s1 = 0, brk = 0, px = 0, pz = 0;
        for (const d of D) {
          const l = Math.hypot(x - d.x, z - d.z), k = 1 - l / d.R;
          if (pane && l < d.R + (win ? 1.3 : 0.3)) brk = 1;
          if (k <= 0) continue;
          const s = k * k * (3 - 2 * k), push = d.D * s * (0.75 + 0.5 * noise(x, y, z));   // (creased: no two points alike)
          if (d.side) pz -= Math.sign(d.z) * push; else px -= Math.sign(d.x) * push;
          if (!moved[i]) { moved[i] = 1; bent++; } s1 = Math.max(s1, s * Math.min(1, 0.45 + d.a));
        }
        if (moved[i]) {   // (many knocks on one place: no deeper than the sheet has room to go)
          const l = Math.hypot(px, pz), k = l > CAP ? CAP / l : 1; P[i * 3] += px * k; P[i * 3 + 2] += pz * k; if (l * k > deep) deep = l * k;
        }
        if (brk) { lerp3(i, noise(z, x, y) > 0.86 ? SHARD : HOLE, 0.92); dark++; }
        else if (s1 > 0) { if (paint) lerp3(i, BARE, Math.min(0.85, s1 * (noise(y, z, x) > 0.3 ? 1 : 0.3))); for (let e = 0; e < 3; e++) C[i * 3 + e] *= 1 - 0.22 * s1; }
        if (lamp && c.lightOut[(x > 0 ? 0 : 2) + (z < 0 ? 0 : 1)]) { lerp3(i, DEAD, 1); dark++; }
      }
      // the normals of what moved: its triangles', turned as the sheet's own were
      const A = new Float32Array(n * 3);
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t], b = I[t + 1], o = I[t + 2]; if (!(moved[a] | moved[b] | moved[o])) continue;
        const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[o * 3] - P[a * 3], vy = P[o * 3 + 1] - P[a * 3 + 1], vz = P[o * 3 + 2] - P[a * 3 + 2];
        let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
        if (fx * (N[a * 3] + N[b * 3] + N[o * 3]) + fy * (N[a * 3 + 1] + N[b * 3 + 1] + N[o * 3 + 1]) + fz * (N[a * 3 + 2] + N[b * 3 + 2] + N[o * 3 + 2]) < 0) { fx = -fx; fy = -fy; fz = -fz; }
        for (const i of [a, b, o]) { A[i * 3] += fx; A[i * 3 + 1] += fy; A[i * 3 + 2] += fz; }
      }
      for (let i = 0; i < n; i++) { if (!moved[i]) continue; const l = Math.hypot(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]); if (l > 1e-9) for (let e = 0; e < 3; e++) N[i * 3 + e] = A[i * 3 + e] / l; }
    }
    return { P, N, C, I, n0, bent, dark, deep };
  }
  function plain(q, far) {
    const THREE = g.THREE, S = shape(q, far), B = new THREE.BufferGeometry();
    B.setAttribute('position', new THREE.Float32BufferAttribute(S.P, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(S.N, 3));
    B.setAttribute('color', new THREE.Float32BufferAttribute(S.C, 3)); B.setIndex(S.I); B.computeBoundingSphere();
    const m = new THREE.Mesh(B, mat()); m.castShadow = !far; m.receiveShadow = true; m.name = 'sola-park-zadet'; m.userData.skoda = { n0: S.n0, n: S.P.length / 3, bent: S.bent, dark: S.dark, deep: S.deep }; return m;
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
    let k = 0;
    order.forEach((q) => {
      const c = q.car, near = !q.big && k < K && q.d < NEAR + (q.view ? 8 : 0) && ++k > 0, m0 = mark(c);   // (the nearest K of those with a model of the race's; a heavy one takes no place among them)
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
    knocked: () => hit.map(q => ({ i: q.i, id: q.src.id, big: q.big, car: q.car, x0: q.src.x, z0: q.src.z, a0: q.src.a, on: q.on, view: !!q.view, look: q.one ? q.one.userData.skoda : null })),
    shape: (i, far) => { const q = hit.find(k => k.i === i); return q ? shape(q, !!far) : null; },
    count: () => ({ list: list.length, act: act.length, hit: hit.length, whole: hit.filter(q => q.view).length, plain: hit.filter(q => q.one).length, bits: bits.length })
  };
  g.SolaParkirani = del;
  S.add(del);
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})();
