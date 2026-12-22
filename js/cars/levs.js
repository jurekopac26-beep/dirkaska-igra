/* Vehicle 'levs' — LEV S: the road three-door hot hatch of the LEV family (the LEV R is its rally sibling). Signature features: 1) the
   big almond head lamps on the nose's corners, swept back along the wings, two projectors in each, 2) the wide mouth with its slats and
   round fog lamps under a thick black strip, the slim grille between the lamps, 3) the steep windscreen flowing into the dark roof, the
   belt rising to the rear, 4) the rear lamps wrapping round the corners, the black garnish across the upright tailgate, the small roof
   spoiler, the strip over the rear bumper. L 3.86 W 1.74 H 1.47, wheelbase 2.47, overhangs F 0.78 R 0.61 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'levs', name: 'LEV S', cat: 'mali', ord: 4, drive: 'FF',
    desc: 'Lahek trivratni hatchback z velikimi mandljastimi žarometi, živahen v ovinkih.',
    phys: { mass: 1080, a: 1.15, b: 1.32, kI: 1.12, kw: 250, redline: 7600, idle: 950, gears: [3.4, 2.15, 1.55, 1.2, 0.98, 0.83], final: 4.2, rw: 0.32, cDrag: 0.4, len: 3.86, wid: 1.74, steerMax: 0.64 },
    arc: { amax: 1.8, kv: 2.1, rmin: 4.1 },
    csp: { bx: 0.15, coast: -0.099, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 7, grip: 8, weight: 8, drift: 4 },
    price: 20000, pk: 'ta1', field: ['levs'],
    snd: { kind: 'i4', hz: 1.15, turbo: 0, loud: 1 },
    expect: { t100: [3.02, 3.55], vmax: [228, 243], latG: [2.3, 2.4], d100: [22.7, 25.1] },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      wiperFront: 'windscreen wiper', wiperRear: 'rear wiper' },
    // the standard car's parts and its own: the head lamps (each almond with its projectors) and the tail lamps parts of their own; the small
    // roof spoiler and the rear wiper mounted on the tailgate (on: they open with it, go with it), the wipers on the cowl. Where the look
    // has them, a lost one flies off from there
    parts: { set: 'car', ht: 1.47, y0: 0.21,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.71, lz: 0, y: 1.33, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.88, lz: -0.66, y: 0.69 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.88, lz: 0.66, y: 0.69 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.87, lz: -0.84, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.87, lz: 0.84, y: 0.86 },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.83, lz: 0.15, y: 1.15, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.09, y: 0.985 },
      },
      over: { bumperF: { lx: 0.925, y: 0.38 }, bumperR: { lx: -0.935, y: 0.44 }, hood: { lx: 0.738, y: 0.85 }, trunk: { lx: -0.868, y: 1.03 },
        fenderL: { lx: 0.53, lz: -0.92, y: 0.7 }, fenderR: { lx: 0.53, lz: 0.92, y: 0.7 }, quarterL: { lx: -0.655, lz: -0.85, y: 0.86 }, quarterR: { lx: -0.655, lz: 0.85, y: 0.86 },
        doorL: { lx: -0.01, lz: -0.87, y: 0.78 }, doorR: { lx: -0.01, lz: 0.87, y: 0.78 }, mirrorL: { lx: 0.255, lz: -0.98, y: 0.96 }, mirrorR: { lx: 0.255, lz: 0.98, y: 0.96 } } },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's rear edge in the spoiler's part; the head lamps where the
    // almonds face forward (their front projector's place; the almond curves round the corner, so the lamp's plane leans back 0.55 m a metre
    // and stands on the almond's inner edge, its ring reaching 6 cm back to the shell), the almond round it in the lamp's colours (LAMP_AROUND
    // in build: DELI.lampLook), in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -1.29, w: 0.55, part: 'spoiler' },
      zarometi: { x: 1.828, y0: 0.64, lean: 0.55, zc: 0.475, yc: 0.64, s: 0.38, hosts: ['headL', 'headR'], depth: 0.06, socket: 'host' },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the bumpers' faces and feet (the nose's end cap, the rear bumper's face), the sills between
      // the arches; the bonnet between its shut lines; the slim grille's room between the lamps (the end cap upright); the indicators in the
      // thick black strip's face, the repeaters where the stock ones are; the extra lamps before the mouth, the nose, the roof's front
      aero: { xf: 1.87, xr: -1.93, w: 0.42, yf: 0.14, yr: 0.27, sill: [-0.955, 0.78], ws: 0.83, ys: 0.22, exh: [-0.48, 0.035] },
      hauba: { x0: 0.965, x1: 1.65, w: 0.58, bulge: 0.58 },
      maska: { x: 1.873, y0: 0.6, lean: 0, yc: 0.597, w: 0.52, h: 0.07 },
      zmigavci: { front: { x: 1.9015, y: 0.49, z: 0.3, w: 0.12, h: 0.04, part: 'bumperF' }, side: { x: 0.83, y: 0.66, z: 0.862, host: 'body' },
        rear: { x: -1.934, y: 0.46, z: 0.36, part: 'bumperR' }, mirror: { x: 0.5305, y: 0.935, z: 0.87, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.871, 0.3, 0.25], nose: [1.873, 0.6], intake: [1.871, 0.305, 0.8, 0.2], roof: [0.13, 0.53], pod: [1.873, 0.44, 0.66, 0.5], part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room where the almonds face back (their tips on the tailgate's corners), the garnish across the
      // tailgate; the exhaust as stock (on the rear bumper); the tailgate's upright panel and its glass; the tow points; the flaps behind the arches
      zadnje_luci: { x: -1.857, zc: 0.45, yc: 0.835, w: 0.14, h: 0.3, s: 0.4, shape: [[-0.045, -0.06], [0.045, -0.06], [0.045, 0.06], [-0.045, 0.06]], hosts: ['tailL', 'tailR'], bar: { x: -1.884, y: 0.86, w: 0.31, h: 0.04, part: 'trunk' } },
      auspuh: { x: -1.93, y: 0.27, z: 0.48, r: 0.035, len: 0.12, part: 'bumperR', drum: 0.23, valve: true },
      prtljaznik: { x: [-1.889, -1.876], glass: -1.765, w: 0.3, part: 'trunk', garnish: [-1.884, 0.86, 0.62, 0.04] },
      vlecne_kljuke: { f: [1.871, 0.24, 0.36], r: [-1.93, 0.33, 0.2] },
      lovilci_blata: { x: [0.78, -1.685], z: [0.6, 0.8], y: [0.34, 0.09], sill: [-0.92, 0.75, 0.22, 0.82], part: 'body' },
      // (js/deli/streha.js) the roof from the spoiler's leading edge to the windscreen's top; the scoop's mouth; the aerials (none stock: in
      // the body); the louvres over the rear glass (its foot and top, a centimetre off it)
      streha: { x0: -1.12, x1: 0.18, xf: 0.14, xr: -0.98 },
      stresna_zajemalka: { x: 0.09, z: 0 },
      antena: { x: -0.9, z: 0.36, fin: [-1.05, 0], front: [0.05, 0.45], whip: -0.35, part: 'body' },
      zaluzije: { x0: -1.772, y0: 1.02, x1: -1.45, y1: 1.37, w: 0.5 },
      // (js/deli/bok.js) the stock mirrors (their arms from 0.79), the doors inside their shut lines, the handles, the door glass from the
      // B-pillar's frame to the A-pillar's line (its top at the windscreen's: the glass ahead of it twists between two far sections)
      ogledala: { x: 0.48, y: 0.965, z: 0.87, w: 0.1, h: 0.1, d: 0.15, z0: 0.79, fwd: 0.04, up: 0.01 },
      vrata: { x: [-0.59, 0.72], y: [0.31, 0.86], handle: [-0.47, 0.88, 0.834, 0.15, 0.028],
        win: [[-0.56, 0.07], [0.5, 0.07], [0.18, 0.9], [-0.56, 0.9]], frame: [-0.59, -0.56, 0.9, 0.975] },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes beside the bonnet's vents, the decals above the rubbing strip, on the bonnet and
      // the roof; the sun strip on the windscreen's top; the calipers; the fuel cap on the right rear quarter (none stock)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.24, 0.38] },
      nalepke: { side: [[-0.55, 0.16], [0.88, 1.15], [-1.1, -0.65]], y: [0.64, 0.8], hood: { x: [1.0, 1.6], z: [0.26, 0.46] }, roof: { x: [-1.1, 0.1] } },
      soncni_pas: { x: [0.19, 0.33] }, zamasek: { x: -1.2, y: 0.72, z: 0.854, r: 0.045 },
      celjusti: { r: [0.089, 0.166], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the transverse four in the bay (the battery on its floor ahead of the front
      // wheel, clear of its sweep; the filter and the turbo against the engine's side and face); the struts and bars at the wheels
      filter_zraka: { x: 1.17, y: 0.6, z: -0.42 }, akumulator: { x: 1.62, y: 0.187, z: 0.44, back: true }, turbo: { x: 1.71, y: 0.45, z: 0.2 }, cip: { x: 1.02, y: 0.66, z: 0.15 },
      vzmeti: { in: 0.13, top: 0.74 }, amortizerji: { in: 0.13, top: 0.76 }, stabilizatorji: { in: 0.13, floor: 0.245 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.15 / -1.32). Its lines (at every row: the windscreen raked 26 degrees
    // from its base at 0.97 to the header at 0.18, the roof's top 1.466, the belt rising from 0.87 at the A-pillar to 1.06 at the
    // C-pillar, the rear glass at 48 degrees, the tailgate upright down to the bumper; the arches 0.871 / 0.856 half wide, the doors
    // 0.83); stock: no flares, wing, scoop or livery (the LEV R is its rally sibling)
    look: {
      budget: { outer: 1480, inner: 1750 }, budgetHi: { inner: 2100 },   // (its cabin: the dashboard with its dials, the wheel, the seats, the doors' cards, and the engine's bay: the inner block over a car's 800 / 1200; the outer as js/avti-realizem.js gives a car with no budget of its own)
      body: {
        // the rows sit on the cuts the kit makes anyway (the wheel arches' own sections, the parts' ends: the doors 0.72 / -0.59, the
        // bumpers 1.47 / -1.5026, the bonnet 0.965, the tailgate's top -1.2), so no sliver segments
        //       x        w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.93, 0.5, 0.27, 0.56, 0.42, 0.64, 0.03, 'b', 0.06],          // the rear bumper's face (the end cap, under the black strip)
          [-1.89, 0.56, 0.26, 0.62, 0.46, 0.69, 0.02, 'b', 0.07],              // the bumper's top
          [-1.875, 0.62, 0.255, 0.66, 0.3, 0.9, 0.03, 'b', 0.08],              // the tailgate's face (upright over the bumper)
          [-1.82, 0.73, 0.25, 0.66, 0.46, 0.95, 0.03, 'b', 0.1],               // (the lamps' inner ends on the corners)
          [-1.76, 0.785, 0.25, 0.7, 0.52, 0.99, 0.035, 'gr', 0.1],             // the rear glass's foot
          [-1.685, 0.815, 0.25, 0.74, 0.56, 1.06, 0.045, 'gr', 0.1],           // (the rear arch's end)
          [-1.636, 0.83, 0.25, 0.78, 0.6, 1.1, 0.05, 'gr', 0.1],
          [-1.57, 0.843, 0.26, 0.79, 0.59, 1.175, 0.07, 'gr', 0.1],           // (halfway: the C-pillar's window band twists less)
          [-1.5026, 0.855, 0.27, 0.8, 0.58, 1.25, 0.09, 'gr', 0.1],            // the quarters' rear ends (the rear glass curving up to the roof)
          [-1.32, 0.86, 0.28, 0.74, 0.55, 1.3, 0.1, 'r', 0.1],                 // the rear axle: the glass's top under the roof's lip, the spoiler
          [-1.2, 0.85, 0.27, 0.8, 0.5, 1.37, 0.055, 'r', 0.1],                 // the roof's rear edge (the C-pillar's solid paint)
          [-1.137, 0.845, 0.265, 0.86, 0.52, 1.39, 0.045, 'r', 0.1],           // the side glass's end (its foot rising to it: a band of paint)
          [-1.004, 0.835, 0.255, 0.9, 0.52, 1.4, 0.046, 'r', 0.1],
          [-0.955, 0.83, 0.25, 0.94, 0.52, 1.405, 0.046, 'r', 0.1],            // the rear arch's front end
          [-0.59, 0.825, 0.24, 0.95, 0.53, 1.42, 0.045, 'r', 0.1],             // the B-pillar (the door's rear edge), the roof's top
          [0.18, 0.83, 0.22, 0.9, 0.55, 1.34, 0.048, 'gf', 0.1],               // the windscreen's top
          [0.6, 0.83, 0.21, 0.89, 0.62, 1.12, 0.077, 'gf', 0.1],               // (the A-pillar)
          [0.72, 0.835, 0.205, 0.88, 0.66, 1.06, 0.08, 'gf', 0.1],             // the door's front edge
          [0.78, 0.85, 0.205, 0.87, 0.68, 1.02, 0.08, 'gf', 0.1],              // the front arch's back end
          [0.83, 0.855, 0.205, 0.86, 0.69, 1.0, 0.075, 'gf', 0.1],
          [0.965, 0.87, 0.21, 0.84, 0.7, 0.95, 0.065, 'b', 0.1],               // the windscreen's base (the cowl, the bonnet's back edge)
          [1.15, 0.871, 0.21, 0.8, 0.69, 0.9, 0.068, 'b', 0.1],                // (the front axle)
          [1.335, 0.865, 0.22, 0.77, 0.66, 0.85, 0.067, 'b', 0.1],
          [1.47, 0.835, 0.17, 0.72, 0.66, 0.81, 0.068, 'b', 0.1],              // the front bumper's corner from here
          [1.52, 0.82, 0.17, 0.74, 0.62, 0.81, 0.052, 'b', 0.1],               // the front arch's front end (the lamps' tails over it)
          [1.65, 0.745, 0.15, 0.66, 0.6, 0.77, 0.05, 'b', 0.09],               // (the lamps)
          [1.76, 0.655, 0.12, 0.58, 0.46, 0.72, 0.045, 'b', 0.07],
          [1.82, 0.55, 0.12, 0.56, 0.38, 0.675, 0.04, 'b', 0.06],
          [1.87, 0.42, 0.14, 0.555, 0.28, 0.635, 0.025, 'b', 0.05]],          // the face (the end cap: the mouth, the slim grille)
        eye: { x: -0.26, y: 1.18, style: 'closed' },
        door: [0.72, -0.59], bumpF: 0.4, bumpR: 0.4274, bumpY: [0.62, 0.66], wz: 0.1515,
        crush: { x0: -1.66, x1: 0.45, z: 0.6 },                              // (the roof and the tailgate's top to the spoiler's trailing edge)
        decalX: -0.55, decalY: 1.466, decalS: 0.6,                           // (the start number on the roof's top)
        lamps: [[1.7, 0.68, 0.58], [-1.72, 0.87, 0.67]],                     // (the glow: the head lamps' projectors, the tail lamps' middles)
        engine: [1.4, 0.88],
      },
      wheels: { style: 'std', spokes: 5, w: 0.2, rim: [0.82, 0.83, 0.85], cap: [0.3, 0.3, 0.32], gap: 0.05 },
      // the standard regions, but the rear bumper's top goes with the bumper, the tailgate is the panel between the lamps up to the roof (its
      // glass, the spoiler's roof lip), the bonnet the cowl to its front edge between the wings, the quarters below the belt (the C-pillars
      // and the quarter glass stay: a lost quarter lies flat)
      regions(std) {
        const out = [{ part: 'bumperR', x: [-2.2, -1.89], bands: ['tuck', 'side', 'window', 'edge', 'crown'] }];
        for (const r of std) out.push(r.part === 'trunk' ? Object.assign({}, r, { x: [-2.6, -1.2], bands: ['edge', 'crown'] })
          : r.part === 'hood' ? Object.assign({}, r, { x: [0.965, 2.2], bands: ['edge', 'crown'] })
            : r.part === 'quarterL' || r.part === 'quarterR' ? Object.assign({}, r, { bands: ['tuck', 'side'] }) : r);
        return out;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], ROOF = K.rgb(0x2c2e33), CH = [0.6, 0.62, 0.66];
        const RED = [0.45, 0.03, 0.04], AMBER = [0.85, 0.42, 0.06], DRED = [0.5, 0.03, 0.04];
        // ---- the shell: the paint; the glass (the windscreen, the side windows to the C-pillar, the rear glass); the roof's panel dark
        //      gloss from the C-pillars to the windscreen's top; the arches dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.62 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? (at.x > -1.15 ? G : P) : e >= 3 && e <= 5 && at.x > -1.24 ? ROOF : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, colLow: P, cut: 0.4, low: 'bumperR', high: 'bumperR' } } });
        const pr = (x, k) => L.prop(x, k), DC = L.decal;
        // the half width at (x, y): the flat side to the belt, then the window band to the top's edge
        const wAt = (x, y) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'); return y <= yb ? w : y >= yt ? wt : w + (wt - w) * (y - yb) / (yt - yb); };
        // a flat polygon facing out (its points' order turned to face dir), one primitive
        const F = (pts, col, dir, o) => { const a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // a point on the right (sd 1) or left (-1) half's top at x: s 0..1 the window band (the belt to the top's edge), 1..2 the edge,
        // 2..3 the crown; lifted off it in the section's plane
        const on = (x, s, sd, lift) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'), cr = pr(x, 'cr');
          const Q = [[w, yb], [wt, yt], [wt * 0.38, yt + cr], [0, yt + cr]], i = Math.min(2, Math.floor(s)), t = s - i, p = [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t];
          const n = [Q[i + 1][1] - Q[i][1], -(Q[i + 1][0] - Q[i][0])], nl = Math.hypot(n[0], n[1]) || 1, l = lift == null ? 0.008 : lift;
          return [x, p[1] + n[1] / nl * l, (p[0] + n[0] / nl * l) * sd]; };
        // a polygon of points on the shell, lifted off it along its own normal (turned to the side out points to)
        const lay = (pts0, col, out, lift, o) => { const pts = pts0.filter((p, i) => { const q = pts0[(i + pts0.length - 1) % pts0.length]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-5; });
          if (pts.length < 3) return;
          const n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
            n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
          const sg = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1, l = Math.hypot(n[0], n[1], n[2]) * sg || 1, m = [n[0] / l, n[1] / l, n[2] / l];
          const P = pts.map(p => [p[0] + m[0] * lift, p[1] + m[1] * lift, p[2] + m[2] * lift]); if (sg < 0) P.reverse();
          let bi = 0, bv = -Infinity; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
            const t = (u[1] * v[2] - u[2] * v[1]) * m[0] + (u[2] * v[0] - u[0] * v[2]) * m[1] + (u[0] * v[1] - u[1] * v[0]) * m[2]; if (t > bv) { bv = t; bi = i; } }
          K.face(P.slice(bi).concat(P.slice(0, bi)), col, o); };
        // a polygon [[x, s] ...] on a half's top (s as for on()), cut at the loft's sections and at the bands' edges (each piece on one
        // panel), laid on the kit's own triangles: the loft splits each panel along a diagonal (the right half's from its lower rear
        // corner, the left half's from its upper rear corner), so a panel twisted between two sections folds there; a piece across a
        // ridge of more than RG degrees (the fold bulging out: a flat piece would sink under it) is cut along it, each part flat on its
        // triangle. rim: a colour under it (the polygon 12 % larger about its middle)
        const SC = L.secs, XC = SC.map(q => q.x), RG = 16, clip = (Q, k, xa, xb) => { const cut = (R, keep, X) => { const r = [];
            for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], ia = keep(a[k]), ib = keep(b[k]); if (ia) r.push(a); if (ia !== ib) { const t = (X - a[k]) / (b[k] - a[k]), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[k] = X; r.push(q); } }
            return r; }; return cut(cut(Q, x => x >= xa - 1e-9, xa), x => x <= xb + 1e-9, xb); };
        // panel j's corners on band b (0 the window band, 1 the edge) of a half: [rear low, rear high, front low, front high]; a point (x, s)
        // on its triangles (u: s across the band, the right half's diagonal u = t, the left half's u = 1 - t); a ridge's angle (0: none)
        const corners = (j, b, sd) => [SC[j], SC[j + 1]].flatMap(q => { const R = [[q.w, q.ybelt], [q.wt, q.yt], [q.wt * 0.38, q.yt + q.cr]]; return [R[b], R[b + 1]].map(p => [q.x, p[1], p[0] * sd]); });
        const onTri = (C, sd, t, u) => { const [A0, A1, B0, B1] = C, f = (O, P1, k1, P2, k2) => [0, 1, 2].map(i => O[i] + P1[i] * k1 + P2[i] * k2), d = (a, b) => [0, 1, 2].map(i => a[i] - b[i]);
          return sd > 0 ? (u <= t ? f(A0, d(B0, A0), t, d(B1, B0), u) : f(A0, d(A1, A0), u, d(B1, A1), t)) : (u >= 1 - t ? f(A1, d(B1, A1), t, d(B0, B1), 1 - u) : f(A1, d(A0, A1), 1 - u, d(B0, A0), t)); };
        const ridge = (C, sd) => { const [A0, A1, B0, B1] = C, d = (a, b) => [0, 1, 2].map(i => a[i] - b[i]), x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], m = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
          const [P, Q, R, S] = sd > 0 ? [A0, B0, B1, A1] : [A1, B1, B0, A0], n1 = x(d(Q, P), d(R, P)), n2 = x(d(R, P), d(S, P)), c = m(n1, n2) / (Math.hypot(...n1) * Math.hypot(...n2) || 1);
          return m(d(S, P), n1) * (m(n1, [0, P[1] - 0.6, P[2]]) < 0 ? -1 : 1) < 0 ? Math.acos(Math.min(1, c)) * 180 / Math.PI : 0; };
        const onBand = (poly, col, sd, out, rim, o) => {
          const c = [0, 1].map(i => poly.reduce((t, p) => t + p[i], 0) / poly.length), big = poly.map(p => [c[0] + (p[0] - c[0]) * 1.12, c[1] + (p[1] - c[1]) * 1.12]);
          for (const [Q, cl, lf] of rim ? [[big, rim, 0.004], [poly, col, 0.008]] : [[poly, col, 0.011]]) {
            const xs = Q.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), cuts = [x0].concat(XC.filter(x => x > x0 + 0.002 && x < x1 - 0.002), [x1]);
            for (let i = 0; i < cuts.length - 1; i++) for (const b of [0, 1, 2]) {
              const pc = clip(clip(Q, 0, cuts[i], cuts[i + 1]), 1, b ? b : -1, b + 1); if (pc.length < 3) continue;
              const xm = (cuts[i] + cuts[i + 1]) / 2, k = XC.findIndex(x => x > xm), j = k - 1;   // (past the loft's ends, or the flat crown: as on())
              if (b === 2 || k <= 0) { lay(pc.map(([x, q]) => on(x, Math.max(0, q), sd, 0)), cl, out, lf, o); continue; }
              const C = corners(j, b, sd), tu = ([x, q]) => [(x - SC[j].x) / (SC[j + 1].x - SC[j].x), Math.min(1, Math.max(0, q - b))];
              // (the diagonal as a coordinate: g = u - t right, u + t - 1 left; a ridge's piece cut at g = 0)
              const g = (p) => { const [t, u] = tu(p); return sd > 0 ? u - t : u + t - 1; }, parts = ridge(C, sd) > RG && pc.some(p => g(p) > 1e-6) && pc.some(p => g(p) < -1e-6) ? [1, -1].map(h => { const r = [];
                for (let n = 0; n < pc.length; n++) { const a = pc[n], e = pc[(n + 1) % pc.length], ga = g(a) * h, ge = g(e) * h; if (ga >= 0) r.push(a); if ((ga >= 0) !== (ge >= 0)) { const w = ga / (ga - ge); r.push([a[0] + (e[0] - a[0]) * w, a[1] + (e[1] - a[1]) * w]); } }
                return r; }) : [pc];
              for (const pt of parts) if (pt.length >= 3) lay(pt.map(p => { const [t, u] = tu(p); return onTri(C, sd, t, u); }), cl, out, lf, o);
            }
          } };

        // ---- the side glass's shape: the B-pillar's frame (black), the glass's foot rising to the C-pillar (paint over the band's foot), the
        //      A-pillar's foot by the mirror ----
        DC.band([[-0.62, 0], [-0.575, 0], [-0.575, 1], [-0.62, 1]], B, null, 0.008);
        DC.band([[-1.137, 0], [-0.955, 0], [-1.004, 0.2], [-1.137, 0.38]], P, null, 0.008);
        DC.band([[0.55, 0], [0.72, 0], [0.72, 1], [0.66, 1]], P, null, 0.008);
        // the doors' shut lines, the black rubbing strips along the doors and the quarters (rising to the back), the handles, the repeaters
        for (const x of [0.72, -0.59]) DC.side([[x - 0.006, 0.24], [x + 0.006, 0.24], [x + 0.006, 1.2], [x - 0.006, 1.2]], D, null, 0.009);
        DC.side([[-0.955, 0.575], [0.78, 0.515], [0.78, 0.57], [-0.955, 0.632]], B, null, 0.01);
        // (the garage's doors, indicators, stripes, decals, sun strip, calipers and fuel cap: K.deli, mounts.vrata, zmigavci, crte, nalepke,
        // soncni_pas, celjusti, zamasek; none of the last five stock)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.47, 0.88, sd * (pr(-0.47, 'w') + 0.008), 0.15, 0.028, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(0.83, 0.66, sd * (pr(0.83, 'w') + 0.007), 0.055, 0.022, AMBER, { dir: sd < 0 ? '-z' : 'z' }); });
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti', 'zamasek']) K.deli(id, () => {});

        // ---- the bumpers' thick black strips: round the nose under the lamps (from the front arches) and round the tail over the bumper
        //      (to the rear arches); profile u < 0 out of the shell ----
        const strip = (y, xs, corner, xm, part, back) => { const half = xs.map(x => [x, y, wAt(x, y) + 0.004]).concat([[corner[0], y, corner[1]]]);
          const path = half.map(p => [p[0], p[1], -p[2]]).concat([[xm, y, 0]], half.slice().reverse());   // (the left side to the right: u < 0 out at the nose; reversed at the tail)
          K.sweep([[-0.035, -0.052], [0.006, -0.06], [0.006, 0.06], [-0.035, 0.052]], back ? path.slice().reverse() : path, B, Object.assign({ capA: B, capB: B }, part ? { part } : {})); };
        strip(0.49, [1.53, 1.7, 1.81], [1.862, 0.4], 1.876, 'bumperF');
        // ---- the nose: the almond head lamps on the corners (swept back along the wings' shoulders; two projectors in dark rings, the
        //      indicator's red tip by the grille), the slim grille between them, the wide mouth with its two chrome slats, the round fog lamps ----
        //      (each lamp a part of its own; the garage's lamps in the projectors' place: K.deli, mounts.zarometi, the almond round them in the
        //      lamp's colours, DELI.lampLook)
        const HL = (sd) => ({ host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const [x, s, r] of [[1.7, 0.75, 0.04], [1.79, 0.62, 0.033]]) {
          const p = on(x, s, sd, 0), dx = r * 1.25 * Math.abs((pr(x + 0.03, 'w') - pr(x - 0.03, 'w')) / 0.06);
          K.headLamp(x + dx + 0.004, p[1], p[2] - sd * r * 0.2, r, { n: 10, ring: D, host: HL(sd).host }); } }, (zn) => {
          const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null;
          for (const sd of [-1, 1]) {
            onBand([[1.866, 0.15], [1.866, 0.85], [1.82, 1.1], [1.76, 1.2], [1.65, 1.18], [1.57, 1.0], [1.52, 0.8], [1.55, 0.4], [1.63, 0.12], [1.73, 0.0], [1.82, 0.02]],
              LK ? K.mix(CH, LK.col, 0.6) : CH, sd, [0.4, 0.5, sd * 0.8], LK ? LK.ring : D, HL(sd));
            const q = on(1.845, 0.55, sd, 0); K.discX(1.869, q[1], q[2] * 0.97, 0.016, 6, DRED, 1, HL(sd)); } });
        K.part('bumperF', () => {
          K.deli('maska', () => K.rect(1.873, 0.6, 0, 0.52, 0.032, B));                         // the slim grille (the garage's in its place: mounts.maska)
          K.grille(1.871, 0.305, 0, 0.8, 0.2, { slats: 2, col: [0.04, 0.04, 0.045], slatCol: CH, slatH: 0.022 });   // the wide mouth
          for (const sd of [-1, 1]) {   // the fog lamps: round, on the corners beside the mouth
            const fog = (r) => { const pts = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, x = 1.792 + Math.cos(a) * r * 0.55, y = 0.3 + Math.sin(a) * r; pts.push([x, y, sd * (wAt(x, y) + 0.004)]); } return pts; };
            lay(fog(0.055), D, [0.5, 0, sd], 0.002); lay(fog(0.036), [0.8, 0.8, 0.76], [0.5, 0, sd], 0.005);
          }
        }, { hinge: [[1.82, 0.16, -0.5], [1.82, 0.16, 0.5]] });
        // ---- the bonnet: two vents on its right side (dark, two chrome slats each); the bonnet as the driver sees it: it falls away
        //      faster than the sight lines from the low eye (its top's panels face away from the eye), so a copy of its top 12 mm under the
        //      skin, wound to face down (never seen from outside) but lit as the top (its normals the top's) ----
        K.part('hood', () => {
          K.deli('hauba', () => { for (const s0 of [1.2, 1.34]) { F([on(1.33, s0, 1, 0.006), on(1.21, s0, 1, 0.006), on(1.21, s0 + 0.1, 1, 0.006), on(1.33, s0 + 0.1, 1, 0.006)], D, [0, 1, 0]);   // (the garage's bonnet in their place: mounts.hauba)
            for (const t of [0.03, 0.065]) F([on(1.325, s0 + t, 1, 0.009), on(1.215, s0 + t, 1, 0.009), on(1.215, s0 + t + 0.012, 1, 0.009), on(1.325, s0 + t + 0.012, 1, 0.009)], CH, [0, 1, 0]); } });
          const BX = [0.965, 1.335, 1.52, 1.76, 1.82, 1.87];   // (the top's edges [s, side] to [s, side]: each half's edge band, the flat crown across)
          for (let i = 0; i < BX.length - 1; i++) for (const [[sa, da], [sb, db]] of [[[1, 1], [2, 1]], [[1, -1], [2, -1]], [[2, 1], [2, -1]]]) {
            const q = [on(BX[i], sa, da, -0.012), on(BX[i + 1], sa, da, -0.012), on(BX[i + 1], sb, db, -0.012), on(BX[i], sb, db, -0.012)], d = [0, 1, 2].map(k => q[2][k] - q[0][k]), e = [0, 1, 2].map(k => q[3][k] - q[1][k]);
            const n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]], l = Math.hypot(n[0], n[1], n[2]) * (n[1] < 0 ? -1 : 1), nu = n.map(c => c / l), Q = n[1] > 0 ? q.slice().reverse() : q;
            K.g.triN(Q[0], Q[1], Q[2], nu, nu, nu, P, P, P); K.g.triN(Q[0], Q[2], Q[3], nu, nu, nu, P, P, P); }
        }, { hinge: [[0.97, 0.95, -0.6], [0.97, 0.95, 0.6]] });
        // ---- the tail: the lamps round the corners (big almonds, tall at the tailgate, their tips on the C-pillars' feet: a chrome
        //      surround, the red lenses with a light bar along them; the lit part at their inner ends), the black garnish across the tailgate,
        //      the badge; the strip over the bumper, its red fog lamp, the exhaust ----
        //      (each a part of its own: the lens, its surround, the light bar; the garage's lamps in the almonds' rear ends: K.deli,
        //      mounts.zadnje_luci, the almond round them a smoked lens, its light bar off)
        const TO = (sd) => ({ host: sd < 0 ? 'tailL' : 'tailR' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) {
          onBand([[-1.845, 0.63], [-1.845, 0.69], [-1.7, 0.5], [-1.6, 0.38], [-1.53, 0.3], [-1.55, 0.29], [-1.6, 0.33], [-1.7, 0.44]], CH, sd, [-0.6, 0.3, sd * 0.75], null, TO(sd));
          K.tailLamp(-1.84, 0.84, sd * 0.49, 0.04, 0.05, TO(sd)); } },   // (the lit part: the inner end, where the corner faces back)
        (zn) => { for (const sd of [-1, 1]) onBand([[-1.85, 0.42], [-1.85, 0.9], [-1.79, 0.84], [-1.66, 0.64], [-1.48, 0.31], [-1.5, 0.2], [-1.58, 0.17], [-1.7, 0.24], [-1.8, 0.34]],
          zn ? [0.12, 0.05, 0.055] : RED, sd, [-0.6, 0.3, sd * 0.75], CH, TO(sd)); });
        K.part('trunk', () => K.deli('prtljaznik', () => {   // (the garage's tailgate panel in their place: mounts.prtljaznik)
          K.rect(-1.884, 0.86, 0, 0.62, 0.04, B, { dir: '-x' });                               // the garnish
          K.rect(-1.886, 0.925, 0, 0.05, 0.05, CH, { dir: '-x' });                              // the badge
        }), { hinge: [[-1.25, 1.41, -0.5], [-1.25, 1.41, 0.5]] });
        // the wiper (a part of its own, on the tailgate; parked across the glass's foot under the garage's louvres: K.deli, mounts.zaluzije)
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.66, 1.1, -0.04], n ? [-1.665, 1.095, 0.32] : [-1.55, 1.2, 0.3], 0.008, B, { n: 3, part: 'wiperRear' })));
        // the small roof spoiler, dark as the roof: a lip along the roof's rear edge over the rear glass, its ends down on the C-pillars (a part
        // of its own, on the tailgate; the garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => K.sweep([[0, -0.012], [0.17, -0.024], [0.17, -0.008], [0, 0.012]], [[-1, 1], [-1, 2], [1, 2], [1, 1]].map(([sd, s0]) => on(-1.29, s0, sd, 0.01)), ROOF, { capA: ROOF, capB: ROOF })),
          { noCrush: true, noDent: true, hinge: [[-1.28, 1.33, -0.5], [-1.28, 1.33, 0.5]] });
        K.part('bumperR', () => {
          strip(0.64, [-1.68, -1.8, -1.87], [-1.9, 0.46], -1.92, null, true);
          K.rect(-1.934, 0.36, 0, 0.1, 0.035, RED, { dir: '-x' });                              // the fog lamp
          K.deli('auspuh', () => K.exhaust(-1.93, 0.27, -0.48, 0.035, 0.2, { n: 6 }));          // (the garage's in its place: mounts.auspuh)
        }, { hinge: [[-1.9, 0.33, -0.6], [-1.9, 0.33, 0.6]] });
        // ---- the mirrors, the wipers ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.48, 0.965, sd * 0.87, { w: 0.1, h: 0.1, d: 0.15, z0: sd * 0.79 }); });   // (the garage's: mounts.ogledala)
        // (none stock: the garage's aero, extra lamps, sunroof, roof scoop, aerials (in the body), tow points and mud flaps: K.deli, their mounts)
        for (const id of ['aero', 'relijske_luci', 'streha', 'stresna_zajemalka', 'vlecne_kljuke', 'lovilci_blata']) K.deli(id, () => {});
        K.part('body', () => K.deli('antena', () => {}));   // (the aerials the body's: over a door's edge on the roof too)
        for (const z of [-0.36, 0.2]) K.bar([0.99, 0.97, z - 0.26], [0.93, 1.0, z + 0.26], 0.01, B, { n: 3, part: 'wiperFront' });   // (a part: both blades come off together)
        // ---- hinges: the doors at their front edges ----
        K.hinge('doorL', [0.71, 0.4, -0.82], [0.71, 0.85, -0.82]); K.hinge('doorR', [0.71, 0.4, 0.82], [0.71, 0.85, 0.82]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin (its own block, apart from the
        //      parts and their mounts); the engine's bay after it ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.25, 0.25, 0.26], SEAT = [0.33, 0.35, 0.39], SEAT2 = [0.13, 0.13, 0.145];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // the carpet over the floor, the tunnel up the middle
          K.face([[-1.6, 0.262, 0.7], [0.8, 0.262, 0.7], [0.8, 0.262, -0.7], [-1.6, 0.262, -0.7]], CARP, IN);
          K.box(0.1, 0.26, 0, 1.2, 0.09, 0.22, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle's hood over the three
          // dials on the driver's side (left: the speedometer in the middle, a smaller dial each side; their rims, the scales' ticks, the
          // needles), the vents, the radio with its lit display and knobs, the heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.94, 0.9], [0.7, 0.87], [0.59, 0.845], [0.55, 0.765], [0.58, 0.62], [0.76, 0.58], [0.92, 0.64]].map(([x, y]) => [x, y, z]);
          K.skin([-0.74, -0.14, 0.14, 0.74].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(0.64, 0.86, DZ, 0.18, 0.065, 0.4, 0, PL, PL, true, IN);
          F([[0.55, 0.926, DZ - 0.2], [0.55, 0.926, DZ + 0.2], [0.73, 0.926, DZ + 0.2], [0.73, 0.926, DZ - 0.2]], PL, [0, 1, 0], IN);
          for (const [dz, r] of [[-0.115, 0.036], [0, 0.052], [0.115, 0.036]]) { const z = DZ + dz, y = 0.81 + (dz ? -0.006 : 0);
            K.discX(0.558, y, z, r + 0.007, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.556, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < (dz ? 3 : 5); i++) { const a = Math.PI * (1.25 - i * (dz ? 0.75 : 0.375)), c = Math.cos(a), sn = Math.sin(a);
              F([[0.5545, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.5545, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.5545, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.5545, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            F([[0.554, y - 0.004, z - 0.003], [0.554, y + 0.004, z + 0.003], [0.554, y + r * 0.75, z + (dz > 0 ? -r * 0.3 : r * 0.45)]], [0.9, 0.3, 0.08], BK, IN); }
          K.box(0.58, 0.62, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { F([[0.548, 0.77, dz - 0.055], [0.548, 0.77, dz + 0.055], [0.548, 0.815, dz + 0.055], [0.548, 0.815, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.787, 0.801]) F([[0.546, y, dz - 0.053], [0.546, y, dz + 0.053], [0.546, y + 0.004, dz + 0.053], [0.546, y + 0.004, dz - 0.053]], PL3, BK, IN); }
          F([[0.548, 0.695, -0.1], [0.548, 0.695, 0.1], [0.548, 0.745, 0.1], [0.548, 0.745, -0.1]], BLK, BK, IN);
          F([[0.546, 0.712, -0.06], [0.546, 0.712, 0.03], [0.546, 0.73, 0.03], [0.546, 0.73, -0.06]], [0.35, 0.75, 0.85], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.547, 0.721, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.075, 0, 0.075]) K.discX(0.549, 0.655, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.557, 0.805, sd * 0.64, 0.04, 8, PL3, -1, IN); K.discX(0.555, 0.805, sd * 0.64, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          F([[0.568, 0.66, 0.2], [0.568, 0.66, 0.54], [0.558, 0.745, 0.54], [0.558, 0.745, 0.2]], PL2, BK, IN);
          F([[0.56, 0.725, 0.33], [0.56, 0.725, 0.41], [0.559, 0.733, 0.41], [0.559, 0.733, 0.33]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), four spokes in two pairs, the pad, the column
          { const C = [0.4, 0.93, DZ], ax = [0.64, -0.77], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0.12, Math.PI - 0.12, -0.5, Math.PI + 0.5]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.06, PL, inn({ n: 8, capB: [0.22, 0.22, 0.24] }));
            K.cyl(at(0, 0, 0.02), [0.6, 0.83, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey cloth with darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.28;
            K.box(x0, 0.35, z, 0.48, 0.13, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.43, z + s2 * 0.215, 0.46, 0.09, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.5, z - 0.19], [x0 - 0.26, 0.5, z + 0.19], [x0 - 0.4, 1.06, z + 0.17], [x0 - 0.4, 1.06, z - 0.17]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.53, z + s2 * 0.21], [x0 - 0.31, 0.55, z + s2 * 0.21], [x0 - 0.42, 0.97, z + s2 * 0.2], [x0 - 0.34, 0.97, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.39, 1.0, z - 0.11], [x0 - 0.39, 1.0, z + 0.11], [x0 - 0.415, 1.13, z + 0.1], [x0 - 0.415, 1.13, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            K.bar([x0 - 0.35, 1.03, z + sd * 0.18], [x0 + 0.08, 0.53, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf under the rear glass
          K.box(-1.04, 0.33, 0, 0.44, 0.14, 1.14, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.24, 0.47, -0.57], [-1.24, 0.47, 0.57], [-1.33, 0.92, 0.56], [-1.33, 0.92, -0.56]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.32, 0.88, sd * 0.3 - 0.09], [-1.32, 0.88, sd * 0.3 + 0.09], [-1.34, 0.96, sd * 0.3 + 0.085], [-1.34, 0.96, sd * 0.3 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.37, 0.84, 0.68], [-1.37, 0.84, -0.68], [-1.5, 0.84, -0.66], [-1.5, 0.84, 0.66]], PL, IN);   // (low and short of the rear glass: the roof's room over it as before)
          // the console: the gear lever (its gaiter, the knob), the hand brake
          K.box(0.3, 0.35, 0, 0.34, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.32, 0.45, 0], [0.32, 0.49, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.32, 0.47, 0], [0.29, 0.63, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.288, 0.625, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.06, 0.35, 0, 0.34, 0.05, 0.1, 0, PL, PL, true, IN);
          K.bar([0.06, 0.41, 0], [-0.2, 0.49, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) F([[0.74, 0.33, DZ + dz - 0.03], [0.74, 0.33, DZ + dz + 0.03], [0.76, 0.41, DZ + dz + 0.03], [0.76, 0.41, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a cloth insert, the arm rest, the pull, the window's crank, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.765, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.06, 0.6, z, 1.2, 0.5, PL, Object.assign({ dir }, oo));
            K.rect(0.02, 0.72, z - sd * 0.002, 0.9, 0.14, SEAT, Object.assign({ dir }, oo));
            K.box(0.0, 0.6, z - sd * 0.03, 0.56, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.4, 0.79, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.42, 0.45, z - sd * 0.003, 0.16, 0.14, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.25, 0.7, z - sd * 0.004], [-0.2, 0.66, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        // ---- the engine's bay (the inner block: seen once the bonnet opens or is off): the transverse twin-cam four ahead of the axle, the
        //      iron block under the alloy head, the two red cam covers either side of the plugs' valley; the intake behind it (four
        //      runners down to the plenum under the scuttle, the throttle at its right end), the exhaust ahead (four pipes into the
        //      collector and down under the sump: the garage's turbo stands in their place, mounts.turbo); the gearbox on the left end,
        //      the radiator behind the grille with its two hoses, the battery on the floor ahead of the left wheel (mounts.akumulator)
        //      with its cable to the starter, the air filter's box by the right end of the head (mounts.filter_zraka) with its hose,
        //      the brake servo with the fluid's reservoir on the bulkhead ahead of the driver, the coolant's tank, the washer bottle.
        //      Visoki: the distributor on the head's end with its leads to the four plugs, the oil filler and the dipstick, the oil
        //      filter, the alternator and its belt, the starter, the fan and the core's fins, the fuel rail, the covers' ribs, the
        //      battery's terminals and earth strap, the tank's hose, the loom along the bulkhead. The garage's hidden parts keep
        //      their places (docs/deli.md): nothing stock stands where a filter, a chip, a turbo or a battery is fitted ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi, ZC = [-0.21, -0.07, 0.07, 0.21];
          const IR = [0.36, 0.37, 0.39], AL = [0.62, 0.63, 0.66], HT = [0.07, 0.07, 0.08], EX = [0.35, 0.3, 0.27], RD = [0.6, 0.12, 0.1], PW = [0.88, 0.89, 0.86], DK = [0.12, 0.12, 0.13];
          K.box(1.4, 0.36, 0, 0.5, 0.24, 0.6, 0, IR, null, false, IN);                                                     // the block
          K.box(1.4, 0.6, 0, 0.5, 0.12, 0.6, 0, AL, null, true, IN);                                                       // the head
          for (const dx of [-0.12, 0.12]) K.box(1.4 + dx, 0.72, 0, 0.17, 0.065, 0.56, 0, RD, K.shade(RD, 1.12), true, IN);   // the two cam covers
          K.box(1.4, 0.72, 0, 0.07, 0.03, 0.56, 0, DK, null, true, IN);                                                    // the plugs' valley between them
          for (const z of ZC) K.bar([1.16, 0.66, z], [1.08, 0.555, z], 0.024, AL, inn(4));                                 // the intake's runners
          K.cyl([1.07, 0.53, -0.26], [1.07, 0.53, 0.26], 0.05, AL, inn(6));                                                // the plenum
          K.cyl([1.07, 0.53, -0.26], [1.07, 0.53, -0.31], 0.035, DK, inn(5, { capA: null }));                              // the throttle
          K.deli('filter_zraka', () => { K.box(1.17, 0.6, -0.41, 0.24, 0.09, 0.22, 0, DK, [0.17, 0.17, 0.18], true, IN);   // the air filter's box
            K.bar([1.09, 0.63, -0.36], [1.07, 0.53, -0.3], 0.03, HT, inn(4));                                              // its hose to the throttle
            if (hi) K.bar([1.28, 0.645, -0.46], [1.47, 0.6, -0.5], 0.024, HT, inn(4)); });                                 // its snorkel forward
          K.deli('turbo', () => { for (const z of ZC) K.bar([1.64, 0.65, z], [1.72, 0.53, z * 0.35], 0.022, EX, inn(3));   // the exhaust's four pipes
            K.cyl([1.72, 0.53, -0.09], [1.72, 0.53, 0.09], 0.035, EX, inn(5));                                             // the collector
            K.bar([1.72, 0.53, 0], [1.69, 0.31, 0], 0.03, EX, inn(4)); });                                                 // the downpipe
          K.bar([1.7, 0.31, 0], [1.0, 0.3, 0], 0.028, EX, inn(4));                                                         // the exhaust back under the sump
          K.cyl([1.4, 0.48, 0.3], [1.4, 0.48, 0.35], 0.14, AL, inn(8, { capA: null }));                                    // the bell housing
          K.cyl([1.4, 0.48, 0.35], [1.39, 0.46, 0.54], 0.13, AL, inn(8, { r2: 0.08, capA: null }));                        // the gearbox
          K.box(1.82, 0.28, 0, 0.04, 0.32, 0.56, 0, [0.1, 0.1, 0.11], null, false, IN);                                    // the radiator's core
          K.box(1.82, 0.6, 0, 0.05, 0.025, 0.56, 0, DK, null, true, IN);                                                   // its top tank
          K.box(1.5, 0.63, 0.32, 0.07, 0.06, 0.04, 0, AL, null, false, IN);                                                // the thermostat's housing on the head's end
          K.bar([1.5, 0.66, 0.33], [1.7, 0.7, 0.3], 0.022, HT, inn(4)); K.bar([1.7, 0.7, 0.3], [1.815, 0.612, 0.22], 0.022, HT, inn(4));   // the top hose
          K.bar([1.815, 0.31, -0.2], [1.72, 0.33, -0.26], 0.022, HT, inn(4)); K.bar([1.72, 0.33, -0.26], [1.64, 0.42, -0.26], 0.022, HT, inn(4));   // the bottom hose
          K.deli('akumulator', () => { K.box(1.72, 0.187, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN);   // the battery
            if (hi) for (const dx of [-0.06, 0.06]) K.cyl([1.72 + dx, 0.357, 0.44], [1.72 + dx, 0.377, 0.44], 0.012, dx < 0 ? RD : DK, inn(4)); });
          K.bar([1.66, 0.365, 0.47], [1.57, 0.3, 0.46], 0.008, RD, inn(3)); K.bar([1.57, 0.3, 0.46], [1.22, 0.4, 0.46], 0.008, RD, inn(3));   // its cable to the starter
          K.rect(0.937, 0.47, 0, 1.12, 0.36, [0.14, 0.14, 0.15], { dir: 'x', inner: true, part: 'body' });                 // the bulkhead under the scuttle
          K.rect(0.939, 0.77, 0, 0.28, 0.26, [0.14, 0.14, 0.15], { dir: 'x', inner: true, part: 'body' });
          K.cyl([0.937, 0.74, -0.36], [0.975, 0.74, -0.36], 0.085, DK, inn(8, { capA: null }));                            // the brake servo
          K.cyl([0.975, 0.74, -0.36], [1.0, 0.74, -0.36], 0.022, AL, inn(4, { capA: null }));                              // the master cylinder
          K.box(0.985, 0.76, -0.36, 0.035, 0.05, 0.05, 0, [0.9, 0.82, 0.4], DK, true, IN);                                 // the brake fluid's reservoir
          K.box(1.46, 0.59, 0.47, 0.12, 0.11, 0.1, 0, PW, [0.8, 0.81, 0.78], true, IN);                                    // the coolant's tank
          K.box(1.72, 0.2, -0.44, 0.14, 0.2, 0.12, 0, PW, [0.15, 0.3, 0.7], true, IN);                                     // the washer bottle
          if (hi) {
            K.cyl([1.3, 0.67, 0.3], [1.3, 0.67, 0.36], 0.04, DK, inn(6, { capA: null, capB: null }));                      // the distributor
            K.cyl([1.3, 0.67, 0.36], [1.3, 0.67, 0.39], 0.04, [0.42, 0.18, 0.1], inn(6, { r2: 0.022, capA: null }));       // its cap
            K.bar([1.3, 0.7, 0.385], [1.4, 0.768, 0.285], 0.008, HT, inn(3)); K.bar([1.4, 0.768, 0.285], [1.4, 0.768, -0.21], 0.008, HT, inn(3));   // the leads along the valley
            for (const z of ZC) K.cyl([1.4, 0.75, z], [1.4, 0.778, z], 0.014, DK, inn(4, { capA: null }));                 // the plugs' caps
            for (const dx of [-0.15, -0.09, 0.09, 0.15]) K.box(1.4 + dx, 0.785, 0, 0.012, 0.005, 0.5, 0, AL, null, true, IN);   // the covers' ribs
            K.cyl([1.52, 0.785, 0.18], [1.52, 0.805, 0.18], 0.028, DK, inn(5, { capA: null }));                            // the oil filler
            K.bar([1.655, 0.55, -0.2], [1.69, 0.74, -0.2], 0.005, AL, inn(3)); K.box(1.69, 0.74, -0.2, 0.02, 0.012, 0.02, 0, [0.9, 0.75, 0.1], null, false, IN);   // the dipstick
            K.cyl([1.65, 0.45, -0.1], [1.73, 0.45, -0.1], 0.038, [0.85, 0.85, 0.82], inn(5, { capA: null }));              // the oil filter
            K.cyl([1.6, 0.5, -0.3], [1.6, 0.5, -0.4], 0.055, AL, inn(6, { capA: null }));                                  // the alternator
            K.cyl([1.4, 0.42, -0.3], [1.4, 0.42, -0.33], 0.07, DK, inn(6, { capA: null }));                                // the crank's pulley
            K.bar([1.4, 0.49, -0.32], [1.6, 0.555, -0.32], 0.006, HT, inn(3)); K.bar([1.4, 0.35, -0.32], [1.6, 0.445, -0.32], 0.006, HT, inn(3));   // the belt
            K.cyl([1.22, 0.4, 0.3], [1.22, 0.4, 0.46], 0.04, IR, inn(5, { capA: null }));                                  // the starter
            K.discX(1.798, 0.44, -0.13, 0.115, 10, [0.05, 0.05, 0.055], -1, IN); K.cyl([1.798, 0.44, -0.13], [1.775, 0.44, -0.13], 0.035, DK, inn(5, { capA: null }));   // the fan and its motor
            K.rect(1.799, 0.44, 0.14, 0.26, 0.28, [0.2, 0.2, 0.21], { dir: '-x', inner: true, part: 'body' });             // the core's fins
            K.cyl([1.82, 0.625, 0.2], [1.82, 0.638, 0.2], 0.022, DK, inn(5, { capA: null }));                              // the radiator's cap
            K.bar([1.12, 0.62, -0.24], [1.12, 0.62, 0.24], 0.008, AL, inn(3));                                             // the fuel rail
            K.bar([1.76, 0.365, 0.41], [1.52, 0.45, 0.42], 0.007, HT, inn(3));                                             // the battery's earth strap
            K.bar([1.46, 0.62, 0.42], [1.5, 0.66, 0.34], 0.01, HT, inn(3));                                                // the tank's hose
            K.cyl([1.46, 0.7, 0.47], [1.46, 0.715, 0.47], 0.022, DK, inn(5, { capA: null }));                              // its cap
            K.bar([0.95, 0.84, -0.5], [0.95, 0.84, 0.5], 0.012, HT, inn(3));                                               // the loom along the bulkhead
          }
        }
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). A
        //      transverse engine and front drive: no shaft under the cabin. From the nose: the pan under the bumper, the bay's between
        //      the wheel houses with the sump and the gearbox hanging through it, the two unequal half shafts from the differential to
        //      the hubs, the lower arms; the cabin's pan between the sills with the tunnel up its middle (the exhaust runs in it, the
        //      carpet's tunnel over it), the tank under the rear seat; the pan rising over the twist beam and its trailing arms, the
        //      exhaust over the beam to the silencer across the tail (that one goes with the rear bumper, as the garage's; not drawn
        //      under a garage exhaust: that one brings its own drum, mounts.auspuh). No springs, dampers or anti-roll bars here: the
        //      garage's stand in their places (mounts.vzmeti, amortizerji, stabilizatorji).
        //      Visoki: the gearbox apart from the sump with the differential's housing, the sump's guard and plug, the subframe with
        //      the arms' rear legs, the rack with its boots and track rods, the shafts' boots, the flex joint, the catalyst and the
        //      middle silencer with the tunnel's heat shield and the rubber hangers, the tank's straps and filler, the fuel and brake
        //      lines, the hand brake's cables, the beam's bushes and spring seats, the spare wheel's well, the floor's ribs, the straps ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], TNK = [0.13, 0.13, 0.14];
          const WZ = 0.56, SW = 0.73, hi = K.hi, DN = [0, -1, 0];   // (WZ: the wheel houses' inner walls; SW: the sills' inner edges)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * (out || DN)[0] + n[1] * (out || DN)[1] + n[2] * (out || DN)[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, w0, x1, y1, w1, col) => fc([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col || PAN);   // (a strip of the floor from x0 to x1, its half widths, seen from below)
          const flat = (a, b, w, col) => fc([[a[0], a[1], a[2] - w], [b[0], b[1], b[2] - w], [b[0], b[1], b[2] + w], [a[0], a[1], a[2] + w]], col);   // (a flat bar from a to b, running along the car, 2 w wide)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const fy = (x) => 0.235 + (0.78 - x) * 0.01 / 1.735;   // (the cabin's pan: rising a little to the rear, as the sills)
          K.part('body', () => {
            pan(1.52, 0.235, 0.72, 1.84, 0.15, 0.5); pan(0.78, 0.235, WZ, 1.52, 0.235, WZ);   // under the nose to the bumper's foot; the bay's, between the wheel houses
            for (const sd of [-1, 1]) { fc([[0.78, 0.235, sd * 0.11], [-0.955, 0.245, sd * 0.11], [-0.955, 0.245, sd * SW], [0.78, 0.235, sd * SW]], PAN);   // the cabin's, either side of the tunnel
              fc([[0.78, 0.235, sd * 0.11], [-0.955, 0.245, sd * 0.11], [-0.955, 0.33, 0], [0.78, 0.32, 0]], PAN2); }   // the tunnel
            pan(-1.08, 0.33, WZ, -0.955, 0.245, WZ);   // rising over the rear axle; between the wheel houses; under the tail (Visoki: out to the bumper's corners)
            if (hi) { pan(-1.685, 0.33, WZ, -1.08, 0.33, WZ); pan(-1.87, 0.33, 0.54, -1.685, 0.33, 0.7); } else pan(-1.87, 0.33, 0.54, -1.08, 0.33, WZ);
            if (hi) { tub(1.24, 1.56, -0.02, 0.2, 0.185, 0.235, 0.015, ALU2, [0.16, 0.16, 0.17]);   // the sump (its guard's plate under it)
              tub(1.28, 1.5, 0.42, 0.11, 0.19, 0.235, 0.02, ALU);   // the gearbox, on the engine's end
              K.cyl([1.2, 0.222, 0.2], [1.2, 0.222, 0.34], 0.05, ALU, { n: 8 }); }   // the differential's housing behind it
            else tub(1.24, 1.56, 0.16, 0.36, 0.188, 0.235, 0.018, ALU2);   // the sump and the gearbox on its end
            for (const sd of [-1, 1]) { const zi = sd < 0 ? 0.16 : 0.36, A = [1.2, 0.214, zi], H = [1.15, 0.28, sd * 0.63];   // the half shafts: the long one under the sump's back, the short one out of the gearbox
              if (hi) K.bar(A, H, 0.016, STL, { n: 5 }); else fc([[A[0] - 0.016, A[1], A[2]], [H[0] - 0.016, H[1], H[2]], [H[0] + 0.016, H[1], H[2]], [A[0] + 0.016, A[1], A[2]]], STL);
              fc([[1.21, 0.216, sd * 0.38], [1.14, 0.206, sd * 0.64], [0.9, 0.222, sd * 0.4]], STL);   // the lower arms (pressed, L-shaped: the leg back to the subframe)
              if (hi) K.bar([-0.9, 0.222, sd * 0.5], [-1.32, 0.29, sd * 0.61], 0.024, STL, { n: 4 }); else flat([-0.9, 0.222, sd * 0.5], [-1.32, 0.29, sd * 0.61], 0.03, STL); }   // the rear trailing arms
            K.cyl([-1.1, 0.256, -0.53], [-1.1, 0.256, 0.53], 0.025, STL, { n: hi ? 6 : 3, capA: null, capB: null });   // the twist beam between them
            K.cyl([0.95, 0.272, 0], [-0.955, 0.282, 0], 0.022, EXH, { n: hi ? 6 : 3, capA: null, capB: null });   // the exhaust in the tunnel
            if (hi) { K.bar([-0.955, 0.282, 0], [-1.2, 0.302, -0.32], 0.022, EXH, { n: 5 }); K.bar([-1.2, 0.302, -0.32], [-1.76, 0.3, -0.32], 0.022, EXH, { n: 5 }); }   // over the beam, past the spare wheel's well
            else fc([[-0.955, 0.282, -0.022], [-1.76, 0.3, -0.322], [-1.76, 0.3, -0.278], [-0.955, 0.282, 0.022]], EXH);
            if (hi) tub(-0.9, -0.44, 0.37, 0.22, 0.21, 0.245, 0.02, TNK, [0.16, 0.16, 0.17]);   // the tank under the rear seat, beside the tunnel (Normalni: its foot and its ends)
            else { fc([[-0.9, 0.21, 0.15], [-0.44, 0.21, 0.15], [-0.44, 0.21, 0.59], [-0.9, 0.21, 0.59]], [0.16, 0.16, 0.17]);
              for (const [x, e] of [[-0.9, -0.02], [-0.44, 0.02]]) fc([[x, 0.21, 0.15], [x, 0.21, 0.59], [x + e, 0.245, 0.61], [x + e, 0.245, 0.13]], TNK, [e, 0, 0]); }
            if (hi) {
              tub(0.84, 0.92, 0, 0.5, 0.208, 0.235, 0.01, STL);   // the subframe's cross-member under the bulkhead
              for (const sd of [-1, 1]) {
                tub(0.92, 1.26, sd * 0.33, 0.03, 0.21, 0.235, 0.008, STL);   // its legs forward
                K.cyl([0.99, 0.224, sd * 0.26], [0.992, 0.226, sd * 0.36], 0.024, RUB, { n: 5, capA: null, capB: null, r2: 0.012 });   // the rack's boots, the track rods
                K.bar([0.992, 0.226, sd * 0.36], [1.04, 0.25, sd * 0.62], 0.008, STL, { n: 3 });
                K.cyl([1.2, 0.214, sd < 0 ? 0.1 : 0.36], [1.197, 0.217, sd < 0 ? 0.01 : 0.42], 0.04, RUB, { n: 6, capA: null, capB: null, r2: 0.022 });   // the shafts' boots
                K.cyl([1.158, 0.27, sd * 0.53], [1.151, 0.279, sd * 0.61], 0.022, RUB, { n: 6, capA: null, capB: null, r2: 0.042 });
                K.cyl([-0.9, 0.222, sd * 0.46], [-0.9, 0.222, sd * 0.54], 0.034, RUB, { n: 6 });   // the trailing arms' bushes
                K.cyl([-1.3, 0.262, sd * 0.47], [-1.3, 0.27, sd * 0.47], 0.06, STL, { n: 8, capB: null });   // the spring seats on the arms
                K.bar([-1.1, 0.256, sd * 0.48], [-1.26, 0.28, sd * 0.56], 0.014, STL, { n: 3 });   // (the beam's gussets)
                K.bar([1.1, 0.229, sd * 0.2], [1.1, 0.229, sd * 0.55], 0.005, CU, { n: 3 }); K.bar([-1.0, 0.285, sd * 0.3], [-1.24, 0.322, sd * 0.55], 0.005, CU, { n: 3 });   // the brake lines to the wheels
                K.bar([-0.2, 0.238, sd * 0.13], [-0.94, 0.24, sd * 0.56], 0.006, RUB, { n: 3 });   // the hand brake's cables
                for (const z of [0.3, 0.52]) tub(-0.4, 0.6, sd * z, 0.016, 0.228, 0.236, 0.012, PAN2); }   // the floor's pressed ribs
              K.cyl([0.99, 0.224, -0.26], [0.99, 0.224, 0.26], 0.015, ALU2, { n: 5, capA: null, capB: null });   // the steering rack
              K.box(1.4, 0.178, -0.02, 0.24, 0.008, 0.3, 0, [0.22, 0.22, 0.235], null, false);   // the sump guard's raised middle
              K.cyl([1.3, 0.176, -0.12], [1.3, 0.186, -0.12], 0.014, STL, { n: 5 });   // the drain plug
              K.cyl([0.95, 0.272, 0], [0.8, 0.273, 0], 0.03, STL, { n: 6 });   // the flex joint
              K.cyl([0.7, 0.268, 0], [0.4, 0.27, 0], 0.045, EXH, { n: 8, r2: 0.045 });   // the catalyst
              K.box(-0.3, 0.226, 0, 0.46, 0.075, 0.15, 0, EXH, K.shade(EXH, 0.85), true);   // the middle silencer
              for (const sd of [-1, 1]) fc([[0.76, 0.2365, sd * 0.1], [-0.6, 0.2445, sd * 0.1], [-0.6, 0.31, sd * 0.03], [0.76, 0.3, sd * 0.03]], ALU);   // the tunnel's heat shield
              for (const [x, z] of [[0.2, 0.06], [-0.7, -0.06], [-1.5, -0.37]]) K.box(x, x < -1 ? 0.3 : 0.27, z, 0.03, 0.04, 0.02, 0, RUB, null, false);   // the rubber hangers
              for (const x of [-0.78, -0.56]) pan(x - 0.014, 0.208, 0, x + 0.014, 0.208, 0, STL), fc([[x - 0.014, 0.208, 0.13], [x + 0.014, 0.208, 0.13], [x + 0.014, 0.208, 0.61], [x - 0.014, 0.208, 0.61]], STL);   // the tank's straps
              K.bar([-0.78, 0.24, 0.56], [-1.0, 0.32, 0.555], 0.022, TNK, { n: 4 });   // its filler, up into the wheel house
              K.bar([-0.44, 0.238, 0.2], [0.9, 0.2375, 0.2], 0.006, TNK, { n: 3 });   // the fuel line to the engine
              K.bar([-1.0, 0.285, -0.3], [-1.0, 0.285, 0.3], 0.005, CU, { n: 3 }); K.bar([-1.0, 0.285, -0.2], [-0.955, 0.243, -0.2], 0.005, CU, { n: 3 }); K.bar([-0.955, 0.243, -0.2], [1.1, 0.229, -0.2], 0.005, CU, { n: 3 });   // the brake line along the floor
              K.cyl([-1.48, 0.268, 0], [-1.48, 0.33, 0], 0.23, PAN2, { n: 10, capB: null });   // the spare wheel's well
            }
          }, { sub: 'dno', noCrush: true });
          if (!(K.fitted && K.fitted.auspuh)) K.part('bumperR', () => {
            K.cyl([-1.81, 0.3, -0.42], [-1.81, 0.3, 0.22], 0.05, EXH, { n: hi ? 8 : 3 });   // the silencer across the tail, the stock pipe out by its left end
            if (hi) { for (const z of [-0.28, 0.08]) K.box(-1.81, 0.246, z, 0.112, 0.084, 0.02, 0, STL);   // its straps
              K.bar([-1.81, 0.3, -0.42], [-1.76, 0.274, -0.48], 0.03, EXH, { n: 4 }); }   // the elbow into the tail pipe
          }, { sub: 'dno' }); }
        // (the garage's other hidden parts, none stock: K.deli, js/deli/skriti.js)
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
