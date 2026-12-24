/* Deli iz garaže, sklop 3 · skriti deli (načrt 2.6): filter_zraka, cip, turbo, akumulator, vzmeti, amortizerji, stabilizatorji,
   dim_gum (the contract: docs/deli.md). Loaded after js/deli.js, before the cars.
   Each is drawn where it really sits, in the inner block (the engine bay, the wheel arches): unseen while the car is
   whole (the inner block is drawn only once a part is off or a door open), so the garage's part alone (DELI.mesh) shows it as under a
   see-through bonnet or in a wheel arch. On the car only what it does shows: the power, the mass, the grip (js/deli.js DELI.effect,
   core.js applyDeli), the body lower on its springs (vzmeti: DELI.dress, js/deli/barve.js), the
   tyre smoke's colour (DELI.dim: render.js, the drift's smoke).
   mounts (look units): filter_zraka, akumulator, turbo, cip { x, y, z } where it sits (its foot's middle;
   akumulator back: true, x its foot's rear edge; turbo twin: [dz1, dz2] the twin snails' (13-16) places across, from z, ic: [x, y, z]
   the bigger intercooler's (8, 10, 15) foot's middle, none: in front of the turbo, to: [x, y, z] its pipe's end; filter_zraka, turbo out: the
   outer shell's part they are drawn in, a bare engine's); vzmeti, amortizerji,
   stabilizatorji, dim_gum {} (at the wheels: K.arches, K.hw; in: how far inboard of the hub the strut stands, top: its top's height;
   vzmeti seat: the coils' foot, a number or [front, rear] (K.rw + 0.04 if not given; a high body over low arms, GOZDAR's: on the arm, on the axle);
   stabilizatorji floor: the height of the floor under the bars, a number or [front, rear], K.rw - 0.06 if not given;
   stabilizatorji at: [[x, y, half], [x, y, half]] (front, rear) a kart's bars between the frame's tubes instead; filter_zraka to: [x, y, z] the intake's end,
   far: how far ahead of the place the cold air kit's cone (10) stands, 0.3 if not given;
   twin: [dz1, dz2] the twin cones' (7) places across, from z;
   vzmeti, amortizerji ends, stabilizatorji roll, hatch: the old bodies' parts in sight (below, js/deli/stara.js);
   dim_gum w: the rear tyre's width, its inner wall the band's place (none: look.wheels.w; MRAVLJA's wider rear tyres)) */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const IN0 = { inner: true, part: 'body' }; let IN = IN0;   // (IN: where the boxes and the drums go; outer below: a bare engine's in the outer shell)
  const BLK = [0.06, 0.06, 0.065], DK = [0.14, 0.14, 0.15], AL = [0.72, 0.73, 0.76], CHR = [0.86, 0.87, 0.9], CF = [0.09, 0.09, 0.1], RED = [0.8, 0.1, 0.08], BLU = [0.15, 0.35, 0.85],
    YEL = [0.95, 0.78, 0.1], GRN = [0.2, 0.6, 0.25], ORA = [0.95, 0.45, 0.08], GOLD = [0.85, 0.66, 0.24], WHT = [0.9, 0.9, 0.88], PUR = [0.55, 0.25, 0.8];
  const box = (K, x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || col, false, IN);
  const cyl = (K, a, b, r, col, o) => K.cyl(a, b, r, col, Object.assign({ n: K.hi ? 8 : 6 }, IN, o || {}));

  // ================================================================ filter_zraka: in its box, a cone on a pipe, a carbon airbox
  function filter_zraka(K, n, m) {
    const { x, y } = m, P = [WHT, RED, GRN, BLU][n - 1], to = m.to, far = m.far || 0.3;
    // a box w wide: its outer side where the stock drum's is (r 0.085: on the inner wing, not through it into the wheel well)
    const zb = (w) => Math.sign(m.z) * (Math.abs(m.z) + 0.08 - w / 2), z = m.z;
    // to: [x, y, z] where the intake ends on this engine (none: towards the engine's top, as ever): every option's duct ends there, the
    // panel filters' box (1-4) has one too; a box's pipe leaves its inner top edge level with the end (over what lies between), on a riser if the box is lower
    const pipe = (zc, h, w, r, col) => { const s = Math.sign(zc) || 1, zi = zc - s * (w / 2 - r), xs = x + 0.08;
      if (y + h < to[1]) cyl(K, [xs, y + h - 0.01, zi], [xs, to[1], zi], r, col); cyl(K, [xs, to[1], zi], to, r, col); };
    if (n <= 4) { box(K, x, y, zb(0.2), 0.24, 0.07, 0.2, DK); box(K, x, y + 0.07, zb(0.2), 0.2, 0.012, 0.16, P); if (to) pipe(zb(0.2), 0.082, 0.2, 0.03, DK); return; }   // (a panel in the stock box)
    const cone = (cx, cz, col, s) => { cyl(K, [cx + 0.04 * s, y + 0.1, cz], [cx - 0.1 * s, y + 0.1, cz], 0.075 * s, col, { r2: 0.055 * s, capB: CHR }); cyl(K, [cx + 0.04 * s, y + 0.1, cz], [cx + 0.14, y + 0.1, cz], 0.04, AL); };
    const duct = (cz, col, r, x0) => cyl(K, [x0 || x + 0.12, y + 0.1, cz], to || [x + 0.32, y + 0.12, z * 0.4], r || 0.035, col);   // (the intake: from the filter to the engine's top)
    switch (n) {
      case 5: cone(x, z, ORA, 1); duct(z, AL); break;
      case 6: cone(x, z, RED, 1); duct(z, AL); break;
      case 7: { const [d1, d2] = m.twin || [-0.06, 0.08], zm = m.twin ? z + (d1 + d2) / 2 : z + 0.01; cone(x, z + d1, RED, 0.8); cone(x, z + d2, RED, 0.8); box(K, x + 0.14, y + 0.055, zm, 0.05, 0.09, 0.26, AL); duct(zm, AL); break; }   // (both into one plenum)
      case 8: cone(x, z, BLU, 1); K.box(x - 0.03, y, z + 0.11, 0.24, 0.2, 0.01, 0, AL, AL, false, IN); duct(z, AL); break;
      case 9: case 10: if (n === 9 && m.out) cyl(K, [x + 0.05, y + 0.1, z], [x + 0.09, y + 0.1, z], 0.046, BLK);   // (in sight: the intake kit's rubber sleeve)
        cone(n === 10 ? x + far : x, z, n === 10 ? BLU : RED, 1); duct(z, n === 10 ? BLK : AL, 0, n === 10 && to ? x + far + 0.14 : 0); break;
      case 11: box(K, x, y, zb(0.2), 0.26, 0.12, 0.2, AL); if (to) pipe(zb(0.2), 0.12, 0.2, 0.035, AL); else cyl(K, [x + 0.13, y + 0.06, zb(0.2)], [x + 0.3, y + 0.08, z * 0.4], 0.035, AL); break;
      case 12: box(K, x, y, zb(0.24), 0.32, 0.15, 0.24, BLK); if (to) pipe(zb(0.24), 0.15, 0.24, 0.04, BLK); else cyl(K, [x + 0.16, y + 0.08, zb(0.24)], [x + 0.32, y + 0.08, z * 0.4], 0.04, BLK); break;
      case 13: cone(x, z, RED, 1); duct(z, CF, 0.04); break;
      case 14: case 15: case 16: { const zc = zb(0.22); box(K, x, y, zc, 0.3 + (n - 14) * 0.02, 0.14, 0.22, CF, [0.13, 0.13, 0.14]); if (to) pipe(zc, 0.14, 0.22, 0.04, CF); else cyl(K, [x + 0.15, y + 0.07, zc], [x + 0.32, y + 0.08, z * 0.4], 0.04, CF);
        if (n >= 15) K.box(x + 0.08, y + 0.14, zc, 0.1, 0.04, 0.12, 0, CF, BLK, false, IN);   // (its scoop)
        if (n === 16) box(K, x - 0.05, y + 0.14, zc, 0.08, 0.008, 0.18, RED); break; }
    }
  }
  // ================================================================ cip: the engine's control box on the bulkhead
  function cip(K, n, m) {
    const { x, y, z } = m, big = n >= 5, col = n <= 4 ? BLK : n <= 12 ? AL : n === 13 ? RED : n === 16 ? GOLD : DK;
    box(K, x, y, z, big ? 0.16 : 0.08, big ? 0.04 : 0.03, big ? 0.12 : 0.06, col, n === 16 ? GOLD : null);
    if (n === 3) box(K, x, y, z + 0.06, 0.08, 0.03, 0.06, BLK);   // (a piggyback box against it)
    if (n === 2 || n === 4) box(K, x - 0.02, y + 0.03, z, 0.012, 0.006, 0.012, n === 2 ? BLU : RED);   // (its light, its knob)
    if (n >= 10 && n <= 12) box(K, x, y + 0.04, z, 0.05, 0.006, 0.03, n === 11 ? GRN : BLU);
    cyl(K, [x + (big ? 0.08 : 0.04), y + 0.015, z], [x + 0.2, y + 0.04, z - 0.1], 0.01, BLK, { n: 4 });   // (its lead to the engine)
    if (n >= 14) for (const dz of [-0.03, 0, 0.03]) cyl(K, [x - 0.08, y + 0.02, z + dz], [x - 0.25, y - 0.05, z + dz * 2], 0.008, n === 14 ? RED : BLU, { n: 4 });   // (a new loom)
    // (in sight, m.out: each its own label, by its kind, and its plugs)
    if (m.out) { const top = y + (big ? 0.04 : 0.03), h = big ? 0.06 : 0.03; K.box(x + h * 0.6, top, z, 0.02, 0.004, h, 0, [WHT, YEL, GRN, ORA][(n - 1) >> 2], [WHT, YEL, GRN, ORA][(n - 1) >> 2], false, IN);
      for (let i = 0; i <= (n - 1) % 4; i++) box(K, x - h * 0.9, top, z + (i - 1.5) * h * 0.42, 0.018, 0.012, h * 0.24, DK); }
    if (n === 15) cyl(K, [x, y + 0.04, z + 0.05], [x, y + 0.14, z + 0.05], 0.004, BLK, { n: 4 });   // (the telemetry's aerial)
  }
  // ================================================================ turbo: the snail (the compressor and the turbine), the intercooler's pipe
  function turbo(K, n, m) {
    const { x, y, z } = m, s = 0.8 + n * 0.022, col = n <= 2 ? DK : n <= 6 ? AL : n <= 12 ? [0.55, 0.56, 0.6] : CHR, hot = [0.42, 0.24, 0.16];
    const snail = (cz, k) => { cyl(K, [x, y + 0.08 * k, cz - 0.05 * k], [x, y + 0.08 * k, cz], 0.07 * k, col, { capA: col, capB: DK }); cyl(K, [x, y + 0.08 * k, cz], [x, y + 0.08 * k, cz + 0.05 * k], 0.06 * k, hot); };
    const tw = m.twin || [-0.1, 0.12];   // (twin: the two snails' places across, from z: MIŠKA's side by side, in its narrow bay)
    if (n >= 13) { snail(z + tw[0], s * 0.85); snail(z + tw[1], s * 0.85); } else snail(z, s);
    cyl(K, [x, y + 0.08 * s, z - 0.06], m.to || [x - 0.15, y + 0.22, z - 0.2], 0.03, n >= 9 ? BLU : AL, { n: 6 });   // (to the intercooler; to: the pipe's end)
    if (n === 8 || n === 10 || n === 15) { const I = m.ic || [x + 0.06, y - 0.05, z]; box(K, I[0], I[1], I[2], 0.04, 0.16, 0.42, AL); }   // (a bigger intercooler in front of it; ic: its own place)
  }
  // ================================================================ akumulator: the battery, smaller and lighter
  function akumulator(K, n, m) {
    const { y } = m, k = 1 - (n - 1) * 0.035, col = [BLK, DK, DK, RED, BLU, YEL, YEL, ORA, RED, WHT, BLK, GRN, RED, WHT, CF, GOLD][n - 1];
    const x = m.back ? m.x + 0.1 * k : m.x;   // (back: its rear face at x, the battery ahead of it: on a floor falling forward its rear edge stays on it)
    const z = m.z + Math.sign(m.z) * 0.07 * (1 - k);   // (its outer side where the stock one's is: against the inner wing)
    box(K, x, y, z, 0.2 * k, 0.17 * k, 0.14 * k, col, n === 15 ? [0.13, 0.13, 0.14] : BLK);
    for (const dz of [-0.04, 0.04]) cyl(K, [x, y + 0.17 * k, z + dz * k], [x, y + 0.17 * k + 0.02, z + dz * k], 0.012, dz < 0 ? RED : BLK, { n: 4 });   // (its terminals)
  }
  // ================================================================ at the wheels: the springs, the dampers, the anti-roll bars, the tyres' smoke
  const wheels = (K, fn) => { for (const A of K.arches) for (const sd of [-1, 1]) fn(A.x, sd, A === K.arches[0]); };
  function vzmeti(K, n, m) {
    if (m.ends) return vzmetEnds(K, n, m);
    const low = DELI.effect('vzmeti', n).lower || 0, k = 3, col = [AL, RED, AL, AL, YEL, YEL, RED, PUR, BLU, BLU, BLU, GRN, RED, ORA, YEL, GOLD][n - 1], ti = m.in || 0.13, top = (m.top || 0.66) - low;
    wheels(K, (x, sd, front) => { const z = sd * (K.hw - ti), y0 = m.seat == null ? K.rw + 0.04 : [].concat(m.seat)[front ? 0 : [].concat(m.seat).length - 1], h = (top - y0) / (k * 2 - 1);   // (seat: the coils' foot on a low arm)
      for (let i = 0; i < k; i++) cyl(K, [x, y0 + i * 2 * h, z], [x, y0 + (i * 2 + 1) * h, z], 0.06, col, { capA: null, capB: null });   // (its coils: bands with gaps)
      cyl(K, [x, y0 - 0.01, z], [x, top, z], 0.036, DK, { n: 4, capA: null, capB: null }); });   // (the strut inside)
  }
  function amortizerji(K, n, m) {
    if (m.ends) return blazEnds(K, n, m);
    const col = [DK, YEL, YEL, RED, RED, BLU, BLU, GOLD, RED, BLU, ORA, GRN, GOLD, YEL, BLU, RED][n - 1], ti = (m.in || 0.13) + 0.005, top = m.top || 0.66;
    wheels(K, (x, sd) => { const z = sd * (K.hw - ti), y0 = K.rw + 0.02;
      cyl(K, [x, y0, z], [x, y0 + (top - y0) * 0.6, z], 0.032, col, { capA: null });
      cyl(K, [x, y0 + (top - y0) * 0.6, z], [x, top + 0.02, z], 0.012, CHR, { n: 4, capA: null, capB: null });
      if (n >= 6) box(K, x, top - 0.02, z, 0.06, 0.03, 0.06, n >= 13 ? GOLD : AL);   // (its top mount, adjustable)
      if (n === 10 || n >= 15) cyl(K, [x + 0.038, y0 + 0.08, z - sd * 0.038], [x + 0.038, y0 + 0.2, z - sd * 0.038], 0.022, col, { n: 5, capA: null, capB: AL }); });   // (a reservoir, against the body)
  }
  function stabilizatorji(K, n, m) {
    if (m.roll) return rollBars(K, n, m);
    const col = [BLK, BLK, RED, RED, BLU, BLU, YEL, YEL, RED, RED, BLU, BLU, GOLD, GOLD, AL, ORA][n - 1], r = 0.011 + Math.min(n, 12) * 0.0008, ti = (m.in || 0.13) + 0.06;
    const F = m.floor != null ? [].concat(m.floor) : [K.rw - 0.06];   // (the floor under it: the bar 3.5 cm above, in two clamps)
    const axle = (A, front) => { const fl = F[front ? 0 : F.length - 1], y = fl + 0.035, x = A.x + (front ? -0.12 : 0.12); K.bar([x, y, -(K.hw - ti)], [x, y, K.hw - ti], r, col, Object.assign({ n: K.hi ? 6 : 5 }, IN));
      for (const sd of [-1, 1]) { K.bar([x, y, sd * (K.hw - ti)], [A.x, y + 0.08, sd * (K.hw - ti)], r * 0.8, col, Object.assign({ n: 4 }, IN));   // (its arms forward to the wheel)
        box(K, x, fl - 0.006, sd * (K.hw - ti) * 0.55, 0.05, y - fl + r + 0.012, 0.035, DK); } };   // (a clamp on the floor)
    // at: [[x, y, half] front, [x, y, half] rear]: a frame without a floor or arms (a kart's): each bar across between the frame's tubes at x, its
    // middle y high, half long a side, a clamp at each end (a fourth number: the clamps' foot, standing on a floor; none: at the axles over the floor, as ever)
    const tube = (a) => { const [x, y, h, ft] = a; K.bar([x, y, -h], [x, y, h], r, col, Object.assign({ n: K.hi ? 6 : 5 }, IN));
      for (const sd of [-1, 1]) { const y0 = ft != null ? ft : y - r - 0.005; box(K, x, y0, sd * (h - 0.016), 0.03, y + r + 0.005 - y0, 0.03, DK); } };
    if (m.at) { if (n !== 2) tube(m.at[1]); if (n === 2 || n >= 5) tube(m.at[0]); return; }
    if (n !== 2) axle(K.arches[1], false);
    if (n === 2 || n >= 5) axle(K.arches[0], true);
  }
  function dim_gum(K, n, m) {
    const S = DIM[n] || DIM[1];
    for (const sd of [-1, 1]) { const A = K.arches[1], z = sd * (K.hw - (m.w ? m.w / 2 : K.wheels && K.wheels.w ? K.wheels.w / 2 : 0.09) - 0.012), c = S.c[sd < 0 || S.c.length < 2 ? 0 : 1];
      K.at(A.x, K.rw, z, () => { for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = (i + 1) / 12 * Math.PI * 2, r0 = K.rw * 0.72, r1 = K.rw * 0.9, P = (a, rr) => [A.x + Math.cos(a) * rr / K.sx, K.rw + Math.sin(a) * rr, z];
        const f = [P(a0, r0), P(a1, r0), P(a1, r1), P(a0, r1)]; K.face(sd < 0 ? f : f.slice().reverse(), S.c.length > 2 ? S.c[i % S.c.length] : c); } }, IN); }   // (the tyre's inner wall: its band in the smoke's colour)
  }
  // ---- the effect the car shows: the tyre smoke's colour ----
  // DELI.dim(n): the drift's tyre smoke: { c: colours, at(k, t) -> [r, g, b, alpha x, life x] } (k the wheel: 2 rear left, 3 rear right)
  const DIM = { 1: { c: [[0.9, 0.9, 0.92]], a: 1, l: 1 }, 2: { c: [[0.94, 0.94, 0.95]], a: 1.35, l: 1 }, 3: { c: [[0.9, 0.9, 0.92]], a: 1, l: 1.5 }, 4: { c: [[0.94, 0.94, 0.95]], a: 1.35, l: 1.5 },
    5: { c: [[0.35, 0.6, 1]] }, 6: { c: [[1, 0.28, 0.2]] }, 7: { c: [[1, 0.88, 0.25]] }, 8: { c: [[0.7, 0.4, 1]] }, 9: { c: [[0.35, 0.6, 1]], a: 1.35 }, 10: { c: [[0.4, 1, 0.35]] },
    11: { c: [[1, 0.6, 0.25]] }, 12: { c: [[1, 0.55, 0.8]] }, 13: { c: [[0.35, 0.6, 1], [1, 0.28, 0.2]] }, 14: { c: [[1, 0.3, 0.3], [1, 0.85, 0.3], [0.4, 1, 0.4], [0.35, 0.6, 1], [0.75, 0.4, 1]], rb: true },
    15: { c: [[0.94, 0.94, 0.95]], a: 1.6, l: 1.3 }, 16: { c: [[0.94, 0.94, 0.95]], a: 1.6, l: 1.7 } };
  DELI.dim = (n) => { const S = DIM[n] || DIM[1], a = S.a || 1.15, l = S.l || 1.15;
    return { c: S.c, at: (k, t) => { const c = S.rb ? S.c[Math.floor((t || 0) * 2.5) % S.c.length] : S.c[S.c.length > 1 && k % 2 ? 1 : 0]; return [c[0], c[1], c[2], a, l]; } }; };

  // ================================================================ in sight on the old bodies without a kit (js/deli/stara.js: the truck, the prototype, the single-seater)
  // ends: { front: [[x, y, z] foot, [x, y, z] top], rear: [...], r: 1 }: each corner's coilover between its two mounts (z: the right side's, the left one
  // mirrored), the damper's body on the lower half, the spring round its upper half, so each shows with the other fitted
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const corners = (m, fn) => { for (const k of ['front', 'rear']) if (m.ends[k]) for (const sd of [-1, 1]) { const [a, b] = m.ends[k].map(p => [p[0], p[1], p[2] * sd]); fn(a, b, sd, m.ends.r || 1); } };
  function vzmetEnds(K, n, m) {
    const col = [AL, RED, AL, AL, YEL, YEL, RED, PUR, BLU, BLU, BLU, GRN, RED, ORA, YEL, GOLD][n - 1], k = [5, 5, 4, 6, 5, 6, 4, 5, 4, 5, 6, 5, 6, 5, 4, 5][n - 1], q = K.hi ? 10 : 6, two = n >= 12;   // (two: a helper spring in silver over the main one)
    corners(m, (a, b, sd, r) => { const t0 = 0.46, st = (0.94 - t0) / (k * 2 - 1);
      cyl(K, a, b, 0.016 * r, DK, { n: 5, capA: null, capB: null });
      cyl(K, lerp(a, b, t0 - 0.03), lerp(a, b, t0), 0.058 * r, AL, { n: q });   // (its seat)
      for (let i = 0; i < k; i++) cyl(K, lerp(a, b, t0 + i * 2 * st), lerp(a, b, t0 + (i * 2 + 1) * st), 0.052 * r, two && i === k - 1 ? AL : col, { n: q }); });
  }
  function blazEnds(K, n, m) {
    const col = [DK, YEL, YEL, RED, RED, BLU, BLU, GOLD, RED, BLU, ORA, GRN, GOLD, YEL, BLU, RED][n - 1], q = K.hi ? 10 : 6;
    corners(m, (a, b, sd, r) => {
      cyl(K, lerp(a, b, 0.02), lerp(a, b, 0.42), 0.036 * r, col, { n: q, capB: AL }); cyl(K, lerp(a, b, 0.42), b, 0.014 * r, CHR, { n: 5, capA: null });
      if (n % 2 === 0) cyl(K, lerp(a, b, 0.3), lerp(a, b, 0.35), 0.041 * r, AL, { n: q });   // (its adjusting ring, the dearer ones' second one)
      if (n % 2 === 0 && n >= 9) cyl(K, lerp(a, b, 0.2), lerp(a, b, 0.25), 0.041 * r, AL, { n: q });
      cyl(K, lerp(a, b, 0.95), b, 0.03 * r, n >= 13 ? GOLD : AL, { n: q });   // (its top mount)
      if (n >= 6) { const o = (p) => [p[0] + 0.062 * r, p[1] + 0.012 * r, p[2]], top = n >= 11 ? 0.44 : 0.34; cyl(K, o(lerp(a, b, 0.06)), o(lerp(a, b, top)), 0.024 * r, n >= 13 ? AL : col, { n: 5, capA: null, capB: AL }); } });   // (its reservoir beside it)
  }
  // roll: [{ x, y, h, to: [x, y, z], c: z of the clamps, ft: their foot }, ...] (front, rear): the bar across at x, half h long, its arms to the links at to
  function rollBars(K, n, m) {
    const col = [BLK, BLK, RED, RED, BLU, BLU, YEL, YEL, RED, RED, BLU, BLU, GOLD, GOLD, AL, ORA][n - 1], k = m.r || 1, r = (0.014 + Math.min(n, 12) * 0.0009) * k;
    m.roll.forEach((B, i) => { if (!B || (m.roll.length > 1 && (i === 0 ? !(n === 2 || n >= 5) : n === 2))) return;
      cyl(K, [B.x, B.y, -B.h], [B.x, B.y, B.h], r, col);
      for (const sd of [-1, 1]) { cyl(K, [B.x, B.y, sd * B.h], [B.to[0], B.to[1], sd * B.to[2]], r * 0.75, n >= 9 ? AL : col, { n: 5 });
        if (n % 2 === 0) cyl(K, [B.x, B.y, sd * (B.h - 0.03 * k)], [B.x, B.y, sd * B.h], r * 1.5, AL);   // (adjustable: a collar at each end)
        if (B.c) box(K, B.x, B.ft, sd * B.c, 0.05 * k, B.y - B.ft + r + 0.006, 0.035 * k, AL); } });
  }
  // out: the mount's part of the outer shell (a car whose engine stands bare, no bay to hide it in: HROŠČ's flat four): the option drawn
  // in it, in sight on the whole car; none: in the inner block, as ever
  const outer = (b) => (K, n, m, M) => { if (!m.out) return b(K, n, m, M); IN = {}; try { K.part(m.out, () => { if (m.hatch) hatch(K, m.hatch); b(K, n, m, M); }); } finally { IN = IN0; } };
  // hatch: { x: [x0, x1], w: half width, z: its middle (both sides; one: that side alone), y0, y1: the skin at x0, x1 }: the body's service hatch open under the part (dark, a thin bright edge)
  const hatch = (K, H) => { const zc = H.z || 0, k = (H.y1 - H.y0) / (H.x[1] - H.x[0]), q = (e, up, col) => { const P = [[H.x[0] - e, H.y0 - k * e + up], [H.x[1] + e, H.y1 + k * e + up]]; for (const zs of H.z && !H.one ? [-1, 1] : [1]) K.face([[P[0][0], P[0][1], zs * zc - H.w - e], [P[0][0], P[0][1], zs * zc + H.w + e], [P[1][0], P[1][1], zs * zc + H.w + e], [P[1][0], P[1][1], zs * zc - H.w - e]], col); };
    q(0.012, 0.004, AL); q(0, 0.006, [0.05, 0.05, 0.055]); };
  for (const [id, b] of [['filter_zraka', filter_zraka], ['cip', cip], ['turbo', turbo], ['akumulator', akumulator], ['vzmeti', vzmeti], ['amortizerji', amortizerji], ['stabilizatorji', stabilizatorji], ['dim_gum', dim_gum]]) DELI.add(id, outer(b));
})();
