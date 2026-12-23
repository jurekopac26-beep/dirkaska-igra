/* Vehicle 'los4x4' — LOS 4x4: a long five-door 4x4 built by hand, boxy under a flat steel roof, on big tyres, set up for sliding (invented;
   no real model). Signature features: 1) the long flat roof over five doors, a full roof rack with the spare wheel and two fuel cans on
   it, 2) the snorkel up the right windscreen pillar, 3) the round lamps in the square grille's corners, the tube bull bar, 4) the tall
   tailgate with its ladder, the upright lamps on the tail's corners, 5) steel rims under narrow black flares. L 5.0 W 2.15 H 2.15 (with
   the rack), wheelbase 3.1, overhangs F 0.9 R 1.0 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'los4x4', name: 'LOS 4x4', cat: 'posebni', ord: 8, drive: 'AWD',
    desc: 'Dolg ročno grajen terenec 4x4 s petimi vrati, strešnim prtljažnikom in dihalko.',
    // (VRAN 01's AWD layer for sliding, a little heavier and longer)
    phys: { mass: 2300, a: 1.5, b: 1.6, kI: 1.35, kw: 480, redline: 6600, idle: 750, gears: [3.4, 2.25, 1.62, 1.26, 1.02, 0.86], final: 5.7, rw: 0.45, cDrag: 0.72, len: 5.0, wid: 2.15, steerMax: 0.68,
      tracK: 1.0, brakeK: 0.95, spinK: 0.45, loose: 1.2, looseDrag: 0.45, landV: 20, landK: 0.55, sway: 1.7 },
    arc: { amax: 1.66, kv: 1.9, rmin: 5.8 },
    csp: { bx: 0.15, coast: -0.045, thr: 0.02, liftP: 0.1, pwr: 0.13, out: 1.3, turn: 0.9, w: 0.95, tv: 1.5 },
    stats: { power: 10, grip: 5, weight: 1, drift: 10 },
    price: 58000, pk: 'open', field: ['los4x4'], fieldN: 5, fill: ['medved'],   // (a bigger race: 5 of its own through the field, the rest the MEDVED of its pace: 12 of its own crash into each other too much)
    expect: { t100: [2.8, 3.15], vmax: [180, 194], latG: [2.04, 2.14], d100: [23.5, 25.5] },   // (measured 2.96 / 187 / 2.09 / 24.5)
    snd: { kind: 'v8', hz: 0.8, loud: 1.25 },
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 2.15, y0: 0.6, drop: ['trunk'],
      extra: {
        tailgate: { z: 1, th: 0.78, m: 14, rW: 0.42, h: 0.13, lx: -1.0, lz: 0, y: 1.35 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: 0.95, lz: -0.6, y: 0.98 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: 0.95, lz: 0.6, y: 0.98 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.74, y: 1.2 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.74, y: 1.2 },
      },
      over: { doorL: { lx: 0, y: 1.1 }, doorR: { lx: 0, y: 1.1 }, fenderL: { h: 0.16 }, fenderR: { h: 0.16 }, mirrorL: { lx: 0.32, lz: -0.92, y: 1.33 }, mirrorR: { lx: 0.32, lz: 0.92, y: 1.33 },
        hood: { lx: 0.66, y: 1.24 }, bumperF: { lx: 0.98, y: 0.5 }, bumperR: { lx: -0.98, y: 0.45 } } },
    mounts: {
      zarometi: { x: 2.392, y0: 0.98, lean: 0, zc: 0.64, yc: 0.98, s: 0.3, hosts: ['headL', 'headR'], depth: 0.03 },
      platisca: {},
    },
    // the look (KIT API v1; look units = metres: the centre of mass at x 0, the front axle at 1.5, the rear one at -1.6): one loft from the
    // tailgate to the nose, the box under the flat roof (the glass all round), the upright windscreen, the flat bonnet, the nose
    look: {
      body: { len: 5.0, wid: 2.15, wz: 0.18,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.59, 0.9, 0.62, 1.2, 0.85, 1.86, 0.01, 'b', 0.12],      // the tail's face: the tailgate
          [-2.55, 0.92, 0.6, 1.21, 0.87, 1.9, 0.016, 'r', 0.12],         // the roof's rear edge
          [0.56, 0.92, 0.6, 1.21, 0.87, 1.9, 0.016, 'gf', 0.12],         // the windscreen's top
          [0.82, 0.92, 0.6, 1.2, 0.9, 1.24, 0.012, 'b', 0.12],           // the cowl
          [2.3, 0.92, 0.62, 1.18, 0.89, 1.21, 0.012, 'b', 0.12],         // the bonnet's front edge
          [2.39, 0.89, 0.66, 1.14, 0.86, 1.17, 0.006, 'b', 0.1]],        // the nose: the square grille's panel
        eye: { x: 0.0, y: 1.66, near: 0.25, tilt: 0.06, style: 'closed' },
        decalX: 1.75, decalY: 1.215, decalS: 0.5, decalPart: 'hood',
        crush: { x0: -2.4, x1: 0.8, z: 0.86 } },
      wheels: { style: 'knob', w: 0.34, rimK: 0.52, rim: [0.8, 0.81, 0.83], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: [
        { part: 'doorL', x: [-1.12, 0.82], bands: ['side', 'window'], side: 'L', y: [0.6, 1.95] },
        { part: 'doorR', x: [-1.12, 0.82], bands: ['side', 'window'], side: 'R', y: [0.6, 1.95] },
        { part: 'fenderL', x: [0.82, 2.45], bands: ['tuck', 'side', 'window'], side: 'L', y: [-1, 1.3] },
        { part: 'fenderR', x: [0.82, 2.45], bands: ['tuck', 'side', 'window'], side: 'R', y: [-1, 1.3] },
        { part: 'quarterL', x: [-2.7, -1.12], bands: ['tuck', 'side'], side: 'L', y: [-1, 1.26] },
        { part: 'quarterR', x: [-2.7, -1.12], bands: ['tuck', 'side'], side: 'R', y: [-1, 1.26] },
        { part: 'hood', x: [0.82, 2.45], bands: ['window', 'edge', 'crown'], top: true },
      ],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], T = [0.1, 0.1, 0.11], LED = [0.95, 0.96, 1.0];
        const AL = [0.62, 0.63, 0.66], AMB = K.rgb(0xff9a1e), SEAT = [0.16, 0.16, 0.17], CAN = K.shade(S, 0.8);
        // ---- the shell: the paint, the glass all round under the flat roof; the lower edge dark ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.8 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          return P;
        }, { caps: { front: { col: DK, low: 'body', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.72, low: 'body', high: 'tailgate' } } });
        const DC = L.decal;
        // the pillars over the glass: B between the doors, C behind the rear door, D at the tail; the windscreen's header
        DC.band([[-0.2, 0], [-0.12, 0], [-0.12, 1], [-0.2, 1]], P, null, 0.008, { part: 'body' });
        DC.band([[-1.18, 0], [-1.08, 0], [-1.08, 1], [-1.18, 1]], P, null, 0.008);
        DC.band([[-2.55, 0], [-2.36, 0], [-2.36, 1], [-2.55, 1]], P, null, 0.008);
        DC.top([[0.52, -0.86], [0.56, -0.86], [0.56, 0.86], [0.52, 0.86]], P, 0.006);
        for (const x of [0.82, -0.16, -1.12]) DC.side([[x - 0.008, 0.68], [x + 0.008, 0.68], [x + 0.008, 1.2], [x - 0.008, 1.2]], DK, null, 0.008);
        DC.side([[-2.5, 0.86], [2.3, 0.86], [2.3, 0.92], [-2.5, 0.92]], S, null, 0.01);      // (a stripe along the side)
        for (const sd of [-1, 1]) for (const x of [0.54, -0.44]) K.rect(x, 1.1, sd * 0.922, 0.12, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        // ---- the narrow black flares ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r + 0.01, A.r + 0.07, sd * 0.9, sd * 1.06, DK, { n: 4 });
        // ---- the nose: the square grille, the round lamps in its corners (each a part of its own), the indicators under them ----
        K.grille(2.392, 0.9, 0, 0.9, 0.36, { slats: 5, slatCol: [0.28, 0.28, 0.3], frame: P, frameH: 0.02 });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.392, 0.98, sd * 0.64, 0.1, { ring: AL, host: sd < 0 ? 'headL' : 'headR' }); });
        for (const sd of [-1, 1]) K.rect(2.391, 0.8, sd * 0.66, 0.12, 0.05, AMB);
        // ---- the bonnet: two vents, the snorkel up the right pillar (its head over the roof's front edge) ----
        for (const sd of [-1, 1]) K.rect(1.5, L.topY(1.5, sd * 0.45) + 0.005, sd * 0.45, 0.4, 0.14, DK, { dir: 'y', part: 'hood' });
        K.part('body', () => {
          K.bar([1.2, 0.98, 0.97], [0.85, 1.22, 0.97], 0.06, DK, { n: 5 });
          K.bar([0.85, 1.22, 0.97], [0.62, 1.92, 0.96], 0.06, DK, { n: 5 });
          K.cyl([0.6, 1.92, 0.96], [0.78, 1.98, 0.96], 0.08, DK, { n: 6, capB: B });
        });
        // ---- the tube bull bar under the nose, the plate behind it; the mirrors ----
        K.part('bumperF', () => {
          K.box(2.42, 0.48, 0, 0.12, 0.2, 1.84, 0, DK, null, true);
          for (const sd of [-1, 1]) K.bar([2.5, 0.56, sd * 0.7], [2.5, 1.12, sd * 0.42], 0.04, T, { n: 5 });
          K.bar([2.5, 1.12, -0.42], [2.5, 1.12, 0.42], 0.04, T, { n: 5 });
          K.bar([2.5, 0.62, -0.86], [2.5, 0.62, 0.86], 0.045, T, { n: 5 });
        }, { hinge: [[2.37, 0.48, -0.9], [2.37, 0.48, 0.9]] });
        for (const sd of [-1, 1]) K.mirror(0.78, 1.33, sd * 0.97, { col: B, w: 0.07, h: 0.15, d: 0.1, z0: sd * 0.92, crack: 1 });
        // ---- the roof rack: the frame over the whole roof, the spare wheel lying flat at its rear, two fuel cans ahead of it ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.bar([-2.45, 2.06, sd * 0.8], [0.45, 2.06, sd * 0.8], 0.03, T, { n: 4 });
            for (const x of [-2.4, -1.2, 0.0, 0.42]) K.bar([x, 1.9, sd * 0.82], [x, 2.06, sd * 0.8], 0.025, T, { n: 4 });
          }
          for (const x of [-2.45, -1.6, -0.8, 0.0, 0.45]) K.bar([x, 2.06, -0.8], [x, 2.06, 0.8], 0.025, T, { n: 4 });
          K.tyre(-1.95, 2.06 + 0.15, 0, { axis: 'y', w: 0.3 });
          for (const z of [-0.3, 0.3]) K.box(-0.9, 2.07, z, 0.45, 0.32, 0.18, 0, CAN);
          K.rect(0.46, 2.0, 0, 1.4, 0.05, LED);
        });
        // ---- the tail: the upright lamps on its corners, the bumper, the tailgate with its window and the ladder ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.591, 1.2, sd * 0.78, 0.12, 0.44, B, { dir: '-x', part: tp }); K.tailLamp(-2.594, 1.2, sd * 0.78, 0.08, 0.38, { host: tp }); }
        K.part('bumperR', () => K.box(-2.64, 0.44, 0, 0.12, 0.16, 1.8, 0, DK, null, true), { hinge: [[-2.6, 0.44, -0.85], [-2.6, 0.44, 0.85]] });
        K.part('tailgate', () => {
          K.rect(-2.593, 1.62, 0, 1.2, 0.42, G, { dir: '-x' });
          for (const sd of [-1, 1]) K.bar([-2.65, 0.75, sd * 0.32], [-2.65, 1.98, sd * 0.32], 0.02, T, { n: 4 });
          for (const y of [0.9, 1.15, 1.4, 1.65, 1.9]) K.bar([-2.65, y, -0.32], [-2.65, y, 0.32], 0.016, T, { n: 4 });
        }, { hinge: [[-2.59, 0.72, -0.86], [-2.59, 1.85, -0.86]] });
        // ---- the rock sliders, the rear axle; the hinges ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-1.12, 0.56, sd * 0.96], [0.82, 0.56, sd * 0.96], 0.035, T, { n: 4 });
          K.bar([-1.6, 0.45, -0.76], [-1.6, 0.45, 0.76], 0.07, DK, { n: 5 });
        });
        K.hinge('hood', [0.84, 1.23, -0.75], [0.84, 1.23, 0.75]);
        K.hinge('doorL', [0.82, 0.66, -0.92], [0.82, 1.2, -0.92]); K.hinge('doorR', [0.82, 0.66, 0.92], [0.82, 1.2, 0.92]);
        // ---- inside: the seats, the cage's hoop, the V8 ----
        for (const sd of [-1, 1]) K.seat(0.0, 0.98, sd * 0.42, { w: 0.5, l: 0.5, back: 0.74, tilt: 0.2, col: SEAT });
        K.seat(-1.0, 0.98, 0, { w: 1.3, l: 0.5, back: 0.7, tilt: 0.2, col: SEAT });
        K.cage([[[-0.55, 0.95, 0.8], [-0.55, 1.86, 0.8]], [[-0.55, 0.95, -0.8], [-0.55, 1.86, -0.8]], [[-0.55, 1.86, -0.8], [-0.55, 1.86, 0.8]]], 0.03, T, { n: 5 });
        K.engine(1.6, 0.72, 0, { l: 0.8, w: 0.72, h: 0.48 });
      },
    },
  });
})();
