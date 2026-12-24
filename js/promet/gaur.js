/* Prometno vozilo 'gaur' (Promet JAZ, docs/promet-jaz.md) — GAUR: SUV s sedmimi sedezi na sasiji poltovornjaka, 4.8 m, v prometu na
   progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: SUV-ji na lestvicni sasiji (Tajska, Filipini, Indonezija,
   Malezija: 4.8 m, medosje 2.75 m, 1.86 m siroko, 1.83 m visoko, 2.4-2.8 l dizel s turbo ~110-150 kW, zadnji pogon, kolesa 17-18 col,
   visok od tal). Oblika lastna: dolg pokoncen pokrov motorja, siroka maska med ploscatima zarometoma, visok pas, crni okvirji koles,
   stopnici pod vrati, stresni nosilci, pokoncna zadnja vrata z navpicnimi lucmi v vogalih. Brez znamk, napisov in logotipov.
   Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'gaur', name: 'GAUR', cat: 'mali', ord: 128, traffic: 'jaz',
    colors: [0xf4f4f0, 0xd2d5d8, 0xc8b896, 0x9fb4c8],   // (bela, srebrna, peščena, sivo modra; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'SUV s sedmimi sedeži na šasiji poltovornjaka v prometu Južne in Jugovzhodne Azije.',
    // (a 2.4-2.8 l turbo diesel's ~110 kW on a ladder frame, the rear axle driven; ~2.0 t)
    phys: { mass: 2000, a: 1.42, b: 1.33, kI: 1.1, kw: 110, redline: 4200, idle: 750, gears: [4.7, 2.7, 1.7, 1.2, 1.0, 0.8], final: 3.9, rw: 0.38, cDrag: 0.5, len: 4.8, wid: 1.86, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.3, kv: 1.9, rmin: 5.6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer, BANTENG's)
    stats: { power: 3, grip: 4, weight: 3, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.36, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.96, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.17, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.17, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.46, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.46, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'diesel', hz: 0.95, turbo: 0.6, loud: 0.9 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.83, y0: 0.4, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.2, r: 0.16, h: 0.08, lx: 0.97, lz: -0.71, f: 0.4 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.2, r: 0.16, h: 0.08, lx: 0.97, lz: 0.71, f: 0.4 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.99, lz: -0.84, f: 0.43 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.99, lz: 0.84, f: 0.43 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.386, h: 0.05, lx: 0.985, lz: 0, y: 0.94 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.16, h: 0.02, lx: 0.997, lz: 0, y: 0.65 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.36, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.96, lz: 0.2, f: 0.68 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.05, f: 0.57 },
      },
      over: { hood: { lx: 0.72, y: 1.17, h: 0.06 }, trunk: { lx: -0.98, y: 1.3 }, doorL: { lx: 0.2, y: 1.12 }, doorR: { lx: 0.2, y: 1.12 },
        mirrorL: { lx: 0.41, y: 1.3 }, mirrorR: { lx: 0.41, y: 1.3 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1800 },
      body: { len: 4.8, wid: 1.86, door: [1.0, -0.05], bumpY: [0.74, 0.8],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.4, 0.86, 0.46, 0.78, 0.82, 0.8, 0.004, 'b', 0.1],           // the rear bumper's face (the cap)
          [-2.37, 0.89, 0.42, 0.82, 0.86, 0.84, 0.006, 'b', 0.1],              // its top: the tailgate's lower panel from here, the lamps beside it
          [-2.35, 0.9, 0.4, 1.2, 0.84, 1.22, 0.008, 'gr', 0.1],                // the rear window's foot
          [-2.26, 0.9, 0.4, 1.22, 0.76, 1.8, 0.03, 'r', 0.1],                  // the roof's rear edge
          [-2.17, 0.9, 0.4, 1.22, 0.77, 1.83, 0.035, 'r', 0.1],                // the D-pillar's front: the side glass from here
          [0.48, 0.91, 0.4, 1.22, 0.78, 1.83, 0.035, 'gf', 0.1],               // the windscreen's top
          [1.22, 0.92, 0.4, 1.18, 0.87, 1.21, 0.02, 'b', 0.1],                 // its base (the cowl): the long bonnet
          [2.25, 0.9, 0.42, 1.1, 0.84, 1.15, 0.015, 'b', 0.1],                 // the bonnet's front edge
          [2.31, 0.885, 0.44, 1.05, 0.82, 1.1, 0.01, 'b', 0.1],                // the lamp face's top
          [2.34, 0.88, 0.45, 0.74, 0.815, 0.76, 0.006, 'b', 0.1],              // its foot: the front bumper's top
          [2.39, 0.86, 0.48, 0.72, 0.79, 0.74, 0.004, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.5 by both axles, BANTENG's ride height: the arches round 1.42 and -1.33)
        eye: { x: 0.0, y: 1.55, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.25, seg: 32, segHi: 64, rim: [0.78, 0.79, 0.82], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: (std) => {
        const XD0 = 1.0, XD1 = -0.05, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.8, 1.25], y: [1.1, 1.5], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.5, 1.84], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.31, 2.34], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.31, 2.34], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [2.3, 2.5], bands: ['tuck', 'side'], y: [-1, 0.76] }, { part: 'bumperF', x: [2.34, 2.5], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.5, -2.0], bands: ['tuck', 'side'], y: [-1, 0.82] }, { part: 'bumperR', x: [-2.5, -2.37], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.39], bands: ['tuck', 'side', 'window'], y: [-1, 1.25], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [2.31, 2.34], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-2.4, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.84], side: s });
        R.push({ part: 'hood', x: [1.22, 2.32], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.5, -2.26], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // the tailgate's face (x at height y, between the bumper's top and the window's foot) and the lamp face's
        const F = (y) => -2.37 + 0.02 * (y - 0.82) / 0.38, N = (y) => 2.34 - 0.03 * (y - 0.76) / 0.34;
        // ---- the shell: paint; the side glass in one band from the A- to the D-pillar, the sills and the arches' flares dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' corners)
            if (kind === 'gf') return at.x < 0.98 ? G : P;              // (the front door's glass, up to the A-pillar)
            if (kind === 'r') return k === 4 ? G : P;                    // (the side glass; the roof's rear corner in paint)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [10, 30], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black seals, the B- and C-pillars black, the D-pillar and the A-pillar in paint ----
        const XD = -2.17;
        LD.band([[XD, 0], [0.98, 0], [0.98, 0.035], [XD, 0.035]], B, null, 0.009);
        LD.band([[XD, 0.94], [0.5, 0.94], [0.48, 1], [XD, 1]], B, null, 0.009);
        LD.band([[-0.11, 0], [0.01, 0], [0.01, 0.97], [-0.11, 0.97]], B, null, 0.009);              // the B-pillar
        LD.band([[-1.06, 0], [-0.94, 0], [-0.94, 0.97], [-1.06, 0.97]], B, null, 0.009);            // the C-pillar
        LD.band([[XD, 0], [-1.95, 0], [-2.0, 1], [XD, 1]], P, null, 0.009);                         // the D-pillar
        LD.band([[0.5, 0.94], [0.94, 0.05], [1.0, 0.05], [1.0, 1], [0.48, 1]], P, null, 0.01);        // the A-pillar
        // ---- the roof: rails along it on two feet each; the cowl's scuttle ----
        K.deli('streha', () => { for (const sd of [-1, 1]) { const z = sd * 0.66, y = L.topY(-0.8, z);
          K.bar([-2.0, y + 0.06, z], [0.3, y + 0.06, z], 0.018, [0.7, 0.71, 0.74], { n: 4, part: 'body' });
          for (const x of [-1.98, 0.28]) K.box(x, y + 0.02, z, 0.08, 0.06, 0.05, 0, B, null, false, { part: 'body' }); } });
        LD.top([[1.2, -0.8], [1.24, -0.83], [1.24, 0.83], [1.2, 0.8]], B, 0.006);
        // ---- the side: a crease along the whole side, the shut lines, the handles, the repeaters, the fuel cap, the steps ----
        const YC = 0.98;
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.005;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[1.02, 2.28, 'body'], [-0.03, 0.98, sd < 0 ? 'doorL' : 'doorR'], [-2.36, -0.07, 'body']])
            face([[xa, YC, sd * W(xa)], [xb, YC, sd * W(xb)], [xb, YC + 0.014, sd * W(xb)], [xa, YC + 0.014, sd * W(xa)]], K.shade(P, 0.78), [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const [x, y0] of [[1.0, 0.86], [-0.05, 0.52], [-1.0, 0.86]]) LD.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, 1.22], [x - 0.006, 1.22]], D, null, 0.005);
        LD.side([[-0.88, 0.52], [0.97, 0.52], [0.97, 0.532], [-0.88, 0.532]], D, null, 0.005);
        for (const [xa, xb] of [[2.25, 2.39], [-2.4, -2.0]]) LD.side([[xa, xa > 0 ? 0.734 : 0.794], [xb, xa > 0 ? 0.734 : 0.794], [xb, xa > 0 ? 0.746 : 0.806], [xa, xa > 0 ? 0.746 : 0.806]], D, null, 0.005);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.3, 1.12, sd * (L.prop(0.3, 'w') + 0.004), 0.14, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(-0.78, 1.12, sd * (L.prop(-0.78, 'w') + 0.004), 0.14, 0.03, B, { dir: fz(sd), host: 'body' });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.75 + Math.cos(i * Math.PI / 4) * 0.07, 1.05 + Math.sin(i * Math.PI / 4) * 0.07, L.prop(-1.75, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        for (const sd of [-1, 1]) { K.box(0.05, 0.47, sd * 0.97, 1.7, 0.035, 0.16, 0, [0.2, 0.2, 0.21], [0.12, 0.12, 0.13], false, { part: 'body' });   // (the side steps)
        }
        // ---- the nose: flat head lamps beside a wide grille, the bumper with fog lamps and a skid plate ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; drawn only once a part hangs loose or is off)
        { const HOLE = { part: 'body', inner: true, sub: 'hole' }, x = (y) => 2.34 - (y - 0.76) * 0.0882;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.71 + i * 0.042, 0.71 + (i + 1) * 0.042, 0.49, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.71, 0.48], [0.71, 0.85], [1.088, 0.855], [1.088, 0.48]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.98, x = N(y) + 0.008, z = sd * 0.66;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;
          K.headLamp(x + 0.004, y, z, 0.1, { pts: [[-0.17, -0.06], [0.13, -0.06], [0.15, 0.06], [-0.17, 0.075]], d: 0.03, lean: ln, ring: B, ringW: 0.014, ringD: 0.03, host: hz });
          K.discX(x + 0.01, y + 0.005, z + sd * 0.04, 0.045, 10, [0.72, 0.74, 0.78], 1, { host: hz });
          K.discX(x + 0.011, y + 0.005, z + sd * 0.04, 0.02, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(x + 0.009, y - 0.04, z - sd * 0.08, 0.1, 0.022, AMB, { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => K.grille(N(0.94) + 0.004, 0.94, 0, 0.92, 0.24, { slats: 3, frame: K.shade(P, 0.9) })));
        K.rect(N(0.94) + 0.0046, 0.94, 0, 0.883, 0.221, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        K.part('bumperF', () => {
          K.grille(2.392, 0.56, 0, 0.7, 0.07, { slats: 1 });
          K.rect(2.393, 0.65, 0, 0.32, 0.095, WH, { part: 'plateF' }); K.rect(2.392, 0.65, 0, 0.32, 0.095, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.rect(2.39, 0.6, sd * 0.66, 0.2, 0.1, B); K.discX(2.392, 0.6, sd * 0.66, 0.04, 8, [0.9, 0.9, 0.85], 1); }
          K.box(2.36, 0.47, 0, 0.12, 0.03, 0.9, 0, [0.6, 0.61, 0.64], null, false);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.9, 1.06, sd * (L.prop(1.9, 'w') + 0.004), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(2.37, 0.5, 0, 0.08, 0.04, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.36, 0.5, 0, 0.08, 0.04, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: a bulge down its middle (stock: no scoop; the garage's in its place) ----
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) LD.top([[1.3, sd * 0.3], [2.2, sd * 0.32], [2.2, sd * 0.34], [1.3, sd * 0.32]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.3, 0.26]) K.bar([1.24, L.topY(1.24, z - 0.3) + 0.012, z - 0.3], [1.18, L.topY(1.18, z + 0.3) + 0.03, z + 0.3], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.95, 1.3, sd * 0.98, { col: B, w: 0.15, h: 0.18, d: 0.12, crack: 1 }); });
        K.part('body', () => { K.deli('stresna_zajemalka', () => {}); });
        // ---- the tail: tall lamps in the corners (the lit red over a white reverse lens, the amber between, the dark copy behind), the
        //      plate recess and the handle on the tailgate, the wiper on its glass, the high brake lamp ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.76, y = 1.04;
          K.tailLamp(F(y) + 0.016, y, z, 0.14, 0.3, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.136, 0.3, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.86) - 0.003, 0.86, z, 0.135, 0.07, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(0.92) - 0.003, 0.92, z, 0.135, 0.04, AMB, { dir: '-x', host: tp });
          for (const yy of [1.0, 1.1]) K.rect(F(yy) - 0.009, yy, z, 0.14, 0.007, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.95) - 0.003, 0.95, 0, 0.46, 0.17, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(1.12) - 0.004, 1.12, 0, 0.5, 0.05, K.chrome, { dir: '-x' });
          K.rect(-2.27, 1.77, 0, 0.3, 0.025, RED, { dir: '-x' }); }));
        K.box(F(0.95) - 0.006, 0.895, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-2.33, 1.28, 0], n ? [-2.329, 1.286, 0.3] : [-2.31, 1.6, 0.36], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the step; the exhaust under it, the tow hook ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.404, 0.68, sd * 0.66, 0.14, 0.035, RED, { dir: '-x' });
          K.rect(-2.404, 0.56, 0, 1.0, 0.06, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.38, 0.46, -0.5, 0.03, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the underbody: the ladder frame's black floor, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.36, -1.78, 0.82, 0.46], [-1.78, -0.88, 0.58, 0.42], [-0.88, 0.97, 0.86, 0.42], [0.97, 1.87, 0.58, 0.42], [1.87, 2.36, 0.8, 0.46]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.23, 1.2, -0.7], [1.23, 1.2, 0.7]);
        K.hinge('trunk', [-2.27, 1.78, -0.7], [-2.27, 1.78, 0.7]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.98, 0.8, sd * 0.9], [0.98, 1.15, sd * 0.9]);
        // ---- Visoki: a generic badge, the shut lines, the handles' grips, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.035, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.016, -0.014], [x + sg * 0.002, y + 0.016, 0], [x + sg * 0.002, y - 0.016, 0.014]], CH, [sg, 0, 0], o); };
          badge(N(0.94) + 0.012, 0.94, 1, 'body'); badge(F(1.15) - 0.007, 1.15, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(0.3, 1.121, sd * (L.prop(0.3, 'w') + 0.011), 0.12, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.24, sd * 0.8], [2.24, sd * 0.78], [2.24, sd * 0.79], [1.24, sd * 0.81]], D, 0.004);   // (the bonnet's shut lines)
          K.rect(F(0.83) - 0.004, 0.83, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.3935, 0.65, 1, 'plateF', 0.32, 0.095], [F(0.95) - 0.009, 0.95, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is BIVOL's raised onto a ladder frame: its dash DX forward and DY up, the front seats SX, the second row's bench and the
        // third row's, the floor high
        const DX = 0.35, DY = 0.16, SX = 0.42, FL = 0.43;
        if (K.hi) K.driver(-0.27 + SX, 1.1 + DY, -0.36, { inner: true, r: 0.12, lean: 0.15, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.11], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.34, 0.36, 0.4], SEAT2 = [0.15, 0.15, 0.17];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-2.3, FL, 0.84], [1.0, FL, 0.84], [1.0, FL, -0.84], [-2.3, FL, -0.84]], CARP, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [X(x), Y(y), z]);
          K.skin([-0.74, -0.14, 0.14, 0.74].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(X(0.5), Y(0.835), DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, y0 = Y(0.79);   // (two round dials, their needles)
            K.discX(X(0.418), y0, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(X(0.416), y0, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xt = X(0.4145);
              face([[xt, y0 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xt, y0 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xt, y0 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xt, y0 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[X(0.414), y0 - 0.004, z - 0.003], [X(0.414), y0 + 0.004, z + 0.003], [X(0.414), y0 + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(X(0.44), Y(0.6), 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          face([[X(0.408), Y(0.67), -0.1], [X(0.408), Y(0.67), 0.1], [X(0.408), Y(0.72), 0.1], [X(0.408), Y(0.72), -0.1]], BLK, BK, IN);   // (the radio, its display)
          face([[X(0.406), Y(0.687), -0.06], [X(0.406), Y(0.687), 0.03], [X(0.406), Y(0.705), 0.03], [X(0.406), Y(0.705), -0.06]], [0.3, 0.75, 0.95], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), sd * 0.6, 0.04, 8, PL3, -1, IN); K.discX(X(0.415), Y(0.78), sd * 0.6, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[X(0.428), Y(0.64), 0.17], [X(0.428), Y(0.64), 0.48], [X(0.418), Y(0.72), 0.48], [X(0.418), Y(0.72), 0.17]], PL2, BK, IN);
          { const C = [X(0.29), Y(0.93), DZ], ax = [0.7, -0.71], R = 0.19, rr = 0.017, e2 = [-ax[1], ax[0]];   // (the wheel: rim, three spokes, the hub, the column)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey-blue cloth, dark bolsters; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.22 + SX;
            K.box(x0, FL, z, 0.4, Y(0.32) - FL, 0.34, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.46, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.25, Y(0.46), z - 0.19], [x0 - 0.25, Y(0.46), z + 0.19], [x0 - 0.3, Y(1.04), z + 0.17], [x0 - 0.3, Y(1.04), z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.29, Y(0.96), z - 0.11], [x0 - 0.29, Y(0.96), z + 0.11], [x0 - 0.31, Y(1.08), z + 0.1], [x0 - 0.31, Y(1.08), z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.27, Y(0.99), z + sd * 0.17], [x0 + 0.08, Y(0.5), z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.12 + SX, FL, 0, 0.42, Y(0.3) - FL, 0.3, 0, PL2, PL, true, IN);   // (the console between the seats)
          // the second row's bench, the third row's over the rear axle
          for (const [xc, w, yb, hb] of [[-0.72, 1.44, 0.3, 0.5], [-1.62, 1.3, 0.32, 0.42]]) { const xb = xc - 0.2;
            K.box(xc, FL, 0, 0.42, Y(yb) - FL, w - 0.06, 0, SEAT2, SEAT2, true, IN);
            K.box(xc, Y(yb), 0, 0.42, 0.13, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[xb, Y(yb + 0.13), -w / 2 + 0.02], [xb, Y(yb + 0.13), w / 2 - 0.02], [xb - 0.08, Y(yb + 0.13 + hb), w / 2 - 0.04], [xb - 0.08, Y(yb + 0.13 + hb), -w / 2 + 0.04]], 0.08, SEAT, IN); }
          // the gear lever out of the dash's foot, the hand brake; the pedals
          K.bar([X(0.44), Y(0.52), 0.06], [X(0.32), Y(0.66), 0.08], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.318), Y(0.665), 0.08, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([SX + 0.05, Y(0.32), -0.13], [-0.18 + SX, Y(0.42), -0.13], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[X(0.6), Y(0.3) - 0.1, DZ + dz - 0.03], [X(0.6), Y(0.3) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (the front ones inside each door, going with it; the rear doors' on the body)
          for (const sd of [-1, 1]) for (const [xc, w, host] of [[0.5, 0.86, sd < 0 ? 'doorL' : 'doorR'], [-0.55, 0.76, 'body']]) { const z = sd * 0.86, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 1.0, z, w, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 1.06, z - sd * 0.002, w * 0.74, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xc - 0.07, 0.94, z - sd * 0.03, w * 0.48, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + w * 0.3, 1.13, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B-, C- and D-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.05, 1.22, sd * 0.88], [-0.05, 1.78, sd * 0.76], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.0, 1.22, sd * 0.88], [-1.0, 1.78, sd * 0.76], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-2.12, 1.22, sd * 0.88], [-2.16, 1.78, sd * 0.74], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        // the engine under the bonnet (a 2.4-2.8 l turbo diesel, lengthwise), the battery and the air box beside it
        K.engine(1.75, 0.78, 0, { l: 0.6, w: 0.55, h: 0.4 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(2.0, 0.98, 0.55, 0.24, 0.18, 0.16, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.85, 0.9, -0.55], [1.85, 1.06, -0.55], 0.1, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(1.45, 1.0, -0.3, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.28, 0.61, 0, 1.5, 0.22, K.shade(P, 0.62), od('x'));
          K.box(2.24, 0.61, 0, 0.05, 0.42, 1.0, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.68, 0.78, 0.88, 0.98]) K.rect(2.2665, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(2.26, 0.68, sd * 0.82, 0.13, 0.36, K.shade(P, 0.55), od(fz(sd)));
          K.box(2.33, 0.55, 0, 0.05, 0.1, 1.4, 0, ST, null, true, o);
          K.rect(-2.33, 0.68, 0, 1.5, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.35, 0.55, 0, 0.05, 0.1, 1.4, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [1.22, 1.21, 0], E = [0.95, 1.19, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.22, 1.21, sd * 0.3], C = [1.21, 1.18, sd * 0.86], D = [0.95, 1.17, sd * 0.86], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
