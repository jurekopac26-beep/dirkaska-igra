/* Prometno vozilo 'vilorog' (Promet SAM, docs/promet-sam.md) — VILOROG: delovni poltovornjak z enojno kabino, 5.6 m, v prometu
   na progah ZDA in Kanade; uporabnik ga ne izbere. Razred in mere: veliki poltovornjaki v voznih parkih (KBB, veliki poltovornjaki;
   delovna izvedba z enojno kabino in dolgim tovornim delom: 5.6 m, 2.03 m siroko, 1.95 m visoko, bencinski V8, zadnji pogon);
   lupina iz kojota (docs/promet-sam.md), oblika svoja: ena vrsta sedezev s klopjo, visok raven pokrov motorja, velika pravokotna
   maska s precko med kvadratnimi zarometi, jeklena platisca, velika ogledala. Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'vilorog', name: 'VILOROG', cat: 'mali', ord: 114, traffic: 'sam',
    colors: [0xf2f2ee, 0xe9e9e4, 0xb4b8bc, 0x5a7fa8, 0xb83a2e, 0x8e9298],   // (bela, bela voznega parka, srebrna, modra, rdeca, siva; docs/promet-sam.md, barve 2025; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Delovni poltovornjak z enojno kabino v prometu Severne Amerike.',
    // (a work truck's 5.3 l V8, 265 kW; a regular cab's long wheelbase (3.6 m) under the long bed, the empty bed light at the rear)
    phys: { mass: 2250, a: 1.69, b: 1.91, kI: 1.1, kw: 265, redline: 5800, idle: 650, gears: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67], final: 3.42, rw: 0.39, cDrag: 0.5, len: 5.6, wid: 2.03, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.3, kv: 1.9, rmin: 6.4 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer)
    stats: { power: 4, grip: 3, weight: 4, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.26, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.16, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.07, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.07, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.15, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.15, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'v8', hz: 0.9, turbo: 0, loud: 1 },
    partNames: { grille: 'front grille', tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    // the truck's set (the bumpers, the doors, the mirrors) and the pickup's own: the bonnet, the tailgate, each lamp, the plate on
    // the rear step bumper (one pair of doors: a regular cab)
    parts: { set: 'truck', ht: 1.95, y0: 0.4,
      extra: {
        hood: { lx: 0.65 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.07, lz: 0, f: 0.35 },
        // (the grille between the lamps: a part of its own, as a race car's: it comes off in a head-on hit together with the lamps)
        grille: { z: 0, th: 0.4, m: 2.5, r: 0.44, h: 0.04, lx: 0.91, lz: 0, y: 1 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.07, lx: 0.9, lz: -0.68, y: 1.1 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.07, lx: 0.9, lz: 0.68, y: 1.1 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.07, lz: -0.9, y: 1.08 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.07, lz: 0.9, y: 1.08 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.1, lz: 0, y: 0.535, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.4, lz: -0.05, f: 0.58 },
        aerial: { z: 0, th: 0.5, corner: 1, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: 0.38, lz: 0.95, f: 0.6 },
      },
      over: { doorL: { lx: 0.24, y: 1.1 }, doorR: { lx: 0.24, y: 1.1 }, mirrorL: { lx: 0.34, y: 1.42 }, mirrorR: { lx: 0.34, y: 1.42 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1350 },   // (kojot's shell, cut: one row of seats, the arch lips' loops shorter, flat lenses, no frame rails or axle tube, no roof beads)
      body: { len: 5.3, wid: 1.85, door: [0.98, -0.4], bumpY: [0.76, 0.64],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.855, 0.885, 0.47, 1.25, 0.865, 1.28, 0.006, 'b', 0.1],      // the tailgate's face (the cap)
          [-2.795, 0.905, 0.41, 1.275, 0.885, 1.305, 0.008, 'b', 0.1],         // the tailgate's top: the long bed open from here (tall sides)
          [-0.42, 0.91, 0.41, 1.285, 0.89, 1.315, 0.008, 'gr', 0.1],           // the bed's front (the headboard): its segment the cab's back wall
          [-0.41, 0.91, 0.41, 1.33, 0.76, 1.92, 0.035, 'r', 0.1],              // the roof's rear edge (one row: a short roof)
          [0.26, 0.915, 0.41, 1.33, 0.78, 1.94, 0.035, 'gf', 0.1],             // the windscreen's top
          [1.1, 0.92, 0.41, 1.3, 0.88, 1.325, 0.02, 'b', 0.1],                 // its base (the cowl, before the front arch): the bonnet
          [2.33, 0.915, 0.43, 1.27, 0.87, 1.3, 0.012, 'b', 0.1],               // the bonnet's front edge: high and flat to it
          [2.39, 0.9, 0.45, 1.25, 0.85, 1.27, 0.008, 'b', 0.1],                // the lamp face's top (a tall, upright face)
          [2.41, 0.895, 0.46, 0.74, 0.84, 0.76, 0.006, 'b', 0.1],              // its foot: the front bumper's top
          [2.445, 0.87, 0.49, 0.72, 0.8, 0.74, 0.004, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.52 by both axles: the arches (r 0.49 m round the 0.42 m wheels) in look units 1.136 / 2.064, -2.271 / -1.343)
        eye: { x: 0.05, y: 1.64, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.265, seg: 32, segHi: 64, rim: [0.62, 0.63, 0.66], cap: [0.34, 0.34, 0.36], gap: 0.07 },   // (steel wheels)
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.75, 1.1], y: [1.2, 1.7], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [-0.4, 0.98], bands: ['side', 'window'], y: [0.5, 2.06], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.39, 2.41], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.39, 2.41], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [2.064, 2.6], bands: ['tuck', 'side'], y: [-1, 0.76] }, { part: 'bumperF', x: [2.41, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.9, -2.271], bands: ['tuck', 'side'], y: [-1, 0.64] });
        R.push({ part: 'hood', x: [1.1, 2.39], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top: the face stays with the body)
        R.push({ part: 'tailgate', x: [-2.9, -2.795], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9];
        const GR = [0.6, 0.61, 0.64], LIN = [0.17, 0.17, 0.18];   // (the step bumper's grey; the bed liner)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the bed open on top (segment 1), the cab's back wall (2), the roof with the side glass (3), the windscreen
        //      (4); the sills a shade darker between the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (k === 1 && e >= 3 && e <= 5) return null;                   // (the bed)
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.98 ? G : P;                // (the front door's glass to its front corner)
            if (kind === 'r') return G;                                   // (the door's glass)
            return P;
          }
          return kind === 'gf' ? G : P;                                   // (the top: the windscreen; else the roof, the bonnet, the back wall)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.62, low: 'bumperR', high: 'tailgate' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar in paint (wide: a regular cab's), the A-pillar in paint;
        //      the rear window in the cab's back wall (a flat pane in a black frame) ----
        LD.band([[-0.41, 0], [0.98, 0], [0.98, 0.05], [-0.41, 0.05]], B, null, 0.009);                       // along the belt
        LD.band([[-0.41, 0.93], [0.3, 0.93], [0.3, 1], [-0.41, 1]], B, null, 0.009);                       // under the roof's edge
        LD.band([[-0.41, 0], [-0.2, 0], [-0.2, 1], [-0.41, 1]], P, null, 0.01);                              // the B-pillar (paint)
        LD.band([[0.36, 0.86], [0.98, 0.04], [0.98, 1], [0.3, 1]], P, null, 0.01);                          // the A-pillar (paint, over the glass's edge)
        K.rect(-0.423, 1.61, 0, 1.36, 0.44, B, { dir: '-x', part: 'body' });
        K.rect(-0.425, 1.61, 0, 1.28, 0.36, G, { dir: '-x', part: 'body' });
        // ---- the cowl's black scuttle panel (no beads along the roof: the budget) ----
        LD.top([[1.1, -0.8], [1.14, -0.84], [1.14, 0.84], [1.1, 0.8]], B, 0.006);
        // ---- the side: the shoulder's crease straight from the nose to the tailgate, the shut lines, the handles, the repeaters, the
        //      fuel cap on the bed's left side (the garage's stripes, decals, sun strip and calipers: K.deli) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[-2.85, 1.1], [2.3, 1.1], [2.3, 1.111], [-2.85, 1.111]], K.shade(P, 0.82), null, 0.005);
        for (const x of [0.98, -0.4]) LD.side([[x - 0.006, 0.55], [x + 0.006, 0.55], [x + 0.006, 1.33], [x - 0.006, 1.33]], D, null, 0.005);
        LD.side([[-0.4, 0.55], [0.98, 0.55], [0.98, 0.557], [-0.4, 0.557]], D, null, 0.005);   // (the door's at the sill)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const x = -0.25, host = sd < 0 ? 'doorL' : 'doorR';
          K.rect(x, 1.22, sd * (L.prop(x, 'w') + 0.003), 0.18, 0.035, B, { dir: fz(sd), host }); } });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-0.75 + Math.cos(i * Math.PI / 3) * 0.055, 1.14 + Math.sin(i * Math.PI / 3) * 0.055, -0.914]).reverse(), D, { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 6 : 4, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.05;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        { // (behind the lamp face, seen once the grille or a lamp is off: dark across the whole opening, 3.5 cm behind the skin in the middle, 4 cm at the lamps, so a dent does not bring paint through it)
          const q = (y, z, d) => [2.41 - (y - 0.766) * 0.039 - d, y, z], o = { part: 'body', inner: true, sub: 'hole' };
          face([q(0.721, -0.319, 0.035), q(0.721, 0.319, 0.035), q(1.276, 0.319, 0.035), q(1.276, -0.319, 0.035)], [0.07, 0.07, 0.08], [1, 0, 0], o);
          for (const sd of [-1, 1]) face([q(0.721, sd * 0.299, 0.04), q(0.721, sd * 0.828, 0.04), q(1.268, sd * 0.838, 0.04), q(1.276, sd * 0.299, 0.04)], [0.05, 0.05, 0.055], [1, 0, 0], o); }
        // ---- the nose: square lamps in the upper corners (parts of their own), a flat lens in each; one big grey frame between them
        //      round the grille, a wide bar across it at the lamps' height ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(2.4007, 1.1, sd * 0.68, 0.07, { pts: [[-0.13, -0.1], [0.13, -0.1], [0.13, 0.1], [-0.13, 0.1]], lean: 0.039, ring: B, host: hz });   // (leaning with the panel, in front of its paint)
          K.rect(2.4057, 1.1, sd * 0.68, 0.2, 0.012, [0.7, 0.72, 0.76], { host: hz }); } });
        K.part('grille', () => K.deli('maska', () => { K.rect(2.4045, 1.0, 0, 0.98, 0.46, GR, { part: 'grille' });
          K.grille(2.409, 1.0, 0, 0.88, 0.38, { slats: 1, col: B, slatCol: GR });
          K.rect(2.411, 1.08, 0, 0.9, 0.07, GR, { part: 'grille' }); }));
        // ---- the front bumper (steel, a fleet truck's: no fog lamps): the plate, the intake under it; the indicators at the lamps' outer ends and the
        //      repeaters on the fenders; the black lips under the bumpers (the garage's: K.deli) ----
        K.part('bumperF', () => {
          K.rect(2.447, 0.6, 0, 0.4, 0.13, WH);
          K.grille(2.447, 0.53, 0, 0.7, 0.06, { slats: 1 });
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.4055, 0.96, sd * 0.68, 0.24, 0.05, AMB, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.1, 1.06, sd * (L.prop(2.1, 'w') + 0.003), 0.07, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.4, 0.43, 0, 0.1, 0.05, 1.6, 0, B, null, false, { part: 'bumperF' }); });
        // ---- the bonnet: flat and high, a wide low bulge down its middle (the garage's bonnet in its place: K.deli) ----
        K.part('hood', () => K.deli('hauba', () => {
          const ring = (x, h, w) => { const y = L.topY(x, 0); return [[x, y - 0.01, -w], [x, y + h, -w + 0.06], [x, y + h, w - 0.06], [x, y - 0.01, w]]; };
          K.skin([ring(2.28, 0.004, 0.5), ring(2.15, 0.022, 0.5), ring(1.38, 0.022, 0.5), ring(1.2, 0.004, 0.5)], P, P, P);
        }));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.38, 0.22]) K.bar([1.1, L.topY(1.1, z - 0.26) + 0.012, z - 0.26], [1.03, L.topY(1.03, z + 0.26) + 0.014, z + 0.26], 0.01, B, { n: 3, part: 'wiperFront' });
        // ---- the mirrors (black, tall: a towing truck's) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.92, 1.44, sd * 0.97, { col: B, w: 0.13, h: 0.28, d: 0.24, crack: 1 }); });
        // ---- the roof (the garage's: K.deli; stock: nothing), the wing's place (none on a pickup) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the bed: the liner over its floor, the wheel tubs' boxes, the tie-down hooks; the tailgate's inside, its handle ----
        { const o = { part: 'body', noCrush: true }, yF = 0.68, W = 0.83;
          face([[-2.79, yF, -W], [-0.43, yF, -W], [-0.43, yF, W], [-2.79, yF, W]], LIN, [0, 1, 0], o);
          for (const sd of [-1, 1]) { face([[-2.3, yF + 0.26, sd * 0.57], [-1.314, yF + 0.26, sd * 0.57], [-1.314, yF + 0.26, sd * 0.83], [-2.3, yF + 0.26, sd * 0.83]], LIN, [0, 1, 0], o);   // (the wheel tubs' tops)
            K.rect(-1.61, 1.04, sd * (W + 0.03), 2.3, 0.4, LIN, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, o));
            if (K.hi) for (const x of [-2.6, -0.6]) K.box(x, 1.12, sd * (W + 0.02), 0.06, 0.03, 0.03, 0, GR, null, false, o); }
          K.rect(-0.435, 0.98, 0, 1.66, 0.58, LIN, Object.assign({ dir: '-x' }, o));
          K.part('tailgate', () => K.rect(-2.792, 0.98, 0, 1.62, 0.5, LIN, { dir: 'x', inner: true })); }
        K.part('tailgate', () => K.deli('prtljaznik', () => { K.rect(-2.858, 1.18, 0, 0.26, 0.06, B, { dir: '-x' });
          K.rect(-2.857, 1.05, 0, 1.34, 0.012, K.shade(P, 0.82), { dir: '-x' }); }));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        // ---- the tail: upright lamps on the bed's corners (parts of their own: the lit lens, its dark copy behind it, the amber and the
        //      white pieces); the step bumper in grey, the plate on it; the exhaust out at the right ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-2.861, 1.11, sd * 0.81, 0.11, 0.2, { host: tp });
          K.rect(-2.858, 1.05, sd * 0.81, 0.108, 0.36, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.8615, 0.94, sd * 0.81, 0.11, 0.07, WH, { dir: '-x', host: tp }); } });
        K.part('bumperR', () => { K.box(-2.895, 0.46, 0, 0.09, 0.15, 1.78, 0, GR, GR, false);
          K.rect(-2.941, 0.5, 0, 0.5, 0.08, [0.3, 0.3, 0.32], { dir: '-x' });   // (the step's tread)
          }, { hinge: [[-2.85, 0.6, -0.85], [-2.85, 0.6, 0.85]] });
        K.box(-2.942, 0.47, 0, 0.004, 0.13, 0.4, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-2.45, 0.36, 0.55, 0.035, 0.25, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): on the right A-pillar's foot, raked back ----
        K.part('aerial', () => K.deli('antena', () => { K.box(1.04, 1.23, 0.885, 0.04, 0.02, 0.03, 0, B, null, true);
          K.bar([1.04, 1.25, 0.885], [0.74, 1.77, 0.885], 0.004, B, { n: 3 }); }), { noDent: true });
        // ---- under it: the floor pan, narrowed between the wheels ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.85, -2.271, 0.83, 0.46], [-2.271, -1.343, 0.6, 0.4], [-1.343, 1.136, 0.85, 0.4], [1.136, 2.064, 0.6, 0.42], [2.064, 2.44, 0.8, 0.45]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.12, 1.32, -0.7], [1.12, 1.32, 0.7]);
        K.hinge('tailgate', [-2.84, 0.7, -0.8], [-2.84, 0.7, 0.8]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.97, 0.6, sd * 0.9], [0.97, 1.2, sd * 0.9]);
        // ---- Visoki: the handles' grips, the bonnet's shut lines, the plates framed with dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, host] of [[-0.25, sd < 0 ? 'doorL' : 'doorR']])
            K.box(x, 1.211, sd * (L.prop(x, 'w') + 0.009), 0.15, 0.02, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host });
          for (const sd of [-1, 1]) LD.top([[1.1, sd * 0.835], [2.3, sd * 0.815], [2.3, sd * 0.822], [1.1, sd * 0.842]], D, 0.004);
          K.rect(-2.858, 0.615, 0, 1.6, 0.006, D, { dir: '-x', host: 'tailgate' });
          for (const [x, y, dir, host, w, h] of [[2.4475, 0.6, 1, 'bumperF', 0.4, 0.13], [-2.9435, 0.535, -1, 'plate', 0.4, 0.13]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y + h * 0.36, 0, w, h * 0.22, [0.2, 0.32, 0.62], { dir: dir > 0 ? 'x' : '-x', host });   // (the plate's band over its characters)
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.1, (i - 1.5) * w * 0.21, w * 0.12, h * 0.42, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(0.12, 1.55, -0.4, { inner: true, r: 0.12, lean: 0.25, hands: [0.48, 1.38, 0.18], feet: [0.84, 0.68, 0.13], suit: [0.42, 0.4, 0.34], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block): the cabin (one bench, rubber floor), the B-pillars' posts, the V8 in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.36, 0.38], SEAT2 = [0.2, 0.2, 0.21];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the rubber mat, the tunnel
          K.face([[-0.39, 0.6, 0.83], [0.92, 0.6, 0.83], [0.92, 0.6, -0.83], [-0.39, 0.6, -0.83]], CARP, IN);
          K.box(0.4, 0.598, 0, 0.9, 0.14, 0.3, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, the binnacle over two dials (left), the vents, the radio, the heater's knobs
          const prof = (z) => [[1.0, 1.28], [0.8, 1.305], [0.69, 1.28], [0.65, 1.2], [0.68, 1.04], [0.86, 0.98], [1.02, 1.06]].map(([x, y]) => [x, y, z]);
          K.skin([-0.82, -0.14, 0.14, 0.82].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.74, 1.295, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          K.face([[0.66, 1.365, DZ - 0.18], [0.66, 1.365, DZ + 0.18], [0.82, 1.365, DZ + 0.18], [0.82, 1.365, DZ - 0.18]], PL, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(0.658, 1.25, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.656, 1.25, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.6545, 1.25 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.6545, 1.25 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.6545, 1.25 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.6545, 1.25 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.654, 1.246, z - 0.003], [0.654, 1.254, z + 0.003], [0.654, 1.286, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.68, 1.06, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          face([[0.648, 1.13, -0.11], [0.648, 1.13, 0.11], [0.648, 1.18, 0.11], [0.648, 1.18, -0.11]], BLK, BK, IN);
          face([[0.646, 1.147, -0.07], [0.646, 1.147, 0.03], [0.646, 1.165, 0.03], [0.646, 1.165, -0.07]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.075, 0, 0.075]) K.discX(0.65, 1.09, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.657, 1.24, sd * 0.7, 0.04, 8, PL3, -1, IN); K.discX(0.655, 1.24, sd * 0.7, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.668, 1.1, 0.2], [0.668, 1.1, 0.56], [0.658, 1.18, 0.56], [0.658, 1.18, 0.2]], PL2, BK, IN);
          // the steering wheel
          { const C = [0.53, 1.4, DZ], ax = [0.6, -0.8], R = 0.19, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.71, 1.26, DZ], 0.03, PL, inn({ n: 6 })); }
          // the bench across the cab (vinyl: a fleet truck's): its cushion, its back against the cab's wall, two headrests; the belts;
          //   the gear lever on the column
          { const x0 = 0.12;
            K.box(x0, 0.7, 0, 0.5, 0.14, 1.56, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.26, 0.85, -0.77], [x0 - 0.26, 0.85, 0.77], [x0 - 0.36, 1.46, 0.76], [x0 - 0.36, 1.46, -0.76]], 0.09, SEAT, IN);
            for (const sd of [-1, 1]) { const z = sd * 0.4;
              K.plate([[x0 - 0.36, 1.49, z - 0.12], [x0 - 0.36, 1.49, z + 0.12], [x0 - 0.37, 1.6, z + 0.11], [x0 - 0.37, 1.6, z - 0.11]], 0.07, SEAT2, IN);
              K.bar([x0 - 0.31, 1.44, z + sd * 0.19], [x0 + 0.08, 0.88, z - sd * 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
            K.bar([0.64, 1.3, DZ + 0.06], [0.52, 1.24, DZ + 0.2], 0.008, [0.5, 0.5, 0.52], inn({ n: 3 })); }
          // the pedals (an automatic's two)
          for (const dz of [-0.06, 0.08]) face([[0.86, 0.68, DZ + dz - 0.035], [0.86, 0.68, DZ + dz + 0.035], [0.88, 0.77, DZ + dz + 0.035], [0.88, 0.77, DZ + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) for (const [xc, host] of [[0.3, sd < 0 ? 'doorL' : 'doorR']]) {
            const z = sd * 0.845, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 1.06, z, 1.2, 0.4, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 1.12, z - sd * 0.002, 0.8, 0.13, SEAT2, Object.assign({ dir }, oo));
            K.box(xc - 0.06, 1.0, z - sd * 0.03, 0.56, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + 0.4, 1.2, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xc + 0.36, 0.78, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1])   // (the B-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.37, 1.36, sd * 0.86], [-0.37, 1.87, sd * 0.68], 0.04, D, { n: 4, inner: true, part: 'body' });
        K.engine(1.72, 0.58, 0, { l: 0.7, w: 0.66, h: 0.44 });
        K.box(1.72, 1.03, 0, 0.44, 0.05, 0.4, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.22, 0.88, 0.48, 0.26, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(1.24, 0.92, -0.48, 0.3, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.5, 0.75, sd * 0.62, 0.12, 0.3, 0.12, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.14, 1.06, -0.25, 0.07, 0.1, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the grille: the radiator support, the radiator, the crash bar; the tail's
        //      panel behind the step bumper ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.3, 0.86, 0, 1.6, 0.72, K.shade(P, 0.62), od('x'));
          K.box(2.33, 0.66, 0, 0.05, 0.56, 1.2, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.76, 0.88, 1.0, 1.12]) K.rect(2.3565, y, 0, 1.16, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(2.25, 0.62, sd * 0.86, 0.3, 0.36, K.shade(P, 0.55), od(fz(sd)));
          K.box(2.4, 0.5, 0, 0.06, 0.12, 1.6, 0, ST, null, true, o);
          K.rect(-2.83, 0.54, 0, 1.7, 0.16, K.shade(P, 0.62), od('-x'));
          K.box(-2.86, 0.47, 0, 0.05, 0.1, 1.6, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.045, 1.27, 0], E = [0.8, 1.285, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.045, 1.27, sd * 0.3], C = [1.035, 1.24, sd * 0.86], D2 = [0.8, 1.285, sd * 0.86], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
