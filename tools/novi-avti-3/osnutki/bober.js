/* Vehicle 'bober' — BOBER X: a small raised off-road hatch with four-wheel drive (invented; no real model). Signature features: 1) the
   roof rack with four round lamps on its front bar and the spare wheel lying in it, 2) the dark cladding round all four arches and along
   the sills, the silver skid plates under both bumpers, 3) the round lamps in the upright nose, the slotted grille between them, 4) the
   short upright tail, the lamps up its corners, 5) the block-tread tyres on bead-lock rims. L 4.25 W 1.90 H 1.70, wheelbase 2.60,
   overhangs F 0.85 R 0.80 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'bober', name: 'BOBER X', cat: 'teren', ord: 7, drive: 'AWD',
    desc: 'Majhen dvignjen terenec na vsa štiri kolesa, strešni nosilec z lučmi',
    // the AWD layer of the off-roaders (MEDVED 4x4): high and soft, sure on dirt and gravel, lands softly; leans in a fast corner
    phys: { mass: 1450, a: 1.15, b: 1.45, kI: 1.1, kw: 220, redline: 6400, idle: 800, gears: [3.6, 2.2, 1.55, 1.2, 0.98, 0.82], final: 4.6, rw: 0.37, cDrag: 0.58, len: 4.25, wid: 1.9, steerMax: 0.72,
      tracK: 1.0, loose: 1.25, looseDrag: 0.5, landV: 18, landK: 0.6, sway: 1.4 },
    arc: { amax: 1.68, kv: 2.1, rmin: 4.2 },
    csp: { bx: 0.12, coast: -0.05, thr: 0.02, liftP: 0.1, pwr: 0.08, out: 1.15, turn: 1.0, w: 1.0, tv: 1.1 },
    stats: { power: 5, grip: 6, weight: 5, drift: 6 },
    price: 36000, pk: 'unl', field: ['bober'],
    snd: { kind: 'i4', hz: 0.95, turbo: 0.5, loud: 1.0 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.7, y0: 0.35,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.95, lz: -0.62, y: 0.86 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.95, lz: 0.62, y: 0.86 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.8, y: 1.1 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.8, y: 1.1 },
      },
      over: { trunk: { lx: -0.9, y: 1.22, h: 0.13 } } },   // (the tailgate: its glass and the tail's face under it)
    mounts: {
      krilo: { x: -2.16, w: 0.8, part: 'trunk' },
      zarometi: { x: 2.0, y0: 0.86, lean: 0, zc: 0.6, yc: 0.86, s: 0.24, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.15 / -1.45). Seen from the chase
    // camera: the roof rack, its lamps and the spare wheel in it, the dark cladding, the block tyres
    look: {
      body: { len: 4.25, wid: 1.9, roofY: 1.7,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.25, 0.84, 0.46, 0.98, 0.76, 1.12, 0.03, 'b', 0.1],    // the tail's face: the bumper, the tailgate's foot
          [-2.2, 0.88, 0.45, 1.02, 0.8, 1.18, 0.03, 'gr', 0.1],         // the tailgate's glass from its foot
          [-2.05, 0.9, 0.44, 1.06, 0.74, 1.6, 0.05, 'r', 0.1],          // the roof's rear edge (the tail nearly upright)
          [-0.4, 0.91, 0.44, 1.08, 0.74, 1.64, 0.05, 'r', 0.1],         // the roof's top
          [0.3, 0.91, 0.44, 1.06, 0.74, 1.6, 0.05, 'gf', 0.1],          // the windscreen's top
          [1.05, 0.91, 0.45, 1.02, 0.84, 1.12, 0.05, 'b', 0.1],         // its base (the cowl)
          [1.68, 0.9, 0.44, 0.98, 0.84, 1.04, 0.05, 'b', 0.09],         // the short bonnet
          [1.92, 0.86, 0.42, 0.9, 0.78, 0.96, 0.04, 'b', 0.08],         // the nose's top
          [2.0, 0.8, 0.41, 0.8, 0.7, 0.86, 0.02, 'b', 0.07]],           // the upright nose: the round lamps, the slotted grille
        eye: { x: -0.25, y: 1.36 },
      },
      wheels: { style: 'knob', w: 0.28, rim: [0.78, 0.78, 0.8], gap: 0.06 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.1, 0.1, 0.11], D = [0.13, 0.13, 0.14], SIL = [0.7, 0.71, 0.73];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return DK;
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the pillars black (five doors), the dark cladding along the sills and round the arches, the start number, the handles
        DC.band([[-0.38, 0], [-0.26, 0], [-0.26, 1], [-0.38, 1]], B, null, 0.01);
        DC.band([[-1.6, 0], [-1.48, 0], [-1.48, 1], [-1.6, 1]], B, null, 0.01);
        DC.side([[-2.24, 0.46], [1.99, 0.46], [1.99, 0.6], [-2.24, 0.6]], DK, null, 0.006);
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.42, 0.52, sd * 0.88, sd * 0.97, DK);
        for (const sd of [-1, 1]) {
          K.number(-0.95, 0.84, sd * 0.915, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.05, 1.0, sd * 0.915, 0.12, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the roof rack: the frame on four feet, the front bar with four round lamps, the spare wheel lying in it
        for (const sd of [-1, 1]) K.box(-0.85, 1.7, sd * 0.66, 2.2, 0.04, 0.04, 0, B);
        for (const x of [-1.95, 0.25]) K.box(x, 1.7, 0, 0.04, 0.04, 1.36, 0, B);
        for (const x of [-1.9, 0.2]) for (const sd of [-1, 1]) K.box(x, 1.62, sd * 0.66, 0.05, 0.08, 0.05, 0, B);
        for (const z of [-0.5, -0.17, 0.17, 0.5]) K.headLamp(0.3, 1.8, z, 0.06, { ring: B, col: [1, 0.98, 0.9] });
        K.tyre(-1.25, 1.85, 0, { axis: 'y' });
        // the nose: the round lamps (each a part of its own), the slotted grille between them; the front bumper: the dark bumper, the
        // silver skid plate under it
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.0, 0.86, sd * 0.6, 0.1, { host: sd < 0 ? 'headL' : 'headR' }); });
        K.grille(2.003, 0.86, 0, 0.7, 0.14, { slats: 3 });
        K.part('bumperF', () => {
          K.box(1.96, 0.42, 0, 0.16, 0.2, 1.74, 0, DK);
          K.box(1.9, 0.3, 0, 0.36, 0.03, 1.1, 0, SIL);
        }, { hinge: [[1.9, 0.45, -0.7], [1.9, 0.45, 0.7]] });
        // the tail: the lamps up its corners (each a part of its own), the dark bumper, the silver skid plate
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.252, 1.08, sd * 0.74, 0.14, 0.32, B, { dir: '-x', part: tp }); K.tailLamp(-2.255, 1.08, sd * 0.74, 0.1, 0.28, { host: tp }); }
        K.part('bumperR', () => {
          K.box(-2.22, 0.42, 0, 0.14, 0.2, 1.74, 0, DK);
          K.box(-2.15, 0.32, 0, 0.3, 0.03, 1.0, 0, SIL);
          K.exhaust(-2.3, 0.4, -0.55, 0.04, 0.12);
        }, { hinge: [[-2.15, 0.45, -0.7], [-2.15, 0.45, 0.7]] });
        for (const sd of [-1, 1]) K.mirror(0.82, 1.16, sd * 0.93, { col: B });
        K.hinge('hood', [1.05, 1.12, -0.6], [1.05, 1.12, 0.6]);
        K.hinge('trunk', [-2.05, 1.6, -0.5], [-2.05, 1.6, 0.5]);
        K.hinge('doorL', [0.9, 0.58, -0.9], [0.9, 1.04, -0.9]); K.hinge('doorR', [0.9, 0.58, 0.9], [0.9, 1.04, 0.9]);
        for (const sd of [-1, 1]) K.seat(-0.2, 0.6, sd * 0.4, { w: 0.48, back: 0.7 });
        K.seat(-1.2, 0.6, 0, { w: 1.3, back: 0.62 });
        K.box(0.8, 0.8, 0, 0.3, 0.22, 1.5, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.5, 0.5, 0, { l: 0.5, w: 0.7, h: 0.44 });
      },
    },
  });
})();
