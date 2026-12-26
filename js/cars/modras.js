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
    // (its panes, core.js PANE, #2098 K133: the windscreen, the rear glass (the window and the glazed strips of the engine cover: one pane), each door's glass and the quarter window behind it; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.17, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.51, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.11, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.11, lz: 1, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.23, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.23, lz: 1, k: 'QR' }],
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
      prtljaznik: { x: [-1.72, -0.84], w: 0.22, part: 'trunk', cells: 3, under: 'zaluzije' },   // (the engine cover's flat clear middle, inside the glass slopes either side (they begin 0.23 m out at its front): a panel in the clear glass's place, the V10's top under it)
      hauba: { x0: 0.92, x1: 2.0, w: 0.5, cells: 3 },
      maska: { x: 2.263, y0: 0.153, lean: 0, yc: 0.153, w: 0.46, h: 0.07, part: 'bumperF' },
      zmigavci: { front: { x: 2.263, y: 0.3, z: 0.7, w: 0.1, h: 0.03, part: 'bumperF' }, side: { x: 0.95, y: 0.5, z: 0.9464, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.263, y: 0.6, z: 0.7, part: 'bumperR' }, mirror: { x: 0.7655, y: 0.85, z: 0.94, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.258, 0.24, 0.55], nose: [2.17, 0.44], intake: [2.263, 0.153, 0.46, 0.07], roof: [-0.13, 0.55], pod: [2.1, 0.485, 0.685, 0.58], foot: 0.35,
        part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of each side's hexagonal cluster (its two lamps), a band across the tail between them
      // (in the body); the exhaust's tips where the stock four are (between each side's pair); the boot lid (prtljaznik) a panel on the deck's middle: the deck is the glass engine
      // cover (the V10 seen through it); the tow points on the faces (in front over the middle intake, behind on the black bumper); the
      // mudflaps behind the wheels, the sills' guards between the arches
      zadnje_luci: { x: -2.245, zc: 0.6, yc: 0.848, w: 0.14, h: 0.3, s: 1.2, shape: [[-0.2, -0.075], [0.19, -0.075], [0.19, 0.074], [-0.2, 0.074]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.265, y: 0.848, w: 0.34, h: 0.05, part: 'body' } },
      auspuh: { x: -2.31, y: 0.4, z: 0.24, r: 0.046, len: 0.14, part: 'bumperR', valve: true, drumX: -2.13, pipeX: -1.65 },
      vlecne_kljuke: { f: [2.263, 0.26, -0.15], r: [-2.263, 0.62, 0.4], behindLamps: true },
      lovilci_blata: { x: [0.96, -1.66], z: [0.62, 0.9], y: [0.33, 0.07], sill: [-0.84, 0.94, 0.15, 0.88], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) the sunroof and the scoop on the short roof (between the rear window's top and the windscreen's), the aerials on
      // it (the rod by its right edge, the fins beside the start number, the stub and the whip behind the rally lamps' bar), the louvres on the
      // glass engine cover (between its frames), in the cover's part
      streha: { x0: -0.62, x1: -0.22, xf: -0.25, xr: -0.52, back: -0.64, part: 'body' },
      stresna_zajemalka: { x: -0.16, z: 0, back: -0.64, part: 'body' },
      antena: { x: -0.45, z: 0.45, fin: [-0.62, -0.28], side: true, front: [-0.27, 0.45], whip: -0.4, part: 'body' },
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
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block: KOLIBRI's 1400 / 1750 for the cabin, the V10's bay, the front's and the floor together; drawn only once a door opens, a pane breaks or a part is off; only the faces that can be seen, the small things on Visoki)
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
        if (!(K.fitted && K.fitted.prtljaznik)) K.part('body', () => {   // (the garage's panel over the clear middle: the V10's top under it, unseen)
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
        K.part('trunk', () => { K.deli('prtljaznik', () => {}); K.deli('zaluzije', () => {}); });   // (stock: none; the garage's louvres on the glass engine cover)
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
        // ---- inside (seen once a part is off): the cabin, the bulkhead behind the seats; the V10's bay under the glass
        //      and the front's under the bonnet ----
        const IN = { inner: true, part: 'body' };
        // ---- the underside, for the garage's view from below (the lift draws the inner block): in the inner block alone and only what its budget
        //      leaves (8 triangles, on Visoki 16): the flat carbon floor just over the shell's foot, the nose, between the front wheels, the
        //      cabin, between the rear ones; the gearbox and the exhaust behind it are the bay's own. Visoki: the engine's guard, the tank's
        //      two halves, the tunnel's cover under it. The same with every part of the garage on ----
        { const CFL = [0.085, 0.085, 0.095], AL2 = [0.38, 0.39, 0.41], AL3 = [0.27, 0.28, 0.3], F1 = AF.x + AF.half;
          const pan = (x0, x1, y0, y1, z0, z1, w0, w1, col) => face([[x0, y0, z0], [x1, y1, z0 * w1 / w0], [x1, y1, z1 * w1 / w0], [x0, y0, z1]], col, [0, -1, 0], IN);
          pan(2.25, F1, 0.111, 0.133, -0.79, 0.79, 0.79, 0.868, CFL); pan(F1, XS1, 0.133, 0.135, -0.6, 0.6, 1, 1, CFL);
          pan(XS1, XS0, 0.135, 0.135, -0.868, 0.868, 1, 1, CFL); pan(XS0, -1.64, 0.135, 0.135, -0.6, 0.6, 1, 1, CFL);
          if (K.hi) { pan(-0.74, -1.06, 0.131, 0.131, -0.36, 0.36, 1, 1, AL3); pan(1.1, -0.7, 0.131, 0.131, -0.07, 0.07, 1, 1, AL3);
            for (const sd of [-1, 1]) pan(-0.36, -0.68, 0.131, 0.131, sd * 0.3 - 0.2, sd * 0.3 + 0.2, 1, 1, AL2); } }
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
        // only the faces seen: strip: quads between two open rows of points, facing away from c; sides: a box's named faces ('y' its top); out: a door side's 'z'
        const strip = (A, Q, col, c, o = IN) => { for (let i = 1; i < A.length; i++) { const q = [A[i - 1], A[i], Q[i], Q[i - 1]]; face(q, typeof col === 'function' ? col(i - 1) : col, [0, 1, 2].map(k => q.reduce((t, v) => t + v[k], 0) / 4 - c[k]), o); } };
        const sides = (x, y, z, l, h, w, f, col, top, o = IN) => { for (const d of f.split(' ')) { const s = d[0] === '-' ? -1 : 1, a = d.slice(-1), q = Object.assign({}, o, { dir: d });
          if (a === 'y') K.rect(x, y + h, z, l, w, top || col, q); else if (a === 'x') K.rect(x + s * l / 2, y + h / 2, z, w, h, col, q); else K.rect(x, y + h / 2, z + s * w / 2, l, h, col, q); } };
        const zd = (s) => s > 0 ? 'z' : '-z';
        // rod: a pipe from a to b without its underside, which lies on something or over the floor: k faces round its upper side (up; 2: a ridge)
        const rod = (a, b, r, col, k = 2, up = [0, 1, 0], r2 = r) => { const d = [0, 1, 2].map(i => b[i] - a[i]), X = (p, q) => { const v = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...v); return v.map(t => t / l); };
          const s = X(d, up), u = X(s, d), row = (c, q) => Array.from({ length: k + 1 }, (_, i) => { const t = (-20 + 220 * i / k) * Math.PI / 180; return c.map((v, j) => v + (s[j] * Math.cos(t) + u[j] * Math.sin(t)) * q); });
          strip(row(a, r), row(b, r2), col, a.map((v, i) => (v + b[i]) / 2)); };
        // -- the dashboard: right under the shell's top face, its thin front to the seats with the vents
        { const prof = (sd) => [[0.19, 0.612, 0.72], [0.17, 0.565, 0.72], [0.2, 0.5, 0.72], [0.36, 0.43, 0.8], [0.8, 0.43, 0.8], [0.8, 0.8, 0.8], [0.19, 0.612, 0.72]].map(([x, y, z]) => [x, y, sd * z]);
          strip(prof(-1), prof(1), (e) => e < 2 ? PL2 : PL, [0.6, 0.6, 0]); for (const sd of [-1, 1]) face(prof(sd).slice(0, 6), PL, [0, 0, sd], IN);
          const F = frame(0.185, 0.532, 0, -0.42, 0.907);
          for (const z of [-0.6, -0.1, 0.1, 0.6]) { if (K.hi) F.hx(z, 0, 0.056, 0.002, PL3, 0.62); F.hx(z, 0, 0.047, 0.004, B, 0.62); for (const v of K.hi ? [-0.011, 0.011] : [0]) F.qd(z, v, 0.07, 0.006, 0.006, PL3); }
          F.qd(0.35, 0.012, 0.36, 0.012, 0.003, ALU); F.qd(0.35, -0.012, 0.36, 0.026, 0.003, RED2); }   // (the passenger's side: the trim blade, the leather under it)
        frame(0.18, 0.5885, 0, 0.392, 0.92).qd(0, 0.008, 1.34, 0.005, 0.002, RED2);   // (the red seam along the front edge)
        { const H = frame(0.2, 0.62, 0, 0.951, 0.309);   // (on the shell's top face: the windscreen's air slot; Visoki: the airbag's seam before the passenger, the loudspeakers, the dashboard's ends past an open door)
          H.qd(0, 0.63, 1.2, 0.03, 0.004, B);
          if (K.hi) { H.qd(0.39, 0.26, 0.52, 0.006, 0.004, RED2); for (const u of [0.133, 0.647]) H.qd(u, 0.14, 0.006, 0.24, 0.004, RED2);
            for (const sd of [-1, 1]) { H.hx(sd * 0.56, 0.5, 0.068, 0.005, PL3);
              const Q = (q, d, col) => face(q.map(([x, y]) => [x, y, sd * (0.695 + 0.131 * x + d)]), col, [0, 0, sd], IN);
              Q([[0.42, 0.565], [0.78, 0.455], [0.78, 0.765], [0.42, 0.66]], 0.003, PL3); Q([[0.435, 0.575], [0.765, 0.475], [0.765, 0.745], [0.435, 0.65]], 0.005, PL2); Q([[0.27, 0.622], [0.79, 0.782], [0.79, 0.774], [0.27, 0.614]], 0.003, RED2); } } }
        // -- the display under its hood
        { const hood = ([x, y0, y1, w]) => [[x, y0, DZ - w], [x, y1 - 0.02, DZ - w], [x, y1, DZ - w * 0.7], [x, y1, DZ + w * 0.7], [x, y1 - 0.02, DZ + w], [x, y0, DZ + w]], h0 = hood([0.17, 0.62, 0.7, 0.17]);
          strip(h0, hood([0.5, 0.7, 0.745, 0.13]), PL, [0.33, 0.6, DZ]); face(h0, B, [-1, 0, 0], IN);
          const F = frame(0.166, 0.652, DZ, 0, 1), arc = (a0, a1, r0, r1, col) => { const e = (a, r) => [Math.sin(a) * r * 1.15, Math.cos(a) * r - 0.004]; F.pl([e(a0, r0), e(a1, r0), e(a1, r1), e(a0, r1)], 0.004, col); };
          F.qd(0, 0.002, 0.29, 0.062, 0.002, [0.03, 0.04, 0.07]);
          for (let i = 0, n = K.hi ? 10 : 6, w = 3 / n; i < n; i++) arc(-1.5 + i * w + 0.03, -1.5 + (i + 1) * w - 0.03, 0.022, 0.03, i >= n * 0.8 ? RED : LIT);   // (the revs, the red field last)
          F.qd(0, -0.004, 0.012, 0.018, 0.004, LIT);   // (the gear)
          for (const sd of [-1, 1]) { F.qd(sd * 0.095, 0.004, 0.055, 0.009, 0.004, sd < 0 ? [0.3, 0.55, 0.8] : [0.8, 0.62, 0.2]);
            if (K.hi) { F.qd(sd * 0.137, -0.004, 0.007, 0.034, 0.004, sd < 0 ? [0.3, 0.7, 0.4] : [0.8, 0.62, 0.2]); frame(0.17, 0.7, DZ, 0.9908, 0.1351).qd(sd * 0.07, 0.165, 0.005, 0.32, 0.003, RED2); } } }   // (Visoki: the fuel, the temperature; the hood's seams)
        // -- the wheel: the rim flat at the bottom, three spokes, the paddles, the column
        { const F = frame(0.03, 0.655, DZ, 0.39, 0.921), rr = 0.0165, rows = [[], [], []];
          for (let i = 0, N = K.hi ? 12 : 10; i <= N; i++) { const a = -0.55 + i / N * Math.PI * 2, R = 0.162, v = Math.max(-0.128, -Math.cos(a) * R), u = -Math.sin(a) * R;
            [[1 - rr / R, 0], [1, rr * 1.7], [1 + rr / R, 0]].forEach(([k, d], j) => rows[j].push(F.at(u * k, v * k, d - 0.008))); }
          strip(rows[0], rows[1], PL, F.at(0, 0, -0.5)); strip(rows[1], rows[2], B, F.at(0, 0, -0.5));
          for (const sd of [-1, 1]) { F.pl([[sd * 0.03, -0.012], [sd * 0.15, 0.002], [sd * 0.15, 0.022], [sd * 0.03, 0.014]], 0.004, PL3); F.pl([[sd * 0.07, 0.0], [sd * 0.115, -0.03], [sd * 0.128, 0.06], [sd * 0.09, 0.055]], -0.03, ALU); }
          F.pl([[-0.014, -0.03], [0.014, -0.03], [0.012, -0.12], [-0.012, -0.12]], 0.004, PL3);
          F.hx(0, 0, 0.05, 0.02, PL2); F.hx(0, 0, 0.016, 0.022, ALU); F.qd(0, 0.162, 0.016, 0.014, 0.0215, RED);   // (the mark at the top of the rim)
          if (K.hi) { F.qd(0.034, -0.03, 0.014, 0.012, 0.022, RED); for (const sd of [-1, 1]) F.qd(sd * 0.085, 0.006, 0.026, 0.011, 0.006, LIT); }   // (the driving mode's switch, the spokes' buttons)
          rod(F.at(0, 0, 0), [0.24, 0.57, DZ], 0.032, PL, 3); }
        // -- the middle console: from the dashboard down to the tunnel
        for (const sd of [-1, 1]) face([[0.24, 0.6], [0.01, 0.405], [0.01, 0.2], [0.5, 0.2], [0.5, 0.6]].map(([x, y]) => [x, y, sd * 0.135]), PL, [0, 0, sd], IN);
        face([[0.24, 0.6, -0.135], [0.24, 0.6, 0.135], [0.01, 0.405, 0.135], [0.01, 0.405, -0.135]], PL, [-1, 1, 0], IN);
        sides(-0.32, 0.15, 0, 0.7, 0.25, 0.23, 'y z -z', PL, PL2);
        { const F = frame(0.125, 0.5025, 0, 0.7626, 0.6468);
          F.qd(0, 0.048, 0.225, 0.1, 0.002, B); F.qd(0, 0.048, 0.2, 0.08, 0.004, [0.06, 0.1, 0.16]);   // (the screen: the map, the strip of its menu)
          F.pl([[-0.09, 0.02], [-0.01, 0.045], [0.02, 0.08], [-0.02, 0.05]], 0.005, [0.35, 0.6, 0.85]); F.qd(0.075, 0.048, 0.03, 0.066, 0.005, PL3);
          F.qd(0, -0.034, 0.225, 0.04, 0.002, PL3);
          for (let i = -2; i <= 2; i++) F.qd(i * 0.042, -0.034, 0.012, 0.022, 0.006, ALU);   // (the toggles)
          if (K.hi) { for (const v of [0.028, 0.048, 0.068]) F.qd(0.075, v, 0.02, 0.012, 0.006, v > 0.06 ? RED : LIT); for (const sd of [-1, 1]) F.hx(sd * 0.083, -0.096, 0.019, 0.004, ALU); }   // (Visoki: the menu's icons, the two knobs)
          F.hx(0, -0.096, 0.042, 0.002, ALU); F.qd(0, -0.096, 0.044, 0.044, 0.008, RED); }   // (the start button under its flap)
        { const T = frame(-0.3, 0.4, 0, 1, 0);
          for (const u of [0, -0.05, 0.05]) T.hx(u, 0.2, 0.022, 0.003, u ? PL3 : ALU);   // (M, P, R)
          T.qd(0, 0.12, 0.034, 0.026, 0.003, ALU);   // (the handbrake's switch)
          for (const u of [-0.1, 0.1]) T.qd(u, 0.165, 0.005, 0.29, 0.003, RED2);   // (its seams)
          sides(-0.46, 0.398, 0, 0.36, 0.035, 0.2, 'y x z -z', SEAT);
          if (K.hi) for (const s of [-1, 1]) { T.qd(s * 0.057, 0.12, 0.026, 0.05, 0.003, PL3); T.qd(s * 0.075, -0.16, 0.005, 0.35, 0.035, B); } }   // (Visoki: the buttons by the handbrake, the arm rest's seams)
        // -- the footwells: the carpets, the mats, the toe boards, the pedals and the foot rest
        for (const sd of [-1, 1]) { const q = (x0, x1, z0, z1, y, col) => face([[x0, y, sd * z0], [x1, y, sd * z0], [x1, y, sd * z1], [x0, y, sd * z1]], col, [0, 1, 0], IN);
          q(-0.7, 0.74, 0.11, 0.84, 0.157, CARP); q(0.06, 0.7, 0.17, 0.6, 0.162, RED2); q(0.07, 0.69, 0.18, 0.59, 0.165, PL2);
          if (sd < 0) q(0.46, 0.64, 0.25, 0.47, 0.168, PL3); q(-0.3, 0.62, 0.755, 0.83, 0.162, ALU);   // (the heel pad, the sill's tread plate)
          face([[0.74, 0.157, sd * 0.11], [0.74, 0.157, sd * 0.84], [0.86, 0.45, sd * 0.84], [0.86, 0.45, sd * 0.11]], CARP, [-1, 0.4, 0], IN); }
        { const F = frame(0.7, 0.25, DZ, 0.38, 0.925);
          for (const [u, v, w, h] of [[0.02, 0.01, 0.075, 0.06], [0.14, -0.01, 0.05, 0.13], [-0.18, -0.01, 0.075, 0.17]]) { F.qd(u, v, w, h, 0.02, ALU); if (K.hi) for (const k of [-0.22, 0.22]) F.qd(u, v + k * h, w * 0.7, 0.009, 0.022, B); } }
        // -- the bucket seats and the belts (their backs' rear faces, at the bulkhead, are left out)
        for (const sd of [-1, 1]) { const z = sd * 0.36, F = frame(-0.42, 0.31, z, -0.389, 0.921, -1), C = [-0.2, 0.2, z];
          sides(-0.2, 0.157, z, 0.5, 0.1, 0.44, 'x ' + zd(sd), B);
          const cu = (x, yo, yi, yb) => [[-0.238, yb], [-0.238, yo], [-0.155, yo], [-0.145, yi], [0.145, yi], [0.155, yo], [0.238, yo], [0.238, yb]].map(([w, y]) => [x, y, z + w]), c0 = cu(-0.44, 0.36, 0.29, 0.24), c1 = cu(0.03, 0.365, 0.32, 0.24);
          strip(c0, c1, (e) => e === 3 ? SEAT : PL2, C); face([c1[3], c1[4], [0.05, 0.24, z + 0.145], [0.05, 0.24, z - 0.145]], SEAT, [1, 0, 0], IN);   // (the cushion between its thigh bolsters)
          if (K.hi) { frame(-0.44, 0.29, z, 0.998, 0.0637).qd(0, 0.3, 0.28, 0.007, 0.003, B); for (const s of [-1, 1]) frame(-0.44, 0.36, z, 1, 0.0106).qd(s * 0.196, 0.24, 0.006, 0.42, 0.003, RED);   // (Visoki: the cushion's seam, the bolsters'; on the base its seam, its rail, its switches)
            const Q = (q, col) => face(q.map(([x, y]) => [x, y, z + sd * 0.222]), col, [0, 0, sd], IN); Q([[-0.43, 0.228], [0.03, 0.228], [0.03, 0.236], [-0.43, 0.236]], RED2); Q([[-0.44, 0.162], [0.04, 0.162], [0.04, 0.177], [-0.44, 0.177]], ALU); Q([[-0.29, 0.195], [-0.11, 0.195], [-0.11, 0.223], [-0.29, 0.223]], PL3); }
          for (const i of [0, 4]) face([c1[i], c1[i + 1], c1[i + 2], c1[i + 3]], PL2, [1, 0, 0], IN);
          const W = [[0.21, 0], [0.25, 0.14], [0.25, 0.32], [0.13, 0.45], [0.11, 0.58], [-0.11, 0.58], [-0.13, 0.45], [-0.25, 0.32], [-0.25, 0.14], [-0.21, 0]];
          F.pl(W, 0, PL); strip(W.map(([u, v]) => F.at(u, v, 0)), W.map(([u, v]) => F.at(u, v, -0.06)), PL, F.at(0, 0.3, -0.03));
          F.pl([[-0.14, 0], [0.14, 0], [0.15, 0.3], [0.1, 0.4], [-0.1, 0.4], [-0.15, 0.3]], 0.012, SEAT);
          for (const v of K.hi ? [0.1, 0.19, 0.28] : [0.13, 0.25]) for (const s of [-1, 1]) F.pl([[0, v - 0.012], [s * 0.125, v + 0.026], [0, v + 0.004]], 0.014, B);   // (the arrow-shaped seams)
          for (const s of [-1, 1]) { const w = [[0.02, 0.05, 0.215], [0.16, 0.1, 0.215], [0.42, 0.02, 0.135]];   // (the wings; the harness' slots)
            strip(w.map(([v, d, u]) => F.at(s * u, v, d)), w.map(([v]) => F.at(s * 0.13, v, 0.002)), SEAT, F.at(s * 0.4, 0.2, -0.1)); strip(w.map(([v, d, u]) => F.at(s * u, v, d)), w.map(([v, d, u]) => F.at(s * (u + 0.03), v, -0.002)), SEAT, F.at(0, 0.2, 0));
            if (K.hi) { F.qd(s * 0.055, 0.435, 0.07, 0.03, 0.008, ALU); F.pl([[s * 0.075, 0.48], [s * 0.067, 0.555], [s * 0.061, 0.555], [s * 0.069, 0.48]], 0.014, LIT);   // (Visoki: the slots' frames, the head rest's piping, the back's)
              for (const [a, b] of [[[0.131, 0.01], [0.131, 0.3]], [[0.131, 0.3], [0.093, 0.39]]]) F.pl([[s * a[0], a[1]], [s * b[0], b[1]], [s * (b[0] - 0.007), b[1]], [s * (a[0] - 0.007), a[1]]], 0.015, LIT); }
            F.qd(s * 0.055, 0.435, 0.06, 0.022, 0.014, B); }
          F.pl([[-0.085, 0.47], [0.085, 0.47], [0.075, 0.565], [-0.075, 0.565]], 0.012, SEAT); if (K.hi) F.hx(0, 0.517, 0.024, 0.014, PL2);
          rod([-0.62, 0.83, sd * 0.66], [-0.5, 0.3, sd * 0.63], 0.017, PL3, 2, [1, 0, 0]); sides(-0.36, 0.36, z - sd * 0.222, 0.03, 0.07, 0.03, 'y ' + zd(sd), RED); }   // (the belt on its reel, the buckle)
        // -- the doors' cards
        for (const sd of [-1, 1]) { const oo = { inner: true, host: sd < 0 ? 'doorL' : 'doorR' }, z = sd * 0.868, pg = (q, d, col) => face(q.map(([x, y]) => [x, y, z - sd * d]), col, [0, 0, -sd], oo);
          pg([[-0.36, 0.33], [0.84, 0.33], [0.86, 0.72], [-0.36, 0.75]], 0, PL);
          pg([[-0.3, 0.55], [-0.2, 0.7], [0.52, 0.685], [0.66, 0.58], [0.5, 0.53]], 0.004, SEAT); pg([[-0.3, 0.52], [0.5, 0.5], [0.66, 0.55], [0.67, 0.565], [0.5, 0.518], [-0.3, 0.538]], 0.004, ALU);
          sides(0.0, 0.47, z - sd * 0.028, 0.5, 0.035, 0.056, 'y ' + zd(-sd), PL2, PL3, oo);
          pg([[0.3, 0.59], [0.52, 0.61], [0.52, 0.632], [0.3, 0.612]], 0.012, RED);   // (the pull strap)
          pg([[-0.02, 0.6], [0.1, 0.6], [0.12, 0.625], [0.0, 0.63]], 0.007, ALU);   // (the handle)
          pg([[0.5, 0.42], [0.545, 0.35], [0.635, 0.35], [0.68, 0.42], [0.635, 0.485], [0.545, 0.485]], 0.004, PL3); pg([[0.515, 0.42], [0.553, 0.362], [0.627, 0.362], [0.665, 0.42], [0.627, 0.473], [0.553, 0.473]], 0.006, B);   // (the loudspeaker)
          pg([[-0.28, 0.36], [0.4, 0.36], [0.4, 0.43], [-0.28, 0.43]], 0.004, PL2);   // (the pocket)
          pg([[-0.34, 0.345], [-0.29, 0.345], [-0.29, 0.385], [-0.34, 0.385]], 0.004, RED);   // (the lamp of an open door)
          if (K.hi) { for (const x of [-0.1, 0.1, 0.3]) pg([[x, 0.565], [x + 0.006, 0.565], [x + 0.04, 0.68], [x + 0.034, 0.68]], 0.006, B);   // (Visoki: the red panel's seams, the light strip, the pocket's lip, the windows' switch)
            pg([[-0.32, 0.715], [0.82, 0.69], [0.82, 0.697], [-0.32, 0.722]], 0.004, RED); pg([[-0.28, 0.428], [0.4, 0.428], [0.4, 0.436], [-0.28, 0.436]], 0.006, ALU);
            face([[0.06, 0.507, z - sd * 0.018], [0.18, 0.507, z - sd * 0.018], [0.18, 0.507, z - sd * 0.044], [0.06, 0.507, z - sd * 0.044]], ALU, [0, 1, 0], oo); } }
        { const x = -0.74, w = L.prop(x, 'w') - 0.05, wt = L.prop(x, 'wt') - 0.05, yb = L.prop(x, 'yb') + 0.03, ybl = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt') - 0.04, yc = top(x, 0) - 0.04;
          for (const s of [-1, 1]) face([[-w, yb], [w, yb], [w, ybl], [wt, yt], [0.3, yc], [-0.3, yc], [-wt, yt], [-w, ybl]].map(([z, y]) => [x + s * 0.015, y, z]), TRIM, [s, 0, 0], IN); }
        // ---- the engine bay under the glass cover: the V10 beneath its red covers and plenum (those the outer shell's): the block, the banks, the heads,
        //      the runners in the valley, the headers into a collector on each side, the gearbox and the silencer behind it; the dry sump's oil tank
        //      with its cooler, the coolant's tank, the two air boxes over the rear wheels with their pipe to the throttle, the control box; under
        //      the bonnet the open luggage tub with the battery, the radiators behind the nose's intakes, the brakes' servo, the washer's bottle.
        //      The hidden parts' places (the mounts above) stay free, a bank gives way to the garage's filter or turbo; on Visoki the small things ----
        { const o = { inner: true, part: 'body' }, od = (d) => Object.assign({ dir: d }, o), ob = (n, x) => Object.assign({ n }, x || {}, o), hi = !!K.hi;
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], AL3 = [0.36, 0.37, 0.4], HO = [0.1, 0.1, 0.11], EX = [0.5, 0.4, 0.3], TK = [0.86, 0.86, 0.8];
          const CF = [0.13, 0.13, 0.14], CF2 = [0.2, 0.2, 0.21], YE = [0.9, 0.75, 0.1], TUB = [0.15, 0.15, 0.16], CY = [-1.56, -1.4, -1.24, -1.08, -0.92];   // (CY: the cylinders, under the covers' coils)
          face([[-0.755, 0.185, 0.6], [-2.2, 0.222, 0.6], [-2.2, 0.222, -0.6], [-0.755, 0.185, -0.6]], BAY, [0, 1, 0], o); K.rect(-2.2, 0.56, 0, 1.2, 0.68, BAY, od('x'));   // (the floor, the tail's inner side)
          sides(-1.24, 0.2, 0, 0.9, 0.34, 0.42, 'y -x z -z', METAL);                                          // (the block: its top stays at 0.54, the garage's filter and turbo stand on it)
          K.rect(-1.24, 0.9, 0, 0.84, 0.2, HO, od('y'));                                                      // (the valley)
          sides(-1.685, 0.79, 0, 0.03, 0.07, 0.43, 'y -x', AL2);                                               // (the chains' cover, above the garage's filter and the turbo's pipe)
          K.cyl([-1.59, 0.93, 0], [-1.73, 0.89, 0], 0.036, AL, ob(5, { capA: null, capB: AL2 }));             // (the throttle)
          const tg = K.deli('turbo', () => {}), fg = K.deli('filter_zraka', () => { for (const sd of [-1, 1]) {   // (the two air boxes, their ducts from the intakes behind the quarter windows, the pipe round the engine's back to the throttle)
            sides(-1.36, 0.73, sd * 0.53, 0.42, 0.19, 0.22, 'y x -x ' + zd(-sd), CF, CF2); rod([-1.16, 0.84, sd * 0.55], [-0.85, 0.93, sd * 0.69], 0.055, HO, 3);
            rod([-1.56, 0.84, sd * 0.5], [-1.76, 0.87, sd * 0.3], 0.042, HO, 3); rod([-1.76, 0.87, sd * 0.3], [-1.76, 0.87, 0], 0.042, HO, 3);
            if (hi) for (const x of [-1.5, -1.22]) K.rect(x, 0.88, sd * 0.418, 0.03, 0.05, AL, od(zd(-sd))); } });
          if (fg > 4) K.cyl([-1.23, 0.565, -0.056], [-1.23, 0.9, -0.036], 0.042, AL, ob(6, { capA: AL2, capB: null }));   // (the riser under the plenum: the duct of the garage's filter ends in it)
          if (tg) K.bar([-1.6, 0.69, 0.33], [-1.55, 0.61, 0.2], 0.024, EX, ob(5));                             // (the feed of the garage's turbo, from the right collector)
          const pp = exG > 8, gy = pp ? 0.465 : 0.36, gr = pp ? 0.075 : 0.15;   // (pp: the garage's exhaust with its pipes under the gearbox, 9-16: a slim one over them)
          K.cyl([-1.69, gy, 0], [-1.87, gy, 0], gr, AL2, ob(6, { r2: gr * 0.73, capA: null, capB: AL3 }));   // (the gearbox)
          for (const sd of [-1, 1]) {
            const xr = sd < 0 && fg ? -1.1 : tg ? -1.45 : -1.66;   // (a bank's rear end: ahead of the garage's filter on the left, of its turbos)
            const bk = [[0.52, 0.01], [0.52, 0.13], [0.8, 0.183], [0.8, 0.063]].map(([y, z]) => [xr, y, sd * z]);
            face([bk[1], bk[2], [-0.82, 0.8, sd * 0.183], [-0.82, 0.52, sd * 0.13]], METAL, [0, 0, sd], o); face([bk[3], bk[0], [-0.82, 0.52, sd * 0.01], [-0.82, 0.8, sd * 0.063]], METAL, [0, 0, -sd], o); face(bk, METAL, [-1, 0, 0], o);   // (a bank, its head under the red cover, the plenum's side)
            sides(-1.24, 0.79, sd * 0.15, 0.86, 0.178, 0.13, 'y -x ' + zd(sd), AL);
            K.rect(-1.26, 0.935, sd * 0.05, 0.66, 0.07, AL2, od(sd > 0 ? 'z' : '-z'));
            CY.forEach((x, i) => { const h = [x, 0.85, sd * 0.212], e = [-1.62, 0.69 + i * 0.008, sd * (0.33 + (i & 1) * 0.02)];   // (an intake runner, a header)
              if (hi) { const m = [x - 0.03, 0.82, sd * 0.275]; rod(h, m, 0.021, EX, 2, [0, 1, sd * 0.6]); rod(m, e, 0.021, EX, 2, [0, 1, sd * 0.6]); } else rod(h, e, 0.021, EX, 2, [0, 1, sd * 0.6]);
              face([[x - 0.025, 0.96, sd * 0.05], [x + 0.025, 0.96, sd * 0.05], [x + 0.025, 0.935, sd * 0.09], [x - 0.025, 0.935, sd * 0.09]], AL, [0, 1, 0], o); });
            const p = [exG ? -1.77 : -1.74, 0.69, sd * 0.34], q = !exG ? [-1.93, 0.47, sd * 0.28] : pp && (sd < 0 || exG > 9) ? [-1.8, 0.34, sd * (exG === 15 ? 0.02 : 0.075)] : [-2.1, 0.37, -0.2 + sd * 0.01];
            rod([-1.59, 0.706, sd * 0.34], p, 0.045, EX, 3, [0, 1, sd * 0.4], 0.034);   // (the collector; down to the silencer, to the garage's pipe on that side (9 has the left one only, 15 one in the middle) or to its drum)
            K.bar(p, q, 0.034, EX, ob(4));
            if (exG) { const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), at = (d) => p.map((v, i) => v + (q[i] - v) * d / l);   // (the garage's exhaust: a catalyst in each down pipe, together the triangles of the stock silencer and its stubs: the inner block stays as large)
              K.cyl(at(0.06), at(0.26), 0.055, AL2, ob(5, { capA: EX, capB: EX })); }
            if (hi) rod([-1.6, 0.955, sd * 0.226], [-0.84, 0.955, sd * 0.226], 0.009, HO);   // (the coils' loom)
            rod([-1.95, 0.935, sd * 0.14], [-0.82, 0.965, sd * 0.53], 0.016, AL3); }   // (a brace over the bay)
          K.bar([-1.95, 0.93, -0.78], [-1.95, 0.93, 0.78], 0.02, AL3, ob(4));
          if (!exG) { K.cyl([-2, 0.42, -0.34], [-2, 0.42, 0.34], 0.11, [0.66, 0.66, 0.68], ob(6, { capA: AL3, capB: AL3 }));   // (the silencer, its four stubs to the tips)
            for (const z of [-0.31, -0.17, 0.17, 0.31]) strip([[-2.08, 0.4, z - 0.036], [-2.08, 0.436, z], [-2.08, 0.4, z + 0.036]], [[-2.175, 0.4, z - 0.036], [-2.175, 0.436, z], [-2.175, 0.4, z + 0.036]], EX, [-2.13, 0.38, z]); }
          K.cyl([-1.84, 0.36, -0.5], [-1.84, 0.9, -0.5], 0.075, AL, ob(6, { capA: null, capB: HO }));   // (the dry sump's oil tank, its cooler ahead of the left rear wheel, the two lines between)
          sides(-0.82, 0.35, -0.51, 0.06, 0.34, 0.17, 'y -x z', AL2, AL);
          if (hi) for (const y of [0.62, 0.67]) rod([-0.85, y, -0.56], [-1.78, y, -0.54], 0.014, HO, 2, [0, 1, 0.5]);
          sides(-0.84, 0.66, 0.52, 0.16, 0.205, 0.13, 'y -x -z', TK, [0.74, 0.74, 0.68]);   // (the coolant's tank in the right corner, its top under 0.87; its cap, its hose)
          K.rect(-0.86, 0.868, 0.52, 0.05, 0.05, HO, od('y'));
          if (hi) rod([-0.9, 0.7, 0.46], [-0.84, 0.83, 0.2], 0.014, HO, 2, [-0.6, 1, 0]);
          K.rect(-0.892, 0.6, 0.35, 0.275, 0.1, AL3, od('y'));   // (the control box's bracket)
          sides(-2.17, 0.5, 0, 0.05, 0.08, 1.24, 'y x -x', AL3);                   // (the tail's beam)
          K.deli('cip', () => { sides(-0.95, 0.6, 0.35, 0.16, 0.04, 0.12, 'y -x z -z', AL, AL2); if (hi) rod([-0.87, 0.62, 0.32], [-0.82, 0.8, 0.2], 0.01, HO, 2, [-1, 0.5, 0]);
            if (hi) for (const x of [-1, -0.95, -0.9]) K.rect(x, 0.643, 0.35, 0.015, 0.1, AL, od('y')); });
          // (in front) the bulkhead, the floor, the open luggage tub (its floor exactly at 0.2 under the battery), the trims to the wheel housings
          K.rect(0.93, 0.51, 0, 1.6, 0.62, K.lining, od('x')); K.rect(1.49, 0.17, 0, 1.12, 1.2, BAY, od('y')); K.rect(1.66, 0.2, 0, 0.62, 0.9, TUB, od('y'));
          for (const d of ['x', '-x']) { K.rect(1.35, 0.45, 0, 0.9, 0.5, TUB, od(d)); K.rect(1.97, 0.37, 0, 0.9, 0.34, TUB, od(d)); }
          for (const sd of [-1, 1]) {
            face([[1.35, 0.2, sd * 0.45], [1.97, 0.2, sd * 0.45], [1.97, 0.54, sd * 0.45], [1.35, 0.7, sd * 0.45]], TUB, [0, 0, -sd], o);
            face([[1.35, 0.7, sd * 0.45], [1.97, 0.54, sd * 0.45], [1.97, 0.54, sd * 0.6], [1.35, 0.7, sd * 0.6]], TRIM, [0.25, 1, 0], o);
            sides(2.085, 0.13, sd * 0.55, 0.05, 0.24, 0.44, 'y x -x', [0.42, 0.44, 0.47], HO); K.rect(2.112, 0.25, sd * 0.55, 0.38, 0.19, [0.16, 0.17, 0.19], od('x'));   // (a radiator behind each of the nose's intakes, its hose back)
            if (hi) rod([2.06, 0.34, sd * 0.5], [0.94, 0.3, sd * 0.53], 0.026, HO);
            sides(2.047, 0.35, sd * 0.25, 0.156, 0.08, 0.08, 'y ' + zd(sd), AL3); }   // (a crash can to the beam behind the bumper)
          sides(2.15, 0.36, 0, 0.05, 0.06, 1.24, 'y x -x', ALU);
          K.cyl([0.935, 0.56, -0.35], [1.03, 0.56, -0.35], 0.1, HO, ob(6, { capA: null, capB: [0.22, 0.22, 0.24] }));   // (the brakes' servo, the master cylinder, the fluid's reservoir; the air conditioning's box; the washer's bottle)
          rod([1.03, 0.56, -0.35], [1.14, 0.56, -0.35], 0.024, AL); sides(1.09, 0.585, -0.35, 0.11, 0.07, 0.065, 'y x z -z', [0.9, 0.82, 0.4], HO);
          sides(1.05, 0.46, 0.02, 0.22, 0.22, 0.34, 'y x z -z', CF, CF2);
          sides(1.12, 0.17, 0.4, 0.14, 0.47, 0.16, 'y x z -z', [0.8, 0.84, 0.88]); K.rect(1.12, 0.643, 0.4, 0.05, 0.05, [0.15, 0.4, 0.8], od('y'));
          K.deli('akumulator', () => { K.box(1.75, 0.2, -0.38, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o); K.rect(1.7, 0.373, -0.35, 0.03, 0.03, [0.72, 0.1, 0.08], od('y')); K.rect(1.8, 0.373, -0.35, 0.03, 0.03, HO, od('y'));
            if (hi) rod([1.7, 0.375, -0.35], [1.36, 0.42, -0.2], 0.01, [0.6, 0.1, 0.08]); });
          for (const A of K.arches) for (const sd of [-1, 1]) {   // (the wheel housings: no tyre seen from the bay or the luggage tub; their walls and ledges run on to the bulkheads, the tail and the nose)
            const fr = A.x > 0, x0 = fr ? 0.93 : -2.2, x1 = fr ? A.x + A.half + 0.01 : -0.755, y0 = fr ? 0.756 : 0.73, y1 = fr ? 0.64 : 0.73, b0 = fr ? 0.16 : 0.22, z0 = 0.6, z1 = 0.86;
            face([[x0, y0, sd * z0], [x1, y1, sd * z0], [x1, y1, sd * z1], [x0, y0, sd * z1]], TRIM, [0, 1, 0], o);
            face([[x0, b0, sd * z0], [x1, 0.16, sd * z0], [x1, y1, sd * z0], [x0, y0, sd * z0]], TRIM, [0, 0, -sd], o);
            if (fr) { face([[x1, y1, sd * z0], [2.06, 0.5, sd * z0], [2.06, 0.5, sd * z1], [x1, y1, sd * z1]], TRIM, [0.4, 1, 0], o); face([[x1, 0.16, sd * z0], [2.06, 0.16, sd * z0], [2.06, 0.5, sd * z0], [x1, y1, sd * z0]], TRIM, [0, 0, -sd], o); }
            K.rect(fr ? 1.76 : -1.66, fr ? 0.395 : 0.465, sd * (fr ? 0.71 : 0.72), fr ? 0.22 : 0.24, fr ? 0.47 : 0.53, TRIM, od(fr ? 'x' : '-x')); }   // (the arch's liner, seen once the bumper is off)
          if (hi) { for (const sd of [-1, 1]) {   // (Visoki: the headers' flange, the cams' ends, the fuel rail, the radiator's fins)
              face([[-1.63, 0.845, sd * 0.219], [-0.85, 0.845, sd * 0.219], [-0.85, 0.875, sd * 0.219], [-1.63, 0.875, sd * 0.219]], AL3, [0, 0, sd], o); for (const z of [0.115, 0.185]) K.rect(-1.672, 0.925, sd * z, 0.045, 0.045, AL3, od('-x'));
              rod([-1.58, 0.912, sd * 0.075], [-0.9, 0.912, sd * 0.075], 0.008, [0.7, 0.55, 0.2]); for (const y of [0.19, 0.25, 0.31]) K.rect(2.115, y, sd * 0.55, 0.38, 0.008, [0.34, 0.35, 0.37], od('x')); }
            K.cyl([-1.84, 0.9, -0.5], [-1.84, 0.925, -0.5], 0.032, YE, ob(5, { capA: null, capB: YE })); } }   // (the oil tank's cap)
      },
    },
  });
})();
