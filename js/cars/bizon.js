/* Vehicle 'bizon' — BIZON 70: a 1970 big-block open sports-racer (Can-Am style). Signature features: 1) a low open body with the driver
   in a small screen, 2) a high wing on tall struts over the engine, 3) big intakes behind the roll hoop, 4) fat rear tyres under bulging
   rear wings, 5) a wide flat nose. L 4.20 W 2.05 H 1.00, wheelbase 2.40, overhangs F 0.95 R 0.85 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'bizon', name: 'BIZON 70', cat: 'dirkalni', ord: 6, drive: 'MR',
    desc: 'Odprt dirkalnik iz leta 1970 z velikim motorjem in visokim krilom na nosilcih.',
    sipe: [{ id: 'W', g: 0, lx: 0.13, lz: 0, k: 'W' }, { id: 'QL', g: 2, lx: 0.05, lz: -0.5, k: 'QL' }, { id: 'QR', g: 3, lx: 0.05, lz: 0.5, k: 'QR' }],   // (odprt dirkalnik: en ovit vetrobran v treh delih, srednji in oba bočna zavihka; zadnje in strešne šipe nima)
    phys: { mass: 750, a: 1.15, b: 1.25, kI: 1.15, kw: 550, redline: 7500, idle: 1000, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 3.24, rw: 0.34, cDrag: 0.55, len: 4.2, wid: 2.05, steerMax: 0.56,
      tracK: 1.3, brakeK: 1.15, spinK: 0.12, aero: 0.0001, loose: 0.66 },
    arc: { amax: 1.9, kv: 2.6, rmin: 4.8 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.12, pwr: 0.07, out: 1.05, turn: 1.15, w: 0.97, tv: 0.7 },   // (the MR layer: quick turn-in, lift rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 10, grip: 10, weight: 10, drift: 4 },
    price: 90000, pk: 'unl', field: ['bizon'],
    snd: { kind: 'v8fp', hz: 0.85, loud: 1.3 },
    expect: { t100: [2.47, 2.9], vmax: [303, 322], latG: [2.62, 2.72], d100: [19.9, 22] },
    partNames: { nose: 'nose section', cover: 'engine cover', tailL: 'left tail lamps', tailR: 'right tail lamps' },
    parts: { set: 'none', ht: 1, y0: 0.12,
      extra: {
        // (h: each piece's real thickness lying on the road: the nose with its deck and the radiator's mouth, the clamshell with the rear
        // wings' bulges, the wing on its tall struts, a fender's flank with its bulge)
        nose: { z: 0, th: 0.55, m: 9, rW: 0.45, h: 0.14, lx: 0.7, lz: 0, f: 0.455, df: 0.3 },
        cover: { z: 1, th: 0.7, m: 10, rW: 0.45, h: 0.24, lx: -0.66, lz: 0, f: 0.59 },
        wing: { y: 1.08, lx: -0.85, h: 0.22 },
        fenderL: { lx: 0.53, lz: -0.88, f: 0.56, h: 0.16 },
        fenderR: { lx: 0.53, lz: 0.88, f: 0.56, h: 0.16 },
        // (as KOLIBRI's: each side's two round tail lamps a part of its own, mounted on the engine cover (they go with it); a hit on their
        // corner knocks them out)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.12, h: 0.05, lx: -1.0, lz: -0.57, y: 0.53, on: 'cover' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.12, h: 0.05, lx: -1.0, lz: 0.57, y: 0.53, on: 'cover' },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the rear deck, in the wing's part (in place of the high wing on its
    // tall struts); the rims. No head lamps (an open sports-racer: none), so no place for the garage's. 28 of the 38 (docs/deli.md,
    // Dirkalni): no lamps or indicators in front, no bonnet in front (the nose's deck carries the start number and the outlet; the garage's cover top on the rear clamshell's deck: hauba), no roof, doors
    // (the tub's flanks one piece with it), boot lid or windows (the screen a hand high: tinted, but no sun strip), no aerial, no rally
    // lamps; the air filter (the stacks open stock) a box in the left pod beside the head (clear of it, the alternator and the brace), its duct over the rocker cover to a plenum that takes the stacks' place. The mirrors (none stock) on the shoulders beside the screen, the fuel cap on the tub's
    // flank, the exhaust's tips where the megaphones end
    mounts: {
      krilo: { x: -1.9, w: 0.8, part: 'wing' },
      hauba: { x0: -1.62, x1: -0.6, w: 0.4, rel: true, cells: 3, part: 'cover', knees: [-1.25, -0.89], lift: 0.003, bulge: 0.5, twin: { z: 0.29, k: 0.5, vz: 0.29, vx: -1.38 } },   // (the rear clamshell's deck between the wings' humps, from behind the cockpit to the wing's pylons)
      platisca: {},
      // (sklop 2 · spredaj) the kit on the nose's and the tail's feet, its skirts between the arches; the grille in the radiator's mouth
      // under the nose's leading edge (in the nose: none stock, the mouth black)
      aero: { xf: 2.1, xr: -2.1, w: 0.8, yf: 0.13, yr: 0.34, sill: [-0.89, 0.79], ws: 0.93, wsF: 0.98, wsR: 1.025, ys: 0.12, canY: 0.17, archIn: 0, exh: [0.33, 0.072], partF: 'nose', partR: 'cover' },
      maska: { x: 2.104, y0: 0.172, lean: 0, yc: 0.172, w: 0.8, h: 0.07, part: 'nose' },
      // (sklop 2 · zadaj) the tail lamps' room where the two round lamps a side are, in their parts on the cover; the megaphones' tips;
      // the tow points on the nose's and the tail panel's faces; the flaps behind the wheels
      zadnje_luci: { x: -2.084, zc: 0.58, yc: 0.53, w: 0.14, h: 0.3, s: 0.67, shape: [[-0.13, 0.05], [-0.13, -0.05], [0.13, -0.05], [0.13, 0.05]], hosts: ['tailL', 'tailR'] },
      // the megaphones' ends through the tail panel's foot (one a side: the garage's tips in their place), the silencer across under
      // the tail at the gearbox, the pipes from the headers' ends
      auspuh: { x: -2.16, y: 0.35, z: 0.33, r: 0.072, len: 0.2, part: 'body', drum: 0.27, pipe: 0.31, pipeX: -1.7, valve: true },
      vlecne_kljuke: { f: [2.1, 0.2, 0.45], r: [-2.104, 0.42, 0.3], partF: 'nose', partR: 'cover' },
      lovilci_blata: { x: [0.72, -1.65], z: [0.75, 0.98], y: [0.36, 0.14], parts: ['fenderL', 'fenderR', 'cover', 'cover'] },
      // (sklop 2 · bok) the mirrors on the body's shoulders beside the screen (none stock: small round race mirrors on their stalks);
      // the brakes and the nuts on the wheels
      ogledala: { x: 0.4, y: 0.72, z: 0.9, w: 0.03, h: 0.07, d: 0.11, z0: 0.86 },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 },
      // (sklop 3 · barve) the stripes down the nose and the rear deck (not over the open cockpit); the decals on the fenders' and the rear
      // wings' flanks (clear of the roundels and the oil cooler's intakes) and on the nose's deck ahead of the screen; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},   // (the tint: the perspex screen's, smoked or coloured as they were)
      crte: { z: [0.2, 0.4], x: [[0.5, 2.05], [-2.05, -0.62]], fit: true },
      nalepke: { side: [[0.55, 1.45], [0.82, 1.45], [0.2, 0.6]], y: [0.3, 0.62], hood: { x: [0.5, 0.82], z: [0.2, 0.5] } },
      celjusti: { r: [0.1, 0.18], a: [70, 125] },
      // the fuel cap on the tub's right flank, between the oil cooler's intake and the number roundel (none stock)
      zamasek: { x: -0.31, y: 0.46, z: 0.936, r: 0.04 },
      // (sklop 3 · skriti deli) the big-block's bay under the cover: the battery and the control box on the bay's floor between the
      // bulkhead and the block, the turbo low beside the right bank, the air filter in the left pod beside the left bank (to: its duct's end in the plenum's side); the struts at the wheels, the bars on the floor
      filter_zraka: { x: -0.95, y: 0.45, z: -0.48, to: [-0.84, 0.6, -0.165], twin: [-0.02, 0.12] }, akumulator: { x: -0.52, y: 0.17, z: -0.24 }, turbo: { x: -0.75, y: 0.3, z: 0.35, twin: [0, 0.095], ic: [-0.61, 0.22, 0.25] }, cip: { x: -0.76, y: 0.55, z: 0.24 },
      vzmeti: { in: 0.22, top: 0.6, seat: [0.22, 0.31] }, amortizerji: { in: 0.22, top: 0.6 }, stabilizatorji: { in: 0.4, floor: 0.14 }, dim_gum: { w: 0.4 },
    },
    // the look (KIT API v1, render.js; look units = metres): low and wide, two lofts: the main one from the cockpit's rear bulkhead to the
    // nose (the cockpit open between its bulkheads, lined and floored, the scuttle under the screen, the wide flat nose ending in a wedge)
    // and the rear body (unlined: a few faces of the lining's colour under it); a flat deck over each axle (a loft's crown much under its
    // crests there would turn inside out) with a bulge skinned on it over each wheel: the front fenders' and, back to the tail panel, the
    // rear wings' over the fat rear tyres. Its parts: the front fenders' flanks with their bulges ('fenderL' / 'fenderR'), the nose (all
    // of it ahead of the front arches and the deck between the fenders back to the screen, the radiator's mouth in its leading edge:
    // 'nose'), the whole rear body (the engine cover, the rear wings, the tail panel with the oil cooler's mesh and the lamps: 'cover',
    // a clamshell hinged at the tail), the high wing on its two tall struts ('wing'). In 'body': the tub's flanks with the number
    // roundels, the wrap-around screen, the driver (a lean one of skins and bars) and his seat, the roll hoop with its headrest, the V8's
    // eight chrome intake stacks standing out of the cover, the megaphones and the gearbox under the tail. Inside (seen once a part is
    // off): the big-block V8 under the stacks (block, sump, heads and rocker covers, the manifold, four primaries a side into the
    // megaphones, bell housing and transaxle, pump, alternator, distributor, coil, starter, the dry sump's tank and filter, the header
    // tank, the battery on its tray; on Visoki the leads, lines, belt, braces, the oil cooler), the rear beam the struts stand on, the
    // drive shafts, the radiator in the nose with its pipes, the front wishbones. The livery: the paint; a stripe down the nose and the deck, the nose's leading edge and the wing's plank
    // in the stripe colour; white number roundels
    look: {
      body: { len: 4.2, wid: 2.05, roofY: 1.0, wz: 0.21,
        //       x      w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.1, 0.88, 0.34, 0.52, 0.8, 0.64, -0.03, 'b', 0.04],     // the tail: the rear panel (the cap: its lamps, dark under them)
          [-1.61, 1.02, 0.2, 0.69, 0.94, 0.735, -0.02, 'b', 0.06],         // the rear arch's back end (the rear wings bulge over it: their skins)
          [-1.25, 1.025, 0.14, 0.715, 0.96, 0.75, -0.025, 'b', 0.06],      // over the rear axle: the deck between the rear wings
          [-0.89, 1.02, 0.13, 0.69, 0.94, 0.735, -0.02, 'b', 0.06],        // the rear arch's front end
          [-0.4, 0.93, 0.12, 0.57, 0.56, 0.665, 0, 'r', 0.06],             // the cockpit's rear bulkhead: open from here to the scuttle
          [0.3, 0.93, 0.12, 0.58, 0.56, 0.675, 0, 'gf', 0.06],             // the cockpit's front bulkhead: the scuttle (the screen on it)
          [0.48, 0.95, 0.12, 0.62, 0.8, 0.7, -0.02, 'b', 0.06],            // the screen's foot: the front body from here
          [0.79, 0.97, 0.13, 0.68, 0.9, 0.72, -0.02, 'b', 0.06],           // the front arch's back end
          [1.15, 0.98, 0.14, 0.71, 0.92, 0.735, -0.025, 'b', 0.06],        // over the front axle: the wide flat nose (the fenders' bulges on it)
          [1.51, 0.97, 0.13, 0.665, 0.9, 0.7, -0.03, 'b', 0.06],           // the front arch's front end: the wedge from here
          [2.1, 0.8, 0.13, 0.25, 0.72, 0.31, -0.01, 'b', 0.04]],           // the nose's leading edge (the cap: the radiator's mouth)
        // (a deck between bulges, not a saddle in the loft: a crown much under the crests over a wheel arch turns the top inside out,
        // the arch lifting the sections' foot and with it the loft's inside point)
        eye: { x: -0.11, y: 0.92, near: 0.1, tilt: 0.06, style: 'open' },   // (in the helmet, over the screen)
        decalX: 1.32, decalY: 0.691, decalRz: -0.11, decalS: 0.44, decalPart: 'nose',   // (the start number on the nose, between the fenders' bulges)
        engine: [-0.98, 0.72], engRear: true, crush: { x0: 0, x1: 0, z: 0 } },   // (the V8 under the cover; an open top: no roof to crush)
      budget: { outer: 1480, inner: 1000 }, budgetHi: { inner: 1700 },   // (its engine bay and its underside (the sub-range 'dno', the view from below): the inner block over a car's 800 / 1200)
      wheels: { style: 'deep', w: 0.27, wR: 0.4, gap: 0.02, spokes: 6 },
      regions: [{ part: 'fenderL', x: [0.48, 1.51], bands: ['tuck', 'side', 'window'], side: 'L' }, { part: 'fenderR', x: [0.48, 1.51], bands: ['tuck', 'side', 'window'], side: 'R' },
        { part: 'nose', x: [0.48, 2.4] }, { part: 'cover', x: [-2.4, -0.4] }],   // (the loft's panels and decals; every primitive is in an explicit part)
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, UND = K.shade(P, 0.55), D = [0.16, 0.16, 0.17], WH = [0.95, 0.95, 0.93];
        const ALU = [0.66, 0.67, 0.7], STEEL = [0.5, 0.48, 0.45], SUIT = [0.55, 0.62, 0.74], SEAT = [0.12, 0.12, 0.12], EN = [0.36, 0.37, 0.39], CAM = [0.72, 0.73, 0.76], GBX = [0.2, 0.2, 0.21];
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const mid = (Q) => Q.reduce((m, p) => [m[0] + p[0] / Q.length, m[1] + p[1] / Q.length, m[2] + p[2] / Q.length], [0, 0, 0]);
        const face = (Q, col, out, o) => K.face(dot(crs(sub(Q[1], Q[0]), sub(Q[2], Q[0])), sub(out, mid(Q))) >= 0 ? Q : Q.slice().reverse(), col, o);   // (a flat convex polygon facing the point out)
        const ngon = (n, f) => { const Q = []; for (let i = 0; i < n; i++) Q.push(f(i * Math.PI * 2 / n)); return Q; };
        // ---- the shell: the paint, the tuck darker; the cockpit open on top (its deck to the rim stays, a black edge on it); the caps:
        //      the radiator's mouth (black) under the nose's leading edge (the stripe colour), the bulkhead behind the seat, the tail panel
        //      dark under its lamps ----
        const shell = (k, e, kind, at) => {
          if (at.end) return at.x > 0 ? S : P;
          if (kind === 'r' && e >= 3 && e <= 5) return null;
          if (e === 0 || e === 8) return at.arch ? B : UND;
          return P;
        };
        const SEC = K.body.secs, iC = SEC.findIndex(q => q[7] === 'r');   // (the main loft from the cockpit's rear bulkhead to the nose; the rear body a loft of its own)
        const L = K.loft(SEC.slice(iC), shell, { caps: { front: { col: S, colLow: B, cut: 0.215, low: 'nose', high: 'nose' }, rear: { col: D, low: 'body', high: 'body' } } });
        // the rear body (the cover: the engine cover, the rear wings, the tail panel) unlined: under it the lining's colour only where a
        // raised cover shows it (its deck, its flanks, the tail; the inner block) — its piece on the road stays small
        const LC = K.loft(SEC.slice(0, iC + 1), shell, { lining: false, caps: { front: false, rear: { col: P, colLow: D, cut: 0.575, low: 'cover', high: 'cover' } } });
        K.part('cover', () => K.inner(() => {
          for (const [x0, x1] of [[-0.42, -1.25], [-1.25, -2.08]]) { const q = [[x0, LC.topY(x0, 0) - 0.04, -LC.prop(x0, 'wt') + 0.06], [x1, LC.topY(x1, 0) - 0.04, -LC.prop(x1, 'wt') + 0.06], [x1, LC.topY(x1, 0) - 0.04, LC.prop(x1, 'wt') - 0.06], [x0, LC.topY(x0, 0) - 0.04, LC.prop(x0, 'wt') - 0.06]];
            face(q, K.lining, [(x0 + x1) / 2, 0, 0]);
            for (const sd of [-1, 1]) face([[x0, 0.16, sd * (LC.prop(x0, 'w') - 0.03)], [x1, 0.3, sd * (LC.prop(x1, 'w') - 0.03)], [x1, LC.prop(x1, 'ybelt'), sd * (LC.prop(x1, 'w') - 0.03)], [x0, LC.prop(x0, 'ybelt'), sd * (LC.prop(x0, 'w') - 0.03)]], K.lining, [(x0 + x1) / 2, 0.4, 0]); }
          face([[-2.08, 0.36, -0.82], [-2.08, 0.36, 0.82], [-2.08, 0.6, 0.82], [-2.08, 0.6, -0.82]], K.lining, [-1, 0.48, 0]);
        }));
        const Dc = L.decal, pr = (x, k) => (x < -0.4 ? LC : L).prop(x, k), topY = (x, z) => (x < -0.4 ? LC : L).topY(x, z);
        Dc.band([[-0.3999, 0.82], [0.2999, 0.82], [0.2999, 1], [-0.3999, 1]], B, null, 0.006);   // (the cockpit's edge)
        // ---- a bulge on the deck over each wheel (a skin of four-point rings: its inner foot buried in the deck, its outer foot on the side
        //      just under the belt, h over the deck): the front ones go with the fenders, the rear wings (back to the tail panel) with the cover ----
        const bulge = (sd, zi, rings, capB) => K.skin(rings.map(([x, h]) => { const zo = pr(x, 'w') + 0.004, z1 = zi + (zo - zi) * 0.35, z2 = zi + (zo - zi) * 0.75;
          return [[x, topY(x, zi) - 0.012, sd * zi], [x, topY(x, z1) + h, sd * z1], [x, topY(x, z2) + h * 0.85, sd * z2], [x, pr(x, 'ybelt') - 0.015, sd * zo]]; }), P, null, capB || null);
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'fenderL' : 'fenderR', () => bulge(sd, 0.6, [[0.55, 0], [0.95, 0.095], [1.42, 0.095], [2.08, 0]]));
        K.part('cover', () => { for (const sd of [-1, 1]) bulge(sd, 0.58, [[-0.62, 0], [-1.05, 0.12], [-1.6, 0.13], [-2.1, 0.09]], P); });
        K.part('cover', () => { const o = K.topY; K.topY = topY; try { K.deli('hauba', () => {}); } finally { K.topY = o; } });   // (the garage's engine cover top on the rear clamshell's deck: mounts.hauba; none stock)
        // the radiator's outlet on the nose's deck ahead of the screen, the brake ducts in the nose's front corners, the chin lip
        Dc.top([[0.84, -0.24], [1.06, -0.24], [1.06, 0.24], [0.84, 0.24]], B, 0.005);
        { const xs = L.secs.map(q => q.x).filter(x => x > 0.48 && x < 2.1).concat([0.48, 2.1]).sort((a, b) => a - b);   // (the stripe down the nose: a piece in each segment)
          for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + 1e-4, b = xs[i + 1] - 1e-4; if (b > 0.84 && a < 1.06) { if (a < 0.84) Dc.top([[a, -0.16], [0.8399, -0.16], [0.8399, 0.16], [a, 0.16]], S, 0.004); if (b > 1.06) Dc.top([[1.0601, -0.16], [b, -0.16], [b, 0.16], [1.0601, 0.16]], S, 0.004); continue; }
            Dc.top([[a, -0.16], [b, -0.16], [b, 0.16], [a, 0.16]], S, 0.004); }
          const xr = LC.secs.map(q => q.x).filter(x => x > -2.1 && x < -0.55).concat([-2.1, -0.55]).sort((a, b) => a - b);   // (and on along the deck behind the cockpit)
          for (let i = 0; i < xr.length - 1; i++) LC.decal.top([[xr[i] + 1e-4, -0.16], [xr[i + 1] - 1e-4, -0.16], [xr[i + 1] - 1e-4, 0.16], [xr[i] + 1e-4, 0.16]], S, 0.004); }
        K.part('nose', () => {
          for (const sd of [-1, 1]) K.rect(2.104, 0.235, sd * 0.6, 0.16, 0.04, B);
          K.box(2.07, 0.095, 0, 0.1, 0.03, 1.46, 0, B, null, true);
          K.deli('maska', () => {});   // (the garage's grille in the radiator's mouth: mounts.maska; none stock)
        }, { hinge: [[2.02, 0.14, -0.7], [2.02, 0.14, 0.7]] });
        K.hinge('cover', [-2.08, 0.63, -0.7], [-2.08, 0.63, 0.7]);   // (a clamshell hinged at the tail: its front lifts over the stacks and the hoop, clear of the wing)
        LC.decal.side([[-0.46, 0.3], [-0.86, 0.3], [-0.86, 0.5], [-0.46, 0.56]], B, null, 0.006);   // (the oil cooler's intakes in the rear wings' flanks, ahead of the wheels)
        // ---- the tub's flanks: the number in a white roundel each side; the wrap-around screen on the scuttle (one-sided panes facing
        //      out: the driver sees through them); the dash on the front bulkhead ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            face(ngon(10, (a) => [-0.05 + Math.cos(a) * 0.15, 0.38 + Math.sin(a) * 0.15, sd * 0.934]), WH, [-0.05, 0.38, sd * 3]);
            K.number(-0.05, 0.38, sd * 0.937, 0.16, { dir: sd < 0 ? '-z' : 'z', bg: WH, w: 0.2 });
          }
          const foot = [[0.33, 0], [0.315, 0.26], [0.25, 0.44], [0.12, 0.54], [-0.04, 0.555]].map(([x, z]) => [x, L.topY(x, z) - 0.006, z]);
          const lean = [[-0.07, 0], [-0.065, 0.02], [-0.05, 0.035], [-0.03, 0.04], [-0.01, 0.03]], hgt = [0.17, 0.165, 0.15, 0.11, 0.045];
          const top = foot.map((p, i) => [p[0] + lean[i][0], p[1] + hgt[i], p[2] + lean[i][1]]);
          for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const q = [foot[i], foot[i + 1], top[i + 1], top[i]].map(p => [p[0], p[1], sd * p[2]]), c = mid(q);
            face(q, G, [c[0] + 1, c[1] - 0.1, c[2] + sd * 0.5 * (i / 3)]); }
          K.rect(0.295, 0.57, 0, 0.56, 0.11, B, { dir: '-x' });
        });
        // ---- the driver (lean: K.driver's 240 triangles would cost the field too much with forty pieces about): a helmet of eight-point
        //      rings (white, the dark visor ahead, its crown in the stripe colour), the torso leaning back, the arms to the wheel under the
        //      screen, black gloves; his legs under the scuttle; the seat ----
        K.part('body', () => {
          const HX = -0.21, HY = 0.9, ring = (dy, r) => ngon(8, (a) => [HX + Math.cos(a + Math.PI / 8) * r, HY + dy, Math.sin(a + Math.PI / 8) * r]);
          K.skin([ring(-0.12, 0.085), ring(-0.035, 0.128), ring(0.05, 0.122), ring(0.108, 0.064)], (k, e) => k === 1 && (e === 7 || e === 0 || e === 6) ? [0.07, 0.06, 0.05] : WH, null, S);
          const tor = (x, y, w, d) => ngon(6, (a) => [x + Math.cos(a) * d, y, Math.sin(a) * w]);
          K.skin([tor(-0.06, 0.4, 0.17, 0.1), tor(-0.24, 0.775, 0.2, 0.1)], SUIT, null, SUIT);
          for (const sd of [-1, 1]) { const sh = [-0.23, 0.72, sd * 0.19], el = [-0.03, 0.57, sd * 0.24], wr = [0.12, 0.6, sd * 0.17], hd = [0.18, 0.61, sd * 0.15];
            K.bar(sh, el, 0.045, SUIT, { n: 3 }); K.bar(el, wr, 0.04, SUIT, { n: 3 }); K.bar(wr, hd, 0.042, B, { n: 3 }); }
          K.box(0.16, 0.2, 0, 0.36, 0.11, 0.3, 0, SUIT, null, true);
        }, { noCrush: true, noDent: true, sub: 'driver' });   // (sub 'driver': the char never blackens him, as K.driver's)
        K.part('body', () => K.plate([[-0.27, 0.22, -0.23], [-0.27, 0.22, 0.23], [-0.38, 0.72, 0.21], [-0.38, 0.72, -0.21]], 0.06, SEAT));   // (the seat's back: the driver sits on its cushion)
        // ---- the cockpit's fittings (as the KOLIBRI's cabin, in a 1970 sports-racer's open tub; an open top's are the OUTER shell's, the
        //      whole field's: the plain set lean, the finer work only at Visoki, K.hi): bare alloy on the tub's floor and flanks, the
        //      seat's cushion, the gear lever on its pedestal by the driver's right hand, the rev counter between two small dials on the
        //      dash, the three pedals' pads over his feet; the three-spoke wheel in his hands. Visoki: the seat's wings, the harness, the
        //      fire bottle, the lever's gaiter and its rod back to the gearbox, two more dials, ticks, needles, switches, a rounder wheel ----
        { const hi = !!K.hi, AL2 = [0.34, 0.35, 0.37], RIM = [0.12, 0.1, 0.09], DIAL = [0.11, 0.11, 0.1], RED = [0.7, 0.1, 0.07], NDL = [0.95, 0.36, 0.1], BELT = [0.1, 0.17, 0.45];
          K.part('body', () => {
            K.rect(-0.05, 0.158, 0, 0.66, 1.08, AL2, { dir: 'y' });
            for (const sd of [-1, 1]) K.rect(-0.05, 0.38, sd * 0.548, 0.66, 0.42, ALU, { dir: sd < 0 ? 'z' : '-z' });
            K.plate([[-0.02, 0.325, -0.23], [-0.02, 0.325, 0.23], [-0.3, 0.43, 0.22], [-0.3, 0.43, -0.22]], 0.07, SEAT);
            K.box(0.02, 0.158, 0.38, 0.14, 0.17, 0.1, 0, ALU, D, true);
            K.bar([0.02, 0.325, 0.38], [-0.01, 0.5, 0.365], 0.009, K.chrome, { n: hi ? 5 : 3 });
            K.box(-0.01, 0.485, 0.365, 0.036, 0.036, 0.036, 0, RIM, null, true);
            // (the dash: a chrome bezel round a dark face each; the pedals on the bulkhead: clutch, brake, the taller throttle)
            const dial = (y, z, r, n) => { face(ngon(n, (a) => [0.289, y + Math.cos(a) * (r + 0.007), z + Math.sin(a) * (r + 0.007)]), K.chrome, [-1, y, z]);
              face(ngon(n, (a) => [0.284, y + Math.cos(a) * r, z + Math.sin(a) * r]), DIAL, [-1, y, z]); };
            const needle = (y, z, r, th) => face([[0.28, y + Math.cos(th) * r * 0.86, z + Math.sin(th) * r * 0.86], [0.28, y + Math.sin(th) * 0.005, z - Math.cos(th) * 0.005], [0.28, y - Math.sin(th) * 0.005, z + Math.cos(th) * 0.005]], NDL, [-1, y, z]);
            dial(0.573, 0, 0.04, hi ? 12 : 8);
            for (const sd of [-1, 1]) dial(0.57, sd * 0.095, 0.026, hi ? 10 : 6);
            for (const [z, w, h] of [[-0.105, 0.06, 0.07], [0, 0.06, 0.07], [0.1, 0.04, 0.1]]) hi ? K.box(0.288, 0.32, z, 0.014, h, w, 0, ALU, null, true) : K.rect(0.29, 0.32 + h / 2, z, w, h, ALU, { dir: '-x' });
            if (hi) {
              for (const sd of [-1, 1]) { K.plate([[-0.04, 0.36, sd * 0.225], [-0.3, 0.45, sd * 0.225], [-0.36, 0.62, sd * 0.225], [-0.02, 0.44, sd * 0.225]], 0.04, SEAT);
                dial(0.57, sd * 0.166, 0.021, 10); needle(0.57, sd * 0.166, 0.021, sd * 0.7); needle(0.57, sd * 0.095, 0.026, -sd * 0.5); }
              needle(0.573, 0, 0.04, 0.9);
              for (let i = 0; i < 7; i++) { const th = -2.1 + i * 0.7, c = Math.cos(th), s = Math.sin(th);
                face([[0.036, -0.003], [0.036, 0.003], [0.028, 0.003], [0.028, -0.003]].map(([q, t]) => [0.28, 0.573 + c * q - s * t, s * q + c * t]), WH, [-1, 0.573, 0]); }
              for (const z of [0.212, 0.234, 0.256]) K.bar([0.292, 0.565, z], [0.268, 0.58, z], 0.0045, K.chrome, { n: 3 });   // (the toggles: ignition, pumps)
              face(ngon(6, (a) => [0.287, 0.566 + Math.cos(a) * 0.015, -0.236 + Math.sin(a) * 0.015]), RED, [-1, 0.566, -0.236]);   // (the cut-off's red button)
              face(ngon(5, (a) => [0.287, 0.6 + Math.cos(a) * 0.009, -0.212 + Math.sin(a) * 0.009]), [0.95, 0.62, 0.1], [-1, 0.6, -0.212]);   // (the oil light)
              K.cyl([0.02, 0.325, 0.38], [0.012, 0.375, 0.376], 0.032, RIM, { n: 6, r2: 0.012, capA: null, capB: null });   // (the gaiter)
              K.bar([-0.05, 0.25, 0.45], [-0.4, 0.25, 0.45], 0.01, STEEL, { n: 3 });   // (the gear linkage's rod back along the tub's right flank)
              K.cyl([-0.31, 0.215, -0.42], [-0.05, 0.215, -0.42], 0.05, RED, { n: 6 }); K.cyl([-0.05, 0.215, -0.42], [-0.01, 0.215, -0.42], 0.018, ALU, { n: 4 });   // (the fire bottle by the left flank)
            }
          });
          K.part('body', () => {
            // (the wheel: a dark leather rim on three alloy spokes, its plane leaning back, the column to the dash; the rim through the gloves)
            const C = [0.185, 0.612, 0], ax = [0.971, -0.238], e2 = [-ax[1], ax[0]], R = 0.15, rr = 0.013, n = hi ? 12 : 8, drv = [C[0] - 1, C[1] + 0.25, 0];
            const at = (a, q, d, t) => [C[0] + (Math.sin(a) * q + Math.cos(a) * (t || 0)) * e2[0] + ax[0] * d, C[1] + (Math.sin(a) * q + Math.cos(a) * (t || 0)) * e2[1] + ax[1] * d, Math.cos(a) * q - Math.sin(a) * (t || 0)];
            const rings = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, RIM);
            for (const a of [0, Math.PI, -Math.PI / 2]) { const Q = [at(a, 0.026, -0.004, -0.014), at(a, 0.026, -0.004, 0.014), at(a, R - rr, -0.004, 0.009), at(a, R - rr, -0.004, -0.009)];
              if (hi) K.plate(Q, 0.006, ALU); else face(Q, ALU, drv); }
            if (hi) K.cyl(at(0, 0, -0.014), at(0, 0, 0.02), 0.036, ALU, { n: 8, capA: RIM, capB: null }); else face(ngon(6, (a) => at(a, 0.036, -0.008)), RIM, drv);
            K.bar(at(0, 0, 0), [0.295, 0.585, 0], 0.015, D, { n: hi ? 5 : 3 });
            if (hi) {   // (the harness: two shoulder straps over the seat's back down to the buckle, the lap strap)
              const P = (s, t, sd) => { const L = [0.04 - 0.05 * s, 0.4, 0.147 * s], U = [-0.14 - 0.05 * s, 0.775, 0.173 * s]; return [L[0] + (U[0] - L[0]) * t + 0.008, L[1] + (U[1] - L[1]) * t + 0.004, sd * (L[2] + (U[2] - L[2]) * t + 0.003)]; };
              for (const sd of [-1, 1]) { const out = [1, 0.9, sd * 0.4];
                face([P(0.04, 0.13, sd), P(0.3, 0.13, sd), P(0.86, 0.99, sd), P(0.56, 0.99, sd)], BELT, out);
                face([P(0, 0.03, sd), P(0.96, 0.03, sd), P(0.96, 0.13, sd), P(0, 0.13, sd)], BELT, out);
                face([[-0.17, 0.784, sd * 0.1], [-0.17, 0.784, sd * 0.155], [-0.372, 0.742, sd * 0.16], [-0.372, 0.742, sd * 0.105]], BELT, [-0.27, 2, sd * 0.13]); }
              face([[0.052, 0.425, -0.028], [0.052, 0.425, 0.028], [0.035, 0.465, 0.028], [0.035, 0.465, -0.028]], ALU, [1, 0.9, 0]);
            }
          }, { noCrush: true, noDent: true });
        }
        // ---- the roll hoop behind the driver's head, its headrest ----
        K.part('body', () => {
          K.sweep([[0, 0.024], [-0.021, -0.012], [0.021, -0.012]], [[-0.46, 0.62, -0.3], [-0.468, 0.95, -0.25], [-0.47, 1.0, 0], [-0.468, 0.95, 0.25], [-0.46, 0.62, 0.3]], D);
          K.box(-0.425, 0.78, 0, 0.07, 0.14, 0.24, 0, B, null, true);
        }, { noCrush: true });
        // ---- the big intakes: the V8's eight stacks out of the cover behind the hoop (two rows of four, flared, dark in their mouths) ----
        //      (a filter fitted (the garage's filter_zraka) takes their place: the stacks go, a low plenum lies on the throttles under the
        //      cover and the filter's duct ends in its left side; stock, the eight open stacks as ever)
        K.part('body', () => K.deli('filter_zraka', () => { for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -0.66 - 0.12 * i;
          K.cyl([x, 0.56, sd * 0.12], [x, 0.94, sd * 0.12], 0.034, K.chrome, { n: 5, r2: 0.054, capA: null, capB: B }); } },
          (n) => { if (n) K.inner(() => K.box(-0.84, 0.612, 0, 0.5, 0.028, 0.33, 0, [0.72, 0.73, 0.76], null, false)); }));
        // ---- the high wing on its two tall struts: its plank in the stripe colour, the endplates in the paint ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-1.57, 1.19, -2.03, 1.26, 0.035, -0.82, 0.82, S);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.52, 1.14], [-1.52, 1.25], [-2.07, 1.31], [-2.07, 1.17]], sd * 0.832, 0.012, P);
            K.bar([-1.42, 0.45, sd * 0.42], [-1.76, 1.2, sd * 0.42], 0.024, D, { n: 4 });
          }
        }), { noCrush: true, noDent: true });
        // ---- under the tail: the gearbox, the megaphones; a dark wall behind the rear axle (no seeing into the shell) ----
        K.part('body', () => {
          K.box(-1.86, 0.15, 0, 0.36, 0.18, 0.26, 0, GBX, null, true);
          K.deli('auspuh', () => { for (const sd of [-1, 1]) {   // (the garage's exhaust in their place: mounts.auspuh)
            K.cyl([-1.76, 0.3, sd * 0.3], [-2.16, 0.35, sd * 0.33], 0.04, STEEL, { n: 5, r2: 0.072, capA: null, capB: [0.05, 0.04, 0.035] });
          } });
          face([[-1.6, 0.12, -0.58], [-1.6, 0.12, 0.58], [-1.6, 0.36, 0.58], [-1.6, 0.36, -0.58]], D, [-3, 0.24, 0]);
        });
        // ---- the tail lamps (round, two a side, in the tail panel: each side's a part of its own, on the cover: they go with it; a dark sliver
        //      behind each lens, from it into the tail, is that part's own: hidden, the lens before it and the tail round it) ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) for (const z of [0.64, 0.52]) { const tp = sd < 0 ? 'tailL' : 'tailR', q = [[-2.104, 0.555, sd * z], [-2.104, 0.5175, sd * (z - 0.022)], [-2.07, 0.5175, sd * (z + 0.022)]];
          K.face(sd > 0 ? q : q.reverse(), [0.3, 0.04, 0.04], { host: tp }); K.tailLamp(-2.1, 0.53, sd * z, 0.075, 0.075, { round: true, host: tp }); } });   // (the garage's lamps in their room: mounts.zadnje_luci)
        K.grille(-2.104, 0.46, 0, 0.7, 0.13, { dir: -1, slats: 3, slatCol: [0.3, 0.3, 0.32], part: 'cover' });   // (the oil cooler's mesh between them)
        for (const id of ['aero', 'vlecne_kljuke', 'lovilci_blata', 'crte', 'nalepke', 'celjusti', 'ogledala', 'zamasek']) K.deli(id, () => {});   // (the garage's kit, tow points, flaps, stripes, decals, the body's calipers, mirrors, fuel cap: none stock)
        // ---- inside (seen once a part is off): the big-block V8 under the stacks (the crankcase, the banks, the cam covers, the plenum the
        //      stacks stand on), its headers into the megaphones, the rear beam, the drive shafts; the radiator in the nose; the front wishbones
        //      and coil-overs ----
        //      The engine as it stands (a 90-degree pushrod V8 on a dry sump, its front to the bulkhead): the block (a six-sided prism), the
        //      sump's shallow pan, each bank's head and its rocker cover, the intake manifold in the valley (the stacks stand on it, a butterfly
        //      shaft through each row), four primaries a side down round the block into a collector under the drive shaft and on into the
        //      megaphone; the bell housing and the transaxle's case to the gearbox under the tail (the shafts out of its flanks); on the
        //      block's front the crank's pulley, the water pump, the alternator beside the left head; the distributor behind the manifold,
        //      the coil before it; the oil tank in the right pod with its filter on the bulkhead and the lines to the pan; the coolant's
        //      header tank on the bulkhead, the hoses to the pump and from the manifold, the radiator's two pipes back through the nose; the
        //      starter low on the left with the battery's cable; the battery itself on its tray on the floor before the block (mounts.akumulator).
        //      Visoki: the primaries four-sided with a second bend, the plug leads from the distributor's cap along each cover, the belt,
        //      the fuel's metering unit and its lines to the stacks, the fillers and the breathers' catch tank, the fuel pump, the bay's
        //      braces, the oil cooler behind the tail's mesh ----
        K.part('body', () => K.inner(() => {
          const hi = !!K.hi, OIL = [0.3, 0.31, 0.33], HOSE = [0.07, 0.07, 0.08], BRS = [0.62, 0.5, 0.26], CAP = [0.42, 0.2, 0.12], LEAD = [0.72, 0.16, 0.1], BLU = [0.16, 0.3, 0.62];
          const zy = (x, Q) => Q.map(q => [x, q[1], q[0]]), bk = (sd, t, s, x) => [x, 0.24 + 0.7071 * (t - s), sd * 0.7071 * (t + s)];   // (a point on a bank: t up its axis from the crank, s out across it)
          K.skin([-0.635, -1.085].map(x => zy(x, [[-0.11, 0.19], [0.11, 0.19], [0.194, 0.328], [0.088, 0.434], [-0.088, 0.434], [-0.194, 0.328]])), EN, EN, null);   // (the block)
          K.box(-0.86, 0.14, 0, 0.44, 0.05, 0.2, 0, OIL, null, true);   // (the dry sump's pan)
          K.skin([-0.62, -1.07].map(x => zy(x, [[-0.09, 0.44], [0.09, 0.44], [0.165, 0.515], [0.165, 0.56], [-0.165, 0.56], [-0.165, 0.515]])), ALU, ALU, ALU);   // (the manifold)
          for (const sd of [-1, 1]) {
            const ring = (t, a, b, d) => [[-0.64 - d, -a], [-0.64 - d, b], [-1.08 + d, b], [-1.08 + d, -a]].map(q => bk(sd, t, q[1], q[0]));
            K.skin([ring(0.2, 0.075, 0.075, 0), ring(0.31, 0.075, 0.075, 0), ring(0.3835, 0.055, 0.045, 0.02)], (k) => k ? CAM : ALU, null, CAM);   // (the head, the rocker cover)
            K.bar([-0.63, 0.6, sd * 0.12], [-1.05, 0.6, sd * 0.12], 0.007, STEEL, { n: 3 });   // (the butterflies' shaft through the row of stacks)
            for (let i = 0; i < 4; i++) { const x = -0.7 - 0.12 * i, e = [-1.15, 0.195 + 0.045 * (i % 2), sd * (i < 2 ? 0.32 : 0.275)], p = [x, 0.375, sd * 0.225];   // (the primaries: 2 x 2 at the collector)
              if (hi) K.sweep([[0.02, 0], [0, 0.02], [-0.02, 0], [0, -0.02]], [p, [x - 0.015, 0.29, sd * 0.268], [Math.max(x - 0.06, -1.13), e[1], e[2]], e], STEEL);
              else K.sweep([[0.022, 0], [-0.011, 0.019], [-0.011, -0.019]], [p, [Math.max(x - 0.05, -1.125), e[1] + 0.005, e[2]], e], STEEL); }
            K.bar([-1.15, 0.2175, sd * 0.2975], [-1.33, 0.225, sd * 0.3], 0.05, STEEL, { n: hi ? 5 : 4, r2: 0.038 });   // (the collector, under the drive shaft)
            K.bar([-1.33, 0.225, sd * 0.3], [-1.76, 0.3, sd * 0.3], 0.038, STEEL, { n: hi ? 5 : 4, r2: 0.04 });   // (... and on into the megaphone)
          }
          K.skin([zy(-1.085, [[0.07, 0.14], [0.15, 0.2], [0.15, 0.31], [0.07, 0.4], [-0.07, 0.4], [-0.15, 0.31], [-0.15, 0.2], [-0.07, 0.14]]),
            zy(-1.17, [[0.06, 0.15], [0.13, 0.2], [0.13, 0.29], [0.06, 0.35], [-0.06, 0.35], [-0.13, 0.29], [-0.13, 0.2], [-0.06, 0.15]])], GBX);   // (the bell housing)
          K.box(-1.405, 0.15, 0, 0.47, 0.2, 0.26, 0, GBX, null, true);   // (the transaxle's case: the drive shafts out of its flanks, the gearbox behind it under the tail)
          K.cyl([-0.635, 0.24, 0], [-0.612, 0.24, 0], 0.04, D, { n: 5, capA: null, capB: STEEL });   // (the crank's pulley)
          K.cyl([-0.635, 0.36, -0.04], [-0.59, 0.36, -0.04], 0.035, ALU, { n: 5, capA: null });   // (the water pump)
          K.cyl([-0.625, 0.43, -0.325], [-0.73, 0.43, -0.325], 0.045, ALU, { n: 5, capA: D, capB: D });   // (the alternator beside the left head)
          K.cyl([-1.105, 0.39, 0], [-1.105, 0.6, 0], 0.03, D, { n: 5, capA: null, capB: CAP });   // (the distributor on the bell housing behind the manifold)
          K.cyl([-0.585, 0.47, 0.13], [-0.585, 0.59, 0.13], 0.03, D, { n: 4, capA: null, capB: CAP });   // (the coil on the manifold's front: the control box's lead ends on it)
          K.cyl([-1.085, 0.2, -0.19], [-0.97, 0.2, -0.19], 0.035, OIL, { n: 5, capA: null });   // (the starter on the bell housing, low on the left)
          K.bar([-0.62, 0.3, -0.24], [-0.68, 0.16, -0.2], 0.008, LEAD, { n: 3 }); K.bar([-0.68, 0.16, -0.2], [-0.97, 0.2, -0.17], 0.008, LEAD, { n: 3 });   // (the battery's cable to it)
          K.cyl([-0.5, 0.14, 0.53], [-0.5, 0.5, 0.53], 0.07, ALU, { n: 6, capA: null });   // (the dry sump's oil tank in the right pod)
          K.cyl([-0.44, 0.3, 0.3], [-0.44, 0.44, 0.3], 0.035, BLU, { n: 5 });   // (the oil filter on the bulkhead)
          K.bar([-0.5, 0.2, 0.47], [-0.7, 0.165, 0.1], 0.012, HOSE, { n: 3 }); K.bar([-0.44, 0.3, 0.3], [-0.66, 0.165, 0.1], 0.012, HOSE, { n: 3 }); K.bar([-0.5, 0.46, 0.47], [-0.44, 0.44, 0.33], 0.012, HOSE, { n: 3 });   // (the oil lines)
          K.cyl([-0.445, 0.5, -0.22], [-0.445, 0.5, -0.04], 0.04, BRS, { n: 5 });   // (the coolant's header tank on the bulkhead)
          K.bar([-0.41, 0.2, -0.08], [-0.59, 0.345, -0.045], 0.02, HOSE, { n: 4 }); K.bar([-0.62, 0.52, -0.02], [-0.445, 0.5, -0.05], 0.018, HOSE, { n: 4 });   // (the hoses: to the pump, from the manifold)
          K.box(-0.52, 0.14, -0.24, 0.22, 0.03, 0.16, 0, STEEL, null, true);   // (the battery's tray on the floor)
          K.deli('akumulator', () => { K.box(-0.52, 0.17, -0.24, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true);   // (the garage's battery in its place: K.deli, js/deli/skriti.js)
            if (hi) { for (const z of [-0.28, -0.2]) K.box(-0.52, 0.34, z, 0.024, 0.02, 0.024, 0, z < -0.24 ? LEAD : D, null, true); K.bar([-0.52, 0.35, -0.2], [-0.42, 0.16, -0.12], 0.007, D, { n: 3 }); } });
          if (hi) {
            for (const sd of [-1, 1]) {   // (the plug leads: from the cap along the cover's outer edge, a drop to each plug)
              K.bar([-1.105, 0.585, sd * 0.02], bk(sd, 0.392, 0.05, -1.07), 0.006, LEAD, { n: 3 }); K.bar(bk(sd, 0.392, 0.05, -1.07), bk(sd, 0.392, 0.05, -0.66), 0.006, LEAD, { n: 3 });
              for (let i = 0; i < 4; i++) K.bar(bk(sd, 0.392, 0.05, -0.66 - 0.12 * i), bk(sd, 0.275, 0.08, -0.66 - 0.12 * i), 0.006, LEAD, { n: 3 });
              K.cyl(bk(sd, 0.38, -0.01, -0.72), bk(sd, 0.41, -0.01, -0.72), 0.022, K.chrome, { n: 4, capA: null });   // (each cover's filler)
              K.bar(bk(sd, 0.4, -0.01, -0.72), [-0.47, 0.42, sd * 0.36 - 0.04], 0.009, HOSE, { n: 3 });   // (... breathing into the catch tank)
              for (let i = 0; i < 4; i++) K.bar([-0.67, 0.6, 0], [-0.66 - 0.12 * i, 0.61, sd * 0.088], 0.004, BRS, { n: 3 });   // (the fuel lines: from the metering unit to each stack)
              K.bar([-0.42, 0.55, sd * 0.56], [-1.42, 0.42, sd * 0.6], 0.016, D, { n: 4 });   // (the bay's braces: the bulkhead to the rear beam)
              K.bar([-2.03, 0.45, sd * 0.25], [-1.64, 0.3, sd * 0.1], 0.012, HOSE, { n: 3 });   // (the oil cooler's lines)
            }
            K.bar([-0.585, 0.59, 0.13], [-0.64, 0.572, 0.04], 0.006, LEAD, { n: 3 }); K.bar([-0.64, 0.572, 0.04], [-1.105, 0.6, 0], 0.006, LEAD, { n: 3 });   // (the coil's lead to the cap)
            K.bar([-0.622, 0.2, 0], [-0.622, 0.43, -0.37], 0.006, HOSE, { n: 3 }); K.bar([-0.622, 0.475, -0.325], [-0.622, 0.395, -0.04], 0.006, HOSE, { n: 3 }); K.bar([-0.622, 0.36, -0.005], [-0.622, 0.24, 0.04], 0.006, HOSE, { n: 3 });   // (the belt)
            K.box(-0.67, 0.56, 0, 0.07, 0.045, 0.06, 0, BRS, null, true);   // (the fuel's metering unit on the manifold)
            K.cyl([-0.47, 0.3, -0.44], [-0.47, 0.46, -0.44], 0.04, ALU, { n: 5, capA: null });   // (the breathers' catch tank on the bulkhead)
            K.cyl([-0.5, 0.5, 0.53], [-0.5, 0.52, 0.53], 0.03, K.chrome, { n: 5, capA: null });   // (the oil tank's cap)
            K.cyl([-0.9, 0.17, -0.5], [-0.78, 0.17, -0.5], 0.03, STEEL, { n: 5, capA: null }); K.bar([-0.78, 0.17, -0.5], [-0.67, 0.58, -0.02], 0.007, BRS, { n: 3 });   // (the fuel pump on the left pod's floor, its line up to the metering unit)
            K.box(-2.05, 0.42, 0, 0.05, 0.11, 0.66, 0, OIL);   // (the oil cooler behind the tail's mesh)
          }
          face([[-0.4, 0.14, -0.62], [-0.4, 0.14, 0.62], [-1.62, 0.14, 0.62], [-1.62, 0.14, -0.62]], K.lining, [-1, 2, 0]);   // (the engine bay's floor)
          K.bar([-1.42, 0.42, -0.62], [-1.42, 0.42, 0.62], 0.025, D, { n: 4 });   // (the rear subframe's top beam: the wing's struts stand on it)
          for (const sd of [-1, 1]) K.bar([-1.25, 0.32, sd * 0.13], [-1.25, 0.34, sd * 0.62], 0.025, D, { n: 4 });   // (the drive shafts)
          K.box(1.8, 0.15, 0, 0.07, 0.3, 0.9, 0, D); K.grille(1.84, 0.3, 0, 0.84, 0.26, { slats: 5, col: B, slatCol: [0.4, 0.4, 0.42] });
          K.bar([1.765, 0.4, 0.2], [1.6, 0.2, 0.14], 0.022, HOSE, { n: 3 }); K.bar([1.6, 0.2, 0.14], [0.32, 0.18, 0.12], 0.022, ALU, { n: 3 }); K.bar([1.765, 0.2, -0.2], [0.32, 0.18, -0.12], 0.022, ALU, { n: 3 });   // (the radiator's pipes back through the nose to the tub)
          for (const sd of [-1, 1]) { K.bar([1.3, 0.2, sd * 0.25], [1.15, 0.22, sd * 0.62], 0.015, D, { n: 3 }); K.bar([1.0, 0.2, sd * 0.25], [1.15, 0.22, sd * 0.62], 0.015, D, { n: 3 });
            K.bar([1.12, 0.24, sd * 0.58], [1.05, 0.55, sd * 0.3], 0.02, [0.8, 0.55, 0.15], { n: 4 }); }
        }));
        // ---- the underside (the garage's view from below, on the lift): the body's own sub-range 'dno' in the inner block, every panel
        //      facing down; the stock car's outer shell and the rest of its inner block stay triangle for triangle. A mid-engined racer of
        //      1970: the tub's flat alloy floor (the cockpit's skin, the fuel cells' pods with their access plates), the nose's floor
        //      between the front wheels and the undertray under the radiator; behind the bulkhead the bay is open from below: its front
        //      floor under the battery, the pods' floors beside the engine, the two lower frame rails back to the cross-member under the
        //      transaxle, the sump's guard plate, the transaxle's and the gearbox's bottoms, the differential's housing at the shafts, the
        //      reversed lower wishbones and the radius rods forward to the bulkhead, the megaphones' stays (open pipes: no silencer), the
        //      gear linkage along the left rail, the brake pipes along the rails and the nose with a hose to each wheel, the track rods.
        //      Clear of the garage's places (mounts): the springs at the wheels (z 0.595 from the seats up), the anti-roll bars 3.5 cm over
        //      the floors at y 0.14 (x 1.03 / -1.13, z +-0.355), the battery's tray, the turbo on the right.
        //      Visoki: the floor's stiffeners and jacking pads, the cells' drain plugs, the guard's bolts, the transaxle's drain plug, the
        //      shafts' boots, the upper radius rods, the rack's gaiters, the collectors' clamps, the rod ends, the brake's tee ----
        K.part('body', () => {
          const hi = !!K.hi, FLR = [0.55, 0.56, 0.58], POD = [0.49, 0.5, 0.52], PLT = [0.4, 0.41, 0.43], FRM = [0.21, 0.21, 0.23], CU = [0.62, 0.43, 0.24], RUB = [0.1, 0.1, 0.11], ROD = [0.68, 0.69, 0.71];
          const dn = (Q, col) => face(Q, col, [mid(Q)[0], -1, mid(Q)[2]]);   // (a panel facing the ground)
          const pan = (x0, x1, y0, y1, z0, z1, col) => dn([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col);
          pan(-0.4, 0.48, 0.124, 0.124, -0.43, 0.43, FLR);   // (the cockpit's floor)
          for (const sd of [-1, 1]) {
            pan(-0.4, 0.48, 0.124, 0.124, sd * 0.43, sd * 0.86, POD);   // (the fuel cells' pods)
            pan(-0.26, 0.34, 0.121, 0.121, sd * 0.5, sd * 0.8, PLT);   // (... each cell's access plate)
            pan(-0.89, -0.4, 0.14, 0.14, sd * 0.45, sd * 0.86, POD);   // (the pods' floors beside the engine: the oil tank, the fuel pump stand on them)
          }
          dn([[0.48, 0.124, -0.86], [0.79, 0.134, -0.89], [0.79, 0.134, 0.89], [0.48, 0.124, 0.86]], FLR);   // (the tub's front: under the pedals)
          pan(0.79, 1.51, 0.14, 0.14, -0.27, 0.27, FLR);   // (the nose's floor between the front wheels: the anti-roll bar's clamps on it)
          dn([[1.51, 0.134, -0.88], [2.02, 0.134, -0.74], [2.02, 0.134, 0.74], [1.51, 0.134, 0.88]], POD);   // (the undertray under the radiator)
          pan(-0.635, -0.4, 0.14, 0.14, -0.45, 0.45, FLR);   // (the bay's front floor: the battery's tray on it)
          pan(-1.1, -0.63, 0.131, 0.131, -0.19, 0.19, PLT);   // (the sump's guard plate)
          pan(-1.64, -1.17, 0.15, 0.15, -0.13, 0.13, GBX); pan(-2.04, -1.68, 0.15, 0.15, -0.13, 0.13, GBX);   // (the transaxle's and the gearbox's bottoms)
          K.cyl([-1.25, 0.3, -0.17], [-1.25, 0.3, 0.17], 0.09, GBX, { n: hi ? 8 : 6 });   // (the differential's housing: the shafts out of its flanks)
          K.bar([-1.55, 0.136, -0.4], [-1.55, 0.136, 0.4], 0.014, FRM, { n: 4 });   // (the cross-member under the transaxle)
          for (const sd of [-1, 1]) {
            K.bar([-0.4, 0.14, sd * 0.4], [-1.55, 0.14, sd * 0.4], 0.014, FRM, { n: hi ? 5 : 4 });   // (the lower frame rail: the bulkhead to the cross-member)
            K.bar([-1.45, 0.15, sd * 0.17], [-1.33, 0.19, sd * 0.6], 0.012, FRM, { n: 3 }); K.bar([-1.45, 0.15, sd * 0.17], [-1.17, 0.19, sd * 0.6], 0.012, FRM, { n: 3 });   // (the reversed lower wishbone: one pivot inboard, its base at the upright)
            K.bar([-0.42, 0.17, sd * 0.62], [-1.22, 0.2, sd * 0.6], 0.011, ROD, { n: 3 });   // (the lower radius rod: the bulkhead to the upright)
            K.bar([-1.6, 0.272, sd * 0.3], [-1.6, 0.25, sd * 0.13], 0.008, STEEL, { n: 3 });   // (the megaphone's stay on the transaxle's flank)
            K.bar([-0.4, 0.165, sd * 0.4], [-1.2, 0.165, sd * 0.4], 0.005, CU, { n: 3 }); K.bar([-1.2, 0.165, sd * 0.4], [-1.22, 0.24, sd * 0.6], 0.008, RUB, { n: 3 });   // (the rear brake's pipe along the rail, its hose to the upright)
            K.bar([0.79, 0.158, sd * 0.29], [1.32, 0.158, sd * 0.29], 0.005, CU, { n: 3 }); K.bar([1.32, 0.158, sd * 0.29], [1.27, 0.3, sd * 0.62], 0.008, RUB, { n: 3 });   // (the front brake's pipe along the nose, its hose round the spring)
            K.bar([1.3, 0.28, sd * 0.3], [1.24, 0.28, sd * 0.62], 0.009, ROD, { n: 3 });   // (the track rod: the rack ahead of the axle)
          }
          K.bar([-0.4, 0.2, -0.42], [-1.62, 0.2, -0.42], 0.008, ROD, { n: 3 }); K.bar([-1.62, 0.2, -0.42], [-1.95, 0.2, -0.13], 0.008, ROD, { n: 3 });   // (the gear linkage: along the left rail to the gearbox)
          if (hi) {
            for (const x of [-0.18, 0.05, 0.28]) { pan(x - 0.015, x + 0.015, 0.116, 0.116, -0.42, 0.42, FLR);
              face([[x - 0.015, 0.116, -0.42], [x - 0.015, 0.124, -0.42], [x - 0.015, 0.124, 0.42], [x - 0.015, 0.116, 0.42]], POD, [x - 1, 0.12, 0]); face([[x + 0.015, 0.116, -0.42], [x + 0.015, 0.124, -0.42], [x + 0.015, 0.124, 0.42], [x + 0.015, 0.116, 0.42]], POD, [x + 1, 0.12, 0]); }   // (the floor's stiffeners: a top-hat section riveted across)
            for (const sd of [-1, 1]) {
              for (const x of [-0.34, 0.42]) pan(x - 0.04, x + 0.04, 0.12, 0.12, sd * 0.62, sd * 0.74, PLT);   // (the jacking pads)
              K.cyl([0.2, 0.121, sd * 0.65], [0.2, 0.111, sd * 0.65], 0.018, K.chrome, { n: 5, capA: null });   // (the cell's drain plug)
              for (const x of [-1.06, -0.67]) pan(x - 0.012, x + 0.012, 0.127, 0.127, sd * 0.145, sd * 0.17, ROD);   // (the guard's bolts)
              K.bar([-1.25, 0.31, sd * 0.17], [-1.25, 0.315, sd * 0.26], 0.05, RUB, { n: 5, r2: 0.03 }); K.bar([-1.25, 0.335, sd * 0.53], [-1.25, 0.34, sd * 0.61], 0.03, RUB, { n: 5, r2: 0.05 });   // (the shaft's boots: at the differential, at the hub)
              K.bar([-0.42, 0.42, sd * 0.62], [-1.22, 0.46, sd * 0.6], 0.011, ROD, { n: 3 });   // (the upper radius rod)
              K.bar([1.3, 0.28, sd * 0.3], [1.29, 0.28, sd * 0.38], 0.028, RUB, { n: 4, r2: 0.014 });   // (the rack's gaiter)
              K.cyl([-1.31, 0.2245, sd * 0.3], [-1.35, 0.2255, sd * 0.3], 0.046, FRM, { n: 5, capA: null, capB: null });   // (the collector's clamp)
              for (const e of [[-1.33, 0.19, 0.6], [-1.17, 0.19, 0.6], [-1.22, 0.2, 0.6]]) K.cyl([e[0], e[1] - 0.012, sd * e[2]], [e[0], e[1] + 0.012, sd * e[2]], 0.016, STEEL, { n: 4 });   // (the rod ends at the upright)
            }
            K.cyl([-1.5, 0.15, 0], [-1.5, 0.14, 0], 0.02, K.chrome, { n: 5, capA: null });   // (the transaxle's drain plug)
            K.box(-0.44, 0.152, 0.4, 0.03, 0.026, 0.03, 0, CU);   // (the brake's tee at the bulkhead)
          }
        }, { sub: 'dno', noCrush: true, inner: true });
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the other hidden parts: none stock)
      },
    },
  });
})();
