/* Vehicle 'sova' — SOVA: a short two-door 4x4 built by hand, a rounded hardtop on big tyres, set up for sliding (invented; no real
   model). Signature features: 1) the short body with the rounded roof in a second colour, 2) the big round lamps beside a seven-slat
   grille, 3) the tube bumpers front and rear, 4) the spare wheel on a swing-out carrier beside the tailgate, 5) bronze rims under round
   flares. L 3.9 W 2.1 H 1.95, wheelbase 2.45, overhangs F 0.7 R 0.75 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'sova', name: 'SOVA', cat: 'posebni', ord: 9, drive: 'AWD',
    desc: 'Kratek ročno grajen terenec 4x4 z zaobljeno trdo streho in vrtljivim rezervnim kolesom.',
    // (a draft: VRAN 01's AWD layer for sliding, lighter and shorter: it turns in sharper)
    phys: { mass: 1850, a: 1.2, b: 1.25, kI: 1.2, kw: 470, redline: 6800, idle: 750, gears: [3.4, 2.25, 1.62, 1.26, 1.02, 0.86], final: 5.7, rw: 0.44, cDrag: 0.64, len: 3.9, wid: 2.1, steerMax: 0.72,
      tracK: 1.0, brakeK: 0.95, spinK: 0.47, loose: 1.2, looseDrag: 0.45, landV: 20, landK: 0.55, sway: 1.5 },
    arc: { amax: 1.72, kv: 1.9, rmin: 4.8 },
    csp: { bx: 0.15, coast: -0.045, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.38, turn: 1.0, w: 0.95, tv: 1.6 },
    stats: { power: 9, grip: 6, weight: 2, drift: 10 },
    price: 68000, pk: 'open', field: ['sova'],
    snd: { kind: 'v8', hz: 0.9, loud: 1.25 },
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.95, y0: 0.6, drop: ['trunk'],
      extra: {
        tailgate: { z: 1, th: 0.78, m: 12, rW: 0.42, h: 0.13, lx: -0.92, lz: 0, y: 1.2 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: 0.96, lz: -0.62, y: 1.0 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: 0.96, lz: 0.62, y: 1.0 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.76, y: 1.0 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.76, y: 1.0 },
      },
      over: { doorL: { lx: 0.06, y: 1.25 }, doorR: { lx: 0.06, y: 1.25 }, mirrorL: { lx: 0.38, lz: -0.92, y: 1.32 }, mirrorR: { lx: 0.38, lz: 0.92, y: 1.32 },
        hood: { lx: 0.68, y: 1.24 }, bumperF: { lx: 1.0, y: 0.6 }, bumperR: { lx: -1.0, y: 0.55 } } },
    mounts: {
      zarometi: { x: 1.932, y0: 1.0, lean: 0, zc: 0.62, yc: 1.0, s: 0.36, hosts: ['headL', 'headR'], depth: 0.03 },
      platisca: {},
    },
    // the look (KIT API v1; metres: the centre of mass at x 0, the front axle at 1.2, the rear one at -1.25): one loft from the tailgate to
    // the nose; the roof rounded at its edges, the upright windscreen, the short flat bonnet
    look: {
      body: { len: 3.9, wid: 2.1, wz: 0.18,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.93, 0.88, 0.62, 1.18, 0.8, 1.82, 0.05, 'b', 0.12],      // the tail's face
          [-1.86, 0.92, 0.6, 1.2, 0.85, 1.92, 0.06, 'r', 0.12],          // the roof's rear edge (rounded)
          [0.52, 0.92, 0.6, 1.2, 0.86, 1.92, 0.06, 'gf', 0.12],          // the windscreen's top
          [0.78, 0.92, 0.6, 1.19, 0.9, 1.24, 0.02, 'b', 0.12],           // the cowl
          [1.85, 0.92, 0.62, 1.16, 0.88, 1.2, 0.03, 'b', 0.12],          // the bonnet's front edge
          [1.94, 0.88, 0.66, 1.12, 0.84, 1.15, 0.01, 'b', 0.1]],         // the nose
        eye: { x: 0.0, y: 1.66, near: 0.25, tilt: 0.06, style: 'closed' },
        decalX: 1.35, decalY: 1.215, decalS: 0.45, decalPart: 'hood',
        crush: { x0: -1.8, x1: 0.78, z: 0.86 } },
      wheels: { style: 'knob', w: 0.36, rimK: 0.55, rim: [0.78, 0.58, 0.3], cap: [0.2, 0.2, 0.21], gap: 0.07 },
      regions: [
        { part: 'doorL', x: [-0.5, 0.78], bands: ['side', 'window'], side: 'L', y: [0.6, 1.95] },
        { part: 'doorR', x: [-0.5, 0.78], bands: ['side', 'window'], side: 'R', y: [0.6, 1.95] },
        { part: 'fenderL', x: [0.78, 2.0], bands: ['tuck', 'side', 'window'], side: 'L', y: [-1, 1.3] },
        { part: 'fenderR', x: [0.78, 2.0], bands: ['tuck', 'side', 'window'], side: 'R', y: [-1, 1.3] },
        { part: 'quarterL', x: [-2.05, -0.5], bands: ['tuck', 'side'], side: 'L', y: [-1, 1.26] },
        { part: 'quarterR', x: [-2.05, -0.5], bands: ['tuck', 'side'], side: 'R', y: [-1, 1.26] },
        { part: 'hood', x: [0.78, 2.0], bands: ['window', 'edge', 'crown'], top: true },
      ],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], T = [0.12, 0.12, 0.13];
        const AL = [0.7, 0.7, 0.72], AMB = K.rgb(0xff9a1e), SEAT = [0.2, 0.15, 0.11];
        // ---- the shell: the roof (all above the belt) in the second colour, the glass; the lower edge dark ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.75 ? G : S;
          if (kind === 'r') return e === 2 || e === 6 ? G : S;
          return P;
        }, { caps: { front: { col: DK, low: 'body', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.7, low: 'body', high: 'tailgate' } } });
        const DC = L.decal;
        // the pillars over the glass in the roof's colour: B behind the door, the rear corner; the windscreen's header
        DC.band([[-0.56, 0], [-0.44, 0], [-0.44, 1], [-0.56, 1]], S, null, 0.008, { part: 'body' });
        DC.band([[-1.86, 0], [-1.66, 0], [-1.66, 1], [-1.86, 1]], S, null, 0.008);
        DC.top([[0.48, -0.86], [0.52, -0.86], [0.52, 0.86], [0.48, 0.86]], S, 0.006);
        for (const x of [0.78, -0.5]) DC.side([[x - 0.008, 0.68], [x + 0.008, 0.68], [x + 0.008, 1.2], [x - 0.008, 1.2]], DK, null, 0.008);
        for (const sd of [-1, 1]) K.rect(0.2, 1.1, sd * 0.922, 0.12, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        // ---- the round flares ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r + 0.02, A.r + 0.1, sd * 0.9, sd * 1.08, DK, { a0: 0.25, a1: Math.PI - 0.25, n: 5 });
        // ---- the nose: the seven-slat grille, the big round lamps beside it (each a part of its own), the round indicators ----
        K.grille(1.932, 0.84, 0, 0.6, 0.38, { slats: 7, slatCol: P, frame: B, frameH: 0.02 });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.932, 1.0, sd * 0.62, 0.13, { ring: AL, host: sd < 0 ? 'headL' : 'headR' }); });
        for (const sd of [-1, 1]) K.headLamp(1.93, 0.78, sd * 0.62, 0.045, { ring: AMB });
        // ---- the tube bumpers front and rear (a towing eye each), the mirrors ----
        K.part('bumperF', () => {
          K.bar([2.02, 0.62, -0.86], [2.02, 0.62, 0.86], 0.05, T, { n: 6 });
          for (const sd of [-1, 1]) K.bar([2.02, 0.62, sd * 0.4], [1.9, 0.62, sd * 0.4], 0.035, T, { n: 4 });
          for (const sd of [-1, 1]) K.bar([2.02, 0.62, sd * 0.24], [2.02, 0.92, sd * 0.24], 0.03, T, { n: 4 });
        }, { hinge: [[1.92, 0.62, -0.9], [1.92, 0.62, 0.9]] });
        K.part('bumperR', () => K.bar([-2.0, 0.56, -0.86], [-2.0, 0.56, 0.86], 0.05, T, { n: 6 }), { hinge: [[-1.92, 0.56, -0.85], [-1.92, 0.56, 0.85]] });
        for (const sd of [-1, 1]) K.mirror(0.74, 1.32, sd * 0.97, { col: S, w: 0.07, h: 0.13, d: 0.1, z0: sd * 0.92, crack: 1 });
        // ---- the tail: the round lamps low on its corners, the tailgate with its window ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-1.931, 1.0, sd * 0.76, 0.17, 0.17, B, { dir: '-x', part: tp }); K.tailLamp(-1.934, 1.0, sd * 0.76, 0.12, 0.12, { host: tp, round: true }); }
        K.part('tailgate', () => K.rect(-1.928, 1.55, 0.1, 0.9, 0.4, G, { dir: '-x' }), { hinge: [[-1.93, 0.72, -0.86], [-1.93, 1.8, -0.86]] });
        // ---- the spare on its swing-out carrier at the left of the tail (with the tailgate, or by itself: the sub-range 'spare') ----
        K.part('tailgate', () => {
          K.bar([-2.0, 0.58, -0.8], [-2.0, 1.5, -0.8], 0.03, T, { n: 4 });
          K.bar([-2.0, 1.5, -0.8], [-2.0, 1.5, 0.1], 0.03, T, { n: 4 });
          K.tyre(-2.18, 1.1, -0.42, { axis: 'x', face: -1, w: 0.3 });
        }, { sub: 'spare' });
        // ---- the rock sliders, the rear axle, the roof's light bar; the hinges ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-0.5, 0.56, sd * 0.96], [0.78, 0.56, sd * 0.96], 0.035, T, { n: 4 });
          K.bar([-1.25, 0.44, -0.74], [-1.25, 0.44, 0.74], 0.07, DK, { n: 5 });
          K.box(0.4, 1.92, 0, 0.12, 0.08, 1.1, 0, DK);
          for (const z of [-0.33, 0, 0.33]) K.headLamp(0.462, 1.96, z, 0.04);
        });
        K.hinge('hood', [0.8, 1.23, -0.75], [0.8, 1.23, 0.75]);
        K.hinge('doorL', [0.78, 0.66, -0.92], [0.78, 1.2, -0.92]); K.hinge('doorR', [0.78, 0.66, 0.92], [0.78, 1.2, 0.92]);
        // ---- inside: the two seats, the cage, the V8 ----
        for (const sd of [-1, 1]) K.seat(-0.05, 0.98, sd * 0.42, { w: 0.5, l: 0.5, back: 0.74, tilt: 0.2, col: SEAT });
        K.cage([[[-0.75, 0.95, 0.8], [-0.75, 1.86, 0.8]], [[-0.75, 0.95, -0.8], [-0.75, 1.86, -0.8]], [[-0.75, 1.86, -0.8], [-0.75, 1.86, 0.8]],
          [[-0.75, 1.86, 0.8], [-1.7, 1.2, 0.8]], [[-0.75, 1.86, -0.8], [-1.7, 1.2, -0.8]]], 0.03, T, { n: 5 });
        K.engine(1.3, 0.72, 0, { l: 0.75, w: 0.7, h: 0.48 });
      },
    },
  });
})();
