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
    // (the dark socket with them); the rims. 35 of the 38 (docs/deli/gad.md): no sunroof, roof scoop or louvres (an open car without
    // a rear window)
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
      // the garage's exhaust under the tail in place of the side pipes (the road car's system: under the floor to the tail, its tips under
      // the tail in from the bumperettes (between a diffuser's fins, in from a kit's corner lips); the side pipes come off with it, look.build), the silencer and the pipes' front ends up against the floor
      auspuh: { x: -2.0, y: 0.21, z: 0.2, r: 0.04, len: 0.2, part: 'bumperR', drum: 0.2, pipe: 0.2 },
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
      budget: { outer: 1880, inner: 1400 }, budgetHi: { inner: 1750 },     // (an open car: its cabin – the buckets, the dials, the lever, the door cards – is the outer shell's, in sight from above; the inner block the V8's bay)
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
        //      (the garage's exhaust under the tail in their place: K.deli, mounts.auspuh; both sides' pipes off with it)
        const pipe = (sd) => K.part(sd < 0 ? 'pipeL' : 'pipeR', () => {
          const hex = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]), rad = [0.035, 0.045, 0.055, 0.06, 0.046];
          K.sweep(hex, [[0.72, 0.38, sd * 0.7], [0.6, 0.265, sd * 0.795], [0.42, 0.24, sd * 0.805], [-0.42, 0.24, sd * 0.805], [-0.56, 0.24, sd * 0.805]],
            (k) => k === 2 ? [0.5, 0.51, 0.53] : CH, { scale: (i) => rad[i], capB: [0.03, 0.03, 0.035] });
        });
        // (with it the pipes' parts are the road system's own pipes: from the headers down behind the front wheels and back under the floor)
        K.deli('auspuh', () => pipe(-1), (n) => { if (!n) { pipe(1); return; }
          for (const sd of [-1, 1]) K.part(sd < 0 ? 'pipeL' : 'pipeR', () => { K.cyl([0.7, 0.3, sd * 0.56], [0.52, 0.152, sd * 0.5], 0.024, [0.5, 0.51, 0.53], { n: 5 });
            K.cyl([0.52, 0.152, sd * 0.5], [-0.7, 0.152, sd * 0.46], 0.024, [0.5, 0.51, 0.53], { n: 5 }); }); });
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
          K.rect(-0.16, 0.45, sd * 0.762, 0.74, 0.36, LE, { dir, host }); K.rect(-0.2, 0.35, sd * 0.758, 0.42, 0.11, LE2, { dir, host });   // (on the door's metal: no gap behind it once the door is open)
          K.bar([-0.3, 0.57, sd * 0.749], [-0.1, 0.57, sd * 0.749], 0.008, CH, { n: 3, host }); }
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
        // (the doors' pillars: the footwell's end out from the firewall and the jamb along the door's front end, so with a door open no engine
        // shows behind its hinge; the boot's floor between the arches and across the tail, the bulkhead's back: with the lid up no axle, no cockpit)
        for (const sd of [-1, 1]) { const a = [[0.118, 0.19, sd * 0.6], [0.118, 0.19, sd * 0.757], [0.118, 0.71, sd * 0.757], [0.118, 0.82, sd * 0.6]], b = [[0.118, 0.19, sd * 0.757], [0.262, 0.19, sd * 0.806], [0.262, 0.69, sd * 0.806], [0.118, 0.69, sd * 0.757]];
          K.face(sd > 0 ? a : a.reverse(), [0.1, 0.1, 0.11], { part: 'body' }); K.face(sd > 0 ? b.reverse() : b, [0.1, 0.1, 0.11], { part: 'body' });
          const c = [[0.118, 0.69, sd * 0.757], [0.262, 0.69, sd * 0.806], [0.262, 0.82, sd * 0.675], [0.118, 0.82, sd * 0.655]]; K.face(sd > 0 ? c.reverse() : c, [0.1, 0.1, 0.11], { part: 'body' }); }   // (under the shoulder)
        K.rect(-1.095, 0.5, 0, 0.75, 1.1, [0.1, 0.1, 0.11], { dir: 'y', part: 'body' }); K.rect(-1.7, 0.5, 0, 0.46, 1.46, [0.1, 0.1, 0.11], { dir: 'y', part: 'body' });
        for (const sd of [-1, 1]) { K.rect(-1.095, 0.61, sd * 0.548, 0.75, 0.22, [0.1, 0.1, 0.11], { dir: sd < 0 ? 'z' : '-z', part: 'body' });   // (the arches' boxes in the boot: no wheels beside it)
          K.rect(-1.095, 0.72, sd * 0.665, 0.75, 0.235, [0.1, 0.1, 0.11], { dir: 'y', part: 'body' }); }
        K.rect(-0.715, 0.67, 0, 1.1, 0.34, [0.1, 0.1, 0.11], { dir: '-x', part: 'body' });
        K.hinge('hood', [0.28, 0.84, -0.6], [0.28, 0.84, 0.6]);
        K.hinge('trunk', [-1.1, 0.88, -0.6], [-1.1, 0.88, 0.6]);
        K.hinge('doorL', [0.25, 0.3, -0.8], [0.25, 0.75, -0.8]); K.hinge('doorR', [0.25, 0.3, 0.8], [0.25, 0.75, 0.8]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'pipeL' : 'pipeR', [0.55, 0.25, sd * 0.75], [0.55, 0.25, sd * 0.86]);   // (a loose pipe hangs from its header, its tail down)
        // ---- inside (seen once a part is off): the 7-litre V8 in its bay. A 90-degree vee: the crankcase (its sump, the bell housing
        // behind it and the chassis' tubes under it are the underbody's, below), the two banks under chrome rocker covers, the inlet
        // manifold in the vee with the carburettor under the round air cleaner, four pipes a side swept back into a collector that runs
        // out to the side pipe, the distributor at the back with a lead along each cover, the timing cover, the water pump's and the
        // crank's pulleys, the fan and the alternator at the front; the radiator behind the mouth (its tank, its cap, the two hoses), the
        // battery with its cables, the overflow tank, the washer bottle, the brake fluid's reservoir on its cylinder, the coil.
        // On Visoki the small things: a lead down to each plug, the starter under the right bank, the loom along the right inner wing,
        // the belt, the coil's lead, the core's fins, the battery's terminals, the oil's filler cap, the oil filter, the stays ----
        const IN = { inner: true, part: 'body' }, EB = [0.3, 0.32, 0.36], RB = [0.05, 0.05, 0.055], HX = [0.56, 0.53, 0.5], LD = [0.7, 0.16, 0.1], RC = [0.12, 0.12, 0.13];
        const ibox = (x, y, z, l, h, w, col, top, nb) => K.box(x, y, z, l, h, w, 0, col, top || null, !!nb, IN);
        const icyl = (a, b, r, col, o) => K.cyl(a, b, r, col, Object.assign({ n: 6 }, IN, o || {}));
        const run = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, Object.assign({ n: n || 3 }, IN)); };
        const vee = (sd, d, s) => [sd * 0.7071 * (d + s), 0.4 + 0.7071 * (d - s)];   // ([z, y] on a bank: d up its axis from the crank, s across it, outward)
        const prism = (x0, x1, q, col) => K.skin([q.map(p => [x0, p[1], p[0]]), q.map(p => [x1, p[1], p[0]])], col, col, col, IN);
        const CX = [0.65, 0.79, 0.93, 1.07];   // (the four cylinders of a bank)
        K.rect(0.285, 0.47, 0, 1.1, 0.5, D, Object.assign({ dir: 'x' }, IN));   // (the bulkhead's face)
        for (const sd of [-1, 1]) K.rect(1.2, 0.45, sd * 0.55, 0.74, 0.5, D, Object.assign({ dir: sd < 0 ? 'z' : '-z' }, IN));   // (the inner wings: no tyre in the bay)
        // the engine
        ibox(0.86, 0.32, 0, 0.6, 0.17, 0.3, EB, null, true);   // (the crankcase)
        for (const sd of [-1, 1]) {
          prism(0.56, 1.16, [vee(sd, 0.08, -0.07), vee(sd, 0.08, 0.07), vee(sd, 0.25, 0.07), vee(sd, 0.25, -0.07)], EB);   // (a bank: the block's deck and the head)
          prism(0.585, 1.135, [vee(sd, 0.25, -0.055), vee(sd, 0.25, 0.055), vee(sd, 0.285, 0.055), vee(sd, 0.285, -0.055)], CH);   // (its rocker cover)
          // the exhaust: a pipe from each port down and back into the collector, the collector out to the side pipe behind the wheel
          for (const x of CX) run([[x, 0.445, sd * 0.14], [x - 0.1, 0.385, sd * 0.265]], 0.021, HX);
          icyl([1.0, 0.385, sd * 0.268], [0.6, 0.365, sd * 0.285], 0.035, HX, { n: 5, capB: null });
          run([[0.6, 0.365, sd * 0.285], [0.7, 0.375, sd * 0.62]], 0.035, HX, 5);
          // the leads: from the distributor's cap round the cover's rear end and along its outer edge (Visoki: down to each plug)
          run([[0.6, 0.675, sd * 0.03], [0.565, 0.573, sd * 0.252], [1.1, 0.573, sd * 0.248]], 0.007, LD);
          if (K.hi) for (const x of CX) run([[x + 0.03, 0.573, sd * 0.248], [x + 0.03, 0.497, sd * 0.214]], 0.007, LD);
        }
        ibox(0.845, 0.535, 0, 0.53, 0.075, 0.2, AL, null, true);   // (the inlet manifold in the vee)
        ibox(0.88, 0.61, 0, 0.17, 0.07, 0.13, [0.6, 0.58, 0.5], null, true);   // (the carburettor)
        K.cyl([0.88, 0.68, 0], [0.88, 0.74, 0], 0.16, CH, Object.assign({ n: 8, capA: null }, IN));   // (the round air cleaner)
        icyl([0.6, 0.61, 0], [0.6, 0.69, 0], 0.038, [0.45, 0.16, 0.1], { n: 5, r2: 0.028, capA: null });   // (the distributor under its cap)
        ibox(1.175, 0.34, 0, 0.03, 0.2, 0.22, AL, null, true);   // (the timing cover)
        icyl([1.19, 0.5, 0], [1.256, 0.5, 0], 0.045, AL, { n: 5, r2: 0.06, capA: null });   // (the water pump out to its pulley, the crank's pulley)
        icyl([1.19, 0.4, 0], [1.245, 0.4, 0], 0.07, D, { capA: null });
        ibox(1.262, 0.37, 0, 0.012, 0.26, 0.05, AL, null, true); ibox(1.262, 0.475, 0, 0.012, 0.05, 0.26, AL, null, true);   // (the fan's four blades)
        icyl([1.165, 0.47, -0.22], [1.225, 0.47, -0.22], 0.05, AL, { n: 5, capA: null });   // (the alternator on the left bank's front)
        // the radiator behind the mouth: the core, the tank over it, its cap, the hoses
        ibox(1.84, 0.28, 0, 0.05, 0.3, 0.76, RC, null, true);
        K.rect(1.814, 0.43, 0, 0.7, 0.24, [0.17, 0.17, 0.19], Object.assign({ dir: '-x' }, IN));
        ibox(1.838, 0.58, 0, 0.064, 0.045, 0.78, [0.2, 0.2, 0.21], null, true);
        icyl([1.838, 0.625, 0.2], [1.838, 0.645, 0.2], 0.03, CH, { n: 5, capA: null });
        run([[1.09, 0.615, 0], [1.4, 0.69, 0.07], [1.81, 0.605, 0.12]], 0.022, RB, 4);   // (the upper hose, from the manifold over the fan)
        run([[1.18, 0.45, -0.1], [1.815, 0.345, -0.26]], 0.022, RB, 4);   // (the lower one, from the pump)
        icyl([1.5, 0.42, -0.48], [1.5, 0.58, -0.48], 0.045, AL, { n: 5, capA: null, capB: CH });   // (the overflow tank on the left inner wing)
        ibox(1.5, 0.4, 0.485, 0.1, 0.15, 0.09, [0.86, 0.88, 0.9], [0.1, 0.1, 0.11], true);   // (the washer bottle on the right one)
        // on the bulkhead: the brake's cylinder with its reservoir before the driver, the coil
        icyl([0.29, 0.6, -0.32], [0.44, 0.6, -0.32], 0.028, AL, { n: 5, capA: null });
        ibox(0.4, 0.626, -0.32, 0.08, 0.05, 0.06, [0.9, 0.82, 0.4], [0.1, 0.1, 0.11], true);
        icyl([0.29, 0.66, -0.06], [0.37, 0.66, -0.06], 0.025, D, { n: 4, capA: null });
        // the battery right of the block: its cables to the starter and to the inner wing (the garage's battery in its place)
        K.deli('akumulator', () => {
          ibox(1.0, 0.21, 0.42, 0.2, 0.17, 0.14, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18]);
          run([[1.0, 0.395, 0.38], [0.86, 0.3, 0.34], [0.74, 0.31, 0.225]], 0.009, [0.8, 0.1, 0.08]);
          run([[1.0, 0.395, 0.46], [1.0, 0.33, 0.548]], 0.009, RB);
          if (K.hi) for (const dz of [-0.04, 0.04]) icyl([1.0, 0.38, 0.42 + dz], [1.0, 0.4, 0.42 + dz], 0.012, dz < 0 ? [0.8, 0.1, 0.08] : D, { n: 3, capA: null });   // (its terminals)
        });
        // the garage's air filter: on a shelf on the left inner wing (drawn with it; the stock cleaner stays on the carburettor)
        K.deli('filter_zraka', () => {}, (n) => { if (n) ibox(0.83, 0.484, -0.4175, 0.36, 0.016, 0.255, D); });
        if (K.hi) {
          for (const y of [0.33, 0.38, 0.43, 0.48, 0.53]) K.rect(1.8135, y, 0, 0.7, 0.012, RC, Object.assign({ dir: '-x' }, IN));   // (the core's fins)
          run([[1.235, 0.335, -0.03], [1.235, 0.44, -0.235]], 0.008, RB); run([[1.235, 0.5, -0.215], [1.235, 0.56, -0.02]], 0.008, RB);   // (the belt)
          run([[0.37, 0.66, -0.06], [0.6, 0.69, 0]], 0.007, LD);   // (the coil's lead to the cap)
          icyl([0.58, 0.31, 0.19], [0.74, 0.31, 0.19], 0.038, D, { n: 5, capA: null });   // (the starter under the right bank)
          run([[0.29, 0.66, 0.5], [1.55, 0.64, 0.535], [1.8, 0.56, 0.42]], 0.008, RB);   // (the loom along the right inner wing to the lamps)
          { const a = vee(1, 0.285, 0), b = vee(1, 0.312, 0); icyl([1.05, a[1], a[0]], [1.05, b[1], b[0]], 0.026, D, { n: 5, capA: null }); }   // (the oil's filler cap on the right cover)
          icyl([1.02, 0.34, -0.17], [1.1, 0.34, -0.17], 0.04, [0.85, 0.85, 0.8], { n: 5, capA: null });   // (the oil filter)
          for (const sd of [-1, 1]) run([[1.81, 0.6, sd * 0.36], [1.57, 0.66, sd * 0.55]], 0.008, AL);   // (the radiator's stays)
        }
        K.deli('turbo', () => {}, (n) => { if (n) ibox(1.3, 0.19, 0.335, 0.05, 0.18, 0.27, D, null, true); });   // (the garage's turbo: on a bracket up from the right main tube, through the bay's floor)
        // ---- the underbody (the inner block, as the garage's hidden parts are: seen from below on the lift; the outer shell stays as it was,
        // triangle for triangle). A tube-framed roadster of the 1960s, the engine in front, the drive at the back: two main tubes under the
        // floor (the anti-roll bars' clamps sit on them: mounts.stabilizatorji) and their cross tubes; the floor between the sills, open along
        // the middle (the tunnel: its roof under the leather one's), raised over the axles and over the tank; the sump under the V8 and an
        // alloy guard ahead of it, the bell housing and the gearbox in the tunnel, the prop shaft to the differential on the frame, a half
        // shaft to each rear hub, a pressed lower wishbone at each wheel, the tank across the tail. Its exhaust is the side pipes (their own
        // parts): no silencer under the floor. Visoki: rounder main tubes, the differential's cover, the shafts' outer
        // joints, the brake lines, the fuel line, the tank's straps, the sump's plug, the side pipes' hangers, the handbrake's cables, the
        // body's outriggers, the steering rack ----
        K.part('body', () => { const U = {}, hi = K.hi, PAN = [0.09, 0.09, 0.098], FR = [0.16, 0.165, 0.18], IR = [0.26, 0.27, 0.29], UA = [0.6, 0.61, 0.63], CU = [0.52, 0.38, 0.22];
          const dn = (x0, x1, y, a0, b0, a1, b1, col) => face([[x0, y, a0], [x1, y, a1], [x1, y, b1], [x0, y, b0]], col || PAN, [0, -1, 0], U);   // (a floor from below: z a..b at x0, at x1)
          const wall = (x, y0, y1, z0, z1, dir) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], PAN, [dir, 0, 0], U);   // (a step in it)
          const tub = (x0, x1, y0, y1, w, col) => { dn(x0, x1, y0, -w, w, -w, w, col);   // (a box open at its top: against the floor)
            for (const sd of [-1, 1]) face([[x0, y0, sd * w], [x1, y0, sd * w], [x1, y1, sd * w], [x0, y1, sd * w]], col, [0, 0, sd], U);
            for (const [x, d] of [[x0, -1], [x1, 1]]) face([[x, y0, -w], [x, y0, w], [x, y1, w], [x, y1, -w]], col, [d, 0, 0], U); };
          const tube = (a, b, r, col, n) => K.bar(a, b, r, col, { n });
          // the floor: the cockpit's two halves and the tunnel between them, the engine bay's, the nose's; the rear axle's bay, the tail's
          for (const sd of [-1, 1]) { dn(-0.71, 0.82, 0.183, sd * 0.13, sd * 0.76, sd * 0.13, sd * 0.76);
            face([[-0.71, 0.183, sd * 0.13], [0.82, 0.183, sd * 0.13], [0.82, 0.33, sd * 0.13], [-0.71, 0.33, sd * 0.13]], PAN, [0, 0, -sd], U);
            wall(0.82, 0.183, 0.315, sd * 0.13, sd * 0.548, 1); wall(-0.71, 0.183, 0.46, sd * 0.13, sd * 0.548, -1); }
          dn(-0.71, 0.82, 0.33, -0.13, 0.13, -0.13, 0.13); wall(-0.71, 0.33, 0.46, -0.13, 0.13, -1);
          dn(0.82, 1.58, 0.315, -0.548, 0.548, -0.548, 0.548); wall(1.58, 0.27, 0.315, -0.548, 0.548, -1); dn(1.58, 1.93, 0.27, -0.72, 0.72, -0.6, 0.6);
          dn(-1.47, -0.71, 0.46, -0.548, 0.548, -0.548, 0.548); wall(-1.47, 0.27, 0.46, -0.548, 0.548, 1); dn(-1.93, -1.47, 0.27, -0.6, 0.6, -0.78, 0.78);
          // the frame: the two main tubes, the cross tubes (the nose's, the gearbox's, the tail's)
          for (const sd of [-1, 1]) tube([-1.6, 0.165, sd * 0.325], [1.6, 0.165, sd * 0.325], 0.03, FR, hi ? 6 : 5);
          for (const x of [1.6, 0.42, -1.6]) tube([x, 0.165, -0.355], [x, 0.165, 0.355], Math.abs(x) > 1 ? 0.03 : 0.025, FR, 4);
          // the sump and the guard ahead of it (alloy, its lip up to the nose), the bell housing, the gearbox, the prop shaft
          tub(0.62, 1, 0.2, 0.32, 0.12, IR);
          dn(1.02, 1.5, 0.165, -0.295, 0.295, -0.295, 0.295, UA); face([[1.5, 0.165, -0.295], [1.6, 0.2, -0.295], [1.6, 0.2, 0.295], [1.5, 0.165, 0.295]], UA, [0, -1, 0], U);
          K.cyl([0.56, 0.37, 0], [0.24, 0.28, 0], 0.15, UA, { n: 6, r2: 0.065, capA: null, capB: null });   // (from the crankcase's back down into the tunnel: seen in the bay too)
          K.cyl([0.24, 0.27, 0], [-0.06, 0.275, 0], 0.06, UA, { n: 4, capA: null, capB: UA });
          tube([-0.06, 0.275, 0], [-0.99, 0.31, 0], 0.028, IR, 4);
          // the differential (behind the rear anti-roll bar's place), a half shaft to each hub; the pressed lower wishbones
          K.box(-1.1, 0.22, 0, 0.22, 0.18, 0.2, 0, IR);
          for (const sd of [-1, 1]) tube([-1.09, 0.33, sd * 0.1], [-1.09, 0.33, sd * 0.64], 0.022, IR, 4);
          for (const A of K.arches) for (const sd of [-1, 1]) { const a = [A.x - 0.16, 0.17, sd * 0.35], b = [A.x + 0.16, 0.17, sd * 0.35], c = [A.x, 0.2, sd * 0.63];
            K.face([a, b, c], IR, U); K.face([c, b, a], IR, U); }
          // the tank across the tail (on the tubes, under the boot's floor)
          tub(-1.86, -1.5, 0.2, 0.27, 0.42, UA);
          if (!hi) return;
          // Visoki: the differential's cover, the shafts' outer joints
          K.cyl([-1.21, 0.31, 0], [-1.25, 0.31, 0], 0.085, IR, { n: 6, r2: 0.06, capA: null, capB: IR });
          for (const sd of [-1, 1]) for (const z of [0.57]) K.cyl([-1.09, 0.33, sd * z], [-1.09, 0.33, sd * (z + 0.07)], 0.04, DK, { n: 5, r2: 0.028, capA: null, capB: null });
          // the brake lines: along the left tube, across behind the gearbox's cross tube and ahead of the rear axle, along the right tube to its
          // wheels; the fuel line outside the right tube (from the tank to the engine); the handbrake's cables out of the tunnel
          tube([1.2, 0.172, -0.287], [-1.24, 0.172, -0.287], 0.006, CU, 3);
          for (const [x0, x1] of [[1.2, 0.452], [-0.695, -1.24]]) { tube([x0, 0.172, 0.287], [x1, 0.172, 0.287], 0.006, CU, 3);
            const x = x0 > 0 ? x1 : x0; tube([x, 0.172, -0.287], [x, 0.172, 0.287], 0.006, CU, 3); }
          tube([-1.5, 0.172, 0.363], [0.6, 0.172, 0.363], 0.007, UA, 3);
          for (const sd of [-1, 1]) tube([-0.72, 0.3, sd * 0.05], [-1.02, 0.28, sd * 0.6], 0.005, DK, 3);
          // the tank's straps, the sump's plug
          for (const x of [-1.76, -1.6]) dn(x - 0.02, x + 0.02, 0.197, -0.425, 0.425, -0.425, 0.425, FR);
          K.cyl([0.7, 0.2, 0], [0.7, 0.186, 0], 0.02, UA, { n: 5, capA: null, capB: UA });
          // the side pipes' hangers (from the floor's edge, under the sills), the body's outriggers (from the tubes to the sills), the steering rack and its rods
          for (const sd of [-1, 1]) { for (const x of [0.3, -0.36]) tube([x, 0.178, sd * 0.72], [x, 0.2, sd * 0.79], 0.008, FR, 3);
            for (const x of [-0.6, 0.6]) tube([x, 0.165, sd * 0.35], [x, 0.172, sd * 0.74], 0.016, FR, 3);
            tube([1.36, 0.25, sd * 0.4], [1.3, 0.26, sd * 0.62], 0.008, IR, 3); }
          tube([1.36, 0.25, -0.4], [1.36, 0.25, 0.4], 0.02, IR, 5);
        }, { noCrush: true, inner: true });
        // ---- the cabin's details (the inner block: drawn once a door opens or a part is off, over the outer shell's cabin, which stays as it
        // was triangle for triangle): carpets and ribbed mats, sill plates, the seats' piping, runners and shoulder belts, the tunnel's
        // carpets and ashtray, the dashboard's padded edges, small dials' ticks, warning lamps, key and glovebox frame, the steering column,
        // the pedals' arms, the padded firewall and bulkhead; each door's piping, pleats, latch handle and strap (its own: it falls with it)
        { const IN = { part: 'body', inner: true }, CP = [0.2, 0.15, 0.125], PI = [0.5, 0.3, 0.18], MT = [0.13, 0.13, 0.14], RB = [0.24, 0.24, 0.255], WH = [0.88, 0.88, 0.84], BL = [0.13, 0.16, 0.24], hi = K.hi;
          const up = (x, y, z, w, h, col) => K.rect(x, y, z, w, h, col, { dir: 'y', ...IN }), aft = (x, y, z, w, h, col) => K.rect(x, y, z, w, h, col, { dir: '-x', ...IN });
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col, { n: n || 3, ...IN });
          for (const sd of [-1, 1]) { const zc = sd * 0.32, s = (t, z, d) => [bk(t)[0] + d, bk(t)[1] + d * 0.2, zc + z];
            // the floor: the carpet, the mat with its ribs and bound edge, the sill's plate with its grooves
            up(-0.295, 0.206, sd * 0.375, 0.81, 0.57, CP); up(-0.02, 0.209, sd * 0.36, 0.26, 0.42, RB); up(-0.02, 0.211, sd * 0.36, 0.235, 0.395, MT);
            for (let i = 0; i < 3; i++) up(-0.09 + i * 0.07, 0.213, sd * 0.36, 0.014, 0.35, RB);
            up(-0.17, 0.207, sd * 0.694, 0.6, 0.06, AL); up(-0.17, 0.209, sd * 0.694, 0.56, 0.01, DK);
            // the seat: its runners, the cushion's front edge, the back's piping, the shoulder belts with their adjusters
            for (const z of [-0.13, 0.13]) up(-0.35, 0.2135, zc + z, 0.54, 0.03, AL);
            K.rect(-0.1385, 0.35, zc, 0.35, 0.012, PI, { dir: 'x', ...IN });
            const E = [[0.12, 0.2], [0.62, 0.213], [0.985, 0.142]];
            for (const e of [-1, 1]) { for (let i = 0; i < 2; i++) face([s(E[i][0], e * E[i][1] - 0.007, 0.049), s(E[i][0], e * E[i][1] + 0.007, 0.049), s(E[i + 1][0], e * E[i + 1][1] + 0.007, 0.049), s(E[i + 1][0], e * E[i + 1][1] - 0.007, 0.049)], PI, [1, 0, 0], IN);
              face([s(0.12, e * 0.1 - 0.022, 0.053), s(0.12, e * 0.1 + 0.022, 0.053), s(1.01, e * 0.075 + 0.022, 0.053), s(1.01, e * 0.075 - 0.022, 0.053)], BL, [1, 0, 0], IN);
              face([s(0.6, e * 0.088 - 0.029, 0.057), s(0.6, e * 0.088 + 0.029, 0.057), s(0.68, e * 0.086 + 0.029, 0.057), s(0.68, e * 0.086 - 0.029, 0.057)], CH, [1, 0, 0], IN); }
            face([s(0.978, -0.142, 0.049), s(0.978, 0.142, 0.049), s(0.992, 0.142, 0.049), s(0.992, -0.142, 0.049)], PI, [1, 0, 0], IN);
            // the tunnel's carpeted side under a stitched leather edge
            K.rect(-0.29, 0.265, sd * 0.088, 0.83, 0.13, CP, { dir: sd < 0 ? '-z' : 'z', ...IN }); K.rect(-0.29, 0.336, sd * 0.0885, 0.83, 0.012, PI, { dir: sd < 0 ? '-z' : 'z', ...IN });
            // the firewall ahead of the feet and the bulkhead behind the seat: padded panels, their seams
            aft(0.116, 0.4, sd * 0.36, 0.5, 0.36, [0.17, 0.17, 0.18]); aft(0.114, 0.4, sd * 0.36, 0.008, 0.36, RB);
            K.rect(-0.7, 0.52, sd * 0.335, 0.6, 0.58, CP, { dir: 'x', ...IN }); K.rect(-0.698, 0.56, sd * 0.335, 0.6, 0.008, PI, { dir: 'x', ...IN });
            // the door's card: the piping round it, the pleats over the pocket, the pocket's edge, the latch handle on its plate, the strap
            const host = sd < 0 ? 'doorL' : 'doorR', DO = { dir: sd < 0 ? 'z' : '-z', host, inner: true }, z = sd * 0.759, z2 = sd * 0.756;
            for (const y of [0.275, 0.625]) K.rect(-0.16, y, z, 0.74, 0.009, PI, DO);
            for (let i = 0; i < 4; i++) K.rect(-0.44 + i * 0.16, 0.485, z, 0.008, 0.13, LE2, DO);
            K.rect(-0.2, 0.406, z2, 0.42, 0.012, PI, DO);
            K.rect(0.12, 0.56, z2, 0.075, 0.045, CH, DO); K.bar([0.14, 0.56, sd * 0.746], [0.05, 0.545, sd * 0.738], 0.008, AL, { n: 3, host, inner: true });
            K.rect(0.15, 0.4, z2, 0.07, 0.022, LE2, DO); }
          // the passenger's lap belt: its ends down to the floor beside the cushion; the footrest's ribbed plate; the ashtray's lid on the tunnel
          for (const z of [0.093, 0.551]) face([[-0.47, 0.21, z], [-0.42, 0.21, z], [-0.42, 0.396, z], [-0.47, 0.396, z]], BL, [0, 0, z > 0.3 ? 1 : -1], IN);
          face([[0.03, 0.215, 0.2], [0.03, 0.215, 0.52], [0.108, 0.33, 0.52], [0.108, 0.33, 0.2]], AL, [-1, 0.7, 0], IN);
          for (const t of [0.25, 0.5, 0.75]) face([[0.024 + 0.078 * t, 0.217 + 0.115 * t, 0.22], [0.024 + 0.078 * t, 0.217 + 0.115 * t, 0.5], [0.031 + 0.078 * t, 0.228 + 0.115 * t, 0.5], [0.031 + 0.078 * t, 0.228 + 0.115 * t, 0.22]], DK, [-1, 0.7, 0], IN);
          up(0.05, 0.343, 0, 0.09, 0.1, CH); up(0.05, 0.345, 0, 0.07, 0.08, DK); up(0.03, 0.347, 0, 0.012, 0.04, CH);
          // the dashboard: its padded edges, the ticks of the small dials, the plate behind the toggles, the warning lamps, the key, the
          // glovebox's frame; under it the column down to the firewall and the pedals' arms
          rod([-0.02, 0.604, -0.62], [-0.02, 0.604, 0.62], 0.013, LE2); rod([-0.018, 0.818, -0.62], [-0.018, 0.818, 0.62], 0.012, LE2);
          for (const z of [-0.06, 0.02, 0.1, 0.18]) for (const t of [-0.5, 1.57, 3.64]) { const c = Math.cos(t), q = Math.sin(t);
            face([[-0.0275, 0.755 + q * 0.025, z - c * 0.025], [-0.0275, 0.755 + q * 0.016 + c * 0.003, z - c * 0.016 + q * 0.003], [-0.0275, 0.755 + q * 0.016 - c * 0.003, z - c * 0.016 - q * 0.003]], WH, [-1, 0, 0], IN); }
          aft(-0.0215, 0.664, 0.06, 0.25, 0.052, AL); aft(-0.023, 0.664, 0.06, 0.24, 0.042, DK); for (const z of [-0.02, 0.06, 0.14]) aft(-0.0245, 0.648, z, 0.022, 0.005, WH);
          [[-0.34, [0.9, 0.16, 0.1]], [-0.32, [0.2, 0.75, 0.3]], [-0.3, [0.95, 0.6, 0.12]]].forEach(([z, col]) => aft(-0.023, 0.79, z, 0.013, 0.013, col));
          K.discX(-0.023, 0.664, -0.1, 0.017, 6, CH, -1, IN); aft(-0.034, 0.664, -0.1, 0.008, 0.024, AL);
          for (const y of [0.634, 0.786]) aft(-0.0235, y, 0.44, 0.288, 0.006, CH); for (const z of [0.299, 0.581]) aft(-0.0235, 0.71, z, 0.006, 0.146, CH);
          rod([0.0, 0.7, -0.32], [0.116, 0.52, -0.32], 0.02, DK, 4);
          for (const [z, y] of [[-0.45, 0.33], [-0.34, 0.33], [-0.22, 0.34]]) aft(0.082, (y + 0.56) / 2, z, 0.014, 0.56 - y, AL);
          // Visoki: the pads' rubber ribs, the gaiter plate's screws
          if (hi) { for (const [z, y] of [[-0.45, 0.31], [-0.34, 0.31]]) for (const d of [-0.016, 0.016]) aft(0.058, y + d, z, 0.056, 0.01, DK);
            for (const x of [-0.172, -0.078]) for (const z of [-0.042, 0.042]) up(x, 0.344, z, 0.01, 0.01, DK); } }
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: mounts)
      },
    },
  });
})();
