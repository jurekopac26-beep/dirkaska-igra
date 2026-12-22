/* Vehicle 'orel' — OREL GT3: a mid-engined GT3 racer (invented; no real model). Signature features: 1) the cab-forward canopy, a black
   duct on its spine from the roof's middle down onto the engine cover (the V10's air), the start number on the roof ahead of it, 2) the
   long engine cover with two rows of louvres either side of the duct, the haunches over the rear wheels, 3) the big wing with tall
   endplates on swan necks (black carbon), 4) the slanting talon tail lamps at the corners of a black mesh tail, two exhausts high in
   its middle, the big diffuser under it, 5) the slim slanting head lamps over the wide brake ducts, the bonnet's vent with the stripe
   ahead of it to the nose, the splitter and the dive planes. L 4.62 W 2.04 H 1.20, wheelbase 2.68, overhangs F 0.99 R 0.95 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the slim slanting stock lamp in the nose (u out from the car's middle, v up; metres round z
  // 0.6, y 0.4): every option takes this outline, in the stock lamp's black frame
  const SLANT = [[-0.15, -0.035], [0.15, -0.005], [0.15, 0.035], [-0.15, 0.005]];
  VEHICLE_DEFS.push({
    id: 'orel', name: 'OREL GT3', cat: 'dirkalni', ord: 7, drive: 'MR',
    desc: 'Dirkalnik GT3 z motorjem v sredini, zračnikom na strehi in velikim krilom s stranicama.',
    // the MR layer on a GT3 car (a quicker turn-in than the TIGER GT's, more lift rotation, a lighter tail to swing: kI), balanced against
    // the TIGER GT for the mixed GT3 field (tests/fleet.test.js: their autopilot laps within 1 % at Bathurst and Spa; measured -0.04 % and
    // -0.03 %, the other real circuits within 0.5 %): less drag (265 km/h against its 256), better brakes (100-0 in 20.0 m against 21.1),
    // less grip in a steady corner (amax 1.8 against 1.9: the balance of the class), the same traction off the line
    phys: { mass: 1280, a: 1.5, b: 1.18, kI: 1.14, kw: 410, redline: 8600, idle: 1100, gears: [3.1, 2.15, 1.62, 1.3, 1.08, 0.92], final: 4.25, rw: 0.345, cDrag: 0.39, len: 4.62, wid: 2.04, steerMax: 0.58,
      tracK: 1.2, brakeK: 1.22, spinK: 0.22, aero: 0.00007, loose: 0.72 },
    arc: { amax: 1.8, kv: 2.6, rmin: 4.8 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.16, pwr: 0.07, out: 1.1, turn: 1.2, w: 0.98, tv: 0.74 },   // (the MR layer: quick turn-in, lift rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 10, grip: 10, weight: 7, drift: 6 },
    price: 550000, pk: 'ppo', field: ['orel', 'tiger'],
    snd: { kind: 'v10', hz: 1.2, loud: 1.3 },
    expect: { t100: [2.7, 3.12], vmax: [258, 272], latG: [2.42, 2.53], d100: [19, 21.1] },   // (measured 2.91 / 265 / 2.47 / 20.0; the TIGER GT 2.92 / 256 / 2.61 / 21.1)
    partNames: { trunk: 'engine cover', splitter: 'front splitter', diffuser: 'diffuser', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      wiperFront: 'windscreen wiper' },
    // the race set's parts and its own: the splitter and the diffuser with their shares of the downforce; the slim head lamps parts of their
    // own on the front bumper (they go with it), each talon tail lamp with its corner of the tail; the wiper
    parts: { set: 'race', ht: 1.2, y0: 0.1,
      over: {
        bumperF: { df: 0, y: 0.3 },
        trunk: { lx: -0.62, y: 0.98 }, hood: { lx: 0.72, y: 0.8 },   // (the engine cover from the rear window's foot to the deck's lip; the bonnet from the cowl to the nose)
        doorL: { lx: 0.14, y: 0.62, h: 0.12 }, doorR: { lx: 0.14, y: 0.62, h: 0.12 }, quarterL: { h: 0.15 }, quarterR: { h: 0.15 }, mirrorL: { lx: 0.32, lz: -1.0, y: 0.98 }, mirrorR: { lx: 0.32, lz: 1.0, y: 0.98 },
        wing: { lx: -0.86, y: 1.2, h: 0.14 },
      },
      extra: {
        splitter: { z: 0, th: 0.45, m: 3, rW: 0.42, h: 0.04, lx: 0.98, lz: 0, f: 0, df: 0.3 },
        diffuser: { z: 1, th: 0.55, m: 4, rW: 0.42, h: 0.05, lx: -0.85, lz: 0, f: 0.1, df: 0.15 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: 1.07, lz: -0.59, y: 0.4, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: 1.07, lz: 0.59, y: 0.4, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -0.92, lz: -0.74, y: 0.76 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -0.92, lz: 0.74, y: 0.76 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.4, lz: -0.05, y: 0.87 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the engine cover's lip, in the wing's part (in place of the wing on
    // its swan necks); the head lamps in the place of the slim slanting lamps (every option in their outline, SLANT, in their black frame),
    // in the lamps' parts; the rims
    mounts: {
      krilo: { x: -2.06, w: 0.86, part: 'wing' },
      zarometi: { x: 2.492, y0: 0.4, lean: 0, zc: 0.6, yc: 0.4, s: 0.33, hosts: ['headL', 'headR'], shape: SLANT, bulge: 0, ringW: 0.008 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.5 / -1.18): one loft, the standard
    // regions (the bonnet, the engine cover with the rear window, the fenders, the doors with their glass, the quarters with the haunches'
    // outer slopes, the bumpers) and the racing parts drawn on: the splitter, the dive planes, the diffuser, the wing on its swan necks.
    // Seen from the chase camera: the duct on the spine, the louvres, the number on the roof, the wing's endplates, the talon lamps
    look: {
      body: { len: 4.62, wid: 2.04, wz: 0.2,
        //       x      w     yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-2.13, 0.95, 0.24, 0.8, 0.88, 0.89, 0.005, 'b', 0.1],    // the tail panel (the cap): the talon lamps, the mesh, the exhausts
          [-2.07, 1.0, 0.2, 0.84, 0.92, 0.94, 0.01, 'b', 0.1],          // the deck's lip
          [-1.66, 1.02, 0.16, 0.86, 0.88, 0.94, -0.01, 'b', 0.1],       // behind the rear wheels: the haunches' crests, the deck between them
          [-1.18, 1.02, 0.15, 0.88, 0.82, 0.97, -0.02, 'b', 0.1],       // the rear axle: the haunches at their highest, the engine cover sunk between
          [-0.95, 1.0, 0.15, 0.88, 0.62, 1.04, 0.03, 'gr', 0.1],        // the rear window's foot (a small upright pane under the roof's edge)
          [-0.72, 0.97, 0.15, 0.88, 0.53, 1.15, 0.035, 'r', 0.1],       // the roof's rear edge
          [0.2, 0.95, 0.15, 0.87, 0.54, 1.17, 0.03, 'gf', 0.1],         // the windscreen's top (the canopy narrow over the wide body)
          [0.98, 0.99, 0.16, 0.79, 0.8, 0.85, 0.02, 'b', 0.1],          // the windscreen's base (the cowl: far forward, the cab forward)
          [1.5, 1.01, 0.16, 0.77, 0.86, 0.81, -0.03, 'b', 0.1],         // the front axle: the fenders' crests, the bonnet sunk between them
          [2.15, 0.98, 0.14, 0.62, 0.84, 0.66, -0.02, 'b', 0.09],
          [2.4, 0.92, 0.13, 0.5, 0.78, 0.53, -0.01, 'b', 0.08],
          [2.49, 0.85, 0.12, 0.44, 0.71, 0.47, 0, 'b', 0.07]],          // the nose (the cap: the lamps, the ducts, the grille)
        eye: { x: -0.32, y: 0.98, style: 'closed' },
        door: [0.95, -0.3], bumpF: 0.3, bumpR: 0.24, bumpY: [0.3, 0.46], cage: true,
        decalX: -0.02, decalY: 1.2, decalS: 0.5,                       // (the start number on the roof ahead of the duct)
        crush: { x0: -0.7, x1: 0.42, z: 0.55 } },                       // (the roof and the windscreen's top)
      hi: true, budget: { outer: 1460, inner: 1800 }, budgetHi: { inner: 2100 },   // (its cockpit: the bucket with its harness, the wheel, the dashboard's display, the pedals, the console, the doors' cards: the inner
                                 //  block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
                                 //  (and its engine bay, the V10 behind the cockpit: 1756 of 1800; Visoki, look.hi, 2074 of 2100; the outer shell as before)
                                 //  (and its underside for the garage's lift, sub-range 'dno': 76 in the outer shell, 1448 of 1460; Visoki 444, 1816 of 2400)
      wheels: { style: 'slick', w: 0.3, wR: 0.33, gap: 0.05 },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, D = K.dark, G = K.GLASS, RED = K.rgb(0xd0141a), MESH = [0.05, 0.05, 0.055];
        // ---- the shell: the paint, the glass (windscreen, side windows, the small rear window), the tuck all round black (the skirts) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return B;
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P, colLow: B, cut: 0.2, high: 'bumperF' }, rear: { col: P, colLow: B } } });   // (the nose's black lip over the splitter, the tail's black foot)
        const D2 = L.decal, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        // the skirts black from arch to arch, a line in the stripe colour over them
        D2.side([[XA + 0.04, 0.1], [XB - 0.04, 0.1], [XB - 0.04, 0.29], [XA + 0.04, 0.29]], B, null, 0.005);
        D2.side([[XA + 0.04, 0.3], [XB - 0.04, 0.3], [XB - 0.04, 0.33], [XA + 0.04, 0.33]], S, null, 0.005);
        // the greenhouse: the A-pillars and the B-pillar black (a canopy of glass and black over the paint)
        D2.band([[0.2, 0.0], [0.34, 0.0], [0.34, 1.0], [0.2, 1.0]], B, null, 0.006);
        D2.band([[-0.34, 0.0], [-0.24, 0.0], [-0.24, 1.0], [-0.34, 1.0]], B, null, 0.006);
        // the side intakes on the haunches ahead of the rear wheels (black, raked back), the vents behind the front wheels
        D2.side([[-0.42, 0.42], [-0.66, 0.42], [-0.78, 0.8], [-0.5, 0.8]], B, null, 0.006);
        D2.side([[0.98, 0.42], [1.08, 0.42], [1.02, 0.7], [0.94, 0.7]], B, null, 0.006);
        // the bonnet: its vent (black, with slats) and the stripe ahead of it down to the nose; the louvres on the fenders' crests
        D2.top([[1.62, -0.36], [2.02, -0.3], [2.02, 0.3], [1.62, 0.36]], B, 0.012);
        for (let i = 0; i < 3; i++) { const x = 1.68 + i * 0.1; D2.top([[x, -0.32], [x + 0.035, -0.32], [x + 0.035, 0.32], [x, 0.32]], D, 0.016); }
        D2.top([[2.04, -0.13], [2.47, -0.1], [2.47, 0.1], [2.04, 0.13]], S, 0.01);
        for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 1.22 + i * 0.09; D2.top([[x, s * 0.62], [x + 0.04, s * 0.62], [x + 0.04, s * 0.88], [x, s * 0.88]], B, 0.008); }
        // the engine cover: the stripe on the spine behind the duct, two rows of louvres either side of it
        D2.top([[-2.06, -0.12], [-1.12, -0.12], [-1.12, 0.12], [-2.06, 0.12]], S, 0.008);
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -1.32 - i * 0.085; D2.top([[x - 0.04, s * 0.2], [x, s * 0.2], [x, s * 0.56], [x - 0.04, s * 0.56]], B, 0.008); }
        // the start number on the doors
        for (const s of [-1, 1]) K.number(0.32, 0.56, s * 0.962, 0.3, { dir: s < 0 ? '-z' : 'z', host: s < 0 ? 'doorL' : 'doorR' });
        // ---- the duct on the spine: from the roof's middle back over the rear window onto the engine cover, its mouth facing forward (black
        //      carbon; the body's, whole: a crushed roof takes it down with it) ----
        K.part('body', () => {
          const R = (x, w, h) => { const y = K.topY(x, 0); return [[x, y - 0.03, -w], [x, y - 0.03, w], [x, y + h, w * 0.86], [x, y + h, -w * 0.86]]; };
          K.skin([R(-0.3, 0.15, 0.1), R(-0.55, 0.17, 0.11), R(-0.9, 0.17, 0.09), R(-1.12, 0.13, 0.02)], B, MESH, B);
        }, { noCrush: true, noDent: true });
        // ---- the nose: the slim slanting lamps (parts of their own on the bumper; the garage's in their place, in their frame), the wide
        //      brake ducts under them, the radiator's grille, the tow strap ----
        K.deli('zarometi', () => { for (const s of [-1, 1]) K.headLamp(2.492, 0.4, s * 0.6, 0.04, { pts: SLANT, d: 0.02, ring: B, ringW: 0.01, host: s < 0 ? 'headL' : 'headR' }); }, (zn) => {
          if (zn) for (const s of [-1, 1]) K.box(2.48, 0.355, s * 0.6, 0.02, 0.09, 0.33, 0, B, null, false, { host: s < 0 ? 'headL' : 'headR' }); });   // (the stock lamp's frame round the garage's)
        K.grille(2.494, 0.27, 0, 0.66, 0.2, { slats: 2, host: 'bumperF' });
        for (const s of [-1, 1]) K.rect(2.494, 0.25, s * 0.6, 0.26, 0.13, B, { host: 'bumperF' });
        K.rect(2.495, 0.17, -0.4, 0.05, 0.06, RED, { host: 'bumperF' });
        // the dive planes on the bumper's corners (two a side, their trailing edges up: thin, a face over and one under)
        const fin = (pts, col, o) => { K.face(pts, col, o); K.face(pts.slice().reverse().map(p => [p[0], p[1] - 0.01, p[2]]), col, o); };
        K.part('bumperF', () => { for (const s of [-1, 1]) for (const [x0, y0, x1, y1] of [[2.46, 0.38, 2.28, 0.43], [2.48, 0.25, 2.3, 0.31]]) {
          const q = [[x0, y0, s * 0.86], [x1, y1, s * 0.93], [x1, y1, s * 1.0], [x0, y0, s * 0.97]]; fin(s < 0 ? q.slice().reverse() : q, B);
        } }, { hinge: [[2.24, 0.45, -0.8], [2.24, 0.45, 0.8]] });
        // the splitter under the nose (its top, its underside, its leading edge)
        K.part('splitter', () => { const q = [[2.0, 0.1, -0.96], [2.0, 0.1, 0.96], [2.46, 0.1, 0.96], [2.56, 0.1, 0.8], [2.56, 0.1, -0.8], [2.46, 0.1, -0.96]];
          fin(q, B); K.rect(2.56, 0.095, 0, 1.6, 0.01, B); }, { hinge: [[2.0, 0.09, -0.9], [2.0, 0.09, 0.9]] });
        // ---- the tail: the black mesh between the lamps (the engine's heat), the talon lamps slanting up to the corners (each with its
        //      corner of the tail a part of its own), the exhausts high in the mesh, the rain light, the deck's lip ----
        K.rect(-2.132, 0.62, 0, 1.1, 0.3, MESH, { dir: '-x' });
        for (const s of [-1, 1]) { const tp = s < 0 ? 'tailL' : 'tailR';
          K.face([[-2.131, 0.7, s * 0.56], [-2.131, 0.7, s * 0.93], [-2.133, 0.86, s * 0.93], [-2.133, 0.84, s * 0.56]].map((p, i, a) => s < 0 ? a[a.length - 1 - i] : p), B, { host: tp });
          for (const [dy, zi, zo] of [[0.0, 0.6, 0.9], [-0.055, 0.66, 0.9]]) K.tailLamp(-2.134, 0.775 + dy, 0, 0, 0, { pts: [[s * zi, -0.012], [s * zo, 0.03], [s * zo, 0.048], [s * zi, 0.006]].map((p, i, a) => s < 0 ? a[a.length - 1 - i] : p), d: 0.02, host: tp });
          K.exhaust(-2.16, 0.6, s * 0.14, 0.055, 0.26, { n: 8, col: [0.5, 0.47, 0.44], part: 'body' }); }
        K.rect(-2.134, 0.4, 0, 0.14, 0.05, RED, { dir: '-x', host: 'bumperR' });
        K.box(-2.075, 0.935, 0, 0.03, 0.025, 1.7, 0, B, null, false, { part: 'trunk' });
        // the diffuser: the ramp up to the tail, its fins (thin: a face either side)
        K.part('diffuser', () => {
          K.face([[-1.7, 0.12, 0.78], [-2.16, 0.36, 0.78], [-2.16, 0.36, -0.78], [-1.7, 0.12, -0.78]], B);   // (its underside: seen from behind)
          for (const z of [-0.74, -0.32, 0.32, 0.74]) { const q = [[-1.76, 0.115, z], [-2.18, 0.365, z], [-2.18, 0.115, z]]; K.face(q, B); K.face(q.slice().reverse(), B); }
        }, { hinge: [[-1.7, 0.12, -0.7], [-1.7, 0.12, 0.7]] });
        // ---- the wing: the main plane (an airfoil, black carbon: it reads over the deck from the chase camera), the flap over its trailing
        //      edge, the tall endplates, the swan necks over its leading edge (all black) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          const AF = [[-1.86, 1.215], [-1.88, 1.236], [-1.96, 1.25], [-2.06, 1.26], [-2.19, 1.272], [-2.2, 1.263], [-2.06, 1.243], [-1.96, 1.227], [-1.88, 1.207]];
          K.skin([-0.92, 0.92].map(z => AF.map(([x, y]) => [x, y, z])), B);   // (its ends in the endplates)
          K.wingPlank(-2.12, 1.288, -2.22, 1.31, 0.012, -0.92, 0.92, B);
          for (const s of [-1, 1]) {
            const ep = [[-1.8, 1.13, s * 0.925], [-2.26, 1.09, s * 0.925], [-2.26, 1.37, s * 0.925], [-1.85, 1.31, s * 0.925]]; K.face(ep, B); K.face(ep.slice().reverse(), B);   // (thin: a face either side)
            const path = [[-1.62, 0.945], [-1.67, 1.17], [-1.74, 1.29], [-1.83, 1.31], [-1.93, 1.27]], wd = [0.08, 0.065, 0.055, 0.05, 0.055], t = 0.014;
            K.skin(path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / tl, ny = (b[0] - a[0]) / tl, h = wd[i] / 2;
              return [[p[0] + nx * h, p[1] + ny * h, s * 0.4 - t], [p[0] + nx * h, p[1] + ny * h, s * 0.4 + t], [p[0] - nx * h, p[1] - ny * h, s * 0.4 + t], [p[0] - nx * h, p[1] - ny * h, s * 0.4 - t]]; }), B);   // (its ends in the deck and the wing)
          }
        }), { noCrush: true, noDent: true, hinge: [[-1.62, 0.95, -0.4], [-1.62, 0.95, 0.4]] });
        // ---- the wide arches' lips (in the fenders and the quarters) ----
        for (const s of [-1, 1]) { K.flare(K.fx, 0.4, 0.45, s * 0.98, s * 1.02, P, { n: 5 }); K.flare(K.rx, 0.4, 0.45, s * 0.99, s * 1.025, P, { n: 5 }); }
        // ---- the mirrors (black, on stalks from the doors' tops), the wiper ----
        for (const s of [-1, 1]) { K.mirror(0.74, 0.99, s * 1.04, { w: 0.16, h: 0.07, d: 0.12, col: B, arm: B, z0: s * 0.95 });
          K.bar([0.8, 0.86, s * 0.95], [0.75, 0.97, s * 1.0], 0.016, B, { n: 4, part: s < 0 ? 'mirrorL' : 'mirrorR' }); }
        K.bar([0.95, 0.86, -0.5], [0.9, 0.875, 0.24], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the hinges: the bonnet at the cowl, the engine cover at the rear window's foot, the doors at their front edges, the bumpers ----
        K.hinge('hood', [0.99, 0.85, -0.6], [0.99, 0.85, 0.6]);
        K.hinge('trunk', [-0.96, 1.03, -0.5], [-0.96, 1.03, 0.5]);
        for (const s of [-1, 1]) K.hinge(s < 0 ? 'doorL' : 'doorR', [0.95, 0.25, s * 0.98], [0.95, 0.8, s * 0.98]);
        K.hinge('bumperR', [-2.0, 0.46, -0.85], [-2.0, 0.46, 0.85]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cockpit (a block of its own, below), the
        //      cage; the V10 behind the firewall, the radiator in the nose, the fuel cell ahead of the engine ----
        // the cockpit, as a GT3 racer's: one bucket on the left with its halo and the six-point harness, the butterfly wheel with its
        // display, buttons and paddles, the carbon dashboard with the display under its hood and the shift lights, the pedal box, the console
        // with the switches, the master switch, the extinguisher's pull and the brake balance lever (the gears: the paddles), the doors'
        // carbon cards with their pull straps, the floor's plates, the firewall, the extinguisher and the boxes on the right. Nothing hangs
        // from the roof and nothing stands higher than the old seat's back: the roof's room to cave in (crash.test.mjs)
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 3 }, IN, x), DZ = -0.34, BK = [-1, 0, 0];
          const CF = [0.085, 0.085, 0.095], CF2 = [0.14, 0.14, 0.155], ALU = [0.56, 0.57, 0.6], FLR = [0.27, 0.27, 0.29], CLOTH = [0.12, 0.12, 0.135], BELT = [0.78, 0.1, 0.1], SCR = [0.03, 0.05, 0.07], WHT = [0.92, 0.92, 0.9];
          const GRN = [0.15, 0.75, 0.25], AMB = [0.95, 0.6, 0.1], BLU = [0.15, 0.4, 0.9], YEL = [0.92, 0.82, 0.15];
          const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const UP = [0, 1, 0];
          // the floor: the painted plate, the heel plate under the pedals, the foot rest, the tunnel up the middle, the firewall behind
          face([[-0.72, 0.2, -0.84], [0.95, 0.2, -0.84], [0.95, 0.2, 0.84], [-0.72, 0.2, 0.84]], FLR, UP, IN);
          face([[0.42, 0.204, DZ - 0.2], [0.86, 0.204, DZ - 0.2], [0.86, 0.204, DZ + 0.2], [0.42, 0.204, DZ + 0.2]], ALU, UP, IN);
          face([[0.72, 0.21, DZ - 0.33], [0.72, 0.21, DZ - 0.22], [0.88, 0.36, DZ - 0.22], [0.88, 0.36, DZ - 0.33]], ALU, [-0.7, 0.7, 0], IN);
          K.box(-0.02, 0.195, 0, 1.36, 0.12, 0.2, 0, CF, CF2, true, IN);
          face([[-0.722, 0.2, -0.84], [-0.722, 0.2, 0.84], [-0.722, 0.86, 0.84], [-0.722, 0.86, -0.84]], ALU, [1, 0, 0], IN);
          // the dashboard: one carbon skin across (its top under the cowl's, its face falling to the knees); the display's hood on the left
          // with the screen in it: the shift lights along its top (green, amber, red), the gear's big figure, the bars of its read-outs
          const prof = (z) => [[0.93, 0.8], [0.52, 0.775], [0.36, 0.745], [0.33, 0.66], [0.37, 0.53], [0.55, 0.49], [0.9, 0.52]].map(([x, y]) => [x, y, z]);
          K.skin([-0.84, 0, 0.84].map(prof), (k, e) => e === 2 || e === 3 ? CF2 : CF, CF, CF, IN);
          K.box(0.43, 0.745, DZ, 0.2, 0.1, 0.3, 0, CF, CF2, true, IN);
          face([[0.328, 0.755, DZ - 0.13], [0.328, 0.755, DZ + 0.13], [0.328, 0.835, DZ + 0.13], [0.328, 0.835, DZ - 0.13]], SCR, BK, IN);
          for (let i = 0; i < 8; i++) { const z = DZ - 0.105 + i * 0.03; face([[0.326, 0.815, z - 0.011], [0.326, 0.815, z + 0.011], [0.326, 0.828, z + 0.011], [0.326, 0.828, z - 0.011]], i < 4 ? GRN : i < 6 ? AMB : BELT, BK, IN); }
          face([[0.326, 0.765, DZ - 0.022], [0.326, 0.765, DZ + 0.022], [0.326, 0.806, DZ + 0.022], [0.326, 0.806, DZ - 0.022]], WHT, BK, IN);
          for (const [z0, z1, y, c] of [[-0.115, -0.04, 0.792, BLU], [-0.115, -0.06, 0.772, AMB], [0.04, 0.115, 0.792, GRN], [0.06, 0.115, 0.772, YEL]]) face([[0.326, y, DZ + z0], [0.326, y, DZ + z1], [0.326, y + 0.012, DZ + z1], [0.326, y + 0.012, DZ + z0]], c, BK, IN);
          // the steering wheel (a butterfly: the carbon body with its display and buttons, a grip either side, the paddles behind it, the hub
          // on its quick release, the column into the dashboard): W(u, v, d) a point u to the right, v up the wheel's face, d down the column
          { const C = [0.1, 0.7, DZ], ax = [0.94, -0.34], e2 = [0.34, 0.94], W = (u, v, d) => [C[0] + e2[0] * v + ax[0] * d, C[1] + e2[1] * v + ax[1] * d, C[2] + u], TO = [-ax[0], -ax[1], 0];
            K.plate([W(-0.105, -0.055, 0), W(0.105, -0.055, 0), W(0.105, 0.05, 0), W(-0.105, 0.05, 0)], 0.022, CF2, IN);
            for (const sd of [-1, 1]) { const g = [[0.1, 0.05], [0.15, 0.075], [0.168, 0.0], [0.15, -0.085], [0.1, -0.055]];
              for (let i = 0; i < 4; i++) K.bar(W(sd * g[i][0], g[i][1], 0), W(sd * g[i + 1][0], g[i + 1][1], 0), 0.017, CLOTH, inn());
              const pd = [W(sd * 0.05, -0.015, 0.035), W(sd * 0.175, -0.03, 0.035), W(sd * 0.175, 0.045, 0.035), W(sd * 0.05, 0.03, 0.035)]; K.face(pd, ALU, IN); K.face(pd.slice().reverse(), ALU, IN); }
            face([W(-0.045, -0.012, -0.013), W(0.045, -0.012, -0.013), W(0.045, 0.036, -0.013), W(-0.045, 0.036, -0.013)], SCR, TO, IN);
            face([W(-0.035, 0.02, -0.0135), W(0.02, 0.02, -0.0135), W(0.02, 0.03, -0.0135), W(-0.035, 0.03, -0.0135)], GRN, TO, IN);
            for (const [u, v, c] of [[-0.08, 0.025, BELT], [-0.08, -0.005, GRN], [-0.08, -0.035, BLU], [0.08, 0.025, YEL], [0.08, -0.005, WHT], [0.08, -0.035, AMB], [-0.03, -0.036, AMB], [0.03, -0.036, BLU]])
              face([W(u - 0.011, v - 0.009, -0.0135), W(u + 0.011, v - 0.009, -0.0135), W(u + 0.011, v + 0.009, -0.0135), W(u - 0.011, v + 0.009, -0.0135)], c, TO, IN);
            K.cyl(W(0, 0, 0.011), W(0, 0, 0.06), 0.04, ALU, inn({ n: 6, capA: null, capB: null }));
            K.bar(W(0, 0, 0.06), W(0, 0, 0.3), 0.024, CF2, inn({ n: 5 })); }
          // the bucket (a carbon shell, the cloth on it): the cushion, the thighs' and the ribs' bolsters, the back, the halo either side of
          // the helmet, the head's pad; the harness: the shoulder belts over the back's top to the cage, the lap belts, the buckle
          { const x0 = -0.3, z = DZ;
            K.box(x0, 0.2, z, 0.44, 0.1, 0.38, 0, CF, CLOTH, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 + 0.01, 0.28, z + s2 * 0.2, 0.44, 0.1, 0.05, 0, CF, CF2, true, IN);
            K.plate([[x0 - 0.2, 0.3, z - 0.18], [x0 - 0.2, 0.3, z + 0.18], [x0 - 0.39, 0.9, z + 0.17], [x0 - 0.39, 0.9, z - 0.17]], 0.07, CLOTH, IN);
            for (const s2 of [-1, 1]) {
              K.plate([[x0 - 0.2, 0.36, z + s2 * 0.2], [x0 - 0.07, 0.4, z + s2 * 0.2], [x0 - 0.2, 0.7, z + s2 * 0.2], [x0 - 0.33, 0.7, z + s2 * 0.2]], 0.045, CF2, IN);
              K.plate([[x0 - 0.36, 0.74, z + s2 * 0.16], [x0 - 0.17, 0.77, z + s2 * 0.16], [x0 - 0.2, 0.93, z + s2 * 0.16], [x0 - 0.41, 0.94, z + s2 * 0.16]], 0.04, CF2, IN);
              K.bar([x0 - 0.42, 0.86, z + s2 * 0.075], [x0 - 0.35, 0.9, z + s2 * 0.075], 0.022, BELT, inn());             // (from the cage's bar over the back's top)
              K.bar([x0 - 0.35, 0.9, z + s2 * 0.075], [x0 - 0.06, 0.36, z + s2 * 0.03], 0.022, BELT, inn());               // (down the chest to the buckle)
              K.bar([x0 - 0.06, 0.345, z + s2 * 0.03], [x0 - 0.12, 0.3, z + s2 * 0.19], 0.02, BELT, inn()); }             // (the lap belt)
            K.plate([[x0 - 0.355, 0.8, z - 0.1], [x0 - 0.355, 0.8, z + 0.1], [x0 - 0.385, 0.92, z + 0.1], [x0 - 0.385, 0.92, z - 0.1]], 0.05, CF2, IN);
            K.box(x0 - 0.05, 0.325, z, 0.05, 0.04, 0.06, 0, ALU, ALU, true, IN); }
          // the pedal box: three pedals standing on the floor (the throttle slim and tall, the brake and the clutch wide), their arms
          for (const [dz, w, c] of [[-0.1, 0.035, ALU], [0.0, 0.045, ALU], [0.11, 0.025, ALU]]) {
            face([[0.78, 0.29, DZ + dz - w], [0.78, 0.29, DZ + dz + w], [0.81, 0.39, DZ + dz + w], [0.81, 0.39, DZ + dz - w]], c, [-0.95, 0.3, 0], IN);
            K.bar([0.8, 0.33, DZ + dz], [0.87, 0.21, DZ + dz], 0.012, CF2, inn()); }
          K.box(0.9, 0.2, DZ, 0.08, 0.14, 0.34, 0, CF2, CF2, true, IN);
          // the console (from the dashboard down onto the tunnel): the switch panel with two rows of toggles under their lamps, the master
          // switch (red), the extinguisher's pull (red, a T), two round gauges over the panel (oil, water); the brake balance lever on the tunnel
          K.plate([[0.36, 0.6, -0.1], [0.36, 0.6, 0.1], [0.14, 0.33, 0.1], [0.14, 0.33, -0.1]], 0.03, CF2, IN);
          { const Pn = (t, zz) => [0.345 - 0.22 * t, 0.612 - 0.27 * t, zz], OUT = [-0.77, 0.63, 0];
            for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const zz = -0.066 + i * 0.044, t = 0.2 + r * 0.3;
              face([Pn(t, zz - 0.006), Pn(t, zz + 0.006), Pn(t + 0.11, zz + 0.006), Pn(t + 0.11, zz - 0.006)], ALU, OUT, IN);
              face([Pn(t - 0.07, zz - 0.009), Pn(t - 0.07, zz + 0.009), Pn(t - 0.02, zz + 0.009), Pn(t - 0.02, zz - 0.009)], [GRN, AMB, BLU, YEL][(i + r) % 4], OUT, IN); }
            K.box(0.175, 0.385, 0.06, 0.04, 0.045, 0.04, 0, BELT, BELT, true, IN);
            K.bar([0.185, 0.39, -0.055], [0.15, 0.45, -0.055], 0.008, ALU, inn()); K.bar([0.15, 0.45, -0.085], [0.15, 0.45, -0.025], 0.012, BELT, inn()); }
          for (const dz of [-0.05, 0.05]) { K.discX(0.326, 0.68, dz, 0.04, 8, ALU, -1, IN); K.discX(0.324, 0.68, dz, 0.033, 8, SCR, -1, IN);
            face([[0.322, 0.676, dz - 0.003], [0.322, 0.684, dz + 0.003], [0.322, 0.705, dz + (dz < 0 ? 0.018 : -0.014)]], BELT, BK, IN); }
          K.bar([-0.02, 0.315, 0.04], [-0.07, 0.47, 0.04], 0.009, ALU, inn()); K.box(-0.072, 0.465, 0.04, 0.04, 0.04, 0.04, 0, BELT, BELT, true, IN);
          // the right side (no seat): the extinguisher's bottle in its two straps, the control unit and the logger on the floor
          K.cyl([-0.2, 0.275, 0.4], [-0.58, 0.275, 0.4], 0.07, BELT, inn({ n: 6, capA: ALU, capB: ALU }));
          for (const x of [-0.3, -0.48]) K.box(x, 0.2, 0.4, 0.03, 0.15, 0.16, 0, ALU, ALU, true, IN);
          K.box(0.3, 0.2, 0.42, 0.26, 0.07, 0.2, 0, ALU, [0.4, 0.41, 0.44], true, IN);
          K.box(0.02, 0.2, 0.52, 0.16, 0.05, 0.12, 0, CF2, BLU, true, IN);
          // the doors' cards (inside each door, going with it): the carbon panel, the lighter inset, the pull strap (red), the latch's lever
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.89, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.32, 0.56, z, 1.2, 0.46, CF, Object.assign({ dir }, oo));
            K.rect(0.3, 0.6, z - sd * 0.002, 0.9, 0.2, CF2, Object.assign({ dir }, oo));
            K.rect(0.5, 0.7, z - sd * 0.004, 0.2, 0.035, BELT, Object.assign({ dir }, oo));
            K.bar([0.1, 0.72, z - sd * 0.005], [0.16, 0.7, z - sd * 0.03], 0.009, ALU, { n: 3, inner: true, host }); } }
        const hoop = (s) => [[[-0.72, 0.17, s * 0.8], [-0.72, 0.86, s * 0.84]], [[-0.72, 0.86, s * 0.84], [-0.7, 1.1, s * 0.48]], [[-0.7, 1.1, s * 0.48], [0.12, 1.12, s * 0.5]],
          [[0.12, 1.12, s * 0.5], [0.66, 0.66, s * 0.82]], [[-0.72, 0.45, s * 0.86], [0.6, 0.48, s * 0.84]]];   // (the main hoop, the roof and A-pillar bars, the door bars)
        K.cage(hoop(-1).concat(hoop(1), [[[-0.7, 1.1, -0.48], [-0.7, 1.1, 0.48]], [[-0.72, 0.17, 0.8], [-0.7, 1.1, -0.48]]]), 0.022, null, { n: 4 });
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never crushed (sub-range 'dno' of the body). A
        //      mid-engined racing car with rear drive: a flat carbon floor from the splitter to the diffuser, the skid plank along its
        //      middle, no shaft under the cockpit. The floor opens in a channel across at each axle: in the front one the chassis' foot
        //      with the lower wishbones (flat blades) either side, in the rear one the sump's and the final drive's guard with the half
        //      shafts and the lower wishbones. The exhaust is not down here: it runs over the diffuser to the tail's mesh (no garage
        //      exhaust on this car). Visoki: the steering rack with its boots and track rods, the anti-roll bars with their links, the
        //      brake lines to the wheels, the shafts' boots, the toe links, the four air jacks' feet, the fuel cell's plate with its
        //      drain, the gearbox's hatch, the strakes ahead of the rear wheels, the floor's fasteners ----
        { const CFL = [0.085, 0.085, 0.095], CFL2 = [0.115, 0.115, 0.125], PLK = [0.33, 0.23, 0.14], STL = [0.22, 0.22, 0.235], ALU = [0.48, 0.49, 0.51], ALU2 = [0.36, 0.37, 0.39], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const WZ = 0.6, YF = 0.15, hi = K.hi;   // (WZ: just inside the wheel houses' inner walls; YF: the floor's height, the shell's foot)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const DN = [0, -1, 0];
          const pan = (x0, y0, x1, y1, w, col, zc) => fc([[x0, y0, (zc || 0) - w], [x1, y1, (zc || 0) - w], [x1, y1, (zc || 0) + w], [x0, y0, (zc || 0) + w]], col || CFL, DN);   // (a strip of the floor from x0 to x1, half width w, seen from below)
          // (a channel across the floor at an axle: its two walls and its roof)
          const chan = (x0, x1, yr) => { for (const [x, sg] of [[x0, 1], [x1, -1]]) fc([[x, YF, -WZ], [x, yr, -WZ], [x, yr, WZ], [x, YF, WZ]], CFL, [sg, 0, 0]); pan(x0, yr, x1, yr, WZ, CFL2); };
          // (an open-topped trough hanging in a channel: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a wishbone's leg: a flat blade from the chassis to the upright, seen from below)
          const blade = (a, b, w) => fc([[a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]], STL, DN);
          const XF = K.arches[0].x, XR = K.arches[1].x, CH = 0.16;   // (the axles; a channel's half length)
          K.part('body', () => {
            pan(1.9, YF, 2.0, 0.1, 0.9); pan(XF + CH, YF, 1.9, YF, WZ);   // from the splitter's heel back, between the front wheel houses
            chan(XF - CH, XF + CH, 0.25);
            pan(1.1, YF, XF - CH, YF, WZ); pan(-0.78, YF, 1.1, YF, 0.88);   // under the cockpit, sill to sill
            pan(XR + CH, YF, -0.78, YF, WZ);
            chan(XR - CH, XR + CH, 0.29);
            pan(-1.58, YF, XR - CH, YF, WZ); pan(-1.7, 0.12, -1.58, YF, 0.78);   // under the gearbox to the diffuser's throat
            pan(XR + CH, 0.144, XF - CH, 0.144, 0.15, PLK);   // the skid plank
            tub(XF - 0.13, XF + 0.13, 0, 0.27, 0.165, 0.25, 0.02, CFL2, STL);   // the chassis' foot between the front wishbones
            tub(XR - 0.12, XR + 0.12, 0, 0.19, 0.17, 0.29, 0.03, ALU2, ALU);   // the sump's and the final drive's guard
            for (const sd of [-1, 1]) {
              for (const dx of [-0.13, 0.13]) { blade([XF + dx, 0.2, sd * 0.29], [XF + dx * 0.15, 0.215, sd * 0.64], 0.016); blade([XR + dx, 0.21, sd * 0.22], [XR + dx * 0.15, 0.225, sd * 0.64], 0.016); }   // the lower wishbones
              K.bar([XR, 0.25, sd * 0.2], [XR, 0.3, sd * 0.64], 0.02, STL, { n: hi ? 6 : 3 });   // the half shafts
            }
            if (hi) {
              K.cyl([XF + 0.075, 0.215, -0.25], [XF + 0.075, 0.215, 0.25], 0.016, ALU2, { n: 6, capA: null, capB: null });   // the steering rack ahead of the axle, its boots and track rods
              K.bar([XF - 0.09, 0.225, -0.5], [XF - 0.09, 0.225, 0.5], 0.009, STL, { n: 4 });   // the front anti-roll bar
              K.bar([XR - 0.1, 0.24, -0.5], [XR - 0.1, 0.24, 0.5], 0.009, STL, { n: 4 });   // the rear one
              for (const sd of [-1, 1]) {
                K.cyl([XF + 0.075, 0.215, sd * 0.25], [XF + 0.075, 0.216, sd * 0.34], 0.024, RUB, { n: 5, capA: null, capB: null, r2: 0.011 });
                K.bar([XF + 0.075, 0.216, sd * 0.34], [XF + 0.1, 0.225, sd * 0.64], 0.007, STL, { n: 3 });
                K.bar([XF - 0.09, 0.225, sd * 0.5], [XF - 0.03, 0.218, sd * 0.56], 0.006, ALU, { n: 3 });   // the bars' drop links
                K.bar([XR - 0.1, 0.24, sd * 0.5], [XR - 0.03, 0.228, sd * 0.56], 0.006, ALU, { n: 3 });
                K.bar([XR + 0.1, 0.235, sd * 0.24], [XR + 0.09, 0.24, sd * 0.64], 0.007, STL, { n: 3 });   // the toe links
                K.cyl([XR, 0.252, sd * 0.2], [XR, 0.262, sd * 0.3], 0.044, RUB, { n: 6, capA: null, capB: null, r2: 0.024 });   // the shafts' boots
                K.cyl([XR, 0.288, sd * 0.54], [XR, 0.299, sd * 0.63], 0.024, RUB, { n: 6, capA: null, capB: null, r2: 0.044 });
                K.bar([XF - 0.14, 0.24, sd * 0.28], [XF - 0.12, 0.235, sd * 0.62], 0.004, CU, { n: 3 });   // the brake lines to the wheels
                K.bar([XR + 0.14, 0.275, sd * 0.2], [XR + 0.12, 0.26, sd * 0.62], 0.004, CU, { n: 3 });
                tub(-0.74, XR + CH + 0.02, sd * 0.56, 0.006, 0.128, YF, 0.004, CFL2);   // the strakes ahead of the rear wheels
                K.cyl([-0.62, 0.136, sd * 0.5], [-0.62, YF, sd * 0.5], 0.04, ALU, { n: 8, capB: null });   // the air jacks' feet: two behind the cockpit,
              }
              for (const z of [-0.3, 0.3]) K.cyl([1.02, 0.136, z], [1.02, YF, z], 0.04, ALU, { n: 8, capB: null });   // two under the footwell
              pan(-0.7, 0.1465, -0.3, 0.1465, 0.36, ALU2, 0); pan(-0.69, 0.1455, -0.31, 0.1455, 0.13, PLK);   // the fuel cell's plate behind the seat, across the car (the plank over it)
              K.cyl([-0.5, 0.139, 0.25], [-0.5, 0.1465, 0.25], 0.022, STL, { n: 6, capB: null });   // its drain
              pan(-1.56, 0.1465, -1.38, 0.1465, 0.2, ALU2);   // the gearbox's hatch
              for (const [x, w] of [[1.86, 0.52], [1.14, 0.52], [0.6, 0.8], [0.0, 0.8], [-0.74, 0.8], [-1.54, 0.52]]) for (const z of [-w, -w / 3, w / 3, w])   // the floor's fasteners
                pan(x - 0.012, 0.1485, x + 0.012, 0.1485, 0.012, ALU, z);
            }
          }, { sub: 'dno', noCrush: true }); }
        // the engine bay (as KOLIBRI's, its own engine: a V10 lengthways behind the cockpit, under the engine cover; all in the inner block,
        // seen once the cover or the bonnet opens or goes): the crankcase (K.engine: the fire's and the smoke's seat, as before), the two
        // banks with their heads and valve covers, the plenum with its ten runners and the airbox under the roof's duct, five primaries a
        // side into a collector and the silencer at the tail pipes, the transaxle behind, the dry sump's tank, the coolant's header tank;
        // in the nose the radiator's core with its hoses, the battery, the brake fluid; Visoki (K.hi): the coils, the rails, the fins,
        // the bay's brace, the dampers over the gearbox, the caps and clamps. No lettering anywhere.
        K.engine(-1.25, 0.22, 0, { l: 0.8, w: 0.34, h: 0.46, col: [0.6, 0.61, 0.64], cover: [0.1, 0.1, 0.11] });
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi;
          const ALU = [0.6, 0.61, 0.64], CAST = [0.44, 0.45, 0.47], CARB = [0.1, 0.1, 0.11], HOSE = [0.07, 0.07, 0.08], STEEL = [0.5, 0.47, 0.44], BLUE = [0.1, 0.2, 0.5], TANK = [0.72, 0.73, 0.75];
          const X0 = -1.63, X1 = -0.87, q = Math.SQRT1_2;
          // (a bank's section: a point l along its axis from the crankcase's shoulder, d across it; the axis 45 degrees out)
          const bp = (s, l, d) => [0.46 + q * (l + d), s * (0.17 + q * (l - d))];
          const prism = (s, a, col) => K.skin([X0, X1].map(x => a.map(p => { const v = bp(s, p[0], p[1]); return [x, v[0], v[1]]; })), col, col, col, IN);
          for (const s of [-1, 1]) {
            prism(s, [[0, -0.1], [0.26, -0.1], [0.26, 0.1], [0, 0.1]], ALU);                                   // (the bank: its block and head)
            prism(s, [[0.26, -0.085], [0.31, -0.07], [0.31, 0.07], [0.26, 0.085]], RED);                       // (the valve cover)
            for (let i = 0; i < 5; i++) { const x = X0 + 0.08 + i * 0.15, a = bp(s, 0.2, 0.1), e = bp(s, 0.18, -0.1);
              K.bar([x, 0.72, s * 0.11], [x, a[0], a[1]], 0.026, CAST, inn(3));                                // (the intake runner: the plenum to the head)
              K.bar([x, e[0], e[1]], [x - 0.04 - i * 0.012, 0.42, s * 0.5], 0.02, STEEL, inn(3));              // (the exhaust primary: out of the head, down)
              K.bar([x - 0.04 - i * 0.012, 0.42, s * 0.5], [-1.7, 0.4, s * 0.44], 0.02, STEEL, inn(3)); }      // (and back to the collector)
            K.bar([-1.7, 0.4, s * 0.44], [-1.93, 0.58, s * 0.2], 0.05, STEEL, inn(6, { r2: 0.042 }));          // (the collector into the silencer)
            K.bar([1.0, 0.2, s * 0.24], [2.2, 0.26 + (s > 0 ? 0.14 : 0), s * 0.3], 0.028, s > 0 ? BLUE : HOSE, inn(4));   // (the coolant: the tunnel to the radiator, feed and return)
            K.bar([-0.74, 0.24, s * 0.2], [-0.86, 0.36, s * 0.1], 0.028, s > 0 ? BLUE : HOSE, inn(4));         // (and out of the tunnel at the firewall to the pump)
          }
          K.box(-1.25, 0.66, 0, 0.66, 0.1, 0.24, 0, CARB, [0.14, 0.14, 0.15], true, IN);                       // (the plenum between the banks)
          K.box(-1.02, 0.76, 0, 0.3, 0.09, 0.26, 0, CARB, [0.62, 0.3, 0.1], true, IN);                         // (the airbox under the roof's duct, the filter's element its top)
          K.cyl([-1.17, 0.8, 0], [-1.4, 0.74, 0], 0.045, HOSE, inn(6));                                        // (its trunk to the throttle)
          K.box(-1.81, 0.2, 0, 0.32, 0.25, 0.26, 0, CAST, null, false, IN);                                    // (the transaxle behind the engine)
          K.cyl([-1.65, 0.36, 0], [-1.71, 0.36, 0], 0.16, CAST, inn(8, { capA: null }));                       // (its bell housing)
          K.box(-1.97, 0.5, 0, 0.13, 0.17, 0.52, 0, STEEL, null, false, IN);                                   // (the silencer across, the two tail pipes out of it)
          K.cyl([-0.85, 0.55, 0.33], [-0.85, 0.84, 0.33], 0.07, TANK, inn(6, { capA: null }));                 // (the dry sump's oil tank on the firewall)
          K.bar([-0.88, 0.58, 0.3], [-1.0, 0.3, 0.17], 0.018, HOSE, inn(3));                                   // (its line to the pump)
          K.box(-0.82, 0.58, -0.32, 0.1, 0.13, 0.16, 0, TANK, null, true, IN);                                 // (the coolant's header tank)
          K.bar([-0.84, 0.6, -0.3], [-0.9, 0.5, -0.2], 0.016, HOSE, inn(3));
          K.box(2.2, 0.19, 0, 0.014, 0.27, 1.0, 0, [0.33, 0.34, 0.36], null, true, IN);                        // (the radiator's core, behind its frame)
          K.box(1.22, 0.2, -0.3, 0.24, 0.17, 0.16, 0, [0.16, 0.16, 0.18], [0.22, 0.22, 0.24], true, IN);       // (the battery in the nose, low)
          K.bar([1.14, 0.37, -0.3], [1.02, 0.3, -0.1], 0.012, RED, inn(3));                                    // (its cable to the bulkhead)
          K.cyl([1.06, 0.6, 0.3], [1.06, 0.69, 0.3], 0.035, [0.86, 0.85, 0.78], inn(6, { capA: null, capB: HOSE }));   // (the brake fluid on the bulkhead)
          for (const s of [-1, 1]) K.bar([-1.6, 0.7, s * 0.4], [-0.9, 0.7, s * 0.4], 0.012, HOSE, inn(3));     // (the ignition's loom along each valve cover)
          if (hi) {
            for (const s of [-1, 1]) {
              for (let i = 0; i < 5; i++) { const x = X0 + 0.08 + i * 0.15, c = bp(s, 0.31, 0);
                K.cyl([x, c[0], c[1]], [x, c[0] + 0.028, c[1] + s * 0.028], 0.02, HOSE, inn(4, { capA: null })); }   // (the coils, one a cylinder)
              K.bar([X0 + 0.04, 0.63, s * 0.2], [X1 - 0.04, 0.63, s * 0.2], 0.011, TANK, inn(3));              // (the fuel rail over the runners)
              K.bar([-0.76, 0.84, s * 0.5], [-1.72, 0.74, s * 0.16], 0.016, CARB, inn(4));                     // (the bay's brace: the hoop's foot to the gearbox's mount)
              K.cyl([-1.74, 0.5, s * 0.06], [-1.86, 0.52, s * 0.4], 0.034, RED, inn(6, { capA: null }));   // (the rear dampers, laid across over the gearbox)
              K.bar([-1.86, 0.52, s * 0.4], [-1.9, 0.5, s * 0.54], 0.014, STEEL, inn(3));                      // (their pushrods to the uprights)
              K.bar([1.57, s > 0 ? 0.3 : 0.23, s * 0.27], [1.63, s > 0 ? 0.307 : 0.233, s * 0.273], 0.034, TANK, inn(4));   // (a clamp on each hose)
            }
            for (let i = 0; i < 4; i++) K.rect(2.19, 0.325, -0.375 + i * 0.25, 0.005, 0.26, [0.55, 0.56, 0.58], Object.assign({ dir: '-x' }, IN));   // (the core's tanks and stays)
            K.cyl([-0.86, 0.28, -0.1], [-0.92, 0.28, -0.1], 0.05, CAST, inn(6));                               // (the alternator at the engine's front)
            K.cyl([-1.5, 0.3, -0.19], [-1.5, 0.3, -0.26], 0.04, [0.2, 0.2, 0.22], inn(6, { capA: null }));     // (the oil filter on the crankcase)
            K.cyl([-0.85, 0.84, 0.33], [-0.85, 0.86, 0.33], 0.03, RED, inn(5, { capA: null }));                // (the oil tank's cap)
            K.cyl([-0.82, 0.71, -0.32], [-0.82, 0.73, -0.32], 0.025, HOSE, inn(5, { capA: null }));            // (the header tank's cap)
            for (const z of [-0.35, -0.25]) K.box(1.22, 0.37, z, 0.03, 0.02, 0.03, 0, z < -0.3 ? RED : BLUE, null, true, IN);   // (the battery's terminals)
            K.bar([-1.4, 0.74, 0.04], [-1.42, 0.7, 0.14], 0.008, STEEL, inn(3));                               // (the throttle's link)
          }
        }
        K.box(2.25, 0.16, 0, 0.08, 0.32, 1.1, 0, D, null, false, { inner: true, part: 'body' });
        K.box(-0.82, 0.18, 0, 0.18, 0.36, 0.9, 0, [0.26, 0.26, 0.28], null, false, { inner: true, part: 'body' });
      },
    },
  });
})();
