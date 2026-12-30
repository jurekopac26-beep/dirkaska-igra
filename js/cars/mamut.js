/* Vehicle 'mamut' — MAMUT: a monster truck with a closed boxy off-roader shell on a tube chassis (invented; no real model). Signature
   features: 1) a tall closed box shell with glass all round, lifted high on the tube chassis, 2) four round lamps in a square chrome nose,
   3) a lamp bar on the roof's front edge, a tube bull bar on the front bumper, 4) a broad stripe along the sides, a rear hatch with its
   window, 5) gold rims in huge flotation tyres. L 5.00 W 3.20 H 3.20, wheelbase 3.40 (m). (GOLJAT's chassis and physics.) */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'mamut', name: 'MAMUT', cat: 'posebni', ord: 5, drive: 'AWD',
    desc: 'Pošastni tovornjak: zaprta škatlasta lupina terenca na cevni šasiji in ogromna kolesa.',
    phys: { mass: 4700, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.4, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.6 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 260000, pk: 'open', field: ['mamut'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (as GOLJAT's: 7 of its own through the field)
    // (its panes, core.js PANE, #2098 K133: the cab's windscreen high over the wheels, the tailgate's window, each door's glass and the long side window behind it; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.27, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -1, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.02, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.02, lz: 1, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.54, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.54, lz: 1, k: 'QR' }],
    expect: { t100: [4.4, 4.9], vmax: [151, 161], latG: [1.89, 1.99], d100: [28.5, 31.5] },   // (measured 4.64 / 156 / 1.94 / 30.0)
    snd: { kind: 'v8s', hz: 0.78, loud: 1.4 },
    partNames: { tailgate: 'rear hatch', headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.2, y0: 1.2,
      extra: {
        hood: { lx: 0.66, f: 0.5 },
        doorL: { lx: 0.16, lz: -0.71, f: 0.385 },
        doorR: { lx: 0.16, lz: 0.71, f: 0.385 },
        bumperF: {},
        bumperR: {},
        tailgate: { z: 1, th: 0.7, m: 12, rW: 0.4, h: 0.3, lx: -0.99, lz: 0, f: 0.37, y: 2.3 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: -0.49, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: 0.49, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.55, y: 1.98, on: 'tailgate' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.55, y: 1.98, on: 'tailgate' },
      },
    },
    // the places of the garage's parts (docs/deli.md). None for aero (the bumper's foot is 1.3 m up on the open tube chassis, the front
    // tyres reach past it and steer through any lip's or skirt's room) and for lovilci_blata (the tyres stand out past the sides under
    // the flares, the rear ones reach the tail: no room behind them)
    mounts: {
      platisca: {}, barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {}, dim_gum: {},
      // the nose: the lamps in their black frames, the grille's face, the indicators; the rally lamps on the front bumper round the bull bar
      zarometi: { x: 2.465, y0: 1.84, lean: 0, zc: 0.78, yc: 1.84, s: 0.9, hosts: ['headL', 'headR'], shape: [[-0.28, -0.13], [0.28, -0.13], [0.28, 0.13], [-0.28, 0.13]], bulge: 0, ringW: 0.008 },
      maska: { x: 2.462, y0: 1.84, lean: 0, yc: 1.84, w: 0.88, h: 0.36, comb: 2 },
      zmigavci: { front: { x: 2.463, y: 1.62, z: 0.78, w: 0.36, h: 0.06, part: 'body' }, side: { x: 2.2, y: 1.8, z: 1.145, host: 'body' }, rear: { x: -2.55, y: 1.43, z: 0.8, part: 'bumperR' } },
      relijske_luci: { bumper: [2.514, 1.43, 0.45], nose: [2.425, 1.84], foot: 1.56, intake: [2.52, 1.455, 1.2, 0.05], roof: [0.3, 0.6], pod: [2.476, 1.62, 2.08, 0.5], part: 'bumperF' },
      hauba: { x0: 0.98, x1: 2.44, w: 0.9, rel: true },
      vlecne_kljuke: { f: [2.52, 1.43, 0.75], r: [-2.55, 1.43, 0.5] },
      // the tail: the lamps in the place of the stock ones, the upright hatch, the pipes under the body
      zadnje_luci: { x: -2.47, zc: 0.88, yc: 1.98, w: 0.14, h: 0.3, s: 1.4, shape: [[-0.1, -0.25], [0.1, -0.25], [0.1, 0.25], [-0.1, 0.25]], hosts: ['tailL', 'tailR'], bar: { x: -2.487, y: 2.13, w: 0.75, part: 'tailgate' } },
      auspuh: { x: -2.46, y: 1.22, z: 0.34, r: 0.042, len: 0.16, drum: 1.22, drumX: -2.285, valve: true, pipe: 1.3, pipeX: -1.0, part: 'body' },
      prtljaznik: { face: [-2.48, 1.64, 2.34], x: [-2.48, -2.48], w: 0.76, part: 'tailgate' },
      zaluzije: { x0: -2.487, y0: 2.36, x1: -2.487, y1: 2.84, w: 0.7, part: 'tailgate' },
      // the flat roof behind the lamp bar
      krilo: { x: -2.3, w: 0.95, part: 'body', s: 1.4 },
      streha: { x0: -2.35, x1: 0.18, xf: 0.15, xr: -1.4, part: 'body' },
      stresna_zajemalka: { x: 0.12, z: 0, part: 'body' },
      antena: { x: -2.0, z: 0.6, fin: [-2.0, 0], front: [0.1, 0.7], part: 'body' },
      // the sides: the doors, the mirrors on the pillars ahead of their glass (none stock)
      ogledala: { x: 0.85, y: 2.4, z: 1.25, w: 0.07, h: 0.13, d: 0.17, z0: 1.14 },
      vrata: { x: [-0.27, 0.938], y: [1.39, 2.2], handle: [-0.12, 2.24, 1.145, 0.18, 0.04], win: [[-0.22, 0.04], [0.41, 0.04], [0.41, 0.94], [-0.22, 0.94]], rub: 1.55, rubSide: true, crease: [1.5, 1.6], netIn: 0.003 },
      zamasek: { x: -0.6, y: 1.72, z: 1.13, r: 0.045 },
      // the stripes and the decals (beside the bonnet's scoop, on the doors under the broad stripe), the sun strip
      crte: { z: [0.47, 0.67], x: [[0.97, 2.44], [-2.35, 0.2]], dy: 0.8 },
      nalepke: { side: [[-0.26, 0.3], [0.32, 0.92], [-0.8, -0.34]], y: [1.42, 1.8], hood: { x: [1.0, 2.4], z: [0.5, 0.85] }, roof: { x: [-2.2, 0.15] } },
      soncni_pas: { x: [0.43, 0.53] },
      // the wheels, and under the bonnet and the body (js/deli/skriti.js)
      zavore: { s: 1 }, matice: { k: 8, r: 0.24 }, celjusti: { r: [0.15, 0.28], a: [70, 125] },
      filter_zraka: { x: 1.65, y: 1.933, z: 0 }, akumulator: { x: 1.72, y: 1.78, z: -0.8 }, turbo: { x: 2.262, y: 1.8, z: -0.5 }, cip: { x: 0.98, y: 2.0, z: 0.3 },
      vzmeti: { in: 0.71, top: 1.75, seat: [0.88, 0.92] }, amortizerji: { in: 0.63, top: 1.75 }, stabilizatorji: { in: 0.6, floor: 1.08 },
    },
    // the look (KIT API v1; look units = metres): one loft from the rear hatch to the nose, the box under the flat roof (glass all round),
    // the bonnet, the square nose; under it GOLJAT's tube chassis (rails, axles, links, four coil-overs a side), the cage, the driver
    look: {
      body: { len: 5, wid: 3.2, roofY: 3.1,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.48, 1.1, 1.3, 2.3, 0.96, 2.96, 0.06, 'r', 0.08],     // the tail's face: the hatch
          [-2.4, 1.13, 1.3, 2.34, 1.0, 3.04, 0.07, 'r', 0.08],           // the roof's rear edge
          [0.42, 1.14, 1.3, 2.35, 1.0, 3.06, 0.06, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [0.95, 1.15, 1.3, 2.21, 1.0, 2.24, 0.03, 'b', 0.08],           // the cowl: the bonnet from here
          [1.72, 1.15, 1.3, 2.18, 0.99, 2.21, 0.04, 'b', 0.08],
          [2.365, 1.14, 1.31, 2.13, 0.98, 2.16, 0.03, 'b', 0.08],
          [2.46, 1.11, 1.33, 2.09, 0.96, 2.11, 0.02, 'b', 0.08]],        // the nose: the square chrome face
        eye: { x: 0.16, y: 2.86, near: 0.25, tilt: 0.1, style: 'closed' },
        engine: [1.72, 2.3], crush: { x0: -2.3, x1: 0.5, z: 0.98 } },
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.8, 0.62, 0.26] },
      regions: 'none',
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the engine bay and the underside in the inner block: the outer shell is the same in both builds)
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62),
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4), LED = [0.95, 0.96, 1.0];
        // ---- the shell: glass all round under the roof, the windscreen; the doors and the bonnet by the loft's own regions, the hatch
        //      the rear cap's upper part ----
        // (the front arches wider and the tubs' inner walls further in than the kit's: the front tyres clear of both at full lock, 0.6 rad)
        const AF = { x: K.fx, r: 0.995, y: 0.79 }, wz = K.body.wz; K.body.wz = wz + 0.25;
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (k === 1 && (e === 2 || e === 6)) return G;
          return P;
        }, { caps: { front: { col: CH, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: P, cut: 1.62, low: 'body', high: 'tailgate' } }, floor: false, arches: [AF, { x: K.rx }],
          regions: [{ part: 'doorL', x: [-0.3, 0.95], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [-0.3, 0.95], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [0.95, 2.7], bands: ['edge', 'crown'], top: true }] });
        K.body.wz = wz;
        const DC = L.decal;
        // the garage's parts: in place of the stock pieces (these skip them, drawn below) or where there are none (K.deli)
        const vr = K.deli('vrata', () => {}), zl = K.deli('zadnje_luci', () => {}), zr = K.deli('zarometi', () => {}), ax = K.deli('auspuh', () => {});
        K.part('body', () => { for (const id of ['krilo', 'vlecne_kljuke', 'streha', 'stresna_zajemalka', 'antena', 'zaluzije', 'prtljaznik', 'ogledala', 'crte', 'nalepke', 'soncni_pas',
          'zamasek', 'celjusti', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); });
        // the pillars over the glass (B behind the door, C, D at the tail), the broad stripe along the sides (under the windows), its thin
        // line under it; the doors' shut lines and handles
        for (const [x0, x1] of [[-0.32, -0.22], [-1.36, -1.26], [-2.4, -2.22]]) DC.band([[x0, 0], [x1, 0], [x1, 1], [x0, 1]], P);
        DC.side([[-2.44, 1.95], [2.44, 1.95], [2.44, 2.13], [-2.44, 2.13]], S);
        DC.side([[-2.44, 1.86], [2.44, 1.86], [2.44, 1.9], [-2.44, 1.9]], S);
        const wC = (x) => L.prop(x, 'w');
        const face = (sd, poly, col, lift, o) => { const pts = poly.map(p => [p[0], p[1], sd * (wC(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          face(sd, [[0.938, 1.52], [0.958, 1.52], [0.958, 2.3], [0.938, 2.3]], LINE, 0.014, { host: dr });
          face(sd, [[-0.29, 1.39], [-0.27, 1.39], [-0.27, 2.33], [-0.29, 2.33]], LINE, 0.014, { host: dr });
          if (!vr) K.rect(-0.12, 2.24, sd * 1.157, 0.18, 0.04, B, { dir: f, host: dr });
          K.hinge(dr, [0.94, 1.42, sd * 1.15], [0.94, 2.3, sd * 1.15]);
        }
        K.hinge('hood', [0.97, 2.26, -0.9], [0.97, 2.26, 0.9]);
        K.hinge('tailgate', [-2.47, 2.92, -0.9], [-2.47, 2.92, 0.9]);
        // ---- the hatch: its window, the handle; the tail lamps upright on its corners (their black surrounds on it) ----
        K.rect(-2.487, 2.6, 0, 1.4, 0.48, G, { dir: '-x', part: 'tailgate' });
        K.rect(-2.487, 2.0, 0, 0.3, 0.05, B, { dir: '-x', part: 'tailgate' });
        if (!zl) for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.488, 1.98, sd * 0.88, 0.2, 0.5, B, { dir: '-x', host: tp }); K.tailLamp(-2.49, 1.98, sd * 0.88, 0.16, 0.44, { host: tp }); }
        // ---- the nose: four round lamps (two a side in their chrome frames: the lamps' parts), the grille between them, the indicators;
        //      the chrome bumpers, the tube bull bar on the front one; the lamp bar on the roof's front edge ----
        K.part('body', () => {
          K.deli('maska', () => K.grille(2.462, 1.84, 0, 0.84, 0.36, { slats: 5, frame: CH, frameH: 0.03, slatCol: [0.42, 0.43, 0.46] }));
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.463, 1.62, sd * 0.78, 0.36, 0.06, K.rgb(0xff9a1e)); });
        });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
          K.rect(2.463, 1.84, sd * 0.78, 0.6, 0.3, B, { host: hp });
          if (!zr) for (const z of [0.63, 0.93]) K.headLamp(2.47, 1.84, sd * z, 0.105, { host: hp }); }
        K.part('bumperF', () => {
          { const A = 2.45, E = 2.53, T = 1.56, ring = (s) => [[A, 1.3, 0.74 * s], [E, 1.3, 0.74 * s], [E, T, 1.13 * s], [A, T, 1.13 * s]], R = ring(1), Q = ring(-1);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.face([Q[i], Q[j], R[j], R[i]], CH); } K.face([R[0], R[1], R[2], R[3]], CH); K.face([Q[3], Q[2], Q[1], Q[0]], CH); }   // (its ends slant in downwards: clear of the steered tyres);
          for (const sd of [-1, 1]) { K.bar([2.52, 1.56, sd * 0.62], [2.6, 2.0, sd * 0.55], 0.045, CH, { n: 5 }); K.bar([2.52, 1.4, sd * 0.3], [2.6, 2.0, sd * 0.3], 0.04, CH, { n: 5 }); }
          K.bar([2.6, 2.0, -0.55], [2.6, 2.0, 0.55], 0.045, CH, { n: 5 });
        }, { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        K.part('bumperR', () => K.box(-2.515, 1.3, 0, 0.07, 0.26, 2.26, 0, CH), { hinge: [[-2.48, 1.4, -1.0], [-2.48, 1.4, 1.0]] });
        K.part('body', () => K.deli('relijske_luci', () => {
          K.box(0.3, 3.06, 0, 0.16, 0.12, 1.7, 0, D);
          for (let i = 0; i < 5; i++) K.rect(0.381, 3.12, -0.68 + i * 0.34, 0.24, 0.08, LED, { dir: 'x' });
          for (const sd of [-1, 1]) K.bar([0.3, 3.06, sd * 0.85], [0.35, 3.0, sd * 0.95], 0.025, D, { n: 4 });
        }));
        K.part('hood', () => K.deli('hauba', () => {                                                   // (a low flat scoop on the bonnet, of the bonnet: it goes with it)
          K.box(1.7, 2.18, 0, 0.7, 0.08, 0.9, 0, K.shade(P, 0.85));
          K.rect(2.052, 2.22, 0, 0.82, 0.05, B, { dir: 'x' });
        }));
        // ---- the flares over all four wheels ----
        K.part('body', () => { for (const sd of [-1, 1]) {
          K.flare(AF.x, AF.r, 1.11, sd * 1.07, sd * 1.25, FLR, { y: AF.y, a0: 0.82, a1: Math.PI - 0.75, n: 4 });   // (the front ones along the wider arch)
          K.flare(K.rx, 0.92, 1.03, sd * 1.07, sd * 1.25, FLR, { a0: 0.75, a1: Math.PI - 0.75, n: 5 }); } });
        // ---- the tube chassis (GOLJAT's): rails, cross tubes, the axles with their differentials, the links, the drive line; two coil-over
        //      shocks a wheel ----
        K.part('body', () => {
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          // (the floor under the cab and the tail and the bay: the loft's own (floor: false) would run across the front wheels; this one narrows between them: clear of the tyres at full lock)
          const up = (x0, w0, x1, w1, o) => K.face([[x0, 1.33, w0], [x1, 1.33, w1], [x1, 1.33, -w1], [x0, 1.33, -w0]], K.lining, o);
          K.inner(() => { up(-2.48, 1.0, 0.42, 1.035); up(0.42, 1.035, 0.95, 0.86); up(0.95, 0.86, 1.34, 0.33); up(1.34, 0.33, 2.1, 0.33); up(2.1, 0.33, 2.46, 0.72); });
          // (a shelf over the tyre under the garage's turbo: nothing under it since the floor narrows)
          { const shelf = (x0, x1, z0, z1, y) => K.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], K.lining, { inner: true }); shelf(2.16, 2.33, -0.62, -0.43, 1.795); }
          // (the rails: wide under the cab and the tail, ahead of the cab in and up between the front coils: clear of the tyres at full lock, 0.6 rad)
          for (const sd of [-1, 1]) {
            K.sweep([[0.04, 0.04], [-0.04, 0.04], [-0.04, -0.04], [0.04, -0.04]], [[-2.4, 1.08, sd * 0.5], [1.02, 1.08, sd * 0.5], [1.26, 1.22, sd * 0.21], [2.4, 1.22, sd * 0.21]], CHS, { capA: false, capB: false });   // (its ends in the end tubes)
            bar([-2.4, 1.08, sd * 0.5], [-2.44, 1.3, sd * 0.42], 0.045, CHS, 3);
          }
          bar([-2.4, 1.08, -0.54], [-2.4, 1.08, 0.54], 0.05); bar([2.4, 1.23, -0.42], [2.4, 1.23, 0.42], 0.05, CHS, 3); bar([K.fx, 1.29, -0.51], [K.fx, 1.29, 0.51], 0.032, CHS, 3);   // (the end tubes; the front towers' cross tube, on the rails between the coils)
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1;
            K.cyl([X, 0.84, -0.74], [X, 0.84, 0.74], X > 0 ? 0.05 : 0.08, D, { n: 5, capA: null, capB: null });     // the axle (its ends in the wheels: their inner faces at 0.69)
            K.cyl([X - 0.2, 0.84, 0.12], [X + 0.2, 0.84, 0.12], 0.22, [0.3, 0.3, 0.32], { n: 4 });
            for (const sd of [-1, 1]) {
              if (X > 0) bar([X - 0.04, 0.78, sd * 0.37], [0.82, 1.05, sd * 0.1], 0.04, CHS, 3); else bar([X + 0.04, 0.78, sd * 0.41], [X + 0.95, 1.02, sd * 0.465], 0.04);   // (the front ones run in to the gearbox: clear of the tyres at full lock, 0.6 rad)
            }
          }
          K.box(0.6, 0.93, 0, 0.7, 0.29, 0.4, 0, D, null, true);                                             // the gearbox (over the front shaft)
          bar([0.0, 0.87, 0.12], [1.52, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53], 3); bar([-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53], 3);
          const coil = (A, Bp, t0, t1, rs, n, rb) => { const at = (t) => [0, 1, 2].map(i => A[i] + (Bp[i] - A[i]) * t); if (rb) K.inner(() => K.bar(A, Bp, rb, CH, { n: 3 })); K.bar(at(t0), at(t1), rs, S, { n }); };
          // (the coils' feet stand on perches welded to the axle; the front pairs close together and inboard, leaning out to the tower: clear of the tyres at full lock)
          for (const sd of [-1, 1]) {
            K.box(K.fx, 0.9, sd * 0.305, 0.38, 0.1, 0.16, 0, CHS, null, true); K.box(K.rx, 0.83, sd * 0.56, 0.64, 0.07, 0.16, 0, CHS, null, true);
            for (const dx of [-0.115, 0.115]) coil([K.fx + dx, 1.0, sd * 0.312], [K.fx + dx, 1.95, sd * 0.575], 0, 0.3, 0.085, 5, 0.04);
            for (const dx of [-0.24, 0.24]) coil([K.rx + dx, 0.9, sd * 0.56], [K.rx + dx * 1.3, 1.95, sd * 0.44], 0, 0.41, 0.11, 5);   // (the rear ones up to the floor)
            K.inner(() => {   // (the front towers behind the tubs' walls, as the shocks' bodies: out of sight while the truck is whole)
              bar([K.fx - 0.2, 1.95, sd * 0.575], [K.fx + 0.2, 1.95, sd * 0.575], 0.045, CHS, 3); bar([K.fx, 1.29, sd * 0.5], [K.fx, 1.95, sd * 0.55], 0.032, CHS, 3);   // (the front tower: a tube over the pair, its post on the cross tube)
            });
          }
        });
        // ---- inside (through the glass): the cage, the seat, the helmeted driver; the dashboard; the engine and the radiator under the
        //      bonnet ----
        K.cage([[[-0.22, 1.34, -0.86], [-0.22, 2.96, -0.8]], [[-0.22, 1.34, 0.86], [-0.22, 2.96, 0.8]], [[-0.22, 2.96, -0.8], [-0.22, 2.96, 0.8]],
          [[0.82, 2.2, -0.88], [0.45, 2.96, -0.82]], [[0.82, 2.2, 0.88], [0.45, 2.96, 0.82]], [[-0.22, 2.96, -0.8], [0.45, 2.96, -0.82]], [[-0.22, 2.96, 0.8], [0.45, 2.96, 0.82]]],
        0.035, CHS, { n: 4, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.inner(() => K.part('body', () => { K.box(0.0, 1.33, 0, 0.42, 0.69, 0.42, 0, D); K.box(0.8, 1.95, 0, 0.28, 0.29, 1.9, 0, SEAT); }));
        K.seat(0.0, 2.14, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = 0.08, hy = 2.82, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, HC, HC);
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.24, 0.19, 0.11), tr(2.66, 0.23, 0.13)], SU, SU, SU);
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.6, sd * 0.24], [0.5, 2.36, sd * 0.2], 0.05, SU, { n: 4 });
        }, { noCrush: true, noDent: true });
        // ---- the underside (seen from below, or once a part is off): the inner block, so nothing of it is drawn while the truck is whole. The
        //      floor sheets between the wheel tubs, the skid plate under the engine, the transfer case, the middle cross tubes and the
        //      four-links' upper links, the differentials' covers, a brake disc and caliper on each pinion with its line, a tie rod on each
        //      axle, the fuel tank under the cab between the two mufflers, the exhaust pipes back to the tail. Visoki: the floor's ribs, the
        //      skid plate's slots, the tank's straps, the fuel line, the shafts' slip joints, the steering rams, the limit straps ----
        K.part('body', () => {
          const PAN = [0.15, 0.15, 0.16], RIB = [0.21, 0.21, 0.22], ST = [0.5, 0.5, 0.53], AL = [0.6, 0.61, 0.64], RED = [0.72, 0.1, 0.08], YEL = [0.85, 0.68, 0.1], FU = [0.24, 0.34, 0.6], EX = [0.46, 0.44, 0.42];
          const down = (x0, x1, z0, z1, y, col) => K.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);   // (a flat piece facing the road)
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
          down(-0.9, 0.86, -1.04, 1.04, 1.325, PAN); K.face([[0.86, 1.325, -0.62], [1.34, 1.325, -0.33], [1.34, 1.325, 0.33], [0.86, 1.325, 0.62]], B); down(1.34, 2.1, -0.33, 0.33, 1.325, B); K.face([[2.1, 1.325, -0.33], [2.44, 1.325, -0.62], [2.44, 1.325, 0.62], [2.1, 1.325, 0.33]], B); down(-2.44, -0.9, -0.62, 0.62, 1.325, PAN);
          down(0.82, 2.4, -0.2, 0.2, 1.13, AL);                                               // the skid plate: on the middle cross tube, its lip up to the front one
          K.face([[2.4, 1.13, -0.2], [2.47, 1.23, -0.2], [2.47, 1.23, 0.2], [2.4, 1.13, 0.2]], AL);
          K.box(0.04, 0.8, 0.12, 0.46, 0.38, 0.26, 0, D);                                        // the transfer case: both shafts come out of it
          for (const x of [0.82, -0.78]) bar([x, 1.08, -0.5], [x, 1.08, 0.5], 0.05);             // the middle cross tubes: the links' ends on them
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1, px = X + dir * 0.31;
            for (const sd of [-1, 1]) bar([X + dir * 0.1, 1.02, sd * 0.2], [X + dir * 0.88, 1.1, sd * 0.28], 0.036);   // the upper links
            K.cyl([X - dir * 0.2, 0.84, 0.12], [X - dir * 0.27, 0.84, 0.12], 0.15, AL, { n: 5, r2: 0.1, capA: null });
            K.cyl([px - 0.012, 0.846, 0.12], [px + 0.012, 0.846, 0.12], X > 0 ? 0.12 : 0.15, ST, { n: 6 });       // the pinion's brake: its disc, its caliper
            K.box(px, 0.79, -0.02, 0.07, 0.11, 0.08, 0, RED);
            bar([X - dir * 0.32, 0.8, -0.34], [X - dir * 0.32, 0.8, 0.34], 0.022, ST, 3);          // the tie rod: short, its arms slanting out to the axle's ends (clear of the tyres at full lock, 0.6 rad)
            for (const sd of [-1, 1]) bar([X - dir * 0.32, 0.8, sd * 0.33], [X, 0.84, sd * 0.54], 0.024, ST, 3);
            bar([X > 0 ? 1.02 : X + 0.27, 1.038, -0.468], [px, 0.9, -0.05], 0.009, B, 3);
          }
          bar([1.02, 1.038, -0.468], [K.rx + 0.27, 1.038, -0.468], 0.009, AL, 3);          // the brake line, under the left rail's inner edge
          K.box(-0.48, 1.02, 0, 0.48, 0.31, 0.44, 0, [0.3, 0.31, 0.33]);                          // the fuel tank, up against the floor
          for (const sd of [-1, 1]) {                                                             // the exhaust: from the bay down to the muffler, back to the tail
            const pr = [0, 1, 2, 3].map(i => [0.04 * Math.cos(i * Math.PI / 2), 0.04 * Math.sin(i * Math.PI / 2)]);
            K.sweep(pr, [[1.42, 1.46, sd * 0.31], [1.1, 1.26, sd * 0.33], [0.95, 1.22, sd * 0.34], [-0.1, 1.22, sd * 0.34]], EX);
            K.cyl([-0.08, 1.225, sd * 0.34], [-0.66, 1.225, sd * 0.34], 0.085, AL, { n: 6 });
            if (ax) K.exhaust(-2.33, 1.22, sd * 0.34, K.fitted.auspuh === 6 ? 0.042 : 0.03, 1.68, { dir: -1, n: 6, col: EX });      // (the garage's exhaust: the pipe through its silencer into the tip)
            else K.exhaust(-2.46, 1.22, sd * 0.34, 0.042, 1.81, { dir: -1, n: 6, col: EX });
          }
          if (K.hi) {
            for (const x of [-0.69, -0.23, 0.23, 0.69]) for (const sd of [-1, 1]) down(x - 0.03, x + 0.03, sd > 0 ? 0.44 : -1.0, sd > 0 ? 1.0 : -0.44, 1.318, RIB);
            for (const x of [-1.2, -1.68, -2.16]) down(x - 0.03, x + 0.03, -0.6, 0.6, 1.318, RIB);
            for (const x of [1.3, 1.62, 1.94]) down(x - 0.015, x + 0.015, -0.2, 0.2, 1.128, PAN);
            for (const x of [-0.6, -0.36]) { down(x - 0.02, x + 0.02, -0.225, 0.225, 1.016, ST); for (const sd of [-1, 1]) K.rect(x, 1.17, sd * 0.224, 0.04, 0.31, ST, { dir: sd > 0 ? 'z' : '-z' }); }
            // (the fuel line: from the tank under the muffler to the right rail, along it to the firewall)
            bar([-0.3, 1.06, 0.215], [-0.3, 1.04, 0.465], 0.009, FU, 3); bar([-0.3, 1.04, 0.465], [0.9, 1.04, 0.465], 0.009, FU, 3); bar([0.9, 1.04, 0.465], [0.96, 1.33, 0.44], 0.009, FU, 3);
            for (const [a, b] of [[[0.0, 0.87, 0.12], [1.52, 0.84, 0.12]], [[-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12]]]) bar(mix(a, b, 0.5), mix(a, b, 0.66), 0.058, ST, 4);   // (the slip joints)
            for (const X of [K.fx, K.rx]) { const dir = X > 0 ? -1 : 1, xt = X - dir * 0.32;
              K.cyl([xt, 0.8, -0.3], [xt, 0.8, 0.12], 0.045, RIB, { n: 3 });                       // the steering ram on the tie rod
              for (const sd of [-1, 1]) { const [ya, za, yb, zb] = X > 0 ? [1.0, 0.3, 1.19, 0.21] : [0.9, 0.34, 1.05, 0.46], q = [[X - 0.02, ya, sd * za], [X + 0.02, ya, sd * za], [X + 0.02, yb, sd * zb], [X - 0.02, yb, sd * zb]]; K.face(sd > 0 ? q : q.reverse(), YEL); } }   // the limit straps
            down(0.32, 0.88, -0.15, 0.15, 0.926, ST);                                             // the gearbox's pan
          }
        }, { sub: 'dno', noCrush: true, inner: true });
        // ---- under the bonnet: a V8 (the block and its pan, two banks with their heads and valve covers, the manifold in the valley, the
        //      carburettor and the round air cleaner on it), its front (the timing cover, the crank's pulley, the water pump, the fan, the
        //      alternator), the distributor, the headers into the collectors between the block and the shocks, the radiator with its shroud,
        //      tanks and hoses, the firewall with the brake servo; the battery, the washer's bottle, the overflow tank and the fuse box stand on
        //      the wheel tubs. Visoki: the plugs' leads, the fins, the lower hose, the belts, the cables and lines ----
        { const o = { inner: true, part: 'body' }, oo = (x) => Object.assign(x, o), od = (d) => Object.assign({ dir: d }, o), hi = !!K.hi;
          const IRON = [0.24, 0.26, 0.3], ALU = [0.6, 0.61, 0.64], ST = [0.4, 0.41, 0.43], RUB = [0.1, 0.1, 0.11], CORE = [0.42, 0.44, 0.47], FIN = [0.12, 0.12, 0.13], TANK = [0.17, 0.17, 0.17],
            PLA = [0.8, 0.82, 0.78], EX = [0.46, 0.44, 0.42];
          K.face([[0.957, 1.33, 0.62], [0.957, 1.33, -0.62], [0.957, 2.17, -0.62], [0.957, 2.17, 0.62]], ST, o);   // the firewall (between the tubs; its upper corners over them)
          for (const sd of [-1, 1]) K.rect(0.957, 1.96, sd * 0.82, 0.4, 0.42, ST, od('x'));
          K.box(1.68, 1.345, 0, 0.6, 0.1, 0.3, 0, [0.19, 0.2, 0.23], null, true, o);                         // the oil pan, the crankcase
          K.box(1.68, 1.44, 0, 0.68, 0.26, 0.38, 0, IRON, null, true, o);
          const bk = (sd, d, t) => [1.62 + 0.7071 * (d - t), sd * (0.1 + 0.7071 * (d + t))];                 // (a bank's section: d up its axis, t across it, outboard: [y, z])
          const br = (sd, x0, x1, d, hw) => { const a = bk(sd, d, -hw), b = bk(sd, d, hw); return [[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]]; };
          for (const sd of [-1, 1]) {
            K.skin([br(sd, 1.36, 2.0, 0, 0.1), br(sd, 1.36, 2.0, 0.2, 0.1), br(sd, 1.36, 2.0, 0.3, 0.1)], (k) => k ? ALU : IRON, null, ALU, o);   // the bank and its head
            K.skin([br(sd, 1.39, 1.97, 0.3, 0.075), br(sd, 1.4, 1.96, 0.355, 0.06)], S, null, S, o);         // the valve cover, in the stripe's colour
            for (const xp of [1.52, 1.66, 1.75, 1.9]) { const p = bk(sd, 0.25, 0.1), c = [xp - 0.05, 1.46, sd * 0.31], m = [xp - 0.01, 1.61, sd * 0.36];   // the headers into the collector
              if (hi) { K.bar([xp, p[0], p[1]], m, 0.028, CH, oo({ n: 3 })); K.bar(m, c, 0.028, CH, oo({ n: 3 }));
                K.bar([xp, 1.855, sd * 0.385], [xp - 0.02, 1.78, sd * 0.375], 0.009, RUB, oo({ n: 3 })); K.bar([xp, 1.855, sd * 0.385], [xp - 0.02, 1.92, sd * 0.31], 0.009, RUB, oo({ n: 3 })); }   // (the plug's lead over the cover)
              else K.bar([xp, p[0], p[1]], c, 0.03, CH, oo({ n: 4 })); }
            K.bar([1.9, 1.46, sd * 0.31], [1.4, 1.46, sd * 0.31], 0.045, EX, oo({ n: 5 }));
            if (hi) K.bar([1.94, 1.925, sd * 0.3], [1.36, 1.925, sd * 0.3], 0.011, RUB, oo({ n: 3 }));         // (the leads' loom along the cover)
          }
          { const mp = [[1.72, -0.05], [1.72, 0.05], [1.88, 0.2], [1.93, 0.2], [1.93, -0.2], [1.88, -0.2]], mr = (x) => mp.map(q => [x, q[0], q[1]]);
            K.skin([mr(1.42), mr(1.98)], ALU, ALU, ALU, o); }                                                  // the manifold in the valley
          K.box(1.68, 1.93, 0, 0.2, 0.07, 0.18, 0, ST, null, true, o);                                         // the carburettor, the air cleaner on it (its lid, its nut)
          K.deli('filter_zraka', () => {
            K.cyl([1.68, 1.995, 0], [1.68, 2.075, 0], 0.18, [0.75, 0.73, 0.66], oo({ n: 10, capB: null }));
            K.cyl([1.68, 2.075, 0], [1.68, 2.09, 0], 0.195, CH, oo({ n: 10, r2: 0.18 }));
            K.cyl([1.68, 2.09, 0], [1.68, 2.115, 0], 0.018, FIN, oo({ n: 4, capA: null })); });
          K.box(2.03, 1.47, 0, 0.06, 0.4, 0.32, 0, ALU, null, true, o);                                        // the timing cover, the crank's pulley, the water pump, the fan
          K.tubeX(2.06, 2.13, 1.56, 0, 0.085, 8, FIN, ST, o);
          K.cyl([2.06, 1.76, 0], [2.24, 1.76, 0], 0.055, ALU, oo({ n: 5, r2: 0.03, capA: null }));
          for (const [w, h] of [[0.42, 0.07], [0.07, 0.42]]) { K.rect(2.225, 1.76, 0, w, h, ALU, od('-x')); K.rect(2.226, 1.76, 0, w, h, ALU, od('x')); }
          K.bar([2.2, 1.76, 0], [2.32, 1.76, 0], 0.25, FIN, oo({ n: 8 }));                                     // the radiator's shroud round the fan
          K.box(2.05, 1.72, 0.2, 0.05, 0.08, 0.14, 0, ST, null, true, o);                                      // the alternator on its bracket
          K.cyl([2.03, 1.76, 0.29], [2.14, 1.76, 0.29], 0.06, ALU, oo({ n: 6, capA: null }));
          K.cyl([1.38, 1.72, 0], [1.38, 2.0, 0], 0.045, FIN, oo({ n: 6, capA: null, capB: [0.5, 0.12, 0.1] }));   // the distributor
          // the radiator: its core and fins, the top tank and its cap, the hoses, the overflow tank on the right tub
          K.box(2.36, 1.42, 0, 0.08, 0.62, 1.4, 0, CORE, null, false, o);
          for (const y of hi ? [1.49, 1.57, 1.65, 1.73, 1.81, 1.89, 1.97] : [1.55, 1.69, 1.83, 1.97]) for (const sd of [-1, 1]) K.rect(2.3195, y, sd * 0.47, 0.42, 0.018, FIN, od('-x'));
          K.box(2.36, 2.03, 0, 0.1, 0.05, 1.34, 0, TANK, null, false, o); K.box(2.36, 1.38, 0, 0.1, 0.05, 1.34, 0, TANK, null, true, o);
          K.cyl([2.36, 2.08, 0.3], [2.36, 2.1, 0.3], 0.03, ALU, oo({ n: 6, capA: null }));
          { const n = hi ? 6 : 4, pr = []; for (let i = 0; i < n; i++) pr.push([0.027 * Math.cos(i * 2 * Math.PI / n), 0.027 * Math.sin(i * 2 * Math.PI / n)]);
            K.sweep(pr, [[1.97, 1.91, -0.1], [2.1, 1.98, -0.2], [2.22, 2.05, -0.32], [2.33, 2.055, -0.4]], RUB, o);
            if (hi) K.sweep(pr, [[2.33, 1.47, 0.42], [2.2, 1.47, 0.34], [2.05, 1.53, 0.14]], RUB, o); }
          K.box(2.14, 1.7, 0.78, 0.16, 0.24, 0.18, 0, PLA, [0.3, 0.55, 0.3], true, o);
          // the firewall: the brake servo and its master cylinder; on the tubs the battery in its tray (left), the washer's bottle and the fuse box (right)
          K.cyl([0.957, 1.93, -0.46], [1.06, 1.93, -0.46], 0.11, FIN, oo({ n: 6, capA: null }));
          K.cyl([1.06, 1.93, -0.46], [1.2, 1.93, -0.46], 0.03, ALU, oo({ n: 3, capA: null }));
          K.box(1.13, 1.955, -0.46, 0.1, 0.06, 0.07, 0, PLA, [0.75, 0.6, 0.15], true, o);
          K.box(1.72, 1.74, -0.8, 0.36, 0.04, 0.26, 0, FIN, null, true, o);
          const ak = K.deli('akumulator', () => {
            K.box(1.72, 1.78, -0.8, 0.28, 0.19, 0.18, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            for (const [x, c] of [[1.63, [0.6, 0.08, 0.07]], [1.81, ST]]) K.box(x, 1.97, -0.76, 0.035, 0.025, 0.035, 0, c, null, true, o);
            K.bar([1.63, 1.985, -0.76], [0.957, 1.99, -0.7], 0.012, [0.55, 0.08, 0.07], oo({ n: 3 })); });
          K.box(1.72, 1.74, 0.8, 0.26, 0.2, 0.18, 0, PLA, [0.15, 0.3, 0.6], true, o);
          K.box(1.36, 1.7, 0.8, 0.2, 0.16, 0.2, 0, FIN, [0.2, 0.2, 0.22], true, o);
          if (hi) {   // (the earth cable, the belt, the overflow's hose, the servo's hose, the throttle's cable, the fuel line, the loom)
            if (!ak) K.bar([1.81, 1.985, -0.76], [1.93, 1.8, -0.36], 0.012, RUB, oo({ n: 3 }));
            K.bar([2.1, 1.645, 0.02], [2.1, 1.82, 0.27], 0.008, RUB, oo({ n: 3 })); K.bar([2.1, 1.49, 0.05], [2.1, 1.71, 0.32], 0.008, RUB, oo({ n: 3 }));
            K.bar([2.16, 1.895, 0.74], [2.36, 2.07, 0.32], 0.01, RUB, oo({ n: 3 }));
            K.bar([1.03, 2.0, -0.4], [1.45, 1.925, -0.12], 0.012, RUB, oo({ n: 3 }));
            K.bar([0.957, 2.06, -0.14], [1.59, 1.97, -0.06], 0.006, FIN, oo({ n: 3 })); K.bar([0.957, 1.86, 0.16], [1.6, 1.96, 0.08], 0.011, ST, oo({ n: 3 }));
            K.bar([0.97, 2.1, -0.75], [0.97, 2.1, 0.75], 0.014, RUB, oo({ n: 3 })); K.bar([0.97, 2.1, 0.75], [1.3, 1.81, 0.76], 0.012, RUB, oo({ n: 3 })); }
        }
      },
    },
  });
})();
