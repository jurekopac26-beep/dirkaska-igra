/* Vehicle 'perun' — PERUN V12: a 1980s wedge-shaped mid-engined supercar. Signature features: 1) a flat wedge nose and a steep
   windscreen, 2) scissor doors, 3) NACA ducts in the doors and big intakes behind them, 4) a huge rear wing on two pylons, 5) very wide
   rear wheel arches. L 4.14 W 2.00 H 1.07, wheelbase 2.50, overhangs F 0.78 R 0.86 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the slim stock lamp in the nose's black face: its outline (u out from the car's middle, v up;
  // metres round z 0.56, y 0.44): every option takes it
  const SLIT = [[-0.15, -0.0325], [0.15, -0.0325], [0.15, 0.0325], [-0.15, 0.0325]];
  VEHICLE_DEFS.push({
    id: 'perun', name: 'PERUN V12', cat: 'super', ord: 1, drive: 'MR',
    desc: 'Klinast superšportnik iz 80-ih s škarjastimi vrati, dovodi NACA in ogromnim krilom.',
    phys: { mass: 1490, a: 1.29, b: 1.21, kI: 1.2, kw: 420, redline: 7800, idle: 950, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 3.86, rw: 0.32, cDrag: 0.38, len: 4.14, wid: 2, steerMax: 0.6,
      tracK: 1.1, brakeK: 1.05, spinK: 0.3 },
    arc: { amax: 1.8, kv: 2, rmin: 4.6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.18, pwr: 0.08, out: 1.2, turn: 1.15, w: 1.02 },   // (the MR layer: quick turn-in, lift rotation)
    stats: { power: 10, grip: 8, weight: 5, drift: 7 },
    price: 85000, pk: 'ppo', field: ['perun'],
    // (its panes, core.js PANE, #2098 K133: the low windscreen, the rear window over the engine and each door's glass; it has no quarter windows; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.04, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.53, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.05, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: -0.05, lz: 1, k: 'DR' }],
    snd: { kind: 'v12', hz: 1.05, loud: 1.2 },
    expect: { t100: [2.97, 3.49], vmax: [248, 264], latG: [2.3, 2.4], d100: [21.8, 24.1] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps', plate: 'number plate', wiperFront: 'windscreen wiper' },
    parts: { set: 'race', ht: 1.07, y0: 0.16,
      // (as KOLIBRI's: the slim lamps in the nose's black face parts of their own, mounted on the front bumper (they go with it); a hit on
      // their corner knocks one out. The tail lamps with the amber and the reversing lamp beside them likewise out of the black panel; the
      // number plate on the rear bumper, the wiper at the windscreen's foot)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: 1.0, lz: -0.56, f: 0.31, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: 1.0, lz: 0.56, f: 0.31, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -1.0, lz: -0.45, f: 0.55 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -1.0, lz: 0.45, f: 0.55 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.22, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.14, lz: -0.12, f: 0.76 },
      },
      // (where the look has them: the engine cover from the rear glass's foot to the tail, the front lid with the nose's top, the doors with
      // their glass, the quarters with their airboxes, the mirrors on stalks at the windscreen's foot, the wing high over the tail)
      over: { trunk: { lx: -0.82, y: 0.88 }, hood: { lx: 0.67 }, doorL: { lx: -0.01, y: 0.66 }, doorR: { lx: -0.01, y: 0.66 }, quarterL: { y: 0.68, h: 0.15 }, quarterR: { y: 0.68, h: 0.15 },
        mirrorL: { lx: 0.11, lz: -0.92, y: 0.87 }, mirrorR: { lx: 0.11, lz: 0.92, y: 0.87 }, wing: { lx: -0.87, y: 1.0 } } },
    // where the garage's parts go (js/deli.js, look units): the wing on the engine cover's back edge, in the wing's part (in place of the
    // big wing on its pylons); the head lamps in the place of the slim stock lamps (every option in their outline, SLIT), in the lamps'
    // parts; the rims
    mounts: {
      krilo: { x: -1.99, w: 0.8, part: 'wing' },
      zarometi: { x: 2.07, y0: 0.44, lean: 0, zc: 0.56, yc: 0.44, s: 0.3, hosts: ['headL', 'headR'], shape: SLIT, bulge: 0, ringW: 0.005 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit round the nose's face and the tail (in place of the black chin and the valance under
      // the tail; the skirts between the arches); the front lid's top from the cowl to the wedge's edge, between the pop-up lamps' lids; the
      // grille in the slot under the lamps; the indicators in place of the stock amber ones in the nose's black face (the amber side
      // markers go with them), on the front wings behind the arches, on the tail's valance, the mirrors' noses; the rally lamps on the face's
      // corners, on a bar before the nose, in the slot, at the roof's front edge, a pod over the nose
      aero: { xf: 2.08, xr: -2.07, w: 0.62, yf: 0.215, yr: 0.27, sill: [-0.82, 0.9], ws: 0.86, ys: 0.17, lipF: [1.98, 0.15, 0.2, 0.072, 1.5],
        lipR: [-1.99, 0.22, 0.16, 0.05, 1.5], exh: [0.09, 0.038], valY: 0.3, wsF: 0.955, wsR: 1.0, archIn: 0 },
      prtljaznik: { x: [-1.94, -1.3], w: 0.52, part: 'trunk' },   // (the engine cover's top from the rear glass's foot to the wing, in place of the stock louvred panel)
      hauba: { x0: 0.46, x1: 1.96, w: 0.33, cells: 3 },
      maska: { x: 2.073, y0: 0.305, lean: 0, yc: 0.305, w: 0.8, h: 0.05, part: 'bumperF' },
      zmigavci: { front: { x: 2.075, y: 0.44, z: 0.33, w: 0.13, h: 0.065, part: 'bumperF' }, side: { x: 1.78, y: 0.485, z: 0.8959, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.07, y: 0.38, z: 0.65, part: 'bumperR' }, mirror: { x: 0.2655, y: 0.88, z: 0.95, w: 0.08, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.065, 0.32, 0.66], nose: [2.0, 0.44], intake: [2.073, 0.305, 0.8, 0.05], roof: [-0.26, 0.6], pod: [2.03, 0.51, 0.71, 0.6], foot: 0.3,
        part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of each side's red lamp with the amber and the reversing lamp beside it on the black
      // panel, a band across it under the grille between them; the exhaust's tips where the stock four are at the valance's foot; the lid
      // (prtljaznik) is the engine cover's top in its louvred panel's place, between the stock wing's inner pylons' feet; the tow points on the faces (in front beside
      // the slot, none behind rally lamps before the nose; behind beside the plate); the mudflaps behind the wheels, the sills' guards
      zadnje_luci: { x: -2.056, zc: 0.5, yc: 0.66, w: 0.14, h: 0.3, s: 0.9, shape: [[-0.255, -0.065], [0.25, -0.065], [0.25, 0.065], [-0.255, 0.065]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.075, y: 0.545, w: 0.24, h: 0.035, part: 'body' } },
      auspuh: { x: -2.11, y: 0.26, z: 0.145, r: 0.038, len: 0.2, part: 'body', pipeX: -1.74, pipe: 0.252 },   // (pipeX: the engine behind the cabin, the pipes from its end, not forward under the gearbox)
      vlecne_kljuke: { f: [2.07, 0.37, -0.47], r: [-2.07, 0.42, 0.42], behindLamps: true },
      lovilci_blata: { x: [0.9, -1.6], z: [0.6, 0.88], y: [0.32, 0.07], sill: [-0.78, 0.86, 0.17, 0.86], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) the sunroof and the scoop on the roof (between the rear glass's top and the windscreen's), the aerials on it (the
      // rod by its right edge, the fins beside the start number, the stub and the whip behind the rally lamps' bar), the louvres on the rear glass
      streha: { x0: -0.88, x1: -0.34, xf: -0.36, xr: -0.7, back: -0.9, part: 'body' },
      stresna_zajemalka: { x: -0.32, z: 0, back: -0.9, part: 'body' },
      antena: { x: -0.55, z: 0.45, fin: [-0.78, -0.36], side: true, front: [-0.36, 0.45], whip: -0.36, part: 'body' },
      zaluzije: { x0: -1.27, y0: 0.9646, x1: -1.08, y1: 1.0148, w: 0.5, part: 'body' },

      // (js/deli/bok.js) the mirrors (the stock ones on stalks), the doors (scissor doors: inside their shut lines, the skirts' stripe to the
      // belt; a handle; the glass from the B-pillar to the A-pillar's line; its frame), the brakes, the wheel nuts (five)
      ogledala: { x: 0.22, y: 0.88, z: 0.95, w: 0.09, h: 0.075, d: 0.17, z0: 0.84 },
      vrata: { x: [-0.6, 0.6], y: [0.41, 0.74], handle: [-0.5, 0.72, 0.906, 0.12, 0.024], win: [[-0.58, 0.07], [0.38, 0.07], [-0.18, 0.93], [-0.58, 0.93]],
        netIn: -0.009, lexOut: 0.008, frame: [-0.62, -0.58, 0.93, 0.97] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the roof and the front lid (not over the glass, nor the black engine cover); the
      // decals on the doors under the NACA ducts and behind the rear arches, on the front lid between the lamps' lids, on the roof; the sun
      // strip across the windscreen's top; the calipers; the fuel cap on the right rear quarter (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.12, 0.3], x: [[-0.92, -0.22], [0.45, 2.0]] },
      nalepke: { side: [[-0.58, 0.38], [-2.02, -1.62]], y: [0.42, 0.54], hood: { x: [1.31, 1.84], z: [0.05, 0.3] }, roof: { x: [-0.88, -0.3] } },
      soncni_pas: { x: [-0.21, -0.08], lift: 0.003, w: 0.5 }, zamasek: { x: -1.75, y: 0.75, z: 0.9515, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) on the V12 behind the seats: the filter on its top's left front, the ECU on its right
      // front, the turbos on its rear; the battery in the front boot by the left wheel's housing; the struts and bars at the wheels
      filter_zraka: { x: -1.11, y: 0.62, z: -0.2 }, akumulator: { x: 1.29, y: 0.22, z: -0.468 }, turbo: { x: -1.75, y: 0.45, z: 0.36, twin: [-0.06, 0.03] },
      cip: { x: -1.1, y: 0.68, z: 0.22 },
      vzmeti: { in: 0.19, top: 0.66 }, amortizerji: { in: 0.19, top: 0.66 }, stabilizatorji: { in: 0.18, floor: 0.2 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, tail to nose: the low tail with its black lamp panel, the flat engine
    // cover between the hips, the rear glass between the buttresses, the short roof, the long raked windscreen, the front lid falling in
    // one wedge to the low nose. The standard regions split it: the doors (scissor doors, hinged across the car at their front: their glass,
    // the NACA ducts), the front wings and the rear quarters (their flares; the airbox scoops on the buttresses), the front lid (the pop-up
    // lamps' lids), the engine cover (trunk), the bumpers (the nose's face with its lamps; the tail's valance); the wing on its two pylons
    look: {
      hi: true,   // (Visoki: the engine bay's, the front boot's and the underside's small things, the shell the same)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the cabin, the V12's bay, the front boot and the underside together: the inner block over a car's 800 / 1200; drawn only once a lid opens, a part is off or the car is up on the lift)
      body: { len: 4.14, wid: 2, roofY: 1.07, wz: 0.2,
        //       x      w      yb    ybelt  wt     yt     cr      kind tuck
        secs: [[-2.07, 0.86, 0.26, 0.78, 0.82, 0.83, 0.01, 'b', 0.08],     // the tail's face (the black lamp panel on it)
          [-1.99, 0.925, 0.21, 0.82, 0.87, 0.865, 0.012, 'b', 0.1],        // the deck's back edge
          [-1.6, 0.968, 0.18, 0.86, 0.8, 0.895, 0.02, 'b', 0.12],          // the engine cover between the hips, low under the wing
          [-1.28, 0.95, 0.17, 0.88, 0.58, 0.95, 0.02, 'gr', 0.12],         // the rear glass's foot (the buttresses beside it)
          [-0.92, 0.915, 0.16, 0.84, 0.6, 1.02, 0.045, 'r', 0.12],         // the roof's back edge
          [-0.22, 0.9, 0.16, 0.79, 0.63, 1.03, 0.04, 'gf', 0.11],          // the windscreen's top
          [0.4, 0.905, 0.16, 0.75, 0.79, 0.785, 0.006, 'b', 0.11],         // its base (the cowl)
          [1.29, 0.92, 0.17, 0.69, 0.86, 0.715, -0.012, 'b', 0.11],        // the front lid over the axle (sunk a little between the wings)
          [1.86, 0.885, 0.19, 0.58, 0.82, 0.6, -0.006, 'b', 0.1],          // the wedge falls to the nose
          [2.02, 0.82, 0.2, 0.5, 0.76, 0.535, 0, 'b', 0.09],               // its sharp front edge; under it the chin slopes back
          [2.07, 0.77, 0.27, 0.47, 0.72, 0.5, 0, 'b', 0.05]],              // the nose's face
        eye: { x: -0.55, y: 0.97 },                                         // (over the front lid's plane: the lid in sight from the seat)
        door: [0.62, -0.62], bumpF: 0.2, bumpR: 0.16, bumpY: [0.34, 0.45],
        engine: [-1.42, 0.74], engRear: true },                           // (the V12 behind the seats, under the engine cover)
      wheels: { style: 'std', spokes: 0, w: 0.245, wR: 0.34, rimK: 0.66, rim: [0.8, 0.72, 0.5], cap: [0.24, 0.24, 0.26], gap: 0.04 },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1], AMB = [0.95, 0.5, 0.08];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (between the arches: the sills)
        // ---- the shell: the paint; the glass (the windscreen and the side glass beside it, the door glass, the rear glass); the sills black;
        //      the nose's face black over a painted valance (the bumper), the tail's face painted over a dark valance ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? B : K.shade(P, 0.7);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return at.x > -0.62 ? G : P;   // (the door's glass; behind it the buttress)
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: B, colLow: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, colLow: D } } });
        const D2 = L.decal;
        // ---- the glasshouse: black frames along the glass's foot and the roof's edge, the A-pillars, the B-pillar at the door's rear edge,
        //      the split in the door glass ----
        D2.band([[-0.62, 0], [0.4, 0], [0.4, 0.07], [-0.62, 0.07]], B, null, 0.008);
        D2.band([[-0.62, 0.93], [0.4, 0.93], [0.4, 1], [-0.62, 1]], B, null, 0.008);
        D2.band([[-0.66, 0], [-0.6, 0], [-0.6, 1], [-0.66, 1]], B, null, 0.01);
        D2.band([[-0.6, 0.42], [0.05, 0.42], [0.05, 0.47], [-0.6, 0.47]], B, null, 0.01);
        // ---- the doors (scissor doors: no handle, the hinge across the car at the front): the shut lines, the NACA duct in each ----
        for (const x of [0.62, -0.62]) D2.side([[x - 0.006, 0.2], [x + 0.006, 0.2], [x + 0.006, 0.95], [x - 0.006, 0.95]], D, null, 0.004);
        D2.band([[0.614, 0], [0.626, 0], [0.42, 1], [0.408, 1]], D, null, 0.004);
        D2.side([[0.2, 0.647], [-0.2, 0.62], [-0.2, 0.675]], K.shade(P, 0.3), null, 0.006);                    // the duct's narrow front
        D2.side([[-0.2, 0.62], [-0.56, 0.55], [-0.56, 0.72], [-0.2, 0.675]], K.shade(P, 0.3), null, 0.006);    // flaring to its mouth
        D2.side([[-0.6, 0.55], [-0.56, 0.55], [-0.56, 0.72], [-0.6, 0.72]], B, null, 0.007);                    // the mouth
        // ---- behind the doors: the intake the ducts blow into (on the quarters, before the rear wheels: black, its slats) ----
        D2.side([[-0.65, 0.53], [-0.8, 0.5], [-0.8, 0.72], [-0.65, 0.73]], B, null, 0.006);
        for (const y of [0.585, 0.65]) D2.side([[-0.66, y], [-0.79, y - 0.01], [-0.79, y + 0.012], [-0.66, y + 0.022]], [0.22, 0.22, 0.24], null, 0.009);
        // ---- the side: black skirts from arch to arch (down to the sills), a stripe over them ----
        D2.side([[XA + 0.03, 0.2], [XB - 0.03, 0.2], [XB - 0.03, 0.37], [XA + 0.03, 0.37]], B, null, 0.006);
        D2.side([[XA + 0.03, 0.38], [XB - 0.03, 0.38], [XB - 0.03, 0.4], [XA + 0.03, 0.4]], S, null, 0.006);
        const zm = K.fitted && K.fitted.zmigavci;   // (the garage's indicators: the stock ones go, the amber side markers with them)
        if (!zm) D2.side([[1.74, 0.47], [1.82, 0.47], [1.82, 0.5], [1.74, 0.5]], AMB, null, 0.006);              // the side markers: amber in front,
        D2.side([[-1.93, 0.6], [-1.86, 0.6], [-1.86, 0.63], [-1.93, 0.63]], [0.62, 0.06, 0.05], null, 0.006);     //  red behind
        // ---- the airboxes: a scoop on each buttress behind the door's glass, its mouth forward (black, its slats) ----
        const band = (x, z) => { const w = L.prop(x, 'w'), wt = L.prop(x, 'wt'), yb = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt'); return yb + (yt - yb) * Math.max(0, Math.min(1, (w - Math.abs(z)) / (w - wt))); };
        for (const sd of [-1, 1]) {
          const ring = (x, top, zi, zo) => [[x, band(x, zi) - 0.012, sd * zi], [x, top, sd * zi], [x, top - 0.012, sd * zo], [x, band(x, zo) - 0.012, sd * zo]];
          K.skin([ring(-0.665, 1.02, 0.68, 0.9), ring(-0.9, 1.012, 0.68, 0.905), ring(-1.25, 0.965, 0.68, 0.92)], P, B, P);
          for (const y of [0.94, 0.98]) K.rect(-0.66, y, sd * 0.77, 0.24, 0.012, D, { part: sd < 0 ? 'quarterL' : 'quarterR' });
        }
        // ---- the wheel arches: flares, the rear ones very wide ----
        for (const sd of [-1, 1]) {
          K.flare(K.fx, 0.365, 0.405, sd * 0.895, sd * 0.955, K.shade(P, 0.86), { a0: 0.06, a1: Math.PI - 0.06 });
          K.flare(K.rx, 0.365, 0.52, sd * 0.925, sd * 1.0, K.shade(P, 0.86), { a0: 0.02, a1: Math.PI - 0.02 });
        }
        // ---- the nose: the black strip with the lamps (the pop-up lamps are shut in the lid), the painted valance with its intakes, the
        //      black chin spoiler (the bumper) ----
        let chin = false;   // (the stock chin drawn: no garage kit fitted, K.deli('aero'); so the stock valance too, in its place in the tail)
        K.part('bumperF', () => {
          K.deli('aero', () => { K.box(1.98, 0.15, 0, 0.2, 0.065, 1.5, 0, B); chin = true; });   // (the garage's kit in its place: mounts.aero)
          K.deli('maska', () => K.grille(2.073, 0.305, 0, 0.8, 0.05, { slats: 1 }));   // (the garage's grille in the slot: mounts.maska)
          if (!zm) for (const sd of [-1, 1]) K.rect(2.075, 0.44, sd * 0.33, 0.13, 0.065, AMB);
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's on the face, before the nose, in the slot, the roof: mounts.relijske_luci)
        });
        K.deli('zmigavci', () => {});   // (the stock ones above; the garage's in the nose's face, on the front wings, the valance, the mirrors)
        K.part('hood', () => K.deli('hauba', () => {}));   // (stock: none; the garage's lid top between the lamps' lids: mounts.hauba)
        // (the lamps parts of their own, on the bumper: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.078, 0.44, sd * 0.56, 0.035, { shape: 'rect', w: 0.3, h: 0.065, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the front lid: the pop-up lamps' lids (shut), the shut line at the cowl ----
        for (const sd of [-1, 1]) {
          const Z = (p) => p.map(([x, z]) => [x, sd * z]), x0 = 1.48, x1 = 1.82, zi = 0.36, zo = 0.76, t = 0.016;
          for (const p of [[[x0, zi], [x1, zi], [x1, zi + t], [x0, zi + t]], [[x0, zo - t], [x1, zo - t], [x1, zo], [x0, zo]],
            [[x0, zi], [x0 + t, zi], [x0 + t, zo], [x0, zo]], [[x1 - t, zi], [x1, zi], [x1, zo], [x1 - t, zo]]]) D2.top(Z(p), D, 0.004);
        }
        D2.top([[0.43, -0.78], [0.445, -0.78], [0.445, 0.78], [0.43, 0.78]], D, 0.004);
        // ---- the wing: a big plank on two pylons over the tail, endplates at its tips (the garage's wing in its place: K.deli, mounts.krilo) ----
        K.part('wing', () => K.deli('krilo', () => {
          K.wingPlank(-1.55, 1.0, -2.04, 1.05, 0.04, -0.87, 0.87, P);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.53, 0.97], [-2.07, 1.0], [-2.07, 1.1], [-1.55, 1.05]], sd * 0.88, 0.016, B);
            K.endplate([[-1.62, 0.87], [-1.88, 0.84], [-1.95, 1.045], [-1.68, 1.01]], sd * 0.4, 0.04, B);
          }
        }), { noCrush: true, noDent: true });
        // ---- the engine cover: a black louvred panel under the wing ----
        K.part('trunk', () => K.deli('prtljaznik', () => {   // (the garage's engine cover in the panel's place: mounts.prtljaznik)
          D2.top([[-1.3, -0.52], [-1.94, -0.52], [-1.94, 0.52], [-1.3, 0.52]], B, 0.004);   // (from the rear glass's foot: one dark band to the wing)
          for (let i = 0; i < 5; i++) { const x = -1.42 - i * 0.11; D2.top([[x, -0.47], [x - 0.035, -0.47], [x - 0.035, 0.47], [x, 0.47]], [0.24, 0.24, 0.26], 0.008); } }));
        // ---- the tail: the black panel with the lamps, the grille between them, the dark valance (the bumper), the four pipes ----
        const tx = -2.07;
        K.rect(tx - 0.002, 0.64, 0, 1.6, 0.27, B, { dir: '-x', part: 'body' });
        K.grille(tx - 0.004, 0.64, 0, 0.42, 0.16, { dir: -1, slats: 3, part: 'body' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (each side's lamps a part of its own: the red lens, the amber, the reversing lamp; the garage's in their place)
          K.tailLamp(tx - 0.004, 0.66, sd * 0.6, 0.3, 0.13, { host: tp });
          K.rect(tx - 0.005, 0.66, sd * 0.38, 0.12, 0.13, AMB, { dir: '-x', host: tp });
          K.rect(tx - 0.005, 0.66, sd * 0.28, 0.07, 0.13, [0.9, 0.9, 0.88], { dir: '-x', host: tp });
        } });
        K.part('bumperR', () => { if (chin) K.box(-1.99, 0.22, 0, 0.16, 0.05, 1.5, 0, B); });   // (the valance: with the chin, K.deli('aero'))
        K.box(tx - 0.001, 0.305, 0, 0.006, 0.11, 0.5, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the plate: a thin plate, a part of its own on the bumper)
        K.deli('auspuh', () => { for (const z of [-0.2, -0.09, 0.09, 0.2]) K.exhaust(-2.11, 0.26, z, 0.038, 0.2, { part: 'body' }); });   // (at the valance's foot, under the plate; the garage's: mounts.auspuh)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's tow points, mudflaps and sills' guards)
        // ---- the mirrors (black, on stalks at the windscreen's foot), the single wiper ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.22, 0.88, sd * 0.95, { col: B, w: 0.09, h: 0.075, d: 0.17, arm: B, z0: sd * 0.84 }); });   // (the garage's in their place: mounts.ogledala)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });   // (stock: none; the garage's on the roof and the rear glass)
        K.deli('vrata', () => {});   // (stock: no handles (scissor doors); the garage's doors: mounts.vrata)
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek', 'soncni_pas']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, the fuel cap, the windscreen's top)
        K.bar([0.37, L.topY(0.37, -0.6) + 0.012, -0.6], [0.2, L.topY(0.2, 0.35) + 0.012, 0.35], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the underside (seen from below on the garage's lift; the inner block, as the other cars': drawn once a part is off or the car
        //      is up on the lift): a mid-engined car's. The flat floor under the cabin (the gearbox's belly, the tunnel's foot, a finger under
        //      it), a tank's foot either side of it ahead of the rear wheels, a guard plate at the bulkhead; behind it the bay's ceiling a
        //      step higher, so the V12's sump, its collectors and the cross silencer (the engine bay's own, below) hang in view; the
        //      differential in its casting on the axle line, a half-shaft each side, a cross-member ahead of it and the lower arms; in
        //      front the pan under the boot, the subframe's plate and the lower arms. Visoki: the brake and the fuel line along the
        //      tunnel, the silencer's rubbers, the steering rack, the tanks' straps ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const W = 0.58, YC = 0.19, YF = 0.2, YB = 0.4;   // (the wheel houses' inner walls; the floor under the cabin, at the nose; the bay's ceiling)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };   // (a face seen from its 'out' side)
          const dn = (pts, col) => fc(pts, col || PAN, [0, -1, 0]);
          const pan = (x0, y0, x1, y1, z0, z1, col) => dn([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col);
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };   // (a casting hanging from above: its foot and four walls)
          K.part('body', () => {
            dn([[0.93, YC, W], [0.62, YC, 0.84], [-0.62, YC, 0.84], [-0.85, YC, W], [-0.85, YC, -W], [-0.62, YC, -0.84], [0.62, YC, -0.84], [0.93, YC, -W]]);   // (the cabin's floor: sill to sill, narrowed to the wheel houses' walls)
            pan(0.93, YC, 1.65, YF, -W, W); dn([[1.65, YF, -W], [1.88, YF, -0.82], [1.88, YF, 0.82], [1.65, YF, W]]);   // (under the boot, to the chin)
            fc([[-0.85, YC, -W], [-0.85, YC, W], [-0.85, YB, W], [-0.85, YB, -W]], PAN2, [-1, 0, 0]);   // (the step at the bulkhead: the bay's ceiling higher)
            pan(-0.85, YB, -1.58, YB, -W, W, PAN2); dn([[-1.58, YB, -0.82], [-2.07, YB, -0.8], [-2.07, YB, 0.8], [-1.58, YB, 0.82]], PAN2);   // (over the engine and the silencer, to the valance)
            dn([[-0.85, YC, -0.3], [-1.02, 0.195, -0.3], [-1.02, 0.195, 0.3], [-0.85, YC, 0.3]], STL);   // (the guard plate under the clutch's bell)
            pan(-1.02, 0.205, -1.1, 0.205, -0.56, 0.56, STL);   // (the rear cross-member: the anti-roll bar's clamps on it, mounts.stabilizatorji)
            tub(-1.3, -1.12, 0, 0.2, 0.2, 0.24, 0.02, ALU, ALU2);   // (the differential in its casting, under the engine on the axle line)
            pan(1.14, 0.184, 1.4, 0.184, -0.4, 0.4, STL);   // (the front subframe's plate)
            for (const sd of [-1, 1]) {
              pan(-0.8, 0.168, -0.46, 0.168, sd * 0.27, sd * 0.53, STL);   // (the two tanks: either side of the tunnel, ahead of the rear wheels)
              dn([[-1.19, 0.215, sd * 0.2], [-1.19, 0.29, sd * 0.66], [-1.23, 0.29, sd * 0.66], [-1.23, 0.215, sd * 0.2]], STL);   // (the half-shaft)
              dn([[1.14, 0.186, sd * 0.4], [1.4, 0.186, sd * 0.4], [1.29, 0.186, sd * 0.68]], STL);   // (the lower arms: from the subframe, from the cross-member)
              dn([[-1.06, 0.195, sd * 0.42], [-1.38, 0.195, sd * 0.42], [-1.21, 0.2, sd * 0.68]], STL);
            }
            if (K.hi) {
              K.bar([0.9, 0.182, -0.17], [-0.84, 0.182, -0.17], 0.005, CU, { n: 3 }); K.bar([0.9, 0.182, 0.17], [-0.84, 0.182, 0.17], 0.005, ALU2, { n: 3 });   // (along the tunnel: the brake line one side, the fuel line the other)
              pan(0.98, 0.186, 1.04, 0.186, -0.56, 0.56, ALU2);   // (the steering rack)
              for (const sd of [-1, 1]) { K.bar([-1.98, 0.325, sd * 0.46], [-1.98, YB, sd * 0.56], 0.012, RUB, { n: 3 });   // (the silencer's rubber hangers, to the ceiling)
                pan(-0.645, 0.166, -0.615, 0.166, sd * 0.27, sd * 0.53, ALU2); }   // (the tank's strap)
            }
          }, { noCrush: true, inner: true });
        }
        // ---- the hinges: the front lid at the cowl, the engine cover at the rear glass, the scissor doors across the car at their front ----
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: mounts; the stock battery and air filter: below, in the bays)
        K.hinge('hood', [0.43, 0.81, -0.6], [0.43, 0.81, 0.6]);
        K.hinge('trunk', [-1.29, 0.95, -0.5], [-1.29, 0.95, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.6, 0.72, sd * 0.93], [0.6, 0.72, sd * 0.6]);
        // ---- inside (seen once a part is off): the cabin of a wedge of the eighties: tan hide over dark trim. Two buckets low down beside the
        //      high tunnel (the gearbox ahead of the engine), a slim dashboard with a boxed binnacle of dials, a small three-spoke wheel, the
        //      open gate and its lever, the pedals, the doors' cards (each goes with its door); behind the bulkhead the V12. Nothing stands
        //      higher than the old seats' backs (the roof's room to cave in); no mirror on the screen ----
        const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), BK = [-1, 0, 0];
        const TAN = [0.58, 0.41, 0.25], TAN2 = [0.44, 0.3, 0.18], PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.26, 0.26, 0.27];
        const CARP = [0.1, 0.085, 0.075], BLK = [0.04, 0.04, 0.045], CHR = [0.66, 0.67, 0.7], RED = [0.92, 0.3, 0.08], DZ = -0.36;
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // (a box's seen sides only: sides 't' its top, 'f' / 'b' to the nose / the tail, 'l' / 'r' to -z / +z, 'u' under it; the hidden ones cost
        // the inner block's triangles)
        const bx = (x, y, z, l, h, w, col, sides, top, q) => { const X = [x - l / 2, x + l / 2], Y = [y, y + h], Z = [z - w / 2, z + w / 2], P = (i, j, k) => [X[i], Y[j], Z[k]], F = {
          t: [[P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], [0, 1, 0]], u: [[P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [0, -1, 0]],
          f: [[P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], [1, 0, 0]], b: [[P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], [-1, 0, 0]],
          l: [[P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], [0, 0, -1]], r: [[P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], [0, 0, 1]] };
          for (const c of sides) face(F[c][0], c === 't' && top ? top : col, F[c][1], q || IN); };
        // (a round part along x (ax 0) or z (ax 2) from u0 to u1, seen from above: m facets from angle t0 to t1 (0: up, positive: to +z or to
        // the nose); cap: its end at u1 closed, that many corners)
        const arc = (ax, u0, u1, y, v, r, col, t0, t1, m, cap, capC) => { const P = (u, t) => { const a = v + Math.sin(t) * r, b = y + Math.cos(t) * r; return ax ? [a, b, u] : [u, b, a]; };
          for (let i = 0; i < m; i++) { const a = t0 + (t1 - t0) * i / m, b = t0 + (t1 - t0) * (i + 1) / m, c = (a + b) / 2; face([P(u0, a), P(u1, a), P(u1, b), P(u0, b)], col, ax ? [Math.sin(c), Math.cos(c), 0] : [0, Math.cos(c), Math.sin(c)], IN); }
          if (cap) { const e = []; for (let i = 0; i < cap; i++) e.push(P(u1, t0 + i / cap * Math.PI * 2)); const s = Math.sign(u1 - u0); face(e, capC || col, ax ? [0, 0, s] : [s, 0, 0], IN); } };
        const hi = !!K.hi;
        // the carpet, the toe board, the bulkhead before the engine, the tunnel (hide on its top)
        face([[-0.94, 0.2, -0.8], [0.82, 0.2, -0.8], [0.82, 0.2, 0.8], [-0.94, 0.2, 0.8]], CARP, [0, 1, 0], IN);
        face([[0.82, 0.185, -0.85], [0.82, 0.185, 0.85], [0.4, 0.755, 0.85], [0.4, 0.755, -0.85]], BLK, [-1, 0.5, 0], IN);
        // the bulkhead between the front boot and the cabin (seen from outside with the nose's parts off, the front lid open): one closed
        // dark wall from side to side, its top up to the windscreen's foot, its sides back behind the doors' front edges, along the toe board
        for (const [p, n] of [[[[0.88, 0.19, -0.62], [0.88, 0.72, -0.87], [0.88, 0.735, -0.8], [0.88, 0.735, 0.8], [0.88, 0.72, 0.87], [0.88, 0.19, 0.62]], [1, 0, 0]],
          [[[0.88, 0.735, -0.8], [0.398, 0.781, -0.785], [0.398, 0.781, 0.785], [0.88, 0.735, 0.8]], [0, 1, 0]],
          ...[-1, 1].flatMap(s => [[[[0.88, 0.735, s * 0.8], [0.398, 0.781, s * 0.785], [0.398, 0.75, s * 0.87], [0.88, 0.72, s * 0.87]], [0, 1, s * 0.3]],
            [[[0.88, 0.19, s * 0.62], [0.88, 0.72, s * 0.87], [0.4, 0.75, s * 0.874], [0.616, 0.2, s * 0.862]], [0, 0, s]]])]) face(p, D, n, IN);
        face([[-0.94, 0.185, -0.84], [-0.94, 0.185, 0.84], [-0.94, 0.78, 0.84], [-0.94, 0.78, -0.84]], TAN2, [1, 0, 0], IN);
        bx(-0.17, 0.185, 0, 1.54, 0.235, 0.26, CARP, 'tlr', TAN2);
        // the dashboard under the shell's top: a dark face, a roll of hide under it; its ends closed (seen with a door gone; to
        // the nose the bulkhead covers it)
        { const Q = [[-0.02, 0.62], [-0.045, 0.53], [0, 0.455], [0.36, 0.455], [0.36, 0.75]], N = [[-1, 0.3, 0], [-1, -0.6, 0], [0, -1, 0]];
          for (let i = 0; i < 3; i++) face([[...Q[i], -0.84], [...Q[i + 1], -0.84], [...Q[i + 1], 0.84], [...Q[i], 0.84]], i === 1 ? TAN : PL, N[i], IN);
          for (const sd of [-1, 1]) face(Q.map(v => [...v, sd * 0.84]), PL, [0, 0, sd], IN); }
        // (its vents: one at each end, two in the middle; the passenger's locker in the face, its catch)
        { const q = (y, z, l) => [-0.02 - 0.025 * (0.612 - y) / 0.082 - (l || 0.004), y, z];
          for (const z of [-0.71, -0.06, 0.06, 0.71]) face([q(0.597, z - 0.05), q(0.597, z + 0.05), q(0.55, z + 0.05), q(0.55, z - 0.05)], BLK, BK, IN);
          face([q(0.6, 0.2), q(0.6, 0.6), q(0.542, 0.6), q(0.542, 0.2)], PL2, BK, IN);
          face([q(0.592, 0.37, 0.006), q(0.592, 0.43, 0.006), q(0.58, 0.43, 0.006), q(0.58, 0.37, 0.006)], CHR, BK, IN); }
        // the binnacle: a box on the dashboard before the driver, a lip over its face; in it two big dials (the rim, the black face, the
        // marks round it, the needle) and four small ones beside them, three tell-tales under
        { const Q = [[-0.05, 0.6], [0.2, 0.6], [0.2, 0.7], [-0.05, 0.72]], w = [DZ - 0.22, DZ + 0.22];
          for (const i of [2, 3]) { const j = (i + 1) % 4; face([[...Q[i], w[0]], [...Q[j], w[0]], [...Q[j], w[1]], [...Q[i], w[1]]], PL, i === 2 ? [0, 1, 0] : BK, IN); }
          for (const k of [0, 1]) face(Q.map(v => [...v, w[k]]), PL, [0, 0, k ? 1 : -1], IN); }
        bx(-0.02, 0.716, DZ, 0.14, 0.012, 0.46, PL2, 'tblr');   // (the lip: its edge to the windscreen is not seen)
        { const X = -0.052, dial = (y, z, r, n, a) => { const pg = (x, q) => Array.from({ length: n }, (_, i) => [x, y + Math.cos((i + 0.5) / n * Math.PI * 2) * q, z + Math.sin((i + 0.5) / n * Math.PI * 2) * q]);
            face(pg(X, r + 0.006), PL3, BK, IN); face(pg(X - 0.001, r), BLK, BK, IN);
            const p = (q, b) => [X - 0.003, y + Math.cos(b) * q, z + Math.sin(b) * q];
            face([p(0.006, a + 1.6), p(0.006, a - 1.6), p(r * 0.88, a)], RED, BK, IN); return p; };
          for (const [dz, a] of [[-0.062, -1.9], [0.062, 0.6]]) { const p = dial(0.661, DZ + dz, 0.043, 10, a);
            for (let i = 0; i < 7; i++) { const b = (i - 3) * 0.7; face([p(0.033, b - 0.07), p(0.033, b + 0.07), p(0.041, b + 0.055), p(0.041, b - 0.055)].map(v => [v[0] + 0.001, v[1], v[2]]), [0.86, 0.86, 0.84], BK, IN); } }
          for (const [dz, y, a] of [[-0.165, 0.688, -0.6], [-0.165, 0.632, 0.5], [0.165, 0.688, 0.2], [0.165, 0.632, -0.9]]) dial(y, DZ + dz, 0.02, hi ? 8 : 6, a);
          [[0.2, 0.7, 0.2], [0.95, 0.6, 0.1], [0.85, 0.12, 0.08]].forEach((c, i) => { const z = DZ + (i - 1) * 0.022; face([[X, 0.606, z - 0.007], [X, 0.606, z + 0.007], [X, 0.614, z + 0.007], [X, 0.614, z - 0.007]], c, BK, IN); }); }
        // the console from the dashboard down to the tunnel: the radio (its lit band, three keys), a row of rocker switches
        face([[-0.02, 0.6, -0.13], [-0.02, 0.6, 0.13], [-0.14, 0.42, 0.13], [-0.14, 0.42, -0.13]], PL2, [-0.83, 0.55, 0], IN);
        for (const sd of [-1, 1]) face([[0.06, 0.42], [0.06, 0.61], [-0.02, 0.6], [-0.14, 0.42]].map(v => [...v, sd * 0.13]), PL2, [0, 0, sd], IN);
        { const q = (t, z, l) => [-0.02 - 0.12 * t - 0.832 * (l || 0.003), 0.6 - 0.18 * t + 0.555 * (l || 0.003), z], NO = [-0.83, 0.55, 0];
          face([q(0.08, -0.1), q(0.08, 0.1), q(0.4, 0.1), q(0.4, -0.1)], BLK, NO, IN);
          face([q(0.13, -0.07, 0.005), q(0.13, 0.03, 0.005), q(0.22, 0.03, 0.005), q(0.22, -0.07, 0.005)], [0.95, 0.55, 0.12], NO, IN);
          for (const z of [-0.06, -0.02, 0.02]) face([q(0.28, z - 0.014, 0.005), q(0.28, z + 0.014, 0.005), q(0.35, z + 0.014, 0.005), q(0.35, z - 0.014, 0.005)], PL3, NO, IN);
          for (let i = 0; i < 5; i++) { const z = (i - 2) * 0.042; face([q(0.56, z - 0.014), q(0.56, z + 0.014), q(0.74, z + 0.014), q(0.74, z - 0.014)], i === 2 ? RED : PL3, NO, IN); } }
        // the steering wheel: a small round rim (a skin round the column's axis), three flat spokes of dark metal, the hub's pad, the column
        // and its two stalks
        { const C = [-0.16, 0.555, DZ], ax = [0.92, -0.39], R = 0.15, rr = 0.016, e2 = [-ax[1], ax[0]];
          const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
          const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
          K.skin(rings, BLK, null, null, IN);
          for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0), at(a, R - rr, 0), 0.011, [0.3, 0.3, 0.32], inn({ n: 3 }));
          K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.042, PL, inn({ n: hi ? 8 : 6, capB: null }));
          K.bar(at(0, 0, 0.02), at(0, 0, 0.34), 0.026, PL, inn({ n: 3 }));
          for (const sd of [-1, 1]) face([[0.02, -0.007, 0.065], [0.12, -0.007, 0.055], [0.12, 0.007, 0.055], [0.02, 0.007, 0.065]].map(v => { const a = Math.atan2(v[1], v[0] * sd); return at(a, Math.hypot(v[0], v[1]), v[2]); }), PL2, BK, IN); }
        // the buckets: the cushion and its side rolls, the back between its bolsters (the old seat's line), the head rest its top; pleats
        // across the hide; the belt from the pillar down to its buckle by the tunnel
        for (const sd of [-1, 1]) { const z = sd * 0.36, p = (s, f) => [-0.69 - 0.4078 * s + 0.9131 * (f || 0), 0.28 + 0.9131 * s + 0.4078 * (f || 0)];
          // (a pad of the back, its seen sides: always its front; 't' its top edge, 'l' / 'r' its sides, 'b' its back)
          const pad = (s0, s1, w0, w1, f, h, zc, col, sides) => { const V = (s, w, g) => [...p(s, f + g), zc + w], up = [-0.4, 0.9, 0], fr = [0.9, 0.4, 0];
            face([V(s0, -w0, h), V(s0, w0, h), V(s1, w1, h), V(s1, -w1, h)], col, fr, IN);
            for (const c of sides) { if (c === 't') face([V(s1, -w1, h), V(s1, w1, h), V(s1, w1, -h), V(s1, -w1, -h)], col, up, IN);
              else if (c === 'b') face([V(s0, -w0, -h), V(s0, w0, -h), V(s1, w1, -h), V(s1, -w1, -h)], col, [-0.9, -0.4, 0], IN);
              else { const k = c === 'l' ? -1 : 1; face([V(s0, k * w0, h), V(s1, k * w1, h), V(s1, k * w1, -h), V(s0, k * w0, -h)], col, [0, 0, k], IN); } } };
          const row = (s0, s1, w0, w1, f) => [[...p(s0, f), z - w0], [...p(s1, f), z - w1], [...p(s1, f), z + w1], [...p(s0, f), z + w0]];
          bx(-0.5, 0.2, z, 0.5, 0.1, 0.34, TAN, 'tf');
          for (const s of [-1, 1]) { bx(-0.5, 0.2, z + s * 0.2, 0.5, 0.135, 0.06, TAN2, s === sd ? 'tflr' : s > 0 ? 'tfl' : 'tfr');   // (the inner one stands against the tunnel)
            pad(0.02, 0.38, 0.03, 0.03, 0.02, 0.055, z + s * 0.2, TAN2, 'tlr'); }
          pad(0, 0.42, 0.17, 0.17, 0, 0.035, z, TAN, 't');
          pad(0.42, 0.55, 0.13, 0.1, 0, 0.035, z, TAN, 'tlrb');
          for (const s of [0.1, 0.2, 0.3]) face(row(s, s + 0.012, 0.165, 0.165, 0.037), TAN2, [1, 0.4, 0], IN);
          for (const x of [-0.42, -0.58]) face([[x, 0.302, z - 0.165], [x + 0.012, 0.302, z - 0.165], [x + 0.012, 0.302, z + 0.165], [x, 0.302, z + 0.165]], TAN2, [0, 1, 0], IN);
          face([[-0.81, 0.725, sd * 0.79], [-0.81, 0.75, sd * 0.775], [-0.6, 0.335, sd * 0.145], [-0.6, 0.31, sd * 0.16]], BLK, [1, 0, 0], IN); }
        // the open gate on the tunnel (a bright plate, its slots), the lever and its ball; the hand brake behind it
        face([[-0.375, 0.424, -0.065], [-0.225, 0.424, -0.065], [-0.225, 0.424, 0.065], [-0.375, 0.424, 0.065]], CHR, [0, 1, 0], IN);
        for (const z of [-0.032, 0, 0.032]) face([[-0.355, 0.4255, z - 0.005], [-0.245, 0.4255, z - 0.005], [-0.245, 0.4255, z + 0.005], [-0.355, 0.4255, z + 0.005]], BLK, [0, 1, 0], IN);
        face([[-0.305, 0.4255, -0.032], [-0.295, 0.4255, -0.032], [-0.295, 0.4255, 0.032], [-0.305, 0.4255, 0.032]], BLK, [0, 1, 0], IN);
        K.bar([-0.3, 0.42, 0], [-0.335, 0.56, -0.032], 0.007, CHR, inn({ n: 3 }));
        K.cyl([-0.332, 0.55, -0.03], [-0.341, 0.585, -0.036], 0.02, BLK, inn({ n: 6, capA: null }));
        K.bar([-0.72, 0.42, 0.06], [-0.6, 0.475, 0.06], 0.011, PL2, inn({ n: 3 }));
        K.bar([-0.6, 0.475, 0.06], [-0.5, 0.508, 0.06], 0.017, BLK, inn(hi ? { n: 5 } : null));
        // the pedals (clutch, brake, the long throttle), each on its arm
        for (const [dz, w, h] of [[-0.13, 0.035, 0.07], [-0.01, 0.04, 0.07], [0.1, 0.025, 0.12]]) { const z = DZ + dz;
          face([[0.67, 0.25, z - w], [0.67, 0.25, z + w], [0.67 - h * 0.35, 0.25 + h, z + w], [0.67 - h * 0.35, 0.25 + h, z - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          face([[0.655, 0.3, z - 0.008], [0.655, 0.3, z + 0.008], [0.6, 0.52, z + 0.008], [0.6, 0.52, z - 0.008]], PL2, [-1, 0, 0], IN); }
        // the doors' cards (each with its door): hide, the dark roll under the glass, the arm rest, the carpet along the foot, the handle,
        // the speaker's grille
        for (const sd of [-1, 1]) { const oo = { inner: true, host: sd < 0 ? 'doorL' : 'doorR' }, dr = (x) => Object.assign({ dir: sd < 0 ? 'z' : '-z' }, oo, x);
          K.rect(-0.02, 0.49, sd * 0.855, 1.12, 0.48, TAN, dr());
          K.rect(-0.02, 0.3, sd * 0.852, 1.12, 0.1, CARP, dr());
          bx(-0.02, 0.7, sd * 0.845, 1.12, 0.035, 0.03, PL, sd < 0 ? 'tr' : 'tl', null, oo);   // (its underside is not seen: its triangles to the nose's panel)
          bx(-0.2, 0.5, sd * 0.825, 0.5, 0.04, 0.06, TAN2, sd < 0 ? 'tufbr' : 'tufbl', null, oo);
          K.rect(-0.12, 0.61, sd * 0.852, 0.09, 0.024, CHR, dr());
          K.rect(0.38, 0.42, sd * 0.852, 0.14, 0.1, BLK, dr()); }
        // (the dashboard's top under the windscreen, in the outer shell: from the seat it meets the cowl's edge and closes the view into
        // the nose under it; sloping to the driver, it shows him its dark face, not the sky's glint)
        K.face([[-0.02, 0.62, -0.8], [-0.02, 0.62, 0.8], [0.398, 0.7835, 0.785], [0.398, 0.7835, -0.785]], D, { part: 'body' });
        for (const sd of [-1, 1]) { const q = [[0.398, 0.7835, sd * 0.785], [0.398, 0.752, sd * 0.89], [-0.02, 0.62, sd * 0.87], [-0.02, 0.62, sd * 0.8]]; K.face(sd > 0 ? q.reverse() : q, D, { part: 'body' }); }
        bx(-1.42, 0.24, 0, 0.95, 0.317, 0.66, [0.36, 0.37, 0.39], 'tblr', [0.2, 0.2, 0.22]);   // (the V12's block, the dark vee on it)
        for (const sd of [-1, 1]) bx(-1.42, 0.6, sd * 0.2, 0.9, 0.07, 0.14, [0.62, 0.1, 0.08], 'tblr');   // (its two red cam covers)
        // the wheels' housings, seen from the front boot and the engine bay (the tubs face the wheels: from inside, a wall)
        for (const sd of [-1, 1]) for (const x of [K.fx, K.rx]) bx(x, 0.22, sd * 0.56, 0.74, x > 0 ? 0.44 : 0.6, 0.04, D, x > 0 ? 'tflr' : 'tblr');   // (the front ones' backs stand against the bulkhead)
        // ---- the engine bay (under the engine cover): a 60-degree V12 along the car, its gearbox ahead of it in the tunnel; fuel injection
        // (two plenums in the vee, twelve runners), six pipes a side into a collector, a silencer across the tail over the four tips, a
        // radiator on each housing's wall, the belt's end at the tail; the garage's air filter (on the left cam cover), control box (on
        // the right one) and turbo (right, behind the last pipe, over the collector) keep their places: mounts
        const o = { inner: true, part: 'body' }, od = (d) => Object.assign({ dir: d }, o);
        const AL = [0.7, 0.71, 0.74], IR = [0.27, 0.27, 0.29], RU = [0.07, 0.07, 0.08], HOT = [0.44, 0.31, 0.23], MILK = [0.86, 0.86, 0.8], BR = [0.8, 0.66, 0.24];
        const ic = (a, b, r, col, q) => K.cyl(a, b, r, col, Object.assign({ n: 6 }, o, q || {}));
        const it = (a, b, r, col, n) => K.bar(a, b, r, col, Object.assign({ n: n || 4 }, o));
        const CX = [-1.02, -1.14, -1.26, -1.38, -1.5, -1.62];   // (the six cylinders of a bank)
        for (const sd of [-1, 1]) {
          bx(-1.42, 0.5, sd * 0.215, 0.9, 0.1, 0.17, AL, sd < 0 ? 'bl' : 'br');   // (the head under its cam cover)
          arc(0, -1.0, -1.84, 0.715, sd * 0.05, 0.036, AL, -2.094, 2.094, 4, 6);   // (the bank's plenum)
          for (const x of CX) {
            face([[x - 0.02, 0.7, sd * 0.076], [x + 0.02, 0.7, sd * 0.076], [x + 0.02, 0.615, sd * 0.124], [x - 0.02, 0.615, sd * 0.124]], AL, [0, 0.5, sd], IN);   // (its runner, down into the vee)
            if (hi) it([x, 0.56, sd * 0.28], [x, 0.345, sd * 0.41], 0.02, HOT, 3);
            else face([[x - 0.019, 0.56, sd * 0.3], [x + 0.019, 0.56, sd * 0.3], [x + 0.019, 0.345, sd * 0.43], [x - 0.019, 0.345, sd * 0.43]], HOT, [0, 0.5, sd], IN);   // (its pipe, out of the head's side and down)
          }
          arc(0, -0.99, -1.935, 0.34, sd * 0.41, 0.04, HOT, sd * -1.0, sd * 2.0, 3);   // (the collector, back to the silencer)
          if (hi) arc(0, -0.97, -0.941, 0.57, sd * 0.215, 0.04, [0.5, 0.2, 0.14], -1.6, 1.6, 2);   // (the bank's distributor, on the head's front)
          // (the radiator on the housing's wall, its dark core to the engine, its hose to the head's front)
          bx(-1.2, 0.44, sd * 0.52, 0.44, 0.24, 0.035, AL, sd < 0 ? 'tbr' : 'tbl');
          K.rect(-1.2, 0.56, sd * 0.5005, 0.4, 0.2, [0.1, 0.1, 0.11], od(sd > 0 ? '-z' : 'z'));
          it([-0.99, 0.63, sd * 0.515], [-0.955, 0.53, sd * 0.3], 0.018, RU, 3);
        }
        bx(-1.0, 0.685, 0, 0.05, 0.075, 0.18, AL, 'tlr');   // (the throttles' housing across the plenums' fronts)
        arc(2, -0.46, 0.46, 0.325, -1.98, 0.055, [0.5, 0.5, 0.52], -1.7, 1.7, hi ? 5 : 4);   // (the silencer across the tail, from above)
        arc(0, -1.895, -1.925, 0.31, 0, 0.07, IR, -0.8, 0.8, 1, 6);   // (the crank's pulley, at the tail)
        arc(0, -1.87, -1.955, 0.5, -0.22, 0.05, AL, -1.57, 1.57, hi ? 3 : 2, 6);   // (the alternator)
        bx(-1.5, 0.6, -0.503, 0.14, 0.12, 0.07, BR, 'tfbr');   // (the coolant's header tank on the left housing's wall, its hose to the radiator)
        if (hi) it([-1.43, 0.64, -0.5], [-1.4, 0.66, -0.5], 0.015, RU, 3);
        K.deli('filter_zraka', () => {   // (the air box on the left cam cover, its lid, its hose up to the buttress's scoop)
          bx(-1.15, 0.67, -0.18, 0.24, 0.076, 0.2, IR, 'tfblr', [0.16, 0.16, 0.17]);
          it([-1.15, 0.71, -0.27], [-1.03, 0.82, -0.6], 0.035, RU, hi ? 5 : 3);
          if (hi) for (const x of [-1.22, -1.08]) for (const z of [-0.2805, -0.0795]) K.rect(x, 0.725, z, 0.02, 0.035, AL, od(z < -0.2 ? '-z' : 'z'));   // (its clips)
        });
        // ---- the front boot (under the front lid): its floor (the bulkhead: above, with the cabin), the spare lying flat, the battery (left), the brakes' servo ----
        K.face([[0.88, 0.22, -0.54], [0.88, 0.22, 0.54], [1.82, 0.22, 0.54], [1.82, 0.22, -0.54]], D, o);   // (the boot's floor: its top only, its triangles to the underside's)
        // (behind the nose's face, which goes with the bumper: the boot's front panel in the body's paint, darker, the steel crash bar across
        // it: no hollow nose)
        K.rect(1.84, 0.35, 0, 1.5, 0.3, K.shade(P, 0.62), od('x'));
        K.rect(1.9, 0.3, 0, 1.3, 0.09, [0.3, 0.3, 0.32], od('x'));
        ic([1.38, 0.22, 0.12], [1.38, 0.34, 0.12], 0.27, RU, { n: hi ? 10 : 8, capA: null });   // (the spare)
        K.deli('akumulator', () => {
          bx(1.29, 0.22, -0.468, 0.2, 0.17, 0.14, IR, 'tfbr', B);
          for (const dz of [-0.04, 0.04]) ic([1.29, 0.39, -0.468 + dz], [1.29, 0.41, -0.468 + dz], 0.012, dz < 0 ? [0.62, 0.1, 0.08] : AL, { n: hi ? 4 : 3, capA: null });   // (its terminals)
          if (hi) { it([1.29, 0.405, -0.508], [0.9, 0.36, -0.5], 0.008, [0.62, 0.1, 0.08], 3); it([1.29, 0.405, -0.428], [1.12, 0.225, -0.4], 0.008, B, 3); }   // (its leads: to the bulkhead, to the floor)
        });
        arc(0, 0.88, 0.99, 0.52, -0.36, 0.1, IR, -2.0, 2.0, hi ? 5 : 4, hi ? 8 : 6);   // (the servo on the bulkhead, ahead of the wheel)
        arc(0, 0.99, 1.1, 0.52, -0.36, 0.03, AL, -1.57, 1.57, 3, hi ? 6 : 0);   // (the master cylinder, its pale reservoir)
        bx(1.045, 0.545, -0.36, 0.07, 0.06, 0.05, MILK, 'tfblr', RU);
        if (hi) {   // ---- Visoki: the small things ----
          for (const sd of [-1, 1]) {
            arc(2, sd * 0.5025, sd * 0.47, 0.56, -1.2, 0.1, RU, -1.571, 1.571, 4, 8, [0.16, 0.16, 0.17]);   // (the radiator's fan)
            it([-1.41, 0.5, sd * 0.515], [-1.6, 0.42, sd * 0.33], 0.018, RU, 3);   // (its lower hose, to the block)
            face([[-0.96, 0.68, sd * 0.13], [-1.66, 0.68, sd * 0.13], [-1.66, 0.671, sd * 0.146], [-0.96, 0.671, sd * 0.146]], RU, [0, 0.9, sd * 0.5], IN);   // (the ignition's loom along the cam cover, from the distributor)
            for (const x of CX) K.rect(x, 0.6705, sd * 0.2, 0.035, 0.035, [0.1, 0.1, 0.11], od('y'));   // (the plugs' wells)
            face([[-1.0, 0.664, sd * 0.106], [-1.66, 0.664, sd * 0.106], [-1.66, 0.658, sd * 0.13], [-1.0, 0.658, sd * 0.13]], BR, [0, 1, 0], IN);   // (the fuel rail under the runners)
          }
          ic([-1.6, 0.67, 0.2], [-1.6, 0.69, 0.2], 0.03, BR, { capA: null });   // (the oil's filler on the right cam cover)
          ic([-1.5, 0.72, -0.503], [-1.5, 0.74, -0.503], 0.022, AL, { n: 5, capA: null });   // (the header tank's cap)
          ic([-1.895, 0.46, 0.03], [-1.925, 0.46, 0.03], 0.045, IR, { capA: null });   // (the water pump's pulley, the belt round the three)
          for (const [a, b] of [[[0.365, -0.05], [0.52, -0.255]], [[0.5, 0.045], [0.545, -0.2]]]) face([[-1.915, a[0] - 0.007, a[1]], [-1.915, a[0] + 0.007, a[1]], [-1.915, b[0] + 0.007, b[1]], [-1.915, b[0] - 0.007, b[1]]], RU, BK, IN);
          it([-1.3, 0.3, 0.335], [-1.3, 0.6, 0.345], 0.006, AL, 3); K.rect(-1.3, 0.61, 0.345, 0.03, 0.02, [0.9, 0.7, 0.1], od('z'));   // (the dipstick, its yellow handle)
          face(Array.from({ length: 8 }, (_, i) => [1.38 + Math.cos(i * Math.PI / 4) * 0.15, 0.345, 0.12 + Math.sin(i * Math.PI / 4) * 0.15]), AL, [0, 1, 0], IN);   // (the spare's rim)
          bx(1.0, 0.22, 0.44, 0.16, 0.2, 0.12, MILK, 'tfl');   // (the washer's bottle, right, its blue cap)
          ic([1.0, 0.42, 0.44], [1.0, 0.435, 0.44], 0.025, [0.15, 0.35, 0.85], { n: 5, capA: null });
          bx(0.8975, 0.5, 0.3, 0.035, 0.12, 0.2, [0.16, 0.16, 0.17], 'tflr');   // (the fuses' box on the bulkhead, right)
          it([1.1, 0.52, -0.345], [1.1, 0.24, -0.3], 0.006, AL, 3); it([1.1, 0.52, -0.375], [1.3, 0.24, -0.38], 0.006, AL, 3);   // (the brakes' lines, down to the floor)
        }
      },
    },
  });
})();
