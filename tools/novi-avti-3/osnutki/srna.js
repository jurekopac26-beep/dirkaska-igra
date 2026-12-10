/* Vehicle 'srna' — SRNA TS: a fast family estate with a turbo four and front drive (invented; no real model). Signature features: 1) the
   long roof to the tail with black roof rails and a roof spoiler over the tailgate, 2) the slim lamps joined by a light line across the
   nose, the big mesh mouth under it, 3) the black window line along the side from the windscreen to the tail, 4) the lamp bar across
   the tailgate, two pipes in the dark diffuser, 5) bronze rims. L 4.62 W 1.84 H 1.46, wheelbase 2.68, overhangs F 0.92 R 1.02 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'srna', name: 'SRNA TS', cat: 'sportni', ord: 11, drive: 'FF',
    desc: 'Hiter karavan s prednjim pogonom, dolga streha, strešno krilo',
    // the FF layer of the hot hatches (LEV S, KUNA S) in a longer, heavier estate: calm, a little understeer, strong out of a corner
    phys: { mass: 1480, a: 1.02, b: 1.66, kI: 1.15, kw: 245, redline: 6800, idle: 800, gears: [3.3, 2.1, 1.5, 1.17, 0.95, 0.8], final: 3.9, rw: 0.33, cDrag: 0.4, len: 4.62, wid: 1.84, steerMax: 0.7 },
    arc: { amax: 1.76, kv: 2.1, rmin: 4.3 },
    csp: { bx: 0.1, coast: -0.045, thr: 0, liftP: 0.12, pwr: 0.03, out: 1.1, turn: 1.0, w: 1.0, tv: 1.1 },
    stats: { power: 6, grip: 7, weight: 5, drift: 4 },
    price: 42000, pk: 'ta1', field: ['srna'],
    snd: { kind: 'i4', hz: 1.0, turbo: 0.7, loud: 1.0 },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.46, y0: 0.2,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.45, h: 0.1, lx: -0.9, lz: 0, y: 1.42, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.95, lz: -0.65, y: 0.62 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.95, lz: 0.65, y: 0.62 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.72, y: 0.88 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.72, y: 0.88 },
      },
      over: { trunk: { lx: -0.92, y: 1.0, h: 0.13 } } },   // (the tailgate: its glass and the tail's face under it)
    mounts: {
      krilo: { x: -2.5, w: 0.8, part: 'spoiler' },
      zarometi: { x: 1.94, y0: 0.62, lean: 0, zc: 0.62, yc: 0.62, s: 0.3, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.02 / -1.66). Seen from the chase
    // camera: the long roof with its rails and spoiler, the lamp bar across the tailgate, the two pipes
    look: {
      body: { len: 4.62, wid: 1.84, roofY: 1.46,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.68, 0.84, 0.3, 0.82, 0.74, 0.92, 0.02, 'b', 0.11],    // the tail's face: the lamp bar, the bumper under it
          [-2.62, 0.88, 0.29, 0.86, 0.8, 0.98, 0.03, 'gr', 0.1],        // the tailgate's glass from its foot
          [-2.42, 0.9, 0.28, 0.9, 0.66, 1.37, 0.05, 'r', 0.1],          // the long roof's rear edge
          [-0.4, 0.91, 0.28, 0.92, 0.64, 1.41, 0.05, 'r', 0.1],         // the roof's top
          [0.2, 0.91, 0.28, 0.9, 0.64, 1.37, 0.05, 'gf', 0.1],          // the windscreen's top
          [1.0, 0.92, 0.29, 0.85, 0.8, 0.94, 0.05, 'b', 0.1],           // its base (the cowl)
          [1.62, 0.92, 0.28, 0.79, 0.8, 0.85, 0.05, 'b', 0.09],         // the bonnet over the front wheels
          [1.86, 0.87, 0.25, 0.7, 0.74, 0.74, 0.03, 'b', 0.08],         // the nose's top
          [1.94, 0.8, 0.24, 0.6, 0.66, 0.63, 0.02, 'b', 0.07]],         // the nose's face: the light line, the mouth
        eye: { x: -0.3, y: 1.12 },
      },
      wheels: { style: 'std', spokes: 10, w: 0.245, rim: [0.62, 0.42, 0.24], cap: [0.12, 0.12, 0.13], gap: 0.04 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], LED = [0.95, 0.96, 1.0], RED = [0.62, 0.04, 0.06];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the pillars black (four doors and the long rear windows), the dark sills, the start number on the rear doors, the handles
        DC.band([[-0.02, 0], [0.1, 0], [0.1, 1], [-0.02, 1]], B, null, 0.01);
        DC.band([[-1.12, 0], [-1.0, 0], [-1.0, 1], [-1.12, 1]], B, null, 0.01);
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.42], [XA + 0.03, 0.42]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          K.number(-0.55, 0.64, sd * 0.915, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(0.4, 0.82, sd * 0.915, 0.12, 0.024, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the black roof rails along the long roof
        for (const sd of [-1, 1]) {
          K.box(-1.0, 1.42, sd * 0.56, 2.5, 0.035, 0.05, 0, B);
          for (const x of [-2.2, 0.15]) K.box(x, 1.39, sd * 0.56, 0.08, 0.05, 0.06, 0, B);
        }
        // the nose: the slim lamps joined by the light line (each lamp a part of its own), the big mesh mouth, the lip
        K.rect(1.943, 0.62, 0, 0.62, 0.02, LED);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.945, 0.62, sd * 0.62, 0.05, { shape: 'rect', w: 0.3, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(1.943, 0.4, 0, 1.24, 0.24, { slats: 5 });
          K.box(1.88, 0.16, 0, 0.2, 0.025, 1.7, 0, DK);
        }, { hinge: [[1.85, 0.3, -0.7], [1.85, 0.3, 0.7]] });
        // the roof spoiler over the tailgate (the garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => K.wingPlank(-2.3, 1.4, -2.58, 1.37, 0.03, -0.72, 0.72, P)));
        // the tail: the lamp bar across the tailgate, the lamps on its corners (each a part of its own)
        K.rect(-2.682, 0.88, 0, 1.0, 0.03, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.682, 0.88, sd * 0.72, 0.3, 0.09, B, { dir: '-x', part: tp }); K.tailLamp(-2.686, 0.88, sd * 0.72, 0.26, 0.06, { host: tp }); }
        K.part('bumperR', () => {
          K.box(-2.62, 0.15, 0, 0.12, 0.15, 1.4, 0, DK);
          for (const sd of [-1, 1]) K.exhaust(-2.72, 0.26, sd * 0.55, 0.05, 0.18);
        }, { hinge: [[-2.55, 0.3, -0.7], [-2.55, 0.3, 0.7]] });
        for (const sd of [-1, 1]) K.mirror(0.78, 0.98, sd * 0.92, { col: B });
        K.hinge('hood', [1.0, 0.94, -0.6], [1.0, 0.94, 0.6]);
        K.hinge('trunk', [-2.42, 1.37, -0.5], [-2.42, 1.37, 0.5]);
        K.hinge('doorL', [0.95, 0.42, -0.9], [0.95, 0.88, -0.9]); K.hinge('doorR', [0.95, 0.42, 0.9], [0.95, 0.88, 0.9]);
        for (const sd of [-1, 1]) K.seat(-0.25, 0.44, sd * 0.38, { w: 0.48, back: 0.7 });
        K.seat(-1.2, 0.44, 0, { w: 1.25, back: 0.62 });
        K.box(0.75, 0.6, 0, 0.3, 0.22, 1.5, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.42, 0.34, 0, { l: 0.56, w: 0.7, h: 0.46 });
      },
    },
  });
})();
