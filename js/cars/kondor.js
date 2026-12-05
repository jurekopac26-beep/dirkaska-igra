/* Vehicle 'kondor' — KONDOR GT: a long grand tourer with a V12 at the front and rear drive (invented; no real model). Signature features:
   1) the very long bonnet with its two rows of dark louvres, the cabin set far back, 2) the fastback roof falling to a short ducktail,
   3) the gill vents behind the front wheels, 4) the slim lamp line across the tail between the corners, four pipes in two pairs, 5) the
   wide egg-crate grille low in the nose, the slim swept lamps over it. L 4.78 W 1.98 H 1.30, wheelbase 2.85, overhangs F 1.08 R 0.85 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'kondor', name: 'KONDOR GT', cat: 'super', ord: 4, drive: 'FR',
    desc: 'Dolg turni avto z V12 spredaj in zadnjim pogonom: miren v dolgih ovinkih, štirje izpuhi.',
    // the FR layer of the big front-engined cars (TIGER GT, JELEN GT): stable and fast in long corners, the tail steps out on the power
    phys: { mass: 1720, a: 1.3, b: 1.55, kI: 1.2, kw: 530, redline: 8200, idle: 900, gears: [3.1, 2.1, 1.6, 1.28, 1.05, 0.88, 0.75], final: 3.5, rw: 0.35, cDrag: 0.34, len: 4.78, wid: 1.98, steerMax: 0.7,
      tracK: 1.05, spinK: 0.3 },
    arc: { amax: 1.86, kv: 2.0, rmin: 4.5 },
    csp: { bx: 0.12, coast: -0.035, thr: 0.03, liftP: 0.12, pwr: 0.12, out: 1.25, turn: 1.0, w: 1.0, tv: 1.15 },
    stats: { power: 10, grip: 8, weight: 3, drift: 7 },
    price: 320000, pk: 'ppo', field: ['kondor'],
    paint: 0xc8281e,   // (ruby red: the user's choice 4. 12. 2026, option 1)
    expect: { t100: [3.15, 3.6], vmax: [265, 283], latG: [2.38, 2.48], d100: [23.0, 24.9] },   // (measured 3.38 / 274 / 2.43 / 24.0)
    snd: { kind: 'v12', hz: 1.0, loud: 1.15 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.3, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.96, lz: -0.66, y: 0.6 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.96, lz: 0.66, y: 0.6 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.74, y: 0.8 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.74, y: 0.8 },
      },
      over: { trunk: { lx: -0.86, y: 0.96 }, mirrorL: { lx: 0.3 }, mirrorR: { lx: 0.3 },
        quarterL: { lx: -0.494, lz: -0.94, y: 0.67, h: 0.12 }, quarterR: { lx: -0.494, lz: 0.94, y: 0.68, h: 0.12 } } },   // (the boot lid: the short deck behind the rear glass)
    mounts: {
      krilo: { x: -2.3, w: 0.84, part: 'trunk' },
      zarometi: { x: 2.38, y0: 0.6, lean: 0, zc: 0.68, yc: 0.6, s: 0.34, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.30 / -1.55). Seen from the chase
    // camera: the long bonnet and its louvres, the fastback, the lamp line across the tail, the four pipes
    look: {
      body: { len: 4.78, wid: 1.98, roofY: 1.3,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.4, 0.86, 0.3, 0.78, 0.76, 0.86, 0.02, 'b', 0.11],     // the tail's face: the lamp line, the diffuser under it
          [-2.32, 0.93, 0.29, 0.82, 0.84, 0.93, 0.03, 'b', 0.1],        // the ducktail's end
          [-1.85, 0.97, 0.28, 0.85, 0.78, 0.97, 0.03, 'gr', 0.1],       // the rear glass's foot (the fastback's long glass)
          [-0.85, 0.98, 0.28, 0.87, 0.6, 1.22, 0.05, 'r', 0.1],         // the roof's rear edge
          [-0.25, 0.98, 0.28, 0.87, 0.6, 1.25, 0.05, 'r', 0.1],         // the roof's top
          [0.18, 0.98, 0.28, 0.86, 0.62, 1.2, 0.05, 'gf', 0.1],         // the windscreen's top
          [0.92, 0.99, 0.29, 0.83, 0.84, 0.9, 0.05, 'b', 0.1],          // its base (the cowl: the long bonnet from here)
          [1.95, 0.99, 0.28, 0.77, 0.86, 0.82, 0.05, 'b', 0.09],        // the bonnet over the front wheels
          [2.26, 0.94, 0.25, 0.67, 0.8, 0.72, 0.03, 'b', 0.08],         // the nose's top
          [2.38, 0.86, 0.23, 0.57, 0.72, 0.62, 0.02, 'b', 0.07]],       // the nose's face: the lamps, the grille
        eye: { x: -0.5, y: 1.0 },
      },
      wheels: { style: 'deep', w: 0.27, wR: 0.31, rim: [0.78, 0.79, 0.8], gap: 0.03 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], RED = [0.62, 0.04, 0.06];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the dark sills, the start number on the doors, the handles; the gill vents behind the front wheels (three dark slots)
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.4], [XA + 0.03, 0.4]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          K.number(-0.35, 0.6, sd * 0.985, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.75, 0.8, sd * 0.985, 0.12, 0.022, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
          for (let i = 0; i < 3; i++) K.rect(0.62 + i * 0.09, 0.6, sd * 0.99, 0.04, 0.16, B, { dir: sd < 0 ? '-z' : 'z' });
        }
        // the long bonnet: two rows of dark louvres
        for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 1.2 + i * 0.13;
          DC.top([[x, sd * 0.3], [x + 0.07, sd * 0.3], [x + 0.07, sd * 0.5], [x, sd * 0.5]], DK, 0.004); }
        // the nose: the slim swept lamps (each a part of its own), the wide egg-crate grille low in the nose, the splitter
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.38, 0.6, sd * 0.68, 0.05, { shape: 'rect', w: 0.34, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(2.383, 0.38, 0, 1.1, 0.22, { slats: 5, frame: [0.7, 0.71, 0.73] });
          K.box(2.3, 0.15, 0, 0.28, 0.025, 1.9, 0, DK);
        }, { hinge: [[2.25, 0.3, -0.8], [2.25, 0.3, 0.8]] });
        // the ducktail (the garage's wing in its place), the slim lamp line across the tail between the corners
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.18, 0.97, -2.42, 1.0, 0.025, -0.84, 0.84, P)));
        K.rect(-2.402, 0.8, 0, 1.06, 0.025, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.402, 0.8, sd * 0.74, 0.3, 0.07, B, { dir: '-x', part: tp }); K.tailLamp(-2.406, 0.8, sd * 0.74, 0.26, 0.045, { host: tp }); }
        K.part('bumperR', () => {
          K.box(-2.34, 0.15, 0, 0.14, 0.14, 1.4, 0, DK);
          for (const z of [-0.62, -0.5, 0.5, 0.62]) K.exhaust(-2.44, 0.26, z, 0.045, 0.2);
        }, { hinge: [[-2.3, 0.3, -0.8], [-2.3, 0.3, 0.8]] });
        for (const sd of [-1, 1]) K.mirror(0.7, 0.92, sd * 0.99, { col: P });
        K.hinge('hood', [0.92, 0.9, -0.6], [0.92, 0.9, 0.6]);
        K.hinge('trunk', [-1.85, 0.97, -0.6], [-1.85, 0.97, 0.6]);
        K.hinge('doorL', [0.55, 0.42, -0.97], [0.55, 0.84, -0.97]); K.hinge('doorR', [0.55, 0.42, 0.97], [0.55, 0.84, 0.97]);
        for (const sd of [-1, 1]) K.seat(-0.5, 0.4, sd * 0.4, { w: 0.5, back: 0.68 });
        K.box(0.6, 0.58, 0, 0.3, 0.2, 1.6, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.55, 0.32, 0, { l: 0.95, w: 0.66, h: 0.48 });
      },
    },
  });
})();
