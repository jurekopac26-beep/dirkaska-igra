/* Vehicle 'nosorogmt' — NOSOROG MT: a monster truck with a closed panel van shell on a tube chassis (invented; no real model). Signature
   features: 1) a tall closed van body, no side glass behind the doors, a sliding side door, 2) a short sloping nose under a raked
   windscreen, 3) twin rear doors with their windows, 4) a roof rack with a lamp bar, a tube bull bar, a stripe along the sides, 5) chrome
   rims in huge flotation tyres. L 5.00 W 3.20 H 3.28, wheelbase 3.40 (m). (GOLJAT's chassis and physics.) */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'nosorogmt', name: 'NOSOROG MT', cat: 'posebni', ord: 6, drive: 'AWD',
    desc: 'Pošastni tovornjak: zaprta lupina dostavnega kombija, kratek nos in visoka streha.',
    phys: { mass: 4800, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.5, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.8 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 250000, pk: 'open', field: ['nosorogmt'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (as GOLJAT's: 7 of its own through the field)
    expect: { t100: [4.45, 4.95], vmax: [150, 158], latG: [1.89, 1.99], d100: [28.2, 31.2] },   // (measured 4.71 / 152 / 1.94 / 29.7)
    // (its five panes (the windscreen, the twin rear doors' two windows, each its own (#2098 K227: RL, RR, 0.4 m left and right of the middle), the two door windows; a panel van, no side glass behind the doors); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.49, lz: 0, k: 'W' }, { id: 'RL', g: 1, lx: -0.99, lz: -0.25, k: 'RL' }, { id: 'RR', g: 1, lx: -0.99, lz: 0.25, k: 'RR' }, { id: 'DL', g: 2, lx: 0.21, lz: -0.67, k: 'DL' }, { id: 'DR', g: 3, lx: 0.21, lz: 0.67, k: 'DR' }],
    snd: { kind: 'v8s', hz: 0.74, loud: 1.4 },
    partNames: { tailgate: 'rear doors', headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.28, y0: 1.2,
      extra: {
        hood: { lx: 0.83, f: 0.3, y: 2.18 },
        doorL: { lx: 0.4, lz: -0.7, f: 0.3, y: 2.15 },
        doorR: { lx: 0.4, lz: 0.7, f: 0.3, y: 2.15 },
        bumperF: {},
        bumperR: {},
        tailgate: { z: 1, th: 0.7, m: 12, rW: 0.4, h: 0.3, lx: -0.99, lz: 0, f: 0.37, y: 2.35 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: -0.49, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: 0.49, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.55, y: 1.9 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.55, y: 1.9 },
      },
    },
    // the garage's parts (docs/deli.md), 36 of its 38. Left out: aero (the body stands 1.3 m up on an open tube chassis between two bar bumpers,
    // the wheels out past its sides under the flares: no lip, sill or diffuser has anything to sit on) and lovilci_blata (nothing of the
    // body stands behind the wheels, out there, to carry a flap)
    mounts: {
      platisca: {}, zavore: { s: 1 }, matice: { k: 8, r: 0.24 },
      // the nose: the lamps in their own outline, the grille between them, the indicators under them; the extra lamps on the bumper and the bull bar
      zarometi: { x: 2.465, y0: 1.84, lean: 0, zc: 0.78, yc: 1.84, s: 0.9, hosts: ['headL', 'headR'], shape: [[-0.19, -0.1], [0.19, -0.1], [0.19, 0.1], [-0.19, 0.1]], bulge: 0, ringW: 0.008 },
      maska: { x: 2.462, y0: 1.78, lean: 0, yc: 1.78, w: 1.04, h: 0.3, comb: 2 },
      zmigavci: { front: { x: 2.463, y: 1.62, z: 0.78, w: 0.36, h: 0.06, part: 'body' }, side: { x: 2.3, y: 1.83, z: 1.136, host: 'body' }, rear: { x: -2.552, y: 1.43, z: 0.8, part: 'bumperR' } },
      relijske_luci: { bumper: [2.514, 1.43, 0.85], nose: [2.53, 2.15], foot: 2.0, feet: 0.5, intake: [2.52, 1.335, 1.2, 0.05], roof: [0.8, 0.6], pod: [2.635, 1.62, 2.08, 0.62], part: 'bumperF' },
      hauba: { x0: 1.66, x1: 2.44, w: 0.9, bulge: 0.6, rel: true, cells: 2 },
      // the sides: the doors, the mirrors on the sills of their windows, the fuel cap behind
      vrata: { x: [0.22, 0.86], y: [1.39, 2.24], handle: [0.4, 2.2, 1.15, 0.18, 0.04], win: [[0.24, 0.06], [0.83, 0.06], [0.83, 0.88], [0.24, 0.88]], rub: 1.55, crease: [1.5, 1.6], netIn: 0.007, rubSide: true,
        zadaj: { host: ['body', 'body'], x: [-1, 0.2], handle: [-0.85, 2.14, 1.16, 0.16, 0.04], win: null } },
      ogledala: { x: 1.04, y: 2.45, z: 1.32, w: 0.12, h: 0.22, d: 0.16, z0: 1.1 },
      zamasek: { x: -2.3, y: 1.83, z: 1.133, r: 0.045 },
      // the roof: the hatch and the scoop under the rack's cross bars, the aerials beside them, the wing at the tail
      streha: { x0: -2.2, x1: 0.5, xf: 0.24, xr: -0.28, part: 'body' }, stresna_zajemalka: { x: 0.24, z: 0, back: -0.46, part: 'body' },
      antena: { x: -0.65, z: 0.6, fin: [-1.65, 0], front: [0.15, 0.6], whip: -0.6, part: 'body' }, krilo: { x: -2.38, w: 0.95, part: 'body', s: 1.4 },
      // the tail: the lamps in their upright surrounds, the twin doors' panel and windows, the exhaust's tips, the hooks on both bumpers
      zadnje_luci: { x: -2.472, zc: 0.9, yc: 1.9, w: 0.14, h: 0.3, s: 1.4, shape: [[-0.09, -0.28], [0.09, -0.28], [0.09, 0.28], [-0.09, 0.28]], hosts: ['tailL', 'tailR'], bar: { x: -2.49, y: 1.95, w: 0.78, part: 'tailgate' } },
      prtljaznik: { x: [-2.48, -2.48], face: [-2.488, 1.66, 2.3], w: 0.78, part: 'tailgate' },
      zaluzije: { x0: -2.486, y0: 2.36, x1: -2.486, y1: 2.85, w: 0.74, part: 'tailgate' },
      auspuh: { x: -2.5, y: 1.2, z: 0.33, r: 0.044, len: 0.12, part: 'body', drum: 1.272, pipe: 1.3, drumX: -2.2, pipeX: -1.2, valve: true, hang: 1.325 },
      vlecne_kljuke: { f: [2.52, 1.43, 0.46], r: [-2.55, 1.43, 0.5] },
      // the paint and what lies on it
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.15, 0.28], a: [70, 125] },
      crte: { z: [0.3, 0.5], x: [[1.66, 2.44], [-2.3, 0.5]], dy: 0.8 }, soncni_pas: { x: [0.87, 0.99] },
      nalepke: { side: [[-0.9, 0.18], [0.24, 0.95]], y: [1.4, 1.95], hood: { x: [1.68, 2.36], z: [0.3, 0.72] }, roof: { x: [-2.3, 0.45] } },
      // under the bonnet and in the chassis (the bigger intercooler ahead of the radiator, behind the grille: clear of the fan)
      filter_zraka: { x: 1.76, y: 1.952, z: 0.46 }, akumulator: { x: 1.9, y: 1.98, z: -0.68 }, turbo: { x: 2.22, y: 1.8, z: -0.5, twin: [-0.01, 0.08], ic: [2.42, 1.75, -0.3] }, cip: { x: 1.7, y: 1.98, z: -0.62 },
      vzmeti: { in: 0.71, top: 1.75, seat: [0.88, 0.92] }, amortizerji: { in: 0.63, top: 1.75 }, stabilizatorji: { in: 0.6, floor: 1.08 }, dim_gum: {},
    },
    // the look (KIT API v1; look units = metres): one loft from the rear hatch to the nose, the box under the flat roof (glass all round),
    // the bonnet, the square nose; under it GOLJAT's tube chassis (rails, axles, links, four coil-overs a side), the cage, the driver
    look: {
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block over a big vehicle's 1200: the engine bay and the underside, for the garage's view from below; not drawn while the van is whole)
      body: { len: 5, wid: 3.2, roofY: 3.18,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.48, 1.1, 1.3, 2.3, 0.98, 3.04, 0.08, 'r', 0.08],     // the tail's face: the twin rear doors
          [-2.38, 1.13, 1.3, 2.32, 1.0, 3.14, 0.09, 'r', 0.08],          // the roof's rear edge
          [0.2, 1.14, 1.3, 2.32, 1.0, 3.14, 0.09, 'r', 0.08],            // the door window's rear edge (the panel side behind it)
          [0.85, 1.14, 1.3, 2.32, 1.0, 3.12, 0.08, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [1.62, 1.15, 1.3, 2.24, 1.0, 2.3, 0.05, 'b', 0.08],            // the windscreen's base: the short bonnet from here
          [2.2, 1.14, 1.31, 2.14, 0.99, 2.18, 0.04, 'b', 0.08],
          [2.46, 1.11, 1.33, 2.04, 0.96, 2.07, 0.03, 'b', 0.08]],        // the nose
        eye: { x: 0.55, y: 2.9, near: 0.25, tilt: 0.1, style: 'closed' },
        engine: [1.95, 2.3], crush: { x0: -2.3, x1: 0.85, z: 0.98 } },
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.85, 0.86, 0.9] },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62),
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4), LED = [0.95, 0.96, 1.0];
        // ---- the shell: glass all round under the roof, the windscreen; the doors and the bonnet by the loft's own regions, the hatch
        //      the rear cap's upper part ----
        // (the front arches wider and the tubs' inner walls further in than the kit's: the front tyres clear of both at full lock, 0.6 rad)
        const AF = { x: K.fx - 0.02, r: 0.997, y: 0.8 }, wz = K.body.wz; K.body.wz = wz + 0.25;
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (k === 2 && (e === 2 || e === 6)) return G;
          return P;
        }, { floor: false, arches: [AF, { x: K.rx }], caps: { front: { col: P, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: P, cut: 1.62, low: 'body', high: 'tailgate', win: [[-0.7, -0.1, 2.38, 2.82], [0.1, 0.7, 2.38, 2.82]] } },
          regions: [{ part: 'doorL', x: [0.2, 1.62], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [0.2, 1.62], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [1.62, 2.7], bands: ['edge', 'crown'], top: true }] });
        K.body.wz = wz;
        const DC = L.decal;
        // the pillars over the glass (B behind the door, C, D at the tail), the broad stripe along the sides (under the windows), its thin
        // line under it; the doors' shut lines and handles
                DC.side([[-2.44, 1.98], [2.44, 1.98], [2.44, 2.16], [-2.44, 2.16]], S);
        DC.side([[-2.44, 2.62], [0.2, 2.62], [0.2, 2.66], [-2.44, 2.66]], S);
        const wC = (x) => L.prop(x, 'w');
        const face = (sd, poly, col, lift, o) => { const pts = poly.map(p => [p[0], p[1], sd * (wC(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        let vr2 = 0;
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          face(sd, [[1.6, 1.81], [1.62, 1.81], [1.62, 2.24], [1.6, 2.24]], LINE, 0.014, { host: dr });   // (from the wheel arch's rim up)
          face(sd, [[0.2, 1.39], [0.22, 1.39], [0.22, 2.95], [0.2, 2.95]], LINE, 0.014, { host: dr });
          face(sd, [[-1.0, 1.39], [-0.98, 1.39], [-0.98, 2.95], [-1.0, 2.95]], LINE, 0.014, { part: 'body' });   // (the sliding door's shut lines, its rail)
          face(sd, [[-1.0, 2.93], [0.2, 2.93], [0.2, 2.95], [-1.0, 2.95]], LINE, 0.014, { part: 'body' });
          const rh = () => K.rect(-0.85, 2.14, sd * 1.157, 0.16, 0.04, B, { dir: f, part: 'body' });
          if (sd < 0) vr2 = K.deli('vrata2', rh); else if (!vr2) rh();   // (the sliding door's: mounts.vrata.zadaj)
          K.hinge(dr, [1.6, 1.42, sd * 1.15], [1.6, 2.24, sd * 1.15]);
        }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.4, 2.2, sd * 1.157, 0.18, 0.04, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the front doors' handles)
        K.hinge('hood', [1.64, 2.31, -0.9], [1.64, 2.31, 0.9]);
        K.hinge('tailgate', [-2.47, 2.1, -0.98], [-2.47, 2.9, -0.98]);
        // ---- the hatch: its two windows (each a pane of its own over its opening in the cap), the handle; the tail lamps upright on its corners (their black surrounds on it) ----
        for (const sd of [-1, 1]) K.rect(-2.487, 2.6, sd * 0.4, 0.62, 0.46, G, { dir: '-x', part: 'tailgate' });
        K.rect(-2.487, 2.15, 0, 0.02, 1.6, LINE, { dir: '-x', part: 'tailgate' });
        K.rect(-2.488, 2.1, 0.1, 0.14, 0.05, B, { dir: '-x', part: 'tailgate' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.488, 1.9, sd * 0.9, 0.18, 0.56, B, { dir: '-x', host: tp }); K.tailLamp(-2.49, 1.9, sd * 0.9, 0.14, 0.5, { host: tp }); } });
        // ---- the nose: four round lamps (two a side in their chrome frames: the lamps' parts), the grille between them, the indicators;
        //      the chrome bumpers, the tube bull bar on the front one; the lamp bar on the roof's front edge ----
        K.part('body', () => {
          K.deli('maska', () => K.grille(2.462, 1.78, 0, 0.9, 0.24, { slats: 3, frame: CH, frameH: 0.03, slatCol: [0.42, 0.43, 0.46] }));
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.463, 1.62, sd * 0.78, 0.36, 0.06, K.rgb(0xff9a1e)); });
        });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
          K.rect(2.463, 1.84, sd * 0.78, 0.44, 0.26, B, { host: hp }); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.47, 1.84, sd * 0.78, 0.1, { shape: 'rect', w: 0.38, h: 0.2, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          { const A = 2.45, E = 2.52, T = 1.56, ring = (s) => [[A, 1.3, 0.74 * s], [E, 1.3, 0.74 * s], [E, T, 1.13 * s], [A, T, 1.13 * s]], R = ring(1), Q = ring(-1);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.face([Q[i], Q[j], R[j], R[i]], CH); } K.face([R[0], R[1], R[2], R[3]], CH); K.face([Q[3], Q[2], Q[1], Q[0]], CH); }   // (its ends slant in downwards: clear of the steered tyres);
          for (const sd of [-1, 1]) { K.bar([2.52, 1.56, sd * 0.62], [2.6, 2.0, sd * 0.55], 0.045, CH, { n: 5 }); K.bar([2.52, 1.4, sd * 0.3], [2.6, 2.0, sd * 0.3], 0.04, CH, { n: 5 }); }
          K.bar([2.6, 2.0, -0.55], [2.6, 2.0, 0.55], 0.045, CH, { n: 5 });
        }, { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        K.part('bumperR', () => K.box(-2.515, 1.3, 0, 0.07, 0.26, 2.26, 0, CH), { hinge: [[-2.48, 1.4, -1.0], [-2.48, 1.4, 1.0]] });
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-2.2, 3.22, sd * 0.86], [0.6, 3.22, sd * 0.86], 0.03, D, { n: 4 });   // (the roof rack: two rails, cross bars, its feet)
          for (const x of [-2.1, -1.3, -0.5, 0.3]) { K.bar([x, 3.22, -0.86], [x, 3.22, 0.86], 0.025, D, { n: 4 }); for (const sd of [-1, 1]) K.bar([x, 3.12, sd * 0.86], [x, 3.22, sd * 0.86], 0.025, D, { n: 4 }); }
          K.box(0.62, 3.16, 0, 0.14, 0.12, 1.6, 0, D);   // (its top at 3.28: under the garage lane's beams)
          for (let i = 0; i < 4; i++) K.rect(0.692, 3.22, -0.54 + i * 0.36, 0.26, 0.08, LED, { dir: 'x' });
        });
        // ---- the garage's parts with nothing stock in their place ----
        for (const id of ['relijske_luci', 'vlecne_kljuke', 'antena', 'zaluzije', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        K.part('hood', () => K.deli('hauba', () => {}));
        K.part('tailgate', () => K.deli('prtljaznik', () => {}));
        K.part('body', () => { for (const id of ['krilo', 'streha', 'stresna_zajemalka', 'ogledala', 'auspuh']) K.deli(id, () => {}); });   // (the stock exhaust's ends are in the underside)
        // ---- the flares over all four wheels ----
        K.part('body', () => { for (const sd of [-1, 1]) {
          K.flare(AF.x, AF.r, 1.11, sd * 1.07, sd * 1.25, FLR, { y: AF.y, a0: 0.82, a1: Math.PI - 0.75, n: 4 });   // (the front ones along the wider arch)
          K.flare(K.rx, 0.92, 1.03, sd * 1.07, sd * 1.25, FLR, { a0: 0.75, a1: Math.PI - 0.75, n: 5 }); } });
        // ---- the tube chassis (GOLJAT's): rails, cross tubes, the axles with their differentials, the links, the drive line; two coil-over
        //      shocks a wheel ----
        K.part('body', () => {
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          for (const sd of [-1, 1]) {
            bar([0.92, 1.08, sd * 0.5], [-2.4, 1.08, sd * 0.5], 0.055, CHS, 5);                          // the rail; in front it runs in and up, between the steered tyres (clear of them at full lock, 0.6 rad)
            bar([0.92, 1.08, sd * 0.5], [1.25, 1.18, sd * 0.24], 0.045, CHS, 5); bar([1.25, 1.18, sd * 0.24], [2.4, 1.18, sd * 0.24], 0.04, CHS, 5);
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
          bar([0.0, 0.87, 0.12], [1.52, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]); bar([0.02, 0.87, 0.12], [-1.48, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]);   // (the two shafts meet in the transfer case)
          const coil = (A, Bp, t0, t1, rs, n, rb) => { const at = (t) => [0, 1, 2].map(i => A[i] + (Bp[i] - A[i]) * t); K.bar(A, Bp, rb || 0.06, CH, { n: 4 }); K.bar(at(t0), at(t1), rs, S, { n }); };
          // (the coils' feet stand on perches welded to the axle; the front pairs close together and inboard, leaning out to the tower: clear of the tyres at full lock)
          for (const sd of [-1, 1]) {
            K.box(K.fx, 0.9, sd * 0.305, 0.38, 0.1, 0.16, 0, CHS); K.box(K.rx, 0.83, sd * 0.56, 0.64, 0.07, 0.16, 0, CHS);
            for (const dx of [-0.1, 0.1]) coil([K.fx + dx, 1.0, sd * 0.312], [K.fx + dx, 1.95, sd * 0.575], 0, 0.3, 0.085, 5, 0.04);
            for (const dx of [-0.24, 0.24]) coil([K.rx + dx, 0.9, sd * 0.56], [K.rx + dx * 1.3, 1.95, sd * 0.44], 0, 0.36, 0.11, 5);
            K.bar([K.rx - 0.35, 1.95, sd * 0.44], [K.rx + 0.35, 1.95, sd * 0.44], 0.045, CHS, { n: 4 }); bar([K.rx, 1.08, sd * 0.5], [K.rx, 1.95, sd * 0.45], 0.032);   // (the rear tower: a tube over the pair, its post on the rail)
          }
        });
        // ---- inside (through the glass): the cage, the seat, the helmeted driver; the dashboard ----
        // (the legs and the front struts, which show under the shell and at the windscreen's edge, in the outer block; the hoop's top and the two
        // rails under the roof in the inner one: behind the opaque glass they show only once a part is off or a pane broken)
        K.cage([[[0.22, 1.34, -0.86], [0.22, 3.02, -0.8]], [[0.22, 1.34, 0.86], [0.22, 3.02, 0.8]], [[1.5, 2.3, -0.88], [0.88, 3.02, -0.82]], [[1.5, 2.3, 0.88], [0.88, 3.02, 0.82]]],
        0.035, CHS, { n: 5, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.cage([[[0.22, 3.02, -0.8], [0.22, 3.02, 0.8]], [[0.22, 3.02, -0.8], [0.88, 3.02, -0.82]], [[0.22, 3.02, 0.8], [0.88, 3.02, 0.82]]],
        0.035, CHS, { n: 5, noCrush: true, noDent: true, part: 'body' });
        K.inner(() => K.part('body', () => { for (const [x, z, d] of [[0.66, 0, 'x'], [0.24, 0, '-x'], [0.45, 0.21, 'z'], [0.45, -0.21, '-z']]) K.rect(x, 1.675, z, 0.42, 0.69, D, { dir: d });   // (the seat's stand: its four sides)
          for (const [x, y, z, w, h, d] of [[1.26, 2.145, 0, 1.9, 0.29, '-x'], [1.4, 2.145, 0.95, 0.28, 0.29, 'z'], [1.4, 2.145, -0.95, 0.28, 0.29, '-z'], [1.4, 2.29, 0, 0.28, 1.9, 'y'], [1.4, 2.0, 0, 0.28, 1.9, '-y']]) K.rect(x, y, z, w, h, SEAT, { dir: d }); }));   // (the dashboard: without its side against the firewall)
        K.rect(-1.13, 2.03, 0, 2.6, 2.08, [0.04, 0.04, 0.045], { dir: 'y', part: 'body' });   // (the load floor behind the seat, over the shocks' towers: seen through a broken rear window)
        K.seat(0.45, 2.14, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = 0.53, hy = 2.86, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, null, HC, { inner: true });   // (the helmet in the inner block, as the rails: seen neither through the glass nor from below, over the seat; no lower cap: over the shoulders)
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.28, 0.19, 0.11), tr(2.7, 0.23, 0.13)], SU, null, SU);   // (none here either: over the cushion)
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.64, sd * 0.24], [0.95, 2.36, sd * 0.2], 0.05, SU, { n: 4, inner: true });   // (the arms: the inner block too)
        }, { noCrush: true, noDent: true });
        // ---- the engine bay (the inner block: seen once the bonnet is off): the short nose of a van, so the V8's back half stands under a
        //      cover in the cab. The firewall; the block with its pan, the two banks (iron, the heads, the valve covers), the blower in the
        //      valley with its duct from the air filter's drum on the right tray; the belt drive in front (the crank's, the blower's pulley,
        //      the water pump with its fan, the alternator); four primaries a side down into a collector, on under the floor; the radiator
        //      with its tanks, cap and hoses; the trays over the shock tops, the battery on the left one; the brake servo with its fluid,
        //      the washer's bottle. Visoki: the plugs' leads, the ribs, the lower hose, the oil filter, the fuse box, the fine lines ----
        { const o = { inner: true, part: 'body' }, oo = (x) => Object.assign(x, o), od = (d) => Object.assign({ dir: d }, o), hi = !!K.hi;
          const IRON = [0.24, 0.26, 0.3], ALU = [0.5, 0.51, 0.54], RED = [0.62, 0.1, 0.08], ST = [0.4, 0.41, 0.43], RUB = [0.1, 0.1, 0.11], CORE = [0.42, 0.44, 0.47], FIN = [0.12, 0.12, 0.13],
            TANK = [0.17, 0.17, 0.17], PLA = [0.8, 0.82, 0.78], WALL = [0.27, 0.27, 0.29], HDR = [0.56, 0.5, 0.44];
          K.rect(1.59, 1.83, 0, 1.24, 0.18, WALL, od('x')); K.rect(1.59, 1.54, 0, 0.84, 0.4, WALL, od('x'));                                                    // the firewall, between the tubs
          K.rect(1.59, 2.105, 0, 1.96, 0.37, WALL, od('x'));   // (its upper part over the tubs too)
          // (a box's sides that show: the ones against the firewall or under the next piece are left out)
          const slab = (cx, y, sx, sy, sz, col, dirs) => { for (const d of dirs) K.rect(cx + (d === 'x' ? sx / 2 : d === '-x' ? -sx / 2 : 0), y + (d === 'y' ? sy : sy / 2), d === 'z' ? sz / 2 : d === '-z' ? -sz / 2 : 0, d === 'x' || d === '-x' ? sz : sx, d === 'y' ? sz : sy, col, od(d)); };
          slab(1.41, 1.33, 0.35, 0.67, 0.62, SEAT, ['-x', 'z', '-z', 'y']);                                     // the cover over the engine's back, in the cab under the dashboard
          slab(1.85, 1.34, 0.5, 0.12, 0.3, [0.19, 0.2, 0.23], ['x', 'z', '-z']);                          // the oil pan
          slab(1.85, 1.46, 0.52, 0.26, 0.4, IRON, ['x', 'z', '-z', 'y']);                                      // the crankcase
          const bk = (sd, d, t) => [1.6 + 0.7071 * (d - t), sd * (0.09 + 0.7071 * (d + t))];                  // (a bank's section: d up its axis, t across it, outboard: [y, z])
          const br = (sd, x0, x1, d, hw) => { const a = bk(sd, d, -hw), b = bk(sd, d, hw); return [[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]]; };
          for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z';
            K.skin([br(sd, 1.6, 2.1, 0, 0.1), br(sd, 1.6, 2.1, 0.17, 0.1), br(sd, 1.6, 2.1, 0.27, 0.1)], (k) => k ? ALU : IRON, null, ALU, o);   // the bank and its head
            K.skin([br(sd, 1.62, 2.08, 0.27, 0.082), br(sd, 1.63, 2.07, 0.34, 0.07)], RED, null, RED, o);                                      // its valve cover
            for (let i = 0; i < 4; i++) { const x = 1.67 + i * 0.12, p = bk(sd, 0.22, 0.09);                    // the primaries, into the collector
              K.bar([x, p[0], p[1]], [x - 0.03, 1.5, sd * 0.33], 0.027, HDR, oo({ n: 3 }));
              if (hi) { const c = bk(sd, 0.345, 0.02), e = bk(sd, 0.29, 0.105); K.bar([x, c[0], c[1]], [x, e[0], e[1]], 0.009, RUB, oo({ n: 3 })); } }   // (the plug's lead over the cover)
            K.cyl([2.06, 1.5, sd * 0.33], [1.6, 1.44, sd * 0.33], 0.046, HDR, oo({ n: 5, capA: HDR, capB: null }));
            K.box(1.925, 1.95, sd * 0.67, 0.67, 0.03, 0.58, 0, ST, null, false, o);                             // the tray over the shocks' tops and the tub
            if (hi) { for (const x of [1.7, 1.78, 1.86, 1.94]) K.rect(x, 1.98, sd * 0.1415, 0.014, 0.18, FIN, od(f));   // (the blower's ribs)
              const c = bk(sd, 0.345, -0.03); K.bar([1.66, c[0], c[1]], [2.03, c[0], c[1]], 0.011, RUB, oo({ n: 3 })); }   // (the leads' loom along the cover)
          }
          slab(1.82, 1.7, 0.42, 0.18, 0.2, ST, ['x', 'z', '-z']);                                         // the manifold in the valley
          slab(1.82, 1.88, 0.4, 0.2, 0.28, ALU, ['x', 'z', '-z', 'y']);                                        // the blower's case, its lid, its nose
          K.box(1.79, 2.08, 0, 0.26, 0.05, 0.2, 0, FIN, null, true, o);
          K.cyl([2.02, 1.98, 0], [2.13, 1.98, 0], 0.05, ALU, oo({ n: 5, capA: null, capB: null }));
          // the belt drive: the timing cover, the pulleys, the belt's two runs, the pump, the fan before the radiator, the alternator
          slab(2.12, 1.48, 0.03, 0.34, 0.32, ALU, ['x', 'z', '-z', 'y']);
          K.tubeX(2.13, 2.18, 1.54, 0, 0.085, 6, FIN, ST, o); K.tubeX(2.13, 2.18, 1.98, 0, 0.07, 6, FIN, ST, o);
          for (const sd of [-1, 1]) K.rect(2.155, 1.76, sd * 0.077, 0.036, 0.44, RUB, od(sd < 0 ? '-z' : 'z'));
          K.cyl([2.13, 1.76, 0], [2.235, 1.76, 0], 0.045, ALU, oo({ n: 4, capA: null, capB: null }));
          K.rect(2.24, 1.76, 0, 0.42, 0.07, ALU, od('-x')); K.rect(2.24, 1.76, 0, 0.07, 0.42, ALU, od('-x'));
          K.bar([2.21, 1.76, 0], [2.32, 1.76, 0], 0.25, FIN, oo({ n: hi ? 8 : 6 }));
          K.cyl([2.1, 1.93, 0.27], [2.2, 1.93, 0.27], 0.065, ALU, oo({ n: 5, capB: FIN }));
          K.bar([2.09, 1.8, 0.16], [2.13, 1.9, 0.25], 0.02, ST, oo({ n: 3 }));                                 // (its bracket)
          // the duct from the filter's drum on the right tray to the blower's lid
          K.deli('filter_zraka', () => { K.cyl([1.76, 1.98, 0.68], [1.76, 2.1, 0.68], 0.12, RUB, oo({ n: 8, capA: null, capB: [0.2, 0.2, 0.22] }));
            const pr = [0, 1, 2, 3, 4].map(i => [0.045 * Math.cos(i * Math.PI * 0.4), 0.045 * Math.sin(i * Math.PI * 0.4)]);
            K.sweep(pr, [[1.79, 2.1, 0.08], [1.79, 2.1, 0.3], [1.77, 2.05, 0.58]], RUB, o);
            if (hi) K.cyl([1.76, 2.1, 0.68], [1.76, 2.115, 0.68], 0.025, ALU, oo({ n: 5, capA: null })); });   // (its nut)
          const FZ = (K.fitted && K.fitted.filter_zraka) || 0;                                                 // (the garage's filter: it stands on the tray's inner half)
          if (FZ === 7) K.box(1.9, 1.975, 0.47, 0.08, 0.04, 0.2, 0, ST, null, true, o);                       // (the twin cones' stand: their plenum on the tray)
          if (FZ === 10) K.box(1.925, 1.975, 0.44, 0.13, 0.055, 0.05, 0, ST, null, true, o);                  // (the turned cone's bracket: its tail and the black pipe on the tray)
          // the radiator: its core and fins, its top tank, cap, hoses; the overflow's bottle
          slab(2.36, 1.42, 0.08, 0.6, 1.3, CORE, ['x', '-x', 'z', '-z']); K.face([[2.32, 1.42, -0.65], [2.4, 1.42, -0.65], [2.4, 1.42, 0.65], [2.32, 1.42, 0.65]], CORE, { inner: true, part: 'body' });
          for (const y of hi ? [1.5, 1.58, 1.66, 1.74, 1.82, 1.9, 1.98] : [1.58, 1.74, 1.9]) K.rect(2.3195, y, 0, 1.24, 0.02, FIN, od('-x'));
          K.box(2.36, 2.02, 0, 0.1, 0.035, 1.22, 0, TANK, null, true, o);
          K.cyl([2.36, 2.055, 0.3], [2.36, 2.075, 0.3], 0.03, ALU, oo({ n: 5, capA: null }));
          { const pr = [[-0.024, -0.024], [0.024, -0.024], [0.024, 0.024], [-0.024, 0.024]];
            K.sweep(pr, [[2.1, 1.82, -0.1], [2.18, 1.96, -0.24], [2.33, 2.0, -0.36]], RUB, o);
            if (hi) K.sweep(pr, [[2.33, 1.5, 0.42], [2.22, 1.5, 0.36], [2.12, 1.56, 0.15]], RUB, o); }
          K.box(2.17, 1.98, 0.8, 0.14, 0.12, 0.2, 0, PLA, [0.3, 0.55, 0.3], true, o);
          // the firewall's: the brake servo with its master cylinder and fluid, the washer's bottle; the battery and its cable
          K.cyl([1.59, 2.07, -0.42], [1.67, 2.07, -0.42], 0.095, FIN, oo({ n: 6, capA: null }));
          K.box(1.73, 2.0502, -0.42, 0.12, 0.0396, 0.0396, 0, ALU, null, true, o);                           // (no underside: over the tray)
          K.box(1.73, 2.09, -0.42, 0.09, 0.05, 0.06, 0, PLA, [0.75, 0.6, 0.15], true, o);
          K.box(2.17, 1.98, -0.8, 0.14, 0.12, 0.2, 0, PLA, [0.15, 0.3, 0.6], true, o);
          K.deli('akumulator', () => { K.box(1.9, 1.98, -0.68, 0.24, 0.16, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            for (const [x, c] of [[1.83, RED], [1.97, FIN]]) K.box(x, 2.14, -0.68, 0.03, 0.02, 0.03, 0, c, null, true, o);
            K.bar([1.83, 2.15, -0.68], [1.6, 2.08, -0.72], 0.012, [0.55, 0.08, 0.07], oo({ n: 3 }));
            if (hi) K.bar([1.97, 2.15, -0.68], [2.05, 1.985, -0.55], 0.012, RUB, oo({ n: 3 })); });             // (the earth, to the tray)
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's other hidden parts: none stock)
          if (hi) {
            K.box(1.64, FZ ? 1.98 : 2.0, FZ ? 0.74 : 0.42, 0.1, 0.12, 0.2, 0, FIN, [0.2, 0.2, 0.22], true, o);   // (the fuse box; a garage filter fitted: on the tray's outer half, where the stock drum was)
            K.bar([1.6, 2.2, -0.85], [1.6, 2.2, 0.85], 0.014, RUB, oo({ n: 3 }));                               // (the loom along the firewall)
            K.bar([1.6, 1.86, -0.12], [1.68, 1.86, -0.14], 0.012, ST, oo({ n: 3 })); K.bar([1.6, 2.14, -0.12], [1.7, 2.11, -0.06], 0.008, FIN, oo({ n: 3 }));   // (the fuel line, the throttle's cable)
            K.bar([2.17, 2.08, 0.72], [2.36, 2.065, 0.32], 0.009, RUB, oo({ n: 3 }));                            // (the overflow's hose)
            K.cyl([1.98, 1.52, -0.19], [1.98, 1.52, -0.275], 0.04, [0.2, 0.3, 0.55], oo({ n: 5, capA: null }));   // (the oil filter)
          }
        }
        // ---- the underside, for the garage's view from below (the lift): the sub-range 'dno' of the body, in the INNER block (nothing of it
        //      is drawn while the van is whole; the outer shell stays triangle for triangle). The van's floor sheet between the tubs with
        //      its ribs, the panel and the skid plate under the engine; the exhaust from both collectors, inside the rails, through two
        //      silencers to the tail; the fuel tank in its straps ahead of the rear axle; the shaft from the engine to the
        //      gearbox, its cross member; the middle cross tubes, the upper links, the covers and the pinion brakes on both differentials with
        //      their lines, the tie rods. Visoki: more ribs, the plate's slots, the fuel line, the slip joints, the steering rams, the limit
        //      straps, the gearbox's pan, the silencers' clamps ----
        K.part('body', () => {
          const PAN = [0.15, 0.15, 0.16], RIB = [0.21, 0.21, 0.22], ST = [0.5, 0.5, 0.53], ALU = [0.56, 0.57, 0.6], LN = [0.6, 0.61, 0.64], RED = [0.72, 0.1, 0.08], YEL = [0.85, 0.68, 0.1], FU = [0.24, 0.34, 0.6], EX = [0.46, 0.42, 0.38];
          const down = (x0, x1, z0, z1, y, col) => K.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);   // (a flat piece facing the road)
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
          down(-0.86, 0.88, -1.04, 1.04, 1.325, PAN); down(0.88, 0.92, -0.62, 0.62, 1.325, B); down(-2.44, -0.86, -0.62, 0.62, 1.325, PAN);    // the floor: between the wheels, between the rear tubs
          // under the engine: waisted between the steered tyres
          for (const [a, za, b, zb] of [[0.92, 0.62, 1.0, 0.62], [1.0, 0.62, 1.3, 0.35], [1.3, 0.35, 2.14, 0.35], [2.14, 0.35, 2.44, 0.62]]) K.face([[a, 1.325, -za], [b, 1.325, -zb], [b, 1.325, zb], [a, 1.325, za]], B);
          // the inner wings: a sheet in an arc 6 cm over the front tyre, from the waisted panel to the tub's wall (clear of the tyre at full lock, the body let down)
          for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const q = (j) => { const t = (142 - j * 104 / 6) * Math.PI / 180; return [K.fx + 0.91 * Math.cos(t), 0.84 + 0.91 * Math.sin(t)]; }, [a, ya] = q(i), [b, yb] = q(i + 1);
            K.face(sd > 0 ? [[a, ya, 0.35], [b, yb, 0.35], [b, yb, 0.39], [a, ya, 0.39]] : [[a, ya, -0.39], [b, yb, -0.39], [b, yb, -0.35], [a, ya, -0.35]], B); }
          for (const x of [-0.5, 0.5]) down(x - 0.04, x + 0.04, -1.02, 1.02, 1.318, RIB);
          down(1.55, 2.28, -0.2, 0.2, 1.17, ALU);                                              // the skid plate, its lip up to the front cross tube
          K.face([[2.28, 1.17, -0.2], [2.42, 1.27, -0.2], [2.42, 1.27, 0.2], [2.28, 1.17, 0.2]], ALU);
          for (const sd of [-1, 1]) K.rect(1.915, 1.245, sd * 0.2, 0.73, 0.15, ALU, { dir: sd > 0 ? 'z' : '-z' });
          { const T = [0.2, 0.21, 0.23]; for (const [x, z, d, w] of [[-0.37, -0.13, 'x', 0.36], [-0.87, -0.13, '-x', 0.36], [-0.62, 0.05, 'z', 0.5], [-0.62, -0.31, '-z', 0.5]]) K.rect(x, 1.16, z, w, 0.32, T, { dir: d }); down(-0.87, -0.37, -0.31, 0.05, 1.0, T); K.rect(-0.62, 1.32, -0.13, 0.5, 0.36, T, { dir: 'y' }); }   // the fuel tank (its top too: the floor over it faces only the road, so an open door or the rear doors show it), its straps
          for (const x of [-0.76, -0.48]) down(x - 0.02, x + 0.02, -0.31, 0.05, 0.997, ST);
          for (const x of [0.92, -0.22]) bar([x, 1.08, -0.5], [x, 1.08, 0.5], 0.05);              // the middle cross tubes (the front one carries the gearbox)
          bar([0.94, 1.1, 0], [1.4, 1.33, 0], 0.07, ST, 5);                                      // the shaft from the engine
          for (const sd of [-1, 1]) {                                                              // the exhaust, both sides
            bar([1.62, 1.44, sd * 0.33], [1.3, 1.24, sd * 0.3], 0.042, EX, 5);
            bar([1.32, 1.24, sd * 0.3], [0.6, 1.24, sd * 0.36], 0.042, EX, 5);
            K.cyl([0.62, 1.22, sd * 0.36], [0.02, 1.22, sd * 0.36], 0.08, ALU, { n: 6 });
            bar([0.04, 1.24, sd * 0.36], [-2.3, 1.24, sd * 0.33], 0.042, EX, 5);
            bar([-2.27, 1.245, sd * 0.33], [-2.42, 1.18, sd * 0.33], 0.044, CH, 5);
          }
          K.box(0.03, 0.82, 0.12, 0.46, 0.36, 0.3, 0, D);                                         // the transfer case: both shafts out of it
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1, px = X + dir * 0.31;
            for (const sd of [-1, 1]) bar([X + dir * 0.1, 0.99, sd * 0.18], [X + dir * 0.8, 1.1, sd * 0.24], 0.034);   // the upper links
            K.cyl([X - dir * 0.2, 0.84, 0.12], [X - dir * 0.27, 0.84, 0.12], 0.15, ALU, { n: 5, r2: 0.1, capA: null });   // the differential's cover
            K.cyl([px - 0.012, 0.846, 0.12], [px + 0.012, 0.846, 0.12], X > 0 ? 0.12 : 0.15, ST, { n: 6 });       // the pinion brake: its disc, its caliper
            K.box(px, 0.79, -0.02, 0.07, 0.11, 0.08, 0, RED);
            bar([X - dir * 0.32, 0.8, -0.34], [X - dir * 0.32, 0.8, 0.34], 0.022, ST, 3);          // the tie rod: short, its arms slanting out to the axle's ends (clear of the tyres at full lock, 0.6 rad)
            for (const sd of [-1, 1]) bar([X - dir * 0.32, 0.8, sd * 0.33], [X, 0.84, sd * 0.54], 0.024, ST, 3);
            bar(X > 0 ? [1.25, 1.135, -0.195] : [X + 0.27, 1.038, -0.468], [px, 0.9, -0.05], 0.009, B, 3);                    // the brake hose
          }
          bar([1.25, 1.135, -0.195], [0.9, 1.038, -0.468], 0.009, LN, 3); bar([0.9, 1.038, -0.468], [K.rx + 0.27, 1.038, -0.468], 0.009, LN, 3);           // the brake line, under the left rail's inner edge
          if (K.hi) {
            for (const x of [-0.25, 0, 0.25]) down(x - 0.03, x + 0.03, -1.0, 1.0, 1.319, RIB);
            for (const x of [-2.2, -1.9, -1.6, -1.3, -1.0]) down(x - 0.03, x + 0.03, -0.6, 0.6, 1.319, RIB);
            for (const x of [1.7, 1.9, 2.1]) down(x - 0.015, x + 0.015, -0.17, 0.17, 1.168, PAN);
            bar([-0.4, 1.04, 0.03], [-0.36, 1.04, 0.465], 0.009, FU, 3); bar([-0.36, 1.04, 0.465], [0.9, 1.04, 0.465], 0.009, FU, 3); bar([0.9, 1.04, 0.465], [1.25, 1.135, 0.188], 0.009, FU, 3); bar([1.25, 1.135, 0.188], [1.28, 1.33, 0.188], 0.009, FU, 3);   // the fuel line, along the right rail
            for (const [a, b] of [[[0.0, 0.87, 0.12], [1.52, 0.84, 0.12]], [[0.02, 0.87, 0.12], [-1.48, 0.84, 0.12]]]) bar(mix(a, b, 0.64), mix(a, b, 0.78), 0.058, ST, 4);   // the shafts' slip joints
            for (const X of [K.fx, K.rx]) {
              const dir = X > 0 ? -1 : 1, xt = X - dir * 0.32;
              K.cyl([xt, 0.8, -0.3], [xt, 0.8, 0.12], 0.045, RIB, { n: 4 });                       // the steering ram on the tie rod
              for (const sd of [-1, 1]) { const q = [[X - 0.02, 0.9, sd * 0.34], [X + 0.02, 0.9, sd * 0.34], [X + 0.02, 1.05, sd * 0.46], [X - 0.02, 1.05, sd * 0.46]]; K.face(sd > 0 ? q : q.reverse(), YEL); }   // the limit straps
            }
            down(0.32, 0.88, -0.15, 0.15, 0.926, ST);                                            // the gearbox's pan
            for (const sd of [-1, 1]) for (const x of [0.12, 0.52]) bar([x - 0.02, 1.22, sd * 0.36], [x + 0.02, 1.22, sd * 0.36], 0.086, ST, 6);   // the silencers' clamps
          }
        }, { sub: 'dno', noCrush: true, inner: true });
      },
    },
  });
})();
