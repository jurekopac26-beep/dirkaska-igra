/* Vehicle 'gozdar' — GOZDAR: a short-course off-road racing pickup. Signature features: 1) a pickup cab with a short bed, 2) a big wing
   standing in the bed, 3) long-travel suspension with huge arches, 4) a tubular front bumper, 5) number panels on the doors. L 4.90 W
   2.20 H 1.75, wheelbase 2.95, overhangs F 0.90 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the rectangular lamp in the fascia's black band (u out from the car's middle, v up; metres round
  // z 0.78, y 0.91): every option takes this outline
  const RECT = [[-0.15, -0.065], [0.15, -0.065], [0.15, 0.065], [-0.15, 0.065]];
  VEHICLE_DEFS.push({
    id: 'gozdar', name: 'GOZDAR', cat: 'teren', ord: 4, drive: 'FR',
    desc: 'Dirkalni poltovornjak za kratke terenske steze z velikim krilom na kesonu.',
    phys: { mass: 1360, a: 1.55, b: 1.4, kI: 1.35, kw: 380, redline: 7000, idle: 850, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 5.16, rw: 0.42, cDrag: 0.55, len: 4.9, wid: 2.2, steerMax: 0.62,
      tracK: 0.9, brakeK: 0.9, spinK: 0.8, loose: 1.25, looseDrag: 0.4, landV: 20, landK: 0.5, sway: 1.6 },
    arc: { amax: 1.56, kv: 1.85, rmin: 5.6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.1, pwr: 0.12, out: 1.3, turn: 0.9, w: 0.95, tv: 1.15 },   // (the FR layer: lift-off and power rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 9, grip: 4, weight: 6, drift: 10 },
    price: 50000, pk: 'ppo', field: ['gozdar'],
    snd: { kind: 'v8', hz: 0.9, loud: 1.3 },
    expect: { t100: [3.73, 4.37], vmax: [219, 233], latG: [1.99, 2.09], d100: [24.7, 27.3] },
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'truck', ht: 1.75, y0: 0.4,
      extra: {
        hood: { lx: 0.62 },
        fenderL: { lz: -0.92, f: 0.39, h: 0.13 },   // (the fenders lie as thick as their tops' curl, the wing as its plates)
        fenderR: { lz: 0.92, f: 0.39, h: 0.13 },
        wing: { f: 0.84, lx: -0.85, h: 0.22 },
        tailgate: { z: 1, th: 0.7, m: 10, rW: 0.4, h: 0.08, lx: -0.98, lz: 0, f: 0.45 },
        // (as KOLIBRI's: the rectangular lamps in the fascia's band parts of their own, a hit on their corner knocks one out; the tail lamps
        // on the bed's corners likewise, each in its black surround)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.06, lx: 0.94, lz: -0.71, y: 0.91 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.06, lx: 0.94, lz: 0.71, y: 0.91 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.98, lz: -0.88, y: 0.98 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.98, lz: 0.88, y: 0.98 },
      },
      // (where the look has them: each part's debris flies off from its range's middle)
      over: { doorL: { lx: 0.09, lz: -0.84, f: 0.47 }, doorR: { lx: 0.09, lz: 0.84, f: 0.47 }, mirrorL: { lx: 0.25, lz: -0.93, f: 0.65 }, mirrorR: { lx: 0.25, lz: 0.93, f: 0.65 },
        bumperF: { lx: 0.97, f: 0.2 }, bumperR: { lx: -0.98, f: 0.17 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the cab roof's back edge, in the wing's part (in place of the wing
    // standing in the bed: an open bed has no deck for the garage's pylons); the head lamps in the place of the rectangular lamps (every
    // option in their outline, RECT), in the lamps' parts; the rims
    mounts: {
      krilo: { x: -0.62, w: 0.8, part: 'wing', s: 1.3, front: -0.42 },
      zarometi: { x: 2.304, y0: 0.91, lean: 0, zc: 0.78, yc: 0.91, s: 0.54, hosts: ['headL', 'headR'], shape: RECT, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit's lips under the fascia and the tailgate (no skirts: the cab steps in between the
      // wide fenders and the bed, sill none), its flares on the fenders' and the bed's sides; the bonnet's top from the cowl's step to the
      // nose (the scoop with it); the grille in the fascia's band between the lamps; the indicators under the lamps, the repeaters on the
      // front fenders behind the wheels, the rear ones on the tailgate beside the lamps, the mirrors' fronts; the extra lamps on the tube
      // bumper's bar, four in front of the hoop on a bar on its legs, the LED bar over the valance, the roof bar at the roof's front edge
      // (in front of the scoop's mouth), the pod low over the fascia (under the hoop's top bar); the honeycomb's cells bigger (a wide grille)
      aero: { xf: 2.3, xr: -2.4, w: 0.95, yf: 0.64, yr: 0.58, ws: 1.08, ys: 0.58, exh: [-0.55, 0.045], lipIn: 0.04, canY: 0.66 },
      hauba: { x0: 0.82, x1: 2.22, w: 0.7, rel: true },
      maska: { x: 2.302, y0: 0.9, lean: 0, yc: 0.9, w: 1.1, h: 0.22, comb: 1.5 },
      zmigavci: { front: { x: 2.302, y: 0.74, z: 0.84, w: 0.18, h: 0.05, part: 'body' }, side: { x: 0.9, y: 0.89, z: 1.08, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.402, y: 0.78, z: 0.8, part: 'tailgate' }, mirror: { x: 0.6505, y: 1.29, z: 1.02, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.4, 0.715, 0.6], nose: [2.37, 0.9], intake: [2.3, 0.735, 1.0, 0.05], roof: [0.345, 0.6], pod: [2.302, 0.66, 0.86, 0.9], foot: 0.64, feet: 0.5, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room in the black surrounds on the bed's corners, the band across the tailgate between them;
      // the exhaust's tip on the left under the tail (the silencer up under the bed, its pipe under the cab's floor, each tip on a
      // rubber hanger up to the bed's floor; the flaps on the tips: they stand far out); no lid (the bed is open); the tow points where
      // the red hooks are on the tube bumpers, the arrows on the body behind them; the flaps behind the wheels, the guards on the cab's sills
      zadnje_luci: { x: -2.386, zc: 0.97, yc: 0.98, w: 0.14, h: 0.28, hosts: ['tailL', 'tailR'], bar: { x: -2.404, y: 1.05, w: 0.8, h: 0.03, part: 'tailgate' } },
      auspuh: { x: -2.36, y: 0.5, z: 0.55, r: 0.045, len: 0.16, part: 'body', drum: 0.556, pipe: 0.586, valve: true, hang: 0.61 },
      vlecne_kljuke: { f: [2.47, 0.6, 0.22], r: [-2.475, 0.64, 0.62], tube: [2.302, -2.402] },
      lovilci_blata: { x: [0.96, -1.97], z: [0.74, 1.06], y: [0.62, 0.22], sill: [-0.62, 0.72, 0.6, 0.93], part: 'body' },
      // (js/deli/streha.js) the sunroofs on the cab's roof between a wing on its back edge and the stock scoop; the scoop's mouth where
      // the stock one has it; the aerials: the rod on the bed's rail at its right front corner, the fin ahead of a wing, the stub at the
      // roof's front beside the scoop, the whip's foot at the roof's front edge; the louvres over the rear window in the cab's back wall
      streha: { x0: -0.45, x1: 0.04, xf: 0.01, xr: -0.47, back: -0.4 },
      stresna_zajemalka: { x: 0.32, z: 0, back: -0.4 },
      antena: { x: -0.72, z: 0.88, fin: [-0.38, 0], front: [0.24, 0.5], whip: 0.31, part: 'body' },
      zaluzije: { x0: -0.668, y0: 1.31, x1: -0.668, y1: 1.57, w: 0.55, part: 'body' },
      // (js/deli/bok.js) the mirrors on the doors' front corners, the doors inside their shut lines (the window from the B-pillar to the
      // A-pillar's slant, under the black line at the roof's edge; the rubbing strip and the pressed lines on the high door's own heights)
      ogledala: { x: 0.62, y: 1.29, z: 1.02, w: 0.06, h: 0.11, d: 0.15, z0: 0.91 },
      vrata: { x: [-0.33, 0.74], y: [0.66, 1.15], handle: [-0.22, 1.1, 0.938, 0.14, 0.03], win: [[-0.33, 0.01], [0.62, 0.01], [0.654, 0.05], [0.335, 0.84], [0.3, 0.93], [-0.33, 0.93]], frame: [-0.38, -0.33, 0.93, 1.0], netIn: 0.003, rub: 0.695, crease: [0.69, 1.07] },
      zavore: { s: 1 },
      matice: { k: 6, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet beside its scoop and over the cab's roof (not over the open bed);
      // the decals behind the doors' number panels and on the bed's sides behind the rear wheels (under the livery's band), on the
      // bonnet (back from 0.3 m behind its nose: the loft's sections close there, the flames cut at each, over the room) and the roof;
      // the sun strip where the stock one is; the fuel cap on the right bed side behind the cab; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.26, 0.5], x: [[0.8, 2.3], [-0.64, 0.34]] },
      nalepke: { side: [[-0.3, 0.0], [-2.36, -2.0]], y: [0.66, 0.86], hood: { x: [0.9, 1.95], z: [0.3, 0.7] }, roof: { x: [-0.55, 0.04] } },
      soncni_pas: { x: [0.34, 0.43] }, zamasek: { x: -0.74, y: 0.88, z: 1.08, r: 0.045 },
      celjusti: { r: [0.1, 0.18], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the V8's bay under the long bonnet: the filter beside the block's left, the turbo
      // beside its right, the battery on the floor ahead of the cowl, the control box on the engine's side; the struts and bars at the
      // wheels: the springs on the front lower arms and on the rear axle, the front bar under the bay's floor, the rear one on the diff
      filter_zraka: { x: 1.2, y: 0.75, z: -0.42 }, akumulator: { x: 0.78, y: 0.613, z: 0.5 }, turbo: { x: 1.6, y: 0.75, z: 0.42, twin: [-0.76, -0.08] }, cip: { x: 1.3, y: 0.8, z: 0.33 },
      vzmeti: { in: 0.2, top: 0.95, seat: [0.35, 0.44] }, amortizerji: { in: 0.2, top: 0.95 }, stabilizatorji: { in: 0.2, floor: [0.57, 0.5] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft from the tailgate to the nose: the bed (its top open: lined, floored,
    // the wheel housings inside it), the cab's back wall, the roof, the windscreen, a step out to the wide front fenders round the long
    // hood, the nose; the regions cut it into the doors (their glass with them), the fenders (their tops too) and the hood; the end caps
    // into the tailgate over the rear valance (bumperR) and the fascia over the front valance (bumperF). On top: the wing between its
    // endplates on a pylon on each bed rail, the tube bumper with its skid plate, the rear tube bumper, the coil-overs and their hoop in the
    // bed, the axles' arms under the body, the number panels on the doors, the mirrors, the roof's scoop. The livery: the body in the paint
    // over a black lower edge, a band rising along the sides, the wing's main plane, the tailgate's band and the sun strip in the stripe
    // colour
    look: {
      body: { len: 4.9, wid: 2.2, roofY: 1.69,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.4, 1.08, 0.58, 1.12, 0.86, 1.16, 0, 'b', 0.08],     // the tailgate (the bed's end: open on top)
          [-0.66, 1.08, 0.58, 1.12, 0.86, 1.16, 0, 'b', 0.08],         // the bed's front (the headboard); its segment: the cab's back wall
          [-0.64, 0.93, 0.58, 1.17, 0.8, 1.64, 0.05, 'r', 0.08],       // the roof's back edge
          [0.34, 0.93, 0.58, 1.17, 0.8, 1.64, 0.05, 'gf', 0.08],       // the windscreen's top
          [0.74, 0.93, 0.58, 1.17, 0.93, 1.18, 0.03, 'b', 0.08],       // its base, the cowl (wt = w: no glass faces up at the driver); then the step out
          [0.8, 1.08, 0.58, 1.12, 0.8, 1.15, 0.05, 'b', 0.08],         // the fenders' back edge, the hood's
          [2.24, 1.07, 0.62, 1.07, 0.78, 1.1, 0.02, 'b', 0.08],
          [2.3, 1.04, 0.64, 1.02, 0.74, 1.05, 0.01, 'b', 0.08]],       // the nose: the fascia
        eye: { x: -0.18, y: 1.47, near: 0.25, tilt: 0.06, style: 'closed' },
        decalX: -0.24, decalY: 1.69, decalRz: 0, decalS: 0.72,             // (the start number on the roof, behind its scoop)
        crush: { x0: -0.61, x1: 0.55, z: 0.82 }, cage: true },         // (only the cab's roof crushes; a roll cage in the cockpit)
      wheels: { style: 'knob', w: 0.32, rim: [0.36, 0.37, 0.39], cap: [0.62, 0.63, 0.66], gap: 0.16 },
      budget: { outer: 1510, inner: 1400 }, budgetHi: { inner: 1750 },   // (its cab: the dashboard with its dials, the wheel, the buckets with their harnesses, the doors' panels: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      regions: [
        { part: 'doorL', x: [-0.33, 0.74], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [-0.33, 0.74], bands: ['side', 'window'], side: 'R' },
        { part: 'fenderL', x: [0.74, 2.31], bands: ['tuck', 'side', 'window'], side: 'L' }, { part: 'fenderR', x: [0.74, 2.31], bands: ['tuck', 'side', 'window'], side: 'R' },
        { part: 'hood', x: [0.74, 2.31], bands: ['edge', 'crown'] }],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.12, 0.12, 0.13], FR = [0.24, 0.24, 0.26], AL = [0.62, 0.63, 0.66], SP = [0.86, 0.72, 0.1], BT = [0.3, 0.31, 0.33];
        // a flat quad on a flat side (z = sd * w): pts [[x, y] ...] counter-clockwise as seen from the right (x along the bottom first)
        const onSide = (sd, w, pts, col, o) => { const q = pts.map(([x, y]) => [x, y, sd * w]); K.face(sd > 0 ? q : q.reverse(), col, o); };
        // ---- the shell: the bed open on top (segment 0), the back wall (1), the roof (2: black on top, a two-tone trophy-truck roof under the
        //      start number), the windscreen (3), the cowl's step (4), the hood and the fenders (5), the nose (6). Glass: the windscreen, the
        //      door's window (forward of the B-pillar at -0.33) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return B;                                                 // (the black lower edge, the arches' lips)
          if (k === 0 && e >= 3 && e <= 5) return null;                                     // (the bed: no top)
          if (k === 3 && e >= 2 && e <= 6) return G;                                        // (the windscreen, the window's front)
          if (k === 2 && (e === 2 || e === 6)) return at.x > -0.33 ? G : P;                 // (the door's window; the cab's corner behind it)
          if (k === 2 && e >= 3 && e <= 5) return B;                                        // (the roof's top)
          return P;
        }, { caps: { front: { col: P, colLow: D, cut: 0.7, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: D, cut: 0.68, low: 'bumperR', high: 'tailgate' } } });
        const DL = L.decal;
        // the windows' frames: the A-pillar (paint) over the window's front, the B-pillar, a black line under the roof's edge
        DL.band([[0.34, 0.84], [0.68, 0], [0.74, 0], [0.74, 1], [0.34, 1]], P, null, 0.01);
        DL.band([[-0.38, 0], [-0.33, 0], [-0.33, 1], [-0.38, 1]], B, null, 0.01);
        DL.band([[-0.33, 0.93], [0.34, 0.93], [0.34, 1], [-0.33, 1]], B, null, 0.008);
        K.deli('soncni_pas', () => { for (const [z0, z1] of [[-0.8, -0.304], [-0.304, 0.304], [0.304, 0.8]]) DL.top([[0.34, z0], [0.42, z0], [0.42, z1], [0.34, z1]], S, 0.006); });   // the sun strip (the crown's flat middle, its sloping edges; the garage's in its place: mounts.soncni_pas)
        // the hood's scoop in its middle: a wedge rising to its mouth (black) at the front
        K.part('hood', () => K.deli('hauba', () => K.skin([[1.3, 0.008, 0.2], [1.62, 0.085, 0.22]].map(([x, h, w]) => { const y = L.topY(x, 0) - 0.008; return [[x, y, -w], [x, y + h, -w * 0.92], [x, y + h, w * 0.92], [x, y, w]]; }), P, null, B, { host: 'hood' })));   // (the garage's bonnet top in its place: mounts.hauba)
        K.rect(-0.666, 1.44, 0, 1.1, 0.26, G, { dir: '-x', part: 'body' });                  // the rear window in the cab's back wall
        // the scoop on the roof's front (the cabin's air: its inlet black), a wedge rising to the front
        K.deli('stresna_zajemalka', () => K.skin([[0.06, 0.01, 0.15], [0.32, 0.075, 0.16]].map(([x, h, w]) => [[x, 1.686, -w], [x, 1.686 + h, -w * 0.94], [x, 1.686 + h, w * 0.94], [x, 1.686, w]]), P, null, B, { part: 'body' }));   // (the garage's in its place: mounts.stresna_zajemalka)
        // (none stock: the garage's sunroof, aerial and louvres on the cab: mounts.streha, antena, zaluzije)
        K.part('body', () => { for (const id of ['streha', 'antena', 'zaluzije']) K.deli(id, () => {}); });
        // ---- the livery: a band in the stripe colour sweeping up from the front fender across the door (under its number) to the cab's back,
        //      on along the top of the bedside (over the rear arch); a dark line under it on the cab (flat quads on the flat sides, each with
        //      the panel it lies on) ----
        const yb0 = (x) => 1.0 + (-0.64 - x) * 0.1585;                                      // (the band's foot, rising to the rear: 1.0 at the cab's back)
        for (const sd of [-1, 1]) {
          const f = sd < 0 ? 'fenderL' : 'fenderR', door = sd < 0 ? 'doorL' : 'doorR', lift = 0.007;
          for (const [x0, x1, w, o] of [[0.8, 1.0, 1.08, { host: f }], [-0.33, 0.74, 0.93, { host: door }], [-0.64, -0.33, 0.93, { part: 'body' }]]) {
            onSide(sd, w + lift, [[x0, yb0(x0)], [x1, yb0(x1)], [x1, yb0(x1) + 0.1], [x0, yb0(x0) + 0.1]], S, o);
            onSide(sd, w + lift + 0.002, [[x0, yb0(x0) - 0.03], [x1, yb0(x1) - 0.03], [x1, yb0(x1) - 0.012], [x0, yb0(x0) - 0.012]], D, o);
          }
          onSide(sd, 1.08 + lift, [[-2.38, 1.0], [-0.67, 1.0], [-0.67, 1.1], [-2.38, 1.1]], S, { part: 'body' });
          onSide(sd, 1.08 + lift, [[0.83, 0.93], [0.98, 0.93], [0.98, 1.05], [0.83, 1.05]], B, { host: f });   // the fender's vent behind the wheel, its slats
          for (const y of [0.965, 1.005]) onSide(sd, 1.08 + lift + 0.003, [[0.835, y], [0.975, y], [0.975, y + 0.014], [0.835, y + 0.014]], K.shade(P, 0.6), { host: f });
        }
        // ---- the doors: the number panels, the handles, the hinges at their front edges ----
        for (const sd of [-1, 1]) {
          const door = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          K.number(0.21, 0.88, sd * 0.94, 0.34, { dir: f, w: 0.5, host: door });
          K.hinge(door, [0.74, 0.66, sd * 0.93], [0.74, 1.15, sd * 0.93]);
        }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.22, 1.1, sd * 0.938, 0.14, 0.03, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the handles; the garage's doors: mounts.vrata)
        // ---- the mirrors (small, black) on the doors' front corners ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.62, 1.29, sd * 1.02, { w: 0.06, h: 0.11, d: 0.15, col: B, z0: sd * 0.93 }); });   // (the garage's: mounts.ogledala)
        // ---- the nose: a black band across the fascia, the grille in it between the rectangular lamps ----
        K.part('body', () => {
          K.rect(2.302, 0.9, 0, 1.96, 0.26, B);
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.302, 0.74, sd * 0.84, 0.18, 0.05, K.rgb(0xff9a1e)); });   // (the indicators under the lamps; the garage's: mounts.zmigavci)
          K.deli('maska', () => K.grille(2.306, 0.9, 0, 1.1, 0.22, { slats: 3, slatCol: [0.3, 0.3, 0.32], frame: FR, frameH: 0.02 }));   // (the garage's grille in its place: mounts.maska)
          K.deli('relijske_luci', () => {});   // (none stock: the garage's on the tube bumper, its hoop, the valance, the roof: mounts.relijske_luci)
        });
        // (each lamp a part of its own: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.31, 0.91, sd * 0.78, 0.07, { shape: 'rect', w: 0.3, h: 0.13, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the tube bumper in front of the fascia (a low bar round the corners, a hoop over it in front of the grille), its skid plate, the
        //      tow hook ----
        K.part('bumperF', () => {
          const T = (a, b, r) => K.bar(a, b, r || 0.04, BT, { n: 6 });
          T([2.43, 0.6, -0.62], [2.43, 0.6, 0.62]);
          for (const sd of [-1, 1]) { T([2.43, 0.6, sd * 0.62], [2.28, 0.62, sd * 0.99]); T([2.43, 0.6, sd * 0.46], [2.4, 0.9, sd * 0.4]); }
          T([2.4, 0.9, -0.4], [2.4, 0.9, 0.4], 0.035);
          K.plate([[2.42, 0.52, -0.5], [2.42, 0.52, 0.5], [2.05, 0.4, 0.56], [2.05, 0.4, -0.56]], 0.03, D);   // the skid plate
        }, { hinge: [[2.3, 0.52, -0.6], [2.3, 0.52, 0.6]] });
        // the red tow hooks on the tube bumpers (the garage's tow points in their place: mounts.vlecne_kljuke)
        K.deli('vlecne_kljuke', () => { K.rect(2.472, 0.6, 0.22, 0.1, 0.07, K.rgb(0xd8261c), { part: 'bumperF' }); K.rect(-2.477, 0.64, 0.62, 0.1, 0.06, K.rgb(0xd8261c), { dir: '-x', part: 'bumperR' }); });
        // ---- the tail: the lamps on the bed's corners (each with its black surround a part of its own), a band across the tailgate ----
        for (const sd of [-1, 1]) K.rect(-2.404, 0.98, sd * 0.97, 0.16, 0.3, B, { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.406, 0.98, sd * 0.97, 0.12, 0.26, { host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in the surrounds: mounts.zadnje_luci)
        K.rect(-2.404, 1.05, 0, 1.6, 0.1, S, { dir: '-x', host: 'tailgate' });
        K.hinge('tailgate', [-2.4, 0.68, -0.9], [-2.4, 0.68, 0.9]);
        // ---- the rear tube bumper under the tailgate ----
        K.part('bumperR', () => {
          K.bar([-2.44, 0.64, -0.86], [-2.44, 0.64, 0.86], 0.035, D, { n: 6 });
          for (const sd of [-1, 1]) K.bar([-2.44, 0.64, sd * 0.5], [-2.28, 0.56, sd * 0.5], 0.03, D, { n: 4 });
        }, { hinge: [[-2.36, 0.58, -0.5], [-2.36, 0.58, 0.5]] });
        K.deli('auspuh', () => K.exhaust(-2.36, 0.5, -0.55, 0.045, 0.16, { part: 'body', n: 6, col: [0.34, 0.33, 0.32] }));   // (the garage's: mounts.auspuh)
        // ---- the wing standing in the bed: the main plane (the stripe colour) between two endplates, a flap at its trailing edge, on a pylon
        //      on each bed rail ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place, on the cab roof: K.deli, mounts.krilo)
          K.wingPlank(-1.74, 1.57, -2.31, 1.68, 0.05, -0.93, 0.93, S);
          K.wingPlank(-2.22, 1.69, -2.41, 1.76, 0.02, -0.93, 0.93, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-2.44, 1.42], [-2.44, 1.8], [-1.84, 1.74], [-1.66, 1.56], [-1.72, 1.42]], sd * 0.945, 0.025, B);
            K.endplate([[-2.16, 1.16], [-2.22, 1.43], [-2.0, 1.43], [-1.92, 1.16]], sd * 0.96, 0.03, D);
          }
        }), { noCrush: true, noDent: true, hinge: [[-2.06, 1.16, -0.96], [-2.06, 1.16, 0.96]] });
        // ---- the bed: the rear coil-overs standing through its floor, their hoop, the fuel cell ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.cyl([-1.36, 0.46, sd * 0.56], [-1.08, 1.3, sd * 0.56], 0.04, AL, { n: 6, capA: null });
            K.bar([-1.31, 0.62, sd * 0.56], [-1.17, 1.02, sd * 0.56], 0.075, SP, { n: 6 });      // (the spring)
            K.bar([-1.04, 0.6, sd * 0.66], [-1.04, 1.33, sd * 0.6], 0.03, D, { n: 5 });         // (the hoop's legs)
          }
          K.bar([-1.04, 1.33, -0.6], [-1.04, 1.33, 0.6], 0.03, D, { n: 5 });
          K.box(-0.82, 0.6, 0, 0.26, 0.34, 0.86, 0, [0.08, 0.08, 0.09]);                         // the fuel cell
        }, { noCrush: true });
        // ---- under the body: the front lower arms, the rear axle with its trailing arms and differential ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.plate([[K.fx, 0.34, sd * 0.78], [K.fx - 0.28, 0.42, sd * 0.28], [K.fx + 0.26, 0.42, sd * 0.28]], 0.03, FR);   // (the lower A-arm)
            K.bar([K.rx, 0.34, sd * 0.62], [-0.3, 0.42, sd * 0.5], 0.035, FR, { n: 4 });
          }
          K.cyl([K.rx, 0.42, -0.78], [K.rx, 0.42, 0.78], 0.055, D, { n: 6, capA: null, capB: null });
          K.box(K.rx, 0.28, 0, 0.3, 0.26, 0.34, 0, D);
        });
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). A
        //      front engine and rear drive on a ladder frame with a live rear axle. From the nose: the guard from the skid plate back to
        //      the front cross-member (between the lower arms' inner ends), the sump behind it, the gearbox's foot under the
        //      tunnel, the shaft back to the differential; the frame's rails beside the engine and under the bed (the cab's floor
        //      between them: the garage's pipes run there); the fuel cell's foot between the rear rails; the floors over all of it. The
        //      stock exhaust (not drawn under a garage exhaust: that one brings its own drum and pipes, mounts.auspuh): a pipe from each
        //      bank's collector, the right one crossing under the gearbox, the silencer under the cab's left, the tail pipe over the axle
        //      to the stock tip.
        //      Visoki: the bell housing, the gearbox's and the bed's cross-members, the shaft's joints, the differential's cover and nose, the axle's brake
        //      plates and spring seats, the track bar, the steering rack with its boots and rods, the brake lines (along the left rail,
        //      across the axle, to the front wheels), the fuel line, the hand brake's cable, the starter, the sump's plug, the floors'
        //      pressed ribs, the cab's mounts, the exhaust's hangers ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const hi = K.hi, FX = K.fx, RX = K.rx, YC = 0.596, YB = 0.61, YE = 0.622, ZR = 0.26, ZF = 0.34;   // (the floors: the cab's, the bed's, the bay's; the rails' middles: rear, front)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, w, col) => fc([[x0, y0, -w], [x1, y1, -w], [x1, y1, w], [x0, y0, w]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, half width w, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a frame rail: a box section along x under the floor, its foot and its two walls; ya, yb: its foot's height at each end)
          const rail = (x0, x1, zc, ya, yb, y1) => { fc([[x0, ya, zc - 0.04], [x1, yb, zc - 0.04], [x1, yb, zc + 0.04], [x0, ya, zc + 0.04]], STL, [0, -1, 0]);
            for (const s of [-1, 1]) fc([[x0, ya, zc + s * 0.04], [x1, yb, zc + s * 0.04], [x1, y1, zc + s * 0.04], [x0, y1, zc + s * 0.04]], PAN2, [0, 0, s]); };
          K.part('body', () => {
            pan(2.05, YE, 2.3, 0.64, 0.9); pan(0.74, YE, 2.05, YE, 0.74);   // the floors: under the nose (over the skid plate), the bay's between the wheels
            pan(-0.64, YC, 0.74, YC, 0.85);   // the cab's
            pan(-0.86, YB, -0.64, YB, 1.0); pan(-1.94, YB, -0.86, YB, 0.74, PAN2); pan(-2.4, YB, -1.94, YB, 1.0);   // the bed's: ahead of the rear wheels, between them, the tail's
            for (const sd of [-1, 1]) { rail(0.74, 2.2, sd * ZF, 0.5, 0.53, YE); rail(-1.98, -0.64, sd * ZR, 0.56, 0.56, YB); }   // the frame's rails
            tub(FX - 0.06, FX + 0.06, 0, 0.3, 0.4, 0.5, 0.03, STL);   // the front cross-member, between the lower arms' inner ends
            fc([[FX + 0.06, 0.4, -0.4], [2.05, 0.4, -0.5], [2.05, 0.4, 0.5], [FX + 0.06, 0.4, 0.4]], [0.16, 0.16, 0.17], [0, -1, 0]);   // the engine's guard, from the skid plate back to it
            tub(1.24, 1.47, 0, 0.14, 0.5, YE, 0.1, ALU2, ALU);   // the sump, behind the cross-member
            tub(0.3, 0.9, 0, 0.09, 0.58, YC, 0.03, ALU, ALU2);   // the gearbox's foot under the tunnel
            K.bar([0.27, 0.585, 0], [RX + 0.2, 0.42, 0], 0.035, STL, { n: hi ? 8 : 4 });   // the shaft to the differential
            tub(-0.94, -0.7, 0, 0.17, 0.548, YB, 0.02, [0.06, 0.06, 0.065], [0.09, 0.09, 0.1]);   // the fuel cell's foot, between the rear rails
            if (hi) {
              tub(0.94, 1.12, 0, 0.12, 0.55, YE, 0.08, ALU);   // the bell housing
              tub(0.3, 0.38, 0, 0.5, 0.57, YC, 0.02, STL);   // the gearbox's cross-member
              tub(-1.98, -1.92, 0, 0.3, 0.565, YB, 0.01, STL); tub(-0.7, -0.64, 0, 0.3, 0.57, YB, 0.01, STL);   // the bed's, at the rails' ends
              for (const [x, y] of [[0.24, 0.584], [RX + 0.24, 0.427]]) K.cyl([x - 0.045, y + 0.005, 0], [x + 0.045, y - 0.005, 0], 0.05, ALU2, { n: 6 });   // the shaft's joints
              K.cyl([RX - 0.15, 0.41, 0], [RX - 0.2, 0.41, 0], 0.13, ALU2, { n: 8, capA: null, r2: 0.1 });   // the differential's cover
              K.cyl([RX + 0.15, 0.42, 0], [RX + 0.22, 0.42, 0], 0.07, ALU2, { n: 6, capA: null, capB: null, r2: 0.05 });   // its nose
              K.bar([RX - 0.14, 0.5, -0.62], [RX - 0.14, 0.555, ZR], 0.014, STL, { n: 4 });   // the track bar, from the axle's left end to the right rail
              for (const sd of [-1, 1]) {
                K.cyl([RX, 0.42, sd * 0.74], [RX, 0.42, sd * 0.765], 0.17, PAN2, { n: 8 });   // the brake plates at the axle's ends
                K.box(RX, 0.44, sd * 0.56, 0.12, 0.03, 0.1, 0, STL);   // the coil-overs' seats on the axle
                K.box(sd * 0.3 - 0.3, 0.566, sd * 0.78, 0.1, 0.03, 0.1, 0, RUB); K.box(sd * 0.3 + 0.3, 0.566, -sd * 0.78, 0.1, 0.03, 0.1, 0, RUB);   // the cab's mounts
                K.cyl([1.95, 0.56, sd * 0.3], [1.95, 0.555, sd * 0.42], 0.03, RUB, { n: 5, capA: null, capB: null, r2: 0.014 });   // the rack's boots, the track rods
                K.bar([1.95, 0.555, sd * 0.42], [FX + 0.14, 0.46, sd * 0.76], 0.01, STL, { n: 3 });
                K.bar([FX - 0.2, 0.6, -0.42], [FX - 0.02, 0.5, sd * 0.74], 0.005, CU, { n: 3 });   // the brake lines to the front wheels
                for (const x of [-0.3, 0.3]) tub(x - 0.25, x + 0.25, sd * 0.55, 0.02, 0.588, YC, 0.012, PAN2); }   // the cab floor's pressed ribs
              K.cyl([1.95, 0.56, -0.3], [1.95, 0.56, 0.3], 0.02, ALU2, { n: 6, capA: null, capB: null });   // the steering rack
              K.bar([FX - 0.2, 0.6, -0.42], [-0.64, 0.585, -0.42], 0.005, CU, { n: 3 }); K.bar([-0.64, 0.585, -0.42], [RX + 0.07, 0.6, -0.33], 0.005, CU, { n: 3 });   // the brake line back along the left side
              K.bar([RX + 0.07, 0.6, -0.33], [RX + 0.06, 0.48, -0.2], 0.006, RUB, { n: 3 }); K.bar([RX + 0.058, 0.478, -0.7], [RX + 0.058, 0.478, 0.7], 0.005, CU, { n: 3 });   // its hose down to the axle, the line across it
              K.bar([-0.82, 0.59, 0.2], [0.7, 0.586, 0.45], 0.006, [0.13, 0.13, 0.14], { n: 3 }); K.bar([0.7, 0.586, 0.45], [1.3, 0.612, 0.44], 0.006, [0.13, 0.13, 0.14], { n: 3 });   // the fuel line from the cell to the engine
              for (const sd of [-1, 1]) K.bar([-0.05, 0.588, sd * 0.03], [RX + 0.03, 0.5, sd * 0.68], 0.004, STL, { n: 3 });   // the hand brake's cables
              K.cyl([1.02, 0.6, 0.25], [1.2, 0.6, 0.25], 0.045, STL, { n: 6 });   // the starter beside the bell housing
              K.cyl([1.3, 0.492, 0], [1.3, 0.5, 0], 0.016, STL, { n: 5, capB: null });   // the sump's plug
              for (const x of [-1.7, -1.1]) tub(x - 0.02, x + 0.02, 0, 0.7, 0.6, YB, 0.008, PAN2);   // the bed floor's cross ribs
            }
          }, { sub: 'dno', noCrush: true });
          if (!(K.fitted && K.fitted.auspuh)) K.part('body', () => {
            const q = hi ? 5 : 3, pipe = (a, b, r) => K.bar(a, b, r || 0.026, EXH, { n: q });
            pipe([0.7, 0.57, -ZF], [-0.02, 0.535, -0.5]);   // the left bank's pipe from its collector to the silencer
            pipe([0.7, 0.57, ZF], [0.2, 0.535, -0.4]);   // the right bank's, crossing under the gearbox to join it
            K.cyl([-0.02, 0.535, -0.5], [-0.52, 0.535, -0.5], 0.058, EXH, { n: hi ? 8 : 4 });   // the silencer under the cab's left
            pipe([-0.52, 0.535, -0.5], [-0.9, 0.578, -0.42]); pipe([-0.9, 0.578, -0.42], [-1.8, 0.578, -0.42]); pipe([-1.8, 0.578, -0.42], [-2.2, 0.5, -0.55]);   // the tail pipe over the axle to the stock tip
            if (hi) for (const [x, y, z, yf] of [[-0.08, 0.535, -0.5, YC], [-0.46, 0.535, -0.5, YC], [-1.75, 0.578, -0.42, YB], [-2.14, 0.512, -0.53, YB]]) K.box(x, y, z, 0.02, yf - y, 0.012, 0, RUB);   // its rubber hangers up to the floor
          }, { sub: 'dno', noCrush: true });
        }
        // ---- the hood's hinge at the cowl ----
        K.hinge('hood', [0.8, 1.16, -0.6], [0.8, 1.16, 0.6]);
        // (none stock: the garage's kit, flaps, stripes, decals, fuel cap, calipers; the hidden parts: mounts)
        for (const id of ['aero', 'lovilci_blata', 'crte', 'nalepke', 'zamasek', 'celjusti']) K.deli(id, () => {});
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the stock battery and air box: in the engine's bay below)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a stripped race cab: the bare floor with its
        //      tunnel and heel plates, the dashboard (a binnacle over two dials on the driver's side, left; three small gauges, a row of
        //      switches, the master switch), the wheel on its column, two buckets with their harnesses, the tall gear lever and the
        //      hydraulic hand brake, the pedals, the extinguisher, the doors' panels; then the cage, the V8 under the hood, the radiator.
        //      Nothing here stands higher than the old seats' backs (1.40), the old wheel (1.27) or the old dash (1.16) at its place: the
        //      roof's room to cave in is measured from what is under it (crash.test.mjs's roof field); no interior mirror for the same ----
        { const IN = { inner: true, part: 'body' }, PL = [0.13, 0.13, 0.14], PL2 = [0.2, 0.2, 0.21], PL3 = [0.31, 0.31, 0.33], MT = [0.4, 0.41, 0.43], SH = [0.17, 0.17, 0.19], CL = [0.26, 0.27, 0.3];
          const BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], RED = [0.78, 0.1, 0.07], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const DZ = -0.4, fx = (y) => 0.366 + (y - 0.94) * 0.05;   // (DZ: the driver's middle; fx: just proud of the dash's face at a height)
          // the bare floor, the tunnel up the middle, the driver's heel plate, the co-driver's foot rest, the cab's back panel
          K.face([[-0.62, 0.6, 0.8], [0.72, 0.6, 0.8], [0.72, 0.6, -0.8], [-0.62, 0.6, -0.8]], MT, IN);
          K.box(0.06, 0.6, 0, 1.3, 0.14, 0.26, 0, PL3, MT, true, IN);
          K.face([[0.22, 0.604, DZ + 0.22], [0.66, 0.604, DZ + 0.22], [0.66, 0.604, DZ - 0.22], [0.22, 0.604, DZ - 0.22]], AL, IN);
          face([[0.44, 0.61, 0.2], [0.44, 0.61, 0.62], [0.68, 0.76, 0.62], [0.68, 0.76, 0.2]], AL, [-0.5, 1, 0], IN);
          face([[-0.6, 0.62, -0.8], [-0.6, 0.62, 0.8], [-0.6, 1.12, 0.8], [-0.6, 1.12, -0.8]], PL3, [1, 0, 0], IN);
          // the dashboard: one skin across (its top within the old one's, under the cowl's), the binnacle over the dials
          const prof = (z) => [[0.66, 1.13], [0.48, 1.155], [0.38, 1.14], [0.37, 0.94], [0.42, 0.9], [0.6, 0.9], [0.66, 0.95]].map(([x, y]) => [x, y, z]);
          K.skin([-0.84, -0.12, 0.12, 0.84].map(prof), (k, e) => e === 2 ? PL2 : PL, PL, PL, IN);
          K.box(0.43, 1.15, DZ, 0.16, 0.05, 0.32, 0, PL, PL, true, IN);
          for (const [dz, red] of [[-0.075, 0.03], [0.075, -0.012]]) { const z = DZ + dz, r = 0.052, y = 1.07, x = fx(y);   // (the rev counter, the speedometer)
            K.discX(x - 0.002, y, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.004, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[x - 0.0055, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [x - 0.0055, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [x - 0.0055, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [x - 0.0055, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[x - 0.006, y - 0.004, z - 0.003], [x - 0.006, y + 0.004, z + 0.003], [x - 0.006, y + 0.038, z + red]], RED, BK, IN); }
          face([[fx(1.1), 0.98, -0.17], [fx(1.1), 0.98, 0.17], [fx(1.1), 1.12, 0.17], [fx(1.1), 1.12, -0.17]], MT, BK, IN);   // (the switch panel: bare metal)
          for (const dz of [-0.11, 0, 0.11]) { const y = 1.08, x = fx(1.1);   // (oil, water, fuel)
            K.discX(x - 0.002, y, dz, 0.034, 8, PL3, -1, IN); K.discX(x - 0.004, y, dz, 0.028, 8, BLK, -1, IN);
            face([[x - 0.006, y - 0.003, dz - 0.003], [x - 0.006, y + 0.003, dz + 0.003], [x - 0.006, y + 0.02, dz + (dz ? -dz * 0.12 : 0.012)]], WH, BK, IN); }
          for (let i = 0; i < 5; i++) { const z = -0.12 + i * 0.045, x = fx(1.1) - 0.003;   // (the switches, their levers up)
            face([[x, 0.995, z - 0.008], [x, 0.995, z + 0.008], [x, 1.025, z + 0.008], [x, 1.025, z - 0.008]], i === 2 ? [0.95, 0.55, 0.12] : PL, BK, IN); }
          K.discX(fx(1.1) - 0.003, 1.012, 0.125, 0.02, 8, RED, -1, IN);   // (the master switch)
          face([[fx(1.0), 0.95, 0.3], [fx(1.0), 0.95, 0.7], [fx(1.1), 1.1, 0.7], [fx(1.1), 1.1, 0.3]], PL2, BK, IN);   // (the co-driver's side: a plain panel, its grab bar)
          K.bar([fx(1.08) - 0.03, 1.08, 0.36], [fx(1.08) - 0.03, 1.08, 0.64], 0.012, AL, inn({ n: 3 }));
          // the steering wheel: a round rim (a skin round the column's axis), three spokes, the hub, the column into the dash
          { const C = [0.27, 1.1, DZ], ax = [0.9, -0.436], R = 0.155, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, AL, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), at(0, 0, 0.13), 0.026, PL3, inn({ n: 6 })); }
          // the seats: two racing buckets (the shell, the cloth, the side bolsters, the shoulder wings, the head's part with its belt
          // slots), each with its harness: two shoulder belts, the lap belt, the buckle
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.08;
            K.box(x0, 0.62, z, 0.48, 0.1, 0.4, 0, SH, CL, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.01, 0.68, z + s2 * 0.21, 0.46, 0.1, 0.06, 0, SH, SH, true, IN);
            K.plate([[x0 - 0.22, 0.7, z - 0.19], [x0 - 0.22, 0.7, z + 0.19], [x0 - 0.33, 1.16, z + 0.19], [x0 - 0.33, 1.16, z - 0.19]], 0.08, CL, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.17, 0.74, z + s2 * 0.21], [x0 - 0.26, 0.74, z + s2 * 0.21], [x0 - 0.36, 1.14, z + s2 * 0.21], [x0 - 0.24, 1.1, z + s2 * 0.21]], 0.05, SH, IN);
            K.plate([[x0 - 0.325, 1.14, z - 0.13], [x0 - 0.325, 1.14, z + 0.13], [x0 - 0.35, 1.37, z + 0.11], [x0 - 0.35, 1.37, z - 0.11]], 0.07, SH, IN);   // (under the old seats' backs' tops, 1.40)
            for (const s2 of [-1, 1]) { const zb = z + s2 * 0.07;
              face([[x0 - 0.284, 1.17, zb - 0.03], [x0 - 0.284, 1.17, zb + 0.03], [x0 - 0.289, 1.21, zb + 0.03], [x0 - 0.289, 1.21, zb - 0.03]], BLK, [1, 0.1, 0], IN);
              K.bar([x0 - 0.275, 1.18, zb], [x0 - 0.1, 0.76, z + s2 * 0.035], 0.016, RED, inn({ n: 3 })); }
            K.bar([x0 - 0.12, 0.745, z - 0.2], [x0 - 0.12, 0.745, z + 0.2], 0.016, RED, inn({ n: 3 }));
            K.box(x0 - 0.1, 0.735, z, 0.05, 0.035, 0.06, 0, AL, AL, true, IN); }
          // the gear lever (tall, by the wheel: its gaiter, the knob), the hydraulic hand brake upright beside it
          K.cyl([0.2, 0.74, 0], [0.2, 0.79, 0], 0.05, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.77, 0], [0.14, 1.0, -0.02], 0.009, AL, inn());
          K.box(0.14, 0.99, -0.02, 0.045, 0.045, 0.045, 0, WH, WH, true, IN);
          K.box(-0.02, 0.74, 0.06, 0.1, 0.03, 0.06, 0, PL, PL, true, IN);
          K.bar([-0.02, 0.76, 0.06], [-0.07, 1.0, 0.06], 0.011, AL, inn());
          K.cyl([-0.062, 0.96, 0.06], [-0.075, 1.03, 0.06], 0.018, RED, inn({ n: 5 }));
          // the pedals on their arms (the accelerator on the right, narrow), the extinguisher on the floor by the tunnel
          for (const [dz, w] of [[-0.11, 0.03], [0, 0.03], [0.1, 0.02]]) { const z = DZ + dz;
            face([[0.6, 0.66, z - w], [0.6, 0.66, z + w], [0.63, 0.76, z + w], [0.63, 0.76, z - w]], AL, [-0.9, 0.3, 0], IN);
            K.bar([0.62, 0.72, z], [0.66, 0.9, z], 0.007, PL3, inn({ n: 3 })); }
          K.cyl([-0.02, 0.67, 0.2], [0.3, 0.67, 0.2], 0.06, RED, inn({ n: 6 }));
          K.cyl([0.3, 0.67, 0.2], [0.35, 0.67, 0.2], 0.022, PL, inn({ n: 4 }));
          // the doors' panels (inside each door, going with it): bare metal, a dark kick panel, the pull strap, the latch's lever
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.86, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.2, 0.9, z, 0.98, 0.46, MT, Object.assign({ dir }, oo));
            K.rect(0.2, 0.74, z - sd * 0.002, 0.98, 0.14, PL2, Object.assign({ dir }, oo));
            K.rect(0.1, 1.0, z - sd * 0.003, 0.3, 0.035, RED, Object.assign({ dir }, oo));
            K.box(-0.18, 0.94, z - sd * 0.015, 0.1, 0.03, 0.03, 0, AL, AL, true, oo); } }
        const cg = [];
        for (const sd of [-1, 1]) cg.push([[-0.58, 0.62, sd * 0.78], [-0.58, 1.57, sd * 0.7]], [[-0.58, 1.57, sd * 0.7], [0.3, 1.58, sd * 0.7]], [[0.3, 1.58, sd * 0.7], [0.68, 0.9, sd * 0.8]], [[-0.58, 0.7, sd * 0.78], [0.5, 0.7, sd * 0.84]]);
        cg.push([[-0.58, 1.57, -0.7], [-0.58, 1.57, 0.7]], [[0.3, 1.58, -0.7], [0.3, 1.58, 0.7]], [[-0.58, 0.7, -0.78], [-0.58, 1.57, 0.7]]);
        K.cage(cg, 0.025, [0.8, 0.81, 0.84]);
        K.engine(1.5, 0.62, 0, { l: 0.72, w: 0.6, h: 0.44 });
        K.box(2.16, 0.68, 0, 0.08, 0.38, 1.3, 0, [0.14, 0.14, 0.15], null, false, { inner: true, part: 'body' });
        // ---- the engine's bay (the inner block: drawn once the hood opens or is off). Round the block above a naturally aspirated pushrod
        //      V8, lengthwise behind the front axle: the two banks' valve covers, the exhaust's header pipes from under the heads down and
        //      back to a collector each side (low: under the garage's filter and turbo beside the block), the collectors back under the
        //      cab; the stock air box beside the block's left (the garage's in its place: mounts.filter_zraka) with its duct over the bank
        //      to the plenum, the stock battery on the floor ahead of the firewall (mounts.akumulator) with its cable to the starter's
        //      side; the radiator's two hoses, its electric fan, the coolant's header tank, the crank's pulley and the alternator, the
        //      brake fluid's reservoir on the firewall ahead of the driver, the firewall itself.
        //      Visoki: the other header pipe pairs, the distributor at the block's back with its cap and eight plug leads, the coil, the
        //      throttle's body, the fuel rails, the oil filler and the dipstick, the oil filter, the water pump's pulley and the belt's
        //      runs, the radiator's cap and overflow hose, the fan's blades, the tank's cap, the battery's terminals and earth
        //      strap, the twin master cylinders with their lines, the steering's shaft, the loom along the right apron, the bell housing and the gearbox's front under the firewall ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi, od = (d) => Object.assign({ dir: d }, IN);
          const EX = [0.36, 0.31, 0.27], VC = [0.6, 0.12, 0.1], HS = [0.07, 0.07, 0.08], RD = [0.62, 0.1, 0.08], CG = [0.5, 0.51, 0.53], ST = [0.2, 0.2, 0.22], YL = [0.9, 0.82, 0.4];
          K.rect(0.69, 0.865, 0, 1.72, 0.53, K.shade(P, 0.55), od('x'));                                                   // the firewall
          for (const sd of [-1, 1]) {
            const vc = [[0.937, 0.19], [1.02, 0.2], [0.985, 0.285], [0.925, 0.31]], sec = (x) => (sd > 0 ? vc : vc.slice().reverse()).map(([y, z]) => [x, y, sd * z]);
            K.skin([sec(1.18), sec(1.82)], VC, VC, VC, IN);                                                               // the bank's valve cover
            for (const x of hi ? [1.26, 1.42, 1.58, 1.74] : [1.26, 1.58]) K.bar([x, 0.72, sd * 0.3], [1.16, 0.645, sd * 0.38], 0.02, EX, inn(3));   // the header pipes
            K.bar([1.17, 0.645, sd * 0.38], [0.7, 0.6, sd * 0.34], 0.035, EX, inn(4));                                    // the collector, back under the cab
          }
          K.deli('filter_zraka', () => { K.box(1.2, 0.75, -0.4, 0.24, 0.1, 0.2, 0, [0.1, 0.1, 0.11], [0.16, 0.16, 0.18], false, IN);   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
            K.bar([1.2, 0.85, -0.4], [1.22, 1.04, -0.33], 0.035, HS, inn(4)); K.bar([1.22, 1.04, -0.33], [1.3, 1.045, -0.1], 0.035, HS, inn(4)); });   // its duct over the bank to the plenum
          K.deli('akumulator', () => { K.box(0.78, 0.613, 0.5, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN);
            K.bar([0.78, 0.785, 0.46], [1.15, 0.7, 0.3], 0.008, RD, inn(3));                                              // its cable to the starter's side
            if (hi) { for (const dz of [-0.04, 0.04]) K.cyl([0.78, 0.783, 0.5 + dz], [0.78, 0.803, 0.5 + dz], 0.012, dz < 0 ? RD : B, inn(4, { capA: null }));
              K.bar([0.78, 0.795, 0.54], [0.7, 0.72, 0.6], 0.008, B, inn(3)); } });                                       // the earth strap to the firewall's foot
          K.bar([2.12, 1.0, 0.25], [1.86, 0.9, 0.08], 0.025, HS, inn(4));                                                 // the radiator's upper hose to the thermostat
          K.bar([2.12, 0.72, -0.3], [1.86, 0.68, -0.2], 0.025, HS, inn(4));                                               // the lower one to the water pump
          K.discX(2.118, 0.87, 0, 0.17, 8, [0.1, 0.1, 0.11], -1, IN);                                                      // the electric fan
          K.box(1.99, 0.86, 0.5, 0.14, 0.14, 0.12, 0, [0.86, 0.87, 0.84], HS, false, IN);                                 // the coolant's header tank
          K.discX(1.864, 0.72, 0, 0.09, 6, ST, 1, IN);                                                                    // the crank's pulley
          K.cyl([1.87, 0.9, 0.24], [1.97, 0.9, 0.24], 0.055, CG, inn(4));                                                 // the alternator
          K.box(0.74, 0.98, -0.4, 0.08, 0.08, 0.1, 0, YL, [0.12, 0.12, 0.13], true, IN);                                  // the brake fluid's reservoir
          if (hi) {
            K.cyl([1.17, 0.937, 0], [1.17, 1.04, 0], 0.035, B, inn(5, { capA: null, capB: null }));                       // the distributor
            K.cyl([1.17, 1.04, 0], [1.17, 1.075, 0], 0.04, [0.42, 0.18, 0.1], inn(5, { r2: 0.022, capA: null }));         // its cap
            for (const sd of [-1, 1]) for (const x of [1.26, 1.42, 1.58, 1.74]) K.bar([1.17, 1.07, sd * 0.02], [x, 0.9, sd * 0.31], 0.007, HS, inn(3));   // the plug leads
            K.cyl([0.7, 1.0, 0.1], [0.78, 1.0, 0.1], 0.035, B, inn(5, { capA: null }));                                   // the coil on the firewall
            K.bar([0.78, 1.0, 0.1], [1.17, 1.07, 0], 0.007, HS, inn(3));                                                  // its lead to the cap
            K.cyl([1.81, 1.03, -0.1], [1.9, 1.03, -0.1], 0.045, CG, inn(6, { capA: null, capB: [0.05, 0.05, 0.055] }));   // the throttle's body at the plenum's front
            for (const sd of [-1, 1]) K.bar([1.22, 1.0, sd * 0.17], [1.78, 1.0, sd * 0.17], 0.01, CG, inn(3));            // the fuel rails
            K.cyl([1.7, 1.0, 0.24], [1.7, 1.05, 0.235], 0.022, CG, inn(5, { capA: null, capB: B }));                      // the oil filler on the right bank's cover
            K.bar([1.5, 0.9, -0.31], [1.52, 1.0, -0.36], 0.005, YL, inn(3));                                              // the dipstick
            K.cyl([1.87, 0.66, 0.2], [1.96, 0.66, 0.2], 0.04, [0.86, 0.87, 0.84], inn(5, { capA: null }));                // the oil filter
            K.discX(1.866, 0.9, 0, 0.07, 6, ST, 1, IN);                                                                   // the water pump's pulley
            K.bar([1.868, 0.79, 0.06], [1.868, 0.93, 0.21], 0.008, HS, inn(3)); K.bar([1.868, 0.97, 0.03], [1.868, 0.955, 0.24], 0.008, HS, inn(3));   // the belt's runs
            K.cyl([2.16, 1.06, 0.45], [2.16, 1.085, 0.45], 0.025, CG, inn(5, { capA: null }));                            // its cap
            K.bar([2.16, 1.07, 0.45], [2.0, 1.0, 0.5], 0.008, HS, inn(3));                                                // the overflow hose to the tank
            for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3, q = (r, da) => [2.116, 0.87 + Math.sin(a + da) * r, Math.cos(a + da) * r];
              K.face([q(0.03, 0), q(0.15, 0.25), q(0.15, -0.25)], CG, IN); }                                              // the fan's blades
            K.cyl([1.99, 1.0, 0.5], [1.99, 1.02, 0.5], 0.03, B, inn(5, { capA: null }));                                  // the tank's cap
            for (const dz of [-0.03, 0.03]) { K.cyl([0.69, 0.93, -0.4 + dz], [0.8, 0.93, -0.4 + dz], 0.016, CG, inn(4, { capA: null }));   // the twin master cylinders
              K.bar([0.8, 0.93, -0.4 + dz], [0.86, 0.64, -0.58 - dz], 0.005, CG, inn(3)); }                               // their lines down
            K.bar([0.69, 0.74, -0.5], [1.95, 0.6, -0.5], 0.012, CG, inn(3));                                              // the steering's shaft down to the rack
            K.bar([0.9, 0.95, 0.655], [2.1, 0.98, 0.655], 0.01, HS, inn(3));                                              // the loom along the right apron
            K.cyl([1.14, 0.75, 0], [0.92, 0.74, 0], 0.2, CG, inn(8, { r2: 0.13, capA: null, capB: null }));               // the bell housing
            K.cyl([0.92, 0.74, 0], [0.69, 0.72, 0], 0.13, CG, inn(6, { capA: null, capB: null }));                        // the gearbox's front, into the tunnel
          }
        }
      },
    },
  });
})();
