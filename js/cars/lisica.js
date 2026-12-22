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
        crush: { x0: 0.08, x1: 0.45, z: 0.6 } },                          // (a roll-over folds the windscreen's frame; the hoop stands)
      budget: { outer: 1960, inner: 800 },   // (an open car: the whole cockpit, the driver's legs too, in the outer shell)
      wheels: { style: 'std', spokes: 7, w: 0.19, rim: [0.74, 0.75, 0.78], gap: 0.05 },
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
        K.deli('auspuh', () => K.exhaust(-1.995, 0.25, 0.42, 0.032, 0.2, { part: 'body' }));
        K.deli('zamasek', () => { const fy = L.topY(-1.0, 0.6) + 0.004, fc = []; for (let i = 0; i < 8; i++) { const a = -i / 8 * Math.PI * 2; fc.push([-1.0 + Math.cos(a) * 0.045, fy, 0.6 + Math.sin(a) * 0.045]); }
          K.face(fc, [0.2, 0.2, 0.21], { part: 'body' }); });   // (the fuel filler's cap on the right of the deck; the garage's on the right rear quarter)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (the garage's tow points and mudflaps: none stock)
        // ---- the cockpit (in sight; an open car: all of it in the outer shell): high-back seats with side bolsters, the carpeted tunnel
        //      with the gear lever in its gaiter and the hand brake, the dashboard (a hooded binnacle with its dials, round vents, the
        //      centre stack with the radio and the heater's knobs, the glove box), the pedals, the mats, the door cards (each on its door);
        //      the driver in the left seat, his legs down to the pedals; the roll hoop behind them (never crushed or dented), the soft
        //      top folded on the deck behind it ----
        const CA = [0.075, 0.075, 0.08], DK = [0.035, 0.035, 0.04], AL = [0.62, 0.63, 0.65], SE2 = K.shade(SEAT, 0.84), WH = [0.9, 0.9, 0.86], OB = { part: 'body' };
        const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];   // (a face seen from the side `out` points to)
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || OB); };
        for (const sd of [-1, 1]) {   // the seats: the cushion between its two bolsters, the back one plate up to the head rest (narrower at the top)
          const z = sd * 0.33, bk = (h, dz) => [-0.48 - Math.sin(0.3) * h, 0.35 + Math.cos(0.3) * h, z + dz];
          K.box(-0.3, 0.25, z, 0.46, 0.12, 0.34, 0, SEAT, null, true, OB);
          for (const s of [-1, 1]) K.box(-0.3, 0.25, z + s * 0.2, 0.46, 0.15, 0.07, 0, SE2, null, true, OB);
          K.plate([bk(0, -0.23), bk(0.45, -0.25), bk(0.7, -0.12), bk(0.7, 0.12), bk(0.45, 0.25), bk(0, 0.23)], 0.1, SEAT, OB);
          K.rect(0.2, 0.186, z, 0.5, 0.42, DK, { dir: 'y', part: 'body' });   // (the mat in the foot well)
        }
        // the tunnel (carpet), the gear lever in its gaiter, the hand brake beside it
        K.box(-0.21, 0.18, 0, 1.1, 0.17, 0.15, 0, CA, null, true, OB);
        K.cyl([-0.04, 0.35, 0], [-0.05, 0.42, 0], 0.05, DK, { n: 5, r2: 0.014, capA: null, capB: null, part: 'body' });
        K.bar([-0.05, 0.41, 0], [-0.06, 0.49, 0], 0.008, AL, { n: 3, part: 'body' }); K.box(-0.061, 0.485, 0, 0.042, 0.042, 0.042, 0, DK, null, true, OB);
        K.bar([-0.44, 0.355, 0.03], [-0.25, 0.43, 0.03], 0.015, DK, { n: 4, part: 'body' });
        // the dashboard: its foot drawn in (the wheel's rim clear of it); the centre stack down to the tunnel
        K.skin([-0.62, 0.62].map(z => [[0.3, 0.8, z], [0.1, 0.8, z], [0.1, 0.68, z], [0.16, 0.6, z], [0.3, 0.6, z]]), D, D, D, OB);
        K.box(0.21, 0.35, 0, 0.22, 0.26, 0.24, 0, D, null, true, OB);
        K.rect(0.098, 0.565, 0, 0.18, 0.05, DK, { dir: '-x', part: 'body' }); K.rect(0.096, 0.568, -0.025, 0.08, 0.022, [0.16, 0.42, 0.36], { dir: '-x', part: 'body' });   // (the radio, its display)
        for (const z of [-0.07, 0, 0.07]) K.discX(0.097, 0.46, z, 0.02, 6, AL, -1, OB);   // (the heater's three knobs)
        for (const z of [-0.565, -0.09, 0.09, 0.565]) { K.discX(0.097, 0.73, z, 0.036, 8, AL, -1, OB); K.discX(0.094, 0.73, z, 0.027, 6, DK, -1, OB); }   // (the round vents)
        K.rect(0.097, 0.715, 0.33, 0.3, 0.11, K.shade(D, 1.5), { dir: '-x', part: 'body' }); K.rect(0.094, 0.752, 0.33, 0.05, 0.012, AL, { dir: '-x', part: 'body' });   // (the glove box's lid, its catch)
        // the binnacle in front of the driver: a hood over two big dials (the rev counter, the speedometer) and two small ones between
        // and beside them (a rim, a dark face, white ticks, a red needle)
        K.box(0.15, 0.8, -0.33, 0.18, 0.025, 0.34, 0, D, null, true, OB);
        const dial = (y, z, r, n, a, ticks) => { K.discX(0.097, y, z, r + 0.006, n, AL, -1, OB); K.discX(0.094, y, z, r, n, DK, -1, OB);
          const c = Math.cos(a), s = Math.sin(a);
          for (let i = 0; i < ticks; i++) { const t = -0.7 + i * (Math.PI + 1.4) / (ticks - 1), ct = Math.cos(t), st = Math.sin(t);
            face([[0.092, y + st * r * 0.92, z - ct * r * 0.92], [0.092, y + st * r * 0.64 + ct * 0.005, z - ct * r * 0.64 + st * 0.005], [0.092, y + st * r * 0.64 - ct * 0.005, z - ct * r * 0.64 - st * 0.005]], WH, [-1, 0, 0]); }
          face([[0.09, y + s * r * 0.84, z - c * r * 0.84], [0.09, y + c * 0.006, z + s * 0.006], [0.09, y - c * 0.006, z - s * 0.006]], [0.92, 0.2, 0.1], [-1, 0, 0]); };
        dial(0.735, -0.385, 0.046, 10, 0.5, 7); dial(0.735, -0.275, 0.046, 10, 2.2, 7); dial(0.742, -0.465, 0.02, 6, 1.2, 0); dial(0.742, -0.195, 0.02, 6, 1.9, 0);
        for (const z of [-0.41, -0.33, -0.25]) K.rect(0.3 - 0.005, 0.3, z - 0.02, 0.05, z < -0.3 ? 0.05 : 0.07, AL, { dir: '-x', part: 'body' });   // (the pedals: the clutch, the brake, the throttle the taller one)
        // the door cards (each goes with its door): the panel, its seat-coloured insert, the arm rest, the pull, the window's crank
        for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', dir = sd < 0 ? 'z' : '-z', zc = sd * 0.795;
          K.rect(0.02, 0.5, zc, 0.96, 0.32, D, { dir, host }); K.rect(-0.02, 0.56, zc - sd * 0.003, 0.74, 0.14, SE2, { dir, host });
          K.box(-0.1, 0.44, zc - sd * 0.03, 0.5, 0.045, 0.06, 0, DK, null, true, { host });
          K.bar([0.0, 0.6, zc - sd * 0.006], [0.12, 0.6, zc - sd * 0.006], 0.008, AL, { n: 3, host }); K.bar([0.3, 0.44, zc - sd * 0.01], [0.36, 0.5, zc - sd * 0.02], 0.007, AL, { n: 3, host }); }
        K.driver(-0.47, 1.06, -0.33, { r: 0.125, lean: 0.3, suit: [0.15, 0.17, 0.2], hands: [0.02, 0.78, 0.16], feet: [0.24, 0.27, 0.07], knee: [-0.1, 0.5, 0.12] });
        K.part('body', () => {   // (his wheel, leaning back on its column: a rim round the column's axis, three spokes to the hub, the column into the dashboard)
          const C = [0.03, 0.77, -0.33], u = [-Math.sin(0.55), Math.cos(0.55)], ax = [u[1], -u[0]], RW = 0.16, rr = 0.014;
          const at = (a, q, d) => [C[0] + Math.sin(a) * u[0] * q + ax[0] * d, C[1] + Math.sin(a) * u[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
          const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[RW - rr, -rr * 0.8], [RW + rr, -rr * 0.8], [RW, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
          K.skin(rings, B);
          for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.03, 0.02), at(a, RW - rr, 0), 0.01, D, { n: 3 });
          K.cyl(at(0, 0, 0.005), at(0, 0, 0.05), 0.04, D, { n: 6, capA: DK, capB: null }); K.bar(at(0, 0, 0.05), [0.2, 0.67, -0.33], 0.02, D, { n: 4 });
        });
        const hx = -0.84;
        K.cage([[[hx + 0.02, 0.84, -0.56], [hx, 1.12, -0.55]], [[hx, 1.12, -0.55], [hx - 0.01, 1.2, -0.44]], [[hx - 0.01, 1.2, -0.44], [hx - 0.01, 1.2, 0.44]], [[hx - 0.01, 1.2, 0.44], [hx, 1.12, 0.55]],
          [[hx, 1.12, 0.55], [hx + 0.02, 0.84, 0.56]], [[hx, 1.13, -0.53], [-1.06, 0.87, -0.5]], [[hx, 1.13, 0.53], [-1.06, 0.87, 0.5]]], 0.024, HOOP, { n: 6, noCrush: true, noDent: true });
        const prof2 = [[-0.87, 0.85], [-0.895, 0.925], [-0.97, 0.965], [-1.055, 0.94], [-1.1, 0.865]];
        K.skin([[-0.6, 0.8], [-0.52, 1], [0.52, 1], [0.6, 0.8]].map(([z, k]) => prof2.map(([x, y]) => [x, 0.85 + (y - 0.85) * k, z])), TOP, TOP, TOP, { part: 'body' });
        K.part('trunk', () => { K.deli('krilo', () => {}); K.deli('prtljaznik', () => {}); K.deli('antena', () => {}); });   // (the garage's wing, lid and aerials on the boot lid: none stock)
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet top: none stock)
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});   // (the garage's stripes, decals, sun strip, calipers: none stock)
        // ---- the hinges: the bonnet at the windscreen, the boot lid at the deck, the doors at their front edges ----
        K.hinge('hood', [0.56, 0.83, -0.6], [0.56, 0.83, 0.6]);
        K.hinge('trunk', [-1.115, 0.86, -0.6], [-1.115, 0.86, 0.6]);
        K.hinge('doorL', [0.55, 0.3, -0.84], [0.55, 0.75, -0.84]); K.hinge('doorR', [0.55, 0.3, 0.84], [0.55, 0.75, 0.84]);
        // ---- inside (seen once a part is off): the four under the bonnet, the radiator behind the mouth, the spare lying in the boot; the
        //      boot's front wall and the bay's firewall (the cockpit's bulkheads face the cockpit only: from the boot or the bay they would
        //      show the seats and the footwell), the lining's ring 3 cm in, facing back / forward. The boot's wall is in the outer shell (it
        //      faces back, never seen from the seat): a low camera behind the car looks in under the tail and would see the seats' bases ----
        K.engine(0.82, 0.28, 0, { l: 0.5, w: 0.46, h: 0.38, inner: true });
        K.box(1.8, 0.27, 0, 0.05, 0.3, 0.72, 0, [0.12, 0.12, 0.13], null, false, { inner: true, part: 'body' });
        K.tyre(-1.56, 0.33, 0.12, { axis: 'y', r: 0.24, w: 0.12, inner: true, part: 'body' });
        const wall = (x, yt, wt, cr, ybelt, dir, inner) => { const q = [[0.2, 0.753], [0.3, 0.81], [Math.min(ybelt, yt - 0.03), 0.81], [yt - 0.03, wt - 0.03], [yt - 0.03 + cr, (wt - 0.03) * 0.38]], R = q.map(([y, z]) => [x, y, dir * z]);
          K.face(R.concat(q.slice().reverse().map(([y, z]) => [x, y, -dir * z])), K.lining, { inner, part: 'body' }); };
        wall(-0.766, 0.845, 0.67, 0, 0.685, 1, false); wall(0.306, 0.825, 0.68, 0.03, 0.675, -1, true);
        for (const id of ['filter_zraka', 'akumulator', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: mounts)
      },
    },
  });
})();
