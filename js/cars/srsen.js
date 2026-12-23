/* Vehicle 'srsen' — SRŠEN 3: a modern Formula car one class below the top one, a six-cylinder turbo behind the driver. Signature
   features: 1) the halo over the driver's head, 2) a long, low nose on a three-element front wing, 3) round side pods with an undercut, 4) the
   roll hoop with its triangular intake over the head, 5) a rear wing with square endplates on two pylons, a beam wing under it. L 5.10 W 1.90 H 1.01,
   wheelbase 3.15, overhangs F 0.85 R 1.10 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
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
    snd: { kind: 'i6', hz: 1.5, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 1.0, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 6, r: 0.38, h: 0.16, lx: 0.86, lz: 0, f: 0.22 },
        wing: { z: 1, th: 0.55, m: 6, rW: 0.33, h: 0.25, lx: -0.88, lz: 0, f: 0.8 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.33, h: 0.14, lx: -0.12, lz: -0.6, f: 0.35 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.33, h: 0.14, lx: -0.12, lz: 0.6, f: 0.35 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.09, 0.2], a: [70, 125] }, dim_gum: { w: 0.37 },
    },
    // the look: no loft: the tub, the engine cover with the roll hoop's intake, the floor, the halo, the suspension and the driver in
    // 'body'; the nose with the front wing ('nose'), the rear wing ('wing'), the side pods ('podL' / 'podR')
    look: {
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
        const bent = (x0, c, y, p, th, zi, zo, dy, col) => {
          K.wingPlank(x0, y, x0 - c, y + p, th, -zi, zi, col);
          for (const sd of [-1, 1]) K.plate([[x0, y, sd * zi], [x0 - c, y + p, sd * zi], [x0 - c, y + p + dy, sd * zo], [x0, y + dy, sd * zo]], th, col);
        };
        // ---- the tub, the cockpit's opening; the engine cover with the roll hoop's triangular intake over the head; the floor, the
        //      diffuser: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.35, 0.2, 0.55, 0.19, 0.16), ring(0.8, 0.11, 0.61, 0.27, 0.23), ring(0.3, 0.1, 0.63, 0.33, 0.28), ring(-0.35, 0.1, 0.64, 0.36, 0.31)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, CF);
          K.face([[0.4, 0.628, -0.19], [0.4, 0.628, 0.19], [-0.4, 0.648, 0.23], [-0.4, 0.648, -0.23]].reverse(), DK);
          K.skin([ring(-0.36, 0.12, 0.98, 0.1, 0.33), ring(-0.62, 0.12, 0.85, 0.22, 0.33), ring(-1.25, 0.14, 0.55, 0.16, 0.21), ring(-1.8, 0.18, 0.38, 0.08, 0.1)],
            (k, e) => low(k, e) ? CF : top(k, e) ? P : K.shade(P, 0.88), CF, CF);
          for (const sd of [-1, 1]) { const q = [[-0.37, 0.96, 0], [-0.37, 0.7, sd * 0.15], [-0.37, 0.84, sd * 0.04]]; K.face(sd > 0 ? q.reverse() : q, DK); }   // the intake's mouth
          K.box(0.0, 0.03, 0, 2.5, 0.035, 1.42, 0, CF);                                    // the floor, out to the tyres
          K.face([[-1.15, 0.065, -0.52], [-1.15, 0.065, 0.52], [-2.02, 0.34, 0.52], [-2.02, 0.34, -0.52]], DK);
          for (const z of [-0.52, 0.52]) K.endplate([[-1.15, 0.05], [-2.05, 0.05], [-2.05, 0.36], [-1.15, 0.08]], z, 0.01, CF);
          K.box(-2.08, 0.24, 0, 0.03, 0.06, 0.09, 0, [1, 0.12, 0.08]);                    // the rain light
          for (const sd of [-1, 1]) {
            bar([0.12, 0.58, sd * 0.29], [0.18, 0.68, sd * 0.4], 0.01, CF); K.box(0.18, 0.66, sd * 0.43, 0.05, 0.045, 0.11, 0, P);   // the mirrors
            K.wingPlank(K.fx + 0.1, 0.72, K.fx - 0.1, 0.75, 0.012, sd * (K.hw - 0.19), sd * (K.hw + 0.02), CF);   // the wheel-wake winglets
            bar([K.fx, 0.44, sd * (K.hw - 0.17)], [K.fx, 0.74, sd * (K.hw - 0.17)], 0.018, CF);   // (each on a strut up the tyre's inner side from the upper wishbone)
          }
        });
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
          bent(2.22, 0.19, 0.1, 0.05, 0.016, 0.14, 0.88, 0.07, P);
          bent(2.07, 0.16, 0.17, 0.07, 0.013, 0.12, 0.88, 0.11, S);
          for (const sd of [-1, 1]) K.endplate([[2.58, 0.04], [1.97, 0.04], [1.97, 0.34], [2.25, 0.32], [2.5, 0.14]], sd * 0.89, 0.012, CF);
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
          bent(-2.24, 0.2, 0.89, 0.1, 0.018, 0.22, 0.48, -0.03, S);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.92, 0.5], [-2.48, 0.5], [-2.48, 1.01], [-1.92, 0.94]], sd * 0.49, 0.012, CF);
            K.plate([[-1.82, 0.4, sd * 0.09], [-1.96, 0.4, sd * 0.09], [-2.12, 0.83, sd * 0.09], [-1.98, 0.83, sd * 0.09]], 0.014, CF);   // the pylons
          }
          K.wingPlank(-1.94, 0.33, -2.14, 0.37, 0.016, -0.48, 0.48, CF);   // the beam wing
        }, { hinge: [[-1.9, 0.45, -0.3], [-1.9, 0.45, 0.3]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
