/* Vehicle 'vidra' — VIDRA E: a big electric fastback with a motor on each axle, set up for sliding (invented; no real model). Signature
   features: 1) the glass roof from the windscreen to the rear glass, 2) the closed nose with a light bar across it, slim lamps on its
   corners, 3) the dark sills (the battery's) with a thin turquoise line over them, 4) the short ducktail, the light bar across the tail,
   the diffuser's turquoise fins, 5) the camera pods for mirrors. L 4.86 W 1.98 H 1.41, wheelbase 2.92, overhangs F 1.01 R 0.93 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'vidra', name: 'VIDRA E', cat: 'elektricni', ord: 4, drive: 'AWD',
    desc: 'Električni fastback z dvema motorjema za drift: steklena streha, svetlobna pasova.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the rear motor swings it round (pwr), a big slide for the turn (tv),
    // held long (out), a lift and the brakes help (liftP, bx); heavy, so a little lazier to turn in (kI). The driving school's drift
    // (tools/novi-avti-2/drift.js): Jezero 2207, Spa 449, Bathurst 839 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 2050, a: 1.42, b: 1.5, kI: 1.25, kw: 480, redline: 16000, idle: 0, gears: [1], final: 8.0, rw: 0.35, cDrag: 0.36, len: 4.86, wid: 1.98, steerMax: 0.72,
      ev: true, tracK: 1.0, spinK: 0.3 },
    arc: { amax: 1.84, kv: 2.1, rmin: 4.4 },
    csp: { bx: 0.15, coast: -0.05, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.35, turn: 1.0, w: 1.0, tv: 1.35 },
    stats: { power: 10, grip: 9, weight: 1, drift: 9 },
    price: 90000, pk: 'open', field: ['vidra'],
    snd: { kind: 'ev', hz: 0.9, loud: 0.9 },
    expect: { t100: [2.67, 3.07], vmax: [237, 253], latG: [2.3, 2.4], d100: [23.1, 24.9] },   // (measured 2.87 / 245 / 2.35 / 24.0)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.41, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.7, y: 0.64 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.7, y: 0.64 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.76, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.76, y: 0.86 },
      },
      over: { hood: { lx: 0.74, y: 0.83 }, trunk: { lx: -0.95, y: 0.97 } } },   // (the long bonnet to the closed nose; the boot lid: the short deck behind the rear glass)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's end, in the boot lid's part (in place of the
    // ducktail); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.36, w: 0.82, part: 'trunk' },
      zarometi: { x: 2.43, y0: 0.64, lean: 0, zc: 0.7, yc: 0.64, s: 0.24, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.42 / -1.50): one loft, the standard
    // regions split it into the parts (the long doors to the B-pillar). Seen from the chase camera: the glass roof, the light bar across
    // the tail, the turquoise fins
    look: {
      body: { len: 4.86, wid: 1.98, roofY: 1.41,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.43, 0.86, 0.3, 0.82, 0.74, 0.92, 0.02, 'b', 0.11],    // the tail's face: the light bar along its top, the diffuser under it
          [-2.33, 0.92, 0.29, 0.86, 0.8, 0.98, 0.03, 'b', 0.1],          // the boot lid's end (under the ducktail)
          [-2.05, 0.95, 0.28, 0.88, 0.74, 1.02, 0.03, 'gr', 0.1],        // the rear glass's foot
          [-0.75, 0.97, 0.28, 0.92, 0.62, 1.34, 0.05, 'r', 0.1],         // the glass roof from here
          [0.05, 0.97, 0.28, 0.92, 0.62, 1.36, 0.05, 'gf', 0.1],         // the windscreen's top
          [1.05, 0.97, 0.29, 0.86, 0.8, 0.93, 0.05, 'b', 0.1],           // its base (the cowl)
          [1.9, 0.97, 0.28, 0.8, 0.82, 0.84, 0.05, 'b', 0.09],           // the bonnet over the front wheels
          [2.28, 0.92, 0.25, 0.7, 0.76, 0.74, 0.03, 'b', 0.08],          // the nose's top
          [2.43, 0.84, 0.24, 0.6, 0.66, 0.62, 0.02, 'b', 0.07]],         // the closed nose: the light bar, the low intake
        eye: { x: -0.25, y: 1.1 },
        door: [1.0, -0.5],
      },
      wheels: { style: 'std', spokes: 5, w: 0.27, rim: [0.2, 0.21, 0.23], cap: [0.1, 0.1, 0.11], gap: 0.04 },
      budget: { inner: 1400 },   // (its cabin: the dashboard with its displays, the wheel, the seats, the console, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], TEAL = [0.06, 0.72, 0.74], LED = [0.95, 0.96, 1.0], RED = [0.62, 0.04, 0.06];
        // the shell: the paint; the glass (the windscreen, the side windows, the roof, the rear glass); the sills dark between the arches,
        // the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && e >= 2 && e <= 6) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B-pillar black; the dark sills (the battery's) and the thin turquoise line over them; the start number, the flush handles
        DC.band([[-0.62, 0], [-0.5, 0], [-0.5, 1], [-0.62, 1]], B, null, 0.01);
        DC.side([[-1.95, 0.32], [1.75, 0.32], [1.75, 0.44], [-1.95, 0.44]], DK, null, 0.006);
        DC.side([[-1.95, 0.45], [1.75, 0.45], [1.75, 0.47], [-1.95, 0.47]], TEAL, null, 0.007);
        for (const sd of [-1, 1]) {
          K.number(0.25, 0.66, sd * 0.975, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.3, 0.86, sd * 0.975, 0.14, 0.022, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the closed nose: the light bar across it, the slim lamps on its corners (each a part of its own; the garage's lamps in their
        // place: K.deli, mounts.zarometi); the front bumper: the low intake, the splitter
        K.rect(2.432, 0.64, 0, 1.0, 0.03, LED);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.43, 0.64, sd * 0.7, 0.04, { shape: 'rect', w: 0.24, h: 0.045, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(2.432, 0.36, 0, 1.2, 0.16, { slats: 2 });
          K.box(2.36, 0.17, 0, 0.26, 0.025, 1.8, 0, DK);
        }, { hinge: [[2.3, 0.3, -0.8], [2.3, 0.3, 0.8]] });
        // the tail: the short ducktail on the boot lid's end (the garage's wing in its place: K.deli, mounts.krilo), the light bar across
        // the boot lid, the lamps on the corners (each a part of its own)
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.26, 0.99, -2.45, 1.04, 0.02, -0.82, 0.82, P)));
        K.rect(-2.433, 0.86, 0, 1.3, 0.035, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.433, 0.86, sd * 0.76, 0.24, 0.07, B, { dir: '-x', part: tp }); K.tailLamp(-2.435, 0.86, sd * 0.76, 0.2, 0.05, { host: tp }); }
        // the rear bumper: the diffuser with its turquoise fins
        K.part('bumperR', () => {
          K.box(-2.38, 0.16, 0, 0.12, 0.14, 1.5, 0, DK);
          for (const z of [-0.45, -0.15, 0.15, 0.45]) K.box(-2.42, 0.16, z, 0.16, 0.13, 0.02, 0, TEAL);
        }, { hinge: [[-2.3, 0.3, -0.8], [-2.3, 0.3, 0.8]] });
        // the camera pods for mirrors
        for (const sd of [-1, 1]) K.mirror(0.72, 0.98, sd * 0.97, { col: B, w: 0.1, h: 0.06 });
        K.hinge('hood', [1.05, 0.96, -0.6], [1.05, 0.96, 0.6]);
        K.hinge('trunk', [-2.05, 1.02, -0.6], [-2.05, 1.02, 0.6]);
        K.hinge('doorL', [1.0, 0.42, -0.95], [1.0, 0.88, -0.95]); K.hinge('doorR', [1.0, 0.42, 0.95], [1.0, 0.88, 0.95]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin, a block of its own (nothing
        //      of the shell, the crash or the mounts in it); the front motor in the bay. No interior mirror, nothing hung from the roof
        //      and no seat higher than the old seats' backs (1.10 front, 1.0 rear): the roof's room to cave in (crash.test.mjs) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.13, 0.13, 0.14], PL2 = [0.2, 0.2, 0.21], PL3 = [0.3, 0.3, 0.32], MET = [0.58, 0.59, 0.62];
          const SEAT = [0.56, 0.55, 0.53], SEATT = [0.36, 0.37, 0.39], SEAT2 = [0.17, 0.17, 0.18], CARP = [0.1, 0.1, 0.11], BLK = [0.04, 0.04, 0.045], SCR = [0.05, 0.09, 0.13], WH = [0.9, 0.93, 0.95];
          const BK = [-1, 0, 0], UP = [0, 1, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.4;   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          // a flat polygon facing out (its winding turned to the side out points to); a quad facing back at x: y0..y1, z0..z1
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const back = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);
          // the carpet over the floor (between the arches), the bulkhead under the dashboard, a mat in each front footwell
          K.face([[-1.1, 0.3, 0.84], [0.98, 0.3, 0.84], [0.98, 0.3, -0.84], [-1.1, 0.3, -0.84]], CARP, IN);
          back(0.98, 0.3, 0.68, -0.84, 0.84, CARP);
          for (const sd of [-1, 1]) face([[0.25, 0.303, sd * 0.2], [0.9, 0.303, sd * 0.2], [0.9, 0.303, sd * 0.72], [0.25, 0.303, sd * 0.72]], PL2, UP, IN);
          // the dashboard: one low skin across, its face falling to the knees; the vent's slit and the turquoise light line along it
          const prof = (z) => [[1.02, 0.9], [0.7, 0.895], [0.6, 0.87], [0.57, 0.8], [0.6, 0.68], [0.78, 0.62], [1.0, 0.66]].map(([x, y]) => [x, y, z]);
          K.skin([-0.9, -0.3, 0.3, 0.9].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          face([[0.584, 0.85, -0.86], [0.584, 0.85, 0.86], [0.575, 0.828, 0.86], [0.575, 0.828, -0.86]], BLK, BK, IN);
          face([[0.567, 0.806, -0.88], [0.567, 0.806, 0.88], [0.567, 0.797, 0.88], [0.567, 0.797, -0.88]], TEAL, BK, IN);
          // the driver's display behind the wheel: two round dials on it (their lit rims, the scales' ticks, the needles), the speed's
          // figure as a lit block between them, the battery's bar under it
          K.box(0.625, 0.875, DZ, 0.06, 0.1, 0.36, 0, PL, PL, true, IN);
          back(0.593, 0.885, 0.967, DZ - 0.17, DZ + 0.17, SCR);
          for (const dz of [-0.105, 0.105]) { const z = DZ + dz, r = 0.031, y = 0.926;
            K.discX(0.5915, y, z, r + 0.005, 10, dz < 0 ? TEAL : WH, -1, IN); K.discX(0.59, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.589, y + sn * r * 0.68, z + c * r * 0.68 - sn * 0.0025], [0.589, y + sn * r * 0.68, z + c * r * 0.68 + sn * 0.0025], [0.589, y + sn * r * 0.94 + c * 0.0025, z + c * r * 0.94], [0.589, y + sn * r * 0.94 - c * 0.0025, z + c * r * 0.94]], WH, BK, IN); }
            face([[0.5885, y - 0.003, z - 0.0025], [0.5885, y + 0.003, z + 0.0025], [0.5885, y + 0.022, z + (dz < 0 ? 0.016 : -0.012)]], dz < 0 ? WH : [0.95, 0.5, 0.12], BK, IN); }
          back(0.59, 0.925, 0.95, DZ - 0.022, DZ + 0.022, WH);
          back(0.59, 0.9, 0.908, DZ - 0.045, DZ + 0.045, [0.16, 0.2, 0.24]); back(0.589, 0.9, 0.908, DZ - 0.045, DZ + 0.02, [0.25, 0.8, 0.45]);
          // the wide screen in the middle, standing off the dashboard: the map with its route, three tiles, the row of keys along its foot
          K.box(0.555, 0.775, 0.02, 0.022, 0.215, 0.42, 0, BLK, BLK, false, IN);
          back(0.5425, 0.79, 0.975, -0.175, 0.215, SCR);
          back(0.5415, 0.828, 0.965, -0.165, 0.07, [0.1, 0.3, 0.33]);
          face([[0.5405, 0.84, -0.14], [0.5405, 0.846, -0.146], [0.5405, 0.953, 0.04], [0.5405, 0.947, 0.046]], WH, BK, IN);
          face([[0.54, 0.943, 0.033], [0.54, 0.957, 0.033], [0.54, 0.95, 0.053]], [0.95, 0.5, 0.12], BK, IN);
          for (let i = 0; i < 3; i++) back(0.5415, 0.828 + i * 0.047, 0.866 + i * 0.047, 0.085, 0.205, [[0.2, 0.42, 0.72], [0.85, 0.55, 0.15], [0.26, 0.66, 0.4]][i]);
          for (let i = 0; i < 6; i++) back(0.5415, 0.798, 0.816, -0.16 + i * 0.066, -0.125 + i * 0.066, i === 2 ? TEAL : PL3);
          for (const sd of [-1, 1]) { K.discX(0.5725, 0.76, sd * 0.78, 0.04, 8, PL3, -1, IN); K.discX(0.571, 0.76, sd * 0.78, 0.03, 8, BLK, -1, IN); }   // (the round vents at the ends)
          face([[0.585, 0.7, 0.3], [0.585, 0.7, 0.72], [0.572, 0.79, 0.72], [0.572, 0.79, 0.3]], PL2, BK, IN);   // (the glovebox's lid, its catch)
          face([[0.5735, 0.775, 0.47], [0.5735, 0.775, 0.55], [0.5725, 0.783, 0.55], [0.5725, 0.783, 0.47]], MET, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub with its pad,
          // the keys on the two side spokes, the stalks, the column
          { const C = [0.36, 0.9, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, a < 0 ? MET : PL2, inn());
            for (const a of [0, Math.PI]) K.bar(at(a, 0.075, -0.004), at(a, 0.115, -0.004), 0.013, a ? TEAL : PL3, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capA: PL2 }));
            for (const sd of [-1, 1]) K.bar(at(0, 0, 0.06), at(sd > 0 ? 0 : Math.PI, 0.2, 0.05), 0.008, PL3, inn({ n: 3 }));
            K.cyl(at(0, 0, 0.02), [0.6, 0.74, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: light upholstery, dark bolsters, the head rest one with the back, a turquoise line down the back; the belts
          // across, their buckles by the console
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.2;
            K.box(x0, 0.31, z, 0.5, 0.13, 0.44, 0, SEAT2, SEATT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.41, z + s2 * 0.225, 0.46, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.27, 0.47, z - 0.2], [x0 - 0.27, 0.47, z + 0.2], [x0 - 0.41, 0.98, z + 0.17], [x0 - 0.41, 0.98, z - 0.17]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.24, 0.5, z + s2 * 0.22], [x0 - 0.32, 0.52, z + s2 * 0.22], [x0 - 0.43, 0.94, z + s2 * 0.2], [x0 - 0.35, 0.94, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.395, 0.95, z - 0.13], [x0 - 0.395, 0.95, z + 0.13], [x0 - 0.43, 1.085, z + 0.1], [x0 - 0.43, 1.085, z - 0.1]], 0.08, SEAT2, IN);
            face([[x0 - 0.228, 0.5, z - 0.02], [x0 - 0.228, 0.5, z + 0.02], [x0 - 0.354, 0.96, z + 0.02], [x0 - 0.354, 0.96, z - 0.02]], TEAL, [1, 0.3, 0], IN);
            K.bar([x0 - 0.36, 1.02, z + sd * 0.19], [x0 + 0.06, 0.5, z - sd * 0.15], 0.012, [0.34, 0.34, 0.36], inn({ n: 3 }));
            K.box(x0 - 0.1, 0.42, z - sd * 0.255, 0.03, 0.07, 0.02, 0, PL2, [0.75, 0.12, 0.1], true, IN); }
          // the rear bench (its cushion, its back with the arm rest folded up in the middle, two head rests), the shelf under the rear glass
          K.box(-1.12, 0.31, 0, 0.5, 0.13, 1.36, 0, SEAT2, SEATT, true, IN);
          K.plate([[-1.35, 0.46, -0.68], [-1.35, 0.46, 0.68], [-1.48, 0.95, 0.66], [-1.48, 0.95, -0.66]], 0.09, SEAT, IN);
          face([[-1.316, 0.5, -0.11], [-1.316, 0.5, 0.11], [-1.411, 0.86, 0.11], [-1.411, 0.86, -0.11]], SEAT2, [1, 0.3, 0], IN);
          for (const sd of [-1, 1]) K.plate([[-1.465, 0.9, sd * 0.38 - 0.1], [-1.465, 0.9, sd * 0.38 + 0.1], [-1.49, 0.995, sd * 0.38 + 0.09], [-1.49, 0.995, sd * 0.38 - 0.09]], 0.06, SEAT2, IN);
          K.face([[-1.52, 0.95, 0.7], [-1.52, 0.95, -0.7], [-2.0, 0.965, -0.66], [-2.0, 0.965, 0.66]], PL, IN);
          // the console between the seats: the drive selector (its plate, the short lever, the knob), the two cup holders, the phone's
          // tray, the arm rest's lid; its bridge up to the dashboard
          K.box(0.1, 0.3, 0, 1.1, 0.17, 0.22, 0, PL2, PL, true, IN);
          K.plate([[0.63, 0.46, -0.1], [0.63, 0.46, 0.1], [0.61, 0.72, 0.09], [0.61, 0.72, -0.09]], 0.05, PL2, IN);
          K.box(-0.26, 0.47, 0, 0.36, 0.05, 0.2, 0, SEAT2, SEATT, true, IN);
          face([[0.26, 0.472, -0.05], [0.4, 0.472, -0.05], [0.4, 0.472, 0.05], [0.26, 0.472, 0.05]], BLK, UP, IN);
          K.cyl([0.34, 0.47, 0], [0.34, 0.485, 0], 0.03, MET, inn({ n: 6, capA: null }));
          K.bar([0.34, 0.48, 0], [0.32, 0.56, 0], 0.01, MET, inn());
          K.box(0.317, 0.55, 0, 0.05, 0.035, 0.045, 0, PL, TEAL, true, IN);
          for (const dz of [-0.048, 0.048]) K.cyl([0.12, 0.462, dz], [0.12, 0.476, dz], 0.036, PL3, inn({ n: 8, capA: null, capB: BLK }));
          face([[0.46, 0.472, -0.07], [0.6, 0.472, -0.07], [0.6, 0.472, 0.07], [0.46, 0.472, 0.07]], [0.07, 0.07, 0.075], UP, IN);
          face([[0.49, 0.4725, -0.04], [0.57, 0.4725, -0.04], [0.57, 0.4725, 0.04], [0.49, 0.4725, 0.04]], PL3, UP, IN);
          // the pedals: the accelerator, the wide brake, the foot rest by the door
          for (const [dz, w, y0, y1] of [[0.13, 0.05, 0.33, 0.47], [-0.01, 0.11, 0.4, 0.47], [-0.31, 0.09, 0.32, 0.5]])
            face([[0.88, y0, DZ + dz - w / 2], [0.88, y0, DZ + dz + w / 2], [0.88 + (y1 - y0) * 0.35, y1, DZ + dz + w / 2], [0.88 + (y1 - y0) * 0.35, y1, DZ + dz - w / 2]], dz < -0.2 ? PL3 : MET, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a light insert, the light line under it, the arm rest with the window's
          // keys, the pull, the speaker, the pocket
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.91, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', rc = (x, y, dz, w, h, col) => K.rect(x, y, z - sd * dz, w, h, col, Object.assign({ dir }, oo));
            rc(0.25, 0.62, 0, 1.4, 0.46, PL);
            rc(0.2, 0.74, 0.002, 1.1, 0.13, SEAT);
            rc(0.2, 0.668, 0.002, 1.1, 0.008, TEAL);
            K.box(0.15, 0.58, z - sd * 0.035, 0.7, 0.05, 0.07, 0, PL2, PL2, true, oo);
            for (let i = 0; i < 2; i++) K.rect(0.36 + i * 0.05, 0.6305, z - sd * 0.04, 0.03, 0.03, PL3, Object.assign({ dir: 'y' }, oo));
            rc(0.6, 0.77, 0.003, 0.1, 0.028, MET);
            rc(0.7, 0.47, 0.003, 0.16, 0.13, BLK);
            rc(0.05, 0.45, 0.003, 0.7, 0.07, PL2);
            K.bar([-0.2, 0.7, z - sd * 0.004], [-0.14, 0.64, z - sd * 0.05], 0.009, PL3, { n: 3, inner: true, host }); } }
        K.engine(1.6, 0.34, 0, { l: 0.5, w: 0.7, h: 0.4 });
      },
    },
  });
})();
