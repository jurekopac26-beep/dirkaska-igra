/* Šola vožnje · svet-steza: the circuit's world (zone »steza«, one short flat stretch of 383 m on s 244–628, about 15 s in an
   ordinary drive): asphalt 20 m wide with rubber on the racing line, red-white kerbs, run-off (paint, grass, gravel), armco, tyre
   walls, catch fences, marshal huts, the start line and grid boxes, gantries with lights (no text), a small grandstand with very few
   spectators and nameless pits. Everything lies at height 0, no banking; the road opens from the gate's width and narrows to the town's.
   Height and surfaces through Sola.add (ground, surf); solid bodies are only listed (bodies, T7 uses them). */
(function (g) {
  'use strict';
  const PI = Math.PI, HW = 10, LEAD = 22, EXTRA = 26;
  const S0 = 244.49;                                    // u = s - S0 (u = 0: the gate of the parking lot)
  // the corners of js/tracks/sola.js on u: [u0, u1, out (the side of the outside: -1 left, 1 right), R]
  const CN = [[46, 102.5, -1, 36], [112.5, 146.5, 1, 75], [146.5, 207, -1, 62], [207, 259.5, -1, 50], [269.5, 311, 1, 85], [311, 352.5, -1, 85]];
  const L2 = 383.5, LINE = 30, MID = 107.5, FIN = 356;  // end (the town line), start line, the lights half-way, finish line
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, k) => a + (b - a) * k;

  const K = [];   // curvature K on u (1 m steps)
  for (let i = 0; i <= LEAD + L2 + EXTRA; i++) { const u = i - LEAD, c = CN.find(q => u >= q[0] && u < q[1]); K.push(c ? -c[2] / c[3] : 0); }
  const TIGHT = CN.filter(c => c[3] <= 50);
  const prof = (A, u) => { const t = cl(u + LEAD, 0, A.length - 1.001), i = Math.floor(t); return lerp(A[i], A[i + 1], t - i); };
  const kvAt = u => prof(K, u);
  // half width of the asphalt: from the gate (6.5 m) to 10 m on the first 24 m, to the town's 8.8 m on the last 20 m
  const wAt = u => u < 24 ? 6.5 + (HW - 6.5) * sstep(1, 24, u) : HW - 1.2 * sstep(L2 - 20, L2 - 1, u);

  // racing line: lateral offset toward the inside of the corners, smoothed
  const RL = (function () { const o = K.map(k => 4.6 * Math.tanh(k * 45)); let r = o; for (let p = 0; p < 2; p++) { const q = r.slice(); for (let i = 0; i < q.length; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - 11); j <= Math.min(q.length - 1, i + 11); j++) { s += r[j]; n++; } q[i] = s / n; } r = q; } return r; })();
  const lineAt = u => prof(RL, u);

  const TOE = HW + 3.3;                                 // the verge ends here, then the field

  /* ---- the chain on the game path: track samples from 24 m before the zone to 30 m after it, halved (~1 m) ---- */
  const CELL = 8, REACH = 30;
  let C = null;
  function chain(T) {
    if (C && C.T === T) return C;
    const zs = SOLA_DEF_ZONES(T), za = zs.a, zb = zs.b, I0 = Math.max(0, Math.floor(za * (T.N - 1)) - 12);
    const i1 = Math.min(Math.ceil(zb * (T.N - 1)) + 15, T.N - 1), n = (i1 - I0) * 2 + 1;
    const X = new Float64Array(n), Z = new Float64Array(n), CS = new Float64Array(n), SN = new Float64Array(n), U = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      const i = I0 + (k >> 1), f = (k & 1) ? 0.5 : 0, j = Math.min(i + 1, T.N - 1);
      X[k] = lerp(T.px[i], T.px[j], f); Z[k] = lerp(T.pz[i], T.pz[j], f);
      let tx = lerp(T.tx[i], T.tx[j], f), tz = lerp(T.tz[i], T.tz[j], f); const m = Math.hypot(tx, tz) || 1; CS[k] = tx / m; SN[k] = tz / m;
      U[k] = (I0 + k / 2) * T.ds - S0;
    }
    // zone ends (world-sola: zoneOf(i) = the first zone with i / (N - 1) < to)
    const grid = new Map();
    for (let k = 0; k < n; k++) {
      const cx0 = Math.floor((X[k] - REACH) / CELL), cx1 = Math.floor((X[k] + REACH) / CELL), cz0 = Math.floor((Z[k] - REACH) / CELL), cz1 = Math.floor((Z[k] + REACH) / CELL);
      for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) { const key = cx * 100003 + cz; let a = grid.get(key); if (!a) grid.set(key, a = []); a.push(k); }
    }
    // the parking plate (Sola.geom: the box around the parking path plus 6 m) belongs to the parking lot
    const ip = Math.round(T.N * za); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < Math.max(2, ip) && i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const plate = { x0: x0 - 6, x1: x1 + 6, z0: z0 - 6, z1: z1 + 6 };
    const ia = Math.ceil(za * (T.N - 1) - 1e-9), ib = Math.ceil(zb * (T.N - 1) - 1e-9);   // first steza sample, first town sample
    C = { T, n, X, Z, CS, SN, U, grid, plate, ia, ib, uA: ia * T.ds - S0, uB: ib * T.ds - S0, h: T.ds / 2 };
    return C;
  }
  function SOLA_DEF_ZONES(T) {
    const zs = (T.def && T.def.zones) || (g.SOLA_DEF && g.SOLA_DEF.zones) || [];
    const st = zs.find(z => z.id === 'steza');
    return st ? { a: st.from != null ? st.from : 0.2478, b: st.to } : { a: 0.2478, b: 0.6365 };
  }
  // u, s of every branch of the lap near (x, z): [{u, s, a: heading cos/sin}]
  const _br = [];
  function near(c, x, z) {
    _br.length = 0;
    const list = c.grid.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)); if (!list) return _br;
    let best = -1, bd = 1e18, prev = -9;
    const flush = () => {
      if (best < 0) return;
      const k = best, dx = x - c.X[k], dz = z - c.Z[k], al = dx * c.CS[k] + dz * c.SN[k];
      const j = al >= 0 ? Math.min(k + 1, c.n - 1) : Math.max(k - 1, 0);
      const ex = c.X[j] - c.X[k], ez = c.Z[j] - c.Z[k], ee = ex * ex + ez * ez || 1;
      // the foot along the interpolated tangent ((P - p(f)) . t(f) = 0): continuous across the vertices, also inside tight bends
      const dcx = c.CS[j] - c.CS[k], dsn = c.SN[j] - c.SN[k];
      let f = cl((dx * ex + dz * ez) / ee, 0, 1);
      for (let it = 0; it < 4; it++) {
        const rx = dx - f * ex, rz = dz - f * ez, tx = c.CS[k] + f * dcx, tz = c.SN[k] + f * dsn;
        const gv = rx * tx + rz * tz, gd = -(ex * tx + ez * tz) + rx * dcx + rz * dsn;
        if (Math.abs(gd) < 1e-9) break; f = cl(f - gv / gd, 0, 1);
      }
      const px = c.X[k] + ex * f, pz = c.Z[k] + ez * f;
      let cs = lerp(c.CS[k], c.CS[j], f), sn = lerp(c.SN[k], c.SN[j], f); const m = Math.hypot(cs, sn) || 1; cs /= m; sn /= m;
      const u = lerp(c.U[k], c.U[j], f), s = -(x - px) * sn + (z - pz) * cs;
      _br.push({ u, s, cs, sn, d: bd });
      best = -1; bd = 1e18;
    };
    for (const k of list) {
      if (k - prev > 3) flush();
      const dx = x - c.X[k], dz = z - c.Z[k], d = dx * dx + dz * dz; if (d < bd) { bd = d; best = k; } prev = k;
    }
    flush();
    return _br;
  }
  const inPlate = (c, x, z) => x > c.plate.x0 && x < c.plate.x1 && z > c.plate.z0 && z < c.plate.z1;
  const valid = (c, b) => b.u >= c.uA && b.u <= c.uB;

  /* ---- the areas beside the lap (shared by surf and the drawing) ---- */
  const BLUE = [[46, 102, -1], [112, 146, 1]];
  const GREEN = [[270, 311, 1], [311, 352, -1]];
  const GRAV = [[150, 206, -1, 6.5], [210, 257, -1, 6]];
  const gravW = (gv, k) => 0.9 + gv[3] * cl(Math.min((k - gv[0]) / 7, (gv[1] - k) / 7), 0.12, 1);
  const gravS = gv => k => gv[2] * (HW + gravW(gv, k) + 0.65);
  const PITS = { u0: 10, u1: 32, s0: HW + 2.4, s1: HW + 8, s2: HW + 14, bays: 5 };
  function surfAt(u, s) {
    const a = Math.abs(s), sg = s < 0 ? -1 : 1;
    if (a <= HW + 0.05 && a >= HW - 0.8 && u > 24 && u < L2 - 20) return 1;
    if (a <= wAt(u)) return 0;
    for (const gv of GRAV) if (sg === gv[2] && u >= gv[0] && u <= gv[1]) { if (a <= HW + 0.9) return 0; if (a <= HW + gravW(gv, u)) return 3; }
    if (a <= HW + 0.9) { for (const r of BLUE) if (sg === r[2] && u >= r[0] && u <= r[1]) return 0; for (const r of GREEN) if (sg === r[2] && u >= r[0] && u <= r[1]) return 0; }
    if (sg < 0 && u >= PITS.u0 - 6 && u <= PITS.u1 + 2 && a <= PITS.s1) return 0;                       // pit apron
    return 2;
  }

  /* ---- solid bodies (T7): {x,z,r} or {x,z,hx,hz,a}, a from +x toward +z ---- */
  function posAt(c, u, s) {
    const t = cl((u - c.U[0]) / c.h, 0, c.n - 1.0001), k = Math.floor(t), f = t - k;
    let cs = lerp(c.CS[k], c.CS[k + 1], f), sn = lerp(c.SN[k], c.SN[k + 1], f); const m = Math.hypot(cs, sn) || 1; cs /= m; sn /= m;
    const x = lerp(c.X[k], c.X[k + 1], f), z = lerp(c.Z[k], c.Z[k + 1], f);
    return { x: x - sn * s, z: z + cs * s, y: 0, cs, sn, a: Math.atan2(sn, cs) };
  }
  const stepAt = (u, s, st) => st / Math.max(0.3, 1 - s * kvAt(u));
  const ARMCO = [[104, 150, () => HW + 1.15], [150, 178, gravS(GRAV[0])], [210, 230, gravS(GRAV[1])], [262, 312, () => HW + 1.15]];
  const CFENCE = [[112, 145, 1], [46, 104, -1], [318, 352, -1]];
  const PANELS = [[268, 306, -(HW + 1.95)], [66, 86, HW + 1.95]];
  const TECPRO = [[314, 350, -(HW + 1.35)]];
  const TWALL = [[179, 205, gravS(GRAV[0]), 0], [231, 256, gravS(GRAV[1]), 2]];
  const TYRES = [[48, 104, -1, 0], [226, 242, 1, 2], [34, 44, 1, 2]];
  const HUTS = [[109, -(HW + 6.2)], [208, HW + 6.2], [308, HW + 6.2], [360, -(HW + 9.5)]];
  const MASTS = [[40, -(HW + 10)], [96, HW + 9], [160, HW + 10], [262, -(HW + 10)], [350, HW + 9]];
  const TOWERS = [[144, -(HW + 7)], [264, HW + 7]];
  const FLAGS = [[LINE + 3, HW + 2.9, 0x35c8ff], [FIN + 3, HW + 2.9, 0xf5f5f0], [36, -(HW + 3.6), 0x3ecf6a]];
  const GANTRY = [[LINE, 1, -1], [MID, 1, -1], [FIN, 0, 1]];   // [u, lights, face]
  const LOOPS = [LINE + 1.6, MID + 1.6, FIN + 1.6];             // timing loops
  const STAND = { u: 128, s: HW + 9.4, len: 16, z0: -2.4, rows: 6 };

  function bodiesFor(c) {
    const out = [];
    const boxLine = (u0, u1, sf, hz, piece) => {   // a long barrier as a chain of boxes
      for (let u = u0; u < u1 - 0.01; u += piece) {
        const ue = Math.min(u1, u + piece), a = posAt(c, u, sf(u)), b = posAt(c, ue, sf(ue));
        out.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hx: Math.hypot(b.x - a.x, b.z - a.z) / 2 + 0.05, hz, a: Math.atan2(b.z - a.z, b.x - a.x) });
      }
    };
    for (const [u0, u1, sf] of ARMCO) boxLine(u0, u1, sf, 0.08, 4);
    for (const [u0, u1, sf] of TWALL) boxLine(u0, u1, sf, 0.45, 4);
    for (const [u0, u1, sg] of TYRES) boxLine(u0, u1, () => sg * (HW + 1.1), 0.45, 4);
    for (const [u0, u1, s] of TECPRO) boxLine(u0, u1, () => s, 0.5, 4);
    for (const [u0, u1, sg] of CFENCE) boxLine(u0, u1, () => sg * (HW + 1.95), 0.05, 4);
    for (const [u0, u1, s] of PANELS) boxLine(u0, u1, () => s, 0.05, 4);
    const box = (u, s, hx, hz) => { const p = posAt(c, u, s); out.push({ x: p.x, z: p.z, hx, hz, a: p.a }); };
    for (const [u, s] of HUTS) box(u, s, 1.55, 1.25);
    for (const [u, s] of MASTS) out.push(Object.assign(pick(posAt(c, u, s)), { r: 0.45 }));
    for (const [u, s] of TOWERS) out.push(Object.assign(pick(posAt(c, u, s)), { r: 1.0 }));
    for (const [u, s] of FLAGS) out.push(Object.assign(pick(posAt(c, u, s)), { r: 0.1 }));
    for (const [u] of GANTRY) for (const sg of [-1, 1]) out.push(Object.assign(pick(posAt(c, u, sg * (HW + 1.3))), { r: 0.35 }));
    box(STAND.u, STAND.s + STAND.z0 + STAND.rows * 0.4, STAND.len / 2 + 0.1, STAND.rows * 0.4 + 0.1);
    for (let i = 0; i < PITS.bays; i++) { const bw = (PITS.u1 - PITS.u0) / PITS.bays, u = PITS.u0 + (i + 0.5) * bw; box(u, -(PITS.s1 + PITS.s2) / 2, bw / 2, (PITS.s2 - PITS.s1) / 2); }
    for (const u of LOOPS) box(u, HW + 2.5, 0.3, 0.25);   // timing cabinets
    return out;
  }
  const pick = p => ({ x: p.x, z: p.z });

  /* ---- drawing (three.js; only in the browser) ---- */
  function Geo() { this.p = []; this.c = []; this.uv = []; this.i = []; }
  Geo.prototype.v = function (x, y, z, col, uu, vv) {
    this.p.push(x, y, z); this.c.push(((col >> 16) & 255) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255); this.uv.push(uu || 0, vv || 0); return this.p.length / 3 - 1;
  };
  Geo.prototype.quad = function (a, b, c, d, col, uvs) {   // a..d: [x, y, z]
    const q = [a, b, c, d], o = this.p.length / 3, cs = Array.isArray(col) ? col : [col, col, col, col];
    for (let k = 0; k < 4; k++) this.v(q[k][0], q[k][1], q[k][2], cs[k], uvs ? uvs[k][0] : 0, uvs ? uvs[k][1] : 0);
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  Geo.prototype.empty = function () { return !this.i.length; };
  Geo.prototype.mesh = function (mat, shadow) {
    const THREE = g.THREE, G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    G.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    G.setIndex(this.i); G.computeVertexNormals(); G.computeBoundingSphere();
    const m = new THREE.Mesh(G, mat); m.matrixAutoUpdate = false; m.updateMatrix();
    if (shadow) { m.castShadow = true; m.receiveShadow = true; } else m.receiveShadow = true;
    return m;
  };
  // unit templates: a box (per face) and a cylinder (smooth sides, flat top), transformed by a matrix
  const BOXF = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]];
  function xf(m, x, y, z) { const e = m.elements; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }
  function boxM(G, m, col, noBottom) { for (let f = 0; f < 6; f++) { if (noBottom && f === 3) continue; const q = BOXF[f].map(v => xf(m, v[0] * 0.5, v[1] * 0.5, v[2] * 0.5)); G.quad(q[0], q[1], q[2], q[3], col); } }
  function cylM(G, m, col, seg, top) {
    const o = G.p.length / 3;
    for (let k = 0; k <= seg; k++) { const t = k / seg * 2 * PI, x = Math.cos(t), z = Math.sin(t); const a = xf(m, x, 0, z), b = xf(m, x, 1, z); G.v(a[0], a[1], a[2], col); G.v(b[0], b[1], b[2], col); }
    for (let k = 0; k < seg; k++) { const a = o + 2 * k; G.i.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    if (top !== false) { const c0 = G.p.length / 3, cc = xf(m, 0, 1, 0); G.v(cc[0], cc[1], cc[2], top || col); for (let k = 0; k <= seg; k++) { const t = k / seg * 2 * PI, p = xf(m, Math.cos(t), 1, Math.sin(t)); G.v(p[0], p[1], p[2], top || col); } for (let k = 0; k < seg; k++) G.i.push(c0, c0 + 2 + k, c0 + 1 + k); }
  }

  function build(root, tex, T) {
    const THREE = g.THREE, c = chain(T), rnd = mulberry(7349);
    const CH = 100, NCH = Math.ceil((L2 + 30) / CH) + 1, chunks = [];
    const kinds = ['road', 'grass', 'gravel', 'paint', 'dark', 'solid', 'lamp'];
    const geo = (kind, u) => { const ci = cl(Math.floor((u + 30) / CH), 0, NCH - 1); const ch = chunks[ci] || (chunks[ci] = {}); return ch[kind] || (ch[kind] = new Geo()); };
    const P = (u, s, dy) => { const p = posAt(c, u, s); return [p.x, p.y + (dy || 0), p.z]; };
    const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3();
    // frame at (u, s): local x along the lap, local z toward +s, y up (the mock-up's F())
    const F = (u, s, dy) => { const p = posAt(c, u, s); return new THREE.Matrix4().makeRotationY(-p.a).setPosition(p.x, p.y + (dy || 0), p.z); };
    const pb = (kind, u, M, x, y, z, sx, sy, sz, col, ry, rx, rz) => { E.set(rx || 0, ry || 0, rz || 0); Q.setFromEuler(E); M5.compose(V.set(x, y, z), Q, SC.set(sx, sy, sz)); M4.multiplyMatrices(M, M5); boxM(geo(kind, u), M4, col); };
    const pc = (kind, u, M, x, y, z, r, h, col, seg, top) => { M5.compose(V.set(x, y, z), Q.identity(), SC.set(r, h, r)); M4.multiplyMatrices(M, M5); cylM(geo(kind, u), M4, col, seg || 8, top); };
    // a strip lying on the ground between s0 and s1, split at the kinks of the cross-section so it follows the surface
    const strip = (kind, u0, u1, s0, s1, col, dy, uvw) => {
      const steps = Math.max(1, Math.ceil((u1 - u0) / 1.0));
      for (let k = 0; k < steps; k++) {
        const ua = u0 + (u1 - u0) * k / steps, ub = u0 + (u1 - u0) * (k + 1) / steps;
        const cut = [s0, s1]; for (const sg of [-1, 1]) for (const v of [HW, HW + 1.8, TOE]) { const sv = sg * v; if ((sv - s0) * (sv - s1) < 0) cut.push(sv); }
        cut.sort((a, b) => (a - b) * (s1 >= s0 ? 1 : -1));
        for (let j = 0; j + 1 < cut.length; j++) {
          const a = P(ua, cut[j], dy), b = P(ua, cut[j + 1], dy), cc = P(ub, cut[j + 1], dy), d = P(ub, cut[j], dy);
          geo(kind, ua).quad(a, b, cc, d, typeof col === 'function' ? col(ua) : col, uvw ? [a, b, cc, d].map(q => [q[0] / uvw, q[2] / uvw]) : null);
        }
      }
    };
    const paint = (u0, u1, s0, s1, col, dy) => strip('paint', u0, u1, s0, s1, col, dy == null ? 0.03 : dy);

    /* road: the exact ribbon of world-sola (samples ia..ib, ending in its flare to the town's width) on the ground, drawn at wAt */
    for (let i = c.ia; i < c.ib; i++) {
      const sub = 2;
      for (let h = 0; h < sub; h++) {
        const ends = [h / sub, (h + 1) / sub].map(f => {
          const j = i + 1, x = lerp(T.px[i], T.px[j], f), z = lerp(T.pz[i], T.pz[j], f), nx = lerp(T.nx[i], T.nx[j], f), nz = lerp(T.nz[i], T.nz[j], f), u = (i + f) * T.ds - S0, w = wAt(u);
          return [[x - nx * w, 0.02, z - nz * w], [x + nx * w, 0.02, z + nz * w], u];
        });
        const [a, b, ua] = ends[0], [d, cc] = ends[1], q = [a, b, cc, d];
        geo('road', ua).quad(a, b, cc, d, 0xe6e6e6, q.map(p => [p[0] / 8, p[2] / 8]));
      }
    }
    /* verge (grass, mowing stripes every 5 m) and a short flat apron to the field */
    const U0 = c.uA, U1 = c.uB;
    for (let u = Math.ceil(U0); u < U1; u++) for (const sg of [-1, 1]) {
      const mow = u2 => Math.floor((u2 + 400) / 5) % 2 ? 0xffffff : 0xdfe9dc;
      strip('grass', u, Math.min(u + 1, U1), sg * (wAt(u + 0.5) - 0.15), sg * (TOE + 4), mow, -0.012, 12);
    }
    /* rubber on the racing line, skid marks, joints and patches (dark overlay) */
    for (const [w, end] of [[2.6, L2 - 2], [1.7, L2 - 12], [0.9, L2 - 22]]) {
      for (let u = Math.max(4, Math.ceil(U0)); u < Math.min(end, U1); u++) { const t = Math.min(1, (u - 4) / 20, (end - u) / 20), s = lineAt(u), ww = w * t; strip('dark', u, u + 1, s - ww, s + ww, 0, 0.026); }
    }
    for (const [u0, , out] of TIGHT) { const n = 2 + Math.floor(rnd() * 2); for (let k = 0; k < n; k++) { const a = u0 - 12 + (rnd() - 0.5) * 12, len = 8 + rnd() * 9, s = lineAt(a) + (rnd() - 0.5) * 2; for (const o of [-0.8, 0.8]) strip('dark', a, a + len, s + o - 0.12, s + o + 0.12, 0, 0.028); } }
    for (let u = 20; u < L2 - 10; u += 34 + rnd() * 24) strip('dark', u, u + 0.12, 0.2 - wAt(u), wAt(u) - 0.2, 0, 0.027);   // transverse joints
    for (let u = 6; u < L2 - 10; u++) if ((u >> 3) % 3 !== 2) strip('dark', u, u + 1, -0.05, 0.05, 0, 0.027);    // longitudinal joint
    for (let k = 0; k < 12; k++) { const u = 30 + rnd() * (L2 - 80), s = (rnd() - 0.5) * 13, len = 2.5 + rnd() * 6, w = 0.8 + rnd() * 1.5; strip('dark', u, u + len, s - w, s + w, 0, 0.027); }
    /* kerbs, edge lines, checkers, grid boxes and numbers, markings */
    for (let u = 24; u < L2 - 20.5; u++) for (const sg of [-1, 1]) {
      paint(u, u + 1, sg * (HW - 0.8), sg * HW, Math.floor((u + 400) / 2) % 2 ? 0xd9342b : 0xf5f5f0, 0.035);
      paint(u, u + 1, sg * (HW - 1.1), sg * (HW - 0.95), 0xf2f2ec);
    }
    const checker = u => { for (let j = 0; j < 2; j++) for (let i = 0; i < 36; i++) paint(u + j * 0.5, u + j * 0.5 + 0.5, -9 + i * 0.5, -8.5 + i * 0.5, (i + j) % 2 ? 0xf5f5f0 : 0x24262a, 0.04); };
    checker(LINE - 0.5); checker(FIN - 0.5);
    paint(MID - 0.15, MID + 0.15, -9, 9, 0xf5f5f0);
    const SLOTS = [[25, -3.2], [25, 3.2], [17, -3.2], [17, 3.2], [9, -3.2], [9, 3.2]];
    SLOTS.forEach(([u, s], i) => {
      paint(u + 2.6, u + 2.75, s - 1.25, s + 1.25, 0xf5f5f0); paint(u - 0.2, u + 2.6, s - 1.25, s - 1.1, 0xf5f5f0); paint(u - 0.2, u + 2.6, s + 1.1, s + 1.25, 0xf5f5f0);
      digit(u + 1.2, s + Math.sign(s) * 1.78, 1.15, i + 1);
    });
    for (const d of [100, 200, 300]) { const u = LINE + d; for (let k = 0; k < d / 100; k++) paint(u + k * 0.7, u + k * 0.7 + 0.35, -HW + 1.3, -HW + 2.5, 0xf2f2ec); }
    paint(L2 - 3.4, L2 - 2.8, -8.2, 8.2, 0xf5f5f0);
    for (const [e0, e1] of [[Math.max(U0, 0), 24], [L2 - 20.5, Math.min(L2, U1)]]) for (let u = e0; u < e1; u++) for (const sg of [-1, 1]) paint(u, Math.min(u + 1, e1), sg * (wAt(u) - 0.55), sg * (wAt(u) - 0.4), 0xf2f2ec);
    for (let u = FIN + 6; u < L2 - 6; u += 6) paint(u, u + 3, -0.08, 0.08, 0xf2f2ec);
    for (const u of LOOPS) { paint(u - 0.3, u + 0.3, -HW + 0.3, HW - 0.3, 0x3a3d42, 0.03); pb('solid', u, F(u, HW + 2.5), 0, 0.45, 0, 0.5, 0.9, 0.45, 0x9aa0a6); }   // timing loops and cabinets
    // 7-segment numbers painted on the asphalt (grid slots), length along the lap
    function digit(u, s, len, n) {
      const SEGS = { 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc' }, w = len * 0.55, t = len * 0.12, on = SEGS[n] || '';
      // u grows toward the driver's front: top of the number is at u + len/2; s across (reads from the grid slot behind)
      const seg = { a: [len / 2 - t, len / 2, -w / 2, w / 2], g: [-t / 2, t / 2, -w / 2, w / 2], d: [-len / 2, -len / 2 + t, -w / 2, w / 2], f: [0, len / 2, -w / 2, -w / 2 + t], b: [0, len / 2, w / 2 - t, w / 2], e: [-len / 2, 0, -w / 2, -w / 2 + t], c: [-len / 2, 0, w / 2 - t, w / 2] };
      for (const ch of on) { const q = seg[ch]; paint(u + q[0], u + q[1], s + q[2], s + q[3], 0xf2f2ec, 0.04); }
    }
    /* run-off: blue paint with white stripes, green paint, grates, gravel traps */
    for (const [u0, u1, sg] of BLUE) for (let u = u0; u < u1; u++) { paint(u, u + 1, sg * HW, sg * (HW + 0.9), Math.floor(u / 3) % 2 ? 0x2f6fc4 : 0x3b82d6, 0.025); if (u % 6 === 0) paint(u, u + 0.5, sg * (HW + 0.02), sg * (HW + 0.9), 0xeceee8, 0.03); }
    const grate = (u, sg) => { paint(u, u + 0.9, sg * (HW + 0.05), sg * (HW + 0.5), 0x4a4f55, 0.02); for (let k = 0; k < 4; k++) paint(u + 0.1 + k * 0.2, u + 0.18 + k * 0.2, sg * (HW + 0.1), sg * (HW + 0.45), 0x24262a, 0.03); };
    for (const [u0, u1, sg] of [[46, 102, 1], [112, 146, -1], [150, 256, 1]]) for (let u = u0; u < u1; u += 13) grate(u, sg);
    for (const [u0, u1, sg] of GREEN) { for (let u = u0; u < u1; u++) { paint(u, u + 1, sg * HW, sg * (HW + 0.9), Math.floor(u / 3) % 2 ? 0x3f9a4a : 0x4aa856, 0.025); if (u % 6 === 0) paint(u, u + 0.5, sg * (HW + 0.02), sg * (HW + 0.9), 0xeceee8, 0.03); } for (let u = u0 + 5; u < u1; u += 14) grate(u, -sg); }
    for (const gv of GRAV) { const [u0, u1, sg] = gv; for (let u = u0; u < u1; u++) { paint(u, u + 1, sg * HW, sg * (HW + 0.9), Math.floor(u / 3) % 2 ? 0x3f9a4a : 0x4aa856, 0.025); strip('gravel', u, u + 1, sg * (HW + 0.9), sg * (HW + gravW(gv, u + 0.5)), (u % 2) ? 0xcfbe94 : 0xc4b186, 0.03, 4); } }
    /* safety: armco, tyres, tyre walls, catch fences, plastic blocks, coloured panels */
    const up = (p, h) => [p[0], p[1] + h, p[2]];
    for (const [u0, u1, sf] of ARMCO) for (let u = u0; u < u1; u++) { const a = P(u, sf(u)), b = P(u + 1, sf(u + 1)); geo('solid', u).quad(up(a, 0.42), up(b, 0.42), up(b, 0.76), up(a, 0.76), 0xd3d8dd); if ((u - u0) % 2 === 0) pb('solid', u, F(u, sf(u)), 0, 0.37, 0, 0.1, 0.85, 0.1, 0x9aa0a6); }
    const TY = [0xd9342b, 0xf5f5f0, 0x2f77d0, 0xf2c230];
    const stack = (u, s, i, k, dy) => { const M = F(u, s); for (let j = 0; j < 3; j++) pc('solid', u, M, 0, dy + j * 0.27, 0, 0.44, 0.26, TY[(i + j) % 2 + k], 7, 0x2c2f33); };
    for (const [u0, u1, sg, k] of TYRES) { let i = 0; for (let u = u0; u < u1; u += 0.95) stack(u, sg * (HW + 1.1), i++, k, -0.03); }
    for (const [u0, u1, sf, k] of TWALL) {
      let i = 0; for (let u = u0; u < u1; u += stepAt(u, sf(u), 0.93)) stack(u, sf(u), i++, k, -0.01);
      for (let u = u0 - 0.5; u < u1 + 0.4; u++) { const sg = Math.sign(sf(u)), a = P(u, sf(u) - sg * 0.5), b = P(u + 1, sf(u + 1) - sg * 0.5); geo('solid', u).quad(up(a, 0), up(b, 0), up(b, 0.84), up(a, 0.84), 0x565b63); geo('solid', u).quad(up(a, 0.84), up(b, 0.84), up(b, 0.9), up(a, 0.9), 0xf2c230); }
    }
    const wire = (u, a, b, h, r, col) => { const A = up(a, h), Bp = up(b, h), d = Math.hypot(Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]); M4.lookAt(V.set(Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]), new THREE.Vector3(), new THREE.Vector3(0, 1, 0)); M5.makeScale(r, r, d); M4.multiply(M5); M4.setPosition((A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2, (A[2] + Bp[2]) / 2); boxM(geo('solid', u), M4, col); };
    for (const [u0, u1, sg] of CFENCE) { let prev = null; const s = sg * (HW + 1.95); for (let u = u0; u <= u1 + 0.01; u += stepAt(u, s, 3)) { const p = P(u, s); pc('solid', u, F(u, s), 0, -0.05, 0, 0.05, 3.1, 0xaeb4bb, 5); if (prev) { for (const h of [0.95, 1.5, 2.05, 2.6]) wire(u, prev, p, h, 0.035, 0x8f959c); wire(u, prev, p, 3.0, 0.06, 0xaeb4bb); } prev = p; } }
    for (const [u0, u1, s] of TECPRO) { let i = 0; for (let u = u0; u < u1; u += stepAt(u, s, 1.62)) { const M = F(u, s), col = i++ % 2 ? 0xd9342b : 0xdfe2e5; pb('solid', u, M, 0, 0.5, 0, 1.5, 1.0, 0.62, col); for (const x of [-0.42, 0.42]) pb('solid', u, M, x, 0.5, 0, 0.07, 1.02, 0.64, 0x6b7077); } }
    const PAN = [0xf2c230, 0xf5f5f0, 0x2f8fd8, 0xf5f5f0, 0xe8792a, 0xf5f5f0, 0x3fb56a, 0xf5f5f0];
    for (const [u0, u1, s] of PANELS) { let i = 0; for (let u = u0; u < u1; u += stepAt(u, s, 3.1)) { const M = F(u, s); pb('solid', u, M, 0, 0.72, 0, 2.95, 0.9, 0.05, PAN[i++ % PAN.length]); for (const x of [-1.2, 1.2]) pb('solid', u, M, x, 0.55, Math.sign(s) * 0.06, 0.07, 1.1, 0.07, 0x8a9096); } }
    // apex kerbs (concrete sausages) inside the tight corners
    for (const [u0, u1, out] of TIGHT) { const um = (u0 + u1) / 2; for (const k of [-1, 1]) pb('solid', um, F(um + k * 1.35, -out * (HW + 0.74)), 0, 0.075, 0, 2.0, 0.15, 0.3, 0xd8d5cb); }
    /* cones */
    const cone = (u, s) => { const M = F(u, s); pb('solid', u, M, 0, 0.02, 0, 0.42, 0.04, 0.42, 0x2c2f33); pc('solid', u, M, 0, 0.04, 0, 0.13, 0.6, 0xf36a1c, 6); pc('solid', u, M, 0, 0.32, 0, 0.11, 0.1, 0xf5f5f0, 6, false); };
    for (const [u, s] of [[3, -(HW + 1.3)], [34.5, -(HW + 1.5)], [LINE + 1, HW + 1.5]]) cone(u, s);
    /* marshal huts */
    for (const [u, s] of HUTS) {
      const M = F(u, s), tz = -Math.sign(s), W = 2.6, Dp = 2.0, k = (...a) => pb('solid', u, M, ...a);
      k(0, 0.06, 0, W + 0.5, 0.12, Dp + 0.5, 0xbdb9ae);
      k(0, 0.67, -tz * Dp / 2, W, 1.1, 0.06, 0xf5f5f0); k(0, 1.02, -tz * Dp / 2, W + 0.03, 0.22, 0.09, 0xf36a1c);
      k(0, 0.45, tz * Dp / 2, W, 0.66, 0.06, 0xf5f5f0); k(0, 0.8, tz * Dp / 2, W + 0.03, 0.06, 0.12, 0xf36a1c);
      for (const ex of [-1, 1]) { k(ex * W / 2, 0.67, 0, 0.06, 1.1, Dp, 0xf5f5f0); k(ex * W / 2, 1.02, 0, 0.09, 0.22, Dp + 0.03, 0xf36a1c); for (const ez of [-1, 1]) k(ex * W / 2, 1.27, ez * Dp / 2, 0.09, 2.3, 0.09, 0x8a9096); }
      k(0, 2.46, tz * 0.15, W + 0.8, 0.1, Dp + 1.0, 0xf36a1c, 0, tz * 0.06); k(0, 2.53, tz * 0.15, W + 0.2, 0.05, Dp + 0.4, 0xf5f5f0, 0, tz * 0.06);
      const lz = tz * (Dp / 2 + 0.45), lx = -W / 2 - 0.45;
      k(lx, 1.25, lz, 0.08, 2.5, 0.08, 0x8a9096); k(lx - 0.02, 2.15, lz, 0.1, 0.78, 0.78, 0x4a4f55);
      for (let i = 0; i < 4; i++) pb(i === 3 ? 'lamp' : 'solid', u, M, lx - 0.08, 1.97 + (i >> 1) * 0.36, lz + ((i & 1) - 0.5) * 0.36, 0.02, 0.26, 0.26, i === 3 ? 0x4fe07a : 0x7c8189);
      pc('solid', u, M, W / 2 - 0.35, 0.12, tz * (Dp / 2 + 0.28), 0.09, 0.5, 0xd9342b, 6);
      k(0, 1.55, -tz * (Dp / 2 - 0.14), 0.04, 1.5, 0.04, 0xcdb48a); k(0.2, 2.08, -tz * (Dp / 2 - 0.14), 0.38, 0.3, 0.02, 0x35a0ff);
    }
    /* the small grandstand (outside of the second corner) with very few spectators */
    {
      const { u: uS, s: sS, len: Ls, z0, rows } = STAND, M = F(uS, sS), SCOL = [0x2f8fd8, 0xf2c230, 0x2f8fd8, 0xf2c230], k = (...a) => pb('solid', uS, M, ...a);
      for (let i = 0; i < rows; i++) {
        const z = z0 + 0.4 + i * 0.8, h = 0.45 * (i + 1); k(0, h / 2, z, Ls, h, 0.8, i % 2 ? 0xc9c6bd : 0xbdbab0);
        for (let q = 0; q < 4; q++) { const x = -Ls / 2 + 2.0 + q * 4.0; k(x, h + 0.05, z - 0.02, 3.5, 0.1, 0.42, SCOL[q]); k(x, h + 0.25, z + 0.24, 3.5, 0.34, 0.05, SCOL[q]); }
        for (const ex of [-1, 1]) k(ex * (Ls / 2 + 0.05), (h + 1.0) / 2, z, 0.1, h + 1.0, 0.8, 0xe9ecef);
      }
      const hb = 0.45 * rows + 1.15; k(0, hb / 2, z0 + 0.8 * rows + 0.06, Ls + 0.2, hb, 0.12, 0xe9ecef); k(0, hb + 0.04, z0 + 0.8 * rows + 0.06, Ls + 0.3, 0.08, 0.2, 0xd9342b);
      for (let x = -Ls / 2; x <= Ls / 2 + 0.01; x += 2) k(x, 0.55, z0 - 0.12, 0.06, 1.1, 0.06, 0x8a9096); for (const y of [0.6, 1.08]) k(0, y, z0 - 0.12, Ls, 0.05, 0.05, 0xaeb4bb);
      for (const [x, i, col] of [[-4.6, 1, 0xf5f5f0], [-3.9, 1, 0x7fb3e0], [2.4, 3, 0xf2c230], [5.8, 2, 0xe8a0a0]]) { const h = 0.45 * (i + 1), z = z0 + 0.4 + i * 0.8; k(x, h + 0.45, z + 0.05, 0.42, 0.6, 0.3, col); k(x, h + 0.9, z + 0.05, 0.22, 0.24, 0.22, 0xe0b48f); }
    }
    /* pits: five nameless bays with an apron, beside the starting grid */
    {
      const bw = (PITS.u1 - PITS.u0) / PITS.bays;
      strip('paint', PITS.u0 - 6, PITS.u1 + 2, -(HW + 1.15), -PITS.s1, 0x8d9299, 0.02);
      for (let i = 0; i <= PITS.bays; i++) paint(PITS.u0 + i * bw - 0.06, PITS.u0 + i * bw + 0.06, -PITS.s0 - 0.3, -PITS.s1, 0xf2f2ec, 0.03);
      paint(PITS.u0 - 6, PITS.u1 + 2, -PITS.s0 - 0.12, -PITS.s0, 0xf2c230, 0.03);
      for (let i = 0; i < PITS.bays; i++) {
        const u = PITS.u0 + (i + 0.5) * bw, sm = -(PITS.s1 + PITS.s2) / 2, D = PITS.s2 - PITS.s1, M = F(u, sm), k = (...a) => pb('solid', u, M, ...a);
        k(0, 1.7, -D / 2 + 0.1, bw, 3.4, 0.2, 0xe9ecef);                         // back wall
        k(0, 3.5, 0, bw + 0.02, 0.22, D + 0.4, 0xd5d9de);                         // roof
        for (const ex of [-1, 1]) k(ex * bw / 2, 1.7, 0, 0.18, 3.4, D, 0xe9ecef);  // side walls
        k(0, 3.1, D / 2, bw - 0.18, 0.6, 0.12, i % 2 ? 0x2f8fd8 : 0xd9342b);      // lintel (no names)
        k(0, 1.4, D / 2 - 0.05, bw - 0.4, 2.8, 0.04, 0x9ba1a8);                    // roller door, half open
      }
    }
    /* flags, floodlight masts, camera towers */
    for (const [u, s, col] of FLAGS) { const M = F(u, s); pc('solid', u, M, 0, 0, 0, 0.05, 6.6, 0xc9ced4, 5); pb('solid', u, M, 0.84, 5.95, 0, 1.6, 1.0, 0.03, col, 0.1); }
    for (const [u, s] of MASTS) {
      const M = F(u, s), tz = -Math.sign(s), H = 12; pb('solid', u, M, 0, 0.25, 0, 0.9, 0.5, 0.9, 0xbdb9ae); pc('solid', u, M, 0, 0.5, 0, 0.18, H - 0.3, 0xb5bbc2, 6);
      const Mh = M.clone().multiply(new THREE.Matrix4().makeRotationX(tz * 0.5).setPosition(0, H + 0.2, tz * 0.2));
      pb('solid', u, Mh, 0, 0, 0, 3.0, 1.5, 0.12, 0x7a8087); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) pb('lamp', u, Mh, -1.05 + i * 0.7, (j - 0.5) * 0.68, tz * 0.1, 0.56, 0.54, 0.1, 0xfff4cf);
    }
    for (const [u, s] of TOWERS) {
      const M = F(u, s), tz = -Math.sign(s), a = 0.9, H = 4.4, st = 0xaeb4bb, k = (...q) => pb('solid', u, M, ...q);
      for (const ex of [-1, 1]) for (const ez of [-1, 1]) k(ex * a, (H + 1.1) / 2, ez * a, 0.07, H + 1.1, 0.07, st);
      for (const y of [0.5, 1.8, 3.1, H, H + 1.1]) for (const ee of [-1, 1]) { k(0, y, ee * a, 2 * a, 0.05, 0.05, st); k(ee * a, y, 0, 0.05, 0.05, 2 * a, st); }
      k(0, H + 0.06, 0, 2 * a + 0.3, 0.07, 2 * a + 0.3, 0xb89263);
      k(0, H + 1.45, tz * 0.3, 0.5, 0.32, 0.3, 0x4a4f55); k(0, H + 1.45, tz * 0.5, 0.16, 0.16, 0.2, 0x2c2f33); k(0, H + 0.95, tz * 0.3, 0.05, 0.9, 0.05, 0x6b7077);
      for (const z of [-0.6, 0.6]) k(1.6, 0.3, z, 1.0, 0.6, 0.55, 0xd9c27a);   // straw bales
    }
    /* gantries: lights over the start line and half-way, the finish line (no text: chequered ends, red bars) */
    for (const [u, lights, face] of GANTRY) {
      if (u < U0 - 1) continue;
      const hgt = 6.4, TW = 2 * HW, M = F(u, 0), k = (...q) => pb('solid', u, M, ...q);
      for (const sg of [-1, 1]) {
        const ps = sg * (HW + 1.3), Mp = F(u, ps);
        pb('solid', u, Mp, 0, 0.08, 0, 0.9, 0.16, 0.9, 0x9aa0a6);
        const n = 7, hh = hgt / n; for (let i = 0; i < n; i++) pb('solid', u, Mp, 0, 0.16 + hh * (i + 0.5), 0, 0.42, hh, 0.42, i % 2 ? 0xf5f5f0 : 0xd9342b);
      }
      k(0, hgt + 0.6, 0, 0.5, 1.25, TW + 3.4, 0xe9ecef); k(0, hgt + 1.28, 0, 0.62, 0.1, TW + 3.6, 0xd9342b);
      for (const sf of [-1, 1]) {   // both faces: chequered ends and a red band, no lettering
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) for (const e of [-1, 1]) k(sf * 0.26, hgt + 0.32 + j * 0.56, e * (TW / 2 + 0.2 + i * 0.4), 0.02, 0.56, 0.4, (i + j) % 2 ? 0xf5f5f0 : 0x24262a);
        k(sf * 0.26, hgt + 0.6, 0, 0.02, 0.22, TW - 1.4, 0xd9342b);
      }
      if (lights) {
        k(0.3 * face, hgt - 1.15 + 0.55, 0, 0.34, 1.1, 7.4, 0x3a3f46);
        for (let i = 0; i < 5; i++) { const lz = (i - 2) * 1.35; pb('lamp', u, M, 0.52 * face, hgt - 0.05, lz, 0.1, 0.62, 0.62, 0x4a1512); }
      }
    }
    /* corner and distance boards (numbers only, 7 segments) */
    const board = (u, s, n, h) => {
      const M = F(u, s), tz = -Math.sign(s); pb('solid', u, M, 0, h / 2, 0, 0.08, h, 0.08, 0x8a9096); pb('solid', u, M, 0, h + 0.4, 0, 0.9, 0.8, 0.05, 0xf5f5f0, Math.PI / 2 * 0);
      const dig = String(n), w = 0.24;
      for (let q = 0; q < dig.length; q++) { const off = (q - (dig.length - 1) / 2) * 0.32; boardDigit(u, M, off, h + 0.4, tz * 0.03, w, +dig[q]); }
    };
    function boardDigit(u, M, x0, y0, z, w, n) {
      const SG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, hh = w * 2, t = 0.05;
      const seg = { a: [0, hh / 2, w, t], g: [0, 0, w, t], d: [0, -hh / 2, w, t], f: [-w / 2, hh / 4, t, hh / 2], b: [w / 2, hh / 4, t, hh / 2], e: [-w / 2, -hh / 4, t, hh / 2], c: [w / 2, -hh / 4, t, hh / 2] };
      for (const ch of SG[n] || '') { const q = seg[ch]; pb('solid', u, M, x0 + q[0], y0 + q[1], z, q[2], q[3], 0.02, 0x24262a); }
    }
    CN.forEach(([u0, , out], i) => { if (i < 20 && u0 > 4) board(Math.max(1, u0 - 2), out * (HW + 2.8), i + 1, 1.25); });
    /* the material set (world-sola's look for the asphalt and the grass) */
    const mats = {
      road: new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, side: THREE.DoubleSide }),
      grass: new THREE.MeshLambertMaterial({ map: tex.grass, vertexColors: true, side: THREE.DoubleSide }),
      gravel: new THREE.MeshLambertMaterial({ map: tex.gravel || null, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      paint: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      dark: new THREE.MeshBasicMaterial({ color: 0x0b0c0f, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      solid: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      lamp: new THREE.MeshBasicMaterial({ vertexColors: true }),
    };
    const order = { road: 0.2, grass: 0.1, gravel: 0.3, paint: 0.4, dark: 0.5, solid: 1, lamp: 1 };
    const groups = [];
    chunks.forEach((ch, ci) => {
      if (!ch) return; const grp = new THREE.Group(); grp.name = 'steza-' + ci;
      for (const kd of kinds) if (ch[kd] && !ch[kd].empty()) { const m = ch[kd].mesh(mats[kd], kd === 'solid'); m.renderOrder = order[kd]; m.name = 'steza-' + kd; grp.add(m); }
      grp.userData.c = new THREE.Vector3(); const bs = new THREE.Box3().setFromObject(grp); bs.getCenter(grp.userData.c); grp.userData.r = bs.getSize(new THREE.Vector3()).length() / 2;
      root.add(grp); groups.push(grp);
    });
    const FAR = 420; built = groups;
    return {
      props: [],
      frame(cam) {
        if (!cam) return; const p = cam.position;
        for (const grp of groups) { const d = Math.hypot(grp.userData.c.x - p.x, grp.userData.c.z - p.z) - grp.userData.r; grp.visible = d < FAR; }
      },
    };
  }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---- the part ---- */
  let cur = null, built = null;   // chain of the loaded track; the drawn chunk groups (for the tests)
  const del = {
    id: 'svet-steza',
    replaces: ['steza'],
    bodies: [],
    en: {},
    made(race, ctx) { const T = (race && race.track) || (ctx && ctx.track); if (!T || !T.px) return; cur = chain(T); del.bodies.length = 0; for (const b of bodiesFor(cur)) del.bodies.push(b); },
    world(root, tex, api, ctx) { const T = (api && api.T) || (ctx && ctx.track); if (!T || !T.px || !g.THREE) return; cur = chain(T); return build(root, tex || {}, T); },
    ground(x, z) {
      const c = cur; if (!c || inPlate(c, x, z)) return null;
      for (const b of near(c, x, z)) if (valid(c, b) && Math.abs(b.s) < TOE) return 0;
      return null;
    },
    surf(x, z) {
      const c = cur; if (!c || inPlate(c, x, z)) return -1;
      let best = null; for (const b of near(c, x, z)) if (valid(c, b) && (!best || Math.abs(b.s) < Math.abs(best.s))) best = b;
      if (!best || Math.abs(best.s) > TOE + 25) return -1;
      return surfAt(best.u, best.s);
    },
  };
  const api = { del, chain, near, posAt, surfAt, wAt, bodiesFor, groups: () => built, consts: { HW, L2, LINE, MID, FIN, S0, PITS, STAND, CN } };
  g.SolaSteza = api;
  if (g.Sola && typeof g.Sola.add === 'function') g.Sola.add(del);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
