/* Vehicle 'lastovka' — LASTOVKA: a modern touring coach, twelve metres in one piece (docs/titan-cisterna.md, »Novi tovornjaki«). No
   trailer: one rigid body on three axles (the steered front one, the driven twin-tyred one, a tag axle behind it: the look's), the longest
   single body in the game (Core lets a body be up to 13 m long for it; the garage shows a vehicle longer than 6.4 m scaled down to 6.4 m,
   Render.garageK, so its room, its chamber and its robots stay as they are for every other car). The look: a tall box with rounded ends,
   a light blue-grey band of glass down both sides and round the nose, a two-leaf glass door behind the nose on the right, a white sweep low on the sides, the luggage bays' seams, mirrors on arms from
   the roof's front corners, an air-conditioning unit on the roof's front, and the passengers' luggage on a rack over the rest of the
   roof: suitcases, a trunk, duffel bags, a rolled mat (they go as one part in a hard hit: 'luggage'). No spare tyre
   (docs/avti-kolibri.md), no names, no lettering. L 12.00 W 2.55 H 3.52 (4.05 with the luggage), axles 3.40 ahead of and 3.20 and 4.55
   behind the middle (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const LAMP = [[-0.19, -0.07], [0.19, -0.07], [0.19, 0.07], [-0.19, 0.07]];   // (the head lamps' outline: the garage's options in it)
  const TAG = -4.55;                                                           // (the tag axle behind the driven one)
  // the luggage on the rack (m: [x, z, long, tall, across, colour, turned]; each stands on the rack's slats), the bags lying on it ([a, b, r, colour])
  const RACK = { x0: -3.5, x1: 2.5, hz: 0.95, y: 3.56, rail: 3.78 };
  const CASES = [
    [2.05, -0.45, 0.75, 0.28, 0.5, 0xb5332e, 0.06], [2.0, 0.44, 0.8, 0.3, 0.56, 0x26406e, -0.05], [1.15, -0.42, 0.7, 0.46, 0.44, 0x7a5232, 0], [1.1, 0.46, 0.85, 0.26, 0.6, 0x5d6b3a, 0.04],
    [0.15, 0, 0.92, 0.34, 1.3, 0xb89a6a, 0], [-0.85, -0.48, 0.7, 0.42, 0.5, 0xd9a520, -0.07], [-0.8, 0.45, 0.76, 0.25, 0.56, 0x7d8288, 0.05], [-1.8, -0.42, 0.8, 0.3, 0.55, 0x222326, 0.03],
  ];
  const TOP = [[-0.8, 0.45, 0.5, 0.2, 0.4, 0x2f7f7a, 0.3, 0.25], [1.12, 0.46, 0.5, 0.18, 0.36, 0xc9c4b8, -0.2, 0.26]];   // (a small case on a bigger one: its last number how high over the slats)
  const BAGS = [[[-1.8, 0.17, 0.1], [-1.8, 0.17, 0.82], 0.18, 0x3566a8], [[-3.2, 0.16, -0.42], [-2.4, 0.16, -0.42], 0.17, 0xd9702a], [[-2.45, 0.12, 0.5], [-3.2, 0.12, 0.5], 0.12, 0x4f8a4a], [[-2.5, 0.15, 0.02], [-3.1, 0.15, 0.06], 0.15, 0x8a2f5a]];

  VEHICLE_DEFS.push({
    id: 'lastovka', name: 'LASTOVKA', cat: 'tovornjaki', ord: 8, drive: 'FR',
    desc: 'Turistični avtobus, dvanajst metrov v enem kosu, s prtljago potnikov na strehi.',
    phys: { mass: 11000, a: 3.4, b: 3.2, kI: 2.4, kw: 820, redline: 2800, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 3.42, rw: 0.55, cDrag: 0.65, len: 12.0, wid: 2.5, steerMax: 0.55,
      tracK: 0.55, brakeK: 0.7, spinK: 0.4, dmgK: 0.6, vLim: 132, sway: 1.4, landV: 13 },   // (the TITAN's engine, gearbox and tyres under a body more than twice as heavy and long)
    arc: { amax: 1.34, kv: 1.8, rmin: 12 },
    csp: { bx: 0.12, coast: -0.06, thr: -0.01, liftP: 0.04, pwr: 0.04, out: 1.2, turn: 0.75, w: 0.92, tv: 1.2 },   // (the TITAN's)
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    expect: { t100: [7.13, 7.89], vmax: [126, 134], latG: [1.7, 1.8], d100: [30.5, 33.7] },
    price: 78000, pk: 'open', tank: 300, field: ['lastovka'], fieldN: 4,   // (4 of its own, no others: twelve metres each, the phone's budget)
    snd: { kind: 'diesel', hz: 0.9, turbo: 0.7, loud: 1.3 },
    partNames: { luggage: 'roof luggage', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // its breaking parts: the two bumpers, the mirrors on their arms, the lamps (the head lamps on the front bumper, they go with it),
    // the luggage on the roof (one piece: a hard hit on the nose throws it off its rack)
    parts: { set: 'none', ht: 3.6, y0: 0.6,
      extra: {
        bumperF: { y: 0.75, h: 0.2 }, bumperR: { y: 0.62 },
        mirrorL: { z: 2, lx: 1.035, lz: -0.97, y: 2.7, r: 0.3 }, mirrorR: { z: 3, lx: 1.035, lz: 0.97, y: 2.7, r: 0.3 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.3, h: 0.08, lx: 1.0, lz: -0.7, y: 0.9, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.3, h: 0.08, lx: 1.0, lz: 0.7, y: 0.9, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.36, h: 0.05, lx: -1.0, lz: -0.84, y: 1.3 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.36, h: 0.05, lx: -1.0, lz: 0.84, y: 1.3 },
        luggage: { z: 0, th: 0.8, m: 14, rW: 0.5, h: 0.25, lx: -0.173, lz: 0.07, y: 3.73 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the roof's rear edge, behind the rack (a truck's size: s); the
    // head lamps in the place of the stock ones on the front bumper (every option in their outline, LAMP), in the lamps' parts; the rims
    // (the truck's tyres kept); the grille in the bumper's face between the lamps; the tail lamps in the place of the tall stock ones;
    // the brakes, the nuts, the paint, the light under the body, the tyres
    mounts: {
      krilo: { x: -5.55, w: 1.0, part: 'body', s: 2 },
      zarometi: { x: 6.032, y0: 0.9, lean: 0, zc: 0.88, yc: 0.9, s: 0.95, hosts: ['headL', 'headR'], shape: LAMP, bulge: 0, ringW: 0.008 },
      platisca: {},
      maska: { x: 6.032, y0: 0.62, lean: 0, yc: 0.62, w: 1.36, h: 0.18, comb: 2, part: 'bumperF' },
      zadnje_luci: { x: -5.99, zc: 1.05, yc: 1.3, w: 0.14, h: 0.3, s: 1.2, shape: [[-0.07, -0.35], [0.07, -0.35], [0.07, 0.35], [-0.07, 0.35]], hosts: ['tailL', 'tailR'] },
      zavore: { s: 1 }, matice: { k: 10, r: 0.24 },
      barva: {}, luc_pod_avtom: {}, gume: {},
      // the rest of the garage's places (the user's: every vehicle with all of them). In front: the indicators in the bumper beside the
      // lamps, the auxiliary lamps on the bumper and the roof's front edge, the truck's kit (the bumper's lip, the skirts between the
      // axles), the flap's hatches under the windscreen (the engine is at the rear: no bonnet)
      zmigavci: { front: { x: 6.032, y: 0.73, z: 0.92, w: 0.32, h: 0.1, part: 'bumperF' }, side: { x: 5.1, y: 1.3, z: 1.272, host: 'body' }, rear: { x: -6.004, y: 1.8, z: 1.05, part: 'body' } },
      relijske_luci: { bumper: [6.032, 0.51, 0.2], nose: [5.986, 1.3], intake: [6.032, 0.62, 1.36, 0.18], roof: [5.24, 0.7], pod: [5.988, 1.7, 1.2, 0.6], foot: 1.1, part: 'bumperF' },
      aero: { truck: { lip: [5.86, 0.42, 1.15], face: 6.03, side: 1.24, skirt: [0.1, 5.0, 0.42, 0.5, 1.166, 0.05] }, partF: 'bumperF', parts: ['body', 'body'] },
      hauba: { hatch: { x: 6.003, y: [1.46, 1.53], low: [1.14, 1.23], w: 0.9 }, part: 'body' },
      // the roof: the skylights along both edges beside the rack and one ahead of it, before the air conditioning; the aerials on the
      // roof behind the rack; the raised air intake up the rear corner, to the engine; the louvres over the rear window
      streha: { deck: true, x: [-3.4, 3.04], front: 2.6, z: [0.99, 1.15], num: [-3.4, 2.5, 0.96], part: 'body' },
      antena: { x: -3.85, z: 0, fin: [-3.85, 0], front: [4.7, 0.99], whip: 1.9, part: 'body' },
      stresna_zajemalka: { snorkel: { x: -6.06, z: 1.02, y: [2.1, 3.7], r: 0.06 }, part: 'body' },
      zaluzije: { x0: -6.006, y0: 2.29, x1: -6.006, y1: 2.91, w: 0.96, part: 'body' },
      // the rear: the exhaust under the bumper, the boot's trims over the engine's cover, the tow points; the flaps behind the front
      // wheels and behind the tag axle
      auspuh: { x: -6.03, y: 0.33, z: 0.7, r: 0.05, len: 0.2, part: 'body', drum: 0.485, drumX: -5.6, pipe: 0.5, pipeX: -4.4, valve: true, hang: 0.46 },
      prtljaznik: { x: [-6.0, -5.98], w: 0.8, face: [-6.008, 1.45, 2.1], part: 'body' },
      vlecne_kljuke: { f: [6.032, 0.5, 0], r: [-6.032, 0.6, 0.3], tube: [6.032, null] },
      lovilci_blata: { x: [2.72, -5.2], z: [0.92, 1.24], y: [0.5, 0.2], parts: ['body', 'body', 'body', 'body'] },
      // the sides: the mirrors hung on their arms (no door trims: the front door is a folding leaf of glass, with no skin and no handle), the fuel
      // cap at the rear, the calipers; the stripes along the roof beside the rack, the side ones and the decals between the white sweep and the front wheel; the sun strip across the windscreen's top
      ogledala: { x: 6.3, y: 2.77, z: 1.26, w: 0.13, h: 0.46, d: 0.22, z0: 1.24, foot: false },
      soncni_pas: { x: [5.755, 5.86] }, zamasek: { x: -5.4, y: 1.1, z: 1.285, r: 0.06 }, celjusti: { r: [0.15, 0.27], a: [70, 125] },
      crte: { x: [[-5.85, 3.05], [5.12, 5.3]], w: 1.15, z: [0.98, 1.14], fit: true, sx: [-0.9, 2.0], sdx: 2.2, dy: 0.65, slash: 0.8 },
      nalepke: { side: [[2.13, 2.7]], y: [0.8, 1.42], hood: { x: [2.13, 2.7], z: [0.62, 0.82], side: true } },
      // hidden: beside the engine at the rear, on the truck's axles
      filter_zraka: { x: -5.06, y: 1.08, z: -0.15 }, akumulator: { x: -4.84, y: 1.13, z: 0.12 }, turbo: { x: -5.2, y: 1.13, z: 0.15, twin: [-0.12, 0.02] }, cip: { x: -5.4, y: 1.13, z: -0.15 },
      vzmeti: { in: 0.58, top: 0.88, seat: 0.6 }, amortizerji: { in: 0.58, top: 0.92 }, stabilizatorji: { at: [[3.28, 0.75, 0.41], [-3.08, 0.75, 0.41]] }, dim_gum: {}, zatemnitev: {},
    },
    look: {
      body: { len: 12.0, wid: 2.55, roofY: 3.52,
        secs: [[-6.0, 1.2, 0.45, 1.6, 1.12, 3.2, 0.1, 'b', 0.25], [-5.85, 1.27, 0.4, 1.6, 1.2, 3.38, 0.14, 'r', 0.25], [5.3, 1.27, 0.4, 1.6, 1.2, 3.38, 0.14, 'gf', 0.25],
          [5.75, 1.25, 0.4, 1.4, 1.15, 3.1, 0.1, 'gf', 0.25], [6.0, 1.2, 0.45, 1.0, 1.08, 2.2, 0.06, 'b', 0.25]],
        eye: { x: 5.2, y: 2.3, near: 0.25, tilt: 0.08, style: 'closed' }, decalX: -4.6, decalY: 3.53, decalRz: 0, decalS: 1.1 },
      wheels: { style: 'truck', w: 0.32, wR: 0.32, gap: 0.08, rim: [0.8, 0.81, 0.83], dual: true },
      regions: 'none',
      build(K) {
        const P = K.paint, WH = [0.93, 0.93, 0.92], G = [0.32, 0.4, 0.48], DG = [0.42, 0.52, 0.6], D = [0.16, 0.16, 0.17], SV = [0.75, 0.76, 0.78], RK = [0.62, 0.63, 0.66];
        // the body: the paint, the light blue-grey glass band down the sides and round the nose (the user's of 26. 11. 2026, tovornjaki-26-11), white under the glass on the sides
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return D;
          if (kind === 'r') return e === 1 || e === 7 ? P : e === 2 || e === 6 ? G : WH;
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          return P;
        }, { caps: { front: { col: P, low: 'body', high: 'body' }, rear: { col: P, low: 'body', high: 'body' } }, arches: [{ x: K.fx }, { x: K.rx }, { x: TAG }] });
        L.decal.side([[-5.8, 1.5], [5.6, 1.5], [5.6, 1.56], [-5.8, 1.56]], SV, null, 0.008);    // a silver line under the glass
        L.decal.side([[-5.8, 0.72], [-1.0, 0.72], [1.6, 1.38], [-5.8, 1.38]], WH, null, 0.008); // the white sweep low on the sides
        // the front door (right), on the side's own face from the body's lower edge up into the glass band: a dark frame, in it two glass
        // leaves (their rubber edges and the seam between them the frame's), a kick plate and a sill at the foot of each
        L.decal.side([[4.27, 0.41], [5.23, 0.41], [5.23, 1.6], [4.27, 1.6]], D, [1], 0.014); L.decal.band([[4.27, 0], [5.23, 0], [5.23, 0.72], [4.27, 0.72]], D, [1], 0.014);
        for (const [a, b] of [[4.33, 4.725], [4.775, 5.17]]) {
          L.decal.side([[a, 0.8], [b, 0.8], [b, 1.6], [a, 1.6]], DG, [1], 0.02); L.decal.band([[a, 0], [b, 0], [b, 0.68], [a, 0.68]], DG, [1], 0.02);
          L.decal.side([[a, 0.53], [b, 0.53], [b, 0.75], [a, 0.75]], P, [1], 0.02); L.decal.side([[a, 0.43], [b, 0.43], [b, 0.48], [a, 0.48]], SV, [1], 0.02);
        }
        K.part('body', () => {
          for (const sd of [-1, 1]) for (const x of [-2.4, -0.9, 0.6, 2.1]) K.rect(x, 0.95, sd * 1.282, 0.02, 0.8, D, { dir: sd < 0 ? '-z' : 'z' });   // the luggage bays' seams
          for (const sd of [-1, 1]) K.bar([4.75 + sd * 0.09, 1.1, 1.315], [4.75 + sd * 0.09, 1.75, 1.3], 0.014, SV, { n: 4 });   // the front door's two grab handles, either side of its seam
          K.rect(-6.005, 2.6, 0, 1.9, 0.6, G, { dir: '-x' }); K.rect(-6.005, 1.0, 0, 1.5, 0.5, D, { dir: '-x' });   // the rear window, the engine's grille
          K.rect(5.5, 3.25, 0, 1.6, 0.18, [0.02, 0.02, 0.02], { dir: 'x' });   // the route display (dark, no lettering)
          K.box(4.1, 3.45, 0, 2.0, 0.18, 1.7, 0, WH);   // the air conditioning on the roof's front
          for (const id of ['krilo', 'streha', 'antena', 'stresna_zajemalka', 'zaluzije', 'zmigavci', 'relijske_luci', 'aero', 'hauba', 'auspuh', 'prtljaznik', 'vlecne_kljuke', 'lovilci_blata', 'soncni_pas', 'zamasek', 'celjusti', 'crte', 'nalepke']) K.deli(id, () => {});   // (the garage's in their places: mounts; none stock)
          // the rack: the slats across the roof, a rail round them on short posts
          for (let x = RACK.x0 + 0.25; x < RACK.x1; x += 1.1) K.box(x, RACK.y - 0.05, 0, 0.06, 0.05, RACK.hz * 2, 0, RK);
          for (const sd of [-1, 1]) {
            K.bar([RACK.x0, RACK.rail, sd * RACK.hz], [RACK.x1, RACK.rail, sd * RACK.hz], 0.022, RK, { n: 4 });
            for (let x = RACK.x0; x <= RACK.x1 + 0.01; x += 1.5) K.bar([x, 3.42, sd * RACK.hz], [x, RACK.rail, sd * RACK.hz], 0.02, RK, { n: 4 });
          }
          for (const x of [RACK.x0, RACK.x1]) K.bar([x, RACK.rail, -RACK.hz], [x, RACK.rail, RACK.hz], 0.022, RK, { n: 4 });
        });
        // the passengers' luggage on it: the suitcases and the trunk (two straps over it), small cases on two of them, the bags and a rolled mat
        K.part('luggage', () => {
          for (const [x, z, lx, ly, lz, col, rot] of CASES) K.box(x, RACK.y, z, lx, ly, lz, rot, K.rgb(col));
          for (const [x, z, lx, ly, lz, col, rot, up] of TOP) K.box(x, RACK.y + up, z, lx, ly, lz, rot, K.rgb(col));
          for (const x of [-0.1, 0.4]) K.box(x, RACK.y, 0, 0.05, 0.35, 1.32, 0, D);
          for (const [a, b, r, col] of BAGS) K.cyl([a[0], RACK.y + a[1], a[2]], [b[0], RACK.y + b[1], b[2]], r, K.rgb(col), { n: 8, r2: r * 0.92 });
        });
        // the front: the bumper with the grille and the lamps in its face
        K.part('bumperF', () => {
          K.box(6.0, 0.42, 0, 0.06, 0.66, 2.3, 0, D);
          K.deli('maska', () => K.grille(6.032, 0.62, 0, 1.36, 0.18, { slats: 3, slatCol: [0.4, 0.41, 0.44], frame: null }));   // (the garage's grille in its place: mounts.maska)
        });
        // each lamp in its black panel a part of its own (headL, headR); the garage's in their place (mounts.zarometi)
        for (const sd of [-1, 1]) K.rect(6.032, 0.9, sd * 0.88, 0.44, 0.2, [0.02, 0.02, 0.02], { dir: 'x', host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(6.035, 0.9, sd * 0.88, 0.08, { shape: 'rect', w: 0.38, h: 0.14, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // the mirrors on their arms from the roof's front corners
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'mirrorL' : 'mirrorR', () => {
          K.bar([5.85, 3.15, sd * 1.12], [6.3, 2.95, sd * 1.25], 0.03, D, { n: 4 });
        });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.part(sd < 0 ? 'mirrorL' : 'mirrorR', () => K.box(6.3, 2.4, sd * 1.25, 0.08, 0.55, 0.2, 0, D)); });   // (the garage's housings on the same arms: mounts.ogledala)
        // the rear: the bumper, the tall tail lamps
        K.part('bumperR', () => K.box(-6.0, 0.44, 0, 0.06, 0.36, 2.3, 0, D));
        for (const sd of [-1, 1]) K.rect(-6.008, 1.3, sd * 1.05, 0.2, 0.78, [0.02, 0.02, 0.02], { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' });   // (each lamp's black panel a part of its own: tailL, tailR)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-6.012, 1.3, sd * 1.05, 0.14, 0.7, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        // the tag axle's tyres (the body's own, 6 cm off the road: the body leans and sinks with them, down on them with its wheels off)
        for (const sd of [-1, 1]) K.tyre(TAG, K.M.rw + 0.06, sd * K.hw, { axis: 'z', face: sd, hi: true, style: 'truck', w: 0.32 });
        // ---- inside (seen once a part is off): the driver's seat, the dashboard, the wheel; the rows of double seats either side of the
        // aisle; the engine at the rear ----
        const IN = { inner: true, part: 'body' };
        K.seat(4.75, 1.5, -0.62, { w: 0.55, back: 0.8 });
        K.box(5.45, 1.3, 0, 0.35, 0.4, 2.1, 0, D, null, false, IN);
        K.cyl([5.24, 1.76, -0.62], [5.16, 1.88, -0.62], 0.23, [0.1, 0.1, 0.11], { n: 8, inner: true, part: 'body' });
        for (let x = 3.0; x > -4.5; x -= 1.2) for (const sd of [-1, 1]) K.seat(x, 1.72, sd * 0.68, { w: 0.92, back: 0.75, col: [0.22, 0.34, 0.5] });
        K.engine(-5.2, 0.6, 0, { l: 1.0, w: 0.9, h: 0.6, inner: true });
        // the frame under the floor, the engine bay's front wall (the hidden parts' places)
        for (const sd of [-1, 1]) K.box(0.5, 0.62, sd * 0.45, 9.6, 0.28, 0.09, 0, [0.2, 0.2, 0.21], null, false, IN);
        K.box(-4.36, 0.48, 0, 0.04, 1.1, 1.7, 0, [0.3, 0.3, 0.32], null, false, IN);
        for (const id of ['filter_zraka', 'akumulator', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: beside the engine, on the axles)
      },
    },
  });
})();
