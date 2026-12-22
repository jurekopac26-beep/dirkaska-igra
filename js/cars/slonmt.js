/* Vehicle 'slonmt' — SLON MT: a monster truck with a closed two-door fastback coupe shell (a muscle car's lines; invented, no real model).
   Signature features: 1) a long bonnet, a sloping fastback roof down to a short boot deck, 2) a full-width grille with twin round lamps
   a side, 3) twin stripes over the bonnet, roof and boot, a shaker scoop through the bonnet, 4) chrome bumpers, a rear lip spoiler,
   5) chrome rims in huge flotation tyres. L 5.00 W 3.20 H 3.00, wheelbase 3.40 (m). (GOLJAT's chassis and physics.) */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'slonmt', name: 'SLON MT', cat: 'posebni', ord: 7, drive: 'AWD',
    desc: 'Pošastni tovornjak: lupina dvovratnega kupeja s položno streho, dolg pokrov motorja.',
    phys: { mass: 4200, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.2, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.3 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 220000, pk: 'open', field: ['slonmt'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (as GOLJAT's: 7 of its own through the field)
    expect: { t100: [4.3, 4.8], vmax: [164, 176], latG: [1.88, 1.98], d100: [29, 32] },   // (measured 4.53 / 170 / 1.93 / 30.5)
    snd: { kind: 'v8s', hz: 0.92, loud: 1.5 },
    partNames: { tailgate: 'boot lid', headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.0, y0: 1.2,
      extra: {
        hood: { lx: 0.66, f: 0.5 },
        doorL: { lx: 0.1, lz: -0.71, f: 0.42 },
        doorR: { lx: 0.1, lz: 0.71, f: 0.42 },
        bumperF: {},
        bumperR: {},
        tailgate: { z: 1, th: 0.7, m: 6, rW: 0.4, h: 0.1, lx: -0.8, lz: 0, f: 0.4, y: 2.22 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: -0.49, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.986, lz: 0.49, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.55, y: 1.92 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.55, y: 1.92 },
      },
    },
    mounts: { platisca: {} },
    // the look (KIT API v1; look units = metres): one loft from the boot's face to the nose (the boot deck, the fastback's rear window,
    // the short roof, the raked windscreen, the long bonnet); under it GOLJAT's tube chassis, the cage, the driver
    look: {
      body: { len: 5, wid: 3.2, roofY: 2.92,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.48, 1.1, 1.3, 2.1, 1.0, 2.16, 0.04, 'b', 0.08],      // the boot's face
          [-2.3, 1.14, 1.3, 2.14, 1.03, 2.22, 0.04, 'b', 0.08],          // the boot deck's rear edge (the lip spoiler on it)
          [-1.6, 1.15, 1.3, 2.18, 0.99, 2.28, 0.05, 'gr', 0.08],         // the boot deck's front edge: the rear window's foot
          [-0.55, 1.15, 1.3, 2.23, 0.93, 2.86, 0.08, 'r', 0.08],         // the roof's rear edge
          [0.3, 1.15, 1.3, 2.25, 0.93, 2.88, 0.08, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [1.05, 1.15, 1.3, 2.2, 1.0, 2.23, 0.03, 'b', 0.08],            // the cowl: the bonnet from here
          [1.72, 1.15, 1.3, 2.17, 0.99, 2.2, 0.04, 'b', 0.08],
          [2.365, 1.14, 1.31, 2.12, 0.98, 2.15, 0.03, 'b', 0.08],
          [2.46, 1.11, 1.33, 2.06, 0.96, 2.08, 0.02, 'b', 0.08]],        // the nose: the full-width grille
        eye: { x: -0.05, y: 2.72, near: 0.25, tilt: 0.1, style: 'closed' },
        engine: [1.72, 2.3], crush: { x0: -2.3, x1: 0.5, z: 0.98 } },
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.85, 0.86, 0.9] },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62),
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4);
        // ---- the shell: the rear window over the fastback, the side glass under the roof, the windscreen; the doors, the bonnet and the
        //      boot lid by the loft's own regions ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          return P;
        }, { caps: { front: { col: B, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: P, cut: 1.62, low: 'body', high: 'body' } },
          regions: [{ part: 'doorL', x: [-0.7, 1.05], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [-0.7, 1.05], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [1.05, 2.7], bands: ['edge', 'crown'], top: true }, { part: 'tailgate', x: [-2.48, -1.6], bands: ['edge', 'crown'], top: true }] });
        const DC = L.decal;
        // the B-pillar behind the door glass; twin stripes over the bonnet, the roof and the boot (a piece in each segment, the glass left
        // clear); a thin line along the sides at the belt
        DC.band([[-0.6, 0], [-0.5, 0], [-0.5, 1], [-0.6, 1]], P);
        { const xs = L.secs.map(q => q.x), skip = (a, b) => (a >= -1.6 && b <= -0.55) || (a >= 0.3 && b <= 1.05);
          for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + 1e-4, b = xs[i + 1] - 1e-4; if (skip(xs[i], xs[i + 1])) continue;
            for (const z of [-0.26, 0.1]) DC.top([[a, z], [b, z], [b, z + 0.16], [a, z + 0.16]], S, 0.004); } }
        DC.side([[-2.44, 2.02], [2.44, 2.02], [2.44, 2.06], [-2.44, 2.06]], S);
        const wC = (x) => L.prop(x, 'w');
        const face = (sd, poly, col, lift, o) => { const pts = poly.map(p => [p[0], p[1], sd * (wC(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          face(sd, [[1.03, 1.39], [1.05, 1.39], [1.05, 2.18], [1.03, 2.18]], LINE, 0.014, { host: dr });
          face(sd, [[-0.69, 1.39], [-0.67, 1.39], [-0.67, 2.2], [-0.69, 2.2]], LINE, 0.014, { host: dr });
          K.rect(-0.5, 2.1, sd * 1.157, 0.18, 0.04, CH, { dir: f, host: dr });
          K.hinge(dr, [1.04, 1.42, sd * 1.15], [1.04, 2.18, sd * 1.15]);
        }
        K.hinge('hood', [1.07, 2.25, -0.9], [1.07, 2.25, 0.9]);
        K.hinge('tailgate', [-1.62, 2.27, -0.9], [-1.62, 2.27, 0.9]);
        // ---- the tail: the lip spoiler on the boot lid, the wide tail lamps (three a side) on the boot's face, the fuel cap between them ----
        K.part('tailgate', () => { K.box(-2.36, 2.21, 0, 0.12, 0.06, 2.0, 0, P); K.box(-2.41, 2.25, 0, 0.04, 0.06, 2.0, 0, S); });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.483, 1.88, sd * 0.62, 0.8, 0.22, CH, { dir: '-x', host: tp });
          for (const z of [0.36, 0.62, 0.88]) K.tailLamp(-2.486, 1.88, sd * z, 0.22, 0.16, { host: tp }); }
        K.part('body', () => K.rect(-2.483, 1.88, 0, 0.3, 0.16, B, { dir: '-x' }));
        // ---- the nose: the black full-width grille, two round lamps a side in it (the lamps' parts), the indicators under it; the chrome
        //      bumpers; the shaker scoop through the bonnet ----
        K.part('body', () => {
          K.grille(2.462, 1.82, 0, 0.6, 0.3, { slats: 4, frame: CH, frameH: 0.025, slatCol: [0.3, 0.3, 0.32] });
          for (const sd of [-1, 1]) K.rect(2.463, 1.6, sd * 0.7, 0.3, 0.06, K.rgb(0xff9a1e));
        });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
          K.rect(2.463, 1.82, sd * 0.68, 0.72, 0.32, D, { host: hp });
          for (const z of [0.5, 0.86]) K.headLamp(2.47, 1.82, sd * z, 0.12, { host: hp }); }
        K.part('bumperF', () => K.box(2.485, 1.3, 0, 0.08, 0.24, 2.26, 0, CH), { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        K.part('bumperR', () => K.box(-2.515, 1.3, 0, 0.08, 0.24, 2.26, 0, CH), { hinge: [[-2.48, 1.4, -1.0], [-2.48, 1.4, 1.0]] });
        K.part('body', () => {
          K.box(1.6, 2.18, 0, 0.62, 0.2, 0.62, 0, D);
          K.box(1.6, 2.38, 0, 0.5, 0.05, 0.56, 0, S);
          K.rect(1.912, 2.27, 0, 0.5, 0.12, B, { dir: 'x' });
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
        K.cage([[[-0.22, 1.34, -0.86], [-0.22, 2.78, -0.8]], [[-0.22, 1.34, 0.86], [-0.22, 2.78, 0.8]], [[-0.22, 2.78, -0.8], [-0.22, 2.78, 0.8]],
          [[0.95, 2.2, -0.88], [0.4, 2.78, -0.82]], [[0.95, 2.2, 0.88], [0.4, 2.78, 0.82]], [[-0.22, 2.78, -0.8], [0.4, 2.78, -0.82]], [[-0.22, 2.78, 0.8], [0.4, 2.78, 0.82]]],
        0.035, CHS, { n: 5, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.inner(() => K.part('body', () => { K.box(-0.12, 1.33, 0, 0.42, 0.55, 0.42, 0, D); K.box(0.9, 1.9, 0, 0.28, 0.26, 1.9, 0, SEAT); }));
        K.seat(-0.12, 2.0, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = -0.08, hy = 2.62, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, HC, HC);
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.1, 0.19, 0.11), tr(2.52, 0.23, 0.13)], SU, SU, SU);
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.46, sd * 0.24], [0.38, 2.22, sd * 0.2], 0.05, SU, { n: 4 });
        }, { noCrush: true, noDent: true });
        K.engine(1.7, 1.4, 0, { l: 0.86, w: 0.7, h: 0.7 });
        K.box(2.36, 1.42, 0, 0.08, 0.62, 1.4, 0, [0.17, 0.17, 0.17], null, false, { inner: true, part: 'body' });
      },
    },
  });
})();
