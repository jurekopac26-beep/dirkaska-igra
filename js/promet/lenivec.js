/* Prometno vozilo 'lenivec' (Promet JA, docs/promet-juzna-amerika.md) — LENIVEC: skatlast hatchback s 3 vrati v slogu 80. in 90. let,
   3.8 m, v prometu na juznoameriskih progah; uporabnik ga ne izbere. Lastna oblika (brez znakov, mask, linij ali imen znamk): okrogli
   zarometi na nosu v barvi karoserije, pokoncna zadnja vrata, crni odbijaci in zascitna letev po boku, pokoncne zadnje luci z oranznim
   delom spodaj. Podrobnost in poskodbe kot KOLIBRI (docs/avti-kolibri.md). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'lenivec', name: 'LENIVEC', cat: 'mali', ord: 102, traffic: 'ja',
    colors: [0xf4f4f0, 0xeceae2, 0xe2e4e4, 0xf0ece0],   // (bele in svetle; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Škatlast hatchback s 3 vrati v prometu Južne Amerike.',
    phys: { mass: 880, a: 1.115 * 0.325 / 0.29, b: 1.12 * 0.325 / 0.29, kI: 1.0, kw: 40, redline: 6000, idle: 850, gears: [3.45, 1.94, 1.29, 0.97, 0.8], final: 4.6, rw: 0.27, cDrag: 0.4, len: 3.8, wid: 1.6, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },   // (roof0: its roof caved in
      // from the first per cent of damage, more with every one: core.js roofOf)
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 1, grip: 5, weight: 10, drift: 5 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.31, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.96, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.05, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.05, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.52, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.52, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 0.95, turbo: 0, loud: 0.75 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'nose panel' },
    parts: { set: 'car', ht: 1.42, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face)
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.64, f: 0.39 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.64, f: 0.39 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.35, h: 0.08, lx: 0.99, lz: 0, y: 0.67 },
        // (the tail lamps likewise, out of their strips on the rear quarters; the number plate and the rear wiper mounted on the tailgate
        // (on: they turn with it when it hangs open, go with it when it goes), off before it opens (0.6 x 0.78); the front wipers on the
        // cowl after the bumper; the aerial on the roof's right rear: a side swipe or a rear right corner snaps it)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: -0.82, f: 0.42 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: 0.82, f: 0.42 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.4, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.23, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.49, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.74, lz: 0.49, f: 1.0 },
      },
      // (where the look has them, a lost one flies off from there: the tailgate is the near-vertical tail, the bonnet flat, the mirrors
      // at the door glass's front corner; the doors by their ranges' middles: on the road they lie as tall as their h says)
      over: { hood: { lx: 0.74, y: 0.8, h: 0.05 }, trunk: { lx: -0.98, y: 0.95 }, doorL: { lx: 0.115, y: 0.8 }, doorR: { lx: 0.115, y: 0.8 },
        mirrorL: { lx: 0.4, y: 0.94 }, mirrorR: { lx: 0.4, y: 0.94 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { inner: 1450 }, budgetHi: { inner: 1800 },   // (its cabin: the dashboard with its dials, the wheel, the buckets, the doors' cards: the inner block over a car's 800 / 1200; drawn only once a door opens, a pane breaks or a part is off; the last 50 of the inner block: the openings behind the lamps and the grille)
      body: { len: 3.8 * 0.29 / 0.325, wid: 1.47, door: [0.79, -0.4], bumpY: [0.515, 0.515],   // (len: the arches' half 0.29 in look units)
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.69, 0.7, 0.24, 0.505, 0.6, 0.515, 0.004, 'b', 0.1],        // the rear bumper's face (the cap, black)
          [-1.675, 0.714, 0.225, 0.515, 0.575, 0.53, 0.006, 'b', 0.1],        // its top: the tailgate's lower panel from here, the lamp strips beside it
          [-1.665, 0.717, 0.22, 0.855, 0.575, 0.87, 0.008, 'gr', 0.1],        // the rear window's foot (the tailgate near upright)
          [-1.6, 0.727, 0.2, 0.875, 0.585, 1.375, 0.04, 'r', 0.07],           // the roof's rear edge
          [-1.38, 0.732, 0.185, 0.875, 0.6, 1.39, 0.045, 'r', 0.085],         // the C-pillar's front (broad, in paint): the quarter window from here
          [0.2, 0.737, 0.18, 0.855, 0.615, 1.395, 0.045, 'gf', 0.09],         // the windscreen's top (the roof flat and high: a box)
          [0.825, 0.737, 0.18, 0.855, 0.7, 0.895, 0.045, 'b', 0.09],          // its base (the cowl, on the front arch's rear end): the bonnet
          [1.64, 0.718, 0.19, 0.785, 0.67, 0.8, 0.012, 'b', 0.08],            // the bonnet's front edge (flat, a little falling)
          [1.672, 0.712, 0.22, 0.78, 0.664, 0.795, 0.008, 'b', 0.1],          // the lamp face's top
          [1.688, 0.707, 0.225, 0.515, 0.658, 0.525, 0.004, 'b', 0.1],        // its foot: the front bumper's top
          [1.7, 0.697, 0.235, 0.505, 0.638, 0.515, 0.002, 'b', 0.1]],         // the bumper's face (the cap, black)
        // (yb + tuck = 0.27, the hubs' height, by both axles: the arches are half circles (0.825 / 1.405, -1.41 / -0.83); the windscreen's
        // ends share their crown: its edge panels untwisted, the pane over them never cut by the frame's diagonal)
        eye: { x: -0.36, y: 1.19, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 4, w: 0.16, seg: 32, segHi: 64, rim: [0.72, 0.73, 0.75], cap: [0.5, 0.5, 0.52], gap: 0.055 },   // (plain steel wheels, four broad holes, a grey cap)
      regions: (std) => {
        const XD0 = 0.79, XD1 = -0.4, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 1.12], y: [0.59, 1.12], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.29, 1.4], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.672, 1.688], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.672, 1.688], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.405, 2.4], bands: ['tuck', 'side'], y: [-1, 0.515] }, { part: 'bumperF', x: [1.688, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.41], bands: ['tuck', 'side'], y: [-1, 0.515] }, { part: 'bumperR', x: [-2.4, -1.675], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.688], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.672, 1.688], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.4], side: s });   // (the rear quarters: the body's, never off)   // (the lamp strips, the D-pillars)
        R.push({ part: 'hood', x: [0.825, 1.672], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.4, -1.6], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), BM = [0.15, 0.15, 0.16];   // (BM: the bumpers' and the rub strip's black plastic)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the side glass (from the C-pillar to the A-pillar), the tail lamps' strips black, the bumpers' tops black
        //      plastic, the sills a shade darker between the arches; the windscreen and the tailgate's window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (k === 0 || k === 9) return BM;                             // (the bumpers' tops)
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' strips)
            if (kind === 'gf') return at.x < 0.79 ? G : P;               // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the quarter window and the door's; the D-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the tailgate's window; else the roof, the bonnet)
        }, { caps: { front: { col: BM, low: 'bumperF', high: 'bumperF' }, rear: { col: BM, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });   // (the windscreen shaded as if curved; the tailgate's window not down: seen from above it would mirror the ground)
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the A-pillar's foot in paint. The black frames all at one
        //      height, their tops under the roof's bead by the B-pillar, up to the crease at the C-pillar; the belt and the quarter window's
        //      rear frame 2 cm onto the C-pillar (the quarter window a plain rectangle, its rear edge upright) ----
        const XQ = -1.4;
        LD.band([[XQ, 0], [0.79, 0], [0.79, 0.06], [XQ, 0.06]], B, null, 0.009);                 // along the belt
        LD.band([[XQ, 0.915], [0.2, 0.915], [0.2, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[-0.49, 0], [-0.38, 0], [-0.38, 0.975], [-0.49, 0.975]], B, null, 0.009);       // the B-pillar (split at the door's edge)
        LD.band([[XQ, 0], [-1.33, 0], [-1.33, 1], [XQ, 1]], B, null, 0.009);                     // the quarter window's rear frame
        LD.band([[0.24, 0.86], [0.79, 0.04], [0.79, 1], [0.2, 1]], P, null, 0.01);              // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl (the drip rail's
        //      moulding: the slab's sharp edge catches the light round); the cowl's black scuttle panel at the windscreen's foot ----
        for (const sd of [-1, 1]) {
          const path = [-1.57, 0.2, 0.8].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.815, -0.62], [0.855, -0.66], [0.855, 0.66], [0.815, 0.62]], B, 0.006);
        // ---- the side: the black plastic: the rub strip between the arches (to their lips), the bumpers' sides behind the rear wheel and
        //      ahead of the front one (flat strips from the arch's lip to the end, split where the side bends); the shut lines, the handles,
        //      the repeaters, the fuel cap ----
        //      (the garage's racing stripes over the top with it: K.deli, mounts.crte; the rub strip stays, the car's own)
        K.deli('crte', () => {}, () => { const R1 = 0.375, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.27) * (y - 0.27))) / K.sx, xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          LD.side([[xr + s(0.43), 0.43], [xf - s(0.43), 0.43], [xf - s(0.495), 0.495], [xr + s(0.495), 0.495]], BM, null, 0.006);
          const y0 = 0.28, y1 = 0.512, strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
            face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], BM, [0, 0, sd], { part }); } };
          strip([[-1.684, -1.684], [-1.675, -1.675], [-1.6, -1.6], [xr - s(y0), xr - s(y1)]], 'bumperR');
          strip([[xf + s(y0), xf + s(y1)], [1.64, 1.64], [1.672, 1.672], [1.684, 1.684]], 'bumperF'); });
        // (the garage's decals, sun strip and calipers: K.deli, mounts.nalepke, soncni_pas, celjusti)
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.79, -0.4]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.86], [x - 0.006, 0.86]], D, null, 0.005);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.3, 0.775, sd * 0.741, 0.14, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the garage's doors: mounts.vrata)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.2 + Math.cos(i * Math.PI / 3) * 0.045, 0.72 + Math.sin(i * Math.PI / 3) * 0.045, 0.737]), D, { host: 'body' }));   // (the fuel cap; the garage's in its place: mounts.zamasek)
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, round with the round tyres (the loft cuts the arch in
        //      six), a shade under the paint; one primitive each, the body's (the fenders never come off) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });   // (by name: by its point the front one would be the mirror's)
        }
        // ---- the nose: one big round head lamp each side on the lamp face in paint (parts of their own: ring, lens, reflector and bulb
        //      leave together, a dark socket stays), a narrow slot between them over the lamps' middle (in the nose panel: a part of its own too) ----
        //      (the garage's head lamps in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.47;
          K.headLamp(1.687, 0.655, z, 0.092, { ring: B, host: hz, n: 14 });
          K.discX(1.6835, 0.655, z, 0.108, 14, [0.05, 0.05, 0.055], 1, { host: hz });   // (its dark surround, leaves with it)
          K.discX(1.6925, 0.655, z, 0.064, 12, [0.7, 0.72, 0.76], 1, { host: hz });         // (the reflector's bowl behind the lens, the bulb in it)
          K.discX(1.6935, 0.655, z, 0.022, 8, [1, 0.99, 0.94], 1, { host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 1.6879 - (y - 0.53) * 0.0581, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.479 + i * 0.0187, 0.479 + (i + 1) * 0.0187, 0.43, -0.035), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.479, 0.42], [0.479, 0.663], [0.793, 0.654], [0.798, 0.42]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            for (const [a, b] of [[-0.345, -0.199], [-0.1987, -0.0001], [0.0001, 0.1987], [0.199, 0.345]]) face([[x(0.545) + 0.007, 0.545, a], [x(0.545) + 0.007, 0.545, b], [x(0.785) + 0.007, 0.785, b], [x(0.785) + 0.007, 0.785, a]], P, [1, 0, 0]);
            // (four strips: it crumples in a knock, and each lies inside one column of the near body's coarse grid (rdPmCoarse) and drops out of it: that body's triangles stay as few as they were)
            face(q(0.545, 0.785, 0.345, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.grille(1.69, 0.71, 0, 0.6, 0.042, { slats: 1 });
          });
        });
        // ---- the front bumper: its intake, the plate; the indicators (on the bumper, the repeaters on the fenders), the black lips under
        //      the bumpers (the garage's: K.deli, mounts.zmigavci, mounts.aero) ----
        K.part('bumperF', () => {
          K.grille(1.703, 0.3, 0, 0.7, 0.05, { slats: 1, col: [0.06, 0.06, 0.065] });
          K.rect(1.704, 0.4, 0, 0.34, 0.1, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.703, 0.42, sd * 0.53, 0.14, 0.05, AMB, { part: 'bumperF' });
          K.rect(1.25, 0.67, sd * 0.737, 0.05, 0.03, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.64, 0.19, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.63, 0.2, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: flat, no scoop (the garage's bonnet in its place: K.deli, mounts.hauba) ----
        K.part('hood', () => K.deli('hauba', () => {}));
        // ---- the garage's extra lamps (none stock: K.deli, mounts.relijske_luci) ----
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.3, 0.22]) K.bar([0.86, L.topY(0.86, z - 0.22) + 0.012, z - 0.22], [0.815, L.topY(0.815, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.68, 0.95, sd * 0.8, { col: B, w: 0.11, h: 0.09, d: 0.12, crack: 1 }); });   // (crack: its glass breaks, it folds in: Razbijanje · nov način; the garage's: mounts.ogledala)
        // ---- the roof (the garage's: a sunroof in it, mounts.streha; a scoop on it, mounts.stresna_zajemalka; a wing, mounts.krilo;
        //      stock: none) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: the lamps in their strips on the rear quarters (parts of their own: the lit lens, its dark copy in the body behind
        //      it (a smashed lamp's, the piece's face), the amber top and the ribs leave together; the strip stays, black), the garnish
        //      on the tailgate between them; the number plate (a thin plate) and the wiper mounted on the tailgate (parts of their own) ----
        //      (the garage's tail lamps, tailgate and exhaust in their places: K.deli, mounts.zadnje_luci, prtljaznik, auspuh)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.6;   // (upright, the amber block under the red)
          K.tailLamp(-1.652, 0.705, z, 0.16, 0.19, { host: tp });
          K.rect(-1.672, 0.705, z, 0.156, 0.186, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (3 mm behind the lit face: unseen while it is there)
          K.rect(-1.676, 0.578, z, 0.156, 0.06, AMB, { dir: '-x', host: tp });
          for (const y of [0.66, 0.75]) K.rect(-1.677, y, z, 0.16, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (the lens' ribs)
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.672, 0.825, 0, 0.8, 0.04, D, { dir: '-x' })));
        K.box(-1.674, 0.64, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        // (the garage's louvres over the window: K.deli, mounts.zaluzije; the wiper then parked along the window's foot, under them)
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.678, 0.865, 0], n ? [-1.677, 0.871, 0.32] : [-1.645, 1.12, 0.34], 0.01, B, { n: 4, part: 'wiperRear' })));   // (its pivot on the panel under the glass; 2 cm off the glass: over a broken window's crack decal)
        // ---- the rear bumper: the reflectors (its black valance with the front's lip: aero); the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.694, 0.4, sd * 0.53, 0.14, 0.04, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.25, -0.42, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's on the bumpers, behind the wheels)
        // ---- the aerial (a part of its own): a foot on the roof's rear, the whip raked far back (the showroom frames the car by its
        //      height); it sinks with a crushed roof (the garage's antennas in its place: K.deli,
        //      mounts.antena) ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.25, 0.36);
          K.box(-1.25, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.25, y0 + 0.012, 0.36], [-1.57, 1.45, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan under the whole car, narrowed between the wheels over the axles (no seeing the road
        //      through the car from a low angle or through an open door) ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.672, -1.41, 0.655, 0.226], [-1.41, -0.83, 0.52, 0.2], [-0.83, 0.825, 0.672, 0.186], [0.825, 1.405, 0.52, 0.19], [1.405, 1.686, 0.645, 0.226]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.85, 0.91, -0.6], [0.85, 0.91, 0.6]);
        K.hinge('trunk', [-1.6, 1.37, -0.5], [-1.6, 1.37, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.78, 0.4, sd * 0.73], [0.78, 0.85, sd * 0.73]);
        // ---- Visoki (Nastavitve · Detajli avtov; the player's and the showroom's car on a computer): the small details (no badges): the
        //      handles raised out of their recesses; the shut lines (the bonnet's along the fenders, the doors' at the sill, the tailgate's
        //      over the bumper); a black rubber trim along the belt; the plates framed, dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.3, 0.765, sd * 0.748, 0.12, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });   // (the handles' grips: the stock doors')
          for (const sd of [-1, 1]) LD.top([[0.86, sd * 0.66], [1.63, sd * 0.65], [1.63, sd * 0.657], [0.86, sd * 0.667]].map(([x, z]) => [x, z]), D, 0.004);   // (the bonnet's shut lines)
          LD.side([[-0.4, 0.33], [0.79, 0.33], [0.79, 0.337], [-0.4, 0.337]], D, null, 0.005);   // (the doors' at the sill)
          K.rect(-1.676, 0.53, 0, 1.12, 0.006, D, { dir: '-x', host: 'trunk' });   // (the tailgate's over the bumper)
          LD.band([[-1.38, 0.06], [0.79, 0.06], [0.79, 0.085], [-1.38, 0.085]], D, null, 0.01);   // (the rubber trim on the belt)
          for (const [x, y, dir, host, w, h] of [[1.7035, 0.4, 1, 'bumperF', 0.34, 0.1], [-1.677, 0.64, -1, 'plate', 0.32, 0.11]]) {   // (the plates: a dark frame, four bars)
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.27, 1.1, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.24, 0.95, 0.15], feet: [0.6, 0.3, 0.11], suit: [0.3, 0.38, 0.5], helmet: [0.3, 0.22, 0.16] });   // (Visoki: the driver at the wheel, left, in a shirt, bareheaded; the hands' and feet's z: out from the middle)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin; the B- and the C-pillar's posts;
        //      the four across the bay, the radiator behind the slot ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.3, 0.34, 0.42], SEAT2 = [0.13, 0.14, 0.16];   // (grey-blue cloth)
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
            K.discX(0.418, 0.79, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, 0.79, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.41, 0.63, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.417, 0.78, sd * 0.56, 0.04, 8, PL3, -1, IN); K.discX(0.415, 0.78, sd * 0.56, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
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
          // the front seats: plain, grey-blue cloth with dark bolsters, a headrest each; the belts across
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
          K.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a cloth insert, the arm rest, the pull, the window's crank, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.675, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.2, 0.68, z, 0.95, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.15, 0.7, z - sd * 0.002, 0.72, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.12, 0.6, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.45, 0.76, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.42, 0.42, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.15, 0.7, z - sd * 0.004], [-0.1, 0.66, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them; inside the pillars as they lean in)
          K.bar([-0.385, 0.87, sd * 0.68], [-0.385, 1.32, sd * 0.56], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.5, 0.87, sd * 0.66], [-1.53, 1.33, sd * 0.53], 0.04, D, { n: 4, inner: true, part: 'body' });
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
