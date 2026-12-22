/* Vehicle 'sakal' — ŠAKAL D: a modern professional drift coupe (invented; no real model). Signature features: 1) the wide bolted-on
   arches front and rear, dark, the dark skirts between them, 2) the big black wing high over the boot lid on two tall uprights, with big
   endplates, 3) the low front bumper with a wide mouth, the splitter and the dive planes on its corners, the slim lamps over it, 4) the
   dark vent in the middle of the long bonnet, 5) the livery: the paint over the top, a dark side from the door back, the start number on
   the roof and on both doors, 6) the tail: slim lamps on the corners, a dark bar between them, the finned diffuser, one big pipe, the
   orange tow strap. L 4.50 W 2.00 H 1.28, wheelbase 2.58, overhangs F 0.98 R 0.94 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'sakal', name: 'ŠAKAL D', cat: 'sportni', ord: 7, drive: 'FR',
    desc: 'Sodoben tekmovalni drift kupe: široki blatniki, veliko krilo in velik zasuk koles.',
    // the FR layer turned up for sliding: a big slide for the same turn (tv), held long (out), swung round by the power (pwr) and by a
    // lift (liftP); a tight lock (rmin, w; steerMax: the wheels' angle, 40 % over the SOKOL R's). spinK at the roster's 0.3 (above 300
    // W/kg: else the rear wheels would spin all the time; the slide comes from pwr). The best of the fleet in the driving school's
    // drift. Short gears: the redline in sixth is at 257 km/h. No speed limiter: the drag alone (cDrag 0.56, the wide body and the big
    // wing) holds the top speed there, so the engine's upgrades take it on (263 / 270 / 277 km/h)
    phys: { mass: 1350, a: 1.26, b: 1.32, kI: 1.15, kw: 560, redline: 8200, idle: 950, gears: [2.9, 2.05, 1.58, 1.28, 1.07, 0.92], final: 4.45, rw: 0.34, cDrag: 0.56, len: 4.5, wid: 2.0, steerMax: 0.87,
      tracK: 1.1, brakeK: 1.08, spinK: 0.3 },
    arc: { amax: 1.76, kv: 2.0, rmin: 3.9 },
    csp: { bx: 0.18, coast: -0.035, thr: 0.04, liftP: 0.18, pwr: 0.16, out: 1.5, turn: 1.08, w: 1.04, tv: 1.25 },
    stats: { power: 10, grip: 7, weight: 6, drift: 10 },
    price: 180000, pk: 'unl', field: ['sakal'],
    snd: { kind: 'i6', hz: 1.1, turbo: 1, loud: 1.15 },
    expect: { t100: [3.05, 3.45], vmax: [246, 262], latG: [2.2, 2.3], d100: [21.6, 23.4] },   // (measured 3.27 / 257 / 2.25 / 22.1)
    partNames: { splitter: 'front splitter', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the race set (the wing a part of its own) and its own: the splitter under the nose, each head lamp and each tail lamp a part of its own
    parts: { set: 'race', ht: 1.28, y0: 0.2,
      extra: {
        splitter: { z: 0, th: 0.45, m: 3, rW: 0.42, h: 0.04, lx: 0.98, lz: 0, y: 0.18 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.6, y: 0.5 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.6, y: 0.5 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.64, y: 0.78 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.64, y: 0.78 },
      },
      over: { trunk: { lx: -0.91, y: 0.86 },
        quarterL: { h: 0.11 }, quarterR: { h: 0.11 }, wing: { h: 0.13 } } },   // (the pieces' real thickness lying on the road: a quarter with its flare, the wing with its uprights and endplates)   // (the boot lid: the short deck behind the rear glass)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's trailing edge, in the wing's part (in place of the
    // big wing on its uprights); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.21, w: 0.84, part: 'wing' },
      zarometi: { x: 2.243, y0: 0.5, lean: 0, zc: 0.6, yc: 0.5, s: 0.34, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look: a loft through the sections below (look units = metres: the centre of mass at x 0, the axles at 1.26 / -1.32), the standard
    // regions split it into the parts (bumpers, bonnet, boot lid, fenders, quarters, doors with their glass), the details on top (KIT API v1,
    // render.js). Seen from the chase camera: the wing over the boot lid, the wide dark arches, the number on the roof, the lamps
    look: {
      budget: { inner: 1400 },   // (its cabin: the dashboard with its dials, the wheel, the buckets, the cage's bars, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 4.5, wid: 2.0, roofY: 1.28,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.26, 0.86, 0.27, 0.74, 0.76, 0.84, 0.02, 'b', 0.1],    // the tail's face: the lamps along its top, the diffuser under it
          [-2.21, 0.92, 0.26, 0.79, 0.84, 0.9, 0.02, 'b', 0.1],          // the boot lid's trailing edge (a small lip)
          [-1.84, 0.95, 0.25, 0.82, 0.76, 0.95, 0.03, 'gr', 0.1],        // the rear glass's foot; the haunches over the rear wheels
          [-0.98, 0.94, 0.25, 0.85, 0.58, 1.22, 0.04, 'r', 0.1],         // the roof's rear edge
          [-0.38, 0.93, 0.25, 0.86, 0.58, 1.24, 0.04, 'r', 0.1],         // the roof's top
          [0.1, 0.93, 0.25, 0.85, 0.6, 1.22, 0.04, 'gf', 0.1],           // the windscreen's top
          [0.9, 0.94, 0.26, 0.8, 0.77, 0.85, 0.04, 'b', 0.1],            // its base (the cowl)
          [1.72, 0.95, 0.25, 0.74, 0.79, 0.78, 0.04, 'b', 0.09],         // the long bonnet over the front wheels
          [2.08, 0.91, 0.22, 0.66, 0.74, 0.7, 0.03, 'b', 0.08],          // the nose's top
          [2.24, 0.84, 0.19, 0.56, 0.66, 0.6, 0.02, 'b', 0.07]],         // the nose's face: the mouth
        eye: { x: -0.42, y: 1.04 },
      },
      wheels: { style: 'deep', w: 0.27, wR: 0.29, rim: [0.62, 0.48, 0.26], gap: 0.03 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13];
        // the shell: the paint; the glass (the windscreen, the side windows along the roof, the rear glass); the sills dark between the
        // arches, the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the livery: the side dark from the door back (a slash rising forward over the door), the dark skirts from arch to arch, the
        // B-pillar black, the start number on both doors; the doors' handles
        DC.side([[-1.72, 0.36], [0.38, 0.36], [0.86, 0.79], [-1.72, 0.79]], DK, null, 0.008);
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.38], [XA + 0.03, 0.38]], B, null, 0.006);
        DC.band([[-0.95, 0], [-0.84, 0], [-0.84, 1], [-0.95, 1]], B, null, 0.01);
        for (const sd of [-1, 1]) {
          K.number(0.25, 0.6, sd * 0.94, 0.28, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
          K.rect(-0.66, 0.8, sd * 0.94, 0.13, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        // the wide bolted-on arches, dark, front and rear
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.37, 0.47, sd * 0.88, sd * 1.0, DK);
        // the long bonnet: the dark vent in its middle (the heat out of the bay), its louvres
        DC.top([[1.12, -0.3], [1.56, -0.3], [1.56, 0.3], [1.12, 0.3]], DK, 0.004);
        for (let i = 0; i < 4; i++) { const x = 1.18 + i * 0.1; DC.top([[x, -0.27], [x + 0.03, -0.27], [x + 0.03, 0.27], [x, 0.27]], [0.2, 0.2, 0.21], 0.006); }
        // the nose: the slim lamps on its corners (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.243, 0.5, sd * 0.6, 0.05, { shape: 'rect', w: 0.34, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(2.242, 0.5, 0, 0.82, 0.04, B);
        // the front bumper: the wide mouth, the dive planes on its corners
        K.part('bumperF', () => {
          K.grille(2.243, 0.32, 0, 1.24, 0.2, { slats: 3 });
          for (const sd of [-1, 1]) { K.rect(2.243, 0.3, sd * 0.74, 0.12, 0.16, B); K.box(2.12, 0.36, sd * 0.86, 0.22, 0.02, 0.16, 0, DK); }
        }, { hinge: [[2.16, 0.3, -0.75], [2.16, 0.3, 0.75]] });
        // the splitter under the nose (a part of its own)
        K.part('splitter', () => K.box(2.16, 0.17, 0, 0.32, 0.025, 1.9, 0, DK), { hinge: [[2.0, 0.19, -0.8], [2.0, 0.19, 0.8]] });
        // the tail: the slim lamps on the corners in black surrounds (each a part of its own), the dark bar between them, the rain light
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.265, 0.78, sd * 0.6, 0.36, 0.1, B, { dir: '-x', part: tp }); K.tailLamp(-2.27, 0.78, sd * 0.6, 0.32, 0.06, { host: tp }); }
        K.rect(-2.265, 0.78, 0, 0.84, 0.05, B, { dir: '-x', part: 'trunk' });
        // the big wing: black, high over the boot lid on two tall uprights, its big endplates (a part of its own; the garage's wing in its
        // place: K.deli, mounts.krilo)
        K.part('wing', () => K.deli('krilo', () => {
          K.wingPlank(-1.98, 1.17, -2.34, 1.2, 0.035, -0.9, 0.9, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.94, 1.06], [-2.39, 1.06], [-2.39, 1.29], [-1.94, 1.26]], sd * 0.91, 0.012, B);
            K.endplate([[-2.0, 0.9], [-2.17, 0.89], [-2.2, 1.17], [-2.08, 1.18]], sd * 0.42, 0.016, DK);
          }
        }), { noCrush: true, noDent: true, hinge: [[-2.08, 0.9, -0.45], [-2.08, 0.9, 0.45]] });
        // the rear bumper: the finned diffuser, the big pipe on the right, the orange tow strap on the left
        K.part('bumperR', () => {
          K.box(-2.2, 0.17, 0, 0.16, 0.14, 1.5, 0, DK);
          for (const z of [-0.45, -0.15, 0.15]) K.box(-2.22, 0.17, z, 0.2, 0.13, 0.02, 0, DK);
          K.exhaust(-2.3, 0.3, 0.38, 0.06, 0.2);
          K.rect(-2.267, 0.42, -0.62, 0.05, 0.13, K.rgb(0xff7a12), { dir: '-x' });
        }, { hinge: [[-2.2, 0.3, -0.7], [-2.2, 0.3, 0.7]] });
        // the small black mirrors
        for (const sd of [-1, 1]) K.mirror(0.66, 0.92, sd * 1.0, { col: B });
        K.hinge('hood', [0.92, 0.86, -0.6], [0.92, 0.86, 0.6]);
        K.hinge('trunk', [-1.84, 0.95, -0.6], [-1.84, 0.95, 0.6]);
        K.hinge('doorL', [0.86, 0.4, -0.92], [0.86, 0.82, -0.92]); K.hinge('doorR', [0.86, 0.4, 0.92], [0.86, 0.82, 0.92]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a competition cabin, stripped to the
        //      painted metal: the buckets with their harnesses, the cage with its door bars and the harness bar, the dashboard with the
        //      rev counter, the display and the row of small dials, the dished wheel, the pedal box, the tall lever and the tall hand
        //      brake on the tunnel, the extinguisher, the doors' flat cards; the long six in the bay. Nothing hangs from the roof and
        //      nothing stands higher than the old seats' backs and the cage (the roof's room to cave in: crash.test.mjs's roof field) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.1, 0.1, 0.11], PL2 = [0.16, 0.16, 0.17], PL3 = [0.24, 0.24, 0.25], MET = [0.36, 0.37, 0.39], ALU = [0.62, 0.63, 0.65];
          const SH = [0.07, 0.07, 0.08], CL = [0.17, 0.17, 0.19], RED = K.rgb(0xb8140e), BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], TUBE = [0.85, 0.85, 0.86];
          const BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.38;   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the bare floor, the tunnel up the middle, the bulkhead behind the seats and the shelf under the rear glass; the driver's heel plate
          face([[-1.3, 0.272, 0.78], [0.86, 0.272, 0.78], [0.86, 0.272, -0.78], [-1.3, 0.272, -0.78]], MET, [0, 1, 0], IN);
          K.box(-0.2, 0.27, 0, 2.0, 0.11, 0.26, 0, MET, MET, true, IN);
          face([[-1.3, 0.272, -0.78], [-1.3, 0.272, 0.78], [-1.3, 0.82, 0.8], [-1.3, 0.82, -0.8]], MET, [1, 0, 0], IN);
          face([[-1.3, 0.82, -0.8], [-1.3, 0.82, 0.8], [-1.8, 0.82, 0.74], [-1.8, 0.82, -0.74]], PL2, [0, 1, 0], IN);
          face([[0.36, 0.276, DZ - 0.2], [0.78, 0.276, DZ - 0.2], [0.78, 0.276, DZ + 0.2], [0.36, 0.276, DZ + 0.2]], ALU, [0, 1, 0], IN);
          // the dashboard: one flat dark skin across under the cowl; the binnacle on the driver's side (the rev counter: its rim, the
          // scale's ticks, the red end, the needle; the lit display beside it, the shift lights over them); the switch panel in the
          // middle (three small dials, a row of toggles, the red master switch)
          const prof = (z) => [[0.86, 0.83], [0.62, 0.815], [0.5, 0.79], [0.46, 0.71], [0.49, 0.58], [0.66, 0.54], [0.84, 0.6]].map(([x, y]) => [x, y, z]);
          K.skin([-0.84, -0.14, 0.14, 0.84].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          K.box(0.49, 0.715, DZ, 0.12, 0.125, 0.32, 0, PL, PL, true, IN);
          { const z = DZ - 0.06, y = 0.775, r = 0.05, x = 0.428;
            K.discX(x, y, z, r + 0.007, 10, ALU, -1, IN); K.discX(x - 0.002, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 7; i++) { const a = Math.PI * (1.25 - i * 0.25), c = Math.cos(a), sn = Math.sin(a), q0 = r * 0.72, q1 = r * 0.95;
              face([[x - 0.004, y + sn * q0, z + c * q0 - sn * 0.003], [x - 0.004, y + sn * q0, z + c * q0 + sn * 0.003], [x - 0.004, y + sn * q1 + c * 0.003, z + c * q1], [x - 0.004, y + sn * q1 - c * 0.003, z + c * q1]], i > 4 ? RED : WH, BK, IN); }
            face([[x - 0.005, y - 0.004, z - 0.003], [x - 0.005, y + 0.004, z + 0.003], [x - 0.005, y + 0.03, z + 0.028]], [0.95, 0.5, 0.1], BK, IN);
            const zs = DZ + 0.075;   // (the display: dark, its lit rows)
            face([[x, 0.74, zs - 0.06], [x, 0.74, zs + 0.06], [x, 0.815, zs + 0.06], [x, 0.815, zs - 0.06]], BLK, BK, IN);
            face([[x - 0.002, 0.795, zs - 0.05], [x - 0.002, 0.795, zs + 0.02], [x - 0.002, 0.806, zs + 0.02], [x - 0.002, 0.806, zs - 0.05]], [0.25, 0.85, 0.35], BK, IN);
            face([[x - 0.002, 0.795, zs + 0.024], [x - 0.002, 0.795, zs + 0.05], [x - 0.002, 0.806, zs + 0.05], [x - 0.002, 0.806, zs + 0.024]], RED, BK, IN);
            face([[x - 0.002, 0.752, zs - 0.012], [x - 0.002, 0.752, zs + 0.012], [x - 0.002, 0.786, zs + 0.012], [x - 0.002, 0.786, zs - 0.012]], WH, BK, IN);
            for (const dz of [-0.04, 0.04]) face([[x - 0.002, 0.752, zs + dz - 0.012], [x - 0.002, 0.752, zs + dz + 0.012], [x - 0.002, 0.762, zs + dz + 0.012], [x - 0.002, 0.762, zs + dz - 0.012]], [0.95, 0.6, 0.15], BK, IN);
            for (let i = 0; i < 5; i++) { const z = DZ - 0.04 + i * 0.02; face([[x, 0.823, z - 0.006], [x, 0.823, z + 0.006], [x, 0.834, z + 0.006], [x, 0.834, z - 0.006]], i < 2 ? [0.2, 0.85, 0.3] : i < 4 ? [0.95, 0.8, 0.15] : RED, BK, IN); } }
          K.box(0.455, 0.585, 0, 0.06, 0.215, 0.3, 0, PL2, PL2, true, IN);
          for (const dz of [-0.085, 0, 0.085]) { K.discX(0.423, 0.755, dz, 0.031, 6, ALU, -1, IN); K.discX(0.421, 0.755, dz, 0.026, 6, BLK, -1, IN);
            face([[0.419, 0.752, dz - 0.003], [0.419, 0.758, dz + 0.003], [0.419, 0.775, dz + (dz < 0 ? 0.012 : -0.01)]], [0.95, 0.5, 0.1], BK, IN); }
          face([[0.424, 0.655, -0.12], [0.424, 0.655, 0.06], [0.424, 0.7, 0.06], [0.424, 0.7, -0.12]], ALU, BK, IN);
          for (let i = 0; i < 5; i++) { const z = -0.1 + i * 0.035; face([[0.422, 0.668, z - 0.005], [0.422, 0.668, z + 0.005], [0.418, 0.694, z + 0.005], [0.418, 0.694, z - 0.005]], WH, BK, IN); }
          K.cyl([0.424, 0.675, 0.105], [0.4, 0.675, 0.105], 0.02, RED, inn({ n: 6, capB: RED }));
          for (const dz of [-0.06, 0.06]) K.discX(0.423, 0.62, dz, 0.012, 6, dz < 0 ? [0.95, 0.6, 0.15] : [0.25, 0.85, 0.35], -1, IN);
          // the wheel: small and dished (the rim a skin round the column's axis, three spokes back to the hub deep in the dish), the column
          { const C = [0.2, 0.83, DZ], ax = [0.92, -0.39], R = 0.16, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0.075), at(a, R - rr, 0), 0.011, ALU, inn());
            K.cyl(at(0, 0, 0.06), at(0, 0, 0.1), 0.04, PL, inn({ n: 8, capA: PL3 }));
            face([at(Math.PI / 2, R + rr, -0.016), at(Math.PI / 2 - 0.12, R + rr, -0.016), at(Math.PI / 2 - 0.12, R - rr, -0.016), at(Math.PI / 2, R - rr, -0.016)], [0.95, 0.8, 0.15], [-ax[0], -ax[1], 0], IN);   // (the mark at the rim's top)
            K.cyl(at(0, 0, 0.1), [0.5, 0.705, DZ], 0.026, PL2, inn({ n: 6 })); }
          // the buckets: a dark shell, the cloth down the middle, the side bolsters and the shoulder wings; the harness: red, two straps
          // over the back to the bar behind, the lap belt across
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = -0.48;
            K.seat(x0, 0.42, z, { w: 0.48, back: 0.75, col: CL });   // (the seat as before, to the millimetre: the roof's field measures its room over this back)
            for (const s2 of [-1, 1]) { K.box(x0 + 0.01, 0.34, z + s2 * 0.255, 0.5, 0.13, 0.05, 0, SH, SH, true, IN);
              K.plate([[x0 - 0.1, 0.45, z + s2 * 0.245], [x0 - 0.24, 0.45, z + s2 * 0.245], [x0 - 0.39, 1.06, z + s2 * 0.22], [x0 - 0.28, 1.06, z + s2 * 0.22]], 0.05, SH, IN); }
            for (const s2 of [-1, 1]) { K.bar([x0 + 0.0, 0.45, z + s2 * 0.045], [x0 - 0.3, 1.04, z + s2 * 0.075], 0.014, RED, inn({ n: 3 }));
              K.bar([x0 - 0.3, 1.04, z + s2 * 0.075], [-0.9, 0.93, z + s2 * 0.075], 0.014, RED, inn({ n: 3 })); }
            K.bar([x0 - 0.04, 0.44, z - 0.23], [x0 - 0.04, 0.44, z + 0.23], 0.014, RED, inn({ n: 3 })); }
          // the cage: the main hoop behind the seats and the bars along the roof (as before); the harness bar across, the stays back to
          // the rear arches, the front legs down to the floor, the two bars across each door's opening
          K.cage([[[-0.9, 0.35, -0.7], [-0.9, 1.15, -0.55]], [[-0.9, 0.35, 0.7], [-0.9, 1.15, 0.55]], [[-0.9, 1.15, -0.55], [-0.9, 1.15, 0.55]],
            [[-0.9, 1.15, -0.55], [0.3, 1.14, -0.58]], [[-0.9, 1.15, 0.55], [0.3, 1.14, 0.58]]], 0.02, TUBE);
          K.bar([-0.9, 0.93, -0.6], [-0.9, 0.93, 0.6], 0.02, TUBE, inn());
          for (const sd of [-1, 1]) {
            K.bar([-0.9, 1.1, sd * 0.56], [-1.62, 0.6, sd * 0.56], 0.02, TUBE, inn({ n: 3 }));
            K.bar([0.3, 1.14, sd * 0.58], [0.74, 0.86, sd * 0.69], 0.02, TUBE, inn()); K.bar([0.74, 0.86, sd * 0.69], [0.8, 0.28, sd * 0.76], 0.02, TUBE, inn({ n: 3 }));
            K.bar([-0.9, 0.38, sd * 0.7], [0.79, 0.62, sd * 0.78], 0.02, TUBE, inn()); K.bar([-0.9, 0.66, sd * 0.68], [0.8, 0.36, sd * 0.78], 0.02, TUBE, inn()); }
          // on the tunnel: the tall lever (its base, the knob) and the tall hand brake beside it (its grip); the extinguisher across the
          // passenger's floor
          K.box(0.06, 0.38, -0.02, 0.2, 0.03, 0.16, 0, PL2, ALU, true, IN);
          K.bar([0.08, 0.4, -0.04], [0.02, 0.74, -0.06], 0.011, ALU, inn());
          K.cyl([0.022, 0.73, -0.06], [0.012, 0.79, -0.062], 0.024, WH, inn({ n: 6, capB: WH }));
          K.bar([-0.02, 0.4, 0.06], [-0.1, 0.72, 0.06], 0.012, ALU, inn());
          K.cyl([-0.085, 0.66, 0.06], [-0.11, 0.76, 0.06], 0.02, RED, inn({ n: 6, capB: RED }));
          K.cyl([0.22, 0.335, 0.22], [0.22, 0.335, 0.56], 0.055, RED, inn({ n: 6, capA: RED, capB: RED }));
          K.cyl([0.22, 0.335, 0.2], [0.22, 0.335, 0.22], 0.022, BLK, inn({ n: 5 }));
          // the pedal box (three pedals), the passenger's foot rest
          for (const dz of [-0.11, 0, 0.11]) face([[0.7, 0.3, DZ + dz - 0.032], [0.7, 0.3, DZ + dz + 0.032], [0.725, 0.4, DZ + dz + 0.032], [0.725, 0.4, DZ + dz - 0.032]], ALU, [-0.9, 0.3, 0], IN);
          face([[0.6, 0.275, 0.2], [0.6, 0.275, 0.6], [0.76, 0.36, 0.6], [0.76, 0.36, 0.2]], ALU, [-0.5, 0.8, 0], IN);
          // the doors' cards (inside each door, going with it): a flat dark panel, its light edge, the red pull strap, the small release
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.865, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.02, 0.6, z, 1.5, 0.38, PL, Object.assign({ dir }, oo));
            K.rect(0.02, 0.775, z - sd * 0.002, 1.5, 0.02, PL3, Object.assign({ dir }, oo));
            K.rect(0.25, 0.66, z - sd * 0.003, 0.26, 0.035, RED, Object.assign({ dir }, oo));
            K.rect(0.55, 0.72, z - sd * 0.003, 0.08, 0.03, ALU, Object.assign({ dir }, oo)); }
          K.engine(1.35, 0.32, 0, { l: 0.75, w: 0.5, h: 0.5 }); }
      },
    },
  });
})();
