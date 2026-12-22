/* Vehicle 'levk' — LEV KABRIO: the LEV family's coupé-cabriolet, its folding metal roof stowed in the boot (open top). Signature features:
   1) the LEV face (the big almond head lamps swept back along the wings, the wide mouth under a black strip, the slim grille), 2) an open
   two-seat cabin with two roll hoops behind the seats, 3) a long, high rear deck over the stowed roof, the tail a little longer than the
   hatch's, 4) a raked windscreen in a bright frame, 5) the rear lamps wrapping round the corners. L 3.88 W 1.74 H 1.30, wheelbase 2.47,
   overhangs F 0.78 R 0.63 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'levk', name: 'LEV KABRIO', cat: 'mali', ord: 5, drive: 'FF',
    desc: 'Kabriolet družine LEV: kovinska streha zložena v prtljažnik, dva sedeža in roll bar.',
    phys: { mass: 1150, a: 1.15, b: 1.32, kI: 1.14, kw: 220, redline: 7200, idle: 900, gears: [3.4, 2.15, 1.55, 1.2, 0.98, 0.83], final: 4.1, rw: 0.32, cDrag: 0.42, len: 3.88, wid: 1.74, steerMax: 0.64 },
    arc: { amax: 1.76, kv: 2.05, rmin: 4.2 },
    csp: { bx: 0.15, coast: -0.09, thr: -0.03, liftP: 0, pwr: 0, out: 1.05, turn: 0.98, w: 1 },   // (the FF layer: a little softer than the LEV S)
    stats: { power: 6, grip: 7, weight: 8, drift: 4 },
    price: 24000, pk: 'ta1', field: ['levk'],
    snd: { kind: 'i4', hz: 1.05, turbo: 0, loud: 0.95 },
    expect: { t100: [3.04, 3.57], vmax: [210, 224], latG: [2.25, 2.35], d100: [22.7, 25.1] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate',
      wiperFront: 'windscreen wiper' },
    // the open car's parts and its own: the head lamps (each almond with its projectors) and the tail lamps parts of their own, the number
    // plate mounted on the rear bumper (on: it goes with it), the wipers on the windscreen. Where the look has them, a lost one flies off
    // from there
    parts: { set: 'open', ht: 1.3, y0: 0.21,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.88, lz: -0.66, y: 0.69 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: 0.88, lz: 0.66, y: 0.69 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: -0.93, lz: -0.73, y: 0.82 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.18, h: 0.05, lx: -0.93, lz: 0.73, y: 0.82 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.22, h: 0.02, lx: -1.0, lz: 0, y: 0.49, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.47, lz: -0.09, y: 1.05 },
      },
      over: { bumperF: { lx: 0.902, y: 0.39 }, bumperR: { lx: -0.969, y: 0.48 }, hood: { lx: 0.773, y: 0.82 }, trunk: { lx: -0.732, y: 1.01 },
        fenderL: { lx: 0.521, lz: -0.931, y: 0.68 }, fenderR: { lx: 0.521, lz: 0.931, y: 0.68 }, quarterL: { lx: -0.603, lz: -0.931, y: 0.71 }, quarterR: { lx: -0.603, lz: 0.931, y: 0.71 },
        doorL: { lx: 0.067, lz: -0.931, y: 0.76 }, doorR: { lx: 0.067, lz: 0.931, y: 0.76 }, mirrorL: { lx: 0.412, lz: -0.966, y: 0.96 }, mirrorR: { lx: 0.412, lz: 0.966, y: 0.96 } } },
    // where the garage's parts go (js/deli.js, look units): the wing on the deck's trailing edge, in the boot lid (it opens and comes off
    // with it); the head lamps as the LEV S's (where the almonds face forward, the almond round them in the lamp's colours); the rims on
    // its wheels. Open: no roof, scoop or louvres (streha, stresna_zajemalka, zaluzije)
    mounts: {
      krilo: { x: -1.84, w: 0.62, part: 'trunk' },
      zarometi: { x: 1.828, y0: 0.64, lean: 0.55, zc: 0.475, yc: 0.64, s: 0.38, hosts: ['headL', 'headR'], depth: 0.06, socket: 'host' },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the LEV S's nose (the same loft from the windscreen's base forward); the rear bumper's face
      // 2 cm further back; the extra lamps' roof bar on the windscreen's header (its top, y: no roof under it)
      aero: { xf: 1.87, xr: -1.95, w: 0.42, yf: 0.14, yr: 0.27, sill: [-0.955, 0.78], ws: 0.83, ys: 0.22, exh: [-0.48, 0.035] },
      hauba: { x0: 0.965, x1: 1.65, w: 0.58, bulge: 0.58 },
      maska: { x: 1.873, y0: 0.6, lean: 0, yc: 0.597, w: 0.52, h: 0.07 },
      zmigavci: { front: { x: 1.9015, y: 0.49, z: 0.3, w: 0.12, h: 0.04, part: 'bumperF' }, side: { x: 0.83, y: 0.66, z: 0.862, host: 'body' },
        rear: { x: -1.954, y: 0.46, z: 0.36, part: 'bumperR' }, mirror: { x: 0.8505, y: 0.97, z: 0.875, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.871, 0.3, 0.25], nose: [1.873, 0.6], intake: [1.871, 0.305, 0.8, 0.2], roof: [0.4, 0.53, 1.302], pod: [1.873, 0.44, 0.66, 0.5], part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room on the face, where the stock lenses' lit parts are (upright: the face leans in 1.5 cm, so
      // the room's foot 2 mm off the housing; its design's up out to the corner, as RAKETA's), the band across the garnish; the exhaust as
      // stock; the boot lid the deck from its trailing edge to the hoops; the tow points; the flaps behind the arches
      zadnje_luci: { x: -1.89, zc: 0.5, yc: 0.79, w: 0.14, h: 0.3, s: 0.55, shape: [[-0.155, 0.065], [-0.07, -0.07], [0.08, -0.07], [0.08, 0.065]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.906, y: 0.79, w: 0.3, h: 0.05, part: 'body' } },
      auspuh: { x: -1.95, y: 0.27, z: 0.48, r: 0.035, len: 0.12, part: 'bumperR', drum: 0.23, valve: true },
      prtljaznik: { x: [-1.88, -0.93], w: 0.56, part: 'trunk' },
      vlecne_kljuke: { f: [1.871, 0.24, 0.36], r: [-1.952, 0.33, 0.2] },
      lovilci_blata: { x: [0.78, -1.685], z: [0.6, 0.8], y: [0.34, 0.09], sill: [-0.92, 0.75, 0.22, 0.82], part: 'body' },
      // (js/deli/streha.js) the aerials on the boot lid (the rod on its right rear corner, the fins mid-deck ahead of a wing, the stub
      // and the whip behind the right hoop, outside the lid's edge: the whip's tip short of a wing)
      antena: { x: -1.62, z: 0.6, fin: [-1.4, 0], front: [-1.02, 0.63], whip: -1.0, part: 'trunk' },
      // (js/deli/bok.js) the stock mirrors on the sails, the doors inside their shut lines (their tops at the belt: the windows down, no
      // glass), the handles
      ogledala: { x: 0.8, y: 1.0, z: 0.875, w: 0.1, h: 0.1, d: 0.15, z0: 0.72 },
      vrata: { x: [-0.59, 0.69], y: [0.31, 0.875], handle: [-0.5, 0.86, 0.842, 0.15, 0.028], win: null },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet and the deck (not over the open cockpit), the decals above the
      // rubbing strip (on the wings over the wheel: room for one car with parts), on the bonnet and the deck; the sun strip on the
      // windscreen's own pane; the calipers; the fuel flap as stock
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.24, 0.38], x: [[-1.895, -0.86], [0.97, 1.87]] },
      nalepke: { side: [[-0.55, 0.16], [0.98, 1.3], [-1.1, -0.65]], y: [0.64, 0.8], hood: { x: [1.0, 1.6], z: [0.26, 0.46] }, roof: { x: [-1.6, -1.0] } },
      soncni_pas: { x: [0.4, 0.52], pane: [[0.38, 1.26, 0.24], [0.38, 1.252, 0.605], [0.958, 1.018, 0.26], [0.958, 0.966, 0.68]], part: 'body' },
      zamasek: { x: -1.27, y: 0.8, z: 0.866, r: 0.045 },
      celjusti: { r: [0.089, 0.166], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the LEV S's bay (the same transverse four); the struts and bars at the wheels
      filter_zraka: { x: 1.17, y: 0.6, z: -0.42 }, akumulator: { x: 1.62, y: 0.187, z: 0.44, back: true }, turbo: { x: 1.71, y: 0.45, z: 0.2 }, cip: { x: 1.02, y: 0.66, z: 0.15 },
      vzmeti: { in: 0.13, top: 0.74 }, amortizerji: { in: 0.13, top: 0.76 }, stabilizatorji: { in: 0.13, floor: 0.245 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.15 / -1.32): the LEV S's loft from the
    // windscreen's base forward (the same nose, lamps, mouth, sides and wheels), behind it a coupé-cabriolet with its roof stowed: the
    // scuttle under the windscreen (closed, the dashboard's top), the cockpit open from the dashboard to the bulkhead behind the seats
    // (its top null: the lining, the floor and the bulkheads in the outer shell), the door tops at the belt (the windows down), the long
    // high deck (the boot lid: it holds the folded roof) to a tail 2 cm longer than the hatch's; the windscreen a pane of its own in a
    // bright frame
    look: {
      body: {
        // the rows sit on the cuts the kit makes anyway (the wheel arches' own sections, the parts' ends: the doors 0.72 / -0.62, the
        // bumpers 1.47 / -1.6851 and -1.91, the bonnet 0.965, the boot lid -1.895 / -0.84), so no sliver segments
        //       x        w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.95, 0.5, 0.27, 0.56, 0.42, 0.64, 0.03, 'b', 0.06],          // the rear bumper's face (the end cap, under the black strip)
          [-1.91, 0.6, 0.26, 0.62, 0.57, 0.69, 0.02, 'b', 0.07],               // the bumper's top
          [-1.895, 0.64, 0.255, 0.68, 0.58, 0.875, 0.03, 'b', 0.08],           // the tail's face (upright over the bumper: the lamps on its corners)
          [-1.84, 0.745, 0.25, 0.7, 0.62, 0.95, 0.035, 'b', 0.1],              // the deck's trailing edge (the lamps round the corners)
          [-1.76, 0.795, 0.25, 0.735, 0.67, 0.99, 0.04, 'b', 0.1],
          [-1.6851, 0.82, 0.25, 0.77, 0.69, 1.008, 0.042, 'b', 0.1],           // the rear arch's end (the bumper's sides to here)
          [-1.6362, 0.835, 0.25, 0.8, 0.71, 1.014, 0.042, 'b', 0.1],
          [-1.5026, 0.855, 0.27, 0.85, 0.735, 1.02, 0.04, 'b', 0.1],
          [-1.32, 0.86, 0.28, 0.89, 0.745, 1.025, 0.035, 'b', 0.1],            // the rear axle
          [-1.1375, 0.855, 0.27, 0.91, 0.75, 1.022, 0.032, 'b', 0.1],
          [-1.0038, 0.85, 0.262, 0.925, 0.75, 1.016, 0.03, 'b', 0.1],
          [-0.9549, 0.848, 0.26, 0.93, 0.75, 1.012, 0.028, 'b', 0.1],          // the rear arch's front end
          [-0.84, 0.845, 0.255, 0.935, 0.755, 1.0, 0.025, 'r', 0.1],           // the bulkhead behind the seats: the cockpit open from here
          [-0.62, 0.835, 0.245, 0.925, 0.775, 0.965, 0.0, 'r', 0.1],           // the door's rear edge (its top the belt: the window down)
          [0.45, 0.83, 0.215, 0.895, 0.755, 0.945, 0.035, 'gf', 0.1],          // the dashboard: the scuttle under the windscreen from here
          [0.72, 0.835, 0.205, 0.885, 0.725, 0.95, 0.045, 'gf', 0.1],          // the door's front edge
          [0.78, 0.85, 0.205, 0.875, 0.715, 0.95, 0.055, 'gf', 0.1],           // the front arch's back end
          [0.83, 0.855, 0.205, 0.865, 0.71, 0.95, 0.06, 'gf', 0.1],
          [0.965, 0.87, 0.21, 0.84, 0.7, 0.95, 0.065, 'b', 0.1],               // the windscreen's base (the cowl, the bonnet's back edge)
          [1.15, 0.871, 0.21, 0.8, 0.69, 0.9, 0.068, 'b', 0.1],                // (the front axle)
          [1.335, 0.865, 0.22, 0.77, 0.66, 0.85, 0.067, 'b', 0.1],
          [1.47, 0.835, 0.17, 0.72, 0.66, 0.81, 0.068, 'b', 0.1],              // the front bumper's corner from here
          [1.52, 0.82, 0.17, 0.74, 0.62, 0.81, 0.052, 'b', 0.1],               // the front arch's front end (the lamps' tails over it)
          [1.65, 0.745, 0.15, 0.66, 0.6, 0.77, 0.05, 'b', 0.09],               // (the lamps)
          [1.76, 0.655, 0.12, 0.58, 0.46, 0.72, 0.045, 'b', 0.07],
          [1.82, 0.55, 0.12, 0.56, 0.38, 0.675, 0.04, 'b', 0.06],
          [1.87, 0.42, 0.14, 0.555, 0.28, 0.635, 0.025, 'b', 0.05]],          // the face (the end cap: the mouth, the slim grille)
        eye: { x: -0.32, y: 1.13, near: 0.2, tilt: 0.05, style: 'open' },    // (behind the windscreen, its header 0.7 ahead, 0.14 over the eyes)
        door: [0.72, -0.62], bumpF: 0.4, bumpR: 0.2649, bumpY: [0.62, 0.66], wz: 0.1515,
        crush: { x0: 0, x1: 0, z: 0 },                                       // (no roof to crush: the windscreen's frame and the hoops stand)
        decalX: -1.33, decalY: 1.06, decalRz: 0.01, decalS: 0.5, decalPart: 'trunk',   // (the start number on the deck)
        lamps: [[1.7, 0.68, 0.58], [-1.91, 0.79, 0.5]],                       // (the glow: the head lamps' projectors, the tail lamps' inner ends)
        engine: [1.4, 0.88],
      },
      budget: { outer: 1840, inner: 800 }, budgetHi: { outer: 3480 },   // (an open car: its cabin, the seats, the dashboard with its dials, the wheel, the pedals, the doors' cards, is the outer shell's, in sight and drawn for every car; the underside 90 of its 1827; Visoki, the player's and the showroom's only: 2962, the underside 776 of them, with the garage's lamps up to 3463)
      wheels: { style: 'std', spokes: 5, w: 0.2, rim: [0.82, 0.83, 0.85], cap: [0.3, 0.3, 0.32], gap: 0.05 },
      // the standard regions, but the rear bumper's top goes with the bumper (its sides to the rear arches), the boot lid is the deck from the
      // bulkhead behind the seats to its trailing edge (its top: the quarters keep the shoulders, the tail keeps the face with the lamps),
      // the bonnet the cowl to its front edge between the wings
      regions(std) {
        const out = [{ part: 'bumperR', x: [-2.2, -1.91], bands: ['tuck', 'side', 'window', 'edge', 'crown'] }];
        for (const r of std) out.push(r.part === 'trunk' ? Object.assign({}, r, { x: [-1.895, -0.84], bands: ['edge', 'crown'] })
          : r.part === 'hood' ? Object.assign({}, r, { x: [0.965, 2.2], bands: ['edge', 'crown'] }) : r);
        return out;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], CH = [0.6, 0.62, 0.66], CREAM = [0.88, 0.85, 0.74];
        const RED = [0.45, 0.03, 0.04], LENS = [0.66, 0.05, 0.06], AMBER = [0.85, 0.42, 0.06], DRED = [0.5, 0.03, 0.04], BRIGHT = [0.78, 0.79, 0.82], SEAT = [0.5, 0.47, 0.43];
        // ---- the shell: the paint; the cockpit's top open; the scuttle's top dark (the dashboard under the windscreen); the sills a shade
        //      darker, the arches dark ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'r' && e >= 3 && e <= 5) return null;
          if (kind === 'gf' && e >= 3 && e <= 5) return D;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, colLow: P, cut: 0.4, low: 'bumperR', high: 'bumperR' } } });
        const pr = (x, k) => L.prop(x, k), DC = L.decal;
        // the half width at (x, y): the flat side to the belt, then the window band to the top's edge
        const wAt = (x, y) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'); return y <= yb ? w : y >= yt ? wt : w + (wt - w) * (y - yb) / (yt - yb); };
        // a flat polygon facing out (its points' order turned to face dir), one primitive: repeated points dropped (a clip at a section
        // repeats a corner) and the corner whose turn is the widest put first (K.face takes its facing from its first three points)
        const F = (pts, col, dir, o) => {
          const P = pts.filter((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-5; }); if (P.length < 3) return;
          const cr = (i) => { const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
          let k = 0, best = -1; for (let i = 0; i < P.length; i++) { const l = Math.hypot(...cr(i)); if (l > best) { best = l; k = i; } }
          const Q = P.slice(k).concat(P.slice(0, k)), n = cr(k);
          K.face(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [Q[2], Q[1], Q[0]].concat(Q.slice(3).reverse()) : Q, col, o); };
        // a point on the right (sd 1) or left (-1) half's top at x: s 0..1 the window band (the belt to the top's edge), 1..2 the edge,
        // 2..3 the crown; lifted off it in the section's plane
        const on = (x, s, sd, lift) => { const w = pr(x, 'w'), yb = pr(x, 'ybelt'), wt = pr(x, 'wt'), yt = pr(x, 'yt'), cr = pr(x, 'cr');
          const Q = [[w, yb], [wt, yt], [wt * 0.38, yt + cr], [0, yt + cr]], i = Math.min(2, Math.floor(s)), t = s - i, p = [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t];
          const n = [Q[i + 1][1] - Q[i][1], -(Q[i + 1][0] - Q[i][0])], nl = Math.hypot(n[0], n[1]) || 1, l = lift == null ? 0.008 : lift;
          return [x, p[1] + n[1] / nl * l, (p[0] + n[0] / nl * l) * sd]; };
        // a polygon of points on the shell, lifted off it along its own normal (turned to the side out points to)
        const lay = (pts, col, out, lift, o) => { const n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
            n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
          const l = Math.hypot(n[0], n[1], n[2]) * (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1) || 1, m = [n[0] / l, n[1] / l, n[2] / l];
          F(pts.map(p => [p[0] + m[0] * lift, p[1] + m[1] * lift, p[2] + m[2] * lift]), col, m, o); };
        // the shell as the kit draws it: a panel (segment k, band b of a half: 0 the window band, 1 the edge) is two triangles, split from
        // its rear section's lower point to its front section's upper one on the right half (the left half's from the rear upper point to
        // the front lower one), not on()'s smooth surface: where a segment twists, the two part by up to 14 mm. onT: [x, s] on them (the
        // crown is flat across, and past the loft's ends: on())
        const XC = L.secs.map(q => q.x), segOf = (x) => { const i = XC.findIndex(q => q > x); return i < 0 ? -1 : i - 1; };   // (-1: past an end)
        const onT = (x, s, sd, k, b) => { if (k == null) { k = segOf(x); b = Math.min(2, Math.floor(s)); } if (b > 1 || k < 0) return on(x, s, sd, 0);
          const t = (x - XC[k]) / (XC[k + 1] - XC[k]), lo = sd > 0 ? b : b + 1, hi = 2 * b + 1 - lo, u = Math.abs(s - lo), P0 = on(XC[k], lo, sd, 0), P2 = on(XC[k + 1], hi, sd, 0);
          const [E, a, c] = u <= t ? [on(XC[k + 1], lo, sd, 0), t - u, u] : [on(XC[k], hi, sd, 0), u - t, t];
          return [0, 1, 2].map(i => P0[i] + (E[i] - P0[i]) * a + (P2[i] - P0[i]) * c); };
        // (how deep the chords of a piece's points P (on segment k's band b) dip under a fold that bulges out: 0 where it is a valley)
        const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], crs = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
        const sinkOf = (P, k, b, sd, out) => { if (b > 1 || k < 0) return 0;
          const lo = sd > 0 ? b : b + 1, hi = 2 * b + 1 - lo, A = on(XC[k], lo, sd, 0), C = on(XC[k + 1], hi, sd, 0), Bc = on(XC[k + 1], lo, sd, 0);
          const N = [Bc, on(XC[k], hi, sd, 0)].map(Q => { const n = crs(sub(Q, A), sub(C, A)), l = Math.hypot(...n) * (dot(n, out) < 0 ? -1 : 1) || 1; return n.map(v => v / l); });
          const ac = crs([N[0][0] + N[1][0], N[0][1] + N[1][1], N[0][2] + N[1][2]], sub(C, A)), sg = dot(ac, sub(Bc, A)) < 0 ? -1 : 1, f = (p) => sg * dot(ac, sub(p, A));
          let d = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const fi = f(P[i]), fj = f(P[j]);
            if (fi * fj < 0) { const t = fi / (fi - fj); d = Math.max(d, dot(sub(A, P[i].map((v, c) => v + (P[j][c] - v) * t)), N[0])); } }
          return d; };
        // layers [[poly, col, lift] ...] from the bottom up (a dark rim, the lamp over it): each polygon [[x, s] ...] on a half's top (s as for
        // on()), cut at the loft's sections and at the bands' edges (each piece on one panel), on the kit's triangles; a panel whose fold
        // bulges out more than 5 mm over a piece's chord has every layer's piece cut along the fold too (each part flat on its triangle),
        // the rest go up by the most they sink. Every corner is lifted along the shell's normal smoothed over a centimetre or two: the
        // pieces that share a corner share it lifted (no crack along a cut where the shell bends)
        const clip = (Q, k, xa, xb) => { const cut = (R, keep, X) => { const r = [];
            for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], ia = keep(a[k]), ib = keep(b[k]); if (ia) r.push(a); if (ia !== ib) { const t = (X - a[k]) / (b[k] - a[k]), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[k] = X; r.push(q); } }
            return r; }; return cut(cut(Q, x => x >= xa - 1e-9, xa), x => x <= xb + 1e-9, xb); };
        const half = (R, f) => { const r = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], fa = f(a), fb = f(b);   // (the part of R where f >= 0)
          if (fa >= 0) r.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return r; };
        const up = (x, s, sd, k, b, l, out) => { const p = onT(x, s, sd, k, b), n = crs(sub(on(x + 0.01, s, sd, 0), on(x - 0.01, s, sd, 0)), sub(on(x, Math.min(3, s + 0.02), sd, 0), on(x, Math.max(0, s - 0.02), sd, 0)));
          const m = Math.hypot(...n) * (dot(n, out) < 0 ? -1 : 1) || 1; return p.map((v, i) => v + n[i] / m * l); };
        const onBand = (layers, sd, out, o) => {
          const pcs = [], sink = new Map();
          for (const [Q, cl, lf] of layers) {
            const xs = Q.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), cuts = [x0].concat(XC.filter(x => x > x0 + 0.002 && x < x1 - 0.002), [x1]);
            for (let i = 0; i < cuts.length - 1; i++) for (const b of [0, 1, 2]) {
              const pc = clip(clip(Q, 0, cuts[i], cuts[i + 1]), 1, b ? b : -1, b + 1).map(([x, q]) => [x, Math.max(0, q)]); if (pc.length < 3) continue;
              const k = segOf((cuts[i] + cuts[i + 1]) / 2); pcs.push([pc, cl, lf, k, b]);
              sink.set(k * 3 + b, Math.max(sink.get(k * 3 + b) || 0, sinkOf(pc.map(([x, q]) => onT(x, q, sd, k, b)), k, b, sd, out))); }
          }
          const ex = Math.max(0, ...[...sink.values()].filter(d => d <= 0.005));
          for (const [pc, cl, lf, k, b] of pcs) { const fold = ([x, q]) => (sd > 0 ? q - b : b + 1 - q) - (x - XC[k]) / (XC[k + 1] - XC[k]);
            for (const pt of sink.get(k * 3 + b) > 0.005 ? [half(pc, fold), half(pc, p => -fold(p))] : [pc]) if (pt.length >= 3) lay(pt.map(([x, q]) => up(x, q, sd, k, b, lf + ex, out)), cl, out, 0, o && { host: o.host, part: o.part }); } };
        const grow = (poly, f) => { const c = [0, 1].map(i => poly.reduce((t, p) => t + p[i], 0) / poly.length); return poly.map(p => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]); };

        // ---- the sides: the doors' shut lines (the side and the top), the black rubbing strips along the doors and the quarters (rising to
        //      the back), the handles, the repeaters ----
        for (const x of [0.713, -0.613]) { DC.side([[x - 0.006, 0.24], [x + 0.006, 0.24], [x + 0.006, 1.2], [x - 0.006, 1.2]], D, null, 0.009);
          DC.band([[x - 0.006, 0], [x + 0.006, 0], [x + 0.006, 1], [x - 0.006, 1]], D, null, 0.009); }
        DC.side([[-0.955, 0.575], [0.78, 0.515], [0.78, 0.57], [-0.955, 0.632]], B, null, 0.01);
        DC.band([[-0.82, 0.5], [0.705, 0.5], [0.705, 1], [-0.82, 1]], B, null, 0.006);          // (the rubber seal along the door tops to their front edges, and the quarters' by the hoops)
        //   (the garage's fuel cap, handles, repeaters, stripes, decals, sun strip and calipers: K.deli, mounts.zamasek, vrata, zmigavci, crte, nalepke, soncni_pas, celjusti)
        K.deli('zamasek', () => F([0, 1, 2, 3, 4, 5].map(i => [-1.27 + Math.cos(i * Math.PI / 3) * 0.045, 0.8 + Math.sin(i * Math.PI / 3) * 0.045, pr(-1.27, 'w') + 0.007]), D, [0, 0, 1]));   // (the fuel filler's flap, right)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.5, 0.86, sd * (pr(-0.5, 'w') + 0.008), 0.15, 0.028, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(0.83, 0.66, sd * (pr(0.83, 'w') + 0.007), 0.055, 0.022, AMBER, { dir: sd < 0 ? '-z' : 'z' }); });
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});

        // ---- the bumpers' thick black strips: round the nose under the lamps (from the front arches) and round the tail over the bumper
        //      (to the rear arches); profile u < 0 out of the shell ----
        const strip = (y, xs, corner, xm, part, back) => { const half = xs.map(x => [x, y, wAt(x, y) + 0.004]).concat([[corner[0], y, corner[1]]]);
          const path = half.map(p => [p[0], p[1], -p[2]]).concat([[xm, y, 0]], half.slice().reverse());   // (the left side to the right: u < 0 out at the nose; reversed at the tail)
          K.sweep([[-0.035, -0.052], [0.006, -0.06], [0.006, 0.06], [-0.035, 0.052]], back ? path.slice().reverse() : path, B, Object.assign({ capA: B, capB: B }, part ? { part } : {})); };
        strip(0.49, [1.53, 1.7, 1.81], [1.862, 0.4], 1.876, 'bumperF');
        // ---- the nose (the LEV face): the almond head lamps on the corners (swept back along the wings' shoulders; two projectors with
        //      cream rings, the indicator's red tip by the grille), the slim grille between them, the wide mouth with its chrome slats, the
        //      fog lamps ----
        //      (each lamp a part of its own; the garage's lamps in the projectors' place: K.deli, mounts.zarometi, the almond round them in the
        //      lamp's colours, DELI.lampLook)
        const HL = (sd) => ({ host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const [x, s, r] of [[1.7, 0.75, 0.04], [1.79, 0.62, 0.033]]) {
          const p = onT(x, s, sd), dx = r * 1.25 * Math.abs((pr(x + 0.03, 'w') - pr(x - 0.03, 'w')) / 0.06);
          K.headLamp(x + dx + 0.004, p[1], p[2] - sd * r * 0.2, r, { n: 6, ring: CREAM, host: HL(sd).host }); } }, (zn) => {
          const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null;
          for (const sd of [-1, 1]) {
            const lamp = [[1.866, 0.15], [1.866, 0.85], [1.82, 1.1], [1.76, 1.2], [1.65, 1.18], [1.57, 1.0], [1.52, 0.8], [1.55, 0.4], [1.63, 0.12], [1.73, 0.0], [1.82, 0.02]];
            onBand((LK ? [] : [[grow(lamp, 1.12), D, 0.004]]).concat([[lamp, LK ? K.mix(CH, LK.col, 0.6) : CH, 0.008]]), sd, [0.4, 0.5, sd * 0.8], HL(sd));   // (its dark rim, the lamp; with a garage lamp the almond alone: within the room for one car with parts)
            const q = on(1.845, 0.55, sd, 0); K.discX(1.869, q[1], q[2] * 0.97, 0.016, 6, DRED, 1, HL(sd)); } });
        K.part('bumperF', () => {
          K.deli('maska', () => K.rect(1.873, 0.6, 0, 0.52, 0.032, B));                         // the slim grille (the garage's in its place: mounts.maska)
          K.grille(1.871, 0.305, 0, 0.7, 0.2, { slats: 3, col: [0.04, 0.04, 0.045], slatCol: CH, slatH: 0.016 });   // the wide mouth
          for (const z of [-0.18, 0, 0.18]) K.rect(1.878, 0.305, z, 0.014, 0.2, CH);
          for (const sd of [-1, 1]) {   // the fog lamps: round, on the corners beside the mouth
            const fog = (r) => { const pts = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = 1.792 + Math.cos(a) * r * 0.55, y = 0.3 + Math.sin(a) * r; pts.push([x, y, sd * (wAt(x, y) + 0.004)]); } return pts; };
            lay(fog(0.055), D, [0.5, 0, sd], 0.002); lay(fog(0.036), [0.8, 0.8, 0.76], [0.5, 0, sd], 0.005);
          }
        });
        // ---- the bonnet: two vents side by side on its right side (dark, two chrome slats each: the LEV S's) ----
        K.part('hood', () => {
          K.deli('hauba', () => { for (const s0 of [1.2, 1.34]) { F([on(1.33, s0, 1, 0.006), on(1.21, s0, 1, 0.006), on(1.21, s0 + 0.1, 1, 0.006), on(1.33, s0 + 0.1, 1, 0.006)], D, [0, 1, 0]);   // (the garage's bonnet in their place: mounts.hauba)
            for (const t of [0.03, 0.065]) F([on(1.325, s0 + t, 1, 0.009), on(1.215, s0 + t, 1, 0.009), on(1.215, s0 + t + 0.012, 1, 0.009), on(1.325, s0 + t + 0.012, 1, 0.009)], CH, [0, 1, 0]); } });
        }, { hinge: [[0.97, 0.95, -0.6], [0.97, 0.95, 0.6]] });

        // ---- the windscreen: a pane of its own (three facets, wrapping a little; one-sided, facing out: the driver sees through it) from
        //      the cowl up to the header, raked some 25 degrees; its frame bright: the A-pillars and the header; the wipers parked on it ----
        const WB = [[0.958, 0.966, 0.68], [0.958, 1.018, 0.26]], WT = [[0.38, 1.252, 0.605], [0.38, 1.26, 0.24]];   // (the base's and the header's corner and inner points, right side)
        const mz = (p, sd) => [p[0], p[1], p[2] * sd];
        K.part('body', () => {
          F([mz(WB[1], -1), mz(WB[1], 1), mz(WT[1], 1), mz(WT[1], -1)], G, [0.3, 1, 0]);
          for (const sd of [-1, 1]) F([mz(WB[0], sd), mz(WB[1], sd), mz(WT[1], sd), mz(WT[0], sd)], G, [0.3, 1, sd * 0.25]);
          for (const sd of [-1, 1]) K.bar([0.962, 0.966, sd * 0.7], [0.373, 1.266, sd * 0.628], 0.032, BRIGHT, { n: 5 });   // the A-pillars
          K.bar([0.37, 1.27, -0.65], [0.37, 1.27, 0.65], 0.032, BRIGHT, { n: 6 });               // the header
        });
        K.part('wiperFront', () => { for (const z of [-0.36, 0.2]) F([[0.94, 1.032, z - 0.26], [0.932, 1.037, z - 0.26], [0.872, 1.064, z + 0.26], [0.88, 1.059, z + 0.26]], B, [0.4, 1, 0]); });   // the wipers (a part: both come off together)
        // ---- the tail: the lamps round the corners (a black housing, the red lens with the reversing light at its slanted inner end; the
        //      lit part on the face), the black garnish across the face between them; the strip over the bumper, its red fog lamp, the
        //      number plate, the exhaust ----
        const fX = (y) => -1.91 + Math.max(0, Math.min(1, (y - 0.69) / 0.185)) * 0.015, fP = (y, z, l) => [fX(y) - l, y, z];   // (the tail's face: upright, leaning in 1.5 cm)
        const cP = (s, sd, l) => { const p = on(-1.895, s, sd, 0); return [p[0] - l, p[1], p[2]]; };   // (the face's corner: the band's line at its top section)
        //      (the garage's lamps in the face's lenses: K.deli, mounts.zadnje_luci, the housing round them closer to the face, the corner's
        //      lens smoked)
        const LO = (sd) => ({ host: sd < 0 ? 'tailL' : 'tailR' });   // (each: on the face from its slanted inner end out to the corner, then round it on the band; a part of its own)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) {
          F([fP(0.72, sd * 0.43, 0.008), cP(0.2, sd, 0.008), cP(0.92, sd, 0.008), fP(0.858, sd * 0.345, 0.008)], LENS, [-1, 0, 0], LO(sd));                 // (the lens)
          F([fP(0.735, sd * 0.425, 0.011), fP(0.735, sd * 0.47, 0.011), fP(0.843, sd * 0.405, 0.011), fP(0.843, sd * 0.36, 0.011)], [0.86, 0.86, 0.83], [-1, 0, 0], LO(sd));   // (the reversing light)
          K.tailLamp(fX(0.79) - 0.004, 0.79, sd * 0.525, 0.1, 0.09, { d: 0.006, host: LO(sd).host }); } },   // (the lit part, on the face)
        (zn) => { for (const sd of [-1, 1]) { const l = zn ? 0.001 : 0.004;
          F([fP(0.708, sd * 0.42, l), cP(0.12, sd, l), cP(0.98, sd, l), fP(0.87, sd * 0.33, l)], B, [-1, 0, 0], LO(sd));                    // (the housing)
          onBand([[[[-1.895, 0.12], [-1.895, 0.98], [-1.84, 0.92], [-1.76, 0.78], [-1.69, 0.64], [-1.65, 0.55], [-1.69, 0.45], [-1.76, 0.31], [-1.84, 0.16]], B, 0.006],
            [[[-1.895, 0.2], [-1.895, 0.92], [-1.84, 0.86], [-1.76, 0.74], [-1.7, 0.62], [-1.67, 0.55], [-1.7, 0.48], [-1.76, 0.36], [-1.84, 0.24]], zn ? [0.12, 0.05, 0.055] : LENS, 0.01]], sd, [-0.4, 0.3, sd * 0.85], LO(sd)); } });
        K.rect(fX(0.79) - 0.004, 0.79, 0, 0.6, 0.05, B, { dir: '-x', part: 'body' });          // the garnish
        K.hinge('trunk', [-0.86, 1.02, -0.6], [-0.86, 1.02, 0.6]);
        K.part('trunk', () => K.deli('krilo', () => {}));   // (the garage's wing on the deck's trailing edge: mounts.krilo; none stock)
        K.part('trunk', () => { K.deli('prtljaznik', () => {}); K.deli('antena', () => {}); });   // (the garage's lid and aerials on the deck: mounts.prtljaznik, antena; none stock)
        K.part('bumperR', () => {
          strip(0.64, [-1.82], [-1.93, 0.54], -1.955, null, true);                             // (its ends on the quarters: the path never more than 1.4 cm into the rounded corners)
          K.rect(-1.954, 0.36, 0, 0.1, 0.035, RED, { dir: '-x' });                              // the fog lamp
          F([[-1.953, 0.44, -0.22], [-1.953, 0.44, 0.22], [-1.945, 0.54, 0.22], [-1.945, 0.54, -0.22]], [0.9, 0.9, 0.86], [-1, 0, 0], { part: 'plate' });   // the number plate (blank; a part of its own, on the bumper: leaning back 8 mm, its piece on the road not flat)
          K.deli('auspuh', () => K.exhaust(-1.95, 0.27, -0.48, 0.035, 0.2, { n: 6 }));          // (the garage's in its place: mounts.auspuh)
        });
        // ---- the sails between the A-pillars' feet and the doors' front corners (the paint outside, the lining in), the mirrors on them ----
        for (const sd of [-1, 1]) { const q = [[0.958, 0.955, 0.703], [0.72, 0.952, 0.729], [0.72, 1.075, 0.672]].map(p => [p[0], p[1], sd * p[2]]);
          F(q, P, [0, 0, sd], { part: 'body' }); F(q.map(p => [p[0], p[1], p[2] - sd * 0.012]), K.lining, [0, 0, -sd], { part: 'body' }); }
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.8, 1.0, sd * 0.875, { w: 0.1, h: 0.1, d: 0.15, z0: sd * 0.72 }); });   // (the garage's: mounts.ogledala)
        // (none stock: the garage's aero, extra lamps, tow points and mud flaps: K.deli, their mounts)
        for (const id of ['aero', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata']) K.deli(id, () => {});
        // ---- the hinges: the doors at their front edges ----
        K.hinge('doorL', [0.71, 0.4, -0.82], [0.71, 0.85, -0.82]); K.hinge('doorR', [0.71, 0.4, 0.82], [0.71, 0.85, 0.82]);
        // ---- the cockpit (in sight): the two seats (the head rests in their backs), the dashboard, the console; the cabin's detail below;
        //      the roll hoops behind the seats, bright, never crushed or dented ----
        for (const sd of [-1, 1]) { const z = sd * 0.36, b0 = [-0.54, 0.47], b1 = [-0.54 - Math.sin(0.26) * 0.7, 0.47 + Math.cos(0.26) * 0.7];
          K.box(-0.34, 0.255, z, 0.5, 0.245, 0.48, 0, SEAT, null, true, { part: 'body' });       // (the cushion down into the floor: no gap under it with a door off)
          K.plate([[b0[0], b0[1], z - 0.235], [b0[0], b0[1], z + 0.235], [b1[0], b1[1], z + 0.14], [b1[0], b1[1], z - 0.14]], 0.1, SEAT, { part: 'body' }); }
        K.box(0.4, 0.66, 0, 0.12, 0.28, 1.46, 0, D, null, true, { part: 'body' });
        K.box(0.02, 0.24, 0, 0.62, 0.3, 0.2, 0, D, null, true, { part: 'body' });              // (the centre console between the seats)
        // ---- the cabin's detail (the interior only, a block of its own: an open car's cabin is the outer shell's, in sight from the chase
        //      camera and drawn for every car, so look.budget; the finer pieces under K.hi, Detajli avtov: Visoki). The seats' bolsters,
        //      inserts and head rests (no higher than the backs), the belts; the dashboard's binnacle with its two dials (white faces, red
        //      needles), the vents, the radio, the glovebox; the wheel (a round rim, three spokes, the hub, on its column); the pedals; the
        //      gear lever in its gaiter, the hand brake; the floor mats; the doors' cards (each going with its door). No names, no marks ----
        { const o = { part: 'body' }, HI = !!K.hi, BK = [-1, 0, 0], UP = [0, 1, 0], DZ = -0.36;
          const PL = [0.19, 0.19, 0.2], PL2 = [0.28, 0.28, 0.29], BLK = [0.035, 0.035, 0.04], SEAT2 = [0.22, 0.2, 0.19], INS = [0.5, 0.44, 0.36], MAT = [0.1, 0.095, 0.09];
          const NEEDLE = [0.85, 0.12, 0.08], AMB = [0.95, 0.55, 0.12], PED = [0.42, 0.43, 0.45];
          const xr = (x, y, z, w, h, col) => K.rect(x, y, z, w, h, col, { dir: '-x', part: 'body' });   // (a flat piece on the dashboard's face, towards the seats)
          // the seats: a point on a back's face t up it from its foot, h off its middle plane (the back leans 0.26 rad, 0.1 thick)
          const sn = Math.sin(0.26), cs = Math.cos(0.26), bp = (t, h, z) => [-0.54 - sn * t + cs * h, 0.47 + cs * t + sn * h, z], hw = (t) => 0.235 - 0.095 * t / 0.7;
          for (const sd of [-1, 1]) { const z = sd * 0.36;
            for (const s2 of [-1, 1]) {   // (the cushion's and the back's bolsters)
              K.box(-0.33, 0.44, z + s2 * 0.205, 0.5, 0.095, 0.09, 0, SEAT2, null, true, o);
              K.plate([bp(0.04, 0.075, z + s2 * hw(0.04)), bp(0.04, 0.075, z + s2 * (hw(0.04) - 0.07)), bp(0.5, 0.075, z + s2 * (hw(0.5) - 0.06)), bp(0.5, 0.075, z + s2 * hw(0.5))], 0.05, SEAT2, o); }
            F([[-0.57, 0.503, z - 0.158], [-0.1, 0.503, z - 0.158], [-0.1, 0.503, z + 0.158], [-0.57, 0.503, z + 0.158]], INS, UP, o);
            F([bp(0.05, 0.053, z - 0.16), bp(0.05, 0.053, z + 0.16), bp(0.5, 0.053, z + 0.105), bp(0.5, 0.053, z - 0.105)], INS, [1, 0.3, 0], o);
            K.plate([bp(0.53, 0.062, z - 0.105), bp(0.53, 0.062, z + 0.105), bp(0.68, 0.062, z + 0.095), bp(0.68, 0.062, z - 0.095)], 0.03, SEAT2, o);   // (the head rest's pad in the back)
            F([bp(0.03, -0.053, z - 0.2), bp(0.03, -0.053, z + 0.2), bp(0.67, -0.053, z + 0.125), bp(0.67, -0.053, z - 0.125)], PL, [-1, -0.2, 0], o);   // (the back's hard shell)
            if (HI) {   // (the quilting's seams; the belt down from its guide by the hoop, its buckle by the console)
              for (const x of [-0.45, -0.33, -0.21]) F([[x - 0.006, 0.505, z - 0.155], [x + 0.006, 0.505, z - 0.155], [x + 0.006, 0.505, z + 0.155], [x - 0.006, 0.505, z + 0.155]], SEAT2, UP, o);
              for (const t of [0.17, 0.29, 0.41]) F([bp(t - 0.006, 0.055, z - hw(t) + 0.085), bp(t - 0.006, 0.055, z + hw(t) - 0.085), bp(t + 0.006, 0.055, z + hw(t) - 0.085), bp(t + 0.006, 0.055, z - hw(t) + 0.085)], SEAT2, [1, 0.3, 0], o);
              K.plate([[-0.8, 0.97, sd * 0.69], [-0.755, 0.97, sd * 0.69], [-0.64, 0.4, sd * 0.66], [-0.685, 0.4, sd * 0.66]], 0.008, [0.12, 0.12, 0.13], o);
              K.box(-0.74, 0.7, sd * 0.672, 0.05, 0.06, 0.016, 0, BRIGHT, null, true, o);
              K.box(-0.5, 0.4, sd * 0.07, 0.035, 0.13, 0.03, 0, PL, [0.75, 0.1, 0.08], true, o); } }
          // the dashboard: the binnacle over the dials (left), the two dials, the bright strip across the face, the vents, the radio, the
          // glovebox's lid; the stack down to the console
          K.box(0.365, 0.925, DZ, 0.15, 0.045, 0.4, 0, PL, null, false, o);
          xr(0.3385, 0.85, DZ, 0.36, 0.14, BLK);
          for (const dz of [-0.085, 0.085]) { const z = DZ + dz, y = 0.85, r = 0.052;
            K.discX(0.337, y, z, r + 0.009, HI ? 12 : 8, BRIGHT, -1, o); K.discX(0.3355, y, z, r, HI ? 12 : 8, CREAM, -1, o);
            F([[0.334, y - 0.005, z - 0.004], [0.334, y + 0.005, z + 0.004], [0.334, y + 0.036, z + (dz < 0 ? 0.026 : -0.018)]], NEEDLE, BK, o);
            if (HI) { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.25 - i * 0.25), c = Math.cos(a), q = Math.sin(a);   // (the scale's ticks, the needle's cap)
                F([[0.3348, y + q * r * 0.7 + c * 0.003, z + c * r * 0.7 - q * 0.003], [0.3348, y + q * r * 0.7 - c * 0.003, z + c * r * 0.7 + q * 0.003], [0.3348, y + q * r * 0.93 - c * 0.003, z + c * r * 0.93 + q * 0.003], [0.3348, y + q * r * 0.93 + c * 0.003, z + c * r * 0.93 - q * 0.003]], BLK, BK, o); }
              K.discX(0.3335, y, z, 0.008, 6, BLK, -1, o); } }
          xr(0.3385, 0.722, 0, 1.4, 0.014, BRIGHT);
          for (const dz of [-0.07, 0.07]) { xr(0.3385, 0.875, dz, 0.11, 0.05, BLK);
            if (HI) for (const y of [0.863, 0.878, 0.893]) xr(0.3375, y, dz, 0.104, 0.004, PL2); }
          xr(0.3385, 0.79, 0, 0.21, 0.065, BLK); xr(0.3375, 0.795, -0.02, 0.1, 0.022, AMB);
          xr(0.3385, 0.8, 0.42, 0.4, 0.11, PL);
          K.box(0.375, 0.42, 0, 0.11, 0.25, 0.26, 0, PL, null, true, o);
          if (HI) { for (const dz of [-0.085, 0.07, 0.092]) K.discX(0.337, 0.779, dz, 0.009, 6, PL2, -1, o);   // (the radio's knobs, the heater's three, the hazard switch)
            for (const dz of [-0.075, 0, 0.075]) { K.discX(0.3185, 0.6, dz, 0.022, 8, PL2, -1, o); K.discX(0.3175, 0.6, dz, 0.012, 6, BLK, -1, o); }
            xr(0.3375, 0.875, 0, 0.022, 0.022, [0.75, 0.1, 0.08]);
            for (const sd of [-1, 1]) { K.discX(0.3385, 0.86, sd * 0.64, 0.042, 10, PL2, -1, o); K.discX(0.3375, 0.86, sd * 0.64, 0.032, 10, BLK, -1, o); }   // (the round vents at the ends)
            xr(0.3375, 0.835, 0.42, 0.06, 0.012, BRIGHT);                                         // (the glovebox's latch)
            xr(0.334, 0.815, DZ, 0.07, 0.02, AMB); }                                               // (the trip display between the dials)
          // the steering wheel (left): a round rim square to its column, three spokes, the hub; the column down into the dashboard
          K.part('body', () => {
            const C = [0.17, 0.82, DZ], ax = [0.885, -0.466], e2 = [0.466, 0.885], R = 0.17, N = HI ? 12 : 8;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            for (let i = 0; i < N; i++) K.bar(at(i / N * Math.PI * 2, R, 0), at((i + 1) / N * Math.PI * 2, R, 0), 0.016, K.lining, { n: HI ? 4 : 3 });   // (the lining's colour: matte, no glint off the rim)
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.03, 0.02), at(a, R - 0.01, 0), 0.012, PL2, { n: 3 });
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.035), 0.044, PL, { n: HI ? 8 : 6, capA: PL2 });
            K.bar(at(0, 0, 0.03), at(0, 0, 0.21), 0.02, D, { n: 3 });
            if (HI) for (const s2 of [-1, 1]) K.bar(at(0, 0, 0.08), [C[0] + ax[0] * 0.06, C[1] + ax[1] * 0.06 + 0.012, C[2] + s2 * 0.15], 0.007, K.lining, { n: 3 });   // (the stalks)
          });
          // the pedals (clutch, brake, the taller accelerator), the driver's foot rest; the floor mats
          for (const [dz, w, y0, h] of [[-0.1, 0.055, 0.31, 0.07], [0, 0.065, 0.31, 0.07], [0.105, 0.04, 0.285, 0.11]]) { const z = DZ + dz;
            F([[0.6, y0, z - w / 2], [0.6, y0, z + w / 2], [0.63, y0 + h, z + w / 2], [0.63, y0 + h, z - w / 2]], PED, [-0.9, 0.3, 0], o);
            if (HI) K.bar([0.632, y0 + h * 0.6, z], [0.68, 0.62, z], 0.008, PL2, { n: 3, part: 'body' }); }
          if (HI) F([[0.52, 0.25, DZ - 0.3], [0.52, 0.25, DZ - 0.2], [0.62, 0.36, DZ - 0.2], [0.62, 0.36, DZ - 0.3]], PED, [-0.9, 0.3, 0], o);
          for (const sd of [-1, 1]) F([[-0.07, 0.242, sd * 0.36 - 0.21], [0.6, 0.222, sd * 0.36 - 0.21], [0.6, 0.222, sd * 0.36 + 0.21], [-0.07, 0.242, sd * 0.36 + 0.21]], MAT, UP, o);
          // the console's top: the gear lever in its gaiter, its knob; the hand brake beside it
          K.cyl([0.2, 0.54, 0], [0.188, 0.615, 0], 0.05, SEAT2, { n: HI ? 8 : 5, r2: 0.015, capA: null, part: 'body' });
          K.bar([0.19, 0.6, 0], [0.176, 0.7, 0], 0.008, BRIGHT, { n: 3, part: 'body' });
          K.box(0.174, 0.692, 0, 0.044, 0.044, 0.044, 0, BLK, BRIGHT, true, o);
          K.cyl([-0.27, 0.55, 0.035], [-0.03, 0.625, 0.035], 0.016, PL, { n: HI ? 6 : 4, capB: BRIGHT, part: 'body' });
          if (HI) { F([[0.1, 0.5415, -0.075], [0.3, 0.5415, -0.075], [0.3, 0.5415, 0.075], [0.1, 0.5415, 0.075]], [0.4, 0.41, 0.43], UP, o);   // (the gate's bright plate, the window switches, the hand brake's boot)
            for (const dz of [-0.05, -0.02]) F([[-0.02, 0.542, dz - 0.011], [0.04, 0.542, dz - 0.011], [0.04, 0.542, dz + 0.011], [-0.02, 0.542, dz + 0.011]], PL2, UP, o);
            K.box(-0.25, 0.54, 0.035, 0.09, 0.03, 0.05, 0, SEAT2, null, true, o); }
          // the doors' cards (on the lining, each going with its door): the cloth insert, the arm rest, the bright pull; Visoki: the map
          // pocket, the speaker's grille
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.79, dir = sd < 0 ? 'z' : '-z', oo = { host }, od = { dir, host };
            K.rect(0.05, 0.63, z, 1.2, 0.48, PL, od);
            K.rect(-0.02, 0.73, z - sd * 0.003, 0.92, 0.15, INS, od);
            K.box(-0.1, 0.6, z - sd * 0.03, 0.56, 0.045, 0.06, 0, PL2, null, true, oo);
            K.rect(0.4, 0.81, z - sd * 0.004, 0.1, 0.026, BRIGHT, od);
            if (HI) { K.box(-0.05, 0.4, z - sd * 0.03, 0.7, 0.1, 0.06, 0, PL2, BLK, true, oo);
              const sp = (r, dzz, col) => { const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pts.push([0.48 + Math.cos(a) * r, 0.52 + Math.sin(a) * r, z - sd * dzz]); } F(pts, col, [0, 0, -sd], oo); };
              sp(0.075, 0.003, PL2); sp(0.06, 0.005, BLK); } }
        }
        for (const sd of [-1, 1]) { const zc = sd * 0.36, x = -0.875, y0 = 0.99, y1 = 1.225, h = 0.18, r = 0.025;   // (a square tube along the hoop's arch)
          K.sweep([[-r, -r], [r, -r], [r, r], [-r, r]], [[x, y0, zc - h], [x, y1 - 0.05, zc - h], [x, y1, zc - h + 0.05], [x, y1, zc + h - 0.05], [x, y1 - 0.05, zc + h], [x, y0, zc + h]],
            BRIGHT, { part: 'body', noCrush: true, noDent: true });
        }
        // ---- the engine's bay (the inner block: drawn once a part is off): the transverse naturally aspirated twin-cam four, a little to the
        //      right with its gearbox on the left end. The block and the head, the two red cam covers, the intake behind (the plenum, its
        //      four runners, the air hose from the filter), the exhaust's four pipes in front, the belt's drive on the right end; round it
        //      the radiator with its fan and the top hose, the battery in the nose, the brake fluid's reservoir, the strut tops, the
        //      firewall, the nose's support panel with its aprons and rails. Visoki: the coils over the plugs with their loom, the oil's
        //      filler and dipstick, the fuel rail, the throttle body, the exhaust's collector, down pipe and heat shield, the alternator,
        //      the bottom hose, the radiator's tank and fins, the fan's blades, the brake servo with its line, the coolant's and the washer's
        //      tanks, the fuse box, the battery's terminals and cable, the ECU on the plenum, the gear's cable, the strut nuts. The garage's
        //      hidden parts keep their places (K.deli: the battery, the filter and the ECU swapped for them; the turbo hangs on the exhaust's
        //      pipes, a twin's second one by the radiator's core) ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = !!K.hi, od = (dir) => Object.assign({ dir }, IN);
          const AL = [0.56, 0.57, 0.6], IRON = [0.34, 0.35, 0.37], CAM = [0.6, 0.12, 0.1], EX = [0.42, 0.34, 0.29], BL = [0.08, 0.08, 0.09], BL2 = [0.16, 0.16, 0.18], HOSE = [0.09, 0.09, 0.1], TANK = [0.88, 0.89, 0.86], RD = [0.66, 0.1, 0.08];
          const Z = [-0.12, -0.007, 0.107, 0.22];   // (the four cylinders)
          const disc = (x, y, z, r, n, col) => { const q = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; q.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]); } F(q, col, [0, 0, 1], IN); };
          K.box(1.36, 0.27, 0.05, 0.26, 0.35, 0.5, 0, IRON, null, true, IN);                                              // the block
          K.box(1.37, 0.62, 0.05, 0.25, 0.12, 0.49, 0, AL, null, true, IN);                                               // the head
          for (const x of [1.3, 1.44]) K.box(x, 0.74, 0.05, 0.09, 0.06, 0.48, 0, CAM, null, true, IN);                    // the cam covers
          K.cyl([1.36, 0.43, -0.2], [1.36, 0.41, -0.48], 0.15, AL, inn(6, { r2: 0.09, capA: null }));            // the gearbox
          K.cyl([1.06, 0.61, -0.17], [1.06, 0.61, 0.27], 0.05, AL, inn(5, { capA: null }));                                  // the intake's plenum
          for (const z of Z) { K.bar([1.075, 0.62, z], [1.26, 0.68, z], 0.024, AL, inn(hi ? 4 : 3));                      // its runners
            K.bar([1.48, 0.68, z], [1.56, 0.49, 0.05 + (z - 0.05) * 0.45], 0.022, EX, inn(hi ? 4 : 3)); }                 // the exhaust's pipes
          K.bar([1.17, 0.63, -0.36], [1.06, 0.6, hi ? -0.225 : -0.17], 0.036, HOSE, inn(hi ? 4 : 3));                    // the filter's hose
          F([[1.3, 0.3, 0.312], [1.42, 0.3, 0.312], [1.45, 0.54, 0.312], [1.17, 0.47, 0.312], [1.17, 0.4, 0.312]], BL, [0, 0, 1], IN);   // the belt, its pulleys
          for (const [x, y, r] of [[1.36, 0.36, 0.068], [1.41, 0.52, 0.042], [1.205, 0.435, 0.036]]) disc(x, y, 0.316, r, hi ? 8 : 5, AL);
          K.deli('akumulator', () => { K.box(1.72, 0.187, 0.44, 0.2, 0.17, 0.14, 0, BL, BL2, true, IN);
            if (hi) for (const dx of [-0.065, 0.065]) K.cyl([1.72 + dx, 0.357, 0.41], [1.72 + dx, 0.375, 0.41], 0.013, dx < 0 ? RD : BL2, inn(3, { capA: null })); });
          K.deli('filter_zraka', () => K.cyl([1.17, 0.6, -0.42], [1.17, 0.74, -0.42], 0.085, BL2, inn(hi ? 8 : 6, { capA: null, capB: [0.62, 0.63, 0.66] })));
          K.deli('cip', () => { if (hi) K.box(1.03, 0.659, 0.11, 0.11, 0.03, 0.13, 0, [0.66, 0.67, 0.7], null, true, IN); });
          for (const id of ['turbo', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: mounts)
          K.box(1.8, 0.21, -0.01, 0.05, 0.38, 0.7, 0, [0.42, 0.44, 0.47], null, true, IN);                               // the radiator's core, its fan
          K.discX(1.772, 0.41, -0.19, 0.155, hi ? 10 : 7, BL, -1, IN);
          K.bar([1.776, 0.55, -0.31], [1.58, 0.555, -0.3], 0.024, HOSE, inn(hi ? 4 : 3)); K.bar([1.58, 0.555, -0.3], [1.44, 0.64, -0.17], 0.024, HOSE, inn(hi ? 4 : 3));   // the top hose
          K.box(0.83, 0.79, -0.36, 0.09, 0.075, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, IN);                 // the brake fluid's reservoir
          K.rect(0.768, 0.58, 0, 1.12, 0.66, K.shade(P, 0.5), od('x'));                                                   // the firewall
          for (const sd of [-1, 1]) { K.box(1.15, 0.64, sd * 0.6, 0.14, 0.075, 0.13, 0, K.shade(P, 0.55), K.shade(P, 0.7), true, IN);   // the strut tops
            K.rect(1.66, 0.42, sd * 0.655, 0.1, 0.34, K.shade(P, 0.55), od(sd < 0 ? 'z' : '-z'));                         // the aprons, the rails' tops
            K.rect(1.6, 0.31, sd * 0.525, 0.3, 0.07, K.shade(P, 0.62), od('y')); }
          K.rect(1.832, 0.225, -0.01, 0.8, 0.05, [0.15, 0.15, 0.16], od('x'));                                            // the cross member under the radiator
          if (hi) {
            for (const z of Z) K.box(1.37, 0.74, z, 0.045, 0.075, 0.05, 0, BL, BL2, true, IN);                        // the coils
            K.bar([1.21, 0.705, -0.16], [1.21, 0.705, 0.26], 0.012, K.chrome, inn(4));                                    // the fuel rail
            K.bar([1.37, 0.822, -0.14], [1.37, 0.822, 0.25], 0.007, HOSE, inn(3));   // the coils' loom
            K.cyl([1.44, 0.8, 0.2], [1.44, 0.825, 0.2], 0.028, BL, inn(4, { capA: null, capB: [0.9, 0.7, 0.12] }));       // the oil's filler, the dipstick
            K.bar([1.505, 0.42, 0.16], [1.512, 0.79, 0.16], 0.005, [0.9, 0.7, 0.12], inn(3));
            K.cyl([1.06, 0.61, -0.17], [1.06, 0.61, -0.235], 0.04, K.chrome, inn(6, { capA: null, capB: null }));                     // the throttle body
            K.cyl([1.56, 0.5, -0.05], [1.56, 0.5, 0.15], 0.034, EX, inn(5)); K.bar([1.56, 0.49, 0.05], [1.53, 0.27, 0.05], 0.03, EX, inn(4));   // the collector, the down pipe
            F([[1.5, 0.735, -0.15], [1.5, 0.735, 0.25], [1.575, 0.665, 0.24], [1.575, 0.665, -0.14]], K.chrome, [0.7, 0.7, 0], IN);   // the heat shield
            K.cyl([1.205, 0.435, 0.17], [1.205, 0.435, 0.3], 0.052, AL, inn(6, { capA: null }));                          // the alternator
            K.bar([1.776, 0.27, 0.27], [1.6, 0.33, 0.2], 0.024, HOSE, inn(4)); K.bar([1.6, 0.33, 0.2], [1.48, 0.4, 0.2], 0.024, HOSE, inn(4));   // the bottom hose
            K.box(1.8, 0.59, -0.01, 0.054, 0.03, 0.66, 0, BL, null, true, IN);                                           // the radiator's tank, the fins
            for (const y of [0.29, 0.36, 0.43, 0.5]) K.rect(1.8265, y, -0.01, 0.66, 0.014, [0.12, 0.12, 0.13], od('x'));
            for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, q = (r, t) => [1.769, 0.41 + Math.sin(a) * r + Math.cos(a) * t, -0.19 + Math.cos(a) * r - Math.sin(a) * t];
              F([q(0.03, -0.016), q(0.135, -0.03), q(0.135, 0.022), q(0.03, 0.016)], [0.3, 0.3, 0.32], [-1, 0, 0], IN); }   // the fan's blades, its hub
            K.discX(1.766, 0.41, -0.19, 0.036, 8, IRON, -1, IN);
            K.cyl([0.768, 0.69, -0.36], [0.85, 0.69, -0.36], 0.1, BL, inn(8, { r2: 0.085, capA: null })); K.cyl([0.85, 0.745, -0.36], [0.97, 0.745, -0.36], 0.02, AL, inn(4, { capA: null }));   // the brake servo, its cylinder, the line
            K.bar([0.95, 0.745, -0.36], [0.785, 0.56, -0.22], 0.005, K.chrome, inn(3));
            K.box(0.835, 0.66, 0.43, 0.13, 0.13, 0.15, 0, TANK, null, true, IN); K.cyl([0.835, 0.79, 0.43], [0.835, 0.815, 0.43], 0.026, BL, inn(5, { capA: null }));   // the coolant's tank, its hose
            K.bar([0.88, 0.68, 0.36], [1.27, 0.58, 0.31], 0.011, HOSE, inn(3));
            K.box(1.6, 0.31, 0.61, 0.11, 0.24, 0.09, 0, TANK, null, true, IN); K.cyl([1.6, 0.55, 0.61], [1.6, 0.575, 0.61], 0.022, [0.12, 0.3, 0.62], inn(5, { capA: null }));   // the washer's
            K.box(1.6, 0.44, -0.615, 0.13, 0.08, 0.08, 0, BL, BL2, true, IN);                                             // the fuse box
            K.bar([1.655, 0.37, 0.41], [1.52, 0.31, 0.3], 0.008, RD, inn(3));   // the battery's cable
            K.bar([1.3, 0.56, -0.3], [0.77, 0.5, -0.1], 0.007, HOSE, inn(3));   // the gear's cable
            for (const sd of [-1, 1]) K.cyl([1.15, 0.715, sd * 0.6], [1.15, 0.728, sd * 0.6], 0.03, AL, inn(4, { capA: null }));  // the strut nuts
          }
        }
        // ---- the folded roof in the boot (seen once a part is off: its two panels stacked) ----
        K.plate([[-0.95, 0.86, -0.62], [-0.95, 0.86, 0.62], [-1.62, 0.8, 0.62], [-1.62, 0.8, -0.62]], 0.02, P, { inner: true, part: 'body' });
        K.plate([[-1.0, 0.92, -0.6], [-1.0, 0.92, 0.6], [-1.58, 0.88, 0.6], [-1.58, 0.88, -0.6]], 0.02, D, { inner: true, part: 'body' });
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). A
        //      transverse engine and front drive: no shaft under the cabin. From the nose: the pan under the bumper, the bay's between
        //      the wheel houses with the sump and the gearbox hanging through it, the two unequal half shafts from the differential to
        //      the hubs, the lower arms; the cabin's pan between the sills, just under the cabin's floor and its mats (an open car: it
        //      must not show in the cockpit), its low tunnel under the console with the exhaust in it, the tank behind the seats; an open
        //      car's stiffeners: a cross of flat steel under the cabin's floor and one under the boot, where a hatch has its spare
        //      wheel's well (the folded roof lies over it); the pan rising over the twist beam and its trailing arms, the exhaust over
        //      the beam to the silencer across the tail (that one goes with the rear bumper, as the garage's; not drawn under a garage
        //      exhaust: that one brings its own drum, mounts.auspuh). No springs, dampers or anti-roll bars here: the garage's stand in
        //      their places (mounts.vzmeti, amortizerji, stabilizatorji).
        //      Visoki: the gearbox apart from the sump with the differential's housing, the sump's guard and plug, the subframe with
        //      the arms' rear legs, the rack with its boots and track rods, the shafts' boots, the flex joint, the catalyst and the flat
        //      middle silencer with the tunnel's heat shield and the rubber hangers, the tank's straps and filler, the fuel and brake
        //      lines, the hand brake's cables, the beam's bushes and spring seats, the crosses' middle plates and bolts, the floor's ribs ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], TNK = [0.13, 0.13, 0.14], BRC = [0.27, 0.28, 0.3], PLT = [0.16, 0.16, 0.17];
          const WZ = 0.56, SW = 0.75, TW = 0.11, hi = K.hi, DN = [0, -1, 0];   // (WZ: the wheel houses' inner walls; SW: the sills' inner edges; TW: the tunnel's half width)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * (out || DN)[0] + n[1] * (out || DN)[1] + n[2] * (out || DN)[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, w0, x1, y1, w1, col) => fc([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col || PAN);   // (a strip of the floor from x0 to x1, its half widths, seen from below)
          const flat = (a, b, w, col) => fc([[a[0], a[1], a[2] - w], [b[0], b[1], b[2] - w], [b[0], b[1], b[2] + w], [a[0], a[1], a[2] + w]], col);   // (a flat bar from a to b, 2 w wide across the car)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const fy = (x) => 0.203 + (0.78 - x) * 0.057 / 1.735;   // (the cabin's pan: rising to the rear with the sills, under the mats' 0.222 .. 0.242)
          const ty = (x) => 0.278 + (0.78 - x) * 0.012 / 1.735;   // (the tunnel's top)
          K.part('body', () => {
            pan(1.52, 0.235, 0.6, 1.65, 0.196, 0.68); pan(1.65, 0.196, 0.41, 1.85, 0.136, 0.41);   // under the nose to the bumper's foot
            for (const sd of [-1, 1]) fc([[1.65, 0.196, sd * 0.45], [1.65, 0.196, sd * 0.68], [1.84, 0.139, sd * 0.45]], PAN);   // its corners, a slot for the front brakes' air inside each (the garage's canards are fixed over it, mounts.aero w)
            pan(0.86, 0.235, WZ, 1.52, 0.235, WZ);   // the bay's, between the wheel houses
            for (const sd of [-1, 1]) { fc([[0.86, 0.235, sd * TW], [0.78, fy(0.78), sd * TW], [0.78, fy(0.78), sd * WZ], [0.86, 0.235, sd * WZ]], PAN);   // the step down to the cabin's
              fc([[0.78, fy(0.78), sd * TW], [-0.955, 0.26, sd * TW], [-0.955, 0.26, sd * SW], [0.78, fy(0.78), sd * SW]], PAN);   // the cabin's, either side of the tunnel
              fc([[0.86, 0.235, sd * TW], [0.78, fy(0.78), sd * TW], [0.78, ty(0.78), 0], [0.86, 0.278, 0]], PAN2);   // the tunnel
              fc([[0.78, fy(0.78), sd * TW], [-0.955, 0.26, sd * TW], [-0.955, 0.29, 0], [0.78, ty(0.78), 0]], PAN2); }
            pan(-1.08, 0.33, WZ, -0.955, 0.26, WZ); pan(-1.685, 0.33, WZ, -1.08, 0.33, WZ); pan(-1.92, 0.33, 0.52, -1.685, 0.33, 0.7);   // rising over the rear axle; between the wheel houses, under the boot; the tail
            for (const sd of [-1, 1]) { flat([0.56, fy(0.56) - 0.006, sd * 0.64], [-0.36, fy(-0.36) - 0.006, -sd * 0.64], 0.035, BRC);   // the crosses that stiffen an open car: the cabin's
              flat([-1.17, 0.326, sd * 0.42], [-1.66, 0.326, -sd * 0.42], 0.035, BRC); }   // the boot's
            if (hi) { tub(1.24, 1.56, -0.02, 0.2, 0.185, 0.235, 0.015, ALU2, PLT);   // the sump (its guard's plate under it)
              tub(1.28, 1.5, 0.42, 0.11, 0.19, 0.235, 0.02, ALU);   // the gearbox, on the engine's end
              K.cyl([1.2, 0.222, 0.2], [1.2, 0.222, 0.34], 0.05, ALU, { n: 8 }); }   // the differential's housing behind it
            else tub(1.24, 1.56, 0.16, 0.36, 0.188, 0.235, 0.018, ALU2);   // the sump and the gearbox on its end
            for (const sd of [-1, 1]) { const zi = sd < 0 ? 0.16 : 0.36, A = [1.2, 0.214, zi], H = [1.15, 0.28, sd * 0.63];   // the half shafts: the long one under the sump's back, the short one out of the gearbox
              if (hi) K.bar(A, H, 0.016, STL, { n: 5 }); else fc([[A[0] - 0.016, A[1], A[2]], [H[0] - 0.016, H[1], H[2]], [H[0] + 0.016, H[1], H[2]], [A[0] + 0.016, A[1], A[2]]], STL);
              fc([[1.21, 0.216, sd * 0.38], [1.14, 0.206, sd * 0.64], [0.9, 0.222, sd * 0.4]], STL);   // the lower arms (pressed, L-shaped: the leg back to the subframe)
              if (hi) K.bar([-0.9, 0.235, sd * 0.5], [-1.32, 0.29, sd * 0.61], 0.024, STL, { n: 4 }); else flat([-0.9, 0.235, sd * 0.5], [-1.32, 0.29, sd * 0.61], 0.03, STL); }   // the rear trailing arms
            K.cyl([-1.1, 0.262, -0.53], [-1.1, 0.262, 0.53], 0.025, STL, { n: hi ? 6 : 3, capA: null, capB: null });   // the twist beam between them
            // the exhaust in the tunnel (its top under the cabin's floor, over it only inside the console), over the beam to the tail's left
            if (hi) { K.cyl([0.95, 0.25, 0], [-0.29, 0.243, 0], 0.02, EXH, { n: 6, capA: null, capB: null });
              for (const [a, b] of [[[-0.29, 0.243, 0], [-0.955, 0.25, 0]], [[-0.955, 0.25, 0], [-1.05, 0.308, -0.1]], [[-1.05, 0.308, -0.1], [-1.2, 0.306, -0.32]], [[-1.2, 0.306, -0.32], [-1.78, 0.3, -0.32]]]) K.bar(a, b, 0.02, EXH, { n: 5 }); }
            else { K.cyl([0.86, 0.246, 0], [-0.955, 0.25, 0], 0.02, EXH, { n: 3, capA: null, capB: null });
              fc([[-0.955, 0.248, -0.022], [-1.78, 0.3, -0.322], [-1.78, 0.3, -0.278], [-0.955, 0.248, 0.022]], EXH); }
            if (hi) tub(-0.84, -0.5, 0.41, 0.24, 0.218, 0.256, 0.02, TNK, PLT);   // the tank behind the seats, beside the tunnel (Normalni: its foot and its ends)
            else { fc([[-0.84, 0.218, 0.17], [-0.5, 0.218, 0.17], [-0.5, 0.218, 0.65], [-0.84, 0.218, 0.65]], PLT);
              for (const [x, e] of [[-0.84, -0.02], [-0.5, 0.02]]) fc([[x, 0.218, 0.17], [x, 0.218, 0.65], [x + e, 0.256, 0.67], [x + e, 0.256, 0.15]], TNK, [e, 0, 0]); }
            if (hi) { const L = (x) => fy(x) - 0.004;   // (the lines' height along the cabin's pan)
              tub(0.87, 0.93, 0, 0.5, 0.208, 0.235, 0.01, STL);   // the subframe's cross-member under the bulkhead
              for (const sd of [-1, 1]) {
                tub(0.94, 1.26, sd * 0.33, 0.03, 0.21, 0.235, 0.008, STL);   // its legs forward
                K.cyl([0.99, 0.224, sd * 0.26], [0.992, 0.226, sd * 0.36], 0.024, RUB, { n: 5, capA: null, capB: null, r2: 0.012 });   // the rack's boots, the track rods
                K.bar([0.992, 0.226, sd * 0.36], [1.04, 0.25, sd * 0.62], 0.008, STL, { n: 3 });
                K.cyl([1.2, 0.214, sd < 0 ? 0.1 : 0.36], [1.197, 0.217, sd < 0 ? 0.01 : 0.42], 0.04, RUB, { n: 6, capA: null, capB: null, r2: 0.022 });   // the shafts' boots
                K.cyl([1.158, 0.27, sd * 0.53], [1.151, 0.279, sd * 0.61], 0.022, RUB, { n: 6, capA: null, capB: null, r2: 0.042 });
                K.cyl([-0.9, 0.235, sd * 0.46], [-0.9, 0.235, sd * 0.54], 0.034, RUB, { n: 6 });   // the trailing arms' bushes
                K.cyl([-1.3, 0.262, sd * 0.47], [-1.3, 0.27, sd * 0.47], 0.06, STL, { n: 8, capB: null });   // the spring seats on the arms
                K.bar([-1.1, 0.262, sd * 0.48], [-1.26, 0.282, sd * 0.56], 0.014, STL, { n: 3 });   // (the beam's gussets)
                K.bar([1.1, 0.229, sd * 0.2], [1.1, 0.229, sd * 0.55], 0.005, CU, { n: 3 }); K.bar([-1.0, 0.281, sd * 0.3], [-1.24, 0.322, sd * 0.55], 0.005, CU, { n: 3 });   // the brake lines to the wheels
                K.bar([-0.42, L(-0.42), sd * 0.13], [-0.94, L(-0.94), sd * 0.56], 0.006, RUB, { n: 3 });   // the hand brake's cables
                tub(-0.12, 0.32, sd * 0.6, 0.02, L(0.32) - 0.002, fy(-0.12), 0.012, PAN2); tub(0.42, 0.7, sd * 0.3, 0.02, L(0.7) - 0.002, fy(0.42), 0.012, PAN2);   // the floor's pressed ribs, round the cross
                for (const [x, z, y] of [[0.53, 0.6, fy(0.53) - 0.006], [-0.33, 0.6, fy(-0.33) - 0.006], [-1.19, 0.39, 0.326], [-1.64, 0.39, 0.326]]) fc([[x - 0.014, y - 0.003, sd * z], [x, y - 0.003, sd * z - 0.014], [x + 0.014, y - 0.003, sd * z], [x, y - 0.003, sd * z + 0.014]], ALU2); }   // the crosses' bolts
              const mid = (x, y, l, w, o) => fc([[x - l, y, 0], [x, y + (o || 0), -w], [x + l, y, 0], [x, y - (o || 0), w]], BRC);   // the crosses' middle plates
              mid(0.1, fy(0.1) - 0.008, 0.1, 0.13); mid(-1.415, 0.3235, 0.1, 0.11);
              K.cyl([0.99, 0.224, -0.26], [0.99, 0.224, 0.26], 0.015, ALU2, { n: 5, capA: null, capB: null });   // the steering rack
              K.box(1.4, 0.178, -0.02, 0.24, 0.008, 0.3, 0, [0.22, 0.22, 0.235], null, false);   // the sump guard's raised middle
              K.cyl([1.3, 0.176, -0.12], [1.3, 0.186, -0.12], 0.014, STL, { n: 5 });   // the drain plug
              K.cyl([0.95, 0.25, 0], [0.84, 0.249, 0], 0.028, STL, { n: 6 });   // the flex joint
              K.cyl([0.72, 0.248, 0], [0.46, 0.247, 0], 0.036, EXH, { n: 8, r2: 0.036 });   // the catalyst
              K.box(-0.32, 0.208, 0, 0.4, 0.049, 0.15, 0, EXH, K.shade(EXH, 0.85), true);   // the flat middle silencer
              for (const sd of [-1, 1]) { const sy = (x, z) => ty(x) + (fy(x) - ty(x)) * z / TW - 0.003; fc([[0.77, sy(0.77, 0.1), sd * 0.1], [-0.08, sy(-0.08, 0.1), sd * 0.1], [-0.08, sy(-0.08, 0.03), sd * 0.03], [0.77, sy(0.77, 0.03), sd * 0.03]], ALU); }   // the tunnel's heat shield
              for (const [x, y, z] of [[0.2, 0.228, 0.05], [-0.66, 0.232, -0.05], [-1.5, 0.296, -0.37]]) K.box(x, y, z, 0.03, 0.036, 0.02, 0, RUB, null, false);   // the rubber hangers
              for (const x of [-0.76, -0.58]) fc([[x - 0.014, 0.216, 0.15], [x + 0.014, 0.216, 0.15], [x + 0.014, 0.216, 0.67], [x - 0.014, 0.216, 0.67]], STL);   // the tank's straps
              K.bar([-0.8, 0.246, 0.56], [-1.0, 0.32, 0.555], 0.022, TNK, { n: 4 });   // its filler, up into the wheel house
              K.bar([-0.5, L(-0.5), 0.2], [0.78, L(0.78), 0.2], 0.006, TNK, { n: 3 }); K.bar([0.78, L(0.78), 0.2], [0.9, 0.234, 0.2], 0.006, TNK, { n: 3 });   // the fuel line to the engine
              K.bar([-1.0, 0.281, -0.3], [-1.0, 0.281, 0.3], 0.005, CU, { n: 3 }); K.bar([-1.0, 0.281, -0.2], [-0.955, L(-0.955), -0.2], 0.005, CU, { n: 3 });   // the brake line along the floor
              K.bar([-0.955, L(-0.955), -0.2], [0.78, L(0.78), -0.2], 0.005, CU, { n: 3 }); K.bar([0.78, L(0.78), -0.2], [1.1, 0.229, -0.2], 0.005, CU, { n: 3 });
            }
          }, { sub: 'dno', noCrush: true });
          if (!(K.fitted && K.fitted.auspuh)) K.part('bumperR', () => {
            K.cyl([-1.83, 0.3, -0.42], [-1.83, 0.3, 0.22], 0.045, EXH, { n: hi ? 8 : 3 });   // the silencer across the tail, the stock pipe out by its left end
            if (hi) { for (const z of [-0.28, 0.08]) K.box(-1.83, 0.252, z, 0.1, 0.078, 0.02, 0, STL);   // its straps
              K.bar([-1.83, 0.3, -0.42], [-1.78, 0.274, -0.48], 0.03, EXH, { n: 4 }); }   // the elbow into the tail pipe
          }, { sub: 'dno' }); }
      },
    },
  });
})();
