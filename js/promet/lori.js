/* Prometno vozilo 'lori' (Promet JAZ, docs/promet-jaz.md) — LORI: skatlast mikro kombi s kabino nad prednjo osjo in drsnimi stranskimi
   vrati, 4.0 m, v prometu na progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: majhni kombiji za potnike in
   tovor (Indonezija, Indija, Sri Lanka: 4.0 m, medosje 2.6 m, 1.62 m siroko, 1.9 m visoko, 1.3-1.5 l bencinski ~60 kW pod prednjima
   sedezema, zadnji pogon, kolesa 13-14 col). Oblika lastna: kratek, skoraj navpicen nos z majhnim pokrovom, mocno nagnjeno vetrobransko
   steklo nad prednjim kolesom, ravna streha s precnimi rebri, pokoncni zarometi v vogalih, drsna vrata z vodilom pod zadnjim oknom,
   pokoncna zadnja vrata z visokimi lucmi ob strani. Brez znamk, napisov in logotipov. Vse v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'lori', name: 'LORI', cat: 'mali', ord: 127, traffic: 'jaz',
    colors: [0xf0f0ec, 0xc9ccd0, 0x9cc3df, 0xd8c9a3],   // (bela, srebrna, svetlo modra, bez; nobene temne: core.js prometBad)
    drive: 'MR',
    desc: 'Škatlast mikro kombi z drsnimi vrati v prometu Južne in Jugovzhodne Azije.',
    // (a 1.3-1.5 l four's ~60 kW under the front seats, driving the rear axle; ~1.0 t empty)
    phys: { mass: 1010, a: 1.33, b: 1.27, kI: 1.05, kw: 60, redline: 6000, idle: 800, gears: [3.58, 2.06, 1.38, 1.0, 0.85], final: 5.1, rw: 0.29, cDrag: 0.44, len: 4.0, wid: 1.62, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.25, kv: 1.9, rmin: 4.8 },
    csp: { bx: 0.14, coast: -0.06, thr: 0, liftP: 0.12, pwr: 0.07, out: 1.05, turn: 1.0, w: 0.98, tv: 0.9 },   // (the MR layer, calmer: a tall light van)
    stats: { power: 2, grip: 3, weight: 5, drift: 2 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.74, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.97, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.56, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.56, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.28, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.28, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.1, turbo: 0, loud: 0.7 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', grille: 'front grille' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.91, y0: 0.21, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.2, r: 0.14, h: 0.08, lx: 0.97, lz: -0.75, f: 0.36 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.2, r: 0.14, h: 0.08, lx: 0.97, lz: 0.75, f: 0.36 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.41, h: 0.08, lx: 0.97, lz: 0, y: 0.79 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: -0.99, lz: -0.88, f: 0.35 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: -0.99, lz: 0.88, f: 0.35 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.3, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.98, lz: 0.2, f: 0.62, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.86, lz: -0.05, f: 0.52 },
      },
      over: { hood: { lx: 0.91, y: 0.98, h: 0.06 }, trunk: { lx: -0.98, y: 1.2 }, doorL: { lx: 0.59, y: 1.1 }, doorR: { lx: 0.59, y: 1.1 },
        mirrorL: { lx: 0.79, y: 1.2 }, mirrorR: { lx: 0.79, y: 1.2 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1800 },
      body: { len: 4.0, wid: 1.62, door: [1.62, 0.74], bumpY: [0.58, 0.58],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.0, 0.78, 0.285, 0.55, 0.72, 0.565, 0.004, 'b', 0.005],           // the rear bumper's face (the cap)
          [-1.98, 0.8, 0.27, 0.58, 0.76, 0.595, 0.006, 'b', 0.02],             // its top: the tailgate's lower panel from here, the lamps beside it
          [-1.97, 0.81, 0.25, 1.02, 0.74, 1.04, 0.008, 'gr', 0.04],            // the rear window's foot (an upright glass)
          [-1.92, 0.81, 0.23, 1.04, 0.72, 1.88, 0.03, 'r', 0.06],              // the roof's rear edge
          [-1.84, 0.81, 0.22, 1.04, 0.73, 1.91, 0.035, 'r', 0.07],             // the D-pillar's front: the side glass from here
          [1.25, 0.81, 0.21, 1.04, 0.74, 1.91, 0.035, 'gf', 0.08],             // the windscreen's top (far forward: the cab over the axle)
          [1.72, 0.81, 0.21, 1.02, 0.78, 1.06, 0.03, 'b', 0.08],               // its base (the cowl): the short front lid
          [1.9, 0.8, 0.23, 0.92, 0.75, 0.96, 0.015, 'b', 0.06],                // the lid's front edge: the lamp face from here, near upright
          [1.95, 0.79, 0.26, 0.6, 0.73, 0.62, 0.008, 'b', 0.04],               // its foot: the front bumper's top
          [1.97, 0.77, 0.29, 0.58, 0.7, 0.595, 0.004, 'b', 0.03]],             // the bumper's face (the cap)
        // (yb + tuck = 0.29, the hubs' height, by both axles: the arches half circles round 1.33 and -1.27)
        eye: { x: 0.95, y: 1.6, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 4, w: 0.165, seg: 32, segHi: 64, rim: [0.8, 0.8, 0.82], cap: [0.3, 0.3, 0.32], gap: 0.06 },
      regions: (std) => {
        const XD0 = 1.62, XD1 = 0.74, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.4, 1.8], y: [1.0, 1.42], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.33, 1.92], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.9, 1.95], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.9, 1.95], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.86, 2.1], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperF', x: [1.95, 2.1], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.1, -1.62], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperR', x: [-2.1, -1.98], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.97], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front corners: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.9, 1.95], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.0, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.92], side: s });   // (the sliding door and the quarters: the body's)
        R.push({ part: 'hood', x: [1.72, 1.92], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.1, -1.92], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // the tailgate's face (x at height y, between the bumper's top and the window's foot) and the lamp face's (the nose)
        const F = (y) => -1.98 + 0.01 * (y - 0.595) / 0.445, N = (y) => 1.95 - 0.05 * (y - 0.62) / 0.34;
        // ---- the shell: paint; the side glass in one band from the windscreen to the D-pillar (the pillars painted over it), the sills dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' corners)
            if (kind === 'gf') return at.x < 1.6 ? G : P;               // (the front door's glass, up to the A-pillar)
            if (kind === 'r') return k === 4 ? G : P;                    // (the side glass; the roof's rear corner in paint)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [10, 30], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black seals along the belt and under the roof; the B-, C- and D-pillars in paint (a van's), the A-pillar too ----
        const XD = -1.84;
        LD.band([[XD, 0], [1.6, 0], [1.6, 0.035], [XD, 0.035]], B, null, 0.009);                     // along the belt
        LD.band([[XD, 0.8], [1.3, 0.8], [1.25, 1], [XD, 1]], P, null, 0.008);                        // the cant rail in paint (a van's glass ends well under the roof)
        LD.band([[XD, 0.785], [1.31, 0.785], [1.3, 0.8], [XD, 0.8]], B, null, 0.009);                // its seal
        LD.band([[0.68, 0], [0.8, 0], [0.8, 0.97], [0.68, 0.97]], P, null, 0.009);                  // the B-pillar (the sliding door's front edge at 0.74)
        LD.band([[-0.46, 0], [-0.34, 0], [-0.34, 0.97], [-0.46, 0.97]], P, null, 0.009);            // the C-pillar (behind the sliding door)
        LD.band([[XD, 0], [-1.6, 0], [-1.66, 1], [XD, 1]], P, null, 0.009);                         // the D-pillar
        LD.band([[1.27, 0.92], [1.58, 0.05], [1.62, 0.05], [1.62, 1], [1.25, 1]], P, null, 0.01);   // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges: a gutter in paint along each crease and down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.86, 1.25, 1.71].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.02], [0.02, -0.004], [0.015, 0.015], [-0.004, 0.022], [-0.018, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.7, -0.72], [1.74, -0.75], [1.74, 0.75], [1.7, 0.72]], B, 0.006);
        // ---- the side: a crease along the whole side, the shut lines (the front door's, the sliding door's), its rail under the quarter
        //      glass, the handles, the repeaters, the fuel cap ----
        const YC = 0.74;
        K.deli('crte', () => {}, () => { const W = (x) => L.prop(x, 'w') + 0.005;
          for (const sd of [-1, 1]) for (const [xa, xb, part] of [[1.64, 1.9, 'body'], [0.76, 1.6, sd < 0 ? 'doorL' : 'doorR'], [-1.95, 0.72, 'body']])
            face([[xa, YC, sd * W(xa)], [xb, YC, sd * W(xb)], [xb, YC + 0.014, sd * W(xb)], [xa, YC + 0.014, sd * W(xa)]], K.shade(P, 0.78), [0, 0, sd], { part }); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const [x, y0] of [[0.74, 0.34], [1.62, 0.66], [-0.4, 0.34]]) LD.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, 1.02], [x - 0.006, 1.02]], D, null, 0.005);
        LD.side([[-0.4, 0.34], [0.74, 0.34], [0.74, 0.352], [-0.4, 0.352]], D, null, 0.005);   // (the sliding door's bottom edge)
        LD.side([[-1.78, 0.985], [-0.36, 0.985], [-0.36, 1.005], [-1.78, 1.005]], D, null, 0.005);   // (its rail, under the quarter glass)
        for (const [xa, xb] of [[1.86, 1.97], [-2.0, -1.62]]) LD.side([[xa, 0.574], [xb, 0.574], [xb, 0.586], [xa, 0.586]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.9, 0.9, sd * (L.prop(0.9, 'w') + 0.004), 0.13, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(0.6, 0.88, sd * (L.prop(0.6, 'w') + 0.004), 0.06, 0.12, B, { dir: fz(sd), host: 'body' });   // (the sliding door's upright handle)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.45 + Math.cos(i * Math.PI / 4) * 0.06, 0.82 + Math.sin(i * Math.PI / 4) * 0.06, L.prop(-1.45, 'w') + 0.004]), K.shade(P, 0.85), { host: 'body' }));
        K.deli('streha', () => { for (const x of [-1.45, -0.85, -0.25, 0.35, 0.95])   // (the flat roof's cross ribs)
          LD.top([[x - 0.025, -0.62], [x + 0.025, -0.62], [x + 0.025, 0.62], [x - 0.025, 0.62]], K.shade(P, 0.86), 0.004); });
        // ---- the nose: upright head lamps in its corners (parts of their own), the grille between them under the front lid ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.79, x = N(y) + 0.008, z = sd * 0.6;
          const ln = (N(y - 0.05) - N(y + 0.05)) / 0.1;
          const LP = [[-0.1, -0.12], [0.12, -0.12], [0.13, 0.1], [-0.1, 0.12]];   // (the lens: outwards, up)
          K.headLamp(x + 0.004, y, z, 0.1, { pts: LP, d: 0.03, lean: ln, ring: B, ringW: 0.014, ringD: 0.03, host: hz });
          K.discX(x + 0.01, y + 0.03, z, 0.055, 10, [0.72, 0.74, 0.78], 1, { host: hz });   // (the main reflector, a bulb in it)
          K.discX(x + 0.011, y + 0.03, z, 0.022, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(x + 0.009 - ln * 0.03, y - 0.08, z, 0.2, 0.05, AMB, { host: hz }); } });   // (the indicator under it)
        K.deli('maska', () => {
          const q = (y0, y1, w, d) => [[N(y0) + d, y0, -w], [N(y0) + d, y0, w], [N(y1) + d, y1, w], [N(y1) + d, y1, -w]];   // (a flat plate on the lamp face)
          // (behind the lamp face, seen once a head-on knock has the grille or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.578 + i * 0.0229, 0.578 + (i + 1) * 0.0229, 0.45, -0.032), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.578, 0.44], [0.578, 0.735], [0.958, 0.74], [0.968, 0.44]].map(([y, z]) => [N(y) - 0.037, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            K.grille(N(0.79) + 0.01, 0.79, 0, 0.82, 0.16, { slats: 4, frame: K.shade(P, 0.9) });
            K.rect(N(0.79) + 0.01, 0.79, 0, 0.82, 0.16, [0.14, 0.14, 0.15], { dir: '-x', inner: true });   // (its back, seen when it lies face down)
          });
        });
        // ---- the front bumper: the slot under the plate, the plate, black corners ----
        K.part('bumperF', () => {
          K.grille(1.973, 0.38, 0, 0.8, 0.09, { slats: 2 });
          K.rect(1.974, 0.5, 0, 0.32, 0.095, WH);
          for (const sd of [-1, 1]) K.rect(1.972, 0.42, sd * 0.66, 0.16, 0.12, B);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.8, 0.86, sd * (L.prop(1.8, 'w') + 0.004), 0.05, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.93, 0.27, 0, 0.08, 0.04, 1.34, 0, B, null, false, { part: 'bumperF' }); K.box(-1.96, 0.27, 0, 0.08, 0.04, 1.34, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the front lid: a shade line along its edge (stock: no scoop; the garage's in its place) ----
        K.part('hood', () => K.deli('hauba', () => { LD.top([[1.86, -0.66], [1.88, -0.66], [1.88, 0.66], [1.86, 0.66]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.3, 0.26]) K.bar([1.75, L.topY(1.75, z - 0.26) + 0.012, z - 0.26], [1.7, L.topY(1.7, z + 0.26) + 0.03, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.55, 1.2, sd * 0.88, { col: B, w: 0.13, h: 0.17, d: 0.12, crack: 1 }); });
        K.part('body', () => { K.deli('stresna_zajemalka', () => {}); });
        // ---- the tail: tall lamps beside the tailgate (parts of their own: the lit red over a white reverse lens, the amber between,
        //      the dark copy behind), the plate recess and the handle on the tailgate, the wiper on its glass, the high brake lamp ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.71, y = 0.86;
          K.tailLamp(F(y) + 0.016, y, z, 0.13, 0.3, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.126, 0.3, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.66) - 0.003, 0.66, z, 0.125, 0.08, [0.92, 0.92, 0.9], { dir: '-x', host: tp });
          K.rect(F(0.725) - 0.003, 0.725, z, 0.125, 0.04, AMB, { dir: '-x', host: tp });
          for (const yy of [0.82, 0.92]) K.rect(F(yy) - 0.009, yy, z, 0.13, 0.007, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(F(0.74) - 0.003, 0.74, 0, 0.44, 0.17, K.shade(P, 0.82), { dir: '-x' });
          K.rect(F(0.93) - 0.004, 0.93, 0, 0.2, 0.04, B, { dir: '-x' });
          K.rect(-1.92 - 0.006, 1.84, 0, 0.3, 0.025, RED, { dir: '-x' }); }));
        K.box(F(0.74) - 0.006, 0.685, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.952, 1.1, 0], n ? [-1.951, 1.106, 0.3] : [-1.925, 1.5, 0.36], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the step in black; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.004, 0.48, sd * 0.6, 0.14, 0.035, RED, { dir: '-x' });
          K.rect(-2.004, 0.36, 0, 1.0, 0.07, B, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.02, 0.29, -0.45, 0.024, 0.16, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.96, -1.6, 0.74, 0.27], [-1.6, -0.94, 0.54, 0.23], [-0.94, 1.0, 0.78, 0.215], [1.0, 1.66, 0.54, 0.23], [1.66, 1.93, 0.72, 0.27]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.73, 1.06, -0.6], [1.73, 1.06, 0.6]);
        K.hinge('trunk', [-1.93, 1.86, -0.6], [-1.93, 1.86, 0.6]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.6, 0.7, sd * 0.8], [1.6, 1.0, sd * 0.8]);
        // ---- Visoki: a generic badge, the shut lines, the handles' grips, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.03, 8, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.022, 8, D, sg, o);
            face([[x + sg * 0.002, y - 0.014, -0.012], [x + sg * 0.002, y + 0.014, 0], [x + sg * 0.002, y - 0.014, 0.012]], CH, [sg, 0, 0], o); };
          badge(N(0.79) + 0.018, 0.79, 1, 'grille'); badge(F(0.88) - 0.007, 0.88, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(0.9, 0.891, sd * (L.prop(0.9, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          LD.top([[1.725, -0.7], [1.725, 0.7], [1.732, 0.7], [1.732, -0.7]], D, 0.004);   // (the front lid's shut line)
          K.rect(F(0.62) - 0.004, 0.62, 0, 1.2, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.9745, 0.5, 1, 'bumperF', 0.32, 0.095], [F(0.74) - 0.009, 0.74, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is BIVOL's moved forward over the front axle: its dash DX forward and DY up, the front seats SX (over the engine), two
        // benches behind, the floor higher
        const DX = 0.9, DY = 0.2, SX = 1.0, FL = 0.3;
        if (K.hi) K.driver(-0.27 + SX, 1.1 + DY, -0.36, { inner: true, r: 0.12, lean: 0.15, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.11], suit: [0.62, 0.66, 0.72], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.34, 0.36, 0.4], SEAT2 = [0.15, 0.15, 0.17];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-1.95, FL, 0.72], [1.62, FL, 0.72], [1.62, FL, -0.72], [-1.95, FL, -0.72]], CARP, IN);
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
          { const C = [X(0.29), Y(0.93), DZ], ax = [0.45, -0.89], R = 0.19, rr = 0.017, e2 = [-ax[1], ax[0]];   // (the wheel, flatter (a van's): rim, three spokes, the hub, the column)
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats over the engine's cover: grey-blue cloth, dark bolsters; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.22 + SX;
            K.box(x0, FL, z, 0.4, Y(0.32) - FL, 0.34, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.46, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.25, Y(0.46), z - 0.19], [x0 - 0.25, Y(0.46), z + 0.19], [x0 - 0.3, Y(1.04), z + 0.17], [x0 - 0.3, Y(1.04), z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.29, Y(0.96), z - 0.11], [x0 - 0.29, Y(0.96), z + 0.11], [x0 - 0.31, Y(1.08), z + 0.1], [x0 - 0.31, Y(1.08), z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.27, Y(0.99), z + sd * 0.17], [x0 + 0.08, Y(0.5), z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.12 + SX, FL, 0, 0.42, Y(0.3) - FL, 0.3, 0, PL2, PL, true, IN);   // (the engine's cover between the seats)
          // two benches behind, the second over the rear axle, its back under the quarter glass
          for (const [xc, w, yb, hb] of [[-0.2, 1.3, 0.3, 0.5], [-1.2, 1.3, 0.34, 0.46]]) { const xb = xc - 0.2;
            K.box(xc, FL, 0, 0.42, Y(yb) - FL, w - 0.06, 0, SEAT2, SEAT2, true, IN);
            K.box(xc, Y(yb), 0, 0.42, 0.13, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[xb, Y(yb + 0.13), -w / 2 + 0.02], [xb, Y(yb + 0.13), w / 2 - 0.02], [xb - 0.08, Y(yb + 0.13 + hb), w / 2 - 0.04], [xb - 0.08, Y(yb + 0.13 + hb), -w / 2 + 0.04]], 0.08, SEAT, IN); }
          // the gear lever out of the dash's foot, the hand brake; the pedals
          K.bar([X(0.44), Y(0.52), 0.06], [X(0.32), Y(0.66), 0.08], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.318), Y(0.665), 0.08, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([SX + 0.05, Y(0.32), -0.13], [-0.18 + SX, Y(0.42), -0.13], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[X(0.6), Y(0.3) - 0.1, DZ + dz - 0.03], [X(0.6), Y(0.3) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (the front ones inside each door, going with it; the sliding door's on the body)
          for (const sd of [-1, 1]) for (const [xc, w, host] of [[1.18, 0.8, sd < 0 ? 'doorL' : 'doorR'], [0.16, 1.0, 'body']]) { const z = sd * 0.77, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 0.82, z, w, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 0.88, z - sd * 0.002, w * 0.74, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xc - 0.07, 0.76, z - sd * 0.03, w * 0.48, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + w * 0.3, 0.95, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B-, C- and D-pillars' posts: a stripped shell's roof stands on them)
          K.bar([0.74, 1.02, sd * 0.78], [0.74, 1.86, sd * 0.7], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.4, 1.02, sd * 0.78], [-0.4, 1.86, sd * 0.7], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.78, 1.02, sd * 0.78], [-1.8, 1.86, sd * 0.68], 0.05, D, { n: 4, inner: true, part: 'body' });
        }
        // the engine under the front seats (a 1.3-1.5 l four, lying back), the radiator behind the grille
        K.engine(0.86, 0.4, 0, { l: 0.42, w: 0.5, h: 0.3 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.72, 0.66, 0.5, 0.18, 0.15, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([0.56, 0.42, -0.5], [0.56, 0.56, -0.5], 0.08, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(1.8, 0.62, -0.3, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.86, 0.46, 0, 1.36, 0.3, K.shade(P, 0.62), od('x'));
          K.box(1.848, 0.5, 0, 0.03, 0.4, 0.9, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.38, 0.48, 0.58, 0.68]) K.rect(1.8645, y, 0, 0.86, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(1.84, 0.46, sd * 0.74, 0.13, 0.3, K.shade(P, 0.55), od(fz(sd)));
          K.box(1.93, 0.34, 0, 0.05, 0.1, 1.3, 0, ST, null, true, o);
          K.rect(-1.9, 0.44, 0, 1.36, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.95, 0.34, 0, 0.05, 0.1, 1.3, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [1.7, 1.08, 0], E = [1.42, 1.06, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.7, 1.08, sd * 0.3], C = [1.69, 1.05, sd * 0.74], D = [1.42, 1.04, sd * 0.74], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
