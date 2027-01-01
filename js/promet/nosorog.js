/* Prometno vozilo 'nosorog' (Promet AFR, docs/promet-afr.md) — NOSOROG: dvokabinski poltovornjak, 5.3 m, v prometu na progah
   Podsaharske Afrike; uporabnik ga ne izbere. Razred in mere: najbolj prodajani dvokabinski poltovornjaki v Juzni Afriki (5.3 m,
   medosje 3.09 m, 1.86 m siroko, 1.82 m visoko, dizel, zadnji pogon). Oblika svoja: visok zaobljen nos, velika trapezna maska v sivi
   barvi s tremi letvami, zarometi potegnjeni nazaj in navzgor na zunanjih koncih, pokrov z dvema rebroma, zascitni lok za kabino nad
   kesonom (siv), visoke zadnje luci na vogalih kesona, stopnicast odbijac zadaj. Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'nosorog', name: 'NOSOROG', cat: 'mali', ord: 132, traffic: 'afr',
    colors: [0xf2f2ee, 0xc8ccd0, 0xb4bcc4, 0xe0d8c4],   // (bela, srebrni, bez; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Dvokabinski poltovornjak v prometu Podsaharske Afrike.',
    // (a 2.8 l diesel's 150 kW, heavy and tall: slow to turn in, a long wheelbase)
    phys: { mass: 2080, a: 1.5, b: 1.58, kI: 1.05, kw: 150, redline: 4200, idle: 750, gears: [4.7, 2.7, 1.7, 1.2, 1.0, 0.8], final: 3.9, rw: 0.38, cDrag: 0.48, len: 5.3, wid: 1.86, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.3, kv: 1.9, rmin: 6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer)
    stats: { power: 4, grip: 4, weight: 2, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.26, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.39, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.14, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.14, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.2, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.2, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'diesel', hz: 0.9, turbo: 0.7, loud: 1.0 },
    partNames: { tailgate: 'tailgate', quarterL: 'left rear door', quarterR: 'right rear door', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial', grille: 'front grille' },
    // the truck's set (the bumpers, the front doors, the mirrors) and the pickup's own: the bonnet, the rear doors (quarterL / R: the
    // cab's second pair, render.js xRearDoor swings them), the tailgate, each lamp, the plate on the rear step bumper
    parts: { set: 'truck', ht: 1.81, y0: 0.4,
      extra: {
        hood: { lx: 0.65 },
        quarterL: { lx: -0.19 },
        quarterR: { lx: -0.19 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.07, lz: 0, f: 0.35 },
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.9, lz: -0.71, y: 0.98 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.9, lz: 0.71, y: 0.98 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.49, h: 0.08, lx: 0.9, lz: 0, y: 0.9 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.07, lz: -0.9, y: 0.95 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.07, lz: 0.9, y: 0.95 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.1, lz: 0, y: 0.535, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.4, lz: -0.05, f: 0.58 },
        aerial: { z: 0, th: 0.5, corner: 1, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: 0.38, lz: 0.95, f: 0.6 },
      },
      over: { doorL: { lx: 0.18, y: 1.05 }, doorR: { lx: 0.18, y: 1.05 }, mirrorL: { lx: 0.34, y: 1.25 }, mirrorR: { lx: 0.34, y: 1.25 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },   // (a long double cab with a bed: the shell over a car's 1400; its cabin: the dashboard with its dials, the wheel, the seats, four doors' cards)
      body: { len: 5.3, wid: 1.86, door: [0.98, -0.02], bumpY: [0.72, 0.62],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.855, 0.885, 0.46, 1.13, 0.865, 1.16, 0.006, 'b', 0.1],     // the tailgate's face (the cap)
          [-2.795, 0.905, 0.4, 1.155, 0.885, 1.185, 0.008, 'b', 0.1],          // the tailgate's top: the bed open from here
          [-1.03, 0.91, 0.4, 1.165, 0.89, 1.195, 0.008, 'gr', 0.1],            // the bed's front (the headboard): its segment the cab's back wall
          [-1.02, 0.91, 0.4, 1.21, 0.745, 1.79, 0.035, 'r', 0.1],              // the roof's rear edge
          [0.32, 0.915, 0.4, 1.22, 0.765, 1.81, 0.035, 'gf', 0.1],             // the windscreen's top (raked a little more)
          [1.066, 0.92, 0.4, 1.2, 0.86, 1.225, 0.02, 'b', 0.1],                // its base (the cowl, on the front arch's rear end): the bonnet
          [2.27, 0.9, 0.42, 1.14, 0.82, 1.2, 0.03, 'b', 0.1],                  // the bonnet's front edge (high, rounded)
          [2.38, 0.88, 0.44, 1.1, 0.8, 1.15, 0.02, 'b', 0.1],                  // the lamp face's top
          [2.4, 0.88, 0.45, 0.7, 0.815, 0.72, 0.006, 'b', 0.1],                // its foot: the front bumper's top
          [2.445, 0.86, 0.48, 0.68, 0.79, 0.7, 0.004, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.5 by both axles: the arches cut where the hubs' circles (r 0.45) meet it: 1.066 / 1.934, -2.0137 / -1.1463)
        eye: { x: -0.3, y: 1.55, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.265, seg: 32, segHi: 64, rim: [0.78, 0.79, 0.82], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.75, 1.1], y: [1.1, 1.45], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [-0.02, 0.98], bands: ['side', 'window'], y: [0.5, 1.85], side: s });
        for (const s of 'LR') R.push({ part: 'quarter' + s, x: [-1.02, -0.02], bands: ['side', 'window'], y: [0.5, 1.85], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.38, 2.4], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.38, 2.4], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.934, 2.6], bands: ['tuck', 'side'], y: [-1, 0.72] }, { part: 'bumperF', x: [2.4, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.9, -2.0137], bands: ['tuck', 'side'], y: [-1, 0.62] });
        R.push({ part: 'hood', x: [1.066, 2.38], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top: the face stays with the body)
        R.push({ part: 'tailgate', x: [-2.9, -2.795], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const GR = [0.6, 0.61, 0.64], LIN = [0.17, 0.17, 0.18];   // (the step bumper's grey; the bed liner)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the bed open on top (segment 1), the cab's back wall (2), the roof with the side glass (3), the windscreen
        //      (4); the sills a shade darker between the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (k === 1 && e >= 3 && e <= 5) return null;                   // (the bed)
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.98 ? G : P;                // (the front door's glass to its front corner)
            if (kind === 'r') return G;                                   // (the front and the rear door's glass)
            return P;
          }
          return kind === 'gf' ? G : P;                                   // (the top: the windscreen; else the roof, the bonnet, the back wall)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.62, low: 'bumperR', high: 'tailgate' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the A-pillar in paint; the rear window in the cab's
        //      back wall (a flat pane in a black frame) ----
        // (flat quads on the window band, split at the section and the door cuts: LD.band costs ~60 triangles a line, these ~4 a span)
        const XQ = -1.02, XE = -0.02, XD = 0.98, hostAt = (xm, s) => xm > XE && xm < XD ? 'door' + s : xm > XQ && xm < XE ? 'quarter' + s : 'body';
        const bandQ = (x0, x1, u0, u1, col) => { const cut = [0.32, XD, XE, XQ].filter(x => x > x0 + 1e-4 && x < x1 - 1e-4), xs = [x0, ...cut.sort((a, b) => a - b), x1];
          const at = (x, u, sd) => [x, L.prop(x, 'ybelt') + u * (L.prop(x, 'yt') - L.prop(x, 'ybelt')), sd * (L.prop(x, 'w') + u * (L.prop(x, 'wt') - L.prop(x, 'w')) + 0.009)];
          for (const sd of [-1, 1]) for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1];
            face([at(a, u0, sd), at(b, u0, sd), at(b, u1, sd), at(a, u1, sd)], col, [0, 0.3, sd], { host: hostAt((a + b) / 2, sd < 0 ? 'L' : 'R') }); } };
        const bandP = (poly, col, lift) => { for (const sd of [-1, 1]) face(poly.map(([x, u]) => [x, L.prop(x, 'ybelt') + u * (L.prop(x, 'yt') - L.prop(x, 'ybelt')),
          sd * (L.prop(x, 'w') + u * (L.prop(x, 'wt') - L.prop(x, 'w')) + lift)]), col, [0, 0.3, sd], { host: 'body' }); };
        bandQ(XQ, XD, 0, 0.05, B);                                                                // along the belt
        bandQ(XQ, 0.32, 0.93, 1, B);                                                              // under the roof's edge
        bandP([[-0.09, 0], [0.05, 0], [0.05, 1], [-0.09, 1]], B, 0.009);                         // the B-pillar
        bandP([[XQ, 0], [-0.94, 0], [-0.94, 1], [XQ, 1]], B, 0.009);                             // the rear door's rear frame
        bandP([[0.38, 0.86], [XD, 0.04], [XD, 1], [0.32, 1]], P, 0.01);                          // the A-pillar (paint, over the glass's edge)
        K.rect(-1.033, 1.5, 0, 1.3, 0.48, B, { dir: '-x', part: 'body' });
        K.rect(-1.035, 1.5, 0, 1.22, 0.4, G, { dir: '-x', part: 'body' });
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl; the cowl's black
        //      scuttle panel ----
        for (const sd of [-1, 1]) {
          const path = [-1.0, 0.32, 1.04].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.008, -0.022], [0.02, 0.012], [-0.014, 0.018]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.06, -0.8], [1.1, -0.84], [1.1, 0.84], [1.06, 0.8]], B, 0.006);
        // ---- the side: the shoulder's crease straight from the nose to the tailgate, the shut lines, the handles, the repeaters, the
        //      fuel cap on the bed's left side (the garage's stripes, decals, sun strip and calipers: K.deli) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        const sideQ = (x0, x1, y0, y1, col, lift, cuts) => { const cut = (cuts || [-2.795, -1.03, XQ, XE, 0.32, XD, 1.066, 2.27]).filter(x => x > x0 + 1e-4 && x < x1 - 1e-4), xs = [x0, ...cut.sort((a, b) => a - b), x1];
          for (const sd of [-1, 1]) for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], za = sd * (L.prop(a, 'w') + (lift || 0.005)), zb = sd * (L.prop(b, 'w') + (lift || 0.005));
            face([[a, y0, za], [b, y0, zb], [b, y1, zb], [a, y1, za]], col, [0, 0, sd], { host: hostAt((a + b) / 2, sd < 0 ? 'L' : 'R') }); } };
        sideQ(-2.85, 2.37, 0.985, 0.996, K.shade(P, 0.82), 0, [-2.795, XQ, XE, XD, 2.27]);   // (cut only at the doors and the bends: the sides between are near straight)
        for (const x of [XD, XE, XQ]) sideQ(x - 0.006, x + 0.006, 0.53, 1.2, D);
        sideQ(XQ, XD, 0.53, 0.537, D);   // (the doors' at the sill)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, host] of [[0.12, sd < 0 ? 'doorL' : 'doorR'], [-0.88, sd < 0 ? 'quarterL' : 'quarterR']])
          K.rect(x, 1.12, sd * (L.prop(x, 'w') + 0.003), 0.16, 0.03, B, { dir: fz(sd), host }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.25 + Math.cos(i * Math.PI / 3) * 0.055, 1.02 + Math.sin(i * Math.PI / 3) * 0.055, -0.914]).reverse(), D, { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 7 : 4, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.05;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: head lamps swept back and up at their outer ends (parts of their own), each with a projector and a lamp band
        //      under it; a big trapezoid grille between and under them, grey, three bars across ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.66;
          const LP = [[-0.16, -0.04], [0.1, -0.06], [0.17, 0.0], [0.15, 0.06], [-0.16, 0.035]];   // (the lens: outwards, up)
          K.headLamp(2.389, 1.0, z, 0.06, { pts: LP, d: 0.05, ring: B, ringW: 0.012, host: hz });
          K.discX(2.3935, 1.0, z - sd * 0.06, 0.042, 6, [0.7, 0.72, 0.76], 1, { host: hz });
          if (K.hi) K.discX(2.3945, 1.0, z - sd * 0.06, 0.016, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(2.3935, 0.968, z + sd * 0.02, 0.24, 0.014, [0.95, 0.96, 1], { host: hz }); } });   // (the lamp band)
        K.deli('maska', () => {
          const x = (y) => 2.4 - (y - 0.726) * 0.045, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the grille or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.676 + i * 0.0282, 0.676 + (i + 1) * 0.0282, 0.6, -0.016), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.676, 0.59], [0.676, 0.87], [1.098, 0.87], [1.156, 0.59]].map(([y, z]) => [x(y) - 0.021, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            K.grille(2.403, 0.9, 0, 0.98, 0.26, { slats: 3, col: B, slatCol: GR });
            K.rect(2.406, 1.04, 0, 0.9, 0.025, GR);
            K.rect(2.403, 0.9, 0, 0.98, 0.26, [0.14, 0.14, 0.15], { dir: '-x', inner: true });   // (its back, seen when it lies face down)
          });
        });
        // ---- the front bumper: the plate, the intakes beside it, the fog lamps; the indicators at the lamps' outer ends and the
        //      repeaters on the fenders; the black lips under the bumpers (the garage's: K.deli) ----
        K.part('bumperF', () => {
          K.rect(2.447, 0.6, 0, 0.4, 0.13, WH);
          for (const sd of [-1, 1]) { K.grille(2.447, 0.56, sd * 0.43, 0.22, 0.07, { slats: 1 });
            if (K.hi) K.discX(2.447, 0.56, sd * 0.68, 0.036, 6, B, 1); K.discX(2.448, 0.56, sd * 0.68, 0.028, 6, WH, 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.3915, 0.995, sd * 0.81, 0.04, 0.07, AMB, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.06, 0.9, sd * (L.prop(2.06, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.4, 0.43, 0, 0.1, 0.05, 1.6, 0, B, null, false, { part: 'bumperF' }); K.box(-2.83, 0.44, 0, 0.08, 0.04, 1.5, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: flat, a low bulge down its middle (the garage's bonnet in its place: K.deli) ----
        K.part('hood', () => K.deli('hauba', () => {
          const ring = (x, h, w) => { const y = L.topY(x, 0); return [[x, y - 0.01, -w], [x, y + h, -w + 0.06], [x, y + h, w - 0.06], [x, y - 0.01, w]]; };
          for (const zc of [-0.36, 0.36]) { const rr = (x, h) => { const y = L.topY(x, zc); return [[x, y - 0.01, zc - 0.07], [x, y + h, zc], [x, y - 0.01, zc + 0.07]]; };
            K.skin([rr(2.18, 0.004), rr(1.7, 0.016), rr(1.2, 0.004)], P, P, P); }   // (two ridges)
        }));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.38, 0.22]) K.bar([1.1, L.topY(1.1, z - 0.26) + 0.012, z - 0.26], [1.03, L.topY(1.03, z + 0.26) + 0.014, z + 0.26], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperFront' });
        // ---- the mirrors (black, big: a work truck's) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.92, 1.28, sd * 0.98, { col: B, w: 0.12, h: 0.17, d: 0.2, crack: 1 }); });
        // ---- the roof (the garage's: K.deli; stock: nothing), the wing's place (none on a pickup) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the sports bar over the bed behind the cab: two uprights on the bed's sides, a hoop across, two stays back (grey) ----
        K.part('body', () => { for (const sd of [-1, 1]) { const z = sd * 0.8;
          K.bar([-1.18, 1.17, z], [-1.14, 1.56, z * 0.96], 0.028, GR, { n: 3 });
          K.bar([-1.16, 1.36, z * 0.98], [-1.7, 1.18, z], 0.022, GR, { n: 3 }); }
          K.bar([-1.14, 1.56, -0.77], [-1.14, 1.56, 0.77], 0.028, GR, { n: 3 }); });
        // ---- the bed: the liner over its floor, the wheel tubs' boxes, the tie-down hooks; the tailgate's inside, its handle ----
        { const o = { part: 'body', noCrush: true }, yF = 0.62, W = 0.83;
          face([[-2.79, yF, -W], [-1.04, yF, -W], [-1.04, yF, W], [-2.79, yF, W]], LIN, [0, 1, 0], o);
          for (const sd of [-1, 1]) { K.box(-1.58, yF, sd * 0.7, 0.92, 0.26, 0.26, 0, LIN, LIN, true, o);
            K.rect(-1.9, 0.98, sd * (W + 0.03), 1.6, 0.34, LIN, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, o));
            if (K.hi) for (const x of [-2.6, -1.2]) K.box(x, 1.0, sd * (W + 0.02), 0.06, 0.03, 0.03, 0, GR, null, false, o); }
          K.rect(-1.045, 0.9, 0, 1.66, 0.5, LIN, Object.assign({ dir: '-x' }, o));
          K.part('tailgate', () => K.rect(-2.792, 0.9, 0, 1.62, 0.42, LIN, { dir: 'x', inner: true })); }
        K.part('tailgate', () => K.deli('prtljaznik', () => { K.rect(-2.858, 1.06, 0, 0.24, 0.06, B, { dir: '-x' });
          K.rect(-2.857, 0.93, 0, 1.34, 0.012, K.shade(P, 0.82), { dir: '-x' }); }));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        // ---- the tail: upright lamps on the bed's corners (parts of their own: the lit lens, its dark copy behind it, the amber and the
        //      white pieces); the step bumper in grey, the plate on it; the exhaust out at the right ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-2.861, 1.0, sd * 0.82, 0.1, 0.24, { host: tp });
          K.rect(-2.858, 0.93, sd * 0.82, 0.098, 0.4, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.8615, 0.87, sd * 0.82, 0.1, 0.06, WH, { dir: '-x', host: tp });
          K.rect(-2.8615, 0.8, sd * 0.82, 0.1, 0.05, AMB, { dir: '-x', host: tp });
          K.rect(-2.8, 1.0, sd * (L.prop(-2.8, 'w') + 0.003), 0.08, 0.2, RED, { dir: fz(sd), host: tp }); } });   // (the wrap round the bed's corner)
        K.part('bumperR', () => { K.box(-2.895, 0.46, 0, 0.09, 0.15, 1.78, 0, GR, GR, false);
          if (K.hi) K.box(-2.93, 0.5, 0, 0.012, 0.1, 0.5, 0, [0.3, 0.3, 0.32], null, false);   // (the step's tread)
          for (const sd of [-1, 1]) K.rect(-2.941, 0.535, sd * 0.62, 0.12, 0.035, RED, { dir: '-x' }); }, { hinge: [[-2.85, 0.6, -0.85], [-2.85, 0.6, 0.85]] });
        K.box(-2.942, 0.47, 0, 0.004, 0.13, 0.4, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-2.3, 0.36, 0.55, 0.032, 0.25, { part: 'body', n: 6 }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): on the right A-pillar's foot, raked back ----
        K.part('aerial', () => K.deli('antena', () => { if (K.hi) K.box(1.04, 1.18, 0.885, 0.04, 0.02, 0.03, 0, B, null, true);
          K.bar([1.04, 1.2, 0.885], [0.72, 1.76, 0.885], 0.004, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- under it: the floor pan, narrowed between the wheels; the frame's rails, the rear axle's tube and its differential ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.85, -2.0137, 0.83, 0.45], [-2.0137, -1.1463, 0.6, 0.39], [-1.1463, 1.066, 0.85, 0.39], [1.066, 1.934, 0.6, 0.41], [1.934, 2.44, 0.8, 0.44]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) K.box(0, 0.3, sd * 0.45, 4.9, 0.09, 0.07, 0, D, D, false);
          K.cyl([-1.58, 0.38, -0.68], [-1.58, 0.38, 0.68], 0.045, D, { n: 3 });
          if (K.hi) K.box(-1.58, 0.27, 0.05, 0.22, 0.22, 0.24, 0, D, D, false); }, { noCrush: true });
        K.hinge('hood', [1.08, 1.22, -0.7], [1.08, 1.22, 0.7]);
        K.hinge('tailgate', [-2.84, 0.64, -0.8], [-2.84, 0.64, 0.8]);
        for (const sd of [-1, 1]) { K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.97, 0.6, sd * 0.9], [0.97, 1.15, sd * 0.9]);
          K.hinge(sd < 0 ? 'quarterL' : 'quarterR', [-0.03, 0.6, sd * 0.9], [-0.03, 1.15, sd * 0.9]); }
        // ---- Visoki: the handles' grips, the bonnet's shut lines, the plates framed with dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, host] of [[0.12, sd < 0 ? 'doorL' : 'doorR'], [-0.88, sd < 0 ? 'quarterL' : 'quarterR']])
            K.box(x, 1.111, sd * (L.prop(x, 'w') + 0.009), 0.13, 0.018, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host });
          for (const sd of [-1, 1]) LD.top([[1.1, sd * 0.835], [2.36, sd * 0.815], [2.36, sd * 0.822], [1.1, sd * 0.842]], D, 0.004);
          K.rect(-2.858, 0.625, 0, 1.6, 0.006, D, { dir: '-x', host: 'tailgate' });
          for (const [x, y, dir, host, w, h] of [[2.4475, 0.6, 1, 'bumperF', 0.4, 0.13], [-2.9435, 0.535, -1, 'plate', 0.4, 0.13]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y + h * 0.36, 0, w, h * 0.22, [0.2, 0.32, 0.62], { dir: dir > 0 ? 'x' : '-x', host });   // (the plate's band over its characters)
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.1, (i - 1.5) * w * 0.21, w * 0.12, h * 0.42, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.03, 1.48, -0.38, { inner: true, r: 0.12, lean: 0.25, hands: [0.48, 1.33, 0.18], feet: [0.84, 0.68, 0.13], suit: [0.3, 0.36, 0.44], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block): the cabin, the B- and the C-pillars' posts, the diesel in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.36, 0.38], SEAT2 = [0.2, 0.2, 0.21];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the carpet, the tunnel
          K.face([[-1.0, 0.6, 0.83], [0.92, 0.6, 0.83], [0.92, 0.6, -0.83], [-1.0, 0.6, -0.83]], CARP, IN);
          K.box(0.25, 0.598, 0, 1.3, 0.14, 0.3, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, the binnacle over two dials (left), the vents, the radio, the heater's knobs
          const prof = (z) => [[1.0, 1.2], [0.8, 1.225], [0.69, 1.2], [0.65, 1.12], [0.68, 0.98], [0.86, 0.94], [1.02, 1.0]].map(([x, y]) => [x, y, z]);
          K.skin([-0.82, -0.14, 0.14, 0.82].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.74, 1.215, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          K.face([[0.66, 1.285, DZ - 0.18], [0.66, 1.285, DZ + 0.18], [0.82, 1.285, DZ + 0.18], [0.82, 1.285, DZ - 0.18]], PL, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(0.658, 1.17, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.656, 1.17, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.6545, 1.17 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.6545, 1.17 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.6545, 1.17 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.6545, 1.17 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.654, 1.166, z - 0.003], [0.654, 1.174, z + 0.003], [0.654, 1.206, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.68, 0.98, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          face([[0.648, 1.05, -0.11], [0.648, 1.05, 0.11], [0.648, 1.1, 0.11], [0.648, 1.1, -0.11]], BLK, BK, IN);
          face([[0.646, 1.067, -0.07], [0.646, 1.067, 0.03], [0.646, 1.085, 0.03], [0.646, 1.085, -0.07]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.075, 0, 0.075]) K.discX(0.65, 1.01, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.657, 1.16, sd * 0.7, 0.04, 8, PL3, -1, IN); K.discX(0.655, 1.16, sd * 0.7, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.668, 1.02, 0.2], [0.668, 1.02, 0.56], [0.658, 1.1, 0.56], [0.658, 1.1, 0.2]], PL2, BK, IN);
          // the steering wheel
          { const C = [0.53, 1.33, DZ], ax = [0.6, -0.8], R = 0.19, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.71, 1.19, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = 0.02;
            K.box(x0, 0.7, z, 0.48, 0.13, 0.46, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.78, z + s2 * 0.23, 0.46, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.85, z - 0.21], [x0 - 0.26, 0.85, z + 0.21], [x0 - 0.38, 1.42, z + 0.19], [x0 - 0.38, 1.42, z - 0.19]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.37, 1.45, z - 0.12], [x0 - 0.37, 1.45, z + 0.12], [x0 - 0.39, 1.56, z + 0.11], [x0 - 0.39, 1.56, z - 0.11]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.4, z + sd * 0.19], [x0 + 0.08, 0.88, z - sd * 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its upright back against the cab's wall, three headrests)
          K.box(-0.7, 0.68, 0, 0.42, 0.15, 1.5, 0, SEAT2, SEAT, true, IN);
          K.plate([[-0.88, 0.83, -0.76], [-0.88, 0.83, 0.76], [-0.95, 1.36, 0.75], [-0.95, 1.36, -0.75]], 0.07, SEAT, IN);
          for (const z of [-0.5, 0, 0.5]) K.plate([[-0.95, 1.38, z - 0.1], [-0.95, 1.38, z + 0.1], [-0.97, 1.48, z + 0.095], [-0.97, 1.48, z - 0.095]], 0.06, SEAT2, IN);
          // the console: the gear lever, the hand brake
          K.box(0.42, 0.72, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.44, 0.82, 0], [0.44, 0.86, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.44, 0.84, 0], [0.41, 1.02, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.408, 1.01, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(0.1, 0.72, 0, 0.32, 0.12, 0.2, 0, PL, PL, true, IN);
          // the pedals
          for (const dz of [-0.11, 0, 0.11]) face([[0.86, 0.68, DZ + dz - 0.035], [0.86, 0.68, DZ + dz + 0.035], [0.88, 0.77, DZ + dz + 0.035], [0.88, 0.77, DZ + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) for (const [xc, host] of [[0.46, sd < 0 ? 'doorL' : 'doorR'], [-0.5, sd < 0 ? 'quarterL' : 'quarterR']]) {
            const z = sd * 0.845, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 1.02, z, 0.9, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 1.06, z - sd * 0.002, 0.66, 0.13, SEAT2, Object.assign({ dir }, oo));
            K.box(xc - 0.06, 0.96, z - sd * 0.03, 0.46, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + 0.26, 1.13, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xc + 0.22, 0.75, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.02, 1.25, sd * 0.86], [-0.02, 1.75, sd * 0.7], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.97, 1.25, sd * 0.86], [-0.97, 1.75, sd * 0.68], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.72, 0.55, 0, { l: 0.72, w: 0.6, h: 0.42 });
        K.box(1.72, 0.97, 0, 0.5, 0.05, 0.4, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.22, 0.82, 0.48, 0.26, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(1.24, 0.84, -0.48, 0.3, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.5, 0.75, sd * 0.62, 0.12, 0.3, 0.12, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.14, 0.98, -0.25, 0.07, 0.1, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the grille: the radiator support, the radiator, the crash bar; the tail's
        //      panel behind the step bumper ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.3, 0.8, 0, 1.6, 0.6, K.shade(P, 0.62), od('x'));
          K.box(2.33, 0.6, 0, 0.05, 0.48, 1.2, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.68, 0.78, 0.88, 0.98]) K.rect(2.3565, y, 0, 1.16, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(2.25, 0.62, sd * 0.86, 0.3, 0.36, K.shade(P, 0.55), od(fz(sd)));
          K.box(2.4, 0.5, 0, 0.06, 0.12, 1.6, 0, ST, null, true, o);
          K.rect(-2.83, 0.54, 0, 1.7, 0.16, K.shade(P, 0.62), od('-x'));
          K.box(-2.86, 0.47, 0, 0.05, 0.1, 1.6, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.045, 1.222, 0], E = [0.8, 1.235, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.045, 1.222, sd * 0.3], C = [1.035, 1.19, sd * 0.86], D2 = [0.8, 1.235, sd * 0.86], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
