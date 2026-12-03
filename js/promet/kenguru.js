/* Prometno vozilo 'kenguru' (Promet Oceanija, docs/promet-oce.md) — KENGURU: dvokabinski poltovornjak 4x4, 5.37 m, v prometu na
   oceanijskih progah; uporabnik ga ne izbere. Razred in mere: najbolj prodajano vozilo v Avstraliji 2025 in najpogostejsa vrsta v
   Papui Novi Gvineji (dvojna kabina, lestvicasta sasija; 5.37 m, medosje 3.27 m, 1.92 m siroko, 1.88 m visoko, dizel); oblika svoja:
   visok raven nos z veliko masko in debelo vodoravno letvijo med zarometi, navpicni svetlobni pasovi na zunanjih robovih zarometov,
   crne obrobe blatnikov, stopnici pod vrati, stresni nosilci; avstralska oprema: kovinski zascitni lok spredaj (s plosco tablice),
   sesalna cev (snorkel) ob desnem A-stebricku, lok cez keson za kabino. Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'kenguru', name: 'KENGURU', cat: 'mali', ord: 171, traffic: 'oce',
    colors: [0xf4f4f0, 0xc9ccd0, 0xd9c9a3, 0x9fb4c6, 0xa9adb3],   // (bele in svetle; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Dvokabinski poltovornjak 4x4 v prometu Oceanije.',
    // (a 3.0 l diesel's 184 kW, heavy and tall on its 4x4 frame: slow to turn in, a long wheelbase)
    phys: { mass: 2300, a: 1.6, b: 1.67, kI: 1.08, kw: 184, redline: 4200, idle: 720, gears: [4.7, 2.9, 1.9, 1.4, 1.1, 0.9, 0.75], final: 3.7, rw: 0.39, cDrag: 0.5, len: 5.37, wid: 1.92, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.3, kv: 1.9, rmin: 6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer)
    stats: { power: 5, grip: 4, weight: 2, drift: 4 },
    price: 0, pk: 'ta1',
    snd: { kind: 'diesel', hz: 0.85, turbo: 0.8, loud: 1.05 },
    partNames: { tailgate: 'tailgate', quarterL: 'left rear door', quarterR: 'right rear door', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    // the truck's set (the bumpers, the front doors, the mirrors) and the pickup's own: the bonnet, the rear doors (quarterL / R: the
    // cab's second pair, render.js xRearDoor swings them), the tailgate, each lamp, the plate on the rear step bumper
    parts: { set: 'truck', ht: 1.88, y0: 0.4,
      extra: {
        hood: { lx: 0.65 },
        quarterL: { lx: -0.19 },
        quarterR: { lx: -0.19 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.07, lz: 0, f: 0.35 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.9, lz: -0.68, y: 1.05 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.9, lz: 0.68, y: 1.05 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.07, lz: -0.9, y: 1.0 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.07, lz: 0.9, y: 1.0 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.1, lz: 0, y: 0.535, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.4, lz: -0.05, f: 0.58 },
        aerial: { z: 0, th: 0.5, corner: 0, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: 0.4, lz: -0.95, f: 0.6 },
      },
      over: { doorL: { lx: 0.18, y: 1.1 }, doorR: { lx: 0.18, y: 1.1 }, mirrorL: { lx: 0.34, y: 1.3 }, mirrorR: { lx: 0.34, y: 1.3 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 2150, inner: 1400 }, budgetHi: { outer: 2700, inner: 1750 },   // (a long double cab with a bed and its bars (the bull bar, the sports bar, the snorkel): the shell over a car's 1400; its cabin: the dashboard, the wheel, the seats, four doors' cards)
      body: { len: 5.3, wid: 1.85, door: [0.98, -0.02], bumpY: [0.72, 0.62],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.855, 0.885, 0.46, 1.19, 0.865, 1.22, 0.006, 'b', 0.1],      // the tailgate's face (the cap)
          [-2.795, 0.905, 0.4, 1.215, 0.885, 1.245, 0.008, 'b', 0.1],          // the tailgate's top: the bed open from here
          [-1.03, 0.91, 0.4, 1.225, 0.89, 1.255, 0.008, 'gr', 0.1],            // the bed's front (the headboard): its segment the cab's back wall
          [-1.02, 0.91, 0.4, 1.26, 0.75, 1.85, 0.04, 'r', 0.1],                // the roof's rear edge
          [0.4, 0.915, 0.4, 1.26, 0.77, 1.87, 0.04, 'gf', 0.1],                // the windscreen's top
          [1.13, 0.92, 0.4, 1.235, 0.87, 1.255, 0.02, 'b', 0.1],               // its base (the cowl, on the front arch's rear end): the bonnet
          [2.3, 0.905, 0.42, 1.17, 0.855, 1.21, 0.015, 'b', 0.1],              // the bonnet's front edge (high and square)
          [2.38, 0.895, 0.44, 1.12, 0.84, 1.17, 0.012, 'b', 0.1],              // the lamp face's top
          [2.405, 0.885, 0.45, 0.74, 0.83, 0.76, 0.006, 'b', 0.1],             // its foot: the front bumper's top
          [2.445, 0.865, 0.48, 0.72, 0.8, 0.74, 0.004, 'b', 0.1]],             // the bumper's face (the cap)
        // (yb + tuck = 0.5 by both axles: the arches cut where the hubs' circles (r 0.46) meet it: 1.138 / 2.02, -2.089 / -1.207)
        eye: { x: -0.3, y: 1.6, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.28, seg: 32, segHi: 64, rim: [0.66, 0.67, 0.7], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.75, 1.1], y: [1.15, 1.5], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [-0.02, 0.98], bands: ['side', 'window'], y: [0.5, 1.9], side: s });
        for (const s of 'LR') R.push({ part: 'quarter' + s, x: [-1.02, -0.02], bands: ['side', 'window'], y: [0.5, 1.9], side: s });
        R.push({ part: 'bumperF', x: [2.02, 2.65], bands: ['tuck', 'side'], y: [-1, 0.74] }, { part: 'bumperF', x: [2.405, 2.65], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.9, -2.089], bands: ['tuck', 'side'], y: [-1, 0.62] });
        R.push({ part: 'hood', x: [1.13, 2.38], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top: the face stays with the body)
        R.push({ part: 'tailgate', x: [-2.9, -2.795], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const GR = [0.6, 0.61, 0.64], LIN = [0.17, 0.17, 0.18], SIL = [0.74, 0.75, 0.78];   // (the step bumper's grey; the bed liner; the bars' alloy)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the bed open on top (segment 1), the cab's back wall (2), the roof with the side glass (3), the windscreen
        //      (4); the sills a shade darker between the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (k === 1 && e >= 3 && e <= 5) return null;                   // (the bed)
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.98 ? G : P;                // (the front door's glass to its front corner)
            if (kind === 'r') return G;                                   // (the front and the rear door's glass)
            return P;
          }
          return kind === 'gf' ? G : P;                                   // (the top: the windscreen; else the roof, the bonnet, the back wall)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.62, low: 'bumperR', high: 'tailgate' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the A-pillar in paint; the rear window in the cab's
        //      back wall (a flat pane in a black frame) ----
        LD.band([[-1.02, 0], [0.98, 0], [0.98, 0.05], [-1.02, 0.05]], B, null, 0.009);                       // along the belt
        LD.band([[-1.02, 0.93], [0.4, 0.93], [0.4, 1], [-1.02, 1]], B, null, 0.009);                       // under the roof's edge
        LD.band([[-0.09, 0], [0.05, 0], [0.05, 1], [-0.09, 1]], B, null, 0.009);                             // the B-pillar
        LD.band([[-1.02, 0], [-0.94, 0], [-0.94, 1], [-1.02, 1]], B, null, 0.009);                           // the rear door's rear frame
        LD.band([[0.46, 0.86], [0.98, 0.06], [0.98, 1], [0.4, 1]], P, null, 0.01);                          // the A-pillar (paint, over the glass's edge)
        K.rect(-1.033, 1.55, 0, 1.3, 0.48, B, { dir: '-x', part: 'body' });
        K.rect(-1.035, 1.55, 0, 1.22, 0.4, G, { dir: '-x', part: 'body' });
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl; the cowl's black
        //      scuttle panel ----
        for (const sd of [-1, 1]) {
          const path = [-1.0, 0.4, 1.1].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.12, -0.8], [1.16, -0.84], [1.16, 0.84], [1.12, 0.8]], B, 0.006);
        // ---- the side: the shoulder's crease straight from the nose to the tailgate, the shut lines, the handles, the repeaters, the
        //      fuel cap on the bed's left side (the garage's stripes, decals, sun strip and calipers: K.deli) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[-2.85, 1.04], [2.37, 1.04], [2.37, 1.052], [-2.85, 1.052]], K.shade(P, 0.82), null, 0.005);
        LD.side([[-0.95, 0.66], [0.95, 0.66], [0.95, 0.668], [-0.95, 0.668]], K.shade(P, 0.86), null, 0.005);   // (a low crease along the doors)
        for (const x of [0.98, -0.02, -1.02]) LD.side([[x - 0.006, 0.53], [x + 0.006, 0.53], [x + 0.006, 1.25], [x - 0.006, 1.25]], D, null, 0.005);
        LD.side([[-1.02, 0.53], [0.98, 0.53], [0.98, 0.537], [-1.02, 0.537]], D, null, 0.005);   // (the doors' at the sill)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, host] of [[0.12, sd < 0 ? 'doorL' : 'doorR'], [-0.88, sd < 0 ? 'quarterL' : 'quarterR']])
          K.rect(x, 1.17, sd * (L.prop(x, 'w') + 0.003), 0.16, 0.03, B, { dir: fz(sd), host }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.25 + Math.cos(i * Math.PI / 3) * 0.055, 1.08 + Math.sin(i * Math.PI / 3) * 0.055, -0.914]).reverse(), D, { host: 'body' }));
        // ---- the wheel arches' flares: a wide black band round each arch's rim, standing off the side (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 10 : 7, z = sd * (L.prop(A.x, 'w') + 0.018), r0 = A.r - 0.012, r1 = A.r + 0.085;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], [0.13, 0.13, 0.14], [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: tall rectangular head lamps (parts of their own), a white light bar down each one's outer edge; the big grille
        //      between them, a thick bar in grey across its top joining the lamps ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(2.389, 1.05, sd * 0.63, 0.06, { shape: 'rect', w: 0.3, h: 0.14, ring: B, host: hz });
          K.rect(2.385, 1.05, sd * 0.63, 0.28, 0.13, [0.05, 0.05, 0.055], { part: 'body' });   // (its socket, dark: seen once the lamp is knocked out)
          K.rect(2.3925, 1.03, sd * 0.765, 0.022, 0.2, [1, 0.99, 0.95], { dir: 'x', host: hz });   // (the light bar, down past the lamp's foot)
          for (const dz of [-0.06, 0.06]) {
            K.discX(2.3935, 1.06, sd * 0.61 + sd * dz, 0.04, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(2.3945, 1.06, sd * 0.61 + sd * dz, 0.016, 6, [1, 0.99, 0.94], 1, { host: hz }); } } });
        K.deli('maska', () => { K.rect(2.388, 0.95, 0, 0.98, 0.34, B, { part: 'body' });
          K.grille(2.397, 0.9, 0, 0.9, 0.2, { slats: 3, col: B, slatCol: [0.5, 0.51, 0.55] });
          K.box(2.386, 1.0, 0, 0.03, 0.065, 0.98, 0, [0.58, 0.59, 0.63], [0.66, 0.67, 0.7], false, { part: 'body' }); });
        // ---- the front bumper: the plate, the intakes beside it, the fog lamps; the indicators at the lamps' outer ends and the
        //      repeaters on the fenders; the black lips under the bumpers (the garage's: K.deli) ----
        K.part('bumperF', () => {
          for (const sd of [-1, 1]) { K.grille(2.447, 0.6, sd * 0.43, 0.24, 0.07, { slats: 1 });
            K.discX(2.447, 0.6, sd * 0.7, 0.036, 8, B, 1); K.discX(2.448, 0.6, sd * 0.7, 0.028, 8, WH, 1); }
        });
        // ---- the bull bar (alloy, on the front bumper: off with it): its pan across under the lamps, the plate on it, the centre
        //      hoop over the grille's foot, a wing hoop up over each lamp ----
        K.part('bumperF', () => K.deli('bullbar', () => {
          K.box(2.505, 0.45, 0, 0.11, 0.26, 1.78, 0, SIL, SIL, false);
          K.rect(2.5605, 0.58, 0, 0.4, 0.13, WH, { dir: 'x' });
          const o = { n: 6 }, r = 0.03;
          for (const sd of [-1, 1]) { K.bar([2.54, 0.7, sd * 0.3], [2.53, 1.0, sd * 0.3], r, SIL, o);
            K.bar([2.54, 0.7, sd * 0.86], [2.47, 1.0, sd * 0.82], r, SIL, o);
            K.bar([2.47, 1.0, sd * 0.82], [2.53, 1.02, sd * 0.42], r, SIL, o);
            K.bar([2.53, 1.02, sd * 0.42], [2.53, 1.0, sd * 0.3], r, SIL, o); }
          K.bar([2.53, 1.0, -0.3], [2.53, 1.0, 0.3], r, SIL, o);
          K.bar([2.535, 0.85, -0.3], [2.535, 0.85, 0.3], r * 0.8, SIL, o);
        }));
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.3915, 0.965, sd * 0.63, 0.28, 0.03, AMB, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.1, 0.97, sd * (L.prop(2.1, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.4, 0.43, 0, 0.1, 0.05, 1.6, 0, B, null, false, { part: 'bumperF' }); K.box(-2.83, 0.44, 0, 0.08, 0.04, 1.5, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: flat, a low bulge down its middle (the garage's bonnet in its place: K.deli) ----
        K.part('hood', () => K.deli('hauba', () => {
          const ring = (x, h, w) => { const y = L.topY(x, 0); return [[x, y - 0.01, -w], [x, y + h, -w + 0.04], [x, y + h, w - 0.04], [x, y - 0.01, w]]; };
          K.skin([ring(2.28, 0.004, 0.52), ring(2.18, 0.028, 0.5), ring(1.35, 0.028, 0.48), ring(1.2, 0.004, 0.48)], P, P, P);
        }));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.38, 0.22]) K.bar([1.16, L.topY(1.16, z - 0.26) + 0.012, z - 0.26], [1.09, L.topY(1.09, z + 0.26) + 0.014, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, big: a work truck's) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.92, 1.33, sd * 0.98, { col: B, w: 0.13, h: 0.19, d: 0.21, crack: 1 }); });
        // ---- the roof (the garage's: K.deli; stock: nothing), the wing's place (none on a pickup) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the roof rails (black, on four feet); the sports bar over the bed behind the cab (alloy); the snorkel up the right
        //      A-pillar (black), its head at the roof; the side steps under the doors ----
        K.part('body', () => K.deli('stresni_nosilci', () => { for (const sd of [-1, 1]) { const z = sd * 0.62, y0 = L.prop(-0.85, 'yt'), y1 = L.prop(0.25, 'yt');
          K.bar([-0.9, y0 + 0.05, z], [0.3, y1 + 0.05, z], 0.016, B, { n: 4 });
          for (const [x, y] of [[-0.85, y0], [0.25, y1]]) K.box(x, y - 0.01, z, 0.06, 0.07, 0.03, 0, B, B, true); } }));
        K.part('body', () => K.deli('lok_kesona', () => { const o = { n: 6 }, r = 0.032;
          for (const sd of [-1, 1]) { K.bar([-1.16, 1.25, sd * 0.86], [-1.16, 1.64, sd * 0.74], r, SIL, o);
            K.bar([-1.16, 1.62, sd * 0.76], [-1.72, 1.25, sd * 0.86], r * 0.8, SIL, o);
            K.box(-1.4, 1.24, sd * 0.865, 0.7, 0.025, 0.07, 0, SIL, SIL, true); }
          K.bar([-1.16, 1.64, -0.74], [-1.16, 1.64, 0.74], r, SIL, o); }));
        K.part('body', () => K.deli('snorkel', () => { const z = L.prop(1.08, 'w') + 0.05;   // (up the wing behind the front arch, then the pillar)
          K.cyl([1.06, 0.86, z], [1.1, 1.26, z], 0.05, B, { n: 8, capA: B });
          K.cyl([1.1, 1.26, z], [0.6, 1.78, z - 0.06], 0.045, B, { n: 8 });
          K.box(0.58, 1.73, z - 0.06, 0.16, 0.12, 0.11, 0, B, [0.18, 0.18, 0.19], false);
          for (const t of [0.35, 0.75]) K.box(1.1 - 0.5 * t, 1.26 + 0.52 * t - 0.03, z - 0.035, 0.05, 0.05, 0.04, 0, B, B, true); }));
        K.deli('stopnice', () => { for (const sd of [-1, 1]) { K.box(-0.02, 0.42, sd * 0.97, 2.0, 0.04, 0.16, 0, [0.14, 0.14, 0.15], GR, false, { part: 'body' });
          for (const x of [-0.8, 0.75]) K.box(x, 0.4, sd * 0.89, 0.06, 0.04, 0.12, 0, D, D, true, { part: 'body' }); } });
        // ---- the bed: the liner over its floor, the wheel tubs' boxes, the tie-down hooks; the tailgate's inside, its handle ----
        { const o = { part: 'body', noCrush: true }, yF = 0.62, W = 0.83;
          face([[-2.79, yF, -W], [-1.04, yF, -W], [-1.04, yF, W], [-2.79, yF, W]], LIN, [0, 1, 0], o);
          for (const sd of [-1, 1]) { K.box(-1.648, yF, sd * 0.7, 0.92, 0.26, 0.26, 0, LIN, LIN, true, o);
            K.rect(-1.9, 1.01, sd * (W + 0.03), 1.6, 0.4, LIN, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, o));
            if (K.hi) for (const x of [-2.6, -1.25]) K.box(x, 1.05, sd * (W + 0.02), 0.06, 0.03, 0.03, 0, GR, null, false, o); }
          K.rect(-1.045, 0.93, 0, 1.66, 0.56, LIN, Object.assign({ dir: '-x' }, o));
          K.part('tailgate', () => K.rect(-2.792, 0.93, 0, 1.62, 0.5, LIN, { dir: 'x', inner: true })); }
        K.part('tailgate', () => K.deli('prtljaznik', () => { K.rect(-2.858, 1.12, 0, 0.24, 0.06, B, { dir: '-x' });
          K.rect(-2.857, 0.99, 0, 1.34, 0.012, K.shade(P, 0.82), { dir: '-x' });
          K.rect(-2.857, 0.82, 0, 1.34, 0.008, K.shade(P, 0.86), { dir: '-x' }); }));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        // ---- the tail: upright lamps on the bed's corners (parts of their own: the lit lens, its dark copy behind it, the amber and the
        //      white pieces); the step bumper in grey, the plate on it; the exhaust out at the right ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-2.861, 1.06, sd * 0.81, 0.1, 0.2, { host: tp });
          K.rect(-2.858, 0.99, sd * 0.81, 0.098, 0.36, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.8615, 0.9, sd * 0.81, 0.1, 0.06, WH, { dir: '-x', host: tp });
          K.rect(-2.8615, 0.845, sd * 0.81, 0.1, 0.05, AMB, { dir: '-x', host: tp }); } });
        K.part('bumperR', () => { K.box(-2.895, 0.46, 0, 0.09, 0.15, 1.78, 0, GR, GR, false);
          K.box(-2.93, 0.5, 0, 0.012, 0.1, 0.5, 0, [0.3, 0.3, 0.32], null, false);   // (the step's tread)
          for (const sd of [-1, 1]) K.rect(-2.941, 0.535, sd * 0.62, 0.12, 0.035, RED, { dir: '-x' }); }, { hinge: [[-2.85, 0.6, -0.85], [-2.85, 0.6, 0.85]] });
        K.box(-2.942, 0.47, 0, 0.004, 0.13, 0.4, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-2.3, 0.36, 0.55, 0.032, 0.25, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): on the left A-pillar's foot, raked back (the snorkel on the right) ----
        K.part('aerial', () => K.deli('antena', () => { K.box(1.1, 1.24, -0.885, 0.04, 0.02, 0.03, 0, B, null, true);
          K.bar([1.1, 1.26, -0.885], [0.78, 1.82, -0.885], 0.004, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- under it: the floor pan, narrowed between the wheels; the frame's rails, the rear axle's tube and its differential ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.85, -2.089, 0.83, 0.45], [-2.089, -1.207, 0.6, 0.39], [-1.207, 1.138, 0.85, 0.39], [1.138, 2.02, 0.6, 0.41], [2.02, 2.44, 0.8, 0.44]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) K.box(0, 0.3, sd * 0.45, 4.9, 0.09, 0.07, 0, D, D, false);
          K.cyl([-1.648, 0.39, -0.68], [-1.648, 0.39, 0.68], 0.048, D, { n: 6 });
          K.box(-1.648, 0.27, 0.05, 0.22, 0.22, 0.24, 0, D, D, false); }, { noCrush: true });
        K.hinge('hood', [1.14, 1.25, -0.7], [1.14, 1.25, 0.7]);
        K.hinge('tailgate', [-2.84, 0.64, -0.8], [-2.84, 0.64, 0.8]);
        for (const sd of [-1, 1]) { K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.97, 0.6, sd * 0.9], [0.97, 1.15, sd * 0.9]);
          K.hinge(sd < 0 ? 'quarterL' : 'quarterR', [-0.03, 0.6, sd * 0.9], [-0.03, 1.15, sd * 0.9]); }
        // ---- Visoki: the handles' grips, the bonnet's shut lines, the plates framed with dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, host] of [[0.12, sd < 0 ? 'doorL' : 'doorR'], [-0.88, sd < 0 ? 'quarterL' : 'quarterR']])
            K.box(x, 1.161, sd * (L.prop(x, 'w') + 0.009), 0.13, 0.018, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host });
          for (const sd of [-1, 1]) LD.top([[1.16, sd * 0.835], [2.36, sd * 0.825], [2.36, sd * 0.832], [1.16, sd * 0.842]], D, 0.004);
          K.rect(-2.858, 0.625, 0, 1.6, 0.006, D, { dir: '-x', host: 'tailgate' });
          for (const [x, y, dir, host, w, h] of [[2.5605, 0.58, 1, 'bumperF', 0.4, 0.13], [-2.9435, 0.535, -1, 'plate', 0.4, 0.13]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y + h * 0.36, 0, w, h * 0.22, [0.2, 0.32, 0.62], { dir: dir > 0 ? 'x' : '-x', host });   // (the plate's band over its characters)
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.1, (i - 1.5) * w * 0.21, w * 0.12, h * 0.42, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.03, 1.52, -0.38, { inner: true, r: 0.12, lean: 0.25, hands: [0.48, 1.33, 0.18], feet: [0.84, 0.68, 0.13], suit: [0.3, 0.36, 0.44], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block): the cabin, the B- and the C-pillars' posts, the diesel in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.36, 0.38], SEAT2 = [0.2, 0.2, 0.21];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the carpet, the tunnel
          K.face([[-1.0, 0.6, 0.83], [0.92, 0.6, 0.83], [0.92, 0.6, -0.83], [-1.0, 0.6, -0.83]], CARP, IN);
          K.box(0.25, 0.598, 0, 1.3, 0.14, 0.3, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, the binnacle over two dials (left), the vents, the radio, the heater's knobs
          const prof = (z) => [[1.06, 1.23], [0.8, 1.255], [0.69, 1.23], [0.65, 1.14], [0.68, 0.98], [0.86, 0.94], [1.08, 1.0]].map(([x, y]) => [x, y, z]);
          K.skin([-0.82, -0.14, 0.14, 0.82].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.74, 1.245, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          K.face([[0.66, 1.315, DZ - 0.18], [0.66, 1.315, DZ + 0.18], [0.82, 1.315, DZ + 0.18], [0.82, 1.315, DZ - 0.18]], PL, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(0.658, 1.17, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.656, 1.17, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.6545, 1.17 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.6545, 1.17 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.6545, 1.17 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.6545, 1.17 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.654, 1.166, z - 0.003], [0.654, 1.174, z + 0.003], [0.654, 1.206, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.68, 0.98, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          face([[0.648, 1.05, -0.11], [0.648, 1.05, 0.11], [0.648, 1.1, 0.11], [0.648, 1.1, -0.11]], BLK, BK, IN);
          face([[0.646, 1.067, -0.07], [0.646, 1.067, 0.03], [0.646, 1.085, 0.03], [0.646, 1.085, -0.07]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.075, 0, 0.075]) K.discX(0.65, 1.01, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.657, 1.16, sd * 0.7, 0.04, 8, PL3, -1, IN); K.discX(0.655, 1.16, sd * 0.7, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.668, 1.02, 0.2], [0.668, 1.02, 0.56], [0.658, 1.1, 0.56], [0.658, 1.1, 0.2]], PL2, BK, IN);
          // the steering wheel
          { const C = [0.53, 1.33, DZ], ax = [0.6, -0.8], R = 0.19, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.71, 1.19, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = 0.02;
            K.box(x0, 0.7, z, 0.48, 0.13, 0.46, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.78, z + s2 * 0.23, 0.46, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.85, z - 0.21], [x0 - 0.26, 0.85, z + 0.21], [x0 - 0.38, 1.42, z + 0.19], [x0 - 0.38, 1.42, z - 0.19]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.37, 1.45, z - 0.12], [x0 - 0.37, 1.45, z + 0.12], [x0 - 0.39, 1.56, z + 0.11], [x0 - 0.39, 1.56, z - 0.11]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.4, z + sd * 0.19], [x0 + 0.08, 0.88, z - sd * 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its upright back against the cab's wall, three headrests)
          K.box(-0.7, 0.68, 0, 0.42, 0.15, 1.5, 0, SEAT2, SEAT, true, IN);
          K.plate([[-0.88, 0.83, -0.76], [-0.88, 0.83, 0.76], [-0.95, 1.36, 0.75], [-0.95, 1.36, -0.75]], 0.07, SEAT, IN);
          for (const z of [-0.5, 0, 0.5]) K.plate([[-0.95, 1.38, z - 0.1], [-0.95, 1.38, z + 0.1], [-0.97, 1.48, z + 0.095], [-0.97, 1.48, z - 0.095]], 0.06, SEAT2, IN);
          // the console: the gear lever, the hand brake
          K.box(0.42, 0.72, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.44, 0.82, 0], [0.44, 0.86, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.44, 0.84, 0], [0.41, 1.02, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.408, 1.01, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(0.1, 0.72, 0, 0.32, 0.12, 0.2, 0, PL, PL, true, IN);
          // the pedals
          for (const dz of [-0.11, 0, 0.11]) face([[0.86, 0.68, DZ + dz - 0.035], [0.86, 0.68, DZ + dz + 0.035], [0.88, 0.77, DZ + dz + 0.035], [0.88, 0.77, DZ + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) for (const [xc, host] of [[0.46, sd < 0 ? 'doorL' : 'doorR'], [-0.5, sd < 0 ? 'quarterL' : 'quarterR']]) {
            const z = sd * 0.845, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 1.02, z, 0.9, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(xc - 0.04, 1.06, z - sd * 0.002, 0.66, 0.13, SEAT2, Object.assign({ dir }, oo));
            K.box(xc - 0.06, 0.96, z - sd * 0.03, 0.46, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + 0.26, 1.13, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xc + 0.22, 0.75, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.02, 1.25, sd * 0.86], [-0.02, 1.75, sd * 0.7], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.97, 1.25, sd * 0.86], [-0.97, 1.75, sd * 0.68], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.76, 0.55, 0, { l: 0.74, w: 0.62, h: 0.44 });
        K.box(1.76, 1.0, 0, 0.5, 0.05, 0.4, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.28, 0.84, 0.48, 0.26, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(1.3, 0.86, -0.48, 0.3, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.5, 0.75, sd * 0.62, 0.12, 0.3, 0.12, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.2, 1.0, -0.25, 0.07, 0.1, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the grille: the radiator support, the radiator, the crash bar; the tail's
        //      panel behind the step bumper ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.3, 0.8, 0, 1.6, 0.6, K.shade(P, 0.62), od('x'));
          K.box(2.33, 0.6, 0, 0.05, 0.48, 1.2, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.68, 0.78, 0.88, 0.98]) K.rect(2.3565, y, 0, 1.16, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(2.25, 0.62, sd * 0.86, 0.3, 0.36, K.shade(P, 0.55), od(fz(sd)));
          K.box(2.4, 0.5, 0, 0.06, 0.12, 1.6, 0, ST, null, true, o);
          K.rect(-2.83, 0.54, 0, 1.7, 0.16, K.shade(P, 0.62), od('-x'));
          K.box(-2.86, 0.47, 0, 0.05, 0.1, 1.6, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.11, 1.252, 0], E = [0.8, 1.265, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.11, 1.252, sd * 0.3], C = [1.1, 1.22, sd * 0.86], D2 = [0.8, 1.265, sd * 0.86], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
