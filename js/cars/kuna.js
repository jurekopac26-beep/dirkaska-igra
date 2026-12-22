/* Vehicle 'kuna' — KUNA S: a front-drive three-door hot hatch set up for sliding (invented; no real model). Signature features: 1) the
   white roof over the paint, 2) the dark bonnet between two white stripes, 3) the tall wing on two uprights over the tailgate, its
   endplates, 4) twin round lamps each side in the black band across the tail, the big pipe in the middle, the orange tow strap, 5) gold
   five-spoke rims. L 4.28 W 1.86 H 1.38, wheelbase 2.60, overhangs F 0.96 R 0.72 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'kuna', name: 'KUNA S', cat: 'mali', ord: 8, drive: 'FF',
    desc: 'Vroči hečbek s prednjim pogonom za drift: bela streha, visoko krilo, zlata platišča.',
    // the FF layer turned round for sliding (docs/novi-avti-2.md): the throttle no longer pulls it straight (thr 0); the slide comes from
    // a big attitude for the turn (tv), a lift in a loaded corner (liftP: the rear steps out) and the brakes (bx: it pivots on them), held
    // longer (out), and a little pull of the power with the locking differential (pwr). The driving school's drift (tools/novi-avti-2/
    // drift.js): Jezero 2251, Spa 461, Bathurst 716 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 1190, a: 1.04, b: 1.56, kI: 1.12, kw: 255, redline: 7400, idle: 900, gears: [3.4, 2.15, 1.55, 1.2, 0.98, 0.83], final: 4.0, rw: 0.32, cDrag: 0.41, len: 4.28, wid: 1.86, steerMax: 0.72 },
    arc: { amax: 1.8, kv: 2.1, rmin: 4.1 },
    csp: { bx: 0.22, coast: -0.045, thr: 0, liftP: 0.24, pwr: 0.06, out: 1.4, turn: 1.05, w: 1.02, tv: 1.45 },
    stats: { power: 7, grip: 8, weight: 7, drift: 8 },
    price: 30000, pk: 'ta1', field: ['kuna'],
    snd: { kind: 'i4', hz: 1.1, turbo: 0.8, loud: 1.05 },
    expect: { t100: [3.08, 3.48], vmax: [220, 236], latG: [2.18, 2.28], d100: [23.0, 24.8] },   // (measured 3.28 / 228 / 2.23 / 23.9)
    partNames: { spoiler: 'rear wing', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps' },
    // the car's set and its own: the tall wing mounted on the tailgate (on: it opens with it, goes with it; a lost one flies off from
    // there), each head lamp and each pair of tail lamps a part of its own
    parts: { set: 'car', ht: 1.38, y0: 0.2,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.45, h: 0.12, lx: -0.95, lz: 0, y: 1.15, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.93, lz: -0.6, y: 0.55 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.93, lz: 0.6, y: 0.55 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.06, lz: -0.55, y: 0.8 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.06, lz: 0.55, y: 0.8 },
      },
      over: { trunk: { lx: -0.9, y: 1.02, h: 0.13 } } },   // (the tailgate: its glass and the tail's face under it, an L lying on the glass)
    // where the garage's parts go (js/deli.js, look units): the wing over the tailgate, in the wing's part (in place of the tall wing);
    // the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.04, w: 0.82, part: 'spoiler' },
      zarometi: { x: 2.0, y0: 0.55, lean: 0, zc: 0.56, yc: 0.55, s: 0.32, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.04 / -1.56): one loft, the standard
    // regions split it into the parts (the rear glass reaches the tail: the tailgate takes it). Seen from the chase camera: the tall wing,
    // the white roof, the twin round lamps and the big pipe
    look: {
      // its cabin (the dashboard with its dials, the wheel, the buckets, the doors' cards): the inner block over a car's 800 / the Visoki 1200;
      // drawn only once a door opens, a pane breaks or a part is off. The outer as js/avti-realizem.js gives a car without a budget of its own
      budget: { outer: 1480, inner: 1600 }, budgetHi: { inner: 1850 },   // (with the engine bay: the turbo four, its pipes, the radiator, the bottles)
      body: { len: 4.28, wid: 1.86, roofY: 1.38,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.28, 0.82, 0.3, 0.8, 0.7, 0.9, 0.02, 'b', 0.11],    // the tail's face: the black band with the lamps, the bumper under it
          [-2.2, 0.88, 0.29, 0.84, 0.76, 0.96, 0.03, 'gr', 0.11],     // the tailgate's glass from its foot
          [-1.2, 0.9, 0.28, 0.88, 0.6, 1.29, 0.04, 'r', 0.1],         // the roof's rear edge
          [-0.35, 0.9, 0.28, 0.89, 0.6, 1.33, 0.05, 'r', 0.1],        // the roof's top
          [0.1, 0.9, 0.28, 0.88, 0.62, 1.3, 0.05, 'gf', 0.1],         // the windscreen's top
          [0.95, 0.91, 0.29, 0.84, 0.78, 0.92, 0.05, 'b', 0.1],       // its base (the cowl)
          [1.62, 0.91, 0.28, 0.78, 0.78, 0.84, 0.05, 'b', 0.09],      // the bonnet over the front wheels
          [1.88, 0.86, 0.25, 0.7, 0.72, 0.74, 0.04, 'b', 0.08],       // the nose's top
          [2.0, 0.8, 0.24, 0.6, 0.64, 0.64, 0.02, 'b', 0.07]],        // the nose's face: the mesh mouth
        eye: { x: -0.3, y: 1.06 },
        engine: [1.45, 0.8],   // (where a burning engine's fire and smoke come from: over the cam cover, as before)
      },
      wheels: { style: 'std', spokes: 5, w: 0.235, rim: [0.78, 0.62, 0.28], cap: [0.15, 0.15, 0.16], gap: 0.04 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], WH = [0.94, 0.94, 0.92], TOW = [1, 0.48, 0.07];
        // the shell: the paint; the glass (the windscreen, the side windows along the roof, the tailgate's glass); the roof white; the
        // sills dark between the arches, the paint's shade under the bumpers' corners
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
        // the B-pillar black, the dark rubbing strip along the side, the start number on the doors, the door handles
        DC.band([[-0.75, 0], [-0.62, 0], [-0.62, 1], [-0.75, 1]], B, null, 0.01);
        DC.side([[-1.85, 0.32], [1.25, 0.32], [1.25, 0.4], [-1.85, 0.4]], B, null, 0.006);
        for (const sd of [-1, 1]) {
          K.number(-0.05, 0.6, sd * 0.91, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.38, 0.8, sd * 0.905, 0.12, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the dark bonnet between two white stripes
        DC.top([[1.0, -0.42], [1.98, -0.36], [1.98, 0.36], [1.0, 0.42]], DK, 0.004);
        for (const sd of [-1, 1]) DC.top([[1.0, sd * 0.44], [1.98, sd * 0.38], [1.98, sd * 0.46], [1.0, sd * 0.52]], WH, 0.006);
        // the nose: the slim lamps (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi); the front bumper:
        // the mesh mouth, the lip under it
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.0, 0.55, sd * 0.56, 0.05, { shape: 'rect', w: 0.32, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(2.003, 0.38, 0, 1.3, 0.22, { slats: 4 });
          K.box(1.94, 0.16, 0, 0.24, 0.025, 1.76, 0, DK);
        }, { hinge: [[1.9, 0.3, -0.7], [1.9, 0.3, 0.7]] });
        // the tall wing on two uprights over the tailgate's foot, its endplates (the garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => {
          K.wingPlank(-1.86, 1.18, -2.22, 1.21, 0.03, -0.82, 0.82, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.82, 1.1], [-2.26, 1.1], [-2.26, 1.28], [-1.82, 1.25]], sd * 0.83, 0.012, B);
            K.endplate([[-2.02, 0.92], [-2.12, 0.92], [-2.16, 1.19], [-2.06, 1.19]], sd * 0.36, 0.016, DK);
          }
        }));
        // the tail: the black band across it, the twin round lamps each side (each pair a part of its own)
        K.rect(-2.282, 0.8, 0, 0.42, 0.16, B, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.282, 0.8, sd * 0.5, 0.5, 0.16, B, { dir: '-x', part: tp });
          K.tailLamp(-2.286, 0.8, sd * 0.6, 0.13, 0.13, { round: true, host: tp }); K.tailLamp(-2.286, 0.8, sd * 0.42, 0.13, 0.13, { round: true, host: tp }); }
        // the rear bumper: the dark diffuser, the big pipe in the middle, the orange tow strap
        K.part('bumperR', () => {
          K.box(-2.22, 0.15, 0, 0.14, 0.13, 1.3, 0, DK);
          K.exhaust(-2.33, 0.28, 0, 0.07, 0.2);
          K.rect(-2.283, 0.44, -0.55, 0.05, 0.13, TOW, { dir: '-x' });
        }, { hinge: [[-2.2, 0.3, -0.7], [-2.2, 0.3, 0.7]] });
        // the mirrors in the paint
        for (const sd of [-1, 1]) K.mirror(0.62, 0.95, sd * 0.91, { col: P });
        K.hinge('hood', [0.95, 0.93, -0.6], [0.95, 0.93, 0.6]);
        K.hinge('trunk', [-1.2, 1.3, -0.5], [-1.2, 1.3, 0.5]);
        K.hinge('doorL', [0.64, 0.42, -0.9], [0.64, 0.86, -0.9]); K.hinge('doorR', [0.64, 0.42, 0.9], [0.64, 0.86, 0.9]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (the body's sub-range 'dno' in the inner block, not in the shell). Front
        //      engine across the nose, front drive: nothing driven behind the cabin. From the nose: the engine's plastic guard, the sump and
        //      the gearbox's belly, the two half shafts (the left one long) to the hubs, the front cross-member with the lower arms; the
        //      cabin's pan with the tunnel up its middle, the exhaust in it (the downpipe under the cross-member, the catalyst, the middle
        //      box), out to the right past the tank, over the rear beam into the box across the tail and out through the big pipe in the
        //      middle; the tank ahead of the rear axle on the left; the twist beam with its trailing arms; the brake line along the floor.
        //      Visoki: the differential, the shafts' boots, the steering rack and its rods, the anti-roll bar, the arms' rear legs, the rear
        //      springs and dampers, the brake lines to the wheels and the hand brake's cables, the fuel line and the filler's pipe, the heat
        //      shield, the tank's and the box's straps, more hangers, the floor's pressed ribs, the jacking points, the drain plug ----
        { const PAN = [0.09, 0.09, 0.098], PAN2 = [0.12, 0.12, 0.13], UND = [0.06, 0.06, 0.065], STL = [0.21, 0.21, 0.225], AL = [0.47, 0.48, 0.5], AL2 = [0.37, 0.38, 0.4], EXH = [0.42, 0.39, 0.35], EXH2 = [0.5, 0.48, 0.45], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], TNK = [0.14, 0.14, 0.15];
          const hi = K.hi, FY = 0.285, RY = 0.295, A = K.arches, XF0 = A[0].x - A[0].half, XF1 = A[0].x + A[0].half, XR0 = A[1].x - A[1].half, XR1 = A[1].x + A[1].half, HZ = K.hw - 0.2;   // (FY, RY: the floor's height under the cabin, under the boot; HZ: the hubs' inner ends, just inside the tyres' inner faces)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, from z0 to z1, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const pipe = (a, b, r, col, n) => K.bar(a, b, r, col || EXH, { n: n || (hi ? 6 : 4) }), thin = (a, b, r, col) => K.bar(a, b, r, col, { n: 3 });
          const TW = 0.09, TY = 0.355, TX = [-0.75, -0.6, 0.5, 0.65];   // (the tunnel: its half width, its roof, its ends' slopes; inside the cabin's own tunnel)
          K.part('body', () => {
            // the pans: under the nose (falling to the bumper's foot), between the front wheels, the cabin's two halves beside the tunnel,
            // between the rear wheels, under the boot; the tunnel's roof and walls
            pan(XF1, FY, 1.93, 0.255, -0.76, 0.76); pan(XF0, FY, XF1, FY, -0.5, 0.5);
            pan(XR1, FY, TX[0], FY, -0.8, 0.8); pan(TX[3], FY, XF0, FY, -0.8, 0.8);
            for (const sd of [-1, 1]) { pan(TX[0], FY, TX[3], FY, sd * TW, sd * 0.8);
              fc([[TX[0], FY, sd * TW], [TX[1], TY, sd * TW], [TX[2], TY, sd * TW], [TX[3], FY, sd * TW]], PAN2, [0, 0, -sd]); }
            pan(TX[0], FY, TX[1], TY, -TW, TW, PAN2); pan(TX[1], TY, TX[2], TY, -TW, TW, PAN2); pan(TX[2], TY, TX[3], FY, -TW, TW, PAN2);
            pan(XR0, RY, XR1, RY, -0.62, 0.62); pan(-2.15, RY, XR0, RY, -0.74, 0.74);
            // the engine's guard under the nose; behind it the sump (left) and the gearbox's belly (right), the cross-member behind them
            tub(1.54, 1.9, 0, 0.5, 0.232, 0.262, 0.025, UND);
            tub(1.26, 1.5, -0.12, 0.16, 0.228, FY, 0.02, AL, AL2);
            tub(1.24, 1.5, 0.34, 0.12, 0.218, FY, 0.025, AL2);
            tub(0.9, 1.0, 0, 0.44, 0.256, FY, 0.01, STL);
            // the half shafts from the differential (right of the middle, behind the gearbox) out to the hubs; the lower arms
            K.bar([1.1, 0.262, 0.1], [A[0].x, 0.315, -HZ], 0.017, STL, { n: hi ? 6 : 4 }); K.bar([1.1, 0.262, 0.3], [A[0].x, 0.315, HZ], 0.017, STL, { n: hi ? 6 : 4 });
            for (const sd of [-1, 1]) thin([0.96, 0.262, sd * 0.42], [A[0].x, 0.262, sd * HZ], 0.018, STL);
            // the exhaust: the downpipe under the cross-member up into the tunnel, the catalyst, the middle box; out of the tunnel to the
            // right, back over the beam, into the box across the tail, out of its middle to the big pipe in the bumper
            pipe([1.06, 0.245, -0.05], [0.86, 0.226, -0.02], 0.024); pipe([0.86, 0.226, -0.02], [0.5, 0.3, 0], 0.024);
            K.cyl([0.5, 0.3, 0], [0.2, 0.3, 0], 0.045, EXH2, { n: hi ? 8 : 6, capA: null, capB: null });
            pipe([0.2, 0.3, 0], [-0.2, 0.3, 0], 0.024);
            K.cyl([-0.2, 0.3, 0], [-0.52, 0.3, 0], 0.05, EXH, { n: hi ? 8 : 6 });
            pipe([-0.52, 0.3, 0], [-0.74, 0.262, 0.05], 0.024); pipe([-0.74, 0.262, 0.05], [-1.15, 0.26, 0.42], 0.024); pipe([-1.15, 0.26, 0.42], [-1.76, 0.264, 0.42], 0.024);
            pipe([-1.76, 0.264, 0.42], [-1.9, 0.24, 0.3], 0.024);
            K.cyl([-1.93, 0.228, 0.36], [-1.93, 0.228, -0.36], 0.064, EXH, { n: hi ? 10 : 6 });
            pipe([-1.97, 0.24, 0], [-2.14, 0.28, 0], 0.032);
            for (const [x, y, z] of [[-0.95, 0.26, 0.26], [-1.6, 0.263, 0.42]]) thin([x, y, z], [x, RY, z + 0.07], 0.009, RUB);   // (its hangers)
            // the tank ahead of the rear axle, left of the pipe; the twist beam: the tube across, the trailing arms from the floor to the hubs
            tub(-1.2, -0.82, -0.24, 0.3, 0.215, FY, 0.02, TNK, [0.17, 0.17, 0.18]);
            K.cyl([-1.3, 0.212, -0.61], [-1.3, 0.212, 0.61], 0.024, STL, { n: hi ? 6 : 4, capA: null, capB: null });
            for (const sd of [-1, 1]) K.bar([-1.1, 0.265, sd * 0.585], [A[1].x, 0.31, sd * HZ], 0.021, STL, { n: 4 });
            thin([0.68, 0.281, -0.45], [-1.15, 0.281, -0.62], 0.005, CU);   // the brake line along the floor
            if (hi) {
              K.cyl([1.1, 0.262, 0.13], [1.1, 0.262, 0.29], 0.06, AL2, { n: 8 });   // the differential
              for (const [z0, z1] of [[0.1, -HZ], [0.3, HZ]]) { const at = (t) => [1.1 + (A[0].x - 1.1) * t, 0.262 + 0.053 * t, z0 + (z1 - z0) * t], s = Math.abs(z1 - z0);   // the shafts' boots
                K.cyl(at(0.02), at(0.02 + 0.09 / s), 0.04, RUB, { n: 6, capA: null, capB: null, r2: 0.02 }); K.cyl(at(1 - 0.1 / s), at(0.995), 0.02, RUB, { n: 6, capA: null, capB: null, r2: 0.04 }); }
              K.cyl([0.86, 0.262, -0.3], [0.86, 0.262, 0.3], 0.018, AL2, { n: 6, capA: null, capB: null });   // the steering rack behind the cross-member, its boots and track rods
              thin([1.52, 0.27, -0.46], [1.52, 0.27, 0.46], 0.011, STL);   // the anti-roll bar across, its ends back to the arms
              for (const sd of [-1, 1]) {
                K.cyl([0.86, 0.262, sd * 0.3], [0.862, 0.262, sd * 0.4], 0.026, RUB, { n: 5, capA: null, capB: null, r2: 0.012 });
                thin([0.862, 0.262, sd * 0.4], [0.9, 0.29, sd * HZ], 0.008, STL);
                thin([1.52, 0.27, sd * 0.46], [1.1, 0.264, sd * 0.6], 0.011, STL);
                thin([0.72, 0.27, sd * 0.4], [A[0].x, 0.262, sd * HZ], 0.015, STL);   // the arms' rear legs
                tub(0.7, 0.96, sd * 0.42, 0.022, 0.262, FY, 0.006, STL);   // the cross-member's side rails back to the floor
                K.cyl([-1.46, 0.238, sd * 0.56], [-1.46, RY, sd * 0.56], 0.05, [0.62, 0.14, 0.11], { n: 6, capA: null, capB: null });   // the rear springs on the arms, the dampers leaning back from the beam's ends to the floor
                K.bar([-1.62, 0.235, sd * 0.53], [-1.86, 0.293, sd * 0.5], 0.02, [0.75, 0.6, 0.12], { n: 5 });
                thin([0.68, 0.281, sd * 0.45], [0.95, 0.3, sd * HZ], 0.005, CU); thin([-1.15, 0.281, sd * 0.62], [-1.5, 0.3, sd * HZ], 0.005, CU);   // the brake lines to the wheels
                thin([-0.6, 0.281, sd * 0.12], [-1.2, 0.281, sd * 0.6], 0.004, RUB);   // the hand brake's cables
                for (const x of [-0.95, 0.4]) pan(x - 0.04, 0.279, x + 0.04, 0.279, sd * 0.69, sd * 0.79, STL);   // the jacking points under the sills
                for (const z of [0.3, 0.55]) tub(-0.6, 0.55, sd * z, 0.016, 0.277, FY, 0.012, PAN2); }   // the floor's pressed ribs
              thin([0.68, 0.281, -0.45], [0.68, 0.281, 0.45], 0.005, CU); thin([-1.15, 0.281, -0.62], [-1.15, 0.281, 0.62], 0.005, CU);
              thin([1.2, 0.27, -0.3], [-0.84, 0.281, -0.56], 0.006, RUB);   // the fuel line from the tank to the engine
              K.bar([-1.18, 0.25, -0.5], [-1.5, 0.29, -0.6], 0.022, TNK, { n: 5 });   // the filler's pipe up to the left quarter
              pan(-0.58, 0.352, 0.52, 0.352, -0.08, 0.08, AL);   // the heat shield in the tunnel, over the catalyst and the box
              for (const x of [-1.1, -0.92]) pan(x - 0.014, 0.213, x + 0.014, 0.213, -0.55, 0.07, STL);   // the tank's straps
              for (const z of [-0.22, 0.22]) K.cyl([-1.93, 0.228, z - 0.012], [-1.93, 0.228, z + 0.012], 0.067, STL, { n: 10, capA: null, capB: null });   // the box's straps
              for (const [x, y, z] of [[0.05, 0.3, 0], [-1.3, 0.262, 0.42], [-1.93, 0.25, -0.3]]) thin([x, y, z], [x, y + 0.045, z + 0.05], 0.009, RUB);
              K.cyl([1.38, 0.222, -0.12], [1.38, 0.228, -0.12], 0.014, STL, { n: 6, capB: null });   // the sump's drain plug
            }
          }, { sub: 'dno', noCrush: true, inner: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin of a hatch set up for sliding:
        //      the carpet and the tunnel, the dashboard with its dials (the big rev counter in the middle), the wheel, the buckets with
        //      their harnesses, the rear bench, the gear lever and the tall hand brake beside it, the pedals, the doors' cards ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.25, 0.25, 0.26], SEAT = [0.2, 0.22, 0.27], SEAT2 = [0.11, 0.11, 0.12];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], ALU = [0.6, 0.61, 0.64], BELT = [0.72, 0.1, 0.07], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor (the boot's floor behind the bench with it), the tunnel up the middle
          K.face([[-2.1, 0.3, 0.76], [0.9, 0.3, 0.76], [0.9, 0.3, -0.76], [-2.1, 0.3, -0.76]], CARP, IN);
          K.box(-0.05, 0.298, 0, 1.4, 0.1, 0.22, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over three dials on the
          // driver's side (left: the speedometer, the big rev counter in the middle, the boost gauge; their rims, the scales' ticks, the
          // needles), the vents, the lit display with its knobs, the heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.93, 0.86], [0.66, 0.84], [0.52, 0.81], [0.48, 0.72], [0.51, 0.58], [0.7, 0.54], [0.9, 0.6]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.57, 0.815, DZ, 0.17, 0.06, 0.4, 0, PL, PL, true, IN);
          for (const [dz, r, nt] of [[-0.125, 0.044, 5], [0, 0.058, 7], [0.118, 0.034, 3]]) { const z = DZ + dz, y = 0.765 + (r - 0.044) * 0.4;
            K.discX(0.49, y, z, r + 0.007, 10, ALU, -1, IN); K.discX(0.488, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < nt; i++) { const a = Math.PI * (1.25 - i * 1.5 / (nt - 1)), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4865, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4865, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4865, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4865, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], i >= nt - 2 && nt > 5 ? BELT : WH, BK, IN); }
            face([[0.486, y - 0.004, z - 0.003], [0.486, y + 0.004, z + 0.003], [0.486, y + r * 0.72, z + (dz < 0 ? r * 0.45 : -r * 0.3)]], TOW, BK, IN); }
          K.box(0.51, 0.56, 0, 0.06, 0.22, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.478, 0.725, dz - 0.055], [0.478, 0.725, dz + 0.055], [0.478, 0.77, dz + 0.055], [0.478, 0.77, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.74, 0.755]) face([[0.476, y, dz - 0.052], [0.476, y, dz + 0.052], [0.476, y + 0.004, dz + 0.052], [0.476, y + 0.004, dz - 0.052]], PL3, BK, IN); }
          face([[0.478, 0.645, -0.11], [0.478, 0.645, 0.11], [0.478, 0.705, 0.11], [0.478, 0.705, -0.11]], BLK, BK, IN);
          face([[0.476, 0.655, -0.085], [0.476, 0.655, 0.045], [0.476, 0.695, 0.045], [0.476, 0.695, -0.085]], [0.2, 0.55, 0.75], BK, IN);
          for (const y of [0.662, 0.688]) K.discX(0.477, y, 0.08, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.075, 0, 0.075]) K.discX(0.478, 0.6, dz, 0.019, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.489, 0.765, sd * 0.69, 0.042, 8, PL3, -1, IN); K.discX(0.487, 0.765, sd * 0.69, 0.032, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.497, 0.62, 0.2], [0.497, 0.62, 0.6], [0.478, 0.71, 0.6], [0.478, 0.71, 0.2]], PL2, BK, IN);
          face([[0.479, 0.69, 0.36], [0.479, 0.69, 0.44], [0.477, 0.699, 0.44], [0.477, 0.699, 0.36]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column; the
          // white mark at its top (twelve o'clock)
          { const C = [0.25, 0.88, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, (k) => k === 2 ? WH : [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, ALU, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.042, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.5, 0.75, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: buckets (the cushion between its bolsters, the back with its shoulder wings, the head's part in one piece
          // with it), the harness's two red straps over the back
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = -0.3;
            K.box(x0, 0.3, z, 0.48, 0.12, 0.4, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.37, z + s2 * 0.21, 0.46, 0.11, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.44, z - 0.19], [x0 - 0.25, 0.44, z + 0.19], [x0 - 0.39, 0.96, z + 0.2], [x0 - 0.39, 0.96, z - 0.2]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.21, 0.47, z + s2 * 0.21], [x0 - 0.3, 0.49, z + s2 * 0.21], [x0 - 0.41, 0.94, z + s2 * 0.22], [x0 - 0.31, 0.94, z + s2 * 0.22]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.385, 0.94, z - 0.12], [x0 - 0.385, 0.94, z + 0.12], [x0 - 0.41, 1.11, z + 0.1], [x0 - 0.41, 1.11, z - 0.1]], 0.08, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            for (const s2 of [-1, 1]) face([[x0 - 0.262, 0.5, z + s2 * 0.07 - 0.025], [x0 - 0.262, 0.5, z + s2 * 0.07 + 0.025], [x0 - 0.335, 0.95, z + s2 * 0.07 + 0.025], [x0 - 0.335, 0.95, z + s2 * 0.07 - 0.025]], BELT, [1, 0.3, 0], IN); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf over the boot
          K.box(-1.1, 0.3, 0, 0.44, 0.13, 1.3, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.3, 0.43, -0.65], [-1.3, 0.43, 0.65], [-1.42, 0.94, 0.64], [-1.42, 0.94, -0.64]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.41, 0.92, sd * 0.36 - 0.1], [-1.41, 0.92, sd * 0.36 + 0.1], [-1.43, 1.01, sd * 0.36 + 0.095], [-1.43, 1.01, sd * 0.36 - 0.095]], 0.06, SEAT2, IN);
          K.face([[-1.46, 0.88, 0.74], [-1.46, 0.88, -0.74], [-2.08, 0.88, -0.72], [-2.08, 0.88, 0.72]], PL, IN);
          // the console: the gear lever (its gaiter, the white ball), the tall hand brake for the slides beside it (an upright lever, its
          // orange grip), the cup behind
          K.box(0.14, 0.398, 0, 0.36, 0.08, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.478, -0.03], [0.2, 0.52, -0.03], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.5, -0.03], [0.17, 0.67, -0.03], 0.008, ALU, inn());
          K.box(0.168, 0.665, -0.03, 0.045, 0.045, 0.045, 0, WH, WH, true, IN);
          K.bar([0.02, 0.478, 0.05], [-0.03, 0.74, 0.05], 0.011, ALU, inn());
          K.bar([-0.012, 0.65, 0.05], [-0.032, 0.755, 0.05], 0.018, TOW, inn({ n: 5 }));
          K.box(-0.3, 0.398, 0, 0.3, 0.05, 0.12, 0, PL, PL, true, IN);
          // the pedals (three drilled plates), the foot rest left of them (no interior mirror: hanging from the roof it would hold the
          // roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.74, 0.34, DZ + dz - 0.03], [0.74, 0.34, DZ + dz + 0.03], [0.76, 0.43, DZ + dz + 0.03], [0.76, 0.43, DZ + dz - 0.03]], ALU, [-0.9, 0.3, 0], IN);
          face([[0.7, 0.31, DZ - 0.24], [0.7, 0.31, DZ - 0.16], [0.78, 0.42, DZ - 0.16], [0.78, 0.42, DZ - 0.24]], PL3, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the cloth insert, the arm rest, the pull, the pocket, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.83, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.02, 0.66, z, 1.18, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(-0.05, 0.7, z - sd * 0.002, 0.86, 0.13, SEAT, Object.assign({ dir }, oo));
            K.box(-0.08, 0.59, z - sd * 0.03, 0.56, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.32, 0.77, z - sd * 0.003, 0.1, 0.03, ALU, Object.assign({ dir }, oo));
            K.rect(0.36, 0.5, z - sd * 0.003, 0.16, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(-0.2, 0.51, z - sd * 0.003, 0.5, 0.05, PL2, Object.assign({ dir }, oo)); } }
        // ---- the engine bay (KOLIBRI's level, this car's own engine; the inner block: seen once the bonnet opens or is off): the 2.0 turbo
        //      four across the bay, the gearbox on its right end. The iron block, the alloy head, the red cam cover; the plenum behind the
        //      head on four runners, the throttle's end to the right; the headers down the front into the turbo (the turbine in the middle,
        //      the compressor to the left), the downpipe under the block into the tunnel; the air box front left, its duct into the
        //      compressor; the charge pipes round the radiator into the intercooler in the mouth and back over the gearbox to the throttle;
        //      the radiator with its fan and hoses under the cross member; the bulkhead with the brake servo and its reservoir, the strut
        //      tops, the battery front right, the coolant's and the washer's bottles. The garage's hidden parts' wraps: K.deli ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (d) => Object.assign({ dir: d }, o);
          const IR = [0.36, 0.37, 0.39], AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], HO = [0.1, 0.1, 0.11], EX = [0.44, 0.32, 0.24], RD = [0.6, 0.12, 0.1], ST = [0.15, 0.15, 0.16], TK = [0.86, 0.86, 0.8], YE = [0.9, 0.75, 0.1], LIVE = [0.7, 0.12, 0.1];
          const EX0 = 1.4, EZ = -0.1, CZ = [-0.325, -0.175, -0.025, 0.125];   // (the block's middle; the four cylinders' z)
          K.box(EX0, 0.35, EZ, 0.4, 0.25, 0.6, 0, IR, null, true, o);
          K.box(EX0, 0.6, EZ, 0.36, 0.1, 0.6, 0, AL, null, true, o);
          K.box(EX0, 0.7, EZ, 0.24, 0.05, 0.56, 0, RD, [0.7, 0.14, 0.12], true, o);
          K.cyl([EX0 + 0.02, 0.45, 0.2], [EX0 + 0.02, 0.43, 0.54], 0.16, AL2, ob(8, { r2: 0.09, capA: null, capB: AL2 }));   // (the gearbox, its end cover)
          K.cyl([1.13, 0.62, -0.36], [1.13, 0.62, 0.16], 0.05, AL, ob(6, { capA: AL2, capB: AL2 }));   // (the plenum, its runners, the throttle body)
          for (const z of CZ) K.bar([1.15, 0.63, z], [1.23, 0.66, z], 0.028, AL, ob(4));
          K.cyl([1.13, 0.62, 0.16], [1.14, 0.63, 0.21], 0.04, AL2, ob(6, { capA: null, capB: null }));
          for (const z of CZ) K.bar([1.57, 0.645, z], [1.7, 0.55, EZ + (z - EZ) * 0.3], 0.026, EX, ob(4));   // (the headers, down the front into the turbine)
          K.deli('turbo', () => { K.cyl([1.72, 0.5, -0.15], [1.72, 0.5, -0.05], 0.066, EX, ob(6, { capA: [0.3, 0.22, 0.17], capB: [0.3, 0.22, 0.17] }));   // (the turbine, the core, the compressor)
            K.bar([1.72, 0.5, -0.2], [1.72, 0.5, -0.15], 0.032, IR, ob(4));
            K.cyl([1.72, 0.5, -0.28], [1.72, 0.5, -0.2], 0.07, AL, ob(6, { capA: AL2, capB: AL2 })); });
          K.bar([1.72, 0.45, -0.1], [1.69, 0.325, -0.1], 0.026, EX, ob(4)); K.bar([1.69, 0.325, -0.1], [0.98, 0.325, -0.1], 0.022, EX, ob(4));   // (the downpipe, back under the block)
          K.deli('filter_zraka', () => { K.box(1.68, 0.5, -0.52, 0.22, 0.16, 0.2, 0, HO, [0.16, 0.16, 0.18], true, o);   // (the air box, its duct into the compressor)
            K.bar([1.7, 0.57, -0.42], [1.72, 0.5, -0.28], 0.035, HO, ob(K.hi ? 6 : 4)); });
          K.bar([1.75, 0.45, -0.25], [1.93, 0.38, -0.36], 0.03, AL, ob(4));   // (the charge pipes: compressor to intercooler, intercooler over the gearbox to the throttle)
          K.bar([1.93, 0.38, 0.36], [1.62, 0.66, 0.33], 0.03, AL, ob(4)); K.bar([1.62, 0.66, 0.33], [1.15, 0.635, 0.22], 0.03, AL, ob(4));
          K.box(1.945, 0.28, 0, 0.04, 0.16, 0.78, 0, AL, AL2, true, o);   // (the intercooler in the mouth; behind it the radiator's core, its fan, the cross member over it, the two hoses)
          K.box(1.86, 0.3, 0, 0.05, 0.38, 0.64, 0, [0.42, 0.44, 0.47], [0.2, 0.2, 0.22], true, o);
          K.discX(1.833, 0.5, 0.06, 0.15, 8, [0.12, 0.12, 0.13], -1, o);
          K.box(1.86, 0.685, 0, 0.06, 0.03, 1.3, 0, K.shade(P, 0.6), null, true, o);
          K.bar([1.835, 0.65, 0.2], [1.56, 0.67, 0.2], 0.025, HO, ob(4)); K.bar([1.835, 0.34, -0.26], [1.6, 0.42, -0.31], 0.025, HO, ob(4));
          K.rect(0.96, 0.6, 0, 1.5, 0.56, K.shade(P, 0.55), od('x'));   // (the bulkhead; the brake servo on it, the fluid's reservoir on the master cylinder)
          K.cyl([0.965, 0.7, -0.42], [1.05, 0.7, -0.42], 0.09, [0.14, 0.14, 0.15], ob(8, { capA: null, capB: [0.22, 0.22, 0.24] }));
          K.box(1.09, 0.7, -0.42, 0.07, 0.08, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o);
          for (const sd of [-1, 1]) K.box(1.04, 0.56, sd * 0.62, 0.12, 0.28, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);   // (the strut tops)
          K.deli('akumulator', () => { K.box(1.68, 0.38, 0.54, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);   // (the battery; Visoki: its terminals, the live lead to the fuse box)
            if (K.hi) { K.box(1.62, 0.55, 0.54, 0.03, 0.02, 0.03, 0, LIVE, null, true, o); K.box(1.74, 0.55, 0.54, 0.03, 0.02, 0.03, 0, AL, null, true, o);
              K.bar([1.62, 0.565, 0.54], [1.07, 0.7, 0.46], 0.008, LIVE, ob(3)); } });
          K.box(1.3, 0.62, 0.5, 0.12, 0.13, 0.12, 0, TK, [0.12, 0.12, 0.13], true, o);   // (the coolant's bottle, the washer's with its blue cap)
          K.box(1.72, 0.3, -0.56, 0.12, 0.16, 0.1, 0, [0.8, 0.84, 0.88], [0.2, 0.35, 0.7], true, o);
          if (K.hi) {   // (Visoki: the coils and their loom, the oil's cap and the dipstick, the alternator, the crank's pulley and the belt, the strut brace, the fuse box and the loom along the bulkhead, the radiator's cap, the half shafts, the oil filter, the intercooler's fins)
            for (const z of CZ) K.box(EX0, 0.75, z, 0.05, 0.03, 0.05, 0, HO, [0.2, 0.2, 0.22], true, o);
            K.bar([EX0 - 0.05, 0.765, CZ[0]], [EX0 - 0.05, 0.765, CZ[3]], 0.007, HO, ob(3));
            K.cyl([EX0 + 0.07, 0.75, 0.13], [EX0 + 0.07, 0.772, 0.13], 0.028, YE, ob(6, { capA: null, capB: YE })); K.bar([1.59, 0.6, -0.36], [1.63, 0.72, -0.37], 0.006, YE, ob(3));
            K.cyl([1.17, 0.45, -0.34], [1.17, 0.45, -0.44], 0.055, AL, ob(6, { capA: null, capB: AL2 }));
            K.cyl([EX0, 0.42, -0.4], [EX0, 0.42, -0.435], 0.07, HO, ob(8, { capA: null, capB: [0.2, 0.2, 0.22] }));
            K.bar([1.17, 0.5, -0.447], [EX0, 0.488, -0.447], 0.008, [0.05, 0.05, 0.055], ob(3)); K.bar([1.17, 0.4, -0.447], [EX0, 0.352, -0.447], 0.008, [0.05, 0.05, 0.055], ob(3));
            K.bar([1.04, 0.83, -0.62], [1.04, 0.83, 0.62], 0.016, AL, ob(4));
            K.box(1.02, 0.66, 0.42, 0.1, 0.07, 0.16, 0, [0.12, 0.12, 0.13], [0.2, 0.2, 0.22], true, o); K.bar([0.975, 0.8, -0.3], [0.975, 0.8, 0.45], 0.012, HO, ob(3));
            K.cyl([1.86, 0.68, 0.24], [1.86, 0.735, 0.24], 0.025, AL, ob(6, { capA: null, capB: [0.2, 0.2, 0.22] }));
            K.bar([1.2, 0.37, -0.3], [1.04, 0.32, -0.66], 0.018, [0.3, 0.3, 0.32], ob(4)); K.bar([1.3, 0.37, 0.5], [1.04, 0.32, 0.66], 0.018, [0.3, 0.3, 0.32], ob(4));
            K.cyl([1.6, 0.4, 0.1], [1.67, 0.4, 0.1], 0.036, [0.85, 0.85, 0.82], ob(6, { capA: null, capB: [0.3, 0.3, 0.32] }));
            for (const y of [0.32, 0.36, 0.4]) K.rect(1.9655, y, 0, 0.74, 0.012, AL2, od('x')); }
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
      },
    },
  });
})();
