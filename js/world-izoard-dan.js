/* =========================================================================
   WORLD — Izoard, France: the race day on the D902 (docs/proge/izoard.md, »Dan dirke»), the road closed for a hill climb run the French way
   (course de côte). On top of the shared world of the passes (js/world-prelaz.js, PL_LOOK.izoard) and of the furniture along the road
   (js/world-izoard-obcestje.js); its hooks pre and extra wrapped once more. As the rules of the French hill climbs say (FFSA, RTS des courses
   de côte: everything outside the public's zones closed with red-and-white tape or site fencing; the straw bales tied to the guardrail; a
   marshal post with an extinguisher and the flags, its marshals in orange as FIA Appendix H; at the start the ambulance, the fire service's
   van and the breakdown truck); all generic: no names, letters, logos or sponsors on anything. Graphics only, into the scenery's chunks and
   the crowd's (no new draw calls); everything stands past the barrier line, nothing on the road: the driving and the physics untouched.
   One switch: DAN_DIRKE = false and the road is as on any other day.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.izoard) return;
  const API = World.api, LK = API.PL_LOOK.izoard;
  const { box, cyl, cone, caGround, parkedCar, crowdPut, vrNear } = API;   // (API.crAt, API.vrFar read when used)
  let T; API.sync.push(() => { ({ T } = API); });

  // the switch: false = no race day at all
  const DAN_DIRKE = true;
  // the variant (P991, docs/slike/izoard-dan-dirke/): 'A' the closure only, 'B' a French hill climb (chosen), 'C' B and a busy day (motorhomes,
  // camps, more people); ?izDan=A|B|C|0 in the address only for the pictures of the question
  let KIND = 'B';
  try { const m = typeof location !== 'undefined' && /[?&]izDan=([ABC0])/.exec(location.search); if (m) KIND = m[1]; } catch (e) { /* no address */ }
  const ON = DAN_DIRKE && KIND !== '0', HAS = (k) => ON && (k === 'A' || KIND !== 'A') && (k !== 'C' || KIND === 'C');

  const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], ORANGE = [1, 0.5, 0.08], YELLOW = [0.98, 0.84, 0.1], STRAW = [0.85, 0.73, 0.43];
  const STRAW_T = [0.9, 0.8, 0.5], STEEL = [0.7, 0.72, 0.74], STAKE = [0.88, 0.88, 0.86], BLUE = [0.2, 0.42, 0.9], TYRE = [0.2, 0.2, 0.21];
  const MOTORHOMES = [[0.95, 0.95, 0.93], [0.92, 0.9, 0.84], [0.88, 0.9, 0.92]];
  const FANS = [[0.95, 0.85, 0.2], [0.85, 0.2, 0.18], [0.3, 0.55, 0.9], [0.95, 0.95, 0.95], [0.4, 0.7, 0.35], [0.95, 0.55, 0.65]];

  const R = (() => { let s = 99113; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
  const fr = (s, sd, ex) => { const q = API.crAt(Math.max(0, Math.min(T.len - 0.01, s))) || API.crAt(T.len - 2.01), o = (sd > 0 ? q.br : q.bl) + ex;   // (interpolated: the samples are 2 m apart)
    return { x: q.px + q.nx * sd * o, z: q.pz + q.nz * sd * o, i: q.i, a: Math.atan2(q.tz, q.tx), sd, nx: q.nx * sd, nz: q.nz * sd }; };
  const outside = (s) => { const a = T.idx(Math.max(0, s - 18)), b = T.idx(Math.min(T.len - 1, s + 18)), i = T.idx(s);   // (the side away from the turn's centre)
    return (T.tx[b] - T.tx[a]) * T.nx[i] + (T.tz[b] - T.tz[a]) * T.nz[i] > 0 ? -1 : 1; };

  let plan = null;
  function makePlan(o) {
    const def = T.def, S0 = T.startS, SF = T.finishS, curves = (def.curves || []).map(([d]) => [S0 + d]), p = { bales: [], posts: [], tape: [], boards: [], cones: [], water: [], fences: [], cars: [], homes: [], fans: [] };
    const room = (x, z, r) => o && o.exclPush(x, z, r);
    const tape = (s0, s1, sd, ex) => { for (let s = s0; s <= s1 + 0.01; s += 2.5) { const q = fr(s, sd, ex); p.tape.push(q); } p.tape.push(null); };
    const post = (s, sd) => { const q = fr(s, sd, 2.5); p.posts.push(q); room(q.x, q.z, 2.2); tape(s - 9, s + 9, sd, 4.2); };
    // the closure at the foot: the boards across the verges, the cones along them
    for (const sd of [1, -1]) { p.boards.push(fr(S0 - 6, sd, 1.4)); for (let k = 0; k < 6; k++) p.cones.push(fr(S0 - 4 + k * 3, sd, 0.6)); }
    // the marshal posts: at every checkpoint, and (B) before every other hairpin, behind the rail on its outside, short of the bales
    const cps = (def.cps || []).map(([x, z]) => vrNear(x, z).i * T.ds).filter((s) => s > S0 + 40 && s < SF - 40);
    for (const s of cps) post(s - 8, -outside(s));
    if (HAS('B')) curves.forEach(([s], k) => { if (k % 2 === 0 && !cps.some((c) => Math.abs(c - s) < 120)) post(s - 34, outside(s)); });
    if (HAS('B')) {
      // the straw bales against the guardrail on the outside of each hairpin
      for (const [s] of curves) { const sd = outside(s); let l = null;   // (one every ~1.1 m along the rail, ~20 m either side of the apex)
        for (let u = -20; u <= 20; u += 0.25) { const q = fr(s + u, sd, 0.6); if (l && Math.hypot(q.x - l.x, q.z - l.z) < 1.1) continue; l = q; p.bales.push(q); room(q.x, q.z, 1.1); } }
      // the water-filled barriers closing the verges past the finish, the steel crowd fences at the start and at the finish
      for (const sd of [1, -1]) { for (let k = 0; k < 8; k++) p.water.push(fr(SF + 30 + k * 2.1, sd, 0.8));
        for (const s of [S0 + 6, SF - 36]) { for (let k = 0; k < 12; k++) { const q = fr(s + k * 2.5, sd, 1.6); p.fences.push(q); } p.fences.push(null); } }
      // the ambulance, the fire service's van and the breakdown truck, on a level plot by the road above the start
      const sP = S0 + 55, i = T.idx(sP), gd = (sd) => Math.abs(API.vrFar(T.px[i] + T.nx[i] * sd * 16, T.pz[i] + T.nz[i] * sd * 16) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1;
      const c = fr(sP, sd, 6); if (o && o.P) o.P.pads.push({ x: c.x, z: c.z, r: 9, b: 10, h: T.hy[i] - 0.25 }); room(c.x, c.z, 12);
      [[-6.5, WHITE, 4, 'amb'], [0, RED, 4, 'fire'], [6.5, [0.96, 0.78, 0.15], 5, 'tow']].forEach(([u, col, kind, k]) => {
        const ca = Math.cos(c.a), sa = Math.sin(c.a); p.cars.push({ x: c.x + ca * u, z: c.z + sa * u, a: c.a, col, kind, k, sd }); });
    }
    if (HAS('C')) {
      // the motorhomes in the laybys days ahead, and a few more people at the hairpins
      for (const [x, z, r] of def.pulls || []) { const n = vrNear(x, z); if (n.i < 0 || r < 8 || Math.abs(n.i * T.ds - SF) < 160) continue;   // (no room for them in the small one)
        for (let k = 0; k < 3; k++) { const a = Math.atan2(T.tz[n.i], T.tx[n.i]), u = (k - 1) * Math.min(7, r * 0.5); p.homes.push({ x: x + Math.cos(a) * u, z: z + Math.sin(a) * u, a, col: MOTORHOMES[k] }); } }
      for (const [s] of curves) { const sd = -outside(s); for (let k = 0; k < 4; k++) p.fans.push(fr(s + 6 + k * 2.1, sd, 3 + (k & 1) * 0.9)); }
    }
    return p;
  }

  const basePre = LK.pre, base = LK.extra;
  LK.pre = function (o) {
    const r = basePre ? basePre.call(this, o) : undefined;
    if (!T) T = API.T; if (!T || !ON) return r;
    plan = makePlan(o);
    return r;
  };
  LK.extra = function (o) {
    const r = base ? base.call(this, o) : undefined;
    if (!T) T = API.T; if (!T || !ON) return r;
    const st = lay(o, plan || makePlan(null));
    if (o.out) o.out.izoardDan = st;
    return r;
  };

  function lay({ scen, CR, root, matV }, p) {
    const st = { kind: KIND, bales: 0, posts: 0, marshals: 0, tape: 0, boards: 0, cones: 0, water: 0, fences: 0, cars: 0, homes: 0, fans: 0 };
    const gy = (x, z) => caGround(x, z) - 0.03;
    const at = (q, u, v) => [q.x + Math.cos(q.a) * u + q.nx * v, q.z + Math.sin(q.a) * u + q.nz * v];   // (u along the road, v away from it)
    // the many small pieces instanced (IChunks, one shape per 1024 m chunk: the world's vertex budget, tests/golden/perf.json ~900k), each
    // unit shape built along +x with box(); box() turns by -rot in three.js's sense, so the instance by -a; colour from the instance
    const unit = (f) => { const g = new World.GB(); f(g); const geo = g.geometry(); geo.computeBoundingSphere(); return geo; };
    const IB = new API.IChunks(unit(g => box(g, 0, 0, 0, 1.05, 0.89, 0.5, 0, STRAW, STRAW_T, true)), matV, 1024);   // (two bales high as one box: half the vertices, the phone's budget)
    const IT = new API.IChunks(unit(g => box(g, 0, -0.035, 0, 1, 0.07, 0.02, 0, WHITE, WHITE, true)), matV, 1024);
    const IS = new API.IChunks(unit(g => box(g, 0, 0, 0, 0.04, 1.0, 0.04, 0, STAKE, STAKE, true)), matV, 1024);
    const IW = new API.IChunks(unit(g => { box(g, 0, 0, 0, 1.9, 0.5, 0.55, 0, WHITE, WHITE, true); box(g, 0, 0.5, 0, 1.8, 0.3, 0.35, 0, WHITE, WHITE); }), matV, 1024);
    const IF = new API.IChunks(unit(g => {   // a 2.5 m panel of the galvanised crowd fence on its foot
      box(g, -1.25, 0, 0, 0.06, 0.06, 0.7, 0, STEEL, STEEL, true); box(g, 0, 0.08, 0, 2.42, 0.05, 0.05, 0, STEEL, STEEL, true); box(g, 0, 1.08, 0, 2.42, 0.05, 0.05, 0, STEEL, STEEL, true);
      for (let k = 1; k < 10; k++) box(g, (k / 10 - 0.5) * 2.42, 0.1, 0, 0.025, 1.0, 0.025, 0, STEEL, STEEL, true); }), matV, 1024);
    const IP = new API.IChunks(unit(g => {   // the marshal post (u along the road, v away from it): a pole with the yellow flag furled, the red extinguisher, a white board
      cyl(g, 1.4, 0, 0.6, 0.03, 2.4, 5, STAKE, STAKE); box(g, 1.4, 1.6, 0.6, 0.06, 0.7, 0.06, 0, YELLOW, YELLOW, true);
      cyl(g, -0.8, 0, 0.2, 0.09, 0.55, 6, RED, RED);
      for (const u of [-0.7, 0.7]) box(g, u, 0, 1.2, 0.06, 1.4, 0.06, 0, STEEL, STEEL, true);
      box(g, 0, 0.8, 1.2, 1.5, 0.6, 0.04, 0, WHITE, ORANGE); }), matV, 1024);
    const IC = new API.IChunks(unit(g => { box(g, 0, 0, 0, 0.36, 0.04, 0.36, 0, ORANGE, ORANGE, true); cone(g, 0, 0.04, 0, 0.15, 0.5, 6, ORANGE, WHITE, 0); }), matV, 1024);
    for (const q of p.bales) { IB.add(q.x, gy(q.x, q.z), q.z, -(q.a + (R() - 0.5) * 0.06), 1, 1, null); st.bales++; }   // two bales of straw, ~1 x 0.5 x 0.45 m each, one on the other
    for (const q of p.posts) {   // the marshal post: a pole with the yellow flag furled, the red extinguisher, a white board; two marshals in orange
      const pa = -Math.sin(q.a) * q.nx + Math.cos(q.a) * q.nz > 0 ? q.a : q.a + Math.PI;   // (the unit's +v is box()'s local +z: turned round on the other side)
      IP.add(q.x, gy(q.x, q.z), q.z, -pa, 1, 1, null); st.posts++;
      if (CR) for (const u of [-0.2, 0.6]) { const [mx, mz] = at(q, u, 0.1 + R() * 0.4); if (crowdPut(CR, mx, CR.gH(mx, mz), mz, -q.nx, -q.nz, { col: ORANGE, staff: true, pose: 0 }, 0)) st.marshals++; }
    }
    let prev = null;
    for (const q of p.tape) {   // the red-and-white tape on white stakes, in 0.5 m stripes
      if (!q) { prev = null; continue; }
      const y = gy(q.x, q.z); IS.add(q.x, y, q.z, -q.a, 1, 1, null);
      if (prev) { const dx = q.x - prev.x, dz = q.z - prev.z, dy = (y - prev.y), L = Math.hypot(dx, dz), a = Math.atan2(dz, dx), n = Math.max(1, Math.round(L / 0.5));
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; IT.add(prev.x + dx * t, prev.y + dy * t + 0.935, prev.z + dz * t, -a, L / n, 1, k & 1 ? WHITE : RED); } st.tape++; }
      prev = { x: q.x, z: q.z, y };
    }
    const P11 = API.p11(scen, caGround);   // P11: each closure board is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    for (const q of p.boards) P11.kos('zapora', () => {   // the closure board: a red-and-white striped panel on two legs, across the verge   // P11
      const g = scen.get(q.x, q.z), y = gy(q.x, q.z), b = q.a + Math.PI / 2;
      for (const v of [-0.9, 0.9]) { const [lx, lz] = at(q, 0, v + 1); box(g, lx, gy(lx, lz), lz, 0.05, 1.0, 0.05, b, STAKE, STAKE); }
      for (let k = 0; k < 6; k++) { const [cx, cz] = at(q, 0, 1 - 1.05 + k * 0.35 + 0.175); box(g, cx, y + 0.75, cz, 0.03, 0.25, 0.35, q.a, k & 1 ? WHITE : RED, k & 1 ? WHITE : RED); }
      st.boards++;
    });   // P11
    for (const q of p.cones) { IC.add(q.x, gy(q.x, q.z), q.z, -q.a, 1, 1, null); st.cones++; }
    for (let k = 0; k < p.water.length; k++) {   // the plastic water barriers, red and white in turn
      const q = p.water[k]; IW.add(q.x, gy(q.x, q.z), q.z, -q.a, 1, 1, k & 1 ? WHITE : RED); st.water++;
    }
    prev = null;
    for (const q of p.fences) {   // the galvanised crowd fences, 2.5 m panels on their feet
      if (!q) { prev = null; continue; }
      const y = gy(q.x, q.z);
      if (prev) { const L = Math.hypot(q.x - prev.x, q.z - prev.z), a = Math.atan2(q.z - prev.z, q.x - prev.x);
        IF.add((q.x + prev.x) / 2, (y + prev.y) / 2, (q.z + prev.z) / 2, -a, L / 2.5, 1, null); st.fences++; }
      prev = { x: q.x, z: q.z, y };
    }
    for (const c of p.cars) {   // the vans and the truck, a light bar on each; the ambulance's red band, the fire van's white one
      const g = scen.get(c.x, c.z), y = caGround(c.x, c.z);
      parkedCar(g, c.x, y, c.z, c.a, c.col, c.kind, undefined, true); st.cars++;
      box(g, c.x, y + 2.0, c.z, 0.35, 0.1, 1.1, c.a, c.k === 'tow' ? ORANGE : BLUE, c.k === 'tow' ? ORANGE : BLUE);
      const band = c.k === 'amb' ? RED : c.k === 'fire' ? WHITE : null;
      if (band) box(g, c.x, y + 0.9, c.z, 4.3, 0.12, 1.93, c.a, band, null, true);
      if (c.k === 'tow') { const [hx, hz] = [c.x - Math.cos(c.a) * 1.9, c.z - Math.sin(c.a) * 1.9]; box(g, hx, y + 1.0, hz, 0.12, 1.1, 0.12, c.a, ORANGE, ORANGE); }
    }
    for (const h of p.homes) {   // a motorhome: the box, the cab over, the wheels
      const g = scen.get(h.x, h.z), y = caGround(h.x, h.z) - 0.02, ca = Math.cos(h.a), sa = Math.sin(h.a);
      box(g, h.x, y + 0.45, h.z, 6.4, 2.5, 2.3, h.a, h.col, h.col); box(g, h.x + ca * 3.4, y + 0.45, h.z + sa * 3.4, 0.9, 1.5, 2.1, h.a, h.col, h.col);
      box(g, h.x, y + 1.6, h.z, 6.42, 0.5, 2.32, h.a, [0.55, 0.6, 0.68], null, true);
      for (const u of [-2, 2.6]) cyl(g, h.x + ca * u, y, h.z + sa * u, 0.38, 0.5, 6, TYRE, TYRE);
      st.homes++;
    }
    for (const I of [IB, IT, IS, IW, IF, IP, IC]) I.addTo(root, true);
    if (CR) for (const q of p.fans) if (crowdPut(CR, q.x, CR.gH(q.x, q.z), q.z, -q.nx, -q.nz, { shirts: FANS }, 0)) st.fans++;
    return st;
  }
})();
