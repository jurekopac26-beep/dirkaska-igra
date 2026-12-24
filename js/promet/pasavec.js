/* Prometno vozilo 'pasavec' (Promet JA, docs/promet-juzna-amerika.md) — PASAVEC: majhen poltovornjak na osnovi osebnega avta, dvoje
   vrat, 4.5 m, v prometu na juznoameriskih progah; uporabnik ga ne izbere. Vrsta, velikost in razmerja kot pri najbolj prodajanem vozilu
   tega razreda v Juzni Ameriki; oblika svoja (brez znamk, napisov, logotipov). Podlaga: js/promet/gvanako.js. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'pasavec', name: 'PASAVEC', cat: 'mali', ord: 92, traffic: 'ja',
    colors: [0xd8302a, 0xe04a36, 0xc83a30, 0xb8302a],   // (rdece; nobene temne: core.js prometBad, svetlost nad 0.22)
    drive: 'FF',
    desc: 'Majhen poltovornjak s kesonom v prometu Južne Amerike.',
    phys: { mass: 1080, a: 1.4, b: 1.34, kI: 1.1, kw: 63, redline: 6250, idle: 850, gears: [3.6, 2.1, 1.38, 1.0, 0.8], final: 4.1, rw: 0.3, cDrag: 0.42, len: 4.48, wid: 1.73, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 5.2 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 2, grip: 4, weight: 3, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.32, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.19, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.1, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.1, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.16, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.16, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 0, loud: 0.8 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial', grille: 'nose panel' },
    parts: { set: 'car', ht: 1.56, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        // (the head lamps tall on the lamp face over the fenders' corners; the tail lamps upright on the bed's corners; the plate on the
        // rear bumper, under the tailgate; the wipers on the cowl; the aerial on the roof's front right)
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.98, lz: -0.67, f: 0.39 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.98, lz: 0.67, f: 0.39 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.42, h: 0.08, lx: 0.98, lz: 0, y: 0.73 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: -0.9, f: 0.38 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: 0.9, f: 0.38 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.11 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.48, lz: -0.05, f: 0.61 },
        aerial: { z: 3, th: 0.5, corner: 1, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: 0.15, lz: 0.58, f: 1.0 },
      },
      // (the tailgate is the bed's end, hinged at its foot; the bonnet long and flat; the doors by their middles)
      over: { hood: { lx: 0.72, y: 0.95, h: 0.1 }, trunk: { lx: -1.0, y: 0.7 }, doorL: { lx: 0.14, y: 0.78 }, doorR: { lx: 0.14, y: 0.78 },
        mirrorL: { lx: 0.43, y: 1.04 }, mirrorR: { lx: 0.43, y: 1.04 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.48, wid: 1.73, door: [0.95, -0.32], bumpY: [0.55, 0.48],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.24, 0.85, 0.2, 0.93, 0.83, 0.96, 0, 'b', 0.1],          // the tailgate (the cap: the bed's end; its segment the open bed)
          [-0.42, 0.86, 0.2, 0.93, 0.83, 0.96, 0, 'b', 0.1],               // the bed's front: its segment the cab's back wall
          [-0.4, 0.86, 0.2, 0.98, 0.7, 1.5, 0.04, 'r', 0.1],               // the roof's rear edge
          [0.4, 0.86, 0.2, 0.98, 0.72, 1.51, 0.045, 'gf', 0.1],            // the windscreen's top
          [1.04, 0.86, 0.2, 0.96, 0.8, 1.0, 0.03, 'b', 0.1],               // its base (the cowl, on the front arch's rear end): the bonnet
          [2.08, 0.84, 0.2, 0.86, 0.74, 0.9, 0.015, 'b', 0.1],             // the bonnet's front edge
          [2.17, 0.82, 0.22, 0.84, 0.72, 0.87, 0.01, 'b', 0.1],            // the lamp face's top
          [2.215, 0.8, 0.23, 0.55, 0.7, 0.57, 0.005, 'b', 0.1],            // its foot: the front bumper's top
          [2.24, 0.78, 0.25, 0.53, 0.66, 0.55, 0.002, 'b', 0.1]],          // the bumper's face (the cap)
        // (yb + tuck = 0.3, the hubs' height, by both axles: arches 1.04 / 1.76 and -1.7 / -0.98)
        eye: { x: -0.08, y: 1.3, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.175, seg: 32, segHi: 64, rim: [0.72, 0.73, 0.76], cap: [0.3, 0.3, 0.32], gap: 0.06 },
      regions: (std) => {
        const XD0 = 0.95, XD1 = -0.32, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.8, 1.12], y: [0.85, 1.22], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.31, 1.6], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.17, 2.215], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.17, 2.215], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.76, 2.4], bands: ['tuck', 'side'], y: [-1, 0.55] }, { part: 'bumperF', x: [2.215, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.7], bands: ['tuck', 'side'], y: [-1, 0.48] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.215], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's)
        for (const s of 'LR') R.push({ part: 'body', x: [2.17, 2.215], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-2.4, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.6], side: s });   // (the bed's sides, the cab's back corners)
        R.push({ part: 'hood', x: [1.04, 2.17], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const GR = [0.3, 0.31, 0.33], XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the bed (k 0) open on top (the kit lines it: floor, rims, the headboard, the tubs); the cab's back wall
        //      (k 1); the side glass on the roof's segment and the windscreen's up to the A-pillar; the sills a shade darker ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (k === 0 && e >= 3 && e <= 5) return null;                  // (the bed: no top)
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'r') return G;                                  // (the door's glass, back to the cab's rear corner)
            if (kind === 'gf') return at.x < 0.95 ? G : P;               // (its front corner, up to the A-pillar)
            return P;
          }
          return kind === 'gf' ? G : P;                                  // (the top: the windscreen; else the roof, the back wall, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, colLow: GR, cut: 0.48, low: 'bumperR', high: 'trunk' } },
          glassBend: [20, 38], glassBendTop: { gf: [20, 38] } });
        const LD = L.decal;
        // ---- the glasshouse: one big door glass (no quarter window: the cab ends at the door's rear edge), black frames round it, the
        //      A-pillar in paint over the glass's front edge; the cab's rear window on the back wall, a black band round it ----
        LD.band([[-0.4, 0], [0.95, 0], [0.95, 0.05], [-0.4, 0.05]], B, null, 0.009);               // along the belt
        LD.band([[-0.4, 0.93], [0.4, 0.93], [0.4, 1], [-0.4, 1]], B, null, 0.009);                 // under the roof's edge
        LD.band([[-0.4, 0], [-0.3, 0], [-0.3, 1], [-0.4, 1]], B, null, 0.009);                      // the rear frame (the cab's corner)
        LD.band([[0.44, 0.9], [0.95, 0.05], [0.95, 1], [0.4, 1]], P, null, 0.01);                   // the A-pillar (paint)
        K.rect(-0.4235, 1.23, 0, 1.24, 0.42, B, { dir: '-x', part: 'body' });
        K.rect(-0.425, 1.23, 0, 1.12, 0.32, G, { dir: '-x', part: 'body' });
        // ---- the roof's edges rounded (a bead along each crease, down the A-pillar to the cowl); the cowl's black scuttle panel ----
        for (const sd of [-1, 1]) {
          const path = [-0.38, 0.4, 1.0].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          if (K.hi) K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.03, -0.7], [1.075, -0.75], [1.075, 0.75], [1.03, 0.7]], B, 0.006);
        // ---- the side: one straight shoulder line from the tail lamps to the head lamps (a shade under the paint: the crease), the shut
        //      lines, the handles, the repeaters, the fuel cap on the bed's left side behind the cab ----
        K.deli('crte', () => {}, () => { LD.side([[-2.2, 0.795], [2.1, 0.795], [2.1, 0.807], [-2.2, 0.807]], K.shade(P, 0.78), null, 0.005); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.95, -0.32]) LD.side([[x - 0.006, 0.34], [x + 0.006, 0.34], [x + 0.006, 0.95], [x - 0.006, 0.95]], D, null, 0.005);
        LD.side([[1.76, 0.545], [2.215, 0.545], [2.215, 0.557], [1.76, 0.557]], D, null, 0.005);   // (the front bumper's joint)
        LD.side([[-2.24, 0.475], [-1.7, 0.475], [-1.7, 0.487], [-2.24, 0.487]], D, null, 0.005);    // (the rear bumper's)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.18, 0.86, sd * 0.862, 0.15, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('zamasek', () => K.discX ? K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-0.7 + Math.cos(i * Math.PI / 4) * 0.05, 0.75 + Math.sin(i * Math.PI / 4) * 0.05, -0.857]).reverse(), D, { host: 'body' }) : 0);
        // ---- the wheel arches' lips: plain bands round each arch, a shade under the paint (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.035;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the bed: black caps on its rails, two tie hooks inside each side ----
        for (const sd of [-1, 1]) {
          K.box(-1.33, 0.958, sd * 0.84, 1.8, 0.018, 0.045, 0, B, B, true, { part: 'body' });
          for (const x of [-2.0, -0.7]) K.rect(x, 0.82, sd * 0.826, 0.05, 0.035, D, { dir: sd < 0 ? 'z' : '-z', part: 'body' });
        }
        // ---- the nose: tall lamps on the lamp face's outer corners (parts of their own), the nose panel between them in paint with
        //      one thin black slot (the body's); the garage's in their places (K.deli, mounts.zarometi, maska) ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.58;
          K.headLamp(2.194, 0.715, z, 0.1, { shape: 'rect', w: 0.26, h: 0.25, ring: B, host: hz, lean: 0.14 });
          if (K.hi) K.discX(2.2, 0.76, z, 0.065, 8, [0.7, 0.72, 0.76], 1, { host: hz });
          if (K.hi) K.discX(2.201, 0.76, z, 0.022, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(2.2, 0.635, z, 0.2, 0.04, AMB, { dir: 'x', host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 2.2143 - (y - 0.58) * 0.1477, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.525 + i * 0.0205, 0.525 + (i + 1) * 0.0205, 0.49, -0.014), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.525, 0.48], [0.525, 0.79], [0.838, 0.81], [0.873, 0.48]].map(([y, z]) => [x(y) - 0.019, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            face(q(0.595, 0.86, 0.42, 0.007), P, [1, 0, 0]); face(q(0.595, 0.86, 0.42, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.grille(2.202, 0.79, 0, 0.66, 0.035, { slats: 1 });
          });
        });
        // ---- the front bumper: a wide low intake (narrower at its foot), the plate over it; the indicators in its corners; the black
        //      lips under the bumpers (K.deli, mounts.zmigavci, aero) ----
        K.part('bumperF', () => {
          K.grille(2.243, 0.335, 0, 1.0, 0.11, { slats: 3 });
          face([[2.244, 0.275, -0.44], [2.244, 0.275, 0.44], [2.244, 0.26, 0.38], [2.244, 0.26, -0.38]], B, [1, 0, 0]);
          K.rect(2.244, 0.465, 0, 0.36, 0.1, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.242, 0.47, sd * 0.6, 0.12, 0.05, AMB, { part: 'bumperF' });
          K.rect(1.86, 0.74, sd * 0.85, 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.18, 0.22, 0, 0.13, 0.04, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.18, 0.2, 0, 0.13, 0.04, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers ----
        for (const z of [-0.36, 0.26]) K.bar([1.09, L.topY(1.09, z - 0.26) + 0.012, z - 0.26], [1.04, L.topY(1.04, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, on the door's front corner) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.9, 1.04, sd * 0.93, { col: B, w: 0.11, h: 0.1, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: narrow upright lamps on the bed's corners (red over a white reverse lamp over amber), the tailgate between
        //      them with its handle; the plate and the reflectors on the grey rear bumper; the exhaust under the left corner ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.775;
          K.tailLamp(-2.243, 0.79, z, 0.12, 0.22, { host: tp });
          K.rect(-2.262, 0.79, z, 0.116, 0.216, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.244, 0.64, z, 0.12, 0.07, WH, { dir: '-x', host: tp });
          K.rect(-2.244, 0.565, z, 0.12, 0.07, AMB, { dir: '-x', host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-2.243, 0.86, 0, 0.24, 0.05, D, { dir: '-x' }); K.rect(-2.2425, 0.62, 0, 1.2, 0.008, K.shade(P, 0.78), { dir: '-x' }); }));
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        K.box(-2.246, 0.285, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-2.243, 0.39, sd * 0.62, 0.14, 0.04, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.22, 0.24, -0.5, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial: a foot on the roof's front right, the whip raked back ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(0.3, 0.5);
          K.box(0.3, y0 - 0.004, 0.5, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([0.3, y0 + 0.012, 0.5], [-0.15, 1.66, 0.5], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.22, -1.7, 0.72, 0.21], [-1.7, -0.98, 0.58, 0.2], [-0.98, 1.04, 0.76, 0.2], [1.04, 1.76, 0.58, 0.2], [1.76, 2.22, 0.7, 0.25]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.07, 1.02, -0.7], [1.07, 1.02, 0.7]);
        K.hinge('trunk', [-2.24, 0.49, -0.8], [-2.24, 0.49, 0.8]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.94, 0.42, sd * 0.86], [0.94, 0.92, sd * 0.86]);
        // ---- Visoki: the handles' grips, the shut lines (the bonnet's, the doors' at the sill, the tailgate's over the bumper), a black
        //      rubbing strip along the doors, the plates framed with dark bars for their characters (no badges, no lettering) ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.18, 0.85, sd * 0.869, 0.12, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.09, sd * 0.79], [2.15, sd * 0.77], [2.15, sd * 0.777], [1.09, sd * 0.797]], D, 0.004);
          LD.side([[-0.32, 0.34], [0.95, 0.34], [0.95, 0.347], [-0.32, 0.347]], D, null, 0.005);
          LD.side([[-0.3, 0.5], [0.93, 0.5], [0.93, 0.54], [-0.3, 0.54]], [0.14, 0.14, 0.15], null, 0.006);
          K.rect(-2.2435, 0.49, 0, 1.4, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.2445, 0.465, 1, 'bumperF', 0.36, 0.1], [-2.249, 0.34, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.04, 1.18, -0.36, { inner: true, r: 0.12, lean: 0.25, hands: [0.48, 1.05, 0.17], feet: [0.85, 0.32, 0.12], suit: [0.3, 0.34, 0.4], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin of a single cab: the dash with its dials, the wheel, the two seats, the console, the
        //      pedals, the doors' cards; the engine bay; the front's structure behind the bumper; the tail's behind the rear bumper ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.24, 0.25, 0.3], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), OX = 0.215, OY = 0.1;
          K.face([[-0.38, 0.222, 0.8], [0.9, 0.222, 0.8], [0.9, 0.222, -0.8], [-0.38, 0.222, -0.8]], CARP, IN);
          K.box(0.3, 0.22, 0, 1.1, 0.11, 0.26, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x + OX, y + OY, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36, X = (x) => x + OX, Y = (y) => y + OY;
          K.box(X(0.5), Y(0.835), DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            K.discX(X(0.418), Y(0.79), z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(X(0.416), Y(0.79), z, r, 10, BLK, -1, IN);
            face([[X(0.414), Y(0.786), z - 0.003], [X(0.414), Y(0.794), z + 0.003], [X(0.414), Y(0.826), z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(X(0.44), Y(0.6), 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          face([[X(0.408), Y(0.67), -0.1], [X(0.408), Y(0.67), 0.1], [X(0.408), Y(0.72), 0.1], [X(0.408), Y(0.72), -0.1]], BLK, BK, IN);
          face([[X(0.406), Y(0.687), -0.06], [X(0.406), Y(0.687), 0.03], [X(0.406), Y(0.705), 0.03], [X(0.406), Y(0.705), -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), sd * 0.66, 0.04, 8, PL3, -1, IN); K.discX(X(0.415), Y(0.78), sd * 0.66, 0.03, 8, BLK, -1, IN); }
          face([[X(0.428), Y(0.64), 0.17], [X(0.428), Y(0.64), 0.5], [X(0.418), Y(0.72), 0.5], [X(0.418), Y(0.72), 0.17]], PL2, BK, IN);
          { const C = [X(0.29), Y(0.95), DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = 0.02;
            K.box(x0, 0.33, z, 0.48, 0.13, 0.46, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.26, 0.48, z - 0.21], [x0 - 0.26, 0.48, z + 0.21], [x0 - 0.36, 1.12, z + 0.19], [x0 - 0.36, 1.12, z - 0.19]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.35, 1.13, z - 0.11], [x0 - 0.35, 1.13, z + 0.11], [x0 - 0.37, 1.25, z + 0.1], [x0 - 0.37, 1.25, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.31, 1.15, z + sd * 0.2], [x0 + 0.1, 0.52, z - sd * 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.cyl([0.42, 0.44, 0], [0.42, 0.48, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.42, 0.46, 0], [0.39, 0.62, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.388, 0.615, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.2, 0.36, 0], [-0.05, 0.44, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.84, 0.3, DZ + dz - 0.03], [0.84, 0.3, DZ + dz + 0.03], [0.86, 0.38, DZ + dz + 0.03], [0.86, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          K.rect(-0.38, 0.75, 0, 1.5, 0.5, PL, Object.assign({ dir: 'x' }, IN));   // (the back wall's inside)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.32, 0.72, z, 1.15, 0.34, PL, Object.assign({ dir }, oo));
            K.rect(0.27, 0.74, z - sd * 0.002, 0.85, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.25, 0.64, z - sd * 0.03, 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.66, 0.8, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.62, 0.44, z - sd * 0.003, 0.16, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) K.bar([-0.36, 0.95, sd * 0.8], [-0.37, 1.47, sd * 0.66], 0.04, D, { n: 4, inner: true, part: 'body' });   // (the cab's rear posts)
        K.engine(1.62, 0.32, 0, { l: 0.5, w: 0.72, h: 0.4 });
        K.box(1.62, 0.75, 0, 0.32, 0.05, 0.46, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.3, 0.46, 0.5, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.3, 0.6, -0.5], [1.3, 0.75, -0.5], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.42, 0.55, sd * 0.66, 0.1, 0.32, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.18, 0.64, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.1, 0.4, 0, 1.5, 0.32, K.shade(P, 0.62), od('x'));
          K.box(2.14, 0.29, 0, 0.05, 0.44, 0.98, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.37, 0.46, 0.55, 0.64]) K.rect(2.1665, y, 0, 0.94, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.12, 0.4, sd * 0.74, 0.08, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(2.06, 0.39, sd * 0.78, 0.14, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(2.1, 0.4, sd * 0.45, 0.16, 0.1, ST, od('y')); }
          K.rect(2.12, 0.25, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.205, 0.3, 0, 0.05, 0.1, 1.4, 0, ST, null, true, o);
          K.rect(-2.15, 0.36, 0, 1.5, 0.22, K.shade(P, 0.62), od('-x'));
          K.box(-2.2, 0.27, 0, 0.05, 0.1, 1.4, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl back over the dash ----
        { const A = [1.02, 1.035, 0], E = [0.77, 0.955, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const Bq = [1.02, 1.035, sd * 0.3], C = [1.01, 0.995, sd * 0.8], Dq = [0.77, 0.955, sd * 0.8], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, Dq, C]); f([E, C, Bq]); f([E, Bq, A]); } }
      },
    },
  });
})();
