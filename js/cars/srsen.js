/* Vehicle 'srsen' — SRŠEN 3: a modern Formula car one class below the top one, a six-cylinder turbo behind the driver. Signature
   features: 1) the halo over the driver's head, 2) a low, round nose over a two-plane front wing, 3) round, short side pods, 4) the
   roll hoop with its triangular intake over the head, 5) a rear wing with square endplates on two pylons. L 5.00 W 1.90 H 1.00,
   wheelbase 3.15, overhangs F 0.80 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'srsen', name: 'SRŠEN 3', cat: 'dirkalni', ord: 8, drive: 'MR',
    desc: 'Sodoben dirkalnik formule razred nižje: varovalni lok, okrogle stranice, šestvaljnik.',
    phys: { mass: 720, a: 1.7, b: 1.45, kI: 1.15, kw: 420, redline: 9000, idle: 3000, gears: [3.6, 2.75, 2.2, 1.82, 1.54, 1.32], final: 4.1, rw: 0.34, cDrag: 0.88, len: 5.0, wid: 1.9, steerMax: 0.47,
      tracK: 1.3, brakeK: 1.2, spinK: 0.15, aero: 0.0001, loose: 0.72, dmgK: 1.2, aiGap: 4.8, aiPass: 3.7, aiEdge: 1.5 },
    arc: { amax: 2.0, kv: 2.5, rmin: 5.8 },
    csp: { bx: 0.15, coast: -0.048, thr: 0, liftP: 0.13, pwr: 0.06, out: 1.05, turn: 1.1, w: 1.02, tv: 0.8 },
    stats: { power: 8, grip: 9, weight: 9, drift: 3 },
    price: 160000, pk: 'ta1', field: ['srsen'],
    snd: { kind: 'i6', hz: 1.5, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 1.0, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 6, r: 0.38, h: 0.12, lx: 0.86, lz: 0, f: 0.22 },
        wing: { z: 1, th: 0.55, m: 6, rW: 0.33, h: 0.08, lx: -0.88, lz: 0, f: 0.8 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.33, h: 0.12, lx: -0.12, lz: -0.6, f: 0.35 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.33, h: 0.12, lx: -0.12, lz: 0.6, f: 0.35 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.09, 0.2], a: [70, 125] }, dim_gum: { w: 0.33 },
    },
    // the look: no loft: the tub, the engine cover with the roll hoop's intake, the floor, the halo, the suspension and the driver in
    // 'body'; the nose with the front wing ('nose'), the rear wing ('wing'), the side pods ('podL' / 'podR')
    look: {
      body: { len: 5.0, wid: 1.9, roofY: 1.0, wz: 0.17,
        eye: { x: -0.02, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 1.85, decalY: 0.36, decalRz: -0.14, decalS: 0.21, decalPart: 'nose',
        engine: [-0.95, 0.48], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.33, wR: 0.22, rimK: 0.62, arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, CF = [0.18, 0.18, 0.19], DK = [0.1, 0.1, 0.11], ARM = [0.22, 0.22, 0.23], UND = K.shade(P, 0.7), WH = [0.96, 0.96, 0.94];
        const D = 0.71;   // (round rings)
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.013, col || ARM, { n: n || 3 });
        // ---- the tub, the cockpit's opening; the engine cover with the roll hoop's intake over the head; the floor: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.35, 0.18, 0.55, 0.2, 0.17), ring(0.8, 0.11, 0.62, 0.28, 0.24), ring(0.3, 0.1, 0.64, 0.34, 0.29), ring(-0.35, 0.1, 0.65, 0.36, 0.31)],
            (k, e) => low(k, e) ? CF : top(k, e) ? DK.map(c => c + 0.75) : P, CF, CF);
          K.face([[0.4, 0.635, -0.19], [0.4, 0.635, 0.19], [-0.4, 0.655, 0.23], [-0.4, 0.655, -0.23]].reverse(), DK);
          K.skin([ring(-0.36, 0.12, 1.0, 0.1, 0.34), ring(-0.62, 0.12, 0.86, 0.26, 0.34), ring(-1.3, 0.14, 0.54, 0.2, 0.24), ring(-1.75, 0.18, 0.4, 0.09, 0.11)],
            (k, e) => low(k, e) ? CF : top(k, e) ? P : K.shade(P, 0.9), CF, CF);
          for (const sd of [-1, 1]) { const q = [[-0.37, 0.98, 0], [-0.37, 0.72, sd * 0.16], [-0.37, 0.86, sd * 0.04]]; K.face(sd > 0 ? q.reverse() : q, DK); }   // the intake's mouth (a triangle)
          K.box(0.0, 0.03, 0, 2.8, 0.035, 1.24, 0, CF);
          K.face([[-1.4, 0.065, -0.5], [-1.4, 0.065, 0.5], [-2.0, 0.3, 0.5], [-2.0, 0.3, -0.5]], DK);
          for (const sd of [-1, 1]) K.endplate([[-1.4, 0.05], [-2.02, 0.05], [-2.02, 0.32], [-1.4, 0.08]], sd * 0.5, 0.01, CF);
          K.box(-2.08, 0.24, 0, 0.03, 0.06, 0.09, 0, [1, 0.12, 0.08]);
          for (const sd of [-1, 1]) K.box(0.24, 0.68, sd * 0.43, 0.05, 0.045, 0.11, 0, P);
        });
        // ---- the halo ----
        K.part('body', () => {
          const sq = [[0.021, 0.021], [-0.021, 0.021], [-0.021, -0.021], [0.021, -0.021]];
          K.sweep(sq, [[-0.32, 0.65, -0.31], [-0.22, 0.81, -0.29], [0.12, 0.85, -0.25], [0.4, 0.84, -0.12], [0.48, 0.84, 0], [0.4, 0.84, 0.12], [0.12, 0.85, 0.25], [-0.22, 0.81, 0.29], [-0.32, 0.65, 0.31]], CF);
          K.sweep(sq, [[0.48, 0.84, 0], [0.6, 0.73, 0], [0.68, 0.61, 0]], CF);
        }, { noCrush: true, noDent: true });
        K.driver(-0.06, 0.72, 0, { r: 0.13, lean: 0.78, suit: K.shade(P, 0.5), band: S, hands: [0.34, 0.56, 0.13] });
        // ---- the suspension: wishbones, the push rods, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.11;
          for (const sd of [-1, 1]) {
            for (const dx of [0.2, -0.2]) { bar([fx + dx, 0.46, sd * 0.19], [fx, 0.48, sd * hw]); bar([fx + dx, 0.22, sd * 0.16], [fx, 0.21, sd * hw]); }
            bar([fx, 0.22, sd * (hw - 0.05)], [fx - 0.1, 0.5, sd * 0.19], 0.012);
            for (const dx of [0.2, -0.16]) { bar([rx + dx, 0.45, sd * 0.22], [rx, 0.48, sd * hw]); bar([rx + dx, 0.2, sd * 0.19], [rx, 0.21, sd * hw]); }
            bar([rx, 0.34, sd * 0.18], [rx, 0.34, sd * hw], 0.024, DK, 4);
          }
        });
        // ---- the low, round nose and the two-plane front wing, its endplates: 'nose' ----
        K.part('nose', () => {
          K.skin([ring(1.35, 0.185, 0.545, 0.195, 0.165), ring(1.85, 0.18, 0.46, 0.15, 0.13), ring(2.25, 0.16, 0.34, 0.09, 0.08), ring(2.48, 0.15, 0.24, 0.05, 0.04)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, P);
          K.wingPlank(2.55, 0.09, 2.2, 0.11, 0.024, -0.9, 0.9, P);
          K.wingPlank(2.25, 0.14, 2.03, 0.23, 0.017, -0.9, 0.9, S);
          for (const sd of [-1, 1]) K.endplate([[2.58, 0.05], [1.98, 0.05], [2.0, 0.3], [2.35, 0.26]], sd * 0.91, 0.012, P);
          K.number(1.85, 0.46, 0, 0.12, { dir: 'y', bg: WH });
        }, { hinge: [[1.35, 0.3, -0.2], [1.35, 0.3, 0.2]] });
        // ---- the side pods: round and short, their intakes behind the front wheels ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * 0.85, s * zc); };
          K.skin([pr(0.4, 0.18, 0.58, 0.3, 0.68), pr(0.2, 0.12, 0.6, 0.3, 0.72), pr(-0.45, 0.1, 0.52, 0.3, 0.66), pr(-1.1, 0.1, 0.32, 0.26, 0.44)],
            (k, e) => low(k, e) ? UND : top(k, e) ? P : K.shade(P, 0.88), DK, UND);
          K.number(-0.3, 0.38, s * 0.705, 0.13, { dir: s < 0 ? '-z' : 'z', bg: WH });
        });
        // ---- the rear wing: a plane and a flap between square endplates on two pylons: 'wing' ----
        K.part('wing', () => {
          K.wingPlank(-1.98, 0.82, -2.34, 0.86, 0.032, -0.5, 0.5, P);
          K.wingPlank(-2.26, 0.9, -2.44, 0.99, 0.02, -0.5, 0.5, S);
          for (const sd of [-1, 1]) { K.endplate([[-1.92, 0.5], [-2.48, 0.5], [-2.48, 1.02], [-1.92, 1.02]], sd * 0.51, 0.012, P);
            K.plate([[-1.85, 0.4, sd * 0.1], [-2.0, 0.4, sd * 0.1], [-2.16, 0.84, sd * 0.1], [-2.02, 0.84, sd * 0.1]], 0.015, CF); }
        }, { hinge: [[-1.9, 0.45, -0.3], [-1.9, 0.45, 0.3]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
