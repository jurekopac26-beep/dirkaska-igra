/* Vehicle 'sovadirka' — SOVA 55: a 1950s front-engined racing barchetta, an open two-seater for road races and sports-car races (invented;
   no real model). Signature features: 1) the headrest fairing behind the driver running into the tail, 2) the low wrap-round aeroscreen
   in front of the driver only, a tonneau over the passenger's seat, 3) the big oval egg-crate mouth, 4) the round lamps in the wings'
   ends, wire wheels, 5) the white roundels with the start number on the flanks and the big fuel filler on the tail. L 3.96 W 1.73 H 1.12,
   wheelbase 2.29, overhangs F 0.78 R 0.89 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the round lamp in each hump's end (its lens and the chrome ring round it; u out from the car's
  // middle, v up; metres round z 0.54, y 0.645): every option takes this outline
  const ROUND = Array.from({ length: 12 }, (_, i) => [0.095 * Math.cos(i * Math.PI / 6), 0.095 * Math.sin(i * Math.PI / 6)]);
  VEHICLE_DEFS.push({
    id: 'sovadirka', name: 'SOVA 55', cat: 'klasika', ord: 4, drive: 'FR',
    desc: 'Dirkalna barchetta iz 50-ih: vzglavnik za voznikom, nizek vetrobran in žična kolesa.',
    // the FR layer as GAD 7L's (GAD's settings, no new ones): lighter and less powerful (a straight six), narrow tyres, drum brakes
    phys: { mass: 900, a: 1.15, b: 1.14, kI: 1.08, kw: 190, redline: 6800, idle: 800, gears: [2.6, 1.8, 1.32, 1.05], final: 3.5, rw: 0.33, cDrag: 0.42, len: 3.96, wid: 1.73, steerMax: 0.62,
      tracK: 0.95, brakeK: 0.85, spinK: 1, aiGap: 7.5, aiPass: 4 },   // (aiGap / aiPass as GAD's: its AI follows further back and passes wider)
    arc: { amax: 1.58, kv: 1.9, rmin: 4.4 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.16, pwr: 0.12, out: 1.35, turn: 1.04, w: 0.97, tv: 1.05 },   // (the FR layer: lift-off and power rotation)
    stats: { power: 5, grip: 4, weight: 9, drift: 9 },
    price: 40000, pk: 'ppo', field: ['sovadirka'],
    // (its three panes (the low windscreen and the small side screen at each of its ends; an open car, no door glass, no rear window); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.1, lz: 0, k: 'W' }, { id: 'QL', g: 2, lx: 0.06, lz: -0.76, k: 'QL' }, { id: 'QR', g: 3, lx: 0.06, lz: 0.76, k: 'QR' }],
    snd: { kind: 'i6', hz: 1.05, loud: 1.15 },
    expect: { t100: [3.58, 3.98], vmax: [217, 233], latG: [2.01, 2.11], d100: [26.7, 28.5] },   // (measured 3.78 / 225 / 2.06 / 27.6)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', fairing: 'headrest fairing', screen: 'aeroscreen' },
    parts: { set: 'open', ht: 1.22, y0: 0.18,
      extra: {
        // (as KOLIBRI's: the round lamps in the humps' ends parts of their own, mounted on the fenders (they go with them); a hit on their
        // corner knocks one out. The round tail lamps, two a side, likewise; the number plate on the tail, the wipers at the windscreen's foot)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.95, lz: -0.62, f: 0.45, on: 'fenderL' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.95, lz: 0.62, f: 0.45, on: 'fenderR' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.48, f: 0.37 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.48, f: 0.37 },
        // (the headrest fairing behind the driver: a part of its own, it comes off in a big hit from behind; the aeroscreen in its frame)
        fairing: { z: 1, th: 0.6, m: 3, r: 0.4, h: 0.16, lx: -0.62, lz: -0.37, y: 0.92 },
        screen: { z: 0, th: 0.65, m: 0.5, r: 0.3, h: 0.04, lx: 0.07, lz: 0, y: 0.92 },
      },
      // (where the look has them: the mirrors on the windscreen's posts, the boot lid between the hips)
      over: { mirrorL: { lx: 0.075, lz: -0.77, y: 0.9 }, mirrorR: { lx: 0.075, lz: 0.77, y: 0.9 }, trunk: { lx: -0.82 }, fenderL: { h: 0.14 }, fenderR: { h: 0.14 } },   // (the fenders with the humps lie as thick as they are)
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's rear edge, in the boot lid (it opens and goes with
    // it); the head lamps in the place of the round lamps in the humps' ends (every option in their outline, ROUND), in the lamps' parts
    // (the dark socket with them); the rims. 35 of the 38 (docs/deli/sovadirka.md): no sunroof, roof scoop or louvres (an open car without
    // a roof or a rear window); the exhaust under the tail in the place of its short pipe under the left door
    mounts: {
      krilo: { x: -1.83, w: 0.6, part: 'trunk' },
      zarometi: { x: 1.883, y0: 0.645, lean: 0, zc: 0.54, yc: 0.645, s: 0.35, hosts: ['headL', 'headR'], socket: 'host', shape: ROUND, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit without skirts (the side pipes along the sills: no sill), its flares on the humps;
      // the bonnet between the windscreen and the nose's drop; the grille in the oval mouth (the bar across it its stock); the indicators
      // on the humps' ends under the lamps (in the fenders), the repeaters ahead of the doors, the rear ones under the bumperettes, the
      // mirrors' fronts; the extra lamps in front of the mouth (the four's bar in the nose's face, its feet short: clear of the kit's
      // canards), the roof bar on the windscreen's header
      aero: { xf: 1.98, xr: -1.98, w: 0.47, yf: 0.255, yr: 0.25, ws: 0.835, finIn: [0.2, 0.05, 0.12] },
      hauba: { x0: 0.32, x1: 1.6, w: 0.6, rel: true },
      maska: { x: 1.983, y0: 0.415, lean: 0, yc: 0.415, w: 0.5, h: 0.17 },
      zmigavci: { front: { x: 1.876, y: 0.5, z: 0.625, w: 0.06, h: 0.035, parts: ['fenderL', 'fenderR'] }, side: { x: 0.5, y: 0.6, z: 0.824, host: 'body' },
        rear: { x: -1.981, y: 0.32, z: 0.42, part: 'bumperR' }, mirror: { x: 0.1605, y: 0.925, z: 0.675, w: 0.06, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.98, 0.4, 0.33], nose: [1.925, 0.45], intake: [1.983, 0.36, 0.74, 0.1], roof: [0.165, 0.5, 1.003], pod: [1.98, 0.29, 0.54, 0.45], foot: 0.33, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room where the two round lamps a side are (wide: the design's top out to the corner, as
      // RAKETA's), the band across the tail over the plate; the boot lid between the hips; the tow points beside the mouth (high: a strap
      // hangs on the bumper's face, over a lip; none behind rally lamps) and over the tail's foot (between a diffuser's fins); the flaps
      // behind the wheels (no sills' guards: the pipes)
      zadnje_luci: { x: -1.964, zc: 0.415, yc: 0.56, w: 0.14, h: 0.3, s: 0.75, shape: [[-0.107, 0.045], [-0.107, -0.045], [0.107, -0.045], [0.107, 0.045]], hosts: ['tailL', 'tailR'],
        bar: { x: -1.982, y: 0.58, w: 0.29, h: 0.03, part: 'body' } },
      auspuh: { x: -1.99, y: 0.235, z: 0.08, r: 0.03, len: 0.2, part: 'body', drum: 0.21, pipe: 0.2 },   // (under the tail's middle, in the place of the side pipe: a centre exit, the diffuser's gap round it)
      prtljaznik: { x: [-1.88, -1.13], w: 0.55, cells: 5, part: 'trunk' },
      vlecne_kljuke: { f: [1.98, 0.42, 0.44], r: [-1.98, 0.3, 0.2], behindLamps: true },
      lovilci_blata: { x: [0.78, -1.51], z: [0.62, 0.83], y: [0.33, 0.09], part: 'body' },
      // (js/deli/streha.js) the aerials on the boot lid (the rod and the fin mid-lid ahead of a wing, the stub at its front edge, the
      // whip's foot on the roll bar's deck ahead of it: its tip short of a wing; the stub and the whip on the right hip, clear of a lid's
      // ducktail)
      antena: { x: -1.35, z: 0.6, fin: [-1.45, 0], front: [-1.18, 0.6], whip: -1.0, part: 'trunk' },
      // (js/deli/bok.js) the stock mirrors on the windscreen's posts, the doors inside their shut lines (their tops at the belt: no glass)
      ogledala: { x: 0.14, y: 0.94, z: 0.675, w: 0.04, h: 0.05, d: 0.08, z0: 0.63 },
      vrata: { x: [-0.55, 0.23], y: [0.31, 0.66], handle: [-0.45, 0.62, 0.812, 0.12, 0.025], win: null },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2, lock: true },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet and the tail (not over the open cockpit: the stock twin stripes
      // give way to them), the decals on the doors (up to the cockpit's front, where the loft has a section: flames in one piece) and the
      // fenders ahead of them, on the bonnet and the boot lid; the sun strip on the windscreen's own pane (as wide as the glass in its
      // frame); the fuel cap behind the right rear wheel; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[-1.8, -0.72], [0.27, 1.84]] },
      nalepke: { side: [[-0.53, 0.12], [0.29, 0.62]], y: [0.36, 0.64], hood: { x: [1.2, 1.55], z: [0.22, 0.52] }, roof: { x: [-1.7, -1.15] } },
      soncni_pas: { x: [0.13, 0.16], w: 0.6, pane: [[0.125, 0.99, 0.3], [0.125, 0.99, 0.6], [0.258, 0.835, 0.32], [0.258, 0.835, 0.64]], part: 'screen' },
      zamasek: { x: -1.62, y: 0.56, z: 0.849, r: 0.04 },
      celjusti: { r: [0.092, 0.171], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the straight six's bay: the filter against the block's side (its duct to its top), the battery on
      // the floor beside it, the turbo against its front, the control box on its top behind the air cleaner; the struts and bars at the wheels
      filter_zraka: { x: 0.82, y: 0.5, z: -0.35 }, akumulator: { x: 1.0, y: 0.21, z: 0.42 }, turbo: { x: 1.22, y: 0.35, z: 0.18, twin: [-0.1, -0.005] }, cip: { x: 0.62, y: 0.672, z: 0.15 },
      vzmeti: { in: 0.13, top: 0.76 }, amortizerji: { in: 0.13, top: 0.72 }, stabilizatorji: { in: 0.13, floor: 0.21 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the cockpit an open top (its 'r' segments without a top: the lining,
    // the floor and the bulkheads in the outer shell), the wings rounded over the wheels (wider there, higher than the bonnet), ending in a
    // step at the nose (the lamps' faces) over the lower nose with the mouth; the standard regions split it (the bonnet between the front
    // wings, the boot lid between the rear ones, the doors, fenders, quarters, the nose's and the tail's lower half the bumpers). The
    // details: the oval egg-crate mouth, the round lamps, the low wrap-round aeroscreen (screen), the tonneau over the passenger's seat,
    // the headrest fairing behind the driver (fairing), the white roundels with the number on the flanks, the big filler on the tail, the
    // short pipe under the left door; the driver and his seat in sight; the straight six in the bay
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details of the bay and the underbody)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the engine bay and the underbody: the inner block)
      body: { len: 3.96, wid: 1.73, roofY: 0.86, wz: 0.145, door: [0.26, -0.58], bumpF: 0.1, bumpY: [0.42, 0.44],
        //       x      w      yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-1.98, 0.58, 0.26, 0.54, 0.46, 0.64, 0.03, 'b', 0.08],     // the tail: rounded, its round lamps
          [-1.9, 0.72, 0.22, 0.61, 0.56, 0.75, 0.02, 'b', 0.09],
          [-1.827, 0.8, 0.2, 0.65, 0.62, 0.82, 0.0, 'b', 0.1],           // (the rear bumper's depth)
          [-1.65, 0.84, 0.2, 0.69, 0.66, 0.87, -0.02, 'b', 0.1],
          [-1.47, 0.855, 0.18, 0.71, 0.68, 0.89, -0.035, 'b', 0.1],      // the rear wings over the wheels, the deck between them
          [-1.09, 0.858, 0.18, 0.72, 0.69, 0.9, -0.04, 'b', 0.1],
          [-0.71, 0.835, 0.18, 0.69, 0.66, 0.84, -0.01, 'r', 0.1],       // the cockpit (open: no top), from the seat's back
          [-0.58, 0.805, 0.17, 0.67, 0.65, 0.8, 0.02, 'r', 0.1],         // (the door's rear edge)
          [0.12, 0.8, 0.17, 0.67, 0.66, 0.8, 0.03, 'gf', 0.1],           // the scuttle under the aeroscreen (closed)
          [0.26, 0.805, 0.17, 0.68, 0.67, 0.82, 0.02, 'b', 0.1],         // the aeroscreen's base, the door's front edge
          [0.82, 0.84, 0.18, 0.7, 0.68, 0.85, -0.02, 'b', 0.1],          // the front wings over the wheels
          [1.2, 0.852, 0.18, 0.72, 0.69, 0.87, -0.04, 'b', 0.1],
          [1.58, 0.82, 0.2, 0.68, 0.65, 0.83, -0.035, 'b', 0.1],
          [1.75, 0.76, 0.22, 0.62, 0.6, 0.77, -0.03, 'b', 0.08],         // the wings run on to the lamps
          [1.86, 0.69, 0.235, 0.58, 0.56, 0.735, -0.04, 'b', 0.07],      // their ends: a step down to the nose (the lamps' faces)
          [1.88, 0.56, 0.24, 0.55, 0.46, 0.64, 0.04, 'b', 0.065],        // (the front bumper's depth)
          [1.945, 0.53, 0.245, 0.53, 0.44, 0.625, 0.025, 'b', 0.065],    // the nose rounding down to its face
          [1.98, 0.47, 0.255, 0.5, 0.38, 0.59, 0.0, 'b', 0.06]],         // the nose's face: the oval mouth
        engine: [0.85, 0.68],   // (a burning engine's seat)
        eye: { x: -0.42, y: 1.02, near: 0.2, tilt: 0.06, style: 'open' },   // (low behind the aeroscreen)
        decalX: 1.02, decalY: 0.828, decalRz: -0.005, decalS: 0.6, decalPart: 'hood',   // (the start number on the bonnet too)
        crush: { x0: -0.06, x1: 0.3, z: 0.62 } },                         // (a roll-over folds the aeroscreen's frame)
      wheels: { style: 'wire', w: 0.17, rimK: 0.62, gap: 0.05 },
      // the standard regions, but the bonnet stops at the wings' ends (the nose round the mouth is the body's) and the boot lid lies
      // between the rear wings behind the headrest fairing's deck (no rear glass: the default takes the tail's last 25 cm)
      regions: (std) => std.map(r => r.part === 'hood' ? Object.assign({}, r, { x: [r.x[0], 1.88] }) : r.part === 'trunk' ? Object.assign({}, r, { x: [r.x[0], -1.09] }) : r),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, CH = K.chrome, G = K.GLASS, D = [0.27, 0.27, 0.29], IN = [0.36, 0.2, 0.12], TON = [0.34, 0.36, 0.4], W = [0.94, 0.94, 0.91];
        // ---- the shell: the paint; the cockpit's top open; the sills a shade darker, black ledges in the arches ----
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'r' && e >= 3 && e <= 5) return null;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P, high: 'body' } } });
        const DC = L.decal;
        // the doors' shut lines (front and rear edge, the side and the shoulder up to the cockpit's rim)
        for (const x of [-0.57, 0.25]) { DC.side([[x - 0.005, 0.27], [x + 0.005, 0.27], [x + 0.005, 0.69], [x - 0.005, 0.69]], K.shade(P, 0.5), null, 0.004);
          DC.band([[x - 0.005, 0], [x + 0.005, 0], [x + 0.005, 1], [x - 0.005, 1]], K.shade(P, 0.5), null, 0.004); }
        // the vents behind the front wheels (a slot rounded along the arch)
        DC.side([[0.66, 0.44], [0.74, 0.44], [0.785, 0.5], [0.785, 0.6], [0.74, 0.66], [0.66, 0.66]], D, null, 0.006);
        // the white roundels on the flanks (on the doors), the start number on them
        const RD = Array.from({ length: 10 }, (_, i) => [-0.16 + 0.17 * Math.cos(i * Math.PI / 5), 0.48 + 0.17 * Math.sin(i * Math.PI / 5)]);
        DC.side(RD, W, null, 0.006);
        for (const sd of [-1, 1]) K.number(-0.16, 0.48, sd * 0.812, 0.2, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet top: mounts.hauba; none stock)
        // ---- the nose: the oval egg-crate mouth (dark, chrome bars across and up it); the round lamps in the wings' ends, the indicators ----
        K.part('bumperF', () => {
          const oval = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; oval.push([1.983, 0.415 + Math.sin(a) * 0.135, -Math.cos(a) * 0.37]); }
          K.face(oval, D);
          K.deli('maska', () => {   // (the garage's grille in the mouth in its place: mounts.maska)
            K.bar([1.986, 0.415, -0.35], [1.986, 0.415, 0.35], 0.01, CH, { n: 4 });
            for (const z of [-0.2, 0, 0.2]) K.bar([1.986, 0.3, z], [1.986, 0.53, z], 0.009, CH, { n: 4 });
          });
        }, { hinge: [[1.9, 0.3, -0.4], [1.9, 0.3, 0.4]] });
        // (the lamps parts of their own, on the fenders: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.885, 0.645, sd * 0.54, 0.086, { n: 10, host: sd < 0 ? 'headL' : 'headR' }); });
        K.deli('zmigavci', () => {});   // (no indicators stock: a racer; the garage's: mounts.zmigavci)
        // ---- the tail: a round lamp a side (each side's a part of its own), the big chrome filler on the deck; no bumpers ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', q = Array.from({ length: 8 }, (_, i) => [-1.983, 0.56 + Math.sin(i * Math.PI / 4) * 0.092, sd * (0.42 + Math.cos(i * Math.PI / 4) * 0.092)]);
          K.face(sd > 0 ? q.reverse() : q, CH, { host: tp }); K.tailLamp(-1.986, 0.56, sd * 0.42, 0.078, 0.078, { round: true, host: tp }); } });
        K.part('trunk', () => { K.deli('krilo', () => {}); K.deli('prtljaznik', () => {}); K.deli('antena', () => {}); });   // (the garage's wing, lid and aerials on the boot lid: mounts.krilo, prtljaznik, antena; none stock)
        K.cyl([-1.52, 0.86, 0.36], [-1.52, 0.915, 0.36], 0.075, CH, { n: 8, part: 'body' });
        K.part('bumperR', () => {}, { hinge: [[-1.9, 0.3, -0.4], [-1.9, 0.3, 0.4]] });
        // ---- the short pipe out under the left door ----
        K.deli('auspuh', () => K.cyl([0.35, 0.2, -0.74], [-0.45, 0.2, -0.84], 0.04, CH, { n: 6, part: 'body' }));   // (the garage's exhaust under the tail in its place: mounts.auspuh)
        // ---- the aeroscreen: a low pane across the cockpit, wrapping back at its ends, its chrome top; the mirrors on its ends ----
        K.part('screen', () => {
          K.face([[0.258, 0.835, 0.64], [0.258, 0.835, -0.64], [0.125, 0.99, -0.6], [0.125, 0.99, 0.6]], G);
          for (const sd of [-1, 1]) { const q = [[0.258, 0.835, sd * 0.64], [0.125, 0.99, sd * 0.6], [0.02, 0.95, sd * 0.66], [0.07, 0.83, sd * 0.72]]; K.face(sd > 0 ? q : q.reverse(), G); }
          K.bar([0.125, 0.995, -0.6], [0.125, 0.995, 0.6], 0.012, CH, { n: 4 });
        });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.14, 0.94, sd * 0.675, { w: 0.04, h: 0.05, d: 0.08, col: CH, arm: CH, z0: sd * 0.63 }); });   // (the garage's: mounts.ogledala)
        // (none stock: the garage's aero kit, extra lamps, tow points, mud flaps, door skins, stripes, decals, sun strip, fuel cap and
        // calipers: K.deli, their mounts)
        for (const id of ['aero', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'vrata', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        // ---- the headrest fairing behind the driver: from the cockpit's rim, tapering into the deck towards the tail ----
        K.part('fairing', () => {
          const R = [[-0.72, 0.86, 0.2, 0.15], [-0.86, 0.88, 0.2, 0.16], [-1.12, 0.89, 0.15, 0.15], [-1.42, 0.885, 0.08, 0.11], [-1.66, 0.87, 0.015, 0.05]]
            .map(([x, y, h, r]) => [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const a = j / 8 * Math.PI * 2; return [x, y + Math.sin(a) * Math.max(h, 0.02), -0.32 + Math.cos(a) * r]; }));
          K.skin(R, P, P, P);
        });
        // ---- the tonneau over the passenger's seat ----
        K.box(-0.3, 0.79, 0.33, 0.82, 0.02, 0.56, 0, TON, null, true, { part: 'body' });
        // ---- the cockpit (in sight): the driver's seat, the dashboard, the driver in the left seat (helmet, shoulders, arms to the wheel
        //      under the scuttle) ----
        K.seat(-0.36, 0.36, -0.32, { w: 0.44, l: 0.44, back: 0.48, tilt: 0.2, col: IN });
        K.box(0.05, 0.6, 0, 0.14, 0.2, 1.24, 0, D, null, true, { part: 'body' });
        K.part('body', () => {
          const z = -0.32, SU = [0.86, 0.84, 0.78], HC = [0.95, 0.95, 0.93];
          K.box(-0.44, 0.48, z, 0.24, 0.4, 0.4, 0.0, SU, null, true);                                 // the torso (the shoulders at 0.88)
          const R = [[0.86, 0.075], [0.94, 0.12], [1.05, 0.125], [1.11, 0.095], [1.14, 0.045]].map(([y, r], i) => [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const a = j / 8 * Math.PI * 2; return [-0.42 + Math.cos(a) * r * (i ? 1.06 : 1), y, z + Math.sin(a) * r]; }));
          K.skin(R, (k, e) => k === 1 && (e === 0 || e === 7) ? [0.2, 0.22, 0.24] : k === 3 && e >= 2 && e <= 5 ? S : HC, [0.1, 0.1, 0.11], HC);   // the open helmet: goggles at the eyes, the stripe colour on its crown
          for (const sd of [-1, 1]) K.bar([-0.43, 0.84, z + sd * 0.17], [-0.06, 0.74, z + sd * 0.15], 0.042, SU, { n: 4 });   // the arms (to the wheel under the scuttle)
        }, { noCrush: true, noDent: true });
        // (the bulkhead behind the seats stands on the rear arch's end, its ring raised to the arch: under it, outside the tub's inner wall,
        // a gap to the floor; closed here, facing the cockpit)
        for (const sd of [-1, 1]) K.face(sd > 0 ? [[-0.706, 0.19, 0.78], [-0.706, 0.19, 0.54], [-0.706, 0.335, 0.54], [-0.706, 0.335, 0.78]] : [[-0.706, 0.19, -0.54], [-0.706, 0.19, -0.78], [-0.706, 0.335, -0.78], [-0.706, 0.335, -0.54]], K.lining, { part: 'body' });
        // ---- the hinges: the bonnet at the aeroscreen, the boot lid at the deck, the doors at their front edges, the fairing, the screen ----
        K.hinge('hood', [0.28, 0.83, -0.6], [0.28, 0.83, 0.6]);
        K.hinge('trunk', [-1.1, 0.88, -0.6], [-1.1, 0.88, 0.6]);
        K.hinge('doorL', [0.25, 0.3, -0.8], [0.25, 0.75, -0.8]); K.hinge('doorR', [0.25, 0.3, 0.8], [0.25, 0.75, 0.8]);
        K.hinge('fairing', [-0.74, 0.86, -0.46], [-0.74, 0.86, -0.18]);
        K.hinge('screen', [0.258, 0.835, -0.6], [0.258, 0.835, 0.6]);
        // ---- inside (seen once a part is off): the straight six under the bonnet. The block and the head under two polished cam covers, the
        // plugs' leads between them from the distributor at the back; on the left three side-draught carburettors with open trumpets, on the
        // right six pipes into a collector that turns down behind the block and crosses to the short pipe under the left door; the timing
        // cover, the pulleys, the fan and the dynamo at the front; the radiator behind the mouth (its tank, its cap, two hoses), the battery
        // with its cables, the oil tank, the brake fluid's reservoir on its cylinder, the coil. On Visoki the small things: a lead down to each
        // plug, the covers' nuts, the float bowls, the belt, the core's fins, the loom, the stays, the battery's terminals ----
        const IB = { inner: true, part: 'body' }, EB = [0.3, 0.32, 0.36], AL = [0.66, 0.67, 0.69], DK = [0.1, 0.1, 0.11], RB = [0.05, 0.05, 0.055], HX = [0.56, 0.53, 0.5], LD = [0.7, 0.16, 0.1], RC = [0.12, 0.12, 0.13];
        const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
          const d = (u[1] * v[2] - u[2] * v[1]) * out[0] + (u[2] * v[0] - u[0] * v[2]) * out[1] + (u[0] * v[1] - u[1] * v[0]) * out[2]; K.face(d < 0 ? pts.slice().reverse() : pts, col, o); };   // (a face turned to look along out)
        const ibox = (x, y, z, l, h, w, col, top, nb) => K.box(x, y, z, l, h, w, 0, col, top || null, !!nb, IB);
        const icyl = (a, b, r, col, o) => K.cyl(a, b, r, col, Object.assign({ n: 6 }, IB, o || {}));
        const run = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, Object.assign({ n: n || 3 }, IB)); };
        const CX = [0.585, 0.683, 0.781, 0.879, 0.977, 1.075];   // (the six cylinders)
        K.rect(0.285, 0.47, 0, 1.1, 0.5, D, Object.assign({ dir: 'x' }, IB));   // (the bulkhead's face)
        for (const sd of [-1, 1]) K.box(1.2, 0.2, sd * 0.57, 0.74, 0.5, 0.04, 0, D, null, true, IB);   // (the inner wings: no tyre in the bay)
        ibox(0.83, 0.3, 0, 0.62, 0.24, 0.25, EB, null, true);   // (the block, its sump the underbody's)
        ibox(0.83, 0.54, 0, 0.6, 0.06, 0.29, AL, null, true);   // (the head)
        for (const sd of [-1, 1]) { const q = [[0.6, 0.035], [0.6, 0.14], [0.66, 0.13], [0.68, 0.105], [0.68, 0.065], [0.66, 0.045]], g = sd > 0 ? q : q.slice().reverse();   // (a cam cover, its top rounded)
          K.skin([g.map(p => [0.54, p[0], sd * p[1]]), g.map(p => [1.12, p[0], sd * p[1]])], CH, CH, CH, IB); }
        // the plugs' leads in the valley, the distributor behind it, the coil on the bulkhead
        run([[0.5, 0.65, 0], [1.075, 0.65, 0]], 0.012, LD);
        icyl([0.49, 0.5, 0], [0.49, 0.66, 0], 0.036, DK, { n: 5, capA: null });
        icyl([0.29, 0.66, -0.08], [0.37, 0.66, -0.08], 0.025, DK, { n: 4, capA: null });
        run([[0.36, 0.66, -0.08], [0.48, 0.65, 0]], 0.007, LD);
        // the carburettors on the left (their trumpets the stock intake: the garage's air filter in their place, on a shelf on the inner wing)
        for (const x of [0.634, 0.83, 1.026]) ibox(x, 0.515, -0.185, 0.085, 0.075, 0.1, AL);
        K.deli('filter_zraka', () => { for (const x of [0.634, 0.83, 1.026]) icyl([x, 0.553, -0.235], [x, 0.56, -0.32], 0.033, CH, { r2: 0.052, capA: null, capB: DK }); },
          (n) => { if (n) ibox(0.83, 0.484, -0.4175, 0.36, 0.016, 0.255, D); });
        // the exhaust on the right: a pipe from each port, the collector, the turn down to the floor
        for (const x of CX) run([[x, 0.56, 0.14], [x - 0.05, 0.37, 0.22]], 0.02, HX, 3);
        icyl([1.05, 0.36, 0.22], [0.52, 0.335, 0.235], 0.036, HX, { n: 5, capB: null });
        run([[0.525, 0.337, 0.235], [0.45, 0.2, 0.235]], 0.034, HX, 5);
        // the front: the timing cover, the pump's and the crank's pulleys, the fan, the dynamo on the left
        ibox(1.15, 0.33, 0, 0.024, 0.27, 0.22, AL, null, true);
        icyl([1.16, 0.485, 0], [1.21, 0.485, 0], 0.045, DK, { capA: null }); icyl([1.16, 0.345, 0], [1.2, 0.345, 0], 0.055, DK, { capA: null });
        ibox(1.216, 0.355, 0, 0.01, 0.26, 0.05, AL, null, true); ibox(1.216, 0.46, 0, 0.01, 0.05, 0.26, AL, null, true);   // (the fan's four blades)
        icyl([1.03, 0.4, -0.18], [1.18, 0.4, -0.18], 0.048, DK, { n: 6, capA: null, capB: AL });
        // the radiator behind the mouth: the core, the tank over it, its cap, the hoses
        ibox(1.84, 0.28, 0, 0.06, 0.3, 0.8, RC);
        K.rect(1.809, 0.43, 0, 0.74, 0.25, [0.18, 0.17, 0.16], Object.assign({ dir: '-x' }, IB));
        ibox(1.838, 0.58, 0, 0.07, 0.045, 0.8, [0.5, 0.42, 0.24], null, true);
        icyl([1.838, 0.62, 0.2], [1.838, 0.645, 0.2], 0.03, CH, { n: 5, capA: null });
        run([[1.1, 0.575, 0], [1.42, 0.67, 0.07], [1.81, 0.605, 0.12]], 0.022, RB, 4);   // (the upper hose, from the head over the fan)
        run([[1.18, 0.43, -0.06], [1.42, 0.35, -0.2], [1.815, 0.345, -0.26]], 0.022, RB, 4);   // (the lower one, to the pump)
        // the oil tank on the left inner wing (dry sump) with its hose; the brake's cylinder and its reservoir before the driver
        icyl([1.44, 0.21, -0.46], [1.44, 0.56, -0.46], 0.085, AL, { n: 7, capA: null });
        icyl([1.44, 0.56, -0.46], [1.44, 0.585, -0.46], 0.03, CH, { n: 5, capA: null });
        run([[1.37, 0.28, -0.42], [1.12, 0.33, -0.12]], 0.016, RB);
        icyl([0.29, 0.6, -0.32], [0.44, 0.6, -0.32], 0.028, AL, { n: 5, capA: null });
        ibox(0.4, 0.626, -0.32, 0.08, 0.05, 0.06, [0.9, 0.82, 0.4], DK, true);
        // the battery right of the block with its cables (the garage's battery in its place)
        K.deli('akumulator', () => {
          ibox(1.0, 0.21, 0.42, 0.2, 0.17, 0.14, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true);
          run([[1.0, 0.385, 0.38], [0.86, 0.3, 0.32], [0.72, 0.31, 0.12]], 0.009, [0.8, 0.1, 0.08]);
          run([[1.0, 0.385, 0.46], [1.0, 0.33, 0.552]], 0.009, RB);
          if (K.hi) for (const dz of [-0.04, 0.04]) icyl([1.0, 0.38, 0.42 + dz], [1.0, 0.4, 0.42 + dz], 0.012, dz < 0 ? [0.8, 0.1, 0.08] : DK, { n: 3, capA: null });
        });
        if (K.hi) {
          for (const x of CX) run([[x, 0.65, 0], [x, 0.598, 0]], 0.007, LD);   // (a lead down to each plug)
          for (const sd of [-1, 1]) for (const x of [0.62, 0.83, 1.04]) icyl([x, 0.68, sd * 0.085], [x, 0.69, sd * 0.085], 0.011, DK, { n: 4, capA: null });   // (the covers' nuts)
          for (const x of [0.634, 0.83, 1.026]) icyl([x, 0.47, -0.2], [x, 0.516, -0.2], 0.028, AL, { n: 5, capA: AL, capB: null });   // (the float bowls)
          for (const y of [0.33, 0.38, 0.43, 0.48, 0.53]) K.rect(1.808, y, 0, 0.74, 0.012, RC, Object.assign({ dir: '-x' }, IB));   // (the core's fins)
          run([[1.19, 0.34, -0.052], [1.19, 0.39, -0.226]], 0.008, RB); run([[1.19, 0.445, -0.19], [1.19, 0.527, -0.02]], 0.008, RB);   // (the belt)
          run([[0.29, 0.66, 0.5], [1.55, 0.64, 0.54], [1.8, 0.56, 0.4]], 0.008, RB);   // (the loom along the right inner wing to the lamps)
          for (const sd of [-1, 1]) run([[1.81, 0.6, sd * 0.36], [1.57, 0.66, sd * 0.555]], 0.008, AL);   // (the radiator's stays)
          icyl([0.94, 0.68, 0.085], [0.94, 0.698, 0.085], 0.024, DK, { n: 6, capA: null });   // (the oil's filler cap)
        }
        K.deli('turbo', () => {}, (n) => { if (n) ibox(1.22, 0.2, 0.18, 0.05, 0.17, 0.05, D, null, true); });   // (the garage's turbo: on a post up from the right main tube)
        // ---- the underbody (the inner block: seen from below on the lift; nothing lower than the sills). A tube-framed racer of the 1950s:
        // two main tubes with their cross tubes under a flat alloy floor, the finned sump and the gearbox's belly along the middle, the prop
        // shaft half sunk in the floor to the differential, a half shaft to each rear hub, trailing arms and lower wishbones; the pipe from the
        // collector across to the left, to the stock one under the door; the tank across the tail, its neck up to the big filler. Over the rear axle the floor is raised, the
        // boot's floor on it. Visoki: the brake and the fuel lines, the tank's straps, the joints, the sump's plug, the steering rack ----
        K.part('body', () => { const U = {}, hi = K.hi, PAN = [0.3, 0.31, 0.33], AX = [0.12, 0.12, 0.13], FR = [0.16, 0.165, 0.18], IR = [0.24, 0.25, 0.27], CU = [0.52, 0.38, 0.22];
          const dn = (x0, x1, y, a0, b0, a1, b1, col) => face([[x0, y, a0], [x1, y, a1], [x1, y, b1], [x0, y, b0]], col || PAN, [0, -1, 0], U);   // (a floor from below: z a..b at x0, at x1)
          const wall = (x, y0, y1, w, dir, col) => face([[x, y0, -w], [x, y0, w], [x, y1, w], [x, y1, -w]], col || AX, [dir, 0, 0], U);
          const tube = (a, b, r, col, n) => K.bar(a, b, r, col, { n: n || 4 });
          const half = (x0, x1, y, z, r, col) => { const q = [[z - r, y], [z - r * 0.5, y - r], [z + r * 0.5, y - r], [z + r, y]];   // (the lower half of a tube along x, under the floor)
            for (let i = 0; i < 3; i++) { const [a, b] = [q[i], q[i + 1]]; face([[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], col, [0, -1, (i - 1) * 0.5], U); } };
          // the floor: the cockpit's, the engine bay's between the wheels, the nose's; the raised one over the rear axle, the tail's
          dn(-0.715, 0.27, 0.196, -0.755, 0.755, -0.748, 0.748); dn(0.25, 0.775, 0.197, -0.748, 0.748, -0.755, 0.755);
          dn(0.765, 1.54, 0.2, -0.585, 0.585, -0.585, 0.585); dn(1.54, 1.7, 0.226, -0.75, 0.75, -0.722, 0.722); dn(1.7, 1.86, 0.226, -0.722, 0.722, -0.636, 0.636); dn(1.85, 1.97, 0.243, -0.51, 0.51, -0.47, 0.47); wall(1.54, 0.2, 0.226, 0.585, 1, PAN);
          wall(-0.715, 0.196, 0.46, 0.585, -1); dn(-1.5, -0.715, 0.46, -0.585, 0.585, -0.585, 0.585, AX); wall(-1.5, 0.215, 0.46, 0.585, 1); dn(-1.8, -1.5, 0.232, -0.755, 0.755, -0.765, 0.765); dn(-1.95, -1.8, 0.232, -0.575, 0.575, -0.755, 0.755);
          face([[-1.5, 0.466, -0.585], [-0.72, 0.466, -0.585], [-0.72, 0.466, 0.585], [-1.5, 0.466, 0.585]], [0.17, 0.17, 0.18], [0, 1, 0], U); wall(-1.504, 0.2, 0.466, 0.7, -1, [0.17, 0.17, 0.18]);   // (the boot's floor over the axle, its step)
          for (const sd of [-1, 1]) {
            for (const [x, t, d, w] of [[0.772, 0.772, 1, 0.765], [1.538, 1.538, -1, 0.75], [-0.715, -0.765, -1, 0.77], [-1.5, -1.5, 1, 0.77]])   // (the wheel wells' ends down to the floor, below the arches)
              face([[x, 0.196, sd * 0.56], [x, 0.196, sd * w], [t, 0.325, sd * w], [t, 0.325, sd * 0.56]], AX, [d, 0, 0], U);
            for (const [x0, y0, x1, y1] of [[0.3, 0.205, 0.45, 0.235], [0.45, 0.235, 0.6, 0.285], [0.6, 0.285, 0.772, 0.325]])   // (the floor's side up to the sill, rising to the arch)
              face([[x0, 0.196, sd * 0.745], [x1, 0.196, sd * 0.745], [x1, y1, sd * 0.755], [x0, y0, sd * 0.745]], AX, [0, 0, sd], U);
          }
          // the frame: the two main tubes (whole under the raised floor, over the floor's line elsewhere), the cross tubes
          for (const sd of [-1, 1]) { half(-0.715, 1.74, 0.205, sd * 0.325, 0.03, FR); tube([-0.715, 0.205, sd * 0.325], [-1.5, 0.205, sd * 0.325], 0.03, FR, 5); }
          for (const x of [1.6, 0.64]) dn(x - 0.025, x + 0.025, 0.1795, -0.32, 0.32, -0.32, 0.32, FR);
          tube([-0.8, 0.205, -0.325], [-0.8, 0.205, 0.325], 0.025, FR);
          // the sump with its fins, the gearbox's belly, the prop shaft
          dn(0.7, 1.12, 0.181, -0.13, 0.13, -0.13, 0.13, AL); for (const sd of [-1, 1]) face([[0.7, 0.181, sd * 0.13], [1.12, 0.181, sd * 0.13], [1.12, 0.2, sd * 0.15], [0.7, 0.2, sd * 0.15]], AL, [0, -0.5, sd], U);
          for (const [x, d] of [[0.7, -1], [1.12, 1]]) face([[x, 0.181, -0.13], [x, 0.181, 0.13], [x + d * 0.02, 0.2, 0.15], [x + d * 0.02, 0.2, -0.15]], AL, [d, -0.5, 0], U);
          for (const z of hi ? [-0.09, -0.045, 0, 0.045, 0.09] : [-0.07, 0, 0.07]) dn(0.73, 1.09, 0.1795, z - 0.008, z + 0.008, z - 0.008, z + 0.008, IR);
          K.cyl([0.53, 0.37, 0], [0.3, 0.33, 0], 0.15, AL, { n: 6, r2: 0.09, capA: null, capB: null });   // (the bell housing behind the block)
          face([[0.6, 0.182, -0.12], [0.24, 0.182, -0.065], [0.24, 0.182, 0.065], [0.6, 0.182, 0.12]], AL, [0, -1, 0], U); dn(-0.02, 0.24, 0.1815, -0.05, 0.05, -0.065, 0.065, IR);
          half(-0.715, -0.02, 0.2, 0, 0.022, HX); tube([-0.715, 0.2, 0], [-1.02, 0.3, 0], 0.024, HX);
          // the differential, a half shaft to each hub, the rear trailing arms; the front lower wishbones
          K.box(-1.14, 0.22, 0, 0.24, 0.18, 0.2, 0, IR, AL);
          for (const sd of [-1, 1]) { tube([-1.14, 0.32, sd * 0.09], [-1.14, 0.33, sd * 0.66], 0.022, HX);
            tube([-0.73, 0.235, sd * 0.42], [-1.13, 0.27, sd * 0.625], 0.018, IR, 3);
            face([[0.98, 0.186, sd * 0.36], [1.32, 0.186, sd * 0.36], [1.17, 0.19, sd * 0.62], [1.13, 0.19, sd * 0.62]], IR, [0, -1, 0], U); }
          // the pipe across, from the collector's foot to the stock one under the left door
          if (!K.fitted.auspuh) { tube([0.45, 0.2, 0.25], [0.45, 0.2, -0.45], 0.028, HX, 5); tube([0.45, 0.2, -0.45], [0.345, 0.2, -0.74], 0.028, HX, 5); }   // (the garage's exhaust: back under the floor instead)
          // the tank across the tail and its neck up to the filler
          K.box(-1.7, 0.2, 0, 0.34, 0.2, 0.9, 0, AL);
          K.bar([-1.6, 0.39, 0.36], [-1.52, 0.862, 0.36], 0.04, RB, { n: 5 });
          if (!hi) return;
          tube([1.05, 0.186, -0.285], [-0.7, 0.186, -0.285], 0.006, CU, 3); tube([-0.7, 0.186, -0.285], [-1.1, 0.27, -0.1], 0.006, CU, 3);   // (the brake lines)
          for (const sd of [-1, 1]) tube([-1.1, 0.27, sd * 0.1], [-1.12, 0.29, sd * 0.6], 0.006, CU, 3);
          tube([-1.54, 0.24, 0.37], [0.68, 0.186, 0.37], 0.007, AL, 3);   // (the fuel line)
          for (const x of [-1.8, -1.6]) dn(x - 0.02, x + 0.02, 0.1985, -0.45, 0.45, -0.45, 0.45, FR);   // (the tank's straps)
          for (const sd of [-1, 1]) K.cyl([-1.14, 0.327, sd * 0.52], [-1.14, 0.328, sd * 0.59], 0.042, DK, { n: 5, r2: 0.028, capA: null, capB: null });   // (the half shafts' joints)
          K.cyl([0.78, 0.181, 0.105], [0.78, 0.174, 0.105], 0.018, HX, { n: 5, capA: null, capB: HX });   // (the sump's plug)
          tube([1.4, 0.196, -0.5], [1.4, 0.196, 0.5], 0.014, HX);   // (the steering rack)
          for (const x of [-0.45, 0.05]) for (const sd of [-1, 1]) dn(x - 0.018, x + 0.018, 0.188, sd * 0.35, sd * 0.7, sd * 0.35, sd * 0.7, FR);   // (the body's outriggers)
        }, { noCrush: true, inner: true });
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: mounts)
      },
    },
  });
})();
