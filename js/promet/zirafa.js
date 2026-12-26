/* Prometno vozilo 'zirafa' (Promet AFR, docs/promet-afr.md) — ŽIRAFA: minibus z visoko streho (taksi, 14 potnikov in voznik),
   5.38 m, v prometu na progah Podsaharske Afrike; uporabnik ga ne izbere. Razred in mere: minibus taksiji Juzne Afrike, Kenije in
   Angole (5.38 m, medosje 3.11 m, 1.88 m siroko, 2.28 m visoko, bencin 2.7 l, zadnji pogon). Oblika svoja: kratek nos s strmim
   vetrobranom, visoka streha s posevnim celom nad njim, dolg niz stranskih oken v crnem okvirju, drsna vrata na levi (na strani
   plocnika: v vecini drzav regije vozijo po levi), voznik desno, dvignjena zadnja vrata z oknom, pokoncne zadnje luci na vogalih.
   Moder pas pod okni je samo pas (brez napisov). Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'zirafa', name: 'ŽIRAFA', cat: 'mali', ord: 134, traffic: 'afr',
    colors: [0xf2f2ee, 0xe6edf4, 0xf6f4ec],   // (bela, modrikasto bela z modrim pasom; kremno bela brez pasu; nobene temne: core.js prometBad)
    drive: 'FR',
    desc: 'Minibus taksi z visoko streho v prometu Podsaharske Afrike.',
    // (a 2.7 l petrol's 111 kW in a tall, heavy box: slow off the line, leans and pushes wide)
    phys: { mass: 2150, a: 1.55, b: 1.56, kI: 1.12, kw: 111, redline: 5200, idle: 750, gears: [3.95, 2.25, 1.45, 1.0, 0.84], final: 4.6, rw: 0.34, cDrag: 0.62, len: 5.38, wid: 1.88,
      steerMax: 0.6, spinK: 0.4, roof0: 0 },
    arc: { amax: 1.15, kv: 2.0, rmin: 6.5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer)
    stats: { power: 3, grip: 3, weight: 1, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.51, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -1, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.49, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.49, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.33, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.33, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 0.85, turbo: 0, loud: 0.85 },
    partNames: { grille: 'front grille', tailgate: 'rear door', quarterL: 'sliding door', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper' },
    // the truck's set (the bumpers, the front doors, the mirrors) and the minibus's own: the short bonnet, the sliding door (quarterL),
    // the rear door (tailgate: the whole tail over the bumper), each lamp, the plate on the rear door
    parts: { set: 'truck', ht: 2.28, y0: 0.4,
      extra: {
        hood: { lx: 0.82 },
        quarterL: { lx: 0.15 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.5, h: 0.08, lx: -1.06, lz: 0, f: 0.5 },
        // (the grille between the lamps: a part of its own, as a race car's: it comes off in a head-on hit together with the lamps)
        grille: { z: 0, th: 0.4, m: 2.5, r: 0.42, h: 0.04, lx: 0.93, lz: 0, y: 0.9 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.94, lz: -0.7, y: 0.95 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.94, lz: 0.7, y: 0.95 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.06, lz: -0.85, y: 1.15 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.06, lz: 0.85, y: 1.15 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.06, lz: 0, y: 0.8, on: 'tailgate' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.7, lz: 0, f: 0.5 },
      },
      over: { doorL: { lx: 0.52, y: 1.2 }, doorR: { lx: 0.52, y: 1.2 }, mirrorL: { lx: 0.69, y: 1.62 }, mirrorR: { lx: 0.69, y: 1.62 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },   // (a long box with a row of windows; its cabin: four rows of benches)
      body: { len: 5.38, wid: 1.88, door: [1.9, 0.92], bumpY: [0.72, 0.62],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.84, 0.9, 0.42, 1.2, 0.85, 2.18, 0.03, 'b', 0.1],          // the rear door's face (the cap)
          [-2.79, 0.93, 0.36, 1.24, 0.89, 2.26, 0.05, 'r', 0.1],              // the tail's edge: from here the long roof, the window band
          [1.2, 0.94, 0.36, 1.28, 0.89, 2.28, 0.06, 'b', 0.1],                // the roof's front edge: its sloped brow over the windscreen
          [1.42, 0.94, 0.36, 1.28, 0.88, 2.0, 0.05, 'gf', 0.1],               // the windscreen's top
          [1.92, 0.94, 0.37, 1.26, 0.86, 1.3, 0.03, 'b', 0.1],                // its base (the cowl, over the front arch's rear end): the bonnet
          [2.42, 0.92, 0.4, 1.12, 0.82, 1.13, 0.03, 'b', 0.1],                // the bonnet's front edge (short, rounded)
          [2.5, 0.9, 0.42, 1.06, 0.8, 1.07, 0.02, 'b', 0.1],                  // the lamp face's top
          [2.52, 0.9, 0.43, 0.7, 0.82, 0.72, 0.006, 'b', 0.1],                // its foot: the front bumper's top
          [2.54, 0.88, 0.45, 0.66, 0.8, 0.68, 0.004, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.46 by both axles: the arches cut where the hubs' circles (r 0.41) meet it: 1.158 / 1.942, -1.952 / -1.168)
        eye: { x: 0.9, y: 1.8, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.2, seg: 32, segHi: 64, rim: [0.7, 0.71, 0.74], cap: [0.62, 0.63, 0.66], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.7, 2.05], y: [1.35, 1.9], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [0.92, 1.92], bands: ['side', 'window'], y: [0.45, 1.98], side: s });
        R.push({ part: 'quarterL', x: [-0.1, 0.92], bands: ['side', 'window'], y: [0.45, 1.98], side: 'L' });   // (the sliding door)
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.5, 2.52], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.5, 2.52], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.942, 2.7], bands: ['tuck', 'side'], y: [-1, 0.72] }, { part: 'bumperF', x: [2.52, 2.7], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.9, -1.952], bands: ['tuck', 'side'], y: [-1, 0.6] });
        R.push({ part: 'hood', x: [1.92, 2.5], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'tailgate', x: [-2.9, -2.79], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const GR = [0.6, 0.61, 0.64], BLUE = K.rgb(0x2f64b0);   // (the bumpers' grey; the side's stripe)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint all round (the side windows are laid on it below); the windscreen the only glass of the loft; the sills
        //      a shade darker between the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e >= 3 && e <= 5 && kind === 'gf') return G;               // (the windscreen)
          return P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, cut: 0.62, low: 'bumperR', high: 'tailgate' } },
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // (flat polygons on the window band and the side, clipped at the sections and the doors' cuts: LD.band / LD.side cost ~60
        //  triangles a line, these a few a span; the band and the side are flat between two sections, so these lie on them exactly)
        const CUT = [-2.79, -0.1, 0.92, 1.2, 1.42, 1.92, 2.42], hostAt = (xm, s) => xm > 0.92 && xm < 1.92 ? { host: 'door' + s } : s === 'L' && xm > -0.1 && xm < 0.92 ? { host: 'quarterL' } : { part: 'body' };
        const clipX = (poly, a, b) => { let q = poly; for (const [lim, k] of [[a, 1], [b, -1]]) { const r = [];
          q.forEach((p, i) => { const n = q[(i + 1) % q.length], ip = k * (p[0] - lim) >= 0, inn = k * (n[0] - lim) >= 0;
            if (ip) r.push(p); if (ip !== inn) { const t = (lim - p[0]) / (n[0] - p[0]); r.push([lim, p[1] + t * (n[1] - p[1])]); } }); q = r; } return q; };
        const lay = (poly, map, col, sides, lift, o, out) => { const xs = [-9, ...CUT, 9];
          for (const sd of sides || [-1, 1]) for (let i = 0; i + 1 < xs.length; i++) { const q = clipX(poly, xs[i], xs[i + 1]); if (q.length < 3) continue;
            const xm = q.reduce((a, p) => a + p[0], 0) / q.length; face(q.map(p => map(p, sd)), col, [0, out, sd], o || hostAt(xm, sd < 0 ? 'L' : 'R')); } };
        const bandF = (poly, col, sides, lift, o) => lay(poly, ([x, u], sd) => [x, L.prop(x, 'ybelt') + u * (L.prop(x, 'yt') - L.prop(x, 'ybelt')), sd * (L.prop(x, 'w') + u * (L.prop(x, 'wt') - L.prop(x, 'w')) + lift)], col, sides, lift, o, 0.3);
        const sideF = (poly, col, sides, lift, o) => lay(poly, ([x, y], sd) => [x, y, sd * (L.prop(x, 'w') + lift)], col, sides, lift, o, 0);
        // ---- the glasshouse: each side window in its own black frame, the pillars between them in paint: they stay when the panes break (the sliding door's on the
        //      left goes with it); the front doors' windows under the A-pillar; the A-pillar in paint ----
        const PANES = [[-2.6, -1.8], [-1.7, -0.95], [-0.85, -0.16], [0.0, 0.84]];
        for (const [x0, x1] of PANES) for (const sd of [-1, 1]) {
          const o = x0 >= 0 && sd < 0 ? { host: 'quarterL' } : { part: 'body' };
          bandF([[x0 - 0.02, 0.03], [x1 + 0.02, 0.03], [x1 + 0.02, 0.62], [x0 - 0.02, 0.62]], B, [sd], 0.008, o);
          bandF([[x0, 0.06], [x1, 0.06], [x1, 0.59], [x0, 0.59]], G, [sd], 0.011, o);
        }
        for (const sd of [-1, 1]) { const o = { host: sd < 0 ? 'doorL' : 'doorR' };
          bandF([[0.98, 0.04], [1.2, 0.04], [1.2, 0.6], [0.98, 0.6]], B, [sd], 0.008, o);
          bandF([[1.2, 0.04], [1.42, 0.04], [1.42, 0.88], [1.2, 0.6]], B, [sd], 0.008, o);
          bandF([[1.42, 0.04], [1.84, 0.14], [1.47, 0.9], [1.42, 0.9]], B, [sd], 0.008, o);
          bandF([[1.01, 0.07], [1.2, 0.07], [1.2, 0.57], [1.01, 0.57]], G, [sd], 0.011, o);
          bandF([[1.2, 0.07], [1.42, 0.07], [1.42, 0.85], [1.2, 0.57]], G, [sd], 0.011, o);
          bandF([[1.42, 0.07], [1.79, 0.16], [1.46, 0.86], [1.42, 0.86]], G, [sd], 0.011, o); }
        // ---- the rear door's window, its frame (the tailgate's) ----
        K.part('tailgate', () => { K.rect(-2.843, 1.66, 0, 1.36, 0.66, B, { dir: '-x' }); K.rect(-2.845, 1.66, 0, 1.28, 0.58, G, { dir: '-x' }); });
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof, down its brow to the windscreen's top; the cowl's
        //      black scuttle panel; the roof's ribs across (pressed into the panel, a shade darker) ----
        for (const sd of [-1, 1]) {
          const path = [-2.76, 1.2, 1.42].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.9, -0.8], [1.95, -0.84], [1.95, 0.84], [1.9, 0.8]], B, 0.006);
        for (const x of [-2.0, -1.2, -0.4, 0.4]) LD.top([[x - 0.02, -0.7], [x + 0.02, -0.7], [x + 0.02, 0.7], [x - 0.02, 0.7]], K.shade(P, 0.86), 0.004);
        // ---- the side: the blue stripe under the windows (the garage's stripes in its place: K.deli; none on the cream one), the shut
        //      lines, the handles, the sliding door's rail, the fuel cap, the repeaters ----
        K.deli('crte', () => { if (P[0] - P[2] > 0.03) return;
          sideF([[-2.82, 1.06], [2.36, 1.06], [2.36, 1.14], [-2.82, 1.14]], BLUE, null, 0.005); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        sideF([[-2.82, 0.9], [2.4, 0.9], [2.4, 0.91], [-2.82, 0.91]], K.shade(P, 0.84), null, 0.005);
        for (const sd of [-1, 1]) { const xs = sd < 0 ? [0.92, -0.1] : [0.92];
          for (const x of xs) { sideF([[x - 0.006, 0.5], [x + 0.006, 0.5], [x + 0.006, 1.27], [x - 0.006, 1.27]], D, [sd], 0.005);
            bandF([[x - 0.006, 0], [x + 0.006, 0], [x + 0.006, 0.66], [x - 0.006, 0.66]], D, [sd], 0.009); }
          sideF([[1.86, 0.5], [1.872, 0.5], [1.94, 1.25], [1.928, 1.25]], D, [sd], 0.005); }
        bandF([[-0.1, 0.66], [0.92, 0.66], [0.92, 0.672], [-0.1, 0.672]], D, [-1], 0.009);
        sideF([[-2.3, 1.22], [-0.1, 1.22], [-0.1, 1.24], [-2.3, 1.24]], D, [-1], 0.005);   // (the sliding door's rail)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const hs = sd < 0 ? 'doorL' : 'doorR';
          K.rect(1.02, 1.18, sd * (L.prop(1.02, 'w') + 0.003), 0.16, 0.03, B, { dir: fz(sd), host: hs }); }
          K.rect(0.8, 1.14, -(L.prop(0.8, 'w') + 0.003), 0.2, 0.035, B, { dir: '-z', host: 'quarterL' });
          K.part('tailgate', () => K.rect(-2.846, 1.26, 0, 0.26, 0.05, B, { dir: '-x' })); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-2.2 + Math.cos(i * Math.PI / 3) * 0.055, 1.0 + Math.sin(i * Math.PI / 3) * 0.055, 0.944]), D, { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, a shade under the paint (the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 10 : 7, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.05;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        { // (behind the lamp face, seen once the grille or a lamp is off: dark across the whole opening, 3.5 cm behind the skin in the middle, 4 cm at the lamps, so a dent does not bring paint through it)
          const q = (y, z, d) => [2.52 - (y - 0.726) * 0.0549 - d, y, z], o = { part: 'body', inner: true, sub: 'hole' };
          face([q(0.681, -0.304, 0.035), q(0.681, 0.304, 0.035), q(1.088, 0.304, 0.035), q(1.088, -0.304, 0.035)], [0.07, 0.07, 0.08], [1, 0, 0], o);
          for (const sd of [-1, 1]) face([q(0.681, sd * 0.284, 0.04), q(0.681, sd * 0.808, 0.04), q(1.068, sd * 0.788, 0.04), q(1.088, sd * 0.284, 0.04)], [0.05, 0.05, 0.055], [1, 0, 0], o); }
        // ---- the nose: broad head lamps at the corners (parts of their own), squared off, with a reflector each; a low grille between
        //      them, grey, two bars across ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.64;
          K.headLamp(2.508, 0.93, z, 0.06, { pts: [[-0.16, -0.065], [0.17, -0.065], [0.17, 0.06], [-0.14, 0.07]], d: 0.05, ring: B, ringW: 0.012, host: hz });
          K.rect(2.505, 0.93, z, 0.36, 0.15, [0.05, 0.05, 0.055], { host: hz });   // (the lamp's dark rim: goes with it)
          K.rect(2.497, 0.9275, z + sd * 0.014, 0.308, 0.121, [0.05, 0.05, 0.055], { part: 'body', inner: true, noDent: true });   // (its second face, set back and never dented: a hard hit presses the first one behind the sheet)
          K.discX(2.5135, 0.935, z - sd * 0.07, 0.05, 8, [0.7, 0.72, 0.76], 1, { host: hz });
          K.discX(2.5145, 0.935, z - sd * 0.07, 0.02, 6, [1, 0.99, 0.94], 1, { host: hz }); } });
        K.part('grille', () => K.deli('maska', () => { K.grille(2.512, 0.9, 0, 0.84, 0.2, { slats: 2, col: B, slatCol: GR });
          K.rect(2.514, 1.01, 0, 0.84, 0.022, GR, { part: 'grille' }); }));   // (the grille's top frame)
        // ---- the front bumper (grey): the plate, the intake under it; the indicators under the lamps and the repeaters on the fenders;
        //      the black lips under the bumpers (the garage's: K.deli) ----
        K.part('bumperF', () => {
          K.box(2.53, 0.44, 0, 0.06, 0.27, 1.8, 0, GR, GR, false);
          K.rect(2.562, 0.6, 0, 0.4, 0.13, WH);
          K.grille(2.562, 0.49, 0, 0.9, 0.07, { slats: 1 });
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.522, 0.79, sd * 0.68, 0.16, 0.05, AMB, { host: sd < 0 ? 'headL' : 'headR' });
          K.rect(2.2, 0.98, sd * (L.prop(2.2, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.5, 0.42, 0, 0.1, 0.04, 1.6, 0, B, null, false, { part: 'bumperF' }); K.box(-2.84, 0.4, 0, 0.08, 0.04, 1.6, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: short, a shallow bulge down its middle (the garage's bonnet in its place: K.deli) ----
        K.part('hood', () => K.deli('hauba', () => {
          const rr = (x, h) => { const y = L.topY(x, 0); return [[x, y - 0.01, -0.36], [x, y + h, -0.3], [x, y + h, 0.3], [x, y - 0.01, 0.36]]; };
          K.skin([rr(2.38, 0.004), rr(2.3, 0.014), rr(2.04, 0.014), rr(1.96, 0.004)], P, P, P);
        }));
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.42, 0.26]) K.bar([1.94, L.topY(1.94, z - 0.3) + 0.012, z - 0.3], [1.82, L.topY(1.82, z + 0.3) + 0.014, z + 0.3], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, tall: a bus's, on short arms) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.86, 1.62, sd * 1.02, { col: B, w: 0.13, h: 0.26, d: 0.2, crack: 1 }); });
        // ---- the roof (the garage's: K.deli; stock: nothing), the wing's place (none on a minibus) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: tall lamps on the corners (parts of their own: the lit lens, the amber and the white pieces, the wrap round the
        //      corner); the step bumper in grey; the plate on the rear door; the exhaust out at the left behind the rear wheel ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-2.846, 1.2, sd * 0.79, 0.12, 0.26, { host: tp });
          K.rect(-2.845, 1.02, sd * 0.79, 0.12, 0.09, AMB, { dir: '-x', host: tp });
          K.rect(-2.845, 0.92, sd * 0.79, 0.12, 0.08, WH, { dir: '-x', host: tp });
          K.rect(-2.77, 1.1, sd * (L.prop(-2.77, 'w') + 0.003), 0.06, 0.4, RED, { dir: fz(sd), host: tp }); } });
        K.part('bumperR', () => { K.box(-2.88, 0.42, 0, 0.1, 0.18, 1.8, 0, GR, GR, false);
          K.box(-2.92, 0.5, 0, 0.012, 0.08, 0.6, 0, [0.3, 0.3, 0.32], null, false); }, { hinge: [[-2.82, 0.58, -0.85], [-2.82, 0.58, 0.85]] });
        K.part('tailgate', () => K.deli('prtljaznik', () => K.rect(-2.844, 0.98, 0, 1.5, 0.012, K.shade(P, 0.82), { dir: '-x' })));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        K.box(-2.848, 0.73, 0, 0.004, 0.13, 0.4, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-2.4, 0.34, -0.6, 0.03, 0.3, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- under it: the floor pan, narrowed between the wheels; the frame's rails, the rear axle's tube and its differential ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.84, -1.952, 0.85, 0.44], [-1.952, -1.168, 0.6, 0.37], [-1.168, 1.158, 0.88, 0.37], [1.158, 1.942, 0.6, 0.39], [1.942, 2.53, 0.8, 0.44]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) K.box(0, 0.3, sd * 0.45, 4.9, 0.08, 0.07, 0, D, D, false);
          K.cyl([-1.56, 0.34, -0.7], [-1.56, 0.34, 0.7], 0.045, D, { n: 6 });
          K.box(-1.56, 0.23, 0.05, 0.22, 0.22, 0.24, 0, D, D, false); }, { noCrush: true });
        K.hinge('hood', [1.94, 1.31, -0.7], [1.94, 1.31, 0.7]);
        K.hinge('tailgate', [-2.82, 2.14, -0.8], [-2.82, 2.14, 0.8]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.88, 0.6, sd * 0.93], [1.88, 1.25, sd * 0.93]);
        K.hinge('quarterL', [0.9, 0.6, -0.93], [0.9, 1.25, -0.93]);
        // ---- Visoki: the handles' grips, the bonnet's shut lines, the plates framed with dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(1.02, 1.171, sd * (L.prop(1.02, 'w') + 0.009), 0.13, 0.018, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.96, sd * 0.835], [2.4, sd * 0.815], [2.4, sd * 0.822], [1.96, sd * 0.842]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.5625, 0.6, 1, 'bumperF', 0.4, 0.13], [-2.8495, 0.795, -1, 'plate', 0.4, 0.13]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y + h * 0.36, 0, w, h * 0.22, [0.2, 0.32, 0.62], { dir: dir > 0 ? 'x' : '-x', host });   // (the plate's band over its characters)
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.1, (i - 1.5) * w * 0.21, w * 0.12, h * 0.42, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // (the driver on the right: most of the region drives on the left)
        if (K.hi) K.driver(1.0, 1.74, 0.42, { inner: true, r: 0.12, lean: 0.15, hands: [1.44, 1.56, 0.18], feet: [1.8, 0.72, 0.13], suit: [0.3, 0.36, 0.44], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block): the cabin (the dashboard, the wheel, the driver's seat and the passengers' bench beside it, four
        //      benches behind), the pillars' posts, the engine in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.36, 0.38], SEAT2 = [0.2, 0.2, 0.21];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the floor (rubber), the step at the sliding door
          K.face([[-2.75, 0.62, 0.86], [1.86, 0.62, 0.86], [1.86, 0.62, -0.86], [-2.75, 0.62, -0.86]], CARP, IN);
          // the dashboard: one skin across (high: a bus's), the binnacle over two dials (right), the vents, the radio
          const prof = (z) => [[1.9, 1.28], [1.74, 1.33], [1.62, 1.3], [1.58, 1.21], [1.62, 1.04], [1.78, 0.99], [1.92, 1.05]].map(([x, y]) => [x, y, z]);
          K.skin([-0.86, -0.14, 0.14, 0.86].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = 0.42;
          K.box(1.66, 1.32, DZ, 0.14, 0.06, 0.36, 0, PL, PL, true, IN);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
            K.discX(1.588, 1.27, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(1.586, 1.27, z, r, 10, BLK, -1, IN);
            face([[1.584, 1.266, z - 0.003], [1.584, 1.274, z + 0.003], [1.584, 1.306, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          face([[1.578, 1.14, -0.11], [1.578, 1.14, 0.11], [1.578, 1.19, 0.11], [1.578, 1.19, -0.11]], BLK, BK, IN);
          face([[1.576, 1.157, -0.07], [1.576, 1.157, 0.03], [1.576, 1.175, 0.03], [1.576, 1.175, -0.07]], [0.95, 0.55, 0.12], BK, IN);
          for (const sd of [-1, 1]) { K.discX(1.592, 1.25, sd * 0.72, 0.04, 8, PL3, -1, IN); K.discX(1.59, 1.25, sd * 0.72, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          // the steering wheel (flat: a bus's)
          { const C = [1.46, 1.52, DZ], ax = [0.4, -0.92], R = 0.2, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.055, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [1.62, 1.2, DZ], 0.03, PL, inn({ n: 6 })); }
          // the gear lever on the engine's cover between the front seats
          K.box(1.5, 0.62, -0.05, 0.6, 0.3, 0.36, 0, PL2, PL, true, IN);
          K.bar([1.52, 0.92, -0.05], [1.46, 1.1, -0.05], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(1.458, 1.09, -0.05, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          // the pedals
          for (const dz of [-0.11, 0, 0.11]) face([[1.8, 0.68, DZ + dz - 0.035], [1.8, 0.68, DZ + dz + 0.035], [1.82, 0.77, DZ + dz + 0.035], [1.82, 0.77, DZ + dz - 0.035]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the seats: the driver's (right), a two-seat bench beside it (left); four benches behind (the first three with an aisle by the
          // sliding door, the last across the whole width): 14 passengers
          const seat = (x0, z, w) => { K.box(x0, 0.82, z, 0.44, 0.13, w, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.24, 0.95, z - w / 2 + 0.02], [x0 - 0.24, 0.95, z + w / 2 - 0.02], [x0 - 0.32, 1.5, z + w / 2 - 0.03], [x0 - 0.32, 1.5, z - w / 2 + 0.03]], 0.08, SEAT, IN);
            K.box(x0 - 0.02, 0.62, z, 0.3, 0.2, w - 0.1, 0, PL, PL, true, IN); };
          seat(1.04, 0.42, 0.5); seat(1.04, -0.36, 0.86);
          for (const x0 of [0.42, -0.42, -1.26]) seat(x0, 0.18, 1.26);
          seat(-2.14, 0, 1.68);
          for (const x0 of [0.42, -0.42, -1.26, -2.14]) for (const z of x0 < -2 ? [-0.56, 0, 0.56] : [-0.24, 0.18, 0.6])
            K.plate([[x0 - 0.33, 1.52, z - 0.1], [x0 - 0.33, 1.52, z + 0.1], [x0 - 0.35, 1.62, z + 0.095], [x0 - 0.35, 1.62, z - 0.095]], 0.06, SEAT2, IN);
          // the front doors' cards and the sliding door's (inside each, going with it): the panel, the arm rest, the pull
          for (const [sd, xc, host] of [[-1, 1.38, 'doorL'], [1, 1.38, 'doorR'], [-1, 0.42, 'quarterL']]) {
            const z = sd * 0.87, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(xc, 1.0, z, 0.86, 0.5, PL, Object.assign({ dir }, oo));
            K.box(xc - 0.04, 1.02, z - sd * 0.03, 0.4, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc - 0.36 * sd * sd, 1.14, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); }
          // the roof's lining
          K.face([[-2.72, 2.2, -0.84], [1.15, 2.2, -0.84], [1.15, 2.2, 0.84], [-2.72, 2.2, 0.84]].reverse(), K.lining, IN); }
        for (const sd of [-1, 1]) for (const x of sd < 0 ? [0.92, -0.1, -2.72] : [0.92, -2.72])   // (the pillars' posts: a stripped shell's roof stands on them)
          K.bar([x, 1.25, sd * 0.89], [x, 2.2, sd * 0.85], 0.035, D, { n: 4, inner: true, part: 'body' });
        K.engine(2.13, 0.55, 0, { l: 0.5, w: 0.56, h: 0.44 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(2.05, 0.82, 0.5, 0.24, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(2.08, 0.84, -0.5, 0.26, 0.18, 0.22, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
        // ---- the front's structure behind the bumper and the grille: the radiator support, the radiator; the tail's panel behind the
        //      step bumper ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.38, 0.8, 0, 1.6, 0.6, K.shade(P, 0.62), od('x'));
          K.box(2.4, 0.6, 0, 0.04, 0.44, 1.1, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.7, 0.8, 0.9]) K.rect(2.4215, y, 0, 1.06, 0.016, [0.12, 0.12, 0.13], od('x'));
          K.box(2.5, 0.5, 0, 0.06, 0.12, 1.6, 0, ST, null, true, o);
          K.rect(-2.8, 0.52, 0, 1.7, 0.16, K.shade(P, 0.62), od('-x')); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.915, 1.296, 0], E = [1.72, 1.335, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.915, 1.296, sd * 0.3], C = [1.905, 1.27, sd * 0.88], D2 = [1.72, 1.335, sd * 0.88], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
