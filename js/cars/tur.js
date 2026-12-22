/* Vehicle 'tur' — TUR 6x6: an off-road double-cab pickup on six wheels, all six driven, set up for sliding (invented; no real model).
   Signature features: 1) the third axle under the long open bed (the tandem: the middle and the rear wheels), 2) the steel bumper with
   the bull bar, the winch and the big grille between round lamps, 3) the snorkel up the right pillar, the light bar over the windscreen,
   the roof rack, 4) the sports bar behind the cab and the spare wheel lying in the bed, 5) the dark flares over all six wheels. L 6.00
   W 2.20 H 2.15, the axles at +2.00 / -0.95 / -2.30 (m). The physics has two axles (the front one and the rear-most: a, b); the middle
   one is the look's (look.wheels.mid: its wheels turn with the rear ones), all six driven as the game's AWD (docs/novi-avti-2.md). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'tur', name: 'TUR 6x6', cat: 'teren', ord: 6, drive: 'AWD',
    desc: 'Terenski poltovornjak na šestih gnanih kolesih: snorkel, svetlobni pas, dolg keson.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the power swings the long tail round (pwr), a big slide for the turn
    // (tv), held long (out); tall, soft and heavy: slow to turn in (turn, kI), loose on dirt and grass (loose), a soft landing (landV).
    // The driving school's drift (tools/novi-avti-2/drift.js): Jezero 1985, Spa 489, Bathurst 717 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 3300, a: 2.0, b: 2.3, kI: 1.5, kw: 640, redline: 6000, idle: 700, gears: [3.4, 2.2, 1.55, 1.2, 0.98, 0.82], final: 4.6, rw: 0.47, cDrag: 0.66, len: 6.0, wid: 2.2, steerMax: 0.66,
      tracK: 0.85, brakeK: 0.85, spinK: 0.5, loose: 1.2, looseDrag: 0.45, landV: 18, landK: 0.55, sway: 1.7 },
    arc: { amax: 1.66, kv: 1.85, rmin: 6.4 },
    csp: { bx: 0.14, coast: -0.04, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.35, turn: 0.85, w: 0.95, tv: 1.55 },
    stats: { power: 10, grip: 5, weight: 1, drift: 10 },
    price: 80000, pk: 'open', field: ['tur'], fieldN: 9, fill: ['medved', 'pescenjak'],   // (a bigger race: 9 of its own through the field, the rest these two off-roaders of its pace (3.46 s / 190 and 4.08 s / 187 km/h): 99 of its own would not fit the phone's budget)
    snd: { kind: 'v8', hz: 0.8, loud: 1.3 },
    expect: { t100: [3.27, 3.67], vmax: [180, 196], latG: [1.97, 2.07], d100: [26.2, 28.0] },   // (measured 3.47 / 188 / 2.02 / 27.1)
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the truck's set (the bumpers, the doors, the mirrors) and the pickup's own: the hood, the front fenders, the tailgate, each lamp
    parts: { set: 'truck', ht: 2.15, y0: 0.6,
      extra: {
        hood: { lx: 0.73 },
        fenderL: { lz: -0.95, f: 0.42, h: 0.13 },
        fenderR: { lz: 0.95, f: 0.42, h: 0.13 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.0, lz: 0, f: 0.5 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: -0.67, y: 1.12 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: 0.67, y: 1.12 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: -0.85, y: 1.1 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: 0.85, y: 1.1 },
      },
      over: { doorL: { lx: 0.25 }, doorR: { lx: 0.25 }, mirrorL: { lx: 0.44 }, mirrorR: { lx: 0.44 } } },   // (the cab's doors and mirrors ahead of the middle)
    // where the garage's parts go (js/deli.js, look units): the head lamps where the round lamps are, in the lamps' parts; the rims on its
    // six wheels (no wing: the bed is open, the cab's roof carries the rack)
    mounts: {
      zarometi: { x: 2.955, y0: 1.12, lean: 0, zc: 0.74, yc: 1.12, s: 0.22, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the front axle at 2.00, the rear-most at -2.30, the
    // middle one at -0.95): one loft from the tailgate to the nose: the bed (its top open), the cab's back wall with its window, the roof,
    // the windscreen, the long hood, the nose; the regions cut it into the front doors (their glass with them), the fenders and the hood;
    // the end caps into the tailgate over the rear valance and the nose over the front bumper
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the engine bay's small details, the end of build)
      budget: { inner: 1700 }, budgetHi: { outer: 3600, inner: 2150 },   // (the cabin and the engine bay together: the inner block over a big vehicle's 1200; Visoki outer: the stock shell 1838 and its underside 1150, their most with one of the garage's parts 3552, zarometi 4; drawn only once a door or the bonnet opens or a part is off)
      body: { len: 6.0, wid: 2.2, roofY: 2.15,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-3.05, 1.02, 0.74, 1.3, 1.0, 1.38, 0.01, 'b', 0.12],    // the tailgate's face
          [-2.99, 1.05, 0.72, 1.34, 1.03, 1.42, 0.01, 'b', 0.12],       // the bed's end (open on top from here)
          [-0.72, 1.05, 0.72, 1.36, 1.03, 1.44, 0.01, 'gr', 0.12],      // the bed's front (the headboard); its segment: the cab's back wall
          [-0.68, 1.05, 0.72, 1.38, 0.92, 2.1, 0.03, 'r', 0.1],         // the roof's back edge
          [0.78, 1.05, 0.72, 1.38, 0.92, 2.12, 0.03, 'gf', 0.1],        // the windscreen's top
          [1.55, 1.06, 0.72, 1.34, 0.98, 1.52, 0.03, 'b', 0.12],        // its base (the cowl)
          [2.8, 1.05, 0.72, 1.3, 0.98, 1.46, 0.03, 'b', 0.12],          // the long hood's front
          [2.92, 1.0, 0.76, 1.22, 0.94, 1.38, 0.02, 'b', 0.12],
          [2.95, 0.96, 0.8, 1.14, 0.9, 1.3, 0.01, 'b', 0.1]],           // the nose: the grille between the round lamps
        eye: { x: 0.2, y: 1.78 },
      },
      wheels: { style: 'knob', w: 0.36, rim: [0.16, 0.16, 0.17], cap: [0.2, 0.2, 0.21], gap: 0.08, mid: -0.95 },   // (mid: 1.35 m ahead of the rear axle: the garage lift's pad stands 15 cm off the rubber of both tandem axles between them)
      regions: [
        { part: 'doorL', x: [0.08, 1.45], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [0.08, 1.45], bands: ['side', 'window'], side: 'R' },
        { part: 'fenderL', x: [1.55, 2.92], bands: ['tuck', 'side', 'window'], side: 'L' }, { part: 'fenderR', x: [1.55, 2.92], bands: ['tuck', 'side', 'window'], side: 'R' },
        { part: 'hood', x: [1.55, 2.92], bands: ['edge', 'crown'] }],
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], LED = [0.95, 0.96, 1.0], ST = [0.3, 0.3, 0.32];
        // the shell: the paint; the bed open on top (segment 1), the cab's back wall (2) with its window, the roof (3), the windscreen (4);
        // the side windows along the roof; the lower edge dark
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return DK;
          if (k === 1 && e >= 3 && e <= 5) return null;
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P, colLow: DK, cut: 0.95, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.78, low: 'bumperR', high: 'tailgate' } } });
        const DC = L.decal;
        // the B-pillar, the dark cladding under the doors, the start number and the handles on the front doors
        DC.band([[0.02, 0], [0.14, 0], [0.14, 1], [0.02, 1]], B, null, 0.01);
        DC.side([[-0.6, 0.76], [1.42, 0.76], [1.42, 0.92], [-0.6, 0.92]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          const door = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          K.number(0.8, 1.06, sd * 1.06, 0.36, { dir: f, host: door });
          K.rect(0.3, 1.3, sd * 1.058, 0.16, 0.035, B, { dir: f, host: door });
          K.hinge(door, [1.45, 0.8, sd * 1.05], [1.45, 1.36, sd * 1.05]);
        }
        // the dark flares over all six wheels, the mud flaps behind the last ones, the steps under the doors
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.56, 0.64, sd * 1.0, sd * 1.1, DK);
        for (const sd of [-1, 1]) {
          K.box(-2.82, 0.12, sd * 0.98, 0.02, 0.46, 0.3, 0, DK, null, true, { part: 'body' });
          K.box(0.4, 0.58, sd * 1.02, 1.4, 0.05, 0.16, 0, DK, null, false, { part: 'body' });
        }
        // the nose: the big grille, the round lamps (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi)
        K.grille(2.955, 1.08, 0, 1.0, 0.3, { slats: 4 });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.955, 1.12, sd * 0.74, 0.11, { ring: DK, host: sd < 0 ? 'headL' : 'headR' }); });
        // the steel bumper with the bull bar and the winch
        K.part('bumperF', () => {
          K.box(2.92, 0.62, 0, 0.2, 0.22, 2.0, 0, DK);
          for (const sd of [-1, 1]) K.bar([3.0, 0.84, sd * 0.78], [3.0, 1.3, sd * 0.6], 0.04, DK, { n: 6 });
          K.bar([3.0, 1.3, -0.6], [3.0, 1.3, 0.6], 0.04, DK, { n: 6 });
          K.box(2.98, 0.66, 0, 0.12, 0.12, 0.5, 0, ST);
        }, { hinge: [[2.85, 0.7, -0.9], [2.85, 0.7, 0.9]] });
        // the snorkel up the right pillar, the light bar over the windscreen, the roof rack's rails
        K.cyl([1.5, 1.32, 1.08], [0.9, 2.05, 1.06], 0.07, DK, { n: 8, part: 'body' });
        K.box(0.62, 2.13, 0, 0.12, 0.08, 1.5, 0, DK);
        K.rect(0.682, 2.17, 0, 1.4, 0.05, LED);
        for (const sd of [-1, 1]) K.bar([-0.55, 2.16, sd * 0.78], [0.5, 2.16, sd * 0.78], 0.02, DK, { n: 5 });
        // the bed: the sports bar behind the cab, the spare wheel lying in it
        for (const sd of [-1, 1]) K.bar([-0.9, 1.44, sd * 0.98], [-0.9, 1.95, sd * 0.86], 0.045, DK, { n: 6 });
        K.bar([-0.9, 1.95, -0.86], [-0.9, 1.95, 0.86], 0.045, DK, { n: 6 });
        K.tyre(-1.9, 1.02, 0, { axis: 'y' });
        // the tail: the lamps on the bed's corners (each a part of its own, in its black surround), the rear bumper with its step
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-3.053, 1.1, sd * 0.9, 0.18, 0.36, B, { dir: '-x', part: tp }); K.tailLamp(-3.056, 1.1, sd * 0.9, 0.12, 0.3, { host: tp }); }
        K.part('bumperR', () => K.box(-3.02, 0.6, 0, 0.18, 0.16, 2.0, 0, DK), { hinge: [[-2.95, 0.68, -0.9], [-2.95, 0.68, 0.9]] });
        // the big black mirrors on the doors
        for (const sd of [-1, 1]) K.mirror(1.32, 1.64, sd * 1.14, { col: DK, w: 0.18, h: 0.24 });
        K.hinge('hood', [1.55, 1.5, -0.7], [1.55, 1.5, 0.7]);
        K.hinge('tailgate', [-3.02, 0.76, -0.8], [-3.02, 0.76, 0.8]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin (the driver's place left); the
        //      V8 in the bay. Nothing stands higher than the old plain seats' backs did (front 1.60, the bench 1.52) and nothing hangs
        //      from the roof: the roof's room to cave in is measured from what is under it (crash.test.mjs's roof field) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], SEAT = [0.44, 0.29, 0.15], SEAT2 = [0.13, 0.12, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], DZ = -0.45, inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the floor: the rubber covering, a ribbed mat in each front footwell, the tunnel up the middle
          K.face([[-0.66, 0.757, 0.98], [1.5, 0.757, 0.98], [1.5, 0.757, -0.98], [-0.66, 0.757, -0.98]], CARP, IN);
          for (const sd of [-1, 1]) K.face([[0.66, 0.762, sd * 0.45 + 0.24], [1.3, 0.762, sd * 0.45 + 0.24], [1.3, 0.762, sd * 0.45 - 0.24], [0.66, 0.762, sd * 0.45 - 0.24]], PL2, IN);
          K.box(0.42, 0.755, 0, 1.96, 0.12, 0.34, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face upright over the knees, its top under the cowl's; the binnacle over the two big
          // dials on the driver's side (their rims, the scales' ticks, the needles), the centre stack (the vents, the radio with its lit
          // display and knobs, the heater's three knobs, the row of switches for the locks), the round vents at the ends, the glovebox's
          // lid with the passenger's grab handle over it
          const prof = (z) => [[1.52, 1.46], [1.24, 1.43], [1.09, 1.39], [1.07, 1.22], [1.12, 1.04], [1.3, 0.98], [1.5, 1.06]].map(([x, y]) => [x, y, z]);
          K.skin([-0.98, -0.2, 0.2, 0.98].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          K.box(1.16, 1.385, DZ, 0.22, 0.065, 0.46, 0, PL, PL, true, IN);
          for (const dz of [-0.1, 0.1]) { const z = DZ + dz, r = 0.062, y = 1.305;
            K.discX(1.064, y, z, r + 0.01, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(1.062, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[1.0605, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.004], [1.0605, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.004], [1.0605, y + sn * r * 0.95 + c * 0.004, z + c * r * 0.95], [1.0605, y + sn * r * 0.95 - c * 0.004, z + c * r * 0.95]], WH, BK, IN); }
            face([[1.06, y - 0.005, z - 0.004], [1.06, y + 0.005, z + 0.004], [1.06, y + 0.046, z + (dz < 0 ? 0.03 : -0.02)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(1.085, 1.0, 0, 0.06, 0.385, 0.4, 0, PL2, PL2, true, IN);
          for (const dz of [-0.1, 0.1]) { face([[1.053, 1.3, dz - 0.075], [1.053, 1.3, dz + 0.075], [1.053, 1.36, dz + 0.075], [1.053, 1.36, dz - 0.075]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [1.318, 1.338]) face([[1.051, y, dz - 0.072], [1.051, y, dz + 0.072], [1.051, y + 0.006, dz + 0.072], [1.051, y + 0.006, dz - 0.072]], PL3, BK, IN); }
          face([[1.053, 1.2, -0.15], [1.053, 1.2, 0.15], [1.053, 1.275, 0.15], [1.053, 1.275, -0.15]], BLK, BK, IN);
          face([[1.051, 1.224, -0.09], [1.051, 1.224, 0.05], [1.051, 1.252, 0.05], [1.051, 1.252, -0.09]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.12, 0.1]) K.discX(1.052, 1.238, dz, 0.016, 6, PL3, -1, IN);
          for (const dz of [-0.11, 0, 0.11]) K.discX(1.049, 1.14, dz, 0.026, 8, PL3, -1, IN);
          for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.075;
            face([[1.053, 1.035, z - 0.026], [1.053, 1.035, z + 0.026], [1.053, 1.075, z + 0.026], [1.053, 1.075, z - 0.026]], i === 0 ? [0.85, 0.5, 0.1] : i === 3 ? [0.7, 0.12, 0.1] : PL3, BK, IN); }
          for (const sd of [-1, 1]) { K.discX(1.066, 1.31, sd * 0.86, 0.055, 8, PL3, -1, IN); K.discX(1.064, 1.31, sd * 0.86, 0.042, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[1.1, 1.08, 0.27], [1.1, 1.08, 0.78], [1.066, 1.2, 0.78], [1.066, 1.2, 0.27]], PL3, BK, IN);
          face([[1.07, 1.172, 0.48], [1.07, 1.172, 0.57], [1.066, 1.186, 0.57], [1.066, 1.186, 0.48]], BLK, BK, IN);
          K.bar([1.03, 1.31, 0.33], [1.03, 1.31, 0.7], 0.013, PL3, inn({ n: 3 }));
          for (const z of [0.33, 0.7]) K.bar([1.03, 1.31, z], [1.08, 1.31, z], 0.013, PL3, inn({ n: 3 }));
          // the steering wheel: a big round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the
          // column, the stalk for the lights
          { const C = [0.84, 1.3, DZ], ax = [0.75, -0.66], R = 0.2, rr = 0.019, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.013, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.025), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.025), at(0, 0, 0.35), 0.032, PL, inn({ n: 6 }));
            K.bar(at(0, 0, 0.1), at(0, 0.21, 0.07), 0.009, PL3, inn({ n: 3 })); }
          // the front seats: each on its pedestal, saddle-brown cloth with dark bolsters, a headrest; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.45, x0 = 0.35;
            K.box(x0, 0.755, z, 0.4, 0.11, 0.4, 0, PL, PL, true, IN);
            K.box(x0, 0.86, z, 0.52, 0.12, 0.5, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.93, z + s2 * 0.25, 0.5, 0.1, 0.07, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.27, 1.0, z - 0.225], [x0 - 0.27, 1.0, z + 0.225], [x0 - 0.4, 1.49, z + 0.2], [x0 - 0.4, 1.49, z - 0.2]], 0.1, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.235, 1.03, z + s2 * 0.245], [x0 - 0.325, 1.05, z + s2 * 0.245], [x0 - 0.425, 1.4, z + s2 * 0.23], [x0 - 0.335, 1.4, z + s2 * 0.23]], 0.07, SEAT2, IN);
            K.plate([[x0 - 0.39, 1.45, z - 0.13], [x0 - 0.39, 1.45, z + 0.13], [x0 - 0.41, 1.575, z + 0.12], [x0 - 0.41, 1.575, z - 0.12]], 0.08, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in)
            K.bar([x0 - 0.36, 1.47, z + sd * 0.22], [x0 + 0.12, 0.98, z - sd * 0.17], 0.014, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench across the cab (its cushion, its back, two headrests), the trim on the cab's sides behind the doors and on
          // its back wall
          K.box(-0.38, 0.755, 0, 0.42, 0.2, 1.7, 0, SEAT2, SEAT, true, IN);
          K.plate([[-0.54, 0.96, -0.85], [-0.54, 0.96, 0.85], [-0.615, 1.42, 0.83], [-0.615, 1.42, -0.83]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-0.6, 1.39, sd * 0.45 - 0.13], [-0.6, 1.39, sd * 0.45 + 0.13], [-0.615, 1.5, sd * 0.45 + 0.12], [-0.615, 1.5, sd * 0.45 - 0.12]], 0.06, SEAT2, IN);
          for (const sd of [-1, 1]) K.rect(-0.3, 1.09, sd * 1.0, 0.7, 0.5, PL2, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, IN));
          K.rect(-0.662, 1.09, 0, 1.96, 0.5, PL2, Object.assign({ dir: 'x' }, IN));
          // the console between the seats: the gear lever (its gaiter, the knob), the transfer box's short lever beside it, the hand brake
          K.box(0.42, 0.875, 0, 0.62, 0.09, 0.26, 0, PL2, PL, true, IN);
          K.cyl([0.62, 0.965, -0.03], [0.62, 1.025, -0.03], 0.06, PL, inn({ n: 5, r2: 0.025 }));
          K.bar([0.62, 1.0, -0.03], [0.56, 1.3, -0.03], 0.011, [0.5, 0.5, 0.52], inn());
          K.box(0.557, 1.29, -0.03, 0.05, 0.05, 0.05, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.5, 0.965, 0.07], [0.46, 1.15, 0.07], 0.01, [0.5, 0.5, 0.52], inn());
          K.box(0.458, 1.14, 0.07, 0.04, 0.04, 0.04, 0, BLK, [0.75, 0.14, 0.1], true, IN);
          K.box(0.24, 0.965, 0, 0.22, 0.035, 0.1, 0, PL, PL, true, IN);
          K.bar([0.32, 0.99, 0], [0.08, 1.09, 0], 0.016, PL3, inn());
          // the pedals on their arms from under the dashboard: the clutch, the brake, the long throttle
          for (const [dz, w, y0] of [[-0.14, 0.04, 0.84], [0, 0.04, 0.84], [0.14, 0.028, 0.8]]) { const z = DZ + dz;
            face([[1.27, y0, z - w], [1.27, y0, z + w], [1.3, 0.94, z + w], [1.3, 0.94, z - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
            K.bar([1.29, 0.9, z], [1.36, 1.04, z], 0.009, PL3, inn({ n: 3 })); }
          // the doors' cards (inside each door, going with it): a cloth insert, the arm rest, the pull, the window's crank, the
          // speaker, the pocket along the foot
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 1.0, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.765, 1.09, z, 1.3, 0.5, PL, Object.assign({ dir }, oo));
            K.rect(0.7, 1.19, z - sd * 0.002, 1.0, 0.16, SEAT, Object.assign({ dir }, oo));
            K.box(0.62, 1.04, z - sd * 0.035, 0.66, 0.05, 0.07, 0, PL2, PL2, true, oo);
            K.rect(1.05, 1.27, z - sd * 0.003, 0.11, 0.035, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(1.18, 0.95, z - sd * 0.003, 0.2, 0.16, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(0.6, 0.92, z - sd * 0.003, 0.72, 0.1, PL2, Object.assign({ dir }, oo));
            K.bar([0.3, 1.14, z - sd * 0.004], [0.36, 1.09, z - sd * 0.045], 0.01, PL3, { n: 3, inner: true, host }); } }
        // ---- the engine bay (KOLIBRI's level, this truck's own engine): the big V8 lengthways, its two banks leaning out under orange
        //      covers, the plenum in the valley with the throttle's pipe on it, a runner to every port; the cast manifolds along the
        //      heads' feet and their pipes down to the back, the gearbox's bell into the bulkhead; right the air filter's box, breathing
        //      through the snorkel; left the battery, the brake servo, the fuse box; ahead the radiator behind its support with the fan
        //      and the hoses, the bottles on the arches' tops. All between the wheel tubs (|z| 0.68) or on them, under the bonnet ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (d) => Object.assign({ dir: d }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.45, 0.46, 0.49], IR = [0.27, 0.28, 0.3], HO = [0.1, 0.1, 0.11], EX = [0.42, 0.31, 0.24], CV = [0.8, 0.36, 0.08], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], STL = [0.15, 0.15, 0.16], CAP = [0.12, 0.12, 0.13];
          const F = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const q = Math.SQRT1_2, at = (sd, d, w) => [0.95 + (d - w) * q, sd * (d + w) * q];   // (a bank's own axes: d up it from the crank's line, w across it, out from the valley: [y, z])
          const bank = (sd, x0, x1, d0, d1, w, col, top) => { const c = [[d0, -w], [d1, -w], [d1, w], [d0, w]].map(([d, e]) => at(sd, d, e)), v = (x, i) => [x, c[i][0], c[i][1]];
            F([v(x0, 1), v(x1, 1), v(x1, 2), v(x0, 2)], top, [0, q, sd * q]);
            F([v(x0, 2), v(x1, 2), v(x1, 3), v(x0, 3)], col, [0, -q, sd * q]); F([v(x0, 0), v(x1, 0), v(x1, 1), v(x0, 1)], col, [0, q, -sd * q]);
            F([v(x1, 0), v(x1, 1), v(x1, 2), v(x1, 3)], col, [1, 0, 0]); F([v(x0, 0), v(x0, 1), v(x0, 2), v(x0, 3)], col, [-1, 0, 0]); };
          K.engine(2.2, 0.8, 0, { l: 0.9, w: 0.42, h: 0.55, col: IR, cover: AL });   // (the block, the plenum in the valley, the throttle's pipe on it)
          for (const sd of [-1, 1]) {
            bank(sd, 1.78, 2.62, 0.1, 0.34, 0.125, AL2, AL2); bank(sd, 1.8, 2.6, 0.34, 0.41, 0.095, CV, CV);
            for (let i = 0; i < 4; i++) { const x = 1.89 + i * 0.205, a = at(sd, 0.27, -0.12), b = at(sd, 0.22, 0.12);   // (the runners, the exhaust ports' stubs)
              K.bar([x, 1.25, sd * 0.12], [x, a[0], a[1]], 0.03, AL, ob(4)); K.bar([x, b[0], b[1]], [x, 0.98, sd * 0.36], 0.024, EX, ob(3)); }
            K.bar([1.8, 0.97, sd * 0.37], [2.56, 0.97, sd * 0.37], 0.038, EX, ob(K.hi ? 6 : 4)); K.bar([1.81, 0.97, sd * 0.37], [1.58, 0.79, sd * 0.3], 0.036, EX, ob(4)); }
          K.cyl([1.76, 0.96, 0], [1.55, 0.93, 0], 0.2, AL2, ob(8, { r2: 0.13, capA: null, capB: null }));
          // the bulkhead under the dashboard's front; the brake servo with its cylinder and the fluid's reservoir; the fuse box
          K.rect(1.535, 1.08, 0, 1.94, 0.66, K.shade(P, 0.55), od('x'));
          K.cyl([1.54, 1.22, -0.47], [1.64, 1.22, -0.47], 0.12, [0.14, 0.14, 0.15], ob(8, { capA: null, capB: [0.22, 0.22, 0.24] }));
          K.bar([1.64, 1.2, -0.47], [1.78, 1.2, -0.47], 0.025, AL, ob(4)); K.box(1.72, 1.225, -0.47, 0.1, 0.08, 0.07, 0, [0.9, 0.82, 0.4], CAP, true, o);
          K.box(1.76, 1.03, -0.78, 0.26, 0.12, 0.18, 0, CAP, [0.2, 0.2, 0.22], true, o);
          // the strut towers on the tubs, their mounts' plates
          for (const sd of [-1, 1]) { K.box(2.02, 1.02, sd * 0.78, 0.22, 0.2, 0.2, 0, K.shade(P, 0.6), K.shade(P, 0.7), true, o); K.rect(2.02, 1.223, sd * 0.78, 0.12, 0.12, STL, od('y')); }
          // the air filter's box on the right tub: in from the snorkel's foot, out to the throttle's pipe
          K.box(1.74, 1.03, 0.74, 0.3, 0.16, 0.3, 0, HO, HO, true, o); K.box(1.74, 1.19, 0.74, 0.31, 0.09, 0.31, 0, [0.2, 0.2, 0.22], [0.24, 0.24, 0.26], true, o);
          K.bar([1.57, 1.25, 0.97], [1.68, 1.22, 0.86], 0.055, HO, ob(6));
          K.bar([1.8, 1.25, 0.6], [1.84, 1.33, 0.26], 0.05, HO, ob(6)); K.bar([1.84, 1.33, 0.26], [2.03, 1.325, 0.08], 0.05, HO, ob(6));
          // the battery ahead of the left tub, its clamp, the live lead back to the fuse box; the coolant's and the washer's bottles
          K.box(2.4, 1.03, -0.76, 0.3, 0.2, 0.2, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
          K.rect(2.4, 1.234, -0.76, 0.05, 0.2, AL2, od('y')); K.bar([2.3, 1.245, -0.68], [2.12, 1.225, -0.65], 0.012, RD, ob(3)); K.bar([2.12, 1.225, -0.65], [1.84, 1.13, -0.67], 0.012, RD, ob(3));
          K.box(2.42, 1.03, 0.74, 0.24, 0.2, 0.18, 0, TK, [0.74, 0.74, 0.68], true, o); K.box(2.16, 1.03, 0.92, 0.34, 0.16, 0.08, 0, [0.8, 0.84, 0.88], [0.2, 0.35, 0.7], true, o);
          // the front's structure: the support's panel (both sides), the radiator behind it, its fan, the top and the bottom hose; ahead
          // of it the core's fins, the rails' ends and the crash bar behind the steel bumper
          for (const d of ['x', '-x']) K.rect(d === 'x' ? 2.872 : 2.868, 1.03, 0, 1.76, 0.5, K.shade(P, d === 'x' ? 0.62 : 0.5), od(d));
          K.box(2.835, 0.78, 0, 0.06, 0.54, 1.0, 0, AL2, [0.2, 0.2, 0.22], true, o);
          K.cyl([2.8, 1.04, 0], [2.755, 1.04, 0], 0.24, CAP, ob(10, { capA: null, capB: [0.07, 0.07, 0.075] }));
          for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4, c = Math.cos(a), s = Math.sin(a);
            F([[2.75, 1.04 + s * 0.05, c * 0.05], [2.75, 1.04 + s * 0.22 + c * 0.035, c * 0.22 - s * 0.035], [2.74, 1.04 + s * 0.22 - c * 0.035, c * 0.22 + s * 0.035]], AL2, [-1, 0, 0]); }
          K.bar([2.81, 1.27, 0.4], [2.62, 1.29, 0.24], 0.034, HO, ob(5)); K.bar([2.62, 1.29, 0.24], [2.58, 1.2, 0.08], 0.034, HO, ob(5));
          K.bar([2.81, 0.86, -0.42], [2.62, 0.88, -0.18], 0.034, HO, ob(5));
          for (const y of [0.86, 0.95, 1.04, 1.13, 1.22]) K.rect(2.876, y, 0, 0.98, 0.02, AL2, od('x'));
          K.box(2.885, 0.76, 0, 0.04, 0.07, 1.6, 0, STL, null, true, o);
          for (const sd of [-1, 1]) K.box(2.2, 0.735, sd * 0.56, 1.3, 0.1, 0.09, 0, STL, STL, true, o);   // (the ladder frame's rails)
          if (K.hi) {   // (Visoki: the covers' ribs, the coils and the leads, the oil's cap and the dipstick, the belt round the crank's, the alternator's and the pump's pulleys, the starter, the injectors' rails, the coil springs' caps, the filter's clips, the terminals, the loom, the brake pipes, the caps, the winch's cables)
            for (const sd of [-1, 1]) { const t = at(sd, 0.4125, 0), g = at(sd, 0.425, 0.05);
              for (let i = 0; i < 4; i++) { const x = 1.89 + i * 0.205, c = [at(sd, 0.412, -0.075), at(sd, 0.412, 0.075)];
                F([[x - 0.012, c[0][0], c[0][1]], [x + 0.012, c[0][0], c[0][1]], [x + 0.012, c[1][0], c[1][1]], [x - 0.012, c[1][0], c[1][1]]], AL, [0, q, sd * q]);
                const p = at(sd, 0.3, 0.128); K.bar([x + 0.06, p[0], p[1]], [x + 0.03, g[0], g[1]], 0.008, HO, ob(3)); }
              K.bar([1.8, g[0], g[1]], [2.56, g[0], g[1]], 0.01, HO, ob(3));
              K.bar([1.86, 1.29, sd * 0.155], [2.54, 1.29, sd * 0.155], 0.011, RD, ob(3));
              K.cyl([2.02, 1.225, sd * 0.78], [2.02, 1.26, sd * 0.78], 0.035, STL, ob(6, { capA: null, capB: AL }));
              if (sd > 0) K.cyl([2.5, t[0], t[1]], [2.5, t[0] + 0.035, t[1] + 0.035], 0.035, [0.9, 0.75, 0.1], ob(6, { capA: null, capB: [0.9, 0.75, 0.1] })); }
            K.bar([1.95, 0.95, -0.24], [1.93, 1.33, -0.44], 0.007, [0.9, 0.75, 0.1], ob(3));
            const PU = [[0.88, 0, 0.085], [1.13, -0.17, 0.05], [1.12, 0.17, 0.055], [1.2, 0, 0.05]];   // (the pulleys: the crank's, the alternator's, the steering pump's, the water pump's; the belt round them)
            for (const [y, z, r] of PU) K.cyl([2.65, y, z], [2.69, y, z], r, STL, ob(8, { capA: null, capB: [0.34, 0.35, 0.37] }));
            K.cyl([2.52, 1.13, -0.21], [2.65, 1.13, -0.19], 0.07, AL, ob(6, { capA: AL2, capB: AL2 }));
            for (const [a, b] of [[[0.86, -0.085], [1.13, -0.22]], [[1.16, -0.205], [1.25, 0]], [[1.25, 0], [1.15, 0.215]], [[1.12, 0.225], [0.86, 0.085]]]) K.bar([2.67, a[0], a[1]], [2.67, b[0], b[1]], 0.01, HO, ob(3));
            K.cyl([1.78, 0.86, 0.27], [1.98, 0.86, 0.27], 0.05, AL2, ob(6, { capA: null, capB: STL }));
            for (const x of [1.64, 1.84]) K.rect(x, 1.19, 0.584, 0.03, 0.07, AL, od('-z'));
            K.box(2.3, 1.23, -0.7, 0.03, 0.025, 0.03, 0, RD, null, true, o); K.box(2.5, 1.23, -0.7, 0.03, 0.025, 0.03, 0, AL, null, true, o); K.bar([2.5, 1.245, -0.7], [2.62, 1.06, -0.62], 0.012, HO, ob(3));
            K.bar([1.56, 1.38, -0.75], [1.56, 1.38, 0.7], 0.015, HO, ob(3)); K.bar([1.56, 1.38, -0.1], [1.8, 1.31, -0.05], 0.013, HO, ob(3)); K.bar([1.76, 1.15, -0.78], [1.56, 1.38, -0.74], 0.013, HO, ob(3));
            for (const [x, z] of [[1.76, -0.44], [1.72, -0.5]]) K.bar([x, 1.18, z], [x + 0.12, 0.84, -0.6], 0.006, AL, ob(3));
            K.cyl([2.42, 1.23, 0.74], [2.42, 1.265, 0.74], 0.04, CAP, ob(6, { capA: null, capB: RD })); K.cyl([2.835, 1.32, -0.3], [2.835, 1.345, -0.3], 0.035, AL, ob(6, { capA: null, capB: CAP }));
            K.bar([2.42, 1.2, 0.66], [2.79, 1.29, 0.42], 0.011, HO, ob(3));
            for (const dz of [0, 0.03]) K.bar([2.52, 1.06, -0.68 + dz], [2.86, 0.84, -0.5 + dz], 0.01, dz ? RD : HO, ob(3));
          } }
        // ---- the underside, for the garage's view from below (the lift): the sub-range 'dno' of the body (no paint on it, never dented). A
        //      ladder frame with the V8 ahead and three driven live axles. From the nose: the engine's guard dipping ahead of the front
        //      axle, the sump behind it; the front axle on coils (its differential right of the middle), its radius arms, the tie rod; under the cab the tunnel
        //      with the gearbox, the transfer box and both shafts in it, a pipe from each bank (the left one crosses over behind the
        //      transfer box to the right one); over the middle axle the fuel tank (left) and the silencer (right), the shaft through its
        //      power divider on to the rear axle; the tail pipe over it, out behind the right rear wheel; both rear axles on leaf springs.
        //      The body stands so high that one sees under it: whatever hangs lower than the shell's edge (y 0.72) stays behind the wheels
        //      and their flares, the rest lies in the 3 cm under the bed's floor (0.75) or is no more than an underside: from the side and from above nothing of it shows.
        //      Visoki: the brake plates, the springs' clamps and shackles, the dampers, the track bar, the drag link, the diffs' covers,
        //      the shafts' joints, the transmission brake, the tank's straps and drain, the brake and the fuel lines, the hangers, the floors' ribs ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], GRD = [0.16, 0.16, 0.17];
          const hi = K.hi, XF = 2.0, XM = -0.95, XR = -2.3, YA = 0.47, YP = 0.745, YX = 0.735, YR = 0.728, YS = 0.7215, ZR = 0.52, ZE = 0.33, ZO = 0.125;   // (the axles' x and height; the floors, the cross-members, the rails' feet, the shafts' and the pipes' lowest line; the rails, the exhaust and the tank, the front shaft: z)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, x1, z0, z1, y, col) => fc([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col || PAN, [0, -1, 0]);   // (a floor seen from below)
          // (an open-topped trough: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0] - x0 - x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a pipe or a shaft close under the floor, where one sees through from the side: only its underside, along pts [x, y, z], half width r; Visoki: its sides darker)
          const rib = (pts, r, col) => { const pf = hi ? [-r, -r * 0.45, r * 0.45, r] : [-r, r], dk = [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72];
            const ring = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l; return pf.map(d => [p[0] + nx * d, p[1], p[2] + nz * d]); });
            for (let i = 1; i < ring.length; i++) for (let j = 1; j < pf.length; j++) fc([ring[i - 1][j - 1], ring[i][j - 1], ring[i][j], ring[i - 1][j]], hi && j !== 2 ? dk : col, [0, -1, 0]); };
          const tube = (a, b, r, col, n, o) => K.cyl(a, b, r, col, Object.assign({ n, capA: null, capB: null }, o));
          K.part('body', () => {
            // the floors: the bay's (between the wheels, ahead of them), the cab's either side of the tunnel, the bed's (between the wheels, across ahead of, between and behind the arches)
            pan(1.36, 2.64, -0.69, 0.69, YP); pan(2.64, 2.9, -0.97, 0.97, YP + 0.003);
            for (const sd of [-1, 1]) pan(-0.4, 1.36, sd * 0.16, sd * 0.98, YP);
            pan(-2.94, -0.4, -0.69, 0.69, YP, PAN2); pan(-1.665, -1.585, -0.98, 0.98, YP - 0.001, PAN2); pan(-3.02, -2.94, -0.96, 0.96, YP, PAN2);
            // the tunnel
            pan(-0.04, 1.36, -0.16, 0.16, 0.868, PAN2); fc([[-0.04, 0.868, -0.24], [-0.04, 0.868, 0.24], [-0.4, YP, 0.24], [-0.4, YP, -0.24]], PAN2, [0, -1, 0]);   // (its rear end sloping down to the bed's floor)
            for (const sd of [-1, 1]) fc([[-0.04, YP, sd * 0.16], [1.36, YP, sd * 0.16], [1.36, 0.868, sd * 0.16], [-0.04, 0.868, sd * 0.16]], PAN, [0, 0, -sd]);
            // the frame's rails, the cross-members
            for (const sd of [-1, 1]) pan(-3.0, 2.86, sd * ZR - 0.045, sd * ZR + 0.045, YR, STL);
            for (const x of [-1.625, -2.8, ...(hi ? [-0.4, 1.44, 2.76] : [])]) pan(x - 0.05, x + 0.05, -ZR, ZR, YX, STL);
            // the engine's guard: from behind the bumper, down ahead of the axle; its sides
            fc([[2.88, 0.732, -0.4], [2.88, 0.732, 0.4], [2.42, 0.724, 0.4], [2.42, 0.724, -0.4]], GRD, [0, -1, 0]);
            fc([[2.42, 0.724, -0.4], [2.42, 0.724, 0.4], [2.3, 0.63, 0.34], [2.3, 0.63, -0.34]], GRD, [0.4, -1, 0]);
            fc([[2.3, 0.63, -0.34], [2.3, 0.63, 0.34], [2.17, 0.63, 0.34], [2.17, 0.63, -0.34]], GRD, [0, -1, 0]);
            tub(1.74, 2.12, 0, 0.13, 0.64, YP, 0.05, ALU2, ALU);   // the sump over the axle
            // the gearbox and the transfer box up in the tunnel
            tub(0.62, 1.34, -0.04, 0.07, 0.727, 0.867, 0.02, ALU, ALU2); tub(0.14, 0.5, 0.01, 0.12, 0.724, 0.867, 0.02, ALU2, ALU);
            // the axles, their differentials (the front one right of the middle) and the noses
            for (const x of [XF, XM, XR]) { const f = x === XF, zd = f ? ZO : 0, d = f ? -1 : 1;
              tube([x, YA, -0.735], [x, YA, 0.735], 0.05, STL, hi ? 6 : 3);
              K.cyl([x - d * 0.12, YA, zd], [x + d * 0.11, YA, zd], 0.13, ALU2, { n: hi ? 8 : 4, r2: 0.085, capB: null }); }
            tube([XF - 0.1, 0.5, ZO], [XF - 0.24, 0.6, ZO], 0.06, ALU2, hi ? 6 : 4, { r2: 0.042 });
            tube([XR + 0.1, 0.5, 0], [XR + 0.24, 0.6, 0], 0.06, ALU2, hi ? 6 : 4, { r2: 0.042 });
            tube([XM + 0.22, 0.61, 0], [XM - 0.24, 0.61, 0], 0.055, ALU, hi ? 8 : 4);   // (the middle one's power divider, the drive going on through it)
            // the shafts: forward beside the gearbox and down to the front axle; back down the tunnel to the middle axle; on to the rear one
            tube([0.5, 0.77, ZO], [1.4, 0.746, ZO], 0.022, STL, hi ? 6 : 3); rib([[1.38, 0.726, ZO], [1.635, YS, ZO]], 0.024, STL); tube([1.625, 0.716, ZO], [XF - 0.24, 0.6, ZO], 0.024, STL, hi ? 6 : 3);
            tube([0.14, 0.785, 0], [0.02, 0.785, 0], 0.036, STL, hi ? 6 : 3); rib([[0.03, 0.755, 0], [-0.585, 0.62, 0]], 0.036, STL); tube([-0.575, 0.65, 0], [XM + 0.22, 0.61, 0], 0.035, STL, hi ? 6 : 3);
            tube([XM - 0.24, 0.61, 0], [-1.325, 0.71, 0], 0.032, STL, hi ? 6 : 3); rib([[-1.315, 0.69, 0], [-1.36, YS, 0], [-1.89, YS, 0], [-1.935, 0.69, 0]], 0.034, STL); tube([-1.925, 0.71, 0], [XR + 0.24, 0.6, 0], 0.032, STL, hi ? 6 : 3);
            // the front axle's coils and radius arms, the tie rod behind it; the rear ones' leaf springs
            for (const sd of [-1, 1]) { tube([XF, 0.52, sd * ZR], [XF, YR, sd * ZR], 0.06, hi ? RUB : GRD, hi ? 6 : 3);
              K.bar([XF - 0.03, 0.44, sd * 0.4], [1.635, 0.7, sd * 0.45], 0.022, STL, { n: hi ? 4 : 3 });
              for (const x of [XM, XR]) for (const s of [-1, 1]) { const z = sd * ZR, q = [[0, 0.565], [0.2, 0.6], [0.4, 0.727]];
                for (let i = hi ? 1 : 2; i < 3; i++) { const a = hi ? q[i - 1] : q[0], b = q[i];
                  fc([[x + s * a[0], a[1], z - 0.035], [x + s * a[0], a[1], z + 0.035], [x + s * b[0], b[1], z + 0.035], [x + s * b[0], b[1], z - 0.035]], GRD, [0, -1, 0]); } } }
            if (hi) K.bar([XF - 0.17, 0.42, -0.68], [XF - 0.17, 0.42, 0.68], 0.014, STL, { n: 3 });
            tub(-1.26, -0.64, -ZE, 0.095, 0.575, 0.735, 0.012, [0.12, 0.12, 0.13], [0.15, 0.15, 0.16]);   // the fuel tank, left over the middle axle
            // the exhaust: the pipes from the two banks' collectors, the left one over to the right behind the transfer box; the silencer
            // right over the middle axle, the tail pipe over the rear one
            rib([[1.57, YS, 0.3], [0.1, YS, 0.3], [-0.5, YS, ZE], [-0.64, 0.64, ZE]], 0.036, EXH); rib([[1.57, YS, -0.3], [0.14, YS, -0.3], [-0.24, YS + 0.001, 0.3]], 0.034, EXH);
            K.cyl([-0.63, 0.645, ZE], [-1.27, 0.645, ZE], 0.076, EXH, { n: hi ? 8 : 5, capA: ALU2, capB: ALU2 });
            rib([[-1.26, 0.645, ZE], [-1.4, YS, ZE], [-2.5, YS, ZE]], 0.032, EXH);
            K.cyl([-2.48, 0.725, ZE], [-2.69, 0.6, 0.6], 0.03, EXH, { n: hi ? 6 : 3, capA: null, capB: [0.03, 0.03, 0.03] });
            if (hi) {
              pan(1.42, 1.62, -0.13, 0.09, 0.732, ALU);   // the bell housing's foot
              for (const [x, w] of [[1.18, 0.09], [0.86, 0.09]]) pan(x - 0.012, x + 0.012, -0.04 - w, -0.04 + w, 0.7255, ALU);   // the gearbox's flanges
              tube([0.135, 0.79, 0], [0.07, 0.79, 0], 0.066, GRD, 8, { capB: STL });   // the transmission brake's drum behind the transfer box
              // the shafts' joints
              for (const [x, y, z, r] of [[0.54, 0.769, ZO, 0.034], [XF - 0.23, 0.608, ZO, 0.036], [XM + 0.245, 0.632, 0, 0.046], [XM - 0.265, 0.63, 0, 0.042], [XR + 0.255, 0.618, 0, 0.042]]) K.cyl([x - 0.025, y, z], [x + 0.025, y, z], r, ALU2, { n: 5, capA: null, capB: null });
              // the axles: the differentials' ribbed covers with their plugs, the brake plates, the hubs' ball ends in front, the lines across
              for (const x of [XF, XM, XR]) { const f = x === XF, d = f ? -1 : 1, zd = f ? ZO : 0;
                K.cyl([x - d * 0.12, YA, zd], [x - d * 0.145, YA, zd], 0.112, ALU, { n: 8, capA: null, r2: 0.085 });
                pan(x - 0.014, x + 0.014, zd - 0.014, zd + 0.014, YA - 0.129, STL);
                for (const sd of [-1, 1]) { tube([x, YA, sd * 0.69], [x, YA, sd * 0.728], 0.05, PAN2, 8, { r2: 0.19 });
                  if (f) tube([x, YA, sd * 0.6], [x, YA, sd * 0.7], 0.055, ALU2, 6, { r2: 0.095 }); }
                K.bar([x - d * 0.055, YA + 0.03, -0.66], [x - d * 0.055, YA + 0.03, 0.66], 0.005, CU, { n: 3 });
                K.bar([x - d * 0.055, YA + 0.03, -0.42], [x - d * 0.16, 0.732, -0.45], 0.007, RUB, { n: 3 }); }   // (its hose down from the frame)
              for (const sd of [-1, 1]) {
                for (const y of [0.545, 0.605, 0.665]) tube([XF, y, sd * ZR], [XF, y + 0.03, sd * ZR], 0.057, STL, 6, { r2: 0.078 });   // the coils' turns
                for (const x of [XM, XR]) { pan(x - 0.065, x + 0.065, sd * ZR - 0.055, sd * ZR + 0.055, 0.547, STL);   // the springs' clamps on the axles, the shackles at their ends
                  for (const s of [-1, 1]) { K.bar([x + s * 0.05, 0.42, sd * ZR], [x + s * 0.05, 0.56, sd * ZR], 0.008, ALU2, { n: 3 }); pan(x + s * 0.385 - 0.02, x + s * 0.385 + 0.02, sd * ZR - 0.045, sd * ZR + 0.045, 0.7215, ALU2); }
                  fc([[x + 0.24, 0.6, sd * ZR - 0.03], [x + 0.24, 0.6, sd * ZR + 0.03], [x - 0.24, 0.6, sd * ZR + 0.03], [x - 0.24, 0.6, sd * ZR - 0.03]], STL, [0, -1, 0]); }   // (the second leaf)
                for (const x of [XF, XR]) { const s = x === XF ? 1 : -1; K.cyl([x + s * 0.07, 0.45, sd * 0.41], [x + s * 0.18, 0.6, sd * 0.41], 0.026, [0.5, 0.42, 0.12], { n: 5, capA: null }); K.bar([x + s * 0.18, 0.6, sd * 0.41], [x + s * 0.27, 0.722, sd * 0.41], 0.012, ALU, { n: 3 }); }   // the dampers
              }
              K.bar([XF + 0.12, 0.5, -0.6], [XF + 0.12, 0.7, 0.5], 0.015, STL, { n: 4 });   // the track bar
              K.bar([XF - 0.12, 0.7, -0.47], [XF - 0.17, 0.43, 0.6], 0.012, STL, { n: 4 }); K.box(XF - 0.12, 0.69, -0.47, 0.1, 0.045, 0.09, 0, ALU2);   // the steering box's drop arm end and the drag link
              for (const x of [-1.1, -0.8]) { pan(x - 0.015, x + 0.015, -ZE - 0.097, -ZE + 0.097, 0.573, ALU2); for (const s of [-1, 1]) fc([[x - 0.015, 0.573, -ZE + s * 0.097], [x + 0.015, 0.573, -ZE + s * 0.097], [x + 0.015, 0.735, -ZE + s * 0.11], [x - 0.015, 0.735, -ZE + s * 0.11]], ALU2, [0, 0, s]); }   // the tank's straps
              pan(-0.72, -0.68, -ZE - 0.02, -ZE + 0.02, 0.573, ALU);   // its drain
              for (const [a, b, z, r, c] of [[1.84, -2.14, -0.455, 0.0045, CU], [1.5, -0.6, -0.435, 0.006, GRD]]) pan(b, a, z - r, z + r, 0.7435, c);   // the brake line and the fuel line along the left rail
              for (const [x, y] of [[-0.7, 0.72], [-1.2, 0.72]]) K.box(x, y, ZE, 0.025, 0.026, 0.03, 0, RUB); for (const x of [0.9, 0.2, -1.55, -2.35]) pan(x - 0.014, x + 0.014, x > 0 ? 0.25 : ZE - 0.05, x > 0 ? 0.35 : ZE + 0.05, YS - 0.0005, RUB);   // the exhaust's hangers and straps
              pan(0.88, 0.9, -0.35, -0.25, YS - 0.0005, RUB);
              for (const x of [2.62, 2.7]) pan(x - 0.014, x + 0.014, -0.28, 0.28, 0.7265, [0.04, 0.04, 0.045]);   // the guard's slots
              pan(1.915, 1.945, -0.015, 0.015, 0.638, STL);   // the sump's plug
              for (const sd of [-1, 1]) for (const x of [-0.05, 0.45, 0.95]) pan(x - 0.018, x + 0.018, sd * 0.77 - 0.17, sd * 0.77 + 0.17, 0.737, PAN2);   // the cab floor's ribs
            }
          }, { sub: 'dno', noCrush: true });
        }
      },
    },
  });
})();
