/* Vehicle 'los4x4' — LOS 4x4: a long five-door 4x4 built by hand, boxy under a flat steel roof, on big tyres, set up for sliding (invented;
   no real model). Signature features: 1) the long flat roof over five doors, a full roof rack with the spare wheel and two fuel cans on
   it, 2) the snorkel up the right windscreen pillar, 3) the round lamps in the square grille's corners, the tube bull bar, 4) the tall
   tailgate with its ladder, the upright lamps on the tail's corners, 5) steel rims under narrow black flares. L 5.0 W 2.15 H 2.15 (with
   the rack), wheelbase 3.1, overhangs F 0.9 R 1.0 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'los4x4', name: 'LOS 4x4', cat: 'posebni', ord: 8, drive: 'AWD',
    desc: 'Dolg ročno grajen terenec 4x4 s petimi vrati, strešnim prtljažnikom in dihalko.',
    // (VRAN 01's AWD layer for sliding, a little heavier and longer)
    phys: { mass: 2300, a: 1.5, b: 1.6, kI: 1.35, kw: 480, redline: 6600, idle: 750, gears: [3.4, 2.25, 1.62, 1.26, 1.02, 0.86], final: 5.7, rw: 0.45, cDrag: 0.72, len: 5.0, wid: 2.15, steerMax: 0.68,
      tracK: 1.0, brakeK: 0.95, spinK: 0.45, loose: 1.2, looseDrag: 0.45, landV: 20, landK: 0.55, sway: 1.7 },
    arc: { amax: 1.66, kv: 1.9, rmin: 5.8 },
    csp: { bx: 0.15, coast: -0.045, thr: 0.02, liftP: 0.1, pwr: 0.13, out: 1.3, turn: 0.9, w: 0.95, tv: 1.5 },
    stats: { power: 10, grip: 5, weight: 1, drift: 10 },
    price: 58000, pk: 'open', field: ['los4x4'], fieldN: 5, fill: ['medved'],   // (a bigger race: 5 of its own through the field, the rest the MEDVED of its pace: 12 of its own crash into each other too much)
    // (its panes, core.js PANE, #2098 K133: the windscreen, the tailgate's window, each side's door glass (the front and the rear door's: one pane, one picture) and the long side window of the load bay; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.28, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -1, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.06, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: -0.06, lz: 1, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.73, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.73, lz: 1, k: 'QR' }],
    expect: { t100: [2.8, 3.15], vmax: [180, 194], latG: [2.04, 2.14], d100: [23.5, 25.5] },   // (measured 2.96 / 187 / 2.09 / 24.5)
    snd: { kind: 'v8', hz: 0.8, loud: 1.25 },
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 2.15, y0: 0.6, drop: ['trunk'],
      extra: {
        tailgate: { z: 1, th: 0.78, m: 14, rW: 0.42, h: 0.13, lx: -1.0, lz: 0, y: 1.35 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: 0.95, lz: -0.6, y: 0.98 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: 0.95, lz: 0.6, y: 0.98 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.74, y: 1.2 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.74, y: 1.2 },
      },
      over: { doorL: { lx: 0, y: 1.1 }, doorR: { lx: 0, y: 1.1 }, fenderL: { h: 0.16 }, fenderR: { h: 0.16 }, mirrorL: { lx: 0.32, lz: -0.92, y: 1.33 }, mirrorR: { lx: 0.32, lz: 0.92, y: 1.33 },
        hood: { lx: 0.66, y: 1.24 }, bumperF: { lx: 0.98, y: 0.5 }, bumperR: { lx: -0.98, y: 0.45 } } },
    mounts: {
      zarometi: { x: 2.392, y0: 0.98, lean: 0, zc: 0.64, yc: 0.98, s: 0.55, hosts: ['headL', 'headR'], depth: 0.03 },
      platisca: {},
      aero: { xf: 2.48, xr: -2.7, w: 0.9, yf: 0.48, yr: 0.44, ws: 1.06, canY: 0.55 },   // (no sill: the rock sliders stand there)
      hauba: { x0: 0.84, x1: 2.3, w: 0.86, rel: true },
      maska: { x: 2.392, y0: 0.9, lean: 0, yc: 0.9, w: 0.9, h: 0.36, comb: 1.4, parts: ['fenderL', 'fenderR'] },
      zmigavci: { front: { x: 2.391, y: 0.8, z: 0.66, w: 0.12, h: 0.05 }, side: { x: 2.2, y: 1.04, z: 0.92, hosts: ['fenderL', 'fenderR'] }, rear: { x: -2.702, y: 0.52, z: 0.76, part: 'bumperR' },
        mirror: { x: 0.8155, y: 1.33, z: 0.97, w: 0.07, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.48, 0.58, 0.72], nose: [2.47, 0.9], intake: [2.481, 0.58, 0.9, 0.05], roof: [0.42, 0.86], pod: [2.52, 0.64, 1.06, 0.4], foot: 0.66, feet: 0.3 },
      zadnje_luci: { x: -2.575, zc: 0.78, yc: 1.2, w: 0.08, h: 0.38, hosts: ['tailL', 'tailR'], bar: { x: -2.593, y: 1.36, w: 0.6, h: 0.03, part: 'tailgate' } },
      auspuh: { x: -2.68, y: 0.38, z: 0.56, r: 0.045, len: 0.16, part: 'body', drum: 0.52, pipe: 0.5, valve: true, hang: 0.614 },
      prtljaznik: { x: [-2.59, -2.55], w: 0.68, part: 'tailgate', face: [-2.59, 0.76, 1.32] },
      vlecne_kljuke: { f: [2.48, 0.54, 0.5], r: [-2.7, 0.52, 0.5] },
      lovilci_blata: { x: [0.95, -2.12], z: [0.72, 1.06], y: [0.62, 0.2], part: 'body' },
      streha: { x0: -2.5, x1: 0.5, xf: 0.4, xr: -1.6, part: 'body' },
      stresna_zajemalka: { x: 0.3, z: 0, part: 'body' },
      antena: { x: -2.2, z: 0.7, fin: [-1.0, 0], front: [0.3, 0.5], whip: -0.6, part: 'body' },
      zaluzije: { x0: -2.593, y0: 1.43, x1: -2.593, y1: 1.81, w: 0.58, part: 'tailgate' },
      ogledala: { x: 0.78, y: 1.33, z: 0.97, w: 0.07, h: 0.15, d: 0.1, z0: 0.92 },
      vrata: { x: [-0.16, 0.82], y: [0.68, 1.2], handle: [0.54, 1.1, 0.922, 0.12, 0.03], win: [[-0.1, 0.03], [0.6, 0.03], [0.5, 0.95], [-0.1, 0.95]], frame: [-0.12, -0.08, 0.95, 1.0], rub: 0.8, crease: [0.74, 1.02], rubSide: true,
        zadaj: { host: ['doorL', 'doorR'], x: [-1.12, -0.16], handle: [-0.44, 1.1, 0.932, 0.12, 0.03], win: [[-1.07, 0.03], [-0.2, 0.03], [-0.2, 0.95], [-1.07, 0.95]], frame: [-1.12, -1.07, 0.95, 1.0] } },
      zamasek: { x: -1.85, y: 1.06, z: 0.92, r: 0.06 },
      zavore: { s: 1 }, matice: { k: 6, r: 0.2 }, celjusti: { r: [0.12, 0.2], a: [70, 125] },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.12, 0.3], x: [[-1.9, 0.2], [0.9, 2.25]], sx: [-1.1, 0.8], dy: 0.22 },
      nalepke: { side: [[-1.06, -0.22]], y: [0.72, 1.06], hood: { x: [0.95, 2.2], z: [0.5, 0.82] } },
      soncni_pas: { x: [0.565, 0.61], w: 0.82 },
      filter_zraka: { x: 1.06, y: 0.88, z: 0.56 }, akumulator: { x: 2.09, y: 0.63, z: -0.52 },
      turbo: { x: 1.5, y: 0.74, z: 0.45, ic: [1.62, 0.8, 0.42], twin: [-0.05, 0.038] }, cip: { x: 1.5, y: 1.06, z: 0.74 },
      vzmeti: { in: 0.2, top: 0.8, seat: 0.5 }, amortizerji: { in: 0.2, top: 0.8 }, stabilizatorji: { in: 0.2, floor: 0.614 }, dim_gum: {},
    },
    // the look (KIT API v1; look units = metres: the centre of mass at x 0, the front axle at 1.5, the rear one at -1.6): one loft from the
    // tailgate to the nose, the box under the flat roof (the glass all round), the upright windscreen, the flat bonnet, the nose
    look: {
      body: { len: 5.0, wid: 2.15, wz: 0.18,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.59, 0.9, 0.62, 1.2, 0.85, 1.86, 0.01, 'b', 0.12],      // the tail's face: the tailgate
          [-2.55, 0.92, 0.6, 1.21, 0.87, 1.9, 0.016, 'r', 0.12],         // the roof's rear edge
          [0.56, 0.92, 0.6, 1.21, 0.87, 1.9, 0.016, 'gf', 0.12],         // the windscreen's top
          [0.82, 0.92, 0.6, 1.2, 0.9, 1.24, 0.012, 'b', 0.12],           // the cowl
          [2.3, 0.92, 0.62, 1.18, 0.89, 1.21, 0.012, 'b', 0.12],         // the bonnet's front edge
          [2.39, 0.89, 0.66, 1.14, 0.86, 1.17, 0.006, 'b', 0.1]],        // the nose: the square grille's panel
        eye: { x: 0.0, y: 1.66, near: 0.25, tilt: 0.06, style: 'closed' },
        decalX: 1.75, decalY: 1.215, decalS: 0.5, decalPart: 'hood',
        engine: [1.6, 1.2], crush: { x0: -2.4, x1: 0.8, z: 0.86 } },
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block: the V8's bay and the underside)
      wheels: { style: 'knob', w: 0.34, rimK: 0.52, rim: [0.8, 0.81, 0.83], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: [
        { part: 'doorL', x: [-1.12, 0.82], bands: ['side', 'window'], side: 'L', y: [0.6, 1.95] },
        { part: 'doorR', x: [-1.12, 0.82], bands: ['side', 'window'], side: 'R', y: [0.6, 1.95] },
        { part: 'fenderL', x: [0.82, 2.45], bands: ['tuck', 'side', 'window'], side: 'L', y: [-1, 1.3] },
        { part: 'fenderR', x: [0.82, 2.45], bands: ['tuck', 'side', 'window'], side: 'R', y: [-1, 1.3] },
        { part: 'quarterL', x: [-2.7, -1.12], bands: ['tuck', 'side'], side: 'L', y: [-1, 1.26] },
        { part: 'quarterR', x: [-2.7, -1.12], bands: ['tuck', 'side'], side: 'R', y: [-1, 1.26] },
        { part: 'hood', x: [0.82, 2.45], bands: ['window', 'edge', 'crown'], top: true },
      ],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], T = [0.1, 0.1, 0.11], LED = [0.95, 0.96, 1.0];
        const AL = [0.62, 0.63, 0.66], AMB = K.rgb(0xff9a1e), SEAT = [0.16, 0.16, 0.17], CAN = K.shade(S, 0.8);
        // ---- the shell: the paint, the glass all round under the flat roof; the lower edge dark ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.8 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          return P;
        }, { caps: { front: { col: DK, low: 'body', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.72, low: 'body', high: 'tailgate' } } });
        const DC = L.decal;
        // the pillars over the glass: B between the doors, C behind the rear door, D at the tail; the windscreen's header
        DC.band([[-0.2, 0], [-0.12, 0], [-0.12, 1], [-0.2, 1]], P, null, 0.008, { part: 'body' });
        DC.band([[-1.18, 0], [-1.08, 0], [-1.08, 1], [-1.18, 1]], P, null, 0.008);
        DC.band([[-2.55, 0], [-2.36, 0], [-2.36, 1], [-2.55, 1]], P, null, 0.008);
        DC.top([[0.52, -0.86], [0.56, -0.86], [0.56, 0.86], [0.52, 0.86]], P, 0.006);
        for (const x of [0.82, -0.16, -1.12]) DC.side([[x - 0.008, 0.68], [x + 0.008, 0.68], [x + 0.008, 1.2], [x - 0.008, 1.2]], DK, null, 0.008);
        DC.side([[-2.5, 0.86], [2.3, 0.86], [2.3, 0.92], [-2.5, 0.92]], S, null, 0.01);      // (a stripe along the side)
        const handles = (X) => { for (const sd of [-1, 1]) for (const x of X) K.rect(x, 1.1, sd * 0.922, 0.12, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); };
        K.deli('vrata', () => handles([0.54])); K.deli('vrata2', () => handles([-0.44]));
        // ---- the narrow black flares ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, A.r + 0.01, A.r + 0.07, sd * 0.9, sd * 1.06, DK, { n: 4 });
        // ---- the nose: the square grille, the round lamps in its corners (each a part of its own), the indicators under them ----
        K.deli('maska', () => K.grille(2.392, 0.9, 0, 0.9, 0.36, { slats: 5, slatCol: [0.28, 0.28, 0.3], frame: P, frameH: 0.02 }));
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.392, 0.98, sd * 0.64, 0.1, { ring: AL, host: sd < 0 ? 'headL' : 'headR' }); });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.391, 0.8, sd * 0.66, 0.12, 0.05, AMB); });
        // ---- the bonnet: two vents, the snorkel up the right pillar (its head over the roof's front edge) ----
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) K.rect(1.5, L.topY(1.5, sd * 0.45) + 0.005, sd * 0.45, 0.4, 0.14, DK, { dir: 'y', part: 'hood' }); }));
        K.part('body', () => {
          K.bar([1.2, 0.98, 0.97], [0.85, 1.22, 0.97], 0.06, DK, { n: 5 });
          K.bar([0.85, 1.22, 0.97], [0.62, 1.92, 0.96], 0.06, DK, { n: 5 });
          K.cyl([0.6, 1.92, 0.96], [0.78, 1.98, 0.96], 0.08, DK, { n: 6, capB: B });
        });
        // ---- the tube bull bar under the nose, the plate behind it; the mirrors ----
        K.part('bumperF', () => {
          K.box(2.42, 0.48, 0, 0.12, 0.2, 1.84, 0, DK, null, true);
          for (const sd of [-1, 1]) K.bar([2.5, 0.56, sd * 0.7], [2.5, 1.12, sd * 0.42], 0.04, T, { n: 5 });
          K.bar([2.5, 1.12, -0.42], [2.5, 1.12, 0.42], 0.04, T, { n: 5 });
          K.bar([2.5, 0.62, -0.86], [2.5, 0.62, 0.86], 0.045, T, { n: 5 });
        }, { hinge: [[2.37, 0.48, -0.9], [2.37, 0.48, 0.9]] });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.78, 1.33, sd * 0.97, { col: B, w: 0.07, h: 0.15, d: 0.1, z0: sd * 0.92, crack: 1 }); });
        // ---- the roof rack: the frame over the whole roof, the spare wheel lying flat at its rear, two fuel cans ahead of it ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.bar([-2.45, 2.06, sd * 0.8], [0.45, 2.06, sd * 0.8], 0.03, T, { n: 4 });
            for (const x of [-2.4, -1.2, 0.0, 0.42]) K.bar([x, 1.9, sd * 0.82], [x, 2.06, sd * 0.8], 0.025, T, { n: 4 });
          }
          for (const x of [-2.45, -1.6, -0.8, 0.0, 0.45]) K.bar([x, 2.06, -0.8], [x, 2.06, 0.8], 0.025, T, { n: 4 });
          K.tyre(-1.95, 2.06 + 0.15, 0, { axis: 'y', w: 0.3 });
          for (const z of [-0.3, 0.3]) K.box(-0.9, 2.07, z, 0.45, 0.32, 0.18, 0, CAN);
          const strip = () => K.rect(0.46, 2.0, 0, 1.4, 0.05, LED);
          K.deli('relijske_luci', strip, (n) => { if (n && n !== 9 && n !== 11 && n !== 12) strip(); });
        });
        // ---- the tail: the upright lamps on its corners, the bumper, the tailgate with its window and the ladder ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.591, 1.2, sd * 0.78, 0.12, 0.44, B, { dir: '-x', part: tp }); }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.594, 1.2, sd * 0.78, 0.08, 0.38, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        K.part('bumperR', () => { K.box(-2.64, 0.44, 0, 0.12, 0.16, 1.8, 0, DK, null, true);
          for (const z of [-0.42, 0.42]) K.box(-2.555, 0.545, z, 0.1, 0.05, 0.065, 0, DK, null, true); }, {   // (its two brackets, from the frame's rails)
          hinge: [[-2.6, 0.44, -0.85], [-2.6, 0.44, 0.85]] });
        K.part('tailgate', () => {
          K.rect(-2.593, 1.62, 0, 1.2, 0.42, G, { dir: '-x' });
          const ladder = () => {
            for (const sd of [-1, 1]) K.bar([-2.65, 0.75, sd * 0.32], [-2.65, 1.98, sd * 0.32], 0.02, T, { n: 4 });
            for (const y of [0.9, 1.15, 1.4, 1.65, 1.9]) K.bar([-2.65, y, -0.32], [-2.65, y, 0.32], 0.016, T, { n: 4 });
            for (const sd of [-1, 1]) for (const y of [0.95, 1.86]) K.bar([-2.65, y, sd * 0.32], [-2.585, y, sd * 0.32], 0.016, T, { n: 4 });   // (its four brackets on the tailgate)
          };
          K.deli('prtljaznik', () => K.deli('zaluzije', ladder), (n) => { if (n) K.deli('zaluzije', () => {}); });   // (the garage's lid or louvres stand in the ladder's room: without it)
        }, { hinge: [[-2.59, 0.72, -0.86], [-2.59, 1.85, -0.86]] });
        // ---- the rock sliders, the rear axle; the hinges ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-1.12, 0.56, sd * 0.96], [0.82, 0.56, sd * 0.96], 0.035, T, { n: 4 });
          K.bar([-1.6, 0.45, -0.76], [-1.6, 0.45, 0.76], 0.07, DK, { n: 5 });
        });
        K.hinge('hood', [0.84, 1.23, -0.75], [0.84, 1.23, 0.75]);
        K.hinge('doorL', [0.82, 0.66, -0.92], [0.82, 1.2, -0.92]); K.hinge('doorR', [0.82, 0.66, 0.92], [0.82, 1.2, 0.92]);
        // ---- inside: the seats, the cage's hoop ----
        for (const sd of [-1, 1]) K.seat(0.0, 0.98, sd * 0.42, { w: 0.5, l: 0.5, back: 0.74, tilt: 0.2, col: SEAT });
        K.seat(-1.0, 0.98, 0, { w: 1.3, l: 0.5, back: 0.7, tilt: 0.2, col: SEAT });
        K.cage([[[-0.55, 0.95, 0.8], [-0.55, 1.86, 0.8]], [[-0.55, 0.95, -0.8], [-0.55, 1.86, -0.8]], [[-0.55, 1.86, -0.8], [-0.55, 1.86, 0.8]]], 0.03, T, { n: 5 });
        // ---- the engine bay (the inner block: seen once the bonnet is open or off): a 90 degree V8 along the car, its two banks leaning 45
        //      degrees out of the block, the plenum in the V with a runner a cylinder, the exhaust manifolds down the outsides, the belt drive
        //      and the fan to the radiator behind the grille; the air filter's box right under the snorkel, the brake servo on the bulkhead
        //      before the driver, the battery and the washer's bottle in the nose's corners, the coolant's tank and the fuse box on the wheel
        //      tubs. Visoki (K.hi): the small parts ----
        const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), rd = (dir) => Object.assign({ dir }, IN), hi = K.hi, q = Math.SQRT1_2;
        const EB = [0.36, 0.37, 0.39], HD = [0.56, 0.57, 0.6], VC = [0.6, 0.12, 0.1], PL = [0.7, 0.71, 0.74], HOT = [0.44, 0.31, 0.25], HS = [0.08, 0.08, 0.09], ST = [0.48, 0.49, 0.52], TK = [0.86, 0.85, 0.78], RED = [0.7, 0.1, 0.08];
        const ib = (x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || null, true, IN);
        const fc = (p, o, col, op) => { const [a, b, c] = p, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);   // (a face turned toward o)
          K.face((u[1] * w[2] - u[2] * w[1]) * o[0] + (u[2] * w[0] - u[0] * w[2]) * o[1] + (u[0] * w[1] - u[1] * w[0]) * o[2] < 0 ? p.slice().reverse() : p, col, op || IN); };
        {
          const X0 = 1.2, X1 = 1.84, CX = [1.29, 1.44, 1.59, 1.74], CY = 0.7;   // (the engine's ends, its cylinders, the crank's height)
          const bp = (x, s, t, u) => [x, CY + (t + u) * q, s * (t - u) * q];     // (a bank's point at x: t up the bank's axis from the crank, u across it toward the V's middle)
          fc([[X1, 0.6, 0.15], [X1, 0.6, -0.15], [X1, 0.765, -0.165], [X1, 0.86, 0], [X1, 0.765, 0.165]], [1, 0, 0], EB);   // the block's front
          for (const s of [-1, 1]) {
            fc([[X0, 0.6, s * 0.15], [X1, 0.6, s * 0.15], [X1, 0.765, s * 0.165], [X0, 0.765, s * 0.165]], [0, 0, s], EB);    // the block's side
            const E = [[0.16, -0.075], [0.36, -0.075], [0.36, 0.075], [0.16, 0.075]];                                         // the bank with its valve cover (its foot is in the block)
            [[0, -q, s * q], [0, q, s * q], [0, q, -s * q]].forEach((o, i) => fc([bp(X1, s, ...E[i]), bp(X1, s, ...E[i + 1]), bp(X0, s, ...E[i + 1]), bp(X0, s, ...E[i])], o, i === 1 ? VC : HD));
            for (const [x, d] of [[X1, 1], [X0, -1]]) fc(E.map(e => bp(x, s, ...e)), [d, 0, 0], HD);
            for (const x of CX) { const a = bp(x, s, 0.24, -0.075), r0 = [x, 1.07, s * 0.1], r1 = bp(x, s, 0.3, 0.076), dn = (p, d) => [p[0] + d, p[1], p[2]];
              fc([dn(a, -0.026), dn(a, 0.026), [x + 0.005, 0.73, s * 0.32], [x - 0.047, 0.73, s * 0.32]], [0, q, s * q], HOT);  // the exhaust manifold: a pipe a cylinder
              fc([dn(r0, -0.03), dn(r0, 0.03), dn(r1, 0.03), dn(r1, -0.03)], [0, q, s * q], PL);                                // the intake's runner
              if (hi) { for (const d of [-0.03, 0.03]) fc([dn(r0, d), dn(r1, d), [x + d, r1[1] - 0.02, s * 0.1]], [d, 0, 0], PL);
                fc([[-0.024, -0.03], [0.024, -0.03], [0.024, 0.02], [-0.024, 0.02]].map(([k, u]) => bp(x + k, s, 0.365, u)), [0, q, s * q], HS); } }   // the coil on its plug
            K.cyl([X1 - 0.05, 0.715, s * 0.31], [X0 - 0.02, 0.7, s * 0.31], 0.036, HOT, inn(5, { capB: null }));              // the collector
            K.bar([X0 - 0.02, 0.7, s * 0.31], [1.02, 0.6, s * 0.27], 0.034, HOT, inn(5));                                       // the down pipe
            ib(1.5, 0.625, s * 0.27, 0.12, 0.05, 0.24, EB);                                                                    // the engine's mount
          }
          ib((X0 + X1) / 2, 0.98, 0, 0.56, 0.11, 0.21, PL);                                                                    // the plenum in the V
          K.cyl([X0 + 0.05, 1.04, 0], [1.1, 1.04, 0], 0.045, ST, inn(6, { capA: null }));                                      // the throttle behind it
          // the belt drive: the crank's pulley, the water pump's, the alternator, the belt round them
          K.discX(1.92, 0.7, 0, 0.08, 8, HS, 1, IN); K.discX(1.92, 0.88, 0, 0.055, 6, HD, 1, IN);
          K.cyl([1.8, 0.92, 0.2], [1.92, 0.92, 0.2], 0.06, HD, inn(6, { capA: null, capB: HS }));
          fc([[1.91, 0.62, 0], [1.91, 0.69, -0.085], [1.91, 0.93, -0.03], [1.91, 0.985, 0.2], [1.91, 0.86, 0.235]], [1, 0, 0], [0.14, 0.14, 0.15]);
          // the bulkhead; the radiator behind the grille: its core, its top tank, the fan; the panel over it
          K.rect(0.875, 0.905, 0, 1.72, 0.55, EB, rd('x')); K.rect(0.87, 0.905, 0, 1.72, 0.55, HS, rd('-x'));
          ib(2.25, 0.63, 0, 0.06, 0.43, 0.86, [0.2, 0.2, 0.21]); ib(2.25, 1.06, 0, 0.08, 0.05, 0.88, ST);
          K.discX(2.19, 0.86, 0, 0.19, 10, HS, -1, IN); K.discX(2.18, 0.86, 0, 0.055, 6, ST, -1, IN);
          for (const s of [-1, 1]) K.rect(2.25, 1.09, s * 0.63, 0.16, 0.38, EB, rd('y'));
          K.bar([1.86, 0.98, 0.02], [2.0, 1.07, -0.2], 0.026, HS, inn(4)); K.bar([2.0, 1.07, -0.2], [2.24, 1.075, -0.28], 0.026, HS, inn(4));   // the upper hose
          // the air filter's box, the snorkel's duct into it, its own to the throttle; the battery; the servo with its reservoir; the bottles, the fuse box
          K.deli('filter_zraka', () => {
            ib(1.06, 0.63, 0.56, 0.26, 0.43, 0.2, HS, [0.16, 0.16, 0.18]);
            K.bar([1.12, 1.0, 0.88], [1.08, 1.0, 0.64], 0.048, HS, inn(5)); K.bar([1.09, 1.0, 0.48], [1.11, 1.04, -0.03], 0.042, HS, inn(5));
            if (hi) for (const dx of [-0.06, 0.06]) K.rect(1.06 + dx, 1.063, 0.56, 0.02, 0.2, ST, rd('y'));                       // its clips
          }, (n) => { if (!n) return; ib(1.06, 0.63, 0.56, 0.24, 0.25, 0.18, HS, [0.16, 0.16, 0.18]); K.bar([1.12, 1.0, 0.88], [1.08, 1.0, 0.66], 0.048, HS, inn(5)); });   // (another filter: on a tray of the box's foot, the snorkel's duct to it)
          K.deli('akumulator', () => {
            ib(2.09, 0.63, -0.52, 0.2, 0.2, 0.26, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18]);
            if (!hi) return;
            for (const dz of [-0.07, 0.07]) K.rect(2.09, 0.834, -0.52 + dz, 0.04, 0.04, dz < 0 ? RED : ST, rd('y'));             // its terminals, its lead to the starter, the earth strap
            K.bar([2.09, 0.845, -0.45], [1.9, 0.66, -0.4], 0.009, HS, inn(3)); K.bar([2.09, 0.845, -0.59], [1.6, 1.0, -0.7], 0.009, RED, inn(3));
            K.rect(2.09, 0.838, -0.52, 0.025, 0.27, ST, rd('y'));                                                                 // its clamp
          }, (n) => { if (n) ib(2.09, 0.605, -0.52, 0.24, 0.025, 0.3, HS); });   // (another battery: on its tray)
          K.cyl([0.875, 0.98, -0.46], [0.99, 0.98, -0.46], 0.1, HS, inn(8, { capA: null })); ib(1.05, 0.97, -0.46, 0.13, 0.04, 0.05, ST); ib(1.05, 1.01, -0.46, 0.11, 0.07, 0.07, TK, HS);
          ib(1.5, 0.955, -0.76, 0.24, 0.13, 0.13, TK); ib(1.5, 0.955, 0.76, 0.26, 0.1, 0.14, HS, [0.2, 0.2, 0.22]);
          ib(2.12, 0.63, 0.56, 0.14, 0.24, 0.18, TK, [0.15, 0.3, 0.6]);
          if (hi) {
            for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, p = (r, d) => [2.177, 0.86 + r * Math.cos(a + d), r * Math.sin(a + d)]; fc([p(0.05, 0), p(0.175, -0.16), p(0.175, 0.2)], [-1, 0, 0], ST); }   // the fan's blades
            for (const s of [-1, 1]) for (let i = 0; i < 4; i++) K.rect(2.219, 0.7 + i * 0.1, s * 0.31, 0.2, 0.012, ST, rd('-x'));   // the core's fins beside the fan
            K.cyl([2.25, 1.105, 0.25], [2.25, 1.13, 0.25], 0.03, HS, inn(6, { capA: null }));                                     // the radiator's cap
            K.cyl(bp(1.36, -1, 0.355, 0.045), bp(1.36, -1, 0.39, 0.045), 0.028, HS, inn(6, { capA: null }));                     // the oil filler's cap
            K.bar([1.8, 0.7, 0.18], [1.83, 1.05, 0.36], 0.007, [0.9, 0.78, 0.1], inn(3));                                          // the dipstick
            for (const s of [-1, 1]) K.bar(bp(X1 - 0.03, s, 0.372, -0.045), bp(X0 + 0.03, s, 0.372, -0.045), 0.009, HS, inn(3));   // the coils' loom
            K.bar([1.42, 0.98, 0.7], [1.2, 1.05, 0.32], 0.012, HS, inn(3)); K.bar([1.2, 1.05, 0.32], [1.22, 1.0, 0.25], 0.012, HS, inn(3));   // the loom to the fuse box
            K.bar([1.6, 1.04, -0.72], [2.24, 1.08, -0.38], 0.011, HS, inn(3));                                                       // the coolant tank's hose
            ib(1.5, 1.085, -0.76, 0.05, 0.02, 0.05, HS); ib(2.12, 0.87, 0.56, 0.05, 0.02, 0.05, HS);
            for (const x of [1.36, 1.52, 1.68]) K.rect(x, 1.092, 0, 0.03, 0.19, ST, rd('y'));                                      // the plenum's ribs
          }
        }
        // ---- the underside (the garage's view from below): the floor's plates, the ladder frame with its cross members, the skid plate, the
        //      sump, the gearbox and the transfer case, a prop shaft to each live axle (their differentials right of the middle), the arms and
        //      the coil springs, the track rod, the exhaust down the left, the tank behind the rear axle ----
        K.part('body', () => { const o = {}, dn = (x0, x1, y0, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], [0, -1, 0], col, o);   // (a plate seen from below, from x0 to x1)
          const PAN = [0.15, 0.15, 0.16], FR = [0.27, 0.27, 0.29], AX = [0.34, 0.34, 0.36], ALU = [0.52, 0.53, 0.56], EX = [0.5, 0.46, 0.42], SPR = K.shade(S, 0.75), bx = (x, y, z, l, h, w, col) => K.box(x, y, z, l, h, w, 0, col, null, false);
          dn(-2.585, -2.13, 0.624, 0.614, -0.83, 0.83, PAN); dn(-2.13, -1.07, 0.614, 0.614, -0.665, 0.665, PAN); dn(-1.07, 0.97, 0.614, 0.614, -0.85, 0.85, PAN);
          dn(0.97, 2.03, 0.614, 0.614, -0.665, 0.665, PAN); dn(2.03, 2.38, 0.614, 0.655, -0.82, 0.82, PAN);
          for (const s of [-1, 1]) { const z0 = s * 0.385, z1 = s * 0.455;
            dn(-2.56, 2.35, 0.54, 0.54, z0, z1, FR);                                                                             // the frame's rail: its bottom, its sides
            for (const [z, d] of [[z0, -s], [z1, s]]) fc([[-2.56, 0.54, z], [2.35, 0.54, z], [2.35, 0.62, z], [-2.56, 0.62, z]], [0, 0, d], FR, o);
            K.bar([1.46, 0.41, s * 0.42], [0.72, 0.55, s * 0.42], 0.026, AX, { n: 4 }); K.bar([-1.56, 0.41, s * 0.42], [-0.72, 0.55, s * 0.42], 0.026, AX, { n: 4 });   // the arms
            for (const x of [1.5, -1.6]) K.bar([x, 0.49, s * 0.54], [x, 0.616, s * 0.54], 0.055, SPR, { n: 6 }); }                 // the coil springs
          for (const x of [2.14, 0.66, -0.72, -1.82, -2.45]) { dn(x - 0.045, x + 0.045, 0.555, 0.555, -0.385, 0.385, FR);
            for (const d of [-1, 1]) fc([[x + d * 0.045, 0.555, -0.385], [x + d * 0.045, 0.555, 0.385], [x + d * 0.045, 0.615, 0.385], [x + d * 0.045, 0.615, -0.385]], [d, 0, 0], FR, o); }
          dn(1.94, 2.35, 0.43, 0.535, -0.38, 0.38, ALU); for (const s of [-1, 1]) fc([[1.94, 0.43, s * 0.38], [2.35, 0.535, s * 0.38], [1.94, 0.54, s * 0.38]], [0, 0, s], ALU, o); fc([[1.94, 0.43, -0.38], [1.94, 0.43, 0.38], [1.94, 0.54, 0.38], [1.94, 0.54, -0.38]], [-1, 0, 0], FR, o);   // the skid plate
          K.bar([1.5, 0.45, -0.74], [1.5, 0.45, 0.74], 0.062, AX, { n: 6 });                                                     // the front axle (the rear one is the shell's)
          K.bar([1.67, 0.4, -0.53], [1.67, 0.4, 0.53], 0.018, ST, { n: 4 }); for (const s of [-1, 1]) K.bar([1.68, 0.4, s * 0.52], [1.5, 0.44, s * 0.68], 0.022, ST, { n: 4 });   // the track rod, its arms to the axle (inboard: clear of the tyres at full lock)
          for (const [x, d] of [[1.5, 1], [-1.6, -1]]) { K.cyl([x - d * 0.09, 0.45, 0.18], [x + d * 0.11, 0.45, 0.18], 0.13, AX, { n: 8, r2: 0.09 });   // the differential: its housing, its pinion's nose
            K.bar([x - d * 0.24, 0.47, 0.18], [x - d * 0.09, 0.45, 0.18], 0.045, AX, { n: 6, r2: 0.08 }); }
          bx(1.4, 0.53, 0, 0.44, 0.09, 0.26, EB); bx(1.78, 0.45, 0, 0.24, 0.17, 0.26, EB);                                     // the sump over the axle, its deep end ahead of it
          K.cyl([1.17, 0.6, 0], [0.93, 0.53, 0], 0.16, ALU, { n: 8, r2: 0.09 }); K.bar([0.93, 0.53, 0], [0.4, 0.53, 0], 0.08, ALU, { n: 8 }); bx(0.24, 0.42, 0.08, 0.36, 0.2, 0.34, ALU);       // the gearbox, the transfer case
          K.bar([0.42, 0.5, 0.18], [1.26, 0.47, 0.18], 0.032, ST, { n: 6 }); K.bar([0.06, 0.5, 0.18], [-1.36, 0.47, 0.18], 0.036, ST, { n: 6 });   // the prop shafts
          K.bar([1.03, 0.61, -0.27], [0.86, 0.5, -0.27], 0.032, EX, { n: 5 }); K.bar([1.03, 0.61, 0.27], [0.99, 0.405, 0.24], 0.032, EX, { n: 5 }); K.bar([0.99, 0.405, 0.24], [0.94, 0.405, -0.1], 0.032, EX, { n: 5 }); K.bar([0.94, 0.405, -0.1], [0.84, 0.5, -0.27], 0.032, EX, { n: 5 });   // the exhaust: the two down pipes into one (the right one under the gearbox), the silencer, over the axle, out at the left
          K.bar([0.88, 0.5, -0.27], [-0.02, 0.5, -0.27], 0.036, EX, { n: 5 }); K.cyl([0, 0.5, -0.25], [-0.62, 0.5, -0.25], 0.085, EX, { n: 8 });
          K.bar([-0.6, 0.5, -0.27], [-1.4, 0.565, -0.27], 0.03, EX, { n: 5 }); K.bar([-1.4, 0.565, -0.27], [-1.9, 0.52, -0.3], 0.03, EX, { n: 5 }); K.cyl([-1.9, 0.52, -0.3], [-2.5, 0.48, -0.56], 0.03, EX, { n: 5, capA: null, capB: B });
          bx(-2.14, 0.43, 0.1, 0.46, 0.185, 0.54, HS);                                                                            // the tank
          if (hi) {
            for (const x of [-2.26, -2.02]) { dn(x - 0.02, x + 0.02, 0.424, 0.424, -0.175, 0.375, ST); fc([[x - 0.02, 0.424, 0.375], [x + 0.02, 0.424, 0.375], [x + 0.02, 0.6, 0.375], [x - 0.02, 0.6, 0.375]], [0, 0, 1], ST, o); }   // its straps
            for (const x of [0.46, 1.23, 0.02, -1.33]) K.bar([x - 0.03, 0.49 - (Math.abs(x - 0.24) > 0.5 ? 0.02 : 0), 0.18], [x + 0.03, 0.49 - (Math.abs(x - 0.24) > 0.5 ? 0.02 : 0), 0.18], 0.05, AX, { n: 6 });   // the shafts' joints
            for (const s of [-1, 1]) { K.bar([1.6, 0.42, s * 0.5], [1.68, 0.616, s * 0.44], 0.022, RED, { n: 4 }); K.bar([-1.7, 0.42, s * 0.52], [-1.78, 0.616, s * 0.46], 0.022, RED, { n: 4 }); }   // the dampers
            for (const y of [0.52, 0.56, 0.6]) for (const [x, s] of [[1.5, -1], [1.5, 1], [-1.6, -1], [-1.6, 1]]) K.rect(x, y, s * 0.596, 0.1, 0.012, HS, { dir: s < 0 ? '-z' : 'z' });   // the springs' coils
            for (const z of [-0.2, 0, 0.2]) dn(2.02, 2.3, 0.447, 0.519, z - 0.03, z + 0.03, HS);                                 // the skid plate's slots
          }
        }, { inner: true, sub: 'dno', noCrush: true });
        // ---- the elements with nothing stock of their own ----
        for (const id of ['auspuh', 'aero', 'vlecne_kljuke', 'lovilci_blata', 'streha', 'stresna_zajemalka', 'zamasek', 'crte', 'nalepke', 'soncni_pas', 'celjusti',
          'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
        K.part('body', () => K.deli('antena', () => {}));
      },
    },
  });
})();
