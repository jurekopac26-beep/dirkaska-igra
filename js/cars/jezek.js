/* Vehicle 'jezek' — JEŽEK E: a retro-modern electric city hatch. Signature features: 1) a rounded two-box hatch with a short bonnet, 2)
   LED light bars across the nose and the tail, 3) flush door handles and a closed grille panel, 4) a glass roof over a two-tone body, 5)
   aero-disc wheels. L 3.95 W 1.78 H 1.50, wheelbase 2.54, overhangs F 0.72 R 0.69 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of each half of the LED bar across the nose (u out from the car's middle, v up; metres round
  // z 0.31, y 0.7): every option takes this outline (the two halves meet in the middle, as the bar's)
  const BAR = [[-0.31, -0.025], [0.31, -0.025], [0.31, 0.025], [-0.31, 0.025]];
  VEHICLE_DEFS.push({
    id: 'jezek', name: 'JEŽEK E', cat: 'elektricni', ord: 1, drive: 'FF',
    desc: 'Retro električni mestni avto z LED pasovi: tih, takoj pospeši, a je težak.',
    phys: { mass: 1350, a: 1.26, b: 1.28, kI: 1.1, kw: 160, redline: 12000, idle: 0, gears: [1], final: 6.59, rw: 0.31, cDrag: 0.33, len: 3.95, wid: 1.78, steerMax: 0.62,
      ev: true, tracK: 1.1, spinK: 0.3 },
    arc: { amax: 1.74, kv: 2.1, rmin: 4.2 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.04, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight; its own thr)
    stats: { power: 4, grip: 7, weight: 6, drift: 4 },
    price: 22000, pk: 'ta1', field: ['jezek'],
    snd: { kind: 'ev', hz: 1, loud: 0.7 },
    expect: { t100: [3.14, 3.69], vmax: [194, 206], latG: [2.22, 2.32], d100: [22.9, 25.3] },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wipers', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.5, y0: 0.2,
      over: { hood: { lx: 0.78 }, trunk: { lx: -0.95, y: 1.0 }, doorL: { lx: 0.14, y: 0.86 }, doorR: { lx: 0.14, y: 0.86 },
        mirrorL: { lx: 0.48, lz: -1.04, y: 1.01 }, mirrorR: { lx: 0.48, lz: 1.04, y: 1.01 } },   // (where the look has them: the short bonnet, the hatch's tailgate, the long doors, the mirrors by the A-pillars)
      // (as KOLIBRI's: the LED bar's halves parts of their own on the front fascia, the tail lamps (each with its half of the black visor),
      // the spoiler and the rear wiper on the tailgate, the plate on the rear bumper (they go with it, turn with it); the wipers, the
      // aerial's fin on the roof; a hit on a lamp's corner knocks it out)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.3, h: 0.04, lx: 1.0, lz: -0.35, y: 0.7, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.3, h: 0.04, lx: 1.0, lz: 0.35, y: 0.7, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.3, h: 0.04, lx: -1.0, lz: -0.4, y: 0.755, on: 'trunk' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.3, h: 0.04, lx: -1.0, lz: 0.4, y: 0.755, on: 'trunk' },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.88, lz: 0, y: 1.25, on: 'trunk' },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, y: 0.44, on: 'bumperR' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.95, lz: -0.24, y: 1.15, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.51, lz: -0.03, y: 1.08 },
        aerial: { z: 1, th: 0.5, m: 0.3, r: 0.12, h: 0.045, lx: -0.78, lz: 0, y: 1.45 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the roof's back edge, in the spoiler's part (in place of the lip,
    // on the tailgate: it opens and goes with it); the head lamps in the place of the LED bar's halves (every option in their outline,
    // BAR), in the lamps' parts; the rims
    mounts: {
      krilo: { x: -1.72, w: 0.6, part: 'spoiler' },
      zarometi: { x: 1.984, y0: 0.7, lean: 0, zc: 0.31, yc: 0.7, s: 0.28, hosts: ['headL', 'headR'], shape: BAR, bulge: 0, ringW: 0.006 },
      platisca: {},
      // (sklop 2, js/deli/spredaj.js) the kit under the bumpers (no stock lips; no exhaust: the electric's), the short bonnet's top from
      // the cowl to the nose (its front falling from the kink at 1.7: the louvres' and the stripe's cells follow it), the grille's face on
      // the closed panel under the cyan line, in the fascia's part; the indicators (stock: none) on the fascia beside the intake, on the
      // fenders, on the rear bumper beside the plate, on the mirrors; the rally lamps (stock: none) on brackets in front of the intake, on
      // a bar in front of the closed panel, in the slim intake, on the roof's front edge (between the glass roof and the windscreen), a pod
      // over the nose
      aero: { xf: 1.98, xr: -1.97, w: 0.69, yf: 0.3, yr: 0.3, sill: [-0.905, 0.885], ws: 0.89, ys: 0.21 },
      hauba: { x0: 1.115, x1: 1.846, w: 0.745, bulge: 0.6, rel: true, cells: 3 },
      maska: { x: 1.983, y0: 0.57, lean: 0, yc: 0.572, w: 0.9, h: 0.15, part: 'bumperF' },
      zmigavci: { front: { x: 1.982, y: 0.44, z: 0.6, w: 0.12, h: 0.04, part: 'bumperF' }, side: { x: 1.0, y: 0.72, z: 0.8895, host: 'body' },
        rear: { x: -1.973, y: 0.51, z: 0.45, part: 'bumperR' }, mirror: { x: 0.9905, y: 0.9925, z: 0.955, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.98, 0.42, 0.3], nose: [1.95, 0.59], intake: [1.982, 0.37, 0.84, 0.06], roof: [0.36, 0.6], pod: [1.972, 0.5, 0.76, 0.62], foot: 0.45, part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of the red bar's halves (the black visor stays: every option in its outline), a band
      // across the tailgate's panel under it; no exhaust (the electric's); the tailgate: its top's strip between the tail's face and the
      // glass (not the glass: it rounds over into the roof, the lid's flat pieces and pins would dip into it), the garnish across the panel
      // under the band; the tow points on the fascia beside the intake's end (between the splitter under it and the lamps' bar over it),
      // on the rear bumper's dark strip; the mudflaps behind the wheels, the sills' guards between the arches
      zadnje_luci: { x: -1.968, zc: 0.31, yc: 0.76, w: 0.14, h: 0.3, s: 0.55, shape: [[-0.31, -0.075], [0.25, -0.075], [0.35, 0.075], [-0.31, 0.075]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.971, y: 0.645, w: 0.55, part: 'trunk' } },
      prtljaznik: { x: [-1.97, -1.94], w: 0.6, part: 'trunk', garnish: [-1.973, 0.585, 1.1, 0.05] },
      vlecne_kljuke: { f: [1.983, 0.43, -0.47], r: [-1.973, 0.36, 0.42] },
      lovilci_blata: { x: [0.86, -1.67], z: [0.66, 0.86], y: [0.33, 0.07], sill: [-0.87, 0.84, 0.215, 0.865], part: 'body' },

      // (js/deli/streha.js) no sunroof (the roof is glass already, from the B-pillar to the windscreen's top) and no roof scoop (it would
      // lie on the glass; the electric takes in no air); the aerials: the rod on the roof's painted back edge beside the stock fin, the
      // fins and the pucks on the left roof rail beside the glass, ahead of the wings (on the glass they would cut into its crown), a stub
      // behind the windscreen (behind a roof bar); the louvres on the tailgate's glass under the spoiler, in its part (the rear wiper
      // parked along their foot)
      antena: { x: -1.55, z: 0.36, fin: [-1.3, -0.6], front: [0.3, 0.55] },
      zaluzije: { x0: -1.94, y0: 1.03, x1: -1.76, y1: 1.295, w: 0.45, part: 'trunk' },

      // (js/deli/bok.js) the mirrors (the stock one's housing on the A-pillar's black sail: the garage's in its place, 2 cm up), the long
      // doors (inside their shut lines, the sill to the belt; the flush handle, over the door's skin; the glass from the B-pillar, its front
      // edge straight up to the A-pillar's black: a corner of fixed glass before it; its frame along the roof's edge), the brakes, the nuts
      ogledala: { x: 0.95, y: 1.02, z: 0.955, w: 0.08, h: 0.085, d: 0.15, fwd: 0, up: 0.02 },
      vrata: { x: [-0.336, 0.886], y: [0.32, 0.955], handle: [-0.2, 0.86, 0.896, 0.2, 0.032], win: [[-0.33, 0.07], [0.86, 0.07], [0.4, 0.86], [-0.33, 0.9]], frame: [-0.34, -0.31, 0.86, 0.97] },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet only (the roof is glass, the tailgate glass over an upright panel);
      // the decals along the sides under the shoulder's crease (the doors' front two thirds, the fenders, the quarters ahead of the charge
      // flap), on the bonnet's flat top each side of the middle, up to its kink (none on the roof: glass; the loft's seams cut every decal
      // that crosses them, so the stretches stop short of the most: the flames under 300); the sun strip on the windscreen's top; the
      // calipers; the charge flap in place of the stock one (the right rear quarter)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.47], x: [[1.075, 1.98]] },
      nalepke: { side: [[0.1, 0.84], [0.92, 1.55], [-1.5, -0.4]], y: [0.47, 0.775], hood: { x: [1.12, 1.69], z: [0.3, 0.62] } },
      soncni_pas: { x: [0.4, 0.5] }, zamasek: { x: -1.62, y: 0.68, z: 0.891, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js: no air filter and no turbo, the electric's; the 12 V battery low against the motor's
      // front on the right, beside the stock one's place (there it would hang in the air), the control unit against the bulkhead behind
      // the inverter; the springs, the dampers, the bars at the wheels)
      akumulator: { x: 1.63, y: 0.28, z: 0.3, back: true }, cip: { x: 1.05, y: 0.6, z: 0.25 },
      vzmeti: { in: 0.15, top: 0.7 }, amortizerji: { in: 0.15, top: 0.7 }, stabilizatorji: { in: 0.15, floor: 0.24 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft through the sections below, cut by the standard regions into the
    // parts (the front fascia with its light bar, the bonnet, the tailgate with its glass and light bar, the fenders, the quarters, the long
    // doors of a three-door with their glass), the details on top. Two-tone: the body in the paint, the roof (its rails and ends), the
    // mirrors and the spoiler in the stripe colour, the roof's middle glass; the A- and B-pillars black (the glass a dark band under the
    // roof), the hatch's broad C-pillar in the paint. The aero discs: the steel-disc wheel (no spokes) in silver, a cyan cap (the electric's)
    look: {
      // its cabin (the dashboard with its screen and dials, the wheel, the seats, the doors' cards): the inner block over a car's 800 / the
      // Visoki 1200; drawn only once a door opens, a pane breaks or a part is off. The outer as js/avti-realizem.js gives a car without a budget of its own
      budget: { outer: 1480, inner: 1900 }, budgetHi: { inner: 2250 },   // (the inner: the cabin and the bay with the drive unit; the outer: the underside with it, see the end of build)
      body: { len: 3.95, wid: 1.78, roofY: 1.5,
        //       x       w      yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-1.97, 0.74, 0.3, 0.86, 0.68, 0.93, 0.03, 'b', 0.12],    // the tail: the tailgate's lower panel (the bumper under it), round in plan
          [-1.94, 0.82, 0.27, 0.92, 0.7, 0.99, 0.04, 'gr', 0.11],        // the tailgate's glass, raked,
          [-1.8, 0.875, 0.24, 0.96, 0.62, 1.16, 0.07, 'gr', 0.1],        // rounding over into the roof
          [-1.72, 0.885, 0.22, 0.98, 0.62, 1.27, 0.09, 'r', 0.1],        // the roof's back edge (the spoiler over it): the roof falls into it
          [-1.56, 0.89, 0.21, 0.977, 0.65, 1.35, 0.11, 'r', 0.1],
          [-1.465, 0.89, 0.21, 0.975, 0.7, 1.385, 0.1, 'r', 0.1],        // the glass roof's back end (the rear arch's cut there too)
          [-0.34, 0.89, 0.21, 0.965, 0.71, 1.415, 0.085, 'r', 0.1],      // the doors' rear edge, the B-pillar
          [0.2, 0.885, 0.21, 0.958, 0.71, 1.408, 0.083, 'r', 0.1],       // the glass roof's front end
          [0.4, 0.885, 0.21, 0.955, 0.7, 1.395, 0.08, 'gf', 0.1],        // the windscreen's top
          [1.075, 0.89, 0.21, 0.94, 0.8, 0.97, 0.045, 'b', 0.1],         // its base (the cowl, over the front wheel), the bonnet's back edge
          [1.7, 0.885, 0.22, 0.865, 0.79, 0.915, 0.04, 'b', 0.1],        // the short bonnet, falling to the nose; the bumper's corners from here
          [1.86, 0.845, 0.25, 0.81, 0.765, 0.855, 0.035, 'b', 0.11],     // its rounded front edge (round in plan too)
          [1.94, 0.78, 0.28, 0.765, 0.69, 0.8, 0.025, 'b', 0.115],
          [1.98, 0.69, 0.3, 0.725, 0.6, 0.745, 0.015, 'b', 0.12]],       // the nose: the fascia's face
        eye: { x: -0.12, y: 1.27 },
        door: [0.89, -0.34], bumpF: 0.28, bumpR: 0.25, bumpY: [0.745, 0.55],
      },
      wheels: { style: 'std', spokes: 0, w: 0.205, rimK: 0.7, rim: [0.74, 0.75, 0.78], cap: [0.12, 0.78, 0.95], gap: 0.06 },
      regions: (std) => std.map(r => r.part === 'trunk' ? Object.assign({}, r, { bands: ['edge', 'crown'] }) : r),   // (the tailgate: its glass and its lower panel; the rear pillars stay on the body)
      build(K) {
        const P = K.paint, S = K.strp, G = K.GLASS, B = K.black, DK = K.dark;
        const GR0 = -1.465, GR1 = 0.2, XC = -1.28;   // the glass roof's ends; the quarter window's rear edge (the C-pillar's foot)
        const XA = K.arches[1].x - K.arches[1].half, XF = K.arches[0].x + K.arches[0].half;   // (the rear arch's back end, the front arch's front end)
        // ---- the shell: the paint below the belt, the glass, the roof in the stripe colour (two-tone), black sills ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XF) ? B : K.shade(P, 0.62);   // (black sills and arches' ledges; the bumpers' undersides darker)
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) return kind === 'r' ? (at.x < XC ? P : G) : kind === 'gf' ? (at.x > 0.88 ? B : G) : P;   // (the side glass; the mirrors' black sails; the hatch's broad C-pillar in the paint)
          if (e === 3 || e === 5) return kind === 'r' ? S : kind === 'gf' || kind === 'gr' ? G : P;                       // (the roof rails)
          return kind === 'r' ? (at.x > GR0 && at.x < GR1 ? G : S) : kind === 'gf' || kind === 'gr' ? G : P;               // (the glass roof)
        }, { caps: { front: { col: P, high: 'bumperF' }, rear: { col: P } }, glass: (k, e, kind, at) => kind === 'r' && (e === 3 || e === 5) && at.x > GR0 && at.x < GR1 });
        const D = L.decal;
        // the glass roof right across the roof's top, the rails each side of it (the edges' outer parts) in the stripe colour
        for (const sd of [-1, 1]) D.top([[GR0 + 0.04, sd * 0.27], [GR1 - 0.04, sd * 0.27], [GR1 - 0.04, sd * 0.47], [GR0 + 0.04, sd * 0.47]], G, 0.003);   // (the edges under it: glass, unlined)
        // the A- and B-pillars black (the glass a dark band under the roof's cap): the A-pillar along the windscreen's edge (two pieces: about
        // 6 cm deep down to the mirror's black sail), the B-pillar at the doors' rear edge; the C-pillar's slanted front edge; the shut lines
        D.band([[0.4, 0.857], [0.7, 0.757], [0.7, 1], [0.4, 1]], B, null, 0.008); D.band([[0.7, 0.757], [0.89, 0.55], [0.89, 1], [0.7, 1]], B, null, 0.008);
        D.band([[-0.43, 0], [-0.345, 0], [-0.345, 1], [-0.43, 1]], B, null, 0.008);
        D.band([[XC, 0], [XC + 0.13, 1], [XC, 1]], P, null, 0.008);
        D.side([[-1.96, 0.79], [1.95, 0.79], [1.95, 0.8], [-1.96, 0.8]], K.shade(P, 0.72), null, 0.004);   // (the shoulder's crease, nose to tail)
        D.side([[0.874, 0.33], [0.886, 0.33], [0.886, 0.97], [0.874, 0.97]], B, null, 0.004);
        D.side([[-0.336, 0.32], [-0.326, 0.32], [-0.326, 0.98], [-0.336, 0.98]], B, null, 0.004);
        // the flush door handles (a dark recess, a bright bar in it; the garage's doors in their place: mounts.vrata), the charge port's
        // flap (right rear quarter; the garage's cap in its place: mounts.zamasek)
        K.deli('vrata', () => { for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', h = sd < 0 ? 'doorL' : 'doorR';
          K.rect(-0.2, 0.86, sd * 0.892, 0.2, 0.032, B, { dir: f, host: h }); K.rect(-0.2, 0.86, sd * 0.896, 0.17, 0.012, K.chrome, { dir: f, host: h }); } });
        K.deli('zamasek', () => { K.rect(-1.62, 0.68, 0.891, 0.14, 0.11, DK, { dir: 'z', host: 'quarterR' }); K.rect(-1.62, 0.68, 0.895, 0.125, 0.095, P, { dir: 'z', host: 'quarterR' }); });
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, on the windscreen's top)
        // ---- the nose: the front fascia (the bumper: the whole face): the closed grille panel, gloss black, right across under the bonnet's
        //      edge, the LED light bar along its top (the head lamps' lenses: the bar's two halves); a slim intake under it ----
        K.part('bumperF', () => {
          K.face([[1.983, 0.48, 0.5], [1.983, 0.48, -0.5], [1.983, 0.58, -0.64], [1.983, 0.735, -0.64], [1.983, 0.735, 0.64], [1.983, 0.58, 0.64]], B);   // (a visor: its lower corners cut)
          K.rect(1.982, 0.37, 0, 0.84, 0.06, B);
          K.rect(1.985, 0.665, 0, 1.2, 0.008, [0.12, 0.78, 0.95]);   // (a thin cyan line under the bar: the electric's accent)
          for (const id of ['maska', 'aero', 'relijske_luci']) K.deli(id, () => {});   // (stock: none; the garage's grille on the panel, its kit, its lamps: mounts)
        }, { hinge: [[1.9, 0.35, -0.7], [1.9, 0.35, 0.7]] });
        // (the bar's halves parts of their own on the fascia: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.987, 0.7, sd * 0.31, 0.03, { shape: 'rect', w: 0.62, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.deli('zmigavci', () => {});   // (stock: none; the garage's on the bumpers, the fenders, the mirrors)
        K.part('hood', () => K.deli('hauba', () => {}));   // (stock: none; the garage's bonnet top: mounts.hauba)
        // ---- the tail: the tailgate's black band with the red light bar across it (the tail mesh), the spoiler over its glass, its wiper;
        //      the bumper with the plate, the reflectors, a dark diffuser ----
        K.hinge('trunk', [-1.72, 1.36, -0.6], [-1.72, 1.36, 0.6]);
        // the visor (the nose's, mirrored) in two halves, each with its tail lamp a part of its own on the tailgate (tailL, tailR); its top
        // 4 mm further back than its foot (the piece on the road has a volume)
        // (the garage's lamps in the lit bar's place, in the visor: mounts.zadnje_luci)
        const xv = (y) => -1.983 - 0.004 * (y - 0.685) / 0.15;
        const tails = (lit) => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', V = [[0, 0.685], [0.56, 0.685], [0.66, 0.74], [0.66, 0.835], [0, 0.835]].map(([z, y]) => [xv(y), y, sd * z]);
          K.face(sd > 0 ? V : V.slice().reverse(), B, { host: tp }); if (lit) K.tailLamp(-1.985, 0.77, sd * 0.31, 0.62, 0.055, { host: tp }); } };
        K.deli('zadnje_luci', () => tails(true), (n) => { if (n) tails(false); });
        // the spoiler: a lip off the roof's back edge over the glass, following the roof's crown across (its foot just under the roof); a
        // part of its own on the tailgate (the garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => {
          const sp = (z) => [[-1.66, L.topY(-1.66, z) - 0.002, z], [-1.8, L.topY(-1.72, z) - 0.02, z], [-1.8, L.topY(-1.72, z) - 0.04, z], [-1.735, L.topY(-1.735, z) - 0.003, z]];
          K.skin([-0.58, -0.24, 0.24, 0.58].map(sp), (k, e) => e === 0 ? S : K.shade(S, e === 1 ? 0.7 : 0.5), S, S);
        }), { hinge: [[-1.72, 1.36, -0.6], [-1.72, 1.36, 0.6]] });
        // the rear wiper on the tailgate (with the garage's louvres over the glass: parked along their foot); the garage's lid on the
        // tailgate (stock: none: mounts.prtljaznik)
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.915, 1.07, -0.02], n ? [-1.92, 1.055, -0.38] : [-1.85, 1.22, -0.4], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('trunk', () => K.deli('prtljaznik', () => {}));
        K.part('bumperR', () => {
          K.rect(-1.982, 0.335, 0, 1.2, 0.06, DK, { dir: '-x' });
          for (const sd of [-1, 1]) K.rect(-1.982, 0.46, sd * 0.62, 0.14, 0.035, K.rgb(0xb01010), { dir: '-x' });
        });
        // the plate on the rear bumper, a part of its own (its top 4 mm further back than its foot: the piece on the road has a volume)
        K.face([[-1.983, 0.385, -0.25], [-1.983, 0.385, 0.25], [-1.987, 0.495, 0.25], [-1.987, 0.495, -0.25]], [0.93, 0.93, 0.9], { host: 'plate' });
        // (the aerial's fin on the roof, behind the glass, its foot on the roof's slope; the garage's in its place: mounts.antena)
        K.part('aerial', () => K.deli('antena', () => K.endplate([[-1.6, L.topY(-1.6, 0) - 0.01], [-1.47, L.topY(-1.47, 0) - 0.01], [-1.575, L.topY(-1.575, 0) + 0.06]], 0, 0.045, B, { part: 'aerial' })));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's on the bumpers, behind the wheels)
        // ---- the mirrors (the stripe colour; the garage's in their place: mounts.ogledala), the wipers ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.95, 1.02, sd * 0.955, { col: S, w: 0.08, h: 0.085, d: 0.15, arm: B }); });
        for (const z of [-0.5, 0.06]) K.bar([1.035, 1.055, z - 0.06], [0.965, 1.1, z + 0.44], 0.01, B, { n: 4, part: 'wiperFront' });
        K.hinge('hood', [1.08, 1.0, -0.6], [1.08, 1.0, 0.6]);
        K.hinge('doorL', [0.88, 0.35, -0.89], [0.88, 0.95, -0.89]); K.hinge('doorR', [0.88, 0.35, 0.89], [0.88, 0.95, 0.89]);
        // ---- inside (seen once a part is off): the seats, the dashboard with its screen across, the wheel; the drive unit in the bay ----
        // ---- the cabin (the inner block: seen once a door opens, a pane breaks or a part is off): an electric's, on a flat floor over the
        //      battery (no tunnel): the carpet, the dashboard with one glass screen across (the dials behind the wheel: speed and power,
        //      the battery's bar between them; the map in the middle), the two-spoke wheel with its stalks, the seats (grey cloth, a cyan
        //      stripe), the rear bench, the console with the drive selector, the two pedals and the foot rest, the doors' cards ----
        { const CI = { inner: true, part: 'body' }, PL = [0.15, 0.16, 0.18], PL2 = [0.22, 0.23, 0.25], PL3 = [0.3, 0.31, 0.33], SEAT = [0.44, 0.47, 0.52], SEAT2 = [0.15, 0.16, 0.19];
          const CARP = [0.11, 0.12, 0.13], BLK = [0.05, 0.05, 0.06], ALU = [0.6, 0.61, 0.64], WH = [0.93, 0.93, 0.9], CY = [0.12, 0.78, 0.95], SCR = [0.07, 0.11, 0.17], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, CI, x);   // (BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the flat floor (the boot's floor behind the bench with it)
          K.face([[-1.9, 0.232, 0.72], [0.95, 0.232, 0.78], [0.95, 0.232, -0.78], [-1.9, 0.232, -0.72]], CARP, CI);
          // the dashboard: one skin across (its top under the cowl's, the face nearly upright, the knees' room under it); on(): a patch on
          // its face, y0..y1, z0..z1, lifted off it
          const prof = (z) => [[1.0, 0.955], [0.7, 0.95], [0.6, 0.93], [0.58, 0.72], [0.66, 0.64], [0.95, 0.66]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 ? PL2 : PL, PL, PL, CI);
          const fx = (y) => 0.58 + (y - 0.72) / 0.21 * 0.02, on = (y0, y1, z0, z1, col, lift) => face([[fx(y0) - lift, y0, z0], [fx(y0) - lift, y0, z1], [fx(y1) - lift, y1, z1], [fx(y1) - lift, y1, z0]], col, BK, CI);
          const DZ = -0.36;
          // the screen: one dark glass from the driver's door to past the middle; lit: the dials behind the wheel (two round scales with
          // their ticks and needles, the battery's green bar between them), the map in the middle (the route's line, a row of tiles)
          on(0.825, 0.915, -0.64, 0.24, BLK, 0.003);
          on(0.832, 0.908, DZ - 0.17, DZ + 0.17, SCR, 0.005); on(0.832, 0.908, -0.13, 0.22, [0.2, 0.31, 0.42], 0.005);
          { const x = fx(0.87) - 0.009, y = 0.866;
            for (const dz of [-0.105, 0.105]) { const z = DZ + dz, r = 0.036;
              for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
                face([[x, y + sn * r * 0.7, z + c * r * 0.7 - sn * 0.003], [x, y + sn * r * 0.7, z + c * r * 0.7 + sn * 0.003], [x, y + sn * r + c * 0.003, z + c * r], [x, y + sn * r - c * 0.003, z + c * r]], dz > 0 && i === 4 ? [0.2, 0.8, 0.35] : WH, BK, CI); }
              face([[x, y - 0.004, z - 0.003], [x, y + 0.004, z + 0.003], [x, y + r * 0.7, z + (dz < 0 ? r * 0.4 : -r * 0.3)]], CY, BK, CI); }
            for (let i = 0; i < 4; i++) face([[x, 0.846 + i * 0.013, DZ - 0.022], [x, 0.846 + i * 0.013, DZ + 0.022], [x, 0.855 + i * 0.013, DZ + 0.022], [x, 0.855 + i * 0.013, DZ - 0.022]], i === 3 ? [0.16, 0.24, 0.3] : [0.2, 0.8, 0.35], BK, CI);
            face([[x, 0.84, -0.1], [x, 0.846, -0.1], [x, 0.872, 0.02], [x, 0.866, 0.02]], CY, BK, CI); face([[x, 0.866, 0.02], [x, 0.872, 0.02], [x, 0.9, 0.09], [x, 0.894, 0.09]], CY, BK, CI);
            for (let i = 0; i < 3; i++) face([[x, 0.838, 0.115 + i * 0.033], [x, 0.838, 0.14 + i * 0.033], [x, 0.858, 0.14 + i * 0.033], [x, 0.858, 0.115 + i * 0.033]], i ? PL3 : WH, BK, CI); }
          // under it: the cyan line across (the electric's accent, as on the nose), the heater's strip (its keys, the red hazard key, a knob
          // at each end), the vents (a slim one over the glovebox, one by the driver's door), the glovebox's lid with its pull
          on(0.806, 0.812, -0.78, 0.78, CY, 0.003);
          on(0.752, 0.79, -0.13, 0.22, BLK, 0.003);
          for (let i = 0; i < 5; i++) on(0.762, 0.78, -0.07 + i * 0.05, -0.035 + i * 0.05, i === 2 ? [0.75, 0.1, 0.08] : PL3, 0.005);
          for (const z of [-0.1, 0.19]) K.discX(fx(0.771) - 0.006, 0.771, z, 0.015, 6, ALU, -1, CI);
          on(0.86, 0.885, 0.3, 0.74, BLK, 0.003); on(0.871, 0.875, 0.31, 0.73, PL3, 0.005);
          on(0.86, 0.885, -0.76, -0.66, BLK, 0.003); on(0.871, 0.875, -0.75, -0.67, PL3, 0.005);
          on(0.728, 0.796, 0.3, 0.74, PL2, 0.003); on(0.778, 0.786, 0.48, 0.56, BLK, 0.005);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), two spokes across, the hub with its
          // bright mark, the column into the dashboard, a stalk each side (the lamps', the drive's)
          { const C = [0.36, 0.85, DZ], ax = [0.9, -0.436], R = 0.175, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.09, 0.09, 0.1], null, null, CI);
            for (const a of [0, Math.PI]) K.bar(at(a - 0.12, 0.05, 0), at(a - 0.12, R - rr, 0), 0.014, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.058, PL, inn({ n: 8, capA: PL2 }));
            face([at(Math.PI / 2, 0.012, -0.014), at(0, 0.012, -0.014), at(-Math.PI / 2, 0.012, -0.014), at(Math.PI, 0.012, -0.014)], ALU, [-ax[0], -ax[1], 0], CI);
            K.cyl(at(0, 0, 0.02), [0.6, 0.734, DZ], 0.03, PL, inn({ n: 6 }));
            for (const sd of [-1, 1]) K.bar(at(0, 0, 0.09), at(sd > 0 ? 0.1 : Math.PI - 0.1, 0.15, 0.07), 0.008, BLK, inn({ n: 3 })); }
          // the front seats: the base on the floor, the cushion and the back between their bolsters (grey cloth, the cyan stripe up the
          // back), a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.22;
            K.box(x0, 0.232, z, 0.36, 0.18, 0.34, 0, PL, PL, true, CI);
            K.box(x0, 0.41, z, 0.48, 0.14, 0.42, 0, SEAT2, SEAT, true, CI);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.5, z + s2 * 0.215, 0.44, 0.09, 0.06, 0, SEAT2, SEAT2, true, CI);
            K.plate([[x0 - 0.25, 0.56, z - 0.19], [x0 - 0.25, 0.56, z + 0.19], [x0 - 0.38, 1.07, z + 0.17], [x0 - 0.38, 1.07, z - 0.17]], 0.09, SEAT, CI);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.59, z + s2 * 0.21], [x0 - 0.3, 0.61, z + s2 * 0.21], [x0 - 0.4, 1.0, z + s2 * 0.195], [x0 - 0.32, 1.0, z + s2 * 0.195]], 0.06, SEAT2, CI);
            K.plate([[x0 - 0.375, 1.04, z - 0.115], [x0 - 0.375, 1.04, z + 0.115], [x0 - 0.4, 1.16, z + 0.1], [x0 - 0.4, 1.16, z - 0.1]], 0.075, SEAT2, CI);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            face([[x0 - 0.203, 0.6, z - 0.02], [x0 - 0.203, 0.6, z + 0.02], [x0 - 0.325, 1.05, z + 0.02], [x0 - 0.325, 1.05, z - 0.02]], CY, [1, 0.3, 0], CI);
            K.bar([x0 - 0.33, 1.05, z + sd * 0.185], [x0 + 0.08, 0.6, z - sd * 0.14], 0.012, [0.32, 0.33, 0.36], inn({ n: 3 })); }
          // the rear bench (its base, the cushion, the back, three headrests), the parcel shelf over the boot
          K.box(-1.02, 0.232, 0, 0.4, 0.18, 1.2, 0, PL, PL, true, CI);
          K.box(-1.02, 0.41, 0, 0.48, 0.13, 1.3, 0, SEAT2, SEAT, true, CI);
          K.plate([[-1.24, 0.54, -0.65], [-1.24, 0.54, 0.65], [-1.36, 0.99, 0.64], [-1.36, 0.99, -0.64]], 0.08, SEAT, CI);
          for (const zc of [-0.42, 0, 0.42]) K.plate([[-1.35, 0.97, zc - 0.09], [-1.35, 0.97, zc + 0.09], [-1.37, 1.06, zc + 0.085], [-1.37, 1.06, zc - 0.085]], 0.06, SEAT2, CI);
          K.face([[-1.4, 0.9, 0.7], [-1.4, 0.9, -0.7], [-1.88, 0.9, -0.64], [-1.88, 0.9, 0.64]], PL, CI);
          // the console between the front seats, standing on the flat floor: the drive selector (a short lever on its bright base, the
          // knob), two cup holders, the parking brake's key, the arm rest
          K.box(0.1, 0.232, 0, 0.7, 0.24, 0.2, 0, PL2, PL, true, CI);
          K.cyl([0.33, 0.472, 0], [0.33, 0.49, 0], 0.042, ALU, inn({ n: 6, r2: 0.03 }));
          K.bar([0.33, 0.488, 0], [0.305, 0.565, 0], 0.009, ALU, inn());
          K.box(0.303, 0.558, 0, 0.042, 0.036, 0.042, 0, BLK, WH, true, CI);
          for (const x of [0.12, 0.21]) K.rect(x, 0.474, 0, 0.07, 0.07, BLK, { dir: 'y', inner: true, part: 'body' });
          K.rect(0.04, 0.474, 0.04, 0.04, 0.025, ALU, { dir: 'y', inner: true, part: 'body' });
          K.box(-0.14, 0.472, 0, 0.3, 0.06, 0.18, 0, SEAT2, SEAT, true, CI);
          // the two pedals (the brake's broad plate, the accelerator's tall one), the foot rest left of them (no interior mirror: hanging
          // from the roof it would hold the roof up, crash.test.mjs's roof field)
          face([[0.8, 0.31, DZ - 0.05], [0.8, 0.31, DZ + 0.04], [0.82, 0.38, DZ + 0.04], [0.82, 0.38, DZ - 0.05]], ALU, [-0.9, 0.3, 0], CI);
          face([[0.8, 0.27, DZ + 0.09], [0.8, 0.27, DZ + 0.14], [0.83, 0.39, DZ + 0.14], [0.83, 0.39, DZ + 0.09]], ALU, [-0.9, 0.3, 0], CI);
          face([[0.76, 0.24, DZ - 0.28], [0.76, 0.24, DZ - 0.19], [0.85, 0.36, DZ - 0.19], [0.85, 0.36, DZ - 0.28]], PL3, [-0.9, 0.3, 0], CI);
          // the cards inside the two doors' skins (each going with its door's part): the cloth insert over a cyan line, the arm rest, the
          // pull, the pocket, the speaker's grille
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.83, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', r = (x, y, lift, w, h, col) => K.rect(x, y, z - sd * lift, w, h, col, Object.assign({ dir }, oo));
            r(0.27, 0.64, 0, 1.14, 0.42, PL);
            r(0.16, 0.73, 0.002, 0.84, 0.13, SEAT); r(0.16, 0.655, 0.002, 0.84, 0.008, CY);
            K.box(0.1, 0.59, z - sd * 0.03, 0.56, 0.05, 0.06, 0, PL2, PL2, true, oo);
            r(0.5, 0.79, 0.003, 0.1, 0.03, ALU);
            r(0.05, 0.5, 0.003, 0.6, 0.06, PL2);
            r(0.64, 0.52, 0.003, 0.17, 0.15, BLK); r(0.64, 0.52, 0.005, 0.12, 0.1, PL3); } }
        // ---- the bay (the inner block: seen once the bonnet opens or is off): the drive unit low between the front wheels (the motor
        //      across, its ribbed end bell on the left, the reduction gear and the differential on the right, a half-shaft to each wheel),
        //      the inverter on it (its cooling fins, the connector block, the three phase leads down to the motor), the charger / 12 V
        //      converter beside it, the orange high-voltage cables down to the battery under the floor, the coolant loop (the radiator with
        //      its fan behind the fascia, the pump, the tank, the hoses through the inverter and the motor), the air conditioning's electric
        //      compressor, the 12 V battery, the brake servo with its master cylinder and bottle, the washer bottle, the strut tops, the
        //      slam panel with the latch, the rail ends and the crash beam. On Visoki: bolts, clamps, boots, fan blades, brake pipes ----
        K.engine(1.4, 0.28, 0, { l: 0.46, w: 0.66, h: 0.34, col: [0.58, 0.59, 0.62], cover: [0.34, 0.35, 0.38] });
        const OR = K.rgb(0xf07818), IN = { inner: true, part: 'body' };
        { const AL = [0.72, 0.73, 0.76], AL2 = [0.62, 0.63, 0.66], ST = [0.46, 0.47, 0.5], HO = [0.07, 0.07, 0.08], GR = [0.2, 0.21, 0.23], WHT = [0.86, 0.86, 0.8], YEL = [0.92, 0.78, 0.1], BLU = [0.1, 0.36, 0.8];
          const o = (x) => Object.assign({}, IN, x), bx = (x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || null, false, IN);
          const hose = (a, b, col, r) => K.bar(a, b, r || 0.02, col || HO, o({ n: 5 })), clamp = (a, d) => K.bar([a[0] - d[0] * 0.012, a[1] - d[1] * 0.012, a[2] - d[2] * 0.012], [a[0] + d[0] * 0.012, a[1] + d[1] * 0.012, a[2] + d[2] * 0.012], 0.027, AL, o({ n: 5 }));
          const bolt = (x, y, z, r) => K.cyl([x, y, z], [x, y + 0.008, z], r || 0.009, ST, o({ n: 4, capA: null }));
          // the drive unit: the motor's end bell (left), the reduction gear's case and the differential (right), the half-shafts
          K.cyl([1.42, 0.42, -0.33], [1.42, 0.42, -0.43], 0.13, AL2, o({ n: 8, capA: null, capB: AL })); K.cyl([1.42, 0.42, -0.43], [1.42, 0.42, -0.455], 0.05, GR, o({ n: 6, capA: null }));
          bx(1.33, 0.3, 0.38, 0.3, 0.26, 0.1, AL2, AL); K.cyl([1.26, 0.33, 0.43], [1.26, 0.33, 0.47], 0.06, AL2, o({ n: 8, capA: null, capB: ST }));
          for (const sd of [-1, 1]) { K.bar([1.26, 0.33, sd * (sd > 0 ? 0.47 : 0.33)], [1.26, 0.31, sd * 0.62], 0.02, ST, o({ n: 5 }));
            if (K.hi) K.bar([1.26, 0.329, sd * 0.5], [1.26, 0.323, sd * 0.57], 0.045, HO, o({ n: 6, r2: 0.028 })); }   // (the joints' boots)
          // the inverter: the case on the motor, its fins, the connector block the cables leave from, the phase leads, the 12 V converter
          bx(1.42, 0.62, 0, 0.36, 0.1, 0.46, AL);
          for (const z of [-0.19, -0.05, 0.05, 0.19]) K.box(1.42, 0.72, z, 0.3, 0.016, 0.014, 0, AL2, AL, true, IN);
          bx(1.615, 0.64, 0, 0.03, 0.11, 0.36, GR);
          for (const z of [-0.12, 0.12]) { K.bar([1.6, 0.73, z], [1.26, 0.73, z], 0.02, OR, o({ n: 4 })); K.bar([1.26, 0.73, z], [0.98, 0.34, z], 0.022, OR, o({ n: 4 })); }
          for (const x of [1.3, 1.38, 1.46]) K.bar([x, 0.66, -0.23], [x + 0.02, 0.5, -0.37], 0.014, OR, o({ n: 4 }));
          bx(1.3, 0.6, -0.41, 0.24, 0.1, 0.2, GR, AL2); K.rect(1.3, 0.7015, -0.41, 0.07, 0.05, YEL, o({ dir: 'y' })); K.bar([1.44, 0.65, -0.34], [1.5, 0.67, -0.23], 0.016, OR, o({ n: 4 }));
          // the coolant loop: the radiator's core and fan, the tank with its cap, the pump, the hoses; the compressor
          K.rect(1.832, 0.48, 0, 1.04, 0.3, AL, o({ dir: '-x' }));
          for (const y of K.hi ? [0.36, 0.39, 0.42, 0.45, 0.51, 0.54, 0.57, 0.6] : [0.38, 0.44, 0.52, 0.58]) K.rect(1.83, y, 0, 1.04, 0.01, GR, o({ dir: '-x' }));
          K.cyl([1.83, 0.48, 0], [1.79, 0.48, 0], 0.15, HO, o({ n: 8, capA: null, capB: GR })); K.cyl([1.79, 0.48, 0], [1.775, 0.48, 0], 0.04, ST, o({ n: 6, capA: null }));
          if (K.hi) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + 0.5, p = (q, r) => [1.788, 0.48 + Math.sin(q) * r, Math.cos(q) * r]; K.face([p(a, 0.04), p(b, 0.135), p(a + 0.12, 0.135)], AL2, IN); }
          bx(1.66, 0.46, -0.44, 0.15, 0.15, 0.13, WHT); K.cyl([1.66, 0.61, -0.44], [1.66, 0.635, -0.44], 0.03, HO, o({ n: 6, capA: null })); K.rect(1.66, 0.51, -0.3745, 0.13, 0.06, [0.86, 0.5, 0.62], o({ dir: 'z' }));
          K.cyl([1.7, 0.33, 0.04], [1.7, 0.33, 0.12], 0.04, GR, o({ n: 6 }));
          K.cyl([1.72, 0.36, -0.36], [1.72, 0.36, -0.2], 0.055, AL2, o({ n: 8, capB: ST })); K.bar([1.67, 0.4, -0.28], [1.6, 0.66, -0.16], 0.014, OR, o({ n: 4 }));
          const HS = [[[1.83, 0.6, -0.44], [1.735, 0.55, -0.44]], [[1.66, 0.46, -0.4], [1.7, 0.33, 0.04]], [[1.7, 0.33, 0.12], [1.6, 0.66, 0.2]], [[1.24, 0.67, -0.2], [1.2, 0.5, -0.29]], [[1.63, 0.34, 0.16], [1.83, 0.36, 0.16]]];
          for (const [a, b] of HS) { hose(a, b); if (K.hi) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), u = d.map(v => v / l); clamp([b[0] - u[0] * 0.03, b[1] - u[1] * 0.03, b[2] - u[2] * 0.03], u); } }
          // the brake servo on the bulkhead before the driver, its master cylinder and bottle; the washer bottle on the other side
          K.cyl([1.09, 0.76, -0.42], [1.17, 0.76, -0.42], 0.1, GR, o({ n: 8, capA: null, r2: 0.085 })); K.cyl([1.17, 0.76, -0.42], [1.27, 0.76, -0.42], 0.03, AL, o({ n: 6, capA: null }));
          bx(1.22, 0.79, -0.42, 0.08, 0.05, 0.07, WHT); K.cyl([1.22, 0.84, -0.42], [1.22, 0.858, -0.42], 0.022, YEL, o({ n: 6, capA: null }));
          if (K.hi) for (const dz of [-0.02, 0.02]) K.bar([1.26, 0.74, -0.42 + dz], [1.27, 0.5, -0.56 + dz * 0.5], 0.007, ST, o({ n: 4 }));   // (the brake pipes)
          bx(1.3, 0.58, 0.48, 0.14, 0.16, 0.12, [0.8, 0.84, 0.88]); K.cyl([1.3, 0.74, 0.48], [1.3, 0.765, 0.48], 0.026, BLU, o({ n: 6, capA: null }));
          // the structure: the strut tops, the slam panel and its latch, the rail ends, the crash beam
          for (const sd of [-1, 1]) { K.cyl([1.26, 0.7, sd * 0.63], [1.26, 0.722, sd * 0.63], 0.07, GR, o({ n: 8, capA: null })); bx(1.74, 0.36, sd * 0.6, 0.2, 0.1, 0.1, GR);
            if (K.hi) { K.cyl([1.26, 0.722, sd * 0.63], [1.26, 0.74, sd * 0.63], 0.02, ST, o({ n: 6, capA: null })); for (let i = 0; i < 3; i++) bolt(1.26 + Math.cos(i * 2.094) * 0.048, 0.722, sd * 0.63 + Math.sin(i * 2.094) * 0.048); } }
          bx(1.85, 0.7, 0, 0.06, 0.03, 1.3, DK); bx(1.85, 0.73, 0, 0.05, 0.025, 0.08, ST); bx(1.9, 0.4, 0, 0.04, 0.1, 1.24, ST);
          if (K.hi) { for (const x of [1.27, 1.57]) for (const z of [-0.21, 0, 0.21]) bolt(x, 0.72, z);   // (the inverter's cover bolts, the cables' plugs)
            for (const z of [-0.12, 0.12]) bx(1.585, 0.705, z, 0.04, 0.05, 0.06, OR); }
          // the 12 V battery (the garage's in its place: js/deli/skriti.js): its case, the terminals, the hold-down, the lead to the converter
          K.deli('akumulator', () => { bx(1.62, 0.36, 0.44, 0.22, 0.2, 0.17, K.black, GR);
            for (const dx of [-0.07, 0.07]) K.cyl([1.62 + dx, 0.56, 0.4], [1.62 + dx, 0.58, 0.4], 0.013, dx < 0 ? [0.7, 0.1, 0.08] : ST, o({ n: 4, capA: null }));
            bx(1.62, 0.56, 0.47, 0.02, 0.012, 0.19, ST); K.bar([1.55, 0.575, 0.4], [1.5, 0.68, 0.23], 0.012, [0.7, 0.1, 0.08], o({ n: 4 }));
            if (K.hi) for (const dx of [-0.06, 0, 0.06]) bx(1.62 + dx, 0.56, 0.5, 0.025, 0.006, 0.025, YEL); }); }
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts in their places: js/deli/skriti.js)
        K.box(1.86, 0.3, 0, 0.05, 0.36, 1.2, 0, DK, null, false, IN);
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash, so the
        //      driver never looks under the bonnet into the nose (the road, the back of the light bar) above the cockpit's own dashboard ----
        { const A = [1.05, 1.02, 0], E = [0.8, 0.965, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.05, 1.02, sd * 0.3], C = [1.04, 0.97, sd * 0.8], D = [0.8, 0.965, sd * 0.8], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). An
        //      electric with its motor and its drive in front: no tank, no exhaust, no shaft under the cabin. From the nose: the tray under
        //      the bumper and the drive unit (its case's foot through it), a bay each side of it open up to the wheel house (the half shaft
        //      and the lower arm in it), the cross-member behind, the cabin's flat pan with the battery's case under it from sill to sill,
        //      the rear axle's bays with the twist beam across under the pan and its trailing arms, the tray under the boot and the bumper.
        //      Visoki: the case's ribs, frame and bolts, the high-voltage cables forward to the inverter and back to the charge port, the
        //      coolant hoses, the brake lines and the hand brake's cables, the arms' rear legs, the track rods, the shafts' boots, the
        //      beam's spring pans, the trays' slots and screws, the jacking points ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], TRAY = [0.13, 0.13, 0.14], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], BAT = [0.3, 0.31, 0.33], BAT2 = [0.25, 0.26, 0.28], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const Z0 = 0.36, WZ = 0.625, YC = 0.37, hi = K.hi;   // (Z0: the middle trays' edge; WZ: the wheel houses' inner walls; YC: the bays' ceiling)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, w, col) => fc([[x0, y0, -w], [x1, y1, -w], [x1, y1, w], [x0, y0, w]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, half width w, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (an axle's bays: the middle tray x0 .. x1 at y (the garage's bars stand on it: mounts.stabilizatorji.floor), each side of it the
          // floor up at YC out to the wheel house, a wall down to the tray and one at each end down to the pans ya, yb next to it)
          const bays = (x0, x1, y, ya, yb) => { for (const sd of [-1, 1]) {
            fc([[x0, YC, sd * Z0], [x1, YC, sd * Z0], [x1, YC, sd * WZ], [x0, YC, sd * WZ]], PAN2, [0, -1, 0]);
            fc([[x0, y, sd * Z0], [x1, y, sd * Z0], [x1, YC, sd * Z0], [x0, YC, sd * Z0]], PAN, [0, 0, sd]);
            fc([[x0, ya, sd * Z0], [x0, ya, sd * WZ], [x0, YC, sd * WZ], [x0, YC, sd * Z0]], PAN, [1, 0, 0]);
            fc([[x1, yb, sd * Z0], [x1, yb, sd * WZ], [x1, YC, sd * WZ], [x1, YC, sd * Z0]], PAN, [-1, 0, 0]); } };
          K.part('body', () => {
            pan(1.86, 0.256, 1.94, 0.286, 0.64, TRAY); pan(1.63, 0.224, 1.86, 0.256, 0.68, TRAY);   // the tray under the nose, to the bumper's foot
            pan(1.2, 0.232, 1.63, 0.224, Z0, TRAY); pan(0.89, 0.232, 1.2, 0.232, Z0, TRAY);   // under the drive unit, between the front bays
            bays(0.89, 1.63, 0.232, 0.214, 0.224);
            fc([[0.89, 0.214, -Z0], [0.89, 0.214, Z0], [0.89, 0.232, Z0], [0.89, 0.232, -Z0]], PAN, [1, 0, 0]);
            pan(-0.91, 0.214, 0.89, 0.214, 0.76);   // the cabin's flat pan, between the sills
            fc([[-0.91, 0.214, -Z0], [-0.91, 0.214, Z0], [-0.91, 0.232, Z0], [-0.91, 0.232, -Z0]], PAN, [-1, 0, 0]);
            pan(-1.65, 0.232, -0.91, 0.232, Z0); bays(-1.65, -0.91, 0.232, 0.232, 0.214);   // over the twist beam, between the rear bays
            pan(-1.8, 0.246, -1.65, 0.232, 0.72, TRAY); pan(-1.92, 0.268, -1.8, 0.246, 0.68, TRAY);   // the tray under the boot and the bumper
            tub(-0.78, 0.8, 0, 0.6, 0.166, 0.214, 0.022, BAT2, BAT);   // the battery's case under the cabin (the carpet's flat floor over it)
            tub(1.24, 1.52, 0.02, 0.27, 0.196, 0.232, 0.02, ALU2, ALU);   // the drive unit's case through its tray
            tub(0.98, 1.06, 0, 0.33, 0.19, 0.232, 0.01, STL);   // the cross-member behind it, the lower arms' feet on its ends
            for (const sd of [-1, 1]) {
              K.bar([1.26, 0.33, sd * Z0], [1.26, 0.31, sd * 0.62], 0.022, STL, { n: hi ? 6 : 3 });   // the half shafts, out of the unit to the hubs (the bay's own inside them)
              K.bar([1.03, 0.218, sd * 0.34], [1.26, 0.215, sd * 0.62], 0.014, STL, { n: hi ? 4 : 3 });   // the front lower arms
              K.bar([-0.86, 0.192, sd * 0.52], [-1.28, 0.3, sd * 0.6], 0.022, STL, { n: hi ? 4 : 3 }); }   // the twist beam's trailing arms, their feet under the pan's end
            K.bar([-1.04, 0.2, -0.56], [-1.04, 0.2, 0.56], 0.028, STL, { n: hi ? 6 : 3 });   // the beam across
            if (hi) {
              for (const x of [-0.52, -0.26, 0, 0.26, 0.52]) tub(x - 0.012, x + 0.012, 0, 0.56, 0.16, 0.166, 0.006, BAT2);   // the case's pressed ribs
              for (const sd of [-1, 1]) {
                K.box(0.01, 0.166, sd * 0.64, 1.62, 0.04, 0.036, 0, ALU2, null, false);   // its frame's side rails, bolted to the sills
                for (let i = 0; i < 6; i++) K.cyl([-0.7 + i * 0.284, 0.158, sd * 0.64], [-0.7 + i * 0.284, 0.166, sd * 0.64], 0.011, ALU, { n: 4, capB: null });
                K.bar([0.8, 0.196, sd * 0.12], [0.98, 0.34, sd * 0.12], 0.022, OR, { n: 4 });   // the high-voltage cables, up to the inverter's (the bay's)
                K.bar([0.8, 0.2, sd * 0.3], [1.5, 0.215, sd * 0.33], 0.012, RUB, { n: 3 });   // the case's coolant hoses, forward along the tray to the pump
                K.bar([-0.86, 0.2, sd * 0.7], [0.86, 0.2, sd * 0.7], 0.005, CU, { n: 3 });   // the brake lines along the sills, to the wheels
                K.bar([0.86, 0.2, sd * 0.7], [1.2, 0.33, sd * 0.6], 0.005, CU, { n: 3 }); K.bar([-0.86, 0.2, sd * 0.7], [-1.2, 0.31, sd * 0.6], 0.005, CU, { n: 3 });
                K.bar([-0.8, 0.2, sd * 0.66], [-1.24, 0.33, sd * 0.61], 0.006, RUB, { n: 3 });   // the hand brake's cables
                K.bar([1.03, 0.212, sd * 0.2], [1.03, 0.218, sd * 0.34], 0.012, STL, { n: 3 });
                K.bar([0.94, 0.222, sd * 0.4], [1.26, 0.215, sd * 0.62], 0.012, STL, { n: 4 });   // the arms' rear legs
                K.bar([1.42, 0.26, sd * Z0], [1.36, 0.275, sd * 0.62], 0.008, STL, { n: 3 });   // the track rods
                K.cyl([1.26, 0.329, sd * 0.38], [1.26, 0.323, sd * 0.45], 0.048, RUB, { n: 6, capA: null, capB: null, r2: 0.03 });   // the shafts' boots
                K.cyl([1.26, 0.316, sd * 0.53], [1.26, 0.311, sd * 0.6], 0.03, RUB, { n: 6, capA: null, capB: null, r2: 0.048 });
                K.cyl([-1.2, 0.262, sd * 0.5], [-1.2, 0.29, sd * 0.5], 0.062, STL, { n: 8, capB: null, r2: 0.075 });   // the springs' pans on the beam's arms
                for (const x of [-0.8, 0.78]) K.box(x, 0.196, sd * 0.745, 0.09, 0.018, 0.024, 0, STL, null, false);   // the jacking points under the sills
                for (const x of [1.3, 1.44, 1.58]) K.box(x, 0.2265, sd * 0.31, 0.012, 0.003, 0.012, 0, ALU, null, false);   // the trays' screws
                for (const x of [-1.86, -1.7]) K.box(x, 0.236, sd * 0.6, 0.012, 0.003, 0.012, 0, ALU, null, false); }
              K.bar([-0.78, 0.196, 0.42], [-1.0, 0.25, 0.48], 0.018, OR, { n: 4 }); K.bar([-1.0, 0.25, 0.48], [-1.5, 0.36, 0.6], 0.018, OR, { n: 4 });   // the charge port's cable (the right rear quarter)
              for (const z of [-0.4, -0.2, 0, 0.2, 0.4]) fc([[1.68, 0.2285, z - 0.035], [1.8, 0.2455, z - 0.035], [1.8, 0.2455, z + 0.035], [1.68, 0.2285, z + 0.035]], PAN, [0, -1, 0]);   // the nose tray's cooling slots
              for (const z of [-0.36, -0.12, 0.12, 0.36]) fc([[-1.84, 0.2515, z - 0.012], [-1.7, 0.2345, z - 0.012], [-1.7, 0.2345, z + 0.012], [-1.84, 0.2515, z + 0.012]], STL, [0, -1, 0]);   // the rear tray's ribs
              K.box(0.01, 0.158, 0, 0.1, 0.008, 0.16, 0, ALU, null, false);   // the case's service plate
            }
          }, { sub: 'dno', noCrush: true }); }
      },
    },
  });
})();
