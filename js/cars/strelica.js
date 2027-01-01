/* Vehicle 'strelica' — STRELICA 61: an early-1960s cigar-shaped Formula car, mid-engined. Signature features: 1) a slim cigar body with
   an oval nose intake, 2) exposed wheels on wishbones, 3) exhaust stacks curling up behind the engine, 4) a wrap-around aero screen and
   the driver in view, 5) small mirrors on the cockpit sides. L 3.60 W 1.50 H 0.95, wheelbase 2.30, overhangs F 0.55 R 0.75 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'strelica', name: 'STRELICA 61', cat: 'dirkalni', ord: 4, drive: 'MR',
    desc: 'Cigarast dirkalnik formule iz zgodnjih 60-ih: odprta kolesa in izpušne cevi.',
    phys: { mass: 460, a: 1.25, b: 1.05, kI: 0.95, kw: 140, redline: 8500, idle: 1500, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 4.98, rw: 0.33, cDrag: 0.62, len: 3.6, wid: 1.5, steerMax: 0.52,
      tracK: 1.1, brakeK: 1.05, spinK: 0.3, loose: 0.85, dmgK: 1.2 },
    arc: { amax: 1.62, kv: 2.4, rmin: 5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.16, pwr: 0.07, out: 1.05, turn: 1.15, w: 1.02, tv: 0.85 },   // (the MR layer: quick turn-in, lift rotation; its own liftP, pwr, out, turn, tv)
    stats: { power: 4, grip: 5, weight: 10, drift: 8 },
    price: 70000, pk: 'ta1', field: ['strelica'],
    // (its three panes (core.js PANE): the wrap-around screen's middle piece and its two side pieces; no other glass on the car; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.25, lz: 0, k: 'W' }, { id: 'SL', g: 2, lx: 0.2, lz: -0.25, k: 'QL' }, { id: 'SR', g: 3, lx: 0.2, lz: 0.25, k: 'QR' }],
    snd: { kind: 'v8hi', hz: 1.4, loud: 1.2 },
    expect: { t100: [3.03, 3.55], vmax: [217, 230], latG: [2.07, 2.17], d100: [21.4, 23.7] },
    partNames: { nose: 'nose cone', cover: 'engine cover' },
    parts: { set: 'none', ht: 0.95, y0: 0.12,
      extra: {
        nose: { z: 0, th: 0.5, m: 5, r: 0.35, h: 0.25, lx: 0.92, lz: 0, f: 0.35 },
        cover: { z: 1, th: 0.7, m: 6, rW: 0.3, h: 0.06, lx: -0.6, lz: 0, f: 0.5 },
        mirrorL: { lx: 0.19, lz: -0.47, f: 0.52 },
        mirrorR: { lx: 0.19, lz: 0.47, f: 0.52 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the engine cover behind the exhaust stacks, in the cover (it goes
    // with it); the rims (no head lamps). 22 of the 38 (docs/deli.md, Dirkalni): no lamps, indicators or tail lamps (a 1961 Formula car:
    // none), no bumpers or sills (no aero kit, no rally lamps), open wheels (no mud flaps), no roof, doors or boot lid (the wrap-around
    // screen a hand high: tinted, but no sun strip), no bonnet in front (the nose cone a skin of its own; the garage's
    // cover top on the engine cover behind: hauba), no aerial, its filler on the scuttle (no cap on a side), its exhaust the eight stacks up behind the engine
    // (the tail a cigar 12 cm wide: no drum or tips under it), no air filter (the V8's trumpets open, the bay full to the cover)
    mounts: {
      krilo: { x: -1.48, w: 0.2, part: 'cover', front: -1.05 },   // (front: the prototype wing's fin behind the garage's engine cover's scoop)
      hauba: { x0: -1.34, x1: -0.38, w: 0.17, rel: true, cells: 3, bulge: 0.5, part: 'cover', knees: [-1.0, -0.62], ribs: [[-1.36, 0.0684], [-1.0, 0.08436], [-0.62, 0.09234], [-0.34, 0.09576]], sx: -0.72, slen: 0.2 },   // (the lift-off engine cover's top, from behind the roll hoop to the tail)
      platisca: {},
      // (sklop 2 · spredaj) the grille at the back of the oval intake (in the nose cone's part: the two slats the stock one's)
      maska: { x: 1.722, y0: 0.3325, lean: 0, yc: 0.3325, w: 0.15, h: 0.115, part: 'nose' },
      // (sklop 2 · bok) the mirrors on their stalks on the cockpit's sides; the brakes and the nuts on the wire wheels (a centre lock)
      ogledala: { x: 0.33, y: 0.56, z: 0.37, w: 0.03, h: 0.05, d: 0.075, z0: 0.265 },
      zavore: { s: 1 }, matice: { k: 4, r: 0.2, lock: true },
      // (sklop 3 · barve) the stripes over the engine cover and the scuttle (not over the cockpit); the decals on the flanks (the nose's
      // and the tail's, clear of the roundels and the louvres) and on the scuttle beside the filler; the calipers
      barva: {}, luc_pod_avtom: {}, gume: {}, zatemnitev: {},   // (the tint: the wrap-around screen's panes)
      // (sklop 2 · zadaj) the tow points: on the intake's lower lip (the nose cone's) and on the tail's tip under the cover's split; no
      // arrow or sticker (tube: the tip narrower than they are, the intake open behind the front one)
      vlecne_kljuke: { f: [1.798, 0.2465, 0], r: [-1.792, 0.3, 0], partF: 'nose', partR: 'body', tube: [null, null], behindLip: true },
      crte: { z: [0.05, 0.13], x: [[-1.3, -0.38], [0.48, 1.18]], fit: true, dy: -0.36, sx: [-0.34, 1.15] },
      nalepke: { side: [[-1.4, -0.76], [0.5, 1.15]], y: [0.16, 0.36], hood: { x: [0.76, 1.12], z: [0.05, 0.15] } },
      celjusti: { r: [0.1, 0.187], a: [70, 125] },
      zamasek: { x: 0.66, y: 0.639, z: 0, r: 0.045, top: true, part: 'body' },   // (the filler on the scuttle ahead of the screen: the garage's cap lying on it, face up)
      // (sklop 3 · skriti deli) the V8's bay under the cover: the battery on the floor beside the block, the turbo high beside the heads,
      // the control box on the block's rear end; the struts at the wheels, the bars on the floor
      akumulator: { x: 1.23, y: 0.15, z: 0, back: true }, turbo: { x: -0.55, y: 0.2, z: 0.235, twin: [-0.43, 0], ic: [-0.39, 0.17, 0] }, cip: { x: -0.98, y: 0.37, z: 0 },
      vzmeti: { in: 0.38, top: 0.45 }, amortizerji: { in: 0.28, top: 0.47 }, stabilizatorji: { in: 0.3, floor: 0.12 }, dim_gum: { w: 0.175 },
    },
    // the look (KIT API v1, render.js; look units = metres): a section loft for the cigar, open over the cockpit (lined, floored, its
    // bulkheads), its upper panels behind the cockpit the engine cover ('cover'); the nose cone a skin of its own over the front bulkhead
    // (the radiator) with the oval intake recessed into it ('nose'); the driver reclined under the wrap-around screen, the roll hoop behind
    // his head; the wishbones, coil-overs and drive shafts out to the wire wheels; the V8's four exhaust stacks a side out of the cover's
    // flanks, curling up behind the engine (flared, fanned across); small chrome mirrors on stalks ('mirrorL' / 'mirrorR'). Under the
    // cover (the inner block) the V8 with its trumpets and the stacks' roots, the gearbox; behind the nose the radiator; under the floor
    // (the inner block too, for the garage's view from below) the undertray, the seat tank, the frame's lower tubes, the sump. The livery: the
    // paint, a stripe along the top from the nose to the tail and round the intake (the stripe colour), louvres in the cover, white number
    // roundels on the flanks and the start number on the cover
    look: {
      frames: { unseen: '-1790,314,40 -1790,314,-40 250,447,-129 265,471,-135 226,387,-70 238,401,-94' },   // (room for the panes' frames: tools/okvirji-sip.js)
      body: {
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.79, 0.06, 0.27, 0.32, 0.048, 0.365, 0.022, 'b', 0.03],   // the tail's tip
          [-1.6, 0.155, 0.2, 0.35, 0.12, 0.44, 0.05, 'b', 0.05],
          [-1.36, 0.235, 0.15, 0.38, 0.18, 0.51, 0.07, 'b', 0.07],
          [-1.0, 0.29, 0.12, 0.395, 0.222, 0.55, 0.082, 'b', 0.08],          // over the rear axle
          [-0.62, 0.322, 0.11, 0.4, 0.243, 0.57, 0.088, 'b', 0.08],
          [-0.34, 0.335, 0.1, 0.4, 0.252, 0.575, 0.09, 'r', 0.08],           // the cockpit's rear edge (the engine cover's front): open to the scuttle
          [0.02, 0.345, 0.1, 0.4, 0.262, 0.57, 0.09, 'r', 0.08],
          [0.4, 0.336, 0.1, 0.4, 0.252, 0.575, 0.09, 'gf', 0.08],            // the cockpit's front edge: the scuttle, the screen on it
          [0.8, 0.31, 0.1, 0.38, 0.23, 0.535, 0.08, 'b', 0.08],
          [1.22, 0.265, 0.12, 0.345, 0.195, 0.475, 0.07, 'b', 0.07]],         // the front bulkhead (the radiator): the nose cone over it
        wz: 0.09,
        eye: { x: -0.11, y: 0.8, near: 0.12, tilt: 0.06, style: 'open' },    // (in the helmet, over the screen: a round wheel and dials)
        decalX: -0.7, decalY: 0.652, decalRz: 0.068, decalS: 0.24, decalPart: 'cover',   // (the start number on the engine cover's crown)
        engine: [-0.72, 0.52], engRear: true, crush: { x0: 0, x1: 0, z: 0 },   // (the V8's top under the cover; no roof: a crushed roof bends nothing)
      },
      wheels: { style: 'wire', w: 0.135, wR: 0.175, rimK: 0.62, arch: false },
      hi: true, budget: { outer: 1480, inner: 1400 }, budgetHi: { inner: 1750 },   // (the V8's bay in full and the underside, both in the inner block with the pedals: 1325, Visoki 1749; the open cockpit in the outer one, in sight from above: 1478 on both; the outer block's 1480: izjema za ta avto po odločitvi uporabnika 23. 12. 2026; Visoki's own outer stays the default, the room for the garage's parts)
      regions: [{ part: 'cover', x: [-2, -0.34], bands: ['window', 'edge', 'crown'] }],   // (for the loft's panels and decals: every primitive is in an explicit part)
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, UND = K.shade(P, 0.55), WH = [0.95, 0.95, 0.93];
        const STEEL = [0.8, 0.77, 0.71], HOLE = K.black, ARM = [0.6, 0.61, 0.64], SHAFT = [0.3, 0.3, 0.32], SPRING = [0.86, 0.6, 0.16], WOOD = [0.45, 0.27, 0.13];
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const mid = (Q) => Q.reduce((m, p) => [m[0] + p[0] / Q.length, m[1] + p[1] / Q.length, m[2] + p[2] / Q.length], [0, 0, 0]);
        const face = (Q, col, out) => K.face(dot(crs(sub(Q[1], Q[0]), sub(Q[2], Q[0])), sub(out, mid(Q))) >= 0 ? Q : Q.slice().reverse(), col);   // (a flat convex polygon facing the point out)
        const dia = (r) => [[r, 0], [0, r], [-r, 0], [0, -r]];
        // ---- the cigar: the paint, the stripe along its crown, the chamfers under it darker; open on top over the cockpit ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => at.end ? P : kind === 'r' && e >= 3 && e <= 5 ? null : e === 0 || e === 8 ? UND : e === 4 ? S : P,
          { caps: { front: false, rear: { col: [0.16, 0.16, 0.17], cut: 0.32, low: 'body', high: 'cover' } } });
        // ---- the nose cone: a skin from the cigar's section (5 mm over it) to the oval mouth, the stripe along its top and round the mouth;
        //      the intake recessed into it (its wall facing in, dark), the grille at the back ----
        const s0 = {}; for (const k of ['w', 'yb', 'tk', 'ybelt', 'wt', 'yt', 'cr']) s0[k] = L.prop(1.19, k);
        const e5 = 0.005, top0 = s0.yt + s0.cr, cy0 = (s0.yb + top0) / 2, hh0 = (top0 - s0.yb) / 2 + e5, hw0 = s0.w + e5;
        const shape = [[0.93 * s0.w + e5, s0.yb - e5], [s0.w + e5, s0.yb + s0.tk], [s0.w + e5, s0.ybelt], [s0.wt + e5, s0.yt + e5 / 2], [0.38 * s0.wt, top0 + e5]].map(([z, y]) => [z / hw0, (y - cy0) / hh0]);
        const TH = [-72, -36, 0, 36, 72].map(a => a * Math.PI / 180);   // (the mouth: a ten-sided oval)
        const ring = (x, cy, hh, hw, t) => { const R = shape.map(([u, v], i) => [x, cy + hh * (v + (Math.sin(TH[i]) - v) * t), hw * (u + (Math.cos(TH[i]) - u) * t)]);
          return R.concat(R.slice().reverse().map(p => [p[0], p[1], -p[2]])); };
        const MY = 0.3325, NR = [ring(1.19, cy0, hh0, hw0, 0), ring(1.38, 0.3275, 0.1975, 0.245, 0.4), ring(1.56, 0.33, 0.16, 0.198, 0.75), ring(1.765, MY, 0.1125, 0.142, 1), ring(1.8, MY, 0.1045, 0.134, 1)];
        K.part('nose', () => {
          K.skin(NR, (k, e) => k === 3 || e === 4 ? S : e === 9 ? K.shade(P, 0.45) : e === 0 || e === 8 ? UND : P);
          const lip = NR[4], back = lip.map(p => [1.72, MY + (p[1] - MY) * 0.8, p[2] * 0.8]), ax = [1.76, MY, 0];
          for (let e = 0; e < 10; e++) { const e1 = (e + 1) % 10; face([lip[e], lip[e1], back[e1], back[e]], K.dark, ax); }
          face(back, B, [3, MY, 0]);
          K.deli('maska', () => { for (const y of [MY - 0.028, MY + 0.028]) K.rect(1.722, y, 0, 0.2, 0.012, [0.34, 0.34, 0.36]); });   // (the garage's grille in their place: mounts.maska)
        }, { hinge: [[1.2, 0.13, -0.25], [1.2, 0.13, 0.25]] });
        // ---- the driver, reclined, his hands on the wooden wheel; the wrap-around screen on the scuttle (one-sided panes facing out: he
        //      sees through them); the roll hoop behind his head ----
        K.driver(-0.13, 0.8, 0, { r: 0.125, lean: 0.6, suit: [0.7, 0.75, 0.82], band: P, hands: [0.27, 0.5, 0.14] });
        K.part('body', () => {
          const C = [0.27, 0.5, 0], u = [0.33, 0.944, 0], rr = 0.14, pt = (a) => [C[0] + u[0] * rr * Math.sin(a), C[1] + u[1] * rr * Math.sin(a), rr * Math.cos(a)];
          for (let i = 0; i < 10; i++) K.bar(pt(i * Math.PI / 5), pt((i + 1) * Math.PI / 5), 0.012, WOOD, { n: 3 });
          const b = [[0.47, 0], [0.455, 0.13], [0.405, 0.215], [0.29, 0.258]].map(([x, z]) => [x, L.topY(x, z) - 0.004, z]);
          const tp = [[-0.07, 0.125], [-0.068, 0.12], [-0.06, 0.1], [-0.04, 0.06]].map(([dx, dy], i) => [b[i][0] + dx, b[i][1] + dy, b[i][2]]);
          for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const q = [b[i], b[i + 1], tp[i + 1], tp[i]].map(p => [p[0], p[1], sd * p[2]]), c = mid(q); face(q, G, [2 * c[0] - 0.1, c[1], 2 * c[2]]); }
          const fy = L.topY(0.66, 0) + 0.004, oc = []; for (let i = 0; i < 8; i++) oc.push([0.66 + Math.cos(i * Math.PI / 4) * 0.045, fy, Math.sin(i * Math.PI / 4) * 0.045]);
          K.deli('zamasek', () => face(oc, CH, [0.66, 2, 0]));   // (the fuel filler on the scuttle; the garage's cap in its place: mounts.zamasek)
        });
        // ---- the cockpit (an open car's: in the outer block, in sight from above): the alloy dashboard under the scuttle (the big rev counter
        //      in the middle, two small dials a side, the ignition switch and the starter button under them), the wheel's three alloy spokes, hub and column, the seat's leather edge
        //      behind his back, his thighs under the dashboard, the gear lever at his right hand, the space frame's tubes along the sides
        //      (no belts: none on such a car) ----
        K.part('body', () => {
          const ALU = [0.5, 0.51, 0.54], DIAL = [0.04, 0.04, 0.045], LE = [0.4, 0.16, 0.09], FR = [0.42, 0.44, 0.48], TICK = [0.92, 0.92, 0.88], NEED = [0.92, 0.3, 0.1], EYE = [-3, 0.6, 0];
          const X = 0.382, half = [[0.65, 0.09], [0.566, 0.222], [0.45, 0.3]];
          face(half.map(([y, z]) => [X, y, z]).concat(half.slice().reverse().map(([y, z]) => [X, y, -z])), ALU, EYE);
          const dial = (y, z, r, n, a, ticks) => { K.discX(X - 0.004, y, z, r + 0.006, n, CH, -1); K.discX(X - 0.007, y, z, r, n, DIAL, -1);
            for (let i = 0; i < ticks; i++) { const t = -0.7 + i * (Math.PI + 1.4) / (ticks - 1), c = Math.cos(t), q = Math.sin(t);
              face([[X - 0.009, y + q * r * 0.92, z - c * r * 0.92], [X - 0.009, y + q * r * 0.64 + c * 0.004, z - c * r * 0.64 + q * 0.004], [X - 0.009, y + q * r * 0.64 - c * 0.004, z - c * r * 0.64 - q * 0.004]], TICK, EYE); }
            const c = Math.cos(a), q = Math.sin(a); face([[X - 0.011, y + q * r * 0.82, z - c * r * 0.82], [X - 0.011, y + c * 0.005, z + q * 0.005], [X - 0.011, y - c * 0.005, z - q * 0.005]], NEED, EYE); };
          dial(0.578, 0, 0.05, 10, 2.1, 5);
          for (const [y, z, a] of [[0.565, -0.105, 1.9], [0.53, -0.185, 0.8], [0.565, 0.105, 1.2], [0.53, 0.185, 2.3]]) dial(y, z, 0.027, 8, a, 0);
          const sq = (y, z, hy, hz, col, dx) => face([[X - dx, y - hy, z - hz], [X - dx, y - hy, z + hz], [X - dx, y + hy, z + hz], [X - dx, y + hy, z - hz]], col, EYE);
          sq(0.488, 0.09, 0.017, 0.013, CH, 0.004); face([[X - 0.007, 0.48, 0.084], [X - 0.007, 0.48, 0.096], [X - 0.014, 0.502, 0.09]], TICK, EYE);   // (the ignition switch: its plate, the toggle up)
          sq(0.488, -0.09, 0.011, 0.011, [0.78, 0.14, 0.1], 0.006);   // (the starter button)
          const C = [0.27, 0.5, 0], u = [0.33, 0.944], at = (a, q, d) => [C[0] + u[0] * q * Math.sin(a) + 0.944 * d, C[1] + u[1] * q * Math.sin(a) - 0.33 * d, q * Math.cos(a)];
          for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.02, 0.006), at(a, 0.135, 0), 0.008, STEEL, { n: 3 });
          K.cyl(at(0, 0, 0.012), at(0, 0, -0.008), 0.028, B, { n: 6, capA: null, capB: CH }); K.bar(at(0, 0, 0.012), at(0, 0, 0.12), 0.014, FR, { n: 5 });
          const lip = [[-0.17, 0.235], [-0.265, 0.14], [-0.285, 0], [-0.265, -0.14], [-0.17, -0.235]];   // (the seat's edge: its face to his back, its rolled top)
          for (let i = 0; i < 4; i++) { const [a, b] = [lip[i], lip[i + 1]], y = 0.585;
            face([[a[0], y, a[1]], [b[0], y, b[1]], [b[0] + 0.12, y - 0.2, b[1]], [a[0] + 0.12, y - 0.2, a[1]]], LE, [1, 0.7, 0]);
            face([[a[0], y, a[1]], [b[0], y, b[1]], [b[0] - 0.035, y - 0.012, b[1] * 1.04], [a[0] - 0.035, y - 0.012, a[1] * 1.04]], LE, [-0.2, 3, 0]); }
          K.bar([0.17, 0.3, 0.262], [0.13, 0.46, 0.25], 0.007, CH, { n: 3 }); K.cyl([0.132, 0.45, 0.25], [0.124, 0.485, 0.248], 0.017, WOOD, { n: 5, capA: null });   // (the gear lever)
          for (const sd of [-1, 1]) { K.bar([-0.33, 0.43, sd * 0.292], [X, 0.43, sd * 0.292], 0.012, FR, { n: 3 });
            K.bar([-0.2, 0.17, sd * 0.29], [0.06, 0.43, sd * 0.292], 0.01, FR, { n: 3 }); K.bar([0.06, 0.43, sd * 0.292], [X, 0.17, sd * 0.29], 0.01, FR, { n: 3 }); }
        });
        for (const sd of [-1, 1]) K.cyl([0.08, 0.255, sd * 0.1], [0.395, 0.3, sd * 0.11], 0.068, [0.7, 0.75, 0.82], { n: 8, r2: 0.058, capA: null, capB: null, part: 'body', noCrush: true, noDent: true, sub: 'driver' });   // (his thighs)
        K.part('body', () => K.sweep(dia(0.017), [[-0.37, 0.56, -0.2], [-0.374, 0.83, -0.18], [-0.38, 0.925, -0.08], [-0.38, 0.925, 0.08], [-0.374, 0.83, 0.18], [-0.37, 0.56, 0.2]], CH), { noCrush: true, noDent: true });
        // ---- the mirrors on their stalks, on the cockpit's sides ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.33, 0.56, sd * 0.37, { w: 0.03, h: 0.05, d: 0.075, col: CH, arm: CH, z0: sd * 0.265 }); });   // (the garage's: mounts.ogledala)
        // ---- the suspension: double wishbones and coil-overs at the front; at the back a lower wishbone, a top link, a radius arm, the
        //      coil-over and the drive shaft ----
        K.part('body', () => {
          const fx = K.fx, rx = K.rx, bar = (a, b, r, col, n) => K.bar(a, b, r || 0.012, col || ARM, { n: n || 3 });
          for (const sd of [-1, 1]) {
            for (const dx of [0.15, -0.15]) { bar([fx + dx, 0.43, sd * 0.2], [fx, 0.46, sd * 0.555]); bar([fx + dx * 1.1, 0.17, sd * 0.17], [fx, 0.2, sd * 0.565], 0.013); }
            bar([fx - 0.02, 0.21, sd * 0.47], [fx - 0.06, 0.47, sd * 0.25], 0.017, SPRING, 4);
            bar([rx - 0.16, 0.17, sd * 0.16], [rx, 0.19, sd * 0.565], 0.013); bar([rx + 0.16, 0.17, sd * 0.2], [rx, 0.19, sd * 0.565], 0.013);
            bar([rx + 0.02, 0.45, sd * 0.18], [rx, 0.46, sd * 0.555]); bar([rx + 0.6, 0.17, sd * 0.27], [rx + 0.02, 0.3, sd * 0.555]);
            bar([rx, 0.33, sd * 0.15], [rx, 0.33, sd * 0.58], 0.022, SHAFT, 4);
            bar([rx - 0.04, 0.21, sd * 0.47], [rx - 0.1, 0.46, sd * 0.22], 0.017, SPRING, 4);
          }
        });
        // ---- the exhausts: the V8's four stacks a side out of its flanks, back along the cover and curling up behind the engine ----
        K.part('body', () => {
          const zb = (x, y) => { const w = L.prop(x, 'w'), wt = L.prop(x, 'wt'), y0 = L.prop(x, 'ybelt'), y1 = L.prop(x, 'yt'); return w + (wt - w) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); };   // (the shell's half width at y, on its band)
          for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {   // (fanned across: four pipes from behind; flared tips. Each from 3 cm inside the shell: its root from the engine in
            // the inner block, drawn once the cover is off)
            const x0 = -0.72 - 0.08 * i, zo = 0.3 - 0.035 * i, r = [x0 - 0.12, 0.52, sd * Math.min(zo, zb(x0 - 0.12, 0.52) - 0.03)];
            K.inner(() => K.sweep(dia(0.021), [[x0, 0.43, sd * 0.19], r], STEEL));
            K.sweep(dia(0.021), [r, [x0 - 0.2, 0.56, sd * zo], [x0 - 0.28, 0.66, sd * zo], [x0 - 0.31, 0.8 - 0.015 * i, sd * zo]], STEEL, { capB: HOLE, scale: (k) => k === 3 ? 1.4 : 1 });
          }
        });
        // ---- louvres in the engine cover's flanks, behind the cockpit (decals on its band: they go with it); the number roundels ----
        for (let i = 0; i < 5; i++) { const x = -0.6 + 0.045 * i; L.decal.band([[x, 0.28], [x + 0.022, 0.28], [x + 0.022, 0.78], [x, 0.78]], [0.1, 0.1, 0.11], null, 0.004); }
        K.part('cover', () => K.deli('krilo', () => {}));   // (the garage's wing on the cover: mounts.krilo; none stock)
        K.part('cover', () => K.deli('hauba', () => {}));   // (the garage's engine cover top: mounts.hauba; none stock)
        for (const sd of [-1, 1]) {
          const x = -0.6, y = 0.31, z = sd * (L.prop(x, 'w') + 0.004), oct = []; for (let i = 0; i < 8; i++) oct.push([x + Math.cos(i * Math.PI / 4) * 0.1, y + Math.sin(i * Math.PI / 4) * 0.1, z]);
          K.part('body', () => face(oct, WH, [x, y, sd * 2]));
          K.number(x, y, z + sd * 0.002, 0.12, { dir: sd < 0 ? '-z' : 'z', bg: WH, w: 0.14, part: 'body' });
        }
        for (const id of ['vlecne_kljuke', 'crte', 'nalepke', 'celjusti']) K.deli(id, () => {});   // (the garage's tow points, stripes, decals, the body's calipers: none stock)
        // (a folded tow ring, mounts.vlecne_kljuke 9-11: its bracket, an aluminium tab down from the intake's lower lip for it to lie against)
        if (K.fitted && !K.fitted.spojler_spredaj && K.fitted.vlecne_kljuke >= 9 && K.fitted.vlecne_kljuke <= 11) K.part('nose', () => K.box(1.794, 0.16, 0, 0.008, 0.078, 0.086, 0, [0.72, 0.73, 0.75]));
        // ---- inside (seen once a part is off): the radiator behind the nose, the V8 under the cover, the gearbox ----
        { const F = {}; for (const k of ['w', 'yb', 'tk', 'ybelt', 'wt', 'yt', 'cr']) F[k] = L.prop(1.22, k);   // (the loft open at the front: its bulkhead here, inside the nose)
          const half = [[F.yb, 0.93 * F.w], [F.yb + F.tk, F.w], [F.ybelt, F.w], [F.yt, F.wt], [F.yt + F.cr, 0.38 * F.wt]];
          K.part('body', () => K.inner(() => { face(half.map(([y, z]) => [1.22, y, z]).concat(half.slice().reverse().map(([y, z]) => [1.22, y, -z])), [0.2, 0.2, 0.21], [3, 0.33, 0]);
            K.grille(1.222, 0.33, 0, 0.34, 0.24, { slats: 5, col: B, slatCol: [0.42, 0.42, 0.44] }); })); }
        // The V8 in full (quad cam, four twin-choke carburettors in the valley, a distributor at its front, dry sump): the water to the nose radiator in
        // hoses along the frame, the oil tank over the gearbox, the starter and the oil filter on the block's flanks, the tubes of the space frame around it.
        // The garage's places stay free: the control unit behind the carburettors in the valley, the turbos on the flanks ahead of the starter, the
        // intercooler ahead of the block, the battery low in the nose.
        // (bay: true: the car's own engine bay behind the cockpit; the garage lifts the engine cover over it as others' bonnet)
        K.part('body', () => {
          const EN = [0.45, 0.46, 0.48], CAM = [0.55, 0.12, 0.09];   // (the block, the cam covers in red crackle)
          const ALU = [0.66, 0.67, 0.69], BRASS = [0.72, 0.56, 0.24], RUB = [0.12, 0.12, 0.13], COP = [0.7, 0.42, 0.25], BAK = [0.33, 0.17, 0.1], FR = [0.36, 0.38, 0.41], CAN = [0.85, 0.8, 0.62];
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col, { n: n || 3 }), pipe = (pts, r, col) => K.sweep(dia(r), pts, col);
          K.box(-0.72, 0.15, 0, 0.62, 0.22, 0.34, 0, EN);
          for (const sd of [-1, 1]) { K.box(-0.72, 0.37, sd * 0.11, 0.58, 0.1, 0.13, 0, EN); K.box(-0.72, 0.47, sd * 0.11, 0.56, 0.035, 0.11, 0, CAM);
            for (let j = 0; j < 4; j++) K.cyl([-0.52 - 0.13 * j, 0.42, sd * 0.03], [-0.52 - 0.13 * j, 0.56, sd * 0.03], 0.024, CH, { n: 6, capA: null, capB: B });
            K.box(-0.84, 0.4, sd * 0.181, 0.34, 0.06, 0.012, 0, STEEL, null, true); }   // (the exhaust flange along the head: the four stacks' roots out of it)
          K.box(-0.655, 0.37, 0, 0.37, 0.05, 0.09, 0, ALU, null, true);   // (the intake manifold in the valley, the four carburettor bodies on it under the trumpets)
          for (let j = 0; j < 4; j++) K.box(-0.52 - 0.13 * j, 0.42, 0, 0.1, 0.08, 0.108, 0, ALU, null, j < 3);
          rod([-0.47, 0.507, 0], [-0.96, 0.507, 0], 0.006, BRASS); rod([-0.47, 0.532, 0], [-0.96, 0.532, 0], 0.004, CH);   // (the fuel rail, the throttle shaft over it)
          K.cyl([-0.445, 0.37, 0], [-0.445, 0.455, 0], 0.028, ALU, { n: 6, capA: null, capB: null });   // (the distributor, its cap, the two ignition conduits back along the cam covers)
          K.cyl([-0.445, 0.455, 0], [-0.445, 0.495, 0], 0.03, BAK, { n: 6, r2: 0.016, capA: null, capB: BAK });
          for (const sd of [-1, 1]) { rod([-0.445, 0.48, sd * 0.02], [-0.445, 0.513, sd * 0.075], 0.008, RUB); rod([-0.445, 0.513, sd * 0.075], [-0.98, 0.513, sd * 0.075], 0.008, RUB); }
          pipe([[-0.345, 0.38, 0.25], [-0.395, 0.4, 0.2], [-0.432, 0.42, 0.12]], 0.015, RUB);   // (the water from the nose: into the right head; on the left through the swirl pot)
          pipe([[-0.345, 0.38, -0.25], [-0.38, 0.4, -0.2], [-0.38, 0.43, -0.16]], 0.015, RUB);
          K.cyl([-0.38, 0.41, -0.13], [-0.38, 0.51, -0.13], 0.034, BRASS, { n: 6, capA: null, capB: BRASS }); pipe([[-0.41, 0.44, -0.12], [-0.432, 0.44, -0.12]], 0.014, RUB);
          K.cyl([-1.36, 0.42, -0.09], [-1.36, 0.42, 0.09], 0.05, ALU, { n: 8 });   // (the dry sump's oil tank across over the gearbox, its two lines to the block)
          for (const sd of [-1, 1]) { rod([-1.36, 0.41, sd * 0.09], [-1.2, 0.27, sd * 0.14], 0.009, COP); rod([-1.2, 0.27, sd * 0.14], [-1.03, 0.22, sd * 0.15], 0.009, COP); }
          K.cyl([-1.03, 0.26, 0], [-1.07, 0.26, 0], 0.11, EN, { n: 8, r2: 0.1, capA: null, capB: null });   // (the bellhousing)
          K.cyl([-0.96, 0.228, 0.2], [-0.79, 0.228, 0.2], 0.03, FR, { n: 6 }); K.cyl([-0.96, 0.228, -0.2], [-0.84, 0.228, -0.2], 0.03, CAN, { n: 6 });   // (the starter; the oil filter)
          rod([-0.345, 0.2, -0.275], [-1.0, 0.2, -0.24], 0.008, CH); rod([-1.0, 0.2, -0.24], [-1.42, 0.27, -0.125], 0.008, CH);   // (the gear-change rod back to the box)
          for (const sd of [-1, 1]) { const u = [[-0.345, 0.4, sd * 0.283], [-1.0, 0.395, sd * 0.245], [-1.45, 0.372, sd * 0.145]], l = [[-0.345, 0.14, sd * 0.25], [-1.0, 0.155, sd * 0.2], [-1.45, 0.21, sd * 0.13]];
            for (let i = 0; i < 2; i++) { K.bar(u[i], u[i + 1], 0.014, FR, { n: 4 }); K.bar(l[i], l[i + 1], 0.013, FR, { n: 4 }); } }   // (the space frame's longerons)
          // (in the nose: the radiator's header tank and hoses, the two fluid reservoirs beside it, the battery's rails)
          K.box(1.245, 0.455, 0, 0.04, 0.037, 0.22, 0, BRASS); K.cyl([1.245, 0.492, 0], [1.245, 0.505, 0], 0.018, CH, { n: 6, capA: null });
          for (const sd of [-1, 1]) { pipe([[1.245, 0.47, sd * 0.11], [1.245, 0.45, sd * 0.16], [1.224, 0.43, sd * 0.17]], 0.014, RUB); rod([1.222, 0.146, sd * 0.04], [1.38, 0.146, sd * 0.04], 0.005, FR); }
          pipe([[1.24, 0.21, 0.15], [1.25, 0.165, 0.15], [1.224, 0.15, 0.15]], 0.013, RUB);
          for (const x of [1.243, 1.288]) K.cyl([x, 0.3, -0.205], [x, 0.36, -0.205], 0.019, CAN, { n: 6, capA: null, capB: B });
          if (K.hi) {   // (Visoki: the small parts)
            for (const sd of [-1, 1]) {
              for (let j = 0; j < 4; j++) { const x = -0.52 - 0.13 * j; rod([x, 0.515, sd * 0.075], [x, 0.526, sd * 0.11], 0.004, RUB); rod([x, 0.505, sd * 0.11], [x, 0.53, sd * 0.11], 0.008, BAK); }   // (the plug leads and caps)
              K.cyl([-0.965, 0.505, sd * 0.125], [-0.965, 0.52, sd * 0.125], 0.018, CH, { n: 5, capA: null });   // (the oil filler on each cam cover)
              rod([-0.72, 0.2, sd * 0.17], [-0.72, 0.153, sd * 0.222], 0.01, FR); rod([-0.43, 0.2, sd * 0.17], [-0.43, 0.146, sd * 0.247], 0.01, FR);   // (the engine mounts down to the frame)
              K.bar([-1.0, 0.155, sd * 0.2], [-1.0, 0.395, sd * 0.245], 0.012, FR, { n: 4 }); K.bar([-1.0, 0.395, sd * 0.245], [-1.45, 0.21, sd * 0.13], 0.011, FR, { n: 4 });   // (the frame's upright and diagonal,
              K.bar([-1.0, 0.395, sd * 0.245], [-1.15, 0.46, sd * 0.185], 0.012, FR, { n: 4 }); }   // the leg up to the coil-over's top)
            K.bar([-1.15, 0.46, -0.185], [-1.15, 0.46, 0.185], 0.012, FR, { n: 4 }); K.bar([-1.45, 0.372, -0.145], [-1.45, 0.372, 0.145], 0.012, FR, { n: 4 });   // (the one behind the seat: with the underside's tubes)
            K.cyl([-1.49, 0.28, 0], [-1.515, 0.28, 0], 0.07, ALU, { n: 6, r2: 0.06, capA: null });   // (the gearbox's end cover)
            K.cyl([-1.14, 0.29, -0.145], [-1.14, 0.36, -0.145], 0.024, BRASS, { n: 6, capA: null });   // (the fuel pump on the box, its line to the rail)
            rod([-1.14, 0.36, -0.145], [-1.03, 0.5, -0.06], 0.005, COP); rod([-1.03, 0.5, -0.06], [-0.96, 0.507, 0], 0.005, COP);
          }
          K.box(-1.28, 0.16, 0, 0.42, 0.2, 0.24, 0, [0.42, 0.43, 0.45]);   // (the gearbox)
        }, { inner: true, bay: true });
        // ---- the underside (the garage's view from below), all of it under the loft's floor and above the sills' lower edge, in the
        //      inner block: the riveted alloy undertray from the front cross-member to the seat's bulkhead, the seat tank's belly in its
        //      cut-out on two straps; behind the bulkhead the bay open: the frame's lower tubes and cross tubes, the dry sump, the bell
        //      housing's cover and the final drive's under the gearbox, the fuel line back to the pump, the brake pipes (a tee under the
        //      pedals, one pipe back along the frame) and their hoses out along the lower wishbones. As on such a car: no exhaust under it
        //      (the eight stacks go up behind the engine) and no guard under the sump; the front bay left open for the garage's anti-roll
        //      bar (x 1.13), the parts round the rear one (x -0.93) below it and between its clamps ----
        K.part('body', () => K.inner(() => {
          const PAN = [0.63, 0.64, 0.67], TANK = [0.52, 0.53, 0.56], CAST = [0.5, 0.51, 0.53], ALU = [0.66, 0.67, 0.69], FR = [0.36, 0.38, 0.41], COP = [0.7, 0.42, 0.25], BRASS = [0.72, 0.56, 0.24];
          const fx = K.fx, rx = K.rx, yb = (x) => L.prop(x, 'yb'), fw = (x) => L.prop(x, 'w') * 0.93 - 0.008, down = (Q, col) => face(Q, col, [mid(Q)[0], -5, 0]);
          const strip = (xa, za, xb, zb, dy, col) => down([[xa, yb(xa) + dy, za[0]], [xa, yb(xa) + dy, za[1]], [xb, yb(xb) + dy, zb[1]], [xb, yb(xb) + dy, zb[0]]], col);   // (a panel under the floor, dy over the sill's edge)
          const line = (pts, col, r) => K.sweep([[r || 0.0045, 0], [-(r || 0.0045) / 2, (r || 0.0045) * 0.87], [-(r || 0.0045) / 2, -(r || 0.0045) * 0.87]], pts, col);
          const plug = (x, y, z) => K.cyl([x, y, z], [x, y - 0.003, z], 0.011, STEEL, { n: 5, capA: null });
          const XS = [1.072, 0.8, 0.4, 0.02, -0.05], ry = (x) => yb(x) + 0.011, py = (x) => yb(x) + (x > -0.34 ? 0.016 : 0.012);
          for (let i = 0; i < 4; i++) strip(XS[i], [-fw(XS[i]), fw(XS[i])], XS[i + 1], [-fw(XS[i + 1]), fw(XS[i + 1])], 0.02, PAN);   // (the undertray)
          for (const sd of [-1, 1]) strip(-0.05, [sd * 0.225, sd * fw(-0.05)], -0.34, [sd * 0.225, sd * fw(-0.34)], 0.02, PAN);
          K.bar([1.072, yb(1.072) + 0.012, -0.21], [1.072, yb(1.072) + 0.012, 0.21], 0.01, FR);   // (the front cross-member at its leading edge)
          K.box(-0.195, yb(-0.195) + 0.004, 0, 0.27, 0.024, 0.44, 0, TANK);   // (the seat tank's belly)
          for (const x of [-0.11, -0.28]) strip(x - 0.012, [-0.225, 0.225], x + 0.012, [-0.225, 0.225], 0.0025, FR);   // (its straps)
          for (const sd of [-1, 1]) K.sweep(dia(0.009), [[-0.345, ry(-0.345), sd * 0.25], [-0.62, ry(-0.62), sd * 0.229], [-1.0, ry(-1.0), sd * 0.2], [-1.36, ry(-1.36), sd * 0.145]], FR);   // (the frame's lower tubes)
          K.bar([-0.345, ry(-0.345), -0.25], [-0.345, ry(-0.345), 0.25], 0.009, FR, { n: 4 }); K.bar([-1.21, ry(-1.21), -0.168], [-1.21, ry(-1.21), 0.168], 0.009, FR, { n: 4 });   // (its cross tubes: behind the seat, under the gearbox)
          K.box(-0.67, 0.119, 0, 0.44, 0.031, 0.24, 0, CAST); plug(-0.6, 0.119, 0.07);   // (the dry sump, its drain plug)
          K.box(-1.05, 0.129, 0, 0.07, 0.03, 0.17, 0, CAST);   // (the bell housing's lower cover)
          K.box(-1.145, 0.14, 0, 0.09, 0.024, 0.2, 0, CAST);   // (the final drive's cover under the gearbox's nose)
          line([[-0.33, 0.118, -0.134], [-0.9, 0.126, -0.134], [-0.97, 0.127, -0.134], [-1.06, 0.165, -0.138]], BRASS);   // (the fuel line: from the tank along the sump, up to the pump)
          K.box(1.04, py(1.04) - 0.006, 0, 0.022, 0.012, 0.022, 0, BRASS); line([[1.04, py(1.04), -0.19], [1.04, py(1.04), 0.19]], COP);   // (the brake pipes: the tee under the pedals, across)
          line([[1.04, py(1.04), 0.19], [0.8, py(0.8), 0.24], [-0.339, py(-0.339), 0.24], [-0.4, py(-0.4), 0.262], [-0.62, py(-0.62), 0.245], [-1.0, py(-1.0), 0.216], [-1.224, py(-1.224), 0.185]], COP);   // (back under the tray and along the frame)
          line([[-1.224, py(-1.224), 0.185], [-1.224, py(-1.224), -0.185]], COP);
          for (const [z, w, h] of [[-0.085, 0.026, 0.19], [0, 0.026, 0.19], [0.085, 0.016, 0.21]]) { const y0 = yb(0.9) + 0.034, T = [0.95, y0 + h, z];   // (the pedals over the hatch, hinged at the floor: clutch, brake, the narrow throttle)
            K.bar([0.9, y0, z], T, 0.006, STEEL, { n: 3 });
            const Q = [[T[0] - 0.014, T[1] - 0.045, z - w], [T[0] - 0.014, T[1] - 0.045, z + w], [T[0] + 0.004, T[1] + 0.012, z + w], [T[0] + 0.004, T[1] + 0.012, z - w]];
            face(Q, ALU, [-0.9, 0.3, z]); face(Q.map(p => [p[0] + 0.003, p[1], p[2]]), FR, [3, 0.3, z]); }
          for (const sd of [-1, 1]) {   // (the hoses out under the lower wishbones' rear legs)
            line([[1.04, py(1.04), sd * 0.19], [fx - 0.167, 0.161, sd * 0.2], [fx - 0.022, 0.187, sd * 0.545]], COP);
            line([[-1.224, py(-1.224), sd * 0.185], [rx - 0.158, 0.16, sd * 0.2], [rx - 0.022, 0.177, sd * 0.545]], COP);
          }
          if (K.hi) {
            const RIV = [0.74, 0.75, 0.78];
            for (const x of [0.8, 0.4, 0.02]) strip(x - 0.012, [-fw(x - 0.012), fw(x - 0.012)], x, [-fw(x), fw(x)], 0.017, RIV);   // (the tray's riveted joints, the rows along the frame's tubes)
            for (const sd of [-1, 1]) { strip(1.06, [sd * 0.212, sd * 0.224], 0.8, [sd * 0.249, sd * 0.261], 0.017, RIV); strip(0.788, [sd * 0.249, sd * 0.261], -0.34, [sd * 0.255, sd * 0.267], 0.017, RIV); }
            strip(1.0, [-0.09, 0.09], 0.86, [-0.09, 0.09], 0.0165, TANK);   // (the hatch under the pedals)
            plug(-0.3, yb(-0.3) + 0.004, 0.12); K.cyl([-0.33, 0.118, -0.134], [-0.352, 0.118, -0.134], 0.009, BRASS, { n: 5, capA: null });   // (the tank's drain plug, the fuel tap)
            line([[-1.06, 0.165, -0.138], [-1.14, 0.29, -0.145]], BRASS);
            for (const x of [-0.5, -0.59, -0.68, -0.77]) down([[x - 0.005, 0.1165, -0.11], [x - 0.005, 0.1165, 0.11], [x + 0.005, 0.1165, 0.11], [x + 0.005, 0.1165, -0.11]], ALU);   // (the sump's fins)
            K.cyl([-0.5, 0.133, 0.145], [-0.62, 0.133, 0.145], 0.02, ALU, { n: 5 });   // (the scavenge pump on its flank, its pipe back to the tank's)
            line([[-0.62, 0.128, 0.145], [-0.89, 0.128, 0.132], [-0.97, 0.128, 0.132], [-1.03, 0.22, 0.15]], COP, 0.006);
            plug(-1.145, 0.14, 0); plug(-1.3, 0.16, 0);   // (the final drive's and the gearbox's drain plugs)
            for (const sd of [-1, 1]) K.box(rx + 0.165, ry(rx + 0.165) - 0.003, sd * 0.205, 0.028, 0.055, 0.026, 0, FR);   // (the rear wishbones' front pick-ups on the frame)
          }
        }));
        K.deli('akumulator', () => K.part('body', () => K.inner(() => {   // (the stock battery: small, low in the nose on its rails; the garage's in its place)
          K.box(1.31, 0.15, 0, 0.16, 0.13, 0.12, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true);
          for (const sd of [-1, 1]) K.cyl([1.35, 0.28, sd * 0.035], [1.35, 0.295, sd * 0.035], 0.01, [0.62, 0.63, 0.66], { n: 4, capA: null });
          K.bar([1.35, 0.29, 0.035], [1.224, 0.2, 0.1], 0.006, [0.5, 0.1, 0.08], { n: 3 });
          if (K.hi) K.box(1.31, 0.28, 0, 0.02, 0.008, 0.13, 0, [0.36, 0.38, 0.41], null, true);   // (its hold-down strap)
        })));
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: none stock)
      },
    },
  });
})();
