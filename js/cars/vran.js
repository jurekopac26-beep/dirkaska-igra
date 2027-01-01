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
    // (its panes, core.js PANE, #2098 K133: the windscreen, the tailgate's window, each side's door glass (the front and the rear door's: one pane, one picture) and the load bay's side window; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.26, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.88, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.04, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: -0.04, lz: 1, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.63, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.63, lz: 1, k: 'QR' }],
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
    // their outline, SLIM), in the lamps' parts; the rims. The wing (krilo) over the hardtop's rear edge and the
    // boot lid (prtljaznik) a panel on the tailgate's face under its window (it opens sideways with the spare wheel on it); no skirts in the aero kit (the rock sliders are there)
    mounts: {
      zarometi: { x: 2.262, y0: 0.99, lean: 0, zc: 0.64, yc: 0.99, s: 0.42, hosts: ['headL', 'headR'], shape: SLIM, bulge: 0, ringW: 0.008 },
      platisca: {},
      // the front: the foot of the plate bumper, the bonnet's top, the narrow grille, the indicators, the lamps (on the bumper, before the
      // grille, over the windscreen in the light bar's place)
      aero: { xf: 2.42, xr: -2.22, w: 0.9, yf: 0.47, yr: 0.42, ws: 1.1, canY: 0.52 },
      hauba: { x0: 0.98, x1: 1.8, w: 0.84, rel: true, bulge: 0.65 },   // (x1: the scoops and the bulges end behind the start number; the panels' front beside and under it: hoodFront, below)
      maska: { x: 2.262, y0: 0.9, lean: 0, yc: 0.9, w: 0.56, h: 0.3, comb: 1.4, parts: ['fenderL', 'fenderR'] },
      zmigavci: { front: { x: 2.262, y: 0.84, z: 0.78, w: 0.1, h: 0.05 }, side: { x: 0.9, y: 1.1, z: 0.934, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.222, y: 0.54, z: 0.79, part: 'bumperR' }, mirror: { x: 0.7555, y: 1.33, z: 0.98, w: 0.07, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.414, 0.58, 0.78], nose: [2.288, 0.92], intake: [2.42, 0.52, 0.84, 0.05], roof: [0.42, 0.86], pod: [2.258, 0.78, 1.02, 0.34], foot: 0.69, feet: 0.3 },
      // the tail: the slim lamps in their black surrounds (the light strip over the rear window), the exhaust under the bumper's left end,
      // the tow points in the shackles' places, the flaps behind the wheels, the slats over the tailgate's window
      krilo: { x: -2.02, w: 0.8, part: 'body', s: 1.3 },   // (over the hardtop's rear edge, above the tailgate's window)
      prtljaznik: { x: [-2.1, -2.08], w: 0.78, part: 'tailgate', face: [-2.104, 0.74, 1.42] },   // (the tailgate's face under its window, behind the spare wheel)
      zadnje_luci: { x: -2.084, zc: 0.76, yc: 0.95, w: 0.08, h: 0.24, hosts: ['tailL', 'tailR'], bar: { x: -2.103, y: 1.87, w: 0.6, h: 0.03, part: 'tailgate' } },
      auspuh: { x: -2.2, y: 0.34, z: 0.55, r: 0.045, len: 0.16, part: 'body', drum: 0.567, pipe: 0.5, valve: true, hang: 0.622 },
      vlecne_kljuke: { f: [2.42, 0.6, 0.56], r: [-2.22, 0.52, 0.62] },
      lovilci_blata: { x: [0.83, -2.07], z: [0.72, 1.08], y: [0.64, 0.16], part: 'body' },
      zaluzije: { x0: -2.103, y0: 1.46, x1: -2.103, y1: 1.82, w: 0.57, part: 'tailgate' },
      // the flat roof behind the light bar: the sunroof, the scoop, the aerials (the hardtop's)
      streha: { x0: -2.0, x1: 0.36, xf: 0.32, xr: -1.4, part: 'body' },
      stresna_zajemalka: { x: 0.22, z: 0, part: 'body' },
      antena: { x: -1.85, z: 0.6, fin: [-1.95, 0], finW: -1.8, front: [0.24, 0.62], whip: -0.6, part: 'body' },   // (finW: with the garage's wing over the hardtop's rear edge the rear aerials ahead of its blade, between its feet)
      // the sides: the mirrors, the doors (both of a side one part; the front one's window frame), the filler's cap on the right quarter
      ogledala: { x: 0.72, y: 1.33, z: 0.98, w: 0.07, h: 0.14, d: 0.1, z0: 0.918 },
      vrata: { x: [-0.12, 0.75], y: [0.66, 1.2], handle: [0.5, 1.1, 0.937, 0.12, 0.03], win: [[-0.07, 0.01], [0.49, 0.01], [0.49, 0.99], [-0.07, 0.99]], frame: [-0.08, -0.04, 0.95, 1.0], rub: 0.84, crease: [0.74, 0.98], rubSide: true,
        zadaj: { host: ['doorL', 'doorR'], x: [-0.96, -0.12], handle: [-0.38, 1.1, 0.94, 0.12, 0.03], win: [[-0.91, 0.01], [-0.16, 0.01], [-0.16, 0.99], [-0.91, 0.99]], frame: [-0.96, -0.91, 0.95, 1.0] } },
      zamasek: { x: -1.78, y: 1.13, z: 0.93, r: 0.05 },
      zavore: { s: 1 }, matice: { k: 6, r: 0.2 }, celjusti: { r: [0.11, 0.19], a: [70, 125] },
      // the paint and the stickers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.38, 0.54], x: [[1.0, 2.2]], sx: [-0.94, 0.74], dy: 0.22 },
      nalepke: { side: [[-0.62, 0.46]], y: [0.72, 1.06], hood: { x: [1.05, 2.1], z: [0.46, 0.8] } },
      soncni_pas: { x: [0.545, 0.59], w: 0.8 },
      // under the bonnet and at the wheels (hidden): in the stock battery's and filter's places, the turbo by the right bank's manifold,
      // the chip on the right valve cover's end
      filter_zraka: { x: 1.43, y: 0.76, z: -0.45 }, akumulator: { x: 2.05, y: 0.658, z: -0.22 }, turbo: { x: 1.6, y: 0.74, z: 0.45, twin: [-0.05, 0.038] }, cip: { x: 1.75, y: 1.04, z: 0.27 },
      vzmeti: { in: 0.2, top: 0.9, seat: [0.64, 0.49] }, amortizerji: { in: 0.2, top: 0.8 }, stabilizatorji: { in: 0.2, floor: [0.622, 0.39] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the front axle at 1.42, the rear one at -1.53): one
    // loft from the tailgate to the nose: the box under the hardtop (its roof two-tone, the glass all round), the upright windscreen,
    // the flat bonnet, the nose; the regions: both doors of a side (one part, their glass with them), the front fenders, the rear quarters
    // under the belt (their windows and the pillars stay with the hardtop), the bonnet; the end caps: the tailgate (its face from the
    // bottom to the hardtop's rear edge, the rear window in it), the nose (the body's)
    look: {
      hi: true,   // (Visoki: the engine bay's small things; nothing of the shell changes)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block's limit, the owner's: the floor, its cabin (the dashboard with its dials, the wheel, the seats, the bench, the doors' cards) and the V8 with all that stands round it, together; drawn only once a part is off or hangs)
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
        const handles = (X) => { for (const sd of [-1, 1]) for (const x of X) K.rect(x, 1.1, sd * 0.932, 0.12, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); };
        K.deli('vrata', () => handles([0.5])); K.deli('vrata2', () => handles([-0.38]));   // (the garage's doors bring the front handle: mounts.vrata)
        // ---- the wide black flares over the big tyres (with the fenders and the quarters) ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r + 0.01, A.r + 0.1, sd * 0.9, sd * 1.1, DK, { n: 4 });
        // ---- the nose: the narrow grille between the slim lamps (each a part of its own; the garage's in their place: K.deli, mounts.zarometi),
        //      an LED strip under each lamp, the indicators at its corners ----
        K.deli('maska', () => K.grille(2.262, 0.9, 0, 0.56, 0.3, { slats: 4, slatCol: [0.3, 0.3, 0.32], frame: P, frameH: 0.02 }));
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.262, 0.99, sd * 0.64, 0.05, { pts: SLIM, d: 0.02, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        for (const sd of [-1, 1]) K.rect(2.261, 0.915, sd * 0.64, 0.28, 0.018, LED, { host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.26, 0.84, sd * 0.79, 0.08, 0.05, AMB); });
        // ---- the bonnet: the raised scoop for the V8 (its intake facing forward), the ridge from it down to the grille ----
        // (the garage's flat panels and the race bonnet's stripe go on from mounts.hauba's x1 to the bonnet's front edge, under the start
        // number: the same cells, the same shades: js/deli/spredaj.js, hauba)
        const CF = [0.075, 0.078, 0.085], CFW = [0.094, 0.097, 0.106], BARE = [0.58, 0.6, 0.64], DRY = [0.12, 0.125, 0.135], DRYW = [0.085, 0.088, 0.096];
        const front = (x0, x1, w, nx, nz, lift, c1, c2) => { const p = (i, j) => { const x = x0 + (x1 - x0) * i / nx, z = -w + 2 * w * j / nz; return [x, L.topY(x, z) + lift, z]; };
          for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const A = p(i, j), B1 = p(i + 1, j), C = p(i + 1, j + 1), D1 = p(i, j + 1), f = (i + j + (K.hi ? 10 : 5)) % 2;
            if (!c2) K.face([A, D1, C, B1], c1); else if (f) { K.face([A, C, B1], c1); K.face([A, D1, C], c2); } else { K.face([A, D1, B1], c2); K.face([B1, D1, C], c1); } } };
        const hoodFront = (n) => { const c = n === 3 || n === 4 ? [BARE] : n === 12 ? [DRY, DRYW] : n === 9 || n === 10 || n === 11 || n === 16 ? [CF, CFW] : null;
          if (c) front(1.8, 2.18, 0.84, K.hi ? 5 : 2, K.hi ? 8 : 4, 0.005, c[0], c[1]);
          if (n === 13) front(1.79, 2.17, 0.2 * 0.84 / 0.645, 1, 1, 0.007, [0.06, 0.06, 0.065]); };
        K.part('hood', () => K.deli('hauba', () => {   // (the garage's bonnet top in their place: mounts.hauba)
          K.skin([[1.62, 0.11, 0.32], [1.0, 0.025, 0.36]].map(([x, h, w]) => { const y = L.topY(x, 0) - 0.004; return [[x, y, -w], [x, y + h, -w * 0.84], [x, y + h, w * 0.84], [x, y, w]]; }), P, DK, null, { part: 'hood' });
          K.skin([[2.18, 0.012, 0.05], [1.62, 0.05, 0.12]].map(([x, h, w]) => { const y = L.topY(x, 0) - 0.004; return [[x, y, -w], [x, y + h, 0], [x, y, w]]; }), P, P, null, { part: 'hood' });
        }, hoodFront));
        // ---- the plate bumper under the nose: the winch in its middle, the red shackles, two square lamps ----
        K.part('bumperF', () => {
          K.box(2.34, 0.47, 0, 0.16, 0.22, 1.9, 0, DK, null, true);
          K.cyl([2.37, 0.645, -0.2], [2.37, 0.645, 0.2], 0.065, [0.3, 0.3, 0.32], { n: 6, capA: DK, capB: DK });
          K.rect(2.436, 0.645, 0, 0.16, 0.06, AL);
        }, { hinge: [[2.27, 0.47, -0.95], [2.27, 0.47, 0.95]] });
        // ---- the mirrors on the front doors' corners; the light bar along the hardtop's front edge ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.72, 1.33, sd * 0.98, { col: B, w: 0.07, h: 0.14, d: 0.1, z0: sd * 0.93, crack: 1 }); });
        // (the garage's rally lamps: a bar on the roof takes the light bar's place, the ones in front the bumper's square lamps')
        const lightBar = () => K.part('body', () => { K.box(0.42, 1.98, 0, 0.09, 0.08, 1.4, 0, DK, null, false); K.rect(0.466, 2.0, 0, 1.34, 0.045, LED); });
        const squares = () => K.part('bumperF', () => { for (const sd of [-1, 1]) K.rect(2.422, 0.55, sd * 0.8, 0.1, 0.07, LED); });
        K.deli('relijske_luci', () => { lightBar(); squares(); }, (n) => { if (!n) return; if (n === 9 || n === 11 || n === 12) squares(); else { lightBar(); if (n > 4) squares(); } });
        // the red shackles, two on each bumper (the garage's tow points in their place, at the end they are fitted to)
        const shackles = (f, r) => { for (const sd of [-1, 1]) { if (f) K.part('bumperF', () => K.rect(2.422, 0.5, sd * 0.56, 0.05, 0.08, RED));
          if (r) K.part('bumperR', () => K.rect(-2.222, 0.46, sd * 0.62, 0.05, 0.08, RED, { dir: '-x' })); } };
        K.deli('vlecne_kljuke', () => shackles(true, true), (n) => { if (n) shackles(n === 1 || n === 2 || n === 4, n >= 6 && n <= 13); });
        // ---- the tail: the slim lamps on its corners (each a part of its own, in its black surround), the bumper under the tailgate with its
        //      shackles ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.101, 0.95, sd * 0.76, 0.13, 0.3, B, { dir: '-x', part: tp }); }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.104, 0.95, sd * 0.76, 0.08, 0.24, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        K.part('bumperR', () => {
          K.box(-2.16, 0.42, 0, 0.12, 0.16, 1.8, 0, DK, null, true);
        }, { hinge: [[-2.12, 0.42, -0.85], [-2.12, 0.42, 0.85]] });
        // ---- the tailgate (hinged on its left): the rear window, its handle; the spare wheel low on its carrier (with
        //      it, or by itself: the sub-range 'spare') ----
        K.part('tailgate', () => {
          K.rect(-2.103, 1.64, 0, 1.2, 0.4, G, { dir: '-x' });
          K.rect(-2.102, 1.1, 0.62, 0.12, 0.04, B, { dir: '-x' });
          K.deli('prtljaznik', () => {});   // (stock: none; the garage's panel on the tailgate's face: mounts.prtljaznik)
        }, { hinge: [[-2.1, 0.72, -0.86], [-2.1, 1.85, -0.86]] });
        K.part('body', () => K.deli('krilo', () => {}));   // (stock: none; the garage's wing over the hardtop's rear edge: mounts.krilo)
        K.part('tailgate', () => {
          K.tyre(-2.245, 0.98, 0, { axis: 'x', face: -1, w: 0.28 });
        }, { sub: 'spare' });
        // ---- the rock sliders under the doors, the rear axle under the short tail (in sight from behind) ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-0.96, 0.56, sd * 0.97], [0.76, 0.56, sd * 0.97], 0.035, T, { n: 4 });
          K.bar([-1.53, 0.45, -0.76], [-1.53, 0.45, 0.76], 0.07, DK, { n: 5 });
        });
        // ---- the garage's parts with nothing stock in their place (js/deli.js) ----
        for (const id of ['auspuh', 'aero', 'lovilci_blata', 'zaluzije', 'streha', 'stresna_zajemalka', 'antena', 'zamasek', 'crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
        K.hinge('hood', [0.78, 1.24, -0.75], [0.78, 1.24, 0.75]);
        K.hinge('doorL', [0.76, 0.66, -0.93], [0.76, 1.2, -0.93]); K.hinge('doorR', [0.76, 0.66, 0.93], [0.76, 1.2, 0.93]);
        // ---- the underside, for the garage's view from below (the lift), in the inner block: the shell of the whole car stays as it was. Only
        //      what the block's limit leaves room for (22 triangles in Visoki, so the same in both), flat plates that look down: the
        //      floor's five pans, the frame's two rails, the skid plate, the transfer case, the tank left of the shaft, the silencer on the
        //      right. No paint on it, never crushed (the body's sub-range 'dno') ----
        { const PAN = [0.09, 0.09, 0.098], PAN2 = [0.12, 0.12, 0.13], FRM = [0.2, 0.2, 0.215], ALU = [0.45, 0.46, 0.48], ALU2 = [0.36, 0.37, 0.39], TNK = [0.27, 0.27, 0.29], EXH = [0.42, 0.39, 0.35];
          const FY = 0.622, EY = 0.636, pan = (x0, y0, x1, y1, z0, z1, col) => K.face([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col);   // (the floor's height, the engine bay's; a plate from x0 to x1, seen from below)
          K.part('body', () => {
            pan(-1.1, FY, 0.99, FY, -0.86, 0.86, PAN); pan(-1.96, FY, -1.1, FY, -0.69, 0.69, PAN); pan(-2.09, 0.64, -1.96, FY, -0.86, 0.86, PAN);   // the cabin's and the load bay's, between the rear wheels, the tail's
            pan(0.99, FY, 1.85, EY, -0.69, 0.69, PAN2); pan(1.85, EY, 2.25, 0.678, -0.85, 0.85, PAN2);                                              // between the front wheels, the nose's
            for (const sd of [-1, 1]) pan(-2.04, 0.592, 1.72, 0.592, sd * 0.42 - 0.035, sd * 0.42 + 0.035, FRM);
            pan(1.74, 0.59, 2.16, 0.63, -0.38, 0.38, ALU2); pan(-0.1, 0.56, 0.19, 0.56, -0.26, 0.08, ALU);
            pan(-0.86, 0.56, -0.26, 0.56, -0.345, -0.085, TNK); pan(-0.78, 0.56, -0.32, 0.56, 0.13, 0.36, EXH);
          }, { inner: true, sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a part is off or hangs): the cabin (the carpet, the bulkhead behind the V8, the dashboard
        //      with the dials' pod, the screen, the vents, the wheel, the pedals, the console's levers, the front seats, the rear bench, the
        //      doors' cards); the cage's hoop behind the front seats; the V8 under the bonnet. The floor, the cabin and the V8 stay together
        //      in the block's limit (1400, Visoki 1750), so only the sides that can be seen are drawn: box6, ext and face, one-sided. Nothing
        //      in it higher than the old seats' backs (no interior mirror either): the hardtop's room to cave in stays as it was ----
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a flat plate seen from the side `out` points to)
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const box6 = (x0, x1, y0, y1, z0, z1, col, sides, o, top) => {   // (a box's sides by letter: u up, f forward, b back, l left, r right)
          const P = { u: [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], f: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], b: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
            l: [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], r: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] }, N = { u: [0, 1, 0], f: [1, 0, 0], b: [-1, 0, 0], l: [0, 0, -1], r: [0, 0, 1] };
          for (const s of sides) face(P[s], s === 'u' && top || col, N[s], o); };
        const ext = (prof, z0, z1, cols, o) => cols.forEach((c, i) => { const [ax, ay] = prof[i], [bx, by] = prof[(i + 1) % prof.length];   // (a side profile drawn across from z0 to z1: up at the front, back over the top; a colour per edge)
          if (c) face([[ax, ay, z0], [ax, ay, z1], [bx, by, z1], [bx, by, z0]], c, [by - ay, ax - bx, 0], o); });
        { const IN = { inner: true, part: 'body' }, hi = K.hi, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.25, 0.25, 0.26], CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], HOLE = [0.03, 0.03, 0.035];
          const LTH = [0.44, 0.28, 0.15], WH = [0.93, 0.93, 0.9], MET = [0.5, 0.5, 0.52], LIT = [0.95, 0.55, 0.12], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 3 }, IN, x);   // (LTH: the saddle leather; BK: facing back, towards the seats)
          const bk = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);
          // the carpet over the floor (the load bay's too); the bulkhead between the cabin and the engine bay (plastic towards the seats, the
          // body's steel towards the V8)
          face([[-2.03, 0.635, 0.82], [0.75, 0.635, 0.82], [0.75, 0.635, -0.82], [-2.03, 0.635, -0.82]], CARP, [0, 1, 0], IN);
          // the rear wheels' housings in the load bay (the rear doors open: no way through to the wheels beside the bench): the wall to the
          // door, the wall to the load, the shelf over the wheel
          for (const sd of [-1, 1]) { const z0 = sd * 0.66, z1 = sd * 0.9;
            face([[-1.0, 0.635, z0], [-1.0, 0.635, z1], [-1.0, 1.0, z1], [-1.0, 1.0, z0]], PL, [1, 0, 0], IN);
            face([[-2.03, 0.635, z0], [-1.0, 0.635, z0], [-1.0, 1.0, z0], [-2.03, 1.0, z0]], PL, [0, 0, -sd], IN);
            face([[-2.03, 1.0, z0], [-1.0, 1.0, z0], [-1.0, 1.0, z1], [-2.03, 1.0, z1]], CARP, [0, 1, 0], IN); }
          { const fw = (x) => [[x, 0.635, -0.82], [x, 0.635, 0.82], [x, 0.76, 0.87], [x, 1.24, 0.87], [x, 1.24, -0.87], [x, 0.76, -0.87]];
            face(fw(0.757), PL, BK, IN); face(fw(0.772), K.shade(P, 0.55), [1, 0, 0], IN); }
          // the dashboard: one upright skin across, its top under the cowl's; the dials' pod on it in front of the driver (left: two dials
          // with their rims and needles, a small lit read-out between them; Visoki: the ticks), the screen in the middle over the stack (two
          // vents, a cubby; Visoki: three knobs), the round vents at the ends, the passenger's grab bar over the glovebox's lid
          { const prof = [[0.755, 1.23], [0.52, 1.2], [0.41, 1.17], [0.41, 1.0], [0.45, 0.9], [0.755, 0.87]];
            ext(prof, -0.86, 0.86, [PL, PL, PL2, PL2, PL], IN);
            for (const sd of [-1, 1]) face(prof.map(([x, y]) => [x, y, sd * 0.86]), PL, [0, 0, sd], IN); }
          const DZ = -0.42;
          box6(0.38, 0.56, 1.12, 1.275, DZ - 0.2, DZ + 0.2, PL, 'ublr', IN);
          for (const dz of [-0.09, 0.09]) { const z = DZ + dz, r = 0.058, y = 1.2;
            K.discX(0.378, y, z, r + 0.009, hi ? 10 : 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.376, y, z, r, hi ? 10 : 8, BLK, -1, IN);
            if (hi) for (let i = 0; i < 3; i++) { const a = Math.PI * (1.25 - i * 0.75), c = Math.cos(a), sn = Math.sin(a);
              face([[0.3745, y + sn * r * 0.7, z + c * r * 0.7 - sn * 0.005], [0.3745, y + sn * r * 0.7, z + c * r * 0.7 + sn * 0.005], [0.3745, y + sn * r * 0.95 + c * 0.005, z + c * r * 0.95], [0.3745, y + sn * r * 0.95 - c * 0.005, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.374, y - 0.006, z - 0.005], [0.374, y + 0.006, z + 0.005], [0.374, y + 0.044, z + (dz < 0 ? 0.026 : -0.017)]], [0.85, 0.12, 0.08], BK, IN); }
          bk(0.376, 1.165, 1.195, DZ - 0.02, DZ + 0.02, LIT);
          bk(0.407, 1.055, 1.165, -0.14, 0.14, BLK); bk(0.405, 1.065, 1.155, -0.13, 0.13, [0.14, 0.36, 0.44]);
          if (hi) { bk(0.4035, 1.08, 1.14, -0.115, -0.02, [0.5, 0.74, 0.8]); bk(0.4035, 1.115, 1.14, 0.01, 0.11, LIT); }
          box6(0.4, 0.5, 0.635, 1.04, -0.15, 0.15, PL2, 'blr', IN);
          for (const dz of [-0.07, 0.07]) bk(0.398, 0.99, 1.03, dz - 0.055, dz + 0.055, HOLE);
          if (hi) for (const dz of [-0.085, 0, 0.085]) K.discX(0.397, 0.93, dz, 0.022, 6, PL3, -1, IN);
          bk(0.398, 0.785, 0.84, -0.1, 0.1, HOLE);
          for (const sd of [-1, 1]) K.discX(0.407, 1.09, sd * 0.76, 0.036, hi ? 8 : 6, HOLE, -1, IN);
          K.bar([0.39, 1.1, 0.28], [0.39, 1.1, 0.64], 0.016, PL3, inn());
          face([[0.412, 0.985, 0.24], [0.412, 0.985, 0.7], [0.44, 0.915, 0.7], [0.44, 0.915, 0.24]], PL, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          // under the pod, (Visoki) the two stalks
          { const C = [0.26, 1.2, DZ], ax = [0.87, -0.5], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]], OUT = [-ax[0], -ax[1], 0], m = hi ? 10 : 8;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= m; i++) { const a = i / m * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) { const w = 0.014; face([at(a - w / 0.045, 0.045, 0), at(a + w / 0.045, 0.045, 0), at(a + w / R, R - rr, 0), at(a - w / R, R - rr, 0)], PL3, OUT, IN); }
            face([0, 1, 2, 3, 4, 5].map((i) => at(i * Math.PI / 3, 0.052, -0.012)), PL2, OUT, IN);
            K.bar(at(0, 0, -0.01), [0.43, 1.085, DZ], 0.035, PL, inn({ n: 4 }));
            if (hi) for (const s of [-1, 1]) { const p = at(0, 0, 0.07); K.bar(p, [p[0] - 0.01, p[1] + 0.02, DZ + s * 0.15], 0.009, PL3, inn()); } }
          // the pedals (the clutch, the brake, the long throttle)
          for (const [dz, w, y0, y1] of [[-0.11, 0.035, 0.7, 0.77], [0, 0.04, 0.7, 0.77], [0.11, 0.025, 0.66, 0.8]])
            face([[0.66, y0, DZ + dz - w], [0.66, y0, DZ + dz + w], [0.69, y1, DZ + dz + w], [0.69, y1, DZ + dz - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the console between the seats, down to the floor: the gear lever with its knob, the hand brake, the arm rest's lid, (Visoki) the
          // short lever of the transfer case beside the gear lever
          box6(-0.5, 0.4, 0.635, 0.93, -0.14, 0.14, PL, 'ublr', IN, PL2);
          box6(-0.42, -0.12, 0.93, 0.99, -0.12, 0.12, SEAT, 'ufblr', IN, LTH);
          K.bar([0.24, 0.93, -0.04], [0.21, 1.12, -0.04], 0.011, MET, inn());
          box6(0.186, 0.231, 1.115, 1.16, -0.063, -0.018, BLK, 'ublr', IN, [0.9, 0.9, 0.9]);
          if (hi) { K.bar([0.2, 0.93, 0.07], [0.18, 1.04, 0.07], 0.009, MET, inn()); box6(0.16, 0.196, 1.035, 1.07, 0.052, 0.088, BLK, 'ublr', IN, PL3); }
          K.bar([0.06, 0.94, 0.05], [-0.1, 1.02, 0.05], 0.016, PL3, inn());
          // the front seats (where the plain ones stood, their headrests' tops at the old backs'): the cushion and the back in one piece down
          // to the floor, saddle leather between dark sides, the headrest, (Visoki) the belt across; the rear bench behind the hoop the same
          // way, with two headrests (under the hardtop's reach)
          const seat = (z0, z1, prof, e) => {   // (prof: the front's foot and top, the crease, the back's top, its rear edge, the rear's foot; e: the dark edge beside the leather)
            const [a, b, c, d, f, g] = prof, lin = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
            ext(prof, z0, z1, e ? [SEAT, SEAT, SEAT, SEAT, SEAT] : [SEAT, LTH, LTH, SEAT, SEAT], IN);
            for (const [z, s] of [[z0, -1], [z1, 1]]) { face([a, b, c, g].map(([x, y]) => [x, y, z]), SEAT, [0, 0, s], IN); face([c, d, f, g].map(([x, y]) => [x, y, z]), SEAT, [0, 0, s], IN); }
            if (e) { const p = lin(b, c, 0.04), q = lin(b, c, 0.98), r = lin(c, d, 0.04), t = lin(c, d, 0.9); face([[p[0], p[1] + 0.006, z0 + e], [p[0], p[1] + 0.006, z1 - e], [q[0], q[1] + 0.006, z1 - e], [q[0], q[1] + 0.006, z0 + e]], LTH, [0, 1, 0], IN);
              face([[r[0] + 0.007, r[1], z0 + e], [r[0] + 0.007, r[1], z1 - e], [t[0] + 0.007, t[1], z1 - e], [t[0] + 0.007, t[1], z0 + e]], LTH, [1, 0, 0], IN); } };
          const rest = (z, w, y0, y1, x) => { const p = [[x + 0.05, y0], [x + 0.025, y1], [x - 0.055, y1], [x - 0.04, y0]]; ext(p, z - w, z + w, [SEAT, SEAT, SEAT], IN); for (const s of [-1, 1]) face(p.map(([a, b]) => [a, b, z + s * w]), SEAT, [0, 0, s], IN); };
          for (const sd of [-1, 1]) { const z = sd * 0.42;
            seat(z - 0.24, z + 0.24, [[0.12, 0.66], [0.14, 0.985], [-0.22, 0.985], [-0.345, 1.56], [-0.45, 1.56], [-0.3, 0.66]], 0.05);
            rest(z, 0.12, 1.55, 1.685, -0.4);
            if (hi) { K.bar([-0.3, 1.5, z + sd * 0.19], [-0.19, 1.0, z - sd * 0.2], 0.012, [0.32, 0.32, 0.34], inn()); } }
          seat(-0.65, 0.65, [[-0.75, 0.64], [-0.74, 0.975], [-1.13, 0.975], [-1.255, 1.5], [-1.35, 1.5], [-1.22, 0.64]], 0);
          for (const sd of [-1, 1]) rest(sd * 0.36, 0.11, 1.49, 1.56, -1.3);
          // the doors' cards (inside each side's doors, going with them): per door the panel, its leather insert, the arm rest, the pull,
          // the speaker's grille
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.875, oo = { inner: true, host }, od = Object.assign({ dir: sd < 0 ? 'z' : '-z' }, oo);
            for (const [x, w] of [[0.325, 0.83], [-0.54, 0.8]]) {
              K.rect(x, 0.96, z, w, 0.44, PL, od);
              K.rect(x, 1.03, z - sd * 0.002, w - 0.14, 0.14, LTH, od);
              box6(x - 0.02 - w * 0.3, x - 0.02 + w * 0.3, 0.9, 0.945, Math.min(z, z - sd * 0.07), Math.max(z, z - sd * 0.07), PL2, sd < 0 ? 'ur' : 'ul', oo);
              K.rect(x + w / 2 - 0.14, 1.12, z - sd * 0.003, 0.1, 0.03, [0.45, 0.46, 0.5], od);
              K.rect(x + w / 2 - 0.16, 0.82, z - sd * 0.003, 0.16, 0.12, [0.05, 0.05, 0.055], od); } } }
        K.cage([[[-0.6, 0.95, 0.8], [-0.6, 1.86, 0.8]], [[-0.6, 0.95, -0.8], [-0.6, 1.86, -0.8]], [[-0.6, 1.86, -0.8], [-0.6, 1.86, 0.8]]], 0.03, T, { n: 5 });
        // the bay under the bonnet (the inner block: seen once the bonnet hangs or is off): VRAN's own big V8, no turbo, nothing in it higher
        // than the plain engine that stood here (1.2). The garage's hidden parts keep their places: the battery ahead of the engine on the
        // left, the air filter by the left bank, a turbo by the right bank's manifold, a chip on the right valve cover's end. No caps and no
        // sides that nothing shows (against the bulkhead, the floor or another part)
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n, capA: null, capB: null }, IN, x), rd = (d) => Object.assign({ dir: d }, IN), hi = K.hi;
          const IRN = [0.2, 0.2, 0.215], ALD = [0.44, 0.45, 0.48], BZ = [0.55, 0.37, 0.18], EX = [0.36, 0.31, 0.27], RUB = [0.07, 0.07, 0.08], PLA = [0.11, 0.11, 0.12], TNK = [0.86, 0.85, 0.76], RDC = [0.66, 0.1, 0.08], WNG = K.shade(P, 0.55);
          const V = (sd, x, u, v) => [x, 0.74 + 0.766 * u - 0.643 * v, sd * (0.643 * u + 0.766 * v)];   // (a point of a bank, 40 degrees over: u up the bank from the crank, v across it, outwards)
          const slab = (sd, xa, xb, u0, v0, u1, v1, col, sides) => { const c = (x) => [V(sd, x, u0, -v0), V(sd, x, u0, v0), V(sd, x, u1, v1), V(sd, x, u1, -v1)], A = c(xa), B = c(xb);   // (a slab along a bank: o its outer side, i the valley's, u the top, f and b its ends)
            const q = { i: [A[0], B[0], B[3], A[3]], o: [A[1], B[1], B[2], A[2]], u: [A[2], B[2], B[3], A[3]], f: B, b: A }, N = { i: [0, 0.643, -sd * 0.766], o: [0, -0.643, sd * 0.766], u: [0, 0.766, sd * 0.643], f: [1, 0, 0], b: [-1, 0, 0] };
            for (const s of sides) face(q[s], col, N[s], IN); };
          // the crankcase, the bell housing back to the bulkhead
          face([[0.72, -0.14], [0.72, 0.14], [0.78, 0.19], [0.88, 0.14], [0.88, -0.14], [0.78, -0.19]].map(([y, z]) => [1.9, y, z]), IRN, [1, 0, 0], IN);
          K.cyl([1.2, 0.79, 0], [0.8, 0.77, 0], 0.13, ALD, inn(hi ? 7 : 5, { r2: 0.1 }));
          for (const sd of [-1, 1]) {
            face([[1.2, 0.88, sd * 0.14], [1.9, 0.88, sd * 0.14], [1.9, 0.78, sd * 0.19], [1.2, 0.78, sd * 0.19]], IRN, [0, 0.4, sd], IN);
            slab(sd, 1.2, 1.9, 0.08, 0.08, 0.26, 0.08, IRN, 'oif');                     // the bank, its head and the bronze valve cover (Visoki: a rib along it)
            slab(sd, 1.18, 1.92, 0.26, 0.095, 0.335, 0.095, AL, 'oiufb');
            slab(sd, 1.2, 1.9, 0.335, 0.075, 0.415, 0.055, BZ, 'oiufb');
            if (hi) slab(sd, 1.25, 1.85, 0.41, 0.014, 0.427, 0.01, ALD, 'oiu');
            for (let i = 0; i < 4; i++) { const x = 1.29 + i * 0.17;
              K.bar([x, 0.885, sd * 0.25], [x - 0.03, 0.82, sd * 0.305], 0.026, EX, inn(3));              // the exhaust manifold: a pipe per cylinder into the collector
              K.bar([x, 1.03, sd * 0.13], [x, 1.115, sd * 0.055], 0.026, AL, inn(3)); }                   // the intake's runners across the valley
            K.cyl([1.83, 0.81, sd * 0.305], [1.18, 0.8, sd * 0.305], 0.038, EX, inn(hi ? 6 : 4, hi ? { capA: EX } : null));
            K.bar([1.18, 0.8, sd * 0.305], [0.98, 0.67, sd * 0.24], 0.036, EX, inn(hi ? 4 : 3));   // the down pipe
            // the inner wing in the paint, darker, with the rim the bonnet closes on, the damper's tower, the brace to the bulkhead
            K.rect(1.475, 0.89, sd * 0.682, 1.4, 0.46, WNG, rd(sd < 0 ? 'z' : '-z'));
            K.rect(1.475, 1.12, sd * 0.765, 1.4, 0.166, WNG, rd('y'));
            box6(1.31, 1.53, 0.66, 1.09, sd * 0.645 - 0.0375, sd * 0.645 + 0.0375, K.shade(P, 0.62), sd < 0 ? 'ufbr' : 'ufbl', IN, K.shade(P, 0.7));
            K.bar([1.42, 1.1, sd * 0.61], [0.78, 1.15, sd * 0.2], 0.015, ALD, inn(3));
          }
          // the plenum over the valley with its throttle in front, the air box on it with the rubber seal under the bonnet's scoop
          box6(1.24, 1.86, 1.085, 1.15, -0.07, 0.07, AL, 'uflr', IN);
          K.cyl([1.86, 1.115, 0], [1.93, 1.115, 0], 0.04, ALD, inn(hi ? 7 : 5, { capB: PLA }));
          box6(1.17, 1.59, 1.145, 1.193, -0.15, 0.15, PLA, 'ufblr', IN, [0.16, 0.16, 0.17]);
          K.rect(1.38, 1.2, 0, 0.34, 0.22, [0.03, 0.03, 0.03], rd('y'));
          // the front of the engine: the timing cover, the crank's, the water pump's and the alternator's pulleys, the belt round them
          box6(1.895, 1.935, 0.74, 1.0, -0.1, 0.1, ALD, 'uflr', IN);
          K.cyl([1.71, 0.985, 0.4], [1.86, 0.985, 0.4], 0.055, AL, inn(hi ? 7 : 5, { capB: ALD }));
          for (const [xa, y, z, r, n] of [[1.935, 0.79, 0, 0.07, 5], [1.935, 0.95, 0, 0.052, 5], [1.86, 0.985, 0.4, 0.034, 4]]) K.cyl([xa, y, z], [1.965, y, z], r, IRN, inn(hi ? 7 : n, { capB: ALD }));
          for (const [a, b] of [[[0.79, -0.068], [0.95, -0.05]], [[1.0, 0.015], [1.018, 0.395]], [[0.735, 0.045], [0.955, 0.416]]]) K.bar([1.955, a[0], a[1]], [1.955, b[0], b[1]], 0.009, RUB, inn(3));
          // the radiator behind the grille, its side tanks, the electric fan in its shroud (right of the battery), the cross member over it
          box6(2.18, 2.22, 0.7, 1.08, -0.36, 0.36, [0.4, 0.42, 0.45], 'ufb', IN);
          for (const sd of [-1, 1]) box6(2.172, 2.228, 0.69, 1.09, sd * 0.39 - 0.03, sd * 0.39 + 0.03, PLA, sd < 0 ? 'ubl' : 'ubr', IN);
          K.cyl([2.18, 0.895, 0.09], [2.13, 0.895, 0.09], 0.165, PLA, inn(hi ? 12 : 8));
          K.discX(2.165, 0.895, 0.09, 0.165, hi ? 12 : 8, [0.05, 0.05, 0.055], -1, IN);
          K.discX(2.128, 0.895, 0.09, 0.045, 6, ALD, -1, IN);
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = (r, da, x) => [x, 0.895 + r * Math.sin(a + da), 0.09 + r * Math.cos(a + da)];
            face([p(0.04, -0.2, 2.15), p(0.15, -0.16, 2.155), p(0.15, 0.22, 2.135), p(0.04, 0.5, 2.135)], [0.24, 0.24, 0.26], [-1, 0, 0], IN); }
          box6(2.125, 2.215, 1.12, 1.15, -0.65, 0.65, WNG, 'ufb', IN);
          // the hoses: the upper one over the battery to the thermostat, the lower one to the water pump
          for (const q of [[[2.18, 1.045, -0.36], [2.05, 1.05, -0.24], [1.93, 0.99, -0.05]], [[2.18, 0.74, 0.36], [2.05, 0.74, 0.24], [1.93, 0.87, 0.06]]])
            for (let i = 1; i < q.length; i++) K.bar(q[i - 1], q[i], 0.024, RUB, inn(hi ? 5 : 4));
          if (hi) K.cyl([1.9, 0.985, -0.045], [1.945, 0.985, -0.045], 0.036, ALD, inn(6, { capB: ALD }));
          // the battery ahead of the engine: the case with the lid and the two terminals, the cables
          K.deli('akumulator', () => { box6(1.95, 2.15, 0.7, 0.866, -0.29, -0.15, [0.08, 0.08, 0.09], 'fblr', IN);
            box6(1.947, 2.153, 0.866, 0.896, -0.293, -0.147, [0.15, 0.15, 0.17], 'ufblr', IN, [0.2, 0.2, 0.22]);
            for (const [x, c] of [[1.99, RDC], [2.11, IRN]]) K.rect(x, 0.899, -0.24, 0.045, 0.045, c, rd('y')); });
          for (const q of [[RDC, [1.99, 0.9, -0.255], [1.96, 0.92, -0.45], [1.95, 1.0, -0.6]], ...(hi ? [[RUB, [2.11, 0.9, -0.255], [2.13, 0.84, -0.42], [2.08, 0.745, -0.5]]] : [])])
            for (let i = 2; i < q.length; i++) K.bar(q[i - 1], q[i], 0.01, q[0], inn(3));
          // the air filter by the left bank: the drum with its bright band and lid, the duct up to the air box
          K.deli('filter_zraka', () => { const n = hi ? 10 : 8; K.cyl([1.43, 0.72, -0.47], [1.43, 0.93, -0.47], 0.115, [0.6, 0.12, 0.09], inn(n));
            K.cyl([1.43, 0.93, -0.47], [1.43, 0.965, -0.47], 0.122, ALD, inn(n, { capB: AL }));
            K.bar([1.43, 0.96, -0.47], [1.4, 1.1, -0.36], 0.05, PLA, inn(hi ? 6 : 4));
            K.bar([1.4, 1.1, -0.36], [1.38, 1.155, -0.14], 0.045, PLA, inn(hi ? 6 : 4)); });
          // the brake servo on the bulkhead before the driver, its master cylinder and the fluid's tank
          K.cyl([0.775, 0.99, -0.45], [0.87, 0.99, -0.45], 0.115, PLA, inn(hi ? 8 : 6, { r2: 0.095, capB: IRN }));
          box6(0.87, 0.99, 0.965, 1.01, -0.4725, -0.4275, ALD, 'flr', IN);
          box6(0.88, 0.98, 1.01, 1.065, -0.48, -0.42, TNK, 'ufblr', IN);
          // the coolant's tank on the bulkhead's right, the washers' tank ahead of the right wheel, their caps, the fuse box ahead of the left one
          box6(0.78, 0.94, 0.94, 1.09, 0.38, 0.58, TNK, 'uflr', IN);
          box6(1.97, 2.11, 0.75, 0.99, 0.53, 0.67, TNK, 'ufblr', IN);
          for (const [x, y, z, c] of [[0.86, 1.09, 0.48, RUB], [2.04, 0.99, 0.6, [0.12, 0.3, 0.62]]]) K.rect(x, y + 0.003, z, 0.06, 0.06, c, rd('y'));
          box6(1.84, 2.06, 0.94, 1.02, -0.68, -0.56, PLA, 'ufblr', IN, [0.17, 0.17, 0.18]);
          // the engine's computer on the bulkhead
          box6(0.775, 0.815, 1.06, 1.18, 0.11, 0.29, ALD, 'uflr', IN);
          if (hi) {   // (Visoki: the small things that show most: the loom along the bulkhead and the left wing, the plugs' leads, the fuel rails, the oil's filler, the radiator's fins and cap)
            for (const q of [[[0.82, 1.08, 0.12], [0.86, 1.1, -0.2], [1.0, 1.05, -0.64]], [[1.0, 1.05, -0.64], [1.86, 1.05, -0.665]]]) for (let i = 1; i < q.length; i++) K.bar(q[i - 1], q[i], 0.011, RUB, inn(3));
            for (const sd of [-1, 1]) {
              for (let i = 0; i < 4; i++) { const x = 1.29 + i * 0.17; K.bar(V(sd, x + 0.04, 0.422, 0.03), V(sd, x + 0.03, 0.3, 0.1), 0.008, RDC, inn(3)); }
              K.bar([1.22, 1.077, sd * 0.088], [1.9, 1.077, sd * 0.088], 0.009, ALD, inn(3)); }
            K.cyl(V(1, 1.8, 0.41, 0), V(1, 1.8, 0.445, 0), 0.026, IRN, inn(6, { capB: PLA }));
            for (let i = 0; i < 6; i++) K.rect(2.221, 0.73 + i * 0.062, 0, 0.7, 0.012, PLA, rd('x'));
          } }
      },
    },
  });
})();
