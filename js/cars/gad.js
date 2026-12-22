/* Vehicle 'gad' — GAD 7L: a 1960s V8 roadster. Signature features: 1) bulging flared wheel arches front and rear, 2) side exhaust pipes
   along the sills, 3) a roll bar behind the seats, 4) an oval mouth with a bar across it, 5) twin racing stripes over the bonnet and the
   tail. L 3.96 W 1.73 H 1.22, wheelbase 2.29, overhangs F 0.78 R 0.89 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the round lamp in each hump's end (its lens and the chrome ring round it; u out from the car's
  // middle, v up; metres round z 0.54, y 0.645): every option takes this outline
  const ROUND = Array.from({ length: 12 }, (_, i) => [0.095 * Math.cos(i * Math.PI / 6), 0.095 * Math.sin(i * Math.PI / 6)]);
  VEHICLE_DEFS.push({
    id: 'gad', name: 'GAD 7L', cat: 'klasika', ord: 2, drive: 'FR',
    desc: 'Ameriški roadster iz 60-ih z velikim V8, stranskimi izpuhi in razširjenimi blatniki.',
    phys: { mass: 1100, a: 1.2, b: 1.09, kI: 1.12, kw: 300, redline: 6500, idle: 750, gears: [2.5, 1.75, 1.3, 1], final: 3.31, rw: 0.33, cDrag: 0.5, len: 3.96, wid: 1.73, steerMax: 0.62,
      tracK: 0.95, brakeK: 0.9, spinK: 1, aiGap: 7.5, aiPass: 4 },   // (aiGap / aiPass: its AI follows further back and passes wider: fewer pile-ups on the Nordschleife, tests/fleet.test.js 8b)
    arc: { amax: 1.58, kv: 1.9, rmin: 4.4 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.16, pwr: 0.14, out: 1.4, turn: 1.02, w: 0.97, tv: 1.1 },   // (the FR layer: lift-off and power rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 8, grip: 4, weight: 8, drift: 10 },
    price: 55000, pk: 'ppo', field: ['gad'],
    snd: { kind: 'v8', hz: 0.9, loud: 1.2 },
    expect: { t100: [3.5, 4.11], vmax: [224, 238], latG: [2.02, 2.12], d100: [24.8, 27.4] },
    partNames: { pipeL: 'left side pipe', pipeR: 'right side pipe', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps',
      plate: 'number plate', wiperFront: 'windscreen wipers' },
    parts: { set: 'open', ht: 1.22, y0: 0.18,
      extra: {
        pipeL: { z: 2, th: 0.6, m: 3, r: 0.35, h: 0.1, lx: 0.05, lz: -0.94, f: 0.06 },   // (the pipes as the look has them: along the sills, x -0.56..0.72)
        pipeR: { z: 3, th: 0.6, m: 3, r: 0.35, h: 0.1, lx: 0.05, lz: 0.94, f: 0.06 },
        // (as KOLIBRI's: the round lamps in the humps' ends parts of their own, mounted on the fenders (they go with them); a hit on their
        // corner knocks one out. The round tail lamps, two a side, likewise; the number plate on the tail, the wipers at the windscreen's foot)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.95, lz: -0.62, f: 0.45, on: 'fenderL' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.95, lz: 0.62, f: 0.45, on: 'fenderR' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.48, f: 0.37 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.48, f: 0.37 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.31 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.13, lz: -0.09, f: 0.65 },
      },
      // (where the look has them: the mirrors on the windscreen's posts, the boot lid between the hips)
      over: { mirrorL: { lx: 0.075, lz: -0.77, y: 0.99 }, mirrorR: { lx: 0.075, lz: 0.77, y: 0.99 }, trunk: { lx: -0.82 }, fenderL: { h: 0.14 }, fenderR: { h: 0.14 } },   // (the fenders with the humps lie as thick as they are)
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's rear edge, in the boot lid (it opens and goes with
    // it); the head lamps in the place of the round lamps in the humps' ends (every option in their outline, ROUND), in the lamps' parts
    // (the dark socket with them); the rims. 34 of the 38 (docs/deli.md, Klasika): no sunroof, roof scoop or louvres (an open car without
    // a rear window), no exhaust (its pipes along the sills are its own, none at the tail)
    mounts: {
      krilo: { x: -1.83, w: 0.6, part: 'trunk' },
      zarometi: { x: 1.883, y0: 0.645, lean: 0, zc: 0.54, yc: 0.645, s: 0.35, hosts: ['headL', 'headR'], socket: 'host', shape: ROUND, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit without skirts (the side pipes along the sills: no sill), its flares on the humps;
      // the bonnet between the windscreen and the nose's drop; the grille in the oval mouth (the bar across it its stock); the indicators
      // on the humps' ends under the lamps (in the fenders), the repeaters ahead of the doors, the rear ones under the bumperettes, the
      // mirrors' fronts; the extra lamps in front of the mouth (the four's bar in the nose's face, its feet short: clear of the kit's
      // canards), the roof bar on the windscreen's header
      aero: { xf: 1.98, xr: -1.98, w: 0.47, yf: 0.255, yr: 0.25, ws: 0.835 },
      hauba: { x0: 0.32, x1: 1.6, w: 0.6, rel: true },
      maska: { x: 1.983, y0: 0.415, lean: 0, yc: 0.415, w: 0.5, h: 0.17 },
      zmigavci: { front: { x: 1.876, y: 0.5, z: 0.625, w: 0.06, h: 0.035, parts: ['fenderL', 'fenderR'] }, side: { x: 0.5, y: 0.6, z: 0.824, host: 'body' },
        rear: { x: -1.981, y: 0.32, z: 0.42, part: 'bumperR' }, mirror: { x: 0.1605, y: 0.985, z: 0.675, w: 0.06, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.98, 0.4, 0.33], nose: [1.925, 0.45], intake: [1.983, 0.36, 0.74, 0.1], roof: [0.025, 0.5, 1.226], pod: [1.98, 0.29, 0.54, 0.45], foot: 0.33, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room where the two round lamps a side are (wide: the design's top out to the corner, as
      // RAKETA's), the band across the tail over the plate; the boot lid between the hips; the tow points beside the mouth (high: a strap
      // hangs on the bumper's face, over a lip; none behind rally lamps) and over the tail's foot (between a diffuser's fins); the flaps
      // behind the wheels (no sills' guards: the pipes)
      zadnje_luci: { x: -1.964, zc: 0.415, yc: 0.56, w: 0.14, h: 0.3, s: 0.75, shape: [[-0.107, 0.045], [-0.107, -0.045], [0.107, -0.045], [0.107, 0.045]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.982, y: 0.58, w: 0.29, h: 0.03, part: 'body' } },
      prtljaznik: { x: [-1.88, -1.13], w: 0.55, part: 'trunk' },
      vlecne_kljuke: { f: [1.98, 0.42, 0.44], r: [-1.98, 0.3, 0.2], behindLamps: true },
      lovilci_blata: { x: [0.8, -1.49], z: [0.62, 0.83], y: [0.33, 0.09], part: 'body' },
      // (js/deli/streha.js) the aerials on the boot lid (the rod and the fin mid-lid ahead of a wing, the stub at its front edge, the
      // whip's foot on the roll bar's deck ahead of it: its tip short of a wing; the stub and the whip on the right hip, clear of a lid's
      // ducktail)
      antena: { x: -1.35, z: 0.6, fin: [-1.45, 0], front: [-1.18, 0.6], whip: -1.0, part: 'trunk' },
      // (js/deli/bok.js) the stock mirrors on the windscreen's posts, the doors inside their shut lines (their tops at the belt: no glass)
      ogledala: { x: 0.14, y: 1.0, z: 0.675, w: 0.04, h: 0.05, d: 0.08, z0: 0.63 },
      vrata: { x: [-0.55, 0.23], y: [0.31, 0.66], handle: [-0.45, 0.62, 0.812, 0.12, 0.025], win: null },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet and the tail (not over the open cockpit: the stock twin stripes
      // give way to them), the decals on the doors (up to the cockpit's front, where the loft has a section: flames in one piece) and the
      // fenders ahead of them, on the bonnet and the boot lid; the sun strip on the windscreen's own pane (as wide as the glass in its
      // frame); the fuel cap behind the right rear wheel; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[-1.97, -0.72], [0.27, 1.97]] },
      nalepke: { side: [[-0.53, 0.12], [0.29, 0.62]], y: [0.36, 0.64], hood: { x: [1.2, 1.55], z: [0.22, 0.52] }, roof: { x: [-1.7, -1.15] } },
      soncni_pas: { x: [0.035, 0.1], w: 0.6, pane: [[0.028, 1.205, 0.3], [0.028, 1.205, 0.6], [0.258, 0.835, 0.32], [0.258, 0.835, 0.64]], part: 'body' },
      zamasek: { x: -1.62, y: 0.56, z: 0.849, r: 0.04 },
      celjusti: { r: [0.092, 0.171], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the V8's bay: the filter on its shelf on the left inner wing, clear of the left bank (its
      // duct into that bank's rocker cover's front), the battery on its tray right of the block, the turbo ahead of the right bank beside the
      // fan (its pipe into that bank's front), the control box over the right bank behind the air cleaner; the struts and bars at the wheels
      filter_zraka: { x: 0.82, y: 0.5, z: -0.42 }, akumulator: { x: 1.0, y: 0.21, z: 0.42 }, turbo: { x: 1.3, y: 0.35, z: 0.3 }, cip: { x: 0.62, y: 0.68, z: 0.15 },
      vzmeti: { in: 0.13, top: 0.76 }, amortizerji: { in: 0.13, top: 0.72 }, stabilizatorji: { in: 0.13, floor: 0.21 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the cockpit an open top (its 'r' segments without a top: the lining,
    // the floor and the bulkheads in the outer shell), the fenders bulging over the wheels (wider there, the humps higher than the bonnet)
    // with flared lips round the arches, the humps ending in a step at the nose (the lamps' faces) over the lower nose with the mouth; the
    // standard regions split it (the bonnet between the front humps, the boot lid between the rear ones, the doors, fenders, quarters, the
    // nose's and the tail's lower half the bumpers). The details: the oval mouth with its bar, the round lamps, the side pipes (pipeL /
    // pipeR), the windscreen in its frame, the roll bar behind the driver, the driver and the seats in sight; twin stripes in the stripe
    // colour over the bonnet and the tail (the crown's colour, the paint's gap down its middle); the V8 in the bay
    look: {
      body: { len: 3.96, wid: 1.73, roofY: 0.86, wz: 0.145, door: [0.26, -0.58], bumpF: 0.1, bumpY: [0.42, 0.44],
        //       x      w      yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-1.98, 0.6, 0.25, 0.56, 0.48, 0.66, 0.02, 'b', 0.08],      // the tail: its round lamps, the plate
          [-1.9, 0.74, 0.22, 0.62, 0.58, 0.76, 0.02, 'b', 0.09],
          [-1.827, 0.8, 0.2, 0.66, 0.63, 0.83, 0.0, 'b', 0.1],           // (the rear bumper's depth)
          [-1.65, 0.84, 0.2, 0.7, 0.67, 0.88, -0.03, 'b', 0.1],
          [-1.47, 0.855, 0.18, 0.72, 0.69, 0.9, -0.045, 'b', 0.1],       // the rear arch: the hips, higher than the boot lid between them
          [-1.09, 0.858, 0.18, 0.73, 0.7, 0.915, -0.06, 'b', 0.1],
          [-0.71, 0.835, 0.18, 0.7, 0.66, 0.85, -0.02, 'r', 0.1],        // the cockpit (open: no top), from the seats' backs
          [-0.58, 0.805, 0.17, 0.68, 0.65, 0.8, 0.02, 'r', 0.1],         // (the door's rear edge)
          [0.12, 0.8, 0.17, 0.68, 0.66, 0.81, 0.03, 'gf', 0.1],          // the scuttle under the windscreen (closed)
          [0.26, 0.805, 0.17, 0.69, 0.67, 0.83, 0.02, 'b', 0.1],         // the windscreen's base, the door's front edge
          [0.82, 0.84, 0.18, 0.71, 0.69, 0.87, -0.03, 'b', 0.1],         // the front arch: the humps over the wheels
          [1.2, 0.852, 0.18, 0.73, 0.7, 0.89, -0.055, 'b', 0.1],
          [1.58, 0.82, 0.2, 0.69, 0.66, 0.84, -0.045, 'b', 0.1],
          [1.75, 0.76, 0.22, 0.62, 0.6, 0.77, -0.04, 'b', 0.08],         // the humps run on to the lamps
          [1.86, 0.69, 0.235, 0.58, 0.56, 0.735, -0.05, 'b', 0.07],      // their ends: a step down to the nose (the lamps' faces)
          [1.88, 0.56, 0.24, 0.55, 0.46, 0.64, 0.04, 'b', 0.065],        // (the front bumper's depth)
          [1.945, 0.53, 0.245, 0.53, 0.44, 0.625, 0.025, 'b', 0.065],    // the nose rounding down to its face
          [1.98, 0.47, 0.255, 0.5, 0.38, 0.59, 0.0, 'b', 0.06]],         // the nose's face: the oval mouth
        eye: { x: -0.42, y: 1.02, near: 0.2, tilt: 0.06, style: 'open' },   // (low behind the windscreen, its top 0.19 over the eyes)
        decalX: 1.02, decalY: 0.838, decalRz: -0.005, decalS: 0.6, decalPart: 'hood',   // (the start number on the bonnet, over the stripes)
        crush: { x0: -0.06, x1: 0.3, z: 0.62 },                           // (a roll-over folds the windscreen's frame; the roll bar stands)
        engine: [0.85, 0.68] },                                           // (the fire's seat: the V8's top under the air cleaner)
      budget: { outer: 1880, inner: 1400 }, budgetHi: { inner: 1800 },     // (an open car: its cabin – the buckets, the dials, the lever, the door cards – is the outer shell's, in sight from above; the inner block the V8's bay)
      wheels: { style: 'deep', spokes: 8, w: 0.215, wR: 0.245, rim: [0.7, 0.7, 0.68], cap: [0.86, 0.87, 0.9], gap: 0.05 },
      // the standard regions, but the bonnet stops at the humps' ends (the nose round the mouth is the body's) and the boot lid lies
      // between the hips behind the roll bar's deck (no rear glass: the default takes the tail's last 25 cm)
      regions: (std) => std.map(r => r.part === 'hood' ? Object.assign({}, r, { x: [r.x[0], 1.88] }) : r.part === 'trunk' ? Object.assign({}, r, { x: [r.x[0], -1.09] }) : r),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, CH = K.chrome, G = K.GLASS, D = [0.09, 0.09, 0.1];
        const CR = !!(K.fitted && K.fitted.crte);   // (the garage's stripes fitted: mounts.crte; the stock twin stripes give way to them)
        // ---- the shell: the paint; the cockpit's top open; the sills a shade darker, black ledges in the arches ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'r' && e >= 3 && e <= 5) return null;
          return e === 4 && !CR ? S : P;   // (the crown: the stripes' colour, a gap of paint laid down its middle: the twin stripes; the garage's in their place: CR)
        }, { caps: { front: { col: P }, rear: { col: P, high: 'body' } } });
        const DC = L.decal;
        // the twin stripes' gap: over the scuttle, the bonnet and the nose; over the deck behind the cockpit, the boot lid and the tail
        if (!CR) for (const [x0, x1] of [[0.12, 1.98], [-1.98, -0.71]]) DC.top([[x0, -0.045], [x1, -0.045], [x1, 0.045], [x0, 0.045]], P, 0.004);
        // the doors' shut lines (front and rear edge, the side and the shoulder up to the cockpit's rim)
        for (const x of [-0.57, 0.25]) { DC.side([[x - 0.005, 0.27], [x + 0.005, 0.27], [x + 0.005, 0.7], [x - 0.005, 0.7]], K.shade(P, 0.5), null, 0.004);
          DC.band([[x - 0.005, 0], [x + 0.005, 0], [x + 0.005, 1], [x - 0.005, 1]], K.shade(P, 0.5), null, 0.004); }
        // the vents behind the front wheels (a slot rounded along the arch)
        DC.side([[0.66, 0.44], [0.74, 0.44], [0.785, 0.5], [0.785, 0.6], [0.74, 0.66], [0.66, 0.66]], D, null, 0.006);
        // the flared lips round the arches (the fenders' and the quarters')
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.38, 0.425, sd * 0.82, sd * 0.865, P, { n: 6 });
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet top: mounts.hauba; none stock)
        // ---- the nose: the oval mouth (black) with a chrome bar across; the round lamps in the humps' ends, the indicators under them ----
        K.part('bumperF', () => {
          const oval = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; oval.push([1.983, 0.415 + Math.sin(a) * 0.135, -Math.cos(a) * 0.37]); }
          K.face(oval, B);
          K.deli('maska', () => K.bar([1.986, 0.415, -0.36], [1.986, 0.415, 0.36], 0.012, CH, { n: 4 }));   // (the garage's grille in the mouth in its place: mounts.maska)
        }, { hinge: [[1.9, 0.3, -0.4], [1.9, 0.3, 0.4]] });
        // (the lamps parts of their own, on the fenders: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.885, 0.645, sd * 0.54, 0.086, { n: 10, host: sd < 0 ? 'headL' : 'headR' }); });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.discX(1.884, 0.5, sd * 0.625, 0.03, 6, [1, 0.6, 0.12], 1, { host: sd < 0 ? 'fenderL' : 'fenderR' }); });   // (the garage's: mounts.zmigavci)
        // ---- the tail: round lamps (two a side: each side's a part of its own; a dark sliver behind each lens, from it into the tail, is that
        //      part's own: hidden, the lens before it and the tail round it), the plate (a part of its own, its top 3 mm nearer the tail: its
        //      piece on the road not flat); the bumperettes ----
        //      (the garage's lamps in their room: K.deli, mounts.zadnje_luci)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) for (const z of [0.48, 0.35]) { const tp = sd < 0 ? 'tailL' : 'tailR', q = [[-1.984, 0.59, sd * z], [-1.984, 0.545, sd * (z - 0.026)], [-1.95, 0.545, sd * (z + 0.026)]];
          K.face(sd > 0 ? q : q.reverse(), [0.3, 0.04, 0.04], { host: tp }); K.tailLamp(-1.98, 0.56, sd * z, 0.084, 0.084, { round: true, host: tp }); } });
        K.face([[-1.985, 0.445, -0.21], [-1.985, 0.445, 0.21], [-1.982, 0.555, 0.21], [-1.982, 0.555, -0.21]], [0.93, 0.93, 0.9], { part: 'plate' });   // (facing back)
        K.part('trunk', () => { K.deli('krilo', () => {}); K.deli('prtljaznik', () => {}); K.deli('antena', () => {}); });   // (the garage's wing, lid and aerials on the boot lid: mounts.krilo, prtljaznik, antena; none stock)
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.cyl([-1.975, 0.4, sd * 0.28], [-1.975, 0.4, sd * 0.56], 0.022, CH, { n: 5 }); },
          { hinge: [[-1.9, 0.3, -0.4], [-1.9, 0.3, 0.4]] });
        // ---- the side pipes along the sills: out of the fender behind the front wheel, the heat shield over the middle ----
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'pipeL' : 'pipeR', () => {
          const hex = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]), rad = [0.035, 0.045, 0.055, 0.06, 0.046];
          K.sweep(hex, [[0.72, 0.38, sd * 0.7], [0.6, 0.265, sd * 0.795], [0.42, 0.24, sd * 0.805], [-0.42, 0.24, sd * 0.805], [-0.56, 0.24, sd * 0.805]],
            (k) => k === 2 ? [0.5, 0.51, 0.53] : CH, { scale: (i) => rad[i], capB: [0.03, 0.03, 0.035] });
        });
        // ---- the windscreen: one pane facing forward (the driver sees out through it), its chrome frame; the mirrors on its posts; wipers ----
        K.face([[0.258, 0.835, 0.64], [0.258, 0.835, -0.64], [0.028, 1.205, -0.6], [0.028, 1.205, 0.6]], G, { part: 'body' });
        K.part('body', () => {
          K.bar([0.025, 1.21, -0.61], [0.025, 1.21, 0.61], 0.016, CH, { n: 4 });
          for (const sd of [-1, 1]) K.bar([0.262, 0.83, sd * 0.645], [0.025, 1.21, sd * 0.61], 0.016, CH, { n: 4 });
        });
        K.part('wiperFront', () => { for (const z of [-0.36, 0.2]) K.bar([0.27, 0.856, z - 0.2], [0.25, 0.862, z + 0.2], 0.008, B, { n: 3 }); });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.14, 1.0, sd * 0.675, { w: 0.04, h: 0.05, d: 0.08, col: CH, arm: CH, z0: sd * 0.63 }); });   // (the garage's: mounts.ogledala)
        // (none stock: the garage's aero kit, extra lamps, tow points, mud flaps, door skins, stripes, decals, sun strip, fuel cap and
        // calipers: K.deli, their mounts)
        for (const id of ['aero', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'vrata', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        // ---- the cockpit (in sight: an open car's cabin is its outer shell's, look.budget): low leather buckets (bolsters, the passenger's
        //      pleats, his lap belt buckled across), the tunnel between them (the lever in its gaiter, the handbrake), the black dashboard
        //      (two big dials before the driver, four small ones in its middle, three toggles, the glovebox's lid, the mirror on its top),
        //      the wood-rimmed wheel on three drilled-alloy spokes, the pedals and the mats in the footwells, the doors' cards (theirs);
        //      the driver in the left seat (helmet, shoulders, arms to the wheel, legs to the pedals; the cockpit camera sits in the
        //      middle: none of him in its view), the roll bar behind him ----
        const LE = [0.27, 0.135, 0.07], LE2 = [0.16, 0.08, 0.05], CA = [0.07, 0.07, 0.075], WD = [0.46, 0.27, 0.12], AL = [0.7, 0.71, 0.73], DK = [0.035, 0.035, 0.04], OB = { part: 'body' };
        const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || OB); };
        // the seats: the cushion between its bolsters, the back a shaped plate leaning 0.2 (its top at 0.84, under the old block's)
        const bk = (t) => [-0.53 - Math.sin(0.2) * 0.5 * t, 0.34 + Math.cos(0.2) * 0.5 * t];   // (the back's middle plane, t up it)
        for (const sd of [-1, 1]) { const zc = sd * 0.32;
          K.box(-0.36, 0.24, zc, 0.44, 0.11, 0.36, 0, LE, null, true, OB);
          for (const e of [-1, 1]) K.box(-0.36, 0.24, zc + e * 0.2, 0.44, 0.15, 0.05, 0, LE2, null, true, OB);
          K.plate([[0, 0.2], [0.62, 0.215], [1, 0.14], [1, -0.14], [0.62, -0.215], [0, -0.2]].map(([t, z]) => [bk(t)[0], bk(t)[1], zc + z]), 0.09, LE, OB); }
        // (the passenger's seat in sight: the pleats' seams down its back and along its cushion, the lap belt buckled over it)
        for (const z of [0.23, 0.32, 0.41]) { const f = (t) => [bk(t)[0] + 0.048, bk(t)[1] + 0.01];
          face([[...f(0.12), z - 0.006], [...f(0.12), z + 0.006], [...f(0.92), z + 0.006], [...f(0.92), z - 0.006]], LE2, [1, 0, 0]);
          face([[-0.47, 0.352, z - 0.006], [-0.47, 0.352, z + 0.006], [-0.15, 0.352, z + 0.006], [-0.15, 0.352, z - 0.006]], LE2, [0, 1, 0]); }
        face([[-0.47, 0.396, 0.1], [-0.42, 0.396, 0.1], [-0.42, 0.396, 0.54], [-0.47, 0.396, 0.54]], [0.09, 0.1, 0.13], [0, 1, 0]);
        face([[-0.478, 0.399, 0.285], [-0.412, 0.399, 0.285], [-0.412, 0.399, 0.355], [-0.478, 0.399, 0.355]], CH, [0, 1, 0]);
        // the tunnel (leather on its top); the lever in its gaiter on a chrome plate, a white knob; the handbrake beside the passenger
        K.box(-0.29, 0.19, 0, 0.84, 0.15, 0.17, 0, CA, LE2, true, OB);
        face([[-0.18, 0.342, -0.05], [-0.07, 0.342, -0.05], [-0.07, 0.342, 0.05], [-0.18, 0.342, 0.05]], [0.5, 0.51, 0.53], [0, 1, 0]);
        K.cyl([-0.12, 0.342, 0], [-0.135, 0.41, 0], 0.045, DK, { n: 6, r2: 0.014, capA: null, capB: null, part: 'body' });
        K.bar([-0.135, 0.41, 0], [-0.175, 0.56, 0], 0.008, CH, { n: 3, part: 'body' });
        K.box(-0.177, 0.55, 0, 0.042, 0.042, 0.042, 0, [0.9, 0.9, 0.86], null, false, OB);
        K.bar([-0.5, 0.35, 0.04], [-0.37, 0.42, 0.04], 0.01, CH, { n: 3, part: 'body' });
        K.bar([-0.37, 0.42, 0.04], [-0.29, 0.463, 0.04], 0.016, DK, { n: 4, part: 'body' });
        // the dashboard: a black box under the scuttle; on its face the dials (a chrome rim, a black face, white ticks on the big two, a
        // needle each), the toggles under the small ones, the glovebox's lid with its lock; the mirror on its top
        K.box(0.05, 0.6, 0, 0.14, 0.22, 1.24, 0, D, null, true, OB);
        const dial = (y, z, r, n, a, ticks) => { K.discX(-0.023, y, z, r + 0.007, n, CH, -1, OB); K.discX(-0.026, y, z, r, n, DK, -1, OB);
          const c = Math.cos(a), s = Math.sin(a);
          for (let i = 0; i < ticks; i++) { const t = -0.7 + i * (Math.PI + 1.4) / (ticks - 1), ct = Math.cos(t), st = Math.sin(t);
            face([[-0.028, y + st * r * 0.92, z - ct * r * 0.92], [-0.028, y + st * r * 0.66 + ct * 0.005, z - ct * r * 0.66 + st * 0.005], [-0.028, y + st * r * 0.66 - ct * 0.005, z - ct * r * 0.66 - st * 0.005]], [0.88, 0.88, 0.84], [-1, 0, 0]); }
          face([[-0.03, y + s * r * 0.84, z - c * r * 0.84], [-0.03, y + c * 0.007, z + s * 0.007], [-0.03, y - c * 0.007, z - s * 0.007]], [0.92, 0.3, 0.1], [-1, 0, 0]); };
        dial(0.735, -0.425, 0.052, 8, 1.9, 5); dial(0.735, -0.215, 0.052, 8, 0.5, 5);
        [[-0.06, 2.2], [0.02, 0.9], [0.1, 1.5], [0.18, 0.4]].forEach(([z, a]) => dial(0.755, z, 0.027, 8, a, 0));
        for (const z of [-0.02, 0.06, 0.14]) K.bar([-0.02, 0.66, z], [-0.048, 0.672, z], 0.006, CH, { n: 3, part: 'body' });
        K.rect(-0.022, 0.71, 0.44, 0.28, 0.15, [0.15, 0.15, 0.16], { dir: '-x', part: 'body' });
        K.rect(-0.024, 0.765, 0.44, 0.03, 0.02, CH, { dir: '-x', part: 'body' });
        K.bar([0.05, 0.82, 0], [0.035, 0.875, 0], 0.008, CH, { n: 3, part: 'body' });
        K.box(0.035, 0.865, 0, 0.02, 0.05, 0.17, 0, CH, null, false, OB);
        K.rect(0.0235, 0.89, 0, 0.15, 0.034, [0.62, 0.7, 0.78], { dir: '-x', part: 'body' });
        // the footwells: a ribbed mat each; the pedals (the clutch's and the brake's pads, the long accelerator)
        for (const sd of [-1, 1]) K.rect(-0.02, 0.2, sd * 0.36, 0.24, 0.4, [0.1, 0.1, 0.11], { dir: 'y', part: 'body' });
        K.rect(0.06, 0.31, -0.45, 0.07, 0.06, AL, { dir: '-x', part: 'body' }); K.rect(0.06, 0.31, -0.34, 0.07, 0.06, AL, { dir: '-x', part: 'body' });
        K.rect(0.06, 0.29, -0.22, 0.045, 0.12, AL, { dir: '-x', part: 'body' });
        // the doors' cards (each its door's: it swings and falls with it): the leather panel, the map pocket, the chrome pull
        for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', dir = sd < 0 ? 'z' : '-z';
          K.rect(-0.16, 0.45, sd * 0.648, 0.74, 0.36, LE, { dir, host }); K.rect(-0.2, 0.35, sd * 0.644, 0.42, 0.11, LE2, { dir, host });
          K.bar([-0.3, 0.57, sd * 0.635], [-0.1, 0.57, sd * 0.635], 0.008, CH, { n: 3, host }); }
        K.part('body', () => {
          const z = -0.32, SU = [0.1, 0.14, 0.32], HC = [0.95, 0.95, 0.93];
          K.box(-0.44, 0.48, z, 0.24, 0.4, 0.4, 0.0, SU, null, true);                                 // the torso (the shoulders at 0.88)
          const R = [[0.86, 0.075], [0.94, 0.12], [1.05, 0.125], [1.11, 0.095], [1.14, 0.045]].map(([y, r], i) => [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const a = j / 8 * Math.PI * 2; return [-0.42 + Math.cos(a) * r * (i ? 1.06 : 1), y, z + Math.sin(a) * r]; }));
          K.skin(R, (k, e) => k === 1 && (e === 0 || e === 7) ? [0.26, 0.17, 0.06] : k === 3 && e >= 2 && e <= 5 ? S : HC, [0.1, 0.1, 0.11], HC);   // the helmet: its gold visor at the eyes, the stripe colour on its crown
          for (const sd of [-1, 1]) K.bar([-0.43, 0.84, z + sd * 0.17], [-0.06, 0.74, z + sd * 0.15], 0.042, SU, { n: 4 });   // the arms (to the wheel's rim, at nine and three)
          for (const sd of [-1, 1]) { K.bar([-0.4, 0.41, z + sd * 0.09], [-0.1, 0.46, z + sd * 0.11], 0.055, SU, { n: 4 });   // the legs: the thighs over the cushion, the shins down to the pedals
            K.bar([-0.1, 0.46, z + sd * 0.11], [0.05, 0.28, z + sd * 0.1], 0.045, SU, { n: 3 }); }
          // the steering wheel (the driver's hands on it: whole with him under a roll-over): a wood rim (a skin round the column's axis,
          // its face tilted back), three alloy spokes dished to the hub, the hub into the dashboard
          const C = [-0.075, 0.735, z], ax = [0.955, -0.296], e2 = [-ax[1], ax[0]], RW = 0.172, rr = 0.013;
          const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
          const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[RW - rr, -rr * 0.8], [RW + rr, -rr * 0.8], [RW, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
          K.skin(rings, WD);
          for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.03, 0.03), at(a, RW - rr, 0), 0.009, AL, { n: 3 });
          K.cyl(at(0, 0, 0.018), at(0, 0, 0.062), 0.036, AL, { n: 6, capA: DK, capB: null });
        }, { noCrush: true, noDent: true });
        // (the bulkhead behind the seats stands on the rear arch's end, its ring raised to the arch: under it, outside the tub's inner wall,
        // a gap to the floor; closed here, facing the cockpit)
        for (const sd of [-1, 1]) K.face(sd > 0 ? [[-0.706, 0.19, 0.78], [-0.706, 0.19, 0.54], [-0.706, 0.335, 0.54], [-0.706, 0.335, 0.78]] : [[-0.706, 0.19, -0.54], [-0.706, 0.19, -0.78], [-0.706, 0.335, -0.78], [-0.706, 0.335, -0.54]], K.lining, { part: 'body' });
        K.cage([[[-0.8, 0.8, -0.56], [-0.8, 1.06, -0.54]], [[-0.8, 1.06, -0.54], [-0.8, 1.13, -0.46]], [[-0.8, 1.13, -0.46], [-0.8, 1.13, -0.18]], [[-0.8, 1.13, -0.18], [-0.8, 1.06, -0.1]],
          [[-0.8, 1.06, -0.1], [-0.8, 0.8, -0.08]], [[-0.8, 1.1, -0.5], [-1.2, 0.88, -0.52]]], 0.024, [0.8, 0.81, 0.84], { n: 5, noCrush: true, noDent: true });
        // ---- the hinges: the bonnet at the windscreen, the boot lid at the roll bar's deck, the doors at their front edges, the pipes ----
        K.hinge('hood', [0.28, 0.84, -0.6], [0.28, 0.84, 0.6]);
        K.hinge('trunk', [-1.1, 0.88, -0.6], [-1.1, 0.88, 0.6]);
        K.hinge('doorL', [0.25, 0.3, -0.8], [0.25, 0.75, -0.8]); K.hinge('doorR', [0.25, 0.3, 0.8], [0.25, 0.75, 0.8]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'pipeL' : 'pipeR', [0.55, 0.25, sd * 0.75], [0.55, 0.25, sd * 0.86]);   // (a loose pipe hangs from its header, its tail down)
        // ---- inside (seen once a part is off): the 7-litre V8 in its bay. A 90-degree vee on the chassis' two tubes: the crankcase over its
        // sump, the two banks under chrome rocker covers, the inlet manifold in the vee with the carburettor under the round air cleaner,
        // four pipes a side swept back into a collector that runs out to the side pipe, the distributor at the back with its leads along
        // the covers to the plugs, the timing cover, the water pump, the pulleys, the fan and the alternator at the front, the starter
        // under the right bank, the bell housing to the bulkhead; the radiator behind the mouth (its tank, its cap, the two hoses), the
        // battery on its tray with its cables, the overflow tank, the washer bottle, the brake fluid's reservoir on its cylinder, the coil,
        // the loom along the right inner wing. On Visoki the small things: the pipes' elbows and flanges, the belt, the hose clips,
        // the core's fins, the ribs on the covers, the filler cap and the breather, the float bowls, the fuel line and the throttle rod,
        // the cleaner's element and nut, the oil filter, the dipstick, the engine's mounts, the clutch's cylinder, the horn, the stays ----
        const IN = { inner: true, part: 'body' }, EB = [0.3, 0.32, 0.36], RB = [0.05, 0.05, 0.055], HX = [0.56, 0.53, 0.5], LD = [0.7, 0.16, 0.1], BR = [0.62, 0.5, 0.24], RC = [0.12, 0.12, 0.13];
        const ibox = (x, y, z, l, h, w, col, top, nb) => K.box(x, y, z, l, h, w, 0, col, top || null, !!nb, IN);
        const icyl = (a, b, r, col, o) => K.cyl(a, b, r, col, Object.assign({ n: 6 }, IN, o || {}));
        const run = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, Object.assign({ n: n || 3 }, IN)); };
        const vee = (sd, d, s) => [sd * 0.7071 * (d + s), 0.4 + 0.7071 * (d - s)];   // ([z, y] on a bank: d up its axis from the crank, s across it, outward)
        const prism = (x0, x1, q, col) => K.skin([q.map(p => [x0, p[1], p[0]]), q.map(p => [x1, p[1], p[0]])], col, col, col, IN);
        const CX = [0.65, 0.79, 0.93, 1.07];   // (the four cylinders of a bank)
        K.rect(0.285, 0.47, 0, 1.1, 0.5, D, Object.assign({ dir: 'x' }, IN));   // (the bulkhead's face)
        for (const sd of [-1, 1]) {
          K.box(1.2, 0.2, sd * 0.57, 0.74, 0.5, 0.04, 0, D, null, true, IN);   // (the inner wings: no tyre in the bay)
          icyl([0.3, 0.24, sd * 0.27], [1.74, 0.26, sd * 0.27], 0.035, D, { capA: null, capB: null });   // (the chassis' main tubes)
        }
        ibox(1.72, 0.23, 0, 0.07, 0.055, 0.6, D, null, true);   // (the cross member under the radiator)
        // the engine
        ibox(0.85, 0.22, 0, 0.5, 0.1, 0.2, [0.1, 0.1, 0.11], null, true);   // (the sump)
        ibox(0.86, 0.32, 0, 0.6, 0.17, 0.3, EB, null, true);   // (the crankcase)
        K.cyl([0.56, 0.4, 0], [0.3, 0.4, 0], 0.17, AL, Object.assign({ n: 8, r2: 0.11, capA: null, capB: null }, IN));   // (the bell housing, back to the gearbox under the scuttle)
        for (const sd of [-1, 1]) {
          prism(0.56, 1.16, [vee(sd, 0.08, -0.07), vee(sd, 0.08, 0.07), vee(sd, 0.25, 0.07), vee(sd, 0.25, -0.07)], EB);   // (a bank: the block's deck and the head)
          prism(0.585, 1.135, [vee(sd, 0.25, -0.055), vee(sd, 0.25, 0.055), vee(sd, 0.285, 0.055), vee(sd, 0.285, -0.055)], CH);   // (its rocker cover)
          // the exhaust: a pipe from each port down and back into the collector, the collector out to the side pipe behind the wheel
          for (const x of CX) {
            const a = [x, 0.445, sd * 0.14], e = [x - 0.03, 0.4, sd * 0.25], b = [x - 0.1, 0.385, sd * 0.265];
            if (K.hi) run([a, e, b], 0.021, HX, 4); else run([a, b], 0.021, HX, 4);
          }
          icyl([1.0, 0.385, sd * 0.268], [0.6, 0.365, sd * 0.285], 0.035, HX, { capB: null });
          run([[0.6, 0.365, sd * 0.285], [0.7, 0.375, sd * 0.62]], 0.035, HX, 6);
          if (K.hi) { const f0 = vee(sd, 0.1, 0.076), f1 = vee(sd, 0.17, 0.076); K.plate([[0.6, f0[1], f0[0]], [1.12, f0[1], f0[0]], [1.12, f1[1], f1[0]], [0.6, f1[1], f1[0]]], 0.012, HX, IN); }   // (the pipes' flange on the head)
          // the leads: from the distributor's cap over the cover's rear end, along its outer edge, down to each plug
          run([[0.6, 0.675, sd * 0.03], [0.615, 0.652, sd * 0.165], [0.64, 0.573, sd * 0.248], [1.1, 0.573, sd * 0.248]], 0.007, LD);
          for (const x of CX) run([[x + 0.03, 0.573, sd * 0.248], [x + 0.03, 0.497, sd * 0.214]], 0.007, LD);
          if (K.hi) for (const s of [-0.025, 0.025]) { const q = vee(sd, 0.287, s); run([[0.6, q[1], q[0]], [1.12, q[1], q[0]]], 0.006, [0.62, 0.63, 0.66]); }   // (the cover's ribs)
        }
        ibox(0.845, 0.535, 0, 0.53, 0.075, 0.2, AL, null, true);   // (the inlet manifold in the vee)
        ibox(0.88, 0.61, 0, 0.17, 0.07, 0.13, [0.6, 0.58, 0.5], null, true);   // (the carburettor)
        K.cyl([0.88, 0.68, 0], [0.88, 0.74, 0], 0.16, CH, Object.assign({ n: 10, capA: null }, IN));   // (the round air cleaner)
        icyl([1.09, 0.61, 0], [1.09, 0.655, 0], 0.03, AL, { n: 5, capA: null });   // (the water's outlet)
        icyl([0.6, 0.61, 0], [0.6, 0.655, 0], 0.035, AL, { capA: null, capB: null });   // (the distributor, its cap)
        icyl([0.6, 0.655, 0], [0.6, 0.69, 0], 0.04, [0.45, 0.16, 0.1], { r2: 0.028, capA: null });
        ibox(1.175, 0.34, 0, 0.03, 0.2, 0.22, AL, null, true);   // (the timing cover)
        icyl([1.19, 0.5, 0], [1.225, 0.5, 0], 0.045, AL, { capA: null, capB: null });   // (the water pump, its pulley, the crank's)
        icyl([1.225, 0.5, 0], [1.256, 0.5, 0], 0.06, D, { n: 8, capA: null });
        icyl([1.19, 0.4, 0], [1.245, 0.4, 0], 0.07, D, { n: 8, capA: null });
        ibox(1.262, 0.37, 0, 0.012, 0.26, 0.05, AL); ibox(1.262, 0.475, 0, 0.012, 0.05, 0.26, AL);   // (the fan's four blades)
        icyl([1.165, 0.47, -0.22], [1.225, 0.47, -0.22], 0.05, AL);   // (the alternator on the left bank's front)
        icyl([0.58, 0.31, 0.19], [0.74, 0.31, 0.19], 0.038, D);   // (the starter under the right bank)
        // the radiator behind the mouth: the core, the tank over it, its cap, the hoses
        ibox(1.84, 0.28, 0, 0.05, 0.3, 0.76, RC);
        K.rect(1.814, 0.43, 0, 0.7, 0.24, [0.17, 0.17, 0.19], Object.assign({ dir: '-x' }, IN));
        ibox(1.838, 0.58, 0, 0.064, 0.045, 0.78, [0.2, 0.2, 0.21], null, true);
        icyl([1.838, 0.625, 0.2], [1.838, 0.645, 0.2], 0.03, CH, { capA: null });
        run([[1.09, 0.645, 0], [1.32, 0.675, 0.04], [1.62, 0.66, 0.1], [1.81, 0.605, 0.12]], 0.022, RB, 5);   // (the upper hose, over the fan)
        run([[1.2, 0.43, -0.05], [1.4, 0.33, -0.2], [1.7, 0.31, -0.26], [1.815, 0.32, -0.26]], 0.022, RB, 5);   // (the lower one, from the pump)
        icyl([1.5, 0.42, -0.48], [1.5, 0.58, -0.48], 0.045, AL, { capA: null, capB: CH });   // (the overflow tank on the left inner wing)
        ibox(1.5, 0.4, 0.485, 0.1, 0.15, 0.09, [0.86, 0.88, 0.9], [0.1, 0.1, 0.11], true);   // (the washer bottle on the right one)
        // on the bulkhead: the brake's cylinder with its reservoir before the driver, the coil and its lead to the cap
        icyl([0.29, 0.6, -0.32], [0.44, 0.6, -0.32], 0.028, AL, { capA: null });
        ibox(0.4, 0.626, -0.32, 0.08, 0.05, 0.06, [0.9, 0.82, 0.4], [0.1, 0.1, 0.11], true);
        icyl([0.29, 0.66, -0.06], [0.37, 0.66, -0.06], 0.025, D, { capA: null });
        run([[0.37, 0.66, -0.06], [0.6, 0.69, 0]], 0.007, LD);
        run([[0.29, 0.66, 0.5], [0.9, 0.67, 0.535], [1.55, 0.64, 0.535], [1.8, 0.56, 0.42]], 0.008, RB);   // (the loom along the right inner wing to the lamps)
        // the battery on its tray right of the block: its cables to the starter and to the inner wing (the garage's battery in its place)
        ibox(1.0, 0.195, 0.42, 0.23, 0.015, 0.17, D, null, true);
        K.deli('akumulator', () => {
          ibox(1.0, 0.21, 0.42, 0.2, 0.17, 0.14, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true);
          for (const dz of [-0.04, 0.04]) icyl([1.0, 0.38, 0.42 + dz], [1.0, 0.4, 0.42 + dz], 0.012, dz < 0 ? [0.8, 0.1, 0.08] : D, { n: 4, capA: null });
          run([[1.0, 0.395, 0.38], [0.86, 0.3, 0.34], [0.74, 0.31, 0.225]], 0.009, [0.8, 0.1, 0.08]);
          run([[1.0, 0.395, 0.46], [1.0, 0.33, 0.548]], 0.009, RB);
          if (K.hi) ibox(1.0, 0.38, 0.42, 0.02, 0.012, 0.16, AL, null, true);   // (its clamp)
        });
        // the garage's air filter: on a shelf on the left inner wing (drawn with it; the stock cleaner stays on the carburettor)
        K.deli('filter_zraka', () => {}, (n) => { if (n) ibox(0.83, 0.484, -0.4175, 0.36, 0.016, 0.255, D); });
        if (K.hi) {
          for (const y of [0.33, 0.38, 0.43, 0.48, 0.53]) K.rect(1.8135, y, 0, 0.7, 0.012, RC, Object.assign({ dir: '-x' }, IN));   // (the core's fins)
          run([[1.235, 0.335, -0.03], [1.235, 0.44, -0.235]], 0.008, RB); run([[1.235, 0.5, -0.215], [1.235, 0.56, -0.02]], 0.008, RB); run([[1.235, 0.5, 0.06], [1.235, 0.4, 0.07]], 0.008, RB);   // (the belt)
          icyl([1.225, 0.47, -0.22], [1.245, 0.47, -0.22], 0.03, D, { capA: null });   // (the alternator's pulley)
          for (const [a, b] of [[[1.1, 0.647, 0.002], [1.115, 0.649, 0.004]], [[1.79, 0.611, 0.118], [1.805, 0.607, 0.12]], [[1.21, 0.425, -0.057], [1.225, 0.417, -0.069]], [[1.795, 0.317, -0.26], [1.81, 0.319, -0.26]]]) icyl(a, b, 0.027, CH, { n: 5, capA: null, capB: null });   // (the hoses' clips)
          run([[1.838, 0.63, 0.17], [1.7, 0.6, -0.2], [1.5, 0.585, -0.46]], 0.007, RB);   // (the overflow's hose from the filler neck)
          { const a = vee(1, 0.285, 0), b = vee(1, 0.312, 0), c = vee(-1, 0.285, 0), e = vee(-1, 0.315, 0);
            icyl([1.05, a[1], a[0]], [1.05, b[1], b[0]], 0.026, D, { capA: null });   // (the oil's filler cap on the right cover, the breather on the left)
            icyl([0.68, c[1], c[0]], [0.68, e[1], e[0]], 0.018, CH, { n: 5, capA: null }); }
          ibox(0.98, 0.615, 0, 0.03, 0.045, 0.09, BR, null, true); ibox(0.78, 0.615, 0, 0.03, 0.045, 0.09, BR, null, true);   // (the float bowls)
          run([[0.765, 0.64, -0.03], [0.56, 0.6, -0.1], [0.29, 0.5, -0.14]], 0.006, BR);   // (the fuel line, the throttle's rod)
          run([[0.88, 0.655, -0.07], [0.29, 0.63, -0.22]], 0.005, AL);
          K.cyl([0.88, 0.693, 0], [0.88, 0.727, 0], 0.163, [0.78, 0.62, 0.3], Object.assign({ n: 10, capA: null, capB: null }, IN));   // (the cleaner's element between its lid and its base, the nut)
          icyl([0.88, 0.74, 0], [0.88, 0.755, 0], 0.012, CH, { n: 4, capA: null });
          icyl([1.02, 0.3, -0.17], [1.1, 0.3, -0.17], 0.04, [0.85, 0.85, 0.8]);   // (the oil filter)
          run([[0.72, 0.43, 0.155], [0.715, 0.55, 0.27]], 0.005, AL); ibox(0.715, 0.548, 0.272, 0.015, 0.015, 0.015, [0.95, 0.78, 0.1], null, true);   // (the dipstick)
          for (const sd of [-1, 1]) ibox(0.9, 0.275, sd * 0.21, 0.08, 0.08, 0.12, D, null, true);   // (the engine's mounts on the tubes)
          icyl([0.29, 0.6, -0.41], [0.4, 0.6, -0.41], 0.02, AL, { n: 5, capA: null });   // (the clutch's cylinder)
          icyl([1.7, 0.45, 0.36], [1.725, 0.45, 0.36], 0.05, D, { n: 8, r2: 0.035 });   // (the horn)
          for (const sd of [-1, 1]) run([[1.81, 0.6, sd * 0.36], [1.57, 0.66, sd * 0.55]], 0.008, AL);   // (the radiator's stays)
        }
        K.deli('turbo', () => {}, (n) => { if (n) ibox(1.3, 0.27, 0.335, 0.05, 0.1, 0.27, D, null, true); });   // (the garage's turbo: on a bracket off the right chassis tube)
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: mounts)
      },
    },
  });
})();
