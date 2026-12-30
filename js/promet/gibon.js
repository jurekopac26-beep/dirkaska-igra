/* Prometno vozilo 'gibon' (Promet JAZ, docs/promet-jaz.md) — GIBON: jeepney, podaljsan avto z dvema vzdolznima klopema zadaj in vstopom
   skozi zadnjo odprtino, 6.0 m, v prometu na progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: filipinski javni
   prevoz (Wikipedia, Jeepney; CAMPI 2024 gospodarska vozila): okoli 6 m dolg, 1.85 m sirok, 2 m visok, dizel, zadnji pogon, 12 do 20
   potnikov na klopeh vzdolz bokov, odprta okna brez stekel, streha s senčnikom nad vetrobranom, kromiran odbijac. Oblika lastna: dolg
   pokrov motorja, ozka maska z vodoravnimi letvami med okroglima zarometoma. Brez znamk, napisov, poslikav podjetij ali prevoznikov in
   logotipov: samo enobarvna ali dvobarvna karoserija in kromirane letve. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'gibon', name: 'GIBON', cat: 'mali', ord: 129, traffic: 'jaz',
    colors: [0xe8e4da, 0xe2b52c, 0x5a8fc8, 0xc8302a, 0xd6d8da],   // (krem, rumena, modra, rdeca, srebrna; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Jeepney z vzdolžnima klopema v javnem prevozu Južne in Jugovzhodne Azije.',
    // (a 3 l diesel's 75 kW in a long, heavy steel body; low gears for the stops)
    phys: { mass: 2100, a: 2.0, b: 1.7, kI: 1.1, kw: 75, redline: 3600, idle: 700, gears: [5.0, 2.9, 1.7, 1.0, 0.8], final: 4.5, rw: 0.36, cDrag: 0.6, len: 6.0, wid: 1.85, steerMax: 0.55,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.1, kv: 1.8, rmin: 7.5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer)
    stats: { power: 2, grip: 3, weight: 2, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.45, lz: 0, k: 'W' }],   // (šipe, core.js PANE, predloga P1: samo vetrobran; drugega stekla karoserija nima)
    snd: { kind: 'diesel', hz: 0.85, turbo: 0, loud: 1.0 },
    partNames: { hood: 'bonnet', headL: 'left head lamp', headR: 'right head lamp', grille: 'front grille', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate',
      wiperFront: 'windscreen wiper' },
    // the truck's set without its doors (a jeepney's cab is open at the sides): the bumpers, the mirrors; its own: the bonnet, each lamp,
    // the plate on the rear bumper, the wipers
    parts: { set: 'truck', drop: ['doorL', 'doorR'], ht: 2.05, y0: 0.45,
      extra: {
        hood: { lx: 0.73 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.08, lx: 0.97, lz: -0.65, y: 0.97 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.08, lx: 0.97, lz: 0.65, y: 0.97 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.33, h: 0.04, lx: 0.97, lz: 0, y: 0.95 },   // (the grille between the lamps: its own piece, off in a head-on knock; the radiator behind it stays)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.14, h: 0.05, lx: -0.99, lz: -0.86, y: 0.95 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.14, h: 0.05, lx: -0.99, lz: 0.86, y: 0.95 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, y: 0.53, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.05, f: 0.66 },
      },
      over: { mirrorL: { lx: 0.48, y: 1.42 }, mirrorR: { lx: 0.48, y: 1.42 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 6.0, wid: 1.85, door: [1.22, 0.32], bumpY: [0.72, 0.62],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.95, 0.9, 0.45, 1.24, 0.875, 1.99, 0.012, 'b', 0.05],     // the rear face (the cap): the doorway drawn on it
          [-2.925, 0.925, 0.45, 1.26, 0.905, 2.03, 0.02, 'r', 0.05],         // the roof's rear edge: from here the open window band to the cab
          [1.25, 0.92, 0.45, 1.26, 0.9, 2.02, 0.02, 'gf', 0.05],             // the windscreen's top (the visor over it)
          [1.45, 0.87, 0.45, 1.25, 0.8, 1.31, 0.02, 'b', 0.05],              // its base, the cowl: the bonnet, narrower than the body
          [2.85, 0.85, 0.45, 1.17, 0.78, 1.22, 0.015, 'b', 0.05],            // the bonnet's front edge
          [2.9, 0.84, 0.46, 1.12, 0.77, 1.16, 0.01, 'b', 0.04],              // the lamp face's top
          [2.92, 0.835, 0.47, 0.72, 0.775, 0.74, 0.006, 'b', 0.03],          // its foot: the front bumper's top
          [2.95, 0.82, 0.48, 0.7, 0.76, 0.72, 0.004, 'b', 0.02]],            // the bumper's face (the cap)
        // (yb + tuck = 0.5 by both axles: the arches cut where the hubs' circles (r 0.43) meet it: 1.5934 / 2.4066, -2.1066 / -1.2934)
        eye: { x: 0.62, y: 1.72, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.24, seg: 32, segHi: 64, rim: [0.8, 0.81, 0.84], cap: [0.82, 0.83, 0.86], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.2, 1.7], y: [1.2, 1.65], side: s, out: true, points: true });
        // ploskev med pokrovom in odbijacem odpade z masko, vogala z zarometoma (v odprtini ne ostane barva)
        R.push({ part: 'grille', x: [2.9, 2.92], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.9, 2.92], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [2.4066, 3.1], bands: ['tuck', 'side'], y: [-1, 0.72] }, { part: 'bumperF', x: [2.92, 3.1], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-3.1, -2.1066], bands: ['tuck', 'side'], y: [-1, 0.62] });
        R.push({ part: 'hood', x: [1.45, 2.9], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CR = K.chrome, T2 = K.shade(P, 0.72);   // (the second tone: a deeper shade of the paint in a band between the strips)
        const SEAT = [0.55, 0.16, 0.13], SEAT2 = [0.42, 0.12, 0.1], LIN = [0.78, 0.76, 0.7], FL = [0.3, 0.3, 0.31];   // (the benches' vinyl, the roof's lining, the floor)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z', zin = (sd) => sd < 0 ? 'z' : '-z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (narisano sele, ko del visi ali odpade)
        const N = (y) => 2.92 - (y - 0.74) / 0.42 * 0.02;   // (the lamp face's x at height y)
        // ---- the shell: paint; the window band open from the tail to the windscreen (no glass: the posts stand in it), the windscreen;
        //      the sills a shade darker between the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) return kind === 'r' ? null : P;
          return kind === 'gf' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.62, low: 'bumperR', high: 'body' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the window posts in paint (the roof stands on them), the visor over the windscreen ----
        for (const sd of [-1, 1]) for (const x of [-2.89, -2.06, -1.23, -0.4, 0.32]) {   // (four faces: the roof hides its top, the sill its foot)
          const zo = sd * 0.93, zi = sd * 0.895, y0 = 1.255, y1 = 2.0, x0 = x - 0.035, x1 = x + 0.035, o = { part: 'body' };
          face([[x0, y0, zo], [x1, y0, zo], [x1, y1, zo], [x0, y1, zo]], P, [0, 0, sd], o); face([[x0, y0, zi], [x1, y0, zi], [x1, y1, zi], [x0, y1, zi]], P, [0, 0, -sd], o);
          for (const [xx, d] of [[x0, -1], [x1, 1]]) face([[xx, y0, zi], [xx, y0, zo], [xx, y1, zo], [xx, y1, zi]], K.shade(P, 0.9), [d, 0, 0], o); }
        K.box(1.32, 1.985, 0, 0.3, 0.045, 1.86, 0, P, K.shade(P, 0.9), false, { part: 'body' });
        // ---- the side: the second colour between two chrome strips from the nose to the tail, the sill's strip at the window band ----
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        // (flat quads on the side's panel, three runs: the body, the cowl's taper, the bonnet's: two triangles each, a decal costs one per segment)
        { const XS = [-2.92, 1.25, 1.45, 2.84], o = { part: 'body' };
          const strip = (y0, y1, col, lift) => { for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const xa = XS[i], xb = XS[i + 1], za = sd * (L.prop(xa, 'w') + lift), zb = sd * (L.prop(xb, 'w') + lift);
            face([[xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]], col, [0, 0, sd], o); } };
          strip(0.9, 1.16, T2, 0.004);
          for (const y of [0.88, 1.17, 1.245]) strip(y - 0.012, y + 0.012, CR, 0.007); }
        K.deli('vrata', () => {}); K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-2.4 + Math.cos(i * Math.PI / 3) * 0.05, 1.0 + Math.sin(i * Math.PI / 3) * 0.05, -0.93]).reverse(), CR, { host: 'body' }));
        // ---- the wheel arches' lips (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 10 : 5, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.05;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CR, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: round head lamps in chrome rings (parts of their own), the tall chrome grille between them ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.97, x = N(y);
          K.headLamp(x + 0.004, y, sd * 0.6, 0.1, { ring: CR, host: hz });
          K.rect(N(0.8) + 0.003, 0.8, sd * 0.62, 0.12, 0.06, AMB, { host: hz }); } });
        K.deli('maska', () => {
          // za masko in zarometoma: temna notranjost z rebri hladilnika, 4 cm za plocevino
          const hx = (y) => 2.92 - (y - 0.74) * 0.0476 - 0.04, hq = (y0, y1, w, d) => [[hx(y0) + d, y0, -w], [hx(y0) + d, y0, w], [hx(y1) + d, y1, w], [hx(y1) + d, y1, -w]];
          face(hq(0.705, 1.16, 0.775, 0), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          for (const y of [0.841, 0.946, 1.051]) face(hq(y, y + 0.022, 0.53, 0.005), [0.3, 0.31, 0.34], [1, 0, 0], HOLE);
          K.grille(N(0.95) + 0.004, 0.95, 0, 0.66, 0.36, { slats: 5, col: B, slatCol: CR, part: 'grille' }); });
        // ---- the front bumper: a deep chrome bar, the plate on it ----
        K.part('bumperF', () => { K.box(2.985, 0.49, 0, 0.07, 0.18, 1.84, 0, CR, CR, false);
          K.rect(3.0205, 0.58, 0, 0.36, 0.11, WH); });
        K.deli('zmigavci', () => {});
        K.deli('aero', () => {});
        // ---- the bonnet: flat, a low ridge down its middle (the garage's bonnet in its place: K.deli) ----
        K.part('hood', () => K.deli('hauba', () => face([[1.5, L.topY(1.5, 0) + 0.004, -0.03], [2.84, L.topY(2.84, 0) + 0.004, -0.03], [2.84, L.topY(2.84, 0) + 0.004, 0.03], [1.5, L.topY(1.5, 0) + 0.004, 0.03]], CR, [0, 1, 0])));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.38, 0.22]) K.bar([1.435, L.topY(1.435, z - 0.26) + 0.012, z - 0.26], [1.405, L.topY(1.405, z + 0.26) + 0.014, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.4, 1.42, sd * 0.98, { col: CR, w: 0.12, h: 0.16, d: 0.18, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: the doorway (dark: the inside), its chrome grab rails, the step; upright lamps at the corners (parts of their own) ----
        K.rect(-2.952, 1.36, 0, 0.66, 1.12, [0.18, 0.17, 0.16], { dir: '-x', part: 'body' });
        for (const sd of [-1, 1]) K.bar([-2.97, 0.95, sd * 0.38], [-2.97, 1.85, sd * 0.38], 0.015, CR, { n: 4, part: 'body' });
        face([[-2.95, 0.72, -0.35], [-3.05, 0.72, -0.35], [-3.05, 0.72, 0.35], [-2.95, 0.72, 0.35]], [0.35, 0.35, 0.37], [0, 1, 0], { part: 'body' });
        face([[-3.05, 0.68, -0.35], [-3.05, 0.72, -0.35], [-3.05, 0.72, 0.35], [-3.05, 0.68, 0.35]], CR, [-1, 0, 0], { part: 'body' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-2.956, 1.0, sd * 0.78, 0.12, 0.22, { host: tp });
          K.rect(-2.953, 0.96, sd * 0.78, 0.118, 0.32, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.9565, 0.84, sd * 0.78, 0.12, 0.05, AMB, { dir: '-x', host: tp }); } });
        K.part('bumperR', () => { K.box(-2.99, 0.46, 0, 0.07, 0.15, 1.8, 0, CR, CR, false);
          for (const sd of [-1, 1]) K.rect(-3.026, 0.535, sd * 0.68, 0.12, 0.035, RED, { dir: '-x' }); });
        K.box(-3.027, 0.47, 0, 0.004, 0.12, 0.36, 0, WH, null, true, { part: 'plate' });
        K.deli('prtljaznik', () => {}); K.deli('zaluzije', () => {});
        K.deli('auspuh', () => K.exhaust(-2.6, 0.36, 0.55, 0.032, 0.25, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {}); K.deli('antena', () => {});
        // ---- under it: the floor pan, narrowed between the wheels; the frame's rails, the rear axle and its differential ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.94, -2.1066, 0.88, 0.45], [-2.1066, -1.2934, 0.6, 0.42], [-1.2934, 1.5934, 0.88, 0.42], [1.5934, 2.4066, 0.6, 0.43], [2.4066, 2.94, 0.8, 0.45]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) for (const z of [sd * 0.415, sd * 0.485]) face([[-2.85, 0.3, z], [2.85, 0.3, z], [2.85, 0.39, z], [-2.85, 0.39, z]], D, [0, 0, z > 0 === sd > 0 ? sd : -sd]);
          K.cyl([-1.7, 0.36, -0.68], [-1.7, 0.36, 0.68], 0.045, D, { n: 6 });
          K.box(-1.7, 0.25, 0.05, 0.22, 0.22, 0.24, 0, D, D, false); }, { noCrush: true });
        // ---- inside, seen through the open sides (the outer shell): the floor, the two benches along the sides with their backrests at the
        //      sill, the roof's lining, the rear wall round the doorway; the driver's bench, the dashboard and the wheel ----
        { const o = { part: 'body', noCrush: true }, od = (d) => Object.assign({ dir: d }, o);
          face([[-2.92, 0.82, -0.88], [1.5, 0.82, -0.88], [1.5, 0.82, 0.88], [-2.92, 0.82, 0.88]], FL, [0, 1, 0], o);
          face([[-2.92, 1.98, -0.89], [1.24, 1.98, -0.89], [1.24, 1.98, 0.89], [-2.92, 1.98, 0.89]], LIN, [0, -1, 0], o);
          for (const sd of [-1, 1]) { K.box(-1.32, 0.82, sd * 0.66, 3.1, 0.34, 0.36, 0, SEAT2, SEAT, true, o);
            K.rect(-1.32, 1.3, sd * 0.88, 3.1, 0.24, SEAT, od(zin(sd)));
            K.rect(-2.91, 1.4, sd * 0.62, 0.56, 1.16, LIN, od('x')); }
          K.rect(-2.91, 1.92, 0, 0.7, 0.12, LIN, od('x'));
          K.box(0.6, 0.82, 0, 0.45, 0.34, 1.7, 0, SEAT2, SEAT, true, o);
          K.plate([[0.4, 1.16, -0.84], [0.4, 1.16, 0.84], [0.33, 1.62, 0.84], [0.33, 1.62, -0.84]], 0.07, SEAT, o);
          K.box(1.22, 0.95, 0, 0.26, 0.36, 1.74, 0, [0.17, 0.17, 0.18], [0.12, 0.12, 0.13], true, o);
          const C = [1.0, 1.43, -0.42], ax = [0.6, -0.8], R = 0.2, e2 = [-ax[1], ax[0]], n = K.hi ? 10 : 6;
          const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
          const rings = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; rings.push([[R - 0.016, -0.014], [R + 0.016, -0.014], [R, 0.02]].map(([q, d]) => at(a, q, d))); }
          K.skin(rings, [0.06, 0.06, 0.065], null, null, o);
          K.bar(at(Math.PI / 2, R - 0.016, 0), at(-Math.PI / 2, R - 0.016, 0), 0.012, [0.17, 0.17, 0.18], Object.assign({ n: 3 }, o));
          K.cyl(at(0, 0, 0), [1.2, 1.25, -0.42], 0.03, [0.12, 0.12, 0.13], Object.assign({ n: 4 }, o)); }
        K.hinge('hood', [1.47, 1.31, -0.7], [1.47, 1.31, 0.7]);
        // ---- Visoki: the bonnet's shut lines, the plates framed with dark bars for their characters, the driver ----
        if (K.hi) {
          for (const sd of [-1, 1]) LD.top([[1.5, sd * 0.74], [2.84, sd * 0.72], [2.84, sd * 0.727], [1.5, sd * 0.747]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[3.021, 0.58, 1, 'bumperF', 0.36, 0.11], [-3.0295, 0.53, -1, 'plate', 0.36, 0.12]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y, 0, w, h, WH, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.05, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
          K.driver(0.5, 1.6, -0.42, { inner: true, r: 0.12, lean: 0.2, hands: [0.95, 1.45, 0.2], feet: [1.25, 0.86, 0.13], suit: [0.3, 0.36, 0.44], helmet: [0.22, 0.16, 0.12] });
        }
        // ---- inside (the inner block): the dashboard's dials and knobs, the pedals, the gear lever; the diesel in the bay, its radiator ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL3 = [0.23, 0.23, 0.24], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0];
          for (const dz of [-0.08, 0.08]) { const z = -0.42 + dz, r = 0.05;
            K.discX(1.088, 1.22, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(1.086, 1.22, z, r, 10, BLK, -1, IN);
            face([[1.084, 1.216, z - 0.003], [1.084, 1.224, z + 0.003], [1.084, 1.256, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          for (const dz of [-0.075, 0, 0.075]) K.discX(1.086, 1.08, dz, 0.018, 8, PL3, -1, IN);
          face([[1.086, 1.12, 0.12], [1.086, 1.12, 0.36], [1.086, 1.18, 0.36], [1.086, 1.18, 0.12]], BLK, BK, IN);
          for (const dz of [-0.11, 0, 0.11]) face([[1.3, 0.86, -0.42 + dz - 0.035], [1.3, 0.86, -0.42 + dz + 0.035], [1.32, 0.95, -0.42 + dz + 0.035], [1.32, 0.95, -0.42 + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          K.cyl([0.95, 0.82, 0], [0.95, 0.86, 0], 0.045, PL, Object.assign({ n: 5, r2: 0.02 }, IN));
          K.bar([0.95, 0.84, 0], [0.9, 1.12, 0], 0.008, [0.5, 0.5, 0.52], Object.assign({ n: 4 }, IN));
          K.box(0.898, 1.11, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          for (const sd of [-1, 1]) K.bar([0.32, 1.26, sd * 0.89], [0.32, 1.98, sd * 0.87], 0.035, D, { n: 4, inner: true, part: 'body' }); }
        K.engine(2.2, 0.58, 0, { l: 0.8, w: 0.6, h: 0.45 });
        { const o = { inner: true, part: 'body' }, od = (d) => Object.assign({ dir: d }, o);
          K.box(2.2, 1.04, 0, 0.5, 0.05, 0.4, 0, [0.62, 0.63, 0.66], null, false, o);
          K.deli('akumulator', () => K.box(1.7, 0.85, 0.48, 0.26, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(1.72, 0.88, -0.48, 0.3, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.rect(2.84, 0.9, 0, 1.5, 0.6, [0.08, 0.08, 0.085], od('x'));   // (sega za masko in luci: temna, ne v barvi)
          K.box(2.8, 0.62, 0, 0.05, 0.48, 1.1, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.7, 0.8, 0.9, 1.0]) K.rect(2.8265, y, 0, 1.06, 0.016, [0.12, 0.12, 0.13], od('x'));
          K.rect(-2.93, 0.54, 0, 1.7, 0.16, K.shade(P, 0.62), od('-x')); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.43, 1.32, 0], E = [1.1, 1.32, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.43, 1.32, sd * 0.3], C = [1.41, 1.3, sd * 0.86], D2 = [1.1, 1.32, sd * 0.86], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
