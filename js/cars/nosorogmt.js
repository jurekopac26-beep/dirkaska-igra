/* Vehicle 'nosorogmt' — NOSOROG MT: a monster truck with a closed panel van shell on a tube chassis (invented; no real model). Signature
   features: 1) a tall closed van body, no side glass behind the doors, a sliding side door, 2) a short sloping nose under a raked
   windscreen, 3) twin rear doors with their windows, 4) a roof rack with a lamp bar, a tube bull bar, a stripe along the sides, 5) chrome
   rims in huge flotation tyres. L 5.00 W 3.20 H 3.28, wheelbase 3.40 (m). (GOLJAT's chassis and physics.) */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'nosorogmt', name: 'NOSOROG MT', cat: 'posebni', ord: 6, drive: 'AWD',
    desc: 'Pošastni tovornjak: zaprta lupina dostavnega kombija, kratek nos in visoka streha.',
    phys: { mass: 4800, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.5, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.8 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 250000, pk: 'open', field: ['nosorogmt'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (as GOLJAT's: 7 of its own through the field)
    expect: { t100: [4.45, 4.95], vmax: [150, 158], latG: [1.89, 1.99], d100: [28.2, 31.2] },   // (measured 4.71 / 152 / 1.94 / 29.7)
    snd: { kind: 'v8s', hz: 0.74, loud: 1.4 },
    partNames: { tailgate: 'rear doors', headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.28, y0: 1.2,
      extra: {
        hood: { lx: 0.83, f: 0.3, y: 2.18 },
        doorL: { lx: 0.4, lz: -0.7, f: 0.3, y: 2.15 },
        doorR: { lx: 0.4, lz: 0.7, f: 0.3, y: 2.15 },
        bumperF: {},
        bumperR: {},
        tailgate: { z: 1, th: 0.7, m: 12, rW: 0.4, h: 0.3, lx: -0.99, lz: 0, f: 0.37, y: 2.35 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: -0.49, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: 0.49, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.55, y: 1.9 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.55, y: 1.9 },
      },
    },
    mounts: { platisca: {} },
    // the look (KIT API v1; look units = metres): one loft from the rear hatch to the nose, the box under the flat roof (glass all round),
    // the bonnet, the square nose; under it GOLJAT's tube chassis (rails, axles, links, four coil-overs a side), the cage, the driver
    look: {
      body: { len: 5, wid: 3.2, roofY: 3.18,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.48, 1.1, 1.3, 2.3, 0.98, 3.04, 0.08, 'r', 0.08],     // the tail's face: the twin rear doors
          [-2.38, 1.13, 1.3, 2.32, 1.0, 3.14, 0.09, 'r', 0.08],          // the roof's rear edge
          [0.2, 1.14, 1.3, 2.32, 1.0, 3.14, 0.09, 'r', 0.08],            // the door window's rear edge (the panel side behind it)
          [0.85, 1.14, 1.3, 2.32, 1.0, 3.12, 0.08, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [1.62, 1.15, 1.3, 2.24, 1.0, 2.3, 0.05, 'b', 0.08],            // the windscreen's base: the short bonnet from here
          [2.2, 1.14, 1.31, 2.14, 0.99, 2.18, 0.04, 'b', 0.08],
          [2.46, 1.11, 1.33, 2.04, 0.96, 2.07, 0.03, 'b', 0.08]],        // the nose
        eye: { x: 0.55, y: 2.9, near: 0.25, tilt: 0.1, style: 'closed' },
        engine: [1.95, 2.3], crush: { x0: -2.3, x1: 0.85, z: 0.98 } },
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.85, 0.86, 0.9] },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62),
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4), LED = [0.95, 0.96, 1.0];
        // ---- the shell: glass all round under the roof, the windscreen; the doors and the bonnet by the loft's own regions, the hatch
        //      the rear cap's upper part ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (k === 2 && (e === 2 || e === 6)) return G;
          return P;
        }, { caps: { front: { col: P, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: P, cut: 1.62, low: 'body', high: 'tailgate' } },
          regions: [{ part: 'doorL', x: [0.2, 1.62], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [0.2, 1.62], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [1.62, 2.7], bands: ['edge', 'crown'], top: true }] });
        const DC = L.decal;
        // the pillars over the glass (B behind the door, C, D at the tail), the broad stripe along the sides (under the windows), its thin
        // line under it; the doors' shut lines and handles
                DC.side([[-2.44, 1.98], [2.44, 1.98], [2.44, 2.16], [-2.44, 2.16]], S);
        DC.side([[-2.44, 2.62], [0.2, 2.62], [0.2, 2.66], [-2.44, 2.66]], S);
        const wC = (x) => L.prop(x, 'w');
        const face = (sd, poly, col, lift, o) => { const pts = poly.map(p => [p[0], p[1], sd * (wC(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          face(sd, [[1.6, 1.39], [1.62, 1.39], [1.62, 2.24], [1.6, 2.24]], LINE, 0.014, { host: dr });
          face(sd, [[0.2, 1.39], [0.22, 1.39], [0.22, 2.95], [0.2, 2.95]], LINE, 0.014, { host: dr });
          face(sd, [[-1.0, 1.39], [-0.98, 1.39], [-0.98, 2.95], [-1.0, 2.95]], LINE, 0.014, { part: 'body' });   // (the sliding door's shut lines, its rail)
          face(sd, [[-1.0, 2.93], [0.2, 2.93], [0.2, 2.95], [-1.0, 2.95]], LINE, 0.014, { part: 'body' });
          K.rect(-0.85, 2.14, sd * 1.157, 0.16, 0.04, B, { dir: f, part: 'body' });
          K.rect(0.4, 2.2, sd * 1.157, 0.18, 0.04, B, { dir: f, host: dr });
          K.hinge(dr, [1.6, 1.42, sd * 1.15], [1.6, 2.24, sd * 1.15]);
        }
        K.hinge('hood', [1.64, 2.31, -0.9], [1.64, 2.31, 0.9]);
        K.hinge('tailgate', [-2.47, 2.1, -0.98], [-2.47, 2.9, -0.98]);
        // ---- the hatch: its window, the handle; the tail lamps upright on its corners (their black surrounds on it) ----
        for (const sd of [-1, 1]) K.rect(-2.487, 2.6, sd * 0.4, 0.62, 0.46, G, { dir: '-x', part: 'tailgate' });
        K.rect(-2.487, 2.15, 0, 0.02, 1.6, LINE, { dir: '-x', part: 'tailgate' });
        K.rect(-2.488, 2.1, 0.1, 0.14, 0.05, B, { dir: '-x', part: 'tailgate' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.488, 1.9, sd * 0.9, 0.18, 0.56, B, { dir: '-x', host: tp }); K.tailLamp(-2.49, 1.9, sd * 0.9, 0.14, 0.5, { host: tp }); }
        // ---- the nose: four round lamps (two a side in their chrome frames: the lamps' parts), the grille between them, the indicators;
        //      the chrome bumpers, the tube bull bar on the front one; the lamp bar on the roof's front edge ----
        K.part('body', () => {
          K.grille(2.462, 1.78, 0, 0.9, 0.24, { slats: 3, frame: CH, frameH: 0.03, slatCol: [0.42, 0.43, 0.46] });
          for (const sd of [-1, 1]) K.rect(2.463, 1.62, sd * 0.78, 0.36, 0.06, K.rgb(0xff9a1e));
        });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
          K.rect(2.463, 1.84, sd * 0.78, 0.44, 0.26, B, { host: hp });
          K.headLamp(2.47, 1.84, sd * 0.78, 0.1, { shape: 'rect', w: 0.38, h: 0.2, ring: null, host: hp }); }
        K.part('bumperF', () => {
          K.box(2.485, 1.3, 0, 0.07, 0.26, 2.26, 0, CH);
          for (const sd of [-1, 1]) { K.bar([2.52, 1.56, sd * 0.62], [2.6, 2.0, sd * 0.55], 0.045, CH, { n: 5 }); K.bar([2.52, 1.4, sd * 0.3], [2.6, 2.0, sd * 0.3], 0.04, CH, { n: 5 }); }
          K.bar([2.6, 2.0, -0.55], [2.6, 2.0, 0.55], 0.045, CH, { n: 5 });
        }, { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        K.part('bumperR', () => K.box(-2.515, 1.3, 0, 0.07, 0.26, 2.26, 0, CH), { hinge: [[-2.48, 1.4, -1.0], [-2.48, 1.4, 1.0]] });
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-2.2, 3.22, sd * 0.86], [0.6, 3.22, sd * 0.86], 0.03, D, { n: 4 });   // (the roof rack: two rails, cross bars, its feet)
          for (const x of [-2.1, -1.3, -0.5, 0.3]) { K.bar([x, 3.22, -0.86], [x, 3.22, 0.86], 0.025, D, { n: 4 }); for (const sd of [-1, 1]) K.bar([x, 3.12, sd * 0.86], [x, 3.22, sd * 0.86], 0.025, D, { n: 4 }); }
          K.box(0.62, 3.16, 0, 0.14, 0.12, 1.6, 0, D);   // (its top at 3.28: under the garage lane's beams)
          for (let i = 0; i < 4; i++) K.rect(0.692, 3.22, -0.54 + i * 0.36, 0.26, 0.08, LED, { dir: 'x' });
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
        K.cage([[[0.22, 1.34, -0.86], [0.22, 3.02, -0.8]], [[0.22, 1.34, 0.86], [0.22, 3.02, 0.8]], [[0.22, 3.02, -0.8], [0.22, 3.02, 0.8]],
          [[1.5, 2.3, -0.88], [0.88, 3.02, -0.82]], [[1.5, 2.3, 0.88], [0.88, 3.02, 0.82]], [[0.22, 3.02, -0.8], [0.88, 3.02, -0.82]], [[0.22, 3.02, 0.8], [0.88, 3.02, 0.82]]],
        0.035, CHS, { n: 5, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.inner(() => K.part('body', () => { K.box(0.45, 1.33, 0, 0.42, 0.69, 0.42, 0, D); K.box(1.4, 2.0, 0, 0.28, 0.29, 1.9, 0, SEAT); }));
        K.seat(0.45, 2.14, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = 0.53, hy = 2.86, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, HC, HC);
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.28, 0.19, 0.11), tr(2.7, 0.23, 0.13)], SU, SU, SU);
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.64, sd * 0.24], [0.95, 2.36, sd * 0.2], 0.05, SU, { n: 4 });
        }, { noCrush: true, noDent: true });
        K.engine(1.95, 1.4, 0, { l: 0.7, w: 0.7, h: 0.66 });
        K.box(2.36, 1.42, 0, 0.08, 0.62, 1.4, 0, [0.17, 0.17, 0.17], null, false, { inner: true, part: 'body' });
      },
    },
  });
})();
