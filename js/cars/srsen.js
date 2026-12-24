/* Vehicle 'srsen' — SRŠEN 3: a modern Formula car one class below the top one, a six-cylinder turbo behind the driver. Signature
   features: 1) the halo over the driver's head, 2) a long, low nose on a three-element front wing, 3) round side pods with an undercut, 4) the
   roll hoop with its triangular intake over the head, 5) a rear wing with square endplates on two pylons, a beam wing under it. L 5.10 W 1.90 H 1.01,
   wheelbase 3.15, overhangs F 0.85 R 1.10 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // The garage's layers (crte, nalepke) on a car without a loft, as HUDOURNIK's (js/cars/hudournik.js): K.mainDecal, K.decal and K.topY for their build, over the skins' own rings (8 points: the
  // sides' faces 0-1-2 and 4-5-6, the top's 2-3-4). A layer's polygon is cut at each face and laid on its plane, lifted along its normal.
  // Up the sides v runs about each skin's own middle line (v 0.4 on it): a band follows the falling pods and the cover over them.
  function skinLayer(K, R) {
    const MID = 0.4, pods = [-1, 1].map(s => R.podRings(s)), lerp = (a, b, t) => a + (b - a) * t;
    const span = (S, x) => { const A = S[0][0][0] > S[S.length - 1][0][0] ? S.slice().reverse() : S; let i = 0; while (i < A.length - 2 && x > A[i + 1][0][0]) i++;
      return [A[i], A[i + 1], Math.max(0, Math.min(1, (x - A[i][0][0]) / (A[i + 1][0][0] - A[i][0][0])))]; };
    const topSkin = (x) => x >= 1.35 ? R.NOSE : x > -0.355 ? R.TUB : R.COVER;
    const at = (x, i, c) => { const [a, b, t] = span(topSkin(x), x); return lerp(a[i][c], b[i][c], t); };   // (a ring's point at x)
    const topY = (x, z) => lerp(at(x, 3, 1), at(x, 4, 1), Math.min(1, Math.abs(z) / at(x, 4, 2)));
    const prop = (x, key) => key === 'yt' ? at(x, 3, 1) : key === 'ybelt' ? at(x, 4, 1) : key === 'cr' ? 0 : at(x, 4, 2) - (key === 'w' ? 0.012 : 0);   // (w: the mirrors' feet, 12 mm out from it, on the edge)
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const clip = (P, U) => { const sg = Math.sign((U[1][0] - U[0][0]) * (U[2][1] - U[0][1]) - (U[1][1] - U[0][1]) * (U[2][0] - U[0][0]));   // (P cut to the convex U)
      for (let i = 0; i < U.length && P.length; i++) { const a = U[i], b = U[(i + 1) % U.length], f = (p) => sg * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), out = [];
        for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length], fp = f(p), fq = f(q); if (fp >= 0) out.push(p); if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } }
        P = out; } return P; };
    const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
    // one flat face of a skin: V its corners, U the same in the layer's plane, out its outside
    const lay = (poly, V, U, out, col, lift, part) => { const pc = clip(poly, U); if (pc.length < 3 || area(pc) < 2e-6) return;
      const e1 = sub(V[1], V[0]), e2 = sub(V[2], V[0]), n0 = cross(e1, e2), k = (dot(n0, out) < 0 ? -1 : 1) / Math.hypot(...n0), n = n0.map(q => q * k);
      const ux = U[1][0] - U[0][0], uy = U[1][1] - U[0][1], vx = U[2][0] - U[0][0], vy = U[2][1] - U[0][1], det = ux * vy - uy * vx;
      const Q = pc.map(([p, q]) => { const dx = p - U[0][0], dy = q - U[0][1], a = (dx * vy - dy * vx) / det, b = (ux * dy - uy * dx) / det; return [0, 1, 2].map(i => V[0][i] + e1[i] * a + e2[i] * b + n[i] * lift); });
      let m = [0, 0, 0]; for (let i = 1; i < Q.length - 1; i++) { const c = cross(sub(Q[i], Q[0]), sub(Q[i + 1], Q[0])); m = m.map((q, j) => q + c[j]); }
      K.face(dot(m, n) < 0 ? Q.reverse() : Q, col, { part }); };
    // a face of four corners: whole when it is flat to 1.5 mm, else in the two triangles the skin draws
    const quad = (poly, V, toU, out, col, lift, part) => { const n = cross(sub(V[1], V[0]), sub(V[2], V[0])), off = Math.abs(dot(n, sub(V[3], V[0]))) / Math.hypot(...n);
      for (const T of off < 0.0015 ? [V] : [[V[0], V[1], V[2]], [V[0], V[2], V[3]]]) lay(poly, T, T.map(toU), out, col, lift, part); };
    const each = (S, e, fn) => { for (let k = 0; k < S.length - 1; k++) { const A = S[k], B = S[k + 1]; fn([A[e], B[e], B[e + 1], A[e + 1]], A, B); } };
    const LD = { prop, topY,
      side(poly, col, sides, lift) {
        for (const sd of sides || [-1, 1]) for (const [S, part] of [[R.NOSE, 'nose'], [R.TUB, 'body'], [pods[sd < 0 ? 0 : 1], sd < 0 ? 'podL' : 'podR'], [R.COVER, 'cover']])
          for (const e of sd < 0 ? [0, 1] : [4, 5]) each(S, e, (V, A, B) => {
            if (S === R.TUB && A[0][0] < 0.5) return;   // (the tub beside the pods: hidden)
            const up = S === R.COVER ? 0.1 : 0, mid = (x) => lerp(A[1][1], B[1][1], (x - A[0][0]) / (B[0][0] - A[0][0])) + up;   // (the cover's line over the pods)
            const P = S === R.TUB ? half(poly, 0.54, 1) : S === R.COVER ? half(poly, -0.62, -1) : S === R.NOSE ? poly : half(half(poly, -0.5, 1), 0.48, -1);
            if (P.length >= 3) quad(P, V, (p) => [p[0], p[1] - mid(p[0]) + MID], [0, 0, sd], col, lift, part); }); },
      top(poly, col, lift) { for (const [S, part] of [[R.NOSE, 'nose'], [R.TUB, 'body'], [R.COVER, 'cover']]) for (const e of [2, 3]) each(S, e, (V) => {
        const P = S === R.TUB ? half(poly, 0.45, 1) : poly;   // (the tub's top ahead of the cockpit; it and the nose in the second colour: the stripes there in the paint)
        if (P.length >= 3) quad(P, V, (p) => [p[0], p[2]], [0, 1, 0], S !== R.COVER && col === K.strp ? K.paint : col, lift, part); }); },
    };
    const half = (P, x, d) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], fa = d * (a[0] - x), fb = d * (b[0] - x); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) out.push([x, lerp(a[1], b[1], fa / (fa - fb))]); } return out; };
    return { mainDecal: () => LD, decal: () => LD, topY, body: Object.assign({}, K.body, { secs: [-1.8, -1.25, -0.62, -0.36, 0.45, 0.8, 1.35, 1.85, 2.25, 2.5].map(x => [x]) }) };   // (K's own for the layers' build only: the other parts as before)
  }
  VEHICLE_DEFS.push({
    id: 'srsen', name: 'SRŠEN 3', cat: 'dirkalni', ord: 10, drive: 'MR',
    desc: 'Sodoben dirkalnik formule razred nižje: varovalni lok, okrogle stranice, šestvaljnik.',
    phys: { mass: 720, a: 1.7, b: 1.45, kI: 1.15, kw: 420, redline: 9000, idle: 3000, gears: [3.6, 2.75, 2.2, 1.82, 1.54, 1.32], final: 4.1, rw: 0.34, cDrag: 0.88, len: 5.1, wid: 1.9, steerMax: 0.47,
      tracK: 1.3, brakeK: 1.2, spinK: 0.15, aero: 0.0001, loose: 0.72, dmgK: 1.2, aiGap: 4.8, aiPass: 3.7, aiEdge: 1.5 },
    arc: { amax: 1.88, kv: 2.5, rmin: 5.8 },
    csp: { bx: 0.15, coast: -0.048, thr: 0, liftP: 0.13, pwr: 0.06, out: 1.05, turn: 1.1, w: 1.02, tv: 0.8 },
    stats: { power: 10, grip: 10, weight: 10, drift: 4 },
    expect: { t100: [2.58, 2.92], vmax: [241, 255], latG: [2.59, 2.71], d100: [18.9, 20.6] },   // (measured 2.73 / 248 / 2.65 / 19.7)
    price: 360000, pk: 'unl', field: ['srsen'],
    // (no `sipe` list: the car has no glass at all, no screen either; the core's four pane groups are then a state nothing draws, core.js PANE.
    // #2098 K211: counted on the body as built, not one glass triangle, and none is added: docs/sipe-tabela.md, tests/sipe-vsa-vozila.test.js 5b)
    snd: { kind: 'i6', hz: 1.5, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod', cover: 'engine cover' },
    parts: { set: 'none', ht: 1.0, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 6, r: 0.38, h: 0.16, lx: 0.86, lz: 0, f: 0.22 },
        wing: { z: 1, th: 0.55, m: 6, rW: 0.33, h: 0.25, lx: -0.88, lz: 0, f: 0.8 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.33, h: 0.14, lx: -0.12, lz: -0.6, f: 0.35 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.33, h: 0.14, lx: -0.12, lz: 0.6, f: 0.35 },
        cover: { z: 1, th: 0.8, m: 7, rW: 0.3, h: 0.2, lx: -0.4, lz: 0, f: 0.6 },   // (the engine cover: off only after a heavy blow to the rear)
      },
    },
    // where the garage's parts go (js/deli.js). No loft, no doors, glass, roof, boot, bonnet in front or head lamps: those elements have no place
    // here; the ones with a place lie on the car's own explicit skins (build: crest, flank, TUB)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.09, 0.2], a: [70, 125] }, dim_gum: { w: 0.37 },
      krilo: { x: -2.17, w: 0.36, s: 0.65, part: 'wing', top: [[-2.3, 0.47, 0.845, 0.03], [-1.96, 0.47, 0.805, 0.03]] },   // (the upper element, in the stock flap's place: on the main plane, between the endplates)
      aero: { xf: 2.565, xr: -2.05, w: 0.88, yf: 0.09, yr: 0.33, sill: [-1.0, 1.0], ws: 0.71, ys: 0.035, canY: 0.06, partF: 'nose', partR: 'body' },   // (on the front wing's edge, along the floor's edges, at the diffuser)
      zadnje_luci: { x: -2.078, zc: 0.05, yc: 0.25, w: 0.16, h: 0.27, s: 0.5 },   // (a pair in the rain light's place, on a carrier under the diffuser's edge)
      auspuh: { x: -2.0, y: 0.43, z: 0.2, r: 0.035, len: 0.18, part: 'body', drum: 0.38, drumX: -1.7, pipe: 0.36, pipeX: -1.4, mid: 0.225 },   // (the tips out over the diffuser beside the pylons, above the beam wing)
      vlecne_kljuke: { f: [2.502, 0.155, 0], r: [-1.802, 0.27, 0], partF: 'nose', partR: 'cover', behindLip: true },   // (on the nose's tip, on the tail's end)
      antena: { x: 1.05, z: 0.1, fin: [0.85, -0.1], front: [1.15, 0.08], whip: 1.05 },   // (on the tub's top ahead of the cockpit: the cover's crest is the garage's cover top's)
      hauba: { x0: -1.55, x1: -0.7, w: 0.08, rel: true, cells: 3, bulge: 0.4, part: 'cover', knees: [-1.25], ribs: [[-1.55, 0]], pin: 0.045 },   // (the lift-off engine cover's spine, from behind the intake to the tail)
      ogledala: { x: 0.18, y: 0.66, z: 0.43, w: 0.05, h: 0.045, d: 0.11, z0: 0.26 },
      zamasek: { x: -0.8, y: 0.55, z: 0.18, r: 0.04, part: 'cover' },   // (the filler on the cover's right flank)
      // the stripes along the cover's spine, the tub's top ahead of the cockpit and the nose's (clear of its start number); the decals on the
      // nose's, the pods' and the cover's flanks (clear of the pods' numbers) and on the tub's top beside the stripes
      crte: { z: [0.05, 0.13], x: [[-1.75, -0.4], [0.74, 1.72], [1.98, 2.45]], fit: true, dy: -0.26, slash: 0.75, sx: [-1.35, 1.3] },
      nalepke: { side: [[-0.06, 0.28], [0.6, 1.3], [-1.2, -0.66]], y: [0.29, 0.51], hood: { x: [0.9, 1.3], z: [0.03, 0.13] } },
      // the hidden ones: the snails in the right pod, the battery under the driver's knees, the filter at the airbox, the control box in the pod
      turbo: { x: -0.15, y: 0.16, z: 0.44, twin: [-0.04, 0.04], ic: [-0.3, 0.26, 0] }, akumulator: { x: 0.7, y: 0.14, z: 0 }, filter_zraka: { x: -0.78, y: 0.4, z: 0 }, cip: { x: -0.44, y: 0.2, z: 0.38 },
      vzmeti: { in: 0.7, top: 0.45, seat: 0.24 }, amortizerji: { in: 0.7, top: 0.44 }, stabilizatorji: { in: 0.7, floor: [0.2, 0.33] },
    },
    // the look: no loft: the tub, the floor, the halo, the suspension and the driver in 'body'; the nose with the front wing ('nose'), the
    // rear wing ('wing'), the side pods ('podL' / 'podR'), the engine cover with the roll hoop's intake ('cover'). Whole, the car is the
    // outer shell alone; the inner block (the cockpit's fittings, what is under the cover, behind the
    // nose and in the pods, the underside) is drawn from the first part that hangs or is gone: its limit 1400 (Visoki 1750)
    look: {
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 5.1, wid: 1.9, roofY: 1.0, wz: 0.21,
        eye: { x: -0.02, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 1.85, decalY: 0.36, decalRz: -0.14, decalS: 0.21, decalPart: 'nose',
        engine: [-0.95, 0.48], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.29, wR: 0.37, rimK: 0.72, rim: [0.2, 0.2, 0.22], arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, CF = [0.18, 0.18, 0.19], DK = [0.1, 0.1, 0.11], ARM = [0.22, 0.22, 0.23], UND = K.shade(P, 0.66), WH = [0.96, 0.96, 0.94];
        const D = 0.72;   // (rounder rings)
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.013, col || ARM, { n: n || 3 });
        // a wing element across a span that bends: flat over |z| < zi at height y, falling (dy) out to zo; leading x0, chord c, pitch p
        const bent = (x0, c, y, p, th, zi, zo, dy, col, xt = x0, ct = c) => {   // (xt, ct: the tip's leading edge and chord: the front flaps swept clear of the tyres at full lock)
          K.wingPlank(x0, y, x0 - c, y + p, th, -zi, zi, col);
          for (const sd of [-1, 1]) K.plate([[x0, y, sd * zi], [x0 - c, y + p, sd * zi], [xt - ct, y + p + dy, sd * zo], [xt, y + dy, sd * zo]], th, col);
        };
        // the garage's parts on these skins (js/deli.js): the crest's height and the flank's z of the ring sections TUB, [x, yb, yt, hw];
        // fit: an element fitted; wr: a part drawn with some of the kit's calls bent to this car (restored after)
        const TUB = [[-1.8, 0.18, 0.38, 0.08], [-1.25, 0.14, 0.55, 0.16], [-0.62, 0.12, 0.85, 0.22], [-0.36, 0.12, 0.98, 0.1], [-0.35, 0.1, 0.64, 0.36], [0.3, 0.1, 0.63, 0.33], [0.8, 0.11, 0.61, 0.27], [1.35, 0.2, 0.55, 0.19]];
        const sec = (x) => { let i = 1; while (i < TUB.length - 1 && x > TUB[i][0]) i++; const a = TUB[i - 1], b = TUB[i], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a.map((v, j) => v + (b[j] - v) * t); };
        const crest = (x, z) => { const q = sec(x); return q[2] - Math.abs(z || 0) / (q[3] * D) * (1 - D) * (q[2] - q[1]) / 2; };
        const flank = (x, y) => { const q = sec(x), hh = (q[2] - q[1]) / 2, v = (y - q[1]) / hh - 1; return q[3] * (1 - (1 - D) * Math.max(0, v) / D); };
        const fit = (id) => !!(K.fitted && K.fitted[id]);
        const wr = (o, fn) => { const old = {}; for (const k in o) { old[k] = K[k]; K[k] = o[k]; } try { fn(); } finally { Object.assign(K, old); } };
        // ---- the tub, the cockpit's opening; the floor, the diffuser: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.35, 0.2, 0.55, 0.19, 0.16), ring(0.8, 0.11, 0.61, 0.27, 0.23), ring(0.3, 0.1, 0.63, 0.33, 0.28), ring(-0.35, 0.1, 0.64, 0.36, 0.31)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, CF);
          K.face([[0.4, 0.628, -0.19], [0.4, 0.628, 0.19], [-0.4, 0.648, 0.23], [-0.4, 0.648, -0.23]].reverse(), DK);
          K.box(0.0, 0.03, 0, 2.5, 0.035, 1.42, 0, CF);                                    // the floor, out to the tyres
          K.face([[-1.15, 0.065, -0.52], [-1.15, 0.065, 0.52], [-2.02, 0.34, 0.52], [-2.02, 0.34, -0.52]], DK);
          K.face([[-1.15, 0.065, -0.52], [-2.02, 0.34, -0.52], [-2.02, 0.34, 0.52], [-1.15, 0.065, 0.52]], CF);   // (its upper side: no hole seen from above)
          for (const z of [-0.52, 0.52]) K.endplate([[-1.15, 0.05], [-2.05, 0.05], [-2.05, 0.36], [-1.15, 0.08]], z, 0.01, CF);
          K.deli('zadnje_luci', () => K.box(-2.08, 0.24, 0, 0.03, 0.06, 0.09, 0, [1, 0.12, 0.08]));                    // the rain light
          if (fit('auspuh')) K.box(-1.88, 0.42, 0, 0.025, 0.02, 0.64, 0, CF);   // (the garage's exhaust: its tips on a bar across the wing's pylons)
          if (fit('zadnje_luci')) K.box(-2.055, 0.155, 0, 0.07, 0.19, 0.2, 0, CF);   // (the garage's pair: on a carrier under the diffuser's edge)
          wr({ topY: crest }, () => K.deli('antena', () => {}));   // (the garage's aerial: on the tub's top ahead of the cockpit; the cover's crest is the garage's cover top's)
          const mirror = (sd) => { bar([0.12, 0.58, sd * 0.29], [0.18, 0.68, sd * 0.4], 0.01, CF); K.box(0.18, 0.66, sd * 0.43, 0.05, 0.045, 0.11, 0, P); };   // the mirrors
          if (fit('ogledala')) { const dec = K.decal;   // (the garage's: their feet on the tub's upper facet)
            wr({ decal: () => dec([[-0.35, 0.36, 0.1, 0.37, 0.26, 0.564, 0, 'b'], [0.3, 0.33, 0.1, 0.365, 0.238, 0.556, 0, 'b'], [0.8, 0.27, 0.11, 0.36, 0.194, 0.54, 0, 'b'], [1.35, 0.19, 0.2, 0.375, 0.137, 0.501, 0, 'b']]) }, () => K.deli('ogledala', () => { mirror(-1); mirror(1); })); }
          for (const sd of [-1, 1]) {
            if (!fit('ogledala')) mirror(sd);
            K.wingPlank(K.fx + 0.1, 0.72, K.fx - 0.1, 0.75, 0.012, sd * (K.hw - 0.19), sd * (K.hw + 0.02), CF);   // the wheel-wake winglets
            bar([K.fx, 0.44, sd * (K.hw - 0.183)], [K.fx, 0.74, sd * (K.hw - 0.183)], 0.018, CF);   // (each on a strut up the tyre's inner side from the upper wishbone)
          }
        });
        // ---- the engine cover with the roll hoop's triangular intake over the head: 'cover' (the same skin as ever, now a part of its own) ----
        K.part('cover', () => {
          K.skin([ring(-0.36, 0.12, 0.98, 0.1, 0.33), ring(-0.62, 0.12, 0.85, 0.22, 0.33), ring(-1.25, 0.14, 0.55, 0.16, 0.21), ring(-1.8, 0.18, 0.38, 0.08, 0.1)],
            (k, e) => low(k, e) ? CF : top(k, e) ? P : K.shade(P, 0.88), CF, CF);
          for (const sd of [-1, 1]) { const q = [[-0.37, 0.96, 0], [-0.37, 0.7, sd * 0.15], [-0.37, 0.84, sd * 0.04]]; K.face(sd > 0 ? q.reverse() : q, DK); }   // the intake's mouth
          // (the garage's: the cover's top along its crest, the filler laid on its right flank)
          wr({ topY: crest }, () => K.deli('hauba', () => {}));   // (the garage's engine cover top: mounts.hauba, along the spine behind the intake; none stock)
          { const kf = K.face; wr({ face: (p, c) => kf(p.map(([x, y, z]) => [x, y, flank(x, y) + z - 0.18]), c) }, () => K.deli('zamasek', () => {})); }
        }, { hinge: [[-0.38, 0.6, -0.12], [-0.38, 0.6, 0.12]] });
        // ---- the halo in the body's colour ----
        K.part('body', () => {
          const sq = [[0.022, 0.022], [-0.022, 0.022], [-0.022, -0.022], [0.022, -0.022]];
          K.sweep(sq, [[-0.32, 0.64, -0.31], [-0.22, 0.81, -0.29], [0.12, 0.85, -0.25], [0.4, 0.84, -0.12], [0.48, 0.84, 0], [0.4, 0.84, 0.12], [0.12, 0.85, 0.25], [-0.22, 0.81, 0.29], [-0.32, 0.64, 0.31]], P);
          K.sweep(sq, [[0.48, 0.84, 0], [0.6, 0.73, 0], [0.68, 0.6, 0]], P);
        }, { noCrush: true, noDent: true });
        K.driver(-0.06, 0.71, 0, { r: 0.13, lean: 0.78, suit: K.shade(P, 0.5), band: S, hands: [0.34, 0.55, 0.13] });
        // ---- the suspension: wishbones, the push rods, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.1, hr = K.hw - 0.14;
          for (const sd of [-1, 1]) {
            for (const dx of [0.2, -0.2]) { bar([fx + dx, 0.45, sd * 0.19], [fx, 0.46, sd * hw]); bar([fx + dx, 0.22, sd * 0.16], [fx, 0.21, sd * hw]); }
            bar([fx, 0.22, sd * (hw - 0.05)], [fx - 0.1, 0.48, sd * 0.19], 0.012);
            for (const dx of [0.2, -0.16]) { bar([rx + dx, 0.45, sd * 0.22], [rx, 0.47, sd * hr]); bar([rx + dx, 0.2, sd * 0.19], [rx, 0.21, sd * hr]); }
            bar([rx, 0.34, sd * 0.18], [rx, 0.34, sd * hr], 0.024, DK, 4);
          }
        });
        // ---- the long, low nose on a three-element front wing climbing outboard, straight endplates: 'nose' ----
        K.part('nose', () => {
          K.skin([ring(1.35, 0.205, 0.545, 0.185, 0.155), ring(1.85, 0.17, 0.45, 0.15, 0.12), ring(2.25, 0.13, 0.33, 0.1, 0.08), ring(2.5, 0.1, 0.21, 0.055, 0.045)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, P);
          bent(2.56, 0.38, 0.06, 0.02, 0.022, 0.28, 0.88, 0.0, CF);
          bent(2.22, 0.19, 0.1, 0.05, 0.016, 0.14, 0.88, 0.07, P, 2.3, 0.18);
          bent(2.07, 0.16, 0.17, 0.07, 0.013, 0.12, 0.88, 0.11, S, 2.25, 0.12);
          for (const sd of [-1, 1]) K.endplate([[2.58, 0.04], [2.02, 0.04], [2.02, 0.34], [2.25, 0.32], [2.5, 0.14]], sd * 0.89, 0.012, CF);
          K.number(1.85, 0.445, 0, 0.11, { dir: 'y', bg: WH });
        }, { hinge: [[1.35, 0.3, -0.2], [1.35, 0.3, 0.2]] });
        // ---- the side pods: rounder, an oval intake, a modest undercut ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo, k) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * k, s * zc); };
          K.skin([pr(0.5, 0.26, 0.58, 0.3, 0.6, 0.75), pr(0.3, 0.15, 0.61, 0.3, 0.68, 0.5), pr(-0.5, 0.1, 0.46, 0.28, 0.6, 0.55), pr(-1.15, 0.1, 0.28, 0.22, 0.36, 0.75)],
            (k, e) => (s < 0 ? e === 6 || e === 7 || e === 0 : e === 5 || e === 6 || e === 7) ? UND : top(k, e) ? P : K.shade(P, 0.88), DK, UND);
          K.number(-0.25, 0.42, s * 0.68, 0.12, { dir: s < 0 ? '-z' : 'z', bg: WH });
        });
        // ---- the rear wing: a slightly spooned plane and the flap between square endplates on two pylons; the beam wing: 'wing' ----
        K.part('wing', () => {
          bent(-1.96, 0.34, 0.82, 0.04, 0.03, 0.22, 0.48, -0.03, P);
          K.deli('krilo', () => bent(-2.24, 0.2, 0.89, 0.1, 0.018, 0.22, 0.48, -0.03, S));   // (the garage's: the upper element in the flap's place)
          for (const sd of [-1, 1]) {
            K.endplate([[-1.92, 0.5], [-2.48, 0.5], [-2.48, 1.01], [-1.92, 0.94]], sd * 0.49, 0.012, CF);
            K.plate([[-1.82, 0.4, sd * 0.09], [-1.96, 0.4, sd * 0.09], [-2.12, 0.83, sd * 0.09], [-1.98, 0.83, sd * 0.09]], 0.014, CF);   // the pylons
          }
          K.wingPlank(-1.94, 0.33, -2.14, 0.37, 0.016, -0.48, 0.48, CF);   // the beam wing
        }, { hinge: [[-1.9, 0.45, -0.3], [-1.9, 0.45, 0.3]] });
        // ---- inside (the inner block: seen once a part hangs or is off): the cockpit's fittings over the opening (the wheel with its
        //      display, the driver's forearms on it, the headrest's padding, the belts, the switches); under the cover the roll hoop's
        //      airbox, the straight six with its plenum, the exhaust into the turbo, the gearbox with the rear dampers; behind the nose
        //      the tub's front end with the brake cylinders and the front dampers; in the pods the radiators, the side impact tubes,
        //      the charge cooler (left) and the control box (right). All of it inside the panels that cover it, one-sided where it can be ----
        const face = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a flat plate seen from the side `out` points to)
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
        // a tapered box between two cross sections a, b = [x, y0, y1, z0, z1]: its sides by letter (u up, d down, l towards -z, r towards +z, a / b the ends)
        const lf = (a, b, col, sides, top) => { const c = (q, y, z) => [q[0], q[y], q[z]], dx = Math.sign(a[0] - b[0]);
          const F = { u: [[c(a, 2, 3), c(a, 2, 4), c(b, 2, 4), c(b, 2, 3)], [0, 1, 0]], d: [[c(a, 1, 3), c(a, 1, 4), c(b, 1, 4), c(b, 1, 3)], [0, -1, 0]],
            l: [[c(a, 1, 3), c(a, 2, 3), c(b, 2, 3), c(b, 1, 3)], [0, 0, -1]], r: [[c(a, 1, 4), c(a, 2, 4), c(b, 2, 4), c(b, 1, 4)], [0, 0, 1]],
            a: [[c(a, 1, 3), c(a, 2, 3), c(a, 2, 4), c(a, 1, 4)], [dx, 0, 0]], b: [[c(b, 1, 3), c(b, 2, 3), c(b, 2, 4), c(b, 1, 4)], [-dx, 0, 0]] };
          for (const k of sides) face(F[k][0], k === 'u' && top || col, F[k][1]); };
        const bx = (x0, x1, y0, y1, z0, z1, col, sides, top) => lf([x0, y0, y1, z0, z1], [x1, y0, y1, z0, z1], col, sides, top);   // (x0 < x1: a the rear end, b the front)
        const tb = (a, b, r, col, n, capA, capB) => K.cyl(a, b, r, col, { n: n || 5, capA: capA || null, capB: capB || null });
        const CF2 = [0.25, 0.25, 0.26], ALU = [0.58, 0.59, 0.62], ALU2 = [0.42, 0.43, 0.46], STL = [0.33, 0.33, 0.35], TI = [0.66, 0.66, 0.68], EXH = [0.52, 0.38, 0.26], EXH2 = [0.42, 0.3, 0.23];
        const PAD = [0.14, 0.14, 0.15], PAD2 = [0.2, 0.2, 0.21], RUB = [0.12, 0.12, 0.13], HOSE = [0.12, 0.24, 0.55], RAD = [0.5, 0.52, 0.56], RAD2 = [0.33, 0.35, 0.39], SPR = [0.92, 0.76, 0.12];
        const RED = [0.82, 0.13, 0.1], GRN = [0.16, 0.7, 0.26], BLU = [0.16, 0.36, 0.85], ORG = [0.93, 0.5, 0.1], LCD = [0.22, 0.6, 0.66], SUIT = K.shade(P, 0.5);
        K.part('body', () => {
          // -- the cockpit: the wheel (a plate with two grips, the display, the shift lights, the buttons), on its column --
          { const W0 = [0.335, 0.634], WU = [0.404, 0.915], WN = [-0.915, 0.404], N3 = [WN[0], WN[1], 0];   // (the plate's foot; up along it; out of it, towards the driver)
            const wp = (z, t, d) => [W0[0] + WU[0] * t + WN[0] * (d || 0), W0[1] + WU[1] * t + WN[1] * (d || 0), z];
            const wq = (z0, z1, t0, t1, d, col) => face([wp(z0, t0, d), wp(z1, t0, d), wp(z1, t1, d), wp(z0, t1, d)], col, N3);
            const rim = [[-0.075, 0], [0.075, 0], [0.118, 0.018], [0.118, 0.066], [0.07, 0.078], [-0.07, 0.078], [-0.118, 0.066], [-0.118, 0.018]];
            face(rim.map(q => wp(q[0], q[1], 0)), CF2, N3); face(rim.map(q => wp(q[0], q[1], -0.014)), CF, [-N3[0], -N3[1], 0]);
            rim.forEach((q, i) => { const r = rim[(i + 1) % rim.length], tm = (q[1] + r[1]) / 2 - 0.039;
              face([wp(q[0], q[1], 0), wp(r[0], r[1], 0), wp(r[0], r[1], -0.014), wp(q[0], q[1], -0.014)], RUB, [WU[0] * tm, WU[1] * tm, (q[0] + r[0]) / 2]); });
            wq(-0.05, 0.05, 0.022, 0.061, 0.002, PAD); wq(-0.042, 0.042, 0.027, 0.057, 0.004, LCD);
            [GRN, RED, BLU].forEach((c, i) => wq(-0.045 + i * 0.03, -0.015 + i * 0.03, 0.065, 0.073, 0.003, c));
            for (const sd of [-1, 1]) { wq(sd * 0.104 - 0.014, sd * 0.104 + 0.014, 0.016, 0.068, 0.004, RUB);
              [[0.062, 0.027, RED], [0.062, 0.045, sd < 0 ? GRN : BLU], [0.08, 0.027, SPR], [0.08, 0.045, sd < 0 ? ORG : WH]].forEach(b => wq(sd * b[0] - 0.006, sd * b[0] + 0.006, b[1], b[1] + 0.012, 0.003, b[2]));
              wq(sd * 0.132 - 0.022, sd * 0.132 + 0.022, 0.03, 0.056, -0.022, TI); }                                     // (the shift paddles)
            for (const z of [-0.04, 0, 0.04]) wq(z - 0.008, z + 0.008, 0.005, 0.018, 0.003, TI);                      // (the rotary switches)
            tb(wp(0, 0.039, -0.014), [0.47, 0.6, 0], 0.016, STL);
            // the driver's forearms and gloves on the grips (his own arms end under the opening's cover)
            for (const sd of [-1, 1]) { const h = wp(sd * 0.106, 0.042, 0.03); K.box(h[0], h[1] - 0.028, h[2], 0.05, 0.056, 0.046, 0, PAD2, null, true);
              tb(h, [0.08, 0.6, sd * 0.175], 0.027, SUIT, 5); } }
          // the headrest's padding round the helmet, the shoulder belts, the seat's shell at the sides
          for (const sd of [-1, 1]) { const z = sd > 0 ? [0.16, 0.225, 0.15, 0.225] : [-0.225, -0.16, -0.225, -0.15];
            lf([-0.02, 0.6, 0.672, z[0], z[1]], [-0.345, 0.6, 0.745, z[2], z[3]], PAD, 'ulrab', PAD2);
            face([[-0.13, 0.652, sd * 0.045], [-0.13, 0.652, sd * 0.085], [-0.268, 0.71, sd * 0.095], [-0.268, 0.71, sd * 0.055]], BLU, [0.3, 1, 0]);
            face([[0.1, 0.638, sd * 0.105], [0.1, 0.638, sd * 0.15], [-0.27, 0.647, sd * 0.15], [-0.27, 0.647, sd * 0.105]], CF2, [0, 1, 0]); }
          bx(-0.345, -0.27, 0.6, 0.8, -0.15, 0.15, PAD, 'ulrab', PAD2);
          // the switch panel (right), the brake balance lever (left)
          face([[0.29, 0.636, 0.13], [0.29, 0.636, 0.182], [0.13, 0.64, 0.186], [0.13, 0.64, 0.134]], PAD2, [0, 1, 0]);
          [[0.255, RED], [0.21, TI], [0.165, TI]].forEach(b => face([[b[0] + 0.012, 0.6395, 0.146], [b[0] + 0.012, 0.6395, 0.17], [b[0] - 0.012, 0.64, 0.17], [b[0] - 0.012, 0.64, 0.146]], b[1], [0, 1, 0]));
          tb([0.2, 0.63, -0.16], [0.215, 0.685, -0.16], 0.007, TI, 4); K.box(0.216, 0.68, -0.16, 0.024, 0.024, 0.024, 0, RED, null, true);
        }, { inner: true });
        // (the car's own bay, bay: true: the garage lifts the engine cover off it, as a mechanic does, and looks at the straight six)
        K.part('body', () => {
          // -- under the cover: the roll hoop with the airbox behind the head (the intake's mouth dark on its front), its two stays --
          { const A = (sd) => [-0.375, 0.5, sd * 0.1], B = (sd) => [-0.62, 0.5, sd * 0.12], C = (sd) => [-0.4, 0.9, sd * 0.02], E = (sd) => [-0.5, 0.86, sd * 0.03];
            face([A(-1), A(1), C(1), C(-1)], CF2, [1, 0, 0]); face([B(-1), B(1), E(1), E(-1)], CF, [-1, 0, 0]); face([C(-1), C(1), E(1), E(-1)], CF2, [0, 1, 0]);
            for (const sd of [-1, 1]) { face([A(sd), B(sd), E(sd), C(sd)], CF, [0, 0, sd]); K.bar([-0.5, 0.84, sd * 0.03], [-0.88, 0.47, sd * 0.07], 0.012, CF2, { n: 4 }); }
            face([[-0.395, 0.87, 0], [-0.3845, 0.7, -0.05], [-0.3845, 0.7, 0.05]], DK, [1, 0, 0]); }
          // the straight six: the block, the cam cover with six coils, the fuel rail; the plenum (left) under the airbox's trunk
          bx(-1.08, -0.42, 0.18, 0.4, -0.11, 0.11, ALU2, 'ulr'); bx(-1.05, -0.45, 0.4, 0.462, -0.055, 0.09, ALU, 'ulrab', TI);
          for (let i = 0; i < 6; i++) { const x = -0.5 - i * 0.1; face([[x - 0.022, 0.465, 0], [x - 0.022, 0.465, 0.045], [x + 0.022, 0.465, 0.045], [x + 0.022, 0.465, 0]], PAD, [0, 1, 0]);
            K.bar([x, 0.37, 0.11], [x - 0.04, 0.33, 0.14], 0.016, EXH, { n: 4 }); }                                    // (the exhaust's six pipes, right)
          K.bar([-0.48, 0.468, -0.045], [-1.02, 0.468, -0.045], 0.008, RED, { n: 3 });
          tb([-0.47, 0.435, -0.115], [-0.99, 0.435, -0.115], 0.042, ALU, 6, ALU, ALU); tb([-0.56, 0.52, -0.05], [-0.53, 0.45, -0.105], 0.034, CF2);
          // the exhaust: the collector along the block, up into the turbo over the bell housing, the tail pipe back along the gearbox
          tb([-0.5, 0.327, 0.14], [-1.08, 0.33, 0.14], 0.026, EXH, 5, EXH); tb([-1.08, 0.33, 0.14], [-1.16, 0.42, 0.07], 0.026, EXH);
          K.deli('turbo', () => {
            tb([-1.16, 0.43, 0.012], [-1.16, 0.43, 0.08], 0.055, EXH2, 8, EXH2, EXH2); tb([-1.16, 0.43, -0.085], [-1.16, 0.43, -0.012], 0.058, ALU, 8, ALU, ALU);
            tb([-1.16, 0.43, -0.012], [-1.16, 0.43, 0.012], 0.028, STL); tb([-1.16, 0.43, -0.112], [-1.16, 0.43, -0.085], 0.03, ALU2, 6, DK); });
          tb([-1.2, 0.44, 0.045], [-1.6, 0.395, 0], 0.028, EXH, 6, null, DK);
          K.bar([-1.13, 0.39, -0.07], [-0.85, 0.27, -0.18], 0.018, ALU, { n: 4 }); K.bar([-0.85, 0.27, -0.18], [-0.66, 0.25, -0.33], 0.018, ALU, { n: 4 });   // (the charge pipe to the cooler in the left pod)
          // the gearbox, the differential's ends at the drive shafts, the rear dampers with their springs over it, the anti-roll bar
          lf([-1.08, 0.19, 0.38, -0.115, 0.115], [-1.4, 0.2, 0.36, -0.1, 0.1], STL, 'ulr', CF2); lf([-1.4, 0.2, 0.36, -0.1, 0.1], [-1.76, 0.275, 0.34, -0.05, 0.05], STL, 'ulrb', CF2);
          tb([K.rx, 0.31, -0.108], [K.rx, 0.31, 0.108], 0.05, ALU2, 6, ALU, ALU);
          for (const sd of [-1, 1]) { if (!fit('amortizerji')) tb([-1.27, 0.4, sd * 0.07], [-1.53, 0.39, sd * 0.06], 0.013, TI, 5, TI, TI); if (!fit('vzmeti')) tb([-1.33, 0.398, sd * 0.068], [-1.5, 0.391, sd * 0.061], 0.024, SPR, 6, SPR, SPR); }
          K.deli('stabilizatorji', () => K.bar([-1.56, 0.385, -0.07], [-1.56, 0.385, 0.07], 0.008, TI, { n: 3 }));
        }, { inner: true, bay: true });
        K.part('body', () => {
          if (fit('akumulator')) bx(0.62, 0.78, 0.111, 0.139, -0.06, 0.06, CF2, 'ulrab');   // (the garage's battery: on a tray on the tub's floor)
          for (const id of ['akumulator', 'filter_zraka', 'vzmeti', 'amortizerji']) K.deli(id, () => {});
          // -- behind the nose: the tub's front end, the wishbones' brackets on it, the brake cylinders with their reservoirs, the dampers on top --
          { const fx = K.fx, ky = (x) => 0.455 - (x - 1.35) / 0.57 * 0.07, kb = (x) => 0.265 - (x - 1.35) / 0.57 * 0.05, kz = (x) => 0.1 - (x - 1.35) / 0.57 * 0.025;
            lf([1.35, 0.265, 0.455, -0.1, 0.1], [1.92, 0.215, 0.385, -0.075, 0.075], CF, 'udlr', CF2); face([[1.92, 0.215, -0.075], [1.92, 0.385, -0.075], [1.92, 0.385, 0.075], [1.92, 0.215, 0.075]], ALU2, [1, 0, 0]);
            for (const sd of [-1, 1]) {
              for (const dx of [0.2, -0.2]) { const x = fx + dx; K.bar([x, 0.45, sd * 0.19], [x, ky(x) - 0.012, sd * kz(x)], 0.013, ARM, { n: 3 }); K.bar([x, 0.22, sd * 0.16], [x, kb(x) + 0.012, sd * kz(x)], 0.013, ARM, { n: 3 }); }
              tb([1.92, 0.33, sd * 0.035], [2.02, 0.33, sd * 0.035], 0.016, ALU, 5, null, ALU); tb([1.97, 0.343, sd * 0.035], [1.97, 0.385, sd * 0.035], 0.013, WH, 4, null, BLU);
              if (!fit('amortizerji')) tb([1.4, 0.468, sd * 0.042], [1.64, 0.438, sd * 0.042], 0.012, TI, 5, TI, TI); if (!fit('vzmeti')) tb([1.44, 0.463, sd * 0.042], [1.58, 0.4455, sd * 0.042], 0.02, SPR, 6, SPR, SPR); } }
          // -- in the pods: the radiator lying back between its tanks, the hose to the engine, two side impact tubes --
          for (const sd of [-1, 1]) { const zz = (a, b) => sd > 0 ? [a, b] : [-b, -a], [r0, r1] = zz(0.43, 0.54), rp = (t, z) => [0.2 - 0.5 * t, 0.232 + 0.188 * t, z];
            for (let i = 0; i < 5; i++) face([rp(i / 5, r0), rp(i / 5, r1), rp((i + 1) / 5, r1), rp((i + 1) / 5, r0)], i % 2 ? RAD2 : RAD, [0.3, 1, 0]);
            face([rp(0, r0), rp(0, r1), rp(1, r1), rp(1, r0)], RAD2, [-0.3, -1, 0]);
            bx(-0.345, -0.295, 0.395, 0.44, r0, r1, ALU, 'ulrab', TI); bx(0.195, 0.24, 0.208, 0.25, r0, r1, ALU, 'ulrab', TI);
            K.bar([-0.345, 0.415, sd * 0.445], [-0.42, 0.38, sd * 0.3], 0.018, HOSE, { n: 4 }); K.bar([-0.42, 0.38, sd * 0.3], [-0.5, 0.36, sd * 0.13], 0.018, HOSE, { n: 4 });
            tb([0.3, 0.42, sd * 0.25], [0.3, 0.42, sd * 0.64], 0.022, CF2, 5, null, CF2); tb([0.34, 0.27, sd * 0.25], [0.34, 0.27, sd * 0.55], 0.02, CF2, 5, null, CF2);
            if (sd < 0) { const [c0, c1] = zz(0.31, 0.47); bx(-0.75, -0.47, 0.2, 0.265, c0, c1, ALU, 'ulrab', RAD); }                                             // (the charge cooler)
            else K.deli('cip', () => { bx(-0.72, -0.5, 0.17, 0.25, 0.32, 0.45, STL, 'ulrab', CF2); face([[-0.56, 0.253, 0.345], [-0.56, 0.253, 0.425], [-0.52, 0.253, 0.425], [-0.52, 0.253, 0.345]], SPR, [0, 1, 0]);
              K.bar([-0.5, 0.22, 0.34], [-0.55, 0.3, 0.15], 0.012, ORG, { n: 3 }); }); }                                                                           // (the control box, its loom)
        }, { inner: true });
        // ---- the underside, looking down: the reference plane under the tub, the wooden plank along it with its skid blocks, the floor's
        //      edges, the diffuser's four strakes ----
        K.part('body', () => {
          const dn = (x0, x1, z0, z1, y, col) => face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, [0, -1, 0]), WOOD = [0.47, 0.35, 0.22];
          dn(-1.15, 1.25, -0.26, 0.26, 0.027, CF2); dn(-1.1, 1.2, -0.15, 0.15, 0.018, WOOD);
          for (const sd of [-1, 1]) { face([[-1.1, 0.018, sd * 0.15], [1.2, 0.018, sd * 0.15], [1.2, 0.028, sd * 0.15], [-1.1, 0.028, sd * 0.15]], K.shade(WOOD, 0.8), [0, 0, sd]);
            dn(-1.22, -0.25, sd > 0 ? 0.58 : -0.7, sd > 0 ? 0.7 : -0.58, 0.028, CF2); }
          for (const x of [1.1, 0.3, -0.45, -1.0]) dn(x - 0.05, x + 0.05, -0.06, 0.06, 0.0165, TI);
          for (const z of [-0.36, -0.18, 0.18, 0.36]) for (const sd of [-1, 1]) face([[-1.2, 0.045, z], [-2.03, 0.045, z], [-2.03, 0.33, z]], CF2, [0, 0, sd]);
        }, { inner: true, sub: 'dno', noCrush: true });
        for (const id of ['celjusti', 'dim_gum', 'vlecne_kljuke']) K.deli(id, () => {});
        // (the garage's stripes and decals: none stock; laid on the skins' own faces, each in its skin's part)
        { const pr = (s, x, yb, yt, zi, zo, k) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * k, s * zc); };
          const LY = skinLayer(K, { NOSE: [ring(1.35, 0.205, 0.545, 0.185, 0.155), ring(1.85, 0.17, 0.45, 0.15, 0.12), ring(2.25, 0.13, 0.33, 0.1, 0.08), ring(2.5, 0.1, 0.21, 0.055, 0.045)],
            TUB: [ring(1.35, 0.2, 0.55, 0.19, 0.16), ring(0.8, 0.11, 0.61, 0.27, 0.23), ring(0.3, 0.1, 0.63, 0.33, 0.28), ring(-0.35, 0.1, 0.64, 0.36, 0.31)],
            COVER: [ring(-0.36, 0.12, 0.98, 0.1, 0.33), ring(-0.62, 0.12, 0.85, 0.22, 0.33), ring(-1.25, 0.14, 0.55, 0.16, 0.21), ring(-1.8, 0.18, 0.38, 0.08, 0.1)],
            podRings: (s) => [pr(s, 0.5, 0.26, 0.58, 0.3, 0.6, 0.75), pr(s, 0.3, 0.15, 0.61, 0.3, 0.68, 0.5), pr(s, -0.5, 0.1, 0.46, 0.28, 0.6, 0.55), pr(s, -1.15, 0.1, 0.28, 0.22, 0.36, 0.75)] });
          K.part('body', () => wr(LY, () => { for (const id of ['crte', 'nalepke']) K.deli(id, () => {}); })); }
        // (the garage's exhaust: its pipes no further forward than the turbo's place under the cover)
        { const kc = K.cyl, cx = (p) => [Math.min(p[0], -1.4), p[1], p[2]]; wr({ cyl: (a, b, ...q) => kc(cx(a), cx(b), ...q) }, () => K.deli('auspuh', () => {})); }
        // (the garage's aero: no arches to flare on this car; its rear pieces no wider than the diffuser)
        { const kb = K.box, ks = K.skin, cz = (z) => Math.max(-0.515, Math.min(0.515, z));
          wr({ arches: [], box: (x, y, z, l, h, w, ...a) => { const z0 = x < -1.8 ? cz(z - w / 2) : z - w / 2, z1 = x < -1.8 ? cz(z + w / 2) : z + w / 2; kb(x, y, (z0 + z1) / 2, l, h, z1 - z0, ...a); },
            skin: (R, ...a) => ks(R.map(q => q.map(([x, y, z]) => [x, y, x < -1.8 ? cz(z) : z])), ...a) }, () => K.deli('aero', () => {})); }
      },
    },
  });
})();
