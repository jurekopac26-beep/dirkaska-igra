/* Vehicle 'vran' — VRAN 01: a one-off big 4x4 built by hand, closed under a hardtop, on big tyres, set up for sliding (invented; no
   real model). Signature features: 1) the hardtop over four doors (its roof two-tone in the stripe colour), the light bar along its front
   edge over the upright windscreen, 2) the flat bonnet with a raised scoop for the big V8, a ridge from it down to the narrow grille between slim angular
   lamps, 3) big all-terrain tyres on bronze beadlock rims under wide black flares, 4) the plate bumper with the winch and red shackles, the
   spare wheel low on the tailgate under the rear window, 5) the rock sliders under the doors, the short tail. L 4.8 W 2.2 H 2.0 (with the
   bumpers, the spare and the light bar), wheelbase 2.95, overhangs F 0.98 R 0.85 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the slim lamp in the nose (u out from the car's middle, v up; metres round z 0.64, y 0.99): its
  // outer bottom corner cut off; every option takes this outline
  const SLIM = [[0.15, -0.015], [0.11, -0.045], [-0.15, -0.045], [-0.15, 0.04], [0.15, 0.04]];
  VEHICLE_DEFS.push({
    id: 'vran', name: 'VRAN 01', cat: 'posebni', ord: 4, drive: 'AWD',
    desc: 'Izvenserijski velik terenec 4x4 s trdo streho, vitlom in rezervnim kolesom zadaj.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the power swings the tail round (pwr), a big slide for the turn (tv),
    // held long (out); big and heavy for a slider, the V8 strong to match; loose on dirt and grass, a soft landing (loose, landV).
    // The driving school's drift (tools/novi-avti-2/drift.js): Jezero 2304, Spa 696, Bathurst 794 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 2150, a: 1.42, b: 1.53, kI: 1.3, kw: 500, redline: 6800, idle: 750, gears: [3.4, 2.25, 1.62, 1.26, 1.02, 0.86], final: 5.7, rw: 0.45, cDrag: 0.66, len: 4.8, wid: 2.2, steerMax: 0.7,
      tracK: 1.0, brakeK: 0.95, spinK: 0.45, loose: 1.2, looseDrag: 0.45, landV: 20, landK: 0.55, sway: 1.6 },
    arc: { amax: 1.7, kv: 1.9, rmin: 5.4 },
    csp: { bx: 0.15, coast: -0.045, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.35, turn: 0.95, w: 0.95, tv: 1.55 },
    stats: { power: 10, grip: 6, weight: 1, drift: 10 },
    price: 75000, pk: 'open', field: ['vran'],
    snd: { kind: 'v8', hz: 0.85, loud: 1.3 },
    expect: { t100: [2.8, 3.15], vmax: [192, 208], latG: [2.05, 2.15], d100: [23.7, 25.5] },   // (measured 2.93 / 200 / 2.10 / 24.6)
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the closed car's set (no boot lid: the tailgate in its place) and its own: the tailgate with the rear window and the spare, each lamp
    parts: { set: 'car', ht: 2.0, y0: 0.62, drop: ['trunk'],
      extra: {
        tailgate: { z: 1, th: 0.78, m: 14, rW: 0.42, h: 0.13, lx: -0.9, lz: 0, y: 1.2 },   // (with the rear window and the spare wheel on it)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: 0.94, lz: -0.58, y: 0.99 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: 0.94, lz: 0.58, y: 0.99 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.875, lz: -0.69, y: 0.95 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.875, lz: 0.69, y: 0.95 },
      },
      // (where the look has them: both doors of a side one part (their glass with them), the mirrors on the front doors' corners, the
      // bonnet's middle, the bumpers low; the fenders and the quarters lie as thick as their wide flares)
      over: { doorL: { lx: -0.04, y: 1.25 }, doorR: { lx: -0.04, y: 1.25 }, mirrorL: { lx: 0.3, lz: -0.9, y: 1.33 }, mirrorR: { lx: 0.3, lz: 0.9, y: 1.33 },
        hood: { lx: 0.63, y: 1.25 }, bumperF: { lx: 0.98, y: 0.5 }, bumperR: { lx: -0.9, y: 0.42 },
        fenderL: { h: 0.13 }, fenderR: { h: 0.13 }, quarterL: { h: 0.14 }, quarterR: { h: 0.14 } } },
    // where the garage's parts go (js/deli.js, look units): the head lamps in the place of the slim lamps in the nose (every option in
    // their outline, SLIM), in the lamps' parts; the rims. No wing: the light bar on the hardtop's front edge
    mounts: {
      zarometi: { x: 2.262, y0: 0.99, lean: 0, zc: 0.64, yc: 0.99, s: 0.42, hosts: ['headL', 'headR'], shape: SLIM, bulge: 0, ringW: 0.008 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the front axle at 1.42, the rear one at -1.53): one
    // loft from the tailgate to the nose: the box under the hardtop (its roof two-tone, the glass all round), the upright windscreen,
    // the flat bonnet, the nose; the regions: both doors of a side (one part, their glass with them), the front fenders, the rear quarters
    // under the belt (their windows and the pillars stay with the hardtop), the bonnet; the end caps: the tailgate (its face from the
    // bottom to the hardtop's rear edge, the rear window in it), the nose (the body's)
    look: {
      hi: true,   // (Visoki: the engine bay's small things; nothing of the shell changes)
      budget: { inner: 2300 }, budgetHi: { inner: 3150 },   // (its cabin: the dashboard with its dials, the wheel, the seats, the bench, the doors' cards; under the bonnet the V8 with all that stands round it: the inner block over a car's 800; drawn only once a part is off or hangs)
      body: { len: 4.8, wid: 2.2, wz: 0.18, engine: [1.55, 1.2],
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.1, 0.9, 0.64, 1.2, 0.84, 1.9, 0.012, 'b', 0.12],      // the tail's face: the tailgate, the hardtop's rear edge rounded
          [-2.05, 0.93, 0.62, 1.21, 0.87, 1.94, 0.018, 'r', 0.12],       // the hardtop's rear edge: the flat roof from here to the windscreen
          [0.5, 0.93, 0.62, 1.21, 0.87, 1.94, 0.018, 'gf', 0.12],        // the windscreen's top (upright, flat)
          [0.76, 0.93, 0.62, 1.2, 0.91, 1.25, 0.012, 'b', 0.12],         // the cowl: the windscreen's base, the front doors' front edge
          [2.18, 0.93, 0.64, 1.17, 0.9, 1.21, 0.014, 'b', 0.12],         // the flat bonnet's front edge
          [2.26, 0.9, 0.68, 1.13, 0.87, 1.16, 0.006, 'b', 0.1]],         // the nose: the grille's panel between the lamps
        eye: { x: -0.05, y: 1.68, near: 0.25, tilt: 0.06, style: 'closed' },   // (sitting high, close behind the upright windscreen)
        decalX: 1.92, decalY: 1.235, decalRz: -0.04, decalS: 0.5, decalPart: 'hood',   // (the start number on the bonnet, ahead of the scoop)
        crush: { x0: -2.0, x1: 0.74, z: 0.88 } },                        // (a roll-over flattens the hardtop)
      wheels: { style: 'knob', w: 0.36, rimK: 0.55, rim: [0.52, 0.39, 0.21], cap: [0.13, 0.13, 0.14], gap: 0.07 },
      // the parts' regions (look units): both doors of a side from the rear arch to the cowl (side, window: their glass), the fenders forward
      // of them, the quarters behind them under the belt (the rear side window, the C- and D-pillars stay with the hardtop), the bonnet over
      // the fenders' tops
      regions: [
        { part: 'doorL', x: [-0.96, 0.76], bands: ['side', 'window'], side: 'L', y: [0.6, 1.95] },
        { part: 'doorR', x: [-0.96, 0.76], bands: ['side', 'window'], side: 'R', y: [0.6, 1.95] },
        { part: 'fenderL', x: [0.76, 2.3], bands: ['tuck', 'side', 'window'], side: 'L', y: [-1, 1.3] },
        { part: 'fenderR', x: [0.76, 2.3], bands: ['tuck', 'side', 'window'], side: 'R', y: [-1, 1.3] },
        { part: 'quarterL', x: [-2.2, -0.96], bands: ['tuck', 'side'], side: 'L', y: [-1, 1.26] },
        { part: 'quarterR', x: [-2.2, -0.96], bands: ['tuck', 'side'], side: 'R', y: [-1, 1.26] },
        { part: 'hood', x: [0.76, 2.3], bands: ['window', 'edge', 'crown'], top: true },
      ],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], T = [0.1, 0.1, 0.11], LED = [0.95, 0.96, 1.0];
        const AL = [0.62, 0.63, 0.66], RED = K.rgb(0xc0392b), AMB = K.rgb(0xff9a1e), SEAT = [0.16, 0.16, 0.17];
        // ---- the shell: the paint; the hardtop's roof in the stripe colour (a two-tone roof; the paint when the car has none), the glass all
        //      round (the windscreen, the side windows door to tail); the lower edge dark, black ledges in the arches; the nose's face dark
        //      round the grille and the lamps; the tailgate's face over the rear bumper's place ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.74 ? G : P;
          if (kind === 'r') return e >= 3 && e <= 5 ? S : e === 2 || e === 6 ? G : P;
          if (k === 0 && e >= 3 && e <= 5) return S;                         // (the roof's rounded rear edge)
          return P;
        }, { caps: { front: { col: DK, low: 'body', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.72, low: 'body', high: 'tailgate' } } });
        const DC = L.decal;
        // the pillars over the glass (paint): the B-pillar between the doors (the body's: it stays when the doors go), the C-pillar behind
        // the rear door, the broad D-pillar at the tail; the windscreen's header
        DC.band([[-0.16, 0], [-0.08, 0], [-0.08, 1], [-0.16, 1]], P, null, 0.008, { part: 'body' });
        DC.band([[-1.02, 0], [-0.92, 0], [-0.92, 1], [-1.02, 1]], P, null, 0.008);
        DC.band([[-2.05, 0], [-1.84, 0], [-1.84, 1], [-2.05, 1]], P, null, 0.008);
        DC.top([[0.5, -0.87], [0.535, -0.87], [0.535, 0.87], [0.5, 0.87]], P, 0.006);
        // the doors' shut lines, their handles
        for (const x of [0.76, -0.12, -0.96]) DC.side([[x - 0.008, 0.66], [x + 0.008, 0.66], [x + 0.008, 1.2], [x - 0.008, 1.2]], DK, null, 0.008);
        for (const sd of [-1, 1]) for (const x of [0.5, -0.38]) K.rect(x, 1.1, sd * 0.932, 0.12, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        // ---- the wide black flares over the big tyres (with the fenders and the quarters) ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r + 0.01, A.r + 0.1, sd * 0.9, sd * 1.1, DK, { n: 4 });
        // ---- the nose: the narrow grille between the slim lamps (each a part of its own; the garage's in their place: K.deli, mounts.zarometi),
        //      an LED strip under each lamp, the indicators at its corners ----
        K.grille(2.262, 0.9, 0, 0.56, 0.3, { slats: 4, slatCol: [0.3, 0.3, 0.32], frame: P, frameH: 0.02 });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.262, 0.99, sd * 0.64, 0.05, { pts: SLIM, d: 0.02, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        for (const sd of [-1, 1]) {
          K.rect(2.261, 0.915, sd * 0.64, 0.28, 0.018, LED, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.26, 0.84, sd * 0.79, 0.08, 0.05, AMB);
        }
        // ---- the bonnet: the raised scoop for the V8 (its intake facing forward), the ridge from it down to the grille ----
        K.skin([[1.62, 0.11, 0.32], [1.0, 0.025, 0.36]].map(([x, h, w]) => { const y = L.topY(x, 0) - 0.004; return [[x, y, -w], [x, y + h, -w * 0.84], [x, y + h, w * 0.84], [x, y, w]]; }), P, DK, null, { part: 'hood' });
        K.skin([[2.18, 0.012, 0.05], [1.62, 0.05, 0.12]].map(([x, h, w]) => { const y = L.topY(x, 0) - 0.004; return [[x, y, -w], [x, y + h, 0], [x, y, w]]; }), P, P, null, { part: 'hood' });
        // ---- the plate bumper under the nose: the winch in its middle, the red shackles, two square lamps ----
        K.part('bumperF', () => {
          K.box(2.34, 0.47, 0, 0.16, 0.22, 1.9, 0, DK, null, true);
          K.cyl([2.37, 0.645, -0.2], [2.37, 0.645, 0.2], 0.065, [0.3, 0.3, 0.32], { n: 6, capA: DK, capB: DK });
          K.rect(2.436, 0.645, 0, 0.16, 0.06, AL);
          for (const sd of [-1, 1]) { K.rect(2.422, 0.5, sd * 0.56, 0.05, 0.08, RED); K.rect(2.422, 0.55, sd * 0.8, 0.1, 0.07, LED); }
        }, { hinge: [[2.27, 0.47, -0.95], [2.27, 0.47, 0.95]] });
        // ---- the mirrors on the front doors' corners; the light bar along the hardtop's front edge ----
        for (const sd of [-1, 1]) K.mirror(0.72, 1.33, sd * 0.98, { col: B, w: 0.07, h: 0.14, d: 0.1, z0: sd * 0.93, crack: 1 });
        K.part('body', () => {
          K.box(0.42, 1.98, 0, 0.09, 0.08, 1.4, 0, DK, null, false);
          K.rect(0.466, 2.0, 0, 1.34, 0.045, LED);
        });
        // ---- the tail: the slim lamps on its corners (each a part of its own, in its black surround), the bumper under the tailgate with its
        //      shackles ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.101, 0.95, sd * 0.76, 0.13, 0.3, B, { dir: '-x', part: tp }); K.tailLamp(-2.104, 0.95, sd * 0.76, 0.08, 0.24, { host: tp }); }
        K.part('bumperR', () => {
          K.box(-2.16, 0.42, 0, 0.12, 0.16, 1.8, 0, DK, null, true);
          for (const sd of [-1, 1]) K.rect(-2.222, 0.46, sd * 0.62, 0.05, 0.08, RED, { dir: '-x' });
        }, { hinge: [[-2.12, 0.42, -0.85], [-2.12, 0.42, 0.85]] });
        // ---- the tailgate (hinged on its left): the rear window, its handle; the spare wheel low on its carrier (with
        //      it, or by itself: the sub-range 'spare') ----
        K.part('tailgate', () => {
          K.rect(-2.103, 1.64, 0, 1.2, 0.4, G, { dir: '-x' });
          K.rect(-2.102, 1.1, 0.62, 0.12, 0.04, B, { dir: '-x' });
        }, { hinge: [[-2.1, 0.72, -0.86], [-2.1, 1.85, -0.86]] });
        K.part('tailgate', () => {
          K.tyre(-2.245, 0.98, 0, { axis: 'x', face: -1, w: 0.28 });
        }, { sub: 'spare' });
        // ---- the rock sliders under the doors, the rear axle under the short tail (in sight from behind) ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-0.96, 0.56, sd * 0.97], [0.76, 0.56, sd * 0.97], 0.035, T, { n: 4 });
          K.bar([-1.53, 0.45, -0.76], [-1.53, 0.45, 0.76], 0.07, DK, { n: 5 });
        });
        K.hinge('hood', [0.78, 1.24, -0.75], [0.78, 1.24, 0.75]);
        K.hinge('doorL', [0.76, 0.66, -0.93], [0.76, 1.2, -0.93]); K.hinge('doorR', [0.76, 0.66, 0.93], [0.76, 1.2, 0.93]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never crushed (the body's sub-range 'dno'). A body
        //      on a frame, all four wheels driven: the floor's pans; the two rails with their cross members; from the nose the engine's skid
        //      plate, the sump, the gearbox's belly, the transfer case on its own plate; the front shaft on the left to the front axle's
        //      differential, the rear one down the middle; both rigid axles on red springs and lower arms (the rear axle's tube: above); the
        //      two down pipes joined on the right, the catalyst, the oval silencer ahead of the rear axle, over the axle to the tail, all on
        //      hangers; the tank left of the shaft; the brake lines. Between the axles nothing hangs lower than the rock sliders (0.525): from
        //      the side only the dark rail shows in the gap over them. Visoki: the springs' coils, dampers, anti-roll bars, the steering, the track rods, the shafts'
        //      joints, brake lines to the wheels, the fuel line, straps, flanges, the body's mounts, bolts, drain plugs ----
        { const PAN = [0.09, 0.09, 0.098], PAN2 = [0.12, 0.12, 0.13], FRM = [0.05, 0.05, 0.056], STL = [0.21, 0.21, 0.225], ALU = [0.45, 0.46, 0.48], ALU2 = [0.36, 0.37, 0.39], AXL = [0.15, 0.15, 0.16];
          const EXH = [0.42, 0.39, 0.35], EXH2 = [0.5, 0.48, 0.45], RUB = [0.055, 0.055, 0.06], CU = [0.46, 0.33, 0.2], TNK = [0.14, 0.14, 0.15], SPR = [0.62, 0.14, 0.11];
          const hi = K.hi, FY = 0.622, EY = 0.636, XF = K.arches[0].x, XR = K.arches[1].x, AY = 0.45, HZ = 0.72;   // (the floor's height, the engine bay's; the axles, their half width: inside the wheels)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a plate from x0 to x1, seen from below)
          // (an open-topped trough under the floor: its foot x0 .. x1, half width w round zc, at y0; its walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const memb = (x, w, z, y0, y1, col) => { pan(x - w, y0, x + w, y0, -z, z, col); for (const s of [-1, 1]) fc([[x + s * w, y0, -z], [x + s * w, y0, z], [x + s * w, y1, z], [x + s * w, y1, -z]], col, [s, 0, 0]); };   // (a cross member from rail to rail)
          const pipe = (r, ...q) => { for (let i = 1; i < q.length; i++) K.bar(q[i - 1], q[i], r, EXH, { n: hi ? 6 : 4 }); }, thin = (a, b, r, col) => K.bar(a, b, r, col, { n: 3 }), rod = (a, b, r, col) => K.bar(a, b, r, col, { n: hi ? 5 : 3 });
          const bolt = (x, y, z, r) => pan(x - r, y, x + r, y, z - r, z + r, EXH2);                                         // (a bolt's head on a plate)
          K.part('body', () => {
            // the pans: the cabin's and the load bay's, between the rear wheels, the tail's; between the front wheels, the nose's
            pan(-1.1, FY, 0.99, FY, -0.86, 0.86); pan(-1.96, FY, -1.1, FY, -0.69, 0.69); pan(-2.09, 0.64, -1.96, FY, -0.86, 0.86);
            pan(0.99, FY, 1.85, EY, -0.69, 0.69, PAN2); pan(1.85, EY, 2.25, 0.678, -0.85, 0.85, PAN2);
            // the frame: the two rails, the cross members (behind the bumper, under the gearbox's end and the transfer case, before and
            // behind the rear axle)
            for (const sd of [-1, 1]) for (const [x0, y0, x1, y1, t] of [[-2.06, 0.6, -1.75, 0.548, FY], [-1.75, 0.548, 1.75, 0.548, FY], [1.75, 0.548, 2.16, 0.61, 0.65]]) { pan(x0, y0, x1, y1, sd * 0.385, sd * 0.455, FRM);
              for (const [z, o] of [[0.385, -sd], [0.455, sd]]) fc([[x0, y0, sd * z], [x1, y1, sd * z], [x1, t, sd * z], [x0, FY, sd * z]], FRM, [0, 0, o]); }
            memb(2.13, 0.04, 0.385, 0.61, 0.66, FRM); memb(0.05, 0.13, 0.385, 0.527, 0.538, STL); memb(-0.96, 0.035, 0.385, 0.575, FY, FRM); memb(-2.02, 0.035, 0.385, 0.602, FY, FRM);
            // the skid plate under the nose and the engine's front; the sump, the gearbox, the transfer case
            pan(1.74, 0.59, 2.0, 0.59, -0.38, 0.38, ALU2); pan(2.0, 0.59, 2.2, 0.66, -0.38, 0.38, ALU2); pan(1.7, 0.625, 1.74, 0.59, -0.38, 0.38, ALU2);
            tub(1.24, 1.68, 0.08, 0.12, 0.562, EY, 0.02, STL); tub(0.24, 0.8, 0, 0.1, 0.572, FY, 0.03, ALU, ALU2); tub(-0.1, 0.19, -0.09, 0.17, 0.54, FY, 0.02, ALU2, ALU);
            // the axles: the front one's tube, both differentials (the front one left of the engine), the shafts
            K.bar([XF, AY, -HZ], [XF, AY, HZ], 0.05, AXL, { n: hi ? 8 : 5 });
            for (const [x, z, d, s] of [[XF, -0.22, -1, 0.49], [XR, 0, 1, 0.48]]) {
              K.cyl([x + d * 0.17, s, z], [x + d * 0.03, 0.455, z], 0.045, AXL, { n: hi ? 8 : 6, r2: 0.125, capA: null, capB: null });
              K.cyl([x + d * 0.03, 0.455, z], [x - d * 0.09, 0.45, z], 0.125, AXL, { n: hi ? 8 : 6, r2: 0.09, capA: null, capB: STL }); }
            K.bar([0.2, 0.572, -0.22], [XF - 0.17, 0.49, -0.22], 0.024, STL, { n: hi ? 6 : 4 }); K.bar([-0.1, 0.568, 0], [XR + 0.17, 0.48, 0], 0.028, STL, { n: hi ? 6 : 4 });
            // the lower arms from the rails to the axles, the springs on the axles
            for (const sd of [-1, 1]) {
              rod([0.78, 0.56, sd * 0.42], [XF - 0.03, 0.41, sd * 0.48], 0.02, STL); rod([-0.82, 0.56, sd * 0.42], [XR + 0.03, 0.41, sd * 0.54], 0.022, STL);
              for (const [x, y] of [[XF, EY], [XR, FY]]) {
                if (!hi) K.bar([x, 0.49, sd * 0.56], [x, y, sd * 0.56], 0.052, SPR, { n: 5 });
                else { const at = (i) => { const a = i * Math.PI / 2; return [x + 0.048 * Math.cos(a), 0.5 + (y - 0.51) * i / 9, sd * 0.56 + 0.048 * Math.sin(a)]; };
                  for (let i = 0; i < 9; i++) thin(at(i), at(i + 1), 0.009, SPR);
                  K.bar([x, 0.49, sd * 0.56], [x, y, sd * 0.56], 0.02, RUB, { n: 3 }); K.cyl([x, 0.485, sd * 0.56], [x, 0.5, sd * 0.56], 0.066, AXL, { n: 6, capB: null }); } } }
            // the exhaust: the down pipes from the engine, the left one across ahead of the gearbox, the catalyst, the oval silencer, under
            // the cross member and over the axle, its end turned down behind the bumper; its hangers
            pipe(0.027, [1.0, EY, 0.24], [0.84, 0.585, 0.25], [0.7, 0.577, 0.27]); pipe(0.025, [1.0, EY, -0.24], [0.9, 0.592, -0.16], [0.84, 0.588, 0.24]);
            K.cyl([0.7, 0.577, 0.27], [0.42, 0.577, 0.27], 0.047, EXH2, { n: hi ? 8 : 6 });
            pipe(0.027, [0.42, 0.577, 0.27], [-0.32, 0.575, 0.26]);
            { const O = [[0.04, -0.08], [0.04, 0.08], [0, 0.115], [-0.04, 0.08], [-0.04, -0.08], [0, -0.115]];
              K.skin([-0.32, -0.78].map((x) => O.map(([y, z]) => [x, 0.57 + y, 0.245 + z])), EXH2, EXH, EXH); }
            pipe(0.026, [-0.78, 0.56, 0.26], [-0.97, 0.545, 0.29], [-1.36, 0.592, 0.3], [-1.92, 0.592, 0.3], [-2.05, 0.57, 0.3]);
            for (const [x, y] of [[0.2, 0.577], [-0.86, 0.553], [-1.85, 0.592]]) thin([x, y, 0.27], [x, y + 0.02, 0.39], 0.009, RUB);
            // the tank left of the shaft; the brake line along the left rail to the back
            tub(-0.86, -0.26, -0.215, 0.13, 0.532, FY, 0.015, TNK, PAN2);
            thin([0.9, 0.61, -0.475], [-1.2, 0.61, -0.475], 0.005, CU);
            if (hi) {
              for (const sd of [-1, 1]) {
                // the dampers beside the springs; the anti-roll bars' ends and links; the body's mounts on the rails
                for (const [xa, xb, za, zb, y] of [[XF + 0.08, XF + 0.13, 0.53, 0.5, EY], [XR - 0.12, XR - 0.24, 0.6, 0.52, FY]]) { const p = (t) => [xa + (xb - xa) * t, 0.42 + (y - 0.42) * t, sd * (za + (zb - za) * t)];
                  K.cyl(p(0), p(0.6), 0.026, ALU, { n: 5, capB: null }); thin(p(0.6), p(1), 0.012, EXH2); }
                thin([1.12, 0.6, sd * 0.36], [1.3, 0.59, sd * 0.5], 0.012, STL); thin([1.3, 0.59, sd * 0.5], [1.37, 0.46, sd * 0.52], 0.008, STL);
                thin([-1.88, 0.53, sd * 0.36], [-1.72, 0.52, sd * 0.5], 0.011, STL); thin([-1.72, 0.52, sd * 0.5], [-1.58, 0.44, sd * 0.52], 0.008, STL);
                for (const x of [0.62, -0.72]) { tub(x - 0.035, x + 0.035, sd * 0.51, 0.05, 0.585, FY, 0.008, FRM); bolt(x, 0.584, sd * 0.525, 0.015); }
                // the brake lines to the wheels; the hand brake's cables; the rails' holes
                thin([0.9, 0.61, sd * 0.475], [XF - 0.1, 0.61, sd * 0.46], 0.005, CU); thin([XF - 0.1, 0.61, sd * 0.46], [XF - 0.05, 0.5, sd * 0.66], 0.006, RUB);
                thin([-1.4, 0.51, sd * 0.1], [-1.5, 0.51, sd * 0.66], 0.005, CU); thin([-0.3, 0.61, sd * 0.36], [-1.45, 0.5, sd * 0.64], 0.005, RUB);
                for (const x of [1.0, 0.45, -0.5, -1.2]) pan(x - 0.035, 0.5465, x + 0.035, 0.5465, sd * 0.405, sd * 0.435, [0.02, 0.02, 0.022]);
                thin([1.56, 0.44, sd * 0.57], [XF + 0.03, 0.44, sd * 0.66], 0.014, STL); }                                    // the knuckles' arms
              thin([1.12, 0.6, -0.36], [1.12, 0.6, 0.36], 0.012, STL); thin([-1.88, 0.53, -0.36], [-1.88, 0.53, 0.36], 0.011, STL);
              // the steering: the box on the left rail, its arm, the drag link across to the right wheel, the tie rod with its damper; the
              // track rods that hold the axles sideways
              tub(1.6, 1.72, -0.42, 0.045, 0.53, 0.6, 0.004, ALU2); thin([1.67, 0.54, -0.42], [1.67, 0.49, -0.4], 0.016, STL);
              rod([1.67, 0.49, -0.4], [1.585, 0.45, 0.55], 0.013, STL); rod([1.56, 0.44, -0.57], [1.56, 0.44, 0.57], 0.014, STL);
              K.cyl([1.585, 0.415, -0.02], [1.585, 0.415, 0.24], 0.02, ALU, { n: 5 }); thin([1.585, 0.415, 0.24], [1.57, 0.43, 0.46], 0.008, EXH2);
              rod([1.61, 0.55, -0.4], [1.5, 0.485, 0.5], 0.014, STL); rod([-1.69, 0.55, 0.42], [-1.69, 0.485, -0.46], 0.014, STL); thin([-1.69, 0.485, -0.46], [XR, 0.47, -0.46], 0.018, AXL);
              // the shafts' joints; the differentials' covers bolted on, their drain plugs, the sump's and the cases'
              for (const [a, b, r] of [[[0.2, 0.572, -0.22], [0.27, 0.567, -0.22], 0.038], [[XF - 0.23, 0.495, -0.22], [XF - 0.165, 0.49, -0.22], 0.04], [[-0.1, 0.568, 0], [-0.17, 0.563, 0], 0.04], [[XR + 0.23, 0.485, 0], [XR + 0.165, 0.48, 0], 0.042]]) K.cyl(a, b, r, ALU2, { n: 5 });
              for (const [x, z, d] of [[XF + 0.09, -0.22, 1], [XR - 0.09, 0, -1]]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, y = 0.45 + 0.074 * Math.sin(a), zz = z + 0.074 * Math.cos(a); const q = x + d * 0.002, e = 0.008; fc([[q, y - e, zz - e], [q, y + e, zz - e], [q, y + e, zz + e], [q, y - e, zz + e]], ALU, [d, 0, 0]); }
              for (const [x, y, z] of [[1.46, 0.562, 0.08], [0.5, 0.572, 0], [0.165, 0.54, -0.2]]) bolt(x, y - 0.002, z, 0.014);
              for (const [x, z] of [[1.3, -0.02], [1.3, 0.18], [1.62, -0.02], [1.62, 0.18]]) bolt(x, 0.56, z, 0.009);
              // the skid plate's ribs, slots and bolts; the transfer case's plate bolted to the rails
              for (const z of [-0.24, 0, 0.24]) { pan(1.77, 0.588, 1.98, 0.588, z - 0.016, z + 0.016, ALU); pan(2.03, 0.599, 2.085, 0.618, z - 0.06, z + 0.06, [0.03, 0.03, 0.033]); }
              for (const sd of [-1, 1]) for (const x of [1.78, 1.96]) bolt(x, 0.588, sd * 0.35, 0.012);
              for (const sd of [-1, 1]) for (const x of [-0.04, 0.14]) bolt(x, 0.5255, sd * 0.35, 0.012);
              // the tank's straps, its fuel line forward, the filler's pipe out to the left; the silencer's straps, the exhaust's flanges
              for (const x of [-0.72, -0.4]) tub(x - 0.014, x + 0.014, -0.215, 0.132, 0.529, FY, 0.015, STL);
              thin([-0.26, 0.61, -0.32], [1.15, 0.61, -0.34], 0.006, RUB); K.bar([-0.84, 0.59, -0.33], [-1.02, 0.612, -0.66], 0.022, TNK, { n: 5 });
              for (const x of [-0.42, -0.68]) { pan(x - 0.012, 0.528, x + 0.012, 0.528, 0.162, 0.328, STL); }
              for (const x of [0.71, -0.3]) K.cyl([x, 0.577, 0.27], [x + 0.014, 0.577, 0.27], 0.042, STL, { n: 6 });
              pan(-0.8, 0.6195, 0.75, 0.6195, 0.13, 0.375, ALU2);                                                            // the heat shield over the pipe
              for (const z of [-0.7, 0.7]) for (const [a, b] of [[-0.85, -0.3], [-0.1, 0.62]]) tub(a, b, z, 0.012, 0.614, FY, 0.01, PAN2);   // the floor's pressed ribs
            }
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a part is off or hangs): the cabin (the carpet and the tunnel, the bulkhead behind the
        //      V8, the dashboard with the dials' pod, the screen, the vents, the wheel, the pedals, the console's levers, the front seats,
        //      the rear bench, the doors' cards); the cage's hoop behind the front seats; the V8 under the bonnet. Nothing in it higher
        //      than the old seats' backs (no interior mirror either): the hardtop's room to cave in stays as it was ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.25, 0.25, 0.26], CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045];
          const LTH = [0.44, 0.28, 0.15], WH = [0.93, 0.93, 0.9], MET = [0.5, 0.5, 0.52], LIT = [0.95, 0.55, 0.12], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (LTH: the saddle leather; BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor (the load bay's too), the tunnel up the middle; the bulkhead between the cabin and the engine bay
          // (plastic towards the seats, the body's steel towards the V8)
          K.face([[-2.03, 0.635, 0.82], [0.75, 0.635, 0.82], [0.75, 0.635, -0.82], [-2.03, 0.635, -0.82]], CARP, IN);
          K.box(0.05, 0.635, 0, 1.4, 0.13, 0.3, 0, CARP, CARP, true, IN);
          { const fw = (x) => [[x, 0.635, -0.82], [x, 0.635, 0.82], [x, 0.76, 0.87], [x, 1.24, 0.87], [x, 1.24, -0.87], [x, 0.76, -0.87]];
            face(fw(0.757), PL, BK, IN); face(fw(0.772), K.shade(P, 0.55), [1, 0, 0], IN); }
          // the dashboard: one upright skin across, its top under the cowl's; the dials' pod on it in front of the driver (left: two dials
          // with their rims, ticks and needles, a small lit read-out between them), the screen in the middle over the stack (two vents,
          // three knobs, a row of switches, a cubby), the round vents at the ends, the passenger's grab bar over the glovebox's lid
          const prof = (z) => [[0.755, 1.23], [0.52, 1.2], [0.41, 1.17], [0.41, 1.0], [0.45, 0.9], [0.6, 0.86], [0.755, 0.88]].map(([x, y]) => [x, y, z]);
          K.skin([-0.86, -0.16, 0.16, 0.86].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.42;
          K.box(0.47, 1.12, DZ, 0.18, 0.155, 0.4, 0, PL, PL, true, IN);
          for (const dz of [-0.09, 0.09]) { const z = DZ + dz, r = 0.058, y = 1.2;
            K.discX(0.378, y, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.376, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.3745, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.0035], [0.3745, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.0035], [0.3745, y + sn * r * 0.95 + c * 0.0035, z + c * r * 0.95], [0.3745, y + sn * r * 0.95 - c * 0.0035, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.374, y - 0.005, z - 0.004], [0.374, y + 0.005, z + 0.004], [0.374, y + 0.044, z + (dz < 0 ? 0.026 : -0.017)]], [0.85, 0.12, 0.08], BK, IN); }
          face([[0.376, 1.165, DZ - 0.02], [0.376, 1.165, DZ + 0.02], [0.376, 1.195, DZ + 0.02], [0.376, 1.195, DZ - 0.02]], LIT, BK, IN);
          face([[0.407, 1.055, -0.14], [0.407, 1.055, 0.14], [0.407, 1.165, 0.14], [0.407, 1.165, -0.14]], BLK, BK, IN);
          face([[0.405, 1.065, -0.13], [0.405, 1.065, 0.13], [0.405, 1.155, 0.13], [0.405, 1.155, -0.13]], [0.14, 0.36, 0.44], BK, IN);
          face([[0.4035, 1.08, -0.115], [0.4035, 1.08, -0.02], [0.4035, 1.14, -0.02], [0.4035, 1.14, -0.115]], [0.5, 0.74, 0.8], BK, IN);
          face([[0.4035, 1.115, 0.01], [0.4035, 1.115, 0.11], [0.4035, 1.14, 0.11], [0.4035, 1.14, 0.01]], LIT, BK, IN);
          K.box(0.45, 0.765, 0, 0.1, 0.275, 0.3, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.398, 0.99, dz - 0.055], [0.398, 0.99, dz + 0.055], [0.398, 1.03, dz + 0.055], [0.398, 1.03, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN);
            face([[0.3965, 1.008, dz - 0.053], [0.3965, 1.008, dz + 0.053], [0.3965, 1.012, dz + 0.053], [0.3965, 1.012, dz - 0.053]], PL3, BK, IN); }
          for (const dz of [-0.085, 0, 0.085]) K.discX(0.397, 0.94, dz, 0.021, 8, PL3, -1, IN);
          face([[0.398, 0.865, -0.11], [0.398, 0.865, 0.11], [0.398, 0.89, 0.11], [0.398, 0.89, -0.11]], BLK, BK, IN);
          face([[0.398, 0.785, -0.1], [0.398, 0.785, 0.1], [0.398, 0.84, 0.1], [0.398, 0.84, -0.1]], [0.03, 0.03, 0.035], BK, IN);
          for (const sd of [-1, 1]) { K.discX(0.407, 1.09, sd * 0.76, 0.04, 8, PL3, -1, IN); K.discX(0.405, 1.09, sd * 0.76, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          K.bar([0.38, 1.1, 0.3], [0.38, 1.1, 0.62], 0.014, PL3, inn());
          for (const z of [0.3, 0.62]) K.bar([0.412, 1.1, z], [0.38, 1.1, z], 0.012, PL3, inn({ n: 3 }));
          face([[0.412, 0.985, 0.24], [0.412, 0.985, 0.7], [0.44, 0.915, 0.7], [0.44, 0.915, 0.24]], PL, BK, IN);
          face([[0.413, 0.975, 0.43], [0.413, 0.975, 0.51], [0.417, 0.965, 0.51], [0.417, 0.965, 0.43]], [0.45, 0.46, 0.5], BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          // under the pod, the two stalks
          { const C = [0.26, 1.2, DZ], ax = [0.87, -0.5], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capA: PL2 }));
            K.cyl(at(0, 0, 0.02), [0.43, 1.085, DZ], 0.03, PL, inn({ n: 6 }));
            for (const s of [-1, 1]) { const p = at(0, 0, 0.07); K.bar(p, [p[0] - 0.01, p[1] + 0.02, DZ + s * 0.15], 0.009, PL3, inn({ n: 3 })); } }
          // the pedals (the clutch, the brake, the long throttle)
          for (const [dz, w, y0, y1] of [[-0.11, 0.035, 0.7, 0.77], [0, 0.04, 0.7, 0.77], [0.11, 0.025, 0.66, 0.8]])
            face([[0.66, y0, DZ + dz - w], [0.66, y0, DZ + dz + w], [0.69, y1, DZ + dz + w], [0.69, y1, DZ + dz - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the console between the seats: the gear lever (its gaiter, the knob), the short lever of the transfer case beside it, the hand
          // brake, the arm rest's lid
          K.box(-0.02, 0.765, 0, 0.84, 0.165, 0.26, 0, PL2, PL, true, IN);
          K.box(-0.27, 0.93, 0, 0.3, 0.06, 0.24, 0, SEAT, LTH, true, IN);
          K.cyl([0.24, 0.93, -0.04], [0.24, 0.985, -0.04], 0.05, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.24, 0.96, -0.04], [0.21, 1.12, -0.04], 0.009, MET, inn());
          K.box(0.208, 1.115, -0.04, 0.045, 0.045, 0.045, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.2, 0.93, 0.07], [0.18, 1.04, 0.07], 0.008, MET, inn({ n: 3 }));
          K.box(0.178, 1.035, 0.07, 0.035, 0.035, 0.035, 0, BLK, PL3, true, IN);
          K.bar([0.06, 0.94, 0.05], [-0.1, 1.02, 0.05], 0.014, PL3, inn());
          // the front seats (where the plain ones stood, their headrests' tops at the old backs'): the base, the cushion and the back in
          // saddle leather between dark bolsters, the headrest, the belt across with its buckle by the console
          for (const sd of [-1, 1]) { const z = sd * 0.42;
            K.box(-0.08, 0.635, z, 0.36, 0.205, 0.36, 0, PL, PL, true, IN);
            K.box(-0.08, 0.84, z, 0.44, 0.14, 0.44, 0, SEAT, LTH, true, IN);
            for (const s2 of [-1, 1]) K.box(-0.09, 0.9, z + s2 * 0.225, 0.42, 0.11, 0.06, 0, SEAT, SEAT, true, IN);
            K.plate([[-0.27, 0.97, z - 0.2], [-0.27, 0.97, z + 0.2], [-0.4, 1.56, z + 0.18], [-0.4, 1.56, z - 0.18]], 0.1, LTH, IN);
            for (const s2 of [-1, 1]) K.plate([[-0.2, 1.0, z + s2 * 0.225], [-0.3, 1.0, z + s2 * 0.225], [-0.41, 1.46, z + s2 * 0.205], [-0.31, 1.46, z + s2 * 0.205]], 0.06, SEAT, IN);
            K.plate([[-0.395, 1.55, z - 0.12], [-0.395, 1.55, z + 0.12], [-0.42, 1.685, z + 0.11], [-0.42, 1.685, z - 0.11]], 0.08, SEAT, IN);
            K.bar([-0.325, 1.5, z + sd * 0.19], [-0.2, 1.0, z - sd * 0.2], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 }));
            K.box(-0.22, 0.93, z - sd * 0.27, 0.03, 0.09, 0.025, 0, PL, [0.62, 0.1, 0.08], true, IN); }
          // the rear bench behind the hoop: its base, the cushion, the back, two headrests (under the hardtop's reach)
          K.box(-0.98, 0.635, 0, 0.4, 0.2, 1.2, 0, PL, PL, true, IN);
          K.box(-0.97, 0.835, 0, 0.46, 0.14, 1.3, 0, SEAT, LTH, true, IN);
          K.plate([[-1.17, 0.96, -0.65], [-1.17, 0.96, 0.65], [-1.3, 1.5, 0.63], [-1.3, 1.5, -0.63]], 0.09, LTH, IN);
          for (const sd of [-1, 1]) K.plate([[-1.295, 1.49, sd * 0.36 - 0.11], [-1.295, 1.49, sd * 0.36 + 0.11], [-1.315, 1.56, sd * 0.36 + 0.1], [-1.315, 1.56, sd * 0.36 - 0.1]], 0.07, SEAT, IN);
          // the doors' cards (inside each side's doors, going with them): per door the panel, its leather insert, the arm rest, the pull,
          // the speaker's grille
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.875, oo = { inner: true, host }, od = Object.assign({ dir: sd < 0 ? 'z' : '-z' }, oo);
            for (const [x, w] of [[0.325, 0.83], [-0.54, 0.8]]) {
              K.rect(x, 0.96, z, w, 0.44, PL, od);
              K.rect(x, 1.03, z - sd * 0.002, w - 0.14, 0.14, LTH, od);
              K.box(x - 0.02, 0.9, z - sd * 0.035, w * 0.6, 0.045, 0.07, 0, PL2, PL2, true, oo);
              K.rect(x + w / 2 - 0.14, 1.12, z - sd * 0.003, 0.1, 0.03, [0.45, 0.46, 0.5], od);
              K.rect(x + w / 2 - 0.16, 0.82, z - sd * 0.003, 0.16, 0.12, [0.05, 0.05, 0.055], od); } } }
        K.cage([[[-0.6, 0.95, 0.8], [-0.6, 1.86, 0.8]], [[-0.6, 0.95, -0.8], [-0.6, 1.86, -0.8]], [[-0.6, 1.86, -0.8], [-0.6, 1.86, 0.8]]], 0.03, T, { n: 5 });
        // the bay under the bonnet (the inner block: seen once the bonnet hangs or is off): VRAN's own big V8, no turbo, nothing in it higher
        // than the plain engine that stood here (1.2). The garage's hidden parts keep their places: the battery ahead of the engine on the
        // left, the air filter by the left bank, a turbo by the right bank's manifold, a chip on the right valve cover's end
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), rd = (d) => Object.assign({ dir: d }, IN), hi = K.hi;
          const IRN = [0.2, 0.2, 0.215], ALD = [0.44, 0.45, 0.48], BZ = [0.55, 0.37, 0.18], EX = [0.36, 0.31, 0.27], RUB = [0.07, 0.07, 0.08], PLA = [0.11, 0.11, 0.12], TNK = [0.86, 0.85, 0.76], RDC = [0.66, 0.1, 0.08], WNG = K.shade(P, 0.55);
          const V = (sd, x, u, v) => [x, 0.74 + 0.766 * u - 0.643 * v, sd * (0.643 * u + 0.766 * v)];   // (a point of a bank, 40 degrees over: u up the bank from the crank, v across it, outwards)
          const slab = (sd, xa, xb, u0, v0, u1, v1, col, capA, capB) => K.skin([xa, xb].map((x) => [V(sd, x, u0, -v0), V(sd, x, u0, v0), V(sd, x, u1, v1), V(sd, x, u1, -v1)]), col, capA, capB, IN);
          // the crankcase and the sump, the bell housing back to the bulkhead
          K.skin([1.2, 1.9].map((x) => [[0.72, -0.14], [0.72, 0.14], [0.78, 0.19], [0.88, 0.14], [0.88, -0.14], [0.78, -0.19]].map(([y, z]) => [x, y, z])), IRN, IRN, IRN, IN);
          K.box(1.6, 0.645, 0, 0.44, 0.08, 0.22, 0, PLA, null, true, IN);
          K.cyl([1.2, 0.79, 0], [0.8, 0.77, 0], 0.13, ALD, inn(hi ? 8 : 6, { r2: 0.1 }));
          for (const sd of [-1, 1]) {
            slab(sd, 1.2, 1.9, 0.08, 0.08, 0.26, 0.08, IRN, IRN, IRN);                  // the bank, its head and the bronze valve cover (Visoki: a rib along it)
            slab(sd, 1.18, 1.92, 0.26, 0.095, 0.335, 0.095, AL, AL, AL);
            slab(sd, 1.2, 1.9, 0.335, 0.075, 0.415, 0.055, BZ, BZ, BZ);
            if (hi) slab(sd, 1.25, 1.85, 0.41, 0.014, 0.427, 0.01, ALD, ALD, ALD);
            for (let i = 0; i < 4; i++) { const x = 1.29 + i * 0.17;
              K.bar([x, 0.885, sd * 0.25], [x - 0.03, 0.82, sd * 0.305], 0.024, EX, inn(hi ? 4 : 3));      // the exhaust manifold: a pipe per cylinder into the collector
              K.bar([x, 1.03, sd * 0.13], [x, 1.115, sd * 0.055], 0.024, AL, inn(hi ? 4 : 3)); }           // the intake's runners across the valley
            K.cyl([1.83, 0.81, sd * 0.305], [1.18, 0.8, sd * 0.305], 0.038, EX, inn(hi ? 6 : 5, { capA: EX }));
            K.bar([1.18, 0.8, sd * 0.305], [0.98, 0.67, sd * 0.24], 0.036, EX, inn(4));            // the down pipe
            // the inner wing in the paint, darker, with the rim the bonnet closes on, the damper's tower with its cap, the brace to the bulkhead
            K.rect(1.475, 0.89, sd * 0.682, 1.4, 0.46, WNG, rd(sd < 0 ? 'z' : '-z'));
            K.rect(1.475, 1.12, sd * 0.765, 1.4, 0.166, WNG, rd('y'));
            K.box(1.42, 0.66, sd * 0.645, 0.22, 0.43, 0.075, 0, K.shade(P, 0.62), K.shade(P, 0.7), true, IN);
            if (hi) K.cyl([1.42, 1.09, sd * 0.645], [1.42, 1.11, sd * 0.645], 0.034, ALD, inn(6, { capB: PLA }));
            K.bar([1.42, 1.1, sd * 0.61], [0.78, 1.15, sd * 0.2], 0.014, ALD, inn(hi ? 4 : 3));
            // the frame rail's end behind the bumper, the radiator's post
            K.box(2.06, 0.66, sd * 0.5, 0.24, 0.09, 0.09, 0, PLA, null, true, IN);
            K.box(2.2, 0.69, sd * 0.45, 0.05, 0.44, 0.04, 0, WNG, null, true, IN);
          }
          // the plenum over the valley with its throttle in front, the air box on it with the rubber seal under the bonnet's scoop
          K.box(1.55, 1.085, 0, 0.62, 0.065, 0.14, 0, AL, null, true, IN);
          K.cyl([1.86, 1.115, 0], [1.93, 1.115, 0], 0.04, ALD, inn(7, { capB: PLA }));
          K.box(1.38, 1.145, 0, 0.42, 0.042, 0.3, 0, PLA, [0.16, 0.16, 0.17], false, IN);
          K.box(1.38, 1.187, 0, 0.34, 0.013, 0.22, 0, RUB, [0.03, 0.03, 0.03], true, IN);
          // the front of the engine: the timing cover, the crank's, the water pump's and the alternator's pulleys, the belt round them
          K.box(1.915, 0.74, 0, 0.04, 0.26, 0.2, 0, ALD, null, true, IN);
          K.cyl([1.71, 0.985, 0.4], [1.86, 0.985, 0.4], 0.055, AL, inn(hi ? 8 : 6, { capA: ALD, capB: ALD }));
          if (hi) K.bar([1.78, 0.985, 0.4], [1.8, 0.94, 0.25], 0.018, IRN, inn(3));
          for (const [xa, y, z, r] of [[1.935, 0.79, 0, 0.07], [1.935, 0.95, 0, 0.052], [1.86, 0.985, 0.4, 0.034]]) K.cyl([xa, y, z], [1.965, y, z], r, IRN, inn(hi ? 9 : 6, { capB: ALD }));
          for (const [a, b] of [[[0.79, -0.068], [0.95, -0.05]], [[1.0, 0.015], [1.018, 0.395]], [[0.735, 0.045], [0.955, 0.416]]]) K.bar([1.955, a[0], a[1]], [1.955, b[0], b[1]], 0.009, RUB, inn(3));
          // the radiator behind the grille, its side tanks, the electric fan in its shroud (right of the battery), the cross member over and under it
          K.box(2.2, 0.7, 0, 0.04, 0.38, 0.72, 0, [0.4, 0.42, 0.45], null, true, IN);
          for (const sd of [-1, 1]) K.box(2.2, 0.69, sd * 0.39, 0.055, 0.4, 0.06, 0, PLA, null, true, IN);
          K.cyl([2.18, 0.895, 0.09], [2.13, 0.895, 0.09], 0.165, PLA, inn(hi ? 12 : 8));
          K.discX(2.165, 0.895, 0.09, 0.16, hi ? 12 : 8, [0.05, 0.05, 0.055], -1, IN);
          K.cyl([2.165, 0.895, 0.09], [2.12, 0.895, 0.09], 0.045, IRN, inn(6, { capB: ALD }));
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = (r, da, x) => [x, 0.895 + r * Math.sin(a + da), 0.09 + r * Math.cos(a + da)], q = [p(0.04, -0.2, 2.15), p(0.15, -0.16, 2.155), p(0.15, 0.22, 2.135), p(0.04, 0.5, 2.135)];
            K.face(q, [0.24, 0.24, 0.26], IN); }
          K.box(2.17, 1.12, 0, 0.09, 0.03, 1.3, 0, WNG, null, true, IN);
          if (hi) K.box(2.2, 0.665, 0, 0.06, 0.03, 1.2, 0, PLA, null, true, IN);
          // the hoses: the upper one over the battery to the thermostat, the lower one to the water pump, (Visoki) the heater's pair to the bulkhead
          for (const [r, ...q] of [[0.024, [2.18, 1.045, -0.36], [2.05, 1.05, -0.24], [1.93, 0.99, -0.05]], [0.024, [2.18, 0.74, 0.36], [2.05, 0.74, 0.24], [1.93, 0.87, 0.06]], ...(hi ? [[0.013, [1.2, 1.0, -0.06], [0.95, 1.06, -0.1], [0.775, 1.03, -0.1]], [0.013, [1.2, 0.97, 0.05], [0.95, 1.0, 0.02], [0.775, 1.0, 0.02]]] : [])])
            for (let i = 1; i < q.length; i++) K.bar(q[i - 1], q[i], r, RUB, inn(r < 0.02 ? 3 : hi ? 6 : 4));
          K.cyl([1.9, 0.985, -0.045], [1.945, 0.985, -0.045], 0.036, ALD, inn(6, { capB: ALD }));
          // the battery ahead of the engine: its tray, the case with the lid and the two terminals, the cables
          K.box(2.05, 0.7, -0.22, 0.24, 0.026, 0.18, 0, IRN, null, true, IN);
          K.deli('akumulator', () => { K.box(2.05, 0.726, -0.22, 0.2, 0.14, 0.14, 0, [0.08, 0.08, 0.09], null, true, IN);
            K.box(2.05, 0.866, -0.22, 0.206, 0.03, 0.146, 0, [0.15, 0.15, 0.17], [0.2, 0.2, 0.22], true, IN);
            for (const [x, c] of [[1.99, RDC], [2.11, IRN]]) K.box(x, 0.896, -0.24, 0.035, 0.02, 0.035, 0, c, null, true, IN); });
          for (const q of [[RDC, [1.99, 0.9, -0.255], [1.96, 0.92, -0.45], [1.95, 1.0, -0.6]], [RUB, [2.11, 0.9, -0.255], [2.13, 0.84, -0.42], [2.08, 0.745, -0.5]]])
            for (let i = 2; i < q.length; i++) K.bar(q[i - 1], q[i], 0.009, q[0], inn(3));
          // the air filter by the left bank: the drum with its bright band and lid, the duct up to the air box
          K.box(1.43, 0.725, -0.47, 0.2, 0.03, 0.26, 0, IRN, null, true, IN);
          K.deli('filter_zraka', () => { K.cyl([1.43, 0.755, -0.47], [1.43, 0.93, -0.47], 0.115, [0.6, 0.12, 0.09], inn(hi ? 12 : 8));
            K.cyl([1.43, 0.93, -0.47], [1.43, 0.965, -0.47], 0.122, ALD, inn(hi ? 12 : 8, { capB: AL }));
            K.bar([1.43, 0.96, -0.47], [1.4, 1.1, -0.36], 0.05, PLA, inn(hi ? 7 : 5));
            K.bar([1.4, 1.1, -0.36], [1.38, 1.155, -0.14], 0.045, PLA, inn(hi ? 7 : 5)); });
          // the brake servo on the bulkhead before the driver, its master cylinder and the fluid's tank
          K.cyl([0.775, 0.99, -0.45], [0.87, 0.99, -0.45], 0.115, PLA, inn(hi ? 10 : 7, { r2: 0.095, capB: IRN }));
          K.box(0.93, 0.965, -0.45, 0.12, 0.045, 0.045, 0, ALD, null, true, IN);
          K.box(0.93, 1.01, -0.45, 0.1, 0.055, 0.06, 0, TNK, null, true, IN);
          if (hi) K.cyl([0.93, 1.065, -0.45], [0.93, 1.085, -0.45], 0.024, PLA, inn(6, { capB: PLA }));
          // the coolant's tank on the bulkhead's right, the washers' tank ahead of the right wheel, the fuse box ahead of the left one
          K.box(0.86, 0.94, 0.48, 0.16, 0.15, 0.2, 0, TNK, null, true, IN);
          K.cyl([0.86, 1.09, 0.48], [0.86, 1.12, 0.48], 0.032, RUB, inn(hi ? 7 : 5, { capB: IRN }));
          if (hi) K.bar([0.93, 1.06, 0.42], [1.2, 1.0, 0.1], 0.01, RUB, inn(3));
          K.box(2.04, 0.75, 0.6, 0.14, 0.24, 0.14, 0, TNK, null, true, IN);
          K.cyl([2.04, 0.99, 0.6], [2.04, 1.015, 0.6], 0.028, [0.12, 0.3, 0.62], inn(hi ? 6 : 4, { capB: [0.12, 0.3, 0.62] }));
          K.box(1.95, 0.94, -0.62, 0.22, 0.08, 0.12, 0, PLA, [0.17, 0.17, 0.18], true, IN);
          // the engine's computer and the loom along the bulkhead and the right wing
          K.box(0.795, 1.06, 0.2, 0.04, 0.12, 0.18, 0, ALD, null, true, IN);
          for (const q of [[[0.82, 1.08, 0.12], [0.86, 1.1, -0.2], [1.0, 1.05, -0.64]], [[1.0, 1.05, -0.64], [1.86, 1.05, -0.665]]]) for (let i = 1; i < q.length; i++) K.bar(q[i - 1], q[i], 0.011, RUB, inn(3));
          if (hi) {   // (Visoki: the small things)
            for (const sd of [-1, 1]) {
              for (let i = 0; i < 4; i++) { const x = 1.29 + i * 0.17;
                K.bar(V(sd, x + 0.04, 0.422, 0.03), V(sd, x + 0.03, 0.3, 0.1), 0.007, RDC, inn(3));               // the plugs' leads from the coils on the cover
                { const c = V(sd, x + 0.04, 0.409, 0.034); K.box(c[0], c[1] - 0.008, c[2], 0.05, 0.022, 0.035, 0, PLA, null, true, IN); }
                K.bar([x + 0.03, 1.0, sd * 0.155], [x + 0.03, 1.075, sd * 0.085], 0.009, ALD, inn(3)); }               // the injectors
              K.bar([1.22, 1.077, sd * 0.088], [1.9, 1.077, sd * 0.088], 0.009, ALD, inn(4));                         // the fuel rail
              for (const x of [1.235, 1.55, 1.865]) for (const v of [-0.062, 0.062]) { const a = V(sd, x, 0.38, v), b = V(sd, x, 0.408, v); K.bar(a, b, 0.008, ALD, inn(3)); }   // the covers' bolts
              for (const x of [1.36, 1.48]) K.box(x, 1.09, sd * 0.645, 0.018, 0.014, 0.018, 0, ALD, null, true, IN);    // the tower's nuts
              K.box(0.785, 1.13, sd * 0.2, 0.03, 0.04, 0.07, 0, ALD, null, false, IN);
              K.bar([1.42, 1.07, sd * 0.6], [1.42, 1.14, sd * 0.6], 0.012, IRN, inn(4));
            }
            K.cyl(V(1, 1.8, 0.41, 0), V(1, 1.8, 0.445, 0), 0.026, IRN, inn(6, { capB: PLA }));                        // the oil's filler, the dipstick
            K.bar([1.74, 0.76, 0.2], [1.76, 1.09, 0.35], 0.005, [0.85, 0.65, 0.1], inn(3));
            for (let i = 0; i < 6; i++) K.rect(2.221, 0.73 + i * 0.062, 0, 0.7, 0.012, PLA, rd('x'));                      // the radiator's fins, its cap
            K.cyl([2.2, 1.08, -0.3], [2.2, 1.112, -0.3], 0.026, ALD, inn(6, { capB: ALD }));
            for (const [a, b] of [[[2.165, 1.0455, -0.346], [2.15, 1.046, -0.332]], [[1.965, 1.007, -0.1], [1.95, 1.0, -0.08]], [[2.165, 0.74, 0.346], [2.15, 0.74, 0.332]], [[1.965, 0.832, 0.112], [1.95, 0.849, 0.09]]]) K.bar(a, b, 0.028, ALD, inn(6));   // the hoses' clamps
            for (const dy of [0, 0.02]) K.bar([0.96, 0.98 + dy, -0.475], [1.3, 0.96 + dy, -0.672], 0.004, ALD, inn(3));    // the brake pipes
            for (const x of [0.9, 0.96]) K.rect(x, 1.035, -0.4185, 0.012, 0.03, IRN, rd('z'));                         // the tanks' marks
            K.rect(0.941, 1.0, 0.48, 0.16, 0.006, IRN, rd('x')); K.rect(0.941, 1.04, 0.48, 0.16, 0.006, IRN, rd('x'));
            for (const x of [1.88, 1.95, 2.02]) K.rect(x, 1.0215, -0.62, 0.05, 0.08, [0.25, 0.25, 0.27], rd('y'));            // the fuse box's lid
            for (const y of [1.085, 1.115, 1.145]) K.rect(0.816, y, 0.2, 0.16, 0.008, IRN, rd('x'));                      // the computer's ribs
            K.bar([1.965, 0.9, 0.04], [1.86, 1.03, 0.14], 0.006, RDC, inn(3)); K.bar([1.72, 1.02, 0.4], [1.2, 1.04, 0.38], 0.007, RUB, inn(3)); K.bar([1.2, 1.04, 0.38], [0.82, 1.1, 0.26], 0.007, RUB, inn(3));   // the alternator's cable back to the bulkhead
          } }
      },
    },
  });
})();
