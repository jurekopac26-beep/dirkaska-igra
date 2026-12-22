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
      auspuh: { x: -2.31, y: 0.4, z: 0.24, r: 0.046, len: 0.14, part: 'bumperR', valve: true, drumX: -2.13, pipeX: -1.65 },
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
      vzmeti: { in: 0.17, top: 0.7 }, amortizerji: { in: 0.17, top: 0.7 }, stabilizatorji: { in: 0.12, floor: 0.2 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, a wedge from the nose to the roof (the bonnet and the windscreen at
    // nearly one slope), the low cabin, the deck falling to the tail. The standard regions split it, but the nose's whole front segment (the
    // head lamps' slope, its sides, the face with the intakes) is the front bumper's and the bonnet ends behind it; the deck (the glass engine
    // cover: glass slopes either side of the clear middle, the V10's top seen through it, the black vent behind) is the boot lid ('trunk')
    look: {
      hi: true,   // (Visoki: the cabin's small details, build's K.hi)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin: the dashboard, the display, the console, the wheel, the bucket seats, the doors' cards: the inner block over a car's 800 / 1200, as KOLIBRI's; drawn only once a door opens, a pane breaks or a part is off)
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
          K.deli('auspuh', () => { for (const z of [-0.31, -0.17, 0.17, 0.31]) { K.exhaust(-2.31, 0.4, z, 0.046, 0.14, { n: 6, col: [0.55, 0.55, 0.57] }); K.discX(-2.302, 0.4, z, 0.064, 6, [0.72, 0.73, 0.76], -1); } });   // (the garage's: mounts.auspuh)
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
        for (const id of ['filter_zraka', 'akumulator', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: mounts)
        K.hinge('hood', [0.91, 0.85, -0.6], [0.91, 0.85, 0.6]);
        K.hinge('trunk', [-0.8, 1.0, -0.5], [-0.8, 1.0, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.89, 0.3, sd * 0.93], [0.89, 0.8, sd * 0.93]);
        // ---- inside (seen once a part is off): the cabin, the bulkhead behind the seats; the V10's block
        //      and banks under the glass; the luggage tub under the bonnet ----
        const IN = { inner: true, part: 'body' };
        // the cabin, as a modern mid-engined V10's: a low dashboard with six-sided vents, one digital display under its own hood (the rev
        // counter round the gear), a small flat-bottomed wheel with the two shift paddles behind it (no gear lever), the middle console
        // sloping down from it: the screen, the row of toggle switches, the start button under its red flap; shell bucket seats
        // in one piece with their head rests, black with the car's red leather, the belts; the tunnel with M / P / R, the electric handbrake and the
        // arm rest; the drilled pedals and the foot rest; the doors' cards with their red panels, the pull straps, the handles, the loudspeakers.
        // Nothing of it higher than the old seat backs (0.87): the roof is crushed down to the same depth as before.
        // Visoki (if (K.hi): the player's and the showroom's car on a computer) adds the vents' slats, the loudspeakers, a rounder rim, the knobs, the
        // buttons, the seams and the pipings, the seats' switches
        const DZ = -0.35, PL = [0.1, 0.1, 0.11], PL2 = [0.16, 0.16, 0.17], PL3 = [0.24, 0.24, 0.25], CARP = [0.07, 0.07, 0.075], RED2 = [0.6, 0.12, 0.08], LIT = [0.85, 0.88, 0.92];
        const inn = (x) => Object.assign({}, IN, x);
        // a flat frame: its origin, v up in it (vx, vy), u along z, d out of it (towards the seats; f -1: forward); pl: a polygon in it, qd: a rectangle, hx: a hexagon
        const frame = (ox, oy, oz, vx, vy, f = 1) => { const n = [-vy * f, vx * f, 0], at = (u, v, d) => [ox + vx * v + n[0] * d, oy + vy * v + n[1] * d, oz + u];
          const pl = (q, d, col) => face(q.map(([u, v]) => at(u, v, d)), col, n, IN);
          return { at, pl, qd: (u, v, w, h, d, col) => pl([[u - w / 2, v - h / 2], [u + w / 2, v - h / 2], [u + w / 2, v + h / 2], [u - w / 2, v + h / 2]], d, col),
            hx: (u, v, r, d, col, k = 0.8) => pl([[u - r, v], [u - r / 2, v - r * k], [u + r / 2, v - r * k], [u + r, v], [u + r / 2, v + r * k], [u - r / 2, v + r * k]], d, col) }; };
        // a pad on a surface, without the faces nobody sees: q a polygon in the frame F, its face at d1, its edges down to d0 (no back; from the edge i0 on); a block
        // of a side profile q [[x, y] ...] across z (z0 to z1): the edges in es only, its two sides with ends (1 / -1: that one)
        const pad = (F, q, d0, d1, col, i0 = 0) => { const m = q.reduce((a, [u, v]) => [a[0] + u / q.length, a[1] + v / q.length], [0, 0]), c = F.at(m[0], m[1], (d0 + d1) / 2); F.pl(q, d1, col);
          q.forEach(([u, v], i) => { if (i < i0) return; const [s, t] = q[(i + 1) % q.length], e = F.at((u + s) / 2, (v + t) / 2, (d0 + d1) / 2); face([F.at(u, v, d0), F.at(s, t, d0), F.at(s, t, d1), F.at(u, v, d1)], col, [e[0] - c[0], e[1] - c[1], e[2] - c[2]], IN); }); };
        const block = (q, z0, z1, col, es, ends) => { const cx = q.reduce((a, p) => a + p[0] / q.length, 0), cy = q.reduce((a, p) => a + p[1] / q.length, 0);
          for (const i of es) { const [a, b] = q[i], [c, d] = q[(i + 1) % q.length]; face([[a, b, z0], [c, d, z0], [c, d, z1], [a, b, z1]], col, [(a + c) / 2 - cx, (b + d) / 2 - cy, 0], IN); }
          if (ends) for (const [z, n] of [[z0, -1], [z1, 1]]) if (ends === true || ends === n) face(q.map(([x, y]) => [x, y, z]), col, [0, 0, n], IN); };
        // -- the dashboard: right under the shell's top face, its thin front to the seats with the vents
        { const prof = (z, k) => [[0.19, 0.612], [0.17, 0.565], [0.2, 0.5], [0.36, 0.43], [0.8, 0.43], [0.8, 0.8]].map(([x, y]) => [x + k, y, z]);
          const R = [prof(-0.8, 0.05), prof(-0.68, 0), prof(0.68, 0), prof(0.8, 0.05)];   // (without its underside, which nobody sees)
          for (let k = 0; k < 3; k++) for (const [e, n] of [[0, [-1, 0.4, 0]], [1, [-1, -0.4, 0]], [2, [-0.4, -1, 0]], [4, [1, 0, 0]], [5, [-0.3, 1, 0]]]) face([R[k][e], R[k][(e + 1) % 6], R[k + 1][(e + 1) % 6], R[k + 1][e]], e === 1 || e === 2 ? PL2 : PL, n, IN);
          face(R[0], PL, [0, 0, -1], IN); face(R[3], PL, [0, 0, 1], IN);
          const F = frame(0.185, 0.532, 0, -0.42, 0.907);
          for (const z of [-0.6, -0.21, 0.21, 0.6]) { F.hx(z, 0, 0.056, 0.002, PL3, 0.62); F.hx(z, 0, 0.047, 0.004, B, 0.62); F.qd(z, 0, 0.075, 0.006, 0.006, PL3);
            if (K.hi) for (const v of [-0.015, 0.015]) F.qd(z, v, 0.066, 0.004, 0.006, PL3); }
          F.qd(0.41, 0.012, 0.26, 0.012, 0.003, ALU); F.qd(0.41, -0.012, 0.26, 0.026, 0.003, RED2);   // (the passenger's side: the trim blade, the leather under it)
          frame(0.18, 0.5885, 0, 0.392, 0.92).qd(0, 0.008, 1.34, 0.005, 0.002, RED2);   // (the red seam along the front edge)
          const H = frame(0.2, 0.62, 0, 0.951, 0.309);   // (on the shell's top face: the airbag's seam before the passenger, the windscreen's air slot)
          H.qd(0.39, 0.26, 0.52, 0.006, 0.004, RED2); for (const u of [0.133, 0.647]) H.qd(u, 0.14, 0.006, 0.24, 0.004, RED2); H.qd(0, 0.63, 1.2, 0.03, 0.004, B);
          if (K.hi) { for (const sd of [-1, 1]) { H.hx(sd * 0.56, 0.5, 0.075, 0.004, PL3); H.hx(sd * 0.56, 0.5, 0.062, 0.006, B); for (const v of [0.48, 0.52]) H.qd(sd * 0.56, v, 0.09, 0.006, 0.008, PL3);   // (the loudspeakers)
              const Q = (q, d, col) => face(q.map(([x, y]) => [x, y, sd * (0.8 + d)]), col, [0, 0, sd], IN);   // (the dashboard's ends, seen past an open door: a panel, its seam)
              Q([[0.36, 0.5], [0.44, 0.46], [0.74, 0.46], [0.79, 0.52], [0.79, 0.7], [0.42, 0.59]], 0.002, PL3); Q([[0.375, 0.505], [0.445, 0.47], [0.735, 0.47], [0.78, 0.525], [0.78, 0.685], [0.425, 0.58]], 0.004, PL2); Q([[0.27, 0.61], [0.84, 0.777], [0.84, 0.769], [0.27, 0.602]], 0.002, RED2); }
            H.qd(0, 0.022, 1.3, 0.004, 0.004, RED2); } }
        // -- the display under its hood
        { K.skin([[0.17, 0.62, 0.69, 0.17], [0.2, 0.62, 0.725, 0.165], [0.5, 0.7, 0.745, 0.13]].map(([x, y0, y1, w]) => [[x, y0, DZ - w], [x, y1 - 0.02, DZ - w], [x, y1, DZ - w * 0.7], [x, y1, DZ + w * 0.7], [x, y1 - 0.02, DZ + w], [x, y0, DZ + w]]), PL, B, null, IN);
          const F = frame(0.166, 0.652, DZ, 0, 1), arc = (a0, a1, r0, r1, col) => { const e = (a, r) => [Math.sin(a) * r * 1.15, Math.cos(a) * r - 0.004]; F.pl([e(a0, r0), e(a1, r0), e(a1, r1), e(a0, r1)], 0.004, col); };
          F.qd(0, 0.002, 0.29, 0.062, 0.002, [0.03, 0.04, 0.07]);
          for (let n = K.hi ? 12 : 6, w = 3 / n, i = 0; i < n; i++) arc(-1.5 + i * w + 0.03, -1.5 + (i + 1) * w - 0.03, 0.022, 0.03, i >= n * 5 / 6 ? RED : LIT);   // (the revs, the red field last)
          F.qd(0, -0.004, 0.012, 0.018, 0.004, LIT);   // (the gear)
          for (const sd of [-1, 1]) { F.qd(sd * 0.095, 0.012, 0.05, 0.007, 0.004, sd < 0 ? [0.3, 0.55, 0.8] : [0.8, 0.62, 0.2]); F.qd(sd * 0.095, -0.006, 0.065, 0.005, 0.004, PL3); F.qd(sd * 0.095, -0.017, 0.04, 0.005, 0.004, PL3);
            if (K.hi) { F.qd(sd * 0.137, 0.002, 0.007, 0.044, 0.004, PL3); F.qd(sd * 0.137, -0.006, 0.007, 0.028, 0.005, sd < 0 ? [0.3, 0.7, 0.4] : [0.8, 0.62, 0.2]); } }   // (Visoki: the fuel, the temperature)
          if (K.hi) for (const u of [-0.07, 0.07]) frame(0.2, 0.725, DZ, 0.9978, 0.0665).qd(u, 0.15, 0.005, 0.28, 0.003, RED2); }   // (the hood's seams)
        // -- the wheel: the rim flat at the bottom, three spokes, the paddles, the column
        { const F = frame(0.03, 0.655, DZ, 0.39, 0.921), rr = 0.0155, rim = [], N = K.hi ? 18 : 12;
          for (let i = 0; i <= N; i++) { const a = -0.5 + i / N * Math.PI * 2, R = 0.162, c = Math.cos(a - Math.PI), s = Math.sin(a - Math.PI);
            const v = Math.max(-0.128, c * R), u = s * R; rim.push([[1 - rr / R, 0], [1 + rr / R, 0], [1, rr * 1.7]].map(([k, d]) => F.at(u * k, v * k, d - 0.008))); }
          K.skin(rim, B, null, null, IN);
          for (const [u, v] of [[-0.148, 0.012], [0.148, 0.012]]) K.bar(F.at(u * 0.25, 0, 0), F.at(u, v, 0), 0.012, PL3, inn({ n: 4 }));
          K.bar(F.at(0, -0.03, 0), F.at(0, -0.12, 0), 0.014, PL3, inn({ n: 4 }));
          K.cyl(F.at(0, 0, -0.012), F.at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capA: null, capB: PL2 })); F.hx(0, 0, 0.016, 0.022, ALU);
          F.qd(0.034, -0.03, 0.014, 0.012, 0.022, RED); F.qd(0, 0.162, 0.016, 0.022, 0.0195, RED); for (const sd of [-1, 1]) F.qd(sd * 0.085, 0.007, 0.026, 0.011, 0.014, LIT);   // (the driving mode's switch, the mark at the top of the rim, the spokes' buttons)
          if (K.hi) for (const sd of [-1, 1]) { F.qd(sd * 0.095, 0.007, 0.075, 0.034, 0.0125, PL2); for (const [u, col] of [[0.068, RED], [0.122, ALU]]) F.qd(sd * u, 0.007, 0.012, 0.012, 0.014, col); }   // (Visoki: the spokes' plates, two more buttons on each)
          for (const sd of [-1, 1]) F.pl([[sd * 0.07, 0.0], [sd * 0.115, -0.03], [sd * 0.128, 0.06], [sd * 0.09, 0.055]], -0.03, ALU);
          K.cyl(F.at(0, 0, -0.012), [0.24, 0.57, DZ], 0.03, PL, inn({ n: 5, capA: null, capB: null })); }
        // -- the middle console: from the dashboard down to the tunnel
        block([[0.24, 0.6], [0.01, 0.405], [0.01, 0.2], [0.5, 0.2], [0.5, 0.6]], -0.135, 0.135, PL, [0, 1, 3], true);
        { const q = [[-0.67, 0.15], [0.03, 0.15], [0.03, 0.4], [-0.67, 0.4]]; block(q, -0.115, 0.115, PL, [1], true); block(q, -0.115, 0.115, PL2, [2]); }
        { const F = frame(0.125, 0.5025, 0, 0.7626, 0.6468);
          F.qd(0, 0.048, 0.225, 0.1, 0.002, B); F.qd(0, 0.048, 0.2, 0.08, 0.004, [0.06, 0.1, 0.16]);   // (the screen: the map, the strip of its menu)
          F.pl([[-0.09, 0.02], [-0.01, 0.045], [0.02, 0.08], [0.01, 0.08], [-0.02, 0.05], [-0.09, 0.03]], 0.005, [0.35, 0.6, 0.85]); F.qd(0.075, 0.048, 0.03, 0.066, 0.005, PL3);
          F.qd(0, -0.034, 0.225, 0.04, 0.002, PL3);
          for (let i = -2; i <= 2; i++) K.bar(F.at(i * 0.042, -0.04, 0.002), F.at(i * 0.042, -0.026, 0.022), 0.006, ALU, inn({ n: 3 }));   // (the toggles)
          if (K.hi) { for (const v of [0.028, 0.048, 0.068]) F.qd(0.075, v, 0.02, 0.012, 0.006, v > 0.06 ? RED : LIT); F.qd(-0.06, 0.077, 0.05, 0.005, 0.006, LIT);   // (Visoki: the menu's icons, the toggles' guards, the two knobs)
            for (const u of [-0.063, -0.021, 0.021, 0.063]) F.qd(u, -0.034, 0.004, 0.036, 0.004, ALU);
            for (const sd of [-1, 1]) K.cyl(F.at(sd * 0.083, -0.096, 0.002), F.at(sd * 0.083, -0.096, 0.02), 0.018, PL3, inn({ n: 6, capA: null, capB: ALU })); }
          F.hx(0, -0.096, 0.042, 0.002, ALU); F.hx(0, -0.096, 0.033, 0.004, B); pad(F, [[-0.024, -0.118], [0.024, -0.118], [0.03, -0.078], [-0.03, -0.078]], 0.008, 0.02, RED); }   // (the start button under its flap)
        { const T = frame(-0.3, 0.4, 0, 1, 0);
          for (const [u, col] of [[-0.05, PL3], [0, ALU], [0.05, PL3]]) T.hx(u, 0.2, 0.022, 0.003, col);   // (M, P, R)
          for (const u of [-0.1, 0.1]) T.qd(u, 0.165, 0.005, 0.29, 0.003, RED2);   // (its seams)
          T.qd(0, 0.12, 0.05, 0.035, 0.003, B); K.box(-0.18, 0.4, 0, 0.022, 0.014, 0.03, 0, ALU, null, true, IN);   // (the handbrake's switch)
          if (K.hi) { for (const [u, col] of [[-0.05, LIT], [0, RED], [0.05, LIT]]) T.qd(u, 0.2, 0.014, 0.012, 0.005, col);   // (Visoki: the letters' lamps, the four buttons by the handbrake, the arm rest's seams)
            for (const u of [-0.057, 0.057]) for (const v of [0.105, 0.14]) T.qd(u, v, 0.026, 0.024, 0.003, PL3);
            for (const u of [-0.075, 0.075]) T.qd(u, -0.16, 0.005, 0.35, 0.035, B); T.qd(0, -0.16, 0.15, 0.005, 0.035, B); }
          block([[-0.64, 0.398], [-0.28, 0.398], [-0.28, 0.433], [-0.64, 0.433]], -0.1, 0.1, SEAT, [1, 2], true); }
        // -- the footwells: the carpets, the mats, the toe boards, the pedals and the foot rest
        for (const sd of [-1, 1]) { const q = (x0, x1, z0, z1, y, col) => face([[x0, y, sd * z0], [x1, y, sd * z0], [x1, y, sd * z1], [x0, y, sd * z1]], col, [0, 1, 0], IN);
          q(-0.7, 0.74, 0.11, 0.84, 0.157, CARP); q(0.06, 0.7, 0.17, 0.6, 0.162, RED2); q(0.07, 0.69, 0.18, 0.59, 0.165, PL2);
          if (sd < 0) q(0.46, 0.64, 0.25, 0.47, 0.168, PL3); q(-0.3, 0.62, 0.755, 0.83, 0.162, ALU); q(-0.28, 0.6, 0.768, 0.817, 0.165, PL2);   // (the heel pad, the sill's tread plate)
          if (K.hi) { for (const z of [0.27, 0.385, 0.5]) q(0.12, sd < 0 && z < 0.48 ? 0.44 : 0.64, z - 0.004, z + 0.004, 0.168, B); for (const x of [0.02, 0.16, 0.3]) q(x - 0.05, x + 0.05, 0.788, 0.797, 0.168, RED2); }   // (Visoki: the mats' ribs, the plate's marks)
          face([[0.74, 0.157, sd * 0.11], [0.74, 0.157, sd * 0.84], [0.86, 0.45, sd * 0.84], [0.86, 0.45, sd * 0.11]], CARP, [-1, 0.4, 0], IN); }
        { const F = frame(0.7, 0.25, DZ, 0.38, 0.925);
          for (const [u, v, w, h] of [[0.02, 0.01, 0.075, 0.06], [0.14, -0.01, 0.05, 0.13], [-0.18, -0.01, 0.075, 0.17]]) { F.qd(u, v, w, h, 0.02, ALU); for (const k of [-0.3, 0, 0.3]) F.qd(u, v + k * h, w * 0.7, 0.009, 0.022, B); }
          K.bar(F.at(0.02, 0.03, 0.015), [0.78, 0.44, DZ + 0.02], 0.01, PL3, inn({ n: 3 })); }
        // -- the bucket seats and the belts
        for (const sd of [-1, 1]) { const z = sd * 0.36, F = frame(-0.42, 0.31, z, -0.389, 0.921, -1), W = [];
          block([[-0.45, 0.157], [0.05, 0.157], [0.05, 0.257], [-0.45, 0.257]], z - 0.22, z + 0.22, B, [1, 3]); face([[-0.45, 0.157, z + sd * 0.22], [0.05, 0.157, z + sd * 0.22], [0.05, 0.257, z + sd * 0.22], [-0.45, 0.257, z + sd * 0.22]], B, [0, 0, sd], IN);   // (its base)
          { const Q = (q, d, col) => face(q.map(([x, y]) => [x, y, z + sd * (0.22 + d)]), col, [0, 0, sd], IN); Q([[-0.43, 0.24], [0.03, 0.24], [0.03, 0.247], [-0.43, 0.247]], 0.002, RED2);   // (its seam; Visoki: its rail, its switches)
            if (K.hi) { Q([[-0.44, 0.162], [0.04, 0.162], [0.04, 0.177], [-0.44, 0.177]], 0.002, ALU); Q([[-0.29, 0.21], [-0.27, 0.19], [-0.11, 0.19], [-0.09, 0.21], [-0.11, 0.23], [-0.27, 0.23]], 0.002, PL3); Q([[-0.26, 0.203], [-0.18, 0.203], [-0.18, 0.217], [-0.26, 0.217]], 0.004, ALU); Q([[-0.155, 0.196], [-0.135, 0.196], [-0.135, 0.224], [-0.155, 0.224]], 0.004, ALU); } }
          const C = frame(-0.42, 0.29, z, 0.9977, 0.068); for (const v of [0.24, 0.35]) C.qd(0, v, 0.28, 0.007, 0.003, B);   // (the cushion's seams)
          if (K.hi) for (const u of [-0.075, 0.075]) C.qd(u, 0.22, 0.006, 0.42, 0.003, B);
          const D = frame(-0.44, 0.36, z, 0.9994, 0.034); for (const s of [-1, 1]) D.qd(s * 0.195, 0.27, 0.006, 0.3, 0.003, RED);   // (the bolsters')
          block([[-0.42, 0.29], [0.02, 0.32], [0.05, 0.25], [-0.42, 0.24]], z - 0.15, z + 0.15, SEAT, [0, 1]);   // (the cushion, its thigh bolsters)
          for (const s of [-1, 1]) block([[-0.44, 0.36], [0.0, 0.375], [0.05, 0.25], [-0.44, 0.24]], z + s * 0.195 - 0.0425, z + s * 0.195 + 0.0425, PL2, [0, 1], s === sd ? true : sd);
          for (const [u, v] of [[0.2, 0], [0.25, 0.14], [0.25, 0.32], [0.14, 0.44], [0.11, 0.58], [-0.11, 0.58], [-0.14, 0.44], [-0.25, 0.32], [-0.25, 0.14], [-0.2, 0]]) W.push(F.at(u, v, -0.03));
          K.plate(W, 0.06, PL, IN);
          pad(F, [[-0.14, 0], [0.14, 0], [0.15, 0.3], [0.1, 0.4], [-0.1, 0.4], [-0.15, 0.3]], 0, 0.0375, SEAT, 1);
          for (const v of [0.1, 0.19, 0.28]) for (const s of [-1, 1]) F.pl([[0, v - 0.01], [s * 0.12, v + 0.02], [s * 0.12, v + 0.028], [0, v - 0.002]], 0.047, B);   // (the arrow-shaped seams)
          for (const s of [-1, 1]) { const R = [[0.02, 0.05], [0.16, 0.1], [0.32, 0.075], [0.42, 0.02]].map(([v, d]) => [F.at(s * 0.14, v, 0), F.at(s * (v > 0.4 ? 0.13 : 0.24), v, 0), F.at(s * (v > 0.4 ? 0.13 : 0.215), v, d)]);
            for (let k = 0; k < 3; k++) for (const [i, j] of [[1, 2], [2, 0]]) face([R[k][i], R[k][j], R[k + 1][j], R[k + 1][i]], SEAT, i === 1 ? [0, 0, s] : [0.921, 0.389, -s], IN);
            face(R[3], SEAT, [-0.389, 0.921, 0], IN);
            F.qd(s * 0.055, 0.435, 0.06, 0.022, 0.002, B); }   // (the wings; the harness' slots)
          pad(F, [[-0.085, 0.47], [0.085, 0.47], [0.075, 0.565], [-0.075, 0.565]], 0, 0.0325, SEAT);
          F.hx(0, 0.517, 0.024, 0.034, PL2);
          if (K.hi) { for (const s of [-1, 1]) { for (const [a, b] of [[[0.132, 0.01], [0.142, 0.295]], [[0.142, 0.295], [0.095, 0.39]]]) F.pl([[s * a[0], a[1]], [s * b[0], b[1]], [s * (b[0] - 0.006), b[1]], [s * (a[0] - 0.006), a[1]]], 0.039, LIT);   // (Visoki: the back's piping, the head rest's, the slots' frames, the crest)
              F.qd(s * 0.055, 0.435, 0.07, 0.03, 0.0015, ALU); F.pl([[s * 0.075, 0.48], [s * 0.067, 0.555], [s * 0.062, 0.555], [s * 0.07, 0.48]], 0.034, LIT); }
            F.hx(0, 0.517, 0.013, 0.036, ALU); }
          K.bar([-0.62, 0.83, sd * 0.66], [-0.5, 0.3, sd * 0.63], 0.014, PL3, inn({ n: 3 })); K.bar([-0.42, 0.24, z - sd * 0.25], [-0.36, 0.41, z - sd * 0.225], 0.013, PL3, inn({ n: 3 })); K.box(-0.355, 0.4, z - sd * 0.222, 0.03, 0.035, 0.03, 0, RED, null, true, IN); }   // (the belt on its reel, the buckle)
        // -- the doors' cards
        for (const sd of [-1, 1]) { const oo = { inner: true, host: sd < 0 ? 'doorL' : 'doorR' }, z = sd * 0.868, pg = (q, d, col) => face(q.map(([x, y]) => [x, y, z - sd * d]), col, [0, 0, -sd], oo);
          pg([[-0.36, 0.33], [0.84, 0.33], [0.86, 0.72], [-0.36, 0.75]], 0, PL);
          pg([[-0.3, 0.55], [-0.2, 0.7], [0.52, 0.685], [0.66, 0.58], [0.5, 0.53]], 0.004, SEAT); pg([[-0.3, 0.52], [0.5, 0.5], [0.66, 0.55], [0.67, 0.565], [0.5, 0.518], [-0.3, 0.538]], 0.004, ALU);
          K.box(0.0, 0.47, z - sd * 0.028, 0.5, 0.035, 0.056, 0, PL2, PL3, true, oo);
          K.bar([0.3, 0.6, z - sd * 0.02], [0.52, 0.62, z - sd * 0.02], 0.012, RED, { n: 3, inner: true, host: oo.host });   // (the pull strap)
          for (const x of [0.06, 0.14]) face([[x, 0.507, z - sd * 0.018], [x + 0.05, 0.507, z - sd * 0.018], [x + 0.05, 0.507, z - sd * 0.044], [x, 0.507, z - sd * 0.044]], ALU, [0, 1, 0], oo);   // (the windows' switches)
          pg([[-0.34, 0.345], [-0.29, 0.345], [-0.29, 0.385], [-0.34, 0.385]], 0.004, RED);   // (the lamp of an open door)
          pg([[-0.02, 0.6], [0.1, 0.6], [0.12, 0.625], [0.0, 0.63]], 0.007, ALU);   // (the handle)
          pg([[0.5, 0.42], [0.545, 0.35], [0.635, 0.35], [0.68, 0.42], [0.635, 0.485], [0.545, 0.485]], 0.004, PL3); pg([[0.515, 0.42], [0.553, 0.362], [0.627, 0.362], [0.665, 0.42], [0.627, 0.473], [0.553, 0.473]], 0.006, B);   // (the loudspeaker)
          pg([[-0.28, 0.36], [0.4, 0.36], [0.4, 0.43], [-0.28, 0.43]], 0.004, PL2);   // (the pocket)
          if (K.hi) { for (const x of [-0.1, 0.1, 0.3]) pg([[x, 0.565], [x + 0.006, 0.565], [x + 0.04, 0.68], [x + 0.034, 0.68]], 0.006, B);   // (Visoki: the red panel's seams, the light strip, the loudspeaker's bars, the pocket's lip, the arm rest's seam, the mirrors' knob)
            pg([[-0.32, 0.715], [0.82, 0.69], [0.82, 0.697], [-0.32, 0.722]], 0.004, RED); for (const y of [0.395, 0.42, 0.445]) pg([[0.53, y - 0.003], [0.65, y - 0.003], [0.65, y + 0.003], [0.53, y + 0.003]], 0.008, PL3);
            pg([[-0.28, 0.428], [0.4, 0.428], [0.4, 0.436], [-0.28, 0.436]], 0.006, ALU); face([[-0.24, 0.507, z - sd * 0.047], [0.02, 0.507, z - sd * 0.047], [0.02, 0.507, z - sd * 0.051], [-0.24, 0.507, z - sd * 0.051]], RED, [0, 1, 0], oo);
            face([[0.2, 0.507, z - sd * 0.02], [0.222, 0.507, z - sd * 0.02], [0.222, 0.507, z - sd * 0.042], [0.2, 0.507, z - sd * 0.042]], PL3, [0, 1, 0], oo); } }
        { const x = -0.74, w = L.prop(x, 'w') - 0.05, wt = L.prop(x, 'wt') - 0.05, yb = L.prop(x, 'yb') + 0.03, ybl = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt') - 0.04, yc = top(x, 0) - 0.04;
          K.plate([[x, yb, -w], [x, yb, w], [x, ybl, w], [x, yt, wt], [x, yc, 0.3], [x, yc, -0.3], [x, yt, -wt], [x, ybl, -w]], 0.03, TRIM, IN); }
        K.box(-1.24, 0.2, 0, 0.9, 0.34, 0.42, 0, METAL, null, true, IN);
        for (const sd of [-1, 1]) K.plate([[-1.66, 0.52, sd * 0.07], [-0.82, 0.52, sd * 0.07], [-0.82, yB - 0.03, sd * 0.15], [-1.66, yB - 0.03, sd * 0.15]], 0.12, METAL, IN);
        K.box(-1.26, 0.56, 0, 0.62, yB - 0.56, 0.1, 0, ALU, null, true, IN);
        K.box(1.66, 0.2, 0, 0.62, 0.3, 0.9, 0, BAY, null, true, IN);
        for (const A of K.arches) for (const sd of [-1, 1]) {   // (the wheel housings: no tyre seen from the bay or the luggage tub)
          const x0 = A.x - A.half - 0.01, x1 = A.x + A.half + 0.01, y0 = A.x > 0 ? 0.75 : 0.73, y1 = A.x > 0 ? 0.64 : 0.73, z0 = 0.6, z1 = 0.86;
          face([[x0, y0, sd * z0], [x1, y1, sd * z0], [x1, y1, sd * z1], [x0, y0, sd * z1]], TRIM, [0, 1, 0], IN);
          face([[x0, 0.16, sd * z0], [x1, 0.16, sd * z0], [x1, y1, sd * z0], [x0, y0, sd * z0]], TRIM, [0, 0, -sd], IN);
        }
      },
    },
  });
})();
