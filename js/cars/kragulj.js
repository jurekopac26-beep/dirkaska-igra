/* Vehicle 'kragulj' — KRAGULJ 18: a modern Formula car of the high-nose years, hybrid V6 behind the driver. Signature features: 1) the
   halo over the driver's head, 2) a high nose with a thin tip down to a four-plane front wing, 3) the deflector boards beside the tub,
   4) a tall shark fin along the engine cover, 5) a low, wide rear wing on two pylons with a small plane under it. L 5.40 W 2.00 H 0.95,
   wheelbase 3.55, overhangs F 0.80 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'kragulj', name: 'KRAGULJ 18', cat: 'dirkalni', ord: 7, drive: 'MR',
    desc: 'Dirkalnik formule z visokim nosom: varovalni lok, plavut na pokrovu, široko zadnje krilo.',
    phys: { mass: 760, a: 1.9, b: 1.65, kI: 1.25, kw: 590, redline: 12000, idle: 4000, gears: [4.2, 3.45, 2.88, 2.42, 2.06, 1.75, 1.48, 1.24], final: 4.2, rw: 0.36, cDrag: 0.92, len: 5.4, wid: 2.0, steerMax: 0.46,
      tracK: 1.38, brakeK: 1.28, spinK: 0.12, aero: 0.00012, loose: 0.7, dmgK: 1.2, aiGap: 5, aiPass: 3.8, aiEdge: 1.6 },
    arc: { amax: 2.15, kv: 2.6, rmin: 6 },
    csp: { bx: 0.15, coast: -0.05, thr: 0, liftP: 0.12, pwr: 0.06, out: 1.05, turn: 1.1, w: 1.02, tv: 0.8 },
    stats: { power: 10, grip: 9, weight: 9, drift: 2 },
    price: 220000, pk: 'ta1', field: ['kragulj'],
    snd: { kind: 'v8hi', hz: 1.6, loud: 1.2 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 0.95, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 8, r: 0.4, h: 0.12, lx: 0.86, lz: 0, f: 0.25 },
        wing: { z: 1, th: 0.55, m: 7, rW: 0.33, h: 0.08, lx: -0.9, lz: 0, f: 0.75 },
        podL: { z: 2, th: 0.55, m: 5, r: 0.35, h: 0.12, lx: -0.1, lz: -0.6, f: 0.4 },
        podR: { z: 3, th: 0.55, m: 5, r: 0.35, h: 0.12, lx: -0.1, lz: 0.6, f: 0.4 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.1, 0.21], a: [70, 125] }, dim_gum: { w: 0.38 },
    },
    // the look: no loft: the tub, the engine cover with its fin, the floor, the halo, the suspension and the driver in 'body'; the high
    // nose with the front wing ('nose'), the rear wing ('wing'), the side pods with the deflector boards ('podL' / 'podR')
    look: {
      body: { len: 5.4, wid: 2.0, roofY: 0.95, wz: 0.19,
        eye: { x: -0.02, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 2.0, decalY: 0.4, decalRz: -0.1, decalS: 0.22, decalPart: 'nose',
        engine: [-1.0, 0.5], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.38, wR: 0.23, rimK: 0.6, arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, CF = [0.17, 0.17, 0.18], DK = [0.1, 0.1, 0.11], ARM = [0.2, 0.2, 0.21], UND = K.shade(P, 0.7), WH = [0.96, 0.96, 0.94];
        const D = 0.78;
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.014, col || ARM, { n: n || 3 });
        // ---- the tub, the cockpit's opening; the engine cover with the airbox and the shark fin; the floor, the diffuser: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.5, 0.26, 0.6, 0.2, 0.15), ring(0.9, 0.14, 0.64, 0.28, 0.22), ring(0.35, 0.1, 0.65, 0.35, 0.28), ring(-0.35, 0.1, 0.66, 0.38, 0.32)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, CF);
          K.face([[0.42, 0.648, -0.2], [0.42, 0.648, 0.2], [-0.4, 0.668, 0.24], [-0.4, 0.668, -0.24]].reverse(), DK);
          K.skin([ring(-0.36, 0.12, 0.94, 0.15, 0.34), ring(-0.75, 0.12, 0.8, 0.27, 0.34), ring(-1.35, 0.14, 0.56, 0.2, 0.24), ring(-1.85, 0.18, 0.4, 0.09, 0.11)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, DK, CF);
          K.endplate([[-0.55, 0.9], [-2.15, 0.84], [-2.15, 0.44], [-1.8, 0.4], [-0.55, 0.82]], 0, 0.012, P);   // the shark fin, up to the rear wing
          K.number(-1.45, 0.66, 0.008, 0.13, { dir: 'z', bg: WH });
          K.number(-1.45, 0.66, -0.008, 0.13, { dir: '-z', bg: WH });
          K.box(0.0, 0.03, 0, 3.1, 0.035, 1.36, 0, CF);
          K.box(0.0, 0.015, 0, 2.9, 0.015, 0.3, 0, [0.5, 0.42, 0.3]);
          K.face([[-1.55, 0.065, -0.55], [-1.55, 0.065, 0.55], [-2.3, 0.36, 0.55], [-2.3, 0.36, -0.55]], DK);
          for (const sd of [-1, 1]) K.endplate([[-1.55, 0.05], [-2.32, 0.05], [-2.32, 0.38], [-1.55, 0.08]], sd * 0.55, 0.01, CF);
          K.box(-2.36, 0.24, 0, 0.03, 0.06, 0.09, 0, [1, 0.12, 0.08]);
          for (const sd of [-1, 1]) { bar([0.2, 0.62, sd * 0.32], [0.25, 0.72, sd * 0.44], 0.01, CF); K.box(0.25, 0.7, sd * 0.47, 0.05, 0.05, 0.12, 0, P); }
        });
        // ---- the halo ----
        K.part('body', () => {
          const sq = [[0.022, 0.022], [-0.022, 0.022], [-0.022, -0.022], [0.022, -0.022]];
          K.sweep(sq, [[-0.32, 0.66, -0.32], [-0.22, 0.82, -0.3], [0.12, 0.86, -0.26], [0.42, 0.85, -0.12], [0.5, 0.85, 0], [0.42, 0.85, 0.12], [0.12, 0.86, 0.26], [-0.22, 0.82, 0.3], [-0.32, 0.66, 0.32]], CF);
          K.sweep(sq, [[0.5, 0.85, 0], [0.62, 0.75, 0], [0.7, 0.64, 0]], CF);
        }, { noCrush: true, noDent: true });
        K.driver(-0.06, 0.72, 0, { r: 0.13, lean: 0.8, suit: K.shade(P, 0.5), band: S, hands: [0.36, 0.56, 0.13] });
        // ---- the suspension: wishbones up to the high nose, the push rods, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.12;
          for (const sd of [-1, 1]) {
            for (const dx of [0.22, -0.22]) { bar([fx + dx, 0.54, sd * 0.18], [fx, 0.5, sd * hw]); bar([fx + dx, 0.32, sd * 0.15], [fx, 0.22, sd * hw]); }
            bar([fx, 0.24, sd * (hw - 0.05)], [fx - 0.1, 0.56, sd * 0.18], 0.012);
            for (const dx of [0.22, -0.18]) { bar([rx + dx, 0.46, sd * 0.24], [rx, 0.5, sd * hw]); bar([rx + dx, 0.2, sd * 0.2], [rx, 0.22, sd * hw]); }
            bar([rx, 0.36, sd * 0.2], [rx, 0.36, sd * hw], 0.025, DK, 4);
          }
        });
        // ---- the high nose, its thin tip falling to the front wing: four planes, the endplates, the pylons: 'nose' ----
        K.part('nose', () => {
          K.skin([ring(1.5, 0.27, 0.595, 0.195, 0.145), ring(2.05, 0.3, 0.55, 0.15, 0.1), ring(2.45, 0.26, 0.45, 0.08, 0.06), ring(2.65, 0.14, 0.26, 0.035, 0.03)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, P);
          K.wingPlank(2.8, 0.08, 2.4, 0.1, 0.022, -0.95, 0.95, P);
          K.wingPlank(2.44, 0.12, 2.24, 0.18, 0.016, -0.95, -0.2, S); K.wingPlank(2.44, 0.12, 2.24, 0.18, 0.016, 0.2, 0.95, S);
          K.wingPlank(2.27, 0.2, 2.13, 0.27, 0.014, -0.95, -0.4, P); K.wingPlank(2.27, 0.2, 2.13, 0.27, 0.014, 0.4, 0.95, P);
          K.wingPlank(2.16, 0.29, 2.06, 0.34, 0.012, -0.95, -0.55, S); K.wingPlank(2.16, 0.29, 2.06, 0.34, 0.012, 0.55, 0.95, S);
          for (const sd of [-1, 1]) { K.endplate([[2.82, 0.05], [2.02, 0.05], [2.02, 0.37], [2.45, 0.32]], sd * 0.96, 0.012, P);
            K.plate([[2.5, 0.1, sd * 0.05], [2.66, 0.1, sd * 0.05], [2.6, 0.28, sd * 0.05], [2.45, 0.3, sd * 0.05]], 0.01, CF); }
          K.number(2.0, 0.552, 0, 0.12, { dir: 'y', bg: WH });
        }, { hinge: [[1.5, 0.35, -0.2], [1.5, 0.35, 0.2]] });
        // ---- the side pods: high, square shoulders, their intakes behind the deflector boards ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw * 0.8, s * zc); };
          K.skin([pr(0.45, 0.2, 0.62, 0.3, 0.74), pr(0.25, 0.12, 0.64, 0.3, 0.78), pr(-0.5, 0.1, 0.58, 0.3, 0.7), pr(-1.2, 0.08, 0.32, 0.26, 0.44)],
            (k, e) => low(k, e) ? UND : top(k, e) ? P : K.shade(P, 0.88), DK, UND);
          const bd = [[1.0, 0.06], [0.55, 0.06], [0.55, 0.5], [0.9, 0.36]];
          K.endplate(bd, s * 0.5, 0.01, CF);   // the deflector board
          K.endplate([[0.5, 0.06], [-0.9, 0.06], [-0.9, 0.12], [0.5, 0.18]], s * 0.8, 0.01, CF);   // the floor's edge fence
        });
        // ---- the rear wing: low and wide, two planes between endplates on two pylons; the small plane under it: 'wing' ----
        K.part('wing', () => {
          K.wingPlank(-2.18, 0.78, -2.6, 0.82, 0.035, -0.6, 0.6, P);
          K.wingPlank(-2.5, 0.86, -2.72, 0.95, 0.02, -0.6, 0.6, WH);
          for (const sd of [-1, 1]) { K.endplate([[-2.1, 0.4], [-2.76, 0.4], [-2.76, 0.99], [-2.16, 0.92]], sd * 0.61, 0.012, P);
            K.plate([[-2.1, 0.4, sd * 0.1], [-2.25, 0.4, sd * 0.1], [-2.42, 0.8, sd * 0.1], [-2.28, 0.8, sd * 0.1]], 0.015, CF); }
          K.wingPlank(-2.22, 0.44, -2.42, 0.47, 0.015, -0.2, 0.2, CF);   // the small plane over the exhaust
        }, { hinge: [[-2.1, 0.45, -0.3], [-2.1, 0.45, 0.3]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
