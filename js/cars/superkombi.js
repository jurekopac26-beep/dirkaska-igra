/* Vehicle 'superkombi' — SUPERKOMBI: a 1980s / 90s racing van, a race engine in the middle. Signature features: 1) a one-box van body
   lowered over wide race wheels, 2) big side intakes for the mid-mounted engine, 3) a rear wing across the roof edge, 4) a deep front
   spoiler, 5) flared arches and a race livery. L 4.70 W 1.95 H 1.75, wheelbase 2.80, overhangs F 0.85 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the rectangular lamp in the nose's black band (u out from the car's middle, v up; metres round
  // z 0.53, y 0.62): every option takes this outline, in the band
  const LAMP = [[-0.19, -0.065], [0.19, -0.065], [0.19, 0.065], [-0.19, 0.065]];
  VEHICLE_DEFS.push({
    id: 'superkombi', name: 'SUPERKOMBI', cat: 'posebni', ord: 1, drive: 'MR',
    desc: 'Dirkalni kombi iz 80-ih in 90-ih z dirkalnim motorjem na sredini.',
    phys: { mass: 1250, a: 1.5, b: 1.3, kI: 1.28, kw: 520, redline: 8500, idle: 1000, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 4.84, rw: 0.34, cDrag: 0.5, len: 4.7, wid: 1.95, steerMax: 0.6,
      tracK: 1.1, brakeK: 1.05, spinK: 0.25, aero: 0.00005, loose: 0.8, sway: 1.3, aiGap: 7.5, aiPass: 4 },   // (aiGap / aiPass: its AI follows further back and passes wider: fewer pile-ups on the Nordschleife, tests/fleet.test.js 8b)
    arc: { amax: 1.8, kv: 2.2, rmin: 4.8 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.14, pwr: 0.07, out: 1.2, turn: 1.05, w: 1.02 },   // (the MR layer: quick turn-in, lift rotation; its own liftP, pwr, turn)
    stats: { power: 10, grip: 10, weight: 7, drift: 6 },
    price: 70000, pk: 'unl', field: ['superkombi'],
    // (its six panes (the windscreen, the tailgate's window, each side's door window and the side window behind it, the small pane ahead of the door with it); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.37, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.95, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.18, lz: -0.88, k: 'DL' }, { id: 'DR', g: 3, lx: 0.18, lz: 0.88, k: 'DR' }, { id: 'QL', g: 2, lx: -0.22, lz: -0.87, k: 'QL' }, { id: 'QR', g: 3, lx: -0.22, lz: 0.87, k: 'QR' }],
    snd: { kind: 'v10', hz: 1, loud: 1.2 },
    expect: { t100: [2.97, 3.48], vmax: [259, 275], latG: [2.39, 2.49], d100: [21.6, 23.9] },
    // (where the look has them: the short bonnet ahead of the windscreen, the tailgate at the tail, the wing over the roof's back edge, the
    // mirrors at the windscreen's foot, the doors behind the front wheels; a lost one flies off from there)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wipers' },
    parts: { set: 'race', ht: 1.75, y0: 0.14,
      over: { hood: { lx: 0.77, y: 0.93 }, trunk: { lx: -0.98, y: 1.12 }, wing: { y: 1.71 }, doorL: { lx: 0.18 }, doorR: { lx: 0.18 }, mirrorL: { lx: 0.47, y: 1.12 }, mirrorR: { lx: 0.47, y: 1.12 } },
      // (as KOLIBRI's: the head lamps parts of their own, the tail lamps up the corner posts each with its black surround; the wipers; a
      // hit on a lamp's corner knocks it out)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.04, lx: 0.993, lz: -0.544, y: 0.62 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.04, lx: 0.993, lz: 0.544, y: 0.62 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -0.995, lz: -0.79, y: 0.81 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -0.995, lz: 0.79, y: 0.81 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.564, lz: -0.07, y: 1.05 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's back edge, in the wing's part (in place of the wing on
    // its struts); the head lamps in the place of the rectangular lamps (every option in their outline, LAMP, in the black band), in the
    // lamps' parts; the rims
    mounts: {
      krilo: { x: -2.19, w: 0.75, part: 'wing' },
      zarometi: { x: 2.333, y0: 0.62, lean: 0, zc: 0.53, yc: 0.62, s: 0.7, hosts: ['headL', 'headR'], shape: LAMP, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit's lip on the deep spoiler's face over the splitter, its diffuser under the rear
      // bumper (the stock splitter and diffuser kept by the options without a piece of their own there), its skirts between the flares'
      // feet; the short bonnet from the wipers to the nose; the grille between the lamps in the black band; the indicators where the
      // stock ones are in the band (the repeaters on the fenders over the flares), the rear ones on the rear bumper, the mirrors' fronts;
      // the extra lamps in front of the brake ducts, on a bar in front of the band (its feet on the nose's face), a light bar in the
      // radiator's mouth, the roof bar on the roof's front, the pod over the nose
      aero: { xf: 2.33, xr: -2.33, w: 0.84, yf: 0.1, yr: 0.18, sill: [-0.75, 0.93], ws: 0.9, ys: 0.22, lipF: [2.25, 0.045, 0.24, 0.025, 1.8], lipR: [-2.2, 0.09, 0.28, 0.1, 1.5], exh: [-0.22, 0.05], archIn: 0.008 },
      hauba: { x0: 1.34, x1: 2.3, w: 0.78, rel: true },
      maska: { x: 2.333, y0: 0.62, lean: 0, yc: 0.62, w: 0.62, h: 0.14 },
      zmigavci: { front: { x: 2.336, y: 0.62, z: 0.78, w: 0.08, h: 0.12, part: 'body' }, side: { x: 1.18, y: 0.83, z: 0.9, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.336, y: 0.38, z: 0.62, part: 'bumperR' }, mirror: { x: 1.1505, y: 1.092, z: 0.92, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.33, 0.3, 0.62], nose: [2.318, 0.62], intake: [2.33, 0.29, 0.84, 0.17], roof: [0.33, 0.7], pod: [2.333, 0.5, 0.76, 0.66], part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room up the corner posts (KOLIBRI's strip laid into it), the band across the tailgate between
      // them; the twin tailpipes' tips (the left one; the flap valves on the pipes); the tailgate: its panel from the bumper to the window's
      // foot, the window up to the roof's edge (in pieces: a blanked window over the step under the glass, not a flat sheet 2.4 cm off it),
      // the black band across it; the tow points on the bumpers' faces (the front one between the radiator's mouth and the brake duct);
      // the flaps behind the flares' feet, the guards on the sills between them (inside the aero kit's skirts)
      zadnje_luci: { x: -2.325, zc: 0.77, yc: 0.81, w: 0.14, h: 0.3, shape: [[-0.06, -0.21], [0.06, -0.21], [0.06, 0.21], [-0.06, 0.21]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.334, y: 0.81, w: 0.58, h: 0.04, part: 'trunk' } },
      auspuh: { x: -2.37, y: 0.32, z: 0.22, r: 0.05, len: 0.2, valve: true, part: 'bumperR' },
      prtljaznik: { x: [-2.33, -2.29], glass: -2.19, w: 0.64, face: [-2.33, 0.58, 1.05], cells: 4, part: 'trunk', garnish: [-2.334, 0.81, 1.2, 0.17] },
      vlecne_kljuke: { f: [2.333, 0.3, 0.455], r: [-2.333, 0.38, 0.42] },
      lovilci_blata: { x: [0.95, -1.85], z: [0.66, 0.96], y: [0.34, 0.08], sill: [-0.72, 0.9, 0.24, 0.905], part: 'body' },
      // (js/deli/streha.js) the sunroofs on the flat roof (over the front seats, over the engine), the scoop's mouth over the
      // windscreen's top; the aerials (none stock): the rod on the roof's rear, the fin ahead of the wing, the stub behind a roof bar, the
      // whip mid-roof; the louvres over the upright tailgate's window
      streha: { x0: -1.85, x1: 0.38, xf: 0.34, xr: -1.0 },
      stresna_zajemalka: { x: 0.29, z: 0 },
      antena: { x: -1.45, z: 0.6, fin: [-1.75, 0], front: [0.25, 0.44], whip: -0.6, part: 'body' },
      zaluzije: { x0: -2.29, y0: 1.13, x1: -2.2, y1: 1.55, w: 0.6, part: 'trunk' },
      // (js/deli/bok.js) the stock mirrors at the windscreen's foot, the front doors inside their shut lines (the handle over the skin; the
      // net's and the light glass's window from the B-pillar, raked short of the glass's twist: between the sections at 0.38 and 1.31 its
      // left side bulges up to 15 mm out of the window band they lie on); the brakes through the slicks' spokes, the centre-lock nut
      ogledala: { x: 1.1, y: 1.12, z: 0.92, w: 0.1, h: 0.08, d: 0.13, z0: 0.86 },
      vrata: { x: [-0.06, 1.12], y: [0.34, 0.99], handle: [-0.02, 0.9, 0.907, 0.14, 0.03], win: [[-0.03, 0.07], [0.85, 0.07], [0.55, 0.9], [-0.03, 0.9]], frame: [-0.06, -0.03, 0.9, 0.93],
        zadaj: { host: ['quarterL', 'quarterR'], x: [-0.99, -0.06], handle: [-0.88, 0.9, 0.907, 0.14, 0.03], win: [[-0.95, 0.07], [-0.13, 0.07], [-0.13, 0.9], [-0.95, 0.9]], frame: [-0.99, -0.95, 0.9, 0.93], rubSide: true } },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2, lock: true },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet and the roof in place of the livery's twin ones (the side band
      // stays); the decals above the side band on the doors and the sliding door, on the bonnet beside the stripes and the roof; the sun
      // strip on the windscreen's top; the fuel cap on the right rear quarter; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.12, 0.3], x: [[1.34, 2.3], [-2.14, 0.34]], w: 0.78 },
      nalepke: { side: [[-0.03, 1.08], [0.72, 1.08], [-0.98, -0.12]], y: [0.8, 0.97], hood: { x: [1.4, 2.15], z: [0.34, 0.72] }, roof: { x: [-1.8, 0.2] } },
      soncni_pas: { x: [0.39, 0.52] }, zamasek: { x: -2.0, y: 0.62, z: 0.902, r: 0.045 },
      celjusti: { r: [0.09, 0.169], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the V10 between the axles: the filter behind it on the gearbox (its duct onto
      // the block), the battery against the right side radiator (the side has no skin under 0.24 behind the doors), the turbos on the
      // headers over 0.34 (lower, through the rear wheel's opening), the intercooler on the gearbox, the control box on the gearbox; the
      // struts through the wheel wells' liners, the bars over the floor
      filter_zraka: { x: -1.5, y: 0.46, z: -0.3 }, akumulator: { x: -0.58, y: 0.21, z: 0.52 }, turbo: { x: -1.1, y: 0.345, z: 0.3, twin: [-0.6, 0], ic: [-1.68, 0.52, 0.06] },
      cip: { x: -1.55, y: 0.52, z: 0.12 },
      vzmeti: { in: 0.175, top: 0.7 }, amortizerji: { in: 0.175, top: 0.7 }, stabilizatorji: { in: 0.14, floor: [0.17, 0.19] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the one-box van (a short sloping bonnet running into a long raked
    // windscreen, a flat roof, an upright tailgate), lowered over wide slicks in flared arches. The standard regions split it (the bonnet,
    // the tailgate with its glass, the front fenders with the quarter-lights, the front doors with their glass, the rear quarters with the
    // sliding door's window and the side intake, the deep front spoiler and the rear bumper at the loft's ends); the wing on its struts
    // across the roof's back edge in its part. The livery: the paint, a band in the stripe colour sweeping up the side and twin stripes over
    // the bonnet and the roof, black skirts and pillars, the start number on the doors and the roof
    look: {
      body: { len: 4.7, wid: 1.95, roofY: 1.63, wz: 0.17,
        // (the sections sit on the cuts the regions and the arches make anyway: the windscreen's base on the front arch's, the bonnet's
        // front at the spoiler's back edge, the roof's back edge at the rear bumper's, the intake's back edge on the rear arch's last)
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.33, 0.86, 0.18, 0.98, 0.7, 1.05, 0.02, 'b', 0.08],    // the tail: the rear bumper and the tailgate's lower panel (the end cap)
          [-2.29, 0.88, 0.17, 1.0, 0.72, 1.1, 0.03, 'gr', 0.08],         // the tailgate's glass, nearly upright, between the D-pillars
          [-2.19, 0.9, 0.17, 1.0, 0.75, 1.55, 0.05, 'r', 0.09],          // the roof's back edge
          [-1.68, 0.9, 0.16, 1.0, 0.8, 1.57, 0.06, 'r', 0.1],            // (the side intake's back edge)
          [0.38, 0.9, 0.14, 1.0, 0.8, 1.57, 0.06, 'gf', 0.1],            // the windscreen's top
          [1.31, 0.9, 0.14, 0.98, 0.84, 1.03, 0.03, 'b', 0.1],           // the windscreen's base (the cowl)
          [2.18, 0.88, 0.08, 0.8, 0.83, 0.85, 0.02, 'b', 0.09],          // the short sloping bonnet; the spoiler from here, deep under it
          [2.33, 0.84, 0.07, 0.72, 0.79, 0.76, 0.01, 'b', 0.07]],        // the nose: the lamps' panel over the spoiler's face
        eye: { x: 0.12, y: 1.22, near: 0.25, tilt: 0.06, style: 'closed' },   // (high and upright, as in a van; the roll cage round it)
        door: [1.12, -0.06], bumpF: 0.15, bumpR: 0.14, bumpY: [0.5, 0.56],
        engine: [-0.85, 0.68], engRear: true, cage: true,                    // (the race engine behind the seats, between the axles: its top)
        crush: { x0: -2.34, x1: -0.55, z: 0.84 } },                          // (the roof over the engine sinks, the wing on it to its trailing edge; the cage holds the cabin's)
      wheels: { style: 'slick', w: 0.27, wR: 0.31, rim: [0.17, 0.17, 0.19], gap: 0.04,
        face(h) { const R = this.rim, q = h.rr * 1.06, T = Math.PI / 8, n = h.hi ? 10 : 5;   // (the slick's own face, and the lip's edge down to the tyre's wall: no light between them)
          if (h.full) for (let i = 0; i < 16; i++) h.g.quadO(h.p(i * T, h.zo, q), h.p(i * T, h.zo + 0.004, q), h.p((i + 1) * T, h.zo + 0.004, q), h.p((i + 1) * T, h.zo, q), R, [0, 0, h.zo]);
          for (let k = 0; k < n; k++) h.spokeQ(k / n * Math.PI * 2, h.rr * 0.05, h.rr * 0.16, h.r1, [0.6, 0.61, 0.64], h.z0, h.top);
          h.capF(h.rr * 0.14, 6, [0.86, 0.14, 0.1], h.zd + 0.012, 0.014); } },
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small parts of the engine bay; the shell the same)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the cabin, the engine bay and the flat floor in the inner block: its own budget, as KOLIBRI's)
      // (the tailgate is its glass and the panel under it: the D-pillars beside the glass stay on the body with the tail lamps)
      regions: (std) => std.map(r => r.part === 'trunk' ? Object.assign({}, r, { bands: ['edge', 'crown'] }) : r),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], GR = [0.32, 0.33, 0.35];
        const A0 = K.arches[0], A1 = K.arches[1], XA = A1.x + A1.half, XB = A0.x - A0.half;    // (the skirt from the rear arch to the front one)
        const XI0 = A1.x + A1.half * Math.cos(Math.PI / 6), XI1 = A1.x - A1.half;               // (the side intake: between two of the rear arch's cuts)
        // ---- the shell: the paint; the glass (the windscreen and the quarter-lights beside it, the side windows forward of the intake, the
        //      tailgate's window); black under the sills, the spoiler and the bumper ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return B;
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          if (kind === 'r' && (e === 2 || e === 6)) return at.x > XI0 ? G : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const LD = L.decal;
        // the glasshouse: black pillars and frames (one dark band of glass round the cabin, as the vans had)
        LD.band([[0.38, 0.86], [1.31, 0.86], [1.31, 1], [0.38, 1]], B, null, 0.008);                     // the A-pillar (the windscreen's edge)
        LD.band([[1.09, 0], [1.15, 0], [1.15, 1], [1.09, 1]], B, null, 0.009);                            // the door's front edge (the quarter-light ahead of it)
        LD.band([[-0.12, 0], [-0.03, 0], [-0.03, 1], [-0.12, 1]], B, null, 0.009);                        // the B-pillar
        LD.band([[XI0, 0], [1.31, 0], [1.31, 0.06], [XI0, 0.06]], B, null, 0.008);                        // along the belt
        LD.band([[XI0, 0.93], [0.38, 0.93], [0.38, 1], [XI0, 1]], B, null, 0.008);                        // under the roof's edge
        // the livery: a band in the stripe colour sweeping up the side from the nose to the tail; the black skirts
        LD.side([[2.34, 0.36], [2.34, 0.54], [-2.34, 0.96], [-2.34, 0.78]], S, null, 0.008);
        K.deli('crte', () => { for (const sd of [-1, 1]) {                                                 // twin stripes over the bonnet and the roof (the garage's in their place: mounts.crte)
          LD.top([[1.34, sd * 0.14], [2.3, sd * 0.14], [2.3, sd * 0.26], [1.34, sd * 0.26]], S, 0.008);
          LD.top([[-2.14, sd * 0.14], [0.34, sd * 0.14], [0.34, sd * 0.26], [-2.14, sd * 0.26]], S, 0.008); } });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti', 'zamasek']) K.deli(id, () => {});        // (the garage's decals, sun strip, calipers and fuel cap: none stock)
        K.decal(L.secs.map(q => Object.assign({}, q, { tk: q.tk - 0.008 }))).side([[XA + 0.02, 0.2], [XB - 0.02, 0.2], [XB - 0.02, 0.33], [XA + 0.02, 0.33]], B, null, 0.008);   // (its foot 4 mm under the flat side's: no line of paint over the black tuck)
        LD.side([[2.18, 0.1], [2.34, 0.1], [2.34, 0.2], [2.18, 0.2]], B, null, 0.008);                      // (the spoiler's black lip, round its corners)
        // the sliding door: its rear shut line under the intake's lip, its rail along the quarter under the windows
        LD.side([[XI0 - 0.03, 0.25], [XI0 - 0.015, 0.25], [XI0 - 0.015, 0.995], [XI0 - 0.03, 0.995]], D, null, 0.009);
        LD.side([[-2.02, 0.935], [XI0 - 0.03, 0.935], [XI0 - 0.03, 0.955], [-2.02, 0.955]], D, null, 0.009);
        // ---- the flared arches (in the paint, round the wide slicks) ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r - 0.006, A.r + 0.15, sd * (A.x > 0 ? 0.828 : 0.832), sd * 0.975, P, { n: 6, a0: 0.04, a1: Math.PI - 0.04 });
        // ---- the side intakes for the mid-mounted engine: where the rear side window was, a black mouth with its slats, a lip at its front
        //      edge and over it standing out into the air ----
        for (const sd of [-1, 1]) {
          const f = sd < 0 ? '-z' : 'z', Q = sd < 0 ? 'quarterL' : 'quarterR', zb = (y) => sd * (0.9 - 0.1 * (y - 1) / 0.57 + 0.012);   // (the window band's plane there: w 0.9 at the belt, wt 0.8 at 1.57)
          const face = (pts, col, dz) => { const q = pts.map(([x, y]) => [x, y, zb(y) + sd * (dz || 0)]); K.face(sd > 0 ? q : q.reverse(), col, { part: Q }); };
          face([[XI1 + 0.05, 1.05], [XI0 - 0.04, 1.05], [XI0 - 0.04, 1.47], [XI1 + 0.05, 1.47]], B);
          for (const y of [1.16, 1.26, 1.36]) face([[XI1 + 0.06, y - 0.012], [XI0 - 0.05, y - 0.012], [XI0 - 0.05, y + 0.012], [XI1 + 0.06, y + 0.012]], GR, 0.006);
          K.box(XI0 - 0.02, 1.02, sd * 0.905, 0.05, 0.47, 0.05, 0, P, null, false, { part: Q });                   // (the lip at its front edge)
          K.box((XI0 + XI1) / 2, 1.47, sd * 0.85, XI0 - XI1 - 0.04, 0.035, 0.07, 0, P, null, false, { part: Q });   // (the brow over it)
          // the start number on the front door (over the band), its handle, its hinge; the mirror
          K.number(0.45, 0.62, sd * 0.918, 0.34, { dir: f, host: sd < 0 ? 'doorL' : 'doorR' });
          K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.1, 0.3, sd * 0.9], [1.1, 0.95, sd * 0.9]);
        }
        // (the handles and the mirrors; the garage's doors and mirrors in their place: K.deli, mounts.vrata, ogledala)
        K.deli('vrata2', () => {});   // (the rear doors: stock none of their own; mounts.vrata.zadaj)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.02, 0.9, sd * 0.913, 0.14, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.1, 1.12, sd * 0.92, { col: B, w: 0.1, h: 0.08, d: 0.13 }); });
        // ---- the nose: rectangular lamps in a black band, the slot between them; the deep front spoiler (the loft's end under the bumper's
        //      line, 'bumperF'): the radiator's mouth, the brake ducts, a band in the stripe colour over them, the splitter under it ----
        K.rect(2.333, 0.62, 0, 1.6, 0.17, B, { part: 'body' });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.336, 0.62, sd * 0.78, 0.08, 0.12, K.rgb(0xff9a1e), { part: 'body' }); });   // (the garage's indicators in their place: mounts.zmigavci)
        // (the lamps parts of their own: headL, headR; the garage's in their place, in the band: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.34, 0.62, sd * 0.53, 0.065, { shape: 'rect', w: 0.38, h: 0.13, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.deli('maska', () => K.grille(2.336, 0.62, 0, 0.6, 0.1, { slats: 2, slatCol: GR, part: 'body' }));   // (the garage's grille in its place: mounts.maska)
        K.deli('relijske_luci', () => {});                                                          // (the garage's rally lamps: none stock)
        let chin = false;   // (the stock splitter drawn: no garage kit fitted, K.deli('aero'); so the stock diffuser too, in its place in the tail)
        K.part('bumperF', () => {
          K.rect(2.334, 0.29, 0, 0.84, 0.17, B); K.grille(2.336, 0.29, 0, 0.8, 0.14, { slats: 2, slatCol: GR });   // the radiator's mouth
          for (const sd of [-1, 1]) K.rect(2.334, 0.28, sd * 0.64, 0.3, 0.13, B);                  // the brake ducts
          K.rect(2.334, 0.44, 0, 1.62, 0.04, S); K.rect(2.334, 0.135, 0, 1.64, 0.13, B);           // (a band in the stripe colour over them; the black lip under them)
          K.deli('aero', () => { K.box(2.25, 0.045, 0, 0.24, 0.025, 1.8, 0, B); chin = true; });   // the splitter (4 cm proud of the face; the garage's kit in its place: mounts.aero)
        }, { hinge: [[2.2, 0.3, -0.8], [2.2, 0.3, 0.8]] });
        K.part('hood', () => K.deli('hauba', () => {}));                                            // (the garage's bonnet: mounts.hauba)
        for (const z of [-0.42, 0.28]) K.bar([1.34, 1.04, z - 0.3], [1.31, 1.06, z + 0.3], 0.01, B, { n: 4, part: 'wiperFront' });   // the wipers
        K.hinge('hood', [1.31, 1.02, -0.7], [1.31, 1.02, 0.7]);
        // ---- the tail: the tail lamps up the corner posts (they stay on the body when the tailgate goes), a black band across the
        //      tailgate; the rear bumper (the loft's end under the bumper's line): a black band, the twin tailpipes, the diffuser under it ----
        for (const sd of [-1, 1]) {
          K.box(-2.29, 0.56, sd * 0.77, 0.09, 0.5, 0.18, 0, P, null, false, { part: 'body' });
          const tp = sd < 0 ? 'tailL' : 'tailR', z0 = sd * 0.77 - 0.08, z1 = sd * 0.77 + 0.08;   // (each lamp with its black surround a part of its own: the surround's top 4 mm further back, the piece on the road has a volume)
          K.face([[-2.337, 0.58, z0], [-2.337, 0.58, z1], [-2.341, 1.04, z1], [-2.341, 1.04, z0]], B, { host: tp });
        }
        // (the lamps on their surrounds; the garage's in their room: K.deli, mounts.zadnje_luci)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.338, 0.81, sd * 0.77, 0.12, 0.42, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-2.334, 0.81, 0, 1.2, 0.17, B, { dir: '-x' })));   // (a black band across the tailgate from lamp to lamp; the garage's tailgate: mounts.prtljaznik)
        K.part('trunk', () => K.deli('zaluzije', () => {}));                                       // (the garage's louvres over its window: mounts.zaluzije)
        K.hinge('trunk', [-2.19, 1.6, -0.6], [-2.19, 1.6, 0.6]);
        K.part('bumperR', () => {
          K.rect(-2.334, 0.215, 0, 1.64, 0.07, B, { dir: '-x' }); K.rect(-2.334, 0.5, 0, 1.6, 0.035, S, { dir: '-x' });
          if (chin) K.box(-2.2, 0.09, 0, 0.28, 0.07, 1.5, 0, B);                                  // the diffuser (with the splitter: K.deli('aero'))
          K.deli('auspuh', () => { for (const sd of [-1, 1]) K.exhaust(-2.37, 0.32, sd * 0.22, 0.05, 0.2, { n: 6 }); });   // (the V10's twin tailpipes; the garage's: mounts.auspuh)
        });
        for (const id of ['vlecne_kljuke', 'lovilci_blata']) K.deli(id, () => {});                    // (the garage's tow points and flaps: none stock)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });   // (its sunroofs, roof scoop and aerials: none stock; in the roof's part, the wing's region over it)
        // ---- the wing across the roof's back edge: its plane black (apart from the roof's stripes in any livery), overhanging the tail;
        //      the endplates in the paint, black struts (never crushed, never dented) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-1.95, 1.7, -2.46, 1.73, 0.04, -0.9, 0.9, B);                               // (its top 1.77: 14 cm over the roof)
          for (const sd of [-1, 1]) { K.endplate([[-1.93, 1.675], [-2.48, 1.675], [-2.48, 1.78], [-1.95, 1.755]], sd * 0.915, 0.014, P);
            K.box(-2.16, 1.58, sd * 0.45, 0.14, 0.13, 0.025, 0, B); }
        }), { noCrush: true, noDent: true });
        // ---- the cabin (the inner block: seen once a door opens, a pane breaks or a part is off), a race van's: the painted floor with the
        //      feet's plates, the tunnel, the sills and the side trim; the dashboard with its hooded dials, the switch panel and the vents; the
        //      wheel on its column; two bucket seats with their harnesses; the lever and the hand brake; the pedals; the doors' cards. Nothing
        //      taller than the old seats' backs (1.145) and nothing hanging from the roof: the roof's room to cave in, crash.test.mjs ----
        const BK = [-1, 0, 0];   // (facing back, towards the seats)
        // (cheap shapes for the inner block, its budget tight: only the faces that can be seen)
        // a flat polygon facing out (its winding turned to the side out points to)
        const fc = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // a disc as one polygon (n - 2 triangles) at the end b of a tube from a, facing on from it, its corners the tube's; tub: the tube with it
        const dsc = (a, b, r, n, col, o) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map(v => v / l), k = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
          const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], p0 = cr(k, u), pl = Math.hypot(...p0), p = p0.map(v => v / pl), q = cr(u, p), pts = [];
          for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * Math.PI * 2; pts.push(b.map((v, j) => v + (p[j] * Math.cos(t) + q[j] * Math.sin(t)) * r)); } fc(pts, col, u, o); };
        const tub = (a, b, r, n, col, cap, o) => { K.bar(a, b, r, col, Object.assign({}, o, { n })); dsc(a, b, r, n, cap, o); };
        // a box's named faces (t top, b bottom, f front, k back, l left, r right); a plate without the edges in skip (or its side 'A' / 'B', along / against its normal)
        const bxf = (x0, x1, y0, y1, z0, z1, faces, col, top, o) => { const F = { t: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]], b: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]],
            f: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]], k: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], BK],
            l: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]], r: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]] };
          for (const k of faces) fc(F[k].slice(0, 4), k === 't' && top ? top : col, F[k][4], o); };
        const plt = (pts, th, col, skip, o) => { const [a, b, c] = pts, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n), m = n.map(w => w / l * th / 2);
          const A = pts.map(p => p.map((w, i) => w + m[i])), B = pts.map(p => p.map((w, i) => w - m[i])), C = [0, 1, 2].map(i => pts.reduce((t, p) => t + p[i], 0) / pts.length);
          if (!skip.includes('A')) fc(A, col, n, o); if (!skip.includes('B')) fc(B, col, n.map(w => -w), o);
          pts.forEach((p, i) => { const j = (i + 1) % pts.length; if (!skip.includes(i)) fc([A[i], A[j], B[j], B[i]], col, C.map((w, k) => (p[k] + pts[j][k]) / 2 - w), o); }); };
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), SZ = -0.38;   // (SZ: the driver's side, left)
          const PL = [0.12, 0.12, 0.13], PL2 = [0.2, 0.2, 0.22], PL3 = [0.3, 0.31, 0.33], FLR = [0.36, 0.37, 0.39], ALU = [0.6, 0.61, 0.64], BLK = [0.04, 0.04, 0.045];
          const SH = [0.09, 0.09, 0.1], CL = [0.24, 0.25, 0.28], BELT = [0.1, 0.25, 0.62], RED = [0.8, 0.12, 0.08], WH = [0.92, 0.92, 0.89], AMB = [0.95, 0.55, 0.12];
          // the floor from the bulkhead to the firewall (painted, a ribbed plate under each pair of feet), the tunnel up the middle (the
          // radiator's pipes in it), the sills, the firewall; the trim on the sides ahead of the doors and behind them
          K.face([[-0.38, 0.2, 0.84], [1.26, 0.2, 0.84], [1.26, 0.2, -0.84], [-0.38, 0.2, -0.84]], FLR, IN);
          for (const sd of [-1, 1]) { const z = sd * 0.38;
            K.face([[0.5, 0.204, z + 0.2], [1.0, 0.204, z + 0.2], [1.0, 0.204, z - 0.2], [0.5, 0.204, z - 0.2]], ALU, IN);
            bxf(-0.38, 1.26, 0.2, 0.3, sd * 0.8 - 0.05, sd * 0.8 + 0.05, 'tlr', PL2, PL3, IN);
            K.rect(1.19, 0.63, sd * 0.86, 0.14, 0.66, PL2, { dir: sd < 0 ? 'z' : '-z', inner: true, part: 'body' });
            K.rect(-0.2, 0.63, sd * 0.86, 0.36, 0.66, PL2, { dir: sd < 0 ? 'z' : '-z', inner: true, part: 'body' }); }
          bxf(-0.38, 1.26, 0.2, 0.3, -0.1, 0.1, 'tlr', PL2, PL3, IN);
          fc([[1.26, 0.2, -0.84], [1.26, 0.2, 0.84], [1.26, 0.67, 0.84], [1.26, 0.67, -0.84]], PL2, BK, IN);
          K.rect(-0.376, 0.64, 0, 1.36, 0.6, [0.5, 0.51, 0.54], { dir: 'x', inner: true, part: 'body' });   // (the heat shield on the bulkhead, the engine behind it)
          // the dashboard: one piece across under the windscreen's foot, its face falling to the knees; the hood over the three dials on the
          // driver's side (the rev counter between two small ones: their rims, the scale's ticks with the red ones at its end, the needles)
          const prof = (z) => [[1.27, 0.975], [0.9, 0.97], [0.81, 0.945], [0.8, 0.86], [0.84, 0.7], [0.98, 0.64], [1.27, 0.66]].map(([x, y]) => [x, y, z]);
          { const a = prof(-0.84), b = prof(0.84); for (let e = 0; e < 7; e++) fc([a[e], a[(e + 1) % 7], b[(e + 1) % 7], b[e]], e === 2 || e === 3 ? PL2 : PL, e < 1 ? [0, 1, 0] : e < 5 ? BK : e < 6 ? [0, -1, 0] : [1, 0, 0], IN); fc(a, PL, [0, 0, -1], IN); fc(b, PL, [0, 0, 1], IN); }
          K.box(0.87, 0.93, SZ, 0.16, 0.11, 0.4, 0, PL, PL, true, IN);
          { const y = 0.985, r = 0.045, z = SZ;
            dsc([1, y, z], [0.788, y, z], r + 0.007, 10, ALU, IN); dsc([1, y, z], [0.786, y, z], r, 10, BLK, IN);
            for (let i = 0; i < 7; i++) { const a = Math.PI * (1.25 - i * 0.25), c = Math.cos(a), sn = Math.sin(a);
              fc([[0.7845, y + sn * r * 0.7 + c * 0.004, z + c * r * 0.7 - sn * 0.004], [0.7845, y + sn * r * 0.7 - c * 0.004, z + c * r * 0.7 + sn * 0.004], [0.7845, y + sn * r * 0.97, z + c * r * 0.97]], i > 4 ? RED : WH, BK, IN); }
            fc([[0.784, y - 0.004, z - 0.003], [0.784, y + 0.004, z + 0.003], [0.784, y + 0.036, z - 0.014]], RED, BK, IN);
            for (const dz of [-0.118, 0.118]) { dsc([1, 0.98, z + dz], [0.788, 0.98, z + dz], 0.034, 8, ALU, IN); dsc([1, 0.98, z + dz], [0.786, 0.98, z + dz], 0.028, 8, BLK, IN);
              fc([[0.784, 0.977, z + dz - 0.003], [0.784, 0.983, z + dz + 0.003], [0.784, 1.0, z + dz + (dz < 0 ? 0.014 : -0.012)]], WH, BK, IN); } }
          // the switch panel in the middle: the lap timer's lit display, three warning lamps beside it, a row of toggles, the starter's
          // button and the red master switch; a round vent at each end of the dashboard; the fuses' panel ahead of the other seat
          bxf(0.8, 0.86, 0.7, 0.92, -0.16, 0.16, 'ktlr', PL2, PL2, IN);
          fc([[0.798, 0.85, -0.12], [0.798, 0.85, 0.03], [0.798, 0.905, 0.03], [0.798, 0.905, -0.12]], BLK, BK, IN);
          fc([[0.7965, 0.861, -0.11], [0.7965, 0.861, 0.02], [0.7965, 0.894, 0.02], [0.7965, 0.894, -0.11]], AMB, BK, IN);
          [RED, AMB, [0.2, 0.7, 0.25]].forEach((c, i) => dsc([1, 0.878, 0.062 + i * 0.034], [0.797, 0.878, 0.062 + i * 0.034], 0.011, 6, c, IN));
          for (const z of [-0.09, -0.02, 0.05]) fc([[0.797, 0.782, z - 0.007], [0.797, 0.782, z + 0.007], [0.797, 0.806, z + 0.005], [0.797, 0.806, z - 0.005]], WH, BK, IN);
          dsc([1, 0.735, -0.08], [0.797, 0.735, -0.08], 0.02, 6, ALU, IN);
          dsc([1, 0.735, 0.09], [0.797, 0.735, 0.09], 0.022, 6, RED, IN);
          for (const sd of [-1, 1]) { dsc([1, 0.9, sd * 0.72], [0.798, 0.9, sd * 0.72], 0.04, 6, PL3, IN); dsc([1, 0.9, sd * 0.72], [0.796, 0.9, sd * 0.72], 0.03, 6, [0.03, 0.03, 0.035], IN); }
          fc([[0.8, 0.79, 0.26], [0.8, 0.79, 0.56], [0.799, 0.9, 0.56], [0.799, 0.9, 0.26]], PL3, BK, IN);
          for (let i = 0; i < 2; i++) fc([[0.7975, 0.825, 0.3 + i * 0.12], [0.7975, 0.825, 0.4 + i * 0.12], [0.7975, 0.865, 0.4 + i * 0.12], [0.7975, 0.865, 0.3 + i * 0.12]], [RED, AMB][i], BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.5, 0.9, SZ], ax = [0.9, -0.436], R = 0.16, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, ALU, inn({ n: 3 }));
            tub(at(0, 0, 0.03), at(0, 0, -0.01), 0.045, 8, PL, [0.25, 0.25, 0.27], IN);
            K.bar(at(0, 0, 0.02), at(0, 0, 0.35), 0.03, PL2, inn()); }
          // the seats: buckets on their frames (the shell, the cloth in its middle, the thighs' and the ribs' bolsters, the head's part of the
          // shell), the harness over each: two straps down the back, the lap's across, the buckle
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = 0.02;
            bxf(x0 - 0.22, x0 + 0.22, 0.2, 0.29, z - 0.15, z + 0.15, 'flr', PL3, null, IN);
            bxf(x0 - 0.22, x0 + 0.24, 0.29, 0.4, z - 0.17, z + 0.17, 'tflr', SH, CL, IN);
            for (const s2 of [-1, 1]) bxf(x0 - 0.22, x0 + 0.24, 0.33, 0.46, z + s2 * 0.195 - 0.03, z + s2 * 0.195 + 0.03, 'tflr', SH, SH, IN);
            plt([[x0 - 0.2, 0.4, z - 0.17], [x0 - 0.2, 0.4, z + 0.17], [x0 - 0.3, 1.0, z + 0.16], [x0 - 0.3, 1.0, z - 0.16]], 0.07, SH, [0, 2], IN);
            fc([[x0 - 0.167, 0.45, z - 0.12], [x0 - 0.167, 0.45, z + 0.12], [x0 - 0.254, 0.97, z + 0.11], [x0 - 0.254, 0.97, z - 0.11]], CL, [1, 0.2, 0], IN);
            for (const s2 of [-1, 1]) plt([[x0 - 0.13, 0.44, z + s2 * 0.2], [x0 - 0.23, 0.46, z + s2 * 0.2], [x0 - 0.32, 0.92, z + s2 * 0.19], [x0 - 0.2, 0.9, z + s2 * 0.19]], 0.05, SH, [0, 1], IN);
            plt([[x0 - 0.295, 0.97, z - 0.13], [x0 - 0.295, 0.97, z + 0.13], [x0 - 0.32, 1.13, z + 0.11], [x0 - 0.32, 1.13, z - 0.11]], 0.07, SH, [0], IN);   // (no higher than the old seats' backs)
            for (const s2 of [-1, 1]) fc([[x0 - 0.16, 0.45, z + s2 * 0.07 - 0.022], [x0 - 0.16, 0.45, z + s2 * 0.07 + 0.022], [x0 - 0.247, 0.97, z + s2 * 0.07 + 0.022], [x0 - 0.247, 0.97, z + s2 * 0.07 - 0.022]], BELT, [1, 0.2, 0], IN);
            K.face([[x0 - 0.15, 0.404, z + 0.17], [x0 - 0.09, 0.404, z + 0.17], [x0 - 0.09, 0.404, z - 0.17], [x0 - 0.15, 0.404, z - 0.17]], BELT, IN);
            K.face([[x0 - 0.155, 0.407, z + 0.035], [x0 - 0.085, 0.407, z + 0.035], [x0 - 0.085, 0.407, z - 0.035], [x0 - 0.155, 0.407, z - 0.035]], ALU, IN); }
          // the console on the tunnel: the lever (its gaiter, the knob), the hand brake with its grip; the extinguisher on the floor
          K.box(0.3, 0.3, 0, 0.5, 0.06, 0.16, 0, PL, PL2, true, IN);
          K.bar([0.42, 0.36, 0], [0.41, 0.42, 0], 0.05, PL, inn({ r2: 0.012 }));
          K.bar([0.41, 0.4, 0], [0.34, 0.7, -0.02], 0.012, ALU, inn({ n: 3 }));
          K.box(0.335, 0.69, -0.02, 0.045, 0.05, 0.045, 0, BLK, WH, true, IN);
          K.bar([0.2, 0.36, 0.03], [0.04, 0.48, 0.03], 0.013, PL3, inn({ n: 3 }));
          K.bar([0.07, 0.457, 0.03], [0.0, 0.51, 0.03], 0.018, BLK, inn());
          tub([0.56, 0.27, 0.2], [0.56, 0.27, 0.54], 0.06, 6, RED, BLK, IN); dsc([0.56, 0.27, 0.54], [0.56, 0.27, 0.2], 0.06, 6, RED, IN);
          // the pedals on their box (the clutch, the brake, the throttle's longer one), the other seat's foot rest
          bxf(1.0, 1.2, 0.2, 0.24, SZ - 0.21, SZ + 0.21, 'tklr', PL3, ALU, IN);
          for (const dz of [-0.12, -0.01, 0.1]) { const z = SZ + dz, h = dz > 0 ? 0.14 : 0.09, w = dz > 0 ? 0.022 : 0.032;
            fc([[1.0, 0.3, z - w], [1.0, 0.3, z + w], [1.0 + h * 0.3, 0.3 + h, z + w], [1.0 + h * 0.3, 0.3 + h, z - w]], ALU, [-0.9, 0.3, 0], IN);
            fc([[1.015, 0.34, z - 0.01], [1.015, 0.34, z + 0.01], [1.1, 0.24, z + 0.01], [1.1, 0.24, z - 0.01]], PL3, [-0.7, -0.6, 0], IN); }
          fc([[0.98, 0.2, 0.2], [0.98, 0.2, 0.58], [1.14, 0.36, 0.58], [1.14, 0.36, 0.2]], ALU, [-0.7, 0.7, 0], IN);
          // the doors' cards (inside each door, going with it): the panel with its cloth insert, the arm rest, the pull's strap, the latch's
          // handle, the pocket's net
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.858, oo = { inner: true, host }, od = () => ({ dir: sd < 0 ? 'z' : '-z', inner: true, host });
            K.rect(0.54, 0.64, z, 1.04, 0.64, PL3, od());
            K.rect(0.5, 0.75, z - sd * 0.002, 0.8, 0.16, CL, od());
            bxf(0.17, 0.67, 0.6, 0.645, z - sd * 0.03 - 0.03, z - sd * 0.03 + 0.03, sd < 0 ? 'tfr' : 'tfl', PL2, PL2, oo);
            fc([[0.78, 0.848, z - sd * 0.006], [0.78, 0.872, z - sd * 0.006], [0.6, 0.812, z - sd * 0.03], [0.6, 0.788, z - sd * 0.03]], BELT, [0, 0, -sd], oo);
            K.rect(0.9, 0.74, z - sd * 0.004, 0.1, 0.03, ALU, od());
            K.rect(0.5, 0.44, z - sd * 0.003, 0.62, 0.14, PL, od()); } }
        // ---- behind the cabin and in the nose (the inner block too): the bulkhead, the race engine behind it with its radiators beside it,
        //      its gearbox over the rear axle; a radiator in the nose; the cage ----
        K.box(-0.4, 0.18, 0, 0.04, 0.84, 1.62, 0, D, null, true, { inner: true, part: 'body' });
        // the engine bay (every part in the inner block; Visoki: the small parts too, inside if (K.hi)): the V10 of this car, dry-sumped, between
        // the bulkhead and the rear axle, its gearbox behind it. bk(sd, d, s, x): a point on a bank, d along its bore from the crank, s across it
        { const o = { inner: true, part: 'body' }, on = (n, x) => Object.assign({ n }, o, x), HI = K.hi, AL = [0.6, 0.61, 0.64], AL2 = [0.5, 0.51, 0.53], RD = [0.82, 0.12, 0.08], BL = [0.1, 0.1, 0.11], RB = [0.07, 0.07, 0.08],
            HOT = [0.45, 0.42, 0.4], HOT2 = [0.56, 0.44, 0.32], CH = [0.74, 0.75, 0.78], TK = [0.88, 0.87, 0.8], YE = [0.92, 0.74, 0.1], BU = [0.16, 0.32, 0.72];
          const bk = (sd, d, s, x) => [x, 0.27 + 0.81 * d - 0.59 * s, sd * (0.59 * d + 0.81 * s)], cx = (i) => -0.55 - i * 0.15;   // (cx: the five cylinders of a bank)
          bxf(-1.28, -0.42, 0.2, 0.517, -0.23, 0.23, 'tklr', AL, null, o);   // the block (72 degrees between the banks)
          for (const sd of [-1, 1]) {
            const slab = (d, th, s0, s1, x0, x1, col, skip) => plt([bk(sd, d, s0, x0), bk(sd, d, s0, x1), bk(sd, d, s1, x1), bk(sd, d, s1, x0)], th, col, skip, o);
            slab(0.3, 0.12, -0.11, 0.11, -1.25, -0.45, AL2, []);                // the head on its bank
            slab(0.385, 0.05, -0.09, 0.09, -1.24, -0.46, RD, [sd < 0 ? 'B' : 'A']);               // the red cam cover
            for (let i = 0; i < 5; i++) {
              K.bar(bk(sd, 0.31, -0.1, cx(i)), [cx(i), 0.72, sd * 0.045], 0.026, CH, on(3));                   // the intake trumpets, out of the vee into the plenum
              const p = bk(sd, 0.29, 0.1, cx(i)), q = [cx(i) - 0.06, 0.33, sd * 0.35];                              // the headers, five into one
              K.bar(p, q, 0.022, HOT2, on(3)); }
            K.bar([-0.56, 0.32, sd * 0.35], [-1.3, 0.31, sd * 0.34], 0.032, HOT, on(HI ? 4 : 3));                        // (their collector, the tailpipe past the gearbox)
            K.bar([-1.3, 0.31, sd * 0.34], [-1.9, 0.3, sd * 0.24], 0.035, HOT, on(HI ? 4 : 3));
            // the side radiators ahead of the rear wheels (their cores' rows, the hose to the engine)
            K.box(-0.68, 0.2, sd * 0.64, 0.4, 0.55, 0.1, 0, [0.2, 0.21, 0.22], null, true, o);
            for (const y of HI ? [0.44, 0.5, 0.56, 0.62, 0.68] : [0.48, 0.64]) K.rect(-0.68, y, sd * 0.588, 0.36, 0.014, [0.42, 0.44, 0.47], { dir: sd < 0 ? 'z' : '-z', inner: true, part: 'body' });
            K.bar([-0.52, 0.71, sd * 0.6], [-0.47, 0.5, sd * 0.2], 0.022, RB, on(3));
            if (HI) K.bar([-1.42, 0.35, sd * 0.2], [-1.3, 0.34, sd * 0.652], 0.022, AL2, on(3)); }                         // (the half shafts)
          K.box(-0.85, 0.7, 0, 0.8, 0.07, 0.2, 0, BL, [0.16, 0.16, 0.18], true, o);                                    // the plenum over the vee
          if (HI) tub([-1.25, 0.735, 0], [-1.33, 0.735, 0], 0.045, 6, AL, BL, o);               // (its throttle)
          K.cyl([-1.26, 0.37, 0], [-1.36, 0.37, 0], 0.19, AL2, on(HI ? 8 : 6, { r2: 0.15, capA: null, capB: null }));       // the bell housing
          bxf(-1.74, -1.3, 0.2, 0.52, -0.21, 0.21, 'tbklr', AL2, null, o);                                               // the gearbox
          tub([-0.51, 0.22, -0.43], [-0.51, 0.62, -0.43], 0.06, HI ? 7 : 5, AL, BL, o);             // the dry sump's oil tank
          K.box(-0.47, 0.66, 0.34, 0.09, 0.14, 0.16, 0, TK, null, true, o);                                             // the coolant's header tank
          // (the garage's hidden parts in the stock ones' places: K.deli, js/deli/skriti.js; the turbo and the wheels' none stock)
          K.deli('akumulator', () => { K.box(-0.58, 0.21, 0.52, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            if (HI) for (const s of [-1, 1]) K.rect(-0.58 + s * 0.06, 0.383, 0.5, 0.035, 0.035, s < 0 ? RD : CH, { dir: 'y', inner: true, part: 'body' }); },
          (n) => { if (!HI) return; const k = 1 - Math.max(0, n - 1) * 0.035, y = 0.215 + 0.17 * k + (n ? 0.015 : 0.007), z = 0.52 + 0.07 * (1 - k), z0 = z - 0.07 * k - 0.015;   // (its cables: from its own terminals over its edge, the stock one's or the garage's)
            const a = n ? [[-0.58, y, z - 0.04 * k], [-0.58, y, z0]] : [[-0.64, y, 0.5], [-0.64, y, z0]], b = n ? [[-0.58, y, z + 0.04 * k], [-0.455, y, z + 0.04 * k]] : [[-0.52, y, 0.5], [-0.52, y, z0]];
            const lay = (p, q, c) => K.rect((p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2, Math.abs(p[0] - q[0]) + 0.018, Math.abs(p[2] - q[2]) + 0.018, c, { dir: 'y', inner: true, part: 'body' });   // (flat over the lid)
            lay(a[0], a[1], RD); K.bar(a[1], [-0.8, 0.3, 0.23], 0.009, RD, on(3)); lay(b[0], b[1], RB); K.bar(b[1], [-0.5, 0.3, 0.23], 0.009, RB, on(3)); });
          K.deli('filter_zraka', () => { tub([-1.5, 0.48, -0.3], [-1.5, 0.62, -0.3], 0.085, HI ? 8 : 6, BL, [0.62, 0.63, 0.66], o);
            K.bar([-1.47, 0.6, -0.26], [-1.33, 0.735, -0.02], 0.035, RB, on(4)); });
          K.deli('cip', () => { if (HI) { K.box(-1.55, 0.52, 0.12, 0.12, 0.03, 0.09, 0, [0.3, 0.31, 0.33], null, true, o); K.bar([-1.49, 0.535, 0.12], [-1.2, 0.6, 0.2], 0.009, RB, on(3)); } });
          for (const id of ['turbo', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          if (HI) {
            const strip = (sd, d, s0, s1, x0, x1, col) => fc([bk(sd, d, s0, x0), bk(sd, d, s0, x1), bk(sd, d, s1, x1), bk(sd, d, s1, x0)], col, [0, 0.81, sd * 0.59], o);   // (a flat strip on a cam cover)
            for (const sd of [-1, 1]) {
              for (const s of [-0.045, 0.045]) strip(sd, 0.414, s - 0.012, s + 0.012, -1.22, -0.48, [0.6, 0.07, 0.05]);   // the ribs over the two camshafts
              for (let i = 0; i < 5; i++) strip(sd, 0.417, -0.09, 0, cx(i) - 0.008, cx(i) + 0.008, YE);   // the plug leads
              strip(sd, 0.418, -0.09, -0.074, -1.24, -0.5, RB);                            // (their loom along the cover)
              K.bar([-0.5, 0.665, sd * 0.1], [-1.2, 0.665, sd * 0.1], 0.01, BU, on(3));                                // the fuel rail under the plenum
              dsc([-1.28, 0.31, sd * 0.34], [-1.31, 0.31, sd * 0.34], 0.055, 6, CH, o);                              // the collector's flange
              K.cyl([-1.4, 0.35, sd * 0.21], [-1.36, 0.345, sd * 0.29], 0.055, RB, on(4, { r2: 0.03, capA: null, capB: null }));   // the half shaft's boot
              dsc([-0.68, 0.56, sd * 0.6], [-0.68, 0.56, sd * 0.58], 0.13, 8, [0.24, 0.25, 0.27], o);   // the radiator's fan
              K.bar([-0.82, 0.24, sd * 0.6], [-0.9, 0.27, sd * 0.22], 0.02, RB, on(3));                               // the return hose
              for (const x of [-1.68, -1.52, -1.36]) K.rect(x, 0.33, sd * 0.212, 0.02, 0.24, [0.68, 0.69, 0.72], { dir: sd < 0 ? '-z' : 'z', inner: true, part: 'body' }); }   // the gearbox's ribs
            tub([-1.74, 0.36, 0], [-1.79, 0.36, 0], 0.1, 6, AL, AL, o);                                   // the gearbox's end cover, the selector's rod over it
            K.bar([-1.76, 0.47, 0.08], [-1.3, 0.55, 0.02], 0.01, CH, on(3));
            tub([-0.55, 0.36, 0.23], [-0.55, 0.36, 0.31], 0.055, 6, AL, BL, o);                    // the alternator
            tub([-0.51, 0.62, -0.43], [-0.51, 0.65, -0.43], 0.03, 5, BL, BL, o); K.bar([-0.52, 0.27, -0.38], [-0.62, 0.25, -0.22], 0.014, BU, on(3));   // the oil tank's cap, its line
            tub([-0.47, 0.8, 0.34], [-0.47, 0.825, 0.34], 0.028, 5, BU, BU, o); K.bar([-0.47, 0.68, 0.28], [-0.5, 0.55, 0.14], 0.012, RB, on(3));       // the header tank's cap, its hose
            K.rect(-0.424, 0.8, 0, 1.2, 0.3, [0.66, 0.66, 0.68], { dir: '-x', inner: true, part: 'body' });              // the bulkhead's heat foil
          }
          // the nose: the front radiator with its rows, its pipes back into the tunnel, the brakes' cylinder with its reservoir on the firewall
          K.box(1.95, 0.2, 0, 0.1, 0.5, 1.3, 0, [0.16, 0.16, 0.17], null, true, o);
          for (const sd of [-1, 1]) K.bar([1.9, 0.5 + sd * 0.12, sd * 0.1], [1.26, 0.28, sd * 0.07], 0.022, AL, on(HI ? 4 : 3));
          if (HI) { K.box(1.32, 0.5, -0.38, 0.12, 0.05, 0.06, 0, AL, null, true, o); K.box(1.33, 0.55, -0.38, 0.09, 0.06, 0.07, 0, TK, null, true, o); tub([1.33, 0.61, -0.38], [1.33, 0.625, -0.38], 0.028, 4, BL, BL, o); K.box(1.4, 0.24, 0.4, 0.2, 0.22, 0.14, 0, TK, null, true, o); tub([1.4, 0.46, 0.4], [1.4, 0.48, 0.4], 0.032, 4, BU, BU, o);   // (its cap; the washer's bottle)
            for (const y of [0.3, 0.38, 0.46, 0.54, 0.62]) K.rect(1.897, y, 0, 1.2, 0.012, [0.42, 0.44, 0.47], { dir: '-x', inner: true, part: 'body' }); } }
        // ---- the underbody (the inner block; seen from below on the garage's lift), trimmed to the block's own budget: a race van's flat
        //      black floor 2 cm over the sills, the nose, the tail; behind the bulkhead the bay open from below (the engine and the gearbox
        //      seen in it) under a black shield; Visoki: the skid plate, the guard under the engine's front, the rear subframe's rails ----
        { const pr = (x, k) => L.prop(x, k), xf1 = A0.x + A0.half, xr0 = A1.x - A1.half, wS = (x0, x1) => Math.min(pr(x0, 'w'), pr(x1, 'w')) - 0.05;
          const Y0 = 0.165, YT = 0.182, YS = 0.42, wn = 0.6, XC = -0.42, XE = -2.04, ZO = 0.5, wc = wS(XA, XB), wt = wS(-2.3, xr0), w1 = wS(xf1, 2.28);   // (the floor's, the tail's and the shield's heights, the wheels' inner sides; the bay open from XC to XE, ZO either side)
          const yn = (x) => { const a = pr(xf1, 'yb'); return a + (pr(2.28, 'yb') - a) * (x - xf1) / (2.28 - xf1) + 0.012; };   // (the nose's floor)
          const pan = (x0, x1, z0, z1, y0, y1, col) => K.face([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || B, { inner: true });   // (a plate facing down)
          K.part('body', () => {
            pan(xf1, 2.28, -w1, w1, yn(xf1), yn(2.28)); pan(XB, xf1, -wn, wn, Y0, Y0); pan(XC, XB, -wc, wc, Y0, Y0);   // (the nose, between the front wheels, the cabin's floor)
            for (const s of [-1, 1]) { pan(XA, XC, Math.min(s * ZO, s * wc), Math.max(s * ZO, s * wc), Y0, Y0); pan(XE, xr0, Math.min(s * wn, s * wt), Math.max(s * wn, s * wt), YT, YT); }   // (beside the bay, behind the rear wheels)
            pan(-2.3, XE, -wt, wt, YT, YT); pan(XE, XC, -wn, wn, YS, YS);                                            // (the tail; the shield over the open bay)
            if (K.hi) { pan(xf1 + 0.02, 2.12, -0.45, 0.45, yn(xf1 + 0.02) - 0.003, yn(2.12) - 0.003, [0.6, 0.61, 0.64]); pan(-0.74, -0.4, -0.25, 0.25, 0.143, 0.158, [0.48, 0.49, 0.52]);
              for (const z of [-0.28, 0.28]) pan(-1.75, -1.09, z - 0.025, z + 0.025, 0.165, 0.165, [0.33, 0.33, 0.36]); }
          }, { noCrush: true, inner: true }); }
        const C = [0.78, 0.79, 0.82];
        K.cage([[[-0.33, 0.2, -0.72], [-0.33, 1.5, -0.7]], [[-0.33, 0.2, 0.72], [-0.33, 1.5, 0.7]], [[-0.33, 1.5, -0.7], [-0.33, 1.5, 0.7]], [[-0.33, 0.25, -0.7], [-0.33, 1.48, 0.7]],
          [[1.0, 0.3, -0.76], [0.42, 1.5, -0.7]], [[1.0, 0.3, 0.76], [0.42, 1.5, 0.7]], [[0.42, 1.5, -0.7], [-0.33, 1.5, -0.7]], [[0.42, 1.5, 0.7], [-0.33, 1.5, 0.7]]], 0.025, C,
          { noCrush: true, noDent: true });
      },
    },
  });
})();
