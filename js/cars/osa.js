/* Vehicle 'osa' — OSA R: a modern three-door hot hatch with four-wheel drive (invented; no real model). Signature features: 1) the slim
   LED head lamps over a wide black mouth, the narrow black bar between them, the vertical intakes in the bumper's corners, 2) the wide
   black arches front and rear, the black skirts between them, 3) the black roof with the big spoiler over the tailgate, 4) the red
   light strip right across the tail between the tail lamps, the black diffuser with two pipes either side.
   L 4.13 W 1.84 H 1.44, wheelbase 2.56, overhangs F 0.89 R 0.68 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const RECT = [[-0.18, -0.025], [0.18, -0.025], [0.18, 0.025], [-0.18, 0.025]];   // (the slim head lamp's outline, 0.36 x 0.05 m: the garage's lamps take it)
  VEHICLE_DEFS.push({
    id: 'osa', name: 'OSA R', cat: 'mali', ord: 6, drive: 'AWD',
    desc: 'Sodoben hot hatch s pogonom 4x4: široki blatniki, črna streha in velik strešni spojler.',
    // the LEV R's four-wheel-drive layer on a heavier road car on road tyres (a little less traction off the line, tracK), a low drag; the
    // quickest small car (0-100 3.08 s, the LEV S's 3.28), its top speed (242 km/h) under the small cars' 245 by its drag alone, no limiter
    // (the engine's upgrades take it on: 248 / 254 / 261 km/h). The centre of mass in the drawn body's middle (a / b, the overhangs above)
    phys: { mass: 1450, a: 1.175, b: 1.385, kI: 1.15, kw: 310, redline: 7200, idle: 900, gears: [3.3, 2.12, 1.55, 1.2, 0.98, 0.82], final: 3.9, rw: 0.34, cDrag: 0.34, len: 4.13, wid: 1.84, steerMax: 0.62,
      tracK: 0.93, brakeK: 1.05, spinK: 0.4 },
    arc: { amax: 1.82, kv: 2.05, rmin: 4.1 },
    csp: { bx: 0.13, coast: -0.077, thr: -0.015, liftP: 0, pwr: 0.035, out: 0.95, turn: 1.05, w: 1 },   // (the AWD layer, the LEV R's: steady, straightens quickly)
    stats: { power: 8, grip: 8, weight: 5, drift: 5 },
    price: 55000, pk: 'open', field: ['osa'],
    // (its six panes (core.js PANE): the windscreen, the tailgate's glass, each long door's window and the side window behind it (a three-door); a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.4, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.9, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.05, lz: -0.8, k: 'DL' }, { id: 'DR', g: 3, lx: 0.05, lz: 0.8, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.55, lz: -0.8, k: 'QL' }, { id: 'QR', g: 3, lx: -0.55, lz: 0.8, k: 'QR' }],
    snd: { kind: 'i4', hz: 1.1, turbo: 1, loud: 1.05 },
    expect: { t100: [3.0, 3.33], vmax: [232, 245], latG: [2.32, 2.42], d100: [22.5, 24.2] },   // (measured 3.08 / 242 / 2.37 / 23.0; the floor and the cap the small cars')
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      wiperFront: 'windscreen wipers' },
    // the standard car's parts and its own: each head lamp and each tail lamp a part of its own; the roof spoiler mounted on the tailgate
    // (on: it opens with it, goes with it), the wipers on the cowl
    parts: { set: 'car', ht: 1.44, y0: 0.2,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 3, r: 0.45, h: 0.06, lx: -0.88, lz: 0, y: 1.36, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.54, y: 0.555 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.54, y: 0.555 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: -0.61, y: 0.84 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: 0.61, y: 0.84 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.51, lz: -0.09, y: 0.97 },
      },
      // (where the look has them: the hatch's tailgate at the tail, the bonnet's middle, the long doors' middle, the mirrors on the doors'
      // front corners, the bumpers' faces low down)
      over: { trunk: { lx: -0.95, y: 1.0 }, hood: { lx: 0.82, y: 0.86 }, doorL: { lx: -0.03 }, doorR: { lx: -0.03 }, mirrorL: { lx: 0.36 }, mirrorR: { lx: 0.36 },
        bumperF: { lx: 0.97, y: 0.33 }, bumperR: { lx: -0.98, y: 0.27 } } },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's rear edge in the spoiler's part; the head lamps where
    // the slim lamps are (one unit a side over each lamp, of their outline), in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -1.705, w: 0.56, part: 'spoiler' },
      zarometi: { x: 2.072, y0: 0.555, lean: 0, zc: 0.5, yc: 0.555, s: 0.36, hosts: ['headL', 'headR'], depth: 0.04, shape: RECT, bulge: 0, ringW: 0.012 },
      platisca: {},
      aero: { xf: 2.067, xr: -2.067, w: 0.74, yf: 0.25, yr: 0.28, sill: [-0.95, 0.75], ws: 0.9, ys: 0.25, lipF: [2.015, 0.235, 0.16, 0.03, 1.66], lipR: [-2.005, 0.2, 0.14, 0.18, 1.3], exh: [0.36, 0.042], archIn: 0.004 },   // (ws: the skirts end short of the mud flaps and the sill guards; exh: round the four pipes)
      hauba: { x0: 1.1, x1: 1.88, w: 0.62, rel: true, cells: 2 },
      maska: { x: 2.071, y0: 0.547, lean: 0, yc: 0.547, w: 0.62, h: 0.09, part: 'body' },   // (the light bar across the nose: its place between the lamps)
      zmigavci: { front: { x: 2.073, y: 0.4, z: 0.74, w: 0.07, h: 0.045, part: 'bumperF' }, side: { x: 0.87, y: 0.7, z: 0.912, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.067, y: 0.5, z: 0.53, part: 'bumperR' }, mirror: { x: 0.79, y: 1.0, z: 0.94, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.07, 0.38, 0.36], nose: [2.052, 0.6], intake: [2.073, 0.38, 1.24, 0.22], roof: [0.05, 0.5], pod: [2.058, 0.45, 0.7, 0.45], part: 'bumperF' },   // (pod: on the mouth's face; roof: the bar behind the windscreen's top edge)
      zadnje_luci: { x: -2.052, zc: 0.56, yc: 0.84, w: 0.14, h: 0.3, shape: [[-0.17, -0.045], [0.17, -0.045], [0.17, 0.045], [-0.17, 0.045]], hosts: ['tailL', 'tailR'], bar: { x: -2.071, y: 0.84, w: 0.37, part: 'trunk' } },   // (in the stock clusters, the strip between them)
      auspuh: { x: -2.085, y: 0.2, z: 0.43, r: 0.042, len: 0.18, part: 'bumperR', drum: 0.21, drumX: -1.93, pipe: 0.27 },   // (drum, drumX, pipe: the silencer under the boot floor, clear of the bumper)
      prtljaznik: { face: [-2.067, 0.47, 0.755], x: [-2.067, -2.066], glass: -1.705, w: 0.56, cells: 6, part: 'trunk' },   // (the tail's upright panel under the lamps, between them and the bumper; the glass's frame above)
      vlecne_kljuke: { f: [2.073, 0.31, 0.56], r: [-2.067, 0.4, 0.42] },
      lovilci_blata: { x: [0.78, -1.78], z: [0.66, 0.87], y: [0.31, 0.075], sill: [-0.93, 0.73, 0.285, 0.87], part: 'body' },   // (behind the wheels, in line with the arches)
      streha: { x0: -1.6, x1: 0.115, xf: 0.09, xr: -1.05 },
      stresna_zajemalka: { x: 0.03, z: 0 },
      antena: { x: -1.3, z: 0.36, fin: [-1.4, 0], front: [-0.12, 0.44] },   // (front: behind the roof's light bar)
      zaluzije: { x0: -1.995, y0: 1.01, x1: -1.72, y1: 1.32, w: 0.56 },   // (on the hatch's glass, under the roof's wing)
      ogledala: { x: 0.735, y: 1.0, z: 0.94, w: 0.11, h: 0.085, d: 0.15, fwd: 0, up: 0.02, sail: [[0.72, 0], [0.5, 0], [0.55, 0.22], [0.7, 0.12]] },
      vrata: { x: [-0.69, 0.75], y: [0.41, 0.9], handle: [-0.435, 0.86, 0.905, 0.15, 0.028], win: [[-0.66, 0.08], [0.66, 0.08], [0.08, 0.92], [-0.66, 0.92]], frame: [-0.69, -0.655, 0.9, 0.985] },   // (the long door of a three-door, its window's front edge raked with the windscreen)
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.47] },
      nalepke: { side: [[-0.66, 0.74], [0.86, 1.4], [-1.6, -0.86]], y: [0.5, 0.84], hood: { x: [1.12, 1.85], z: [0.3, 0.6] }, roof: { x: [-1.6, 0] } },   // (the bands kept off the ends of the arches: the chequered one within the triangles' limit)
      soncni_pas: { x: [0.165, 0.32] },
      zamasek: { x: -1.35, y: 0.84, z: 0.905, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      filter_zraka: { x: 1.54, y: 0.56, z: -0.45 }, akumulator: { x: 1.43, y: 0.6, z: -0.42 }, turbo: { x: 1.74, y: 0.6, z: 0.1 }, cip: { x: 1.15, y: 0.62, z: 0.4 },   // (under the bonnet, in their stock places; the battery down on the gearbox)
      vzmeti: { in: 0.15, top: 0.66 }, amortizerji: { in: 0.15, top: 0.66 }, stabilizatorji: { in: 0.15, floor: 0.36 }, dim_gum: {},
    },
    // the look: a loft through the sections below (look units = metres: the centre of mass at x 0, the axles at 1.175 / -1.385), the
    // standard regions split it into the parts (bumpers, bonnet, tailgate with its glass, fenders, quarters, doors with their glass), the
    // details on top (KIT API v1, render.js). Seen from the chase camera: the black roof and spoiler, the wide arches, the light strip
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the inner block's small parts: the cabin's, the bay's, the underside's; the shell the same)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin, its engine bay and its underside all in the inner block, within the KOLIBRI's limits: over a car's 800 / 1200; drawn only once a door opens, a pane breaks, a part is off or the car is up on the garage's lift)
      body: { len: 4.13, wid: 1.84, roofY: 1.44,
        door: [0.765, -0.705],                                         // (the long door of a three-door: from the front arch to the B-pillar)
        lamps: [[2.072, 0.555, 0.5], [-2.075, 0.84, 0.56]],          // (the glow: the head lamps, the tail lamps on the corners, not the strip)
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.065, 0.8, 0.3, 0.84, 0.64, 0.92, 0.02, 'b', 0.12],   // the tail: the bumper's and the tailgate's lower panel's face
          [-2.005, 0.87, 0.29, 0.9, 0.7, 1.0, 0.03, 'gr', 0.11],     // the tailgate's glass, steep
          [-1.705, 0.89, 0.28, 0.96, 0.56, 1.34, 0.04, 'r', 0.1],    // the roof's rear edge (the spoiler over it)
          [-0.885, 0.9, 0.27, 0.98, 0.56, 1.39, 0.05, 'r', 0.1],
          [0.115, 0.9, 0.27, 0.96, 0.58, 1.37, 0.05, 'gf', 0.1],     // the windscreen's top
          [1.065, 0.91, 0.28, 0.9, 0.76, 0.96, 0.05, 'b', 0.1],      // the windscreen's base (the cowl)
          [1.665, 0.9, 0.27, 0.82, 0.76, 0.86, 0.05, 'b', 0.1],      // the bonnet
          [1.915, 0.86, 0.25, 0.74, 0.72, 0.78, 0.04, 'b', 0.09],
          [2.015, 0.81, 0.24, 0.66, 0.66, 0.7, 0.03, 'b', 0.08],
          [2.065, 0.74, 0.25, 0.56, 0.58, 0.6, 0.02, 'b', 0.07]],    // the nose: the mouth's face
        eye: { x: -0.335, y: 1.12 },
      },
      wheels: { style: 'std', spokes: 10, w: 0.235, rim: [0.18, 0.18, 0.2], cap: [0.1, 0.1, 0.11], gap: 0.04 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1];
        // the shell: the paint; the glass (windscreen, side windows along the roof, the tailgate's glass); the roof's top black; the sills
        // black between the arches, dark under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (kind === 'r' && e >= 3 && e <= 5) return B;
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? B : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal, X0 = XA + 0.03, X1 = XB - 0.03;
        // the B-pillar (black, behind the door), the black skirts along the sills from arch to arch, the door's handle; the side repeaters
        // on the front fenders behind the arches (in the fenders' parts, clear of the mirrors')
        DC.band([[-0.835, 0], [-0.705, 0], [-0.705, 1], [-0.835, 1]], B, null, 0.01);
        DC.side([[X0, 0.31], [X1, 0.31], [X1, 0.4], [X0, 0.4]], B, null, 0.006);
        // (the garage's doors and indicators in their place: K.deli, mounts.vrata, mounts.zmigavci)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.435, 0.86, sd * 0.905, 0.15, 0.028, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(0.87, 0.7, sd * 0.912, 0.06, 0.022, K.rgb(0xff9a1e), { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'fenderL' : 'fenderR' }); });
        // (the garage's stripes, decals, sun strip, calipers and fuel cap: none on the stock car)
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti', 'zamasek']) K.deli(id, () => {});
        // the wide black arches, front and rear
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.36, 0.42, sd * 0.86, sd * 0.93, B);
        // the nose: the slim LED head lamps on the corners (each a part of its own; the garage's lamps in their place: K.deli,
        // mounts.zarometi), the narrow black bar between them
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.072, 0.555, sd * 0.5, 0.05, { shape: 'rect', w: 0.36, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        { const bar = () => K.rect(2.071, 0.555, 0, 0.64, 0.03, B);
          if (K.fitted.maska) K.part('body', () => K.deli('maska', bar)); else bar(); }   // (the garage's grille in the bar's place, on the nose's face, the shell that stays: mounts.maska)
        K.part('hood', () => K.deli('hauba', () => {}));                  // (the garage's bonnet: vents, scoops; none on the stock car)
        // the front bumper: the wide mouth, the vertical intakes in its corners, the splitter under it
        // (the garage's aero kit in the splitter's place, the stock diffuser then out too: mounts.aero)
        let stockAero = false;
        K.part('bumperF', () => {
          K.grille(2.07, 0.38, 0, 1.24, 0.22, { slats: 4 });
          for (const sd of [-1, 1]) K.rect(2.067, 0.4, sd * 0.74, 0.07, 0.2, B);
          K.deli('aero', () => { stockAero = true; K.box(2.015, 0.235, 0, 0.16, 0.03, 1.66, 0, B); });   // (the splitter: under the nose's foot, 3 cm ahead of it)
        }, { hinge: [[2.015, 0.3, -0.7], [2.015, 0.3, 0.7]] });
        // the tail: the lamps in black surrounds on the corners (each a part of its own); the lit strip right across between them, its black
        // surround on the body, its halves on the lamps' sides of the tail mesh (one part a side: each half goes with its lamp, out with it);
        // the badge on the tailgate
        // (the garage's tail lamps and tailgate in their place: K.deli, mounts.zadnje_luci, mounts.prtljaznik)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.07, 0.84, sd * 0.56, 0.38, 0.1, B, { dir: '-x', part: tp }); K.tailLamp(-2.075, 0.84, sd * 0.56, 0.34, 0.06, { host: tp });
          K.tailLamp(-2.075, 0.84, sd * 0.185, 0.37, 0.03, { host: tp }); } });
        K.rect(-2.071, 0.84, 0, 0.78, 0.05, B, { dir: '-x', part: 'body' });
        K.part('trunk', () => { K.deli('prtljaznik', () => K.rect(-2.075, 0.74, 0, 0.12, 0.04, [0.6, 0.62, 0.66], { dir: '-x', part: 'trunk' })); K.deli('zaluzije', () => {}); });
        // the roof spoiler: black, from the roof's rear edge out over the tailgate's glass (a part of its own, on the tailgate; the
        // garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => K.wingPlank(-1.645, 1.37, -1.985, 1.31, 0.03, -0.66, 0.66, B)),
          { noCrush: true, noDent: true, hinge: [[-1.685, 1.34, -0.5], [-1.685, 1.34, 0.5]] });
        // the rear bumper: the black diffuser, two pipes either side
        K.part('bumperR', () => {
          if (stockAero) K.box(-2.005, 0.2, 0, 0.14, 0.18, 1.3, 0, B);   // (up to the tail's foot)
          K.deli('auspuh', () => { for (const z of [-0.5, -0.36, 0.36, 0.5]) K.exhaust(-2.085, 0.2, z, 0.042, 0.18); });   // (the garage's: mounts.auspuh)
        }, { hinge: [[-2.035, 0.3, -0.7], [-2.035, 0.3, 0.7]] });
        // the black door mirrors, the wipers on the cowl
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.735, 1.0, sd * 0.94, { col: B }); });   // (the garage's: mounts.ogledala)
        // the garage's own additions, nothing of them on the stock car: the rally lamps, the roof's hatch, scoop and aerial, the tow points,
        // the mud flaps
        K.deli('relijske_luci', () => {});
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });
        for (const id of ['vlecne_kljuke', 'lovilci_blata']) K.deli(id, () => {});
        for (const z of [-0.36, 0.2]) K.bar([1.095, 0.97, z - 0.26], [1.045, 1.0, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });   // (a part: both blades come off together)
        K.hinge('hood', [1.085, 0.95, -0.6], [1.085, 0.95, 0.6]);
        K.hinge('trunk', [-1.705, 1.34, -0.6], [-1.705, 1.34, 0.6]);
        K.hinge('doorL', [0.735, 0.4, -0.88], [0.735, 0.85, -0.88]); K.hinge('doorR', [0.735, 0.4, 0.88], [0.735, 0.85, 0.88]);
        // ---- the underside, for the garage's view from below (the lift): in the inner block (not a triangle of the shell's), no paint on
        //      it, never dented (sub-range 'dno' of the body). A transverse engine with four-wheel drive. From the nose: the engine's guard
        //      under the bay, the floor between the front wheels with the front cross-member's bridge, its lower arms and the half shafts,
        //      the angle drive with the shaft down the tunnel to the rear differential; the exhaust from the bay beside the shaft through
        //      the tunnel (its middle silencer there), past the saddle tank's two lobes under the rear seat and the differential to the
        //      silencer across the tail (its tips are the rear bumper's); the rear cross-member, the lower arms, the trailing arms, the
        //      half shafts. No springs, dampers or anti-roll bars here (the garage's own parts). Visoki: rounder drums, the cross-member's
        //      feet, the steering rack and its rods, the second rear cross-member and links, the tank's straps, the brake line, the rear
        //      silencer's heat shield, the guard's slots and hatch (the inner block's budget is shared with the cabin and the bay) ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.105, 0.105, 0.112], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35],
            RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], TNK = [0.13, 0.13, 0.14], SHD = [0.5, 0.5, 0.52];
          const hi = K.hi, WZ = 0.58, FY = 0.265, UY = 0.36, AX = 0.675, AR = 0.668;   // (WZ: between the wheel houses; FY: the cabin's floor; UY: the raised floor (tunnel, axles); AX: the front wheels' inner faces (the arms end there on the steering axis: at full lock inside the rims, clear of the tyres); AR: the rear hubs' inner ends)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, z0 to z1, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const bar = (a, b, r, col, n, nHi) => K.bar(a, b, r, col, { n: hi ? nHi || n : n }), cyl = (a, b, r, col, n, nHi, o) => K.cyl(a, b, r, col, Object.assign({ n: hi ? nHi || n : n }, o));
          K.part('body', () => {
            // the floor: the nose's, the bay's between the front wheels, the cabin's either side of the tunnel, the tunnel (its roof the
            // heat shield's aluminium), the heel step, the raised floor under the rear seat and over the rear axle, the boot's
            pan(1.6, 0.285, 1.97, 0.275, -0.8, 0.8); pan(0.76, UY, 1.6, UY, -WZ, WZ, PAN2);
            for (const sd of [-1, 1]) { pan(-0.5, FY, 0.76, FY, sd * 0.115, sd * 0.79);
              fc([[-0.5, FY, sd * 0.115], [0.76, FY, sd * 0.115], [0.76, UY, sd * 0.115], [-0.5, UY, sd * 0.115]], PAN, [0, 0, -sd]); }
            pan(-0.5, UY, 0.76, UY, -0.115, 0.115, SHD);
            for (const sd of [-1, 1]) fc([[-0.5, FY, sd * 0.115], [-0.5, UY, sd * 0.115], [-0.5, UY, sd * 0.79], [-0.5, FY, sd * 0.79]], PAN, [-1, 0, 0]);
            fc([[0.76, FY, -0.79], [0.76, UY, -0.79], [0.76, UY, 0.79], [0.76, FY, 0.79]], PAN, [1, 0, 0]);   // (the toe board's foot, behind the front wheels)
            pan(-0.965, UY, -0.5, UY, -0.79, 0.79, PAN2); pan(-1.805, UY, -0.965, UY, -WZ, WZ, PAN2); pan(-1.99, 0.33, -1.805, UY, -0.8, 0.8);
            // the engine's guard under the bay: a plastic tray from the nose back to the cross-member
            tub(1.3, 1.9, 0, 0.5, 0.235, UY, 0.06, [0.12, 0.12, 0.128], [0.15, 0.15, 0.16]);
            // the front cross-member (the subframe: its bridge over the shaft and the pipe; Visoki: a foot either side), its lower arms to the hubs, the half shafts
            if (hi) for (const sd of [-1, 1]) tub(0.98, 1.1, sd * 0.34, 0.09, 0.275, UY, 0.02, STL);
            pan(0.98, 0.346, 1.1, 0.346, -0.25, 0.25, STL);
            for (const sd of [-1, 1]) {
              bar([1.04, 0.29, sd * 0.4], [1.175, 0.25, sd * AX], 0.02, STL, 3);
              K.bar([1.175, 0.335, sd * 0.16], [1.175, 0.34, sd * AX], 0.02, STL, { n: 3, r2: 0.007 });
              bar([1.175, 0.235, sd * (AX - 0.016)], [1.175, 0.36, sd * (AX - 0.016)], 0.016, STL, 3); }   // the upright: the arm and the shaft meet on it
            // the angle drive behind the engine, the shaft down the tunnel, the rear differential, its half shafts
            cyl([1.24, 0.315, -0.075], [1.1, 0.31, -0.065], 0.065, ALU2, 5, 6, { r2: 0.045, capA: null, capB: null });
            bar([1.1, 0.31, -0.065], [0.72, 0.31, -0.055], 0.024, STL, 3, 4); bar([0.72, 0.31, -0.055], [-1.2, 0.31, -0.045], 0.024, STL, 3, 4);
            cyl([-1.2, 0.315, -0.03], [-1.5, 0.315, -0.03], 0.085, ALU, 5, 8);
            for (const sd of [-1, 1]) bar([-1.385, 0.325, -0.03 + sd * 0.085], [-1.385, 0.34, sd * AR], 0.02, STL, 3);
            // the rear cross-member (Visoki: both), the lower arms (Visoki: two links a side), the trailing arms from the floor to the hubs
            for (const x of hi ? [-1.2, -1.57] : [-1.57]) bar([x, 0.34, -0.46], [x, 0.34, 0.46], 0.02, STL, 3);
            for (const sd of [-1, 1]) {
              bar([-1.57, 0.335, sd * 0.3], [-1.42, 0.25, sd * AR], 0.016, STL, 3);
              if (hi) bar([-1.2, 0.335, sd * 0.3], [-1.35, 0.25, sd * AR], 0.016, STL, 3);
              bar([-0.95, 0.31, sd * 0.56], [-1.36, 0.3, sd * (AR - 0.007)], 0.02, STL, 3); }
            // the saddle tank under the rear seat: a lobe either side of the shaft and the pipe
            for (const sd of [-1, 1]) tub(-0.92, -0.56, sd * 0.38, 0.2, 0.245, UY, 0.025, TNK);
            // the exhaust: from the bay into the tunnel, the middle silencer, back past the tank and the differential, the
            // silencer across the tail (a garage exhaust's own drum lies behind it: mounts.auspuh)
            bar([1.2, 0.3, 0.26], [0.74, 0.305, 0.055], 0.032, EXH, 3); bar([0.74, 0.305, 0.055], [0.42, 0.305, 0.055], 0.03, EXH, 3);
            cyl([0.42, 0.31, 0.055], [-0.1, 0.31, 0.055], 0.05, EXH, 5, 6);
            bar([-0.1, 0.305, 0.055], [-0.95, 0.305, 0.06], 0.03, EXH, 3); bar([-0.95, 0.305, 0.06], [-1.25, 0.28, 0.2], 0.03, EXH, 3);
            bar([-1.25, 0.28, 0.2], [-1.72, 0.275, 0.2], 0.03, EXH, 3);
            cyl([-1.8, 0.27, -0.56], [-1.8, 0.27, 0.56], 0.065, EXH, 5, 6);
            if (hi) {
              // the steering rack behind the cross-member, its track rods
              cyl([0.92, 0.346, -0.4], [0.92, 0.346, 0.4], 0.016, ALU2, 4, 4, { capA: null, capB: null });
              for (const sd of [-1, 1]) bar([0.92, 0.34, sd * 0.4], [1.165, 0.28, sd * (AX - 0.02)], 0.008, STL, 3);
              // a brake line along the floor beside the tunnel, the tank's straps, the heat shield over the rear silencer
              bar([-0.5, 0.258, -0.14], [0.74, 0.258, -0.14], 0.005, CU, 3);
              for (const sd of [-1, 1]) for (const x of [-0.84, -0.64]) pan(x - 0.014, 0.243, x + 0.014, 0.243, sd * 0.38 - 0.21, sd * 0.38 + 0.21, STL);
              pan(-1.9, 0.338, -1.7, 0.354, -0.57, 0.57, SHD);
              // the guard: its cooling slots, the oil drain's hatch
              for (const z of [-0.3, -0.18, 0.18, 0.3]) pan(1.62, 0.233, 1.8, 0.233, z - 0.02, z + 0.02, RUB);
              pan(1.4, 0.233, 1.5, 0.233, -0.02, 0.08, [0.2, 0.2, 0.21]);
            }
          }, { sub: 'dno', inner: true, noCrush: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin on the level of the Kolibri's
        //      (the carpet and the tunnel, the dashboard with its dials and screen, the wheel, the buckets and the bench, the console with
        //      the gear lever and the hand brake, the pedals, the doors' cards); the transverse four in the bay. Nothing hangs from the
        //      roof and nothing stands higher than the old seats' backs did (the roof's room to cave in: crash.test.mjs's roof field) ----
        { const IN = { inner: true, part: 'body' }, hi = K.hi, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], SEAT = [0.8, 0.63, 0.12], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // a flat polygon facing out (its winding turned to the side out points to)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor (narrower between the wheel tubs, front and rear), the tunnel up the middle
          for (const [x0, x1, w] of [[-1.55, -1.0, 0.62], [-1.0, 0.75, 0.8], [0.75, 0.95, 0.6]]) face([[x0, 0.305, -w], [x1, 0.305, -w], [x1, 0.305, w], [x0, 0.305, w]], CARP, [0, 1, 0], IN);
          K.box(0.0, 0.3, 0, 1.3, 0.1, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its top under the cowl's, its face falling to the knees; the hood over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the lit screen in the middle over two vents, the heater's
          // three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[1.03, 0.94], [0.74, 0.92], [0.6, 0.895], [0.55, 0.81], [0.58, 0.67], [0.78, 0.63], [1.0, 0.69]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.63, 0.905, DZ, 0.16, 0.06, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05, X = 0.548, Y = 0.855;
            K.discX(X - 0.002, Y, z, r, 8, BLK, -1, IN);
            if (hi) for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[X - 0.0035, Y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [X - 0.0035, Y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [X - 0.0035, Y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [X - 0.0035, Y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[X - 0.004, Y - 0.004, z - 0.003], [X - 0.004, Y + 0.004, z + 0.003], [X - 0.004, Y + 0.037, z + (dz < 0 ? 0.023 : -0.015)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.6, 0.4, 0, 0.1, 0.27, 0.3, 0, PL2, PL2, true, IN);   // (the centre stack, down to the tunnel)
          face([[0.546, 0.8, -0.14], [0.546, 0.8, 0.14], [0.556, 0.9, 0.14], [0.556, 0.9, -0.14]], BLK, BK, IN);   // (the screen: its dark frame, the lit field, a brighter bar)
          face([[0.544, 0.81, -0.128], [0.544, 0.81, 0.128], [0.554, 0.89, 0.128], [0.554, 0.89, -0.128]], [0.1, 0.3, 0.5], BK, IN);
          face([[0.5425, 0.872, -0.115], [0.5425, 0.872, 0.02], [0.5435, 0.882, 0.02], [0.5435, 0.882, -0.115]], [0.75, 0.85, 0.95], BK, IN);
          for (const dz of [-0.07, 0.07]) face([[0.55, 0.735, dz - 0.055], [0.55, 0.735, dz + 0.055], [0.548, 0.78, dz + 0.055], [0.548, 0.78, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN);
          for (const dz of [-0.08, 0, 0.08]) K.discX(0.548, 0.62, dz, 0.02, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) K.discX(0.548, 0.85, sd * 0.69, 0.04, 6, [0.03, 0.03, 0.035], -1, IN);
          face([[0.572, 0.7, 0.2], [0.572, 0.7, 0.58], [0.556, 0.79, 0.58], [0.556, 0.79, 0.2]], PL2, BK, IN);
          face([[0.558, 0.77, 0.35], [0.558, 0.77, 0.43], [0.557, 0.778, 0.43], [0.557, 0.778, 0.35]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.42, 1.0, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, PL2, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.048, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.bar(at(0, 0, 0.02), [0.61, 0.855, DZ], 0.03, PL, inn()); }
          // the front seats: buckets, yellow cloth between black bolsters (the wasp's colours), a headrest each (Visoki: the backs' bolsters)
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = -0.3;
            K.box(x0, 0.39, z, 0.48, 0.13, 0.42, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.25, 0.54, z - 0.19], [x0 - 0.25, 0.54, z + 0.19], [x0 - 0.4, 1.11, z + 0.17], [x0 - 0.4, 1.11, z - 0.17]], 0.09, SEAT, IN);
            if (hi) for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.57, z + s2 * 0.21], [x0 - 0.3, 0.59, z + s2 * 0.21], [x0 - 0.42, 1.02, z + s2 * 0.2], [x0 - 0.34, 1.02, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.39, 1.03, z - 0.11], [x0 - 0.39, 1.03, z + 0.11], [x0 - 0.41, 1.15, z + 0.1], [x0 - 0.41, 1.15, z - 0.1]], 0.07, SEAT2, IN); }   // (no higher than the old seats' backs: the roof's room to cave in)
          // the rear bench (its cushion, its back; Visoki: two headrests), the parcel shelf under the tailgate's glass
          K.box(-1.15, 0.37, 0, 0.44, 0.15, 1.16, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.36, 0.52, -0.58], [-1.36, 0.52, 0.58], [-1.47, 0.98, 0.57], [-1.47, 0.98, -0.57]], 0.08, SEAT, IN);
          if (hi) for (const sd of [-1, 1]) K.plate([[-1.46, 0.93, sd * 0.32 - 0.1], [-1.46, 0.93, sd * 0.32 + 0.1], [-1.48, 1.03, sd * 0.32 + 0.095], [-1.48, 1.03, sd * 0.32 - 0.095]], 0.06, SEAT2, IN);
          face([[-1.5, 0.92, 0.62], [-1.5, 0.92, -0.62], [-1.95, 0.92, -0.58], [-1.95, 0.92, 0.58]], PL, [0, 1, 0], IN);
          // the console between the seats: the gear lever (its gaiter, the knob), the arm rest, the hand brake
          K.box(0.1, 0.4, 0, 0.5, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.18, 0.5, 0], [0.18, 0.54, 0], 0.045, PL, inn({ n: 4, r2: 0.02 }));
          K.bar([0.18, 0.52, 0], [0.16, 0.65, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.158, 0.645, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.4, 0.4, 0, 0.34, 0.14, 0.2, 0, PL, PL2, true, IN);
          K.bar([-0.06, 0.5, 0.06], [-0.26, 0.57, 0.06], 0.013, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.82, 0.37, DZ + dz - 0.03], [0.82, 0.37, DZ + dz + 0.03], [0.84, 0.45, DZ + dz + 0.03], [0.84, 0.45, DZ + dz - 0.03]], [0.5, 0.5, 0.53], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each long door, going with it): a yellow insert, the arm rest with its switches, the pull, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.84, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.03, 0.67, z, 1.3, 0.44, PL, Object.assign({ dir }, oo));
            K.rect(0.0, 0.77, z - sd * 0.002, 0.95, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(-0.05, 0.63, z - sd * 0.03, 0.6, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.12, 0.682, z - sd * 0.03, 0.12, 0.04, PL3, Object.assign({ dir: 'y' }, oo));
            K.rect(0.42, 0.83, z - sd * 0.003, 0.1, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.5, 0.53, z - sd * 0.003, 0.16, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        // ---- under the bonnet (the inner block: seen once the bonnet opens or is off): its own engine, a transverse turbo four ahead of
        // the front axle, its gearbox on the left; the exhaust side and the turbo forward (to the radiator), the intake at the bulkhead;
        // the battery over the gearbox, the air box ahead of it. The shapes few and plain (the inner block's 1400 shared with the cabin
        // and the underside); Visoki: the coils and their loom, the timing cover, the compressor, the plenum's runners, the charge pipe,
        // the radiator's fins and fans. The drive shafts and the down pipe are the underside's
        { const IN = { inner: true, part: 'body' }, hi = K.hi, AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], HO = [0.1, 0.1, 0.11], BK = [0.17, 0.17, 0.18], BK2 = [0.24, 0.24, 0.26],
            EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], YL = [0.9, 0.74, 0.1];
          const box = (x, y, z, bx, by, bz, c, ct) => K.box(x, y, z, bx, by, bz, 0, c, ct || c, true, IN);
          const cyl = (a, b, r, c, n, r2) => K.cyl(a, b, r, c, Object.assign({ n: n || 6, r2 }, IN)), bar = (a, b, r, c, n, r2) => K.bar(a, b, r, c, Object.assign({ n: n || 4, r2 }, IN));
          // the bulkhead, the chassis rails
          K.rect(1.088, 0.62, 0, 1.24, 0.6, [0.2, 0.2, 0.22], Object.assign({ dir: 'x' }, IN));
          for (const sd of [-1, 1]) box(1.6, 0.4, sd * 0.56, 0.7, 0.08, 0.06, K.shade(P, 0.5));
          // the engine: the block, the head, the valve cover (Visoki: its four coils and their loom), the yellow oil cap (its smoke rises from here)
          box(1.45, 0.42, 0.08, 0.3, 0.3, 0.5, AL2);
          box(1.45, 0.72, 0.08, 0.34, 0.07, 0.5, AL);
          box(1.45, 0.79, 0.08, 0.3, 0.05, 0.46, BK, BK2);
          if (hi) { for (const z of [-0.04, 0.06, 0.16, 0.26]) box(1.44, 0.84, z, 0.05, 0.022, 0.05, HO, BK2);
            bar([1.39, 0.848, -0.08], [1.39, 0.848, 0.28], 0.008, HO, 4);
            box(1.45, 0.42, 0.34, 0.28, 0.4, 0.02, BK); }   // (its right end: the timing cover)
          K.engine(1.565, 0.81, -0.11, { l: 0.05, w: 0.07, h: 0.05, col: BK, cover: YL });
          // the exhaust side (forward): the heat shield over the runners, the turbo (the turbine; Visoki: the compressor beside it)
          K.rect(1.67, 0.778, 0.08, 0.12, 0.4, AL, Object.assign({ dir: 'y' }, IN)); K.rect(1.731, 0.745, 0.08, 0.4, 0.066, AL, Object.assign({ dir: 'x' }, IN));
          K.deli('turbo', () => { cyl([1.74, 0.63, 0.08], [1.74, 0.63, 0.16], 0.07, EX, 6);
            if (hi) cyl([1.74, 0.63, -0.01], [1.74, 0.63, 0.07], 0.065, AL, 6); });
          // the intake side (at the bulkhead): the plenum (Visoki: its four runners)
          bar([1.2, 0.74, -0.12], [1.2, 0.74, 0.3], 0.045, BK, 4);
          if (hi) for (const z of [-0.07, 0.03, 0.13, 0.23]) bar([1.2, 0.74, z], [1.285, 0.752, z], 0.026, BK2, 3);
          // the charge air: the intercooler low in the nose, the pipe to it from the compressor (Visoki: the one back to the throttle)
          box(1.97, 0.3, 0, 0.05, 0.16, 0.7, AL, AL2);
          bar([1.78, 0.6, 0.02], [1.95, 0.4, -0.2], 0.03, AL);
          if (hi) bar([1.95, 0.42, 0.3], [1.25, 0.66, 0.5], 0.03, AL);
          // the gearbox on the left
          cyl([1.45, 0.5, -0.17], [1.45, 0.5, -0.47], 0.15, AL, 6, 0.1);
          // the battery over the gearbox; the air box ahead of it with its duct to the compressor
          // (the garage's hidden parts in their place, the rest beside them: K.deli, js/deli/skriti.js)
          K.deli('akumulator', () => box(1.43, 0.66, -0.42, 0.19, 0.18, 0.24, BK, BK2));
          K.deli('filter_zraka', () => { box(1.74, 0.56, -0.42, 0.28, 0.18, 0.26, BK, BK2); bar([1.74, 0.69, -0.29], [1.74, 0.63, -0.01], 0.035, HO, 4); });
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          // the brakes: the servo on the bulkhead before the driver, the fluid reservoir with its yellow cap; the coolant bottle on the right
          cyl([1.09, 0.76, -0.38], [1.16, 0.76, -0.38], 0.1, HO, 6);
          box(1.22, 0.785, -0.38, 0.07, 0.055, 0.07, TK, YL);
          box(1.76, 0.6, 0.48, 0.16, 0.15, 0.16, TK);
          // the cooling pack: the radiator, its shroud (Visoki: the dark fins, the two fans); the slam panel
          box(1.9, 0.32, 0, 0.04, 0.38, 0.72, [0.42, 0.44, 0.47]);
          K.rect(1.878, 0.51, 0, 0.7, 0.36, BK, Object.assign({ dir: '-x' }, IN));
          if (hi) { for (const dz of [-0.24, 0, 0.24]) K.rect(1.921, 0.51, dz, 0.2, 0.34, [0.25, 0.26, 0.28], Object.assign({ dir: 'x' }, IN));
            for (const z of [-0.17, 0.17]) K.discX(1.875, 0.51, z, 0.15, 6, HO, -1, IN); }
          box(1.95, 0.7, 0, 0.06, 0.02, 1.0, K.shade(P, 0.62)); }
      },
    },
  });
})();
