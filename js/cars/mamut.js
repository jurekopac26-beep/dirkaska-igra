/* Vehicle 'mamut' — MAMUT: a monster truck with a closed boxy off-roader shell on a tube chassis (invented; no real model). Signature
   features: 1) a tall closed box shell with glass all round, lifted high on the tube chassis, 2) four round lamps in a square chrome nose,
   3) a lamp bar on the roof's front edge, a tube bull bar on the front bumper, 4) a broad stripe along the sides, a rear hatch with its
   window, 5) gold rims in huge flotation tyres. L 5.00 W 3.20 H 3.20, wheelbase 3.40 (m). (GOLJAT's chassis and physics.) */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'mamut', name: 'MAMUT', cat: 'posebni', ord: 5, drive: 'AWD',
    desc: 'Pošastni tovornjak: zaprta škatlasta lupina terenca na cevni šasiji in ogromna kolesa.',
    phys: { mass: 4700, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.4, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.6 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 320000, pk: 'open', field: ['mamut'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (as GOLJAT's: 7 of its own through the field)
    expect: { t100: [4.4, 4.9], vmax: [151, 161], latG: [1.89, 1.99], d100: [28.5, 31.5] },   // (measured 4.64 / 156 / 1.94 / 30.0)
    snd: { kind: 'v8s', hz: 0.78, loud: 1.4 },
    partNames: { tailgate: 'rear hatch', headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.2, y0: 1.2,
      extra: {
        hood: { lx: 0.66, f: 0.5 },
        doorL: { lx: 0.16, lz: -0.71, f: 0.385 },
        doorR: { lx: 0.16, lz: 0.71, f: 0.385 },
        bumperF: {},
        bumperR: {},
        tailgate: { z: 1, th: 0.7, m: 12, rW: 0.4, h: 0.3, lx: -0.99, lz: 0, f: 0.37, y: 2.3 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: -0.49, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: 0.49, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.55, y: 1.98, on: 'tailgate' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.55, y: 1.98, on: 'tailgate' },
      },
    },
    mounts: { platisca: {} },
    // the look (KIT API v1; look units = metres): one loft from the rear hatch to the nose, the box under the flat roof (glass all round),
    // the bonnet, the square nose; under it GOLJAT's tube chassis (rails, axles, links, four coil-overs a side), the cage, the driver
    look: {
      body: { len: 5, wid: 3.2, roofY: 3.1,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.48, 1.1, 1.3, 2.3, 0.96, 2.96, 0.06, 'r', 0.08],     // the tail's face: the hatch
          [-2.4, 1.13, 1.3, 2.34, 1.0, 3.04, 0.07, 'r', 0.08],           // the roof's rear edge
          [0.42, 1.14, 1.3, 2.35, 1.0, 3.06, 0.06, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [0.95, 1.15, 1.3, 2.21, 1.0, 2.24, 0.03, 'b', 0.08],           // the cowl: the bonnet from here
          [1.72, 1.15, 1.3, 2.18, 0.99, 2.21, 0.04, 'b', 0.08],
          [2.365, 1.14, 1.31, 2.13, 0.98, 2.16, 0.03, 'b', 0.08],
          [2.46, 1.11, 1.33, 2.09, 0.96, 2.11, 0.02, 'b', 0.08]],        // the nose: the square chrome face
        eye: { x: 0.16, y: 2.86, near: 0.25, tilt: 0.1, style: 'closed' },
        engine: [1.72, 2.3], crush: { x0: -2.3, x1: 0.5, z: 0.98 } },
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.8, 0.62, 0.26] },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62),
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4), LED = [0.95, 0.96, 1.0];
        // ---- the shell: glass all round under the roof, the windscreen; the doors and the bonnet by the loft's own regions, the hatch
        //      the rear cap's upper part ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (k === 1 && (e === 2 || e === 6)) return G;
          return P;
        }, { caps: { front: { col: CH, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: P, cut: 1.62, low: 'body', high: 'tailgate' } },
          regions: [{ part: 'doorL', x: [-0.3, 0.95], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [-0.3, 0.95], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [0.95, 2.7], bands: ['edge', 'crown'], top: true }] });
        const DC = L.decal;
        // the pillars over the glass (B behind the door, C, D at the tail), the broad stripe along the sides (under the windows), its thin
        // line under it; the doors' shut lines and handles
        for (const [x0, x1] of [[-0.32, -0.22], [-1.36, -1.26], [-2.4, -2.22]]) DC.band([[x0, 0], [x1, 0], [x1, 1], [x0, 1]], P);
        DC.side([[-2.44, 1.95], [2.44, 1.95], [2.44, 2.13], [-2.44, 2.13]], S);
        DC.side([[-2.44, 1.86], [2.44, 1.86], [2.44, 1.9], [-2.44, 1.9]], S);
        const wC = (x) => L.prop(x, 'w');
        const face = (sd, poly, col, lift, o) => { const pts = poly.map(p => [p[0], p[1], sd * (wC(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          face(sd, [[0.938, 1.39], [0.958, 1.39], [0.958, 2.3], [0.938, 2.3]], LINE, 0.014, { host: dr });
          face(sd, [[-0.29, 1.39], [-0.27, 1.39], [-0.27, 2.33], [-0.29, 2.33]], LINE, 0.014, { host: dr });
          K.rect(-0.12, 2.24, sd * 1.157, 0.18, 0.04, B, { dir: f, host: dr });
          K.hinge(dr, [0.94, 1.42, sd * 1.15], [0.94, 2.3, sd * 1.15]);
        }
        K.hinge('hood', [0.97, 2.26, -0.9], [0.97, 2.26, 0.9]);
        K.hinge('tailgate', [-2.47, 2.92, -0.9], [-2.47, 2.92, 0.9]);
        // ---- the hatch: its window, the handle; the tail lamps upright on its corners (their black surrounds on it) ----
        K.rect(-2.487, 2.6, 0, 1.4, 0.48, G, { dir: '-x', part: 'tailgate' });
        K.rect(-2.487, 2.0, 0, 0.3, 0.05, B, { dir: '-x', part: 'tailgate' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.488, 1.98, sd * 0.88, 0.2, 0.5, B, { dir: '-x', host: tp }); K.tailLamp(-2.49, 1.98, sd * 0.88, 0.16, 0.44, { host: tp }); }
        // ---- the nose: four round lamps (two a side in their chrome frames: the lamps' parts), the grille between them, the indicators;
        //      the chrome bumpers, the tube bull bar on the front one; the lamp bar on the roof's front edge ----
        K.part('body', () => {
          K.grille(2.462, 1.84, 0, 0.84, 0.36, { slats: 5, frame: CH, frameH: 0.03, slatCol: [0.42, 0.43, 0.46] });
          for (const sd of [-1, 1]) K.rect(2.463, 1.62, sd * 0.78, 0.36, 0.06, K.rgb(0xff9a1e));
        });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
          K.rect(2.463, 1.84, sd * 0.78, 0.6, 0.3, B, { host: hp });
          for (const z of [0.63, 0.93]) K.headLamp(2.47, 1.84, sd * z, 0.105, { host: hp }); }
        K.part('bumperF', () => {
          K.box(2.485, 1.3, 0, 0.07, 0.26, 2.26, 0, CH);
          for (const sd of [-1, 1]) { K.bar([2.52, 1.56, sd * 0.62], [2.6, 2.0, sd * 0.55], 0.045, CH, { n: 5 }); K.bar([2.52, 1.4, sd * 0.3], [2.6, 2.0, sd * 0.3], 0.04, CH, { n: 5 }); }
          K.bar([2.6, 2.0, -0.55], [2.6, 2.0, 0.55], 0.045, CH, { n: 5 });
        }, { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        K.part('bumperR', () => K.box(-2.515, 1.3, 0, 0.07, 0.26, 2.26, 0, CH), { hinge: [[-2.48, 1.4, -1.0], [-2.48, 1.4, 1.0]] });
        K.part('body', () => {
          K.box(0.3, 3.06, 0, 0.16, 0.12, 1.7, 0, D);
          for (let i = 0; i < 5; i++) K.rect(0.381, 3.12, -0.68 + i * 0.34, 0.24, 0.08, LED, { dir: 'x' });
          for (const sd of [-1, 1]) K.bar([0.3, 3.06, sd * 0.85], [0.35, 3.0, sd * 0.95], 0.025, D, { n: 4 });
          K.box(1.7, 2.18, 0, 0.7, 0.08, 0.9, 0, K.shade(P, 0.85));                                   // (a low flat scoop on the bonnet)
          K.rect(2.052, 2.22, 0, 0.82, 0.05, B, { dir: 'x' });
        });
        // ---- the flares over all four wheels ----
        K.part('body', () => { for (const X of [K.fx, K.rx]) for (const sd of [-1, 1]) K.flare(X, 0.92, 1.03, sd * 1.07, sd * 1.25, FLR, { a0: 0.75, a1: Math.PI - 0.75, n: 5 }); });
        // ---- the tube chassis (GOLJAT's): rails, cross tubes, the axles with their differentials, the links, the drive line; two coil-over
        //      shocks a wheel ----
        K.part('body', () => {
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          for (const sd of [-1, 1]) {
            bar([2.4, 1.08, sd * 0.5], [-2.4, 1.08, sd * 0.5], 0.055, CHS, 5);
            for (const x of [2.4, -2.4]) bar([x, 1.08, sd * 0.5], [x + Math.sign(x) * 0.04, 1.3, sd * 0.42], 0.045);
          }
          for (const x of [2.4, -2.4]) bar([x, 1.08, -0.5], [x, 1.08, 0.5], 0.05);
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1;
            K.cyl([X, 0.84, -0.68], [X, 0.84, 0.68], 0.08, D, { n: 5, capA: null, capB: null });
            K.cyl([X - 0.2, 0.84, 0.12], [X + 0.2, 0.84, 0.12], 0.22, [0.3, 0.3, 0.32], { n: 4 });
            for (const sd of [-1, 1]) bar([X + dir * 0.1, 0.7, sd * 0.42], [X + dir * 0.95, 0.98, sd * 0.48], 0.04);
          }
          K.box(0.6, 0.9, 0, 0.7, 0.32, 0.4, 0, D);
          bar([0.0, 0.92, 0.12], [1.52, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]); bar([-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]);
          const coil = (A, Bp, t0, t1, rs, n) => { const at = (t) => [0, 1, 2].map(i => A[i] + (Bp[i] - A[i]) * t); K.bar(A, Bp, 0.06, CH, { n: 4 }); K.bar(at(t0), at(t1), rs, S, { n }); };
          for (const sd of [-1, 1]) for (const dx of [-0.24, 0.24]) for (const X of [K.fx, K.rx]) coil([X + dx, 0.9, sd * 0.56], [X + dx * 1.3, 1.95, sd * 0.44], 0, 0.36, 0.11, 5);
        });
        // ---- inside (through the glass): the cage, the seat, the helmeted driver; the dashboard; the engine and the radiator under the
        //      bonnet ----
        K.cage([[[-0.22, 1.34, -0.86], [-0.22, 2.96, -0.8]], [[-0.22, 1.34, 0.86], [-0.22, 2.96, 0.8]], [[-0.22, 2.96, -0.8], [-0.22, 2.96, 0.8]],
          [[0.82, 2.2, -0.88], [0.45, 2.96, -0.82]], [[0.82, 2.2, 0.88], [0.45, 2.96, 0.82]], [[-0.22, 2.96, -0.8], [0.45, 2.96, -0.82]], [[-0.22, 2.96, 0.8], [0.45, 2.96, 0.82]]],
        0.035, CHS, { n: 5, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.inner(() => K.part('body', () => { K.box(0.0, 1.33, 0, 0.42, 0.69, 0.42, 0, D); K.box(0.8, 1.95, 0, 0.28, 0.29, 1.9, 0, SEAT); }));
        K.seat(0.0, 2.14, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = 0.08, hy = 2.82, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, HC, HC);
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.24, 0.19, 0.11), tr(2.66, 0.23, 0.13)], SU, SU, SU);
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.6, sd * 0.24], [0.5, 2.36, sd * 0.2], 0.05, SU, { n: 4 });
        }, { noCrush: true, noDent: true });
        K.engine(1.7, 1.4, 0, { l: 0.86, w: 0.7, h: 0.7 });
        K.box(2.36, 1.42, 0, 0.08, 0.62, 1.4, 0, [0.17, 0.17, 0.17], null, false, { inner: true, part: 'body' });
      },
    },
  });
})();
