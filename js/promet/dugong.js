/* Prometno vozilo 'dugong' (Promet Oceanija, docs/promet-oce.md) — DUGONG: majhen avtobus (~22 sedezev; v Papui Novi Gvineji PMV na
   daljsih progah, na Fidziju in Samoi solski in podezelski avtobus), 6.3 m, v prometu na oceanijskih progah; uporabnik ga ne izbere.
   Razred in mere: majhen avtobus s kratkim celom (krajsa izvedba, 6.3 m: core.js physBad dovoli najvec 6.4 m; medosje 3.4 m, 2.0 m
   siroko, 2.64 m visoko, dizel, dvojna zadnja kolesa); oblika svoja: kratek nizek nos, strmo vetrobransko steklo,
   visoka ravna streha, pet stranskih oken v vrsti, vrata za potnike levo (za sprednjim kolesom), vozniska desno, velika ogledala na
   rocicah, pokoncne zadnje luci nizko na vogalih. Brez znamk, napisov in logotipov. Iz predloge js/promet/emu.js (KOLIBRIJEVA zgradba).
   Mere v metrih (look.body brez len, wid). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  const TL = { x: -3.107, y: 0.95, z: 0.8, w: 0.14, h: 0.44 };   // (the tail lamps' centre and size)
  const XL0 = 0.92, XL1 = 1.54, XR0 = 1.6, XR1 = 2.42;   // (the passenger door (left) and the driver's (right): their ranges)
  PROMET_DEFS.push({
    id: 'dugong', name: 'DUGONG', cat: 'mali', ord: 182, traffic: 'oce',
    colors: [0xf4f4f0, 0xe8dcb0, 0xa8c8e2, 0xf0c860, 0xc8ccd0],   // (bela, kremna, svetlo modra, rumena, srebrna; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Majhen avtobus (~22 sedezev) v prometu Oceanije.',
    phys: { mass: 4100, a: 2.0, b: 1.4, kI: 1.3, kw: 110, redline: 3400, idle: 650, gears: [4.9, 2.9, 1.65, 1.0, 0.76], final: 4.3, rw: 0.38, cDrag: 0.55, len: 6.3, wid: 2.0, steerMax: 0.5,
      spinK: 0.35, roof0: 0 },
    arc: { amax: 1.3, kv: 2.3, rmin: 6.2 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 2, grip: 3, weight: 10, drift: 1 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.78, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.98, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.51, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.51, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.17, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.17, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'diesel', hz: 0.75, turbo: 0.7, loud: 1.1 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 2.64, y0: 0.28, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {   // (lx, lz: fractions of the half length 3.15 and half width 1.0 (metres); y = y0 + f * (ht - y0))
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.99, lz: -0.68, f: 0.246 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.99, lz: 0.68, f: 0.246 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: -0.99, lz: -TL.z, f: (TL.y - 0.28) / 2.36 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: -0.99, lz: TL.z, f: (TL.y - 0.28) / 2.36 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.37, h: 0.05, lx: 0.989, lz: 0, y: 0.84 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: 1.001, lz: 0, y: 0.47 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: -0.99, lz: 0, f: 0.212, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.22, h: 0.03, lx: -0.985, lz: 0.2, f: 0.47, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.6, h: 0.03, lx: 0.84, lz: -0.05, f: 0.44 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.2, h: 0.03, lx: -0.86, lz: 0.5, f: 1.0 },
      },
      // (the bonnet short and low before the windscreen, the rear door the tail's whole glass; the doors by their ranges' middles; the
      // mirrors on their arms by the windscreen's foot)
      over: { hood: { lx: 0.92, y: 1.22, h: 0.06 }, trunk: { lx: -0.99, y: 1.9 }, doorL: { lx: 0.39, y: 1.4 }, doorR: { lx: 0.64, y: 1.6 },
        mirrorL: { lx: 0.83, y: 1.95 }, mirrorR: { lx: 0.83, y: 1.95 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build)
      budget: { outer: 1400, inner: 1500 }, budgetHi: { outer: 1750, inner: 1875 },   // (its cabin: drawn only once a door opens, a pane breaks or a part is off)
      body: { door: [XL1, XL0], bumpY: [0.62, 0.62],
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-3.15, 0.95, 0.36, 0.6, 0.9, 0.62, 0.004, 'b', 0.1],          // the rear bumper's face (the cap)
          [-3.11, 0.98, 0.32, 0.62, 0.92, 0.64, 0.006, 'b', 0.08],            // its top: the rear panel from here (the lamps on it)
          [-3.105, 0.99, 0.3, 1.3, 0.93, 1.32, 0.01, 'gr', 0.08],             // the rear window's foot
          [-3.04, 1.0, 0.28, 1.3, 0.93, 2.56, 0.05, 'r', 0.1],                // the roof's rear edge
          [2.2, 1.0, 0.28, 1.3, 0.93, 2.58, 0.06, 'gf', 0.1],                 // the windscreen's top
          [2.7, 0.99, 0.28, 1.15, 0.91, 1.25, 0.05, 'b', 0.1],                // its base (the cowl, over the front arch's front end): the bonnet
          [3.04, 0.975, 0.3, 1.05, 0.88, 1.12, 0.02, 'b', 0.08],              // the bonnet's front edge
          [3.1, 0.965, 0.32, 1.02, 0.86, 1.08, 0.01, 'b', 0.1],               // the lamp face's top
          [3.115, 0.96, 0.33, 0.6, 0.84, 0.62, 0.004, 'b', 0.1],              // its foot: the front bumper's top
          [3.15, 0.94, 0.35, 0.58, 0.82, 0.6, 0.002, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.38, the hubs' height, by both axles: the arches half circles, their ends 1.565 / 2.435 and -1.835 / -0.965.
        // One long glasshouse from the rear corner to the windscreen, the roof flat; the bonnet short and low under the steep screen)
        eye: { x: 2.0, y: 1.95, style: 'closed' },
      },
      wheels: { style: 'truck', dual: true, w: 0.22, wR: 0.22, seg: 16, rim: [0.84, 0.85, 0.87], gap: 0.055 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [2.45, 2.85], y: [1.55, 2.35], side: s, out: true, points: true });
        R.push({ part: 'doorL', x: [XL0, XL1], bands: ['side', 'window'], y: [0.3, 2.42], side: 'L' });
        R.push({ part: 'doorR', x: [XR0, XR1], bands: ['side', 'window'], y: [0.84, 2.42], side: 'R' });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [3.1, 3.115], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [3.1, 3.115], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [2.435, 3.4], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperF', x: [3.115, 3.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-3.4, -1.835], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-3.4, -3.11], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [-3.15, 3.115], bands: ['tuck', 'side', 'window'], y: [-1, 2.6], side: s });   // (the side's panels: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [3.1, 3.115], bands: ['edge'], side: s });   // (the lamp face's corners)
        R.push({ part: 'hood', x: [2.7, 3.1], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-3.4, -3.04], bands: ['window', 'edge', 'crown'], top: true });   // (the rear door: the tail's glass)
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CL = [0.13, 0.13, 0.14], SK = [0.55, 0.56, 0.58];   // (the dark rubbing strips; the silver grey)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 2.62 ? G : P;                // (the driver's door glass and its twin on the left; the A-pillar's foot)
            if (kind === 'r') return G;                                  // (the long row of side windows: the pillars and the panel over them decals)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the rear door's window; else the roof, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [16, 30],
          glassBendTop: { gf: [16, 34], gr: [0, 36] } });
        const LD = L.decal;
        // ---- the glasshouse: the windows' rubber at the belt, their top frame, the painted panel over them, the pillars ----
        const XQ = -3.04, VT = 0.78;
        LD.band([[XQ, 0], [2.62, 0], [2.62, 0.04], [XQ, 0.04]], B, null, 0.009);
        LD.band([[XQ, VT], [2.2, VT], [2.2, VT + 0.025], [XQ, VT + 0.025]], B, null, 0.009);
        LD.band([[XQ, VT + 0.025], [2.2, VT + 0.025], [2.2, 1], [XQ, 1]], P, null, 0.01);
        LD.band([[XQ, 0], [-2.9, 0], [-2.9, 1], [XQ, 1]], P, null, 0.01);                       // (the rear corner pillar: paint)
        for (const x of [-2.12, -1.28, -0.44, 0.36]) { LD.band([[x - 0.065, 0], [x + 0.065, 0], [x + 0.065, VT], [x - 0.065, VT]], B, null, 0.009);   // (the pillars between the windows: each window in its own frame,
          LD.band([[x - 0.035, 0.04], [x + 0.035, 0.04], [x + 0.035, VT], [x - 0.035, VT]], P, null, 0.01); }   // the pillar in paint: it stays when the panes break)
        LD.band([[XL0 - 0.06, 0], [XL0, 0], [XL0, VT], [XL0 - 0.06, VT]], B, [-1], 0.009);    // (the passenger door's frame)
        LD.band([[XL1, 0], [XR0 + 0.02, 0], [XR0 + 0.02, VT], [XL1, VT]], B, null, 0.009);    // (the pillar behind the driver's door; on the left the door's front frame)
        LD.band([[2.24, 0.9], [2.62, 0.06], [2.62, 1], [2.2, 1]], P, null, 0.01);               // (the A-pillar: paint, over the glass's edge)
        LD.top([[2.69, -0.82], [2.73, -0.86], [2.73, 0.86], [2.69, 0.82]], B, 0.006);   // (the cowl's grille)
        // ---- the side: a rubbing strip along it, the shut lines, the arches' lips ----
        K.deli('crte', () => {});
        LD.side([[-3.1, 0.66], [3.1, 0.66], [3.1, 0.72], [-3.1, 0.72]], CL, null, 0.006);
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [XL0, XL1]) LD.side([[x - 0.006, 0.42], [x + 0.006, 0.42], [x + 0.006, 1.3], [x - 0.006, 1.3]], D, [-1], 0.005);   // (the passenger door's)
        for (const x of [XR0, XR1]) LD.side([[x - 0.006, 0.86], [x + 0.006, 0.86], [x + 0.006, 1.28], [x - 0.006, 1.28]], D, [1], 0.005);   // (the driver's, over the arch)
        LD.side([[XR0, 0.86], [XR1, 0.86], [XR1, 0.872], [XR0, 0.872]], D, [1], 0.005);
        const vrata = K.deli('vrata', () => { K.rect(XL1 - 0.06, 1.0, -(L.prop(1.48, 'w') + 0.004), 0.03, 0.16, B, { dir: '-z', host: 'doorL' });
          K.rect(XR0 + 0.12, 1.12, L.prop(1.72, 'w') + 0.004, 0.13, 0.026, B, { dir: 'z', host: 'doorR' }); });   // (the garage's doors: mounts.vrata)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-0.6 + Math.cos(i * Math.PI / 3) * 0.06, 0.95 + Math.sin(i * Math.PI / 3) * 0.06, L.prop(-0.6, 'w') + 0.004]), D, { host: 'body' }));   // (the fuel cap, right: the garage's in its place: mounts.zamasek)
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 3, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.06;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose ----
        const HL = { x: 3.114, y: 0.88, z: 0.68, w: 0.3, h: 0.18 };
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const SOCK = { part: 'body', inner: !K.hi, sub: 'hole' }, HOLE = { part: 'body', inner: false, sub: 'hole' }, x = (y) => 3.115 - (y - 0.62) * 0.0326;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          face(q(0.57, 1.0677, 0.49, -0.035), [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.57, 0.48], [0.57, 0.93], [1.068, 0.935], [1.068, 0.48]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], SOCK); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z0 = sd * HL.z;
          K.headLamp(HL.x, HL.y, z0, 0.08, { shape: 'rect', w: HL.w, h: HL.h, ring: B, host: hz });
          K.rect(HL.x - 0.0035, HL.y, z0, HL.w - 0.02, HL.h - 0.02, [0.05, 0.05, 0.055], { host: hz });   // (its socket, dark: seen once the lamp is knocked out)
          K.rect(HL.x + 0.0055, HL.y, z0, HL.w - 0.08, 0.012, [0.7, 0.72, 0.76], { host: hz }); }   // (the lens's divider between its two lamps)
          });
        K.deli('maska', () => K.part('grille', () => K.grille(3.114, 0.84, 0, 0.88, 0.3, { slats: 4 })));
        K.rect(3.1146, 0.84, 0, 0.845, 0.276, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper ----
        K.part('bumperF', () => {
          K.rect(3.154, 0.47, 0, 0.36, 0.11, WH, { part: 'plateF' }); K.rect(3.153, 0.47, 0, 0.36, 0.11, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.discX(3.153, 0.46, sd * 0.7, 0.05, 6, [0.06, 0.06, 0.065], 1); K.discX(3.155, 0.46, sd * 0.7, 0.034, 6, [0.92, 0.92, 0.88], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(3.114, 0.7, sd * 0.68, 0.18, 0.05, AMB, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.9, 0.9, sd * (L.prop(2.9, 'w') + 0.003), 0.08, 0.03, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => K.rect(3.152, 0.37, 0, 1.6, 0.04, SK, { part: 'bumperF' }));   // (the bumper's lip)
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both long blades come off together) ----
        for (const z of [-0.44, 0.3]) K.bar([2.67, L.topY(2.67, z - 0.32) + 0.014, z - 0.32], [2.55, L.topY(2.55, z + 0.32) + 0.014, z + 0.32], 0.011, B, { n: 3, part: 'wiperFront' });
        // ---- the mirrors: tall, black, on arms out from the A-pillars ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(2.66, 1.95, sd * 1.2, { col: B, w: 0.08, h: 0.34, d: 0.17, z0: sd * 0.95, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('dihalka', () => {}); });
        // ---- the roof: two low hatches, the roof rails' drip strips ----
        K.part('body', () => K.deli('stresni_nosilci', () => {
          for (const x of [-1.6, 0.6]) { LD.top([[x - 0.31, -0.31], [x + 0.31, -0.31], [x + 0.31, 0.31], [x - 0.31, 0.31]], [0.62, 0.64, 0.68], 0.012);
            LD.top([[x - 0.34, -0.34], [x + 0.34, -0.34], [x + 0.34, 0.34], [x - 0.34, 0.34]], K.shade(P, 0.8), 0.008); } }));
        // ---- the passenger door's step under it ----
        K.part('body', () => K.deli('stopnice', () => K.box((XL0 + XL1) / 2, 0.3, -0.9, XL1 - XL0 - 0.04, 0.04, 0.16, 0, CL, SK, false)));
        // ---- the tail ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * TL.z;
          K.tailLamp(TL.x, TL.y, z, TL.w, TL.h, { host: tp });
          K.rect(TL.x - 0.02, TL.y, z, TL.w - 0.004, TL.h - 0.004, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (behind the lit face: unseen while it is there)
          K.rect(TL.x - 0.019, TL.y - TL.h * 0.36, z, TL.w - 0.005, 0.06, AMB, { dir: '-x', host: tp });
          K.rect(TL.x - 0.019, TL.y + TL.h * 0.36, z, TL.w - 0.005, 0.06, WH, { dir: '-x', host: tp });   // (the reversing lamp over it)
          for (const y of [TL.y - 0.04, TL.y + 0.06]) K.rect(TL.x - 0.025, y, z, TL.w, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-3.113, 1.2, -0.5, 0.05, 0.14, D, { dir: '-x' }); K.rect(-3.113, 1.12, 0, 1.2, 0.05, D, { dir: '-x' }); }));   // (the rear door's handle, its kick strip)
        K.part('trunk', () => K.deli('rezervno_kolo', () => {}));
        K.box(-3.114, 0.72, 0, 0.006, 0.12, 0.36, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-3.112, 1.36, 0], n ? [-3.111, 1.366, 0.4] : [-3.1, 1.8, 0.4], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-3.154, 0.47, sd * 0.7, 0.16, 0.05, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-3.12, 0.3, 0.62, 0.04, 0.26, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-2.7, 0.5);
          K.box(-2.7, y0 - 0.004, 0.5, 0.06, 0.022, 0.026, 0, B, null, true);
          K.bar([-2.7, y0 + 0.012, 0.5], [-2.98, 2.68, 0.5], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-3.1, -1.835, 0.86, 0.36], [-1.835, -0.965, 0.48, 0.32], [-0.965, 1.565, 0.9, 0.28], [1.565, 2.435, 0.6, 0.32], [2.435, 3.1, 0.86, 0.36]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [2.72, 1.25, -0.8], [2.72, 1.25, 0.8]);
        K.hinge('trunk', [-3.04, 2.52, -0.7], [-3.04, 2.52, 0.7]);
        K.hinge('doorL', [XL1, 0.4, -0.99], [XL1, 2.3, -0.99]);
        K.hinge('doorR', [XR1 - 0.02, 0.9, 0.99], [XR1 - 0.12, 2.3, 0.99]);
        // ---- Visoki ----
        if (K.hi) {
          const CH = K.chrome;
          if (!vrata) K.box(XR0 + 0.12, 1.113, L.prop(1.72, 'w') + 0.011, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: 'doorR' });   // (the handle's grip)
          for (const sd of [-1, 1]) LD.top([[2.74, sd * 0.84], [3.02, sd * 0.82], [3.02, sd * 0.827], [2.74, sd * 0.847]], D, 0.004);   // (the bonnet's shut lines)
          LD.side([[XL0, 0.36], [XL1, 0.36], [XL1, 0.367], [XL0, 0.367]], D, [-1], 0.005);
          K.rect(-3.113, 0.653, 0, 1.6, 0.006, D, { dir: '-x', host: 'trunk' });
          LD.band([[XQ, 0.04], [2.2, 0.04], [2.2, 0.055], [XQ, 0.055]], CH, null, 0.01);   // (the chrome trim under the windows)
          for (const sd of [-1, 1]) for (const x of [-2.4, -0.2]) K.rect(x, 0.5, sd * (L.prop(x, 'w') + 0.004), 0.06, 0.04, AMB, { dir: fz(sd), host: 'body' });   // (the side marker lamps)
          for (const [x, y, dir, host, w, h] of [[3.1545, 0.47, 1, 'plateF', 0.36, 0.11], [-3.117, 0.72, -1, 'plate', 0.36, 0.12]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // ---- inside ----
        K.driver(2.0, 1.78, 0.5, { inner: true, r: 0.12, lean: 0.2, hands: [2.32, 1.42, 0.18], feet: [2.58, 0.52, 0.13], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.2, 0.22, 0.26], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the floor (a ribbed rubber mat), the driver's raised floor over the front arch
          K.face([[-3.02, 0.42, 0.93], [2.5, 0.42, 0.93], [2.5, 0.42, -0.93], [-3.02, 0.42, -0.93]], CARP, IN);
          K.box(2.06, 0.42, 0.5, 0.86, 0.14, 0.86, 0, PL, CARP, true, IN);
          // the dashboard across the cab's front: its face, the binnacle over the dials on the right, the vents, the radio, the lit display
          K.box(2.5, 0.95, 0, 0.26, 0.36, 1.84, 0, PL, PL2, true, IN);
          K.box(2.38, 1.31, 0.5, 0.12, 0.08, 0.46, 0, PL, PL, true, IN);
          for (const dz of [-0.09, 0.09]) { const z = 0.5 + dz, x = 2.369, y = 1.25;
            K.discX(x, y, z, 0.058, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.002, y, z, 0.05, 8, BLK, -1, IN);
            face([[x - 0.004, y - 0.004, z - 0.003], [x - 0.004, y + 0.004, z + 0.003], [x - 0.004, y + 0.036, z + (dz < 0 ? 0.024 : -0.015)]], [0.85, 0.12, 0.08], [-1, 0, 0], IN); }
          for (const z of [-0.7, -0.25, 0.85]) K.rect(2.369, 1.2, z, 0.16, 0.06, BLK, Object.assign({ dir: '-x' }, IN));
          K.rect(2.369, 1.05, 0.05, 0.2, 0.06, BLK, Object.assign({ dir: '-x' }, IN));
          K.rect(2.368, 1.05, 0.02, 0.1, 0.022, [0.95, 0.55, 0.12], Object.assign({ dir: '-x' }, IN));
          // the steering wheel: a round rim (its face tilted back), three spokes, the hub, the column
          { const C = [2.3, 1.43, 0.5], ax = [0.55, -0.83], R = 0.21, rr = 0.019, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [2.48, 1.18, 0.5], 0.035, PL, inn({ n: 6 })); }
          // the driver's seat (cloth, a headrest, the belt), the gear lever and the hand brake by it, the pedals
          { const x0 = 1.98, z = 0.5;
            K.box(x0, 0.56, z, 0.3, 0.3, 0.3, 0, PL, PL, true, IN);
            K.box(x0, 0.86, z, 0.48, 0.13, 0.46, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.24, 0.99, z - 0.21], [x0 - 0.24, 0.99, z + 0.21], [x0 - 0.36, 1.62, z + 0.19], [x0 - 0.36, 1.62, z - 0.19]], 0.1, SEAT, IN);
            K.plate([[x0 - 0.36, 1.64, z - 0.12], [x0 - 0.36, 1.64, z + 0.12], [x0 - 0.38, 1.78, z + 0.11], [x0 - 0.38, 1.78, z - 0.11]], 0.08, SEAT2, IN);
            K.bar([x0 - 0.33, 1.56, z + 0.2], [x0 + 0.08, 1.0, z - 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 }));
            K.bar([2.14, 0.56, 0.08], [2.1, 0.98, 0.08], 0.01, [0.5, 0.5, 0.52], inn());
            K.box(2.1, 0.975, 0.08, 0.05, 0.05, 0.05, 0, BLK, [0.9, 0.9, 0.9], true, IN);
            for (const dz of [-0.1, 0, 0.1]) face([[2.5, 0.58, z + dz - 0.03], [2.5, 0.58, z + dz + 0.03], [2.52, 0.68, z + dz + 0.03], [2.52, 0.68, z + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN); }
          // the passengers' seats: rows of two (left) and one (right) up the aisle, the bench across the back, the grab rails over them
          const seat = (x, z0, z1) => {
            K.box(x, 0.42, (z0 + z1) / 2, 0.44, 0.38, z1 - z0, 0, SEAT2, SEAT, true, IN);
            K.plate([[x - 0.2, 0.8, z0 + 0.01], [x - 0.2, 0.8, z1 - 0.01], [x - 0.3, 1.38, z1 - 0.02], [x - 0.3, 1.38, z0 + 0.02]], 0.08, SEAT, IN); };
          for (const x of [0.5, -0.42, -1.34, -2.26]) { seat(x, -0.9, -0.12); seat(x, 0.38, 0.9); }
          seat(-2.86, -0.9, 0.9);
          for (const sd of [-1, 1]) K.bar([-2.7, 2.2, sd * 0.42], [1.5, 2.2, sd * 0.42], 0.016, [0.72, 0.73, 0.76], inn({ n: 3 }));
          // the cab's divider behind the passenger door, the doors' cards (the driver's: its pull, the window's winder)
          K.plate([[XL0 - 0.02, 0.42, -0.93], [XL0 - 0.02, 0.42, -0.2], [XL0 - 0.02, 1.25, -0.2], [XL0 - 0.02, 1.25, -0.93]], 0.03, PL2, IN);
          K.rect(XR0 + 0.4, 1.06, 0.95, 0.76, 0.36, PL, { dir: '-z', inner: true, host: 'doorR' });
          K.box(XR0 + 0.4, 1.0, 0.92, 0.5, 0.05, 0.05, 0, PL2, PL2, true, { inner: true, host: 'doorR' });
          K.rect(XL0 + 0.31, 0.85, -0.95, 0.58, 0.8, PL, { dir: 'z', inner: true, host: 'doorL' });
          K.bar([XL0 + 0.1, 0.8, -0.93], [XL0 + 0.1, 1.9, -0.93], 0.016, [0.72, 0.73, 0.76], { n: 4, inner: true, host: 'doorL' }); }
        for (const sd of [-1, 1]) for (const x of [-2.97, -1.28, 0.36, 1.57]) {   // (the posts in the pillars: a stripped shell's roof stands on them)
          K.bar([x, 1.3, sd * 0.94], [x, 2.48, sd * 0.88], 0.045, D, { n: 3, inner: true, part: 'body' });
        }
        // the engine under the short bonnet (its block between the front wheels, its back under the dashboard), the radiator behind the grille
        K.engine(2.72, 0.4, 0, { l: 0.58, w: 0.66, h: 0.54 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(2.88, 0.62, 0.62, 0.26, 0.2, 0.18, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([2.86, 0.8, -0.58], [2.86, 0.96, -0.58], 0.11, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(2.8, 0.9, -0.25, 0.07, 0.11, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.box(3.03, 0.42, 0, 0.05, 0.56, 1.12, 0, [0.16, 0.165, 0.175], null, true, o);   // (the radiator's core, dark: a light one shows through the dark plate once dented; fins across it)
          for (const y of [0.55, 0.68, 0.81]) K.rect(3.056, y, 0, 1.08, 0.018, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) K.rect(2.88, 0.66, sd * 0.86, 0.36, 0.5, K.shade(P, 0.55), od(fz(sd)));
          K.box(3.08, 0.36, 0, 0.05, 0.11, 1.6, 0, ST, null, true, o);
          K.rect(-3.07, 0.47, 0, 1.7, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-3.09, 0.37, 0, 0.05, 0.11, 1.6, 0, ST, null, true, o); }
        // ---- the dashboard's top under the windscreen's foot ----
        { const o = { part: 'body', noCrush: true };
          K.face([[2.37, 1.13, 0.9], [2.62, 1.2, 0.9], [2.62, 1.2, -0.9], [2.37, 1.13, -0.9]], K.lining, o); }
      },
    },
  });
})();
