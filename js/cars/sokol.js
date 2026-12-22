/* Vehicle 'sokol' — SOKOL R: a 1990s twin-turbo rotary sports coupe. Signature features: 1) a low curvy coupe with a long bonnet and a
   short tail, 2) pop-up headlamps in a smooth nose with a wide mouth, 3) a ducktail spoiler moulded into the tail, 4) round tail lamps
   under a dark full-width panel, 5) a double-bubble roof. L 4.29 W 1.76 H 1.23, wheelbase 2.43, overhangs F 0.95 R 0.91 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the nose's corner slot: the black slot's own outline (the user's: the lamp fills it, no black seen round
  // it; its ring a little over the slot's edge; u out from the car's middle, v up; metres round z 0.52, y 0.338): every option takes it
  const SLOT = [[0.033, -0.052], [0.085, 0], [0.033, 0.052], [-0.033, 0.052], [-0.085, 0], [-0.033, -0.052]];
  VEHICLE_DEFS.push({
    id: 'sokol', name: 'SOKOL R', cat: 'sportni', ord: 1, drive: 'FR',
    desc: 'Japonski kupe z dvojnim turbo rotacijskim motorjem, dvižnimi žarometi in račjim repom.',
    phys: { mass: 1260, a: 1.2, b: 1.23, kI: 1.2, kw: 250, redline: 8000, idle: 1000, gears: [3.3, 2.1, 1.48, 1.12, 0.9], final: 4.11, rw: 0.31, cDrag: 0.33, len: 4.29, wid: 1.76, steerMax: 0.62,
      spinK: 0.5 },
    arc: { amax: 1.75, kv: 2, rmin: 4.3 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.1, out: 1.3, turn: 1, w: 1 },   // (the FR layer: lift-off and power rotation)
    stats: { power: 7, grip: 7, weight: 7, drift: 8 },
    price: 35000, pk: 'ta1', field: null,
    snd: { kind: 'rotary', hz: 1, turbo: 0.7, loud: 1 },
    expect: { t100: [3.27, 3.84], vmax: [231, 245], latG: [2.23, 2.33], d100: [22.9, 25.3] },
    partNames: { wing: 'ducktail', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps', plate: 'number plate',
      wiperFront: 'windscreen wiper' },
    parts: { set: 'race', ht: 1.23, y0: 0.18,
      // (as KOLIBRI's: the lamps in the nose's corner slots parts of their own, mounted on the front bumper (they go with it); a hit on
      // their corner knocks one out. The tail lamps, two a side on the dark panel, likewise out of the tail; the number plate on the rear
      // bumper, the wipers on the cowl)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 1.0, lz: -0.59, f: 0.17, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 1.0, lz: 0.59, f: 0.17, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: -0.52, f: 0.61 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: 0.52, f: 0.61 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.27, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.26, lz: -0.05, f: 0.64 },
      },
      over: {
        wing: { f: 0.72, lx: -0.95, m: 3 },
        // (where the look has them: the glass hatch up on the fastback, the bonnet with the nose's top, the doors with their glass, the hips)
        trunk: { lx: -0.62, y: 1.06 }, hood: { lx: 0.68 }, doorL: { y: 0.75 }, doorR: { y: 0.75 }, quarterL: { y: 0.66 }, quarterR: { y: 0.66 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the deck behind the glass hatch, in the ducktail's part (the
    // lip's place; the prototype's fin on the deck alone, short of the louvres on the hatch); the head lamps in the nose's corner
    // slots (every option in the slot's stadium, SLOT), in the lamps' parts; the rims
    mounts: {
      krilo: { x: -2.12, w: 0.69, part: 'wing', front: -1.83 },
      zarometi: { x: 2.147, y0: 0.338, lean: 0, zc: 0.52, yc: 0.338, s: 0.4, hosts: ['headL', 'headR'], shape: SLOT, bulge: 0, ringW: 0.005 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit round the smooth bumpers (in place of the chin under the mouth and the diffuser
      // under the rear valance; the skirts between the arches; the twin pipes on the right), the bonnet's top from the cowl to the
      // nose, between the wings' crests; the grille in the wide mouth (the intercooler's bars); the indicators in place of the stock amber
      // markers on the nose's flanks: under the lamp slots, low on the front wings ahead of the doors, on the rear bumper's face, the
      // mirror pods' noses; the rally lamps in front of the mouth's sides, on a bar before the nose's top, in the mouth, at the roof's
      // front edge, a pod over the nose
      aero: { xf: 2.147, xr: -2.147, w: 0.62, yf: 0.2, yr: 0.24, sill: [-0.8, 0.7], ws: 0.855, ys: 0.19, lipF: [2.06, 0.16, 0.18, 0.055, 1.0],
        lipR: [-2.07, 0.24, 0.16, 0.075, 1.2], exh: [0.36, 0.1] },
      hauba: { x0: 0.66, x1: 1.82, w: 0.44, cells: 3 },
      maska: { x: 2.147, y0: 0.325, lean: 0, yc: 0.325, w: 0.72, h: 0.124, part: 'bumperF' },
      zmigavci: { front: { x: 2.147, y: 0.255, z: 0.52, w: 0.1, h: 0.025, part: 'bumperF' }, side: { x: 0.75, y: 0.56, z: 0.8705, host: 'body' },
        rear: { x: -2.147, y: 0.46, z: 0.5, part: 'bumperR' }, mirror: { x: 0.5305, y: 0.93, z: 0.955, w: 0.034, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.147, 0.33, 0.24], nose: [2.12, 0.45], intake: [2.147, 0.325, 0.72, 0.124], roof: [-0.09, 0.6], pod: [2.13, 0.42, 0.66, 0.58], foot: 0.3,
        feet: 0.3, part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of each side's pair of round lamps (and the reversing lamp beside them) on the
      // dark panel, a band across it between them (in the body); the exhaust's tips between the diffuser and the rear lips, in from the
      // stock twin pipes on the right (a twin's other tip as far in on the left); no boot lid: the boot is the glass hatch, the ducktail's
      // deck behind it carries the wing (its pylons would stand through a lid there); the tow points on the faces (in front beside the
      // mouth's left end, none behind rally lamps in front of the nose; behind beside the plate); the mudflaps behind the wheels, the
      // sills' guards between the arches (short of the skirts' front ends)
      zadnje_luci: { x: -2.127, zc: 0.465, yc: 0.822, w: 0.14, h: 0.3, s: 1.2, shape: [[-0.178, -0.088], [-0.178, 0.088], [0.178, 0.088], [0.178, -0.088]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.149, y: 0.822, w: 0.28, h: 0.05, part: 'body' } },
      auspuh: { x: -2.165, y: 0.215, z: -0.285, r: 0.042, len: 0.22, part: 'body', valve: true, drum: 0.215, pipe: 0.2 },
      vlecne_kljuke: { f: [2.147, 0.33, -0.42], r: [-2.147, 0.52, -0.33], behindLamps: true },
      lovilci_blata: { x: [0.8, -1.6], z: [0.62, 0.86], y: [0.36, 0.07], sill: [-0.78, 0.68, 0.19, 0.825], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) no sunroof and no roof scoop: the double bubble's humps over the roof (they would lie under them); the
      // aerials on the roof (the rod by its right edge behind the bubble, the fins in the channel between the bubbles, the raked whip
      // on them clear of the louvres, the stub and the whip by its right edge), the louvres on the glass hatch (short of the roof's
      // edge), in the hatch's part
      antena: { x: -0.75, z: 0.58, fin: [-0.5, 0], front: [-0.12, 0.57], whip: -0.25, part: 'body' },
      zaluzije: { x0: -1.78, y0: 0.9731, x1: -0.9, y1: 1.1832, w: 0.55, part: 'trunk' },

      // (js/deli/bok.js) the mirrors (the stock pods' places), the doors (inside their shut lines, the sill to the belt; the handle; the
      // glass from the B-pillar to the A-pillar's foot, its front short of where the side glass twists out over the cowl; its frame), the
      // brakes, the wheel nuts (five: the rims' five spokes)
      ogledala: { x: 0.475, y: 0.93, z: 0.955, w: 0.11, h: 0.084, d: 0.11, z0: 0.79 },
      vrata: { x: [-0.49, 0.61], y: [0.32, 0.8], handle: [-0.36, 0.785, 0.864, 0.13, 0.024], win: [[-0.47, 0.06], [0, 0.06], [0, 0.62], [-0.05, 0.92], [-0.47, 0.92]],
        frame: [-0.5, -0.47, 0.92, 0.96] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the ducktail's deck and the bonnet (not over the glass hatch, nor the roof:
      // the bubbles); the decals on the doors and behind the rear arches, on the bonnet beside the start number (its middle: the curved
      // bonnet's facets cut the flames into many triangles; none on the roof); the sun strip across the windscreen's top (narrow, on the
      // raked glass's facets: the pane's points base first, as the left side splits its quads; the right's split the other way, the
      // strip up to 13 mm over the glass there); the calipers; the fuel cap on the right rear quarter (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.25, 0.44], x: [[-2.12, -1.86], [0.64, 2.1]] },
      nalepke: { side: [[-0.47, 0.6], [-1.96, -1.62]], y: [0.45, 0.66], hood: { x: [0.95, 1.55], z: [0.31, 0.45] } },
      soncni_pas: { x: [-0.045, 0.01], pane: [[0.62, 0.83, 0.2546], [0.62, 0.85, 0.67], [-0.05, 1.185, 0.2223], [-0.05, 1.125, 0.585]] }, zamasek: { x: -1.05, y: 0.72, z: 0.8723, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the twin-turbo rotary behind the front axle: the filter on its top's left front
      // (the cones and their ducts on over the axle, between the wheel wells' liners), the ECU on its right rear, the turbos on its front
      // right (the bigger intercooler low behind the mouth, on the bay's floor); the battery in the boot under the glass hatch, on its
      // floor; the struts and bars at the wheels (the bars' clamps on the floor)
      filter_zraka: { x: 1.13, y: 0.522, z: -0.2 }, akumulator: { x: -1.78, y: 0.276, z: -0.5 }, turbo: { x: 1.12, y: 0.508, z: 0.15, twin: [-0.05, 0.08], ic: [1.88, 0.221, 0] },
      cip: { x: 0.86, y: 0.519, z: 0.15 },
      vzmeti: { in: 0.16, top: 0.68 }, amortizerji: { in: 0.16, top: 0.68 }, stabilizatorji: { in: 0.16, floor: 0.246 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, tail to nose: the ducktail rising behind the glass hatch, the bubble
    // canopy (its glass wrapping round, black pillars and frames, two bubbles on the roof), the long bonnet sunk between the front wings'
    // crests (the pop-up lamps shut on them), the smooth round nose with its wide mouth. The standard regions split it (doors with their
    // glass, the wings and quarters with the side glass behind the doors, the bonnet with the nose's top); the ducktail is its own part
    // ('wing': the tail's top behind the glass and the lip on it), the glass hatch the 'trunk'
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small things under the bonnet, at the end of build)
      engine: [1.0, 0.62], budget: { outer: 1480, inner: 1800 }, budgetHi: { inner: 2600 },   // (its engine bay and its cabin, as KOLIBRI's: the pad with its dials, the wheel, the buckets, the doors' cards: the inner block over a car's 800; drawn only once a door hangs, a pane breaks or a part is off; outer: the car's 1480, with its underside)
      body: { len: 4.29, wid: 1.76, roofY: 1.23,
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.145, 0.75, 0.31, 0.6, 0.68, 0.925, 0.03, 'b', 0.12],     // the tail's face (its corners rounded off; the ducktail's lip on it)
          [-1.97, 0.84, 0.25, 0.69, 0.75, 0.905, 0.025, 'b', 0.12],        // the deck behind the glass
          [-1.82, 0.865, 0.24, 0.74, 0.665, 0.925, 0.035, 'gr', 0.12],     // the glass hatch's foot, the hips' tops beside it
          [-1.33, 0.88, 0.22, 0.82, 0.65, 1.07, 0.05, 'gr', 0.13],         // its middle (it bulges); the hips
          [-0.82, 0.866, 0.2, 0.85, 0.6, 1.13, 0.065, 'r', 0.13],          // the roof's back edge
          [-0.4, 0.855, 0.19, 0.845, 0.6, 1.14, 0.065, 'r', 0.13],         // the roof's top (the two bubbles over it: 1.24)
          [-0.05, 0.855, 0.19, 0.84, 0.585, 1.125, 0.06, 'gf', 0.13],      // the windscreen's top
          [0.62, 0.865, 0.19, 0.81, 0.67, 0.85, -0.02, 'b', 0.13],         // its base (the cowl)
          [1.0, 0.88, 0.2, 0.7, 0.81, 0.8, -0.03, 'b', 0.13],              // the bonnet sunk between the wings' crests (cr < 0; shallow over
          [1.4, 0.878, 0.2, 0.69, 0.805, 0.775, -0.04, 'b', 0.13],         //  the wheel, where the arch lifts the loft's middle)
          [1.62, 0.87, 0.2, 0.64, 0.785, 0.755, -0.06, 'b', 0.13],         // the crests at the lamp lids
          [1.845, 0.845, 0.19, 0.6, 0.76, 0.72, -0.06, 'b', 0.12],
          [2.0, 0.795, 0.18, 0.55, 0.71, 0.67, -0.035, 'b', 0.1],          // the nose rounds down
          [2.1, 0.715, 0.19, 0.47, 0.63, 0.59, -0.01, 'b', 0.08],
          [2.145, 0.62, 0.21, 0.41, 0.56, 0.5, 0, 'b', 0.06]],             // the nose's face: the mouth
        eye: { x: -0.5, y: 1.02 },
        door: [0.62, -0.5], bumpF: 0.3, bumpR: 0.175, bumpY: [0.62, 0.62],
        crush: { x0: -1.5, x1: 0.18, z: 0.62 },                          // (the roof and the hatch's top: the bubble canopy)
        decalX: 1.2, decalY: 0.752, decalRz: -0.087, decalS: 0.68, decalPart: 'hood' },   // (the start number on the bonnet's sunk middle: the roof's
                                                                         //  double bubble stays in sight from the chase camera)
      wheels: { style: 'std', spokes: 5, w: 0.225, wR: 0.245, rimK: 0.68, rim: [0.74, 0.75, 0.78], cap: [0.16, 0.16, 0.18], gap: 0.055 },
      // the standard regions; the ducktail (the tail's top behind the glass, and anything over it there) is the 'wing', the glass hatch the
      // trunk. The tail's shoulders under the ducktail's edges (the window band) stay with the body: the lid comes off flat, not a hood
      regions: (std) => std.filter(r => r.part !== 'wing').flatMap(r => r.part !== 'trunk' ? [r]
        : [{ part: 'wing', x: [-2.8, -1.82], bands: ['edge', 'crown'], y: [0.88, 3] }, Object.assign({}, r, { x: [-1.82, -0.82] })]),
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1], SMK = [0.1, 0.025, 0.03], SILL = K.shade(P, 0.62);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (between the arches)
        // ---- the shell: the paint; the glass (the windscreen and the side glass under it, the side windows, the quarter windows, the hatch);
        //      the sills dark under the doors ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? SILL : K.shade(P, 0.7);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          if (kind === 'gr' && k === 3 && (e === 2 || e === 6)) return G;   // (the quarter window's tail: its rear edge drawn over it)
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const D2 = L.decal;
        // the glasshouse: black frames along the belt and the roof's edge, the A-pillars, the B-pillars; the quarter windows' slanted rear edge
        D2.band([[-1.08, 0], [0.62, 0], [0.62, 0.05], [-1.08, 0.05]], B, null, 0.008);
        D2.band([[-0.86, 0.93], [-0.05, 0.93], [-0.05, 1], [-0.86, 1]], B, null, 0.008);
        D2.band([[-0.05, 0.86], [0.62, 0.86], [0.62, 1], [-0.05, 1]], B, null, 0.008);
        D2.band([[-0.57, 0], [-0.505, 0], [-0.505, 1], [-0.57, 1]], B, null, 0.01);
        D2.band([[-1.34, 0], [-1.07, 0], [-0.85, 1], [-1.34, 1]], P, null, 0.01);
        // the double bubble: two low humps over the seats, a channel between them down the middle of the roof
        for (const sd of [-1, 1]) {
          const ring = (x, lift) => [[0.05, -0.004], [0.13, lift], [0.34, lift], [0.48, lift * 0.45], [0.56, -0.004]].map(([z, dy]) => [x, L.topY(x, z) + dy, sd * z]);
          K.skin([ring(-0.07, 0.008), ring(-0.24, 0.036), ring(-0.6, 0.036), ring(-0.8, 0.01)], P, null, null, { part: 'body' });
        }
        D2.top([[-0.08, -0.06], [-0.79, -0.06], [-0.79, 0.06], [-0.08, 0.06]], K.shade(P, 0.82), 0.003);   // (the channel's floor, in the bubbles' shade)
        // the pop-up lamps, shut: each lid at the front of its wing's crest (its outer edge along the crest), a shade darker, its shut lines
        for (const sd of [-1, 1]) {
          const x0 = 1.6, x1 = 1.9, zi = 0.475, t = 0.018, zo = (x) => L.prop(x, 'wt') - 0.004, Z = (p) => p.map(([x, z]) => [x, sd * z]);
          D2.top(Z([[x0, zi], [x1, zi], [x1, zo(x1)], [x0, zo(x0)]]), K.shade(P, 0.9), 0.003);
          for (const p of [[[x0, zi], [x1, zi], [x1, zi + t], [x0, zi + t]], [[x0, zo(x0) - t], [x1, zo(x1) - t], [x1, zo(x1)], [x0, zo(x0)]],
            [[x0, zi], [x0 + t, zi], [x0 + t, zo(x0 + t)], [x0, zo(x0)]], [[x1 - t, zi], [x1, zi], [x1, zo(x1)], [x1 - t, zo(x1 - t)]]]) D2.top(Z(p), D, 0.005);
        }
        // the ducktail's lip: it kicks up off the deck and curls over the tail's face, fading into the corners (the 'wing', with the deck
        // before it; the garage's wing in its place: K.deli, mounts.krilo)
        K.part('wing', () => K.deli('krilo', () => {
          const ring = ([z, k]) => { const t = (x) => L.topY(x, z); return [[-2.02, t(-2.02) - 0.006, z], [-2.115, t(-2.115) + 0.046 * k, z], [-2.165, t(-2.145) + 0.068 * k, z], [-2.158, t(-2.145) + 0.02 * k, z], [-2.147, t(-2.145) - 0.012, z]]; };
          K.skin([[-0.67, 0.3], [-0.45, 0.85], [0, 1], [0.45, 0.85], [0.67, 0.3]].map(ring), P, P, P);
        }), { noCrush: true });
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet top: stock none)
        K.part('trunk', () => K.deli('zaluzije', () => {}));   // (the garage's louvres on the glass hatch: stock none)
        K.part('body', () => K.deli('antena', () => {}));   // (the garage's aerials on the roof: stock none)
        // the side: a pinstripe in the stripe colour over the sills from arch to arch, the side markers, the doors' shut lines and handles; the
        // glass hatch's black foot, the bonnet's shut line at the cowl
        D2.side([[XA + 0.04, 0.395], [XB - 0.04, 0.395], [XB - 0.04, 0.418], [XA + 0.04, 0.418]], K.strp, null, 0.006);
        K.deli('zmigavci', () => D2.side([[1.93, 0.43], [2.01, 0.43], [2.01, 0.46], [1.93, 0.46]], [0.95, 0.55, 0.1], null, 0.006));   // (amber in front: the
        D2.side([[-2.06, 0.5], [-1.99, 0.5], [-1.99, 0.53], [-2.06, 0.53]], [0.6, 0.06, 0.05], null, 0.006);  //  garage's in their place, mounts.zmigavci; red behind)
        for (const x of [0.62, -0.5]) D2.side([[x - 0.006, 0.3], [x + 0.006, 0.3], [x + 0.006, 0.9], [x - 0.006, 0.9]], D, null, 0.004);
        // (each across in three, split where the crown meets the top's edges, 38 % of wt out: one quad across would be a chord, under the
        //  hatch's crown, over the cowl's dip)
        const across = (x0, x1, zo, zc) => [[-zo, -zc], [-zc, zc], [zc, zo]].map(([a, b]) => [[x0, a], [x1, a], [x1, b], [x0, b]]);
        for (const p of across(-1.845, -1.8, 0.64, 0.255)) D2.top(p, B, 0.006);
        for (const p of across(0.618, 0.632, 0.66, 0.255)) D2.top(p, D, 0.004);
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.36, 0.785, sd * 0.864, 0.13, 0.024, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the garage's doors: mounts.vrata)
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek', 'soncni_pas']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, the fuel cap, the windscreen's top)
        // ---- the nose: the wide mouth (the intercooler behind it), a lamp slot at each corner (the parking lamps over the brake ducts),
        //      the chin ----
        const fx = 2.147, oval = (cz, cy, hw, hh, n) => { const pts = [], r = hh;   // (a stadium facing forward: its points counter-clockwise from the front)
          for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; pts.push([fx, cy + r * Math.sin(a), cz - (hw - r + r * Math.cos(a))]); }
          for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; pts.push([fx, cy + r * Math.sin(a), cz - (-(hw - r) + r * Math.cos(a))]); }
          return pts; };
        let chin = false;   // (the stock chin drawn: no garage kit fitted, K.deli('aero'); so the stock diffuser too, in its place in the tail)
        K.part('bumperF', () => {
          K.deli('maska', () => {   // (the garage's grille in the mouth's place: mounts.maska)
            K.face(oval(0, 0.325, 0.36, 0.062, 4), B);
            for (const y of [0.3, 0.35]) K.rect(fx + 0.002, y, 0, 0.6, 0.012, [0.22, 0.22, 0.23]);   // (the intercooler's bars in it)
          });
          for (const sd of [-1, 1]) K.face(oval(sd * 0.52, 0.338, 0.085, 0.052, 2), B);
          // the chin (up into the nose's underside) and the diffuser behind (the garage's kit in their place: mounts.aero)
          K.deli('aero', () => { K.box(2.04, 0.16, 0, 0.16, 0.045, 1.0, 0, B); chin = true; });
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's before the mouth, the nose, in the mouth, the roof: mounts.relijske_luci)
        });
        // the lamps in the slots (parts of their own, on the bumper: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(fx, 0.358, sd * 0.52, 0.03, { shape: 'rect', w: 0.13, h: 0.032, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the tail: the dark panel right across with two round lamps a side and the reversing lamps; the plate, the diffuser, the twin
        //      tail pipes (right) ----
        const tx = -2.147;
        K.face([[tx, 0.74, -0.7], [tx, 0.74, 0.7], [tx, 0.905, 0.664], [tx, 0.905, -0.664]], SMK, { part: 'body' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (each side's lamps a part of its own: the lenses, their rims, the
          K.tailLamp(tx, 0.822, sd * 0.555, 0.15, 0.15, { round: true, host: tp });                     //  reversing lamp; the garage's in their place: mounts.zadnje_luci)
          K.tailLamp(tx, 0.822, sd * 0.365, 0.13, 0.13, { round: true, host: tp });
          for (const [z, r] of [[0.555, 0.088], [0.365, 0.078]]) K.discX(tx - 0.001, 0.822, sd * z, r, 10, [0.36, 0.05, 0.05], -1, { host: tp });   // (their red rims)
          K.discX(tx - 0.002, 0.822, sd * 0.215, 0.045, 8, [0.86, 0.86, 0.84], -1, { host: tp });
        } });
        K.box(tx + 0.002, 0.405, 0, 0.006, 0.11, 0.5, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the plate: a part of its own on the bumper)
        K.part('bumperR', () => {
          K.face([[tx, 0.605, -0.745], [tx, 0.605, 0.745], [tx, 0.618, 0.745], [tx, 0.618, -0.745]], K.shade(P, 0.6));   // (the bumper's top line)
          K.face([[tx, 0.315, -0.66], [tx, 0.315, 0.66], [tx, 0.37, 0.69], [tx, 0.37, -0.69]], B);                          // (its black valance)
          if (chin) K.box(-2.07, 0.24, 0, 0.16, 0.075, 1.2, 0, B);                                    // (the diffuser, up to the valance's foot: with the chin, K.deli('aero'))
        });
        K.deli('auspuh', () => { for (const z of [0.3, 0.42]) K.exhaust(-2.165, 0.215, z, 0.042, 0.22, { part: 'body' }); });   // (just under the diffuser; the garage's: mounts.auspuh)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's tow points, mudflaps and sills' guards)
        // ---- the mirrors (the paint, on black sails at the side glass's front corners), the wipers ----
        D2.band([[0.32, 0], [0.62, 0], [0.62, 1], [0.32, 1]], B, null, 0.008);
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.part(sd < 0 ? 'mirrorL' : 'mirrorR', () => {   // (a rounded pod: its glass on its back, a black stalk to
          const z = sd * 0.955, y = 0.93, ring = (x, k) => [[0, 1], [0.7, 0.75], [1, 0], [0.7, -0.75], [0, -1], [-0.7, -0.75], [-1, 0], [-0.7, 0.75]].map(([a, b]) => [x, y + b * 0.042 * k, z + a * 0.055 * k]);
          K.skin([ring(0.53, 0.3), ring(0.49, 0.85), ring(0.42, 1)], P, P, [0.42, 0.47, 0.54]);   // the sail; the garage's in their place: mounts.ogledala)
          K.bar([0.45, 0.9, sd * 0.905], [0.47, 0.85, sd * 0.79], 0.016, B, { n: 4 });   // (down onto the sail: the side glass is at z 0.79 there)
        }); });
        for (const z of [-0.5, 0.05]) K.bar([0.6, L.topY(0.6, z) + 0.012, z], [0.5, L.topY(0.5, z + 0.5) + 0.012, z + 0.5], 0.009, B, { n: 4, part: 'wiperFront' });
        // ---- the hinges: the bonnet at the cowl, the hatch at the roof, the doors at their front edges; the ducktail at the lip (a loose one
        //      sinks at the glass's foot: no lip dropping into the tail) ----
        K.hinge('hood', [0.63, 0.83, -0.5], [0.63, 0.83, 0.5]);
        K.hinge('trunk', [-0.84, 1.2, -0.45], [-0.84, 1.2, 0.45]);
        K.hinge('doorL', [0.62, 0.35, -0.86], [0.62, 0.8, -0.86]); K.hinge('doorR', [0.62, 0.35, 0.86], [0.62, 0.8, 0.86]);
        K.hinge('wing', [-2.16, 1.0, -0.6], [-2.16, 1.0, 0.6]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never crushed (sub-range 'dno' of the body). A
        //      twin-turbo rotary behind the front axle, rear drive. From the nose: the undertray with the engine's guard plate under the
        //      intercooler, the front cross-member with the lower arms, the gearbox in the tunnel's mouth, the cabin's pan with the tunnel
        //      up its middle (the prop shaft in it), the exhaust from the turbos' down pipe along the tunnel's right with the centre
        //      silencer, over the rear axle in its raised channel (the differential, the half shafts, the lower arms), past the tank to the
        //      silencer across under the boot, before the twin tips on the right (not drawn under a garage exhaust: that one brings its own
        //      drum, mounts.auspuh). Visoki: the coils and the dampers, the anti-roll bars (not under the garage's), the steering rack and
        //      its rods, the arms' second legs, the subframe, the shafts' boots, the centre bearing, the brake and fuel lines,
        //      the heat shields, the floor's ribs, the tank's straps, the sump, the hangers ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], PLS = [0.13, 0.13, 0.14];
          const hi = K.hi, FT = K.fitted || {}, FX = K.arches[0].x, RX = K.arches[1].x, WZ = 0.605, FY = 0.205, TY = 0.385, TW = 0.11, RY = 0.43, X0 = XA + 0.01, X1 = XB - 0.01, XR = RX - K.arches[1].half, XF = FX + K.arches[0].half;   // (WZ: the wheel houses' inner walls; the floor's, the tunnel's, the axle channel's heights; TW: the tunnel's half width; the cabin's pan from X0 to X1)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, from z0 to z1, seen from below)
          const wing = (x0, y0, w0, x1, y1, w1, col) => fc([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col, [0, -1, 0]);   // (the same right across, its half width from w0 to w1)
          const wall = (x, y0, y1, w, dir) => fc([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], PAN, [dir, 0, 0]);   // (a step in the floor, across the car)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its walls flare by e up to y1; skip: an end hidden from below, left out on Normal: 1 the front, 3 the rear)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB, skip) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (!hi && i === skip) continue; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const rod = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, { n }); };   // (a line through the points)
          K.part('body', () => {
            wing(XF, 0.212, 0.8, 2.012, 0.2, 0.7, PAN2); pan(X1, 0.212, XF, 0.212, -WZ, WZ, PAN2);   // the undertray: under the nose (to the lip: open before it, up to the bumper's lamps), between the front wheels
            for (const sd of [-1, 1]) { pan(X0, FY, X1, FY, sd * TW, sd * 0.785);   // the cabin's pan, each side of the tunnel
              fc([[X0, FY, sd * TW], [X1, FY, sd * TW], [X1, TY, sd * TW], [X0, TY, sd * TW]], PAN, [0, 0, -sd]); }   // (the tunnel's walls)
            pan(X0, TY, X1, TY, -TW, TW, PAN2);   // the tunnel's roof
            wall(X0, FY, RY, WZ, -1); pan(XR, RY, X0, RY, -WZ, WZ, PAN2); wall(XR, 0.246, RY, WZ, 1);   // the channel over the rear axle
            wing(-2.12, 0.266, 0.7, XR, 0.246, 0.8, PAN);   // the boot's floor, to the bumper
            tub(FX + 0.13, 1.88, 0, 0.36, 0.158, 0.206, 0.035, ALU2, ALU, 3);   // the engine's guard plate, under the radiator and the intercooler
            tub(0.0, 0.76, 0, 0.07, 0.18, 0.31, 0.035, ALU, ALU2, 1);   // the gearbox, up into the tunnel
            rod([[0.0, 0.29, 0], [RX + 0.08, 0.3, 0]], 0.034, STL, hi ? 5 : 3);   // the prop shaft
            K.cyl([RX, 0.3, -0.12], [RX, 0.3, 0.12], 0.1, ALU2, { n: hi ? 6 : 4 });   // the differential
            tub(XR - 0.19, XR - 0.035, -0.14, 0.42, 0.168, 0.252, 0.02, PLS, [0.16, 0.16, 0.17]);   // the fuel tank under the boot's front, the exhaust past its right end
            rod([[RX, 0.32, -0.64], [RX, 0.3, 0], [RX, 0.32, 0.64]].filter((p, i) => hi || i !== 1), 0.021, STL, hi ? 5 : 3);   // the half shafts
            rod([[FX, 0.22, -0.64], [FX, 0.19, -0.42], [FX, 0.19, 0.42], [FX, 0.22, 0.64]].filter((p, i) => hi || i % 3 === 0), 0.03, STL, hi ? 4 : 3);   // the front cross-member and the lower arms
            for (const sd of [-1, 1]) rod([[RX + 0.2, 0.235, sd * 0.25], [RX, 0.265, sd * 0.64]], 0.02, STL, 3);   // the rear lower arms
            // the exhaust: from the down pipe, the centre silencer, over the axle, past the tank to the silencer (a garage one's drum)
            const en = FT.auspuh ? [-1.86, 0.215, 0.29] : [-1.85, 0.215, 0.42];
            rod([[0.66, 0.232, 0.2], [0.34, 0.19, 0.2]], 0.028, EXH, hi ? 5 : 3); K.cyl([0.34, 0.19, 0.2], [-0.24, 0.19, 0.2], 0.05, EXH, { n: hi ? 6 : 4 });
            rod([[-0.24, 0.19, 0.2], [X0 - 0.02, 0.2, 0.24], [RX, 0.392, 0.36], [XR - 0.02, 0.222, 0.44], en], 0.028, EXH, hi ? 5 : 3);
            if (!FT.auspuh) K.cyl([-1.89, 0.212, 0.1], [-1.89, 0.212, 0.56], 0.058, EXH, { n: hi ? 8 : 4 });   // the rear silencer, across before the tips
            if (hi) {
              for (const sd of [-1, 1]) {
                // the coils and the dampers between the wheel houses' walls and the tyres
                if (!FT.vzmeti) { K.cyl([FX, 0.3, sd * 0.632], [FX, 0.6, sd * 0.632], 0.024, STL, { n: 4, capA: null, capB: null }); K.cyl([RX + 0.05, 0.27, sd * 0.53], [RX + 0.05, RY, sd * 0.53], 0.045, STL, { n: 5, capA: null, capB: null }); }
                if (!FT.amortizerji) { K.cyl([FX, 0.24, sd * 0.632], [FX, 0.62, sd * 0.632], 0.016, [0.3, 0.3, 0.32], { n: 3, capB: null }); K.cyl([RX - 0.09, 0.28, sd * 0.56], [RX - 0.09, RY, sd * 0.56], 0.022, [0.3, 0.3, 0.32], { n: 3, capB: null }); }
                if (!FT.stabilizatorji) { K.bar([FX - 0.13, 0.2, sd * 0.58], [FX, 0.232, sd * 0.62], 0.01, STL, { n: 3 }); K.bar([RX - 0.18, 0.28, sd * 0.56], [RX, 0.31, sd * 0.62], 0.01, STL, { n: 3 }); }   // the anti-roll bars' arms to the wheels
                K.cyl([FX - 0.18, 0.196, sd * 0.28], [FX - 0.178, 0.2, sd * 0.38], 0.025, RUB, { n: 5, capA: null, capB: null, r2: 0.012 });   // the steering rack's boots, the track rods
                K.bar([FX - 0.178, 0.2, sd * 0.38], [FX - 0.1, 0.24, sd * 0.63], 0.009, STL, { n: 3 });
                K.bar([X1 + 0.05, 0.205, sd * 0.42], [FX, 0.232, sd * 0.63], 0.016, STL, { n: 3 });   // the front arms' rear legs
                K.bar([RX - 0.2, 0.26, sd * 0.25], [RX - 0.02, 0.3, sd * 0.63], 0.014, STL, { n: 3 });   // the rear toe links
                K.cyl([RX, 0.303, sd * 0.13], [RX, 0.307, sd * 0.22], 0.048, RUB, { n: 5, capA: null, capB: null, r2: 0.025 });   // the shafts' boots
                rod([[X0 - 0.02, 0.236, 0], [X0 - 0.02, 0.236, sd * 0.57]], 0.005, CU, 3); rod([[X0 - 0.02, 0.236, sd * 0.57], [RX, 0.35, sd * 0.63]], 0.005, RUB, 3);   // the brake lines to the rear wheels, their hoses
                rod([[X1 + 0.03, 0.206, sd * 0.57], [FX - 0.04, 0.33, sd * 0.63]], 0.005, RUB, 3);   // the hoses to the front ones
                tub(-0.7, 0.68, sd * 0.52, 0.018, FY - 0.012, FY, 0.012, PAN2);   // the floor's pressed rib
              }
              if (!FT.stabilizatorji) { K.bar([FX - 0.13, 0.2, -0.58], [FX - 0.13, 0.2, 0.58], 0.011, STL, { n: 3 }); K.bar([RX - 0.18, 0.28, -0.56], [RX - 0.18, 0.28, 0.56], 0.011, STL, { n: 3 }); }   // the anti-roll bars
              K.cyl([FX - 0.18, 0.196, -0.28], [FX - 0.18, 0.196, 0.28], 0.018, ALU2, { n: 5, capA: null, capB: null });   // the steering rack
              tub(X1 + 0.05, FX - 0.24, 0, 0.13, 0.172, 0.212, 0.02, ALU2, ALU);   // the rotary's shallow sump, its drain plug
              K.cyl([X1 + 0.08, 0.164, 0.06], [X1 + 0.08, 0.173, 0.06], 0.014, STL, { n: 4, capB: null });
              for (const x of [RX + 0.22, RX - 0.22]) tub(x - 0.028, x + 0.028, 0, 0.46, 0.212, 0.246, 0.01, STL);   // the rear subframe's two cross tubes
              for (const sd of [-1, 1]) rod([[RX + 0.22, 0.236, sd * 0.44], [RX - 0.22, 0.236, sd * 0.44]], 0.022, STL, 4);   // (its side tubes)
              K.bar([RX + 0.27, 0.3, 0], [RX + 0.08, 0.3, 0], 0.046, ALU2, { n: 5, r2: 0.07 });   // the differential's nose
              K.box(0.12, 0.17, 0, 0.06, 0.02, 0.36, 0, STL); K.box(-0.44, 0.255, 0, 0.06, 0.075, 0.21, 0, STL);   // the gearbox's cross-member, the prop shaft's centre bearing
              for (const x of [0.2, -0.1, -0.7]) K.bar([x, 0.2, 0.2 + (x < -0.5 ? 0.03 : 0)], [x, FY, 0.28], 0.009, RUB, { n: 3 });   // the exhaust's hangers under the floor
              pan(-0.3, FY - 0.003, 0.4, FY - 0.003, 0.125, 0.29, ALU); pan(-2.0, 0.258, XR - 0.19, 0.247, 0.08, 0.6, ALU);   // the heat shields over the silencers
              rod([[X0 - 0.02, 0.236, -0.2], [X0, 0.2, -0.2], [X1 + 0.03, 0.2, -0.2]], 0.005, CU, 3);   // the brake line along the floor
              rod([[XR - 0.06, 0.24, -0.3], [XR + 0.03, 0.41, -0.26], [X0 - 0.03, 0.41, -0.24], [X0 - 0.01, 0.199, -0.23], [X1 + 0.03, 0.199, -0.23]], 0.006, PLS, 3);   // the fuel line from the tank over the axle to the engine
              for (const z of [-0.42, 0.12]) pan(XR - 0.19, 0.165, XR - 0.035, 0.165, z - 0.014, z + 0.014, STL);   // the tank's straps
            }
            if (!FT.auspuh) fc([[-1.89, 0.21, 0.565], [-1.89, 0.26, 0.565], [-1.89, 0.26, 0.6], [-1.89, 0.21, 0.6]], RUB, [1, 0, 0]);   // the rear silencer's hanger up to the boot's floor
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a door hangs, a pane breaks or a part is off; in the body's buffer, no draw call of its
        //      own): the carpet with the toe board, the high tunnel with its lever, handbrake and lid, the shelf behind the seats; the
        //      dashboard's pad with five round dials under a cowl (the big rev counter in the middle), the vents, the glovebox, the centre
        //      stack down to the tunnel (two vents, the radio, three heater dials); the wheel on its column with the stalks, the pedals;
        //      two leather buckets (no higher than the old seats' backs, no inner mirror: the roof's room to cave in, crash.test.mjs); the
        //      doors' cards on the doors. The engine bay has its own block below. The
        //      dashboard's block is in the outer shell (the opaque glass hides it from outside): from the seat its top runs up to the
        //      cowl, under the windscreen (no road under the bonnet); in the lining's colour, so it is matte like the inside (the paint's
        //      gloss would show the sky in it: a pale band) ----
        K.box(0.38, 0.6, 0, 0.44, 0.23, 1.5, 0, K.lining, null, false, { part: 'body' });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.25, 0.25, 0.26], LTH = [0.52, 0.37, 0.23], LTH2 = [0.4, 0.28, 0.17];
          const CARP = [0.09, 0.09, 0.1], BLK = [0.04, 0.04, 0.045], WH = [0.92, 0.92, 0.9], RED = [0.85, 0.12, 0.08], ALU = [0.55, 0.56, 0.58], UP = [0, 1, 0], BK = [-1, 0, 0];
          const inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.36;
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || IN); };
          // the carpet, the toe board under the dashboard, the bulkhead and the shelf behind the seats (under the glass hatch); the tunnel
          face([[-0.9, 0.212, 0.76], [0.62, 0.212, 0.76], [0.62, 0.212, -0.76], [-0.9, 0.212, -0.76]], CARP, UP);
          face([[0.48, 0.212, -0.76], [0.48, 0.212, 0.76], [0.62, 0.5, 0.76], [0.62, 0.5, -0.76]], CARP, [-1, 0.4, 0]);
          face([[-0.93, 0.212, -0.7], [-0.93, 0.212, 0.7], [-0.97, 0.52, 0.7], [-0.97, 0.52, -0.7]], CARP, [1, 0.1, 0]);
          face([[-0.97, 0.52, 0.7], [-0.97, 0.52, -0.7], [-1.5, 0.52, -0.6], [-1.5, 0.52, 0.6]], CARP, UP);
          K.box(-0.14, 0.212, 0, 1.48, 0.193, 0.22, 0, CARP, PL2, true, IN);
          // the dashboard's pad (rolled top and knee edge) before the block, the dials' cowl
          const prof = (z) => [[0.2, 0.85], [0.135, 0.845], [0.1, 0.815], [0.1, 0.67], [0.135, 0.6], [0.2, 0.57]].map(([x, y]) => [x, y, z]);
          K.skin([-0.76, -0.14, 0.14, 0.76].map(prof), (k, e) => e === 2 ? PL2 : PL, PL, PL, IN);
          K.box(0.125, 0.845, DZ, 0.15, 0.03, 0.48, 0, PL, PL, true, IN);
          // the dials: a ring, the black face, the white marks (the rev counter's last one red), the red needle
          const GX = 0.097, dial = (y, z, r, n, nt, na, red) => { const p = (a, k, t) => [GX - 0.004, y + Math.sin(a) * r * k + Math.cos(a) * t, z + Math.cos(a) * r * k - Math.sin(a) * t];
            K.discX(GX, y, z, r + 0.007, n, ALU, -1, IN); K.discX(GX - 0.002, y, z, r, n, BLK, -1, IN);
            for (let i = 0; i < nt; i++) { const a = Math.PI * (1.25 - i * 1.5 / (nt - 1)); face([p(a, 0.7, -0.003), p(a, 0.7, 0.003), p(a, 0.95, 0.003), p(a, 0.95, -0.003)], red && i === nt - 1 ? RED : WH, BK); }
            face([p(na, 0, -0.004), p(na, 0, 0.004), [GX - 0.005, y + Math.sin(na) * r * 0.85, z + Math.cos(na) * r * 0.85]], RED, BK); };
          dial(0.757, DZ, 0.05, 10, 7, Math.PI * 0.95, true); dial(0.757, DZ - 0.105, 0.038, 10, 5, Math.PI * 0.3); dial(0.757, DZ + 0.105, 0.038, 10, 5, Math.PI * 1.05);
          dial(0.75, DZ - 0.186, 0.026, 8, 0, Math.PI * 0.6); dial(0.75, DZ + 0.186, 0.026, 8, 0, Math.PI * 0.4);
          // the round vents at the pad's ends, the glovebox's lid with its catch
          for (const z of [-0.69, 0.69]) { K.discX(GX, 0.765, z, 0.038, 8, PL3, -1, IN); K.discX(GX - 0.002, 0.765, z, 0.028, 8, BLK, -1, IN); }
          K.rect(GX, 0.735, 0.4, 0.4, 0.11, PL, Object.assign({ dir: '-x' }, IN)); K.rect(GX - 0.002, 0.772, 0.4, 0.07, 0.014, PL3, Object.assign({ dir: '-x' }, IN));
          // the centre stack, leaning from the pad down to the tunnel: two round vents, the radio with its display, three heater dials, a tray
          { const SX = -0.04, SY = 0.405, SDX = 0.14, SDY = 0.395, SL = Math.hypot(SDX, SDY), sn = [-SDY / SL, SDX / SL, 0];
            const sp = (s, z, e) => [SX + SDX * s + sn[0] * (e || 0.003), SY + SDY * s + sn[1] * (e || 0.003), z];
            const disc = (s, z, r, n, col, e) => { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push(sp(s + Math.sin(a) * r / SL, z + Math.cos(a) * r, e)); } face(pts, col, sn); };
            const quad = (s0, s1, z0, z1, col, e) => face([sp(s0, z0, e), sp(s0, z1, e), sp(s1, z1, e), sp(s1, z0, e)], col, sn);
            K.skin([-0.14, 0.14].map(z => [[0.2, 0.8, z], [0.1, 0.8, z], [SX, SY, z], [0.2, SY, z]]), PL2, PL, PL, IN);
            for (const z of [-0.068, 0.068]) { disc(0.88, z, 0.04, 8, PL3); disc(0.88, z, 0.03, 6, BLK, 0.005); }
            quad(0.56, 0.74, -0.1, 0.1, BLK); quad(0.63, 0.71, -0.05, 0.05, [0.2, 0.7, 0.5], 0.005);
            for (const z of [-0.078, 0.078]) disc(0.65, z, 0.013, 5, PL3, 0.005);
            for (const z of [-0.075, 0, 0.075]) { disc(0.42, z, 0.026, 6, PL3); quad(0.43, 0.475, z - 0.003, z + 0.003, WH, 0.005); }
            quad(0.1, 0.3, -0.09, 0.09, PL); }
          // the wheel: its rim, three spokes, the boss, the column into the pad, the two stalks
          { const C = [-0.02, 0.72, DZ], ax = [0.93, -0.37], R = 0.165, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capA: PL3 }));
            K.cyl(at(0, 0, 0.02), at(0, 0, 0.16), 0.03, PL, inn({ n: 6 }));
            for (const s of [-1, 1]) K.bar(at(0, 0, 0.09), at(0, s * 0.13, 0.075), 0.008, PL2, inn({ n: 3 })); }
          // the pedals (the throttle the narrow one by the tunnel) and the rest for the left foot
          for (const [dz, w] of [[-0.24, 0.035], [-0.11, 0.03], [0, 0.03], [0.1, 0.02]]) face([[0.5, 0.27, DZ + dz - w], [0.5, 0.27, DZ + dz + w], [0.525, 0.36, DZ + dz + w], [0.525, 0.36, DZ + dz - w]], dz < -0.2 ? PL3 : ALU, [-0.9, 0.3, 0]);
          // the seats: the cushion with its bolsters, the back with its wings, the head restraint; the belt
          for (const sd of [-1, 1]) { const z = sd * 0.36;
            K.box(-0.5, 0.215, z, 0.5, 0.115, 0.42, 0, LTH2, LTH, true, IN);
            for (const s2 of [-1, 1]) K.box(-0.5, 0.3, z + s2 * 0.215, 0.48, 0.075, 0.07, 0, LTH2, LTH2, true, IN);
            K.plate([[-0.72, 0.34, z - 0.19], [-0.72, 0.34, z + 0.19], [-0.86, 0.8, z + 0.17], [-0.86, 0.8, z - 0.17]], 0.09, LTH, IN);
            for (const s2 of [-1, 1]) K.plate([[-0.69, 0.38, z + s2 * 0.21], [-0.77, 0.4, z + s2 * 0.21], [-0.88, 0.74, z + s2 * 0.195], [-0.8, 0.74, z + s2 * 0.195]], 0.06, LTH2, IN);
            K.plate([[-0.855, 0.76, z - 0.12], [-0.855, 0.76, z + 0.12], [-0.88, 0.88, z + 0.105], [-0.88, 0.88, z - 0.105]], 0.08, LTH2, IN);
            K.bar([-0.86, 0.84, z + sd * 0.19], [-0.45, 0.36, z - sd * 0.17], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // on the tunnel: the lever in its gaiter, the handbrake, the lid between the seats
          K.cyl([-0.2, 0.405, 0], [-0.2, 0.455, 0], 0.05, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([-0.2, 0.44, 0], [-0.225, 0.56, 0], 0.008, ALU, inn());
          K.box(-0.227, 0.555, 0, 0.042, 0.042, 0.042, 0, BLK, PL3, true, IN);
          K.bar([-0.36, 0.415, 0.03], [-0.6, 0.5, 0.03], 0.014, PL3, inn());
          K.box(-0.75, 0.405, 0, 0.22, 0.04, 0.2, 0, PL, LTH2, true, IN);
          // the doors' cards (on the doors): the panel, its leather inset, the armrest, the catch, the speaker, the pull
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.795, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.06, 0.57, z, 1.04, 0.44, PL, Object.assign({ dir }, oo));
            K.rect(0.0, 0.66, z - sd * 0.002, 0.8, 0.13, LTH, Object.assign({ dir }, oo));
            K.box(-0.05, 0.52, z - sd * 0.035, 0.55, 0.05, 0.07, 0, PL2, PL2, true, oo);
            K.rect(0.4, 0.73, z - sd * 0.003, 0.09, 0.03, ALU, Object.assign({ dir }, oo));
            K.rect(0.42, 0.43, z - sd * 0.003, 0.15, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.3, 0.66, z - sd * 0.004], [-0.24, 0.57, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        // ---- under the bonnet (docs/deli.md; seen once it opens, hangs or is off): SOKOL's own engine, the short twin rotor along the car
        //      low behind the front axle: three iron plates with the two rotor housings between them, the front cover with its pulleys, the
        //      intake's plenum on top with its runners down the left, the exhaust manifold with the pair of small turbos on the right, the
        //      pipe forward to the intercooler in the nose, the radiator with its fan and hoses behind it; the gearbox into the tunnel, the
        //      bulkhead with the brake servo, the strut towers, the rails, the bottles. The battery lies in the boot. The garage's hidden
        //      parts take the places of the stock ones (K.deli); on High the small things too (look.hi: the last block) ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n: n < 5 ? n : n > 6 ? 6 : n - 1 }, x || {}, o), od = (dir) => Object.assign({ dir }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], IR = [0.27, 0.28, 0.3], HO = [0.1, 0.1, 0.11], HO2 = [0.17, 0.17, 0.18], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], ST = [0.15, 0.15, 0.16];
          const pipe = (pts, r, c, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, c, ob(n || 5)); };
          // the bulkhead with the servo and the brake fluid; the gearbox's bell, down into the tunnel
          K.rect(0.635, 0.5, 0, 1.3, 0.54, K.shade(P, 0.6), od('x'));
          K.cyl([0.64, 0.62, -0.36], [0.72, 0.62, -0.36], 0.095, HO2, ob(8, { capB: HO }));
          K.box(0.79, 0.655, -0.36, 0.09, 0.05, 0.055, 0, TK, HO, true, o);
          K.cyl([0.81, 0.375, 0], [0.63, 0.32, 0], 0.15, AL2, ob(8, { r2: 0.095 }));
          // the twin rotor: the irons (rear, middle, front), the housings between them, the front cover, the eccentric shaft's pulley
          for (const [x, l] of [[0.825, 0.05], [0.955, 0.05], [1.085, 0.05]]) K.box(x, 0.26, 0, l, 0.259, 0.36, 0, IR, AL2, true, o);
          for (const x of [0.89, 1.02]) K.cyl([x - 0.04, 0.39, 0], [x + 0.04, 0.39, 0], 0.158, AL, ob(8));
          K.box(1.15, 0.28, 0, 0.08, 0.239, 0.3, 0, AL2, AL, true, o);
          K.cyl([1.19, 0.35, 0], [1.22, 0.35, 0], 0.072, HO, ob(8, { capB: IR }));
          // the intake: the plenum across the top, its two runners down the left side, the throttle, the pipe from the intercooler
          K.box(0.89, 0.555, -0.045, 0.19, 0.085, 0.15, 0, AL, AL, false, o);
          for (const x of [0.845, 0.935]) pipe([[x, 0.6, -0.11], [x, 0.51, -0.235], [x, 0.4, -0.175]], 0.026, AL2);
          K.cyl([0.985, 0.6, -0.03], [1.05, 0.6, -0.03], 0.036, AL2, ob(6));
          pipe([[1.05, 0.6, -0.03], [1.62, 0.6, -0.11], [1.96, 0.41, -0.27]], 0.031, HO);
          // the exhaust: the manifold on the right, the downpipe back under the floor
          K.box(0.955, 0.33, 0.215, 0.26, 0.08, 0.075, 0, EX, EX, true, o);
          pipe([[0.83, 0.42, 0.29], [0.72, 0.32, 0.25], [0.64, 0.235, 0.2]], 0.034, EX);
          // the pair of small turbos one behind the other (the hot half by the manifold, the cold half ahead of it), their pipe forward
          K.deli('turbo', () => {
            for (const x of [0.875, 1.045]) { K.cyl([x - 0.045, 0.42, 0.3], [x + 0.012, 0.42, 0.3], 0.052, EX, ob(6, { capA: EX }));
              K.cyl([x + 0.02, 0.42, 0.3], [x + 0.07, 0.42, 0.3], 0.062, AL, ob(8, { capA: AL2, capB: HO })); }
            pipe([[1.075, 0.37, 0.32], [1.6, 0.34, 0.39], [1.95, 0.34, 0.33]], 0.026, AL2); });
          // the air box on its mount, its snout forward, the duct across to the turbos
          K.deli('filter_zraka', () => { K.box(1.13, 0.522, -0.2, 0.22, 0.1, 0.15, 0, HO2, HO, true, o);
            pipe([[1.2, 0.56, -0.13], [1.24, 0.53, 0.16], [1.11, 0.42, 0.3]], 0.028, HO); });
          K.deli('akumulator', () => K.box(-1.78, 0.276, -0.5, 0.2, 0.17, 0.14, 0, HO, HO2, true, o));   // (in the boot: the weight off the nose)
          // the nose: the radiator leaning on its panel, its fan, the hoses to the pump and back; the intercooler behind the mouth
          K.box(1.73, 0.22, 0, 0.045, 0.36, 0.72, 0, [0.3, 0.31, 0.33], HO, true, o);
          K.rect(1.7, 0.4, 0, 0.62, 0.32, HO2, od('-x'));
          K.discX(1.694, 0.4, 0.15, 0.135, 8, HO, -1, o);
          pipe([[1.71, 0.53, 0.24], [1.45, 0.51, 0.1], [1.18, 0.485, -0.02]], 0.02, HO);
          pipe([[1.71, 0.27, -0.27], [1.4, 0.29, -0.2], [1.14, 0.34, -0.14]], 0.02, HO);
          K.box(1.98, 0.22, 0, 0.06, 0.2, 0.8, 0, AL2, AL, true, o);
          // the shell round it: the rails, the crash bar on their ends, the support panel's top, the aprons, the strut towers, the bottles
          for (const sd of [-1, 1]) { K.box(1.34, 0.215, sd * 0.45, 1.38, 0.085, 0.075, 0, K.shade(P, 0.55), K.shade(P, 0.7), true, o);
            K.rect(1.75, 0.42, sd * 0.64, 0.4, 0.36, K.shade(P, 0.6), od(sd < 0 ? 'z' : '-z'));
            K.box(1.2, 0.44, sd * 0.6, 0.15, 0.24, 0.11, 0, K.shade(P, 0.6), K.shade(P, 0.8), true, o); }
          K.box(2.055, 0.23, 0, 0.045, 0.1, 1.06, 0, ST, null, true, o);
          K.rect(1.77, 0.6, 0, 0.07, 1.26, K.shade(P, 0.75), od('y'));
          K.box(1.6, 0.3, -0.55, 0.12, 0.2, 0.11, 0, TK, [0.15, 0.3, 0.62], true, o);
          K.box(1.6, 0.3, 0.55, 0.12, 0.17, 0.11, 0, TK, HO, true, o);
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: mounts)
          // High: the small things on it all
          if (K.hi) { const RD = [0.7, 0.12, 0.1], YE = [0.86, 0.7, 0.12], th = (pts, c, r) => pipe(pts, r || 0.006, c || HO, 3);
            // the coils on the left rail with their four leads to the plugs (two to a rotor), the bolts round the front cover, the oil's filler, the dipstick
            K.box(0.95, 0.3, -0.45, 0.2, 0.055, 0.06, 0, HO2, HO, false, o);
            for (const x of [0.89, 1.02]) for (const y of [0.34, 0.41]) th([[x + (y > 0.4 ? 0.03 : -0.03), 0.345, -0.43], [x, y + 0.03, -0.29], [x, y, -0.15]], y > 0.4 ? RD : [0.12, 0.2, 0.5]);
            for (const [y, z] of [[0.3, -0.13], [0.3, 0.13], [0.49, 0.13], [0.42, -0.135]]) K.discX(1.194, y, z, 0.011, 5, IR, 1, o);
            K.cyl([1.15, 0.515, 0.05], [1.15, 0.555, 0.05], 0.022, HO, ob(6, { capB: YE }));
            th([[0.955, 0.51, 0.06], [0.955, 0.64, 0.075]], AL); K.box(0.955, 0.635, 0.075, 0.012, 0.022, 0.03, 0, YE, YE, false, o);
            // the filter's snout and its lid's clips, the water pump's pulley, the alternator with its pulley, the belt round the three pulleys, the oil filter
            K.deli('filter_zraka', () => { pipe([[1.24, 0.57, -0.2], [1.42, 0.55, -0.26]], 0.034, HO);
              for (const x of [1.07, 1.19]) K.box(x, 0.585, -0.278, 0.02, 0.03, 0.008, 0, AL, AL, false, o); });
            K.cyl([1.19, 0.465, -0.07], [1.22, 0.465, -0.07], 0.042, HO, ob(6, { capB: AL }));
            K.cyl([1.09, 0.44, -0.235], [1.19, 0.44, -0.235], 0.05, AL, ob(8, { capA: IR, capB: AL2 }));
            K.cyl([1.19, 0.44, -0.235], [1.22, 0.44, -0.235], 0.026, HO, ob(6, { capB: AL }));
            th([[1.208, 0.422, 0.012], [1.208, 0.507, -0.07], [1.208, 0.466, -0.235], [1.208, 0.414, -0.235], [1.208, 0.278, -0.01]], HO, 0.008);
            K.cyl([1.06, 0.3, -0.18], [1.06, 0.3, -0.26], 0.038, [0.12, 0.2, 0.5], ob(8, { capB: [0.12, 0.2, 0.5] }));
            // the plenum's ribs, the clamps on the pipes, the vacuum's lines with their valves
            for (const x of [0.835, 0.89, 0.945]) K.rect(x, 0.6425, -0.045, 0.012, 0.13, AL2, od('y'));
            for (const [x, y, z, r] of [[1.075, 0.6, -0.03, 0.034], [1.33, 0.587, -0.022, 0.034]]) K.cyl([x, y, z], [x + 0.014, y, z], r, AL, ob(6));
            for (const z of [-0.1, -0.05, 0]) th([[0.81, 0.62, z], [0.74, 0.6, z + 0.03], [0.65, 0.64, z + 0.06]]);
            for (const x of [0.86, 1.03]) { K.cyl([x + 0.015, 0.475, 0.335], [x + 0.055, 0.475, 0.335], 0.022, YE, ob(6, { capA: YE, capB: YE })); th([[x + 0.035, 0.49, 0.33], [x - 0.02, 0.56, 0.2], [0.93, 0.6, 0.02]]); }
            // the brakes' master cylinder and its lines, the wipers' motor, the fuse box, the loom along the bulkhead
            K.cyl([0.72, 0.62, -0.36], [0.86, 0.62, -0.36], 0.024, AL2, ob(6, { capB: IR }));
            th([[0.84, 0.6, -0.36], [0.8, 0.45, -0.42], [0.8, 0.3, -0.46]], AL, 0.005); K.cyl([0.79, 0.704, -0.36], [0.79, 0.717, -0.36], 0.02, HO, ob(6, { capB: HO2 }));
            K.cyl([0.64, 0.66, 0.2], [0.71, 0.66, 0.2], 0.036, IR, ob(6, { capB: AL2 }));
            K.box(0.675, 0.52, 0.45, 0.075, 0.13, 0.2, 0, HO2, HO, false, o);
            th([[0.71, 0.55, 0.54], [1.12, 0.55, 0.56], [1.5, 0.45, 0.6], [1.7, 0.5, 0.62]], HO, 0.01);
            // the towers' tops with their nuts, a brace from each to the bulkhead
            for (const sd of [-1, 1]) { K.cyl([1.2, 0.68, sd * 0.6], [1.2, 0.69, sd * 0.6], 0.046, AL2, ob(6, { capB: IR }));
              K.bar([1.18, 0.7, sd * 0.585], [0.645, 0.745, sd * 0.24], 0.011, AL, ob(4));
              // the oil coolers in the nose's corners, the bottles' caps
              K.box(1.94, 0.24, sd * 0.56, 0.04, 0.15, 0.15, 0, AL2, AL, false, o);
              K.cyl([1.6, sd < 0 ? 0.5 : 0.47, sd * 0.55], [1.6, sd < 0 ? 0.52 : 0.49, sd * 0.55], 0.024, HO, ob(6, { capB: sd < 0 ? [0.12, 0.3, 0.7] : HO2 })); }
            // the radiator: its cap, the second fan, the fans' blades, both cores' fins; the horns
            K.cyl([1.73, 0.58, 0.28], [1.73, 0.597, 0.28], 0.026, AL, ob(6, { capB: AL2 }));
            K.discX(1.694, 0.4, -0.15, 0.135, 8, HO, -1, o); for (const z of [-0.15, 0.15]) K.discX(1.69, 0.4, z, 0.045, 6, AL2, -1, o);
            for (const y of [0.27, 0.32, 0.37]) K.rect(2.0115, y, 0, 0.74, 0.012, HO, od('x'));
            for (const z of [-0.15, 0.15]) for (const a of [0.5, 2.07]) { const c = Math.cos(a) * 0.12, q = Math.sin(a) * 0.12; K.bar([1.688, 0.4 - c, z - q], [1.688, 0.4 + c, z + q], 0.005, IR, ob(3)); }
            for (const y of [0.29, 0.37, 0.45, 0.53]) K.rect(1.7535, y, 0, 0.68, 0.012, HO, od('x'));
            for (const z of [-0.36, 0.36]) K.cyl([1.86, 0.46, z], [1.9, 0.46, z], 0.02, RD, ob(6, { r2: 0.042, capB: HO }));
            // the battery's poles with their leads
            K.deli('akumulator', () => { for (const [z, c] of [[-0.54, RD], [-0.46, HO]]) K.cyl([-1.73, 0.446, z], [-1.73, 0.462, z], 0.012, c, ob(5, { capB: c })); }); } }
      },
    },
  });
})();
