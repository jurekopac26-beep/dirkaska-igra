/* Šola vožnje · stebricki (T8): the 53 things a car can knock over — striped posts, striped barrels and three low
   divider blocks — and their counter. Sola.add({ id: 'stebricki', ... }); the interfaces: js/sola.js.

   WHERE (the mock-up's plan, maketa-sola/stebricki.js: 17 on the parking lot, 20 on the circuit, 16 in the town), each given
   by its place along the school's path and its offset to the right of it, so they follow the path (PLAN below):
     parking lot  a funnel of four from the grid to the first ring (s 17–38; clear of the
                  player's line from the grid, which is 3.4 m beside the path), the inside of the first left bend (s 59–67), a gate of two
                  barrels before the ring of task 2 (s 91), the corridor at s ≈ 125 (s 121–131), two before the gate (s 294, 299)
     circuit      a wide gate of two barrels after the start line, a row of four, a slalom of four in the chicane, a row of
                  four on the outside of one bend and on the inside of another, a gate of two barrels on the way to the town;
                  start line, grid and finish stay free, and every one stands at least 1.5 m from the rivals' line (T.rl)
     town         a gate of three barrels, four gates/slalom posts on the streets, three blocks closing a parking bay
   A car that keeps to the middle of the path touches none of them: no post stands nearer than 1.5 m to the path's line
   (the car is 0.89 m to a side, the widest post 0.19 m: 0.4 m to spare), the barrels 1.9 m or more.

   HOW THEY ARE HIT — OWN CHECK, NOT SolaTelesa (the choice the task left open, and why):
     a body in SolaTelesa (js/sola/telesa.js) is solid: the core's knock pushes and turns the car at its corner. A post must
     NOT stop or turn the car, and it must count exactly once and then be gone for the physics; add()/remove() of a body in the
     same step as the car's knock cannot promise that (the wall answer of that step has already been given). So this part
     keeps the posts out of SolaTelesa and out of the race's props altogether and tests each car's box (c.corners, c.x, c.z,
     c.h) against each standing post's circle itself, after every physics step (step()), with the stretch since the car's
     last place sampled every 0.6 m so a fast car cannot jump over one. It only READS the cars: nothing in js/core.js and no
     value of a car changes, so a drive is bit for bit the same with and without this part (tests/sola-stebricki.test.js).
     No slow-down either: there is no interface for one outside the core, and writing a car's speed here would be a change
     of the driving physics.
   WHAT HAPPENS: the post is knocked the way the car moves, a little to the side it was hit on, hops, tips over and stays
     lying (a block slides and turns, it does not tip); distance, height and time grow with the car's speed. Own animation,
     drawn from this part's clock (the race's steps), so a pause holds it. A lying post is no longer hit.
   THE COUNTER: ctx.state.stebricki = { zbiti, vseh } — zbiti: knocked by the PLAYER in this drive (a number, never falling
     during a drive), vseh: 53. Read by the HUD (T12), the results (T13) and the parking lot's tasks (T9: −5 points each).
     Any other car knocks a post over as well, but that is not the player's and is not counted.
   AGAIN (Ponovi): made() of the new race stands all of them up and sets the counter to 0; stop() the same.

   DRAWING: three instanced meshes (posts, barrels, blocks; vertex colours, the blocks' two colours per instance), each
     hidden when none of its instances is within 320 m of the camera; instance matrices are rewritten only for the ones in
     flight. Measured in the browser (1280×720): see the numbers at world() below.
   Colours: orange, white, red-orange and a mid grey for the bases (nothing black or very dark); no texts, no marks.
   Limits: the posts stand upright on the ground's height (Sola.ground) and do not lean with a banked road; a lying post
     does not roll and is not hit again. */
(function (g) {
  'use strict';
  const S = g.Sola; if (!S) return;
  const PI = Math.PI, D2R = PI / 180;
  const OR = 0xff6a13, WH = 0xf6f5f0, RD = 0xf0502a, BASE = 0x878b93;

  // kinds: 0 post, 1 barrel, 2 red-orange block, 3 white block. R: the circle a car's box is tested against (a block: two circles
  // along its length); LIE: the tilt and the lift of the lying shape (the mock-up's); HOP: the highest hop.
  const R = [0.19, 0.34, 0.25, 0.25], LIE = [[95.7 * D2R, 0.19], [92.4 * D2R, 0.34], [0, 0], [0, 0]], HOP = [0.46, 0.46, 0.12, 0.12], BLOCK_C = 0.27;
  // [kind, s along the path (m), offset to the right of the path (m), turn from the path's heading (rad)]
  const PLAN = [
    // parking lot (17)
    [0, 17, 1.6], [0, 24, -4.0], [0, 31, -2.8], [0, 38, -3.2],   // off the line from the grid to the first ring (the player starts 3.4 m beside the path)
    [0, 59, -3.2], [0, 61.5, -3.2], [0, 64, -3.2], [0, 66.5, -3.2], [0, 63, -1.5],
    [1, 91, -2.7], [1, 91, 2.7],
    [0, 121, -3.2], [0, 126, -3.2], [0, 131, -3.2], [0, 128.5, -1.5],
    [0, 294, -1.5], [0, 299, 1.5],
    // circuit (20): the start line is at s 325.5
    [1, 338.5, -4.6], [1, 338.5, 4.6],   // (wide: the grid's cars at ±2.6 m and the rivals' line pass between)
    [0, 372.5, -1.5], [0, 381.5, -1.5], [0, 390.5, -1.5], [0, 399.5, -1.5],
    [0, 483.5, -1.5], [0, 490.5, 2.9], [0, 497.5, -1.9], [0, 504.5, 3.9],   // (s 511.5 has grass from −1 m out: the slalom starts 7 m earlier)
    [0, 708.5, -3.5], [0, 715.5, -3.5], [0, 722.5, -3.5], [0, 729.5, -3.5],   // (the outside of the bend: the rivals' line hugs the inside)
    [0, 798.5, 1.5], [0, 808.5, 1.5], [0, 818.5, 1.5], [0, 828.5, 1.5],
    [1, 1025.5, -2.5], [1, 1025.5, 2.5],
    // town (16): the street race's start line (48 m along street 1) is at s 1238.5
    [1, 1262.5, -1.9], [1, 1262.5, 1.9], [1, 1262.5, 5.2],
    [0, 1334.5, -1.6], [0, 1334.5, 1.6],
    [0, 1538.5, 1.6], [0, 1548.5, -1.6], [0, 1558.5, 1.6], [0, 1568.5, -1.6],
    [0, 1610.5, -1.6], [0, 1610.5, 1.6], [0, 1716.5, -1.6], [0, 1716.5, 1.6],
    [2, 1336.5, 6.3, 0.5], [3, 1337.5, 7.2, 0.5], [2, 1338.5, 8.1, 0.5]
  ];
  const VSEH = PLAN.length;

  /* ---- the state (own; ctx.state.stebricki is what the others read) ---- */
  let O = [], laidFor = null;            // the objects: { i, k, x, y, z, h, r, t0 (null: standing), ... the flight }
  let now = 0, zbiti = 0, gen = 0;       // this part's clock (s), the player's count, a number that changes when all stand up again
  let prev = new Map();                  // a car's place after the last step
  const flying = [];                     // indices in flight (drawn every frame until they lie)
  let out = { zbiti: 0, vseh: VSEH };

  // the places from the track's path (once per track)
  function lay(T) {
    if (!T || !T.px) return O;
    if (laidFor === T && O.length === VSEH) return O;
    const gy = (x, z) => { const h = S.ground ? S.ground(x, z) : 0; return (isFinite(h) ? h : 0) + 0.02; };
    O = PLAN.map((p, i) => {
      const f = p[1] / T.ds, a = Math.floor(f) % T.N, b = (a + 1) % T.N, k = f - Math.floor(f);
      const x0 = T.px[a] + (T.px[b] - T.px[a]) * k, z0 = T.pz[a] + (T.pz[b] - T.pz[a]) * k;
      const nx = T.nx[a] + (T.nx[b] - T.nx[a]) * k, nz = T.nz[a] + (T.nz[b] - T.nz[a]) * k;
      const x = x0 + nx * p[2], z = z0 + nz * p[2], h = Math.atan2(T.pz[b] - T.pz[a], T.px[b] - T.px[a]) + (p[3] || 0);
      return { i, k: p[0], s: p[1], x, y: gy(x, z), z, h, r: R[p[0]], t0: null, by: null, lx: x, lz: z, fi: 0, dur: 0, hop: 0, spin: 0 };
    });
    laidFor = T; return O;
  }
  function reset(ctx) {
    for (const o of O) { o.t0 = null; o.by = null; }
    now = 0; zbiti = 0; flying.length = 0; prev = new Map(); gen++;
    out = { zbiti: 0, vseh: VSEH }; if (ctx && ctx.state) ctx.state.stebricki = out;
  }

  // does the car's box at (x, z, h) touch the object?
  function touch(o, x, z, ch, sh, hl, hw) {
    if (o.k >= 2) {   // a block: two circles along its length
      const cx = Math.cos(o.h) * BLOCK_C, cz = Math.sin(o.h) * BLOCK_C;
      return circ(o.x - cx, o.z - cz, o.r, x, z, ch, sh, hl, hw) || circ(o.x + cx, o.z + cz, o.r, x, z, ch, sh, hl, hw);
    }
    return circ(o.x, o.z, o.r, x, z, ch, sh, hl, hw);
  }
  function circ(ox, oz, r, x, z, ch, sh, hl, hw) {
    const dx = ox - x, dz = oz - z, u = dx * ch + dz * sh, v = -dx * sh + dz * ch;
    const eu = Math.max(0, Math.abs(u) - hl), ev = Math.max(0, Math.abs(v) - hw);
    return eu * eu + ev * ev < r * r;
  }
  // knock it over: the flight from the car's motion and the side it was hit on
  function knock(o, c, x, z, h, player) {
    let vx = +c.vx || 0, vz = +c.vz || 0, v = Math.hypot(vx, vz);
    if (v < 0.2) { vx = Math.cos(h); vz = Math.sin(h); v = 0.2; if ((o.x - x) * vx + (o.z - z) * vz < 0) { vx = -vx; vz = -vz; } } else { vx /= v; vz /= v; }
    const side = (-(o.x - x) * vz + (o.z - z) * vx) < 0 ? -1 : 1;   // right (+) or left (−) of the car's motion
    const block = o.k >= 2;
    const ahead = Math.max(0.6, Math.min(6, 0.5 + 0.22 * v)) * (block ? 0.6 : 1), aside = side * Math.max(0.25, Math.min(2.5, 0.2 + 0.09 * v)) * (block ? 0.6 : 1);
    o.lx = o.x + vx * ahead - vz * aside; o.lz = o.z + vz * ahead + vx * aside;
    o.fi = Math.atan2(o.lz - o.z, o.lx - o.x);
    o.dur = Math.max(0.3, Math.min(0.8, 0.25 + 0.02 * v));
    o.hop = Math.max(0.03, Math.min(HOP[o.k], 0.02 * v * (block ? 0.26 : 1)));
    o.spin = side * (block ? 0.9 : 0);
    o.t0 = now; o.by = player ? 'igralec' : 'drugi';
    flying.push(o.i);
    if (player) zbiti++;
  }
  // where and how it is now: out = { x, y, z, yaw, fi, tilt } (yaw: a block's turn; fi/tilt: the direction and angle a post has tipped)
  function pose(o, t, p) {
    p = p || {};
    if (o.t0 == null) { p.x = o.x; p.y = o.y; p.z = o.z; p.yaw = o.h; p.fi = 0; p.tilt = 0; p.rest = true; return p; }
    const q = Math.max(0, Math.min(1, (t - o.t0) / o.dur)), e = 1 - (1 - q) * (1 - q), L = LIE[o.k];
    const w = Math.min(1, q / 0.6), tw = w * w * (3 - 2 * w);
    p.x = o.x + (o.lx - o.x) * e; p.z = o.z + (o.lz - o.z) * e;
    p.y = o.y + L[1] * tw + o.hop * 4 * q * (1 - q);
    p.yaw = o.h + o.spin * e; p.fi = o.fi; p.tilt = L[0] * tw; p.rest = q >= 1;
    return p;
  }

  /* ---- the shapes (y up, the origin at the middle of the base) ---- */
  function shapes() {
    const col = (hex) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    const mk = () => ({ P: [], N: [], C: [], I: [] });
    const side = (G, r0, r1, y0, y1, n, hex) => { const c = col(hex), b = G.P.length / 3;
      for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, cx = Math.cos(a), sz = Math.sin(a);
        G.P.push(cx * r0, y0, sz * r0, cx * r1, y1, sz * r1); G.N.push(cx, 0, sz, cx, 0, sz); G.C.push(c[0], c[1], c[2], c[0], c[1], c[2]); }
      for (let j = 0; j < n; j++) { const a = b + j * 2; G.I.push(a, a + 1, a + 3, a, a + 3, a + 2); } };
    const disc = (G, r, y, n, hex) => { const c = col(hex), b = G.P.length / 3; G.P.push(0, y, 0); G.N.push(0, 1, 0); G.C.push(c[0], c[1], c[2]);
      for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI; G.P.push(Math.cos(a) * r, y, Math.sin(a) * r); G.N.push(0, 1, 0); G.C.push(c[0], c[1], c[2]); }
      for (let j = 0; j < n; j++) G.I.push(b, b + j + 2, b + j + 1); };
    const post = mk();
    side(post, 0.19, 0.17, 0, 0.06, 8, BASE); disc(post, 0.17, 0.06, 8, BASE);
    [[0.06, 0.50, OR], [0.50, 0.62, WH], [0.62, 0.72, OR], [0.72, 0.84, WH], [0.84, 1.0, OR]].forEach((b) => side(post, 0.085, 0.085, b[0], b[1], 6, b[2]));
    disc(post, 0.085, 1.0, 6, OR);
    const barrel = mk();
    side(barrel, 0.34, 0.32, 0, 0.08, 10, BASE); disc(barrel, 0.32, 0.08, 10, BASE);
    [[0.08, 0.26, OR], [0.26, 0.42, WH], [0.42, 0.60, OR], [0.60, 0.76, WH], [0.76, 0.96, OR]].forEach((b) => side(barrel, 0.29, 0.29, b[0], b[1], 10, b[2]));
    disc(barrel, 0.29, 0.96, 10, OR);
    const block = mk();   // a low divider: long axis x, narrower at the top; white here, its colour per instance
    { const a = 0.5, b = 0.21, hh = 0.36, a2 = 0.46, b2 = 0.12;
      const V = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a2, hh, -b2], [a2, hh, -b2], [a2, hh, b2], [-a2, hh, b2]];
      const face = (i0, i1, i2, i3) => { const p = [V[i0], V[i1], V[i2], V[i3]], n0 = block.P.length / 3;
        const ux = p[1][0] - p[0][0], uy = p[1][1] - p[0][1], uz = p[1][2] - p[0][2], vx = p[3][0] - p[0][0], vy = p[3][1] - p[0][1], vz = p[3][2] - p[0][2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        for (const q of p) { block.P.push(q[0], q[1], q[2]); block.N.push(nx, ny, nz); block.C.push(1, 1, 1); }
        block.I.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3); };
      face(4, 7, 6, 5); face(0, 4, 5, 1); face(2, 6, 7, 3); face(1, 5, 6, 2); face(3, 7, 4, 0); }
    return [post, barrel, block];
  }

  /* ---- the world: three instanced meshes ----
     Measured in the browser (1280×720, chase camera, shadows on, Sola.info(); with this part / without it):
       the start on the parking lot   91 calls, 268 079 vertices  /  85, 238 199
       the corridor at s 112          95 calls, 224 018 vertices  /  83, 188 132
       the circuit at s 362           83 calls, 240 722 vertices  /  79, 211 022
       the town at s 1322            137 calls, 239 390 vertices  / 131, 209 510
     so 2 to 12 calls and 21 to 36 thousand vertices of the frame (three calls, the rest are the shadow passes; all 53 objects are
     14 940 vertices a pass). The zone's budget is 170 calls / 600 thousand vertices. */
  let view = null;
  function world(root, tex, api, ctx) {
    const T = (api && api.T) || (ctx && ctx.track); if (!T || typeof THREE === 'undefined') return null;
    lay(T);
    // (two materials: three r128 keeps one program per material, and a program built for the blocks' per-instance colours would ask the
    // posts for an instance colour they do not have)
    const G = shapes(), mat = new THREE.MeshLambertMaterial({ vertexColors: true }), matB = new THREE.MeshLambertMaterial({ vertexColors: true });
    const groups = [O.filter((o) => o.k === 0), O.filter((o) => o.k === 1), O.filter((o) => o.k >= 2)], names = ['posts', 'barrels', 'blocks'];
    const meshes = groups.map((list, j) => {
      if (!list.length) return null;
      const geo = new THREE.BufferGeometry(), s = G[j];
      geo.setAttribute('position', new THREE.Float32BufferAttribute(s.P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(s.N, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(s.C, 3)); geo.setIndex(s.I);
      const m = new THREE.InstancedMesh(geo, j === 2 ? matB : mat, list.length);
      m.name = 'sola-stebricki-' + names[j]; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = false; m.matrixAutoUpdate = false;
      if (j === 2) { const c = new THREE.Color(); list.forEach((o, n) => m.setColorAt(n, c.setHex(o.k === 2 ? RD : WH))); if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      list.forEach((o, n) => { o.mesh = j; o.slot = n; });
      root.add(m); return m;
    });
    view = { meshes, groups, gen: -1 };
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
    const AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1), p = {};
    const put = (o) => { const m = meshes[o.mesh]; if (!m) return true;
      pose(o, now, p); V.set(p.x, p.y, p.z);
      if (o.k >= 2) Q.setFromAxisAngle(AY, -p.yaw);
      else { Q.setFromAxisAngle(AY, -p.fi); Q2.setFromAxisAngle(AZ, -p.tilt); Q.multiply(Q2); }
      M.compose(V, Q, ONE); m.setMatrixAt(o.slot, M); m.instanceMatrix.needsUpdate = true; return p.rest; };
    const frame = (cam) => {
      if (!view) return;
      if (view.gen !== gen) { for (const o of O) put(o); view.gen = gen; }
      for (let n = flying.length - 1; n >= 0; n--) if (put(O[flying[n]])) flying.splice(n, 1);
      if (cam && cam.position) { const cx = cam.position.x, cz = cam.position.z;
        for (let j = 0; j < meshes.length; j++) { const m = meshes[j]; if (!m) continue; let near = false;
          for (const o of groups[j]) { const dx = o.x - cx, dz = o.z - cz; if (dx * dx + dz * dz < 320 * 320) { near = true; break; } }
          m.visible = near; } }
    };
    frame(null);
    return { frame };
  }

  const del = {
    id: 'stebricki', VSEH, PLAN,
    made(race, ctx) { lay(ctx && ctx.track ? ctx.track : race && race.track); reset(ctx); },
    step(dt, P, ctx) {
      now += dt;
      const cars = ctx && ctx.race && ctx.race.cars ? ctx.race.cars : (P ? [P] : []);
      const before = zbiti;
      for (const c of cars) {
        if (!c || !isFinite(c.x) || !isFinite(c.z)) continue;
        const cs = c.corners, hl = cs ? Math.abs(cs[0][0]) : 2.2, hw = cs ? Math.abs(cs[1][1]) : 0.9, reach = hl + hw + 0.9;
        let q = prev.get(c); if (!q) { q = { x: c.x, z: c.z, h: c.h }; prev.set(c, q); }
        let dh = c.h - q.h; while (dh > PI) dh -= 2 * PI; while (dh < -PI) dh += 2 * PI;
        const mx = c.x - q.x, mz = c.z - q.z, d = Math.hypot(mx, mz);
        const n = d > 5 ? 1 : Math.max(1, Math.min(9, Math.ceil(d / 0.6)));   // (more than 5 m in a step: the car was put somewhere else, not driven)
        for (const o of O) {
          if (o.t0 != null) continue;
          const ex = o.x - c.x, ez = o.z - c.z, far = reach + (n > 1 ? d : 0);
          if (ex * ex + ez * ez > far * far) continue;
          for (let k = 1; k <= n; k++) { const f = k / n, x = n > 1 ? q.x + mx * f : c.x, z = n > 1 ? q.z + mz * f : c.z, h = n > 1 ? q.h + dh * f : c.h;
            if (touch(o, x, z, Math.cos(h), Math.sin(h), hl, hw)) { knock(o, c, x, z, h, c === P); break; } }
        }
        q.x = c.x; q.z = c.z; q.h = c.h;
      }
      if (zbiti !== before) { out.zbiti = zbiti; if (ctx && ctx.state) ctx.state.stebricki = out; }
    },
    stop(ctx) { reset(ctx); },
    world,
    // for the tests and the other parts: the objects ({ i, k, s, x, y, z, h, r, t0, by }: t0 null = standing), a pose, the count
    list() { return O; },
    pose(i, t, p) { return pose(O[i], t == null ? now : t, p); },
    zbiti() { return zbiti; },
    ura() { return now; }
  };
  S.add(del);
  g.SolaStebricki = del;
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})(typeof globalThis !== 'undefined' ? globalThis : this);
