/* Šola vožnje T4: the town (cona »mesto«), a fictional place. The street path of the mock-up (branch koncept/sola-voznje, maketa-sola/mesto.js):
   five junctions J0..J4 (the path turns J0 left, J1 right, J2 left, J3 left, J4 left: js/tracks/sola.js, unchanged), the streets between them
   and the side arms, built here from the mock-up's own street strips (the same arcs: the track's centreline lies on them within ~1 m).
   Drawn (del.world): the asphalt, sidewalks with kerbs, the junctions (zebras, stop lines, yield teeth, arrows), lane and parking markings,
   buildings with windows, doors, balconies, cornices, roofs (flat, gable, hip, mansard), dormers, chimneys, shops (glass, plain striped awnings
   or a plain colour band: no lettering), house numbers, lamps, traffic lights, signs without text (STOP, 50, P and the house numbers are the
   only characters), benches, bins, planters, hydrants, a bus shelter, a small fountain square; parked cars (light colours, no makes) in 16 m
   cells, never within 13 m of a junction (the rivals' path through the junctions stays free). Listed solid bodies (del.bodies: buildings, parked
   cars, lamp and signal posts, the fountain): the collisions are T7's. del.surf: 7 paving (sidewalks), 1 kerb, 0 the town's asphalt.
   Cells: every street in ~45 m pieces, every junction one cell; per cell the asphalt, the paving, the base (bodies, roofs, window glass, markings)
   and, near, the details and the plates; frame(cam) hides the cells off the view or too far (Sola.info: the numbers in the report).
   Not here: moving traffic and the street race (T11), pick-ups (T8), guidance (T6), trees, the far land, the sky (T5), the HUD (T12). */
(function () {
  'use strict';
  const PI = Math.PI, HW = 8.8, SW = 4.5, HJ = 13.3, DEP = 14, KH = 0.15, PW = 15.2, EX = -119, EZ = 189.75;
  const GH = 4.0, FH = 3.1, BAY0 = 13, PARK_T = 7.62;

  // a fixed random (the town is the same every drive)
  let seed = 4411;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd(), pick = (A) => A[Math.floor(rnd() * A.length) % A.length];

  // ---- the street network (the mock-up's strips: arcs of 0.5 m steps; at(s, t): t to the right of the heading, straight on past the ends)
  function strip(x, z, a, segs, name) {
    const P = [{ x, z, a }];
    for (const [k, len, R] of segs) { const n = Math.round(len / 0.5), da = k * 0.5 / R, ch = 2 * R * Math.sin(0.25 / R);
      for (let i = 0; i < n; i++) { x += Math.cos(a + da / 2) * ch; z += Math.sin(a + da / 2) * ch; a += da; P.push({ x, z, a }); } }
    const len = (P.length - 1) * 0.5;
    const at = (s, t) => { t = t || 0; let ex = 0; if (s < 0) { ex = s; s = 0; } else if (s > len) { ex = s - len; s = len; }
      const f = s / 0.5, i = Math.min(P.length - 2, Math.floor(f)), u = f - i, p = P[i], q = P[i + 1], a = p.a + (q.a - p.a) * u;
      const px = p.x + (q.x - p.x) * u + Math.cos(a) * ex, pz = p.z + (q.z - p.z) * u + Math.sin(a) * ex;
      return { x: px - Math.sin(a) * t, z: pz + Math.cos(a) * t, a }; };
    return { P, len, at, name, end: P[P.length - 1] };
  }
  const w3 = (k, q, R) => [[k, q, R], [-k, 2 * q, R], [k, q, R]];
  const w5 = (k, q, R) => [[k, q, R], [-k, 2 * q, R], [k, 2 * q, R], [-k, 2 * q, R], [k, q, R]];
  const S = {};
  const J0 = { x: EX, z: EZ + HJ };
  S.w0 = strip(EX - HJ, J0.z, PI, w3(1, 12, 70), 'w0'); S.s0 = strip(EX, J0.z + HJ, PI / 2, w3(-1, 12, 70), 's0'); S.a = strip(EX + HJ, J0.z, 0, w5(1, 19.5, 95), 'a');
  S.sz = strip(EX, EZ, -PI / 2, [[0, 20, 1e6]], 'sz');   // (the approach from the circuit: the circuit's; only the junction's marks)
  const J1 = { x: S.a.end.x + HJ, z: S.a.end.z };
  S.n1 = strip(J1.x, J1.z - HJ, -PI / 2, w3(1, 9, 60), 'n1'); S.b = strip(J1.x, J1.z + HJ, PI / 2, w3(-1, 27.5, 110), 'b'); S.n = strip(J1.x + HJ, J1.z, 0, w3(-1, 31, 120), 'n');
  const J2 = { x: S.b.end.x, z: S.b.end.z + HJ };
  S.w2 = strip(J2.x - HJ, J2.z, PI, w3(-1, 12, 70), 'w2'); S.s2 = strip(J2.x, J2.z + HJ, PI / 2, w3(1, 12, 70), 's2'); S.c = strip(J2.x + HJ, J2.z, 0, w3(1, 31, 120), 'c');
  const J3 = { x: S.c.end.x + HJ, z: S.c.end.z };
  S.e3 = strip(J3.x + HJ, J3.z, 0, w3(-1, 12, 70), 'e3'); S.s3 = strip(J3.x, J3.z + HJ, PI / 2, w3(-1, 12, 70), 's3'); S.d = strip(J3.x, J3.z - HJ, -PI / 2, w3(1, 27.5, 110), 'd');
  const J4 = { x: S.d.end.x, z: S.d.end.z - HJ };
  S.n4 = strip(J4.x, J4.z - HJ, -PI / 2, w3(-1, 9, 60), 'n4'); S.e4 = strip(J4.x + HJ, J4.z, 0, w3(1, 12, 70), 'e4');
  const JS = [J0, J1, J2, J3, J4];
  // the streets (both ends at junctions) and the arms (open end: a building closes it); lod: the arms a little lower
  const STREETS = [['a', 0, 1], ['b', 1, 2], ['c', 2, 3], ['d', 3, 4], ['n', 1, 4]].map(([id, j0, j1]) => ({ st: S[id], j0, j1, arm: false }));
  const ARMS = [['w0', 0], ['s0', 0], ['n1', 1], ['w2', 2], ['s2', 2], ['e3', 3], ['s3', 3], ['n4', 4], ['e4', 4]].map(([id, j0]) => ({ st: S[id], j0, j1: -1, arm: true }));
  const ALL = STREETS.concat(ARMS);
  // the junctions' arms (outward from the junction: rev = the strip ends there); the path's way in and out (signals green on its axis)
  const JARMS = [[['w0', 0], ['s0', 0], ['a', 0], ['sz', 0]], [['a', 1], ['n1', 0], ['b', 0], ['n', 0]], [['b', 1], ['w2', 0], ['s2', 0], ['c', 0]],
    [['c', 1], ['e3', 0], ['s3', 0], ['d', 0]], [['d', 1], ['n4', 0], ['e4', 0], ['n', 1]]];
  const ENTRY = ['sz', 'a', 'b', 'c', 'd'];
  const armAt = (st, rev, s, t) => { if (!rev) return st.at(s, t); const o = st.at(st.len - s, -(t || 0)); return { x: o.x, z: o.z, a: o.a + PI }; };

  // ---- palettes (the mock-up's: light walls, white trims, terracotta and grey roofs; parked cars light, never black or very dark)
  const WALLS = [0xf2e3c6, 0xf6d9b0, 0xf3c9a5, 0xe9b9a0, 0xf4efe4, 0xe2e8ee, 0xd5e3d2, 0xf7e6a6, 0xe8d3e0, 0xcfe0ea, 0xf0d2c0, 0xe6dccb, 0xd9c8b2, 0xf5c38b, 0xc9d8c0, 0xf1b8a8];
  const TRIM = [0xffffff, 0xf4f1ea, 0xe9e4d8], ROOFS = [0xc4603c, 0xb5533a, 0xa9573f, 0x8a6a5c, 0x7d8791, 0xb8644a];
  const AWN = [0xd9342b, 0x2f8bf2, 0x3cc45a, 0xffc61a, 0xf05ab4, 0xff7a1a, 0x1fc7a8], DOORS = [0x7a4b2a, 0x2f6b4f, 0x8a2f2a, 0x34587a, 0x5b6770, 0x9a6b3f];
  const GLASS = [0x7fb0cf, 0x8fbcd8, 0x9cc4dc, 0x86b4cc, 0xb7d3e2, 0xa9c6d8], SHUT = [0x4f7d5a, 0x7a4b2a, 0x34587a, 0x8a2f2a, 0x6b7a86];
  const KERB = 0xb5b1a6, KTOP = 0xcfcbc0, BRICK = [0xd08466, 0xc67a60, 0xd89670, 0xbe7864, 0xdca47c], STONE = [0xddd3bf, 0xd0c6b1, 0xe4dac7, 0xd6cab3];
  const CARS = [0xe53a2f, 0xff7a1a, 0xffc61a, 0xf2e23a, 0x9bd62f, 0x3cc45a, 0x1fc7a8, 0x2ec4f0, 0x2f8bf2, 0x6a6cf5, 0xa55cf0, 0xf05ab4, 0xff8fa8, 0xf5f5f0, 0xcdd5dc, 0x8fd8ff, 0xffa24a, 0x58e0c0];
  const WHITE = 0xf2f2ec;

  // ---- the layout (pure data, no three.js: the bodies and the surface are known before the world is built)
  const L = { plots: [], cars: [], lamps: [], furn: [], signals: [], signs: [], corners: [], ends: [], plaza: null, bodies: [] };
  const frameAt = (st, s, t, out) => { const p = st.at(s, t), a = p.a; const k = out > 0 ? 1 : -1;   // facade frame: ex along the street, en away from it
    return { ox: p.x, oz: p.z, ex: [Math.cos(a), Math.sin(a)], en: [-Math.sin(a) * k, Math.cos(a) * k], a }; };
  function plotStyle(lod, w, num) {
    const st = pick([0, 0, 1, 1, 2, 3]), nf = pick(lod ? [2, 3, 3, 4] : [3, 3, 4, 4, 5]);
    const roof = st === 2 ? 0 : st === 3 ? pick([3, 3, 2]) : st === 0 ? pick([1, 1, 2]) : pick([2, 1, 0]);
    const brick = rnd() < 0.22;
    return { st, nf, roof, brick, wall: brick ? pick(BRICK) : pick(WALLS), trim: pick(TRIM), roofC: pick(ROOFS), door: pick(DOORS), glass: pick(GLASS),
      shut: rnd() < 0.45 ? pick(SHUT) : 0, bal: pick([0, 1, 1, 2, 3]), awn: pick(AWN), stone: pick(STONE), garage: st === 1 && w > 11 && rnd() < 0.35,
      bands: rnd() < 0.5, num, w };
  }
  const addBox = (cx, cz, hx, hz, a) => L.bodies.push({ x: +cx.toFixed(2), z: +cz.toFixed(2), hx: +hx.toFixed(2), hz: +hz.toFixed(2), a: +a.toFixed(4) });
  const S0 = PW - HJ + DEP + 0.05;   // the rows start past the corner buildings
  for (const R of ALL) {
    const st = R.st, lod = R.arm, sEnd = R.arm ? st.len : st.len - S0;
    for (const k of [1, -1]) {
      let s = S0, num = k > 0 ? 1 : 2;
      while (s < sEnd - 5.5) {
        let w = rr(9.5, 15); if (s + w > sEnd || sEnd - (s + w) < 6) w = sEnd - s;
        const sm = s + w / 2, F = frameAt(st, sm, k * PW, k), d = rr(11, 13), o = plotStyle(lod, w, Math.min(48, num));
        L.plots.push({ F, w, d, o, cell: R.st.name + ':' + Math.floor(sm / 45) });
        addBox(F.ox + F.en[0] * d / 2, F.oz + F.en[1] * d / 2, w / 2, d / 2, F.a);
        s += w; num += 2;
      }
    }
    if (R.arm) { const s = st.len + 1, p = st.at(s, 0), a = p.a, F = { ox: p.x, oz: p.z, ex: [-Math.sin(a), Math.cos(a)], en: [Math.cos(a), Math.sin(a)], a: a + PI / 2 };
      const w = 2 * PW + 2, d = 12, o = plotStyle(false, w, 1 + Math.floor(rnd() * 20)); o.st = pick([0, 3]); o.roof = pick([0, 2, 3]);
      L.plots.push({ F, w, d, o, cell: st.name + ':' + Math.floor(st.len / 45) });
      addBox(F.ox + F.en[0] * d / 2, F.oz + F.en[1] * d / 2, w / 2, d / 2, F.a); }
    // parking bays (both sides, 6.2 m; none within 13 m of a junction, none at the bus stop)
    const pEnd = R.arm ? st.len - 4 : st.len - BAY0;
    for (const k of [1, -1]) {
      const fill = R.arm ? 0.42 : 0.55;
      for (let sc = BAY0 + 3.1; sc + 3.1 <= pEnd; sc += 6.2) {
        if (st.name === 'b' && k > 0 && sc > 30 && sc < 60) continue;
        if (rnd() > fill) continue;
        const p = st.at(sc, k * PARK_T), h = p.a + (k < 0 ? PI : 0) + rr(-0.03, 0.03), len = rr(3.9, 4.6);
        L.cars.push({ x: p.x, z: p.z, h, len, col: pick(CARS), cell: st.name + ':' + Math.floor(sc / 16) });
        addBox(p.x, p.z, len / 2, 0.9, h);
      }
    }
    // lamps midway between the trees (T5's: every 14 m from 11 m at t 10.3), sides by turns; furniture across from them
    for (let i = 0, s = 18; s < st.len - 6; i++, s += 14) {
      const k = i % 2 ? -1 : 1, p = st.at(s, k * (HW + 0.75));
      L.lamps.push({ x: p.x, z: p.z, a: p.a, k, cell: st.name + ':' + Math.floor(s / 45) });
      L.bodies.push({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: 0.16 });
      if (rnd() < 0.85 && !(st.name === 'b' && s > 28 && s < 62)) { const q = st.at(s, -k * 12.5); L.furn.push({ x: q.x, z: q.z, a: q.a, type: pick(['bench', 'bench', 'bin', 'planter', 'rack', 'cabinet', 'post']), cell: st.name + ':' + Math.floor(s / 45) }); }
      if (i % 4 === 2) { const q = st.at(s + 3.5, k * 9.6); L.furn.push({ x: q.x, z: q.z, a: q.a, type: 'hydrant', cell: st.name + ':' + Math.floor(s / 45) }); }
    }
    if (!R.arm) { const p = st.at(16, 9.5), q = st.at(st.len - 16, -9.5);
      L.signs.push({ x: p.x, z: p.z, face: p.a + PI, cell: 5, at: st.name + ':0' }, { x: q.x, z: q.z, face: q.a, cell: 5, at: st.name + ':' + Math.floor((st.len - 16) / 45) });
      const r = st.at(BAY0 + 0.6, -10.2); L.signs.push({ x: r.x, z: r.z, face: r.a, cell: 6, at: st.name + ':0' }); }
  }
  // the junctions: corner buildings (the fountain square at J2's north-west), signals (J1..J4), signs
  // the corner houses the chase camera looks over: the inside corner of the path's turn at every junction (and J4's south-west, by the finish)
  // stay low, two floors, the top at most ~11.7 m (the camera's ray to the car, ~45 deg down, clears them; measured in the game, T4b)
  const EXIT = ['a', 'b', 'c', 'd', 'n'];
  const outv = (j, id) => { const [, rev] = JARMS[j].find(([k]) => k === id), a = armAt(S[id], rev, 0, 0).a; return [Math.cos(a), Math.sin(a)]; };
  const LOW = JS.map((J, j) => { const e = outv(j, ENTRY[j]), x = outv(j, EXIT[j]); return [[Math.sign(Math.round(e[0] + x[0])), Math.sign(Math.round(e[1] + x[1]))]].concat(j === 4 ? [[-1, -1]] : []); });
  JS.forEach((J, j) => {
    for (const [qx, qz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const cx = J.x + qx * (PW + DEP / 2), cz = J.z + qz * (PW + DEP / 2);
      if (j === 2 && qx === -1 && qz === 1) { L.plaza = { x: cx, z: cz }; L.bodies.push({ x: +cx.toFixed(2), z: +cz.toFixed(2), r: 2.7 }); continue; }
      const o = plotStyle(false, DEP, 1 + ((j * 7 + (qx > 0 ? 3 : 0) + (qz > 0 ? 1 : 0)) % 40)); o.roof = pick([0, 2, 2, 3]); o.st = pick([0, 2, 3]);
      if (LOW[j].some(([a, b]) => a === qx && b === qz)) { o.nf = 2; o.rhMax = 4; o.low = true; }
      L.corners.push({ J, qx, qz, o, cell: 'J' + j }); addBox(cx, cz, DEP / 2, DEP / 2, 0);
    }
    const arms = JARMS[j].map(([id, rev]) => ({ st: S[id], rev, id }));
    const entry = arms.find(A => A.id === ENTRY[j]), ea = armAt(entry.st, entry.rev, 0, 0).a;
    for (const A of arms) {
      const a = armAt(A.st, A.rev, 0, 0).a, axis = Math.abs(Math.cos(a - ea)) > 0.7, green = j > 0 && axis;
      if (j > 0) { const p = armAt(A.st, A.rev, 4.6, -9.7); L.signals.push({ A, x: p.x, z: p.z, a: p.a, green, cell: 'J' + j }); L.bodies.push({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: 0.16 }); }
      const cell = j === 0 ? ({ w0: 1, s0: 2, a: 1, sz: -1 })[A.id] : 3;
      if (cell >= 0) { const p = armAt(A.st, A.rev, 8.4, -9.4); L.signs.push({ x: p.x, z: p.z, face: p.a, cell, at: 'J' + j }); }
    }
  });

  // ---- the surface: a 0.5 m raster over the town (3 asphalt, 2 kerb, 1 paving; 0 not the town's)
  let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
  for (const R of ALL) for (const p of R.st.P) { bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); bz0 = Math.min(bz0, p.z); bz1 = Math.max(bz1, p.z); }
  bx0 -= 40; bx1 += 40; bz0 -= 40; bz1 += 40;
  const RES = 0.5, RW = Math.ceil((bx1 - bx0) / RES), RH = Math.ceil((bz1 - bz0) / RES), RAS = new Uint8Array(RW * RH);
  const put = (x, z, v) => { const i = Math.floor((x - bx0) / RES), k = Math.floor((z - bz0) / RES); if (i < 0 || k < 0 || i >= RW || k >= RH) return; const n = k * RW + i; if (RAS[n] < v) RAS[n] = v; };
  for (const R of ALL) { const st = R.st, sMax = R.arm ? st.len + 1 : st.len;
    for (let s = 0; s <= sMax; s += 0.25) for (let t = -PW; t <= PW; t += 0.25) {
      const p = st.at(s, t), at = Math.abs(t), end = R.arm && s > st.len - 3;
      put(p.x, p.z, end ? (s < st.len - 2.7 && at < HW ? 2 : 1) : at < HW ? 3 : at < HW + 0.3 ? 2 : 1); } }
  for (const J of JS) for (let dx = -HJ; dx <= HJ; dx += 0.25) for (let dz = -HJ; dz <= HJ; dz += 0.25) {
    const ax = Math.abs(dx), az = Math.abs(dz), r = Math.hypot(HJ - ax, HJ - az);
    const v = ax > HW && az > HW && r < SW ? (r > SW - 0.3 ? 2 : 1) : 3, i = Math.floor((J.x + dx - bx0) / RES), k = Math.floor((J.z + dz - bz0) / RES);
    if (i >= 0 && k >= 0 && i < RW && k < RH) RAS[k * RW + i] = v; }
  if (L.plaza) for (let dx = -DEP / 2; dx <= DEP / 2; dx += 0.25) for (let dz = -DEP / 2; dz <= DEP / 2; dz += 0.25) put(L.plaza.x + dx, L.plaza.z + dz, 1);
  function surf(x, z) {
    if (x < bx0 || z < bz0 || x >= bx1 || z >= bz1) return -1;
    const v = RAS[Math.floor((z - bz0) / RES) * RW + Math.floor((x - bx0) / RES)];
    return v === 3 ? 0 : v === 2 ? 1 : v === 1 ? 7 : -1;
  }

  // ---- geometry batches (positions, normals, colours, uvs; quads wound to face their normal)
  const col = (h, k) => { k = k == null ? 1 : k; return [((h >> 16) & 255) / 255 * k, ((h >> 8) & 255) / 255 * k, (h & 255) / 255 * k]; };
  function Batch(uv) { this.p = []; this.n = []; this.c = []; this.u = uv ? [] : null; this.i = []; }
  Batch.prototype.quad = function (A, B, C, D, c, nrm, uv, dbl) {
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nrm && nx * nrm[0] + ny * nrm[1] + nz * nrm[2] < 0) { const T = B; B = D; D = T; if (uv) uv = [uv[0], uv[3], uv[2], uv[1]]; nx = -nx; ny = -ny; nz = -nz; }
    const b = this.p.length / 3; this.p.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2], D[0], D[1], D[2]);
    for (let j = 0; j < 4; j++) { this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); }
    if (this.u) { if (uv) for (const q of uv) this.u.push(q[0], q[1]); else this.u.push(A[0] / 8, A[2] / 8, B[0] / 8, B[2] / 8, C[0] / 8, C[2] / 8, D[0] / 8, D[2] / 8); }
    this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    if (dbl) this.quad(A, D, C, B, c, [-nx, -ny, -nz], uv ? [uv[0], uv[3], uv[2], uv[1]] : null, false);
  };
  Batch.prototype.tri = function (A, B, C, c, nrm) { this.quad(A, B, C, C, c, nrm); };
  // a box: centre, horizontal axis (ux, uz), half sizes along it, up, across
  Batch.prototype.box = function (cx, cy, cz, ux, uz, hx, hy, hz, c, bottom) {
    const wx = -uz, wz = ux, P = (a, b, d) => [cx + ux * hx * a + wx * hz * d, cy + hy * b, cz + uz * hx * a + wz * hz * d];
    this.quad(P(1, -1, -1), P(1, -1, 1), P(1, 1, 1), P(1, 1, -1), c, [ux, 0, uz]);
    this.quad(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), c, [-ux, 0, -uz]);
    this.quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), c, [wx, 0, wz]);
    this.quad(P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1), c, [-wx, 0, -wz]);
    this.quad(P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1), c, [0, 1, 0]);
    if (bottom) this.quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), c, [0, -1, 0]);
  };
  Batch.prototype.cyl = function (x, y, z, r, h, seg, c, top) {
    for (let i = 0; i < seg; i++) { const a0 = i / seg * 2 * PI, a1 = (i + 1) / seg * 2 * PI, c0 = Math.cos(a0) * r, s0 = Math.sin(a0) * r, c1 = Math.cos(a1) * r, s1 = Math.sin(a1) * r;
      const am = (a0 + a1) / 2; this.quad([x + c0, y, z + s0], [x + c1, y, z + s1], [x + c1, y + h, z + s1], [x + c0, y + h, z + s0], c, [Math.cos(am), 0, Math.sin(am)]);
      if (top) this.tri([x, y + h, z], [x + c0, y + h, z + s0], [x + c1, y + h, z + s1], c, [0, 1, 0]); }
  };
  // a frustum roof: base rect (x0..x1, n0..n1) at y0 to a top rect at y1 in a facade frame (degenerate tops: gable, hip)
  const FL = (F, x, y, n) => [F.ox + F.ex[0] * x + F.en[0] * n, y, F.oz + F.ex[1] * x + F.en[1] * n];
  function roofFr(B, F, x0, x1, n0, n1, y0, X0, X1, N0, N1, y1, c, cEnd) {
    const up = [0, 1, 0], nf = [-F.en[0], 0.6, -F.en[1]], nb = [F.en[0], 0.6, F.en[1]], nr = [F.ex[0], 0.6, F.ex[1]], nl = [-F.ex[0], 0.6, -F.ex[1]];
    B.quad(FL(F, x0, y0, n0), FL(F, x1, y0, n0), FL(F, X1, y1, N0), FL(F, X0, y1, N0), c, nf);
    B.quad(FL(F, x0, y0, n1), FL(F, x1, y0, n1), FL(F, X1, y1, N1), FL(F, X0, y1, N1), c, nb);
    B.quad(FL(F, x1, y0, n0), FL(F, x1, y0, n1), FL(F, X1, y1, N1), FL(F, X1, y1, N0), cEnd || c, nr);
    B.quad(FL(F, x0, y0, n0), FL(F, x0, y0, n1), FL(F, X0, y1, N1), FL(F, X0, y1, N0), cEnd || c, nl);
    if (X1 - X0 > 0.01 && N1 - N0 > 0.01) B.quad(FL(F, X0, y1, N0), FL(F, X1, y1, N0), FL(F, X1, y1, N1), FL(F, X0, y1, N1), c, up);
  }

  // ---- the world (three.js)
  function world(root, tex) {
    if (typeof THREE === 'undefined') return {};
    const cells = new Map(), cellOf = (id) => { let c = cells.get(id); if (!c) { c = { g: new Batch(true), w: new Batch(true), b: new Batch(false), h: new Batch(false), p: new Batch(true) }; cells.set(id, c); } return c; };
    const carCells = new Map(), carOf = (id) => { let c = carCells.get(id); if (!c) { c = new Batch(false); carCells.set(id, c); } return c; };
    const lit = new Batch(false);
    const ASPH = col(0xc8ccd2), SIDE = col(0xece6da), PAVE = col(0x9d9993), GUT = col(0x8b8f95), CYC = col(0xb8695a), TACT = col(0xe3c85a), MARK = col(WHITE), YEL = col(0xf2c21a);
    const uvW = (A) => [A[0] / 3, A[2] / 3];
    const wq = (B, A, Bp, C, D, c, y) => B.quad(A, Bp, C, D, c, [0, 1, 0], [uvW(A), uvW(Bp), uvW(C), uvW(D)]);
    // a flat mark on a strip/arm frame: s0..s1, t0..t1
    const markS = (B, f, s0, s1, t0, t1, c, y) => { const a = f(s0, t0), b = f(s1, t0), cc = f(s1, t1), d = f(s0, t1); B.quad([a.x, y, a.z], [b.x, y, b.z], [cc.x, y, cc.z], [d.x, y, d.z], c, [0, 1, 0]); };

    // -- streets: asphalt, parking lane, gutter, kerb, sidewalk, markings
    for (const R of ALL) {
      const st = R.st, f = (s, t) => st.at(s, t), roadEnd = R.arm ? st.len - 3 : st.len, pEnd = R.arm ? st.len - 4 : st.len - BAY0;
      for (let s = 0; s < roadEnd - 1e-6; s += 2) {
        const s1 = Math.min(roadEnd, s + 2), C = cellOf(st.name + ':' + Math.floor((s + s1) / 2 / 45)), park = s >= BAY0 && s1 <= pEnd && !(st.name === 'b' && s > 30 && s < 60);
        const band = (B, t0, t1, c, y, paving) => { const a = f(s, t0), b = f(s1, t0), cc = f(s1, t1), d = f(s, t1); const A = [a.x, y, a.z], Bp = [b.x, y, b.z], Cp = [cc.x, y, cc.z], D = [d.x, y, d.z];
          if (paving) wq(B, A, Bp, Cp, D, c); else B.quad(A, Bp, Cp, D, c, [0, 1, 0]); };
        band(C.g, -6.6, 6.6, ASPH, 0.025);
        for (const k of [1, -1]) {
          band(C.g, k * 6.6, k * (HW - 0.34), park ? PAVE : ASPH, 0.025); band(C.g, k * (HW - 0.34), k * HW, GUT, 0.025);
          const a = f(s, k * HW), b = f(s1, k * HW); C.g.quad([a.x, 0, a.z], [b.x, 0, b.z], [b.x, KH, b.z], [a.x, KH, a.z], col(KERB), [-Math.sin(a.a) * -k, 0, Math.cos(a.a) * -k]);
          band(C.w, k * HW, k * (HW + 0.3), col(KTOP), KH, true);
          if (st.name === 'c' && k < 0) { band(C.w, -(HW + 0.3), -11.55, SIDE, KH, true); band(C.w, -11.55, -12.95, CYC, KH, true); band(C.w, -12.95, -PW, SIDE, KH, true); }
          else band(C.w, k * (HW + 0.3), k * PW, SIDE, KH, true);
          if (s % 24 === 12) markS(C.b, f, s, s + 0.9, k * (HW - 0.34), k * HW, col(0x4a4f55), 0.03);
        }
        // the centre line (double, solid) and the lane lines (dashed)
        if (s >= 6 && s1 <= roadEnd - 6) for (const t of [-0.13, 0.13]) markS(C.b, f, s, s1, t - 0.06, t + 0.06, MARK, 0.035);
        if (s % 9 === 0 && s > 8 && s + 3 < roadEnd - 8) for (const t of [-3.3, 3.3]) markS(C.b, f, s, s + 3, t - 0.06, t + 0.06, MARK, 0.035);
        if (park) for (const k of [1, -1]) markS(C.b, f, s, s1, k * 6.55, k * 6.65, MARK, 0.035);
      }
      // bay ticks, the bus stop's zig-zag
      for (let sc = BAY0; sc <= pEnd + 1e-6; sc += 6.2) { const C = cellOf(st.name + ':' + Math.floor(sc / 45)); for (const k of [1, -1]) if (!(st.name === 'b' && k > 0 && sc > 30 && sc < 60)) markS(C.b, f, sc - 0.05, sc + 0.05, k * 6.6, k * (HW - 0.4), MARK, 0.035); }
      if (st.name === 'b') { const C = cellOf('b:0'); for (let s = 34; s < 56; s += 2) { const a = f(s, 6.7), b = f(s + 1, 8.3), c2 = f(s + 2, 6.7);
        C.b.quad([a.x, 0.036, a.z], [b.x, 0.036, b.z], [b.x + 0.01, 0.036, b.z + 0.01], [a.x, 0.036, a.z], YEL, [0, 1, 0]);
        markS(C.b, (u, t) => { const p = f(u, 0); const q = u < s + 1 ? { x: a.x + (b.x - a.x) * (u - s), z: a.z + (b.z - a.z) * (u - s) } : { x: b.x + (c2.x - b.x) * (u - s - 1), z: b.z + (c2.z - b.z) * (u - s - 1) }; return { x: q.x - Math.sin(p.a) * (t - 7.5), z: q.z + Math.cos(p.a) * (t - 7.5), a: p.a }; }, s, s + 2, 7.42, 7.58, YEL, 0.037); } }
      // the arm's dead end: asphalt stops, a raised band of paving across
      if (R.arm) { const C = cellOf(st.name + ':' + Math.floor(st.len / 45)); const s0 = st.len - 3, s1 = st.len + 1;
        const a = f(s0, -PW), b = f(s1, -PW), c2 = f(s1, PW), d = f(s0, PW); wq(C.w, [a.x, KH, a.z], [b.x, KH, b.z], [c2.x, KH, c2.z], [d.x, KH, d.z], SIDE);
        const e = f(s0, -HW), g = f(s0, HW); C.g.quad([e.x, 0, e.z], [g.x, 0, g.z], [g.x, KH, g.z], [e.x, KH, e.z], col(KERB), [-Math.cos(e.a), 0, -Math.sin(e.a)]); }
    }

    // -- junctions: the square with rounded corners, the corners' paving and kerbs, zebras, tactile strips, stop lines, arrows
    JS.forEach((J, j) => {
      const C = cellOf('J' + j), y = 0.027, pts = [];
      for (const [qx, qz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const cx = J.x + qx * HJ, cz = J.z + qz * HJ, arc = [];
        for (let i = 0; i <= 6; i++) { const th = i / 6 * PI / 2; arc.push([cx - qx * SW * Math.sin(th), cz - qz * SW * Math.cos(th)]); }
        for (const p of arc) pts.push(p);
        // the corner: paving (a quarter disc), the kerb's face and top
        const arcI = arc.map(([x, z]) => [cx + (x - cx) * (SW - 0.3) / SW, cz + (z - cz) * (SW - 0.3) / SW]);
        for (let i = 0; i < 6; i++) {
          wq(C.w, [cx, KH, cz], [arcI[i][0], KH, arcI[i][1]], [arcI[i + 1][0], KH, arcI[i + 1][1]], [arcI[i + 1][0], KH, arcI[i + 1][1]], SIDE);
          wq(C.w, [arcI[i][0], KH, arcI[i][1]], [arc[i][0], KH, arc[i][1]], [arc[i + 1][0], KH, arc[i + 1][1]], [arcI[i + 1][0], KH, arcI[i + 1][1]], col(KTOP));
          const mx = (arc[i][0] + arc[i + 1][0]) / 2 - cx, mz = (arc[i][1] + arc[i + 1][1]) / 2 - cz;
          C.g.quad([arc[i][0], 0, arc[i][1]], [arc[i + 1][0], 0, arc[i + 1][1]], [arc[i + 1][0], KH, arc[i + 1][1]], [arc[i][0], KH, arc[i][1]], col(KERB), [mx, 0, mz]);
        }
        // bollards on the corner
        for (const th of [0.25, 0.785, 1.32]) C.h.cyl(cx - qx * (SW - 0.7) * Math.sin(th), KH, cz - qz * (SW - 0.7) * Math.cos(th), 0.09, 0.85, 6, col(0x8a9096), true);
      }
      pts.sort((p, q) => Math.atan2(p[1] - J.z, p[0] - J.x) - Math.atan2(q[1] - J.z, q[0] - J.x));
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; C.g.quad([J.x, y, J.z], [p[0], y, p[1]], [q[0], y, q[1]], [q[0], y, q[1]], ASPH, [0, 1, 0]); }
      for (const [id, rev] of JARMS[j]) {
        const st = S[id], f = (s, t) => armAt(st, rev, s, t), wide = id === 'sz' ? 5.6 : 8, entry = id === ENTRY[j];
        for (let t = -wide + 0.5; t <= wide - 0.5 + 1e-6; t += 1) markS(C.b, f, 1.2, 4.2, t - 0.25, t + 0.25, MARK, 0.034);
        if (id !== 'sz') for (const k of [1, -1]) markS(C.w, f, 1.2, 4.2, k * (HW + 0.35), k * (HW + 0.95), TACT, KH + 0.006);
        if (j === 0 && id === 's0') { for (let t = -6.4; t <= -0.6; t += 0.9) { const a = f(5.2, t - 0.3), b = f(5.2, t + 0.3), c2 = f(6.0, t);
          C.b.tri([a.x, 0.034, a.z], [b.x, 0.034, b.z], [c2.x, 0.034, c2.z], MARK, [0, 1, 0]); } }
        else if (j > 0 || id === 'w0' || id === 'a') markS(C.b, f, 5.0, 5.45, -6.5, -0.3, MARK, 0.034);
        if (j > 0 || entry) {   // lane arrows toward the junction: the inner lane left, the outer straight and right
          const arrow = (t, side, straight) => { markS(C.b, f, straight ? 11.6 : 11.95, 13.8, t - 0.12, t + 0.12, MARK, 0.035);
            if (straight) { const a = f(11.6, t - 0.45), b = f(11.6, t + 0.45), c2 = f(10.4, t); C.b.tri([a.x, 0.035, a.z], [b.x, 0.035, b.z], [c2.x, 0.035, c2.z], MARK, [0, 1, 0]); }
            if (side) { markS(C.b, f, 11.83, 12.07, t, t + side * 0.75, MARK, 0.035); const a = f(11.45, t + side * 0.75), b = f(12.45, t + side * 0.75), c2 = f(11.95, t + side * 1.35);
              C.b.tri([a.x, 0.035, a.z], [b.x, 0.035, b.z], [c2.x, 0.035, c2.z], MARK, [0, 1, 0]); } };
          if (id !== 'sz') { arrow(-1.65, 1, false); arrow(-4.95, -1, true); }
        }
      }
    });
    if (L.plaza) { const P = L.plaza, C = cellOf('J2'), h = DEP / 2 + 0.6;
      wq(C.w, [P.x - h, KH, P.z - h], [P.x + h, KH, P.z - h], [P.x + h, KH, P.z + h], [P.x - h, KH, P.z + h], col(0xe0d6c4));
      C.b.cyl(P.x, KH, P.z, 2.6, 0.55, 14, col(0xd6ccb8), false); C.b.cyl(P.x, KH + 0.5, P.z, 2.4, 0.01, 14, col(0x6fb6d6), true);
      C.h.cyl(P.x, KH, P.z, 0.35, 1.6, 8, col(0xd6ccb8), true); C.h.cyl(P.x, KH + 1.6, P.z, 0.9, 0.18, 10, col(0xd6ccb8), true);
      for (const [dx, dz, a] of [[-4.6, 0, PI / 2], [4.6, 0, PI / 2], [0, 4.6, 0]]) bench(C.h, P.x + dx, P.z + dz, a); }

    // -- buildings
    function windowAt(Bb, Bh, F, x, y, ww, wh, o) {
      Bb.quad(FL(F, x - ww / 2, y, -0.03), FL(F, x + ww / 2, y, -0.03), FL(F, x + ww / 2, y + wh, -0.03), FL(F, x - ww / 2, y + wh, -0.03), col(o.glass), [-F.en[0], 0, -F.en[1]]);
      if (!Bh) return;
      const fq = (x0, x1, y0, y1, n, c) => Bh.quad(FL(F, x0, y0, n), FL(F, x1, y0, n), FL(F, x1, y1, n), FL(F, x0, y1, n), c, [-F.en[0], 0, -F.en[1]]);
      const T = col(o.trim);
      fq(x - ww / 2 - 0.11, x + ww / 2 + 0.11, y - 0.1, y + wh + 0.1, -0.015, T);
      fq(x - 0.03, x + 0.03, y, y + wh, -0.04, T); fq(x - ww / 2, x + ww / 2, y + wh * 0.62, y + wh * 0.62 + 0.06, -0.04, T);
      Bh.box(...FL(F, x, y - 0.14, -0.14).slice(0, 1), y - 0.14, FL(F, x, 0, -0.14)[2], F.ex[0], F.ex[1], ww / 2 + 0.2, 0.04, 0.14, T);
      fq(x - ww / 2 - 0.15, x + ww / 2 + 0.15, y + wh + 0.12, y + wh + 0.28, -0.03, T);
      if (o.shut) { const S2 = col(o.shut), sw = ww / 2; fq(x - ww / 2 - 0.12 - sw, x - ww / 2 - 0.12, y, y + wh, -0.035, S2); fq(x + ww / 2 + 0.12, x + ww / 2 + 0.12 + sw, y, y + wh, -0.035, S2); }
    }
    function balcony(Bh, F, x, y, bw) {
      const P = (lx, n) => FL(F, lx, 0, n), c = P(x, -0.6), T = col(0x8a9096);
      Bh.box(c[0], y + 0.07, c[2], F.ex[0], F.ex[1], bw / 2, 0.07, 0.6, col(0xdcd8cf), true);
      const r = P(x, -1.17); Bh.box(r[0], y + 0.95, r[2], F.ex[0], F.ex[1], bw / 2, 0.03, 0.03, T);
      const m = P(x, -1.17); Bh.quad(FL(F, x - bw / 2, y + 0.14, -1.17), FL(F, x + bw / 2, y + 0.14, -1.17), FL(F, x + bw / 2, y + 0.92, -1.17), FL(F, x - bw / 2, y + 0.92, -1.17), col(0xb9bec4), [-F.en[0], 0, -F.en[1]], null, true);
      for (const sx of [-1, 1]) { const q = P(x + sx * bw / 2, -0.6); Bh.box(q[0], y + 0.55, q[2], F.ex[0], F.ex[1], 0.025, 0.42, 0.57, T); }
      void m;
    }
    function bench(B, x, z, a) { const ux = Math.cos(a), uz = Math.sin(a), wx = -uz, wz = ux;
      B.box(x, KH + 0.45, z, ux, uz, 0.85, 0.04, 0.22, col(0x9a6b3f)); B.box(x + wx * 0.22, KH + 0.75, z + wz * 0.22, ux, uz, 0.85, 0.18, 0.03, col(0x9a6b3f));
      for (const s of [-0.7, 0.7]) B.box(x + ux * s, KH + 0.22, z + uz * s, ux, uz, 0.04, 0.22, 0.22, col(0x5b6770)); }
    function facade(Bb, Bh, Pp, F, w, H, o, door, groundOnly) {
      const nrm = [-F.en[0], 0, -F.en[1]], fq = (B, x0, x1, y0, y1, n, c, dbl) => B.quad(FL(F, x0, y0, n), FL(F, x1, y0, n), FL(F, x1, y1, n), FL(F, x0, y1, n), c, nrm, null, dbl);
      const nc = Math.max(1, Math.floor((w - 0.8) / (w > 20 ? 3.3 : 2.9))), cw = w / nc, T = col(o.trim), mid = Math.floor(nc / 2);
      // upper floors
      for (let f = 1; f < o.nf && !groundOnly; f++) {
        const y0 = GH + FH * (f - 1);
        for (let i = 0; i < nc; i++) {
          const x = -w / 2 + (i + 0.5) * cw, bal = (o.bal === 1 && i === mid) || (o.bal === 2 && f % 2 === 0) || (o.bal === 3 && f === 1 && nc > 1 && i !== mid);
          if (bal) { windowAt(Bb, Bh, F, x, y0 + 0.12, 1.1, 2.3, o); if (Bh) balcony(Bh, F, x, y0, o.bal === 2 ? cw - 0.4 : 2.0); }
          else windowAt(Bb, Bh, F, x, y0 + 0.9, 1.25, 1.55, o);
        }
        if (Bh && o.bands && f > 1) fq(Bh, -w / 2, w / 2, y0 - 0.06, y0 + 0.08, -0.05, T);
      }
      // the ground floor
      const dx = door != null ? door : w / 2 - 1.5;
      if (o.st === 1) {
        for (let i = 0; i < nc; i++) { const x = -w / 2 + (i + 0.5) * cw; if (Math.abs(x - dx) < 1.4) continue;
          if (o.garage && i === 0) { fq(Bb, x - 1.3, x + 1.3, 0, 2.35, -0.03, col(0xd7dbde)); if (Bh) fq(Bh, x - 1.42, x + 1.42, 0, 2.47, -0.015, T); }
          else windowAt(Bb, Bh, F, x, 1.4, 1.3, 1.6, o); }
      } else {
        const nb = Math.max(1, Math.round(w / 3.9)), bw = w / nb;
        for (let i = 0; i < nb; i++) { const xb = -w / 2 + (i + 0.5) * bw; if (Math.abs(xb - dx) < bw / 2) continue;
          fq(Bb, xb - bw / 2 + 0.37, xb + bw / 2 - 0.37, 0.6, 3.05, -0.03, col(o.glass, 0.92));
          if (!Bh) continue;
          fq(Bh, xb - bw / 2 + 0.25, xb + bw / 2 - 0.25, 0.48, 3.17, -0.015, col(0x5b6770));
          if (o.st === 0) {   // a plain striped awning (no lettering)
            const n = 6, x0 = xb - bw / 2 + 0.15, x1 = xb + bw / 2 - 0.15;
            for (let k = 0; k < n; k++) { const a = x0 + (x1 - x0) * k / n, b = x0 + (x1 - x0) * (k + 1) / n, cc = k % 2 ? col(0xf7f3ea) : col(o.awn);
              Bh.quad(FL(F, a, 3.3, -0.02), FL(F, b, 3.3, -0.02), FL(F, b, 2.65, -1.35), FL(F, a, 2.65, -1.35), cc, [-F.en[0], 1, -F.en[1]], null, true);
              Bh.quad(FL(F, a, 2.65, -1.35), FL(F, b, 2.65, -1.35), FL(F, b, 2.38, -1.35), FL(F, a, 2.38, -1.35), cc, nrm, null, true); }
          }
        }
        if (o.st === 2 && Bh) fq(Bh, -w / 2 + 0.2, w / 2 - 0.2, 3.18, 3.6, -0.04, col(o.awn));   // a plain colour band
        if (o.st === 3 && Bh) { for (let i = 0; i <= nb; i++) { const p = FL(F, -w / 2 + i * bw + (i === 0 ? 0.3 : i === nb ? -0.3 : 0), 0, -0.9); Bh.box(p[0], (GH - 0.4) / 2, p[2], F.ex[0], F.ex[1], 0.28, (GH - 0.4) / 2, 0.28, T); }
          const p = FL(F, 0, 0, -0.9); Bh.box(p[0], GH - 0.4, p[2], F.ex[0], F.ex[1], w / 2, 0.3, 0.32, T); }
      }
      // the door, the step, the house number
      fq(Bb, dx - 0.65, dx + 0.65, 0.12, 2.62, -0.04, col(o.door));
      if (Bh) { fq(Bh, dx - 0.81, dx + 0.81, 0, 2.87, -0.02, T); const s = FL(F, dx, 0, -0.2); Bh.box(s[0], 0.06, s[2], F.ex[0], F.ex[1], 0.9, 0.06, 0.2, col(o.stone));
        fq(Bh, dx - 0.55, dx + 0.55, 2.66, 2.82, -0.045, col(o.glass)); const m = FL(F, dx + 1.1, 0, -0.08); Bh.box(m[0], 1.3, m[2], F.ex[0], F.ex[1], 0.18, 0.2, 0.06, col(0x8a9096)); }
      if (Pp && o.num) plate(Pp, FL(F, dx - 1.15, 2.3, -0.05), F.en, 0.5, 0.5, 15 + o.num);
      if (Bh && !groundOnly) {   // plinth, cornices, the downpipe
        fq(Bh, -w / 2, w / 2, 0, 0.6, -0.02, col(o.stone));
        const c1 = FL(F, 0, 0, -0.17); Bh.box(c1[0], GH - 0.17, c1[2], F.ex[0], F.ex[1], w / 2 + 0.05, 0.13, 0.17, T);
        const c2 = FL(F, 0, 0, -0.25); Bh.box(c2[0], H - 0.17, c2[2], F.ex[0], F.ex[1], w / 2 + 0.12, 0.17, 0.25, T);
        const dp = FL(F, w / 2 - 0.2, 0, -0.08); Bh.box(dp[0], H / 2, dp[2], F.ex[0], F.ex[1], 0.05, H / 2, 0.05, col(0x9aa0a6));
      }
    }
    function building(C, F, w, d, o, door) {
      const H = GH + FH * (o.nf - 1) + 0.6, Bb = C.b, Bh = C.h, wall = col(o.wall), c = FL(F, 0, 0, d / 2);
      Bb.box(c[0], H / 2, c[2], F.ex[0], F.ex[1], w / 2, H / 2, d / 2, wall);
      facade(Bb, Bh, C.p, F, w, H, o, door);
      const rc = col(o.roofC);
      if (o.roof === 0) {   // flat: membrane, parapet; near: a stair hut and vents
        Bb.quad(FL(F, -w / 2 + 0.25, H + 0.02, 0.25), FL(F, w / 2 - 0.25, H + 0.02, 0.25), FL(F, w / 2 - 0.25, H + 0.02, d - 0.25), FL(F, -w / 2 + 0.25, H + 0.02, d - 0.25), col(0x9a9fa5), [0, 1, 0]);
        for (const [x, n, hx, hn] of [[0, 0.12, w / 2, 0.12], [0, d - 0.12, w / 2, 0.12], [-w / 2 + 0.12, d / 2, 0.12, d / 2], [w / 2 - 0.12, d / 2, 0.12, d / 2]]) { const p = FL(F, x, 0, n); Bb.box(p[0], H + 0.3, p[2], F.ex[0], F.ex[1], hx, 0.3, hn, col(o.trim)); }
        if (Bh) { const p = FL(F, w * 0.2, 0, d * 0.65); Bh.box(p[0], H + 1.2, p[2], F.ex[0], F.ex[1], 1.4, 1.2, 1.6, wall);
          for (const vx of [-w * 0.25, -w * 0.1]) { const v = FL(F, vx, 0, d * 0.4); Bh.box(v[0], H + 0.35, v[2], F.ex[0], F.ex[1], 0.3, 0.35, 0.3, col(0xcfd4d8)); } }
        return;
      }
      const rh = Math.min(d * rr(0.27, 0.33), o.rhMax || 99), x0 = -w / 2 - 0.05, x1 = w / 2 + 0.05, n0 = -0.4, n1 = d + 0.4;
      if (o.roof === 1) roofFr(Bb, F, x0, x1, n0, n1, H, x0, x1, d / 2, d / 2, H + rh, rc, wall);
      else if (o.roof === 2) { const ins = Math.min(d / 2, w / 2) * 0.9; roofFr(Bb, F, x0, x1, n0, n1, H, x0 + ins, x1 - ins, d / 2, d / 2, H + rh, rc); }
      else { roofFr(Bb, F, x0, x1, n0, n1, H, x0 + 0.9, x1 - 0.9, n0 + 0.9, n1 - 0.9, H + 2.3, col(0x7d8791)); roofFr(Bb, F, x0 + 0.9, x1 - 0.9, n0 + 0.9, n1 - 0.9, H + 2.3, x0 + 2, x1 - 2, d / 2, d / 2, H + 3.1, col(0x6f7983)); }
      if (!Bh) return;
      // dormers on the street's slope, chimneys
      const nd = Math.floor(w / 5.5), yb = o.roof === 3 ? H + 0.2 : H + rh * 0.15, nIn = o.roof === 3 ? 0.2 : 0.8;
      for (let i = 0; i < nd; i++) { const x = -w / 2 + (i + 0.5) * w / nd, p = FL(F, x, 0, nIn + 1.1);
        Bh.box(p[0], yb + 0.72, p[2], F.ex[0], F.ex[1], 0.75, 0.72, 1.1, wall);
        roofFr(Bh, F, x - 0.9, x + 0.9, nIn - 0.15, nIn + 2.2, yb + 1.44, x, x, nIn - 0.15, nIn + 2.2, yb + 2.0, rc, wall);
        Bh.quad(FL(F, x - 0.42, yb + 0.25, nIn - 0.02), FL(F, x + 0.42, yb + 0.25, nIn - 0.02), FL(F, x + 0.42, yb + 1.25, nIn - 0.02), FL(F, x - 0.42, yb + 1.25, nIn - 0.02), col(o.glass), [-F.en[0], 0, -F.en[1]]); }
      const ch = o.roof === 3 ? 3.6 : rh * 0.75 + 0.9;
      for (const cx of (w > 12 ? [-w * 0.3, w * 0.28] : [w * 0.22])) { const p = FL(F, cx, 0, d * 0.62); Bh.box(p[0], H + ch / 2, p[2], F.ex[0], F.ex[1], 0.38, ch / 2, 0.38, col(0xb5745a));
        Bh.box(p[0], H + ch + 0.06, p[2], F.ex[0], F.ex[1], 0.46, 0.06, 0.46, col(0x8a8f96)); }
    }
    for (const P of L.plots) building(cellOf(P.cell), P.F, P.w, P.d, P.o, P.o.st === 1 ? P.w / 2 - 1.8 : null);
    for (const K of L.corners) {   // a corner house: two street faces
      const { J, qx, qz, o } = K, C = cellOf(K.cell);
      const FA = { ox: J.x + qx * (PW + DEP / 2), oz: J.z + qz * PW, ex: [1, 0], en: [0, qz], a: 0 };
      const FB = { ox: J.x + qx * PW, oz: J.z + qz * (PW + DEP / 2), ex: [0, 1], en: [qx, 0], a: PI / 2 };
      building(C, FA, DEP, DEP, o, qx * 3.5);
      const H = GH + FH * (o.nf - 1) + 0.6, o2 = Object.assign({}, o, { num: 0 });
      facade(C.b, C.h, null, FB, DEP, H, o2, -qz * 3.5);
    }

    // -- street furniture: lamps, signals, signs, benches and the rest; the bus shelter
    for (const Lp of L.lamps) { const C = cellOf(Lp.cell), ux = Math.cos(Lp.a), uz = Math.sin(Lp.a), ix = Math.sin(Lp.a) * Lp.k, iz = -Math.cos(Lp.a) * Lp.k;   // (ix, iz): toward the street
      C.b.cyl(Lp.x, KH, Lp.z, 0.16, 0.5, 6, col(0x8d959c), true); C.b.cyl(Lp.x, KH + 0.5, Lp.z, 0.075, 6.9, 6, col(0xa9afb6), false);
      C.b.box(Lp.x + ix * 1.15, KH + 7.3, Lp.z + iz * 1.15, ix, iz, 1.15, 0.04, 0.04, col(0xa9afb6));
      const hx = Lp.x + ix * 2.3, hz = Lp.z + iz * 2.3; C.b.box(hx, KH + 7.28, hz, ix, iz, 0.42, 0.065, 0.18, col(0xe9ecef));
      lit.quad([hx - ix * 0.3 - ux * 0.12, KH + 7.21, hz - iz * 0.3 - uz * 0.12], [hx + ix * 0.3 - ux * 0.12, KH + 7.21, hz + iz * 0.3 - uz * 0.12], [hx + ix * 0.3 + ux * 0.12, KH + 7.21, hz + iz * 0.3 + uz * 0.12], [hx - ix * 0.3 + ux * 0.12, KH + 7.21, hz - iz * 0.3 + uz * 0.12], col(0xfff3b8), [0, -1, 0]); }
    for (const G of L.signals) { const C = cellOf(G.cell), ux = Math.cos(G.a), uz = Math.sin(G.a), rx = -Math.sin(G.a), rz = Math.cos(G.a);   // (rx, rz): +t; the heads face +u (the coming cars)
      C.b.cyl(G.x, KH, G.z, 0.075, 6.3, 6, col(0x8d959c), true); C.b.box(G.x + rx * 1.65, KH + 6.1, G.z + rz * 1.65, rx, rz, 1.65, 0.06, 0.06, col(0x8d959c));
      for (const [off, yc] of [[0, KH + 2.35], [3.1, KH + 4.95]]) {   // (the arm only over the kerb and the parking strip: no head above the lanes)
        const x = G.x + rx * off + ux * 0.22, z = G.z + rz * off + uz * 0.22; C.b.box(x, yc, z, ux, uz, 0.15, 0.54, 0.19, col(0x30363c));
        [[0.33, 0xff3b30, 0x6a2521, !G.green], [0, 0xffc21a, 0x6a5521, false], [-0.33, 0x2fe36a, 0x1f5a33, G.green]].forEach(([dy, on, off2, isOn]) => {
          const cx = x + ux * 0.16, cz = z + uz * 0.16, y = yc + dy; lit.quad([cx - rx * 0.11, y - 0.11, cz - rz * 0.11], [cx + rx * 0.11, y - 0.11, cz + rz * 0.11], [cx + rx * 0.11, y + 0.11, cz + rz * 0.11], [cx - rx * 0.11, y + 0.11, cz - rz * 0.11], col(isOn ? on : off2), [ux, 0, uz]); });
      } }
    for (const Sg of L.signs) { const C = cellOf(Sg.at), nx = Math.cos(Sg.face), nz = Math.sin(Sg.face);
      C.h.cyl(Sg.x, KH, Sg.z, 0.045, 2.6, 5, col(0xa9afb6), true); plate(C.p, [Sg.x + nx * 0.06, KH + 2.3, Sg.z + nz * 0.06], [-nx, -nz], 0.72, 0.72, Sg.cell);
      const rx = nz, rz = -nx; C.h.quad([Sg.x + nx * 0.04 - rx * 0.34, KH + 1.96, Sg.z + nz * 0.04 - rz * 0.34], [Sg.x + nx * 0.04 + rx * 0.34, KH + 1.96, Sg.z + nz * 0.04 + rz * 0.34], [Sg.x + nx * 0.04 + rx * 0.34, KH + 2.64, Sg.z + nz * 0.04 + rz * 0.34], [Sg.x + nx * 0.04 - rx * 0.34, KH + 2.64, Sg.z + nz * 0.04 - rz * 0.34], col(0x9aa0a6), [-nx, 0, -nz]); }
    for (const Fu of L.furn) { const C = cellOf(Fu.cell), B = C.h, ux = Math.cos(Fu.a), uz = Math.sin(Fu.a), x = Fu.x, z = Fu.z;
      if (Fu.type === 'bench') bench(B, x, z, Fu.a);
      else if (Fu.type === 'bin') { B.cyl(x, KH, z, 0.24, 0.78, 8, col(0x4f7d5a), true); B.cyl(x, KH + 0.78, z, 0.27, 0.05, 8, col(0x3f6a4a), true); }
      else if (Fu.type === 'planter') { B.box(x, KH + 0.25, z, ux, uz, 0.8, 0.25, 0.35, col(0xb9b4a8)); B.box(x, KH + 0.62, z, ux, uz, 0.7, 0.14, 0.27, col(0x5d8f3e)); }
      else if (Fu.type === 'rack') { for (const s of [-0.8, 0, 0.8]) { B.box(x + ux * s, KH + 0.4, z + uz * s, ux, uz, 0.03, 0.4, 0.35, col(0xaab1b8)); } }
      else if (Fu.type === 'cabinet') B.box(x, KH + 0.62, z, ux, uz, 0.55, 0.62, 0.21, col(0xa9b3ae));
      else if (Fu.type === 'post') B.box(x, KH + 0.58, z, ux, uz, 0.25, 0.58, 0.21, col(0xe8c33a));
      else if (Fu.type === 'hydrant') { B.cyl(x, KH, z, 0.13, 0.62, 6, col(0xd23a2a), true); B.cyl(x, KH + 0.62, z, 0.09, 0.1, 6, col(0xb02f24), true); } }
    { const C = cellOf('b:1'), f = (s, t) => S.b.at(s, t), p = f(45, 11.9), a = p.a, ux = Math.cos(a), uz = Math.sin(a), wx = -uz, wz = ux;
      C.h.box(p.x + wx * 0.35, KH + 2.5, p.z + wz * 0.35, ux, uz, 2.0, 0.06, 0.9, col(0x2f8bf2), true);
      for (const s of [-1.9, 1.9]) C.h.box(p.x + ux * s + wx * 1.1, KH + 1.25, p.z + uz * s + wz * 1.1, ux, uz, 0.05, 1.25, 0.05, col(0x8a9096));
      C.h.quad([p.x - ux * 1.9 + wx * 1.1, KH + 0.2, p.z - uz * 1.9 + wz * 1.1], [p.x + ux * 1.9 + wx * 1.1, KH + 0.2, p.z + uz * 1.9 + wz * 1.1], [p.x + ux * 1.9 + wx * 1.1, KH + 2.4, p.z + uz * 1.9 + wz * 1.1], [p.x - ux * 1.9 + wx * 1.1, KH + 2.4, p.z - uz * 1.9 + wz * 1.1], col(0xb7d3e2), [-wx, 0, -wz], null, true);
      bench(C.h, p.x + wx * 0.6, p.z + wz * 0.6, a + PI); const q = f(42, 9.6); C.h.cyl(q.x, KH, q.z, 0.045, 2.6, 5, col(0xa9afb6), true); plate(C.p, [q.x - ux * 0.06, KH + 2.3, q.z - uz * 0.06], [ux, uz], 0.6, 0.6, 4); }

    // -- parked cars: light colours, a body, a glass cabin, a roof, wheels and lights (merged per 16 m cell)
    for (const K of L.cars) { const B = carOf(K.cell), ux = Math.cos(K.h), uz = Math.sin(K.h), wx = -uz, wz = ux, hl = K.len / 2, c = col(K.col);
      B.box(K.x, 0.62, K.z, ux, uz, hl, 0.3, 0.87, c);
      const F = { ox: K.x, oz: K.z, ex: [ux, uz], en: [wx, wz] };
      roofFr(B, F, -hl * 0.55, hl * 0.42, -0.82, 0.82, 0.92, -hl * 0.35, hl * 0.18, -0.7, 0.7, 1.42, col(0xb3c4d0));
      B.quad(FL(F, -hl * 0.35, 1.43, -0.7), FL(F, hl * 0.18, 1.43, -0.7), FL(F, hl * 0.18, 1.43, 0.7), FL(F, -hl * 0.35, 1.43, 0.7), c, [0, 1, 0]);
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = FL(F, a * hl * 0.66, 0, b * 0.8); B.box(p[0], 0.32, p[2], ux, uz, 0.32, 0.3, 0.12, col(0x4a4e55)); }
      for (const b of [-0.55, 0.55]) { B.quad(FL(F, hl + 0.01, 0.66, b - 0.2), FL(F, hl + 0.01, 0.66, b + 0.2), FL(F, hl + 0.01, 0.8, b + 0.2), FL(F, hl + 0.01, 0.8, b - 0.2), col(0xfff6d8), [ux, 0, uz]);
        B.quad(FL(F, -hl - 0.01, 0.7, b - 0.2), FL(F, -hl - 0.01, 0.7, b + 0.2), FL(F, -hl - 0.01, 0.82, b + 0.2), FL(F, -hl - 0.01, 0.82, b - 0.2), col(0xd23a2a), [-ux, 0, -uz]); } }

    // -- the plates' atlas (8 × 8 cells: 0 STOP, 1 priority, 2 yield, 3 crossing, 4 bus stop, 5 limit 50, 6 parking, 16.. the house numbers 1..48)
    function plate(B, c, en, w, h, cell) {   // a plate facing -en (toward the street / the coming cars)
      const nx = -en[0], nz = -en[1], rx = -nz, rz = nx;   // the viewer's right (looking along -n)
      const u0 = (cell % 8) / 8 + 1 / 512, u1 = (cell % 8 + 1) / 8 - 1 / 512, v1 = 1 - Math.floor(cell / 8) / 8 - 1 / 512, v0 = 1 - (Math.floor(cell / 8) + 1) / 8 + 1 / 512;
      B.quad([c[0] - rx * w / 2, c[1] - h / 2, c[2] - rz * w / 2], [c[0] + rx * w / 2, c[1] - h / 2, c[2] + rz * w / 2], [c[0] + rx * w / 2, c[1] + h / 2, c[2] + rz * w / 2], [c[0] - rx * w / 2, c[1] + h / 2, c[2] - rz * w / 2],
        col(0xffffff), [nx, 0, nz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    }
    function atlas() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'), Z = 64;
      const at = (i) => [(i % 8) * Z, Math.floor(i / 8) * Z];
      const poly = (i, pts, fill, stroke, lw) => { const [x, y] = at(i); g.beginPath(); pts.forEach(([a, b], k) => k ? g.lineTo(x + a, y + b) : g.moveTo(x + a, y + b)); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
      const text = (i, s, size, color, dy) => { const [x, y] = at(i); g.fillStyle = color; g.font = 'bold ' + size + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x + Z / 2, y + Z / 2 + (dy || 0)); };
      const oct = []; for (let k = 0; k < 8; k++) { const a = PI / 8 + k * PI / 4; oct.push([32 + Math.cos(a) * 30, 32 + Math.sin(a) * 30]); }
      poly(0, oct, '#d42a24', '#ffffff', 3); text(0, 'STOP', 17, '#ffffff', 1);
      poly(1, [[32, 3], [61, 32], [32, 61], [3, 32]], '#ffffff', '#333333', 1.5); poly(1, [[32, 13], [51, 32], [32, 51], [13, 32]], '#f6c21c');
      poly(2, [[3, 6], [61, 6], [32, 58]], '#ffffff', '#d42a24', 7);
      poly(3, [[4, 4], [60, 4], [60, 60], [4, 60]], '#2a62b8', '#ffffff', 2.5); poly(3, [[32, 10], [55, 52], [9, 52]], '#ffffff');
      { const [x, y] = at(3); g.fillStyle = '#222'; for (let k = 0; k < 4; k++) g.fillRect(x + 17 + k * 8, y + 44, 5, 6); g.beginPath(); g.arc(x + 32, y + 24, 3.2, 0, 7); g.fill(); g.fillRect(x + 30, y + 28, 4, 11); }
      poly(4, [[4, 4], [60, 4], [60, 60], [4, 60]], '#2a62b8', '#ffffff', 2.5); { const [x, y] = at(4); g.fillStyle = '#ffffff'; g.fillRect(x + 16, y + 18, 32, 22); g.fillStyle = '#2a62b8'; g.fillRect(x + 20, y + 22, 24, 8); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 22, y + 44, 4, 0, 7); g.arc(x + 42, y + 44, 4, 0, 7); g.fill(); }
      { const [x, y] = at(5); g.beginPath(); g.arc(x + 32, y + 32, 29, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#d42a24'; g.stroke(); } text(5, '50', 26, '#111111', 1);
      poly(6, [[4, 4], [60, 4], [60, 60], [4, 60]], '#2a62b8', '#ffffff', 2.5); text(6, 'P', 40, '#ffffff', 2);
      for (let n = 1; n <= 48; n++) { poly(15 + n, [[3, 8], [61, 8], [61, 56], [3, 56]], '#1f4f9a', '#ffffff', 4); text(15 + n, String(n), 30, '#ffffff', 1); }
      const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
    }

    // -- meshes: per cell the asphalt, the paving, the base, the details, the plates; the cars' cells; the lights
    const mAsph = new THREE.MeshLambertMaterial({ map: tex.asphalt || null, vertexColors: true });
    const mPave = new THREE.MeshLambertMaterial({ map: tex.paving || tex.asphalt || null, vertexColors: true });
    const mSolid = new THREE.MeshLambertMaterial({ vertexColors: true });
    const mPlate = new THREE.MeshLambertMaterial({ map: atlas(), alphaTest: 0.5, transparent: false });
    const mLit = new THREE.MeshBasicMaterial({ vertexColors: true });
    const mk = (B, mat, name) => { if (!B.i.length) return null; const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
      if (B.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setIndex(B.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(B.i, 1) : new THREE.Uint16BufferAttribute(B.i, 1));
      g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.matrixAutoUpdate = false; m.receiveShadow = true; root.add(m); return m; };
    const list = [];
    for (const [id, C] of cells) { const it = { g: mk(C.g, mAsph, 'mesto-asfalt-' + id), w: mk(C.w, mPave, 'mesto-plocnik-' + id), b: mk(C.b, mSolid, 'mesto-' + id), h: mk(C.h, mSolid, 'mesto-detajli-' + id), p: mk(C.p, mPlate, 'mesto-tablice-' + id), near: 110, far: 520 };
      const any = it.b || it.g || it.w; if (!any) continue; it.s = any.geometry.boundingSphere; list.push(it); }
    for (const [id, B] of carCells) { const m = mk(B, mSolid, 'mesto-avti-' + id); if (m) list.push({ b: m, s: m.geometry.boundingSphere, near: 0, far: 150 }); }
    mk(lit, mLit, 'mesto-luci');
    const fr = new THREE.Frustum(), pm = new THREE.Matrix4();
    return {
      frame(cam) {
        if (!cam) return;
        pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
        const cx = cam.position.x, cz = cam.position.z;
        for (const it of list) { const s = it.s, d = Math.hypot(s.center.x - cx, s.center.z - cz) - s.radius, on = d < it.far && fr.intersectsSphere(s);
          if (it.g) it.g.visible = on; if (it.w) it.w.visible = on; if (it.b) it.b.visible = on; if (it.h) it.h.visible = on && d < it.near; if (it.p) it.p.visible = on && d < 70; }
      }
    };
  }

  const del = { id: 'mesto', replaces: ['mesto'], surf, bodies: L.bodies, world, en: {},
    // for the tests (no three.js): the network and the layout
    _net: { S, JS, ALL, JARMS, consts: { HW, PW, HJ, SW, KH, EX, EZ } }, _layout: L };
  Sola.add(del);
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})();
