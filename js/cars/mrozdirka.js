/* Vehicle 'mrozdirka' — MROŽ E: a big electric double-cab pickup with a motor on each axle, the first electric off-roader (invented; no real
   model). Signature features: 1) the closed nose with a light bar across it and slim lamps on its corners (no grille), the skid plate
   under it, 2) the light bar across the tailgate, 3) the graphite sills (the battery's) with a thin ice-blue line over them, 4) the open bed
   with two crates strapped in it and the rails along its sides, 5) the roof rails and the graphite flares over the all-terrain tyres.
   L 6.00 W 2.10 H 1.96, wheelbase 3.70, overhangs F 1.05 R 1.15 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'mrozdirka', name: 'MROŽ E', cat: 'elektricni', ord: 5, drive: 'AWD',
    desc: 'Električni pickup 4x4 z dvema motorjema: zaprt nos s svetlobnim pasom, odprt keson.',
    // the AWD layer of the heavy ones (the TUR 6x6's, calmer): the instant torque of the two motors, tall and heavy: slow to turn in
    // (turn, kI), at home on dirt and grass (loose), a soft landing (landV)
    phys: { mass: 3000, a: 1.85, b: 1.85, kI: 1.45, kw: 600, redline: 16000, idle: 0, gears: [1], final: 10.5, rw: 0.43, cDrag: 0.6, len: 5.9, wid: 2.1, steerMax: 0.66,
      ev: true, tracK: 0.9, brakeK: 0.9, spinK: 0.4, loose: 1.1, looseDrag: 0.45, landV: 18, landK: 0.55, sway: 1.5 },
    arc: { amax: 1.78, kv: 1.95, rmin: 5.6 },
    csp: { bx: 0.14, coast: -0.04, thr: 0.02, liftP: 0.08, pwr: 0.12, out: 1.2, turn: 0.9, w: 0.95, tv: 1.3 },
    stats: { power: 10, grip: 8, weight: 1, drift: 9 },
    price: 88000, pk: 'open', field: ['mrozdirka'], fieldN: 9, fill: ['pescenjak'],   // (a bigger race: 9 of its own, the rest a shorter off-roader, as TUR's: 99 long pickups do not fit an open road's finish, tests/rivals-n.test.js)
    // (its six panes (the windscreen, the window in the cab's back wall, each side's front door window and the cab's side glass behind it); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.43, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.26, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.23, lz: -0.92, k: 'DL' }, { id: 'DR', g: 3, lx: 0.23, lz: 0.92, k: 'DR' }, { id: 'QL', g: 2, lx: -0.09, lz: -0.91, k: 'QL' }, { id: 'QR', g: 3, lx: -0.09, lz: 0.91, k: 'QR' }],
    snd: { kind: 'ev', hz: 0.75, loud: 1.0 },
    expect: { t100: [3.05, 3.45], vmax: [189, 203], latG: [2.25, 2.35], d100: [25.0, 26] },   // (measured 3.25 / 196 / 2.30 / 25.9)
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the truck's set (the bumpers, the doors, the mirrors) and the pickup's own: the hood, the front fenders, the tailgate, each lamp
    parts: { set: 'truck', ht: 1.92, y0: 0.5,
      extra: {
        hood: { lx: 0.73 },
        fenderL: { lz: -0.95, f: 0.42, h: 0.13 },
        fenderR: { lz: 0.95, f: 0.42, h: 0.13 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.0, lz: 0, f: 0.5 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.98, lz: -0.7, y: 0.93 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.98, lz: 0.7, y: 0.93 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: -0.85, y: 1.08 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: 0.85, y: 1.08 },
      },
      over: { doorL: { lx: 0.2 }, doorR: { lx: 0.2 }, mirrorL: { lx: 0.4 }, mirrorR: { lx: 0.4 } } },   // (the cab's doors and mirrors ahead of the middle)
    // where the garage's parts go (js/deli.js, look units): the head lamps where the slim lamps are, in the lamps' parts; the rims on its
    // wheels; the wing on the cab roof's back edge (the bed is open), in the body's part. No air filter, turbo or exhaust (the electric's),
    // no boot lid (the open bed)
    mounts: {
      zarometi: { x: 2.9, y0: 0.93, lean: 0, zc: 0.72, yc: 0.93, s: 0.2, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
      krilo: { x: -0.62, w: 0.72, part: 'body', s: 1.3, front: -0.4 },
      // (js/deli/spredaj.js) the kit under the two bumpers, the skirts along the battery's sills between the flares; the bonnet's top; the
      // grille in the place of the low intake, in the bumper's part; the indicators (stock: none) on the bumpers' ends, behind the front
      // flares, on the mirrors' fronts; the extra lamps on the bumper, in front of the light bar, in the intake, on the roof's front edge
      aero: { xf: 2.97, xr: -3.04, w: 0.95, yf: 0.62, yr: 0.56, sill: [-1.2, 1.2], ws: 1.03, ys: 0.6, lipIn: 0.04, canY: 0.7 },
      hauba: { x0: 1.7, x1: 2.6, w: 0.8, rel: true, cells: 2 },
      maska: { x: 2.972, y0: 0.72, lean: 0, yc: 0.72, w: 1.0, h: 0.14, part: 'bumperF' },
      zmigavci: { front: { x: 2.972, y: 0.75, z: 0.82, w: 0.16, h: 0.05, part: 'bumperF' }, side: { x: 1.575, y: 0.98, z: 1.036, host: 'body' },
        rear: { x: -3.042, y: 0.64, z: 0.8, part: 'bumperR' }, mirror: { x: 1.5305, y: 1.36, z: 1.08, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.97, 0.72, 0.5], nose: [2.93, 0.93], intake: [2.972, 0.72, 1.0, 0.06], roof: [0.88, 0.6], pod: [2.888, 0.84, 1.04, 0.9], foot: 0.82, feet: 0.5, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps in their graphite surrounds, the band under the stock light bar; the tow points on the bumpers'
      // faces beside the intake; the flaps behind the wheels, the guards on the sills
      zadnje_luci: { x: -2.985, zc: 0.88, yc: 1.08, w: 0.14, h: 0.28, hosts: ['tailL', 'tailR'], bar: { x: -3.005, y: 1.0, w: 0.72, h: 0.03, part: 'tailgate' } },
      vlecne_kljuke: { f: [2.972, 0.7, 0.62], r: [-3.042, 0.64, 0.55] },
      lovilci_blata: { x: [1.37, -2.33], z: [0.72, 1.0], y: [0.62, 0.2], sill: [-1.18, 1.18, 0.6, 1.009], part: 'body' },
      // (js/deli/streha.js) the sunroofs and the scoop on the cab's roof between its rails, the aerials, the louvres over the rear window
      // in the cab's back wall
      streha: { x0: -0.6, x1: 0.8, xf: 0.7, xr: -0.35, back: -0.7 },
      stresna_zajemalka: { x: 0.72, z: 0, back: -0.7 },
      antena: { x: -0.9, z: 0.98, fin: [-0.37, 0], front: [0.72, 0.5], whip: 0.3, part: 'body' },
      zaluzije: { x0: -0.775, y0: 1.38, x1: -0.745, y1: 1.82, w: 0.7, part: 'body' },
      prtljaznik: { x: [-3.0, -3.0], face: [-2.999, 0.74, 1.05], w: 0.78, part: 'tailgate' },   // (K115: the bed's tailgate as the lid: its upright panel under the light bar, between the lamps)
      // (js/deli/bok.js) the mirrors, the doors over the ice-blue line (the sill's graphite stays; the window from the B-pillar to the
      // windscreen's slant), the brakes, the nuts
      ogledala: { x: 1.47, y: 1.36, z: 1.08, w: 0.16, h: 0.18, d: 0.16, z0: 1.0 },
      vrata: { x: [0.02, 1.48], y: [0.85, 1.22], handle: [0.25, 1.2, 1.038, 0.14, 0.025], win: [[0.09, 0.04], [1.46, 0.04], [1.46, 0.14], [0.92, 0.88], [0.09, 0.88]], frame: [0.02, 0.08, 0.9, 0.98], netIn: -0.003, rub: 0.9, crease: [0.88, 1.16],
        zadaj: { host: ['body', 'body'], x: [-0.74, 0], handle: [-0.6, 1.2, 1.038, 0.14, 0.025], win: [[-0.7, 0.04], [-0.05, 0.04], [-0.05, 0.88], [-0.7, 0.88]], frame: [-0.74, -0.7, 0.9, 0.98], rubSide: true } },
      zavore: { s: 1 },
      matice: { k: 6, r: 0.2 },
      // (js/deli/barve.js) the stripes over the bonnet and the cab's roof, not over the open bed; the decals on the doors ahead of the number
      // and on the rear doors, the bonnet, the roof; the sun strip; the charge port's cap ahead of the right rear flare; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.5], x: [[1.66, 2.75], [-0.7, 0.88]], dy: 0.4 },
      nalepke: { side: [[0.92, 1.43], [-0.72, -0.08]], y: [0.86, 1.14], hood: { x: [1.72, 2.5], z: [0.3, 0.74] }, roof: { x: [-0.3, 0.6] } },
      soncni_pas: { x: [0.92, 1.03] }, zamasek: { x: -1.12, y: 1.02, z: 1.036, r: 0.05 },
      celjusti: { r: [0.1, 0.18], a: [70, 125] },
      // (js/deli/skriti.js) the 12 V battery in the stock one's place, the control box on the charger; the springs, the dampers and the bars
      // at the wheels
      akumulator: { x: 2.44, y: 0.635, z: -0.42 }, cip: { x: 2.38, y: 0.796, z: 0.06 },
      vzmeti: { in: 0.24, top: 0.62, seat: 0.36 }, amortizerji: { in: 0.24, top: 0.62 }, stabilizatorji: { in: 0.24, floor: 0.594 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.85 / -1.85): one loft from the
    // tailgate to the nose: the bed (its top open), the cab's back wall with its window, the roof, the raked windscreen, the hood, the
    // closed nose; the regions cut it into the front doors (their glass with them), the fenders and the hood; the end caps into the
    // tailgate over the rear bumper and the nose over the front bumper
    look: {
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block: the cabin, the bay and the underside, see the end of build; hi: their small details on Visoki)
      body: { len: 5.9, wid: 2.1, roofY: 1.92,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-3.0, 1.0, 0.62, 1.18, 0.98, 1.24, 0.01, 'b', 0.12],    // the tailgate's face: the light bar across it
          [-2.94, 1.03, 0.6, 1.22, 1.01, 1.3, 0.01, 'b', 0.12],         // the bed's end (open on top from here)
          [-0.78, 1.03, 0.6, 1.24, 1.01, 1.32, 0.01, 'gr', 0.12],       // the bed's front (the headboard); its segment: the cab's back wall
          [-0.74, 1.03, 0.6, 1.26, 0.88, 1.88, 0.04, 'r', 0.1],         // the roof's back edge
          [0.9, 1.03, 0.6, 1.26, 0.88, 1.92, 0.04, 'gf', 0.1],           // the windscreen's top
          [1.65, 1.04, 0.6, 1.22, 0.96, 1.3, 0.04, 'b', 0.12],            // its base (the cowl)
          [2.55, 1.03, 0.6, 1.16, 0.96, 1.2, 0.05, 'b', 0.12],          // the hood's front
          [2.8, 0.98, 0.62, 1.0, 0.92, 1.08, 0.04, 'b', 0.11],
          [2.9, 0.92, 0.66, 0.9, 0.86, 0.98, 0.02, 'b', 0.1]],          // the closed nose: the light bar, the slim lamps
        eye: { x: 0.0, y: 1.62 },
      },
      wheels: { style: 'knob', w: 0.32, rim: [0.2, 0.2, 0.21], cap: [0.16, 0.16, 0.17], gap: 0.07 },
      regions: [
        { part: 'doorL', x: [0.0, 1.5], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [0.0, 1.5], bands: ['side', 'window'], side: 'R' },
        { part: 'fenderL', x: [1.65, 2.85], bands: ['tuck', 'side', 'window'], side: 'L' }, { part: 'fenderR', x: [1.65, 2.85], bands: ['tuck', 'side', 'window'], side: 'R' },
        { part: 'hood', x: [1.65, 2.85], bands: ['edge', 'crown'] }],
      build(K) {
        const P = K.paint, G = K.GLASS, DK = [0.4, 0.44, 0.48], B = [0.33, 0.36, 0.4], D = [0.33, 0.36, 0.4],   // (colour A, ice blue: graphite trim, nothing black)
          LED = [0.95, 0.96, 1.0], RED = [0.62, 0.04, 0.06];
        const ICE = [0.5, 0.72, 0.85], ST = [0.55, 0.56, 0.58], WOOD = [0.62, 0.47, 0.3];
        // the shell: the paint; the bed open on top (segment 1), the cab's back wall (2) with its window, the roof (3), the windscreen (4);
        // the side windows along the roof; the lower edge dark
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return DK;
          if (k === 1 && e >= 3 && e <= 5) return null;
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P, colLow: DK, cut: 0.8, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.72, low: 'bumperR', high: 'tailgate' } } });
        const DC = L.decal;
        // the B-pillar; the graphite sills (the battery's) and the thin ice-blue line over them; the start number and the flush handles
        DC.band([[-0.04, 0], [0.08, 0], [0.08, 1], [-0.04, 1]], B, null, 0.01);
        DC.side([[-1.4, 0.64], [1.4, 0.64], [1.4, 0.8], [-1.4, 0.8]], DK, null, 0.006);
        DC.side([[-1.4, 0.81], [1.4, 0.81], [1.4, 0.835], [-1.4, 0.835]], ICE, null, 0.007);
        for (const sd of [-1, 1]) {
          const door = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          K.number(0.72, 1.02, sd * 1.04, 0.32, { dir: f, host: door });
          K.hinge(door, [1.5, 0.66, sd * 1.03], [1.5, 1.24, sd * 1.03]);
        }
        // (K.deli: the garage's parts in the stock ones' places, or where the car has none: mounts)
        K.deli('vrata2', () => {});   // (the rear doors: stock none of their own; mounts.vrata.zadaj)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.25, 1.2, sd * 1.038, 0.14, 0.025, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.part('body', () => { for (const id of ['krilo', 'streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.part('tailgate', () => K.deli('prtljaznik', () => {}));   // (K115: none stock)
        for (const id of ['aero', 'zmigavci', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        // the graphite flares over the four wheels
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.54, 0.6, sd * 0.98, sd * 1.06, DK);
        // the closed nose: the light bar across it, the slim lamps on its corners (each a part of its own; the garage's lamps in their
        // place: K.deli, mounts.zarometi); the front bumper: the low intake, the light skid plate
        K.rect(2.902, 0.93, 0, 1.2, 0.03, LED);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.9, 0.93, sd * 0.72, 0.04, { shape: 'rect', w: 0.26, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.box(2.88, 0.62, 0, 0.18, 0.2, 1.96, 0, DK);
          K.deli('maska', () => K.grille(2.97, 0.66, 0, 1.0, 0.1, { slats: 2 }));
          K.box(2.84, 0.46, 0, 0.3, 0.04, 1.2, 0, ST);
          K.box(2.84, 0.49, 0, 0.2, 0.14, 1.1, 0, DK);   // (the skid plate's mount, up into the bumper)
        }, { hinge: [[2.8, 0.66, -0.9], [2.8, 0.66, 0.9]] });
        // the roof rails, each on three feet
        for (const sd of [-1, 1]) {
          K.bar([-0.6, 1.94, sd * 0.78], [0.4, 1.96, sd * 0.78], 0.025, DK, { n: 5 });
          for (const x of [-0.55, -0.1, 0.35]) K.box(x, 1.84, sd * 0.78, 0.1, 0.1 + (x + 0.6) * 0.02, 0.045, 0, DK, null, true);
        }
        // the bed: the liner along its walls, its floor and ends (closes the floor's seam), the rails along its sides, two crates strapped in it
        for (const sd of [-1, 1]) K.box(-1.86, 0.62, sd * 0.97, 2.1, 0.58, 0.05, 0, DK, null, false, { part: 'body' });
        K.box(-1.86, 0.6, 0, 2.1, 0.04, 1.9, 0, DK, null, false, { part: 'body' });   // (the liner's floor and its two ends: the bed graphite inside, never black)
        for (const ex of [-2.9, -0.82]) K.box(ex, 0.62, 0, 0.05, 0.58, 1.9, 0, DK, null, false, { part: 'body' });
        for (const sd of [-1, 1]) { K.bar([-2.85, 1.34, sd * 0.98], [-0.85, 1.36, sd * 0.98], 0.02, ST, { n: 5 });
          for (const x of [-2.75, -1.85, -0.95]) K.box(x, 1.16, sd * 0.982, 0.05, 0.18, 0.028, 0, ST, null, false, { part: 'body' }); }   // (the rails' posts, on the liner's top edge)
        K.box(-1.35, 0.64, -0.4, 0.6, 0.45, 0.6, 0, WOOD, null, false, { part: 'body' });
        K.box(-2.4, 0.64, 0.35, 0.55, 0.35, 0.55, 0, WOOD, null, false, { part: 'body' });
        // the tail: the light bar across the tailgate, the lamps on the bed's corners (each a part of its own, in its graphite surround), the
        // rear bumper with its step
        K.rect(-3.003, 1.08, 0, 1.3, 0.03, RED, { dir: '-x', part: 'tailgate' });
        for (const sd of [-1, 1]) K.rect(-3.003, 1.08, sd * 0.88, 0.16, 0.3, B, { dir: '-x', part: sd < 0 ? 'tailL' : 'tailR' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-3.006, 1.08, sd * 0.88, 0.1, 0.26, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        K.part('bumperR', () => K.box(-2.96, 0.56, 0, 0.16, 0.16, 1.96, 0, DK), { hinge: [[-2.9, 0.62, -0.9], [-2.9, 0.62, 0.9]] });
        // the mirrors on the doors
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.45, 1.36, sd * 1.08, { col: DK, w: 0.16, h: 0.18 }); });
        K.hinge('hood', [1.65, 1.3, -0.7], [1.65, 1.3, 0.7]);
        K.hinge('tailgate', [-2.97, 0.66, -0.8], [-2.97, 0.66, 0.8]);
        // inside (seen once a part is off): the front seats, the rear bench, the dashboard's screen
        for (const sd of [-1, 1]) K.seat(0.3, 0.76, sd * 0.45, { w: 0.55, back: 0.72 });
        K.seat(-0.4, 0.76, 0, { w: 1.6, back: 0.66 });
        K.box(1.4, 1.0, 0, 0.3, 0.22, 1.8, 0, D, null, false, { inner: true, part: 'body' });
        // ---- the bay (the inner block: seen once the hood opens or is off): the front drive unit between the wheel houses (the motor
        //      across, its end bell on the left, the reduction gear on the right), the inverter on it, the orange high-voltage cables down to
        //      the battery under the floor, the charger beside it, the coolant loop (the radiator behind the closed nose, the tank), the
        //      12 V battery, the brake servo, the strut tops, the slam panel. On Visoki: the fins, the leads, the fans, the hoses, the caps ----
        const IN = { inner: true, part: 'body' }, o = (x) => Object.assign({}, IN, x), bx = (x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || null, false, IN);
        const AL = [0.44, 0.45, 0.48], AL2 = [0.34, 0.35, 0.37], STL = [0.27, 0.28, 0.3], GR = [0.17, 0.175, 0.19], HO = [0.09, 0.09, 0.1], WHT = [0.62, 0.63, 0.6], YEL = [0.92, 0.78, 0.1], OR = K.rgb(0xf07818), hi = K.hi;
        // a flat polygon facing out (its winding turned to the side out points to)
        const fc = (pts, col, out, op) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, op); };
        // the front wheel houses: an arch over the tyre and its inner wall, y PY at its feet; up: as seen from the bay, else from the wheel
        const PY = 0.594, WZ = 0.51, WO = (y) => y > 0.7 ? 0.99 : 0.955, AR = 0.495, a0 = Math.asin((PY - 0.43) / AR);
        const arc = []; for (let i = 0; i <= 5; i++) { const a = a0 + (Math.PI - 2 * a0) * i / 5; arc.push([1.85 + AR * Math.cos(a), 0.43 + AR * Math.sin(a)]); }
        const house = (up, col, op) => { for (const sd of [-1, 1]) {
          for (let i = 0; i < 5; i++) { const [p, q] = [arc[i], arc[i + 1]], mx = (p[0] + q[0]) / 2 - 1.85, my = (p[1] + q[1]) / 2 - 0.43, k = up ? 1 : -1;
            fc([[p[0], p[1], sd * WZ], [q[0], q[1], sd * WZ], [q[0], q[1], sd * WO(q[1])], [p[0], p[1], sd * WO(p[1])]], col, [k * mx, k * my, 0], op); }
          fc(arc.map(([x, y]) => [x, y, sd * WZ]), col, [0, 0, up ? -sd : sd], op); } };
        house(true, GR, IN);
        const fx = arc[0][0], fy = 0.6 + (fx - 1.66) * 0.0193;   // the bay's floor: between the wheel houses, its whole width ahead of them (clear of the tyres)
        fc([[1.66, 0.6, -WZ], [fx, fy, -WZ], [fx, fy, WZ], [1.66, 0.6, WZ]], HO, [0, 1, 0], IN);
        fc([[fx, fy, -0.93], [2.8, 0.622, -0.9], [2.8, 0.622, 0.9], [fx, fy, 0.93]], HO, [0, 1, 0], IN);
        K.engine(2.0, 0.64, 0, { l: 0.5, w: 0.62, h: 0.3, col: AL2, cover: STL });
        K.cyl([2.0, 0.77, -0.3], [2.0, 0.77, -0.4], 0.12, AL, o({ n: hi ? 10 : 6, capA: null, capB: AL2 }));
        bx(1.98, 0.65, 0.36, 0.36, 0.24, 0.1, AL, AL2);
        bx(2.0, 0.92, 0, 0.42, 0.13, 0.5, AL);   // the inverter
        for (const z of [-0.12, 0.12]) K.bar([1.8, 0.98, z], [1.68, 0.65, z], 0.024, OR, o({ n: hi ? 5 : 3 }));   // the battery's cables
        bx(2.38, 0.635, 0.02, 0.2, 0.16, 0.34, GR, AL2);   // the charger ahead of the unit
        K.bar([2.29, 0.74, 0.1], [2.18, 0.96, 0.14], 0.018, OR, o({ n: 3 }));
        bx(2.66, 0.64, 0, 0.06, 0.3, 1.1, AL2, GR);   // the radiator
        bx(2.78, 0.95, 0, 0.08, 0.03, 1.5, DK);   // the slam panel
        K.deli('akumulator', () => { bx(2.45, 0.635, -0.42, 0.26, 0.2, 0.2, GR, [0.32, 0.33, 0.35]);   // the 12 V battery
          if (hi) { for (const dx of [-0.08, 0.08]) K.cyl([2.45 + dx, 0.835, -0.46], [2.45 + dx, 0.855, -0.46], 0.014, dx < 0 ? [0.7, 0.1, 0.08] : AL, o({ n: 5, capA: null }));
            bx(2.45, 0.835, -0.42, 0.025, 0.012, 0.21, AL); } });   // (its terminals, its strap)
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts)
        bx(2.46, 0.635, 0.44, 0.2, 0.24, 0.18, WHT);   // the coolant's tank
        K.cyl([1.68, 0.98, -0.4], [1.77, 0.98, -0.4], 0.1, GR, o({ n: hi ? 10 : 6, capA: null, r2: 0.085 }));   // the brake servo on the bulkhead
        for (const sd of [-1, 1]) K.cyl([1.93, 0.9, sd * 0.64], [1.93, 0.94, sd * 0.64], 0.065, AL2, o({ n: hi ? 8 : 6, capA: null }));   // the strut tops
        if (hi) {
          for (const z of [-0.2, -0.12, -0.04, 0.04, 0.12, 0.2]) K.box(1.97, 1.05, z, 0.3, 0.018, 0.014, 0, AL2, AL, true, IN);   // the inverter's fins
          bx(2.225, 0.94, 0, 0.03, 0.09, 0.4, GR);
          for (const x of [1.88, 1.97, 2.06]) K.bar([x, 0.97, -0.245], [x + 0.01, 0.84, -0.35], 0.014, OR, o({ n: 3 }));   // the three phase leads
          K.rect(2.38, 0.7965, 0.02, 0.09, 0.06, YEL, o({ dir: 'y' }));
          for (const z of [-0.27, 0.27]) K.cyl([2.63, 0.79, z], [2.59, 0.79, z], 0.13, HO, o({ n: 10, capA: null, capB: GR }));   // the radiator's two fans
          for (const [a, b] of [[[2.63, 0.88, 0.47], [2.55, 0.8, 0.44]], [[2.63, 0.7, -0.24], [2.24, 0.7, -0.2]], [[2.37, 0.7, 0.42], [2.16, 0.7, 0.38]]]) K.bar(a, b, 0.02, HO, o({ n: 4 }));   // the coolant's hoses
          K.cyl([2.46, 0.875, 0.44], [2.46, 0.9, 0.44], 0.032, HO, o({ n: 6, capA: null }));
          K.cyl([1.77, 0.98, -0.4], [1.88, 0.98, -0.4], 0.03, AL, o({ n: 6, capA: null })); bx(1.83, 1.005, -0.4, 0.09, 0.05, 0.07, WHT);   // the master cylinder, its bottle
          for (const sd of [-1, 1]) K.cyl([1.93, 0.94, sd * 0.64], [1.93, 0.96, sd * 0.64], 0.02, STL, o({ n: 5, capA: null }));
        }
        // ---- the underside, for the garage's view from below (the inner block; never dented, sub-range 'dno' of the body): the battery's
        //      case between the axles, a drive unit on each axle with its half shafts and lower arms, the dampers, the trays under the nose
        //      and the bed; no tank, no exhaust, no shaft. On Visoki: the case's ribs and frame, the cross-members, the high-voltage cables to both
        //      units, the brake lines, the springs, the tow bar's tube ----
        { const PAN = [0.12, 0.12, 0.13], TRAY = [0.17, 0.17, 0.185], ARM = [0.27, 0.28, 0.3], BAT = [0.38, 0.39, 0.42], BAT2 = [0.31, 0.32, 0.34], CU = [0.46, 0.33, 0.2], DN = [0, -1, 0];
          const pan = (x0, y0, w0, x1, y1, w1, col) => fc([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col, DN);   // (a strip of the floor, its half widths w0, w1, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w, at y0; its walls flare by e up to the floor)
          const tub = (x0, x1, w, y0, e, col, colB) => { const a = [[x0, y0, -w], [x1, y0, -w], [x1, y0, w], [x0, y0, w]], b = [[x0 - e, PY, -w - e], [x1 + e, PY, -w - e], [x1 + e, PY, w + e], [x0 - e, PY, w + e]];
            fc(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2]); } };
          const xF = arc[0][0], xR = arc[5][0];   // (the front wheel houses' ends; the rear ones' the same about -1.85)
          K.part('body', () => {
            pan(xF, PY, 0.95, 2.8, 0.615, 0.9, TRAY);   // under the nose
            pan(2.3, 0.59, 0.5, 2.68, 0.485, 0.55, ARM);   // the skid plate's back, up to the tray
            pan(xR, PY, WZ, xF, PY, WZ, TRAY); house(false, PAN);   // between the front wheels
            pan(-3.7 + xF, PY, 0.95, xR, PY, 0.95, PAN);   // the cab's floor
            pan(-3.7 + xR, PY, WZ, -3.7 + xF, PY, WZ, TRAY); pan(-2.88, PY, 0.94, -3.7 + xR, PY, 0.95, PAN);   // between the rear wheels, under the bed's end
            tub(-1.16, 1.16, 0.8, 0.5, 0.03, BAT2, BAT);   // the battery's case
            for (const ax of [1.85, -1.85]) {
              tub(ax - 0.12, ax + 0.32, 0.27, 0.44, 0.03, AL2, STL);   // the drive unit's foot
              for (const sd of [-1, 1]) {
                K.bar([ax, 0.5, sd * 0.27], [ax, 0.43, sd * 0.74], 0.03, STL, { n: hi ? 6 : 3 });   // the half shaft to the hub
                for (const dx of [-0.32, 0.32]) K.bar([ax + dx, 0.57, sd * 0.4], [ax + dx * 0.2, 0.33, sd * 0.73], 0.024, ARM, { n: hi ? 4 : 3 });   // the lower arm's two legs
                K.bar([ax + 0.08, 0.38, sd * 0.655], [ax + 0.08, ax > 0 ? 0.9 : 0.6, sd * 0.625], 0.026, AL2, { n: hi ? 6 : 3 }); } }   // the damper
            if (hi) {
              for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) pan(x - 0.025, 0.499, 0.74, x + 0.025, 0.499, 0.74, BAT2);   // the case's pressed ribs
              for (const sd of [-1, 1]) {
                fc([[-1.16, 0.4985, sd * 0.74], [1.16, 0.4985, sd * 0.74], [1.16, 0.4985, sd * 0.79], [-1.16, 0.4985, sd * 0.79]], AL2, DN);   // its frame
                for (const ex of [-1, 1]) K.bar([ex * 1.17, 0.55, sd * 0.1], [ex * (ex > 0 ? 1.72 : 1.52), 0.54, sd * 0.1], 0.02, OR, { n: 4 });   // the cables to both units
                K.bar([-1.3, 0.585, sd * 0.88], [1.3, 0.585, sd * 0.88], 0.006, CU, { n: 3 });   // the brake lines along the sills
                for (const ax of [1.85, -1.85]) { K.bar([ax - 0.36, 0.57, sd * 0.4], [ax + 0.36, 0.57, sd * 0.4], 0.03, ARM, { n: 4 });   // the subframe's rails
                  K.cyl([ax + 0.08, 0.46, sd * 0.65], [ax + 0.08, ax > 0 ? 0.8 : 0.592, sd * (ax > 0 ? 0.632 : 0.642)], 0.05, ICE, { n: 7, capB: null }); } }   // the springs
              for (const ax of [1.85, -1.85]) K.bar([ax - 0.36, 0.57, -0.4], [ax - 0.36, 0.57, 0.4], 0.03, ARM, { n: 4 });   // the cross-members
              K.bar([-2.8, 0.56, -0.6], [-2.8, 0.56, 0.6], 0.035, STL, { n: 6 }); tub(-2.86, -2.62, 0.05, 0.51, 0.01, STL, GR);   // the tow bar's tube and its socket
            }
          }, { sub: 'dno', noCrush: true, inner: true }); }
      },
    },
  });
})();
