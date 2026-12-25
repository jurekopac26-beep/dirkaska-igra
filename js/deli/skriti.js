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
   twin: [dz1, dz2] the twin cones' (7) places across, from z;
   dim_gum w: the rear tyre's width, its inner wall the band's place (none: look.wheels.w; MRAVLJA's wider rear tyres)) */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const IN0 = { inner: true, part: 'body' }; let IN = IN0;   // (IN: where the boxes and the drums go; outer below: a bare engine's in the outer shell)
  const BLK = [0.06, 0.06, 0.065], DK = [0.14, 0.14, 0.15], AL = [0.72, 0.73, 0.76], CHR = [0.86, 0.87, 0.9], CF = [0.09, 0.09, 0.1], RED = [0.8, 0.1, 0.08], BLU = [0.15, 0.35, 0.85],
    YEL = [0.95, 0.78, 0.1], GRN = [0.2, 0.6, 0.25], ORA = [0.95, 0.45, 0.08], GOLD = [0.85, 0.66, 0.24], WHT = [0.9, 0.9, 0.88], PUR = [0.55, 0.25, 0.8];
  const box = (K, x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || col, false, IN);
  const cyl = (K, a, b, r, col, o) => K.cyl(a, b, r, col, Object.assign({ n: K.hi ? 8 : 6 }, IN, o || {}));

  // ================================================================ the three options the garage sells (docs/deli-stirje.md): each clearly bigger than the one
  // before it and of its own shape; the other numbers further down are the shelf's (js/garage3d.js) and old saves'
  // roof: how high a part may stand at (x, z), 3.5 cm under the main loft's top (a hull drawn after its engine bay: anything); fit: h, or as much of it as there is over the foot
  const roof = (K, x, z) => { try { return K.topY(x, z) - 0.035; } catch (e) { return 9; } };
  const fit = (K, x, y, z, l, w, h) => Math.max(h * 0.62, Math.min(h, ...[-1, 1].flatMap(a => [-1, 1].map(b => roof(K, x + a * l / 2, z + b * w / 2) - y))));
  // a box or a drum w wide whose outer side stays where the stock part's is (e from its middle), against the inner wing: it grows towards the engine
  const wing = (m, e, w) => (Math.sign(m.z) || 1) * (Math.abs(m.z) + e - w / 2);

  // ROOM: the cars whose bay leaves no room for the three options at the stock part's mount, or whose own part is a bigger one (a truck's battery, a filter on long
  // pipes): { car: { element: [along, up, across, size] } }, metres from the mount and a scale; every corner of all three then lies under the shell and out of the
  // wheel arches, each stands on something (measured: docs/deli-stirje.md). room(K, m, q): the kit's box and cyl through it, and the mount as they see it
  const SOLD = { filter_zraka: [1, 8, 16], cip: [1, 3, 16], turbo: [1, 12, 16], akumulator: [4, 9, 16] }, ROOM = DELI.room = {
    bizon: { filter_zraka: [-0.05, 0.052, 0, 1.29], akumulator: [0.16, 0, 0.1] }, blisk: { turbo: [-0.05, 0, 0, 0.92] }, cisterna: { turbo: [0, 0, -0.03] },
    gad: { akumulator: [0.05, 0.104, 0.03] }, gams: { filter_zraka: [-0.05, 0, -0.2, 1.04], turbo: [0, 0, 0, 1.22] }, gozdar: { akumulator: [0.16, 0.043, -0.2] },
    hrosc: { akumulator: [0, 0, 0.06] },
    hudournik: { filter_zraka: [-0.05, 0, -0.06], cip: [0.3, 0, 0, 1.2], turbo: [0, 0, -0.03, 0.83], akumulator: [-0.16, 0, 0.03, 1.15] },
    jelen: { filter_zraka: [0, 0.071, -0.03, 1.32] }, jezek: { akumulator: [-0.4, 0, -0.06, 1.03] },
    kamen: { filter_zraka: [0, 0, 0, 1.59], turbo: [0, 0, 0, 1.6], akumulator: [-0.4, 0, 0, 1.46] }, kolibri: { akumulator: [0, 0, -0.03] },
    kondor: { filter_zraka: [0, 0, 0, 1.05], cip: [-0.05, 0.076, -0.15, 1.2] },
    kozorog: { filter_zraka: [0, 0, -0.03, 1.14], turbo: [-0.05, 0, 0, 1.18], akumulator: [0, -0.121, 0.03] }, kuna: { turbo: [0, 0, 0, 1.18], akumulator: [0.1, 0, 0.03] },
    lev: { akumulator: [0, 0, -0.1] }, levk: { cip: [0.1, 0, 0.03, 1.03], akumulator: [-0.4, 0.432, -0.1] },
    levs: { turbo: [-0.05, 0, 0, 1.27], akumulator: [-0.6, 0.452, -0.06] },
    lisica: { filter_zraka: [0, 0.073, 0, 1.07], turbo: [-0.05, 0, 0, 1.56], akumulator: [0, 0.01, 0] },
    los4x4: { filter_zraka: [0.16, 0.082, 0, 1.5], cip: [0, -0.006, 0], akumulator: [-0.22, 0.097, 0.1, 1.2] },
    mamut: { filter_zraka: [0, 0.066, 0, 1.12], akumulator: [0, 0, 0, 1.27] }, medved: { turbo: [0, -0.03, -0.06], akumulator: [-0.1, 0.324, 0.03] },
    merjasec: { filter_zraka: [-0.1, 0, 0.06, 1.11], turbo: [0, 0.1, 0], akumulator: [0.16, 0, 0, 1.05] },
    miska: { filter_zraka: [0.05, 0, 0.06], cip: [-0.05, -0.1, 0], turbo: [0.05, 0, -0.1], akumulator: [-0.05, 0.104, 0.1] },
    modras: { filter_zraka: [0, 0, 0.06, 1.6], cip: [0, 0, -0.03, 1.39], turbo: [0, 0, -0.03, 1.6] }, mrmot: { turbo: [0, 0, 0, 1.25], akumulator: [0, 0.109, -0.06] },
    mrozdirka: { akumulator: [0, 0.078, 0.1, 1.13] }, nosorogmt: { filter_zraka: [0.1, 0.027, 0, 1.15], cip: [0.1, 0, 0.2], turbo: [0, 0, 0.03, 0.6] },
    osa: { filter_zraka: [0, 0, 0, 1.13], turbo: [0, 0, 0, 1.05], akumulator: [-0.16, 0, 0, 1.04] }, panter: { cip: [-0.05, 0, 0], akumulator: [0.1, 0, 0] },
    pkompaktni: { akumulator: [-0.1, 0, 0.03] }, predsednik: { akumulator: [-0.4, -0.039, 0] }, raketa: { akumulator: [-0.16, -0.009, -0.1] },
    ris: { turbo: [-0.22, 0, -0.03, 1.6], akumulator: [0.1, 0, 0] }, sakal: { cip: [0.05, 0, 0, 0.92], turbo: [-0.22, 0, 0, 1.6] }, skobec: { turbo: [0, 0, 0, 1.05] },
    skorpijon: { turbo: [0, -0.06, 0], akumulator: [-0.05, 0, 0] }, slonmt: { filter_zraka: [0.05, 0.027, -0.06, 1.25], akumulator: [0.1, 0, 0.03, 1.11] },
    sokol: { turbo: [-0.55, 0, 0, 1.52], akumulator: [-0.16, 0.038, 0] }, sovadirka: { akumulator: [0.05, 0, 0] },
    srsen: { filter_zraka: [0, 0, -0.06], cip: [0, 0, -0.35, 1.6], turbo: [-0.02, 0.032, -0.012], akumulator: [-0.4, 0.111, 0] },
    strelica: { turbo: [0.1, 0, -0.03, 0.76], akumulator: [-0.4, 0, -0.1] }, superkombi: { cip: [0, 0, 0, 1.15], turbo: [0, 0, -0.03], akumulator: [-0.1, 0, -0.06] },
    tiger: { filter_zraka: [0, 0, -0.03, 1.16] }, tornado: { filter_zraka: [0, 0.079, -0.06, 1.44], turbo: [0.05, 0, 0, 1.25] },
    tur: { filter_zraka: [0.16, 0, 0, 1.2], akumulator: [-0.1, 0.028, 0.1, 1.27] },
    vran: { filter_zraka: [0.05, -0.099, 0, 1.21], turbo: [0, 0, -0.03], akumulator: [-0.16, 0.008, 0.06] },
    zlatica: { turbo: [0, 0, 0, 1.15], akumulator: [0, -0.091, -0.03] },
    zmaj: { filter_zraka: [0, 0, -0.03, 1.11], turbo: [0, 0.078, -0.03, 1.41], akumulator: [-0.1, 0, -0.03] },
    zrcalni: { filter_zraka: [0, 0, 0, 1.6], turbo: [0, 0, 0, 1.6], akumulator: [0.05, 0, -0.03, 1.21] }
  };
  const room = (K, m, q) => { const k = q[3] || 1, o = [m.x + q[0], m.y + q[1], m.z + q[2]], go = (p) => o.map((c, j) => c + (p[j] - c) * k), un = (p) => p && o.map((c, j) => c + (p[j] - c) / k), P = Object.create(K);
    P.box = (x, y, z, l, h, w, ...r) => { const c = go([x, y, z]); return K.box(c[0], c[1], c[2], l * k, h * k, w * k, ...r); };
    P.cyl = (a, b, r, col, s) => K.cyl(go(a), go(b), r * k, col, s && s.r2 ? Object.assign({}, s, { r2: s.r2 * k }) : s);
    P.topY = (x, z) => o[1] + (K.topY(o[0] + (x - o[0]) * k, o[2] + (z - o[2]) * k) - o[1]) / k;
    return [P, Object.assign({}, m, { x: o[0], y: o[1], z: o[2], to: un(m.to), ic: un(m.ic), twin: m.twin && m.twin.map(v => v / k) })]; };

  function filter3(K, n, m) {   // 1: a taller box, its red panel's rim between the halves; 8: a big cone in an open heat-shield tray; 16: a stepped carbon airbox with its ram scoop
    const { x, y } = m, to = m.to, sg = Math.sign(m.z) || 1, l = n === 1 ? 0.3 : n === 8 ? 0.35 : 0.44, w = n === 1 ? 0.22 : n === 8 ? 0.245 : 0.28, z = wing(m, 0.08, w), h = fit(K, x, y, z, l, w, n === 1 ? 0.155 : n === 8 ? 0.215 : 0.25), r = n === 1 ? 0.032 : n === 8 ? 0.045 : 0.056;
    const zi = z - sg * (w / 2 - r - 0.004), xs = x + l / 2 - r - 0.01;   // (the intake: from the inner front corner, on a riser if the engine's end stands higher)
    const duct = (top, col) => { if (!to) { cyl(K, [x + l / 2 - 0.02, y + Math.max(r + 0.01, top - r - 0.015), z], [x + l / 2 + 0.17, y + 0.09, m.z * 0.4], r, col); return; }
      if (y + top < to[1]) cyl(K, [xs, y + top - 0.012, zi], [xs, to[1], zi], r, col); cyl(K, [xs, to[1], zi], to, r, col); };
    if (n === 1) { box(K, x, y, z, l - 0.02, h * 0.52, w - 0.015, DK); box(K, x, y + h * 0.52, z, l, 0.022, w, RED); box(K, x, y + h * 0.52 + 0.022, z, l - 0.04, h * 0.48 - 0.022, w - 0.03, BLK, DK); duct(h, DK); return; }
    if (n === 8) { const cy = y + h * 0.5, zf = z + sg * 0.012;
      box(K, x, y, z, l, 0.012, w, AL); box(K, x, y + 0.012, z - sg * (w / 2 - 0.006), l, h - 0.012, 0.012, AL); box(K, x - l / 2 + 0.006, y + 0.012, z, 0.012, h - 0.012, w - 0.024, AL);
      cyl(K, [x + 0.06, cy, zf], [x - 0.13, cy, zf], h * 0.44, BLU, { r2: h * 0.3, capB: CHR }); cyl(K, [x + 0.06, cy, zf], [x + 0.085, cy, zf], h * 0.46, CHR);
      cyl(K, [x + 0.085, cy, zf], to ? [xs, cy, zi] : [x + l / 2 + 0.17, y + 0.1, m.z * 0.4], r, AL); if (to) duct(h * 0.5, AL); return; }
    box(K, x, y, z, l, h * 0.5, w, CF, [0.13, 0.13, 0.14]); box(K, x - 0.02, y + h * 0.5, z, l - 0.1, h * 0.3, w - 0.06, CF, [0.13, 0.13, 0.14]); box(K, x, y + h * 0.5, z, l + 0.004, 0.012, w + 0.004, RED);
    box(K, x + 0.05, y + h * 0.8, z, 0.17, h * 0.2, w - 0.12, CF, BLK); box(K, x - 0.11, y + h * 0.8, z, 0.05, 0.008, w - 0.07, RED); duct(h * 0.5, CF);
  }
  function cip3(K, n, m) {   // 1: a plug-in box; 3: two boxes side by side on one plug; 16: a finned gold case with three round plugs and its own loom
    const { x, y, z } = m, lead = (x0, z0, r, col) => cyl(K, [x0, y + 0.018, z0], [x + 0.2, y + 0.04, z - 0.1 + (z0 - z) * 0.4], r, col, { n: 4 });
    if (n === 1) { box(K, x, y, z, 0.11, 0.036, 0.085, BLK); box(K, x - 0.01, y + 0.036, z, 0.06, 0.006, 0.05, BLU); box(K, x + 0.063, y + 0.006, z, 0.018, 0.024, 0.06, DK); lead(x + 0.07, z, 0.01, BLK); return; }
    if (n === 3) { for (const d of [-0.047, 0.047]) { box(K, x, y, z + d, 0.15, 0.048, 0.086, DK, [0.2, 0.2, 0.22]); box(K, x - 0.01, y + 0.048, z + d, 0.09, 0.007, 0.05, RED); lead(x + 0.09, z + d, 0.012, BLK); }
      box(K, x + 0.085, y + 0.008, z, 0.022, 0.03, 0.165, BLK); return; }
    box(K, x, y, z, 0.225, 0.046, 0.19, GOLD); for (let i = 0; i < 6; i++) box(K, x - 0.012, y + 0.046, z + (i - 2.5) * 0.032, 0.19, 0.024, 0.012, GOLD);   // (its cooling fins)
    [RED, BLU, GRN].forEach((c, i) => { const zz = z + (i - 1) * 0.058; cyl(K, [x + 0.112, y + 0.024, zz], [x + 0.14, y + 0.024, zz], 0.021, AL); lead(x + 0.135, zz, 0.013, c); cyl(K, [x - 0.11, y + 0.022, zz], [x - 0.27, y - 0.04, z + (i - 1) * 0.08], 0.011, c, { n: 4 }); });
  }
  function turbo3(K, n, m) {   // 1: a small snail; 12: one half as big again, with its wastegate and downpipe; 16: two of them over a wide intercooler
    const { x, y, z } = m, hot = [0.42, 0.24, 0.16], col = n === 1 ? DK : n === 12 ? [0.62, 0.63, 0.67] : CHR, to = m.to || [x - 0.15, y + 0.22, z - 0.2];
    const snail = (cz, k) => { const cy = y + 0.08 * k; cyl(K, [x, cy, cz - 0.05 * k], [x, cy, cz], 0.07 * k, col, { capA: col, capB: DK }); cyl(K, [x, cy, cz], [x, cy, cz + 0.05 * k], 0.06 * k, hot); cyl(K, [x, cy, cz - 0.085 * k], [x, cy, cz - 0.05 * k], 0.036 * k, n === 16 ? BLU : AL, { capA: BLK, capB: null }); };
    if (n === 1) { snail(z, 0.82); cyl(K, [x, y + 0.075, z - 0.05], to, 0.026, AL, { n: 6 }); return; }
    if (n === 12) { snail(z, 1.3); cyl(K, [x, y + 0.13, z - 0.07], to, 0.04, BLU, { n: 6 });
      cyl(K, [x - 0.05, y + 0.1, z + 0.05], [x - 0.15, y + 0.02, z + 0.07], 0.042, hot, { n: 6 }); cyl(K, [x + 0.075, y + 0.09, z + 0.01], [x + 0.075, y + 0.19, z + 0.01], 0.032, AL); return; }   // (its downpipe, its wastegate)
    const tw = m.twin || [-0.11, 0.13], I = m.ic || [x + 0.06, y - 0.05, z]; for (const d of tw) snail(z + d, 1.12);
    cyl(K, [x - 0.045, y + 0.09, z + tw[0]], [x - 0.045, y + 0.09, z + tw[1]], 0.036, hot, { n: 4 });   // (the manifold that joins them)
    cyl(K, [x, y + 0.11, z + tw[0] - 0.06], to, 0.042, BLU, { n: 6 }); cyl(K, [x, y + 0.13, z + tw[1] - 0.02], to, 0.036, BLU, { n: 6 });
    box(K, I[0], I[1], I[2], 0.05, 0.2, 0.46, AL); for (const d of [-1, 1]) box(K, I[0], I[1] - 0.004, I[2] + d * 0.235, 0.062, 0.208, 0.03, [0.5, 0.51, 0.54]);   // (the intercooler and its two end tanks)
    box(K, I[0], I[1] + 0.094, I[2], 0.056, 0.012, 0.44, DK);
  }
  function aku3(K, n, m) {   // 4: a bigger case under a strap; 9: on an aluminium tray, held by two rods and a bar; 16: a finned carbon case with its bus bars, isolator and handles
    const { y } = m, sg = Math.sign(m.z) || 1, l = n === 4 ? 0.25 : n === 9 ? 0.31 : 0.38, w = n === 4 ? 0.17 : n === 9 ? 0.205 : 0.245, x = m.back ? m.x + l / 2 : m.x, z = wing(m, 0.07, w);
    const h = fit(K, x, y, z, l, w, n === 4 ? 0.215 : n === 9 ? 0.25 : 0.285), post = (dx, dz, y0, r, c) => cyl(K, [x + dx, y0, z + dz], [x + dx, y + h, z + dz], r, c);
    if (n === 4) { box(K, x, y, z, l, h * 0.74, w, DK); box(K, x, y + h * 0.74, z, l + 0.008, h * 0.12, w + 0.006, RED, BLK); box(K, x + 0.02, y, z, 0.035, h * 0.89, w + 0.012, AL);
      for (const d of [-0.05, 0.05]) post(-0.085, d, y + h * 0.85, 0.016, d < 0 ? RED : BLK); return; }
    box(K, x, y, z, l + 0.012, 0.02, w + 0.006, AL);
    if (n === 9) { const t = y + 0.02, H = h - 0.02; box(K, x, t, z, l - 0.035, H * 0.72, w - 0.02, BLU, [0.1, 0.24, 0.6]); box(K, x, t + H * 0.72, z, l - 0.028, H * 0.1, w - 0.014, BLK);
      box(K, x + 0.03, t + H * 0.82, z, 0.03, 0.014, w + 0.004, AL); for (const d of [-1, 1]) cyl(K, [x + 0.03, t, z + d * (w / 2 - 0.004)], [x + 0.03, t + H * 0.82 + 0.02, z + d * (w / 2 - 0.004)], 0.007, CHR, { n: 4 });
      for (const d of [-0.06, 0.06]) { box(K, x - 0.09, t + H * 0.82, z + d, 0.05, H * 0.1, 0.045, d < 0 ? RED : DK); post(-0.09, d, t + H * 0.9, 0.017, CHR); } return; }
    const t = y + 0.02, H = h - 0.02; box(K, x, t, z, l - 0.03, H * 0.7, w - 0.03, CF, [0.13, 0.13, 0.14]); box(K, x, t + H * 0.7, z, l - 0.02, H * 0.1, w - 0.02, GOLD);
    for (let i = 0; i < 5; i++) box(K, x + (i - 2) * 0.066, t, z - sg * (w / 2 - 0.009), 0.014, H * 0.66, 0.016, GOLD);   // (its fins, on the engine's side)
    for (const d of [-0.07, 0.07]) { post(-0.13, d, t + H * 0.8, 0.02, CHR); box(K, x - 0.06, t + H * 0.8, z + d, 0.17, 0.014, 0.032, ORA); }   // (the bus bars)
    cyl(K, [x + 0.1, t + H * 0.8, z], [x + 0.1, y + h, z], 0.034, RED); box(K, x + 0.1, y + h - 0.004, z, 0.055, 0.012, 0.014, WHT);   // (the isolator)
    for (const d of [-1, 1]) cyl(K, [x - 0.1, t + H * 0.62, z + d * (w / 2 - 0.006)], [x + 0.1, t + H * 0.62, z + d * (w / 2 - 0.006)], 0.008, BLK, { n: 4 });   // (its handles)
  }
  // ================================================================ filter_zraka: in its box, a cone on a pipe, a carbon airbox
  function filter_zraka(K, n, m) {
    if (n === 1 || n === 8 || n === 16) return filter3(K, n, m);
    const { x, y } = m, P = [WHT, RED, GRN, BLU][n - 1], to = m.to;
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
      case 9: case 10: cone(n === 10 ? x + 0.3 : x, z, n === 10 ? BLU : RED, 1); duct(z, n === 10 ? BLK : AL, 0, n === 10 && to ? x + 0.44 : 0); break;
      case 11: box(K, x, y, zb(0.2), 0.26, 0.12, 0.2, AL); if (to) pipe(zb(0.2), 0.12, 0.2, 0.035, AL); else cyl(K, [x + 0.13, y + 0.06, zb(0.2)], [x + 0.3, y + 0.08, z * 0.4], 0.035, AL); break;
      case 12: box(K, x, y, zb(0.24), 0.32, 0.15, 0.24, BLK); if (to) pipe(zb(0.24), 0.15, 0.24, 0.04, BLK); else cyl(K, [x + 0.16, y + 0.08, zb(0.24)], [x + 0.32, y + 0.08, z * 0.4], 0.04, BLK); break;
      case 13: cone(x, z, RED, 1); duct(z, CF, 0.04); break;
      case 14: case 15: { const zc = zb(0.22); box(K, x, y, zc, 0.3 + (n - 14) * 0.02, 0.14, 0.22, CF, [0.13, 0.13, 0.14]); if (to) pipe(zc, 0.14, 0.22, 0.04, CF); else cyl(K, [x + 0.15, y + 0.07, zc], [x + 0.32, y + 0.08, z * 0.4], 0.04, CF);
        if (n === 15) K.box(x + 0.08, y + 0.14, zc, 0.1, 0.04, 0.12, 0, CF, BLK, false, IN);   // (its scoop)
        break; }
    }
  }
  // ================================================================ cip: the engine's control box on the bulkhead
  function cip(K, n, m) {
    if (n === 1 || n === 3 || n === 16) return cip3(K, n, m);
    const { x, y, z } = m, big = n >= 5, col = n <= 4 ? BLK : n <= 12 ? AL : n === 13 ? RED : DK;
    box(K, x, y, z, big ? 0.16 : 0.08, big ? 0.04 : 0.03, big ? 0.12 : 0.06, col);
    if (n === 2 || n === 4) box(K, x - 0.02, y + 0.03, z, 0.012, 0.006, 0.012, n === 2 ? BLU : RED);   // (its light, its knob)
    if (n >= 10 && n <= 12) box(K, x, y + 0.04, z, 0.05, 0.006, 0.03, n === 11 ? GRN : BLU);
    cyl(K, [x + (big ? 0.08 : 0.04), y + 0.015, z], [x + 0.2, y + 0.04, z - 0.1], 0.01, BLK, { n: 4 });   // (its lead to the engine)
    if (n >= 14) for (const dz of [-0.03, 0, 0.03]) cyl(K, [x - 0.08, y + 0.02, z + dz], [x - 0.25, y - 0.05, z + dz * 2], 0.008, n === 14 ? RED : BLU, { n: 4 });   // (a new loom)
    if (n === 15) cyl(K, [x, y + 0.04, z + 0.05], [x, y + 0.14, z + 0.05], 0.004, BLK, { n: 4 });   // (the telemetry's aerial)
  }
  // ================================================================ turbo: the snail (the compressor and the turbine), the intercooler's pipe
  function turbo(K, n, m) {
    if (n === 1 || n === 12 || n === 16) return turbo3(K, n, m);
    const { x, y, z } = m, s = 0.8 + n * 0.022, col = n <= 2 ? DK : n <= 6 ? AL : n <= 12 ? [0.55, 0.56, 0.6] : CHR, hot = [0.42, 0.24, 0.16];
    const snail = (cz, k) => { cyl(K, [x, y + 0.08 * k, cz - 0.05 * k], [x, y + 0.08 * k, cz], 0.07 * k, col, { capA: col, capB: DK }); cyl(K, [x, y + 0.08 * k, cz], [x, y + 0.08 * k, cz + 0.05 * k], 0.06 * k, hot); };
    const tw = m.twin || [-0.1, 0.12];   // (twin: the two snails' places across, from z: MIŠKA's side by side, in its narrow bay)
    if (n >= 13) { snail(z + tw[0], s * 0.85); snail(z + tw[1], s * 0.85); } else snail(z, s);
    cyl(K, [x, y + 0.08 * s, z - 0.06], m.to || [x - 0.15, y + 0.22, z - 0.2], 0.03, n >= 9 ? BLU : AL, { n: 6 });   // (to the intercooler; to: the pipe's end)
    if (n === 8 || n === 10 || n === 15) { const I = m.ic || [x + 0.06, y - 0.05, z]; box(K, I[0], I[1], I[2], 0.04, 0.16, 0.42, AL); }   // (a bigger intercooler in front of it; ic: its own place)
  }
  // ================================================================ akumulator: the battery: the dearer, the bigger its case (lighter all the same: lithium, carbon)
  function akumulator(K, n, m) {
    if (n === 4 || n === 9 || n === 16) return aku3(K, n, m);
    const { y } = m, k = 1 - (n - 1) * 0.035, col = [BLK, DK, DK, RED, BLU, YEL, YEL, ORA, RED, WHT, BLK, GRN, RED, WHT, CF, GOLD][n - 1];
    const x = m.back ? m.x + 0.1 * k : m.x;   // (back: its rear face at x, the battery ahead of it: on a floor falling forward its rear edge stays on it)
    const z = m.z + Math.sign(m.z) * 0.07 * (1 - k);   // (its outer side where the stock one's is: against the inner wing)
    box(K, x, y, z, 0.2 * k, 0.17 * k, 0.14 * k, col, n === 15 ? [0.13, 0.13, 0.14] : BLK);
    for (const dz of [-0.04, 0.04]) cyl(K, [x, y + 0.17 * k, z + dz * k], [x, y + 0.17 * k + 0.02, z + dz * k], 0.012, dz < 0 ? RED : BLK, { n: 4 });   // (its terminals)
  }
  // ================================================================ at the wheels: the springs, the dampers, the anti-roll bars, the tyres' smoke
  const wheels = (K, fn) => { for (const A of K.arches) for (const sd of [-1, 1]) fn(A.x, sd, A === K.arches[0]); };
  // (all four or six wheels of an element <= 300 triangles: `few` at six)
  // vzmeti: 1-4 a sport spring of three thin coils on the strut; 5-11 a progressive one: four coils, each fatter than the one above it, in a seat;
  // 12-16 a coilover: a fat main spring, its helper in another colour, the alloy collar between them on a thick threaded body
  const level = (n, a, b) => n < a ? 0 : n < b ? 1 : 2;
  function vzmeti(K, n, m) {
    const low = DELI.effect('vzmeti', n).lower || 0, q = level(n, 5, 12), col = [AL, RED, AL, RED, YEL, YEL, RED, PUR, BLU, BLU, BLU, GRN, RED, ORA, YEL, ORA][n - 1], ti = m.in || 0.13, top = (m.top || 0.66) - low, few = K.arches.length > 2;
    wheels(K, (x, sd, front) => { const y0 = m.seat == null ? K.rw + 0.04 : [].concat(m.seat)[front ? 0 : [].concat(m.seat).length - 1], H = top - y0;   // (seat: the coils' foot on a low arm)
      const at = (r) => sd * (K.hw - ti - (r - 0.06)), band = (t0, t1, r, c, N, cap = DK) => cyl(K, [x, y0 + t0 * H, at(r)], [x, y0 + t1 * H, at(r)], r, c, { n: N, capA: cap, capB: null });   // (a coil: a band closed below, on the strut; its outer side stays at the wheel, the rest grows inboard)
      if (q === 0) { for (const t of [0, 0.38, 0.76]) band(t, t + 0.2, 0.05, col, few ? 4 : 6); }
      else if (q === 1) for (let i = 0; i < (few ? 3 : 4); i++) band((few ? [0, 0.26, 0.6] : [0, 0.2, 0.44, 0.74])[i], (few ? [0.18, 0.48, 0.9] : [0.14, 0.36, 0.62, 0.95])[i], [0.076, 0.071, 0.066, 0.06][i], col, few ? 4 : 5);
      else { for (const t of few ? [0, 0.34] : [0, 0.23, 0.46]) band(t, t + (few ? 0.24 : 0.16), 0.092, col, few ? 4 : 5); band(0.77, 0.95, 0.07, BLU, 4, null);
        cyl(K, [x, y0 + 0.69 * H, at(0.092)], [x, y0 + 0.77 * H, at(0.092)], 0.084, AL, { n: 4, capA: null }); }   // (the collar the spring sits against)
      const r = [0.03, 0.036, 0.048][q], z = at([0.05, 0.066, 0.092][q]); cyl(K, [x, y0 - 0.01, z], [x, top, z], r, q > 1 ? GOLD : DK, { n: few ? 3 : 4, capA: null, capB: null }); });   // (the strut inside)
  }
  // amortizerji: 1-9 a sport damper; 10-15 a thicker one, a gas reservoir against it, a plate on top; 16 the biggest: a hose to a tall reservoir of its own, an adjuster
  function amortizerji(K, n, m) {
    const q = level(n, 10, 16), col = [DK, YEL, YEL, RED, RED, BLU, BLU, GOLD, RED, BLU, ORA, GRN, GOLD, YEL, BLU, GOLD][n - 1], ti = (m.in || 0.13) + 0.005, top = m.top || 0.66, r = [0.033, 0.043, 0.054][q], few = K.arches.length > 2, N = few ? 5 : 6;
    wheels(K, (x, sd) => { const z = sd * (K.hw - ti - (r - 0.033)), y0 = K.rw + 0.02, y1 = y0 + (top - y0) * [0.58, 0.62, 0.66][q], g = [0, 0.03, 0.038][q], d = (r + g) * (few ? 0.6 : Math.SQRT1_2);
      cyl(K, [x, y0, z], [x, y1, z], r, col, { n: N, capA: null });
      cyl(K, [x, y1, z], [x, top + 0.02, z], [0.012, 0.016, 0.022][q], CHR, { n: few ? 3 : 4, capA: null, capB: null });
      if (!q) return;
      box(K, x, top - [0, 0.02, 0.03][q], z, [0, 0.085, 0.12][q], [0, 0.03, 0.045][q], [0, 0.085, 0.12][q], q > 1 ? AL : DK);   // (its top mount)
      cyl(K, [x + d, Math.min(y0 + 0.06, y1 - 0.03), z - sd * d], [x + d, y0 + [0, 0.2, 0.27][q], z - sd * d], g, q > 1 ? RED : AL, { n: 5, capA: null });   // (its reservoir, against the body)
      if (q > 1 && !few) { cyl(K, [x, y0 + 0.02, z], [x, y0 + 0.05, z], r + 0.014, BLK, { n: 5, capA: null }); K.bar([x + d, y0 + 0.265, z - sd * d], [x, y1 + 0.03, z], 0.01, BLK, Object.assign({ n: 3 }, IN)); } });   // (the adjuster's ring; the hose)
  }
  // stabilizatorji: 1-4 a thin bar at the rear (2: at the front); 5-15 thicker ones on both axles; 16 the thickest: blade arms, wide alloy clamps, an adjuster in the middle
  function stabilizatorji(K, n, m) {
    const q = level(n, 5, 16), col = [BLK, BLK, RED, RED, BLU, BLU, YEL, YEL, BLU, RED, BLU, BLU, GOLD, GOLD, AL, ORA][n - 1], r = [0.013, 0.021, 0.031][q], ti = (m.in || 0.13) + 0.06, N = K.hi ? 6 : 5;
    const F = m.floor != null ? [].concat(m.floor) : [K.rw - 0.06];   // (the floor under it: the bar above it, in two clamps)
    const mid = (x, y) => { if (q > 1) cyl(K, [x, y, -0.05], [x, y, 0.05], r + 0.022, GOLD, { n: 6 }); };   // (the adjuster in the middle)
    const axle = (A, front) => { const fl = F[front ? 0 : F.length - 1], y = fl + r + 0.015, x = A.x + (front ? -0.12 : 0.12), zz = K.hw - ti; K.bar([x, y, -zz], [x, y, zz], r, col, Object.assign({ n: N }, IN)); mid(x, y);
      for (const sd of [-1, 1]) { const e = [A.x, y + 0.08, sd * zz]; if (q > 1) K.bar([x, y, sd * zz], e, 0.034, AL, Object.assign({ n: 4, r2: 0.02 }, IN)); else K.bar([x, y, sd * zz], e, r * 0.8, col, Object.assign({ n: 4 }, IN));   // (its arms forward to the wheel)
        if (q) cyl(K, e, [e[0], e[1] + 0.07 * q, e[2]], 0.009 + 0.003 * q, CHR, { n: 4, capA: null });   // (the drop links)
        box(K, x, fl - 0.006, sd * zz * 0.55, 0.045 + 0.018 * q, y - fl + r + 0.012, 0.03 + 0.016 * q, q > 1 ? AL : DK); } };   // (a clamp on the floor)
    // at: [[x, y, half] front, [x, y, half] rear]: a frame without a floor or arms (a kart's): each bar across between the frame's tubes at x, its
    // middle y high, half long a side, a clamp at each end (a fourth number: the clamps' foot, standing on a floor; none: at the axles over the floor, as ever)
    const tube = (a) => { const [x, y, h, ft] = a; K.bar([x, y, -h], [x, y, h], r, col, Object.assign({ n: N }, IN)); mid(x, y);
      for (const sd of [-1, 1]) { const y0 = ft != null ? ft : y - r - 0.005, w = 0.026 + 0.008 * q; box(K, x, y0, sd * (h - 0.016), w, y + r + 0.005 - y0, w, q > 1 ? AL : DK); } };
    if (m.at) { if (n !== 2) tube(m.at[1]); if (n === 2 || n >= 5) tube(m.at[0]); return; }
    if (n !== 2) axle(K.arches[1], false);
    if (n === 2 || n >= 5) axle(K.arches[0], true);
  }
  // dim_gum: the tyre's inner wall: a thin ring in the smoke's colour, a wide one, the whole wall in every colour
  function dim_gum(K, n, m) {
    const S = DIM[n] || DIM[1], [k0, k1] = S.c.length > 2 ? [0.58, 0.93] : (S.a || 0) > 1.3 ? [0.7, 0.9] : [0.79, 0.87];
    for (const sd of [-1, 1]) { const A = K.arches[1], z = sd * (K.hw - (m.w ? m.w / 2 : K.wheels && K.wheels.w ? K.wheels.w / 2 : 0.09) - 0.012), c = S.c[sd < 0 || S.c.length < 2 ? 0 : 1];
      K.at(A.x, K.rw, z, () => { for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = (i + 1) / 12 * Math.PI * 2, r0 = K.rw * k0, r1 = K.rw * k1, P = (a, rr) => [A.x + Math.cos(a) * rr / K.sx, K.rw + Math.sin(a) * rr, z];
        const f = [P(a0, r0), P(a1, r0), P(a1, r1), P(a0, r1)]; K.face(sd < 0 ? f : f.slice().reverse(), S.c.length > 2 ? S.c[i % S.c.length] : c); } }, IN); }
  }
  // ---- the effect the car shows: the tyre smoke's colour ----
  // DELI.dim(n): the drift's tyre smoke: { c: colours, at(k, t) -> [r, g, b, alpha x, life x] } (k the wheel: 2 rear left, 3 rear right)
  const DIM = { 1: { c: [[0.9, 0.9, 0.92]], a: 1, l: 1 }, 2: { c: [[0.94, 0.94, 0.95]], a: 1.35, l: 1 }, 3: { c: [[0.9, 0.9, 0.92]], a: 1, l: 1.5 }, 4: { c: [[0.94, 0.94, 0.95]], a: 1.35, l: 1.5 },
    5: { c: [[0.35, 0.6, 1]] }, 6: { c: [[1, 0.28, 0.2]], a: 1.4, l: 1.4 }, 7: { c: [[1, 0.88, 0.25]] }, 8: { c: [[0.7, 0.4, 1]] }, 9: { c: [[0.35, 0.6, 1]], a: 1.35 }, 10: { c: [[0.4, 1, 0.35]] },
    11: { c: [[1, 0.6, 0.25]] }, 12: { c: [[1, 0.55, 0.8]] }, 13: { c: [[0.35, 0.6, 1], [1, 0.28, 0.2]] }, 14: { c: [[1, 0.3, 0.3], [1, 0.85, 0.3], [0.4, 1, 0.4], [0.35, 0.6, 1], [0.75, 0.4, 1]], a: 1.6, l: 1.7, rb: true },
    15: { c: [[0.94, 0.94, 0.95]], a: 1.6, l: 1.3 }, 16: { c: [[0.94, 0.94, 0.95]], a: 1.6, l: 1.7 } };
  DELI.dim = (n) => { const S = DIM[n] || DIM[1], a = S.a || 1.15, l = S.l || 1.15;
    return { c: S.c, at: (k, t) => { const c = S.rb ? S.c[Math.floor((t || 0) * 2.5) % S.c.length] : S.c[S.c.length > 1 && k % 2 ? 1 : 0]; return [c[0], c[1], c[2], a, l]; } }; };

  // out: the mount's part of the outer shell (a car whose engine stands bare, no bay to hide it in: HROŠČ's flat four): the option drawn
  // in it, in sight on the whole car; none: in the inner block, as ever
  const outer = (b) => (K, n, m, M) => { if (!m.out) return b(K, n, m, M); IN = {}; try { K.part(m.out, () => b(K, n, m, M)); } finally { IN = IN0; } };
  // its place in the bay: ROOM's (room below), for the three options the garage sells
  const placed = (id, b) => (K, n, m, M) => { const q = M && (ROOM[M.id] || {})[id]; if (!q || !SOLD[id].includes(n)) return b(K, n, m, M); const [P, p] = room(K, m, q); return b(P, n, p, M); };
  for (const [id, b] of [['filter_zraka', filter_zraka], ['cip', cip], ['turbo', turbo], ['akumulator', akumulator], ['vzmeti', vzmeti], ['amortizerji', amortizerji], ['stabilizatorji', stabilizatorji], ['dim_gum', dim_gum]]) DELI.add(id, outer(SOLD[id] ? placed(id, b) : b));
})();
