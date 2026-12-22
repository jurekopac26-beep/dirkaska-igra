/* Vehicle 'kozorog' — KOZOROG TC: a touring car (TCR-style front-drive saloon racer). Signature features: 1) very wide bolted-on arches
   over a road saloon body, 2) a deep front splitter, 3) a rear wing on the boot, 4) a roof-mounted fin and a rain light, 5) centre-lock
   race wheels. L 4.40 W 1.95 H 1.38, wheelbase 2.65, overhangs F 0.90 R 0.85 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in each side's black face across the nose (the face 0.9 its size: the black a frame round it; u out from the
  // car's middle, v up; metres round z 0.58, y 0.61): every option takes this outline
  const BAND = [[-0.198, -0.034], [0.198, -0.043], [0.18, 0.027], [-0.18, 0.045]];
  VEHICLE_DEFS.push({
    id: 'kozorog', name: 'KOZOROG TC', cat: 'dirkalni', ord: 1, drive: 'FF',
    desc: 'Turistični dirkalnik: široki blatniki, spojler spredaj in krilo zadaj.',
    phys: { mass: 1180, a: 1.3, b: 1.35, kI: 1.2, kw: 260, redline: 8500, idle: 1000, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 5.39, rw: 0.33, cDrag: 0.4, len: 4.4, wid: 1.95, steerMax: 0.6,
      tracK: 1.15, brakeK: 1.1, spinK: 0.3, aero: 0.00004, loose: 0.8 },
    arc: { amax: 1.86, kv: 2.4, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1.1, w: 1, tv: 0.85 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight; its own turn, w, tv)
    stats: { power: 7, grip: 10, weight: 7, drift: 3 },
    price: 55000, pk: 'ppo', field: ['kozorog'],
    snd: { kind: 'i4', hz: 1.2, turbo: 0.8, loud: 1.1 },
    expect: { t100: [2.61, 3.06], vmax: [225, 239], latG: [2.45, 2.55], d100: [20.9, 23.1] },
    partNames: { splitter: 'front splitter', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wiper' },
    parts: { set: 'race', ht: 1.38, y0: 0.12,
      over: {
        bumperF: { df: 0 },
        trunk: { lx: -0.82, y: 1.0 },   // (the boot lid behind the rear glass, where the look has it)
        wing: { h: 0.11 },              // (the wing with its stands and endplates lies 0.31 m tall on the road)
      },
      extra: {
        splitter: { z: 0, th: 0.45, m: 3, rW: 0.4, h: 0.04, lx: 1, lz: 0, f: 0.02, df: 0.3 },
        // (as KOLIBRI's: each slim head lamp with its black face a part of its own, a hit on its corner knocks it out; the tail lamps with
        // their black surrounds likewise (the rain light on the fin is the right one's half of the tail mesh: it goes dark with it); the wiper)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.99, lz: -0.6, y: 0.61 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.99, lz: 0.6, y: 0.61 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.99, lz: -0.62, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.99, lz: 0.62, y: 0.86 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.35, lz: -0.1, y: 0.93 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid, in the wing's part (in place of the wing on its two
    // stands); the head lamps in the black faces across the nose (every option in their outline, BAND, the face round it), in the lamps'
    // parts; the rims
    mounts: {
      krilo: { x: -2.02, w: 0.74, part: 'wing', front: -1.55 },
      zarometi: { x: 2.17, y0: 0.61, lean: 0, zc: 0.58, yc: 0.61, s: 0.3, hosts: ['headL', 'headR'], shape: BAND, bulge: 0, ringW: 0.006 },
      platisca: {},
      // (sklop 2 · spredaj) the kit round the nose and the tail (in place of the splitter: the options without a front piece keep it), the
      // bonnet's top (in place of its vent), the grille in the bumper's mouth (in place of its slats), the indicators (none stock) at the
      // bumper's corners, behind the front wheels and in the tail's face; the rally lamps in the brake ducts, on the black band, in the
      // mouth, at the roof's front edge, a pod on the nose
      aero: { xf: 2.17, xr: -2.17, w: 0.87, yf: 0.135, yr: 0.28, sill: [-0.95, 0.85], ws: 0.975, ys: 0.08, lipF: [2.06, 0.075, 0.36, 0.022, 1.86], exh: [0.62, 0.05], partF: 'splitter', partR: 'bumperR' },
      hauba: { x0: 0.92, x1: 2.0, w: 0.55, rel: true },
      maska: { x: 2.173, y0: 0.32, lean: 0, yc: 0.32, w: 0.74, h: 0.2, part: 'bumperF' },
      zmigavci: { front: { x: 2.173, y: 0.47, z: 0.62, w: 0.06, h: 0.025, part: 'bumperF' }, side: { x: 1.0, y: 0.68, z: 0.975, host: 'body' },
        rear: { x: -2.173, y: 0.68, z: 0.6, part: 'body' } },
      relijske_luci: { bumper: [2.173, 0.32, 0.62], nose: [2.15, 0.66], intake: [2.173, 0.32, 0.74, 0.2], roof: [-0.1, 0.6], pod: [2.12, 0.66, 0.7, 0.6], foot: 0.3, part: 'bumperF' },
      // (sklop 2 · zadaj) the tail lamps in the place of the stock ones in their black surrounds; the exhaust in place of the stock tip
      // (left); the tow points in place of the red straps; the flaps behind the wheels (no boot lid's kit: the wing's stands on it)
      zadnje_luci: { x: -2.152, zc: 0.6, yc: 0.86, w: 0.14, h: 0.3, s: 0.6, shape: [[-0.2, -0.04], [-0.2, 0.04], [0.2, 0.04], [0.2, -0.04]], hosts: ['tailL', 'tailR'] },
      auspuh: { x: -2.2, y: 0.2, z: 0.62, r: 0.05, len: 0.2, part: 'body', drum: 0.15, pipe: 0.16 },
      vlecne_kljuke: { f: [2.174, 0.47, 0.3], r: [-2.175, 0.47, -0.38] },
      lovilci_blata: { x: [0.88, -1.78], z: [0.9, 0.975], y: [0.4, 0.1], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (sklop 2 · streha) no sunroof or roof scoop (the roof carries the number and the fin); the aerials beside the fin in place of the
      // stock whip, the louvres on the rear glass
      antena: { x: -0.8, z: 0.3, fin: [-0.72, 0.45], front: [-0.45, 0.55], whip: -0.35 },
      zaluzije: { x0: -1.5, y0: 1.015, x1: -1.05, y1: 1.29, w: 0.55, part: 'body' },
      // (sklop 2 · bok) the mirrors, the front doors (no glass of the garage's: the stock ones' in the loft), the brakes, the centre lock
      ogledala: { x: 0.6, y: 1.0, z: 0.965, w: 0.1, h: 0.07, d: 0.11 },
      vrata: { x: [-0.25, 0.78], y: [0.3, 0.86], handle: [-0.12, 0.83, 0.915, 0.14, 0.025], win: null },
      zavore: { s: 1 }, matice: { lock: true },
      // (sklop 3 · barve) the stripes over the boot lid and the bonnet beside the vent; the decals on the doors ahead of the number, on the
      // front wings and the rear quarters (under the shoulder band), on the bonnet ahead of the vent; the sun strip in place of the stock
      // one; the fuel cap in place of the filler on the right rear quarter; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.45], x: [[-1.95, -1.55], [0.95, 2.0]], fit: true },
      nalepke: { side: [[0.45, 0.75], [0.95, 1.8], [-1.45, -1.0]], y: [0.35, 0.74], hood: { x: [1.0, 1.4], z: [0.3, 0.55] } },
      soncni_pas: { x: [0, 0.11] }, zamasek: { x: -1.55, y: 0.83, z: 0.977, r: 0.055 },
      celjusti: { r: [0.1, 0.18], a: [70, 125] },
      // (sklop 3 · skriti deli) the transverse four: the filter on the engine's side in place of the stock drum, the battery ahead of the right strut's top in place of the stock one, the turbo
      // on the engine's front, the control box on its top; the struts at the wheels, the bars on the floor
      filter_zraka: { x: 1.3, y: 0.55, z: -0.4 }, akumulator: { x: 1.35, y: 0.45, z: 0.55, back: true }, turbo: { x: 1.75, y: 0.35, z: 0.1 }, cip: { x: 1.45, y: 0.7, z: 0.15 },
      vzmeti: { in: 0.17, top: 0.75 }, amortizerji: { in: 0.17, top: 0.72 }, stabilizatorji: { in: 0.17, floor: 0.13 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): a compact four-door saloon on one loft, its front wings and rear quarters
    // pushed out over the wheels (the doors keep the road car's width: steps in the loft, a black vent behind each front wheel, black
    // lips round the arches), black skirts between them; the deep splitter under the bumper's mouth, the wing on two stands on the boot
    // lid, the fin on the roof's back with the rain light at its foot; slick wheels with centre-lock nuts. The standard regions cut the
    // loft: the bonnet and the boot lid (their tops), the front wings (with the vents), the quarters (the rear door, its glass and the
    // flare), the front doors with their glass, the bumpers, the mirrors
    look: {
      budget: { inner: 2200 }, budgetHi: { inner: 3080 },   // (its engine bay: the turbo four with its parts, 1752 / Visoki 2425, and the underbody's parts for the garage's view from below, +410 / +622; its cabin: the dashboard with the display and the gauges, the wheel, the bucket, the pedal box, the doors' cards: the inner block over a car's 800 / 1200; drawn only once a door opens, a pane breaks or a part is off)
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, the driver, the tyres in 64)
      body: { len: 4.4, wid: 1.95,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.17, 0.9, 0.24, 0.84, 0.8, 0.975, 0.01, 'b', 0.1],      // the tail's face: the lamps along its top, the bumper under them
          [-1.97, 0.975, 0.17, 0.92, 0.84, 1.01, 0.02, 'b', 0.1],         // the boot lid's lip, the rear bumper's front edge (the flares' full
          [-1.5, 0.975, 0.15, 0.93, 0.82, 0.995, 0.03, 'gr', 0.1],        //   width from here to the rear door); the rear glass's base
          [-0.98, 0.975, 0.12, 0.93, 0.665, 1.298, 0.045, 'r', 0.1],      // the roof's back edge, the rear flare's front (the arch cuts it)
          [-0.88, 0.905, 0.12, 0.925, 0.668, 1.302, 0.045, 'r', 0.1],     // the rear door's rear edge: the saloon's own width
          [0.0, 0.905, 0.12, 0.9, 0.672, 1.315, 0.045, 'gf', 0.1],        // the windscreen's top
          [0.78, 0.905, 0.12, 0.87, 0.79, 0.905, 0.01, 'b', 0.1],         // the cowl: the windscreen's base, the front door's front edge
          [0.9, 0.975, 0.12, 0.865, 0.79, 0.9, 0, 'b', 0.1],              // the front wing's back (pushed out over the wheel; the vent before it)
          [1.85, 0.975, 0.15, 0.82, 0.78, 0.845, -0.01, 'b', 0.1],        // the front bumper's back edge
          [2.05, 0.955, 0.16, 0.73, 0.76, 0.78, 0.005, 'b', 0.11],        // the bonnet's leading edge
          [2.17, 0.88, 0.17, 0.62, 0.7, 0.7, 0.005, 'b', 0.11]],          // the nose: the lamps, the grilles
        eye: { x: -0.45, y: 1.1, style: 'closed' }, cage: true,          // (low in the bucket, the roll cage round the driver)
        engine: [1.45, 0.7], door: [0.78, -0.25], bumpF: 0.32, bumpR: 0.2, bumpY: [0.5, 0.58],   // (engine: the fire's seat, the valve cover's top)
        decalX: -0.3, decalY: 1.349, decalRz: 0.0148, decalS: 0.6 },    // (the start number on the roof's front half, 5 mm over it: the fin is behind it)
      wheels: { style: 'slick', w: 0.25, gap: 0.04, rim: [0.92, 0.92, 0.9], seg: 32, segHi: 64 },   // (white dishes, grey spokes, the red centre-lock nut: not the GT racer's dark ones)
      // the lids take their tops only (the nose's and the tail's sloping corners stay with the body); the sill under the rear door stays too
      regions: (std) => [{ part: 'body', x: [-0.98, -0.25], bands: ['tuck'], y: [-1, 0.2] }]
        .concat(std.map(r => r.part === 'hood' || r.part === 'trunk' ? Object.assign({}, r, { bands: ['edge', 'crown'] }) : r)),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.06, 0.06, 0.065], CF = [0.045, 0.045, 0.05], RD = [0.86, 0.12, 0.08], SH = K.shade(P, 0.45);
        const dirZ = (sd) => sd < 0 ? '-z' : 'z', LR = (n, sd) => n + (sd < 0 ? 'L' : 'R'), XC = -0.88, XB = -0.25, XA = 0.78;
        const face = (pts, col, nr, o) => {   // a flat polygon turned to face nr (its points in either order)
          const a = pts[0], u = [0, 1, 2].map(i => pts[1][i] - a[i]), v = [0, 1, 2].map(i => pts[2][i] - a[i]);
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          K.face(n[0] * nr[0] + n[1] * nr[1] + n[2] * nr[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: the paint, the glass (the windscreen, the side windows to the C-pillar, the rear glass); the sills black between the
        //      arches (the skirts), the arches' ledges black, the vent behind each front wheel black ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > -0.98 && at.x < 0.92 ? CF : D;
          if (at.x > XA && at.x < 0.9 && (e === 1 || e === 7)) return B;
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'r') return (e === 2 || e === 6) && at.x > XC ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } }, glassBend: [20, 38] });
        const DL = L.decal;
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl (the slab's sharp
        //      edge catches the light round) ----
        for (const sd of [-1, 1]) {
          const path = [-0.98, 0.0, 0.78].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        // the glass's black frames (along the belt, under the roof's edge, the B-pillar); the A-pillars in the paint (four pieces: the
        // pillar keeps its width down to the cowl)
        DL.band([[XC, 0], [XA, 0], [XA, 0.07], [XC, 0.07]], B, null, 0.006);
        DL.band([[XC, 0.9], [0, 0.9], [0, 1], [XC, 1]], B, null, 0.006);
        DL.band([[-0.31, 0], [-0.2, 0], [-0.2, 1], [-0.31, 1]], B, null, 0.008);
        for (const q of [[0, 0.831, 0.3, 0.74], [0.3, 0.74, 0.5, 0.59], [0.5, 0.59, 0.64, 0.32], [0.64, 0.32, XA, 0]]) DL.band([[q[0], q[1]], [q[2], q[3]], [q[2], 1], [q[0], 1]], P, null, 0.008);
        // the shut lines: the doors' (the B-pillar's foot, the rear door's back)
        for (const x of [XB, XC + 0.012]) DL.side([[x - 0.006, 0.2], [x + 0.006, 0.2], [x + 0.006, 0.95], [x - 0.006, 0.95]], SH, null, 0.008);
        // the sun strip over the windscreen (the stripe colour; split at the crown's edges: a flat piece would sink under the crest)
        K.deli('soncni_pas', () => { for (const [z0, z1] of [[-0.66, -0.255], [-0.255, 0.255], [0.255, 0.66]]) DL.top([[0, z0], [0.11, z0], [0.11, z1], [0, z1]], S, 0.006); });   // (the garage's in its place: mounts.soncni_pas)
        // the bonnet's vent (the radiator's outlet)
        K.part('hood', () => K.deli('hauba', () => DL.top([[1.42, -0.28], [1.72, -0.28], [1.72, 0.28], [1.42, 0.28]], D, 0.006)));   // (the garage's bonnet in its place: mounts.hauba)
        // ---- the livery: a band of the stripe colour along the shoulders, nose to tail, widening to the back (flat pieces on the flat
        //      sides, each in its panel's part); the numbers on the front doors; the door handles ----
        for (const sd of [-1, 1]) {
          const band = (x0, x1, z0, z1, a0, a1, b0, b1, part) => face([[x0, a0, sd * z0], [x1, a1, sd * z1], [x1, b1, sd * z1], [x0, b0, sd * z0]], S, [0, 0, sd], { part });
          band(1.85, 0.9, 0.981, 0.981, 0.765, 0.775, 0.79, 0.805, LR('fender', sd));
          band(XA, XB, 0.911, 0.911, 0.775, 0.782, 0.805, 0.822, LR('door', sd));
          band(XB, XC, 0.911, 0.911, 0.782, 0.786, 0.822, 0.845, LR('quarter', sd));
          band(-0.98, -1.97, 0.981, 0.981, 0.787, 0.795, 0.85, 0.91, LR('quarter', sd));
          band(-1.97, -2.165, 0.981, 0.906, 0.795, 0.797, 0.91, 0.835, 'body');
          K.number(0.27, 0.52, sd * 0.912, 0.3, { dir: dirZ(sd), host: LR('door', sd) });
          for (const x of [-0.12, -0.74]) K.rect(x, 0.83, sd * 0.915, 0.14, 0.025, B, { dir: dirZ(sd) });
        }
        // ---- the skirts between the arches (black, out to the flares' width), the black lips round the arches ----
        for (const sd of [-1, 1]) K.box(-0.02, 0.08, sd * 0.94, 1.86, 0.14, 0.07, 0, CF);
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.37, 0.42, sd * 0.955, sd * 0.99, B, { n: 6 });
        // the louvres on the front wings' tops behind the wheels (black slots on the shelf between the side and the bonnet's edge)
        const shelf = (x, u, sd) => { const yb = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt'), w = L.prop(x, 'w'), wt = L.prop(x, 'wt'), dy = yt - yb, dz = wt - w, l = Math.hypot(dy, dz);
          return [x, yb + dy * u - dz / l * 0.006, sd * (w + dz * u + dy / l * 0.006)]; };   // (u 0 at the belt, 1 at the bonnet's edge; 6 mm off it)
        for (const sd of [-1, 1]) for (const x of [0.97, 1.07, 1.17]) face([shelf(x, 0.2, sd), shelf(x + 0.05, 0.2, sd), shelf(x + 0.05, 0.85, sd), shelf(x, 0.85, sd)], B, [0, 1, 0], { part: LR('fender', sd) });
        // the vent behind each front wheel: slats across it (in the paint, 4 mm off the black)
        for (const sd of [-1, 1]) for (const y of [0.36, 0.48, 0.6, 0.72]) {
          const n = [-0.07 * 0.004 / 0.139, 0, sd * 0.12 * 0.004 / 0.139], q = (x, yy, z) => [x + n[0], yy, sd * z + n[2]];
          face([q(0.78, y, 0.905), q(0.9, y, 0.975), q(0.9, y + 0.03, 0.975), q(0.78, y + 0.03, 0.905)], P, [-0.07, 0, sd * 0.12], { part: LR('fender', sd) }); }
        // the bonnet's pins (its front corners)
        for (const sd of [-1, 1]) K.rect(1.9, L.prop(1.9, 'yt') + 0.004, sd * 0.62, 0.05, 0.05, B, { dir: 'y', part: 'hood' });
        // ---- the nose: a black band across it at the lamps' height (the slim lamps in it, the upper grille between them); the bumper's
        //      three mouths (the radiator's in the middle, the brake ducts at the corners), the canards on its corners, the tow strap ----
        // (each lamp with its face a part of its own: headL, headR; the garage's in the face: K.deli, mounts.zarometi)
        for (const sd of [-1, 1]) face([[2.173, 0.572, sd * 0.36], [2.173, 0.562, sd * 0.8], [2.173, 0.64, sd * 0.78], [2.173, 0.66, sd * 0.38]], B, [1, 0, 0], { host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const h = { host: sd < 0 ? 'headL' : 'headR' };
          K.headLamp(2.176, 0.611, sd * 0.6, 0.03, { shape: 'rect', w: 0.3, h: 0.042, ring: null, host: h.host });
          // (a light guide over it: the day light, white; Visoki: in it two projectors, a reflector bowl round each bulb)
          if (K.hi) for (const dz of [-0.075, 0.075]) { K.discX(2.178, 0.611, sd * 0.6 + dz, 0.019, 8, [0.7, 0.72, 0.76], 1, h); K.discX(2.179, 0.611, sd * 0.6 + dz, 0.008, 6, [1, 0.99, 0.94], 1, h); }
          K.rect(2.177, 0.641, sd * 0.6, 0.29, 0.009, [0.94, 0.95, 0.98], h); } });
        K.rect(2.173, 0.615, 0, 0.74, 0.05, B, { part: 'body' });
        K.part('bumperF', () => {
          K.deli('maska', () => K.grille(2.173, 0.32, 0, 0.76, 0.22, { slats: 2 }));   // (the garage's grille in its place: mounts.maska)
          for (const sd of [-1, 1]) {
            face([[2.173, 0.2, sd * 0.46], [2.173, 0.2, sd * 0.8], [2.173, 0.4, sd * 0.74], [2.173, 0.43, sd * 0.5]], B, [1, 0, 0]);
            for (const [y, dy] of [[0.45, 0.035], [0.34, 0.025]]) face([[2.14, y, sd * (L.prop(2.14, 'w') - 0.01)], [1.96, y + dy, sd * (L.prop(1.96, 'w') - 0.01)], [1.98, y + dy, sd * (L.prop(1.98, 'w') + 0.05)], [2.13, y, sd * (L.prop(2.13, 'w') + 0.04)]], B, [0, 1, 0]);
          }
          K.box(2.02, 0.097, 0, 0.28, 0.075, 1.7, 0, CF);                       // the air dam down to the splitter
        });
        // ---- the splitter: a deep black plate under the mouth, out past the nose, its fences ----
        K.part('splitter', () => K.deli('aero', () => {   // (the garage's kit in its place: mounts.aero)
          K.box(2.06, 0.075, 0, 0.36, 0.022, 1.86, 0, CF);
          for (const sd of [-1, 1]) K.box(2.08, 0.097, sd * 0.92, 0.3, 0.06, 0.02, 0, CF);
        }));
        // ---- the tail: the slim lamps in black surrounds; the bumper's black lower half, the diffuser and its fins, the exhaust ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (each a part of its own: its surround, its lens' ribs)
          K.rect(-2.172, 0.86, sd * 0.6, 0.44, 0.11, B, { dir: '-x', host: tp }); }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR'; K.tailLamp(-2.174, 0.86, sd * 0.6, 0.4, 0.08, { host: tp });
          for (const y of [0.846, 0.874]) K.rect(-2.177, y, sd * 0.6, 0.38, 0.006, [0.3, 0.03, 0.03], { dir: '-x', host: tp }); } });   // (the lens' ribs; the garage's lamps in their place: mounts.zadnje_luci)
        K.rect(-2.172, 0.86, 0, 0.78, 0.06, B, { dir: '-x', part: 'body' });   // (a black band between them)
        K.rect(-2.172, 0.58, 0, 1.6, 0.012, SH, { dir: '-x', part: 'body' });   // (the bumper's shut line)
        K.part('bumperR', () => {
          K.rect(-2.173, 0.38, 0, 1.64, 0.22, CF, { dir: '-x' });
          K.box(-2.1, 0.1, 0, 0.2, 0.16, 1.5, 0, CF);                          // the diffuser
          for (const z of [-0.45, -0.15, 0.15, 0.45]) K.rect(-2.202, 0.18, z, 0.025, 0.16, D, { dir: '-x' });   // (its fins)
          for (const sd of [-1, 1]) K.rect(-2.174, 0.42, sd * 0.76, 0.1, 0.035, [0.6, 0.05, 0.04], { dir: '-x' });   // (the reflectors)
        });
        K.deli('vlecne_kljuke', () => {   // the tow straps (the garage's tow points in their place: mounts.vlecne_kljuke)
          K.part('bumperF', () => K.rect(2.174, 0.47, 0.3, 0.05, 0.08, RD)); K.part('bumperR', () => K.rect(-2.175, 0.47, -0.38, 0.05, 0.1, RD, { dir: '-x' })); });
        const exG = K.deli('auspuh', () => K.exhaust(-2.2, 0.2, 0.62, 0.05, 0.2, { part: 'body', n: 6 }));   // (the garage's in its place: mounts.auspuh; exG: its option, the underbody's stock silencer and pipe give way to it)
        // ---- the wing on the boot lid: one black plane on two stands, its endplates and the gurney along its trailing edge in the stripe colour ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-1.86, 1.2, -2.17, 1.24, 0.03, -0.84, 0.84, CF);
          K.box(-2.16, 1.255, 0, 0.018, 0.03, 1.68, 0, S);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.82, 1.12], [-2.19, 1.1], [-2.2, 1.31], [-1.9, 1.28]], sd * 0.855, 0.012, S);
            K.box(-1.98, 0.99, sd * 0.42, 0.18, 0.22, 0.025, 0, B);
          }
        }), { noCrush: true, noDent: true });
        // ---- the fin on the roof's back (never crushed out of shape: it goes down with the roof), the rain light at its foot ----
        // (in the stripe colour and 6 cm thick: it reads from the showroom's angles and edge-on from the chase camera)
        K.part('body', () => K.endplate([[-0.56, 1.347], [-0.985, 1.333], [-0.975, 1.44]], 0, 0.06, S), { noCrush: true, noDent: true });
        K.rect(-0.99, 1.36, 0, 0.14, 0.07, B, { dir: '-x', part: 'body' }); K.tailLamp(-0.992, 1.36, 0, 0.12, 0.05);
        // ---- the mirrors, the wiper ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.6, 1.0, sd * 0.965, { w: 0.1, h: 0.07, d: 0.11, col: S, crack: 1 }); });   // (crack: its glass breaks, it folds in: Razbijanje · nov način; the garage's: mounts.ogledala)
        K.part('body', () => K.deli('zaluzije', () => {}));   // (the garage's louvres on the rear glass: none stock)
        for (const id of ['zmigavci', 'relijske_luci', 'lovilci_blata', 'vrata', 'crte', 'nalepke', 'celjusti']) K.deli(id, () => {});   // (stock: none)
        K.bar([0.8, 0.915, -0.5], [0.74, 0.94, 0.3], 0.01, B, { n: 4, part: 'wiperFront' });
        // the dashboard's top up to the windscreen's base as the driver sees it (the outer shell: the cockpit draws no cabin): no seeing
        // under the bonnet through the car
        face([[0.42, 0.79, -0.84], [0.42, 0.79, 0.84], [0.79, 0.902, 0.84], [0.79, 0.902, -0.84]], D, [-0.3, 1, 0], { part: 'body' });
        // ---- hinges: the bonnet at the cowl, the boot lid at the rear glass, the doors at their front edges ----
        K.hinge('hood', [0.8, 0.905, -0.6], [0.8, 0.905, 0.6]);
        K.hinge('trunk', [-1.52, 1.0, -0.6], [-1.52, 1.0, 0.6]);
        for (const sd of [-1, 1]) K.hinge(LR('door', sd), [0.77, 0.3, sd * 0.9], [0.77, 0.86, sd * 0.9]);
        // ---- the underbody: a black floor pan under the whole car, narrowed between the wheels over the axles (no seeing the road
        //      through the car from a low angle or through an open door) ----
        { const A = K.arches, xs = [-2.0, A[1].x - A[1].half, A[1].x + A[1].half, A[0].x - A[0].half, A[0].x + A[0].half, 2.0], wn = K.hw - 0.17;
          K.part('body', () => { for (let i = 0; i < 5; i++) { const x0 = xs[i], x1 = xs[i + 1], y = Math.max(L.prop(x0, 'yb'), L.prop(x1, 'yb')) + 0.012, w = i % 2 ? wn : Math.min(L.prop(x0, 'w'), L.prop(x1, 'w')) - 0.05;
            face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); } }, { noCrush: true }); }
        // ---- the underbody's parts (the inner block; seen from below on the garage's lift): a front-drive touring racer's flat floor (the
        //      pan above, the outer shell's, as it was) and what hangs under it, 1-5 cm under the sills like the garage's silencer: the alloy
        //      guard under the engine and the gearbox back from the splitter, the front subframe's cross member and the lower arms to the
        //      hubs; the exhaust on from the downpipe: the catalyst, the pipe along the floor with its middle box, under the rear subframe
        //      into the silencer across under the tail and the stub to the tip (the garage's systems take the silencer's place, the ones
        //      with their own pipes the pipe's as well), on rubber hangers; the fuel cell's guard under the rear seat's place in two straps;
        //      the rear subframe, its lower arms and trailing links (no drive there); the air jacks' feet; the brake lines along the sills.
        //      The shafts and the gearbox with its differential are over the pan (the engine bay's). No springs, dampers or anti-roll bars
        //      here (the garage's own, clear of these). Visoki: the guard's slots and bolts, the flexible joint, the heat shield, clamps,
        //      the tie rods and toe links, the hoses, the fuel lines, the hand brake's cables, the floor's rails, the cell's ribs and drain ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), hi = K.hi, DN = [0, -1, 0];
          const ST = [0.2, 0.2, 0.22], ST2 = [0.33, 0.33, 0.36], AL = [0.6, 0.61, 0.64], AL2 = [0.46, 0.47, 0.5], EX = [0.44, 0.32, 0.24], SL = [0.5, 0.5, 0.52], TK = [0.3, 0.31, 0.33], CU = [0.5, 0.38, 0.22], RB = [0.07, 0.07, 0.08];
          const FY = 0.146, FR = 0.187, FL = [0.1, 0.1, 0.11], gp = exG === 6 || exG >= 9, nb = hi ? 5 : 4, nt = hi ? 4 : 3;   // (FY: the floor between the axles, FR: behind the rear seat's place; gp: a garage system with its own pipes forward; the bars' sides)
          const strap = (x0, x1, z0, z1, y, col) => face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, DN, o);   // (a flat strip seen from below)
          const run = (pts, r, col, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, col, ob(n)); };
          const hang = (x, y, z) => K.box(x, y, z, 0.02, FY - y, 0.03, 0, RB, null, true, o);   // (a rubber hanger up to the floor)
          // the floor itself, facing down under the cabin's and the boot's (the outer pan is up at the body's lower edge): full width between
          // the axles, narrowed between the wheels, a step up behind the rear seat's place
          strap(-0.95, 0.9, -0.84, 0.84, FY, FL); strap(0.9, 1.1, -0.6, 0.6, FY, FL); strap(-1.5, -0.95, -0.62, 0.62, FY, FL); strap(-2.0, -1.5, -0.62, 0.62, FR, FL);
          face([[-1.5, FY, -0.62], [-1.5, FR, -0.62], [-1.5, FR, 0.62], [-1.5, FY, 0.62]], FL, [1, 0, 0], o);
          // the guard: an alloy plate under the engine and the gearbox, from the splitter's back edge to the cross member
          K.box(1.47, 0.108, 0, 0.78, 0.012, 1.0, 0, AL, AL, false, o);
          if (hi) { for (const z of [-0.24, 0, 0.24]) strap(1.3, 1.66, z - 0.035, z + 0.035, 0.1075, AL2);
            for (const x of [1.12, 1.82]) for (const z of [-0.45, 0.45]) strap(x - 0.015, x + 0.015, z - 0.015, z + 0.015, 0.1075, ST); }
          // the front subframe's cross member behind it, the lower arms (two legs a side) to the hubs
          K.box(0.98, 0.1, 0, 0.08, 0.03, 0.9, 0, ST, null, false, o);
          for (const s of [-1, 1]) { K.bar([1.06, 0.118, s * 0.5], [1.3, 0.13, s * 0.7], 0.016, ST2, ob(nt)); K.bar([1.52, 0.118, s * 0.5], [1.3, 0.13, s * 0.7], 0.016, ST2, ob(nt));
            if (hi) { K.bar([0.98, 0.128, s * 0.45], [1.13, 0.14, s * 0.7], 0.009, ST2, ob(3)); K.bar([0.93, 0.13, s * 0.52], [1.2, 0.148, s * 0.69], 0.007, RB, ob(3)); } }   // (the tie rods, the brake hoses)
          // the exhaust: down from the downpipe behind the cross member, the catalyst, back along the floor (its middle box), under the
          // rear subframe, up into the silencer across under the tail, the stub to the tip
          K.bar([0.92, 0.15, 0.3], [0.8, 0.104, 0.3], 0.026, EX, ob(nb));
          if (hi) K.cyl([0.8, 0.104, 0.3], [0.68, 0.104, 0.3], 0.028, ST2, ob(6, { capA: null, capB: null }));   // (the flexible joint's braid)
          else K.bar([0.8, 0.104, 0.3], [0.68, 0.104, 0.3], 0.026, EX, ob(nb));
          K.cyl([0.68, 0.104, 0.3], [0.38, 0.104, 0.3], 0.028, EX, ob(hi ? 8 : 6));
          if (hi) strap(0.34, 0.72, 0.2, 0.4, FY - 0.0015, AL);   // (the heat shield on the floor over it)
          if (!gp) { run([[0.38, 0.105, 0.3], [-0.22, 0.105, 0.3]], 0.024, SL, nb);
            K.cyl([-0.22, 0.103, 0.3], [-0.6, 0.103, 0.3], 0.028, SL, ob(hi ? 8 : 6));
            run([[-0.6, 0.105, 0.3], [-0.75, 0.106, 0.3], [-1.3, 0.108, 0.27], [-1.5, 0.114, 0.22], [-1.64, 0.138, 0.18], [-1.89, 0.14, 0.15]], 0.024, SL, nb);
            hang(0.2, 0.118, 0.3); hang(-0.7, 0.118, 0.3);
            if (hi) for (const x of [0.36, -0.2, -0.62]) K.cyl([x, 0.105, 0.3], [x - 0.018, 0.105, 0.3], 0.03, ST, ob(6, { capA: null, capB: null })); }   // (its clamps)
          if (!exG) { K.cyl([-1.93, 0.137, 0.08], [-1.93, 0.137, 0.68], 0.048, SL, ob(hi ? 10 : 8));
            K.bar([-1.945, 0.15, 0.62], [-2.01, 0.2, 0.62], 0.036, SL, ob(nb));
            for (const z of [0.16, 0.6]) K.box(-1.87, 0.15, z, 0.02, 0.04, 0.03, 0, RB, null, true, o); }
          // the fuel cell's guard under the rear seat's place, ahead of the rear axle: an alloy tray in two steel straps
          K.box(-0.7, 0.1, -0.2, 0.4, 0.03, 0.7, 0, TK, null, false, o);
          for (const x of [-0.8, -0.6]) strap(x - 0.018, x + 0.018, -0.57, 0.17, 0.0995, ST2);
          if (hi) { for (const z of [-0.42, -0.2, 0.02]) strap(-0.88, -0.52, z - 0.012, z + 0.012, 0.0996, AL2);   // (its pressed ribs, the drain's plug)
            K.cyl([-0.7, 0.1, -0.31], [-0.7, 0.094, -0.31], 0.016, ST, ob(6, { capA: null })); }
          // the rear subframe's cross member up under the floor, the lower arms and the trailing links to the hubs
          K.box(-1.35, 0.118, 0, 0.07, 0.028, 0.7, 0, ST, null, false, o);
          for (const s of [-1, 1]) { K.bar([-1.35, 0.13, s * 0.35], [-1.35, 0.15, s * 0.68], 0.015, ST2, ob(nt)); K.bar([-0.97, 0.13, s * 0.6], [-1.33, 0.152, s * 0.68], 0.014, ST2, ob(nt));
            if (hi) K.bar([-1.47, 0.132, s * 0.35], [-1.42, 0.155, s * 0.68], 0.01, ST2, ob(3)); }   // (the toe links)
          // the air jacks' feet: two behind the front wheels, two behind the rear axle
          for (const s of [-1, 1]) { K.cyl([0.62, FY, s * 0.56], [0.62, 0.1, s * 0.56], 0.03, AL, ob(6, { capA: null, capB: AL2 }));
            K.cyl([-1.63, FR, s * 0.46], [-1.63, 0.125, s * 0.46], 0.03, AL, ob(6, { capA: null, capB: AL2 })); }
          // the brake lines along the sills to the rear wheels; Visoki: the fuel lines forward from the cell, the hand brake's cables, the floor's rails
          for (const s of [-1, 1]) { run([[0.85, 0.14, s * 0.64], [-0.92, 0.14, s * 0.64], [-1.2, 0.15, s * 0.64], [-1.33, 0.165, s * 0.69]], 0.005, CU, 3);
            if (hi) { run([[-0.3, 0.14, s * 0.05], [-0.94, 0.14, s * 0.6], [-1.25, 0.158, s * 0.66]], 0.005, RB, 3);
              strap(-0.9, 0.86, s * 0.44 - 0.03, s * 0.44 + 0.03, FY - 0.001, ST); } }
          if (hi) run([[-0.5, 0.139, -0.6], [0.4, 0.139, -0.6], [0.86, 0.139, -0.5]], 0.006, AL2, 3); }
        // ---- the front's structure behind the bumper (seen once it hangs or is off): the radiator support's panel across the nose, the
        //      radiator before it (fins across), the frame rails' ends with the steel crash bar on them; the tail's panel and its bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.93, 0.36, 0, 1.4, 0.36, K.shade(P, 0.62), od('x'));
          for (const y of [0.24, 0.3, 0.36]) K.rect(2.011, y, 0, 1.14, 0.014, [0.42, 0.44, 0.47], od('x'));   // (the radiator's fins, light on its dark core)
          for (const sd of [-1, 1]) K.rect(1.98, 0.3, sd * 0.45, 0.16, 0.08, ST, od('y'));
          K.box(2.08, 0.24, 0, 0.05, 0.1, 1.5, 0, ST, null, true, o);
          K.rect(-1.94, 0.42, 0, 1.5, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.08, 0.3, 0, 0.05, 0.1, 1.5, 0, ST, null, true, o); }
        // ---- Visoki (Nastavitve · Detajli avtov; the player's and the showroom's car on a computer): the small details. The handles'
        //      grips out of their recesses; the bonnet's and the boot lid's shut lines; the fuel filler on the right rear quarter; the
        //      window net in the driver's window; an aerial on the roof's back; the driver at the wheel ----
        if (K.hi) {
          for (const sd of [-1, 1]) for (const x of [-0.12, -0.74]) K.box(x, 0.822, sd * 0.922, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: x > -0.25 ? LR('door', sd) : LR('quarter', sd) });
          const shut = (xa, xb) => { for (const sd of [-1, 1]) DL.top([xa, xb, xb, xa].map((x, i) => [x, sd * (L.prop(x, 'wt') - (i < 2 ? 0.012 : 0.02))]), D, 0.004); };
          shut(0.92, 2.03); shut(-1.96, -1.52);   // (the bonnet's and the boot lid's: along their edges)
          K.deli('zamasek', () => face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.55 + Math.cos(i * Math.PI / 4) * 0.055, 0.83 + Math.sin(i * Math.PI / 4) * 0.055, 0.987]), K.shade(P, 0.7), [0, 0, 1], { part: LR('quarter', 1) }));   // (the garage's cap in its place: mounts.zamasek)
          for (const u of [0.25, 0.5, 0.75]) DL.band([[-0.2, u - 0.012], [0.45, u - 0.012], [0.45, u + 0.012], [-0.2, u + 0.012]], B, [-1], 0.01, { host: 'doorL' });
          for (const x of [-0.05, 0.12, 0.29]) DL.band([[x - 0.012, 0.05], [x + 0.012, 0.05], [x + 0.012, 0.95], [x - 0.012, 0.95]], B, [-1], 0.01, { host: 'doorL' });
          K.part('body', () => K.deli('antena', () => { const y0 = L.topY(-0.8, 0.3); K.box(-0.8, y0 - 0.004, 0.3, 0.04, 0.02, 0.02, 0, B, null, false, { part: 'body' }); K.bar([-0.8, y0 + 0.012, 0.3], [-1.1, y0 + 0.28, 0.3], 0.0035, B, { n: 4, part: 'body' }); }));   // (the garage's aerials in its place: mounts.antena)
          K.driver(-0.5, 1.03, -0.3, { inner: true, r: 0.12, lean: 0.35, hands: [0.18, 0.86, 0.15], feet: [0.55, 0.22, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        } else { K.deli('zamasek', () => {}); K.part('body', () => K.deli('antena', () => {})); }   // (Normalni: no stock filler or aerial; the garage's in their place)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a stripped racing cabin. The painted
        //      floor and the tunnel, the flocked dashboard with the display and the shift lights, two gauges and the switch panel, the
        //      wheel, the bucket seat with its harness, the pedal box, the sequential lever and the hand brake, the doors' flat cards,
        //      the extinguisher, the roll cage; the transverse four in the bay ----
        { const IN = { inner: true, part: 'body' }, FL = [0.6, 0.61, 0.63], FLK = [0.24, 0.24, 0.26], AL = [0.62, 0.63, 0.66], PN = [0.15, 0.15, 0.16], BLK = [0.04, 0.04, 0.045];
          const SHL = [0.1, 0.1, 0.11], CL = [0.13, 0.23, 0.52], HR = [0.8, 0.12, 0.08], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.3;
          // the floor (the shell's light paint), the firewall, the tunnel, the driver's foot plate
          K.face([[-1.5, 0.16, 0.86], [0.78, 0.16, 0.86], [0.78, 0.16, -0.86], [-1.5, 0.16, -0.86]], FL, IN);
          face([[0.78, 0.16, -0.86], [0.78, 0.16, 0.86], [0.78, 0.6, 0.86], [0.78, 0.6, -0.86]], K.shade(FL, 0.8), BK, IN);
          K.box(-0.2, 0.16, 0, 1.9, 0.12, 0.2, 0, K.shade(FL, 0.86), FL, true, IN);
          K.face([[0.1, 0.164, DZ - 0.24], [0.56, 0.164, DZ - 0.24], [0.56, 0.164, DZ + 0.18], [0.1, 0.164, DZ + 0.18]], AL, IN);
          // the dashboard: one flocked skin across, under the cowl's top; the display on the column's side with the shift lights over it,
          // two gauges (rims, ticks, needles), the switch panel (toggles, the red master switch, the start button)
          const prof = (z) => [[0.79, 0.895], [0.5, 0.805], [0.42, 0.783], [0.4, 0.74], [0.4, 0.6], [0.6, 0.56], [0.78, 0.6]].map(([x, y]) => [x, y, z]);
          K.skin([-0.82, -0.3, 0.3, 0.82].map(prof), (k, e) => e === 3 ? PN : FLK, FLK, FLK, IN);
          K.box(0.43, 0.782, DZ, 0.07, 0.1, 0.22, 0, FLK, FLK, true, IN);
          face([[0.394, 0.792, DZ - 0.095], [0.394, 0.792, DZ + 0.095], [0.394, 0.862, DZ + 0.095], [0.394, 0.862, DZ - 0.095]], BLK, BK, IN);
          face([[0.393, 0.8, DZ - 0.08], [0.393, 0.8, DZ + 0.02], [0.393, 0.83, DZ + 0.02], [0.393, 0.83, DZ - 0.08]], [0.2, 0.75, 0.9], BK, IN);
          face([[0.393, 0.8, DZ + 0.035], [0.393, 0.8, DZ + 0.08], [0.393, 0.83, DZ + 0.08], [0.393, 0.83, DZ + 0.035]], [0.95, 0.6, 0.12], BK, IN);
          [[0.2, 0.85, 0.25], [0.2, 0.85, 0.25], [0.95, 0.8, 0.15], [0.95, 0.8, 0.15], [0.9, 0.15, 0.1]].forEach((c, i) => { const z = DZ - 0.066 + i * 0.033;
            face([[0.393, 0.842, z - 0.011], [0.393, 0.842, z + 0.011], [0.393, 0.856, z + 0.011], [0.393, 0.856, z - 0.011]], c, BK, IN); });
          for (const z of [0.0, 0.11]) { const r = 0.04, y0 = 0.68;
            K.discX(0.398, y0, z, r + 0.007, 10, AL, -1, IN); K.discX(0.396, y0, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.3945, y0 + sn * r * 0.7, z + c * r * 0.7 - sn * 0.003], [0.3945, y0 + sn * r * 0.7, z + c * r * 0.7 + sn * 0.003], [0.3945, y0 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.3945, y0 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], [0.92, 0.92, 0.9], BK, IN); }
            face([[0.394, y0 - 0.004, z - 0.003], [0.394, y0 + 0.004, z + 0.003], [0.394, y0 + 0.03, z + (z ? 0.018 : -0.012)]], HR, BK, IN); }
          face([[0.398, 0.625, 0.19], [0.398, 0.625, 0.5], [0.398, 0.725, 0.5], [0.398, 0.725, 0.19]], AL, BK, IN);
          for (let i = 0; i < 5; i++) face([[0.3965, 0.68, 0.221 + i * 0.04], [0.3965, 0.68, 0.229 + i * 0.04], [0.388, 0.705, 0.229 + i * 0.04], [0.388, 0.705, 0.221 + i * 0.04]], [0.8, 0.8, 0.82], [-0.95, 0.3, 0], IN);
          for (let i = 0; i < 5; i++) face([[0.3965, 0.645, 0.215 + i * 0.04], [0.3965, 0.645, 0.235 + i * 0.04], [0.3965, 0.66, 0.235 + i * 0.04], [0.3965, 0.66, 0.215 + i * 0.04]], i % 2 ? [0.9, 0.7, 0.1] : [0.92, 0.92, 0.9], BK, IN);
          K.cyl([0.398, 0.675, 0.45], [0.375, 0.675, 0.45], 0.022, HR, inn({ n: 6 }));
          K.discX(0.396, 0.675, 0.4, 0.013, 6, [0.15, 0.6, 0.25], -1, IN);
          // the steering wheel: a round suede rim (a skin round the column's axis), three flat spokes, the hub, the column
          { const C = [0.21, 0.85, DZ], ax = [0.92, -0.39], R = 0.16, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.07, 0.07, 0.075], null, null, IN);
            face([at(Math.PI / 2 - 0.1, R + rr * 0.6, -rr), at(Math.PI / 2 + 0.1, R + rr * 0.6, -rr), at(Math.PI / 2 + 0.1, R - rr * 0.6, -rr), at(Math.PI / 2 - 0.1, R - rr * 0.6, -rr)], [0.95, 0.8, 0.15], [-ax[0], -ax[1], 0], IN);   // (the rim's top mark)
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, AL, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.048, PN, inn({ n: 8, capA: [0.22, 0.22, 0.24] }));
            K.cyl(at(0, 0, 0.02), [0.43, 0.757, DZ], 0.026, PN, inn({ n: 6 })); }
          // the bucket seat (left): a dark shell, the cloth's face, the thigh, the side and the head wings; no higher than the old
          // seat's back (the roof's room to cave in, crash.test.mjs); its mounts on the floor
          { const z = DZ, bx = (y) => -0.47 - (y - 0.38) * 0.303;   // (the back's plane: from the hips up to the helmet's back)
            K.box(-0.29, 0.16, z, 0.38, 0.065, 0.44, 0, AL, AL, true, IN);
            K.box(-0.28, 0.22, z, 0.46, 0.14, 0.36, 0, SHL, CL, true, IN);
            for (const s of [-1, 1]) K.box(-0.26, 0.3, z + s * 0.2, 0.5, 0.13, 0.05, 0, SHL, SHL, true, IN);
            K.plate([[bx(0.38), 0.38, z - 0.18], [bx(0.38), 0.38, z + 0.18], [bx(1.06), 1.06, z + 0.15], [bx(1.06), 1.06, z - 0.15]], 0.05, SHL, IN);
            face([[bx(0.42) + 0.028, 0.42, z - 0.15], [bx(0.42) + 0.028, 0.42, z + 0.15], [bx(0.98) + 0.028, 0.98, z + 0.12], [bx(0.98) + 0.028, 0.98, z - 0.12]], CL, [0.95, 0.3, 0], IN);
            for (const s of [-1, 1]) {
              K.plate([[bx(0.44) + 0.09, 0.44, z + s * 0.2], [bx(0.42), 0.42, z + s * 0.2], [bx(0.8), 0.8, z + s * 0.19], [bx(0.8) + 0.1, 0.8, z + s * 0.19]], 0.045, SHL, IN);
              K.plate([[bx(0.9) + 0.12, 0.9, z + s * 0.158], [bx(0.9), 0.9, z + s * 0.158], [bx(1.08), 1.08, z + s * 0.15], [bx(1.08) + 0.13, 1.08, z + s * 0.15]], 0.035, SHL, IN);
              // the harness: the shoulder straps over the back's top down to the floor behind; the seat empty (Normalni: no driver): the
              // straps down its face, the lap belt and the buckle
              K.bar([bx(1.0) - 0.02, 1.0, z + s * 0.065], [-1.12, 0.17, z + s * 0.065], 0.014, HR, inn({ n: 3 }));
              if (!K.hi) face([[bx(0.5) + 0.031, 0.5, z + s * 0.065 - 0.022], [bx(0.5) + 0.031, 0.5, z + s * 0.065 + 0.022], [bx(0.98) + 0.031, 0.98, z + s * 0.065 + 0.022], [bx(0.98) + 0.031, 0.98, z + s * 0.065 - 0.022]], HR, [0.95, 0.3, 0], IN);
            }
            if (!K.hi) { K.face([[-0.36, 0.364, z - 0.18], [-0.3, 0.364, z - 0.18], [-0.3, 0.364, z + 0.18], [-0.36, 0.364, z + 0.18]], HR, IN);
              K.box(-0.33, 0.364, z, 0.05, 0.012, 0.05, 0, AL, AL, true, IN); } }
          // the pedal box: three pedals on their arms (the clutch, the brake, the throttle), the dead pedal left of them
          K.box(0.69, 0.16, DZ + 0.01, 0.14, 0.07, 0.36, 0, AL, AL, true, IN);
          for (const [dz, w, h] of [[-0.11, 0.028, 0.07], [0, 0.036, 0.07], [0.1, 0.022, 0.12]]) { const z = DZ + dz;
            face([[0.585, 0.25, z - w], [0.585, 0.25, z + w], [0.61, 0.25 + h, z + w], [0.61, 0.25 + h, z - w]], AL, [-0.95, 0.3, 0], IN);
            K.bar([0.6, 0.28, z], [0.7, 0.22, z], 0.008, PN, inn({ n: 3 })); }
          face([[0.56, 0.18, DZ - 0.26], [0.56, 0.18, DZ - 0.17], [0.66, 0.36, DZ - 0.17], [0.66, 0.36, DZ - 0.26]], AL, [-0.85, 0.5, 0], IN);
          // on the tunnel: the sequential lever (its base, the tall lever, the knob), the upright hydraulic hand brake
          K.box(0.06, 0.28, 0, 0.16, 0.04, 0.1, 0, PN, PN, true, IN);
          K.bar([0.06, 0.32, 0], [0.0, 0.68, -0.03], 0.011, AL, inn());
          K.box(-0.004, 0.67, -0.03, 0.04, 0.045, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([-0.14, 0.28, 0.04], [-0.2, 0.62, 0.04], 0.011, AL, inn());
          K.cyl([-0.185, 0.535, 0.04], [-0.2, 0.62, 0.04], 0.017, HR, inn({ n: 5 }));
          // the passenger's side: the extinguisher in its cradle, the electrics' box on the floor before it
          K.cyl([-0.2, 0.24, 0.42], [0.22, 0.24, 0.42], 0.07, RD, inn({ n: 6 }));
          K.cyl([0.22, 0.24, 0.42], [0.28, 0.24, 0.42], 0.025, AL, inn({ n: 5 }));
          K.box(0.0, 0.16, 0.42, 0.04, 0.16, 0.17, 0, PN, PN, true, IN);
          K.box(0.56, 0.16, 0.45, 0.24, 0.09, 0.3, 0, PN, AL, true, IN);
          // the doors' cards (inside each door, going with it): a flat dark panel, a lighter plate in it, the red pull strap, the release
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.862, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.27, 0.57, z, 0.96, 0.5, PN, Object.assign({ dir }, oo));
            K.rect(0.2, 0.52, z - sd * 0.002, 0.62, 0.24, FLK, Object.assign({ dir }, oo));
            K.rect(0.6, 0.74, z - sd * 0.003, 0.08, 0.035, AL, Object.assign({ dir }, oo));
            K.bar([0.42, 0.7, z - sd * 0.004], [0.2, 0.68, z - sd * 0.03], 0.01, HR, { n: 3, inner: true, host });
            K.bar([0.2, 0.68, z - sd * 0.03], [-0.02, 0.7, z - sd * 0.004], 0.01, HR, { n: 3, inner: true, host }); } }
        const cg = [0.75, 0.76, 0.78];
        K.cage([
          [[-0.66, 0.16, -0.8], [-0.66, 1.22, -0.6]], [[-0.66, 0.16, 0.8], [-0.66, 1.22, 0.6]], [[-0.66, 1.22, -0.6], [-0.66, 1.22, 0.6]],
          [[0.62, 0.3, -0.8], [-0.05, 1.24, -0.6]], [[0.62, 0.3, 0.8], [-0.05, 1.24, 0.6]], [[-0.05, 1.24, -0.6], [-0.66, 1.22, -0.6]], [[-0.05, 1.24, 0.6], [-0.66, 1.22, 0.6]],
          [[0.5, 0.32, -0.82], [-0.64, 0.75, -0.82]], [[0.5, 0.75, -0.82], [-0.64, 0.32, -0.82]], [[0.5, 0.5, 0.82], [-0.64, 0.5, 0.82]],
          [[-0.66, 1.2, -0.55], [-1.6, 0.6, -0.6]], [[-0.66, 1.2, 0.55], [-1.6, 0.6, 0.6]], [[-0.66, 1.2, 0.55], [-0.66, 0.2, -0.75]],   // (the hoop's diagonal: down to the driver's side, behind the seat's hips, clear of its back)
        ], 0.022, cg, { n: 4 });
        // ---- under the bonnet (the inner block) ----
        // A front-drive touring racer's bay: the turbo four across the car (the iron block on its sump, the head, the red valve cover, the
        // timing cover on its right end), the gearbox with the bell housing on its left end and the shafts out to the wheels; the exhaust's
        // four runners off the head's front into the turbo, the downpipe under the car; the airbox over the gearbox, its pipe to the
        // compressor, the charge pipe up to the intercooler over the radiator and back along the right side into the throttle and the
        // plenum behind the head; the radiator behind the mouth with its tanks, the fan and both hoses; the header tank, the brake
        // fluid on its cylinder, the oil's catch can, the fuse box and the loom by the firewall; the frame rails, the strut tops and their
        // brace. The stock parts stand where the garage's hidden ones go and give way to them: the airbox (filter_zraka), the turbo with
        // its pipes (turbo), the battery (akumulator); the valve cover's top right half stays bare for the control box (cip). The fire's
        // seat: body.engine.
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x, o), IR = [0.3, 0.31, 0.33], AL = [0.62, 0.63, 0.66], AL2 = [0.46, 0.47, 0.5], RD = [0.6, 0.12, 0.1],
            HO = [0.07, 0.07, 0.075], SI = [0.12, 0.25, 0.55], EX = [0.5, 0.4, 0.33], HOT = [0.42, 0.24, 0.16], TK = [0.84, 0.85, 0.8], ST = [0.15, 0.15, 0.16], YE = [0.9, 0.82, 0.4], CZ = [-0.19, -0.05, 0.09, 0.23];
          K.box(1.45, 0.3, 0.02, 0.4, 0.24, 0.56, 0, IR, null, true, o);     // the block
          K.box(1.45, 0.2, 0.02, 0.34, 0.1, 0.5, 0, AL2, null, false, o);    // the sump
          K.box(1.45, 0.54, 0.02, 0.36, 0.1, 0.56, 0, AL, null, true, o);    // the head
          K.box(1.45, 0.64, 0.02, 0.26, 0.06, 0.52, 0, RD, null, true, o);   // the valve cover
          K.box(1.45, 0.26, 0.32, 0.36, 0.4, 0.04, 0, HO, null, true, o);    // the timing cover
          K.cyl([1.45, 0.38, -0.26], [1.45, 0.38, -0.36], 0.17, AL2, ob(8, { capA: null, capB: null }));   // the bell housing, the gearbox (its top the airbox's seat)
          K.box(1.45, 0.24, -0.42, 0.36, 0.315, 0.28, 0, AL2, AL, true, o);
          K.bar([1.3, 0.33, -0.56], [1.3, 0.33, -0.74], 0.022, IR, ob(4)); K.bar([1.22, 0.33, -0.34], [1.3, 0.33, 0.74], 0.022, IR, ob(4));   // the shafts: the short left one, the right one behind the block
          K.cyl([1.65, 0.36, -0.15], [1.74, 0.36, -0.15], 0.04, TK, ob(6, { capA: null }));   // the oil filter on the block's front
          K.cyl([1.19, 0.38, 0.1], [1.19, 0.38, 0.26], 0.055, AL, ob(6));                     // the alternator behind it
          for (const z of CZ) K.bar([1.63, 0.59, z], [1.72, 0.5, 0.13 + z * 0.2], 0.022, EX, ob(3));   // the exhaust's runners into the turbine
          K.bar([1.74, 0.38, 0.17], [1.64, 0.19, 0.3], 0.035, EX, ob(5)); K.bar([1.64, 0.19, 0.3], [0.8, 0.19, 0.3], 0.035, EX, ob(5));   // the downpipe
          K.deli('turbo', () => {   // the turbo on the runners: the compressor (left), the turbine, the charge pipe to the intercooler (the garage's in their place: mounts.turbo)
            K.cyl([1.75, 0.44, 0.03], [1.75, 0.44, 0.1], 0.065, AL, ob(K.hi ? 8 : 6, { capB: null })); K.cyl([1.75, 0.44, 0.1], [1.75, 0.44, 0.16], 0.055, HOT, ob(K.hi ? 8 : 6, { capA: null }));
            K.bar([1.76, 0.5, 0.06], [1.96, 0.62, -0.2], 0.028, AL, ob(4));
            if (K.hi) K.cyl([1.78, 0.56, 0.13], [1.86, 0.56, 0.13], 0.03, AL2, ob(5)); });   // (Visoki: the wastegate's can)
          K.box(1.21, 0.5, 0.03, 0.12, 0.1, 0.46, 0, AL2, AL, true, o);   // the plenum behind the head; the charge pipe from the intercooler along the right side into it
          K.bar([1.96, 0.645, 0.3], [1.72, 0.6, 0.42], 0.03, SI, ob(5)); K.bar([1.72, 0.6, 0.42], [1.24, 0.55, 0.42], 0.03, SI, ob(5)); K.bar([1.24, 0.55, 0.42], [1.21, 0.55, 0.26], 0.03, AL, ob(5));
          K.deli('filter_zraka', () => {   // the airbox on the gearbox, its pipe to the compressor (the garage's filter in their place: mounts.filter_zraka)
            K.box(1.3, 0.555, -0.42, 0.26, 0.13, 0.22, 0, [0.09, 0.09, 0.1], [0.13, 0.13, 0.14], true, o);
            K.bar([1.43, 0.62, -0.42], [1.7, 0.5, -0.32], 0.035, HO, ob(4)); K.bar([1.7, 0.5, -0.32], [1.75, 0.44, 0.03], 0.035, HO, ob(4)); });
          K.deli('akumulator', () => { K.box(1.12, 0.4, 0.55, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);   // (the garage's: mounts.akumulator)
            if (K.hi) { for (const [dz, c] of [[-0.04, RD], [0.04, HO]]) K.cyl([1.12, 0.57, 0.55 + dz], [1.12, 0.59, 0.55 + dz], 0.012, c, ob(4, { capA: null }));   // (Visoki: its terminals, the red lead to the fuse box' side)
              K.bar([1.12, 0.585, 0.51], [0.95, 0.67, 0.44], 0.008, RD, ob(3)); } });
          // the radiator behind the mouth: the core, its tanks, the fan's ring on the support; the intercooler over it; the hoses
          K.box(1.98, 0.2, 0, 0.06, 0.36, 1.2, 0, D, null, false, o);
          for (const sd of [-1, 1]) K.box(1.98, 0.19, sd * 0.625, 0.07, 0.38, 0.05, 0, AL2, null, true, o);
          K.cyl([1.925, 0.38, -0.26], [1.88, 0.38, -0.26], 0.16, HO, ob(8, { capA: null, capB: null }));
          K.box(1.98, 0.585, 0, 0.05, 0.12, 0.7, 0, AL, null, true, o);
          K.bar([1.64, 0.6, -0.2], [1.96, 0.54, -0.5], 0.024, HO, ob(4)); K.bar([1.96, 0.24, 0.5], [1.66, 0.32, 0.36], 0.024, HO, ob(4));   // (the top one off the head, the bottom one to the pump)
          // by the firewall: the header tank, the brake fluid on its cylinder (the driver's side), the catch can, the fuse box, the loom
          K.box(1.0, 0.52, 0.3, 0.12, 0.15, 0.18, 0, TK, null, true, o);
          K.cyl([0.79, 0.6, -0.25], [1.0, 0.6, -0.25], 0.028, AL2, ob(4, { capA: null })); K.box(0.97, 0.62, -0.25, 0.06, 0.1, 0.06, 0, YE, [0.12, 0.12, 0.13], true, o);
          K.cyl([0.95, 0.46, 0.02], [0.95, 0.64, 0.02], 0.05, AL, ob(6, { capA: null }));
          K.box(0.98, 0.5, -0.52, 0.14, 0.09, 0.14, 0, HO, ST, true, o);
          K.bar([0.93, 0.68, -0.52], [0.93, 0.68, 0.5], 0.012, HO, ob(3));
          // the frame rails, the strut tops, the brace across them
          for (const sd of [-1, 1]) { K.box(1.38, 0.26, sd * 0.47, 1.1, 0.08, 0.07, 0, ST, null, true, o);
            K.box(1.3, 0.5, sd * 0.62, 0.1, 0.28, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o); }
          K.bar([1.3, 0.8, -0.62], [1.3, 0.8, 0.62], 0.02, [0.62, 0.12, 0.1], ob(4));
          if (K.hi) {   // (Visoki: the small details)
            for (const z of CZ) K.cyl([1.35, 0.7, z], [1.35, 0.73, z], 0.02, HO, ob(4, { capA: null }));   // the coils on the plugs (the cover's rear edge), their loom
            K.bar([1.35, 0.737, -0.21], [1.35, 0.737, 0.25], 0.006, YE, ob(3));
            K.cyl([1.52, 0.7, -0.15], [1.52, 0.716, -0.15], 0.03, HO, ob(6, { capA: null }));   // the oil's filler cap
            K.bar([1.29, 0.615, -0.2], [1.29, 0.615, 0.25], 0.01, SI, ob(3));   // the fuel rail
            K.cyl([1.45, 0.3, 0.34], [1.45, 0.3, 0.37], 0.07, AL2, ob(8, { capA: null })); K.cyl([1.45, 0.56, 0.34], [1.45, 0.56, 0.37], 0.05, AL2, ob(6, { capA: null }));   // the crank's and the cam's wheels on the timing cover
            K.bar([1.6, 0.54, 0.2], [1.66, 0.72, 0.2], 0.005, AL, ob(3)); K.cyl([1.66, 0.72, 0.2], [1.667, 0.74, 0.2], 0.012, YE, ob(4));   // the dipstick
            K.cyl([1.0, 0.67, 0.3], [1.0, 0.688, 0.3], 0.03, RD, ob(6, { capA: null })); K.cyl([1.98, 0.57, -0.5], [1.98, 0.59, -0.5], 0.025, AL, ob(6, { capA: null }));   // the header tank's and the radiator's caps
            K.box(1.03, 0.62, -0.25, 0.05, 0.08, 0.05, 0, YE, [0.12, 0.12, 0.13], true, o);   // the clutch's fluid beside the brakes'
            K.bar([0.9, 0.6, -0.25], [0.9, 0.34, -0.47], 0.007, AL, ob(3));   // the brakes' line down to the rail
            for (const sd of [-1, 1]) K.box(1.98, 0.585, sd * 0.375, 0.07, 0.12, 0.05, 0, AL2, null, true, o);   // the intercooler's end tanks
            K.cyl([1.9, 0.38, -0.26], [1.87, 0.38, -0.26], 0.035, AL2, ob(5, { capA: null }));   // the fan: its hub and blades
            for (const [y, z] of [[1, 0.35], [-0.35, 1], [-1, -0.35], [0.35, -1]]) K.plate([[1.9, 0.38 + y * 0.03, -0.26 + z * 0.03], [1.9, 0.38 + y * 0.15, -0.26 + z * 0.15], [1.885, 0.38 + y * 0.13 - z * 0.07, -0.26 + z * 0.13 + y * 0.07]], 0.005, ST, o);
            K.box(1.45, 0.34, 0.4, 0.1, 0.06, 0.1, 0, HO, null, true, o);   // the engine's mount on the right rail
          }
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: none stock)
        }
      },
    },
  });
})();
