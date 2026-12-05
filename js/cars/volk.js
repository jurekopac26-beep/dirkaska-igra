/* Vehicle 'volk' — VOLK RS: a four-door sports saloon with a turbo six and four-wheel drive (invented; no real model). Signature features:
   1) the tall wing on two uprights over the boot lid, 2) the scoop on the bonnet, 3) the wide arches in the paint over the front and rear
   wheels, a contrast stripe along the lower side, 4) the hexagonal mesh mouth, slim lamps over it, 5) the lamps on the tail's corners,
   two big pipes in the dark diffuser, bronze rims. L 4.78 W 1.92 H 1.42, wheelbase 2.85, overhangs F 0.96 R 0.97 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'volk', name: 'VOLK RS', cat: 'sportni', ord: 13, drive: 'AWD',
    desc: 'Športna limuzina na vsa štiri kolesa: turbo šestvaljnik, visoko krilo in široki blatniki.',
    // the AWD layer of the fast four-wheel-drive cars (OSA R, RIS G) in a bigger saloon: sure out of every corner, a little heavy to turn in
    phys: { mass: 1590, a: 1.35, b: 1.5, kI: 1.15, kw: 360, redline: 7000, idle: 800, gears: [3.2, 2.15, 1.6, 1.25, 1.02, 0.85], final: 3.8, rw: 0.34, cDrag: 0.42, len: 4.78, wid: 1.92, steerMax: 0.7,
      tracK: 1.0, spinK: 0.3 },
    arc: { amax: 1.78, kv: 2.1, rmin: 4.4 },
    csp: { bx: 0.1, coast: -0.04, thr: 0.02, liftP: 0.1, pwr: 0.08, out: 1.15, turn: 1.0, w: 1.0, tv: 1.1 },
    stats: { power: 8, grip: 9, weight: 4, drift: 6 },
    price: 78000, pk: 'open', field: ['volk'],
    paint: 0x2f7fe0,   // (light blue: the user's choice 4. 12. 2026, option 1)
    snd: { kind: 'i6', hz: 1.0, turbo: 0.8, loud: 1.1 },
    expect: { t100: [2.72, 3.07], vmax: [222, 238], latG: [2.28, 2.38], d100: [23.0, 24.8] },   // (measured 2.87 / 230 / 2.33 / 23.9)
    partNames: { spoiler: 'rear wing', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.42, y0: 0.2,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 3, r: 0.5, h: 0.14, lx: -0.96, lz: 0, y: 1.18, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.62, y: 0.6 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.62, y: 0.6 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.68, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.68, y: 0.86 },
      },
      over: { trunk: { lx: -0.86, y: 0.98 }, mirrorL: { lx: 0.33 }, mirrorR: { lx: 0.33 } } },   // (the boot lid: the deck behind the rear glass)
    mounts: {
      krilo: { x: -2.25, w: 0.88, part: 'spoiler' },
      zarometi: { x: 2.31, y0: 0.6, lean: 0, zc: 0.62, yc: 0.6, s: 0.34, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.35 / -1.50). Seen from the chase
    // camera: the tall wing, the wide arches, the two big pipes
    look: {
      body: { len: 4.78, wid: 1.92, roofY: 1.42,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.47, 0.84, 0.3, 0.82, 0.74, 0.92, 0.02, 'b', 0.11],    // the tail's face: the lamps, the diffuser under it
          [-2.4, 0.9, 0.29, 0.86, 0.82, 0.98, 0.03, 'b', 0.1],          // the boot lid's end
          [-1.92, 0.93, 0.28, 0.88, 0.78, 1.0, 0.03, 'gr', 0.1],        // the rear glass's foot
          [-1.15, 0.94, 0.28, 0.92, 0.62, 1.34, 0.05, 'r', 0.1],        // the roof's rear edge
          [-0.3, 0.94, 0.28, 0.93, 0.62, 1.37, 0.05, 'r', 0.1],         // the roof's top
          [0.15, 0.94, 0.28, 0.92, 0.64, 1.34, 0.05, 'gf', 0.1],        // the windscreen's top
          [1.02, 0.95, 0.29, 0.88, 0.8, 0.95, 0.05, 'b', 0.1],          // its base (the cowl)
          [1.86, 0.95, 0.28, 0.82, 0.82, 0.88, 0.05, 'b', 0.09],        // the bonnet over the front wheels
          [2.18, 0.9, 0.25, 0.72, 0.76, 0.78, 0.03, 'b', 0.08],         // the nose's top
          [2.31, 0.82, 0.23, 0.62, 0.68, 0.66, 0.02, 'b', 0.07]],       // the nose's face: the mesh mouth
        eye: { x: -0.4, y: 1.08 },
      },
      wheels: { style: 'std', spokes: 6, w: 0.27, rim: [0.6, 0.42, 0.24], cap: [0.12, 0.12, 0.13], gap: 0.03 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], ST = [0.85, 0.1, 0.12];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B- and C-pillars black (four doors), the contrast stripe along the lower side, the start number on the rear doors, the handles
        DC.band([[-0.12, 0], [0.0, 0], [0.0, 1], [-0.12, 1]], B, null, 0.01);
        DC.band([[-1.17, 0], [-1.04, 0], [-1.04, 1], [-1.17, 1]], B, null, 0.01);
        DC.side([[XA + 0.03, 0.31], [XB - 0.03, 0.31], [XB - 0.03, 0.4], [XA + 0.03, 0.4]], DK, null, 0.006);
        DC.side([[XA + 0.03, 0.43], [XB - 0.03, 0.43], [XB - 0.03, 0.47], [XA + 0.03, 0.47]], ST, null, 0.007);
        for (const sd of [-1, 1]) {
          K.number(-0.6, 0.66, sd * 0.945, 0.3, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(0.4, 0.84, sd * 0.94, 0.13, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the wide arches in the paint over all four wheels
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.38, 0.47, sd * 0.9, sd * 0.97, P);
        // the bonnet: the scoop in the paint, its dark mouth
        K.box(1.35, 0.88, 0, 0.5, 0.07, 0.5, 0, P);
        K.rect(1.6, 0.915, 0, 0.42, 0.05, DK, { dir: 'x' });
        // the nose: the slim lamps (each a part of its own), the hexagonal mesh mouth, the splitter
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.31, 0.6, sd * 0.62, 0.05, { shape: 'rect', w: 0.34, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(2.313, 0.38, 0, 1.3, 0.24, { slats: 6 });
          K.box(2.24, 0.15, 0, 0.26, 0.025, 1.84, 0, DK);
        }, { hinge: [[2.2, 0.3, -0.8], [2.2, 0.3, 0.8]] });
        // the tall wing on two uprights over the boot lid, its endplates (the garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => {
          K.wingPlank(-2.06, 1.2, -2.42, 1.23, 0.03, -0.86, 0.86, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-2.04, 1.12], [-2.46, 1.12], [-2.46, 1.3], [-2.04, 1.27]], sd * 0.87, 0.012, B);
            K.endplate([[-2.18, 0.98], [-2.28, 0.98], [-2.32, 1.21], [-2.22, 1.21]], sd * 0.4, 0.016, DK);
          }
        }));
        // the tail: the lamps on the corners (each a part of its own), the dark band between them
        K.rect(-2.472, 0.86, 0, 0.86, 0.06, B, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.472, 0.86, sd * 0.68, 0.34, 0.1, B, { dir: '-x', part: tp }); K.tailLamp(-2.476, 0.86, sd * 0.68, 0.3, 0.07, { host: tp }); }
        // the rear bumper: the dark diffuser, two big pipes
        K.part('bumperR', () => {
          K.box(-2.4, 0.15, 0, 0.14, 0.15, 1.4, 0, DK);
          for (const sd of [-1, 1]) K.exhaust(-2.5, 0.27, sd * 0.5, 0.07, 0.2);
        }, { hinge: [[-2.35, 0.3, -0.8], [-2.35, 0.3, 0.8]] });
        for (const sd of [-1, 1]) K.mirror(0.82, 1.0, sd * 0.96, { col: P });
        K.hinge('hood', [1.02, 0.95, -0.6], [1.02, 0.95, 0.6]);
        K.hinge('trunk', [-1.92, 1.0, -0.6], [-1.92, 1.0, 0.6]);
        K.hinge('doorL', [0.95, 0.42, -0.95], [0.95, 0.88, -0.95]); K.hinge('doorR', [0.95, 0.42, 0.95], [0.95, 0.88, 0.95]);
        for (const sd of [-1, 1]) K.seat(-0.32, 0.44, sd * 0.4, { w: 0.5, back: 0.72 });
        K.seat(-1.12, 0.44, 0, { w: 1.3, back: 0.66 });
        K.box(0.8, 0.62, 0, 0.3, 0.22, 1.6, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.6, 0.34, 0, { l: 0.75, w: 0.6, h: 0.5 });
      },
    },
  });
})();
