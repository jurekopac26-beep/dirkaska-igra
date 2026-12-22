/* Vehicle 'skobec' — SKOBEC 98: a late-90s four-door rally saloon (invented; no real model), a 2.0 turbo four, four-wheel drive, built
   for fast gravel. Signature features: 1) narrow slanted head lamps, one round lens each with the indicator under it; 2) a front bumper
   whose big opening is split in three, rectangular fog lamps in its corners; 3) one wide grille across the bonnet; 4) a tall wing on two
   legs with triangular end plates; 5) white wheels with five double spokes; 6) a red body with a white nose, the border a straight slant
   edged in light grey, a white line along the sills. L 4.35 W 1.77 H 1.405, wheelbase 2.51, overhangs F 0.98 R 0.86 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'skobec', name: 'SKOBEC 98', cat: 'reli', ord: 5, drive: 'AWD',
    desc: 'Relijska limuzina s konca 90-ih: dolge prestave, mirna v hitrih ovinkih na makadamu.',
    phys: { mass: 1230, a: 1.17, b: 1.34, kI: 1.1, kw: 255, redline: 7200, idle: 950, gears: [2.7, 1.85, 1.4, 1.1, 0.9, 0.76], final: 3.75, rw: 0.32, cDrag: 0.31, len: 4.35, wid: 1.77, steerMax: 0.6,
      tracK: 1.0, brakeK: 1.04, spinK: 0.3, loose: 1.07, landV: 13, landK: 0.65 },
    arc: { amax: 1.8, kv: 2.1, rmin: 4.3 },
    csp: { bx: 0.12, coast: -0.07, thr: -0.012, liftP: 0, pwr: 0.03, out: 0.88, turn: 0.95, w: 1 },
    stats: { power: 7, grip: 8, weight: 7, drift: 4 },
    price: 600000, pk: 'open', field: ['skobec'],
    snd: { kind: 'i4', hz: 0.95, turbo: 1, loud: 1.1 },
    expect: { t100: [2.65, 3.1], vmax: [238, 256], latG: [2.3, 2.42], d100: [22.3, 24.3] },   // (measured: 2.87 s, 247 km/h, 2.35 g, 23.3 m)
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'rear wing', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wipers', aerial: 'aerial', flapL: 'left mudflap', flapR: 'right mudflap', scoop: 'roof scoop' },
    parts: { set: 'car', ht: 1.405, y0: 0.23, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: { door2L: { z: 2, th: 0.72, m: 9, r: 0.6, h: 0.08, lx: -0.306, lz: -1, y: 0.7 }, door2R: { z: 3, th: 0.72, m: 9, r: 0.6, h: 0.08, lx: -0.306, lz: 1, y: 0.7 },
        spoiler: { z: 1, th: 0.55, m: 5, r: 0.42, h: 0.08, lx: -0.93, lz: 0, y: 1.24, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.95, lz: -0.655, y: 0.71 }, headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.95, lz: 0.655, y: 0.71 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: -0.979, lz: -0.66, y: 0.88 }, tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: -0.979, lz: 0.66, y: 0.88 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.988, lz: 0, y: 0.70, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.39, lz: -0.05, y: 1.0 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.39, lz: 0, y: 1.4 },
        flapL: { z: 2, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.83, lz: -0.84, y: 0.2 }, flapR: { z: 3, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.83, lz: 0.84, y: 0.2 },
        scoop: { z: 0, th: 0.62, m: 2, r: 0.3, h: 0.08, lx: -0.04, lz: 0, y: 1.40 } },
      over: { hood: { lx: 0.674, y: 0.88, h: 0.1 }, trunk: { lx: -0.86, y: 1.04, h: 0.16 }, doorL: { lx: 0.11, y: 0.75 }, doorR: { lx: 0.11, y: 0.75 },
        mirrorL: { lx: 0.317, y: 1.0 }, mirrorR: { lx: 0.317, y: 1.0 } } },
    mounts: {
      krilo: { x: -2.08, w: 0.72, part: 'spoiler', front: -1.72 },
      zarometi: { x: 2.0705, y0: 0.69, lean: 0.35, zc: 0.525, yc: 0.70, s: 0.45, hosts: ['headL', 'headR'] },
      platisca: {},
      aero: { xf: 2.15, xr: -2.20, w: 0.79, yf: 0.28, yr: 0.31, sill: [-0.955, 0.785], ws: 0.865, ys: 0.23, lipF: [2.08, 0.235, 0.14, 0.05, 1.5], lipR: [-2.12, 0.28, 0.14, 0.045, 1.5], exh: [0.48, 0.045] },
      hauba: { x0: 0.93, x1: 2.0, w: 0.66 },
      maska: { x: 2.073, y0: 0.69, lean: 0.35, yc: 0.75, w: 0.72, h: 0.034 },
      zmigavci: { front: { x: 2.089, y: 0.635, z: 0.59, w: 0.14, h: 0.022, part: 'body' }, side: { x: 1.62, y: 0.70, z: 0.874, host: 'body' },
        rear: { x: -2.1435, y: 0.93, z: 0.62, part: 'body' }, mirror: { x: 0.7405, y: 0.972, z: 0.93, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.15, 0.42, 0.42], nose: [2.08, 0.66], intake: [2.155, 0.36, 0.9, 0.1], roof: [0.15, 0.62], pod: [2.12, 0.58, 0.84, 0.7], part: 'bumperF' },
      zadnje_luci: { x: -2.126, zc: 0.585, yc: 0.88, w: 0.41, h: 0.15, hosts: ['tailL', 'tailR'], bar: { x: -2.1445, y: 0.89, w: 0.28, part: 'trunk' } },
      auspuh: { x: -2.17, y: 0.3, z: -0.48, r: 0.045, len: 0.22, part: 'body' },
      prtljaznik: { x: [-2.14, -1.63], w: 0.72, part: 'trunk', garnish: [-2.1445, 0.89, 0.56, 0.05] },
      vlecne_kljuke: { f: [2.152, 0.48, 0.62], r: [-2.202, 0.38, -0.45] },
      antena: { x: -0.85, z: 0, fin: [-0.98, 0], front: [0.1, 0.45], whip: -0.4 },
      zaluzije: { x0: -1.63, y0: 1.035, x1: -1.05, y1: 1.36, w: 0.64 },
      lovilci_blata: { x: [0.74, -1.79], z: [0.62, 0.86], y: [0.36, 0.10], sill: [-0.88, 0.75, 0.24, 0.865], part: 'body', parts: ['body', 'body', 'flapL', 'flapR'] },
      streha: { x0: -1.05, x1: 0.20, xf: 0.16, xr: -0.95 }, stresna_zajemalka: { x: 0.12, z: 0, back: -1.0, part: 'scoop' },
      ogledala: { x: 0.69, y: 1.0, z: 0.93, w: 0.11, h: 0.085, d: 0.14, fwd: 0.08, up: 0.02, sail: [[0.82, 0], [0.55, 0], [0.6, 0.22], [0.78, 0.12]] },
      vrata: { x: [-0.28, 0.765], y: [0.36, 0.935], handle: [-0.17, 0.87, 0.868, 0.13, 0.026], win: [[-0.22, 0.07], [0.62, 0.07], [0.20, 0.9], [-0.22, 0.9]], frame: [-0.28, -0.22, 0.9, 0.975], netIn: -0.009 },
      zavore: { s: 1.2 }, matice: { k: 5, r: 0.2 },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.42, 0.58] },
      nalepke: { side: [[-0.26, 0.6], [0.88, 1.40], [-1.6, -0.32]], y: [0.6, 0.9], hood: { x: [1.06, 1.9], z: [0.42, 0.62] }, roof: { x: [-1.0, -0.36] } },
      soncni_pas: { x: [0.20, 0.34] }, zamasek: { x: -1.5, y: 0.86, z: 0.863, r: 0.045 },
      celjusti: { r: [0.085, 0.165], a: [70, 125] },
      filter_zraka: { x: 1.35, y: 0.55, z: -0.42 }, akumulator: { x: 1.1, y: 0.45, z: 0.52 }, turbo: { x: 1.75, y: 0.45, z: 0.2 }, cip: { x: 0.922, y: 0.72, z: 0.15 },
      vzmeti: { in: 0.15, top: 0.75 }, amortizerji: { in: 0.15, top: 0.75 }, stabilizatorji: { in: 0.15, floor: 0.26 }, dim_gum: {},
    },
    look: {
      hi: true,
      budget: { outer: 1650, inner: 1700 }, budgetHi: { outer: 3250, inner: 2450 },   // (outer over 1400 / 2400: the underside for the lift, sub-range 'dno'; Visoki 2726, with the garage's heaviest part 3218)
      body: { len: 4.35, wid: 1.77, engine: [1.5, 0.72], door: [0.765, -0.28], bumpY: [0.585, 0.595],
        secs: [[-2.20, 0.79, 0.31, 0.57, 0.70, 0.585, 0.004, 'b', 0.08],
          [-2.145, 0.845, 0.27, 0.595, 0.75, 0.61, 0.008, 'b', 0.09], [-2.14, 0.845, 0.27, 1.01, 0.75, 1.04, 0.012, 'b', 0.09],
          [-2.11, 0.85, 0.265, 1.02, 0.745, 1.055, 0.02, 'b', 0.09], [-1.63, 0.86, 0.23, 0.99, 0.72, 1.035, 0.03, 'gr', 0.09],
          [-1.05, 0.865, 0.23, 0.98, 0.64, 1.36, 0.045, 'r', 0.09], [0.20, 0.865, 0.23, 0.95, 0.63, 1.36, 0.045, 'gf', 0.09],
          [0.90, 0.875, 0.23, 0.935, 0.72, 0.955, 0.04, 'b', 0.09], [1.555, 0.875, 0.23, 0.84, 0.70, 0.86, 0.03, 'b', 0.09],
          [2.03, 0.85, 0.25, 0.775, 0.66, 0.80, 0.015, 'b', 0.09], [2.10, 0.835, 0.26, 0.585, 0.72, 0.60, 0.012, 'b', 0.09],
          [2.15, 0.79, 0.28, 0.55, 0.68, 0.565, 0.008, 'b', 0.07]],
        eye: { x: -0.32, y: 1.2, style: 'closed' }, decalX: -0.68, decalY: 1.425, decalS: 0.5 },
      wheels: { style: 'std', spokes: 10, w: 0.2, seg: 32, segHi: 64, rim: [0.93, 0.93, 0.92], cap: [0.3, 0.3, 0.32], gap: 0.065,
        face: (h) => { const WT = [0.93, 0.93, 0.92], CP = [0.3, 0.3, 0.32];   // (five double spokes: each pair 0.26 rad apart)
          for (let k = 0; k < 5; k++) for (const e of [-1, 1]) h.spokeQ(k / 5 * Math.PI * 2 + 0.3 + e * 0.13, h.rr * 0.05, h.rr * 0.2, h.r1, WT, h.z0, h.top);
          h.capF(h.rr * 0.24, h.hi ? 8 : 6, CP, h.zd + 0.008, 0.016); } },
      regions: (std) => { const XD0 = 0.765, XD1 = -0.28, XD2 = -1.05, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.45, 1.0], y: [0.85, 1.16], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.3, 1.45], side: s });
        for (const s of 'LR') R.push({ part: 'door2' + s, x: [XD2, XD1], bands: ['side', 'window'], y: [0.3, 1.45], side: s });
        R.push({ part: 'bumperF', x: [1.555, 2.4], bands: ['tuck', 'side'], y: [-1, 0.585] }, { part: 'bumperF', x: [2.10, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.725], bands: ['tuck', 'side'], y: [-1, 0.595] }, { part: 'bumperR', x: [-2.4, -2.145], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [-2.145, -2.14], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.10], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });
        R.push({ part: 'body', x: [2.03, 2.10], bands: ['edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [-2.145, XD2], bands: ['tuck', 'side', 'window'], y: [-1, 1.4], side: s });
        R.push({ part: 'hood', x: [0.90, 2.03], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.63], bands: ['window', 'edge', 'crown'], top: true });
        return R; },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), LG = [0.78, 0.79, 0.8];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > 1.555 ? K.shade(S, 0.6) : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (at.x > 1.555) return S;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) { if (kind === 'gf') return at.x < 0.765 ? G : P; if (kind === 'r') return G; return P; }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: S, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        const XF = (y, z) => { const ya = L.topY(2.03, z), yb = L.topY(2.10, z); return 2.03 + (ya - y) / (ya - yb) * 0.07; };   // (the nose face leaning back 0.35 per metre)
        const leanQ = (pts, col, o, lift = 0.003) => face(pts.map(([z, y]) => [XF(y, z) + lift, y, z]), col, [1, 0.35, 0], o);
        // glasshouse: window frames, B pillar, rear quarter divider, painted A pillar, roof gutter beads, scuttle
        LD.band([[-1.05, 0], [0.765, 0], [0.765, 0.06], [-1.05, 0.06]], B, null, 0.009);
        LD.band([[-1.05, 0.915], [0.24, 0.915], [0.24, 0.975], [-1.05, 1.0]], B, null, 0.009);
        LD.band([[-0.33, 0], [-0.22, 0], [-0.22, 0.975], [-0.33, 0.975]], B, null, 0.009);
        LD.band([[-0.84, 0], [-0.81, 0], [-0.81, 0.975], [-0.84, 0.975]], B, null, 0.009);
        LD.band([[-1.05, 0], [-0.98, 0], [-0.98, 1], [-1.05, 1]], B, null, 0.009);
        LD.band([[0.22, 0.86], [0.645, 0.04], [0.765, 0.04], [0.765, 1], [0.20, 1]], P, null, 0.01);
        for (const sd of [-1, 1]) {
          const path = [-1.6, -1.05, 0.2, 0.88].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          if (K.hi) K.sweep([[0.016, -0.02], [0.021, 0.004], [0.012, 0.02], [-0.006, 0.024], [-0.018, 0.016]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.88, -0.69], [0.92, -0.71], [0.92, 0.71], [0.88, 0.69]], B, 0.006);
        // livery: white nose (the stripe colour) behind a straight slant edged in light grey, a white sill line
        K.deli('crte', () => {});
        LD.side([[-0.008, -0.3], [1.5549, -0.3], [1.5549, 1.3], [1.346, 1.3]], S, null, 0.006);   // (to the section at 1.555: the nose past it is white in the loft; a sliver over it would join the bumper)
        LD.side([[-0.022, -0.3], [-0.008, -0.3], [1.346, 1.3], [1.332, 1.3]], LG, null, 0.008);
        LD.band([[1.022, 0], [1.5549, 0], [1.5549, 1], [1.042, 1]], S, null, 0.006);
        LD.band([[1.008, 0], [1.022, 0], [1.042, 1], [1.028, 1]], LG, null, 0.008);
        LD.top([[1.042, -0.714], [1.555, -0.699], [1.555, 0.699], [1.042, 0.714]], S, 0.006);
        LD.top([[1.028, -0.715], [1.042, -0.715], [1.042, 0.715], [1.028, 0.715]], LG, 0.008);
        LD.side([[-0.955, 0.335], [0.53, 0.335], [0.544, 0.352], [-0.955, 0.352]], S, null, 0.006);
        for (const id of ['nalepke', 'soncni_pas', 'celjusti', 'streha']) K.deli(id, () => {});
        // shut lines
        for (const x of [0.765, -0.28]) LD.side([[x - 0.006, 0.36], [x + 0.006, 0.36], [x + 0.006, 0.92], [x - 0.006, 0.92]], D, null, 0.0075);
        LD.side([[-1.056, 0.66], [-1.044, 0.66], [-1.044, 0.92], [-1.056, 0.92]], D, null, 0.0075);
        if (K.hi) LD.side([[1.555, 0.579], [2.15, 0.579], [2.15, 0.591], [1.555, 0.591]], D, null, 0.0075);
        LD.side([[-2.2, 0.589], [-1.725, 0.589], [-1.725, 0.601], [-2.2, 0.601]], D, null, 0.0075);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.17, 0.87, sd * 0.868, 0.13, 0.026, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(-0.95, 0.87, sd * 0.868, 0.12, 0.026, B, { dir: fz(sd), host: sd < 0 ? 'door2L' : 'door2R' });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.5 + Math.cos(i * Math.PI / 3) * 0.045, 0.86 + Math.sin(i * Math.PI / 3) * 0.045, 0.863]), D, { host: 'body' }));
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.375, 0.44, sd * 0.862, sd * 0.884, A === K.arches[0] ? S : P, { part: 'body', y: A.y, n: K.hi ? 9 : 5, a1: A === K.arches[0] ? 2.77 : Math.PI - 0.16 });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          leanQ([[sd * 0.385, 0.656], [sd * 0.665, 0.656], [sd * 0.665, 0.748], [sd * 0.385, 0.703]], [0.05, 0.05, 0.055], { part: 'body' }, 0.0015);
          leanQ([[sd * 0.38, 0.652], [sd * 0.67, 0.652], [sd * 0.67, 0.752], [sd * 0.38, 0.70]], [0.08, 0.08, 0.09], { host: hz }, 0.003);
          leanQ([[sd * 0.40, 0.66], [sd * 0.53, 0.66], [sd * 0.53, 0.715], [sd * 0.40, 0.69]], [0.62, 0.64, 0.68], { host: hz }, 0.0045);
          K.headLamp(XF(0.695, sd * 0.59) + 0.004, 0.695, sd * 0.59, 0.04, { pts: Array.from({ length: K.hi ? 10 : 6 }, (_, i, a) => [Math.cos(i / (K.hi ? 10 : 6) * Math.PI * 2) * 0.04, Math.sin(i / (K.hi ? 10 : 6) * Math.PI * 2) * 0.04]), lean: 0.35, bulge: 0.008, ring: null, host: hz }); } });
        K.deli('maska', () => { leanQ([[-0.36, 0.733], [0.36, 0.733], [0.36, 0.767], [-0.36, 0.767]], B, { part: 'body' });
          for (const y of [0.744, 0.756]) leanQ([[-0.355, y - 0.002], [0.355, y - 0.002], [0.355, y + 0.002], [-0.355, y + 0.002]], D, { part: 'body' }, 0.005); });
        K.part('bumperF', () => { K.grille(2.152, 0.37, 0, 1.04, 0.12, { slats: 2 });
          for (const sd of [-1, 1]) { K.rect(2.154, 0.37, sd * 0.27, 0.05, 0.12, S);
            K.rect(2.153, 0.37, sd * 0.62, 0.17, 0.095, [0.05, 0.05, 0.055]); K.rect(2.155, 0.37, sd * 0.62, 0.15, 0.075, [1, 0.99, 0.9]); }
          K.rect(2.154, 0.50, 0, 0.34, 0.09, WH); });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { leanQ([[sd * 0.52, 0.624], [sd * 0.66, 0.624], [sd * 0.66, 0.646], [sd * 0.52, 0.646]], AMB, { part: 'body' });
          K.rect(1.62, 0.70, sd * 0.874, 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.08, 0.235, 0, 0.14, 0.05, 1.5, 0, B, null, true, { part: 'bumperF' }); K.box(-2.12, 0.28, 0, 0.14, 0.045, 1.5, 0, B, null, true, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {
          const ring = (x, h, w) => { const y = L.topY(x, 0); return [[x, y - 0.012, -w], [x, y + h * 0.72, -w + 0.012], [x, y + h, -w + 0.055], [x, y + h, w - 0.055], [x, y + h * 0.72, w - 0.012], [x, y - 0.012, w]]; };
          K.skin([ring(1.72, 0.05, 0.40), ...(K.hi ? [ring(1.69, 0.053, 0.398)] : []), ring(1.55, 0.045, 0.385), ring(1.25, 0.005, 0.36)], S, B, S);
          K.grille(1.722, L.topY(1.72, 0) + 0.024, 0, 0.66, 0.034, { slats: 3, col: B, slatCol: D }); }));
        K.deli('relijske_luci', () => {});
        for (const z of [-0.36, 0.2]) K.bar([0.885, L.topY(0.885, z - 0.24) + 0.012, z - 0.24], [0.835, L.topY(0.835, z + 0.24) + 0.012, z + 0.24], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.69, 1.0, sd * 0.93, { col: P, w: 0.11, h: 0.085, d: 0.14, crack: 1 }); });
        K.part('scoop', () => { const ring = (x, hw, h) => { const y0 = L.topY(x, 0) - 0.012; return [[x, y0, -hw], [x, y0 + h, -hw * 0.75], [x, y0 + h, hw * 0.75], [x, y0, hw]]; };
          K.deli('stresna_zajemalka', () => K.skin([ring(0.12, 0.15, 0.06), ring(-0.30, 0.11, 0.01)], P, D, P)); }, { noCrush: true });
        K.part('spoiler', () => K.deli('krilo', () => {
          K.wingPlank(-1.96, 1.21, -2.15, 1.25, 0.03, -0.72, 0.72, P);
          if (K.hi) K.wingPlank(-2.13, 1.255, -2.165, 1.285, 0.012, -0.72, 0.72, P);
          for (const sd of [-1, 1]) { K.endplate([[-1.86, 1.18], [-2.20, 1.18], [-2.20, 1.33]], sd * 0.725, 0.012, P);
            K.plate([[-1.97, 1.04, sd * 0.45], [-2.07, 1.04, sd * 0.45], [-2.08, 1.215, sd * 0.45], [-1.98, 1.215, sd * 0.45]], 0.014, D); }
          K.box(-2.12, 1.225, 0, 0.03, 0.022, 0.22, 0, D, null, false);
          K.rect(-2.1365, 1.236, 0, 0.2, 0.014, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-2.02, 1.045, -0.5], [-2.02, 1.045, 0.5]] });
        const FL = [0.9, 0.9, 0.88], flap = (x, y, z, w, h) => { K.rect(x + 0.006, y, z, w, h, FL, { dir: 'x' }); K.rect(x - 0.006, y, z, w, h, FL, { dir: '-x' }); };
        K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) { K.part(sd < 0 ? 'flapL' : 'flapR', () => flap(-1.79, 0.23, sd * 0.74, 0.24, 0.26), { noDent: true });
          K.part('body', () => flap(0.74, 0.23, sd * 0.74, 0.24, 0.26)); } });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'flapL' : 'flapR', [-1.79, 0.35, sd * 0.62], [-1.79, 0.35, sd * 0.86]);
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-2.126, 0.88, sd * 0.58, 0.30, 0.15, { host: tp });
          K.rect(-2.146, 0.88, sd * 0.58, 0.296, 0.146, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.146, 0.88, sd * 0.76, 0.06, 0.146, AMB, { dir: '-x', host: tp });
          K.rect(-2.146, 0.88, sd * 0.405, 0.05, 0.146, [0.86, 0.86, 0.84], { dir: '-x', host: tp });
          for (const y of [0.85, 0.91]) K.rect(-2.151, y, sd * 0.58, 0.30, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp }); } });
        K.part('trunk', () => { K.deli('prtljaznik', () => K.rect(-2.1445, 0.89, 0, 0.56, 0.05, D, { dir: '-x' })); K.deli('zaluzije', () => {}); });
        if (K.hi) K.box(-2.1487, 0.645, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' }); else K.rect(-2.149, 0.70, 0, 0.32, 0.11, WH, { dir: '-x', part: 'plate' });
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-2.2025, 0.47, sd * 0.6, 0.14, 0.035, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-2.17, 0.3, 0.48, 0.045, 0.22, { n: K.hi ? 8 : 6, part: 'body' }));
        K.deli('vlecne_kljuke', () => {});
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.85, 0);
          K.box(-0.85, y0 - 0.004, 0, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-0.85, y0 + 0.012, 0], [-1.12, y0 + 0.30, 0], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.14, -1.725, 0.78, 0.27], [0.785, 1.555, 0.6, 0.24], [1.555, 2.13, 0.76, 0.265]])   // (the floor between them: the underside, below)
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never crushed (sub-range 'dno' of the body). An
        //      engine across the nose and drive to all four wheels. From the nose: the guard plate, the sump with the gearbox on its left,
        //      the front cross-member with the lower arms, the transfer case at the tunnel's mouth, the cabin's pan between the sills with
        //      the drive tunnel (the prop shaft in it), the tank under the bench on the left, the exhaust on the right: the catalyst, the
        //      centre silencer, the pipe over the rear axle in its raised channel (its roof under the seat back), the differential, the half
        //      shafts and the links, the rear silencer across the car behind the axle (not under a garage exhaust: that one brings its own
        //      drum there, mounts.auspuh). Visoki: the coils, dampers and anti-roll bars (not under the garage's:
        //      vzmeti, amortizerji, stabilizatorji), the steering rack and its rods, the front half shafts, the rear subframe, the boots, the
        //      centre bearing, the hangers, the heat shields, the brake, fuel and hand-brake lines, the ribs, the tank's straps ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], DMP = [0.3, 0.3, 0.32], LIN = [0.13, 0.13, 0.14];
          const hi = K.hi, FT = K.fitted || {}, FX = K.arches[0].x, RX = K.arches[1].x, WZ = 0.6, FY = 0.236, TY = 0.32, TW = 0.12, RY = 0.425, BY = 0.27;   // (WZ: the wheel houses' inner walls; the floor's, the tunnel's, the axle channel's and the boot floor's heights; TW: the tunnel's half width)
          const DN = [0, -1, 0];
          const pan = (x0, y0, x1, y1, z0, z1, col) => face([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, DN);   // (a strip of the floor from x0 to x1, from z0 to z1, seen from below)
          const wall = (x, y0, y1, w, dir) => face([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], PAN, [dir, 0, 0]);   // (a step in the floor, across the car)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            face(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const rod = (a, b, r, col, n) => K.cyl(a, b, r, col, { n: hi ? n || 5 : 3, capA: null, capB: null });   // (a pipe or a link: its ends run into something)
          K.part('body', () => {
            for (const sd of [-1, 1]) { pan(-1, FY, 0.785, FY, sd * TW, sd * 0.84);   // the cabin's pan, each side of the tunnel
              face([[-1, FY, sd * TW], [0.785, FY, sd * TW], [0.785, TY, sd * TW], [-1, TY, sd * TW]], PAN, [0, 0, -sd]); }   // (the tunnel's walls)
            pan(-1, TY, 0.785, TY, -TW, TW, PAN2); wall(0.785, 0.24, TY, TW, -1);   // the tunnel's roof, its front end
            pan(-1.185, TY, -1, FY, -WZ, WZ); wall(-1.185, TY, RY, WZ, -1); pan(-1.725, RY, -1.185, RY, -WZ, WZ, PAN2); wall(-1.725, BY, RY, WZ, 1);   // the channel over the rear axle, its front slope under the bench
            tub(1.62, 1.95, 0, 0.32, 0.205, 0.262, 0.04, ALU2, ALU);   // the engine's guard plate, under the radiator
            tub(1.27, 1.5, -0.02, 0.17, 0.185, 0.24, 0.03, ALU2); tub(1.25, 1.48, -0.38, 0.13, 0.195, 0.24, 0.03, ALU);   // the sump, the gearbox on the engine's left end
            tub(FX - 0.13, FX - 0.04, 0, 0.5, 0.19, 0.24, 0.012, STL);   // the front cross-member
            tub(0.72, 0.95, 0.02, 0.07, 0.19, 0.3, 0.02, ALU2, ALU);   // the transfer case, into the tunnel's mouth
            tub(-0.96, -0.52, -0.38, 0.2, 0.165, FY, 0.03, LIN, [0.16, 0.16, 0.17]);   // the fuel tank under the bench, left of the tunnel
            rod([0.74, 0.255, 0.02], [RX + 0.2, 0.295, 0], 0.032, STL);   // the prop shaft
            K.cyl([RX, 0.31, -0.11], [RX, 0.31, 0.11], 0.1, ALU2, { n: hi ? 8 : 6 }); rod([RX + 0.22, 0.297, 0], [RX + 0.07, 0.31, 0], 0.048, ALU2);   // the differential, its nose
            for (const sd of [-1, 1]) {
              rod([RX, 0.31, sd * 0.11], [RX, 0.32, sd * 0.67], 0.021, STL);   // the rear half shafts
              if (hi) { rod([RX + 0.13, 0.262, sd * 0.2], [RX + 0.05, 0.282, sd * 0.665], 0.017, STL, 4); rod([RX - 0.15, 0.262, sd * 0.2], [RX - 0.05, 0.282, sd * 0.665], 0.017, STL, 4);   // the rear links, two across and one along
                rod([-1.01, 0.222, sd * 0.55], [RX + 0.05, 0.285, sd * 0.655], 0.016, STL, 4); rod([FX - 0.085, 0.215, sd * 0.46], [FX, 0.27, sd * 0.665], 0.022, STL, 4); rod([0.86, 0.225, sd * 0.5], [FX - 0.02, 0.265, sd * 0.655], 0.017, STL, 4); }   // the front lower arms, two legs each
              else { face([[RX + 0.15, 0.275, sd * 0.2], [RX + 0.11, 0.275, sd * 0.2], [RX + 0.03, 0.29, sd * 0.665], [RX + 0.07, 0.29, sd * 0.665]], STL, DN);
                face([[FX - 0.11, 0.215, sd * 0.46], [FX - 0.06, 0.215, sd * 0.46], [FX + 0.02, 0.265, sd * 0.665], [FX - 0.03, 0.265, sd * 0.665]], STL, DN); }
            }
            // the exhaust, right of the tunnel: from behind the cross-member through the catalyst and the centre silencer, over the half shaft, to the rear silencer
            rod([1.03, 0.19, 0.2], [0.55, 0.195, 0.26], 0.026, EXH); K.cyl([0.55, 0.195, 0.26], [0.27, 0.2, 0.27], 0.048, ALU2, { n: hi ? 8 : 4 });
            rod([0.27, 0.2, 0.27], [-0.25, 0.2, 0.3], 0.026, EXH); K.cyl([-0.25, 0.195, 0.3], [-0.68, 0.195, 0.3], 0.06, EXH, { n: hi ? 8 : 4 });
            for (const [a, b] of [[[-0.68, 0.2, 0.3], [-1.08, 0.215, 0.33]], [[-1.08, 0.215, 0.33], [RX, 0.385, 0.42]], [[RX, 0.385, 0.42], [-1.73, 0.225, 0.42]], [[-1.73, 0.225, 0.42], [-1.88, 0.225, 0.42]]]) rod(a, b, 0.026, EXH);
            if (hi) {
              for (const sd of [-1, 1]) {
                // the coils and the dampers: the front struts between the wheel house's wall and the tyre, the rear ones on the links under the channel
                if (!FT.vzmeti) { K.cyl([FX, 0.34, sd * 0.655], [FX, 0.6, sd * 0.655], 0.024, STL, { n: 5, capA: null, capB: null }); K.cyl([RX + 0.06, 0.29, sd * 0.52], [RX + 0.06, RY, sd * 0.52], 0.045, STL, { n: 5, capA: null, capB: null }); }
                if (!FT.amortizerji) { K.cyl([FX, 0.275, sd * 0.655], [FX, 0.62, sd * 0.655], 0.016, DMP, { n: 4, capB: null }); K.cyl([RX - 0.1, 0.29, sd * 0.56], [RX - 0.1, RY, sd * 0.56], 0.022, DMP, { n: 4, capB: null }); }
                if (!FT.stabilizatorji) { rod([0.9, 0.23, sd * 0.57], [FX - 0.03, 0.275, sd * 0.655], 0.01, STL, 3); rod([RX - 0.22, 0.35, sd * 0.56], [RX - 0.03, 0.33, sd * 0.655], 0.01, STL, 3); }   // the anti-roll bars' arms to the wheels
                rod([FX + 0.02, 0.262, sd * 0.595], [FX, 0.32, sd * 0.67], 0.02, STL); K.cyl([FX + 0.02, 0.25, sd * 0.585], [FX + 0.01, 0.29, sd * 0.64], 0.04, RUB, { n: 5, capA: null, capB: null, r2: 0.022 });   // the front half shafts' ends, their boots
                K.cyl([FX - 0.17, 0.232, sd * 0.3], [FX - 0.17, 0.234, sd * 0.4], 0.024, RUB, { n: 5, capA: null, capB: null, r2: 0.012 }); rod([FX - 0.17, 0.234, sd * 0.4], [FX - 0.1, 0.285, sd * 0.655], 0.009, STL, 3);   // the steering rack's boots, the track rods
                K.cyl([RX, 0.312, sd * 0.12], [RX, 0.314, sd * 0.21], 0.048, RUB, { n: 5, capA: null, capB: null, r2: 0.025 }); K.cyl([RX, 0.318, sd * 0.58], [RX, 0.32, sd * 0.665], 0.025, RUB, { n: 5, capA: null, capB: null, r2: 0.046 });   // the rear shafts' boots
                rod([-1.03, 0.232, -0.16], [-1.03, 0.232, sd * 0.57], 0.005, CU, 3); rod([-1.03, 0.232, sd * 0.57], [RX + 0.02, 0.35, sd * 0.665], 0.005, RUB, 3);   // the brake lines to the rear wheels, their hoses
                rod([0.83, 0.23, -0.16], [0.83, 0.23, sd * 0.57], 0.005, CU, 3); rod([0.83, 0.23, sd * 0.57], [FX - 0.05, 0.34, sd * 0.665], 0.005, RUB, 3);   // to the front ones
                rod([-0.5, 0.3, sd * 0.06], [-1.02, 0.24, sd * 0.2], 0.004, LIN, 3); rod([-1.02, 0.24, sd * 0.2], [RX + 0.07, 0.335, sd * 0.64], 0.004, LIN, 3);   // the hand brake's cables out of the tunnel
                pan(-0.45, FY - 0.005, 0.68, FY - 0.005, sd * 0.68 - 0.025, sd * 0.68 + 0.025, PAN2);   // the floor's pressed ribs
              }
              if (!FT.stabilizatorji) { K.bar([0.9, 0.23, -0.57], [0.9, 0.23, 0.57], 0.011, STL, { n: 5 }); K.bar([RX - 0.22, 0.35, -0.56], [RX - 0.22, 0.35, 0.56], 0.011, STL, { n: 5 }); }   // the anti-roll bars
              rod([FX - 0.17, 0.232, -0.3], [FX - 0.17, 0.232, 0.3], 0.017, ALU2);   // the steering rack
              for (const x of [RX + 0.1, RX - 0.17]) tub(x - 0.025, x + 0.025, 0, 0.42, 0.355, RY, 0.01, STL);   // the rear subframe's two cross tubes, over the differential
              K.box(-0.18, 0.222, 0.01, 0.06, 0.05, 0.15, 0, STL);   // the prop shaft's centre bearing
              for (const [x, y, z] of [[0.12, 0.2, 0.28], [-0.46, 0.2, 0.3]]) rod([x, y, z], [x, FY, z + 0.02], 0.012, RUB, 3);   // the exhaust's hangers
              pan(-0.72, FY - 0.004, -0.2, FY - 0.004, 0.19, 0.42, ALU); pan(0.2, FY - 0.004, 0.62, FY - 0.004, 0.17, 0.36, ALU);   // the heat shields over the centre silencer and the catalyst
              rod([-1.03, 0.232, -0.16], [0.83, 0.232, -0.16], 0.005, CU, 3); rod([-0.52, 0.226, -0.2], [0.83, 0.226, -0.2], 0.006, LIN, 3);   // the brake line and the fuel line along the floor
              for (const x of [-0.86, -0.62]) pan(x - 0.013, 0.162, x + 0.013, 0.162, -0.58, -0.18, STL);   // the tank's straps
              K.box(1.78, 0.199, 0, 0.14, 0.007, 0.18, 0, ALU, null, false); K.cyl([1.31, 0.186, -0.1], [1.31, 0.178, -0.1], 0.014, STL, { n: 6, capA: null });   // the guard's service plate, the sump's plug
            }
          }, { sub: 'dno', noCrush: true });
          if (!FT.auspuh) K.part('body', () => {
            K.cyl([-1.89, 0.215, 0.53], [-1.89, 0.215, -0.12], 0.058, EXH, { n: hi ? 10 : 6 });   // the rear silencer across the car, the pipe up to the tip
            rod([-1.9, 0.23, 0.48], [-1.97, 0.297, 0.48], 0.028, EXH);
            for (const z of hi ? [0.3, -0.06] : [-0.06]) rod([-1.89, 0.23, z], [-1.89 + 0.08, BY, z], 0.012, RUB, 3);   // its hangers up to the boot's floor
            if (hi) { pan(-1.99, BY - 0.004, -1.78, BY - 0.004, -0.16, 0.56, ALU); K.cyl([-1.92, BY, -0.45], [-1.92, 0.215, -0.45], 0.19, PAN2, { n: 10, r2: 0.17, capA: null }); }   // (Visoki: the heat shield; left of it the spare wheel's well: a garage exhaust's second drum would run through it)
          }, { sub: 'dno', noCrush: true }); }
        K.hinge('hood', [0.93, 0.95, -0.6], [0.93, 0.95, 0.6]);
        K.hinge('trunk', [-1.64, 1.03, -0.55], [-1.64, 1.03, 0.55]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.755, 0.4, sd * 0.86], [0.755, 0.85, sd * 0.86]);
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.17, 0.861, sd * 0.875, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) K.box(-0.95, 0.861, sd * 0.875, 0.10, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'door2L' : 'door2R' });
          for (const sd of [-1, 1]) LD.top([[0.93, sd * 0.665], [2.0, sd * 0.645], [2.0, sd * 0.652], [0.93, sd * 0.672]], D, 0.0075);
          LD.side([[-1.05, 0.36], [0.765, 0.36], [0.765, 0.366], [-1.05, 0.366]], D, null, 0.0075);
          K.rect(-2.1475, 0.618, 0, 0.57, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const sd of [-1, 1]) K.rect(-2.1475, 0.83, sd * 0.285, 0.006, 0.42, D, { dir: '-x', part: 'body' });
          for (const sd of [-1, 1]) LD.top([[-2.14, sd * 0.738], [-1.64, sd * 0.708], [-1.64, sd * 0.714], [-2.14, sd * 0.744]], D, 0.0075);
          for (const sd of [-1, 1]) { const y = L.topY(1.95, sd * 0.5); K.cyl([1.95, y - 0.002, sd * 0.5], [1.95, y + 0.008, sd * 0.5], 0.014, D, { n: 6, host: 'hood' }); }
          for (const [x, y, dir, host, w, h] of [[2.154, 0.50, 1, 'bumperF', 0.34, 0.09], [-2.1517, 0.70, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.30, 1.11, -0.36, { inner: true, r: 0.12, lean: 0.25, hands: [0.32, 0.98, 0.15], feet: [0.7, 0.35, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // cabin: the dashboard and its dials, the wheel, the buckets, the rear bench, the hydraulic hand brake, the four door cards (each with its handle)
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.22, 0.26, 0.44], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.65, 0.265, 0.78], [0.78, 0.265, 0.78], [0.78, 0.265, -0.78], [-1.65, 0.265, -0.78]], CARP, IN);
          K.box(0.05, 0.265, 0, 1.1, 0.12, 0.26, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.9, 0.91], [0.66, 0.875], [0.55, 0.85], [0.51, 0.77], [0.54, 0.63], [0.72, 0.59], [0.88, 0.65]].map(([x, y]) => [x, y, z]);
          K.skin([-0.78, -0.14, 0.14, 0.78].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.36;
          K.box(0.6, 0.865, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            K.discX(0.518, 0.82, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.516, 0.82, z, r, 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.5145, 0.82 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.5145, 0.82 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.5145, 0.82 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.5145, 0.82 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.514, 0.816, z - 0.003], [0.514, 0.824, z + 0.003], [0.514, 0.856, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.54, 0.63, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.508, 0.775, dz - 0.05], [0.508, 0.775, dz + 0.05], [0.508, 0.82, dz + 0.05], [0.508, 0.82, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.792, 0.806]) face([[0.506, y, dz - 0.048], [0.506, y, dz + 0.048], [0.506, y + 0.004, dz + 0.048], [0.506, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.508, 0.70, -0.1], [0.508, 0.70, 0.1], [0.508, 0.75, 0.1], [0.508, 0.75, -0.1]], BLK, BK, IN);
          face([[0.506, 0.717, -0.06], [0.506, 0.717, 0.03], [0.506, 0.735, 0.03], [0.506, 0.735, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.507, 0.726, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.51, 0.66, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.517, 0.81, sd * 0.66, 0.04, 6, PL3, -1, IN); K.discX(0.515, 0.81, sd * 0.66, 0.03, 6, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.528, 0.67, 0.17], [0.528, 0.67, 0.50], [0.518, 0.75, 0.50], [0.518, 0.75, 0.17]], PL2, BK, IN);
          face([[0.52, 0.73, 0.30], [0.52, 0.73, 0.37], [0.519, 0.738, 0.37], [0.519, 0.738, 0.30]], BLK, BK, IN);
          { const C = [0.37, 0.98, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.57, 0.84, DZ], 0.028, PL, inn({ n: 6, capA: null, capB: null })); }   // (the column's ends: in the hub, in the dash)
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.25;
            K.box(x0, 0.37, z, 0.46, 0.13, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) { const xa = x0 - 0.23, xb = x0 + 0.22, A = [0.50, z + s2 * 0.15], T = [0.555, z + s2 * 0.2], B = [0.50, z + s2 * 0.21], p = (x, q) => [x, q[0], q[1]];   // (the cushion's side bolsters: a wedge on each edge)
              face([p(xa, A), p(xb, A), p(xb, T), p(xa, T)], SEAT2, [0, 0.6, -s2], IN); face([p(xa, T), p(xb, T), p(xb, B), p(xa, B)], SEAT2, [0, 0.3, s2], IN);
              face([p(xb, A), p(xb, B), p(xb, T)], SEAT2, [1, 0, 0], IN); face([p(xa, A), p(xa, B), p(xa, T)], SEAT2, BK, IN); }
            K.plate([[x0 - 0.25, 0.52, z - 0.18], [x0 - 0.25, 0.52, z + 0.18], [x0 - 0.38, 1.10, z + 0.162], [x0 - 0.38, 1.10, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.55, z + s2 * 0.2], [x0 - 0.3, 0.57, z + s2 * 0.2], [x0 - 0.4, 1.0, z + s2 * 0.19], [x0 - 0.32, 1.0, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.02, z - 0.11], [x0 - 0.37, 1.02, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.05, z + sd * 0.17], [x0 + 0.08, 0.55, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.95, 0.33, 0, 0.45, 0.15, 1.2, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.17, 0.48, -0.6], [-1.17, 0.48, 0.6], [-1.28, 1.0, 0.59], [-1.28, 1.0, -0.59]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.27, 0.97, sd * 0.32 - 0.09], [-1.27, 0.97, sd * 0.32 + 0.09], [-1.29, 1.06, sd * 0.32 + 0.085], [-1.29, 1.06, sd * 0.32 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.30, 0.98, 0.7], [-1.30, 0.98, -0.7], [-1.62, 0.98, -0.68], [-1.62, 0.98, 0.68]], PL, IN);
          K.box(0.2, 0.37, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.22, 0.47, 0], [0.22, 0.51, 0], 0.045, PL, inn({ n: 5, r2: 0.02, capA: null }));
          K.bar([0.22, 0.49, 0], [0.19, 0.65, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.188, 0.645, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.05, 0.37, -0.1, 0.08, 0.06, 0.05, 0, PL, PL, true, IN);   // (a hydraulic hand brake)
          K.bar([-0.05, 0.43, -0.1], [-0.11, 0.76, -0.1], 0.011, PL3, inn());
          K.cyl([-0.105, 0.73, -0.1], [-0.117, 0.8, -0.1], 0.016, BLK, inn({ n: 6 }));
          for (const dz of [-0.1, 0, 0.1]) face([[0.70, 0.35, DZ + dz - 0.03], [0.70, 0.35, DZ + dz + 0.03], [0.72, 0.43, DZ + dz + 0.03], [0.72, 0.43, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.80, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.24, 0.72, z, 0.9, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.19, 0.74, z - sd * 0.002, 0.68, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.16, 0.64, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.49, 0.80, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.46, 0.46, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.11, 0.74, z - sd * 0.004], [-0.06, 0.70, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); }
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'door2L' : 'door2R', z = sd * 0.80, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(-0.65, 0.74, z, 0.6, 0.26, PL, Object.assign({ dir }, oo));
            K.rect(-0.66, 0.75, z - sd * 0.002, 0.46, 0.1, SEAT, Object.assign({ dir }, oo));
            K.box(-0.66, 0.65, z - sd * 0.03, 0.36, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(-0.42, 0.81, z - sd * 0.003, 0.08, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.bar([-0.88, 0.75, z - sd * 0.004], [-0.83, 0.71, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        // the roll cage's main hoop and rear stays, inside the posts
        for (const sd of [-1, 1]) {
          K.bar([-0.275, 0.95, sd * 0.80], [-0.275, 1.32, sd * 0.58], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.5, 1.0, sd * 0.76], [-1.1, 1.32, sd * 0.58], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        // ---- the engine bay (KOLIBRI's level, this car's own engine): the 2.0 turbo inline four across the nose. Its block and head, the
        //      twin cam covers with the plugs' valley between them, the timing cover on its right end; the inlet plenum behind it with four
        //      runners down to the head, the four exhaust pipes ahead of it into one collector, the turbo on that, the charge pipe over the
        //      covers to the plenum, the down pipe back under the engine; the gearbox on its left end, the propeller shaft to the rear axle;
        //      the bulkhead with the brake servo, the master cylinder and its reservoir; the radiator with its fan and hoses behind the
        //      support, the coolant's and the washer's bottles beside it. The garage's hidden parts keep their places (mounts: K.deli,
        //      js/deli/skriti.js): nothing of the bay in the room of an air filter, a battery, a turbo or a chip ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (d) => Object.assign({ dir: d }, o), CY = [-0.18, -0.04, 0.10, 0.24], T = K.hi ? 6 : 4, N = K.hi ? 8 : 6, Q = K.hi ? 4 : 3;   // (CY: the four cylinders across the car; T, N, Q: the sides of a pipe, a drum, a cylinder's own pipes)
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], FE = [0.3, 0.31, 0.33], HO = [0.1, 0.1, 0.11], HO2 = [0.2, 0.2, 0.22], EX = [0.44, 0.32, 0.24], CAM = [0.6, 0.12, 0.1], YE = [0.9, 0.75, 0.1], TK = [0.86, 0.86, 0.8];
          K.box(1.48, 0.30, 0.03, 0.28, 0.24, 0.6, 0, FE, null, true, o);   // (the block, the head, the cam covers, the plugs' valley, the timing cover, the ignition coil on the left end)
          K.box(1.48, 0.54, 0.03, 0.31, 0.08, 0.62, 0, AL2, AL, true, o);
          for (const x of [1.405, 1.555]) K.box(x, 0.62, 0.03, 0.105, 0.065, 0.58, 0, CAM, [0.68, 0.15, 0.12], true, o);
          K.rect(1.48, 0.632, 0.03, 0.045, 0.56, HO, od('y'));
          K.box(1.48, 0.36, 0.355, 0.26, 0.30, 0.035, 0, HO, HO2, true, o); K.box(1.375, 0.62, -0.285, 0.11, 0.06, 0.05, 0, HO, HO2, true, o);
          K.cyl([1.17, 0.655, -0.25], [1.17, 0.655, 0.31], 0.05, AL, ob(6, { capA: AL2, capB: AL2 }));   // (the plenum, its runners; the exhaust pipes into the collector)
          for (const z of CY) { K.bar([1.2, 0.65, z], [1.335, 0.58, z], 0.024, AL, ob(Q)); K.bar([1.63, 0.575, z], [1.70, 0.44, 0.2 + (z - 0.03) * 0.25], 0.02, EX, ob(Q)); }
          K.box(1.72, 0.395, 0.21, 0.09, 0.07, 0.28, 0, EX, null, true, o);
          K.bar([1.71, 0.41, 0.2], [1.66, 0.27, 0.2], 0.03, EX, ob(4)); K.bar([1.68, 0.27, 0.2], [0.94, 0.27, 0.2], 0.03, EX, ob(4));   // (the down pipe)
          K.bar([1.62, 0.715, 0.005], [1.18, 0.70, -0.06], 0.03, AL, ob(T));   // (the charge pipe over the covers)
          K.deli('turbo', () => { K.cyl([1.75, 0.53, 0.13], [1.75, 0.53, 0.2], 0.07, AL, ob(N, { capA: AL2, capB: null }));   // (the compressor's and the turbine's housings, the pipe up to the charge pipe)
            K.cyl([1.75, 0.53, 0.2], [1.75, 0.53, 0.27], 0.062, EX, ob(N, { capA: null, capB: [0.3, 0.22, 0.17] }));
            K.bar([1.75, 0.55, 0.14], [1.61, 0.70, 0.005], 0.028, AL, ob(T));
            if (K.hi) { K.cyl([1.75, 0.53, 0.12], [1.75, 0.53, 0.13], 0.035, HO2, ob(6, { capA: [0.04, 0.04, 0.045], capB: null })); K.bar([1.80, 0.56, 0.24], [1.84, 0.50, 0.15], 0.014, YE, ob(4)); } });   // (Visoki: the inlet's mouth, the wastegate's can)
          K.cyl([1.48, 0.41, -0.27], [1.45, 0.40, -0.58], 0.13, AL2, ob(N, { r2: 0.085, capA: null, capB: AL }));   // (the gearbox, the bracket on it for the air filter, the propeller shaft)
          K.box(1.35, 0.47, -0.42, 0.12, 0.08, 0.1, 0, HO2, null, true, o);
          K.bar([1.36, 0.31, 0.02], [0.93, 0.31, 0.02], 0.035, FE, ob(4));
          K.deli('filter_zraka', () => { K.cyl([1.35, 0.55, -0.42], [1.35, 0.69, -0.42], 0.085, HO, ob(N, { capA: null, capB: AL }));   // (the air filter's drum, its duct round the head's end to the turbo's inlet)
            K.bar([1.41, 0.63, -0.40], [1.66, 0.62, -0.24], 0.032, HO2, ob(4)); K.bar([1.66, 0.62, -0.24], [1.75, 0.53, 0.12], 0.032, HO2, ob(4)); });
          K.deli('akumulator', () => { K.box(1.1, 0.45, 0.52, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);   // (the battery, its terminals and leads)
            if (K.hi) for (const [x, c] of [[1.04, [0.7, 0.12, 0.1]], [1.16, AL]]) K.box(x, 0.62, 0.52, 0.03, 0.018, 0.03, 0, c, null, true, o);
            K.bar([1.04, 0.63, 0.52], [0.99, 0.70, 0.44], 0.009, [0.7, 0.12, 0.1], ob(3)); K.bar([1.16, 0.63, 0.52], [1.36, 0.50, 0.33], 0.009, HO, ob(3)); });
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.17, 0.52, sd * 0.64, 0.11, 0.32, 0.11, 0, HO2, [0.5, 0.5, 0.53], true, o);   // (the strut towers)
          K.rect(0.93, 0.57, 0, 1.44, 0.62, K.shade(P, 0.55), od('x'));   // (the bulkhead; the brake servo, the master cylinder, the fluid's reservoir)
          K.cyl([0.93, 0.66, -0.36], [1.02, 0.66, -0.36], 0.1, HO, ob(8, { capA: null, capB: [0.22, 0.22, 0.24] }));
          K.bar([1.02, 0.655, -0.36], [1.12, 0.655, -0.36], 0.02, AL, ob(4));
          K.box(1.07, 0.675, -0.36, 0.08, 0.07, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o);
          K.rect(1.99, 0.42, 0, 1.5, 0.3, K.shade(P, 0.5), od('-x'));   // (the support's back, the radiator's core on it, a fan, the top and the bottom hose, the two bottles)
          K.box(1.96, 0.30, 0, 0.05, 0.40, 0.96, 0, [0.42, 0.44, 0.47], HO2, true, o);
          K.discX(1.932, 0.50, -0.2, 0.17, 8, HO, -1, o);
          K.bar([1.94, 0.67, 0.45], [1.56, 0.63, 0.345], 0.024, HO, ob(4)); K.bar([1.94, 0.36, -0.34], [1.61, 0.38, -0.2], 0.024, HO, ob(4));
          K.box(1.83, 0.49, 0.60, 0.13, 0.17, 0.13, 0, TK, [0.74, 0.74, 0.68], true, o); K.box(1.83, 0.42, -0.60, 0.13, 0.22, 0.13, 0, [0.8, 0.84, 0.88], [0.74, 0.78, 0.84], true, o);
          if (K.hi) for (const [z, y, c] of [[0.60, 0.66, HO], [-0.60, 0.64, [0.2, 0.35, 0.7]]]) K.box(1.83, y, z, 0.05, 0.02, 0.05, 0, c, null, true, o);
          if (K.hi) {   // (Visoki: the brace across the towers; the covers' ribs, the oil's cap, the plugs' leads to the coil, the dipstick; the fuel rail, the throttle; the pulleys, the belt, the alternator; the fuse box, the bulkhead's loom and the brake line; a second fan, the radiator's cap; the drive shafts)
            K.bar([1.17, 0.852, -0.62], [1.17, 0.852, 0.62], 0.013, AL, ob(4));
            for (const sd of [-1, 1]) K.bar([1.45, 0.36, sd < 0 ? -0.5 : 0.3], [1.3, 0.32, sd * 0.68], 0.018, FE, ob(4));
            for (const x of [1.38, 1.43, 1.53, 1.58]) K.rect(x, 0.6865, 0.03, 0.012, 0.5, [0.8, 0.26, 0.2], od('y'));
            K.cyl([1.555, 0.685, 0.25], [1.555, 0.707, 0.25], 0.028, YE, ob(6, { capA: null }));
            CY.forEach((z, i) => { K.bar([1.48, 0.632, z], [1.40 + i * 0.008, 0.672, -0.27], 0.006, [0.12, 0.22, 0.52], ob(3)); });
            K.bar([1.285, 0.67, -0.22], [1.285, 0.67, 0.28], 0.011, AL, ob(4));
            K.bar([1.63, 0.47, -0.1], [1.65, 0.68, -0.11], 0.005, AL, ob(3)); K.box(1.65, 0.68, -0.11, 0.022, 0.016, 0.022, 0, YE, null, true, o);
            K.cyl([1.17, 0.655, 0.31], [1.17, 0.655, 0.34], 0.034, HO2, ob(6, { capA: null }));
            for (const [x, y, r] of [[1.48, 0.35, 0.065], [1.36, 0.47, 0.035], [1.57, 0.51, 0.045]]) K.cyl([x, y, 0.372], [x, y, 0.40], r, HO2, ob(6, { capA: null, capB: AL2 }));
            for (const [q, w] of [[[1.42, 0.33], [1.33, 0.48]], [[1.54, 0.33], [1.615, 0.51]], [[1.365, 0.505], [1.565, 0.555]]]) K.bar([q[0], q[1], 0.388], [w[0], w[1], 0.388], 0.007, HO, ob(3));
            K.cyl([1.36, 0.47, 0.25], [1.36, 0.47, 0.372], 0.055, AL, ob(6, { capA: null, capB: AL2 }));
            K.box(0.985, 0.68, 0.41, 0.10, 0.07, 0.15, 0, HO, HO2, true, o);
            K.bar([0.945, 0.80, -0.45], [0.945, 0.80, 0.5], 0.012, HO, ob(3)); K.bar([0.985, 0.74, 0.41], [0.945, 0.80, 0.36], 0.01, HO, ob(3)); K.bar([1.18, 0.60, 0.30], [0.95, 0.80, 0.30], 0.01, HO, ob(3));
            K.bar([1.09, 0.64, -0.37], [1.09, 0.56, -0.60], 0.006, AL, ob(3));
            K.discX(1.932, 0.50, 0.2, 0.17, 8, HO, -1, o); for (const z of [-0.2, 0.2]) K.discX(1.93, 0.50, z, 0.05, 6, HO2, -1, o);
            K.cyl([1.96, 0.70, 0.3], [1.96, 0.72, 0.3], 0.026, AL, ob(6, { capA: null, capB: AL2 }));
          } }
        // front structure behind the bumper: the slam panel, the radiator, the crash bars, the inner arches
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(2.0, 0.42, 0, 1.5, 0.3, K.shade(P, 0.62), od('x'));
          K.box(2.04, 0.30, 0, 0.05, 0.36, 0.9, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.37, 0.45, 0.53, 0.61]) K.rect(2.0665, y, 0, 0.86, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.026, 0.425, sd * 0.72, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.7775, 0.415, sd * 0.76, 0.445, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(2.01, 0.42, sd * 0.45, 0.14, 0.09, ST, od('y')); }
          K.rect(2.025, 0.275, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.11, 0.32, 0, 0.05, 0.1, 1.5, 0, ST, null, true, o);
          K.rect(-2.06, 0.42, 0, 1.5, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-2.17, 0.32, 0, 0.05, 0.1, 1.5, 0, ST, null, true, o); }
        // the dash's top lining under the windscreen
        { const A = [0.88, 0.99, 0], E = [0.65, 0.885, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.88, 0.99, sd * 0.3], C = [0.87, 0.955, sd * 0.70], D = [0.65, 0.885, sd * 0.72], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
