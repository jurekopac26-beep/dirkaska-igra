/* Vehicle 'slonmt' — SLON MT: a monster truck with a closed two-door fastback coupe shell (a muscle car's lines; invented, no real model).
   Signature features: 1) a long bonnet, a sloping fastback roof down to a short boot deck, 2) a full-width grille with twin round lamps
   a side, 3) twin stripes over the bonnet, roof and boot, a shaker scoop through the bonnet, 4) chrome bumpers, a rear lip spoiler,
   5) chrome rims in huge flotation tyres. L 5.00 W 3.20 H 3.00, wheelbase 3.40 (m). (GOLJAT's chassis and physics.) */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'slonmt', name: 'SLON MT', cat: 'posebni', ord: 7, drive: 'AWD',
    desc: 'Pošastni tovornjak: lupina dvovratnega kupeja s položno streho, dolg pokrov motorja.',
    phys: { mass: 4200, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.2, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.3 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 220000, pk: 'open', field: ['slonmt'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (as GOLJAT's: 7 of its own through the field)
    expect: { t100: [4.3, 4.8], vmax: [164, 176], latG: [1.88, 1.98], d100: [29, 32] },   // (measured 4.53 / 170 / 1.93 / 30.5)
    // (its four panes (the windscreen, the fastback's rear window, the two door windows); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.27, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.43, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.05, lz: -0.65, k: 'DL' }, { id: 'DR', g: 3, lx: -0.05, lz: 0.65, k: 'DR' }],
    snd: { kind: 'v8s', hz: 0.92, loud: 1.5 },
    partNames: { tailgate: 'boot lid', headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.0, y0: 1.2,
      extra: {
        hood: { lx: 0.66, f: 0.5 },
        doorL: { lx: 0.1, lz: -0.71, f: 0.42 },
        doorR: { lx: 0.1, lz: 0.71, f: 0.42 },
        bumperF: {},
        bumperR: {},
        tailgate: { z: 1, th: 0.7, m: 6, rW: 0.4, h: 0.1, lx: -0.8, lz: 0, f: 0.4, y: 2.22 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: -0.49, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: 0.49, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.55, y: 1.92 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.55, y: 1.92 },
      },
    },
    // the places of the swappable parts (js/deli.js, docs/deli.md). Left out: aero (the shell stands 1.3 m up on the tube chassis: no
    // bumper's chin, sill or diffuser near the road), the mud flaps (the 0.9 m wide tyres stand outside the shell: nothing to hang them
    // from). The mirrors: none stock, the garage's on the doors (K115)
    mounts: {
      platisca: {},
      // the wing on the boot lid in place of the stock lip, before the fastback's glass; the head lamps in their black surrounds
      krilo: { x: -2.38, w: 0.95, part: 'tailgate', s: 1.4, front: -1.66 },
      zarometi: { x: 2.466, y0: 1.82, lean: 0, zc: 0.68, yc: 1.82, s: 1.3, hosts: ['headL', 'headR'] },
      // (js/deli/spredaj.js) the bonnet's middle in place of the shaker scoop; the grille between the lamps' surrounds; the indicators
      // under them, the repeaters on the wings, the rear ones on the bumper; the extra lamps on the bumper, the nose, the roof's front
      hauba: { x0: 1.306, x1: 2.34, w: 0.8, rel: true },
      maska: { x: 2.462, y0: 1.82, lean: 0, yc: 1.82, w: 0.6, h: 0.3, comb: 1.4 },
      zmigavci: { front: { x: 2.463, y: 1.6, z: 0.7, w: 0.3, h: 0.06, part: 'body' }, side: { x: 2.2, y: 1.86, z: 1.145, host: 'body' },
        rear: { x: -2.556, y: 1.42, z: 0.8, part: 'bumperR' } },
      relijske_luci: { bumper: [2.525, 1.42, 0.5], nose: [2.462, 1.82], foot: 1.54, intake: [2.526, 1.42, 1.2, 0.05], roof: [0.24, 0.6], pod: [2.476, 1.6, 2.08, 0.62], part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps in their chrome frames, the band over them; the tips under the bumper, their drums before the
      // cross tube; the boot lid's deck; the tow points on the bumpers' faces
      zadnje_luci: { x: -2.467, zc: 0.62, yc: 1.88, w: 0.14, h: 0.3, s: 0.72, shape: [[-0.39, -0.1], [0.39, -0.1], [0.39, 0.1], [-0.39, 0.1]], hosts: ['tailL', 'tailR'], bar: { x: -2.467, y: 2.04, w: 0.9, part: 'body' } },
      auspuh: { x: -2.54, y: 1.26, z: 0.34, r: 0.042, len: 0.16, part: 'body', drum: 1.245, drumX: -2.39, pipe: 1.225, pipeX: -2.34, mid: 0.001 },
      prtljaznik: { x: [-2.26, -1.64], w: 0.99, part: 'tailgate', cells: 3 },
      vlecne_kljuke: { f: [2.525, 1.42, 0.75], r: [-2.555, 1.42, 0.5] },
      // (js/deli/streha.js) the short roof between the two screens; the louvres over the fastback's rear window (its foot, its top)
      streha: { x0: -0.53, x1: 0.29, xf: 0.25, xr: -0.4, back: -0.5, part: 'body' },
      stresna_zajemalka: { x: 0.2, z: 0, back: -0.3, part: 'body' },
      antena: { x: -0.1, z: 0.62, fin: [-0.32, 0], front: [0.12, 0.66], whip: 0.2, part: 'body' },
      zaluzije: { x0: -1.58, y0: 2.291, x1: -0.57, y1: 2.849, w: 0.8, part: 'body' },
      ogledala: { x: 0.95, y: 2.42, z: 1.31, w: 0.12, h: 0.2, d: 0.16, z0: 1.12 },   // (K115: none stock; on the doors' shoulders ahead of the side windows)
      // (js/deli/bok.js) the doors inside their shut lines, their stock handles, the glass from the B-pillar to the windscreen's
      vrata: { netIn: 0.009, x: [-0.66, 1.02], y: [1.39, 2.18], handle: [-0.5, 2.1, 1.157, 0.18, 0.04], win: [[-0.5, 0.06], [0.3, 0.06], [0.3, 0.88], [-0.5, 0.88]], rub: 1.55, crease: [1.5, 1.6] },
      zavore: { s: 1 }, matice: { k: 8, r: 0.24 },
      // (js/deli/barve.js) the stripes beside the scoop and the stock pair, a piece on each panel, the glass left clear; the decals on the
      // doors, the bonnet, the roof; the fuel cap on the right rear side, before the flare
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.33, 0.53], x: [[2.0, 2.44], [1.06, 1.27], [-0.53, 0.28], [-2.28, -1.62]], dy: 0.8 },
      nalepke: { side: [[-0.6, 0.16], [0.22, 0.98], [-0.64, -0.46]], y: [1.4, 1.7], hood: { x: [1.15, 2.3], z: [0.36, 0.86] }, roof: { x: [-0.5, 0.25] } },
      soncni_pas: { x: [0.33, 0.415], lift: 0.004 },
      zamasek: { x: -0.86, y: 1.9, z: 1.155, r: 0.05 },
      celjusti: { r: [0.15, 0.28], a: [70, 125] },
      // (js/deli/skriti.js) the filter on the right inner wing in place of the round one; the battery on its stock tray (left); the
      // turbo on the radiator's back, left of the fan; the control box on the bulkhead; the springs, the dampers, the bars at the wheels
      filter_zraka: { x: 1.52, y: 1.862, z: 0.78 },
      akumulator: { x: 1.6, y: 1.89, z: -0.87 },
      turbo: { x: 2.27, y: 1.8, z: -0.45, ic: [2.305, 1.68, -0.45] },
      cip: { x: 1.085, y: 1.87, z: 0.3 },
      vzmeti: { in: 0.71, top: 1.75, seat: [0.88, 0.92] }, amortizerji: { in: 0.63, top: 1.75 }, stabilizatorji: { in: 0.6, floor: 1.08 }, dim_gum: {},
    },
    // the look (KIT API v1; look units = metres): one loft from the boot's face to the nose (the boot deck, the fastback's rear window,
    // the short roof, the raked windscreen, the long bonnet); under it GOLJAT's tube chassis, the cage, the driver
    look: {
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block, over a big vehicle's 1200: the engine bay and the underside; not drawn while the car is whole)
      body: { len: 5, wid: 3.2, roofY: 2.92,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.48, 1.1, 1.3, 2.1, 1.0, 2.16, 0.04, 'b', 0.08],      // the boot's face
          [-2.3, 1.14, 1.3, 2.14, 1.03, 2.22, 0.04, 'b', 0.08],          // the boot deck's rear edge (the lip spoiler on it)
          [-1.6, 1.15, 1.3, 2.18, 0.99, 2.28, 0.05, 'gr', 0.08],         // the boot deck's front edge: the rear window's foot
          [-0.55, 1.15, 1.3, 2.23, 0.93, 2.86, 0.08, 'r', 0.08],         // the roof's rear edge
          [0.3, 1.15, 1.3, 2.25, 0.93, 2.88, 0.08, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [1.05, 1.15, 1.3, 2.2, 1.0, 2.23, 0.03, 'b', 0.08],            // the cowl: the bonnet from here
          [1.72, 1.15, 1.3, 2.17, 0.99, 2.2, 0.04, 'b', 0.08],
          [2.365, 1.14, 1.31, 2.12, 0.98, 2.15, 0.03, 'b', 0.08],
          [2.46, 1.11, 1.33, 2.06, 0.96, 2.08, 0.02, 'b', 0.08]],        // the nose: the full-width grille
        eye: { x: -0.05, y: 2.72, near: 0.25, tilt: 0.1, style: 'closed' },
        engine: [1.72, 2.3], crush: { x0: -2.3, x1: 0.5, z: 0.98 } },
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.85, 0.86, 0.9] },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62),
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4);
        // ---- the shell: the rear window over the fastback, the side glass under the roof, the windscreen; the doors, the bonnet and the
        //      boot lid by the loft's own regions ----
        // (the front arches wider and the tubs' inner walls further in than the kit's: the front tyres clear of both at full lock, 0.6 rad)
        const AF = { x: K.fx, r: 0.998, y: 0.8 }, wz = K.body.wz; K.body.wz = wz + 0.25;
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          return P;
        }, { floor: false, arches: [AF, { x: K.rx }], caps: { front: { col: B, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: P, cut: 1.62, low: 'body', high: 'body' } },
          regions: [{ part: 'doorL', x: [-0.7, 1.05], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [-0.7, 1.05], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [1.05, 2.7], bands: ['edge', 'crown'], top: true }, { part: 'tailgate', x: [-2.48, -1.6], bands: ['edge', 'crown'], top: true }] });
        K.body.wz = wz;
        const DC = L.decal;
        // the B-pillar behind the door glass; twin stripes over the bonnet, the roof and the boot (a piece in each segment, the glass left
        // clear; the bonnet's and the boot's in K.deli: a panel from the garage has none under it); a thin line along the sides at the belt
        DC.band([[-0.6, 0], [-0.5, 0], [-0.5, 1], [-0.6, 1]], P);
        const stripes = (x0, x1) => { const xs = L.secs.map(q => q.x);
          for (let i = 0; i < xs.length - 1; i++) { if (xs[i] < x0 - 1e-6 || xs[i + 1] > x1 + 1e-6) continue; const a = xs[i] + 1e-4, b = xs[i + 1] - 1e-4;
            for (const z of [-0.26, 0.1]) DC.top([[a, z], [b, z], [b, z + 0.16], [a, z + 0.16]], S, 0.004); } };
        stripes(-0.55, 0.3);
        DC.side([[-2.44, 2.02], [2.44, 2.02], [2.44, 2.06], [-2.44, 2.06]], S);
        const wC = (x) => L.prop(x, 'w');
        const face = (sd, poly, col, lift, o) => { const pts = poly.map(p => [p[0], p[1], sd * (wC(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        K.deli('vrata', () => { for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          face(sd, [[1.03, 1.6], [1.05, 1.6], [1.05, 2.18], [1.03, 2.18]], LINE, 0.014, { host: dr });
          face(sd, [[-0.69, 1.39], [-0.67, 1.39], [-0.67, 2.2], [-0.69, 2.2]], LINE, 0.014, { host: dr });
          K.rect(-0.5, 2.1, sd * 1.157, 0.18, 0.04, CH, { dir: f, host: dr });
        } });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.04, 1.42, sd * 1.15], [1.04, 2.18, sd * 1.15]);
        K.hinge('hood', [1.07, 2.25, -0.9], [1.07, 2.25, 0.9]);
        K.hinge('tailgate', [-1.62, 2.27, -0.9], [-1.62, 2.27, 0.9]);
        // ---- the tail: the lip spoiler on the boot lid, the wide tail lamps (three a side) on the boot's face, the fuel cap between them ----
        K.part('tailgate', () => { K.deli('krilo', () => { K.box(-2.36, 2.21, 0, 0.12, 0.06, 2.0, 0, P); K.box(-2.41, 2.25, 0, 0.04, 0.06, 2.0, 0, S); }); K.deli('prtljaznik', () => stripes(-2.48, -1.6)); });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.483, 1.88, sd * 0.62, 0.8, 0.22, CH, { dir: '-x', host: tp });
          for (const z of [0.36, 0.62, 0.88]) K.tailLamp(-2.486, 1.88, sd * z, 0.22, 0.16, { host: tp }); } });
        K.part('body', () => { K.rect(-2.483, 1.88, 0, 0.3, 0.16, B, { dir: '-x' }); K.deli('auspuh', () => {}); });
        // ---- the nose: the black full-width grille, two round lamps a side in it (the lamps' parts), the indicators under it; the chrome
        //      bumpers; the shaker scoop through the bonnet ----
        K.part('body', () => {
          K.deli('maska', () => K.grille(2.462, 1.82, 0, 0.6, 0.3, { slats: 4, frame: CH, frameH: 0.025, slatCol: [0.3, 0.3, 0.32] }));
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.463, 1.6, sd * 0.7, 0.3, 0.06, K.rgb(0xff9a1e)); });
        });
        for (const sd of [-1, 1]) K.rect(2.463, 1.82, sd * 0.68, 0.72, 0.32, D, { host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const z of [0.5, 0.86]) K.headLamp(2.47, 1.82, sd * z, 0.12, { host: sd < 0 ? 'headL' : 'headR' }); });
        // (the bumper's ends slant in downwards: clear of the steered tyres)
        K.part('bumperF', () => { const A = 2.445, E = 2.54, T = 1.54, ring = (s) => [[A, 1.3, 0.73 * s], [E, 1.3, 0.73 * s], [E, T, 1.13 * s], [A, T, 1.13 * s]], R = ring(1), Q = ring(-1);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.face([Q[i], Q[j], R[j], R[i]], CH); } K.face([R[0], R[1], R[2], R[3]], CH); K.face([Q[3], Q[2], Q[1], Q[0]], CH); }, { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        K.part('bumperR', () => K.box(-2.515, 1.3, 0, 0.08, 0.24, 2.26, 0, CH), { hinge: [[-2.48, 1.4, -1.0], [-2.48, 1.4, 1.0]] });
        K.part('hood', () => K.deli('hauba', () => { stripes(1.05, 2.46); K.part('body', () => {
          K.box(1.6, 2.18, 0, 0.62, 0.2, 0.62, 0, D);
          K.box(1.6, 2.38, 0, 0.5, 0.05, 0.56, 0, S, null, true);
          K.rect(1.912, 2.27, 0, 0.5, 0.12, B, { dir: 'x' });
        }); }));
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('ogledala', () => {}); });
        for (const id of ['relijske_luci', 'vlecne_kljuke', 'antena', 'zaluzije', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        // ---- the flares over all four wheels ----
        K.part('body', () => { for (const sd of [-1, 1]) {
          K.flare(AF.x, AF.r, 1.11, sd * 1.07, sd * 1.25, FLR, { y: AF.y, a0: 0.82, a1: Math.PI - 0.75, n: 4 });   // (the front ones along the wider arch)
          K.flare(K.rx, 0.92, 1.03, sd * 1.07, sd * 1.25, FLR, { a0: 0.75, a1: Math.PI - 0.75, n: 5 }); } });
        // ---- the tube chassis (GOLJAT's): rails, cross tubes, the axles with their differentials, the links, the drive line; two coil-over
        //      shocks a wheel ----
        K.part('body', () => {
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          for (const sd of [-1, 1]) {
            bar([0.95, 1.08, sd * 0.5], [-2.4, 1.08, sd * 0.5], 0.055, CHS, 5);                          // the rail; in front it runs in and up, between the steered tyres (clear of them at full lock, 0.6 rad)
            bar([0.95, 1.08, sd * 0.5], [1.25, 1.18, sd * 0.24], 0.045, CHS, 5); bar([1.25, 1.18, sd * 0.24], [2.4, 1.18, sd * 0.24], 0.04, CHS, 5);
            bar([2.4, 1.18, sd * 0.24], [2.44, 1.3, sd * 0.24], 0.04); bar([-2.4, 1.08, sd * 0.5], [-2.44, 1.3, sd * 0.42], 0.045);
          }
          bar([2.4, 1.18, -0.24], [2.4, 1.18, 0.24], 0.04); bar([-2.4, 1.08, -0.5], [-2.4, 1.08, 0.5], 0.05);
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1;
            K.cyl([X, 0.84, -0.74], [X, 0.84, 0.74], X > 0 ? 0.05 : 0.08, D, { n: 5, capA: null, capB: null });     // the axle (its ends in the wheels: their inner faces at 0.69)
            K.cyl([X - 0.2, 0.84, 0.12], [X + 0.2, 0.84, 0.12], 0.22, [0.3, 0.3, 0.32], { n: 4 });
            for (const sd of [-1, 1]) {
              if (X > 0) bar([X - 0.04, 0.78, sd * 0.37], [0.82, 1.05, sd * 0.1], 0.04); else bar([X + 0.04, 0.78, sd * 0.41], [X + 0.95, 1.02, sd * 0.465], 0.04);   // (the front ones run in to the gearbox: clear of the tyres at full lock, 0.6 rad)
            }
          }
          K.box(0.6, 0.93, 0, 0.7, 0.29, 0.4, 0, D);                                             // the gearbox (over the front shaft)
          bar([0.0, 0.87, 0.12], [1.52, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]); bar([-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]);
          const coil = (A, Bp, t0, t1, rs, n, rb) => { const at = (t) => [0, 1, 2].map(i => A[i] + (Bp[i] - A[i]) * t); K.bar(A, Bp, rb || 0.06, CH, { n: 4 }); K.bar(at(t0), at(t1), rs, S, { n }); };
          // (the coils' feet stand on perches welded to the axle; the front pairs close together and inboard, leaning out to the tower: clear of the tyres at full lock)
          for (const sd of [-1, 1]) {
            K.box(K.fx, 0.9, sd * 0.305, 0.38, 0.1, 0.16, 0, CHS); K.box(K.rx, 0.83, sd * 0.56, 0.64, 0.07, 0.16, 0, CHS);
            for (const dx of [-0.1, 0.1]) coil([K.fx + dx, 1.0, sd * 0.312], [K.fx + dx, 1.95, sd * 0.575], 0, 0.3, 0.085, 5, 0.04);
            for (const dx of [-0.24, 0.24]) coil([K.rx + dx, 0.9, sd * 0.56], [K.rx + dx * 1.3, 1.95, sd * 0.44], 0, 0.36, 0.11, 5);
          }
        });
        // ---- inside (through the glass): the cage, the seat, the helmeted driver; the dashboard; the engine and the radiator under the
        //      bonnet ----
        // (the legs and the front struts, which show under the shell and at the windscreen's edge, in the outer block; the hoop's top and the two
        // rails under the roof in the inner one: behind the opaque glass they show only once a part is off or a pane broken)
        K.cage([[[-0.22, 1.34, -0.86], [-0.22, 2.78, -0.8]], [[-0.22, 1.34, 0.86], [-0.22, 2.78, 0.8]], [[0.95, 2.2, -0.88], [0.28, 2.76, -0.8]], [[0.95, 2.2, 0.88], [0.28, 2.76, 0.8]]],
        0.035, CHS, { n: 5, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.cage([[[-0.22, 2.78, -0.8], [-0.22, 2.78, 0.8]], [[-0.22, 2.78, -0.8], [0.28, 2.76, -0.8]], [[-0.22, 2.78, 0.8], [0.28, 2.76, 0.8]]],
        0.035, CHS, { n: 5, noCrush: true, noDent: true, part: 'body' });
        K.inner(() => K.part('body', () => { for (const [x, z, d] of [[0.09, 0, 'x'], [-0.33, 0, '-x'], [-0.12, 0.21, 'z'], [-0.12, -0.21, '-z']]) K.rect(x, 1.605, z, 0.42, 0.55, D, { dir: d });   // (the seat's stand: its four sides)
          K.box(0.9, 1.9, 0, 0.28, 0.26, 1.9, 0, SEAT); }));
        K.seat(-0.12, 2.0, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = -0.08, hy = 2.62, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, null, HC, { inner: true });   // (the helmet in the inner block, as the rails: seen neither through the glass nor from below, over the seat; no lower cap: over the shoulders)
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.1, 0.19, 0.11), tr(2.52, 0.23, 0.13)], SU, null, SU);   // (none here either: over the cushion)
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.46, sd * 0.24], [0.38, 2.22, sd * 0.2], 0.05, SU, { n: 4 });
        }, { noCrush: true, noDent: true });
        // ---- the shocks' towers (the inner block): a tube over each wheel's two coil-overs, its post down to the rail ----
        const IN = { inner: true, part: 'body' }, oo = (x) => Object.assign(x, IN), od = (d) => Object.assign({ dir: d }, IN), hi = !!K.hi;
        const ALU = [0.68, 0.69, 0.72], ST = [0.5, 0.5, 0.53], RUB = [0.1, 0.1, 0.11], FIN = [0.12, 0.12, 0.13], PLA = [0.8, 0.82, 0.78];
        const TXF = 0.4;
        for (const X of [K.fx, K.rx]) for (const sd of [-1, 1]) {
          const tz = X > 0 ? 0.575 : 0.44, tx = X > 0 ? 0.2 : 0.35;                                // (the front pairs stand close and lean out)
          K.bar([X - tx, 1.95, sd * tz], [X + (X > 0 ? TXF + 0.03 : tx), 1.95, sd * tz], 0.045, CHS, oo({ n: 4 }));
          K.bar(X > 0 ? [X + TXF, 1.18, sd * 0.24] : [X, 1.08, sd * 0.5], [X > 0 ? X + TXF : X, 1.95, sd * (tz + (X > 0 ? -0.01 : 0.01))], 0.032, CHS, oo({ n: 4 }));   // (the front one ahead of the collector, clear of the tyre)
        }
        // ---- the underside, for the garage's view from below (the inner block's sub-range 'dno'; GOLJAT's 4x4 drive line): the cabin's floor
        //      and the closing panels under the engine bay and the boot; the engine's skid plate between the rails; the middle cross tubes,
        //      the upper links to them; the transfer case behind the gearbox; the two exhaust pipes with their silencers, out under the
        //      tail; the fuel cell under the boot; on each axle the differential's cover, the pinion brake with its hose, the tie rod.
        //      Visoki: the floor's ribs, the plate's slots, the cell's straps, the fuel line, the slip joints, the steering rams, the pan ----
        K.part('body', () => {
          const PAN = [0.15, 0.15, 0.16], RIB = [0.21, 0.21, 0.22], LN = [0.6, 0.61, 0.64], RED = [0.72, 0.1, 0.08], FU = [0.24, 0.34, 0.6], PIPE = [0.46, 0.45, 0.45];
          const down = (x0, x1, z0, z1, y, col) => K.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);   // (a flat piece facing the road)
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
          down(-0.72, 0.78, -1.075, 1.075, 1.325, PAN);                                            // the cabin's floor
          for (const [a, za, b, zb] of [[0.78, 0.64, 1.0, 0.64], [1.0, 0.64, 1.3, 0.35], [1.3, 0.35, 2.14, 0.35], [2.14, 0.35, 2.44, 0.64]]) K.face([[a, 1.335, -za], [b, 1.335, -zb], [b, 1.335, zb], [a, 1.335, za]], B);   // (waisted between the steered tyres)
          // the inner wings: a sheet in an arc 6 cm over the front tyre, from the waisted panel to the tub's wall (clear of the tyre at full lock, the body let down)
          for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const q = (j) => { const t = (142 - j * 104 / 6) * Math.PI / 180; return [K.fx + 0.91 * Math.cos(t), 0.84 + 0.91 * Math.sin(t)]; }, [a, ya] = q(i), [b, yb] = q(i + 1);
            K.face(sd > 0 ? [[a, ya, 0.35], [b, yb, 0.35], [b, yb, 0.65], [a, ya, 0.65]] : [[a, ya, -0.65], [b, yb, -0.65], [b, yb, -0.35], [a, ya, -0.35]], B); }
          down(-2.46, -0.72, -0.64, 0.64, 1.335, B);    // under the engine bay and the boot, between the wheels
          down(1.06, 2.28, -0.2, 0.2, 1.15, ALU);                                              // the skid plate, its lip up to the front cross tube
          K.face([[2.28, 1.15, -0.2], [2.42, 1.27, -0.2], [2.42, 1.27, 0.2], [2.28, 1.15, 0.2]], ALU);
          for (const x of [0.95, -0.94]) bar([x, 1.08, -0.5], [x, 1.08, 0.5], 0.05);             // the middle cross tubes
          K.box(0.03, 0.82, 0.12, 0.46, 0.36, 0.3, 0, D);                                        // the transfer case: the prop shafts out of it
          K.box(-2.14, 1.12, 0, 0.36, 0.21, 0.52, 0, [0.56, 0.57, 0.6]);                         // the fuel cell
          for (const sd of [-1, 1]) { const z = sd * 0.34;
            bar([1.13, 1.225, z], [-2.36, 1.225, z], 0.042, PIPE, 5);                            // the exhaust, its silencer
            K.cyl([0.12, 1.215, sd * 0.36], [-0.56, 1.215, sd * 0.36], 0.088, ST, { n: 6 }); }
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1, px = X + dir * 0.31;
            for (const sd of [-1, 1]) bar([X + dir * 0.1, 0.98, sd * 0.18], [X + dir * 0.74, 1.08, sd * 0.24], 0.035);   // the upper links
            K.cyl([X - dir * 0.2, 0.84, 0.12], [X - dir * 0.27, 0.84, 0.12], 0.15, ALU, { n: 5, r2: 0.1, capA: null });   // the differential's cover
            K.cyl([px - 0.012, 0.846, 0.12], [px + 0.012, 0.846, 0.12], X > 0 ? 0.12 : 0.15, ST, { n: 5 });     // the pinion brake: its disc, its caliper
            K.box(px, 0.79, -0.02, 0.07, 0.11, 0.08, 0, RED);
            bar([X - dir * 0.32, 0.8, -0.34], [X - dir * 0.32, 0.8, 0.34], 0.022, ST, 3);          // the tie rod: short, its arms slanting out to the axle's ends (clear of the tyres at full lock, 0.6 rad)
            for (const sd of [-1, 1]) bar([X - dir * 0.32, 0.8, sd * 0.33], [X, 0.84, sd * 0.54], 0.024, ST, 3);
            bar(X > 0 ? [1.25, 1.135, -0.195] : [X + 0.27, 1.038, -0.468], [px, 0.9, -0.05], 0.009, B, 3);                 // the brake hose
          }
          bar([1.25, 1.135, -0.195], [0.93, 1.038, -0.468], 0.009, LN, 3); bar([0.93, 1.038, -0.468], [K.rx + 0.27, 1.038, -0.468], 0.009, LN, 3);         // the brake line, along the left rail
          if (hi) {
            for (const x of [-0.5, -0.12, 0.26, 0.64]) down(x - 0.03, x + 0.03, -1.0, 1.0, 1.319, RIB);
            for (const x of [1.3, 1.62, 1.94]) down(x - 0.015, x + 0.015, -0.17, 0.17, 1.148, PAN);
            for (const z of [-0.15, 0.15]) down(-2.32, -1.96, z - 0.02, z + 0.02, 1.117, RIB);
            bar([-1.96, 1.2, 0.42], [1.1, 1.2, 0.42], 0.009, FU, 3); bar([-1.96, 1.2, 0.42], [-2.0, 1.2, 0.25], 0.009, FU, 3); bar([1.1, 1.2, 0.42], [1.14, 1.34, 0.42], 0.009, FU, 3);
            for (const [a, b] of [[[0.0, 0.87, 0.12], [1.52, 0.84, 0.12]], [[-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12]]]) bar(mix(a, b, 0.7), mix(a, b, 0.8), 0.058, ST, 4);
            for (const X of [K.fx, K.rx]) { const xt = X + (X > 0 ? 0.32 : -0.32); K.cyl([xt, 0.8, -0.3], [xt, 0.8, 0.12], 0.045, RIB, { n: 4 }); }
            down(0.32, 0.88, -0.15, 0.15, 0.926, ST);
          }
        }, { sub: 'dno', noCrush: true, inner: true });
        // ---- under the bonnet: the carburetted V8 under the shaker scoop (the block, the pan, the two banks at 45 degrees with their heads and
        //      covers, the manifold in the valley, the carburettor and the air cleaner up to the scoop), its front (the timing cover, the
        //      pulley, the water pump, the fan, the alternator and its belt), the distributor; the headers down to the pipes under the floor;
        //      the radiator with its tank and hoses; the bulkhead with the brake servo; on the inner wings' trays the battery (left), the
        //      coolant's and the washer's bottles (right). Visoki: the leads, the oil filter, the fuse box, the thin lines ----
        { const IRON = [0.24, 0.26, 0.3], RED = [0.62, 0.1, 0.08], CORE = [0.42, 0.44, 0.47], TANK = [0.17, 0.17, 0.17], WALL = K.shade(P, 0.5);
          K.rect(1.045, 1.62, 0, 1.3, 0.58, WALL, od('x')); K.rect(1.046, 1.86, 0, 2.1, 0.1, WALL, od('x'));   // the bulkhead under the dashboard
          K.box(1.68, 1.335, 0, 0.62, 0.115, 0.28, 0, [0.19, 0.2, 0.23], null, true, IN);
          K.box(1.67, 1.45, 0, 0.74, 0.27, 0.34, 0, IRON, null, true, IN);
          const bk = (sd, d, t) => [1.64 + 0.7071 * (d - t), sd * (0.08 + 0.7071 * (d + t))];     // (a bank's section: d up its axis, t across it, outboard: [y, z])
          const br = (sd, x0, x1, d, hw) => { const a = bk(sd, d, -hw), b = bk(sd, d, hw); return [[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]]; };
          for (const sd of [-1, 1]) {
            K.skin([br(sd, 1.32, 2.02, 0, 0.11), br(sd, 1.32, 2.02, 0.17, 0.11), br(sd, 1.32, 2.02, 0.26, 0.11)], (k) => k ? ALU : IRON, null, ALU, IN);
            K.skin([br(sd, 1.35, 1.99, 0.26, 0.085), br(sd, 1.36, 1.98, 0.33, 0.075)], RED, null, RED, IN);
            for (let i = 0; i < 4; i++) { const x = 1.42 + i * 0.17, p = bk(sd, 0.215, 0.11);     // the headers: the primaries into the collector, down through the floor's panel
              K.bar([x, p[0], p[1]], [x - 0.05, 1.5, sd * 0.375], 0.026, CH, oo({ n: hi ? 5 : 4 }));
              if (hi) { const c = bk(sd, 0.336, 0.07), e = bk(sd, 0.336, -0.075); K.bar([x, c[0], c[1]], [x, e[0], e[1]], 0.01, RUB, oo({ n: 3 })); } }
            if (hi) { const e = bk(sd, 0.336, -0.075); K.bar([1.34, e[0], e[1]], [1.94, e[0], e[1]], 0.012, RUB, oo({ n: 3 })); }   // (the leads across the covers, their loom)
            K.bar([1.93, 1.5, sd * 0.375], [1.17, 1.5, sd * 0.375], 0.036, CH, oo({ n: 5 }));
            K.bar([1.18, 1.52, sd * 0.375], [1.12, 1.21, sd * 0.34], 0.04, CH, oo({ n: 5 }));
            K.box(1.5, 1.86, sd * 0.93, 0.66, 0.03, 0.36, 0, TANK, null, true, IN);               // the tray on the inner wing
          }
          { const mp = [[1.78, -0.07], [1.78, 0.07], [1.92, 0.18], [1.99, 0.18], [1.99, -0.18], [1.92, -0.18]], mr = (x) => mp.map(q => [x, q[0], q[1]]);
            K.skin([mr(1.41), mr(1.92)], ALU, ALU, ALU, IN); }
          K.box(1.6, 1.99, 0, 0.22, 0.11, 0.2, 0, ST, null, true, IN);                            // the carburettor, the air cleaner under the scoop
          K.deli('filter_zraka', () => K.cyl([1.6, 2.09, 0], [1.6, 2.185, 0], 0.25, FIN, oo({ n: hi ? 10 : 8, capA: FIN, capB: null })));
          K.box(2.05, 1.47, 0, 0.06, 0.36, 0.3, 0, ALU, null, true, IN);                          // the timing cover, the crank's pulley, the water pump, the fan and its shroud
          K.tubeX(2.08, 2.14, 1.54, 0, 0.085, 6, FIN, ST, IN);
          K.cyl([2.08, 1.76, 0], [2.238, 1.76, 0], 0.055, ALU, oo({ n: 4, r2: 0.03, capA: null }));
          for (const [w, h] of [[0.44, 0.07], [0.07, 0.44]]) K.rect(2.24, 1.76, 0, w, h, ALU, od('-x'));
          K.bar([2.2, 1.76, 0], [2.32, 1.76, 0], 0.25, FIN, oo({ n: hi ? 8 : 6 }));
          K.cyl([2.0, 1.72, 0.27], [2.13, 1.72, 0.27], 0.06, ALU, oo({ n: 5 }));                  // the alternator and its belt
          for (const [y0, y1] of [[1.6, 1.775], [1.47, 1.665]]) K.bar([2.115, y0, 0.03], [2.115, y1, 0.27], 0.008, RUB, oo({ n: 3 }));
          K.cyl([1.35, 1.72, 0], [1.35, 2.03, 0], 0.04, FIN, oo({ n: 5, capA: null, capB: [0.5, 0.12, 0.1] }));   // the distributor
          // the radiator: the core and its fins, the top tank and its cap, the hoses
          K.box(2.36, 1.42, 0, 0.08, 0.62, 1.3, 0, CORE, null, false, IN);
          for (const y of hi ? [1.5, 1.58, 1.66, 1.74, 1.82, 1.9, 1.98] : [1.52, 1.68, 1.84, 1.98]) K.rect(2.3195, y, 0, 1.24, 0.02, FIN, od('-x'));
          K.box(2.36, 2.04, 0, 0.1, 0.05, 1.26, 0, TANK, null, true, IN);
          K.cyl([2.36, 2.09, 0.3], [2.36, 2.11, 0.3], 0.03, ALU, oo({ n: 5, capA: null }));
          { const pr = [0, 1, 2, 3, 4].map(i => [0.027 * Math.cos(i * Math.PI / 2.5), 0.027 * Math.sin(i * Math.PI / 2.5)]);
            K.sweep(pr, [[1.88, 1.96, 0.1], [2.1, 2.03, 0.24], [2.33, 2.065, 0.42]], RUB, IN);
            K.sweep(pr, [[2.34, 1.5, 0.42], [2.2, 1.5, 0.34], [2.06, 1.56, 0.13]], RUB, IN); }
          // the bulkhead's brake servo with its master cylinder; the trays' battery and bottles
          K.cyl([1.03, 1.98, -0.62], [1.13, 1.98, -0.62], 0.11, FIN, oo({ n: 5, capA: null }));
          K.cyl([1.13, 1.98, -0.62], [1.27, 1.98, -0.62], 0.03, ALU, oo({ n: 3, capA: null }));
          K.box(1.2, 2.0, -0.62, 0.1, 0.06, 0.07, 0, PLA, [0.75, 0.6, 0.15], true, IN);
          K.deli('akumulator', () => {
          K.box(1.6, 1.89, -0.93, 0.26, 0.17, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN);
          for (const [x, c] of [[1.51, [0.55, 0.08, 0.07]], [1.69, ST]]) K.box(x, 2.06, -0.93, 0.035, 0.02, 0.035, 0, c, null, true, IN);
          K.bar([1.51, 2.07, -0.93], [1.04, 2.02, -0.8], 0.011, [0.55, 0.08, 0.07], oo({ n: 3 }));
          if (hi) K.bar([1.69, 2.07, -0.93], [1.8, 1.89, -0.86], 0.011, RUB, oo({ n: 3 }));   // (Visoki: the earth cable)
          });
          K.box(1.7, 1.89, 0.93, 0.18, 0.17, 0.18, 0, PLA, [0.3, 0.55, 0.3], true, IN);
          K.box(1.34, 1.89, 0.93, 0.18, 0.17, 0.18, 0, PLA, [0.15, 0.3, 0.6], true, IN);
          K.bar([1.76, 2.05, 0.86], [2.36, 2.08, 0.5], 0.01, RUB, oo({ n: 3 }));
          if (hi) {
            K.cyl([1.9, 1.5, -0.15], [1.9, 1.5, -0.28], 0.045, [0.2, 0.3, 0.55], oo({ n: 6, capA: null }));   // the oil filter; the fuse box; the fuel line, the throttle's cable, the loom
            K.box(1.11, 1.98, 0.62, 0.14, 0.09, 0.24, 0, FIN, [0.2, 0.2, 0.22], true, IN);
            K.bar([1.03, 1.95, 0.2], [1.5, 2.03, 0.06], 0.01, ST, oo({ n: 3 })); K.bar([1.03, 2.08, -0.2], [1.5, 2.06, -0.06], 0.007, FIN, oo({ n: 3 }));
            K.bar([1.05, 2.1, -0.5], [1.05, 2.1, 0.55], 0.014, RUB, oo({ n: 3 }));
          }
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
        }
      },
    },
  });
})();
