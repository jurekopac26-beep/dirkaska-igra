/* Prometno vozilo 'aligator' (Promet SAM, docs/promet-sam.md) — ALIGATOR: velik dostavni kombi z visoko streho, 6.0 m, svetel;
   v prometu na progah ZDA in Kanade, uporabnik ga ne izbere. Vrsta 10 (DesRosiers kombiji, StatCan: veliki kombiji med »trucks«).
   Razred in mere: velik kombi z visoko streho in srednjo medosno razdaljo (6.0 m, 2.75 m visoko, 2.03 m siroko, bencinski V6
   ~3.5 l, ~205 kW, zadnji pogon). Oblika svoja: motor spredaj pod dolgim, rahlo nagnjenim pokrovom (ne kratek nos evropskega
   furgona), velika maska s pokoncnimi zarometi na vogalih, nagnjen vetrobran, visoka streha s posevnim celom, zaprt tovorni del
   brez stranskih oken, drsna vrata desno (na strani plocnika), voznik levo, dvoje zadnjih vrat z oknoma, visoke zadnje luci na
   vogalih, stopnica v zadnjem odbijacu; v kabini dva sedeza, prestavna rocica na volanu, pokrov motorja med sedezi, pregrada.
   Zgradba po vzoru MEDVEDJICE (Promet JEV); podrobnost in skoda kot KOLIBRI. Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'aligator', name: 'ALIGATOR', cat: 'mali', ord: 112, traffic: 'sam',
    colors: [0xf2f2ee, 0xe9e9e4, 0xc8ccd0, 0xdcdcd6, 0x8fb0cc, 0xb83a2e],   // (bela, bela voznega parka, srebrna, svetlo siva, svetlo modra, rdeca; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Velik dostavni kombi z visoko streho v prometu Severne Amerike.',
    // (a 3.5 l petrol V6's ~205 kW in a tall, heavy box on a 3.76 m wheelbase: steady, leans, pushes wide)
    phys: { mass: 2700, a: 1.86, b: 1.9, kI: 1.15, kw: 205, redline: 6000, idle: 700, gears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69], final: 3.73, rw: 0.39, cDrag: 0.7, len: 6.0, wid: 2.03,
      steerMax: 0.58, spinK: 0.4, roof0: 0 },
    arc: { amax: 1.1, kv: 2.0, rmin: 7.2 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer)
    stats: { power: 3, grip: 3, weight: 2, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.41, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -1, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.39, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.39, lz: 1, k: 'DR' }],   // (šipe, core.js PANE, predloga P4: vetrobran, zadnje steklo, stekli v vratih; za vrati ni stekla)
    snd: { kind: 'i6', hz: 0.85, turbo: 0.3, loud: 0.9 },
    partNames: { tailgate: 'rear door', quarterR: 'sliding door', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper' },
    // the truck's set (the bumpers, the front doors, the mirrors) and the van's own: the long bonnet, the sliding door (quarterR),
    // the rear doors (tailgate: the whole tail over the bumper), each lamp, the plate on the rear door
    parts: { set: 'truck', ht: 2.75, y0: 0.42,
      extra: {
        hood: { lx: 0.73 },
        quarterR: { lx: 0.09 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.5, h: 0.08, lx: -1.05, lz: 0, f: 0.5 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.92, lz: -0.68, y: 1.0 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.92, lz: 0.68, y: 1.0 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.05, lz: -0.85, y: 1.3 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.05, lz: 0.85, y: 1.3 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.386, h: 0.05, lx: 0.922, lz: 0, y: 1 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.2, h: 0.02, lx: 0.955, lz: 0, y: 0.62 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.05, lz: 0, y: 0.87, on: 'tailgate' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.57, lz: 0, f: 0.5 },
      },
      over: { doorL: { lx: 0.43, y: 1.3 }, doorR: { lx: 0.43, y: 1.3 }, mirrorL: { lx: 0.57, y: 1.78 }, mirrorR: { lx: 0.57, y: 1.78 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 },   // (a long closed box behind a long bonnet; its cabin: two seats, the engine's cover, the bulkhead, the load floor)
      body: { len: 6.0, wid: 2.03, door: [1.72, 0.86], bumpY: [0.74, 0.62],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-3.14, 0.96, 0.48, 1.25, 0.9, 2.62, 0.03, 'b', 0.08],        // the rear doors' face (the cap)
          [-3.09, 0.99, 0.42, 1.3, 0.94, 2.72, 0.06, 'r', 0.1],              // the tail's edge: from here the long high roof
          [0.85, 1.0, 0.42, 1.34, 0.94, 2.75, 0.08, 'b', 0.1],               // the high roof's front edge: its sloped brow over the windscreen
          [1.15, 1.0, 0.42, 1.34, 0.93, 2.06, 0.05, 'gf', 0.1],              // the windscreen's top
          [1.76, 1.0, 0.42, 1.36, 0.92, 1.44, 0.03, 'b', 0.1],               // its base (the cowl, before the front arch): the long bonnet
          [2.62, 0.97, 0.44, 1.24, 0.86, 1.28, 0.03, 'b', 0.1],              // the bonnet's front edge (sloping down to it)
          [2.74, 0.95, 0.46, 1.18, 0.84, 1.2, 0.02, 'b', 0.1],               // the lamp face's top (tall, nearly upright)
          [2.78, 0.95, 0.47, 0.74, 0.86, 0.76, 0.006, 'b', 0.1],             // its foot: the front bumper's top
          [2.86, 0.93, 0.49, 0.7, 0.84, 0.72, 0.004, 'b', 0.1]],             // the bumper's face (the cap)
        // (yb + tuck = 0.52 by both axles: the arches cut where the hubs' circles meet it: 1.396 / 2.324, -2.364 / -1.436)
        eye: { x: 0.76, y: 1.86, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 8, w: 0.245, seg: 32, segHi: 64, rim: [0.68, 0.69, 0.72], cap: [0.52, 0.53, 0.56], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.5, 1.9], y: [1.5, 2.1], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [0.86, 1.76], bands: ['side', 'window'], y: [0.45, 2.06], side: s });
        R.push({ part: 'quarterR', x: [-0.3, 0.86], bands: ['side', 'window'], y: [0.45, 2.06], side: 'R' });   // (the sliding door)
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.74, 2.78], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.74, 2.78], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [2.324, 3.0], bands: ['tuck', 'side'], y: [-1, 0.74] }, { part: 'bumperF', x: [2.78, 3.0], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-3.2, -2.364], bands: ['tuck', 'side'], y: [-1, 0.62] });
        R.push({ part: 'hood', x: [1.76, 2.74], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'tailgate', x: [-3.2, -3.09], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const GR = [0.6, 0.61, 0.64];   // (the bumpers' and the grille frame's grey)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint all round (a closed load box: no side windows behind the front doors); the windscreen the only glass of the loft; the sills
        //      a shade darker between the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e >= 3 && e <= 5 && kind === 'gf') return G;               // (the windscreen)
          return P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.62, low: 'bumperR', high: 'tailgate' } },
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the cab's windows: the front doors' under the A-pillar, black-framed (the load box behind the B-pillar closed) ----
        for (const sd of [-1, 1]) { const o = { host: sd < 0 ? 'doorL' : 'doorR' };
          LD.band([[0.92, 0.04], [1.15, 0.04], [1.15, 0.88], [0.92, 0.5]], B, [sd], 0.008, o);
          LD.band([[1.15, 0.04], [1.68, 0.12], [1.2, 0.9], [1.15, 0.9]], B, [sd], 0.008, o);
          LD.band([[0.95, 0.07], [1.15, 0.07], [1.15, 0.85], [0.95, 0.53]], G, [sd], 0.011, o);
          LD.band([[1.15, 0.07], [1.63, 0.14], [1.19, 0.86], [1.15, 0.86]], G, [sd], 0.011, o); }
        // ---- the rear doors (one part: the tailgate): a window in each, black-framed, the paint between them; the shut line down the
        //      middle, the hinges on the outer edges ----
        K.part('tailgate', () => { K.rect(-3.143, 2.0, 0, 1.44, 0.66, B, { dir: '-x' }); K.rect(-3.145, 2.0, 0, 1.36, 0.58, G, { dir: '-x' });
          K.rect(-3.1458, 2.0, 0, 0.12, 0.68, P, { dir: '-x' }); K.rect(-3.1465, 1.55, 0, 0.012, 2.1, D, { dir: '-x' });
          for (const z of [-0.86, 0.86]) for (const y of [0.95, 1.7, 2.4]) K.rect(-3.1462, y, z, 0.05, 0.1, D, { dir: '-x' }); });
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof, down its brow to the windscreen's top; the cowl's
        //      black scuttle panel; the roof's ribs across (pressed into the panel, a shade darker) ----
        for (const sd of [-1, 1]) {
          const path = [-3.06, 0.85, 1.15].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.74, -0.86], [1.79, -0.9], [1.79, 0.9], [1.74, 0.86]], B, 0.006);
        for (const x of [-2.4, -1.6, -0.8, 0.0]) LD.top([[x - 0.02, -0.75], [x + 0.02, -0.75], [x + 0.02, 0.75], [x - 0.02, 0.75]], K.shade(P, 0.86), 0.004);
        // ---- the side: the load box's pressed ribs (two long swages, a shade darker), the shut lines, the handles, the sliding door's
        //      rail on the right, the fuel cap on the left, the repeaters (the garage's stripes in its place: K.deli) ----
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const y of [1.62, 2.12]) LD.side([[-3.0, y], [0.8, y], [0.8, y + 0.025], [-3.0, y + 0.025]], K.shade(P, 0.86), null, 0.005);
        LD.side([[-3.12, 0.95], [2.6, 0.95], [2.6, 0.96], [-3.12, 0.96]], K.shade(P, 0.84), null, 0.005);
        for (const sd of [-1, 1]) { const xs = sd > 0 ? [0.86, -0.3] : [0.86];
          for (const x of xs) { LD.side([[x - 0.006, 0.5], [x + 0.006, 0.5], [x + 0.006, 1.33], [x - 0.006, 1.33]], D, [sd], 0.005);
            LD.band([[x - 0.006, 0], [x + 0.006, 0], [x + 0.006, 0.5], [x - 0.006, 0.5]], D, [sd], 0.009); }
          LD.side([[1.7, 0.5], [1.712, 0.5], [1.76, 1.33], [1.748, 1.33]], D, [sd], 0.005); }
        LD.band([[-0.3, 0.5], [0.86, 0.5], [0.86, 0.509], [-0.3, 0.509]], D, [1], 0.009);
        LD.side([[-2.6, 1.3], [-0.3, 1.3], [-0.3, 1.32], [-2.6, 1.32]], D, [1], 0.005);   // (the sliding door's rail)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const hs = sd < 0 ? 'doorL' : 'doorR';
          K.rect(0.96, 1.24, sd * (L.prop(0.96, 'w') + 0.003), 0.16, 0.03, B, { dir: fz(sd), host: hs }); }
          K.rect(0.74, 1.2, L.prop(0.74, 'w') + 0.003, 0.2, 0.035, B, { dir: 'z', host: 'quarterR' });
          K.part('tailgate', () => K.rect(-3.147, 1.45, 0.1, 0.16, 0.05, B, { dir: '-x' })); });
        K.deli('zamasek', () => face([0, 1, 2, 3, 4, 5].map(i => [-2.62 + Math.cos(i * Math.PI / 3) * 0.055, 1.05 + Math.sin(i * Math.PI / 3) * 0.055, -0.999]), D, [0, 0, -1], { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 10 : 7, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.05;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: tall, squared head lamps at the corners (parts of their own), a reflector each; the big grille between them,
        //      black, three grey bars across, framed in grey above and below ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: !K.hi, sub: 'hole' }, x = (y) => 2.78 - (y - 0.76) * 0.0909;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.71 + i * 0.0531, 0.71 + (i + 1) * 0.0531, 0.49, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.71, 0.48], [0.71, 0.92], [1.188, 0.92], [1.188, 0.48]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.68;
          K.headLamp(2.762, 1.0, z, 0.06, { pts: [[-0.16, -0.1], [0.16, -0.1], [0.16, 0.1], [-0.16, 0.1]], d: 0.05, ring: B, ringW: 0.012, host: hz });
          K.rect(2.759, 1.0, z, 0.36, 0.24, [0.05, 0.05, 0.055], { host: hz });   // (its socket, dark: seen once the lamp is knocked out)
          K.discX(2.7675, 1.02, z - sd * 0.07, 0.055, 8, [0.7, 0.72, 0.76], 1, { host: hz });
          K.discX(2.7685, 1.02, z - sd * 0.07, 0.022, 6, [1, 0.99, 0.94], 1, { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => { K.grille(2.766, 1.0, 0, 0.92, 0.3, { slats: 3, col: B, slatCol: GR });
          for (const y of [0.835, 1.165]) K.rect(2.768, y, 0, 0.96, 0.03, GR); }));
        K.rect(2.7666, 1, 0, 0.883, 0.276, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper (grey): the plate, the intake under it; the indicators under the lamps and the repeaters on the fenders;
        //      the black lips under the bumpers (the garage's: K.deli) ----
        K.part('bumperF', () => {
          K.box(2.83, 0.47, 0, 0.07, 0.27, 1.96, 0, GR, GR, false);
          K.rect(2.866, 0.62, 0, 0.4, 0.13, WH, { part: 'plateF' }); K.rect(2.865, 0.62, 0, 0.4, 0.13, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          K.grille(2.866, 0.52, 0, 0.9, 0.06, { slats: 1 });
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.771, 0.84, sd * 0.72, 0.18, 0.05, AMB, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.45, 1.1, sd * (L.prop(2.45, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.8, 0.45, 0, 0.1, 0.04, 1.7, 0, B, null, false, { part: 'bumperF' }); K.box(-3.14, 0.42, 0, 0.08, 0.04, 1.7, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: long, a shallow bulge down its middle (the garage's bonnet in its place: K.deli) ----
        K.part('hood', () => K.deli('hauba', () => {
          const rr = (x, h) => { const y = L.topY(x, 0); return [[x, y - 0.01, -0.42], [x, y + h, -0.35], [x, y + h, 0.35], [x, y - 0.01, 0.42]]; };
          K.skin([rr(2.56, 0.004), rr(2.48, 0.016), rr(2.0, 0.016), rr(1.86, 0.004)], P, P, P);
        }));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.46, 0.28]) K.bar([1.78, L.topY(1.78, z - 0.32) + 0.012, z - 0.32], [1.64, L.topY(1.64, z + 0.32) + 0.014, z + 0.32], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, tall: a van's, on short arms) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.7, 1.78, sd * 1.1, { col: B, w: 0.15, h: 0.32, d: 0.22, crack: 1 }); });
        // ---- the roof (the garage's: K.deli; stock: nothing), the wing's place (none on a van) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: tall lamps on the corners (parts of their own: the lit lens, the amber and the white pieces, the wrap round the
        //      corner); the step bumper in grey; the plate on the rear door; the exhaust out at the left behind the rear wheel ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-3.146, 1.36, sd * 0.84, 0.12, 0.3, { host: tp });
          K.rect(-3.145, 1.15, sd * 0.84, 0.12, 0.1, AMB, { dir: '-x', host: tp });
          K.rect(-3.145, 1.04, sd * 0.84, 0.12, 0.09, WH, { dir: '-x', host: tp });
          K.rect(-3.07, 1.26, sd * (L.prop(-3.07, 'w') + 0.003), 0.06, 0.44, RED, { dir: fz(sd), host: tp }); } });
        K.part('bumperR', () => { K.box(-3.18, 0.44, 0, 0.1, 0.18, 1.94, 0, GR, GR, false);
          K.box(-3.22, 0.52, 0, 0.012, 0.08, 0.66, 0, [0.3, 0.3, 0.32], null, false); }, { hinge: [[-3.12, 0.6, -0.9], [-3.12, 0.6, 0.9]] });
        K.part('tailgate', () => K.deli('prtljaznik', () => K.rect(-3.144, 1.22, 0, 1.6, 0.012, K.shade(P, 0.82), { dir: '-x' })));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        K.box(-3.148, 0.8, 0, 0.004, 0.13, 0.4, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-2.7, 0.36, -0.62, 0.035, 0.3, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- under it: the floor pan, narrowed between the wheels; the frame's rails, the rear axle's tube and its differential ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-3.14, -2.364, 0.9, 0.48], [-2.364, -1.436, 0.62, 0.42], [-1.436, 1.396, 0.92, 0.42], [1.396, 2.324, 0.62, 0.43], [2.324, 2.82, 0.85, 0.47]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) K.box(-0.14, 0.33, sd * 0.48, 5.5, 0.08, 0.07, 0, D, D, false);
          K.cyl([-1.9, 0.39, -0.74], [-1.9, 0.39, 0.74], 0.05, D, { n: 6 });
          K.box(-1.9, 0.27, 0.05, 0.24, 0.24, 0.26, 0, D, D, false); }, { noCrush: true });
        K.hinge('hood', [1.78, 1.45, -0.75], [1.78, 1.45, 0.75]);
        K.hinge('tailgate', [-3.12, 2.55, -0.85], [-3.12, 2.55, 0.85]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.7, 0.6, sd * 0.99], [1.7, 1.3, sd * 0.99]);
        K.hinge('quarterR', [0.84, 0.6, 0.99], [0.84, 1.3, 0.99]);
        // ---- Visoki: the handles' grips, the bonnet's shut lines, the plates framed with dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(0.96, 1.231, sd * (L.prop(0.96, 'w') + 0.009), 0.13, 0.018, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.8, sd * 0.875], [2.6, sd * 0.845], [2.6, sd * 0.852], [1.8, sd * 0.882]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.8665, 0.62, 1, 'plateF', 0.4, 0.13], [-3.1495, 0.865, -1, 'plate', 0.4, 0.13]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y + h * 0.36, 0, w, h * 0.22, [0.2, 0.32, 0.62], { dir: dir > 0 ? 'x' : '-x', host });   // (the plate's band over its characters)
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.1, (i - 1.5) * w * 0.21, w * 0.12, h * 0.42, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // (the driver on the left: the region drives on the right)
        if (K.hi) K.driver(0.84, 1.8, -0.44, { inner: true, r: 0.12, lean: 0.15, hands: [1.28, 1.62, 0.18], feet: [1.64, 0.78, 0.13], suit: [0.36, 0.4, 0.46], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block): the cabin (the dashboard, the wheel with the column's lever, two seats with the engine's cover
        //      between them, the bulkhead behind them, the load floor), the pillars' posts, the engine in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.36, 0.38], SEAT2 = [0.2, 0.2, 0.21];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the cab's floor (rubber); the load floor (plywood) behind the bulkhead, its tie-down rails along the walls
          K.face([[0.46, 0.66, 0.94], [1.7, 0.66, 0.94], [1.7, 0.66, -0.94], [0.46, 0.66, -0.94]], CARP, IN);
          K.face([[-3.05, 0.67, 0.94], [0.44, 0.67, 0.94], [0.44, 0.67, -0.94], [-3.05, 0.67, -0.94]], [0.5, 0.4, 0.28], IN);
          for (const sd of [-1, 1]) K.rect(-1.3, 1.6, sd * 0.955, 3.4, 0.03, [0.55, 0.56, 0.58], { dir: sd < 0 ? 'z' : '-z', inner: true, part: 'body' });
          // the dashboard: one skin across, the binnacle over two dials (left), the vents, the radio
          const prof = (z) => [[1.74, 1.34], [1.58, 1.39], [1.46, 1.36], [1.42, 1.27], [1.46, 1.1], [1.62, 1.05], [1.76, 1.11]].map(([x, y]) => [x, y, z]);
          K.skin([-0.92, -0.14, 0.14, 0.92].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.44;
          K.box(1.5, 1.38, DZ, 0.14, 0.06, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(1.428, 1.33, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(1.426, 1.33, z, r, 10, BLK, -1, IN);
            face([[1.424, 1.326, z - 0.003], [1.424, 1.334, z + 0.003], [1.424, 1.366, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          face([[1.418, 1.2, -0.11], [1.418, 1.2, 0.11], [1.418, 1.25, 0.11], [1.418, 1.25, -0.11]], BLK, BK, IN);
          face([[1.416, 1.217, -0.07], [1.416, 1.217, 0.03], [1.416, 1.235, 0.03], [1.416, 1.235, -0.07]], [0.95, 0.55, 0.12], BK, IN);
          for (const sd of [-1, 1]) { K.discX(1.432, 1.31, sd * 0.76, 0.04, 8, PL3, -1, IN); K.discX(1.43, 1.31, sd * 0.76, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          // the steering wheel, its column and the gear lever on the column (no lever on the floor)
          { const C = [1.3, 1.58, DZ], ax = [0.4, -0.92], R = 0.2, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [1.46, 1.26, DZ], 0.03, PL, inn({ n: 6 }));
            K.bar([1.38, 1.44, DZ + 0.03], [1.33, 1.42, DZ + 0.22], 0.008, [0.5, 0.5, 0.52], inn()); }
          // the engine's cover between the front seats (the bonnet's engine reaches back under the cab)
          K.box(1.36, 0.66, 0, 0.56, 0.28, 0.38, 0, PL2, PL, true, IN);
          // the pedals (two: an automatic)
          for (const dz of [-0.06, 0.08]) face([[1.64, 0.72, DZ + dz - 0.035], [1.64, 0.72, DZ + dz + 0.035], [1.66, 0.81, DZ + dz + 0.035], [1.66, 0.81, DZ + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the seats: two buckets, the driver's (left) and the passenger's (right); behind them the bulkhead (a window high in it),
          // the load box behind it empty
          const seat = (x0, z, w) => { K.box(x0, 0.88, z, 0.44, 0.13, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.24, 1.01, z - w / 2 + 0.02], [x0 - 0.24, 1.01, z + w / 2 - 0.02], [x0 - 0.32, 1.56, z + w / 2 - 0.03], [x0 - 0.32, 1.56, z - w / 2 + 0.03]], 0.08, SEAT, IN);
            K.box(x0 - 0.02, 0.68, z, 0.3, 0.2, w - 0.1, 0, PL, PL, true, IN); };
          seat(0.88, -0.44, 0.52); seat(0.88, 0.44, 0.52);
          for (const z of [-0.44, 0.44]) K.plate([[0.55, 1.58, z - 0.1], [0.55, 1.58, z + 0.1], [0.53, 1.68, z + 0.095], [0.53, 1.68, z - 0.095]], 0.06, SEAT2, IN);
          K.box(0.42, 0.66, 0, 0.03, 1.98, 1.86, 0, PL2, PL2, true, IN);
          K.rect(0.455, 2.15, 0, 0.7, 0.24, G, { dir: 'x', inner: true, part: 'body' });
          // the front doors' cards and the sliding door's (inside each, going with it): the panel, the arm rest, the pull
          for (const [sd, xc, host] of [[-1, 1.24, 'doorL'], [1, 1.24, 'doorR'], [1, 0.26, 'quarterR']]) {
            const z = sd * 0.95, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 1.06, z, 0.8, 0.52, PL, Object.assign({ dir }, oo));
            K.box(xc - 0.04, 1.08, z - sd * 0.03, 0.4, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc - 0.34, 1.2, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); }
          // the roof's lining
          K.face([[-3.02, 2.66, -0.92], [0.83, 2.66, -0.92], [0.83, 2.66, 0.92], [-3.02, 2.66, 0.92]].reverse(), K.lining, IN); }
        for (const sd of [-1, 1]) for (const x of sd > 0 ? [0.86, -0.3, -3.02] : [0.86, -3.02])   // (the pillars' posts: a stripped shell's roof stands on them)
          K.bar([x, 1.33, sd * 0.97], [x, 2.66, sd * 0.93], 0.035, D, { n: 4, inner: true, part: 'body' });
        K.engine(2.2, 0.6, 0, { l: 0.62, w: 0.6, h: 0.46 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(2.4, 0.92, 0.55, 0.24, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(2.42, 0.94, -0.55, 0.26, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
        // ---- the front's structure behind the bumper and the grille: the radiator support, the radiator; the tail's panel behind the
        //      step bumper ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.7, 0.98, 0, 1.7, 0.5, ST, od('x'));
          K.box(2.72, 0.76, 0, 0.04, 0.42, 1.1, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.86, 0.98, 1.1]) K.rect(2.7415, y, 0, 1.06, 0.016, [0.12, 0.12, 0.13], od('x'));
          K.box(2.78, 0.52, 0, 0.06, 0.12, 1.7, 0, ST, null, true, o);
          K.rect(-3.1, 0.56, 0, 1.8, 0.16, K.shade(P, 0.62), od('-x')); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.755, 1.436, 0], E = [1.56, 1.475, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.755, 1.436, sd * 0.3], C = [1.745, 1.41, sd * 0.94], D2 = [1.56, 1.475, sd * 0.94], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
