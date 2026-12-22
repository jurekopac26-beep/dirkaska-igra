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
      over: { doorL: { lx: -0.16, y: 0.78 }, doorR: { lx: -0.16, y: 0.78 }, mirrorL: { lx: 0, y: 0.93 }, mirrorR: { lx: 0, y: 0.93 } } },   // (the doors and their mirrors far back, where the look has them)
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
      zmigavci: { front: { x: 2.273, y: 0.355, z: 0.61, w: 0.1, h: 0.025, part: 'bumperF' }, side: { x: 0.44, y: 0.56, z: 0.934, host: 'body' },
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
      auspuh: { x: -2.31, y: 0.31, z: 0.465, r: 0.045, len: 0.2, part: 'body', valve: true },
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
      vzmeti: { in: 0.17, top: 0.72 }, amortizerji: { in: 0.17, top: 0.72 }, stabilizatorji: { in: 0.17, floor: 0.27 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft from the cut-off tail to the nose: the fastback's glass and the deck
    // are one tailgate (the trunk, taken out to the roof's rear edge), the bonnet a clamshell between the wings with the power bulge on it
    // (a skin of its own, the scoop at its front); the doors long and far back, the side glass running back into the sails; the details
    // on top: the vents behind the front wheels, the swept lamps, the low oval mouth, the quad round tail lamps over a black valance and
    // its four pipes; the bulge's top in the stripe's colour (the livery: the paint when the car has no stripe)
    look: {
      budget: { outer: 1650, inner: 2100 }, budgetHi: { inner: 2475 },   // (its cabin and its V12's bay, the engine dressed as KOLIBRI's: the cabin 1675, the bay 400, Visoki 780; its cabin: the dashboard with its dials, the wheel, the seats' dress, the doors' cards: the inner block over a car's 800, as KOLIBRI's Visoki; drawn only once a door opens, a pane breaks or a part is off)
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
          // the carpet over the floor, the footwells' wall under the dashboard, the wall behind the seats up to the luggage floor, a mat in
          // each footwell, the driver's heel pad
          top(0.215, -1.36, 0.13, -0.78, 0.78, CARP);
          bk(0.125, 0.215, 0.62, -0.8, 0.8, CARP);
          face([[-1.345, 0.215, -0.78], [-1.345, 0.215, 0.78], [-1.345, 0.44, 0.78], [-1.345, 0.44, -0.78]], CARP, [1, 0, 0], IN);
          for (const sd of [-1, 1]) top(0.218, -0.62, 0.06, sd * 0.16, sd * 0.66, PL2);
          top(0.221, -0.2, 0.04, DZ - 0.2, DZ + 0.16, PL3);
          // the tunnel between the seats, its top in hide; the console rising from it to the dashboard's middle
          K.box(-0.55, 0.2, 0, 1.2, 0.24, 0.24, 0, PL, HIDE2, false, IN);
          K.skin([-0.13, 0.13].map(z => [[-0.56, 0.44], [-0.3, 0.6], [-0.2, 0.6], [-0.2, 0.44]].map(([x, y]) => [x, y, z])), (k, e) => e === 0 ? HIDE2 : PL, PL, PL, IN);
          // the dashboard: one skin across, its top a roll of hide under the cowl's, its face falling to the knees
          const prof = (z) => [[0.13, 0.86], [-0.14, 0.862], [-0.25, 0.835], [-0.28, 0.76], [-0.26, 0.62], [-0.1, 0.57], [0.1, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.15, 0.15, 0.8].map(prof), (k, e) => e <= 1 ? HIDE2 : e === 2 || e === 3 ? HIDE : PL, PL, PL, IN);
          // the binnacle on the driver's side (left): a hood in hide over a black face; the two big dials (the rev counter with its red
          // band, the speedometer: chrome rims, the scales' ticks, the needles), a small dial each side of them
          K.box(-0.235, 0.7, DZ, 0.11, 0.175, 0.44, 0, PL, HIDE2, true, IN);
          bk(-0.2915, 0.71, 0.865, DZ - 0.21, DZ + 0.21, BLK);
          for (const dz of [-0.068, 0.068]) { const z = DZ + dz, r = 0.056, y = 0.79, x = -0.293;
            K.discX(x, y, z, r + 0.007, 12, AL, -1, IN); K.discX(x - 0.0015, y, z, r, 12, [0.05, 0.05, 0.055], -1, IN);
            for (let i = 0; i < 7; i++) { const a = Math.PI * (1.25 - i * 0.25), c = Math.cos(a), sn = Math.sin(a), col = dz < 0 && i === 6 ? RED : WH;
              face([[x - 0.003, y + sn * r * 0.74, z + c * r * 0.74 - sn * 0.003], [x - 0.003, y + sn * r * 0.74, z + c * r * 0.74 + sn * 0.003], [x - 0.003, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [x - 0.003, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], col, BK, IN); }
            face([[x - 0.0035, y - 0.004, z - 0.004], [x - 0.0035, y + 0.004, z + 0.004], [x - 0.0035, y + 0.038, z + (dz < 0 ? 0.026 : -0.018)]], RED, BK, IN);
            K.discX(x - 0.004, y, z, 0.008, 6, PL3, -1, IN); }
          for (const dz of [-0.165, 0.165]) { K.discX(-0.293, 0.775, DZ + dz, 0.03, 8, AL, -1, IN); K.discX(-0.2945, 0.775, DZ + dz, 0.025, 8, [0.05, 0.05, 0.055], -1, IN);
            face([[-0.296, 0.772, DZ + dz - 0.003], [-0.296, 0.778, DZ + dz + 0.003], [-0.296, 0.795, DZ + dz + (dz < 0 ? 0.008 : -0.008)]], WH, BK, IN); }
          // the middle: a wood panel with three small dials in a row (oil, water, fuel), the row of toggle switches under them, the
          // radio's dark face with its lit band and two knobs, the heater's three round knobs; a round vent at each end of the dashboard
          K.box(-0.235, 0.6, 0, 0.11, 0.25, 0.3, 0, PL, HIDE2, true, IN);
          bk(-0.2915, 0.745, 0.84, -0.14, 0.14, WOOD);
          for (const dz of [-0.085, 0, 0.085]) { K.discX(-0.293, 0.795, dz, 0.034, 8, AL, -1, IN); K.discX(-0.2945, 0.795, dz, 0.028, 8, [0.05, 0.05, 0.055], -1, IN);
            face([[-0.296, 0.792, dz - 0.003], [-0.296, 0.798, dz + 0.003], [-0.296, 0.818, dz + 0.012]], RED, BK, IN); }
          bk(-0.2915, 0.7, 0.74, -0.14, 0.14, PL2);
          for (let i = 0; i < 6; i++) { const z = -0.1 + i * 0.04; bk(-0.2935, 0.708, 0.732, z - 0.006, z + 0.006, AL); }
          bk(-0.2915, 0.645, 0.695, -0.11, 0.11, BLK);
          bk(-0.293, 0.662, 0.68, -0.06, 0.04, [0.95, 0.6, 0.15]);
          for (const dz of [-0.09, 0.08]) K.discX(-0.293, 0.67, dz, 0.012, 6, AL, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(-0.293, 0.62, dz, 0.016, 8, AL, -1, IN);
          for (const sd of [-1, 1]) { K.discX(-0.287, 0.78, sd * 0.7, 0.042, 8, AL, -1, IN); K.discX(-0.2885, 0.78, sd * 0.7, 0.033, 8, BLK, -1, IN); }
          // the passenger's side: the glovebox's lid in hide with its lock, the grab handle over it
          bk(-0.287, 0.65, 0.76, 0.2, 0.6, HIDE3);
          K.discX(-0.2885, 0.735, 0.4, 0.012, 6, AL, -1, IN);
          K.bar([-0.3, 0.8, 0.28], [-0.3, 0.8, 0.52], 0.009, AL, inn());
          // the steering wheel: a thin wood rim (a skin round the column's axis, nearly upright), three drilled metal spokes, the hub with
          // its plain round boss, the column into the binnacle's foot, the two stalks
          { const C = [-0.45, 0.775, DZ], ax = [0.848, -0.53], R = 0.178, rr = 0.014, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, WOOD, null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.plate([at(a - 0.28, 0.045, 0.004), at(a + 0.28, 0.045, 0.004), at(a + 0.07, R - rr, 0.004), at(a - 0.07, R - rr, 0.004)], 0.006, AL, IN);
            K.cyl(at(0, 0, -0.014), at(0, 0, 0.03), 0.05, PL, inn({ n: 8, capA: PL3 }));
            K.cyl(at(0, 0, 0.03), at(0, 0, 0.2), 0.03, PL, inn({ n: 6 }));
            K.bar(at(0, 0.03, 0.09), at(0, 0.16, 0.07), 0.007, PL2, inn({ n: 3 })); K.bar(at(Math.PI, 0.03, 0.09), at(Math.PI, 0.16, 0.07), 0.007, PL2, inn({ n: 3 })); }
          // the seats' dress on the K.seat shells (all under the backs' tops): the cushion's and the back's side bolsters, the fluted
          // middle (pleats across, two shades of hide), the lap belt's buckle by the tunnel, the belt across the back
          for (const sd of [-1, 1]) { const z = sd * 0.37, bp = (t, f, zz) => [-1.12 - 0.2955 * t + 0.9553 * f, 0.38 + 0.9553 * t + 0.2955 * f, zz];   // (bp: a point on the back: t up it, f out of it)
            for (const s2 of [-1, 1]) { const zz = z + s2 * 0.215;
              K.box(-0.9, 0.39, zz, 0.46, 0.05, 0.07, 0, HIDE2, HIDE, true, IN);
              K.plate([bp(0.06, 0.02, zz), bp(0.06, 0.11, zz), bp(0.57, 0.09, zz), bp(0.57, 0.02, zz)], 0.06, HIDE2, IN); }
            for (let i = 0; i < 6; i++) { face([bp(0.06 + i * 0.085, 0.056, z - 0.17), bp(0.06 + i * 0.085, 0.056, z + 0.17), bp(0.135 + i * 0.085, 0.056, z + 0.165), bp(0.135 + i * 0.085, 0.056, z - 0.165)], i % 2 ? HIDE3 : HIDE2, [1, 0.3, 0], IN); }
            for (let i = 0; i < 5; i++) top(0.4025, -1.08 + i * 0.08, -1.01 + i * 0.08, z - 0.17, z + 0.17, i % 2 ? HIDE3 : HIDE2);
            K.bar(bp(0.56, 0.065, z + sd * 0.2), [-0.84, 0.47, z - sd * 0.2], 0.012, [0.3, 0.3, 0.32], inn({ n: 3 }));
            K.box(-0.84, 0.44, z - sd * 0.215, 0.05, 0.06, 0.025, 0, RED, AL, true, IN); }
          // on the tunnel: the open metal gate with the tall lever in it (its round wooden knob), the hand brake, the arm rest's pad
          top(0.4425, -0.66, -0.5, -0.07, 0.07, AL);
          for (const dz of [-0.035, 0, 0.035]) top(0.4435, -0.64, -0.52, dz - 0.006, dz + 0.006, BLK);
          top(0.4435, -0.586, -0.574, -0.04, 0.04, BLK);
          K.bar([-0.58, 0.44, 0], [-0.6, 0.6, 0.012], 0.007, AL, inn());
          K.cyl([-0.6, 0.595, 0.012], [-0.603, 0.635, 0.013], 0.022, WOOD, inn({ n: 6 }));
          K.bar([-0.74, 0.45, 0.06], [-0.95, 0.51, 0.06], 0.012, PL3, inn()); K.cyl([-0.95, 0.51, 0.06], [-1.0, 0.524, 0.06], 0.016, PL, inn({ n: 5 }));
          K.box(-1.02, 0.44, 0, 0.3, 0.05, 0.2, 0, HIDE2, HIDE, true, IN);
          // the pedals (three, the accelerator the long one, on the right), the rest for the left foot
          for (const [dz, w, y1] of [[-0.11, 0.035, 0.35], [-0.02, 0.035, 0.35], [0.075, 0.022, 0.39]]) { const z = DZ + dz;
            face([[0.02, 0.27, z - w], [0.02, 0.27, z + w], [0.05, y1, z + w], [0.05, y1, z - w]], AL, [-0.9, 0.3, 0], IN);
            K.bar([0.05, y1 - 0.02, z], [0.12, y1 + 0.12, z], 0.006, PL3, inn({ n: 3 })); }
          face([[-0.02, 0.222, DZ - 0.27], [-0.02, 0.222, DZ - 0.19], [0.09, 0.34, DZ - 0.19], [0.09, 0.34, DZ - 0.27]], PL3, [-0.7, 0.7, 0], IN);
          // the doors' cards (inside each door, going with it): the panel in hide, a pleated insert, the arm rest with its pull, the
          // chrome lever, the window's switch, the map pocket low down, the sill's kick strip
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', r = (x, y, d, w, h, col) => K.rect(x, y, z - sd * d, w, h, col, Object.assign({ dir }, oo));
            r(-0.36, 0.6, 0, 0.94, 0.38, HIDE);
            r(-0.4, 0.66, 0.002, 0.7, 0.14, HIDE3);
            for (let i = 0; i < 6; i++) r(-0.69 + i * 0.116, 0.66, 0.003, 0.008, 0.14, HIDE2);
            K.box(-0.42, 0.555, z - sd * 0.03, 0.5, 0.04, 0.06, 0, HIDE2, HIDE2, true, oo);
            K.bar([-0.56, 0.6, z - sd * 0.055], [-0.3, 0.6, z - sd * 0.055], 0.008, AL, { n: 3, inner: true, host });
            r(-0.08, 0.72, 0.003, 0.1, 0.025, AL);
            r(-0.2, 0.6, 0.062, 0.05, 0.022, PL3);
            r(-0.42, 0.485, 0.003, 0.6, 0.07, HIDE2);
            r(-0.36, 0.43, 0.003, 0.94, 0.03, AL); }
          // the luggage deck behind the seats: its two straps across (hide, their buckles)
          for (const x of [-1.58, -1.86]) { top(0.4425, x - 0.025, x + 0.025, -0.6, 0.6, HIDE2); K.box(x, 0.44, 0.2, 0.04, 0.012, 0.05, 0, AL, AL, true, IN); }
        }
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). The
        //      engine in front, the drive at the back. From the nose: the tray under the radiator, the bay open from below (the sump, the
        //      cross-member with the lower arms), the gearbox running into the backbone's recess between the two floors (the prop shaft
        //      and both pipes in it: the garage's pipes take the same lanes, mounts.auspuh), the floor rising over the rear axle (the
        //      differential, the half shafts, the lower arms), the tank's foot under the luggage deck, the two rear silencers to the four
        //      tips. The stock exhaust makes room for the garage's (K.fitted.auspuh: its own pipes, its drum across the tail).
        //      Visoki: the rack and its rods, the arms' second legs, the shafts' boots and joints, the gearbox's mount, the brake and
        //      fuel lines, the hand brake's cables, the floors' ribs, the straps, the jacking points, the sump's plug and the guard ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const hi = K.hi, WZ = 0.62, FY = 0.185, RY = 0.315, HY = 0.345, CY = 0.4, RZ = 0.4, SW = 0.855;   // (WZ: the wheel houses' inner walls; FY: the floors; RY: the recess's roof, RZ its half width; HY: the high floor at both ends, CY: over the rear axle)
          const X0 = -0.905, X1 = 1.045;   // (the cabin's floors: between the wheel houses)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, x1, y, z0, z1, col, zb0, zb1) => fc([[x0, y, z0], [x1, y, zb0 == null ? z0 : zb0], [x1, y, zb1 == null ? z1 : zb1], [x0, y, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor at y, seen from below)
          const rise = (x, y0, y1, z0, z1, dx, col) => fc([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col || PAN, [dx, 0, 0]);   // (a step in it, across)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const tube = (a, b, r, col, n) => K.cyl(a, b, r, col, { n, capA: null, capB: null });
          // the exhaust's lane on a side: from the manifold's foot back to the tail, the line the garage's pipes take (js/deli/zadaj.js)
          const lane = (x, sd) => { const t = (0.6 - x) / 2.72; return [x, 0.24 + 0.07 * t, sd * (0.186 + 0.279 * t)]; };
          const fit = (K.fitted && K.fitted.auspuh) || 0, own = fit === 6 || fit >= 9;   // (own: the garage's exhaust with its own pipes)
          K.part('body', () => {
            pan(-2.24, -1.655, HY, -0.83, 0.83, PAN, -0.86, 0.86);   // under the luggage deck, behind the wheels
            pan(-1.655, -1.5, HY, -WZ, WZ); rise(-1.5, HY, CY, -WZ, WZ, -1); pan(-1.5, -1.06, CY, -WZ, WZ, PAN2); rise(-1.06, HY, CY, -WZ, WZ, 1); pan(-1.06, X0, HY, -WZ, WZ);   // between the rear wheel houses, the channel over the axle
            for (const sd of [-1, 1]) {
              pan(X0, X1, FY, sd * RZ, sd * SW);   // the cabin's two floors, to the sills
              fc([[X0, FY, sd * RZ], [X1, FY, sd * RZ], [X1, RY, sd * RZ], [X0, RY, sd * RZ]], PAN2, [0, 0, -sd]);   // the recess's walls
              rise(X0, FY, HY, sd * RZ, sd * SW, -1); rise(X1, FY, HY, sd * RZ, sd * SW, 1); }   // the floors' ends at the wheel houses
            pan(X0, X1, RY, -RZ, RZ, PAN2); rise(X0, RY, HY, -RZ, RZ, -1); rise(X1, RY, HY, -RZ, RZ, 1);   // the recess's roof: the backbone
            pan(X1, 1.8, HY, -WZ, WZ, PAN2);   // over the bay, between the front wheel houses
            rise(1.8, 0.2, HY, -WZ, WZ, -1); pan(1.8, 2.22, 0.2, -WZ, WZ);   // the tray under the radiator: the engine's guard from the road (no wider: the garage's kits' strakes stand beside it)
            tub(0.66, 1.3, 0, 0.13, 0.2, 0.33, 0.04, ALU, ALU2);   // the V12's sump
            tub(-0.1, 0.56, 0, 0.09, 0.2, RY, 0.035, ALU2, ALU);   // the bell housing and the gearbox behind it
            K.bar([-0.1, 0.26, 0], [-1.17, 0.305, 0], 0.02, STL, { n: hi ? 6 : 3 });   // the prop shaft
            K.cyl([-1.28, 0.315, -0.11], [-1.28, 0.315, 0.11], 0.085, ALU2, { n: hi ? 8 : 5 });   // the differential, on the axle's line
            tub(1.38, 1.46, 0, 0.36, 0.2, 0.26, 0.01, STL);   // the front cross-member
            tub(-1.9, -1.6, 0, 0.16, 0.24, HY, 0.02, [0.3, 0.31, 0.33], [0.26, 0.27, 0.29]);   // the tank's foot, behind the axle
            for (const sd of [-1, 1]) {
              K.bar([-1.28, 0.315, sd * 0.11], [-1.28, 0.34, sd * 0.6], 0.016, STL, { n: hi ? 5 : 3 });   // the half shafts
              K.bar([-1.2, 0.25, sd * 0.14], [-1.28, 0.24, sd * 0.6], 0.015, STL, { n: 3 });   // the rear lower arms (the pipes pass between them and the shafts)
              K.bar([1.42, 0.215, sd * 0.36], [1.42, 0.215, sd * 0.62], 0.016, STL, { n: 3 }); }   // the front lower arms
            K.bar([X0, FY - 0.006, 0.5], [X1, FY - 0.006, 0.5], 0.005, CU, { n: 3 });   // the brake line along the floor
            if (!own) {   // the stock pipes: from the manifolds along the recess, through the two middle silencers, over the lower arms
              const back = fit ? -1.66 : -1.68;
              for (const sd of [-1, 1]) {
                tube(lane(0.6, sd), lane(back, sd), 0.022, EXH, hi ? 5 : 3);
                K.cyl(lane(-0.15, sd), lane(-0.6, sd), 0.042, EXH, { n: hi ? 8 : 5 });
                for (const x of [-0.75, -1.56]) { const p = lane(x, sd), top = x > X0 ? RY : x > -1.5 ? CY : HY; fc([[x, p[1], p[2] - 0.015], [x, top, p[2] - 0.015], [x, top, p[2] + 0.015], [x, p[1], p[2] + 0.015]], RUB, [-1, 0, 0]);   // their rubber hangers up to the floor
                  if (hi) fc([[x + 0.002, p[1], p[2] - 0.015], [x + 0.002, top, p[2] - 0.015], [x + 0.002, top, p[2] + 0.015], [x + 0.002, p[1], p[2] + 0.015]], RUB, [1, 0, 0]); }
                if (!fit) { K.cyl([-1.66, 0.28, sd * 0.465], [-2.11, 0.28, sd * 0.465], 0.055, EXH, { n: hi ? 8 : 5 });   // the rear silencers, each to its two tips
                  for (const x of [-1.74, -2.03]) fc([[x, 0.3, sd * 0.465 - 0.015], [x, HY, sd * 0.465 - 0.015], [x, HY, sd * 0.465 + 0.015], [x, 0.3, sd * 0.465 + 0.015]], RUB, [-1, 0, 0]); }
                else tube(lane(-1.66, sd), [-2.0, 0.25, sd < 0 || fit === 3 || fit === 4 ? sd * 0.44 : 0.14], 0.022, EXH, hi ? 5 : 3); }   // (to the garage's drum across the tail)
            } else if (fit === 6) for (const sd of [-1, 1]) tube([0.6, 0.24, sd * 0.186], [-0.2, 0.24, -0.186], 0.022, EXH, hi ? 5 : 3);   // (the straight pipe: both banks into it)
            if (hi) {
              K.cyl([1.3, 0.25, -0.3], [1.3, 0.25, 0.3], 0.016, ALU2, { n: 6, capA: null, capB: null });   // the steering rack, its boots and track rods
              for (const sd of [-1, 1]) {
                K.cyl([1.3, 0.25, sd * 0.3], [1.3, 0.25, sd * 0.39], 0.026, RUB, { n: 5, capA: null, capB: null, r2: 0.012 });
                K.bar([1.3, 0.25, sd * 0.39], [1.34, 0.26, sd * 0.62], 0.008, STL, { n: 3 });
                K.bar([1.12, 0.215, sd * 0.3], [1.42, 0.215, sd * 0.6], 0.013, STL, { n: 4 });   // the front arms' rear legs
                K.bar([-1.36, 0.25, sd * 0.14], [-1.28, 0.24, sd * 0.6], 0.013, STL, { n: 3 });   // the rear arms' second legs
                K.cyl([-1.28, 0.316, sd * 0.12], [-1.28, 0.321, sd * 0.21], 0.04, RUB, { n: 6, capA: null, capB: null, r2: 0.022 });   // the shafts' boots
                K.cyl([-1.28, 0.335, sd * 0.51], [-1.28, 0.34, sd * 0.6], 0.022, RUB, { n: 6, capA: null, capB: null, r2: 0.04 });
                K.bar([-1.0, HY - 0.008, 0], [-1.0, HY - 0.008, sd * 0.6], 0.005, CU, { n: 3 }); K.bar([1.1, HY - 0.008, 0.5], [1.1, HY - 0.008, sd * 0.6], 0.005, CU, { n: 3 });   // the brake lines to the wheels
                K.bar([-0.3, RY - 0.008, sd * 0.03], [-1.2, 0.36, sd * 0.58], 0.004, STL, { n: 3 });   // the hand brake's cables
                for (const z of [0.52, 0.68]) tub(-0.7, 0.85, sd * z, 0.02, FY - 0.009, FY, 0.012, PAN2);   // the floors' pressed ribs
                for (const x of [-0.7, 0.85]) K.box(x, FY - 0.006, sd * 0.8, 0.09, 0.012, 0.05, 0, STL, null, false);   // the jacking points under the sills
                K.box(-1.28, 0.24, sd * 0.14, 0.22, 0.03, 0.03, 0, STL, null, false);   // the lower arms' brackets under the differential
              }
              K.bar([-1.0, RY - 0.008, 0.36], [1.04, RY - 0.008, 0.36], 0.005, CU, { n: 3 });   // the brake line's twin in the recess
              K.bar([-1.6, 0.3, -0.12], [0.66, 0.3, -0.37], 0.006, [0.13, 0.13, 0.14], { n: 3 });   // the fuel line from the tank to the engine
              K.box(-0.05, 0.196, 0, 0.05, 0.02, 0.78, 0, STL, null, false);   // the gearbox's mount across the recess
              for (const x of [-0.1, -1.17]) K.cyl([x, x < -1 ? 0.305 : 0.26, 0], [x - 0.05, x < -1 ? 0.307 : 0.262, 0], 0.032, STL, { n: 6 });   // the shaft's joints
              for (const x of [-1.82, -1.68]) pan(x - 0.012, x + 0.012, 0.238, -0.185, 0.185, STL);   // the tank's straps
              K.cyl([0.98, 0.192, 0], [0.98, 0.2, 0], 0.016, STL, { n: 6, capB: null });   // the sump's plug
              for (const x of [0.78, 0.9, 1.06, 1.18]) pan(x - 0.008, x + 0.008, 0.198, -0.12, 0.12, ALU);   // its fins
              K.box(2.0, 0.192, 0, 0.3, 0.008, 0.9, 0, ALU2, null, false);   // the guard's plate under the radiator
              K.cyl([-1.365, 0.315, 0], [-1.39, 0.315, 0], 0.07, ALU, { n: 8, capB: null, capA: ALU });   // the differential's cover
            }
          }, { sub: 'dno', noCrush: true }); }
        K.engine(0.98, 0.26, 0, { l: 0.92, w: 0.62, h: 0.46 });
        for (const sd of [-1, 1]) {
          K.cyl([0.58, 0.7, sd * 0.15], [1.38, 0.7, sd * 0.15], 0.05, [0.62, 0.63, 0.66], { n: 6, inner: true, part: 'body' });
          K.box(1.42, 0.715, sd * 0.76, 0.8, 0.04, 0.3, 0, D, null, false, { inner: true, part: 'body' });
        }
        K.box(2.0, 0.22, 0, 0.06, 0.34, 1.1, 0, D, null, false, { inner: true, part: 'body' });
        K.box(-1.75, 0.38, 0, 0.8, 0.06, 1.3, 0, D, null, false, { inner: true, part: 'body' });   // (the luggage floor under the tailgate, over the axle)
        // ---- the engine's bay (the inner block: drawn once the bonnet opens or a part is off): the V12 dressed as its own. On the block
        //      (K.engine above: its deck, the valley's cover, the two plenums) each bank's cam cover, the six runners from its plenum down
        //      to the head, the exhaust's headers out of the head's side into the collector along the block and the downpipe back under
        //      the floor (Normalni: three siamesed a bank); the throttle bodies' ducts forward to the two air boxes in the nose's corners
        //      (the garage's filter in their place: mounts.filter_zraka, on the left bank); at the front the crank's pulley, the
        //      alternator, the water pump's housing with the two hoses to the radiator, its header tank and fan; behind the engine the
        //      bell housing; on the bulkhead the brake servo with its master cylinder and reservoir; on the inner wings the strut tops,
        //      the coolant's expansion tank and the washer bottle; the battery in the boot (the garage's: mounts.akumulator).
        //      Visoki: all twelve runners and headers, the plug leads' looms with the twelve plug caps, the two distributors and their
        //      coils, the fuel rails, the oil filler and the dipstick, the oil filter, the belt, the fan's shroud, the radiator's cap and
        //      its core's fins, the hoses' clips, the fuse box, the loom along the wing, the battery's terminals and its cable ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi, od = (dir) => Object.assign({ dir }, IN);
          const AL = [0.62, 0.63, 0.66], CG = [0.36, 0.37, 0.39], EX = [0.36, 0.3, 0.26], RD = [0.6, 0.12, 0.1], HT = [0.07, 0.07, 0.08], BR = [0.72, 0.56, 0.24], WT = [0.88, 0.89, 0.86];
          const XS = hi ? [0.63, 0.77, 0.91, 1.05, 1.19, 1.33] : [0.7, 0.98, 1.26];   // (a bank's six cylinders; Normalni: in pairs)
          for (const sd of [-1, 1]) {
            K.box(0.98, 0.591, sd * 0.25, 0.86, 0.024, 0.1, 0, RD, null, true, IN);                                        // the bank's cam cover
            for (const x of XS) { K.bar([x, 0.69, sd * 0.17], [x, 0.612, sd * 0.235], hi ? 0.016 : 0.02, AL, inn(3));         // the runners from the plenum to the head
              K.bar([x + 0.03, 0.5, sd * 0.3], [x - 0.03, 0.41, sd * 0.4], hi ? 0.02 : 0.026, EX, inn(3)); }                 // the headers out of the head
            K.bar([0.58, 0.4, sd * 0.4], [1.36, 0.4, sd * 0.4], 0.03, EX, inn(4));                                           // the collector along the block
            K.bar([0.6, 0.4, sd * 0.4], [0.3, 0.25, sd * 0.3], 0.032, EX, inn(4));                                           // the downpipe back under the floor
            K.cyl([1.42, 0.755, sd * 0.7], [1.42, 0.772, sd * 0.7], 0.06, CG, inn(6, { capA: null, capB: AL }));             // the strut's top on the inner wing
            if (hi) { K.bar([0.5, 0.626, sd * 0.306], [1.38, 0.626, sd * 0.306], 0.008, HT, inn(3));                         // the plug leads' loom along the cover
              for (const x of XS) K.rect(x, 0.6165, sd * 0.262, 0.03, 0.03, HT, od('y'));                                    // the plug caps
              K.cyl([0.52, 0.64, sd * 0.25], [0.46, 0.64, sd * 0.25], 0.034, [0.42, 0.18, 0.1], inn(5, { capA: null }));     // the distributor on the cam's end
              K.cyl([0.34, 0.66, sd * 0.2], [0.34, 0.74, sd * 0.2], 0.026, HT, inn(5, { capA: null, capB: [0.42, 0.18, 0.1] }));   // its coil by the bulkhead
              K.bar([0.34, 0.74, sd * 0.2], [0.46, 0.64, sd * 0.25], 0.006, HT, inn(3));
              K.bar([0.6, 0.655, sd * 0.205], [1.36, 0.655, sd * 0.205], 0.007, BR, inn(3)); }                               // the fuel rail under the plenum
          }
          K.deli('filter_zraka', () => { for (const sd of [-1, 1]) {   // (stock: an air box in each corner of the nose, its duct back to the plenum's throttle body)
            K.box(1.84, 0.47, sd * 0.4, 0.2, 0.13, 0.2, 0, HT, [0.13, 0.13, 0.14], true, IN);
            K.bar([1.38, 0.7, sd * 0.15], [1.76, 0.56, sd * 0.38], 0.038, HT, inn(4)); } });
          K.cyl([1.38, 0.7, -0.15], [1.41, 0.7, -0.15], 0.042, AL, inn(5)); K.cyl([1.38, 0.7, 0.15], [1.41, 0.7, 0.15], 0.042, AL, inn(5));   // the throttle bodies
          K.discX(1.443, 0.36, 0, 0.075, 8, HT, 1, IN);                                                                      // the crank's pulley
          K.cyl([1.37, 0.5, -0.365], [1.47, 0.5, -0.365], 0.048, AL, inn(5));                                                // the alternator
          K.box(1.465, 0.5, 0, 0.05, 0.11, 0.16, 0, AL, null, true, IN);                                                     // the water pump's housing, the thermostat on it
          K.bar([1.48, 0.59, 0.05], [1.99, 0.535, 0.3], 0.022, HT, inn(4));                                                  // the upper hose to the radiator
          K.bar([1.47, 0.52, -0.06], [1.99, 0.27, -0.36], 0.024, HT, inn(4));                                                // the lower hose
          K.box(2.0, 0.56, 0, 0.08, 0.035, 1.02, 0, AL, null, true, IN);                                                     // the radiator's header tank
          K.discX(1.968, 0.39, 0, 0.16, 8, [0.16, 0.16, 0.17], -1, IN);                                                      // its fan
          K.cyl([0.52, 0.42, 0], [0.34, 0.42, 0], 0.2, CG, inn(6, { r2: 0.14, capA: null, capB: null }));                    // the bell housing
          K.cyl([0.19, 0.74, -0.4], [0.29, 0.74, -0.4], 0.095, HT, inn(8, { capA: null }));                                  // the brake servo on the bulkhead
          K.cyl([0.29, 0.74, -0.4], [0.42, 0.74, -0.4], 0.026, AL, inn(4));                                                  // the master cylinder
          K.box(0.37, 0.762, -0.4, 0.07, 0.06, 0.055, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, IN);                    // the brake fluid's reservoir
          K.box(1.14, 0.755, 0.69, 0.16, 0.07, 0.11, 0, WT, [0.12, 0.12, 0.13], true, IN);                                   // the coolant's expansion tank on the right wing
          K.box(1.14, 0.755, -0.69, 0.14, 0.065, 0.11, 0, [0.72, 0.78, 0.86], [0.1, 0.2, 0.5], true, IN);                    // the washer bottle on the left
          K.deli('akumulator', () => { K.box(-1.85, 0.442, 0.42, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN);   // (the battery in the boot, behind the axle)
            if (hi) for (const dz of [-0.04, 0.04]) K.cyl([-1.85, 0.612, 0.42 + dz], [-1.85, 0.632, 0.42 + dz], 0.012, dz < 0 ? [0.85, 0.12, 0.08] : HT, inn(4)); });
          if (hi) {
            K.cyl([1.38, 0.615, 0.25], [1.38, 0.645, 0.25], 0.026, HT, inn(6, { capA: null }));                              // the oil filler on the right cover
            K.bar([1.4, 0.5, -0.312], [1.4, 0.665, -0.33], 0.005, [0.95, 0.78, 0.1], inn(3));                                // the dipstick
            K.cyl([1.44, 0.3, 0.2], [1.54, 0.3, 0.2], 0.04, [0.85, 0.5, 0.12], inn(6, { capA: null }));                      // the oil filter
            K.bar([1.452, 0.36, 0.0], [1.452, 0.5, -0.33], 0.006, HT, inn(3)); K.bar([1.452, 0.36, 0.0], [1.452, 0.59, 0.0], 0.006, HT, inn(3));   // the belt: to the alternator, to the pump
            K.cyl([1.93, 0.39, 0], [1.968, 0.39, 0], 0.19, [0.1, 0.1, 0.11], inn(8, { capA: null, capB: null }));             // the fan's shroud
            K.cyl([2.0, 0.595, 0.3], [2.0, 0.612, 0.3], 0.024, HT, inn(6, { capA: null }));                                  // the radiator's cap
            for (const y of [0.27, 0.33, 0.45, 0.51]) K.rect(1.9685, y, 0, 1.06, 0.012, AL, od('-x'));                       // the core's fins behind the fan
            for (const [x, y, z] of [[1.52, 0.5855, 0.07], [1.95, 0.539, 0.28], [1.51, 0.5, -0.083], [1.95, 0.29, -0.337]]) K.cyl([x - 0.008, y, z], [x + 0.008, y, z], 0.028, AL, inn(4, { capA: null, capB: null }));   // the hoses' clips
            K.box(1.62, 0.755, 0.69, 0.16, 0.022, 0.12, 0, HT, [0.13, 0.13, 0.14], true, IN);                                 // the fuse box on the right wing
            K.bar([0.2, 0.7, 0.56], [1.02, 0.745, 0.62], 0.009, HT, inn(3)); K.bar([1.22, 0.765, 0.64], [1.54, 0.765, 0.64], 0.009, HT, inn(3));   // the loom along the wing to it
            K.bar([-1.85, 0.625, 0.38], [-1.5, 0.45, 0.6], 0.008, [0.85, 0.12, 0.08], inn(3));                               // the battery's cable forward along the sill
          }
        }
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (stock: none; the garage's on the V12, the wheels)
      },
    },
  });
})();
