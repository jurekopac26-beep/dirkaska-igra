/* Prometno vozilo 'manul' (Promet Baltik, Rusija, Kavkaz in Srednja Azija, docs/promet-kav.md) — MANUL: kompaktni SUV s petimi vrati
   in dviznimi zadnjimi vrati, 4.4 m, visji od tal, svetle barve; v prometu na progah regije, uporabnik ga ne izbere. Svoja oblika (ne kopija
   nobenega resnicnega vozila): ozki vodoravni zarometi nad trapezno masko, okrogle meglenke v odbijacu, srebrni zascitni plosci spredaj in
   zadaj, temne plasticne obrobe blatnikov in pragov, stresni letvi, pokoncne zadnje luci v kotih, steklo na zadnjih vratih z brisalcem,
   crni okvirji stekel in B-stebricek, D-stebricek v barvi. Mere v metrih (look = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'manul', name: 'MANUL', cat: 'mali', ord: 112, traffic: 'kav',
    colors: [0xf0f0ec, 0xc8ccd0, 0xc0392b, 0xd8cdb4],   // (bela, srebrna, rdeca, bez; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktni SUV v prometu Baltika, Rusije, Kavkaza in Srednje Azije.',
    phys: { mass: 1300, a: 1.33, b: 1.31, kI: 1.0, kw: 84, redline: 6000, idle: 800, gears: [3.73, 2.05, 1.39, 1.03, 0.82], final: 4.1, rw: 0.34, cDrag: 0.38, len: 4.4, wid: 1.8, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.4, kv: 2.1, rmin: 5.2 },
    csp: { bx: 0.15, coast: -0.1, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.03 },
    stats: { power: 4, grip: 4, weight: 8, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.24, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.94, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.12, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.12, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.59, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.59, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.25, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.25, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.02, turbo: 0, loud: 0.75 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'front grille' },
    parts: { set: 'car', ht: 1.61, y0: 0.25, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 10, r: 0.5, h: 0.08, lx: -0.25, lz: -1, y: 0.95 },
        door2R: { z: 3, th: 0.72, m: 10, r: 0.5, h: 0.08, lx: -0.25, lz: 1, y: 0.95 },
        // (the head lamps out of the lamp face's corners, the tail lamps out of the body's rear corners; the plate and the rear wiper on
        // the tailgate (on: they turn and go with it); the front wipers on the cowl; the aerial on the roof's right rear)
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.97, lz: -0.67, f: 0.46 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.97, lz: 0.67, f: 0.46 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.4, h: 0.08, lx: 0.97, lz: 0, y: 0.78 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: -0.73, f: 0.49 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: 0.73, f: 0.49 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.39, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.44, lz: -0.05, f: 0.62 },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.98, lz: 0.19, f: 0.65, on: 'trunk' },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.78, lz: 0.44, f: 1.0 },
      },
      over: { hood: { lx: 0.66, y: 1.04 }, trunk: { lx: -0.97, y: 1.2 }, doorL: { lx: 0.18, y: 0.95 }, doorR: { lx: 0.18, y: 0.95 },
        door2L: { lx: -0.25, y: 0.95 }, door2R: { lx: -0.25, y: 0.95 }, mirrorL: { lx: 0.34, y: 1.13 }, mirrorR: { lx: 0.34, y: 1.13 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1450 }, budgetHi: { inner: 1800 },   // (the arches' and sills' cladding, trimmed to the traffic cap of 1400; the last 50 of the inner block: the openings behind the lamps and the grille)
      body: { len: 4.4, wid: 1.8, door: [0.92, -0.12], bumpY: [0.64, 0.64],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.2, 0.84, 0.44, 0.62, 0.78, 0.64, 0.004, 'b', 0.1],          // the rear bumper's face (the cap)
          [-2.18, 0.865, 0.4, 0.64, 0.8, 0.66, 0.006, 'b', 0.1],              // its top: the tailgate's rear face from here (the lamps, the plate)
          [-2.15, 0.875, 0.34, 1.06, 0.8, 1.08, 0.01, 'gr', 0.1],             // the rear window's foot
          [-2.0, 0.885, 0.27, 1.1, 0.74, 1.56, 0.04, 'r', 0.07],              // the roof's rear edge: the D-pillar in paint from here
          [-1.62, 0.895, 0.25, 1.09, 0.76, 1.6, 0.045, 'r', 0.09],            // the D-pillar's front: the quarter and the doors' glass from here
          [0.1, 0.9, 0.25, 1.07, 0.78, 1.61, 0.045, 'gf', 0.09],              // the windscreen's top
          [0.92, 0.9, 0.25, 1.05, 0.86, 1.08, 0.045, 'b', 0.09],              // its base (the cowl, on the front arch's rear end): the bonnet
          [2.0, 0.88, 0.27, 0.99, 0.8, 1.01, 0.02, 'b', 0.07],                // the bonnet's front edge
          [2.11, 0.865, 0.31, 0.97, 0.78, 0.99, 0.01, 'b', 0.1],              // the lamp face's top
          [2.17, 0.855, 0.36, 0.64, 0.77, 0.655, 0.004, 'b', 0.1],            // its foot: the front bumper's top
          [2.2, 0.835, 0.42, 0.62, 0.74, 0.635, 0.002, 'b', 0.1]],            // the bumper's face (the cap)
        // (yb + tuck = 0.34, the hubs' height, by both axles: the arches 0.94 / 1.72, -1.70 / -0.92)
        eye: { x: -0.25, y: 1.32, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.2, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.56, 0.57, 0.6], gap: 0.05 },
      regions: (std) => {
        const XD0 = 0.92, XB = -0.12, XD1 = -0.98, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.45, 1.1], y: [0.95, 1.32], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.34, 1.61], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.34, 1.61], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.11, 2.17], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.11, 2.17], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.72, 2.6], bands: ['tuck', 'side'], y: [-1, 0.64] }, { part: 'bumperF', x: [2.17, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.7], bands: ['tuck', 'side'], y: [-1, 0.64] }, { part: 'bumperR', x: [-2.6, -2.18], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.17], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.11, 2.17], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.21, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.61], side: s });   // (the rear quarters, the D-pillars)
        R.push({ part: 'hood', x: [0.93, 2.11], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -2.0], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], CL = [0.2, 0.2, 0.21], AL = [0.66, 0.67, 0.7], AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DR = [0.26, 0.03, 0.03];
        const CH = K.chrome, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const fx = (y) => 2.11 + (0.99 - y) / 0.335 * 0.06 + 0.007;   // (just in front of the lamp face at y)
        const rx = (y) => -2.18 + (y - 0.66) / 0.42 * 0.03 - 0.006;   // (just behind the tailgate's rear face at y)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the sills' underside in the cladding's plastic, the arches' tuck black; the D-pillar in paint, the quarter's
        //      and the doors' glass from it to the A-pillar, the windscreen and the tailgate's window ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.x > XA && at.x < XB ? CL : B;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.92 ? G : P;
            if (kind === 'r') return k === 4 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames along the belt and under the roof's edge, the B-pillar black, the rear door's black edge before
        //      the fixed quarter light, the D-pillar's edge, the A-pillar's foot in paint ----
        const XQ = -1.62;
        LD.band([[XQ, 0], [0.92, 0], [0.92, 0.05], [XQ, 0.05]], B, null, 0.009);
        LD.band([[XQ, 0.93], [0.1, 0.93], [0.1, 1], [XQ, 1]], B, null, 0.009);
        LD.band([[-0.18, 0], [-0.06, 0], [-0.06, 0.975], [-0.18, 0.975]], B, null, 0.009);
        LD.band([[-1.02, 0], [-0.95, 0], [-0.95, 0.975], [-1.02, 0.975]], B, null, 0.009);
        LD.band([[XQ, 0], [XQ + 0.035, 0], [XQ + 0.035, 1], [XQ, 1]], B, null, 0.009);
        LD.band([[0.16, 0.88], [0.92, 0.05], [0.92, 1], [0.1, 1]], P, null, 0.01);
        // ---- the roof's edges rounded (a bead in paint to the cowl); the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.97, 0.1, 0.92].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.935, -0.8], [0.975, -0.84], [0.975, 0.84], [0.935, 0.8]], B, 0.006);
        // ---- the side: the cladding along the sills (onto the bumpers' corners), the shoulder's crease, the shut lines, the fuel cap ----
        K.deli('crte', () => {}, () => { const R1 = 0.47, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.34) * (y - 0.34))), xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          const y0 = 0.36, y1 = 0.52;
          LD.side([[xr + s(y0), y0], [xf - s(y0), y0], [xf - s(y1), y1], [xr + s(y1), y1]], CL, null, 0.006);
          const strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
            face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], CL, [0, 0, sd], { part }); } };
          strip([[-2.17, -2.17], [-2.1, -2.1], [-1.95, -1.95], [xr - s(y0), xr - s(y1)]], 'bumperR');
          strip([[xf + s(y0), xf + s(y1)], [2.0, 2.0], [2.1, 2.1], [2.16, 2.16]], 'bumperF'); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.92, -0.12, -0.98]) LD.side([[x - 0.006, 0.52], [x + 0.006, 0.52], [x + 0.006, 1.06], [x - 0.006, 1.06]], D, null, 0.005);
        for (const [xa, xb] of [[1.72, 2.17], [-2.18, -1.7]]) LD.side([[xa, 0.64], [xb, 0.64], [xb, 0.65], [xa, 0.65]], D, null, 0.005);
        const HX = [[0.0, 'door'], [-0.86, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.98, sd * HZ(x), 0.13, 0.028, B, { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.9 + Math.cos(i * Math.PI / 4) * 0.05, 0.94 + Math.sin(i * Math.PI / 4) * 0.05, L.prop(-1.9, 'w') + 0.003]), D, { host: 'body' }));
        // ---- the arches' lips: broad cladding round each arch, one primitive each, the body's ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 7, z = sd * (L.prop(A.x, 'w') + 0.01), r0 = A.r - 0.012, r1 = A.r + 0.07;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: slim head lamps high on the lamp face's corners (parts of their own), the trapezoid grille under the bar in paint
        //      between them, a chrome trim along the grille's top ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.6, y = 0.88;
          K.headLamp(fx(y), y, z, 0.06, { shape: 'rect', w: 0.34, h: 0.09, ring: B, host: hz });
          K.rect(fx(y) + 0.003, y - 0.03, z - sd * 0.02, 0.26, 0.01, [0.7, 0.71, 0.74], { host: hz });
          K.rect(fx(y) + 0.002, y, sd * 0.8, 0.05, 0.085, AMB, { host: hz }); } });
        K.deli('maska', () => {
          const y0 = 0.7, y1 = 0.85, q = (i, d) => { const y = y0 + (y1 - y0) * i / 9; return [fx(y) + d, y, 0.36 + 0.08 * i / 9]; }, w = (a, b) => [[a[0], a[1], -a[2]], a, b, [b[0], b[1], -b[2]]];   // (its line: wider at the top)
          const pl = (a, b, w, d) => [[fx(a) - d, a, -w], [fx(a) - d, a, w], [fx(b) - d, b, w], [fx(b) - d, b, -w]];   // (a flat plate behind the lamp face)
          // (behind the lamp face, seen once a head-on knock has the grille or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(pl(0.609 + i * 0.0226, 0.609 + (i + 1) * 0.0226, 0.5, 0.042), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.609, 0.49], [0.609, 0.845], [0.968, 0.855], [0.994, 0.49]].map(([y, z]) => [fx(y) - 0.047, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            face(w(q(0, 0.01), q(9, 0.01)), [0.05, 0.05, 0.055], [1, 0, 0]);
            face(w(q(0, 0.01), q(9, 0.01)), [0.14, 0.14, 0.15], [-1, 0, 0], { inner: true });   // (its back, seen when it lies face down)
            for (let i = 1; i < 5; i++) { const y = y0 + (y1 - y0) * i / 5, h = 0.36 + 0.08 * i / 5; K.rect(fx(y) + 0.012, y, 0, h * 2, 0.008, [0.32, 0.32, 0.34]); }
            K.rect(fx(y1 + 0.012) + 0.009, y1 + 0.012, 0, 0.9, 0.012, CH);
          });
          K.rect(fx(0.94) + 0.002, 0.94, 0, 0.66, 0.05, P, { host: 'grille' });
        });
        // ---- the front bumper: the plate, the low intake, the round fog lamps in black bezels, the silver skid plate under them ----
        K.part('bumperF', () => {
          K.rect(2.204, 0.535, 0, 0.36, 0.08, WH);
          K.grille(2.203, 0.455, 0, 0.62, 0.05, { slats: 2 });
          for (const sd of [-1, 1]) { K.discX(2.203, 0.5, sd * 0.64, 0.045, 10, [0.86, 0.86, 0.82], 1); }
          face([[2.19, 0.41, -0.5], [2.19, 0.41, 0.5], [2.15, 0.355, 0.44], [2.15, 0.355, -0.44]], AL, [1, -0.6, 0]);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.98, 0.82, sd * (L.prop(1.98, 'w') + 0.003), 0.055, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(2.12, 0.37, 0, 0.12, 0.04, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.12, 0.42, 0, 0.11, 0.04, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.36, 0.26]) K.bar([0.97, L.topY(0.97, z - 0.26) + 0.012, z - 0.26], [0.92, L.topY(0.92, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (in paint, on black arms) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.75, 1.13, sd * 0.98, { col: P, w: 0.12, h: 0.1, d: 0.15, crack: 1 }); });
        // ---- the roof: the rails along its sides on three feet each (the body's: they sink with it) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {});
          for (const sd of [-1, 1]) { const z = sd * 0.6, xs = [-1.86, -0.85, 0.0], y = (x) => L.topY(x, z);
            K.bar([xs[0], y(xs[0]) + 0.035, z], [xs[2], y(xs[2]) + 0.035, z], 0.013, AL, { n: 4 });
            for (const x of xs) K.box(x, y(x) - 0.004, z, 0.06, 0.04, 0.03, 0, B, null, true); } });
        K.deli('krilo', () => {});
        // ---- the tailgate: a lip over its window in paint with the high brake lamp in its trailing face; the rear wiper ----
        K.part('trunk', () => { K.box(-2.03, 1.57, 0, 0.1, 0.03, 1.3, 0, P, P, true);
          K.rect(-2.081, 1.565, 0, 0.3, 0.018, RED, { dir: '-x' }); });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-2.152, 1.125, 0], n ? [-2.152, 1.13, 0.34] : [-2.075, 1.4, 0.3], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the tail: tall lamps in the body's rear corners (parts of their own: the lit lens, its dark copy behind, the amber and the
        //      reversing light), the garnish over the plate on the tailgate, the plate in its recess ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', y = 0.92, z = sd * 0.68;
          K.tailLamp(rx(y), y, z, 0.2, 0.24, { host: tp });
          K.rect(rx(y) + 0.003, y, z, 0.196, 0.236, DR, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y - 0.06, z, 0.12, 0.05, AMB, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y + 0.07, z - sd * 0.02, 0.1, 0.04, WH, { dir: '-x', host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => {
          K.rect(rx(0.9) - 0.001, 0.9, 0, 0.82, 0.06, K.shade(P, 0.72), { dir: '-x' });
          K.rect(rx(0.94) - 0.002, 0.94, 0, 0.82, 0.01, CH, { dir: '-x' });
          K.rect(rx(0.78) - 0.0005, 0.78, 0, 0.42, 0.14, K.shade(P, 0.6), { dir: '-x' });
        }));
        K.box(rx(0.78) - 0.004, 0.78, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        // ---- the rear bumper: the reflectors, the silver skid plate; the exhaust under it ----
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-2.204, 0.56, sd * 0.62, 0.14, 0.035, RED, { dir: '-x' });
          face([[-2.2, 0.48, -0.45], [-2.2, 0.48, 0.45], [-2.17, 0.42, 0.4], [-2.17, 0.42, -0.4]], AL, [-1, -0.5, 0]); });
        K.deli('auspuh', () => K.exhaust(-2.17, 0.38, -0.5, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a whip on the roof's right rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.7, 0.4);
          K.box(-1.7, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.7, y0 + 0.012, 0.4], [-1.95, 1.84, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.15, -1.7, 0.8, 0.44], [-1.7, -0.92, 0.62, 0.27], [-0.92, 0.94, 0.85, 0.25], [0.94, 1.72, 0.62, 0.27], [1.72, 2.17, 0.8, 0.36]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.95, 1.085, -0.7], [0.95, 1.085, 0.7]);
        K.hinge('trunk', [-2.0, 1.565, -0.7], [-2.0, 1.565, 0.7]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.91], ['door2', -0.13]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.5, sd * 0.89], [x, 1.05, sd * 0.89]);
        // ---- Visoki: a generic badge (a chrome ring, a bar across) on the grille's bar and the tailgate; the handles' grips; the bonnet's
        //      shut lines; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.034, 10, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 10, D, sg, o);
            K.rect(x + sg * 0.002, y, 0, 0.044, 0.008, CH, { dir: sg > 0 ? 'x' : '-x', host }); };
          badge(fx(0.78) + 0.014, 0.78, 1, 'grille'); badge(rx(0.98) - 0.002, 0.98, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.972, sd * (HZ(x) + 0.006), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.96, sd * 0.8], [1.98, sd * 0.77], [1.98, sd * 0.777], [0.96, sd * 0.807]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.205, 0.535, 1, 'bumperF', 0.34, 0.08], [rx(0.78) - 0.01, 0.78, -1, 'plate', 0.32, 0.1]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.2, 1.25, -0.38, { inner: true, r: 0.12, lean: 0.25, hands: [0.36, 1.1, 0.15], feet: [0.72, 0.5, 0.11], suit: [0.46, 0.36, 0.3], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin (KULAN's, 0.1 higher); the B- and D-pillars' posts; the cargo floor; the engine ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.24, 0.24, 0.25], SEAT = [0.3, 0.31, 0.34], SEAT2 = [0.17, 0.17, 0.19];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-2.1, 0.422, 0.8], [0.85, 0.422, 0.8], [0.85, 0.422, -0.8], [-2.1, 0.422, -0.8]], CARP, IN);
          K.box(0.15, 0.42, 0, 1.2, 0.09, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: a skin across, a hooded binnacle over three round dials, the vents, the radio, the glovebox's lid
          const prof = (z) => [[0.92, 1.05], [0.68, 1.005], [0.57, 0.98], [0.53, 0.9], [0.56, 0.765], [0.74, 0.725], [0.9, 0.785]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.62, 0.99, DZ, 0.16, 0.06, 0.4, 0, PL, PL, true, IN);
          K.face([[0.54, 1.055, DZ - 0.2], [0.54, 1.055, DZ + 0.2], [0.7, 1.055, DZ + 0.2], [0.7, 1.055, DZ - 0.2]], PL, IN);
          for (const dz of [-0.12, 0, 0.12]) { const z = DZ + dz, r = dz ? 0.036 : 0.046, yc = 0.95;
            K.discX(0.538, yc, z, r + 0.007, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.536, yc, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.5345, yc + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.5345, yc + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.5345, yc + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.5345, yc + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.534, yc - 0.004, z - 0.003], [0.534, yc + 0.004, z + 0.003], [0.534, yc + r * 0.75, z + r * 0.4]], [0.95, 0.5, 0.1], BK, IN); }
          K.box(0.56, 0.765, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.528, 0.91, dz - 0.05], [0.528, 0.91, dz + 0.05], [0.528, 0.955, dz + 0.05], [0.528, 0.955, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.927, 0.941]) face([[0.526, y, dz - 0.048], [0.526, y, dz + 0.048], [0.526, y + 0.004, dz + 0.048], [0.526, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.528, 0.835, -0.1], [0.528, 0.835, 0.1], [0.528, 0.885, 0.1], [0.528, 0.885, -0.1]], BLK, BK, IN);
          face([[0.526, 0.852, -0.06], [0.526, 0.852, 0.03], [0.526, 0.87, 0.03], [0.526, 0.87, -0.06]], [0.3, 0.75, 0.55], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.53, 0.795, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) face([[0.537, 0.92, sd * 0.62], [0.537, 0.92, sd * 0.74], [0.537, 0.97, sd * 0.74], [0.537, 0.97, sd * 0.62]], [0.03, 0.03, 0.035], BK, IN);
          face([[0.548, 0.805, 0.2], [0.548, 0.805, 0.56], [0.538, 0.885, 0.56], [0.538, 0.885, 0.2]], PL2, BK, IN);
          // the steering wheel: a round rim, two spokes, the hub, the column
          { const C = [0.41, 1.115, DZ], ax = [0.6, -0.8], R = 0.19, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.59, 0.975, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = -0.17;
            K.box(x0, 0.52, z, 0.48, 0.12, 0.44, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.595, z + s2 * 0.225, 0.46, 0.06, 0.05, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.66, z - 0.2], [x0 - 0.26, 0.66, z + 0.2], [x0 - 0.38, 1.22, z + 0.18], [x0 - 0.38, 1.22, z - 0.18]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.37, 1.24, z - 0.11], [x0 - 0.37, 1.24, z + 0.11], [x0 - 0.39, 1.35, z + 0.1], [x0 - 0.39, 1.35, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.2, z + sd * 0.18], [x0 + 0.08, 0.7, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests); the cargo floor behind it and its cover at the belt
          K.box(-1.02, 0.51, 0, 0.46, 0.14, 1.32, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.24, 0.65, -0.66], [-1.24, 0.65, 0.66], [-1.36, 1.1, 0.65], [-1.36, 1.1, -0.65]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.36, 1.08, sd * 0.38 - 0.09], [-1.36, 1.08, sd * 0.38 + 0.09], [-1.38, 1.17, sd * 0.38 + 0.085], [-1.38, 1.17, sd * 0.38 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.42, 0.62, 0.8], [-1.42, 0.62, -0.8], [-2.12, 0.62, -0.8], [-2.12, 0.62, 0.8]], CARP, IN);
          K.face([[-1.42, 1.1, 0.8], [-1.42, 1.1, -0.8], [-2.1, 1.1, -0.8], [-2.1, 1.1, 0.8]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake; the pedals
          K.box(0.3, 0.51, 0, 0.32, 0.09, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.3, 0.6, 0], [0.3, 0.64, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.3, 0.62, 0], [0.27, 0.78, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.268, 0.775, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.05, 0.47, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.07, 0.54, 0], [-0.18, 0.62, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.72, 0.5, DZ + dz - 0.03], [0.72, 0.5, DZ + dz + 0.03], [0.74, 0.58, DZ + dz + 0.03], [0.74, 0.58, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the speaker in front
          for (const sd of [-1, 1]) for (const [h, x0, w] of [['door', 0.38, 0.92], ['door2', -0.55, 0.78]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.84, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(x0, 0.85, z, w, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(x0 - 0.04, 0.875, z - sd * 0.002, w * 0.75, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(x0 - 0.06, 0.775, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(x0 + w * 0.32, 0.94, z - sd * 0.003, 0.08, 0.03, [0.6, 0.61, 0.64], Object.assign({ dir }, oo));
            if (h === 'door') K.rect(x0 + 0.28, 0.6, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and D-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.12, 1.07, sd * 0.87], [-0.12, 1.57, sd * 0.74], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.96, 1.1, sd * 0.86], [-1.98, 1.54, sd * 0.72], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.6, 0.5, 0, { l: 0.5, w: 0.74, h: 0.42 });
        K.box(1.6, 0.94, 0, 0.32, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.26, 0.65, 0.52, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.32, 0.78, -0.52], [1.32, 0.92, -0.52], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.33, 0.68, sd * 0.7, 0.11, 0.34, 0.11, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.12, 0.86, -0.26, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once it hangs or is off): the radiator's support panel, the radiator, the
        //      posts and the inner aprons, the crash bars front and rear, the rear panel ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.98, 0.55, 0, 1.56, 0.36, K.shade(P, 0.62), od('x'));
          K.box(2.02, 0.45, 0, 0.05, 0.46, 1.0, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.52, 0.6, 0.68, 0.76]) K.rect(2.0465, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.02, 0.56, sd * 0.78, 0.07, 0.38, K.shade(P, 0.8), od('x'));
            K.rect(1.96, 0.55, sd * 0.81, 0.13, 0.38, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.99, 0.55, sd * 0.48, 0.14, 0.09, ST, od('y')); }
          K.rect(2.0, 0.38, 0, 1.56, 0.05, ST, od('x'));
          K.box(2.12, 0.42, 0, 0.05, 0.11, 1.5, 0, ST, null, true, o);
          K.rect(-2.12, 0.55, 0, 1.56, 0.2, K.shade(P, 0.62), od('-x'));
          K.box(-2.14, 0.47, 0, 0.05, 0.11, 1.5, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [0.92, 1.075, 0], E = [0.66, 1.02, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [0.92, 1.075, sd * 0.3], C = [0.91, 1.05, sd * 0.84], D2 = [0.66, 1.02, sd * 0.84], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
