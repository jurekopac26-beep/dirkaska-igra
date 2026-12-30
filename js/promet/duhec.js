/* Prometno vozilo 'duhec' (Promet JAZ, docs/promet-jaz.md) — DUHEC: mikro hatchback s petimi vrati, 3.5 m, v prometu na progah Juzne
   in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: najcenejsi mestni avtomobili voznega parka (Indija, Sri Lanka: pod 3.6 m,
   1.6 m siroko, visoka streha, 0.8-1.0 l trivaljnik ~50 kW spredaj, prednji pogon, kolesa 13-14 col). Oblika lastna: visoka pokoncna
   karoserija s kratkim pokrovom, strmo vetrobransko steklo, pokoncna zadnja vrata, sirok C-stebricek v barvi, podolgovati zarometi ob ozki
   maski, pokoncne zadnje luci v vogalih. Brez znamk, napisov in logotipov. Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'duhec', name: 'DUHEC', cat: 'mali', ord: 131, traffic: 'jaz',
    colors: [0xe8e8e3, 0xc2c5c9, 0xd04a32, 0xe0b040, 0x6fa4d8],   // (bela, srebrna, rdeca, rumena, svetlo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Mikro hatchback s petimi vrati v prometu Južne in Jugovzhodne Azije.',
    // (a 0.8-1.0 l three's ~50 kW driving the front wheels; ~850 kg)
    phys: { mass: 850, a: 1.15, b: 1.25, kI: 1.05, kw: 50, redline: 6000, idle: 850, gears: [3.5, 1.9, 1.25, 0.92, 0.75], final: 4.3, rw: 0.28, cDrag: 0.34, len: 3.5, wid: 1.6, steerMax: 0.63,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.2 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (MUNGO's: the FF layer)
    stats: { power: 1, grip: 5, weight: 9, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.27, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.95, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.11, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.11, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.48, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.48, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i3', hz: 1.15, turbo: 0, loud: 0.64 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.56, y0: 0.22, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.1, r: 0.16, h: 0.08, lx: 0.95, lz: -0.68, f: 0.39 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.1, r: 0.16, h: 0.08, lx: 0.95, lz: 0.68, f: 0.39 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: -0.98, lz: -0.8, f: 0.43 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: -0.98, lz: 0.8, f: 0.43 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.252, h: 0.05, lx: 0.985, lz: 0, y: 0.74 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.15, h: 0.02, lx: 1.002, lz: 0, y: 0.48 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.39, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.96, lz: 0.2, f: 0.68, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.47, lz: -0.05, f: 0.55 },
      },
      over: { hood: { lx: 0.71, y: 0.9, h: 0.07 }, trunk: { lx: -0.97, y: 1.0 }, doorL: { lx: 0.18, y: 0.85 }, doorR: { lx: 0.18, y: 0.85 },
        mirrorL: { lx: 0.43, y: 0.98 }, mirrorR: { lx: 0.43, y: 0.98 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 3.5, wid: 1.6, door: [0.82, -0.2], bumpY: [0.6, 0.6],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.75, 0.74, 0.28, 0.56, 0.68, 0.575, 0.004, 'b', 0.02],        // the rear bumper's face (the cap)
          [-1.73, 0.77, 0.25, 0.6, 0.72, 0.615, 0.006, 'b', 0.03],             // its top: the tailgate's lower panel from here, the lamps in it
          [-1.71, 0.775, 0.24, 0.92, 0.7, 0.94, 0.008, 'gr', 0.04],            // the rear window's foot (near upright)
          [-1.62, 0.78, 0.23, 0.92, 0.64, 1.5, 0.035, 'r', 0.05],              // the roof's rear edge
          [-1.5, 0.785, 0.22, 0.92, 0.66, 1.55, 0.04, 'r', 0.06],              // the C-pillar's back: the side glass from here
          [0.1, 0.79, 0.22, 0.9, 0.68, 1.56, 0.04, 'gf', 0.06],                // the windscreen's top
          [0.85, 0.79, 0.22, 0.88, 0.74, 0.96, 0.04, 'b', 0.06],               // its base (the cowl): the short bonnet
          [1.6, 0.77, 0.24, 0.8, 0.68, 0.84, 0.015, 'b', 0.05],                // the bonnet's front edge: the lamp face from here
          [1.66, 0.76, 0.25, 0.62, 0.66, 0.64, 0.008, 'b', 0.04],              // its foot: the front bumper's top
          [1.75, 0.73, 0.28, 0.58, 0.62, 0.6, 0.004, 'b', 0.02]],              // the bumper's face (the cap)
        // (yb + tuck = 0.28, the hubs' height, by both axles: the arches half circles round 1.15 and -1.25)
        eye: { x: -0.08, y: 1.2, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 4, w: 0.16, seg: 32, segHi: 64, rim: [0.72, 0.73, 0.76], cap: [0.3, 0.3, 0.32], gap: 0.05 },
      regions: (std) => {
        const XD0 = 0.82, XD1 = -0.2, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.6, 0.95], y: [0.8, 1.2], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.32, 1.56], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.6, 1.66], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.6, 1.66], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.48, 1.8], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperF', x: [1.66, 1.8], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-1.8, -1.58], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperR', x: [-1.8, -1.735], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.66], bands: ['tuck', 'side', 'window'], y: [-1, 1.0], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.58, 1.64], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.75, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.6], side: s });   // (the rear doors and the quarters: the body's)
        R.push({ part: 'hood', x: [0.85, 1.62], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-1.8, -1.63], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // the tailgate's lower face (x at height y, between the bumper's top and the window's foot) and the lamp face's (the nose)
        const F = (y) => -1.73 + 0.02 * (y - 0.615) / 0.325, N = (y) => 1.66 - 0.06 * (y - 0.64) / 0.2;
        // ---- the shell: paint; the side glass in one band from the C-pillar to the A-pillar (the pillars painted over it) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) return kind === 'gf' || k === 4 ? G : P;   // (the side glass: the rear door's and the quarter's, the front door's)
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [10, 30], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black seals along the belt and the roof's edge, the pillars (B black, C wide in paint, A in paint), as flat
        //      faces just off the window band (v: 0 at the belt, 1 at the roof's edge; each face inside one loft segment, so on its plane) ----
        const XC = -1.5, GV = (x, v, sd) => { const yb = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt'), w = L.prop(x, 'w'), wt = L.prop(x, 'wt');
          return [x, yb + v * (yt - yb), sd * (w + v * (wt - w) + 0.006)]; };
        const pane = (pts, col, dr) => { for (const sd of [-1, 1]) face(pts.map(([x, v]) => GV(x, v, sd)), col, [0, 0.1, sd], { part: dr ? (sd < 0 ? 'doorL' : 'doorR') : 'body' }); };
        for (const [xa, xb, dr] of [[XC, -0.2], [-0.2, 0.1, 1], [0.1, 0.8, 1]]) pane([[xa, 0], [xb, 0], [xb, 0.04], [xa, 0.04]], B, dr);   // the belt's seal (the front door's with it)
        for (const [xa, xb, dr] of [[XC, -0.2], [-0.2, 0.1, 1]]) pane([[xa, 0.95], [xb, 0.95], [xb, 1], [xa, 1]], B, dr);   // the roof's seal
        pane([[-0.26, 0], [-0.14, 0], [-0.14, 0.95], [-0.26, 0.95]], B);                    // the B-pillar (black, the doors' frames meeting)
        pane([[-1.0, 0.04], [-0.98, 0.04], [-0.98, 0.95], [-1.0, 0.95]], B);                // the rear door's frame behind its glass
        pane([[XC, 0], [-1.06, 0], [-1.22, 1], [XC, 1]], P);                                // the C-pillar (wide, in paint, the quarter glass under it)
        pane([[0.12, 0.95], [0.7, 0.05], [0.84, 0.05], [0.84, 1], [0.1, 1]], P);            // the A-pillar (over the glass's edge)
        // ---- the roof's edges: a gutter in paint along each crease, down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.55, 0.1, 0.84].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.016], [0.016, 0.006], [-0.012, 0.012]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.83, -0.66], [0.87, -0.7], [0.87, 0.7], [0.83, 0.66]], B, 0.006);
        // ---- the side: a crease along the whole side, the shut lines, the handles, the repeaters, the fuel cap ----
        const YC = 0.7;
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.005;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[0.84, 1.55, 'body'], [-0.18, 0.8, sd < 0 ? 'doorL' : 'doorR'], [-1.68, -0.22, 'body']])
            face([[xa, YC, sd * W(xa)], [xb, YC, sd * W(xb)], [xb, YC + 0.014, sd * W(xb)], [xa, YC + 0.014, sd * W(xa)]], K.shade(P, 0.78), [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const [x, y0] of [[-0.2, 0.34], [0.82, 0.56], [-0.99, 0.64]]) LD.side([[x - 0.005, y0], [x + 0.005, y0], [x + 0.005, 0.9], [x - 0.005, 0.9]], D, null, 0.005);
        LD.side([[-0.98, 0.34], [-0.2, 0.34], [-0.2, 0.35], [-0.98, 0.35]], D, null, 0.005);   // (the rear door's bottom edge)
        LD.side([[1.5, 0.588], [1.58, 0.588], [1.58, 0.598], [1.5, 0.598]], D, null, 0.005);    // (the front bumper's joint)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, host] of [[-0.06, sd < 0 ? 'doorL' : 'doorR'], [-0.86, 'body']])
          K.rect(x, 0.8, sd * (L.prop(x, 'w') + 0.004), 0.12, 0.028, B, { dir: fz(sd), host }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.3 + Math.cos(i * Math.PI / 4) * 0.055, 0.8 + Math.sin(i * Math.PI / 4) * 0.055, L.prop(-1.3, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        K.deli('streha', () => {});
        // ---- the nose: long lamps in its corners (parts of their own), the narrow grille between them under the bonnet's edge ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; drawn only once a part hangs loose or is off)
        { const HOLE = { part: 'body', inner: true, sub: 'hole' }, x = (y) => 1.66 - (y - 0.64) * 0.3;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.59 + i * 0.0264, 0.59 + (i + 1) * 0.0264, 0.35, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.59, 0.34], [0.59, 0.73], [0.828, 0.74], [0.828, 0.34]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.74, x = N(y) + 0.006, z = sd * 0.54;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;
          K.headLamp(x + 0.004, y, z, 0.1, { pts: [[-0.17, -0.05], [0.12, -0.06], [0.16, 0.06], [-0.15, 0.06]], d: 0.03, lean: ln, ring: B, ringW: 0.012, ringD: 0.03, host: hz });
          K.discX(x + 0.01, y + 0.005, z + sd * 0.04, 0.045, 8, [0.72, 0.74, 0.78], 1, { host: hz });   // (the main reflector)
          K.rect(x + 0.006, y, z - sd * 0.12, 0.05, 0.06, AMB, { host: hz }); } });   // (the indicator on its inner side)
        K.deli('maska', () => K.part('grille', () => K.grille(N(0.74) + 0.004, 0.74, 0, 0.6, 0.08, { slats: 2, frame: K.shade(P, 0.9) })));
        K.rect(N(0.74) + 0.0046, 0.74, 0, 0.576, 0.074, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: the slot under the plate, the plate, the fog lamps' black housings ----
        K.part('bumperF', () => {
          K.grille(1.753, 0.36, 0, 0.7, 0.1, { slats: 2 });
          K.rect(1.754, 0.48, 0, 0.3, 0.09, WH, { part: 'plateF' }); K.rect(1.753, 0.48, 0, 0.3, 0.09, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) K.rect(1.752, 0.4, sd * 0.5, 0.12, 0.07, B);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.3, 0.72, sd * (L.prop(1.3, 'w') + 0.004), 0.045, 0.02, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => {});
        // ---- the bonnet: a shade line along its edge ----
        K.part('hood', () => K.deli('hauba', () => { LD.top([[1.5, -0.6], [1.52, -0.6], [1.52, 0.6], [1.5, 0.6]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.3, 0.25]) K.bar([0.86, L.topY(0.86, z - 0.25) + 0.012, z - 0.25], [0.79, L.topY(0.79, z + 0.25) + 0.03, z + 0.25], 0.009, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.76, 0.98, sd * 0.82, { col: B, w: 0.12, h: 0.13, d: 0.1, crack: 1 }); });
        K.part('body', () => { K.deli('stresna_zajemalka', () => {}); });
        // ---- the tail: upright lamps in the tailgate's corners (parts of their own: the lit red over a white reverse lens, the amber between,
        //      the dark copy behind), the plate recess and the handle, the wiper on the glass, the high brake lamp over it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.62, y = 0.8;
          K.tailLamp(F(y) + 0.014, y, z, 0.11, 0.26, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.106, 0.26, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.7) - 0.003, 0.7, z, 0.105, 0.06, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(0.75) - 0.003, 0.75, z, 0.105, 0.035, AMB, { dir: '-x', host: tp });
          K.rect(F(0.86) - 0.009, 0.86, z, 0.11, 0.006, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.76) - 0.003, 0.76, 0, 0.4, 0.15, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(0.86) - 0.004, 0.86, 0, 0.14, 0.03, B, { dir: '-x' });
          K.rect(-1.625, 1.47, 0, 0.26, 0.024, RED, { dir: '-x' }); }));
        K.box(F(0.75) - 0.006, 0.695, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.708, 1.0, -0.24], n ? [-1.707, 1.006, 0.04] : [-1.67, 1.3, 0.06], 0.009, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, a black strip; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.754, 0.46, sd * 0.56, 0.12, 0.03, RED, { dir: '-x' });
          K.rect(-1.754, 0.36, 0, 0.9, 0.05, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-1.68, 0.26, -0.45, 0.022, 0.12, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.7, -1.56, 0.7, 0.27], [-1.56, -0.94, 0.5, 0.25], [-0.94, 0.84, 0.72, 0.23], [0.84, 1.46, 0.5, 0.25], [1.46, 1.7, 0.66, 0.27]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.86, 0.95, -0.6], [0.86, 0.95, 0.6]);
        K.hinge('trunk', [-1.62, 1.5, -0.5], [-1.62, 1.5, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.8, 0.55, sd * 0.78], [0.8, 0.8, sd * 0.78]);
        // ---- Visoki: a generic badge, the shut lines, the handles' grips, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.026, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.019, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.012, -0.01], [x + sg * 0.002, y + 0.012, 0], [x + sg * 0.002, y - 0.012, 0.01]], CH, [sg, 0, 0], o); };
          badge(N(0.74) + 0.012, 0.74, 1, 'body'); badge(F(0.9) - 0.007, 0.9, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) for (const [x, host] of [[-0.06, sd < 0 ? 'doorL' : 'doorR'], [-0.86, 'body']])
            K.box(x, 0.792, sd * (L.prop(x, 'w') + 0.011), 0.1, 0.014, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host });
          LD.top([[0.865, -0.66], [0.865, 0.66], [0.872, 0.66], [0.872, -0.66]], D, 0.004);   // (the bonnet's shut line)
          K.rect(F(0.64) - 0.004, 0.64, 0, 1.1, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.7545, 0.48, 1, 'plateF', 0.3, 0.09], [F(0.75) - 0.009, 0.75, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is LORI's set behind the bonnet: its dash DX forward and DY up, the front seats SX, one bench behind
        const DX = 0.05, DY = 0, SX = 0.12, FL = 0.28;
        if (K.hi) K.driver(-0.27 + SX, 1.1 + DY, -0.35, { inner: true, r: 0.12, lean: 0.15, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.12], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.33, 0.3], SEAT2 = [0.15, 0.15, 0.17];
          const BLK = [0.04, 0.04, 0.045], CARP = [0.075, 0.075, 0.08], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-1.65, FL, 0.72], [0.82, FL, 0.72], [0.82, FL, -0.72], [-1.65, FL, -0.72]], CARP, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [X(x), Y(y), z]);
          K.skin([-0.74, -0.14, 0.14, 0.74].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.35;
          K.box(X(0.5), Y(0.835), DZ, 0.16, 0.07, 0.3, 0, PL, PL, true, IN);
          for (const dz of [-0.06, 0.06]) { const z = DZ + dz, r = 0.044, y0 = Y(0.79);   // (two round dials, their needles)
            K.discX(X(0.418), y0, z, r + 0.007, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(X(0.416), y0, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xt = X(0.4145);
              face([[xt, y0 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xt, y0 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xt, y0 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xt, y0 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[X(0.414), y0 - 0.004, z - 0.003], [X(0.414), y0 + 0.004, z + 0.003], [X(0.414), y0 + 0.033, z + (dz < 0 ? 0.02 : -0.013)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(X(0.44), Y(0.6), 0, 0.06, 0.2, 0.24, 0, PL2, PL2, true, IN);
          face([[X(0.408), Y(0.67), -0.09], [X(0.408), Y(0.67), 0.09], [X(0.408), Y(0.72), 0.09], [X(0.408), Y(0.72), -0.09]], BLK, BK, IN);   // (the radio, its display)
          face([[X(0.406), Y(0.687), -0.055], [X(0.406), Y(0.687), 0.03], [X(0.406), Y(0.705), 0.03], [X(0.406), Y(0.705), -0.055]], [0.3, 0.75, 0.95], BK, IN);
          for (const dz of [-0.06, 0.06]) K.discX(X(0.41), Y(0.63), dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), sd * 0.6, 0.036, 8, PL3, -1, IN); K.discX(X(0.415), Y(0.78), sd * 0.6, 0.027, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[X(0.428), Y(0.64), 0.18], [X(0.428), Y(0.64), 0.5], [X(0.418), Y(0.72), 0.5], [X(0.418), Y(0.72), 0.18]], PL2, BK, IN);
          { const C = [X(0.29), Y(0.93), DZ], ax = [0.62, -0.78], R = 0.18, rr = 0.016, e2 = [-ax[1], ax[0]];   // (the wheel: rim, three spokes, the hub, the column)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: beige cloth, dark bolsters, the head rests apart; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.22 + SX;
            K.box(x0, FL, z, 0.4, Y(0.32) - FL, 0.34, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.44, 0.11, 0.42, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.24, Y(0.43), z - 0.19], [x0 - 0.24, Y(0.43), z + 0.19], [x0 - 0.3, Y(0.98), z + 0.17], [x0 - 0.3, Y(0.98), z - 0.17]], 0.08, SEAT, IN);
            K.plate([[x0 - 0.29, Y(1.02), z - 0.1], [x0 - 0.29, Y(1.02), z + 0.1], [x0 - 0.31, Y(1.14), z + 0.09], [x0 - 0.31, Y(1.14), z - 0.09]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.27, Y(0.95), z + sd * 0.16], [x0 + 0.08, Y(0.48), z - sd * 0.11], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.1 + SX, FL, 0, 0.4, 0.2, 0.22, 0, PL2, PL, true, IN);   // (the console between the seats)
          // the rear bench for three, its back under the quarter glass, the head rests on it
          { const xc = -0.95, yb = 0.3, hb = 0.52, xb = xc - 0.2, w = 1.3;
            K.box(xc, FL, 0, 0.44, Y(yb) - FL, w - 0.06, 0, SEAT2, SEAT2, true, IN);
            K.box(xc, Y(yb), 0, 0.44, 0.12, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[xb, Y(yb + 0.12), -w / 2 + 0.02], [xb, Y(yb + 0.12), w / 2 - 0.02], [xb - 0.1, Y(yb + 0.12 + hb), w / 2 - 0.04], [xb - 0.1, Y(yb + 0.12 + hb), -w / 2 + 0.04]], 0.08, SEAT, IN);
            for (const z of [-0.42, 0.42]) K.box(xb - 0.11, Y(yb + 0.12 + hb), z, 0.07, 0.11, 0.2, 0, SEAT2, SEAT2, true, IN); }
          // the gear lever on the floor, the hand brake; the pedals
          K.bar([-0.02 + SX + 0.22, FL + 0.2, 0], [0.1 + SX, FL + 0.38, 0.02], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.1 + SX, FL + 0.38, 0.02, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([SX - 0.1, FL + 0.2, 0], [-0.3 + SX, FL + 0.28, 0], 0.013, PL3, inn());
          for (const dz of [-0.09, 0, 0.09]) face([[X(0.6), Y(0.3) - 0.04, DZ + dz - 0.028], [X(0.6), Y(0.3) - 0.04, DZ + dz + 0.028], [X(0.62), Y(0.38) - 0.04, DZ + dz + 0.028], [X(0.62), Y(0.38) - 0.04, DZ + dz - 0.028]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (the front ones inside each door, going with it; the rear ones on the body)
          for (const sd of [-1, 1]) for (const [xc, w, host] of [[0.3, 0.8, sd < 0 ? 'doorL' : 'doorR'], [-0.6, 0.66, 'body']]) { const z = sd * 0.76, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 0.66, z, w, 0.4, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 0.74, z - sd * 0.002, w * 0.74, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xc - 0.07, 0.6, z - sd * 0.03, w * 0.48, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + w * 0.3, 0.8, z - sd * 0.003, 0.08, 0.028, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.2, 0.92, sd * 0.77], [-0.2, 1.5, sd * 0.64], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.42, 0.92, sd * 0.77], [-1.46, 1.48, sd * 0.63], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        // the engine under the bonnet (a 0.8-1.0 l three, across), the radiator behind the grille
        K.engine(1.2, 0.48, 0, { l: 0.42, w: 0.5, h: 0.34 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.4, 0.62, 0.45, 0.18, 0.16, 0.13, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.0, 0.7, -0.45], [1.0, 0.82, -0.45], 0.08, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(1.45, 0.72, -0.25, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.6, 0.42, 0, 1.3, 0.26, K.shade(P, 0.62), od('x'));
          K.box(1.56, 0.47, 0, 0.05, 0.3, 0.86, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.52, 0.6, 0.68]) K.rect(1.5865, y, 0, 0.82, 0.014, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(1.58, 0.42, sd * 0.68, 0.12, 0.26, K.shade(P, 0.55), od(fz(sd)));
          K.box(1.68, 0.36, 0, 0.05, 0.09, 1.25, 0, ST, null, true, o);
          K.rect(-1.66, 0.42, 0, 1.3, 0.24, K.shade(P, 0.62), od('-x'));
          K.box(-1.7, 0.36, 0, 0.05, 0.09, 1.25, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [0.84, 0.95, 0], E = [0.58, 0.92, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.84, 0.95, sd * 0.3], C = [0.83, 0.92, sd * 0.74], D = [0.58, 0.9, sd * 0.74], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
