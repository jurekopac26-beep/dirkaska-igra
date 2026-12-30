/* Prometno vozilo 'bivol' (Promet JAZ, docs/promet-jaz.md) — BIVOL: nizek enoprostorec (LMPV) s sedmimi sedezi, 4.4 m, v prometu na
   progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: najbolj prodajani druzinski enoprostorec regije
   (Indonezija, Filipini, Indija: kratek pokrov, dolga visoka streha, tri vrste sedezev, skoraj pokoncna zadnja vrata). Oblika lastna:
   ozki zarometi, potegnjeni proti kotu, siroka maska s svetlo letvijo, crni stebricki (lebdeca streha), dvigajoca se stranska crta,
   pokoncne zadnje luci ob zadnjih vratih. Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'bivol', name: 'BIVOL', cat: 'mali', ord: 122, traffic: 'jaz',
    colors: [0xc4c7cb, 0xe9e9e4, 0xcbb48e, 0xb3b8bf],   // (srebrna, bela, bez, svetlo siva; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Nizek enoprostorec s sedmimi sedeži v prometu Južne in Jugovzhodne Azije.',
    phys: { mass: 1150, a: 1.4, b: 1.35, kI: 1.1, kw: 77, redline: 6000, idle: 750, gears: [3.77, 2.04, 1.38, 1.03, 0.82], final: 4.3, rw: 0.31, cDrag: 0.35, len: 4.4, wid: 1.73, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.4, kv: 2.0, rmin: 5.2 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 3, grip: 4, weight: 10, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.29, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.96, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.19, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.19, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.43, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.43, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.05, turbo: 0, loud: 0.66 },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.69, y0: 0.21, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.42, h: 0.05, lx: -0.93, lz: 0, f: 0.98 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.2, r: 0.2, h: 0.08, lx: 0.95, lz: -0.65, f: 0.38 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.2, r: 0.2, h: 0.08, lx: 0.95, lz: 0.65, f: 0.38 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.99, lz: -0.8, f: 0.44 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.99, lz: 0.8, f: 0.44 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.277, h: 0.05, lx: 0.952, lz: 0, y: 0.74 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.16, h: 0.02, lx: 0.965, lz: 0, y: 0.525 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.32, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.98, lz: 0.2, f: 0.56, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.48, lz: -0.05, f: 0.56 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.82, lz: 0, f: 1.0 },
      },
      over: { hood: { lx: 0.72, y: 0.96, h: 0.07 }, trunk: { lx: -0.97, y: 1.2 }, doorL: { lx: 0.24, y: 0.92 }, doorR: { lx: 0.24, y: 0.92 },
        mirrorL: { lx: 0.42, y: 1.08 }, mirrorR: { lx: 0.42, y: 1.08 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 2100 },
      body: { len: 4.4, wid: 1.73, door: [1.0, 0.03], bumpY: [0.6, 0.62],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.2, 0.8, 0.3, 0.6, 0.74, 0.615, 0.004, 'b', 0.04],           // the rear bumper's face (the cap)
          [-2.18, 0.83, 0.27, 0.62, 0.78, 0.635, 0.006, 'b', 0.05],            // its top: the tailgate's lower panel from here, the lamps beside it
          [-2.16, 0.84, 0.25, 0.98, 0.72, 1.0, 0.008, 'gr', 0.07],             // the rear window's foot (an upright glass)
          [-2.06, 0.85, 0.23, 1.0, 0.66, 1.63, 0.04, 'r', 0.08],               // the roof's rear edge (the spoiler over it)
          [-1.95, 0.855, 0.22, 1.0, 0.68, 1.67, 0.045, 'r', 0.09],             // the D-pillar's front: the side glass from here
          [0.2, 0.865, 0.21, 0.98, 0.72, 1.69, 0.045, 'gf', 0.1],              // the windscreen's top
          [1.08, 0.865, 0.21, 0.96, 0.78, 1.0, 0.045, 'b', 0.1],               // its base (the cowl): the bonnet
          [2.0, 0.83, 0.23, 0.86, 0.72, 0.88, 0.015, 'b', 0.08],               // the bonnet's front edge
          [2.06, 0.82, 0.26, 0.85, 0.71, 0.86, 0.01, 'b', 0.05],               // the lamp face's top
          [2.1, 0.81, 0.27, 0.6, 0.69, 0.615, 0.006, 'b', 0.04],               // its foot: the front bumper's top
          [2.12, 0.79, 0.29, 0.58, 0.66, 0.595, 0.003, 'b', 0.03]],            // the bumper's face (the cap)
        // (yb + tuck = 0.31, the hubs' height, by both axles: the arches half circles round 1.4 and -1.35)
        eye: { x: 0.03, y: 1.42, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.185, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.34, 0.34, 0.36], gap: 0.055 },
      regions: (std) => {
        const XD0 = 1.0, XD1 = 0.03, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.62, 1.3], y: [0.78, 1.3], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.33, 1.7], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.06, 2.1], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.06, 2.1], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.77, 2.6], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperF', x: [2.1, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.72], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.6, -2.18], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.1], bands: ['tuck', 'side', 'window'], y: [-1, 1.05], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.06, 2.1], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.2, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.7], side: s });   // (the rear doors and quarters: the body's)
        R.push({ part: 'hood', x: [1.08, 2.06], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -2.06], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const LENS = [0.84, 0.86, 0.9], fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // the tailgate's face (x at height y, between the bumper's top and the window's foot) and the lamp face's (the nose)
        const F = (y) => -2.18 + 0.02 * (y - 0.635) / 0.365, N = (y) => 2.1 - 0.04 * (y - 0.615) / 0.245;
        // ---- the shell: paint; the side glass in one band from the A- to the D-pillar (the pillars black over it), the sills dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' corners)
            if (kind === 'gf') return at.x < 1.0 ? G : P;              // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the side glass; the roof's rear corner in paint)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames along the belt and under the roof, the B-, C- and D-pillars black (the roof floating over
        //      them), the third row's glass narrowing back to a point, the A-pillar in paint ----
        const XD = -1.95;
        LD.band([[XD, 0], [1.0, 0], [1.0, 0.04], [XD, 0.04]], B, null, 0.009);                       // along the belt
        LD.band([[XD, 0.95], [0.2, 0.95], [0.2, 1], [XD, 1]], B, null, 0.009);                       // under the roof's edge
        LD.band([[-0.04, 0], [0.09, 0], [0.09, 0.975], [-0.04, 0.975]], B, null, 0.009);           // the B-pillar (split at the front door's edge)
        LD.band([[-1.02, 0], [-0.9, 0], [-0.9, 0.975], [-1.02, 0.975]], B, null, 0.009);            // the C-pillar (behind the rear door)
        LD.band([[XD, 0], [-1.74, 0], [-1.86, 1], [XD, 1]], B, null, 0.009);                       // the D-pillar: the third row's glass swept to it
        LD.band([[0.245, 0.86], [1.0, 0.04], [1.0, 1], [0.2, 1]], P, null, 0.01);                  // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges: a bead in paint along each crease and down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-2.0, 0.2, 1.05].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.02], [0.02, -0.004], [0.015, 0.015], [-0.004, 0.022], [-0.018, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.06, -0.72], [1.1, -0.76], [1.1, 0.76], [1.06, 0.72]], B, 0.006);
        // ---- the side: a crease rising from the front fender to the tail lamps, the shut lines, the handles, the repeaters, the fuel cap;
        //      the black roof rails ----
        const YC = (x) => 0.75 + (1.9 - x) * 0.018;
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.005;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[1.03, 1.95, 'body'], [0.04, 0.99, sd < 0 ? 'doorL' : 'doorR'], [-1.95, 0.02, 'body']])
            face([[xa, YC(xa), sd * W(xa)], [xb, YC(xb), sd * W(xb)], [xb, YC(xb) + 0.014, sd * W(xb)], [xa, YC(xa) + 0.014, sd * W(xa)]], K.shade(P, 0.78), [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [1.0, 0.03, -0.95]) LD.side([[x - 0.006, 0.45], [x + 0.006, 0.45], [x + 0.006, 0.98], [x - 0.006, 0.98]], D, null, 0.005);
        LD.side([[-0.95, 0.45], [1.0, 0.45], [1.0, 0.462], [-0.95, 0.462]], D, null, 0.005);   // (the doors' bottom edges)
        if (K.hi) for (const [xa, xb] of [[1.77, 2.12], [-2.2, -1.72]]) LD.side([[xa, 0.594], [xb, 0.594], [xb, 0.606], [xa, 0.606]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.16, 0.88, sd * (L.prop(0.16, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(-0.82, 0.89, sd * (L.prop(-0.82, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: 'body' });   // (the rear doors' handles)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.55 + Math.cos(i * Math.PI / 4) * 0.06, 0.86 + Math.sin(i * Math.PI / 4) * 0.06, L.prop(-1.55, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        K.deli('streha', () => { for (const sd of [-1, 1]) {   // (the roof rails: black bars on two feet each)
          const z = sd * 0.6, y = (x) => L.topY(x, z); K.bar([0.0, y(0.0) + 0.05, z], [-1.85, y(-1.85) + 0.05, z], 0.015, B, { n: 4, part: 'body' });
          for (const x of [0.02, -1.86]) K.box(x, y(x) - 0.01, z, 0.08, 0.065, 0.035, 0, B, null, true, { part: 'body' }); } });
        // ---- the nose: slim head lamps swept up to the corners, wrapping onto the fenders (parts of their own), the wide grille between
        //      them with a bright bar over it ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; drawn only once a part hangs loose or is off)
        { const HOLE = { part: 'body', inner: true, sub: 'hole' }, x = (y) => 2.1 - (y - 0.615) * 0.1633;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.565 + i * 0.0314, 0.565 + (i + 1) * 0.0314, 0.39, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.565, 0.38], [0.565, 0.78], [0.848, 0.79], [0.848, 0.38]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.77, x = N(y) + 0.008, z = sd * 0.57;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;   // (the lens lying on the nose's lean; its outline low at the grille, swept up to the corner)
          K.headLamp(x + 0.006, y, z, 0.11, { pts: [[-0.19, -0.03], [0.13, -0.06], [0.215, -0.015], [0.2, 0.05], [-0.18, 0.035]], d: 0.03, lean: ln, ring: B, ringW: 0.014, ringD: 0.03, host: hz });
          if (K.hi) K.discX(x + 0.011, y, z - sd * 0.04, 0.042, 10, [0.72, 0.74, 0.78], 1, { host: hz });   // (the main reflector, a bulb in it)
          K.discX(x + 0.012, y, z - sd * 0.04, 0.018, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(x + 0.0105 - ln * 0.015, y + 0.014, z + sd * 0.16, 0.08, 0.05, AMB, { host: hz });   // (the indicator in its outer end)
          K.rect(x + 0.0105, y - 0.03, z - sd * 0.08, 0.2, 0.008, [0.95, 0.97, 1], { host: hz });   // (the day-light strip under the reflector)
          const xs = 1.95, ws = L.prop(xs, 'w') + 0.005;   // (the wrap: the lens swept back along the fender)
          K.rect(xs, y + 0.01, sd * ws, 0.18, 0.08, LENS, { dir: fz(sd), host: hz });
          K.rect(xs - 0.02, y + 0.01, sd * (ws + 0.001), 0.06, 0.04, AMB, { dir: fz(sd), host: hz }); } });
        K.deli('maska', () => K.part('grille', () => K.grille(N(0.74) + 0.004, 0.74, 0, 0.66, 0.11, { slats: 3, frame: K.shade(P, 0.9) })));
        K.rect(N(0.74) + 0.0046, 0.74, 0, 0.634, 0.101, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: the wide lower intake, the plate over it, the fog lamps in black pods at its corners ----
        K.part('bumperF', () => {
          K.grille(2.123, 0.39, 0, 0.92, 0.14, { slats: 3 });
          K.rect(2.124, 0.525, 0, 0.32, 0.095, WH, { part: 'plateF' }); K.rect(2.123, 0.525, 0, 0.32, 0.095, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.rect(2.122, 0.41, sd * 0.64, 0.17, 0.09, B); K.discX(2.124, 0.41, sd * 0.64, 0.034, 8, [0.9, 0.9, 0.86], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.82, 0.84, sd * (L.prop(1.82, 'w') + 0.004), 0.05, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(2.07, 0.27, 0, 0.1, 0.04, 1.42, 0, B, null, false, { part: 'bumperF' }); K.box(-2.14, 0.27, 0, 0.1, 0.04, 1.42, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: two creases closing towards the grille (stock: no scoop; the garage's bonnet in their place) ----
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) LD.top([[1.14, sd * 0.44], [1.97, sd * 0.3], [1.97, sd * 0.312], [1.14, sd * 0.452]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.32, 0.24]) K.bar([1.12, L.topY(1.12, z - 0.25) + 0.012, z - 0.25], [1.06, L.topY(1.06, z + 0.25) + 0.012, z + 0.25], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.93, 1.06, sd * 0.94, { col: K.shade(P, 0.95), w: 0.12, h: 0.11, d: 0.15, crack: 1 }); });
        K.part('body', () => { K.deli('stresna_zajemalka', () => {}); });
        // ---- the roof spoiler over the tailgate's window (the high brake lamp in its trailing face) ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -2.06, W = 0.58, f = 0.14, o = 0.04, k = 0.018, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.015], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin((K.hi ? [-W, -W + 0.05, -0.22, 0.22, W - 0.05, W] : [-W, -W + 0.05, W - 0.05, W]).map((z, i, a) => prof(z, i === 0 || i === a.length - 1 ? 0.35 : 1)), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.008, 0, 0.24, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.95, 1.66, -0.5], [-1.95, 1.66, 0.5]] });
        // ---- the tail: tall lamps beside the tailgate (parts of their own: the lit red over a white reverse lens, the amber between,
        //      the dark copy behind), the plate recess on the tailgate, the wiper on its glass ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.7, y = 0.86;
          K.tailLamp(F(y) + 0.016, y, z, 0.12, 0.26, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.116, 0.26, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.7) - 0.003, 0.7, z, 0.115, 0.07, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(0.755) - 0.003, 0.755, z, 0.115, 0.035, AMB, { dir: '-x', host: tp });
          for (const yy of [0.84, 0.93]) K.rect(F(yy) - 0.009, yy, z, 0.12, 0.007, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.74) - 0.003, 0.74, 0, 0.46, 0.17, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(0.95) - 0.004, 0.95, 0, 1.0, 0.03, K.chrome, { dir: '-x' }); }));
        K.box(F(0.74) - 0.006, 0.685, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-2.162, 1.03, 0], n ? [-2.161, 1.036, 0.3] : [-2.12, 1.32, 0.34], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the black lower valance; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.204, 0.5, sd * 0.6, 0.14, 0.035, RED, { dir: '-x' });
          K.rect(-2.204, 0.35, 0, 1.22, 0.06, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.22, 0.29, -0.45, 0.026, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short whip on the roof's rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.8, 0);
          K.box(-1.8, y0 - 0.004, 0, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.8, y0 + 0.012, 0], [-2.0, 1.82, 0], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.16, -1.72, 0.78, 0.27], [-1.72, -0.98, 0.58, 0.23], [-0.98, 1.03, 0.82, 0.215], [1.03, 1.77, 0.58, 0.23], [1.77, 2.08, 0.76, 0.27]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.1, 1.0, -0.66], [1.1, 1.0, 0.66]);
        K.hinge('trunk', [-2.07, 1.62, -0.6], [-2.07, 1.62, 0.6]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.98, 0.48, sd * 0.86], [0.98, 0.94, sd * 0.86]);
        // ---- Visoki: a generic badge, the shut lines, the handles' grips, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.03, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.022, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.014, -0.012], [x + sg * 0.002, y + 0.014, 0], [x + sg * 0.002, y - 0.014, 0.012]], CH, [sg, 0, 0], o); };
          badge(N(0.74) + 0.012, 0.74, 1, 'body'); badge(F(0.88) - 0.007, 0.88, -1, 'trunk');
          K.rect(N(0.808) + 0.006, 0.808, 0, 0.7, 0.012, CH, { part: 'body' });
          if (!vrata) for (const sd of [-1, 1]) K.box(0.16, 0.871, sd * (L.prop(0.16, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.12, sd * 0.77], [1.99, sd * 0.7], [1.99, sd * 0.707], [1.12, sd * 0.777]], D, 0.004);   // (the bonnet's shut lines)
          K.rect(F(0.645) - 0.004, 0.645, 0, 1.24, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.1245, 0.525, 1, 'plateF', 0.32, 0.095], [F(0.74) - 0.009, 0.74, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is KOLIBRI's, its dash moved DX forward and DY up, the front seats SX (the MPV's upright seating), two rows behind
        const DX = 0.2, DY = 0.12, SX = 0.28, FL = 0.25;
        if (K.hi) K.driver(-0.27 + SX, 1.1 + DY, -0.36, { inner: true, r: 0.12, lean: 0.2, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.11], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.33, 0.3], SEAT2 = [0.16, 0.15, 0.14];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-2.1, FL, 0.74], [0.95, FL, 0.74], [0.95, FL, -0.74], [-2.1, FL, -0.74]], CARP, IN);
          K.box(0.3, FL - 0.002, 0, 1.1, 0.11, 0.24, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [X(x), Y(y), z]);
          K.skin([-0.76, -0.14, 0.14, 0.76].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(X(0.5), Y(0.835), DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[X(0.42), Y(0.905), DZ - 0.17], [X(0.42), Y(0.905), DZ + 0.17], [X(0.58), Y(0.905), DZ + 0.17], [X(0.58), Y(0.905), DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, xa = X(0.418), y0 = Y(0.79);   // (two round dials, their needles)
            K.discX(xa, y0, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(X(0.416), y0, z, r, 10, BLK, -1, IN);
            if (K.hi) for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xt = X(0.4145);
              face([[xt, y0 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xt, y0 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xt, y0 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xt, y0 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            if (K.hi) face([[X(0.414), y0 - 0.004, z - 0.003], [X(0.414), y0 + 0.004, z + 0.003], [X(0.414), y0 + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(X(0.44), Y(0.6), 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[X(0.408), Y(0.745), dz - 0.05], [X(0.408), Y(0.745), dz + 0.05], [X(0.408), Y(0.79), dz + 0.05], [X(0.408), Y(0.79), dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[X(0.406), Y(y), dz - 0.048], [X(0.406), Y(y), dz + 0.048], [X(0.406), Y(y + 0.004), dz + 0.048], [X(0.406), Y(y + 0.004), dz - 0.048]], PL3, BK, IN); }
          face([[X(0.408), Y(0.67), -0.1], [X(0.408), Y(0.67), 0.1], [X(0.408), Y(0.72), 0.1], [X(0.408), Y(0.72), -0.1]], BLK, BK, IN);   // (the radio, its display)
          face([[X(0.406), Y(0.687), -0.06], [X(0.406), Y(0.687), 0.03], [X(0.406), Y(0.705), 0.03], [X(0.406), Y(0.705), -0.06]], [0.3, 0.75, 0.95], BK, IN);
          if (K.hi) for (const dz of [-0.08, 0.06]) K.discX(X(0.407), Y(0.696), dz, 0.011, 6, PL3, -1, IN);
          if (K.hi) for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), dz, 0.018, 8, PL3, -1, IN);
          if (K.hi) for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), sd * 0.62, 0.04, 8, PL3, -1, IN); K.discX(X(0.415), Y(0.78), sd * 0.62, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[X(0.428), Y(0.64), 0.17], [X(0.428), Y(0.64), 0.48], [X(0.418), Y(0.72), 0.48], [X(0.418), Y(0.72), 0.17]], PL2, BK, IN);
          { const C = [X(0.29), Y(0.95), DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];   // (the wheel: rim, three spokes, the hub, the column)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = [], NW = K.hi ? 10 : 6; for (let i = 0; i <= NW; i++) { const a = i / NW * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: beige cloth, brown bolsters; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.22 + SX;
            K.box(x0, FL, z, 0.4, Y(0.32) - FL, 0.34, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.46, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, Y(0.39), z + s2 * 0.215, 0.44, 0.07, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, Y(0.46), z - 0.19], [x0 - 0.25, Y(0.46), z + 0.19], [x0 - 0.34, Y(1.06), z + 0.17], [x0 - 0.34, Y(1.06), z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.33, Y(0.98), z - 0.11], [x0 - 0.33, Y(0.98), z + 0.11], [x0 - 0.35, Y(1.1), z + 0.1], [x0 - 0.35, Y(1.1), z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.31, Y(1.01), z + sd * 0.17], [x0 + 0.08, Y(0.5), z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the middle bench (three places), the third row's narrower one over the rear axle, its back under the D-pillar
          for (const [xc, w, yb, hb] of [[-0.62, 1.26, 0.32, 0.5], [-1.6, 1.1, 0.4, 0.42]]) { const xb = xc - 0.2;
            K.box(xc, FL, 0, 0.42, Y(yb) - FL, w - 0.06, 0, SEAT2, SEAT2, true, IN);
            K.box(xc, Y(yb), 0, 0.42, 0.13, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[xb, Y(yb + 0.13), -w / 2 + 0.02], [xb, Y(yb + 0.13), w / 2 - 0.02], [xb - 0.09, Y(yb + 0.13 + hb), w / 2 - 0.04], [xb - 0.09, Y(yb + 0.13 + hb), -w / 2 + 0.04]], 0.08, SEAT, IN);
            for (const zz of [-w * 0.32, w * 0.32]) K.plate([[xb - 0.08, Y(yb + 0.09 + hb), zz - 0.09], [xb - 0.08, Y(yb + 0.09 + hb), zz + 0.09], [xb - 0.1, Y(yb + 0.18 + hb), zz + 0.085], [xb - 0.1, Y(yb + 0.18 + hb), zz - 0.085]], 0.06, SEAT2, IN); }
          // the console: the gear lever, the hand brake; the pedals
          K.box(X(0.18), FL + 0.12, 0, 0.3, Y(0.42) - FL - 0.12, 0.2, 0, PL2, PL, true, IN);
          K.cyl([X(0.2), Y(0.42), 0], [X(0.2), Y(0.46), 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([X(0.2), Y(0.44), 0], [X(0.17), Y(0.6), 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.168), Y(0.595), 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12 + SX, FL + 0.12, 0, 0.3, Y(0.33) - FL - 0.12, 0.1, 0, PL, PL, true, IN);
          K.bar([SX, Y(0.34), 0], [-0.25 + SX, Y(0.42), 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[X(0.6), Y(0.3) - 0.1, DZ + dz - 0.03], [X(0.6), Y(0.3) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (the front ones inside each door, going with it; the rear ones on the body)
          for (const sd of [-1, 1]) for (const [xc, host] of [[0.5, sd < 0 ? 'doorL' : 'doorR'], [-0.46, 'body']]) { const z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 0.88, z, 0.9, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 0.9, z - sd * 0.002, 0.68, 0.11, SEAT, Object.assign({ dir }, oo));
            if (K.hi) K.box(xc - 0.07, 0.8, z - sd * 0.03, 0.44, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + 0.25, 0.96, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xc + 0.24, 0.6, z - sd * 0.003, 0.16, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B-, C- and D-pillars' posts: a stripped shell's roof stands on them)
          K.bar([0.0, 0.97, sd * 0.8], [0.0, 1.62, sd * 0.68], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.98, 0.97, sd * 0.8], [-0.98, 1.62, sd * 0.66], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.95, 1.0, sd * 0.8], [-2.0, 1.6, sd * 0.62], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.7, 0.38, 0, { l: 0.45, w: 0.62, h: 0.38 });
        K.box(1.7, 0.78, 0, 0.32, 0.05, 0.44, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.41, 0.52, 0.52, 0.2, 0.17, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.43, 0.62, -0.52], [1.43, 0.77, -0.52], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.45, 0.52, sd * 0.63, 0.1, 0.28, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.33, 0.72, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.98, 0.48, 0, 1.4, 0.34, K.shade(P, 0.62), od('x'));
          K.box(2.02, 0.32, 0, 0.05, 0.42, 0.94, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.4, 0.5, 0.6, 0.7]) K.rect(2.0465, y, 0, 0.9, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.006, 0.5, sd * 0.71, 0.07, 0.34, K.shade(P, 0.8), od('x'));
            K.rect(1.96, 0.48, sd * 0.75, 0.13, 0.34, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.99, 0.48, sd * 0.43, 0.14, 0.09, ST, od('y')); }
          K.rect(2.005, 0.3, 0, 1.4, 0.05, ST, od('x'));
          K.box(2.085, 0.34, 0, 0.05, 0.1, 1.36, 0, ST, null, true, o);
          K.rect(-2.08, 0.44, 0, 1.4, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.145, 0.34, 0, 0.05, 0.1, 1.36, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [1.06, 1.04, 0], E = [0.76, 1.0, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.06, 1.04, sd * 0.3], C = [1.05, 1.0, sd * 0.78], D = [0.76, 0.985, sd * 0.78], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
