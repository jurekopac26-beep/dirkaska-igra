/* Prometno vozilo 'mungo' (Promet JAZ, docs/promet-jaz.md) — MUNGO: kompaktni hatchback s petimi vrati, 3.8 m, v prometu na progah
   Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: najbolj prodajani mestni hatchback regije (Indija, Indonezija:
   pod 4 m, visoka streha, kratek pokrov). Oblika lastna: veliki pusicasti zarometi, ki se zavijejo na blatnik, ozka maska med njimi,
   trapezna odprtina v odbijacu, pokoncne zadnje luci v D-stebricku z belim spodnjim delom, crna zascitna letev na vratih, poln
   C-stebricek v barvi. Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'mungo', name: 'MUNGO', cat: 'mali', ord: 121, traffic: 'jaz',
    colors: [0xc8302a, 0xc4c7cb, 0xe9e9e4, 0x5a8fc8],   // (rdeca, srebrna, bela, svetlo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktni hatchback s petimi vrati v prometu Južne in Jugovzhodne Azije.',
    phys: { mass: 900, a: 1.2, b: 1.25, kI: 1.05, kw: 61, redline: 6200, idle: 800, gears: [3.55, 1.9, 1.28, 0.95, 0.76], final: 4.1, rw: 0.3, cDrag: 0.33, len: 3.8, wid: 1.69, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.3 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 2, grip: 5, weight: 8, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.28, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.92, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.11, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.11, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.45, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.45, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.12, turbo: 0, loud: 0.68 },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'nose panel' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.5, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.42, h: 0.05, lx: -0.88, lz: 0, f: 0.98 },
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.1, r: 0.18, h: 0.08, lx: 0.98, lz: -0.66, f: 0.4 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.1, r: 0.18, h: 0.08, lx: 0.98, lz: 0.66, f: 0.4 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.32, h: 0.08, lx: 0.98, lz: 0, y: 0.71 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.98, lz: -0.79, f: 0.46 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.98, lz: 0.79, f: 0.46 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.38, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.94, lz: 0.2, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.48, lz: -0.05, f: 0.58 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.76, lz: 0, f: 1.0 },
      },
      over: { hood: { lx: 0.73, y: 0.88, h: 0.07 }, trunk: { lx: -0.95, y: 0.98 }, doorL: { lx: 0.16, y: 0.85 }, doorR: { lx: 0.16, y: 0.85 },
        mirrorL: { lx: 0.41, y: 1.0 }, mirrorR: { lx: 0.41, y: 1.0 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 3.8, wid: 1.69, door: [0.845, -0.22], bumpY: [0.58, 0.6],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.9, 0.79, 0.28, 0.58, 0.72, 0.595, 0.004, 'b', 0.04],        // the rear bumper's face (the cap)
          [-1.88, 0.81, 0.25, 0.6, 0.76, 0.615, 0.006, 'b', 0.06],             // its top: the tailgate's lower panel from here, the lamps beside it
          [-1.86, 0.815, 0.23, 0.93, 0.7, 0.95, 0.008, 'gr', 0.08],            // the rear window's foot (a sloped glass)
          [-1.62, 0.825, 0.21, 0.95, 0.6, 1.44, 0.04, 'r', 0.09],              // the roof's rear edge (the spoiler over it)
          [-1.5, 0.83, 0.2, 0.95, 0.63, 1.48, 0.045, 'r', 0.1],               // the C-pillar's front: the side glass from here
          [0.12, 0.845, 0.2, 0.9, 0.68, 1.5, 0.045, 'gf', 0.1],                // the windscreen's top
          [0.92, 0.845, 0.2, 0.88, 0.76, 0.93, 0.045, 'b', 0.1],               // its base (the cowl): the bonnet
          [1.8, 0.81, 0.22, 0.8, 0.7, 0.82, 0.015, 'b', 0.08],                 // the bonnet's front edge
          [1.85, 0.8, 0.25, 0.79, 0.69, 0.8, 0.01, 'b', 0.05],                 // the lamp face's top
          [1.88, 0.79, 0.26, 0.58, 0.67, 0.595, 0.006, 'b', 0.04],             // its foot: the front bumper's top
          [1.9, 0.77, 0.28, 0.56, 0.64, 0.575, 0.003, 'b', 0.03]],             // the bumper's face (the cap)
        // (yb + tuck = 0.3, the hubs' height, by both axles: the arches half circles, 0.845 / 1.555 and -1.605 / -0.895)
        eye: { x: -0.22, y: 1.25, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.175, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.34, 0.34, 0.36], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.845, XD1 = -0.22, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.5, 1.15], y: [0.7, 1.2], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.33, 1.5], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.85, 1.88], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.85, 1.88], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.555, 2.4], bands: ['tuck', 'side'], y: [-1, 0.58] }, { part: 'bumperF', x: [1.88, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.605], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperR', x: [-2.4, -1.88], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.88], bands: ['tuck', 'side', 'window'], y: [-1, 1.0], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.85, 1.88], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.9, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });   // (the rear doors and quarters: the body's)
        R.push({ part: 'hood', x: [0.92, 1.85], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.62], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const LENS = [0.84, 0.86, 0.9], fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // the tailgate's face (x at height y, between the bumper's top and the window's foot) and the lamp face's (the nose)
        const F = (y) => -1.88 + 0.02 * (y - 0.615) / 0.335, N = (y) => 1.88 - 0.03 * (y - 0.595) / 0.205;
        // ---- the shell: paint; the side glass, the C-pillar in paint (a full panel: no quarter window), the sills dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' corners)
            if (kind === 'gf') return at.x < 0.845 ? G : P;              // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the door glass; the C-pillar in paint)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the door glass, the B-pillar black, the rear door's glass ending in a kick-up before the
        //      painted C-pillar, the A-pillar in paint ----
        const XQ = -1.3;
        LD.band([[XQ, 0], [0.845, 0], [0.845, 0.05], [XQ, 0.05]], B, null, 0.009);                  // along the belt
        LD.band([[XQ, 0.93], [0.12, 0.93], [0.12, 0.975], [-0.9, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[-0.31, 0], [-0.19, 0], [-0.19, 0.975], [-0.31, 0.975]], B, null, 0.009);          // the B-pillar (split at the door's edge)
        LD.band([[XQ, 0], [-1.22, 0.16], [-1.22, 1], [XQ, 1]], B, null, 0.009);                    // the rear door glass's rear frame (its kick-up)
        LD.band([[-1.5, 0], [XQ, 0], [XQ, 1], [-1.5, 1]], P, null, 0.01);                          // the C-pillar's front strip (paint)
        LD.band([[0.165, 0.86], [0.845, 0.04], [0.845, 1], [0.12, 1]], P, null, 0.01);             // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges: a bead in paint along each crease and down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.6, 0.12, 0.88].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.02], [0.02, -0.004], [0.015, 0.015], [-0.004, 0.022], [-0.018, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.9, -0.7], [0.94, -0.74], [0.94, 0.74], [0.9, 0.7]], B, 0.006);
        // ---- the side: the black rubbing strip along both doors (the budget hatch's own), the shut lines, the handles, the repeaters,
        //      the fuel cap ----
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.006, y0 = 0.6, y1 = 0.645;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[-0.21, 0.83, sd < 0 ? 'doorL' : 'doorR'], [-0.88, -0.23, 'body']])
            face([[xa, y0, sd * W(xa)], [xb, y0, sd * W(xb)], [xb, y1, sd * W(xb)], [xa, y1, sd * W(xa)]], B, [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.845, -0.22, -0.895]) LD.side([[x - 0.006, 0.44], [x + 0.006, 0.44], [x + 0.006, 0.9], [x - 0.006, 0.9]], D, null, 0.005);
        LD.side([[-0.895, 0.44], [0.845, 0.44], [0.845, 0.452], [-0.895, 0.452]], D, null, 0.005);   // (the doors' bottom edges)
        for (const [xa, xb] of [[1.555, 1.9], [-1.9, -1.605]]) LD.side([[xa, 0.574], [xb, 0.574], [xb, 0.586], [xa, 0.586]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.08, 0.83, sd * (L.prop(-0.08, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(-0.78, 0.84, sd * (L.prop(-0.78, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: 'body' });   // (the rear doors' handles)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.33 + Math.cos(i * Math.PI / 4) * 0.055, 0.8 + Math.sin(i * Math.PI / 4) * 0.055, L.prop(-1.33, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        // ---- the nose: big swept-back head lamps over the lamp face's corners, wrapping onto the fenders (parts of their own), a slim
        //      grille between them ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.715, x = N(y) + 0.008, z = sd * 0.55;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;   // (the lens lying on the nose's lean; its outline low at the grille, swept up to the corner)
          const LP = [[-0.2, -0.045], [0.12, -0.075], [0.215, -0.02], [0.2, 0.065], [-0.19, 0.04]];   // (the lens: outwards, up)
          K.headLamp(x + 0.006, y, z, 0.11, { pts: LP, d: 0.03, lean: ln, ring: B, ringW: 0.014, ringD: 0.03, host: hz });
          K.discX(x + 0.011, y + 0.0, z - sd * 0.05, 0.05, 10, [0.72, 0.74, 0.78], 1, { host: hz });   // (the main reflector, a bulb in it)
          K.discX(x + 0.012, y + 0.0, z - sd * 0.05, 0.02, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(x + 0.0105 - ln * 0.02, y + 0.02, z + sd * 0.16, 0.08, 0.07, AMB, { host: hz });   // (the indicator in its outer end)
          const xs = 1.73, ws = L.prop(xs, 'w') + 0.005;   // (the wrap: the lens swept back along the fender)
          K.rect(xs, y + 0.01, sd * ws, 0.2, 0.1, LENS, { dir: fz(sd), host: hz });
          K.rect(xs - 0.02, y + 0.01, sd * (ws + 0.001), 0.06, 0.05, AMB, { dir: fz(sd), host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 1.8787 - (y - 0.61) * 0.1437, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.551 + i * 0.0148, 0.551 + (i + 1) * 0.0148, 0.47, -0.022), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.551, 0.46], [0.551, 0.78], [0.788, 0.79], [0.803, 0.46]].map(([y, z]) => [x(y) - 0.027, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            face(q(0.625, 0.785, 0.32, 0.007), P, [1, 0, 0]); face(q(0.625, 0.785, 0.32, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.grille(N(0.72) + 0.013, 0.72, 0, 0.6, 0.07, { slats: 2 });
          });
        });
        // ---- the front bumper: the trapezoid lower intake, the plate over it, the round fog lamps in black pods at its corners ----
        K.part('bumperF', () => {
          K.grille(1.903, 0.37, 0, 0.86, 0.13, { slats: 3 });
          K.rect(1.904, 0.505, 0, 0.32, 0.095, WH);
          for (const sd of [-1, 1]) { K.rect(1.902, 0.4, sd * 0.62, 0.16, 0.1, B); K.discX(1.904, 0.4, sd * 0.62, 0.036, 8, [0.9, 0.9, 0.86], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.5, 0.79, sd * (L.prop(1.5, 'w') + 0.004), 0.05, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.85, 0.25, 0, 0.1, 0.04, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-1.84, 0.25, 0, 0.1, 0.04, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: a V of two creases closing towards the grille (stock: no scoop; the garage's bonnet in their place) ----
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) LD.top([[0.98, sd * 0.42], [1.78, sd * 0.27], [1.78, sd * 0.282], [0.98, sd * 0.432]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.32, 0.24]) K.bar([0.96, L.topY(0.96, z - 0.25) + 0.012, z - 0.25], [0.9, L.topY(0.9, z + 0.25) + 0.012, z + 0.25], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.78, 0.98, sd * 0.9, { col: K.shade(P, 0.95), w: 0.11, h: 0.1, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the roof spoiler over the tailgate's window (the high brake lamp in its trailing face) ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.62, W = 0.56, f = 0.14, o = 0.04, k = 0.018, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.015], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.22, 0.22, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.008, 0, 0.24, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.5, 1.47, -0.48], [-1.5, 1.47, 0.48]] });
        // ---- the tail: tall lamps in the D-pillars beside the tailgate (parts of their own: the lit red over a white reverse lens, the
        //      amber between, the dark copy behind), the plate recess on the tailgate, the wiper on its glass ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.69, y = 0.82;
          K.tailLamp(F(y) + 0.016, y, z, 0.12, 0.24, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.116, 0.24, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.67) - 0.003, 0.67, z, 0.115, 0.07, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(0.725) - 0.003, 0.725, z, 0.115, 0.035, AMB, { dir: '-x', host: tp });
          for (const yy of [0.8, 0.88]) K.rect(F(yy) - 0.009, yy, z, 0.12, 0.007, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.7) - 0.003, 0.7, 0, 0.44, 0.16, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(0.9) - 0.004, 0.9, 0, 0.9, 0.025, D, { dir: '-x' }); }));
        K.box(F(0.7) - 0.006, 0.645, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.86, 0.97, 0], n ? [-1.859, 0.976, 0.3] : [-1.77, 1.2, 0.32], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the black lower valance; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.904, 0.48, sd * 0.6, 0.13, 0.035, RED, { dir: '-x' });
          K.rect(-1.904, 0.33, 0, 1.2, 0.06, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-1.92, 0.27, -0.42, 0.025, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short whip on the roof's rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.4, 0);
          K.box(-1.4, y0 - 0.004, 0, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.4, y0 + 0.012, 0], [-1.62, 1.6, 0], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.86, -1.605, 0.76, 0.25], [-1.605, -0.895, 0.56, 0.215], [-0.895, 0.845, 0.8, 0.205], [0.845, 1.555, 0.56, 0.215], [1.555, 1.87, 0.74, 0.25]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.95, 0.96, -0.65], [0.95, 0.96, 0.65]);
        K.hinge('trunk', [-1.63, 1.43, -0.55], [-1.63, 1.43, 0.55]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.83, 0.47, sd * 0.83], [0.83, 0.88, sd * 0.83]);
        // ---- Visoki: a generic badge, the grille's thin bright bar, the handles' grips, the shut lines, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.03, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.022, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.014, -0.012], [x + sg * 0.002, y + 0.014, 0], [x + sg * 0.002, y - 0.014, 0.012]], CH, [sg, 0, 0], o); };
          badge(N(0.72) + 0.017, 0.72, 1, 'grille'); badge(F(0.84) - 0.007, 0.84, -1, 'trunk');
          K.rect(N(0.758) + 0.015, 0.758, 0, 0.62, 0.008, CH, { host: 'grille' });
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.08, 0.821, sd * (L.prop(-0.08, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[0.96, sd * 0.75], [1.79, sd * 0.68], [1.79, sd * 0.687], [0.96, sd * 0.757]], D, 0.004);   // (the bonnet's shut lines)
          K.rect(F(0.625) - 0.004, 0.625, 0, 1.2, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.9035, 0.505, 1, 'bumperF', 0.32, 0.095], [F(0.7) - 0.009, 0.7, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is KOLIBRI's, moved DX forward and DY up (the tall hatch's upright seating)
        const DX = 0.05, DY = 0.05, FL = 0.23;
        if (K.hi) K.driver(-0.27 + DX, 1.1 + DY, -0.36, { inner: true, r: 0.12, lean: 0.2, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.11], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.33, 0.3], SEAT2 = [0.16, 0.15, 0.14];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-1.8, FL, 0.74], [0.8, FL, 0.74], [0.8, FL, -0.74], [-1.8, FL, -0.74]], CARP, IN);
          K.box(0.15, FL - 0.002, 0, 1.1, 0.11, 0.24, 0, CARP, CARP, true, IN);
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
          // the rear bench (three places), the parcel shelf over the boot
          K.box(X(-1.0), FL, 0, 0.42, Y(0.3) - FL, 1.2, 0, SEAT2, SEAT2, true, IN);
          K.box(X(-1.0), Y(0.3), 0, 0.42, 0.14, 1.26, 0, SEAT2, SEAT, true, IN);
          K.plate([[X(-1.2), Y(0.44), -0.64], [X(-1.2), Y(0.44), 0.64], [X(-1.29), Y(0.94), 0.62], [X(-1.29), Y(0.94), -0.62]], 0.08, SEAT, IN);
          for (const zz of [-0.4, 0.4]) K.plate([[X(-1.28), Y(0.9), zz - 0.09], [X(-1.28), Y(0.9), zz + 0.09], [X(-1.3), Y(0.99), zz + 0.085], [X(-1.3), Y(0.99), zz - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.27, 0.97, 0.74], [-1.27, 0.97, -0.74], [-1.8, 0.94, -0.72], [-1.8, 0.94, 0.72]], PL, IN);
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
            K.rect(0.31, 0.76, z, 0.95, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.27, 0.78, z - sd * 0.002, 0.72, 0.11, SEAT, Object.assign({ dir }, oo));
            K.box(0.24, 0.68, z - sd * 0.03, 0.48, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.56, 0.84, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.55, 0.5, z - sd * 0.003, 0.16, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.25, 0.92, sd * 0.79], [-0.25, 1.46, sd * 0.64], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.5, 0.95, sd * 0.79], [-1.56, 1.42, sd * 0.58], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.42, 0.36, 0, { l: 0.45, w: 0.62, h: 0.38 });
        K.box(1.42, 0.74, 0, 0.32, 0.05, 0.44, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.16, 0.5, 0.52, 0.2, 0.17, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.18, 0.6, -0.52], [1.18, 0.75, -0.52], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.2, 0.5, sd * 0.63, 0.1, 0.28, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.08, 0.7, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.76, 0.48, 0, 1.4, 0.34, K.shade(P, 0.62), od('x'));
          K.box(1.8, 0.32, 0, 0.05, 0.42, 0.94, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.4, 0.5, 0.6, 0.7]) K.rect(1.8265, y, 0, 0.9, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.786, 0.5, sd * 0.71, 0.07, 0.34, K.shade(P, 0.8), od('x'));
            K.rect(1.74, 0.48, sd * 0.75, 0.13, 0.34, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.77, 0.48, sd * 0.43, 0.14, 0.09, ST, od('y')); }
          K.rect(1.785, 0.3, 0, 1.4, 0.05, ST, od('x'));
          K.box(1.865, 0.34, 0, 0.05, 0.1, 1.36, 0, ST, null, true, o);
          K.rect(-1.8, 0.44, 0, 1.4, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-1.865, 0.34, 0, 0.05, 0.1, 1.36, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [0.9, 0.975, 0], E = [0.6, 0.935, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.9, 0.975, sd * 0.3], C = [0.89, 0.935, sd * 0.76], D = [0.6, 0.92, sd * 0.76], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
