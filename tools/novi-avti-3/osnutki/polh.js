/* Vehicle 'polh' — POLH 1.4: a small tall five-door city hatch with front drive (invented; no real model). Signature features: 1) the
   white roof over the paint with silver roof rails, 2) round head lamps in a black band across the short nose, 3) the dark plastic
   cladding round all four arches and along the sills, 4) the upright tailgate, tall slim tail lamps up the pillars, 5) steel wheels with
   white caps. L 3.78 W 1.74 H 1.55, wheelbase 2.45, overhangs F 0.72 R 0.61 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'polh', name: 'POLH 1.4', cat: 'mali', ord: 9, drive: 'FF',
    desc: 'Majhen visok mestni hečbek s prednjim pogonom, bela streha, okrogle luči',
    // the FF layer of the small cars (KOLIBRI, RAKETA 16V): light, short, nimble, a little lean in a long corner; not made for sliding
    phys: { mass: 1020, a: 0.95, b: 1.5, kI: 1.05, kw: 120, redline: 6600, idle: 850, gears: [3.6, 2.1, 1.45, 1.1, 0.9], final: 4.1, rw: 0.3, cDrag: 0.46, len: 3.78, wid: 1.74, steerMax: 0.72 },
    arc: { amax: 1.7, kv: 2.1, rmin: 3.9 },
    csp: { bx: 0.08, coast: -0.05, thr: 0, liftP: 0.1, pwr: 0.02, out: 1.0, turn: 1.05, w: 1.0, tv: 1.0 },
    stats: { power: 3, grip: 6, weight: 9, drift: 4 },
    price: 14000, pk: 'ta1', field: ['polh'],
    snd: { kind: 'i4', hz: 1.15, loud: 0.9 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.55, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.93, lz: -0.6, y: 0.7 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.93, lz: 0.6, y: 0.7 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.8, y: 1.0 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.8, y: 1.0 },
      },
      over: { trunk: { lx: -0.9, y: 1.1, h: 0.13 } } },   // (the tailgate: its glass and the tail's face under it)
    // where the garage's parts go (js/deli.js, look units): the wing on the roof's rear edge, in the tailgate's part; the head lamps
    // where the round lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.02, w: 0.78, part: 'trunk' },
      zarometi: { x: 1.67, y0: 0.7, lean: 0, zc: 0.58, yc: 0.7, s: 0.22, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 0.95 / -1.50): one loft, the standard
    // regions split it into the parts. Seen from the chase camera: the white roof and its rails, the tall tail lamps, the dark cladding
    look: {
      body: { len: 3.78, wid: 1.74, roofY: 1.55,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.11, 0.8, 0.3, 0.84, 0.72, 0.98, 0.02, 'b', 0.11],     // the tail's face: the bumper, the tailgate's foot
          [-2.07, 0.84, 0.29, 0.88, 0.78, 1.04, 0.03, 'gr', 0.1],       // the tailgate's glass from its foot
          [-1.94, 0.86, 0.28, 0.92, 0.7, 1.46, 0.05, 'r', 0.1],         // the roof's rear edge (the tailgate nearly upright)
          [-0.6, 0.87, 0.28, 0.93, 0.7, 1.5, 0.05, 'r', 0.1],           // the roof's top
          [0.02, 0.87, 0.28, 0.92, 0.7, 1.47, 0.05, 'gf', 0.1],         // the windscreen's top
          [0.82, 0.87, 0.29, 0.88, 0.8, 0.99, 0.05, 'b', 0.1],          // its base (the cowl)
          [1.32, 0.86, 0.28, 0.82, 0.8, 0.9, 0.05, 'b', 0.09],          // the short bonnet
          [1.58, 0.82, 0.25, 0.74, 0.74, 0.8, 0.04, 'b', 0.08],         // the nose's top
          [1.67, 0.76, 0.24, 0.64, 0.66, 0.68, 0.02, 'b', 0.07]],       // the nose's face: the black band with the round lamps
        eye: { x: -0.45, y: 1.2 },
      },
      wheels: { style: 'std', spokes: 0, w: 0.2, rim: [0.82, 0.82, 0.8], cap: [0.95, 0.95, 0.93], gap: 0.05 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.1, 0.1, 0.11], D = [0.13, 0.13, 0.14], WH = [0.95, 0.95, 0.93], SIL = [0.72, 0.73, 0.75];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'r' && e >= 3 && e <= 5) return WH;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B- and C-pillars black (five doors), the dark cladding along the sills and round the arches, the start number, the handles
        DC.band([[-0.48, 0], [-0.38, 0], [-0.38, 1], [-0.48, 1]], B, null, 0.01);
        DC.band([[-1.52, 0], [-1.42, 0], [-1.42, 1], [-1.52, 1]], B, null, 0.01);
        DC.side([[XA + 0.02, 0.3], [XB - 0.02, 0.3], [XB - 0.02, 0.44], [XA + 0.02, 0.44]], DK, null, 0.006);
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.33, 0.4, sd * 0.86, sd * 0.89, DK);
        for (const sd of [-1, 1]) {
          K.number(-0.9, 0.68, sd * 0.875, 0.26, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.2, 0.84, sd * 0.875, 0.11, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the silver roof rails on the white roof
        for (const sd of [-1, 1]) {
          K.box(-0.75, 1.5, sd * 0.6, 2.1, 0.04, 0.05, 0, SIL);
          for (const x of [-1.72, 0.2]) K.box(x, 1.47, sd * 0.6, 0.08, 0.05, 0.06, 0, D);
        }
        // the nose: the black band across it, the round lamps in it (each a part of its own; the garage's lamps in their place), the
        // small grille between them; the front bumper: the wide mouth, the dark lip
        K.rect(1.672, 0.7, 0, 1.36, 0.17, B);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.675, 0.7, sd * 0.58, 0.08, { host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(1.673, 0.42, 0, 1.0, 0.18, { slats: 3 });
          K.box(1.6, 0.17, 0, 0.18, 0.04, 1.5, 0, DK);
        }, { hinge: [[1.6, 0.3, -0.7], [1.6, 0.3, 0.7]] });
        // the tail: the tall slim lamps up the pillars (each a part of its own), the dark bumper with its reflectors
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.112, 1.0, sd * 0.72, 0.14, 0.32, B, { dir: '-x', part: tp }); K.tailLamp(-2.115, 1.0, sd * 0.72, 0.1, 0.28, { host: tp }); }
        K.rect(-2.112, 0.86, 0, 0.36, 0.12, B, { dir: '-x', part: 'trunk' });
        K.part('bumperR', () => {
          K.box(-2.06, 0.18, 0, 0.12, 0.2, 1.56, 0, DK);
          K.exhaust(-2.14, 0.24, -0.5, 0.035, 0.12);
        }, { hinge: [[-2.0, 0.3, -0.7], [-2.0, 0.3, 0.7]] });
        for (const sd of [-1, 1]) K.mirror(0.62, 1.04, sd * 0.88, { col: P });
        K.hinge('hood', [0.82, 0.98, -0.6], [0.82, 0.98, 0.6]);
        K.hinge('trunk', [-1.94, 1.46, -0.5], [-1.94, 1.46, 0.5]);
        K.hinge('doorL', [0.6, 0.42, -0.86], [0.6, 0.9, -0.86]); K.hinge('doorR', [0.6, 0.42, 0.86], [0.6, 0.9, 0.86]);
        for (const sd of [-1, 1]) K.seat(-0.4, 0.46, sd * 0.36, { w: 0.46, back: 0.7 });
        K.seat(-1.3, 0.46, 0, { w: 1.2, back: 0.6 });
        K.box(0.55, 0.64, 0, 0.3, 0.22, 1.4, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.2, 0.34, 0, { l: 0.5, w: 0.66, h: 0.42 });
      },
    },
  });
})();
