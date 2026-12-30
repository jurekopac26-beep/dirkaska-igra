/* Prometno vozilo 'mocerad' (Promet VAZ, docs/promet-vaz.md) — MOCERAD: srednja limuzina s stirimi vrati, 4.95 m, v prometu na
   progah Juzne Koreje, Japonske in Kitajske; uporabnik ga ne izbere. Razred in mere: srednja limuzina, eden najpogostejsih razredov v
   prometu Juzne Koreje in Kitajske (4.95 m, medosje 2.85 m, 1.86 m siroko, 1.45 m visoko, bencinski 4-valjnik, prednji pogon; viri v
   docs/promet-vaz.md); oblika svoja (lupina sorodna KARIBUJU, daljsa): nizek nos z ozkimi zarometi, siroka plitva maska, dolga
   posevna streha, kratek prtljaznik, svetlobni pas cez zadnji del. Brez znamk. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'mocerad', name: 'MOČERAD', cat: 'mali', ord: 147, traffic: 'vaz',
    colors: [0xf2f3f0, 0xc4c8cb, 0x9aa3ab, 0x8fa9c4, 0xd6c8b4],   // (bela, srebrna, svetlo siva, sivo modra, bez; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Srednja limuzina s štirimi vrati v prometu Vzhodne Azije.',
    phys: { mass: 1500, a: 1.38, b: 1.45, kI: 1.0, kw: 150, redline: 6600, idle: 750, gears: [4.4, 2.6, 1.7, 1.3, 1.0, 0.8], final: 3.9, rw: 0.35, cDrag: 0.29, len: 4.95, wid: 1.86, steerMax: 0.65,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 3, grip: 5, weight: 5, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.23, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.6, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.07, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.07, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.29, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.29, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 0, loud: 0.75 },
    partNames: { spoiler: 'boot lip spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial', grille: 'front grille' },
    parts: { set: 'car', ht: 1.45, y0: 0.23, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        spoiler: { z: 1, th: 0.6, m: 1, r: 0.45, h: 0.04, lx: -0.94, lz: 0, f: 0.68, on: 'trunk' },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face; the tail lamps out of the rear
        // corners; the number plate and the rear wiper on the tailgate (on: they turn and go with it); the front wipers on the cowl; the
        // aerial on the roof's right rear)
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: -0.67, f: 0.44 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: 0.67, f: 0.44 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.42, h: 0.08, lx: 0.99, lz: 0, y: 0.72 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: -0.76, f: 0.5 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: 0.76, f: 0.5 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.42, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.41, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.4, lz: 0.45, f: 0.98 },
      },
      over: { hood: { lx: 0.68, y: 0.97 }, trunk: { lx: -0.88, y: 1.0 }, doorL: { lx: 0.13, y: 0.93 }, doorR: { lx: 0.13, y: 0.93 },
        mirrorL: { lx: 0.37, y: 1.04 }, mirrorR: { lx: 0.37, y: 1.04 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin as KOLIBRI's: the inner block drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 4.25, wid: 1.79, door: [0.84, -0.3], bumpY: [0.6, 0.62],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.12, 0.845, 0.38, 0.6, 0.77, 0.615, 0.004, 'b', 0.1],        // the rear bumper's face (the cap)
          [-2.095, 0.86, 0.35, 0.62, 0.785, 0.635, 0.006, 'b', 0.1],          // its top: the tailgate's lower panel from here, the lamp corners beside it
          [-2.07, 0.865, 0.33, 0.96, 0.8, 0.98, 0.01, 'b', 0.1],              // the boot lid's rear edge: the boot's deck from here
          [-1.6, 0.88, 0.24, 0.99, 0.79, 1.03, 0.035, 'gr', 0.11],            // the rear window's foot (the deck's front, the lid's hinges)
          [-0.95, 0.885, 0.24, 0.99, 0.69, 1.42, 0.045, 'r', 0.11],           // the roof's rear edge: the side glass from here
          [0.05, 0.895, 0.23, 0.98, 0.71, 1.445, 0.045, 'gf', 0.12],          // the windscreen's top
          [0.9, 0.895, 0.23, 0.97, 0.84, 0.995, 0.045, 'b', 0.12],            // its base (the cowl): the bonnet
          [2.03, 0.875, 0.25, 0.86, 0.79, 0.88, 0.02, 'b', 0.1],              // the bonnet's front edge
          [2.085, 0.86, 0.29, 0.85, 0.77, 0.865, 0.01, 'b', 0.1],             // the lamp face's top
          [2.11, 0.85, 0.32, 0.6, 0.755, 0.615, 0.004, 'b', 0.1],              // its foot: the front bumper's top
          [2.125, 0.835, 0.34, 0.58, 0.72, 0.595, 0.002, 'b', 0.1]],          // the bumper's face (the cap)
        // (yb + tuck = 0.35, the hubs' height, by both axles: the arches' ends 0.855 / 1.603, -1.64 / -0.892 in look units)
        eye: { x: -0.3, y: 1.25, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 10, w: 0.2, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.26, 0.26, 0.28], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.84, XD1 = -0.3, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.45, 1.2], y: [0.75, 1.28], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.38, 1.5], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.085, 2.11], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.085, 2.11], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.603, 2.6], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperF', x: [2.11, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.64], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.6, -2.095], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.11], bands: ['tuck', 'side', 'window'], y: [-1, 1.04], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.085, 2.11], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.13, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });   // (the rear door and quarter: the body's)
        R.push({ part: 'hood', x: [0.9, 2.085], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -1.6], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], CL = [0.14, 0.14, 0.15], AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DR = [0.26, 0.03, 0.03], SIL = [0.62, 0.63, 0.65];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const fx = (y) => 2.085 + (0.865 - y) / 0.25 * 0.025 + 0.007;   // (just in front of the lamp face at y)
        const rx = (y) => -2.095 + (y - 0.635) / 0.345 * 0.025 - 0.006;   // (just behind the tail panel at y)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the sills and the arches' tuck black (the cladding), the side glass from the D-pillar to the A-pillar, the
        //      windscreen and the tailgate's window glass; option A the D-pillars black (the roof floats) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.x > XA && at.x < XB ? CL : B;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.84 ? G : P;
            if (kind === 'r') return k === 4 ? G : B;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass (along the belt, under the roof's edge), the B- and C-pillars black (the
        //      C-pillar between the rear door's glass and the quarter window), the A-pillar's foot in paint ----
        const XQ = -0.95;
        LD.band([[XQ, 0], [0.84, 0], [0.84, 0.05], [XQ, 0.05]], B, null, 0.009);
        LD.band([[XQ, 0.92], [0.05, 0.92], [0.05, 0.975], [XQ, 0.975]], B, null, 0.009);
        LD.band([[-0.36, 0], [-0.24, 0], [-0.24, 0.975], [-0.36, 0.975]], B, null, 0.009);
        LD.band([[XQ, 0], [XQ + 0.05, 0], [XQ + 0.05, 0.975], [XQ, 0.975]], B, null, 0.009);
        LD.band([[0.1, 0.86], [0.84, 0.04], [0.84, 1], [0.05, 1]], P, null, 0.01);
        // ---- the roof's edges rounded (a bead in paint down to the cowl); the cowl's black scuttle panel ----
        for (const sd of [-1, 1]) {
          const path = [-0.92, 0.05, 0.88].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, 0.002], [-0.002, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.9, -0.78], [0.945, -0.82], [0.945, 0.82], [0.9, 0.78]], B, 0.006);
        // ---- the side: the black cladding along the sills between the arches, the shut lines, the repeaters, the fuel cap ----
        K.deli('crte', () => {}, () => LD.side([[-0.892, 0.4], [0.855, 0.4], [0.855, 0.42], [-0.892, 0.42]], D, null, 0.005));   // (a thin dark line along the sills)
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.84, -0.3, -1.12]) LD.side([[x - 0.006, 0.47], [x + 0.006, 0.47], [x + 0.006, 0.99], [x - 0.006, 0.99]], D, null, 0.005);
        for (const [xa, xb] of [[1.603, 2.11], [-2.095, -1.64]]) LD.side([[xa, 0.6], [xb, 0.6], [xb, 0.612], [xa, 0.612]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.12, 0.92, sd * 0.9, 0.13, 0.026, SIL, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.45 + Math.cos(i * Math.PI / 3) * 0.05, 0.86 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.45, 'w') + 0.003]), D, { host: 'body' }));
        // ---- the nose: the head lamps on the tall lamp face, the grille between them (parts of their own) ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.6;
          {   // (long lamps swept round the nose's corners, their inner ends lower)
            K.headLamp(fx(0.8), 0.8, z, 0.06, { shape: 'rect', w: 0.34, h: 0.08, ring: B, host: hz });
            K.rect(fx(0.84) + 0.002, 0.84, z - sd * 0.02, 0.3, 0.012, [0.93, 0.95, 1], { host: hz });   // (the day lamp's thin line over it)
          } } });
        K.deli('maska', () => {
          const x = (y) => 2.11 - (y - 0.619) * 0.0977, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the grille or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 13; i++) face(q(0.569 + i * 0.023, 0.569 + (i + 1) * 0.023, 0.5, -0.034), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.569, 0.49], [0.569, 0.84], [0.848, 0.85], [0.869, 0.49]].map(([y, z]) => [x(y) - 0.039, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            K.grille(fx(0.72) + 0.006, 0.72, 0, 0.84, 0.13, { slats: 3 });
            K.rect(fx(0.8) + 0.006, 0.8, 0, 0.84, 0.014, SIL);   // (the wide shallow grille between the lamps, a thin chrome bar along its top)
            K.rect(fx(0.72) + 0.006, 0.72, 0, 0.84, 0.13, [0.14, 0.14, 0.15], { dir: '-x', inner: true });   // (its back, seen when it lies face down)
          });
        });
        // ---- the front bumper: the intake, the plate, the silver skid plate under it; the fog lamps / indicators, the repeaters ----
        K.part('bumperF', () => {
          K.grille(2.128, 0.44, 0, 1.0, 0.16, { slats: 2 });
          K.rect(2.129, 0.55, 0, 0.36, 0.08, WH);
                    for (const sd of [-1, 1]) K.rect(2.129, 0.44, sd * 0.62, 0.16, 0.07, [0.85, 0.86, 0.88]);   // (the low lamps' lenses in the bumper's corners)
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.129, 0.5, sd * 0.62, 0.14, 0.035, AMB, { part: 'bumperF' });
          K.rect(1.75, 0.84, sd * (L.prop(1.75, 'w') + 0.003), 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.04, 0.3, 0, 0.13, 0.05, 1.5, 0, B, null, false, { part: 'bumperF' }); K.box(-2.06, 0.34, 0, 0.12, 0.05, 1.5, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.36, 0.26]) K.bar([0.94, L.topY(0.94, z - 0.26) + 0.012, z - 0.26], [0.89, L.topY(0.89, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black; B in paint) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.78, 1.04, sd * 0.97, { col: P, w: 0.12, h: 0.1, d: 0.15, crack: 1 }); });
        // ---- the roof: the sunroof's and scoop's mounts (stock: neither) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the boot lid's lip spoiler (a part of its own on the lid): a thin wedge on the lid's rear edge ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -2.07, W = 0.7, T = (x, z) => L.topY(x, z);
          const prof = (z) => [[X0 + 0.16, T(X0 + 0.16, z) + 0.002], [X0 + 0.02, T(X0 + 0.02, z) + 0.026], [X0 - 0.005, T(X0, z) + 0.022], [X0, T(X0, z) - 0.004]].map(([x, y]) => [x, y, z]);
          K.skin([-W, W].map(prof), P, P, P);
        }), { noCrush: true, noDent: true, hinge: [[-1.95, 1.0, -0.5], [-1.95, 1.0, 0.5]] });
        // ---- the tail: the lamps on the rear corners (parts of their own: the lit lens, its dark copy behind it, the amber), the tailgate's
        //      garnish between them; the number plate and the wiper on the tailgate (parts of their own) ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          { const y = 0.885, z = sd * 0.64;   // (wide on the corners, wrapping a little round the flanks)
            K.tailLamp(rx(y), y, z, 0.34, 0.12, { host: tp });
            K.rect(rx(y) + 0.003, y, z, 0.336, 0.116, DR, { dir: '-x', host: tp });
            K.rect(rx(y) - 0.002, y - 0.035, z - sd * 0.08, 0.12, 0.026, AMB, { dir: '-x', host: tp });
            K.rect(-1.98, y, sd * (L.prop(-1.98, 'w') + 0.003), 0.14, 0.09, RED, { dir: fz(sd), host: tp });
          } } });
        K.part('trunk', () => K.deli('svetlobni_pas', () => { K.rect(rx(0.9) - 0.002, 0.9, 0, 0.62, 0.022, RED, { dir: '-x' }); }));   // (the red light bar across the lid between the lamps)
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(rx(0.86), 0.86, 0, 0.58, 0.036, D, { dir: '-x' }); }));
        K.box(rx(0.76) - 0.004, 0.745, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        // ---- the rear bumper: the reflectors, the silver skid plate; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.124, 0.5, sd * 0.66, 0.14, 0.04, RED, { dir: '-x' });
          K.rect(-2.124, 0.42, 0, 0.9, 0.06, SIL, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.12, 0.36, -0.5, 0.032, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short whip on the roof's right rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.8, 0.4);
          K.box(-0.8, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-0.8, y0 + 0.012, 0.4], [-1.05, 1.53, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.08, -1.64, 0.82, 0.35], [-1.64, -0.892, 0.62, 0.25], [-0.892, 0.855, 0.82, 0.235], [0.855, 1.603, 0.62, 0.25], [1.603, 2.1, 0.8, 0.33]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.94, 1.0, -0.75], [0.94, 1.0, 0.75]);
        K.hinge('trunk', [-1.62, 1.03, -0.6], [-1.62, 1.03, 0.6]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.83, 0.5, sd * 0.89], [0.83, 0.96, sd * 0.89]);
        // ---- Visoki: a generic badge (a chrome hexagon, a dark field, a chevron) on the grille and the tailgate; the handles' grips; the
        //      bonnet's shut lines; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.036, 6, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.028, 6, D, sg, o);
            face([[x + sg * 0.002, y + 0.018, 0], [x + sg * 0.002, y - 0.013, -0.017], [x + sg * 0.002, y - 0.013, 0.017]], CH, [sg, 0, 0], o); };
          badge(fx(0.74) + 0.012, 0.74, 1, 'grille'); badge(rx(0.93) - 0.002, 0.93, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.12, 0.912, sd * 0.907, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) K.rect(-0.95, 0.92, sd * 0.9, 0.11, 0.026, SIL, { dir: fz(sd), host: 'body' });   // (the rear door's handle)
          for (const sd of [-1, 1]) LD.top([[0.9, sd * 0.8], [2.02, sd * 0.765], [2.02, sd * 0.772], [0.9, sd * 0.807]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.129, 0.55, 1, 'bumperF', 0.34, 0.08], [rx(0.76) - 0.01, 0.745, -1, 'plate', 0.32, 0.1]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.25, 1.12, -0.37, { inner: true, r: 0.12, lean: 0.25, hands: [0.3, 1.085, 0.15], feet: [0.66, 0.435, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and D-pillars' posts; the engine across the bay, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.34, 0.33], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.95, 0.352, 0.78], [0.75, 0.352, 0.78], [0.75, 0.352, -0.78], [-1.95, 0.352, -0.78]], CARP, IN);
          K.box(0.1, 0.35, 0, 1.0, 0.1, 0.26, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across; the binnacle over the two dials on the driver's side, the vents, the radio, the heater's knobs,
          // the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.88, 0.97], [0.62, 0.95], [0.51, 0.935], [0.47, 0.865], [0.5, 0.735], [0.68, 0.695], [0.84, 0.755]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.37;
          K.box(0.56, 0.97, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.48, 1.04, DZ - 0.17], [0.48, 1.04, DZ + 0.17], [0.64, 1.04, DZ + 0.17], [0.64, 1.04, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, yc = 0.925;
            K.discX(0.478, yc, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.476, yc, z, r, 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4745, yc + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4745, yc + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4745, yc + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4745, yc + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.474, yc - 0.004, z - 0.003], [0.474, yc + 0.004, z + 0.003], [0.474, yc + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.5, 0.735, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.468, 0.88, dz - 0.05], [0.468, 0.88, dz + 0.05], [0.468, 0.925, dz + 0.05], [0.468, 0.925, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.897, 0.911]) face([[0.466, y, dz - 0.048], [0.466, y, dz + 0.048], [0.466, y + 0.004, dz + 0.048], [0.466, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.468, 0.805, -0.1], [0.468, 0.805, 0.1], [0.468, 0.855, 0.1], [0.468, 0.855, -0.1]], BLK, BK, IN);
          face([[0.466, 0.822, -0.06], [0.466, 0.822, 0.03], [0.466, 0.84, 0.03], [0.466, 0.84, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.467, 0.831, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.47, 0.765, dz, 0.018, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.477, 0.915, sd * 0.66, 0.042, 6, PL3, -1, IN); K.discX(0.475, 0.915, sd * 0.66, 0.032, 6, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.488, 0.775, 0.2], [0.488, 0.775, 0.55], [0.478, 0.855, 0.55], [0.478, 0.855, 0.2]], PL2, BK, IN);
          face([[0.48, 0.835, 0.33], [0.48, 0.835, 0.41], [0.479, 0.843, 0.41], [0.479, 0.843, 0.33]], BLK, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [0.35, 1.085, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.53, 0.945, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, black bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = -0.2;
            K.box(x0, 0.455, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.535, z + s2 * 0.225, 0.46, 0.08, 0.05, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.605, z - 0.2], [x0 - 0.26, 0.605, z + 0.2], [x0 - 0.39, 1.215, z + 0.18], [x0 - 0.39, 1.215, z - 0.18]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.635, z + s2 * 0.22], [x0 - 0.31, 0.655, z + s2 * 0.22], [x0 - 0.41, 1.115, z + s2 * 0.21], [x0 - 0.33, 1.115, z + s2 * 0.21]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.38, 1.135, z - 0.11], [x0 - 0.38, 1.135, z + 0.11], [x0 - 0.4, 1.255, z + 0.1], [x0 - 0.4, 1.255, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.34, 1.165, z + sd * 0.18], [x0 + 0.08, 0.635, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the boot's cover
          K.box(-0.92, 0.435, 0, 0.44, 0.15, 1.2, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.13, 0.585, -0.6], [-1.13, 0.585, 0.6], [-1.25, 1.08, 0.59], [-1.25, 1.08, -0.59]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.24, 1.04, sd * 0.33 - 0.09], [-1.24, 1.04, sd * 0.33 + 0.09], [-1.26, 1.14, sd * 0.33 + 0.085], [-1.26, 1.14, sd * 0.33 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.3, 1.0, 0.76], [-1.3, 1.0, -0.76], [-1.6, 1.0, -0.74], [-1.6, 1.0, 0.74]], PL, IN);   // (the parcel shelf under the rear window)
          // the console: the gear lever (its gaiter, the knob), the hand brake; the pedals
          K.box(0.22, 0.455, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.24, 0.555, 0], [0.24, 0.595, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.24, 0.575, 0], [0.21, 0.735, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.208, 0.73, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.1, 0.405, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.02, 0.475, 0], [-0.23, 0.555, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.66, 0.435, DZ + dz - 0.03], [0.66, 0.435, DZ + dz + 0.03], [0.68, 0.515, DZ + dz + 0.03], [0.68, 0.515, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each front door, going with it): an insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.81, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.27, 0.815, z, 0.95, 0.34, PL, Object.assign({ dir }, oo));
            K.rect(0.22, 0.835, z - sd * 0.002, 0.72, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.19, 0.735, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.52, 0.895, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.49, 0.555, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and D-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.3, 0.99, sd * 0.82], [-0.3, 1.39, sd * 0.68], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.55, 0.99, sd * 0.8], [-1.0, 1.37, sd * 0.66], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.55, 0.42, 0, { l: 0.5, w: 0.75, h: 0.42 });
        K.box(1.55, 0.84, 0, 0.32, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.2, 0.58, 0.52, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.25, 0.72, -0.52], [1.25, 0.86, -0.52], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.3, 0.62, sd * 0.68, 0.11, 0.32, 0.11, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.08, 0.78, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off): the radiator's support panel, the radiator,
        //      the posts and the inner aprons, the crash bars front and rear, the rear panel ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.98, 0.47, 0, 1.56, 0.32, K.shade(P, 0.62), od('x'));
          K.box(2.02, 0.36, 0, 0.05, 0.44, 1.0, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.44, 0.52, 0.6, 0.68]) K.rect(2.0465, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.01, 0.48, sd * 0.77, 0.07, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.96, 0.47, sd * 0.8, 0.13, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.99, 0.47, sd * 0.48, 0.14, 0.09, ST, od('y')); }
          K.rect(2.0, 0.32, 0, 1.56, 0.05, ST, od('x'));
          K.box(2.085, 0.36, 0, 0.05, 0.11, 1.46, 0, ST, null, true, o);
          K.rect(-2.03, 0.48, 0, 1.56, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.09, 0.38, 0, 0.05, 0.11, 1.46, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl back over the dash ----
        { const A = [0.9, 1.01, 0], E = [0.62, 0.95, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [0.9, 1.01, sd * 0.3], C = [0.89, 0.98, sd * 0.82], D2 = [0.62, 0.95, sd * 0.82], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
