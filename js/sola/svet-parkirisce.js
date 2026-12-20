/* Šola vožnje · svet-parkirisce (T2): the parking lot's world, after the confirmed mock-up (maketa-sola: scena.js, drobno.js D.lot,
   maketa.js parked cars, steza.js freight bays). Everything made up: no names, no brands, no text but numbers and STOP.
   - layout(T): the plan (bays, islands, lamps, fence, building, parked cars), pure data from the path (tests read it without THREE);
     nothing solid stands within CLR of the school path (the free band round it), the bays that would reach into it stay empty.
   - world(): the asphalt plate and the approach road to the gate (this part replaces the T1 plate: replaces ['parkirisce']), worn ground
     paint (lines, numbered bays, EV / accessible fills, a walkway, stop lines, arrows, the cloverleaf), ground details (patches, sealed
     cracks, ruts, wheel marks, oil blots, gullies, a drainage channel, contact shadows), kerbed grass islands, the fence with its gate,
     lamps, the school building (no name) with its pavement, low-poly parked cars and trucks (light colours only) merged in 32 m cells.
   - frame(cam): the car cells past FAR m are hidden (three.js culls the rest by the frustum).
   - bodies: the parked cars and trucks, the lamp posts, the fence, the gate pillars, the planters and the building (T7: the collisions).
   - surf: grass on the islands and round the lot, kerb on the approach road's kerbs, asphalt in the lot; -1 past the parking zone. */
(function () {
  const g = typeof window !== 'undefined' ? window : globalThis;
  if (!g.Sola || !g.Sola.add) return;

  const BAY = 2.6, DEEP = 5, AW = 6.5, CLR = 5.6, FAR = 150, CELL = 32;
  const AISLES = [-33, -16.5, 0, 16.5, 33], SEGS = [[-58, 20], [6, 17]];
  const LOT = { x0: -66, x1: 147, z0: -42, z1: 42 }, GATE = { x: 84, z: -43.2, w: 13 };
  const CL = { x: 84, z: 0, d: 19, rI: 5.2, r0: 5.9, r1: 11.0, n: 14 };
  const TB = { x0: 128.6, x1: 146.4, z0: -39.2, pitch: 4.35, n: 18 }, TANK = { x: 120.5, z: 0.5, a: Math.PI / 2 };
  const PAVE = { x0: -40, x1: 132, z0: 42, z1: 52 }, BLD = { x0: -30, x1: 124, z0: 53, z1: 85, h: 8.5 };
  const FENCE_H = 1.9;
  // soften toward white so the lot reads pastel like the mock-up
  function pastel(c) { const m = (v) => Math.round(v + (255 - v) * 0.3); return (m(c >> 16) << 16) | (m((c >> 8) & 255) << 8) | m(c & 255); }
  // light car colours only (the rule: never black or very dark)
  const COLS = [0xe53a2f, 0xff7a1a, 0xffc61a, 0xf2e23a, 0x9bd62f, 0x3cc45a, 0x1fc7a8, 0x2ec4f0, 0x2f8bf2, 0x6a6cf5, 0xa55cf0, 0xf05ab4,
    0xff8fa8, 0xf5f5f0, 0xcdd5dc, 0x8fd8ff, 0xffa24a, 0x58e0c0, 0xeceae4, 0xd9dde2, 0xc4ccd4].map(pastel);
  // body types: length, width, ground, body top, cabin [rear x, front x, roof inset rear, roof inset front, height], wheel radius
  const TYPES = {
    hatch: { L: 3.95, W: 1.72, y0: 0.3, y1: 0.82, cab: [-1.88, 0.55, 0.16, 0.78, 0.62], r: 0.31 },
    sedan: { L: 4.6, W: 1.8, y0: 0.3, y1: 0.8, cab: [-1.3, 0.78, 0.45, 0.72, 0.6], r: 0.32 },
    estate: { L: 4.7, W: 1.8, y0: 0.3, y1: 0.8, cab: [-2.25, 0.72, 0.12, 0.76, 0.62], r: 0.32 },
    suv: { L: 4.55, W: 1.86, y0: 0.4, y1: 0.98, cab: [-2.12, 0.55, 0.14, 0.66, 0.7], r: 0.37 },
    van: { L: 4.9, W: 1.95, y0: 0.36, y1: 1.0, cab: [-2.42, 1.25, 0.04, 0.52, 0.95], r: 0.34 }
  };
  const TYPE_MIX = ['hatch', 'hatch', 'sedan', 'sedan', 'estate', 'suv', 'suv', 'van'];

  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ---------------- the plan (pure data) ---------------- */
  let cache = null;
  function zoneEnd(T) {
    const zs = (T.def && T.def.zones) || [];
    const z = zs.find(q => q.id === 'parkirisce');
    return Math.round((z ? z.to : 0.1753) * (T.N - 1));
  }
  function layout(T) {
    if (cache && cache.T === T) return cache.L;
    const iEnd = Math.min(T.N - 2, zoneEnd(T)), iMax = Math.min(T.N - 2, iEnd + 14);
    // distance to the school path (parking part and a bit past it): the free band
    const gapI = (x, z) => {
      let best = 1e9, bi = 0;
      for (let i = 0; i <= iMax; i++) {
        const ax = T.px[i], az = T.pz[i], bx = T.px[i + 1] - ax, bz = T.pz[i + 1] - az, l2 = bx * bx + bz * bz || 1;
        let t = ((x - ax) * bx + (z - az) * bz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - ax - bx * t, dz = z - az - bz * t, d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; }
      }
      return [Math.sqrt(best), bi];
    };
    const gap = (x, z) => gapI(x, z)[0];
    const clear = (pts, m) => pts.every(q => gap(q[0], q[1]) >= CLR + (m || 0));
    const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, z0], [(x0 + x1) / 2, z1], [x0, (z0 + z1) / 2], [x1, (z0 + z1) / 2]];
    const R = rng(20261220);
    const L = { bays: [], islands: [], rounds: [], lamps: [], fence: [], pillars: [], planters: [], cars: [], trucks: [], iEnd, gap, gapI };
    let num = 0;
    // bay rows along the aisles
    AISLES.forEach((za, ai) => {
      SEGS.forEach(([x0, n], si) => {
        for (const side of [-1, 1]) {
          const zL = za + side * AW / 2, zH = zL + side * DEEP;
          for (let i = 0; i < n; i++) {
            let kind = 'car';
            if (si === 1 && i === 7) kind = 'walk';
            else if (ai === 2 && side === -1 && si === 1 && i < 6) kind = 'ev';
            else if (ai === 4 && side === 1 && si === 1 && i >= 9 && i <= 12) kind = 'chair';
            const x = x0 + (i + 0.5) * BAY, z = (zL + zH) / 2;
            L.bays.push({ x, z, a: Math.PI / 2, side, zL, zH, kind, num: kind === 'walk' ? 0 : (num++ % 240) + 1, row: ai * 10 + si * 2 + (side > 0 ? 1 : 0) });
          }
        }
      });
    });
    // islands at both ends of every row block (double rows between the aisles, single rows at the lot's edges)
    const blocks = [];
    for (let k = 0; k + 1 < AISLES.length; k++) blocks.push([AISLES[k] + AW / 2, AISLES[k + 1] - AW / 2]);
    blocks.push([AISLES[0] - AW / 2 - DEEP, AISLES[0] - AW / 2]); blocks.push([AISLES[4] + AW / 2, AISLES[4] + AW / 2 + DEEP]);
    for (const [z0, z1] of blocks) for (const [x0, n] of SEGS) {
      const x1 = x0 + n * BAY;
      for (const [a, b] of [[x0 - 2, x0], [x1, x1 + 2]]) if (clear(rect(a, b, z0 + 0.1, z1 - 0.1))) L.islands.push({ x0: a, x1: b, z0: z0 + 0.1, z1: z1 - 0.1 });
      // lamps: two per block, on its middle line
      for (const f of [0.33, 0.72]) { const x = x0 + n * BAY * f, z = (z0 + z1) / 2; if (z1 - z0 > 6 && clear([[x, z]], 0.5)) L.lamps.push({ x, z, two: true }); }
    }
    // the cloverleaf: four round islands, 14 radial bays round each
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = CL.x + sx * CL.d, cz = CL.z + sz * CL.d;
      if (clear([[cx, cz]], CL.rI)) { L.rounds.push({ x: cx, z: cz, r: CL.rI }); L.lamps.push({ x: cx, z: cz, two: false }); }
      for (let k = 0; k < CL.n; k++) {
        const an = (k + 0.5) / CL.n * Math.PI * 2, rm = (CL.r0 + CL.r1) / 2;
        L.bays.push({ x: cx + Math.cos(an) * rm, z: cz + Math.sin(an) * rm, a: an, kind: 'leaf', num: (num++ % 240) + 1, cx, cz, an, row: 100 });
      }
    }
    // parked cars: about three in four bays, none reaching into the free band
    for (const b of L.bays) {
      const occ = b.kind === 'walk' ? 0 : b.kind === 'ev' ? 0.6 : b.kind === 'chair' ? 0.3 : b.kind === 'leaf' ? 0.72 : 0.74;
      const r1 = R(), r2 = R(), r3 = R(), r4 = R();
      if (r1 >= occ) continue;
      const type = TYPE_MIX[Math.floor(r2 * TYPE_MIX.length) % TYPE_MIX.length], t = TYPES[type];
      // nose toward the aisle (most park forwards) or toward the island
      let a = b.a, x = b.x, z = b.z;
      if (b.kind === 'leaf') { a = b.an + (r4 < 0.7 ? Math.PI : 0); }
      else { a = (b.side > 0 ? -Math.PI / 2 : Math.PI / 2) + (r4 < 0.75 ? 0 : Math.PI); x += (r3 - 0.5) * 0.28; }
      a += (r3 - 0.5) * 0.06;
      const c = Math.cos(a), s = Math.sin(a), hl = t.L / 2, hw = t.W / 2;
      const pts = [[hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw], [0, hw], [0, -hw]].map(([u, v]) => [x + c * u - s * v, z + s * u + c * v]);
      if (!clear(pts)) continue;
      L.cars.push({ x, z, a, type, col: COLS[Math.floor(r3 * 997) % COLS.length], L: t.L, W: t.W });
    }
    // freight bays on the east edge: box trucks, and a tanker
    for (let k = 0; k < TB.n; k++) {
      const z = TB.z0 + (k + 0.5) * TB.pitch; if (R() > 0.72) continue;
      const len = 7.2 + R() * 2.4, x = TB.x1 - 0.8 - len / 2;
      L.trucks.push({ x, z, a: Math.PI, len, w: 2.45, kind: 'box', col: COLS[Math.floor(R() * 997) % COLS.length] });
    }
    if (clear([[TANK.x, TANK.z - 5], [TANK.x, TANK.z + 5]], 1.3)) L.trucks.push({ x: TANK.x, z: TANK.z, a: TANK.a, len: 10, w: 2.5, kind: 'tank', col: 0xeceae4 });
    // fence: the north side with the gate's gap, east and west; posts every 3 m; gate pillars
    const gw = GATE.w / 2 + 1.1;
    L.fence.push([LOT.x0 - 1.2, GATE.z, GATE.x - gw, GATE.z], [GATE.x + gw, GATE.z, LOT.x1 + 1, GATE.z], [LOT.x1 + 1, GATE.z, LOT.x1 + 1, 43], [LOT.x0 - 1.2, GATE.z, LOT.x0 - 1.2, 43]);
    L.pillars.push({ x: GATE.x - gw + 0.3, z: GATE.z }, { x: GATE.x + gw - 0.3, z: GATE.z });
    for (let x = -24; x < 124; x += 10) if (Math.abs(x - 46) > 9) L.planters.push({ x, z: 47.5 });
    cache = { T, L };
    return L;
  }

  /* ---------------- the solid bodies and the surface ---------------- */
  function bodiesOf(L) {
    const B = [];
    for (const c of L.cars) B.push({ x: c.x, z: c.z, hx: c.L / 2, hz: c.W / 2, a: c.a });
    for (const t of L.trucks) B.push({ x: t.x, z: t.z, hx: t.len / 2, hz: t.w / 2, a: t.a });
    for (const l of L.lamps) B.push({ x: l.x, z: l.z, r: 0.3 });
    for (const p of L.pillars) B.push({ x: p.x, z: p.z, r: 0.4 });
    for (const p of L.planters) B.push({ x: p.x, z: p.z, hx: 0.85, hz: 0.45, a: 0 });
    for (const [ax, az, bx, bz] of L.fence) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); B.push({ x: (ax + bx) / 2, z: (az + bz) / 2, hx: l / 2, hz: 0.12, a: Math.atan2(dz, dx) }); }
    B.push({ x: (BLD.x0 + BLD.x1) / 2, z: (BLD.z0 + BLD.z1) / 2, hx: (BLD.x1 - BLD.x0) / 2, hz: (BLD.z1 - BLD.z0) / 2, a: 0 });
    return B;
  }
  function inIsland(L, x, z) {
    for (const s of L.islands) {
      if (x < s.x0 - 0.05 || x > s.x1 + 0.05 || z < s.z0 - 0.05 || z > s.z1 + 0.05) continue;
      const r = (s.x1 - s.x0) / 2, cx = (s.x0 + s.x1) / 2, zc = Math.min(Math.max(z, s.z0 + r), s.z1 - r);
      if (Math.hypot(x - cx, z - zc) <= r + 0.05) return true;
    }
    for (const o of L.rounds) if (Math.hypot(x - o.x, z - o.z) <= o.r) return true;
    return false;
  }
  function surfAt(L, x, z) {
    if (x < LOT.x0 - 30 || x > LOT.x1 + 30 || z < -95 || z > 60) return -1;
    const [d, i] = L.gapI(x, z);
    if (i > L.iEnd) return -1;                                                  // the circuit's start: not mine
    if (x >= LOT.x0 && x <= LOT.x1 && z >= LOT.z0 && z <= LOT.z1) return inIsland(L, x, z) ? 2 : 0;
    if (x >= PAVE.x0 && x <= PAVE.x1 && z > LOT.z1 && z <= PAVE.z1) return 0;    // the pavement in front of the building
    if (z < LOT.z0) { const hw = roadHw(z); if (d <= hw) return 0; if (d <= hw + 0.3) return 1; }   // the approach road and its kerbs
    return 2;
  }
  function roadHw(z) { const t = Math.min(1, Math.max(0, (LOT.z0 - z) / 8)); return GATE.w / 2 * (1 - t) + 5 * t; }

  /* ---------------- geometry helpers (non-indexed, baked, vertex colours) ---------------- */
  function Buf() { return { p: [], n: [], c: [], u: [], tris: 0 }; }
  const col3 = (h, k) => [((h >> 16) & 255) / 255 * (k || 1), ((h >> 8) & 255) / 255 * (k || 1), (h & 255) / 255 * (k || 1)];
  function tri(B, a, b, c, col, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (const q of [a, b, c]) { B.p.push(q[0], q[1], q[2]); B.n.push(nx, ny, nz); }
    const ca = col.length === 3 && typeof col[0] === 'number' ? [col, col, col] : col;
    for (const k of ca) B.c.push(k[0], k[1], k[2]);
    if (uv) for (const k of uv) B.u.push(k[0], k[1]); else B.u.push(0, 0, 0, 0, 0, 0);
    B.tris++;
  }
  const quad = (B, a, b, c, d, col, uv) => { tri(B, a, b, c, col, uv && [uv[0], uv[1], uv[2]]); tri(B, a, c, d, col, uv && [uv[0], uv[2], uv[3]]); };
  // a flat quad on the ground (centre, half sizes along u, angle), CCW seen from above
  function flat(B, x, z, hu, hv, a, y, col, uv) {
    const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y, z + s * u + c * v];
    quad(B, P(-hu, -hv), P(-hu, hv), P(hu, hv), P(hu, -hv), col, uv);
  }
  // a turned box (centre x, z, bottom y0, top y1, half sizes, angle); cols: [top, sides] or one colour
  function box(B, x, z, y0, y1, hx, hz, a, top, side) {
    side = side || top; const c = Math.cos(a), s = Math.sin(a), P = (u, y, v) => [x + c * u - s * v, y, z + s * u + c * v];
    const p = [P(-hx, y0, -hz), P(hx, y0, -hz), P(hx, y0, hz), P(-hx, y0, hz), P(-hx, y1, -hz), P(hx, y1, -hz), P(hx, y1, hz), P(-hx, y1, hz)];
    quad(B, p[4], p[7], p[6], p[5], top);
    quad(B, p[0], p[4], p[5], p[1], side); quad(B, p[1], p[5], p[6], p[2], side); quad(B, p[2], p[6], p[7], p[3], side); quad(B, p[3], p[7], p[4], p[0], side);
  }
  // an upright prism with n sides (radius r0 at y0, r1 at y1)
  function prism(B, x, z, y0, y1, r0, r1, n, col, cap) {
    for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
      const A = [x + Math.cos(a0) * r0, y0, z + Math.sin(a0) * r0], Bq = [x + Math.cos(a1) * r0, y0, z + Math.sin(a1) * r0];
      const C = [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1], D = [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1];
      quad(B, A, D, C, Bq, col);
      if (cap) tri(B, [x, y1, z], C, D, col);
    }
  }
  // a car-style extrusion: profile [[u, y]...] (convex, CCW seen from +v) between v0 and v1, placed at (x, z, a)
  function extrude(B, prof, v0, v1, x, z, a, colFace, colEdge) {
    const c = Math.cos(a), s = Math.sin(a), P = (u, y, v) => [x + c * u - s * v, y, z + s * u + c * v], n = prof.length;
    for (let k = 1; k + 1 < n; k++) {
      tri(B, P(prof[0][0], prof[0][1], v1), P(prof[k][0], prof[k][1], v1), P(prof[k + 1][0], prof[k + 1][1], v1), colFace);
      tri(B, P(prof[0][0], prof[0][1], v0), P(prof[k + 1][0], prof[k + 1][1], v0), P(prof[k][0], prof[k][1], v0), colFace);
    }
    for (let k = 0; k < n; k++) {
      const p0 = prof[k], p1 = prof[(k + 1) % n];
      quad(B, P(p0[0], p0[1], v0), P(p1[0], p1[1], v0), P(p1[0], p1[1], v1), P(p0[0], p0[1], v1), colEdge(k));
    }
  }
  function wheel(B, x, z, a, u, v, r, w, col) {   // an axle-sideways hexagonal prism
    const c = Math.cos(a), s = Math.sin(a), P = (uu, y, vv) => [x + c * uu - s * vv, y, z + s * uu + c * vv], n = 6, H = [];
    for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2 + Math.PI / 6; H.push([u + Math.cos(t) * r, r + Math.sin(t) * r]); }
    const va = v - w / 2, vb = v + w / 2;
    for (let k = 0; k < n; k++) { const p0 = H[k], p1 = H[(k + 1) % n]; quad(B, P(p0[0], p0[1], va), P(p1[0], p1[1], va), P(p1[0], p1[1], vb), P(p0[0], p0[1], vb), col); }
    const hub = col3(0xb8bcc2), outer = v > 0 ? vb : va;
    for (let k = 1; k + 1 < n; k++) tri(B, P(H[0][0], H[0][1], outer), P(H[k][0], H[k][1], outer), P(H[k + 1][0], H[k + 1][1], outer), hub);
  }
  function carMesh(B, o) {
    const t = TYPES[o.type], hl = t.L / 2, hw = t.W / 2, body = col3(o.col), dim = col3(o.col, 0.86), glass = col3(0x3f5262), trim = col3(0x6f747a);
    const tyre = col3(0x2b2d30), [cr, cf, ir, iff, ch] = t.cab, y0 = t.y0, y1 = t.y1;
    // body: chamfered nose and tail
    const prof = [[-hl, y0], [hl, y0], [hl, y1 - 0.2], [hl - 0.22, y1], [-hl + 0.12, y1 + 0.02], [-hl, y1 - 0.14]];
    extrude(B, prof, -hw, hw, o.x, o.z, o.a, body, k => k === 0 ? trim : k === 1 || k === 5 ? dim : body);
    // the cabin: glass round, the roof in the body colour
    const cw = hw * 0.88, cprof = [[cr, y1], [cf, y1], [cf - iff, y1 + ch], [cr + ir, y1 + ch]];
    extrude(B, cprof, -cw, cw, o.x, o.z, o.a, glass, k => k === 2 ? body : glass);
    // bumpers, lights
    const c = Math.cos(o.a), s = Math.sin(o.a), at = (u, v) => [o.x + c * u - s * v, o.z + s * u + c * v];
    for (const sg of [-1, 1]) {
      const [bx, bz] = at(sg * (hl + 0.03), 0); box(B, bx, bz, y0 + 0.02, y0 + 0.24, 0.06, hw * 0.98, o.a, trim);
      for (const sv of [-1, 1]) {
        const [lx, lz] = at(sg * (hl + 0.005), sv * (hw - 0.3)), lc = sg > 0 ? col3(0xf3efe0) : col3(0xd23a30), yL = y1 - 0.24;
        const P = (v, y) => [lx - s * v, y, lz + c * v];
        if (sg > 0) quad(B, P(-0.22, yL), P(-0.22, yL + 0.13), P(0.22, yL + 0.13), P(0.22, yL), lc);
        else quad(B, P(0.22, yL), P(0.22, yL + 0.13), P(-0.22, yL + 0.13), P(-0.22, yL), lc);
      }
    }
    for (const su of [-1, 1]) for (const sv of [-1, 1]) wheel(B, o.x, o.z, o.a, su * (hl - 0.78), sv * (hw - 0.1), t.r, 0.22, tyre);
  }
  function truckMesh(B, o) {
    const c = Math.cos(o.a), s = Math.sin(o.a), at = (u, v) => [o.x + c * u - s * v, o.z + s * u + c * v], hl = o.len / 2, hw = o.w / 2;
    const cab = col3(o.col), dim = col3(o.col, 0.85), glass = col3(0x3f5262), tyre = col3(0x2b2d30), chassis = col3(0x6f747a);
    // the cab at the front (+u)
    const cl = 2.1, [kx, kz] = at(hl - cl / 2, 0);
    extrude(B, [[-cl / 2, 0.55], [cl / 2, 0.55], [cl / 2, 1.9], [cl / 2 - 0.25, 2.9], [-cl / 2, 2.9]], -hw, hw, kx, kz, o.a, cab, k => k === 0 ? chassis : k === 2 ? glass : k === 4 ? dim : cab);
    const [ch1, ch2] = at(-0.6, 0); box(B, ch1, ch2, 0.42, 0.62, hl - 0.3, hw * 0.8, o.a, chassis);
    if (o.kind === 'box') { const [bx, bz] = at(-cl / 2 - 0.1, 0); box(B, bx, bz, 0.95, 3.6, hl - cl / 2 - 0.15, hw, o.a, col3(0xe9e8e2), col3(0xdedcd6)); }
    else {   // the tank: an octagonal drum lying along u
      const n = 8, r = 1.05, yc = 1.85, u0 = -hl + 0.2, u1 = hl - cl - 0.2, steel = col3(0xd8dcdf), P = (u, y, v) => { const [x, z] = at(u, v); return [x, y, z]; };
      for (let k = 0; k < n; k++) {
        const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
        quad(B, P(u0, yc + Math.sin(a0) * r, Math.cos(a0) * r), P(u0, yc + Math.sin(a1) * r, Math.cos(a1) * r), P(u1, yc + Math.sin(a1) * r, Math.cos(a1) * r), P(u1, yc + Math.sin(a0) * r, Math.cos(a0) * r), steel);
        tri(B, P(u1, yc, 0), P(u1, yc + Math.sin(a1) * r, Math.cos(a1) * r), P(u1, yc + Math.sin(a0) * r, Math.cos(a0) * r), steel);
        tri(B, P(u0, yc, 0), P(u0, yc + Math.sin(a0) * r, Math.cos(a0) * r), P(u0, yc + Math.sin(a1) * r, Math.cos(a1) * r), steel);
      }
    }
    for (const u of [hl - 1.0, -hl + 1.6, -hl + 2.9]) for (const sv of [-1, 1]) wheel(B, o.x, o.z, o.a, u, sv * (hw - 0.15), 0.5, 0.32, tyre);
  }

  /* ---------------- textures (canvas) ---------------- */
  function atlasTex() {   // 16 × 16 cells: numbers 1–240, then STOP, the accessible bay's sign, the EV bay's sign
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const x = cv.getContext('2d'), S = 64;
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let k = 0; k < 243; k++) {
      const cx = (k % 16) * S + S / 2, cy = Math.floor(k / 16) * S + S / 2;
      x.save(); x.translate(cx, cy);
      if (k < 240) { x.scale(0.5, 1); x.font = 'bold 50px sans-serif'; x.fillText(String(k + 1), 0, 2); }
      else if (k === 240) { x.scale(0.34, 1); x.font = 'bold 52px sans-serif'; x.fillText('STOP', 0, 2); }
      else if (k === 241) {   // a person in a wheelchair, plain shapes
        x.scale(0.5, 1); x.beginPath(); x.arc(-4, -21, 6, 0, 7); x.fill(); x.fillRect(-9, -13, 9, 20); x.fillRect(-9, 3, 24, 6); x.fillRect(11, 3, 6, 18);
        x.lineWidth = 5; x.strokeStyle = '#fff'; x.beginPath(); x.arc(-4, 12, 14, 0, 7); x.stroke();
      } else { x.scale(0.5, 1); x.beginPath(); x.moveTo(6, -28); x.lineTo(-14, 4); x.lineTo(0, 4); x.lineTo(-6, 28); x.lineTo(14, -4); x.lineTo(0, -4); x.closePath(); x.fill(); }
      x.restore();
    }
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
  }
  function linkTex() {   // chain-link mesh
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    x.strokeStyle = 'rgba(150,156,162,1)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.moveTo(-32, 32); x.lineTo(32, 96); x.moveTo(32, -32); x.lineTo(96, 32);
    x.moveTo(32, -32); x.lineTo(-32, 32); x.moveTo(96, 32); x.lineTo(32, 96); x.stroke();
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  // worn paint: a few pixels missing, in patches that change over the lot
  function wear(mat, amt) {
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying vec2 vWxz;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWxz = position.xz;');
      sh.fragmentShader = 'varying vec2 vWxz;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n float wH = fract(sin(dot(floor(vWxz * 11.0), vec2(12.9898, 78.233))) * 43758.5453);\n' +
        ' float wM = fract(sin(dot(floor(vWxz * 0.45), vec2(39.31, 11.17))) * 1531.73);\n if (wH < ' + amt.toFixed(2) + ' * (0.35 + wM)) discard;');
    };
    return mat;
  }
  function mesh(B, mat, name, root) {
    if (!B.tris) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.name = name; m.matrixAutoUpdate = false; root.add(m); return m;
  }

  /* ---------------- the world ---------------- */
  function world(root, tex, api, ctx) {
    const T = api && api.T; if (!T) return null;
    const L = layout(T), R = rng(4242);
    const lam = (o) => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, o || {}));
    const W = col3(0xf2f2ec), YEL = col3(0xf2c230), BLUE = col3(0x2f7fd8), GRN = col3(0x6fcb98), KERB = col3(0xbdb9ae), CONC = col3(0xc9c6bd);
    const yP = 0.034, yD = 0.04;

    // 1. the asphalt: the lot in a 6 m grid with a slightly uneven tone, the approach road along the path to the end of the zone
    const A = Buf();
    for (let x = LOT.x0; x < LOT.x1; x += 6) for (let z = LOT.z0; z < LOT.z1; z += 6) {
      const x1 = Math.min(LOT.x1, x + 6), z1 = Math.min(LOT.z1, z + 6), k = 0.95 + R() * 0.06;
      const c = col3(0xc4c8ce, k), uv = (px, pz) => [px / 9, pz / 9];
      quad(A, [x, 0.012, z], [x, 0.012, z1], [x1, 0.012, z1], [x1, 0.012, z], c, [uv(x, z), uv(x, z1), uv(x1, z1), uv(x1, z)]);
    }
    { // pavement in front of the building (concrete slabs: its own lighter tone)
      const c = col3(0xe6e0d4);
      for (let x = PAVE.x0; x < PAVE.x1; x += 4) quad(A, [x, 0.03, PAVE.z0], [x, 0.03, PAVE.z1], [x + 4, 0.03, PAVE.z1], [x + 4, 0.03, PAVE.z0], col3(0xe6e0d4, 0.97 + R() * 0.03), [[x / 4, 0], [x / 4, 2.5], [x / 4 + 1, 2.5], [x / 4 + 1, 0]]);
      void c;
    }
    const road = [];   // the approach road: from the gate along the path to the zone's end (and 2 m over it, under the circuit's ribbon)
    for (let i = 0; i <= L.iEnd; i++) if (T.pz[i] < LOT.z0 + 1 || (i > 0 && T.pz[i - 1] < LOT.z0 + 1)) road.push(i);
    for (let j = 0; j + 1 < road.length; j++) {
      const i0 = road[j], i1 = road[j + 1]; if (i1 !== i0 + 1) continue;
      const h0 = roadHw(T.pz[i0]) + 0.3, h1 = roadHw(T.pz[i1]) + 0.3, c = col3(0xb0b4ba);
      const a = [T.px[i0] + T.nx[i0] * h0, 0.013, T.pz[i0] + T.nz[i0] * h0], b = [T.px[i1] + T.nx[i1] * h1, 0.013, T.pz[i1] + T.nz[i1] * h1];
      const cc = [T.px[i1] - T.nx[i1] * h1, 0.013, T.pz[i1] - T.nz[i1] * h1], d = [T.px[i0] - T.nx[i0] * h0, 0.013, T.pz[i0] - T.nz[i0] * h0];
      const uv = (q) => [q[0] / 9, q[2] / 9];
      quad(A, a, b, cc, d, c, [uv(a), uv(b), uv(cc), uv(d)]);
    }
    const asph = mesh(A, lam({ map: tex && tex.asphalt || null, side: THREE.DoubleSide }), 'sola-park-asphalt', root);
    if (asph) { asph.receiveShadow = true; asph.renderOrder = 0.1; }

    // 2. ground paint (worn): bay lines and fills, the walkway, stop lines, dashed centre lines, arrows, the cloverleaf, the road's edges
    const Pt = Buf(), Nm = Buf();
    const cell = (k) => { const u0 = (k % 16) / 16, v0 = 1 - Math.floor(k / 16) / 16; return [[u0, v0 - 1 / 16], [u0, v0], [u0 + 1 / 16, v0], [u0 + 1 / 16, v0 - 1 / 16]]; };
    // a number / sign on the ground: centre, width, depth, the reader's up direction (angle)
    const sign = (x, z, w, d, up, k) => { const c = Math.cos(up), s = Math.sin(up), rx = -s, rz = c; // right = up turned 90° (seen from above)
      const P = (u, v) => [x + rx * u + c * v, yP + 0.002, z + rz * u + s * v];
      quad(Nm, P(-w / 2, -d / 2), P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), W, cell(k)); };
    for (const b of L.bays) {
      if (b.kind === 'leaf') continue;
      const x0 = b.x - BAY / 2, x1 = b.x + BAY / 2, zm = (b.zL + b.zH) / 2;
      if (b.kind === 'ev' || b.kind === 'chair' || b.kind === 'walk') flat(Pt, b.x, zm, BAY / 2 - 0.08, DEEP / 2 - 0.05, 0, yP - 0.002, b.kind === 'ev' ? GRN : BLUE);
      flat(Pt, x0, zm, 0.06, DEEP / 2, 0, yP, W); flat(Pt, x1, zm, 0.06, DEEP / 2, 0, yP, W);
      flat(Pt, b.x, b.zH - b.side * 0.06, BAY / 2 + 0.06, 0.06, 0, yP, W);
      const up = b.side > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (b.num) sign(b.x, b.zL + b.side * 0.7, 1.5, 0.75, up, b.num - 1);
      if (b.kind === 'chair') sign(b.x, zm + b.side * 0.6, 1.6, 1.6, up, 241);
      if (b.kind === 'ev') sign(b.x, zm + b.side * 0.6, 1.4, 1.4, up, 242);
      if (b.kind === 'walk') for (const za of AISLES) if (Math.abs(za - b.zL + b.side * AW / 2) < 0.1 || Math.abs(za - (b.zL - b.side * AW / 2)) < 0.1)
        for (let k = -2; k <= 2; k++) flat(Pt, b.x, za + k * 1.2, BAY / 2 - 0.1, 0.3, 0, yP, W);
    }
    for (const za of AISLES) {
      // stop lines at the cross lane x = 0, with STOP before them; dashed centre lines of the cross lanes
      for (const sx of [-1, 1]) { flat(Pt, sx * 4.4, za - sx * AW / 4, 0.2, AW / 4 - 0.1, 0, yP, W); sign(sx * 6.4, za - sx * AW / 4, 2.2, 0.9, sx > 0 ? Math.PI : 0, 240); }
      // arrows along the aisles (two-way traffic): one each way every 26 m
      for (const [x0, n] of SEGS) for (let x = x0 + 8; x < x0 + n * BAY - 4; x += 26) for (const dir of [-1, 1]) {
        const z = za + dir * AW / 4, a = dir > 0 ? 0 : Math.PI, c = Math.cos(a), s = Math.sin(a);
        flat(Pt, x - c * 0.6, z, 1.1, 0.12, a, yP, W);
        tri(Pt, [x + c * 0.4, yP, z - 0.42], [x + c * 0.4, yP, z + 0.42], [x + c * 1.5, yP, z], W);
      }
      // speed bumps painted across the aisle (yellow and grey stripes): the ground stays flat
      for (const xb of [-31, 28]) for (let k = 0; k < 7; k++) flat(Pt, xb, za - AW / 2 + 0.47 + k * 0.93, 0.35, 0.45, 0, yP, k % 2 ? col3(0x5c6066) : YEL);
    }
    for (const xc of [0, -63]) for (let z = LOT.z0 + 1; z < LOT.z1 - 1; z += 4) flat(Pt, xc, z + 1, 0.07, 1, 0, yP, W);
    // the cloverleaf: a white ring, 14 radial bay lines and numbers round each leaf; the crossing's centre ring
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = CL.x + sx * CL.d, cz = CL.z + sz * CL.d, n = 48;
      for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, r0 = CL.r1 - 0.07, r1 = CL.r1 + 0.07;
        quad(Pt, [cx + Math.cos(a0) * r0, yP, cz + Math.sin(a0) * r0], [cx + Math.cos(a0) * r1, yP, cz + Math.sin(a0) * r1], [cx + Math.cos(a1) * r1, yP, cz + Math.sin(a1) * r1], [cx + Math.cos(a1) * r0, yP, cz + Math.sin(a1) * r0], W); }
      for (let k = 0; k < CL.n; k++) { const an = k / CL.n * Math.PI * 2, rm = (CL.r0 + CL.r1) / 2; flat(Pt, cx + Math.cos(an) * rm, cz + Math.sin(an) * rm, (CL.r1 - CL.r0) / 2, 0.06, an, yP, W); }
    }
    for (const b of L.bays) if (b.kind === 'leaf') sign(b.cx + Math.cos(b.an) * (CL.r0 + 0.8), b.cz + Math.sin(b.an) * (CL.r0 + 0.8), 1.3, 0.65, b.an + Math.PI, b.num - 1);
    for (let k = 0; k < 40; k++) { const a0 = k / 40 * Math.PI * 2, a1 = (k + 1) / 40 * Math.PI * 2, r0 = 1.5, r1 = 1.75;
      quad(Pt, [CL.x + Math.cos(a0) * r0, yP, CL.z + Math.sin(a0) * r0], [CL.x + Math.cos(a0) * r1, yP, CL.z + Math.sin(a0) * r1], [CL.x + Math.cos(a1) * r1, yP, CL.z + Math.sin(a1) * r1], [CL.x + Math.cos(a1) * r0, yP, CL.z + Math.sin(a1) * r0], YEL); }
    // freight bays (east edge): lines across, a yellow edge line
    for (let k = 0; k <= TB.n; k++) flat(Pt, (TB.x0 + TB.x1) / 2, TB.z0 + k * TB.pitch, (TB.x1 - TB.x0) / 2, 0.08, 0, yP, YEL);
    flat(Pt, TB.x0, TB.z0 + TB.n * TB.pitch / 2, 0.08, TB.n * TB.pitch / 2, 0, yP, YEL);
    // the approach road: solid white edge lines
    for (let j = 0; j + 1 < road.length; j++) { const i0 = road[j], i1 = road[j + 1]; if (i1 !== i0 + 1) continue;
      for (const sd of [-1, 1]) { const h0 = roadHw(T.pz[i0]) - 0.35, h1 = roadHw(T.pz[i1]) - 0.35, e = 0.07;
        quad(Pt, [T.px[i0] + T.nx[i0] * sd * (h0 - e), yP, T.pz[i0] + T.nz[i0] * sd * (h0 - e)], [T.px[i1] + T.nx[i1] * sd * (h1 - e), yP, T.pz[i1] + T.nz[i1] * sd * (h1 - e)],
          [T.px[i1] + T.nx[i1] * sd * (h1 + e), yP, T.pz[i1] + T.nz[i1] * sd * (h1 + e)], [T.px[i0] + T.nx[i0] * sd * (h0 + e), yP, T.pz[i0] + T.nz[i0] * sd * (h0 + e)], W); } }
    // lamp foundations, the drainage channel
    for (const l of L.lamps) flat(Pt, l.x, l.z, 0.45, 0.45, 0, yP + 0.001, CONC);
    flat(Pt, (LOT.x0 + LOT.x1) / 2, 41.4, (LOT.x1 - LOT.x0) / 2, 0.18, 0, yP, col3(0x9da1a6));
    const off = (m, f) => { m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; return m; };
    const paint = mesh(Pt, wear(off(lam({ side: THREE.DoubleSide }), -2), 0.16), 'sola-park-paint', root); if (paint) paint.receiveShadow = true;
    if (Nm.tris) { const mat = wear(off(lam({ map: atlasTex(), alphaTest: 0.45, transparent: false, side: THREE.DoubleSide }), -2), 0.12);
      const m = mesh(Nm, mat, 'sola-park-numbers', root); if (m) m.receiveShadow = true; }

    // 3. ground details (multiply: darker only): patches with sealed edges, sealed cracks, ruts, wheel marks, oil, gullies, contact shadows
    const Dk = Buf(), dk = (k) => [k, k, k];
    const blob = (x, z, r, k) => { const n = 8; for (let j = 0; j < n; j++) { const a0 = j / n * Math.PI * 2, a1 = (j + 1) / n * Math.PI * 2;
      tri(Dk, [x, yD, z], [x + Math.cos(a1) * r, yD, z + Math.sin(a1) * r], [x + Math.cos(a0) * r, yD, z + Math.sin(a0) * r], [dk(k), dk(1), dk(1)]); } };
    for (let k = 0; k < 34; k++) {
      const w = 1.5 + R() * 3.5, d = 1.2 + R() * 3, x = LOT.x0 + 4 + R() * (LOT.x1 - LOT.x0 - 8), z = LOT.z0 + 3 + R() * (LOT.z1 - LOT.z0 - 6);
      flat(Dk, x, z, w / 2, d / 2, 0, yD, dk(0.86 + R() * 0.06));
      for (const [ex, ez, hu, hv] of [[x, z - d / 2, w / 2 + 0.05, 0.05], [x, z + d / 2, w / 2 + 0.05, 0.05], [x - w / 2, z, 0.05, d / 2], [x + w / 2, z, 0.05, d / 2]]) flat(Dk, ex, ez, hu, hv, 0, yD + 0.001, dk(0.62));
    }
    for (let k = 0; k < 80; k++) {
      let x = LOT.x0 + 2 + R() * (LOT.x1 - LOT.x0 - 4), z = LOT.z0 + 2 + R() * (LOT.z1 - LOT.z0 - 4), a = R() * Math.PI * 2;
      const n = 3 + Math.floor(R() * 6), w = 0.03 + R() * 0.04;
      for (let j = 0; j < n; j++) { const l = 0.6 + R() * 1.4, nx = x + Math.cos(a) * l, nz = z + Math.sin(a) * l;
        flat(Dk, (x + nx) / 2, (z + nz) / 2, l / 2 + w, w, a, yD, dk(0.55)); x = nx; z = nz; a += (R() - 0.5) * 1.1; }
    }
    for (const za of AISLES) for (const [x0, n] of SEGS) for (const sd of [-1, 1]) flat(Dk, x0 + n * BAY / 2, za + sd * 1.0, n * BAY / 2, 0.38, 0, yD, dk(0.93));
    for (const b of L.bays) {
      if (b.kind === 'leaf' || b.kind === 'walk') continue;
      for (const sv of [-1, 1]) flat(Dk, b.x + sv * 0.78, b.zL + b.side * 1.2, 0.13, 1.1, 0, yD, dk(0.9 + R() * 0.05));
      if (R() < 0.5) blob(b.x + (R() - 0.5) * 0.8, (b.zL + b.zH) / 2 + (R() - 0.5) * 1.2, 0.3 + R() * 0.35, 0.72 + R() * 0.1);
    }
    for (const za of AISLES) for (const x of [-46, -22, 22, 44]) { flat(Dk, x, za, 0.42, 0.42, 0, yD + 0.001, dk(0.72)); flat(Dk, x, za, 0.3, 0.3, 0, yD + 0.002, dk(0.4)); }
    for (const [x0, x1, z0, z1] of [[LOT.x0, LOT.x1, LOT.z0, LOT.z0 + 1.4], [LOT.x0, LOT.x0 + 1.4, LOT.z0, LOT.z1], [LOT.x1 - 1.4, LOT.x1, LOT.z0, LOT.z1]]) flat(Dk, (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, yD, dk(0.88));
    const shadow = (x, z, a, hl, hw) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, yD + 0.002, z + s * u + c * v];
      const In = [P(-hl, -hw), P(-hl, hw), P(hl, hw), P(hl, -hw)], Out = [P(-hl - 0.45, -hw - 0.4), P(-hl - 0.45, hw + 0.4), P(hl + 0.45, hw + 0.4), P(hl + 0.45, -hw - 0.4)];
      quad(Dk, In[0], In[1], In[2], In[3], dk(0.5));
      for (let j = 0; j < 4; j++) { const j1 = (j + 1) % 4; quad(Dk, In[j], Out[j], Out[j1], In[j1], [dk(0.5), dk(1), dk(1)]); tri(Dk, In[j], Out[j1], In[j1], [dk(0.5), dk(1), dk(0.5)]); } };
    for (const c of L.cars) shadow(c.x, c.z, c.a, c.L / 2 - 0.1, c.W / 2 - 0.12);
    for (const t of L.trucks) shadow(t.x, t.z, t.a, t.len / 2, t.w / 2 - 0.1);
    if (Dk.tris) { const mat = off(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.MultiplyBlending }), -4);
      mat.premultipliedAlpha = false; const m = mesh(Dk, mat, 'sola-park-marks', root); if (m) m.renderOrder = 0.3; }

    // 4. static scenery: islands, kerbs, lamps, the fence's posts and gate, the building, the planters (one solid mesh), the chain link
    const St = Buf(), SOIL = col3(0x5d8f3c), POLE = col3(0xa9afb6);
    for (const s of L.islands) {
      const r = (s.x1 - s.x0) / 2, cx = (s.x0 + s.x1) / 2, n = 6, ring = [];
      for (let k = 0; k <= n; k++) { const a = Math.PI + k / n * Math.PI; ring.push([cx + Math.cos(a) * r, s.z0 + r + Math.sin(a) * r]); }
      for (let k = 0; k <= n; k++) { const a = k / n * Math.PI; ring.push([cx + Math.cos(a) * r, s.z1 - r + Math.sin(a) * r]); }
      const m = ring.length;
      for (let k = 0; k < m; k++) { const p0 = ring[k], p1 = ring[(k + 1) % m];
        quad(St, [p0[0], 0.0, p0[1]], [p0[0], 0.16, p0[1]], [p1[0], 0.16, p1[1]], [p1[0], 0.0, p1[1]], KERB); }
      const inner = ring.map(([x, z]) => [cx + (x - cx) * 0.82, z + (z < (s.z0 + s.z1) / 2 ? 0.18 : -0.18)]);
      for (let k = 0; k < m; k++) { const p0 = ring[k], p1 = ring[(k + 1) % m], q0 = inner[k], q1 = inner[(k + 1) % m];
        quad(St, [p0[0], 0.16, p0[1]], [q0[0], 0.16, q0[1]], [q1[0], 0.16, q1[1]], [p1[0], 0.16, p1[1]], KERB);
        tri(St, [cx, 0.19, (s.z0 + s.z1) / 2], [q1[0], 0.17, q1[1]], [q0[0], 0.17, q0[1]], SOIL); }
    }
    for (const o of L.rounds) { const n = 20;
      for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, r = o.r, ri = o.r - 0.25;
        quad(St, [o.x + Math.cos(a0) * r, 0, o.z + Math.sin(a0) * r], [o.x + Math.cos(a0) * r, 0.16, o.z + Math.sin(a0) * r], [o.x + Math.cos(a1) * r, 0.16, o.z + Math.sin(a1) * r], [o.x + Math.cos(a1) * r, 0, o.z + Math.sin(a1) * r], KERB);
        quad(St, [o.x + Math.cos(a0) * r, 0.16, o.z + Math.sin(a0) * r], [o.x + Math.cos(a0) * ri, 0.16, o.z + Math.sin(a0) * ri], [o.x + Math.cos(a1) * ri, 0.16, o.z + Math.sin(a1) * ri], [o.x + Math.cos(a1) * r, 0.16, o.z + Math.sin(a1) * r], KERB);
        tri(St, [o.x, 0.21, o.z], [o.x + Math.cos(a1) * ri, 0.17, o.z + Math.sin(a1) * ri], [o.x + Math.cos(a0) * ri, 0.17, o.z + Math.sin(a0) * ri], SOIL); } }
    // kerbs round the lot (north, east, west) and along the approach road
    box(St, (LOT.x0 + LOT.x1) / 2, LOT.z0 - 0.1, 0, 0.12, (LOT.x1 - LOT.x0) / 2, 0.1, 0, KERB);
    box(St, LOT.x0 - 0.1, 0, 0, 0.12, 0.1, (LOT.z1 - LOT.z0) / 2, 0, KERB); box(St, LOT.x1 + 0.1, 0, 0, 0.12, 0.1, (LOT.z1 - LOT.z0) / 2, 0, KERB);
    box(St, (PAVE.x0 + PAVE.x1) / 2, PAVE.z0 + 0.1, 0, 0.12, (PAVE.x1 - PAVE.x0) / 2, 0.1, 0, KERB);
    for (let j = 0; j + 1 < road.length; j++) { const i0 = road[j], i1 = road[j + 1]; if (i1 !== i0 + 1 || T.pz[i0] > LOT.z0 - 0.3) continue;
      for (const sd of [-1, 1]) { const h0 = roadHw(T.pz[i0]) + 0.15, h1 = roadHw(T.pz[i1]) + 0.15;
        const ax = T.px[i0] + T.nx[i0] * sd * h0, az = T.pz[i0] + T.nz[i0] * sd * h0, bx = T.px[i1] + T.nx[i1] * sd * h1, bz = T.pz[i1] + T.nz[i1] * sd * h1;
        box(St, (ax + bx) / 2, (az + bz) / 2, 0, 0.12, Math.hypot(bx - ax, bz - az) / 2 + 0.02, 0.15, Math.atan2(bz - az, bx - ax), KERB); } }
    // lamps: concrete base, a tapered pole, one or two arms, luminaires
    for (const l of L.lamps) {
      prism(St, l.x, l.z, 0, 0.6, 0.26, 0.22, 6, CONC, true); prism(St, l.x, l.z, 0.6, 8.6, 0.1, 0.07, 6, POLE, true);
      for (const sd of (l.two ? [-1, 1] : [1])) { box(St, l.x + sd * 0.7, l.z, 8.55, 8.65, 0.7, 0.04, 0, POLE);
        box(St, l.x + sd * 1.45, l.z, 8.45, 8.72, 0.38, 0.2, 0, col3(0xeef2f4), col3(0xdfe4e7)); flat(St, l.x + sd * 1.45, l.z, 0.33, 0.16, 0, 8.44, col3(0xfff3b8)); }
    }
    // fence posts every 3 m, a top rail; gate pillars
    for (const [ax, az, bx, bz] of L.fence) {
      const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 3)), a = Math.atan2(bz - az, bx - ax);
      for (let k = 0; k <= n; k++) { const t = k / n; prism(St, ax + (bx - ax) * t, az + (bz - az) * t, 0, FENCE_H + 0.05, 0.045, 0.045, 4, POLE, true); }
      box(St, (ax + bx) / 2, (az + bz) / 2, FENCE_H - 0.04, FENCE_H + 0.02, len / 2, 0.03, a, POLE);
    }
    for (const p of L.pillars) box(St, p.x, p.z, 0, 2.3, 0.3, 0.3, 0, CONC, col3(0xc2bfb6));
    // planters before the building
    for (const p of L.planters) { box(St, p.x, p.z, 0.03, 0.55, 0.85, 0.45, 0, CONC); flat(St, p.x, p.z, 0.75, 0.35, 0, 0.56, SOIL); }
    // the building: walls, plinth, glass bands, panel joints, colour panels (no text), entrances, canopy, delivery door, roof slab, roof units
    { const { x0, x1, z0, z1, h } = BLD, wall = col3(0xe9e6de), xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, glass = col3(0x7fb4d6), frame = col3(0x9aa1a8);
      box(St, xc, zc, 0, h, (x1 - x0) / 2, (z1 - z0) / 2, 0, col3(0xd6d2c8), wall);
      const fz = z0 - 0.02, front = (xa, xb, ya, yb, c, dz) => quad(St, [xa, ya, fz - (dz || 0)], [xa, yb, fz - (dz || 0)], [xb, yb, fz - (dz || 0)], [xb, ya, fz - (dz || 0)], c);
      front(x0, x1, 0, 0.45, col3(0xb9b5ab));
      front(x0 + 8, x1 - 16, 0.6, 3.0, glass); front(x0 + 4, x1 - 4, 4.6, 6.6, glass, 0.005);
      for (let x = x0 + 8; x <= x1 - 16; x += 3) front(x - 0.05, x + 0.05, 0.6, 3.0, frame, 0.01);
      for (let x = x0 + 4; x <= x1 - 4; x += 2.4) front(x - 0.04, x + 0.04, 4.6, 6.6, frame, 0.012);
      for (let x = x0 + 6; x < x1; x += 6) front(x - 0.03, x + 0.03, 0.45, h, col3(0xcfcbc1), 0.015);
      front(x0 + 1.5, x0 + 7, 3.4, 8.0, col3(0x5aa0d8), 0.02); front(x1 - 14, x1 - 9, 3.4, 8.0, col3(0xe8a33a), 0.02); front(60, 72, 7.0, 8.2, col3(0x7fc46a), 0.02);
      for (const ex of [40, 52]) front(ex - 1.3, ex + 1.3, 0.45, 2.7, col3(0x4d6577), 0.03);
      front(112, 116, 0.0, 4.0, col3(0xaeb3b8), 0.03); for (let y = 0.4; y < 4; y += 0.4) front(112, 116, y - 0.02, y + 0.02, col3(0x9599a0), 0.035);
      box(St, 46, z0 - 3, 3.4, 3.75, 8, 3, 0, col3(0xff8a2a), col3(0xe8761c));
      for (const px of [38.6, 53.4]) prism(St, px, z0 - 5.6, 0, 3.4, 0.09, 0.09, 6, POLE, false);
      box(St, xc, zc, h, h + 0.4, (x1 - x0) / 2 + 0.8, (z1 - z0) / 2 + 0.8, 0, col3(0xcfd3d6), col3(0xc2c6c9));
      for (const [ux, uz, sx, sz] of [[10, 66, 3, 2], [58, 72, 4, 2.5], [96, 64, 2.5, 2.5]]) box(St, ux, uz, h + 0.4, h + 1.8, sx, sz, 0, col3(0xb7bcc1), col3(0xaab0b5));
      for (const gx of [x0 + 0.3, x1 - 0.3]) prism(St, gx, z0 - 0.15, 0, h, 0.07, 0.07, 6, col3(0xa7acb1), false);
    }
    const stat = mesh(St, lam(), 'sola-park-static', root); if (stat) { stat.castShadow = true; stat.receiveShadow = true; }
    { // the chain link: one strip of quads, double-sided, alpha-tested
      const F = Buf(), wc = col3(0xffffff);
      for (const [ax, az, bx, bz] of L.fence) { const len = Math.hypot(bx - ax, bz - az);
        quad(F, [ax, 0.05, az], [ax, FENCE_H, az], [bx, FENCE_H, bz], [bx, 0.05, bz], wc, [[0, 0], [0, FENCE_H * 3], [len * 3, FENCE_H * 3], [len * 3, 0]]); }
      const t = linkTex(), mat = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, vertexColors: true });
      mesh(F, mat, 'sola-park-fence', root);
    }

    // 5. parked cars and trucks, merged by 32 m cells (the frustum culls them; frame() hides the far cells)
    const cells = new Map(), carMat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: 0x333333 });
    const cellOf = (x, z) => { const k = Math.floor((x - LOT.x0) / CELL) + ':' + Math.floor((z - LOT.z0) / CELL); if (!cells.has(k)) cells.set(k, Buf()); return cells.get(k); };
    for (const c of L.cars) carMesh(cellOf(c.x, c.z), c);
    for (const t of L.trucks) truckMesh(cellOf(t.x, t.z), t);
    const carMeshes = [];
    for (const [k, B] of cells) { const m = mesh(B, carMat, 'sola-park-cars-' + k, root); if (m) carMeshes.push(m); }

    return {
      frame(cam) {
        if (!cam) return; const p = cam.position;
        for (const m of carMeshes) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(s.center.x - p.x, s.center.z - p.z) - s.radius < FAR; }
      }
    };
  }

  const del = {
    id: 'svet-parkirisce',
    replaces: ['parkirisce'],
    bodies: [],
    layout,
    world,
    made(race) { const T = race && race.track; if (!T || !T.px) return; const B = bodiesOf(layout(T)); del.bodies.length = 0; for (const b of B) del.bodies.push(b); },
    surf(x, z) {
      const T = (cache && cache.T) || (g.Sola.ctx && g.Sola.ctx.track); if (!T || !T.px) return -1;
      return surfAt(layout(T), x, z);
    },
    bodiesOf, roadHw, LOT, GATE, CLR, COLS
  };
  g.Sola.add(del);
})();
