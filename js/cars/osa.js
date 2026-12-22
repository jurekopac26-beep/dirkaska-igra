/* Vehicle 'osa' — OSA R: a modern three-door hot hatch with four-wheel drive (invented; no real model). Signature features: 1) the slim
   LED head lamps over a wide black mouth, the narrow black bar between them, the vertical intakes in the bumper's corners, 2) the wide
   black arches front and rear, the black skirts between them, 3) the black roof with the big spoiler over the tailgate, 4) the red
   light strip right across the tail between the tail lamps, the black diffuser with two pipes either side.
   L 4.13 W 1.84 H 1.44, wheelbase 2.56, overhangs F 0.89 R 0.68 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const RECT = [[-0.18, -0.025], [0.18, -0.025], [0.18, 0.025], [-0.18, 0.025]];   // (the slim head lamp's outline, 0.36 x 0.05 m: the garage's lamps take it)
  VEHICLE_DEFS.push({
    id: 'osa', name: 'OSA R', cat: 'mali', ord: 6, drive: 'AWD',
    desc: 'Sodoben hot hatch s pogonom 4x4: široki blatniki, črna streha in velik strešni spojler.',
    // the LEV R's four-wheel-drive layer on a heavier road car on road tyres (a little less traction off the line, tracK), a low drag; the
    // quickest small car (0-100 3.08 s, the LEV S's 3.28), its top speed (242 km/h) under the small cars' 245 by its drag alone, no limiter
    // (the engine's upgrades take it on: 248 / 254 / 261 km/h). The centre of mass in the drawn body's middle (a / b, the overhangs above)
    phys: { mass: 1450, a: 1.175, b: 1.385, kI: 1.15, kw: 310, redline: 7200, idle: 900, gears: [3.3, 2.12, 1.55, 1.2, 0.98, 0.82], final: 3.9, rw: 0.34, cDrag: 0.34, len: 4.13, wid: 1.84, steerMax: 0.62,
      tracK: 0.93, brakeK: 1.05, spinK: 0.4 },
    arc: { amax: 1.82, kv: 2.05, rmin: 4.1 },
    csp: { bx: 0.13, coast: -0.077, thr: -0.015, liftP: 0, pwr: 0.035, out: 0.95, turn: 1.05, w: 1 },   // (the AWD layer, the LEV R's: steady, straightens quickly)
    stats: { power: 8, grip: 8, weight: 5, drift: 5 },
    price: 55000, pk: 'open', field: ['osa'],
    snd: { kind: 'i4', hz: 1.1, turbo: 1, loud: 1.05 },
    expect: { t100: [3.0, 3.33], vmax: [232, 245], latG: [2.32, 2.42], d100: [22.5, 24.2] },   // (measured 3.08 / 242 / 2.37 / 23.0; the floor and the cap the small cars')
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      wiperFront: 'windscreen wipers' },
    // the standard car's parts and its own: each head lamp and each tail lamp a part of its own; the roof spoiler mounted on the tailgate
    // (on: it opens with it, goes with it), the wipers on the cowl
    parts: { set: 'car', ht: 1.44, y0: 0.2,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 3, r: 0.45, h: 0.06, lx: -0.88, lz: 0, y: 1.36, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.54, y: 0.555 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.54, y: 0.555 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: -0.61, y: 0.84 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: 0.61, y: 0.84 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.51, lz: -0.09, y: 0.97 },
      },
      // (where the look has them: the hatch's tailgate at the tail, the bonnet's middle, the long doors' middle, the mirrors on the doors'
      // front corners, the bumpers' faces low down)
      over: { trunk: { lx: -0.95, y: 1.0 }, hood: { lx: 0.82, y: 0.86 }, doorL: { lx: -0.03 }, doorR: { lx: -0.03 }, mirrorL: { lx: 0.36 }, mirrorR: { lx: 0.36 },
        bumperF: { lx: 0.97, y: 0.33 }, bumperR: { lx: -0.98, y: 0.27 } } },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's rear edge in the spoiler's part; the head lamps where
    // the slim lamps are (one unit a side over each lamp, of their outline), in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -1.705, w: 0.56, part: 'spoiler' },
      zarometi: { x: 2.072, y0: 0.555, lean: 0, zc: 0.5, yc: 0.555, s: 0.36, hosts: ['headL', 'headR'], depth: 0.04, shape: RECT, bulge: 0, ringW: 0.012 },
      platisca: {},
    },
    // the look: a loft through the sections below (look units = metres: the centre of mass at x 0, the axles at 1.175 / -1.385), the
    // standard regions split it into the parts (bumpers, bonnet, tailgate with its glass, fenders, quarters, doors with their glass), the
    // details on top (KIT API v1, render.js). Seen from the chase camera: the black roof and spoiler, the wide arches, the light strip
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the underside's small parts, see the underside in build)
      budget: { inner: 2100 }, budgetHi: { inner: 2100 },   // (its cabin: the dashboard with its dials, the wheel, the buckets, the doors' cards; its engine bay: the turbo four with all around it: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 4.13, wid: 1.84, roofY: 1.44,
        door: [0.765, -0.705],                                         // (the long door of a three-door: from the front arch to the B-pillar)
        lamps: [[2.072, 0.555, 0.5], [-2.075, 0.84, 0.56]],          // (the glow: the head lamps, the tail lamps on the corners, not the strip)
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.065, 0.8, 0.3, 0.84, 0.64, 0.92, 0.02, 'b', 0.12],   // the tail: the bumper's and the tailgate's lower panel's face
          [-2.005, 0.87, 0.29, 0.9, 0.7, 1.0, 0.03, 'gr', 0.11],     // the tailgate's glass, steep
          [-1.705, 0.89, 0.28, 0.96, 0.56, 1.34, 0.04, 'r', 0.1],    // the roof's rear edge (the spoiler over it)
          [-0.885, 0.9, 0.27, 0.98, 0.56, 1.39, 0.05, 'r', 0.1],
          [0.115, 0.9, 0.27, 0.96, 0.58, 1.37, 0.05, 'gf', 0.1],     // the windscreen's top
          [1.065, 0.91, 0.28, 0.9, 0.76, 0.96, 0.05, 'b', 0.1],      // the windscreen's base (the cowl)
          [1.665, 0.9, 0.27, 0.82, 0.76, 0.86, 0.05, 'b', 0.1],      // the bonnet
          [1.915, 0.86, 0.25, 0.74, 0.72, 0.78, 0.04, 'b', 0.09],
          [2.015, 0.81, 0.24, 0.66, 0.66, 0.7, 0.03, 'b', 0.08],
          [2.065, 0.74, 0.25, 0.56, 0.58, 0.6, 0.02, 'b', 0.07]],    // the nose: the mouth's face
        eye: { x: -0.335, y: 1.12 },
      },
      wheels: { style: 'std', spokes: 10, w: 0.235, rim: [0.18, 0.18, 0.2], cap: [0.1, 0.1, 0.11], gap: 0.04 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1];
        // the shell: the paint; the glass (windscreen, side windows along the roof, the tailgate's glass); the roof's top black; the sills
        // black between the arches, dark under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (kind === 'r' && e >= 3 && e <= 5) return B;
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? B : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal, X0 = XA + 0.03, X1 = XB - 0.03;
        // the B-pillar (black, behind the door), the black skirts along the sills from arch to arch, the door's handle; the side repeaters
        // on the front fenders behind the arches (in the fenders' parts, clear of the mirrors')
        DC.band([[-0.835, 0], [-0.705, 0], [-0.705, 1], [-0.835, 1]], B, null, 0.01);
        DC.side([[X0, 0.31], [X1, 0.31], [X1, 0.4], [X0, 0.4]], B, null, 0.006);
        for (const sd of [-1, 1]) {
          K.rect(-0.435, 0.86, sd * 0.905, 0.15, 0.028, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
          K.rect(0.87, 0.7, sd * 0.912, 0.06, 0.022, K.rgb(0xff9a1e), { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'fenderL' : 'fenderR' });
        }
        // the wide black arches, front and rear
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.36, 0.42, sd * 0.86, sd * 0.93, B);
        // the nose: the slim LED head lamps on the corners (each a part of its own; the garage's lamps in their place: K.deli,
        // mounts.zarometi), the narrow black bar between them
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.072, 0.555, sd * 0.5, 0.05, { shape: 'rect', w: 0.36, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(2.071, 0.555, 0, 0.64, 0.03, B);
        // the front bumper: the wide mouth, the vertical intakes in its corners, the splitter under it
        K.part('bumperF', () => {
          K.grille(2.07, 0.38, 0, 1.24, 0.22, { slats: 4 });
          for (const sd of [-1, 1]) K.rect(2.067, 0.4, sd * 0.74, 0.07, 0.2, B);
          K.box(2.015, 0.235, 0, 0.16, 0.03, 1.66, 0, B);   // (the splitter: under the nose's foot, 3 cm ahead of it)
        }, { hinge: [[2.015, 0.3, -0.7], [2.015, 0.3, 0.7]] });
        // the tail: the lamps in black surrounds on the corners (each a part of its own); the lit strip right across between them, its black
        // surround on the body, its halves on the lamps' sides of the tail mesh (one part a side: each half goes with its lamp, out with it);
        // the badge on the tailgate
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.07, 0.84, sd * 0.56, 0.38, 0.1, B, { dir: '-x', part: tp }); K.tailLamp(-2.075, 0.84, sd * 0.56, 0.34, 0.06, { host: tp });
          K.tailLamp(-2.075, 0.84, sd * 0.185, 0.37, 0.03, { host: tp }); }
        K.rect(-2.071, 0.84, 0, 0.78, 0.05, B, { dir: '-x', part: 'body' });
        K.rect(-2.075, 0.74, 0, 0.12, 0.04, [0.6, 0.62, 0.66], { dir: '-x', part: 'trunk' });
        // the roof spoiler: black, from the roof's rear edge out over the tailgate's glass (a part of its own, on the tailgate; the
        // garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => K.wingPlank(-1.645, 1.37, -1.985, 1.31, 0.03, -0.66, 0.66, B)),
          { noCrush: true, noDent: true, hinge: [[-1.685, 1.34, -0.5], [-1.685, 1.34, 0.5]] });
        // the rear bumper: the black diffuser, two pipes either side
        K.part('bumperR', () => {
          K.box(-2.005, 0.2, 0, 0.14, 0.18, 1.3, 0, B);   // (up to the tail's foot)
          for (const z of [-0.5, -0.36, 0.36, 0.5]) K.exhaust(-2.085, 0.2, z, 0.042, 0.18);
        }, { hinge: [[-2.035, 0.3, -0.7], [-2.035, 0.3, 0.7]] });
        // the black door mirrors, the wipers on the cowl
        for (const sd of [-1, 1]) K.mirror(0.735, 1.0, sd * 0.94, { col: B });
        for (const z of [-0.36, 0.2]) K.bar([1.095, 0.97, z - 0.26], [1.045, 1.0, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });   // (a part: both blades come off together)
        K.hinge('hood', [1.085, 0.95, -0.6], [1.085, 0.95, 0.6]);
        K.hinge('trunk', [-1.705, 1.34, -0.6], [-1.705, 1.34, 0.6]);
        K.hinge('doorL', [0.735, 0.4, -0.88], [0.735, 0.85, -0.88]); K.hinge('doorR', [0.735, 0.4, 0.88], [0.735, 0.85, 0.88]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). A
        //      transverse engine with four-wheel drive. From the nose: the engine's guard under the bay, the floor between the front wheels
        //      with the front cross-member, its lower arms and the half shafts, the angle drive with the shaft down the tunnel to the rear
        //      differential; the exhaust from the down pipe (the bay's, at x 1.2) beside the shaft through the tunnel (its middle silencer
        //      there), past the saddle tank's two lobes under the rear seat and the differential to the silencer across the tail (its tips
        //      are the rear bumper's); the rear cross-members, the lower arms, the trailing arms, the half shafts; a brake line along the
        //      floor. No springs, dampers or anti-roll bars here (the garage's own parts). Visoki: the steering rack and its rods, the
        //      shafts' boots and joints, the centre bearing, the coupling on the differential, the tank's straps and filler, the brake
        //      and fuel lines, the exhaust's flexible joint, clamps, hangers and heat shields, the tail pipes, the floor's ribs, the
        //      jacking points, the guard's slots and bolts ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.105, 0.105, 0.112], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35],
            RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], TNK = [0.13, 0.13, 0.14], SHD = [0.5, 0.5, 0.52];
          const hi = K.hi, WZ = 0.58, FY = 0.265, UY = 0.36, AX = 0.62;   // (WZ: between the wheel houses; FY: the cabin's floor; UY: the raised floor (tunnel, axles); AX: the hubs' inner ends)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, z0 to z1, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const bar = (a, b, r, col, n, nHi) => K.bar(a, b, r, col, { n: hi ? nHi || n : n }), cyl = (a, b, r, col, n, nHi, o) => K.cyl(a, b, r, col, Object.assign({ n: hi ? nHi || n : n }, o));
          K.part('body', () => {
            // the floor: the nose's, the bay's between the front wheels, the cabin's either side of the tunnel, the tunnel (its roof the
            // heat shield's aluminium), the heel step, the raised floor under the rear seat and over the rear axle, the boot's
            pan(1.6, 0.285, 1.97, 0.275, -0.8, 0.8); pan(0.76, UY, 1.6, UY, -WZ, WZ, PAN2);
            for (const sd of [-1, 1]) { pan(-0.5, FY, 0.76, FY, sd * 0.115, sd * 0.79);
              fc([[-0.5, FY, sd * 0.115], [0.76, FY, sd * 0.115], [0.76, UY, sd * 0.115], [-0.5, UY, sd * 0.115]], PAN, [0, 0, -sd]); }
            pan(-0.5, UY, 0.76, UY, -0.115, 0.115, SHD);
            for (const sd of [-1, 1]) fc([[-0.5, FY, sd * 0.115], [-0.5, UY, sd * 0.115], [-0.5, UY, sd * 0.79], [-0.5, FY, sd * 0.79]], PAN, [-1, 0, 0]);
            fc([[0.76, FY, -0.79], [0.76, UY, -0.79], [0.76, UY, 0.79], [0.76, FY, 0.79]], PAN, [1, 0, 0]);   // (the toe board's foot, behind the front wheels)
            pan(-0.965, UY, -0.5, UY, -0.79, 0.79, PAN2); pan(-1.805, UY, -0.965, UY, -WZ, WZ, PAN2); pan(-1.99, 0.33, -1.805, UY, -0.8, 0.8);
            // the engine's guard under the bay: a plastic tray from the nose back to the cross-member
            tub(1.3, 1.9, 0, 0.5, 0.235, UY, 0.06, [0.12, 0.12, 0.128], [0.15, 0.15, 0.16]);
            // the front cross-member (the subframe: a foot either side, its bridge over the shaft and the pipe), its lower arms to the hubs, the half shafts
            for (const sd of [-1, 1]) tub(0.98, 1.1, sd * 0.34, 0.09, 0.275, UY, 0.02, STL);
            pan(0.98, 0.346, 1.1, 0.346, -0.25, 0.25, STL);
            for (const sd of [-1, 1]) {
              bar([1.04, 0.29, sd * 0.4], [1.175, 0.25, sd * AX], 0.02, STL, 3, 4);
              bar([1.175, 0.335, sd * 0.16], [1.175, 0.34, sd * AX], 0.02, STL, 3, 6); }
            // the angle drive behind the engine, the shaft down the tunnel, the rear differential, its half shafts
            cyl([1.24, 0.315, -0.075], [1.1, 0.31, -0.065], 0.065, ALU2, 5, 8, { r2: 0.045 });
            bar([1.1, 0.31, -0.065], [0.72, 0.31, -0.055], 0.024, STL, 3, 6); bar([0.72, 0.31, -0.055], [-1.2, 0.31, -0.045], 0.024, STL, 3, 6);
            cyl([-1.2, 0.315, -0.03], [-1.5, 0.315, -0.03], 0.085, ALU, 6, 8);
            for (const sd of [-1, 1]) bar([-1.385, 0.325, -0.03 + sd * 0.085], [-1.385, 0.34, sd * AX], 0.02, STL, 3, 6);
            // the rear cross-members, the lower arms (two links a side), the trailing arms from the floor to the hubs
            for (const x of [-1.2, -1.57]) bar([x, 0.34, -0.46], [x, 0.34, 0.46], 0.02, STL, 3, 5);
            for (const sd of [-1, 1]) {
              bar([-1.57, 0.335, sd * 0.3], [-1.42, 0.25, sd * AX], 0.016, STL, 3, 4);
              if (hi) bar([-1.2, 0.335, sd * 0.3], [-1.35, 0.25, sd * AX], 0.016, STL, 3, 4);
              bar([-0.95, 0.31, sd * 0.56], [-1.36, 0.3, sd * AX], 0.02, STL, 3, 4); }
            // the saddle tank under the rear seat: a lobe either side of the shaft and the pipe
            for (const sd of [-1, 1]) tub(-0.92, -0.56, sd * 0.38, 0.2, 0.245, UY, 0.025, TNK);
            // the exhaust: from the bay's down pipe into the tunnel, the middle silencer, back past the tank and the differential, the
            // silencer across the tail (not under a garage exhaust: that one brings its own drum)
            bar([1.2, 0.3, 0.26], [0.74, 0.305, 0.055], 0.032, EXH, 3, 6); bar([0.74, 0.305, 0.055], [0.42, 0.305, 0.055], 0.03, EXH, 3, 6);
            cyl([0.42, 0.31, 0.055], [-0.1, 0.31, 0.055], 0.05, EXH, 5, 8);
            bar([-0.1, 0.305, 0.055], [-0.95, 0.305, 0.06], 0.03, EXH, 3, 6); bar([-0.95, 0.305, 0.06], [-1.25, 0.28, 0.2], 0.03, EXH, 3, 6);
            bar([-1.25, 0.28, 0.2], [-1.72, 0.275, 0.2], 0.03, EXH, 3, 6);
            if (!(K.fitted && K.fitted.auspuh)) cyl([-1.8, 0.27, -0.56], [-1.8, 0.27, 0.56], 0.065, EXH, 5, 8);
            // a brake line along the floor, beside the tunnel
            bar([-0.5, 0.258, -0.14], [0.74, 0.258, -0.14], 0.005, CU, 3);
            if (hi) {
              // the steering rack behind the cross-member, its boots and track rods
              cyl([0.92, 0.346, -0.3], [0.92, 0.346, 0.3], 0.013, ALU2, 6, 6, { capA: null, capB: null });
              for (const sd of [-1, 1]) { cyl([0.92, 0.346, sd * 0.3], [0.925, 0.335, sd * 0.4], 0.024, RUB, 5, 5, { capA: null, capB: null, r2: 0.013 });
                bar([0.925, 0.335, sd * 0.4], [1.04, 0.28, sd * AX], 0.008, STL, 3);
                bar([0.82, 0.3, sd * 0.36], [1.175, 0.25, sd * AX], 0.014, STL, 4);   // the front arms' rear legs
                // the shafts' boots (inner and outer, front and rear)
                cyl([1.175, 0.335, sd * 0.17], [1.175, 0.336, sd * 0.26], 0.045, RUB, 6, 6, { capA: null, capB: null, r2: 0.024 });
                cyl([1.175, 0.339, sd * 0.52], [1.175, 0.34, sd * 0.61], 0.024, RUB, 6, 6, { capA: null, capB: null, r2: 0.046 });
                cyl([-1.385, 0.327, -0.03 + sd * 0.09], [-1.385, 0.329, -0.03 + sd * 0.18], 0.045, RUB, 6, 6, { capA: null, capB: null, r2: 0.024 });
                cyl([-1.385, 0.338, sd * 0.52], [-1.385, 0.34, sd * 0.61], 0.024, RUB, 6, 6, { capA: null, capB: null, r2: 0.046 });
                // the brake lines across to the wheels, their hoses
                bar([0.8, 0.352, -0.14], [0.8, 0.352, sd * 0.5], 0.005, CU, 3); bar([0.8, 0.352, sd * 0.5], [1.1, 0.3, sd * AX], 0.007, RUB, 3);
                bar([-0.98, 0.352, -0.14], [-0.98, 0.352, sd * 0.5], 0.005, CU, 3); bar([-0.98, 0.352, sd * 0.5], [-1.33, 0.31, sd * AX], 0.007, RUB, 3);
                // the tank's straps, the jacking points under the sills, the floor's pressed ribs
                for (const x of [-0.84, -0.64]) pan(x - 0.014, 0.243, x + 0.014, 0.243, sd * 0.38 - 0.21, sd * 0.38 + 0.21, STL);
                for (const x of [-0.3, 0.6]) K.box(x, 0.25, sd * 0.76, 0.1, 0.015, 0.03, 0, STL, null, false);
                for (const z of [0.3, 0.52]) tub(-0.4, 0.66, sd * z, 0.018, 0.256, FY, 0.012, PAN2); }
              bar([0.74, 0.258, -0.14], [0.8, 0.352, -0.14], 0.005, CU, 3); bar([-0.5, 0.258, -0.14], [-0.52, 0.352, -0.14], 0.005, CU, 3); bar([-0.52, 0.352, -0.14], [-0.98, 0.352, -0.14], 0.005, CU, 3);   // (the line's risers to the raised floor)
              bar([-0.53, 0.3, 0.2], [-0.5, 0.258, 0.14], 0.006, TNK, 3); bar([-0.5, 0.258, 0.14], [0.74, 0.258, 0.14], 0.006, TNK, 3); bar([0.74, 0.258, 0.14], [1.15, 0.35, 0.34], 0.006, TNK, 3);   // the fuel line from the tank to the engine
              bar([-0.92, 0.335, 0.45], [-1.12, 0.35, 0.54], 0.018, TNK, 4);   // the filler's pipe to the right quarter
              // the shaft: its joints, the centre bearing in its bracket; the coupling on the differential's nose
              cyl([0.74, 0.31, -0.055], [0.66, 0.31, -0.055], 0.036, STL, 6); cyl([-1.0, 0.31, -0.046], [-1.08, 0.31, -0.046], 0.036, STL, 6);
              cyl([-0.02, 0.31, -0.05], [-0.08, 0.31, -0.05], 0.04, RUB, 6); K.box(-0.05, 0.345, -0.05, 0.03, 0.015, 0.12, 0, STL, null, false);
              cyl([-1.08, 0.312, -0.04], [-1.2, 0.315, -0.03], 0.062, ALU2, 8);
              // the exhaust: the flexible joint behind the down pipe, the clamps either end of the middle silencer, the hangers (a rubber
              // block on a rod each), the heat shield over the rear silencer, the pipes from it to the bumper's tips
              cyl([0.72, 0.305, 0.055], [0.58, 0.305, 0.055], 0.04, ALU2, 6, 6, { capA: null, capB: null });
              for (const x of [0.46, -0.14, -0.85]) cyl([x, 0.305, 0.057], [x - 0.025, 0.305, 0.057], 0.037, STL, 6, 6, { capA: null, capB: null });
              for (const [x, y, z] of [[0.5, 0.305, 0.055], [-0.55, 0.305, 0.058], [-1.6, 0.277, 0.2]]) { bar([x, y, z], [x, UY - 0.012, z + 0.04], 0.005, STL, 3); K.box(x, UY - 0.024, z + 0.04, 0.03, 0.024, 0.03, 0, RUB, null, false); }
              for (const z of [-0.5, 0.5]) { bar([-1.74, 0.29, z], [-1.7, UY - 0.012, z], 0.005, STL, 3); K.box(-1.7, UY - 0.024, z, 0.03, 0.024, 0.03, 0, RUB, null, false); }
              pan(-1.9, 0.338, -1.7, 0.354, -0.57, 0.57, SHD);
              if (!(K.fitted && K.fitted.auspuh)) for (const z of [-0.5, -0.36, 0.36, 0.5]) bar([-1.8, 0.25, z], [-1.905, 0.2, z], 0.034, EXH, 5);
              // the differential's rear cover and its mount, the cross-members' side rails
              K.box(-1.52, 0.25, -0.03, 0.03, 0.13, 0.13, 0, ALU2, null, false);
              for (const sd of [-1, 1]) bar([-1.2, 0.3, sd * 0.46], [-1.57, 0.3, sd * 0.46], 0.02, STL, 4);
              // the guard: its cooling slots, the oil drain's hatch, its bolts
              for (const z of [-0.3, -0.18, 0.18, 0.3]) pan(1.62, 0.233, 1.8, 0.233, z - 0.02, z + 0.02, RUB);
              pan(1.4, 0.233, 1.5, 0.233, -0.02, 0.08, [0.2, 0.2, 0.21]);
              for (const x of [1.33, 1.87]) for (const z of [-0.44, 0, 0.44]) K.box(x, 0.2315, z, 0.016, 0.004, 0.016, 0, SHD, null, false);
            }
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin on the level of the Kolibri's
        //      (the carpet and the tunnel, the dashboard with its dials and screen, the wheel, the buckets and the bench, the console with
        //      the gear lever and the hand brake, the pedals, the doors' cards); the transverse four in the bay. Nothing hangs from the
        //      roof and nothing stands higher than the old seats' backs did (the roof's room to cave in: crash.test.mjs's roof field) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], SEAT = [0.8, 0.63, 0.12], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // a flat polygon facing out (its winding turned to the side out points to)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor (narrower between the wheel tubs, front and rear), the tunnel up the middle
          for (const [x0, x1, w] of [[-1.55, -1.0, 0.62], [-1.0, 0.75, 0.8], [0.75, 0.95, 0.6]]) face([[x0, 0.305, -w], [x1, 0.305, -w], [x1, 0.305, w], [x0, 0.305, w]], CARP, [0, 1, 0], IN);
          K.box(0.0, 0.3, 0, 1.3, 0.1, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its top under the cowl's, its face falling to the knees; the hood over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the lit screen in the middle over two vents, the heater's
          // three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[1.03, 0.94], [0.74, 0.92], [0.6, 0.895], [0.55, 0.81], [0.58, 0.67], [0.78, 0.63], [1.0, 0.69]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.63, 0.905, DZ, 0.16, 0.06, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05, X = 0.548, Y = 0.855;
            K.discX(X, Y, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(X - 0.002, Y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[X - 0.0035, Y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [X - 0.0035, Y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [X - 0.0035, Y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [X - 0.0035, Y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[X - 0.004, Y - 0.004, z - 0.003], [X - 0.004, Y + 0.004, z + 0.003], [X - 0.004, Y + 0.037, z + (dz < 0 ? 0.023 : -0.015)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.6, 0.4, 0, 0.1, 0.27, 0.3, 0, PL2, PL2, true, IN);   // (the centre stack, down to the tunnel)
          face([[0.546, 0.8, -0.14], [0.546, 0.8, 0.14], [0.556, 0.9, 0.14], [0.556, 0.9, -0.14]], BLK, BK, IN);   // (the screen: its dark frame, the lit field, a brighter bar)
          face([[0.544, 0.81, -0.128], [0.544, 0.81, 0.128], [0.554, 0.89, 0.128], [0.554, 0.89, -0.128]], [0.1, 0.3, 0.5], BK, IN);
          face([[0.5425, 0.872, -0.115], [0.5425, 0.872, 0.02], [0.5435, 0.882, 0.02], [0.5435, 0.882, -0.115]], [0.75, 0.85, 0.95], BK, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.55, 0.735, dz - 0.055], [0.55, 0.735, dz + 0.055], [0.548, 0.78, dz + 0.055], [0.548, 0.78, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.75, 0.764]) face([[0.546, y, dz - 0.052], [0.546, y, dz + 0.052], [0.546, y + 0.004, dz + 0.052], [0.546, y + 0.004, dz - 0.052]], PL3, BK, IN); }
          for (const dz of [-0.08, 0, 0.08]) K.discX(0.548, 0.62, dz, 0.02, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.55, 0.85, sd * 0.69, 0.042, 8, PL3, -1, IN); K.discX(0.548, 0.85, sd * 0.69, 0.032, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.572, 0.7, 0.2], [0.572, 0.7, 0.58], [0.556, 0.79, 0.58], [0.556, 0.79, 0.2]], PL2, BK, IN);
          face([[0.558, 0.77, 0.35], [0.558, 0.77, 0.43], [0.557, 0.778, 0.43], [0.557, 0.778, 0.35]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.42, 1.0, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.048, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.61, 0.855, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: buckets, yellow cloth between black bolsters (the wasp's colours), a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = -0.3;
            K.box(x0, 0.39, z, 0.48, 0.13, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.47, z + s2 * 0.215, 0.46, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.54, z - 0.19], [x0 - 0.25, 0.54, z + 0.19], [x0 - 0.4, 1.11, z + 0.17], [x0 - 0.4, 1.11, z - 0.17]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.57, z + s2 * 0.21], [x0 - 0.3, 0.59, z + s2 * 0.21], [x0 - 0.42, 1.02, z + s2 * 0.2], [x0 - 0.34, 1.02, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.39, 1.03, z - 0.11], [x0 - 0.39, 1.03, z + 0.11], [x0 - 0.41, 1.15, z + 0.1], [x0 - 0.41, 1.15, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in)
            K.bar([x0 - 0.35, 1.06, z + sd * 0.18], [x0 + 0.08, 0.57, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf under the tailgate's glass
          K.box(-1.15, 0.37, 0, 0.44, 0.15, 1.16, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.36, 0.52, -0.58], [-1.36, 0.52, 0.58], [-1.47, 0.98, 0.57], [-1.47, 0.98, -0.57]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.46, 0.93, sd * 0.32 - 0.1], [-1.46, 0.93, sd * 0.32 + 0.1], [-1.48, 1.03, sd * 0.32 + 0.095], [-1.48, 1.03, sd * 0.32 - 0.095]], 0.06, SEAT2, IN);
          face([[-1.5, 0.92, 0.62], [-1.5, 0.92, -0.62], [-1.95, 0.92, -0.58], [-1.95, 0.92, 0.58]], PL, [0, 1, 0], IN);
          // the console between the seats: the gear lever (its gaiter, the knob), the arm rest, the hand brake
          K.box(0.1, 0.4, 0, 0.5, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.18, 0.5, 0], [0.18, 0.54, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.18, 0.52, 0], [0.16, 0.65, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.158, 0.645, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.4, 0.4, 0, 0.34, 0.14, 0.2, 0, PL, PL2, true, IN);
          K.bar([-0.06, 0.5, 0.06], [-0.26, 0.57, 0.06], 0.013, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.82, 0.37, DZ + dz - 0.03], [0.82, 0.37, DZ + dz + 0.03], [0.84, 0.45, DZ + dz + 0.03], [0.84, 0.45, DZ + dz - 0.03]], [0.5, 0.5, 0.53], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each long door, going with it): a yellow insert, the arm rest with its switches, the pull, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.84, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.03, 0.67, z, 1.3, 0.44, PL, Object.assign({ dir }, oo));
            K.rect(0.0, 0.77, z - sd * 0.002, 0.95, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(-0.05, 0.63, z - sd * 0.03, 0.6, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.box(0.12, 0.68, z - sd * 0.03, 0.12, 0.012, 0.04, 0, BLK, PL3, true, oo);
            K.rect(0.42, 0.83, z - sd * 0.003, 0.1, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.5, 0.53, z - sd * 0.003, 0.16, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        // ---- under the bonnet (the inner block: seen once the bonnet opens or is off): its own engine on the level of the Kolibri's bay:
        // a transverse turbo four ahead of the front axle, its gearbox on the left and the angle drive for the rear wheels behind it;
        // the exhaust side and the turbo forward (to the radiator), the intake at the bulkhead; the battery over the gearbox, the air box ahead of it
        { const IN = { inner: true, part: 'body' }, AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], HO = [0.1, 0.1, 0.11], BK = [0.17, 0.17, 0.18], BK2 = [0.24, 0.24, 0.26],
            EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], YL = [0.9, 0.74, 0.1];
          const box = (x, y, z, bx, by, bz, c, ct) => K.box(x, y, z, bx, by, bz, 0, c, ct || c, true, IN);
          const cyl = (a, b, r, c, n, r2) => K.cyl(a, b, r, c, Object.assign({ n: n || 6, r2 }, IN)), bar = (a, b, r, c, n, r2) => K.bar(a, b, r, c, Object.assign({ n: n || 4, r2 }, IN));
          // the bulkhead, the chassis rails, the strut tops
          K.rect(1.088, 0.62, 0, 1.24, 0.6, [0.2, 0.2, 0.22], Object.assign({ dir: 'x' }, IN));
          for (const sd of [-1, 1]) { box(1.6, 0.4, sd * 0.56, 0.7, 0.08, 0.06, K.shade(P, 0.5));
            cyl([1.175, 0.74, sd * 0.66], [1.175, 0.77, sd * 0.66], 0.06, AL2, 6); }
          // the engine: the sump, the block, the head, the valve cover with its four coils and their loom, the yellow oil cap (its smoke rises from here)
          box(1.45, 0.3, 0.03, 0.26, 0.12, 0.3, BK);
          box(1.45, 0.42, 0.08, 0.3, 0.3, 0.5, AL2);
          box(1.45, 0.72, 0.08, 0.34, 0.07, 0.5, AL);
          box(1.45, 0.79, 0.08, 0.3, 0.05, 0.46, BK, BK2);
          for (const z of [-0.04, 0.06, 0.16, 0.26]) box(1.44, 0.84, z, 0.05, 0.022, 0.05, HO, BK2);
          bar([1.39, 0.848, -0.08], [1.39, 0.848, 0.28], 0.008, HO, 4);
          K.engine(1.565, 0.81, -0.11, { l: 0.05, w: 0.07, h: 0.05, col: BK, cover: YL });
          bar([1.6, 0.6, -0.1], [1.63, 0.82, -0.12], 0.006, YL, 3);
          // its right end: the timing cover, the crank pulley, the alternator, the belt, the engine mount
          box(1.45, 0.42, 0.34, 0.28, 0.4, 0.02, BK);
          cyl([1.45, 0.4, 0.35], [1.45, 0.4, 0.38], 0.07, HO);
          cyl([1.66, 0.56, 0.2], [1.66, 0.56, 0.33], 0.055, AL);
          bar([1.45, 0.47, 0.365], [1.66, 0.61, 0.345], 0.008, HO, 3);
          box(1.45, 0.64, 0.44, 0.12, 0.05, 0.16, AL2);
          // the exhaust side (forward): the four runners under their heat shield, the turbo (the turbine, the compressor, the wastegate can), the down pipe under the engine
          for (const z of [-0.07, 0.03, 0.13, 0.23]) bar([1.62, 0.745, z], [1.71, 0.69, 0.11 + (z - 0.08) * 0.3], 0.022, EX, 3);
          K.rect(1.67, 0.778, 0.08, 0.12, 0.4, AL, Object.assign({ dir: 'y' }, IN)); K.rect(1.731, 0.745, 0.08, 0.4, 0.066, AL, Object.assign({ dir: 'x' }, IN));
          cyl([1.74, 0.63, 0.08], [1.74, 0.63, 0.16], 0.07, EX, 8);
          cyl([1.74, 0.63, -0.01], [1.74, 0.63, 0.07], 0.065, AL, 8);
          cyl([1.8, 0.55, 0.19], [1.8, 0.55, 0.25], 0.03, AL2, 5); bar([1.8, 0.55, 0.19], [1.76, 0.6, 0.15], 0.006, AL, 3);
          bar([1.76, 0.6, 0.16], [1.74, 0.33, 0.26], 0.036, EX, 5); bar([1.74, 0.33, 0.26], [1.2, 0.3, 0.26], 0.036, EX, 5);
          cyl([1.6, 0.47, -0.05], [1.67, 0.47, -0.05], 0.04, HO, 5);
          // the intake side (at the bulkhead): the plenum with its four runners, the throttle on its right end
          cyl([1.2, 0.74, -0.12], [1.2, 0.74, 0.3], 0.045, BK, 6);
          for (const z of [-0.07, 0.03, 0.13, 0.23]) bar([1.2, 0.74, z], [1.285, 0.752, z], 0.026, BK2, 3);
          bar([1.2, 0.74, 0.3], [1.2, 0.74, 0.36], 0.035, AL, 5);
          // the charge air: the compressor to the intercooler low in the nose, and back along the right rail to the throttle
          box(1.97, 0.3, 0, 0.05, 0.16, 0.7, AL, AL2);
          bar([1.78, 0.6, 0.02], [1.95, 0.4, -0.2], 0.03, AL);
          bar([1.95, 0.42, 0.3], [1.6, 0.52, 0.56], 0.03, AL); bar([1.6, 0.52, 0.56], [1.25, 0.66, 0.5], 0.03, AL); bar([1.25, 0.66, 0.5], [1.2, 0.74, 0.36], 0.03, HO);
          // the gearbox on the left, the angle drive with the shaft to the rear axle, the two drive shafts
          cyl([1.45, 0.5, -0.17], [1.45, 0.5, -0.47], 0.15, AL, 8, 0.1);
          box(1.22, 0.34, -0.08, 0.14, 0.16, 0.3, AL2);
          bar([1.15, 0.4, -0.08], [1.09, 0.38, -0.04], 0.03, AL2);
          bar([1.2, 0.4, -0.23], [1.175, 0.38, -0.62], 0.02, HO, 4); bar([1.2, 0.4, 0.07], [1.175, 0.38, 0.62], 0.02, HO, 4);
          // the battery over the gearbox (its two posts, the red lead), the fuse box behind it
          box(1.43, 0.66, -0.42, 0.19, 0.18, 0.24, BK, BK2);
          box(1.43, 0.84, -0.5, 0.03, 0.015, 0.03, RD); box(1.43, 0.84, -0.34, 0.03, 0.015, 0.03, HO);
          bar([1.43, 0.85, -0.5], [1.3, 0.72, -0.24], 0.008, RD, 3);
          box(1.22, 0.62, -0.25, 0.14, 0.08, 0.1, BK, BK2);
          // the air box ahead of it: its snorkel to the nose, the duct with the air meter to the compressor
          box(1.74, 0.56, -0.42, 0.28, 0.18, 0.26, BK, BK2);
          K.rect(1.74, 0.69, -0.289, 0.28, 0.012, AL2, Object.assign({ dir: 'z' }, IN));
          bar([1.88, 0.66, -0.42], [1.99, 0.62, -0.3], 0.035, HO, 5);
          bar([1.74, 0.69, -0.29], [1.74, 0.63, -0.01], 0.035, HO, 5); bar([1.74, 0.682, -0.25], [1.74, 0.672, -0.2], 0.042, AL2, 5);
          // the brakes: the servo on the bulkhead before the driver, the master cylinder, the fluid reservoir with its yellow cap
          cyl([1.09, 0.76, -0.38], [1.16, 0.76, -0.38], 0.1, HO, 8);
          bar([1.16, 0.76, -0.38], [1.25, 0.76, -0.38], 0.025, AL);
          box(1.22, 0.785, -0.38, 0.07, 0.055, 0.07, TK, YL);
          // the bottles: the coolant on the right (its cap), the washer on the left (its blue cap)
          box(1.76, 0.6, 0.48, 0.16, 0.15, 0.16, TK); cyl([1.76, 0.75, 0.48], [1.76, 0.765, 0.48], 0.03, HO, 5);
          box(1.2, 0.56, -0.56, 0.14, 0.2, 0.09, TK); cyl([1.2, 0.76, -0.56], [1.2, 0.775, -0.56], 0.025, [0.15, 0.3, 0.7], 5);
          // the cooling pack: the radiator with its tank and dark fins, the shroud with two fans, the two hoses; the slam panel with the latch, the crash bar
          box(1.9, 0.32, 0, 0.04, 0.38, 0.72, [0.42, 0.44, 0.47]); box(1.9, 0.7, 0, 0.05, 0.03, 0.74, BK);
          for (const dz of [-0.24, 0, 0.24]) K.rect(1.921, 0.51, dz, 0.2, 0.34, [0.25, 0.26, 0.28], Object.assign({ dir: 'x' }, IN));
          K.rect(1.878, 0.51, 0, 0.7, 0.36, BK, Object.assign({ dir: '-x' }, IN));
          for (const z of [-0.17, 0.17]) { K.discX(1.875, 0.51, z, 0.15, 8, HO, -1, IN); K.discX(1.873, 0.51, z, 0.04, 4, AL2, -1, IN); }
          bar([1.88, 0.7, 0.24], [1.62, 0.76, 0.3], 0.025, HO); bar([1.88, 0.36, -0.25], [1.6, 0.44, -0.1], 0.025, HO);
          box(1.95, 0.7, 0, 0.06, 0.02, 1.0, K.shade(P, 0.62)); box(1.95, 0.72, 0, 0.04, 0.02, 0.06, HO);
          box(2.0, 0.48, 0, 0.05, 0.08, 1.0, AL2); }
      },
    },
  });
})();
