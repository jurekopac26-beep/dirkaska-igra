/* Vehicle 'mravlja' — MRAVLJA: a racing kart, two-stroke behind the seat. Signature features: 1) the driver in full view in a moulded
   seat, 2) side pods between the wheels, 3) a front fairing and a nose bumper, 4) a rear bumper bar across the wheels, 5) the two-stroke
   engine beside the seat with its exhaust. L 1.85 W 1.35 H 1.00, wheelbase 1.05, overhangs F 0.40 R 0.40 (m).
   The cockpit (a kart's is all in view: the outer shell): the moulded seat tub on its stays, the round wheel with its three flat spokes and
   the lap timer on it (the kart's only instrument: a display with the revs' bar, no dials), the column on its support with the tie rods,
   the brake (left) and the throttle (right) pedals as tube loops with their heel stops, rod and cable, the aluminium floor tray with its
   grip strips, the tank between the legs with its cap and fuel line. No gear lever: one gear, the chain straight to the axle. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'mravlja', name: 'MRAVLJA', cat: 'dirkalni', ord: 5, drive: 'RR',
    desc: 'Dirkalni kart: voznik na očeh, stranska oklepa in sprednji spojler.',
    phys: { mass: 165, a: 0.53, b: 0.52, kI: 0.55, kw: 22, redline: 14000, idle: 2500, gears: [1], final: 5.2, rw: 0.14, cDrag: 1.25, len: 1.85, wid: 1.35, steerMax: 0.5,
      tracK: 1.2, brakeK: 1.1, spinK: 0.3, loose: 0.66, dmgK: 1.3, sway: 0.3 },
    arc: { amax: 1.95, kv: 2.6, rmin: 2.6 },
    csp: { bx: 0.15, coast: -0.04, thr: 0.01, liftP: 0.05, pwr: 0.03, out: 0.9, turn: 1.3, w: 1.05, tv: 0.65 },   // (the RR layer: the engine behind the rear axle, a pendulum on a lift; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 1, grip: 10, weight: 10, drift: 2 },
    price: 5000, pk: 'ta1', field: ['mravlja'],
    sipe: [],   // (a kart: no glass at all, no screen either: no pane, none counted, no glass on the garage's list; core.js PANE)
    snd: { kind: 'kart2t', hz: 1.6, loud: 0.9 },
    expect: { t100: [3.1, 3.64], vmax: [130, 138], latG: [2.51, 2.61], d100: [19.8, 21.8] },
    partNames: { nose: 'front fairing', podL: 'left side pod', podR: 'right side pod' },
    parts: { set: 'none', ht: 1, y0: 0.05,
      extra: {
        nose: { z: 0, th: 0.5, m: 2, r: 0.35, h: 0.12, lx: 0.95, lz: 0, f: 0.25 },
        podL: { z: 2, th: 0.55, m: 2, r: 0.3, h: 0.12, lx: -0.05, lz: -0.85, f: 0.15 },
        podR: { z: 3, th: 0.55, m: 2, r: 0.3, h: 0.12, lx: -0.05, lz: 0.85, f: 0.15 },
        bumperR: { m: 3, f: 0.12 },
      },
    },
    // where the garage's parts go (js/deli.js): 11 of the 38 (docs/deli.md, Dirkalni): the wing on the rear bumper, the exhaust's rear
    // silencer and tips, the rims, the brakes and the nuts on its wheels, the calipers, the paint's finish, the underglow, the tyres and
    // their smoke. Left out: what lies on a body's loft (a kart has none: bonnet, stripes, decals, sun strip, roof and its scoop, doors,
    // mirrors, boot, tinted glass, louvres, mudflaps), the grille and the lamps (none on a kart; the sets are a car's in size), the aerial
    // (a roof's fins), the aero kit (a lip or a diffuser under a bumper 5 cm off the ground would be in it), the tow hooks (the nose ends
    // in a 2 cm edge), the fuel cap (the tank's is on its top, between the driver's legs), the parts under a bonnet (nothing to hide them:
    // the engine, the airbox and the battery in full view) and the springs and dampers (the frame is the suspension). The bars: a kart's
    // torsion bars, one across the front under the nose between the bumper's lower bars (ahead of the pedals and the track rods), one across the rear between the rails' ends behind the axle (clear of the chain's guard, the disc and the pump; none stock)
    mounts: {
      // (zadaj) the wing on the rear bumper's top, as a superkart's, small; the exhaust's tips by the stock chamber's
      // end, the rear silencer across behind the seat (a centre exit's right of the middle: its silencer on the chamber's end)
      krilo: { x: -0.93, w: 0.5, part: 'bumperR', s: 0.58, front: -0.73, top: [[-0.92, 0.2], [-0.88, 0.2], [-0.72, 0.22], [-0.69, 0.22]] },
      auspuh: { x: -0.73, y: 0.285, z: -0.4, r: 0.022, len: 0.08, part: 'body', drum: 0.3, drumX: -0.66, pipe: 0.3, pipeX: -0.66, mid: -0.18 },
      platisca: {},
      zavore: { s: 1 }, matice: { k: 3, r: 0.2 },
      barva: {}, luc_pod_avtom: {}, gume: {}, celjusti: { r: [0.035, 0.07], a: [70, 125] }, dim_gum: { w: 0.2 },
      stabilizatorji: { in: 0.2, floor: [0.05, 0.06], at: [[0.77, 0.078, 0.155, 0.052], [-0.65, 0.068, 0.282]] },
    },
    // the look: no loft (a kart is tubes and plastic): every piece drawn in an explicit part (KIT API v1, render.js): the frame, the floor
    // tray, the seat, the steering, the engine with its exhaust and the driver in 'body' (its underbody for the garage's view from below in the inner block); the front fairing with its front panel ('nose'), the
    // side pods ('podL' / 'podR'), the plastic rear bumper on its tubes ('bumperR'). Look units = metres (body.len / wid: the vehicle's)
    look: {
      body: { len: 1.85, wid: 1.35, roofY: 1.0, wz: 0.1,
        eye: { x: -0.34, y: 0.87, near: 0.1, tilt: 0.12, style: 'kart' },                 // (in the helmet: a round kart wheel in the cockpit)
        decalX: 0.72, decalY: 0.212, decalRz: -0.32, decalS: 0.3, decalPart: 'nose',     // (the start number on the nose's flat slope, 0.61..0.83)
        engine: [-0.16, 0.36], engRear: true,                                           // (the two-stroke beside the seat)
        crush: { x0: 0, x1: 0, z: 0 } },                                                // (no roof to crush: the driver stays as he is)
      wheels: { style: 'kart', w: 0.13, wR: 0.2, rimK: 0.5, rim: [0.8, 0.68, 0.3], gap: 0.03, arch: false },
      regions: 'none',
      hi: true,                                                                         // (Visoki: the cockpit's, the engine's and the underbody's small details; the cockpit's in if (K.hi) at the end, the player's and the showroom's kart only)
      budget: { outer: 1750, inner: 1150 }, budgetHi: { inner: 1750 },                  // (a kart has no cabin to hide: its cockpit is the outer shell's (1750); the engine and the underbody in detail, both in the inner block: within a cabin's 1400, Visoki 1750)
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, FR = [0.6, 0.62, 0.66], DK = [0.14, 0.14, 0.15], AL = [0.7, 0.71, 0.74], SEAT = [0.11, 0.11, 0.11], HOSE2 = [0.8, 0.8, 0.76];
        const Y = 0.056, R = 0.016;                                                       // the frame tubes' centre height and radius
        const bar = (a, b, r, col, n) => K.bar(a, b, r || R, col || FR, { n: n || 3 });
        // ---- the frame (chrome-moly tubes on the ground), the axles, the floor tray: 'body' ----
        K.part('body', () => {
          for (const s of [-1, 1]) {
            const rail = [[0.72, Y, s * 0.2], [0.53, Y, s * 0.42], [0.2, Y, s * 0.3], [-0.4, Y, s * 0.3], [-0.52, Y, s * 0.42], [-0.63, Y, s * 0.3]];
            for (let i = 0; i < rail.length - 1; i++) bar(rail[i], rail[i + 1]);
            bar([0.53, Y, s * 0.42], [0.53, 0.2, s * 0.45], 0.014);                        // the kingpin
            bar([0.53, 0.14, s * 0.44], [0.53, 0.14, s * 0.5], 0.012, DK);                 // the stub axle (to the hub)
            bar([-0.52, Y, s * 0.42], [-0.52, 0.14, s * 0.4], 0.022, AL);                 // the rear bearing's hanger
            bar([0.26, Y, s * 0.3], [0.22, 0.075, s * 0.62]); bar([0.22, 0.075, s * 0.62], [-0.26, 0.075, s * 0.62]); bar([-0.26, 0.075, s * 0.62], [-0.33, Y, s * 0.3]);   // the side bumper (under the pod)
            bar([0.72, Y, s * 0.2], [0.89, 0.07, s * 0.14]); bar([0.64, 0.08, s * 0.32], [0.85, 0.13, s * 0.2]);   // the front bumper's bars (under the fairing's skin)
          }
          bar([0.72, Y, -0.2], [0.72, Y, 0.2]); bar([0.89, 0.07, -0.14], [0.89, 0.07, 0.14]); bar([0.85, 0.13, -0.2], [0.85, 0.13, 0.2]);
          bar([0.2, Y, -0.3], [0.2, Y, 0.3]); bar([-0.4, Y, -0.3], [-0.4, Y, 0.3]);
          bar([-0.52, 0.14, -0.49], [-0.52, 0.14, 0.49], 0.02, [0.5, 0.5, 0.53], 6);   // the rear axle
          K.cyl([-0.52, 0.14, -0.21], [-0.52, 0.14, -0.2], 0.085, [0.45, 0.46, 0.48], { n: 8 });   // its brake disc, the caliper over it
          K.box(-0.52, 0.2, -0.205, 0.07, 0.05, 0.05, 0, DK);
          K.cyl([-0.52, 0.14, 0.3], [-0.52, 0.14, 0.31], 0.07, [0.22, 0.22, 0.23], { n: 8 });  // the sprocket
          K.face([[0.66, 0.05, 0.24], [0.66, 0.05, -0.24], [-0.12, 0.05, -0.24], [-0.12, 0.05, 0.24]], [0.36, 0.37, 0.4]);   // the floor tray (aluminium)
          for (const s of [-1, 1]) { const z = s * 0.12;
            K.rect(0.53, 0.0515, s * 0.13, 0.14, 0.14, [0.09, 0.09, 0.1], { dir: 'y' });   // its grip strip under the heel, the heel stop behind it
            K.box(0.452, 0.05, z, 0.012, 0.03, 0.1, 0, AL, null, true);
            // the pedal (left the brake, right the throttle): a tube loop on its pivot at the frame's front, the boot's toe in it
            bar([0.578, 0.062, z - 0.052], [0.598, 0.2, z - 0.052], 0.008, AL); bar([0.578, 0.062, z + 0.052], [0.598, 0.2, z + 0.052], 0.008, AL);
            bar([0.598, 0.2, z - 0.052], [0.598, 0.2, z + 0.052], 0.008, AL); bar([0.578, 0.062, z - 0.065], [0.578, 0.062, z + 0.065], 0.011);
          }
          bar([0.585, 0.13, -0.172], [-0.33, 0.085, -0.265], 0.004, AL);                  // the brake's rod back to its master cylinder (by the left rail)
          K.box(-0.37, 0.065, -0.265, 0.08, 0.035, 0.035, 0, DK, null, true);
          bar([0.595, 0.19, 0.172], [0.2, 0.1, 0.29], 0.004, DK); bar([0.2, 0.1, 0.29], [0.06, 0.2, 0.33], 0.004, DK); bar([0.06, 0.2, 0.33], [-0.08, 0.18, 0.345], 0.004, DK);   // the throttle's cable to the carburettor
          K.box(0.31, 0.05, 0, 0.17, 0.11, 0.2, 0, [0.82, 0.83, 0.8]);                    // the fuel tank (between the legs, behind the column's foot), its cap
          K.cyl([0.3, 0.16, -0.05], [0.3, 0.173, -0.05], 0.026, [0.72, 0.1, 0.08], { n: 6, capA: null });
          const HOSE = [0.8, 0.75, 0.35];                                                 // its fuel line to the carburettor (inside the right rail)
          bar([0.3, 0.16, 0.06], [0.1, 0.065, 0.255], 0.005, HOSE); bar([0.1, 0.065, 0.255], [-0.1, 0.1, 0.265], 0.005, HOSE); bar([-0.1, 0.1, 0.265], [-0.09, 0.15, 0.325], 0.005, HOSE);
        });
        // ---- the seat, the steering ----
        // the seat: a moulded glass-fibre tub (a thin shell: its lining seen from inside, the gel coat from outside): the pan from its front
        // lip, the back up to the shoulder blades, the sides wrapping the hips and the ribs. SP: [the middle line's x, y; the side's edge
        // x, y; the flat's half width; the edge's half width] from the lip to the back's top (the hips' pocket deep and wide enough for K.driver's pelvis box: x to -0.405, z to 0.17)
        const SP = [[-0.06, 0.135, -0.06, 0.135, 0.15, 0.19], [-0.12, 0.118, -0.1, 0.21, 0.17, 0.207], [-0.33, 0.112, -0.2, 0.31, 0.177, 0.212],
          [-0.418, 0.15, -0.27, 0.4, 0.177, 0.218], [-0.452, 0.38, -0.36, 0.5, 0.172, 0.225], [-0.53, 0.6, -0.5, 0.615, 0.14, 0.2]];
        const LINE = [0.2, 0.2, 0.22], wall = (i, s, t) => { const p = SP[i]; return [p[0] + (p[2] - p[0]) * t, p[1] + (p[3] - p[1]) * t, s * (p[4] + (p[5] - p[4]) * t)]; };
        const both = (q, cin, cout) => { K.face(q, cin); K.face(q.slice().reverse(), cout); };   // (q: counter-clockwise seen from inside the tub)
        K.part('body', () => {
          for (let i = 0; i < SP.length - 1; i++) {
            both([wall(i, 1, 0), wall(i, -1, 0), wall(i + 1, -1, 0), wall(i + 1, 1, 0)], LINE, SEAT);          // the pan, the back
            both([wall(i, -1, 0), wall(i, -1, 1), wall(i + 1, -1, 1), wall(i + 1, -1, 0)], LINE, SEAT);        // the left side
            both([wall(i, 1, 1), wall(i, 1, 0), wall(i + 1, 1, 0), wall(i + 1, 1, 1)], LINE, SEAT);            // the right side
          }
          for (const s of [-1, 1]) {   // its stays: from the rear bearing's hanger to the back's side, from the rail to the hip's
            bar([-0.52, 0.14, s * 0.4], [-0.41, 0.43, s * 0.202], 0.008, AL); bar([-0.1, Y, s * 0.3], [-0.15, 0.22, s * 0.204], 0.008, AL);
          }
        });
        // the steering: the wheel's plane across the column (UP: up in it, NN: its face's normal, to the driver): W(u right, v up, w to the driver)
        const C = [0.12, 0.5, 0], ax = [0.573, -0.819, 0], UP = [0.819, 0.573], NN = [-0.573, 0.819], rr = 0.15;
        const W = (u, v, w) => [C[0] + UP[0] * v + NN[0] * (w || 0), C[1] + UP[1] * v + NN[1] * (w || 0), u];
        const wq = (u0, v0, u1, v1, w, col, back) => { const q = [W(u0, v0, w), W(u1, v0, w), W(u1, v1, w), W(u0, v1, w)]; K.face(q, col);   // (a flat patch facing the driver; back: its other face's colour)
          if (back) K.face([W(u0, v1, -w), W(u1, v1, -w), W(u1, v0, -w), W(u0, v0, -w)], back); };
        K.part('body', () => {
          bar([0.41, 0.09, 0], C, 0.012, DK);                                              // the steering column, its support from the front cross tube (the bearing on it)
          for (const s of [-1, 1]) bar([0.72, Y, s * 0.07], [0.255, 0.31, s * 0.012], 0.011);
          K.box(0.25, 0.295, 0, 0.035, 0.04, 0.05, 0, AL);
          for (const s of [-1, 1]) bar([0.405, 0.1, s * 0.02], [0.47, 0.1, s * 0.41], 0.007, AL);   // the tie rods from the column's foot to the stub axles' arms
          const N = 12, rt = 0.014, rim = [];                                              // the wheel's rim: round, a kart's (30 cm)
          for (let i = 0; i <= N; i++) { const a = (i % N + 0.5) / N * Math.PI * 2, cu = Math.cos(a), sv = Math.sin(a);
            rim.push([W((rr + rt) * cu, (rr + rt) * sv, 0), W(rr * cu, rr * sv, rt), W((rr - rt) * cu, (rr - rt) * sv, 0), W(rr * cu, rr * sv, -rt)]); }
          K.skin(rim, B, null, null, { smooth: true });
          const SPK = K.shade(AL, 0.7);                                                    // its three flat spokes (right, left, down), the hub
          wq(0.03, -0.013, 0.14, 0.013, 0.003, AL, SPK); wq(-0.14, -0.013, -0.03, 0.013, 0.003, AL, SPK); wq(-0.013, -0.14, 0.013, -0.03, 0.003, AL, SPK);
          K.cyl([C[0] - ax[0] * 0.02, C[1] - ax[1] * 0.02, 0], [C[0] + ax[0] * 0.03, C[1] + ax[1] * 0.03, 0], 0.032, DK, { n: 8 });
          // the lap timer on the wheel (a kart's only instrument): its case over the hub, the display with the revs' bar and the lap's digits, two buttons
          K.plate([W(-0.06, 0.035, 0.02), W(0.06, 0.035, 0.02), W(0.06, 0.115, 0.02), W(-0.06, 0.115, 0.02)], 0.03, [0.17, 0.17, 0.19]);
          wq(-0.046, 0.054, 0.046, 0.103, 0.036, [0.58, 0.65, 0.56]);
          wq(-0.04, 0.092, 0.018, 0.099, 0.037, [0.12, 0.15, 0.12]);
          for (let i = 0; i < 3; i++) wq(-0.036 + i * 0.026, 0.06, -0.018 + i * 0.026, 0.085, 0.037, [0.12, 0.15, 0.12]);
          wq(-0.052, 0.039, -0.034, 0.049, 0.036, [0.75, 0.13, 0.1]); wq(0.034, 0.039, 0.052, 0.049, 0.036, [0.85, 0.85, 0.82]);
        });
        // ---- the two-stroke beside the seat (right), the chain to the axle, the exhaust along the side; the radiator (left) ----
        K.part('body', () => {
          K.box(-0.21, 0.05, 0.37, 0.2, 0.13, 0.15, 0, AL);                               // the crankcase
          K.cyl([-0.19, 0.17, 0.37], [-0.16, 0.31, 0.37], 0.055, AL, { n: 6, capA: null });            // the cylinder
          K.cyl([-0.16, 0.31, 0.37], [-0.155, 0.345, 0.37], 0.06, DK, { n: 6, capA: null });           // its head
          K.box(-0.02, 0.06, 0.34, 0.15, 0.13, 0.13, 0, B);                                // the intake silencer, the carburettor
          bar([-0.1, 0.17, 0.35], [-0.06, 0.13, 0.34], 0.025, DK);
          K.face([[-0.18, 0.08, 0.3], [-0.56, 0.06, 0.3], [-0.56, 0.22, 0.3], [-0.18, 0.2, 0.3]], DK);   // the chain guard (seen from the inside of the frame: the chain on the far side)
          const path = [[-0.12, 0.26, 0.42], [-0.06, 0.23, 0.47], [-0.13, 0.21, 0.51], [-0.3, 0.22, 0.48], [-0.47, 0.25, 0.44], [-0.62, 0.27, 0.42], [-0.72, 0.28, 0.42]];
          const rad = [0.024, 0.028, 0.04, 0.055, 0.05, 0.036, 0.034], ring = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]);
          K.sweep(ring, path, [0.36, 0.33, 0.31], { scale: (i) => rad[i], capA: DK, capB: DK });   // the expansion chamber (heat-blued), the silencer
          K.deli('auspuh', () => K.exhaust(-0.79, 0.28, 0.42, 0.022, 0.08, { col: [0.6, 0.6, 0.62], n: 6 }));
          K.box(-0.08, 0.12, -0.41, 0.33, 0.27, 0.05, 0, [0.34, 0.35, 0.37]);              // the radiator: its frame and black core
          K.rect(-0.08, 0.255, -0.437, 0.29, 0.23, B, { dir: '-z' }); K.rect(-0.08, 0.255, -0.383, 0.29, 0.23, B, { dir: 'z' });
          bar([-0.08, 0.12, -0.38], [-0.08, Y, -0.3], 0.012, FR);
        });
        // ---- the engine in detail (a kart has no bonnet: the shell above stays as it is, triangle for triangle; this is the inner block,
        // drawn once a part hangs loose or is off): a water-cooled two-stroke single: the cylinder's foot and the head's studs, the plug, its
        // cap and lead to the coil, the reed block and the silencer's two inlets, the exhaust's flange and springs, the electric starter and
        // its battery on the left rail, the fuel's pulse pump and lines, the cooling circuit (the pump on the axle's belt, the two hoses
        // behind the seat, the radiator's header tank, cap and catch bottle), the chain, the engine's mount. Visoki (K.hi): the clamps, the
        // nuts, the sensors and their wires, the ignition box and its loom, the fins of the radiator's core ----
        K.inner(() => K.part('body', () => {
          const ST = [0.5, 0.51, 0.54], HOSE = [0.1, 0.2, 0.52], WIRE = [0.11, 0.11, 0.12], RED = [0.7, 0.1, 0.08], WHT = [0.88, 0.88, 0.84], CASE = [0.17, 0.17, 0.19];
          const ringN = (n) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2 * Math.PI / n), Math.sin(i * 2 * Math.PI / n)]);
          const line = (path, r, col, n) => K.sweep(ringN(n || 3), path, col, { scale: () => r });   // a hose, a cable, a wire along its path
          // the cylinder: its foot on the crankcase, the head's four studs, the water outlet behind the head, the plug, its cap, the lead down to the coil
          K.box(-0.19, 0.18, 0.37, 0.135, 0.012, 0.135, 0, ST, null, true);
          for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(-0.155 + a * 0.03, 0.34, 0.37 + b * 0.03, 0.016, 0.014, 0.016, 0, ST, null, true);
          K.cyl([-0.2, 0.33, 0.365], [-0.25, 0.345, 0.36], 0.016, ST, { n: 5, capA: null });
          K.cyl([-0.155, 0.345, 0.37], [-0.151, 0.373, 0.37], 0.011, WHT, { n: 5, capA: null });
          K.cyl([-0.151, 0.373, 0.37], [-0.146, 0.405, 0.37], 0.016, RED, { n: 5, capA: null });
          line([[-0.147, 0.4, 0.37], [-0.2, 0.42, 0.365], [-0.3, 0.36, 0.36], [-0.335, 0.16, 0.36]], 0.006, WIRE);
          K.box(-0.33, 0.1, 0.36, 0.04, 0.06, 0.05, 0, CASE);                             // the coil (behind the crankcase)
          // the exhaust: its flange on the cylinder, the two springs that hold the header on it
          K.cyl([-0.1415, 0.2707, 0.4021], [-0.12, 0.26, 0.42], 0.034, ST, { n: 6, capA: null });
          bar([-0.1316, 0.3043, 0.4103], [-0.0794, 0.2719, 0.4538], 0.004, ST); bar([-0.1645, 0.2707, 0.4297], [-0.1069, 0.2439, 0.4699], 0.004, ST);
          // the intake: the reed block between the crankcase and the carburettor, the throttle's slide (its cable: the cockpit's), the silencer's two inlets
          K.box(-0.1025, 0.105, 0.345, 0.015, 0.07, 0.08, 0, ST);
          K.cyl([-0.07, 0.19, 0.34], [-0.068, 0.225, 0.34], 0.014, ST, { n: 5, capA: null });
          for (const z of [0.31, 0.37]) K.cyl([0.055, 0.125, z], [0.085, 0.125, z], 0.02, CASE, { n: 5, capA: null, capB: [0.05, 0.05, 0.055] });
          // the fuel: the pulse pump on the right rail, beside the cockpit's fuel line (the tank's cap, the line and the breather: the cockpit's)
          K.box(0.1, 0.072, 0.3, 0.05, 0.04, 0.03, 0, AL);
          // the cooling circuit: the radiator's header tank, its cap, the catch bottle at its front and the overflow tube to it
          K.box(-0.08, 0.39, -0.41, 0.33, 0.022, 0.06, 0, AL, null, true);
          K.cyl([0.03, 0.412, -0.41], [0.03, 0.43, -0.41], 0.02, ST, { n: 6, capA: null });
          K.cyl([0.115, 0.17, -0.41], [0.115, 0.29, -0.41], 0.026, WHT, { n: 6, capA: null });
          K.cyl([0.115, 0.29, -0.41], [0.115, 0.305, -0.41], 0.012, CASE, { n: 4, capA: null });
          line([[0.05, 0.418, -0.41], [0.115, 0.4, -0.41], [0.115, 0.305, -0.41]], 0.005, WHT);
          // (the pump on its bracket at the left rail, driven off the axle by a belt)
          K.cyl([-0.4, 0.115, -0.36], [-0.4, 0.115, -0.31], 0.034, AL, { n: 6 });
          K.box(-0.4, 0.07, -0.33, 0.03, 0.02, 0.05, 0, FR, null, true);
          K.cyl([-0.4, 0.115, -0.31], [-0.4, 0.115, -0.296], 0.018, CASE, { n: 6, capA: null });
          K.cyl([-0.52, 0.14, -0.31], [-0.52, 0.14, -0.296], 0.032, CASE, { n: 6 });
          bar([-0.4, 0.133, -0.303], [-0.52, 0.172, -0.303], 0.004, B); bar([-0.4, 0.097, -0.303], [-0.52, 0.108, -0.303], 0.004, B);
          // (the hoses: the radiator's foot to the pump; the pump behind the seat to the cylinder; the head behind the seat to the radiator's top)
          const hLow = [[-0.245, 0.15, -0.41], [-0.31, 0.14, -0.415], [-0.375, 0.125, -0.405], [-0.4, 0.115, -0.362]];
          const hIn = [[-0.4, 0.149, -0.335], [-0.49, 0.205, -0.31], [-0.62, 0.2, -0.25], [-0.62, 0.2, 0.22], [-0.5, 0.2, 0.262], [-0.32, 0.22, 0.27], [-0.215, 0.235, 0.338]];
          const hOut = [[-0.25, 0.345, 0.36], [-0.34, 0.33, 0.275], [-0.5, 0.27, 0.262], [-0.62, 0.24, 0.22], [-0.62, 0.24, -0.25], [-0.5, 0.3, -0.36], [-0.35, 0.36, -0.41], [-0.245, 0.36, -0.41]];
          for (const h of [hLow, hIn, hOut]) line(h, 0.013, HOSE, 4);
          // the electrics: the battery strapped on the left rail, its terminals, the starter on the crankcase behind the cylinder, the cable
          // to it along the cross tube, the earth to the frame
          K.box(0.1, 0.072, -0.325, 0.11, 0.08, 0.06, 0, CASE, [0.24, 0.24, 0.27]);
          K.box(0.1, 0.072, -0.325, 0.02, 0.084, 0.064, 0, [0.3, 0.32, 0.36], null, true);
          K.box(0.07, 0.152, -0.325, 0.018, 0.014, 0.018, 0, RED, null, true); K.box(0.13, 0.152, -0.325, 0.018, 0.014, 0.018, 0, ST, null, true);
          K.cyl([-0.285, 0.208, 0.32], [-0.285, 0.208, 0.415], 0.027, [0.22, 0.22, 0.24], { n: 6, capA: ST, capB: ST });
          line([[0.07, 0.166, -0.325], [0.07, 0.1, -0.28], [0.185, 0.085, -0.26], [0.185, 0.085, 0.26], [-0.1, 0.085, 0.262], [-0.26, 0.17, 0.268], [-0.285, 0.208, 0.318]], 0.005, RED);
          bar([0.13, 0.166, -0.325], [0.17, 0.075, -0.3], 0.005, WIRE);
          // the engine's mount under the crankcase, the chain's two runs to the axle's sprocket
          K.box(-0.21, 0.034, 0.37, 0.23, 0.016, 0.17, 0, ST);
          K.bar([-0.31, 0.166, 0.309], [-0.52, 0.21, 0.309], 0.007, [0.32, 0.32, 0.34], { n: 4 }); K.bar([-0.31, 0.08, 0.309], [-0.52, 0.07, 0.309], 0.007, [0.32, 0.32, 0.34], { n: 4 });
          if (K.hi) {
            const clamp = (p, q) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], k = 0.014 / (Math.hypot(d[0], d[1], d[2]) || 1);   // a hose clamp at p (towards q)
              K.bar([p[0] + d[0] * k * 0.5, p[1] + d[1] * k * 0.5, p[2] + d[2] * k * 0.5], [p[0] + d[0] * k * 1.5, p[1] + d[1] * k * 1.5, p[2] + d[2] * k * 1.5], 0.016, AL, { n: 5 }); };
            for (const h of [hLow, hIn, hOut]) { clamp(h[0], h[1]); clamp(h[h.length - 1], h[h.length - 2]); }
            for (const z of [-0.1, 0.1]) K.box(-0.62, 0.183, z, 0.032, 0.074, 0.008, 0, WIRE);   // (the two hoses tied together behind the seat)
            for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(-0.19 + a * 0.054, 0.192, 0.37 + b * 0.054, 0.014, 0.01, 0.014, 0, AL, null, true);   // the cylinder's base nuts
            for (const x of [-0.28, -0.14]) K.box(x, 0.02, 0.3, 0.03, 0.02, 0.05, 0, FR);   // the mount's clamps under the rail
            K.cyl([-0.0833, 0.2757, 0.4517], [-0.0764, 0.2991, 0.4574], 0.006, AL, { n: 4, capA: null });   // the exhaust's temperature probe, the head's water sensor: their wires to the front panel
            K.cyl([-0.225, 0.34, 0.362], [-0.225, 0.362, 0.362], 0.006, AL, { n: 4, capA: null });
            line([[-0.0764, 0.2991, 0.4574], [-0.02, 0.272, 0.305], [0.2, 0.115, 0.268], [0.44, 0.2, 0.05]], 0.004, WIRE);
            bar([-0.225, 0.362, 0.362], [-0.02, 0.272, 0.305], 0.004, WIRE);
            line([[-0.12, 0.1, 0.29], [-0.05, 0.09, 0.265], [0.075, 0.09, 0.288]], 0.005, WIRE);   // the pump's pulse line from the crankcase
            K.box(-0.02, 0.072, -0.32, 0.07, 0.035, 0.045, 0, CASE, [0.24, 0.24, 0.27]);     // the ignition box behind the battery, its loom behind the seat to the coil
            line([[-0.055, 0.09, -0.32], [-0.38, 0.09, -0.275], [-0.62, 0.165, -0.25], [-0.62, 0.165, 0.22], [-0.45, 0.24, 0.27], [-0.36, 0.24, 0.34], [-0.335, 0.16, 0.35]], 0.004, WIRE);
            for (const y of [0.19, 0.255, 0.32]) { K.rect(-0.08, y, -0.439, 0.29, 0.006, [0.3, 0.31, 0.33], { dir: '-z' }); K.rect(-0.08, y, -0.381, 0.29, 0.006, [0.3, 0.31, 0.33], { dir: 'z' }); }   // the core's fins
          }
        }));
        // ---- the underbody (the garage's view from below; the inner block again, the shell above triangle for triangle as it was): a kart
        // has no floor pan, springs, anti-roll bars or differential: what is under it is the floor tray's underside on its tabs, the nylon
        // sliders under the rails, the steering's linkage (the column's foot bracket, its plate, the two tie rods to the stub axles' arms),
        // the brake (the rod from the left pedal to the master cylinder beside the seat, its reservoir, the line to the rear caliper), the
        // seat's posts and stays, the live axle's two bearing cassettes with the disc's and the sprocket's carriers, the exhaust's cradle
        // with its two springs and the silencer's hanger on its rubber. Visoki (K.hi): the bolts' heads and washers, the rod ends, the
        // axle's locking collars, the master cylinder's bracket ----
        K.inner(() => K.part('body', () => {
          const ST = [0.5, 0.51, 0.54], NY = [0.13, 0.13, 0.14], TRAY = [0.23, 0.23, 0.25], RIB = [0.3, 0.3, 0.33], WHT = [0.88, 0.88, 0.84], LINE = [0.42, 0.43, 0.46];
          const head = (x, y, z, r, col) => K.face([0, 1, 2, 3, 4, 5].map(i => [x + r * Math.cos(i * Math.PI / 3), y, z + r * Math.sin(i * Math.PI / 3)]), col || ST);   // a bolt's head, a washer: a hexagon facing down
          // the floor tray's underside, its two pressed ribs, the tabs it is bolted to (four on the rails, two on the front cross tube), the pedals' pivot bolts
          K.rect(0.27, 0.047, 0, 0.78, 0.48, TRAY, { dir: '-y' });
          for (const s of [-1, 1]) {
            K.rect(0.27, 0.0455, s * 0.11, 0.66, 0.035, RIB, { dir: '-y' });
            for (const x of [0.12, -0.08]) { K.rect(x, 0.044, s * 0.262, 0.04, 0.07, FR, { dir: '-y' }); head(x, 0.042, s * 0.252, 0.008); }
            K.rect(0.68, 0.044, s * 0.12, 0.07, 0.04, FR, { dir: '-y' }); head(0.672, 0.042, s * 0.12, 0.008);
            head(0.585, 0.045, s * 0.09, 0.007);
            K.box(0.04, 0.028, s * 0.3, 0.2, 0.012, 0.036, 0, NY);                          // the slider under the rail (nylon: it takes the kerbs)
            // the steering: the stub axle's arm (the tie rod to it and the seat's stays: the cockpit's)
            bar([0.53, 0.09, s * 0.431], [0.47, 0.09, s * 0.39], 0.008, ST);
            K.cyl([-0.52, 0.14, s * 0.385], [-0.52, 0.14, s * 0.415], 0.04, AL, { n: 6 });   // the axle's bearing cassette
          }
          K.box(0.462, 0.05, 0, 0.03, 0.026, 0.05, 0, FR);                                 // the column's foot bracket on the tray, the plate the tie rods hang on
          K.box(0.462, 0.076, 0, 0.03, 0.008, 0.07, 0, ST);
          // the brake: the line from the master cylinder (the cockpit's, by the left rail, with its rod) to the rear caliper
          K.sweep([[1, 0], [-0.5, 0.866], [-0.5, -0.866]], [[-0.41, 0.075, -0.265], [-0.47, 0.075, -0.255], [-0.52, 0.2, -0.232]], LINE, { scale: () => 0.005 });
          // the axle: the disc's carrier, the sprocket's carrier (both inside of their plates)
          K.cyl([-0.52, 0.14, -0.2], [-0.52, 0.14, -0.17], 0.032, ST, { n: 6, capA: null });
          K.cyl([-0.52, 0.14, 0.27], [-0.52, 0.14, 0.3], 0.034, ST, { n: 6, capB: null });
          // the exhaust: the cradle under the chamber on its post from the right rail, the two springs over it; the silencer's hanger and its rubber
          bar([-0.46, Y, 0.36], [-0.47, 0.19, 0.44], 0.008);
          K.box(-0.47, 0.19, 0.44, 0.05, 0.008, 0.07, 0, ST);
          bar([-0.47, 0.196, 0.4], [-0.47, 0.29, 0.415], 0.003, ST); bar([-0.47, 0.196, 0.48], [-0.47, 0.29, 0.465], 0.003, ST);
          bar([-0.63, Y, 0.3], [-0.66, 0.232, 0.4], 0.007);
          K.box(-0.66, 0.225, 0.405, 0.03, 0.02, 0.03, 0, B);
          if (K.hi) {
            for (const s of [-1, 1]) {
              head(0.53, 0.037, s * 0.42, 0.012);                                           // the kingpin's bolt
              bar([0.47, 0.081, s * 0.39], [0.47, 0.099, s * 0.39], 0.009, ST);                // the tie rod's end on the arm
              for (const x of [-0.03, 0.11]) head(x, 0.0265, s * 0.3, 0.007);               // the slider's bolts
              for (const [x, y] of [[-0.2, 0.1133], [-0.28, 0.1107]]) head(x, y, s * 0.12, 0.014, AL);   // the seat's bolts: their wide washers against the pan's underside
              head(0.36, 0.045, s * 0.07, 0.007);                                           // the tank's strap
              K.cyl([-0.52, 0.14, s * 0.355], [-0.52, 0.14, s * 0.375], 0.028, ST, { n: 6 });   // the axle's locking collar beside the bearing
              for (const x of [-0.28, -0.14]) head(x, 0.0185, 0.3 + s * 0.02, 0.005);       // the engine mount's clamps: their bolts
            }
            head(0.462, 0.045, 0, 0.008);                                                   // the column's bracket through the tray
            K.box(-0.37, 0.054, -0.268, 0.06, 0.011, 0.03, 0, FR);                           // the master cylinder's bracket on the left rail
          }
        }));
        // ---- the driver in the seat, leaning back with it: helmet, suit, gloves on the wheel, boots on the pedals ----
        K.driver(-0.42, 0.86, 0, { r: 0.13, lean: 0.38, suit: K.shade(P, 0.45), band: S, hands: [0.1, 0.5, 0.155], knee: [0.1, 0.36, 0.17], feet: [0.53, 0.12, 0.12] });   // (the suit a darker shade of the kart's colour: he stands out from it; the toes at the pedals' loops)
        // ---- the front fairing (the nose cone over the front bumper) and its front panel: 'nose' ----
        K.part('nose', () => {
          const rings = [[0.6, 0.36, 0.065, 0.26], [0.72, 0.46, 0.05, 0.22], [0.84, 0.5, 0.045, 0.18], [0.91, 0.48, 0.05, 0.12], [0.935, 0.42, 0.07, 0.09]]   // (0.6..0.84: one slope, the number on it)
            .map(([x, W, lo, hi]) => [[x, lo, -W], [x, lo + (hi - lo) * 0.6, -W], [x, hi - 0.012, -W * 0.6], [x, hi, 0], [x, hi - 0.012, W * 0.6], [x, lo + (hi - lo) * 0.6, W], [x, lo, W], [x, lo, 0]]);
          K.skin(rings, (k, e) => e === 2 || e === 3 ? P : e === 6 || e === 7 ? DK : K.shade(P, 0.78), DK, K.shade(P, 0.78));
          for (const sd of [-1, 1]) { const q = [[0.86, 0.167, 0], [0.86, 0.159, sd * 0.2], [0.875, 0.146, sd * 0.2], [0.875, 0.154, 0]]; K.face(sd > 0 ? q : q.reverse(), S); }   // (a stripe across the slope in front of the number, 4 mm over it: two halves on the crown, facing up)
          K.plate([[0.47, 0.14, -0.15], [0.47, 0.14, 0.15], [0.47, 0.4, 0.13], [0.47, 0.4, -0.13]], 0.012, P);   // the front panel (upright, on the column)
          K.number(0.481, 0.27, 0, 0.2, { dir: 'x', bg: [0.96, 0.84, 0.12] });              // (its number: yellow, as karts have, filling it)
          bar([0.45, 0.14, -0.12], [0.62, 0.1, -0.2], 0.008, DK); bar([0.45, 0.14, 0.12], [0.62, 0.1, 0.2], 0.008, DK);   // its brackets
        }, { hinge: [[0.62, 0.08, -0.4], [0.62, 0.08, 0.4]] });
        // ---- the side pods between the wheels: 'podL' / 'podR' ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'podL' : 'podR', () => {
          const rings = [[0.375, 0.45, 0.6, 0.055, 0.115], [0.3, 0.41, 0.665, 0.045, 0.19], [-0.26, 0.41, 0.665, 0.045, 0.19], [-0.355, 0.45, 0.62, 0.055, 0.125]]
            .map(([x, zi, zo, lo, hi]) => [[x, lo, s * zi], [x, lo, s * zo], [x, lo + 0.07, s * (zo + 0.004)], [x, hi, s * (zo - 0.035)], [x, hi - 0.01, s * (zi + 0.07)], [x, hi - 0.05, s * zi]]);
          K.skin(rings, (k, e) => e === 3 || e === 4 ? P : e === 0 ? DK : K.shade(P, 0.78), K.shade(P, 0.78), K.shade(P, 0.78));
          const st = [[0.26, 0.192, s * 0.6], [-0.22, 0.192, s * 0.6], [-0.22, 0.192, s * 0.56], [0.26, 0.192, s * 0.56]]; K.face(s < 0 ? st : st.reverse(), S);   // a stripe along its top (facing up)
          K.number(0.0, 0.11, s * 0.673, 0.11, { dir: s < 0 ? '-z' : 'z' });               // the number on its side
        });
        // ---- the plastic rear bumper across the wheels, on its tubes: 'bumperR' ----
        K.part('bumperR', () => {
          for (const s of [-1, 1]) bar([-0.63, Y, s * 0.3], [-0.84, 0.09, s * 0.3]);
          bar([-0.84, 0.09, -0.6], [-0.84, 0.09, 0.6]);
          const rings = [-0.675, -0.6, 0.6, 0.675].map((z, i) => { const t = i === 0 || i === 3 ? 0.8 : 1;
            return [[-0.69, 0.05, z], [-0.92, 0.05, z], [-0.925, 0.05 + 0.08 * t, z], [-0.88, 0.05 + 0.15 * t, z], [-0.72, 0.05 + 0.17 * t, z], [-0.69, 0.05 + 0.11 * t, z]]; });
          K.skin(rings, (k, e) => e === 3 || e === 4 ? P : e === 0 ? DK : K.shade(P, 0.78), K.shade(P, 0.78), K.shade(P, 0.78));
        }, { hinge: [[-0.7, 0.1, -0.6], [-0.7, 0.1, 0.6]] });
        // ---- Visoki (look.hi): the cockpit's small details ----
        if (K.hi) K.part('body', () => {
          const LED = [[0.2, 0.8, 0.25], [0.2, 0.8, 0.25], [0.95, 0.8, 0.15], [0.95, 0.8, 0.15], [0.9, 0.15, 0.1]];
          for (let i = 0; i < 5; i++) wq(-0.046 + i * 0.02, 0.106, -0.034 + i * 0.02, 0.112, 0.036, LED[i]);   // the timer's shift lights, its middle buttons
          wq(-0.02, 0.039, -0.004, 0.049, 0.036, [0.32, 0.32, 0.35]); wq(0.004, 0.039, 0.02, 0.049, 0.036, [0.32, 0.32, 0.35]);
          for (const [u, v] of [[0.019, 0], [-0.019, 0], [0, -0.019]]) wq(u - 0.005, v - 0.005, u + 0.005, v + 0.005, 0.0212, AL);   // the hub's three bolts
          wq(0.06, -0.005, 0.115, 0.005, 0.004, DK); wq(-0.115, -0.005, -0.06, 0.005, 0.004, DK); wq(-0.005, -0.115, 0.005, -0.06, 0.004, DK);   // the spokes' slots
          const mk = [86, 94].map(d => { const a = d * Math.PI / 180, cu = Math.cos(a), sv = Math.sin(a), t = 0.0165;                // the rim's mark at twelve o'clock
            return [W((rr + t) * cu, (rr + t) * sv, 0), W(rr * cu, rr * sv, t), W((rr - t) * cu, (rr - t) * sv, 0), W(rr * cu, rr * sv, -t)]; });
          K.skin(mk, [0.95, 0.8, 0.12]);
          K.box(0.405, 0.085, 0, 0.03, 0.012, 0.07, 0, DK);                                // the column's arm at its foot, the tie rods' ends
          for (const s of [-1, 1]) {
            const z = s * 0.12;
            K.box(0.47, 0.09, s * 0.41, 0.022, 0.02, 0.022, 0, DK, null, true);
            bar([0.588, 0.13, z - 0.052], [0.588, 0.13, z + 0.052], 0.007, AL);            // the pedal's foot bar, its return spring
            bar([0.581, 0.085, z + s * 0.062], [0.5, 0.058, z + s * 0.062], 0.004, [0.78, 0.78, 0.8]);
            for (const x of [0.56, 0.24, -0.08]) K.rect(x, 0.0515, s * 0.215, 0.016, 0.016, [0.82, 0.82, 0.84], { dir: 'y' });   // the floor tray's bolts
            // the seat: the rib pad on its side's lining, the stays' washers on the shell, the trim on the back's top edge
            both(s > 0 ? [wall(3, s, 0.92), wall(3, s, 0.3), wall(4, s, 0.3), wall(4, s, 0.92)] : [wall(3, s, 0.3), wall(3, s, 0.92), wall(4, s, 0.92), wall(4, s, 0.3)], [0.33, 0.33, 0.36], SEAT);
            K.rect(-0.41, 0.43, s * 0.2045, 0.032, 0.032, AL, { dir: s > 0 ? 'z' : '-z' }); K.rect(-0.15, 0.22, s * 0.2065, 0.032, 0.032, AL, { dir: s > 0 ? 'z' : '-z' });
            bar(wall(5, s, 0), wall(5, s, 1), 0.006, [0.27, 0.27, 0.3]); bar(wall(5, s, 1), wall(4, s, 1), 0.006, [0.27, 0.27, 0.3]);
          }
          bar(wall(5, -1, 0), wall(5, 1, 0), 0.006, [0.27, 0.27, 0.3]);
          K.cyl([-0.37, 0.1, -0.265], [-0.37, 0.13, -0.265], 0.014, [0.86, 0.86, 0.8], { n: 6, capA: null });   // the brake's reservoir, its hose to the caliper
          bar([-0.41, 0.085, -0.265], [-0.5, 0.21, -0.215], 0.004, DK);
          bar([0.3, 0.173, -0.05], [0.24, 0.2, -0.09], 0.004, HOSE2); bar([0.24, 0.2, -0.09], [0.225, 0.08, -0.115], 0.004, HOSE2);   // the tank's breather
        });
        K.part('bumperR', () => K.deli('krilo', () => {}));   // (the garage's wing on the rear bumper: none stock)
        for (const id of ['celjusti', 'dim_gum', 'stabilizatorji']) K.deli(id, () => {});   // (the garage's calipers, the tyre smoke: none stock)
      },
    },
  });
})();
