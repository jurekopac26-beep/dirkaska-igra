/* Prometno vozilo 'veverica' (Promet ZEV, docs/promet-zev.md) — VEVERICA: mali hatchback s petimi vrati, 4.05 m, v prometu na
   progah Zahodne Evrope (druga najpogostejsa vrsta: docs/promet-zev.md); uporabnik ga ne izbere. Razred in mere po statistiki
   registracij, oblika svoja: zaobljeni solzasti zarometi, potegnjeni nazaj, sestkotna spodnja maska z mrezo, nizji nos, streha, ki se
   zadaj spusti, zadnje luci v obliki bumeranga, ki segajo na vrata prtljaznika. Videz v KOLIBRIJEVIH enotah, raztegnjen na phys. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'veverica', name: 'VEVERICA', cat: 'mali', ord: 122, traffic: 'zev',
    colors: [0x949aa0, 0xf2f2ee, 0xc8402e, 0x6a8fbf],   // (siva najpogostejša, bela, rdeča, modra; po KBA 2025 in SMMT 2025, docs/promet-zev.md; črne ni: core.js prometBad)
    drive: 'FF',
    desc: 'Mali hatchback s petimi vrati v prometu Zahodne Evrope.',
    phys: { mass: 1150, a: 1.2545, b: 1.338, kI: 1.1, kw: 70, redline: 6500, idle: 850, gears: [3.73, 2.05, 1.32, 0.97, 0.78], final: 4.1, rw: 0.3, cDrag: 0.33, len: 4.05, wid: 1.76, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },   // (roof0: its roof caved in
      // from the first per cent of damage, more with every one: core.js roofOf)
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 2, grip: 4, weight: 7, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.25, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.9, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.1, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.1, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.38, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.38, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 0, loud: 0.7 },
    partNames: { grille: 'front grille', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.5, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.84, lz: 0, f: 0.94 },
        // (the grille between the lamps: a part of its own, as a race car's: it comes off in a head-on hit together with the lamps)
        grille: { z: 0, th: 0.4, m: 1.5, r: 0.18, h: 0.04, lx: 0.99, lz: 0, y: 0.74 },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.64, f: 0.49 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.64, f: 0.49 },
        // (the tail lamps upright on the rear corners; the number plate and the rear wiper on the tailgate (on: they turn with it when it
        // hangs open, go with it when it goes); the front wipers on the cowl; the aerial on the roof's right rear)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: -0.8, f: 0.56 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: 0.8, f: 0.56 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.37, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.23, f: 0.6, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.5, lz: -0.05, f: 0.59 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.74, lz: 0.49, f: 1.0 },
      },
      // (where the look has them: the hatch the steep tail, the bonnet short, the mirrors at the door glass's front corner)
      over: { hood: { lx: 0.74, y: 0.9, h: 0.05 }, trunk: { lx: -0.97, y: 1.0 }, doorL: { lx: 0.16, y: 0.9 }, doorR: { lx: 0.16, y: 0.9 },
        mirrorL: { lx: 0.4, y: 1.05 }, mirrorR: { lx: 0.4, y: 1.05 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin: drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 3.39, wid: 1.47, door: [0.72, -0.17], bumpY: [0.555, 0.555],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.69, 0.7, 0.27, 0.535, 0.6, 0.545, 0.004, 'b', 0.03],        // the rear bumper's face (the cap)
          [-1.665, 0.715, 0.25, 0.55, 0.585, 0.56, 0.006, 'b', 0.05],          // its top: the hatch's lower panel from here, the lamps' corners beside it
          [-1.645, 0.72, 0.24, 0.955, 0.575, 0.97, 0.008, 'gr', 0.06],         // the rear window's foot
          [-1.42, 0.73, 0.22, 0.985, 0.56, 1.38, 0.035, 'r', 0.08],             // the roof's rear edge (the spoiler over it)
          [-1.12, 0.735, 0.2, 0.975, 0.585, 1.42, 0.04, 'r', 0.1],            // the D-pillar's front: the side glass from here
          [0.0, 0.74, 0.2, 0.945, 0.605, 1.435, 0.04, 'gf', 0.1],               // the windscreen's top
          [0.82, 0.74, 0.2, 0.92, 0.7, 0.935, 0.04, 'b', 0.1],                 // its base (the cowl): the bonnet
          [1.6, 0.72, 0.21, 0.82, 0.665, 0.835, 0.012, 'b', 0.09],             // the bonnet's front edge
          [1.672, 0.715, 0.23, 0.8, 0.655, 0.815, 0.008, 'b', 0.07],          // the lamp face's top (near upright: the tall short nose)
          [1.688, 0.71, 0.245, 0.56, 0.65, 0.57, 0.004, 'b', 0.055],           // its foot: the front bumper's top
          [1.7, 0.7, 0.26, 0.54, 0.63, 0.55, 0.002, 'b', 0.04]],               // the bumper's face (the cap)
        // (yb + tuck = 0.3, the hubs' height, by both axles: the arches half circles, their ends 0.75 / 1.35, -1.42 / -0.82)
        eye: { x: -0.36, y: 1.17, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.19, seg: 32, segHi: 64, rim: [0.68, 0.69, 0.72], cap: [0.3, 0.3, 0.32], gap: 0.054 },
      regions: (std) => {
        const XD0 = 0.72, XD1 = -0.17, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 1.1], y: [0.7, 1.22], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.32, 1.5], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.672, 1.688], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.672, 1.688], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.35, 2.4], bands: ['tuck', 'side'], y: [-1, 0.555] }, { part: 'bumperF', x: [1.688, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.42], bands: ['tuck', 'side'], y: [-1, 0.555] }, { part: 'bumperR', x: [-2.4, -1.665], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.688], bands: ['tuck', 'side', 'window'], y: [-1, 1.05], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.672, 1.688], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });   // (the rear doors and quarters: the body's)
        R.push({ part: 'hood', x: [0.82, 1.672], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.4, -1.42], bands: ['window', 'edge', 'crown'], top: true });   // (the hatch: its window and its lower panel)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the side glass from the D-pillar to the A-pillar, the sills a shade darker between the arches; the
        //      windscreen and the hatch's window the loft's top there, in glass (at.x in metres, the arches in look units) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          const x = at.x / K.sx;
          if (e === 0 || e === 8) return at.arch ? B : x > XA && x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return x < 0.72 ? G : P;                  // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the side glass; the D-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the hatch's window; else the roof, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass (along the belt, under the roof's edge), the B-pillar black, the frame
        //      between the rear door's glass and the quarter's; the quarter a triangle under a rising belt (paint), the A-pillar in paint ----
        const XQ = -1.14;
        LD.band([[XQ, 0], [0.72, 0], [0.72, 0.06], [XQ, 0.06]], B, null, 0.009);                  // along the belt
        LD.band([[XQ, 0.915], [0.0, 0.915], [0.0, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[-0.24, 0], [-0.13, 0], [-0.13, 0.975], [-0.24, 0.975]], B, null, 0.009);        // the B-pillar (over the front door's edge)
        LD.band([[-0.93, 0], [-0.86, 0], [-0.86, 0.975], [-0.93, 0.975]], B, null, 0.009);        // the rear door's glass's rear frame
        LD.band([[XQ, 0], [-1.08, 0], [-1.08, 1], [XQ, 1]], B, null, 0.009);                      // the quarter window's rear frame
        LD.band([[XQ, 0], [-0.93, 0], [XQ, 0.42]], P, null, 0.01);                                 // the belt's kick up to the D-pillar
        LD.band([[0.04, 0.86], [0.72, 0.04], [0.72, 1], [0.0, 1]], P, null, 0.01);                 // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges: a bead in paint along each crease of the roof and down the A-pillar to the cowl; the cowl's black panel ----
        for (const sd of [-1, 1]) {
          const path = [-1.4, 0.0, 0.8].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.81, -0.64], [0.85, -0.68], [0.85, 0.68], [0.81, 0.64]], B, 0.006);
        // ---- the side's sharp lines: the shoulder's crease rising from the front fender to the tail lamps (a dark line),
        //      the doors' lower crease between the arches; no stripe (the garage's: K.deli, mounts.crte) ----
        K.deli('crte', () => {});
        LD.side([[1.6, 0.775], [-1.63, 0.875], [-1.63, 0.887], [1.6, 0.787]], K.shade(P, 0.7), null, 0.006);
        LD.side([[0.7, 0.475], [-0.8, 0.5], [-0.8, 0.509], [0.7, 0.484]], K.shade(P, 0.74), null, 0.006);
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const [x, y0] of [[0.72, 0.36], [-0.17, 0.36], [-0.86, 0.5]]) LD.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, 0.96], [x - 0.006, 0.96]], D, null, 0.007);   // (the doors' shut lines)
        for (const [xa, xb] of [[1.35, 1.7], [-1.69, -1.42]]) LD.side([[xa, 0.549], [xb, 0.549], [xb, 0.561], [xa, 0.561]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.08, 0.885, sd * 0.746, 0.13, 0.026, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the garage's doors: mounts.vrata)
        for (const sd of [-1, 1]) K.rect(-0.76, 0.89, sd * 0.744, 0.12, 0.024, B, { dir: fz(sd), host: 'body' });   // (the rear doors' handles)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.3 + Math.cos(i * Math.PI / 3) * 0.045, 0.82 + Math.sin(i * Math.PI / 3) * 0.045, 0.741]), D, { host: 'body' }));   // (the fuel cap: mounts.zamasek)
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 6, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: two angular head lamps high on the lamp face (parts of their own, their outer corners swept up), a body-colour
        //      panel between them with one slim slot (the garage's head lamps and grille: K.deli, mounts.zarometi, maska) ----
        const HY = 0.73, HZ = 0.47, HP = [[-0.13, -0.035], [0.06, -0.05], [0.15, -0.02], [0.17, 0.045], [0.1, 0.06], [-0.11, 0.03]];
        { // (behind the lamp face, seen once the grille or a lamp is off: dark across the whole opening, 3.5 cm behind the skin in the middle, 4 cm at the lamps, so a dent does not bring paint through it)
          const q = (y, z, d) => [1.688 - (y - 0.574) * 0.0642 - d, y, z], o = { part: 'body', inner: true, sub: 'hole' };
          face([q(0.529, -0.247, 0.035), q(0.529, 0.247, 0.035), q(0.821, 0.247, 0.035), q(0.821, -0.247, 0.035)], [0.07, 0.07, 0.08], [1, 0, 0], o);
          for (const sd of [-1, 1]) face([q(0.529, sd * 0.227, 0.04), q(0.529, sd * 0.638, 0.04), q(0.813, sd * 0.643, 0.04), q(0.821, sd * 0.227, 0.04)], [0.05, 0.05, 0.055], [1, 0, 0], o); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(1.6855, HY, sd * HZ, 0.06, { pts: HP, ring: B, ringW: 0.012, host: hz });
          K.rect(1.6815, HY, sd * (HZ + 0.02), 0.3, 0.1, [0.05, 0.05, 0.055], { host: hz });   // (the lamp's dark rim, which goes with it)
          for (const dz of [-0.06, 0.06]) {   // (behind the lens the main and the dipped beam's bowls, a bulb in each)
            K.discX(1.6905, HY, sd * (HZ + dz), 0.032, 5, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(1.6915, HY, sd * (HZ + dz), 0.016, 4, [1, 0.99, 0.94], 1, { host: hz }); } } });
        K.rect(1.657, 0.745, 0, 0.36, 0.03, K.black, { part: 'body', inner: true, noDent: true });   // (its second face, set back and never dented: a hit in the middle presses the first one behind the sheet)
        K.part('grille', () => K.deli('maska', () => { K.grille(1.684, 0.745, 0, 0.36, 0.03, { slats: 1 }); K.rect(1.6855, 0.775, 0, 0.5, 0.008, K.shade(P, 0.7), { part: 'grille' }); }));   // (a narrow slot between the lamps; a crease over it)
        // ---- the front bumper: the big trapezoid intake (wide at the foot), the plate over it; the indicators upright by the intake's
        //      corners, the repeaters on the fenders, the black lips under the bumpers (K.deli, mounts.zmigavci, mounts.aero) ----
        K.part('bumperF', () => {
          face([[1.7035, 0.27, -0.36], [1.7035, 0.27, 0.36], [1.7035, 0.34, 0.47], [1.7035, 0.43, 0.38], [1.7035, 0.43, -0.38], [1.7035, 0.34, -0.47]], B, [1, 0, 0]);   // (the hexagon intake)
          for (const y of [0.3, 0.33, 0.36, 0.39]) K.rect(1.705, y, 0, 0.7, 0.006, [0.22, 0.22, 0.23]);
          for (const z of [-0.16, 0.16]) K.rect(1.705, 0.35, z, 0.006, 0.14, [0.22, 0.22, 0.23]);   // (its mesh)
          for (const sd of [-1, 1]) { K.discX(1.703, 0.33, sd * 0.6, 0.045, 6, B, 1); K.discX(1.705, 0.33, sd * 0.6, 0.032, 6, [0.92, 0.92, 0.88], 1); }   // (the fog lamps)
          K.rect(1.704, 0.5, 0, 0.34, 0.1, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.704, 0.405, sd * 0.6, 0.08, 0.025, AMB, { part: 'bumperF' });
          K.rect(1.05, 0.8, sd * 0.742, 0.06, 0.02, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.64, 0.215, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.63, 0.235, 0, 0.13, 0.045, 1.26, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));   // (a smooth bonnet: the garage's in its place, mounts.hauba)
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.3, 0.22]) K.bar([0.855, L.topY(0.855, z - 0.22) + 0.012, z - 0.22], [0.81, L.topY(0.81, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.66, 1.05, sd * 0.805, { col: B, w: 0.11, h: 0.09, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the roof spoiler: a short lip on the roof's rear edge over the hatch's window, its trailing face darker, the high brake lamp ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.42, W = 0.55, f = 0.14, o = 0.055, k = 0.018, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.18, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.25, 1.44, -0.5], [-1.25, 1.44, 0.5]] });
        // ---- the tail: tall angular lamps upright on the rear corners (parts of their own: the lit lens, its dark copy behind it, the
        //      amber and the white bars leave together), a darker recess round the plate on the hatch; the plate and the wiper on the hatch ----
        const TP = [[-0.11, -0.1], [-0.01, -0.1], [0.07, -0.02], [0.07, 0.06], [-0.11, 0.06]];   // (the boomerang: wide on the corner, its tip in to the hatch)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.6;
          K.tailLamp(-1.645, 0.84, z, 0.18, 0.16, { pts: TP.map(([u, v]) => [u * sd, v]), host: tp });
          K.rect(-1.659, 0.84, z, 0.17, 0.15, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (behind the lit face: unseen while it is there)
          K.rect(-1.664, 0.79, sd * 0.63, 0.08, 0.025, AMB, { dir: '-x', host: tp });
          K.rect(-1.664, 0.82, sd * 0.63, 0.08, 0.02, WH, { dir: '-x', host: tp });
          K.rect(-1.66, 0.89, sd * 0.42, 0.14, 0.03, [0.85, 0.12, 0.1], { dir: '-x', host: 'trunk' });   // (its tip on the hatch)
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.661, 0.68, 0, 0.44, 0.16, K.shade(P, 0.78), { dir: '-x' })));
        K.box(-1.663, 0.625, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.658, 0.962, 0], n ? [-1.657, 0.968, 0.32] : [-1.54, 1.18, 0.34], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.694, 0.42, sd * 0.54, 0.12, 0.035, RED, { dir: '-x' });
          K.rect(-1.6935, 0.31, 0, 0.9, 0.05, D, { dir: '-x' });   // (its black lower strip)
        });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.26, -0.42, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short fin's foot on the roof, a short whip raked back ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.25, 0.36);
          K.box(-1.25, y0 - 0.004, 0.36, 0.06, 0.022, 0.024, 0, B, null, true);
          K.bar([-1.25, y0 + 0.014, 0.36], [-1.42, 1.5, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.645, -1.42, 0.66, 0.245], [-1.42, -0.82, 0.52, 0.215], [-0.82, 0.75, 0.68, 0.205], [0.75, 1.35, 0.52, 0.21], [1.35, 1.686, 0.65, 0.235]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.85, 0.97, -0.6], [0.85, 0.97, 0.6]);
        K.hinge('trunk', [-1.425, 1.375, -0.5], [-1.425, 1.375, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.71, 0.45, sd * 0.74], [0.71, 0.92, sd * 0.74]);
        // ---- Visoki: the small details. A generic badge (a chrome hexagon, a dark field, a chevron) on the slot and on the hatch; the
        //      handles' grips; the shut lines (the bonnet's, the doors' at the sill, the hatch's over the bumper); the plates framed ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.032, 6, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.024, 6, D, sg, o);
            face([[x + sg * 0.002, y + 0.016, 0], [x + sg * 0.002, y - 0.011, -0.015], [x + sg * 0.002, y - 0.011, 0.015]], CH, [sg, 0, 0], o); };
          badge(1.6905, 0.79, 1, 'body'); badge(-1.658, 0.86, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.08, 0.876, sd * 0.753, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[0.86, sd * 0.66], [1.62, sd * 0.63], [1.62, sd * 0.637], [0.86, sd * 0.667]], D, 0.004);   // (the bonnet's shut lines)
          LD.side([[-0.17, 0.36], [0.72, 0.36], [0.72, 0.367], [-0.17, 0.367]], D, null, 0.005);   // (the front door's at the sill)
          LD.side([[-0.82, 0.36], [-0.17, 0.36], [-0.17, 0.367], [-0.82, 0.367]], D, null, 0.005);   // (the rear door's)
          K.rect(-1.6665, 0.575, 0, 1.12, 0.006, D, { dir: '-x', host: 'trunk' });   // (the hatch's over the bumper)
          for (const [x, y, dir, host, w, h] of [[1.7035, 0.48, 1, 'bumperF', 0.34, 0.1], [-1.666, 0.625, -1, 'plate', 0.32, 0.11]]) {   // (the plates: a dark frame, four bars)
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.27, 1.1, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.24, 1.0, 0.15], feet: [0.6, 0.3, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and the D-pillar's posts; the engine across the bay, the radiator behind the slot ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.37, 0.4], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DY = 0.07;   // (DY: the dashboard higher under the higher cowl)
          K.face([[-1.52, 0.222, 0.65], [0.68, 0.222, 0.65], [0.68, 0.222, -0.65], [-1.52, 0.222, -0.65]], CARP, IN);
          K.box(0.05, 0.22, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, the binnacle over two dials (left), the radio, the heater's knobs, the vents, the glovebox
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y + DY, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(0.5, 0.835 + DY, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42, 0.905 + DY, DZ - 0.17], [0.42, 0.905 + DY, DZ + 0.17], [0.58, 0.905 + DY, DZ + 0.17], [0.58, 0.905 + DY, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, cy = 0.79 + DY;
            K.discX(0.418, cy, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, cy, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4145, cy + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, cy + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, cy + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, cy + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.414, cy - 0.004, z - 0.003], [0.414, cy + 0.004, z + 0.003], [0.414, cy + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6 + DY, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745 + DY, dz - 0.05], [0.408, 0.745 + DY, dz + 0.05], [0.408, 0.79 + DY, dz + 0.05], [0.408, 0.79 + DY, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y + DY, dz - 0.048], [0.406, y + DY, dz + 0.048], [0.406, y + DY + 0.004, dz + 0.048], [0.406, y + DY + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67 + DY, -0.1], [0.408, 0.67 + DY, 0.1], [0.408, 0.72 + DY, 0.1], [0.408, 0.72 + DY, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687 + DY, -0.06], [0.406, 0.687 + DY, 0.03], [0.406, 0.705 + DY, 0.03], [0.406, 0.705 + DY, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696 + DY, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.41, 0.63 + DY, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.417, 0.78 + DY, sd * 0.56, 0.04, 8, PL3, -1, IN); K.discX(0.415, 0.78 + DY, sd * 0.56, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.428, 0.64 + DY, 0.17], [0.428, 0.64 + DY, 0.46], [0.418, 0.72 + DY, 0.46], [0.418, 0.72 + DY, 0.17]], PL2, BK, IN);
          face([[0.42, 0.7 + DY, 0.28], [0.42, 0.7 + DY, 0.35], [0.419, 0.708 + DY, 0.35], [0.419, 0.708 + DY, 0.28]], BLK, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [0.29, 0.95 + DY * 0.6, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.47, 0.81 + DY, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, dark bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            K.box(x0, 0.33, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.41, z + s2 * 0.205, 0.44, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.48, z - 0.18], [x0 - 0.25, 0.48, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.51, z + s2 * 0.2], [x0 - 0.3, 0.53, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          K.box(-1.0, 0.31, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.46, -0.5], [-1.2, 0.46, 0.5], [-1.3, 0.99, 0.49], [-1.3, 0.99, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.29, 0.94, sd * 0.28 - 0.09], [-1.29, 0.94, sd * 0.28 + 0.09], [-1.31, 1.03, sd * 0.28 + 0.085], [-1.31, 1.03, sd * 0.28 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.34, 0.98, 0.62], [-1.34, 0.98, -0.62], [-1.6, 0.98, -0.6], [-1.6, 0.98, 0.6]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake
          K.box(0.18, 0.33, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.43, 0], [0.2, 0.47, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.45, 0], [0.17, 0.61, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.168, 0.605, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.28, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.35, 0], [-0.25, 0.43, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.31, DZ + dz - 0.03], [0.6, 0.31, DZ + dz + 0.03], [0.62, 0.39, DZ + dz + 0.03], [0.62, 0.39, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the front doors' cards (inside each door, going with it): a grey insert, the arm rest, the pull, the window's switch, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.68, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.27, 0.74, z, 0.85, 0.34, PL, Object.assign({ dir }, oo));
            K.rect(0.24, 0.76, z - sd * 0.002, 0.66, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.2, 0.66, z - sd * 0.03, 0.46, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.52, 0.83, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.5, 0.47, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(0.06, 0.69, z - sd * 0.004, 0.06, 0.02, PL3, Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.185, 0.97, sd * 0.69], [-0.185, 1.4, sd * 0.57], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.4, 0.99, sd * 0.67], [-1.38, 1.39, sd * 0.53], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.22, 0.32, 0, { l: 0.42, w: 0.64, h: 0.4 });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(0.98, 0.48, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.0, 0.62, -0.43], [1.0, 0.76, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.15, 0.56, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.92, 0.66, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off): the radiator support's panel, the radiator,
        //      the posts, the aprons, the frame rails' ends, the crash bar, the cross member; the tail likewise ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.56, 0.43, 0, 1.3, 0.36, K.shade(P, 0.62), od('x'));
          K.box(1.6, 0.3, 0, 0.05, 0.45, 0.86, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.38, 0.47, 0.56, 0.65]) K.rect(1.6265, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.586, 0.43, sd * 0.645, 0.07, 0.38, K.shade(P, 0.8), od('x'));
            K.rect(1.54, 0.42, sd * 0.675, 0.13, 0.38, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.57, 0.42, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.585, 0.25, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.665, 0.3, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.6, 0.42, 0, 1.3, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-1.665, 0.3, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash ----
        { const A = [0.8, 1.005, 0], E = [0.55, 0.925, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.8, 1.005, sd * 0.26], C = [0.79, 0.965, sd * 0.68], D = [0.55, 0.925, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
