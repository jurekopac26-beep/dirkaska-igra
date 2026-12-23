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
    // (the dark socket with them); the rims. 34 of the 38 (docs/deli.md, Klasika): no sunroof, roof scoop or louvres (an open car without
    // a rear window), no exhaust (its short pipe under the left door is its own, none at the tail)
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
        rear: { x: -1.981, y: 0.32, z: 0.42, part: 'bumperR' }, mirror: { x: 0.1605, y: 0.925, z: 0.675, w: 0.06, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.98, 0.4, 0.33], nose: [1.925, 0.45], intake: [1.983, 0.36, 0.74, 0.1], roof: [0.12, 0.5, 0.995], pod: [1.98, 0.29, 0.54, 0.45], foot: 0.33, part: 'bumperF' },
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
      ogledala: { x: 0.14, y: 0.94, z: 0.675, w: 0.04, h: 0.05, d: 0.08, z0: 0.63 },
      vrata: { x: [-0.55, 0.23], y: [0.31, 0.66], handle: [-0.45, 0.62, 0.812, 0.12, 0.025], win: null },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },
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
      filter_zraka: { x: 0.82, y: 0.5, z: -0.37 }, akumulator: { x: 1.0, y: 0.21, z: 0.42 }, turbo: { x: 1.22, y: 0.35, z: 0.18 }, cip: { x: 0.62, y: 0.68, z: 0.15 },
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
        K.cyl([0.35, 0.2, -0.74], [-0.45, 0.2, -0.84], 0.04, CH, { n: 6, part: 'body' });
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
        // ---- inside (seen once a part is off): the straight six under the bonnet with its three carburettors, the radiator behind the mouth ----
        K.engine(0.85, 0.32, 0, { l: 0.78, w: 0.4, h: 0.36, inner: true, col: [0.42, 0.44, 0.48], cover: CH });
        for (const x of [0.62, 0.85, 1.08]) K.cyl([x, 0.56, -0.22], [x, 0.62, -0.26], 0.05, CH, { n: 6, inner: true, part: 'body' });
        K.box(1.84, 0.28, 0, 0.06, 0.34, 0.8, 0, [0.12, 0.12, 0.13], null, false, { inner: true, part: 'body' });
        for (const sd of [-1, 1]) K.box(1.2, 0.2, sd * 0.57, 0.74, 0.5, 0.04, 0, D, null, true, { inner: true, part: 'body' });   // (the inner wings: no tyre in the bay)
        for (const id of ['akumulator', 'filter_zraka', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: mounts)
      },
    },
  });
})();
