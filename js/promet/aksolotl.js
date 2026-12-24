/* Prometno vozilo 'aksolotl' (Promet KAR, docs/promet-kar.md) — AKSOLOTL: majhen karavan s petimi vrati, 4.3 m, bel, v prometu na
   progah Srednje Amerike in Karibov; uporabnik ga ne izbere. Razred in mere: majhni karavani iz rabljenega japonskega uvoza na Jamajki,
   pogosti za dostavo (vir: tabela v docs/promet-kar.md); oblika lastna: streha do konca, skoraj navpicna zadnja vrata s steklom, okno
   za zadnjimi vrati, stresni nosilci, pokoncne zadnje luci na vogalih, ozki zarometi z enojno rezo maske, siv spodnji odbijac, jeklena
   platisca s pokrovi; brez znakov, napisov in imen. Videz iz IGUANE (js/promet/iguana.js), skrcen na phys.len / phys.wid
   (x 4.3 / 4.45, z 1.7 / 1.73). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'aksolotl', name: 'AKSOLOTL', cat: 'mali', ord: 118, traffic: 'kar',
    colors: [0xf0f0ec, 0xe8e8e4, 0xc4c8cc, 0xb8c8d4],   // (bele (dostava), srebrna, svetlo sivomodra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Majhen karavan s petimi vrati v prometu Srednje Amerike in Karibov.',
    phys: { mass: 1120, a: 1.2, b: 1.4, kI: 1.08, kw: 79, redline: 6000, idle: 800, gears: [3.73, 2.05, 1.32, 0.97, 0.76], final: 4.06, rw: 0.3, cDrag: 0.33, len: 4.3, wid: 1.7, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 3, grip: 4, weight: 6, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.29, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -1, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.13, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.13, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.79, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.79, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.25, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.25, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.05, turbo: 0, loud: 0.62 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', trunk: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.47, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.265, lz: -1, y: 0.86 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.265, lz: 1, y: 0.86 },
        // (the head lamps on the lamp face, the tail lamps on the boot lid's rear face, the plate on the lid (on: it turns with it, goes with
        // it); the front wipers on the cowl; the aerial on the roof's right rear)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.06, lx: 0.915, lz: -0.6, y: 0.74 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.06, lx: 0.915, lz: 0.6, y: 0.74 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -1.06, lz: -0.7, y: 0.85 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -1.06, lz: 0.7, y: 0.85 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.277, h: 0.05, lx: 0.917, lz: 0, y: 0.72 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: 0.934, lz: 0, y: 0.36 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.06, lz: 0, y: 0.705, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.47, lz: -0.05, y: 0.99 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.5, lz: 0.46, y: 1.47 },
      },
      over: { hood: { lx: 0.68, y: 0.92, h: 0.06 }, trunk: { lx: -1.04, y: 1.15, h: 0.06 }, doorL: { lx: 0.16, y: 0.86 }, doorR: { lx: 0.16, y: 0.86 },
        mirrorL: { lx: 0.36, y: 1.0 }, mirrorR: { lx: 0.36, y: 1.0 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.45, wid: 1.73, door: [0.87, -0.15], bumpY: [0.55, 0.57],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.38, 0.8, 0.27, 0.55, 0.74, 0.56, 0.004, 'b', 0.08],          // the rear bumper's face (the cap)
          [-2.36, 0.83, 0.25, 0.575, 0.77, 0.59, 0.006, 'b', 0.08],             // its top: the boot lid's rear face from here (the tail lamps)
          [-2.33, 0.845, 0.23, 0.92, 0.74, 0.935, 0.01, 'gr', 0.08],            // the tailgate's glass's foot
          [-2.25, 0.85, 0.21, 0.95, 0.68, 1.4, 0.04, 'r', 0.09],                // the roof's rear edge: the window behind the rear doors from here
          [-1.3, 0.86, 0.195, 0.98, 0.65, 1.44, 0.045, 'r', 0.105],             // the C-pillar (solid) from here
          [-0.97, 0.865, 0.19, 0.98, 0.67, 1.465, 0.05, 'r', 0.11],             // the C-pillar's front: the doors' glass from here
          [0.22, 0.865, 0.19, 0.94, 0.69, 1.47, 0.05, 'gf', 0.11],              // the windscreen's top
          [1.05, 0.86, 0.19, 0.925, 0.78, 0.955, 0.045, 'b', 0.11],             // its base (the cowl): the bonnet
          [1.96, 0.84, 0.2, 0.83, 0.75, 0.845, 0.016, 'b', 0.1],                // the bonnet's front edge
          [2.025, 0.82, 0.225, 0.81, 0.73, 0.825, 0.01, 'b', 0.1],              // the lamp face's top
          [2.055, 0.805, 0.245, 0.56, 0.71, 0.57, 0.006, 'b', 0.1],             // its foot: the front bumper's top
          [2.07, 0.785, 0.265, 0.54, 0.69, 0.55, 0.003, 'b', 0.1]],             // the bumper's face (the cap)
        // (yb + tuck = 0.30, the hubs' height, from the rear window's foot to the bonnet's front: the arches half circles, 0.87 / 1.57
        // and -1.73 / -1.03)
        eye: { x: -0.14, y: 1.2, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.175, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.77], cap: [0.5, 0.51, 0.53], gap: 0.05 },
      regions: (std) => {
        const XD0 = 0.87, XB = -0.15, XD1 = -1.03, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.55, 1.1], y: [0.8, 1.2], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.3, 1.55], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.3, 1.55], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.025, 2.055], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.025, 2.055], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.57, 2.5], bands: ['tuck', 'side'], y: [-1, 0.55] }, { part: 'bumperF', x: [2.055, 2.5], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.5, -1.73], bands: ['tuck', 'side'], y: [-1, 0.57] }, { part: 'bumperR', x: [-2.5, -2.36], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.055], bands: ['tuck', 'side', 'window'], y: [-1, 1.0], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.025, 2.055], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.4, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });   // (the rear quarters, the C-pillars: the body's)
        R.push({ part: 'hood', x: [1.05, 2.025], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.5, -2.25], bands: ['window', 'edge', 'crown'], top: true });   // (the tailgate: its glass, its face)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DRED = [0.26, 0.03, 0.03];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the doors' glass (from the C-pillar to the A-pillar), the sills a shade darker between the arches; the
        //      windscreen and the rear window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.87 ? G : P;               // (the front door glass's front corner)
            if (kind === 'r') return k === 5 || k === 3 ? G : P;        // (the doors' glass, the window behind them; the solid C-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the rear window; else the roof, the bonnet, the boot lid)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [10, 38] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the doors' glass, the B-pillar black, the A-pillar's foot in paint ----
        const XQ = -0.99;
        LD.band([[XQ, 0], [0.87, 0], [0.87, 0.06], [XQ, 0.06]], B, null, 0.009);                       // along the belt
        LD.band([[-2.24, 0], [-1.31, 0], [-1.31, 0.07], [-2.24, 0.07]], B, null, 0.009);                // the rear window's frame: along the belt
        LD.band([[XQ, 0.915], [0.22, 0.915], [0.22, 0.975], [-0.5, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[-2.24, 0.92], [-1.31, 0.92], [-1.31, 1], [-2.24, 1]], B, null, 0.009);                // under the roof's edge
        LD.band([[-0.21, 0], [-0.09, 0], [-0.09, 0.975], [-0.21, 0.975]], B, null, 0.009);              // the B-pillar (split at the doors' edge)
        LD.band([[XQ, 0], [-0.91, 0], [-0.91, 1], [XQ, 1]], B, null, 0.009);                            // the rear door glass's rear frame
        LD.band([[-2.24, 0], [-2.17, 0], [-2.17, 1], [-2.24, 1]], B, null, 0.009);                      // the D-pillar (black)
        LD.band([[0.265, 0.86], [0.87, 0.04], [0.87, 1], [0.22, 1]], P, null, 0.01);                    // the A-pillar (paint, over the glass's edge)
        // ---- the roof's beads (the drip rail's moulding, down the A-pillar to the cowl) and the cowl's scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-2.22, -1.28, 0.22, 1.02].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.04, -0.73], [1.085, -0.77], [1.085, 0.77], [1.04, 0.73]], B, 0.006);
        // ---- the side: the shoulder's crease rising from the front fender to the tail (a line a shade under the paint), the shut lines,
        //      the handles, the fuel cap, the tail lamps' wrap onto the rear quarters (no stripe stock: the garage's, K.deli mounts.crte) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[1.9, 0.76], [-2.3, 0.79], [-2.3, 0.799], [1.9, 0.769]], K.shade(P, 0.78), null, 0.005);
        for (const x of [0.87, -0.15, -1.03]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.93], [x - 0.006, 0.93]], D, null, 0.005);
        const HX = [[-0.02, 'door'], [-0.88, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.86, sd * HZ(x), 0.12, 0.024, K.shade(P, 0.7), { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.5 + Math.cos(i * Math.PI / 3) * 0.05, 0.84 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.5, 'w') + 0.004]), D, { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 5, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: slim trapezoid head lamps, their inner ends turned down (their own outline, parts of their own), a white light
        //      strip along each top, the indicator at the outer end; a slim slot between them in the body-coloured bar, a wider one under ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: !K.hi, sub: 'hole' }, x = (y) => 2.055 - (y - 0.57) * 0.1176;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.52 + i * 0.0326, 0.52 + (i + 1) * 0.0326, 0.35, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.52, 0.34], [0.52, 0.7], [0.813, 0.72], [0.813, 0.34]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.52;
          K.headLamp(2.037, 0.735, z, 0.07, { pts: [[-0.17, -0.04], [0.15, -0.04], [0.18, 0.0], [0.17, 0.04], [-0.17, 0.04]], ring: B, lean: 0.08, host: hz });
          K.rect(2.033, 0.74, z, 0.34, 0.08, [0.05, 0.05, 0.055], { host: hz });   // (its socket: seen once the lamp is knocked out)
          K.rect(2.043, 0.738, z - sd * 0.02, 0.24, 0.05, [0.7, 0.72, 0.76], { host: hz });   // (the reflector behind the lens)
          K.rect(2.041, 0.772, z + sd * 0.02, 0.26, 0.01, [0.95, 0.95, 0.92], { host: hz });
          K.rect(2.042, 0.745, z + sd * 0.145, 0.05, 0.03, AMB, { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => { K.grille(2.04, 0.72, 0, 0.66, 0.06, { slats: 1 }); }));
        K.rect(2.0406, 0.72, 0, 0.634, 0.055, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: a wide lower trapezoid intake (two slats), the plate in it, fog lamps in slim black bezels by its corners ----
        K.part('bumperF', () => {
          face([[2.074, 0.27, -0.78], [2.074, 0.27, 0.78], [2.074, 0.46, 0.78], [2.074, 0.46, -0.78]], [0.56, 0.57, 0.59], [1, 0, 0]);   // (the grey lower bumper)
          face([[2.076, 0.3, -0.4], [2.076, 0.3, 0.4], [2.076, 0.42, 0.4], [2.076, 0.42, -0.4]], B, [1, 0, 0]);
          K.rect(2.078, 0.36, 0, 0.36, 0.11, WH, { part: 'plateF' }); K.rect(2.077, 0.36, 0, 0.36, 0.11, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.073, 0.47, sd * 0.58, 0.1, 0.03, AMB, { part: 'bumperF' });
          K.rect(1.65, 0.8, sd * (L.prop(1.65, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.98, 0.22, 0, 0.13, 0.05, 1.4, 0, B, null, false, { part: 'bumperF' }); K.box(-2.3, 0.23, 0, 0.12, 0.045, 1.4, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together), the mirrors (in the paint) ----
        for (const z of [-0.36, 0.26]) K.bar([1.09, L.topY(1.09, z - 0.25) + 0.012, z - 0.25], [1.03, L.topY(1.03, z + 0.25) + 0.012, z + 0.25], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.8, 1.0, sd * 0.94, { col: P, w: 0.11, h: 0.09, d: 0.14, crack: 1 }); });
        // ---- the roof (the garage's sunroof and scoop: stock neither); no spoiler stock (the garage's wing: K.deli, mounts.krilo) ----
        for (const sd of [-1, 1]) { const z = sd * 0.56;   // (the roof rails: two low rails along the roof's edges)
          K.bar([-2.05, L.topY(-2.05, z) + 0.022, z], [-0.25, L.topY(-0.25, z) + 0.022, z], 0.016, [0.62, 0.63, 0.66], { n: 3, part: 'body' }); }
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: wide horizontal lamps on the boot lid's rear face under its edge (parts of their own: the lit lens, its dark copy
        //      behind it, the reversing strip, the amber strip and the ribs leave together), a dark garnish between them, the plate under it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.71;
          K.tailLamp(-2.352, 0.78, z, 0.12, 0.3, { host: tp, pts: [[-0.05, -0.15], [0.06, -0.15], [0.06, 0.15], [-0.04, 0.15]].map(([u, v]) => [sd * u, v]) });
          K.rect(-2.349, 0.78, z, 0.1, 0.28, DRED, { dir: '-x', host: tp });
          K.rect(-2.356, 0.7, z, 0.09, 0.05, [0.85, 0.85, 0.86], { dir: '-x', host: tp });
          K.rect(-2.356, 0.77, z, 0.09, 0.05, AMB, { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-2.347, 0.8, 0, 0.6, 0.03, D, { dir: '-x' });   // (the tailgate's handle bar; the rear wiper on its glass)
          K.bar([-2.29, 1.02, 0.05], [-2.25, 1.24, -0.32], 0.009, B, { n: 3 }); }));
        K.box(-2.362, 0.65, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        K.part('bumperR', () => { K.rect(-2.384, 0.4, 0, 1.56, 0.24, [0.56, 0.57, 0.59], { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.41, 0.28, -0.45, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial: a short whip on the roof's rear, right ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.1, 0.4);
          K.box(-1.1, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.1, y0 + 0.012, 0.4], [-1.45, 1.52, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.34, -1.73, 0.79, 0.245], [-1.73, -1.03, 0.63, 0.21], [-1.03, 0.87, 0.8, 0.195], [0.87, 1.57, 0.63, 0.198], [1.57, 2.04, 0.76, 0.235]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.075, 0.95, -0.7], [1.075, 0.95, 0.7]);
        K.hinge('trunk', [-2.25, 1.39, -0.55], [-2.25, 1.39, 0.55]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.855], ['door2', -0.165]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.4, sd * 0.85], [x, 0.9, sd * 0.85]);
        // ---- Visoki: the handles' grips, the shut lines (bonnet, sill, boot lid), the plates framed with dark bars (no badges) ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.851, sd * (HZ(x) + 0.006), 0.1, 0.016, 0.012, 0, K.shade(P, 0.85), null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[1.09, sd * 0.765], [1.95, sd * 0.735], [1.95, sd * 0.742], [1.09, sd * 0.772]], D, 0.004);
          LD.side([[-1.03, 0.33], [0.87, 0.33], [0.87, 0.337], [-1.03, 0.337]], D, null, 0.005);
          K.rect(-2.364, 0.596, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.0785, 0.36, 1, 'plateF', 0.36, 0.11], [-2.365, 0.705, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.05, 1.1, -0.36, { inner: true, r: 0.12, lean: 0.25, hands: [0.46, 1.01, 0.15], feet: [0.82, 0.3, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and the C-pillar's posts; the engine across the bay, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.3, 0.32, 0.36], SEAT2 = [0.12, 0.12, 0.13];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the carpet, the tunnel
          K.face([[-1.8, 0.215, 0.76], [0.95, 0.215, 0.76], [0.95, 0.215, -0.76], [-1.8, 0.215, -0.76]], CARP, IN);
          K.box(0.25, 0.213, 0, 1.1, 0.1, 0.26, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across; the binnacle over two dials (driver's side, left), the centre stack with its display, knobs and
          // vents, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[1.02, 0.94], [0.78, 0.905], [0.67, 0.88], [0.63, 0.8], [0.66, 0.66], [0.84, 0.62], [1.0, 0.68]].map(([x, y]) => [x, y, z]);
          K.skin([-0.78, -0.14, 0.14, 0.78].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(0.72, 0.895, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(0.638, 0.85, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.636, 0.85, z, r, 8, BLK, -1, IN);
            face([[0.634, 0.846, z - 0.003], [0.634, 0.854, z + 0.003], [0.634, 0.886, z + (dz < 0 ? 0.024 : -0.016)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.65, 0.6, 0, 0.06, 0.24, 0.28, 0, PL2, PL2, true, IN);
          face([[0.628, 0.76, -0.1], [0.628, 0.76, 0.1], [0.628, 0.82, 0.1], [0.628, 0.82, -0.1]], [0.08, 0.12, 0.16], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.635, 0.67, dz, 0.018, 6, PL3, -1, IN);
          for (const dz of [-0.06, 0.06]) face([[0.628, 0.715, dz - 0.04], [0.628, 0.715, dz + 0.04], [0.628, 0.74, dz + 0.04], [0.628, 0.74, dz - 0.04]], BLK, BK, IN);
          for (const sd of [-1, 1]) { K.discX(0.642, 0.84, sd * 0.66, 0.042, 6, PL3, -1, IN); K.discX(0.64, 0.84, sd * 0.66, 0.031, 6, BLK, -1, IN); }
          face([[0.65, 0.68, 0.2], [0.65, 0.68, 0.54], [0.638, 0.77, 0.54], [0.638, 0.77, 0.2]], PL2, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [0.51, 1.01, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.69, 0.87, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: grey-blue cloth, dark bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = 0.0;
            K.box(x0, 0.32, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.26, 0.47, z - 0.2], [x0 - 0.26, 0.47, z + 0.2], [x0 - 0.39, 1.06, z + 0.18], [x0 - 0.39, 1.06, z - 0.18]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.5, z + s2 * 0.22], [x0 - 0.31, 0.52, z + s2 * 0.22], [x0 - 0.41, 0.97, z + s2 * 0.21], [x0 - 0.33, 0.97, z + s2 * 0.21]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.38, 0.99, z - 0.12], [x0 - 0.38, 0.99, z + 0.12], [x0 - 0.4, 1.11, z + 0.11], [x0 - 0.4, 1.11, z - 0.11]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.34, 1.02, z + sd * 0.19], [x0 + 0.08, 0.5, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf under the rear window
          K.box(-1.0, 0.3, 0, 0.44, 0.15, 1.24, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.45, -0.62], [-1.2, 0.45, 0.62], [-1.3, 0.95, 0.6], [-1.3, 0.95, -0.6]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.29, 0.92, sd * 0.36 - 0.09], [-1.29, 0.92, sd * 0.36 + 0.09], [-1.31, 1.01, sd * 0.36 + 0.085], [-1.31, 1.01, sd * 0.36 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.3, 0.42, 0.74], [-1.3, 0.42, -0.74], [-2.28, 0.42, -0.72], [-2.28, 0.42, 0.72]], CARP, IN);   // (the load floor)
          // the console: the gear lever, the hand brake; the pedals
          K.box(0.4, 0.28, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.42, 0.38, 0], [0.42, 0.42, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.42, 0.4, 0], [0.39, 0.57, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.388, 0.565, 0, 0.04, 0.04, 0.04, 0, BLK, PL3, true, IN);
          K.box(0.1, 0.24, 0, 0.34, 0.06, 0.11, 0, PL, PL, true, IN);
          K.bar([0.22, 0.31, 0], [-0.03, 0.39, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.82, 0.26, DZ + dz - 0.03], [0.82, 0.26, DZ + dz + 0.03], [0.84, 0.34, DZ + dz + 0.03], [0.84, 0.34, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a cloth insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) for (const [h, xm, k] of [['door', 0.36, 1], ['door2', -0.59, 0.75]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xm, 0.74, z, 0.9 * k, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(xm - 0.03, 0.76, z - sd * 0.002, 0.7 * k, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xm - 0.05, 0.66, z - sd * 0.03, 0.45 * k, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xm + 0.3 * k, 0.82, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xm + 0.25 * k, 0.48, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.15, 0.95, sd * 0.8], [-0.15, 1.42, sd * 0.64], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.03, 0.95, sd * 0.8], [-1.28, 1.41, sd * 0.62], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.5, 0.28, 0, { l: 0.45, w: 0.7, h: 0.4 });
        K.box(1.5, 0.68, 0, 0.32, 0.05, 0.46, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.2, 0.45, 0.5, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.25, 0.57, -0.5], [1.25, 0.72, -0.5], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.25, 0.5, sd * 0.64, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.12, 0.65, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (the support panel, the radiator, the posts, the aprons, the rails, the cross member,
        //      the crash bar); the tail's rear panel and crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.93, 0.41, 0, 1.5, 0.34, K.shade(P, 0.62), od('x'));
          K.box(1.96, 0.28, 0, 0.05, 0.45, 1.0, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.36, 0.45, 0.54, 0.63]) K.rect(1.9865, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.95, 0.42, sd * 0.76, 0.08, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.78, 0.41, sd * 0.8, 0.3, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.87, 0.4, sd * 0.47, 0.16, 0.1, ST, od('y')); }
          K.rect(1.94, 0.235, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.02, 0.28, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o);
          K.rect(-2.31, 0.42, 0, 1.5, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.32, 0.28, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot over the dash ----
        { const A = [1.035, L.topY(1.035, 0) - 0.015, 0], E = [0.79, 0.915, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const Bp = [1.035, L.topY(1.035, 0.3) - 0.015, sd * 0.3], C = [1.03, L.topY(1.03, 0.76) - 0.02, sd * 0.76], Dp = [0.79, 0.915, sd * 0.76], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, Dp, C]); f([E, C, Bp]); f([E, Bp, A]); } }
      },
    },
  });
})();
