/* Prometno vozilo 'maral' (Promet Baltik, Rusija, Kavkaz in Srednja Azija, docs/promet-kav.md) — MARAL: hibridni liftback srednjega
   razreda s petimi vrati, 4.5 m, svetle barve (v Gruziji prvi po uvozu, pogost taksi v Tbilisiju in Erevanu); v prometu na progah regije,
   uporabnik ga ne izbere. Svoja oblika (ne kopija nobenega resnicnega vozila): streha z vrhom nad sprednjimi sedezi, zelo polozno
   vetrobransko steklo, dolgo zadnje steklo do visokega odrezanega repa s spojlerjem (vrata prtljaznika s steklom), nizek nos z ozkimi
   posevnimi zarometi in zaprto rezo, velik trapezni dovod v odbijacu, rdeci pas luci cez rep, pokrovi platisc. Mere v enotah 4.4 m,
   kit jih raztegne na 4.5 x 1.76 m (K.sx, K.sz). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'maral', name: 'MARAL', cat: 'mali', ord: 116, traffic: 'kav',
    colors: [0xf4f4f0, 0xc8ccd0, 0x9fb8d0, 0xdcd2bc],   // (bela, srebrna, svetlo modra, biserno bez; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Hibridni liftback (pogost taksi) v prometu Baltika, Rusije, Kavkaza in Srednje Azije.',
    phys: { mass: 1380, a: 1.33, b: 1.37, kI: 1.0, kw: 90, redline: 5200, idle: 0, gears: [3.2, 1.9, 1.3, 1.0, 0.8], final: 3.3, rw: 0.31, cDrag: 0.25, len: 4.5, wid: 1.76, steerMax: 0.58,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.45, kv: 2.1, rmin: 4.9 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 4, grip: 4, weight: 7, drift: 2 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.25, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.69, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.13, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.13, lz: 1, k: 'DR' }, { id: 'EL', g: 2, lx: -0.19, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.19, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P6E: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih)
    snd: { kind: 'i4', hz: 0.85, turbo: 0, loud: 0.45 },
    partNames: { trunk: 'tailgate', door2L: 'rear left door', door2R: 'rear right door', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial', grille: 'nose panel' },
    parts: { set: 'car', ht: 1.46, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.22, lz: -1, y: 0.9 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.22, lz: 1, y: 0.9 },
        // (the head lamps out of the lamp face's corners, the tail lamps out of the boot's rear corners; the plate on the boot lid (on: it
        // turns and goes with it); the wipers on the cowl; the aerial on the roof's right rear)
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: -0.68, f: 0.44 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: 0.68, f: 0.44 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.4, h: 0.08, lx: 0.99, lz: 0, y: 0.71 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: -0.7, f: 0.55 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.99, lz: 0.7, f: 0.55 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.45, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.43, lz: -0.05, f: 0.61 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.34, lz: 0.45, f: 1.0 },
      },
      over: { hood: { lx: 0.7, y: 0.9 }, trunk: { lx: -0.7, y: 1.12 }, doorL: { lx: 0.2, y: 0.9 }, doorR: { lx: 0.2, y: 0.9 },
        door2L: { lx: -0.22, y: 0.9 }, door2R: { lx: -0.22, y: 0.9 }, mirrorL: { lx: 0.37, y: 1.03 }, mirrorR: { lx: 0.37, y: 1.03 } },
    },
    look: {
      hi: true,
      budget: { inner: 1450 }, budgetHi: { inner: 1800 },   // (the last 50 of the inner block: the openings behind the lamps and the grille)
      body: { len: 4.4, wid: 1.7, door: [0.93, -0.05], bumpY: [0.58, 0.58],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.2, 0.8, 0.38, 0.6, 0.72, 0.615, 0.004, 'b', 0.1],           // the rear bumper's face (the cap)
          [-2.18, 0.825, 0.35, 0.62, 0.75, 0.635, 0.006, 'b', 0.1],           // its top: the tailgate's rear face from here (the lamps, the plate)
          [-2.165, 0.835, 0.32, 0.96, 0.75, 0.98, 0.01, 'b', 0.1],            // the tail's cut-off edge
          [-2.13, 0.84, 0.3, 1.0, 0.745, 1.02, 0.02, 'b', 0.1],               // the spoiler's lip
          [-2.08, 0.845, 0.27, 1.0, 0.74, 1.045, 0.03, 'gr', 0.09],           // the rear glass's foot under it
          [-1.602, 0.845, 0.22, 0.985, 0.7, 1.21, 0.035, 'gr', 0.09],         // on the rear arch's cut
          [-0.95, 0.85, 0.2, 0.975, 0.64, 1.43, 0.045, 'r', 0.11],            // the roof's rear edge: the C-pillar in paint from here
          [-0.78, 0.85, 0.2, 0.97, 0.65, 1.45, 0.045, 'r', 0.11],             // the C-pillar's front: the doors' glass from here
          [0.1, 0.85, 0.2, 0.955, 0.66, 1.465, 0.045, 'gf', 0.11],            // the windscreen's top (the roof's peak)
          [0.95, 0.85, 0.2, 0.94, 0.78, 0.94, 0.04, 'b', 0.11],               // its base (the cowl): the bonnet
          [2.06, 0.83, 0.22, 0.82, 0.73, 0.835, 0.02, 'b', 0.09],             // the bonnet's front edge
          [2.12, 0.815, 0.27, 0.8, 0.72, 0.815, 0.01, 'b', 0.1],              // the lamp face's top
          [2.165, 0.81, 0.31, 0.58, 0.72, 0.595, 0.004, 'b', 0.1],            // its foot: the front bumper's top
          [2.2, 0.795, 0.34, 0.56, 0.7, 0.575, 0.002, 'b', 0.1]],             // the bumper's face (the cap)
        // (yb + tuck = 0.31, the hubs' height, by both axles: the arches 0.95 / 1.67, -1.65 / -0.93)
        eye: { x: -0.3, y: 1.2, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 10, w: 0.19, seg: 32, segHi: 64, rim: [0.8, 0.81, 0.83], cap: [0.7, 0.71, 0.74], gap: 0.05 },   // (aero covers)
      regions: (std) => {
        const XD0 = 0.93, XB = -0.05, XD1 = -0.93, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.5, 1.2], y: [0.85, 1.25], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.31, 1.46], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.31, 1.46], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.12, 2.165], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.12, 2.165], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.67, 2.6], bands: ['tuck', 'side'], y: [-1, 0.58] }, { part: 'bumperF', x: [2.165, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.65], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.6, -2.18], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.165], bands: ['tuck', 'side', 'window'], y: [-1, 1.0], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.12, 2.165], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.21, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.46], side: s });   // (the rear quarters, the C-pillars)
        R.push({ part: 'hood', x: [0.95, 2.12], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -0.95], bands: ['window', 'edge', 'crown'], top: true });   // (the tailgate: its glass with it)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], CL = [0.16, 0.16, 0.17], AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DR = [0.26, 0.03, 0.03];
        const CH = K.chrome, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const fx = (y) => 2.12 + (0.815 - y) / 0.22 * 0.045 + 0.007;   // (just in front of the lamp face at y)
        const rx = (y) => -2.18 + (y - 0.635) / 0.345 * 0.015 - 0.006;   // (just behind the tailgate's rear face at y)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the sills' underside darker, the arches' tuck black; the C-pillar in paint, the doors' glass from it to the
        //      A-pillar, the windscreen and the rear window glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.x > XA && at.x < XB ? K.shade(P, 0.55) : B;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.93 ? G : P;
            if (kind === 'r') return k === 7 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames along the belt and under the roof's edge, the B-pillar black, the rear door's fixed quarter
        //      light behind a black divider, the C-pillar's edge, the A-pillar's foot in paint ----
        const XQ = -0.78;
        LD.band([[XQ, 0], [0.93, 0], [0.93, 0.05], [XQ, 0.05]], B, null, 0.009);
        LD.band([[XQ, 0.92], [0.1, 0.92], [0.1, 0.975], [-0.4, 0.975], [XQ, 1]], B, null, 0.009);
        LD.band([[-0.11, 0], [0.01, 0], [0.01, 0.975], [-0.11, 0.975]], B, null, 0.009);
        LD.band([[-0.6, 0], [-0.565, 0], [-0.565, 0.975], [-0.6, 0.975]], B, null, 0.009);
        LD.band([[XQ, 0], [-0.75, 0], [-0.75, 1], [XQ, 1]], B, null, 0.009);
        LD.band([[0.16, 0.86], [0.93, 0.04], [0.93, 1], [0.1, 1]], P, null, 0.01);
        // ---- the roof's edges rounded (a bead in paint to the cowl); the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-0.95, 0.1, 0.93].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.955, -0.76], [0.995, -0.8], [0.995, 0.8], [0.955, 0.76]], B, 0.006);
        // ---- the side: the crease along the shoulder, the dark rubbing strip between the arches, the shut lines, the fuel cap ----
        K.deli('crte', () => {}, () => LD.side([[-0.93, 0.5], [0.95, 0.5], [0.95, 0.54], [-0.93, 0.54]], CL, null, 0.006));
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[-2.15, 0.8], [2.1, 0.8], [2.1, 0.807], [-2.15, 0.807]], K.shade(P, 0.78), null, 0.004);
        for (const x of [0.93, -0.05, -0.93]) LD.side([[x - 0.006, 0.5], [x + 0.006, 0.5], [x + 0.006, 0.97], [x - 0.006, 0.97]], D, null, 0.005);
        for (const [xa, xb, y] of [[1.67, 2.165, 0.58], [-2.18, -1.65, 0.62]]) LD.side([[xa, y], [xb, y], [xb, y + 0.01], [xa, y + 0.01]], D, null, 0.005);
        const HX = [[0.06, 'door'], [-0.78, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.885, sd * HZ(x), 0.12, 0.026, B, { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.88 + Math.cos(i * Math.PI / 4) * 0.05, 0.86 + Math.sin(i * Math.PI / 4) * 0.05, L.prop(-1.88, 'w') + 0.003]), D, { host: 'body' }));
        // ---- the nose: rectangular head lamps (parts of their own) on the lamp face's corners, the slot grille between them with a
        //      bar in paint and a chrome trim over it ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.6, y = 0.735;
          K.headLamp(fx(y), y, z, 0.05, { shape: 'rect', w: 0.34, h: 0.07, ring: B, host: hz });
          K.rect(fx(y) + 0.003, y - 0.03, z, 0.3, 0.008, [0.95, 0.95, 0.92], { host: hz });
          K.rect(fx(y) + 0.002, y + 0.01, sd * 0.79, 0.03, 0.05, AMB, { host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 2.1648 - (y - 0.6) * 0.1991, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.549 + i * 0.0158, 0.549 + (i + 1) * 0.0158, 0.48, -0.012), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.549, 0.47], [0.549, 0.8], [0.798, 0.805], [0.819, 0.47]].map(([y, z]) => [x(y) - 0.017, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            face(q(0.615, 0.8, 0.4, 0.007), P, [1, 0, 0]); face(q(0.615, 0.8, 0.4, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.rect(fx(0.735) + 0.009, 0.735, 0, 0.62, 0.04, B);   // (the closed slot between the lamps)
            K.rect(fx(0.735) + 0.011, 0.735, 0, 0.6, 0.008, [0.7, 0.71, 0.74]);
          });
        });
        // ---- the front bumper: the plate, the low intake, the round fog lamps in black bezels ----
        K.part('bumperF', () => {
          K.grille(2.203, 0.42, 0, 0.92, 0.14, { slats: 3 });   // (the big trapezoid intake)
          K.rect(2.205, 0.43, 0, 0.36, 0.08, WH);
          for (const sd of [-1, 1]) { K.rect(2.203, 0.44, sd * 0.66, 0.1, 0.11, B); K.rect(2.205, 0.44, sd * 0.66, 0.07, 0.03, [0.9, 0.9, 0.86]); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.9, 0.72, sd * (L.prop(1.9, 'w') + 0.003), 0.055, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(2.12, 0.32, 0, 0.12, 0.04, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.13, 0.35, 0, 0.11, 0.04, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.36, 0.26]) K.bar([0.985, L.topY(0.985, z - 0.26) + 0.012, z - 0.26], [0.935, L.topY(0.935, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (in paint) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.82, 1.03, sd * 0.92, { col: P, w: 0.11, h: 0.09, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.deli('krilo', () => {});
        // ---- the high brake lamp on the parcel shelf behind the rear window ----
        K.rect(-2.137, 1.005, 0, 0.5, 0.016, RED, { dir: '-x', part: 'trunk' });
        // ---- the tail: wide lamps in the boot's rear corners (parts of their own: the lit lens, its dark copy behind, the amber and the
        //      reversing light), the garnish between them on the lid, the plate in its recess ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', y = 0.88, z = sd * 0.6;
          K.tailLamp(rx(y), y, z, 0.36, 0.11, { host: tp });
          K.rect(rx(y) + 0.003, y, z, 0.356, 0.106, DR, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y - 0.035, z - sd * 0.11, 0.11, 0.045, AMB, { dir: '-x', host: tp });
          K.rect(rx(y) - 0.002, y + 0.035, z - sd * 0.12, 0.09, 0.035, WH, { dir: '-x', host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => {
          K.rect(rx(0.9) - 0.001, 0.9, 0, 0.84, 0.03, RED, { dir: '-x' });
          K.rect(rx(0.82) - 0.002, 0.82, 0, 0.6, 0.01, CH, { dir: '-x' });
          K.rect(rx(0.72) - 0.0005, 0.72, 0, 0.42, 0.14, K.shade(P, 0.6), { dir: '-x' });
        }));
        K.box(rx(0.72) - 0.004, 0.72, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        // ---- the rear bumper: the reflectors; the exhaust under it ----
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-2.204, 0.47, sd * 0.6, 0.14, 0.035, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.12, 0.33, -0.45, 0.025, 0.16, { part: 'body' }));   // (hidden low under the bumper)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a whip on the roof's right rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.75, 0.4);
          K.box(-0.75, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-0.75, y0 + 0.012, 0.4], [-1.02, 1.66, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.15, -1.65, 0.78, 0.36], [-1.65, -0.93, 0.6, 0.22], [-0.93, 0.95, 0.8, 0.2], [0.95, 1.67, 0.6, 0.22], [1.67, 2.17, 0.78, 0.31]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.97, 0.945, -0.7], [0.97, 0.945, 0.7]);
        K.hinge('trunk', [-0.96, 1.43, -0.6], [-0.96, 1.43, 0.6]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.92], ['door2', -0.06]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.45, sd * 0.84], [x, 0.95, sd * 0.84]);
        // ---- Visoki: a generic badge (a chrome ring, a bar across) on the grille and the boot lid; the handles' grips; the bonnet's shut
        //      lines; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.034, 10, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 10, D, sg, o);
            K.rect(x + sg * 0.002, y, 0, 0.044, 0.008, CH, { dir: sg > 0 ? 'x' : '-x', host }); };
          badge(fx(0.735) + 0.015, 0.735, 1, 'grille'); badge(rx(0.78) - 0.002, 0.78, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.877, sd * (HZ(x) + 0.006), 0.1, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.98, sd * 0.76], [2.05, sd * 0.73], [2.05, sd * 0.737], [0.98, sd * 0.767]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.206, 0.43, 1, 'bumperF', 0.34, 0.08], [rx(0.72) - 0.01, 0.72, -1, 'plate', 0.32, 0.1]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.2, 1.15, -0.37, { inner: true, r: 0.12, lean: 0.25, hands: [0.36, 1.0, 0.15], feet: [0.72, 0.4, 0.11], suit: [0.3, 0.36, 0.46], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and C-pillars' posts; the engine across the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.24, 0.24, 0.25], SEAT = [0.36, 0.38, 0.42], SEAT2 = [0.2, 0.21, 0.24];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.6, 0.322, 0.76], [0.85, 0.322, 0.76], [0.85, 0.322, -0.76], [-1.6, 0.322, -0.76]], CARP, IN);
          K.box(0.15, 0.32, 0, 1.2, 0.09, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: a straight skin across, a square binnacle over three round dials, the vents, the radio, the glovebox's lid
          const prof = (z) => [[0.92, 0.95], [0.68, 0.905], [0.57, 0.88], [0.53, 0.8], [0.56, 0.665], [0.74, 0.625], [0.9, 0.685]].map(([x, y]) => [x, y, z]);
          K.skin([-0.78, -0.14, 0.14, 0.78].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.37;
          K.box(0.62, 0.89, DZ, 0.16, 0.06, 0.4, 0, PL, PL, true, IN);
          K.face([[0.54, 0.955, DZ - 0.2], [0.54, 0.955, DZ + 0.2], [0.7, 0.955, DZ + 0.2], [0.7, 0.955, DZ - 0.2]], PL, IN);
          for (const dz of [-0.12, 0, 0.12]) { const z = DZ + dz, r = dz ? 0.036 : 0.046, yc = 0.85;
            K.discX(0.538, yc, z, r + 0.007, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.536, yc, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 3; i++) { const a = Math.PI * (1.25 - i * 0.75), c = Math.cos(a), sn = Math.sin(a);
              face([[0.5345, yc + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.5345, yc + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.5345, yc + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.5345, yc + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.534, yc - 0.004, z - 0.003], [0.534, yc + 0.004, z + 0.003], [0.534, yc + r * 0.75, z + r * 0.4]], [0.95, 0.5, 0.1], BK, IN); }
          K.box(0.56, 0.665, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.528, 0.81, dz - 0.05], [0.528, 0.81, dz + 0.05], [0.528, 0.855, dz + 0.05], [0.528, 0.855, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.827, 0.841]) face([[0.526, y, dz - 0.048], [0.526, y, dz + 0.048], [0.526, y + 0.004, dz + 0.048], [0.526, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.528, 0.735, -0.1], [0.528, 0.735, 0.1], [0.528, 0.785, 0.1], [0.528, 0.785, -0.1]], BLK, BK, IN);
          face([[0.526, 0.742, -0.09], [0.526, 0.742, 0.09], [0.526, 0.782, 0.09], [0.526, 0.782, -0.09]], [0.35, 0.6, 0.8], BK, IN);   // (the screen: the hybrid's power flow)
          for (const dz of [-0.08, 0.06]) K.discX(0.527, 0.761, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.53, 0.695, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) face([[0.537, 0.82, sd * 0.6], [0.537, 0.82, sd * 0.72], [0.537, 0.87, sd * 0.72], [0.537, 0.87, sd * 0.6]], [0.03, 0.03, 0.035], BK, IN);
          face([[0.548, 0.705, 0.2], [0.548, 0.705, 0.55], [0.538, 0.785, 0.55], [0.538, 0.785, 0.2]], PL2, BK, IN);
          face([[0.54, 0.765, 0.33], [0.54, 0.765, 0.41], [0.539, 0.773, 0.41], [0.539, 0.773, 0.33]], BLK, BK, IN);
          // the steering wheel: a round rim, two spokes and a cross bar, the hub, the column
          { const C = [0.41, 1.015, DZ], ax = [0.6, -0.8], R = 0.19, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.59, 0.875, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey-blue cloth (the taxi's wipeable covers), a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = -0.15;
            K.box(x0, 0.42, z, 0.48, 0.12, 0.44, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.26, 0.56, z - 0.2], [x0 - 0.26, 0.56, z + 0.2], [x0 - 0.38, 1.12, z + 0.18], [x0 - 0.38, 1.12, z - 0.18]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.37, 1.14, z - 0.11], [x0 - 0.37, 1.14, z + 0.11], [x0 - 0.39, 1.25, z + 0.1], [x0 - 0.39, 1.25, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.1, z + sd * 0.18], [x0 + 0.08, 0.6, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          K.box(-0.98, 0.41, 0, 0.46, 0.14, 1.26, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.55, -0.63], [-1.2, 0.55, 0.63], [-1.32, 1.0, 0.62], [-1.32, 1.0, -0.62]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.32, 0.98, sd * 0.36 - 0.09], [-1.32, 0.98, sd * 0.36 + 0.09], [-1.34, 1.07, sd * 0.36 + 0.085], [-1.34, 1.07, sd * 0.36 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.36, 0.975, 0.76], [-1.36, 0.975, -0.76], [-2.0, 0.975, -0.76], [-2.0, 0.975, 0.76]], PL, IN);   // (the load cover to the tailgate)
          // the console: the gear lever (its gaiter, the knob), the hand brake; the pedals
          K.box(0.3, 0.41, 0, 0.32, 0.09, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.3, 0.5, 0], [0.3, 0.54, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.3, 0.52, 0], [0.27, 0.68, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.268, 0.675, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.05, 0.37, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.07, 0.44, 0], [-0.18, 0.52, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.72, 0.4, DZ + dz - 0.03], [0.72, 0.4, DZ + dz + 0.03], [0.74, 0.48, DZ + dz + 0.03], [0.74, 0.48, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the speaker in front
          for (const sd of [-1, 1]) for (const [h, x0, w] of [['door', 0.42, 0.9], ['door2', -0.5, 0.74]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.79, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(x0, 0.75, z, w, 0.34, PL, Object.assign({ dir }, oo));
            K.rect(x0 - 0.04, 0.775, z - sd * 0.002, w * 0.75, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(x0 - 0.06, 0.675, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(x0 + w * 0.32, 0.84, z - sd * 0.003, 0.08, 0.03, [0.6, 0.61, 0.64], Object.assign({ dir }, oo));
            if (h === 'door') K.rect(x0 + 0.28, 0.5, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and C-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.05, 0.97, sd * 0.82], [-0.05, 1.42, sd * 0.7], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.86, 0.97, sd * 0.82], [-0.92, 1.41, sd * 0.68], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.62, 0.4, 0, { l: 0.5, w: 0.72, h: 0.4 });
        K.box(1.62, 0.82, 0, 0.32, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.28, 0.55, 0.5, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.34, 0.68, -0.5], [1.34, 0.82, -0.5], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.36, 0.58, sd * 0.66, 0.11, 0.32, 0.11, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.14, 0.74, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once it hangs or is off): the radiator's support panel, the radiator, the
        //      posts and the inner aprons, the crash bars front and rear, the rear panel ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.04, 0.45, 0, 1.5, 0.3, K.shade(P, 0.62), od('x'));
          K.box(2.08, 0.35, 0, 0.05, 0.42, 0.96, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.42, 0.5, 0.58, 0.66]) K.rect(2.1065, y, 0, 0.92, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.07, 0.46, sd * 0.74, 0.07, 0.34, K.shade(P, 0.8), od('x'));
            K.rect(2.02, 0.45, sd * 0.77, 0.13, 0.34, K.shade(P, 0.55), od(fz(sd)));
            K.rect(2.05, 0.45, sd * 0.46, 0.14, 0.09, ST, od('y')); }
          K.rect(2.06, 0.31, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.15, 0.36, 0, 0.05, 0.11, 1.4, 0, ST, null, true, o);
          K.rect(-2.11, 0.46, 0, 1.5, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-2.17, 0.38, 0, 0.05, 0.11, 1.4, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [0.93, 0.975, 0], E = [0.66, 0.92, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [0.93, 0.975, sd * 0.3], C = [0.92, 0.95, sd * 0.8], D2 = [0.66, 0.92, sd * 0.8], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
