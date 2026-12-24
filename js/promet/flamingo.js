/* Prometno vozilo 'flamingo' (Promet BV, docs/promet-bv.md) — FLAMINGO: lahek tovornjak s kabino nad motorjem in ravnim kesonom, 5.5 m,
   bel ali svetlo moder, delovno vozilo (trznice, gradbisca, selitve) v prometu Bliznjega vzhoda in Severne Afrike; uporabnik ga ne izbere.
   Razred in mere kot najpogostejsi lahki tovornjak regije (TUIK 2024: tovornjaki in lahka tovorna vozila; Khaleej Times 2024: lahki
   tovornjaki v dostavi; 5.5 m, 1.95 m siroko, 2.2 m visoko, dizel, zadnji pogon, medosje 3.0 m); oblika svoja: ravna pokoncna celna
   stena kabine nad prednjimi kolesi, skoraj pokoncen vetrobran, ena vrata na stran, velika ogledala na rocicah, ravna kovinska
   ploscad z nizkimi aluminijastimi stranicami (zadnja se odpre), zascitna resetka za kabino, okvir, rezervoar in kolesa vidni pod
   ploscadjo. Osnova: agama.js (lupina, notranjost, dele); kabina in keson svoja. Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'flamingo', name: 'FLAMINGO', cat: 'mali', ord: 113, traffic: 'bv',
    colors: [0xf6f6f2, 0xeceae4, 0xc8d8e4, 0xb4cce0, 0xd8dcde],   // (bel, kredno bel, svetlo moder, nebesno moder, srebrn; nobene temne)
    drive: 'FR',
    desc: 'Lahek tovornjak s kabino nad motorjem in ravnim kesonom z nizkimi stranicami.',
    // (a 3 l diesel's 110 kW in a heavy, tall truck: slow off the line, slow to turn in, a long wheelbase)
    phys: { mass: 2900, a: 1.25, b: 1.75, kI: 1.1, kw: 110, redline: 3800, idle: 700, gears: [5.0, 2.8, 1.6, 1.0, 0.78], final: 4.6, rw: 0.36, cDrag: 0.62, len: 5.5, wid: 1.95, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.25, kv: 2.2, rmin: 6.4 },
    csp: { bx: 0.15, coast: -0.1, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 0.95, w: 1.02 },
    stats: { power: 2, grip: 3, weight: 5, drift: 2 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.77, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: 0.22, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.54, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.54, lz: 1, k: 'DR' }],   // (šipe, core.js PANE, predloga P4: vetrobran, zadnje steklo, stekli v vratih; za vrati ni stekla)
    snd: { kind: 'diesel', hz: 0.8, turbo: 0.6, loud: 1.0 },
    partNames: { tailgate: 'tailboard', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    // the truck's set (the bumpers, the doors, the mirrors) and the truck's own: the drop tailboard, each lamp, the plate on the rear bar
    parts: { set: 'truck', ht: 2.2, y0: 0.5,
      extra: {
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.06, lx: -1.14, lz: 0, f: 0.4 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.85, lz: -0.66, y: 0.92 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.85, lz: 0.66, y: 0.92 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.14, h: 0.05, lx: -1.14, lz: -0.75, y: 0.72 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.14, h: 0.05, lx: -1.14, lz: 0.75, y: 0.72 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.5, h: 0.05, lx: 0.844, lz: 0, y: 1.18 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.21, h: 0.02, lx: 0.855, lz: 0, y: 0.63 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.15, lz: 0, y: 0.52, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.82, lz: -0.05, y: 1.6 },
        aerial: { z: 0, th: 0.5, corner: 1, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: 0.3, lz: 0.8, y: 2.2 },
      },
      over: { doorL: { lx: 0.51, y: 1.45 }, doorR: { lx: 0.51, y: 1.45 }, mirrorL: { lx: 0.78, y: 1.75 }, mirrorR: { lx: 0.78, y: 1.75 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },   // (5.5 m would get kitBig's 2400: held to a car's 1400 here)
      body: { len: 5.5, wid: 1.95, door: [2.08, 0.72], bumpY: [0.74, 0.8],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-3.15, 0.955, 0.84, 1.29, 0.955, 1.3, 0.004, 'b', 0.06],      // the tailboard's face (the cap)
          [-3.12, 0.975, 0.82, 1.3, 0.975, 1.32, 0.004, 'b', 0.06],             // its top: the deck open from here
          [0.58, 0.975, 0.82, 1.3, 0.975, 1.32, 0.004, 'gr', 0.06],             // the headboard: its segment the cab's back wall
          [0.6, 0.94, 0.52, 1.5, 0.86, 2.18, 0.05, 'r', 0.1],                   // the roof's rear edge
          [1.96, 0.955, 0.5, 1.5, 0.875, 2.2, 0.05, 'gf', 0.1],                 // the windscreen's top
          [2.27, 0.965, 0.5, 1.48, 0.93, 1.56, 0.03, 'b', 0.1],                 // its base: the face's top
          [2.315, 0.96, 0.5, 1.42, 0.935, 1.53, 0.02, 'b', 0.1],                // the face's upper edge
          [2.325, 0.955, 0.5, 0.74, 0.93, 0.76, 0.01, 'b', 0.1],                // its foot: the bumper's top
          [2.35, 0.95, 0.52, 0.72, 0.9, 0.74, 0.006, 'b', 0.1]],                // the bumper's face (the cap)
        // (the cab: yb + tuck 0.6 cut by the front wheel (r 0.43); the deck's 0.88 clear of the rear one: the wheels under it, open)
        eye: { x: 1.35, y: 1.95, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.235, seg: 32, segHi: 64, rim: [0.8, 0.81, 0.84], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.9, 2.4], y: [1.3, 2.1], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [0.72, 2.08], bands: ['side', 'window'], y: [0.85, 2.25], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.315, 2.325], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.315, 2.325], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.7, 2.5], bands: ['tuck', 'side'], y: [-1, 0.74] }, { part: 'bumperF', x: [2.325, 2.5], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-3.3, -2.6], bands: ['tuck', 'side'], y: [-1, 0.8] });
        R.push({ part: 'tailgate', x: [-3.3, -3.12], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const ALU = [0.74, 0.75, 0.77], ALU2 = [0.6, 0.61, 0.63], DECK = [0.38, 0.38, 0.4], GR = [0.5, 0.51, 0.54];   // (the drop sides' aluminium; the deck's steel)
        const fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: the deck's drop sides in aluminium, open on top (segment 1); the cab's back wall (2), the roof with the door glass
        //      (3), the windscreen (4), the face (5, 6): paint ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (k <= 1) { if (k === 1 && e >= 3 && e <= 5) return null; return e === 0 || e === 8 ? D : ALU; }
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'r') return at.x > 0.84 ? G : P;                 // (the door's glass; the blind panel behind it)
            if (kind === 'gf') return at.x < 2.06 ? G : P;                // (the door's glass to its front corner)
            return P;
          }
          return kind === 'gf' ? G : P;                                   // (the top: the windscreen; else the roof, the face, the back wall)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: ALU, low: 'tailgate', high: 'tailgate' } }, glassBend: [10, 24],
          glassBendTop: { gf: [10, 24] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the door glass, the pillar behind it in paint, the A-pillar in paint over the glass's edge;
        //      the small rear window in the back wall ----
        LD.band([[0.6, 0], [2.06, 0], [2.06, 0.05], [0.6, 0.05]], B, null, 0.009);
        LD.band([[0.6, 0.93], [1.96, 0.93], [1.96, 1], [0.6, 1]], B, null, 0.009);
        LD.band([[0.84, 0.05], [0.88, 0.05], [0.88, 0.93], [0.84, 0.93]], B, null, 0.009);
        LD.band([[1.99, 0.88], [2.06, 0.04], [2.07, 1], [1.95, 1]], P, null, 0.01);
        K.rect(0.594, 1.86, 0, 1.0, 0.3, B, { dir: '-x', part: 'body' });
        K.rect(0.592, 1.86, 0, 0.92, 0.24, G, { dir: '-x', part: 'body' });
        // ---- the side: the shut lines, the handle, the repeater, the cab's step and its black lower panel round the arch ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [2.08, 0.72]) LD.side([[x - 0.006, 0.86], [x + 0.006, 0.86], [x + 0.006, 1.52], [x - 0.006, 1.52]], D, null, 0.005);
        LD.side([[0.72, 0.86], [2.08, 0.86], [2.08, 0.868], [0.72, 0.868]], D, null, 0.005);
        LD.side([[0.6, 1.12], [2.3, 1.12], [2.3, 1.13], [0.6, 1.13]], K.shade(P, 0.82), null, 0.005);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.95, 1.4, sd * (L.prop(0.95, 'w') + 0.003), 0.16, 0.035, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) {
          K.box(0.72, 0.62, sd * 0.86, 0.22, 0.03, 0.2, 0, B, GR, false, { part: 'body' });   // (the step behind the front wheel)
          K.rect(2.2, 0.9, sd * (L.prop(2.2, 'w') + 0.003), 0.05, 0.03, AMB, { dir: fz(sd), host: 'body' }); }
        // ---- the front arch's lip (the deck's rear wheels stand clear under it) ----
        { const A = K.arches[0];
          for (const sd of [-1, 1]) {
            const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 10 : 5, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.06;
            const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
            K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
              face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], B, [0, 0, sd]); } }, { part: 'body' }); } }
        // ---- the face: a wide black grille band across it, the rectangular lamps low at its corners (parts of their own), the indicators
        //      outside them; the bumper under it: the plate, the fog lamps ----
        const xf = (y) => 2.325 - (y - 0.76) / 0.77 * 0.01 + 0.004;
        K.deli('maska', () => K.part('grille', () => { K.grille(xf(1.18), 1.18, 0, 1.3, 0.2, { slats: 3, col: B, slatCol: K.shade(P, 0.85) });
          K.rect(xf(1.38), 1.38, 0, 1.5, 0.03, K.shade(P, 0.8)); }));
        if (K.hi) K.rect(xf(1.18) + 0.0006, 1.18, 0, 1.248, 0.184, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; drawn only once a part hangs loose or is off)
        { const HOLE = { part: 'body', inner: true, sub: 'hole' }, x = (y) => 2.325 - (y - 0.76) * 0.013;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.71 + i * 0.0898, 0.71 + (i + 1) * 0.0898, 0.56, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.71, 0.55], [0.71, 0.92], [1.518, 0.925], [1.518, 0.55]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(xf(0.92), 0.92, sd * 0.62, 0.06, { shape: 'rect', w: 0.34, h: 0.16, ring: B, host: hz });
          K.rect(xf(0.92) - 0.004, 0.92, sd * 0.62, 0.32, 0.14, [0.05, 0.05, 0.055], { host: hz });
          for (const dz of [-0.08, 0.06]) {
            K.discX(xf(0.92) + 0.0045, 0.92, sd * (0.62 + dz), 0.045, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(xf(0.92) + 0.0055, 0.92, sd * (0.62 + dz), 0.016, 6, [1, 0.99, 0.94], 1, { host: hz }); } } });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(xf(0.92) + 0.002, 0.92, sd * 0.84, 0.08, 0.14, AMB, { host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.rect(2.352, 0.63, 0, 0.42, 0.12, WH, { part: 'plateF' }); if (K.hi) K.rect(2.351, 0.63, 0, 0.42, 0.12, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.discX(2.352, 0.63, sd * 0.7, 0.04, 8, B, 1); K.discX(2.353, 0.63, sd * 0.7, 0.03, 8, WH, 1); }
        });
        K.deli('aero', () => {});
        K.deli('relijske_luci', () => {});
        // ---- the wipers (one part: both blades), hung from the windscreen's base ----
        for (const z of [-0.42, 0.24]) K.bar([2.26, 1.6, z - 0.3], [2.2, 1.78, z + 0.18], 0.011, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors: big, on arms off the cab's front corners ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) { K.mirror(2.18, 1.75, sd * 1.1, { col: B, w: 0.1, h: 0.3, d: 0.16, crack: 1 });
          K.bar([2.22, 1.6, sd * 0.95], [2.19, 1.62, sd * 1.08], 0.012, B, { n: 4, host: sd < 0 ? 'mirrorL' : 'mirrorR' }); } });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the deck: the steel floor, its strips; the drop sides' insides, ribs and latches; the guard frame over the headboard ----
        { const o = { part: 'body', noCrush: true }, yF = 0.92, W = 0.95;
          face([[-3.1, yF, -W], [0.56, yF, -W], [0.56, yF, W], [-3.1, yF, W]], DECK, [0, 1, 0], o);
          for (const z of [-0.5, 0, 0.5]) face([[-3.1, yF + 0.003, z - 0.02], [0.56, yF + 0.003, z - 0.02], [0.56, yF + 0.003, z + 0.02], [-3.1, yF + 0.003, z + 0.02]], ALU2, [0, 1, 0], o);
          for (const sd of [-1, 1]) {
            K.rect(-1.27, 1.11, sd * (W + 0.005), 3.66, 0.38, ALU2, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, o));
            for (const x of [-2.1, -0.9]) LD.side([[x - 0.02, 0.84], [x + 0.02, 0.84], [x + 0.02, 1.3], [x - 0.02, 1.3]], ALU2, null, 0.006);
            if (K.hi) for (const x of [-2.6, -1.5, -0.3]) K.box(x, 1.2, sd * (W + 0.03), 0.07, 0.05, 0.02, 0, D, null, false, o); }
          LD.side([[-3.12, 1.05], [0.58, 1.05], [0.58, 1.07], [-3.12, 1.07]], ALU2, null, 0.005);
          K.rect(0.565, 1.11, 0, 1.9, 0.38, ALU2, Object.assign({ dir: '-x' }, o));
          for (const sd of [-1, 1]) K.bar([0.55, 1.3, sd * 0.92], [0.55, 2.02, sd * 0.88], 0.03, GR, { n: 4, part: 'body' });
          for (const y of [1.55, 1.78, 2.0]) K.bar([0.55, y, -0.9], [0.55, y, 0.9], 0.02, GR, { n: 4, part: 'body' });
          K.part('tailgate', () => K.rect(-3.115, 1.11, 0, 1.86, 0.36, ALU2, { dir: 'x', inner: true })); }
        K.part('tailgate', () => K.deli('prtljaznik', () => { for (const sd of [-1, 1]) K.rect(-3.153, 1.18, sd * 0.7, 0.1, 0.05, D, { dir: '-x' });
          K.rect(-3.152, 1.05, 0, 1.8, 0.02, ALU2, { dir: '-x' }); }));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        // ---- under the deck: the frame's rails, its cross members, the rear axle and its differential, the fuel tank on the left, a toolbox
        //      on the right, the spare under the tail; the floor pan under the cab ----
        K.part('body', () => {
          face([[-3.12, 0.82, -0.97], [0.58, 0.82, -0.97], [0.58, 0.82, 0.97], [-3.12, 0.82, 0.97]], D, [0, -1, 0]);
          face([[0.6, 0.5, -0.9], [2.32, 0.5, -0.9], [2.32, 0.5, 0.9], [0.6, 0.5, 0.9]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) K.box(-0.4, 0.6, sd * 0.42, 5.4, 0.2, 0.07, 0, D, D, false);
          for (const x of [-3.0, -1.0, 0.3]) K.box(x, 0.66, 0, 0.06, 0.1, 0.84, 0, D, D, false);
          K.box(-0.2, 0.74, 0, 4.0, 0.16, 0.5, 0, D, D, false);   // (the deck's long bearers)
          K.cyl([-1.75, 0.36, -0.72], [-1.75, 0.36, 0.72], 0.06, D, { n: 6 });
          K.box(-1.75, 0.34, 0.05, 0.26, 0.26, 0.28, 0, D, D, false);
          K.cyl([-0.65, 0.58, -0.62], [0.05, 0.58, -0.62], 0.17, GR, { n: 8, capA: GR, capB: GR });
          K.box(-0.35, 0.6, 0.72, 0.6, 0.3, 0.32, 0, [0.3, 0.3, 0.32], [0.4, 0.4, 0.42], false);
          K.cyl([-2.75, 0.54, -0.4], [-2.75, 0.54, 0.4], 0.32, [0.07, 0.07, 0.075], { n: 6, capA: [0.07, 0.07, 0.075], capB: [0.07, 0.07, 0.075] });
        }, { noCrush: true });
        // ---- the tail: the lamps on the rear bar's ends (parts of their own: the lit lens, the amber and the white pieces); the bar in
        //      grey, the plate on it; the exhaust out at the left behind the cab ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.box(-3.1, 0.72, sd * 0.75, 0.06, 0.12, 0.3, 0, D, null, false, { host: tp });
          K.tailLamp(-3.132, 0.72, sd * 0.68, 0.1, 0.09, { host: tp });
          K.rect(-3.1325, 0.72, sd * 0.79, 0.08, 0.09, AMB, { dir: '-x', host: tp });
          K.rect(-3.1325, 0.72, sd * 0.86, 0.05, 0.09, WH, { dir: '-x', host: tp }); } });
        K.part('bumperR', () => { K.box(-3.05, 0.5, 0, 0.08, 0.1, 1.7, 0, GR, GR, false);
          for (const sd of [-1, 1]) { K.box(-3.0, 0.62, sd * 0.42, 0.06, 0.2, 0.05, 0, D, null, false);
            K.rect(-3.091, 0.5, sd * 0.7, 0.14, 0.04, RED, { dir: '-x' }); } }, { hinge: [[-3.0, 0.7, -0.6], [-3.0, 0.7, 0.6]] });
        K.box(-3.092, 0.52, 0, 0.004, 0.12, 0.4, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(0.35, 0.42, -0.6, 0.035, 0.22, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        K.part('aerial', () => K.deli('antena', () => { K.box(0.8, 2.185, 0.8, 0.05, 0.02, 0.03, 0, B, null, true);
          K.bar([0.8, 2.2, 0.8], [0.62, 2.62, 0.8], 0.004, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [2.07, 0.95, sd * 0.96], [2.07, 1.5, sd * 0.95]);
        K.hinge('tailgate', [-3.12, 0.84, -0.9], [-3.12, 0.84, 0.9]);
        // ---- Visoki: the handle's grip, the roof's marker lamps, the plates framed with dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(0.95, 1.39, sd * (L.prop(0.95, 'w') + 0.009), 0.13, 0.018, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 0, 1]) K.box(1.92, 2.2, sd * 0.3, 0.06, 0.03, 0.1, 0, AMB, null, false, { part: 'body' });
          for (const [x, y, dir, host, w, h] of [[2.3525, 0.63, 1, 'plateF', 0.42, 0.12], [-3.0945, 0.52, -1, 'plate', 0.4, 0.12]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // ---- inside (the inner block): AGAMA's cabin raised over the front wheels (X + 1.2, Y + 0.38, Z x 1.05): the dash under the
        //      upright windscreen, the wheel flatter, the seats, the doors' cards; the engine under the cab between the rails ----
        const X = (x) => x + 1.2, Y = (y) => y + 0.38, Z = (z) => z * 1.05, Q = ([x, y, z]) => [X(x), Y(y), Z(z)];
        if (K.hi) K.driver(X(-0.03), Y(1.48), Z(-0.38), { inner: true, r: 0.12, lean: 0.15, hands: [X(0.5), Y(1.3), 0.18], feet: [X(0.84), Y(0.68), 0.13], suit: [0.3, 0.36, 0.44], helmet: [0.22, 0.16, 0.12] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.34, 0.36, 0.4], SEAT2 = [0.19, 0.2, 0.22];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const fq = (pts, col, out, o) => face(pts.map(Q), col, out, o), bx = (x, y, z, lx, h, w, c1, c2) => K.box(X(x), Y(y), Z(z), lx, h, w * 1.05, 0, c1, c2, true, IN);
          K.face([[-0.6, 0.6, 0.86], [1.05, 0.6, 0.86], [1.05, 0.6, -0.86], [-0.6, 0.6, -0.86]].map(Q), CARP, IN);
          bx(0.3, 0.598, 0, 0.9, 0.1, 0.5, CARP, CARP);   // (the engine's hump between the seats)
          const prof = (z) => [[1.06, 1.17], [0.86, 1.2], [0.76, 1.18], [0.72, 1.1], [0.76, 0.96], [0.92, 0.92], [1.06, 0.98]].map(([x, y]) => Q([x, y, z]));
          K.skin([-0.84, -0.14, 0.14, 0.84].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          bx(0.8, 1.19, DZ, 0.14, 0.06, 0.34, PL, PL);
          for (const dz of [-0.07, 0.07]) { const z = Z(DZ + dz), r = 0.048, x = X(0.728), y = Y(1.14);
            K.discX(x, y, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.002, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xx = x - 0.0035;
              face([[xx, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xx, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xx, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xx, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[x - 0.004, y - 0.004, z - 0.003], [x - 0.004, y + 0.004, z + 0.003], [x - 0.004, y + 0.034, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          bx(0.75, 0.98, 0, 0.06, 0.2, 0.28, PL2, PL2);
          fq([[0.718, 1.04, -0.11], [0.718, 1.04, 0.11], [0.718, 1.09, 0.11], [0.718, 1.09, -0.11]], BLK, BK, IN);
          fq([[0.716, 1.057, -0.07], [0.716, 1.057, 0.03], [0.716, 1.075, 0.03], [0.716, 1.075, -0.07]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.075, 0, 0.075]) K.discX(X(0.72), Y(1.0), Z(dz), 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.727), Y(1.13), Z(sd * 0.72), 0.04, 8, PL3, -1, IN); K.discX(X(0.725), Y(1.13), Z(sd * 0.72), 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          { const C = Q([0.5, 1.3, DZ]), ax = [0.35, -0.94], R = 0.2, rr = 0.018, e2 = [-ax[1], ax[0]];   // (a truck's wheel: big, flatter)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), Q([0.62, 0.95, DZ]), 0.03, PL, inn({ n: 6 })); }
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = 0.02;
            bx(x0, 0.7, z, 0.48, 0.13, 0.44, SEAT2, SEAT);
            for (const s2 of [-1, 1]) bx(x0 - 0.02, 0.78, z + s2 * 0.22, 0.46, 0.08, 0.06, SEAT2, SEAT2);
            K.plate([[x0 - 0.26, 0.85, z - 0.2], [x0 - 0.26, 0.85, z + 0.2], [x0 - 0.33, 1.42, z + 0.18], [x0 - 0.33, 1.42, z - 0.18]].map(Q), 0.09, SEAT, IN);
            K.plate([[x0 - 0.32, 1.45, z - 0.12], [x0 - 0.32, 1.45, z + 0.12], [x0 - 0.34, 1.56, z + 0.11], [x0 - 0.34, 1.56, z - 0.11]].map(Q), 0.07, SEAT2, IN);
            K.bar(Q([x0 - 0.3, 1.4, z + sd * 0.18]), Q([x0 + 0.08, 0.88, z - sd * 0.14]), 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.cyl(Q([0.44, 0.7, 0]), Q([0.44, 0.74, 0]), 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar(Q([0.44, 0.72, 0]), Q([0.48, 1.0, 0]), 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.48), Y(0.995), 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          for (const dz of [-0.11, 0, 0.11]) fq([[0.9, 0.68, DZ + dz - 0.035], [0.9, 0.68, DZ + dz + 0.035], [0.92, 0.77, DZ + dz + 0.035], [0.92, 0.77, DZ + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.9, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(1.45, 1.38, z, 1.2, 0.4, PL, Object.assign({ dir }, oo));
            K.rect(1.4, 1.42, z - sd * 0.002, 0.8, 0.14, SEAT2, Object.assign({ dir }, oo));
            K.box(1.38, 1.32, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(1.88, 1.48, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(1.8, 1.08, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) K.bar([0.64, 1.55, sd * 0.92], [0.64, 2.15, sd * 0.84], 0.04, D, { n: 4, inner: true, part: 'body' });   // (the cab's rear posts)
        K.engine(1.45, 0.62, 0, { l: 0.7, w: 0.55, h: 0.38 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(0.0, 0.62, 0.7, 0.26, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(1.0, 0.86, -0.5, 0.3, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
        // ---- behind the face: the radiator, its support; the dash's top under the windscreen (matte) ----
        { const o = { inner: true, part: 'body' };
          K.rect(2.29, 1.1, 0, 1.7, 0.7, [0.15, 0.15, 0.16], Object.assign({ dir: 'x' }, o));
          K.box(2.2, 0.95, 0, 0.06, 0.5, 1.2, 0, [0.16, 0.165, 0.175], null, true, o); }
        { const A = [2.25, 1.57, 0], E = [1.98, 1.6, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [2.25, 1.57, sd * 0.3], C = [2.24, 1.55, sd * 0.9], D2 = [1.98, 1.6, sd * 0.9], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
