/* Vehicle 'zlatica' — ZLATICA 90: a boxy five-door rally hatchback for gravel (group A, the end of the 80s and the start of the 90s). Its own
   features: 1) four round head lamps, the outer ones larger in frames in paint, 2) a low grille slot under them (not between them), 3) two
   slanted vents by the bonnet's rear edge, 4) a spoiler in paint with two side plates over the tailgate, 5) boxy flat-topped flares and
   8-spoke rims; the livery an orange and a light grey stripe along the sill and a narrow orange stripe by each side of the bonnet.
   L 3.90 W 1.77 H 1.365, wheelbase 2.48, overhangs F 0.80 R 0.62 (m). The shortest and the most nimble of the rally cars, the slowest
   on the straight. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of each side's two round lamps (a hull round the big outer one and the small inner one; u out from
  // the car's middle, v up; metres round z 0.43, y 0.70): every option takes this outline
  const HULL = [], R1 = 0.085, R2 = 0.065, CU = 0.13, PH = Math.asin((R1 - R2) / (2 * CU));
  for (let i = 0; i <= 3; i++) { const a = -(Math.PI / 2 + PH) + (Math.PI + 2 * PH) * i / 3; HULL.push([CU + Math.cos(a) * R1, Math.sin(a) * R1]); }
  for (let i = 0; i <= 3; i++) { const a = (Math.PI / 2 + PH) + (Math.PI - 2 * PH) * i / 3; HULL.push([-CU + Math.cos(a) * R2, Math.sin(a) * R2]); }

  VEHICLE_DEFS.push({
    id: 'zlatica', name: 'ZLATICA 90', cat: 'reli', ord: 4, drive: 'AWD',
    desc: 'Oglat relijski hečbek s petimi vrati za makadam: kratek, okreten, turbo štirivaljnik.',
    // a 2.0-litre turbo four on a restrictor (the class: about 210-225 kW, 1200-1250 kg); the game's scale puts it at 275 kW (as the other
    // rally cars: Stanje in docs/reli-avti.md); short gears, the shortest wheelbase: quick to turn in, the lowest top speed of the class
    phys: { mass: 1200, a: 1.15, b: 1.33, kI: 1.04, kw: 275, redline: 7000, idle: 1000, gears: [3.1, 2.05, 1.5, 1.13, 0.87], final: 4.0, rw: 0.31, cDrag: 0.45, len: 3.9, wid: 1.77, steerMax: 0.68,
      tracK: 1.1, brakeK: 1.0, spinK: 0.35, loose: 1.07, landV: 13, landK: 0.7, roof0: 0.5 },
    arc: { amax: 1.80, kv: 2.05, rmin: 3.8 },
    csp: { bx: 0.14, coast: -0.08, thr: -0.02, liftP: 0, pwr: 0.03, out: 0.95, turn: 1.1, w: 1 },
    stats: { power: 7, grip: 8, weight: 7, drift: 5 },
    price: 500000, pk: 'open', field: ['zlatica'],
    snd: { kind: 'i4', hz: 1.05, turbo: 0.86, loud: 1.1 },
    expect: { t100: [2.4, 3.1], vmax: [215, 240], latG: [2.25, 2.45], d100: [21.5, 25] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate',
      wiperFront: 'windscreen wipers', wiperRear: 'rear wiper', aerial: 'aerial', flapL: 'left mudflap', flapR: 'right mudflap' },
    parts: { set: 'race', ht: 1.37, y0: 0.18,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: -0.6, y: 0.70 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: 0.6, y: 0.70 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.97, lz: -0.81, y: 0.76, on: 'quarterL' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.97, lz: 0.81, y: 0.76, on: 'quarterR' },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, y: 0.68, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.43, lz: -0.05, y: 0.99 },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.98, lz: 0.2, f: 0.66, on: 'trunk' },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.41, lz: 0.51, f: 1.0 },
        flapL: { z: 2, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.88, lz: -0.86, f: 0.03 },
        flapR: { z: 3, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.88, lz: 0.86, f: 0.03 },
      },
      over: { hood: { lx: 0.72, y: 0.93 }, trunk: { lx: -0.95, y: 1.0 }, fenderL: { lx: 0.68, lz: -0.95, y: 0.62 }, fenderR: { lx: 0.68, lz: 0.95, y: 0.62 },
        quarterL: { lx: -0.7, lz: -0.95, y: 0.75, h: 0.12 }, quarterR: { lx: -0.7, lz: 0.95, y: 0.75, h: 0.12 }, doorL: { lz: -0.94, y: 0.68 }, doorR: { lz: 0.94, y: 0.68 },
        mirrorL: { lx: 0.36, lz: -0.98, y: 0.97 }, mirrorR: { lx: 0.36, lz: 0.98, y: 0.97 }, wing: { lx: -0.93, y: 1.36, h: 0.07 } },
    },
    // the garage's mounts (docs/deli.md): where each element sits on this body
    mounts: {
      krilo: { x: -1.78, w: 0.62, part: 'wing' },
      zarometi: { x: 1.917, y0: 0.70, lean: 0.092, zc: 0.43, yc: 0.70, s: 0.45, hosts: ['headL', 'headR'], shape: HULL, bulge: 0.01, ringW: 0.005, depth: 0.03, socket: 'host' },
      platisca: {},
      aero: { xf: 1.95, xr: -1.95, w: 0.6, yf: 0.22, yr: 0.25, sill: [-0.96, 0.78], ws: 0.84, ys: 0.21, lipF: [1.9, 0.21, 0.12, 0.025, 1.3], exh: [0.42, 0.045] },
      hauba: { x0: 0.92, x1: 1.85, w: 0.6 },
      maska: { x: 1.951, y0: 0.52, lean: 0, yc: 0.52, w: 0.8, h: 0.07 },
      zmigavci: { front: { x: 1.953, y: 0.45, z: 0.62, w: 0.12, h: 0.04, part: 'bumperF' }, side: { x: 0.95, y: 0.68, z: 0.893, host: 'body' },
        rear: { x: -1.953, y: 0.42, z: 0.6, part: 'bumperR' }, mirror: { x: 0.7455, y: 0.95, z: 0.885, w: 0.07, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.95, 0.33, 0.3], nose: [1.915, 0.70], intake: [1.953, 0.34, 0.8, 0.12], roof: [0.2, 0.5], pod: [1.939, 0.56, 0.75, 0.42], part: 'bumperF' },
      zadnje_luci: { x: -1.904, zc: 0.715, yc: 0.76, w: 0.14, h: 0.3, s: 0.38, shape: [[-0.088, -0.055], [0.083, -0.055], [0.083, 0.055], [-0.088, 0.055]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.924, y: 0.79, w: 0.5, part: 'trunk' } },
      auspuh: { x: -1.945, y: 0.24, z: -0.42, r: 0.045, len: 0.2, part: 'body', drum: 0.186, pipe: 0.214 },
      prtljaznik: { x: [-1.925, -1.92], glass: -1.78, w: 0.56, part: 'trunk' },
      vlecne_kljuke: { f: [1.953, 0.3, -0.5], r: [-1.953, 0.35, -0.3] },
      lovilci_blata: { x: [0.78, -1.72], z: [0.64, 0.86], y: [0.33, 0.07], sill: [-0.86, 0.76, 0.22, 0.84], part: 'body', parts: ['fenderL', 'fenderR', 'flapL', 'flapR'] },
      streha: { x0: -1.70, x1: 0.32, xf: 0.25, xr: -1.0 },
      stresna_zajemalka: { x: 0.06, z: 0 },
      antena: { x: -0.8, z: 0.45, fin: [-1.4, 0], front: [0.1, 0.45] },
      zaluzije: { x0: -1.92, y0: 0.85, x1: -1.78, y1: 1.30, w: 0.56 },
      ogledala: { x: 0.70, y: 0.97, z: 0.86, w: 0.09, h: 0.08, d: 0.13, z0: 0.78, fwd: 0.06, up: 0.02, sail: [[0.79, 0], [0.62, 0], [0.66, 0.24], [0.76, 0.14]] },
      vrata: { x: [-0.22, 0.79], y: [0.32, 0.92], handle: [-0.10, 0.86, 0.85, 0.13, 0.026], win: [[-0.18, 0.07], [0.62, 0.07], [0.36, 0.93], [-0.18, 0.93]], frame: [-0.22, -0.185, 0.9, 0.98] },
      zavore: { s: 1 }, matice: { k: 4, r: 0.2 },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.26, 0.45], x: [[-1.70, 0.36], [0.88, 1.88]] },   // (the roof and the bonnet only: not over the bumpers' tops and the lamps' face)
      nalepke: { side: [[-0.2, 0.74], [0.92, 1.42], [-1.45, -1.0]], y: [0.68, 0.88], hood: { x: [1.15, 1.75], z: [0.06, 0.3] }, roof: { x: [-1.5, -1.1] } },
      soncni_pas: { x: [0.36, 0.48] }, zamasek: { x: -1.25, y: 0.82, z: 0.889, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      filter_zraka: { x: 1.2, y: 0.585, z: -0.42 }, akumulator: { x: 1.1, y: 0.4, z: 0.517 }, turbo: { x: 1.62, y: 0.45, z: 0.05 }, cip: { x: 0.738, y: 0.65, z: 0.15 },
      vzmeti: { in: 0.17, top: 0.74 }, amortizerji: { in: 0.17, top: 0.74 }, stabilizatorji: { in: 0.17, floor: 0.22 }, dim_gum: {},
    },
    look: {
      budget: { inner: 2100 }, budgetHi: { inner: 3170 },   // (its cabin and its engine bay: the dashboard with its dials, the wheel, the buckets, the doors' cards; the turbo four with all round it, 1693 / Visoki 2447, and the underbody's parts for the garage's view from below, +382 / +704: the inner block over a car's 800 / 1200; drawn only once a door opens, a pane breaks or a part is off)
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, the driver, the tyres in 64)
      body: { engine: [1.4, 0.72],   // (where a burning engine's fire comes from: the cover's top)
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [
          [-1.950, 0.800, 0.250, 0.500, 0.775, 0.530, 0.006, 'b', 0.08],    // the rear bumper's face (the end cap)
          [-1.925, 0.860, 0.230, 0.530, 0.600, 0.545, 0.006, 'b', 0.09],    // the bumper's top: the tail's face rises from it
          [-1.920, 0.865, 0.220, 0.835, 0.600, 0.850, 0.008, 'gr', 0.10],   // the tailgate glass's foot (the lamps' face under it)
          [-1.780, 0.880, 0.210, 0.950, 0.640, 1.300, 0.030, 'r', 0.10],    // the roof's rear edge: the glass near upright
          [-1.700, 0.885, 0.21, 0.955, 0.655, 1.318, 0.032, 'r', 0.10],
          [-1.500, 0.885, 0.21, 0.955, 0.660, 1.330, 0.034, 'r', 0.10],     // the quarter window from here
          [-0.990, 0.885, 0.21, 0.950, 0.665, 1.335, 0.030, 'r', 0.10],     // the rear flare's front
          [-0.930, 0.848, 0.21, 0.945, 0.665, 1.335, 0.030, 'r', 0.10],
          [-0.220, 0.845, 0.21, 0.935, 0.665, 1.335, 0.030, 'r', 0.10],     // the B-pillar
          [0.360, 0.845, 0.21, 0.930, 0.660, 1.330, 0.030, 'gf', 0.10],     // the windscreen's top
          [0.790, 0.848, 0.21, 0.925, 0.745, 1.000, 0.030, 'gf', 0.10],     // the A-pillar's foot, the front flare's rear
          [0.830, 0.885, 0.205, 0.920, 0.760, 0.972, 0.028, 'gf', 0.10],
          [0.880, 0.885, 0.200, 0.915, 0.775, 0.935, 0.025, 'b', 0.10],     // the cowl: the bonnet from here
          [1.150, 0.885, 0.19, 0.880, 0.780, 0.900, 0.024, 'b', 0.10],
          [1.520, 0.885, 0.18, 0.840, 0.780, 0.860, 0.022, 'b', 0.10],
          [1.880, 0.840, 0.18, 0.800, 0.740, 0.815, 0.020, 'b', 0.09],      // the bonnet's front edge
          [1.905, 0.830, 0.20, 0.795, 0.735, 0.810, 0.012, 'b', 0.10],      // the lamps' face (it leans back 0.092)
          [1.925, 0.815, 0.21, 0.580, 0.700, 0.595, 0.006, 'b', 0.10],      // the bumper's top
          [1.950, 0.790, 0.22, 0.550, 0.680, 0.565, 0.004, 'b', 0.10],      // the bumper's face (the end cap)
        ],
        eye: { x: -0.25, y: 1.13, style: 'closed' }, door: [0.79, -0.22], bumpF: 0.43, bumpR: 0.025, bumpY: [0.6, 0.6],
        crush: { x0: -1.80, x1: 0.62, z: 0.66 }, cage: true,                 // (the roof to the spoiler's trailing edge: it goes down whole with it)
        decalX: -0.7, decalY: 1.37, decalRz: 0, decalS: 0.5,                 // (the start number on the roof)
        lamps: [[1.926, 0.70, 0.56], [-1.924, 0.76, 0.71]],                  // (the glow: the outer head lamps; the tail's lit lenses)
      },
      wheels: { style: 'std', spokes: 8, w: 0.235, rim: [0.86, 0.87, 0.88], cap: [0.3, 0.3, 0.32], gap: 0.05, seg: 32, segHi: 64 },
      // the standard regions, but the bumpers' faces go with the bumpers, the tailgate is the panel between the lamps up to the roof (the
      // top's edge and crown: its glass, the panel with the plate under it), the bonnet is the cowl to the lamps' face between the wings
      regions(std) {
        const all = ['tuck', 'side', 'window', 'edge', 'crown'], out = [{ part: 'bumperR', x: [-2.2, -1.925], bands: all }, { part: 'bumperF', x: [1.925, 2.2], bands: all }];
        for (const r of std) out.push(r.part === 'trunk' ? Object.assign({}, r, { x: [-2.6, -1.78], bands: ['edge', 'crown'] }) : r.part === 'hood' ? Object.assign({}, r, { x: [0.88, 1.905], bands: ['edge', 'crown'] }) : r);
        return out;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.12, 0.12, 0.13], W = [0.95, 0.95, 0.93], OR = [0.95, 0.45, 0.08], LG = [0.78, 0.79, 0.8];
        const CH = [0.82, 0.83, 0.86], LENS = [0.86, 0.88, 0.9], RED = [0.78, 0.06, 0.06], REV = [0.86, 0.86, 0.88], AMB = [0.98, 0.55, 0.1];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (between the arches: the sills)
        // ---- the shell: the paint; the glass (the windscreen, the side windows from the A-pillar to the quarter window, the tailgate's) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.6);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.70 ? G : P;
          if (kind === 'r') return (e === 2 || e === 6) && at.x > -1.505 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, colLow: D, cut: 0.4, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38] });
        // ---- Visoki: the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl ----
        if (K.hi) for (const sd of [-1, 1]) {
          const path = [-1.78, -1.70, -1.50, -0.99, -0.93, -0.22, 0.36, 0.79, 0.83, 0.88].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.018, -0.02], [0.02, 0.014], [-0.018, 0.022]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        const pr = (x, k) => L.prop(x, k), DC = L.decal, XN = 1.95;
        // a flat polygon facing out (its points' order turned to face dir), one primitive
        const F = (pts, col, dir, o) => { const a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // a point on the right (sd 1) or left (-1) half's top at x: s 0..1 the window band (the belt to the top's edge), 1..2 the edge,
        // 2..3 the crown; lifted off it in the section's plane
        const on = (x, s, sd, lift) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'), cr = pr(x, 'cr');
          const Q = [[w, yb], [wt, yt], [wt * 0.38, yt + cr], [0, yt + cr]], i = Math.min(2, Math.floor(s)), t = s - i, p = [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t];
          const n = [Q[i + 1][1] - Q[i][1], -(Q[i + 1][0] - Q[i][0])], nl = Math.hypot(n[0], n[1]) || 1, l = lift == null ? 0.008 : lift;
          return [x, p[1] + n[1] / nl * l, (p[0] + n[0] / nl * l) * sd]; };
        // a polygon of points on the shell, lifted off it along its own normal (turned to the side out points to): a patch on a panel that
        // faces along x (the decals lift sideways or up)
        const lay = (pts, col, out, lift, o) => { const n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
            n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
          const l = Math.hypot(n[0], n[1], n[2]) * (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1) || 1, m = [n[0] / l, n[1] / l, n[2] / l];
          F(pts.map(p => [p[0] + m[0] * lift, p[1] + m[1] * lift, p[2] + m[2] * lift]), col, m, o); };
        // a lens: the patch over a dark rim (the same patch 12 % larger about its middle, just under it)
        const lens = (pts, col, out, o) => { const c = [0, 1, 2].map(i => pts.reduce((t, p) => t + p[i], 0) / pts.length);
          lay(pts.map(p => [0, 1, 2].map(i => c[i] + (p[i] - c[i]) * 1.12)), B, out, 0.003, o); lay(pts, col, out, 0.007, o); };
        // a polygon [[x, s] ...] on a half's top (s as for on()), cut at the loft's sections (each piece on one segment's panel; step: every
        // step metres too, on a twisted panel), laid along each piece's own normal; rim: over a dark rim (the polygon 12 % larger about its middle)
        const XC = L.secs.map(q => q.x), clipX = (Q, xa, xb) => { const cut = (R, keep, X) => { const r = [];
            for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], ia = keep(a[0]), ib = keep(b[0]); if (ia) r.push(a); if (ia !== ib) { const t = (X - a[0]) / (b[0] - a[0]); r.push([X, a[1] + (b[1] - a[1]) * t]); } }
            return r; }; return cut(cut(Q, x => x >= xa - 1e-9, xa), x => x <= xb + 1e-9, xb); };
        const onBand = (poly, col, sd, out, rim, o, step, lift) => {   // (rim: true, or the rim's own polygon ([]: poly is a rim alone); lift: off the shell)
          const c = [0, 1].map(i => poly.reduce((t, p) => t + p[i], 0) / poly.length), big = Array.isArray(rim) ? rim : poly.map(p => [c[0] + (p[0] - c[0]) * 1.12, c[1] + (p[1] - c[1]) * 1.12]);
          for (const [Q, cl, lf] of Array.isArray(rim) && !rim.length ? [[poly, B, 0.003]] : rim ? [[big, B, 0.003], [poly, col, 0.007]] : [[poly, col, lift || 0.006]]) {
            const xs = Q.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ex = [];
            if (step) for (let x = x0 + step; x < x1 - step * 0.5; x += step) ex.push(x);
            const cuts = [x0].concat(XC.concat(ex).filter(x => x > x0 + 0.002 && x < x1 - 0.002).sort((a, b) => a - b), [x1]);
            for (let i = 0; i < cuts.length - 1; i++) { const pc = clipX(Q, cuts[i], cuts[i + 1]); if (pc.length >= 3) lay(pc.map(([x, q]) => on(x, Math.max(0, q), sd, 0)), cl, out, lf, o); }
          } };
        // ---- the glass's frames (the B- and C-pillars, the A-pillar's foot), the shut lines, the sun strip ----
        DC.band([[-0.25, 0], [-0.18, 0], [-0.18, 1], [-0.25, 1]], B, null, 0.008);
        DC.band([[-0.99, 0], [-0.92, 0], [-0.92, 1], [-0.99, 1]], B, null, 0.008);
        DC.band([[0.62, 0], [0.79, 0], [0.79, 1], [0.72, 1]], P, null, 0.008);
        for (const [x, y0] of [[0.79, 0.22], [-0.22, 0.22], [-0.97, 0.5]]) DC.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, 0.92], [x - 0.006, 0.92]], D, null, 0.009);
        K.deli('soncni_pas', () => { for (const [a, b] of [[-0.52, -0.2], [-0.2, 0.2], [0.2, 0.52]]) DC.top([[0.36, a * 0.95], [0.48, a], [0.48, b], [0.36, b * 0.95]], OR, 0.01); });
        // ---- the livery: an orange and a light grey stripe level along the sill (between the flares), a narrow orange stripe by each
        // side of the bonnet ----
        for (const [a, b] of [[XA + 0.03, -0.22], [-0.22, XB - 0.03]]) {
          DC.side([[a, 0.27], [b, 0.27], [b, 0.33], [a, 0.33]], OR, null, 0.007);
          DC.side([[a, 0.338], [b, 0.338], [b, 0.362], [a, 0.362]], LG, null, 0.007);
        }
        { const XH = [0.95, 1.15, 1.52, 1.85];
          for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = XH[i], b = XH[i + 1];
            DC.top([[a, sd * (pr(a, 'wt') - 0.02)], [b, sd * (pr(b, 'wt') - 0.02)], [b, sd * (pr(b, 'wt') - 0.05)], [a, sd * (pr(a, 'wt') - 0.05)]], OR, 0.004); } }
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek']) K.deli(id, () => {});
        // ---- the doors: the start numbers on the front doors, the handles ----
        const nums = (handles) => { for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', h = sd < 0 ? 'doorL' : 'doorR';
            K.number(0.3, 0.66, sd * (pr(0.3, 'w') + 0.01), 0.2, { dir: f, w: 0.34, host: h });
            if (handles) { K.rect(-0.10, 0.86, sd * (pr(-0.10, 'w') + 0.008), 0.13, 0.026, B, { dir: f, host: h });
              K.rect(-0.85, 0.86, sd * (pr(-0.85, 'w') + 0.008), 0.13, 0.026, B, { dir: f, host: 'body' }); } } };
        K.deli('vrata', () => nums(true), (n) => { if (n) nums(false); });
        // ---- the nose: two round lamps a side in the face (it leans back 0.092); the outer one larger, in a frame in paint ----
        const fx = (y) => 1.925 - 0.092 * (y - 0.596), HL = (sd) => (sd < 0 ? 'headL' : 'headR');
        const circ = (z, y, r, n, dx) => { const p = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, yy = y + Math.sin(a) * r; p.push([fx(yy) + dx, yy, z + Math.cos(a) * r]); } return p; };
        const OCT = [[-0.105, -0.06], [-0.06, -0.1], [0.06, -0.1], [0.105, -0.06], [0.105, 0.06], [0.06, 0.1], [-0.06, 0.1], [-0.105, 0.06]];
        K.deli('zarometi', () => { for (const sd of [-1, 1]) {
            K.headLamp(1.926, 0.70, sd * 0.56, 0.085, { n: 16, ring: CH, col: LENS, lean: 0.092, host: HL(sd) });
            K.headLamp(1.917, 0.70, sd * 0.30, 0.065, { n: 14, ring: CH, col: LENS, lean: 0.092, host: HL(sd) }); } },
          (zn) => { const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null;
            for (const sd of [-1, 1]) { const o = { host: HL(sd) };
              if (!LK) { const oc = (k, dx) => OCT.map(([u, v]) => [fx(0.70 + v * k) + dx, 0.70 + v * k, sd * (0.56 + u * k)]);
                F(oc(1.08, 0.005), D, [1, 0, 0], o); F(oc(1, 0.008), P, [1, 0, 0], o);
                F(circ(sd * 0.56, 0.70, 0.093, 16, 0.009), D, [1, 0, 0], o); F(circ(sd * 0.30, 0.70, 0.072, 14, 0.001), D, [1, 0, 0], o);
              } else F(HULL.map(([u, v]) => [fx(0.70 + v * 1.12) + 0.003, 0.70 + v * 1.12, sd * (0.43 + u * 1.08)]), LK.ring, [1, 0, 0], o); } });
        // the grille: a low slot under the lamps (not between them), two thin bars across it
        K.deli('maska', () => { K.rect(1.951, 0.52, 0, 0.8, 0.07, [0.05, 0.05, 0.055], { dir: 'x', host: 'bumperF' });
          for (const y of [0.505, 0.535]) K.rect(1.952, y, 0, 0.78, 0.008, [0.25, 0.25, 0.27], { dir: 'x', host: 'bumperF' }); });
        K.part('bumperF', () => {
          K.grille(1.953, 0.34, 0, 0.8, 0.12, { slats: 2, col: [0.03, 0.03, 0.035], slatCol: [0.22, 0.22, 0.24] });
          K.deli('relijske_luci', () => {});
          K.deli('aero', () => K.box(1.9, 0.21, 0, 0.12, 0.025, 1.3, 0, B, null, true));
        });
        K.hinge('bumperF', [1.93, 0.25, -0.6], [1.93, 0.25, 0.6]);
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.953, 0.45, sd * 0.62, 0.12, 0.04, AMB, { dir: 'x', host: 'bumperF' });
            K.rect(0.95, 0.68, sd * (pr(0.95, 'w') + 0.004), 0.05, 0.022, AMB, { dir: sd < 0 ? '-z' : 'z', host: 'body' }); } });
        K.deli('vlecne_kljuke', () => { K.rect(1.955, 0.30, -0.5, 0.045, 0.05, OR, { dir: 'x', host: 'bumperF' }); K.rect(-1.955, 0.35, -0.3, 0.045, 0.05, OR, { dir: '-x', host: 'bumperR' }); });
        // ---- the bonnet: two slanted vents by its rear edge (louvres across them); the pins; the hinge ----
        const zc = (x) => 0.40 - (x - 0.96) * 0.11 / 0.19;
        let hb = 0; K.part('hood', () => { hb = K.deli('hauba', () => { for (const sd of [-1, 1]) { const T = (x, z, l) => [x, L.topY(x, sd * z) + l, sd * z];
            F([T(0.96, 0.36, 0.005), T(0.96, 0.44, 0.005), T(1.15, 0.33, 0.005), T(1.15, 0.25, 0.005)], D, [0, 1, 0]);
            if (K.hi) for (const t of [0.25, 0.5, 0.75]) { const xa = 0.96 + 0.19 * t - 0.007, xb = xa + 0.014;
              F([T(xa, zc(xa) - 0.04, 0.007), T(xb, zc(xb) - 0.04, 0.007), T(xb, zc(xb) + 0.04, 0.007), T(xa, zc(xa) + 0.04, 0.007)], K.shade(P, 0.7), [0, 1, 0]); } } }); });   // (the garage's bonnet in the hood too)
        if (!hb) for (const sd of [-1, 1]) { const y = L.topY(1.80, sd * 0.5); K.cyl([1.80, y, sd * 0.5], [1.80, y + 0.012, sd * 0.5], 0.012, CH, { n: 6, part: 'hood' }); }
        K.hinge('hood', [0.88, 0.94, -0.6], [0.88, 0.94, 0.6]);
        // ---- the tail: a side's lamp is the reversing lens inboard, the red (lit) in the middle, the amber outboard; the plate; the
        // exhaust; the tailgate's wiper ----
        const tails = (lit) => { for (const sd of [-1, 1]) { const QH = { host: sd < 0 ? 'tailL' : 'tailR' }, R = (o) => Object.assign(o, QH);
            if (lit) { K.tailLamp(-1.906, 0.76, sd * 0.71, 0.18, 0.12, R({ d: 0.02 }));
              if (K.hi) for (const y of [0.735, 0.785]) K.rect(-1.927, y, sd * 0.71, 0.17, 0.004, K.shade(RED, 0.6), R({ dir: '-x' })); }
            K.rect(-1.926, 0.76, sd * 0.595, 0.05, 0.11, REV, R({ dir: '-x' }));
            K.rect(-1.926, 0.76, sd * 0.83, 0.06, 0.11, AMB, R({ dir: '-x' })); } };
        K.deli('zadnje_luci', () => tails(true), (n) => { if (n) tails(false); });
        F([[-1.9255, 0.62, -0.21], [-1.9255, 0.62, 0.21], [-1.9235, 0.74, 0.21], [-1.9235, 0.74, -0.21]], W, [-1, 0, 0], { part: 'plate' });
        if (K.hi) for (let i = 0; i < 5; i++) K.rect(-1.927, 0.68, (i - 2) * 0.07, 0.045, 0.06, [0.16, 0.17, 0.2], { dir: '-x', part: 'plate' });
        let exG = 0;   // (the garage's exhaust in the stock one's place: its option; the underbody's stock silencer and pipe give way to it)
        K.part('bumperR', () => { exG = K.deli('auspuh', () => K.exhaust(-1.955, 0.24, 0.42, 0.045, 0.2, { n: 6 })) || 0; });
        K.hinge('bumperR', [-1.94, 0.3, -0.6], [-1.94, 0.3, 0.6]);
        K.part('trunk', () => K.deli('prtljaznik', () => {}));
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.925, 0.875, 0], n ? [-1.926, 0.88, 0.32] : [-1.843, 1.15, 0.3], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.hinge('trunk', [-1.78, 1.30, -0.5], [-1.78, 1.30, 0.5]);
        // ---- the spoiler over the tailgate: in paint, with two side plates ----
        K.part('wing', () => K.deli('krilo', () => { K.wingPlank(-1.70, 1.345, -1.93, 1.36, 0.03, -0.62, 0.62, P);
            for (const sd of [-1, 1]) for (const k of [-1, 1]) F([[-1.68, 1.31], [-1.95, 1.28], [-1.95, 1.40], [-1.72, 1.39]].map(([x, y]) => [x, y, sd * 0.62 + k * 0.006]), P, [0, 0, k]); }), { noCrush: true });
        K.hinge('wing', [-1.72, 1.32, -0.55], [-1.72, 1.32, 0.55]);
        // ---- the mudflaps ----
        const flap = (x, z) => K.box(x, 0.07, z, 0.008, 0.26, 0.22, 0, LG, null, false);
        K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) {
            K.part(sd < 0 ? 'fenderL' : 'fenderR', () => flap(0.78, sd * 0.75));
            K.part(sd < 0 ? 'flapL' : 'flapR', () => flap(-1.72, sd * 0.76), { noDent: true }); } });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'flapL' : 'flapR', [-1.72, 0.33, sd * 0.65], [-1.72, 0.33, sd * 0.87]);
        // ---- the mirrors, the wipers, the cowl's lining, the doors' hinges ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.70, 0.97, sd * 0.86, { col: P, w: 0.09, h: 0.08, d: 0.13, z0: sd * 0.78, crack: 1 }); });
        for (const z of [-0.36, 0.14]) { const a = [0.855, 0, z - 0.25], b = [0.835, 0, z + 0.25]; a[1] = L.topY(a[0], a[2]) + 0.012; b[1] = L.topY(b[0], b[2]) + 0.012;
          K.bar(a, b, 0.01, B, { n: 3, part: 'wiperFront' }); }
        F([[0.70, 0.86, -0.75], [0.88, 0.93, -0.75], [0.88, 0.93, 0.75], [0.70, 0.86, 0.75]], D, [0, 1, 0], { inner: true, part: 'body' });
        K.hinge('doorL', [0.78, 0.4, -0.84], [0.78, 0.85, -0.84]); K.hinge('doorR', [0.78, 0.4, 0.84], [0.78, 0.85, 0.84]);
        // ---- the floor pan ----
        { const A = K.arches, xs = [-1.90, A[1].x - A[1].half, A[1].x + A[1].half, A[0].x - A[0].half, A[0].x + A[0].half, 1.88], wn = K.hw - 0.16;
          K.part('body', () => { for (let i = 0; i < 5; i++) { const x0 = xs[i], x1 = xs[i + 1], y = Math.max(pr(x0, 'yb'), pr(x1, 'yb')) + 0.012, w = i % 2 ? wn : Math.min(pr(x0, 'w'), pr(x1, 'w')) - 0.05;
            F([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); } }, { noCrush: true, inner: true }); }
        // ---- the underbody's parts (the inner block; seen from below on the garage's lift): a four-wheel-drive rally hatch with its engine
        //      across the nose. Under the pan above (as it was), 1-6 cm under the sills like the garage's silencer: the alloy guard under
        //      the engine and the gearbox, the front cross member, the lower arms and the front shafts out to the hubs; the angle drive
        //      behind the gearbox and the propeller shaft down the middle to the rear differential, its shafts out to the rear hubs; the
        //      exhaust on from the turbo's down pipe along the right: the front box, the pipe under the rear shaft into the silencer
        //      across under the tail and the stub to the tip (the garage's systems take the silencer's place, the ones with their own
        //      pipes the pipe's as well), on rubber hangers; the tank's guard on the left ahead of the rear axle in two straps; the rear
        //      cross member, the lateral links and the trailing arms; the brake lines along the sills. No springs, dampers or anti-roll
        //      bars here (the garage's own, clear of these). Visoki: the guard's slots and bolts, the shafts' boots, the propeller shaft's
        //      middle bearing and joints, the heat shield, clamps, the tie rods, the hoses, the fuel lines, the hand brake's cables,
        //      the floor's rails, the guard's ribs and the tank's drain ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), hi = K.hi, DN = [0, -1, 0];
          const ST = [0.2, 0.2, 0.22], ST2 = [0.33, 0.33, 0.36], AL = [0.6, 0.61, 0.64], AL2 = [0.46, 0.47, 0.5], EX = [0.44, 0.32, 0.24], SL = [0.5, 0.5, 0.52], TK = [0.3, 0.31, 0.33], CU = [0.5, 0.38, 0.22], RB = [0.07, 0.07, 0.08];
          const A = K.arches, FY = Math.max(pr(A[1].x + A[1].half, 'yb'), pr(A[0].x - A[0].half, 'yb')) + 0.012, nb = hi ? 5 : 4, nt = hi ? 4 : 3;   // (FY: the pan between the axles; the bars' sides)
          const strap = (x0, x1, z0, z1, y, col) => F([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, DN, o);   // (a flat strip seen from below)
          const run = (pts, r, col, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, col, ob(n)); };
          // the guard: an alloy plate under the engine and the gearbox, from behind the bumper's lower edge to the cross member, its front edge turned up
          K.box(1.4, 0.18, 0, 0.84, 0.008, 1.0, 0, AL, AL, false, o);
          F([[1.82, 0.18, -0.5], [1.87, 0.2, -0.46], [1.87, 0.2, 0.46], [1.82, 0.18, 0.5]], AL, [0.4, -1, 0], o);
          if (hi) { for (const z of [-0.26, 0, 0.26]) strap(1.28, 1.62, z - 0.035, z + 0.035, 0.1795, AL2);
            for (const x of [1.02, 1.78]) for (const z of [-0.45, 0.45]) strap(x - 0.015, x + 0.015, z - 0.015, z + 0.015, 0.1795, ST); }
          // the front cross member behind it, the lower arms (two legs a side) and the shafts out of the guard's sides to the hubs
          K.box(0.93, 0.183, 0, 0.07, 0.03, 0.84, 0, ST, null, false, o);
          for (const s of [-1, 1]) { K.bar([0.95, 0.197, s * 0.4], [1.15, 0.205, s * 0.7], 0.016, ST2, ob(nt)); K.bar([1.34, 0.2, s * 0.5], [1.15, 0.205, s * 0.7], 0.016, ST2, ob(nt));
            K.bar([1.2, 0.2, s * 0.5], [1.17, 0.207, s * 0.71], 0.013, SL, ob(nb));
            if (hi) { K.cyl([1.196, 0.201, s * 0.53], [1.187, 0.203, s * 0.59], 0.026, RB, ob(6, { r2: 0.015, capB: null }));   // (the shafts' boots, the tie rods, the brake hoses)
              K.bar([0.99, 0.2, s * 0.3], [1.06, 0.208, s * 0.7], 0.008, ST2, ob(3)); K.bar([0.9, 0.205, s * 0.56], [1.1, 0.214, s * 0.69], 0.006, RB, ob(3)); } }
          // the angle drive behind the gearbox, the propeller shaft down the middle, the rear differential and its shafts to the hubs
          K.box(0.8, 0.178, -0.04, 0.2, 0.04, 0.16, 0, AL2, null, false, o);
          run([[0.7, 0.186, -0.02], [-0.18, 0.186, 0], [-1.1, 0.19, 0]], 0.022, ST2, hi ? 6 : 4);
          K.cyl([-1.1, 0.192, 0], [-1.22, 0.2, 0], 0.036, AL2, ob(hi ? 8 : 6, { capA: null, capB: null }));
          K.cyl([-1.22, 0.2, 0], [-1.44, 0.2, 0], 0.06, AL, ob(hi ? 10 : 8));
          for (const s of [-1, 1]) { K.bar([-1.33, 0.204, s * 0.05], [-1.33, 0.214, s * 0.7], 0.013, SL, ob(nb));
            if (hi) K.cyl([-1.33, 0.205, s * 0.1], [-1.33, 0.206, s * 0.17], 0.026, RB, ob(6, { r2: 0.015, capA: null, capB: null })); }
          if (hi) { K.box(-0.18, 0.19, 0, 0.05, FY - 0.19, 0.13, 0, ST, null, false, o);   // (the middle bearing's bracket, the joints)
            for (const x of [0.66, -0.26, -1.06]) K.cyl([x, 0.187, 0], [x - 0.05, 0.187, 0], 0.028, ST, ob(6, { capA: null, capB: null })); }
          // the exhaust: the down pipe out behind the cross member on the right, the front box, back along the floor, under the rear shaft,
          // into the silencer across under the tail, the stub to the tip
          K.bar([0.98, 0.215, 0.2], [0.84, 0.192, 0.17], 0.024, EX, ob(nb));
          K.cyl([0.84, 0.19, 0.17], [0.6, 0.19, 0.17], 0.03, EX, ob(hi ? 8 : 6));
          if (hi) strap(0.56, 0.88, 0.08, 0.26, FY - 0.0015, AL);   // (the heat shield on the floor over it)
          // (a part giving way to the garage's is still built, small inside the tank's guard: the inner block's count the same with any exhaust)
          { const tk = (p) => [-0.7 + p[0] * 0.1, 0.197, -0.34 + p[2] * 0.1], pg = exG >= 9, sg = !!exG, PT = [[0.6, 0.192, 0.17], [-0.3, 0.192, 0.2], [-1.0, 0.185, 0.24], [-1.24, 0.163, 0.26], [-1.45, 0.163, 0.26], [-1.645, 0.195, 0.24]];
            const at = (g, p) => g ? tk(p) : p, k = (g) => g ? 0.1 : 1;
            for (let i = 0; i < 5; i++) { const g = pg || (exG === 6 && i > 0);   // (the garage's straight pipe: the first length on into it)
              K.bar(at(g, PT[i]), at(g, exG === 6 && !i ? [-0.2, 0.205, 0.168] : PT[i + 1]), 0.022 * k(g), SL, ob(nb)); }
            const pgh = pg || exG === 6;
            for (const [x, y, z] of [[0.1, 0.205, 0.19], [-0.9, 0.2, 0.235]]) { const q = at(pgh, [x, y, z]); K.box(q[0], q[1], q[2], 0.02 * k(pgh), (FY - y) * k(pgh), 0.03 * k(pgh), 0, RB, null, true, o); }   // (the rubber hangers up to the floor)
            if (hi) for (const x of [0.58, -0.28]) { const z = x > 0 ? 0.17 : 0.2; K.cyl(at(pg, [x, 0.192, z]), at(pg, [x - 0.018, 0.192, z]), 0.028 * k(pg), ST, ob(6, { capA: null, capB: null })); }   // (its clamps)
            K.cyl(at(sg, [-1.68, 0.2, 0.04]), at(sg, [-1.68, 0.2, 0.52]), 0.037 * k(sg), SL, ob(hi ? 10 : 8));
            K.bar(at(sg, [-1.7, 0.212, 0.42]), at(sg, [-1.765, 0.24, 0.42]), 0.03 * k(sg), SL, ob(nb));
            for (const z of [0.1, 0.47]) { const q = at(sg, [-1.62, 0.225, z]); K.box(q[0], q[1], q[2], 0.02 * k(sg), 0.02 * k(sg), 0.03 * k(sg), 0, RB, null, true, o); } }
          // the tank's guard on the left ahead of the rear axle: an alloy tray in two steel straps
          K.box(-0.7, 0.172, -0.34, 0.5, FY - 0.172, 0.46, 0, TK, null, false, o);
          for (const x of [-0.82, -0.58]) strap(x - 0.018, x + 0.018, -0.6, -0.08, 0.1715, ST2);
          if (hi) { for (const z of [-0.48, -0.34, -0.2]) strap(-0.92, -0.48, z - 0.012, z + 0.012, 0.1716, AL2);   // (its pressed ribs, the drain's plug)
            K.cyl([-0.7, 0.172, -0.41], [-0.7, 0.166, -0.41], 0.016, ST, ob(6, { capA: null })); }
          // the rear cross member, the lateral links and the trailing arms to the hubs
          K.box(-1.5, 0.19, 0, 0.06, 0.028, 0.8, 0, ST, null, false, o);
          for (const s of [-1, 1]) { K.bar([-1.5, 0.203, s * 0.36], [-1.42, 0.213, s * 0.7], 0.014, ST2, ob(nt)); K.bar([-0.93, 0.203, s * 0.62], [-1.3, 0.213, s * 0.69], 0.015, ST2, ob(nt));
            if (hi) K.bar([-1.2, 0.208, s * 0.3], [-1.25, 0.214, s * 0.7], 0.01, ST2, ob(3)); }   // (the toe links)
          // the brake lines along the sills to the rear wheels; Visoki: the fuel lines forward from the tank, the hand brake's cables, the floor's rails
          for (const s of [-1, 1]) { run([[0.85, FY - 0.008, s * 0.64], [-0.95, FY - 0.008, s * 0.64], [-1.28, FY - 0.004, s * 0.69]], 0.005, CU, 3);
            if (hi) { run([[-0.25, FY - 0.008, s * 0.04 - 0.07], [-0.9, FY - 0.008, s * 0.56], [-1.24, FY - 0.004, s * 0.67]], 0.005, RB, 3);
              strap(-0.88, 0.84, s * 0.46 - 0.03, s * 0.46 + 0.03, FY - 0.001, ST); } }
          if (hi) run([[-0.46, FY - 0.008, -0.3], [0.2, FY - 0.008, -0.32], [0.9, FY - 0.006, -0.3]], 0.005, CU, 3); }
        // ---- the engine bay and the rear's inner panels ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.80, 0.36, 0, 1.3, 0.34, K.shade(P, 0.62), od('x'));
          for (const y of [0.26, 0.33, 0.4]) K.rect(1.86, y, 0, 1.0, 0.014, [0.42, 0.44, 0.47], od('x'));
          for (const sd of [-1, 1]) K.rect(1.84, 0.3, sd * 0.45, 0.14, 0.08, ST, od('y'));
          K.rect(1.92, 0.27, 0, 1.4, 0.1, ST, od('x'));
          K.rect(-1.72, 0.42, 0, 1.4, 0.3, K.shade(P, 0.62), od('-x')); K.rect(-1.88, 0.3, 0, 1.4, 0.1, ST, od('-x'));
          // ---- the engine bay (KOLIBRI's level, this car's own engine): the 2.0 turbo twin-cam four across the nose, of its years. The sump,
          //      the iron block, the alloy head under one wide cover in black crackle with a polished spine over the plugs, the timing belt's
          //      cover on the right end, the distributor on the head's left end; the inlet plenum behind it with four runners, the four
          //      exhaust pipes ahead of it into the collector that carries the turbo, the down pipe back along the right; the charge air
          //      from the turbo into the intercooler beside the radiator (left) and from it over the cover to the plenum; the gearbox on
          //      the left end with the air filter's bracket, the propeller shaft to the rear; the bulkhead with the brake servo; the
          //      radiator with its fan and hoses, the coolant's and the washer's bottles. The garage's hidden parts keep their places
          //      (mounts: K.deli, js/deli/skriti.js): nothing of the bay in the room of an air filter, a battery, a turbo or a chip ----
          { const ob = (n, x) => Object.assign({ n }, x || {}, o), CY = [-0.17, -0.04, 0.09, 0.22], T = K.hi ? 6 : 4, N = K.hi ? 8 : 6, Q = K.hi ? 4 : 3;   // (CY: the four cylinders across the car; T, N, Q: the sides of a pipe, a drum, a cylinder's own pipes)
            const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], FE = [0.29, 0.3, 0.32], HO = [0.1, 0.1, 0.11], HO2 = [0.2, 0.2, 0.22], EX = [0.45, 0.31, 0.22], CR = [0.13, 0.13, 0.14], CAP = [0.5, 0.17, 0.1], YE = [0.9, 0.75, 0.1], TK = [0.86, 0.86, 0.8];
            K.box(1.36, 0.30, 0.02, 0.26, 0.24, 0.58, 0, FE, null, true, o);   // (the block, the head, the cover and its spine, the timing belt's cover, the distributor)
            K.box(1.36, 0.54, 0.02, 0.30, 0.09, 0.6, 0, AL2, AL, true, o);
            K.box(1.36, 0.63, 0.02, 0.25, 0.05, 0.56, 0, CR, [0.17, 0.17, 0.18], true, o);
            K.box(1.36, 0.68, 0.02, 0.07, 0.012, 0.5, 0, AL, null, true, o);
            K.box(1.36, 0.33, 0.335, 0.25, 0.33, 0.03, 0, HO, HO2, true, o);
            K.cyl([1.45, 0.58, -0.28], [1.45, 0.58, -0.36], 0.04, CAP, ob(N, { capA: null, capB: [0.42, 0.14, 0.08] }));
            K.cyl([1.12, 0.63, -0.2], [1.12, 0.63, 0.3], 0.05, AL, ob(6, { capA: AL2, capB: AL2 }));   // (the plenum, its runners; the exhaust pipes into the collector)
            for (const z of CY) { K.bar([1.14, 0.625, z], [1.215, 0.595, z], 0.024, AL, ob(Q)); K.bar([1.51, 0.585, z], [1.59, 0.47, 0.06 + (z - 0.025) * 0.5], 0.02, EX, ob(Q)); }
            K.box(1.60, 0.40, 0.06, 0.08, 0.075, 0.34, 0, EX, null, true, o);
            K.bar([1.60, 0.42, 0.2], [1.56, 0.27, 0.42], 0.03, EX, ob(4)); K.bar([1.57, 0.27, 0.42], [0.72, 0.26, 0.42], 0.03, EX, ob(4));   // (the down pipe)
            K.deli('turbo', () => { K.cyl([1.63, 0.53, -0.03], [1.63, 0.53, 0.05], 0.065, AL, ob(N, { capA: AL2, capB: null }));   // (the compressor's and the turbine's housings on the collector, the pipe down to the intercooler)
              K.cyl([1.63, 0.53, 0.05], [1.63, 0.53, 0.12], 0.058, EX, ob(N, { capA: null, capB: [0.3, 0.22, 0.17] }));
              K.bar([1.66, 0.55, 0.0], [1.745, 0.50, -0.2], 0.028, AL, ob(T));
              if (K.hi) { K.cyl([1.63, 0.53, -0.045], [1.63, 0.53, -0.03], 0.034, HO2, ob(6, { capA: [0.04, 0.04, 0.045], capB: null })); K.bar([1.68, 0.57, 0.1], [1.72, 0.50, 0.0], 0.014, YE, ob(4)); } });   // (Visoki: the inlet's mouth, the wastegate's can)
            K.box(1.765, 0.32, -0.36, 0.045, 0.26, 0.4, 0, AL, AL2, true, o);   // (the intercooler, the charge pipe from it over the cover to the plenum)
            K.bar([1.75, 0.555, -0.3], [1.52, 0.715, -0.1], 0.028, AL, ob(T)); K.bar([1.52, 0.715, -0.1], [1.13, 0.67, -0.1], 0.028, AL, ob(T));
            K.cyl([1.36, 0.40, -0.27], [1.34, 0.39, -0.56], 0.13, AL2, ob(N, { r2: 0.085, capA: null, capB: AL }));   // (the gearbox, the propeller shaft)
            K.bar([1.24, 0.30, -0.05], [0.71, 0.29, 0], 0.035, FE, ob(4));
            K.deli('filter_zraka', () => { K.cyl([1.2, 0.585, -0.42], [1.2, 0.72, -0.42], 0.085, HO, ob(N, { capA: null, capB: AL }));   // (the air filter's drum, its duct over the distributor to the turbo's inlet)
              K.bar([1.26, 0.69, -0.40], [1.58, 0.66, -0.34], 0.03, HO2, ob(4)); K.bar([1.58, 0.66, -0.34], [1.63, 0.53, -0.04], 0.03, HO2, ob(4)); });
            K.deli('akumulator', () => { K.box(1.1, 0.4, 0.517, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);   // (the battery; Visoki: its terminals and leads)
              if (K.hi) for (const [x, c] of [[1.04, [0.7, 0.12, 0.1]], [1.16, AL]]) K.box(x, 0.57, 0.517, 0.03, 0.018, 0.03, 0, c, null, true, o);
              if (K.hi) { K.bar([1.04, 0.58, 0.517], [0.71, 0.78, 0.46], 0.009, [0.7, 0.12, 0.1], ob(3)); K.bar([1.16, 0.58, 0.517], [1.26, 0.50, 0.33], 0.009, HO, ob(3));  } });
            for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
            K.rect(0.70, 0.55, 0, 1.4, 0.62, K.shade(P, 0.55), od('x'));   // (the bulkhead; the brake servo)
            K.cyl([0.70, 0.68, -0.36], [0.79, 0.68, -0.36], 0.1, HO, ob(8, { capA: null, capB: [0.22, 0.22, 0.24] }));
            K.rect(1.795, 0.42, 0, 1.3, 0.46, K.shade(P, 0.5), od('-x'));   // (the support's back, the radiator's core on it, the top hose)
            K.box(1.765, 0.27, 0.21, 0.045, 0.40, 0.62, 0, [0.42, 0.44, 0.47], HO2, true, o);
            K.bar([1.75, 0.64, 0.38], [1.50, 0.60, 0.27], 0.024, HO, ob(4));
            if (K.hi) {   // (Visoki: the sump; the filter's bracket, the master cylinder, the fan, the bottom hose, the two bottles; the strut towers and the brace across them; the cover's ribs, the oil's cap, the plugs' leads to the distributor, the coil and its lead, the dipstick; the fuel rail, the throttle; the pulleys, the belt, the alternator; the brake fluid's reservoir and a brake line, the wiper's motor, the fuse box; the fan's hub, the radiator's cap, the bottles' caps)
              K.box(1.36, 0.225, 0.02, 0.22, 0.075, 0.5, 0, HO2, null, true, o);
              K.box(1.22, 0.47, -0.42, 0.13, 0.115, 0.1, 0, HO2, null, true, o);
              K.bar([0.79, 0.675, -0.36], [0.90, 0.675, -0.36], 0.02, AL, ob(4));
              K.discX(1.74, 0.47, 0.21, 0.16, 8, HO, -1, o);
              K.box(1.62, 0.40, 0.60, 0.12, 0.16, 0.12, 0, TK, [0.74, 0.74, 0.68], true, o); K.box(1.62, 0.34, -0.64, 0.12, 0.22, 0.12, 0, [0.8, 0.84, 0.88], [0.74, 0.78, 0.84], true, o);
              K.bar([1.745, 0.31, -0.05], [1.49, 0.34, -0.15], 0.024, HO, ob(4));
              for (const sd of [-1, 1]) K.box(1.25, 0.5, sd * 0.6, 0.1, 0.28, 0.1, 0, HO2, [0.5, 0.5, 0.53], true, o);
              K.bar([1.25, 0.792, -0.6], [1.25, 0.792, 0.6], 0.013, AL, ob(4));
              for (const x of [1.265, 1.295, 1.425, 1.455]) K.rect(x, 0.6815, 0.02, 0.012, 0.5, [0.26, 0.26, 0.28], od('y'));
              K.cyl([1.29, 0.68, 0.22], [1.29, 0.702, 0.22], 0.026, YE, ob(6, { capA: null }));
              CY.forEach((z, i) => { K.bar([1.36, 0.692, z], [1.43 + i * 0.012, 0.60, -0.362], 0.006, [0.72, 0.16, 0.1], ob(3)); });
              K.cyl([1.42, 0.50, -0.63], [1.42, 0.61, -0.63], 0.03, HO, ob(6, { capA: null, capB: AL2 })); K.bar([1.42, 0.61, -0.63], [1.45, 0.58, -0.362], 0.006, HO, ob(3));
              K.bar([1.50, 0.45, -0.12], [1.53, 0.66, -0.13], 0.005, AL, ob(3)); K.box(1.53, 0.66, -0.13, 0.022, 0.016, 0.022, 0, YE, null, true, o);
              K.bar([1.19, 0.615, -0.19], [1.19, 0.615, 0.26], 0.011, AL, ob(4));
              K.cyl([1.12, 0.63, 0.3], [1.12, 0.63, 0.33], 0.034, HO2, ob(6, { capA: null }));
              for (const [x, y, r] of [[1.36, 0.34, 0.065], [1.19, 0.42, 0.035], [1.44, 0.50, 0.04]]) K.cyl([x, y, 0.35], [x, y, 0.378], r, HO2, ob(6, { capA: null, capB: AL2 }));
              for (const [q, w] of [[[1.30, 0.36], [1.17, 0.45]], [[1.41, 0.30], [1.47, 0.47]], [[1.20, 0.455], [1.42, 0.535]]]) K.bar([q[0], q[1], 0.366], [w[0], w[1], 0.366], 0.007, HO, ob(3));
              K.cyl([1.19, 0.42, 0.22], [1.19, 0.42, 0.35], 0.052, AL, ob(6, { capA: AL2, capB: null }));
              K.box(0.86, 0.70, -0.36, 0.07, 0.07, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o);
              K.bar([0.89, 0.66, -0.37], [0.89, 0.52, -0.6], 0.006, AL, ob(3));
              K.cyl([0.70, 0.79, 0.42], [0.78, 0.79, 0.42], 0.035, HO2, ob(6, { capA: null }));
              K.box(1.36, 0.60, 0.61, 0.13, 0.06, 0.1, 0, HO, HO2, true, o);
              K.discX(1.738, 0.47, 0.21, 0.045, 6, HO2, -1, o);
              K.cyl([1.765, 0.67, 0.42], [1.765, 0.69, 0.42], 0.024, AL, ob(6, { capA: null, capB: AL2 }));
              for (const [z, y, c] of [[0.60, 0.56, HO], [-0.64, 0.56, [0.2, 0.35, 0.7]]]) K.box(1.62, y, z, 0.05, 0.02, 0.05, 0, c, null, true, o);
            } } }
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.8, 0.45);
            K.box(-0.8, y0 - 0.004, 0.45, 0.05, 0.02, 0.024, 0, B, null, true);
            K.bar([-0.8, y0 + 0.012, 0.45], [-1.1, y0 + 0.3, 0.45], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a stripped rally cabin: the bare painted
        //      floor with its foot plates, the dashboard with the dials, the wheel, the two buckets with their harnesses, the lever and
        //      the upright hand brake, the pedals, the extinguisher, the co-driver's trip meter, the doors' flat cards; the driver
        //      (Visoki), the cage, the engine ----
        { const o = { inner: true, part: 'body' }, PL = [0.13, 0.13, 0.14], PL2 = [0.19, 0.19, 0.2], PL3 = [0.3, 0.3, 0.32], BLK = [0.04, 0.04, 0.045];
          const FLR = [0.7, 0.71, 0.72], ALU = [0.62, 0.63, 0.66], SEAT = [0.12, 0.2, 0.46], SEAT2 = [0.1, 0.1, 0.11], BELT = [0.72, 0.1, 0.08];
          const BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, o, x), DZ = -0.36;
          // the floor: the shell's bare paint, the tunnel up the middle; the driver's heel plate, the co-driver's foot rest (chequer plate)
          K.face([[-1.7, 0.245, 0.7], [0.72, 0.245, 0.7], [0.72, 0.245, -0.7], [-1.7, 0.245, -0.7]], FLR, o);
          K.box(0.0, 0.215, 0, 1.4, 0.1, 0.22, 0, FLR, FLR, true, o);
          K.face([[0.3, 0.249, DZ + 0.2], [0.68, 0.249, DZ + 0.2], [0.68, 0.249, DZ - 0.2], [0.3, 0.249, DZ - 0.2]], ALU, o);
          F([[0.52, 0.25, -DZ - 0.2], [0.52, 0.25, -DZ + 0.2], [0.7, 0.36, -DZ + 0.2], [0.7, 0.36, -DZ - 0.2]], ALU, [-0.6, 0.8, 0], o);
          // the dashboard: one skin across (flocked: no glare in the screen), its face falling to the knees; the binnacle over the two
          // dials in front of the driver (left: the rims, the scales' ticks, the needles), the shift lamp between them; in the middle
          // the three small gauges over the row of switches with the red master switch; the co-driver's trip meter with its lit display
          const prof = (z) => [[0.84, 0.9], [0.6, 0.875], [0.47, 0.85], [0.43, 0.77], [0.46, 0.62], [0.64, 0.58], [0.82, 0.64]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.14, 0.14, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, o);
          K.box(0.52, 0.86, DZ, 0.16, 0.075, 0.36, 0, PL, PL, true, o);
          for (const dz of [-0.075, 0.075]) { const z = DZ + dz, r = 0.055, y = 0.815;
            K.discX(0.438, y, z, r + 0.008, 8, ALU, -1, o); K.discX(0.436, y, z, r, 8, W, -1, o);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              F([[0.4345, y + sn * r * 0.7, z + c * r * 0.7 - sn * 0.004], [0.4345, y + sn * r * 0.7, z + c * r * 0.7 + sn * 0.004], [0.4345, y + sn * r * 0.95 + c * 0.004, z + c * r * 0.95], [0.4345, y + sn * r * 0.95 - c * 0.004, z + c * r * 0.95]], BLK, BK, o); }
            F([[0.434, y - 0.005, z - 0.004], [0.434, y + 0.005, z + 0.004], [0.434, y + 0.04, z + (dz < 0 ? 0.026 : -0.018)]], [0.85, 0.12, 0.08], BK, o); }
          K.discX(0.437, 0.9, DZ, 0.012, 6, [0.95, 0.6, 0.1], -1, o);
          K.box(0.455, 0.6, 0, 0.06, 0.24, 0.3, 0, PL2, PL2, true, o);
          for (const dz of [-0.09, 0, 0.09]) { K.discX(0.423, 0.79, dz, 0.034, 6, ALU, -1, o); K.discX(0.421, 0.79, dz, 0.027, 6, BLK, -1, o);
            F([[0.4195, 0.787, dz - 0.003], [0.4195, 0.793, dz + 0.003], [0.4195, 0.81, dz + 0.012]], W, BK, o); }
          for (let i = 0; i < 4; i++) { const z = -0.105 + i * 0.05;
            F([[0.423, 0.69, z - 0.012], [0.423, 0.69, z + 0.012], [0.423, 0.725, z + 0.012], [0.423, 0.725, z - 0.012]], ALU, BK, o); }
          K.discX(0.42, 0.708, 0.11, 0.02, 6, [0.8, 0.1, 0.08], -1, o);
          K.box(0.44, 0.72, -DZ, 0.05, 0.09, 0.2, 0, BLK, PL2, true, o);
          F([[0.413, 0.745, -DZ - 0.07], [0.413, 0.745, -DZ + 0.07], [0.413, 0.785, -DZ + 0.07], [0.413, 0.785, -DZ - 0.07]], [0.95, 0.55, 0.12], BK, o);
          // the steering wheel: a dished three-spoke wheel (the rim a skin round the column's axis), the hub, the column
          { const C = [0.28, 0.87, DZ], ax = [0.45, -0.89], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]], N = K.hi ? 10 : 8;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.07, 0.07, 0.075], null, null, o);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0.07), at(a, R - rr, 0), 0.011, ALU, inn({ n: 3 }));
            K.cyl(at(0, 0, 0.05), at(0, 0, 0.09), 0.04, PL, inn({ n: 6, capA: PL2 }));
            K.cyl(at(0, 0, 0.09), [0.5, 0.8, DZ], 0.026, PL, inn()); }
          // the two buckets: a deep cushion between its bolsters, a tall back with the shoulder wings and the head's wings (no higher
          // than the old seats' backs: the roof's room to cave in, crash.test.mjs); the harness: the two shoulder straps, the lap strap
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.27;
            K.box(x0, 0.27, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, o);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.35, z + s2 * 0.21, 0.46, 0.11, 0.06, 0, SEAT2, SEAT2, true, o);
            K.plate([[x0 - 0.24, 0.42, z - 0.18], [x0 - 0.24, 0.42, z + 0.18], [x0 - 0.39, 1.0, z + 0.16], [x0 - 0.39, 1.0, z - 0.16]], 0.09, SEAT, o);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.2, 0.45, z + s2 * 0.21], [x0 - 0.3, 0.46, z + s2 * 0.21], [x0 - 0.42, 0.96, z + s2 * 0.2], [x0 - 0.3, 0.9, z + s2 * 0.2]], 0.06, SEAT2, o);
            K.plate([[x0 - 0.385, 0.94, z - 0.13], [x0 - 0.385, 0.94, z + 0.13], [x0 - 0.405, 1.075, z + 0.11], [x0 - 0.405, 1.075, z - 0.11]], 0.07, SEAT2, o);
            for (const s2 of [-1, 1]) K.bar([x0 - 0.36, 1.0, z + s2 * 0.07], [x0 - 0.12, 0.45, z + s2 * 0.05], 0.014, BELT, inn({ n: 3 }));
            K.bar([x0 - 0.1, 0.43, z - 0.2], [x0 - 0.1, 0.43, z + 0.2], 0.014, BELT, inn({ n: 3 })); }
          // the tunnel's furniture: the tall lever (its gaiter, the rod, the knob), the upright hydraulic hand brake beside it, the
          // extinguisher's bottle ahead of the co-driver's seat
          K.cyl([0.14, 0.315, -0.02], [0.14, 0.37, -0.02], 0.05, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.14, 0.36, -0.02], [0.1, 0.7, -0.05], 0.009, ALU, inn());
          K.box(0.098, 0.695, -0.05, 0.045, 0.045, 0.045, 0, W, W, true, o);
          K.box(-0.06, 0.315, 0.04, 0.1, 0.05, 0.06, 0, PL2, PL2, true, o);
          K.bar([-0.06, 0.36, 0.04], [-0.13, 0.68, 0.04], 0.012, ALU, inn());
          K.cyl([-0.133, 0.68, 0.04], [-0.146, 0.74, 0.04], 0.017, [0.8, 0.1, 0.08], inn({ n: 5 }));
          K.cyl([0.12, 0.275, 0.2], [0.44, 0.275, 0.2], 0.055, [0.78, 0.09, 0.07], inn({ n: 6, capA: [0.78, 0.09, 0.07], capB: PL3 }));
          // the pedals: three drilled plates on their arms' ends
          for (const dz of [-0.1, 0, 0.1]) F([[0.64, 0.3, DZ + dz - 0.03], [0.64, 0.3, DZ + dz + 0.03], [0.67, 0.39, DZ + dz + 0.03], [0.67, 0.39, DZ + dz - 0.03]], ALU, [-0.9, 0.3, 0], o);
          // the doors' cards (inside each door, going with it): a flat light panel, its pull strap, the pocket, the window's crank
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.775, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.285, 0.6, z, 0.95, 0.56, PL3, Object.assign({ dir }, oo));
            K.rect(0.2, 0.72, z - sd * 0.003, 0.3, 0.035, BELT, Object.assign({ dir }, oo));
            K.box(0.25, 0.4, z - sd * 0.03, 0.5, 0.1, 0.05, 0, PL2, PL, true, oo);
            K.bar([-0.02, 0.74, z - sd * 0.004], [0.03, 0.7, z - sd * 0.04], 0.008, ALU, { n: 3, inner: true, host }); }
          if (K.hi) K.driver(-0.36, 1.04, DZ, { inner: true, r: 0.12, lean: 0.3, hands: [0.22, 0.88, 0.15], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
          const CG = [0.78, 0.79, 0.82], cy = 1.27, bars = [];
          for (const sd of [-1, 1]) {
            bars.push([[-0.75, 0.3, sd * 0.64], [-0.75, cy, sd * 0.52]]);
            bars.push([[0.6, 0.62, sd * 0.64], [0.3, cy, sd * 0.5]]);
            bars.push([[0.3, cy, sd * 0.5], [-0.75, cy, sd * 0.52]]);
            bars.push([[-0.75, 0.4, sd * 0.68], [0.55, 0.4, sd * 0.68]]);
            bars.push([[-0.75, cy, sd * 0.52], [-1.55, 0.6, sd * 0.62]]);
          }
          bars.push([[-0.75, cy, -0.52], [-0.75, cy, 0.52]]); bars.push([[-0.75, cy, -0.52], [-0.75, 0.3, 0.64]]); bars.push([[0.3, cy, -0.5], [0.3, cy, 0.5]]);
          K.cage(bars, 0.022, CG, { n: 4, noCrush: true, noDent: true }); }
      },
    },
  });
})();
