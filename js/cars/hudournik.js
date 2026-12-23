/* Vehicle 'hudournik' — HUDOURNIK 26: a modern Formula car, hybrid V6 behind the driver. Signature features: 1) the halo over the
   driver's head in the body's colour, 2) a long, low nose on a four-element front wing climbing outboard, 3) a spoon rear wing on one
   swan-neck pylon with a beam wing under it, 4) side pods with a deep undercut, wide rear and narrow front tyres, 5) a wide floor with
   its edge wings and a big diffuser. L 5.60 W 2.00 H 1.05, wheelbase 3.60, overhangs F 0.90 R 1.10 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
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
    snd: { kind: 'v8hi', hz: 1.7, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 0.98, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 8, r: 0.4, h: 0.16, lx: 0.86, lz: 0, f: 0.25 },
        wing: { z: 1, th: 0.55, m: 7, rW: 0.33, h: 0.25, lx: -0.88, lz: 0, f: 0.8 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.35, h: 0.14, lx: -0.15, lz: -0.6, f: 0.35 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.35, h: 0.14, lx: -0.15, lz: 0.6, f: 0.35 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.1, 0.22], a: [70, 125] }, dim_gum: { w: 0.41 },
    },
    // the look: no loft: the tub, the engine cover, the floor, the halo, the suspension and the driver in 'body'; the nose with the front
    // wing ('nose'), the rear wing with its beam wing ('wing'), the side pods ('podL' / 'podR')
    look: {
      body: { len: 5.6, wid: 2.0, roofY: 0.98, wz: 0.21,
        eye: { x: -0.02, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 2.3, decalY: 0.33, decalRz: -0.14, decalS: 0.22, decalPart: 'nose',
        engine: [-1.0, 0.5], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.31, wR: 0.41, rimK: 0.72, rim: [0.2, 0.2, 0.22], arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, CF = [0.17, 0.17, 0.18], DK = [0.1, 0.1, 0.11], ARM = [0.2, 0.2, 0.21], UND = K.shade(P, 0.62), WH = [0.96, 0.96, 0.94];
        const D = 0.74;   // (the rings' corners: 0.71 an ellipse, 1 a box)
        // a convex 8-point ring round the x axis: bottom yb, top yt, half width hw (the bottom's half width hb)
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.014, col || ARM, { n: n || 3 });
        // a wing element across a span that bends: flat over |z| < zi at height y, falling (dy) out to zo; leading x0, chord c, pitch p
        const bent = (x0, c, y, p, th, zi, zo, dy, col) => {
          K.wingPlank(x0, y, x0 - c, y + p, th, -zi, zi, col);
          for (const sd of [-1, 1]) K.plate([[x0, y, sd * zi], [x0 - c, y + p, sd * zi], [x0 - c, y + p + dy, sd * zo], [x0, y + dy, sd * zo]], th, col);
        };
        // ---- the tub (the survival cell); the cockpit's rim; the slim engine cover with the airbox over the head and a low fin; the
        //      floor with its edge wings, the plank, the big diffuser: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.5, 0.2, 0.54, 0.19, 0.16), ring(0.9, 0.12, 0.6, 0.27, 0.23), ring(0.35, 0.1, 0.63, 0.34, 0.29), ring(-0.35, 0.1, 0.65, 0.38, 0.33)],
            (k, e) => low(k, e) ? CF : top(k, e) ? S : P, CF, CF);
          K.face([[0.42, 0.638, -0.19], [0.42, 0.638, 0.19], [-0.4, 0.658, 0.23], [-0.4, 0.658, -0.23]].reverse(), DK);   // (the cockpit's opening)
          K.skin([ring(-0.36, 0.12, 0.97, 0.15, 0.34), ring(-0.7, 0.12, 0.86, 0.22, 0.34), ring(-1.3, 0.14, 0.6, 0.17, 0.22), ring(-1.95, 0.2, 0.42, 0.08, 0.1)],
            (k, e) => low(k, e) ? CF : top(k, e) ? P : K.shade(P, 0.86), DK, CF);   // (the airbox's mouth over the head: dark)
          K.box(0.05, 0.03, 0, 2.7, 0.035, 1.58, 0, CF);                                   // the floor, out to the tyres
          K.box(0.05, 0.015, 0, 2.6, 0.015, 0.3, 0, [0.5, 0.42, 0.3]);                     // the plank under it
          for (const sd of [-1, 1]) K.wingPlank(1.0, 0.07, 0.5, 0.12, 0.012, sd * 0.68, sd * 0.79, CF);   // the floor's edge wings
          K.face([[-1.25, 0.065, -0.6], [-1.25, 0.065, 0.6], [-2.25, 0.4, 0.6], [-2.25, 0.4, -0.6]], DK);   // the diffuser's roof
          for (const z of [-0.6, 0.6]) K.endplate([[-1.25, 0.05], [-2.28, 0.05], [-2.28, 0.42], [-1.25, 0.08]], z, 0.01, CF);
          K.box(-2.3, 0.26, 0, 0.03, 0.06, 0.1, 0, [1, 0.12, 0.08]);                      // the rain light
          for (const sd of [-1, 1]) { bar([0.15, 0.6, sd * 0.3], [0.2, 0.7, sd * 0.42], 0.01, CF); K.box(0.2, 0.68, sd * 0.45, 0.06, 0.05, 0.13, 0, P); }   // the mirrors
          // the wheel-wake winglets over the front tyres (on the brake ducts)
          for (const sd of [-1, 1]) {
            K.wingPlank(K.fx + 0.12, 0.76, K.fx - 0.12, 0.79, 0.012, sd * (K.hw - 0.2), sd * (K.hw + 0.02), CF);
            bar([K.fx, 0.46, sd * (K.hw - 0.18)], [K.fx, 0.78, sd * (K.hw - 0.18)], 0.018, CF);   // (its strut, up the tyre's inner side from the upper wishbone)
          }
        });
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
          K.skin([ring(1.5, 0.205, 0.535, 0.185, 0.155), ring(2.0, 0.17, 0.45, 0.15, 0.12), ring(2.5, 0.12, 0.33, 0.11, 0.09), ring(2.8, 0.09, 0.2, 0.06, 0.05)],
            (k, e) => low(k, e) ? CF : top(k, e) ? S : P, CF, P);
          bent(2.86, 0.4, 0.06, 0.02, 0.022, 0.3, 0.98, 0.0, CF);      // the main plane, across the whole span
          bent(2.5, 0.2, 0.1, 0.05, 0.016, 0.16, 0.98, 0.06, CF);
          bent(2.34, 0.17, 0.16, 0.06, 0.014, 0.14, 0.98, 0.1, P);
          bent(2.2, 0.15, 0.22, 0.07, 0.012, 0.12, 0.98, 0.13, S);     // the top flap, in the second colour
          for (const sd of [-1, 1]) K.endplate([[2.88, 0.04], [2.1, 0.04], [2.04, 0.18], [2.07, 0.37], [2.32, 0.35], [2.75, 0.16]], sd * 0.99, 0.012, CF);
          K.number(2.05, 0.445, 0, 0.11, { dir: 'y', bg: WH });
        }, { hinge: [[1.5, 0.3, -0.2], [1.5, 0.3, 0.2]] });
        // ---- the side pods: a narrow, high intake, the deep undercut under it, the top falling steeply to the floor (the downwash ramp) ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo, k) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * k, s * zc); };
          K.skin([pr(0.62, 0.36, 0.64, 0.3, 0.56, 0.6), pr(0.4, 0.22, 0.66, 0.3, 0.71, 0.28), pr(-0.6, 0.1, 0.42, 0.28, 0.6, 0.35), pr(-1.3, 0.1, 0.27, 0.22, 0.36, 0.6)],
            (k, e) => (s < 0 ? e === 6 || e === 7 || e === 0 : e === 5 || e === 6 || e === 7) ? UND : top(k, e) ? P : K.shade(P, 0.88), DK, UND);   // (the intake's mouth dark)
          K.number(-0.25, 0.46, s * 0.705, 0.12, { dir: s < 0 ? '-z' : 'z', bg: WH });
        });
        // ---- the rear wing: a spoon main plane and the flap, their tips rolling down into short round endplates, on one swan-neck
        //      pylon; the beam wing low over the diffuser: 'wing' ----
        K.part('wing', () => {
          bent(-2.12, 0.34, 0.86, 0.04, 0.03, 0.2, 0.47, -0.05, P);
          bent(-2.42, 0.22, 0.93, 0.1, 0.018, 0.2, 0.47, -0.05, S);
          for (const sd of [-1, 1]) {
            K.plate([[-2.1, 0.81, sd * 0.47], [-2.66, 0.98, sd * 0.47], [-2.66, 0.8, sd * 0.53], [-2.1, 0.66, sd * 0.53]], 0.016, P);   // the tips rolling down
            K.endplate([[-2.12, 0.5], [-2.62, 0.5], [-2.68, 0.66], [-2.62, 0.8], [-2.1, 0.66]], sd * 0.535, 0.012, CF);
          }
          K.wingPlank(-2.1, 0.36, -2.34, 0.4, 0.018, -0.52, 0.52, CF);   // the beam wing
          K.plate([[-1.9, 0.42, 0], [-2.05, 0.42, 0], [-2.3, 0.98, 0], [-2.18, 0.99, 0]].map(p => [p[0], p[1], 0.012]), 0.024, CF);   // the swan-neck pylon
        }, { hinge: [[-2.1, 0.45, -0.3], [-2.1, 0.45, 0.3]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});   // (the garage's calipers, the tyre smoke: none stock)
      },
    },
  });
})();
