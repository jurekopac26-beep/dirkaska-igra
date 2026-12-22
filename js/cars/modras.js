/* Vehicle 'modras' — MODRAS V10: a modern mid-engined V10 supercar. Signature features: 1) sharp hexagonal intakes in the nose and the
   flanks, 2) arrow-shaped headlamps, 3) a glass engine cover showing the V10, 4) a rear spoiler over hexagonal tail lamps, 5) a wedge profile
   with a low cabin. L 4.52 W 1.93 H 1.17, wheelbase 2.62, overhangs F 0.90 R 1.00 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the black housing on the nose's slope (its inner part, the black a frame round it; u out from the car's middle,
  // v up; metres round z 0.6, y 0.462): every option takes this outline, lying on the slope (mounts.zarometi.tilt)
  const ARROW = [[-0.19, -0.066], [0.15, -0.0101], [0.1526, 0.0475], [0.1027, 0.0518], [-0.2155, -0.023]];
  VEHICLE_DEFS.push({
    id: 'modras', name: 'MODRAS V10', cat: 'super', ord: 3, drive: 'AWD',
    desc: 'Sodoben superšportnik z V10 na sredini in ostrimi šesterokotnimi linijami.',
    phys: { mass: 1450, a: 1.36, b: 1.26, kI: 1.25, kw: 470, redline: 8700, idle: 1000, gears: [3.3, 2.5, 2, 1.66, 1.42, 1.24, 1.1], final: 3.37, rw: 0.33, cDrag: 0.35, len: 4.52, wid: 1.93, steerMax: 0.6,
      tracK: 1.2, brakeK: 1.1, spinK: 0.25, aiGap: 7.5, aiPass: 4 },   // (aiGap / aiPass: its AI follows further back and passes wider: fewer pile-ups on the Nordschleife, tests/fleet.test.js 8b)
    arc: { amax: 1.84, kv: 2.1, rmin: 4.7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.03, out: 0.95, turn: 1.08, w: 0.98 },   // (the AWD layer: steady, straightens quickly; its own turn)
    stats: { power: 10, grip: 9, weight: 5, drift: 4 },
    price: 110000, pk: 'open', field: ['modras'],
    snd: { kind: 'v10', hz: 1.1, loud: 1.1 },
    expect: { t100: [2.19, 2.57], vmax: [268, 284], latG: [2.35, 2.45], d100: [21, 23.2] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps', wiperFront: 'windscreen wiper' },
    parts: { set: 'race', ht: 1.17, y0: 0.15,
      // (as KOLIBRI's: each head lamp (its black housing on the nose's slope, the lens, the day-light blade) a part of its own, mounted on
      // the front bumper (the nose: they go with it); a hit on its corner knocks it out. The hexagonal tail lamps likewise, each side's
      // black cluster with its two lamps; the wiper at the windscreen's foot)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.96, lz: -0.6, f: 0.29, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.96, lz: 0.6, f: 0.29, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -1.0, lz: -0.62, f: 0.69 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -1.0, lz: 0.62, f: 0.69 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.36, lz: -0.09, f: 0.71 },
      },
      over: {
        wing: { f: 0.75, m: 4 },
        // (where the look has them: the glass engine cover over the engine behind the cabin, the mirrors at the windscreen's base over the
        // front wheel, the quarters with the haunches' tops and the buttresses)
        trunk: { lx: -0.69, y: 1 }, mirrorL: { lx: 0.31, lz: -0.94, y: 0.84 }, mirrorR: { lx: 0.31, lz: 0.94, y: 0.84 }, quarterL: { lx: -0.465, y: 0.64, h: 0.12 }, quarterR: { lx: -0.465, y: 0.64, h: 0.12 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the deck over the tail lamps, in the wing's part (in place of the
    // blade on its struts); the head lamps in the black housings on the nose's slope (the slope leaning back lean per metre up), in place of
    // the lens and the day-light blade, in the lamps' parts; the rims
    mounts: {
      krilo: { x: -2.15, w: 0.78, part: 'wing', front: -1.76 },
      zarometi: { x: 2.151, y0: 0.462, lean: 0.9745, tilt: true, zc: 0.6, yc: 0.462, s: 0.4, hosts: ['headL', 'headR'], shape: ARROW, bulge: 0, ringW: 0.006 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit round the nose's face and the tail (in place of the splitter under the nose and the
      // diffuser under the tail's black bumper; the skirts between the arches); the bonnet between the fenders' crests, from the windscreen's
      // base to the head lamps' slope; the grille in the slim middle intake; the indicators in the hexagonal intakes' outer tops, on the front
      // fenders behind the arches, on the rear bumper beside the lamps, the mirrors' noses (stock: none); the rally lamps in the hexagonal
      // intakes, on a bar before the slope, in the middle intake, at the roof's front edge, a pod over the nose
      aero: { xf: 2.263, xr: -2.263, w: 0.7, yf: 0.1, yr: 0.24, sill: [-0.86, 0.96], ws: 0.88, ys: 0.13, lipF: [2.16, 0.07, 0.24, 0.03, 1.66],
        lipR: [-2.12, 0.14, 0.32, 0.1, 1.36], exh: [0.24, 0.046], archIn: 0 },
      hauba: { x0: 0.92, x1: 2.0, w: 0.5, cells: 3 },
      maska: { x: 2.263, y0: 0.153, lean: 0, yc: 0.153, w: 0.46, h: 0.07, part: 'bumperF' },
      zmigavci: { front: { x: 2.263, y: 0.3, z: 0.7, w: 0.1, h: 0.03, part: 'bumperF' }, side: { x: 0.95, y: 0.5, z: 0.9464, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.263, y: 0.6, z: 0.7, part: 'bumperR' }, mirror: { x: 0.7655, y: 0.85, z: 0.94, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.258, 0.24, 0.55], nose: [2.17, 0.44], intake: [2.263, 0.153, 0.46, 0.07], roof: [-0.13, 0.55], pod: [2.1, 0.485, 0.685, 0.58], foot: 0.35,
        part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of each side's hexagonal cluster (its two lamps), a band across the tail between them
      // (in the body); the exhaust's tips where the stock four are (between each side's pair); no boot lid: the deck is the glass engine
      // cover (the V10 seen through it); the tow points on the faces (in front over the middle intake, behind on the black bumper); the
      // mudflaps behind the wheels, the sills' guards between the arches
      zadnje_luci: { x: -2.245, zc: 0.6, yc: 0.848, w: 0.14, h: 0.3, s: 1.2, shape: [[-0.2, -0.075], [0.19, -0.075], [0.19, 0.074], [-0.2, 0.074]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.265, y: 0.848, w: 0.34, h: 0.05, part: 'body' } },
      auspuh: { x: -2.31, y: 0.4, z: 0.24, r: 0.046, len: 0.14, part: 'bumperR', valve: true, drumX: -2.13, pipeX: -1.65, straightX: -1.98 },
      vlecne_kljuke: { f: [2.263, 0.26, -0.15], r: [-2.263, 0.62, 0.4], behindLamps: true },
      lovilci_blata: { x: [0.96, -1.66], z: [0.62, 0.9], y: [0.33, 0.07], sill: [-0.84, 0.94, 0.15, 0.88], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) the sunroof and the scoop on the short roof (between the rear window's top and the windscreen's), the aerials on
      // it (the rod by its right edge, the fins at its rear middle, the stub and the whip behind the rally lamps' bar), the louvres on the
      // glass engine cover (between its frames), in the cover's part
      streha: { x0: -0.62, x1: -0.22, xf: -0.25, xr: -0.52, back: -0.64, part: 'body' },
      stresna_zajemalka: { x: -0.16, z: 0, back: -0.64, part: 'body' },
      antena: { x: -0.45, z: 0.45, fin: [-0.62, 0], front: [-0.27, 0.45], whip: -0.4, part: 'body' },
      zaluzije: { x0: -1.72, y0: 0.975, x1: -0.84, y1: 0.975, w: 0.5, part: 'trunk' },

      // (js/deli/bok.js) the mirrors (the stock ones' places), the doors (inside their shut lines, the sill to the belt; the handle; the glass
      // from the post behind it to the A-pillar's line; its frame), the brakes, the wheel nuts (five: the rims' five spokes)
      ogledala: { x: 0.7, y: 0.85, z: 0.94, w: 0.13, h: 0.075, d: 0.17, z0: 0.86 },
      vrata: { x: [-0.38, 0.88], y: [0.32, 0.76], handle: [-0.3, 0.72, 0.932, 0.13, 0.024], win: [[-0.38, 0.06], [0.58, 0.06], [-0.1, 0.92], [-0.38, 0.92]],
        netIn: -0.009, frame: [-0.4, -0.38, 0.92, 0.96] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the roof and the bonnet (not over the glass); the decals on the doors and behind
      // the rear arches, on the bonnet, on the roof; the sun strip across the windscreen's top; the calipers; the fuel cap on the right
      // haunch behind the rear arch (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.2, 0.38], x: [[-0.66, -0.12], [0.92, 2.06]] },
      nalepke: { side: [[-0.38, 0.88], [-2.2, -1.68]], y: [0.6, 0.74], hood: { x: [1.38, 1.84], z: [0.05, 0.35] }, roof: { x: [-0.62, -0.16] } },
      soncni_pas: { x: [-0.1, 0.05] }, zamasek: { x: -1.95, y: 0.75, z: 0.9471, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the V10 under the glass cover: the filter on its left bank, the ECU on its right
      // front, the turbos behind it; the battery in the luggage tub under the bonnet; the struts and bars at the wheels
      filter_zraka: { x: -1.55, y: 0.54, z: -0.17 }, akumulator: { x: 1.75, y: 0.2, z: -0.38 }, turbo: { x: -1.55, y: 0.54, z: 0.17, twin: [-0.06, 0.03] },
      cip: { x: -0.95, y: 0.6, z: 0.35 },
      vzmeti: { in: 0.17, top: 0.7 }, amortizerji: { in: 0.17, top: 0.7 }, stabilizatorji: { in: 0.12, floor: [0.155, 0.2] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, a wedge from the nose to the roof (the bonnet and the windscreen at
    // nearly one slope), the low cabin, the deck falling to the tail. The standard regions split it, but the nose's whole front segment (the
    // head lamps' slope, its sides, the face with the intakes) is the front bumper's and the bonnet ends behind it; the deck (the glass engine
    // cover: glass slopes either side of the clear middle, the V10's top seen through it, the black vent behind) is the boot lid ('trunk')
    look: {
      hi: true, budget: { outer: 1600, inner: 2150 }, budgetHi: { inner: 2650 },   // (the inner block over a car's 800 / 1200, as KOLIBRI's; drawn only once a door opens, a pane breaks or a part is off: its cabin (the dashboard, the display, the console, the wheel, the bucket seats, the doors' cards), the V10's bay and the front's; Visoki adds only to the bays)
      body: { len: 4.52, wid: 1.93, roofY: 1.175, wz: 0.16,
        //       x      w      yb    ybelt  wt     yt     cr      kind  tuck
        secs: [[-2.26, 0.87, 0.24, 0.82, 0.77, 0.955, -0.015, 'b', 0.08],     // the tail: the deck's lip over the tail lamps, the diffuser's kick under it
          [-2.06, 0.94, 0.16, 0.845, 0.79, 0.99, -0.03, 'b', 0.1],            // the rear bumper's front edge; the black vent behind the glass cover
          [-1.75, 0.96, 0.13, 0.86, 0.75, 1.02, -0.045, 'b', 0.12],           // the haunches; the glass cover (its clear middle flat at 0.975) from here
          [-1.26, 0.965, 0.12, 0.865, 0.69, 1.06, -0.085, 'b', 0.12],         // the rear axle
          [-0.8, 0.95, 0.12, 0.835, 0.61, 1.1, -0.125, 'gr', 0.12],           // the cover's front: the rear window rises steeply from here
          [-0.66, 0.94, 0.12, 0.815, 0.56, 1.143, 0.022, 'r', 0.12],          // the roof's rear edge (flat on top: the start number lies there)
          [-0.4, 0.932, 0.12, 0.79, 0.575, 1.148, 0.022, 'r', 0.12],          // the roof (the door's rear edge)
          [-0.12, 0.932, 0.12, 0.78, 0.585, 1.143, 0.022, 'gf', 0.12],        // the windscreen's top
          [0.9, 0.945, 0.12, 0.75, 0.75, 0.85, 0, 'b', 0.12],                 // the windscreen's base over the front wheel's back (the cowl; the door's front edge)
          [1.36, 0.958, 0.12, 0.74, 0.82, 0.79, -0.032, 'b', 0.12],           // the front axle: the fenders' crests over the lower bonnet
          [1.85, 0.935, 0.12, 0.63, 0.8, 0.675, -0.026, 'b', 0.12],
          [2.08, 0.9, 0.11, 0.48, 0.79, 0.54, -0.012, 'b', 0.11],             // the bonnet's front edge: the head lamps' slope from here
          [2.26, 0.83, 0.1, 0.29, 0.75, 0.35, 0, 'b', 0.08]],                 // the nose: the bumper's face with the intakes
        eye: { x: -0.38, y: 0.98, near: 0.2, tilt: 0.05, style: 'closed' },   // (low, under the roof's peak)
        door: [0.9, -0.4], bumpF: 0.18, bumpR: 0.2, bumpY: [0.4, 0.6],
        engine: [-1.25, 1.0], engRear: true,                                 // (the V10 under the glass cover)
        crush: { x0: -0.8, x1: 0.1, z: 0.62 } },                             // (the roof between the rear window and the windscreen's top)
      wheels: { style: 'std', spokes: 5, w: 0.25, wR: 0.3, rimK: 0.74, rim: [0.56, 0.57, 0.6], cap: [0.16, 0.16, 0.17], gap: 0.045 },
      regions: (std) => std.map(r => r.part === 'hood' ? Object.assign({}, r, { x: [r.x[0], 2.08] })
        : r.part === 'bumperF' ? Object.assign({}, r, { bands: ['tuck', 'side', 'window', 'edge', 'crown'], y: [-1, 2] }) : r),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, TRIM = [0.12, 0.12, 0.12], BAY = [0.1, 0.1, 0.11], MESH = [0.2, 0.2, 0.21];
        const RED = [0.76, 0.09, 0.06], ALU = [0.66, 0.67, 0.7], METAL = [0.36, 0.37, 0.39], DRL = [0.94, 0.96, 1], SEAT = [0.44, 0.1, 0.07];
        const AF = K.arches[0], AR = K.arches[1], XS0 = AR.x + AR.half, XS1 = AF.x - AF.half;   // (the sills: from the rear arch to the front one)
        const COV = [-1.75, -0.8], VENT = [-2.06, -1.75];                                    // (the glass cover, the vent behind it)
        // a flat polygon wound to face nrm (its first three points decide, as K.face's do)
        const face = (pts, col, nrm, o) => { const a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          K.face(n[0] * nrm[0] + n[1] * nrm[1] + n[2] * nrm[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: the paint; the tucks black (the sills, the bumpers' lips, the arches' ledges); the windscreen, the side windows and the
        //      rear window glass; the deck: the glass cover's slopes, its clear middle (the bay's dark under the glass), the black vent ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return B;
          if (kind === 'gf') return e === 1 || e === 7 ? P : G;
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : e === 2 || e === 6 ? B : P;   // (the buttress behind the quarter window black: the intake)
          if (e >= 3 && e <= 5 && at.x > COV[0] && at.x < COV[1]) return e === 4 ? BAY : G;
          if (e >= 3 && e <= 5 && at.x > VENT[0] && at.x < VENT[1]) return MESH;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, colLow: B } } });
        const D2 = L.decal, top = (x, z) => L.topY(x, z);
        // ---- the glasshouse: the A-pillars and the roof rails black (a visor), the windows' seals, the black post behind the door glass; the
        //      buttress's intake behind the quarter window, tapering back to a point (one long dark shape with the glass) ----
        D2.band([[-0.659, 0.86], [0.899, 0.86], [0.899, 1], [-0.659, 1]], B, null, 0.008);
        D2.band([[-0.659, 0], [0.899, 0], [0.899, 0.06], [-0.659, 0.06]], B, null, 0.008);
        D2.band([[-0.45, 0], [-0.401, 0], [-0.401, 1], [-0.45, 1]], B, null, 0.009);
        D2.band([[-0.77, 0.1], [-1.06, 0.3], [-0.86, 1], [-0.77, 1]], B, null, 0.012);
        // ---- the flanks: the lower door scooped (a darker shade) back into the hexagonal intake ahead of the rear wheel (its surround, the
        //      dark hole), the black sills, a line over them ----
        D2.side([[0.97, 0.3], [0.97, 0.41], [-0.42, 0.575], [-0.6, 0.36], [-0.6, 0.3]], K.shade(P, 0.66), null, 0.004);
        D2.side([[0.97, 0.41], [-0.42, 0.575], [-0.42, 0.59], [0.97, 0.425]], K.shade(P, 1.22), null, 0.005);   // (the crease's lit edge over it)
        const hexI = [[-0.42, 0.55], [-0.52, 0.75], [-0.805, 0.77], [-0.868, 0.6], [-0.805, 0.38], [-0.52, 0.36]];
        D2.side(hexI, TRIM, null, 0.006);
        D2.side(hexI.map(([x, y]) => [-0.66 + (x + 0.66) * 0.76 - 0.012, 0.55 + (y - 0.55) * 0.72 - 0.02]), B, null, 0.01);
        D2.side([[-0.47, 0.548], [-0.82, 0.548], [-0.82, 0.562], [-0.47, 0.562]], P, null, 0.013);   // (a blade across it, as in the nose's)
        D2.side([[XS0 + 0.01, 0.2], [XS1 - 0.01, 0.2], [XS1 - 0.01, 0.31], [XS0 + 0.01, 0.31]], B, null, 0.006);
        D2.side([[XS0 + 0.03, 0.316], [XS1 - 0.03, 0.316], [XS1 - 0.06, 0.328], [XS0 + 0.03, 0.328]], S, null, 0.006);
        // ---- the glass cover's frame (black, along its outer edges) ----
        for (const sd of [-1, 1]) for (const [x0, x1, z0, z1] of [[-0.801, -1.259, 0.575, 0.655], [-1.261, -1.749, 0.655, 0.715]])
          D2.top([[x0, sd * z0], [x1, sd * z1], [x1, sd * (z1 + 0.035)], [x0, sd * (z0 + 0.035)]], B, 0.006);
        for (const x of [-1.8, -1.87, -1.94, -2.01]) K.box(x, top(x, 0) + 0.006, 0, 0.022, 0.016, 1.42, 0, B, null, true, { part: 'trunk' });   // (the vent's louvres)
        // ---- the V10 under the glass: its two banks' red cam covers with five coil packs each, the intake plenum between them ----
        const yB = top(-1.24, 0);
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.box(-1.24, yB - 0.004, sd * 0.15, 0.82, 0.042, 0.1, 0, RED, null, true);
            for (let i = 0; i < 5; i++) K.rect(-1.56 + i * 0.16, yB + 0.04, sd * 0.15, 0.05, 0.05, B, { dir: 'y' });
          }
          K.box(-1.26, yB - 0.004, 0, 0.66, 0.056, 0.11, 0, ALU, null, true);
        });
        // ---- the nose: the head lamps on the slope at its corners (a black housing: the lens, a day-light blade swept from it to the outer
        //      corner, an arrow), the hexagonal intakes in its face (a blade across each), the slim middle intake, the splitter: the front bumper's ----
        const on = (sd, x, z, l) => [x, top(x, z) + (l || 0.006), sd * z], up = [0.6, 0.8, 0];
        // (each lamp a part of its own, on the bumper: headL, headR; the garage's in place of the lens and the blade: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const o = { host: sd < 0 ? 'headL' : 'headR' };
          K.headLamp(2.196, top(2.196, 0.47) + 0.004, sd * 0.47, 0.03, { shape: 'rect', w: 0.14, h: 0.028, ring: null, host: o.host });
          face([[2.202, 0.535], [2.19, 0.535], [2.108, 0.722], [2.118, 0.73]].map(([x, z]) => on(sd, x, z, 0.009)), DRL, up, o); } });
        for (const sd of [-1, 1]) {
          const o = { host: sd < 0 ? 'headL' : 'headR' };
          face([[2.225, 0.38], [2.165, 0.775], [2.102, 0.778], [2.096, 0.72], [2.175, 0.35]].map(([x, z]) => on(sd, x, z)), B, up, o);
          D2.band([[2.104, 0.5], [2.176, 0.4], [2.166, 0.999], [2.102, 0.999]], B, [sd], 0.006, o);   // (each lamp wrapping round the corner)
          const hx = (pts, col) => face(pts.map(([z, y]) => [2.263, y, sd * z]), col, [1, 0, 0], { host: 'bumperF' });
          hx([[0.3, 0.25], [0.36, 0.33], [0.72, 0.325], [0.81, 0.25], [0.75, 0.14], [0.37, 0.135]], B);
          hx([[0.31, 0.243], [0.79, 0.243], [0.79, 0.257], [0.31, 0.257]], P);
        }
        K.deli('maska', () => face([[-0.25, 0.13], [-0.23, 0.19], [0.23, 0.19], [0.25, 0.13], [0.23, 0.115], [-0.23, 0.115]].map(([z, y]) => [2.263, y, z]), B, [1, 0, 0], { host: 'bumperF' }));   // (the garage's grille in its place: mounts.maska)
        let chin = false;   // (the stock splitter drawn: no garage kit fitted, K.deli('aero'); so the stock diffuser too, in its place in the tail)
        let exG = 0;        // (the garage's exhaust fitted, its option, K.deli('auspuh'); 0: the stock tips, so the stock silencer too, in the engine bay)
        K.part('bumperF', () => {
          K.deli('aero', () => { K.box(2.16, 0.07, 0, 0.24, 0.03, 1.66, 0, B); chin = true; });   // (the garage's kit in its place: mounts.aero)
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's in the intakes, before the slope, the roof: mounts.relijske_luci)
        }, { hinge: [[2.2, 0.12, -0.7], [2.2, 0.12, 0.7]] });
        K.deli('zmigavci', () => {});   // (stock: none; the garage's in the intakes, on the front fenders, the rear bumper, the mirrors)
        K.part('hood', () => K.deli('hauba', () => {}));   // (stock: none; the garage's bonnet top between the fenders: mounts.hauba)
        // ---- the tail: the hexagonal tail lamps in black clusters under the spoiler, a vent between them; the lower bumper black: its mesh, two
        //      pairs of hexagonal tail pipes in bright bezels, the diffuser's fins ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (each side's cluster a part of its own, its lamps with it; the garage's in their place)
          face([[0.36, 0.848], [0.4, 0.922], [0.77, 0.925], [0.832, 0.85], [0.79, 0.772], [0.4, 0.768]].map(([z, y]) => [-2.263, y, sd * z]), B, [-1, 0, 0], { host: tp });
          K.tailLamp(-2.26, 0.849, sd * 0.69, 0.15, 0.15, { round: true, n: 6, host: tp });
          K.tailLamp(-2.26, 0.849, sd * 0.52, 0.12, 0.12, { round: true, n: 6, host: tp });
        } });
        K.grille(-2.262, 0.695, 0, 1.2, 0.1, { dir: -1, slats: 2, col: B, slatCol: MESH, part: 'body' });
        K.part('bumperR', () => {
          K.grille(-2.262, 0.52, 0, 1.5, 0.1, { dir: -1, slats: 2, col: B, slatCol: [0.24, 0.24, 0.25] });
          exG = K.deli('auspuh', () => { for (const z of [-0.31, -0.17, 0.17, 0.31]) { K.exhaust(-2.31, 0.4, z, 0.046, 0.14, { n: 6, col: [0.55, 0.55, 0.57] }); K.discX(-2.302, 0.4, z, 0.064, 6, [0.72, 0.73, 0.76], -1); } });   // (the garage's: mounts.auspuh)
          if (chin) K.box(-2.12, 0.14, 0, 0.32, 0.1, 1.36, 0, B, null, true);   // the diffuser (with the splitter, K.deli('aero')), its fins
          for (const z of [-0.5, -0.2, 0.2, 0.5]) K.rect(-2.282, 0.19, z, 0.022, 0.1, TRIM, { dir: '-x' });
        }, { hinge: [[-2.2, 0.26, -0.7], [-2.2, 0.26, 0.7]] });
        // ---- the rear spoiler: a blade over the tail lamps on two struts, black end plates (never crushed with the roof) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-2.04, 1.012, -2.31, 1.058, 0.036, -0.85, 0.85, P);
          for (const sd of [-1, 1]) { K.box(-2.16, 0.95, sd * 0.6, 0.12, 0.09, 0.03, 0, B); K.endplate([[-2.03, 1.0], [-2.32, 1.045], [-2.32, 1.105], [-2.05, 1.06]], sd * 0.862, 0.016, B); }
        }), { noCrush: true, noDent: true, hinge: [[-2.06, 1.02, -0.6], [-2.06, 1.02, 0.6]] });
        // ---- the door mirrors on black stalks, the wiper ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.7, 0.85, sd * 0.94, { w: 0.13, h: 0.075, d: 0.17, arm: B, z0: sd * 0.86 }); });   // (the garage's in their place: mounts.ogledala)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's tow points, mudflaps and sills' guards)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });   // (stock: none; the garage's on the roof)
        K.part('trunk', () => K.deli('zaluzije', () => {}));   // (stock: none; the garage's louvres on the glass engine cover)
        K.deli('vrata', () => {});   // (stock: no handles; the garage's doors: mounts.vrata)
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek', 'soncni_pas']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, the fuel cap, the windscreen's top)
        K.bar([0.87, top(0.87, -0.5) + 0.012, -0.5], [0.76, top(0.76, 0.32) + 0.012, 0.32], 0.009, B, { n: 4, part: 'wiperFront' });
        // ---- the dashboard's top under the windscreen, in the outer shell (one-sided; the lining's colour: matte, no clear coat's sky on it,
        //      which a painted face turned up this far shows as a white glare): from the seat every sight line under the cowl meets it,
        //      none goes on into the nose; from outside the glass hides it ----
        face([[0.2, 0.62, -0.74], [0.2, 0.62, 0.74], [0.895, 0.846, 0.74], [0.895, 0.846, -0.74]], K.lining, [-0.3, 1, 0], { part: 'body' });
        for (const id of ['vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: mounts; the turbo, the filter, the battery and the control box in the bays below)
        K.hinge('hood', [0.91, 0.85, -0.6], [0.91, 0.85, 0.6]);
        K.hinge('trunk', [-0.8, 1.0, -0.5], [-0.8, 1.0, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.89, 0.3, sd * 0.93], [0.89, 0.8, sd * 0.93]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (the body's sub-range 'dno'). A
        //      mid-engined car with four driven wheels: a flat carbon floor from the splitter's heel to the diffuser, a tunnel down its middle
        //      with the propeller shaft from the engine to the front differential, the tank's two halves beside it, the engine's guard; the open
        //      bays between the wheels (the differentials, the half shafts, the subframes' rails, the lower wishbones, the engine's dry sump at
        //      the rear), the exhaust's bay behind (the gearbox, the two pipes, the silencer on its hangers; with the garage's exhaust its heat
        //      shield instead). Visoki: the rack and its rods, the anti-roll bars (clear of the garage's: mounts.stabilizatorji), the boots, the
        //      uprights' feet, the brake lines with their clips, the guard's slots, the drains, the cross-members, the skid blocks, the jacks'
        //      feet, the joints and fasteners. Nothing under the shell's foot, nothing over the cabin's carpet but in the bays ----
        { const CFL = [0.085, 0.085, 0.095], CFL2 = [0.12, 0.12, 0.13], PLK = [0.33, 0.23, 0.14], STL = [0.22, 0.22, 0.235], RUB = [0.05, 0.05, 0.055], CU = [0.5, 0.3, 0.16], SS = [0.5, 0.48, 0.45],
            AL = [0.48, 0.49, 0.51], AL2 = [0.38, 0.39, 0.41], AL3 = [0.27, 0.28, 0.3];
          const hi = K.hi, XF = AF.x, XR = AR.x, HF = K.hw - 0.25, HR = K.hw - 0.31, WZ = 0.6, TW = 0.07;   // (HF, HR: the tyres' inner faces, front and rear; WZ: the floor's half width between the wheels; TW: the tunnel's)
          const FL = [[2.25, 0.111], [1.95, 0.128], [1.72, 0.132], [1.0, 0.135], [-1.64, 0.135], [-1.96, 0.156], [-2.25, 0.25]];   // (the floor's height along the car: just over the shell's foot)
          const fy = (x) => { for (let i = 1; i < FL.length; i++) if (x >= FL[i][0]) { const [a, b] = [FL[i - 1], FL[i]]; return b[1] + (a[1] - b[1]) * Math.min(1, (x - b[0]) / (a[0] - b[0])); } return 0.25; };
          const fo = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const DN = [0, -1, 0], at = (x0, x1, y0, y1, z0, z1, col) => fo([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || CFL, DN);
          const pan = (x0, x1, z0, z1, col, d) => at(x0, x1, fy(x0) - (d || 0), fy(x1) - (d || 0), z0, z1, col);   // (a strip of the floor from x0 to x1, from z0 to z1, d under it)
          const run = (L, zi) => { for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], ya = fy(a[0]), yb = fy(b[0]);   // (x, the half width: right across, or from zi out on both sides)
            for (const s of zi ? [-1, 1] : [1]) fo([[a[0], ya, zi ? s * zi : -a[1]], [b[0], yb, zi ? s * zi : -b[1]], [b[0], yb, s * b[1]], [a[0], ya, s * a[1]]], CFL, DN); } };
          const wall = (x, y0, y1, w, s) => fo([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], CFL, [s, 0, 0]);
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fo(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fo([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a round case seen from below, up to top: along the car (xc null) or across it at xc, from a to b, its radius r, its axis at y; ends: its faces)
          const belly = (xc, a, b, y, r, top, col, n, ends) => { const e = Math.asin(Math.min(1, (top - y) / r)), T = Array.from({ length: n + 1 }, (_, i) => -e + (Math.PI + 2 * e) * i / n);
            const pt = (q, t) => xc == null ? [q, y - r * Math.sin(t), r * Math.cos(t)] : [xc + r * Math.cos(t), y - r * Math.sin(t), q];
            for (let i = 0; i < n; i++) { const m = (T[i] + T[i + 1]) / 2; fo([pt(a, T[i]), pt(b, T[i]), pt(b, T[i + 1]), pt(a, T[i + 1])], col, xc == null ? [0, -Math.sin(m), Math.cos(m)] : [Math.cos(m), -Math.sin(m), 0]); }
            if (ends) for (const [q, s] of [[a, Math.sign(a - b)], [b, Math.sign(b - a)]]) fo(T.map(t => pt(q, t)), col, xc == null ? [s, 0, 0] : [0, 0, s]); };
          const blade = (a, b, w) => fo([[a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]], STL, DN);
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col || STL, { n: n || 3 }), tube = (a, b, r, col, n, r2) => K.cyl(a, b, r, col, { n, r2, capA: null, capB: null });
          const F0 = 1.14, FM = 1.345, F1 = 1.62, R0 = -1.46, R1 = -1.06, E0 = -2.2, E1 = -1.64, EZ = 0.42, TF = 0.35, TR = 0.36, TE = 0.43, DX = 1.255, DY = 0.285;   // (the bays along the car: the front one, deep before FM and low under the luggage tray, the rear one, the exhaust's; their roofs; the front differential)
          K.part('body', () => {
            // the floor: the nose, ahead of the front bay, the cabin beside the tunnel, the engine, behind the rear bay, beside the exhaust's
            run([[2.25, 0.752], [1.95, 0.805], [XF + AF.half, 0.82]]); pan(F1, XF + AF.half, -WZ, WZ);
            run([[F0, WZ], [XS1, WZ]], TW); run([[XS1, 0.828], [0.4, 0.815], [-0.4, 0.812], [-0.72, 0.822]], TW);
            run([[-0.72, 0.822], [XS0, 0.832]]); pan(R1, XS0, -WZ, WZ); pan(E1, R0, -WZ, WZ);
            run([[E1, 0.838], [-1.96, 0.838], [-2.25, 0.79]], EZ); pan(-2.25, E0, -EZ, EZ); wall(-0.72, fy(-0.72), 0.168, TW, 1); at(-0.72, F0, 0.168, 0.168, -TW, TW, CFL2);
            for (const s of [-1, 1]) fo([[-0.72, 0.135, s * TW], [F0, 0.135, s * TW], [F0, 0.168, s * TW], [-0.72, 0.168, s * TW]], CFL, [0, 0, -s]);
            // the bays' roofs and ends
            at(F0, FM, TF, TF, -WZ, WZ, CFL2); at(FM, F1, 0.19, 0.19, -WZ, WZ, CFL2); wall(F0, 0.168, TF, WZ, 1); wall(FM, 0.19, TF, WZ, -1); wall(F1, 0.133, 0.19, WZ, -1);
            at(R0, R1, TR, TR, -WZ, WZ, CFL2); wall(R0, 0.135, TR, WZ, 1); wall(R1, 0.135, TR, WZ, -1);
            at(E0, E1, TE, TE, -EZ, EZ, CFL2); wall(E1, 0.135, TE, EZ, -1); wall(E0, fy(E0), TE, EZ, 1);
            for (const s of [-1, 1]) fo([[E1, 0.135, s * EZ], [-1.96, 0.156, s * EZ], [E0, fy(E0), s * EZ], [E0, TE, s * EZ], [E1, TE, s * EZ]], CFL, [0, 0, -s]);
            for (const [a, b] of [[XS1, F0], [FM, XF + AF.half], [R1, XS0], [XR - AR.half, R0]]) at(a, b, a > 0 ? TF : TR, a > 0 ? TF : TR, -WZ, WZ, CFL2);   // (over the floor's corners beside the wheels: seen only from below)
            // the tank's two halves, the engine's guard, the propeller shaft in its tunnel
            for (const s of [-1, 1]) tub(-0.68, -0.36, s * 0.3, 0.2, 0.124, 0.135, 0.008, AL3, AL2);
            pan(R1, -0.74, -0.36, 0.36, AL3, 0.002); pan(R1 + 0.03, -0.77, -0.31, 0.31, AL2, 0.004);
            rod([-0.72, 0.148, 0], [F0, 0.148, 0], 0.02, STL, hi ? 5 : 4); rod([F0, 0.16, 0], [DX - 0.04, 0.255, 0], 0.02, STL, hi ? 5 : 4);
            // the front differential, the engine's dry sump, the rear differential across it
            belly(DX, -0.19, 0.19, DY, 0.075, TF, AL2, hi ? 7 : 6, true);
            tub(R0 + 0.04, -1.175, 0, 0.14, 0.168, TR, 0, AL3, AL2); belly(XR, -0.2, 0.2, 0.29, 0.1, TR, AL2, hi ? 7 : 6, true);
            // the exhaust's bay: the gearbox (over the garage's pipes a slim one), the two pipes down from the banks, the silencer and its hangers
            if (exG > 8) belly(null, E1, -1.88, 0.465, 0.08, TE, AL2, hi ? 7 : 6, true); else belly(null, E1, -1.875, 0.36, 0.155, TE, AL2, hi ? 7 : 6, true);
            if (exG) at(-2.19, -1.9, 0.428, 0.428, -0.4, 0.4, AL2);   // (the garage's exhaust: the heat shield over it)
            else { belly(-2, -0.35, 0.35, 0.42, 0.12, 0.42, SS, hi ? 7 : 5, true);
              for (const s of [-1, 1]) { rod([-1.67, 0.43, s * 0.34], [-1.73, 0.33, s * 0.31], 0.032, SS, hi ? 5 : 4); rod([-1.73, 0.33, s * 0.31], [-1.92, 0.36, s * 0.26], 0.032, SS, hi ? 5 : 4);
                at(-2.012, -1.988, 0.297, 0.297, s * 0.2 - 0.012, s * 0.2 + 0.012, AL3); rod([-2, 0.4, s * 0.35], [-2, 0.42, s * EZ], 0.008, RUB); } }
            for (const s of [-1, 1]) {
              // the half shafts, the subframes' rails, the lower wishbones on them
              rod([DX, DY, s * 0.18], [XF, 0.33, s * HF], 0.025, STL, hi ? 5 : 4); rod([XR, 0.3, s * 0.19], [XR, 0.33, s * HR], 0.028, STL, hi ? 5 : 4);
              tub(F0, F1, s * 0.34, 0.02, 0.146, 0.165, 0, AL3); tub(R0, R1, s * 0.34, 0.02, 0.19, 0.215, 0, AL3);
              for (const [a, b] of [[F0 + 0.04, XF - 0.02], [F1 - 0.04, XF + 0.02]]) blade([a, 0.166, s * 0.35], [b, 0.168, s * HF], 0.018);
              for (const [a, b] of [[R1 - 0.03, XR + 0.02], [R0 + 0.03, XR - 0.02]]) blade([a, 0.186, s * 0.33], [b, 0.18, s * HR], 0.018); }
            if (hi) {
              // the rack before the wheels' line, the anti-roll bars (front ahead of the axle, rear behind it), the bays' cross-members
              tube([1.41, 0.168, -0.29], [1.41, 0.168, 0.29], 0.02, AL2, 6);
              rod([1.55, 0.172, -0.5], [1.55, 0.172, 0.5], 0.011, STL, 4); rod([-1.395, 0.232, -0.44], [-1.395, 0.232, 0.44], 0.012, STL, 4);
              tub(1.585, 1.61, 0, 0.32, 0.148, 0.19, 0, STL); tub(R0 + 0.008, R0 + 0.032, 0, 0.32, 0.192, 0.216, 0, STL);
              for (const x of [-1.76]) if (exG <= 8) belly(null, x + 0.008, x - 0.008, 0.36, 0.161, TE, AL3, 6);   // (the gearbox's ribs)
              if (!exG) { for (const z of [-0.26, 0.26]) belly(-2, z - 0.01, z + 0.01, 0.42, 0.125, 0.42, AL3, 7);   // (the silencer's bands, its four stubs to the tips)
                for (const z of [-0.31, -0.17, 0.17, 0.31]) rod([-2.1, 0.4, z], [E0, 0.4, z], 0.03, SS, 4); }
              for (const x of [-0.82, -0.88, -0.94, -1.0]) pan(x - 0.013, x + 0.013, -0.2, 0.2, RUB, 0.006);   // the guard's cooling slots
              for (const [x, z, y] of [[-0.8, 0.26, 0.131], [-1.02, -0.26, 0.131], [-0.52, 0.42, 0.124], [-0.52, -0.42, 0.124], [-1.22, 0.07, 0.168], [-1.35, -0.07, 0.168]]) at(x - 0.013, x + 0.013, y - 0.002, y - 0.002, z - 0.013, z + 0.013, STL);   // the engine's drains, the tank's two, the sump's
              for (const s of [-1, 1]) for (const x of [-0.6, -0.44]) at(x - 0.01, x + 0.01, 0.1225, 0.1225, s * 0.3 - 0.2, s * 0.3 + 0.2, STL);   // the tank's straps
              for (const z of [-0.55, 0, 0.55]) pan(1.66, 1.72, z - 0.045, z + 0.045, PLK, 0.006);   // the skid blocks
              for (const x of [0.85, 0.35, -0.15, -0.62]) pan(x - 0.02, x + 0.02, -0.09, 0.09, AL3, 0.004);   // the tunnel's braces under the shaft
              for (const [z, col] of [[-0.56, CU], [-0.58, RUB]]) for (const [a, b] of [[F0, 0.985], [0.985, 0.2], [0.2, XS0]]) pan(a, b, z - 0.004, z + 0.004, col, 0.003);   // the brake line to the rear, the tank's breather beside it
              for (const x of [0.9, 0.5, 0.1, -0.3, -0.8]) pan(x - 0.008, x + 0.008, -0.59, -0.55, AL3, 0.0045);   // their clips
              for (const s of [-1, 1]) {
                tube([1.41, 0.168, s * 0.29], [1.41, 0.17, s * 0.4], 0.021, RUB, 5, 0.012); rod([1.41, 0.17, s * 0.4], [XF + 0.09, 0.2, s * HF], 0.009);   // the rack's boot, the track rod
                rod([1.55, 0.172, s * 0.5], [XF + 0.06, 0.18, s * HF], 0.011); rod([-1.395, 0.232, s * 0.44], [XR - 0.05, 0.2, s * HR], 0.012);   // the bars' arms
                for (const [x, y] of [[1.55, 0.159], [-1.395, 0.218]]) at(x - 0.022, x + 0.022, y, y, s * 0.42 - 0.016, s * 0.42 + 0.016, AL2);
                for (const [x, a, b] of [[XF, [DX + 0.006, DY + 0.002, 0.19], [DX + 0.03, DY + 0.012, 0.27]], [XR, [XR, 0.3, 0.2], [XR, 0.308, 0.28]]]) { const h = x > 0 ? HF : HR;
                  tube([a[0], a[1], s * a[2]], [b[0], b[1], s * b[2]], 0.045, RUB, 6, 0.03);   // the shafts' boots
                  tub(x - 0.045, x + 0.045, s * (h - 0.012), 0.011, 0.165, 0.29, 0.002, AL2); }   // the uprights' feet
                rod([F0 + 0.02, 0.2, s * 0.54], [XF - 0.05, 0.27, s * HF], 0.004, CU); rod([R1 - 0.02, 0.2, s * 0.54], [XR + 0.05, 0.27, s * HR], 0.004, CU);   // the brake lines to the callipers
                tub(-0.62, 0.8, s * 0.66, 0.035, 0.124, 0.135, 0.01, CFL2);   // the coolant pipes' cover from the nose to the engine
                for (const x of [0.88, -0.78]) { pan(x - 0.06, x + 0.06, s * 0.68, s * 0.8, CFL2, 0.002); pan(x - 0.03, x + 0.03, s * 0.74 - 0.03, s * 0.74 + 0.03, AL, 0.005); }   // the jacks' feet
                for (const x of [0.6, 0.1, -0.4]) pan(x - 0.009, x + 0.009, s * 0.76 - 0.009, s * 0.76 + 0.009, AL, 0.002);   // the floor's fasteners
                for (const z of [0.25, 0.45]) { pan(1.68, 1.698, s * z - 0.009, s * z + 0.009, AL, 0.002); pan(-1.559, -1.541, s * z - 0.009, s * z + 0.009, AL, 0.002); }
              }
              for (const [x, w] of [[1.8, 0.78], [-0.3, 0]]) if (w) pan(x - 0.003, x + 0.003, -w, w, RUB, 0.001); else for (const s of [-1, 1]) pan(x - 0.003, x + 0.003, s > 0 ? TW : -0.8, s > 0 ? 0.8 : -TW, RUB, 0.001);   // the floor panels' joints
            }
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (seen once a part is off): the cabin, the bulkhead behind the seats; the V10's bay under the glass
        //      and the front's under the bonnet ----
        const IN = { inner: true, part: 'body' };
        // the cabin, as a modern mid-engined V10's: a low dashboard with six-sided vents, one digital display under its own hood (the rev
        // counter round the gear), a small flat-bottomed wheel with the two shift paddles behind it (no gear lever), the middle console
        // sloping down from it: the screen, the row of toggle switches, the start button under its red flap; shell bucket seats
        // in one piece with their head rests, black with the car's red leather, the belts; the tunnel with M / P / R, the electric handbrake and the
        // arm rest; the drilled pedals and the foot rest; the doors' cards with their red panels, the pull straps, the handles, the loudspeakers.
        // Nothing of it higher than the old seat backs (0.87): the roof is crushed down to the same depth as before
        const DZ = -0.35, PL = [0.1, 0.1, 0.11], PL2 = [0.16, 0.16, 0.17], PL3 = [0.24, 0.24, 0.25], CARP = [0.07, 0.07, 0.075], RED2 = [0.6, 0.12, 0.08], LIT = [0.85, 0.88, 0.92];
        const inn = (x) => Object.assign({}, IN, x);
        // a flat frame: its origin, v up in it (vx, vy), u along z, d out of it (towards the seats; f -1: forward); pl: a polygon in it, qd: a rectangle, hx: a hexagon
        const frame = (ox, oy, oz, vx, vy, f = 1) => { const n = [-vy * f, vx * f, 0], at = (u, v, d) => [ox + vx * v + n[0] * d, oy + vy * v + n[1] * d, oz + u];
          const pl = (q, d, col) => face(q.map(([u, v]) => at(u, v, d)), col, n, IN);
          return { at, pl, qd: (u, v, w, h, d, col) => pl([[u - w / 2, v - h / 2], [u + w / 2, v - h / 2], [u + w / 2, v + h / 2], [u - w / 2, v + h / 2]], d, col),
            hx: (u, v, r, d, col, k = 0.8) => pl([[u - r, v], [u - r / 2, v - r * k], [u + r / 2, v - r * k], [u + r, v], [u + r / 2, v + r * k], [u - r / 2, v + r * k]], d, col) }; };
        // -- the dashboard: right under the shell's top face, its thin front to the seats with the vents
        { const prof = (z, k) => [[0.19, 0.612], [0.17, 0.565], [0.2, 0.5], [0.36, 0.43], [0.8, 0.43], [0.8, 0.8]].map(([x, y]) => [x + k, y, z]);
          K.skin([prof(-0.8, 0.05), prof(-0.68, 0), prof(0.68, 0), prof(0.8, 0.05)], (k, e) => e === 1 || e === 2 ? PL2 : PL, PL, PL, IN);
          const F = frame(0.185, 0.532, 0, -0.42, 0.907);
          for (const z of [-0.6, -0.1, 0.1, 0.6]) { F.hx(z, 0, 0.056, 0.002, PL3, 0.62); F.hx(z, 0, 0.047, 0.004, B, 0.62); F.qd(z, 0, 0.075, 0.006, 0.006, PL3); }
          F.qd(0.35, 0.012, 0.36, 0.012, 0.003, ALU); F.qd(0.35, -0.012, 0.36, 0.026, 0.003, RED2); }   // (the passenger's side: the trim blade, the leather under it)
        // -- the display under its hood
        { K.skin([[0.17, 0.62, 0.69, 0.17], [0.2, 0.62, 0.725, 0.165], [0.5, 0.7, 0.745, 0.13]].map(([x, y0, y1, w]) => [[x, y0, DZ - w], [x, y1 - 0.02, DZ - w], [x, y1, DZ - w * 0.7], [x, y1, DZ + w * 0.7], [x, y1 - 0.02, DZ + w], [x, y0, DZ + w]]), PL, B, null, IN);
          const F = frame(0.166, 0.652, DZ, 0, 1), arc = (a0, a1, r0, r1, col) => { const e = (a, r) => [Math.sin(a) * r * 1.15, Math.cos(a) * r - 0.004]; F.pl([e(a0, r0), e(a1, r0), e(a1, r1), e(a0, r1)], 0.004, col); };
          F.qd(0, 0.002, 0.29, 0.062, 0.002, [0.03, 0.04, 0.07]);
          for (let i = 0; i < 6; i++) arc(-1.5 + i * 0.5 + 0.03, -1 + i * 0.5 - 0.03, 0.022, 0.03, i > 4 ? RED : LIT);   // (the revs, the red field last)
          F.qd(0, -0.004, 0.012, 0.018, 0.004, LIT);   // (the gear)
          for (const sd of [-1, 1]) { F.qd(sd * 0.095, 0.012, 0.05, 0.007, 0.004, sd < 0 ? [0.3, 0.55, 0.8] : [0.8, 0.62, 0.2]); F.qd(sd * 0.095, -0.006, 0.065, 0.005, 0.004, PL3); F.qd(sd * 0.095, -0.017, 0.04, 0.005, 0.004, PL3); } }
        // -- the wheel: the rim flat at the bottom, three spokes, the paddles, the column
        { const F = frame(0.03, 0.655, DZ, 0.39, 0.921), rr = 0.0155, rim = [];
          for (let i = 0; i <= 12; i++) { const a = -0.5 + i / 12 * Math.PI * 2, R = 0.162, c = Math.cos(a - Math.PI), s = Math.sin(a - Math.PI);
            const v = Math.max(-0.128, c * R), u = s * R; rim.push([[1 - rr / R, 0], [1 + rr / R, 0], [1, rr * 1.7]].map(([k, d]) => F.at(u * k, v * k, d - 0.008))); }
          K.skin(rim, B, null, null, IN);
          for (const [u, v] of [[-0.148, 0.012], [0.148, 0.012]]) K.bar(F.at(u * 0.25, 0, 0), F.at(u, v, 0), 0.012, PL3, inn({ n: 4 }));
          K.bar(F.at(0, -0.03, 0), F.at(0, -0.12, 0), 0.014, PL3, inn({ n: 4 }));
          K.cyl(F.at(0, 0, -0.012), F.at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capB: PL2 })); F.hx(0, 0, 0.016, 0.022, ALU);
          F.qd(0.034, -0.03, 0.014, 0.012, 0.022, RED);   // (the driving mode's switch)
          for (const sd of [-1, 1]) F.pl([[sd * 0.07, 0.0], [sd * 0.115, -0.03], [sd * 0.128, 0.06], [sd * 0.09, 0.055]], -0.03, ALU);
          K.cyl(F.at(0, 0, -0.012), [0.24, 0.57, DZ], 0.03, PL, inn({ n: 5 })); }
        // -- the middle console: from the dashboard down to the tunnel
        K.plate([[0.24, 0.6, 0], [0.01, 0.405, 0], [0.01, 0.2, 0], [0.5, 0.2, 0], [0.5, 0.6, 0]], 0.27, PL, IN);
        K.box(-0.32, 0.15, 0, 0.7, 0.25, 0.23, 0, PL, PL2, true, IN);
        { const F = frame(0.125, 0.5025, 0, 0.7626, 0.6468);
          F.qd(0, 0.048, 0.225, 0.1, 0.002, B); F.qd(0, 0.048, 0.2, 0.08, 0.004, [0.06, 0.1, 0.16]);   // (the screen: the map, the strip of its menu)
          F.pl([[-0.09, 0.02], [-0.01, 0.045], [0.02, 0.08], [0.01, 0.08], [-0.02, 0.05], [-0.09, 0.03]], 0.005, [0.35, 0.6, 0.85]); F.qd(0.075, 0.048, 0.03, 0.066, 0.005, PL3);
          F.qd(0, -0.034, 0.225, 0.04, 0.002, PL3);
          for (let i = -2; i <= 2; i++) K.bar(F.at(i * 0.042, -0.04, 0.002), F.at(i * 0.042, -0.026, 0.022), 0.006, ALU, inn({ n: 3 }));   // (the toggles)
          F.hx(0, -0.096, 0.042, 0.002, ALU); F.hx(0, -0.096, 0.033, 0.004, B); K.plate([[-0.024, -0.118], [0.024, -0.118], [0.03, -0.078], [-0.03, -0.078]].map(([u, v]) => F.at(u, v, 0.014)), 0.012, RED, IN); }   // (the start button under its flap)
        { const T = frame(-0.3, 0.4, 0, 1, 0);
          for (const [u, col] of [[-0.05, PL3], [0, ALU], [0.05, PL3]]) T.hx(u, 0.2, 0.022, 0.003, col);   // (M, P, R)
          T.qd(0, 0.12, 0.05, 0.035, 0.003, B); K.box(-0.18, 0.4, 0, 0.022, 0.014, 0.03, 0, ALU, null, true, IN);   // (the handbrake's switch)
          K.box(-0.46, 0.398, 0, 0.36, 0.035, 0.2, 0, SEAT, SEAT, true, IN); }
        // -- the footwells: the carpets, the mats, the toe boards, the pedals and the foot rest
        for (const sd of [-1, 1]) { const q = (x0, x1, z0, z1, y, col) => face([[x0, y, sd * z0], [x1, y, sd * z0], [x1, y, sd * z1], [x0, y, sd * z1]], col, [0, 1, 0], IN);
          q(-0.7, 0.74, 0.11, 0.84, 0.157, CARP); q(0.06, 0.7, 0.17, 0.6, 0.162, RED2); q(0.07, 0.69, 0.18, 0.59, 0.165, PL2);
          face([[0.74, 0.157, sd * 0.11], [0.74, 0.157, sd * 0.84], [0.86, 0.45, sd * 0.84], [0.86, 0.45, sd * 0.11]], CARP, [-1, 0.4, 0], IN); }
        { const F = frame(0.7, 0.25, DZ, 0.38, 0.925);
          for (const [u, v, w, h] of [[0.02, 0.01, 0.075, 0.06], [0.14, -0.01, 0.05, 0.13], [-0.18, -0.01, 0.075, 0.17]]) { F.qd(u, v, w, h, 0.02, ALU); for (const k of [-0.3, 0, 0.3]) F.qd(u, v + k * h, w * 0.7, 0.009, 0.022, B); }
          K.bar(F.at(0.02, 0.03, 0.015), [0.78, 0.44, DZ + 0.02], 0.01, PL3, inn({ n: 3 })); }
        // -- the bucket seats and the belts
        for (const sd of [-1, 1]) { const z = sd * 0.36, F = frame(-0.42, 0.31, z, -0.389, 0.921, -1), W = [];
          K.box(-0.2, 0.157, z, 0.5, 0.1, 0.44, 0, B, null, true, IN);
          K.plate([[-0.42, 0.29, z], [0.02, 0.32, z], [0.05, 0.25, z], [-0.42, 0.24, z]], 0.3, SEAT, IN);   // (the cushion, its thigh bolsters)
          for (const s of [-1, 1]) K.plate([[-0.44, 0.36, z + s * 0.195], [0.0, 0.375, z + s * 0.195], [0.05, 0.25, z + s * 0.195], [-0.44, 0.24, z + s * 0.195]], 0.085, PL2, IN);
          for (const [u, v] of [[0.2, 0], [0.25, 0.14], [0.25, 0.32], [0.14, 0.44], [0.11, 0.58], [-0.11, 0.58], [-0.14, 0.44], [-0.25, 0.32], [-0.25, 0.14], [-0.2, 0]]) W.push(F.at(u, v, -0.03));
          K.plate(W, 0.06, PL, IN);
          K.plate([[-0.14, 0], [0.14, 0], [0.15, 0.3], [0.1, 0.4], [-0.1, 0.4], [-0.15, 0.3]].map(([u, v]) => F.at(u, v, 0.015)), 0.045, SEAT, IN);
          for (const v of [0.1, 0.19, 0.28]) for (const s of [-1, 1]) F.pl([[0, v - 0.01], [s * 0.12, v + 0.02], [s * 0.12, v + 0.028], [0, v - 0.002]], 0.047, B);   // (the arrow-shaped seams)
          for (const s of [-1, 1]) { K.skin([[0.02, 0.05], [0.16, 0.1], [0.32, 0.075], [0.42, 0.02]].map(([v, d]) => [F.at(s * 0.14, v, 0.0), F.at(s * (v > 0.4 ? 0.13 : 0.24), v, 0.0), F.at(s * (v > 0.4 ? 0.13 : 0.215), v, d)]), SEAT, SEAT, SEAT, IN);
            F.qd(s * 0.055, 0.435, 0.06, 0.022, 0.002, B); }   // (the wings; the harness' slots)
          K.plate([[-0.085, 0.47], [0.085, 0.47], [0.075, 0.565], [-0.075, 0.565]].map(([u, v]) => F.at(u, v, 0.015)), 0.035, SEAT, IN);
          F.hx(0, 0.517, 0.024, 0.034, PL2);
          K.bar([-0.62, 0.83, sd * 0.66], [-0.5, 0.3, sd * 0.63], 0.014, PL3, inn({ n: 3 })); K.bar([-0.42, 0.24, z - sd * 0.25], [-0.36, 0.41, z - sd * 0.225], 0.013, PL3, inn({ n: 3 })); K.box(-0.355, 0.4, z - sd * 0.222, 0.03, 0.035, 0.03, 0, RED, null, true, IN); }   // (the belt on its reel, the buckle)
        // -- the doors' cards
        for (const sd of [-1, 1]) { const oo = { inner: true, host: sd < 0 ? 'doorL' : 'doorR' }, z = sd * 0.868, pg = (q, d, col) => face(q.map(([x, y]) => [x, y, z - sd * d]), col, [0, 0, -sd], oo);
          pg([[-0.36, 0.33], [0.84, 0.33], [0.86, 0.72], [-0.36, 0.75]], 0, PL);
          pg([[-0.3, 0.55], [-0.2, 0.7], [0.52, 0.685], [0.66, 0.58], [0.5, 0.53]], 0.004, SEAT); pg([[-0.3, 0.52], [0.5, 0.5], [0.66, 0.55], [0.67, 0.565], [0.5, 0.518], [-0.3, 0.538]], 0.004, ALU);
          K.box(0.0, 0.47, z - sd * 0.028, 0.5, 0.035, 0.056, 0, PL2, PL3, true, oo);
          K.bar([0.3, 0.6, z - sd * 0.02], [0.52, 0.62, z - sd * 0.02], 0.012, RED, { n: 3, inner: true, host: oo.host });   // (the pull strap)
          pg([[-0.02, 0.6], [0.1, 0.6], [0.12, 0.625], [0.0, 0.63]], 0.007, ALU);   // (the handle)
          pg([[0.5, 0.42], [0.545, 0.35], [0.635, 0.35], [0.68, 0.42], [0.635, 0.485], [0.545, 0.485]], 0.004, PL3); pg([[0.515, 0.42], [0.553, 0.362], [0.627, 0.362], [0.665, 0.42], [0.627, 0.473], [0.553, 0.473]], 0.006, B);   // (the loudspeaker)
          pg([[-0.28, 0.36], [0.4, 0.36], [0.4, 0.43], [-0.28, 0.43]], 0.004, PL2); }   // (the pocket)
        { const x = -0.74, w = L.prop(x, 'w') - 0.05, wt = L.prop(x, 'wt') - 0.05, yb = L.prop(x, 'yb') + 0.03, ybl = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt') - 0.04, yc = top(x, 0) - 0.04;
          K.plate([[x, yb, -w], [x, yb, w], [x, ybl, w], [x, yt, wt], [x, yc, 0.3], [x, yc, -0.3], [x, yt, -wt], [x, ybl, -w]], 0.03, TRIM, IN); }
        // ---- the engine bay under the glass cover: the V10 beneath its red covers and plenum (those the outer shell's): the block, the banks, the heads,
        //      the runners in the valley, the headers into a collector on each side, the gearbox and the silencer behind it; the dry sump's oil tank
        //      with its cooler, the coolant's tank, the two air boxes over the rear wheels with their pipe to the throttle, the control box; under
        //      the bonnet the open luggage tub with the battery, the radiators behind the nose's intakes, the brakes' servo, the washer's bottle.
        //      The hidden parts' places (the mounts above) stay free, a bank gives way to the garage's filter or turbo; on Visoki the small things ----
        { const o = { inner: true, part: 'body' }, od = (d) => Object.assign({ dir: d }, o), ob = (n, x) => Object.assign({ n }, x || {}, o), hi = !!K.hi;
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], AL3 = [0.36, 0.37, 0.4], HO = [0.1, 0.1, 0.11], EX = [0.5, 0.4, 0.3], TK = [0.86, 0.86, 0.8];
          const CF = [0.13, 0.13, 0.14], CF2 = [0.2, 0.2, 0.21], YE = [0.9, 0.75, 0.1], TUB = [0.15, 0.15, 0.16], CY = [-1.56, -1.4, -1.24, -1.08, -0.92];   // (CY: the cylinders, under the covers' coils)
          face([[-0.755, 0.185, 0.6], [-2.2, 0.222, 0.6], [-2.2, 0.222, -0.6], [-0.755, 0.185, -0.6]], BAY, [0, 1, 0], o); K.rect(-2.2, 0.56, 0, 1.2, 0.68, BAY, od('x'));   // (the floor, the tail's inner side)
          K.box(-1.24, 0.2, 0, 0.9, 0.34, 0.42, 0, METAL, null, true, o);                                     // (the block: its top stays at 0.54, the garage's filter and turbo stand on it)
          K.rect(-1.24, 0.9, 0, 0.84, 0.2, HO, od('y'));                                                      // (the valley)
          K.box(-1.685, 0.79, 0, 0.03, 0.07, 0.43, 0, AL2, null, false, o);                                   // (the chains' cover, above the garage's filter and the turbo's pipe)
          K.cyl([-1.59, 0.93, 0], [-1.73, 0.89, 0], 0.036, AL, ob(6, { capA: null, capB: AL2 }));             // (the throttle)
          const tg = K.deli('turbo', () => {}), fg = K.deli('filter_zraka', () => { for (const sd of [-1, 1]) {   // (the two air boxes, their ducts from the intakes behind the quarter windows, the pipe round the engine's back to the throttle)
            K.box(-1.36, 0.73, sd * 0.53, 0.42, 0.19, 0.22, 0, CF, CF2, true, o); K.bar([-1.16, 0.84, sd * 0.55], [-0.85, 0.93, sd * 0.69], 0.055, HO, ob(5));
            K.bar([-1.56, 0.84, sd * 0.5], [-1.76, 0.87, sd * 0.3], 0.042, HO, ob(5)); K.bar([-1.76, 0.87, sd * 0.3], [-1.76, 0.87, 0], 0.042, HO, ob(5));
            if (hi) { K.box(-1.36, 0.92, sd * 0.53, 0.36, 0.012, 0.16, 0, CF2, null, true, o); for (const x of [-1.5, -1.22]) K.rect(x, 0.88, sd * 0.418, 0.03, 0.05, AL, od(sd > 0 ? '-z' : 'z')); K.bar([-1.76, 0.87, sd * 0.27], [-1.76, 0.87, sd * 0.24], 0.047, AL, ob(5)); } } });
          if (fg > 4) K.cyl([-1.23, 0.565, -0.056], [-1.23, 0.9, -0.036], 0.042, AL, ob(6, { capA: AL2, capB: null }));   // (the riser under the plenum: the duct of the garage's filter ends in it)
          if (tg) K.bar([-1.6, 0.69, 0.33], [-1.55, 0.61, 0.2], 0.024, EX, ob(5));                             // (the feed of the garage's turbo, from the right collector)
          const pp = exG > 8, gy = pp ? 0.465 : 0.36, gr = pp ? 0.075 : 0.15;   // (pp: the garage's exhaust with its pipes under the gearbox, 9-16: a slim one over them)
          K.cyl([-1.69, gy, 0], [-1.87, gy, 0], gr, AL2, ob(8, { r2: gr * 0.73, capA: null, capB: AL3 }));   // (the gearbox)
          for (const sd of [-1, 1]) {
            const xr = sd < 0 && fg ? -1.1 : tg ? -1.45 : -1.66;   // (a bank's rear end: ahead of the garage's filter on the left, of its turbos)
            K.plate([[xr, 0.52, sd * 0.07], [-0.82, 0.52, sd * 0.07], [-0.82, 0.8, sd * 0.123], [xr, 0.8, sd * 0.123]], 0.12, METAL, o);   // (a bank, its head under the red cover, the plenum's side)
            K.box(-1.24, 0.79, sd * 0.15, 0.86, 0.178, 0.13, 0, AL, null, true, o);
            K.rect(-1.26, 0.935, sd * 0.05, 0.66, 0.07, AL2, od(sd > 0 ? 'z' : '-z'));
            CY.forEach((x, i) => { const h = [x, 0.85, sd * 0.212], e = [-1.62, 0.69 + i * 0.008, sd * (0.33 + (i & 1) * 0.02)];   // (an intake runner, a header)
              if (hi) { const m = [x - 0.03, 0.82, sd * 0.275]; K.bar([x, 0.946, sd * 0.05], [x, 0.928, sd * 0.1], 0.018, AL, ob(5)); K.bar(h, m, 0.021, EX, ob(4)); K.bar(m, e, 0.021, EX, ob(4)); }
              else { face([[x - 0.025, 0.96, sd * 0.05], [x + 0.025, 0.96, sd * 0.05], [x + 0.025, 0.935, sd * 0.09], [x - 0.025, 0.935, sd * 0.09]], AL, [0, 1, 0], o); K.bar(h, e, 0.021, EX, ob(3)); } });
            const p = [exG ? -1.77 : -1.74, 0.69, sd * 0.34], q = !exG ? [-1.93, 0.47, sd * 0.28] : pp && (sd < 0 || exG > 9) ? [-1.8, 0.34, sd * (exG === 15 ? 0.02 : 0.075)] : [-2.1, 0.37, -0.2 + sd * 0.01];
            K.bar([-1.59, 0.706, sd * 0.34], p, 0.045, EX, ob(6, { r2: 0.034 }));   // (the collector; down to the silencer, to the garage's pipe on that side (9 has the left one only, 15 one in the middle) or to its drum)
            K.bar(p, q, 0.034, EX, ob(6));
            if (exG) { const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), at = (d) => p.map((v, i) => v + (q[i] - v) * d / l);   // (the garage's exhaust: a catalyst in each down pipe, together the triangles of the stock silencer and its stubs: the inner block stays as large)
              K.cyl(at(0.06), at(0.26), 0.055, AL2, ob(7, { capA: EX, capB: EX })); }
            K.bar([-1.6, 0.955, sd * 0.226], [-0.84, 0.955, sd * 0.226], 0.009, HO, ob(3));   // (the coils' loom)
            K.bar([-1.95, 0.935, sd * 0.14], [-0.82, 0.965, sd * 0.53], 0.016, AL3, ob(4)); }   // (a brace over the bay)
          K.bar([-1.95, 0.93, -0.78], [-1.95, 0.93, 0.78], 0.02, AL3, ob(4));
          if (!exG) { K.cyl([-2, 0.42, -0.34], [-2, 0.42, 0.34], 0.11, [0.66, 0.66, 0.68], ob(8, { capA: AL3, capB: AL3 }));   // (the silencer, its four stubs to the tips)
            for (const z of [-0.31, -0.17, 0.17, 0.31]) K.bar([-2.08, 0.4, z], [-2.175, 0.4, z], 0.036, EX, ob(3)); }
          K.cyl([-1.84, 0.36, -0.5], [-1.84, 0.9, -0.5], 0.075, AL, ob(8, { capA: null, capB: HO }));   // (the dry sump's oil tank, its cooler ahead of the left rear wheel, the two lines between)
          K.box(-0.82, 0.35, -0.51, 0.06, 0.34, 0.17, 0, AL2, AL, false, o);
          for (const y of [0.62, 0.67]) K.bar([-0.85, y, -0.56], [-1.78, y, -0.54], 0.014, HO, ob(3));
          K.box(-0.84, 0.66, 0.52, 0.16, 0.205, 0.13, 0, TK, [0.74, 0.74, 0.68], false, o);   // (the coolant's tank in the right corner, its top under 0.87; its cap, its hose)
          if (!hi) K.rect(-0.86, 0.868, 0.52, 0.05, 0.05, HO, od('y'));
          K.bar([-0.9, 0.7, 0.46], [-0.84, 0.83, 0.2], 0.014, HO, ob(4));
          K.box(-0.892, 0.586, 0.35, 0.275, 0.014, 0.1, 0, AL3, null, false, o);   // (the control box's bracket)
          K.box(-2.17, 0.5, 0, 0.05, 0.08, 1.24, 0, AL3, null, true, o);           // (the tail's beam)
          K.deli('cip', () => { K.box(-0.95, 0.6, 0.35, 0.16, 0.04, 0.12, 0, AL, AL2, false, o); K.bar([-0.87, 0.62, 0.32], [-0.82, 0.8, 0.2], 0.01, HO, ob(3));
            if (hi) for (const x of [-1, -0.95, -0.9]) K.rect(x, 0.643, 0.35, 0.015, 0.1, AL, od('y')); });
          // (in front) the bulkhead, the floor, the open luggage tub (its floor exactly at 0.2 under the battery), the trims to the wheel housings
          K.rect(0.93, 0.51, 0, 1.6, 0.62, K.lining, od('x')); K.rect(1.49, 0.17, 0, 1.12, 1.2, BAY, od('y')); K.rect(1.66, 0.2, 0, 0.62, 0.9, TUB, od('y'));
          for (const d of ['x', '-x']) { K.rect(1.35, 0.45, 0, 0.9, 0.5, TUB, od(d)); K.rect(1.97, 0.37, 0, 0.9, 0.34, TUB, od(d)); }
          for (const sd of [-1, 1]) {
            face([[1.35, 0.2, sd * 0.45], [1.97, 0.2, sd * 0.45], [1.97, 0.54, sd * 0.45], [1.35, 0.7, sd * 0.45]], TUB, [0, 0, -sd], o);
            face([[1.35, 0.7, sd * 0.45], [1.97, 0.54, sd * 0.45], [1.97, 0.54, sd * 0.6], [1.35, 0.7, sd * 0.6]], TRIM, [0.25, 1, 0], o);
            K.box(2.085, 0.13, sd * 0.55, 0.05, 0.24, 0.44, 0, [0.42, 0.44, 0.47], HO, false, o); K.rect(2.112, 0.25, sd * 0.55, 0.38, 0.19, [0.16, 0.17, 0.19], od('x'));   // (a radiator behind each of the nose's intakes, its hose back)
            K.bar([2.06, 0.34, sd * 0.5], [0.94, 0.3, sd * 0.53], 0.026, HO, ob(4));
            K.box(2.047, 0.35, sd * 0.25, 0.156, 0.08, 0.08, 0, AL3, null, true, o); }   // (a crash can to the beam behind the bumper)
          K.box(2.15, 0.36, 0, 0.05, 0.06, 1.24, 0, ALU, null, false, o);
          K.cyl([0.935, 0.56, -0.35], [1.03, 0.56, -0.35], 0.1, HO, ob(8, { capA: null, capB: [0.22, 0.22, 0.24] }));   // (the brakes' servo, the master cylinder, the fluid's reservoir; the air conditioning's box; the washer's bottle)
          K.bar([1.03, 0.56, -0.35], [1.14, 0.56, -0.35], 0.024, AL, ob(4)); K.box(1.09, 0.585, -0.35, 0.11, 0.07, 0.065, 0, [0.9, 0.82, 0.4], HO, true, o);
          K.box(1.05, 0.46, 0.02, 0.22, 0.22, 0.34, 0, CF, CF2, true, o);
          K.box(1.12, 0.17, 0.4, 0.14, 0.47, 0.16, 0, [0.8, 0.84, 0.88], null, true, o); if (!hi) K.rect(1.12, 0.643, 0.4, 0.05, 0.05, [0.15, 0.4, 0.8], od('y'));
          K.deli('akumulator', () => { K.box(1.75, 0.2, -0.38, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o); K.rect(1.7, 0.373, -0.35, 0.03, 0.03, [0.72, 0.1, 0.08], od('y')); K.rect(1.8, 0.373, -0.35, 0.03, 0.03, HO, od('y'));
            if (hi) K.bar([1.7, 0.375, -0.35], [1.36, 0.42, -0.2], 0.01, [0.6, 0.1, 0.08], ob(3)); });
          for (const A of K.arches) for (const sd of [-1, 1]) {   // (the wheel housings: no tyre seen from the bay or the luggage tub; their walls and ledges run on to the bulkheads, the tail and the nose)
            const fr = A.x > 0, x0 = fr ? 0.93 : -2.2, x1 = fr ? A.x + A.half + 0.01 : -0.755, y0 = fr ? 0.756 : 0.73, y1 = fr ? 0.64 : 0.73, b0 = fr ? 0.16 : 0.22, z0 = 0.6, z1 = 0.86;
            face([[x0, y0, sd * z0], [x1, y1, sd * z0], [x1, y1, sd * z1], [x0, y0, sd * z1]], TRIM, [0, 1, 0], o);
            face([[x0, b0, sd * z0], [x1, 0.16, sd * z0], [x1, y1, sd * z0], [x0, y0, sd * z0]], TRIM, [0, 0, -sd], o);
            if (fr) { face([[x1, y1, sd * z0], [2.06, 0.5, sd * z0], [2.06, 0.5, sd * z1], [x1, y1, sd * z1]], TRIM, [0.4, 1, 0], o); face([[x1, 0.16, sd * z0], [2.06, 0.16, sd * z0], [2.06, 0.5, sd * z0], [x1, y1, sd * z0]], TRIM, [0, 0, -sd], o); }
            K.rect(fr ? 1.76 : -1.66, fr ? 0.395 : 0.465, sd * (fr ? 0.71 : 0.72), fr ? 0.22 : 0.24, fr ? 0.47 : 0.53, TRIM, od(fr ? 'x' : '-x')); }   // (the arch's liner, seen once the bumper is off)
          if (hi) { for (const sd of [-1, 1]) {   // (Visoki: the headers' flange, the cams' ends, the fuel rail, the tail beam's can, the tub's rim, the radiator's fins)
              K.bar([-1.62, 0.862, sd * 0.216], [-0.86, 0.862, sd * 0.216], 0.012, AL3, ob(4)); for (const z of [0.115, 0.185]) K.discX(-1.672, 0.925, sd * z, 0.03, 6, AL3, -1, o);
              K.bar([-1.58, 0.912, sd * 0.075], [-0.9, 0.912, sd * 0.075], 0.008, [0.7, 0.55, 0.2], ob(3)); K.box(-2.06, 0.5, sd * 0.45, 0.17, 0.08, 0.07, 0, AL3, null, true, o);
              K.bar([1.35, 0.7, sd * 0.45], [1.97, 0.54, sd * 0.45], 0.01, HO, ob(3)); for (const y of [0.19, 0.25, 0.31]) K.rect(2.115, y, sd * 0.55, 0.38, 0.008, [0.34, 0.35, 0.37], od('x')); }
            K.bar([pp ? -1.73 : -1.692, gy, 0], [pp ? -1.753 : -1.715, gy, 0], gr + 0.01, AL3, ob(8)); if (!exG) for (const z of [-0.2, 0.2]) K.bar([-2, 0.42, z - 0.012], [-2, 0.42, z + 0.012], 0.114, AL3, ob(8));   // (the gearbox's flange, over the exhaust's pipes behind the garage's filter; the silencer's bands)
            K.cyl([-1.84, 0.9, -0.5], [-1.84, 0.925, -0.5], 0.032, YE, ob(6, { capA: null, capB: YE })); K.bar([-1.84, 0.7, -0.5], [-1.84, 0.73, -0.5], 0.078, AL3, ob(8));   // (the oil tank's cap and band)
            K.cyl([-0.86, 0.865, 0.52], [-0.86, 0.887, 0.52], 0.028, HO, ob(6, { capA: null, capB: HO })); K.cyl([1.12, 0.64, 0.4], [1.12, 0.665, 0.4], 0.032, [0.15, 0.4, 0.8], ob(6, { capA: null, capB: [0.15, 0.4, 0.8] }));   // (the coolant's cap, the washer's)
            K.box(1.1, 0.36, -0.53, 0.1, 0.1, 0.1, 0, AL, HO, true, o); for (const d of [0, 0.03]) K.bar([1.1 + d, 0.545, -0.36], [1.09 + d, 0.46, -0.51], 0.006, AL, ob(3));   // (the brakes' hydraulic block, two lines)
            K.bar([1.31, 0.39, -0.55], [1.31, 0.39, 0.55], 0.02, AL3, ob(5)); K.box(0.985, 0.5, 0.53, 0.1, 0.13, 0.12, 0, HO, CF2, true, o); } }   // (the steering rack, the fuse box)
      },
    },
  });
})();
