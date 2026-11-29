/* Vehicle 'kragulj' — KRAGULJ: a four-door 4x4 built by hand, a wedge on big tyres with a sloping fastback hardtop, set up for sliding
   (invented; no real model). Signature features: 1) the raked windscreen and the roof falling to the tail in one line, 2) the scoop on
   the roof, 3) the long flares over the knobbly tyres, 4) the slim lamps and the LED bar set into the front bumper, 5) the spare on the
   rear tube bumper, white rims. L 4.8 W 2.2 H 1.9, wheelbase 3.0, overhangs F 0.9 R 0.9 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'kragulj', name: 'KRAGULJ', cat: 'posebni', ord: 10, drive: 'AWD',
    desc: 'Ročno grajen terenec 4x4 v obliki klina s položno trdo streho in dolgimi blatniki.',
    // (a draft: VRAN 01's AWD layer for sliding, a little lower and quicker)
    phys: { mass: 2050, a: 1.45, b: 1.55, kI: 1.3, kw: 520, redline: 7000, idle: 750, gears: [3.4, 2.25, 1.62, 1.26, 1.02, 0.86], final: 5.6, rw: 0.45, cDrag: 0.6, len: 4.8, wid: 2.2, steerMax: 0.7,
      tracK: 1.0, brakeK: 0.95, spinK: 0.45, loose: 1.2, looseDrag: 0.45, landV: 20, landK: 0.55, sway: 1.5 },
    arc: { amax: 1.72, kv: 1.9, rmin: 5.4 },
    csp: { bx: 0.15, coast: -0.045, thr: 0.02, liftP: 0.1, pwr: 0.15, out: 1.35, turn: 0.95, w: 0.95, tv: 1.55 },
    stats: { power: 10, grip: 6, weight: 1, drift: 10 },
    price: 78000, pk: 'open', field: ['kragulj'],
    snd: { kind: 'v8', hz: 0.95, loud: 1.35 },
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.9, y0: 0.62, drop: ['trunk'],
      extra: {
        tailgate: { z: 1, th: 0.78, m: 12, rW: 0.42, h: 0.13, lx: -0.92, lz: 0, y: 1.1 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.05, lx: 0.98, lz: -0.66, y: 1.02 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.05, lx: 0.98, lz: 0.66, y: 1.02 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.72, y: 1.08 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.72, y: 1.08 },
      },
      over: { doorL: { lx: -0.05, y: 1.22 }, doorR: { lx: -0.05, y: 1.22 }, mirrorL: { lx: 0.24, lz: -0.92, y: 1.3 }, mirrorR: { lx: 0.24, lz: 0.92, y: 1.3 },
        hood: { lx: 0.66, y: 1.22 }, bumperF: { lx: 1.0, y: 0.55 }, bumperR: { lx: -1.0, y: 0.55 } } },
    mounts: {
      zarometi: { x: 2.37, y0: 1.02, lean: 0, zc: 0.66, yc: 1.02, s: 0.28, hosts: ['headL', 'headR'], depth: 0.03 },
      platisca: {},
    },
    // the look (KIT API v1; metres: the centre of mass at x 0, the front axle at 1.45, the rear one at -1.55): one loft from the tail to the
    // nose; the fastback ('gr') from the rear doors' top to the tailgate, the windscreen raked from 0.25 to 0.95, the bonnet falling to the nose
    look: {
      body: { len: 4.8, wid: 2.2, wz: 0.18,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.43, 0.9, 0.64, 1.14, 0.84, 1.4, 0.012, 'b', 0.12],      // the tail's face (low)
          [-2.3, 0.93, 0.62, 1.17, 0.86, 1.5, 0.015, 'gr', 0.12],        // the fastback's foot
          [-1.4, 0.94, 0.6, 1.19, 0.85, 1.86, 0.02, 'r', 0.12],          // the roof's rear edge
          [0.25, 0.94, 0.6, 1.2, 0.86, 1.88, 0.02, 'gf', 0.12],          // the windscreen's top
          [0.95, 0.95, 0.6, 1.2, 0.92, 1.24, 0.015, 'b', 0.12],          // the cowl
          [2.25, 0.95, 0.62, 1.12, 0.9, 1.14, 0.014, 'b', 0.12],         // the bonnet's front edge
          [2.38, 0.9, 0.66, 1.06, 0.86, 1.08, 0.006, 'b', 0.1]],         // the nose
        eye: { x: -0.1, y: 1.62, near: 0.25, tilt: 0.06, style: 'closed' },
        decalX: 1.65, decalY: 1.2, decalS: 0.5, decalPart: 'hood',
        crush: { x0: -2.3, x1: 0.9, z: 0.86 } },
      wheels: { style: 'knob', w: 0.37, rimK: 0.56, rim: [0.93, 0.93, 0.94], cap: [0.25, 0.25, 0.27], gap: 0.07 },
      regions: [
        { part: 'doorL', x: [-1.2, 0.95], bands: ['side', 'window'], side: 'L', y: [0.6, 1.95] },
        { part: 'doorR', x: [-1.2, 0.95], bands: ['side', 'window'], side: 'R', y: [0.6, 1.95] },
        { part: 'fenderL', x: [0.95, 2.45], bands: ['tuck', 'side', 'window'], side: 'L', y: [-1, 1.3] },
        { part: 'fenderR', x: [0.95, 2.45], bands: ['tuck', 'side', 'window'], side: 'R', y: [-1, 1.3] },
        { part: 'quarterL', x: [-2.55, -1.2], bands: ['tuck', 'side'], side: 'L', y: [-1, 1.26] },
        { part: 'quarterR', x: [-2.55, -1.2], bands: ['tuck', 'side'], side: 'R', y: [-1, 1.26] },
        { part: 'hood', x: [0.95, 2.45], bands: ['window', 'edge', 'crown'], top: true },
      ],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], T = [0.12, 0.12, 0.13], LED = [0.95, 0.96, 1.0];
        const AMB = K.rgb(0xff9a1e), SEAT = [0.16, 0.16, 0.17];
        // ---- the shell: the paint, the glass under the roof down the fastback; the lower edge dark ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.9 ? G : P;
          if (kind === 'gr') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          return P;
        }, { caps: { front: { col: DK, low: 'body', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.7, low: 'body', high: 'tailgate' } } });
        const DC = L.decal;
        // the pillars: B between the doors, the C pillar wide down the fastback; the roof in the stripe colour, a wedge stripe on the side
        DC.band([[-0.18, 0], [-0.08, 0], [-0.08, 1], [-0.18, 1]], P, null, 0.008, { part: 'body' });
        DC.band([[-1.6, 0], [-1.2, 0], [-1.2, 1], [-1.75, 1]], P, null, 0.008);
        DC.top([[-1.38, -0.8], [0.22, -0.8], [0.22, 0.8], [-1.38, 0.8]], S, 0.006);
        DC.side([[-2.35, 0.9], [2.3, 1.02], [2.3, 1.08], [-2.35, 0.98]], S, null, 0.01);
        for (const x of [0.95, -0.13, -1.2]) DC.side([[x - 0.008, 0.68], [x + 0.008, 0.68], [x + 0.008, 1.18], [x - 0.008, 1.18]], DK, null, 0.008);
        for (const sd of [-1, 1]) for (const x of [0.66, -0.42]) K.rect(x, 1.08, sd * 0.942, 0.12, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        // ---- the long flares, stretched fore and aft of each wheel ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r + 0.02, A.r + 0.14, sd * 0.92, sd * 1.12, DK, { a0: 0.12, a1: Math.PI - 0.12, n: 6 });
        // ---- the nose: the slim lamps (each a part of its own), the low mesh between them ----
        K.grille(2.372, 0.86, 0, 0.9, 0.18, { slats: 3, slatCol: [0.25, 0.25, 0.27], frame: DK, frameH: 0.015 });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.372, 1.02, sd * 0.66, 0.1, { shape: 'rect', w: 0.36, h: 0.08, host: sd < 0 ? 'headL' : 'headR' }); });
        for (const sd of [-1, 1]) K.rect(2.371, 0.96, sd * 0.74, 0.2, 0.025, AMB);
        // ---- the front bumper with the LED bar set into it, the skid plate under it; the mirrors ----
        K.part('bumperF', () => {
          K.box(2.42, 0.48, 0, 0.16, 0.24, 1.8, 0, DK, null, true);
          K.rect(2.502, 0.62, 0, 1.2, 0.06, LED, { dir: 'x' });
          K.box(2.2, 0.36, 0, 0.5, 0.04, 1.0, 0, [0.55, 0.56, 0.58]);
        }, { hinge: [[2.36, 0.5, -0.9], [2.36, 0.5, 0.9]] });
        for (const sd of [-1, 1]) K.mirror(0.88, 1.3, sd * 0.99, { col: S, w: 0.07, h: 0.12, d: 0.12, z0: sd * 0.94, crack: 1 });
        // ---- the roof scoop, its mouth facing forward ----
        K.part('body', () => {
          K.box(-0.3, L.topY(-0.3, 0) - 0.01, 0, 0.7, 0.14, 0.5, 0, P, S);
          K.rect(0.051, L.topY(-0.3, 0) + 0.06, 0, 0.42, 0.08, DK, { dir: 'x' });
        });
        // ---- the tail: the slim lamps on its corners, the tailgate's window, the tube bumper with the spare standing on it ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.431, 1.08, sd * 0.72, 0.36, 0.12, B, { dir: '-x', part: tp }); K.tailLamp(-2.434, 1.08, sd * 0.72, 0.32, 0.08, { host: tp }); }
        K.part('tailgate', () => K.rect(-2.433, 1.27, 0, 1.1, 0.18, G, { dir: '-x' }), { hinge: [[-2.43, 0.72, -0.86], [-2.43, 1.4, -0.86]] });
        K.part('bumperR', () => {
          K.bar([-2.55, 0.56, -0.86], [-2.55, 0.56, 0.86], 0.05, T, { n: 6 });
          for (const sd of [-1, 1]) K.bar([-2.55, 0.56, sd * 0.4], [-2.4, 0.56, sd * 0.4], 0.035, T, { n: 4 });
        }, { hinge: [[-2.45, 0.56, -0.85], [-2.45, 0.56, 0.85]] });
        K.part('bumperR', () => {
          K.bar([-2.55, 0.58, 0], [-2.6, 1.0, 0], 0.03, T, { n: 4 });
          K.tyre(-2.62, 0.58 + 0.42, 0, { axis: 'x', face: -1, w: 0.3 });
        }, { sub: 'spare' });
        // ---- the rock sliders, the rear axle; the hinges ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-1.2, 0.56, sd * 0.98], [0.95, 0.56, sd * 0.98], 0.035, T, { n: 4 });
          K.bar([-1.55, 0.45, -0.76], [-1.55, 0.45, 0.76], 0.07, DK, { n: 5 });
        });
        K.hinge('hood', [0.97, 1.23, -0.75], [0.97, 1.23, 0.75]);
        K.hinge('doorL', [0.95, 0.66, -0.94], [0.95, 1.2, -0.94]); K.hinge('doorR', [0.95, 0.66, 0.94], [0.95, 1.2, 0.94]);
        // ---- inside: the seats, the cage, the V8 ----
        for (const sd of [-1, 1]) K.seat(-0.1, 0.98, sd * 0.42, { w: 0.5, l: 0.5, back: 0.74, tilt: 0.24, col: SEAT });
        K.seat(-1.05, 0.98, 0, { w: 1.3, l: 0.5, back: 0.62, tilt: 0.3, col: SEAT });
        K.cage([[[-0.6, 0.95, 0.82], [-0.6, 1.82, 0.82]], [[-0.6, 0.95, -0.82], [-0.6, 1.82, -0.82]], [[-0.6, 1.82, -0.82], [-0.6, 1.82, 0.82]]], 0.03, T, { n: 5 });
        K.engine(1.7, 0.72, 0, { l: 0.8, w: 0.72, h: 0.46 });
      },
    },
  });
})();
