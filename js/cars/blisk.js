/* Vehicle 'blisk' — BLISK 30: a 1920s / 30s Grand Prix car, supercharged straight eight. Signature features: 1) a slim single-seat body
   on exposed wire wheels, 2) a generic oval radiator cowl, 3) a long louvred bonnet held by leather straps, 4) a pointed boat tail behind
   the driver, 5) outside exhaust pipe and a tiny aero screen. L 3.70 W 1.35 H 1.10, wheelbase 2.40, overhangs F 0.55 R 0.75 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'blisk', name: 'BLISK 30', cat: 'klasika', ord: 3, drive: 'FR',
    desc: 'Dirkalnik za veliko nagrado iz 30-ih: ovalna maska, žična kolesa in čolnast rep.',
    phys: { mass: 750, a: 1.3, b: 1.1, kI: 1, kw: 100, redline: 6000, idle: 800, gears: [2.8, 1.8, 1.3, 1], final: 4.49, rw: 0.36, cDrag: 0.6, len: 3.7, wid: 1.35, steerMax: 0.6,
      tracK: 0.9, brakeK: 0.8, spinK: 0.7, dmgK: 1.15, loose: 0.95 },
    arc: { amax: 1.48, kv: 1.8, rmin: 5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.4, turn: 0.95, w: 1, tv: 1.15 },   // (the FR layer: lift-off and power rotation; its own out, tv, turn)
    stats: { power: 2, grip: 2, weight: 10, drift: 10 },
    price: 30000, pk: 'ta1', field: ['blisk'],
    // (its three panes (core.js PANE): the aero screen's middle piece and its two side pieces on the scuttle; no other glass on the car; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.1, lz: 0, k: 'W' }, { id: 'SL', g: 2, lx: 0.05, lz: -0.2, k: 'QL' }, { id: 'SR', g: 3, lx: 0.05, lz: 0.2, k: 'QR' }],
    snd: { kind: 'i8s', hz: 1, loud: 1.1 },
    expect: { t100: [3.85, 4.52], vmax: [166, 176], latG: [1.89, 1.99], d100: [27.3, 30.1] },
    partNames: { nose: 'radiator cowl', cover: 'bonnet', tail: 'boat tail' },
    parts: { set: 'none', ht: 1.1, y0: 0.22,
      extra: {
        nose: { z: 0, th: 0.5, m: 6, r: 0.4, h: 0.3, lx: 0.95, lz: 0, f: 0.45 },
        cover: { z: 0, th: 0.75, m: 8, rW: 0.3, h: 0.19, lx: 0.51, lz: 0, f: 0.53 },   // (its sides and its top: it lies as thick as it is)
        tail: { z: 1, th: 0.6, m: 7, r: 0.5, h: 0.3, lx: -0.75, lz: 0, f: 0.43 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boat tail's deck behind the cockpit, in the tail (it goes with
    // it); the rims on its wheels (the tyres its own). 22 of the 38 (docs/deli/blisk.md): no lamps, indicators or tail lamps (a Grand
    // Prix car: none), no bumpers (no aero kit, no rally lamps), open wheels (no mud flaps), no roof, doors, boot lid or windows (the aero
    // screen a hand high: its tint only, no sun strip), no aerial, no fuel cap on a side (its filler on the tail's deck, the tail a part
    // of its own), its own exhaust along the body (the garage's silencer lies across: no place under a boat tail), no air filter (the bay
    // full: the straight eight and its blower, 15 cm beside the block each side)
    mounts: {
      krilo: { x: -1.2, w: 0.26, part: 'tail' },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the bonnet's top between the louvred sides (in the bonnet's part: its hinge strip and
      // straps the stock one's, the garage's own top without them); the grille in the radiator cowl's oval (in the cowl's part: the
      // slats the stock one's; its room the oval's inscribed rectangle, leaning back with the cowl)
      hauba: { x0: 0.42, x1: 1.5, w: 0.2, rel: true, part: 'cover' },
      maska: { x: 1.826, y0: 0.575, lean: 0.1, yc: 0.575, w: 0.2, h: 0.3, part: 'nose' },
      // (sklop 2 · bok, js/deli/bok.js) the brakes and the nuts on the wheels
      zavore: { s: 1 }, matice: { k: 4, r: 0.2, lock: true },
      // the mirrors (none stock): small ones on the scuttle's sides beside the aero screen, on arms out of its shoulders
      ogledala: { x: 0.1, y: 0.88, z: 0.41, w: 0.04, h: 0.05, d: 0.08, z0: 0.35 },
      // (sklop 2 · zadaj, js/deli/zadaj.js) the tow points: the left dumb iron's end under the cowl, the boat tail's point (on tubes and
      // a point: no face for the rules' arrow, tube without its places)
      vlecne_kljuke: { f: [1.712, 0.312, 0.24], r: [-1.84, 0.49, 0], tube: [null, null], partF: 'body', partR: 'tail', behindLip: true },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet only (not over the open cockpit, the scuttle's screen or the
      // tail's start number; the coach line along the sides stays); the decals on the sides (the cockpit's, the bonnet's and the tail's;
      // the start number's white roundels the stock ones) and on the bonnet beside a scoop; the calipers
      barva: {}, luc_pod_avtom: {}, gume: {}, zatemnitev: {},   // (the tint: the aero screen's three panes)
      crte: { z: [0.09, 0.19], x: [[0.42, 1.5]], w: 0.3 },
      nalepke: { side: [[-0.72, 0.06], [0.45, 1.45], [-1.52, -0.8]], y: [0.38, 0.6], hood: { x: [0.6, 1.3], z: [0.09, 0.19] } },
      celjusti: { r: [0.1, 0.187], a: [70, 125] },
      zamasek: { x: -1.37, y: 0.803, z: 0, r: 0.05, top: true, part: 'tail' },   // (the filler on the tail's deck: the garage's cap on its neck, face up, leaving with the tail; 9 cm behind the stock one, clear of a lip on the deck)
      // (sklop 3 · skriti deli, js/deli/skriti.js) the straight eight's bay: the battery on the left frame rail by the bulkhead (the stock one's place), the turbo
      // high on the right beside the block's front (the twin's second over the blower on the left; the bigger intercooler in front of
      // the block, against the radiator), the control box on the block's top by the bulkhead; the struts at the wheels against the
      // bonnet's sides and the tank across the tail (the beam axles' leaf springs the stock ones), the bars on the floor
      akumulator: { x: 0.62, y: 0.32, z: -0.2 }, turbo: { x: 1.3, y: 0.51, z: 0.19, twin: [-0.38, 0], ic: [1.446, 0.53, 0] }, cip: { x: 0.5, y: 0.62, z: 0.09 },
      vzmeti: { in: 0.365, top: 0.72 }, amortizerji: { in: 0.33, top: 0.72 }, stabilizatorji: { in: 0.28, floor: 0.31 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft from the boat tail's point to the bonnet's front: the tail ('tail'),
    // the open cockpit (its sides cut down at the elbows; lined, floored, a bulkhead at each end), the scuttle with the aero screen, the
    // bonnet ('cover': its sides and top, the louvres, two leather straps); the oval radiator cowl ('nose') a skin from the bonnet's front
    // ring to an ellipse, a chrome bezel, the grille. In 'body': the driver (leather helmet and goggles, white overalls) at a wooden wheel,
    // his seat, the cockpit's fittings (the dashboard across the bulkhead: the big rev counter and a small dial each side, red needles; the
    // floor boards, the shaft's cover between the feet, three pedals, the outside gear lever in its gate and the hand brake on the right, the
    // sides' aluminium panels; Visoki, look.hi: two more dials, their rims and ticks, the magneto switch, toggles, the starter button, the
    // brass fuel pump, the elbow pads, the seat's bolsters, the wheel's hub and the column's stays, the driver's legs to the pedals), the
    // axles and springs bare between the body and the wheels, the exhaust out of the bonnet's right side along the body, the
    // start number in a white roundel on each side of the cockpit. Underneath (the garage's view from below; in the inner block): the aluminium undertray, the
    // body's flanges and cross members, the sump and the gearbox down through it, the open bay over the rear axle (the tank's belly, the
    // shaft and the differential, the radius rods, the rear springs), the brake pipe; Visoki: the sump's fins, drain plugs, louvres, the
    // tray's seams, the tank's straps and drain, the fuel pipe. Inside (seen once a part is off): the straight eight with its blower, its
    // carburettor, magneto, plugs, manifolds, hoses, oil tank and battery (the engine bay at KOLIBRI's level), the radiator, the fuel tank in the tail, the frame rails, the gearbox, the shaft and the rear axle's differential, a firewall at each end
    // of the cockpit. No lamps (a Grand Prix car: none to light)
    look: {
      hi: true,   // (Visoki: the cockpit's small details, the driver's legs: the player's and the showroom's car only)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the underside is in the inner block: over a car's 800 / 1200, as KOLIBRI's)
      body: { len: 3.7, wid: 1.35, roofY: 1.1,
        //       x      w      yb     ybelt  wt     yt     cr     kind  tuck
        // (as few sections as the shapes need: every segment is paid for by the field and by each piece on the road (the field under a wreck))
        secs: [[-1.85, 0.028, 0.45, 0.49, 0.022, 0.51, 0.006, 'b', 0.02],     // the boat tail's point
          [-1.58, 0.19, 0.35, 0.615, 0.155, 0.675, 0.035, 'b', 0.065],
          [-1.15, 0.33, 0.28, 0.72, 0.27, 0.795, 0.055, 'b', 0.08],           // (over the rear axle: the taper starts here)
          [-0.75, 0.365, 0.26, 0.765, 0.3, 0.83, 0.058, 'r', 0.08],           // the cockpit's rear edge (open from here to the scuttle)
          [-0.45, 0.37, 0.255, 0.705, 0.305, 0.835, 0.058, 'r', 0.08],        // (its sides cut down at the elbows)
          [-0.15, 0.37, 0.255, 0.725, 0.305, 0.835, 0.058, 'r', 0.08],
          [0.08, 0.365, 0.255, 0.765, 0.3, 0.835, 0.058, 'gf', 0.08],         // the scuttle (the aero screen on it)
          [0.4, 0.33, 0.265, 0.735, 0.27, 0.83, 0.058, 'b', 0.08],            // the bonnet's rear edge (one straight taper to its front)
          [1.52, 0.275, 0.3, 0.645, 0.21, 0.785, 0.066, 'b', 0.11]],          // its front: the radiator cowl's skin goes on from this ring
        eye: { x: -0.37, y: 0.99, near: 0.1, tilt: 0.06, style: 'open', wheel: { r: 0.2, tilt: 1.15 } },   // (in the helmet, over the aero screen)
        decalX: -1.0, decalY: 0.864, decalRz: 0.095, decalS: 0.4, decalPart: 'tail',   // (the start number on the tail's deck behind the driver)
        engine: [0.95, 0.76], crush: { x0: 0, x1: 0, z: 0 } },                // (no roof, no hoop: nothing to crush)
      wheels: { style: 'wire', w: 0.13, wR: 0.15, rim: [0.74, 0.75, 0.78], cap: [0.88, 0.89, 0.91], gap: 0.06, arch: false },
      regions: [{ part: 'tail', x: [-2.0, -0.75] }, { part: 'cover', x: [0.4, 1.6], bands: ['side', 'window', 'edge', 'crown'] }],
      build(K) {
        const P = K.paint, S = K.strp, G = K.GLASS, CH = K.chrome, TUCK = K.shade(P, 0.55), STEEL = [0.4, 0.41, 0.43], DK = [0.1, 0.1, 0.11];
        const LEATHER = [0.32, 0.17, 0.08], HELMET = [0.58, 0.4, 0.22], SUIT = [0.88, 0.86, 0.8], WHITE = [0.95, 0.95, 0.93], EXH = [0.36, 0.34, 0.32], WOOD = [0.46, 0.27, 0.12];
        const ALU = [0.62, 0.63, 0.66], GRILLE = [0.06, 0.06, 0.065], WALL = [0.44, 0.44, 0.46], SEAT = [0.34, 0.13, 0.08], SEC = K.body.secs;
        const HI = !!K.hi, BK = [9, 0.6, 0], RED = [0.8, 0.1, 0.07], BRASS = [0.72, 0.55, 0.22], BOARD = [0.33, 0.22, 0.12], PANEL = [0.4, 0.41, 0.43];   // (BK: a point ahead: a face listed with it faces back, towards the driver)
        const ringOf = (q) => { const [x, w, yb, ybelt, wt, yt, cr, , tk] = q;   // (a section's ring as the loft makes it: the cowl's skin starts on it, the firewalls fill it)
          return [[x, yb, w * 0.93], [x, yb + tk, w], [x, ybelt, w], [x, yt, wt], [x, yt + cr, wt * 0.38], [x, yt + cr, -wt * 0.38], [x, yt, -wt], [x, ybelt, -w], [x, yb + tk, -w], [x, yb, -w * 0.93]]; };
        // ---- the shell: the paint; the bottom tuck darker; the cockpit open on top (its sides, lined, cut down at the elbows) ----
        const L = K.loft(K.secs(SEC), (k, e, kind) => e === 0 || e === 8 ? TUCK : kind === 'r' && e >= 2 && e <= 6 ? null : P,
          { arches: false, floor: false, caps: { front: false, rear: { col: P, low: 'tail', high: 'tail', cut: 0 } } });   // (the tail's tip one cap)
        const D = L.decal, pr = L.prop;
        // the floor at the sill's height (the loft's own would stay with the body): the cockpit's in sight (the open top's), the engine bay's
        // and the scuttle's inside, the tail's inside and leaving with it
        for (let j = 0; j < SEC.length - 1; j++) { const a = SEC[j], b = SEC[j + 1], xm = (a[0] + b[0]) / 2, ya = a[2] + 0.03, yb = b[2] + 0.03, wa = a[1] * 0.93 - 0.02, wb = b[1] * 0.93 - 0.02;
          K.part(xm < -0.75 ? 'tail' : 'body', () => K.g.quadO([a[0], ya, -wa], [b[0], yb, -wb], [b[0], yb, wb], [a[0], ya, wa], K.lining, [xm, Math.min(ya, yb) - 1, 0]), { inner: xm < -0.75 || xm > 0.08 }); }
        // a coach line in the stripe colour along each side under the belt, from the bonnet's front to the tail (in pieces: with the bonnet,
        // the body and the tail)
        const xs = L.secs.map(q => q.x).filter(x => x > -1.72 && x < 1.5).concat([-1.72, 1.5]).sort((a, b) => a - b);
        for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + 1e-4, b = xs[i + 1] - 1e-4, ya = pr(a, 'ybelt') - 0.03, yb = pr(b, 'ybelt') - 0.03;   // (each piece inside its segment: no slivers in the next one)
          D.side([[a, ya - 0.012], [b, yb - 0.012], [b, yb], [a, ya]], S, null, 0.005);
          if (a >= -0.75 && b <= 0.08) D.side([[a, ya + 0.011], [b, yb + 0.011], [b, yb + 0.026], [a, ya + 0.026]], LEATHER, null, 0.005); }   // (the cockpit's edge trimmed in leather)
        // ---- the bonnet: its hinge along the top, louvres along both sides, two leather straps over it (a buckle on the right) ----
        const HB = !!(K.fitted && K.fitted.hauba);   // (a garage bonnet: its own top, without the hinge strip and the straps)
        K.part('cover', () => K.deli('hauba', () => D.top([[0.41, -0.008], [1.51, -0.008], [1.51, 0.008], [0.41, 0.008]], [0.72, 0.73, 0.75], 0.004)));
        for (let i = 0; i < 10; i++) { const x = 0.58 + i * 0.0587; D.side([[x, 0.54], [x + 0.022, 0.54], [x + 0.022, 0.652], [x, 0.652]], K.shade(P, 0.3), null, 0.004); }
        if (!HB) for (const xc of [0.74, 1.28]) {
          const w = pr(xc, 'w'), wt = pr(xc, 'wt'), yb = pr(xc, 'ybelt'), yt = pr(xc, 'yt'), cr = pr(xc, 'cr'), d = 0.007;
          const ring = (x) => [[x, yb - 0.06, w + d], [x, yb, w + d], [x, yt + d * 0.7, wt + d * 0.7], [x, yt + cr + d, 0.38 * wt], [x, yt + cr + d, -0.38 * wt], [x, yt + d * 0.7, -wt - d * 0.7], [x, yb, -w - d], [x, yb - 0.06, -w - d]];
          K.skin([ring(xc - 0.024), ring(xc + 0.024)], LEATHER, null, null, { part: 'cover' });
          K.rect(xc, yb - 0.03, w + d + 0.002, 0.036, 0.03, CH, { dir: 'z', part: 'cover' });
        }
        // ---- the radiator cowl: a skin from the bonnet's front ring (the loft's own points: no seam) to an ellipse leaning back a little, a
        //      chrome bezel proud of it, the grille in it (vertical slats), the filler cap on top ----
        {
          const R0 = ringOf(SEC[SEC.length - 1]), cy = 0.575, rk = 0.1;
          const ell = (x, a, b) => R0.map((p, i) => { const t = (-72 + 36 * i) * Math.PI / 180, y = cy + a * Math.sin(t); return [x - (y - cy) * rk, y, b * Math.cos(t)]; });
          const mixR = (A, B, t) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * t, p[1] + (B[i][1] - p[1]) * t, p[2] + (B[i][2] - p[2]) * t]);
          const R1 = mixR(R0.map(p => [1.655, p[1], p[2]]), ell(1.655, 0.285, 0.235), 0.62), R2 = ell(1.775, 0.272, 0.198), R3 = ell(1.8, 0.284, 0.208), R4 = ell(1.826, 0.23, 0.166);
          K.part('nose', () => {
            K.skin([R0, R1, R2, R3, R4], (k) => k < 2 ? P : CH, null, GRILLE);
            K.deli('maska', () => { for (const z of [-0.136, -0.091, -0.045, 0, 0.045, 0.091, 0.136]) { const h = 0.23 * Math.sqrt(1 - (z / 0.166) * (z / 0.166)) - 0.022, X = (y) => 1.829 - (y - cy) * rk;
              K.face([[X(cy - h), cy - h, z + 0.007], [X(cy - h), cy - h, z - 0.007], [X(cy + h), cy + h, z - 0.007], [X(cy + h), cy + h, z + 0.007]], [0.4, 0.41, 0.43]); } });   // (the garage's grille in place of the slats: mounts.maska)
            K.cyl([1.73, 0.82, 0], [1.73, 0.872, 0], 0.03, CH, { n: 6, capA: null });
          }, { hinge: [[1.6, 0.31, -0.2], [1.6, 0.31, 0.2]] });
        }
        K.hinge('cover', [0.42, 0.88, -0.3], [0.42, 0.88, 0.3]);
        K.hinge('tail', [-0.75, 0.27, -0.35], [-0.75, 0.27, 0.35]);
        // ---- the scuttle: the tiny three-piece aero screen (one-sided, facing out: the driver sees out over and through it) in a chrome
        //      frame; the dashboard, the floor, the pedals and the levers (the cockpit's fittings, all inside the body's own walls) ----
        K.part('body', () => {
          const sc = [[0.098, -0.152], [0.145, -0.1], [0.145, 0.1], [0.098, 0.152]], lo = (p) => [p[0] + 0.025, 0.886, p[1]], hi = (p) => [p[0], 0.955, p[1]];
          for (let i = 0; i < 3; i++) { const a = sc[i], b = sc[i + 1]; K.face([lo(b), lo(a), hi(a), hi(b)], G); }
          K.sweep([[0, 0.008], [-0.007, -0.004], [0.007, -0.004]], sc.map(hi).map(p => [p[0], p[1] + 0.004, p[2]]), CH);
          for (const p of [sc[0], sc[3]]) K.bar(lo(p), hi(p), 0.007, CH, { n: 3 });
          // the dashboard across the bulkhead under the scuttle's arch: the big rev counter in the middle, a small dial each side (Visoki:
          // two more, chrome rims, the scales' ticks; the magneto switch, two toggles, the starter's button, the brass hand pump of the
          // fuel pressure on the right)
          const X = 0.076, FACE = [0.9, 0.88, 0.8], INK = [0.07, 0.07, 0.08];
          K.face([[X, 0.7, -0.3], [X, 0.7, 0.3], [X, 0.815, 0.29], [X, 0.872, 0.11], [X, 0.872, -0.11], [X, 0.815, -0.29]], [0.6, 0.6, 0.58]);
          const dial = (z, y, r, nt, an) => { const big = r > 0.04, pt = (x, a, q, s) => [x, y + Math.sin(a) * q + Math.cos(a) * s, z + Math.cos(a) * q - Math.sin(a) * s], hw = r * 0.05;
            if (HI) K.discX(X - 0.002, y, z, r + 0.007, big ? 12 : 8, CH, -1);
            K.discX(X - 0.004, y, z, r, HI ? (big ? 12 : 8) : big ? 8 : 6, FACE, -1);
            if (HI) for (let i = 0; i < nt; i++) { const a = Math.PI * (1.25 - 1.5 * i / (nt - 1)); K.g.quadO(pt(X - 0.0055, a, r * 0.7, -hw), pt(X - 0.0055, a, r * 0.7, hw), pt(X - 0.0055, a, r * 0.94, hw), pt(X - 0.0055, a, r * 0.94, -hw), INK, BK); }
            K.g.triO(pt(X - 0.007, an, -r * 0.18, -hw * 1.3), pt(X - 0.007, an, -r * 0.18, hw * 1.3), pt(X - 0.007, an, r * 0.86, 0), RED, BK); };
          dial(0, 0.79, 0.056, 9, 1.95); dial(-0.135, 0.785, 0.03, 5, 2.6); dial(0.135, 0.785, 0.03, 5, 1.2);
          if (HI) { dial(-0.225, 0.785, 0.03, 5, 0.7); dial(0.225, 0.785, 0.03, 5, 2.2);
            K.discX(X - 0.002, 0.727, -0.21, 0.017, 8, CH, -1); K.bar([X - 0.003, 0.727, -0.21], [X - 0.024, 0.742, -0.2], 0.005, INK, { n: 3 });
            for (const z of [-0.13, -0.085]) K.bar([X, 0.727, z], [X - 0.022, 0.738, z], 0.004, CH, { n: 3 });
            K.discX(X - 0.002, 0.727, 0.085, 0.013, 6, CH, -1); K.discX(X - 0.004, 0.727, 0.085, 0.008, 6, RED, -1);
            K.cyl([X, 0.73, 0.2], [X - 0.05, 0.73, 0.2], 0.012, BRASS, { n: 6, capA: null }); K.bar([X - 0.05, 0.73, 0.2], [X - 0.085, 0.73, 0.2], 0.004, CH, { n: 3 });
            K.cyl([X - 0.082, 0.73, 0.2], [X - 0.1, 0.73, 0.2], 0.013, INK, { n: 6 }); }
          // the floor boards under the feet; the cover over the shaft between them; the sides' aluminium panels (Visoki: a leather pad at
          // each elbow, the boards' seams)
          K.g.quadO([-0.56, 0.291, -0.31], [0.075, 0.291, -0.31], [0.075, 0.291, 0.31], [-0.56, 0.291, 0.31], BOARD, [0, -9, 0]);
          K.g.quadO([-0.19, 0.405, -0.045], [0.075, 0.405, -0.045], [0.075, 0.405, 0.045], [-0.19, 0.405, 0.045], K.shade(ALU, 0.72), [0, -9, 0]);
          K.g.quadO([-0.19, 0.34, -0.06], [-0.19, 0.34, 0.06], [-0.19, 0.405, 0.045], [-0.19, 0.405, -0.045], PANEL, BK);
          for (const sd of [-1, 1]) {
            K.g.quadO([-0.19, 0.291, sd * 0.075], [0.075, 0.291, sd * 0.075], [0.075, 0.405, sd * 0.045], [-0.19, 0.405, sd * 0.045], PANEL, [0, 0.3, 0]);
            K.g.quadO([-0.74, 0.345, sd * 0.356], [0.07, 0.345, sd * 0.356], [0.07, 0.62, sd * 0.356], [-0.74, 0.62, sd * 0.356], PANEL, [0, 0.5, sd * 9]);
            if (HI) { K.box(-0.4, 0.6, sd * 0.342, 0.4, 0.07, 0.026, 0, LEATHER, null, true);
              for (const z of [0.14, 0.23]) K.g.quadO([-0.19, 0.295, sd * z - 0.004], [0.075, 0.295, sd * z - 0.004], [0.075, 0.295, sd * z + 0.004], [-0.19, 0.295, sd * z + 0.004], K.shade(BOARD, 0.5), [0, -9, 0]); }
          }
          // the pedals at the bulkhead: the clutch, the brake, the throttle (pads facing back and up; Visoki: their arms to the floor)
          for (const [z, w, h] of [[-0.17, 0.055, 0.06], [0.085, 0.055, 0.06], [0.185, 0.032, 0.085]]) {
            K.g.quadO([0.04, 0.365, z - w / 2], [0.04, 0.365, z + w / 2], [0.058, 0.365 + h, z + w / 2], [0.058, 0.365 + h, z - w / 2], STEEL, [9, -9, z]);
            if (HI) K.bar([0.07, 0.291, z], [0.05, 0.365 + h / 2, z], 0.006, DK, { n: 3 });
          }
          // the gear lever in its tower by the right hip (Visoki: the gate's slots), the hand brake's long lever ahead of it by the right wall
          K.box(-0.4, 0.291, 0.3, 0.11, 0.12, 0.06, 0, PANEL, ALU, true);
          K.bar([-0.4, 0.411, 0.3], [-0.378, 0.555, 0.292], 0.007, STEEL, { n: HI ? 4 : 3 });
          K.cyl([-0.38, 0.545, 0.293], [-0.374, 0.582, 0.29], 0.017, INK, { n: HI ? 6 : 4 });
          K.bar([0.035, 0.291, 0.318], [-0.03, 0.6, 0.318], 0.008, STEEL, { n: HI ? 4 : 3 });
          if (HI) { for (const z of [0.286, 0.314]) K.g.quadO([-0.44, 0.4125, z - 0.004], [-0.36, 0.4125, z - 0.004], [-0.36, 0.4125, z + 0.004], [-0.44, 0.4125, z + 0.004], INK, [0, -9, 0]);
            K.g.quadO([-0.404, 0.4125, 0.286], [-0.396, 0.4125, 0.286], [-0.396, 0.4125, 0.314], [-0.404, 0.4125, 0.314], INK, [0, -9, 0]);
            K.cyl([-0.03, 0.6, 0.318], [-0.044, 0.667, 0.318], 0.013, INK, { n: 6 });
            K.g.triO([0.085, 0.291, 0.33], [-0.02, 0.291, 0.33], [0.035, 0.4, 0.33], STEEL, [0, 0.3, 9]); }
        });
        // ---- the driver: a tan leather helmet, dark goggles, white overalls, a red scarf, his hands at ten to two on the
        //      big wooden wheel in front of his chest (the cockpit's own wheel, eye.wheel, is further on: from the seat this one is under the
        //      dashboard's edge); the seat ----
        const XH = -0.45, YH = 1.0, RH = 0.112, bt = 25 * Math.PI / 180, C = [-0.18, 0.658], RW = 0.19;
        const rim = (a) => [C[0] + RW * Math.sin(a) * Math.sin(bt), C[1] + RW * Math.sin(a) * Math.cos(bt), RW * Math.cos(a)];
        K.driver(XH, YH, 0, Object.assign({ r: RH, helmet: HELMET, band: HELMET, suit: SUIT, glove: [0.3, 0.18, 0.1], neck: [0.62, 0.08, 0.06], lean: 0.2, hands: rim(Math.PI / 6) },
          HI ? { feet: [-0.04, 0.4, 0.17], knee: [-0.17, 0.6, 0.27], boot: [0.2, 0.12, 0.07] } : null));   // (Visoki: his legs, the knees apart round the wheel, the boots on the pedals)
        K.part('body', () => {
          for (let i = 0; i < 8; i++) K.bar(rim(i * Math.PI / 4), rim((i + 1) * Math.PI / 4), 0.014, WOOD, { n: 3 });
          for (const a of [0, Math.PI, Math.PI * 1.5]) K.bar(C.concat([0]), rim(a), 0.008, ALU, { n: 3 });
          K.bar(C.concat([0]), [C[0] + 0.45 * Math.cos(bt), C[1] - 0.45 * Math.sin(bt), 0], 0.016, DK, { n: 4 });
          if (HI) { const A = [Math.cos(bt), -Math.sin(bt)], on = (d) => [C[0] + A[0] * d, C[1] + A[1] * d, 0];   // (Visoki: the hub's boss and nut, the column's stays from the dashboard)
            K.cyl(on(-0.022), on(0.03), 0.032, ALU, { n: 8 }); K.cyl(on(-0.034), on(-0.022), 0.013, CH, { n: 6, capB: null });
            for (const sd of [-1, 1]) K.bar([0.072, 0.7, sd * 0.05], on(0.24), 0.006, STEEL, { n: 3 }); }
        }, { noCrush: true, noDent: true });
        K.part('body', () => {
          K.box(-0.36, 0.285, 0, 0.34, 0.055, 0.4, 0, SEAT);
          K.plate([[-0.54, 0.33, -0.2], [-0.54, 0.33, 0.2], [-0.64, 0.78, 0.18], [-0.64, 0.78, -0.18]], 0.06, SEAT);
          if (HI) { const S2 = K.shade(SEAT, 0.8);   // (Visoki: the cushion's and the back's bolsters, the roll along the back's top)
            for (const sd of [-1, 1]) { K.box(-0.36, 0.34, sd * 0.185, 0.32, 0.05, 0.05, 0, S2, null, true);
              K.plate([[-0.515, 0.345, sd * 0.2], [-0.455, 0.36, sd * 0.24], [-0.565, 0.75, sd * 0.22], [-0.615, 0.775, sd * 0.18]], 0.03, S2); }
            K.cyl([-0.648, 0.785, -0.18], [-0.648, 0.785, 0.18], 0.035, S2, { n: 6 }); }
        });
        // ---- the start number in a white roundel on each side of the cockpit ----
        K.part('body', () => K.deli('nalepke', () => { for (const sd of [-1, 1]) {   // (the garage's decals in their place: mounts.nalepke)
          const z = sd * 0.374, ring = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => [-0.36 + Math.cos(i * Math.PI / 6) * 0.115, 0.535 + Math.sin(i * Math.PI / 6) * 0.115, z]);
          K.face(sd > 0 ? ring : ring.reverse(), WHITE);
          K.number(-0.36, 0.535, sd * 0.377, 0.13, { dir: sd > 0 ? 'z' : '-z', bg: WHITE, w: 0.17 });
        } }));
        // ---- the running gear between the body and the wheels: the front beam axle, the springs under the frame, the dumb irons under the
        //      cowl, the rear axle ----
        K.part('body', () => {
          K.bar([1.3, 0.335, -0.53], [1.3, 0.335, 0.53], 0.026, [0.72, 0.73, 0.76], { n: 5 });
          K.bar([-1.1, 0.345, -0.53], [-1.1, 0.345, 0.53], 0.032, STEEL, { n: 5 });
          for (const sd of [-1, 1]) {
            K.box(1.3, 0.25, sd * 0.27, 0.78, 0.035, 0.05, 0, STEEL, null, true);
            K.bar([1.5, 0.27, sd * 0.25], [1.72, 0.3, sd * 0.23], 0.022, DK, { n: 4 });
          }
        });
        // ---- the exhaust: four pipes out of the bonnet's right side (behind the front wheel's swing), down into the big pipe along the body,
        //      past the rear wheel to a megaphone at the tail ----
        K.part('body', () => {
          const hex = [0, 1, 2, 3, 4, 5].map(i => [Math.cos((i + 0.5) * Math.PI / 3), Math.sin((i + 0.5) * Math.PI / 3)]), dia = [0, 1, 2, 3].map(i => [Math.cos(i * Math.PI / 2), Math.sin(i * Math.PI / 2)]);   // (a ridge on top: no flat facet catching the light)
          for (const x of [0.86, 0.74, 0.62, 0.5]) K.sweep(dia, [[x + 0.03, 0.515, 0.18], [x + 0.01, 0.515, 0.36], [x - 0.09, 0.415, 0.425]], EXH, { scale: () => 0.025 });
          const path = [[0.83, 0.405, 0.42], [0.45, 0.395, 0.43], [-1.5, 0.375, 0.4]], rad = [0.038, 0.046, 0.046];   // (one straight run from the headers to the megaphone)
          K.sweep(hex, path, EXH, { scale: (i) => rad[i], capA: EXH });
          K.cyl([-1.5, 0.375, 0.4], [-1.68, 0.385, 0.35], 0.046, EXH, { n: 6, r2: 0.072, capA: null, capB: [0.05, 0.04, 0.035] });
          K.bar([-1.25, 0.38, 0.405], [-1.25, 0.41, 0.29], 0.01, DK, { n: 4 });
        });
        // ---- the tail: the fuel filler cap on its deck; the garage's wing over it (mounts.krilo; none stock) ----
        K.part('tail', () => { if (K.fitted && K.fitted.zamasek) K.cyl([-1.37, 0.755, 0], [-1.37, 0.8045, 0], 0.04, CH, { n: 6, capA: null, capB: null });   // (the filler's neck up through the sloping deck under the garage's cap)
          K.deli('zamasek', () => K.cyl([-1.28, 0.8, 0], [-1.28, 0.835, 0], 0.05, CH, { n: 6, capA: null })); });   // (the garage's cap in its place: mounts.zamasek)
        K.part('tail', () => K.deli('krilo', () => {}));
        for (const id of ['crte', 'celjusti', 'ogledala', 'vlecne_kljuke']) K.deli(id, () => {});   // (the garage's stripes, calipers, mirrors and tow points: none stock)
        // ---- the underside (the garage's view from below, the car on the lift; user's decision 22. 12.: in the INNER block, the outer
        //      shell as it was). It joins what the inner block has already: the frame's rails, the crankcase, the gearbox, the shaft, the
        //      rear axle's differential, the fuel tank across the tail. The aluminium undertray (the floor's own underside, 2.6 cm up from
        //      the sill) from the cowl to the cockpit's back, the tail's own underside in the tuck's paint; the body's bottom flanges and
        //      five cross members under the tray; the sump and the gearbox down through it; between the cockpit and the tail's tray the
        //      open bay over the rear axle (its walls and roof the tail's): the tank's belly, the shaft to the differential, the radius
        //      rods and the rear springs beside the rails; the brake pipe along the left side and out along both axles; two brackets
        //      under the side pipe; the front springs' undersides. Nothing lower than the sill's line ----
        {
          const PAN = [0.47, 0.48, 0.51], RAIL = [0.17, 0.17, 0.19], XM = [0.25, 0.25, 0.27], PIPE = [0.62, 0.36, 0.2], FIN = K.shade(ALU, 0.55);
          const sv = (x, i) => { let j = 0; while (j < SEC.length - 2 && x > SEC[j + 1][0]) j++; const a = SEC[j], b = SEC[j + 1]; return a[i] + (b[i] - a[i]) * (x - a[0]) / (b[0] - a[0]); };
          const sill = (x) => sv(x, 2), half = (x) => sv(x, 1) * 0.93;   // (the body's bottom edge: its height and its half width at x)
          const dn = (a, b, c, d, col) => K.g.quadO(a, b, c, d, col, [(a[0] + c[0]) / 2, 9, (a[2] + c[2]) / 2]);   // (a point above: the face looks down)
          const strip = (x0, x1, z0, z1, dy, col) => dn([x0, sill(x0) + dy, z0], [x1, sill(x1) + dy, z0], [x1, sill(x1) + dy, z1], [x0, sill(x0) + dy, z1], col);   // (a flat piece dy over the sill's line)
          const wall = (a, b, y1, col, pt) => K.g.quadO(a, b, [b[0], y1, b[2]], [a[0], y1, a[2]], col, pt);   // (from the edge a-b straight up to y1, its back to pt)
          const XB = -1.22, TOP = 0.5, UP = 0.026;   // (the bay's rear edge behind the differential, its roof; the tray's height over the sill)
          const xs = [-0.75, -0.45, -0.15, 0.08, 0.4, 1.52];
          // the tail's tray (with the tail), the bay's walls and roof (the tail's inside: with it; its front is the cockpit's back firewall)
          K.part('tail', () => {
            for (const [x0, x1] of [[-1.85, -1.58], [-1.58, XB]]) dn([x0, sill(x0) + 0.004, -(half(x0) - 0.003)], [x1, sill(x1) + 0.004, -(half(x1) - 0.003)], [x1, sill(x1) + 0.004, half(x1) - 0.003], [x0, sill(x0) + 0.004, half(x0) - 0.003], TUCK);   // the tail's own underside, in the tuck's paint: the one piece of all this a low look from behind can meet
            const wB = half(XB) - 0.003, wM = half(-1.15) - 0.003, wF = half(-0.75) - 0.003;
            dn([XB, TOP, -wB], [-0.75, TOP, -wF], [-0.75, TOP, wF], [XB, TOP, wB], K.lining);
            wall([XB, sill(XB) + 0.004, -wB], [XB, sill(XB) + 0.004, wB], TOP, K.lining, [-9, 0.4, 0]);
            for (const sd of [-1, 1]) { wall([XB, sill(XB), sd * wB], [-1.15, sill(-1.15), sd * wM], TOP, K.lining, [-1, 0.4, sd * 9]); wall([-1.15, sill(-1.15), sd * wM], [-0.75, sill(-0.75), sd * wF], TOP, K.lining, [-1, 0.4, sd * 9]); }
          }, { inner: true });
          K.part('body', () => {
            // the undertray, the body's bottom flanges (at the sill, a web up to the tray), the cross members (under the frame's rails)
            for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1], w0 = half(x0), w1 = half(x1);
              dn([x0, sill(x0) + UP, -(w0 - 0.003)], [x1, sill(x1) + UP, -(w1 - 0.003)], [x1, sill(x1) + UP, w1 - 0.003], [x0, sill(x0) + UP, w0 - 0.003], PAN);
              for (const sd of [-1, 1]) { const a = [x0, sill(x0) + 0.003, sd * (w0 - 0.05)], b = [x1, sill(x1) + 0.003, sd * (w1 - 0.05)];
                dn(a, b, [x1, b[1], sd * (w1 - 0.002)], [x0, a[1], sd * (w0 - 0.002)], RAIL);
                K.g.quadO(a, b, [x1, sill(x1) + UP, b[2]], [x0, sill(x0) + UP, a[2]], RAIL, [(x0 + x1) / 2, 0.3, sd * 9]); } }
            for (const x of [-0.72, -0.31, 0.08, 0.47, 1.41]) { const w = Math.min(half(x), half(x + 0.055)) - 0.05; strip(x, x + 0.055, -w, w, 0.009, XM); }
            // the sump and the gearbox: down through the tray to the sill's line
            const lump = (x0, x1, w, col) => { strip(x0, x1, -w, w, 0.003, col);
              wall([x0, sill(x0) + 0.003, -w], [x0, sill(x0) + 0.003, w], sill(x0) + UP, col, [9, 0.3, 0]); wall([x1, sill(x1) + 0.003, -w], [x1, sill(x1) + 0.003, w], sill(x1) + UP, col, [-9, 0.3, 0]);
              for (const sd of [-1, 1]) K.g.quadO([x0, sill(x0) + 0.003, sd * w], [x1, sill(x1) + 0.003, sd * w], [x1, sill(x1) + UP, sd * w], [x0, sill(x0) + UP, sd * w], col, [(x0 + x1) / 2, 0.3, 0]); };
            lump(0.58, 1.1, 0.105, ALU); lump(0.17, 0.44, 0.104, ALU);
            // in the bay (the tank, the shaft, the differential and the rails are the inner block's own): the radius rods from the axle
            // to the cockpit's back, a leaf spring outside each rail (its underside, its outer edge)
            for (const sd of [-1, 1]) { K.bar([-1.1, 0.318, sd * 0.15], [-0.762, 0.292, sd * 0.165], 0.01, [0.3, 0.31, 0.33], { n: 3 });
              dn([-1.13, 0.288, sd * 0.279], [-0.77, 0.288, sd * 0.279], [-0.77, 0.288, sd * 0.302], [-1.13, 0.288, sd * 0.302], STEEL);
              wall([-1.13, 0.288, sd * 0.302], [-0.77, 0.288, sd * 0.302], 0.31, STEEL, [-0.95, 0.3, 0]); }
            // the brake pipe: along the left side, out under both axles to the wheels
            for (const [x0, x1] of [[-0.75, -0.45], [-0.45, 0.08], [0.08, 0.4], [0.4, 1.3]]) strip(x0, x1, -0.2, -0.188, 0.016, PIPE);
            dn([-1.094, 0.311, -0.2], [-0.75, sill(-0.75) + 0.016, -0.2], [-0.75, sill(-0.75) + 0.016, -0.188], [-1.094, 0.311, -0.188], PIPE);
            for (const sd of [-1, 1]) dn([-1.106, 0.311, sd * 0.132], [-1.094, 0.311, sd * 0.132], [-1.094, 0.311, sd * 0.5], [-1.106, 0.311, sd * 0.5], PIPE);
            dn([1.294, 0.307, -0.5], [1.306, 0.307, -0.5], [1.306, 0.307, 0.5], [1.294, 0.307, 0.5], PIPE);
            // the side pipe's brackets from the body, the front springs' undersides
            for (const x of [0.2, -0.6]) { const y = 0.395 - 0.02 * (0.45 - x) / 1.95 - 0.0475; dn([x - 0.012, y, 0.366], [x + 0.012, y, 0.366], [x + 0.012, y, 0.445], [x - 0.012, y, 0.445], DK); }
            for (const sd of [-1, 1]) dn([0.91, 0.25, sd * 0.245], [1.69, 0.25, sd * 0.245], [1.69, 0.25, sd * 0.295], [0.91, 0.25, sd * 0.295], STEEL);
            if (HI) {
              // Visoki: the sump's fins and its plug, the gearbox's plug, louvres in the tray beside the sump, the tray's seams, the tank's
              // straps and drain, the differential's plug, the fuel pipe along the right side, unions on the brake pipe
              for (let i = 0; i < 6; i++) strip(0.63 + i * 0.075, 0.645 + i * 0.075, -0.095, 0.095, 0.0022, FIN);
              strip(1.03, 1.055, -0.013, 0.013, 0.0014, BRASS); strip(0.29, 0.315, -0.013, 0.013, 0.0022, BRASS);
              for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) strip(0.64 + i * 0.09, 0.67 + i * 0.09, sd * 0.13, sd * 0.19, UP - 0.002, RAIL);
              for (const x of [-0.15, 0.4, 0.96]) strip(x - 0.003, x + 0.003, -(half(x) - 0.052), half(x) - 0.052, UP - 0.0015, XM);
              const arc = [-60, -30, 0, 30, 60].map(t => [-0.98 + 0.199 * Math.sin(t * Math.PI / 180), 0.58 - 0.199 * Math.cos(t * Math.PI / 180)]);   // (round the tank's belly, clear of it)
              for (const z of [-0.15, 0.15]) for (let i = 0; i < 4; i++) dn([arc[i][0], arc[i][1], z - 0.016], [arc[i + 1][0], arc[i + 1][1], z - 0.016], [arc[i + 1][0], arc[i + 1][1], z + 0.016], [arc[i][0], arc[i][1], z + 0.016], XM);
              K.cyl([-0.98, 0.4, 0.195], [-0.98, 0.37, 0.195], 0.013, BRASS, { n: 5, capA: null });
              dn([-1.113, 0.288, -0.013], [-1.087, 0.288, -0.013], [-1.087, 0.288, 0.013], [-1.113, 0.288, 0.013], BRASS);
              for (const [x0, x1] of [[-0.75, -0.45], [-0.45, 0.08], [0.08, 0.4], [0.4, 0.62]]) strip(x0, x1, 0.19, 0.2, 0.016, BRASS);
              dn([-0.98, 0.372, 0.19], [-0.75, sill(-0.75) + 0.016, 0.19], [-0.75, sill(-0.75) + 0.016, 0.2], [-0.98, 0.372, 0.2], BRASS);
              for (const [x, z] of [[1.287, -0.194], [-0.74, -0.194]]) strip(x, x + 0.026, z - 0.013, z + 0.013, 0.0145, BRASS);
            }
          }, { inner: true });
        }
        // ---- inside (seen once a part is off): the straight eight with its blower and cam cover, the radiator, the gearbox, the shaft, the
        //      rear axle's differential, the fuel tank across the tail, the frame rails, the firewalls (the scuttle's front, the cockpit's back) ----
        K.part('body', () => {
          const POL = [0.85, 0.86, 0.88];
          K.box(0.95, 0.31, 0, 0.94, 0.15, 0.24, 0, ALU); K.box(0.95, 0.46, 0, 0.9, 0.16, 0.22, 0, [0.3, 0.3, 0.32]);   // (the crankcase, the block)
          for (const sd of [-1, 1]) K.box(0.95, 0.62, sd * 0.055, 0.86, 0.06, 0.08, 0, POL);                             // (the twin cam covers)
          K.cyl([1.48, 0.43, -0.13], [1.24, 0.43, -0.13], 0.08, ALU, { n: 8 }); K.cyl([1.22, 0.53, -0.15], [0.56, 0.53, -0.15], 0.032, POL, { n: 6 });   // (the blower, the inlet pipe)
          K.box(1.49, 0.33, 0, 0.05, 0.46, 0.4, 0, [0.16, 0.16, 0.17]); K.box(1.49, 0.79, 0, 0.07, 0.05, 0.38, 0, POL);   // (the radiator, its top tank)
          K.box(0.3, 0.29, 0, 0.3, 0.2, 0.2, 0, ALU);
          K.cyl([0.15, 0.36, 0], [-1.0, 0.36, 0], 0.03, STEEL, { n: 6, capA: null, capB: null });
          K.box(-1.1, 0.29, 0, 0.22, 0.2, 0.26, 0, STEEL);
          K.cyl([-0.98, 0.58, -0.28], [-0.98, 0.58, 0.28], 0.19, [0.58, 0.55, 0.48], { n: 10 });
          for (const sd of [-1, 1]) K.box(0.15, 0.275, sd * 0.25, 2.7, 0.045, 0.05, 0, DK);
          const at = (x) => SEC.find(q => q[0] === x); K.face(ringOf(at(0.4)).reverse(), WALL); K.face(ringOf(at(-0.75)).map(p => [p[0] - 0.01, p[1], p[2]]), WALL);
          // ---- the straight eight's own detail: two blocks of four with the cam drive's tower between them, the plugs in the valley between
          //      the cams and their leads in a tube along the left cam cover from the magneto on the bulkhead, the exhaust's log on the right (its eight ports; the
          //      four pipes out of the bonnet start on it), the inlet's stubs on the left from the blower's pipe, the carburettor on the
          //      blower with its gauze-covered trumpet (the air filter of its day) and the fuel line to it, the water's neck, hoses and pump,
          //      the oil tank on the bulkhead, the engine's bearers on the frame rails, the battery
          //      with its lead (the stock one: the garage's replaces it). The garage's places stay free: the turbo's high on
          //      the right of the block's front (the log under it), the twin's over the blower, the intercooler's between the block and
          //      the radiator (the top hose over it), the control box's on the block's top on the right (the magneto on the left) ----
          const COP = [0.7, 0.42, 0.24], HOSE = [0.09, 0.09, 0.1], PORC = [0.93, 0.92, 0.88], CYL = [0.56, 0.66, 0.76, 0.86, 1.04, 1.14, 1.24, 1.34];   // (CYL: the eight cylinders)
          K.box(0.95, 0.46, 0, 0.05, 0.235, 0.236, 0, ALU, null, true);                                                    // (the cam drive's gear tower)
          K.cyl([1.38, 0.485, 0.16], [0.5, 0.485, 0.16], 0.025, EXH, { n: 6 });                                             // (the exhaust's log)
          for (const x of CYL) K.bar([x, 0.54, 0.1], [x, 0.495, 0.15], 0.017, EXH, { n: 4 });                               // (its eight ports)
          for (const x of CYL) K.bar([Math.min(x, 1.205), 0.535, -0.14], [x, 0.575, -0.1], 0.018, POL, { n: 3 });           // (the inlet's stubs: the front two fan out of the pipe's end)
          K.box(1.225, 0.44, -0.15, 0.05, 0.085, 0.06, 0, POL, null, true); K.box(1.44, 0.33, -0.03, 0.045, 0.17, 0.18, 0, ALU);   // (the blower's outlet elbow, its drive's case on the crank's nose)
          K.box(1.36, 0.385, -0.235, 0.07, 0.09, 0.05, 0, BRASS, null, true); K.cyl([1.325, 0.43, -0.235], [1.25, 0.43, -0.235], 0.02, BRASS, { n: 6, r2: 0.032, capA: null, capB: [0.3, 0.27, 0.2] });   // (the carburettor, its trumpet's gauze)
          K.bar([0.405, 0.7, -0.2], [1.21, 0.5, -0.245], 0.006, COP, { n: 3 }); K.bar([1.21, 0.5, -0.245], [1.36, 0.477, -0.235], 0.006, COP, { n: 3 });   // (the fuel line)
          K.cyl([0.52, 0.65, -0.055], [0.405, 0.65, -0.055], 0.042, [0.17, 0.17, 0.18], { n: 6 }); K.bar([0.47, 0.688, -0.05], [0.53, 0.69, -0.03], 0.008, HOSE, { n: 3 });   // (the magneto, its leads up)
          K.bar([0.53, 0.69, -0.03], [1.33, 0.69, -0.03], 0.008, ALU, { n: 4 }); for (const x of CYL) K.bar([x - 0.02, 0.618, 0], [x - 0.02, 0.672, 0], 0.008, PORC, { n: 3 });   // (the leads' tube, the eight plugs)
          K.box(1.375, 0.62, 0, 0.04, 0.08, 0.06, 0, ALU, null, true); K.bar([1.375, 0.69, 0], [1.462, 0.805, 0], 0.022, HOSE);                                // (the water's neck, the top hose)
          K.cyl([1.38, 0.39, 0.15], [1.3, 0.39, 0.15], 0.035, ALU, { n: 6 }); K.bar([1.38, 0.39, 0.15], [1.468, 0.37, 0.15], 0.02, HOSE);                       // (the water pump, the bottom hose)
          K.box(0.44, 0.53, -0.21, 0.07, 0.13, 0.13, 0, [0.5, 0.5, 0.53]); K.cyl([0.44, 0.66, -0.21], [0.44, 0.675, -0.21], 0.022, BRASS, { n: 6, capA: null });   // (the oil tank, its cap)
          K.bar([0.46, 0.54, -0.15], [0.5, 0.44, -0.12], 0.008, COP, { n: 3 });                                             // (its line to the crankcase)
          for (const x of [0.56, 1.2]) for (const sd of [-1, 1]) K.box(x, 0.3, sd * 0.185, 0.07, 0.025, 0.13, 0, STEEL, null, true);   // (the engine's bearers)
          // (the battery on the left frame rail and its lead to the starter: the stock one, the garage's in its place, mounts.akumulator)
          K.deli('akumulator', () => { K.box(0.62, 0.32, -0.2, 0.2, 0.17, 0.14, 0, [0.12, 0.11, 0.1], [0.2, 0.19, 0.18], true); K.bar([0.68, 0.485, -0.17], [0.6, 0.4, -0.12], 0.007, RED, { n: 3 });
            if (HI) { K.box(0.62, 0.49, -0.2, 0.03, 0.006, 0.15, 0, STEEL, null, true); K.bar([0.56, 0.485, -0.17], [0.52, 0.31, -0.23], 0.007, HOSE, { n: 3 }); } });   // (Visoki: its strap, the earth lead to the rail)
          if (HI) {   // (Visoki: the plugs' leads, the blower's ribs, the cam covers' ribs, the hoses' clips, the radiator's fins, the float bowl, ...)
            for (const x of CYL) K.bar([x - 0.02, 0.672, 0], [x - 0.02, 0.69, -0.03], 0.005, HOSE, { n: 3 });
            for (const x of [1.3, 1.36, 1.42]) K.bar([x - 0.006, 0.43, -0.13], [x + 0.006, 0.43, -0.13], 0.086, POL, { n: 8 });
            for (const sd of [-1, 1]) for (const x of [0.62, 0.78, 0.94, 1.1]) K.rect(x, 0.6805, sd * 0.055, 0.014, 0.08, STEEL, { dir: 'y' });
            K.bar([1.39, 0.713, 0], [1.4, 0.726, 0], 0.026, STEEL); K.bar([1.44, 0.779, 0], [1.45, 0.792, 0], 0.026, STEEL); K.bar([1.4, 0.3855, 0.15], [1.415, 0.382, 0.15], 0.024, STEEL);
            for (const y of [0.4, 0.47, 0.54, 0.61, 0.68]) K.rect(1.464, y, 0, 0.36, 0.012, [0.3, 0.3, 0.32], { dir: '-x' });
            K.cyl([1.36, 0.345, -0.235], [1.36, 0.385, -0.235], 0.022, BRASS, { n: 6, capB: null });                         // (the float bowl)
            K.cyl([0.47, 0.69, -0.055], [0.47, 0.715, -0.055], 0.022, [0.3, 0.16, 0.08], { n: 6, capA: null });              // (the magneto's distributor)
            K.cyl([1.3, 0.68, -0.062], [1.3, 0.695, -0.062], 0.02, BRASS, { n: 6, capA: null });                             // (the oil filler on the cam cover)
            K.box(0.435, 0.44, 0.22, 0.06, 0.1, 0.09, 0, BRASS); K.bar([0.465, 0.46, 0.2], [0.52, 0.4, 0.12], 0.007, COP, { n: 3 });   // (the hand pump's brass tank on the bulkhead, its line)
          }
        }, { inner: true });
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the other hidden parts: none stock)
      },
    },
  });
})();
