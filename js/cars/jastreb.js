/* Vehicle 'jastreb' — JASTREB 6: a 1960s British long-bonnet GT. Signature features: 1) a very long bonnet with a power bulge down its
   middle, 2) an oval grille mouth, 3) covered headlamps in the wing tips, 4) a short fastback tail, 5) wire wheels with knock-off
   spinners. L 4.45 W 1.66 H 1.22, wheelbase 2.44, overhangs F 0.90 R 1.11 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the head lamp's front (2 + 4, the user's choice 29. 10. 2026): the glass dome's section at x 2.085 round the lamp's middle (z 0.4922,
  // y 0.5898; [out from the car's middle, up], m): the stock lamp and every garage lamp is this outline, bulging into the dome's nose
  const LAMP = [[-0.0082, -0.0126], [0.0459, -0.03], [0.0477, 0.0021], [0.0216, 0.033], [-0.0172, 0.0446], [-0.0459, 0.03]];
  VEHICLE_DEFS.push({
    id: 'jastreb', name: 'JASTREB 6', cat: 'klasika', ord: 1, drive: 'FR',
    desc: 'Britanski GT iz 60-ih: dolg pokrov motorja, ovalna maska in žična platišča.',
    phys: { mass: 1250, a: 1.33, b: 1.11, kI: 1.22, kw: 200, redline: 6000, idle: 750, gears: [3, 1.9, 1.35, 1], final: 3.38, rw: 0.33, cDrag: 0.4, len: 4.45, wid: 1.66, steerMax: 0.62,
      brakeK: 0.9, spinK: 0.6 },
    arc: { amax: 1.6, kv: 1.9, rmin: 4.8 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.35, turn: 0.96, w: 1, tv: 1.08 },   // (the FR layer: lift-off and power rotation; its own out, tv, turn)
    stats: { power: 5, grip: 4, weight: 7, drift: 10 },
    price: 40000, pk: 'ta1', field: ['jastreb'],
    snd: { kind: 'i6', hz: 0.95, loud: 1 },
    expect: { t100: [3.32, 3.9], vmax: [202, 214], latG: [2.04, 2.14], d100: [25, 27.6] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wipers' },
    parts: { set: 'car', ht: 1.22, y0: 0.2,   // (the debris thrown from where the look has the parts: the tailgate is the fastback's glass, the wings run to the nose)
      // (as KOLIBRI's: the head lamps (the domes' noses in the wing tips) parts of their own, mounted on the fenders (they go with them); a
      // hit on their corner knocks one out. The round tail lamps likewise; the number plate on the rear bumper (it goes with it), the
      // wipers at the windscreen's foot)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.94, lz: -0.59, f: 0.38, on: 'fenderL' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.94, lz: 0.59, f: 0.38, on: 'fenderR' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.45, f: 0.34 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.45, f: 0.34 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.26, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.17, lz: -0.1, f: 0.65 },
      },
      over: { trunk: { lx: -0.5, y: 1.07 }, fenderL: { lx: 0.71, lz: -0.77, y: 0.57, h: 0.15 }, fenderR: { lx: 0.71, lz: 0.77, y: 0.57, h: 0.15 }, doorL: { lx: -0.085, lz: -0.94, y: 0.67 }, doorR: { lx: -0.085, lz: 0.94, y: 0.67 },
        mirrorL: { lx: 0.09, lz: -0.89, y: 0.94 }, mirrorR: { lx: 0.09, lz: 0.89, y: 0.94 }, quarterL: { lx: -0.575, lz: -0.84, y: 0.68, h: 0.15 }, quarterR: { lx: -0.575, lz: 0.84, y: 0.68, h: 0.15 } } },   // (the wings with their tops lie as thick as they are)
    // where the garage's parts go (js/deli.js, look units): a wing on the tail's deck behind the fastback (no part of its own: the body's;
    // the prototype's fin no further forward than the glass's foot); the head lamps the noses of the glass domes on the wings' tips, each
    // option of the stock lamp's outline (LAMP; its colour, ring and details on its lens bulging as the nose; the dome in its colours: the
    // whole of it the lamp); the rims on its wheels. All 38 (docs/deli.md, Klasika)
    mounts: {
      krilo: { x: -2.08, w: 0.5, part: 'body', front: -1.62 },
      zarometi: { x: 2.085, y0: 0.5898, lean: 0, zc: 0.4922, yc: 0.5898, s: 0.3, hosts: ['headL', 'headR'], socket: 'host', ringW: 0.006, bulge: 0.027, shape: LAMP },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit's skirts between the arches, its front flares on the long nose's narrower wings
      // (wsF), the diffuser's valance one across over the twin pipes (valY); the bonnet from the cowl to the nose, two cells along its
      // curved top; the grille in the mouth; the indicators under the lamps (in the wings), the repeaters on the wings, the rear ones on
      // the rear bumper, the mirrors' fronts; the extra lamps on the bumper's face, between the domes, in the mouth and in a pod over the
      // nose (the four's feet beside the narrow mouth), the roof bar on the roof's front edge
      aero: { xf: 2.23, xr: -2.22, w: 0.5, yf: 0.31, yr: 0.33, sill: [-0.73, 0.95], ws: 0.83, wsF: 0.78, ys: 0.17, exh: [-0.07, 0.028], valY: 0.335 },
      hauba: { x0: 0.42, x1: 1.9, w: 0.55, rel: true, bulge: 1.2, cells: 2 },
      maska: { x: 2.233, y0: 0.43, lean: 0, yc: 0.43, w: 0.5, h: 0.17 },
      zmigavci: { front: { x: 2.138, y: 0.455, z: 0.51, w: 0.06, h: 0.04, parts: ['fenderL', 'fenderR'] }, side: { x: 0.7, y: 0.6, z: 0.817 },
        rear: { x: -2.22, y: 0.4, z: 0.42, part: 'bumperR' }, mirror: { x: 0.2405, y: 0.95, z: 0.745, w: 0.06, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.24, 0.42, 0.33], nose: [2.2, 0.62], intake: [2.233, 0.43, 0.53, 0.18], roof: [-0.16, 0.5], pod: [2.2, 0.48, 0.6, 0.45], foot: 0.38, feet: 0.3, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room where the round lamps are, the band across the tail between them; the twin tips under
      // the tail's middle (the silencer up under the floor: drum, pipe); the deck lid on the tail's deck behind the fastback, six cells
      // along its curve; the tow points beside the mouth (over a lip) and over the tail's foot (between a diffuser's fins; none behind
      // rally lamps); the flaps behind the wheels, the guards on the sills
      zadnje_luci: { x: -2.201, zc: 0.37, yc: 0.545, w: 0.14, h: 0.3, s: 0.45, shape: [[-0.062, -0.062], [0.062, -0.062], [0.062, 0.062], [-0.062, 0.062]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.22, y: 0.545, w: 0.25, h: 0.03, part: 'body' } },
      auspuh: { x: -2.25, y: 0.262, z: 0.07, r: 0.028, len: 0.3, part: 'body', drum: 0.235, pipe: 0.26 },
      prtljaznik: { x: [-2.2, -1.5], w: 0.4, cells: 6, part: 'body' },
      vlecne_kljuke: { f: [2.23, 0.42, 0.2], r: [-2.22, 0.45, 0.25], behindLamps: true },
      lovilci_blata: { x: [0.9, -1.53], z: [0.6, 0.8], y: [0.3, 0.07], sill: [-0.7, 0.88, 0.2, 0.8], part: 'body' },
      // (js/deli/streha.js) the sunroofs on the short roof between the windscreen's top and the fastback (back: none past the roof's
      // rear end, nor over a fin there), the scoop's mouth at the roof's front (no longer than the roof); the aerials: the rod on the
      // tail's deck beside the lid, the fin on the roof's rear, the stub at its front, the whip's foot mid-roof (its tip short of a
      // wing); the louvres over the fastback's glass (in the tailgate)
      streha: { x0: -0.69, x1: -0.2, xf: -0.2, xr: -0.55, back: -0.7 },
      stresna_zajemalka: { x: -0.2, z: 0, back: -0.7 },
      antena: { x: -1.7, z: 0.45, fin: [-0.72, 0], front: [-0.2, 0.45], whip: -0.45, part: 'body' },
      zaluzije: { x0: -1.455, y0: 0.905, x1: -0.86, y1: 1.132, w: 0.38, part: 'trunk' },
      // (js/deli/bok.js) the mirrors on the doors' front corners, the doors inside their shut lines (the window's net and frame on the
      // stock glass' outline, its slanted front in five points)
      ogledala: { x: 0.205, y: 0.95, z: 0.745, w: 0.07, h: 0.09, d: 0.09, z0: 0.69 },
      vrata: { x: [-0.6, 0.34], y: [0.2, 0.85], handle: [-0.42, 0.68, 0.833, 0.11, 0.022], win: [[-0.6, 0.3223], [-0.16, 0.3222], [0.267, 0.829], [-0.16, 0.9333], [-0.6, 0.9333]], frame: [-0.62, -0.6, 0.93, 1.0] },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2, lock: true },
      // (sklop 3 · barve, js/deli/barve.js) the stripes along the top, each cut to the top's half width (fit: the nose narrowing to its
      // mouth, the tail to its end); the decals on the doors, the wings ahead of them and the rear wings, on the bonnet and the roof; the
      // sun strip on the windscreen's top; the fuel cap on the right rear wing; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.22, 0.42], fit: true },
      nalepke: { side: [[-0.58, 0.32], [0.42, 0.9], [-2.0, -1.55]], y: [0.36, 0.68], hood: { x: [1.0, 1.7], z: [0.24, 0.5] }, roof: { x: [-0.7, -0.2] } },
      soncni_pas: { x: [-0.115, -0.03] }, zamasek: { x: -1.75, y: 0.6, z: 0.81, r: 0.04 },
      celjusti: { r: [0.1, 0.18], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the long six's bay: the filter against the block's left side, the turbo against its
      // right with the intercooler ahead of the radiator, the battery on the floor behind it, the control box on the block's top; the
      // struts and bars at the wheels
      filter_zraka: { x: 1.0, y: 0.5, z: -0.35 }, akumulator: { x: 0.62, y: 0.2, z: 0.4 }, turbo: { x: 1.1, y: 0.45, z: 0.36, ic: [2.01, 0.44, 0] }, cip: { x: 0.56, y: 0.597, z: 0.19 },
      vzmeti: { in: 0.13, top: 0.7 }, amortizerji: { in: 0.13, top: 0.7 }, stabilizatorji: { in: 0.13, floor: 0.21 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft through the sections below, cut by the regions into the bonnet's top (with
    // the power bulge), the wings to the nose (the covered lamps with them), the doors (their glass), the rear wings (the quarter lights), the
    // tailgate (the fastback's glass in its frame) and the nose and tail ends (bumpers: the mouth, the chrome blades); the windows and their
    // chrome are strips on the window band; the livery: the paint, a centre stripe in the stripe colour, the start number in white roundels
    look: {
      body: { len: 4.45, wid: 1.66, roofY: 1.22, lamps: [[2.1, 0.59, 0.49], [-2.226, 0.545, 0.37]],   // (the glow: the head lamps' noses, the tail lamps)
        // (the sections at 0.95 .. 1.71 and -1.49 .. -0.73 sit exactly where the wheel arches cut the shell: they shape the bonnet's wings and
        // the fastback over the wheels at no extra cost; the sill there 0.33, the hub's height: the arches' half length is their radius)
        //       x        w     yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-2.22, 0.5, 0.35, 0.52, 0.42, 0.57, 0.015, 'b', 0.05],    // the tail's end (the plate, the blades, the lamps over them)
          [-2.18, 0.64, 0.31, 0.58, 0.52, 0.655, 0.025, 'b', 0.08],
          [-2.08, 0.74, 0.28, 0.64, 0.56, 0.72, 0.035, 'b', 0.1],
          [-1.9, 0.8, 0.25, 0.69, 0.53, 0.795, 0.04, 'b', 0.1],
          [-1.49, 0.83, 0.21, 0.72, 0.42, 0.895, 0.045, 'gr', 0.12],     // the tailgate's glass from its foot (the rear arch's front end)
          [-1.43909, 0.83, 0.17, 0.72, 0.43, 0.918, 0.045, 'gr', 0.16],
          [-1.3, 0.83, 0.17, 0.72, 0.45, 0.97, 0.045, 'gr', 0.16],
          [-1.11, 0.83, 0.17, 0.72, 0.48, 1.045, 0.045, 'gr', 0.16],
          [-0.92, 0.83, 0.17, 0.72, 0.5, 1.115, 0.045, 'gr', 0.16],
          [-0.78091, 0.83, 0.17, 0.72, 0.515, 1.155, 0.045, 'gr', 0.16],
          [-0.73, 0.83, 0.17, 0.72, 0.52, 1.168, 0.045, 'r', 0.16],      // the roof's back edge (the rear arch's rear end)
          [-0.45, 0.83, 0.16, 0.72, 0.545, 1.172, 0.045, 'r', 0.19],
          [-0.16, 0.83, 0.16, 0.72, 0.54, 1.17, 0.042, 'gf', 0.19],      // the windscreen's top
          [0.36, 0.82, 0.16, 0.72, 0.64, 0.835, 0.04, 'b', 0.19],        // its base (the cowl; the doors' front edge)
          [0.95, 0.815, 0.17, 0.72, 0.635, 0.805, 0.04, 'b', 0.16],      // the long bonnet over the front wheel
          [1.00091, 0.815, 0.17, 0.72, 0.635, 0.803, 0.04, 'b', 0.16],
          [1.14, 0.81, 0.17, 0.72, 0.63, 0.798, 0.04, 'b', 0.16],
          [1.33, 0.805, 0.17, 0.72, 0.62, 0.79, 0.04, 'b', 0.16],
          [1.52, 0.795, 0.17, 0.71, 0.605, 0.78, 0.04, 'b', 0.16],
          [1.65909, 0.78, 0.17, 0.7, 0.59, 0.768, 0.04, 'b', 0.16],
          [1.71, 0.772, 0.19, 0.69, 0.582, 0.762, 0.04, 'b', 0.14],
          [1.88, 0.72, 0.22, 0.64, 0.54, 0.72, 0.035, 'b', 0.13],         // the wing tips (the lamps under their covers)
          [2.03, 0.62, 0.25, 0.58, 0.47, 0.66, 0.03, 'b', 0.11],
          [2.13, 0.5, 0.28, 0.51, 0.385, 0.6, 0.02, 'b', 0.09],
          [2.23, 0.35, 0.31, 0.45, 0.29, 0.535, 0.012, 'b', 0.06]],       // the oval mouth's lip
        eye: { x: -0.52, y: 1.06, near: 0.2, tilt: 0.06, style: 'closed' },   // (low in the cabin, the long bonnet ahead)
        door: [0.36, -0.62], bumpF: 0.1, bumpR: 0.04,
        crush: { x0: -1.25, x1: 0.05, z: 0.6 },
      },
      budget: { outer: 1480, inner: 2500 }, budgetHi: { inner: 3550 },   // (the outer as js/avti-realizem.js gives a look without a budget of its own, 1400 + 80; the cabin and the engine bay: the inner block over a car's 800, as KOLIBRI's; drawn only once a door or the bonnet opens, a pane breaks or a part is off; the underbody in it, for the garage's view from below: + 631, Visoki + 1211)
      wheels: { style: 'wire', w: 0.18, rimK: 0.62, gap: 0.05 },
      // the regions: the standard ones, the wings to the nose and to the tail (the lamps go with them), the tailgate (trunk) its glass alone
      regions: (std) => std.map(r => /^fender/.test(r.part) ? Object.assign({}, r, { x: [r.x[0], 2.6] }) : /^quarter/.test(r.part) ? Object.assign({}, r, { x: [-2.6, r.x[1]] })
        : r.part === 'trunk' ? Object.assign({}, r, { x: [-1.49, -0.73], bands: ['edge', 'crown'] }) : r),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, CH = K.chrome, G = K.GLASS, D = [0.07, 0.07, 0.075], W = [0.95, 0.95, 0.93], SH = K.shade(P, 0.62), COV = [0.2, 0.23, 0.28];
        // ---- the shell: the paint; the windscreen and the tailgate's glass; the sills a darker shade, black over the arches ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : SH;
          if ((kind === 'gf' || kind === 'gr') && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.47, low: 'bumperR', high: 'body' } } });
        const DC = L.decal, yb = (x) => L.prop(x, 'ybelt'), yt = (x) => L.prop(x, 'yt'), u = (x, y) => (y - yb(x)) / (yt(x) - yb(x));
        // ---- the side windows (GLASS on the window band, in strips cut at the loft's sections: each piece a convex quad that follows the
        //      heights): the door's glass under the raked A-pillar, the quarter light's top falling with the fastback to its point over the rear
        //      wheel; their chrome frames: the A-pillar and the roof's edge, round the quarter light, the pillar between them, the waist ----
        const XS = L.secs.map(q => q.x), run = (xa, xb) => [xa].concat(XS.filter(x => x > xa + 1e-4 && x < xb - 1e-4), [xb]);
        const strip = (xa, xb, lo, hi, col, lift) => { const X = run(xa, xb); for (let i = 0; i + 1 < X.length; i++) { const p = X[i] + 1e-4, r = X[i + 1] - 1e-4;   // (a hair inside its segment: no empty piece in the next one)
          DC.band([[p, u(p, lo(p))], [r, u(r, lo(r))], [r, u(r, Math.max(lo(r), hi(r)))], [p, u(p, Math.max(lo(p), hi(p)))]], col, null, lift); } };
        const SILL = 0.865, top = (x) => yt(x) - 0.03, QT = -1.15, q = (x) => x > -0.73 ? top(x) : top(x) - 0.76 * (x + 0.73) * (x + 0.73);   // (the quarter light's top)
        let xf = 0.36; for (let i = 0; i < 40; i++) { const m = xf - 0.003; if (top(m) > SILL) break; xf = m; }   // (the door glass's front tip: where the A-pillar meets the waist)
        const sill = () => SILL;
        strip(-0.6, xf, sill, top, G, 0.01);                                           // the door's glass
        strip(QT, -0.66, sill, q, G, 0.01);                                             // the quarter light
        strip(-0.73, 0.36, top, yt, CH, 0.012);                                          // the A-pillar, the roof's edge
        strip(QT, -0.73, q, (x) => Math.min(yt(x), q(x) + 0.025), CH, 0.012);            // over the quarter light
        strip(-0.66, -0.6, () => SILL - 0.012, top, CH, 0.012);                         // the pillar between them
        strip(QT, xf, () => SILL - 0.012, sill, CH, 0.011);                              // the waist
        // ---- the doors' shut lines, handles, start numbers in white roundels; the round chrome mirrors on the doors ----
        for (const sd of [-1, 1]) {
          const s = sd < 0 ? 'L' : 'R', f = sd < 0 ? '-z' : 'z';
          for (const x of [0.36, -0.62]) { DC.side([[x - 0.006, 0.34], [x + 0.006, 0.34], [x + 0.006, 0.725], [x - 0.006, 0.725]], D, [sd], 0.004); DC.band([[x - 0.006, 0], [x + 0.006, 0], [x + 0.006, u(x, SILL)], [x - 0.006, u(x, SILL)]], D, [sd], 0.004); }
          K.hinge('door' + s, [0.34, 0.3, sd * 0.82], [0.34, 0.8, sd * 0.8]);
        }
        // (the handles, the roundels with their numbers and the mirrors the garage's in their place: K.deli, mounts.vrata, nalepke, ogledala)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.42, 0.68, sd * 0.833, 0.11, 0.022, CH, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('nalepke', () => { for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R', f = sd < 0 ? '-z' : 'z';
          K.face([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = sd * i * Math.PI / 5; return [-0.13 + Math.cos(a) * 0.19, 0.53 + Math.sin(a) * 0.19, sd * 0.834]; }), W, { host: 'door' + s });
          K.number(-0.13, 0.53, sd * 0.836, 0.2, { dir: f, host: 'door' + s }); } });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.part(sd < 0 ? 'mirrorL' : 'mirrorR', () => {
          K.bar([0.2, 0.86, sd * 0.69], [0.19, 0.93, sd * 0.73], 0.012, CH, { n: 4 });
          K.cyl([0.24, 0.95, sd * 0.745], [0.17, 0.95, sd * 0.745], 0.04, CH, { n: 6, r2: 0.045, capA: CH, capB: null });
          K.discX(0.168, 0.95, sd * 0.745, 0.042, 6, [0.42, 0.47, 0.54], -1);
        }); });
        // ---- the long bonnet: the power bulge down its middle, the louvres either side of it ----
        K.part('hood', () => K.deli('hauba', () => {   // (the garage's bonnet top in place of the bulge and the louvres: mounts.hauba)
          const R = [[0.38, 0.2, 0.12, 0.02], [0.95, 0.21, 0.12, 0.027], [1.6, 0.2, 0.11, 0.025], [1.95, 0.15, 0.075, 0.015], [2.12, 0.085, 0.035, 0.003]].map(([x, hb, ht, h]) => {
            const y0 = L.topY(x, 0); return [[x, y0 - 0.01, -hb], [x, y0 + h, -ht], [x, y0 + h, ht], [x, y0 - 0.01, hb]]; });
          K.skin(R, (k, e) => e === 1 ? S : P, P, P);   // (its top in the stripe colour: the centre stripe starts on it)
          for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 0.5 + i * 0.065; DC.top([[x, sd * 0.27], [x + 0.03, sd * 0.27], [x + 0.03, sd * 0.42], [x, sd * 0.42]], D, 0.006); }
        }), { hinge: [[2.1, 0.5, -0.5], [2.1, 0.5, 0.5]] });
        // ---- the nose: the oval mouth with its bar, the covered lamps in the wing tips, the chrome blades either side of the mouth ----
        K.part('bumperF', () => {
          K.face([...Array(12).keys()].map(i => { const a = -i * Math.PI / 6; return [2.233, 0.43 + Math.sin(a) * 0.092, Math.cos(a) * 0.265]; }), D);
          K.deli('maska', () => K.box(2.236, 0.418, 0, 0.02, 0.022, 0.53, 0, CH));   // (the garage's grille in the mouth in its place: mounts.maska)
          for (const sd of [-1, 1]) K.sweep([[0, -0.022], [0.012, 0], [0, 0.022], [-0.012, 0]], [[2.238, 0.36, sd * 0.25], [2.2, 0.36, sd * 0.42], [2.12, 0.365, sd * 0.55], [2.0, 0.37, sd * 0.655]], CH, { capA: CH, capB: CH });
        }, { hinge: [[2.2, 0.3, -0.4], [2.2, 0.3, 0.4]] });
        // the head lamps, one piece each (2 + 4, the user's choice 29. 10. 2026): a dark glass dome along the wing's tip (a teardrop on the
        // band between the belt and the wing's top), a chrome rim along its foot and a chrome ring round its front, the lamp its nose; all of
        // it in the lens' sub-range (smashed, it all goes dark). A garage lamp is the nose (K.deli, mounts.zarometi: LAMP, the dome's front
        // section, its lens bulging as the nose), the dome then in its lens' colour (as glass), the rim and the ring in its ring's
        // (DELI.lampLook). Within the body's 1400 triangles: four steps round the dome, smooth-shaded, its foot's strips the rim, its last
        // band the ring; the glow from look.body.lamps (no K.headLamp in the stock lamp)
        const BP = (x, lift) => { const y0 = yb(x), y1 = yt(x), z0 = L.prop(x, 'w'), z1 = L.prop(x, 'wt'), l = Math.hypot(z0 - z1, y1 - y0) || 1;   // (the band's middle at x, lifted off it; along it up, out of it)
          return { p: [y0 + (y1 - y0) * 0.5 + (z0 - z1) / l * lift, z0 + (z1 - z0) * 0.5 + (y1 - y0) / l * lift], t: [(y1 - y0) / l, (z1 - z0) / l], n: [(z0 - z1) / l, (y1 - y0) / l], len: l }; };
        const HW = (x) => { const w = 0.4 * BP(x, 0).len; return x <= 1.84 ? 0 : x <= 2.06 ? w * Math.sqrt((x - 1.84) / 0.22) : w * Math.sqrt(Math.max(0, 1 - ((x - 2.06) / 0.052) ** 2)); };   // (the teardrop's half width)
        const LX = [1.84, 1.93, 2.01, 2.07, 2.085], NX = [2.085, 2.1, 2.112], NA = 4;   // (the dome's sections to the lamp, LAMP the last one's; the nose's, the stock lamp; NA steps over it)
        const ring = (x, sd, foot) => { const hw = Math.max(0.003, HW(x)), B = BP(x, hw * 0.12), h = hw * 0.72, R = [];   // (a half ellipse over the band, its foot just under it)
          for (let i = 0; i <= NA; i++) { const c = Math.cos(Math.PI * i / NA), q = Math.sin(Math.PI * i / NA); R.push([x, B.p[0] + B.t[0] * hw * c + B.n[0] * h * q, sd * (B.p[1] + B.t[1] * hw * c + B.n[1] * h * q)]); }
          if (foot) R.push([x, B.p[0] - B.n[0] * 0.015, sd * (B.p[1] - B.n[1] * 0.015)]);
          return R; };
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R'; K.skin(NX.map(x => ring(x, sd, false)), K.lampHead, null, null, { host: 'head' + s, sub: 'lampF' + s, smooth: true }); } }, (zn) => {   // the stock lamp: the dome's nose
          const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null, GL = LK ? K.mix(COV, LK.col, 0.6) : COV, RG = LK ? LK.ring : CH;
          for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R';   // the dome: its foot's strips the rim, its last band the ring
            K.skin(LX.map(x => ring(x, sd, true)), (k, e) => e >= NA || k === LX.length - 2 ? RG : GL, null, null, { host: 'head' + s, sub: 'lampF' + s, smooth: true }); } });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.discX(2.138, 0.455, sd * 0.51, 0.026, 6, K.rgb(0xff9a1e), 1, { host: sd < 0 ? 'fenderL' : 'fenderR' }); });   // the indicators under the lamps (the garage's: mounts.zmigavci)
        // (the garage's wing, deck lid, aerials, sunroof and roof scoop on the body: mounts.krilo, prtljaznik, antena, streha, stresna_zajemalka; none stock)
        K.part('body', () => { for (const id of ['krilo', 'prtljaznik', 'antena', 'streha', 'stresna_zajemalka']) K.deli(id, () => {}); });
        // ---- the centre stripe (the stripe colour; the paint when the car has none) along the roof and the tail's deck ----
        K.deli('crte', () => { for (const [x0, x1] of [[-0.72, -0.17], [-2.2, -1.5]]) DC.top([[x0, -0.11], [x1, -0.11], [x1, 0.11], [x0, 0.11]], S, 0.007); });   // (the garage's: mounts.crte)
        // ---- the tail: the lamps over the blades (chrome bezels), the blades round the corners, the plate between them, the twin pipes ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR'; K.tailLamp(-2.226, 0.545, sd * 0.37, 0.1, 0.1, { round: true, host: tp }); K.discX(-2.224, 0.545, sd * 0.37, 0.062, 8, CH, -1, { host: tp }); } });   // (the garage's: mounts.zadnje_luci)
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.sweep([[0, -0.022], [0.012, 0], [0, 0.022], [-0.012, 0]], [[-1.99, 0.44, sd * 0.81], [-2.17, 0.44, sd * 0.67], [-2.24, 0.44, sd * 0.42], [-2.245, 0.44, sd * 0.18]], CH, { capA: CH, capB: CH });
          K.rect(-2.228, 0.465, 0, 0.28, 0.1, [0.93, 0.93, 0.9], { dir: '-x', part: 'plate' });
          K.rect(-2.224, 0.515, 0, 0.008, 0.28, [0.93, 0.93, 0.9], { dir: 'y', part: 'plate' });   // (its top edge, 8 mm deep: the plate a piece with a volume on the road; two faces, the shell is at its triangle budget)
        });
        const exG = K.deli('auspuh', () => { for (const sd of [-1, 1]) K.exhaust(-2.25, 0.25, sd * 0.07, 0.028, 0.3, { part: 'body' }); });   // (the garage's: mounts.auspuh)
        // ---- the windscreen's chrome frame (its top and its base, on the glass), the cowl's three wipers ----
        for (const [x0, x1] of [[-0.158, -0.118], [0.318, 0.358]]) { const w = (x) => L.prop(x, 'wt') - 0.012, c = (x) => 0.38 * L.prop(x, 'wt');
          for (const [f0, f1] of [[(x) => -w(x), (x) => -c(x)], [(x) => -c(x), c], [c, w]]) DC.top([[x0, f0(x0)], [x1, f0(x1)], [x1, f1(x1)], [x0, f1(x0)]], CH, 0.006); }   // (three flat pieces: the top's two edges and its crown)
        for (const z of [-0.42, -0.08, 0.26]) K.bar([0.4, 0.86, z - 0.13], [0.37, 0.87, z + 0.13], 0.008, B, { n: 4, part: 'wiperFront' });
        // ---- the tailgate: its glass in a chrome frame (on the glass's edges and foot, with it) ----
        for (const sd of [-1, 1]) { const X = run(-1.49, -0.73); for (let i = 0; i + 1 < X.length; i++) { const p = X[i] + 1e-4, r = X[i + 1] - 1e-4, wt = (x) => L.prop(x, 'wt');
          DC.top([[p, sd * (wt(p) - 0.035)], [r, sd * (wt(r) - 0.035)], [r, sd * (wt(r) - 0.008)], [p, sd * (wt(p) - 0.008)]], CH, 0.006); } }
        { const x0 = -1.488, x1 = -1.455, w = (x) => L.prop(x, 'wt') - 0.01, c = (x) => 0.38 * L.prop(x, 'wt');
          for (const [f0, f1] of [[(x) => -w(x), (x) => -c(x)], [(x) => -c(x), c], [c, w]]) DC.top([[x0, f0(x0)], [x1, f0(x1)], [x1, f1(x1)], [x0, f1(x0)]], CH, 0.006); }
        K.hinge('trunk', [-1.49, 0.895, 0.42], [-0.73, 1.168, 0.52]);
        K.part('trunk', () => K.deli('zaluzije', () => {}));   // (the garage's louvres over the glass: mounts.zaluzije; none stock)
        // (none stock: the garage's aero kit, rally lamps, tow points, mud flaps, sun strip, fuel cap, calipers: mounts)
        for (const id of ['aero', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        K.rect(0.3, 0.835, 0, 1.2, 0.09, D, { dir: '-x', part: 'body' });   // (the scuttle's inside under the windscreen, facing the driver: from the seat no looking into the bonnet past the dashboard)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a 1960s grand tourer's cabin for two,
        //      right-hand drive: oxblood leather, a black dashboard with an aluminium middle panel (four small dials over a row of toggle
        //      switches), two big dials before the driver, a wood-rimmed wheel on three alloy spokes, the luggage deck with its chrome
        //      runners under the fastback's glass. Nothing in it over 0.93 m (the old wheel's top, the old seats' backs to the millimetre):
        //      the roof caves in as far as it did (the roof field's limits, crash.test.mjs); no interior mirror for the same reason ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.25, 0.25, 0.26], LE = [0.42, 0.075, 0.06], LE2 = [0.29, 0.05, 0.045], LE3 = [0.36, 0.062, 0.052];
          const CARP = [0.085, 0.075, 0.075], CARP2 = [0.12, 0.105, 0.1], BLK = [0.04, 0.04, 0.045], ALU = [0.6, 0.61, 0.63], WOOD = [0.42, 0.24, 0.1], BK = [-1, 0, 0], UP = [0, 1, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const face = (pts, col, out, o) => { const [a, b, c] = pts, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (its corners turned so that it faces out)
            const n = (e[1] * f[2] - e[2] * f[1]) * out[0] + (e[2] * f[0] - e[0] * f[2]) * out[1] + (e[0] * f[1] - e[1] * f[0]) * out[2]; K.face(n < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor, the toe board, the wide sills inside the doors, the gearbox's tunnel with its leather top and the lid between the seats
          face([[-0.94, 0.2, 0.76], [0.6, 0.2, 0.76], [0.6, 0.2, -0.76], [-0.94, 0.2, -0.76]], CARP, UP, IN);
          face([[0.6, 0.2, -0.74], [0.6, 0.2, 0.74], [0.5, 0.56, 0.74], [0.5, 0.56, -0.74]], CARP2, BK, IN);
          for (const sd of [-1, 1]) K.box(-0.13, 0.2, sd * 0.685, 1.0, 0.13, 0.15, 0, CARP, CARP2, true, IN);
          K.box(-0.25, 0.17, 0, 1.1, 0.2, 0.24, 0, CARP, LE2, true, IN);   // (open below: the gearbox and the prop shaft under it, seen from below)
          K.box(0.4, 0.2, 0, 0.2, 0.27, 0.28, 0, CARP, CARP2, true, IN);   // (the bell housing's hump at the toe board)
          K.box(-0.62, 0.37, 0, 0.3, 0.035, 0.2, 0, LE2, LE, true, IN);
          // the dashboard: one skin across (black, its face falling to the knees), the two big dials before the driver (right: chrome rims,
          // the scales' ticks, the needles), the aluminium panel in the middle with four small dials over six toggle switches and the
          // starter's button, the glovebox's lid and the grab handle before the passenger
          const prof = (z) => [[0.345, 0.8], [0.17, 0.805], [0.1, 0.78], [0.085, 0.7], [0.1, 0.6], [0.2, 0.55], [0.33, 0.56]].map(([x, y]) => [x, y, z]);
          K.skin([-0.74, -0.2, 0.2, 0.74].map(prof), (k, e) => e === 2 ? PL2 : PL, PL, PL, IN);
          const DZ = 0.33, xd = (y) => 0.085 + (y - 0.7) * 0.1875 - 0.004;   // (the driver's side; a point just off the dashboard's face at the height y)
          for (const dz of [-0.078, 0.078]) { const z = DZ + dz, r = 0.056, y = 0.738, x = xd(y);
            K.discX(x, y, z, r + 0.008, 12, CH, -1, IN); K.discX(x - 0.002, y, z, r, 12, BLK, -1, IN);
            for (let i = 0; i < 7; i++) { const a = Math.PI * (1.25 - i * 0.25), c = Math.cos(a), sn = Math.sin(a), q = r * 0.72, t = r * 0.94;
              face([[x - 0.004, y + sn * q - c * 0.003, z + c * q + sn * 0.003], [x - 0.004, y + sn * q + c * 0.003, z + c * q - sn * 0.003], [x - 0.004, y + sn * t, z + c * t]], i > 5 ? [0.85, 0.12, 0.08] : W, BK, IN); }
            face([[x - 0.006, y - 0.004, z - 0.004], [x - 0.006, y - 0.004, z + 0.004], [x - 0.006, y + 0.044, z + (dz < 0 ? -0.024 : 0.014)]], [0.95, 0.5, 0.1], BK, IN); }
          face([[xd(0.63), 0.63, -0.2], [xd(0.63), 0.63, 0.2], [xd(0.79), 0.79, 0.2], [xd(0.79), 0.79, -0.2]], ALU, BK, IN);
          for (const z of [-0.135, -0.045, 0.045, 0.135]) { const y = 0.748, x = xd(y) - 0.002; K.discX(x, y, z, 0.034, 8, CH, -1, IN); K.discX(x - 0.002, y, z, 0.028, 8, BLK, -1, IN);
            face([[x - 0.004, y - 0.012, z - 0.004], [x - 0.004, y - 0.012, z + 0.004], [x - 0.004, y + 0.02, z + (z < 0 ? 0.01 : -0.01)]], W, BK, IN); }
          for (let i = 0; i < 6; i++) { const z = -0.15 + i * 0.048, y = 0.668, x = xd(y) - 0.002; K.bar([x, y, z], [x - 0.022, y + (i % 2 ? 0.012 : -0.012), z], 0.005, CH, inn({ n: 3 })); }
          K.discX(xd(0.668) - 0.003, 0.668, 0.16, 0.013, 6, BLK, -1, IN);
          face([[xd(0.64), 0.64, -0.66], [xd(0.64), 0.64, -0.27], [xd(0.765), 0.765, -0.27], [xd(0.765), 0.765, -0.66]], LE2, BK, IN);
          K.discX(xd(0.745) - 0.003, 0.745, -0.465, 0.011, 6, CH, -1, IN);
          K.bar([xd(0.785) - 0.02, 0.785, -0.6], [xd(0.785) - 0.02, 0.785, -0.33], 0.008, CH, inn({ n: 3 }));
          K.box(0.15, 0.37, 0, 0.2, 0.19, 0.24, 0, PL2, PL, true, IN);   // (the panel's foot down to the tunnel)
          // the steering wheel: a round wooden rim (a skin round the column's axis, its top leaning away from the driver), three alloy
          // spokes, the hub with its boss, the column
          { const C = [-0.08, 0.75, DZ], ax = [0.9165, -0.4], R = 0.175, rr = 0.013, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, WOOD, null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0), at(a, R - rr, 0), 0.011, ALU, inn());
            K.cyl(at(0, 0, -0.014), at(0, 0, 0.02), 0.04, PL, inn({ n: 8, capA: CH }));
            K.cyl(at(0, 0, 0.02), [0.2, 0.628, DZ], 0.026, PL, inn({ n: 6 })); }
          // the two seats: leather buckets, the cushions and the backs fluted across (lighter and darker bands), darker bolsters. The
          // backs' plates are the old K.seat's to the millimetre (no headrests: the car's years)
          for (const sd of [-1, 1]) { const z = sd * 0.33, x0 = -0.58, tl = 0.32, bh = 0.56, bx = (t) => x0 - 0.19 - Math.sin(tl) * bh * t, by = (t) => 0.31 + Math.cos(tl) * bh * t;
            K.box(x0, 0.21, z, 0.48, 0.12, 0.38, 0, LE2, LE, true, IN);
            for (let i = 0; i < 3; i++) face([[x0 - 0.17 + i * 0.13, 0.332, z - 0.13], [x0 - 0.17 + i * 0.13, 0.332, z + 0.13], [x0 - 0.11 + i * 0.13, 0.332, z + 0.13], [x0 - 0.11 + i * 0.13, 0.332, z - 0.13]], LE3, UP, IN);
            for (const s2 of [-1, 1]) K.box(x0, 0.26, z + s2 * 0.185, 0.46, 0.1, 0.05, 0, LE2, LE2, true, IN);
            K.plate([[bx(0), by(0), z - 0.23], [bx(1), by(1), z - 0.2], [bx(1), by(1), z + 0.2], [bx(0), by(0), z + 0.23]], 0.1, LE2, IN);
            for (let i = 0; i < 6; i++) { const t0 = 0.1 + i * 0.14, t1 = t0 + 0.13, w0 = 0.16 - t0 * 0.02, w1 = 0.16 - t1 * 0.02;
              face([[bx(t0) + 0.056, by(t0) + 0.018, z - w0], [bx(t0) + 0.056, by(t0) + 0.018, z + w0], [bx(t1) + 0.056, by(t1) + 0.018, z + w1], [bx(t1) + 0.056, by(t1) + 0.018, z - w1]], i % 2 ? LE3 : LE, [1, 0.3, 0], IN); }
            for (const s2 of [-1, 1]) K.plate([[bx(0.08) + 0.1, by(0.08), z + s2 * 0.195], [bx(0.08), by(0.08), z + s2 * 0.195], [bx(0.9), by(0.9), z + s2 * 0.18], [bx(0.9) + 0.08, by(0.9), z + s2 * 0.18]], 0.05, LE2, IN); }
          // behind them: the step up to the luggage deck under the fastback's glass, its four chrome runners, the stop rail across its front
          K.box(-1.21, 0.2, 0, 0.56, 0.4, 1.3, 0, CARP, CARP2, true, IN);
          for (const z of [-0.42, -0.14, 0.14, 0.42]) face([[-1.46, 0.604, z - 0.012], [-0.97, 0.604, z - 0.012], [-0.97, 0.604, z + 0.012], [-1.46, 0.604, z + 0.012]], CH, UP, IN);
          K.bar([-0.945, 0.625, -0.6], [-0.945, 0.625, 0.6], 0.009, CH, inn({ n: 3 }));
          // the tunnel: the gear lever (its leather gaiter, the round knob), the fly-off hand brake beside the driver
          K.cyl([-0.2, 0.37, 0], [-0.2, 0.425, 0], 0.05, LE2, inn({ n: 6, r2: 0.016 }));
          K.bar([-0.2, 0.41, 0], [-0.235, 0.53, 0], 0.007, CH, inn());
          K.cyl([-0.232, 0.52, 0], [-0.241, 0.555, 0], 0.021, BLK, inn({ n: 6, capB: PL3 }));
          K.bar([-0.36, 0.375, 0.085], [-0.54, 0.47, 0.085], 0.01, CH, inn()); K.bar([-0.5, 0.449, 0.085], [-0.58, 0.491, 0.085], 0.015, BLK, inn({ n: 5 }));
          // the pedals
          for (const dz of [-0.1, 0, 0.1]) face([[0.5, 0.27, DZ + dz - 0.03], [0.5, 0.27, DZ + dz + 0.03], [0.525, 0.35, DZ + dz + 0.03], [0.525, 0.35, DZ + dz - 0.03]], dz > 0.05 ? CH : PL3, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): leather, a fluted insert, a chrome strip along the top, the arm rest, the
          // handle, the window's crank; behind the door the body's side trimmed alike
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.765, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', q = (e) => Object.assign({ dir }, oo, e);
            K.rect(-0.13, 0.52, z, 0.94, 0.4, LE2, q());
            for (let i = 0; i < 4; i++) K.rect(-0.39 + i * 0.16, 0.47, z - sd * 0.003, 0.15, 0.2, i % 2 ? LE3 : LE, q());
            K.rect(-0.13, 0.705, z - sd * 0.004, 0.92, 0.014, CH, q());
            K.box(-0.2, 0.6, z - sd * 0.03, 0.4, 0.04, 0.06, 0, LE2, LE, true, oo);
            K.bar([0.12, 0.655, z - sd * 0.006], [0.21, 0.655, z - sd * 0.03], 0.008, CH, { n: 3, inner: true, host });
            K.bar([0.14, 0.38, z - sd * 0.012], [0.2, 0.43, z - sd * 0.03], 0.007, CH, { n: 3, inner: true, host });
            K.rect(-0.78, 0.52, z, 0.3, 0.4, LE2, Object.assign({ dir }, IN)); } }
        // ---- under the bonnet: the long straight six (twin cams, three carburettors on the left, the exhaust's two manifolds on the right) ----
        { const o = { inner: true, part: 'body' }, ob = (n, e) => Object.assign({ n }, e || {}, o);
          const AL = [0.72, 0.73, 0.76], AL2 = [0.46, 0.47, 0.5], HO = [0.1, 0.1, 0.11], EX = [0.4, 0.29, 0.23], TK = [0.82, 0.82, 0.74], RD = [0.72, 0.12, 0.1], BR = [0.66, 0.53, 0.28], IR = [0.2, 0.2, 0.22];
          K.engine(0.85, 0.28, 0, { l: 0.85, w: 0.46, h: 0.44, cover: [0.72, 0.73, 0.76] });                             // (the block and the head; the smoke's place)
          K.rect(0.421, 0.52, 0, 1.08, 0.5, D, { dir: 'x', inner: true, part: 'body' });                                    // the bulkhead behind it
          for (const sd of [-1, 1]) K.cyl([0.49, 0.698, sd * 0.083], [1.21, 0.698, sd * 0.083], 0.09, AL, ob(8, { capA: AL2, capB: AL2 }));   // its two polished cam covers
          K.box(1.295, 0.3, 0, 0.04, 0.34, 0.34, 0, AL2, AL, true, o);                                                    // the timing chest on its nose, the thermostat's housing on it
          K.box(1.3, 0.64, 0.01, 0.06, 0.04, 0.07, 0, AL, null, true, o);
          K.cyl([1.315, 0.36, 0], [1.345, 0.36, 0], 0.075, IR, ob(8, { capA: null }));                                    // the crank's pulley; the pump's nose and the fan on it
          K.cyl([1.315, 0.5, 0], [1.4, 0.5, 0], 0.036, AL2, ob(5, { capA: null, capB: null }));
          K.cyl([1.4, 0.5, 0], [1.414, 0.5, 0], 0.14, [0.14, 0.14, 0.15], ob(8, { capB: [0.2, 0.2, 0.22] }));
          // the intake side: the log under the head's ports, the three carburettors hanging on it; the long air box over them, its trumpet to the nose
          K.cyl([0.5, 0.455, -0.285], [1.2, 0.455, -0.285], 0.042, AL, ob(6));
          for (const x of [0.6, 0.85, 1.1]) K.box(x, 0.4, -0.365, 0.1, 0.092, 0.09, 0, AL2, AL, true, o);
          K.deli('filter_zraka', () => { K.box(0.85, 0.5, -0.36, 0.64, 0.06, 0.13, 0, [0.13, 0.13, 0.14], [0.22, 0.22, 0.24], true, o);
            K.bar([1.17, 0.53, -0.36], [1.62, 0.5, -0.41], 0.034, HO, ob(K.hi ? 6 : 4)); });
          // the exhaust side: two manifolds of three, a down pipe from each
          for (const [x0, x1] of [[0.5, 0.8], [0.9, 1.2]]) { K.cyl([x0, 0.42, 0.265], [x1, 0.42, 0.265], 0.038, EX, ob(5));
            K.bar([x0 + 0.05, 0.41, 0.265], [x0 - 0.04, 0.22, 0.235], 0.032, EX, ob(5)); }
          // the radiator behind the mouth: its header tank, its core, the hoses over and under the fan; the tubes of its frame
          K.box(1.96, 0.3, 0, 0.06, 0.28, 0.62, 0, [0.12, 0.12, 0.13], null, false, o);
          K.box(1.955, 0.58, 0, 0.07, 0.05, 0.5, 0, BR, null, true, o);
          K.rect(1.928, 0.44, 0, 0.56, 0.24, [0.2, 0.2, 0.21], { dir: '-x', inner: true, part: 'body' });
          K.bar([1.325, 0.665, 0.02], [1.52, 0.705, 0.11], 0.028, HO, ob(5)); K.bar([1.52, 0.705, 0.11], [1.925, 0.607, 0.14], 0.028, HO, ob(5));
          K.bar([1.315, 0.39, -0.13], [1.6, 0.36, -0.2], 0.028, HO, ob(5)); K.bar([1.6, 0.36, -0.2], [1.93, 0.34, -0.2], 0.028, HO, ob(5));
          for (const sd of [-1, 1]) { K.box(1.33, 0.2, sd * 0.54, 0.74, 0.5, 0.04, 0, D, null, true, o);                  // the inner wings (no tyre in the bay)
            K.bar([1.7, 0.66, sd * 0.52], [1.96, 0.6, sd * 0.31], 0.016, IR, ob(4)); }
          // on the bulkhead, the driver's side: the brake servo, its cylinder and reservoir; the battery low beside the block
          K.cyl([0.424, 0.63, 0.37], [0.5, 0.63, 0.37], 0.09, IR, ob(8, { capA: null, capB: [0.27, 0.27, 0.29] }));
          K.cyl([0.5, 0.63, 0.37], [0.6, 0.63, 0.37], 0.024, AL, ob(5, { capA: null }));
          K.box(0.56, 0.65, 0.37, 0.05, 0.05, 0.05, 0, TK, [0.12, 0.12, 0.13], true, o);
          K.deli('akumulator', () => { K.box(0.62, 0.2, 0.4, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            if (K.hi) { for (const dz of [-0.04, 0.04]) K.box(0.62, 0.37, 0.4 + dz, 0.026, 0.02, 0.026, 0, dz < 0 ? RD : AL, null, true, o);   // (its terminals, the live lead up to the bulkhead)
              K.bar([0.62, 0.385, 0.36], [0.44, 0.5, 0.46], 0.008, RD, ob(3)); } });
          // the coolant's tank and the washer's bottle on the wings; the distributor at the block's back corner
          K.cyl([1.55, 0.44, -0.45], [1.55, 0.6, -0.45], 0.05, BR, ob(6, { capA: null }));
          K.box(1.78, 0.42, 0.42, 0.12, 0.14, 0.08, 0, TK, [0.15, 0.3, 0.6], true, o);
          K.cyl([0.47, 0.5, -0.275], [0.47, 0.6, -0.275], 0.04, IR, ob(6, { capA: null, capB: [0.4, 0.18, 0.1] }));
          for (const id of ['turbo', 'cip']) K.deli(id, () => {});                                                        // (the garage's snail on the exhaust side, its box on the block: none stock)
          if (K.hi) {   // the small things
            for (let i = 0; i < 6; i++) { const x = 0.555 + i * 0.118;
              K.box(x, 0.728, 0, 0.022, 0.03, 0.022, 0, HO, null, true, o);                                               // a plug's cap in the valley between the cams, the leads' tube over them
              K.bar([x, 0.5, -0.225], [x, 0.47, -0.27], 0.026, AL, ob(4));                                                // its port's runner from the log; its port into the manifold
              K.bar([x, 0.44, 0.225], [x, 0.425, 0.26], 0.026, EX, ob(4)); }
            K.bar([0.5, 0.765, 0], [1.16, 0.765, 0], 0.011, HO, ob(4));
            K.bar([0.47, 0.6, -0.275], [0.465, 0.72, -0.12], 0.011, HO, ob(3)); K.bar([0.465, 0.72, -0.12], [0.5, 0.765, 0], 0.011, HO, ob(3));
            K.cyl([1.1, 0.78, -0.083], [1.1, 0.797, -0.083], 0.03, AL2, ob(6, { capA: null }));                           // the oil filler's cap on a cam cover
            K.bar([0.75, 0.5, 0.235], [0.76, 0.66, 0.25], 0.005, AL, ob(3)); K.box(0.76, 0.66, 0.25, 0.02, 0.012, 0.012, 0, [0.9, 0.75, 0.12], null, true, o);   // the dipstick
            K.cyl([0.7, 0.3, -0.275], [0.7, 0.405, -0.275], 0.042, [0.22, 0.28, 0.4], ob(6, { capB: null }));             // the oil filter's canister under the log
            K.cyl([1.2, 0.38, -0.3], [1.36, 0.38, -0.3], 0.05, IR, ob(6, { capB: AL2 }));                                 // the dynamo, its belt from the crank's pulley over the pump's
            K.bar([1.33, 0.36, -0.05], [1.35, 0.38, -0.27], 0.012, HO, ob(3)); K.bar([1.35, 0.4, -0.27], [1.33, 0.52, -0.02], 0.012, HO, ob(3));
            K.cyl([1.955, 0.63, 0.1], [1.955, 0.648, 0.1], 0.03, AL, ob(6, { capA: null }));                              // the radiator's cap; its fins
            for (let i = 0; i < 4; i++) K.rect(1.9275, 0.36 + i * 0.055, 0, 0.54, 0.012, [0.34, 0.34, 0.36], { dir: '-x', inner: true, part: 'body' });
            K.bar([0.55, 0.47, -0.418], [1.15, 0.47, -0.418], 0.006, AL, ob(3));                                          // the throttles' rod along the carburettors, the fuel's pipe under them
            K.bar([0.44, 0.36, -0.44], [1.14, 0.385, -0.39], 0.007, BR, ob(3));
            K.bar([0.43, 0.52, 0.33], [1.22, 0.26, 0.3], 0.014, IR, ob(4));                                               // the steering's column down to its rack
            for (const sd of [-1, 1]) { K.cyl([1.33, 0.7, sd * 0.5], [1.33, 0.716, sd * 0.5], 0.05, IR, ob(6, { capA: null, capB: AL2 }));   // the dampers' tops on the wings, the horns behind the mouth
              K.cyl([1.86, 0.4, sd * 0.4], [1.89, 0.4, sd * 0.4], 0.05, IR, ob(6, { capA: [0.3, 0.3, 0.32], capB: null })); }
            K.box(0.445, 0.58, -0.3, 0.045, 0.09, 0.15, 0, IR, [0.28, 0.28, 0.3], true, o);                               // the fuse box and the wiper's motor on the bulkhead, the loom along the wing
            K.cyl([0.424, 0.72, -0.38], [0.52, 0.72, -0.38], 0.038, AL2, ob(6, { capA: null }));
            K.bar([0.44, 0.66, -0.3], [0.5, 0.69, -0.49], 0.01, HO, ob(3)); K.bar([0.5, 0.69, -0.49], [1.7, 0.68, -0.5], 0.01, HO, ob(3));
            for (const dz of [-0.06, -0.11]) K.bar([0.49, 0.63, dz + 0.3], [0.424, 0.67, dz + 0.26], 0.013, HO, ob(3));  // the heater's two hoses from the head's back
          }
          for (const id of ['vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }                // (the garage's parts at the wheels: mounts)
        // ---- the underbody (the inner block, as the garage's hidden parts are: seen from below on the lift; the outer shell stays as it
        // was, triangle for triangle). A steel monocoque of the 1960s, the six in front, the drive at the back: the floor between the sills,
        // open along the middle (the gearbox's tunnel), raised over the engine bay, over the rear axle's bay and under the boot; the sump
        // under the six, the bell housing and the gearbox in the tunnel, the prop shaft to the differential in its cradle, a half shaft to
        // each rear hub, a lower wishbone at each wheel, the front crossmember and the steering rack, two frame rails forward and the
        // cradle's two members at the back (the garage's anti-roll bars' clamps sit on them: mounts.stabilizatorji), the tank under the
        // boot's left, a brake line along the left sill. Its exhaust: two pipes from the manifolds' down pipes under the gearbox, two
        // resonators in the tunnel, under the differential to two silencers in the tail and the two tips, on hangers; the garage's long
        // pipes (options 6, 9 and up) and its drum (any option) take their place. No springs, dampers or anti-roll bars of its own (the
        // garage's). Visoki: the differential's cover and nose, inboard discs, the shafts' joints, tubular wishbones' second legs, the
        // rack's tie rods, radius arms, the lines to each wheel, the fuel line, the tank's straps and plug, the spare wheel's well, the
        // sump's plug and ribs, the handbrake's cable, the floor's stiffening ribs ----
        K.part('body', () => { const U = {}, hi = K.hi, hw = K.hw, PAN = [0.075, 0.075, 0.085], FR = [0.16, 0.165, 0.18], IR = [0.26, 0.27, 0.29], UA = [0.6, 0.61, 0.63], CU = [0.52, 0.38, 0.22], EX = [0.4, 0.29, 0.23], SIL = [0.33, 0.33, 0.35];
          const face = (pts, col, out) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];   // (its corners turned so that it faces out)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, U); };
          const dn = (x0, x1, y, a0, b0, a1, b1, col, y1) => face([[x0, y, a0], [x1, y1 == null ? y : y1, a1], [x1, y1 == null ? y : y1, b1], [x0, y, b0]], col || PAN, [0, -1, 0]);   // (a floor from below: z a..b at x0, at x1)
          const wall = (x, y0, y1, z0, z1, dir) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], PAN, [dir, 0, 0]);   // (a step in it)
          const side = (x0, x1, y0, y1, z, dir, col) => face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col || PAN, [0, 0, dir]);
          const tub = (x0, x1, y0, y1, z0, z1, col) => { dn(x0, x1, y0, z0, z1, z0, z1, col); side(x0, x1, y0, y1, z0, -1, col); side(x0, x1, y0, y1, z1, 1, col);   // (a box open at its top: against the floor)
            for (const [x, d] of [[x0, -1], [x1, 1]]) face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, [d, 0, 0]); };
          const tube = (a, b, r, col, n) => K.bar(a, b, r, col, { n: n || 4 });
          const run = (P, r, col, n) => { for (let i = 1; i < P.length; i++) tube(P[i - 1], P[i], r, col, n); };
          const zb = (x) => L.prop(x, 'w') - 0.07, cz = (hw - 0.19) * 0.55;   // (the floor's edge inside the skin; the anti-roll bars' clamps)
          // the floor: the cabin's two halves and the tunnel between them, the engine bay's and the nose's, the rear axle's bay, the boot's
          for (const sd of [-1, 1]) { dn(-0.8, 0.6, 0.172, sd * 0.12, sd * 0.55, sd * 0.12, sd * 0.55); dn(-0.73, 0.6, 0.172, sd * 0.55, sd * 0.8, sd * 0.55, sd * 0.8);
            side(-0.8, 0.3, 0.172, 0.36, sd * 0.12, -sd); side(0.3, 0.6, 0.172, 0.465, sd * 0.12, -sd);
            wall(0.6, 0.172, 0.285, sd * 0.12, sd * 0.8, 1); wall(-0.8, 0.172, 0.5, sd * 0.12, sd * 0.55, -1); wall(-0.73, 0.172, 0.5, sd * 0.55, sd * 0.8, -1);
            side(-0.8, -0.73, 0.172, 0.5, sd * 0.55, -sd); side(-1.49, -0.8, 0.2, 0.5, sd * 0.55, -sd);
            dn(0.6, 0.95, 0.285, sd * 0.52, sd * 0.8, sd * 0.52, sd * 0.8);
            K.box(-1.52, 0.2, sd * 0.345, 0.08, 0.11, 0.41, 0, FR, FR, false, U); }   // (the boot floor's crossmember, a half each side of the pipes)
          dn(-0.8, 0.3, 0.36, -0.12, 0.12, -0.12, 0.12); wall(0.3, 0.36, 0.465, -0.12, 0.12, -1); dn(0.3, 0.6, 0.465, -0.12, 0.12, -0.12, 0.12); wall(0.6, 0.285, 0.465, -0.12, 0.12, -1);
          wall(-0.8, 0.36, 0.5, -0.12, 0.12, -1);
          dn(0.6, 1.71, 0.285, -0.52, 0.52, -0.52, 0.52); dn(1.71, 2.05, 0.285, -zb(1.71), zb(1.71), -zb(2.05), zb(2.05), PAN, 0.3);
          dn(-1.49, -0.8, 0.5, -0.55, 0.55, -0.55, 0.55); wall(-1.49, 0.31, 0.5, -0.55, 0.55, 1); dn(-2.08, -1.49, 0.31, -zb(-2.08), zb(-2.08), -zb(-1.49), zb(-1.49));
          // the six's sump, the bell housing, the gearbox and its tail, the prop shaft, the differential, the half shafts
          tub(0.72, 1.17, 0.2, 0.285, -0.1, 0.1, UA);
          K.cyl([0.6, 0.372, 0], [0.42, 0.366, 0], 0.085, UA, { n: hi ? 8 : 6, r2: 0.08, capA: null, capB: UA, inner: true });
          K.box(0.36, 0.29, 0, 0.14, 0.15, 0.16, 0, UA, UA, false, U); K.box(0.09, 0.29, 0, 0.42, 0.065, 0.14, 0, UA, UA, false, U);
          K.cyl([-0.12, 0.325, 0], [-0.26, 0.33, 0], 0.03, UA, { n: 5, capA: null, capB: IR, inner: true });
          tube([-0.26, 0.33, 0], [-1.0, 0.335, 0], 0.018, IR, hi ? 6 : 4);
          K.box(-1.11, 0.29, 0, 0.22, 0.17, 0.2, 0, IR, IR, false, U);
          for (const sd of [-1, 1]) tube([-1.11, 0.375, sd * 0.1], [-1.11, 0.33, sd * (hw - 0.1)], 0.018, IR, hi ? 5 : 4);
          // the frame: two rails forward from the toe board, the front crossmember, the rear cradle's two members; the wishbones, the rack
          for (const sd of [-1, 1]) { K.box(1.2, 0.165, sd * cz, 1.2, 0.04, 0.04, 0, FR, FR, false, U); K.box(-1.08, 0.165, sd * cz, 0.46, 0.04, 0.04, 0, FR, FR, false, U);
            for (const [ax, d] of [[1.33, 0.1], [-1.11, 0.12]]) { tube([ax + d, 0.195, sd * (cz + 0.02)], [ax, 0.2, sd * (hw - 0.1)], 0.014, IR);
              if (hi) tube([ax - d, 0.195, sd * (cz + 0.02)], [ax, 0.2, sd * (hw - 0.1)], 0.014, IR); } }
          K.box(1.33, 0.17, 0, 0.08, 0.04, 2 * cz + 0.12, 0, FR, FR, false, U);
          tube([1.52, 0.25, -0.3], [1.52, 0.25, 0.3], 0.022, IR, 5);
          // the tank under the boot's left, the brake line along the left sill to the rear axle's bay
          tub(-2.0, -1.62, 0.25, 0.31, -0.5, -0.18, SIL);
          run([[0.58, 0.29, -0.5], [0.58, 0.166, -0.5], [-0.78, 0.166, -0.5], [-0.82, 0.3, -0.5]], 0.005, CU, 3);
          // the exhaust: the stock pipes give way to the garage's long ones, the stock silencers to its drum. Each of the three (stock, the
          // garage's drum, the garage's long pipes) draws as many triangles: a part fitted leaves the inner block's count as it was (deli.test.js)
          const gp = exG === 6 || exG >= 9, cylc = (a, b, r) => K.cyl(a, b, r, SIL, { n: hi ? 8 : 6, capA: SIL, capB: SIL, inner: true });
          if (gp) { run([[0.86, 0.22, 0.235], [0.76, 0.225, 0.15], [0.66, 0.245, 0.03], [0.6, 0.26, -0.028]], 0.024, EX, 5);   // (the down pipes' legs to the long pipes' ends)
            run([[0.46, 0.22, 0.235], [0.47, 0.205, 0.17], [0.5, 0.2, 0.1], [0.55, 0.225, 0.05], [0.6, 0.26, 0.028]], 0.024, EX, 5); }
          else { run([[0.86, 0.22, 0.235], [0.6, 0.225, 0.13], [0.3, 0.25, 0.045], [-0.3, 0.25, 0.045]], 0.022, EX, 5);
            run([[0.46, 0.22, 0.235], [0.36, 0.195, 0.1], [0.2, 0.2, -0.045], [0, 0.25, -0.045], [-0.3, 0.25, -0.045]], 0.022, EX, 5); }
          for (const sd of [-1, 1]) {
            if (gp) { cylc([-0.3, 0.26, sd * 0.028], [-0.36, 0.26, sd * 0.028], 0.031);                                    // (a clamp on each long pipe, its stays from the bay's roof)
              run([[-0.9, 0.5, sd * 0.2], [-0.9, 0.3, sd * 0.06], [-0.9, 0.286, sd * 0.028]], 0.006, IR, 5); run([[-1.36, 0.5, sd * 0.2], [-1.36, 0.3, sd * 0.06], [-1.36, 0.286, sd * 0.028]], 0.006, IR, 5); }
            else { cylc([-0.3, 0.25, sd * 0.045], [-0.62, 0.25, sd * 0.045], 0.04);                                        // (a resonator in the tunnel, the pipe on under the differential)
              run([[-0.62, 0.25, sd * 0.045], [-0.85, 0.2, sd * 0.05], [-1.25, 0.2, sd * 0.06], [-1.5, 0.25, sd * 0.07], [-1.55, 0.25, sd * 0.07]], 0.02, EX, 5); }
            K.box(gp ? -0.33 : -0.46, gp ? 0.29 : 0.285, sd * (gp ? 0.028 : 0.045), 0.02, gp ? 0.07 : 0.075, 0.012, 0, IR, IR, true, U);   // (a hanger from the tunnel's roof)
            K.box(-1.36, gp ? 0.3 : 0.23, sd * (gp ? 0.2 : 0.065), 0.02, gp ? 0.2 : 0.27, 0.012, 0, IR, IR, true, U);                       // (a hanger from the bay's roof)
            if (gp) cylc([-1.56, 0.26, sd * 0.028], [-1.62, 0.26, sd * 0.028], 0.031);                                     // (the long pipe's clamp under the boot)
            else if (exG) cylc([-1.55, 0.25, sd * 0.07], [-1.9, 0.24, sd * 0.03], 0.026);                                  // (the pipe on to the garage's drum)
            else cylc([-1.55, 0.25, sd * 0.07], [-1.95, 0.25, sd * 0.07], 0.048);                                          // (a silencer in the tail, its tip after it)
            K.box(gp ? -1.59 : -1.75, gp ? 0.288 : 0.29, sd * (gp ? 0.028 : exG ? 0.05 : 0.07), 0.03, 0.02, 0.012, 0, IR, IR, true, U); }
          if (hi) { const DC = [0.42, 0.43, 0.45];
            K.cyl([-1.22, 0.375, 0], [-1.25, 0.375, 0], 0.07, UA, { n: 8, capA: null, capB: UA, inner: true });            // the differential's cover, its nose
            K.cyl([-1.0, 0.335, 0], [-0.94, 0.335, 0], 0.035, IR, { n: 6, capA: null, capB: IR, inner: true });
            K.cyl([-0.3, 0.33, 0], [-0.26, 0.33, 0], 0.03, DC, { n: 6, capA: DC, capB: null, inner: true });               // the prop shaft's front joint
            for (const sd of [-1, 1]) { K.cyl([-1.11, 0.375, sd * 0.1], [-1.11, 0.375, sd * 0.125], 0.12, DC, { n: 10, capA: DC, capB: DC, inner: true });   // an inboard disc, its caliper
              K.box(-1.02, 0.4, sd * 0.113, 0.06, 0.07, 0.05, 0, FR, FR, false, U);
              K.cyl([-1.11, 0.335, sd * (hw - 0.17)], [-1.11, 0.332, sd * (hw - 0.11)], 0.03, DC, { n: 5, capA: DC, capB: DC, inner: true });   // the half shaft's outer joint
              tube([1.52, 0.25, sd * 0.3], [1.45, 0.3, sd * (hw - 0.1)], 0.009, DC, 3);                                    // a tie rod
              tube([-1.11, 0.2, sd * (hw - 0.12)], [-0.62, 0.162, sd * 0.6], 0.012, IR, 4);                                // a radius arm forward to the floor
              run([[-0.82, 0.3, -0.5], [-0.95, 0.42, sd * 0.2], [-1.02, 0.42, sd * 0.14]], 0.005, CU, 3);                  // the brake line to each inboard caliper
              tube([0.58, 0.29, -0.5], [1.2, 0.29, sd * 0.5], 0.005, CU, 3);                                               // ... and to each front wheel
              tube([-0.3, 0.166, sd * 0.3], [-1.0, 0.3, sd * 0.3], 0.004, IR, 3);                                          // the handbrake's cable
              for (const x of [-0.45, -0.1, 0.25]) K.box(x, 0.164, sd * 0.42, 0.03, 0.008, 0.5, 0, PAN, PAN, false, U); }   // the floor's stiffening ribs
            for (const x of [-1.9, -1.72]) K.box(x, 0.244, -0.34, 0.025, 0.006, 0.33, 0, IR, IR, false, U);                // the tank's two straps, its plug
            K.cyl([-1.81, 0.242, -0.3], [-1.81, 0.25, -0.3], 0.016, DC, { n: 5, capA: DC, capB: null, inner: true });
            run([[-1.62, 0.3, -0.22], [-1.45, 0.48, -0.5], [-0.82, 0.48, -0.5], [-0.78, 0.166, -0.46], [0.58, 0.166, -0.46], [0.6, 0.29, -0.4]], 0.006, IR, 3);   // the fuel line forward
            K.cyl([-1.8, 0.245, 0.36], [-1.8, 0.31, 0.36], 0.17, PAN, { n: 10, capA: PAN, capB: null, inner: true });      // the spare wheel's well
            K.cyl([1.0, 0.192, 0], [1.0, 0.2, 0], 0.014, DC, { n: 5, capA: DC, capB: null, inner: true });                 // the sump's plug, its ribs
            for (const x of [0.8, 0.9, 1.1]) K.box(x, 0.195, 0, 0.012, 0.005, 0.2, 0, UA, UA, false, U);
          }
        }, { noCrush: true, inner: true });
      },
    },
  });
})();
