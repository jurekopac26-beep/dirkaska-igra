/* Vehicle 'mrmot' — MRMOT 02: a compact four-door rally saloon for gravel (the early 2000s). Signature features: 1) rounded-rectangle
   head lamps, each with two equal round lenses and a narrow orange indicator under it, 2) a bonnet scoop split by an upright rib (a slot
   each side), 3) a single-plane wing with slanted endplates on two legs over the boot lid, 4) six double-spoke gold wheels, 5) horizontal
   tail lamps with two round elements each. The livery: medium blue, a white slanted band across the rear doors to the rear wings, a thin
   yellow line over the sills. L 4.34 W 1.77 H 1.39, wheelbase 2.52, overhangs F 0.92 R 0.90 (m). The most balanced rally car: a low
   boxer, the best acceleration. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the head lamps' outline (metres round the lamp's middle: u across, v up): a rounded rectangle, two equal round lenses in it
  const rrect = (r, n = 3) => { const o = []; for (const [cu, cv, a0] of [[0.085, 0.025, 0], [-0.085, 0.025, Math.PI / 2], [-0.085, -0.025, Math.PI], [0.085, -0.025, Math.PI * 1.5]])
    for (let i = 0; i <= n; i++) { const a = a0 + Math.PI / 2 * i / n; o.push([cu + Math.cos(a) * r, cv + Math.sin(a) * r]); } return o; };
  const LAMP = rrect(0.03), LAMPD = rrect(0.03, 1), GOLD = [0.83, 0.66, 0.26];
  VEHICLE_DEFS.push({
    id: 'mrmot', name: 'MRMOT 02', cat: 'reli', ord: 6, drive: 'AWD',
    desc: 'Kompaktna relijska limuzina za makadam: nizek bokser, zajemalka na pokrovu, visoko krilo.',
    // a 2.0-litre turbo boxer on a restrictor (the class: about 210-225 kW, 1200-1250 kg); the game's scale puts it at 305 kW (as the other
    // rally cars: Stanje in docs/reli-avti.md). The low boxer: the most balanced of the three (the axles nearly even round the centre of
    // mass), the best pull out of the corners; a little less sure on gravel than the GAMS RH
    phys: { mass: 1240, a: 1.25, b: 1.27, kI: 1.12, kw: 305, redline: 7500, idle: 1000, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 5.05, rw: 0.32, cDrag: 0.43, len: 4.34, wid: 1.77,
      steerMax: 0.64, tracK: 1.13, brakeK: 1.05, spinK: 0.3, loose: 1.08, sway: 0.8 },
    arc: { amax: 1.82, kv: 2.05, rmin: 4.0 },
    csp: { bx: 0.135, coast: -0.075, thr: -0.012, liftP: 0, pwr: 0.04, out: 0.96, turn: 1.06, w: 1 },   // (the AWD layer: calm, balanced, pulls straight out)
    stats: { power: 8, grip: 8, weight: 8, drift: 6 },
    price: 650000, pk: 'open', field: ['mrmot'],
    snd: { kind: 'flat4', hz: 1.05, turbo: 1, loud: 1.1 },
    expect: { t100: [2.35, 2.78], vmax: [227, 243], latG: [2.33, 2.43], d100: [21.8, 24] },
    partNames: { scoop: 'roof scoop', flapL: 'left mudflap', flapR: 'right mudflap', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wipers', aerial: 'aerial' },
    parts: { set: 'race', ht: 1.39, y0: 0.2,
      extra: {
        // (each head lamp a part of its own on its corner of the nose, a hit there knocks it out; the tail lamps on the boot lid's face (they
        // go with it); the number plate in the rear bumper, the wipers at the windscreen's foot, the aerial on the roof's back, the scoop on
        // the roof's front edge, the rear mudflaps behind the rear wheels)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: -0.63, y: 0.645 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.98, lz: 0.63, y: 0.645 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.98, lz: -0.655, y: 0.86, on: 'trunk' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.98, lz: 0.655, y: 0.86, on: 'trunk' },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, y: 0.45, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.36, lz: -0.05, y: 0.95 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.44, lz: 0.36, f: 1.0 },
        scoop: { z: 0, th: 0.62, m: 2, r: 0.3, h: 0.08, lx: -0.08, lz: 0, f: 1 },
        flapL: { z: 2, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.767, lz: -0.86, f: 0.03 },
        flapR: { z: 3, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.767, lz: 0.86, f: 0.03 },
      },
      over: { hood: { lx: 0.67, y: 0.9 }, trunk: { lx: -0.875, y: 1.0, h: 0.12 }, fenderL: { lx: 0.576, lz: -0.96, y: 0.6 }, fenderR: { lx: 0.576, lz: 0.96, y: 0.6 },
        quarterL: { lx: -0.6, lz: -0.96, y: 0.72, h: 0.12 }, quarterR: { lx: -0.6, lz: 0.96, y: 0.72, h: 0.12 }, doorL: { lz: -0.96, y: 0.67 }, doorR: { lz: 0.96, y: 0.67 },
        mirrorL: { lx: 0.276, lz: -1.05, y: 0.98 }, mirrorR: { lx: 0.276, lz: 1.05, y: 0.98 }, wing: { lx: -0.866, y: 1.27, h: 0.25 } } },
    mounts: {
      krilo: { x: -2.0, w: 0.66, s: 0.95, front: -1.7, part: 'wing' },
      zarometi: { x: 2.172, y0: 0.645, lean: 0, zc: 0.56, yc: 0.645, s: 0.3, hosts: ['headL', 'headR'], shape: LAMPD, bulge: 0.01, ringW: 0.005, depth: 0.05, socket: 'host' },
      platisca: {},
      aero: { xf: 2.17, xr: -2.17, w: 0.62, yf: 0.2, yr: 0.27, sill: [-0.9, 0.88], ws: 0.845, ys: 0.21, lipF: [2.09, 0.2, 0.15, 0.03, 1.5], lipR: [-2.11, 0.225, 0.13, 0.045, 1.24], exh: [-0.45, 0.06] },
      hauba: { x0: 0.86, x1: 1.84, w: 0.62 },
      maska: { x: 2.172, y0: 0.6, lean: 0, yc: 0.645, w: 0.6, h: 0.08 },
      zmigavci: { front: { x: 2.172, y: 0.565, z: 0.56, w: 0.2, h: 0.022, part: 'body' }, side: { x: 1.0, y: 0.72, z: 0.89, host: 'body' },
        rear: { x: -2.172, y: 0.45, z: 0.62, part: 'bumperR' }, mirror: { x: 0.6455, y: 0.97, z: 0.9, w: 0.07, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.172, 0.34, 0.3], nose: [2.13, 0.645], intake: [2.173, 0.34, 0.8, 0.18], roof: [-0.05, 0.5], pod: [2.16, 0.56, 0.75, 0.42], part: 'bumperF' },
      zadnje_luci: { x: -2.158, zc: 0.58, yc: 0.86, w: 0.14, h: 0.3, s: 0.36, shape: [[-0.15, -0.055], [0.15, -0.055], [0.15, 0.055], [-0.15, 0.055]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.174, y: 0.74, w: 0.5, part: 'trunk' } },
      auspuh: { x: -2.19, y: 0.26, z: 0.45, r: 0.06, len: 0.22, part: 'body', valve: true },   // (z > 0: the stock pipe on the left, one big one)
      prtljaznik: { x: [-2.0, -1.62], w: 0.6, part: 'trunk' },
      vlecne_kljuke: { f: [2.173, 0.32, -0.5], r: [-2.173, 0.3, 0.3] },
      lovilci_blata: { x: [0.86, -1.665], z: [0.65, 0.86], y: [0.33, 0.07], sill: [-0.9, 0.88, 0.215, 0.845], part: 'body', parts: ['fenderL', 'fenderR', 'flapL', 'flapR'] },
      streha: { x0: -1.05, x1: -0.02, xf: -0.06, xr: -0.75 },
      stresna_zajemalka: { x: -0.02, z: 0, back: -1.0, part: 'scoop' },
      antena: { x: -0.68, z: 0.32, fin: [-1.0, 0], front: [-0.17, 0.45] },
      zaluzije: { x0: -1.6, y0: 1.01, x1: -1.1, y1: 1.33, w: 0.5 },
      ogledala: { x: 0.6, y: 0.97, z: 0.87, w: 0.09, h: 0.08, d: 0.14, z0: 0.8, fwd: 0.06, up: 0.02, sail: [[0.69, 0], [0.52, 0], [0.56, 0.24], [0.66, 0.14]] },
      vrata: { x: [-0.19, 0.79], y: [0.32, 0.9], handle: [-0.08, 0.82, 0.85, 0.13, 0.026], win: [[-0.17, 0.07], [0.62, 0.07], [0.02, 0.93], [-0.17, 0.93]], frame: [-0.2, -0.165, 0.9, 0.98] },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 }, barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.26, 0.45], x: [[-1.08, 0.0], [0.82, 1.88]] },
      nalepke: { side: [[-0.15, 0.75], [0.92, 1.52], [-1.6, -0.95]], y: [0.62, 0.84], hood: { x: [1.66, 1.86], z: [0.06, 0.4] }, roof: { x: [-1.0, -0.45] } },
      soncni_pas: { x: [0.015, 0.13], lift: 0.003, w: 0.6 }, zamasek: { x: -1.3, y: 0.8, z: 0.889, r: 0.045 }, celjusti: { r: [0.075, 0.14], a: [70, 125] },
      filter_zraka: { x: 1.35, y: 0.53, z: -0.47 }, akumulator: { x: 1.3, y: 0.4, z: 0.52 }, turbo: { x: 1.75, y: 0.45, z: 0.05 }, cip: { x: 0.6, y: 0.6, z: 0.15 },
      vzmeti: { in: 0.17, top: 0.74 }, amortizerji: { in: 0.17, top: 0.74 }, stabilizatorji: { in: 0.17, floor: 0.22 }, dim_gum: {},
    },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, the driver, the tyres in 64)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the detailed cabin, as KOLIBRI's and SKOBEC's)
      body: {
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.17, 0.81, 0.27, 0.84, 0.74, 0.95, 0.01, 'b', 0.1],       // the tail's face (the end cap): the lamps, the plate in the bumper
          [-2.0, 0.875, 0.21, 0.92, 0.79, 0.99, 0.02, 'b', 0.11],             // the boot lid's rear edge
          [-1.62, 0.885, 0.2, 0.935, 0.775, 1.005, 0.03, 'gr', 0.12],         // the rear glass's foot (the rear flare)
          [-1.08, 0.885, 0.2, 0.932, 0.64, 1.33, 0.045, 'r', 0.12],           // the roof's rear edge (the C-pillar)
          [-0.9, 0.885, 0.2, 0.93, 0.642, 1.338, 0.045, 'r', 0.12],           // the rear flare's front end
          [-0.82, 0.845, 0.2, 0.928, 0.644, 1.342, 0.045, 'r', 0.12],         // the rear door's rear edge (the doors' skin)
          [0.0, 0.845, 0.2, 0.905, 0.648, 1.345, 0.045, 'gf', 0.12],          // the windscreen's top
          [0.8, 0.845, 0.2, 0.89, 0.77, 0.925, 0.01, 'b', 0.12],              // the cowl (the front door's front edge)
          [0.88, 0.885, 0.2, 0.888, 0.775, 0.92, 0.015, 'b', 0.12],           // the front flare
          [1.88, 0.885, 0.2, 0.84, 0.77, 0.86, 0.01, 'b', 0.12],              // the bonnet's front edge
          [2.07, 0.86, 0.21, 0.76, 0.74, 0.79, 0.005, 'b', 0.12],             // the nose's shoulder
          [2.17, 0.80, 0.22, 0.70, 0.70, 0.74, 0.005, 'b', 0.11]],            // the nose's face (the end cap): the lamps, the grille, the mouth
        eye: { x: -0.3, y: 1.1, style: 'closed' },
        door: [0.8, -0.2], bumpF: 0.29, bumpR: 0.17, bumpY: [0.5, 0.6],
        crush: { x0: -1.95, x1: 0.5, z: 0.62 }, cage: true,                 // (the roof to the wing's trailing edge: the wing goes down whole with it)
        decalX: -0.62, decalY: 1.392, decalRz: 0.02, decalS: 0.5,           // (the start number on the roof, behind the scoop)
        lamps: [[2.172, 0.645, 0.56], [-2.172, 0.86, 0.58]],                // (the glow: the head lamps' lenses, the tail lamps' round elements)
      },
      // six double spokes in gold (a pair of thin arms at each of six places: the stock rim's own face; the garage's rims their own)
      wheels: { style: 'std', spokes: 6, w: 0.235, rim: GOLD, cap: [0.3, 0.3, 0.32], gap: 0.05, seg: 32, segHi: 64,
        face(fh) { const C = this.rim || GOLD; for (let k = 0; k < 6; k++) for (const e of [-1, 1]) fh.spokeQ(k / 6 * Math.PI * 2 + 0.3 + e * 0.11, fh.rr * 0.05, fh.rr * 0.2, fh.r1, C, fh.z0, fh.top);
          fh.capF(fh.rr * 0.24, fh.hi ? 8 : 6, [0.3, 0.3, 0.32], fh.zd + 0.008, 0.016); } },
      // the standard regions, but the bumpers' corners (behind the boot lid's rear edge, ahead of the nose's shoulder) go with the bumpers,
      // the boot lid is its top from the rear glass's foot back (the rear face above the bumper with it: the end cap's high part), the
      // bonnet is the cowl to its front edge between the wings (edge and crown)
      regions(std) {
        const tb = ['tuck', 'side'], out = [{ part: 'bumperR', x: [-2.3, -2.0], bands: tb }, { part: 'bumperF', x: [2.07, 2.3], bands: tb }];
        for (const r of std) out.push(r.part === 'trunk' ? Object.assign({}, r, { x: [-2.3, -1.62], bands: ['edge', 'crown'] }) : r.part === 'hood' ? Object.assign({}, r, { x: [0.8, 1.88], bands: ['edge', 'crown'] }) : r);
        return out;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.12, 0.12, 0.13], SK = [0.09, 0.09, 0.1], W = [0.95, 0.95, 0.93];
        const YEL = [0.95, 0.8, 0.15], AMB = [0.98, 0.55, 0.1], LENS = [0.88, 0.9, 0.92], GL = [0.5, 0.56, 0.66], RED = [0.78, 0.06, 0.06], REV = [0.86, 0.86, 0.88], XN = 2.17;
        // ---- the shell: painted, the sills dark between the arches, the glass (the windscreen, the side windows to the C-pillars, the rear
        //      glass), the rear face above the bumper the boot lid's ----
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? SK : K.shade(P, 0.6);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 0.665 ? G : P;
          if (kind === 'r') return (e === 2 || e === 6) && at.x > -0.95 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, cut: 0.6, low: 'bumperR', high: 'trunk' } }, glassBend: [20, 38] });
        if (K.hi) for (const sd of [-1, 1]) {   // (Visoki: the drip rail along the roof's edge, down the pillars)
          const path = [-1.6, -1.35, -1.08, -0.9, -0.82, -0.4, 0.0, 0.4, 0.78].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.018, -0.02], [0.02, 0.014], [-0.018, 0.022]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        const pr = (x, k) => L.prop(x, k), DC = L.decal;
        const F = (pts, col, dir, o) => { const a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const on = (x, s, sd, lift) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'), cr = pr(x, 'cr');
          const Q = [[w, yb], [wt, yt], [wt * 0.38, yt + cr], [0, yt + cr]], i = Math.min(2, Math.floor(s)), t = s - i, p = [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t];
          const n = [Q[i + 1][1] - Q[i][1], -(Q[i + 1][0] - Q[i][0])], nl = Math.hypot(n[0], n[1]) || 1, l = lift == null ? 0.008 : lift;
          return [x, p[1] + n[1] / nl * l, (p[0] + n[0] / nl * l) * sd]; };
        const lay = (pts, col, out, lift, o) => { const n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
            n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
          const l = Math.hypot(n[0], n[1], n[2]) * (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1) || 1, m = [n[0] / l, n[1] / l, n[2] / l];
          F(pts.map(p => [p[0] + m[0] * lift, p[1] + m[1] * lift, p[2] + m[2] * lift]), col, m, o); };
        const XC = L.secs.map(q => q.x), clipX = (Q, xa, xb) => { const cut = (R, keep, X) => { const r = [];
            for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], ia = keep(a[0]), ib = keep(b[0]); if (ia) r.push(a); if (ia !== ib) { const t = (X - a[0]) / (b[0] - a[0]); r.push([X, a[1] + (b[1] - a[1]) * t]); } }
            return r; }; return cut(cut(Q, x => x >= xa - 1e-9, xa), x => x <= xb + 1e-9, xb); };
        // (a side decal across several sections: cut at each, every piece on its own stretch of the skin)
        const side = (poly, col, lift) => { const xs = poly.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), cuts = [x0].concat(XC.filter(x => x > x0 + 0.002 && x < x1 - 0.002), [x1]);
          for (let i = 0; i < cuts.length - 1; i++) { const pc = clipX(poly, cuts[i], cuts[i + 1]); if (pc.length >= 3) DC.side(pc, col, null, lift); } };
        // ---- the pillars: the A-pillars painted down to the door's front corner (the side window's front edge sloping), the B-pillars black,
        //      the rear door window's rear edge slanting into the C-pillar; the doors' shut lines ----
        DC.band([[0.665, 0], [0.8, 0], [0.8, 1], [0, 1], [0, 0.84], [0.2, 0.79], [0.4, 0.705], [0.55, 0.54], [0.62, 0.35]], P, null, 0.008);
        DC.band([[-0.235, 0], [-0.165, 0], [-0.165, 1], [-0.235, 1]], B, null, 0.008);
        DC.band([[-0.95, 0.6], [-0.95, 1], [-0.8, 1]], P, null, 0.008);
        for (const x of [0.8, -0.2, -0.82]) DC.side([[x - 0.006, 0.22], [x + 0.006, 0.22], [x + 0.006, 0.9], [x - 0.006, 0.9]], D, null, 0.009);
        K.deli('soncni_pas', () => { for (const [a, b] of [[-0.52, -0.2], [-0.2, 0.2], [0.2, 0.52]]) DC.top([[0.005, a * 0.95], [0.14, a], [0.14, b], [0.005, b * 0.95]], S, 0.01); });   // the sun strip
        // ---- the livery: the white band slanting up and back across the rear doors onto the rear wings, the thin yellow line over the sills ----
        side([[-0.24, 0.34], [-0.46, 0.34], [-1.18, 0.9], [-0.96, 0.9]], S, 0.008);
        side([[XA + 0.01, 0.3], [XB - 0.01, 0.3], [XB - 0.01, 0.325], [XA + 0.01, 0.325]], YEL, 0.009);
        // the number panels on the front doors, the handles (the garage's doors in their place: mounts.vrata, the number panels on them); the
        // rear doors' handles in the body
        const nums = (handles) => { for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', h = sd < 0 ? 'doorL' : 'doorR';
          K.number(0.3, 0.66, sd * (pr(0.3, 'w') + 0.01), 0.22, { dir: f, w: 0.36, host: h });
          if (handles) K.rect(-0.08, 0.82, sd * (pr(-0.08, 'w') + 0.008), 0.15, 0.028, B, { dir: f, host: h }); } };
        const vrata = K.deli('vrata', () => nums(true), (n) => { if (n) nums(false); });
        for (const sd of [-1, 1]) K.rect(-0.72, 0.82, sd * (pr(-0.72, 'w') + 0.008), 0.15, 0.028, B, { dir: sd < 0 ? '-z' : 'z' });
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek', 'streha']) K.deli(id, () => {});   // (stock: none; the garage's over the livery, the fuel cap, the roof)

        // ---- the nose: the rounded-rectangle head lamps (a dark bezel, the glass, two equal round lenses in each), the narrow orange
        //      indicators under them, the slim grille with two slats between them; the bumper's big mesh mouth, the corner openings with the
        //      fog lamps, the splitter ----
        const HL = (sd) => sd < 0 ? 'headL' : 'headR';
        // (each lamp a part of its own: headL, headR; the garage's lamp in the round lenses' place, K.deli, mounts.zarometi, the bezel and the
        // glass round it in that lamp's colours: DELI.lampLook)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const z of [0.5, 0.62]) K.headLamp(XN + 0.008, 0.645, sd * z, 0.042, { n: K.hi ? 10 : 8, col: LENS, host: HL(sd) }); },
          (zn) => { const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null, BZ = LK ? LK.ring : B, L1 = LK ? K.mix(GL, LK.col, 0.6) : GL;
            for (const sd of [-1, 1]) { const o = { host: HL(sd) };
              lay(rrect(0.042).map(([u, v]) => [XN + 0.001, 0.645 + v, sd * (0.56 + u)]), BZ, [1, 0, 0], 0.003, o);   // (the bezel)
              lay(LAMP.map(([u, v]) => [XN + 0.001, 0.645 + v, sd * (0.56 + u)]), L1, [1, 0, 0], 0.005, o); } });   // (the glass)
        K.deli('maska', () => K.grille(XN + 0.003, 0.645, 0, 0.6, 0.07, { slats: 2, col: [0.03, 0.03, 0.035], slatCol: [0.22, 0.22, 0.24] }));   // the slim grille (the garage's: mounts.maska)
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(XN + 0.004, 0.565, sd * 0.56, 0.2, 0.022, AMB, { dir: 'x' });   // the indicators under the lamps
          K.rect(1.0, 0.72, sd * (pr(1.0, 'w') + 0.004), 0.06, 0.025, AMB, { dir: sd < 0 ? '-z' : 'z' }); } });   // the side repeaters (the garage's: mounts.zmigavci)
        let vk = 0, hb = 0;
        K.part('bumperF', () => {
          K.grille(XN + 0.003, 0.34, 0, 0.8, 0.18, { slats: 3, col: [0.03, 0.03, 0.035], slatCol: [0.22, 0.22, 0.24] });   // the big mesh mouth
          for (const sd of [-1, 1]) { K.rect(XN + 0.002, 0.34, sd * 0.62, 0.14, 0.12, B, { dir: 'x' });   // the corner openings
            K.headLamp(XN + 0.006, 0.34, sd * 0.62, 0.04, { n: 8, ring: null, col: [0.9, 0.9, 0.82] }); }   // the fog lamps in them
          vk = K.deli('vlecne_kljuke', () => K.rect(XN + 0.006, 0.32, -0.5, 0.045, 0.05, K.rgb(0xe8261c)));   // the towing strap (the garage's tow points: both bumpers')
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's rally lamps on the bumper or the nose: mounts.relijske_luci)
        }, { hinge: [[2.15, 0.3, -0.6], [2.15, 0.3, 0.6]] });
        // the splitter, the black lip under the rear bumper (the big pipe through it; the garage's kit in their place: mounts.aero)
        K.deli('aero', () => { K.box(2.09, 0.2, 0, 0.15, 0.03, 1.5, 0, B, null, true, { part: 'bumperF' }); K.box(-2.11, 0.225, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: the intercooler scoop in its middle (split by an upright rib: a slot each side), the vents beside it ----
        const ring = (x, hw, h) => { const y0 = L.topY(x, 0) - 0.012; return [[x, y0, -hw], [x, y0 + h, -hw * 0.75], [x, y0 + h, hw * 0.75], [x, y0, hw]]; };
        K.part('hood', () => {
          hb = K.deli('hauba', () => {   // (the garage's bonnet top: mounts.hauba)
            K.skin([ring(1.62, 0.2, 0.075), ring(1.15, 0.17, 0.012)], P, D, P);
            K.box(1.6, L.topY(1.6, 0) - 0.012, 0, 0.06, 0.075, 0.022, 0, P);   // (the rib across the mouth)
            for (const sd of [-1, 1]) F([on(1.55, 1.35, sd, 0.006), on(1.25, 1.4, sd, 0.006), on(1.25, 1.6, sd, 0.006), on(1.55, 1.55, sd, 0.006)], D, [0, 1, 0]); });
        }, { hinge: [[0.82, 0.915, -0.6], [0.82, 0.915, 0.6]] });
        // ---- the tail: the horizontal lamp housings on the boot lid's face, two round red elements in each (the reversing lamp between
        //      them), the plate in the bumper, the one big exhaust on the left, a towing strap on the right ----
        // (the garage's lamps in the lit elements' place, mounts.zadnje_luci: the housings stay)
        const tails = (lit) => { for (const sd of [-1, 1]) { const h = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.172, 0.86, sd * 0.58, 0.3, 0.11, D, { dir: '-x', host: h });
          if (lit) { for (const z of [0.5, 0.66]) K.tailLamp(-2.175, 0.86, sd * z, 0.09, 0.09, { round: true, n: K.hi ? 10 : 8, host: h });
            K.rect(-2.175, 0.86, sd * 0.58, 0.05, 0.05, REV, { dir: '-x', host: h }); } } };
        K.deli('zadnje_luci', () => tails(true), (n) => { if (n) tails(false); });
        K.face([[-2.176, 0.40, -0.21], [-2.176, 0.40, 0.21], [-2.173, 0.51, 0.21], [-2.173, 0.51, -0.21]], W, { part: 'plate' });   // the plate in the bumper (a part of its own, on it)
        K.part('bumperR', () => {
          K.rect(-2.172, 0.31, 0, 1.3, 0.08, D, { dir: '-x' });   // the dark valance
          K.deli('auspuh', () => K.exhaust(-2.19, 0.26, -0.45, 0.06, 0.22, { n: K.hi ? 8 : 6 }));   // (the garage's in its place: mounts.auspuh, mirrored)
          if (!vk) K.rect(-2.18, 0.3, 0.3, 0.045, 0.05, K.rgb(0xe8261c), { dir: '-x' });          // the towing strap
        }, { hinge: [[-2.15, 0.35, -0.6], [-2.15, 0.35, 0.6]] });
        // ---- the wing: one plane high on two legs over the boot lid, slanted endplates (a face each way) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          for (const sd of [-1, 1]) { const y0 = L.topY(-1.86, sd * 0.32); K.box(-1.86, y0 - 0.01, sd * 0.32, 0.14, 1.26 - y0, 0.02, 0, D); }
          K.wingPlank(-1.7, 1.25, -2.05, 1.285, 0.03, -0.66, 0.66, P);
          for (const sd of [-1, 1]) for (const k of [-1, 1]) F([[-1.66, 1.2], [-1.96, 1.2], [-2.1, 1.33], [-1.8, 1.34]].map(([x, y]) => [x, y, sd * 0.67 + k * 0.006]), P, [0, 0, k]);
        }), { noCrush: true, hinge: [[-1.86, 1.01, -0.32], [-1.86, 1.01, 0.32]] });
        // ---- the roof scoop at the roof's front edge ----
        K.part('scoop', () => K.deli('stresna_zajemalka', () => K.skin([ring(-0.02, 0.13, 0.055), ring(-0.36, 0.1, 0.01)], P, D, P)), { noCrush: true });   // (the garage's: mounts.stresna_zajemalka)
        // (stock: none; the garage's boot lid over its panel, the louvres over the rear glass: mounts.prtljaznik, mounts.zaluzije)
        K.part('trunk', () => { K.deli('prtljaznik', () => {}); K.deli('zaluzije', () => {}); });
        // ---- the mudflaps (a face each way): behind the front wheels (the fenders'), behind the rear ones (their own parts) ----
        const flap = (x, y, z, w, h) => { K.rect(x + 0.006, y, z, w, h, S, { dir: 'x' }); K.rect(x - 0.006, y, z, w, h, S, { dir: '-x' }); };
        K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) {   // (the garage's in their places and parts: mounts.lovilci_blata)
          K.part(sd < 0 ? 'fenderL' : 'fenderR', () => flap(0.86, 0.18, sd * 0.76, 0.2, 0.26));
          K.part(sd < 0 ? 'flapL' : 'flapR', () => flap(-1.665, 0.19, sd * 0.77, 0.22, 0.3), { noDent: true });
        } });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'flapL' : 'flapR', [-1.665, 0.33, sd * 0.66], [-1.665, 0.33, sd * 0.88]);
        // ---- the mirrors, the wipers ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.6, 0.97, sd * 0.93, { col: P, w: 0.09, h: 0.08, d: 0.14, z0: sd * 0.82, crack: 1 }); });   // (the garage's: mounts.ogledala)
        for (const z of [-0.38, 0.18]) K.bar([0.83, 0.945, z - 0.26], [0.76, 0.975, z + 0.26], 0.01, B, { n: 3, part: 'wiperFront' });   // (a part: both blades come off together)
        // ---- the dashboard's top under the windscreen (matte, the lining's colour) ----
        K.part('body', () => { const U = [0, 1, 0];
          F([[0.79, 0.9, -0.62], [0.79, 0.92, -0.27], [0.35, 0.86, 0], [0.35, 0.8, -0.62]], K.lining, U); F([[0.79, 0.92, -0.27], [0.79, 0.92, 0.27], [0.35, 0.86, 0]], K.lining, U);
          F([[0.79, 0.92, 0.27], [0.79, 0.9, 0.62], [0.35, 0.8, 0.62], [0.35, 0.86, 0]], K.lining, U); }, { noCrush: true });
        // ---- hinges: the boot lid at the rear glass's foot, the doors at their front edges ----
        K.hinge('trunk', [-1.63, 1.0, -0.5], [-1.63, 1.0, 0.5]);
        K.hinge('doorL', [0.79, 0.4, -0.84], [0.79, 0.85, -0.84]); K.hinge('doorR', [0.79, 0.4, 0.84], [0.79, 0.85, 0.84]);
        // ---- the underbody (the inner block): a black floor pan, narrowed between the wheels over the axles ----
        { const A = K.arches, xs = [-2.0, A[1].x - A[1].half, A[1].x + A[1].half, A[0].x - A[0].half, A[0].x + A[0].half, 2.05], wn = K.hw - 0.16;
          K.part('body', () => { for (let i = 0; i < 5; i++) { const x0 = xs[i], x1 = xs[i + 1], y = Math.max(pr(x0, 'yb'), pr(x1, 'yb')) + 0.012, w = i % 2 ? wn : Math.min(pr(x0, 'w'), pr(x1, 'w')) - 0.05;
            F([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); } }, { noCrush: true, inner: true }); }
        // ---- the front's structure behind the bumper: the radiator support, the radiator's fins, the rails' ends, the crash bar; the tail's
        //      panel and its bar; round the boxer the battery (Visoki: the air filter's drum, the strut tops, the brake fluid's reservoir) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.98, 0.42, 0, 1.3, 0.34, K.shade(P, 0.62), od('x'));
          for (const y of [0.3, 0.37, 0.44]) K.rect(2.05, y, 0, 1.0, 0.014, [0.42, 0.44, 0.47], od('x'));
          for (const sd of [-1, 1]) K.rect(2.04, 0.34, sd * 0.45, 0.14, 0.08, ST, od('y'));
          K.rect(2.12, 0.32, 0, 1.4, 0.1, ST, od('x'));
          K.rect(-1.98, 0.48, 0, 1.4, 0.3, K.shade(P, 0.62), od('-x')); K.rect(-2.1, 0.36, 0, 1.4, 0.1, ST, od('-x'));
          K.deli('akumulator', () => K.box(1.3, 0.4, 0.52, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => { if (K.hi) K.cyl([1.35, 0.55, -0.47], [1.35, 0.69, -0.47], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)); });
          K.box(1.56, 0.645, 0, 0.26, 0.07, 0.46, 0, [0.6, 0.61, 0.64], [0.34, 0.35, 0.37], true, o);   // (the intercooler on the boxer under the bonnet's scoop: the turbo's pipe and the filter's duct end in it)
          if (K.hi) { for (const sd of [-1, 1]) K.box(1.25, 0.5, sd * 0.6, 0.1, 0.28, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
            K.box(0.95, 0.64, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
        // ---- Visoki: the small details. The handles' grips; the bonnet's shut lines and its pins; the boot lid's over the bumper; the plate
        //      framed, dark bars for its characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.08, 0.812, sd * (pr(-0.08, 'w') + 0.012), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) { DC.top([0.82, 1.86, 1.86, 0.82].map((x, i) => [x, sd * (pr(x, 'wt') - (i < 2 ? 0.012 : 0.02))]), D, 0.004);
            if (!hb) K.rect(1.82, L.topY(1.82, sd * 0.5) + 0.004, sd * 0.5, 0.045, 0.045, B, { dir: 'y', part: 'hood' }); }
          K.rect(-2.173, 0.605, 0, 1.2, 0.006, D, { dir: '-x', part: 'trunk' });
          K.rect(-2.1745, 0.455, 0, 0.44, 0.12, D, { dir: '-x', part: 'plate' }); for (let i = 0; i < 4; i++) K.rect(-2.1775, 0.455, (i - 1.5) * 0.09, 0.05, 0.05, [0.16, 0.17, 0.2], { dir: '-x', part: 'plate' });
        }
        // the aerial on the roof's back (a part of its own; the garage's in its place: mounts.antena)
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.68, 0.32);
          K.box(-0.68, y0 - 0.004, 0.32, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-0.68, y0 + 0.012, 0.32], [-0.98, y0 + 0.3, 0.32], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        if (K.hi) K.driver(-0.35, 1.06, -0.36, { inner: true, r: 0.12, lean: 0.3, hands: [0.135, 0.87, 0.16], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): a gravel rally car's stripped cabin of the early 2000s. The bare shell's floor and tunnel in the
        //      body's colour, the flocked dashboard with the driver's hooded binnacle (a white-faced rev counter, a display, a boost gauge,
        //      the shift lamps on its edge), the switch panel in the middle (two gauges, the master switch, toggles, the start button), the
        //      co-driver's trip meter; the dished suede wheel on its long column, two winged buckets with their harnesses to the bar on the
        //      main hoop, the tall sequential lever and the upright hydraulic hand brake, the floor-hinged pedals on a heel plate, the
        //      co-driver's foot rest, an extinguisher, flat door panels with a pull strap and a pocket; behind the hoop the bulkhead and the
        //      shelf. Then the roll cage, the flat four low in the bay, the spare in the boot.
        //      (nothing hangs from the roof and nothing stands over the old seats' backs: the roof's crush field stays as it was) ----
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), BK = [-1, 0, 0], UP = [0, 1, 0], DZ = -0.36;
          const SH = K.shade(P, 0.55), FL = [0.1, 0.1, 0.11], PL2 = [0.17, 0.17, 0.18], PL3 = [0.25, 0.25, 0.27], CF = [0.045, 0.045, 0.05], ALU = [0.62, 0.63, 0.66], ALU2 = [0.42, 0.43, 0.46];
          const SEAT = [0.1, 0.1, 0.11], SEAT2 = [0.23, 0.23, 0.25], BELT = [0.78, 0.1, 0.08], WH = [0.92, 0.92, 0.9], LCD = [0.5, 0.72, 0.34], NEED = [0.88, 0.14, 0.08];
          const q = (x, y0, y1, z0, z1, col, fw) => F([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, fw === null ? [1, 0, 0] : BK, IN);   // (a flat panel facing the seats; null: facing ahead)
          // the floor (narrower between the rear tubs), the toe board, the tunnel
          F([[-0.85, 0.25, -0.78], [0.62, 0.25, -0.78], [0.62, 0.25, 0.78], [-0.85, 0.25, 0.78]], SH, UP, IN);
          F([[-1.3, 0.25, -0.6], [-0.85, 0.25, -0.6], [-0.85, 0.25, 0.6], [-1.3, 0.25, 0.6]], SH, UP, IN);
          F([[0.62, 0.25, -0.78], [0.62, 0.25, 0.78], [0.82, 0.62, 0.78], [0.82, 0.62, -0.78]], SH, [-1, 0.5, 0], IN);
          K.box(-0.05, 0.25, 0, 1.6, 0.13, 0.22, 0, SH, SH, true, IN);
          // the dashboard under its top: a flocked shell across the car, a little higher in the middle
          const prof = (z, h) => [[0.82, 0.885], [0.52, 0.82 + h], [0.36, 0.775 + h], [0.335, 0.72], [0.38, 0.64], [0.6, 0.6], [0.82, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([prof(-0.79, 0), prof(-0.2, 0.04), prof(0.2, 0.04), prof(0.79, 0)], FL, FL, FL, IN);
          // a dial: its rim, its face, the ticks round it, the needle (a: 0 to the right, pi to the left)
          const dial = (x, y, z, r, face, tick, nt, na, rim) => { if (rim) K.discX(x, y, z, r + 0.006, 8, ALU, -1, IN); K.discX(x - 0.002, y, z, r, 8, face, -1, IN);
            const at = (a, k, w) => [x - 0.0035, y + Math.sin(a) * r * k + Math.cos(a) * w, z + Math.cos(a) * r * k - Math.sin(a) * w];
            for (let i = 0; i < nt; i++) { const a = Math.PI * (1.25 - i * 1.5 / (nt - 1)); F([at(a, 0.68, -0.0028), at(a, 0.68, 0.0028), at(a, 0.95, 0.0028), at(a, 0.95, -0.0028)], tick, BK, IN); }
            F([at(na, -0.12, -0.005), at(na, -0.12, 0.005), at(na, 0.88, 0)].map(p => [p[0] - 0.001, p[1], p[2]]), NEED, BK, IN); };
          // the driver's binnacle: the hood, the carbon panel in it, the rev counter in the middle, the display on its left, the boost gauge
          K.box(0.45, 0.8, DZ, 0.2, 0.1, 0.34, 0, FL, FL, true, IN);
          q(0.349, 0.808, 0.892, DZ - 0.16, DZ + 0.16, CF);
          dial(0.347, 0.85, DZ, 0.034, WH, CF, 5, Math.PI * 0.3, true);
          q(0.347, 0.828, 0.874, DZ - 0.15, DZ - 0.055, [0.3, 0.3, 0.32]); q(0.3455, 0.834, 0.868, DZ - 0.143, DZ - 0.062, LCD);
          q(0.344, 0.846, 0.856, DZ - 0.136, DZ - 0.085, [0.12, 0.2, 0.1]);
          dial(0.347, 0.85, DZ + 0.1, 0.022, PL2, WH, 3, Math.PI * 0.75);
          if (K.hi) { const SL = [[0.2, 0.8, 0.25], [0.2, 0.8, 0.25], [0.95, 0.8, 0.15], [0.95, 0.8, 0.15], [0.9, 0.15, 0.1]];   // (the shift lamps on the hood's edge)
            K.box(0.362, 0.9, DZ, 0.03, 0.018, 0.13, 0, CF, CF, true, IN); for (let i = 0; i < 5; i++) q(0.346, 0.903, 0.914, DZ - 0.058 + i * 0.024, DZ - 0.042 + i * 0.024, SL[i]); }
          // the switch panel in the middle: an aluminium plate with a carbon face; the oil and water gauges, the red master switch, the
          // toggles, the breakers' strip, the green start button
          q(0.329, 0.6, 0.8, -0.14, 0.16, ALU); q(0.327, 0.607, 0.793, -0.133, 0.153, CF);
          for (const z of [-0.075, -0.005]) dial(0.325, 0.75, z, 0.023, PL2, WH, 3, Math.PI * (z < -0.05 ? 0.6 : 0.35));
          K.cyl([0.327, 0.75, 0.085], [0.3, 0.75, 0.085], 0.017, [0.82, 0.1, 0.08], inn({ capA: null }));
          F([[0.299, 0.745, 0.08], [0.299, 0.745, 0.09], [0.299, 0.782, 0.09], [0.299, 0.782, 0.08]], [0.82, 0.1, 0.08], BK, IN);
          for (let i = 0; i < 4; i++) q(0.3255, 0.684, 0.708, -0.096 + i * 0.045, -0.084 + i * 0.045, ALU);
          q(0.325, 0.628, 0.65, -0.11, 0.06, PL3); K.discX(0.325, 0.69, 0.105, 0.016, 6, [0.2, 0.75, 0.3], -1, IN);
          // the co-driver's trip meter on the dashboard's edge: two lit displays, the keys under them
          K.box(0.335, 0.8, 0.4, 0.07, 0.085, 0.25, 0, PL2, PL2, true, IN);
          for (const z of [0.345, 0.455]) q(0.2985, 0.84, 0.872, z - 0.045, z + 0.045, LCD);
          q(0.2985, 0.812, 0.826, 0.3, 0.5, PL3);
          if (K.hi) { K.bar([0.4, 0.8, 0.68], [0.3, 0.94, 0.62], 0.006, PL3, inn({ n: 3 })); K.bar([0.3, 0.94, 0.62], [0.2, 0.9, 0.57], 0.006, PL3, inn({ n: 3 }));   // (the map lamp on its stalk)
            K.cyl([0.21, 0.905, 0.575], [0.17, 0.885, 0.555], 0.018, FL, inn({ n: 5, capB: [0.95, 0.9, 0.7] })); }
          // the wheel: a dished three-spoke suede rim (the yellow mark at its top) well back on a long column
          { const C = [0.14, 0.86, DZ], ax = [0.94, -0.342], R = 0.165, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, k, d) => [C[0] + Math.sin(a) * e2[0] * k + ax[0] * d, C[1] + Math.sin(a) * e2[1] * k + ax[1] * d, C[2] + Math.cos(a) * k];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([k, d]) => at(a, k, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            { const a = Math.PI / 2, k = 0.951, d = -rr * 0.8 - 0.002; F([at(a - 0.1, (R - rr) * k, d), at(a + 0.1, (R - rr) * k, d), at(a + 0.1, (R + rr) * k, d), at(a - 0.1, (R + rr) * k, d)], YEL, [-ax[0], -ax[1], 0], IN); }
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0.04), at(a, R - rr, 0), 0.011, ALU2, inn());
            K.cyl(at(0, 0, 0.03), at(0, 0, 0.06), 0.042, FL, inn({ n: 6, capA: PL3 }));
            K.cyl(at(0, 0, 0.06), at(0, 0, 0.25), 0.026, PL2, inn({ n: 6, capA: null, capB: null })); }
          // the buckets: the cushion between its thigh bolsters, the back with its side bolsters, the head rest between its wings; the
          // harness over the back to the bar on the main hoop, the lap belt
          K.bar([-0.75, 0.92, -0.538], [-0.75, 0.92, 0.538], 0.022, [0.78, 0.79, 0.82], inn());
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.3, bk = (t, dz, l) => [x0 - 0.17 - 0.1 * t + 0.984 * l, 0.44 + 0.56 * t + 0.176 * l, z + dz];
            const cs = (x) => [[-0.225, 0.27], [-0.225, 0.51], [-0.165, 0.51], [-0.165, 0.46], [0.165, 0.46], [0.165, 0.51], [0.225, 0.51], [0.225, 0.27]].map(([dz, y]) => [x, y, z + dz]);
            K.skin([cs(x0 - 0.21), cs(x0 + 0.26)], (k, e) => e === 3 ? SEAT2 : SEAT, null, null, IN);
            for (const [z0, z1, y1] of [[-0.225, -0.165, 0.51], [-0.165, 0.165, 0.46], [0.165, 0.225, 0.51]]) q(x0 + 0.26, 0.27, y1, z + z0, z + z1, SEAT, null);
            K.plate([bk(0, -0.17, 0), bk(0, 0.17, 0), bk(1, 0.16, 0), bk(1.286, 0.11, 0), bk(1.286, -0.11, 0), bk(1, -0.16, 0)], 0.08, SEAT, IN);
            F([bk(0.06, -0.11, 0.042), bk(0.06, 0.11, 0.042), bk(0.9, 0.1, 0.042), bk(0.9, -0.1, 0.042)], SEAT2, [1, 0.2, 0], IN);
            for (const s2 of [-1, 1]) { const zz = z + s2 * 0.185, zw = z + s2 * 0.135, zb = z + s2 * 0.075;
              K.plate([[x0 - 0.19, 0.47, zz], [x0 - 0.05, 0.52, zz], [x0 - 0.16, 0.9, zz], [x0 - 0.29, 0.93, zz]], 0.05, SEAT, IN);
              for (const d of [-1, 1]) F([[x0 - 0.27, 0.98, zw], [x0 - 0.13, 1.03, zw], [x0 - 0.3, 1.155, zw]], SEAT, [0, 0, d], IN);   // (the head rest's wing)
              F([bk(0.08, s2 * 0.075 - 0.022, 0.048), bk(0.08, s2 * 0.075 + 0.022, 0.048), bk(1, s2 * 0.075 + 0.022, 0.048), bk(1, s2 * 0.075 - 0.022, 0.048)], BELT, [1, 0.2, 0], IN);
              F([[x0 - 0.3, 1.003, zb - 0.022], [x0 - 0.3, 1.003, zb + 0.022], [-0.75, 0.945, zb + 0.022], [-0.75, 0.945, zb - 0.022]], BELT, UP, IN); }
            F([[x0 - 0.1, 0.464, z - 0.165], [x0 - 0.04, 0.464, z - 0.165], [x0 - 0.04, 0.464, z + 0.165], [x0 - 0.1, 0.464, z + 0.165]], BELT, UP, IN);
            F([[x0 - 0.105, 0.468, z - 0.03], [x0 - 0.035, 0.468, z - 0.03], [x0 - 0.035, 0.468, z + 0.03], [x0 - 0.105, 0.468, z + 0.03]], ALU, UP, IN); }
          // between the seats: the plate on the tunnel, the tall sequential lever with its white knob, the upright hydraulic hand brake
          K.box(0.06, 0.38, 0, 0.32, 0.035, 0.17, 0, CF, CF, true, IN);
          K.bar([0.14, 0.41, -0.02], [0.06, 0.8, -0.1], 0.011, ALU, inn());
          K.cyl([0.064, 0.78, -0.096], [0.05, 0.85, -0.11], 0.023, WH, inn({ n: 5 }));
          K.bar([-0.02, 0.41, 0.035], [-0.06, 0.74, 0.035], 0.012, ALU, inn());
          K.cyl([-0.057, 0.71, 0.035], [-0.068, 0.8, 0.035], 0.018, FL, inn({ n: 5 }));
          // the feet: the heel plate and the three floor-hinged pedals, the co-driver's foot rest; an extinguisher under the co-driver's knees
          F([[0.28, 0.254, DZ - 0.24], [0.62, 0.254, DZ - 0.24], [0.62, 0.254, DZ + 0.22], [0.28, 0.254, DZ + 0.22]], ALU, UP, IN);
          for (const [dz, w, h] of [[-0.12, 0.032, 0.42], [-0.01, 0.032, 0.42], [0.1, 0.024, 0.46]]) F([[0.63, 0.29, DZ + dz - w], [0.63, 0.29, DZ + dz + w], [0.67, h, DZ + dz + w], [0.67, h, DZ + dz - w]], ALU2, [-0.9, 0.3, 0], IN);
          F([[0.44, 0.26, 0.15], [0.44, 0.26, 0.6], [0.64, 0.42, 0.6], [0.64, 0.42, 0.15]], ALU, [-1, 1, 0], IN);
          K.cyl([0.14, 0.308, 0.2], [0.14, 0.308, 0.5], 0.055, [0.8, 0.09, 0.07], inn({ n: 5, capB: CF }));
          // the front doors' flat panels (each leaves with its door): the pocket under its rail, the red pull strap, the release, the winder
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.8, dir = sd < 0 ? 'z' : '-z', oo = (zz) => [zz, { dir, inner: true, host }];
            K.rect(0.3, 0.57, ...oo(z).slice(0, 1), 0.94, 0.62, FL, oo(z)[1]);
            K.rect(0.42, 0.42, z - sd * 0.003, 0.42, 0.2, CF, oo(z)[1]); K.rect(0.42, 0.527, z - sd * 0.004, 0.44, 0.014, PL3, oo(z)[1]);
            K.rect(0.02, 0.76, z - sd * 0.003, 0.17, 0.03, BELT, oo(z)[1]); K.rect(-0.1, 0.83, z - sd * 0.003, 0.09, 0.028, ALU, oo(z)[1]);
            K.bar([0.36, 0.72, z - sd * 0.004], [0.42, 0.66, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); }
          // the rear doors' bare panels, the bulkhead behind the main hoop, the shelf under the rear glass
          for (const sd of [-1, 1]) K.rect(-0.51, 0.57, sd * 0.8, 0.6, 0.62, FL, { dir: sd < 0 ? 'z' : '-z', inner: true });
          K.rect(-1.3, 0.59, 0, 1.2, 0.68, SH, Object.assign({ dir: 'x' }, IN));
          F([[-1.3, 0.93, -0.76], [-1.3, 0.93, 0.76], [-1.62, 0.93, 0.74], [-1.62, 0.93, -0.74]], SH, UP, IN); }
        const CG = [0.78, 0.79, 0.82], cy = 1.3, xh = -0.75;
        K.cage([[[xh, 0.3, -0.6], [xh, cy, -0.5]], [[xh, 0.3, 0.6], [xh, cy, 0.5]], [[xh, cy, -0.5], [xh, cy, 0.5]], [[xh, 0.3, -0.6], [xh, cy, 0.5]], [[xh, 0.3, 0.6], [xh, cy, -0.5]],
          [[0.72, 0.7, -0.62], [0.05, cy, -0.47]], [[0.72, 0.7, 0.62], [0.05, cy, 0.47]], [[0.05, cy, -0.47], [xh, cy, -0.5]], [[0.05, cy, 0.47], [xh, cy, 0.5]],
          [[xh, 0.4, -0.66], [0.6, 0.4, -0.66]], [[xh, 0.4, 0.66], [0.6, 0.4, 0.66]], [[xh, cy, -0.5], [-1.55, 0.62, -0.6]], [[xh, cy, 0.5], [-1.55, 0.62, 0.6]]], 0.022, CG, { n: 4, noCrush: true, noDent: true });
        K.engine(1.55, 0.3, 0, { l: 0.5, w: 0.72, h: 0.34 });
        K.tyre(-1.8, 0.37, 0, { axis: 'y', w: 0.2, inner: true, part: 'body' });   // the spare wheel lying in the boot
      },
    },
  });
})();
