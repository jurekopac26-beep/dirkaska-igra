/* Vehicle 'merjasec' — MERJASEC V8: a modern four-door saloon with a big V8 and rear drive, made for drifting (invented; no real model).
   Signature features: 1) a long low four-door body, the B- and C-pillars black, the dark lower sides, 2) dark bolted-on overfenders on
   all four arches, 3) the power bulge on the long bonnet with two dark vents, 4) the wide grille, slim lamps and the splitter at the
   nose, 5) the ducktail on the boot lid's end, the slim lamps joined across the tail, four pipes in the dark diffuser. L 4.95 W 2.04
   H 1.40, wheelbase 2.90, overhangs F 1.03 R 1.03 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'merjasec', name: 'MERJASEC V8', cat: 'sportni', ord: 10, drive: 'FR',
    desc: 'Limuzina z V8 za drift: štiri vrata, široki blatniki, kratek rep in štirje izpuhi.',
    // the FR layer turned up for sliding, as the ŠAKAL D's (docs/novi-avti-2.md): a big slide for the same turn (tv), held long (out),
    // swung round by the power (pwr; under 300 W/kg its rear wheels may spin: spinK) and by a lift (liftP); a long heavy saloon: a little
    // slower to turn in (turn), more inertia (kI). The driving school's drift (tools/novi-avti-2/drift.js): Jezero 2208, Spa 502,
    // Bathurst 858 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 1680, a: 1.4, b: 1.5, kI: 1.2, kw: 470, redline: 7200, idle: 750, gears: [3.0, 2.1, 1.6, 1.28, 1.05, 0.88], final: 3.9, rw: 0.35, cDrag: 0.44, len: 4.95, wid: 2.04, steerMax: 0.78,
      tracK: 1.1, brakeK: 1.05, spinK: 0.4 },
    arc: { amax: 1.76, kv: 2.0, rmin: 4.3 },
    csp: { bx: 0.18, coast: -0.035, thr: 0.03, liftP: 0.18, pwr: 0.16, out: 1.5, turn: 1.0, w: 1.0, tv: 1.35 },
    stats: { power: 10, grip: 7, weight: 3, drift: 10 },
    price: 95000, pk: 'ppo', field: ['merjasec'],
    snd: { kind: 'v8', hz: 0.95, loud: 1.15 },
    expect: { t100: [3.05, 3.45], vmax: [235, 251], latG: [2.15, 2.25], d100: [21.9, 23.7] },   // (measured 3.25 / 243 / 2.20 / 22.8)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.4, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.6, y: 0.56 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.6, y: 0.56 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.66, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.66, y: 0.86 },
      },
      over: { trunk: { lx: -0.86, y: 0.98 }, quarterL: { h: 0.11 }, quarterR: { h: 0.11 }, mirrorL: { lx: 0.33 }, mirrorR: { lx: 0.33 } } },   // (the boot lid: the deck behind the rear glass; the quarters with their overfenders; the mirrors by the windscreen's foot)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's end, in the boot lid's part (in place of the
    // ducktail); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.34, w: 0.84, part: 'trunk' },
      zarometi: { x: 2.42, y0: 0.56, lean: 0, zc: 0.62, yc: 0.56, s: 0.36, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.40 / -1.50): one loft, the standard
    // regions split it into the parts. Seen from the chase camera: the ducktail and the lamp bar across the tail, the dark overfenders,
    // the four pipes, the long roof
    look: {
      budget: { outer: 1480, inner: 1500 }, budgetHi: { inner: 1500 },   // (outer: as js/avti-realizem.js gave it before this car had its own budget; its cabin: the dashboard with its dials and screen, the wheel, the buckets, the bench, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 4.95, wid: 2.04, roofY: 1.4,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.53, 0.86, 0.3, 0.82, 0.76, 0.92, 0.02, 'b', 0.11],    // the tail's face: the lamp bar along its top, the diffuser under it
          [-2.46, 0.93, 0.29, 0.86, 0.84, 0.98, 0.03, 'b', 0.1],         // the boot lid's end (under the ducktail)
          [-1.98, 0.97, 0.28, 0.88, 0.8, 1.0, 0.03, 'gr', 0.1],          // the rear glass's foot
          [-1.18, 0.98, 0.28, 0.92, 0.62, 1.37, 0.05, 'r', 0.1],         // the roof's rear edge
          [-0.3, 0.98, 0.28, 0.93, 0.62, 1.4, 0.05, 'r', 0.1],           // the roof's top
          [0.15, 0.98, 0.28, 0.92, 0.64, 1.37, 0.05, 'gf', 0.1],         // the windscreen's top
          [1.05, 0.99, 0.29, 0.88, 0.82, 0.95, 0.05, 'b', 0.1],          // its base (the cowl)
          [1.95, 0.99, 0.28, 0.82, 0.84, 0.88, 0.05, 'b', 0.09],         // the long bonnet over the front wheels
          [2.28, 0.94, 0.25, 0.72, 0.78, 0.78, 0.03, 'b', 0.08],         // the nose's top
          [2.42, 0.86, 0.23, 0.62, 0.7, 0.66, 0.02, 'b', 0.07]],         // the nose's face: the grille
        eye: { x: -0.4, y: 1.08 },
      },
      wheels: { style: 'deep', w: 0.28, wR: 0.3, rim: [0.18, 0.18, 0.2], gap: 0.03 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], RED = [0.62, 0.04, 0.06];
        // the shell: the paint; the glass (the windscreen, the side windows along the roof, the rear glass); the sills dark between the
        // arches, the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B-pillar and the C-pillar's foot black (four doors), the dark lower side, the start number on the rear doors
        DC.band([[-0.12, 0], [0.0, 0], [0.0, 1], [-0.12, 1]], B, null, 0.01);
        DC.band([[-1.2, 0], [-1.06, 0], [-1.06, 1], [-1.2, 1]], B, null, 0.01);
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.48], [XA + 0.03, 0.48]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          K.number(-0.62, 0.66, sd * 0.99, 0.3, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(0.42, 0.84, sd * 0.985, 0.13, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the dark bolted-on overfenders on all four arches
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.38, 0.47, sd * 0.92, sd * 1.02, DK);
        // the long bonnet: the power bulge with its two dark vents
        K.box(1.45, 0.86, 0, 0.9, 0.06, 0.54, 0, K.shade(P, 0.92));
        for (const sd of [-1, 1]) DC.top([[1.2, sd * 0.32], [1.7, sd * 0.32], [1.7, sd * 0.45], [1.2, sd * 0.45]], DK, 0.004);
        // the nose: the slim lamps (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi), the black band
        // between them
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.42, 0.56, sd * 0.62, 0.05, { shape: 'rect', w: 0.36, h: 0.055, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(2.425, 0.56, 0, 0.8, 0.035, B);
        // the front bumper: the wide grille, the splitter under it
        K.part('bumperF', () => {
          K.grille(2.423, 0.38, 0, 1.3, 0.24, { slats: 4 });
          K.box(2.34, 0.15, 0, 0.3, 0.025, 1.96, 0, DK);
        }, { hinge: [[2.3, 0.3, -0.8], [2.3, 0.3, 0.8]] });
        // the tail: the ducktail on the boot lid's end (the garage's wing in its place: K.deli, mounts.krilo), the slim lamps on the
        // corners (each a part of its own) joined by the red bar across the boot lid
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.34, 0.99, -2.55, 1.03, 0.03, -0.84, 0.84, P)));
        K.rect(-2.532, 0.86, 0, 1.0, 0.03, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.532, 0.86, sd * 0.68, 0.34, 0.09, B, { dir: '-x', part: tp }); K.tailLamp(-2.536, 0.86, sd * 0.68, 0.3, 0.06, { host: tp }); }
        // the rear bumper: the dark diffuser, four pipes
        K.part('bumperR', () => {
          K.box(-2.46, 0.15, 0, 0.14, 0.14, 1.4, 0, DK);
          for (const z of [-0.66, -0.52, 0.52, 0.66]) K.exhaust(-2.56, 0.27, z, 0.05, 0.2);
        }, { hinge: [[-2.4, 0.3, -0.8], [-2.4, 0.3, 0.8]] });
        // the black mirrors
        for (const sd of [-1, 1]) K.mirror(0.82, 1.0, sd * 1.0, { col: B });
        K.hinge('hood', [1.05, 0.96, -0.6], [1.05, 0.96, 0.6]);
        K.hinge('trunk', [-1.98, 0.99, -0.6], [-1.98, 0.99, 0.6]);
        K.hinge('doorL', [0.98, 0.42, -0.97], [0.98, 0.88, -0.97]); K.hinge('doorR', [0.98, 0.42, 0.97], [0.98, 0.88, 0.97]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off; nothing of it in the outer shell, the
        //      mounts or the parts): the cabin of a sports saloon on the KOLIBRI's level: the carpet and the drive tunnel, the dashboard
        //      with its two dials, the screen, the vents and the glovebox, the wheel, two buckets and the bench in tan leather with dark
        //      bolsters, the console with the short lever, the arm rest and the hand brake, the pedals, the doors' cards, the pillars'
        //      posts. Nothing higher than the old seats' backs (1.12 in front, 1.06 behind): the roof's room to cave in stays as it was ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], SEAT = [0.5, 0.31, 0.17], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], ALU = [0.5, 0.51, 0.54], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // a flat polygon facing out (its winding turned to the side out points to)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor, the drive tunnel up the middle (rear drive: a tall one)
          face([[-1.75, 0.315, 0.87], [0.95, 0.315, 0.87], [0.95, 0.315, -0.87], [-1.75, 0.315, -0.87]], CARP, [0, 1, 0], IN);
          K.box(0.1, 0.31, 0, 1.7, 0.145, 0.28, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees; the binnacle over the two dials on the driver's side (left:
          // their rims, the scales' ticks, the needles), the screen in the middle with the two vents and the heater's three knobs under
          // it, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[1.05, 0.88], [0.81, 0.845], [0.7, 0.82], [0.66, 0.74], [0.69, 0.6], [0.87, 0.56], [1.03, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.9, -0.16, 0.16, 0.9].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.42;
          K.box(0.75, 0.835, DZ, 0.16, 0.07, 0.38, 0, PL, PL, true, IN);
          for (const dz of [-0.075, 0.075]) { const z = DZ + dz, r = 0.055;
            K.discX(0.668, 0.79, z, r + 0.008, 10, ALU, -1, IN); K.discX(0.666, 0.79, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.6645, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.6645, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.6645, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.6645, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.664, 0.786, z - 0.003], [0.664, 0.794, z + 0.003], [0.664, 0.83, z + (dz < 0 ? 0.026 : -0.016)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.69, 0.6, 0, 0.06, 0.23, 0.32, 0, PL2, PL2, true, IN);
          face([[0.658, 0.755, -0.13], [0.658, 0.755, 0.13], [0.658, 0.825, 0.13], [0.658, 0.825, -0.13]], BLK, BK, IN);
          face([[0.656, 0.762, -0.12], [0.656, 0.762, 0.12], [0.656, 0.818, 0.12], [0.656, 0.818, -0.12]], [0.16, 0.34, 0.5], BK, IN);
          face([[0.6555, 0.772, -0.1], [0.6555, 0.772, -0.02], [0.6555, 0.808, -0.02], [0.6555, 0.808, -0.1]], [0.5, 0.72, 0.86], BK, IN);
          face([[0.6555, 0.772, 0.02], [0.6555, 0.772, 0.1], [0.6555, 0.782, 0.1], [0.6555, 0.782, 0.02]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.075, 0.075]) { face([[0.658, 0.69, dz - 0.055], [0.658, 0.69, dz + 0.055], [0.658, 0.735, dz + 0.055], [0.658, 0.735, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.704, 0.718]) face([[0.656, y, dz - 0.052], [0.656, y, dz + 0.052], [0.656, y + 0.004, dz + 0.052], [0.656, y + 0.004, dz - 0.052]], PL3, BK, IN); }
          for (const dz of [-0.08, 0, 0.08]) K.discX(0.658, 0.64, dz, 0.018, 8, ALU, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.667, 0.78, sd * 0.8, 0.042, 8, PL3, -1, IN); K.discX(0.665, 0.78, sd * 0.8, 0.032, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.678, 0.64, 0.22], [0.678, 0.64, 0.68], [0.668, 0.72, 0.68], [0.668, 0.72, 0.22]], PL2, BK, IN);
          face([[0.67, 0.7, 0.41], [0.67, 0.7, 0.49], [0.669, 0.708, 0.49], [0.669, 0.708, 0.41]], ALU, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.54, 0.93, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, ALU, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.048, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.72, 0.79, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: buckets, tan leather with dark bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.42, x0 = 0.03;
            K.box(x0, 0.36, z, 0.48, 0.11, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.43, z + s2 * 0.215, 0.46, 0.09, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.49, z - 0.19], [x0 - 0.25, 0.49, z + 0.19], [x0 - 0.39, 1.05, z + 0.17], [x0 - 0.39, 1.05, z - 0.17]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.52, z + s2 * 0.21], [x0 - 0.3, 0.54, z + s2 * 0.21], [x0 - 0.41, 0.96, z + s2 * 0.2], [x0 - 0.33, 0.96, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.38, 0.99, z - 0.11], [x0 - 0.38, 0.99, z + 0.11], [x0 - 0.4, 1.11, z + 0.1], [x0 - 0.4, 1.11, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in)
            K.bar([x0 - 0.34, 1.02, z + sd * 0.19], [x0 + 0.08, 0.5, z - sd * 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench between the wheel tubs (its cushion, its back, two headrests), the parcel shelf under the rear glass
          K.box(-0.98, 0.36, 0, 0.46, 0.13, 1.36, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.5, -0.68], [-1.2, 0.5, 0.68], [-1.32, 1.0, 0.66], [-1.32, 1.0, -0.66]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.31, 0.95, sd * 0.36 - 0.1], [-1.31, 0.95, sd * 0.36 + 0.1], [-1.33, 1.04, sd * 0.36 + 0.095], [-1.33, 1.04, sd * 0.36 - 0.095]], 0.06, SEAT2, IN);
          face([[-1.36, 0.9, 0.66], [-1.36, 0.9, -0.66], [-1.95, 0.89, -0.64], [-1.95, 0.89, 0.64]], PL, [0, 1, 0], IN);
          // the console on the tunnel: the short gear lever (its gaiter, the knob), the hand brake, the arm rest between the seats
          K.box(0.42, 0.455, 0, 0.46, 0.06, 0.26, 0, PL2, PL, true, IN);
          K.cyl([0.44, 0.515, 0], [0.44, 0.55, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.44, 0.53, 0], [0.42, 0.64, 0], 0.008, ALU, inn());
          K.box(0.418, 0.635, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.32, 0.52, 0.085], [0.17, 0.59, 0.085], 0.013, PL3, inn());
          K.box(-0.06, 0.455, 0, 0.36, 0.11, 0.22, 0, SEAT2, SEAT, true, IN);
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.85, 0.4, DZ + dz - 0.03], [0.85, 0.4, DZ + dz + 0.03], [0.87, 0.48, DZ + dz + 0.03], [0.87, 0.48, DZ + dz - 0.03]], ALU, [-0.9, 0.3, 0], IN);
          // the front doors' cards (inside each door, going with it): a tan insert, the arm rest with its switches, the pull, the speaker;
          // the rear doors' the same (with the side they are on)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.93, oo = { inner: true, host }, ob = { inner: true }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.46, 0.66, z, 0.98, 0.42, PL, Object.assign({ dir }, oo));
            K.rect(0.4, 0.71, z - sd * 0.002, 0.74, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.36, 0.58, z - sd * 0.03, 0.54, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.box(0.5, 0.63, z - sd * 0.03, 0.12, 0.008, 0.04, 0, BLK, BLK, true, oo);
            K.rect(0.72, 0.79, z - sd * 0.003, 0.09, 0.03, ALU, Object.assign({ dir }, oo));
            K.rect(0.74, 0.52, z - sd * 0.003, 0.16, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(-0.56, 0.66, z, 0.9, 0.42, PL, Object.assign({ dir }, ob));
            K.rect(-0.56, 0.71, z - sd * 0.002, 0.66, 0.12, SEAT, Object.assign({ dir }, ob));
            K.box(-0.6, 0.58, z - sd * 0.03, 0.46, 0.05, 0.06, 0, PL2, PL2, true, ob);
            K.rect(-0.3, 0.79, z - sd * 0.003, 0.09, 0.03, ALU, Object.assign({ dir }, ob));
            // the B- and the C-pillar's posts: a stripped shell's roof stands on them; inside the pillars as they lean in
            K.bar([-0.06, 0.9, sd * 0.93], [-0.06, 1.34, sd * 0.64], 0.035, PL, { n: 4, inner: true, part: 'body' });
            K.bar([-1.13, 0.9, sd * 0.93], [-1.2, 1.32, sd * 0.63], 0.04, PL, { n: 4, inner: true, part: 'body' }); } }
        K.engine(1.6, 0.34, 0, { l: 0.8, w: 0.62, h: 0.52 });
      },
    },
  });
})();
