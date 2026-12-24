/* Prometno vozilo 'lama' (Promet JA, docs/promet-juzna-amerika.md) — LAMA: hatchback z višjim pragom, 4.0 m, v prometu na
   juznoameriskih progah; uporabnik ga ne izbere. Razred in mere najbolj prodajanega vozila te vrste v Juzni Ameriki, oblika lastna:
   ozki klinasti zarometi z rezo maske med njimi, siroka spodnja odprtina z okroglimi meglenkami, plasticne obrobe lokov in pragov,
   stresni nosilci, vodoravne trapezne zadnje luci na prtljazniku, pet krakov platisc; brez znakov, napisov in imen. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'lama', name: 'LAMA', cat: 'mali', ord: 95, traffic: 'ja',
    colors: [0xd8c8a8, 0xe0d4b8, 0xa8805a, 0xb89070],   // (bez in bron; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Hatchback z višjim pragom v prometu Južne Amerike.',
    phys: { mass: 1080, a: 1.18, b: 1.37, kI: 1.0, kw: 74, redline: 6500, idle: 850, gears: [3.6, 2.05, 1.37, 1.03, 0.82], final: 4.2, rw: 0.31, cDrag: 0.36, len: 4.0, wid: 1.73, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.66, kv: 2.1, rmin: 4.2 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 3, grip: 5, weight: 6, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.3, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.94, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.09, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.09, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.45, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.45, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 0.3, loud: 0.7 },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', grille: 'front grille', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.58, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.45, h: 0.05, lx: -0.91, lz: 0, f: 0.95 },
        // (the head lamps parts of their own, on the lamp face; the tail lamps on the tailgate's corners, the plate and the rear wiper on
        // the tailgate (on: they turn with it, go with it); the front wipers on the cowl; the aerial on the roof's right rear)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: 0.978, lz: -0.65, f: 0.43 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: 0.978, lz: 0.65, f: 0.43 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.35, h: 0.04, lx: 0.978, lz: 0, y: 0.79 },   // (the grille between the lamps: its own piece, off in a head-on knock; the radiator behind it stays)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: -0.69, f: 0.48 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: 0.69, f: 0.48 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.985, lz: 0, f: 0.39, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.19, f: 0.69, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.8, lz: 0.42, f: 0.99 },
      },
      over: { hood: { lx: 0.735, y: 0.95, h: 0.06 }, trunk: { lx: -0.98, y: 1.0 }, doorL: { lx: 0.125, y: 0.85 }, doorR: { lx: 0.125, y: 0.85 },
        mirrorL: { lx: 0.37, y: 1.07 }, mirrorR: { lx: 0.37, y: 1.07 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.0, wid: 1.73, door: [0.805, -0.3], bumpY: [0.59, 0.585],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.0, 0.8, 0.3, 0.56, 0.74, 0.57, 0.004, 'b', 0.08],          // the rear bumper's face (the cap)
          [-1.975, 0.83, 0.27, 0.585, 0.77, 0.6, 0.006, 'b', 0.08],           // its top: the tailgate's lower panel from here
          [-1.955, 0.835, 0.26, 1.02, 0.71, 1.035, 0.008, 'gr', 0.08],        // the rear window's foot
          [-1.82, 0.84, 0.22, 1.04, 0.66, 1.5, 0.05, 'r', 0.09],              // the roof's rear edge (the spoiler over it)
          [-1.52, 0.85, 0.21, 1.04, 0.68, 1.535, 0.055, 'r', 0.1],            // the D-pillar's front: the side glass from here
          [0.17, 0.865, 0.205, 1.0, 0.7, 1.545, 0.055, 'gf', 0.105],          // the windscreen's top
          [1.0, 0.865, 0.205, 0.99, 0.79, 1.03, 0.05, 'b', 0.105],            // its base (the cowl): the bonnet
          [1.86, 0.845, 0.21, 0.875, 0.77, 0.89, 0.02, 'b', 0.1],             // the bonnet's front edge
          [1.945, 0.825, 0.24, 0.85, 0.75, 0.865, 0.01, 'b', 0.1],            // the lamp face's top
          [1.98, 0.81, 0.26, 0.59, 0.73, 0.6, 0.006, 'b', 0.1],               // its foot: the front bumper's top
          [2.0, 0.79, 0.28, 0.565, 0.71, 0.575, 0.003, 'b', 0.1]],            // the bumper's face (the cap)
        // (yb + tuck = 0.31, the hubs' height, from the roof's rear edge to the bonnet's front: the arches half circles, 0.805 / 1.555
        // and -1.745 / -0.995)
        eye: { x: -0.19, y: 1.24, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.19, seg: 32, segHi: 64, rim: [0.7, 0.71, 0.74], cap: [0.22, 0.22, 0.24], gap: 0.065 },
      regions: (std) => {
        const XD0 = 0.805, XD1 = -0.3, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.5, 1.1], y: [0.85, 1.25], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.3, 1.6], side: s });
        // ploskev med pokrovom in odbijacem odpade z masko, vogala z zarometoma (v odprtini ne ostane barva)
        R.push({ part: 'grille', x: [1.945, 1.98], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.945, 1.98], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.555, 2.4], bands: ['tuck', 'side'], y: [-1, 0.59] }, { part: 'bumperF', x: [1.98, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.745], bands: ['tuck', 'side'], y: [-1, 0.585] }, { part: 'bumperR', x: [-2.4, -1.975], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.98], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.945, 1.98], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.1, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.6], side: s });   // (the rear doors and quarters: the body's)
        R.push({ part: 'hood', x: [1.0, 1.945], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.4, -1.82], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CL = [0.2, 0.2, 0.21], RF = P;   // (the cladding: dark plastic; the roof's colour)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (narisano sele, ko del visi ali odpade)
        // ---- the shell: paint; the side glass (from the D-pillar to the A-pillar); the sills between the arches in the cladding's
        //      plastic; the windscreen and the tailgate's window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? CL : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.805 ? G : P;               // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                     // (the rear door's and the quarter's glass; the D-pillar)
            return P;
          }
          if (kind === 'r') return RF;                                     // (the roof)
          return kind === 'gf' || kind === 'gr' ? G : P;                  // (the windscreen, the tailgate's window; else the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, a black C-frame between the rear door's glass and
        //      the quarter window, the A-pillar's foot in paint ----
        const XQ = -1.54;
        LD.band([[XQ, 0], [0.805, 0], [0.805, 0.06], [XQ, 0.06]], B, null, 0.009);
        LD.band([[XQ, 0.915], [0.17, 0.915], [0.17, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);
        LD.band([[-0.38, 0], [-0.285, 0], [-0.285, 0.975], [-0.38, 0.975]], B, null, 0.009);        // the B-pillar
        LD.band([[-1.12, 0], [-1.02, 0], [-1.08, 0.975], [-1.18, 0.975]], B, null, 0.009);          // the rear door's frame, slanted
        LD.band([[XQ, 0], [-1.48, 0], [-1.48, 1], [XQ, 1]], B, null, 0.009);                        // the quarter window's rear frame
        LD.band([[0.215, 0.86], [0.805, 0.04], [0.805, 1], [0.17, 1]], P, null, 0.01);              // the A-pillar (paint)
        // ---- the roof's beads (the drip rail's moulding) and the cowl's scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.79, 0.17, 0.98].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          if (K.hi) K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, RF, { capA: RF, capB: P, part: 'body' });
        }
        LD.top([[0.99, -0.72], [1.035, -0.76], [1.035, 0.76], [0.99, 0.72]], B, 0.006);
        // ---- the side: no stripe stock (the garage's: K.deli, mounts.crte); the shut lines, the handles, the fuel cap; the sill's
        //      cladding between the arches ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.805, -0.3, -0.99]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.99], [x - 0.006, 0.99]], D, null, 0.005);
        for (const [xa, xb, y] of [[1.555, 2.0, 0.584], [-2.0, -1.745, 0.579]]) LD.side([[xa, y], [xb, y], [xb, y + 0.012], [xa, y + 0.012]], D, null, 0.005);   // (the bumpers' joints)
        LD.side([[-0.995, 0.3], [0.805, 0.3], [0.805, 0.42], [-0.995, 0.42]], CL, null, 0.006);   // (the sill's cladding)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { K.rect(-0.2, 0.92, sd * (L.prop(-0.2, 'w') + 0.004), 0.13, 0.026, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' });
          K.rect(-0.9, 0.92, sd * (L.prop(-0.9, 'w') + 0.004), 0.13, 0.026, B, { dir: fz(sd), host: 'body' }); } });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.55 + Math.cos(i * Math.PI / 3) * 0.05, 0.86 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.55, 'w') + 0.004]), D, { host: 'body' }));
        // ---- the wheel arches' lips: wide black plastic flares (in the paint's shade without the cladding) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.07;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: slim wedge head lamps (their own outline, parts of their own), a slot grille between them ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.rect(1.951, 0.79, sd * 0.56, 0.32, 0.09, [0.05, 0.05, 0.055], { host: hz });   // (okvir luči, temen: odpade z njo)
          K.headLamp(1.955, 0.79, sd * 0.56, 0.1, { pts: [[-0.16, -0.04], [0.13, -0.045], [0.17, -0.01], [0.17, 0.035], [-0.16, 0.05]], ring: B, host: hz });
   // (its socket: seen once the lamp is knocked out)
          for (const dz of [-0.07, 0.07]) {
            if (K.hi) K.discX(1.96, 0.79, sd * 0.56 + dz, 0.035, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            if (K.hi) K.discX(1.961, 0.79, sd * 0.56 + dz, 0.014, 6, [1, 0.99, 0.94], 1, { host: hz }); } } });
        K.deli('maska', () => {
          // za masko in zarometoma: temna notranjost z rebri hladilnika, 4 cm za plocevino
          const hx = (y) => 1.98 - (y - 0.6) * 0.1321 - 0.04, hq = (y0, y1, w, d) => [[hx(y0) + d, y0, -w], [hx(y0) + d, y0, w], [hx(y1) + d, y1, w], [hx(y1) + d, y1, -w]];
          face(hq(0.565, 0.865, 0.73, 0), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          for (const y of [0.655, 0.724, 0.793]) face(hq(y, y + 0.022, 0.5, 0.005), [0.3, 0.31, 0.34], [1, 0, 0], HOLE);
          K.grille(1.957, 0.79, 0, 0.7, 0.05, { slats: 1, part: 'grille' }); });
        // ---- the front bumper: a wide lower intake, the plate, round fog lamps in black bezels; the indicators ----
        K.part('bumperF', () => {
          K.grille(2.003, 0.34, 0, 0.96, 0.12, { slats: 3 });
          K.rect(2.004, 0.48, 0, 0.34, 0.11, WH);
          for (const sd of [-1, 1]) { K.discX(2.0, 0.36, sd * 0.62, 0.05, 10, B, 1); K.discX(2.002, 0.36, sd * 0.62, 0.035, 10, [0.85, 0.86, 0.82], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.003, 0.5, sd * 0.66, 0.12, 0.035, AMB, { part: 'bumperF' });
          K.rect(1.62, 0.82, sd * (L.prop(1.62, 'w') + 0.004), 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.9, 0.22, 0, 0.13, 0.05, 1.2, 0, CL, null, false, { part: 'bumperF' }); K.box(-1.92, 0.24, 0, 0.12, 0.045, 1.2, 0, CL, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers ----
        for (const z of [-0.34, 0.26]) K.bar([1.03, L.topY(1.03, z - 0.24) + 0.012, z - 0.24], [0.97, L.topY(0.97, z + 0.24) + 0.012, z + 0.24], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.74, 1.07, sd * 0.93, { col: B, w: 0.11, h: 0.09, d: 0.14, crack: 1 }); });
        // ---- the roof: its rails (the cladding's plastic, on feet), the garage's sunroof and scoop (stock: neither) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {});
          for (const sd of [-1, 1]) { const z = sd * 0.6, xs = [-1.65, -1.2, -0.6, 0.0], p = xs.map(x => [x, L.topY(x, z) + 0.04, z]);
            for (let i = 0; i < p.length - 1; i++) K.bar(p[i], p[i + 1], 0.014, CL, { n: 4 });
            for (const x of [-1.65, 0.0]) K.box(x, L.topY(x, z) - 0.005, z, 0.06, 0.05, 0.03, 0, CL, null, true); } });
        // ---- the roof spoiler over the tailgate's window, the high brake lamp in its trailing face ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.82, W = 0.64, f = 0.16, o = 0.06, k = 0.02, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.25, 0.25, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(RF, 0.5) : e === 5 ? D : RF, RF, RF);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.26, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.645, 1.57, -0.5], [-1.645, 1.57, 0.5]] });
        // ---- the tail: wide horizontal lamps on the tailgate's corners (parts of their own: the lit lens, its dark copy behind it, the
        //      amber strip and the ribs leave together), a garnish between them, the plate and the rear wiper ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.6;
          K.tailLamp(-1.948, 0.86, z, 0.26, 0.11, { host: tp, pts: [[-0.13, -0.055], [0.11, -0.055], [0.14, 0.0], [0.13, 0.055], [-0.13, 0.04]].map(([u, v]) => [sd * u, v]) });
          K.rect(-1.968, 0.86, z, 0.25, 0.1, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-1.958, 0.835, z - sd * 0.05, 0.1, 0.022, AMB, { dir: '-x', host: tp });
          for (const y of [0.85, 0.88]) K.rect(-1.973, y, z, 0.25, 0.006, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.968, 0.98, 0, 0.9, 0.04, D, { dir: '-x' })));
        K.box(-1.971, 0.685, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.968, 1.02, 0], n ? [-1.968, 1.036, 0.32] : [-1.904, 1.28, 0.32], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-2.004, 0.45, sd * 0.6, 0.14, 0.04, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.03, 0.27, -0.45, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial: a short whip on the roof's rear, right ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.45, 0.36);
          K.box(-1.45, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.45, y0 + 0.012, 0.36], [-1.78, 1.6, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.96, -1.745, 0.78, 0.262], [-1.745, -0.995, 0.63, 0.222], [-0.995, 0.805, 0.8, 0.212], [0.805, 1.555, 0.63, 0.215], [1.555, 1.945, 0.78, 0.245]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.025, 1.04, -0.7], [1.025, 1.04, 0.7]);
        K.hinge('trunk', [-1.825, 1.495, -0.55], [-1.825, 1.495, 0.55]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.79, 0.4, sd * 0.86], [0.79, 0.95, sd * 0.86]);
        // ---- Visoki: the handles' grips, the shut lines (bonnet, sill, tailgate), the plates framed with dark bars (no badges) ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, host] of [[-0.2, sd < 0 ? 'doorL' : 'doorR'], [-0.9, 'body']]) K.box(x, 0.911, sd * (L.prop(x, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host });
          for (const sd of [-1, 1]) LD.top([[1.04, sd * 0.765], [1.93, sd * 0.74], [1.93, sd * 0.747], [1.04, sd * 0.772]], D, 0.004);
          LD.side([[-0.995, 0.43], [0.805, 0.43], [0.805, 0.437], [-0.995, 0.437]], D, null, 0.005);
          K.rect(-1.977, 0.605, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.0035, 0.48, 1, 'bumperF', 0.34, 0.11], [-1.974, 0.74, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.1, 1.16, -0.36, { inner: true, r: 0.12, lean: 0.25, hands: [0.41, 1.07, 0.15], feet: [0.77, 0.36, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and the D-pillar's posts; the engine across the bay, the radiator behind the
        //      grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.33, 0.3], SEAT2 = [0.12, 0.12, 0.13];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the carpet, the tunnel
          K.face([[-1.85, 0.245, 0.76], [0.9, 0.245, 0.76], [0.9, 0.245, -0.76], [-1.85, 0.245, -0.76]], CARP, IN);
          K.box(0.2, 0.243, 0, 1.1, 0.1, 0.26, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across; the binnacle over two dials (driver's side, left), the centre stack with its display and knobs,
          // the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.97, 1.0], [0.73, 0.965], [0.62, 0.94], [0.58, 0.86], [0.61, 0.72], [0.79, 0.68], [0.95, 0.74]].map(([x, y]) => [x, y, z]);
          K.skin([-0.78, -0.14, 0.14, 0.78].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(0.67, 0.955, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(0.588, 0.91, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.586, 0.91, z, r, 10, BLK, -1, IN);
            face([[0.584, 0.906, z - 0.003], [0.584, 0.914, z + 0.003], [0.584, 0.946, z + (dz < 0 ? 0.024 : -0.016)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.6, 0.66, 0, 0.06, 0.24, 0.28, 0, PL2, PL2, true, IN);
          face([[0.578, 0.82, -0.1], [0.578, 0.82, 0.1], [0.578, 0.88, 0.1], [0.578, 0.88, -0.1]], [0.08, 0.12, 0.16], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.585, 0.73, dz, 0.018, 8, PL3, -1, IN);
          for (const dz of [-0.06, 0.06]) face([[0.578, 0.85 - 0.075, dz - 0.04], [0.578, 0.85 - 0.075, dz + 0.04], [0.578, 0.8, dz + 0.04], [0.578, 0.8, dz - 0.04]], BLK, BK, IN);
          for (const sd of [-1, 1]) { K.discX(0.592, 0.9, sd * 0.66, 0.042, 8, PL3, -1, IN); K.discX(0.59, 0.9, sd * 0.66, 0.031, 8, BLK, -1, IN); }
          face([[0.6, 0.74, 0.2], [0.6, 0.74, 0.54], [0.588, 0.83, 0.54], [0.588, 0.83, 0.2]], PL2, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [0.46, 1.07, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.64, 0.93, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: grey-beige cloth, dark bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.05;
            K.box(x0, 0.38, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.46, z + s2 * 0.225, 0.46, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.53, z - 0.2], [x0 - 0.26, 0.53, z + 0.2], [x0 - 0.39, 1.14, z + 0.18], [x0 - 0.39, 1.14, z - 0.18]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.56, z + s2 * 0.22], [x0 - 0.31, 0.58, z + s2 * 0.22], [x0 - 0.41, 1.04, z + s2 * 0.21], [x0 - 0.33, 1.04, z + s2 * 0.21]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.38, 1.06, z - 0.12], [x0 - 0.38, 1.06, z + 0.12], [x0 - 0.4, 1.18, z + 0.11], [x0 - 0.4, 1.18, z - 0.11]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.34, 1.09, z + sd * 0.19], [x0 + 0.08, 0.56, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          K.box(-0.95, 0.36, 0, 0.44, 0.15, 1.24, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.15, 0.51, -0.62], [-1.15, 0.51, 0.62], [-1.25, 1.02, 0.6], [-1.25, 1.02, -0.6]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.24, 0.98, sd * 0.36 - 0.09], [-1.24, 0.98, sd * 0.36 + 0.09], [-1.26, 1.07, sd * 0.36 + 0.085], [-1.26, 1.07, sd * 0.36 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.3, 1.04, 0.74], [-1.3, 1.04, -0.74], [-1.9, 1.04, -0.72], [-1.9, 1.04, 0.72]], PL, IN);
          // the console: the gear lever, the hand brake
          K.box(0.35, 0.34, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.37, 0.44, 0], [0.37, 0.48, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.37, 0.46, 0], [0.34, 0.63, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.338, 0.625, 0, 0.04, 0.04, 0.04, 0, BLK, PL3, true, IN);
          K.box(0.05, 0.3, 0, 0.34, 0.06, 0.11, 0, PL, PL, true, IN);
          K.bar([0.17, 0.37, 0], [-0.08, 0.45, 0], 0.014, PL3, inn());
          // the pedals
          for (const dz of [-0.1, 0, 0.1]) face([[0.77, 0.32, DZ + dz - 0.03], [0.77, 0.32, DZ + dz + 0.03], [0.79, 0.4, DZ + dz + 0.03], [0.79, 0.4, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each front door, going with it), the rear doors' (the body's)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.25, 0.8, z, 1.0, 0.32, PL, Object.assign({ dir }, oo));
            K.rect(0.2, 0.82, z - sd * 0.002, 0.76, 0.13, SEAT, Object.assign({ dir }, oo));
            K.box(0.17, 0.72, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.5, 0.88, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.47, 0.54, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(-0.65, 0.8, sd * 0.79, 0.6, 0.32, PL, { dir, inner: true, part: 'body' });
            K.rect(-0.65, 0.82, sd * 0.788, 0.46, 0.13, SEAT, { dir, inner: true, part: 'body' }); } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.33, 1.0, sd * 0.8], [-0.33, 1.5, sd * 0.66], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.6, 1.0, sd * 0.79], [-1.65, 1.48, sd * 0.62], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.45, 0.33, 0, { l: 0.45, w: 0.7, h: 0.4 });
        K.box(1.45, 0.73, 0, 0.32, 0.05, 0.46, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.15, 0.5, 0.5, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.2, 0.62, -0.5], [1.2, 0.77, -0.5], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.2, 0.56, sd * 0.64, 0.1, 0.32, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.1, 0.7, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (the support panel, the radiator, the posts, the aprons, the rails, the cross member,
        //      the crash bar); the tail's rear panel and crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.86, 0.43, 0, 1.5, 0.34, K.shade(P, 0.62), od('x'));
          K.box(1.89, 0.3, 0, 0.05, 0.45, 1.0, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.38, 0.47, 0.56, 0.65]) K.rect(1.9165, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.88, 0.44, sd * 0.76, 0.08, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.71, 0.43, sd * 0.8, 0.3, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.8, 0.42, sd * 0.47, 0.16, 0.1, ST, od('y')); }
          K.rect(1.87, 0.255, 0, 1.5, 0.05, ST, od('x'));
          K.box(1.945, 0.3, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o);
          K.rect(-1.94, 0.42, 0, 1.5, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-1.945, 0.3, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot over the dash ----
        { const A = [0.985, L.topY(0.985, 0) - 0.015, 0], E = [0.74, 0.975, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const Bp = [0.985, L.topY(0.985, 0.3) - 0.015, sd * 0.3], C = [0.98, L.topY(0.98, 0.76) - 0.02, sd * 0.76], Dp = [0.74, 0.975, sd * 0.76], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, Dp, C]); f([E, C, Bp]); f([E, Bp, A]); } }
      },
    },
  });
})();
