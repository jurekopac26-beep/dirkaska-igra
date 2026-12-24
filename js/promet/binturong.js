/* Prometno vozilo 'binturong' (Promet JAZ, docs/promet-jaz.md) — BINTURONG: kombi z visoko streho za prevoz potnikov, kratkim pokrovom
   motorja in drsnimi stranskimi vrati, 5.3 m, v prometu na progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere:
   kombiji za 12 do 15 potnikov (Filipini, Tajska, Vietnam: javni in najeti prevoz; 5.3 m, medosje 3.2 m, 1.88 m siroko, 2.28 m visoko,
   2.5-2.8 l dizel ~110 kW spredaj, zadnji pogon, kolesa 15-16 col). Oblika lastna: kratek pokrov in nagnjeno vetrobransko steklo pred
   prednjo osjo, visoka ravna streha s kapo nad vetrobranom, dolg pas stranskih stekel do zadnjega stebra, dvojna zadnja vrata z okni,
   visoke zadnje luci v vogalih. Brez znamk, napisov in logotipov. Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'binturong', name: 'BINTURONG', cat: 'mali', ord: 130, traffic: 'jaz',
    colors: [0xf2f2ee, 0xc4c8cc, 0xa9c6dc, 0xd9cba8, 0xb5c4b1],   // (bela, srebrna, svetlo modra, bez, svetlo sivo zelena; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Kombi z visoko streho za prevoz potnikov v prometu Južne in Jugovzhodne Azije.',
    // (a 2.5-2.8 l diesel's ~110 kW up front, driving the rear axle; ~2.0 t empty)
    phys: { mass: 2000, a: 1.8, b: 1.41, kI: 1.1, kw: 110, redline: 4200, idle: 750, gears: [4.4, 2.4, 1.5, 1.0, 0.8], final: 4.1, rw: 0.34, cDrag: 0.42, len: 5.3, wid: 1.88, steerMax: 0.58,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.15, kv: 1.8, rmin: 6.5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.3, turn: 0.95, w: 1, tv: 1.1 },   // (the FR layer, calmer: a tall van)
    stats: { power: 2, grip: 3, weight: 3, drift: 2 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.63, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.98, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.5, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.5, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.29, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.29, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'diesel', hz: 0.95, turbo: 0, loud: 0.9 },
    partNames: { hood: 'bonnet', trunk: 'rear doors', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 2.28, y0: 0.26, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.2, r: 0.14, h: 0.08, lx: 0.95, lz: -0.72, f: 0.32 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.2, r: 0.14, h: 0.08, lx: 0.95, lz: 0.72, f: 0.32 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: -0.99, lz: -0.88, f: 0.36 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: -0.99, lz: 0.88, f: 0.36 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.378, h: 0.05, lx: 0.99, lz: 0, y: 0.9 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.16, h: 0.02, lx: 1.002, lz: 0, y: 0.53 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.27, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.98, lz: 0.3, f: 0.68, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.73, lz: -0.05, f: 0.5 },
      },
      over: { hood: { lx: 0.84, y: 1.16, h: 0.06 }, trunk: { lx: -0.99, y: 1.5 }, doorL: { lx: 0.54, y: 1.4 }, doorR: { lx: 0.54, y: 1.4 },
        mirrorL: { lx: 0.75, y: 1.45 }, mirrorR: { lx: 0.75, y: 1.45 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1800 },
      body: { len: 5.3, wid: 1.88, door: [1.92, 0.95], bumpY: [0.66, 0.66],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.65, 0.9, 0.36, 0.62, 0.86, 0.64, 0.004, 'b', 0.005],          // the rear bumper's face (the cap)
          [-2.63, 0.92, 0.33, 0.64, 0.9, 0.66, 0.006, 'b', 0.02],              // its top: the rear doors' lower panel from here, the lamps beside them
          [-2.62, 0.93, 0.3, 1.2, 0.9, 1.22, 0.008, 'gr', 0.04],               // the rear windows' foot (upright glass)
          [-2.6, 0.93, 0.28, 1.2, 0.89, 1.98, 0.01, 'b', 0.05],                // their top: the doors' upper panel in paint to the roof
          [-2.57, 0.94, 0.27, 1.2, 0.88, 2.2, 0.04, 'r', 0.06],                // the roof's rear edge
          [-2.48, 0.94, 0.26, 1.2, 0.89, 2.24, 0.04, 'r', 0.08],               // the D-pillar's front: the side glass from here
          [1.15, 0.94, 0.26, 1.2, 0.89, 2.24, 0.04, 'r', 0.08],                // the high roof's front edge (its cap over the cab)
          [1.35, 0.94, 0.26, 1.2, 0.86, 1.98, 0.03, 'gf', 0.08],               // the windscreen's top
          [1.98, 0.93, 0.26, 1.18, 0.84, 1.2, 0.03, 'b', 0.08],                // its base (the cowl): the short bonnet
          [2.45, 0.9, 0.28, 1.04, 0.8, 1.08, 0.02, 'b', 0.07],                 // the bonnet's front edge: the lamp face from here
          [2.56, 0.88, 0.3, 0.64, 0.78, 0.66, 0.008, 'b', 0.05],               // its foot: the front bumper's top
          [2.65, 0.85, 0.34, 0.6, 0.74, 0.62, 0.004, 'b', 0.03]],              // the bumper's face (the cap)
        // (yb + tuck = 0.34, the hubs' height, by both axles: the arches half circles round 1.8 and -1.41)
        eye: { x: 1.2, y: 1.78, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.205, seg: 32, segHi: 64, rim: [0.8, 0.8, 0.82], cap: [0.3, 0.3, 0.32], gap: 0.06 },
      regions: (std) => {
        const XD0 = 1.92, XD1 = 0.95, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.85, 2.2], y: [1.25, 1.75], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.4, 2.0], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.45, 2.56], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.45, 2.56], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [2.52, 2.7], bands: ['tuck', 'side'], y: [-1, 0.7] }, { part: 'bumperF', x: [2.6, 2.7], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.7, -2.2], bands: ['tuck', 'side'], y: [-1, 0.68] }, { part: 'bumperR', x: [-2.7, -2.635], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.6], bands: ['tuck', 'side', 'window'], y: [-1, 1.3], side: s });   // (the front corners: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.42, 2.5], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.65, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 2.3], side: s });   // (the sliding door and the quarters: the body's)
        R.push({ part: 'hood', x: [1.98, 2.47], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.7, -2.585], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // the rear doors' face (x at height y, between the bumper's top and the windows' foot) and the lamp face's (the nose)
        const F = (y) => -2.63 + 0.01 * (y - 0.66) / 0.56, N = (y) => 2.56 - 0.11 * (y - 0.66) / 0.42;
        // ---- the shell: paint; the side glass in one band from the D-pillar to the A-pillar (the pillars and the cant rail painted over it) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' corners)
            if (kind === 'gf') return at.x < 1.9 ? G : P;               // (the front door's glass, up to the A-pillar)
            if (k === 5 || k === 6) return G;                            // (the side glass, the front door's under the roof's cap)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [10, 30], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black seals along the belt and under the cant rail; the pillars in paint (a van's), as flat faces just off the
        //      window band (v: 0 at the belt, 1 at the roof's edge; each face inside one loft segment, so on its plane) ----
        const XD = -2.48, GV = (x, v, sd) => { const yb = L.prop(x, 'ybelt'), yt = L.prop(x, 'yt'), w = L.prop(x, 'w'), wt = L.prop(x, 'wt');
          return [x, yb + v * (yt - yb), sd * (w + v * (wt - w) + 0.007)]; };
        const pane = (pts, col, part) => { for (const sd of [-1, 1]) face(pts.map(([x, v]) => GV(x, v, sd)), col, [0, 0.1, sd], { part: part ? (sd < 0 ? 'doorL' : 'doorR') : 'body' }); };
        for (const [xa, xb, dr] of [[XD, 0.95], [0.95, 1.15, 1], [1.15, 1.35, 1], [1.35, 1.9, 1]]) pane([[xa, 0], [xb, 0], [xb, 0.035], [xa, 0.035]], B, dr);   // the belt's seal (the front door's with it)
        pane([[XD, 0.72], [1.15, 0.72], [1.15, 1], [XD, 1]], P);                         // the cant rail in paint (the glass ends well under the high roof)
        pane([[1.15, 0.72], [1.35, 0.97], [1.35, 1], [1.15, 1]], P);
        pane([[XD, 0.705], [1.15, 0.705], [1.15, 0.72], [XD, 0.72]], B);                  // its seal
        for (const [xa, xb] of [[0.89, 1.01], [-0.31, -0.19], [-1.39, -1.31]]) pane([[xa, 0], [xb, 0], [xb, 0.97], [xa, 0.97]], P);   // the B-pillar, the C-pillar, a post
        pane([[XD, 0], [-2.28, 0], [-2.32, 1], [XD, 1]], P);                              // the D-pillar
        pane([[1.37, 0.95], [1.88, 0.05], [1.97, 0.05], [1.97, 1], [1.35, 1]], P);        // the A-pillar (over the glass's edge)
        // ---- the roof's edges: a gutter in paint along each crease, over the cap and down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-2.5, 1.15, 1.35, 1.96].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.02], [0.02, -0.004], [0.015, 0.015], [-0.004, 0.022], [-0.018, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.95, -0.76], [1.99, -0.79], [1.99, 0.79], [1.95, 0.76]], B, 0.006);
        // ---- the side: a crease along the whole side, the shut lines (the front door's, the sliding door's), its rail under the quarter
        //      glass, the handles, the repeaters, the fuel cap ----
        const YC = 0.86;
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.005;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[1.94, 2.44, 'body'], [0.97, 1.9, sd < 0 ? 'doorL' : 'doorR'], [-2.45, 0.93, 'body']])
            face([[xa, YC, sd * W(xa)], [xb, YC, sd * W(xb)], [xb, YC + 0.016, sd * W(xb)], [xa, YC + 0.016, sd * W(xa)]], K.shade(P, 0.78), [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const [x, y0] of [[0.95, 0.42], [1.92, 0.78], [-0.25, 0.42]]) LD.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, 1.2], [x - 0.006, 1.2]], D, null, 0.005);
        LD.side([[-0.25, 0.42], [0.95, 0.42], [0.95, 0.432], [-0.25, 0.432]], D, null, 0.005);   // (the sliding door's bottom edge)
        LD.side([[-2.4, 1.16], [-0.2, 1.16], [-0.2, 1.18], [-2.4, 1.18]], D, null, 0.005);       // (its rail, under the quarter glass)
        for (const [xa, xb] of [[2.47, 2.55], [-2.46, -2.2]]) LD.side([[xa, 0.644], [xb, 0.644], [xb, 0.656], [xa, 0.656]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(1.2, 1.06, sd * (L.prop(1.2, 'w') + 0.004), 0.14, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(0.8, 1.04, sd * (L.prop(0.8, 'w') + 0.004), 0.06, 0.13, B, { dir: fz(sd), host: 'body' });   // (the sliding door's upright handle)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.9 + Math.cos(i * Math.PI / 4) * 0.065, 0.98 + Math.sin(i * Math.PI / 4) * 0.065, L.prop(-1.9, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        K.deli('streha', () => { for (const x of [-2.1, -1.4, -0.7, 0, 0.7])   // (the high roof's cross ribs)
          LD.top([[x - 0.03, -0.7], [x + 0.03, -0.7], [x + 0.03, 0.7], [x - 0.03, 0.7]], K.shade(P, 0.86), 0.004); });
        // ---- the nose: lamps in its corners (parts of their own), the grille between them under the bonnet's edge ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: false, sub: 'hole' }, x = (y) => 2.56 - (y - 0.66) * 0.2619;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          face(q(0.61, 1.0681, 0.48, -0.035), [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.61, 0.47], [0.61, 0.85], [1.068, 0.87], [1.068, 0.47]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.92, x = N(y) + 0.008, z = sd * 0.64;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;
          K.headLamp(x + 0.004, y, z, 0.1, { pts: [[-0.16, -0.08], [0.13, -0.08], [0.15, 0.08], [-0.16, 0.09]], d: 0.03, lean: ln, ring: B, ringW: 0.014, ringD: 0.03, host: hz });
          K.discX(x + 0.01, y + 0.01, z + sd * 0.04, 0.055, 10, [0.72, 0.74, 0.78], 1, { host: hz });   // (the main reflector, a bulb in it)
          K.discX(x + 0.011, y + 0.01, z + sd * 0.04, 0.022, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(x + 0.006 + ln * 0.0, y, z - sd * 0.11, 0.06, 0.1, AMB, { host: hz }); } });   // (the indicator on its inner side)
        K.deli('maska', () => K.part('grille', () => K.grille(N(0.9) + 0.004, 0.9, 0, 0.9, 0.2, { slats: 4, frame: K.shade(P, 0.9) })));
        K.rect(N(0.9) + 0.0046, 0.9, 0, 0.864, 0.184, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: the slot under the plate, the plate, black corners ----
        K.part('bumperF', () => {
          K.grille(2.653, 0.42, 0, 0.9, 0.09, { slats: 2 });
          K.rect(2.654, 0.53, 0, 0.32, 0.1, WH, { part: 'plateF' }); K.rect(2.653, 0.53, 0, 0.32, 0.1, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) K.rect(2.652, 0.46, sd * 0.72, 0.16, 0.12, B);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.2, 0.88, sd * (L.prop(2.2, 'w') + 0.004), 0.05, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(2.6, 0.31, 0, 0.08, 0.04, 1.5, 0, B, null, false, { part: 'bumperF' }); K.box(-2.62, 0.33, 0, 0.08, 0.04, 1.5, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: a shade line along its edge (stock: no scoop; the garage's in its place) ----
        K.part('hood', () => K.deli('hauba', () => { LD.top([[2.4, -0.72], [2.42, -0.72], [2.42, 0.72], [2.4, 0.72]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.34, 0.3]) K.bar([1.97, L.topY(1.97, z - 0.3) + 0.012, z - 0.3], [1.9, L.topY(1.9, z + 0.3) + 0.03, z + 0.3], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.98, 1.42, sd * 1.0, { col: B, w: 0.15, h: 0.26, d: 0.13, crack: 1 }); });
        K.part('body', () => { K.deli('stresna_zajemalka', () => {}); });
        // ---- the tail: tall lamps beside the rear doors (parts of their own: the lit red over a white reverse lens, the amber between,
        //      the dark copy behind), the doors' split, the plate recess and the handle, the wiper on the left door's glass, the high brake lamp ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.8, y = 1.0;
          K.tailLamp(F(y) + 0.016, y, z, 0.13, 0.32, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.126, 0.32, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.76) - 0.003, 0.76, z, 0.125, 0.09, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(0.83) - 0.003, 0.83, z, 0.125, 0.045, AMB, { dir: '-x', host: tp });
          for (const yy of [0.95, 1.06]) K.rect(F(yy) - 0.009, yy, z, 0.13, 0.007, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.8) - 0.003, 0.8, 0, 0.44, 0.17, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(1.0) - 0.004, 1.0, 0.1, 0.04, 0.16, B, { dir: '-x' });
          K.rect(F(0.94) - 0.003, 0.94, 0, 0.008, 0.56, D, { dir: '-x' });   // (the doors' split)
          K.rect(-2.578, 2.12, 0, 0.3, 0.025, RED, { dir: '-x' }); }));
        K.box(F(0.8) - 0.006, 0.745, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-2.615, 1.3, -0.3], n ? [-2.614, 1.306, 0.0] : [-2.605, 1.72, 0.06], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the step in black; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.654, 0.53, sd * 0.66, 0.14, 0.035, RED, { dir: '-x' });
          K.rect(-2.654, 0.42, 0, 1.1, 0.07, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.6, 0.32, -0.5, 0.026, 0.16, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.6, -1.85, 0.84, 0.33], [-1.85, -0.97, 0.6, 0.29], [-0.97, 1.38, 0.86, 0.27], [1.38, 2.22, 0.6, 0.29], [2.22, 2.6, 0.8, 0.33]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.99, 1.2, -0.7], [1.99, 1.2, 0.7]);
        K.hinge('trunk', [-2.62, 1.0, 0.85], [-2.62, 1.8, 0.85]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.9, 0.8, sd * 0.92], [1.9, 1.1, sd * 0.92]);
        // ---- Visoki: a generic badge, the shut lines, the handles' grips, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.03, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.022, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.014, -0.012], [x + sg * 0.002, y + 0.014, 0], [x + sg * 0.002, y - 0.014, 0.012]], CH, [sg, 0, 0], o); };
          badge(N(0.9) + 0.012, 0.9, 1, 'body'); badge(F(1.1) - 0.007, 1.1, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(1.2, 1.051, sd * (L.prop(1.2, 'w') + 0.011), 0.12, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          LD.top([[1.995, -0.74], [1.995, 0.74], [2.002, 0.74], [2.002, -0.74]], D, 0.004);   // (the bonnet's shut line)
          K.rect(F(0.68) - 0.004, 0.68, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.6545, 0.53, 1, 'plateF', 0.32, 0.1], [F(0.8) - 0.009, 0.8, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is LORI's set behind the bonnet: its dash DX forward and DY up, the front seats SX, three benches behind, the floor higher
        const DX = 1.22, DY = 0.27, SX = 1.37, FL = 0.42;
        if (K.hi) K.driver(-0.27 + SX, 1.1 + DY, -0.4, { inner: true, r: 0.12, lean: 0.15, hands: [0.24 + DX, 0.95 + DY, 0.17], feet: [0.6 + DX, 0.3 + DY, 0.13], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.34, 0.36, 0.4], SEAT2 = [0.15, 0.15, 0.17];
          const BLK = [0.04, 0.04, 0.045], CARP = [0.075, 0.075, 0.08], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-2.58, FL, 0.84], [1.9, FL, 0.84], [1.9, FL, -0.84], [-2.58, FL, -0.84]], CARP, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [X(x), Y(y), z]);
          K.skin([-0.86, -0.16, 0.16, 0.86].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.4;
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
          face([[X(0.428), Y(0.64), 0.2], [X(0.428), Y(0.64), 0.56], [X(0.418), Y(0.72), 0.56], [X(0.418), Y(0.72), 0.2]], PL2, BK, IN);
          { const C = [X(0.29), Y(0.93), DZ], ax = [0.45, -0.89], R = 0.19, rr = 0.017, e2 = [-ax[1], ax[0]];   // (the wheel, flat (a van's): rim, three spokes, the hub, the column)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey-blue cloth, dark bolsters; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.22 + SX;
            K.box(x0, FL, z, 0.4, Y(0.32) - FL, 0.36, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.46, 0.12, 0.44, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.25, Y(0.46), z - 0.2], [x0 - 0.25, Y(0.46), z + 0.2], [x0 - 0.3, Y(1.04), z + 0.18], [x0 - 0.3, Y(1.04), z - 0.18]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.29, Y(0.96), z - 0.11], [x0 - 0.29, Y(0.96), z + 0.11], [x0 - 0.31, Y(1.08), z + 0.1], [x0 - 0.31, Y(1.08), z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.27, Y(0.99), z + sd * 0.17], [x0 + 0.08, Y(0.5), z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.1 + SX, FL, 0, 0.4, 0.22, 0.26, 0, PL2, PL, true, IN);   // (the console between the seats)
          // three benches behind (12-15 seats), the last over the rear axle, their backs under the quarter glass
          for (const [xc, yb, hb] of [[0.3, 0.3, 0.5], [-0.66, 0.3, 0.5], [-1.62, 0.32, 0.48]]) { const xb = xc - 0.2, w = 1.6;
            K.box(xc, FL, 0, 0.42, Y(yb) - FL, w - 0.06, 0, SEAT2, SEAT2, true, IN);
            K.box(xc, Y(yb), 0, 0.42, 0.13, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[xb, Y(yb + 0.13), -w / 2 + 0.02], [xb, Y(yb + 0.13), w / 2 - 0.02], [xb - 0.08, Y(yb + 0.13 + hb), w / 2 - 0.04], [xb - 0.08, Y(yb + 0.13 + hb), -w / 2 + 0.04]], 0.08, SEAT, IN); }
          // the gear lever out of the dash's foot, the hand brake; the pedals
          K.bar([X(0.44), Y(0.52), 0.06], [X(0.32), Y(0.66), 0.08], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.318), Y(0.665), 0.08, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([SX + 0.05, Y(0.32), -0.15], [-0.18 + SX, Y(0.42), -0.15], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[X(0.6), Y(0.3) - 0.1, DZ + dz - 0.03], [X(0.6), Y(0.3) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (the front ones inside each door, going with it; the sliding door's on the body)
          for (const sd of [-1, 1]) for (const [xc, w, host] of [[1.45, 0.8, sd < 0 ? 'doorL' : 'doorR'], [0.35, 1.0, 'body']]) { const z = sd * 0.9, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 0.98, z, w, 0.4, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 1.04, z - sd * 0.002, w * 0.74, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xc - 0.07, 0.9, z - sd * 0.03, w * 0.48, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + w * 0.3, 1.1, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the pillars' posts: a stripped shell's roof stands on them)
          for (const x of [0.95, -0.25, -1.35]) K.bar([x, 1.2, sd * 0.91], [x, 2.18, sd * 0.84], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-2.4, 1.2, sd * 0.91], [-2.42, 2.18, sd * 0.83], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        // the engine under the bonnet (a 2.5-2.8 l four, lengthwise), the radiator behind the grille
        K.engine(2.15, 0.62, 0, { l: 0.55, w: 0.5, h: 0.4 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(2.3, 0.9, 0.55, 0.2, 0.17, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([2.05, 0.92, -0.52], [2.05, 1.06, -0.52], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(2.36, 0.86, -0.3, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.5, 0.5, 0, 1.5, 0.3, K.shade(P, 0.62), od('x'));
          K.box(2.46, 0.62, 0, 0.05, 0.4, 1.0, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.7, 0.8, 0.9, 1.0]) K.rect(2.4865, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(2.48, 0.5, sd * 0.82, 0.13, 0.3, K.shade(P, 0.55), od(fz(sd)));
          K.box(2.57, 0.4, 0, 0.05, 0.1, 1.45, 0, ST, null, true, o);
          K.rect(-2.55, 0.5, 0, 1.5, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-2.6, 0.4, 0, 0.05, 0.1, 1.45, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [1.96, 1.2, 0], E = [1.68, 1.17, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.96, 1.2, sd * 0.3], C = [1.95, 1.17, sd * 0.86], D = [1.68, 1.15, sd * 0.86], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
