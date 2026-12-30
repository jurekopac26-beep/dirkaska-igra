/* Prometno vozilo 'nandu' (Promet JA, docs/promet-juzna-amerika.md) — NANDU: mestni hatchback s petimi vrati, 4.15 m, v prometu na
   juznoameriskih progah; uporabnik ga ne izbere. Lastna oblika (velikost in razmerja razreda: dolg pokrov, visoka streha, nagnjena
   zadnja vrata prtljaznika, petero vrat); podrobnosti in poskodbe kot KOLIBRI (docs/avti-kolibri.md). Look units: KOLIBRI's 3.39 x 1.47
   (x by 4.15 / 3.39, z by 1.73 / 1.47; y in metres). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'nandu', name: 'NANDU', cat: 'mali', ord: 94, traffic: 'ja',
    colors: [0x4a8ad8, 0x6fa6e0, 0x3f86c8, 0x8ab4e6],   // (modre, srednje do svetle; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Mestni hatchback s petimi vrati v prometu Južne Amerike.',
    phys: { mass: 1060, a: 1.2, b: 1.35, kI: 1.0, kw: 72, redline: 6400, idle: 800, gears: [3.55, 1.95, 1.3, 0.97, 0.78], final: 4.3, rw: 0.3, cDrag: 0.33, len: 4.15, wid: 1.73, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 2, grip: 5, weight: 8, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.28, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.92, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.08, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.08, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.53, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.53, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.39, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.39, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 0, loud: 0.7 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'nose panel' },
    parts: { set: 'car', ht: 1.5, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        // (the rear doors between the B-pillar and the quarter window, over the rear arch's front)
        door2L: { z: 2, th: 0.72, m: 8, r: 0.5, h: 0.08, lx: -0.39, lz: -1, y: 0.9 },
        door2R: { z: 3, th: 0.72, m: 8, r: 0.5, h: 0.08, lx: -0.39, lz: 1, y: 0.9 },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.89, lz: 0, f: 0.97 },
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.68, f: 0.41 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.68, f: 0.41 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.32, h: 0.08, lx: 0.99, lz: 0, y: 0.67 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.97, lz: -0.8, f: 0.44 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.97, lz: 0.8, f: 0.44 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.41, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.95, lz: 0.2, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.47, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.72, lz: 0.49, f: 1.0 },
      },
      // (the tailgate the raked hatch, its glass and the panel under it; the bonnet long and flat; the doors by their ranges' middles)
      over: { hood: { lx: 0.73, y: 0.86, h: 0.08 }, trunk: { lx: -0.94, y: 0.98 }, doorL: { lx: 0.12, y: 0.82 }, doorR: { lx: 0.12, y: 0.82 },
        mirrorL: { lx: 0.37, y: 0.98 }, mirrorR: { lx: 0.37, y: 0.98 } },
    },
    look: {
      hi: true,
      budget: { inner: 1450 }, budgetHi: { inner: 1900 },   // (the last 50 of the inner block: the openings behind the lamps and the grille)
      body: { len: 3.39, wid: 1.47, door: [0.66, -0.24], bumpY: [0.535, 0.535],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.69, 0.695, 0.24, 0.515, 0.6, 0.53, 0.004, 'b', 0.13],       // the rear bumper's face (the cap)
          [-1.66, 0.712, 0.225, 0.525, 0.57, 0.545, 0.006, 'b', 0.13],        // its top: the tailgate's lower panel from here, the lamps beside it
          [-1.655, 0.715, 0.22, 0.895, 0.575, 0.91, 0.008, 'gr', 0.13],       // the rear window's foot
          [-1.48, 0.725, 0.2, 0.925, 0.56, 1.44, 0.04, 'r', 0.1],             // the roof's rear edge (the hatch raked back to it; the spoiler over it)
          [-1.24, 0.73, 0.185, 0.925, 0.585, 1.46, 0.045, 'r', 0.115],        // the D-pillar's front: the quarter window from here
          [0.12, 0.735, 0.18, 0.905, 0.61, 1.465, 0.045, 'gf', 0.12],         // the windscreen's top
          [0.8, 0.735, 0.18, 0.865, 0.7, 0.895, 0.045, 'b', 0.12],            // its base (the cowl): the bonnet
          [1.63, 0.715, 0.19, 0.79, 0.665, 0.81, 0.012, 'b', 0.11],           // the bonnet's front edge
          [1.672, 0.71, 0.22, 0.785, 0.66, 0.805, 0.008, 'b', 0.13],          // the lamp face's top
          [1.688, 0.705, 0.225, 0.525, 0.655, 0.535, 0.004, 'b', 0.13],       // its foot: the front bumper's top
          [1.7, 0.695, 0.235, 0.515, 0.635, 0.525, 0.002, 'b', 0.13]],        // the bumper's face (the cap)
        eye: { x: -0.3, y: 1.22, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.175, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.3, 0.3, 0.32], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.66, XD1 = -0.24, XE0 = -0.32, XE1 = -1.0, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 0.95], y: [0.7, 1.15], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.29, 1.5], side: s });
        for (const s of 'LR') R.push({ part: 'door2' + s, x: [-0.81, XE0], bands: ['side', 'window'], y: [0.29, 1.5], side: s },
          { part: 'door2' + s, x: [XE1, -0.81], bands: ['side', 'window'], y: [0.72, 1.5], side: s });   // (over the rear arch)
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.672, 1.688], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.672, 1.688], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.27, 2.4], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperF', x: [1.688, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.39], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperR', x: [-2.4, -1.66], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.688], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [1.672, 1.688], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });
        R.push({ part: 'hood', x: [0.8, 1.672], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.48], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const XD0 = 0.66, XD1 = -0.24, XE0 = -0.32, XE1 = -1.0, XQ = -1.26;
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the side glass from the D-pillar to the A-pillar; the sills a shade darker between the arches; the
        //      windscreen and the raked hatch's window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < XD0 ? G : P;                // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the door windows and the quarter window; the D-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the rear doors' and the quarter window's divider,
        //      the A-pillar's foot in paint ----
        LD.band([[XQ, 0], [XD0, 0], [XD0, 0.06], [XQ, 0.06]], B, null, 0.009);
        LD.band([[XQ, 0.915], [0.12, 0.915], [0.12, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);
        LD.band([[XE0 - 0.01, 0], [XD1 + 0.01, 0], [XD1 + 0.01, 0.975], [XE0 - 0.01, 0.975]], B, null, 0.009);   // the B-pillar
        LD.band([[XE1 - 0.03, 0], [XE1 + 0.015, 0], [XE1 + 0.015, 0.975], [XE1 - 0.03, 0.975]], B, null, 0.009);   // the rear door's rear frame
        LD.band([[XQ, 0], [XQ + 0.05, 0], [XQ + 0.05, 1], [XQ, 1]], B, null, 0.009);   // the quarter window's rear frame
        LD.band([[0.16, 0.9], [XD0, 0.15], [XD0, 1], [0.12, 1]], P, null, 0.01);   // the A-pillar
        LD.band([[XD0 - 0.005, 0], [0.79, 0], [XD0 - 0.005, 0.2]], B, null, 0.009);   // the black triangle at the mirror's foot
        for (const sd of [-1, 1]) {
          const path = [-1.46, 0.12, 0.79].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          if (K.hi) K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.79, -0.62], [0.83, -0.66], [0.83, 0.66], [0.79, 0.62]], B, 0.006);   // (the cowl's scuttle panel)
        // ---- the side: a crease along the doors under the belt (a shade over and under it), the shut lines, the handles, the repeaters,
        //      the fuel cap (no stripe: the garage's over the top only: K.deli, mounts.crte) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        if (K.hi) LD.side([[XQ + 0.05, 0.78], [1.5, 0.79], [1.5, 0.797], [XQ + 0.05, 0.787]], K.shade(P, 1.12), null, 0.005);   // (the shoulder's light edge)
        if (K.hi) LD.side([[XQ + 0.05, 0.771], [1.5, 0.781], [1.5, 0.787], [XQ + 0.05, 0.777]], K.shade(P, 0.78), null, 0.005);
        for (const x of [XD0, XD1, XE0]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.88], [x - 0.006, 0.88]], D, null, 0.005);
        LD.side([[XE1 - 0.006, 0.72], [XE1 + 0.006, 0.72], [XE1 + 0.006, 0.9], [XE1 - 0.006, 0.9]], D, null, 0.005);
        LD.side([[-0.81, 0.72], [XE1, 0.72], [XE1, 0.727], [-0.81, 0.727]], D, null, 0.005);   // (the rear door's cut over the arch)
        for (const [xa, xb] of [[1.27, 1.7], [-1.69, -1.39]]) LD.side([[xa, 0.529], [xb, 0.529], [xb, 0.541], [xa, 0.541]], D, null, 0.005);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R';
          K.rect(-0.1, 0.83, sd * 0.737, 0.12, 0.026, B, { dir: fz(sd), host: 'door' + s });
          K.rect(-0.86, 0.83, sd * 0.737, 0.12, 0.026, B, { dir: fz(sd), host: 'door2' + s }); } });
        K.deli('zamasek', () => K.face([0, 1, 2, 3].map(i => [-1.16 + (i === 1 || i === 2 ? 0.05 : -0.05), 0.8 + (i > 1 ? 0.045 : -0.045), 0.734]), D, { host: 'body' }));
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 10 : 5, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], D, [0, 0, sd]); } }, { part: 'body' });   // (black plastic lips)
        }
        // ---- the nose: slim head lamps swept back and up at their outer ends (parts of their own), a slim slot between them over a wide
        //      lower intake in the bumper ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.5;
          K.headLamp(1.687, 0.71, z, 0.08, { pts: [[-0.15, -0.035], [0.12, -0.05], [0.16, 0.0], [0.14, 0.045], [-0.15, 0.03]], d: 0.05, ring: B, ringW: 0.012, host: hz });
          K.rect(1.6835, 0.705, z + sd * 0.005, 0.3, 0.1, [0.05, 0.05, 0.055], { host: hz });   // (its dark surround, leaves with it)
          if (K.hi) K.discX(1.6925, 0.71, z - sd * 0.05, 0.035, 8, [0.7, 0.72, 0.76], 1, { host: hz });
          if (K.hi) K.discX(1.6935, 0.71, z - sd * 0.05, 0.014, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(1.6925, 0.69, z + sd * 0.1, 0.07, 0.022, AMB, { host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 1.6879 - (y - 0.54) * 0.0581, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.489 + i * 0.0187, 0.489 + (i + 1) * 0.0187, 0.43, -0.035), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.489, 0.42], [0.489, 0.695], [0.783, 0.7], [0.808, 0.42]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            for (const [a, b] of [[-0.3195, -0.16], [-0.1598, -0.0001], [0.0001, 0.1598], [0.16, 0.3195]]) face([[x(0.555) + 0.007, 0.555, a], [x(0.555) + 0.007, 0.555, b], [x(0.79) + 0.007, 0.79, b], [x(0.79) + 0.007, 0.79, a]], P, [1, 0, 0]);
            // (four strips: it crumples in a knock, and each lies inside one column of the near body's coarse grid (rdPmCoarse) and drops out of it: that body's triangles stay as few as they were)
            face(q(0.555, 0.79, 0.3195, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.grille(1.692, 0.72, 0, 0.5, 0.045, { slats: 1 });
          });
        });
        K.part('bumperF', () => {
          K.grille(1.703, 0.33, 0, 0.98, 0.15, { slats: K.hi ? 3 : 2 });
          K.rect(1.704, 0.45, 0, 0.34, 0.09, WH);
          for (const sd of [-1, 1]) K.rect(1.7, 0.34, sd * 0.57, 0.13, 0.08, D);   // (the fog lamps' blanks)
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.42, 0.73, sd * 0.733, 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.64, 0.19, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.63, 0.2, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));   // (a flat bonnet; the garage's in its place: mounts.hauba)
        K.deli('relijske_luci', () => {});
        for (const z of [-0.3, 0.22]) K.bar([0.835, L.topY(0.835, z - 0.22) + 0.012, z - 0.22], [0.79, L.topY(0.79, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.62, 0.99, sd * 0.8, { col: P, arm: B, w: 0.1, h: 0.08, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the roof spoiler: a short lip over the hatch's glass, the high brake lamp in its trailing face ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.48, W = 0.55, f = 0.12, o = 0.05, k = 0.016, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin((K.hi ? [-W, -W + 0.05, -0.25, 0.25, W - 0.05, W] : [-W, -0.25, 0.25, W]).map((z, i, a) => prof(z, i === 0 || i === a.length - 1 ? 0.35 : 1)), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.22, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.33, 1.48, -0.5], [-1.33, 1.48, 0.5]] });
        // ---- the tail: wide lamps wrapping round the corners under the hatch's glass (parts of their own), a black garnish between them
        //      on the tailgate, the plate and the wiper on the tailgate ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.565;
          K.tailLamp(-1.642, 0.8, z, 0.26, 0.12, { host: tp });
          K.rect(-1.662, 0.8, z, 0.256, 0.116, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-1.661, 0.765, z - sd * 0.06, 0.1, 0.03, WH, { dir: '-x', host: tp });   // (the reversing lamp's strip)
          K.rect(-1.661, 0.835, z + sd * 0.05, 0.11, 0.03, AMB, { dir: '-x', host: tp });
          K.rect(-1.6, 0.8, sd * (L.prop(-1.6, 'w') + 0.004), 0.1, 0.1, RED, { dir: fz(sd), host: tp }); } });   // (the wrap round the corner)
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.661, 0.8, 0, 0.6, 0.09, D, { dir: '-x' })));
        K.box(-1.663, 0.62, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.66, 0.925, 0], n ? [-1.659, 0.93, 0.32] : [-1.56, 1.2, 0.3], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-1.694, 0.42, sd * 0.55, 0.12, 0.035, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.25, -0.42, 0.026, 0.18, { n: K.hi ? 8 : 6, part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.12, 0.36);
          K.box(-1.12, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.12, y0 + 0.012, 0.36], [-1.42, 1.53, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.655, -1.39, 0.655, 0.226], [-1.39, -0.81, 0.52, 0.2], [-0.81, 0.69, 0.672, 0.186], [0.69, 1.27, 0.52, 0.19], [1.27, 1.686, 0.645, 0.226]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.83, 0.91, -0.6], [0.83, 0.91, 0.6]);
        K.hinge('trunk', [-1.49, 1.43, -0.5], [-1.49, 1.43, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.65, 0.4, sd * 0.73], [0.65, 0.88, sd * 0.73]);
        // ---- Visoki: the handles' grips, the shut lines (the bonnet's, the doors' at the sill, the tailgate's), the plates framed ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of [[-0.1, 'door'], [-0.86, 'door2']]) K.box(x, 0.821, sd * 0.744, 0.1, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.84, sd * 0.655], [1.63, sd * 0.645], [1.63, sd * 0.652], [0.84, sd * 0.662]], D, 0.004);
          LD.side([[-0.81, 0.33], [XD0, 0.33], [XD0, 0.337], [-0.81, 0.337]], D, null, 0.005);
          K.rect(-1.664, 0.548, 0, 1.12, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.7035, 0.45, 1, 'bumperF', 0.34, 0.09], [-1.666, 0.675, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.27, 1.12, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.24, 0.95, 0.15], feet: [0.6, 0.3, 0.11], suit: [0.3, 0.34, 0.42], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin; the B- and the D-pillar's posts;
        //      the four across the bay, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.3, 0.31, 0.34], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // the carpet over the floor, the tunnel up the middle
          K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]], CARP, IN);
          K.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the vents, the radio with its lit display and knobs, the
          // heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(0.5, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            if (K.hi) K.discX(0.418, 0.79, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, 0.79, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          if (K.hi) for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696, dz, 0.011, 6, PL3, -1, IN);
          if (K.hi) for (const dz of [-0.07, 0, 0.07]) K.discX(0.41, 0.63, dz, 0.018, 8, PL3, -1, IN);
          if (K.hi) for (const sd of [-1, 1]) { K.discX(0.417, 0.78, sd * 0.56, 0.04, 8, PL3, -1, IN); K.discX(0.415, 0.78, sd * 0.56, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          face([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.29, 0.95, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.47, 0.81, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            K.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          K.box(-1.0, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.45, -0.5], [-1.2, 0.45, 0.5], [-1.3, 0.98, 0.49], [-1.3, 0.98, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.29, 0.93, sd * 0.28 - 0.09], [-1.29, 0.93, sd * 0.28 + 0.09], [-1.31, 1.02, sd * 0.28 + 0.085], [-1.31, 1.02, sd * 0.28 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.34, 0.93, 0.62], [-1.34, 0.93, -0.62], [-1.62, 0.93, -0.6], [-1.62, 0.93, 0.6]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake
          K.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.42, 0], [0.2, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.44, 0], [0.17, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          if (K.hi) K.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a grey insert, the arm rest, the pull, the speaker; the rear doors' likewise
          for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R', z = sd * 0.675, dir = sd < 0 ? 'z' : '-z';
            for (const [host, x0, w] of [['door' + s, 0.21, 0.85], ['door2' + s, -0.62, 0.6]]) { const oo = { inner: true, host };
              K.rect(x0, 0.7, z, w, 0.32, PL, Object.assign({ dir }, oo));
              K.rect(x0 - 0.04, 0.72, z - sd * 0.002, w * 0.75, 0.12, [0.32, 0.33, 0.36], Object.assign({ dir }, oo));
              K.box(x0 - 0.06, 0.62, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
              K.rect(x0 + w * 0.3, 0.44, z - sd * 0.003, 0.13, 0.11, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.28, 0.92, sd * 0.68], [-0.28, 1.42, sd * 0.56], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.34, 0.92, sd * 0.66], [-1.4, 1.41, sd * 0.52], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.24, 0.3, 0, { l: 0.4, w: 0.62, h: 0.36 });
        K.box(1.24, 0.69, 0, 0.3, 0.05, 0.42, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(0.98, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => K.cyl([1.0, 0.56, -0.43], [1.0, 0.7, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.15, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.92, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off, as in a real car with its bumper torn away):
        //      the radiator support's panel across the nose, its posts by the fenders, the radiator in front of it (fins across), the
        //      frame rails' ends with the steel crash bar on them, the cross member under it, the inner aprons closing the arches' fronts:
        //      no hollow nose. The tail likewise: the rear panel behind the bumper, its crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.56, 0.37, 0, 1.3, 0.3, K.shade(P, 0.62), od('x'));   // (the support panel, the posts and the aprons in the body's paint, darker: steel)
          K.box(1.6, 0.27, 0, 0.05, 0.41, 0.86, 0, [0.42, 0.44, 0.47], null, true, o);   // (the radiator's core, aluminium; dark fins across it)
          for (const y of [0.34, 0.42, 0.5, 0.58]) K.rect(1.6265, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.586, 0.375, sd * 0.645, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.54, 0.365, sd * 0.675, 0.13, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.57, 0.37, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.585, 0.225, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.6, 0.37, 0, 1.3, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash, so the
        //      driver never looks under the short bonnet into the nose (the road, the wheel tubs) above the cockpit's own dashboard ----
        { const A = [0.8, 0.945, 0], E = [0.55, 0.855, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.8, 0.945, sd * 0.26], C = [0.79, 0.905, sd * 0.68], D = [0.55, 0.855, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
