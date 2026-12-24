/* Prometno vozilo 'jazbec' (Promet VEV, docs/promet-vev.md) — JAZBEC: kompaktni hatchback s petimi vrati, 4.25 m, druga najpogostejsa
   vrsta na cestah Srednje in Vzhodne Evrope; uporabnik ga ne izbere. Lastna oblika (velikost in razmerja razreda: kratek zadek z nagnjenim
   steklom vrat prtljaznika, siroki C-stebricek brez tretjega okna, pas, ki se dviga proti zadku, vitki zarometi z ozko rezo maske med njimi,
   velika trapezna spodnja odprtina, vodoravni zadnji luci, povezani s temnim pasom); podrobnosti in poskodbe kot KOLIBRI
   (docs/avti-kolibri.md). Look units: KOLIBRI's 3.39 x 1.47 (x by 4.25 / 3.39, z by 1.79 / 1.47; y in metres). Podlaga: storklja.js. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'jazbec', name: 'JAZBEC', cat: 'mali', ord: 104, traffic: 'vev',
    colors: [0x3f6fb8, 0xb8bcc2, 0xc0392b, 0x6f9fcc],   // (modra, srebrna, rdeca, svetlo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktni hatchback s petimi vrati v prometu Srednje in Vzhodne Evrope.',
    phys: { mass: 1250, a: 1.34, b: 1.3, kI: 1.0, kw: 81, redline: 6200, idle: 780, gears: [3.62, 1.95, 1.28, 0.95, 0.76], final: 4.2, rw: 0.31, cDrag: 0.31, len: 4.25, wid: 1.79, steerMax: 0.58,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.64, kv: 2.1, rmin: 4.1 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 3, grip: 5, weight: 5, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.32, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.89, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.12, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.12, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.17, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.17, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.36, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.36, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.0, turbo: 1, loud: 0.65 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', grille: 'front grille', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.5, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        // (the rear doors between the B- and the C-pillar, over the rear arch's front)
        door2L: { z: 2, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.35, lz: -1, y: 0.9 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.35, lz: 1, y: 0.9 },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.9, lz: 0, f: 0.97 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.7, f: 0.41 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.7, f: 0.41 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.25, h: 0.04, lx: 0.99, lz: 0, y: 0.7 },   // (the grille between the lamps: its own piece, off in a head-on knock; the radiator behind it stays)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: -0.98, lz: -0.72, f: 0.56 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: -0.98, lz: 0.72, f: 0.56 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.41, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.93, lz: 0.2, f: 0.7, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.51, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.7, lz: 0.4, f: 1.0 },
      },
      // (the tailgate the sloping glass and the panel under it; the bonnet flat; the doors by their ranges' middles)
      over: { hood: { lx: 0.75, y: 0.86, h: 0.08 }, trunk: { lx: -0.92, y: 0.98 }, doorL: { lx: 0.165, y: 0.82 }, doorR: { lx: 0.165, y: 0.82 },
        mirrorL: { lx: 0.39, y: 0.98 }, mirrorR: { lx: 0.39, y: 0.98 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 3.39, wid: 1.47, door: [0.72, -0.16], bumpY: [0.535, 0.535],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.69, 0.7, 0.24, 0.515, 0.6, 0.53, 0.004, 'b', 0.13],          // the rear bumper's face (the cap)
          [-1.665, 0.715, 0.225, 0.525, 0.58, 0.545, 0.006, 'b', 0.13],       // its top: the tailgate's lower panel from here, the lamps over it
          [-1.645, 0.72, 0.22, 0.925, 0.575, 0.945, 0.012, 'gr', 0.13],       // the rear window's foot (the glass sloping up from here)
          [-1.38, 0.73, 0.2, 0.955, 0.56, 1.42, 0.04, 'r', 0.1],              // the roof's rear edge (the spoiler over it)
          [-0.98, 0.734, 0.195, 0.93, 0.59, 1.455, 0.045, 'r', 0.11],         // the C-pillar's front: the side glass from here
          [0.18, 0.737, 0.18, 0.9, 0.61, 1.465, 0.045, 'gf', 0.12],           // the windscreen's top
          [0.88, 0.737, 0.18, 0.855, 0.7, 0.885, 0.045, 'b', 0.12],           // its base (the cowl): the bonnet
          [1.635, 0.715, 0.19, 0.775, 0.665, 0.795, 0.012, 'b', 0.11],        // the bonnet's front edge
          [1.675, 0.71, 0.22, 0.77, 0.66, 0.79, 0.008, 'b', 0.13],            // the lamp face's top
          [1.69, 0.705, 0.225, 0.525, 0.655, 0.535, 0.004, 'b', 0.13],        // its foot: the front bumper's top
          [1.7, 0.695, 0.235, 0.515, 0.635, 0.525, 0.002, 'b', 0.13]],        // the bumper's face (the cap)
        eye: { x: -0.25, y: 1.22, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.19, seg: 32, segHi: 64, rim: [0.7, 0.71, 0.74], cap: [0.32, 0.32, 0.34], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.72, XD1 = -0.16, XE0 = -0.24, XE1 = -0.97, XA = -0.75, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.42, 0.98], y: [0.7, 1.15], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.29, 1.5], side: s });
        for (const s of 'LR') R.push({ part: 'door2' + s, x: [XA, XE0], bands: ['side', 'window'], y: [0.29, 1.5], side: s },
          { part: 'door2' + s, x: [XE1, XA], bands: ['side', 'window'], y: [0.72, 1.5], side: s });   // (over the rear arch)
        // ploskev med pokrovom in odbijacem odpade z masko, vogala z zarometoma (v odprtini ne ostane barva)
        R.push({ part: 'grille', x: [1.675, 1.69], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.675, 1.69], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.3, 2.4], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperF', x: [1.69, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.45], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperR', x: [-2.4, -1.665], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.69], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [1.675, 1.69], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });
        R.push({ part: 'hood', x: [0.88, 1.675], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.38], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CH = K.chrome;
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const XD0 = 0.72, XD1 = -0.16, XE0 = -0.24, XE1 = -0.97, XC = -0.98, XR = -0.75;
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (narisano sele, ko del visi ali odpade)
        // ---- the shell: paint; the side glass from the C-pillar to the A-pillar; the sills a shade darker between the arches; the
        //      windscreen and the tailgate's sloping window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < XD0 ? G : P;                // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the door windows; the wide C-pillar behind them)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [10, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the rear door's window ending in a kick-up at the
        //      wide C-pillar (paint), the A-pillar's foot in paint ----
        // (the side glass's seals: the glass's own dark edge, no strips; from behind they did not read against it)
        LD.band([[XE0 - 0.01, 0], [XD1 + 0.01, 0], [XD1 + 0.01, 0.975], [XE0 - 0.01, 0.975]], B, null, 0.009);   // the B-pillar
        LD.band([[XC - 0.01, 0], [XE1 + 0.03, 0], [XE1 + 0.03, 1], [XC - 0.01, 1]], B, null, 0.009);   // the window's rear frame
        LD.band([[XE1 + 0.03, 0], [-0.84, 0], [XE1 + 0.03, 0.42]], P, null, 0.01);   // (the kick-up: the C-pillar's paint into the window's corner)
        LD.band([[XE1 + 0.03, 0.42], [-0.84, 0], [-0.82, 0], [XE1 + 0.05, 0.47]], B, null, 0.009);
        LD.band([[0.22, 0.9], [XD0, 0.15], [XD0, 1], [0.18, 1]], P, null, 0.01);   // the A-pillar
        for (const sd of [-1, 1]) {
          const path = [-1.36, 0.18, 0.87].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.012, -0.022], [0.018, 0.016], [-0.016, 0.014]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.87, -0.62], [0.91, -0.66], [0.91, 0.66], [0.87, 0.62]], B, 0.006);   // (the cowl's scuttle panel)
        // ---- the side: a shoulder line rising from the front wing to the tail lamps and a crease low along the doors rising to the rear
        //      arch (a shade over and under each), the shut lines, the handles, the repeaters, the fuel cap (no stripe: K.deli, mounts.crte) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LD.side([[-1.6, 0.838], [1.5, 0.77], [1.5, 0.776], [-1.6, 0.844]], K.shade(P, 0.76), null, 0.005);
        // (the low crease left to the light: two strips over the arches' cuts cost more than they showed)
        for (const x of [XD0, XD1, XE0]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.89], [x - 0.006, 0.89]], D, null, 0.005);
        LD.side([[XE1 - 0.006, 0.72], [XE1 + 0.006, 0.72], [XE1 + 0.006, 0.9], [XE1 - 0.006, 0.9]], D, null, 0.005);
        LD.side([[XR, 0.72], [XE1, 0.72], [XE1, 0.727], [XR, 0.727]], D, null, 0.005);   // (the rear door's cut over the arch)
        for (const [xa, xb] of [[-1.69, -1.4]]) LD.side([[xa, 0.529], [xb, 0.529], [xb, 0.541], [xa, 0.541]], D, null, 0.005);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R';
          K.rect(-0.04, 0.835, sd * 0.737, 0.13, 0.026, B, { dir: fz(sd), host: 'door' + s });
          K.rect(-0.86, 0.86, sd * 0.737, 0.13, 0.026, B, { dir: fz(sd), host: 'door2' + s }); } });
        K.deli('zamasek', () => K.face([0, 1, 2, 3].map(i => [-1.22 + (i === 1 || i === 2 ? 0.05 : -0.05), 0.8 + (i > 1 ? 0.045 : -0.045), 0.733]), D, { host: 'body' }));
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 4, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], D, [0, 0, sd]); } }, { part: 'body' });   // (black plastic lips)
        }
        // ---- the nose: slim head lamps swept back into the wings (parts of their own), a lit strip along each one's top; between them a
        //      narrow slot of a grille under a bright bar; under it a wide trapezoidal intake in the bumper, the plate over it, upright
        //      black inlets at the corners with the fog lamps ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.5;
          K.rect(1.6855, 0.712, z + sd * 0.02, 0.36, 0.075, [0.05, 0.05, 0.055], { host: hz });   // (okvir luči, temen: odpade z njo)
          K.headLamp(1.689, 0.715, z, 0.07, { pts: [[-0.17, -0.02], [0.18, -0.035], [0.2, 0.035], [-0.15, 0.03]], d: 0.05, ring: B, ringW: 0.01, host: hz });
          K.rect(1.694, 0.735, z + sd * 0.02, 0.3, 0.01, [1, 0.99, 0.94], { host: hz });   // (the lit strip)
          K.discX(1.6935, 0.712, z - sd * 0.03, 0.036, 6, [0.86, 0.87, 0.88], 1, { host: hz });   // (one reflector: the two were not seen from behind)
          K.rect(1.693, 0.7, z + sd * 0.15, 0.05, 0.016, AMB, { host: hz }); } });
        K.deli('maska', () => {
          // za masko in zarometoma: temna notranjost z rebri hladilnika, 4 cm za plocevino
          const hx = (y) => 1.69 - (y - 0.535) * 0.0588 - 0.04, hq = (y0, y1, w, d) => [[hx(y0) + d, y0, -w], [hx(y0) + d, y0, w], [hx(y1) + d, y1, w], [hx(y1) + d, y1, -w]];
          face(hq(0.5, 0.79, 0.655, 0), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          for (const y of [0.587, 0.654, 0.72]) face(hq(y, y + 0.022, 0.45, 0.005), [0.3, 0.31, 0.34], [1, 0, 0], HOLE);
          K.grille(1.689, 0.7, 0, 0.5, 0.06, { slats: 1, frame: B, frameH: 0.01, part: 'grille' });
          K.rect(1.6925, 0.737, 0, 0.56, 0.014, CH, { part: 'grille' });   // (the bright bar over the slot)
        });
        K.part('bumperF', () => {
          face([[1.7025, 0.25, -0.44], [1.7025, 0.25, 0.44], [1.7025, 0.42, 0.33], [1.7025, 0.42, -0.33]], B, [1, 0, 0]);   // (the trapezoidal intake)
          K.grille(1.704, 0.33, 0, 0.74, 0.14, { slats: 3 });
          K.rect(1.705, 0.468, 0, 0.34, 0.09, WH);
          for (const sd of [-1, 1]) { K.rect(1.701, 0.34, sd * 0.57, 0.08, 0.16, D); K.rect(1.704 - 0.001, 0.3, sd * 0.57, 0.06, 0.045, [0.88, 0.9, 0.92]); }   // (the corner inlets, the fog lamps low in them)
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.42, 0.72, sd * 0.733, 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.64, 0.19, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.635, 0.2, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));   // (a flat bonnet; the garage's in its place: mounts.hauba)
        K.deli('relijske_luci', () => {});
        for (const z of [-0.3, 0.22]) K.bar([0.915, L.topY(0.895, z - 0.22) + 0.012, z - 0.22], [0.87, L.topY(0.87, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.68, 0.99, sd * 0.8, { col: P, arm: B, w: 0.1, h: 0.085, d: 0.15, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the roof spoiler: a lip over the tailgate's sloping glass, the high brake lamp in its trailing face ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.38, W = 0.54, f = 0.13, o = 0.06, k = 0.018, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 0.35][i])), (kk, e) => e === 2 ? K.shade(P, 0.5) : e === 3 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.24, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.25, 1.44, -0.5], [-1.25, 1.44, 0.5]] });
        // ---- the tail: wide flat lamps under the glass, their outer ends wrapping round to the sides (parts of their own), a dark gloss
        //      band between them across the tailgate; the plate's recess under it, the plate and the wiper on the tailgate ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.51;
          K.tailLamp(-1.652, 0.83, z, 0.3, 0.11, { host: tp, pts: [[-0.15, -0.035], [0.13, -0.055], [0.16, -0.01], [0.16, 0.055], [-0.15, 0.045]].map(([dz, dy]) => [dz * sd, dy]) });
          K.rect(-1.672, 0.815, z - sd * 0.08, 0.07, 0.03, WH, { dir: '-x', host: tp });   // (the reversing lamp)
          K.rect(-1.672, 0.835, z + sd * 0.07, 0.07, 0.025, AMB, { dir: '-x', host: tp });
          K.rect(-1.6, 0.84, sd * (L.prop(-1.6, 'w') + 0.004), 0.14, 0.09, RED, { dir: fz(sd), host: tp }); } });   // (the wrap round the corner)
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-1.66, 0.835, 0, 0.42, 0.06, [0.14, 0.05, 0.05], { dir: '-x' }); K.rect(-1.6635, 0.65, 0, 0.42, 0.17, D, { dir: '-x' }); }));
        K.box(-1.667, 0.6, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.62, L.topY(-1.62, 0) + 0.014, 0], n ? [-1.618, L.topY(-1.618, 0.32) + 0.014, 0.32] : [-1.47, L.topY(-1.47, 0.3) + 0.014, 0.3], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-1.694, 0.4, sd * 0.56, 0.1, 0.03, RED, { dir: '-x' }); K.rect(-1.693, 0.31, 0, 0.9, 0.05, D, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.25, 0.44, 0.026, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.2, 0.3);
          K.box(-1.2, y0 - 0.004, 0.3, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.2, y0 + 0.012, 0.3], [-1.46, 1.58, 0.3], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.655, -1.33, 0.655, 0.226], [-1.33, -0.747, 0.52, 0.2], [-0.747, 0.76, 0.672, 0.186], [0.76, 1.35, 0.52, 0.19], [1.35, 1.686, 0.645, 0.226]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.91, 0.9, -0.6], [0.91, 0.9, 0.6]);
        K.hinge('trunk', [-1.39, 1.41, -0.5], [-1.39, 1.41, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.71, 0.4, sd * 0.73], [0.71, 0.88, sd * 0.73]);
        // ---- Visoki: the handles' grips, the shut lines (the bonnet's, the doors' at the sill, the tailgate's), the plates framed ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of [[-0.04, 'door'], [-0.86, 'door2']]) K.box(x, 0.84, sd * 0.744, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.92, sd * 0.655], [1.63, sd * 0.645], [1.63, sd * 0.652], [0.92, sd * 0.662]], D, 0.004);
          LD.side([[XR, 0.33], [XD0, 0.33], [XD0, 0.337], [XR, 0.337]], D, null, 0.005);
          K.rect(-1.668, 0.548, 0, 1.12, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.7055, 0.468, 1, 'bumperF', 0.34, 0.09], [-1.67, 0.655, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.21, 1.12, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.3, 0.95, 0.15], feet: [0.66, 0.3, 0.11], suit: [0.42, 0.36, 0.3], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin and the short boot; the B- and
        //      the C-pillar's posts; the four across the bay, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.34, 0.33, 0.31], SEAT2 = [0.12, 0.11, 0.1];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // the carpet over the floor and the load floor, the tunnel up the middle
          K.face([[-1.62, 0.217, 0.65], [0.74, 0.217, 0.65], [0.74, 0.217, -0.65], [-1.62, 0.217, -0.65]], CARP, IN);
          K.box(0.1, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the vents, the radio with its lit display and knobs, the
          // heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.85, 0.88], [0.58, 0.845], [0.47, 0.82], [0.43, 0.74], [0.46, 0.6], [0.64, 0.56], [0.8, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31, X = 0.02;
          K.box(0.5 + X, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42 + X, 0.905, DZ - 0.17], [0.42 + X, 0.905, DZ + 0.17], [0.58 + X, 0.905, DZ + 0.17], [0.58 + X, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, x = 0.418 + X;
            K.discX(x, 0.79, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.002, 0.79, z, r, 8, BLK, -1, IN);
            for (let i = 0; i < 3; i++) { const a = Math.PI * (1.25 - i * 0.75), c = Math.cos(a), sn = Math.sin(a);
              face([[x - 0.0035, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [x - 0.0035, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [x - 0.0035, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [x - 0.0035, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[x - 0.004, 0.786, z - 0.003], [x - 0.004, 0.794, z + 0.003], [x - 0.004, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.46 + X, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.428 + X, 0.745, dz - 0.05], [0.428 + X, 0.745, dz + 0.05], [0.428 + X, 0.79, dz + 0.05], [0.428 + X, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.426 + X, y, dz - 0.048], [0.426 + X, y, dz + 0.048], [0.426 + X, y + 0.004, dz + 0.048], [0.426 + X, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.428 + X, 0.67, -0.1], [0.428 + X, 0.67, 0.1], [0.428 + X, 0.72, 0.1], [0.428 + X, 0.72, -0.1]], BLK, BK, IN);
          face([[0.426 + X, 0.687, -0.06], [0.426 + X, 0.687, 0.03], [0.426 + X, 0.705, 0.03], [0.426 + X, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.427 + X, 0.696, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.43 + X, 0.63, dz, 0.018, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.437 + X, 0.78, sd * 0.56, 0.04, 6, PL3, -1, IN); K.discX(0.435 + X, 0.78, sd * 0.56, 0.03, 6, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.448 + X, 0.64, 0.17], [0.448 + X, 0.64, 0.46], [0.438 + X, 0.72, 0.46], [0.438 + X, 0.72, 0.17]], PL2, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.33, 0.95, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.51, 0.81, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: warm grey cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.15;
            K.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests); behind it the boot under its parcel shelf
          K.box(-0.78, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-0.98, 0.45, -0.5], [-0.98, 0.45, 0.5], [-1.08, 0.98, 0.49], [-1.08, 0.98, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.07, 0.93, sd * 0.28 - 0.09], [-1.07, 0.93, sd * 0.28 + 0.09], [-1.09, 1.02, sd * 0.28 + 0.085], [-1.09, 1.02, sd * 0.28 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.12, 0.93, 0.6], [-1.12, 0.93, -0.6], [-1.6, 0.93, -0.56], [-1.6, 0.93, 0.56]], PL, IN);
          K.box(-1.37, 0.217, 0, 0.5, 0.2, 1.2, 0, CARP, PL2, true, IN);   // (the boot's floor over the spare wheel)
          // the console: the gear lever (its gaiter, the knob), the hand brake
          K.box(0.24, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.26, 0.42, 0], [0.26, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.26, 0.44, 0], [0.23, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.228, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.06, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.06, 0.34, 0], [-0.19, 0.42, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.64, 0.3, DZ + dz - 0.03], [0.64, 0.3, DZ + dz + 0.03], [0.66, 0.38, DZ + dz + 0.03], [0.66, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a grey insert, the arm rest, the pull, the speaker; the rear doors' likewise
          for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R', z = sd * 0.675, dir = sd < 0 ? 'z' : '-z';
            for (const [host, x0, w] of [['door' + s, 0.28, 0.85], ['door2' + s, -0.56, 0.6]]) { const oo = { inner: true, host };
              K.rect(x0, 0.7, z, w, 0.32, PL, Object.assign({ dir }, oo));
              K.rect(x0 - 0.04, 0.72, z - sd * 0.002, w * 0.75, 0.12, [0.33, 0.32, 0.3], Object.assign({ dir }, oo));
              K.rect(x0 + w * 0.3, 0.44, z - sd * 0.003, 0.13, 0.11, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.2, 0.92, sd * 0.68], [-0.2, 1.43, sd * 0.56], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.0, 0.93, sd * 0.68], [-1.12, 1.43, sd * 0.55], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.42, 0.95, sd * 0.66], [-1.36, 1.4, sd * 0.52], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.3, 0.3, 0, { l: 0.42, w: 0.64, h: 0.37 });
        K.box(1.3, 0.7, 0, 0.3, 0.05, 0.44, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.04, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => K.cyl([1.06, 0.56, -0.43], [1.06, 0.7, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.2, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.98, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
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
        //      driver never looks under the bonnet into the nose (the road, the wheel tubs) above the cockpit's own dashboard ----
        { const A = [0.88, 0.94, 0], E = [0.6, 0.855, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.88, 0.94, sd * 0.26], C = [0.87, 0.9, sd * 0.68], D = [0.6, 0.855, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
