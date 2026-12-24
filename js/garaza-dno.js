// The garage's own underside for a vehicle whose model has none (docs/garaza-animacije.md, »Pogled od spodaj«): drawn only in the view
// from below, in place of the dark plate (js/garage3d.js, dnoOf). Not in a race, not part of the car's model or its physics. Built from
// what the car says of itself (its drive, the engine's place, electric or not, its class, the axles and wheels, the exhaust's tips):
//  - a pressed steel floor (sills, tunnel, ribs, the spare wheel's well) with the wheels' housings and, by the drive, the engine with its
//    sump and gearbox across the nose, along the car or behind the seats, the shafts, the axles, the tank, the exhaust to the car's tips
//  - a flat tray with its fasteners, the strakes of a diffuser and the gearbox's fins in it (the racers, the supercars), a battery under a
//    ribbed cover with a motor on each axle (the electric ones), a ladder frame on live axles with springs (the lorries, the off-roaders)
// GarageDno.build(M, o) -> a THREE.BufferGeometry in the car's frame (x forward, y up, metres, normals, vertex colours); GarageDno.kind(M)
(function (root) {
  'use strict';
  const FRAME = { truck: 1, goljat: 1, medved: 1, gozdar: 1, vran: 1, tur: 1, titan: 1, kamen: 1, cisterna: 1, zrcalni: 1, pescenjak: 1, hrosc: 1 };
  const LEAF = { muscle: 1, bizon: 0, jastreb: 1, gad: 1, blisk: 1, predsednik: 1 };   // (a live rear axle on leaf springs)
  const MID = { modras: 1, skorpijon: 1 };   // (four-wheel drive, the engine behind the seats)
  const kind = (M) => M.ev || M.id === 'pelektricni' ? 'ev' : FRAME[M.id] || M.cat === 'tovornjaki' ? 'frame' : M.cat === 'super' || M.cat === 'dirkalni' ? 'flat' : 'floor';
  const C = { floor: [0.2, 0.205, 0.215], sill: [0.13, 0.135, 0.145], line: [0.085, 0.085, 0.09], sub: [0.1, 0.1, 0.108], arm: [0.24, 0.25, 0.265], alu: [0.5, 0.515, 0.54], alu2: [0.38, 0.395, 0.42], iron: [0.23, 0.225, 0.225],
    pan: [0.15, 0.155, 0.165], pipe: [0.47, 0.45, 0.43], hot: [0.42, 0.35, 0.29], shield: [0.55, 0.565, 0.59], tank: [0.075, 0.077, 0.082], strap: [0.42, 0.43, 0.45], shaft: [0.3, 0.31, 0.325], rub: [0.05, 0.05, 0.053],
    bolt: [0.6, 0.61, 0.63], brass: [0.55, 0.44, 0.2], orange: [0.8, 0.33, 0.06], carbon: [0.105, 0.108, 0.115], plate: [0.33, 0.345, 0.365] };
  const SPRING = [[0.62, 0.09, 0.07], [0.72, 0.53, 0.09], [0.1, 0.22, 0.52], [0.13, 0.14, 0.15]];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  function build(M, o) {
    const T = root.THREE, V = (x, y, z) => new T.Vector3(x, y, z), g = { P: [], N: [], C: [] };
    const { x0: XR, x1: XF, hz: HZ, y: Y0, wheels, tips } = o, K = kind(M), front = wheels.filter(w => w.front), rear = wheels.filter(w => !w.front);
    const WF = front[0] || { x: XF - 0.8, z: HZ, r: 0.32 }, WR = rear[0] || { x: XR + 0.8, z: HZ, r: 0.32 }, fx = WF.x, rx = WR.x, fz = Math.abs(WF.z), rz = Math.abs(WR.z), fr = WF.r, rr = WR.r;
    const S = clamp((XF - XR) / 4.2, 0.72, 1.4), F = Y0 + 0.055, midEng = M.drive === 'MR' || M.drive === 'RR' || !!MID[M.id], fd = M.drive === 'FF' || M.drive === 'AWD', rd = M.drive !== 'FF';
    let seed = 0; for (const c of M.id) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    /* ---------- shapes ---------- */
    function tri(a, b, c, na, nb, nc, ca, cb, cc) { g.P.push(...a, ...b, ...c); g.N.push(...na, ...nb, ...nc); g.C.push(...ca, ...(cb || ca), ...(cc || ca)); }
    function geo(q, m, col) { const n = q.index ? q.toNonIndexed() : q; if (m) n.applyMatrix4(m); const p = n.attributes.position.array, w = n.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) { g.P.push(p[i], p[i + 1], p[i + 2]); g.N.push(w[i], w[i + 1], w[i + 2]); g.C.push(col[0], col[1], col[2]); } q.dispose(); if (n !== q) n.dispose(); }
    const at = (x, y, z, rx2, ry, rz2) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx2 || 0, ry || 0, rz2 || 0)), V(1, 1, 1));
    const box = (x, y, z, sx, sy, sz, col, ry) => geo(new T.BoxGeometry(sx, sy, sz), at(x, y, z, 0, ry || 0, 0), col);   // (centred)
    const _up = V(0, 1, 0);
    function between(a, b) { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); return [new T.Matrix4().compose(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(_up, d.normalize()), V(1, 1, 1)), L]; }
    function rod(a, b, r, col, r2, n) { const [m, L] = between(a, b); geo(new T.CylinderGeometry(r2 == null ? r : r2, r, L, n || 12), m, col); }   // (r at a, r2 at b, its ends closed)
    const ball = (x, y, z, r, col, sx, sy, sz) => geo(new T.SphereGeometry(r, 12, 8), new T.Matrix4().compose(V(x, y, z), new T.Quaternion(), V(sx || 1, sy || 1, sz || 1)), col);
    // (what a finger may tap, as lines: the exhaust's pipes and drums (by their colour), the anti-roll bars; js/garage3d.js, podAt)
    const deli = { auspuh: [], stabilizatorji: [] }, exh = (col) => col === C.pipe || col === C.hot;
    function pipe(pts, r, col, seg) { if (exh(col)) deli.auspuh.push(pts); geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', 0.35), seg || pts.length * 5, r, 9, false), null, col); }
    const bolt = (x, y, z, r) => geo(new T.CylinderGeometry(r || 0.011, r || 0.011, 0.012, 6), at(x, y - 0.004, z), C.bolt);
    // a pan: a box whose lower face (y1) is smaller by k: a sump, a cover, a tank
    function pan(x0, x1, z0, z1, y0, y1, k, col, low) {
      const A = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], B = [[x0 + k, y1, z0 + k], [x1 - k, y1, z0 + k], [x1 - k, y1, z1 - k], [x0 + k, y1, z1 - k]], c2 = low || col;
      const face = (a, b, c, d, co) => { const n = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(), q = [n.x, n.y, n.z]; tri(a, b, c, q, q, q, co); tri(a, c, d, q, q, q, co); };
      face(B[0], B[1], B[2], B[3], c2); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face(A[i], A[j], B[j], B[i], col); } }
    // a muffler: an oval drum along an axis, its seams at the ends
    function drum(x, y, z, len, ry, rz2, across, col) { if (exh(col)) deli.auspuh.push([-0.4, 0.4].map(k => across ? [x, y, z + k * len] : [x + k * len, y, z])); const q = new T.CylinderGeometry(1, 1, len, 22), w = new T.CylinderGeometry(1.035, 1.035, 0.014, 22), m = at(x, y, z, across ? Math.PI / 2 : 0, 0, across ? 0 : Math.PI / 2), s = across ? [rz2, 1, ry] : [ry, 1, rz2];
      geo(q, m.clone().multiply(new T.Matrix4().makeScale(...s)), col); for (const e of [-1, 1]) { geo(e < 0 ? w.clone() : w, m.clone().multiply(new T.Matrix4().makeTranslation(0, e * (len / 2 - 0.007), 0)).multiply(new T.Matrix4().makeScale(...s)), mul(col, 0.8)); } }
    function coil(x, y0, y1, z, r, col) { const p = [], n = 5, k = 60; for (let i = 0; i <= k; i++) { const t = i / k, a = t * n * Math.PI * 2; p.push(V(x + Math.cos(a) * r, y0 + (y1 - y0) * t, z + Math.sin(a) * r)); } geo(new T.TubeGeometry(new T.CatmullRomCurve3(p), 80, 0.0095, 6, false), null, col); }

    /* ---------- the floor: a grid with its pressings; half(x): how wide it is there (narrower between the wheels) ---------- */
    const tw = (w) => Math.max(0.1, (w.hw || 0.11)) + 0.055, inF = Math.max(0.25, fz - tw(WF)), inR = Math.max(0.25, rz - tw(WR)), zF0 = fx - fr - 0.075, zF1 = Math.min(XF - 0.02, fx + fr + 0.075), zR0 = Math.max(XR + 0.02, rx - rr - 0.075), zR1 = rx + rr + 0.075;
    const axles = rear.filter(w => w.z > 0).map(w => w.x), zones = [[zF0, zF1, inF, fx, fr]].concat((axles.length ? axles : [rx]).map(x => [Math.max(XR + 0.02, x - rr - 0.075), x + rr + 0.075, inR, x, rr]));
    const half = (x) => { let h = HZ; for (const [a, b, i] of zones) if (x > a && x < b) h = Math.min(h, i); return h; };
    function sheet(yAt, colAt, x0, x1, dx, nz, hzAt) {
      const X = []; for (let x = x0; x < x1 - 1e-6; x += dx) X.push(x); X.push(x1); for (const [a, b] of zones) for (const v of [a, b]) if (v > x0 && v < x1) X.push(v - 1e-4, v + 1e-4); X.sort((a, b) => a - b);
      const e = 0.004, N = (x, z) => { const n = V((yAt(x + e, z) - yAt(x - e, z)) / (2 * e), -1, (yAt(x, z + e) - yAt(x, z - e)) / (2 * e)).normalize(); return [n.x, n.y, n.z]; };
      for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1]; if (b - a < 1e-3) continue; const h = hzAt((a + b) / 2);
        for (let j = 0; j < nz; j++) { const z0 = -h + 2 * h * j / nz, z1 = -h + 2 * h * (j + 1) / nz, q = [[a, z0], [b, z0], [b, z1], [a, z1]], p = q.map(([x, z]) => [x, yAt(x, z), z]), n = q.map(([x, z]) => N(x, z)), c = q.map(([x, z]) => colAt(x, z));
          tri(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]); tri(p[0], p[2], p[3], n[0], n[2], n[3], c[0], c[2], c[3]); } }
    }
    // the wheels' housings: a dark half drum over each wheel, open to the outside
    function housings() { for (const [a, b, inn, x, r] of zones) for (const s of [-1, 1]) { const R = (b - a) / 2, cx = (a + b) / 2, zo = Math.max(inn + 0.1, HZ - 0.02), n = 14, ytop = r + Math.min(R, r + 0.07) - 0.02, H = ytop - F, y = (t) => F + H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 2.6)));
      for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, xa = cx - R + 2 * R * t0, xb = cx - R + 2 * R * t1, ya = y(t0), yb = y(t1), d = V(xb - xa, yb - ya, 0).normalize(), nn = [d.y, -d.x, 0], c0 = C.line, w = [0, 0, s];
        tri([xa, ya, s * inn], [xb, yb, s * inn], [xb, yb, s * zo], nn, nn, nn, c0); tri([xa, ya, s * inn], [xb, yb, s * zo], [xa, ya, s * zo], nn, nn, nn, c0);
        tri([xa, F, s * inn], [xb, F, s * inn], [xb, yb, s * inn], w, w, w, c0); tri([xa, F, s * inn], [xb, yb, s * inn], [xa, ya, s * inn], w, w, w, c0); } } }

    /* ---------- the running gear ---------- */
    const spr = SPRING[seed % 4];
    const disc = (x, z, r) => { const s = Math.sign(z), zi = z - s * 0.075; geo(new T.CylinderGeometry(r * 0.56, r * 0.56, 0.022, 28), at(x, r, zi, Math.PI / 2), C.plate); geo(new T.CylinderGeometry(r * 0.27, r * 0.27, 0.05, 18), at(x, r, zi, Math.PI / 2), C.iron);
      box(x - r * 0.42, r + 0.02, zi, r * 0.34, r * 0.56, 0.085, C.arm); };
    // an independent corner: the lower wishbone, the ball joint, the strut with its spring, the tie rod, the half shaft with its boots
    function corner(x, z, r, inner, steer, drv) { const s = Math.sign(z), zo = z - s * 0.1, zi = s * inner, y = Math.max(F - 0.035, Math.min(r * 0.62, F + 0.02));
      disc(x, z, r); for (const d of [-0.17, 0.13]) { rod([x + d * S, y + 0.01, zi], [x, y, zo], 0.021, C.arm, 0.017); rod([x + d * S - 0.03, y + 0.01, zi], [x + d * S + 0.03, y + 0.01, zi], 0.027, C.rub); }
      box(x - 0.01, y + 0.004, (zi * 0.42 + zo * 0.58), 0.13 * S, 0.012, Math.abs(zo - zi) * 0.42, C.arm); ball(x, y, zo, 0.029, C.iron);
      if (!o.noStrut) rod([x, y + 0.03, zo - s * 0.05], [x, r + 0.3, zo - s * 0.12], 0.02, C.bolt); if (!o.noCoil) coil(x, r + 0.03, r + 0.29, zo - s * 0.09, 0.052, spr);   // (K143: not under an old model's fitted ones, garage3d.js dnoOf)
      if (steer) { rod([x - 0.13 * S, y + 0.055, s * inner * 0.7], [x - 0.11, y + 0.045, zo], 0.0105, C.bolt); ball(x - 0.11, y + 0.045, zo, 0.018, C.rub); rod([x - 0.13 * S, y + 0.055, s * inner * 0.45], [x - 0.13 * S, y + 0.055, s * inner * 0.82], 0.024, C.rub, 0.015); }
      if (drv) half1(x, r, s, inner * 0.55, z); }
    function half1(x, r, s, zi, z) { const y = r - 0.015, zo = z - s * 0.12; rod([x, y, s * zi], [x, r, zo], 0.0135, C.shaft); for (const [q, d] of [[zi, 1], [Math.abs(zo), -1]]) { rod([x, y, s * q], [x, y, s * (q + d * 0.085)], 0.043, C.rub, 0.018); for (const k of [0.016, 0.036, 0.055]) rod([x, y, s * (q + d * k)], [x, y, s * (q + d * (k + 0.007))], 0.045 - k * 0.24, C.rub); } }
    const subframe = (x, w, y) => { for (const d of [-0.2 * S, 0.19 * S]) { box(x + d, y, 0, 0.075, 0.05, w * 2 + 0.05, C.sub); for (const s of [-1, 1]) bolt(x + d, y - 0.027, s * w, 0.015); } for (const s of [-1, 1]) box(x, y, s * w, 0.44 * S, 0.05, 0.065, C.sub); };
    const roll = (x, inner, y) => { deli.stabilizatorji.push([[x, y, -inner - 0.05], [x, y, inner + 0.05]]); pipe([[x + 0.11, y + 0.05, -inner - 0.2], [x, y, -inner - 0.05], [x, y, 0], [x, y, inner + 0.05], [x + 0.11, y + 0.05, inner + 0.2]], 0.0115, spr, 26); };
    function diff(x, y, r) { ball(x, y, 0, r, C.iron, 1.05, 0.95, 1.1); rod([x + r * 1.7, y, 0], [x + r * 0.5, y, 0], 0.042, C.iron, r * 0.72); rod([x - r * 0.9, y, 0], [x - r * 1.06, y, 0], r * 0.8, C.alu2, r * 0.72, 16); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; geo(new T.CylinderGeometry(0.008, 0.008, 0.012, 6), at(x - r * 1.05, y + Math.sin(a) * r * 0.68, Math.cos(a) * r * 0.68, 0, 0, Math.PI / 2), C.bolt); }
      for (const s of [-1, 1]) rod([x, y, s * r * 0.8], [x, y, s * r * 1.55], r * 0.5, C.iron, r * 0.36); }
    function prop(xa, ya, xb, yb, z) { z = z || 0; const mx = (xa + xb) / 2, my = (ya + yb) / 2, long = xa - xb > 1.1; for (const [a, b] of long ? [[[xa, ya, z], [mx, my, z]], [[mx, my, z], [xb, yb, z]]] : [[[xa, ya, z], [xb, yb, z]]]) rod(a, b, 0.031 * S, C.shaft, null, 14);
      for (const [x, y] of [[xa, ya], [xb, yb]].concat(long ? [[mx, my]] : [])) { rod([x - 0.03, y, z], [x + 0.03, y, z], 0.045 * S, C.bolt); rod([x, y, z - 0.05], [x, y, z + 0.05], 0.013, C.iron); } if (long) { box(mx, my + 0.005, z, 0.045, 0.07, 0.26, C.sub); for (const s of [-1, 1]) bolt(mx, my - 0.03, z + s * 0.105); } }
    // the engine across the car (its gearbox beside it) or along it (the gearbox behind): the block's foot, the sump with its plug, the pulley
    function engAcross(x, y, back) { const w = Math.min(0.3, inF * 0.62); box(x, y + 0.14, w * 0.45, 0.36 * S, 0.16, w * 1.5, C.alu2); pan(x - 0.17 * S, x + 0.16 * S, -w * 0.25, w * 1.12, y + 0.07, y - 0.035, 0.035, C.pan, mul(C.pan, 1.2)); for (let i = 0; i < 4; i++) box(x, y - 0.036, w * (0.06 + i * 0.25), 0.2 * S, 0.008, 0.012, mul(C.pan, 0.75));
      rod([x - 0.1 * S, y - 0.03, w * 0.8], [x - 0.1 * S, y - 0.047, w * 0.8], 0.014, C.brass, null, 6); pan(x - 0.2 * S, x + 0.15 * S, -w * 1.25, -w * 0.3, y + 0.16, y - 0.005, 0.06, C.alu, C.alu); for (let i = 0; i < 5; i++) box(x - 0.02, y - 0.006, -w * (0.45 + i * 0.13), 0.24 * S, 0.016, 0.009, C.alu2);
      ball(x - (back ? -0.15 : 0.15) * S, y + 0.07, -w * 0.5, 0.115, C.alu, 1, 1, 0.8); rod([x, y + 0.13, w * 1.2], [x, y + 0.13, w * 1.29], 0.075, C.iron, null, 18); rod([x + 0.12 * S, y + 0.075, w * 0.35], [x + 0.21 * S, y + 0.055, w * 0.35], 0.038, [0.75, 0.75, 0.72], null, 14); }
    function engAlong(x, y, dir, len) { const L = len || 0.52 * S; box(x, y + 0.15, 0, L, 0.17, 0.3, C.alu2); pan(x - L * 0.5, x + L * 0.5, -0.135, 0.135, y + 0.08, y + 0.02, 0.02, C.pan); pan(x - (dir > 0 ? 0.5 : 0.02) * L, x + (dir > 0 ? 0.02 : 0.5) * L, -0.125, 0.125, y + 0.03, y - 0.045, 0.03, C.pan, mul(C.pan, 1.2)); rod([x - dir * L * 0.25, y - 0.04, 0.06], [x - dir * L * 0.25, y - 0.058, 0.06], 0.014, C.brass, null, 6);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bolt(x + (i / 5 - 0.5) * L * 0.92, y + 0.074, s * 0.142, 0.007); rod([x + dir * L * 0.5, y + 0.13, 0], [x + dir * (L * 0.5 + 0.05), y + 0.13, 0], 0.085, C.iron, null, 20); rod([x + dir * L * 0.2, y + 0.07, -0.2], [x + dir * L * 0.2, y + 0.0, -0.21], 0.038, [0.75, 0.75, 0.72], null, 14);
      const xb = x - dir * L * 0.5, xe = xb - dir * 0.55 * S; rod([xb, y + 0.115, 0], [xb - dir * 0.17 * S, y + 0.11, 0], 0.165, C.alu, 0.105, 20); rod([xb - dir * 0.17 * S, y + 0.11, 0], [xe, y + 0.1, 0], 0.098, C.alu, 0.062, 16); pan(Math.min(xb - dir * 0.2 * S, xe + dir * 0.1), Math.max(xb - dir * 0.2 * S, xe + dir * 0.1), -0.085, 0.085, y + 0.08, y + 0.005, 0.02, C.alu2, C.alu);
      for (let i = 0; i < 4; i++) rod([xb - dir * (0.2 + i * 0.075) * S, y + 0.11, 0], [xb - dir * (0.212 + i * 0.075) * S, y + 0.11, 0], 0.104 - i * 0.008, C.alu2, null, 16); box(xe + dir * 0.07, y + 0.012, 0, 0.07, 0.03, 0.52 * S, C.sub); for (const s of [-1, 1]) bolt(xe + dir * 0.07, y - 0.004, s * 0.22 * S); return xe; }
    const tank = (xa, xb, z0, z1, y) => { pan(xa, xb, z0, z1, y + 0.09, y, 0.035, C.tank, mul(C.tank, 1.35)); for (const k of [0.27, 0.73]) { const x = xa + (xb - xa) * k; box(x, y - 0.004, (z0 + z1) / 2, 0.028, 0.006, z1 - z0 - 0.06, C.strap); for (const z of [z0 + 0.012, z1 - 0.012]) bolt(x, y + 0.045, z); } };
    // the exhaust: from the engine (xs, ys, zs) back in the tunnel, a catalyser, a silencer, the last drum and a pipe out to each of the car's tips
    const TP = (tips && tips.length ? tips : [[XR, F + 0.08, HZ * 0.5]]).filter(t => t[1] < F + 0.45), left = TP.some(t => t[2] < -0.12), right = TP.some(t => t[2] > 0.12);
    function lastDrum(xm, y, one) { const w = left && right ? HZ * 1.05 : 0.5 * S, zc = left && right ? 0 : clamp((TP[0] || [0, 0, 0.3])[2] * 0.8, -HZ * 0.45, HZ * 0.45); drum(xm, y, zc, w, 0.068, 0.125 * S, true, C.pipe); for (const s of [-1, 1]) { box(xm, y + 0.075, zc + s * w * 0.33, 0.03, 0.04, 0.03, C.rub); }
      for (const t of TP) { const z0 = clamp(t[2], zc - w * 0.42, zc + w * 0.42); if (t[0] < xm - 0.1) pipe([[xm - 0.09, y, z0], [xm - 0.17, y, z0 + (t[2] - z0) * 0.4], [Math.min(t[0] + 0.1, xm - 0.2), t[1], t[2]], [t[0] + 0.03, t[1], t[2]]], 0.026, C.pipe); } return zc; }
    function exhaust(xs, zs, y, dual) { const zt = dual ? 0.1 : zs * 0.6, L = xs - zR1; const xm = clamp(rx - rr - 0.16, XR + 0.17, rx - 0.2), hang = y;
      if (TP.length && TP.every(t => t[0] > rx + 0.2)) {   // (tips at the car's side, before the rear wheel)
        for (const t of TP.slice(0, 2)) { const s = Math.sign(t[2]) || 1; pipe([[xs, y + 0.05, s * 0.12], [xs - 0.25, y, s * 0.16], [t[0] + 0.75, y, s * HZ * 0.45]], 0.028, C.hot); drum(t[0] + 0.5, y, s * HZ * 0.5, 0.42, 0.055, 0.085, false, C.pipe); pipe([[t[0] + 0.3, y, s * HZ * 0.5], [t[0] + 0.15, y, s * HZ * 0.62], [t[0] + 0.02, t[1], t[2]]], 0.028, C.pipe); } return; }
      const zc = lastDrum(xm, y + 0.03); for (const s of dual ? [-1, 1] : [Math.sign(zs) || 1]) { const z = s * Math.abs(zt);
        pipe([[xs, y + 0.07, s * 0.2], [xs - 0.1, y + 0.03, s * 0.17], [xs - 0.22, hang, z], [xs - 0.3 * S, hang, z]], 0.026, C.hot); drum(xs - 0.42 * S, hang, z, 0.25 * S, 0.042, dual ? 0.055 : 0.07, false, C.hot);
        box(xs - 0.42 * S, hang + 0.058, z, 0.34 * S, 0.006, dual ? 0.13 : 0.2, C.shield); pipe([[xs - 0.54 * S, hang, z], [xs - L * 0.62, hang, z]], 0.024, C.pipe); if (L > 1.1) drum(xs - L * 0.66 - 0.12, hang, z, 0.3 * S, 0.05, dual ? 0.062 : 0.085, false, C.pipe);
        const zz = zc + (dual ? s * 0.16 : 0), ax = LEAF[M.id] ? 0.06 : 0; pipe([[xs - L * 0.66 - 0.25, hang, z], [zR1 - 0.08, hang + 0.01, z + s * 0.03], [rx + 0.12, y + 0.05 - ax, s * Math.max(0.2, Math.abs(z) + 0.09)], [rx - 0.13, y + 0.05 - ax, s * Math.max(0.2, Math.abs(z) + 0.09)], [xm + 0.13, y + 0.035, zz]], 0.024, C.pipe, 34);
        rod([xs - 0.28 * S, hang, z], [xs - 0.265 * S, hang, z], 0.043, C.iron); } }
    // brake and fuel pipes along the floor, on their clips
    const lines = (xa, xb, z) => { [C.bolt, C.brass, C.rub].forEach((c, i) => rod([xa, F - 0.009, z + i * 0.016], [xb, F - 0.009, z + i * 0.016], 0.0048, c, null, 6)); for (let x = xb + 0.15; x < xa; x += 0.32) box(x, F - 0.01, z + 0.016, 0.018, 0.016, 0.056, C.rub); };
    const jacks = (y) => { for (const s of [-1, 1]) for (const x of [zF0 - 0.13, zR1 + 0.13]) { box(x, y, s * (HZ - 0.075), 0.12, 0.016, 0.07, C.plate); rod([x, y - 0.004, s * (HZ - 0.075)], [x, y - 0.012, s * (HZ - 0.075)], 0.018, C.rub); } };
    // a live axle: the tube, the diff's round case, the springs (leaves or coils with arms)
    function liveAxle(x, z, r, side, leaf, yF, pinion) { const zo = Math.abs(z) - 0.1, R = clamp(r * 0.42, 0.12, 0.2); rod([x, r, -zo], [x, r, zo], 0.043 * S, C.iron, null, 16); ball(x, r, side, R, C.iron, 0.85, 1, 1.05); rod([x + pinion * R * 0.5, r, side], [x + pinion * R * 1.7, r + 0.01, side], R * 0.6, C.iron, 0.045, 14); rod([x - pinion * R * 0.6, r, side], [x - pinion * R * 0.87, r, side], R * 0.72, C.alu2, R * 0.6, 14);
      for (const s of [-1, 1]) { disc(x, s * Math.abs(z), r); const zs = s * Math.min(zo - 0.1, Math.max(0.3, zo * 0.72)); if (leaf) { const n = leaf; for (let i = 0; i < n; i++) { const h = 0.62 * S * (1 - i * 0.2), y = r - 0.055 - i * 0.012; pipe([[x - h, y + 0.13 * (1 - i * 0.2), zs], [x - h * 0.45, y + 0.035, zs], [x, y, zs], [x + h * 0.45, y + 0.035, zs], [x + h, y + 0.13 * (1 - i * 0.2), zs]], 0.0115, i & 1 ? C.arm : C.iron, 18); } box(x, r - 0.06 - n * 0.012, zs, 0.12, 0.018, 0.1, C.sub); for (const d of [-1, 1]) for (const e of [-1, 1]) bolt(x + d * 0.045, r - 0.072 - n * 0.012, zs + e * 0.036, 0.01); }
        else { coil(x, r + 0.05, r + 0.34 * S, zs, 0.066 * S, spr); rod([x, r - 0.03, zs], [x + pinion * 0.62 * S, Math.max(yF - 0.02, r - 0.06), zs * 0.86], 0.026, C.arm); }
        rod([x - pinion * 0.09, r - 0.03, zs * 0.86], [x - pinion * 0.2, r + 0.36 * S, zs * 0.74], 0.028, spr, 0.02); } }

    /* ---------- by the kind of car ---------- */
    const frontW = inF * 0.62, rearW = inR * 0.62, gy = Math.max(F - 0.035, 0.1);
    if (K === 'frame') { frameCar(); } else if (K === 'flat' || K === 'ev') { trayCar(); } else floorCar();

    function floorCar() {
      const along = !midEng && (M.drive === 'FR' || (M.drive === 'AWD' && (M.cat === 'reli' ? seed % 2 : 1))), tun = 0.15 + (along ? 0.03 : 0), xw = zF0 + 0.02, well = !midEng && rx - rr - XR > 0.35 && !LEAF[M.id], engX = midEng ? 1 : xw, wx = (XR + 0.05 + zR0) / 2 + 0.05, wrad = Math.min(0.24, (zR0 + 0.3 - XR) / 2);
      const yAt = (x, z) => { const a = Math.abs(z); let y = F; const cab = sm(zR1 - 0.02, zR1 + 0.12, x) * (1 - sm(xw - 0.1, xw, x));
        y += 0.12 * (1 - sm(tun * 0.62, tun, a)) * (1 - sm(xw - 0.05, xw + 0.03, x)) * sm(zR0 - 0.05, zR0 + 0.1, x);   // (the tunnel)
        y += cab * 0.011 * Math.pow(Math.max(0, Math.sin((a - tun) / Math.max(0.2, HZ - tun - 0.1) * Math.PI * 4)), 2) * sm(tun, tun + 0.04, a) * (1 - sm(HZ - 0.16, HZ - 0.1, a)) * sm(0, 0.12, Math.abs(((x - zR1) / 0.62) % 1 - 0.5) * 1.0 < 0.42 ? 0.12 : 0);   // (its ribs)
        y -= 0.045 * sm(HZ - 0.12, HZ - 0.085, a) * cab;   // (the sills)
        y += 0.09 * sm(zR1 + 0.05, zR1 - 0.12, x) * (1 - (well ? 1 : 0) * 0); y -= well ? 0.085 * (1 - sm(wrad * 0.8, wrad, Math.hypot(x - wx, z))) : 0; y += well ? 0.012 * (1 - sm(wrad * 0.3, wrad * 0.42, Math.hypot(x - wx, z))) : 0;
        y += 0.16 * sm(xw - 0.01, xw + 0.1, x);   // (the engine's bay, open up to the block)
        return y; };
      const colAt = (x, z) => { const y = yAt(x, z) - F, a = Math.abs(z), k = 1 - clamp(y * 3.1, -0.15, 0.62); return a > HZ - 0.1 && x > zR1 && x < xw ? mul(C.sill, 1.1) : mul(C.floor, k); };
      sheet(yAt, colAt, XR, XF, 0.045, 56, half); housings();
      for (const s of [-1, 1]) { box((zR1 + xw) / 2, F - 0.02, s * HZ * 0.56, xw - zR1 - 0.06, 0.042, 0.062, C.sub); for (let i = 0; i < 5; i++) geo(new T.CylinderGeometry(0.017, 0.017, 0.006, 14), at(zR1 + 0.16 + i * (xw - zR1 - 0.32) / 4, F - 0.043, s * HZ * 0.56), C.rub); }
      box(zF0 - 0.16, F - 0.018, 0, 0.06, 0.034, HZ * 1.5, C.sub); jacks(F - 0.052); lines(xw - 0.05, zR1, -HZ * 0.56 - 0.09);
      const ff = !along && !midEng; subframe(fx, frontW, gy); for (const s of [-1, 1]) corner(fx, s * fz, fr, frontW, true, fd); roll(fx - 0.27 * S, frontW, gy + 0.03);
      // (the bumper's beam and the splash tray under the radiator)
      pan(zF1 - 0.12, XF - 0.05, -HZ * 0.72, HZ * 0.72, F + 0.06, F - 0.01, 0.03, C.line, C.line); for (let i = 0; i < 5; i++) box(zF1 + 0.01, F - 0.013, (i - 2) * 0.17, 0.13, 0.008, 0.045, C.rub);
      if (M.cat === 'reli') { pan(fx - 0.32 * S, XF - 0.1, -0.36, 0.36, gy + 0.03, gy - 0.075, 0.035, C.plate, mul(C.plate, 1.15)); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bolt(fx - 0.24 * S + i * (XF - 0.12 - fx + 0.2 * S) / 6, gy - 0.075, s * 0.29, 0.012); for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) rod([fx - 0.05 + i * 0.13, gy - 0.074, j * 0.15], [fx - 0.05 + i * 0.13, gy - 0.078, j * 0.15], 0.026, C.rub, null, 14);
        for (const s of [-1, 1]) pan(zR1 + 0.05, xw - 0.05, s > 0 ? HZ * 0.6 : -HZ + 0.1, s > 0 ? HZ - 0.1 : -HZ * 0.6, F, F - 0.05, 0.02, [0.3, 0.27, 0.12], [0.33, 0.295, 0.13]); }
      let out = xw - 0.12, xe = null;
      if (midEng) { const ry = Math.max(gy, rr - 0.14), up = M.drive === 'RR'; if (up) { const x = Math.max(XR + 0.33 * S, rx - rr - 0.02); engAlong(x, ry - 0.02, -1, Math.min(0.46 * S, (rx - XR) * 0.8)); } else engAlong(rx + 0.42 * S, ry - 0.02, 1); for (const s of [-1, 1]) corner(rx, s * rz, rr, rearW, false, true); subframe(rx, rearW, ry);
        const xm = clamp(rx - rr - 0.1, XR + 0.16, rx - 0.2); if (!up) { lastDrum(xm, ry + 0.05); for (const s of [-1, 1]) pipe([[rx + 0.45 * S, ry + 0.09, s * 0.2], [rx + 0.2, ry + 0.02, s * 0.24], [rx - 0.1, ry + 0.04, s * 0.24], [xm + 0.1, ry + 0.06, s * 0.16]], 0.025, C.hot); } else { const w = Math.min(0.42, HZ * 0.6); drum(XR + 0.15, ry + 0.0, 0, w * 1.7, 0.055, 0.075, true, C.pipe); for (const t of TP) pipe([[XR + 0.1, ry, clamp(t[2], -w * 0.7, w * 0.7)], [XR + 0.05, ry, t[2]], [t[0], t[1], t[2]]], 0.02, C.pipe); for (const s of [-1, 1]) pipe([[rx - rr * 0.6, ry + 0.08, s * 0.17], [rx - rr * 0.8, ry, s * 0.25], [XR + 0.2, ry, s * 0.25]], 0.022, C.hot); }
        tank(zF0 - 0.05, zF0 + 0.28, -0.3, 0.3, F + 0.02); pipe([[xw - 0.1, F + 0.05, 0.05], [zR1, F + 0.05, 0.05]], 0.018, C.rub); pipe([[xw - 0.1, F + 0.05, -0.05], [zR1, F + 0.05, -0.05]], 0.018, C.rub); return; }
      if (along) { xe = engAlong(fx - 0.02 + (M.cat === 'klasika' ? 0.05 : -0.05), gy, 1); } else { engAcross(fx + 0.1 * S, gy, false); rod([fx - 0.02, gy + 0.07, -0.05], [zF0 - 0.04, gy + 0.05, 0.0], 0.026, C.iron); }
      const zp = along ? 0.17 : 0.06; exhaust(along ? fx - 0.32 * S : zF0 + 0.1, zp, F - 0.004, !!LEAF[M.id] || (along && left && right));
      const rl = LEAF[M.id];
      if (rd) { const dy = rr + 0.005, px = along ? xe : fx - 0.14 * S; if (!along) rod([px + 0.05, gy + 0.09, 0], [px - 0.05, gy + 0.09, 0], 0.08, C.alu, 0.05);
        if (rl) { liveAxle(rx, rz, rr, 0, 3, F, 1); prop(px, gy + 0.09, rx + 0.3, rr + 0.01); } else { diff(rx, dy, 0.115); prop(px, gy + 0.09, rx + 0.22, dy); box(rx + 0.17, dy + 0.03, 0, 0.05, 0.05, rearW * 1.6, C.sub); for (const s of [-1, 1]) corner(rx, s * rz, rr, rearW, false, true); subframe(rx, rearW, Math.max(gy, F - 0.005)); roll(rx - 0.25 * S, rearW, gy + 0.05); }
        if (along && fd) { rod([fx, gy + 0.09, -0.11], [fx, gy + 0.09, -0.24], 0.07, C.alu, 0.045); } tank(zR1 - 0.03, zR1 + 0.24, 0.2, HZ - 0.16, F - 0.012); tank(zR1 - 0.03, zR1 + 0.24, -HZ + 0.16, -0.2, F - 0.012); }
      else {   // (the twist beam)
        const y = Math.min(rr - 0.03, F + 0.02), xb = rx + 0.17 * S; pan(xb - 0.055, xb + 0.055, -rz + 0.2, rz - 0.2, y + 0.04, y - 0.03, 0.022, C.sub, mul(C.sub, 1.3)); for (const s of [-1, 1]) { const z = s * (rz - 0.19); rod([zR1 + 0.05, y + 0.01, z], [rx, y + 0.01, z], 0.036, C.sub, 0.03); rod([zR1 + 0.05, y + 0.01, z - 0.045], [zR1 + 0.05, y + 0.01, z + 0.045], 0.045, C.rub, null, 14); disc(rx, s * rz, rr); coil(rx + 0.03, y + 0.04, y + 0.25, z - s * 0.06, 0.055, spr); rod([rx - 0.07, y, z], [rx - 0.1, y + 0.33, z - s * 0.03], 0.024, C.iron, 0.018); }
        tank(zR1 + 0.02, zR1 + 0.4 * S, -HZ + 0.17, -0.17, F - 0.02); tank(zR1 + 0.02, zR1 + 0.4 * S, 0.17, HZ - 0.17, F - 0.02); }
      if (well) { rod([wx, F + 0.02, 0], [wx, F - 0.006, 0], 0.02, C.rub); }
    }

    function trayCar() {
      const ev = K === 'ev', race = !ev, xd = zR0 + 0.12, rise = Math.min(0.2, 0.55 * (xd - XR)), xf = zF0 - 0.02, C0 = race ? C.carbon : mul(C.floor, 0.8);
      const bx0 = zR1 + 0.03, bx1 = xf - 0.05, bz = HZ - 0.13;
      const yAt = (x, z) => { const a = Math.abs(z); let y = F - 0.02; y += rise * Math.pow(clamp((xd - x) / Math.max(0.1, xd - XR), 0, 1), 1.4); y += 0.03 * sm(XF - 0.35, XF, x); if (ev) y += 0.03 * (1 - sm(bz, bz + 0.03, a) - 0) * 0 + 0.012 * sm(bz + 0.02, bz + 0.05, a) * 0; y -= 0.022 * sm(HZ - 0.06, HZ - 0.035, a) * sm(bx0, bx0 + 0.1, x) * (1 - sm(bx1 - 0.1, bx1, x)); return y; };
      const seam = (x, z) => { const u = Math.abs(((x - XR) / 0.55) % 1 - 0.5); return race && (x > xd) && u > 0.485 ? 0.45 : 1; };
      sheet(yAt, (x, z) => mul(C0, seam(x, z) * (1 + 0.1 * (Math.floor((x - XR) / 0.55) & 1) - 0.5 * sm(xd, XR, x))), XR, XF, 0.022, 26, half); housings();
      for (const s of [-1, 1]) { corner(fx, s * fz, fr, inF - 0.09, true, fd); corner(rx, s * rz, rr, inR - 0.09, false, true); }
      // (the diffuser's strakes, the tray's quick fasteners, the plank down the middle)
      const st = ev ? 4 : 6; for (let i = 0; i < st; i++) { const z = (i / (st - 1) - 0.5) * 2 * Math.min(HZ * 0.72, inR + 0.02), n = 8; for (let k = 0; k < n; k++) { const xa = xd - (xd - XR) * k / n, xb = xd - (xd - XR) * (k + 1) / n, yb = F - 0.022, ya = yAt(xa, 0), yc = yAt(xb, 0), lo = (x) => Math.max(yb, yAt(x, 0) - 0.1) ; for (const s of [-1, 1]) { const w = [0, 0, s], zz = z + s * 0.005; tri([xa, ya, zz], [xb, yc, zz], [xb, lo(xb), zz], w, w, w, mul(C.carbon, 1.5)); tri([xa, ya, zz], [xb, lo(xb), zz], [xa, lo(xa), zz], w, w, w, mul(C.carbon, 1.5)); } } }
      const yb = F - 0.022; if (race) { for (let i = 0; XR + 0.55 * i < XF - 0.25; i++) { const x = XR + 0.55 * i + 0.03; if (x < xd + 0.05) continue; const h = half(x) - 0.07; for (let j = 0; j < 7; j++) bolt(x, yb, (j / 6 - 0.5) * 2 * h, 0.012); }
        box((zR1 + xf) / 2, yb - 0.004, 0, xf - zR1 + 0.35, 0.014, 0.24, [0.27, 0.22, 0.16]); for (const k of [0.06, 0.37, 0.67, 0.95]) geo(new T.CylinderGeometry(0.03, 0.03, 0.006, 16), at(zR1 - 0.15 + (xf - zR1 + 0.3) * k, yb - 0.013, 0), C.plate);
        // (the openings: the sump and the ribbed gearbox behind a mid engine, the sump and the shaft of a front one; ducts to the brakes)
        const xm = midEng ? rx + 0.1 : fx - 0.18, ey = Math.max(yb + 0.0, 0.1), w = 0.2; pan(xm - 0.33 * S, xm + 0.36 * S, -w - 0.03, w + 0.03, ey + 0.01, ey - 0.008, 0.015, C.line, C.line); pan(xm + 0.02, xm + 0.32 * S, -w * 0.75, w * 0.75, ey, ey - 0.032, 0.03, C.pan, mul(C.pan, 1.3)); rod([xm + 0.09, ey - 0.03, 0.07], [xm + 0.09, ey - 0.045, 0.07], 0.014, C.brass, null, 6);
        pan(xm - 0.3 * S, xm - 0.02, -w * 0.6, w * 0.6, ey, ey - 0.035, 0.03, C.alu, C.alu); for (let i = 0; i < 6; i++) box(xm - 0.27 * S + i * 0.042 * S, ey - 0.036, 0, 0.009, 0.014, w * 0.95, C.alu2);
        for (const s of [-1, 1]) { const x = zF0 - 0.33, z = s * HZ * 0.6; tri([x + 0.3, yb - 0.002, z], [x, yb - 0.002, z - 0.06], [x, yb - 0.002, z + 0.06], [0, -1, 0], [0, -1, 0], [0, -1, 0], [0.02, 0.02, 0.022]); }
        for (const t of TP) if (t[0] < xd) pipe([[Math.min(rx - 0.05, xd + 0.05), yAt(xd, 0) + 0.02, t[2] * 0.8], [(xd + t[0]) / 2, yAt((xd + t[0]) / 2, 0) - 0.015, t[2] * 0.95], [t[0] + 0.02, t[1], t[2]]], 0.028, C.pipe); jacks(yb - 0.004); return; }
      // (the battery: its case with ribs, its rim's bolts, the cooling pipes and the orange cable to the motors)
      pan(bx0, bx1, -bz, bz, yb + 0.004, yb - 0.045, 0.03, C.alu2, C.alu); const nr = 9; for (let i = 0; i <= nr; i++) box(bx0 + 0.06 + (bx1 - bx0 - 0.12) * i / nr, yb - 0.049, 0, 0.022, 0.01, bz * 2 - 0.12, C.alu2); for (const z of [-0.5, 0, 0.5]) box((bx0 + bx1) / 2, yb - 0.048, z * bz, bx1 - bx0 - 0.1, 0.008, 0.03, C.alu2);
      for (let i = 0; i <= 14; i++) for (const s of [-1, 1]) bolt(bx0 + (bx1 - bx0) * i / 14, yb - 0.005, s * (bz + 0.012), 0.009); jacks(yb - 0.026);
      const motor = (x, r, d) => { const y = Math.max(yb - 0.005, r - 0.17); for (const s of M.id === 'ev' ? [-1, 1] : [0]) { const z = s * 0.15; rod([x + d * 0.12, y + 0.1, z - 0.14], [x + d * 0.12, y + 0.1, z + 0.14], 0.115, C.alu, null, 22); for (let i = 0; i < 6; i++) rod([x + d * 0.12, y + 0.1, z - 0.12 + i * 0.046], [x + d * 0.12, y + 0.1, z - 0.112 + i * 0.046], 0.121, C.alu2, null, 22); } ball(x, y + 0.1, 0, 0.115, C.alu2, 1.1, 0.95, 0.75); box(x - d * 0.04, y + 0.02, 0, 0.07, 0.045, inR * 1.3, C.sub); };
      motor(rx, rr, -1); if (fd) motor(fx, fr, 1); for (const [a, b] of [[bx0, rx + 0.04], [bx1, fx - 0.04]]) for (const [z, c, r] of [[0.1, C.orange, 0.013], [0.135, C.orange, 0.013], [-0.12, C.rub, 0.015]]) pipe([[a, yb - 0.015, z * 1.6], [(a + b) / 2, yb - 0.028, z * 1.4], [b, yb + 0.01, z]], r, c);
    }

    function frameCar() {
      const buggy = M.id === 'pescenjak' || M.id === 'hrosc', lorry = M.cat === 'tovornjaki', top = F + (lorry ? 0.22 : 0.13), rail = clamp(HZ * (lorry ? 0.42 : 0.5), 0.3, 0.5), rh = lorry ? 0.2 : 0.11, ry = Math.max(F + 0.02, Math.max(fr, rr) * 0.98 + 0.04) , yr = lorry ? Math.max(F + 0.12, fr + 0.12) : ry, roof = yr + rh / 2 + 0.015;
      // (the body's floor over the frame, darker the deeper; its ribs)
      const yAt = (x, z) => roof + 0.014 * Math.pow(Math.max(0, Math.sin(x * 21)), 2) * sm(rail + 0.05, rail + 0.09, Math.abs(z)), colAt = (x, z) => mul(C.floor, 0.72); sheet(yAt, colAt, XR + 0.02, XF - 0.02, 0.05, 24, half);
      housings2(roof);
      for (const s of [-1, 1]) { box((XF + XR) / 2, yr, s * rail, XF - XR - 0.3, rh, 0.012, C.sub); for (const e of [-1, 1]) box((XF + XR) / 2, yr + e * (rh / 2 - 0.006), s * (rail - 0.032), XF - XR - 0.3, 0.012, 0.075, mul(C.sub, 1.25)); for (let x = XR + 0.3; x < XF - 0.25; x += 0.26) bolt(x, yr - rh / 2 + 0.002, s * (rail - 0.035), 0.012); }
      const nx = 6; for (let i = 0; i < nx; i++) box(XR + 0.22 + (XF - XR - 0.44) * i / (nx - 1), yr, 0, 0.07, rh * 0.62, rail * 2, C.sub);
      const rl = rear.filter(w => w.z > 0).map(w => w.x), rxs = rl.length ? rl : [rx], leaf = buggy ? 0 : lorry ? 5 : 3, side = fd ? 0.17 * S : 0, eng = midEng ? rx + (M.drive === 'RR' ? -0.42 : 0.5) * S : Math.min(XF - 0.45 * S, fx + (lorry ? 0.1 : 0.0)), ey = Math.max(yr - 0.17, Math.max(fr, rr) * (lorry ? 1.05 : 0.95));
      const xe = engAlong(eng, ey, M.drive === 'RR' ? -1 : 1, (lorry ? 0.8 : 0.58) * S);
      if (buggy || M.id === 'gozdar') { for (const s of [-1, 1]) corner(fx, s * fz, fr, Math.min(inF * 0.6, rail), true, fd); } else { if (fd) liveAxle(fx, fz, fr, side, leaf, yr, -1); else { const zo = fz - 0.1; box(fx, fr - 0.05, 0, 0.1, 0.09, zo * 1.7, C.iron); for (const s of [-1, 1]) { rod([fx, fr - 0.04, s * zo * 0.84], [fx, fr, s * zo], 0.05, C.iron); disc(fx, s * fz, fr); for (let i = 0; i < leaf; i++) { const h = 0.62 * S * (1 - i * 0.16), y = fr + 0.02 - i * 0.012 + 0.05; pipe([[fx - h, y + 0.08, s * rail], [fx, y, s * rail], [fx + h, y + 0.08, s * rail]], 0.012, i & 1 ? C.arm : C.iron, 14); } } }
        rod([fx - 0.17, fr - 0.02, -fz + 0.16], [fx - 0.17, fr - 0.02, fz - 0.16], 0.016, C.bolt); }
      if (buggy && midEng) for (const s of [-1, 1]) corner(rx, s * rz, rr, Math.min(inR * 0.6, rail), false, true); else for (const x of rxs) liveAxle(x, rz, rr, 0, leaf, yr, 1);
      if (!midEng) { const xt = clamp(xe - 0.32 * S, rxs[0] + 0.7, xe - 0.1); let from = xe; if (fd) { box(xt, ey + 0.07, side * 0.5, 0.3, 0.2, 0.24 + side, C.alu); for (let i = 0; i < 4; i++) box(xt - 0.09 + i * 0.06, ey - 0.032, side * 0.5, 0.012, 0.012, 0.22 + side, C.alu2); prop(fx - 0.24, fr + 0.01, xt + 0.14, ey + 0.06, side); from = xt - 0.14; }
        const X = rxs.slice().sort((a, b) => b - a); prop(from, ey + 0.08, X[0] + rr * 0.72, rr + 0.02); for (let i = 1; i < X.length; i++) prop(X[i - 1] - rr * 0.42, rr, X[i] + rr * 0.72, rr + 0.02); }
      // (the tank on one side, the air's bottles or the battery's box on the other, the exhaust along the frame)
      const a = zR1 + 0.1, b = zF0 - 0.1, bz0 = rail + 0.07, bz1 = HZ - 0.06; if (bz1 - bz0 > 0.12 && b - a > 0.4) { const m = (a + b) / 2, len = Math.min(1.1, (b - a) * 0.7); if (lorry) { const r = (bz1 - bz0) / 2; for (const d of [-1, 1]) { drum(m, yr - 0.02, d * (bz0 + r), len, r * 0.85, r, false, d > 0 ? C.shield : C.alu2); for (const k of [-0.3, 0.3]) box(m + k * len, yr - 0.02 - r * 0.86, d * (bz0 + r), 0.05, 0.012, r * 1.5, C.rub); } } else { tank(m - len / 2, m + len / 2, bz0, bz1, yr - 0.09); pan(m - len / 2, m + len / 2, -bz1, -bz0, yr + 0.02, yr - 0.06, 0.03, C.plate, C.plate); } }
      if (!buggy) { const z = -rail + 0.13, y = yr - rh * 0.2, xm = (a + b) / 2, tx = rxs[rxs.length - 1]; pipe([[eng - 0.1, ey + 0.12, -0.2], [eng - 0.4 * S, y - 0.03, z], [xm + 0.32, y - 0.03, z]], 0.034 * S, C.hot); drum(xm, y - 0.03, z, 0.62 * S, 0.075, 0.09, false, C.pipe); const t = TP[0] || [XR, yr, -0.4]; pipe([[xm - 0.3, y - 0.03, z], [rxs[0] + 0.25, y + 0.02, z], [rxs[0], y + 0.05, z], [tx - 0.35, y, z], [Math.max(t[0] + 0.03, XR + 0.03), yr - 0.03, -Math.abs(t[2])]], 0.032 * S, C.pipe, 30); }
      if (!lorry) { pan(fx + 0.12, XF - 0.08, -rail * 0.9, rail * 0.9, yr - 0.02, yr - 0.11, 0.05, C.plate, mul(C.plate, 1.15)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) bolt(fx + 0.22 + i * (XF - fx - 0.4) / 4, yr - 0.112, s * rail * 0.68, 0.013); }
    }
    function housings2(y) { for (const [a, b, inn] of zones) for (const s of [-1, 1]) { const zo = HZ, yt = y + 0.14, c = C.line, w = [0, 0, s], u = [0, -1, 0]; tri([a, y, s * inn], [b, y, s * inn], [b, yt, s * inn], w, w, w, c); tri([a, y, s * inn], [b, yt, s * inn], [a, yt, s * inn], w, w, w, c); tri([a, yt, s * inn], [b, yt, s * inn], [b, yt, s * zo], u, u, u, c); tri([a, yt, s * inn], [b, yt, s * zo], [a, yt, s * zo], u, u, u, c); } }

    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(g.P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(g.N, 3)); q.setAttribute('color', new T.Float32BufferAttribute(g.C, 3)); q.computeBoundingBox(); q.computeBoundingSphere(); q.userData.deli = deli; return q;
  }
  root.GarageDno = { build, kind };
})(typeof window !== 'undefined' ? window : globalThis);
