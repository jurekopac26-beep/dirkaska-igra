/* Vehicle 'vidra' — VIDRA E: a big electric fastback with a motor on each axle, set up for sliding (invented; no real model). Signature
   features: 1) the glass roof from the windscreen to the rear glass, 2) the closed nose with a light bar across it, slim lamps on its
   corners, 3) the dark sills (the battery's) with a thin turquoise line over them, 4) the short ducktail, the light bar across the tail,
   the diffuser's turquoise fins, 5) the camera pods for mirrors. L 4.86 W 1.98 H 1.41, wheelbase 2.92, overhangs F 1.01 R 0.93 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'vidra', name: 'VIDRA E', cat: 'elektricni', ord: 4, drive: 'AWD',
    desc: 'Električni fastback z dvema motorjema za drift: steklena streha, svetlobna pasova.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the rear motor swings it round (pwr), a big slide for the turn (tv),
    // held long (out), a lift and the brakes help (liftP, bx); heavy, so a little lazier to turn in (kI). The driving school's drift
    // (tools/novi-avti-2/drift.js): Jezero 2207, Spa 449, Bathurst 839 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 2050, a: 1.42, b: 1.5, kI: 1.25, kw: 480, redline: 16000, idle: 0, gears: [1], final: 8.0, rw: 0.35, cDrag: 0.36, len: 4.86, wid: 1.98, steerMax: 0.72,
      ev: true, tracK: 1.0, spinK: 0.3 },
    arc: { amax: 1.84, kv: 2.1, rmin: 4.4 },
    csp: { bx: 0.15, coast: -0.05, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.35, turn: 1.0, w: 1.0, tv: 1.35 },
    stats: { power: 10, grip: 9, weight: 1, drift: 9 },
    price: 90000, pk: 'open', field: ['vidra'],
    snd: { kind: 'ev', hz: 0.9, loud: 0.9 },
    expect: { t100: [2.67, 3.07], vmax: [237, 253], latG: [2.3, 2.4], d100: [23.1, 24.9] },   // (measured 2.87 / 245 / 2.35 / 24.0)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.41, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.7, y: 0.64 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.7, y: 0.64 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.76, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.76, y: 0.86 },
      },
      over: { hood: { lx: 0.74, y: 0.83 }, trunk: { lx: -0.95, y: 0.97 } } },   // (the long bonnet to the closed nose; the boot lid: the short deck behind the rear glass)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's end, in the boot lid's part (in place of the
    // ducktail); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.36, w: 0.82, part: 'trunk' },
      zarometi: { x: 2.43, y0: 0.64, lean: 0, zc: 0.7, yc: 0.64, s: 0.24, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.42 / -1.50): one loft, the standard
    // regions split it into the parts (the long doors to the B-pillar). Seen from the chase camera: the glass roof, the light bar across
    // the tail, the turquoise fins
    look: {
      body: { len: 4.86, wid: 1.98, roofY: 1.41,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.43, 0.86, 0.3, 0.82, 0.74, 0.92, 0.02, 'b', 0.11],    // the tail's face: the light bar along its top, the diffuser under it
          [-2.33, 0.92, 0.29, 0.86, 0.8, 0.98, 0.03, 'b', 0.1],          // the boot lid's end (under the ducktail)
          [-2.05, 0.95, 0.28, 0.88, 0.74, 1.02, 0.03, 'gr', 0.1],        // the rear glass's foot
          [-0.75, 0.97, 0.28, 0.92, 0.62, 1.34, 0.05, 'r', 0.1],         // the glass roof from here
          [0.05, 0.97, 0.28, 0.92, 0.62, 1.36, 0.05, 'gf', 0.1],         // the windscreen's top
          [1.05, 0.97, 0.29, 0.86, 0.8, 0.93, 0.05, 'b', 0.1],           // its base (the cowl)
          [1.9, 0.97, 0.28, 0.8, 0.82, 0.84, 0.05, 'b', 0.09],           // the bonnet over the front wheels
          [2.28, 0.92, 0.25, 0.7, 0.76, 0.74, 0.03, 'b', 0.08],          // the nose's top
          [2.43, 0.84, 0.24, 0.6, 0.66, 0.62, 0.02, 'b', 0.07]],         // the closed nose: the light bar, the low intake
        eye: { x: -0.25, y: 1.1 }, engine: [1.6, 0.74],   // (engine: where a damaged one smokes and a burning one's fire is)
        door: [1.0, -0.5],
      },
      wheels: { style: 'std', spokes: 5, w: 0.27, rim: [0.2, 0.21, 0.23], cap: [0.1, 0.1, 0.11], gap: 0.04 },
      hi: true, budget: { inner: 1900 }, budgetHi: { inner: 2500 },   // (its two motor bays, build's end; its cabin: the dashboard with its displays, the wheel, the seats, the console, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], TEAL = [0.06, 0.72, 0.74], LED = [0.95, 0.96, 1.0], RED = [0.62, 0.04, 0.06];
        // the shell: the paint; the glass (the windscreen, the side windows, the roof, the rear glass); the sills dark between the arches,
        // the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && e >= 2 && e <= 6) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B-pillar black; the dark sills (the battery's) and the thin turquoise line over them; the start number, the flush handles
        DC.band([[-0.62, 0], [-0.5, 0], [-0.5, 1], [-0.62, 1]], B, null, 0.01);
        DC.side([[-1.95, 0.32], [1.75, 0.32], [1.75, 0.44], [-1.95, 0.44]], DK, null, 0.006);
        DC.side([[-1.95, 0.45], [1.75, 0.45], [1.75, 0.47], [-1.95, 0.47]], TEAL, null, 0.007);
        for (const sd of [-1, 1]) {
          K.number(0.25, 0.66, sd * 0.975, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.3, 0.86, sd * 0.975, 0.14, 0.022, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the closed nose: the light bar across it, the slim lamps on its corners (each a part of its own; the garage's lamps in their
        // place: K.deli, mounts.zarometi); the front bumper: the low intake, the splitter
        K.rect(2.432, 0.64, 0, 1.0, 0.03, LED);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.43, 0.64, sd * 0.7, 0.04, { shape: 'rect', w: 0.24, h: 0.045, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(2.432, 0.36, 0, 1.2, 0.16, { slats: 2 });
          K.box(2.36, 0.17, 0, 0.26, 0.025, 1.8, 0, DK);
        }, { hinge: [[2.3, 0.3, -0.8], [2.3, 0.3, 0.8]] });
        // the tail: the short ducktail on the boot lid's end (the garage's wing in its place: K.deli, mounts.krilo), the light bar across
        // the boot lid, the lamps on the corners (each a part of its own)
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.26, 0.99, -2.45, 1.04, 0.02, -0.82, 0.82, P)));
        K.rect(-2.433, 0.86, 0, 1.3, 0.035, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.433, 0.86, sd * 0.76, 0.24, 0.07, B, { dir: '-x', part: tp }); K.tailLamp(-2.435, 0.86, sd * 0.76, 0.2, 0.05, { host: tp }); }
        // the rear bumper: the diffuser with its turquoise fins
        K.part('bumperR', () => {
          K.box(-2.38, 0.16, 0, 0.12, 0.14, 1.5, 0, DK);
          for (const z of [-0.45, -0.15, 0.15, 0.45]) K.box(-2.42, 0.16, z, 0.16, 0.13, 0.02, 0, TEAL);
        }, { hinge: [[-2.3, 0.3, -0.8], [-2.3, 0.3, 0.8]] });
        // the camera pods for mirrors
        for (const sd of [-1, 1]) K.mirror(0.72, 0.98, sd * 0.97, { col: B, w: 0.1, h: 0.06 });
        K.hinge('hood', [1.05, 0.96, -0.6], [1.05, 0.96, 0.6]);
        K.hinge('trunk', [-2.05, 1.02, -0.6], [-2.05, 1.02, 0.6]);
        K.hinge('doorL', [1.0, 0.42, -0.95], [1.0, 0.88, -0.95]); K.hinge('doorR', [1.0, 0.42, 0.95], [1.0, 0.88, 0.95]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (the body's sub-range 'dno'). An
        //      electric car's: the flat battery pack between the axles in its frame, the sills' floor beside it, a drive unit in the open bay
        //      between each pair of wheels (the motor's belly round the inner block's own, its gear, the half shafts), the subframes' cross
        //      members and the lower arms, the aero tray to the splitter, the pan to the diffuser, the brake pipes. Visoki: the pack's ribs,
        //      bolts and valves, the cooling pipes, the high-voltage leads, the steering rack, the anti-roll bars, the toe links, the boots,
        //      the uprights, the jacks' feet, the trays' slots and fasteners. Nothing under the shell's foot (from the side it looks as
        //      before), nothing over the cabin's carpet ----
        { const PAN = [0.085, 0.085, 0.095], PAN2 = [0.12, 0.12, 0.13], PK = [0.36, 0.37, 0.39], PK2 = [0.29, 0.3, 0.32], FRM = [0.5, 0.51, 0.53], STL = [0.21, 0.21, 0.225], AL = [0.5, 0.51, 0.53], AL2 = [0.38, 0.39, 0.41], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], HV = [0.95, 0.42, 0.05];
          const hi = K.hi, XF = K.arches[0].x, XR = K.arches[1].x, WZ = 0.65, HZ = K.hw - 0.145;   // (WZ: a bay's half width between the wheel tubs; HZ: just inboard of the tyres)
          const FT = [[2.43, 0.24], [2.28, 0.25], [1.9, 0.28], [1.05, 0.29], [0.05, 0.28], [-2.05, 0.28], [-2.33, 0.29], [-2.43, 0.3]];   // (the shell's foot along the car: the body's yb)
          const ft = (x) => { for (let i = 1; i < FT.length; i++) if (x >= FT[i][0]) { const a = FT[i - 1], b = FT[i]; return b[1] + (a[1] - b[1]) * Math.min(1, (x - b[0]) / (a[0] - b[0])); } return 0.3; };
          const py = (x) => ft(x) + 0.004, fy = (x) => Math.min(0.298, ft(x) + 0.014);   // (the pack's and the trays' height, the floor's over it)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const DN = [0, -1, 0], at = (x0, x1, y0, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col, DN);
          const pan = (h, x0, x1, z0, z1, col, d) => at(x0, x1, h(x0) - (d || 0), h(x1) - (d || 0), z0, z1, col);   // (a strip at the height h (py, fy), d under it)
          const wall = (x, z0, z1, y0, y1, s, col) => fc([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col, [s, 0, 0]);
          // (an open-topped trough: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a motor's belly: the lower part of a drum across the car, up to yt, with its two ends)
          const belly = (x, y, r, z0, z1, yt, col, colE) => { const n = hi ? 7 : 5, t = Math.asin(Math.min(1, (y - yt) / r)), P2 = [];
            for (let i = 0; i <= n; i++) { const a = Math.PI + t + (Math.PI - 2 * t) * i / n; P2.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
            for (let i = 0; i < n; i++) { const [a, b] = [P2[i], P2[i + 1]]; fc([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], col, [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y, 0]); }
            if (colE) { fc(P2.map(p => [p[0], p[1], z0]), colE, [0, 0, -1]); fc(P2.map(p => [p[0], p[1], z1]), colE, [0, 0, 1]); } };
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col || STL, { n: n || (hi ? 4 : 3) }), tube = (a, b, r, col, n, r2) => K.cyl(a, b, r, col, { n, r2, capA: null, capB: null });
          const rods = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) rod(pts[i - 1], pts[i], r, col, n || 3); };
          const F0 = XF - 0.36, F1 = XF + 0.38, R1 = XR + 0.38, R0 = XR - 0.36, RY = 0.4, B0 = -1.02, B1 = 0.92, BW = 0.68, SW = 0.845;   // (the bays and their roof; the pack's ends and half width, the sills')
          K.part('body', () => {
            // the pack: its plate, its frame's rails down the sides and across the ends, its edges up to the floor
            for (const [x0, x1] of [[B0, 0.05], [0.05, B1]]) { pan(py, x0, x1, -BW, BW, PK);
              for (const s of [-1, 1]) { pan(py, x0, x1, s * BW, s * (BW + 0.05), FRM); fc([[x0, py(x0), s * (BW + 0.05)], [x1, py(x1), s * (BW + 0.05)], [x1, fy(x1), s * (BW + 0.05)], [x0, fy(x0), s * (BW + 0.05)]], AL2, [0, 0, s]);
                pan(fy, x0, x1, s * (BW + 0.05), s * SW, PAN); } }
            for (const [x0, x1, s] of [[B1, B1 + 0.04, 1], [B0 - 0.04, B0, -1]]) { const x = s > 0 ? x1 : x0; pan(py, x0, x1, -BW - 0.05, BW + 0.05, FRM); wall(x, -BW - 0.05, BW + 0.05, py(x), fy(x), s, AL2); }
            // the floor before and behind it, the sills' ends; the aero tray under the nose, the pan under the boot
            pan(fy, B1 + 0.04, F0, -WZ, WZ, PAN); pan(fy, R1, B0 - 0.04, -WZ, WZ, PAN);
            for (const s of [-1, 1]) { pan(fy, B1, XB, s * (BW + 0.05), s * SW, PAN); pan(fy, XA, B0, s * (BW + 0.05), s * SW, PAN);
              pan(fy, B1 + 0.04, XB, s * WZ, s * (BW + 0.05), PAN); pan(fy, XA, B0 - 0.04, s * WZ, s * (BW + 0.05), PAN); }
            pan(py, F1, 1.9, -WZ, WZ, PAN); pan(py, 1.9, 2.28, -0.8, 0.8, PAN); pan(py, 2.28, 2.41, -0.74, 0.74, PAN);
            pan(py, -2.05, R0, -WZ, WZ, PAN); pan(py, -2.325, -2.05, -0.8, 0.8, PAN);
            // the bays: their roofs, their ends
            for (const [x0, x1] of [[F0, F1], [R0, R1]]) { at(x0, x1, RY, RY, -WZ, WZ, PAN2); wall(x0, -WZ, WZ, 0.29, RY, 1, PAN); wall(x1, -WZ, WZ, 0.29, RY, -1, PAN); }
            // the drive units: the motor's belly, its turquoise band behind, the gear beside it
            belly(XF + 0.04, 0.43, 0.127, -0.34, 0.1, RY, AL, AL2); tub(XF - 0.13, XF + 0.19, 0.18, 0.08, 0.294, RY, 0.006, AL2, AL);
            belly(XR - 0.06, 0.44, 0.152, -0.36, 0.12, RY, AL, AL2); belly(XR - 0.06, 0.44, 0.156, -0.2, -0.14, RY, TEAL); tub(XR - 0.2, XR + 0.12, 0.21, 0.085, 0.29, RY, 0.006, AL2, AL);
            // the subframes' cross members before and behind each
            for (const x of [XF - 0.29, XF + 0.3, XR - 0.31, XR + 0.29]) tub(x - 0.028, x + 0.028, 0, 0.56, 0.293, 0.345, 0.006, STL);
            for (const s of [-1, 1]) for (const [x, y, z] of [[XF, 0.37, s > 0 ? 0.26 : -0.34], [XR, 0.38, s > 0 ? 0.295 : -0.36]]) {
              // the half shafts, the lower arms (a wishbone), the subframe's rails
              rod([x, y, z], [x, 0.35, s * HZ], 0.0255, STL, hi ? 6 : 4);
              for (const d of [-1, 1]) rod([x + d * 0.27, 0.318, s * 0.44], [x + d * 0.02, 0.303, s * HZ], 0.016, AL2);
              at(x - 0.29, x + 0.29, 0.31, 0.31, s * 0.43 - 0.022, s * 0.43 + 0.022, STL); }
            // the brake pipes: back along the left sill, across to the rear bay
            rods([[0.98, fy(0.98) - 0.004, -0.5], [0.94, fy(0.9) - 0.004, -0.77], [0.05, fy(0.05) - 0.004, -0.77], [-1.05, fy(-1) - 0.004, -0.77], [-1.1, fy(-1) - 0.004, -0.5]], 0.0045, CU);
            if (hi) {
              const o6 = (x, y, z, r, col, h) => K.cyl([x, y - h, z], [x, y, z], r, col, { n: 6, capB: null });   // (a plug standing out; a bolt's flat head)
              const hx = (x, y, z, r, col, n) => { n = n || 4; fc(Array.from({ length: n }, (_, i) => [x + Math.cos(i * 2 * Math.PI / n) * r, y - 0.0015, z + Math.sin(i * 2 * Math.PI / n) * r]), col, DN); };
              // the pack: the ribs pressed across it, the two joints, its bolts along the rails, the breather valves, the service lid
              for (const x of [-0.86, -0.62, -0.38, -0.14, 0.22, 0.46, 0.7]) pan(py, x - 0.03, x + 0.03, -0.6, 0.6, PK2, 0.0012);
              for (const z of [-0.23, 0.23]) for (const [x0, x1] of [[B0, 0.05], [0.05, B1]]) pan(py, x0, x1, z - 0.006, z + 0.006, STL, 0.002);
              for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = B0 + 0.06 + i * 0.227; pan(py, x - 0.009, x + 0.009, s * (BW + 0.025) - 0.009, s * (BW + 0.025) + 0.009, STL, 0.0015); }
              for (const z of [-0.5, -0.25, 0, 0.25, 0.5]) for (const x of [B1 + 0.02, B0 - 0.02]) pan(py, x - 0.009, x + 0.009, z - 0.009, z + 0.009, STL, 0.0015);
              for (const [x, z] of [[-0.74, -0.42], [-0.74, 0.42], [0.58, -0.42], [0.58, 0.42]]) hx(x, py(x), z, 0.022, RUB, 6);
              pan(py, -0.05, 0.13, -0.15, 0.15, AL, 0.0015); for (const x of [-0.035, 0.115]) for (const z of [-0.135, 0.135]) pan(py, x - 0.007, x + 0.007, z - 0.007, z + 0.007, STL, 0.0028);
              // the sills: the jacks' rubber feet on their plates, the plugs, the cooling pipes down the right one
              for (const s of [-1, 1]) { for (const x of [0.78, -0.88]) { pan(fy, x - 0.07, x + 0.07, s * 0.735, s * 0.84, PAN2, 0.002); K.cyl([x, ft(x) + 0.002, s * 0.79], [x, fy(x), s * 0.79], 0.032, RUB, { n: 6, capB: null }); }
                for (const x of [0.45, 0, -0.45]) hx(x, fy(x), s * 0.81, 0.012, STL); }
              for (const z of [0.752, 0.768]) rods([[0.94, fy(0.94) - 0.005, z], [0.05, fy(0.05) - 0.005, z], [-1.03, fy(-1) - 0.005, z]], 0.006, z > 0.76 ? RUB : AL2);
              // the leads: orange from the pack's ends up to the two motors; the hoses beside them
              rods([[B1 + 0.05, 0.302, -0.1], [F0 + 0.03, 0.33, -0.12], [XF - 0.08, 0.36, -0.2]], 0.011, HV); rods([[B1 + 0.05, 0.302, -0.06], [F0 + 0.03, 0.33, -0.08], [XF - 0.08, 0.36, -0.14]], 0.011, HV);
              rods([[B0 - 0.05, 0.302, -0.1], [R1 - 0.03, 0.33, -0.12], [XR + 0.09, 0.36, -0.26]], 0.013, HV); rods([[B0 - 0.05, 0.302, -0.05], [R1 - 0.03, 0.33, -0.07], [XR + 0.09, 0.36, -0.1]], 0.013, HV);
              rods([[F0 + 0.02, 0.34, 0.34], [XF - 0.1, 0.35, 0.32], [XF + 0.24, 0.35, 0.33], [F1 - 0.01, 0.34, 0.3]], 0.012, RUB); rods([[R1 - 0.02, 0.35, 0.36], [XR + 0.06, 0.36, 0.33]], 0.012, RUB);
              // the motors' ribs, the gears' flanges and drain plugs
              for (const z of [-0.26, 0.02]) belly(XF + 0.04, 0.43, 0.132, z - 0.006, z + 0.006, RY, AL2);
              for (const z of [-0.28, 0.04]) belly(XR - 0.06, 0.44, 0.1545, z - 0.006, z + 0.006, RY, AL2);
              for (const [x, y, z] of [[XF + 0.03, 0.294, 0.18], [XR - 0.04, 0.29, 0.21]]) { o6(x, y, z, 0.016, STL, 0.004); for (const dx of [-0.13, 0.13]) for (const dz of [-0.06, 0.06]) hx(x + dx * 0.9, y, z + dz, 0.009, STL); }
              // the steering rack behind the front axle, its boots and rods; the anti-roll bars with their clamps and links; the toe links behind
              tube([XF - 0.2, 0.352, -0.34], [XF - 0.2, 0.352, 0.34], 0.024, AL2, 6); tub(XF - 0.235, XF - 0.165, -0.2, 0.05, 0.322, 0.35, 0.004, AL);
              for (const [xb, y, l] of [[XF + 0.235, 0.315, XF + 0.05], [XR + 0.225, 0.315, XR + 0.05]]) { rod([xb, y, -0.52], [xb, y, 0.52], 0.012, RUB, 5);
                for (const s of [-1, 1]) { rod([xb, y, s * 0.52], [l, y + 0.012, s * 0.61], 0.011, RUB, 4); at(xb - 0.024, xb + 0.024, 0.3015, 0.3015, s * 0.36 - 0.018, s * 0.36 + 0.018, AL); } }
              for (const s of [-1, 1]) {
                tube([XF - 0.2, 0.352, s * 0.34], [XF - 0.2, 0.35, s * 0.47], 0.032, RUB, 5, 0.014); rod([XF - 0.2, 0.35, s * 0.47], [XF - 0.14, 0.34, s * HZ], 0.01, STL, 4);
                rod([XR - 0.25, 0.34, s * 0.4], [XR - 0.15, 0.335, s * HZ], 0.011, AL2, 4);
                for (const [x, y, z] of [[XF, 0.37, s > 0 ? 0.266 : -0.341], [XR, 0.38, s > 0 ? 0.301 : -0.361]]) {
                  tube([x, y, z], [x, y - 0.004, z + s * 0.09], 0.054, RUB, 5, 0.031); tube([x, 0.352, s * (HZ - 0.09)], [x, 0.35, s * (HZ - 0.02)], 0.03, RUB, 5, 0.048);   // the shafts' boots
                  tub(x - 0.06, x + 0.06, s * (HZ - 0.01), 0.012, 0.297, 0.375, 0.002, AL2); o6(x, 0.297, s * (HZ - 0.01), 0.012, STL, 0.006);   // the uprights, their ball joints
                  for (const d of [-1, 1]) { tube([x + d * 0.27, 0.318, s * 0.405], [x + d * 0.27, 0.318, s * 0.455], 0.024, RUB, 4); hx(x + d * 0.24, 0.31, s * 0.43, 0.011, AL); }   // the arms' bushes, the subframe's bolts
                  rods([[x - 0.3, 0.325, s * 0.5], [x - 0.12, 0.345, s * 0.6], [x - 0.07, 0.35, s * HZ]], 0.005, RUB, 3); }   // the brake hoses
                // the trays' fasteners and slots, the pan's ribs to the diffuser
                for (const [x, z] of [[1.95, 0.74], [2.2, 0.74], [1.87, 0.3], [2.2, 0.3], [-2.1, 0.74], [-2.28, 0.74], [-1.92, 0.35], [-2.28, 0.35]]) hx(x, py(x), s * z, 0.011, AL);
                for (let i = 0; i < 4; i++) pan(py, 1.94 + i * 0.055, 1.965 + i * 0.055, s * 0.42, s * 0.62, RUB, 0.0015);   // (the radiator's outlets)
                for (const z of [0.15, 0.45]) pan(py, -2.31, -2.06, s * z - 0.012, s * z + 0.012, PAN2, 0.0015); }
              pan(py, 1.93, 2.2, -0.16, 0.16, PAN2, 0.0015); pan(py, -2.03, -1.89, -0.24, 0.24, PAN2, 0.0015); }
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin, a block of its own (nothing
        //      of the shell, the crash or the mounts in it); the front motor in the bay. No interior mirror, nothing hung from the roof
        //      and no seat higher than the old seats' backs (1.10 front, 1.0 rear): the roof's room to cave in (crash.test.mjs) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.13, 0.13, 0.14], PL2 = [0.2, 0.2, 0.21], PL3 = [0.3, 0.3, 0.32], MET = [0.58, 0.59, 0.62];
          const SEAT = [0.56, 0.55, 0.53], SEATT = [0.36, 0.37, 0.39], SEAT2 = [0.17, 0.17, 0.18], CARP = [0.1, 0.1, 0.11], BLK = [0.04, 0.04, 0.045], SCR = [0.05, 0.09, 0.13], WH = [0.9, 0.93, 0.95];
          const BK = [-1, 0, 0], UP = [0, 1, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.4;   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          // a flat polygon facing out (its winding turned to the side out points to); a quad facing back at x: y0..y1, z0..z1
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const back = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);
          // the carpet over the floor (between the arches), the bulkhead under the dashboard, a mat in each front footwell
          K.face([[-1.1, 0.3, 0.84], [0.98, 0.3, 0.84], [0.98, 0.3, -0.84], [-1.1, 0.3, -0.84]], CARP, IN);
          back(0.98, 0.3, 0.68, -0.84, 0.84, CARP);
          for (const sd of [-1, 1]) face([[0.25, 0.303, sd * 0.2], [0.9, 0.303, sd * 0.2], [0.9, 0.303, sd * 0.72], [0.25, 0.303, sd * 0.72]], PL2, UP, IN);
          // the dashboard: one low skin across, its face falling to the knees; the vent's slit and the turquoise light line along it
          const prof = (z) => [[1.02, 0.9], [0.7, 0.895], [0.6, 0.87], [0.57, 0.8], [0.6, 0.68], [0.78, 0.62], [1.0, 0.66]].map(([x, y]) => [x, y, z]);
          K.skin([-0.9, -0.3, 0.3, 0.9].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          face([[0.584, 0.85, -0.86], [0.584, 0.85, 0.86], [0.575, 0.828, 0.86], [0.575, 0.828, -0.86]], BLK, BK, IN);
          face([[0.567, 0.806, -0.88], [0.567, 0.806, 0.88], [0.567, 0.797, 0.88], [0.567, 0.797, -0.88]], TEAL, BK, IN);
          // the driver's display behind the wheel: two round dials on it (their lit rims, the scales' ticks, the needles), the speed's
          // figure as a lit block between them, the battery's bar under it
          K.box(0.625, 0.875, DZ, 0.06, 0.1, 0.36, 0, PL, PL, true, IN);
          back(0.593, 0.885, 0.967, DZ - 0.17, DZ + 0.17, SCR);
          for (const dz of [-0.105, 0.105]) { const z = DZ + dz, r = 0.031, y = 0.926;
            K.discX(0.5915, y, z, r + 0.005, 10, dz < 0 ? TEAL : WH, -1, IN); K.discX(0.59, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.589, y + sn * r * 0.68, z + c * r * 0.68 - sn * 0.0025], [0.589, y + sn * r * 0.68, z + c * r * 0.68 + sn * 0.0025], [0.589, y + sn * r * 0.94 + c * 0.0025, z + c * r * 0.94], [0.589, y + sn * r * 0.94 - c * 0.0025, z + c * r * 0.94]], WH, BK, IN); }
            face([[0.5885, y - 0.003, z - 0.0025], [0.5885, y + 0.003, z + 0.0025], [0.5885, y + 0.022, z + (dz < 0 ? 0.016 : -0.012)]], dz < 0 ? WH : [0.95, 0.5, 0.12], BK, IN); }
          back(0.59, 0.925, 0.95, DZ - 0.022, DZ + 0.022, WH);
          back(0.59, 0.9, 0.908, DZ - 0.045, DZ + 0.045, [0.16, 0.2, 0.24]); back(0.589, 0.9, 0.908, DZ - 0.045, DZ + 0.02, [0.25, 0.8, 0.45]);
          // the wide screen in the middle, standing off the dashboard: the map with its route, three tiles, the row of keys along its foot
          K.box(0.555, 0.775, 0.02, 0.022, 0.215, 0.42, 0, BLK, BLK, false, IN);
          back(0.5425, 0.79, 0.975, -0.175, 0.215, SCR);
          back(0.5415, 0.828, 0.965, -0.165, 0.07, [0.1, 0.3, 0.33]);
          face([[0.5405, 0.84, -0.14], [0.5405, 0.846, -0.146], [0.5405, 0.953, 0.04], [0.5405, 0.947, 0.046]], WH, BK, IN);
          face([[0.54, 0.943, 0.033], [0.54, 0.957, 0.033], [0.54, 0.95, 0.053]], [0.95, 0.5, 0.12], BK, IN);
          for (let i = 0; i < 3; i++) back(0.5415, 0.828 + i * 0.047, 0.866 + i * 0.047, 0.085, 0.205, [[0.2, 0.42, 0.72], [0.85, 0.55, 0.15], [0.26, 0.66, 0.4]][i]);
          for (let i = 0; i < 6; i++) back(0.5415, 0.798, 0.816, -0.16 + i * 0.066, -0.125 + i * 0.066, i === 2 ? TEAL : PL3);
          for (const sd of [-1, 1]) { K.discX(0.5725, 0.76, sd * 0.78, 0.04, 8, PL3, -1, IN); K.discX(0.571, 0.76, sd * 0.78, 0.03, 8, BLK, -1, IN); }   // (the round vents at the ends)
          face([[0.585, 0.7, 0.3], [0.585, 0.7, 0.72], [0.572, 0.79, 0.72], [0.572, 0.79, 0.3]], PL2, BK, IN);   // (the glovebox's lid, its catch)
          face([[0.5735, 0.775, 0.47], [0.5735, 0.775, 0.55], [0.5725, 0.783, 0.55], [0.5725, 0.783, 0.47]], MET, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub with its pad,
          // the keys on the two side spokes, the stalks, the column
          { const C = [0.36, 0.9, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, a < 0 ? MET : PL2, inn());
            for (const a of [0, Math.PI]) K.bar(at(a, 0.075, -0.004), at(a, 0.115, -0.004), 0.013, a ? TEAL : PL3, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capA: PL2 }));
            for (const sd of [-1, 1]) K.bar(at(0, 0, 0.06), at(sd > 0 ? 0 : Math.PI, 0.2, 0.05), 0.008, PL3, inn({ n: 3 }));
            K.cyl(at(0, 0, 0.02), [0.6, 0.74, DZ], 0.03, PL, inn({ n: 6 })); }
          // the front seats: light upholstery, dark bolsters, the head rest one with the back, a turquoise line down the back; the belts
          // across, their buckles by the console
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.2;
            K.box(x0, 0.31, z, 0.5, 0.13, 0.44, 0, SEAT2, SEATT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.41, z + s2 * 0.225, 0.46, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.27, 0.47, z - 0.2], [x0 - 0.27, 0.47, z + 0.2], [x0 - 0.41, 0.98, z + 0.17], [x0 - 0.41, 0.98, z - 0.17]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.24, 0.5, z + s2 * 0.22], [x0 - 0.32, 0.52, z + s2 * 0.22], [x0 - 0.43, 0.94, z + s2 * 0.2], [x0 - 0.35, 0.94, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.395, 0.95, z - 0.13], [x0 - 0.395, 0.95, z + 0.13], [x0 - 0.43, 1.085, z + 0.1], [x0 - 0.43, 1.085, z - 0.1]], 0.08, SEAT2, IN);
            face([[x0 - 0.228, 0.5, z - 0.02], [x0 - 0.228, 0.5, z + 0.02], [x0 - 0.354, 0.96, z + 0.02], [x0 - 0.354, 0.96, z - 0.02]], TEAL, [1, 0.3, 0], IN);
            K.bar([x0 - 0.36, 1.02, z + sd * 0.19], [x0 + 0.06, 0.5, z - sd * 0.15], 0.012, [0.34, 0.34, 0.36], inn({ n: 3 }));
            K.box(x0 - 0.1, 0.42, z - sd * 0.255, 0.03, 0.07, 0.02, 0, PL2, [0.75, 0.12, 0.1], true, IN); }
          // the rear bench (its cushion, its back with the arm rest folded up in the middle, two head rests), the shelf under the rear glass
          K.box(-1.12, 0.31, 0, 0.5, 0.13, 1.36, 0, SEAT2, SEATT, true, IN);
          K.plate([[-1.35, 0.46, -0.68], [-1.35, 0.46, 0.68], [-1.48, 0.95, 0.66], [-1.48, 0.95, -0.66]], 0.09, SEAT, IN);
          face([[-1.316, 0.5, -0.11], [-1.316, 0.5, 0.11], [-1.411, 0.86, 0.11], [-1.411, 0.86, -0.11]], SEAT2, [1, 0.3, 0], IN);
          for (const sd of [-1, 1]) K.plate([[-1.465, 0.9, sd * 0.38 - 0.1], [-1.465, 0.9, sd * 0.38 + 0.1], [-1.49, 0.995, sd * 0.38 + 0.09], [-1.49, 0.995, sd * 0.38 - 0.09]], 0.06, SEAT2, IN);
          K.face([[-1.52, 0.95, 0.7], [-1.52, 0.95, -0.7], [-2.0, 0.965, -0.66], [-2.0, 0.965, 0.66]], PL, IN);
          // the console between the seats: the drive selector (its plate, the short lever, the knob), the two cup holders, the phone's
          // tray, the arm rest's lid; its bridge up to the dashboard
          K.box(0.1, 0.3, 0, 1.1, 0.17, 0.22, 0, PL2, PL, true, IN);
          K.plate([[0.63, 0.46, -0.1], [0.63, 0.46, 0.1], [0.61, 0.72, 0.09], [0.61, 0.72, -0.09]], 0.05, PL2, IN);
          K.box(-0.26, 0.47, 0, 0.36, 0.05, 0.2, 0, SEAT2, SEATT, true, IN);
          face([[0.26, 0.472, -0.05], [0.4, 0.472, -0.05], [0.4, 0.472, 0.05], [0.26, 0.472, 0.05]], BLK, UP, IN);
          K.cyl([0.34, 0.47, 0], [0.34, 0.485, 0], 0.03, MET, inn({ n: 6, capA: null }));
          K.bar([0.34, 0.48, 0], [0.32, 0.56, 0], 0.01, MET, inn());
          K.box(0.317, 0.55, 0, 0.05, 0.035, 0.045, 0, PL, TEAL, true, IN);
          for (const dz of [-0.048, 0.048]) K.cyl([0.12, 0.462, dz], [0.12, 0.476, dz], 0.036, PL3, inn({ n: 8, capA: null, capB: BLK }));
          face([[0.46, 0.472, -0.07], [0.6, 0.472, -0.07], [0.6, 0.472, 0.07], [0.46, 0.472, 0.07]], [0.07, 0.07, 0.075], UP, IN);
          face([[0.49, 0.4725, -0.04], [0.57, 0.4725, -0.04], [0.57, 0.4725, 0.04], [0.49, 0.4725, 0.04]], PL3, UP, IN);
          // the pedals: the accelerator, the wide brake, the foot rest by the door
          for (const [dz, w, y0, y1] of [[0.13, 0.05, 0.33, 0.47], [-0.01, 0.11, 0.4, 0.47], [-0.31, 0.09, 0.32, 0.5]])
            face([[0.88, y0, DZ + dz - w / 2], [0.88, y0, DZ + dz + w / 2], [0.88 + (y1 - y0) * 0.35, y1, DZ + dz + w / 2], [0.88 + (y1 - y0) * 0.35, y1, DZ + dz - w / 2]], dz < -0.2 ? PL3 : MET, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a light insert, the light line under it, the arm rest with the window's
          // keys, the pull, the speaker, the pocket
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.91, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', rc = (x, y, dz, w, h, col) => K.rect(x, y, z - sd * dz, w, h, col, Object.assign({ dir }, oo));
            rc(0.25, 0.62, 0, 1.4, 0.46, PL);
            rc(0.2, 0.74, 0.002, 1.1, 0.13, SEAT);
            rc(0.2, 0.668, 0.002, 1.1, 0.008, TEAL);
            K.box(0.15, 0.58, z - sd * 0.035, 0.7, 0.05, 0.07, 0, PL2, PL2, true, oo);
            for (let i = 0; i < 2; i++) K.rect(0.36 + i * 0.05, 0.6305, z - sd * 0.04, 0.03, 0.03, PL3, Object.assign({ dir: 'y' }, oo));
            rc(0.6, 0.77, 0.003, 0.1, 0.028, MET);
            rc(0.7, 0.47, 0.003, 0.16, 0.13, BLK);
            rc(0.05, 0.45, 0.003, 0.7, 0.07, PL2);
            K.bar([-0.2, 0.7, z - sd * 0.004], [-0.14, 0.64, z - sd * 0.05], 0.009, PL3, { n: 3, inner: true, host }); } }
        // ---- the motor bays (KOLIBRI's level, this car's own drive: no engine but a motor on each axle; seen once the bonnet, the boot
        //      lid or a bumper is off). In front: the drive unit low between the wheels (the motor across, its reduction gear, the half
        //      shafts), the inverter with its cooling fins on it, the on-board charger beside it, the orange high-voltage cables back
        //      through the bulkhead to the battery in the floor; the 12 V battery, the electric brake booster with its reservoir, the
        //      climate's compressor, the coolant's pump and hoses, the radiator with two fans behind the low intake, the bottles; the
        //      strut towers, the rails, the crash bar. At the rear: the bigger motor with its own inverter ----
        { const o = { inner: true, part: 'body' }, AL = [0.66, 0.67, 0.7], AL2 = [0.5, 0.51, 0.54], AL3 = [0.36, 0.37, 0.4], HV = [0.95, 0.42, 0.05], HO = [0.09, 0.09, 0.1], CS = [0.14, 0.14, 0.15], CS2 = [0.22, 0.22, 0.24], ST = [0.26, 0.27, 0.29];
          const PS = K.shade(P, 0.55), PS2 = K.shade(P, 0.7), YL = [0.95, 0.78, 0.12], TK = [0.86, 0.87, 0.83];
          const bx = (x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || col, true, o), rc = (x, y, z, w, h, col, dir) => K.rect(x, y, z, w, h, col, Object.assign({ dir }, o));
          const tb = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, Object.assign({ n: n || 4 }, o)); };   // (a cable or a hose through its points)
          const cy = (a, b, r, col, ca, cb, n, x) => K.cyl(a, b, r, col, Object.assign({ n: n || 8, capA: ca || null, capB: cb || null }, x || {}, o));
          // the bay's shell: the bulkhead, the tray under it, the rails to the crash bar behind the bumper, the strut towers, the support
          rc(1.035, 0.59, 0, 1.3, 0.56, PS, 'x');
          rc(1.62, 0.292, 0, 1.12, 1.28, CS, 'y');
          for (const sd of [-1, 1]) {
            bx(1.67, 0.43, sd * 0.6, 1.26, 0.09, 0.08, PS, PS2);
            bx(1.42, 0.52, sd * 0.585, 0.17, 0.22, 0.13, PS, PS2); rc(1.42, 0.7415, sd * 0.585, 0.09, 0.08, AL3, 'y');
            bx(2.24, 0.3, sd * 0.68, 0.05, 0.32, 0.12, PS, PS2); }
          bx(2.24, 0.62, 0, 0.06, 0.04, 1.46, PS, PS2);
          K.box(2.32, 0.42, 0, 0.05, 0.1, 1.36, 0, AL2, AL, false, o);
          // the front drive unit: the motor across (its turquoise band, its end cover), the reduction gear, the half shafts
          // to the wheels, the cross member under it
          cy([1.46, 0.43, -0.34], [1.46, 0.43, 0.1], 0.125, AL2, CS2, null); cy([1.46, 0.43, -0.2], [1.46, 0.43, -0.15], 0.129, TEAL);
          bx(1.45, 0.305, 0.18, 0.3, 0.23, 0.16, AL, AL2);
          for (const sd of [-1, 1]) { tb([[1.42, 0.37, sd > 0 ? 0.26 : -0.34], [1.42, 0.35, sd * 0.655]], 0.022, ST); }
          bx(1.72, 0.3, 0, 0.09, 0.06, 1.1, ST, AL3);
          // the inverter on the motor (its fins, its phase box down to the motor), the on-board charger on the left, the high-voltage
          // cables: from the inverter and the charger back through the bulkhead, across between them, forward to the compressor
          bx(1.46, 0.56, 0.02, 0.38, 0.13, 0.42, AL2, AL);
          for (let i = 0; i < 5; i++) rc(1.46, 0.692, -0.12 + i * 0.07, 0.3, 0.022, AL2, 'y');
          bx(1.69, 0.5, 0.02, 0.08, 0.15, 0.3, CS, CS2);
          bx(1.38, 0.57, -0.37, 0.4, 0.11, 0.24, CS2, AL3); rc(1.38, 0.6825, -0.37, 0.26, 0.13, CS, 'y');
          for (const z of [0.1, 0.17]) tb([[1.28, 0.62, z], [1.15, 0.6, z], [1.04, 0.44, z]], 0.017, HV, 3);
          tb([[1.19, 0.62, -0.34], [1.04, 0.5, -0.3]], 0.015, HV, 3);
          tb([[1.52, 0.62, -0.26], [1.52, 0.62, -0.18]], 0.017, HV, 3);
          tb([[1.72, 0.55, 0.16], [1.82, 0.52, 0.24], [1.86, 0.45, 0.3]], 0.014, HV, 3);
          // the 12 V battery on its tray (the garage's in its place, should the car get one), the brake booster and its reservoir
          bx(1.2, 0.5, 0.44, 0.24, 0.025, 0.18, ST);
          K.deli('akumulator', () => { bx(1.2, 0.525, 0.44, 0.2, 0.17, 0.14, HO, CS2); rc(1.13, 0.6965, 0.44, 0.035, 0.035, [0.7, 0.1, 0.08], 'y'); rc(1.27, 0.6965, 0.44, 0.035, 0.035, AL, 'y'); });
          cy([1.04, 0.76, -0.4], [1.14, 0.76, -0.4], 0.075, CS, null, CS2, 7); bx(1.18, 0.73, -0.4, 0.09, 0.05, 0.05, AL2); bx(1.18, 0.78, -0.4, 0.09, 0.055, 0.07, [0.9, 0.84, 0.5], HO);
          // the cooling: the radiator's core with its two fans and their shroud, the pump, the hoses to the inverter and the motor; the
          // climate's compressor; the coolant's and the washer's bottles
          K.box(2.2, 0.31, 0, 0.05, 0.31, 1.16, 0, AL3, AL2, false, o); rc(2.1715, 0.465, 0, 1.08, 0.28, CS, '-x');
          for (const sd of [-1, 1]) { K.discX(2.165, 0.465, sd * 0.26, 0.13, 10, CS2, -1, o); K.discX(2.16, 0.465, sd * 0.26, 0.045, 6, HO, -1, o); }
          for (let i = 0; i < 4; i++) rc(2.2265, 0.35 + i * 0.075, 0, 1.08, 0.022, CS, 'x');
          bx(1.97, 0.32, -0.3, 0.12, 0.1, 0.1, AL2, AL3);
          tb([[2.17, 0.58, -0.48], [2.02, 0.64, -0.42], [1.75, 0.655, -0.2], [1.64, 0.63, -0.14]], 0.021, HO);
          tb([[2.17, 0.36, -0.46], [2.02, 0.37, -0.32]], 0.021, HO); tb([[1.93, 0.37, -0.3], [1.74, 0.42, -0.26], [1.58, 0.43, -0.26]], 0.021, HO);
          cy([1.88, 0.4, 0.22], [1.88, 0.4, 0.44], 0.065, AL, null, CS2, 7);
          bx(1.98, 0.5, -0.57, 0.17, 0.16, 0.14, TK, [0.74, 0.76, 0.72]); cy([1.98, 0.66, -0.57], [1.98, 0.685, -0.57], 0.03, HO, null, CS2, 5);
          bx(1.98, 0.46, 0.57, 0.17, 0.19, 0.14, [0.8, 0.85, 0.9], [0.7, 0.75, 0.8]); cy([1.98, 0.65, 0.57], [1.98, 0.675, 0.57], 0.03, [0.12, 0.3, 0.72], null, [0.12, 0.3, 0.72], 5);
          // the rear drive unit under the boot: the bigger motor, its gear, the half shafts, its inverter, the cables forward, the subframe
          cy([-1.56, 0.44, -0.36], [-1.56, 0.44, 0.12], 0.15, AL2, CS2, null); cy([-1.56, 0.44, -0.2], [-1.56, 0.44, -0.14], 0.154, TEAL);
          bx(-1.54, 0.3, 0.21, 0.34, 0.27, 0.18, AL, AL2);
          for (const sd of [-1, 1]) tb([[-1.5, 0.38, sd > 0 ? 0.3 : -0.36], [-1.5, 0.35, sd * 0.655]], 0.024, ST);
          bx(-1.66, 0.6, 0, 0.32, 0.12, 0.46, AL2, AL); for (let i = 0; i < 4; i++) rc(-1.66, 0.722, -0.12 + i * 0.08, 0.26, 0.024, AL2, 'y');
          tb([[-1.62, 0.66, -0.21], [-1.62, 0.64, -0.4], [-1.38, 0.34, -0.42], [-1.2, 0.34, -0.3]], 0.02, HV, 3);
          bx(-1.84, 0.31, 0, 0.09, 0.06, 1.12, ST, AL3);
          if (K.hi) {   // (Visoki: the bolts, the plugs, the clips, the leads and the thin pipes)
            for (const sd of [-1, 1]) { for (const [dx, dz] of [[-0.06, -0.045], [0.06, -0.045], [0, 0.05]]) cy([1.42 + dx, 0.74, sd * 0.585 + dz], [1.42 + dx, 0.755, sd * 0.585 + dz], 0.01, AL, null, AL, 5);   // (the strut tops' nuts)
              for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, y = 0.465, z = sd * 0.26; K.face([[2.163, y + Math.sin(a) * 0.04, z + Math.cos(a) * 0.04], [2.163, y + Math.sin(a) * 0.125, z + Math.cos(a) * 0.125], [2.163, y + Math.sin(a + 0.45) * 0.125, z + Math.cos(a + 0.45) * 0.125]], AL3, o); }   // (the fans' blades)
              for (const x of [1.18, 1.95]) rc(x, 0.475, sd * 0.5585, 0.05, 0.03, AL3, sd > 0 ? '-z' : 'z'); }
            bx(2.24, 0.27, 0, 0.06, 0.04, 1.46, PS, PS2); cy([1.42, 0.38, 0.26], [1.42, 0.38, 0.3], 0.075, AL2, null, AL3);   // (the lower beam, the differential's housing, the shafts' boots)
            for (const [x, y, z0, sd] of [[1.42, 0.37, 0.3, 1], [1.42, 0.37, -0.34, -1], [-1.5, 0.38, 0.3, 1], [-1.5, 0.38, -0.36, -1]]) cy([x, y, z0], [x, y - 0.004, z0 + sd * 0.08], 0.052, HO, null, null, 6, { r2: 0.03 });
            bx(1.42, 0.745, 0, 0.035, 0.022, 1.06, AL2, AL);   // (the brace between the towers)
            for (const x of [1.3, 1.62]) for (const z of [-0.16, 0.2]) cy([x, 0.69, z], [x, 0.702, z], 0.011, CS2, null, CS2, 5);   // (the inverter's cover: its bolts, its warning triangle)
            K.face([[1.7315, 0.56, 0.0], [1.7315, 0.56, -0.07], [1.7315, 0.62, -0.035]], YL, o);
            for (const z of [0.1, 0.17]) cy([1.25, 0.62, z], [1.285, 0.62, z], 0.026, HV, HV, null, 6);   // (the high-voltage plugs, the glands in the bulkhead)
            for (const [y, z] of [[0.44, 0.1], [0.44, 0.17], [0.5, -0.3]]) cy([1.036, y, z], [1.06, y, z], 0.03, HO, null, HO, 6);
            for (let i = 0; i < 3; i++) rc(1.38, 0.684, -0.41 + i * 0.04, 0.22, 0.012, AL2, 'y');   // (the charger's ribs)
            bx(1.1, 0.56, -0.09, 0.12, 0.1, 0.18, CS, CS2); tb([[1.13, 0.71, 0.44], [1.09, 0.74, 0.36], [1.09, 0.67, -0.04]], 0.009, [0.7, 0.1, 0.08], 3);   // (the fuse box, the live lead to it, the earth to the rail)
            tb([[1.27, 0.71, 0.44], [1.31, 0.66, 0.52], [1.31, 0.525, 0.585]], 0.009, HO, 3);
            tb([[1.05, 0.8, 0.5], [1.05, 0.83, 0.2], [1.05, 0.83, -0.24], [1.05, 0.66, -0.3]], 0.012, HO, 4);   // (the loom along the bulkhead; the brake pipes; the climate's pipes)
            for (const z of [-0.41, -0.385]) tb([[1.22, 0.75, z], [1.24, 0.71, z - 0.13], [1.3, 0.535, -0.6]], 0.005, AL, 3);
            tb([[1.88, 0.46, 0.4], [1.8, 0.56, 0.47], [1.1, 0.56, 0.6], [1.04, 0.58, 0.6]], 0.01, AL, 4); tb([[1.88, 0.46, 0.34], [2.0, 0.55, 0.36], [2.17, 0.57, 0.36]], 0.01, AL, 4);
            tb([[1.98, 0.6, -0.5], [1.96, 0.63, -0.4]], 0.01, HO, 4); tb([[1.98, 0.56, -0.5], [1.97, 0.41, -0.34]], 0.01, HO, 4);   // (the coolant bottle's hoses, its level's mark, the washer's pump)
            rc(1.98, 0.56, -0.499, 0.15, 0.01, [0.2, 0.75, 0.72], 'z'); cy([1.98, 0.49, 0.47], [1.98, 0.49, 0.5], 0.022, HO, HO, null, 6);
            for (const z of [-0.2, 0.2]) cy([-1.52, 0.72, z], [-1.52, 0.732, z], 0.011, CS2, null, CS2, 5);   // (the rear inverter's bolts, its coolant's hose forward)
            tb([[-1.82, 0.65, 0.12], [-1.86, 0.52, 0.16], [-1.72, 0.42, 0.33], [-1.2, 0.34, 0.33]], 0.018, HO, 5); } }
      },
    },
  });
})();
