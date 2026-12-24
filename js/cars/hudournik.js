/* Vehicle 'hudournik' — HUDOURNIK 26: a modern Formula car, hybrid V6 behind the driver. Signature features: 1) the halo over the
   driver's head in the body's colour, 2) a long, low nose on a four-element front wing climbing outboard, 3) a spoon rear wing on one
   swan-neck pylon with a beam wing under it, 4) side pods with a deep undercut, wide rear and narrow front tyres, 5) a wide floor with
   its edge wings and a big diffuser. L 5.60 W 2.00 H 1.05, wheelbase 3.60, overhangs F 0.90 R 1.10 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // The garage's layers on a car without a loft: K.mainDecal, K.decal and K.topY of this build, over the skins' own rings (8 points: the
  // sides' faces 0-1-2 and 4-5-6, the top's 2-3-4). A layer's polygon is cut at each face and laid on its plane, lifted along its normal.
  // Up the sides v runs about each skin's own middle line (v 0.4 on it): a band follows the falling pods and the cover over them.
  function skinLayer(K, R) {
    const MID = 0.4, pods = [-1, 1].map(s => R.podRings(s)), lerp = (a, b, t) => a + (b - a) * t;
    const span = (S, x) => { const A = S[0][0][0] > S[S.length - 1][0][0] ? S.slice().reverse() : S; let i = 0; while (i < A.length - 2 && x > A[i + 1][0][0]) i++;
      return [A[i], A[i + 1], Math.max(0, Math.min(1, (x - A[i][0][0]) / (A[i + 1][0][0] - A[i][0][0])))]; };
    const topSkin = (x) => x >= 1.5 ? R.NOSE : x > -0.355 ? R.TUB : R.COVER;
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
            if (S === R.TUB && A[0][0] < 0.7) return;   // (the tub beside the pods: hidden)
            const up = S === R.COVER ? 0.1 : 0, mid = (x) => lerp(A[1][1], B[1][1], (x - A[0][0]) / (B[0][0] - A[0][0])) + up;   // (the cover's line over the pods)
            const P = S === R.TUB ? half(poly, 0.66, 1) : S === R.COVER ? half(poly, -0.66, -1) : S === R.NOSE ? poly : half(half(poly, -0.62, 1), 0.6, -1);
            if (P.length >= 3) quad(P, V, (p) => [p[0], p[1] - mid(p[0]) + MID], [0, 0, sd], col, lift, part); }); },
      top(poly, col, lift) { for (const [S, part] of [[R.NOSE, 'nose'], [R.TUB, 'body'], [R.COVER, 'cover']]) for (const e of [2, 3]) each(S, e, (V) => {
        const P = S === R.TUB ? half(poly, 0.56, 1) : poly;   // (the tub's top ahead of the cockpit; it and the nose in the second colour: the stripes there in the paint)
        if (P.length >= 3) quad(P, V, (p) => [p[0], p[2]], [0, 1, 0], S !== R.COVER && col === K.strp ? K.paint : col, lift, part); }); },
    };
    const half = (P, x, d) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], fa = d * (a[0] - x), fb = d * (b[0] - x); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) out.push([x, lerp(a[1], b[1], fa / (fa - fb))]); } return out; };
    K.mainDecal = () => LD; K.decal = () => LD; K.topY = topY;
    K.body = Object.assign({}, K.body, { secs: [-1.95, -1.3, -0.7, -0.36, 0.56, 0.9, 1.5, 2.0, 2.5, 2.8].map(x => [x]) });
  }
  VEHICLE_DEFS.push({
    id: 'hudournik', name: 'HUDOURNIK 26', cat: 'dirkalni', ord: 8, drive: 'MR',
    desc: 'Sodoben dirkalnik formule: varovalni lok nad voznikom, velika krila in podvozje.',
    phys: { mass: 800, a: 1.95, b: 1.65, kI: 1.3, kw: 620, redline: 12500, idle: 4000, gears: [4.3, 3.55, 2.95, 2.48, 2.1, 1.78, 1.5, 1.25], final: 4.2, rw: 0.36, cDrag: 0.95, len: 5.6, wid: 2.0, steerMax: 0.46,
      tracK: 1.4, brakeK: 1.3, spinK: 0.1, aero: 0.00014, loose: 0.7, dmgK: 1.2, aiGap: 5, aiPass: 3.8, aiEdge: 1.6 },
    arc: { amax: 1.98, kv: 2.6, rmin: 6 },
    csp: { bx: 0.15, coast: -0.05, thr: 0, liftP: 0.12, pwr: 0.06, out: 1.05, turn: 1.1, w: 1.02, tv: 0.8 },
    stats: { power: 10, grip: 10, weight: 10, drift: 3 },
    expect: { t100: [2.38, 2.7], vmax: [259, 273], latG: [2.82, 2.94], d100: [17.6, 19.2] },   // (measured 2.52 / 266 / 2.88 / 18.3)
    price: 480000, pk: 'unl', field: ['hudournik'],
    // (no `sipe` list: the car has no glass at all, no screen either; the core's four pane groups are then a state nothing draws, core.js PANE.
    // #2098 K211: counted on the body as built, not one glass triangle, and none is added: docs/sipe-tabela.md, tests/sipe-vsa-vozila.test.js 5b)
    snd: { kind: 'v8hi', hz: 1.7, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod', cover: 'engine cover' },
    parts: { set: 'none', ht: 0.98, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 8, r: 0.4, h: 0.16, lx: 0.86, lz: 0, f: 0.25 },
        wing: { z: 1, th: 0.55, m: 7, rW: 0.33, h: 0.25, lx: -0.88, lz: 0, f: 0.8 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.35, h: 0.14, lx: -0.15, lz: -0.6, f: 0.35 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.35, h: 0.14, lx: -0.15, lz: 0.6, f: 0.35 },
        cover: { z: 1, th: 0.7, m: 6, rW: 0.3, h: 0.24, lx: -0.4, lz: 0, f: 0.5 },
      },
    },
    // where the garage's parts go (js/deli.js): no loft here: the layers, the mirrors' feet and the aerial find
    // the tub, the nose, the cover and the pods through build's own decal layer (skinLayer). None for a formula car: lamps, indicators,
    // a grille, a bonnet in front, doors, a boot lid, a roof and glass, mud flaps, a fuel cap, a tailpipe in sight
    mounts: {
      krilo: { x: -2.42, w: 0.45, part: 'wing', top: [[-2.46, 0.47, 0.864, 0.05], [-2.12, 0.47, 0.824, 0.05]], front: -2.14 },   // (on the main plane, in place of the flap)
      platisca: {},
      ogledala: { x: 0.2, y: 0.705, z: 0.45, w: 0.06, h: 0.05, d: 0.13, z0: 0.27 },
      hauba: { x0: -1.72, x1: -0.75, w: 0.08, rel: true, cells: 3, bulge: 0.45, part: 'cover', knees: [-1.3], ribs: [[-1.8, 0]], pin: 0.045 },   // (the lift-off engine cover's spine, from behind the airbox to the tail)
      aero: { xf: 2.865, xr: -2.28, w: 0.98, yf: 0.09, yr: 0.4, sill: [-1.1, 1.2], ws: 0.79, ys: 0.035, canY: 0.06, partF: 'nose', partR: 'body' },   // (on the front wing's edge, along the floor's edges, at the diffuser)
      zadnje_luci: { x: -2.318, zc: 0.05, yc: 0.27, w: 0.16, h: 0.27, s: 0.5 },   // (a pair in the rain light's place, on a carrier under the diffuser's edge)
      vlecne_kljuke: { f: [2.802, 0.145, 0], r: [-1.952, 0.31, 0], partF: 'nose', partR: 'cover', behindLip: true, arrowTop: [2.69, 2.75] },   // (on the nose's tip, on the tail's end)
      antena: { x: 1.2, z: 0.1, fin: [0.98, -0.1], front: [1.3, 0.08], whip: 1.2 },   // (on the tub's top ahead of the cockpit)
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.1, 0.22], a: [70, 125] }, dim_gum: { w: 0.41 },
      crte: { z: [0.05, 0.13], x: [[-1.9, -0.4], [0.74, 1.97], [2.13, 2.75]], fit: true, dy: -0.26, slash: 0.75, sx: [-1.5, 1.45] },
      nalepke: { side: [[-0.5, 0.36], [0.76, 1.44], [-1.28, -0.72]], y: [0.29, 0.51], hood: { x: [1.02, 1.46], z: [0.03, 0.13] } },   // (y: about the skins' own middle line)
      filter_zraka: { x: -0.82, y: 0.46, z: 0 }, akumulator: { x: -0.47, y: 0.21, z: 0 }, cip: { x: -0.58, y: 0.24, z: 0.41 },
      turbo: { x: -1.18, y: 0.25, z: 0.1, twin: [-0.15, -0.01], ic: [-0.61, 0.235, 0] },
      vzmeti: { in: 0.7, top: 0.48, seat: [0.24, 0.24] }, amortizerji: { in: 0.7, top: 0.5 }, stabilizatorji: { in: 0.42, floor: [0.16, 0.14] },   // (the springs and the dampers inboard, in the nose and under the cover, as on a formula)
    },
    // the look: no loft: the tub with its open cockpit, the floor, the halo, the suspension and the driver in 'body'; the nose with the
    // front wing ('nose'), the rear wing with its beam wing ('wing'), the side pods ('podL' / 'podR'), the engine cover with the airbox
    // ('cover': it comes off in a crash and opens in the garage, the power unit under it)
    look: {
      body: { len: 5.6, wid: 2.0, roofY: 0.98, wz: 0.21,
        eye: { x: -0.02, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 2.3, decalY: 0.33, decalRz: -0.14, decalS: 0.22, decalPart: 'nose',
        engine: [-1.0, 0.5], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.31, wR: 0.41, rimK: 0.72, rim: [0.2, 0.2, 0.22], arch: false, gap: 0.03 },
      regions: 'none',
      ownBottom: true,   // (the floor, the plank and the diffuser below: too narrow for the garage's measure, which laid its own bottom over them)
      hi: true, budget: { outer: 1575, inner: 1400 }, budgetHi: { inner: 1750 },   // (the shell up to 1575, over the others' 1400, for this
      // car only: the open cockpit, po odločitvi uporabnika 23. 12.; the inside: the footwell, the power unit, the pods, the underside)
      build(K) {
        const P = K.paint, S = K.strp, CF = [0.17, 0.17, 0.18], DK = [0.1, 0.1, 0.11], ARM = [0.2, 0.2, 0.21], UND = K.shade(P, 0.62), WH = [0.96, 0.96, 0.94];
        const D = 0.74;   // (the rings' corners: 0.71 an ellipse, 1 a box)
        // a convex 8-point ring round the x axis: bottom yb, top yt, half width hw (the bottom's half width hb)
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.014, col || ARM, { n: n || 3 });
        // a wing element across a span that bends: flat over |z| < zi at height y, falling (dy) out to zo; leading x0, chord c, pitch p
        const bent = (x0, c, y, p, th, zi, zo, dy, col, xt = x0, ct = c) => {   // (xt, ct: the tip's leading edge and chord: the front flaps swept clear of the tyres at full lock)
          K.wingPlank(x0, y, x0 - c, y + p, th, -zi, zi, col);
          for (const sd of [-1, 1]) K.plate([[x0, y, sd * zi], [x0 - c, y + p, sd * zi], [xt - ct, y + p + dy, sd * zo], [xt, y + dy, sd * zo]], th, col);
        };
        const NOSE = [ring(1.5, 0.205, 0.535, 0.185, 0.155), ring(2.0, 0.17, 0.45, 0.15, 0.12), ring(2.5, 0.12, 0.33, 0.11, 0.09), ring(2.8, 0.09, 0.2, 0.06, 0.05)];
        const podRings = (s) => { const pr = (x, yb, yt, zi, zo, k) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * k, s * zc); };
          return [pr(0.62, 0.36, 0.64, 0.3, 0.56, 0.6), pr(0.4, 0.22, 0.66, 0.3, 0.71, 0.28), pr(-0.6, 0.1, 0.42, 0.28, 0.6, 0.35), pr(-1.3, 0.1, 0.27, 0.22, 0.36, 0.6)]; };
        // ---- the tub (the survival cell); open over the cockpit (its inside: below, with the helpers); the tray under the engine; the
        //      floor with its edge wings, the plank, the big diffuser: 'body' ----
        const TUB = [ring(1.5, 0.2, 0.54, 0.19, 0.16), ring(0.9, 0.12, 0.6, 0.27, 0.23), ring(0.56, 0.105, 0.615, 0.32, 0.272), ring(-0.35, 0.1, 0.65, 0.38, 0.33)],
          COV = [ring(-0.36, 0.12, 0.97, 0.15, 0.34), ring(-0.7, 0.12, 0.86, 0.22, 0.34), ring(-1.3, 0.14, 0.6, 0.17, 0.22), ring(-1.95, 0.2, 0.42, 0.08, 0.1)];
        skinLayer(K, { TUB, COVER: COV, NOSE, podRings });
        // the band between two of those rings, the edges col(e) gives a colour (null: open)
        const band = (A, B, col) => { const c = [0, 0, 0]; for (const p of A.concat(B)) for (let i = 0; i < 3; i++) c[i] += p[i] / 16;
          for (let e = 0; e < 8; e++) { const cl = col(e), f = (e + 1) % 8; if (!cl) continue; const q = [A[e], B[e], B[f], A[f]];
            const u = [0, 1, 2].map(i => q[2][i] - q[0][i]), w = [0, 1, 2].map(i => q[3][i] - q[1][i]), m = [0, 1, 2].map(i => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4 - c[i]);
            const d = (u[1] * w[2] - u[2] * w[1]) * m[0] + (u[2] * w[0] - u[0] * w[2]) * m[1] + (u[0] * w[1] - u[1] * w[0]) * m[2]; K.face(d < 0 ? q.reverse() : q, cl); } };
        K.part('body', () => {
          K.skin(TUB.slice(0, 3), (k, e) => low(k, e) ? CF : top(k, e) ? S : P, CF, null);
          band(TUB[2], TUB[3], e => e === 2 || e === 3 ? null : e > 5 ? CF : P);   // (open over the cockpit)
          K.face(TUB[3].slice().reverse(), CF);                                                         // (its back wall, behind it the engine)
          for (let k = 0; k < 3; k++) band(COV[k], COV[k + 1], e => e > 5 ? CF : null);    // (the engine's tray: stays when the cover goes)
          K.box(0.05, 0.03, 0, 2.7, 0.035, 1.58, 0, CF);                                   // the floor, out to the tyres
          K.box(0.05, 0.015, 0, 2.6, 0.015, 0.3, 0, [0.5, 0.42, 0.3]);                     // the plank under it
          for (const sd of [-1, 1]) K.wingPlank(1.0, 0.07, 0.5, 0.12, 0.012, sd * 0.68, sd * 0.79, CF);   // the floor's edge wings
          K.face([[-1.25, 0.065, -0.6], [-1.25, 0.065, 0.6], [-2.25, 0.4, 0.6], [-2.25, 0.4, -0.6]], DK);   // the diffuser's roof
          for (const z of [-0.6, 0.6]) K.endplate([[-1.25, 0.05], [-2.28, 0.05], [-2.28, 0.42], [-1.25, 0.08]], z, 0.01, CF);
          K.deli('zadnje_luci', () => K.box(-2.3, 0.26, 0, 0.03, 0.06, 0.1, 0, [1, 0.12, 0.08]));                      // the rain light
          if (K.fitted && K.fitted.zadnje_luci) K.box(-2.295, 0.175, 0, 0.07, 0.19, 0.2, 0, CF);   // (the garage's pair: on a carrier under the diffuser's edge)
          K.deli('ogledala', () => { for (const sd of [-1, 1]) { bar([0.15, 0.6, sd * 0.3], [0.2, 0.7, sd * 0.42], 0.01, CF); K.box(0.2, 0.68, sd * 0.45, 0.06, 0.05, 0.13, 0, P); } });   // the mirrors
          // the wheel-wake winglets over the front tyres (on the brake ducts)
          for (const sd of [-1, 1]) {
            K.wingPlank(K.fx + 0.12, 0.76, K.fx - 0.12, 0.79, 0.012, sd * (K.hw - 0.2), sd * (K.hw + 0.02), CF);
            { const z = K.hw - 0.19, A = [K.fx + 0.016, sd * (z + 0.009)], B = [K.fx, sd * (z - 0.018)], C = [K.fx - 0.016, sd * (z + 0.009)];   // (its strut, up the tyre's inner side from the upper wishbone: the side to the tyre left out, the shell's 1575)
              for (const [a, b] of [[A, B], [B, C]]) { const q = [[a[0], 0.46, a[1]], [a[0], 0.78, a[1]], [b[0], 0.78, b[1]], [b[0], 0.46, b[1]]]; K.face(sd > 0 ? q.reverse() : q, CF); } }
          }
        });
        // ---- the slim engine cover with the airbox over the head, hinged at the tail: 'cover' ----
        K.part('cover', () => {
          for (let k = 0; k < 3; k++) band(COV[k], COV[k + 1], e => e > 5 ? null : top(k, e) ? P : K.shade(P, 0.86));
          K.face(COV[0], DK);   // (the airbox's mouth over the head: dark)
          K.face(COV[3].slice().reverse(), CF);
          K.deli('hauba', () => {});   // (the garage's engine cover top: mounts.hauba, along the spine behind the airbox; none stock)
        }, { hinge: [[-1.95, 0.42, -0.1], [-1.95, 0.42, 0.1]] });
        // ---- the halo over the cockpit in the body's colour: a hoop round the head, its centre post down to the tub ----
        K.part('body', () => {
          const sq = [[0.024, 0.024], [-0.024, 0.024], [-0.024, -0.024], [0.024, -0.024]];
          K.sweep(sq, [[-0.32, 0.65, -0.31], [-0.22, 0.82, -0.29], [0.12, 0.86, -0.25], [0.42, 0.85, -0.12], [0.5, 0.85, 0], [0.42, 0.85, 0.12], [0.12, 0.86, 0.25], [-0.22, 0.82, 0.29], [-0.32, 0.65, 0.31]], P);
          K.sweep(sq, [[0.5, 0.85, 0], [0.62, 0.74, 0], [0.7, 0.61, 0]], P);
        }, { noCrush: true, noDent: true });
        // ---- the driver, reclined deep in the tub: only the helmet and shoulders show ----
        K.driver(-0.06, 0.71, 0, { r: 0.13, lean: 0.8, suit: K.shade(P, 0.5), band: S, hands: [0.36, 0.55, 0.13] });
        // ---- the suspension: push-rod wishbones, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.1, hr = K.hw - 0.15;
          for (const sd of [-1, 1]) {
            for (const dx of [0.24, -0.24]) { bar([fx + dx, 0.46, sd * 0.19], [fx, 0.48, sd * hw]); bar([fx + dx, 0.22, sd * 0.16], [fx, 0.22, sd * hw]); }
            bar([fx, 0.22, sd * (hw - 0.05)], [fx - 0.1, 0.5, sd * 0.19], 0.012);
            for (const dx of [0.22, -0.18]) { bar([rx + dx, 0.46, sd * 0.24], [rx, 0.5, sd * hr]); bar([rx + dx, 0.2, sd * 0.2], [rx, 0.22, sd * hr]); }
            bar([rx, 0.36, sd * 0.2], [rx, 0.36, sd * hr], 0.025, DK, 4);
          }
        });
        // ---- the long, low nose, its tip on the front wing; the wing: four elements, low by the nose and climbing outboard, the
        //      curved endplates: 'nose' ----
        K.part('nose', () => {
          K.skin(NOSE,
            (k, e) => low(k, e) ? CF : top(k, e) ? S : P, CF, P);
          bent(2.86, 0.4, 0.06, 0.02, 0.022, 0.3, 0.98, 0.0, CF);      // the main plane, across the whole span
          bent(2.5, 0.2, 0.1, 0.05, 0.016, 0.16, 0.98, 0.06, CF, 2.54, 0.19);
          bent(2.34, 0.17, 0.16, 0.06, 0.014, 0.14, 0.98, 0.1, P, 2.55, 0.14);
          bent(2.2, 0.15, 0.22, 0.07, 0.012, 0.12, 0.98, 0.09, S, 2.6, 0.11);     // the top flap, in the second colour
          for (const sd of [-1, 1]) K.endplate([[2.88, 0.04], [2.14, 0.04], [2.26, 0.18], [2.3, 0.41], [2.47, 0.4], [2.76, 0.17]], sd * 0.99, 0.012, CF);
          K.number(2.05, 0.445, 0, 0.11, { dir: 'y', bg: WH });
        }, { hinge: [[1.5, 0.3, -0.2], [1.5, 0.3, 0.2]] });
        // ---- the side pods: a narrow, high intake, the deep undercut under it, the top falling steeply to the floor (the downwash ramp) ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          K.skin(podRings(s),
            (k, e) => (s < 0 ? e === 6 || e === 7 || e === 0 : e === 5 || e === 6 || e === 7) ? UND : top(k, e) ? P : K.shade(P, 0.88), DK, UND);   // (the intake's mouth dark)
          K.number(-0.25, 0.46, s * 0.705, 0.12, { dir: s < 0 ? '-z' : 'z', bg: WH });
        });
        // ---- the rear wing: a spoon main plane and the flap, their tips rolling down into short round endplates, on one swan-neck
        //      pylon; the beam wing low over the diffuser: 'wing' ----
        K.part('wing', () => {
          bent(-2.12, 0.34, 0.86, 0.04, 0.03, 0.2, 0.47, -0.05, P);
          K.deli('krilo', () => bent(-2.42, 0.22, 0.93, 0.1, 0.018, 0.2, 0.47, -0.05, S));
          for (const sd of [-1, 1]) {
            K.plate([[-2.1, 0.81, sd * 0.47], [-2.66, 0.98, sd * 0.47], [-2.66, 0.8, sd * 0.53], [-2.1, 0.66, sd * 0.53]], 0.016, P);   // the tips rolling down
            K.endplate([[-2.12, 0.5], [-2.62, 0.5], [-2.68, 0.66], [-2.62, 0.8], [-2.1, 0.66]], sd * 0.535, 0.012, CF);
          }
          K.wingPlank(-2.1, 0.36, -2.34, 0.4, 0.018, -0.52, 0.52, CF);   // the beam wing
          K.plate([[-1.9, 0.42, 0], [-2.05, 0.42, 0], [-2.3, 0.98, 0], [-2.18, 0.99, 0]].map(p => [p[0], p[1], 0.012]), 0.024, CF);   // the swan-neck pylon
        }, { hinge: [[-2.1, 0.45, -0.3], [-2.1, 0.45, 0.3]] });
        // ---- the inside, drawn once a part hangs or is gone (and in the garage): the footwell, the power unit under the engine cover,
        //      the coolers and the side-impact spars in the pods, the dampers on the front bulkhead, the underside.
        //      Every piece lies inside the shell (the tub, the cover, the pods, the nose) or under the floor ----
        const hi = K.hi, AL = [0.62, 0.63, 0.66], ALD = [0.42, 0.43, 0.46], LN = [0.23, 0.23, 0.25], FL = [0.19, 0.19, 0.21], PAD = [0.3, 0.31, 0.35],
          EXH = [0.62, 0.5, 0.38], GOLD = [0.74, 0.6, 0.26], CORE = [0.36, 0.37, 0.41], HOSE = [0.16, 0.32, 0.62], RED = [0.78, 0.13, 0.1], ORA = [0.96, 0.5, 0.1],
          YEL = [0.9, 0.76, 0.16], GRN = [0.2, 0.8, 0.28], BLU = [0.2, 0.42, 0.95], SCR = [0.1, 0.34, 0.42], SUIT = K.shade(P, 0.5);
        // a flat plate seen from the side `out` points to
        const face = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
        // a box's sides by letter: u up, d down, f forward, b back, l the z0 side, r the z1 side
        const box6 = (x0, x1, y0, y1, z0, z1, col, sides, top) => {
          const Q = { u: [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], d: [[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], f: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
            b: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], l: [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], r: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
            N = { u: [0, 1, 0], d: [0, -1, 0], f: [1, 0, 0], b: [-1, 0, 0], l: [0, 0, -1], r: [0, 0, 1] };
          for (const s of sides) face(Q[s], s === 'u' && top || col, N[s]); };
        // the walls between two [y, z] outlines at x0 and x1 (col: a colour, or (edge) => a colour or null), seen from outside (o.inw: from inside)
        const loft = (x0, A, x1, B, col, o) => { o = o || {}; const n = A.length, c = [0, 0], s = o.inw ? -1 : 1;
          for (const p of A.concat(B)) { c[0] += p[0] / (2 * n); c[1] += p[1] / (2 * n); }
          for (let i = 0; i < n; i++) { const j = (i + 1) % n, cl = typeof col === 'function' ? col(i) : col; if (!cl) continue;
            face([[x0, A[i][0], A[i][1]], [x0, A[j][0], A[j][1]], [x1, B[j][0], B[j][1]], [x1, B[i][0], B[i][1]]], cl,
              [0, s * ((A[i][0] + A[j][0] + B[i][0] + B[j][0]) / 4 - c[0]), s * ((A[i][1] + A[j][1] + B[i][1] + B[j][1]) / 4 - c[1])]); }
          if (o.capA) face(A.map(p => [x0, p[0], p[1]]), o.capA, [s * (x0 - x1), 0, 0]);
          if (o.capB) face(B.map(p => [x1, p[0], p[1]]), o.capB, [s * (x1 - x0), 0, 0]); };
        const two = (pts, col) => { K.face(pts, col); K.face(pts.slice().reverse(), col); };
        // a point by the driver's spine: t down it from the neck, off behind it (the seat's side), z
        const sp = (t, off, z) => [-0.09 + 0.717 * t - 0.697 * off, 0.57 - 0.697 * t - 0.717 * off, z];
        // the tub's lining: its rings a little inside the shell's
        const LIN = [ring(1.49, 0.2, 0.54, 0.19, 0.16), ring(0.9, 0.12, 0.6, 0.27, 0.23), ring(0.56, 0.105, 0.615, 0.32, 0.272), ring(-0.34, 0.1, 0.65, 0.38, 0.33)]
          .map(r => { const yc = (r[3][1] + r[7][1]) / 2; return { x: r[0][0], p: r.map(p => [yc + (p[1] - yc) * 0.96, p[2] * 0.96]) }; });
        // ---- the open cockpit, always drawn (po odločitvi uporabnika 23. 12.): the tub's lining from the dash to the seat's back wall,
        //      the padded rim round the opening ----
        K.part('body', () => {
          const B = LIN[2], C = LIN[3], at = (L, i) => [L.x, L.p[i][0], L.p[i][1]];
          loft(B.x, B.p, C.x, C.p, i => i === 2 || i === 3 ? null : i >= 6 ? FL : LN, { inw: true });
          face(C.p.map(p => [C.x, p[0], p[1]]), FL, [1, 0, 0]);
          face(B.p.map(p => [B.x, p[0], p[1]]), FL, [-1, 0, 0]);   // (the dark footwell under the dash)
          for (const i of [2, 4]) face([TUB[2][i], TUB[3][i], at(C, i), at(B, i)], PAD, [0, 1, 0]);
          for (const i of [2, 3]) face([TUB[2][i], TUB[2][i + 1], at(B, i + 1), at(B, i)], PAD, [-0.3, 1, 0]);
        });
        // the seat with its belts, the steering wheel, the dash
        K.part('body', () => {
          // the seat: a shell moulded round the back, its bolsters, the pan, the thigh support; the head padding
          const SE = [0.27, 0.27, 0.3], SE2 = [0.33, 0.33, 0.37];
          face([sp(-0.12, 0.125, -0.13), sp(-0.12, 0.125, 0.13), sp(0.5, 0.11, 0.115), sp(0.5, 0.11, -0.115)], SE2, [0.7, 0.72, 0]);
          face([sp(0.5, 0.11, -0.115), sp(0.5, 0.11, 0.115), [0.5, 0.16, 0.13], [0.5, 0.16, -0.13]], SE2, [0, 1, 0]);
          face([[0.5, 0.16, -0.13], [0.5, 0.16, 0.13], [0.6, 0.2, 0.13], [0.6, 0.2, -0.13]], SE, [-0.3, 1, 0]);
          for (const s of [-1, 1]) {
            face([sp(0.05, 0.125, s * 0.13), sp(0.5, 0.11, s * 0.115), sp(0.5, 0.055, s * 0.21), sp(0.05, 0.055, s * 0.21)], SE, [0.7, 0.72, -s * 0.5]);
            face([sp(0.5, 0.11, s * 0.115), [0.5, 0.16, s * 0.13], [0.5, 0.215, s * 0.2], sp(0.5, 0.055, s * 0.21)], SE, [0, 1, -s * 0.6]);
            face([[0.5, 0.16, s * 0.13], [0.6, 0.2, s * 0.13], [0.6, 0.25, s * 0.19], [0.5, 0.215, s * 0.2]], SE, [0, 1, -s * 0.6]);
            box6(-0.3, -0.14, 0.5, 0.56, s < 0 ? -0.225 : 0.15, s < 0 ? -0.15 : 0.225, PAD, s < 0 ? 'ufr' : 'ufl');
          }
          box6(-0.33, -0.25, 0.5, 0.6, -0.15, 0.15, PAD, 'uflr');
          // the belts: two shoulder straps to the buckle, the lap straps round the hips
          for (const s of [-1, 1]) {
            face([sp(0.1, -0.112, s * 0.05), sp(0.1, -0.112, s * 0.095), sp(0.37, -0.112, s * 0.045), sp(0.37, -0.112, 0)], S, [0.7, 0.72, 0]);
            const lap = [[0, -0.112], [0.1, -0.093], [0.15, -0.066], [0.185, -0.02]];
            for (let i = 0; i < 3; i++) face([sp(0.37, lap[i][1], s * lap[i][0]), sp(0.42, lap[i][1], s * lap[i][0]), sp(0.42, lap[i + 1][1], s * lap[i + 1][0]), sp(0.37, lap[i + 1][1], s * lap[i + 1][0])], S, [0.7, 0.72, s * 0.4]);
          }
          face([sp(0.355, -0.116, -0.03), sp(0.355, -0.116, 0.03), sp(0.435, -0.116, 0.03), sp(0.435, -0.116, -0.03)], AL, [0.7, 0.72, 0]);
          // the wheel: a flat plate with cut corners, the screen, the shift lights, buttons and dials, the grips, the paddles, the column
          const W = (a, b, e) => [0.4 + 0.263 * b - 0.965 * (e || 0), 0.53 + 0.965 * b + 0.263 * (e || 0), a], WN = [-0.965, 0.263, 0];
          const wq = (a0, a1, b0, b1, col, e) => face([W(a0, b0, e), W(a1, b0, e), W(a1, b1, e), W(a0, b1, e)], col, WN);
          face([W(-0.105, -0.05), W(0.105, -0.05), W(0.105, 0.036), W(0.07, 0.058), W(-0.07, 0.058), W(-0.105, 0.036)], [0.2, 0.2, 0.22], WN);
          wq(-0.04, 0.04, 0, 0.038, SCR, 0.003);
          wq(-0.04, -0.014, 0.042, 0.05, GRN, 0.003); wq(-0.013, 0.013, 0.042, 0.05, RED, 0.003); wq(0.014, 0.04, 0.042, 0.05, BLU, 0.003);
          [[-0.06, 0.028, RED], [0.06, 0.028, GRN], [-0.082, 0.004, YEL], [0.082, 0.004, BLU], [-0.06, -0.02, WH], [0.06, -0.02, ORA]].forEach(b => wq(b[0] - 0.009, b[0] + 0.009, b[1] - 0.008, b[1] + 0.008, b[2], 0.004));
          for (const a of [-0.034, 0, 0.034]) face([W(a - 0.012, -0.032, 0.004), W(a, -0.044, 0.004), W(a + 0.012, -0.032, 0.004), W(a, -0.02, 0.004)], a ? AL : YEL, WN);
          for (const s of [-1, 1]) {
            K.bar(W(s * 0.118, -0.058), W(s * 0.118, 0.046), 0.017, [0.26, 0.26, 0.29], { n: 4 });
            face([W(s * 0.026, -0.012, -0.02), W(s * 0.128, -0.022, -0.02), W(s * 0.128, 0.03, -0.02), W(s * 0.026, 0.02, -0.02)], AL, WN);
          }
          K.bar(W(0, 0, -0.002), W(0, 0, -0.045), 0.034, GOLD, { n: 6 });
          K.bar(W(0, 0, -0.04), [0.56, 0.487, 0], 0.02, AL, { n: 5 });
          // the dash hoop over the knees
          face([[0.55, 0.42, -0.25], [0.55, 0.42, 0.25], [0.55, 0.52, 0.225], [0.55, 0.6, 0], [0.55, 0.52, -0.225]], [0.3, 0.3, 0.33], [-1, 0, 0]);
          box6(0.15, 0.38, 0.4, 0.455, 0.24, 0.28, ALD, 'ulfb');
          [RED, YEL, GRN, BLU].forEach((c, i) => face([[0.18 + i * 0.05, 0.415, 0.238], [0.21 + i * 0.05, 0.415, 0.238], [0.21 + i * 0.05, 0.44, 0.238], [0.18 + i * 0.05, 0.44, 0.238]], c, [0, 0, -1]));
        }, { noCrush: true, noDent: true });
        // the driver's thighs (the rest of the legs: in the footwell, the inside)
        K.part('body', () => { for (const s of [-1, 1]) K.bar([0.27, 0.25, s * 0.09], [0.74, 0.4, s * 0.1], 0.07, SUIT, { n: 5, r2: 0.06 }); }, { sub: 'driver', noCrush: true, noDent: true });
        K.part('body', () => {
          // -- the footwell: the tub's lining ahead of the open cockpit, its front bulkhead
          LIN.slice(0, 3).forEach((A, k) => { if (k < 2) loft(A.x, A.p, LIN[k + 1].x, LIN[k + 1].p, i => i >= 6 ? FL : LN, { inw: true }); });
          face(LIN[0].p.map(p => [LIN[0].x, p[0], p[1]]), FL, [-1, 0, 0]);
          // the pedals, the fire bottle under the knees
          for (const s of [-1, 1]) {
            face([[1.33, 0.3, s * 0.09 - 0.03], [1.33, 0.3, s * 0.09 + 0.03], [1.37, 0.44, s * 0.09 + 0.03], [1.37, 0.44, s * 0.09 - 0.03]], AL, [-1, 0.3, 0]);
            K.bar([1.36, 0.4, s * 0.09], [1.39, 0.235, s * 0.09], 0.012, ALD, { n: 3 });
          }
          K.cyl([0.72, 0.2, -0.1], [0.72, 0.2, 0.1], 0.045, RED, { n: 6, capA: AL, capB: AL });

        }, { inner: true, noCrush: true });
        // -- the power unit under the engine cover, the car's own bay (bay: true: the garage opens the cover over it)
        K.part('body', () => {
          // the energy store behind the tub, the airbox's duct down to the plenum
          K.deli('akumulator', () => box6(-0.52, -0.38, 0.21, 0.44, -0.16, 0.16, GOLD, 'ufblr', K.shade(GOLD, 0.85)));
          loft(-0.38, [[0.66, -0.1], [0.66, 0.1], [0.84, 0.055], [0.84, -0.055]], -0.72, [[0.56, -0.09], [0.56, 0.09], [0.72, 0.09], [0.72, -0.09]], [0.3, 0.3, 0.33]);
          // the V6: the crankcase, the two banks with their coil packs, the plenum over the valley and its runners, the motor in the valley
          box6(-1.08, -0.52, 0.19, 0.3, -0.11, 0.11, ALD, 'lrdf');
          for (const s of [-1, 1]) {
            const bank = [[0.3, s * 0.04], [0.245, s * 0.125], [0.4, s * 0.175], [0.46, s * 0.11]];
            loft(-0.54, bank, -1.06, bank, i => i === 0 ? null : i === 2 ? AL : ALD, { capA: ALD, capB: ALD });
            const cp = u => [0.4 + 0.06 * u + 0.004, s * (0.175 - 0.065 * u + 0.004)];
            for (const x of [-0.63, -0.8, -0.97]) { const a = cp(0.22), b = cp(0.78);
              face([[x - 0.045, a[0], a[1]], [x + 0.045, a[0], a[1]], [x + 0.045, b[0], b[1]], [x - 0.045, b[0], b[1]]], YEL, [0, 0.74, s * 0.68]);
              K.bar([x, 0.49, s * 0.08], [x, 0.452, s * 0.118], 0.022, AL, { n: 3 });
              // the exhaust: a primary from each cylinder into the bank's collector
              const xe = x - 0.07, f = (-0.62 - xe) / 0.5;
              K.bar([x, 0.32, s * 0.15], [xe, 0.245 + 0.015 * f, s * (0.2 - 0.05 * f)], 0.02, EXH, { n: 3 });
            }
            K.bar([-0.62, 0.245, s * 0.2], [-1.12, 0.26, s * 0.15], 0.028, EXH, { n: 5 });
            K.bar([-1.12, 0.26, s * 0.15], [-1.2, 0.37, s * 0.07], 0.028, EXH, { n: 4 });
            K.bar([-0.52, 0.4, s * 0.03], [-0.6, 0.39, s * 0.03], 0.012, ORA, { n: 3 });
            if (hi) K.bar([-0.58, 0.455, s * 0.1], [-1.02, 0.455, s * 0.1], 0.01, GOLD, { n: 3 });   // (the fuel rail)
          }
          const pl = [[0.47, -0.085], [0.47, 0.085], [0.535, 0.085], [0.575, 0.04], [0.575, -0.04], [0.535, -0.085]];
          K.deli('filter_zraka', () => loft(-0.6, pl, -1.0, pl, i => i === 3 ? [0.34, 0.34, 0.38] : [0.28, 0.28, 0.31], { capA: [0.28, 0.28, 0.31], capB: [0.28, 0.28, 0.31] }));
          K.cyl([-0.6, 0.39, 0], [-1.06, 0.39, 0], 0.05, AL, { n: 6, capB: null });
          // the turbo behind the engine, its tail pipe down the cover's tail; the gearbox casing under it
          K.deli('turbo', () => K.cyl([-1.1, 0.39, 0], [-1.27, 0.39, 0], 0.085, AL, { n: 8, capA: null, capB: ALD }));
          K.bar([-1.27, 0.39, 0], [-1.38, 0.385, 0], 0.062, EXH, { n: 6, r2: 0.045 });
          K.bar([-1.38, 0.385, 0], [-1.93, 0.335, 0], 0.045, EXH, { n: 6, r2: 0.04 });
          loft(-1.08, [[0.18, -0.1], [0.18, 0.1], [0.3, 0.1], [0.3, -0.1]], -1.75, [[0.245, -0.06], [0.245, 0.06], [0.3, 0.06], [0.3, -0.06]], i => i === 2 ? AL : ALD, { capB: ALD });

        }, { inner: true, noCrush: true, bay: true });
        // the engine cover's lining (it goes with the cover)
        K.part('cover', () => { const I = COV.map(r => { const yc = (r[3][1] + r[7][1]) / 2; return { x: r[0][0], p: r.map(p => [yc + (p[1] - yc) * 0.96, p[2] * 0.96]) }; });
          for (let k = 0; k < 3; k++) loft(I[k].x, I[k].p, I[k + 1].x, I[k + 1].p, i => i > 5 ? null : LN, { inw: true }); }, { inner: true });
        K.part('body', () => {
          // -- in the pods: the laid-down cooler with its tanks and hoses, the two side-impact spars, the control box
          for (const s of [-1, 1]) {
            const rp = (x, y, k, z) => [x + 0.0036 * k, y + 0.0146 * k, s * z];
            face([rp(0.15, 0.328, 1, 0.405), rp(0.15, 0.328, 1, 0.57), rp(-0.25, 0.41, 1, 0.585), rp(-0.25, 0.41, 1, 0.39)], CORE, [0.24, 0.97, 0]);
            face([rp(0.15, 0.328, -1, 0.405), rp(0.15, 0.328, -1, 0.57), rp(-0.25, 0.41, -1, 0.585), rp(-0.25, 0.41, -1, 0.39)], CORE, [-0.24, -0.97, 0]);
            face([rp(0.15, 0.328, -1, 0.405), rp(0.15, 0.328, -1, 0.57), rp(0.15, 0.328, 1, 0.57), rp(0.15, 0.328, 1, 0.405)], AL, [1, -0.2, 0]);
            face([rp(-0.25, 0.41, -1, 0.39), rp(-0.25, 0.41, -1, 0.585), rp(-0.25, 0.41, 1, 0.585), rp(-0.25, 0.41, 1, 0.39)], AL, [-1, 0.2, 0]);
            face([rp(0.15, 0.328, -1, 0.405), rp(0.15, 0.328, 1, 0.405), rp(-0.25, 0.41, 1, 0.39), rp(-0.25, 0.41, -1, 0.39)], AL, [0, 0, -s]);
            face([rp(0.15, 0.328, -1, 0.57), rp(0.15, 0.328, 1, 0.57), rp(-0.25, 0.41, 1, 0.585), rp(-0.25, 0.41, -1, 0.585)], AL, [0, 0, s]);
            for (let i = 0, m = hi ? 9 : 5; i < m; i++) { const t = (i + 0.5) / m, x = 0.15 - 0.4 * t, y = 0.328 + 0.082 * t, zi = 0.405 - 0.015 * t + 0.012, zo = 0.57 + 0.015 * t - 0.012;
              face([rp(x + 0.014, y - 0.0035, 1.15, zi), rp(x + 0.014, y - 0.0035, 1.15, zo), rp(x - 0.014, y + 0.0035, 1.15, zo), rp(x - 0.014, y + 0.0035, 1.15, zi)], [0.52, 0.53, 0.57], [0.24, 0.97, 0]); }
            K.bar([0.155, 0.327, s * 0.4], [0.155, 0.327, s * 0.57], 0.023, AL, { n: 5 });
            K.bar([-0.255, 0.411, s * 0.385], [-0.255, 0.411, s * 0.59], 0.023, AL, { n: 5 });
            K.cyl([-0.4, 0.2, s * 0.47], [-0.4, 0.35, s * 0.47], 0.034, [0.8, 0.8, 0.76], { n: 6, capA: null, capB: RED });   // (the header tank)
            K.bar([-0.4, 0.33, s * 0.47], [-0.27, 0.4, s * 0.47], 0.012, HOSE, { n: 3 });
            K.bar([-0.25, 0.41, s * 0.43], [-0.3, 0.37, s * 0.385], 0.022, HOSE, { n: 4 });
            K.bar([0.15, 0.328, s * 0.45], [0.2, 0.4, s * 0.36], 0.02, HOSE, { n: 4 });
            K.bar([0.5, 0.5, s * 0.325], [0.5, 0.5, s * 0.6], 0.028, LN, { n: 5, r2: 0.016 });
            K.bar([0.34, 0.48, s * 0.325], [0.34, 0.45, s * 0.64], 0.022, LN, { n: 5, r2: 0.016 });
            { const unit = () => box6(-0.68, -0.48, 0.2, 0.29, s < 0 ? -0.5 : 0.37, s < 0 ? -0.37 : 0.5, ALD, 'ufblr', AL); if (s > 0) K.deli('cip', unit); else unit(); }
            K.bar([-0.48, 0.25, s * 0.42], [-0.3, 0.33, s * 0.37], 0.012, ORA, { n: 3 });
          }

          // -- on the front bulkhead, under the nose: the brake reservoirs and master cylinders, the heave damper across with its
          //    rockers on the upper two of the nose's four pins, the anti-roll bar across the lower two
          for (const s of [-1, 1]) {
            K.cyl([1.55, 0.36, s * 0.075], [1.55, 0.44, s * 0.075], 0.022, [0.86, 0.86, 0.8], { n: 5, capA: null, capB: GOLD });
            K.cyl([1.5, 0.33, s * 0.06], [1.63, 0.33, s * 0.06], 0.018, AL, { n: 4, capA: null });
            face([[1.62, 0.41, s * 0.09], [1.62, 0.35, s * 0.135], [1.565, 0.45, s * 0.1]], ALD, [0.5, 0.3, s]);
            for (const y of [0.29, 0.45]) K.bar([1.5, y, s * 0.1], [1.57, y, s * 0.1], 0.012, AL, { n: 3 });
            if (hi) K.bar([1.63, 0.33, s * 0.06], [1.49, 0.29, s * 0.1], 0.007, GOLD, { n: 3 });   // (the brake line back into the bulkhead)
          }
          K.cyl([1.62, 0.41, -0.09], [1.62, 0.41, 0.09], 0.024, YEL, { n: 6, capA: AL, capB: AL });
          K.bar([1.575, 0.29, -0.1], [1.575, 0.29, 0.1], 0.01, AL, { n: 3 });
        }, { inner: true, noCrush: true });
        // the driver's legs down the tub to the pedals (they go with the driver)
        K.part('body', () => {
          for (const s of [-1, 1]) {
            K.bar([0.72, 0.4, s * 0.1], [1.2, 0.3, s * 0.09], 0.058, SUIT, { n: 5, r2: 0.045 });
            K.cyl([1.2, 0.29, s * 0.09], [1.31, 0.42, s * 0.09], 0.045, [0.32, 0.32, 0.36], { n: 4 });
          }
        }, { inner: true, sub: 'driver', noCrush: true, noDent: true });
        // -- the underside: skid blocks in the plank, the tunnels' panels and ribs, the inlet fences, the edges' wear strips, the
        //    diffuser's strakes
        K.part('body', () => {
          const dn = (x0, x1, z0, z1, y, col) => face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, [0, -1, 0]);
          for (const x of [1.15, 0.45, -0.35, -1.05]) dn(x - 0.08, x + 0.08, -0.05, 0.05, 0.012, AL);
          for (const s of [-1, 1]) {
            dn(-1.2, 0.95, s * 0.2, s * 0.74, 0.027, [0.25, 0.25, 0.27]);
            for (const x of hi ? [0.72, 0.4, 0.08, -0.25, -0.58, -0.9] : [0.4, -0.25, -0.9]) dn(x - 0.02, x + 0.02, s * 0.2, s * 0.74, 0.025, [0.46, 0.47, 0.5]);
            dn(-1.2, 1.3, s * 0.755, s * 0.785, 0.027, AL);
            for (let i = 0; i < 3; i++) { const z0 = s * (0.25 + 0.12 * i), z1 = s * (0.37 + 0.16 * i); two([[1.35, 0.03, z0], [0.95, 0.03, z1], [0.95, 0.008, z1], [1.35, 0.012, z0]], [0.25, 0.25, 0.27]); }
          }
          // the diffuser's roof from above (the shell's faces down only)
          face([[-1.25, 0.069, -0.6], [-1.25, 0.069, 0.6], [-2.25, 0.404, 0.6], [-2.25, 0.404, -0.6]], [0.2, 0.2, 0.22], [0, 1, 0]);
          for (const z of [-0.42, -0.2, 0.2, 0.42]) two([[-1.27, 0.062, z], [-2.24, 0.39, z], [-2.24, 0.09, z], [-1.27, 0.035, z]], [0.22, 0.22, 0.24]);
        }, { inner: true, sub: 'dno', noCrush: true });
        K.part('body', () => { for (const id of ['crte', 'nalepke', 'antena']) K.deli(id, () => {}); });
        for (const id of ['celjusti', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (none stock)
        K.deli('vlecne_kljuke', () => {});   // (the garage's tow loops: on the nose's tip, on the tail's end; none stock)
        // (the garage's aero: no arches to flare on this car; its rear pieces no wider than the diffuser)
        { const kb = K.box, ks = K.skin, cz = (z) => Math.max(-0.595, Math.min(0.595, z)), old = { arches: K.arches, box: K.box, skin: K.skin };
          K.arches = []; K.box = (x, y, z, l, h, w, ...q) => { const z0 = x < -2.0 ? cz(z - w / 2) : z - w / 2, z1 = x < -2.0 ? cz(z + w / 2) : z + w / 2; kb(x, y, (z0 + z1) / 2, l, h, z1 - z0, ...q); };
          K.skin = (R, ...q) => ks(R.map(g => g.map(([x, y, z]) => [x, y, x < -2.0 ? cz(z) : z])), ...q);
          try { K.deli('aero', () => {}); } finally { Object.assign(K, old); } }
      },
    },
  });
})();
