/* Vehicle 'cmrlj' — ČMRLJ 4: a small junior Formula car, a four-cylinder behind the driver. Signature features: 1) a short, round tub
   with the halo over the cockpit, 2) a simple two-plane front wing under a low nose, 3) narrow, round side pods, 4) the roll hoop
   with the intake over the driver's head, 5) a small rear wing on two pylons. L 4.25 W 1.75 H 0.95, wheelbase 2.70, overhangs F 0.65
   R 0.90 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'cmrlj', name: 'ČMRLJ 4', cat: 'dirkalni', ord: 8, drive: 'MR',
    desc: 'Majhen mladinski dirkalnik formule: varovalni lok, preprosta krila, štirivaljnik.',
    phys: { mass: 570, a: 1.45, b: 1.25, kI: 0.95, kw: 120, redline: 7500, idle: 1800, gears: [3.0, 2.15, 1.68, 1.38, 1.17, 1.02], final: 4.1, rw: 0.3, cDrag: 0.72, len: 4.25, wid: 1.75, steerMax: 0.5,
      tracK: 1.15, brakeK: 1.1, spinK: 0.3, aero: 0.00005, loose: 0.8, dmgK: 1.2 },
    arc: { amax: 1.7, kv: 2.4, rmin: 5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.14, pwr: 0.06, out: 1.0, turn: 1.12, w: 1.02, tv: 0.8 },
    stats: { power: 3, grip: 6, weight: 10, drift: 5 },
    price: 45000, pk: 'ta1', field: ['cmrlj'],
    snd: { kind: 'i4', hz: 1.3, loud: 1.1 },
    partNames: { nose: 'nose and front wing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 0.95, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 5, r: 0.35, h: 0.12, lx: 0.86, lz: 0, f: 0.22 },
        wing: { z: 1, th: 0.55, m: 5, rW: 0.33, h: 0.08, lx: -0.88, lz: 0, f: 0.8 },
        podL: { z: 2, th: 0.55, m: 4, r: 0.3, h: 0.12, lx: -0.12, lz: -0.55, f: 0.3 },
        podR: { z: 3, th: 0.55, m: 4, r: 0.3, h: 0.12, lx: -0.12, lz: 0.55, f: 0.3 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.08, 0.16], a: [70, 125] }, dim_gum: { w: 0.26 },
    },
    // the look: no loft: the tub, the engine cover with the roll hoop's intake, the floor, the halo, the suspension and the driver in
    // 'body'; the nose with the front wing ('nose'), the rear wing ('wing'), the side pods ('podL' / 'podR')
    look: {
      body: { len: 4.25, wid: 1.75, roofY: 0.95, wz: 0.15,
        eye: { x: -0.05, y: 0.74, near: 0.12, tilt: 0.08, style: 'formula' },
        decalX: 1.55, decalY: 0.36, decalRz: -0.16, decalS: 0.2, decalPart: 'nose',
        engine: [-0.85, 0.42], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.27, wR: 0.18, rimK: 0.6, arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, CF = [0.2, 0.2, 0.21], DK = [0.11, 0.11, 0.12], ARM = [0.24, 0.24, 0.25], WH = [0.95, 0.95, 0.93];
        const D = 0.71;   // (round rings)
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.012, col || ARM, { n: n || 3 });
        // ---- the tub, the cockpit's opening; the engine cover with the roll hoop's intake over the head; the floor: 'body' ----
        K.part('body', () => {
          K.skin([ring(1.1, 0.16, 0.52, 0.2, 0.18), ring(0.55, 0.1, 0.6, 0.27, 0.24), ring(-0.35, 0.1, 0.62, 0.32, 0.28)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, CF);
          K.face([[0.32, 0.6, -0.18], [0.32, 0.6, 0.18], [-0.38, 0.62, 0.22], [-0.38, 0.62, -0.22]].reverse(), DK);
          K.skin([ring(-0.38, 0.12, 0.9, 0.13, 0.3), ring(-0.7, 0.12, 0.74, 0.24, 0.3), ring(-1.3, 0.14, 0.5, 0.18, 0.2), ring(-1.75, 0.18, 0.38, 0.08, 0.1)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, DK, CF);   // (the intake over the head: dark)
          K.box(-0.15, 0.03, 0, 2.3, 0.03, 1.0, 0, CF);                                   // the floor
          K.box(-1.82, 0.22, 0, 0.03, 0.05, 0.08, 0, [1, 0.12, 0.08]);                    // the rain light
          K.exhaust(-1.85, 0.34, 0.08, 0.03, 0.25, { col: [0.6, 0.6, 0.62], n: 6 });
          for (const sd of [-1, 1]) K.box(0.22, 0.66, sd * 0.4, 0.05, 0.04, 0.1, 0, P);   // the mirrors
        });
        // ---- the halo ----
        K.part('body', () => {
          const sq = [[0.02, 0.02], [-0.02, 0.02], [-0.02, -0.02], [0.02, -0.02]];
          K.sweep(sq, [[-0.3, 0.62, -0.3], [-0.2, 0.8, -0.28], [0.1, 0.84, -0.24], [0.38, 0.83, -0.1], [0.45, 0.83, 0], [0.38, 0.83, 0.1], [0.1, 0.84, 0.24], [-0.2, 0.8, 0.28], [-0.3, 0.62, 0.3]], CF);
          K.sweep(sq, [[0.45, 0.83, 0], [0.56, 0.72, 0], [0.62, 0.6, 0]], CF);
        }, { noCrush: true, noDent: true });
        K.driver(-0.08, 0.72, 0, { r: 0.13, lean: 0.7, suit: K.shade(P, 0.5), band: S, hands: [0.3, 0.56, 0.13] });
        // ---- the suspension: wishbones and push rods, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.1;
          for (const sd of [-1, 1]) {
            for (const dx of [0.18, -0.18]) { bar([fx + dx, 0.44, sd * 0.18], [fx, 0.44, sd * hw]); bar([fx + dx, 0.2, sd * 0.16], [fx, 0.19, sd * hw]); }
            for (const dx of [0.18, -0.15]) { bar([rx + dx, 0.42, sd * 0.2], [rx, 0.43, sd * hw]); bar([rx + dx, 0.18, sd * 0.18], [rx, 0.19, sd * hw]); }
            bar([rx, 0.3, sd * 0.17], [rx, 0.3, sd * hw], 0.02, DK, 4);
          }
        });
        // ---- the low nose and the two-plane front wing, its endplates: 'nose' ----
        K.part('nose', () => {
          K.skin([ring(1.1, 0.165, 0.515, 0.195, 0.175), ring(1.6, 0.17, 0.43, 0.14, 0.12), ring(2.0, 0.15, 0.3, 0.08, 0.07), ring(2.12, 0.15, 0.24, 0.05, 0.04)],
            (k, e) => low(k, e) ? CF : top(k, e) ? WH : P, CF, P);
          K.wingPlank(2.12, 0.1, 1.8, 0.12, 0.022, -0.82, 0.82, P);
          K.wingPlank(1.84, 0.14, 1.66, 0.21, 0.016, -0.82, 0.82, S);
          for (const sd of [-1, 1]) K.endplate([[2.14, 0.06], [1.62, 0.06], [1.62, 0.26], [1.95, 0.22]], sd * 0.83, 0.012, P);
          K.number(1.55, 0.44, 0, 0.11, { dir: 'y', bg: WH });
        }, { hinge: [[1.1, 0.3, -0.2], [1.1, 0.3, 0.2]] });
        // ---- the side pods: narrow and round, their intakes behind the front wheels ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw, s * zc); };
          K.skin([pr(0.4, 0.18, 0.5, 0.26, 0.6), pr(0.2, 0.12, 0.54, 0.26, 0.62), pr(-0.5, 0.1, 0.48, 0.26, 0.58), pr(-1.0, 0.1, 0.3, 0.24, 0.4)],
            (k, e) => low(k, e) ? CF : top(k, e) ? P : K.shade(P, 0.86), DK, CF);
          K.number(-0.25, 0.33, s * 0.615, 0.12, { dir: s < 0 ? '-z' : 'z', bg: WH });
        });
        // ---- the rear wing: one plane and a flap between endplates, on two pylons: 'wing' ----
        K.part('wing', () => {
          K.wingPlank(-1.68, 0.76, -2.02, 0.8, 0.03, -0.48, 0.48, P);
          K.wingPlank(-1.95, 0.84, -2.1, 0.92, 0.018, -0.48, 0.48, S);
          for (const sd of [-1, 1]) { K.endplate([[-1.62, 0.66], [-2.14, 0.66], [-2.14, 0.96], [-1.66, 0.9]], sd * 0.49, 0.012, P);
            K.plate([[-1.6, 0.36, sd * 0.12], [-1.72, 0.36, sd * 0.12], [-1.86, 0.8, sd * 0.12], [-1.76, 0.8, sd * 0.12]], 0.015, CF); }
        }, { hinge: [[-1.6, 0.4, -0.2], [-1.6, 0.4, 0.2]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});   // (the garage's calipers, the tyre smoke: none stock)
      },
    },
  });
})();
