/* Vehicle 'zmaj' — ZMAJ 85: a 1985 Group B short-wheelbase four-wheel-drive rally car. Signature features: 1) a short wheelbase with long
   overhangs, 2) huge front and rear wings, 3) a radiator grille in the front bumper, 4) boxy flared arches, 5) a roof vent and louvred
   rear window. L 4.24 W 1.80 H 1.34, wheelbase 2.22, overhangs F 0.95 R 1.07 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the rectangular lamp in the nose's black band (u out from the car's middle, v up; metres round
  // z 0.56, y 0.64): every option takes this outline
  const RECT = [[-0.18, -0.06], [0.18, -0.06], [0.18, 0.06], [-0.18, 0.06]];
  VEHICLE_DEFS.push({
    id: 'zmaj', name: 'ZMAJ 85', cat: 'reli', ord: 2, drive: 'AWD',
    desc: 'Relijska pošast skupine B iz leta 1985: kratka medosna razdalja in ogromna krila.',
    phys: { mass: 1090, a: 1.17, b: 1.05, kI: 1.12, kw: 350, redline: 8000, idle: 1000, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 4.16, rw: 0.33, cDrag: 0.46, len: 4.24, wid: 1.8, steerMax: 0.64,
      tracK: 1.1, brakeK: 1.05, spinK: 0.3 },
    arc: { amax: 1.8, kv: 2.05, rmin: 4 },
    csp: { bx: 0.13, coast: -0.075, thr: -0.01, liftP: 0, pwr: 0.05, out: 1, turn: 1.08, w: 1 },   // (the AWD layer: steady, straightens quickly; its own bx, coast, thr, pwr, out, turn, w)
    stats: { power: 9, grip: 8, weight: 8, drift: 5 },
    price: 75000, pk: 'open', field: ['zmaj'],
    // (its panes, core.js PANE, #2098 K133: the windscreen, the rear window, each door's glass and the quarter window behind it; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.1, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.51, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0, lz: 1, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.33, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.33, lz: 1, k: 'QR' }],
    snd: { kind: 'i5', hz: 1, turbo: 1, loud: 1.2 },
    expect: { t100: [2.4, 2.82], vmax: [244, 259], latG: [2.3, 2.4], d100: [21.7, 24] },
    partNames: { grille: 'radiator grille', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate' },
    parts: { set: 'race', ht: 1.34, y0: 0.18,
      extra: {
        grille: { z: 0, th: 0.55, m: 4, r: 0.45, h: 0.1, lx: 0.97, lz: 0, y: 0.34 },
        // (as KOLIBRI's: the rectangular lamps in the nose's black band parts of their own, a hit on their corner knocks one out; the tail
        // lamps at the ends of the outlet grille likewise, each in its black surround; the number plate on the rear bumper)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.93, lz: -0.62, y: 0.64 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.93, lz: 0.62, y: 0.64 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.98, lz: -0.71, y: 0.74 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.98, lz: 0.71, y: 0.74 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, y: 0.37, on: 'bumperR' },
      },
      // (the debris from where the look has the parts: the radiator low in the bumper, the bumper's middle, the boot lid behind the steep rear
      // glass, the wing high over it (knocked off before the lid it stands on swings open: 0.45 < 0.6 x 0.78; it lies on its plates' depth),
      // the doors and quarters up to their glass, the mirrors by the A-pillars)
      over: { bumperF: { lx: 0.93 }, trunk: { lx: -0.79, y: 0.96 }, wing: { lx: -0.89, y: 1.22, th: 0.45, h: 0.13 }, doorL: { y: 0.73 }, doorR: { y: 0.73 },
        quarterL: { y: 0.67 }, quarterR: { y: 0.67 }, mirrorL: { y: 0.94 }, mirrorR: { y: 0.94 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's rear edge, in the wing's part (in place of the big wing
    // on its pylons); the head lamps in the place of the rectangular lamps (every option in their outline, RECT), in the lamps' parts; the rims
    mounts: {
      krilo: { x: -1.95, w: 0.74, part: 'wing' },
      zarometi: { x: 1.966, y0: 0.64, lean: 0, zc: 0.56, yc: 0.64, s: 0.5, hosts: ['headL', 'headR'], shape: RECT, bulge: 0, ringW: 0.012 },
      platisca: {},
      // (sklop 2, js/deli/spredaj.js) the kit round the deep bumpers (in place of the splitter, its end plates and dive planes: the lips
      // and the splitter the garage's, the second and the fourth keep the stock ones; skirts from flare to flare, its flares over the box
      // flares; the rear pieces tucked 3 cm under the bumper: the low tips pass through them out of sight), the bonnet's top from the
      // cowl to the nose (in place of its two vents), the grille's face on the radiator's box (17 cm of its 23: the honeycomb in three
      // rows, within 300 triangles), in its part; the indicators (stock: none) on the bumpers' faces by the grille and over the plate, on
      // the front flares, on the mirrors; the rally lamps in place of the fog lamps (the first four), in front of the nose's band, in the
      // lower intake's black strip, on the roof ahead of the vent, a pod over the nose
      aero: { xf: 2.08, xr: -2.09, w: 0.8, yf: 0.15, yr: 0.19, sill: [-0.56, 0.7], ws: 0.9, ys: 0.22, exh: [-0.52, 0.05], lipK: 1 },
      hauba: { x0: 0.56, x1: 1.92, w: 0.7 },
      maska: { x: 2.09, y0: 0.335, lean: 0, yc: 0.335, w: 0.86, h: 0.17, part: 'grille' },
      zmigavci: { front: { x: 2.083, y: 0.42, z: 0.49, w: 0.07, h: 0.045, part: 'bumperF' }, side: { x: 0.8, y: 0.66, z: 0.903, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.123, y: 0.43, z: 0.62, part: 'bumperR' }, mirror: { x: 0.4855, y: 0.928, z: 0.9, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.075, 0.385, 0.62], nose: [1.962, 0.66], intake: [2.081, 0.19, 1.2, 0.04], roof: [-0.1, 0.6], pod: [1.99, 0.52, 0.75, 0.74], part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of the lit lamps at the outlet grille's ends (their black surrounds kept, a black
      // housing out to the stock lamp's face under each: the garage's glass on it), the band across the tail over the grille (in the body:
      // the tail panel is the body's); the exhaust (the stock one on the left: z < 0; the flap valves on the tips: low under the tail,
      // beside them they would hang in the air); the boot lid's top between the rear glass and the wing; the tow points on the bumpers'
      // faces (in place of the stock eye: by the grille, by the plate, clear of the lips, the diffuser's fins and the rally lamps); the
      // mudflaps behind the wheels in the flares' parts (the front ones the fenders', the rear ones the quarters'), the sills' guards
      // along the doors between the flares
      zadnje_luci: { x: -2.073, zc: 0.64, yc: 0.74, w: 0.14, h: 0.3, s: 0.45, shape: [[-0.13, -0.065], [0.13, -0.065], [0.13, 0.065], [-0.13, 0.065]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.071, y: 0.885, w: 0.55, part: 'body' } },
      auspuh: { x: -2.15, y: 0.2, z: 0.52, r: 0.05, len: 0.3, part: 'body', valve: true },
      prtljaznik: { x: [-2.06, -1.265], w: 0.72, part: 'trunk' },
      vlecne_kljuke: { f: [2.083, 0.28, -0.5], r: [-2.123, 0.36, 0.3] },
      lovilci_blata: { x: [0.8, -1.42], z: [0.65, 0.89], y: [0.37, 0.07], sill: [-0.5, 0.62, 0.245, 0.81], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) the sunroof on the short roof (0.86 m between the glasses) ahead of the vent (back: none past the vent's
      // mouth), the garage's scoop in the stock vent's place (its mouth behind the windscreen, back to the roof's rear edge: a longer one
      // shortened to it); the aerials beside the number, the rods and the
      // whip mid-roof (raked back, they end short of the roof's rear edge: the louvres' blade over it), a stub behind the windscreen;
      // the louvres on the rear glass in place of the stock ones (the wing stands behind it, on the boot lid; their line 6 mm under the
      // glass's middle: the straight frame meets the crowned glass along its bars)
      streha: { x0: -0.7, x1: -0.06, xf: -0.1, xr: -0.5, back: -0.7 },
      stresna_zajemalka: { x: -0.1, z: 0, back: -0.91 },   // (its tail 2 cm short of the rear glass)
      antena: { x: -0.5, z: 0.42, fin: [-0.5, 0.42], front: [-0.2, 0.5], whip: -0.28 },
      zaluzije: { x0: -1.245, y0: 0.994, x1: -0.92, y1: 1.324, w: 0.62, part: 'body' },

      // (js/deli/bok.js) the mirrors (the stock one's housing; the garage's 5 cm on, on a foot on the A-pillar's black sail), the doors
      // (inside their shut lines between the flares, the sill to the belt; the handle; the glass from the B-pillar, its front edge leaning
      // back to the sail, its top 4 % under the frame: the nets hang from it; its frame), the brakes, the wheel nuts
      ogledala: { x: 0.44, y: 0.95, z: 0.9, w: 0.09, h: 0.07, d: 0.13, fwd: 0.05, up: 0.02, sail: [[0.55, 0], [0.36, 0], [0.4, 0.45], [0.52, 0.35]] },
      vrata: { x: [-0.49, 0.61], y: [0.33, 0.88], handle: [-0.38, 0.8, 0.828, 0.14, 0.025], win: [[-0.46, 0.08], [0.34, 0.08], [-0.04, 0.92], [-0.46, 0.92]], frame: [-0.48, -0.45, 0.88, 0.97] },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet and the boot lid, the outboard ones clear of the bonnet's vents
      // (none over the roof: the number and the vent fill it; the arches' cuts split the top in 24 strips, over all three the black-
      // edged pair would be 336 triangles); the decals over the low band (the doors, the front and rear flares), on the bonnet each side
      // of its vents (none on the roof: the number fills it), their stretches short of the flares' and the doors' cut-up ends, on the
      // bonnet's front half (the flames within 300 triangles); the sun strip in place of the banner (7 cm: lower down, the windscreen's
      // long flat panes rise over the crown's fall); the calipers; the fuel cap on the right rear flare (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.29, 0.47], x: [[-2.07, -1.245], [0.5, 1.96]] },
      nalepke: { side: [[-0.47, 0.45], [0.9, 1.4], [-1.4, -0.62]], y: [0.58, 0.78], hood: { x: [1.2, 1.84], z: [0.32, 0.6] } },
      soncni_pas: { x: [-0.06, 0.01] }, zamasek: { x: -0.9, y: 0.83, z: 0.901, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js: round the five ahead of the front axle; the filter against the block's left side, its
      // duct on the cam cover; the turbo on the block's front under the intercooler; the battery against the right inner wing; the ECU
      // against the bulkhead under the cowl)
      filter_zraka: { x: 1.2, y: 0.5, z: -0.32 }, akumulator: { x: 1.0, y: 0.42, z: 0.532 }, turbo: { x: 1.72, y: 0.34, z: 0.1 }, cip: { x: 0.53, y: 0.62, z: 0.15 },
      vzmeti: { in: 0.17, top: 0.74 }, amortizerji: { in: 0.17, top: 0.74 }, stabilizatorji: { in: 0.17, floor: 0.26 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): a three-box coupé loft, its sides stepped out over both axles (the box flares:
    // flat-faced, flat-topped, the doors set in between them), a long low nose over the five ahead of the front axle, an upright glasshouse
    // set back over the short wheelbase, a short boot under a full-width wing. The standard regions split the loft (the bonnet, the boot lid,
    // the fenders, the quarters, the doors with their glass, the bumpers' corners); the deep front bumper with its splitter, end plates and
    // dive planes ('bumperF'), the radiator box showing through it ('grille'), the rear wing ('wing'), the rear bumper, the mirrors drawn in
    // their parts; the roof vent and the louvres over the rear glass in the body
    look: {
      frames: { unseen: '-60,1298,-613 -60,1318,-427 -60,1338,-80 -60,1338,80 -60,1318,427 -60,1298,613 1887,320,807 1813,343,833 1887,357,-827 1813,310,-814 1960,369,540 1960,442,560' },   // (room for the panes' frames: tools/okvirji-sip.js)
      body: { len: 4.24, wid: 1.8, roofY: 1.335,
        //       x      w     yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-2.07, 0.83, 0.3, 0.86, 0.8, 0.95, 0.01, 'b', 0.1],      // the tail panel's top edge (the boot lid's rear edge)
          [-2.02, 0.86, 0.27, 0.88, 0.83, 0.97, 0.015, 'b', 0.1],
          [-1.66, 0.86, 0.24, 0.88, 0.83, 0.975, 0.02, 'b', 0.11],       // the rear flare's tail end (its taper)
          [-1.58, 0.9, 0.23, 0.88, 0.84, 0.975, 0.02, 'b', 0.11],        // the rear flare: its flat face, its flat top
          [-1.245, 0.9, 0.22, 0.88, 0.82, 0.98, 0.02, 'gr', 0.11],       // the rear glass's base (the boot lid's front edge; on the arch's own cut)
          [-0.92, 0.9, 0.22, 0.88, 0.66, 1.27, 0.06, 'r', 0.11],         // the roof's rear edge
          [-0.56, 0.9, 0.22, 0.88, 0.66, 1.275, 0.06, 'r', 0.11],        // the rear flare's front end (behind the B-pillar)
          [-0.5, 0.82, 0.22, 0.88, 0.66, 1.275, 0.06, 'r', 0.11],        // the door's rear edge: the door set in between the flares
          [-0.06, 0.82, 0.22, 0.88, 0.66, 1.27, 0.06, 'gf', 0.11],       // the windscreen's top
          [0.5, 0.82, 0.22, 0.84, 0.79, 0.87, 0.02, 'b', 0.11],          // the windscreen's base (the cowl; its side band not a flat sliver)
          [0.62, 0.82, 0.22, 0.84, 0.79, 0.86, 0.025, 'b', 0.11],        // the door's front edge
          [0.7, 0.9, 0.22, 0.8, 0.82, 0.85, 0.025, 'b', 0.11],           // the front flare
          [1.64, 0.9, 0.24, 0.79, 0.81, 0.83, 0.025, 'b', 0.11],         // its front end
          [1.74, 0.86, 0.26, 0.77, 0.79, 0.81, 0.025, 'b', 0.11],        // the nose's sides
          [1.96, 0.84, 0.3, 0.72, 0.76, 0.76, 0.02, 'b', 0.1]],          // the nose's face: the head lamps (the bumper juts out under it)
        eye: { x: -0.5, y: 1.1, style: 'closed' }, engine: [1.38, 0.7],
        door: [0.62, -0.5], bumpF: 0.22, bumpR: 0.05, bumpY: [0.52, 0.5],      // (the bumpers' regions end on sections: no extra cuts)
        decalX: -0.37, decalY: 1.333, decalRz: 0, decalS: 0.68,                         // (the start number on the roof ahead of the vent)
        cage: true },
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its engine bay: the turbo five with all round it; its cabin: the dashboard with its dials, the wheel, the buckets, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      wheels: { style: 'std', spokes: 8, w: 0.235, rim: [0.86, 0.86, 0.84], cap: [0.3, 0.3, 0.32], gap: 0.06 },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DS = K.shade(P, 0.6);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (between the arches: the sills)
        const vent = (x) => (x > 0.62 && x < 0.7) || (x > -0.56 && x < -0.5);                  // (the flares' tapers by the doors: an outlet, an intake)
        // ---- the shell: the paint; the windscreen, the side glass, the rear glass; dark sills, black arch ledges; the flares' inner ends black ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? D : DS;
          if ((e === 1 || e === 7) && vent(at.x)) return B;
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the A- and B-pillars black, the C-pillar in paint (the quarter window ends ahead of it)
        DC.band([[-0.06, 0.86], [0.5, 0.86], [0.5, 1], [-0.06, 1]], B, null, 0.009);
        DC.band([[-0.58, 0], [-0.48, 0], [-0.48, 1], [-0.58, 1]], B, null, 0.01);
        DC.band([[-0.92, 0], [-0.76, 0], [-0.82, 1], [-0.92, 1]], P, null, 0.01);
        K.deli('soncni_pas', () => { for (const [za, zb] of [[-0.8, -0.24], [-0.24, 0.24], [0.24, 0.8]]) DC.top([[-0.06, za], [0.05, za], [0.05, zb], [-0.06, zb]], S, 0.008); });   // (a banner across the windscreen's top; the garage's in its place)
        // ---- the livery: a broad band in the stripe colour low along the side (broken by the arches); the numbers on the doors ----
        DC.side([[-1.62, 0.43], [1.72, 0.43], [1.72, 0.55], [-1.62, 0.55]], S, null, 0.006);
        // (the garage's doors in their place: mounts.vrata, the numbers on them, their own handles)
        const nums = (handles) => { for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', door = sd < 0 ? 'doorL' : 'doorR';
          K.number(0.04, 0.7, sd * 0.828, 0.24, { dir: f, w: 0.34, host: door });
          if (handles) K.rect(-0.38, 0.8, sd * 0.828, 0.14, 0.025, B, { dir: f, host: door }); } };   // (the handle at the door's rear edge)
        K.deli('vrata', () => nums(true), (n) => { if (n) nums(false); });
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek']) K.deli(id, () => {});   // (stock: none; the garage's over the livery, the fuel cap)
        // ---- the nose: rectangular lamps in a black band right across, the bonnet's two vents ----
        K.rect(1.962, 0.64, 0, 1.62, 0.16, B);
        // (each lamp a part of its own: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.968, 0.64, sd * 0.56, 0.06, { shape: 'rect', w: 0.36, h: 0.12, ring: [0.5, 0.51, 0.53], host: sd < 0 ? 'headL' : 'headR' }); });
        let hb = 0; K.part('hood', () => { hb = K.deli('hauba', () => {}); });   // (the garage's bonnet top in place of the vents: mounts.hauba)
        if (!hb) for (const sd of [-1, 1]) DC.top([[1.12, sd * 0.08], [1.44, sd * 0.08], [1.44, sd * 0.26], [1.12, sd * 0.26]], B, 0.006, { host: 'hood' });
        K.deli('zmigavci', () => {});   // (stock: none; the garage's on the bumpers, the flares, the mirrors)
        // ---- the front bumper: deep, in the paint, the radiator's box showing through its middle; the splitter right across under it, its end
        //      plates up the corners, a dive plane each side (the front wing); brake ducts low in its corners, the fog lamps over them ----
        const ring = (x, y0, y1, zw, c) => [[x, y0, -zw + c], [x, y0, zw - c], [x, y0 + c, zw], [x, y1 - c, zw], [x, y1, zw - c], [x, y1, -zw + c], [x, y1 - c, -zw], [x, y0 + c, -zw]];
        K.part('bumperF', () => {
          K.skin([ring(1.7, 0.17, 0.47, 0.87, 0.04), ring(2.02, 0.15, 0.52, 0.87, 0.05), ring(2.08, 0.17, 0.5, 0.8, 0.05)], P, B, P);
          // (the garage's kit in place of the splitter, its end plates and dive planes: mounts.aero; a kit without a front spoiler keeps them)
          K.deli('aero', () => {}); const keepA = !(K.fitted && K.fitted.spojler_spredaj);
          if (keepA) K.wingPlank(2.16, 0.12, 1.84, 0.13, 0.024, -0.86, 0.86, B);
          K.rect(2.081, 0.19, 0, 1.5, 0.04, B);
          K.rect(2.083, 0.335, 0, 0.88, 0.25, B);   // (the opening the radiator fills: black once the grille is gone)
          const rl = K.deli('relijske_luci', () => {});   // (stock: none; the garage's first four in place of the fog lamps: mounts.relijske_luci)
          for (const sd of [-1, 1]) {
            if (keepA) { K.endplate([[2.16, 0.12], [2.16, 0.22], [1.98, 0.46], [1.86, 0.46], [1.86, 0.12]], sd * 0.878, 0.012, B);
              K.plate([[2.04, 0.34, sd * 0.86], [1.9, 0.4, sd * 0.86], [1.93, 0.37, sd * 0.93]], 0.01, B); }   // (the dive plane)
            K.rect(2.082, 0.26, sd * 0.6, 0.26, 0.1, B); if (!(rl >= 1 && rl <= 4)) K.discX(2.084, 0.41, sd * 0.62, 0.05, 8, K.lampHead, 1);
          }
        }, { hinge: [[1.9, 0.48, -0.75], [1.9, 0.48, 0.75]] });
        // ---- the radiator grille: the radiator's box behind the bumper, its mesh face through the bumper's middle ----
        K.part('grille', () => {
          K.box(2.025, 0.21, 0, 0.13, 0.25, 0.88, 0, D);
          K.deli('maska', () => K.grille(2.09, 0.335, 0, 0.86, 0.23, { slats: 5, col: B, slatCol: [0.24, 0.24, 0.26], frame: [0.3, 0.3, 0.32], frameH: 0.016 }));   // (the garage's face in its place: mounts.maska)
        }, { hinge: [[2.0, 0.44, -0.4], [2.0, 0.44, 0.4]] });
        // ---- the rear wing: a full-width plane high over the boot (dark: it stands out over the boot from behind), a band of the stripe colour
        //      along it, a black gurney; plates in the stripe colour at its tips, on two black pylons from the boot lid (open under it) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-1.7, 1.225, -2.1, 1.265, 0.04, -0.86, 0.86, D);
          K.face([[-1.9, 1.291, 0.86], [-1.9, 1.291, -0.86], [-2.02, 1.303, -0.86], [-2.02, 1.303, 0.86]], S);   // (facing up, 6 mm over the plane)
          K.rect(-2.102, 1.315, 0, 1.72, 0.03, B, { dir: '-x' });
          for (const sd of [-1, 1]) {
            K.endplate([[-1.66, 1.17], [-1.68, 1.29], [-1.79, 1.34], [-2.14, 1.34], [-2.14, 1.17]], sd * 0.872, 0.014, S);
            K.endplate([[-1.79, 0.975], [-1.83, 1.25], [-1.97, 1.27], [-1.95, 0.975]], sd * 0.5, 0.03, B);
          }
        }), { noCrush: true, noDent: true, hinge: [[-1.8, 0.98, -0.5], [-1.8, 0.98, 0.5]] });   // (it swings back about the pylons' feet)
        // ---- the roof vent (a scoop at the roof's rear, its mouth forward), the louvres over the rear glass ----
        const sc = (x, h, w) => [[x, 1.322, -w], [x, 1.322, w], [x, 1.322 + h, w - 0.02], [x, 1.322 + h, -w + 0.02]];
        K.part('body', () => { K.deli('stresna_zajemalka', () => K.skin([sc(-0.93, 0.004, 0.15), sc(-0.8, 0.045, 0.19), sc(-0.71, 0.052, 0.2)], S, null, B));   // (the garage's scoop in the vent's place: mounts.stresna_zajemalka)
          K.deli('streha', () => {}); });   // (the garage's sunroof ahead of the vent: mounts.streha; stock: none)
        let zl = 0; K.part('body', () => { zl = K.deli('zaluzije', () => {}); });   // (the garage's louvres in place of these: mounts.zaluzije)
        if (!zl) for (let i = 0; i < 4; i++) { const x0 = -1.215 + i * 0.075, x1 = x0 + 0.038, w0 = DC.prop(x0, 'wt') - 0.012, w1 = DC.prop(x1, 'wt') - 0.012;   // (each ends 12 mm inside the glass's edge, slanted along it)
          for (const [a0, a1, b0, b1] of [[-w0, -w1, -0.24, -0.24], [-0.24, -0.24, 0.24, 0.24], [0.24, 0.24, w0, w1]]) DC.top([[x0, a0], [x1, a1], [x1, b1], [x0, b0]], B, 0.012); }
        K.part('body', () => K.deli('antena', () => {}));   // (stock: none; the garage's on the roof: mounts.antena)
        // ---- the tail: the radiators' outlet grille right across, the lamps at its ends, the plate; the rear bumper, its tow eye; the exhaust ----
        K.grille(-2.072, 0.74, 0, 1.0, 0.16, { dir: -1, slats: 3, col: B });
        const tails = (lit) => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (each a part of its own, its black surround with it)
          K.rect(-2.071, 0.74, sd * 0.64, 0.3, 0.18, B, { dir: '-x', host: tp });
          if (lit) K.tailLamp(-2.073, 0.74, sd * 0.64, 0.26, 0.13, { host: tp });
          else K.box(-2.08, 0.675, sd * 0.64, 0.02, 0.13, 0.26, 0, B, null, false, { host: tp }); } };   // (the garage's: a black housing out to the stock lamp's face, its glass on it)
        K.deli('zadnje_luci', () => tails(true), (n) => { if (n) tails(false); });   // (the garage's lamps in the lit ones' place, in their surrounds: mounts.zadnje_luci)
        K.box(-2.119, 0.315, 0, 0.006, 0.11, 0.5, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the plate: a thin plate, a part of its own on the bumper)
        K.part('bumperR', () => {
          K.skin([ring(-2.12, 0.21, 0.47, 0.8, 0.04), ring(-2.07, 0.19, 0.5, 0.87, 0.05), ring(-1.84, 0.21, 0.48, 0.87, 0.04)], P, P, B);
          // the tow eye (the garage's tow points in its place: mounts.vlecne_kljuke; over the garage's diffuser with its kit)
          const vk = K.deli('vlecne_kljuke', () => {});
          if (!vk) K.box(-2.12, K.fitted && K.fitted.spojler_zadaj ? 0.25 : 0.16, 0.3, 0.06, 0.05, 0.08, 0, K.rgb(0xd8261c));
        }, { hinge: [[-2.0, 0.48, -0.75], [-2.0, 0.48, 0.75]] });
        K.deli('auspuh', () => K.exhaust(-2.15, 0.2, -0.52, 0.05, 0.3, { part: 'body', n: 6 }));   // (the garage's in its place: mounts.auspuh, mirrored)
        K.part('trunk', () => K.deli('prtljaznik', () => {}));   // (stock: none; the garage's on the boot lid: mounts.prtljaznik)
        // ---- the mud flaps behind the wheels, the mirrors ----
        // (the garage's in their places and parts: mounts.lovilci_blata, mounts.ogledala)
        K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) for (const x of [0.8, -1.42]) K.box(x, 0.07, sd * 0.77, 0.01, 0.3, 0.24, 0, D, null, true); });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.44, 0.95, sd * 0.9, { col: P, arm: B, w: 0.09, h: 0.07, d: 0.13 }); });
        K.hinge('hood', [0.52, 0.88, -0.6], [0.52, 0.88, 0.6]);
        K.hinge('trunk', [-1.25, 0.99, -0.6], [-1.25, 0.99, 0.6]);
        K.hinge('doorL', [0.6, 0.4, -0.82], [0.6, 0.85, -0.82]); K.hinge('doorR', [0.6, 0.4, 0.82], [0.6, 0.85, 0.82]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off; 1400 triangles with the shell's own lining, the
        //      engine bay and the floor under it all, so each thing is few faces): the works cabin (left-hand drive), the roll cage, the
        //      extinguisher; the five ahead of the front axle, its intercooler ----
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.25, 0.25, 0.27], ALU = [0.62, 0.63, 0.66], FLR = [0.5, 0.51, 0.53];
          const CLO = [0.16, 0.2, 0.36], BELT = [0.72, 0.1, 0.08], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], UP = [0, 1, 0], inn = (x) => Object.assign({ n: 3 }, IN, x), back = Object.assign({ dir: '-x' }, IN);
          // the bare floor in works grey (no carpet), the tunnel up the middle; the driver's heel plate, the co-driver's foot rest
          face([[-0.9, 0.253, 0.75], [0.62, 0.253, 0.75], [0.62, 0.253, -0.75], [-0.9, 0.253, -0.75]], FLR, UP, IN);
          face([[-0.67, 0.37, -0.11], [0.62, 0.37, -0.11], [0.62, 0.37, 0.11], [-0.67, 0.37, 0.11]], FLR, UP, IN);
          for (const sd of [-1, 1]) face([[-0.67, 0.25, sd * 0.11], [0.62, 0.25, sd * 0.11], [0.62, 0.37, sd * 0.11], [-0.67, 0.37, sd * 0.11]], FLR, [0, 0, sd], IN);
          face([[0.3, 0.256, -0.62], [0.3, 0.256, -0.14], [0.62, 0.34, -0.14], [0.62, 0.34, -0.62]], ALU, UP, IN);
          face([[0.3, 0.256, 0.14], [0.3, 0.256, 0.62], [0.58, 0.4, 0.62], [0.58, 0.4, 0.14]], ALU, UP, IN);
          // the dashboard: one flat-faced skin under the cowl (clear of the control box on the bulkhead), its middle the switch panel in bare
          // metal with three warning lamps, the red master switch by it; over the wheel the pod with the rev counter between two smaller dials
          K.skin([-0.74, 0.74].map((z) => [[0.5, 0.856], [0.2, 0.835], [0.2, 0.665], [0.5, 0.7]].map(([x, y]) => [x, y, z])), PL2, PL, PL, IN);
          const DZ = -0.34;
          K.box(0.265, 0.8, DZ, 0.17, 0.125, 0.4, 0, PL, PL, true, IN);
          K.discX(0.178, 0.86, DZ, 0.059, 8, ALU, -1, IN); K.discX(0.176, 0.86, DZ, 0.05, 8, BLK, -1, IN);
          for (const sd of [-1, 1]) K.discX(0.178, 0.852, DZ + sd * 0.125, 0.042, 6, PL3, -1, IN);
          for (const [dz, r] of [[0, 0.05], [-0.125, 0.04], [0.125, 0.04]]) face([[0.174, 0.85, DZ + dz - 0.004], [0.174, 0.858, DZ + dz + 0.004], [0.174, 0.855 + r * 0.72, DZ + dz + (dz > 0 ? -0.5 : 0.42) * r]], [0.9, 0.14, 0.08], BK, IN);
          K.rect(0.198, 0.75, 0, 0.24, 0.15, ALU, back);
          for (const [dz, col] of [[-0.06, [0.9, 0.14, 0.08]], [0, [0.95, 0.6, 0.1]], [0.06, [0.2, 0.75, 0.25]]]) K.rect(0.196, 0.77, dz, 0.024, 0.024, col, back);
          K.rect(0.196, 0.775, 0.2, 0.034, 0.034, [0.8, 0.1, 0.07], back);
          // the co-driver's side: the trip meter with its lit display
          K.box(0.18, 0.725, 0.46, 0.05, 0.085, 0.2, 0, PL, PL, true, IN);
          K.rect(0.154, 0.775, 0.45, 0.13, 0.035, [0.25, 0.85, 0.35], back);
          // the steering wheel: a dished three-spoke one (the rim a skin round the column's axis, flat metal spokes), the hub, the column
          { const C = [0.05, 0.76, DZ], ax = [0.9, -0.436], R = 0.165, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) face([at(a - 0.35, 0.04, 0.045), at(a + 0.35, 0.04, 0.045), at(a + 0.08, R - rr * 0.5, 0), at(a - 0.08, R - rr * 0.5, 0)], ALU, [-ax[0], -ax[1], 0], IN);
            K.cyl(at(0, 0, 0.035), at(0, 0, 0.075), 0.045, PL, inn({ n: 6, capA: PL3, capB: null }));
            K.bar(at(0, 0, 0.075), at(0, 0, 0.2), 0.026, PL2, inn()); }
          // the bucket seats: the cushion in its shell, the back with its shoulders drawn in to the head rest, cloth; the harness's two shoulder
          // straps down the back, the lap belt over the cushion (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
          for (const sd of [-1, 1]) { const z = sd * 0.34, x0 = -0.38, xb = (y, d) => x0 - 0.22 - (y - 0.44) * 0.1786 + (d || 0);
            K.box(x0, 0.3, z, 0.46, 0.14, 0.44, 0, PL, CLO, true, IN);
            K.plate([[0.42, -0.21], [0.42, 0.21], [0.94, 0.2], [1.14, 0.1], [1.14, -0.1], [0.94, -0.2]].map(([y, dz]) => [xb(y), y, z + dz]), 0.08, CLO, IN);
            for (const s2 of [-1, 1]) face([[xb(0.46, 0.046), 0.46, z + s2 * 0.05], [xb(0.46, 0.046), 0.46, z + s2 * 0.09], [xb(0.98, 0.046), 0.98, z + s2 * 0.09], [xb(0.98, 0.046), 0.98, z + s2 * 0.05]], BELT, [1, 0.18, 0], IN);
            face([[x0 - 0.1, 0.444, z - 0.21], [x0 - 0.1, 0.444, z + 0.21], [x0 - 0.05, 0.444, z + 0.21], [x0 - 0.05, 0.444, z - 0.21]], BELT, UP, IN); }
          // on the tunnel: the tall gear lever (its gaiter, the white knob), the long hydraulic hand brake behind it
          K.bar([0.06, 0.37, 0], [0.055, 0.43, -0.002], 0.05, PL, inn({ r2: 0.012 }));
          K.bar([0.06, 0.41, 0], [0.0, 0.66, -0.03], 0.01, ALU, inn());
          K.box(-0.003, 0.65, -0.03, 0.045, 0.045, 0.045, 0, WH, WH, true, IN);
          K.bar([-0.13, 0.37, 0.04], [-0.218, 0.69, 0.04], 0.016, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs)
          for (const dz of [-0.12, 0, 0.12]) { const z = DZ + dz;
            face([[0.52, 0.34, z - 0.035], [0.52, 0.34, z + 0.035], [0.545, 0.42, z + 0.035], [0.545, 0.42, z - 0.035]], PL3, [-0.9, 0.3, 0], IN); }
          // the doors' cards (inside each door, going with it): a flat panel with a bare metal kick plate, the pull strap, the latch's lever
          for (const sd of [-1, 1]) { const oo = { inner: true, host: sd < 0 ? 'doorL' : 'doorR', dir: sd < 0 ? 'z' : '-z' }, z = sd * 0.758;
            K.rect(0.06, 0.6, z, 1.04, 0.5, PL2, oo);
            K.rect(0.06, 0.44, z - sd * 0.002, 0.96, 0.14, ALU, oo);
            K.rect(0.16, 0.72, z - sd * 0.003, 0.28, 0.022, BELT, oo);
            K.rect(-0.3, 0.74, z - sd * 0.003, 0.1, 0.03, ALU, oo); } }
        const cg = [];
        for (const sd of [-1, 1]) cg.push([[-0.66, 0.26, sd * 0.7], [-0.66, 1.2, sd * 0.56]], [[0.4, 0.26, sd * 0.7], [0.4, 0.84, sd * 0.7]], [[0.4, 0.84, sd * 0.7], [-0.02, 1.2, sd * 0.56]],
          [[-0.02, 1.2, sd * 0.56], [-0.66, 1.2, sd * 0.56]], [[0.4, 0.7, sd * 0.72], [-0.66, 0.4, sd * 0.72]]);
        cg.push([[-0.66, 1.2, -0.56], [-0.66, 1.2, 0.56]], [[-0.02, 1.2, -0.56], [-0.02, 1.2, 0.56]], [[-0.66, 0.26, -0.7], [-0.66, 1.2, 0.56]]);
        K.cage(cg, 0.022, [0.78, 0.79, 0.82], { n: 3, noCrush: true, noDent: true });   // (the main hoop, the A-pillar bars, the roof rails, the door bars, a diagonal)
        K.cyl([0.12, 0.31, 0.3], [0.12, 0.31, 0.02], 0.06, K.rgb(0xc81e1e), { n: 4, capB: null, inner: true, part: 'body' });   // (the fire extinguisher on the floor)
        // ---- the engine bay (this car's own engine): the turbo inline five lengthwise, wholly ahead of the axle. The iron block on its sump,
        //      the twin-cam head with two red covers, the plugs' five leads between them; on the left the five runners down from the plenum, on
        //      the right the five-branch header into its collector, the turbo low at the block's front; the charge goes through the intercooler
        //      across the nose to the plenum. The radiator with two fans behind the grille; the gearbox back into the tunnel, the exhaust under
        //      it; the bulkhead with the brake servo, the fuse box, the oil tank; the towers with their brace.
        //      The garage's hidden parts keep their places (mounts: K.deli, js/deli/skriti.js): nothing of the bay in the room of an air
        //      filter, a battery, a turbo or a chip ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (d) => Object.assign({ dir: d }, o), UP = [0, 1, 0];
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], FE = [0.27, 0.27, 0.29], HO = [0.1, 0.1, 0.11], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], ST = [0.3, 0.3, 0.32], WS = K.shade(P, 0.55);
          const CX = [1.16, 1.27, 1.38, 1.49, 1.6];   // (the five cylinders)
          const up = (x0, x1, y, z0, z1, col) => face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, UP, o);   // (a flat top)
          // the engine: the sump (its own bottom: seen from below), the block, the head, the two cam covers, the leads, the belt's cover, the pulley
          K.box(1.38, 0.25, 0, 0.5, 0.05, 0.26, 0, HO, null, false, o);
          K.box(1.385, 0.3, 0, 0.61, 0.2, 0.34, 0, FE, FE, true, o);
          K.box(1.385, 0.5, 0, 0.61, 0.1, 0.4, 0, AL2, AL, true, o);
          for (const sd of [-1, 1]) K.box(1.38, 0.6, sd * 0.115, 0.58, 0.065, 0.13, 0, RD, K.shade(RD, 1.15), true, o);
          for (const x of CX) face([[x - 0.009, 0.606, -0.045], [x + 0.009, 0.606, -0.045], [x - 0.015, 0.672, 0.08], [x - 0.033, 0.672, 0.08]], [0.15, 0.25, 0.6], UP, o);
          K.box(1.7, 0.51, 0, 0.04, 0.17, 0.34, 0, HO, ST, true, o);
          K.discX(1.7, 0.36, -0.08, 0.06, 6, ST, 1, o);
          K.cyl([1.53, 0.4, -0.22], [1.66, 0.4, -0.22], 0.058, AL, ob(5, { capA: null, capB: ST }));   // (the alternator on the block's left)
          // the intake (left): the plenum over the air filter's room, its five runners, the pipe from the intercooler's left end
          K.cyl([1.1, 0.718, -0.27], [1.68, 0.718, -0.27], 0.046, AL, ob(5, { capA: AL2, capB: AL2 }));
          for (const x of CX) K.bar([x, 0.565, -0.19], [x, 0.7, -0.25], 0.026, AL2, ob(3));
          K.bar([1.68, 0.715, -0.27], [1.76, 0.66, -0.31], 0.032, HO, ob(4));
          // the header (right): five branches into the collector; the exhaust back under the gearbox
          for (const x of CX) K.bar([x, 0.555, 0.19], [x + 0.03, 0.45, 0.29], 0.023, EX, ob(3));
          K.cyl([1.14, 0.45, 0.29], [1.66, 0.45, 0.29], 0.032, EX, ob(4, { capA: null, capB: null }));
          K.bar([1.6, 0.285, 0.25], [1.1, 0.272, 0.2], 0.03, EX, ob(3)); K.bar([1.1, 0.272, 0.2], [0.63, 0.272, 0.16], 0.03, EX, ob(3));
          K.deli('turbo', () => {   // (the turbine and the compressor on the block's front, the collector's elbow, the down pipe, the charge pipe to the intercooler's right end)
            K.cyl([1.735, 0.42, 0.03], [1.735, 0.42, 0.1], 0.068, AL, ob(6, { capA: AL2, capB: null }));
            K.cyl([1.735, 0.42, 0.1], [1.735, 0.42, 0.17], 0.06, EX, ob(6, { capA: null, capB: [0.3, 0.22, 0.17] }));
            K.bar([1.655, 0.45, 0.29], [1.725, 0.43, 0.15], 0.03, EX, ob(3)); K.bar([1.725, 0.4, 0.165], [1.59, 0.285, 0.25], 0.032, EX, ob(3));
            K.bar([1.735, 0.475, 0.06], [1.77, 0.56, 0.31], 0.026, HO, ob(3)); });
          // the filter against the head's left side, its duct down to the turbo's inlet past the alternator
          K.deli('filter_zraka', () => { K.box(1.2, 0.5, -0.31, 0.26, 0.12, 0.2, 0, HO, [0.17, 0.17, 0.18], true, o);
            K.bar([1.32, 0.55, -0.32], [1.68, 0.5, -0.31], 0.032, HO, ob(3)); K.bar([1.68, 0.5, -0.31], [1.72, 0.43, 0.03], 0.032, HO, ob(3)); });
          // the intercooler across the nose (its fins on top), the radiator behind the grille with two fans, its upper hose
          K.box(1.78, 0.5, 0, 0.1, 0.22, 0.72, 0, [0.55, 0.56, 0.58], null, true, o);
          for (let i = 0; i < 4; i++) up(1.735, 1.825, 0.721, -0.216 + i * 0.14, -0.204 + i * 0.14, ST);
          K.box(1.9, 0.305, 0, 0.05, 0.38, 0.94, 0, [0.42, 0.44, 0.47], HO, true, o);
          for (const sd of [-1, 1]) { K.discX(1.87, 0.46, sd * 0.2, 0.145, 8, HO, -1, o);
            for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, c = Math.cos(a), n = Math.sin(a), z = sd * 0.2; K.face([[1.867, 0.46 + n * 0.01, z + c * 0.01], [1.867, 0.46 + n * 0.14 - c * 0.035, z + c * 0.14 + n * 0.035], [1.867, 0.46 + n * 0.14 + c * 0.035, z + c * 0.14 - n * 0.035]], AL2, o); } }
          K.bar([1.885, 0.64, 0.445], [1.72, 0.65, 0.42], 0.026, HO, ob(3)); K.bar([1.72, 0.65, 0.42], [1.66, 0.57, 0.19], 0.026, HO, ob(3));
          K.rect(1.955, 0.5, 0, 1.4, 0.36, WS, od('-x')); up(1.9, 1.95, 0.715, -0.65, 0.65, WS); K.rect(1.9, 0.7025, 0, 1.3, 0.025, WS, od('-x'));   // (the support's back, its top rail)
          // under them the two rails (top, inner side, bottom); the gearbox with the front differential, the half shafts
          for (const sd of [-1, 1]) { const z0 = sd * 0.39, z1 = sd * 0.45; up(0.63, 1.73, 0.35, z0, z1, WS); K.rect(1.18, 0.305, z0, 1.1, 0.09, WS, od(sd < 0 ? 'z' : '-z'));
            face([[0.63, 0.26, z0], [1.73, 0.26, z0], [1.73, 0.26, z1], [0.63, 0.26, z1]], WS, [0, -1, 0], o); K.bar([1.17, 0.33, sd * 0.16], [1.17, 0.33, sd * 0.62], 0.018, ST, ob(3)); }
          K.cyl([1.09, 0.42, 0], [0.61, 0.38, 0], 0.16, AL2, ob(6, { r2: 0.1, capA: null, capB: null }));
          // the towers, the brace between them
          for (const sd of [-1, 1]) K.box(1.17, 0.35, sd * 0.52, 0.1, 0.4, 0.1, 0, WS, K.shade(P, 0.7), true, o);
          K.bar([1.17, 0.765, -0.53], [1.17, 0.765, 0.53], 0.015, AL, ob(3));
          // the bulkhead (its cabin side too, the control box's leads go through it): the brake servo with its reservoir; the fuse box on the
          // right; the oil's tank on the left
          K.rect(0.622, 0.555, 0, 1.42, 0.57, WS, od('x')); K.rect(0.621, 0.555, 0, 1.42, 0.57, [0.4, 0.41, 0.43], od('-x'));
          K.cyl([0.622, 0.66, -0.36], [0.71, 0.66, -0.36], 0.1, [0.14, 0.14, 0.15], ob(6, { capA: null, capB: [0.22, 0.22, 0.24] }));
          K.box(0.76, 0.65, -0.36, 0.11, 0.09, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o);
          K.box(0.675, 0.68, 0.42, 0.1, 0.09, 0.18, 0, HO, [0.2, 0.2, 0.22], true, o);
          K.cyl([0.74, 0.34, -0.56], [0.74, 0.65, -0.56], 0.075, AL, ob(5, { capA: null, capB: AL2 }));
          // the battery on its tray (the terminals, the live lead to the fuse box), the coolant's bottle on its shelf ahead of the right wheel
          up(0.89, 1.11, 0.42, 0.42, 0.615, ST);
          K.deli('akumulator', () => { K.box(1.0, 0.42, 0.532, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            up(0.925, 0.955, 0.592, 0.52, 0.55, RD); up(1.045, 1.075, 0.592, 0.52, 0.55, AL);
            K.bar([0.94, 0.6, 0.535], [0.72, 0.72, 0.48], 0.01, RD, ob(3)); });
          up(1.725, 1.955, 0.45, 0.53, 0.67, WS); K.box(1.74, 0.45, 0.6, 0.13, 0.18, 0.12, 0, TK, [0.74, 0.74, 0.68], true, o); }
        // ---- the underbody (the garage's look from below, the car on its lift; the inner block, the shell above untouched), flat pieces
        //      facing down as KOLIBRI's, between the cabin's lowest part (0.24) and the sills' edge (0.22): the floor in the body's paint behind
        //      the engine bay, narrow between the rear wheels; the propeller shaft to the rear differential, its half shafts, a trailing arm
        //      each side; the exhaust on from under the gearbox, across over the axle into the silencer, the tail pipe to its tip; the tank
        //      on its strap. 24 triangles: the room for them from faces hidden inside others (the gearbox's front, the header's end against
        //      the bulkhead, the extinguisher's end in the tunnel) and thinner tubes (the steering column, the gear lever's gaiter: three-sided; its rim: six) ----
        { const o = { inner: true, part: 'body', noCrush: true }, dn = (pts, col) => face(pts, col, [0, -1, 0], o);
          const q = (x0, x1, z0, z1, y, col) => dn([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);
          const ST = [0.3, 0.31, 0.34], PIPE = [0.52, 0.47, 0.42], CAN = [0.62, 0.6, 0.56];
          dn([[-1.86, 0.232, -0.56], [0.62, 0.232, -0.7], [0.62, 0.232, 0.7], [-1.86, 0.232, 0.56]], K.shade(P, 0.55));
          q(-0.95, 0.62, -0.03, 0.03, 0.2285, [0.45, 0.45, 0.47]); q(-1.08, -1.02, -0.56, 0.56, 0.2285, ST); q(-1.17, -0.93, -0.11, 0.11, 0.2265, [0.42, 0.43, 0.44]);
          for (const sd of [-1, 1]) dn([[-0.6, 0.2265, sd * 0.5], [-1.1, 0.2265, sd * 0.47], [-1.1, 0.2265, sd * 0.55]], ST);
          q(-0.3, 0.63, 0.13, 0.19, 0.2245, PIPE); dn([[-0.3, 0.2245, 0.13], [-0.3, 0.2245, 0.19], [-1.24, 0.2245, -0.36], [-1.24, 0.2245, -0.42]], PIPE);
          dn([[-1.19, 0.2225, -0.39], [-1.25, 0.2225, -0.49], [-1.64, 0.2225, -0.49], [-1.7, 0.2225, -0.39], [-1.64, 0.2225, -0.29], [-1.25, 0.2225, -0.29]], CAN);
          dn([[-1.66, 0.2245, -0.36], [-1.66, 0.2245, -0.42], [-1.88, 0.2245, -0.55], [-1.88, 0.2245, -0.49]], PIPE);
          q(-0.78, -0.36, 0.2, 0.46, 0.2265, [0.36, 0.38, 0.42]); q(-0.585, -0.555, 0.19, 0.47, 0.2245, [0.6, 0.6, 0.58]); }
        // (stock: no chip, springs, dampers, bars or tinted glass of the garage's; theirs in their places: K.deli, js/deli/skriti.js)
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
