/* Prometno vozilo 'koati' (Promet KAR, docs/promet-kar.md) — KOATI: kompaktni SUV (crossover), 4.4 m, v prometu na progah Srednje
   Amerike in Karibov; uporabnik ga ne izbere. Razred in mere najpogostejse vrste SUV v regiji (vir: tabela v docs/promet-kar.md), oblika
   lastna: deljeni zarometi (ozek dnevni trak ob robu pokrova, glavne luci spodaj v crnem ohisju), velika maska s tremi letvami, crne obloge
   blatnikov in pragov, crn zadnji stebricek (lebdeca streha), stresni nosilci, vodoravne zadnje luci z zavihkom na bok; brez znakov,
   napisov in imen. Videz v metrih (body.len / wid = phys). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'koati', name: 'KOATI', cat: 'mali', ord: 112, traffic: 'kar',
    colors: [0xeceae4, 0xc8ccd0, 0xb04030, 0x7a96b8],   // (bela, srebrna, opecnato rdeca, sivo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktni SUV v prometu Srednje Amerike in Karibov.',
    phys: { mass: 1300, a: 1.3, b: 1.32, kI: 0.95, kw: 90, redline: 6300, idle: 800, gears: [3.6, 1.95, 1.3, 0.98, 0.8], final: 4.2, rw: 0.34, cDrag: 0.36, len: 4.4, wid: 1.8, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 3, grip: 5, weight: 6, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.25, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.94, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.12, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.12, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.56, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.56, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.25, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.25, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.05, turbo: 0.4, loud: 0.7 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', grille: 'front grille', tailL: 'left tail lamp',
      tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.62, y0: 0.26, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 10, r: 0.55, h: 0.08, lx: -0.25, lz: -1, y: 0.98 },
        door2R: { z: 3, th: 0.72, m: 10, r: 0.55, h: 0.08, lx: -0.25, lz: 1, y: 0.98 },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.45, h: 0.05, lx: -0.92, lz: 0, y: 1.6 },
        // (the head lamps on the lamp face (the strip and the cluster under it one part), the tail lamps on the tailgate's corners, the plate
        // and the rear wiper on the tailgate (on: they turn with it, go with it); the front wipers on the cowl; the aerial on the roof's rear)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.975, lz: -0.64, y: 0.8 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.975, lz: 0.64, y: 0.8 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.36, h: 0.04, lx: 0.975, lz: 0, y: 0.765 },   // (the grille between the lamps: its own piece, off in a head-on knock; the radiator behind it stays)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: -0.68, y: 0.92 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: 0.68, y: 0.92 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: -0.985, lz: 0, y: 0.74, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.22, h: 0.03, lx: -0.95, lz: 0.2, y: 1.3, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.42, lz: -0.05, y: 1.08 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.2, h: 0.03, lx: -0.8, lz: 0.42, y: 1.62 },
      },
      over: { hood: { lx: 0.68, y: 1.0, h: 0.06 }, trunk: { lx: -0.98, y: 1.2 }, doorL: { lx: 0.17, y: 0.98 }, doorR: { lx: 0.17, y: 0.98 },
        mirrorL: { lx: 0.39, y: 1.1 }, mirrorR: { lx: 0.39, y: 1.1 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.4, wid: 1.8, door: [0.9, -0.17], bumpY: [0.62, 0.62],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.2, 0.84, 0.36, 0.6, 0.79, 0.62, 0.004, 'b', 0.1],            // the rear bumper's face (the cap)
          [-2.16, 0.865, 0.34, 0.62, 0.8, 0.64, 0.006, 'b', 0.1],               // its top: the tailgate's lower panel from here (the lamps on it)
          [-2.15, 0.87, 0.33, 1.02, 0.76, 1.04, 0.01, 'gr', 0.1],               // the rear window's foot (its sides the black D-pillar)
          [-1.98, 0.88, 0.27, 1.02, 0.7, 1.58, 0.04, 'r', 0.07],                // the roof's rear edge (the spoiler over it): the D-pillar from here
          [-1.55, 0.89, 0.26, 1.01, 0.72, 1.61, 0.045, 'r', 0.08],              // the D-pillar's front: the quarter window from here
          [-0.93, 0.895, 0.26, 1.0, 0.73, 1.615, 0.045, 'r', 0.08],             // the rear door's rear edge: the doors' glass from here
          [0.12, 0.895, 0.26, 0.99, 0.74, 1.62, 0.045, 'gf', 0.08],             // the windscreen's top
          [0.95, 0.895, 0.26, 0.98, 0.8, 1.06, 0.045, 'b', 0.08],               // its base (the cowl): the bonnet
          [2.04, 0.875, 0.27, 0.92, 0.76, 0.96, 0.015, 'b', 0.07],              // the bonnet's front edge
          [2.13, 0.86, 0.3, 0.9, 0.74, 0.93, 0.008, 'b', 0.1],                  // the lamp face's top
          [2.165, 0.85, 0.32, 0.62, 0.72, 0.64, 0.004, 'b', 0.1],               // its foot: the front bumper's top
          [2.2, 0.835, 0.34, 0.6, 0.7, 0.62, 0.002, 'b', 0.1]],                 // the bumper's face (the cap)
        // (yb + tuck = 0.34, the hubs' height, from the roof's rear edge to the bonnet's front: the arches half circles, 0.905 / 1.695 and
        // -1.715 / -0.925. A tall glasshouse, the roof flat to the tailgate, the bonnet high)
        eye: { x: -0.45, y: 1.36, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 7, w: 0.215, seg: 32, segHi: 64, rim: [0.72, 0.73, 0.76], cap: [0.24, 0.24, 0.26], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.9, XB = -0.17, XD1 = -0.93, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.6, 1.2], y: [0.9, 1.3], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.36, 1.68], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.36, 1.68], side: s });
        // ploskev med pokrovom in odbijacem odpade z masko, vogala z zarometoma (v odprtini ne ostane barva)
        R.push({ part: 'grille', x: [2.13, 2.165], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.13, 2.165], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.695, 2.6], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperF', x: [2.165, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.715], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.6, -2.16], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.165], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.13, 2.165], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.6, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.7], side: s });   // (the rear quarters, the D-pillars: the body's)
        R.push({ part: 'hood', x: [0.95, 2.13], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.6, -1.98], bands: ['window', 'edge', 'crown'], top: true });   // (the tailgate: its lower panel and its window)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DRED = [0.26, 0.03, 0.03];
        const CL = [0.13, 0.13, 0.14], SIL = [0.62, 0.64, 0.67], fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (narisano sele, ko del visi ali odpade)
        // ---- the shell: paint; the doors' and the quarter's glass, the D-pillar black (the floating roof); the tuck black (the cladding);
        //      the windscreen and the rear window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return CL;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.9 ? G : P;                // (the front door glass's front corner)
            if (kind === 'r') return k === 3 ? B : G;                    // (the D-pillar black; the quarter and the doors' glass)
            if (kind === 'gr') return B;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [10, 38] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the glass, the B-pillar and the frame between the rear door and the quarter black, the
        //      A-pillar's foot in paint ----
        LD.band([[-1.55, 0], [0.9, 0], [0.9, 0.05], [-1.55, 0.05]], B, null, 0.009);
        LD.band([[-1.55, 0.92], [0.12, 0.92], [0.12, 0.975], [-0.5, 0.975], [-1.55, 1]], B, null, 0.009);
        LD.band([[-0.23, 0], [-0.11, 0], [-0.11, 0.975], [-0.23, 0.975]], B, null, 0.009);
        LD.band([[-0.98, 0], [-0.88, 0], [-0.88, 1], [-0.98, 1]], B, null, 0.009);
        LD.band([[0.165, 0.86], [0.9, 0.04], [0.9, 1], [0.12, 1]], P, null, 0.01);
        // ---- the cladding: black bands along the sills between the arches and over the bumpers' lower corners; the arches' wide black lips ----
        for (const [xa, xb] of [[-1.715, 0.905], [1.695, 2.2], [-2.2, -1.715]]) LD.side([[xa, 0.36], [xb, 0.36], [xb, 0.47], [xa, 0.47]], CL, null, 0.006);
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 4, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.07;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the roof's rails (two bars on feet), the cowl's scuttle ----
        K.part('body', () => K.deli('streha', () => { for (const sd of [-1, 1]) { const z = sd * 0.62, X = [-1.8, -0.95, -0.1], y = (x) => L.topY(x, z);
          K.bar([X[0], y(X[0]) + 0.05, z], [X[2], y(X[2]) + 0.05, z], 0.016, SIL, { n: 4 });
          } }));
        K.deli('stresna_zajemalka', () => {});
        LD.top([[0.94, -0.75], [0.985, -0.79], [0.985, 0.79], [0.94, 0.75]], B, 0.006);
        // ---- the side: a crease along the doors, the shut lines, the handles, the fuel cap, the tail lamps' wrap ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[1.95, 0.88], [-2.12, 0.94], [-2.12, 0.949], [1.95, 0.889]], K.shade(P, 0.78), null, 0.005);
        for (const x of [0.9, -0.17, -0.93]) LD.side([[x - 0.006, 0.47], [x + 0.006, 0.47], [x + 0.006, 1.0], [x - 0.006, 1.0]], D, null, 0.005);
        LD.side([[-2.15, 0.87], [-2.0, 0.875], [-2.0, 0.98], [-2.15, 0.99]], K.shade(RED, 0.8), null, 0.006);
        const HX = [[0.02, 'door'], [-0.8, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.95, sd * HZ(x), 0.13, 0.026, K.shade(P, 0.7), { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.4 + Math.cos(i * Math.PI / 3) * 0.06, 0.93 + Math.sin(i * Math.PI / 3) * 0.06, L.prop(-1.4, 'w') + 0.004]), D, { host: 'body' }));
        // ---- the nose: a slim light strip under the bonnet's edge and the main lamps' cluster under it in a black housing (one part each
        //      side), the big grille between with three slats, the indicators at the strips' outer ends ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.58;
          K.headLamp(2.142, 0.87, z, 0.05, { pts: [[-0.2, -0.02], [0.16, -0.035], [0.2, 0.0], [0.18, 0.025], [-0.2, 0.025]], ring: B, lean: 0.1, host: hz });
   // (its socket)
          K.rect(2.146, 0.875, z, 0.34, 0.012, [0.97, 0.97, 0.95], { host: hz });
          K.rect(2.146, 0.868, z + sd * 0.17, 0.05, 0.018, AMB, { host: hz });
          K.rect(2.158, 0.72, z + sd * 0.02, 0.3, 0.1, B, { host: hz });
          for (const dz of [-0.08, 0.04]) { K.discX(2.161, 0.72, z + sd * dz, 0.036, 6, [0.72, 0.74, 0.78], 1, { host: hz });
            K.discX(2.162, 0.72, z + sd * dz, 0.015, 4, [1, 0.99, 0.94], 1, { host: hz }); } } });
        K.deli('maska', () => {
          // za masko in zarometoma: temna notranjost z rebri hladilnika, 4 cm za plocevino
          const hx = (y) => 2.165 - (y - 0.64) * 0.1207 - 0.04, hq = (y0, y1, w, d) => [[hx(y0) + d, y0, -w], [hx(y0) + d, y0, w], [hx(y1) + d, y1, w], [hx(y1) + d, y1, -w]];
          face(hq(0.605, 0.93, 0.72, 0), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          for (const y of [0.703, 0.777, 0.852]) face(hq(y, y + 0.022, 0.49, 0.005), [0.3, 0.31, 0.34], [1, 0, 0], HOLE);
          K.grille(2.158, 0.765, 0, 0.72, 0.15, { slats: 3, col: B, slatCol: SIL, part: 'grille' }); });
        // ---- the front bumper: a wide lower intake, the plate over it, a silver skid plate under it, fog lamps in its corners ----
        K.part('bumperF', () => {
          face([[2.203, 0.4, -0.52], [2.203, 0.4, 0.52], [2.203, 0.5, 0.44], [2.203, 0.5, -0.44]], B, [1, 0, 0]);
          K.rect(2.204, 0.45, 0, 0.84, 0.012, [0.2, 0.2, 0.21]);
          K.rect(2.206, 0.55, 0, 0.36, 0.1, WH);
          K.rect(2.203, 0.37, 0, 0.8, 0.04, SIL);
          for (const sd of [-1, 1]) { K.rect(2.203, 0.44, sd * 0.66, 0.15, 0.07, CL); K.discX(2.205, 0.44, sd * 0.66, 0.028, 4, [0.9, 0.9, 0.86], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.75, 0.92, sd * (L.prop(1.75, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => {});
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers, the mirrors (black caps) ----
        for (const z of [-0.38, 0.27]) K.bar([0.99, L.topY(0.99, z - 0.26) + 0.012, z - 0.26], [0.93, L.topY(0.93, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.86, 1.1, sd * 0.98, { col: CL, w: 0.12, h: 0.1, d: 0.16, crack: 1 }); });
        // ---- the roof spoiler: a short lip over the tailgate's window, the high brake lamp in its trailing face ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.98, W = 0.66, f = 0.16, o = 0.06, k = 0.022, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.26, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.8, 1.6, -0.6], [-1.8, 1.6, 0.6]] });
        // ---- the tail: horizontal lamps on the tailgate's upper corners, wrapping onto the sides (parts of their own: the lit lens, its dark
        //      copy behind it, the reversing and the amber strips leave together), a body-coloured panel between them, the plate under it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.6;
          K.tailLamp(-2.168, 0.93, z, 0.28, 0.11, { host: tp, pts: [[-0.12, -0.03], [0.1, -0.055], [0.14, -0.02], [0.14, 0.055], [-0.12, 0.05]].map(([u, v]) => [sd * u, v]) });
          K.rect(-2.165, 0.93, z, 0.26, 0.1, DRED, { dir: '-x', host: tp });
          K.rect(-2.172, 0.905, z - sd * 0.07, 0.08, 0.025, [0.85, 0.85, 0.86], { dir: '-x', host: tp });
          K.rect(-2.172, 0.955, z - sd * 0.07, 0.08, 0.02, AMB, { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-2.163, 0.85, 0, 0.6, 0.03, D, { dir: '-x' }); K.rect(-2.165, 0.8, 0, 0.12, 0.03, D, { dir: '-x' }); }));
        K.box(-2.172, 0.7, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));
        K.bar([-2.14, 1.08, 0], [-2.07, 1.33, 0.36], 0.01, B, { n: 4, part: 'wiperRear' });
        K.part('bumperR', () => { K.rect(-2.204, 0.4, 0, 1.2, 0.07, CL, { dir: '-x' }); K.rect(-2.205, 0.4, 0, 0.7, 0.03, SIL, { dir: '-x' });
          for (const sd of [-1, 1]) K.rect(-2.204, 0.5, sd * 0.66, 0.14, 0.035, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.22, 0.36, -0.5, 0.032, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial: a short whip on the roof's rear, right ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.65, 0.3);
          K.box(-1.65, y0 - 0.004, 0.3, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.65, y0 + 0.012, 0.3], [-1.95, 1.75, 0.3], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.15, -1.715, 0.8, 0.34], [-1.715, -0.925, 0.63, 0.275], [-0.925, 0.905, 0.82, 0.265], [0.905, 1.695, 0.63, 0.275], [1.695, 2.15, 0.78, 0.32]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.975, 1.05, -0.7], [0.975, 1.05, 0.7]);
        K.hinge('trunk', [-1.99, 1.57, -0.55], [-1.99, 1.57, 0.55]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.885], ['door2', -0.185]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.5, sd * 0.88], [x, 1.0, sd * 0.88]);
        // ---- Visoki: the handles' grips, the shut lines (bonnet, tailgate), the plates framed with dark bars (no badges) ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.94, sd * (HZ(x) + 0.006), 0.11, 0.016, 0.012, 0, K.shade(P, 0.85), null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.99, sd * 0.8], [2.03, sd * 0.77], [2.03, sd * 0.777], [0.99, sd * 0.807]], D, 0.004);
          K.rect(-2.166, 0.63, 0, 1.4, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[2.2065, 0.55, 1, 'bumperF', 0.36, 0.1], [-2.175, 0.7, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.15, 1.2, -0.38, { inner: true, r: 0.12, lean: 0.2, hands: [0.37, 1.1, 0.15], feet: [0.73, 0.38, 0.11], suit: [0.3, 0.36, 0.44], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin, the boot's floor and cover; the B- and the D-pillar's posts; the engine, the radiator ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.33, 0.3], SEAT2 = [0.12, 0.12, 0.13];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-2.05, 0.3, 0.78], [0.85, 0.3, 0.78], [0.85, 0.3, -0.78], [-2.05, 0.3, -0.78]], CARP, IN);
          K.box(0.2, 0.298, 0, 1.0, 0.09, 0.26, 0, CARP, CARP, true, IN);
          // the dashboard, the binnacle over two dials, the centre stack's screen, knobs and vents, the end vents, the glovebox's lid
          const prof = (z) => [[0.93, 1.03], [0.69, 0.995], [0.58, 0.97], [0.54, 0.89], [0.57, 0.75], [0.75, 0.71], [0.91, 0.77]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.38;
          K.box(0.63, 0.985, DZ, 0.16, 0.07, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(0.548, 0.94, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.546, 0.94, z, r, 10, BLK, -1, IN);
            face([[0.544, 0.936, z - 0.003], [0.544, 0.944, z + 0.003], [0.544, 0.976, z + (dz < 0 ? 0.024 : -0.016)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.56, 0.69, 0, 0.06, 0.24, 0.28, 0, PL2, PL2, true, IN);
          face([[0.536, 0.86, -0.12], [0.536, 0.86, 0.12], [0.536, 0.94, 0.12], [0.536, 0.94, -0.12]], [0.08, 0.12, 0.16], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.545, 0.76, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.552, 0.93, sd * 0.68, 0.042, 8, PL3, -1, IN); K.discX(0.55, 0.93, sd * 0.68, 0.031, 8, BLK, -1, IN); }
          face([[0.56, 0.77, 0.2], [0.56, 0.77, 0.56], [0.548, 0.86, 0.56], [0.548, 0.86, 0.2]], PL2, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [0.42, 1.1, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.6, 0.96, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats (warm grey cloth, dark bolsters, headrests, belts)
          for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = -0.1;
            K.box(x0, 0.42, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.5, z + s2 * 0.225, 0.46, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.57, z - 0.2], [x0 - 0.26, 0.57, z + 0.2], [x0 - 0.37, 1.17, z + 0.18], [x0 - 0.37, 1.17, z - 0.18]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.6, z + s2 * 0.22], [x0 - 0.31, 0.62, z + s2 * 0.22], [x0 - 0.39, 1.07, z + s2 * 0.21], [x0 - 0.31, 1.07, z + s2 * 0.21]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.36, 1.1, z - 0.12], [x0 - 0.36, 1.1, z + 0.12], [x0 - 0.38, 1.23, z + 0.11], [x0 - 0.38, 1.23, z - 0.11]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.32, 1.13, z + sd * 0.19], [x0 + 0.08, 0.6, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench, its headrests; the boot's floor and its cover
          K.box(-1.05, 0.4, 0, 0.46, 0.15, 1.26, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.27, 0.55, -0.63], [-1.27, 0.55, 0.63], [-1.36, 1.07, 0.61], [-1.36, 1.07, -0.61]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.35, 1.04, sd * 0.37 - 0.09], [-1.35, 1.04, sd * 0.37 + 0.09], [-1.37, 1.14, sd * 0.37 + 0.085], [-1.37, 1.14, sd * 0.37 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.42, 0.62, 0.76], [-1.42, 0.62, -0.76], [-2.1, 0.62, -0.74], [-2.1, 0.62, 0.74]], CARP, IN);
          K.face([[-1.42, 1.06, 0.76], [-1.42, 1.06, -0.76], [-2.08, 1.06, -0.74], [-2.08, 1.06, 0.74]], PL, IN);
          // the console, the gear lever, the hand brake; the pedals
          K.box(0.32, 0.38, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.34, 0.48, 0], [0.34, 0.52, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.34, 0.5, 0], [0.31, 0.67, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.308, 0.665, 0, 0.04, 0.04, 0.04, 0, BLK, PL3, true, IN);
          K.box(0.0, 0.34, 0, 0.34, 0.06, 0.11, 0, PL, PL, true, IN);
          K.bar([0.12, 0.41, 0], [-0.13, 0.49, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.74, 0.35, DZ + dz - 0.03], [0.74, 0.35, DZ + dz + 0.03], [0.76, 0.43, DZ + dz + 0.03], [0.76, 0.43, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it)
          for (const sd of [-1, 1]) for (const [h, xm, k] of [['door', 0.37, 1], ['door2', -0.55, 0.75]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.83, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xm, 0.84, z, 0.9 * k, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(xm - 0.03, 0.86, z - sd * 0.002, 0.7 * k, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xm - 0.05, 0.76, z - sd * 0.03, 0.45 * k, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xm + 0.3 * k, 0.92, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(xm + 0.25 * k, 0.58, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.17, 1.05, sd * 0.84], [-0.17, 1.57, sd * 0.7], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.55, 1.05, sd * 0.84], [-1.95, 1.54, sd * 0.68], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.55, 0.36, 0, { l: 0.45, w: 0.7, h: 0.42 });
        K.box(1.55, 0.78, 0, 0.32, 0.05, 0.46, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.25, 0.55, 0.52, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.3, 0.67, -0.52], [1.3, 0.82, -0.52], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.3, 0.6, sd * 0.66, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.15, 0.75, -0.25, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.05, 0.5, 0, 1.5, 0.34, K.shade(P, 0.62), od('x'));
          K.box(2.08, 0.37, 0, 0.05, 0.45, 1.0, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.45, 0.54, 0.63, 0.72]) K.rect(2.1065, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.07, 0.52, sd * 0.78, 0.08, 0.38, K.shade(P, 0.8), od('x'));
            K.rect(1.9, 0.5, sd * 0.82, 0.3, 0.38, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.99, 0.48, sd * 0.48, 0.16, 0.1, ST, od('y')); }
          K.rect(2.06, 0.32, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.14, 0.38, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o);
          K.rect(-2.12, 0.5, 0, 1.5, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.14, 0.38, 0, 0.05, 0.1, 1.44, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot over the dash ----
        { const A = [0.935, L.topY(0.935, 0) - 0.015, 0], E = [0.69, 1.005, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const Bp = [0.935, L.topY(0.935, 0.3) - 0.015, sd * 0.3], C = [0.93, L.topY(0.93, 0.78) - 0.02, sd * 0.78], Dp = [0.69, 1.005, sd * 0.78], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, Dp, C]); f([E, C, Bp]); f([E, Bp, A]); } }
      },
    },
  });
})();
