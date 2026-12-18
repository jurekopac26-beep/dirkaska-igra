/* Vehicle 'kolibri' — KOLIBRI: a 1990s kei-class hot hatch, three-cylinder turbo. Signature features: 1) a tall boxy two-box body on a
   short wheelbase, 2) a roof spoiler over the near-vertical tailgate, 3) big square headlamps and a slim grille, 4) a bonnet scoop for
   the intercooler, 5) small wide-spoked alloy wheels. L 3.39 W 1.47 H 1.40, wheelbase 2.33, overhangs F 0.55 R 0.51 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // (?notr=B: the garage's detailed cabin, proposal B; for its pictures, tools/notr-slike.mjs)
  const NOTR = (() => { try { return new URLSearchParams(location.search).get('notr') === 'B'; } catch (e) { return false; } })();
  VEHICLE_DEFS.push({
    id: 'kolibri', name: 'KOLIBRI', cat: 'mali', ord: 2, drive: 'FF',
    desc: 'Japonski žepni hot hatch iz 90-ih: škatlast, lahek in živahen, s strešnim spojlerjem.',
    phys: { mass: 680, a: 1.15, b: 1.18, kI: 0.95, kw: 47, redline: 8500, idle: 1000, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 5.86, rw: 0.27, cDrag: 0.42, len: 3.39, wid: 1.47, steerMax: 0.66,
      spinK: 0.4, knockK: 1 / 3.5, roof0: 0 },   // (knockK: a knock's damage 1 / 3.5 of a car's, the user's: its typical crash 1 % instead of 3.5 %, core.js knock; roof0: its roof caved in
      // from the first per cent of damage, more with every one: core.js roofOf)
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 1, grip: 5, weight: 10, drift: 5 },
    price: 8000, pk: 'ta1', field: ['kolibri'],
    snd: { kind: 'i3', hz: 1.25, turbo: 0.6, loud: 0.8 },
    expect: { t100: [4.91, 5.76], vmax: [149, 158], latG: [2.1, 2.2], d100: [22.7, 25.1] },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.4, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.95, lz: 0, f: 0.97 },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.64, f: 0.41 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.64, f: 0.41 },
        // (the tail lamps likewise, out of their strips on the rear quarters; the number plate and the rear wiper mounted on the tailgate
        // (on: they turn with it when it hangs open, go with it when it goes), off before it opens (0.6 x 0.78); the front wipers on the
        // cowl after the bumper; the aerial on the roof's right rear: a side swipe or a rear right corner snaps it)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: -0.87, f: 0.44 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: 0.87, f: 0.44 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.41, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.23, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.49, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.76, lz: 0.49, f: 1.0 },
      },
      // (where the look has them, a lost one flies off from there: the tailgate is the near-vertical tail, the bonnet short, the mirrors
      // at the door glass's front corner; the doors by their ranges' middles, the bonnet with its scoop: on the road they lie as tall as
      // their h says)
      over: { hood: { lx: 0.77, y: 0.81, h: 0.12 }, trunk: { lx: -0.97, y: 0.88 }, doorL: { lx: 0.12, y: 0.8 }, doorR: { lx: 0.12, y: 0.8 },
        mirrorL: { lx: 0.41, y: 0.95 }, mirrorR: { lx: 0.41, y: 0.95 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's rear edge (x; w the roof's half width there) in the
    // spoiler's part; the head lamps on the lamp face (its front x at height y0, leaning back lean per metre up; zc, yc the lamps' middle,
    // s their size) in the lamps' parts; the rims on its wheels; the mirrors, the doors, the brakes, the wheel nuts (js/deli/bok.js)
    mounts: {
      krilo: { x: -1.585, w: 0.565, part: 'spoiler' },
      zarometi: { x: 1.6794, y0: 0.675, lean: 0.0615, zc: 0.475, yc: 0.668, s: 1, hosts: ['headL', 'headR'] },
      platisca: {},
      // (sklop 2, each group's mounts after its line: js/deli/spredaj.js)
      aero: { xf: 1.7, xr: -1.69, w: 0.695, yf: 0.235, yr: 0.24, sill: [-0.85, 0.82], ws: 0.735, ys: 0.18, lipF: [1.64, 0.19, 0.13, 0.05, 1.28], lipR: [-1.63, 0.2, 0.13, 0.045, 1.24], exh: [-0.42, 0.03] },
      hauba: { x0: 0.865, x1: 1.63, w: 0.645 },
      maska: { x: 1.6794, y0: 0.675, lean: 0.0615, yc: 0.682, w: 0.58, h: 0.165 },
      zmigavci: { front: { x: 1.703, y: 0.46, z: 0.52, w: 0.16, h: 0.045, part: 'bumperF' }, side: { x: 1.3, y: 0.7, z: 0.733, host: 'body' },
        rear: { x: -1.694, y: 0.488, z: 0.53, part: 'bumperR' }, mirror: { x: 0.7505, y: 0.932, z: 0.8, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.7, 0.36, 0.36], nose: [1.68, 0.665], intake: [1.703, 0.32, 0.92, 0.1], roof: [0.1, 0.6], pod: [1.69, 0.55, 0.79, 0.66], part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in their strips (the room w x h round zc, yc, its outline the black strip's: top and foot slanting; the LED band on the tailgate's garnish), the exhaust's tip
      // (the stock one on the left), the tailgate (its panel from the bumper to the window's foot, the window up to the roof's edge, its
      // garnish), the tow points on the bumpers' faces, the mud flaps behind the arches (the sills' guards between them)
      zadnje_luci: { x: -1.642, zc: 0.64, yc: 0.705, w: 0.14, h: 0.3, shape: [[-0.069, -0.154], [0.066, -0.174], [0.069, 0.149], [-0.069, 0.164]], hosts: ['tailL', 'tailR'], bar: { x: -1.661, y: 0.822, w: 0.55, part: 'trunk' } },
      auspuh: { x: -1.72, y: 0.25, z: 0.42, r: 0.03, len: 0.2, part: 'body' },
      prtljaznik: { x: [-1.66, -1.655], glass: -1.585, w: 0.565, part: 'trunk', garnish: [-1.663, 0.81, 1.1, 0.07] },
      vlecne_kljuke: { f: [1.703, 0.31, 0.56], r: [-1.692, 0.33, 0.42] },
      lovilci_blata: { x: [0.8, -1.49], z: [0.52, 0.72], y: [0.3, 0.075], sill: [-0.82, 0.78, 0.19, 0.72], part: 'body' },

      // (js/deli/streha.js)
      // the sunroof between the spoiler's leading edge and the windscreen's top (xf: the front edge of one over the front seats, xr: the rear bench's middle); the roof scoop's
      // mouth over the windscreen's top; the aerial's rod where the stock one stands, a shark fin ahead of the spoiler; the louvres on
      // the tailgate's window (its foot and top, its half width)
      streha: { x0: -1.42, x1: 0.15, xf: 0.11, xr: -1.0 },
      stresna_zajemalka: { x: 0.06, z: 0 },
      antena: { x: -1.22, z: 0.36, fin: [-1.4, 0], front: [0.02, 0.44] },
      zaluzije: { x0: -1.655, y0: 0.875, x1: -1.585, y1: 1.335, w: 0.565 },

      // (js/deli/bok.js)
      ogledala: { x: 0.7, y: 0.96, z: 0.8, w: 0.1, h: 0.085, d: 0.13, fwd: 0.08, up: 0.02,   // (the stock mirror: its middle, its housing; the garage's 8 cm on, 2 cm up,
        sail: [[0.85, 0], [0.57, 0], [0.64, 0.25], [0.8, 0.12]] },                                         // on a foot from the sail over the door glass's front corner)
      vrata: { x: [-0.35, 0.79], y: [0.33, 0.87], handle: [-0.24, 0.79, 0.739, 0.13, 0.026],   // (inside the shut lines, sill to belt; the handle; the door's glass
        win: [[-0.32, 0.07], [0.76, 0.07], [0.17, 0.9], [-0.32, 0.9]], frame: [-0.35, -0.32, 0.9, 0.975] },   // from the B-pillar to the A-pillar's line, in the window band; its frame)
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js: the paint's finish, the glass's tint, the underglow and the tyres are the car's look; the
      // stripes' band across beside the bonnet's scoop, the decals' free stretches of the flat side above the stripe, the bonnet's sides, the roof; the sun strip on the windscreen's
      // top; the calipers behind the rims' spokes; the fuel cap on the right rear quarter)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.47] },
      nalepke: { side: [[-0.33, 0.77], [0.86, 1.45], [-1.48, -0.37]], y: [0.55, 0.84], hood: { x: [0.88, 1.6], z: [0.3, 0.6] }, roof: { x: [-1.3, 0.1] } },
      soncni_pas: { x: [0.16, 0.3] }, zamasek: { x: -1.25, y: 0.74, z: 0.734, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js: in the engine bay, the wheel arches)
      filter_zraka: { x: 1.0, y: 0.56, z: -0.43 }, akumulator: { x: 0.98, y: 0.42, z: 0.44 }, turbo: { x: 1.5, y: 0.42, z: 0.18 }, cip: { x: 0.9, y: 0.66, z: 0.15 },
      vzmeti: { in: 0.13, top: 0.66 }, amortizerji: { in: 0.13, top: 0.66 }, stabilizatorji: { in: 0.13, floor: 0.21 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, tail to nose: the rear bumper's face, the tailgate's lower panel
    // between the tail lamps' strips, its glass nearly upright, the long flat roof, the windscreen, the short bonnet, the lamp face leaning
    // back over the front bumper. Its own regions: the bumpers wrap the corners up to their tops (0.535), the tailgate is the panel and the
    // glass between the lamp strips (they stay with the body's quarters), the lamp face's corners with the body's fenders (the head lamps parts of their own),
    // its middle (the slim grille) with the body (the nose panel: the bonnet ends at its top). The windscreen and the tailgate's window are the loft's own glass (its top
    // there, out to the roof's creases; the A-pillars the bead down the crease and the side's band, the D-pillars the tail's): nothing painted under or over the glass (broken,
    // it shows the cabin; its crack decal lies on glass only). The roof spoiler, the bonnet's scoop, the bumpers' details in
    // their parts; the tail lamps, the number plate, the wipers and the aerial parts of their own; the start number on the roof
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { inner: NOTR ? 16000 : 1400 }, budgetHi: { inner: NOTR ? 16000 : 1750 },   // (its cabin: the dashboard with its dials, the wheel, the buckets, the doors' cards: the inner block over a car's 800 / 1200; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 3.39, wid: 1.47, door: [0.79, -0.35], bumpY: [0.535, 0.535],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.69, 0.695, 0.24, 0.515, 0.6, 0.53, 0.004, 'b', 0.1],       // the rear bumper's face (the cap)
          [-1.66, 0.712, 0.225, 0.525, 0.565, 0.545, 0.006, 'b', 0.1],        // its top: the tailgate's lower panel from here, the lamp strips beside it
          [-1.655, 0.715, 0.22, 0.86, 0.565, 0.875, 0.008, 'gr', 0.1],        // the rear window's foot
          [-1.585, 0.725, 0.2, 0.88, 0.57, 1.335, 0.04, 'r', 0.07],           // the roof's rear edge (the spoiler over it)
          [-1.3425, 0.73, 0.185, 0.88, 0.59, 1.35, 0.045, 'r', 0.085],        // the D-pillar's front: the quarter window from here (on an arch cut)
          [0.16, 0.735, 0.18, 0.865, 0.61, 1.355, 0.045, 'gf', 0.09],         // the windscreen's top
          [0.825, 0.735, 0.18, 0.865, 0.7, 0.895, 0.045, 'b', 0.09],          // its base (the cowl, on the front arch's rear end): the bonnet
          [1.64, 0.715, 0.19, 0.78, 0.665, 0.8, 0.012, 'b', 0.08],            // the bonnet's front edge
          [1.672, 0.71, 0.22, 0.775, 0.66, 0.795, 0.008, 'b', 0.1],           // the lamp face's top
          [1.688, 0.705, 0.225, 0.525, 0.655, 0.535, 0.004, 'b', 0.1],        // its foot: the front bumper's top
          [1.7, 0.695, 0.235, 0.515, 0.635, 0.525, 0.002, 'b', 0.1]],         // the bumper's face (the cap)
        // (yb + tuck = 0.27, the hubs' height, by both axles: the arches are half circles, their ends on round numbers (0.825 / 1.475,
        // -1.505 / -0.855); every region's end lies on a section or an arch's cut: no sliver segments. The windscreen's ends share their
        // crown: its edge panels untwisted, the pane over them never cut by the frame's diagonal)
        eye: { x: -0.36, y: 1.17, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.165, seg: 32, segHi: 64, rim: [0.8, 0.81, 0.84], cap: [0.26, 0.26, 0.28], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.79, XD1 = -0.35, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.41, 1.16], y: [0.59, 1.12], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.29, 1.4], side: s });
        R.push({ part: 'bumperF', x: [1.475, 2.4], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperF', x: [1.688, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.505], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperR', x: [-2.4, -1.66], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.688], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.672, 1.688], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.4], side: s });   // (the rear quarters: the body's, never off)   // (the lamp strips, the D-pillars)
        R.push({ part: 'hood', x: [0.825, 1.672], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top: the face between the lamps stays with the body)
        R.push({ part: 'trunk', x: [-2.4, -1.585], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the side glass (from the D-pillar to the A-pillar), the tail lamps' strips black, the sills a shade darker
        //      between the arches; the windscreen and the tailgate's window the loft's top there, in glass (no lining) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' strips)
            if (kind === 'gf') return at.x < 0.79 ? G : P;               // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the quarter window and the door's; the D-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the tailgate's window; else the roof, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });   // (the windscreen shaded as if curved; the tailgate's window not down: seen from above it would mirror the ground)
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the A-pillar's foot in paint. The black frames all at one
        //      height (no frame's edge shows through another's), their tops under the roof's bead by the B-pillar (it never cuts teeth into
        //      them), up to the crease at the D-pillar; the belt and the quarter window's rear frame 2 cm onto the D-pillar ----
        const XQ = -1.3625;
        LD.band([[XQ, 0], [0.79, 0], [0.79, 0.06], [XQ, 0.06]], B, null, 0.009);                 // along the belt
        LD.band([[XQ, 0.915], [0.16, 0.915], [0.16, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[-0.44, 0], [-0.33, 0], [-0.33, 0.975], [-0.44, 0.975]], B, null, 0.009);       // the B-pillar (split at the door's edge)
        LD.band([[XQ, 0], [-1.3, 0], [-1.3, 1], [XQ, 1]], B, null, 0.009);                       // the quarter window's rear frame
        LD.band([[0.2, 0.86], [0.79, 0.04], [0.79, 1], [0.16, 1]], P, null, 0.01);              // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl (the drip rail's
        //      moulding: the slab's sharp edge catches the light round); the cowl's black scuttle panel at the windscreen's foot ----
        for (const sd of [-1, 1]) {
          const path = [-1.56, 0.16, 0.8].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.815, -0.62], [0.855, -0.66], [0.855, 0.66], [0.815, 0.62]], B, 0.006);
        // ---- the side: the stripe and its line from the tail to the nose (between the arches on the side, to their lips; behind the rear
        //      wheel and ahead of the front one flat strips on the bumpers' sides, from the arch's lip to the end, split where the side
        //      bends), the shut lines, the handles, the repeaters, the fuel cap ----
        //      (the garage's racing stripes over the top with it: K.deli, mounts.crte; the side stripe stays, the car's own round them)
        K.deli('crte', () => {}, () => { const R1 = 0.375, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.27) * (y - 0.27))), xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          for (const [y0, y1] of [[0.425, 0.5], [0.515, 0.527]]) { const nose = y1 === 0.5 ? 1.684 : 1.655;
            LD.side([[-0.852, y0], [0.822, y0], [0.822, y1], [-0.852, y1]], S, null, 0.006);
            const strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
              face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], S, [0, 0, sd], { part }); } };
            strip([[-1.684, -1.684], [-1.66, -1.66], [-1.585, -1.585], [xr - s(y0), xr - s(y1)]], 'bumperR');
            strip([[xf + s(y0), xf + s(y1)], [1.64, 1.64], [nose, nose]], 'bumperF'); } });
        // (the garage's decals, sun strip and calipers: K.deli, mounts.nalepke, soncni_pas, celjusti)
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.79, -0.35]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.86], [x - 0.006, 0.86]], D, null, 0.005);
        for (const [xa, xb] of [[1.475, 1.7], [-1.69, -1.505]]) LD.side([[xa, 0.529], [xb, 0.529], [xb, 0.541], [xa, 0.541]], D, null, 0.005);   // (the bumpers' joints)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.24, 0.79, sd * 0.739, 0.13, 0.026, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the garage's doors: mounts.vrata)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.25 + Math.cos(i * Math.PI / 3) * 0.045, 0.74 + Math.sin(i * Math.PI / 3) * 0.045, 0.734]), D, { host: 'body' }));   // (the fuel cap; the garage's in its place: mounts.zamasek)
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, round with the round tyres (the loft cuts the arch in
        //      six), a shade under the paint; one primitive each, the body's (the fenders never come off) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });   // (by name: by its point the front one would be the mirror's)
        }
        // ---- the nose: the big square head lamps on the lamp face (parts of their own), the slim grille between them (with the body) ----
        //      (the garage's head lamps in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';   // (each lamp a part of its own: its ring, lens, reflectors and bulbs leave together)
          K.headLamp(1.687, 0.675, sd * 0.468, 0.1, { shape: 'rect', w: 0.27, h: 0.21, ring: B, host: hz });
          K.rect(1.6835, 0.675, sd * 0.468, 0.25, 0.19, [0.05, 0.05, 0.055], { part: 'body' });   // (its socket, dark: seen once the lamp is knocked out)
          for (const dz of [-0.066, 0.066]) {   // (behind the lens two reflector bowls, the main and the dipped beam, a bulb in each)
            K.discX(1.6925, 0.675, sd * 0.468 + dz, 0.06, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(1.6935, 0.675, sd * 0.468 + dz, 0.02, 6, [1, 0.99, 0.94], 1, { host: hz }); } } });
        K.deli('maska', () => K.grille(1.684, 0.705, 0, 0.6, 0.065, { slats: 2 }));   // (the nose panel's: the body; the garage's grille in its place: mounts.maska)
        // ---- the front bumper: its intake, the plate; the indicators (on the bumper, the repeaters on the fenders), the black lips under
        //      the bumpers (the garage's: K.deli, mounts.zmigavci, mounts.aero) ----
        K.part('bumperF', () => {
          K.grille(1.703, 0.32, 0, 0.92, 0.1, { slats: 2 });
          K.rect(1.704, 0.44, 0, 0.34, 0.1, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.703, 0.46, sd * 0.52, 0.16, 0.045, AMB, { part: 'bumperF' });
          K.rect(1.3, 0.7, sd * 0.733, 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.64, 0.19, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.63, 0.2, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet's scoop (the intercooler under it): a box rising from the bonnet, its black mouth facing forward (the garage's
        //      bonnet in its place: K.deli, mounts.hauba) ----
        K.part('hood', () => K.deli('hauba', () => {   // (rounded shoulders, its top falling into the bonnet; a mesh in its black mouth)
          const ring = (x, h, w) => { const y = L.topY(x, 0); return [[x, y - 0.012, -w], [x, y + h * 0.72, -w + 0.012], [x, y + h, -w + 0.055], [x, y + h, w - 0.055], [x, y + h * 0.72, w - 0.012], [x, y - 0.012, w]]; };
          K.skin([ring(1.47, 0.075, 0.27), ring(1.43, 0.079, 0.268), ring(1.3, 0.068, 0.258), ring(1.0, 0.006, 0.235)], P, B, P);
          K.grille(1.472, L.topY(1.47, 0) + 0.034, 0, 0.44, 0.05, { slats: 3, col: B, slatCol: D });
        }));
        // ---- the garage's extra lamps (none stock: K.deli, mounts.relijske_luci) ----
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.3, 0.22]) K.bar([0.86, L.topY(0.86, z - 0.22) + 0.012, z - 0.22], [0.815, L.topY(0.815, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.7, 0.96, sd * 0.8, { col: B, w: 0.1, h: 0.085, d: 0.13, crack: 1 }); });   // (crack: its glass breaks, it folds in: Razbijanje · nov način; the garage's: mounts.ogledala)
        // ---- the roof spoiler: a small lip on the roof's rear edge, following the roof's crown across, kicked up a little over the
        //      tailgate's window, its ends rounded down; its trailing face a shade darker, its underside dark, the high brake lamp in the
        //      trailing face (the garage's wing in its place: K.deli, mounts.krilo) ----
        // ---- the roof (the garage's: a sunroof in it, mounts.streha; a scoop on it, mounts.stresna_zajemalka; stock: neither) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.585, W = 0.565, f = 0.16, o = 0.065, k = 0.022, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };   // (its underside back to the leading edge under the roof)
          K.skin([-W, -W + 0.05, -0.25, 0.25, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.24, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.41, 1.39, -0.5], [-1.41, 1.39, 0.5]] });
        // ---- the tail: the lamps in their strips on the rear quarters (parts of their own: the lit lens, its dark copy in the body behind
        //      it (a smashed lamp's, the piece's face), the amber top and the ribs leave together; the strip stays, black), the garnish
        //      on the tailgate between them; the number plate (a thin plate) and the wiper mounted on the tailgate (parts of their own) ----
        //      (the garage's tail lamps, tailgate and exhaust in their places: K.deli, mounts.zadnje_luci, prtljaznik, auspuh)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-1.642, 0.68, sd * 0.64, 0.13, 0.24, { host: tp });
          K.rect(-1.662, 0.68, sd * 0.64, 0.126, 0.236, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (3 mm behind the lit face: unseen while it is there)
          K.rect(-1.661, 0.832, sd * 0.64, 0.125, 0.05, AMB, { dir: '-x', host: tp });
          for (const y of [0.62, 0.74]) K.rect(-1.667, y, sd * 0.64, 0.13, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (the lens' ribs)
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.661, 0.81, 0, 1.1, 0.07, D, { dir: '-x' })));
        K.box(-1.663, 0.625, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        // (the garage's louvres over the window: K.deli, mounts.zaluzije; the wiper then parked along the window's foot, under them)
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.668, 0.862, 0], n ? [-1.667, 0.868, 0.32] : [-1.638, 1.12, 0.34], 0.01, B, { n: 4, part: 'wiperRear' })));   // (its pivot on the panel under the glass; 2 cm off the glass: over a broken window's crack decal)
        // ---- the rear bumper: the reflectors (its black valance with the front's lip: aero); the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.694, 0.44, sd * 0.53, 0.14, 0.04, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.25, -0.42, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's on the bumpers, behind the wheels)
        // ---- the aerial (a part of its own): a foot on the roof by the spoiler, the whip raked far back, under the spoiler's top (the
        //      showroom frames the car by its height); it sinks with a crushed roof (the garage's antennas in its place: K.deli,
        //      mounts.antena) ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.22, 0.36);
          K.box(-1.22, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.22, y0 + 0.012, 0.36], [-1.56, 1.425, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan under the whole car, narrowed between the wheels over the axles (no seeing the road
        //      through the car from a low angle or through an open door) ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.655, -1.505, 0.655, 0.226], [-1.505, -0.855, 0.52, 0.2], [-0.855, 0.825, 0.672, 0.186], [0.825, 1.475, 0.52, 0.19], [1.475, 1.686, 0.645, 0.226]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.85, 0.91, -0.6], [0.85, 0.91, 0.6]);
        K.hinge('trunk', [-1.59, 1.33, -0.5], [-1.59, 1.33, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.78, 0.4, sd * 0.73], [0.78, 0.85, sd * 0.73]);
        // ---- Visoki (Nastavitve · Detajli avtov; the player's and the showroom's car on a computer): the small details. A generic badge
        //      (a chrome hexagon, a dark field, a chevron) on the grille and on the tailgate; the handles raised out of their recesses; the
        //      shut lines (the bonnet's along the fenders, the doors' at the sill, the tailgate's over the bumper); a chrome trim along the
        //      belt; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.034, 6, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 6, D, sg, o);
            face([[x + sg * 0.002, y + 0.017, 0], [x + sg * 0.002, y - 0.012, -0.016], [x + sg * 0.002, y - 0.012, 0.016]], CH, [sg, 0, 0], o); };
          badge(1.6905, 0.705, 1, 'body'); badge(-1.664, 0.775, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.24, 0.781, sd * 0.746, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });   // (the handles' grips: the stock doors')
          for (const sd of [-1, 1]) LD.top([[0.86, sd * 0.655], [1.63, sd * 0.645], [1.63, sd * 0.652], [0.86, sd * 0.662]].map(([x, z]) => [x, z]), D, 0.004);   // (the bonnet's shut lines)
          LD.side([[-0.35, 0.33], [0.79, 0.33], [0.79, 0.337], [-0.35, 0.337]], D, null, 0.005);   // (the doors' at the sill)
          K.rect(-1.664, 0.548, 0, 1.12, 0.006, D, { dir: '-x', host: 'trunk' });   // (the tailgate's over the bumper)
          LD.band([[-1.3425, 0.06], [0.79, 0.06], [0.79, 0.085], [-1.3425, 0.085]], CH, null, 0.01);   // (the chrome trim on the belt)
          for (const [x, y, dir, host, w, h] of [[1.7035, 0.44, 1, 'bumperF', 0.34, 0.1], [-1.666, 0.68, -1, 'plate', 0.32, 0.11]]) {   // (the plates: a dark frame, four bars)
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.27, 1.1, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.24, 0.95, 0.15], feet: [0.6, 0.3, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });   // (Visoki: the driver at the wheel, left; his hands' and feet's z: out from his middle)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin; the B- and the D-pillar's posts;
        //      the turbo three across the bay with its intercooler under the scoop, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.46, 0.07, 0.07], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          if (NOTR) { const DZ = -0.31;   // ---- the garage's cabin (proposal B, in detail): sporty, dark; alcantara with red seams, aluminium, carbon ----
            const PL = [0.085, 0.085, 0.09], PL2 = [0.13, 0.13, 0.14], ALC = [0.2, 0.2, 0.21], LTH = [0.115, 0.115, 0.12], CB1 = [0.16, 0.16, 0.17], CB2 = [0.08, 0.08, 0.085];
            const AL = [0.74, 0.75, 0.78], AL2 = [0.5, 0.51, 0.54], RD = [0.82, 0.1, 0.08], CARP = [0.07, 0.07, 0.075], DIAL = [0.055, 0.055, 0.06], TICK = [0.95, 0.95, 0.93], BELT = [0.17, 0.17, 0.18];
            const BLK = [0.035, 0.035, 0.04], BK = [-1, 0, 0], UP = [0, 1, 0];
            const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
            const st = (a, b, r) => K.bar(a, b, r || 0.003, RD, inn({ n: 3 }));   // (a red seam)
            const dash = (a, b, n) => { for (let i = 0; i < n; i++) st(lp(a, b, i / n), lp(a, b, (i + 0.6) / n)); };   // (a seam in stitches)
            const sq = (x, y, z, w, h, c, d) => face([[x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2]], c, d || BK, IN);   // (a small panel facing back)
            const up = (x, y, z, lx, lz, c) => face([[x - lx / 2, y, z - lz / 2], [x + lx / 2, y, z - lz / 2], [x + lx / 2, y, z + lz / 2], [x - lx / 2, y, z + lz / 2]], c, UP, IN);   // (one facing up)
            // the floor: the carpet, the tunnel; the mats, their red piping; the sills' aluminium kick plates
            K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]], CARP, IN);
            K.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
            for (const [mx, ml] of [[0.36, 0.38], [-0.66, 0.24]]) for (const sd of [-1, 1]) { const mz = sd * 0.33, mw = 0.3;
              K.box(mx, 0.217, mz, ml, 0.007, mw, 0, BLK, [0.06, 0.06, 0.065], true, IN);
              for (const s2 of [-1, 1]) { K.box(mx + s2 * (ml / 2 - 0.006), 0.224, mz, 0.012, 0.003, mw, 0, RD, RD, true, IN); K.box(mx, 0.224, mz + s2 * (mw / 2 - 0.006), ml, 0.003, 0.012, 0, RD, RD, true, IN); } }
            // the pedals (three: the clutch, the brake, the throttle): aluminium pads with rubber strips on their arms
            { const n = [-0.97, 0.243, 0], vv = [0.243, 0.97];
              const pad = (x, y, z, w, h, col, strips) => { const P = (u, v, o) => [x + vv[0] * v + n[0] * o, y + vv[1] * v + n[1] * o, z + u];
                K.plate([P(-w / 2, -h / 2, 0), P(w / 2, -h / 2, 0), P(w / 2, h / 2, 0), P(-w / 2, h / 2, 0)], 0.008, col, IN);
                for (let i = 0; i < strips; i++) { const v = -h / 2 + (i + 0.5) * h / strips; face([P(-w * 0.4, v - 0.004, 0.006), P(w * 0.4, v - 0.004, 0.006), P(w * 0.4, v + 0.004, 0.006), P(-w * 0.4, v + 0.004, 0.006)], BLK, n, IN); } };
              for (const [dz, w, h, y] of [[-0.1, 0.065, 0.07, 0.36], [0, 0.07, 0.07, 0.36], [0.1, 0.045, 0.12, 0.33]]) { pad(0.6, y, DZ + dz, w, h, AL, dz > 0.05 ? 5 : 3); K.bar([0.615, y + 0.03, DZ + dz], [0.68, 0.6, DZ + dz], 0.008, PL, inn({ n: 4 })); } }
            // the dashboard: alcantara over the top (its red seams), the lower face in soft plastic, a carbon strip with an aluminium line across
            // the passenger's side, the glovebox
            const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
            K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 0 || e === 1 ? ALC : e === 2 ? PL2 : e === 3 ? LTH : PL, PL, PL, IN);
            st([0.452, 0.826, -0.64], [0.452, 0.826, 0.64]); st([0.556, 0.85, -0.64], [0.556, 0.85, 0.64]);
            K.box(0.433, 0.645, 0.3, 0.02, 0.05, 0.62, 0, CB2, CB2, true, IN);
            for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) sq(0.4225, 0.6575 + j * 0.025, 0.3 - 0.29 + (i + 0.5) * 0.58 / 16, 0.58 / 16, 0.025, CB1);
            K.bar([0.421, 0.643, 0.0], [0.421, 0.643, 0.6], 0.003, AL, inn({ n: 3 }));
            face([[0.452, 0.6, 0.18], [0.452, 0.6, 0.5], [0.436, 0.636, 0.5], [0.436, 0.636, 0.18]], PL2, [-0.9, -0.4, 0], IN);   // (the glovebox's lid, its handle)
            K.bar([0.44, 0.625, 0.3], [0.44, 0.625, 0.38], 0.005, AL, inn({ n: 4 }));
            // the passenger's side in detail: the glovebox's lid seamed in red, an aluminium grab handle over it, the airbag's cover seamed into the
            // dashboard's top, a footrest on the floor (an aluminium plate, rubber strips)
            dash([0.437, 0.633, 0.18], [0.437, 0.633, 0.5], 12); dash([0.451, 0.603, 0.18], [0.451, 0.603, 0.5], 12);
            for (const z of [0.18, 0.5]) st([0.451, 0.603, z], [0.437, 0.633, z]);
            K.bar([0.395, 0.722, 0.2], [0.395, 0.722, 0.46], 0.009, AL, inn({ n: 6 }));
            for (const z of [0.2, 0.46]) K.bar([0.395, 0.722, z], [0.418, 0.735, z], 0.008, AL2, inn({ n: 5 }));
            for (const [a, b] of [[[0.47, 0.833, 0.2], [0.47, 0.833, 0.5]], [[0.545, 0.85, 0.2], [0.545, 0.85, 0.5]], [[0.47, 0.833, 0.2], [0.545, 0.85, 0.2]], [[0.47, 0.833, 0.5], [0.545, 0.85, 0.5]]]) dash(a, b, 8);
            { const FZ = 0.33, P = (u, v) => [0.56 + v * 0.06, 0.25 + v * 0.2, FZ + u];
              K.plate([P(-0.11, 0), P(0.11, 0), P(0.11, 1), P(-0.11, 1)], 0.008, AL, IN);
              for (let i = 0; i < 5; i++) { const v = 0.12 + i * 0.19; K.bar([...P(-0.09, v)].map((c, k) => k === 0 ? c - 0.008 : c), [...P(0.09, v)].map((c, k) => k === 0 ? c - 0.008 : c), 0.004, BLK, inn({ n: 3 })); } }
            // the binnacle: an alcantara hood with its seam; inside three dials, the tachometer in the middle (to 9000, red from 8500), the speedometer
            // left, fuel and temperature right: aluminium bezels, white ticks, red needles; the odometer's small display, the warning lights
            K.box(0.5, 0.835, DZ, 0.16, 0.07, 0.36, 0, PL, ALC, true, IN);
            K.plate([[0.42, 0.905, DZ - 0.18], [0.42, 0.905, DZ + 0.18], [0.395, 0.89, DZ + 0.17], [0.395, 0.89, DZ - 0.17]], 0.012, ALC, IN);
            st([0.43, 0.912, DZ - 0.17], [0.43, 0.912, DZ + 0.17]); st([0.56, 0.906, DZ - 0.17], [0.56, 0.906, DZ + 0.17]);
            sq(0.4195, 0.79, DZ, 0.35, 0.11, [0.045, 0.045, 0.05]);
            const arc = (y, z, r0, r1, a0, a1, n, col, w) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0.5), c = Math.cos(a), s = Math.sin(a);
              face([[0.4145, y + s * r0 - c * w, z + c * r0 + s * w], [0.4145, y + s * r0 + c * w, z + c * r0 - s * w], [0.4145, y + s * r1 + c * w, z + c * r1 - s * w], [0.4145, y + s * r1 - c * w, z + c * r1 + s * w]], col, BK, IN); } };
            const ndl = (y, z, r, a) => { face([[0.4135, y - 0.004 * Math.cos(a), z + 0.004 * Math.sin(a)], [0.4135, y + 0.004 * Math.cos(a), z - 0.004 * Math.sin(a)], [0.4135, y + Math.sin(a) * r, z + Math.cos(a) * r]], RD, BK, IN);
              K.discX(0.413, y, z, r * 0.14, 8, AL, -1, IN); };
            const A0 = Math.PI * 1.25, SW = Math.PI * 1.5, ang = (f) => A0 - SW * f;
            const dial = (y, z, r) => { K.discX(0.418, y, z, r + 0.007, 16, AL, -1, IN); K.discX(0.4165, y, z, r, 16, DIAL, -1, IN); };
            { const y = 0.79, z = DZ, r = 0.058; dial(y, z, r);
              for (let i = 0; i <= 9; i++) arc(y, z, r * 0.72, r * 0.94, ang(i / 9), 0, 1, i >= 9 ? RD : TICK, 0.0022);
              for (let i = 0; i < 9; i++) arc(y, z, r * 0.84, r * 0.94, ang((i + 0.5) / 9), 0, 1, i >= 8 ? RD : TICK, 0.0012);
              for (let i = 0; i < 4; i++) arc(y, z, r * 0.95, r * 0.99, ang(8.5 / 9 + i * 0.5 / 9 / 3), 0, 1, RD, 0.004);
              ndl(y, z, r * 0.88, ang(0.12)); sq(0.4148, y - r * 0.55, z, 0.034, 0.01, [0.26, 0.3, 0.22]); }
            { const y = 0.785, z = DZ - 0.118, r = 0.042; dial(y, z, r);
              for (let i = 0; i <= 8; i++) arc(y, z, r * 0.7, r * 0.94, ang(i / 8), 0, 1, TICK, 0.0018);
              for (let i = 0; i < 8; i++) arc(y, z, r * 0.83, r * 0.94, ang((i + 0.5) / 8), 0, 1, TICK, 0.001);
              ndl(y, z, r * 0.86, ang(0)); }
            { const y = 0.785, z = DZ + 0.118, r = 0.042; dial(y, z, r);
              for (let i = 0; i <= 4; i++) { arc(y, z, r * 0.72, r * 0.94, Math.PI * (0.85 - i * 0.09), 0, 1, i === 0 ? RD : TICK, 0.0018); arc(y, z, r * 0.72, r * 0.94, Math.PI * (0.15 + i * 0.09), 0, 1, i === 4 ? RD : TICK, 0.0018); }
              arc(y, z, r * 0.72, r * 0.94, -Math.PI / 2, 0, 1, TICK, 0.0012);
              ndl(y, z + 0.006, r * 0.8, Math.PI * 0.75); ndl(y, z - 0.006, r * 0.8, Math.PI * 0.38); }
            for (let i = 0; i < 5; i++) sq(0.4148, 0.743, DZ - 0.06 + i * 0.03, 0.012, 0.007, [[0.35, 0.08, 0.06], [0.4, 0.3, 0.05], [0.08, 0.3, 0.1], [0.06, 0.15, 0.35], [0.4, 0.3, 0.05]][i]);
            // the steering wheel: three aluminium spokes, the rim in alcantara with leather grips at a quarter to three, its seams, a red
            // mark at the top; the horn's pad (plain, its seam round it), the paddles behind it, the two stalks, the column, the ignition
            { const C = [0.29, 0.95, DZ], ax = [0.6, -0.8], R = 0.157, rr = 0.019, e2 = [-ax[1], ax[0]], dish = 0.025, NR = 24;
              const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
              const grip = (a) => { const w = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return w < 0.55 || w > 2 * Math.PI - 0.55 || Math.abs(w - Math.PI) < 0.55; };
              const rings = []; for (let i = 0; i <= NR; i++) { const a = i / NR * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R + rr * 0.7, rr], [R - rr * 0.7, rr]].map(([q, d]) => at(a, q, d))); }
              K.skin(rings, (k) => { const a = (k + 0.5) / NR * Math.PI * 2; return Math.abs(a - Math.PI / 2) < 0.12 ? RD : grip(a) ? LTH : ALC; }, null, null, IN);
              for (const a0 of [-0.55, Math.PI - 0.55]) for (let i = 0; i < 9; i++) { const a = a0 + (i + 0.2) * 1.1 / 9; st(at(a, R - rr * 0.95, -rr * 0.2), at(a + 0.07, R - rr * 0.95, -rr * 0.2), 0.0025);
                st(at(a, R + rr * 0.95, -rr * 0.2), at(a + 0.07, R + rr * 0.95, -rr * 0.2), 0.0025); }
              for (const a of [0, Math.PI, -Math.PI / 2]) { const w = a === -Math.PI / 2 ? 0.22 : 0.32;
                K.plate([at(a - w, 0.05, dish), at(a + w, 0.05, dish), at(a + 0.09, R - rr * 0.8, 0), at(a - 0.09, R - rr * 0.8, 0)], 0.008, AL, IN);
                K.plate([at(a - w * 0.5, 0.06, dish - 0.006), at(a + w * 0.5, 0.06, dish - 0.006), at(a + 0.05, R - rr * 1.6, -0.006), at(a - 0.05, R - rr * 1.6, -0.006)], 0.004, AL2, IN); }
              K.cyl(at(0, 0, dish + 0.03), at(0, 0, dish - 0.012), 0.052, LTH, inn({ n: 14, capB: LTH }));
              for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; st(at(a, 0.044, dish - 0.014), at(a + 0.25, 0.044, dish - 0.014), 0.0022); }
              K.cyl(at(0, 0, dish - 0.012), at(0, 0, dish - 0.016), 0.013, AL, inn({ n: 10 }));
              for (const a of [0, Math.PI]) { K.cyl(at(a, 0.085, dish - 0.004), at(a, 0.085, dish - 0.01), 0.008, AL, inn({ n: 6 })); }   // (the horn's two buttons)
              K.cyl(at(0, 0, dish + 0.03), [0.45, 0.69, DZ], 0.032, PL, inn({ n: 10 }));   // (the column under the binnacle: its dials clear)
              for (const sd of [-1, 1]) { const b = [0.36, 0.875, DZ + sd * 0.04], e = [0.3, 0.885, DZ + sd * 0.13];
                K.bar(b, e, 0.0065, PL2, inn({ n: 5 })); K.cyl(e, lp(b, e, 1.12), 0.008, AL, inn({ n: 6 }));   // (the stalks: the lights', the wipers', aluminium ends)
                const a0 = sd < 0 ? Math.PI : 0; K.plate([at(a0 - sd * 0.2, R * 0.55, 0.055), at(a0 - sd * 0.25, R * 1.02, 0.055), at(a0 + sd * 0.12, R * 1.02, 0.06), at(a0 + sd * 0.15, R * 0.6, 0.06)], 0.005, AL, IN); }   // (the paddles)
              K.discX(0.43, 0.8, DZ + 0.12, 0.016, 10, AL, -1, IN); sq(0.4285, 0.8, DZ + 0.12, 0.012, 0.0025, BLK); }   // (the ignition)
            // the centre stack: two vents (aluminium frames, slats), the hazard switch between them, the radio in a carbon frame (its amber
            // display, buttons, two knobs), the heater's three aluminium knobs, a row of switches; the round vents at the ends
            K.box(0.44, 0.58, 0, 0.06, 0.22, 0.27, 0, PL2, PL2, true, IN);
            for (const dz of [-0.07, 0.07]) { sq(0.408, 0.768, dz, 0.1, 0.045, BLK);
              for (const [a, b] of [[[0.406, 0.744, dz - 0.051], [0.406, 0.744, dz + 0.051]], [[0.406, 0.792, dz - 0.051], [0.406, 0.792, dz + 0.051]], [[0.406, 0.744, dz - 0.051], [0.406, 0.792, dz - 0.051]], [[0.406, 0.744, dz + 0.051], [0.406, 0.792, dz + 0.051]]]) K.bar(a, b, 0.003, AL, inn({ n: 3 }));
              for (const y of [0.753, 0.763, 0.773, 0.783]) sq(0.405, y, dz, 0.094, 0.003, AL2);
              K.bar([0.404, 0.768, dz - 0.006], [0.398, 0.768, dz - 0.006], 0.006, AL, inn({ n: 6 })); }
            K.box(0.405, 0.758, 0, 0.012, 0.022, 0.024, 0, RD, RD, true, IN); face([[0.3985, 0.762, -0.007], [0.3985, 0.762, 0.007], [0.3985, 0.774, 0]], TICK, BK, IN);
            sq(0.4085, 0.69, 0, 0.24, 0.08, CB2); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) sq(0.4082, 0.65 + 0.004 + j * 0.072 + (j ? 0 : 0), -0.12 + (i + 0.5) * 0.024, 0.024, 0.006, CB1);
            sq(0.407, 0.69, 0, 0.2, 0.06, BLK); sq(0.406, 0.702, 0.0, 0.09, 0.018, [0.6, 0.36, 0.08]);
            sq(0.406, 0.683, 0, 0.11, 0.003, [0.02, 0.02, 0.02]);   // (the cassette's slot)
            for (let i = 0; i < 6; i++) sq(0.4058, 0.671, -0.05 + i * 0.02, 0.014, 0.007, PL2);
            for (const dz of [-0.082, 0.082]) { K.discX(0.405, 0.692, dz, 0.014, 10, AL, -1, IN); K.discX(0.4035, 0.692, dz, 0.009, 8, AL2, -1, IN); }
            for (const dz of [-0.075, 0, 0.075]) { K.discX(0.408, 0.615, dz, 0.022, 14, AL2, -1, IN); K.discX(0.406, 0.615, dz, 0.018, 14, AL, -1, IN);
              K.cyl([0.406, 0.615, dz], [0.392, 0.615, dz], 0.014, AL, inn({ n: 12 })); sq(0.391, 0.623, dz, 0.0025, 0.01, RD);
              for (let i = 0; i < 5; i++) { const a = Math.PI * (1.2 - i * 0.35); sq(0.4095, 0.615 + Math.sin(a) * 0.028, dz + Math.cos(a) * 0.028, 0.003, 0.003, i === 0 ? [0.2, 0.35, 0.9] : i === 4 ? RD : TICK); } }
            for (let i = 0; i < 4; i++) { sq(0.408, 0.557, -0.075 + i * 0.05, 0.03, 0.018, BLK); sq(0.406, 0.557, -0.075 + i * 0.05, 0.018, 0.01, AL2); sq(0.4055, 0.562, -0.075 + i * 0.05, 0.006, 0.002, [0.95, 0.55, 0.12]); }
            for (const sd of [-1, 1]) { K.discX(0.418, 0.78, sd * 0.56, 0.042, 14, AL, -1, IN); K.discX(0.416, 0.78, sd * 0.56, 0.033, 14, BLK, -1, IN);
              for (const dy of [-0.016, -0.005, 0.006, 0.017]) sq(0.414, 0.78 + dy, sd * 0.56, 0.058 - Math.abs(dy) * 1.5, 0.004, AL2);
              K.bar([0.413, 0.78, sd * 0.56], [0.405, 0.78, sd * 0.56], 0.007, AL, inn({ n: 6 })); }
            // the console: the gear lever (aluminium: the surround, the shaft, the ball with the pattern on it; an alcantara gaiter, red seams),
            // a cup holder, the hand brake (its alcantara grip with a seam, the aluminium button), the arm rest's box; the belts' buckles
            K.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, CB2, true, IN);
            for (let i = 0; i < 6; i++) up(0.18 - 0.15 + i * 0.06 + 0.015, 0.4205, 0.07, 0.03, 0.05, CB1);
            for (const [a, b] of [[[0.26, 0.423, -0.055], [0.14, 0.423, -0.055]], [[0.26, 0.423, 0.055], [0.14, 0.423, 0.055]], [[0.26, 0.423, -0.055], [0.26, 0.423, 0.055]], [[0.14, 0.423, -0.055], [0.14, 0.423, 0.055]]]) K.bar(a, b, 0.005, AL, inn({ n: 4 }));
            K.cyl([0.2, 0.42, 0], [0.2, 0.475, 0], 0.048, ALC, inn({ n: 10, r2: 0.018 }));
            for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; dash([0.2 + Math.cos(a) * 0.048, 0.422, Math.sin(a) * 0.048], [0.2 + Math.cos(a) * 0.019, 0.473, Math.sin(a) * 0.019], 4); }
            K.cyl([0.2, 0.472, 0], [0.198, 0.49, 0], 0.016, AL2, inn({ n: 10 }));
            K.bar([0.198, 0.49, 0], [0.19, 0.565, 0], 0.0085, AL, inn({ n: 8 }));
            K.cyl([0.19, 0.56, 0], [0.19, 0.572, 0], 0.016, AL, inn({ n: 12, r2: 0.025 })); K.cyl([0.19, 0.572, 0], [0.19, 0.59, 0], 0.025, AL, inn({ n: 12, r2: 0.024 }));
            K.cyl([0.19, 0.59, 0], [0.19, 0.6, 0], 0.024, AL, inn({ n: 12, r2: 0.017, capB: [0.82, 0.83, 0.86] }));
            for (const dz of [-0.008, 0, 0.008]) up(0.19, 0.6008, dz, 0.016, 0.0016, BLK); up(0.19, 0.6008, 0, 0.0016, 0.016, BLK); up(0.181, 0.6008, 0.0125, 0.0016, 0.006, RD);   // (the pattern: five and reverse)
            K.cyl([0.06, 0.418, 0], [0.06, 0.4205, 0], 0.036, AL2, inn({ n: 12, capB: BLK }));
            K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL2, true, IN);
            K.cyl([0.02, 0.33, 0], [-0.02, 0.35, 0], 0.03, ALC, inn({ n: 8, r2: 0.014 }));
            K.bar([0.0, 0.34, 0], [-0.1, 0.372, 0], 0.012, AL2, inn({ n: 8 }));
            K.cyl([-0.1, 0.372, 0], [-0.24, 0.417, 0], 0.019, ALC, inn({ n: 10 })); dash([-0.1, 0.392, 0], [-0.24, 0.437, 0], 7);
            K.cyl([-0.24, 0.417, 0], [-0.262, 0.424, 0], 0.011, AL, inn({ n: 8 }));
            K.box(-0.33, 0.32, 0, 0.18, 0.14, 0.17, 0, PL2, ALC, true, IN);
            for (const s2 of [-1, 1]) { st([-0.242, 0.461, s2 * 0.08], [-0.418, 0.461, s2 * 0.08]); st([-0.242, 0.461, -0.08 * s2], [-0.242, 0.461, 0.08 * s2]); }
            for (const sd of [-1, 1]) { K.box(-0.4, 0.27, sd * 0.13, 0.04, 0.22, 0.025, 0, BLK, BLK, true, IN); K.box(-0.4, 0.49, sd * 0.13, 0.045, 0.05, 0.03, 0, PL, RD, true, IN); }
            // the front seats: shells with high bolsters, the headrest in one with the back, two slots for a harness; alcantara centres (ribbed),
            // leather round them, red seams; aluminium rails, the recline knob
            for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
              const bx = (t, zz, off) => [x0 - 0.25 - 0.14 * t + 0.979 * off, 0.45 + 0.67 * t + 0.205 * off, z + zz];
              const quad = (t0, t1, w0, w1, off) => [bx(t0, -w0, off), bx(t0, w0, off), bx(t1, w1, off), bx(t1, -w1, off)];
              K.box(x0, 0.27, z, 0.48, 0.13, 0.4, 0, PL, LTH, true, IN);
              K.box(x0 + 0.005, 0.4, z, 0.44, 0.035, 0.24, 0, ALC, ALC, true, IN);
              for (let i = 0; i < 5; i++) up(x0 - 0.17 + i * 0.085, 0.4355, z, 0.006, 0.22, LTH);
              st([x0 + 0.224, 0.437, z - 0.12], [x0 + 0.224, 0.437, z + 0.12]);
              K.bar([x0 + 0.235, 0.395, z - 0.19], [x0 + 0.235, 0.395, z + 0.19], 0.038, LTH, inn({ n: 6 }));
              for (const s2 of [-1, 1]) { K.box(x0 - 0.01, 0.34, z + s2 * 0.17, 0.46, 0.15, 0.08, 0, LTH, LTH, true, IN); st([x0 + 0.21, 0.492, z + s2 * 0.132], [x0 - 0.23, 0.492, z + s2 * 0.132]); }
              K.plate(quad(0, 1, 0.21, 0.18, 0), 0.08, LTH, IN);
              K.plate(quad(0.06, 0.72, 0.12, 0.11, 0.045), 0.02, ALC, IN);
              for (let i = 1; i < 6; i++) { const t = 0.06 + i * 0.66 / 6; K.plate(quad(t - 0.004, t + 0.004, 0.118, 0.118, 0.058), 0.003, LTH, IN); }
              st(bx(0.06, -0.124, 0.058), bx(0.72, -0.114, 0.058)); st(bx(0.06, 0.124, 0.058), bx(0.72, 0.114, 0.058)); st(bx(0.72, -0.114, 0.058), bx(0.72, 0.114, 0.058));
              for (const s2 of [-1, 1]) { K.plate([bx(0.03, s2 * 0.13, 0.05), bx(0.03, s2 * 0.215, 0.13), bx(0.8, s2 * 0.2, 0.1), bx(0.8, s2 * 0.13, 0.05)], 0.04, LTH, IN);
                st(bx(0.05, s2 * 0.128, 0.075), bx(0.78, s2 * 0.128, 0.075));
                K.plate([bx(0.84, s2 * 0.09, 0.05), bx(0.84, s2 * 0.165, 0.11), bx(1.0, s2 * 0.15, 0.09), bx(1.0, s2 * 0.09, 0.05)], 0.03, LTH, IN);
                face([bx(0.74, s2 * 0.06 - 0.022, 0.062), bx(0.74, s2 * 0.06 + 0.022, 0.062), bx(0.8, s2 * 0.06 + 0.022, 0.062), bx(0.8, s2 * 0.06 - 0.022, 0.062)], BLK, [0.98, 0.2, 0], IN); }
              K.plate(quad(0.85, 0.97, 0.07, 0.07, 0.05), 0.015, ALC, IN);
              st(bx(0.85, -0.073, 0.06), bx(0.97, -0.073, 0.06)); st(bx(0.85, 0.073, 0.06), bx(0.97, 0.073, 0.06));
              for (const s2 of [-1, 1]) K.box(x0 + 0.02, 0.217, z + s2 * 0.15, 0.56, 0.03, 0.025, 0, AL2, AL, true, IN);
              K.bar([x0 + 0.2, 0.262, z - 0.15], [x0 + 0.2, 0.262, z + 0.15], 0.008, AL2, inn({ n: 5 }));
              K.cyl([x0 - 0.2, 0.37, z + sd * 0.215], [x0 - 0.2, 0.37, z + sd * 0.24], 0.03, PL2, inn({ n: 10, capB: AL })); }
            // the belts, unbuckled: wound back up the B-pillars (the guide, the tongue on the strap, the anchor by the floor)
            for (const sd of [-1, 1]) { const zf = (y) => sd * (0.68 - Math.max(0, y - 0.87) / 0.45 * 0.12 - 0.042);
              const strap = (y0, y1) => K.plate([[-0.405, y0, zf(y0)], [-0.36, y0, zf(y0)], [-0.36, y1, zf(y1)], [-0.405, y1, zf(y1)]], 0.003, BELT, IN);
              strap(1.18, 0.87); strap(0.87, 0.3);
              K.box(-0.383, 1.17, zf(1.17) - sd * 0.006, 0.06, 0.03, 0.012, 0, PL2, PL2, true, IN); K.box(-0.383, 0.66, zf(0.68) - sd * 0.006, 0.035, 0.05, 0.008, 0, AL, AL, true, IN);
              K.box(-0.383, 0.26, zf(0.3) - sd * 0.008, 0.05, 0.05, 0.016, 0, PL2, PL2, true, IN); }
            // the rear bench: alcantara centres, red seams, two headrests; the parcel shelf
            K.box(-1.0, 0.3, 0, 0.42, 0.15, 1.0, 0, PL, LTH, true, IN);
            for (const sd of [-1, 1]) { up(-0.99, 0.452, sd * 0.24, 0.36, 0.3, ALC); st([-0.8, 0.454, sd * 0.24 - 0.15], [-0.8, 0.454, sd * 0.24 + 0.15]); }
            K.plate([[-1.2, 0.45, -0.5], [-1.2, 0.45, 0.5], [-1.3, 0.98, 0.49], [-1.3, 0.98, -0.49]], 0.08, LTH, IN);
            for (const sd of [-1, 1]) { K.plate([[-1.16, 0.5, sd * 0.24 - 0.17], [-1.16, 0.5, sd * 0.24 + 0.17], [-1.25, 0.92, sd * 0.24 + 0.16], [-1.25, 0.92, sd * 0.24 - 0.16]], 0.02, ALC, IN);
              for (const s2 of [-1, 1]) st([-1.155, 0.5, sd * 0.24 + 0.17 * s2], [-1.245, 0.92, sd * 0.24 + 0.16 * s2]); }
            for (const sd of [-1, 1]) K.plate([[-1.29, 0.93, sd * 0.28 - 0.09], [-1.29, 0.93, sd * 0.28 + 0.09], [-1.31, 1.02, sd * 0.28 + 0.085], [-1.31, 1.02, sd * 0.28 - 0.085]], 0.06, LTH, IN);
            // the bench in detail: ribbed alcantara (seams across the cushions and the backs), red piping on the bolsters, the middle's leather
            // armrest (folded up, its seams), the headrests' aluminium posts, the child seats' aluminium loops in the gap, the middle belt's buckle
            { const ALR = [0.27, 0.27, 0.28], bk = (t, z) => [-1.16 - 0.09 * t + 0.024, 0.5 + 0.42 * t, z];
              for (const sd of [-1, 1]) { const zc = sd * 0.24;
                for (let i = 0; i < 4; i++) up(-0.87 - i * 0.08, 0.456, zc, 0.05, 0.28, ALR);
                for (let i = 1; i < 5; i++) dash([-0.83 - i * 0.08 + 0.04, 0.458, zc - 0.14], [-0.83 - i * 0.08 + 0.04, 0.458, zc + 0.14], 9);
                for (const s2 of [-1, 1]) K.bar([-0.8, 0.455, zc + s2 * 0.165], [-1.18, 0.455, zc + s2 * 0.165], 0.005, RD, inn({ n: 4 }));
                for (const t of [0.22, 0.42, 0.62, 0.82]) dash(bk(t, zc - 0.15), bk(t, zc + 0.15), 9);
                K.plate([bk(0.27, zc - 0.13), bk(0.27, zc + 0.13), bk(0.37, zc + 0.13), bk(0.37, zc - 0.13)], 0.004, ALR, IN);
                K.plate([bk(0.67, zc - 0.13), bk(0.67, zc + 0.13), bk(0.77, zc + 0.13), bk(0.77, zc - 0.13)], 0.004, ALR, IN);
                for (const s2 of [-1, 1]) { K.bar([-1.28, 0.9, sd * 0.28 + s2 * 0.05], [-1.29, 0.95, sd * 0.28 + s2 * 0.05], 0.006, AL, inn({ n: 5 }));
                  K.bar([-1.19, 0.47, zc + s2 * 0.1 - 0.012], [-1.19, 0.47, zc + s2 * 0.1 + 0.012], 0.006, AL, inn({ n: 4 })); } }
              K.plate([bk(0.12, -0.075), bk(0.12, 0.075), bk(0.86, 0.075), bk(0.86, -0.075)], 0.03, LTH, IN);
              for (const z of [-0.07, 0.07]) dash(bk(0.14, z + 0.0), bk(0.84, z), 14);
              K.box(-1.17, 0.452, 0, 0.03, 0.035, 0.022, 0, PL2, RD, true, IN); }
            // the third round of detail: the dials' figures (seven-segment: the tachometer 0 to 9, the speedometer by sixties, E and F, C and H,
            // the odometer's), the wheel's spoke buttons, the radio's preset figures, the centre vents' upright slats, the sun visors (the
            // driver's up, the passenger's down with its lit vanity mirror), the interior mirror, the dome light, the seats' cloth, the carpet's pile
            { const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', E: 'adefg', F: 'aefg', C: 'adef', H: 'bcefg' };
              const glyph = (x, y, z, h, ch, col) => { const w = h * 0.55, t = h * 0.15;
                for (const s of SEG[ch]) { if ('agd'.includes(s)) sq(x, y + (s === 'a' ? h / 2 : s === 'd' ? -h / 2 : 0), z, w + t, t, col);
                  else sq(x, y + ('bf'.includes(s) ? h / 4 : -h / 4), z + ('bc'.includes(s) ? w / 2 : -w / 2), t, h / 2, col); } };
              const text = (x, y, z, h, s, col) => { const p = h * 0.85; for (let i = 0; i < s.length; i++) glyph(x, y, z + (i - (s.length - 1) / 2) * p, h, s[i], col); };
              const A0 = Math.PI * 1.25, SW = Math.PI * 1.5, ang = (f) => A0 - SW * f, XF = 0.4141;
              { const y = 0.79, z = DZ, r = 0.058; for (let i = 0; i <= 9; i++) { const a = ang(i / 9); text(XF, y + Math.sin(a) * r * 0.56, z + Math.cos(a) * r * 0.56, 0.0085, String(i), i >= 9 ? RD : TICK); }
                text(XF, y - r * 0.55, z, 0.0055, '04712', [0.75, 0.95, 0.6]); }
              { const y = 0.785, z = DZ - 0.118, r = 0.042; for (let i = 0; i <= 8; i += 2) { const a = ang(i / 8); text(XF, y + Math.sin(a) * r * 0.52, z + Math.cos(a) * r * 0.52, 0.0055, String(i * 30), TICK); } }
              { const y = 0.785, z = DZ + 0.118, r = 0.042;
                for (const [a, ch, col] of [[0.86, 'E', RD], [0.6, 'F', TICK], [0.4, 'C', TICK], [0.14, 'H', RD]]) text(XF, y + Math.sin(Math.PI * a) * r * 0.5, z + Math.cos(Math.PI * a) * r * 0.5, 0.0055, ch, col); }
              // the wheel's buttons: two pairs on each side spoke's aluminium insert (the cruise's, the radio's), aluminium rims, one red
              { const C = [0.29, 0.95, DZ], ax = [0.6, -0.8], e2 = [0.8, 0.6], dish = 0.025;
                const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
                const dq = (q) => -0.006 + dish * Math.max(0, 1 - (q - 0.06) / 0.067);
                for (const a of [0, Math.PI]) for (const [q, da, cap] of [[0.097, -0.05, BLK], [0.097, 0.05, BLK], [0.118, -0.033, AL], [0.118, 0.033, a ? RD : AL]]) {
                  K.cyl(at(a + da, q, dq(q) - 0.001), at(a + da, q, dq(q) - 0.008), 0.0068, PL2, inn({ n: 8, capB: cap })); } }
              for (let i = 0; i < 6; i++) text(0.4054, 0.671, -0.05 + i * 0.02, 0.0045, String(i + 1), TICK);   // (the radio's presets)
              for (const dz of [-0.07, 0.07]) for (let k = -2; k <= 2; k++) sq(0.4045, 0.768, dz + k * 0.019, 0.0025, 0.04, PL2);   // (the vents' upright slats)
              // the sun visors: alcantara over a frame, the hinge's rod and clip; the passenger's down, its mirror in an aluminium frame, two lamps
              const VIS = [0.46, 0.44, 0.42];
              K.plate([[0.0, 1.298, -0.58], [0.14, 1.298, -0.58], [0.14, 1.298, -0.15], [0.0, 1.298, -0.15]], 0.016, VIS, IN);
              dash([0.005, 1.289, -0.57], [0.005, 1.289, -0.16], 14); K.bar([0.145, 1.3, -0.6], [0.145, 1.3, -0.15], 0.006, PL2, inn({ n: 5 }));
              K.box(0.12, 1.285, -0.12, 0.03, 0.022, 0.02, 0, PL2, PL2, false, IN);
              { const N = [-0.978, -0.21, 0], P = (u, v, o) => [0.145 + 0.03 * v + N[0] * o, 1.3 - 0.14 * v + N[1] * o, 0.37 + u];
                K.plate([P(-0.21, 0, 0), P(0.21, 0, 0), P(0.21, 1, 0), P(-0.21, 1, 0)], 0.016, VIS, IN);
                K.bar([0.145, 1.302, 0.15], [0.145, 1.302, 0.6], 0.006, PL2, inn({ n: 5 })); K.box(0.12, 1.285, 0.12, 0.03, 0.022, 0.02, 0, PL2, PL2, false, IN);
                face([P(-0.105, 0.22, 0.009), P(0.105, 0.22, 0.009), P(0.105, 0.78, 0.009), P(-0.105, 0.78, 0.009)], AL2, N, IN);
                face([P(-0.09, 0.28, 0.0105), P(0.09, 0.28, 0.0105), P(0.09, 0.72, 0.0105), P(-0.09, 0.72, 0.0105)], [0.62, 0.68, 0.74], N, IN);
                for (const s2 of [-1, 1]) face([P(s2 * 0.125 - 0.012, 0.35, 0.0095), P(s2 * 0.125 + 0.012, 0.35, 0.0095), P(s2 * 0.125 + 0.012, 0.65, 0.0095), P(s2 * 0.125 - 0.012, 0.65, 0.0095)], [1, 0.94, 0.78], N, IN);
                for (const v of [0.06, 0.94]) dash(P(-0.2, v, 0.0085), P(0.2, v, 0.0085), 14); }
              // the interior mirror on its stem from the windscreen's top: a plastic housing, the glass facing back, the dimming tab
              K.bar([0.13, 1.305, 0], [0.165, 1.245, 0], 0.009, PL, inn({ n: 6 }));
              K.box(0.172, 1.19, 0, 0.03, 0.06, 0.24, 0, PL2, PL2, false, IN);
              sq(0.1565, 1.22, 0, 0.226, 0.048, [0.62, 0.68, 0.74]); K.box(0.165, 1.178, 0, 0.012, 0.012, 0.03, 0, AL, AL, false, IN);
              // the dome light: its housing on the lining, the lens, two aluminium switches
              K.box(-0.5, 1.288, 0, 0.14, 0.016, 0.09, 0, PL2, PL2, false, IN);
              face([[-0.555, 1.2875, -0.03], [-0.445, 1.2875, -0.03], [-0.445, 1.2875, 0.03], [-0.555, 1.2875, 0.03]], [0.95, 0.92, 0.82], [0, -1, 0], IN);
              for (const sd of [-1, 1]) K.box(-0.5, 1.279, sd * 0.038, 0.02, 0.009, 0.008, 0, AL, AL, false, IN);
              // the seats' cloth: a fine check in the alcantara of the front seats' backs and cushions and the bench's ribs
              const CL = [0.26, 0.26, 0.27], CN = [0.979, 0.205, 0];
              for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22, bx = (t, zz, off) => [x0 - 0.25 - 0.14 * t + 0.979 * off, 0.45 + 0.67 * t + 0.205 * off, z + zz];
                for (let i = 0; i < 22; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { const t0 = 0.06 + i * 0.03, z0 = -0.11 + j * 0.0275;
                  face([bx(t0 + 0.005, z0 + 0.004, 0.056), bx(t0 + 0.005, z0 + 0.0235, 0.056), bx(t0 + 0.025, z0 + 0.0235, 0.056), bx(t0 + 0.025, z0 + 0.004, 0.056)], CL, CN, IN); }
                for (let i = 0; i < 14; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) up(x0 - 0.2 + i * 0.03, 0.4352, z - 0.1 + j * 0.0275, 0.02, 0.019, CL); }
              for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) for (let k = 0; k < 2; k++) if ((j + k) % 2) up(-0.87 - i * 0.08 - 0.012 + k * 0.024, 0.4563, sd * 0.24 - 0.13 + j * 0.0236, 0.018, 0.017, [0.33, 0.33, 0.34]);
              // the carpet's pile: fine strips across the floor beside the tunnel, behind it the whole width; on the mats, lines along them
              const CP = [0.105, 0.105, 0.11];
              for (let x = -1.5; x < 0.67; x += 0.025) { if (x > -0.45) for (const sd of [-1, 1]) up(x, 0.2175, sd * 0.385, 0.007, 0.53, CP); else up(x, 0.2175, 0, 0.007, 1.3, CP); }
              for (const [mx, ml] of [[0.36, 0.38], [-0.66, 0.24]]) for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) up(mx, 0.2245, sd * 0.33 - 0.12 + k * 0.03, ml - 0.03, 0.006, [0.1, 0.1, 0.105]); }
            K.face([[-1.34, 0.93, 0.62], [-1.34, 0.93, -0.62], [-1.62, 0.93, -0.6], [-1.62, 0.93, 0.6]], PL, IN);
            for (const sd of [-1, 1]) { K.cyl([-1.48, 0.931, sd * 0.42], [-1.48, 0.937, sd * 0.42], 0.065, AL2, inn({ n: 12, capB: BLK }));   // (the shelf's speakers: a grille in its ring)
              K.bar([-1.36, 0.94, sd * 0.55], [-1.6, 1.25, sd * 0.5], 0.003, BLK, inn({ n: 3 })); }   // (its strings up to the tailgate)
            // the boot: the carpeted floor and the seat back's carpeted rear; the side trims (a speaker each, the light); the load lip's aluminium plate,
            // four aluminium tie-down hooks; the tailgate's inner trim (it swings with it)
            { const BF = 0.52, CB = [0.2, 0.2, 0.21];   // (the boot's carpet a shade lighter than the cabin's)
              K.box(-1.485, 0.217, 0, 0.29, BF - 0.217, 1.2, 0, CB, CB, true, IN);
              face([[-1.322, BF, 0.6], [-1.322, BF, -0.6], [-1.345, 0.925, -0.6], [-1.345, 0.925, 0.6]], CB, BK, IN);
              for (const sd of [-1, 1]) { const zs = sd * 0.6;
                face([[-1.33, BF, zs], [-1.63, BF, zs], [-1.63, 0.925, zs], [-1.33, 0.925, zs]], CB, [0, 0, -sd], IN);
                K.cyl([-1.48, 0.7, zs], [-1.48, 0.7, zs - sd * 0.012], 0.06, PL2, inn({ n: 12, capB: BLK }));
                K.box(-1.42, 0.86, zs - sd * 0.006, 0.08, 0.025, 0.012, 0, [0.9, 0.88, 0.8], [0.9, 0.88, 0.8], true, IN);
                for (const x of [-1.37, -1.59]) { K.box(x, BF, zs * 0.9, 0.04, 0.006, 0.025, 0, AL2, AL, true, IN); K.bar([x - 0.012, BF + 0.006, zs * 0.9], [x + 0.012, BF + 0.006, zs * 0.9], 0.006, AL, inn({ n: 4 })); } }
              K.box(-1.645, 0.5, 0, 0.04, 0.05, 1.14, 0, AL2, AL2, true, IN);
              for (let i = 0; i < 9; i++) K.box(-1.645, 0.551, -0.48 + i * 0.12, 0.03, 0.003, 0.012, 0, PL, PL, true, IN);
              // (the boot in detail: the floor's cover with its aluminium pull and a seam round it, the opening's rubber seal, a warning triangle's
              // case strapped on the left trim, an elastic net on the right, the lock's aluminium striker in the lip)
              K.box(-1.485, BF, 0, 0.24, 0.004, 1.06, 0, CARP, [0.24, 0.24, 0.25], true, IN);
              K.box(-1.6, BF + 0.004, 0, 0.03, 0.006, 0.14, 0, AL2, AL, true, IN);
              for (const sd of [-1, 1]) K.bar([-1.64, 0.55, sd * 0.6], [-1.64, 0.9, sd * 0.6], 0.012, BLK, inn({ n: 4 }));
              K.bar([-1.64, 0.552, -0.6], [-1.64, 0.552, 0.6], 0.012, BLK, inn({ n: 4 }));
              K.box(-1.47, 0.6, -0.575, 0.2, 0.06, 0.035, 0, [0.3, 0.3, 0.32], [0.34, 0.34, 0.36], true, IN);
              for (const x of [-1.42, -1.52]) K.box(x, 0.595, -0.592, 0.02, 0.075, 0.004, 0, BLK, BLK, true, IN);
              for (let i = 0; i < 4; i++) K.bar([-1.36, 0.58 + i * 0.07, 0.592], [-1.6, 0.58 + i * 0.07, 0.592], 0.0025, BLK, inn({ n: 3 }));
              for (let i = 0; i < 5; i++) K.bar([-1.36 - i * 0.06, 0.56, 0.592], [-1.36 - i * 0.06, 0.8, 0.592], 0.0025, BLK, inn({ n: 3 }));
              K.box(-1.645, 0.551, 0, 0.03, 0.012, 0.06, 0, AL2, AL, true, IN);
              const tg = { inner: true, host: 'trunk', dir: 'x' };
              K.rect(-1.628, 0.71, 0, 1.04, 0.3, LTH, tg); K.rect(-1.626, 0.71, 0, 0.9, 0.2, ALC, tg);
              K.rect(-1.625, 0.62, 0, 0.18, 0.04, AL, tg);
              for (const z of [-0.45, 0.45]) K.rect(-1.624, 0.71, z, 0.006, 0.2, RD, tg);   // (the trim's red seams at its ends)
              K.rect(-1.624, 0.82, 0, 0.9, 0.006, RD, tg); K.rect(-1.624, 0.6, 0, 0.9, 0.006, RD, tg); }
            // the rear quarters' panels: alcantara inserts, red seams, an ashtray in each with an aluminium lid; the rear belts on the pillars, their buckles
            for (const sd of [-1, 1]) { const zq = sd * 0.63, qd = [0, 0, -sd];
              face([[-0.55, 0.42, zq], [-1.25, 0.42, zq], [-1.25, 0.86, zq], [-0.55, 0.86, zq]], PL, qd, IN);
              face([[-0.62, 0.6, zq - sd * 0.003], [-1.15, 0.6, zq - sd * 0.003], [-1.15, 0.78, zq - sd * 0.003], [-0.62, 0.78, zq - sd * 0.003]], ALC, qd, IN);
              for (const y of [0.6, 0.78]) dash([-0.62, y, zq - sd * 0.005], [-1.15, y, zq - sd * 0.005], 14);
              K.box(-0.85, 0.5, zq - sd * 0.02, 0.1, 0.05, 0.04, 0, PL2, AL, true, IN);
              K.plate([[-1.22, 1.08, zq - sd * 0.03], [-1.18, 1.08, zq - sd * 0.03], [-1.08, 0.47, sd * 0.5], [-1.12, 0.47, sd * 0.5]], 0.003, BELT, IN);
              K.box(-1.2, 1.07, zq - sd * 0.025, 0.06, 0.03, 0.012, 0, PL2, PL2, true, IN);
              for (const dz of [0.08, 0.36]) K.box(-0.83, 0.452, sd * dz, 0.03, 0.035, 0.022, 0, PL2, RD, true, IN); }
            // the doors' cards: a carbon strip over an aluminium line, the alcantara insert with its seams, the arm rest (a seam), the pull, the
            // opener in its aluminium cup, the windows' switches, the speaker (its ring, its grille), the pocket, the kick plate
            for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.675, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', zi = (d) => z - sd * d;
              const R = (x, y, w, h, c, d) => K.rect(x, y, zi(d || 0), w, h, c, Object.assign({ dir }, oo)), sb = (a, b) => K.bar(a, b, 0.003, RD, { n: 3, inner: true, host });
              R(0.2, 0.62, 0.95, 0.42, PL); R(0.2, 0.812, 0.95, 0.034, CB2, 0.002);
              K.box(-0.2, 0.83, zi(0.03), 0.014, 0.035, 0.014, 0, AL, AL, true, oo);   // (the lock pin on the sill, aluminium)
              for (let i = 0; i < 24; i++) R(-0.27 + (i + 0.5) * 0.95 / 24, 0.812 + (i % 2 ? 0.008 : -0.008), 0.95 / 24, 0.016, CB1, 0.003);
              R(0.2, 0.793, 0.95, 0.004, AL, 0.003);
              R(0.12, 0.7, 0.66, 0.14, ALC, 0.002);
              for (const y of [0.632, 0.768]) sb([-0.205, y, zi(0.004)], [0.445, y, zi(0.004)]);
              for (const x of [-0.205, 0.445]) sb([x, 0.632, zi(0.004)], [x, 0.768, zi(0.004)]);
              K.box(0.1, 0.585, zi(0.035), 0.5, 0.045, 0.07, 0, PL2, LTH, true, oo); sb([-0.15, 0.632, zi(0.068)], [0.35, 0.632, zi(0.068)]);
              for (const x of [0.02, 0.2]) K.bar([x, 0.64, zi(0.004)], [x, 0.66, zi(0.03)], 0.007, AL, { n: 5, inner: true, host });
              K.bar([0.02, 0.66, zi(0.03)], [0.2, 0.66, zi(0.03)], 0.009, AL, { n: 6, inner: true, host });
              R(0.48, 0.74, 0.1, 0.036, AL2, 0.003); R(0.48, 0.74, 0.08, 0.024, BLK, 0.004); R(0.47, 0.74, 0.06, 0.01, AL, 0.008);
              K.box(0.3, 0.63, zi(0.04), 0.1, 0.012, 0.04, 0, BLK, BLK, true, oo); for (let i = 0; i < 2; i++) K.box(0.28 + i * 0.04, 0.642, zi(0.04), 0.025, 0.006, 0.02, 0, AL, AL, true, oo);
              R(0.42, 0.5, 0.15, 0.13, [0.05, 0.05, 0.055], 0.003); R(0.42, 0.5, 0.165, 0.008, AL, 0.004); R(0.42, 0.565, 0.165, 0.006, AL, 0.004); R(0.42, 0.435, 0.165, 0.006, AL, 0.004);
              for (let i = 0; i < 6; i++) R(0.42, 0.455 + i * 0.018, 0.13, 0.004, AL2, 0.005);
              K.box(0.05, 0.43, zi(0.03), 0.42, 0.09, 0.05, 0, PL, BLK, true, oo);
              R(0.2, 0.425, 0.95, 0.03, AL2, 0.002); } }
          else {
          // the carpet over the floor, the tunnel up the middle
          K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]], CARP, IN);
          K.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the vents, the radio with its lit display and knobs, the
          // heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(0.5, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            K.discX(0.418, 0.79, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, 0.79, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.41, 0.63, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.417, 0.78, sd * 0.56, 0.04, 8, PL3, -1, IN); K.discX(0.415, 0.78, sd * 0.56, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          face([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.29, 0.95, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.47, 0.81, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: buckets, red cloth with black bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            K.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          K.box(-1.0, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.45, -0.5], [-1.2, 0.45, 0.5], [-1.3, 0.98, 0.49], [-1.3, 0.98, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.29, 0.93, sd * 0.28 - 0.09], [-1.29, 0.93, sd * 0.28 + 0.09], [-1.31, 1.02, sd * 0.28 + 0.085], [-1.31, 1.02, sd * 0.28 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.34, 0.93, 0.62], [-1.34, 0.93, -0.62], [-1.62, 0.93, -0.6], [-1.62, 0.93, 0.6]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake
          K.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.42, 0], [0.2, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.44, 0], [0.17, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a red insert, the arm rest, the pull, the window's crank, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.675, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.2, 0.68, z, 0.95, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.15, 0.7, z - sd * 0.002, 0.72, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.12, 0.6, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.45, 0.76, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.42, 0.42, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.15, 0.7, z - sd * 0.004], [-0.1, 0.66, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them; inside the pillars as they lean in)
          K.bar([-0.385, 0.87, sd * 0.68], [-0.385, 1.32, sd * 0.56], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.47, 0.87, sd * 0.66], [-1.5, 1.31, sd * 0.52], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.24, 0.3, 0, { l: 0.4, w: 0.62, h: 0.36 });
        K.box(1.24, 0.69, 0, 0.3, 0.05, 0.42, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(0.98, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => K.cyl([1.0, 0.56, -0.43], [1.0, 0.7, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.15, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.92, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off, as in a real car with its bumper torn away):
        //      the radiator support's panel across the nose, its posts by the fenders, the radiator in front of it (fins across), the
        //      frame rails' ends with the steel crash bar on them, the cross member under it, the inner aprons closing the arches' fronts:
        //      no hollow nose. The tail likewise: the rear panel behind the bumper, its crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.56, 0.37, 0, 1.3, 0.3, K.shade(P, 0.62), od('x'));   // (the support panel, the posts and the aprons in the body's paint, darker: steel)
          K.box(1.6, 0.27, 0, 0.05, 0.41, 0.86, 0, [0.42, 0.44, 0.47], null, true, o);   // (the radiator's core, aluminium; dark fins across it)
          for (const y of [0.34, 0.42, 0.5, 0.58]) K.rect(1.6265, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.586, 0.375, sd * 0.645, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.54, 0.365, sd * 0.675, 0.13, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.57, 0.37, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.585, 0.225, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.6, 0.37, 0, 1.3, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash, so the
        //      driver never looks under the short bonnet into the nose (the road, the wheel tubs) above the cockpit's own dashboard ----
        { const A = [0.8, 0.945, 0], E = [0.55, 0.855, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.8, 0.945, sd * 0.26], C = [0.79, 0.905, sd * 0.68], D = [0.55, 0.855, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
