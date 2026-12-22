/* Vehicle 'lev' — LEV R: the world-rally hatchback of the LEV family (the rally sibling of the LEV S). Signature features: 1) the LEV S's
   three-door body with very wide flared arches, 2) a big rear wing on the tailgate, 3) a roof scoop, 4) mudflaps behind every wheel, 5) a
   spot-lamp pod on the bonnet and a splitter. L 4.00 W 1.80 H 1.42, wheelbase 2.47, overhangs F 0.78 R 0.75 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the almond's two projectors (a stadium round both, the outer one lower; u out from the car's
  // middle, v up; metres round z 0.565, y 0.6645): every option takes this outline
  const PAIR = [], PD = [0.977, -0.2126], PN = [0.2126, 0.977];
  for (const [c, a0] of [[[0.085, -0.0185], -Math.PI / 2], [[-0.085, 0.0185], Math.PI / 2]]) for (let i = 0; i <= 3; i++) { const a = a0 + Math.PI * i / 3, cs = Math.cos(a) * 0.045, sn = Math.sin(a) * 0.045;
    PAIR.push([c[0] + cs * PD[0] + sn * PN[0], c[1] + cs * PD[1] + sn * PN[1]]); }
  VEHICLE_DEFS.push({
    id: 'lev', name: 'LEV R', cat: 'reli', ord: 1, drive: 'AWD',
    desc: 'Relijski dirkač za svetovno prvenstvo: široki blatniki, veliko krilo, zajemalka na strehi.',
    phys: { mass: 1230, a: 1.22, b: 1.25, kI: 1.12, kw: 300, redline: 8000, idle: 1000, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 4.91, rw: 0.32, cDrag: 0.44, len: 4, wid: 1.8, steerMax: 0.64,
      tracK: 1.1, brakeK: 1.05, spinK: 0.3 },
    arc: { amax: 1.82, kv: 2.05, rmin: 4.1 },
    csp: { bx: 0.13, coast: -0.077, thr: -0.015, liftP: 0, pwr: 0.035, out: 0.95, turn: 1.05, w: 1 },   // (the AWD layer: steady, straightens quickly; its own bx, coast, thr, pwr, out, turn, w)
    stats: { power: 8, grip: 8, weight: 7, drift: 5 },
    price: 45000, pk: 'open', field: ['lev'],
    snd: { kind: 'i4', hz: 1.15, turbo: 1, loud: 1.1 },
    expect: { t100: [2.42, 2.84], vmax: [225, 239], latG: [2.33, 2.43], d100: [21.7, 24] },
    partNames: { scoop: 'roof scoop', flapL: 'left mudflap', flapR: 'right mudflap', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wipers' },
    parts: { set: 'race', ht: 1.42, y0: 0.18,
      extra: {
        // (as KOLIBRI's and the LEV S's: each almond head lamp (its bezel, its lenses, its projectors) a part of its own, a hit on its corner
        // knocks it out; the tail lamps on the quarters' corners likewise, mounted on the quarters (they go with them); the number plate on
        // the tailgate (it opens with it, goes with it), the wipers at the windscreen's foot)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.93, lz: -0.68, y: 0.66 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.93, lz: 0.68, y: 0.66 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.88, lz: -0.86, y: 0.86, on: 'quarterL' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.88, lz: 0.86, y: 0.86, on: 'quarterR' },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.94, lz: 0, y: 0.74, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.08, y: 1.01 },
        scoop: { z: 0, th: 0.62, m: 2, r: 0.3, h: 0.08, lx: -0.035, lz: 0, f: 1 },
        flapL: { z: 2, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.825, lz: -0.855, f: 0.03 },
        flapR: { z: 3, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.825, lz: 0.855, f: 0.03 },
      },
      // (where the look has them: the bonnet with its lamp pod, the tailgate up to the roof, the quarters with their C-pillars, the mirrors
      // by the A-pillars' feet, the wing over the tailgate, the mudflaps behind the rear wheels; a lost one flies off from there. A quarter
      // lies as thick as its C-pillar's curl, the wing as its plates)
      over: { hood: { lx: 0.82, y: 0.82 }, trunk: { lx: -0.84, y: 0.99 }, fenderL: { lx: 0.56, lz: -0.92, y: 0.6 }, fenderR: { lx: 0.56, lz: 0.92, y: 0.6 },
        quarterL: { lx: -0.675, lz: -0.92, y: 0.72, h: 0.14 }, quarterR: { lx: -0.675, lz: 0.92, y: 0.72, h: 0.14 }, doorL: { lz: -0.92, y: 0.67 }, doorR: { lz: 0.92, y: 0.67 },
        mirrorL: { lx: 0.28, lz: -0.99, y: 0.94 }, mirrorR: { lx: 0.28, lz: 0.99, y: 0.94 }, wing: { lx: -0.85, y: 1.32, h: 0.21 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing over the tailgate, in the wing's part (in place of the big wing on its
    // endplates); the head lamps in the place of the almonds' projectors (every option in their stadium, PAIR, standing upright as they do,
    // its ring reaching back to the shell: depth), the almond round it in the lamp's colours (in build: DELI.lampLook), in the lamps' parts;
    // the rims
    mounts: {
      krilo: { x: -1.5, w: 0.52, part: 'wing' },
      zarometi: { x: 1.972, y0: 0.6645, lean: 0, zc: 0.565, yc: 0.6645, s: 0.3, hosts: ['headL', 'headR'], shape: PAIR, bulge: 0.01, ringW: 0.005, depth: 0.05, socket: 'host' },
      platisca: {},
      // (sklop 2, js/deli/spredaj.js) the kit under the bumpers (in place of the splitter: kept snug under the nose; no stock lip at the
      // back), the bonnet's top from the cowl to the spot-lamp pod (the scoops clear of both), the slim grille's face between the
      // almonds, the indicators (stock: none) on the bumpers' faces, the fenders, the mirrors; the rally lamps in place of the pod on the
      // bonnet (the garage's pod over the slim grille, between the almonds: the head lamps clear of it)
      aero: { xf: 2.0, xr: -2.0, w: 0.62, yf: 0.1, yr: 0.25, sill: [-0.86, 0.83], ws: 0.85, ys: 0.21, lipF: [1.95, 0.095, 0.13, 0.025, 1.36], exh: [0.42, 0.055] },
      hauba: { x0: 1.045, x1: 1.845, w: 0.6 },
      maska: { x: 1.975, y0: 0.65, lean: 0.3, yc: 0.68, w: 0.5, h: 0.15 },
      zmigavci: { front: { x: 2.003, y: 0.45, z: 0.47, w: 0.13, h: 0.04, part: 'bumperF' }, side: { x: 1.0, y: 0.69, z: 0.893, host: 'body' },
        rear: { x: -2.003, y: 0.46, z: 0.6, part: 'bumperR' }, mirror: { x: 0.6055, y: 0.923, z: 0.925, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.0, 0.3, 0.3], nose: [1.975, 0.66], intake: [2.003, 0.28, 0.92, 0.25], roof: [0.2, 0.5], pod: [1.99, 0.5, 0.75, 0.445], part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of the corners' lit blocks (KOLIBRI's design box laid into their room), the band
      // across the tailgate over the plate; the exhaust (the stock one on the right: z < 0); the tailgate's panel over the plate (no window:
      // the pins would cut the glass sloping under the wing); the tow points on the bumpers' faces (over the stock straps: the hooks clear
      // of the lips, the diffuser's fins and the rally lamps); the mudflaps in their own parts (the front ones the fenders', the rear ones
      // flapL, flapR), the sills' guards along the sills' feet (short of the rear arch's mouth)
      zadnje_luci: { x: -1.852, zc: 0.715, yc: 0.8, w: 0.14, h: 0.3, s: 0.55, shape: [[-0.1, -0.08], [0.1, -0.08], [0.1, 0.08], [-0.1, 0.08]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.854, y: 0.82, w: 0.45, part: 'trunk' } },
      auspuh: { x: -1.995, y: 0.245, z: -0.42, r: 0.055, len: 0.22, part: 'body' },
      prtljaznik: { x: [-1.855, -1.69], w: 0.5, part: 'trunk' },
      vlecne_kljuke: { f: [2.003, 0.24, -0.5], r: [-2.003, 0.4, -0.3] },
      lovilci_blata: { x: [0.83, -1.645], z: [0.66, 0.87], y: [0.33, 0.07], sill: [-0.76, 0.8, 0.245, 0.82], part: 'body', parts: ['fenderL', 'fenderR', 'flapL', 'flapR'] },

      // (js/deli/streha.js) no sunroof (the roof scoop, the cage, the start number on the roof); the garage's scoop in the stock one's place
      // and part, the aerial's rod where the Visoki one stands, a fin behind the number (clear of every wing), a stub behind the windscreen
      // (clear of the widest scoop); no louvres (the rear glass is short and narrow, and every garage wing stands on it)
      stresna_zajemalka: { x: 0.1, z: 0, part: 'scoop' },
      antena: { x: -1.1, z: 0.32, fin: [-1.3, 0], front: [0.1, 0.46] },

      // (js/deli/bok.js) the mirrors (the stock one's housing; the garage's 6 cm on, on a foot on the A-pillar's painted sail), the doors
      // (inside their shut lines, the sill to the belt's highest point: the skin is clipped at the belt; the handle; the glass from the
      // B-pillar, its front edge leaning back from the sail's foot: straight pieces would cut the glass where it twists to the A-pillar; its frame,
      // the net hung from its top), the brakes, the wheel nuts
      ogledala: { x: 0.56, y: 0.95, z: 0.925, w: 0.09, h: 0.08, d: 0.14, z0: 0.8, fwd: 0.06, up: 0.02, sail: [[0.785, 0], [0.58, 0], [0.63, 0.24], [0.76, 0.14]] },
      vrata: { x: [-0.489, 0.779], y: [0.32, 0.93], handle: [-0.36, 0.82, 0.848, 0.15, 0.028], win: [[-0.45, 0.08], [0.6, 0.08], [0.3, 0.94], [-0.45, 0.94]], frame: [-0.489, -0.455, 0.9, 0.98] },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes beside the middle; the decals over the swoosh (the doors behind the number panels,
      // the front wings, the rear quarters), on the bonnet each side of the middle, on the roof behind the number; the sun strip in place
      // of the stock one; the calipers; the fuel cap on the right rear quarter (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.47] },
      nalepke: { side: [[-0.45, 0.75], [0.9, 1.4], [-1.45, -0.6]], y: [0.6, 0.8], hood: { x: [1.15, 1.72], z: [0.06, 0.3] }, roof: { x: [-1.36, -1.1] } },
      soncni_pas: { x: [0.262, 0.4] }, zamasek: { x: -0.7, y: 0.8, z: 0.864, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js: round the transverse four in the bay, the wheel arches; the filter against the block's
      // side, its duct on the cam cover; the turbo on the block's front (the exhaust's side), twin ones side by side; the battery against
      // the inner wing; the ECU against the bulkhead)
      filter_zraka: { x: 1.15, y: 0.585, z: -0.425 }, akumulator: { x: 1.05, y: 0.4, z: 0.535 }, turbo: { x: 1.66, y: 0.45, z: 0.05 }, cip: { x: 0.79, y: 0.6, z: 0.15 },
      vzmeti: { in: 0.17, top: 0.74 }, amortizerji: { in: 0.17, top: 0.74 }, stabilizatorji: { in: 0.17, floor: 0.23 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the LEV family's three-door body (the
    // windscreen raked 26 degrees flowing into the curved roof, the belt rising to the rear, the rounded tailgate, the bonnet sloping to the
    // nose), lowered 3 cm, its arches flared out to 1.81 m (a bulge over each wheel: the rally car's wings and quarters, the doors 1.69 m), a rally
    // bumper 11 cm longer at the back (4.00 m). The standard regions split it, but the bumper's top goes with the bumper, the tailgate is the
    // panel between the lamps up to the roof and the bonnet starts at the cowl. On it: the almond head lamps on the nose's corners (two
    // projectors in each, swept back along the shoulders), the slim grille, the wide mouth with the fog lamps, the splitter; the lamps
    // climbing up the C-pillars; the wing on its endplates, the roof scoop, the mudflaps, the spot-lamp pod on the bonnet; the dashboard's
    // top under the windscreen (the driver looks over the cowl onto it). The livery: the paint with a bold swoosh in the stripe colour
    // along each side, a sun strip, the number panels on the doors (generic: no marks)
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, the driver, the tyres in 64)
      budget: { outer: 1480, inner: 1920 }, budgetHi: { inner: 2400 },   // (the cabin's detail in the inner block; the outer as js/avti-realizem.js gives it)
      body: {
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.0, 0.76, 0.25, 0.48, 0.72, 0.53, 0.02, 'b', 0.09],       // the rally bumper's rear face (the end cap)
          [-1.885, 0.8, 0.22, 0.56, 0.62, 0.6, 0.02, 'b', 0.1],             // its top meets the tailgate's foot
          [-1.84, 0.83, 0.21, 0.72, 0.62, 0.89, 0.03, 'b', 0.1],            // the tailgate's lower panel (upright), the lamps' faces beside it
          [-1.69, 0.865, 0.21, 0.94, 0.6, 0.965, 0.04, 'gr', 0.1],          // the rear glass's foot
          [-1.62, 0.885, 0.21, 0.96, 0.585, 1.035, 0.04, 'gr', 0.1],        // (the rear arch's back end: the flare)
          [-1.38, 0.9, 0.21, 0.99, 0.53, 1.29, 0.045, 'r', 0.1],            // the roof's rear edge (the rear glass's top)
          [-1.25, 0.905, 0.21, 0.99, 0.526, 1.317, 0.045, 'r', 0.1],        // (the rear axle: the flare's crest)
          [-1.065, 0.895, 0.21, 0.99, 0.52, 1.355, 0.046, 'r', 0.1],        // the C-pillar's front edge
          [-0.88, 0.875, 0.21, 0.97, 0.52, 1.375, 0.046, 'r', 0.1],         // the rear flare's front end (the doors 0.845)
          [-0.4, 0.84, 0.21, 0.92, 0.52, 1.39, 0.046, 'r', 0.1],            // the roof's top
          [0.255, 0.835, 0.21, 0.875, 0.5, 1.33, 0.04, 'gf', 0.1],          // the windscreen's top
          [0.785, 0.845, 0.205, 0.838, 0.636, 1.051, 0.06, 'gf', 0.1],      // the door's front edge (on the windscreen's line)
          [0.85, 0.875, 0.205, 0.833, 0.653, 1.017, 0.063, 'gf', 0.1],      // the front flare's back end
          [1.035, 0.895, 0.2, 0.82, 0.7, 0.92, 0.07, 'b', 0.1],             // the windscreen's base (the cowl)
          [1.22, 0.905, 0.185, 0.787, 0.693, 0.873, 0.07, 'b', 0.1],        // (the front axle: the flare's crest)
          [1.59, 0.885, 0.17, 0.685, 0.68, 0.78, 0.07, 'b', 0.1],           // the front arch's front end (the bumper's corner from here)
          [1.935, 0.735, 0.095, 0.64, 0.58, 0.725, 0.045, 'b', 0.08],       // the bonnet's front edge (the belt low: a tall band for the lamps)
          [1.975, 0.665, 0.085, 0.56, 0.53, 0.62, 0.03, 'b', 0.075],        // the lamps' face (the bumper's top under it)
          [2.0, 0.62, 0.08, 0.49, 0.5, 0.535, 0.015, 'b', 0.07]],           // the bumper's face: the mouth (the end cap)
        eye: { x: -0.3, y: 1.14, style: 'closed' },
        door: [0.785, -0.495], bumpF: 0.41, bumpR: 0.115, bumpY: [0.58, 0.62],
        crush: { x0: -1.77, x1: 0.5, z: 0.62 }, cage: true,                 // (the roof to the wing's trailing edge: the wing goes down whole with it)
        decalX: -0.82, decalY: 1.425, decalRz: 0.05, decalS: 0.55,               // (the start number on the roof, behind the scoop)
        lamps: [[1.976, 0.665, 0.565], [-1.86, 0.8, 0.715]],                 // (the glow: the head lamps' projectors, not the fog lamps; the tail's lit lenses)
      },
      wheels: { style: 'std', spokes: 6, w: 0.235, rim: [0.9, 0.9, 0.88], cap: [0.3, 0.3, 0.32], gap: 0.05, seg: 32, segHi: 64 },
      // the standard regions, but the bumpers' tops (behind the tailgate's foot, under the lamps' face) go with the bumpers, the tailgate is
      // the panel between the lamps up to the roof (the top's edge and crown: its glass, the panel under it), the bonnet is the cowl (the
      // windscreen's base) to its front edge between the wings (edge and crown: the wings' tops and the lamps' face are the body's; the
      // std's xWs is the first windscreen section's end: here the door's front edge)
      regions(std) {
        const all = ['tuck', 'side', 'window', 'edge', 'crown'], out = [{ part: 'bumperR', x: [-2.2, -1.885], bands: all }, { part: 'bumperF', x: [1.975, 2.2], bands: all }];
        for (const r of std) out.push(r.part === 'trunk' ? Object.assign({}, r, { x: [-2.6, -1.38], bands: ['edge', 'crown'] }) : r.part === 'hood' ? Object.assign({}, r, { x: [1.035, 1.935], bands: ['edge', 'crown'] }) : r);
        return out;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.12, 0.12, 0.13], SK = [0.09, 0.09, 0.1], W = [0.95, 0.95, 0.93];
        const LENS = [0.52, 0.58, 0.68], LENS2 = [0.45, 0.5, 0.6], PROJ = [0.16, 0.17, 0.2], RED = [0.78, 0.06, 0.06], REV = [0.86, 0.86, 0.88];   // (the lens a cool silver: it shows
        // on any paint (a little darker where it faces the sky), the projectors' bowls dark in their chrome rings; the red a lamp's)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (between the arches: the sills)
        // ---- the shell: the paint; the glass (the windscreen, the side windows to the C-pillar, the rear glass); dark sills; the bumper's
        //      lower half dark at the back ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? SK : K.shade(P, 0.6);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.66 ? G : P;
          if (kind === 'r') return (e === 2 || e === 6) && at.x > -1.07 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, colLow: D, cut: 0.4, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38] });
        // ---- Visoki: the roof's edges rounded: a bead in paint along each crease of the roof (through every section: the roof arches) and
        //      down the A-pillar to the cowl (a chamfer the light catches round). Not in the Normalni build: its budget is spent ----
        if (K.hi) for (const sd of [-1, 1]) {
          const path = [-1.38, -1.25, -1.065, -0.88, -0.4, 0.255, 0.785, 0.85, 1.035].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.018, -0.02], [0.02, 0.014], [-0.018, 0.022]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        const pr = (x, k) => L.prop(x, k), DC = L.decal, XN = 2.0;
        // a flat polygon facing out (its points' order turned to face dir), one primitive
        const F = (pts, col, dir, o) => { const a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // a point on the right (sd 1) or left (-1) half's top at x: s 0..1 the window band (the belt to the top's edge), 1..2 the edge,
        // 2..3 the crown; lifted off it in the section's plane
        const on = (x, s, sd, lift) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'), cr = pr(x, 'cr');
          const Q = [[w, yb], [wt, yt], [wt * 0.38, yt + cr], [0, yt + cr]], i = Math.min(2, Math.floor(s)), t = s - i, p = [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t];
          const n = [Q[i + 1][1] - Q[i][1], -(Q[i + 1][0] - Q[i][0])], nl = Math.hypot(n[0], n[1]) || 1, l = lift == null ? 0.008 : lift;
          return [x, p[1] + n[1] / nl * l, (p[0] + n[0] / nl * l) * sd]; };
        // a polygon of points on the shell, lifted off it along its own normal (turned to the side out points to): a patch on a panel that
        // faces along x (the decals lift sideways or up)
        const lay = (pts, col, out, lift, o) => { const n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
            n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
          const l = Math.hypot(n[0], n[1], n[2]) * (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1) || 1, m = [n[0] / l, n[1] / l, n[2] / l];
          F(pts.map(p => [p[0] + m[0] * lift, p[1] + m[1] * lift, p[2] + m[2] * lift]), col, m, o); };
        // a lens: the patch over a dark rim (the same patch 12 % larger about its middle, just under it)
        const lens = (pts, col, out, o) => { const c = [0, 1, 2].map(i => pts.reduce((t, p) => t + p[i], 0) / pts.length);
          lay(pts.map(p => [0, 1, 2].map(i => c[i] + (p[i] - c[i]) * 1.12)), B, out, 0.003, o); lay(pts, col, out, 0.007, o); };
        // a polygon [[x, s] ...] on a half's top (s as for on()), cut at the loft's sections (each piece on one segment's panel; step: every
        // step metres too, on a twisted panel), laid along each piece's own normal; rim: over a dark rim (the polygon 12 % larger about its middle)
        const XC = L.secs.map(q => q.x), clipX = (Q, xa, xb) => { const cut = (R, keep, X) => { const r = [];
            for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], ia = keep(a[0]), ib = keep(b[0]); if (ia) r.push(a); if (ia !== ib) { const t = (X - a[0]) / (b[0] - a[0]); r.push([X, a[1] + (b[1] - a[1]) * t]); } }
            return r; }; return cut(cut(Q, x => x >= xa - 1e-9, xa), x => x <= xb + 1e-9, xb); };
        const onBand = (poly, col, sd, out, rim, o, step, lift) => {   // (rim: true, or the rim's own polygon ([]: poly is a rim alone); lift: off the shell)
          const c = [0, 1].map(i => poly.reduce((t, p) => t + p[i], 0) / poly.length), big = Array.isArray(rim) ? rim : poly.map(p => [c[0] + (p[0] - c[0]) * 1.12, c[1] + (p[1] - c[1]) * 1.12]);
          for (const [Q, cl, lf] of Array.isArray(rim) && !rim.length ? [[poly, B, 0.003]] : rim ? [[big, B, 0.003], [poly, col, 0.007]] : [[poly, col, lift || 0.006]]) {
            const xs = Q.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ex = [];
            if (step) for (let x = x0 + step; x < x1 - step * 0.5; x += step) ex.push(x);
            const cuts = [x0].concat(XC.concat(ex).filter(x => x > x0 + 0.002 && x < x1 - 0.002).sort((a, b) => a - b), [x1]);
            for (let i = 0; i < cuts.length - 1; i++) { const pc = clipX(Q, cuts[i], cuts[i + 1]); if (pc.length >= 3) lay(pc.map(([x, q]) => on(x, Math.max(0, q), sd, 0)), cl, out, lf, o); }
          } };

        // ---- the side glass's shape: the B-pillar (black), the quarter window a teardrop (its kink at the foot, its top falling round to a
        //      point at the back), the A-pillar's foot by the mirror; a sun strip over the windscreen ----
        DC.band([[-0.535, 0], [-0.455, 0], [-0.455, 1], [-0.535, 1]], B, null, 0.008);
        DC.band([[-1.07, 0], [-0.88, 0], [-1.07, 0.38]], P, null, 0.008);
        DC.band([[-1.07, 1], [-0.78, 1], [-0.9, 0.88], [-0.99, 0.68], [-1.04, 0.5], [-1.07, 0.38]], P, null, 0.008);   // (the round back of the teardrop)
        DC.band([[0.6, 0], [0.79, 0], [0.79, 1], [0.72, 1]], P, null, 0.008);
        K.deli('soncni_pas', () => { for (const [a, b] of [[-0.52, -0.2], [-0.2, 0.2], [0.2, 0.52]]) DC.top([[0.262, a * 0.95], [0.4, a], [0.4, b], [0.262, b * 0.95]], S, 0.01); });   // (split at the crown's edges: on the glass; the garage's in its place)
        // ---- the livery: a bold swoosh in the stripe colour, from the nose's corner under the lamp sweeping back and up, widest over the
        //      rear door's end, narrowing under the tail lamps (it stops at them) ----
        const XS = L.secs.map(q => q.x).filter(x => x > -1.85 && x < 1.995).concat([-1.84]).sort((a, b) => a - b);
        const tt = (x) => (XN - x) / 3.84, lo = (x) => 0.25 + 0.42 * Math.pow(tt(x), 1.7), hi = (x) => lo(x) + (tt(x) < 0.75 ? 0.07 + 0.13 * tt(x) / 0.75 : 0.2 - 0.4 * (tt(x) - 0.75));
        for (let i = 0; i < XS.length - 1; i++) { const a = XS[i], b = XS[i + 1]; DC.side([[a, lo(a)], [b, lo(b)], [b, hi(b)], [a, hi(a)]], S, null, 0.007); }
        for (const x of [0.785, -0.495]) DC.side([[x - 0.006, 0.2], [x + 0.006, 0.2], [x + 0.006, 1.2], [x - 0.006, 1.2]], D, null, 0.009);   // the doors' shut lines
        // the number panels on the doors, the handles (the garage's doors in their place: mounts.vrata, the number panels on them)
        const nums = (handles) => { for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', h = sd < 0 ? 'doorL' : 'doorR';
          K.number(0.15, 0.7, sd * (pr(0.15, 'w') + 0.01), 0.22, { dir: f, w: 0.36, host: h });
          if (handles) K.rect(-0.36, 0.82, sd * (pr(-0.36, 'w') + 0.008), 0.15, 0.028, B, { dir: f, host: h }); } };
        const vrata = K.deli('vrata', () => nums(true), (n) => { if (n) nums(false); });
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek']) K.deli(id, () => {});   // (stock: none; the garage's over the livery, the fuel cap)

        // ---- the nose: the almond head lamps, each one unit in one dark bezel (its round outer end swept back up the wing's shoulder and
        //      round the corner, its lens across the face under the bonnet's edge to a point by the slim grille; two ringed projectors in
        //      it), the slim grille between them, the wide mouth under them with the fog lamps, the splitter ----
        const X0 = 1.935, X1 = 1.975, LO = { host: 'body' }, HL = (sd) => ({ host: sd < 0 ? 'headL' : 'headR' });   // (the lamps' face: the bonnet's front edge to the bumper's top)
        // (each almond a part of its own: headL, headR; the garage's lamp in the projectors' place, K.deli, mounts.zarometi, the almond round
        // it in that lamp's colours: DELI.lampLook)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const [x, s, r] of [[1.975, [1.948, 0.42], 0.04], [1.978, [1.954, 1.22], 0.035]]) { const p = on(s[0], s[1], sd, 0); K.headLamp(x, p[1], p[2], r, { n: 6, col: PROJ, host: HL(sd).host }); } },   // two projectors, ringed
          (zn) => { const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null, BZ = LK ? LK.ring : B, L1 = LK ? K.mix(LENS, LK.col, 0.6) : LENS, L2 = LK ? K.mix(LENS2, LK.col, 0.6) : LENS2;
            for (const sd of [-1, 1]) {
              const fw = [1, 0.5, sd * 0.4], o = HL(sd);
              // the lens on the window band ([x, s]): the sweep along the shoulder (its outer end round; a little darker: it faces the sky) and
              // the face down to the bumper's top, over one bezel (none on the bumper); its inner point on the top's edge band, falling to the
              // point, over its own; round the corner under the belt
              onBand([[1.974, 0], [1.974, 1.02], [1.935, 1.03], [1.87, 1.02], [1.78, 0.95], [1.69, 0.76], [1.64, 0.46], [1.67, 0.12], [1.76, 0], [1.87, 0]], BZ, sd, fw, null, o, 0, 0.003);   // (the bezel)
              onBand([[1.935, 0], [1.935, 0.97], [1.87, 0.95], [1.79, 0.86], [1.71, 0.66], [1.665, 0.44], [1.69, 0.2], [1.78, 0.06], [1.87, 0.02]], L2, sd, fw, null, o, 0, 0.007);
              onBand([[1.972, 0], [1.972, 1], [1.946, 1], [1.935, 0.97], [1.935, 0]], L1, sd, fw, null, o, 0, 0.007);
              onBand([[1.938, 1], [1.972, 1], [1.97, 1.35], [1.966, 1.62], [1.95, 1.5], [1.938, 1.3]], L1, sd, fw,
                [[1.936, 0.98], [1.974, 0.98], [1.973, 1.36], [1.968, 1.68], [1.947, 1.55], [1.935, 1.31]], o);
              DC.side([[1.975, 0.533], [1.935, 0.575], [1.8, 0.615], [1.69, 0.652], [1.69, 0.74], [1.975, 0.74]], BZ, [sd], 0.003, o);   // (round the corner: under the belt)
              DC.side([[1.975, 0.545], [1.935, 0.585], [1.8, 0.625], [1.7, 0.66], [1.7, 0.74], [1.975, 0.74]], L1, [sd], 0.006, o);
            } });
        K.deli('maska', () => { for (const sd of [-1, 1]) lay([on(X0 + 0.006, 1.75, sd, 0), on(1.956, 1.75, sd, 0), on(1.956, 2, sd, 0), on(X0 + 0.006, 2, sd, 0)], B, [1, 0.5, sd * 0.4], 0.004, LO);      // the slim grille,
          lay([on(X0 + 0.006, 2, -1, 0), on(1.956, 2, -1, 0), on(1.956, 2, 1, 0), on(X0 + 0.006, 2, 1, 0)], B, [1, 0.5, 0], 0.004, LO); });      // its middle (the garage's: mounts.maska)
        K.deli('zmigavci', () => {});   // (stock: none; the garage's on the bumpers, the fenders, the mirrors)
        let vk = 0, hb = 0;
        K.part('bumperF', () => {
          K.grille(XN + 0.003, 0.28, 0, 0.92, 0.25, { slats: 2, col: [0.03, 0.03, 0.035], slatCol: [0.22, 0.22, 0.24] });   // the wide mouth
          for (const sd of [-1, 1]) K.headLamp(XN + 0.004, 0.28, sd * 0.535, 0.042, { n: 6, ring: null, col: [0.9, 0.9, 0.82] });   // the fog lamps
          K.deli('aero', () => K.box(1.95, 0.05, 0, 0.13, 0.025, 1.36, 0, B, null, true));   // the splitter (the garage's kit in its place: mounts.aero)
          vk = K.deli('vlecne_kljuke', () => K.rect(XN + 0.005, 0.125, -0.3, 0.045, 0.05, K.rgb(0xe8261c)));   // the towing strap (the garage's tow points: both bumpers')
        }, { hinge: [[1.98, 0.12, -0.6], [1.98, 0.12, 0.6]] });
        // ---- the bonnet: the spot-lamp pod across its front, the vents ----
        K.part('hood', () => {
          K.deli('relijske_luci', () => { K.box(1.78, 0.78, 0, 0.1, 0.09, 0.84, 0, B);   // (the garage's rally lamps in its place: mounts.relijske_luci)
            for (const z of [-0.36, -0.13, 0.13, 0.36]) K.discX(1.832, 0.828, z, 0.04, 6, K.lampHead, 1); });
          hb = K.deli('hauba', () => { for (const sd of [-1, 1]) { const q = [on(1.42, 1.3, sd, 0.006), on(1.18, 1.35, sd, 0.006), on(1.18, 1.75, sd, 0.006), on(1.42, 1.7, sd, 0.006)]; F(q, D, [0, 1, 0]); } });   // (the garage's bonnet top: mounts.hauba)
        }, { hinge: [[1.03, 0.93, -0.6], [1.03, 0.93, 0.6]] });
        // ---- the tail: the big lamps on the corners (the red on the corner's face in a dark bezel, a silver strake across it, the lit lens over
        //      it, the red climbing over the shoulder to the glass's foot and round the side), the plate on the tailgate, the exhaust and a
        //      towing strap under the bumper ----
        // (the garage's lamps in the lit blocks' place, mounts.zadnje_luci: the red round them, over the shoulder and down the sides stays)
        const tails = (lit) => { for (const sd of [-1, 1]) {
          const out = [-1, 0.1, sd * 0.3], QH = { host: sd < 0 ? 'tailL' : 'tailR' };   // (each a part of its own, mounted on its quarter's corner: it goes with it)
          if (lit) { K.tailLamp(-1.852, 0.8, sd * 0.715, 0.2, 0.16, { d: 0.02, host: QH.host });
            if (K.hi) for (const y of [0.77, 0.83]) K.rect(-1.857, y, sd * 0.715, 0.19, 0.007, [0.3, 0.03, 0.03], { dir: '-x', host: QH.host }); }   // (Visoki: the lens' ribs)
          lens([on(-1.878, 0, sd, 0), on(-1.84, 0, sd, 0), on(-1.84, 1, sd, 0), on(-1.878, 1, sd, 0)], RED, out, QH);
          onBand([[-1.84, 0.0], [-1.84, 1.0], [-1.72, 0.97], [-1.66, 0.62], [-1.635, 0.2], [-1.7, 0.0]], RED, sd, [-0.5, 0.6, sd * 0.6], false, QH, 0.05);   // (over the shoulder: climbing to the glass's foot)
          lay([on(-1.873, 0, sd, 0), on(-1.866, 0, sd, 0), on(-1.866, 1.02, sd, 0), on(-1.873, 1.02, sd, 0)], REV, out, 0.011, QH);   // (the strake)
          DC.side([[-1.885, 0.6], [-1.8, 0.72], [-1.66, 0.88], [-1.62, 0.95], [-1.62, 1.0], [-1.885, 1.0]], RED, [sd], 0.005, QH);   // (the lamps' sides)
        } };
        K.deli('zadnje_luci', () => tails(true), (n) => { if (n) tails(false); });
        K.face([[-1.873, 0.69, -0.21], [-1.873, 0.69, 0.21], [-1.87, 0.79, 0.21], [-1.87, 0.79, -0.21]], W, { part: 'plate' });   // the plate on the tailgate (a part of its own, on it; its top
        //   3 mm nearer the tailgate: its piece on the road not flat, as the LEV KABRIO's)
        K.part('bumperR', () => {
          K.deli('auspuh', () => K.exhaust(-1.995, 0.245, 0.42, 0.055, 0.22, { n: 5 }));   // (the garage's in its place: mounts.auspuh, mirrored)
          if (!vk) K.rect(-2.005, 0.3, -0.3, 0.045, 0.05, K.rgb(0xe8261c), { dir: '-x' });          // the towing strap
        }, { hinge: [[-1.97, 0.3, -0.6], [-1.97, 0.3, 0.6]] });
        // ---- the wing on its endplates, over the tailgate (their feet on its edge by the C-pillars: a quarter torn off never leaves one in
        //      the air; the tailgate goes after the wing) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-1.43, 1.37, -1.83, 1.405, 0.032, -0.55, 0.55, S);
          K.wingPlank(-1.78, 1.425, -1.9, 1.455, 0.016, -0.55, 0.55, P);
          for (const sd of [-1, 1]) for (const k of [-1, 1]) F([[-1.42, 1.25], [-1.56, 1.105], [-1.92, 1.32], [-1.92, 1.475], [-1.44, 1.41]].map(([x, y]) => [x, y, sd * 0.53 + k * 0.01]), P, [0, 0, k]);   // (a face each way)
        }), { noCrush: true, hinge: [[-1.42, 1.3, -0.55], [-1.42, 1.3, 0.55]] });
        // ---- the roof scoop ----
        K.part('scoop', () => K.deli('stresna_zajemalka', () => {   // (the garage's scoop in its place and part: mounts.stresna_zajemalka)
          const ring = (x, hw, h) => { const y0 = L.topY(x, 0) - 0.012; return [[x, y0, -hw], [x, y0 + h, -hw * 0.75], [x, y0 + h, hw * 0.75], [x, y0, hw]]; };
          K.skin([ring(0.1, 0.155, 0.06), ring(-0.3, 0.12, 0.01)], S, D, S);
        }), { noCrush: true });
        // (stock: none; the garage's tailgate over its panel: mounts.prtljaznik)
        K.part('trunk', () => K.deli('prtljaznik', () => {}));
        // ---- the mudflaps (a face each way): behind the front wheels (the fenders'), behind the rear ones (their own parts) ----
        const flap = (x, y, z, w, h) => { K.rect(x + 0.006, y, z, w, h, S, { dir: 'x' }); K.rect(x - 0.006, y, z, w, h, S, { dir: '-x' }); };
        K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) {   // (the garage's in their places and parts: mounts.lovilci_blata)
          K.part(sd < 0 ? 'fenderL' : 'fenderR', () => flap(0.83, 0.18, sd * 0.76, 0.2, 0.26));
          K.part(sd < 0 ? 'flapL' : 'flapR', () => flap(-1.645, 0.19, sd * 0.77, 0.22, 0.3), { noDent: true });
        } });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'flapL' : 'flapR', [-1.645, 0.33, sd * 0.66], [-1.645, 0.33, sd * 0.88]);
        // ---- the mirrors, the wipers ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.56, 0.95, sd * 0.925, { col: P, w: 0.09, h: 0.08, d: 0.14, z0: sd * 0.8, crack: 1 }); });   // (crack: its glass breaks, it folds in: Razbijanje · nov način; the garage's: mounts.ogledala)
        for (const z of [-0.38, 0.18]) K.bar([1.02, 0.99, z - 0.26], [0.96, 1.03, z + 0.26], 0.01, B, { n: 3, part: 'wiperFront' });   // (a part: both blades come off together)
        // ---- the dashboard's top under the windscreen (matte, the lining's colour: no sky in it): the driver looks over the cowl onto it, never
        //      under the bonnet (it falls away steeper than the view over the cowl) ----
        K.part('body', () => { const U = [0, 1, 0];
          F([[1.03, 0.93, -0.62], [1.03, 0.99, -0.27], [0.45, 0.87, 0], [0.45, 0.81, -0.62]], K.lining, U); F([[1.03, 0.99, -0.27], [1.03, 0.99, 0.27], [0.45, 0.87, 0]], K.lining, U);
          F([[1.03, 0.99, 0.27], [1.03, 0.93, 0.62], [0.45, 0.81, 0.62], [0.45, 0.87, 0]], K.lining, U); }, { noCrush: true });
        // ---- hinges: the tailgate at the roof, the doors at their front edges ----
        K.hinge('trunk', [-1.38, 1.3, -0.5], [-1.38, 1.3, 0.5]);
        K.hinge('doorL', [0.78, 0.4, -0.84], [0.78, 0.85, -0.84]); K.hinge('doorR', [0.78, 0.4, 0.84], [0.78, 0.85, 0.84]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body; in
        //      the black floor pan's place). A transverse engine and four-wheel drive. From the nose: the pan under the splitter, the
        //      rally car's alloy guard under the sump and the gearbox, the front half shafts from the gearbox to the hubs, the lower
        //      arms; the cabin's pan between the sills, the tunnel up its middle with the shaft to the rear axle in it (the cabin's
        //      tunnel over it), the exhaust under the floor beside the tunnel, the tank under the rear seat on the other side; the pan
        //      rising over the rear axle, the rear differential on its cross-member, its half shafts, the trailing arms; the exhaust
        //      past the differential to the silencer under the tail (that one goes with the rear bumper, as the garage's; not drawn
        //      under a garage exhaust: that one brings its own drum, mounts.auspuh). No springs, dampers or anti-roll bars here: the
        //      garage's stand in their places (mounts.vzmeti, amortizerji, stabilizatorji).
        //      Visoki: the guard's ribs, slots and bolts, the transfer box behind the gearbox, the subframe, the rack with its boots
        //      and track rods, the shafts' boots and joints, the shaft's centre bearing and flanges, the differential's cover with its
        //      plugs and fins, the rear arms' links and bushes, the flex joint, the catalyst and the middle silencer, the heat shields,
        //      the rubber hangers, the tank's guard and straps with its filler, the fuel and brake lines, the hand brake's cables, the
        //      floor's ribs ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.5, 0.51, 0.53], ALU2 = [0.38, 0.39, 0.41], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], TNK = [0.14, 0.14, 0.15];
          const WZ = 0.58, SW = 0.76, hi = K.hi, DN = [0, -1, 0], NC = { capA: null, capB: null };   // (WZ: the wheel houses' inner walls; SW: the sills' inner edges)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * (out || DN)[0] + n[1] * (out || DN)[1] + n[2] * (out || DN)[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, w0, x1, y1, w1, col) => fc([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col || PAN);   // (a strip of the floor from x0 to x1, its half widths, seen from below)
          const flat = (a, b, w, col) => fc([[a[0] - w, a[1], a[2]], [b[0] - w, b[1], b[2]], [b[0] + w, b[1], b[2]], [a[0] + w, a[1], a[2]]], col);   // (a flat bar from a to b, running across the car, 2 w wide)
          const rod = (a, b, r, col, n) => hi ? K.bar(a, b, r, col, { n: n || 5 }) : Math.abs(b[2] - a[2]) > Math.abs(b[0] - a[0]) ? flat(a, b, r, col) : fc([[a[0], a[1], a[2] - r], [b[0], b[1], b[2] - r], [b[0], b[1], b[2] + r], [a[0], a[1], a[2] + r]], col);   // (round on Visoki, a flat strip else)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const FY = 0.235, RY = 0.3, GX = -0.33;   // (the cabin's pan, under the cabin's bare floor; the tail's, over the axle; the gearbox's end of the engine)
          K.part('body', () => {
            pan(1.59, 0.2, 0.6, 1.93, 0.105, 0.62); pan(0.85, FY, WZ, 1.59, FY, WZ);   // under the nose down to the splitter; the bay's, between the wheel houses
            for (const sd of [-1, 1]) { fc([[0.85, FY, sd * 0.11], [-0.88, FY, sd * 0.11], [-0.88, FY, sd * SW], [0.85, FY, sd * SW]], PAN);   // the cabin's, either side of the tunnel
              fc([[0.85, FY, sd * 0.11], [-0.88, FY, sd * 0.11], [-0.88, 0.325, 0], [0.85, 0.325, 0]], PAN2); }   // the tunnel
            pan(-1.0, RY, WZ, -0.88, FY, WZ);   // rising over the rear axle; between the wheel houses and under the tail (Visoki: out to the bumper's corners)
            if (hi) { pan(-1.62, RY, WZ, -1.0, RY, WZ); pan(-1.86, RY, 0.6, -1.62, RY, 0.74); } else pan(-1.86, RY, 0.6, -1.0, RY, WZ);
            // the alloy guard under the sump and the gearbox (the rally car's: from the splitter's back to behind the axle, its sides turned up)
            pan(1.05, 0.2, 0.44, 1.76, 0.165, 0.36, ALU);
            if (hi) for (const sd of [-1, 1]) fc([[1.05, 0.2, sd * 0.44], [1.76, 0.165, sd * 0.36], [1.74, 0.2, sd * 0.4], [1.07, 0.235, sd * 0.48]], ALU2, [0, 0, sd]);
            for (const sd of [-1, 1]) { const A = [1.22, 0.262, sd < 0 ? -0.42 : -0.2], H = [1.22, 0.3, sd * 0.66];   // the half shafts out of the gearbox's differential (the right one the long one, behind the block)
              rod(A, H, 0.017, STL);
              fc([[1.34, 0.236, sd * 0.4], [1.22, 0.228, sd * 0.67], [0.98, 0.236, sd * 0.42]], STL);   // the lower arms (wide-based, their legs to the subframe)
              rod([-0.86, 0.25, sd * 0.52], [-1.25, 0.285, sd * 0.64], 0.026, STL, 4);   // the rear trailing arms
              rod([-1.25, 0.268, sd * 0.1], [-1.25, 0.3, sd * 0.66], 0.016, STL); }   // the rear half shafts
            K.cyl([1.0, 0.262, 0], [-1.13, 0.268, 0], 0.026, STL, Object.assign({ n: hi ? 6 : 3 }, NC));   // the shaft to the rear axle, in the tunnel
            tub(-1.37, -1.13, 0, 0.1, 0.205, RY, 0.02, ALU2, ALU);   // the rear differential
            flat([-1.25, 0.292, -0.5], [-1.25, 0.292, 0.5], 0.035, STL);   // its cross-member between the arms' mounts
            // the exhaust: out of the downpipe under the block, under the floor on the right of the tunnel, past the differential to the tail
            K.cyl([1.27, 0.2, 0.04], [0.85, 0.208, 0.19], 0.024, EXH, Object.assign({ n: hi ? 5 : 3 }, NC));
            K.cyl([0.85, 0.208, 0.19], [-0.92, 0.208, 0.19], 0.024, EXH, Object.assign({ n: hi ? 6 : 3 }, NC));
            rod([-0.92, 0.208, 0.19], [-1.44, 0.25, 0.42], 0.024, EXH);
            // the tank under the rear seat, on the left of the tunnel (Visoki: in its alloy guard)
            if (hi) tub(-0.84, -0.4, -0.4, 0.2, 0.196, FY, 0.02, TNK, ALU2);
            else { fc([[-0.84, 0.2, -0.6], [-0.4, 0.2, -0.6], [-0.4, 0.2, -0.2], [-0.84, 0.2, -0.2]], TNK);
              for (const [x, e] of [[-0.84, -0.02], [-0.4, 0.02]]) fc([[x, 0.2, -0.6], [x, 0.2, -0.2], [x + e, FY, -0.18], [x + e, FY, -0.62]], TNK, [e, 0, 0]); }
            if (hi) {
              // the guard: its pressed ribs along, the air slots under the sump, the bolts round its edge
              for (const z of [-0.2, 0.2]) tub(1.14, 1.66, z, 0.022, 0.162, 0.2, 0.012, ALU, ALU2);
              for (const x of [1.25, 1.33, 1.41]) fc([[x, 0.1885 - (x - 1.05) * 0.0493, -0.16], [x + 0.03, 0.187 - (x - 1.05) * 0.0493, -0.16], [x + 0.03, 0.187 - (x - 1.05) * 0.0493, 0.16], [x, 0.1885 - (x - 1.05) * 0.0493, 0.16]], [0.03, 0.03, 0.035]);
              for (const sd of [-1, 1]) for (const [x, z] of [[1.09, 0.4], [1.72, 0.33]]) K.cyl([x, 0.2 - (x - 1.05) * 0.0493 - 0.006, sd * z], [x, 0.2 - (x - 1.05) * 0.0493 + 0.004, sd * z], 0.013, STL, { n: 4, capB: null });
              // the gearbox's and the sump's feet over the guard's back, the transfer box behind the gearbox with the shaft's flange
              tub(1.02, 1.2, GX + 0.14, 0.13, 0.208, FY, 0.02, ALU2, ALU);
              K.cyl([1.0, 0.262, 0], [1.03, 0.262, 0], 0.045, STL, Object.assign({ n: 6 }, NC));
              tub(0.88, 0.96, 0, 0.52, 0.212, FY, 0.01, STL);   // the subframe's cross-member under the bulkhead
              K.cyl([0.99, 0.232, -0.27], [0.99, 0.232, 0.27], 0.016, ALU2, Object.assign({ n: 5 }, NC));   // the steering rack
              for (const sd of [-1, 1]) {
                tub(0.96, 1.3, sd * 0.36, 0.03, 0.214, FY, 0.008, STL);   // the subframe's legs forward
                K.cyl([0.99, 0.232, sd * 0.27], [0.992, 0.234, sd * 0.37], 0.025, RUB, Object.assign({ n: 5, r2: 0.012 }, NC));   // the rack's boots, the track rods
                K.bar([0.992, 0.234, sd * 0.37], [1.08, 0.27, sd * 0.64], 0.008, STL, { n: 3 });
                K.cyl([1.22, 0.264, sd < 0 ? -0.44 : -0.16], [1.22, 0.268, sd < 0 ? -0.52 : -0.08], 0.04, RUB, Object.assign({ n: 5, r2: 0.022 }, NC));   // the shafts' boots: inner, outer
                K.cyl([1.22, 0.293, sd * 0.54], [1.22, 0.298, sd * 0.62], 0.022, RUB, Object.assign({ n: 5, r2: 0.042 }, NC));
                K.cyl([-1.25, 0.272, sd * 0.12], [-1.25, 0.277, sd * 0.2], 0.038, RUB, Object.assign({ n: 5, r2: 0.02 }, NC));
                K.cyl([-1.25, 0.293, sd * 0.54], [-1.25, 0.298, sd * 0.62], 0.02, RUB, Object.assign({ n: 5, r2: 0.04 }, NC));
                K.cyl([-0.86, 0.25, sd * 0.48], [-0.86, 0.25, sd * 0.56], 0.036, RUB, Object.assign({ n: 5 }, NC));   // the trailing arms' bushes
                K.bar([-1.31, 0.288, sd * 0.2], [-1.3, 0.29, sd * 0.64], 0.011, STL, { n: 3 }); K.bar([-1.14, 0.288, sd * 0.2], [-1.2, 0.29, sd * 0.64], 0.011, STL, { n: 3 });   // the rear lateral links, two a side
                K.bar([1.12, 0.238, sd * 0.2], [1.14, 0.262, sd * 0.57], 0.005, CU, { n: 3 }); K.bar([-1.02, 0.294, sd * 0.3], [-1.18, 0.296, sd * 0.57], 0.005, CU, { n: 3 });   // the brake lines to the wheels
                K.bar([-0.2, 0.238, sd * 0.13], [-0.92, 0.262, sd * 0.55], 0.006, RUB, { n: 3 });   // the hand brake's cables
                tub(-0.3, 0.7, sd * 0.52, 0.016, 0.228, 0.236, 0.012, PAN2); }   // the floor's pressed ribs
              // the shaft's flanges and its centre bearing on a strap across the tunnel
              K.cyl([-0.1, 0.262, 0], [-0.04, 0.262, 0], 0.04, RUB, Object.assign({ n: 6 }, NC)); flat([-0.07, 0.2355, -0.11], [-0.07, 0.2355, 0.11], 0.03, STL);
              K.cyl([-1.13, 0.268, 0], [-1.1, 0.268, 0], 0.042, STL, Object.assign({ n: 6 }, NC));
              // the differential: its cover's fins at the back, the drain and filler plugs, its nose
              K.cyl([-1.13, 0.262, 0], [-1.06, 0.266, 0], 0.05, ALU2, { n: 7, r2: 0.036 });
              for (const z of [-0.06, 0, 0.06]) fc([[-1.372, 0.21, z - 0.008], [-1.372, 0.21, z + 0.008], [-1.392, 0.29, z + 0.008], [-1.392, 0.29, z - 0.008]], ALU, [-1, 0, 0]);
              K.cyl([-1.25, 0.199, 0.03], [-1.25, 0.207, 0.03], 0.014, STL, { n: 5, capB: null });
              // the exhaust's flex joint, the catalyst, the middle silencer; the heat shields over them, the rubber hangers
              K.cyl([1.1, 0.203, 0.1], [0.98, 0.2055, 0.143], 0.031, STL, { n: 6 });
              K.cyl([0.74, 0.208, 0.19], [0.44, 0.208, 0.19], 0.045, EXH, { n: 8 });
              K.box(-0.36, 0.172, 0.24, 0.44, 0.06, 0.17, 0, EXH, K.shade(EXH, 0.85), false);
              fc([[0.8, 0.2345, 0.12], [-0.7, 0.2345, 0.12], [-0.7, 0.2345, 0.36], [0.8, 0.2345, 0.36]], ALU);
              fc([[-1.04, 0.299, 0.14], [-1.42, 0.299, 0.3], [-1.42, 0.299, 0.52], [-1.04, 0.299, 0.36]], ALU);
              for (const [x, y, z] of [[0.22, 0.2, 0.26], [-1.1, 0.25, 0.3]]) K.box(x, y, z, 0.03, 0.04, 0.02, 0, RUB, null, false);
              // the tank's straps and its filler up into the wheel house; the fuel line to the engine, the brake line along the floor
              for (const x of [-0.72, -0.52]) fc([[x - 0.014, 0.194, -0.62], [x + 0.014, 0.194, -0.62], [x + 0.014, 0.194, -0.18], [x - 0.014, 0.194, -0.18]], STL);
              K.bar([-0.76, 0.24, -0.58], [-0.98, 0.32, -0.57], 0.022, TNK, { n: 4 });
              K.bar([-0.4, 0.2385, -0.3], [0.95, 0.2385, -0.3], 0.006, TNK, { n: 3 });
              K.bar([-1.02, 0.294, -0.3], [-1.02, 0.294, 0.3], 0.005, CU, { n: 3 }); K.bar([-1.02, 0.294, -0.16], [-0.88, 0.2385, -0.16], 0.005, CU, { n: 3 }); K.bar([-0.88, 0.2385, -0.16], [1.12, 0.2385, -0.2], 0.005, CU, { n: 3 });
            }
          }, { sub: 'dno', noCrush: true });
          if (!(K.fitted && K.fitted.auspuh)) K.part('bumperR', () => {
            if (hi) K.cyl([-1.44, 0.25, 0.42], [-1.78, 0.25, 0.42], 0.075, EXH, { n: 8 });   // the silencer along the tail's right side, the stock pipe out of its end
            else tub(-1.76, -1.46, 0.42, 0.05, 0.178, 0.25, 0.022, EXH);
          }, { sub: 'dno' }); }
        // ---- the front's structure behind the bumper (seen once it hangs or is off): the radiator support's panel across the nose, the
        //      radiator before it (fins across), the frame rails' ends, the steel crash bar's face; the tail's panel and its bar; round the
        //      engine the battery (Visoki: the air filter's drum, the strut tops, the brake fluid's reservoir) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.78, 0.36, 0, 1.3, 0.34, K.shade(P, 0.62), od('x'));
          for (const y of [0.26, 0.33, 0.4]) K.rect(1.86, y, 0, 1.0, 0.014, [0.42, 0.44, 0.47], od('x'));
          for (const sd of [-1, 1]) K.rect(1.84, 0.3, sd * 0.45, 0.14, 0.08, ST, od('y'));
          K.rect(1.94, 0.27, 0, 1.4, 0.1, ST, od('x'));
          K.rect(-1.72, 0.42, 0, 1.4, 0.3, K.shade(P, 0.62), od('-x')); K.rect(-1.9, 0.3, 0, 1.4, 0.1, ST, od('-x'));
          K.deli('akumulator', () => K.box(1.05, 0.4, 0.5, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => { K.cyl([1.15, 0.62, -0.48], [1.15, 0.76, -0.48], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)); });
          if (K.hi) { for (const sd of [-1, 1]) K.box(1.22, 0.5, sd * 0.6, 0.1, 0.28, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
            K.box(0.95, 0.64, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
          // ---- the engine (the inner block: seen once the bonnet is open or off): a transverse turbo four ahead of the front axle, its gearbox
        //      on the left end; the exhaust manifold and the turbo on the block's front face, the intake plenum on the bulkhead side, the
        //      charge pipe round the right end, the radiator and its fan behind the grille, the hoses, the bottles, the leads. The garage's
        //      hidden parts keep their places: the filter by the left wing, the turbo before the block, the battery, the unit on the bulkhead ----
        { const AL = [0.5, 0.51, 0.54], AL2 = [0.62, 0.63, 0.66], IR = [0.3, 0.3, 0.32], RU = [0.44, 0.31, 0.24], HO = [0.1, 0.1, 0.11], RD = [0.62, 0.12, 0.1], WH = [0.86, 0.86, 0.8];
          const bx = (x, y, z, l, h, w, c, ct, nb) => K.box(x, y, z, l, h, w, 0, c, ct || c, nb !== false, o), tb = (a, b, r, c, n) => K.bar(a, b, r, c, Object.assign({ n: n || 5 }, o));
          const cy = (a, b, r, c, n, cA, cB, r2) => K.cyl(a, b, r, c, Object.assign({ n, capA: cA || null, capB: cB || null }, r2 ? { r2 } : {}, o));
          bx(1.4, 0.27, -0.33, 0.26, 0.27, 0.26, AL, AL2);                                   // the gearbox (the block's left end)
          bx(1.4, 0.26, 0.09, 0.3, 0.34, 0.58, IR, IR); bx(1.4, 0.6, 0.09, 0.28, 0.1, 0.58, AL, AL2); bx(1.4, 0.7, 0.09, 0.2, 0.05, 0.54, RD, K.shade(RD, 1.2));   // the block, the head, the valve cover
          cy([1.4, 0.75, 0.3], [1.4, 0.775, 0.3], 0.03, HO, 6, null, [0.2, 0.2, 0.22]);          // the oil filler's cap
          for (let i = 0; i < 4; i++) { const z = -0.12 + i * 0.14;                           // the exhaust runners (forward and down to the collector), the intake runners (back to the plenum)
            tb([1.54, 0.65, z], [1.6, 0.58, 0.05 + (z - 0.09) * 0.35], 0.022, RU, 4); tb([1.26, 0.65, z], [1.17, 0.64, z], 0.024, AL2, 4); }
          bx(1.61, 0.52, 0.05, 0.05, 0.08, 0.2, RU, RU);                                     // the collector
          K.deli('turbo', () => { cy([1.66, 0.5, 0.0], [1.66, 0.5, 0.07], 0.06, RU, 5, RU, RU); cy([1.66, 0.5, 0.07], [1.66, 0.5, 0.13], 0.055, AL2, 5, null, AL); });   // the stock turbo: the turbine's and the compressor's housings
          tb([1.64, 0.46, 0.02], [1.6, 0.26, 0.04], 0.03, RU); tb([1.6, 0.26, 0.04], [1.27, 0.2, 0.04], 0.03, RU);   // the downpipe (under the block, to the tunnel)
          cy([1.15, 0.64, -0.14], [1.15, 0.64, 0.34], 0.045, AL2, 6, AL, AL); cy([1.15, 0.64, 0.34], [1.15, 0.64, 0.4], 0.035, AL, 6, null, IR);   // the plenum, the throttle body on its right end
          tb([1.15, 0.64, 0.4], [1.3, 0.62, 0.44], 0.028, AL2); tb([1.3, 0.62, 0.44], [1.6, 0.5, 0.44], 0.028, AL2); tb([1.6, 0.5, 0.44], [1.67, 0.48, 0.2], 0.028, AL2);   // the charge pipe (round the block's right end to the turbo)
          tb([1.47, 0.7, -0.22], [1.64, 0.53, -0.06], 0.03, HO);                              // the turbo's intake pipe (from the filter's duct)
          K.box(1.815, 0.3, 0, 0.04, 0.34, 0.68, 0, [0.16, 0.17, 0.19], IR, false, o); bx(1.815, 0.64, 0, 0.05, 0.035, 0.7, HO, [0.17, 0.17, 0.19]);   // the radiator's core and its top tank
          cy([1.776, 0.47, -0.19], [1.756, 0.47, -0.19], 0.13, HO, 8, null, [0.2, 0.2, 0.22]);   // its fan (behind the support panel)
          tb([1.8, 0.66, 0.3], [1.66, 0.69, 0.33], 0.02, HO); tb([1.66, 0.69, 0.33], [1.54, 0.67, 0.34], 0.02, HO);   // the top hose (to the thermostat housing on the head's right end)
          tb([1.79, 0.33, -0.27], [1.66, 0.33, -0.24], 0.02, HO); tb([1.66, 0.33, -0.24], [1.55, 0.38, -0.16], 0.02, HO);   // the bottom hose (to the water pump)
          bx(1.64, 0.5, 0.56, 0.12, 0.13, 0.1, WH, WH); cy([1.64, 0.63, 0.56], [1.64, 0.65, 0.56], 0.025, HO, 5, null, HO);   // the coolant's expansion tank
          bx(1.64, 0.46, -0.56, 0.12, 0.13, 0.1, WH, WH); cy([1.64, 0.59, -0.56], [1.64, 0.61, -0.56], 0.022, [0.15, 0.3, 0.7], 5, null, [0.15, 0.3, 0.7]);   // the washer bottle
          bx(1.1, 0.62, 0.3, 0.14, 0.06, 0.1, HO, [0.17, 0.17, 0.19]);                         // the fuse box
          tb([1.05, 0.58, 0.47], [1.1, 0.66, 0.34], 0.008, [0.7, 0.1, 0.08], 3); tb([1.05, 0.58, 0.55], [1.25, 0.45, 0.4], 0.008, HO, 3);   // the battery's leads (to the fuse box; to the block: the earth)
          cy([1.2, 0.42, 0.3], [1.2, 0.42, 0.4], 0.05, AL2, 6, AL, AL); cy([1.4, 0.34, 0.38], [1.4, 0.34, 0.41], 0.07, IR, 8, null, HO);   // the alternator, the crank pulley
          tb([1.555, 0.5, 0.3], [1.57, 0.74, 0.3], 0.005, AL2, 3); bx(1.57, 0.74, 0.3, 0.02, 0.012, 0.03, [0.9, 0.78, 0.15], null, true);   // the dipstick and its handle
          if (K.hi) {
            for (let i = 0; i < 4; i++) { const z = -0.12 + i * 0.14; bx(1.4, 0.75, z, 0.05, 0.03, 0.05, HO, [0.18, 0.18, 0.2]);   // the coils on the cover, their loom
              bx(1.17, 0.69, z, 0.03, 0.03, 0.02, [0.2, 0.2, 0.22], null); }                                                     // the injectors on the runners
            tb([1.34, 0.77, -0.14], [1.34, 0.77, 0.32], 0.008, HO, 3); tb([1.34, 0.77, 0.32], [1.12, 0.69, 0.3], 0.008, HO, 3);
            tb([1.4, 0.34, 0.415], [1.2, 0.42, 0.405], 0.012, HO, 3);                       // the belt
            tb([1.22, 0.78, -0.6], [1.22, 0.78, 0.6], 0.016, AL2, 5); for (const sd of [-1, 1]) bx(1.22, 0.78, sd * 0.6, 0.08, 0.012, 0.08, AL, AL2);   // the strut brace (a rally car's) and its feet
            bx(1.61, 0.6, 0.05, 0.07, 0.008, 0.24, AL2, AL2);                              // the manifold's heat shield
            for (const z of [-0.3, 0.3]) bx(1.815, 0.675, z, 0.02, 0.012, 0.03, AL, null); cy([1.815, 0.675, 0.22], [1.815, 0.695, 0.22], 0.02, AL2, 5, null, AL);   // the radiator's brackets, its cap
            tb([1.815, 0.69, 0.22], [1.66, 0.64, 0.5], 0.007, HO, 3);                        // the overflow hose (to the tank)
            for (const z of [-0.2, 0.36]) bx(1.4, 0.36, z + (z < 0 ? -0.29 : 0.07), 0.1, 0.05, 0.08, [0.2, 0.2, 0.22], null);   // the engine's mounts (to the rails)
            tb([0.95, 0.74, -0.24], [1.12, 0.7, -0.12], 0.007, HO, 3);                       // the brake servo's vacuum hose (to the plenum)
          } }
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
        // ---- Visoki (Nastavitve · Detajli avtov; the player's and the showroom's car on a computer): the small details. The handles'
        //      grips out of their recesses; the bonnet's shut lines and its pins; the tailgate's over the bumper; the plate framed, dark
        //      bars for its characters; an aerial on the roof's back; the driver at the wheel ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.36, 0.812, sd * (pr(-0.36, 'w') + 0.012), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) { DC.top([1.05, 1.92, 1.92, 1.05].map((x, i) => [x, sd * (pr(x, 'wt') - (i < 2 ? 0.012 : 0.02))]), D, 0.004);
            if (!hb) K.rect(1.86, L.topY(1.86, sd * 0.5) + 0.004, sd * 0.5, 0.045, 0.045, B, { dir: 'y', part: 'hood' }); }
          K.rect(-1.89, 0.6, 0, 1.2, 0.006, D, { dir: '-x', part: 'trunk' });
          K.rect(-1.8715, 0.74, 0, 0.44, 0.12, D, { dir: '-x', part: 'plate' }); for (let i = 0; i < 4; i++) K.rect(-1.8745, 0.74, (i - 1.5) * 0.09, 0.05, 0.05, [0.16, 0.17, 0.2], { dir: '-x', part: 'plate' });
        }
        // (the aerial on Visoki; the garage's on both, in the body: mounts.antena)
        K.part('body', () => K.deli('antena', () => { if (K.hi) { const y0 = L.topY(-1.1, 0.32); K.box(-1.1, y0 - 0.004, 0.32, 0.04, 0.02, 0.02, 0, B, null, false, { part: 'body' }); K.bar([-1.1, y0 + 0.012, 0.32], [-1.36, y0 + 0.26, 0.32], 0.0035, B, { n: 4, part: 'body' }); } }));
        if (K.hi) {
          K.driver(-0.42, 1.06, -0.36, { inner: true, r: 0.12, lean: 0.3, hands: [0.22, 0.88, 0.15], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a rally car's cabin, stripped (its own
        //      block, apart from the parts and their mounts): the bare floor and its tunnel, the dashboard with its dials and the switch
        //      panel, the co-driver's trip meter and foot rest, the wheel, two buckets with their harnesses, the tall gear lever and the
        //      upright hand brake, the pedals, the extinguisher, the doors' flat cards; then the roll cage, the transverse four in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.27, 0.27, 0.28], SEAT = [0.14, 0.14, 0.155], SEAT2 = [0.22, 0.23, 0.26];
          const FL = [0.42, 0.43, 0.46], ALU = [0.7, 0.71, 0.74], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], RED = [0.78, 0.12, 0.09], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // the bare floor (painted sheet, no carpet), the tunnel up the middle, the co-driver's foot rest
          K.face([[-1.6, 0.25, 0.7], [0.8, 0.25, 0.7], [0.8, 0.25, -0.7], [-1.6, 0.25, -0.7]], FL, IN);
          K.box(0.0, 0.25, 0, 1.5, 0.09, 0.2, 0, FL, FL, true, IN);
          const DZ = -0.36;
          F([[0.5, 0.27, 0.14], [0.5, 0.27, 0.6], [0.72, 0.4, 0.6], [0.72, 0.4, 0.14]], ALU, [-0.5, 0.85, 0], IN);
          // the dashboard: one skin across under the cowl's top, its face upright; a low pod over the dials on the driver's side (left: the
          // rev counter large in the middle, a smaller dial each side; their rims, the scales' ticks, the needles)
          const prof = (z) => [[0.78, 0.8], [0.5, 0.8], [0.45, 0.78], [0.45, 0.6], [0.5, 0.56], [0.78, 0.58]].map(([x, y]) => [x, y, z]);
          K.skin([-0.72, -0.14, 0.14, 0.72].map(prof), (k, e) => e === 2 ? PL2 : PL, PL, PL, IN);
          K.box(0.5, 0.8, DZ, 0.14, 0.035, 0.36, 0, PL, PL2, true, IN);
          for (const [dz, r] of [[-0.12, 0.034], [0, 0.054], [0.12, 0.034]]) { const z = DZ + dz, y = dz ? 0.705 : 0.715;
            K.discX(0.448, y, z, r + 0.007, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.446, y, z, r, 8, dz ? BLK : WH, -1, IN);
            for (let i = 0; i < (dz ? 3 : 5); i++) { const a = Math.PI * (1.25 - i * (dz ? 0.75 : 0.375)), c = Math.cos(a), sn = Math.sin(a);
              F([[0.4445, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4445, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4445, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4445, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], dz ? WH : BLK, BK, IN); }
            F([[0.444, y - 0.004, z - 0.003], [0.444, y + 0.004, z + 0.003], [0.444, y + r * 0.75, z + (dz > 0 ? -r * 0.3 : r * 0.45)]], RED, BK, IN); }
          // the switch panel in the middle: a plate with a row of toggles, three warning lamps over them, the red master switch; the
          // co-driver's trip meter on its bracket (two lit displays)
          F([[0.448, 0.61, -0.13], [0.448, 0.61, 0.13], [0.448, 0.775, 0.13], [0.448, 0.775, -0.13]], ALU, BK, IN);
          for (let i = 0; i < 4; i++) { const z = -0.09 + i * 0.06; K.bar([0.447, 0.668, z], [0.425, 0.684, z], 0.0045, WH, inn({ n: 3 })); }
          for (const [dz, col] of [[-0.07, RED], [0, [0.95, 0.75, 0.15]], [0.07, [0.25, 0.75, 0.3]]]) K.discX(0.4465, 0.74, dz, 0.011, 6, col, -1, IN);
          K.discX(0.4465, 0.632, 0.085, 0.017, 6, RED, -1, IN);
          K.box(0.42, 0.675, 0.4, 0.04, 0.085, 0.2, 0, PL2, PL2, true, IN);
          for (const y of [0.685, 0.724]) F([[0.399, y, 0.32], [0.399, y, 0.44], [0.399, y + 0.026, 0.44], [0.399, y + 0.026, 0.32]], [0.35, 0.75, 0.85], BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, upright as a rally car's), three spokes, the pad, the column
          { const C = [0.24, 0.87, DZ], ax = [0.894, -0.447], R = 0.16, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.07, 0.07, 0.075], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0.03), at(a, R - rr, 0), 0.011, ALU, inn());
            K.cyl(at(0, 0, 0.0), at(0, 0, 0.04), 0.05, PL, inn({ n: 6, capA: PL2 }));
            K.cyl(at(0, 0, 0.04), [0.46, 0.76, DZ], 0.026, PL, inn()); }
          // the buckets: a deep shell each on its frame (the cushion between high sides, the back with its shoulder wings, the head
          // rest), the harness's two red straps over the shoulders and the lap belt
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.36;
            K.box(x0, 0.25, z, 0.34, 0.1, 0.3, 0, PL3, PL3, true, IN);
            K.box(x0, 0.35, z, 0.46, 0.1, 0.36, 0, SEAT, SEAT2, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 + 0.01, 0.4, z + s2 * 0.2, 0.46, 0.13, 0.05, 0, SEAT, SEAT, true, IN);
            K.plate([[x0 - 0.22, 0.44, z - 0.18], [x0 - 0.22, 0.44, z + 0.18], [x0 - 0.36, 1.0, z + 0.17], [x0 - 0.36, 1.0, z - 0.17]], 0.07, SEAT2, IN);
            for (const s2 of [-1, 1]) { K.plate([[x0 - 0.15, 0.5, z + s2 * 0.2], [x0 - 0.25, 0.5, z + s2 * 0.2], [x0 - 0.38, 0.98, z + s2 * 0.21], [x0 - 0.26, 0.9, z + s2 * 0.21]], 0.05, SEAT, IN); }
            K.plate([[x0 - 0.36, 0.99, z - 0.13], [x0 - 0.36, 0.99, z + 0.13], [x0 - 0.385, 1.16, z + 0.12], [x0 - 0.385, 1.16, z - 0.12]], 0.06, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            for (const s2 of [-1, 1]) K.bar([x0 - 0.33, 0.99, z + s2 * 0.075], [x0 - 0.12, 0.5, z + s2 * 0.05], 0.014, RED, inn({ n: 3 }));
            K.bar([x0 - 0.1, 0.47, z - 0.17], [x0 - 0.1, 0.47, z + 0.17], 0.014, RED, inn({ n: 3 })); }
          // between the seats: the tall gear lever by the wheel (its boot, the knob), the upright hand brake with its red grip; the
          // extinguisher lying across behind the seats, its nozzle
          K.cyl([0.1, 0.34, 0], [0.1, 0.39, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.1, 0.37, 0], [0.04, 0.72, -0.05], 0.009, ALU, inn());
          K.box(0.036, 0.715, -0.052, 0.045, 0.045, 0.045, 0, BLK, WH, true, IN);
          K.bar([-0.1, 0.36, 0.04], [-0.17, 0.66, 0.04], 0.011, ALU, inn());
          K.bar([-0.155, 0.6, 0.04], [-0.178, 0.7, 0.04], 0.018, RED, inn({ n: 5 }));
          K.cyl([-0.98, 0.31, -0.2], [-0.98, 0.31, 0.16], 0.06, RED, inn({ n: 6 }));
          K.bar([-0.98, 0.31, 0.16], [-0.98, 0.31, 0.23], 0.022, PL, inn({ n: 3 }));
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) F([[0.66, 0.31, DZ + dz - 0.03], [0.66, 0.31, DZ + dz + 0.03], [0.69, 0.4, DZ + dz + 0.03], [0.69, 0.4, DZ + dz - 0.03]], ALU, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a flat panel, its kick strip, the red pull strap, the release, the net pocket
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.78, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.145, 0.6, z, 1.2, 0.5, PL3, Object.assign({ dir }, oo));
            K.rect(0.145, 0.41, z - sd * 0.002, 1.2, 0.12, PL, Object.assign({ dir }, oo));
            K.rect(0.1, 0.63, z - sd * 0.003, 0.5, 0.16, [0.06, 0.06, 0.065], Object.assign({ dir }, oo));
            K.box(0.05, 0.775, z - sd * 0.012, 0.3, 0.022, 0.012, 0, RED, RED, true, oo);
            K.rect(0.5, 0.78, z - sd * 0.003, 0.09, 0.03, ALU, Object.assign({ dir }, oo)); } }
        const CG = [0.78, 0.79, 0.82], cy = 1.3;
        K.cage([[[-0.8, 0.3, -0.6], [-0.8, cy, -0.5]], [[-0.8, 0.3, 0.6], [-0.8, cy, 0.5]], [[-0.8, cy, -0.5], [-0.8, cy, 0.5]], [[-0.8, 0.3, -0.6], [-0.8, cy, 0.5]],
          [[0.62, 0.62, -0.62], [0.2, cy, -0.46]], [[0.62, 0.62, 0.62], [0.2, cy, 0.46]], [[0.2, cy, -0.46], [-0.8, cy, -0.5]], [[0.2, cy, 0.46], [-0.8, cy, 0.5]],
          [[-0.8, 0.4, -0.66], [0.6, 0.4, -0.66]], [[-0.8, 0.4, 0.66], [0.6, 0.4, 0.66]], [[-0.8, cy, -0.5], [-1.6, 0.6, -0.6]], [[-0.8, cy, 0.5], [-1.6, 0.6, 0.6]]], 0.022, CG, { n: 4, noCrush: true, noDent: true });
        K.engine(1.35, 0.3, 0, { l: 0.5, w: 0.62, h: 0.42 });
        K.tyre(-1.3, 0.37, 0, { axis: 'y', w: 0.2, inner: true, part: 'body' });   // the spare wheel lying in the boot
      },
    },
  });
})();
