/* Prometno vozilo 'gavial' (Promet JAZ, docs/promet-jaz.md) — GAVIAL: majhna limuzina s stirimi vrati, 4.4 m, v prometu na progah
   Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: mestna limuzina regije (Indija, Malezija, Tajska, Vietnam:
   medosje ~2.6 m, prtljaznik ~0.5 m za zadnjim steklom). Oblika lastna (osnova MUNGO): ozki zarometi pod robom pokrova, maska med
   njimi, nizka odprtina v odbijacu; zadaj nagnjeno steklo, kratek raven pokrov prtljaznika, vodoravne luci, ki se zavijejo na
   blatnik; sest oken ne: C-stebricek v barvi. Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'gavial', name: 'GAVIAL', cat: 'mali', ord: 125, traffic: 'jaz',
    colors: [0xe9e9e4, 0xc2c5c9, 0xc9b48a, 0x6c8fb4],   // (bela, srebrna, bez, svetlo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Majhna limuzina s štirimi vrati v prometu Južne in Jugovzhodne Azije.',
    phys: { mass: 1040, a: 1.25, b: 1.35, kI: 1.05, kw: 74, redline: 6300, idle: 800, gears: [3.55, 1.9, 1.28, 0.97, 0.78], final: 4.1, rw: 0.3, cDrag: 0.31, len: 4.4, wid: 1.7, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.9 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 3, grip: 5, weight: 7, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.33, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.67, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.13, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.13, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.29, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.29, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.08, turbo: 0, loud: 0.64 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.45, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.1, r: 0.18, h: 0.08, lx: 0.98, lz: -0.66, f: 0.4 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.1, r: 0.18, h: 0.08, lx: 0.98, lz: 0.66, f: 0.4 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: -0.98, lz: -0.72, f: 0.5 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: -0.98, lz: 0.72, f: 0.5 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.235, h: 0.05, lx: 0.988, lz: 0, y: 0.72 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.16, h: 0.02, lx: 1.002, lz: 0, y: 0.505 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.42, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.05, f: 0.56 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.5, lz: 0, f: 1.0 },
      },
      over: { hood: { lx: 0.73, y: 0.86, h: 0.07 }, trunk: { lx: -0.88, y: 0.97 }, doorL: { lx: 0.165, y: 0.85 }, doorR: { lx: 0.165, y: 0.85 },
        mirrorL: { lx: 0.45, y: 0.98 }, mirrorR: { lx: 0.45, y: 0.98 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.4, wid: 1.7, door: [0.895, -0.17], bumpY: [0.58, 0.6],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.2, 0.79, 0.28, 0.58, 0.72, 0.6, 0.004, 'b', 0.04],         // the rear bumper's face (the cap)
          [-2.18, 0.81, 0.25, 0.6, 0.76, 0.62, 0.006, 'b', 0.06],              // its top: the boot lid's face from here, the lamps on it
          [-2.15, 0.825, 0.23, 0.92, 0.74, 0.95, 0.01, 'b', 0.07],             // the boot lid's rear edge: its flat deck
          [-1.72, 0.84, 0.22, 0.93, 0.72, 0.99, 0.02, 'gr', 0.08],             // the rear window's foot (a sloped glass)
          [-1.2, 0.845, 0.2, 0.93, 0.6, 1.38, 0.04, 'r', 0.1],                // the roof's rear edge
          [-1.1, 0.85, 0.2, 0.93, 0.62, 1.42, 0.045, 'r', 0.1],               // the C-pillar's front: the side glass from here
          [0.3, 0.85, 0.2, 0.9, 0.66, 1.43, 0.045, 'gf', 0.1],                 // the windscreen's top
          [1.12, 0.85, 0.2, 0.87, 0.76, 0.91, 0.045, 'b', 0.1],                // its base (the cowl): the bonnet
          [2.08, 0.815, 0.22, 0.79, 0.7, 0.8, 0.015, 'b', 0.08],               // the bonnet's front edge
          [2.14, 0.8, 0.25, 0.78, 0.69, 0.79, 0.01, 'b', 0.05],                // the lamp face's top
          [2.18, 0.79, 0.26, 0.58, 0.67, 0.595, 0.006, 'b', 0.04],             // its foot: the front bumper's top
          [2.2, 0.77, 0.28, 0.56, 0.64, 0.575, 0.003, 'b', 0.03]],             // the bumper's face (the cap)
        // (yb + tuck = 0.3, the hubs' height, by both axles: the arches half circles, 0.895 / 1.605 and -1.705 / -0.995)
        eye: { x: -0.07, y: 1.2, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.18, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.34, 0.34, 0.36], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.895, XD1 = -0.17, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.7, 1.35], y: [0.7, 1.2], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.33, 1.45], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.14, 2.18], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.14, 2.18], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.605, 2.7], bands: ['tuck', 'side'], y: [-1, 0.58] }, { part: 'bumperF', x: [2.18, 2.7], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.7, -1.705], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperR', x: [-2.7, -2.18], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.18], bands: ['tuck', 'side', 'window'], y: [-1, 1.0], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.14, 2.18], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.2, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.45], side: s });   // (the rear doors and quarters: the body's)
        R.push({ part: 'hood', x: [1.12, 2.14], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.7, -1.72], bands: ['window', 'edge', 'crown'], top: true });   // (the boot lid: its deck and its face)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const LENS = [0.84, 0.86, 0.9], fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // the boot lid's face (x at height y, between the bumper's top and the deck's edge) and the lamp face's (the nose)
        const F = (y) => -2.18 + 0.03 * (y - 0.62) / 0.33, N = (y) => 1.88 + 0.3 - 0.04 * (y - 0.595) / 0.195;
        // ---- the shell: paint; the side glass, the C-pillar in paint (no quarter window), the sills dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.895 ? G : P;              // (the side glass's front corner)
            if (kind === 'r') return k === 5 ? G : P;                    // (the door glass; the C-pillar in paint)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 36] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the door glass, the B-pillar black, the rear door's glass ending in a kick-up before the
        //      wide painted C-pillar, the A-pillar in paint ----
        const XQ = -0.95;
        LD.band([[XQ, 0], [0.895, 0], [0.895, 0.05], [XQ, 0.05]], B, null, 0.009);                  // along the belt
        LD.band([[XQ, 0.93], [0.3, 0.93], [0.3, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);    // under the roof's edge
        LD.band([[-0.26, 0], [-0.14, 0], [-0.14, 0.975], [-0.26, 0.975]], B, null, 0.009);          // the B-pillar (split at the door's edge)
        LD.band([[XQ, 0], [-0.87, 0.16], [-0.87, 1], [XQ, 1]], B, null, 0.009);                    // the rear door glass's rear frame (its kick-up)
        LD.band([[-1.1, 0], [XQ, 0], [XQ, 1], [-1.1, 1]], P, null, 0.01);                          // the C-pillar's front strip (paint)
        LD.band([[0.345, 0.86], [0.895, 0.04], [0.895, 1], [0.3, 1]], P, null, 0.01);              // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges: a bead in paint along each crease and down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.18, 0.3, 1.08].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.02], [0.02, -0.004], [0.015, 0.015], [-0.004, 0.022], [-0.018, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.1, -0.7], [1.14, -0.74], [1.14, 0.74], [1.1, 0.7]], B, 0.006);
        // ---- the side: a bright-free waist crease (a darker line of paint), the shut lines, the handles, the repeaters, the fuel cap ----
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.006, y0 = 0.8, y1 = 0.808;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[-0.16, 0.88, sd < 0 ? 'doorL' : 'doorR'], [-0.99, -0.18, 'body'], [-2.05, -1.0, 'body'], [0.9, 2.0, 'body']])
            face([[xa, y0, sd * W(xa)], [xb, y0, sd * W(xb)], [xb, y1, sd * W(xb)], [xa, y1, sd * W(xa)]], K.shade(P, 0.78), [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.895, -0.17, -1.0]) LD.side([[x - 0.006, 0.44], [x + 0.006, 0.44], [x + 0.006, 0.9], [x - 0.006, 0.9]], D, null, 0.005);
        LD.side([[-1.0, 0.44], [0.895, 0.44], [0.895, 0.452], [-1.0, 0.452]], D, null, 0.005);   // (the doors' bottom edges)
        for (const [xa, xb] of [[1.605, 2.2], [-2.2, -1.705]]) LD.side([[xa, 0.574], [xb, 0.574], [xb, 0.586], [xa, 0.586]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.03, 0.83, sd * (L.prop(-0.03, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(-0.86, 0.84, sd * (L.prop(-0.86, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: 'body' });   // (the rear doors' handles)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.5 + Math.cos(i * Math.PI / 4) * 0.055, 0.8 + Math.sin(i * Math.PI / 4) * 0.055, L.prop(-1.5, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        // ---- the nose: slim head lamps under the bonnet's edge, swept back onto the fenders (parts of their own), the grille between ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; drawn only once a part hangs loose or is off)
        { const HOLE = { part: 'body', inner: true, sub: 'hole' }, x = (y) => 2.18 - (y - 0.595) * 0.2051;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.545 + i * 0.0259, 0.545 + (i + 1) * 0.0259, 0.36, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.545, 0.35], [0.545, 0.76], [0.778, 0.77], [0.778, 0.35]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.71, x = N(y) + 0.008, z = sd * 0.56;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;
          K.headLamp(x + 0.006, y, z, 0.11, { pts: [[-0.21, -0.04], [0.14, -0.055], [0.225, -0.01], [0.2, 0.05], [-0.2, 0.035]], d: 0.03, lean: ln, ring: B, ringW: 0.012, ringD: 0.03, host: hz });
          K.discX(x + 0.011, y, z - sd * 0.06, 0.042, 10, [0.72, 0.74, 0.78], 1, { host: hz });   // (the projector, a bulb in it)
          K.discX(x + 0.012, y, z - sd * 0.06, 0.018, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(x + 0.0105 - ln * 0.02, y + 0.012, z + sd * 0.15, 0.08, 0.05, AMB, { host: hz });   // (the indicator in its outer end)
          K.rect(x + 0.011, y - 0.03, z - sd * 0.02, 0.24, 0.008, [0.95, 0.96, 1], { host: hz });     // (the running-light strip along its foot)
          const xs = 2.04, ws = L.prop(xs, 'w') + 0.005;
          K.rect(xs, y + 0.005, sd * ws, 0.18, 0.08, LENS, { dir: fz(sd), host: hz });
          K.rect(xs - 0.02, y + 0.005, sd * (ws + 0.001), 0.06, 0.04, AMB, { dir: fz(sd), host: hz }); } });
        K.deli('maska', () => K.part('grille', () => K.grille(N(0.72) + 0.004, 0.72, 0, 0.56, 0.08, { slats: 3 })));
        K.rect(N(0.72) + 0.0046, 0.72, 0, 0.538, 0.074, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: a wide low intake, the plate over it, the fog lamps in black pods at its corners ----
        K.part('bumperF', () => {
          K.grille(2.203, 0.37, 0, 0.98, 0.12, { slats: 2 });
          K.rect(2.204, 0.505, 0, 0.32, 0.095, WH, { part: 'plateF' }); K.rect(2.203, 0.505, 0, 0.32, 0.095, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.rect(2.202, 0.39, sd * 0.64, 0.18, 0.08, B); K.discX(2.204, 0.39, sd * 0.64, 0.032, 8, [0.9, 0.9, 0.86], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.8, 0.78, sd * (L.prop(1.8, 'w') + 0.004), 0.05, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(2.15, 0.25, 0, 0.1, 0.04, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.14, 0.25, 0, 0.1, 0.04, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: two soft creases running straight forward to the lamps ----
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) LD.top([[1.18, sd * 0.4], [2.06, sd * 0.36], [2.06, sd * 0.372], [1.18, sd * 0.412]], K.shade(P, 0.82), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.32, 0.24]) K.bar([1.16, L.topY(1.16, z - 0.25) + 0.012, z - 0.25], [1.1, L.topY(1.1, z + 0.25) + 0.012, z + 0.25], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.98, 0.97, sd * 0.9, { col: K.shade(P, 0.95), w: 0.11, h: 0.1, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: wide lamps across the boot face's corners, wrapping onto the quarters (parts of their own: the lit red, the amber
        //      and the white reverse lens inboard, the dark copy behind), a garnish between them on the lid, the plate recess under it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.6, y = 0.84;
          K.tailLamp(F(y) + 0.016, y, z, 0.3, 0.12, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.296, 0.12, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(y) - 0.003, y - 0.01, z - sd * 0.1, 0.08, 0.05, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(y) - 0.003, y - 0.01, z + sd * 0.07, 0.08, 0.05, AMB, { dir: '-x', host: tp });
          K.rect(F(y + 0.04) - 0.009, y + 0.04, z, 0.3, 0.007, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          const xs = -2.08, ws = L.prop(xs, 'w') + 0.005;   // (the wrap onto the quarter)
          K.rect(xs, y, sd * ws, 0.13, 0.1, RED, { dir: fz(sd), host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.73) - 0.003, 0.73, 0, 0.44, 0.16, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(0.84) - 0.004, 0.84, 0, 0.58, 0.05, K.shade(P, 0.68), { dir: '-x' }); }));
        K.box(F(0.73) - 0.006, 0.675, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        // ---- the rear bumper: the reflectors, the black lower valance; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.204, 0.48, sd * 0.6, 0.13, 0.035, RED, { dir: '-x' });
          K.rect(-2.204, 0.33, 0, 1.2, 0.06, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.22, 0.27, -0.45, 0.025, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short whip on the roof's rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.0, 0);
          K.box(-1.0, y0 - 0.004, 0, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.0, y0 + 0.012, 0], [-1.22, 1.55, 0], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.16, -1.705, 0.76, 0.25], [-1.705, -0.995, 0.56, 0.215], [-0.995, 0.895, 0.8, 0.205], [0.895, 1.605, 0.56, 0.215], [1.605, 2.17, 0.74, 0.25]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.15, 0.94, -0.65], [1.15, 0.94, 0.65]);
        K.hinge('trunk', [-1.74, 0.98, -0.55], [-1.74, 0.98, 0.55]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.88, 0.47, sd * 0.83], [0.88, 0.88, sd * 0.83]);
        // ---- Visoki: a generic badge, the grille's thin bright bar, the handles' grips, the shut lines, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.03, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.022, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.014, -0.012], [x + sg * 0.002, y + 0.014, 0], [x + sg * 0.002, y - 0.014, 0.012]], CH, [sg, 0, 0], o); };
          badge(N(0.72) + 0.008, 0.72, 1, 'body'); badge(F(0.9) - 0.007, 0.9, -1, 'trunk');
          K.rect(N(0.765) + 0.006, 0.765, 0, 0.58, 0.008, CH, { part: 'body' });
          K.rect(F(0.84) - 0.006, 0.84, 0, 0.56, 0.006, CH, { dir: '-x', host: 'trunk' });
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.03, 0.821, sd * (L.prop(-0.03, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.16, sd * 0.75], [2.07, sd * 0.68], [2.07, sd * 0.687], [1.16, sd * 0.757]], D, 0.004);   // (the bonnet's shut lines)
          LD.top([[-1.745, -0.72], [-1.735, -0.72], [-1.735, 0.72], [-1.745, 0.72]], D, 0.004);   // (the boot lid's front shut line)
          K.rect(F(0.64) - 0.004, 0.64, 0, 1.2, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.2035, 0.505, 1, 'plateF', 0.32, 0.095], [F(0.73) - 0.009, 0.73, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is KOLIBRI's, moved DX forward (the saloon's longer bonnet), as low as KOLIBRI's
        const DX = 0.2, DY = 0, FL = 0.23;
        if (K.hi) K.driver(-0.27 + DX, 1.1 + DY, -0.36, { inner: true, r: 0.12, lean: 0.2, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.11], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.33, 0.3], SEAT2 = [0.16, 0.15, 0.14];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-1.6, FL, 0.74], [1.0, FL, 0.74], [1.0, FL, -0.74], [-1.6, FL, -0.74]], CARP, IN);
          K.box(0.35, FL - 0.002, 0, 1.1, 0.11, 0.24, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [X(x), Y(y), z]);
          K.skin([-0.76, -0.14, 0.14, 0.76].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(X(0.5), Y(0.835), DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[X(0.42), Y(0.905), DZ - 0.17], [X(0.42), Y(0.905), DZ + 0.17], [X(0.58), Y(0.905), DZ + 0.17], [X(0.58), Y(0.905), DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, xa = X(0.418), y0 = Y(0.79);   // (two round dials, their needles)
            K.discX(xa, y0, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(X(0.416), y0, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xt = X(0.4145);
              face([[xt, y0 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xt, y0 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xt, y0 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xt, y0 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[X(0.414), y0 - 0.004, z - 0.003], [X(0.414), y0 + 0.004, z + 0.003], [X(0.414), y0 + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(X(0.44), Y(0.6), 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[X(0.408), Y(0.745), dz - 0.05], [X(0.408), Y(0.745), dz + 0.05], [X(0.408), Y(0.79), dz + 0.05], [X(0.408), Y(0.79), dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[X(0.406), Y(y), dz - 0.048], [X(0.406), Y(y), dz + 0.048], [X(0.406), Y(y + 0.004), dz + 0.048], [X(0.406), Y(y + 0.004), dz - 0.048]], PL3, BK, IN); }
          face([[X(0.408), Y(0.67), -0.1], [X(0.408), Y(0.67), 0.1], [X(0.408), Y(0.72), 0.1], [X(0.408), Y(0.72), -0.1]], BLK, BK, IN);   // (the radio, its display)
          face([[X(0.406), Y(0.687), -0.06], [X(0.406), Y(0.687), 0.03], [X(0.406), Y(0.705), 0.03], [X(0.406), Y(0.705), -0.06]], [0.3, 0.75, 0.95], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(X(0.407), Y(0.696), dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), sd * 0.62, 0.04, 8, PL3, -1, IN); K.discX(X(0.415), Y(0.78), sd * 0.62, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[X(0.428), Y(0.64), 0.17], [X(0.428), Y(0.64), 0.48], [X(0.418), Y(0.72), 0.48], [X(0.418), Y(0.72), 0.17]], PL2, BK, IN);
          { const C = [X(0.29), Y(0.95), DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];   // (the wheel: rim, three spokes, the hub, the column)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: beige cloth, brown bolsters; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = X(-0.22);
            K.box(x0, FL, z, 0.4, Y(0.32) - FL, 0.34, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.46, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, Y(0.39), z + s2 * 0.215, 0.44, 0.07, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, Y(0.46), z - 0.19], [x0 - 0.25, Y(0.46), z + 0.19], [x0 - 0.34, Y(1.06), z + 0.17], [x0 - 0.34, Y(1.06), z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.33, Y(0.98), z - 0.11], [x0 - 0.33, Y(0.98), z + 0.11], [x0 - 0.35, Y(1.1), z + 0.1], [x0 - 0.35, Y(1.1), z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.31, Y(1.01), z + sd * 0.17], [x0 + 0.08, Y(0.5), z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (three places), the parcel shelf under the rear window
          K.box(X(-1.0), FL, 0, 0.42, Y(0.3) - FL, 1.2, 0, SEAT2, SEAT2, true, IN);
          K.box(X(-1.0), Y(0.3), 0, 0.42, 0.14, 1.26, 0, SEAT2, SEAT, true, IN);
          K.plate([[X(-1.2), Y(0.44), -0.64], [X(-1.2), Y(0.44), 0.64], [X(-1.29), Y(0.94), 0.62], [X(-1.29), Y(0.94), -0.62]], 0.08, SEAT, IN);
          for (const zz of [-0.4, 0.4]) K.plate([[X(-1.28), Y(0.9), zz - 0.09], [X(-1.28), Y(0.9), zz + 0.09], [X(-1.3), Y(0.99), zz + 0.085], [X(-1.3), Y(0.99), zz - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.12, 0.97, 0.74], [-1.12, 0.97, -0.74], [-1.7, 0.95, -0.72], [-1.7, 0.95, 0.72]], PL, IN);
          // the console: the gear lever, the hand brake; the pedals
          K.box(X(0.18), FL + 0.12, 0, 0.3, Y(0.42) - FL - 0.12, 0.2, 0, PL2, PL, true, IN);
          K.cyl([X(0.2), Y(0.42), 0], [X(0.2), Y(0.46), 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([X(0.2), Y(0.44), 0], [X(0.17), Y(0.6), 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.168), Y(0.595), 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(X(-0.12), FL + 0.12, 0, 0.3, Y(0.33) - FL - 0.12, 0.1, 0, PL, PL, true, IN);
          K.bar([X(0.0), Y(0.34), 0], [X(-0.25), Y(0.42), 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[X(0.6), Y(0.3) - 0.1, DZ + dz - 0.03], [X(0.6), Y(0.3) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the front doors' cards (inside each door, going with it)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.78, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.51, 0.76, z, 0.95, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.47, 0.78, z - sd * 0.002, 0.72, 0.11, SEAT, Object.assign({ dir }, oo));
            K.box(0.44, 0.68, z - sd * 0.03, 0.48, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.76, 0.84, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.75, 0.5, z - sd * 0.003, 0.16, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.2, 0.92, sd * 0.79], [-0.2, 1.41, sd * 0.64], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.1, 0.95, sd * 0.79], [-1.16, 1.37, sd * 0.6], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.62, 0.36, 0, { l: 0.45, w: 0.62, h: 0.36 });
        K.box(1.62, 0.72, 0, 0.32, 0.05, 0.44, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.36, 0.5, 0.52, 0.2, 0.17, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.38, 0.58, -0.52], [1.38, 0.73, -0.52], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.4, 0.5, sd * 0.63, 0.1, 0.26, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.28, 0.68, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the boot's (seen once a bumper hangs or is off, or the lid is open) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.06, 0.48, 0, 1.4, 0.34, K.shade(P, 0.62), od('x'));
          K.box(2.1, 0.32, 0, 0.05, 0.42, 0.94, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.4, 0.5, 0.6, 0.7]) K.rect(2.1265, y, 0, 0.9, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.086, 0.5, sd * 0.71, 0.07, 0.34, K.shade(P, 0.8), od('x'));
            K.rect(2.04, 0.48, sd * 0.75, 0.13, 0.34, K.shade(P, 0.55), od(fz(sd)));
            K.rect(2.07, 0.48, sd * 0.43, 0.14, 0.09, ST, od('y')); }
          K.rect(2.085, 0.3, 0, 1.4, 0.05, ST, od('x'));
          K.box(2.165, 0.34, 0, 0.05, 0.1, 1.36, 0, ST, null, true, o);
          K.rect(-2.1, 0.44, 0, 1.4, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.165, 0.34, 0, 0.05, 0.1, 1.36, 0, ST, null, true, o);
          K.face([[-2.12, 0.42, 0.72], [-1.75, 0.42, 0.72], [-1.75, 0.42, -0.72], [-2.12, 0.42, -0.72]], [0.09, 0.09, 0.1], o);   // (the boot's floor)
          K.box(-1.74, 0.42, 0, 0.03, 0.52, 1.4, 0, [0.12, 0.12, 0.13], null, true, o); }   // (the rear seat's back wall)
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [1.08, 0.925, 0], E = [0.76, 0.875, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.08, 0.925, sd * 0.3], C = [1.07, 0.89, sd * 0.76], D = [0.76, 0.86, sd * 0.76], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
