/* Vehicle 'gepard' — GEPARD 79: a late-1970s ground-effect Formula car, V8 behind the driver. Signature features: 1) wide, flat side
   pods between the wheels with skirts down to the road, 2) a slim wedge nose with small wings, 3) a tall airbox over the driver's head,
   4) a wide rear wing on a central pylon over the bare gearbox, 5) the driver sitting high in an open cockpit behind a small screen.
   L 4.40 W 2.10 H 1.05, wheelbase 2.75, overhangs F 0.60 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'gepard', name: 'GEPARD 79', cat: 'dirkalni', ord: 7, drive: 'MR',
    desc: 'Dirkalnik formule s konca 70-ih: široki stranski krili s krili do tal in zračnik.',
    phys: { mass: 600, a: 1.6, b: 1.15, kI: 1.05, kw: 360, redline: 11000, idle: 3000, gears: [3.2, 2.45, 1.95, 1.6, 1.33], final: 4.4, rw: 0.34, cDrag: 0.85, len: 4.4, wid: 2.1, steerMax: 0.48,
      tracK: 1.3, brakeK: 1.15, spinK: 0.2, aero: 0.0001, loose: 0.75, dmgK: 1.2, aiGap: 4.5, aiPass: 3.6, aiEdge: 1.5 },
    arc: { amax: 1.95, kv: 2.5, rmin: 5.5 },
    csp: { bx: 0.14, coast: -0.046, thr: 0, liftP: 0.14, pwr: 0.07, out: 1.05, turn: 1.12, w: 1.02, tv: 0.85 },
    stats: { power: 7, grip: 8, weight: 10, drift: 5 },
    price: 140000, pk: 'ta1', field: ['gepard'],
    snd: { kind: 'v8', hz: 1.35, loud: 1.3 },
    partNames: { nose: 'nose and front wings', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 1.05, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 5, r: 0.35, h: 0.12, lx: 0.82, lz: 0, f: 0.2 },
        wing: { z: 1, th: 0.55, m: 6, rW: 0.33, h: 0.08, lx: -0.88, lz: 0, f: 0.85 },
        podL: { z: 2, th: 0.55, m: 6, r: 0.4, h: 0.12, lx: 0, lz: -0.6, f: 0.2 },
        podR: { z: 3, th: 0.55, m: 6, r: 0.4, h: 0.12, lx: 0, lz: 0.6, f: 0.2 },
      },
    },
    // where the garage's parts go (js/deli.js): as on the kart, the wheels' and the paint's only (no loft: every panel an explicit part)
    mounts: {
      platisca: {},
      zavore: { s: 1 }, matice: { k: 1, r: 0.2, lock: true },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.08, 0.17], a: [70, 125] }, dim_gum: { w: 0.4 },
    },
    // the look: no loft: the tub, the screen, the airbox, the engine and the gearbox, the roll hoop, the suspension and the driver in
    // 'body'; the wedge nose with its wings ('nose'), the rear wing ('wing'), the side pods with their skirts ('podL' / 'podR')
    look: {
      body: { len: 4.4, wid: 2.1, roofY: 1.05, wz: 0.22,
        eye: { x: -0.18, y: 0.84, near: 0.12, tilt: 0.06, style: 'open' },
        decalX: 1.75, decalY: 0.36, decalRz: -0.2, decalS: 0.2, decalPart: 'nose',
        engine: [-0.85, 0.45], engRear: true,
        crush: { x0: 0, x1: 0, z: 0 } },
      wheels: { style: 'slick', w: 0.4, wR: 0.18, rimK: 0.55, arch: false, gap: 0.03 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, DK = [0.12, 0.12, 0.13], AL = [0.62, 0.63, 0.66], ARM = [0.55, 0.56, 0.6], UND = K.shade(P, 0.62), G = K.GLASS;
        const D = 0.8;
        const ring = (x, yb, yt, hw, hb, zc) => { const yc = (yb + yt) / 2, hh = (yt - yb) / 2, b = hb == null ? hw : hb, z0 = zc || 0;
          return [[x, yc - hh * D, z0 - b * D], [x, yc, z0 - hw], [x, yc + hh * D, z0 - hw * D], [x, yt, z0], [x, yc + hh * D, z0 + hw * D], [x, yc, z0 + hw], [x, yc - hh * D, z0 + b * D], [x, yb, z0]]; };
        const top = (k, e) => e === 2 || e === 3, low = (k, e) => e === 6 || e === 7;
        const bar = (a, b, r, col, n) => K.bar(a, b, r || 0.014, col || ARM, { n: n || 3 });
        // ---- the tub, the cockpit's rim, the screen; the airbox behind the head; the engine cover over the V8; 'body' ----
        K.part('body', () => {
          K.skin([ring(1.25, 0.12, 0.5, 0.2, 0.2), ring(0.6, 0.1, 0.58, 0.27, 0.27), ring(-0.05, 0.1, 0.6, 0.3, 0.3), ring(-0.45, 0.1, 0.6, 0.3, 0.3)],
            (k, e) => low(k, e) ? DK : top(k, e) ? S : P, DK, DK);
          K.face([[0.32, 0.585, -0.17], [0.32, 0.585, 0.17], [-0.45, 0.605, 0.22], [-0.45, 0.605, -0.22]].reverse(), DK);   // (the cockpit's opening)
          for (const sd of [-1, 1]) { const q = [[0.4, 0.57, sd * 0.03], [0.4, 0.57, sd * 0.25], [0.3, 0.72, sd * 0.22], [0.3, 0.72, sd * 0.03]]; K.face(sd > 0 ? q : q.reverse(), G); }   // the screen, two panes facing forward
          K.skin([ring(-0.42, 0.55, 1.02, 0.12, 0.2), ring(-0.75, 0.5, 0.96, 0.16, 0.22), ring(-1.15, 0.4, 0.62, 0.2, 0.24)],
            (k, e) => top(k, e) ? S : P, DK, P);   // (the airbox: its mouth over the driver's head dark)
          K.skin([ring(-0.42, 0.1, 0.56, 0.3, 0.3), ring(-1.1, 0.1, 0.5, 0.26, 0.24), ring(-1.3, 0.12, 0.42, 0.2, 0.18)], (k, e) => low(k, e) ? DK : P, P, DK);
          K.box(-1.55, 0.12, 0, 0.5, 0.3, 0.32, 0, AL);                                  // the gearbox (bare, behind the engine)
          K.box(-1.82, 0.2, 0, 0.06, 0.12, 0.12, 0, [1, 0.12, 0.08]);                    // the rain light
          for (const sd of [-1, 1]) K.exhaust(-1.85, 0.36, sd * 0.2, 0.035, 0.4, { col: [0.55, 0.52, 0.5], n: 6 });
          for (const sd of [-1, 1]) { bar([0.2, 0.58, sd * 0.28], [0.2, 0.66, sd * 0.42], 0.01, DK); K.box(0.2, 0.64, sd * 0.45, 0.07, 0.05, 0.11, 0, P); }   // the mirrors on stalks
        });
        // ---- the roll hoop behind the head (inside the airbox's front) ----
        K.part('body', () => K.sweep([[0.017, 0], [0, 0.017], [-0.017, 0], [0, -0.017]], [[-0.44, 0.58, -0.2], [-0.44, 0.88, -0.14], [-0.44, 0.96, 0], [-0.44, 0.88, 0.14], [-0.44, 0.58, 0.2]], AL), { noCrush: true, noDent: true });
        // ---- the driver, sitting up: helmet, shoulders and arms over the rim ----
        K.driver(-0.18, 0.82, 0, { r: 0.13, lean: 0.35, suit: [0.92, 0.92, 0.9], band: P, hands: [0.2, 0.64, 0.14] });
        // ---- the suspension: rocker arms at the front, wishbones at the back, the drive shafts ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, hw = K.hw - 0.14;
          for (const sd of [-1, 1]) {
            for (const dx of [0.18, -0.18]) { bar([fx + dx, 0.42, sd * 0.2], [fx, 0.46, sd * hw]); bar([fx + dx, 0.2, sd * 0.18], [fx, 0.2, sd * hw]); }
            for (const dx of [0.2, -0.16]) { bar([rx + dx, 0.44, sd * 0.2], [rx, 0.48, sd * hw]); bar([rx + dx, 0.2, sd * 0.2], [rx, 0.2, sd * hw]); }
            bar([rx, 0.34, sd * 0.15], [rx, 0.34, sd * hw], 0.025, DK, 4);
            bar([rx + 0.05, 0.22, sd * (hw - 0.1)], [rx + 0.12, 0.5, sd * 0.22], 0.02, [0.85, 0.6, 0.18], 4);   // the coil-over
          }
        });
        // ---- the wedge nose and its small wings, their endplates: 'nose' ----
        K.part('nose', () => {
          K.skin([ring(1.25, 0.125, 0.495, 0.195, 0.195), ring(1.7, 0.13, 0.42, 0.17, 0.17), ring(2.1, 0.13, 0.26, 0.13, 0.13), ring(2.2, 0.14, 0.2, 0.11, 0.11)],
            (k, e) => low(k, e) ? DK : top(k, e) ? S : P, DK, P);
          for (const sd of [-1, 1]) {
            const z0 = sd * 0.16, z1 = sd * 0.78;
            K.wingPlank(2.05, 0.17, 1.7, 0.22, 0.025, Math.min(z0, z1), Math.max(z0, z1), P);
            K.wingPlank(1.76, 0.24, 1.6, 0.3, 0.016, Math.min(z0, z1), Math.max(z0, z1), S);
            K.endplate([[2.08, 0.12], [1.58, 0.12], [1.58, 0.33], [1.95, 0.26]], z1, 0.012, P);
          }
          K.number(1.5, 0.46, 0, 0.12, { dir: 'y', bg: [0.96, 0.96, 0.94] });
        }, { hinge: [[1.25, 0.25, -0.2], [1.25, 0.25, 0.2]] });
        // ---- the side pods: wide, flat-topped wings between the wheels, their radiator intakes at the front, the skirts down to the
        //      road along their outer edge ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const pr = (x, yb, yt, zi, zo) => { const zc = (zi + zo) / 2, hw = (zo - zi) / 2; return ring(x, yb, yt, hw, hw, s * zc); };
          K.skin([pr(0.95, 0.12, 0.36, 0.28, 0.86), pr(0.75, 0.08, 0.44, 0.28, 0.9), pr(-0.6, 0.08, 0.46, 0.28, 0.9), pr(-0.95, 0.12, 0.36, 0.28, 0.86)],
            (k, e) => low(k, e) ? UND : top(k, e) ? P : K.shade(P, 0.86), DK, UND);
          const zo = s * 0.905, q = [[0.8, 0.02, zo], [-0.75, 0.02, zo], [-0.75, 0.3, zo], [0.8, 0.3, zo]];
          K.face(s > 0 ? q : q.reverse(), DK);   // the skirt (facing out)
          K.number(-0.05, 0.3, s * 0.912, 0.16, { dir: s < 0 ? '-z' : 'z', bg: [0.96, 0.96, 0.94] });
          const st = [[0.7, 0.452, s * 0.5], [-0.55, 0.462, s * 0.5], [-0.55, 0.462, s * 0.62], [0.7, 0.452, s * 0.62]]; K.face(s > 0 ? st : st.reverse(), S);   // a stripe along its top
        });
        // ---- the rear wing: a wide plane and its flap between flat endplates, on a central pylon from the gearbox: 'wing' ----
        K.part('wing', () => {
          K.wingPlank(-1.72, 0.86, -2.1, 0.9, 0.04, -0.58, 0.58, P);
          K.wingPlank(-2.02, 0.94, -2.18, 1.03, 0.02, -0.58, 0.58, S);
          for (const sd of [-1, 1]) K.endplate([[-1.66, 0.76], [-2.22, 0.76], [-2.22, 1.07], [-1.7, 1.0]], sd * 0.59, 0.012, P);
          K.plate([[-1.6, 0.42, 0.01], [-1.75, 0.42, 0.01], [-1.95, 0.88, 0.01], [-1.8, 0.88, 0.01]], 0.02, DK);
        }, { hinge: [[-1.7, 0.45, -0.2], [-1.7, 0.45, 0.2]] });
        for (const id of ['celjusti', 'dim_gum']) K.deli(id, () => {});   // (the garage's calipers, the tyre smoke: none stock)
      },
    },
  });
})();
