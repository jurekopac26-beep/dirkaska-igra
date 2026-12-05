/* Vehicle 'kragulj' — KRAGULJ 18: a modern Formula car with a short nose, hybrid V6 behind the driver. Signature features: 1) the
   halo over the driver's head, 2) a short, wide nose on a four-element front wing with square endplates, 3) the deflector boards beside the tub,
   4) a tall shark fin along the engine cover, 5) a flat rear wing on two pylons between tall square endplates, a beam wing under it. L 5.40 W 2.00 H 1.05,
   wheelbase 3.55, overhangs F 0.80 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'kragulj', name: 'KRAGULJ 18', cat: 'dirkalni', ord: 9, drive: 'MR',
    desc: 'Dirkalnik formule s kratkim nosom: varovalni lok, plavut na pokrovu, deske ob kokpitu.',
    phys: { mass: 760, a: 1.9, b: 1.65, kI: 1.25, kw: 590, redline: 12000, idle: 4000, gears: [4.2, 3.45, 2.88, 2.42, 2.06, 1.75, 1.48, 1.24], final: 4.2, rw: 0.36, cDrag: 0.92, len: 5.4, wid: 2.0, steerMax: 0.46,
      tracK: 1.38, brakeK: 1.28, spinK: 0.12, aero: 0.00012, loose: 0.7, dmgK: 1.2, aiGap: 5, aiPass: 3.8, aiEdge: 1.6 },
    arc: { amax: 1.94, kv: 2.6, rmin: 6 },
    csp: { bx: 0.15, coast: -0.05, thr: 0, liftP: 0.12, pwr: 0.06, out: 1.05, turn: 1.1, w: 1.02, tv: 0.8 },
    stats: { power: 10, grip: 10, weight: 10, drift: 4 },
    expect: { t100: [2.42, 2.74], vmax: [262, 276], latG: [2.72, 2.84], d100: [17.9, 19.5] },   // (measured 2.56 / 269 / 2.78 / 18.6)
    price: 550000, pk: 'ta1', field: ['kragulj'],
    snd: { kind: 'v8hi', hz: 1.6, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 0.95, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 8, r: 0.4, h: 0.16, lx: 0.86, lz: 0, f: 0.25 },
        wing: { z: 1, th: 0.55, m: 7, rW: 0.33, h: 0.25, lx: -0.9, lz: 0, f: 0.75 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.35, h: 0.14, lx: -0.1, lz: -0.6, f: 0.4 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.35, h: 0.14, lx: -0.1, lz: 0.6, f: 0.4 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.1, 0.21], a: [70, 125] }, dim_gum: { w: 0.4 },
    },
    // the look: no loft: the tub, the engine cover with its fin, the floor, the halo, the suspension and the driver in 'body'; the short
    // nose with the front wing ('nose'), the rear wing ('wing'), the side pods with the deflector boards ('podL' / 'podR')
    look: {
      body: { len: 5.4, wid: 2.0, roofY: 0.95, wz: 0.21,
        eye: { x: -0.02, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 2.0, decalY: 0.4, decalRz: -0.1, decalS: 0.22, decalPart: 'nose',
        engine: [-1.0, 0.5], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.3, wR: 0.4, rimK: 0.72, rim: [0.2, 0.2, 0.22], arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, CF = [0.17, 0.17, 0.18], DK = [0.1, 0.1, 0.11], ARM = [0.2, 0.2, 0.21], UND = K.shade(P, 0.62), WH = [0.96, 0.96, 0.94];
        const D = 0.76;   // (the rings' corners: 0.71 an ellipse, 1 a box)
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
        // ---- the tub; the cockpit's rim; the engine cover with the airbox and the shark fin; the floor, the diffuser;
        //      the deflector boards beside the tub: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.45, 0.22, 0.56, 0.19, 0.15), ring(0.9, 0.12, 0.61, 0.27, 0.22), ring(0.35, 0.1, 0.64, 0.34, 0.29), ring(-0.35, 0.1, 0.65, 0.38, 0.33)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, CF);
          K.face([[0.42, 0.643, -0.19], [0.42, 0.643, 0.19], [-0.4, 0.66, 0.23], [-0.4, 0.66, -0.23]].reverse(), DK);   // (the cockpit's opening)
          K.skin([ring(-0.36, 0.12, 0.96, 0.15, 0.34), ring(-0.72, 0.12, 0.84, 0.23, 0.34), ring(-1.3, 0.14, 0.58, 0.17, 0.22), ring(-1.9, 0.2, 0.42, 0.08, 0.1)],
            (k, e) => low(k, e) ? CF : top(k, e) ? P : K.shade(P, 0.86), DK, CF);
          K.endplate([[-0.6, 0.9], [-2.05, 0.86], [-2.05, 0.46], [-1.75, 0.42], [-0.6, 0.82]], 0, 0.012, P);   // the shark fin, up to the rear wing
          K.number(-1.45, 0.68, 0.008, 0.12, { dir: 'z', bg: WH });
          K.number(-1.45, 0.68, -0.008, 0.12, { dir: '-z', bg: WH });
          K.box(0.05, 0.03, 0, 2.65, 0.035, 1.56, 0, CF);                                  // the floor, out to the tyres
          K.face([[-1.25, 0.065, -0.58], [-1.25, 0.065, 0.58], [-2.22, 0.38, 0.58], [-2.22, 0.38, -0.58]], DK);   // the diffuser's roof
          for (const z of [-0.58, 0.58]) K.endplate([[-1.25, 0.05], [-2.25, 0.05], [-2.25, 0.4], [-1.25, 0.08]], z, 0.01, CF);
          K.box(-2.28, 0.25, 0, 0.03, 0.06, 0.1, 0, [1, 0.12, 0.08]);                     // the rain light
          for (const sd of [-1, 1]) {
            bar([0.15, 0.6, sd * 0.3], [0.2, 0.7, sd * 0.42], 0.01, CF); K.box(0.2, 0.68, sd * 0.45, 0.06, 0.05, 0.13, 0, P);   // the mirrors
            K.endplate([[1.3, 0.07], [0.75, 0.07], [0.72, 0.36], [1.2, 0.3]], sd * 0.45, 0.01, CF);   // the deflector boards
            K.wingPlank(K.fx + 0.12, 0.76, K.fx - 0.12, 0.79, 0.012, sd * (K.hw - 0.17), sd * (K.hw + 0.02), CF);   // the wheel-wake winglets
          }
        });
        // ---- the halo in the body's colour ----
        K.part('body', () => {
          const sq = [[0.024, 0.024], [-0.024, 0.024], [-0.024, -0.024], [0.024, -0.024]];
          K.sweep(sq, [[-0.32, 0.65, -0.31], [-0.22, 0.82, -0.29], [0.12, 0.86, -0.25], [0.42, 0.85, -0.12], [0.5, 0.85, 0], [0.42, 0.85, 0.12], [0.12, 0.86, 0.25], [-0.22, 0.82, 0.29], [-0.32, 0.65, 0.31]], P);
          K.sweep(sq, [[0.5, 0.85, 0], [0.62, 0.74, 0], [0.7, 0.62, 0]], P);
        }, { noCrush: true, noDent: true });
        K.driver(-0.06, 0.71, 0, { r: 0.13, lean: 0.8, suit: K.shade(P, 0.5), band: S, hands: [0.36, 0.55, 0.13] });
        // ---- the suspension: pull-rod wishbones, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.1, hr = K.hw - 0.15;
          for (const sd of [-1, 1]) {
            for (const dx of [0.24, -0.24]) { bar([fx + dx, 0.47, sd * 0.19], [fx, 0.48, sd * hw]); bar([fx + dx, 0.24, sd * 0.16], [fx, 0.22, sd * hw]); }
            bar([fx, 0.48, sd * (hw - 0.05)], [fx - 0.12, 0.24, sd * 0.19], 0.012);
            for (const dx of [0.22, -0.18]) { bar([rx + dx, 0.46, sd * 0.24], [rx, 0.5, sd * hr]); bar([rx + dx, 0.2, sd * 0.2], [rx, 0.22, sd * hr]); }
            bar([rx, 0.36, sd * 0.2], [rx, 0.36, sd * hr], 0.025, DK, 4);
          }
        });
        // ---- a short, wide nose ending on the second element; the main plane under it; three flaps climbing outboard,
        //      square endplates: 'nose' ----
        K.part('nose', () => {
          K.skin([ring(1.45, 0.225, 0.555, 0.185, 0.145), ring(1.9, 0.19, 0.47, 0.16, 0.13), ring(2.3, 0.15, 0.36, 0.13, 0.11), ring(2.5, 0.13, 0.27, 0.1, 0.08)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, P);
          bent(2.74, 0.42, 0.06, 0.02, 0.022, 0.32, 0.97, 0.02, CF);
          bent(2.38, 0.2, 0.11, 0.05, 0.016, 0.1, 0.97, 0.08, S);
          bent(2.22, 0.17, 0.17, 0.07, 0.014, 0.1, 0.97, 0.12, P);
          bent(2.08, 0.14, 0.24, 0.07, 0.012, 0.1, 0.97, 0.14, S);
          for (const sd of [-1, 1]) {
            K.endplate([[2.76, 0.04], [1.98, 0.04], [1.98, 0.4], [2.3, 0.4], [2.7, 0.2]], sd * 0.98, 0.012, CF);
          }
          K.number(1.95, 0.465, 0, 0.11, { dir: 'y', bg: WH });
        }, { hinge: [[1.45, 0.3, -0.2], [1.45, 0.3, 0.2]] });
        // ---- the side pods: a wide, low intake, a shallower undercut, the top falling to the floor ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo, k) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * k, s * zc); };
          K.skin([pr(0.6, 0.28, 0.58, 0.3, 0.66, 0.7), pr(0.38, 0.17, 0.62, 0.3, 0.72, 0.45), pr(-0.6, 0.1, 0.45, 0.28, 0.62, 0.5), pr(-1.3, 0.1, 0.28, 0.22, 0.36, 0.7)],
            (k, e) => (s < 0 ? e === 6 || e === 7 || e === 0 : e === 5 || e === 6 || e === 7) ? UND : top(k, e) ? P : K.shade(P, 0.88), DK, UND);
          K.number(-0.25, 0.44, s * 0.72, 0.12, { dir: s < 0 ? '-z' : 'z', bg: WH });
        });
        // ---- the rear wing: a flat main plane and a deep flap between tall square endplates, on two pylons; the beam wing: 'wing' ----
        K.part('wing', () => {
          K.wingPlank(-2.1, 0.84, -2.42, 0.88, 0.03, -0.5, 0.5, P);
          K.wingPlank(-2.36, 0.92, -2.6, 1.02, 0.018, -0.5, 0.5, S);
          for (const sd of [-1, 1]) {
            K.endplate([[-2.06, 0.48], [-2.64, 0.48], [-2.64, 1.05], [-2.06, 0.96]], sd * 0.51, 0.012, P);
            K.plate([[-1.92, 0.42, sd * 0.07], [-2.06, 0.42, sd * 0.07], [-2.26, 0.86, sd * 0.07], [-2.12, 0.86, sd * 0.07]], 0.014, CF);   // the pylons
          }
          K.wingPlank(-2.08, 0.34, -2.3, 0.38, 0.018, -0.5, 0.5, CF);   // the beam wing
        }, { hinge: [[-2.1, 0.45, -0.3], [-2.1, 0.45, 0.3]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
