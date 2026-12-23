/* Vehicle 'jelen' — JELEN GT: a front-engined V12 grand tourer. Signature features: 1) a very long bonnet with a power bulge, 2) the
   cabin set far back over the rear axle, 3) a fastback roof ending in a short cut-off tail, 4) quad round tail lamps, 5) side vents
   behind the front wheels. L 4.55 W 1.94 H 1.30, wheelbase 2.70, overhangs F 0.85 R 1.00 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of each side's pair of round lenses (a stadium round both, under the cover; u out from the car's
  // middle, v up; metres round z 0.475, y 0.46): every option takes this outline
  const PAIR = [];
  for (let i = 0; i <= 3; i++) { const a = -Math.PI / 2 + Math.PI * i / 3; PAIR.push([0.062 + 0.038 * Math.cos(a), 0.038 * Math.sin(a)]); }
  for (let i = 0; i <= 3; i++) { const a = Math.PI / 2 + Math.PI * i / 3; PAIR.push([-0.062 + 0.038 * Math.cos(a), 0.038 * Math.sin(a)]); }
  VEHICLE_DEFS.push({
    id: 'jelen', name: 'JELEN GT', cat: 'sportni', ord: 3, drive: 'FR',
    desc: 'Gran turismo z V12 spredaj: dolg pokrov motorja, hiter in miren na dolgih ravninah.',
    phys: { mass: 1650, a: 1.42, b: 1.28, kI: 1.3, kw: 400, redline: 7500, idle: 800, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 4.36, rw: 0.33, cDrag: 0.34, len: 4.55, wid: 1.94, steerMax: 0.6,
      brakeK: 1.05, spinK: 0.3 },
    arc: { amax: 1.78, kv: 2, rmin: 4.6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.12, pwr: 0.08, out: 1.2, turn: 0.95, w: 0.99 },   // (the FR layer: lift-off and power rotation; its own liftP, pwr, out, turn, w)
    stats: { power: 9, grip: 8, weight: 3, drift: 7 },
    price: 60000, pk: 'ppo', field: ['jelen'],
    snd: { kind: 'v12', hz: 0.95, loud: 1.1 },
    expect: { t100: [3.28, 3.85], vmax: [245, 260], latG: [2.27, 2.37], d100: [21.9, 24.2] },
    partNames: { headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamps', tailR: 'right tail lamps', plate: 'number plate', wiperFront: 'windscreen wiper' },
    parts: { set: 'car', ht: 1.3, y0: 0.2,
      // (as KOLIBRI's: each side's pair of round head lamps a part of its own in the nose's fixed header, a hit on its corner knocks it
      // out; the quad tail lamps, two a side, likewise out of the cut-off tail; the number plate on the tail panel, the wipers on the cowl)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.13, h: 0.06, lx: 1.0, lz: -0.49, f: 0.24 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.13, h: 0.06, lx: 1.0, lz: 0.49, f: 0.24 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.6, f: 0.53 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.6, f: 0.53 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.35 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.04, lz: -0.05, f: 0.66 },
      },
      over: { doorL: { lx: -0.16, y: 0.78 }, doorR: { lx: -0.16, y: 0.78 }, mirrorL: { lx: 0, y: 0.93, on: 'doorL' }, mirrorR: { lx: 0, y: 0.93, on: 'doorR' } } },   // (the doors and their mirrors far back, where the look has them; each mirror on its door: goes with it)
    // where the garage's parts go (js/deli.js, look units): the wing on the short deck over the cut-off tail, in the tailgate (it opens
    // and goes with it); the head lamps in the place of each side's pair of lenses (every option in their stadium, PAIR), in the lamps'
    // parts; the rims
    mounts: {
      krilo: { x: -2.2, w: 0.84, part: 'trunk', front: -1.87 },
      zarometi: { x: 2.27, y0: 0.46, lean: 0, zc: 0.475, yc: 0.46, s: 0.32, hosts: ['headL', 'headR'], shape: PAIR, bulge: 0.012, ringW: 0.004 },
      platisca: {},
      // (sklop 2, js/deli/spredaj.js) the kit round the nose and the tail (in place of the splitter: the second and the fourth keep it;
      // the skirts between the arches; the rear pieces 3 cm under the valance: the four pipes stand over them, the diffuser between the
      // inner two), the bonnet's top from the cowl to the nose's fall (in place of the power bulge: the fifth and the sixth a bulge of
      // their own as long; the top's cells three times as many, it bends at the bonnet's knees), the grille's face in the oval mouth (in
      // place of its two bars), the indicators in place of the stock ones (on the bumper over the brake ducts; the nose's amber side
      // markers go with them), low on the front wings ahead of the doors (under the decals), on the valance's top and the mirrors; the
      // rally lamps on the bumper in front of the mouth, in front of the nose's lamps (their tube under them, its short feet on the mouth's
      // face over the tow eye), in the mouth, at the roof's front edge, a pod on the nose over its lamps
      aero: { xf: 2.27, xr: -2.28, w: 0.7, yf: 0.2, yr: 0.22, sill: [-0.9, 0.95], ws: 0.905, ys: 0.17, lipF: [2.17, 0.12, 0.2, 0.085, 1.38], exh: [0.4, 0.048] },
      hauba: { x0: 0.2, x1: 1.78, w: 0.7, bulge: 1.2, cells: 3 },
      maska: { x: 2.273, y0: 0.3, lean: 0, yc: 0.3, w: 0.84, h: 0.17, part: 'bumperF' },
      zmigavci: { front: { x: 2.273, y: 0.355, z: 0.61, w: 0.1, h: 0.025, part: 'bumperF' }, side: { x: 0.44, y: 0.56, z: 0.934, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.281, y: 0.46, z: 0.52, part: 'bumperR' }, mirror: { x: 0.0455, y: 0.908, z: 0.985, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.27, 0.3, 0.3], nose: [2.257, 0.49], intake: [2.273, 0.3, 0.9, 0.19], roof: [-0.56, 0.6], pod: [2.25, 0.51, 0.75, 0.62], foot: 0.34, part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of the quad round ones (each side's pair in one room across both rings: its design
      // turned on its side, the round options two side by side as the stock), a bar across the tail between them (in the body); the
      // exhaust between the stock pipes' places (the quad option on them), its flap valves; the boot lid's top on the short deck between
      // the wing and the glass (no window: the fastback's glass is long and bent); the tow points on the faces (in front on the mouth's
      // corner, clear of the grille, the ducts and the lips' top; behind on the valance between the pipes); the mudflaps behind the
      // wheels in the wings' and the quarters' parts, the sills' guards between the arches
      zadnje_luci: { x: -2.262, zc: 0.5775, yc: 0.78, w: 0.14, h: 0.3, s: 1.33, shape: [[-0.205, -0.085], [-0.205, 0.085], [0.205, 0.085], [0.205, -0.085]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.279, y: 0.78, w: 0.36, part: 'body' } },
      auspuh: { x: -2.31, y: 0.31, z: 0.465, r: 0.045, len: 0.2, part: 'body', valve: true, round: { x: [-1.93, -1.1], z: 0.27 } },   // (round: the centre exits' pipes beside the tank's foot, |z| to 0.18, and the differential, to 0.11)
      prtljaznik: { x: [-2.02, -1.8], w: 0.7, part: 'trunk' },
      vlecne_kljuke: { f: [2.273, 0.32, -0.47], r: [-2.282, 0.33, 0.2] },
      lovilci_blata: { x: [1.045, -1.655], z: [0.68, 0.93], y: [0.37, 0.07], sill: [-0.86, 0.94, 0.18, 0.89], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) no sunroof and no roof scoop: the roof is short (0.56 m between the windscreen and the fastback's glass; the
      // windows are up to 0.6 m long, the sliding ones slide back onto the glass, the longest scoops are a metre long); the aerials on
      // the roof (the rod by its right edge, the fins and the pucks on its middle, ahead of the louvres' blade; the stub and the whip
      // behind the rally lamps' bar), the louvres on the fastback's glass (its lower part, short of the roof's edge: their blade clear of
      // the whips), in the tailgate's part
      antena: { x: -0.98, z: 0.6, fin: [-1.04, 0], front: [-0.66, 0.5], whip: -0.62 },
      zaluzije: { x0: -1.76, y0: 0.9985, x1: -1.2, y1: 1.2266, w: 0.57, part: 'trunk' },

      // (js/deli/bok.js) the mirrors (the stock one's housing; the garage's 4 cm on, on a foot on the black sail), the doors (inside
      // their shut lines, the sill to the belt's front end; the handle; the glass from the B-pillar to the sail and the A-pillar, its
      // frame), the brakes, the wheel nuts (five: the rims' five spokes)
      ogledala: { x: 0.0, y: 0.93, z: 0.985, w: 0.09, h: 0.07, d: 0.13, fwd: 0.04, up: 0.01, sail: [[0.13, 0], [-0.03, 0], [0.13, 0.55]] },
      vrata: { x: [-0.85, 0.13], y: [0.33, 0.81], handle: [-0.71, 0.7975, 0.937, 0.14, 0.025], win: [[-0.07, 0.04], [0.12, 0.58], [-0.52, 0.86], [-0.808, 0.92], [-0.808, 0.04]],
        frame: [-0.84, -0.81, 0.9, 0.97] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the short deck, the roof and the long bonnet (to the nose's lamp covers),
      // the outboard ones beside the power bulge; the decals over the band under the belt (the doors, the front wings between the doors
      // and the vents, the rear quarters behind the arches' flares), on the bonnet each side of the bulge, on the roof; the sun strip
      // across the windscreen's top; the calipers; the fuel cap on the right rear quarter over the arch's flare (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.29, 0.47], x: [[-2.26, -1.8], [-1.08, -0.52], [0.16, 2.12]] },
      nalepke: { side: [[-0.82, 0.1], [0.18, 0.62], [-2.0, -1.45]], y: [0.6, 0.78], hood: { x: [1.1, 1.78], z: [0.31, 0.6] }, roof: { x: [-1.04, -0.6] } },
      soncni_pas: { x: [-0.52, -0.41] }, zamasek: { x: -1.02, y: 0.78, z: 0.949, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js: the bay has no floor, so each stands on the V12: the filter on the block's left
      // bank, its duct to the front; the turbo on the block's front over the cam cover; the ECU on the block's right bank; the battery
      // in the boot, on the luggage floor behind the axle (stock in a front-engined grand tourer))
      filter_zraka: { x: 0.95, y: 0.593, z: -0.22 }, akumulator: { x: -1.85, y: 0.442, z: 0.42 }, turbo: { x: 1.25, y: 0.593, z: 0.1 }, cip: { x: 0.8, y: 0.593, z: 0.2 },
      vzmeti: { in: 0.17, top: 0.72 }, amortizerji: { in: 0.17, top: 0.72 }, stabilizatorji: { in: 0.17, floor: [0.27, 0.21] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft from the cut-off tail to the nose: the fastback's glass and the deck
    // are one tailgate (the trunk, taken out to the roof's rear edge), the bonnet a clamshell between the wings with the power bulge on it
    // (a skin of its own, the scoop at its front); the doors long and far back, the side glass running back into the sails; the details
    // on top: the vents behind the front wheels, the swept lamps, the low oval mouth, the quad round tail lamps over a black valance and
    // its four pipes; the bulge's top in the stripe's colour (the livery: the paint when the car has no stripe)
    look: {
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin, its V12's bay and its underside, cut to the inner block's limit for every car, the user's decision 22. 12.: Normalni 1399, Visoki 1747; its cabin: the dashboard with its dials, the wheel, the seats' dress, the doors' cards: the inner block over a car's 800, as KOLIBRI's Visoki; drawn only once a door opens, a pane breaks or a part is off)
      body: { roofY: 1.3,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.28, 0.83, 0.25, 0.7, 0.77, 0.915, 0.012, 'b', 0.1],      // the cut-off tail: the lamps' face
          [-2.22, 0.9, 0.22, 0.745, 0.83, 0.965, 0.016, 'b', 0.12],         // the lip over it
          [-2.02, 0.945, 0.2, 0.775, 0.85, 0.94, 0.02, 'b', 0.14],          // the short deck
          [-1.8, 0.965, 0.19, 0.8, 0.835, 0.965, 0.022, 'gr', 0.15],        // the fastback's glass from here
          [-1.36, 0.97, 0.17, 0.84, 0.76, 1.13, 0.028, 'gr', 0.16],         // the hips at their widest, over the rear axle
          [-1.08, 0.95, 0.17, 0.855, 0.695, 1.252, 0.033, 'r', 0.16],       // the roof's rear edge
          [-0.7, 0.93, 0.17, 0.86, 0.66, 1.267, 0.033, 'r', 0.16],          // the roof's top
          [-0.52, 0.925, 0.17, 0.855, 0.65, 1.264, 0.033, 'gf', 0.16],      // the windscreen's top
          [0.16, 0.925, 0.17, 0.81, 0.83, 0.915, 0.03, 'b', 0.16],          // its base: the cowl
          [0.95, 0.945, 0.17, 0.76, 0.865, 0.87, 0.04, 'b', 0.16],          // the long bonnet: behind the front wheel (the vents)
          [1.42, 0.95, 0.17, 0.73, 0.865, 0.83, 0.04, 'b', 0.15],           // over the front axle
          [1.86, 0.93, 0.16, 0.65, 0.84, 0.765, 0.035, 'b', 0.13],
          [2.12, 0.87, 0.16, 0.555, 0.76, 0.68, 0.025, 'b', 0.12],          // the lamps on the wings' tips
          [2.24, 0.78, 0.17, 0.475, 0.66, 0.585, 0.015, 'b', 0.11],
          [2.27, 0.7, 0.2, 0.425, 0.58, 0.5, 0.01, 'b', 0.09]],             // the nose: the mouth's face
        eye: { x: -0.98, y: 1.06 },
        wz: 0.155,                                                          // (the wide rear tyres inside the hips)
        door: [0.14, -0.86], bumpY: [0.4, 0.52],
        crush: { x0: -1.35, x1: -0.3, z: 0.7 },                             // (the roof between the fastback's middle and the windscreen)
      },
      wheels: { style: 'std', spokes: 5, w: 0.25, wR: 0.29, rimK: 0.7, rim: [0.7, 0.71, 0.74], cap: [0.16, 0.16, 0.17], gap: 0.045 },
      // the fastback's glass and the deck are the tailgate (the trunk out to the roof's rear edge; its top only: the sails stay with the
      // quarters); the bonnet ends where the bumper starts: the nose's top in front of it is the body's (a fixed header with the lamps and
      // their covers: the bonnet's piece lies flat, without the nose's downturned tip)
      regions: (std) => { const xb = std.find(r => r.part === 'bumperF').x[0];
        return std.map(r => r.part === 'trunk' ? Object.assign({}, r, { x: [r.x[0], -1.08], bands: ['edge', 'crown'] })
          : r.part === 'hood' ? Object.assign({}, r, { x: [r.x[0], xb] }) : r); },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1], CH = K.chrome, SILL = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), LC = [0.74, 0.77, 0.82];
        // ---- the shell: the paint; the windscreen and the side glass (forward to the A-pillar, back into the sail: the quarter window), the
        //      fastback's glass; the sills a darker shade, black in the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : SILL;
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          if (kind === 'gr') return (e >= 3 && e <= 5) || ((e === 2 || e === 6) && at.x > -1.33) ? G : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, high: 'body' } } });
        const D2 = L.decal;
        // ---- the glasshouse: the A-pillars in the paint, a black frame under the roof's edge, the B-pillar black (one run of glass), the
        //      quarter window's rear edge slanting into the sail, the mirror's black sail at the window's front corner, a chrome belt line ----
        D2.band([[-0.52, 0.86], [0.16, 0.6], [0.16, 1], [-0.52, 1]], P, null, 0.01);
        D2.band([[-1.12, 0.93], [-0.52, 0.93], [-0.52, 1], [-1.12, 1]], B, null, 0.008);
        D2.band([[-0.89, 0], [-0.83, 0], [-0.83, 1], [-0.89, 1]], B, null, 0.01);
        D2.band([[-1.36, 0], [-1.3, 0], [-1.1, 1], [-1.36, 1]], P, null, 0.01);
        D2.band([[-0.06, 0], [0.16, 0], [0.16, 0.62]], B, null, 0.009);
        D2.band([[-1.3, 0], [0.14, 0], [0.14, 0.04], [-1.3, 0.04]], CH, null, 0.008);
        // the fastback's glass framed in the paint (narrower than the deck)
        for (const sd of [-1, 1]) D2.top([[-1.8, sd * 0.83], [-1.08, sd * 0.695], [-1.08, sd * 0.57], [-1.8, sd * 0.67]], P, 0.008);
        // ---- the sides: the vents behind the front wheels (a black gill, two fins over it), the doors' shut lines and handles ----
        D2.side([[0.66, 0.44], [0.98, 0.44], [1.06, 0.62], [0.74, 0.62]], B, null, 0.006);
        for (const y of [0.5, 0.56]) { const s = (y - 0.44) * 0.444; D2.side([[0.66 + s, y - 0.01], [0.98 + s, y - 0.01], [0.98 + s + 0.009, y + 0.01], [0.66 + s + 0.009, y + 0.01]], P, null, 0.011); }
        for (const x of [0.14, -0.86]) D2.side([[x - 0.006, 0.32], [x + 0.006, 0.32], [x + 0.006, 0.84], [x - 0.006, 0.84]], K.shade(P, 0.45), null, 0.004);
        K.deli('vrata', () => D2.side([[-0.78, 0.785], [-0.64, 0.785], [-0.64, 0.81], [-0.78, 0.81]], B, null, 0.006));   // (the garage's doors in their place: mounts.vrata, their own handles)
        const zm = K.fitted && K.fitted.zmigavci;   // (the garage's indicators: the stock ones go, the nose's side markers with them)
        if (!zm) D2.side([[1.98, 0.42], [2.08, 0.42], [2.08, 0.445], [1.98, 0.445]], AMB, null, 0.006);     // (the side markers: amber in the nose,
        D2.side([[-2.08, 0.6], [-1.98, 0.6], [-1.98, 0.625], [-2.08, 0.625]], [0.6, 0.06, 0.05], null, 0.006);   //  red in the tail)
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, the fuel cap)
        K.deli('soncni_pas', () => {});   // (stock: none; the garage's across the windscreen's top)
        // the hips: a lip round each rear arch, proud of the flank (they leave with the quarters)
        for (const sd of [-1, 1]) K.flare(K.rx, 0.375, 0.445, sd * 0.955, sd * 0.99, P, { n: 6, a0: 0.12, a1: Math.PI - 0.2 });
        // ---- the power bulge down the bonnet's middle (a skin on the crown), its scoop's mouth at the front ----
        //      (the garage's bonnet top in its place: mounts.hauba)
        K.part('hood', () => K.deli('hauba', () => {
          const rows = [[0.3, 0.022, 0.27, 0.2], [0.95, 0.048, 0.27, 0.19], [1.42, 0.048, 0.26, 0.18], [1.88, 0.032, 0.2, 0.135]];
          const rings = rows.map(([x, h, wb, wt]) => { const y = L.topY(x, 0); return [[x, y - 0.012, -wb], [x, y + h, -wt], [x, y + h, wt], [x, y - 0.012, wb]]; });
          K.skin(rings, (k, e) => e === 1 ? K.strp : P, P, B);              // (its top in the stripe's colour: the livery)
          K.rect(1.885, L.topY(1.88, 0) + 0.014, 0, 0.25, 0.024, D, { dir: 'x' });   // (the scoop's mesh)
        }));
        // ---- the nose: the wide oval mouth (the bumper's: an octagon, two bars across it), the indicators, the brake ducts, the splitter;
        //      the lamps in the wings' tips (two round lenses a side), their covers swept back over the wings; the wipers ----
        K.part('bumperF', () => {
          const oct = [[-1, -0.55], [-0.82, -1], [0.82, -1], [1, -0.55], [1, 0.55], [0.82, 1], [-0.82, 1], [-1, 0.55]];
          K.face(oct.map(([u, v]) => [2.273, 0.3 + v * 0.095, -u * 0.52]), B);
          K.deli('maska', () => { for (const y of [0.272, 0.328]) K.rect(2.276, y, 0, 0.96, 0.014, [0.24, 0.24, 0.26]); });   // (the garage's grille in the mouth: mounts.maska)
          K.deli('aero', () => K.box(2.17, 0.12, 0, 0.2, 0.035, 1.38, 0, B));   // the splitter (the garage's kit in its place: mounts.aero)
          for (const sd of [-1, 1]) { K.rect(2.273, 0.27, sd * 0.61, 0.1, 0.08, B); if (!zm) K.rect(2.273, 0.355, sd * 0.61, 0.1, 0.025, AMB); }   // (the brake ducts, the indicators)
          K.rect(2.273, 0.4, 0, 1.36, 0.008, K.shade(P, 0.45));                // (its shut line under the lamps)
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's on the bumper, the nose, the mouth, the roof: mounts.relijske_luci)
        }, { hinge: [[2.2, 0.2, -0.7], [2.2, 0.2, 0.7]] });
        K.deli('zmigavci', () => {});   // (the stock ones above; the garage's on the bumper over the ducts, the wings, the valance, the mirrors)
        for (const sd of [-1, 1]) {   // (the body's: the covers lie on the nose's top, ahead of the bonnet's edge; the lenses in its face)
          D2.top([[2.268, sd * 0.37], [2.268, sd * 0.575], [2.13, sd * 0.745], [2.13, sd * 0.52]], LC, 0.006, { host: 'body' });
        }
        // (each side's pair a part of its own: headL, headR; the garage's lamp in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const z of [0.425, 0.525]) K.headLamp(2.276, 0.462, sd * z, 0.035, { ring: D, n: 8, host: sd < 0 ? 'headL' : 'headR' }); });
        const onTop = (x, z) => [x, L.topY(x, z) + 0.012, z];
        for (const z of [-0.33, 0.27]) K.bar(onTop(0.11, z - 0.27), onTop(0.07, z + 0.27), 0.008, B, { n: 4, part: 'wiperFront' });   // (the wipers on the glass's foot)
        // ---- the tail: the quad round lamps in silver rings (the lit lenses are the tail mesh), the plate; the bumper's black valance
        //      low down, four pipes in chrome rings out of it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) for (const z of [0.475, 0.68]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (each side's pair a part of its own, its rings with it;
          K.discX(-2.283, 0.78, sd * z, 0.088, 10, [0.5, 0.51, 0.54], -1, { host: tp }); K.tailLamp(-2.284, 0.78, sd * z, 0.146, 0.146, { round: true, host: tp }); } });   //  the garage's in their place: mounts.zadnje_luci)
        K.box(-2.279, 0.54, 0, 0.006, 0.09, 0.46, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the plate: a thin plate, a part of its own)
        K.part('trunk', () => { K.deli('krilo', () => {}); K.deli('prtljaznik', () => {}); K.deli('zaluzije', () => {}); });   // (the garage's wing and lid on the deck, the louvres on the glass: none stock)
        K.part('bumperR', () => {
          K.rect(-2.282, 0.33, 0, 1.4, 0.15, B, { dir: '-x' });                // the black valance the pipes come out of
          K.rect(-2.2815, 0.52, 0, 1.62, 0.008, K.shade(P, 0.45), { dir: '-x' });   // (its shut line)
        }, { hinge: [[-2.2, 0.45, -0.7], [-2.2, 0.45, 0.7]] });
        K.deli('vlecne_kljuke', () => {});   // (stock: none; the garage's on the mouth's corner and the valance)
        K.deli('auspuh', () => { for (const sd of [-1, 1]) for (const z of [0.4, 0.53]) { K.exhaust(-2.31, 0.31, sd * z, 0.036, 0.2, { part: 'body' }); K.discX(-2.306, 0.31, sd * z, 0.048, 8, CH, -1, { part: 'body' }); } });   // (the garage's in their place: mounts.auspuh)
        K.deli('lovilci_blata', () => {});   // (stock: none; the garage's behind the wheels, the sills' guards)
        // the dashboard's far wall under the windscreen's foot, in the outer shell (the glass hides it from outside), facing the driver: the
        // cockpit's own dashboard stops well short of a windscreen this far ahead (no looking down into the bonnet's hollow at the wheels)
        K.face([[0.15, 0.7, -0.85], [0.15, 0.7, 0.85], [0.15, 0.82, 0.86], [0.15, 0.92, 0.62], [0.15, 0.92, -0.62], [0.15, 0.82, -0.86]], [0.13, 0.13, 0.14], { part: 'body' });
        // ---- the mirrors on the doors' front corners ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.0, 0.93, sd * 0.985, { w: 0.09, h: 0.07, d: 0.13 }); });   // (the garage's in their place: mounts.ogledala)
        K.part('body', () => K.deli('antena', () => {}));   // (stock: none; the garage's on the roof)
        // ---- the hinges: the bonnet at the cowl, the tailgate at the roof's edge, the doors at their front edges ----
        K.hinge('hood', [0.18, 0.94, -0.7], [0.18, 0.94, 0.7]);
        K.hinge('trunk', [-1.08, 1.26, -0.6], [-1.08, 1.26, 0.6]);
        K.hinge('doorL', [0.12, 0.4, -0.92], [0.12, 0.82, -0.92]); K.hinge('doorR', [0.12, 0.4, 0.92], [0.12, 0.82, 0.92]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a grand tourer's cabin for two, low and
        //      far back, in tan hide. The two seats (K.seat) and the tunnel stand as before: all that is added stays under the seats' backs
        //      and nothing hangs from the roof (no interior mirror, no headrests over the backs: the roof field's room, crash.test.mjs).
        //      The V12 behind the front axle with its two plenums, the inner wings over the front wheels, the radiator in the nose ----
        for (const sd of [-1, 1]) K.seat(-0.92, 0.4, sd * 0.37, { w: 0.5, back: 0.62, tilt: 0.3, col: [0.5, 0.32, 0.19] });   // (tan hide)
        { const IN = { inner: true, part: 'body' }, HIDE = [0.5, 0.32, 0.19], HIDE2 = [0.4, 0.25, 0.15], HIDE3 = [0.58, 0.39, 0.24], PL = [0.1, 0.1, 0.11], PL2 = [0.17, 0.17, 0.18], PL3 = [0.26, 0.26, 0.28];
          const CARP = [0.2, 0.13, 0.09], BLK = [0.035, 0.035, 0.04], AL = [0.66, 0.67, 0.7], WOOD = [0.36, 0.2, 0.09], WH = [0.93, 0.93, 0.9], RED = [0.85, 0.12, 0.08], BK = [-1, 0, 0], UP = [0, 1, 0], DZ = -0.37;
          const inn = (x) => Object.assign({ n: 4 }, IN, x);
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const bk = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);   // (a flat piece facing the seats)
          const top = (y, x0, x1, z0, z1, col) => face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, UP, IN);   // (a flat piece facing up)
          // (all of it cut to the inner block's limit, the user's decision 22. 12.: each piece the least that still reads as itself)
          // the carpet over the floor, the footwells' wall under the dashboard, the wall behind the seats up to the luggage floor, the
          // luggage floor under the tailgate, over the axle
          // (the carpet rises towards the back: over the underside's pan, which slopes under the seats)
          face([[-1.36, 0.306, -0.78], [0.13, 0.215, -0.78], [0.13, 0.215, 0.78], [-1.36, 0.306, 0.78]], CARP, UP, IN);
          bk(0.125, 0.215, 0.62, -0.8, 0.8, CARP);
          face([[0.14, 0.215, -0.8], [0.14, 0.215, 0.8], [0.14, 0.7, 0.8], [0.14, 0.7, -0.8]], PL, [1, 0, 0], IN);   // (the bulkhead's face towards the engine: no carpet seen behind the V12 with the bonnet open)
          face([[-1.345, 0.305, -0.78], [-1.345, 0.305, 0.78], [-1.345, 0.44, 0.78], [-1.345, 0.44, -0.78]], CARP, [1, 0, 0], IN);
          top(0.44, -2.15, -1.345, -0.65, 0.65, D);
          // the rear wheel houses from the cabin's side (the tubs under the arches are drawn from outside only: no wheel seen behind the
          // seats): each its front, its shoulder and its top from the inner wall out to the quarter, and the inner wall
          for (const sd of [-1, 1]) { const Q = [[-0.89, 0.25], [-0.93, 0.56], [-1.1, 0.72], [-1.67, 0.72]], zi = sd * 0.615, zo = sd * 0.86;
            for (let i = 0; i < 3; i++) { const [a, b] = Q[i], [c, d] = Q[i + 1]; face([[a, b, zi], [a, b, zo], [c, d, zo], [c, d, zi]], CARP, [d - b + 0.01, a - c, 0], IN); }
            face(Q.concat([[-1.67, 0.37]]).map(([x, y]) => [x, y, zi]), CARP, [0, 0, -sd], IN); }
          // the tunnel between the seats, its top in hide; the console rising from it to the dashboard's middle
          top(0.44, -1.15, 0.05, -0.12, 0.12, HIDE2);   // (its walls down to the carpet, not under it; its ends in the footwells' wall and behind the seats: not built)
          for (const sd of [-1, 1]) face([[-1.15, 0.29, sd * 0.12], [0.05, 0.215, sd * 0.12], [0.05, 0.44, sd * 0.12], [-1.15, 0.44, sd * 0.12]], PL, [0, 0, sd], IN);
          face([[-0.56, 0.44, -0.13], [-0.56, 0.44, 0.13], [-0.3, 0.6, 0.13], [-0.3, 0.6, -0.13]], HIDE2, [-0.5, 0.8, 0], IN);
          top(0.6, -0.3, -0.2, -0.13, 0.13, PL);
          for (const sd of [-1, 1]) face([[-0.56, 0.44, sd * 0.13], [-0.3, 0.6, sd * 0.13], [-0.2, 0.6, sd * 0.13], [-0.2, 0.44, sd * 0.13]], PL, [0, 0, sd], IN);
          // the dashboard: one skin across, its top a roll of hide under the cowl's, its face falling to the knees
          const prof = (z) => [[0.13, 0.86], [-0.14, 0.862], [-0.25, 0.835], [-0.28, 0.76], [-0.26, 0.62], [-0.1, 0.57], [0.1, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, 0.8].map(prof), (k, e) => e <= 1 ? HIDE2 : e === 2 || e === 3 ? HIDE : PL, PL, PL, IN);
          const pod = (y0, y1, z, w) => { top(y1, -0.29, -0.18, z - w, z + w, HIDE2);   // (a housing out of the dashboard: its top and its two sides, the front in the dashboard)
            for (const sd of [-1, 1]) face([[-0.29, y0, z + sd * w], [-0.18, y0, z + sd * w], [-0.18, y1, z + sd * w], [-0.29, y1, z + sd * w]], PL, [0, 0, sd], IN); };
          // the binnacle on the driver's side (left): a hood in hide over a black face; the two big dials (the rev counter,
          // the speedometer: chrome rims, the needles), a small dial each side of them
          pod(0.7, 0.875, DZ, 0.22);
          bk(-0.29, 0.7, 0.875, DZ - 0.22, DZ + 0.22, BLK);
          for (const dz of [-0.068, 0.068]) { const z = DZ + dz, r = 0.056, y = 0.79, x = -0.293;
            K.discX(x, y, z, r + 0.007, 8, AL, -1, IN); K.discX(x - 0.0015, y, z, r, 8, [0.05, 0.05, 0.055], -1, IN);
            face([[x - 0.0035, y - 0.004, z - 0.004], [x - 0.0035, y + 0.004, z + 0.004], [x - 0.0035, y + 0.038, z + (dz < 0 ? 0.026 : -0.018)]], RED, BK, IN); }
          for (const dz of [-0.165, 0.165]) { K.discX(-0.293, 0.775, DZ + dz, 0.03, 6, PL3, -1, IN);
            face([[-0.296, 0.772, DZ + dz - 0.003], [-0.296, 0.778, DZ + dz + 0.003], [-0.296, 0.795, DZ + dz + (dz < 0 ? 0.008 : -0.008)]], WH, BK, IN); }
          // the middle: a wood panel with three small dials in a row (oil, water, fuel), the row of toggle switches under them, the
          // radio's dark face with its lit band, the heater's three round knobs; a round vent at each end of the dashboard
          pod(0.6, 0.85, 0, 0.15); bk(-0.29, 0.6, 0.85, -0.15, 0.15, PL);
          bk(-0.2915, 0.745, 0.84, -0.14, 0.14, WOOD);
          for (const dz of [-0.085, 0, 0.085]) { K.discX(-0.293, 0.795, dz, 0.032, 6, [0.05, 0.05, 0.055], -1, IN);
            face([[-0.296, 0.792, dz - 0.003], [-0.296, 0.798, dz + 0.003], [-0.296, 0.818, dz + 0.012]], RED, BK, IN); }
          bk(-0.2915, 0.7, 0.74, -0.14, 0.14, PL2);
          for (const z of [-0.06, 0.06]) bk(-0.2935, 0.708, 0.732, z - 0.008, z + 0.008, AL);
          bk(-0.2915, 0.645, 0.695, -0.11, 0.11, BLK);
          bk(-0.293, 0.662, 0.68, -0.06, 0.04, [0.95, 0.6, 0.15]);
          for (const dz of [-0.07, 0, 0.07]) K.discX(-0.293, 0.62, dz, 0.016, 4, AL, -1, IN);
          for (const sd of [-1, 1]) K.discX(-0.2885, 0.78, sd * 0.7, 0.04, 5, BLK, -1, IN);
          // the passenger's side: the glovebox's lid in hide, the grab handle over it
          bk(-0.287, 0.65, 0.76, 0.2, 0.6, HIDE3);
          K.bar([-0.3, 0.8, 0.28], [-0.3, 0.8, 0.52], 0.009, AL, inn({ n: 3 }));
          // the steering wheel: a thin wood rim (a skin round the column's axis, nearly upright), three metal spokes (seen from both
          // sides), the hub with its plain round boss, the column into the binnacle's foot, the stalk
          { const C = [-0.45, 0.775, DZ], ax = [0.848, -0.53], R = 0.178, rr = 0.014, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, WOOD, null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) for (const sg of [-1, 1]) { const d = 0.004 + sg * 0.002;
              face([at(a - 0.28, 0.045, d), at(a + 0.28, 0.045, d), at(a + 0.07, R - rr, d), at(a - 0.07, R - rr, d)], AL, [ax[0] * sg, ax[1] * sg, 0], IN); }
            K.cyl(at(0, 0, -0.014), at(0, 0, 0.03), 0.05, PL, inn({ n: 6, capA: PL3, capB: null }));
            K.bar(at(0, 0, 0.03), at(0, 0, 0.2), 0.03, PL, inn());
            K.bar(at(Math.PI, 0.03, 0.09), at(Math.PI, 0.16, 0.07), 0.007, PL2, inn({ n: 3 })); }
          // the seats' dress on the K.seat shells (all under the backs' tops): the cushion's and the back's side bolsters (a ridge
          // each), the fluted middle (pleats across, two shades of hide), the belt across the back
          for (const sd of [-1, 1]) { const z = sd * 0.37, bp = (t, f, zz) => [-1.12 - 0.2955 * t + 0.9553 * f, 0.38 + 0.9553 * t + 0.2955 * f, zz];   // (bp: a point on the back: t up it, f out of it)
            for (const s2 of [-1, 1]) { const zz = z + s2 * 0.215;
              for (const s3 of [-1, 1]) {
                face([[-1.13, 0.4, zz + s3 * 0.04], [-0.67, 0.4, zz + s3 * 0.04], [-0.67, 0.447, zz], [-1.13, 0.447, zz]], s3 === s2 ? HIDE2 : HIDE, [0, 1, s3 * 2], IN);
                face([bp(0.06, 0.02, zz + s3 * 0.035), bp(0.57, 0.02, zz + s3 * 0.035), bp(0.57, 0.09, zz), bp(0.06, 0.11, zz)], s3 === s2 ? HIDE2 : HIDE, [0.9553, 0.2955, s3 * 2], IN); }
              face([[-0.67, 0.4, zz - 0.04], [-0.67, 0.4, zz + 0.04], [-0.67, 0.447, zz]], HIDE2, [1, 0, 0], IN);
              face([bp(0.57, 0.02, zz - 0.035), bp(0.57, 0.02, zz + 0.035), bp(0.57, 0.09, zz)], HIDE2, [-0.2955, 0.9553, 0], IN); }
            for (let i = 0; i < 3; i++) { face([bp(0.06 + i * 0.17, 0.056, z - 0.17), bp(0.06 + i * 0.17, 0.056, z + 0.17), bp(0.22 + i * 0.17, 0.056, z + 0.165), bp(0.22 + i * 0.17, 0.056, z - 0.165)], i % 2 ? HIDE2 : HIDE3, [1, 0.3, 0], IN);
              top(0.4025, -1.08 + i * 0.133, -0.957 + i * 0.133, z - 0.17, z + 0.17, i % 2 ? HIDE3 : HIDE2); }
            K.bar(bp(0.56, 0.065, z + sd * 0.2), [-0.84, 0.47, z - sd * 0.2], 0.012, [0.3, 0.3, 0.32], inn({ n: 3 })); }
          // on the tunnel: the open metal gate with the tall lever in it (its wooden knob), the hand brake, the arm rest's pad
          top(0.4425, -0.66, -0.5, -0.07, 0.07, AL);
          K.bar([-0.58, 0.44, 0], [-0.6, 0.6, 0.012], 0.007, AL, inn({ n: 3 }));
          K.cyl([-0.6, 0.595, 0.012], [-0.603, 0.635, 0.013], 0.022, WOOD, inn({ capA: null }));
          K.bar([-0.74, 0.45, 0.06], [-1.0, 0.524, 0.06], 0.013, PL3, inn({ n: 3 }));
          top(0.4425, -1.17, -0.87, -0.1, 0.1, HIDE);
          // the pedals (three, the accelerator the long one, on the right)
          for (const [dz, w, y1] of [[-0.11, 0.035, 0.35], [-0.02, 0.035, 0.35], [0.075, 0.022, 0.39]]) { const z = DZ + dz;
            face([[0.02, 0.27, z - w], [0.02, 0.27, z + w], [0.05, y1, z + w], [0.05, y1, z - w]], AL, [-0.9, 0.3, 0], IN); }
          // the doors' cards (inside each door, going with it): the panel in hide, a lighter insert, the arm rest, the chrome lever,
          // the map pocket low down, the sill's kick strip
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', r = (x, y, d, w, h, col) => K.rect(x, y, z - sd * d, w, h, col, Object.assign({ dir }, oo));
            r(-0.36, 0.6, 0, 0.94, 0.38, HIDE);
            r(-0.4, 0.66, 0.002, 0.7, 0.14, HIDE3);
            const z1 = z - sd * 0.06, arm = (pts, out) => face(pts, HIDE2, out, oo);   // (the arm rest: its top, its side and its two ends)
            arm([[-0.67, 0.595, z], [-0.17, 0.595, z], [-0.17, 0.595, z1], [-0.67, 0.595, z1]], UP); arm([[-0.67, 0.555, z1], [-0.17, 0.555, z1], [-0.17, 0.595, z1], [-0.67, 0.595, z1]], [0, 0, -sd]);
            for (const [x, d] of [[-0.67, -1], [-0.17, 1]]) arm([[x, 0.555, z], [x, 0.555, z1], [x, 0.595, z1], [x, 0.595, z]], [d, 0, 0]);
            r(-0.08, 0.72, 0.003, 0.1, 0.025, AL);
            r(-0.42, 0.485, 0.003, 0.6, 0.07, HIDE2);
            r(-0.36, 0.43, 0.003, 0.94, 0.03, AL); }
        }
        // ---- the underside, for the garage's view from below (the lift), in the inner block (the user's decision 22. 12.): no paint on
        //      it, never dented (sub-range 'dno' of the body). The inner block is nearly all the cabin's and the V12's bay's, so the
        //      underside is cut to what is left of the limit (1400 / 1750), Normalni and Visoki alike (50 triangles): from the tail the pan under the
        //      luggage deck and between the rear wheel houses, the step down to the cabin's floor between the sills, the step up to the
        //      pan under the bay with the sump's keel, the tray under the radiator; hung under it the gearbox, the shaft, the differential
        //      with the axle and the exhaust. The same under every garage part (the garage's exhaust stands on
        //      them, mounts.auspuh) ----
        K.inner(() => { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], ALU = [0.46, 0.47, 0.49], GB2 = [0.5, 0.51, 0.53], STEEL = [0.34, 0.35, 0.37], PIPE = [0.56, 0.5, 0.45];
          const WZ = 0.62, FY = 0.185, HY = 0.345, SW = 0.855, X0 = -0.905, X1 = 1.045;   // (WZ: the wheel houses' inner walls; FY: the cabin's floor, X0 .. X1 between the wheel houses, SW to the sills; HY: the high floor at both ends)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, x1, y, z0, z1, col, zb0, zb1) => fc([[x0, y, z0], [x1, y, zb0 == null ? z0 : zb0], [x1, y, zb1 == null ? z1 : zb1], [x0, y, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor at y, seen from below)
          const rise = (x, y0, y1, z0, z1, dx, col) => fc([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col || PAN, [dx, 0, 0]);   // (a step in it, across)
          K.part('body', () => {
            pan(-2.24, -1.655, HY, -0.83, 0.83, PAN, -0.86, 0.86);   // under the luggage deck, behind the wheels
            fc([[-1.655, HY, -WZ], [X0, 0.2, -0.67], [X0, 0.2, 0.67], [-1.655, HY, WZ]], PAN2, [0, -1, 0]);   // between the rear wheel houses, over the axle, falling forward under the seats (their cushions' foot at 0.28 back to x -1.17)
            rise(X0, FY, HY, -SW, SW, -1); pan(X0, X1, FY, -SW, SW); rise(X1, FY, HY, -SW, SW, 1);   // the cabin's floor, sill to sill, and its two ends at the wheel houses
            pan(X1, 1.8, HY, -WZ, WZ, PAN2);   // under the bay, between the front wheel houses
            for (const sd of [-1, 1]) fc([[X1, HY, sd * 0.17], [X1, 0.2, 0], [1.34, HY, 0]], ALU, [0.3, -1, sd]);   // the V12's sump: its keel under the bay's pan
            // hung under it, each a keel (its two sides, seen from below): the gearbox behind the V12 with the shaft from it to the
            // differential, the axle's tubes, the exhaust's two pipes from the downpipes over the axle to the tail's four
            const keel = (a, b, w, h, col) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), px = -dz / l * w, pz = dx / l * w;
              for (const s of [-1, 1]) fc([[a[0] + s * px, a[1], a[2] + s * pz], [b[0] + s * px, b[1], b[2] + s * pz], [b[0], b[1] - h, b[2]], [a[0], a[1] - h, a[2]]], col, [s * px, -w, s * pz]); };
            keel([1.04, FY, 0], [0.4, FY, 0], 0.13, 0.035, GB2); keel([0.4, FY, 0], [-1.2, FY, 0], 0.035, 0.03, STEEL);
            const dif = [-1.28, 0.15, 0], fr = (sd) => [-1.12, 0.235, sd * 0.13], re = (sd) => [-1.42, 0.29, sd * 0.13];
            fc([fr(-1), fr(1), dif], GB2, [1, -1, 0]); fc([re(-1), re(1), dif], GB2, [-1, -1, 0]); for (const sd of [-1, 1]) fc([fr(sd), re(sd), dif], GB2, [0, -1, sd]);
            keel([-1.28, 0.275, -WZ], [-1.28, 0.275, WZ], 0.04, 0.045, STEEL);
            // (the garage's exhaust: a single one, on the left, or a centre exit takes the stock pipes into its silencer's ends (js/deli/zadaj.js drum); the straight one (6, no silencer): the right pipe across under the shaft into the left)
            const au = K.fitted && K.fitted.auspuh, twin = !au || (typeof DELI !== 'undefined' && DELI.twinExhaust(au)), mid = au === 12 || au === 15;
            const end = (sd) => mid ? [-2.04, 0.26, sd * 0.22] : twin || sd < 0 ? [-2.2, 0.32, sd * 0.45] : au === 6 ? [-1.0, 0.165, -0.31] : [-2.04, 0.26, 0.13];
            for (const sd of [-1, 1]) { keel([1.04, FY, sd * 0.3], [X0, FY, sd * 0.3], 0.04, 0.03, PIPE); keel([X0, FY, sd * 0.3], end(sd), 0.04, 0.03, PIPE); }
            rise(1.8, 0.2, HY, -WZ, WZ, -1); pan(1.8, 2.22, 0.2, -WZ, WZ);   // the tray under the radiator: the engine's guard from the road
          }, { sub: 'dno', noCrush: true }); });
        K.engine(0.98, 0.26, 0, { l: 0.92, w: 0.62, h: 0.46 });
        for (const sd of [-1, 1]) {
          K.cyl([0.58, 0.7, sd * 0.15], [1.38, 0.7, sd * 0.15], 0.05, [0.62, 0.63, 0.66], { n: 5, inner: true, part: 'body' });
          K.box(1.42, 0.715, sd * 0.76, 0.8, 0.04, 0.3, 0, D, null, true, { inner: true, part: 'body' });
        }
        K.box(2.0, 0.22, 0, 0.06, 0.34, 1.1, 0, D, null, true, { inner: true, part: 'body' });
        // ---- the engine's bay (the inner block: drawn once the bonnet opens or a part is off): the V12 dressed as its own, cut to the
        //      inner block's limit (the user's decision 22. 12.). On the block (K.engine above: its deck, the valley's cover, the two
        //      plenums) each bank's cam cover, the runners from its plenum down to the head, the exhaust's headers out of the head's
        //      side into the collector along the block (Normalni: three siamesed a bank); the ducts forward from the plenums to the two
        //      air boxes in the nose's corners (the garage's filter in their place: mounts.filter_zraka, on the left bank); at the front
        //      the crank's pulley, the water pump's housing with the upper hose to the radiator, its header tank and fan; on the
        //      bulkhead the brake servo; on the right inner wing the coolant's expansion tank; the battery in the boot (the garage's:
        //      mounts.akumulator).
        //      Visoki: all twelve runners and headers, the downpipes, the strut tops, the plug leads' looms with the twelve plug caps,
        //      the two distributors and their coils, the fuel rails, the alternator and its belt, the lower hose, the master cylinder
        //      and its reservoir, the oil filler, the dipstick and the oil filter, the fan's shroud, the radiator's cap, the fuse box ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi, od = (dir) => Object.assign({ dir }, IN);
          const AL = [0.62, 0.63, 0.66], CG = [0.36, 0.37, 0.39], EX = [0.36, 0.3, 0.26], RD = [0.6, 0.12, 0.1], HT = [0.07, 0.07, 0.08], BR = [0.72, 0.56, 0.24], WT = [0.88, 0.89, 0.86];
          const XS = hi ? [0.63, 0.77, 0.91, 1.05, 1.19, 1.33] : [0.7, 0.98, 1.26];   // (a bank's six cylinders; Normalni: in pairs)
          for (const sd of [-1, 1]) {
            K.box(0.98, 0.591, sd * 0.25, 0.86, 0.024, 0.1, 0, RD, null, true, IN);                                        // the bank's cam cover
            for (const x of XS) { K.bar([x, 0.69, sd * 0.17], [x, 0.612, sd * 0.235], hi ? 0.016 : 0.02, AL, inn(3));         // the runners from the plenum to the head
              K.bar([x + 0.03, 0.5, sd * 0.3], [x - 0.03, 0.41, sd * 0.4], hi ? 0.02 : 0.026, EX, inn(3)); }                 // the headers out of the head
            K.bar([0.58, 0.4, sd * 0.4], [1.36, 0.4, sd * 0.4], 0.03, EX, inn(3));                                           // the collector along the block
            if (hi) { K.bar([0.6, 0.4, sd * 0.4], [0.3, 0.25, sd * 0.3], 0.032, EX, inn(3));                                 // the downpipe back under the floor
              K.cyl([1.42, 0.755, sd * 0.7], [1.42, 0.772, sd * 0.7], 0.06, CG, inn(5, { capA: null, capB: AL }));           // the strut's top on the inner wing
              K.bar([0.5, 0.626, sd * 0.306], [1.38, 0.626, sd * 0.306], 0.008, HT, inn(3));                                 // the plug leads' loom along the cover
              for (const x of XS) K.rect(x, 0.6165, sd * 0.262, 0.03, 0.03, HT, od('y'));                                    // the plug caps
              K.cyl([0.52, 0.64, sd * 0.25], [0.46, 0.64, sd * 0.25], 0.034, [0.42, 0.18, 0.1], inn(4, { capA: null }));     // the distributor on the cam's end
              K.cyl([0.34, 0.66, sd * 0.2], [0.34, 0.74, sd * 0.2], 0.026, HT, inn(4, { capA: null, capB: [0.42, 0.18, 0.1] }));   // its coil by the bulkhead
              K.bar([0.34, 0.74, sd * 0.2], [0.46, 0.64, sd * 0.25], 0.006, HT, inn(3));
              K.bar([0.6, 0.655, sd * 0.205], [1.36, 0.655, sd * 0.205], 0.007, BR, inn(3)); }                               // the fuel rail under the plenum
          }
          K.deli('filter_zraka', () => { for (const sd of [-1, 1]) {   // (stock: an air box in each corner of the nose, its duct back to the plenum)
            K.box(1.84, 0.47, sd * 0.4, 0.2, 0.13, 0.2, 0, HT, [0.13, 0.13, 0.14], true, IN);
            K.bar([1.38, 0.7, sd * 0.15], [1.76, 0.56, sd * 0.38], 0.038, HT, inn(3)); } });
          K.discX(1.443, 0.36, 0, 0.075, 6, HT, 1, IN);                                                                      // the crank's pulley
          K.box(1.465, 0.5, 0, 0.05, 0.11, 0.16, 0, AL, null, true, IN);                                                     // the water pump's housing, the thermostat on it
          K.bar([1.48, 0.59, 0.05], [1.99, 0.535, 0.3], 0.022, HT, inn(3));                                                  // the upper hose to the radiator
          K.box(2.0, 0.56, 0, 0.08, 0.035, 1.02, 0, AL, null, true, IN);                                                     // the radiator's header tank
          K.discX(1.968, 0.39, 0, 0.16, 6, [0.16, 0.16, 0.17], -1, IN);                                                      // its fan
          K.cyl([0.19, 0.74, -0.4], [0.29, 0.74, -0.4], 0.095, HT, inn(6, { capA: null }));                                  // the brake servo on the bulkhead
          K.box(1.14, 0.755, 0.69, 0.16, 0.07, 0.11, 0, WT, [0.12, 0.12, 0.13], true, IN);                                   // the coolant's expansion tank on the right wing
          K.deli('akumulator', () => K.box(-1.85, 0.442, 0.42, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN));   // (the battery in the boot, behind the axle)
          if (hi) {
            K.cyl([1.37, 0.5, -0.365], [1.47, 0.5, -0.365], 0.048, AL, inn(4, { capA: null }));                              // the alternator
            K.bar([1.452, 0.36, 0.0], [1.452, 0.5, -0.33], 0.006, HT, inn(3)); K.bar([1.452, 0.36, 0.0], [1.452, 0.59, 0.0], 0.006, HT, inn(3));   // the belt: to the alternator, to the pump
            K.bar([1.47, 0.52, -0.06], [1.99, 0.27, -0.36], 0.024, HT, inn(3));                                              // the lower hose
            K.cyl([0.29, 0.74, -0.4], [0.42, 0.74, -0.4], 0.026, AL, inn(3, { capA: null }));                                // the master cylinder
            K.box(0.37, 0.762, -0.4, 0.07, 0.06, 0.055, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, IN);                  // the brake fluid's reservoir
            K.cyl([1.38, 0.615, 0.25], [1.38, 0.645, 0.25], 0.026, HT, inn(5, { capA: null }));                              // the oil filler on the right cover
            K.bar([1.4, 0.5, -0.312], [1.4, 0.665, -0.33], 0.005, [0.95, 0.78, 0.1], inn(3));                                // the dipstick
            K.cyl([1.44, 0.3, 0.2], [1.54, 0.3, 0.2], 0.04, [0.85, 0.5, 0.12], inn(5, { capA: null }));                      // the oil filter
            K.cyl([1.93, 0.39, 0], [1.968, 0.39, 0], 0.19, [0.1, 0.1, 0.11], inn(8, { capA: null, capB: null }));             // the fan's shroud
            K.cyl([2.0, 0.595, 0.3], [2.0, 0.612, 0.3], 0.024, HT, inn(5, { capA: null }));                                  // the radiator's cap
            K.box(1.62, 0.755, 0.69, 0.16, 0.022, 0.12, 0, HT, [0.13, 0.13, 0.14], true, IN);                                 // the fuse box on the right wing
          }
        }
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (stock: none; the garage's on the V12, the wheels)
      },
    },
  });
})();
