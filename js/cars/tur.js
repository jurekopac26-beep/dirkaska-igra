/* Vehicle 'tur' — TUR 6x6: an off-road double-cab pickup on six wheels, all six driven, set up for sliding (invented; no real model).
   Signature features: 1) the third axle under the long open bed (the tandem: the middle and the rear wheels), 2) the steel bumper with
   the bull bar, the winch and the big grille between round lamps, 3) the snorkel up the right pillar, the light bar over the windscreen,
   the roof rack, 4) the sports bar behind the cab and the spare wheel lying in the bed, 5) the dark flares over all six wheels. L 6.00
   W 2.20 H 2.15, the axles at +2.00 / -0.95 / -2.30 (m). The physics has two axles (the front one and the rear-most: a, b); the middle
   one is the look's (look.wheels.mid: its wheels turn with the rear ones), all six driven as the game's AWD (docs/novi-avti-2.md). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const ROUND = Array.from({ length: 12 }, (_, i) => [0.112 * Math.cos(i * Math.PI / 6), 0.112 * Math.sin(i * Math.PI / 6)]);   // (the round lamp's outline: the garage's lamps as big as the stock ones)
  VEHICLE_DEFS.push({
    id: 'tur', name: 'TUR 6x6', cat: 'teren', ord: 6, drive: 'AWD',
    desc: 'Terenski poltovornjak na šestih gnanih kolesih: snorkel, svetlobni pas, dolg keson.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the power swings the long tail round (pwr), a big slide for the turn
    // (tv), held long (out); tall, soft and heavy: slow to turn in (turn, kI), loose on dirt and grass (loose), a soft landing (landV).
    // The driving school's drift (tools/novi-avti-2/drift.js): Jezero 1985, Spa 489, Bathurst 717 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 3300, a: 2.0, b: 2.3, kI: 1.5, kw: 640, redline: 6000, idle: 700, gears: [3.4, 2.2, 1.55, 1.2, 0.98, 0.82], final: 4.6, rw: 0.47, cDrag: 0.66, len: 6.0, wid: 2.2, steerMax: 0.66,
      tracK: 0.85, brakeK: 0.85, spinK: 0.5, loose: 1.2, looseDrag: 0.45, landV: 18, landK: 0.55, sway: 1.7 },
    arc: { amax: 1.66, kv: 1.85, rmin: 6.4 },
    csp: { bx: 0.14, coast: -0.04, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.35, turn: 0.85, w: 0.95, tv: 1.55 },
    stats: { power: 10, grip: 5, weight: 1, drift: 10 },
    price: 80000, pk: 'open', field: ['tur'], fieldN: 9, fill: ['medved', 'pescenjak'],   // (a bigger race: 9 of its own through the field, the rest these two off-roaders of its pace (3.46 s / 190 and 4.08 s / 187 km/h): 99 of its own would not fit the phone's budget)
    sipe: [{ id: 'W', g: 0, lx: 0.39, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.23, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.23, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.23, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.08, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.08, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'v8', hz: 0.8, loud: 1.3 },
    expect: { t100: [3.27, 3.67], vmax: [180, 196], latG: [1.97, 2.07], d100: [26.2, 28.0] },   // (measured 3.47 / 188 / 2.02 / 27.1)
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the truck's set (the bumpers, the doors, the mirrors) and the pickup's own: the hood, the front fenders, the tailgate, each lamp
    parts: { set: 'truck', ht: 2.15, y0: 0.6,
      extra: {
        hood: { lx: 0.73 },
        fenderL: { lz: -0.95, f: 0.42, h: 0.13 },
        fenderR: { lz: 0.95, f: 0.42, h: 0.13 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.0, lz: 0, f: 0.5 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: -0.67, y: 1.12 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: 0.67, y: 1.12 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: -0.85, y: 1.1 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: 0.85, y: 1.1 },
      },
      over: { doorL: { lx: 0.25 }, doorR: { lx: 0.25 }, mirrorL: { lx: 0.44 }, mirrorR: { lx: 0.44 } } },   // (the cab's doors and mirrors ahead of the middle)
    // where the garage's parts go (js/deli.js, look units): the head lamps where the round lamps are, in the lamps' parts; the rims on its
    // six wheels (no wing: the bed is open, the cab's roof carries the rack; no roof scoop: its mouth would stand right behind the light bar,
    // the snorkel breathes for the engine; the bed's tailgate is the lid, K115)
    mounts: {
      zarometi: { x: 2.955, y0: 1.12, lean: 0, zc: 0.74, yc: 1.12, s: 0.45, hosts: ['headL', 'headR'], depth: 0.04, shape: ROUND, bulge: 0, ringW: 0.01, socket: 'host' },
      platisca: {},
      // (js/deli/spredaj.js) the kit's lips under the steel bumpers (no skirts: the steps hang under the doors); the bonnet's top from the
      // cowl to the nose; the grille between the lamps; the indicators on the nose under the lamps, on the front fenders, on the rear
      // bumper, on the mirrors' fronts; the extra lamps on the steel bumper, on the bull bar's top, a pod on its face, over the windscreen
      // (in place of the stock light bar)
      aero: { xf: 3.02, xr: -3.11, w: 1.0, yf: 0.62, yr: 0.6, ws: 1.1, ys: 0.58, exh: [-0.6, 0.045], lipIn: 0.04, canY: 0.66 },
      hauba: { x0: 1.57, x1: 2.79, w: 0.9, rel: true },
      maska: { x: 2.957, y0: 1.08, lean: 0, yc: 1.08, w: 1.0, h: 0.3, comb: 1.5 },
      zmigavci: { front: { x: 2.952, y: 0.9, z: 0.74, w: 0.18, h: 0.05, part: 'bumperF' }, side: { x: 1.62, y: 1.2, z: 1.06, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -3.112, y: 0.68, z: 0.78, part: 'bumperR' }, mirror: { x: 1.411, y: 1.64, z: 1.14, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [3.012, 0.73, 0.74], nose: [3.0, 1.41], intake: [3.02, 0.73, 1.0, 0.05], roof: [0.62, 0.6], pod: [3.045, 0.92, 1.36, 0.6], foot: 1.28, feet: 0.5, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps in the black surrounds on the bed's corners, the band across the tailgate between them; the
      // exhaust's tip on the right under the tail, at the end of the stock pipe; the tow points on the steel bumpers; the flaps
      // behind the first and the last wheels, the guards on the cladding under the doors
      zadnje_luci: { x: -3.036, zc: 0.9, yc: 1.1, w: 0.14, h: 0.3, hosts: ['tailL', 'tailR'], bar: { x: -3.054, y: 1.17, w: 0.75, h: 0.03, part: 'tailgate' } },
      auspuh: { x: -3.0, y: 0.5, z: -0.6, r: 0.045, len: 0.16, part: 'body', drum: 0.692, pipe: 0.724, valve: true, hang: 0.743 },
      vlecne_kljuke: { f: [3.02, 0.7, 0.42], r: [-3.11, 0.68, 0.5] },
      lovilci_blata: { x: [1.38, -2.82], z: [0.83, 1.09], y: [0.74, 0.12], sill: [-0.28, 1.34, 0.8, 1.05], part: 'body' },
      // (js/deli/streha.js) the sunroofs between the roof rack's rails, behind the light bar; the aerials between the rails too; the louvres
      // over the window in the cab's back wall
      streha: { x0: -0.5, x1: 0.45, xf: 0.42, xr: -0.52, back: -0.5, wr: 0.7 },
      antena: { x: -0.45, z: 0.6, fin: [-0.5, -0.44], side: true, front: [0.42, 0.5], whip: 0.3, part: 'body' },
      zaluzije: { x0: -0.725, y0: 1.5, x1: -0.683, y1: 2.04, w: 0.7, part: 'body' },
      // (K115) the bed's tailgate as the lid (face: its upright panel between the lamps); no wing: the bed is open, the tailgate's
      // top edge is 4 cm thin (a wing's feet would hang over the bed), the roof carries the rack
      prtljaznik: { x: [-3.05, -3.05], face: [-3.048, 0.82, 1.34], w: 0.78, part: 'tailgate' },
      // (js/deli/bok.js) the mirrors on the doors' front corners; the doors from the B-pillar to the fender
      ogledala: { x: 1.32, y: 1.64, z: 1.14, w: 0.18, h: 0.24, d: 0.15, z0: 1.015 },
      vrata: { x: [0.08, 1.45], y: [0.93, 1.33], handle: [0.3, 1.3, 1.058, 0.16, 0.035], win: [[0.14, 0.04], [1.3, 0.04], [0.86, 0.9], [0.14, 0.9]], frame: [0.02, 0.14, 0.9, 1.0], netIn: 0.003, rub: 0.84, crease: [0.98, 1.25],
        zadaj: { host: ['body', 'body'], x: [-0.68, 0.08], handle: [-0.52, 1.3, 1.058, 0.16, 0.035], win: [[-0.64, 0.04], [0.01, 0.04], [0.01, 0.9], [-0.64, 0.9]], frame: [-0.68, -0.64, 0.9, 1.0], rubSide: true } },
      zavore: { s: 1 }, matice: { k: 6, r: 0.2 }, celjusti: { r: [0.1, 0.18], a: [70, 125] },
      // (js/deli/barve.js) the looks; the stripes over the bonnet and the cab's roof (not over the open bed); the decals over the number's
      // height on the doors, on the fenders, on the bed's sides, the bonnet and the roof; the fuel cap on the right behind the cab's door
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[1.6, 2.9], [-0.66, 0.54]], dy: 0.6, sx: [-0.28, 1.34] },
      nalepke: { side: [[0.16, 0.56], [1.72, 2.15], [-1.3, -0.75]], y: [1.13, 1.27], hood: { x: [1.65, 2.7], z: [0.3, 0.85] }, roof: { x: [-0.55, 0.5] } },
      soncni_pas: { x: [0.79, 0.9] }, zamasek: { x: -0.3, y: 1.1, z: 1.05, r: 0.05 },
      // (js/deli/skriti.js) in the V8's bay: the filter on the right tub, the battery on the left one, the snail over the right manifold, the
      // control box by the bulkhead; the struts and bars at the wheels
      filter_zraka: { x: 1.74, y: 1.0, z: 0.74 }, akumulator: { x: 2.255, y: 0.983, z: -0.928 }, turbo: { x: 2.35, y: 0.973, z: 0.5, twin: [-0.91, 0], ic: [2.735, 0.8, 0] }, cip: { x: 1.66, y: 1.1, z: 0.3 },
      vzmeti: { in: 0.28, top: 1.02, seat: 0.46 }, amortizerji: { in: 0.3, top: 1.02 }, stabilizatorji: { in: 0.3, floor: 0.4 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the front axle at 2.00, the rear-most at -2.30, the
    // middle one at -0.95): one loft from the tailgate to the nose: the bed (its top open), the cab's back wall with its window, the roof,
    // the windscreen, the long hood, the nose; the regions cut it into the front doors (their glass with them), the fenders and the hood;
    // the end caps into the tailgate over the rear valance and the nose over the front bumper
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the engine bay's small details, the end of build)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the cabin, the engine bay and the underside together: the inner block over a big vehicle's 1200; Visoki outer: the stock shell 1836, its most with one of the garage's parts 2400, zarometi 4; drawn only once a door or the bonnet opens or a part is off)
      body: { len: 6.0, wid: 2.2, roofY: 2.15,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-3.05, 1.02, 0.74, 1.3, 1.0, 1.38, 0.01, 'b', 0.12],    // the tailgate's face
          [-2.99, 1.05, 0.72, 1.34, 1.03, 1.42, 0.01, 'b', 0.12],       // the bed's end (open on top from here)
          [-0.72, 1.05, 0.72, 1.36, 1.03, 1.44, 0.01, 'gr', 0.12],      // the bed's front (the headboard); its segment: the cab's back wall
          [-0.68, 1.05, 0.72, 1.38, 0.92, 2.1, 0.03, 'r', 0.1],         // the roof's back edge
          [0.78, 1.05, 0.72, 1.38, 0.92, 2.12, 0.03, 'gf', 0.1],        // the windscreen's top
          [1.55, 1.06, 0.72, 1.34, 0.98, 1.52, 0.03, 'b', 0.12],        // its base (the cowl)
          [2.8, 1.05, 0.72, 1.3, 0.98, 1.46, 0.03, 'b', 0.12],          // the long hood's front
          [2.92, 1.0, 0.76, 1.22, 0.94, 1.38, 0.02, 'b', 0.12],
          [2.95, 0.96, 0.8, 1.14, 0.9, 1.3, 0.01, 'b', 0.1]],           // the nose: the grille between the round lamps
        eye: { x: 0.2, y: 1.78 },
      },
      wheels: { style: 'knob', w: 0.36, rim: [0.16, 0.16, 0.17], cap: [0.2, 0.2, 0.21], gap: 0.08, mid: -0.95 },   // (mid: 1.35 m ahead of the rear axle: the garage lift's pad stands 15 cm off the rubber of both tandem axles between them)
      regions: [
        { part: 'doorL', x: [0.08, 1.45], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [0.08, 1.45], bands: ['side', 'window'], side: 'R' },
        { part: 'fenderL', x: [1.55, 2.92], bands: ['tuck', 'side', 'window'], side: 'L' }, { part: 'fenderR', x: [1.55, 2.92], bands: ['tuck', 'side', 'window'], side: 'R' },
        { part: 'hood', x: [1.55, 2.92], bands: ['edge', 'crown'] }],
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], LED = [0.95, 0.96, 1.0], ST = [0.3, 0.3, 0.32];
        // the shell: the paint; the bed open on top (segment 1), the cab's back wall (2) with its window, the roof (3), the windscreen (4);
        // the side windows along the roof; the lower edge dark
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return DK;
          if (k === 1 && e >= 3 && e <= 5) return null;
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P, colLow: DK, cut: 0.95, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.78, low: 'bumperR', high: 'tailgate' } } });
        const DC = L.decal;
        // the B-pillar, the dark cladding under the doors, the start number and the handles on the front doors
        DC.band([[0.02, 0], [0.14, 0], [0.14, 1], [0.02, 1]], B, null, 0.01);
        DC.side([[-0.6, 0.76], [1.42, 0.76], [1.42, 0.92], [-0.6, 0.92]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          const door = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          K.number(0.8, 1.06, sd * 1.06, 0.36, { dir: f, host: door });
          K.hinge(door, [1.45, 0.8, sd * 1.05], [1.45, 1.36, sd * 1.05]);
        }
        K.deli('vrata2', () => {});   // (the rear doors: stock none of their own; mounts.vrata.zadaj)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.3, 1.3, sd * 1.058, 0.16, 0.035, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        // the dark flares over all six wheels, the mud flaps behind the last ones, the steps under the doors
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.56, 0.64, sd * 1.0, sd * 1.1, DK);
        K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) K.box(-2.82, 0.12, sd * 0.98, 0.02, 0.46, 0.3, 0, DK, null, true, { part: 'body' }); });
        for (const sd of [-1, 1]) K.box(0.4, 0.58, sd * 1.02, 1.4, 0.05, 0.16, 0, DK, null, false, { part: 'body' });
        // the nose: the big grille, the round lamps (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi)
        K.deli('maska', () => { K.grille(2.955, 1.08, 0, 1.0, 0.3, { slats: 4 }); });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.955, 1.12, sd * 0.74, 0.11, { ring: DK, host: sd < 0 ? 'headL' : 'headR' }); });
        // the steel bumper with the bull bar and the winch
        K.part('bumperF', () => {
          K.box(2.92, 0.62, 0, 0.2, 0.22, 2.0, 0, DK);
          for (const sd of [-1, 1]) K.bar([3.0, 0.84, sd * 0.78], [3.0, 1.3, sd * 0.6], 0.04, DK, { n: 6 });
          K.bar([3.0, 1.3, -0.6], [3.0, 1.3, 0.6], 0.04, DK, { n: 6 });
          if (!K.hi) K.box(2.98, 0.66, 0, 0.12, 0.12, 0.5, 0, ST);
          else for (const [x, y, z, w, h, dir] of [[3.04, 0.72, 0, 0.5, 0.12, 'x'], [2.98, 0.72, 0.25, 0.12, 0.12, 'z'], [2.98, 0.72, -0.25, 0.12, 0.12, '-z'], [2.98, 0.78, 0, 0.12, 0.5, 'y'], [2.98, 0.66, 0, 0.12, 0.5, '-y']]) K.rect(x, y, z, w, h, ST, { dir });   // (Visoki: the winch without its back face, buried in the bumper: the garage's heaviest lamps fit in the outer budget)
        }, { hinge: [[2.85, 0.7, -0.9], [2.85, 0.7, 0.9]] });
        // the snorkel up the right pillar, the light bar over the windscreen, the roof rack's rails
        K.cyl([1.5, 1.32, 1.08], [0.9, 2.05, 1.06], 0.07, DK, { n: 8, part: 'body' });
        K.deli('relijske_luci', () => { K.box(0.62, 2.13, 0, 0.12, 0.08, 1.5, 0, DK); K.rect(0.682, 2.17, 0, 1.4, 0.05, LED); });
        for (const sd of [-1, 1]) K.bar([-0.55, 2.16, sd * 0.78], [0.5, 2.16, sd * 0.78], 0.02, DK, { n: 5 });
        // the bed: the sports bar behind the cab, the spare wheel lying in it
        for (const sd of [-1, 1]) K.bar([-0.9, 1.44, sd * 0.98], [-0.9, 1.95, sd * 0.86], 0.045, DK, { n: 6 });
        K.bar([-0.9, 1.95, -0.86], [-0.9, 1.95, 0.86], 0.045, DK, { n: 6 });
        K.tyre(-1.9, 1.02, 0, { axis: 'y' });
        // the tail: the lamps on the bed's corners (each a part of its own, in its black surround), the rear bumper with its step
        for (const sd of [-1, 1]) K.rect(-3.053, 1.1, sd * 0.9, 0.18, 0.36, B, { dir: '-x', part: sd < 0 ? 'tailL' : 'tailR' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-3.056, 1.1, sd * 0.9, 0.12, 0.3, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        K.part('bumperR', () => K.box(-3.02, 0.6, 0, 0.18, 0.16, 2.0, 0, DK), { hinge: [[-2.95, 0.68, -0.9], [-2.95, 0.68, 0.9]] });
        // the big black mirrors on the doors
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.32, 1.64, sd * 1.14, { col: DK, w: 0.18, h: 0.24 }); });
        K.hinge('hood', [1.55, 1.5, -0.7], [1.55, 1.5, 0.7]);
        K.hinge('tailgate', [-3.02, 0.76, -0.8], [-3.02, 0.76, 0.8]);
        // the garage's parts with no stock piece of their own here (mounts)
        K.part('hood', () => K.deli('hauba', () => {}));
        // (six wheels: the parts repeated at each arch in fewer segments, within the 300 triangles a fitted part may add)
        const six = (id) => { const cyl = K.cyl, flare = K.flare;
          K.cyl = (a, b, r, col, o) => cyl(a, b, r, col, Object.assign({}, o, { n: Math.min((o && o.n) || 6, 5) }));
          K.flare = (x, r0, r1, z0, z1, col, o) => flare(x, r0, r1, z0, z1, col, Object.assign({}, o, { n: 4 }));
          try { K.deli(id, () => {}); } finally { K.cyl = cyl; K.flare = flare; } };
        K.part('body', () => { six('aero'); for (const id of ['streha', 'antena', 'zaluzije', 'auspuh', 'zmigavci', 'vlecne_kljuke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {}); });
        K.part('tailgate', () => K.deli('prtljaznik', () => {}));   // (K115: none stock)
        for (const id of ['crte', 'nalepke']) K.deli(id, () => {});   // (outside the body part: each on the panel under it, the bonnet's lift with it)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin (the driver's place left); the
        //      V8 in the bay. Nothing stands higher than the old plain seats' backs did (front 1.60, the bench 1.52) and nothing hangs
        //      from the roof: the roof's room to cave in is measured from what is under it (crash.test.mjs's roof field) ----
        // (sides: a box's own faces only, those seen: f ahead, b behind, r right, l left, t the top; the ones against another part are left out)
        const DIR = { f: 'x', b: '-x', r: 'z', l: '-z', t: 'y' };
        const sides = (cx, y0, cz, bx, by, bz, col, top, keep, o) => { for (const k of keep) { const d = DIR[k], h = 'fb'.includes(k) ? bx / 2 : bz / 2, s = d[0] === '-' ? -1 : 1, od = Object.assign({ dir: d }, o);
          if (k === 't') K.rect(cx, y0 + by, cz, bx, bz, top || col, od); else if ('fb'.includes(k)) K.rect(cx + s * h, y0 + by / 2, cz, bz, by, col, od); else K.rect(cx, y0 + by / 2, cz + s * h, bx, by, col, od); } };
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], SEAT = [0.44, 0.29, 0.15], SEAT2 = [0.13, 0.12, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], DZ = -0.45, inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // (a flat plate through four points, th thick: its faces A (its normal's) and B, its edges 0-3; keep: those seen)
          const slab = (pts, th, col, keep) => { const [a, b, c] = pts, u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) * 2 / th;
            const S = [1, -1].map(s => pts.map(p => p.map((q, i) => q + s * n[i] / l))), m = [0, 1, 2].map(i => pts.reduce((t, p) => t + p[i] / 4, 0));
            for (const k of keep) { if (k === 'A' || k === 'B') { face(S[k === 'A' ? 0 : 1], col, n.map(q => k === 'A' ? q : -q), IN); continue; }
              const i = +k, j = (i + 1) % 4; face([S[0][i], S[0][j], S[1][j], S[1][i]], col, m.map((q, t) => (pts[i][t] + pts[j][t]) / 2 - q), IN); } };
          // the floor: the rubber covering, a ribbed mat in each front footwell, the tunnel up the middle
          K.face([[-0.66, 0.757, 0.98], [1.5, 0.757, 0.98], [1.5, 0.757, -0.98], [-0.66, 0.757, -0.98]], CARP, IN);
          for (const sd of [-1, 1]) K.face([[0.66, 0.762, sd * 0.45 + 0.24], [1.3, 0.762, sd * 0.45 + 0.24], [1.3, 0.762, sd * 0.45 - 0.24], [0.66, 0.762, sd * 0.45 - 0.24]], PL2, IN);
          sides(0.42, 0.755, 0, 1.96, 0.12, 0.34, CARP, CARP, 'rlt', IN);
          face([[1.5, 0.757, -0.98], [1.5, 0.757, 0.98], [1.5, 1.06, 0.98], [1.5, 1.06, -0.98]], CARP, [-1, 0, 0], IN);   // the toe board up to the dashboard's lower edge (the doors open: no gap at the feet)
          // the dashboard: one skin across, its face upright over the knees, its top under the cowl's; the binnacle over the two big
          // dials on the driver's side (their rims, the scales' ticks, the needles), the centre stack (the vents, the radio with its lit
          // display and knobs, the heater's three knobs, the row of switches for the locks), the round vents at the ends, the glovebox's
          // lid with the passenger's grab handle over it
          const prof = (z) => [[1.52, 1.46], [1.24, 1.43], [1.09, 1.39], [1.07, 1.22], [1.12, 1.04], [1.3, 0.98], [1.5, 1.06]].map(([x, y]) => [x, y, z]);
          K.skin([-0.98, 0.98].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          sides(1.16, 1.385, DZ, 0.22, 0.065, 0.46, PL, PL, 'brlt', IN);
          for (const dz of [-0.1, 0.1]) { const z = DZ + dz, r = 0.062, y = 1.305;
            K.discX(1.064, y, z, r + 0.01, 9, [0.6, 0.61, 0.64], -1, IN); K.discX(1.062, y, z, r, 9, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[1.0605, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.006], [1.0605, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.006], [1.0605, y + sn * r * 0.95, z + c * r * 0.95]], WH, BK, IN); }
            face([[1.06, y - 0.005, z - 0.004], [1.06, y + 0.005, z + 0.004], [1.06, y + 0.046, z + (dz < 0 ? 0.03 : -0.02)]], [0.85, 0.12, 0.08], BK, IN); }
          sides(1.085, 1.0, 0, 0.06, 0.385, 0.4, PL2, PL2, 'brlt', IN);
          for (const dz of [-0.1, 0.1]) { face([[1.053, 1.3, dz - 0.075], [1.053, 1.3, dz + 0.075], [1.053, 1.36, dz + 0.075], [1.053, 1.36, dz - 0.075]], [0.03, 0.03, 0.035], BK, IN);
            face([[1.051, 1.326, dz - 0.072], [1.051, 1.326, dz + 0.072], [1.051, 1.334, dz + 0.072], [1.051, 1.334, dz - 0.072]], PL3, BK, IN); }
          face([[1.053, 1.2, -0.15], [1.053, 1.2, 0.15], [1.053, 1.275, 0.15], [1.053, 1.275, -0.15]], BLK, BK, IN);
          face([[1.051, 1.224, -0.09], [1.051, 1.224, 0.05], [1.051, 1.252, 0.05], [1.051, 1.252, -0.09]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.12, 0.1]) K.discX(1.052, 1.238, dz, 0.016, 5, PL3, -1, IN);
          for (const dz of [-0.11, 0, 0.11]) K.discX(1.049, 1.14, dz, 0.026, 6, PL3, -1, IN);
          for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.075;
            face([[1.053, 1.035, z - 0.026], [1.053, 1.035, z + 0.026], [1.053, 1.075, z + 0.026], [1.053, 1.075, z - 0.026]], i === 0 ? [0.85, 0.5, 0.1] : i === 3 ? [0.7, 0.12, 0.1] : PL3, BK, IN); }
          for (const sd of [-1, 1]) { K.discX(1.066, 1.31, sd * 0.86, 0.055, 7, PL3, -1, IN); K.discX(1.064, 1.31, sd * 0.86, 0.042, 7, [0.03, 0.03, 0.035], -1, IN); }
          face([[1.1, 1.08, 0.27], [1.1, 1.08, 0.78], [1.066, 1.2, 0.78], [1.066, 1.2, 0.27]], PL3, BK, IN);
          face([[1.07, 1.172, 0.48], [1.07, 1.172, 0.57], [1.066, 1.186, 0.57], [1.066, 1.186, 0.48]], BLK, BK, IN);
          K.bar([1.07, 1.31, 0.33], [1.07, 1.31, 0.7], 0.016, PL3, inn({ n: 3 }));
          // the steering wheel: a big round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the
          // column, the stalk for the lights
          { const C = [0.84, 1.3, DZ], ax = [0.75, -0.66], R = 0.2, rr = 0.019, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.013, PL2, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.025), 0.055, PL, inn({ n: 6, capB: null }));
            K.cyl(at(0, 0, 0.025), at(0, 0, 0.35), 0.032, PL, inn({ n: 5, capA: null, capB: null }));
            K.bar(at(0, 0, 0.1), at(0, 0.21, 0.07), 0.009, PL3, inn({ n: 3 })); }
          // the front seats: each on its pedestal, saddle-brown cloth with dark bolsters, a headrest; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.45, x0 = 0.35;
            sides(x0, 0.755, z, 0.4, 0.11, 0.4, PL, null, 'fbrl', IN);
            sides(x0, 0.86, z, 0.52, 0.12, 0.5, SEAT2, SEAT, 'frlt', IN);
            for (const s2 of [-1, 1]) sides(x0 - 0.02, 0.93, z + s2 * 0.25, 0.5, 0.1, 0.07, SEAT2, SEAT2, 'frlt', IN);
            slab([[x0 - 0.27, 1.0, z - 0.225], [x0 - 0.27, 1.0, z + 0.225], [x0 - 0.4, 1.49, z + 0.2], [x0 - 0.4, 1.49, z - 0.2]], 0.1, SEAT, 'AB123');
            for (const s2 of [-1, 1]) slab([[x0 - 0.235, 1.03, z + s2 * 0.245], [x0 - 0.325, 1.05, z + s2 * 0.245], [x0 - 0.425, 1.4, z + s2 * 0.23], [x0 - 0.335, 1.4, z + s2 * 0.23]], 0.07, SEAT2, 'AB12');
            slab([[x0 - 0.39, 1.45, z - 0.13], [x0 - 0.39, 1.45, z + 0.13], [x0 - 0.41, 1.575, z + 0.12], [x0 - 0.41, 1.575, z - 0.12]], 0.08, SEAT2, 'AB123');   // (no higher than the old seats' backs: the roof's room to cave in)
            { const a = [x0 - 0.36, 1.47, z + sd * 0.22], b = [x0 + 0.12, 0.98, z - sd * 0.17], w = [0.008 * sd, -0.008 * sd, 0.019], P = (p, k) => p.map((q, i) => q + k * w[i]); face([P(a, -1), P(a, 1), P(b, 1), P(b, -1)], [0.32, 0.32, 0.34], [1, 1, 0], IN); } }
          // the rear bench across the cab (its cushion, its back, two headrests), the trim on the cab's sides behind the doors and on
          // its back wall
          sides(-0.38, 0.755, 0, 0.42, 0.2, 1.7, SEAT2, SEAT, 'frlt', IN);
          slab([[-0.54, 0.96, -0.85], [-0.54, 0.96, 0.85], [-0.615, 1.42, 0.83], [-0.615, 1.42, -0.83]], 0.08, SEAT, 'B123');
          for (const sd of [-1, 1]) slab([[-0.6, 1.39, sd * 0.45 - 0.13], [-0.6, 1.39, sd * 0.45 + 0.13], [-0.615, 1.5, sd * 0.45 + 0.12], [-0.615, 1.5, sd * 0.45 - 0.12]], 0.06, SEAT2, 'B123');
          for (const sd of [-1, 1]) K.rect(-0.3, 1.09, sd * 1.0, 0.7, 0.5, PL2, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, IN));
          K.rect(-0.662, 1.09, 0, 1.96, 0.5, PL2, Object.assign({ dir: 'x' }, IN));
          // the console between the seats: the gear lever (its gaiter, the knob), the transfer box's short lever beside it, the hand brake
          sides(0.42, 0.875, 0, 0.62, 0.09, 0.26, PL2, PL, 'brlt', IN);
          K.cyl([0.62, 0.965, -0.03], [0.62, 1.025, -0.03], 0.06, PL, inn({ n: 5, r2: 0.025, capA: null, capB: null }));
          K.bar([0.62, 1.0, -0.03], [0.56, 1.3, -0.03], 0.011, [0.5, 0.5, 0.52], inn({ n: 3 }));
          K.box(0.557, 1.29, -0.03, 0.05, 0.05, 0.05, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.5, 0.965, 0.07], [0.46, 1.15, 0.07], 0.01, [0.5, 0.5, 0.52], inn({ n: 3 }));
          K.box(0.458, 1.14, 0.07, 0.04, 0.04, 0.04, 0, BLK, [0.75, 0.14, 0.1], true, IN);
          K.rect(0.24, 0.968, 0, 0.22, 0.1, BLK, Object.assign({ dir: 'y' }, IN));
          K.bar([0.32, 0.99, 0], [0.08, 1.09, 0], 0.016, PL3, inn({ n: 3 }));
          // the pedals on their arms from under the dashboard: the clutch, the brake, the long throttle
          for (const [dz, w, y0] of [[-0.14, 0.04, 0.84], [0, 0.04, 0.84], [0.14, 0.028, 0.8]]) { const z = DZ + dz;
            face([[1.27, y0, z - w], [1.27, y0, z + w], [1.3, 0.94, z + w], [1.3, 0.94, z - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
            face([[1.29, 0.9, z - 0.009], [1.29, 0.9, z + 0.009], [1.36, 1.04, z + 0.009], [1.36, 1.04, z - 0.009]], PL3, [-0.9, 0.45, 0], IN); }
          // the doors' cards (inside each door, going with it): a cloth insert, the arm rest, the pull, the window's crank, the
          // speaker, the pocket along the foot
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 1.0, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.765, 1.09, z, 1.3, 0.5, PL, Object.assign({ dir }, oo));
            K.rect(0.7, 1.19, z - sd * 0.002, 1.0, 0.16, SEAT, Object.assign({ dir }, oo));
            sides(0.62, 1.04, z - sd * 0.035, 0.66, 0.05, 0.07, PL2, PL2, sd < 0 ? 'fbrt' : 'fblt', oo);
            K.rect(1.05, 1.27, z - sd * 0.003, 0.11, 0.035, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(1.18, 0.95, z - sd * 0.003, 0.2, 0.16, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(0.6, 0.92, z - sd * 0.003, 0.72, 0.1, PL2, Object.assign({ dir }, oo));
            face([[0.294, 1.132, z - sd * 0.004], [0.306, 1.148, z - sd * 0.004], [0.366, 1.098, z - sd * 0.045], [0.354, 1.082, z - sd * 0.045]], PL3, [0, 0, -sd], oo); } }
        // ---- the engine bay (KOLIBRI's level, this truck's own engine): the big V8 lengthways, its two banks leaning out under orange
        //      covers, the plenum in the valley with the throttle's pipe on it, a runner to every port; the cast manifolds along the
        //      heads' feet and their pipes down to the back, the gearbox's bell into the bulkhead; right the air filter's box, breathing
        //      through the snorkel; left the battery, the brake servo, the fuse box; ahead the radiator behind its support with the fan
        //      and the hoses, the bottles on the arches' tops. All between the wheel tubs (|z| 0.68) or on them, under the bonnet ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (d) => Object.assign({ dir: d }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.45, 0.46, 0.49], IR = [0.27, 0.28, 0.3], HO = [0.1, 0.1, 0.11], EX = [0.42, 0.31, 0.24], CV = [0.8, 0.36, 0.08], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], STL = [0.15, 0.15, 0.16], CAP = [0.12, 0.12, 0.13];
          const F = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const q = Math.SQRT1_2, at = (sd, d, w) => [0.95 + (d - w) * q, sd * (d + w) * q];   // (a bank's own axes: d up it from the crank's line, w across it, out from the valley: [y, z])
          const bank = (sd, x0, x1, d0, d1, w, col, top) => { const c = [[d0, -w], [d1, -w], [d1, w], [d0, w]].map(([d, e]) => at(sd, d, e)), v = (x, i) => [x, c[i][0], c[i][1]];
            F([v(x0, 1), v(x1, 1), v(x1, 2), v(x0, 2)], top, [0, q, sd * q]);
            F([v(x0, 2), v(x1, 2), v(x1, 3), v(x0, 3)], col, [0, -q, sd * q]); F([v(x0, 0), v(x1, 0), v(x1, 1), v(x0, 1)], col, [0, q, -sd * q]);
            F([v(x1, 0), v(x1, 1), v(x1, 2), v(x1, 3)], col, [1, 0, 0]); };   // (no back: it faces the bulkhead)
          K.engine(2.2, 0.8, 0, { l: 0.9, w: 0.42, h: 0.55, col: IR, cover: AL });   // (the block, the plenum in the valley, the throttle's pipe on it)
          for (const sd of [-1, 1]) {
            bank(sd, 1.78, 2.62, 0.1, 0.34, 0.125, AL2, AL2); bank(sd, 1.8, 2.6, 0.34, 0.41, 0.095, CV, CV);
            for (let i = 0; i < 4; i++) { const x = 1.89 + i * 0.205, a = at(sd, 0.27, -0.12), b = at(sd, 0.22, 0.12);   // (the runners, the exhaust ports' stubs)
              K.bar([x, 1.25, sd * 0.12], [x, a[0], a[1]], 0.03, AL, ob(4)); F([[x - 0.024, b[0], b[1]], [x + 0.024, b[0], b[1]], [x + 0.024, 0.98, sd * 0.36], [x - 0.024, 0.98, sd * 0.36]], EX, [0, 1, 0]); }
            K.bar([1.8, 0.97, sd * 0.37], [2.56, 0.97, sd * 0.37], 0.038, EX, ob(4)); K.bar([1.81, 0.97, sd * 0.37], [1.58, 0.79, sd * 0.3], 0.036, EX, ob(4)); }
          K.cyl([1.76, 0.96, 0], [1.55, 0.93, 0], 0.2, AL2, ob(7, { r2: 0.13, capA: null, capB: null }));
          // the bulkhead under the dashboard's front; the brake servo with its cylinder and the fluid's reservoir; the fuse box
          K.rect(1.535, 1.08, 0, 1.94, 0.66, K.shade(P, 0.55), od('x'));
          K.cyl([1.54, 1.22, -0.47], [1.64, 1.22, -0.47], 0.12, [0.14, 0.14, 0.15], ob(6, { capA: null, capB: [0.22, 0.22, 0.24] }));
          K.bar([1.64, 1.2, -0.47], [1.78, 1.2, -0.47], 0.025, AL, ob(3)); K.box(1.72, 1.225, -0.47, 0.1, 0.08, 0.07, 0, [0.9, 0.82, 0.4], CAP, true, o);
          K.box(1.76, 1.03, -0.78, 0.26, 0.12, 0.18, 0, CAP, [0.2, 0.2, 0.22], true, o);
          // the strut towers on the tubs, their mounts' plates
          for (const sd of [-1, 1]) { K.box(2.02, 1.02, sd * 0.78, 0.22, 0.2, 0.2, 0, K.shade(P, 0.6), K.shade(P, 0.7), true, o); K.rect(2.02, 1.223, sd * 0.78, 0.12, 0.12, STL, od('y')); }
          // the air filter's box on the right tub: in from the snorkel's foot, out to the throttle's pipe
          K.deli('filter_zraka', () => { sides(1.74, 1.03, 0.74, 0.3, 0.16, 0.3, HO, null, 'fbl', o); K.box(1.74, 1.19, 0.74, 0.31, 0.09, 0.31, 0, [0.2, 0.2, 0.22], [0.24, 0.24, 0.26], true, o);
            if (K.hi) for (const x of [1.64, 1.84]) K.rect(x, 1.19, 0.584, 0.03, 0.07, AL, od('-z')); });
          K.bar([1.57, 1.25, 0.97], [1.68, 1.22, 0.86], 0.055, HO, ob(5));
          K.bar([1.8, 1.25, 0.6], [1.84, 1.33, 0.26], 0.05, HO, ob(5)); K.bar([1.84, 1.33, 0.26], [2.03, 1.325, 0.08], 0.05, HO, ob(5));
          // the battery ahead of the left tub, its clamp, the live lead back to the fuse box; the coolant's and the washer's bottles
          K.deli('akumulator', () => { K.box(2.4, 1.03, -0.76, 0.3, 0.2, 0.2, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            K.rect(2.4, 1.234, -0.76, 0.05, 0.2, AL2, od('y')); K.bar([2.3, 1.245, -0.68], [2.12, 1.225, -0.65], 0.012, RD, ob(3)); K.bar([2.12, 1.225, -0.65], [1.84, 1.13, -0.67], 0.012, RD, ob(3));
            if (K.hi) { for (const x of [2.3, 2.5]) K.rect(x, 1.238, -0.7, 0.04, 0.04, x < 2.4 ? RD : AL, od('y')); K.bar([2.5, 1.245, -0.7], [2.62, 1.06, -0.62], 0.012, HO, ob(3)); } });
          for (const id of ['turbo', 'cip', 'dim_gum']) K.deli(id, () => {});
          for (const id of ['vzmeti', 'amortizerji', 'stabilizatorji']) six(id);
          K.box(2.42, 1.03, 0.74, 0.24, 0.2, 0.18, 0, TK, [0.74, 0.74, 0.68], true, o); K.box(2.16, 1.03, 0.92, 0.34, 0.16, 0.08, 0, [0.8, 0.84, 0.88], [0.2, 0.35, 0.7], true, o);
          // the front's structure: the support's panel (both sides), the radiator behind it, its fan, the top and the bottom hose; ahead
          // of it the core's fins, the rails' ends and the crash bar behind the steel bumper
          for (const d of ['x', '-x']) K.rect(d === 'x' ? 2.872 : 2.868, 1.03, 0, 1.76, 0.5, K.shade(P, d === 'x' ? 0.62 : 0.5), od(d));
          sides(2.835, 0.78, 0, 0.06, 0.54, 1.0, AL2, [0.2, 0.2, 0.22], 'brlt', o);
          K.cyl([2.8, 1.04, 0], [2.755, 1.04, 0], 0.24, CAP, ob(10, { capA: null, capB: [0.07, 0.07, 0.075] }));
          for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4, c = Math.cos(a), s = Math.sin(a);
            F([[2.75, 1.04 + s * 0.05, c * 0.05], [2.75, 1.04 + s * 0.22 + c * 0.035, c * 0.22 - s * 0.035], [2.74, 1.04 + s * 0.22 - c * 0.035, c * 0.22 + s * 0.035]], AL2, [-1, 0, 0]); }
          K.bar([2.81, 1.27, 0.4], [2.62, 1.29, 0.24], 0.034, HO, ob(4)); K.bar([2.62, 1.29, 0.24], [2.58, 1.2, 0.08], 0.034, HO, ob(4));
          K.bar([2.81, 0.86, -0.42], [2.62, 0.88, -0.18], 0.034, HO, ob(4));
          for (const y of [0.86, 0.95, 1.04, 1.13, 1.22]) K.rect(2.876, y, 0, 0.98, 0.02, AL2, od('x'));
          K.box(2.885, 0.76, 0, 0.04, 0.07, 1.6, 0, STL, null, true, o);
          for (const sd of [-1, 1]) sides(2.2, 0.735, sd * 0.56, 1.3, 0.1, 0.09, STL, STL, 'rlt', o);   // (the ladder frame's rails)
          if (K.hi) {   // (Visoki: the covers' ribs, the coils and the leads, the oil's cap and the dipstick, the belt round the crank's, the alternator's and the pump's pulleys, the injectors' rails, the coil springs' caps, the filter's clips, the terminals, the loom, the brake pipes, the caps, the winch's cables)
            for (const sd of [-1, 1]) { const t = at(sd, 0.4125, 0), g = at(sd, 0.425, 0.05);
              for (let i = 0; i < 4; i++) { const x = 1.89 + i * 0.205, c = [at(sd, 0.412, -0.075), at(sd, 0.412, 0.075)];
                F([[x - 0.012, c[0][0], c[0][1]], [x + 0.012, c[0][0], c[0][1]], [x + 0.012, c[1][0], c[1][1]], [x - 0.012, c[1][0], c[1][1]]], AL, [0, q, sd * q]);
                const p = at(sd, 0.3, 0.128); F([[x + 0.051, p[0], p[1]], [x + 0.069, p[0], p[1]], [x + 0.039, g[0], g[1]], [x + 0.021, g[0], g[1]]], HO, [0, 0.5, sd]); }
              K.bar([1.8, g[0], g[1]], [2.56, g[0], g[1]], 0.01, HO, ob(3));
              K.bar([1.86, 1.29, sd * 0.155], [2.54, 1.29, sd * 0.155], 0.011, RD, ob(3));
              K.cyl([2.02, 1.225, sd * 0.78], [2.02, 1.26, sd * 0.78], 0.035, STL, ob(6, { capA: null, capB: AL }));
              if (sd > 0) K.cyl([2.5, t[0], t[1]], [2.5, t[0] + 0.035, t[1] + 0.035], 0.035, [0.9, 0.75, 0.1], ob(6, { capA: null, capB: [0.9, 0.75, 0.1] })); }
            K.bar([1.95, 0.95, -0.24], [1.93, 1.33, -0.44], 0.007, [0.9, 0.75, 0.1], ob(3));
            const PU = [[0.88, 0, 0.085], [1.13, -0.17, 0.05], [1.12, 0.17, 0.055], [1.2, 0, 0.05]];   // (the pulleys: the crank's, the alternator's, the steering pump's, the water pump's; the belt round them)
            for (const [y, z, r] of PU) K.cyl([2.65, y, z], [2.69, y, z], r, STL, ob(z || r < 0.06 ? 6 : 8, { capA: null, capB: [0.34, 0.35, 0.37] }));
            K.cyl([2.52, 1.13, -0.21], [2.65, 1.13, -0.19], 0.07, AL, ob(6, { capA: null, capB: null }));
            for (const [a, b] of [[[0.86, -0.085], [1.13, -0.22]], [[1.16, -0.205], [1.25, 0]], [[1.25, 0], [1.15, 0.215]], [[1.12, 0.225], [0.86, 0.085]]]) K.bar([2.67, a[0], a[1]], [2.67, b[0], b[1]], 0.01, HO, ob(3));
            K.bar([1.56, 1.38, -0.75], [1.56, 1.38, 0.7], 0.015, HO, ob(3)); K.bar([1.56, 1.38, -0.1], [1.8, 1.31, -0.05], 0.013, HO, ob(3)); K.bar([1.76, 1.15, -0.78], [1.56, 1.38, -0.74], 0.013, HO, ob(3));
            for (const [x, z] of [[1.76, -0.44], [1.72, -0.5]]) K.bar([x, 1.18, z], [x + 0.12, 0.84, -0.6], 0.006, AL, ob(3));
            K.cyl([2.42, 1.23, 0.74], [2.42, 1.265, 0.74], 0.04, CAP, ob(6, { capA: null, capB: RD })); K.cyl([2.835, 1.32, -0.3], [2.835, 1.345, -0.3], 0.035, AL, ob(6, { capA: null, capB: CAP }));
            K.bar([2.42, 1.2, 0.66], [2.79, 1.29, 0.42], 0.011, HO, ob(3));
            for (const dz of [0, 0.03]) K.bar([2.52, 1.06, -0.68 + dz], [2.86, 0.84, -0.5 + dz], 0.01, dz ? RD : HO, ob(3));
          } }
        // ---- the underside, for the garage's view from below (the lift): the sub-range 'dno' of the body's INNER block (no paint on it, never
        //      dented): drawn only there, or once the inner block is, so the shell and its budget stay the stock ones. Cut to what is left of the
        //      inner budget (30 triangles, Visoki 48): the floors, the ladder frame's rails, the engine's guard dipping ahead of the front axle,
        //      the three driven axles with their differentials (the front one right of the middle), the shaft back to the rear ones, the exhaust
        //      on the right. Visoki: the axles rounded, the sump, the transfer box, the cross-members, the fuel tank left, the silencer right ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], GRD = [0.16, 0.16, 0.17];
          const YP = 0.745, YA = 0.47;   // (the floors' height, the axles')
          const dn = (pts, col) => { const [a, b, c] = pts, up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; K.face(up ? pts.slice().reverse() : pts, col); };   // (a face seen from below)
          const pan = (x0, x1, z0, z1, y, col, y1) => dn([[x0, y, z0], [x1, y1 || y, z0], [x1, y1 || y, z1], [x0, y, z1]], col);   // (y1: its height at x1)
          K.part('body', () => {
            // the floors: the nose's, the bay's between the wheels, the cab's, the bed's
            pan(2.64, 2.9, -0.97, 0.97, YP, PAN); pan(1.36, 2.64, -0.69, 0.69, YP, PAN); pan(-0.4, 1.36, -0.98, 0.98, YP, PAN); pan(-3.02, -0.4, -0.69, 0.69, YP, PAN2);
            for (const sd of [-1, 1]) pan(-3.0, 2.86, sd * 0.52 - 0.045, sd * 0.52 + 0.045, 0.725, STL);
            pan(2.2, 2.86, -0.36, 0.36, 0.63, GRD, 0.732);
            // the axles (x; their differentials' z)
            for (const [x, zd] of [[2.0, 0.125], [-0.95, 0], [-2.3, 0]]) {
              if (K.hi) for (const s of [-1, 1]) dn([[x, YA - 0.05, -0.735], [x, YA - 0.05, 0.735], [x + s * 0.055, YA + 0.02, 0.735], [x + s * 0.055, YA + 0.02, -0.735]], STL);
              else pan(x - 0.05, x + 0.05, -0.735, 0.735, YA, STL);
              pan(x - 0.12, x + 0.12, zd - 0.12, zd + 0.12, YA - 0.055, ALU2); }
            pan(-2.2, 0.3, -0.035, 0.035, 0.6, STL, 0.715);   // the shaft from the transfer box over the middle axle to the rear one
            pan(-2.7, 1.57, 0.295, 0.365, 0.7, EXH);
            if (K.hi) {
              pan(1.72, 2.14, -0.15, 0.15, 0.64, ALU); pan(0.14, 0.62, -0.13, 0.15, 0.7, ALU);   // the sump, the transfer box
              for (const x of [-1.625, 1.44]) pan(x - 0.05, x + 0.05, -0.475, 0.475, 0.735, STL);
              pan(-1.28, -0.62, -0.44, -0.2, 0.66, GRD); pan(-1.27, -0.63, 0.24, 0.42, 0.66, EXH);   // the tank, the silencer
            }
          }, { sub: 'dno', noCrush: true, inner: true });
        }
      },
    },
  });
})();
