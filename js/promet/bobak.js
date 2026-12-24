/* Prometno vozilo 'bobak' (Promet Baltik, Rusija, Kavkaz in Srednja Azija, docs/promet-kav.md) — BOBAK: starejsa skatlasta limuzina s
   stirimi vrati, motorjem spredaj vzdolzno in pogonom zadaj, 4.15 m, svetle barve; v prometu na progah regije, uporabnik ga ne izbere.
   Svoja oblika (ne kopija nobenega resnicnega vozila): raven pokrov motorja, skoraj navpicen nos, pokoncno vetrobransko in zadnje steklo,
   ravna prtljaznica; pravokotni zarometi v kromanih okvirjih, maska z navpicnimi kromanimi palicami cez vso sirino, kromana odbijaca z
   gumijasto letvijo, kromani okvirji stekel in letev ob boku, vodoravne zadnje luci, kromani pokrovi platisc. Mere v metrih (look = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'bobak', name: 'BOBAK', cat: 'mali', ord: 113, traffic: 'kav',
    colors: [0xd8cdb4, 0xa8c4dc, 0xe8c840, 0xf0f0ec],   // (bez, svetlo modra, rumena, bela; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Škatlasta limuzina v prometu Baltika, Rusije, Kavkaza in Srednje Azije.',
    phys: { mass: 1030, a: 1.22, b: 1.2, kI: 1.0, kw: 51, redline: 5600, idle: 800, gears: [3.67, 2.1, 1.36, 1.0], final: 4.1, rw: 0.29, cDrag: 0.42, len: 4.15, wid: 1.62, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.45, kv: 2.1, rmin: 5.0 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer, as gvanako's)
    stats: { power: 2, grip: 3, weight: 6, drift: 5 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.3, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.62, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.14, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.14, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.42, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.42, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.23, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.23, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 0.9, turbo: 0, loud: 0.8 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.44, y0: 0.19, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.23, lz: -1, y: 0.88 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.23, lz: 1, y: 0.88 },
        // (the head lamps out of the lamp face's corners, the tail lamps out of the boot's rear corners; the plate on the boot lid (on: it
        // turns and goes with it); the wipers on the cowl; the aerial on the right front fender)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.97, lz: -0.69, f: 0.43 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.97, lz: 0.69, f: 0.43 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: -0.68, f: 0.44 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: 0.68, f: 0.44 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.319, h: 0.05, lx: 0.986, lz: 0, y: 0.725 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: 1.001, lz: 0, y: 0.385 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.38, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.43, lz: -0.05, f: 0.58 },
        aerial: { z: 3, th: 0.5, corner: 1, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: 0.82, lz: 0.9, f: 0.55 },
      },
      over: { hood: { lx: 0.7, y: 0.88 }, trunk: { lx: -0.86, y: 0.92 }, doorL: { lx: 0.18, y: 0.86 }, doorR: { lx: 0.18, y: 0.86 },
        door2L: { lx: -0.23, y: 0.86 }, door2R: { lx: -0.23, y: 0.86 }, mirrorL: { lx: 0.37, y: 0.98 }, mirrorR: { lx: 0.37, y: 0.98 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.15, wid: 1.62, door: [0.86, -0.1], bumpY: [0.555, 0.555],
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.075, 0.775, 0.34, 0.54, 0.69, 0.555, 0.004, 'b', 0.1],    // the rear valance's face (the cap; the chrome bar on it)
          [-2.06, 0.79, 0.32, 0.56, 0.72, 0.575, 0.006, 'b', 0.1],           // its top: the boot's flat rear face from here (the lamps, the plate)
          [-2.05, 0.8, 0.3, 0.88, 0.73, 0.895, 0.008, 'b', 0.1],             // the boot lid's rear edge
          [-2.0, 0.805, 0.29, 0.9, 0.74, 0.915, 0.012, 'b', 0.1],            // the lid's flat top
          [-1.5, 0.81, 0.19, 0.91, 0.745, 0.925, 0.02, 'gr', 0.1],           // the rear window's foot (on the rear arch)
          [-1.08, 0.81, 0.19, 0.91, 0.64, 1.42, 0.035, 'r', 0.1],            // the roof's rear edge: the C-pillar in paint from here
          [-0.88, 0.81, 0.19, 0.905, 0.645, 1.43, 0.035, 'r', 0.1],          // the C-pillar's front: the doors' glass from here
          [0.35, 0.81, 0.19, 0.9, 0.65, 1.44, 0.035, 'gf', 0.1],             // the windscreen's top (upright)
          [0.88, 0.81, 0.19, 0.89, 0.75, 0.91, 0.03, 'b', 0.1],              // its base (the cowl, on the front arch's rear end): the flat bonnet
          [1.95, 0.8, 0.21, 0.85, 0.73, 0.865, 0.015, 'b', 0.1],             // the bonnet's front edge
          [2.0, 0.795, 0.24, 0.84, 0.72, 0.855, 0.008, 'b', 0.1],            // the lamp face's top (near vertical)
          [2.04, 0.79, 0.3, 0.56, 0.71, 0.575, 0.004, 'b', 0.1],             // its foot: the valance's top
          [2.075, 0.775, 0.34, 0.54, 0.69, 0.555, 0.002, 'b', 0.1]],         // the valance's face (the cap; the chrome bar on it)
        // (yb + tuck = 0.29, the hubs' height, by both axles: the arches 0.88 / 1.56, -1.54 / -0.86)
        eye: { x: -0.35, y: 1.15, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 4, w: 0.165, seg: 32, segHi: 64, rim: [0.72, 0.73, 0.75], cap: [0.82, 0.83, 0.85], gap: 0.05 },
      regions: (std) => {
        const XD0 = 0.86, XB = -0.1, XD1 = -0.86, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.45, 1.1], y: [0.8, 1.2], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.29, 1.44], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.29, 1.44], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2, 2.04], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2, 2.04], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.56, 2.6], bands: ['tuck', 'side'], y: [-1, 0.555] }, { part: 'bumperF', x: [2.04, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.54], bands: ['tuck', 'side'], y: [-1, 0.555] }, { part: 'bumperR', x: [-2.6, -2.06], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.04], bands: ['tuck', 'side', 'window'], y: [-1, 1.0], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.0, 2.04], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.08, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.44], side: s });   // (the rear quarters, the C-pillars)
        R.push({ part: 'hood', x: [0.88, 2.0], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -1.5], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DR = [0.26, 0.03, 0.03];
        const CH = K.chrome, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const fx = (y) => 2.0 + (0.855 - y) / 0.28 * 0.04 + 0.007;   // (just in front of the lamp face at y)
        const rx = (y) => -2.06 + (y - 0.575) / 0.32 * 0.01 - 0.006;   // (just behind the boot's rear face at y)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the sills' underside darker, the arches' tuck black; the C-pillar in paint, the doors' glass from it to the
        //      A-pillar, the windscreen and the rear window glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.x > XA && at.x < XB ? K.shade(P, 0.55) : B;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.86 ? G : P;
            if (kind === 'r') return k === 6 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: chrome frames along the belt and under the roof's edge, the B-pillar black, the rear door's fixed quarter
        //      light behind a chrome divider, the C-pillar's edge, the A-pillar's foot in paint ----
        const XQ = -0.88;
        LD.band([[XQ, 0], [0.86, 0], [0.86, 0.04], [XQ, 0.04]], CH, null, 0.009);
        LD.band([[XQ, 0.93], [0.35, 0.93], [0.35, 0.975], [XQ, 0.975]], CH, null, 0.009);
        LD.band([[-0.16, 0], [-0.04, 0], [-0.04, 0.975], [-0.16, 0.975]], B, null, 0.009);
        LD.band([[-0.62, 0], [-0.595, 0], [-0.595, 0.975], [-0.62, 0.975]], CH, null, 0.009);
        LD.band([[XQ, 0], [-0.855, 0], [-0.855, 1], [XQ, 1]], CH, null, 0.009);
        LD.band([[0.4, 0.86], [0.86, 0.04], [0.86, 1], [0.35, 1]], P, null, 0.01);
        // ---- the roof's edges rounded (a bead in paint to the cowl); the cowl's black scuttle; the rain gutters in chrome ----
        for (const sd of [-1, 1]) {
          const path = [-1.06, 0.35, 0.86].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.885, -0.73], [0.925, -0.76], [0.925, 0.76], [0.885, 0.73]], B, 0.006);
        // ---- the side: the chrome strip between the arches and along the wings, the shoulder's crease, the shut lines, the fuel cap ----
        K.deli('crte', () => {}, () => { LD.side([[-2.04, 0.735], [1.98, 0.735], [1.98, 0.75], [-2.04, 0.75]], CH, null, 0.006);
          LD.side([[-2.04, 0.729], [1.98, 0.729], [1.98, 0.735], [-2.04, 0.735]], B, null, 0.005); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.86, -0.1, -0.86]) LD.side([[x - 0.006, 0.36], [x + 0.006, 0.36], [x + 0.006, 0.9], [x - 0.006, 0.9]], D, null, 0.005);
        for (const [xa, xb] of [[1.56, 2.04], [-2.06, -1.54]]) LD.side([[xa, 0.555], [xb, 0.555], [xb, 0.565], [xa, 0.565]], D, null, 0.005);
        const HX = [[0.0, 'door'], [-0.74, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.85, sd * HZ(x), 0.13, 0.024, CH, { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.75 + Math.cos(i * Math.PI / 4) * 0.045, 0.78 + Math.sin(i * Math.PI / 4) * 0.045, L.prop(-1.75, 'w') + 0.003]), CH, { host: 'body' }));
        // ---- the nose: rectangular head lamps (parts of their own) in chrome rings on the lamp face's corners, the amber lamps under them,
        //      the grille between them with upright chrome bars, chrome trims over and under across the whole face ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: !K.hi, sub: 'hole' }, x = (y) => 2.04 - (y - 0.575) * 0.1429;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.525 + i * 0.0353, 0.525 + (i + 1) * 0.0353, 0.4, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.525, 0.39], [0.525, 0.76], [0.843, 0.765], [0.843, 0.39]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.56, y = 0.73;
          K.headLamp(fx(y), y, z, 0.06, { shape: 'rect', w: 0.27, h: 0.13, host: hz });
          K.rect(fx(y) - 0.004, y, z, 0.29, 0.15, [0.05, 0.05, 0.055], { host: hz });
          K.rect(fx(0.615) + 0.002, 0.615, z, 0.22, 0.04, AMB, { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => {
          K.grille(fx(0.725), 0.725, 0, 0.76, 0.17, { slats: 1 });
          for (let i = -5; i <= 5; i++) K.rect(fx(0.725) + 0.006, 0.725, i * 0.068, 0.012, 0.16, CH);
          K.rect(fx(0.815) + 0.002, 0.815, 0, 1.46, 0.014, CH);
          K.rect(fx(0.64) + 0.002, 0.64, 0, 0.78, 0.012, CH);
        }));
        K.rect(fx(0.725) + 0.0006, 0.725, 0, 0.73, 0.156, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: a chrome bar with a black rubber strip, wrapping round the corners; the plate on the valance under it ----
        K.part('bumperF', () => {
          K.box(2.085, 0.43, 0, 0.05, 0.1, 1.5, 0, CH, CH, false);
          for (const sd of [-1, 1]) K.box(1.99, 0.43, sd * 0.795, 0.16, 0.1, 0.05, 0, CH, CH, false);
          K.rect(2.1105, 0.48, 0, 1.44, 0.024, B);
          K.rect(2.0765, 0.385, 0, 0.36, 0.08, WH, { part: 'plateF' }); K.rect(2.075, 0.385, 0, 0.36, 0.08, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.8, 0.66, sd * (L.prop(1.8, 'w') + 0.003), 0.05, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => {});
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.34, 0.24]) K.bar([0.915, L.topY(0.915, z - 0.25) + 0.012, z - 0.25], [0.865, L.topY(0.865, z + 0.25) + 0.012, z + 0.25], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (in chrome) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.76, 0.98, sd * 0.88, { col: CH, w: 0.1, h: 0.08, d: 0.12, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.deli('krilo', () => {});
        // ---- the tail: wide lamps in the boot's rear corners (parts of their own: the lit lens, its dark copy behind, the amber and the
        //      reversing light), the chrome trim over them, the plate in its recess between ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', y = 0.74, z = sd * 0.55;
          K.tailLamp(rx(y), y, z, 0.4, 0.14, { host: tp });
          K.rect(rx(y) + 0.003, y, z, 0.396, 0.136, DR, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y, z - sd * 0.14, 0.11, 0.12, AMB, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y - 0.035, z + sd * 0.04, 0.09, 0.04, WH, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.003, y, z, 0.42, 0.012, CH, { dir: '-x', host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => {
          K.rect(rx(0.85) - 0.002, 0.85, 0, 1.5, 0.012, CH, { dir: '-x' });
          K.rect(rx(0.66) - 0.0005, 0.66, 0, 0.42, 0.13, K.shade(P, 0.6), { dir: '-x' });
        }));
        K.box(rx(0.66) - 0.004, 0.61, 0, 0.006, 0.1, 0.34, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        // ---- the rear bumper: the chrome bar, its rubber strip, the reflectors on the valance; the exhaust under it ----
        K.part('bumperR', () => {
          K.box(-2.09, 0.43, 0, 0.05, 0.1, 1.5, 0, CH, CH, false);
          for (const sd of [-1, 1]) K.box(-1.99, 0.43, sd * 0.795, 0.16, 0.1, 0.05, 0, CH, CH, false);
          K.rect(-2.1155, 0.48, 0, 1.44, 0.024, B, { dir: '-x' });
          for (const sd of [-1, 1]) K.rect(-2.0765, 0.385, sd * 0.55, 0.14, 0.03, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.07, 0.3, -0.45, 0.028, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a chrome whip on the right front fender ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(1.7, 0.72);
          K.box(1.7, y0 - 0.004, 0.72, 0.03, 0.02, 0.03, 0, CH, null, true);
          K.bar([1.7, y0 + 0.012, 0.72], [1.55, 1.62, 0.72], 0.0035, CH, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.05, -1.54, 0.74, 0.34], [-1.54, -0.86, 0.56, 0.19], [-0.86, 0.88, 0.76, 0.19], [0.88, 1.56, 0.56, 0.21], [1.56, 2.05, 0.74, 0.3]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.9, 0.9, -0.66], [0.9, 0.9, 0.66]);
        K.hinge('trunk', [-1.52, 0.93, -0.66], [-1.52, 0.93, 0.66]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.85], ['door2', -0.11]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.42, sd * 0.8], [x, 0.88, sd * 0.8]);
        // ---- Visoki: a generic badge (a chrome ring, a bar across) on the grille and the boot lid; the handles' push buttons; the
        //      bonnet's shut lines; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.034, 10, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 10, D, sg, o);
            K.rect(x + sg * 0.002, y, 0, 0.044, 0.008, CH, { dir: sg > 0 ? 'x' : '-x', host }); };
          badge(fx(0.725) + 0.009, 0.725, 1, 'body'); badge(rx(0.8) - 0.002, 0.8, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x + 0.05, 0.842, sd * (HZ(x) + 0.006), 0.02, 0.016, 0.012, 0, [0.6, 0.61, 0.64], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.91, sd * 0.73], [1.94, sd * 0.72], [1.94, sd * 0.727], [0.91, sd * 0.737]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.077, 0.385, 1, 'plateF', 0.34, 0.07], [rx(0.66) - 0.01, 0.66, -1, 'plate', 0.32, 0.09]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.25, 1.12, -0.35, { inner: true, r: 0.12, lean: 0.2, hands: [0.36, 1.0, 0.15], feet: [0.72, 0.4, 0.11], suit: [0.36, 0.42, 0.5], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and C-pillars' posts; the engine along the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.24, 0.24, 0.25], SEAT = [0.5, 0.36, 0.3], SEAT2 = [0.26, 0.18, 0.15];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.5, 0.312, 0.72], [0.8, 0.312, 0.72], [0.8, 0.312, -0.72], [-1.5, 0.312, -0.72]], CARP, IN);
          K.box(0.1, 0.31, 0, 1.6, 0.12, 0.28, 0, CARP, CARP, true, IN);   // (the tunnel: the gearbox and the propshaft under it)
          // the dashboard: a straight skin across, a square binnacle over three round dials, the vents, the radio, the glovebox's lid
          const prof = (z) => [[0.85, 0.9], [0.61, 0.855], [0.5, 0.83], [0.46, 0.75], [0.49, 0.615], [0.67, 0.575], [0.83, 0.635]].map(([x, y]) => [x, y, z]);
          K.skin([-0.74, -0.14, 0.14, 0.74].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.35;
          K.box(0.55, 0.84, DZ, 0.16, 0.06, 0.4, 0, PL, PL, true, IN);
          K.face([[0.47, 0.905, DZ - 0.2], [0.47, 0.905, DZ + 0.2], [0.63, 0.905, DZ + 0.2], [0.63, 0.905, DZ - 0.2]], PL, IN);
          for (const dz of [-0.12, 0, 0.12]) { const z = DZ + dz, r = dz ? 0.036 : 0.046, yc = 0.8;
            K.discX(0.468, yc, z, r + 0.007, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.466, yc, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4645, yc + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4645, yc + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4645, yc + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4645, yc + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.464, yc - 0.004, z - 0.003], [0.464, yc + 0.004, z + 0.003], [0.464, yc + r * 0.75, z + r * 0.4]], [0.95, 0.5, 0.1], BK, IN); }
          K.box(0.49, 0.615, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.458, 0.76, dz - 0.05], [0.458, 0.76, dz + 0.05], [0.458, 0.805, dz + 0.05], [0.458, 0.805, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.777, 0.791]) face([[0.456, y, dz - 0.048], [0.456, y, dz + 0.048], [0.456, y + 0.004, dz + 0.048], [0.456, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.458, 0.685, -0.1], [0.458, 0.685, 0.1], [0.458, 0.735, 0.1], [0.458, 0.735, -0.1]], BLK, BK, IN);
          face([[0.456, 0.702, -0.06], [0.456, 0.702, 0.03], [0.456, 0.72, 0.03], [0.456, 0.72, -0.06]], [0.3, 0.75, 0.55], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.457, 0.711, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.46, 0.645, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) face([[0.467, 0.77, sd * 0.56], [0.467, 0.77, sd * 0.68], [0.467, 0.82, sd * 0.68], [0.467, 0.82, sd * 0.56]], [0.03, 0.03, 0.035], BK, IN);
          face([[0.478, 0.655, 0.2], [0.478, 0.655, 0.52], [0.468, 0.735, 0.52], [0.468, 0.735, 0.2]], PL2, BK, IN);
          face([[0.47, 0.715, 0.32], [0.47, 0.715, 0.4], [0.469, 0.723, 0.4], [0.469, 0.723, 0.32]], [0.6, 0.61, 0.64], BK, IN);
          // the steering wheel: a thin round rim, two spokes and a cross bar, the hub, the column
          { const C = [0.34, 0.965, DZ], ax = [0.6, -0.8], R = 0.2, rr = 0.013, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.6, 0.61, 0.64] }));
            K.cyl(at(0, 0, 0.02), [0.52, 0.825, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: red-brown cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.35, x0 = -0.2;
            K.box(x0, 0.41, z, 0.48, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.485, z + s2 * 0.215, 0.46, 0.06, 0.05, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.55, z - 0.19], [x0 - 0.26, 0.55, z + 0.19], [x0 - 0.37, 1.08, z + 0.17], [x0 - 0.37, 1.08, z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.36, 1.1, z - 0.11], [x0 - 0.36, 1.1, z + 0.11], [x0 - 0.38, 1.2, z + 0.1], [x0 - 0.38, 1.2, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.32, 1.06, z + sd * 0.17], [x0 + 0.08, 0.59, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back), the parcel shelf
          K.box(-1.02, 0.4, 0, 0.46, 0.14, 1.2, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.24, 0.54, -0.6], [-1.24, 0.54, 0.6], [-1.36, 0.95, 0.59], [-1.36, 0.95, -0.59]], 0.08, SEAT, IN);
          K.face([[-1.38, 0.915, 0.72], [-1.38, 0.915, -0.72], [-1.5, 0.915, -0.72], [-1.5, 0.915, 0.72]], PL, IN);
          // the console: the long gear lever (its gaiter, the knob), the hand brake; the pedals
          K.box(0.25, 0.43, 0, 0.3, 0.06, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.25, 0.49, 0], [0.25, 0.53, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.25, 0.51, 0], [0.2, 0.7, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.198, 0.69, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.1, 0.43, 0, 0.3, 0.05, 0.1, 0, PL, PL, true, IN);
          K.bar([0.02, 0.48, 0], [-0.22, 0.56, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.65, 0.39, DZ + dz - 0.03], [0.65, 0.39, DZ + dz + 0.03], [0.67, 0.47, DZ + dz + 0.03], [0.67, 0.47, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the window's crank
          for (const sd of [-1, 1]) for (const [h, x0, w] of [['door', 0.38, 0.88], ['door2', -0.48, 0.68]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.75, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(x0, 0.7, z, w, 0.34, PL, Object.assign({ dir }, oo));
            K.rect(x0 - 0.04, 0.725, z - sd * 0.002, w * 0.75, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(x0 - 0.06, 0.625, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(x0 + w * 0.32, 0.79, z - sd * 0.003, 0.08, 0.03, [0.6, 0.61, 0.64], Object.assign({ dir }, oo));
            K.rect(x0 - w * 0.1, 0.57, z - sd * 0.004, 0.09, 0.02, [0.6, 0.61, 0.64], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and C-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.1, 0.92, sd * 0.78], [-0.1, 1.41, sd * 0.62], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.9, 0.92, sd * 0.78], [-0.98, 1.4, sd * 0.6], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.45, 0.36, 0, { l: 0.62, w: 0.5, h: 0.4 });
        K.box(1.42, 0.76, -0.05, 0.36, 0.04, 0.3, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.7, 0.5, 0.5, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.42, 0.78, 0.12], [1.42, 0.84, 0.12], 0.13, [0.1, 0.1, 0.11], Object.assign({ n: 8, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.22, 0.52, sd * 0.62, 0.11, 0.3, 0.11, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.98, 0.68, -0.3, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the valance (seen once it hangs or is off): the radiator's support panel, the radiator, the
        //      posts and the inner aprons, the crash bars front and rear, the rear panel ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.92, 0.44, 0, 1.44, 0.3, K.shade(P, 0.62), od('x'));
          K.box(1.96, 0.34, 0, 0.05, 0.42, 0.9, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.41, 0.49, 0.57, 0.65]) K.rect(1.9865, y, 0, 0.86, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.95, 0.45, sd * 0.71, 0.07, 0.34, K.shade(P, 0.8), od('x'));
            K.rect(1.9, 0.44, sd * 0.74, 0.13, 0.34, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.93, 0.44, sd * 0.44, 0.14, 0.09, ST, od('y')); }
          K.rect(1.94, 0.3, 0, 1.44, 0.05, ST, od('x'));
          K.box(2.03, 0.36, 0, 0.05, 0.11, 1.36, 0, ST, null, true, o);
          K.rect(-1.99, 0.45, 0, 1.44, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-2.03, 0.36, 0, 0.05, 0.11, 1.36, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [0.86, 0.92, 0], E = [0.6, 0.87, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [0.86, 0.92, sd * 0.3], C = [0.85, 0.9, sd * 0.76], D2 = [0.6, 0.87, sd * 0.76], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
