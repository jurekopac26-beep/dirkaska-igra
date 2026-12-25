/* Prometno vozilo 'argali' (Promet Baltik, Rusija, Kavkaz in Srednja Azija, docs/promet-kav.md) — ARGALI: majhen terenec s tremi vrati
   in stalnim stirikolesnim pogonom, 3.74 m, visok in ozek, kratki previsi, svetle barve; v prometu na progah regije, uporabnik ga ne izbere.
   Svoja oblika (ne kopija nobenega resnicnega vozila): pokoncen nos z okroglima zarometoma ob vodoravni maski, ravna pokrov motorja in
   streha, skoraj pokoncno vetrobransko steklo, ena dolga vrata na vsaki strani in veliko fiksno steklo za njimi, pokoncna zadnja vrata
   z rezervnim kolesom, temne plasticne obrobe blatnikov in pragov, kovinska odbijaca v temno sivi. Mere v metrih (look = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'argali', name: 'ARGALI', cat: 'mali', ord: 114, traffic: 'kav',
    colors: [0xa8c890, 0xf0f0ec, 0xd8cdb4],   // (svetlo zelena, bela, bez; nobene temne: core.js prometBad)
    drive: 'AWD',
    desc: 'Majhen terenec v prometu Baltika, Rusije, Kavkaza in Srednje Azije.',
    phys: { mass: 1250, a: 1.08, b: 1.12, kI: 1.0, kw: 61, redline: 5400, idle: 800, gears: [3.24, 1.98, 1.29, 1.0, 0.82], final: 3.9, rw: 0.36, cDrag: 0.5, len: 3.74, wid: 1.68,
      steerMax: 0.6, spinK: 0.4, roof0: 0 },
    arc: { amax: 1.3, kv: 2.0, rmin: 5.0 },
    csp: { bx: 0.13, coast: -0.077, thr: -0.015, liftP: 0, pwr: 0.03, out: 0.9, turn: 1.05, w: 1 },   // (the AWD layer, as GAMS)
    stats: { power: 3, grip: 4, weight: 7, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.21, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.86, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.02, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: -0.02, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.48, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.48, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 0.92, turbo: 0, loud: 0.85 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', grille: 'front grille', plateF: 'front number plate',
      wiperFront: 'windscreen wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.65, y0: 0.25, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        // (the head lamps out of the upright nose, the tail lamps out of the body's rear corners; the plate on the rear bumper; the front
        // wipers on the cowl; the aerial on the roof's right rear)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.97, lz: -0.69, f: 0.42 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.97, lz: 0.69, f: 0.42 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: -0.83, f: 0.42 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: 0.83, f: 0.42 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.37, h: 0.05, lx: 1.003, lz: 0, y: 0.835 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: 1.019, lz: 0, y: 0.52 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1, lz: 0, f: 0.2 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.33, lz: -0.05, f: 0.6 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.78, lz: 0.5, f: 1.0 },
      },
      over: { hood: { lx: 0.4, y: 1.06 }, trunk: { lx: -0.97, y: 1.1 }, doorL: { lx: 0.04, y: 0.95 }, doorR: { lx: 0.04, y: 0.95 },
        mirrorL: { lx: 0.29, y: 1.15 }, mirrorR: { lx: 0.29, y: 1.15 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },   // (the arches' and sills' cladding, the steel bumpers, the spare; trimmed to the traffic cap of 1400)
      body: { len: 3.74, wid: 1.68, door: [0.62, -0.5], bumpY: [0.64, 0.64],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.66, 0.79, 0.48, 0.6, 0.74, 0.62, 0.004, 'b', 0.1],           // the rear bumper's face (the cap)
          [-1.645, 0.815, 0.42, 0.62, 0.77, 0.64, 0.006, 'b', 0.1],            // its top: the tailgate's rear face from here (the lamps, the spare)
          [-1.625, 0.83, 0.32, 1.06, 0.78, 1.08, 0.01, 'gr', 0.08],            // the rear window's foot
          [-1.6, 0.835, 0.28, 1.08, 0.76, 1.6, 0.03, 'r', 0.08],               // the roof's rear edge: the C-pillar in paint from here
          [-1.3, 0.84, 0.27, 1.08, 0.76, 1.64, 0.035, 'r', 0.09],              // its front: the fixed quarter light and the door's glass from here
          [0.15, 0.84, 0.27, 1.08, 0.77, 1.65, 0.035, 'gf', 0.09],             // the windscreen's top
          [0.62, 0.84, 0.27, 1.06, 0.83, 1.08, 0.035, 'b', 0.09],              // its base (the cowl): the flat bonnet
          [1.62, 0.83, 0.27, 1.03, 0.8, 1.05, 0.02, 'b', 0.09],                // the bonnet's front edge
          [1.76, 0.82, 0.3, 1.0, 0.78, 1.02, 0.01, 'b', 0.1],                  // the upright lamp face's top
          [1.82, 0.81, 0.36, 0.62, 0.77, 0.64, 0.004, 'b', 0.1],               // its foot: the front bumper's top
          [1.87, 0.79, 0.42, 0.6, 0.74, 0.62, 0.002, 'b', 0.1]],               // the bumper's face (the cap)
        // (yb + tuck = 0.36, the hubs' height, by both axles: the arches 0.67 / 1.49, -1.53 / -0.71)
        eye: { x: -0.45, y: 1.34, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.2, seg: 32, segHi: 64, rim: [0.7, 0.71, 0.74], cap: [0.5, 0.51, 0.54], gap: 0.05 },
      regions: (std) => {
        const XD0 = 0.62, XD1 = -0.5, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.35, 0.8], y: [0.95, 1.34], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.38, 1.65], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.76, 1.82], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.76, 1.82], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.5, 2.3], bands: ['tuck', 'side'], y: [-1, 0.64] }, { part: 'bumperF', x: [1.82, 2.3], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.3, -1.54], bands: ['tuck', 'side'], y: [-1, 0.64] }, { part: 'bumperR', x: [-2.3, -1.645], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.82], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.76, 1.82], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.65], side: s });   // (the rear quarters, the C-pillars)
        R.push({ part: 'hood', x: [0.63, 1.76], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.3, -1.6], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], CL = [0.2, 0.2, 0.21], ST = [0.3, 0.31, 0.33], AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DR = [0.26, 0.03, 0.03];
        const CH = K.chrome, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const fx = (y) => 1.76 + (1.0 - y) / 0.36 * 0.06 + 0.007;   // (just in front of the lamp face at y)
        const rx = (y) => -1.645 + (y - 0.64) / 0.44 * 0.02 - 0.006;   // (just behind the tailgate's rear face at y)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the sills' underside in the cladding's plastic, the arches' tuck black; the C-pillar in paint, the quarter
        //      light's and the door's glass from it to the A-pillar, the windscreen and the tailgate's window ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.x > XA && at.x < XB ? CL : B;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.62 ? G : P;
            if (kind === 'r') return k === 4 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames along the belt and under the roof's edge, the B-pillar black between the door's glass and the
        //      quarter light, the C-pillar's edge, the A-pillar's foot in paint ----
        const XQ = -1.3;
        LD.band([[XQ, 0], [0.62, 0], [0.62, 0.05], [XQ, 0.05]], B, null, 0.009);
        LD.band([[XQ, 0.93], [0.15, 0.93], [0.15, 1], [XQ, 1]], B, null, 0.009);
        LD.band([[-0.56, 0], [-0.46, 0], [-0.46, 0.975], [-0.56, 0.975]], B, null, 0.009);
        LD.band([[XQ, 0], [XQ + 0.035, 0], [XQ + 0.035, 1], [XQ, 1]], B, null, 0.009);
        LD.band([[0.2, 0.88], [0.62, 0.05], [0.62, 1], [0.15, 1]], P, null, 0.01);
        // ---- the roof's edges: a rain gutter in paint to the cowl; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.58, 0.15, 0.62].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.024, -0.004], [0.02, 0.02], [-0.004, 0.026], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.635, -0.76], [0.675, -0.8], [0.675, 0.8], [0.635, 0.76]], B, 0.006);
        // ---- the side: the cladding along the sills (onto the bumpers' corners), the shoulder's crease, the shut lines, the fuel cap ----
        K.deli('crte', () => {}, () => { const R1 = 0.49, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.36) * (y - 0.36))), xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          const y0 = 0.38, y1 = 0.53;
          LD.side([[xr + s(y0), y0], [xf - s(y0), y0], [xf - s(y1), y1], [xr + s(y1), y1]], CL, null, 0.006);
          const strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
            face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], CL, [0, 0, sd], { part }); } };
          strip([[-1.64, -1.64], [-1.6, -1.6], [xr - s(y0), xr - s(y1)]], 'bumperR');
          strip([[xf + s(y0), xf + s(y1)], [1.76, 1.76], [1.82, 1.82]], 'bumperF'); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.62, -0.5]) LD.side([[x - 0.006, 0.54], [x + 0.006, 0.54], [x + 0.006, 1.06], [x - 0.006, 1.06]], D, null, 0.005);
        const HX = [[-0.36, 'door']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.99, sd * HZ(x), 0.14, 0.03, B, { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.1 + Math.cos(i * Math.PI / 4) * 0.05, 0.93 + Math.sin(i * Math.PI / 4) * 0.05, L.prop(-1.1, 'w') + 0.003]), D, { host: 'body' }));
        // ---- the arches' lips: broad flares in black plastic round each arch, one primitive each, the body's ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 6, z = sd * (L.prop(A.x, 'w') + 0.012), r0 = A.r - 0.012, r1 = A.r + 0.08;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: two round head lamps in black bezels (parts of their own) at the ends of a horizontal grille, the amber indicators
        //      under them; a bar in paint over the grille ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: !K.hi, sub: 'hole' }, x = (y) => 1.82 - (y - 0.64) * 0.1579;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.59 + i * 0.0464, 0.59 + (i + 1) * 0.0464, 0.45, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.59, 0.44], [0.59, 0.76], [1.008, 0.77], [1.008, 0.44]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.58, y = 0.84;
          K.headLamp(fx(y), y, z, 0.085, { ring: B, host: hz });
          K.discX(fx(y) - 0.003, y, z, 0.11, 12, [0.05, 0.05, 0.055], 1, { host: hz });
          K.rect(fx(0.71) + 0.002, 0.71, z, 0.14, 0.05, AMB, { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => {
          const y0 = 0.74, y1 = 0.93, q = (y) => [fx(y) + 0.004, y];
          face([[...q(y0), -0.44], [...q(y0), 0.44], [...q(y1), 0.44], [...q(y1), -0.44]], [0.05, 0.05, 0.055], [1, 0, 0]);
          const ns = K.hi ? 6 : 5; for (let i = 1; i < ns; i++) { const y = y0 + (y1 - y0) * i / ns; K.rect(fx(y) + 0.006, y, 0, 0.86, 0.012, [0.34, 0.34, 0.36]); }
          K.rect(fx(0.965) + 0.002, 0.965, 0, 1.3, 0.05, P);
        }));
        if (K.hi) K.rect(fx(0.835), 0.835, 0, 0.84, 0.18, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: a steel bar in dark grey across the face, its ends wrapping round, the plate, the round fog lamps, the
        //      tow eye ----
        K.part('bumperF', () => {
          K.box(1.86, 0.52, 0, 0.09, 0.15, 1.56, 0, ST, CL, false);
          for (const sd of [-1, 1]) K.box(1.77, 0.52, sd * 0.76, 0.16, 0.15, 0.08, 0, ST, CL, false);
          K.rect(1.906, 0.52, 0, 0.36, 0.09, WH, { part: 'plateF' }); if (K.hi) K.rect(1.905, 0.52, 0, 0.36, 0.09, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.discX(1.906, 0.52, sd * 0.56, 0.042, 8, [0.86, 0.86, 0.82], 1); }
          K.grille(1.84, 0.41, 0, 0.8, 0.06, { slats: 2 });
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.55, 0.86, sd * (L.prop(1.55, 'w') + 0.003), 0.05, 0.025, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.8, 0.36, 0, 0.1, 0.04, 1.3, 0, B, null, false, { part: 'bumperF' }); K.box(-1.62, 0.4, 0, 0.08, 0.04, 1.3, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.34, 0.24]) K.bar([0.67, L.topY(0.67, z - 0.24) + 0.012, z - 0.24], [0.62, L.topY(0.62, z + 0.24) + 0.012, z + 0.24], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, square, on the doors' front corners) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.5, 1.15, sd * 0.92, { col: CL, w: 0.13, h: 0.12, d: 0.12, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.deli('krilo', () => {});
        // ---- the tailgate (side-hinged): the spare wheel on its bracket over the lower half, the high brake lamp under the roof's edge ----
        K.part('trunk', () => {
          K.box(rx(0.95) - 0.03, 0.95, 0, 0.06, 0.14, 0.26, 0, CL, CL, true);
          K.tyre(rx(0.95) - 0.16, 0.95, 0, { axis: 'x', face: -1, r: 0.32, w: 0.2 });
          K.rect(rx(1.06) - 0.004, 1.585, 0, 0.3, 0.025, RED, { dir: '-x' });
        });
        K.deli('zaluzije', () => {});
        // ---- the tail: narrow upright lamps in the body's rear corners (parts of their own: the lit lens, its dark copy behind, the amber
        //      and the reversing light) ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', y = 0.86, z = sd * 0.7;
          K.tailLamp(rx(y), y, z, 0.13, 0.26, { host: tp });
          K.rect(rx(y) + 0.003, y, z, 0.126, 0.256, DR, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y + 0.1, z, 0.1, 0.05, AMB, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y - 0.09, z, 0.1, 0.04, WH, { dir: '-x', host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => {
          K.rect(rx(0.7) - 0.001, 0.7, 0, 1.0, 0.03, K.shade(P, 0.72), { dir: '-x' });
          K.bar([rx(0.75) - 0.02, 0.75, 0.42], [rx(0.75) - 0.02, 0.75, 0.6], 0.012, B, { n: 4 });
        }));
        // ---- the rear bumper: a steel bar in dark grey with the plate in its middle, the reflectors; the exhaust under it ----
        K.part('bumperR', () => {
          K.box(-1.68, 0.53, 0, 0.08, 0.15, 1.56, 0, ST, CL, false);
          for (const sd of [-1, 1]) { K.box(-1.6, 0.53, sd * 0.76, 0.14, 0.15, 0.08, 0, ST, CL, false); K.rect(-1.7205, 0.53, sd * 0.6, 0.12, 0.04, RED, { dir: '-x' }); }
        });
        K.box(-1.725, 0.53, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-1.62, 0.36, -0.5, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a whip on the roof's right rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.45, 0.42);
          K.box(-1.45, y0 - 0.004, 0.42, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.45, y0 + 0.012, 0.42], [-1.7, 1.88, 0.42], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles; the transfer case's box ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.64, -1.53, 0.74, 0.42], [-1.53, -0.71, 0.56, 0.27], [-0.71, 0.67, 0.8, 0.27], [0.67, 1.49, 0.56, 0.27], [1.49, 1.82, 0.76, 0.36]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          K.box(0.2, 0.23, 0.08, 0.3, 0.08, 0.24, 0, B, null, false); }, { noCrush: true });
        K.hinge('hood', [0.64, 1.085, -0.68], [0.64, 1.085, 0.68]);
        K.hinge('trunk', [-1.63, 0.5, -0.79], [-1.62, 1.55, -0.78]);
        for (const sd of [-1, 1]) K.hinge('door' + (sd < 0 ? 'L' : 'R'), [0.61, 0.5, sd * 0.83], [0.61, 1.05, sd * 0.83]);
        // ---- Visoki: a generic badge (a chrome ring, a bar across) on the grille and the tailgate; the handles' grips; the bonnet's shut
        //      lines; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.034, 10, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 10, D, sg, o);
            K.rect(x + sg * 0.002, y, 0, 0.044, 0.008, CH, { dir: sg > 0 ? 'x' : '-x', host }); };
          badge(fx(0.835) + 0.01, 0.835, 1, 'body'); badge(rx(1.0) - 0.004, 1.32, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.982, sd * (HZ(x) + 0.006), 0.12, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.66, sd * 0.78], [1.6, sd * 0.77], [1.6, sd * 0.777], [0.66, sd * 0.787]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[1.907, 0.52, 1, 'plateF', 0.34, 0.08], [-1.73, 0.53, -1, 'plate', 0.32, 0.1]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.48, 1.27, -0.36, { inner: true, r: 0.12, lean: 0.2, hands: [0.36, 1.1, 0.15], feet: [0.72, 0.5, 0.11], suit: [0.42, 0.44, 0.36], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin (MANUL's, moved back 0.3 behind the upright windscreen); the B- and C-pillars' posts; the
        //      rear bench and the short cargo floor; the engine lengthwise ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.24, 0.24, 0.25], SEAT = [0.36, 0.33, 0.28], SEAT2 = [0.2, 0.19, 0.17];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), OX = -0.3;
          K.face([[-1.6, 0.422, 0.76], [0.55, 0.422, 0.76], [0.55, 0.422, -0.76], [-1.6, 0.422, -0.76]], CARP, IN);
          K.box(-0.15, 0.44, 0, 1.2, 0.12, 0.26, 0, CARP, CARP, true, IN);
          // the dashboard: a flat skin across, a binnacle over three round dials, the vents, the radio, the glovebox's lid
          const prof = (z) => [[0.62, 1.05], [0.4, 1.01], [0.29, 0.99], [0.25, 0.9], [0.28, 0.765], [0.44, 0.725], [0.6, 0.785]].map(([x, y]) => [x, y, z]);
          K.skin([-0.76, -0.14, 0.14, 0.76].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(0.62 + OX, 0.99, DZ, 0.16, 0.06, 0.4, 0, PL, PL, true, IN);
          for (const dz of [-0.12, 0, 0.12]) { const z = DZ + dz, r = dz ? 0.036 : 0.046, yc = 0.95, x = 0.538 + OX;
            K.discX(x, yc, z, r + 0.007, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.002, yc, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xd = x - 0.0035;
              face([[xd, yc + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xd, yc + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xd, yc + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xd, yc + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[x - 0.004, yc - 0.004, z - 0.003], [x - 0.004, yc + 0.004, z + 0.003], [x - 0.004, yc + r * 0.75, z + r * 0.4]], [0.95, 0.5, 0.1], BK, IN); }
          K.box(0.56 + OX, 0.765, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) face([[0.228, 0.91, dz - 0.05], [0.228, 0.91, dz + 0.05], [0.228, 0.955, dz + 0.05], [0.228, 0.955, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
          face([[0.228, 0.835, -0.1], [0.228, 0.835, 0.1], [0.228, 0.885, 0.1], [0.228, 0.885, -0.1]], BLK, BK, IN);
          face([[0.226, 0.852, -0.06], [0.226, 0.852, 0.03], [0.226, 0.87, 0.03], [0.226, 0.87, -0.06]], [0.3, 0.75, 0.55], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.23, 0.795, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) face([[0.237, 0.92, sd * 0.6], [0.237, 0.92, sd * 0.72], [0.237, 0.97, sd * 0.72], [0.237, 0.97, sd * 0.6]], [0.03, 0.03, 0.035], BK, IN);
          face([[0.248, 0.805, 0.2], [0.248, 0.805, 0.54], [0.238, 0.885, 0.54], [0.238, 0.885, 0.2]], PL2, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column (more upright than a car's)
          { const C = [0.11, 1.13, DZ], ax = [0.45, -0.89], R = 0.19, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.3, 0.97, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: beige cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.47;
            K.box(x0, 0.53, z, 0.46, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.605, z + s2 * 0.215, 0.44, 0.06, 0.05, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.67, z - 0.19], [x0 - 0.25, 0.67, z + 0.19], [x0 - 0.35, 1.22, z + 0.17], [x0 - 0.35, 1.22, z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.34, 1.24, z - 0.1], [x0 - 0.34, 1.24, z + 0.1], [x0 - 0.36, 1.35, z + 0.09], [x0 - 0.36, 1.35, z - 0.09]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.3, 1.2, z + sd * 0.17], [x0 + 0.08, 0.7, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests); the short cargo floor behind it
          K.box(-1.12, 0.52, 0, 0.42, 0.14, 1.24, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.32, 0.66, -0.62], [-1.32, 0.66, 0.62], [-1.42, 1.1, 0.61], [-1.42, 1.1, -0.61]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.42, 1.08, sd * 0.36 - 0.09], [-1.42, 1.08, sd * 0.36 + 0.09], [-1.44, 1.17, sd * 0.36 + 0.085], [-1.44, 1.17, sd * 0.36 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.48, 0.62, 0.76], [-1.48, 0.62, -0.76], [-1.6, 0.62, -0.76], [-1.6, 0.62, 0.76]], CARP, IN);
          // the console: the gear lever and the transfer case's shorter one beside it, the hand brake; the pedals
          K.box(0.0, 0.52, 0, 0.32, 0.09, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.0, 0.61, 0], [0.0, 0.65, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.0, 0.63, 0], [-0.03, 0.79, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(-0.032, 0.785, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([-0.06, 0.6, 0.06], [-0.09, 0.72, 0.06], 0.007, [0.5, 0.5, 0.52], inn());
          K.box(-0.092, 0.725, 0.06, 0.03, 0.03, 0.03, 0, BLK, BLK, true, IN);
          K.bar([-0.25, 0.56, 0], [-0.48, 0.64, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.42, 0.5, DZ + dz - 0.03], [0.42, 0.5, DZ + dz + 0.03], [0.44, 0.58, DZ + dz + 0.03], [0.44, 0.58, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the speaker in front
          for (const sd of [-1, 1]) { const host = 'door' + (sd < 0 ? 'L' : 'R'), z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', x0 = 0.06, w = 1.0;
            K.rect(x0, 0.85, z, w, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(x0 - 0.04, 0.875, z - sd * 0.002, w * 0.75, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(x0 - 0.06, 0.775, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(x0 + w * 0.32, 0.94, z - sd * 0.003, 0.08, 0.03, [0.6, 0.61, 0.64], Object.assign({ dir }, oo));
            K.rect(x0 + 0.3, 0.6, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and C-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.5, 1.07, sd * 0.82], [-0.5, 1.6, sd * 0.73], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.58, 1.1, sd * 0.81], [-1.58, 1.56, sd * 0.72], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.22, 0.52, 0, { l: 0.62, w: 0.56, h: 0.44 });
        K.box(1.22, 0.93, 0, 0.42, 0.05, 0.36, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.5, 0.66, 0.52, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([0.95, 0.8, -0.5], [0.95, 0.94, -0.5], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.08, 0.7, sd * 0.68, 0.11, 0.34, 0.11, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.76, 0.86, -0.26, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once it hangs or is off): the radiator's support panel, the radiator, the
        //      posts and the inner aprons, the crash bars front and rear, the rear panel ----
        { const o = { inner: true, part: 'body' }, SS = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.66, 0.58, 0, 1.46, 0.4, K.shade(P, 0.62), od('x'));
          K.box(1.69, 0.6, 0, 0.05, 0.4, 0.86, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.5, 0.58, 0.66, 0.74]) K.rect(1.7165, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.7, 0.58, sd * 0.72, 0.07, 0.4, K.shade(P, 0.8), od('x'));
            K.rect(1.64, 0.58, sd * 0.76, 0.13, 0.4, K.shade(P, 0.55), od(fz(sd))); }
          K.rect(1.68, 0.4, 0, 1.46, 0.05, SS, od('x'));
          K.box(1.79, 0.45, 0, 0.05, 0.11, 1.4, 0, SS, null, true, o);
          K.rect(-1.6, 0.53, 0, 1.46, 0.18, K.shade(P, 0.62), od('-x'));
          K.box(-1.62, 0.46, 0, 0.05, 0.1, 1.4, 0, SS, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [0.62, 1.075, 0], E = [0.38, 1.02, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [0.62, 1.075, sd * 0.3], C = [0.61, 1.05, sd * 0.8], D2 = [0.38, 1.02, sd * 0.8], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
