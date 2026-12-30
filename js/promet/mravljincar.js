/* Prometno vozilo 'mravljincar' (Promet KAR, docs/promet-kar.md) — MRAVLJINČAR: škatlast enoprostorec s sedmimi sedeži, 4.7 m,
   srebrn, v prometu na progah Srednje Amerike in Karibov; uporabnik ga ne izbere. Razred in mere: škatlasti enoprostorci iz rabljenega
   japonskega uvoza na Jamajki, zasebni taksiji na Sveti Luciji (vir: tabela v docs/promet-kar.md); oblika lastna: visoka ravna streha,
   skoraj navpicna zadnja vrata, kratek pokrov in polozno vetrobransko steklo, drsna zadnja vrata (vodilo na zadnjem boku), veliko okno
   za njimi, pokoncne zadnje luci, tri vrste sedezev, prestavna rocica na armaturi; brez znakov, napisov in imen. Videz iz AKSOLOTLA
   (js/promet/aksolotl.js), dvignjen in podaljsan (x v metrih, z 1.7 / 1.73). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'mravljincar', name: 'MRAVLJINČAR', cat: 'mali', ord: 119, traffic: 'kar',
    colors: [0xc4c8cc, 0xe8e8e4, 0xd8d0bc, 0xa8b8c8],   // (srebrna, bela, sampanjec, svetlo sivomodra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Škatlast enoprostorec s sedmimi sedeži v prometu Srednje Amerike in Karibov.',
    phys: { mass: 1480, a: 1.35, b: 1.4, kI: 1.12, kw: 102, redline: 6000, idle: 750, gears: [2.85, 1.55, 1.0, 0.7], final: 4.1, rw: 0.3, cDrag: 0.36, len: 4.7, wid: 1.7, steerMax: 0.58,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.4, kv: 2.1, rmin: 5.0 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 3, grip: 3, weight: 7, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.5, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.97, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.2, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.2, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.71, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.71, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.23, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.23, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 0, loud: 0.6 },
    partNames: { door2L: 'left sliding door', door2R: 'right sliding door', trunk: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', aerial: 'aerial', grille: 'nose panel' },
    parts: { set: 'car', ht: 1.84, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 12, r: 0.5, h: 0.08, lx: -0.23, lz: -1, y: 0.9 },
        door2R: { z: 3, th: 0.72, m: 12, r: 0.5, h: 0.08, lx: -0.23, lz: 1, y: 0.9 },
        // (the head lamps on the lamp face, the tail lamps upright on the tailgate's lower panel, the plate between them (on: it turns with
        // the tailgate, goes with it); the front wipers on the cowl; the aerial on the roof's right rear)
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.07, lx: 0.972, lz: -0.6, y: 0.74 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.07, lx: 0.972, lz: 0.6, y: 0.74 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.35, h: 0.08, lx: 0.972, lz: 0, y: 0.72 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: -0.99, lz: -0.7, y: 0.8 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: -0.99, lz: 0.7, y: 0.8 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.995, lz: 0, y: 0.68, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.67, lz: -0.05, y: 1.05 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.6, lz: 0.46, y: 1.84 },
      },
      over: { hood: { lx: 0.82, y: 0.97, h: 0.06 }, trunk: { lx: -0.99, y: 1.4, h: 0.06 }, doorL: { lx: 0.2, y: 0.9 }, doorR: { lx: 0.2, y: 0.9 },
        mirrorL: { lx: 0.43, y: 1.1 }, mirrorR: { lx: 0.43, y: 1.1 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.7, wid: 1.73, door: [1.0, -0.05], bumpY: [0.55, 0.57],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.35, 0.8, 0.27, 0.55, 0.74, 0.56, 0.004, 'b', 0.08],           // the rear bumper's face (the cap)
          [-2.33, 0.83, 0.25, 0.575, 0.78, 0.59, 0.006, 'b', 0.08],              // its top: the tailgate's lower panel from here (the tail lamps)
          [-2.31, 0.845, 0.23, 1.0, 0.76, 1.02, 0.01, 'gr', 0.08],               // the tailgate's glass's foot
          [-2.25, 0.855, 0.21, 1.03, 0.72, 1.8, 0.04, 'r', 0.09],                // the roof's rear edge: the big window behind the sliding doors from here
          [-1.62, 0.865, 0.195, 1.04, 0.72, 1.83, 0.045, 'r', 0.105],            // the C-pillar (solid) from here
          [-1.45, 0.865, 0.19, 1.04, 0.72, 1.835, 0.05, 'r', 0.11],              // the C-pillar's front: the doors' glass from here
          [0.75, 0.865, 0.19, 1.0, 0.72, 1.83, 0.05, 'gf', 0.11],                // the windscreen's top
          [1.6, 0.86, 0.19, 0.99, 0.78, 1.02, 0.045, 'b', 0.11],                 // its base (the cowl): the short bonnet
          [2.2, 0.84, 0.2, 0.86, 0.75, 0.88, 0.016, 'b', 0.1],                   // the bonnet's front edge
          [2.27, 0.82, 0.225, 0.84, 0.73, 0.855, 0.01, 'b', 0.1],                // the lamp face's top
          [2.3, 0.805, 0.245, 0.56, 0.71, 0.57, 0.006, 'b', 0.1],                // its foot: the front bumper's top
          [2.32, 0.785, 0.265, 0.54, 0.69, 0.55, 0.003, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.30, the hubs' height: the arches half circles, 1.0 / 1.7 and -1.75 / -1.05)
        eye: { x: 0.31, y: 1.3, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.185, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.77], cap: [0.5, 0.51, 0.53], gap: 0.05 },
      regions: (std) => {
        const XD0 = 1.0, XB = -0.05, XD1 = -1.05, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.8, 1.3], y: [0.9, 1.3], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.3, 1.9], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.3, 1.9], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.27, 2.3], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.27, 2.3], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.7, 2.6], bands: ['tuck', 'side'], y: [-1, 0.55] }, { part: 'bumperF', x: [2.3, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.75], bands: ['tuck', 'side'], y: [-1, 0.57] }, { part: 'bumperR', x: [-2.6, -2.33], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.3], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.27, 2.3], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.4, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.9], side: s });   // (the rear quarters, the C-pillars: the body's)
        R.push({ part: 'hood', x: [1.6, 2.27], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.6, -2.25], bands: ['window', 'edge', 'crown'], top: true });   // (the tailgate: its glass, its face)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], DRED = [0.26, 0.03, 0.03];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the doors' glass (from the C-pillar to the A-pillar), the big window behind them, the sills a shade darker
        //      between the arches; the windscreen and the tailgate's glass the loft's top there ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 1.0 ? G : P;                // (the front door glass's front corner)
            if (kind === 'r') return k === 5 || k === 3 ? G : P;        // (the doors' glass, the window behind them; the solid C-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the tailgate's glass; else the roof, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [10, 38] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the glass, the B- and D-pillars black, the C-pillar in paint between the frames, the A-pillar's foot in paint ----
        const XQ = -1.475, XC = -1.575;   // (the paint of the C-pillar between them)
        LD.band([[XQ, 0], [1.0, 0], [1.0, 0.05], [XQ, 0.05]], B, null, 0.009);                         // along the belt
        LD.band([[-2.24, 0], [XC, 0], [XC, 0.05], [-2.24, 0.05]], B, null, 0.009);                // the rear window's frame: along the belt
        LD.band([[XQ, 0.93], [0.75, 0.93], [0.75, 0.98], [0.1, 0.98], [XQ, 1]], B, null, 0.009);        // under the roof's edge
        LD.band([[-2.24, 0.93], [XC, 0.93], [XC, 1], [-2.24, 1]], B, null, 0.009);                // under the roof's edge
        LD.band([[-0.11, 0], [0.01, 0], [0.01, 0.98], [-0.11, 0.98]], B, null, 0.009);                  // the B-pillar (split at the doors' edge)
        LD.band([[-1.62, 0], [XC, 0], [XC, 1], [-1.62, 1]], B, null, 0.009);                            // the C-pillar's edges: each window in its own frame,
        LD.band([[XQ, 0], [-1.42, 0], [-1.42, 1], [XQ, 1]], B, null, 0.009);                            // the pillar between them in paint: it stays when the panes break
        LD.band([[-1.08, 0], [-1.02, 0], [-1.02, 0.98], [-1.08, 0.98]], B, null, 0.009);                // the frame between the sliding door's glass and the window behind it (they break apart)
        LD.band([[-2.24, 0], [-2.17, 0], [-2.17, 1], [-2.24, 1]], B, null, 0.009);                      // the D-pillar (black)
        LD.band([[0.8, 0.88], [1.0, 0.04], [1.0, 1], [0.75, 1]], P, null, 0.01);                        // the A-pillar (paint, over the glass's edge)
        // ---- the roof's beads (the drip rail's moulding, down the A-pillar to the cowl) and the cowl's scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-2.22, -1.6, 0.75, 1.57].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.02, 0.008], [-0.02, 0.006]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.59, -0.73], [1.635, -0.77], [1.635, 0.77], [1.59, 0.73]], B, 0.006);
        // ---- the side: the shoulder's crease (a line a shade under the paint), the shut lines, the sliding doors' rail along the rear
        //      quarter under the window, the handles, the fuel cap (no stripe stock: the garage's, K.deli mounts.crte) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[2.2, 0.8], [-2.3, 0.82], [-2.3, 0.829], [2.2, 0.809]], K.shade(P, 0.78), null, 0.005);
        for (const x of [1.0, -0.05, -1.05]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 1.0], [x - 0.006, 1.0]], D, null, 0.005);
        LD.side([[-2.0, 1.0], [-1.05, 1.0], [-1.05, 1.018], [-2.0, 1.018]], D, null, 0.005);
        const HX = [[0.07, 'door'], [-0.2, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.92, sd * HZ(x), 0.12, 0.024, K.shade(P, 0.7), { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.92 + Math.cos(i * Math.PI / 3) * 0.05, 0.86 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.92, 'w') + 0.004]), D, { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 5, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: big upright head lamps swept round the corners (parts of their own), a white strip along each top, the indicator
        //      at the outer end; a two-slat grille between them in a body-coloured bar ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.54;
          const LP = [[-0.16, -0.06], [0.15, -0.06], [0.18, 0.04], [0.16, 0.07], [-0.16, 0.06]];   // (the lens: outwards, up)
          K.headLamp(2.284, 0.74, z, 0.08, { pts: LP, ring: B, lean: 0.06, host: hz });
          K.rect(2.29, 0.738, z - sd * 0.02, 0.22, 0.07, [0.7, 0.72, 0.76], { host: hz });   // (the reflector behind the lens)
          K.rect(2.288, 0.79, z + sd * 0.02, 0.26, 0.012, [0.95, 0.95, 0.92], { host: hz });
          K.rect(2.289, 0.75, z + sd * 0.145, 0.05, 0.05, AMB, { host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 2.2996 - (y - 0.58) * 0.1039, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.526 + i * 0.0195, 0.526 + (i + 1) * 0.0195, 0.5, -0.035), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.526, 0.49], [0.526, 0.795], [0.838, 0.81], [0.858, 0.49]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            face(q(0.595, 0.84, 0.35, 0.007), P, [1, 0, 0]); face(q(0.595, 0.84, 0.35, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.grille(2.297, 0.72, 0, 0.62, 0.1, { slats: 2 });
          });
        });
        // ---- the front bumper: a grey lower band, a wide intake, the plate in it ----
        K.part('bumperF', () => {
          face([[2.324, 0.27, -0.78], [2.324, 0.27, 0.78], [2.324, 0.46, 0.78], [2.324, 0.46, -0.78]], [0.56, 0.57, 0.59], [1, 0, 0]);   // (the grey lower bumper)
          face([[2.326, 0.3, -0.42], [2.326, 0.3, 0.42], [2.326, 0.42, 0.42], [2.326, 0.42, -0.42]], B, [1, 0, 0]);
          K.rect(2.328, 0.36, 0, 0.36, 0.11, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.323, 0.47, sd * 0.6, 0.1, 0.03, AMB, { part: 'bumperF' });
          K.rect(1.82, 0.82, sd * (L.prop(1.82, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.23, 0.22, 0, 0.13, 0.05, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.27, 0.23, 0, 0.12, 0.045, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together), the big mirrors on the doors' front corners (in the paint) ----
        for (const z of [-0.36, 0.26]) K.bar([1.64, L.topY(1.64, z - 0.27) + 0.012, z - 0.27], [1.57, L.topY(1.57, z + 0.27) + 0.012, z + 0.27], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.0, 1.12, sd * 0.94, { col: P, w: 0.12, h: 0.12, d: 0.15, crack: 1 }); });
        // ---- the roof (the garage's sunroof and scoop: stock neither); no spoiler stock (the garage's wing: K.deli, mounts.krilo) ----
        for (const sd of [-1, 1]) { const z = sd * 0.58;   // (the roof rails: two low rails along the roof's edges)
          K.bar([-2.1, L.topY(-2.1, z) + 0.022, z], [0.3, L.topY(0.3, z) + 0.022, z], 0.016, [0.62, 0.63, 0.66], { n: 3, part: 'body' }); }
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: tall upright lamps at the tailgate's lower corners (parts of their own: the lit lens, its dark copy behind it,
        //      the reversing and the amber strip leave together), the plate between them ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.71;
          K.tailLamp(-2.329, 0.8, z, 0.12, 0.38, { host: tp, pts: [[-0.05, -0.19], [0.06, -0.19], [0.06, 0.19], [-0.04, 0.19]].map(([u, v]) => [sd * u, v]) });
          K.rect(-2.326, 0.8, z, 0.1, 0.36, DRED, { dir: '-x', host: tp });
          K.rect(-2.333, 0.68, z, 0.09, 0.05, [0.85, 0.85, 0.86], { dir: '-x', host: tp });
          K.rect(-2.332, 0.93, z, 0.09, 0.05, AMB, { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-2.322, 0.9, 0, 0.5, 0.03, D, { dir: '-x' });   // (the tailgate's handle bar; the rear wiper on its glass)
          K.bar([-2.31, 1.1, 0.05], [-2.283, 1.45, -0.32], 0.009, B, { n: 3 }); }));
        K.box(-2.332, 0.66, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        K.part('bumperR', () => { K.rect(-2.354, 0.4, 0, 1.56, 0.24, [0.56, 0.57, 0.59], { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.38, 0.28, -0.45, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial: a short whip on the roof's rear, right ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.4, 0.4);
          K.box(-1.4, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.4, y0 + 0.012, 0.4], [-1.75, y0 + 0.06, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.32, -1.75, 0.79, 0.245], [-1.75, -1.05, 0.63, 0.21], [-1.05, 1.0, 0.8, 0.195], [1.0, 1.7, 0.63, 0.198], [1.7, 2.29, 0.76, 0.235]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.625, 1.01, -0.7], [1.625, 1.01, 0.7]);
        K.hinge('trunk', [-2.25, 1.78, -0.55], [-2.25, 1.78, 0.55]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.985], ['door2', -0.065]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.4, sd * 0.85], [x, 0.95, sd * 0.85]);
        // ---- Visoki: the handles' grips, the shut lines (bonnet, sill, tailgate), the plates framed with dark bars (no badges) ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.911, sd * (HZ(x) + 0.006), 0.1, 0.016, 0.012, 0, K.shade(P, 0.85), null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[1.64, sd * 0.765], [2.19, sd * 0.735], [2.19, sd * 0.742], [1.64, sd * 0.772]], D, 0.004);
          LD.side([[-1.05, 0.33], [1.0, 0.33], [1.0, 0.337], [-1.05, 0.337]], D, null, 0.005);
          K.rect(-2.334, 0.6, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.3285, 0.36, 1, 'bumperF', 0.36, 0.11], [-2.335, 0.66, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(0.4, 1.2, -0.36, { inner: true, r: 0.12, lean: 0.2, hands: [0.96, 1.1, 0.15], feet: [1.3, 0.38, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin, three rows; the B- and the C-pillar's posts; the engine across the short bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.32, 0.34, 0.38], SEAT2 = [0.12, 0.12, 0.13];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), Y = 0.08;
          // the flat carpet (no tunnel), the load floor behind the third row
          K.face([[-1.8, 0.25, 0.76], [1.5, 0.25, 0.76], [1.5, 0.25, -0.76], [-1.8, 0.25, -0.76]], CARP, IN);
          K.face([[-1.8, 0.44, 0.74], [-1.8, 0.44, -0.74], [-2.28, 0.44, -0.72], [-2.28, 0.44, 0.72]], CARP, IN);
          // the dashboard: one skin across, far forward under the long windscreen; the binnacle over two dials (driver's side, left), the
          // centre stack with its display, knobs, vents and the gear lever, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[1.57, 1.02], [1.33, 0.985], [1.22, 0.96], [1.18, 0.88], [1.21, 0.74], [1.39, 0.7], [1.55, 0.76]].map(([x, y]) => [x, y, z]);
          K.skin([-0.78, -0.14, 0.14, 0.78].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(1.27, 0.975, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(1.188, 0.93, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(1.186, 0.93, z, r, 8, BLK, -1, IN);
            face([[1.184, 0.926, z - 0.003], [1.184, 0.934, z + 0.003], [1.184, 0.966, z + (dz < 0 ? 0.024 : -0.016)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(1.2, 0.68, 0, 0.06, 0.24, 0.28, 0, PL2, PL2, true, IN);
          face([[1.178, 0.84, -0.1], [1.178, 0.84, 0.1], [1.178, 0.9, 0.1], [1.178, 0.9, -0.1]], [0.08, 0.12, 0.16], BK, IN);
          for (const dz of [-0.07, 0.07]) K.discX(1.185, 0.75, dz, 0.018, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(1.192, 0.92, sd * 0.66, 0.042, 6, PL3, -1, IN); K.discX(1.19, 0.92, sd * 0.66, 0.031, 6, BLK, -1, IN); }
          face([[1.2, 0.76, 0.2], [1.2, 0.76, 0.54], [1.188, 0.85, 0.54], [1.188, 0.85, 0.2]], PL2, BK, IN);
          K.bar([1.17, 0.8, -0.13], [1.06, 0.74, -0.13], 0.008, [0.5, 0.5, 0.52], inn());   // (the gear lever out of the dash: a walk-through cabin)
          K.box(1.055, 0.72, -0.13, 0.04, 0.04, 0.04, 0, BLK, PL3, true, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [1.0, 1.1, DZ], ax = [0.55, -0.83], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [1.22, 0.95, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: grey-blue cloth, dark bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = 0.45;
            K.box(x0, 0.32 + Y, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.26, 0.47 + Y, z - 0.2], [x0 - 0.26, 0.47 + Y, z + 0.2], [x0 - 0.37, 1.06 + Y, z + 0.18], [x0 - 0.37, 1.06 + Y, z - 0.18]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.5 + Y, z + s2 * 0.22], [x0 - 0.31, 0.52 + Y, z + s2 * 0.22], [x0 - 0.39, 0.97 + Y, z + s2 * 0.21], [x0 - 0.31, 0.97 + Y, z + s2 * 0.21]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.36, 0.99 + Y, z - 0.12], [x0 - 0.36, 0.99 + Y, z + 0.12], [x0 - 0.38, 1.11 + Y, z + 0.11], [x0 - 0.38, 1.11 + Y, z - 0.11]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.32, 1.02 + Y, z + sd * 0.19], [x0 + 0.08, 0.5 + Y, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the middle bench (its cushion, its back, two headrests) and the third row (cushion, back) behind it
          for (const [x0, w, hr] of [[-0.55, 1.24, true], [-1.42, 1.18, false]]) {
            K.box(x0, 0.3 + Y, 0, 0.44, 0.15, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.2, 0.45 + Y, -w / 2], [x0 - 0.2, 0.45 + Y, w / 2], [x0 - 0.3, 0.95 + Y, w / 2 - 0.02], [x0 - 0.3, 0.95 + Y, 0.02 - w / 2]], 0.08, SEAT, IN);
            if (hr) for (const sd of [-1, 1]) K.plate([[x0 - 0.29, 0.92 + Y, sd * 0.36 - 0.09], [x0 - 0.29, 0.92 + Y, sd * 0.36 + 0.09], [x0 - 0.31, 1.01 + Y, sd * 0.36 + 0.085], [x0 - 0.31, 1.01 + Y, sd * 0.36 - 0.085]], 0.06, SEAT2, IN); }
          // the pedals
          for (const dz of [-0.1, 0.1]) face([[1.32, 0.34, DZ + dz - 0.03], [1.32, 0.34, DZ + dz + 0.03], [1.34, 0.42, DZ + dz + 0.03], [1.34, 0.42, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a cloth insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) for (const [h, xm, k] of [['door', 0.5, 1], ['door2', -0.55, 0.85]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xm, 0.74 + Y, z, 0.9 * k, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(xm - 0.03, 0.76 + Y, z - sd * 0.002, 0.7 * k, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xm - 0.05, 0.66 + Y, z - sd * 0.03, 0.45 * k, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xm + 0.3 * k, 0.82 + Y, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xm + 0.25 * k, 0.48 + Y, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.05, 1.0, sd * 0.8], [-0.05, 1.8, sd * 0.68], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.5, 1.0, sd * 0.8], [-1.55, 1.8, sd * 0.66], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.95, 0.3, 0, { l: 0.42, w: 0.7, h: 0.4 });
        K.box(1.95, 0.7, 0, 0.3, 0.05, 0.46, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.75, 0.5, 0.5, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.8, 0.6, -0.5], [1.8, 0.75, -0.5], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.8, 0.52, sd * 0.64, 0.1, 0.32, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.67, 0.7, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (the support panel, the radiator, the posts, the aprons, the rails, the cross member,
        //      the crash bar); the tail's rear panel and crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.18, 0.41, 0, 1.5, 0.34, K.shade(P, 0.62), od('x'));
          K.box(2.21, 0.28, 0, 0.05, 0.45, 1.0, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.36, 0.45, 0.54, 0.63]) K.rect(2.2365, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.2, 0.42, sd * 0.76, 0.08, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(2.03, 0.41, sd * 0.8, 0.3, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(2.12, 0.4, sd * 0.47, 0.16, 0.1, ST, od('y')); }
          K.rect(2.19, 0.235, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.27, 0.28, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o);
          K.rect(-2.28, 0.42, 0, 1.5, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.29, 0.28, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot over the dash ----
        { const A = [1.585, L.topY(1.585, 0) - 0.015, 0], E = [1.34, 0.995, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const Bp = [1.585, L.topY(1.585, 0.3) - 0.015, sd * 0.3], C = [1.58, L.topY(1.58, 0.76) - 0.02, sd * 0.76], Dp = [1.34, 0.995, sd * 0.76], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, Dp, C]); f([E, C, Bp]); f([E, Bp, A]); } }
      },
    },
  });
})();
