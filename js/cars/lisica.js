/* Vehicle 'lisica' — LISICA: a light 1990 roadster. Signature features: 1) a small open two-seater with a smiling oval mouth, 2) pop-up
   headlamps, 3) a roll hoop behind the seats, 4) a short rounded tail with oval lamps, 5) a low windscreen frame. L 3.95 W 1.68 H 1.23,
   wheelbase 2.27, overhangs F 0.82 R 0.86 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the raised pop-up's black face (a rounded rectangle round the stock lens; u out from the car's middle, v up;
  // metres round z 0.63, y 0.728): every option takes this outline
  const POP = [[0.135, -0.034], [0.119, -0.05], [-0.119, -0.05], [-0.135, -0.034], [-0.135, 0.034], [-0.119, 0.05], [0.119, 0.05], [0.135, 0.034]];
  VEHICLE_DEFS.push({
    id: 'lisica', name: 'LISICA', cat: 'sportni', ord: 4, drive: 'FR',
    desc: 'Lahek roadster iz leta 1990 z dvižnimi žarometi, odprto streho in varnostnim lokom.',
    phys: { mass: 980, a: 1.16, b: 1.11, kI: 1.08, kw: 120, redline: 7200, idle: 900, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 4.41, rw: 0.3, cDrag: 0.38, len: 3.95, wid: 1.68, steerMax: 0.64,
      spinK: 0.5 },
    arc: { amax: 1.72, kv: 2, rmin: 4 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.16, pwr: 0.06, out: 1.3, turn: 1.08, w: 1 },   // (the FR layer: lift-off and power rotation; its own liftP, pwr, turn)
    stats: { power: 2, grip: 7, weight: 9, drift: 7 },
    price: 18000, pk: 'ta1', field: ['lisica'],
    snd: { kind: 'i4', hz: 1.15, loud: 0.9 },
    expect: { t100: [3.54, 4.16], vmax: [187, 199], latG: [2.19, 2.29], d100: [22.8, 25.2] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper' },
    parts: { set: 'open', ht: 1.23, y0: 0.18,
      // (as KOLIBRI's: the lenses in the raised pop-ups parts of their own (the pop-ups stay), a hit on their corner knocks one out; the
      // oval tail lamps likewise out of their bezels; the number plate on the rear bumper, the wipers at the windscreen's foot)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: 0.85, lz: -0.75, f: 0.52 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: 0.85, lz: 0.75, f: 0.52 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -1.0, lz: -0.48, f: 0.46 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -1.0, lz: 0.48, f: 0.46 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.24, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.3, lz: -0.1, f: 0.63 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's rear edge (it opens and goes with it); the head
    // lamps in the raised pop-ups' faces (leaning forward; every option in their rounded rectangle, POP), in the lamps' parts; the rims
    mounts: {
      krilo: { x: -1.86, w: 0.68, part: 'trunk' },
      zarometi: { x: 1.66, y0: 0.728, lean: -0.08, zc: 0.63, yc: 0.728, s: 0.42, hosts: ['headL', 'headR'], shape: POP, bulge: 0, ringW: 0.005 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit round the nose's flat face and the tail's (no stock lips; the skirts between the
      // arches; no lips at the tail's corners: they would hang at the exhaust's height, the diffuser between its tips),
      // the bonnet's top from the windscreen's base to the nose's fall, between the raised lamps, the grille in the mouth (in place of the
      // smile: the black oval and its upper lip), the indicators on the nose's face beside the mouth (in place of the stock ones in the
      // bumper's corners; the amber side markers go with them), on the front wings ahead of the doors, on the tail's face under the lamps
      // and on the mirrors; the rally lamps in front of the mouth, on a tube in front of the nose (its feet on the face beside the mouth),
      // in the mouth, on the windscreen's header (an open car's), a pod over the nose
      aero: { xf: 1.98, xr: -1.97, w: 0.39, yf: 0.235, yr: 0.285, sill: [-0.77, 0.82], ws: 0.84, ys: 0.18, exh: [0.42, 0.032] },
      hauba: { x0: 0.6, x1: 1.85, w: 0.45, cells: 3 },
      maska: { x: 1.983, y0: 0.315, lean: 0, yc: 0.315, w: 0.6, h: 0.1, part: 'bumperF' },
      zmigavci: { front: { x: 1.98, y: 0.4, z: 0.44, w: 0.1, h: 0.03, part: 'bumperF' }, side: { x: 0.68, y: 0.55, z: 0.84, host: 'body' },
        rear: { x: -1.97, y: 0.45, z: 0.45, part: 'bumperR' }, mirror: { x: 0.4755, y: 0.776, z: 0.9, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.98, 0.33, 0.3], nose: [1.965, 0.46], intake: [1.983, 0.315, 0.6, 0.1], roof: [0.17, 0.6, 1.15], pod: [1.96, 0.51, 0.62, 0.5], foot: 0.3, part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of the oval ones (each side's room round the bezel, its design turned on its side),
      // a band across the tail between them (in the body); the exhaust as stock, under the tail; the boot lid behind the deck; the tow
      // points on the faces (in front out past the lip's end, behind under the plate between the diffuser's fins); the mudflaps behind
      // the wheels in the wings' and the quarters' parts, the sills' guards between the arches
      zadnje_luci: { x: -1.952, zc: 0.4, yc: 0.66, w: 0.14, h: 0.3, s: 0.95, shape: [[-0.155, -0.065], [-0.155, 0.065], [0.155, 0.065], [0.155, -0.065]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.972, y: 0.66, w: 0.22, h: 0.05, part: 'body' } },
      auspuh: { x: -1.995, y: 0.25, z: -0.42, r: 0.032, len: 0.2, part: 'body', valve: true },
      prtljaznik: { x: [-1.93, -1.13], w: 0.6, part: 'trunk' },
      vlecne_kljuke: { f: [1.98, 0.3, -0.43], r: [-1.97, 0.34, -0.2] },
      lovilci_blata: { x: [0.815, -1.455], z: [0.6, 0.865], y: [0.34, 0.07], sill: [-0.73, 0.78, 0.19, 0.825], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) no roof: no sunroof, no roof scoop and no louvres (an open car); the aerials on the boot lid (the rod by its
      // right edge, the fins mid-lid, the stub and the whip beside its front right corner: clear of its spoiler), in the lid's part
      antena: { x: -1.6, z: 0.6, fin: [-1.45, 0], front: [-1.2, 0.64], whip: -1.12, part: 'trunk' },

      // (js/deli/bok.js) the mirrors (the stock ones on the doors' tops), the doors (inside their shut lines up to the belt: the windows
      // down, no glass), the handle; the brakes, the wheel nuts
      ogledala: { x: 0.45, y: 0.8, z: 0.9, w: 0.05, h: 0.075, d: 0.13, z0: 0.79 },
      vrata: { x: [-0.5, 0.55], y: [0.31, 0.68], handle: [-0.365, 0.6275, 0.845, 0.11, 0.025], win: null },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet (between the raised lamps) and the boot lid (not over the open
      // cockpit), the decals on the doors and behind the rear arches, on the bonnet each side of the number, on the boot lid; the sun
      // strip on the windscreen's own pane; the calipers; the fuel cap on the right rear quarter behind the door (stock: on the deck)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.2, 0.4], x: [[-1.95, -1.13], [0.58, 1.97]] },
      nalepke: { side: [[-0.48, 0.28], [-1.93, -1.5]], y: [0.42, 0.6], hood: { x: [0.62, 1.22], z: [0.2, 0.44] }, roof: { x: [-1.8, -1.25] } },
      soncni_pas: { x: [0.15, 0.27], pane: [[0.13, 1.13, 0.3], [0.13, 1.13, 0.6], [0.55, 0.82, 0.33], [0.55, 0.82, 0.66]], part: 'body' },
      zamasek: { x: -0.66, y: 0.52, z: 0.84, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the four under the bonnet: the filter beside the block's left side, its duct to
      // the cam cover; the turbo on the block's front; the ECU on the block's right side; the battery in the boot, on its floor behind
      // the left rear arch (stock in this roadster); the struts and bars at the wheels
      filter_zraka: { x: 0.68, y: 0.48, z: -0.3 }, akumulator: { x: -1.65, y: 0.236, z: -0.5 }, turbo: { x: 1.12, y: 0.4, z: 0 }, cip: { x: 0.64, y: 0.5536, z: 0.19 },
      vzmeti: { in: 0.13, top: 0.68 }, amortizerji: { in: 0.13, top: 0.68 }, stabilizatorji: { in: 0.13, floor: 0.225 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, soft and low, the cockpit an open top (its 'r' segments without a
    // top: the lining, the floor and the bulkheads in the outer shell) behind a closed scuttle under the windscreen; the regions: the front
    // bumper the whole lower nose with the mouth (from the front arch) and the nose's shoulders, the rear one the lower tail (from the rear
    // arch), the fenders and quarters the sides and shoulders between, the bonnet the top from the windscreen to the nose, the boot lid
    // the top behind the deck with the tail's shoulders, the doors. The details: the raised pop-up lamps, the smiling mouth, the oval tail
    // lamps, the windscreen in its black frame, the roll hoop over the folded soft top, the seats and the driver in sight
    look: {
      body: { len: 3.95, wid: 1.68, wz: 0.12, door: [0.55, -0.5], bumpY: [0.5, 0.5],
        //       x      w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.97, 0.64, 0.28, 0.6, 0.54, 0.735, 0.01, 'b', 0.08],     // the tail's face: the oval lamps, the plate
          [-1.925, 0.76, 0.235, 0.645, 0.64, 0.79, 0.015, 'b', 0.1],
          [-1.81, 0.825, 0.205, 0.68, 0.7, 0.83, 0.02, 'b', 0.12],
          [-1.11, 0.84, 0.19, 0.69, 0.71, 0.845, 0.02, 'b', 0.12],        // the rear axle: the boot lid's front edge, the deck ahead of it
          [-0.76, 0.84, 0.18, 0.685, 0.67, 0.845, 0.0, 'r', 0.12],        // the cockpit (open: no top) from the bulkhead behind the seats
          [-0.5, 0.84, 0.18, 0.68, 0.665, 0.84, 0.0, 'r', 0.12],          // (the door's rear edge)
          [0.3, 0.84, 0.18, 0.675, 0.68, 0.825, 0.03, 'gf', 0.12],        // the scuttle under the windscreen (closed: the dashboard's top)
          [0.55, 0.84, 0.18, 0.665, 0.72, 0.8, 0.035, 'b', 0.12],         // the windscreen's base, the door's front edge
          [1.16, 0.84, 0.19, 0.62, 0.75, 0.735, 0.035, 'b', 0.12],        // the front axle: the bonnet sloping down to the nose
          [1.51, 0.825, 0.2, 0.58, 0.72, 0.675, 0.035, 'b', 0.12],
          [1.82, 0.765, 0.21, 0.52, 0.64, 0.605, 0.03, 'b', 0.11],
          [1.93, 0.665, 0.22, 0.46, 0.54, 0.545, 0.02, 'b', 0.1],
          [1.98, 0.52, 0.235, 0.425, 0.42, 0.5, 0.012, 'b', 0.09]],       // the nose's face: the smiling mouth
        eye: { x: -0.4, y: 1.04, near: 0.2, tilt: 0.06, style: 'open' },   // (low behind the windscreen, its frame 9 cm over the eyes)
        decalX: 1.02, decalY: 0.785, decalRz: -0.107, decalS: 0.55, decalPart: 'hood',   // (the start number on the bonnet, between the lamps)
        engine: [0.82, 0.66],                                            // (a burning engine's smoke and fire: over the cam covers)
        crush: { x0: 0.08, x1: 0.45, z: 0.6 } },                          // (a roll-over folds the windscreen's frame; the hoop stands)
      wheels: { style: 'std', spokes: 7, w: 0.19, rim: [0.74, 0.75, 0.78], gap: 0.05 },
      hi: true,                            // (Visoki: the cockpit's small details, the driver's legs; its outer shell under 1968: the heaviest garage part, auspuh14, takes 432 of the 2400)
      budget: { outer: 1480, inner: 1400 }, budgetHi: { inner: 1700 },   // (Normalni: the outer shell's as every car's, js/avti-realizem.js; most of the cockpit's detail in the inner block, with the engine bay and the floor)
      // the standard regions, the bumpers taken further (the lower nose from the front arch with the nose's shoulders round its corners, the
      // lower tail from the rear arch: first, so a side panel over them is cut at their top and the rest goes with the fender / quarter),
      // the fenders and quarters up to the bumpers' depths (not round the corners: their pieces lie flat), the boot lid behind the deck
      // with the tail's shoulders (no rear glass: the default takes the tail's last 25 cm)
      regions: (std) => {
        const by = (p, o) => std.filter(r => r.part === p).map(r => Object.assign({}, r, o || {}));
        return [].concat(by('mirrorL'), by('mirrorR'), by('doorL'), by('doorR'), by('bumperF', { x: [1.82, 2.6], bands: ['side', 'window'], y: null }),
          by('bumperF', { x: [1.51, 2.6] }), by('bumperR', { x: [-2.6, -1.46] }), by('fenderL', { x: [0.55, 1.82] }), by('fenderR', { x: [0.55, 1.82] }),
          by('quarterL', { x: [-1.81, -0.5] }), by('quarterR', { x: [-1.81, -0.5] }), by('hood'), by('trunk', { x: [-2.6, -1.11] }));
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1], SEAT = [0.5, 0.39, 0.27], HOOP = [0.7, 0.71, 0.74], TOP = [0.05, 0.05, 0.055], AMB = [1, 0.62, 0.1];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (the sills: from the rear arch to the front one)
        // ---- the shell: the paint; the cockpit's top open; the scuttle's top dark (the dashboard under the glass); the sills a shade
        //      darker, black ledges in the arches, the bumpers' undersides a little darker than the paint ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : K.shade(P, 0.86);
          if (kind === 'r' && e >= 3 && e <= 5) return null;
          if (kind === 'gf' && e >= 3 && e <= 5) return D;
          return P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, high: 'body' } } });
        const DC = L.decal, SH = K.shade(P, 0.45);
        // the doors' shut lines (the side and the shoulder), the handles; the side markers on the bumper's flanks
        for (const x of [-0.5, 0.55]) { DC.side([[x - 0.006, 0.31], [x + 0.006, 0.31], [x + 0.006, 0.68], [x - 0.006, 0.68]], SH, null, 0.004);
          DC.band([[x - 0.006, 0], [x + 0.006, 0], [x + 0.006, 1], [x - 0.006, 1]], SH, null, 0.004); }
        K.deli('vrata', () => DC.side([[-0.42, 0.615], [-0.31, 0.615], [-0.31, 0.64], [-0.42, 0.64]], B, null, 0.005));   // (the garage's doors in their place: mounts.vrata)
        const zm = K.fitted && K.fitted.zmigavci;   // (the garage's indicators: the stock ones go, the side markers with them)
        if (!zm) DC.side([[1.64, 0.43], [1.74, 0.43], [1.74, 0.46], [1.64, 0.46]], AMB, null, 0.005);
        DC.side([[1.51, 0.494], [1.9, 0.494], [1.9, 0.506], [1.51, 0.506]], SH, null, 0.004);   // (the front bumper's top on its flanks)
        // ---- the nose: the smiling mouth (wide, its top flatter than its bottom), the indicators in the bumper's corners ----
        K.part('bumperF', () => {
          K.deli('maska', () => {   // (the garage's grille in the mouth's place: mounts.maska)
            const m = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, s = Math.sin(a); m.push([1.983, 0.335 + s * (s > 0 ? 0.045 : 0.08), -Math.cos(a) * 0.33]); }
            K.face(m, B);
            const lip = [[1.986, 0.4, 0.24]]; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; lip.push([1.986, 0.392 - Math.sin(a) * 0.05, Math.cos(a) * 0.24]); }
            K.face(lip.concat([[1.986, 0.4, -0.24]]), P);   // (its upper lip, the paint over the mouth's middle: the corners turn up)
          });
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) { const q = [[0.15, 0.35], [0.8, 0.35], [0.8, 0.41], [0.15, 0.41]].map(([t, y]) => [1.93 + 0.05 * t + 0.0038, y, sd * (0.665 - 0.145 * t + 0.0013)]);
            K.face(sd > 0 ? q : q.reverse(), AMB); } });
          K.deli('aero', () => {}); K.deli('relijske_luci', () => {});   // (the garage's kit and rally lamps: none stock)
        });
        // ---- the pop-up lamps, raised: a pod on each front corner grown out of the body (the user's: one with the car): its tail rising out
        //      of the bonnet, its outer side running down into the wing's shoulder, its face black (the lens in it, leaning forward as the
        //      lamp's face: mounts.zarometi); the body's (the lamp units stay when a fender or the bonnet goes, as their mechanism does) ----
        const surf = (x, z) => { const yt = L.prop(x, 'yt'), wt = L.prop(x, 'wt'); return Math.abs(z) <= wt ? K.topY(x, z) : yt + (L.prop(x, 'ybelt') - yt) * (Math.abs(z) - wt) / (L.prop(x, 'w') - wt); };
        const xf = (y) => 1.656 + (y - 0.728) * 0.08;   // (the face: 4 mm behind the lamp's)
        for (const sd of [-1, 1]) {
          const ring = (x, top, k, fr) => { const X = (y) => fr ? xf(y) : x, w = L.prop(x, 'w'), yb = L.prop(x, 'ybelt'), at = (z, y) => [X(y), y, sd * z];
            const ya = surf(x, 0.47) - 0.004, yi = surf(x, 0.49) + (top - surf(x, 0.49)) * k, yo = surf(x, 0.77) + (top - surf(x, 0.77)) * k;
            return [at(0.47, ya), at(0.49, yi), at(0.77, yo), at(w, yb)]; };
          K.skin([ring(1.27, 0.82, 0), ring(1.47, 0.82, 1), ring(1.63, 0.83, 1), ring(1.66, 0.79, 1, true)], P, null, P, { host: 'body' });
          const q = [[0.665, 0.49], [0.665, 0.77], [0.787, 0.77], [0.787, 0.49]].map(([y, z]) => [xf(y) + 0.001, y, sd * z]);
          K.face(sd > 0 ? q.reverse() : q, B, { host: 'body' });   // (the black face round the lens)
        }
        // (the lenses parts of their own: headL, headR; the garage's lamps in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.669, 0.728, sd * 0.63, 0.05, { shape: 'rect', w: 0.25, h: 0.095, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the windscreen: one pane facing forward (the driver sees out through it) in its black frame; the wipers; the mirrors ----
        K.face([[0.55, 0.82, 0.66], [0.55, 0.82, -0.66], [0.13, 1.13, -0.6], [0.13, 1.13, 0.6]], G, { part: 'body' });
        K.part('body', () => {
          K.bar([0.13, 1.14, -0.615], [0.13, 1.14, 0.615], 0.022, B, { n: 4 });
          for (const sd of [-1, 1]) K.bar([0.555, 0.81, sd * 0.672], [0.13, 1.14, sd * 0.612], 0.02, B, { n: 4 });
        });
        for (const z of [-0.42, 0.06]) K.bar([0.6, 0.836, z - 0.24], [0.57, 0.842, z + 0.24], 0.009, B, { n: 3, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.45, 0.8, sd * 0.9, { col: B, w: 0.05, h: 0.075, d: 0.13, z0: sd * 0.79 }); });
        // ---- the tail: the oval lamps in black bezels (the lit lens a rounded bar: the tail mesh), the plate on the bumper, the pipe ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) {   // (the garage's lamps in their place: mounts.zadnje_luci)
          const zc = sd * 0.4, bz = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bz.push([-1.972, 0.66 + Math.sin(a) * 0.072, zc + Math.cos(a) * 0.165]); }
          const tp = sd < 0 ? 'tailL' : 'tailR';   // (each side's lamp a part of its own, with its bezel)
          K.face(bz, B, { host: tp });
          K.tailLamp(-1.974, 0.66, zc, 0.17, 0.1, { d: 0.012, host: tp });
          for (const s2 of [-1, 1]) K.tailLamp(-1.98, 0.66, zc + s2 * 0.085, 0.1, 0.1, { round: true, host: tp });
        } });
        K.box(-1.97, 0.375, 0, 0.006, 0.11, 0.4, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the plate: a part of its own on the bumper)
        K.rect(-1.972, 0.5, 0, 1.28, 0.012, SH, { dir: '-x', part: 'bumperR' }); DC.side([[-1.97, 0.494], [-1.47, 0.494], [-1.47, 0.506], [-1.97, 0.506]], SH, null, 0.004);   // (its top's shut line)
        const exG = K.deli('auspuh', () => K.exhaust(-1.995, 0.25, 0.42, 0.032, 0.2, { part: 'body' }));
        K.deli('zamasek', () => { const fy = L.topY(-1.0, 0.6) + 0.004, fc = []; for (let i = 0; i < 8; i++) { const a = -i / 8 * Math.PI * 2; fc.push([-1.0 + Math.cos(a) * 0.045, fy, 0.6 + Math.sin(a) * 0.045]); }
          K.face(fc, [0.2, 0.2, 0.21], { part: 'body' }); });   // (the fuel filler's cap on the right of the deck; the garage's on the right rear quarter)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (the garage's tow points and mudflaps: none stock)
        // a box as K.box's (its bottom's middle, its length, height and width), only the faces of it in sight: S of t(op) d(own) f(ront) b(ack) l(eft) r(ight)
        const slab = (S, x, y, z, l, h, w, col, top, o) => { for (const [k, dir, dx, dy, dz, a, b] of [['t', 'y', 0, h, 0, l, w], ['d', '-y', 0, 0, 0, l, w], ['f', 'x', l / 2, h / 2, 0, w, h], ['b', '-x', -l / 2, h / 2, 0, w, h], ['l', '-z', 0, h / 2, -w / 2, l, h], ['r', 'z', 0, h / 2, w / 2, l, h]])
          if (S.includes(k)) K.rect(x + dx, y + dy, z + dz, a, b, k === 't' && top || col, Object.assign({ dir }, o || { part: 'body' })); };
        // ---- the cockpit (a block of its own). The kit draws the inner block only once a door opens or a part is off, so what an open
        //      car shows whole stays in the outer shell, within every car's 1480: in Normalni the seats, the dashboard with its two
        //      dials, the wheel; the rest of it in the inner block (IN). Visoki has the room (2400): there only what the
        //      dashboard hides (the stack, the pedals) is inner (OH: outer in Visoki alone). Tan buckets (dark
        //      bolsters, a headrest each), the tunnel between them (the lever in its gaiter, the handbrake, the cubby's lid), the black
        //      dashboard (the hooded pod before the driver: two big dials; round vents, the radio and the heater's knobs on the middle
        //      stack, the glovebox's lid), the three-spoke wheel square on its column, the pedals and the mats in the footwells, the
        //      mirror under the windscreen's frame, the doors' cards (theirs: each swings and falls with its door); the driver in the
        //      left seat. Visoki (K.hi): the two small dials, the seams, the speakers, his
        //      legs to the pedals. The roll hoop behind them (never crushed or dented), the soft top folded on the deck behind it ----
        K.driver(-0.47, 1.06, -0.33, { r: 0.125, lean: 0.3, suit: [0.15, 0.17, 0.2], hands: [0.02, 0.78, 0.16] });
        { const OB = { part: 'body' }, IN = { inner: true, part: 'body' }, OH = K.hi ? OB : IN, CH = K.chrome, PL2 = [0.15, 0.15, 0.16], PL3 = [0.26, 0.26, 0.27], DK = [0.035, 0.035, 0.04], DT = [0.06, 0.06, 0.065], SEAT2 = [0.36, 0.27, 0.18];
          const CARP = [0.13, 0.12, 0.12], MAT = [0.05, 0.05, 0.055], WH = [0.9, 0.9, 0.86], AL = [0.4, 0.41, 0.43], DZ = -0.33;   // (DZ: the driver's middle)
          const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];   // (a face seen from the side out points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || OB); };
          const bar = (a, b, r, col, n, o) => K.bar(a, b, r, col, { n: n || 3, ...(o || OB) }), BK = [-1, 0, 0], UP = [0, 1, 0];   // (BK: facing back, towards the seats)
          const disc = (x, y, z, r, n, col, o) => { const q = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; q.push([x, y + Math.cos(a) * r, z + Math.sin(a) * r]); } face(q, col, BK, o); };   // (a round face, two triangles fewer than K.discX)
          // the carpet over the floor, a dark mat in each footwell; the tunnel up the middle (its top vinyl)
          face([[-0.755, 0.213, -0.75], [0.3, 0.213, -0.75], [0.3, 0.213, 0.75], [-0.755, 0.213, 0.75]], CARP, UP, OH);
          for (const sd of [-1, 1]) K.rect(0.03, 0.216, sd * 0.42, 0.48, 0.5, MAT, { dir: 'y', ...OH });
          slab('tlr', -0.23, 0.21, 0, 1.06, 0.15, 0.18, CARP, PL2, OH);
          // the seats: the cushion between its bolsters, the back a shaped plate leaning 0.32 (the driver's back on it), its bolsters, the
          // headrest over it (under the hoop's top)
          const bk = (t, d) => [-0.5 - 0.3146 * 0.52 * t + 0.9492 * (d || 0), 0.385 + 0.9492 * 0.52 * t + 0.3146 * (d || 0)];   // (the back's middle plane: t up it, d ahead of it)
          for (const sd of [-1, 1]) { const zc = sd * 0.33, at = (t, d, z) => [bk(t, d)[0], bk(t, d)[1], zc + z];
            slab('tf', -0.3, 0.25, zc, 0.46, 0.115, 0.34, SEAT2, SEAT);
            for (const e of [-1, 1]) slab('tflr', -0.3, 0.25, zc + e * 0.2, 0.46, 0.15, 0.06, SEAT2, null, OH);
            K.plate([[0, 0.19], [0.6, 0.2], [1, 0.155], [1, -0.155], [0.6, -0.2], [0, -0.19]].map(([t, z]) => at(t, 0, z)), 0.09, SEAT, OB);
            for (const e of [-1, 1]) K.plate([at(0.04, -0.02, e * 0.212), at(0.04, 0.11, e * 0.212), at(0.66, 0.075, e * 0.212), at(0.66, -0.02, e * 0.212)], 0.045, SEAT2, OH);
            K.plate([[1, 0.105], [1.24, 0.095], [1.24, -0.095], [1, -0.105]].map(([t, z]) => at(t, 0.005, z)), 0.07, SEAT2, OB);
            if (K.hi && sd > 0) {   // (Visoki, the passenger's seat in sight: the seams across its back and its cushion)
              for (const t of [0.26, 0.52, 0.78]) face([at(t - 0.01, 0.047, -0.13), at(t - 0.01, 0.047, 0.13), at(t + 0.01, 0.047, 0.13), at(t + 0.01, 0.047, -0.13)], SEAT2, [1, 0.3, 0]);
              for (const x of [-0.38, -0.22]) face([[x - 0.005, 0.3675, zc - 0.14], [x + 0.005, 0.3675, zc - 0.14], [x + 0.005, 0.3675, zc + 0.14], [x - 0.005, 0.3675, zc + 0.14]], SEAT2, UP); }
            if (sd > 0) bar([-0.75, 0.68, zc + 0.28], [-0.44, 0.24, zc + 0.27], 0.013, [0.2, 0.2, 0.22], 3, OH); }   // (the passenger's belt down from the bulkhead beside the seat)
          // the tunnel's: the lever in its gaiter (a white-topped knob), the handbrake beside the passenger, the cubby's lid between the backs
          face([[-0.12, 0.3615, -0.06], [0.02, 0.3615, -0.06], [0.02, 0.3615, 0.06], [-0.12, 0.3615, 0.06]], DT, UP, OH);
          K.cyl([-0.05, 0.36, 0], [-0.06, 0.43, 0], 0.045, DK, { n: 6, r2: 0.014, capA: null, capB: null, ...OH });
          bar([-0.06, 0.43, 0], [-0.085, 0.545, 0], 0.008, CH, 3, OH);
          K.box(-0.087, 0.535, 0, 0.044, 0.044, 0.044, 0, DK, WH, true, OH);
          bar([-0.44, 0.365, 0.035], [-0.29, 0.43, 0.035], 0.011, PL3, 3, OH); bar([-0.29, 0.43, 0.035], [-0.21, 0.465, 0.035], 0.017, DK, 4, OH);
          slab('tflr', -0.61, 0.36, 0, 0.26, 0.03, 0.15, SEAT2, null, OH);
          // the dashboard: one skin from wall to wall under the scuttle (its face upright, then falling away to the knees); the pod before
          // the driver (its face the dials': a chrome rim, a black face, a needle; white ticks; Visoki: two small dials at its ends)
          const dash = (z) => [[0.3, 0.822, z * 0.795], [0.1, 0.8, z * 0.795], [0.1, 0.7, z * 0.96], [0.15, 0.6, z], [0.3, 0.58, z]];
          K.skin([dash(-0.805), dash(0.805)], (k, e) => e === 0 ? DT : e === 2 || e === 3 ? [0.12, 0.12, 0.13] : D, D, D, OB);
          const pod = (x, k) => [[-0.18, 0.7], [-0.18, 0.8], [-0.15, 0.8 + 0.03 * k], [-0.06, 0.8 + 0.045 * k], [0.06, 0.8 + 0.045 * k], [0.15, 0.8 + 0.03 * k], [0.18, 0.8], [0.18, 0.7]].map(([z, y]) => [x, y, DZ + z]);
          K.skin([pod(0.094, 1), pod(0.3, 0.6)], D, DK, null, OB);
          const dial = (y, z, r, n, a, ticks) => { disc(0.0915, y, z, r + 0.007, n, CH, OH); disc(0.09, y, z, r, n, DK);
            const c = Math.cos(a), s = Math.sin(a);
            for (let i = 0; i < ticks; i++) { const t = -0.7 + i * (Math.PI + 1.4) / (ticks - 1), ct = Math.cos(t), st = Math.sin(t);
              face([[0.0885, y + st * r * 0.92, z - ct * r * 0.92], [0.0885, y + st * r * 0.64 + ct * 0.004, z - ct * r * 0.64 + st * 0.004], [0.0885, y + st * r * 0.64 - ct * 0.004, z - ct * r * 0.64 - st * 0.004]], WH, BK, OH); }
            face([[0.0875, y + s * r * 0.86, z - c * r * 0.86], [0.0875, y + c * 0.006, z + s * 0.006], [0.0875, y - c * 0.006, z - s * 0.006]], [0.95, 0.3, 0.08], BK); };
          dial(0.752, DZ - 0.075, 0.04, K.hi ? 10 : 8, 1.9, K.hi ? 6 : 4); dial(0.752, DZ + 0.075, 0.04, K.hi ? 10 : 8, 0.6, K.hi ? 6 : 4);
          if (K.hi) { dial(0.765, DZ - 0.151, 0.017, 6, 1.2, 0); dial(0.765, DZ + 0.151, 0.017, 6, 2.2, 0); }
          // the round vents (one at each end, two over the middle stack), the stack under them (the radio, the heater's three knobs), the
          // glovebox's lid on the falling face before the passenger, its latch
          for (const z of [-0.57, -0.065, 0.065, 0.57]) { disc(0.097, 0.752, z, 0.036, 8, PL3, OH); disc(0.0955, 0.752, z, 0.027, 8, DK, OH); K.rect(0.0945, 0.752, z, 0.05, 0.008, PL3, { dir: '-x', ...IN }); }
          slab('blr', 0.21, 0.36, 0, 0.2, 0.33, 0.22, PL2, null, IN);
          K.rect(0.108, 0.565, 0, 0.17, 0.055, DK, { dir: '-x', ...IN });
          for (const z of [-0.065, 0, 0.065]) disc(0.108, 0.475, z, 0.018, 6, PL3, IN);
          const lid = (s, z, dx) => [0.1 + 0.05 * s - 0.0036 - (dx || 0), 0.7 - 0.1 * s - 0.0018, z];   // (on the falling face: s down it)
          face([lid(0.1, 0.19), lid(0.1, 0.56), lid(0.88, 0.56), lid(0.88, 0.19)], PL2, BK, OH);
          face([lid(0.16, 0.345, 0.002), lid(0.16, 0.405, 0.002), lid(0.3, 0.405, 0.002), lid(0.3, 0.345, 0.002)], CH, BK, OH);
          K.rect(0.1065, 0.568, -0.02, 0.07, 0.022, [0.95, 0.55, 0.12], { dir: '-x', ...IN }); disc(0.1065, 0.565, 0.06, 0.012, 6, PL3, IN);   // (the radio's lit display and its knob)
          if (K.hi) K.rect(0.097, 0.752, 0, 0.03, 0.022, [0.75, 0.1, 0.08], { dir: '-x', part: 'body' });   // (Visoki: the hazard switch between the vents)
          // the pedals under the dashboard (the clutch's and the brake's pads, the long accelerator)
          K.rect(0.27, 0.31, DZ - 0.1, 0.06, 0.05, AL, { dir: '-x', ...IN }); K.rect(0.27, 0.31, DZ, 0.06, 0.05, AL, { dir: '-x', ...IN });
          K.rect(0.27, 0.3, DZ + 0.1, 0.04, 0.11, AL, { dir: '-x', ...IN });
          // the driver's legs to them (Visoki): from the hips under the wheel over the knees to the ankles, each ring square to the leg there
          if (K.hi) for (const sd of [-1, 1]) K.skin([[-0.352, 0.447, 0.1, 0.072, 0.3], [-0.08, 0.53, 0.15, 0.066, -0.2], [0.2, 0.3, 0.1, 0.05, -0.69]].map(([x, y, z, r, t]) => [0, 1, 2, 3, 4, 5].map(i => {
            const a = i / 3 * Math.PI, u = Math.cos(a) * r; return [x - Math.sin(t) * u, y + Math.cos(t) * u, DZ + sd * z + Math.sin(a) * r]; })), [0.15, 0.17, 0.2], null, null, { smooth: true, part: 'body', noCrush: true, noDent: true, sub: 'driver' });
          // the mirror hanging under the windscreen's top frame (it folds with the frame)
          bar([0.13, 1.12, 0], [0.108, 1.092, 0], 0.007, D, 3, OH);
          K.box(0.1, 1.045, 0, 0.018, 0.052, 0.2, 0, D, null, false, OH);
          K.rect(0.0905, 1.071, 0, 0.18, 0.038, [0.62, 0.7, 0.78], { dir: '-x', ...OH });
          // the doors' cards (each its door's): the black panel, a tan insert, the arm rest, the chrome pull, the map pocket, the window's crank (Visoki: the speaker)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', dir = sd < 0 ? 'z' : '-z', z = sd * 0.8, oc = K.hi ? { host } : { host, inner: true }, rc = (x, y, dz, w, h, col) => K.rect(x, y, z - sd * dz, w, h, col, { dir, ...oc });
            rc(-0.2, 0.49, 0, 0.58, 0.34, [0.1, 0.1, 0.11]); rc(-0.22, 0.56, 0.003, 0.42, 0.12, SEAT);
            slab(sd < 0 ? 'tfbr' : 'tfbl', -0.24, 0.44, z - sd * 0.028, 0.34, 0.04, 0.056, PL2, null, oc);
            rc(0.01, 0.6, 0.005, 0.075, 0.022, CH); rc(-0.3, 0.37, 0.003, 0.32, 0.07, PL2);
            { const ci = { host, inner: true }; K.rect(0.045, 0.53, z - sd * 0.006, 0.034, 0.034, PL3, { dir, ...ci }); K.bar([0.045, 0.53, z - sd * 0.006], [-0.02, 0.495, z - sd * 0.034], 0.008, CH, { n: 3, ...ci }); }
            if (K.hi) { const sp = []; for (let i = 0; i < 6; i++) { const a = -sd * i / 6 * Math.PI * 2; sp.push([0.0 + Math.cos(a) * 0.05, 0.4 + Math.sin(a) * 0.05, z - sd * 0.004]); }
              K.face(sp, DK, { host }); } }
          // the steering wheel (the driver's hands on it at nine and three): a round rim (a skin round the column's axis: square on it,
          // its top towards the windscreen), three spokes, the hub with its pad, the column into the dashboard (Visoki: a rounder rim; Normalni: the
          // spokes and the pad flat, towards the driver)
          K.part('body', () => { const C = [0.03, 0.77, DZ], ax = [0.8655, -0.501], e2 = [-ax[1], ax[0]], RW = 0.16, rr = 0.015, NS = K.hi ? 10 : 8;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= NS; i++) { const a = i / NS * Math.PI * 2; rings.push([[RW - rr, -rr * 0.8], [RW + rr, -rr * 0.8], [RW, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055]);
            for (const a of [0, Math.PI, -Math.PI / 2]) { if (K.hi) K.bar(at(a, 0.035, 0.008), at(a, RW - rr, 0), 0.011, PL2, { n: 4 });
              else face([at(a - 0.3, 0.035, 0), at(a + 0.3, 0.035, 0), at(a + 0.08, RW - rr, 0), at(a - 0.08, RW - rr, 0)], PL2, [-1, 0.5, 0]); }
            if (K.hi) K.cyl(at(0, 0, -0.012), at(0, 0, 0.03), 0.045, D, { n: 8, capA: PL2, capB: null });
            else face([0, 1, 2, 3, 4, 5].map(i => at(i / 3 * Math.PI, 0.045, -0.012)), PL2, [-1, 0.5, 0]);
            K.bar(at(0, 0, 0.03), [0.22, 0.66, DZ], 0.024, D, { n: K.hi ? 4 : 3 });
          }); }
        const hx = -0.84;
        K.cage([[[hx + 0.02, 0.84, -0.56], [hx, 1.12, -0.55]], [[hx, 1.12, -0.55], [hx - 0.01, 1.2, -0.44]], [[hx - 0.01, 1.2, -0.44], [hx - 0.01, 1.2, 0.44]], [[hx - 0.01, 1.2, 0.44], [hx, 1.12, 0.55]],
          [[hx, 1.12, 0.55], [hx + 0.02, 0.84, 0.56]], [[hx, 1.13, -0.53], [-1.06, 0.87, -0.5]], [[hx, 1.13, 0.53], [-1.06, 0.87, 0.5]]], 0.024, HOOP, { n: 6, noCrush: true, noDent: true });
        const prof2 = [[-0.87, 0.85], [-0.895, 0.925], [-0.97, 0.965], [-1.055, 0.94], [-1.1, 0.865]];
        K.skin([[-0.6, 0.8], [-0.52, 1], [0.52, 1], [0.6, 0.8]].map(([z, k]) => prof2.map(([x, y]) => [x, 0.85 + (y - 0.85) * k, z])), TOP, TOP, TOP, { part: 'body' });
        K.part('trunk', () => { K.deli('krilo', () => {}); K.deli('prtljaznik', () => {}); K.deli('antena', () => {}); });   // (the garage's wing, lid and aerials on the boot lid: none stock)
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet top: none stock)
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});   // (the garage's stripes, decals, sun strip, calipers: none stock)
        // ---- the hinges: the bonnet at the windscreen, the boot lid at the deck, the doors at their front edges ----
        for (const sd of [-1, 1]) K.rect(0.542, 0.485, sd * 0.728, 0.216, 0.43, [0.1, 0.1, 0.11], { dir: '-x', part: 'body' });   // (the doors' pillars, from the dashboard's ends out to the skin: with a door open nothing shows past the dashboard; behind the closed door's card)
        K.hinge('hood', [0.56, 0.83, -0.6], [0.56, 0.83, 0.6]);
        K.hinge('trunk', [-1.115, 0.86, -0.6], [-1.115, 0.86, 0.6]);
        K.hinge('doorL', [0.55, 0.3, -0.84], [0.55, 0.75, -0.84]); K.hinge('doorR', [0.55, 0.3, 0.84], [0.55, 0.75, 0.84]);
        // ---- inside (seen once a part is off): the engine bay (below), the radiator behind the mouth, the spare lying in the boot; the
        //      boot's front wall and the bay's firewall (the cockpit's bulkheads face the cockpit only: from the boot or the bay they would
        //      show the seats and the footwell), the lining's ring 3 cm in, facing back / forward. The boot's wall is in the outer shell (it
        //      faces back, never seen from the seat): a low camera behind the car looks in under the tail and would see the seats' bases ----
        K.tyre(-1.56, 0.33, 0.12, { axis: 'y', r: 0.24, w: 0.12, inner: true, part: 'body' });
        const wall = (x, yt, wt, cr, ybelt, dir, inner) => { const q = [[0.2, 0.753], [0.3, 0.81], [Math.min(ybelt, yt - 0.03), 0.81], [yt - 0.03, wt - 0.03], [yt - 0.03 + cr, (wt - 0.03) * 0.38]], R = q.map(([y, z]) => [x, y, dir * z]);
          K.face(R.concat(q.slice().reverse().map(([y, z]) => [x, y, -dir * z])), K.lining, { inner, part: 'body' }); };
        wall(-0.766, 0.845, 0.67, 0, 0.685, 1, false); wall(0.306, 0.825, 0.68, 0.03, 0.675, -1, true);
        // ---- the engine bay (KOLIBRI's level, this car's own engine): a lengthwise twin-cam four. The block (its lower half narrow, behind the
        //      anti-roll bar), the head's shoulder, two rounded cam covers with the plugs' valley between, the bell housing to the firewall; on
        //      the right the plenum with a runner to each cylinder and the throttle, on the left the exhaust's four pipes into one; the air comes
        //      from the filter's box by a pipe across the bay ahead of the engine. The filter with its duct, the belt cover with the alternator
        //      and the battery in the boot stand in the garage's places: a part from the garage takes theirs ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (dir) => Object.assign({ dir }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], IR = [0.3, 0.31, 0.33], HO = [0.1, 0.1, 0.11], DKG = [0.2, 0.2, 0.22], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], YE = [0.86, 0.7, 0.12], BL = [0.15, 0.3, 0.7], PD = K.shade(P, 0.62);
          const N4 = K.hi ? 4 : 3;   // (the thin bars: three-sided on Normalni, the room for the mechanics under the floor)
          const hex = (r) => [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r]), X4 = [0.65, 0.76, 0.87, 0.98];
          slab('fblr', 0.8, 0.235, 0, 0.44, 0.115, 0.3, IR, null, o); slab('fblr', 0.82, 0.35, 0, 0.5, 0.08, 0.38, IR, null, o); K.box(0.82, 0.43, 0, 0.5, 0.1236, 0.46, 0, AL2, null, true, o);
          for (const sd of [-1, 1]) { const q = [[-0.058, 0.5536], [-0.05, 0.598], [0, 0.6144], [0.05, 0.598], [0.058, 0.5536]], at = (x, i) => [x, q[i][1], sd * 0.085 + q[i][0]];   // (open below, on the head)
            for (let i = 0; i < 4; i++) K.face([at(0.6, i), at(0.6, i + 1), at(1.04, i + 1), at(1.04, i)], AL, o);
            K.face([0, 1, 2, 3, 4].map(i => at(0.6, 4 - i)), AL, o); K.face([0, 1, 2, 3, 4].map(i => at(1.04, i)), AL, o); }
          K.cyl([0.57, 0.385, 0], [0.316, 0.38, 0], 0.14, AL2, ob(8, { r2: 0.11, capA: null, capB: null }));
          // right: the plenum, the runners, the throttle, the pipe across the bay (at x 1.245, ahead of the garage's turbo and its cooler)
          K.cyl([0.62, 0.5, 0.41], [1.06, 0.5, 0.41], 0.052, AL, ob(8, { capA: AL2, capB: AL2 }));
          for (const x of X4) K.bar([x, 0.5, 0.225], [x, 0.5, 0.37], 0.026, AL2, ob(N4));
          slab('tdflr', 1.085, 0.46, 0.41, 0.06, 0.08, 0.08, DKG, null, o);
          K.sweep(hex(0.035), [[1.11, 0.5, 0.41], [1.19, 0.505, 0.41], [1.245, 0.515, 0.34], [1.245, 0.52, -0.26]], HO, Object.assign({ capB: [0.04, 0.04, 0.05] }, o));
          // left: the filter's box against the block with its duct, the exhaust manifold below it
          K.deli('filter_zraka', () => { slab('dfblr', 0.68, 0.48, -0.325, 0.26, 0.09, 0.19, DKG, null, o); K.box(0.68, 0.57, -0.325, 0.27, 0.045, 0.2, 0, HO, null, true, o);
            K.sweep(hex(0.035), [[0.81, 0.53, -0.33], [1.19, 0.525, -0.33], [1.245, 0.52, -0.255]], HO, o); });
          for (let i = 0; i < 4; i++) { const x1 = 0.7 + 0.053 * i, q = (0.9 - x1) / 0.58; K.bar([X4[i], 0.45, -0.22], [x1, 0.365 - 0.095 * q, -0.33 + 0.07 * q], 0.02, EX, ob(N4)); }
          K.bar([0.9, 0.365, -0.33], [0.32, 0.27, -0.26], 0.034, EX, ob(6));
          // in front: the belt cover with the crank's pulley, the alternator
          K.deli('turbo', () => { K.box(1.0825, 0.33, 0, 0.025, 0.26, 0.3, 0, DKG, null, true, o); K.discX(1.097, 0.35, 0, 0.055, 8, IR, 1, o); K.cyl([0.98, 0.37, 0.236], [1.09, 0.37, 0.236], 0.052, AL2, ob(8, { capA: null, capB: IR })); });
          // the front: the radiator with its fins, two fans and two hoses between the painted panels, the tie bar over it, the crash bar
          slab('dfblr', 1.8, 0.26, 0, 0.05, 0.28, 0.72, [0.42, 0.44, 0.47], null, o);
          for (const y of [0.33, 0.4, 0.47]) K.rect(1.8265, y, 0, 0.7, 0.016, HO, od('x'));
          for (const sd of [-1, 1]) { K.discX(1.7735, 0.4, sd * 0.175, 0.13, 8, HO, -1, o); slab(sd < 0 ? 'tfbl' : 'tfbr', 1.79, 0.24, sd * 0.52, 0.02, 0.3, 0.32, PD, null, o); K.bar([1.8, 0.38, sd * 0.42], [1.855, 0.38, sd * 0.42], 0.03, DKG, ob(N4)); }
          K.box(1.8, 0.54, 0, 0.07, 0.015, 1.0, 0, PD, null, false, o); K.box(1.87, 0.34, 0, 0.04, 0.08, 1.0, 0, DKG, null, false, o);
          for (const [a, b, c] of [[[1.775, 0.5, 0.28], [1.28, 0.445, 0.262], [1.05, 0.45, 0.225]], [[1.775, 0.32, -0.28], [1.2, 0.395, -0.28], [1.04, 0.4, -0.185]]]) { K.bar(a, b, 0.026, HO, ob(N4)); K.bar(b, c, 0.026, HO, ob(N4)); }
          // the washer's and the coolant's bottles on the panels, the brakes' servo with its cylinder and pot, the fuse box, the loom on the firewall
          slab('tblr', 1.72, 0.3, 0.46, 0.12, 0.18, 0.12, TK, BL, o); slab('tblr', 1.72, 0.32, -0.46, 0.12, 0.17, 0.14, TK, HO, o);
          K.cyl([0.31, 0.6, -0.36], [0.4, 0.6, -0.36], 0.09, HO, ob(8, { capA: null })); K.bar([0.4, 0.6, -0.36], [0.5, 0.6, -0.36], 0.022, AL2, ob(N4)); slab('tflr', 0.455, 0.618, -0.36, 0.09, 0.05, 0.05, TK, HO, o);
          slab('tflr', 0.358, 0.56, 0.5, 0.1, 0.08, 0.18, HO, null, o); K.bar([0.32, 0.67, -0.26], [0.32, 0.67, 0.5], 0.012, HO, ob(3));
          K.deli('akumulator', () => { K.box(-1.65, 0.236, -0.5, 0.2, 0.17, 0.14, 0, HO, null, true, o);
            if (K.hi) { for (const [z, c] of [[-0.535, [0.7, 0.1, 0.08]], [-0.465, AL2]]) K.box(-1.59, 0.406, z, 0.03, 0.018, 0.03, 0, c, null, true, o); K.box(-1.69, 0.406, -0.5, 0.03, 0.006, 0.15, 0, AL2, null, true, o); } });
          if (K.hi) {   // (Visoki: the small things)
            // the coils behind the head with a lead to each plug, the oil's cap and its dipstick, the injectors on their rail, the lambda sensor
            K.box(0.555, 0.5, 0, 0.05, 0.08, 0.14, 0, HO, null, true, o); X4.forEach((x, i) => K.bar([0.575, 0.574, (i - 1.5) * 0.012], [x, 0.56, (i - 1.5) * 0.005], 0.006, [0.62, 0.12, 0.1], ob(3)));
            K.cyl([0.94, 0.605, 0.085], [0.94, 0.632, 0.085], 0.028, YE, ob(6, { capA: null })); K.bar([0.925, 0.45, 0.236], [0.925, 0.6, 0.262], 0.005, YE, ob(3));
            K.bar([0.63, 0.548, 0.3], [1.0, 0.548, 0.3], 0.01, AL, ob(4)); for (const x of X4) K.bar([x, 0.545, 0.3], [x, 0.51, 0.255], 0.009, HO, ob(3));
            K.bar([0.6, 0.316, -0.297], [0.6, 0.37, -0.33], 0.011, AL2, ob(4));
            // the fans' hubs and blades, the radiator's cap, the bottles' caps, the bonnet's latch
            for (const sd of [-1, 1]) { for (const [w, h] of [[0.24, 0.03], [0.03, 0.24]]) K.rect(1.7725, 0.4, sd * 0.175, w, h, DKG, od('-x')); K.discX(1.7715, 0.4, sd * 0.175, 0.035, 6, AL2, -1, o); }
            K.cyl([1.8, 0.553, 0.25], [1.8, 0.572, 0.25], 0.025, AL2, ob(6, { capA: null })); K.cyl([1.72, 0.478, 0.46], [1.72, 0.498, 0.46], 0.024, HO, ob(6, { capA: null })); K.cyl([1.72, 0.488, -0.46], [1.72, 0.508, -0.46], 0.024, HO, ob(6, { capA: null }));
            K.box(1.8, 0.555, 0, 0.04, 0.02, 0.07, 0, AL2, null, true, o);
            // the pop-up lamps' motors with their cranks
            for (const sd of [-1, 1]) { K.box(1.56, 0.53, sd * 0.5, 0.08, 0.06, 0.08, 0, DKG, null, false, o); K.bar([1.56, 0.56, sd * 0.545], [1.49, 0.585, sd * 0.545], 0.008, AL2, ob(3)); }
            // the brakes' lines, the throttle's cable, the servo's and the heater's hoses, the wiper's motor, the steering's shaft
            for (const x of [0.43, 0.47]) { K.bar([x, 0.59, -0.375], [x, 0.5, -0.45], 0.005, AL2, ob(3)); K.bar([x, 0.5, -0.45], [0.8, 0.3, -0.45], 0.005, AL2, ob(3)); }
            K.bar([1.085, 0.545, 0.41], [0.7, 0.6, 0.4], 0.005, HO, ob(3)); K.bar([0.7, 0.6, 0.4], [0.318, 0.62, 0.36], 0.005, HO, ob(3));
            K.bar([0.37, 0.64, -0.285], [0.4, 0.62, 0.3], 0.01, HO, ob(3)); K.bar([0.4, 0.62, 0.3], [0.64, 0.545, 0.4], 0.01, HO, ob(3));
            for (const z of [-0.145, -0.19]) K.bar([0.318, 0.525, z], [0.575, 0.445, z], 0.014, HO, ob(4));
            K.cyl([0.31, 0.7, -0.08], [0.4, 0.7, -0.08], 0.035, AL2, ob(6, { capA: null })); K.bar([0.311, 0.5, -0.36], [0.75, 0.3, -0.42], 0.012, AL2, ob(4));
          } }
        // ---- the underbody (the inner block; seen from below on the garage's lift), within the inner block's room: Normalni the black floor pan
        //      close under the carpet, the narrow tunnel in it and the mechanics as flat faces; Visoki the channel over the rear axle and the
        //      mechanics round: the finned sump, the gearbox's tail, the propshaft to the rear differential, the half shafts, the flat tank's two halves, the exhaust
        //      with its catalyst down the middle and the silencer across under the tail (in the garage's drum's place: mounts.auspuh), a cross
        //      member, the tray under the nose, the lower arms ----
        { const F = (pts, col, d, x) => { const [a, b, c] = pts, u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]);   // (a face looking the way d)
            K.face((u[1] * v[2] - u[2] * v[1]) * d[0] + (u[2] * v[0] - u[0] * v[2]) * d[1] + (u[0] * v[1] - u[1] * v[0]) * d[2] < 0 ? pts.slice().reverse() : pts, col, x); };
          const DN = [0, -1, 0], pr = (x, k) => L.prop(x, k), [xf0, xf1, xr0, xr1] = [XB, K.arches[0].x + K.arches[0].half, K.arches[1].x - K.arches[1].half, XA], wn = 0.6;
          const Y0 = 0.2, TW = 0.082, TY = 0.335, XM = 0.296, CX0 = -1.24, CX1 = -0.98, CY = 0.27, CE = 0.36, o = { inner: true, part: 'body' }, hi = K.hi;
          const TX = hi ? CX1 : xr1, TL = hi ? 0.248 : Y0;   // (the tunnel's rear end: Visoki open into the channel, Normalni its roof comes down to the floor)
          const wS = (x0, x1) => Math.min(pr(x0, 'w'), pr(x1, 'w')) - 0.05, wc = wS(xr1, xf0);
          K.part('body', () => {
            const q = (pts, d) => F(pts, B, d, { inner: true });
            const pan = (x0, x1, z0, z1, y, y1) => q([[x0, y, z0], [x1, y, z0], [x1, y1 == null ? y : y1, z1], [x0, y1 == null ? y : y1, z1]], DN);
            for (const [x0, x1] of [[-1.925, xr0], [xf1, 1.93]]) { const y = Math.max(pr(x0, 'yb'), pr(x1, 'yb')) + 0.012; pan(x0, x1, -wS(x0, x1), wS(x0, x1), y); }   // (the overhangs)
            pan(xr0, hi ? CX0 : xr1, -wn, wn, Y0); pan(xf0, xf1, -wn, wn, Y0); pan(XM, xf0, -TW, TW, Y0);   // (between the wheels, under the bell housing)
            for (const s of [-1, 1]) { pan(xr1, xf0, s * TW, s * wc, Y0);   // (the floor beside the tunnel, the tunnel's wall)
              const w = [[XM, Y0, s * TW], [XM, TY, s * TW], [TX, TL, s * TW]]; if (hi) w.push([TX, Y0, s * TW]); q(w, [0, 0, -s]);
              if (hi) { pan(CX1, xr1, s * TW, s * wn, Y0); pan(CX0, CX1, 0, s * wn, CY, CE);   // (the channel over the half shafts, rising to the hubs)
                q([[CX0, Y0, 0], [CX0, Y0, s * wn], [CX0, CE, s * wn], [CX0, CY, 0]], [1, 0, 0]);
                q([[CX1, Y0, s * TW], [CX1, Y0, s * wn], [CX1, CE, s * wn], [CX1, CY, s * TW]], [-1, 0, 0]); } }
            q([[TX, TL, -TW], [XM, TY, -TW], [XM, TY, TW], [TX, TL, TW]], DN); q([[XM, Y0, -TW], [XM, Y0, TW], [XM, TY, TW], [XM, TY, -TW]], [-1, 0, 0]);
          }, { noCrush: true, inner: true });
          const ST = [0.2, 0.2, 0.22], ST2 = [0.33, 0.33, 0.36], AL2 = [0.48, 0.49, 0.52], EX = [0.44, 0.32, 0.24], SL = [0.5, 0.5, 0.52], TK = [0.17, 0.17, 0.18];
          const strap = (x0, x1, z0, z1, y, col) => F([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, DN, o);
          if (!hi) {   // the same mechanics as flat faces looking down (one over the other: the shafts, the tank, the differential, the exhaust lowest)
            const rib = (pts, r, col) => { const e = pts.map((p, i) => { const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, w = p[3] || r;   // (a flat pipe, mitred at its bends)
                return [1, -1].map(s => [p[0] - s * w * (b[2] - a[2]) / l, p[1], p[2] + s * w * (b[0] - a[0]) / l]); });
              for (let i = 0; i + 1 < e.length; i++) F([e[i][0], e[i + 1][0], e[i + 1][1], e[i][1]], col, DN, o); };
            strap(0.61, 0.97, -0.13, 0.13, 0.186, AL2); rib([[0.294, 0.25, 0, 0.078], [0.09, 0.245, 0, 0.04]], 0, AL2); rib([[0.09, 0.245, 0], [-1.05, 0.18, 0]], 0.022, ST2);   // (the sump's plate, the gearbox's tail, the propshaft)
            strap(-1.126, -1.094, -wn, wn, 0.19, ST2); strap(-1.17, -1.05, -0.07, 0.07, 0.17, AL2);   // (the half shafts, the differential)
            for (const s of [-1, 1]) { strap(-0.94, -0.64, s * 0.38 - 0.17, s * 0.38 + 0.17, 0.174, TK); F([[1.04, 0.186, s * 0.34], [1.26, 0.186, s * 0.34], [1.16, 0.186, s * wn]], ST2, DN, o); }   // (the tank's halves, the front lower arms)
            rib([[0.36, 0.175, -0.22], [0.24, 0.168, -0.06], [0.04, 0.166, 0]], 0.026, EX); strap(-0.2, 0.04, -0.045, 0.045, 0.165, EX);
            rib([[-0.2, 0.166, 0], [-0.66, 0.164, 0], [-0.92, 0.162, 0.13], [-1.7, 0.172, 0.07]], 0.026, SL);   // (the exhaust; the silencer and its tail pipe: under a garage's exhaust inside its drum, as below)
            if (exG) { strap(-1.765, -1.685, -0.09, 0.09, 0.165, SL); strap(-1.75, -1.7, -0.05, 0.05, 0.1645, SL); }
            else { strap(-1.777, -1.673, -0.1, 0.49, 0.165, SL); rib([[-1.735, 0.19, 0.42], [-1.81, 0.222, 0.42]], 0.03, SL); }
            strap(1.0, 1.08, -0.36, 0.36, 0.182, ST); strap(1.12, 1.55, -0.42, 0.42, 0.192, TK);   // (the cross member, the tray under the nose)
          } else { const ob = (n, x) => Object.assign({ n }, x || {}, o), run = (pts, r, col, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, col, ob(n)); };
            // the engine's sump with its fins, the gearbox's tail behind the bell, the propshaft down to the rear differential
            slab('dfblr', 0.79, 0.186, 0, 0.36, 0.05, 0.26, AL2, null, o); for (const z of [-0.07, 0, 0.07]) strap(0.63, 0.95, z - 0.008, z + 0.008, 0.1845, ST);
            K.cyl([0.316, 0.33, 0], [0.09, 0.285, 0], 0.08, AL2, ob(6, { r2: 0.04, capA: null, capB: null })); K.bar([0.1, 0.285, 0], [-1.05, 0.2, 0], 0.022, ST2, ob(5));
            K.cyl([-1.11, 0.2, -0.07], [-1.11, 0.2, 0.07], 0.06, AL2, ob(6));
            for (const s of [-1, 1]) { K.bar([-1.11, 0.2, s * 0.07], [-1.11, 0.3, s * 0.58], 0.016, ST2, ob(4)); K.bar([-1.2, 0.186, s * 0.3], [-1.11, 0.215, s * 0.6], 0.014, ST2, ob(3));   // (a half shaft, the rear lower arm)
              slab('dfblr', -0.79, 0.174, s * 0.38, 0.3, 0.03, 0.34, TK, null, o); strap(-0.806, -0.774, s * 0.21, s * 0.55, 0.1725, ST2);   // (the tank's half, its strap)
              for (const x of [1.04, 1.26]) K.bar([x, 0.19, s * 0.34], [1.16, 0.205, s * 0.6], 0.016, ST2, ob(3)); }   // (the front lower arms)
            // the exhaust: from the floor beside the bell housing into the tunnel's mouth, the catalyst, back under the shaft, under the right half
            // shaft into the silencer, its tail pipe up to the tip. Under a garage's exhaust the same triangles: the silencer and its tail pipe
            // shrink into the garage's drum (inside every option's)
            run([[0.36, 0.205, -0.22], [0.24, 0.186, -0.06], [0.04, 0.2, 0]], 0.026, EX, 4); slab('dfblr', -0.08, 0.166, 0, 0.24, 0.07, 0.09, EX, null, o);
            run([[-0.2, 0.2, 0], [-0.66, 0.176, 0], [-0.92, 0.166, 0.13], [-1.7, 0.184, 0.07]], 0.026, SL, 4);
            K.cyl([-1.725, exG ? 0.185 : 0.19, exG ? -0.09 : -0.1], [-1.725, exG ? 0.185 : 0.19, exG ? 0.09 : 0.49], exG ? 0.045 : 0.052, SL, ob(6));
            if (exG) K.bar([-1.725, 0.185, -0.05], [-1.725, 0.185, 0.05], 0.03, SL, ob(4)); else K.bar([-1.735, 0.21, 0.42], [-1.81, 0.25, 0.42], 0.03, SL, ob(4));
            strap(1.0, 1.08, -0.36, 0.36, 0.182, ST); strap(1.12, 1.55, -0.42, 0.42, 0.192, TK); } }   // (the cross member under the engine, the tray under the nose)
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the other hidden parts: mounts)
      },
    },
  });
})();
