/* Prometno vozilo 'makak' (Promet JAZ, docs/promet-jaz.md) — MAKAK: avtoriksa, trikolesno vozilo z odprto kabino in platneno streho,
   2.6 m, v prometu na progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: juznoazijske avtorikse (Wikipedia,
   Auto rickshaw): okoli 2.6 m dolga, 1.3 m siroka, 1.7 m visoka, medosje okoli 2 m, kolesa 4.00-8, enovaljni motor okoli 7 kW pod
   zadnjo klopjo, zadnji pogon; spredaj eno kolo pod predpasnikom, voznik na sredini za krmilom, zadaj klop za tri potnike, boka
   odprta, streha iz platna. Po odlocitvi uporabnika (stran Odlocitve, 9. 12., kartica promet-avtoriksa): tri kolesa samo v videzu,
   fizika in trki kot pri drugih prometnih vozilih (stiri kolesa). Oblika lastna. Brez znamk, napisov, poslikav prevoznikov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'makak', name: 'MAKAK', cat: 'mali', ord: 272, traffic: 'jaz',
    colors: [0x86b84c, 0xe6c32e, 0xe8e0c8, 0x84b6d8],   // (zelena, rumena, krem, svetlo modra; nobene temne: core.js prometBad)
    drive: 'RR',
    desc: 'Trikolesna avtorikša z odprto kabino v prometu Južne in Jugovzhodne Azije.',
    // (a small single's 7 kW in a light steel body: slow, short gearing; its physics a car's like every traffic vehicle's)
    phys: { mass: 400, a: 1.05, b: 0.95, kI: 0.9, kw: 7.5, redline: 5500, idle: 1100, gears: [4.2, 2.5, 1.6, 1.1], final: 5.5, rw: 0.2, cDrag: 0.7, len: 2.62, wid: 1.3, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.0, kv: 1.6, rmin: 4.0 },
    csp: { bx: 0.15, coast: -0.08, thr: 0, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1 },
    stats: { power: 1, grip: 2, weight: 9, drift: 2 },
    price: 0, pk: 'ta1',
    snd: { kind: 'i2', hz: 0.8, turbo: 0, loud: 0.8 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper' },
    // the truck's set without its doors (the cab is open at the sides): the bumpers, the mirrors; its own: each lamp, the plate, the wiper
    parts: { set: 'truck', drop: ['doorL', 'doorR'], ht: 1.75, y0: 0.32,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 0.5, r: 0.07, h: 0.06, lx: 0.99, lz: -0.27, y: 0.7 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 0.5, r: 0.07, h: 0.06, lx: 0.99, lz: 0.27, y: 0.7 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 0.5, r: 0.08, h: 0.05, lx: -0.99, lz: -0.74, y: 0.76 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 0.5, r: 0.08, h: 0.05, lx: -0.99, lz: 0.74, y: 0.76 },
        plate: { z: 1, th: 0.4, m: 0.5, r: 0.15, h: 0.02, lx: -1.0, lz: 0, y: 0.5 },
        wiperFront: { z: 0, th: 0.65, m: 0.3, r: 0.25, h: 0.03, lx: 0.66, lz: -0.05, y: 1.12 },
      },
      over: { mirrorL: { lx: 0.57, y: 1.25 }, mirrorR: { lx: 0.57, y: 1.25 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the driver and the small details at the end of build, and the tyres in 64)
      budget: { outer: 1100, inner: 900 }, budgetHi: { inner: 1200 },
      body: { len: 2.62, wid: 1.3, door: [0.8, -0.6], bumpY: [0.47, 0.42],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.31, 0.6, 0.36, 0.92, 0.55, 1.62, 0.03, 'b', 0.04],     // the rear face (the cap): the canvas over the engine's panel
          [-1.28, 0.63, 0.34, 0.94, 0.6, 1.7, 0.05, 'b', 0.05],           // the rear quarter: canvas above the belt
          [-0.66, 0.645, 0.32, 0.6, 0.615, 1.73, 0.05, 'r', 0.05],        // the canvas's front edge: from here the open sides to the windscreen
          [0.62, 0.645, 0.32, 0.6, 0.6, 1.73, 0.05, 'gf', 0.05],          // the roof's front edge, the windscreen's top
          [0.92, 0.6, 0.43, 0.98, 0.52, 1.02, 0.04, 'b', 0.04],           // the windscreen's foot: the apron's top
          [1.12, 0.5, 0.44, 0.98, 0.42, 1.0, 0.04, 'b', 0.03],            // the apron, narrowing to the nose
          [1.27, 0.4, 0.45, 0.9, 0.34, 0.94, 0.03, 'b', 0.03],            // its front rounding
          [1.31, 0.36, 0.46, 0.82, 0.3, 0.86, 0.02, 'b', 0.02]],          // the nose (the cap): the lamps on it
        // (yb + tuck >= rw + rw + gap (0.46) round the front axle: no arch cut at the sides there, the one front wheel under the apron;
        // the rear arches cut where the hubs' circles (r 0.26) meet the sill)
        eye: { x: 0.35, y: 1.42, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 4, w: 0.11, tri: true, rim: [0.8, 0.81, 0.84], cap: [0.82, 0.83, 0.86] },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.6, 0.95], y: [1.1, 1.45], side: s, out: true, points: true });
        R.push({ part: 'bumperF', x: [1.24, 1.4], bands: ['tuck', 'side'], y: [-1, 0.5] });
        R.push({ part: 'bumperR', x: [-1.4, -1.2], bands: ['tuck', 'side'], y: [-1, 0.6] });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], CR = K.chrome;
        const CAN = [0.86, 0.72, 0.22], CAN2 = K.shade(CAN, 0.82), SEAT = [0.36, 0.24, 0.18], SEAT2 = [0.27, 0.18, 0.14], FL = [0.3, 0.3, 0.31], DASH = [0.17, 0.17, 0.18];
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const WS = (y) => 0.92 - (y - 1.02) / 0.71 * 0.3;   // (the windscreen's x at height y)
        // ---- the shell: paint below the belt; the canvas above it at the rear and over the roof; the sides open from the canvas's edge to
        //      the apron, the windscreen; the apron and the nose in paint ----
        K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) return kind === 'r' || kind === 'gf' ? null : at.x < -0.6 ? CAN : P;
          return kind === 'gf' ? G : at.x < 0.7 ? CAN : P;
        }, { caps: { front: { col: P, low: 'body', high: 'body' }, rear: { col: P, cut: 0.6, low: 'bumperR', high: 'body' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38] }, tubCol: [0.05, 0.05, 0.055] });
        // ---- the frame: the windscreen's pillars, the canvas's front edge (its tube), a grab rail behind the driver ----
        for (const sd of [-1, 1]) {
          K.bar([0.925, 1.0, sd * 0.53], [0.625, 1.72, sd * 0.6], 0.02, DK, { n: 4, part: 'body' });
          K.bar([-0.66, 0.6, sd * 0.645], [-0.66, 1.72, sd * 0.615], 0.022, CAN2, { n: 4, part: 'body' }); }
        K.bar([0.17, 1.12, -0.62], [0.17, 1.12, 0.62], 0.014, CR, { n: 4, part: 'body', noCrush: true });
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        // (the belt's strip, a shade deeper, along the side under the open band)
        for (const sd of [-1, 1]) face([[-1.27, 0.56, sd * 0.648], [0.9, 0.56, sd * 0.648], [0.9, 0.6, sd * 0.648], [-1.27, 0.6, sd * 0.648]], K.shade(P, 0.8), [0, 0, sd], { part: 'body' });
        K.deli('vrata', () => {}); K.deli('zamasek', () => {});
        // ---- the nose: two round lamps in chrome rings (parts of their own), the indicators under them ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(1.314, 0.7, sd * 0.17, 0.06, { ring: CR, host: hz });
          K.discX(1.311, 0.7, sd * 0.17, 0.06, 8, [0.05, 0.05, 0.055], 1, { part: 'body' });   // (its socket, dark: seen once the lamp is knocked out)
          K.rect(1.313, 0.56, sd * 0.24, 0.07, 0.04, AMB, { host: hz }); } });
        K.deli('maska', () => {});
        // ---- the front bumper: a thin tube under the nose; the front wheel's mudguard and fork under the apron ----
        K.part('bumperF', () => K.box(1.335, 0.415, 0, 0.05, 0.045, 0.64, 0, CR, CR, false));
        { const n = K.hi ? 8 : 5, R0 = 0.235, x0 = K.fx, y0 = K.rw, o = { part: 'body' };
          const Q = (b, z) => [x0 + Math.cos(b) * R0, y0 + Math.sin(b) * R0, z];
          for (let i = 0; i < n; i++) { const b0 = 0.25 + (Math.PI - 0.5) * i / n, b1 = 0.25 + (Math.PI - 0.5) * (i + 1) / n;
            face([Q(b0, -0.075), Q(b1, -0.075), Q(b1, 0.075), Q(b0, 0.075)], P, [Math.cos((b0 + b1) / 2), Math.sin((b0 + b1) / 2), 0], o);
            face([Q(b0, -0.075), Q(b1, -0.075), Q(b1, 0.075), Q(b0, 0.075)], D, [-Math.cos((b0 + b1) / 2), -Math.sin((b0 + b1) / 2), 0], o); }
          for (const sd of [-1, 1]) K.bar([x0, y0, sd * 0.07], [x0 - 0.06, 0.46, sd * 0.07], 0.014, D, { n: 4, part: 'body' }); }
        K.deli('zmigavci', () => {}); K.deli('aero', () => {}); K.deli('hauba', () => {}); K.deli('relijske_luci', () => {});
        K.bar([WS(1.06) + 0.012, 1.06, -0.3], [WS(1.24) + 0.012, 1.24, 0.12], 0.009, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.75, 1.25, sd * 0.68, { col: B, w: 0.05, h: 0.09, d: 0.12, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the tail: the canvas over the rear panel with its small window, the lamps at the corners (parts of their own), the plate,
        //      the bumper's tube ----
        K.rect(-1.312, 1.26, 0, 1.04, 0.6, CAN, { dir: '-x', part: 'body' });
        K.rect(-1.314, 1.34, 0, 0.5, 0.18, [0.16, 0.18, 0.21], { dir: '-x', part: 'body' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-1.314, 0.77, sd * 0.48, 0.1, 0.1, { host: tp });
          K.rect(-1.3165, 0.69, sd * 0.48, 0.1, 0.04, AMB, { dir: '-x', host: tp }); } });
        K.part('bumperR', () => K.box(-1.335, 0.38, 0, 0.05, 0.05, 1.08, 0, CR, CR, false));
        K.box(-1.315, 0.44, 0, 0.004, 0.12, 0.3, 0, WH, null, true, { part: 'plate' });
        K.deli('prtljaznik', () => {}); K.deli('zaluzije', () => {});
        K.deli('auspuh', () => K.exhaust(-1.22, 0.27, 0.36, 0.022, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {}); K.deli('antena', () => {});
        // ---- under it: the floor pan; the rear axle ----
        K.part('body', () => { face([[-1.27, 0.32, -0.6], [0.9, 0.32, -0.6], [0.9, 0.32, 0.6], [-1.27, 0.32, 0.6]], B, [0, -1, 0]);
          K.cyl([K.rx, 0.2, -0.5], [K.rx, 0.2, 0.5], 0.03, D, { n: 5 }); }, { noCrush: true });
        // ---- inside, seen through the open sides: the floor, the rear bench and its backrest, the driver's seat, the dashboard under the
        //      windscreen, the handlebar on its column ----
        { const o = { part: 'body', noCrush: true }, od = (d) => Object.assign({ dir: d }, o);
          face([[-1.26, 0.42, -0.6], [0.9, 0.42, -0.6], [0.9, 0.42, 0.6], [-1.26, 0.42, 0.6]], FL, [0, 1, 0], o);
          K.box(-0.86, 0.42, 0, 0.5, 0.28, 1.16, 0, SEAT2, SEAT, true, o);
          K.plate([[-1.13, 0.74, -0.58], [-1.13, 0.74, 0.58], [-1.2, 1.24, 0.58], [-1.2, 1.24, -0.58]], 0.07, SEAT, o);
          K.box(0.36, 0.42, 0, 0.32, 0.3, 0.42, 0, SEAT2, SEAT, true, o);
          K.plate([[0.21, 0.74, -0.2], [0.21, 0.74, 0.2], [0.17, 1.04, 0.2], [0.17, 1.04, -0.2]], 0.06, SEAT, o);
          K.rect(0.9, 0.72, 0, 1.0, 0.56, DASH, od('-x'));
          face([[0.9, 1.0, -0.5], [0.78, 1.0, -0.5], [0.78, 1.0, 0.5], [0.9, 1.0, 0.5]], DASH, [0, 1, 0], o);
          K.cyl([0.86, 0.8, 0], [0.74, 1.04, 0], 0.025, D, Object.assign({ n: 5 }, o));
          K.bar([0.73, 1.06, -0.3], [0.73, 1.06, 0.3], 0.014, D, Object.assign({ n: 4 }, o));
          for (const sd of [-1, 1]) K.cyl([0.73, 1.06, sd * 0.22], [0.73, 1.06, sd * 0.32], 0.02, B, Object.assign({ n: 5 }, o)); }
        // ---- Visoki: the plate's characters, the driver ----
        if (K.hi) {
          K.rect(-1.3175, 0.5, 0, 0.3, 0.12, WH, { dir: '-x', part: 'plate' });
          for (let i = 0; i < 4; i++) K.rect(-1.318, 0.497, (i - 1.5) * 0.063, 0.036, 0.058, [0.16, 0.17, 0.2], { dir: '-x', part: 'plate' });
          K.driver(0.38, 1.34, 0, { inner: true, r: 0.11, lean: 0.15, hands: [0.73, 1.07, 0.26], feet: [0.85, 0.46, 0.12], suit: [0.62, 0.58, 0.48], helmet: [0.2, 0.15, 0.12] });
        }
        // ---- inside (the inner block): the dial on the dashboard; the engine under the rear bench ----
        { const IN = { inner: true, part: 'body' };
          K.discX(0.784, 1.07, 0, 0.04, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.782, 1.07, 0, 0.034, 10, [0.04, 0.04, 0.045], -1, IN);
          K.deli('akumulator', () => K.box(0.6, 0.42, 0.4, 0.2, 0.16, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN));
          K.deli('filter_zraka', () => K.box(-0.7, 0.36, -0.4, 0.16, 0.1, 0.14, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, IN));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
        K.engine(-0.95, 0.24, 0, { l: 0.36, w: 0.32, h: 0.24 });
      },
    },
  });
})();
