/* Prometno vozilo 'sajga' (Promet Baltik, Rusija, Kavkaz in Srednja Azija, docs/promet-kav.md) - SAJGA: mikrokombi (enoprostorec na
   mikro sasiji), v prometu na progah regije; uporabnik ga ne izbere. L 3.50 W 1.40 H 1.88, medosje 1.84 (m). Razred mikrokombija z
   motorjem pod prednjima sedezema in pogonom zadaj (sofer sedi nad prednjima kolesoma), oblika lastna: skoraj navpicen nos s kratkim
   pokrovom, pravokotni zarometi z reso med njimi, visoka skatlasta streha, drsna stranska vrata, pokoncne luci v zadnjih vogalih,
   vrata prtljaznika z veliko sipo; jeklena platisca s pokrovi; brez znakov, napisov in imen. Zgradba iz predloge PAPIGA
   (js/promet/papiga.js), videz = mere (K.sx = 1). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'sajga', name: 'SAJGA', cat: 'mali', ord: 115, traffic: 'kav',
    colors: [0xf0f0ec, 0xa8c4dc, 0xc8ccd0, 0xe0d4b0],   // (bela, svetlo modra, srebrna, bez; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Mikrokombi v prometu Baltika, Rusije, Kavkaza in Srednje Azije.',
    phys: { mass: 850, a: 0.98, b: 0.86, kI: 0.95, kw: 28, redline: 6000, idle: 900, gears: [3.82, 2.16, 1.43, 1.0], final: 5.6, rw: 0.26, cDrag: 0.48, len: 3.5, wid: 1.4, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.35, kv: 2.1, rmin: 4.2 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer, as bobak's)
    stats: { power: 1, grip: 3, weight: 9, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.8, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.97, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.48, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.48, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.36, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.36, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i3', hz: 1.0, turbo: 0, loud: 0.8 },
    partNames: { grille: 'front grille', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.7, y0: 0.2, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        // (the grille between the lamps: a part of its own, as a race car's: it comes off in a head-on hit together with the lamps)
        grille: { z: 0, th: 0.4, m: 1.5, r: 0.25, h: 0.04, lx: 0.99, lz: 0, y: 0.81 },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.14, h: 0.08, lx: 0.986, lz: -0.64, f: 0.38 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.14, h: 0.08, lx: 0.986, lz: 0.64, f: 0.38 },
        // (the tail lamps upright in the rear corners; the number plate and the rear wiper on the tailgate (on: they turn with it, go
        // with it); the front wipers at the windscreen's foot; the aerial on the roof's right rear)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.985, lz: -0.94, f: 0.37 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.985, lz: 0.94, f: 0.37 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.985, lz: 0, f: 0.28, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.985, lz: 0.1, f: 0.6, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.89, lz: -0.05, f: 0.53 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.8, lz: 0.57, f: 1.0 },
      },
      // (where the look has them: the tailgate the whole tail, the bonnet a small lid under the windscreen, the doors over the front
      // wheels, the mirrors at the door glass's front corner)
      over: { hood: { lx: 0.93, y: 1.0, h: 0.04 }, trunk: { lx: -0.98, y: 1.3 }, doorL: { lx: 0.5, y: 1.1 }, doorR: { lx: 0.5, y: 1.1 },
        mirrorL: { lx: 0.81, y: 1.18 }, mirrorR: { lx: 0.81, y: 1.18 } },
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 3.5, wid: 1.4, door: [1.45, 0.3], bumpY: [0.5, 0.49],
        //       x      w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.75, 0.66, 0.22, 0.48, 0.6, 0.49, 0.004, 'b', 0.08],          // the rear bumper's face (the cap)
          [-1.725, 0.68, 0.2, 0.5, 0.62, 0.51, 0.006, 'b', 0.08],               // its top: the tailgate's lower panel from here, the lamp strips beside it
          [-1.72, 0.69, 0.19, 1.0, 0.62, 1.02, 0.008, 'gr', 0.08],              // the rear window's foot
          [-1.69, 0.7, 0.19, 1.0, 0.6, 1.86, 0.05, 'r', 0.07],                  // the roof's rear edge
          [-1.55, 0.7, 0.19, 1.0, 0.61, 1.875, 0.05, 'r', 0.07],                // the D-pillar's front: the side glass from here
          [1.25, 0.7, 0.19, 1.0, 0.62, 1.88, 0.05, 'gf', 0.07],                 // the windscreen's top
          [1.55, 0.7, 0.19, 1.0, 0.65, 1.05, 0.05, 'b', 0.07],                  // its base (the cowl): the short bonnet
          [1.71, 0.685, 0.21, 0.9, 0.62, 0.93, 0.008, 'b', 0.08],               // the bonnet's front edge, the lamp face's top
          [1.735, 0.68, 0.22, 0.5, 0.62, 0.51, 0.004, 'b', 0.08],               // its foot: the front bumper's top
          [1.75, 0.665, 0.23, 0.49, 0.6, 0.5, 0.002, 'b', 0.08]],               // the bumper's face (the cap)
        // (yb + tuck = 0.26, the hubs' height, by both axles: the arches half circles (0.67 / 1.29, -1.17 / -0.55))
        eye: { x: 0.75, y: 1.5, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 0, w: 0.15, seg: 32, segHi: 64, rim: [0.6, 0.61, 0.64], cap: [0.8, 0.81, 0.83], gap: 0.05 },   // (steel wheels, hubcaps)
      regions: (std) => {
        const XD0 = 1.45, XD1 = 0.3, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.3, 1.6], y: [1.0, 1.35], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.29, 1.9], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.71, 1.735], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.71, 1.735], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.29, 2.4], bands: ['tuck', 'side'], y: [-1, 0.5] }, { part: 'bumperF', x: [1.735, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.17], bands: ['tuck', 'side'], y: [-1, 0.5] }, { part: 'bumperR', x: [-2.4, -1.725], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.735], bands: ['tuck', 'side', 'window'], y: [-1, 1.3], side: s });   // (the front corners: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.71, 1.735], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.76, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.9], side: s });   // (the sides behind the doors, the sliding doors with them: the body's)
        R.push({ part: 'hood', x: [1.55, 1.71], bands: ['window', 'edge', 'crown'], top: true });   // (the small lid under the windscreen)
        R.push({ part: 'trunk', x: [-2.4, -1.69], bands: ['window', 'edge', 'crown'], top: true });   // (the tailgate: the rear window and the panel under it)
        return R;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        void S;
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the side glass from the D-pillar to the A-pillar's foot, the tail lamps' strips black, the sills darker
        //      between the arches; the windscreen and the tailgate's window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' strips)
            if (kind === 'gf') return at.x < 1.45 ? G : P;               // (the front door glass's front corner under the raked A-pillar)
            if (kind === 'r') return k === 4 ? G : P;                    // (the side glass; the D-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the tailgate's window; else the roof, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } },
          glassBend: [20, 38] });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass (the front door's, the sliding door's, the rear quarter's), the B-pillar
        //      black, the A-pillar in paint over the glass's edge ----
        const XQ = -1.57;
        LD.band([[XQ, 0], [1.45, 0], [1.45, 0.06], [XQ, 0.06]], B, null, 0.009);                  // along the belt
        LD.band([[XQ, 0.915], [1.25, 0.915], [1.25, 0.975], [0.4, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[0.2, 0], [0.32, 0], [0.32, 0.975], [0.2, 0.975]], B, null, 0.009);              // the B-pillar (the front door's rear edge)
        LD.band([[-0.56, 0], [-0.48, 0], [-0.48, 0.975], [-0.56, 0.975]], B, null, 0.009);        // the sliding door's glass's rear frame
        LD.band([[XQ, 0], [-1.5, 0], [-1.5, 1], [XQ, 1]], B, null, 0.009);                        // the quarter window's rear frame
        LD.band([[1.29, 0.86], [1.45, 0.04], [1.45, 1], [1.25, 1]], P, null, 0.01);               // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl; the cowl's black
        //      scuttle panel at the windscreen's foot ----
        for (const sd of [-1, 1]) {
          const path = [-1.665, 1.25, 1.53].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.54, -0.6], [1.58, -0.64], [1.58, 0.64], [1.54, 0.6]], B, 0.006);
        // ---- the side: a crease along the belt, the shut lines, the sliding door's rail, the handles, the repeaters, the fuel cap ----
        K.deli('crte', () => {}, () => { LD.side([[-1.6, 0.92], [1.6, 0.92], [1.6, 0.928], [-1.6, 0.928]], K.shade(P, 0.8), null, 0.005); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [1.45, 0.3, 0.22, -0.52]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 1.0], [x - 0.006, 1.0]], D, null, 0.005);
        LD.side([[-1.45, 0.97], [-0.52, 0.97], [-0.52, 0.985], [-1.45, 0.985]], D, null, 0.005);   // (the sliding door's rail behind it)
        for (const [xa, xb] of [[1.29, 1.75], [-1.75, -1.17]]) LD.side([[xa, 0.494], [xb, 0.494], [xb, 0.506], [xa, 0.506]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.42, 0.9, sd * 0.704, 0.12, 0.026, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(0.12, 0.9, sd * 0.703, 0.12, 0.026, B, { dir: fz(sd), host: 'body' });   // (the sliding doors' handles: the sliding doors the body's)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.35 + Math.cos(i * Math.PI / 3) * 0.045, 0.75 + Math.sin(i * Math.PI / 3) * 0.045, -0.702]).reverse(), D, { host: 'body' }));   // (the fuel cap, left; the garage's in its place: mounts.zamasek)
        // ---- the wheel arches' lips ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 7, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        { // (behind the lamp face, seen once the grille or a lamp is off: dark across the whole opening, 3.5 cm behind the skin in the middle, 4 cm at the lamps, so a dent does not bring paint through it)
          const q = (y, z, d) => [1.735 - (y - 0.514) * 0.059 - d, y, z], o = { part: 'body', inner: true, sub: 'hole' };
          face([q(0.469, -0.236, 0.035), q(0.469, 0.236, 0.035), q(0.936, 0.236, 0.035), q(0.936, -0.236, 0.035)], [0.07, 0.07, 0.08], [1, 0, 0], o);
          for (const sd of [-1, 1]) face([q(0.469, sd * 0.216, 0.04), q(0.469, sd * 0.608, 0.04), q(0.928, sd * 0.608, 0.04), q(0.936, sd * 0.216, 0.04)], [0.05, 0.05, 0.055], [1, 0, 0], o); }
        // ---- the nose: the square head lamps on the near-vertical lamp face (parts of their own), the grille between them ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(1.726, 0.8, sd * 0.45, 0.1, { pts: [[-0.1, -0.06], [0.1, -0.06], [0.1, 0.06], [-0.1, 0.06]], ring: B, ringW: 0.012, host: hz });
          K.rect(1.7227, 0.8, sd * 0.45, 0.22, 0.14, [0.05, 0.05, 0.055], { host: hz });   // (the lamp's dark rim, which goes with it)
          K.rect(1.694, 0.8, sd * 0.45, 0.21, 0.13, [0.05, 0.05, 0.055], { part: 'body', inner: true, noDent: true });   // (its second face, set back and never dented: a hard hit presses the first one behind the sheet)
          for (const [dz, r] of [[0.04, 0.045], [-0.05, 0.034]]) {
            K.discX(1.732, 0.8, sd * (0.45 + dz), r, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(1.733, 0.8, sd * (0.45 + dz), r * 0.35, 6, [1, 0.99, 0.94], 1, { host: hz }); }
          K.rect(1.731, 0.705, sd * 0.45, 0.2, 0.03, AMB, { host: hz }); } });   // (the indicator under the lamp)
        K.rect(1.681, 0.81, 0, 0.5, 0.09, K.black, { part: 'body', inner: true, noDent: true });   // (its second face, set back and never dented: a hit in the middle presses the first one behind the sheet)
        K.part('grille', () => K.deli('maska', () => K.grille(1.7245, 0.81, 0, 0.5, 0.09, { slats: 2 })));
        // ---- the front bumper: its intake, the plate; the repeaters, the black lips under the bumpers ----
        K.part('bumperF', () => {
          K.grille(1.753, 0.3, 0, 0.8, 0.08, { slats: 1 });
          K.rect(1.754, 0.42, 0, 0.34, 0.1, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.6, 0.75, sd * 0.698, 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.69, 0.22, 0, 0.12, 0.04, 1.22, 0, B, null, false, { part: 'bumperF' }); K.box(-1.69, 0.22, 0, 0.12, 0.04, 1.22, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));   // (a plain lid)
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.3, 0.22]) K.bar([1.585, L.topY(1.585, z - 0.22) + 0.012, z - 0.22], [1.54, L.topY(1.54, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, on long arms: the van's wide view back) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.42, 1.18, sd * 0.765, { col: B, arm: B, w: 0.1, h: 0.14, d: 0.12, crack: 1 }); });
        // ---- the roof (the garage's: mounts.streha, stresna_zajemalka, krilo; stock: none) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: the lamps upright in their strips in the rear corners (parts of their own), the tailgate's handle, the plate and
        //      the wiper on the tailgate (parts of their own) ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-1.707, 0.78, sd * 0.655, 0.065, 0.26, { host: tp });   // (upright: the red on top, the reversing lamp, the amber at the foot)
          K.rect(-1.727, 0.78, sd * 0.655, 0.062, 0.256, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (3 mm behind the lit face: unseen while it is there)
          K.rect(-1.726, 0.6, sd * 0.655, 0.062, 0.05, [0.86, 0.87, 0.88], { dir: '-x', host: tp });
          K.rect(-1.726, 0.545, sd * 0.655, 0.062, 0.04, AMB, { dir: '-x', host: tp });
          for (const y of [0.72, 0.84]) K.rect(-1.732, y, sd * 0.655, 0.065, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (the lens' ribs)
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.726, 0.73, 0, 0.22, 0.035, D, { dir: '-x' })));   // (the tailgate's handle recess over the plate)
        K.box(-1.729, 0.565, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.726, 1.045, 0], n ? [-1.727, 1.05, 0.32] : [-1.712, 1.42, 0.3], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors; the exhaust under it ----
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-1.753, 0.4, sd * 0.5, 0.14, 0.04, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-1.77, 0.24, -0.4, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a foot on the roof's right rear, the whip raked back ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.4, 0.4);
          K.box(-1.4, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.4, y0 + 0.012, 0.4], [-1.66, 1.95, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.72, -1.17, 0.62, 0.22], [-1.17, -0.55, 0.5, 0.2], [-0.55, 0.67, 0.64, 0.19], [0.67, 1.29, 0.5, 0.2], [1.29, 1.73, 0.62, 0.22]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.57, 1.07, -0.5], [1.57, 1.07, 0.5]);
        K.hinge('trunk', [-1.695, 1.85, -0.5], [-1.695, 1.85, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.43, 0.65, sd * 0.695], [1.43, 1.0, sd * 0.695]);
        // ---- Visoki: the small details: the handles' grips, the shut lines, the plates framed ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, host] of [[0.42, sd < 0 ? 'doorL' : 'doorR'], [0.12, 'body']]) K.box(x, 0.891, sd * 0.711, 0.1, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host });
          for (const sd of [-1, 1]) LD.top([[1.58, sd * 0.6], [1.67, sd * 0.6], [1.67, sd * 0.607], [1.58, sd * 0.607]], D, 0.004);   // (the lid's shut lines)
          LD.side([[-0.52, 0.33], [1.45, 0.33], [1.45, 0.337], [-0.52, 0.337]], D, null, 0.005);   // (the doors' at the sill)
          K.rect(-1.727, 0.515, 0, 1.1, 0.006, D, { dir: '-x', host: 'trunk' });   // (the tailgate's over the bumper)
          for (const [x, y, dir, host, w, h] of [[1.7535, 0.42, 1, 'bumperF', 0.34, 0.1], [-1.732, 0.62, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(0.67, 1.46, -0.31, { inner: true, r: 0.12, lean: 0.15, hands: [1.0, 1.22, 0.15], feet: [1.36, 0.42, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside: the cabin over the engine (the front seats on its cover, over the front wheels), the bench behind, the load floor;
        //      the B-, C- and D-pillar's posts; the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.3, 0.3, 0.33], SEAT2 = [0.12, 0.12, 0.13];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the floor (rubber mat), the engine's cover under the front seats
          K.face([[-1.68, 0.36, 0.64], [1.5, 0.36, 0.64], [1.5, 0.36, -0.64], [-1.68, 0.36, -0.64]], CARP, IN);
          K.box(0.7, 0.36, 0, 0.5, 0.2, 1.2, 0, PL2, PL, true, IN);
          // the dashboard: one skin across under the windscreen's foot, its face falling to the knees; the binnacle over the two dials on
          // the driver's side (left), the radio, the heater's knobs, the vents at the ends, the glovebox
          const prof = (z) => [[1.53, 1.06], [1.36, 1.07], [1.24, 1.05], [1.2, 0.98], [1.22, 0.84], [1.36, 0.78], [1.5, 0.82]].map(([x, y]) => [x, y, z]);
          K.skin([-0.62, -0.12, 0.12, 0.62].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(1.27, 1.05, DZ, 0.14, 0.07, 0.32, 0, PL, PL, true, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.045;
            K.discX(1.212, 1.01, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(1.21, 1.01, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[1.2085, 1.01 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [1.2085, 1.01 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [1.2085, 1.01 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [1.2085, 1.01 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[1.208, 1.006, z - 0.003], [1.208, 1.014, z + 0.003], [1.208, 1.044, z + (dz < 0 ? 0.02 : -0.013)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(1.215, 0.8, 0, 0.06, 0.16, 0.26, 0, PL2, PL2, true, IN);
          face([[1.183, 0.9, -0.1], [1.183, 0.9, 0.1], [1.183, 0.95, 0.1], [1.183, 0.95, -0.1]], BLK, BK, IN);
          face([[1.181, 0.917, -0.06], [1.181, 0.917, 0.03], [1.181, 0.935, 0.03], [1.181, 0.935, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(1.182, 0.926, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(1.184, 0.85, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(1.212, 1.0, sd * 0.54, 0.04, 8, PL3, -1, IN); K.discX(1.21, 1.0, sd * 0.54, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[1.215, 0.86, 0.17], [1.215, 0.86, 0.46], [1.203, 0.96, 0.46], [1.203, 0.96, 0.17]], PL2, BK, IN);
          // the steering wheel: big and flat as a van's (a skin round the column's axis), three spokes, the hub, the column
          { const C = [1.02, 1.17, DZ], ax = [0.45, -0.89], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [1.2, 0.84, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats on the engine's cover: grey cloth, a headrest each, the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = 0.72;
            K.box(x0, 0.56, z, 0.44, 0.12, 0.4, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.24, 0.7, z - 0.18], [x0 - 0.24, 0.7, z + 0.18], [x0 - 0.34, 1.3, z + 0.16], [x0 - 0.34, 1.3, z - 0.16]], 0.08, SEAT, IN);
            K.plate([[x0 - 0.33, 1.32, z - 0.11], [x0 - 0.33, 1.32, z + 0.11], [x0 - 0.35, 1.44, z + 0.1], [x0 - 0.35, 1.44, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.25, z + sd * 0.17], [x0 + 0.08, 0.72, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the bench behind (its cushion, its back, two headrests); the load floor behind it bare
          K.box(-0.35, 0.36, 0, 0.44, 0.18, 1.12, 0, SEAT2, SEAT, true, IN);
          K.plate([[-0.57, 0.56, -0.56], [-0.57, 0.56, 0.56], [-0.66, 1.15, 0.55], [-0.66, 1.15, -0.55]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-0.65, 1.1, sd * 0.3 - 0.09], [-0.65, 1.1, sd * 0.3 + 0.09], [-0.67, 1.22, sd * 0.3 + 0.085], [-0.67, 1.22, sd * 0.3 - 0.085]], 0.06, SEAT2, IN);
          // the gear lever out of the cover between the seats (its gaiter, the knob), the hand brake
          K.cyl([1.0, 0.56, 0], [1.0, 0.6, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([1.0, 0.58, 0], [0.97, 0.78, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.968, 0.775, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.95, 0.58, 0], [0.75, 0.66, 0], 0.014, PL3, inn());
          // the pedals on the toe board
          for (const dz of [-0.1, 0, 0.1]) face([[1.38, 0.4, DZ + dz - 0.03], [1.38, 0.4, DZ + dz + 0.03], [1.4, 0.48, DZ + dz + 0.03], [1.4, 0.48, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each front door, going with it): a cloth insert, the arm rest, the pull, the window's crank, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.64, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.86, 0.95, z, 1.0, 0.36, PL, Object.assign({ dir }, oo));
            K.rect(0.82, 0.98, z - sd * 0.002, 0.7, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.8, 0.86, z - sd * 0.03, 0.44, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.95, 1.06, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.5, 0.72, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([0.55, 0.98, z - sd * 0.004], [0.6, 0.94, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        for (const sd of [-1, 1]) {   // (the B-, C- and D-pillar's posts: a stripped shell's roof stands on them)
          K.bar([0.26, 1.02, sd * 0.66], [0.26, 1.84, sd * 0.57], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.52, 1.02, sd * 0.66], [-0.52, 1.84, sd * 0.57], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.6, 1.02, sd * 0.66], [-1.62, 1.83, sd * 0.55], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(0.66, 0.2, 0, { l: 0.4, w: 0.5, h: 0.3 });   // (under the front seats)
        { const o = { inner: true, part: 'body' };   // (the battery and the brake fluid's reservoir behind the front lid, the air filter by the engine)
          K.deli('akumulator', () => K.box(1.5, 0.58, 0.4, 0.16, 0.15, 0.12, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([0.66, 0.25, -0.42], [0.66, 0.35, -0.42], 0.07, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(1.5, 0.75, -0.3, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off): the radiator support's panel, the radiator,
        //      its posts, the inner aprons closing the front arches, the rails with the crash bar; the tail likewise ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.61, 0.37, 0, 1.24, 0.3, K.shade(P, 0.62), od('x'));
          K.box(1.65, 0.27, 0, 0.05, 0.41, 0.8, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.34, 0.42, 0.5, 0.58]) K.rect(1.6765, y, 0, 0.76, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.636, 0.375, sd * 0.61, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.32, 0.42, sd * 0.64, 0.06, 0.3, K.shade(P, 0.55), od('x'));
            K.rect(1.62, 0.37, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.635, 0.225, 0, 1.24, 0.05, ST, od('x'));
          K.box(1.715, 0.27, 0, 0.05, 0.1, 1.18, 0, ST, null, true, o);
          K.rect(-1.65, 0.37, 0, 1.24, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.715, 0.27, 0, 0.05, 0.1, 1.18, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.54, 1.065, 0], E = [1.3, 1.075, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.54, 1.065, sd * 0.26], C = [1.535, 1.03, sd * 0.64], D = [1.3, 1.075, sd * 0.64], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
