/* Vehicle 'pescenjak' — PEŠČENJAK: a desert marathon-rally buggy, mid-engined. Signature features: 1) an exposed tube frame with a low
   body around it, 2) two spare wheels standing behind the cabin, 3) a tall air snorkel beside the roof, 4) huge long-travel wheels in
   open arches, 5) a roof light pod and a flat nose. L 4.60 W 2.30 H 1.85, wheelbase 2.90, overhangs F 0.82 R 0.88 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in each side's black pod in the nose (in place of its two round lamps; the pod's black a frame round it; u out
  // from the car's middle, v up; metres round z 0.465, y 0.73): every option takes this outline
  const POD = [[-0.21, -0.08], [0.21, -0.08], [0.21, 0.08], [-0.21, 0.08]];
  VEHICLE_DEFS.push({
    id: 'pescenjak', name: 'PEŠČENJAK', cat: 'teren', ord: 1, drive: 'MR',
    desc: 'Puščavski buggy za maratonske relije: cevni okvir, rezervni kolesi in dihalka.',
    phys: { mass: 1500, a: 1.48, b: 1.42, kI: 1.3, kw: 260, redline: 6500, idle: 800, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 6.97, rw: 0.45, cDrag: 0.6, len: 4.6, wid: 2.3, steerMax: 0.62,
      tracK: 0.9, brakeK: 0.85, spinK: 0.6, loose: 1.3, looseDrag: 0.4, landV: 20, landK: 0.5, sway: 1.7, dmgK: 0.8 },
    arc: { amax: 1.55, kv: 1.85, rmin: 5.4 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.08, pwr: 0.06, out: 1.15, turn: 0.9, w: 0.95, tv: 1.15 },   // (the MR layer: quick turn-in, lift rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 7, grip: 4, weight: 5, drift: 9 },
    price: 55000, pk: 'ppo', field: ['pescenjak'],
    // (its one pane (the windscreen; a tube frame, open sides, no rear window); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.35, lz: 0, k: 'W' }],
    snd: { kind: 'v8', hz: 0.85, loud: 1.2 },
    expect: { t100: [3.75, 4.4], vmax: [181, 192], latG: [1.98, 2.08], d100: [25.9, 28.6] },
    partNames: { nose: 'front panel', cover: 'engine cover', spareL: 'spare wheel', spareR: 'spare wheel', snorkel: 'snorkel', headL: 'left head lamps', headR: 'right head lamps',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate' },
    parts: { set: 'none', ht: 1.85, y0: 0.45,
      extra: {
        nose: { z: 0, th: 0.55, m: 6, rW: 0.35, h: 0.21, lx: 0.93, lz: 0, f: 0.24 },
        cover: { z: 1, th: 0.72, m: 9, rW: 0.38, h: 0.23, lx: -0.52, lz: 0, f: 0.42 },
        fenderL: { lz: -0.77, y: 0.95, h: 0.12 }, fenderR: { lz: 0.77, y: 0.95, h: 0.12 },   // (the standard entries; their ranges' middles, how thick they lie: a
        quarterL: { lx: -0.66, lz: -0.78, y: 0.89, h: 0.27 }, quarterR: { lx: -0.66, lz: 0.78, y: 0.89, h: 0.27 },   // fender with the top's edge, a rear one with its flap)
        spareL: { z: 2, th: 0.65, m: 10, r: 0.42, h: 0.3, lx: -0.22, lz: -0.79, f: 0.43, spare: 1 },   // (the spare wheels: Core's spare, they wobble
        spareR: { z: 3, th: 0.65, m: 10, r: 0.42, h: 0.3, lx: -0.22, lz: 0.79, f: 0.43, spare: 1 },    // from 50 % of the damage, off at 80 %)
        snorkel: { z: 3, th: 0.5, m: 2, r: 0.25, h: 0.1, lx: 0.34, lz: 0.77, f: 0.77 },
        // (as KOLIBRI's: each side's black pod with its two lamps a part of its own, mounted on the nose panel (it goes with it); a hit on its
        // corner knocks it out. The tail lamps in their black surrounds likewise; the number plate on the tail)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 1.0, lz: -0.4, y: 0.73, on: 'nose' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 1.0, lz: 0.4, y: 0.73, on: 'nose' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: -0.49, y: 0.83 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -1.0, lz: 0.49, y: 0.83 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.15, h: 0.02, lx: -1.0, lz: 0.05, y: 0.68 },
      },   // (where the look has them: each entry at its range's centroid, the debris flies off from there)
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the engine cover's spine at its tail (top: the spine's crest), in
    // the cover (it goes with it); the head lamps in the nose's black pods (every option in their outline, POD, the pod round it), in the
    // lamps' parts; the rims
    mounts: {
      krilo: { x: -2.08, w: 0.38, part: 'cover', top: [[-2.24, 1.08], [-0.07, 1.34]] },
      zarometi: { x: 2.304, y0: 0.73, lean: 0, zc: 0.465, yc: 0.73, s: 0.6, hosts: ['headL', 'headR'], shape: POD, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit's lip under the flat nose's foot (in a little: the skid plate under it), the
      // canards on its corners, the skirts along the cockpit's sills (short of the front arch: the front flaps ahead of them clear of
      // the flares), the rear lips and the diffuser under the frame's bumper tube and the tail's skid plate, the flares on the fenders
      // (the sills narrower: wsF, wsR; archIn < 0: their inner edge on the band round the open arch); the bonnet's top over the front
      // deck between the vents (in the nose panel: it droops with it); the grille in the intake between the pods; the indicators beside
      // the pods, the repeaters on the front fenders behind the arches (under the flares when they are fitted), the rear ones under the
      // tail lamps, the mirrors' fronts; the two extra lamps in front of the intake (over the lip, clear of the pods), four on a tube in
      // front of the pods, the LED bar under the intake, the roof bar in place of the light pod (y: the roof panel's, over the open
      // cage), the pod over the nose's edge: in the nose panel but the roof bar
      aero: { xf: 2.3, xr: -2.312, w: 0.78, yf: 0.52, yr: 0.53, sill: [-0.84, 0.83], ws: 0.96, wsF: 1.0, wsR: 1.03, archIn: -0.01, ys: 0.36, partF: 'nose', partR: 'body', exh: [-0.36, 0.05], lipIn: 0.04, canY: 0.54 },
      hauba: { x0: 1.02, x1: 2.26, w: 0.5, rel: true, part: 'nose' },
      maska: { x: 2.302, y0: 0.73, lean: 0, yc: 0.73, w: 0.32, h: 0.1, comb: 1, part: 'nose' },
      zmigavci: { front: { x: 2.301, y: 0.73, z: 0.745, w: 0.07, h: 0.1, part: 'nose' }, side: { x: 1.07, y: 0.9, z: 0.99, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.301, y: 0.72, z: 0.56, part: 'body' }, mirror: { x: 0.8505, y: 1.22, z: 0.97, w: 0.11 } },
      relijske_luci: { bumper: [2.296, 0.63, 0.12], nose: [2.27, 0.73], intake: [2.302, 0.61, 0.5, 0.05], roof: [0.62, 0.5, 1.66], pod: [2.26, 0.88, 1.06, 0.5], foot: 0.56, feet: 0.3, part: 'nose' },
      // (js/deli/zadaj.js) the tail lamps' room in the black surrounds (x: their lit faces 5 mm proud of them), wide: the design laid on
      // its side (its top out, s: the round lamps' size); the exhaust's tip on the left of the tail where the stock one is (the silencer
      // up in the tail's bay under the spine's floor over the skid plate, drum; the pipes forward to the engine; the centre exits off
      // the plate, mid: beside it on the left); no lid (the engine cover); the tow points at the nose's foot (behindLip: none in front
      // with the kit's lip, the strap and the hook down through it) and on the bumper tube (tube: no face behind it at the rear, no
      // arrow); the flaps behind the rear wheels a little behind the stock ones, the front ones behind the front wheels (both clear of the
      // flares' ends, the brackets too)
      zadnje_luci: { x: -2.285, zc: 0.56, yc: 0.83, w: 0.14, h: 0.3, s: 0.87, shape: [[-0.13, 0.07], [-0.13, -0.07], [0.13, -0.07], [0.13, 0.07]], hosts: ['tailL', 'tailR'] },
      auspuh: { x: -2.315, y: 0.66, z: 0.36, r: 0.05, len: 0.2, part: 'body', drum: 0.63, pipeX: -1.2, mid: 0.29 },
      vlecne_kljuke: { f: [2.3, 0.565, 0.44], r: [-2.312, 0.57, 0.3], tube: [2.3, null], behindLip: true, partF: 'nose', partR: 'body' },
      lovilci_blata: { x: [0.85, -2.05], z: [0.83, 1.13], y: [0.68, 0.22], parts: ['body', 'body', 'quarterL', 'quarterR'] },
      // (js/deli/streha.js) the aerial on the roof panel (y: its top, over the open cage: the main loft's top is the cockpit's sill); no
      // sunroof (an open cockpit), no roof scoop (the light pod on the roof's front, the snorkel the engine's intake), no louvres (no
      // rear window)
      antena: { x: 0.05, z: -0.6, fin: [0.0, 0], front: [0.56, 0.64], whip: 0.3, y: 1.663 },
      // (js/deli/bok.js) the mirrors where the stock ones are (no doors: the cage's door X); the brakes and the nuts on the wheels
      ogledala: { x: 0.82, y: 1.22, z: 0.97, w: 0.06, h: 0.11, d: 0.17, z0: 0.78 },
      zavore: { s: 1 },
      matice: { k: 6, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the front deck between the stock one and the vents (the roof panel and the
      // spine their own: none), along the cockpit's sides (dy: as low as its open top; the start numbers over them); the decals on the
      // cockpit's sides beside the number, on the deck ahead of the vents; the sun strip on the windscreen (a pane of its own); the fuel
      // cap on the cockpit's right side behind the seats (the tank behind them); the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.18, 0.38], x: [[1.03, 2.27]], sx: [-0.03, 0.93], dy: -0.02, slash: 0.8 },
      nalepke: { side: [[0.13, 0.34], [0.66, 0.9]], y: [0.66, 0.8], hood: { x: [1.75, 2.2], z: [0.15, 0.5] } },
      soncni_pas: { x: [0.625, 0.71], pane: [[0.625, 1.585, 0.34], [0.625, 1.585, 0.68], [0.96, 1.0, 0.39], [0.96, 1.0, 0.78]], part: 'body' },
      zamasek: { x: 0.05, y: 0.74, z: 0.98, r: 0.045 },
      celjusti: { r: [0.12, 0.21], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the engine bay behind the cabin under the cover's spine (closed over the engine): the
      // filter on the engine's left, the turbo beside its right (the twin's snails one a side), the intercooler behind it over the
      // gearbox, the battery and the control box ahead of the engine; the struts and bars at the wheels
      filter_zraka: { x: -0.6, y: 0.7, z: -0.37 }, akumulator: { x: -0.25, y: 0.7, z: 0.3 }, turbo: { x: -1.2, y: 0.7, z: 0.35, twin: [-0.7, 0], ic: [-1.52, 0.74, 0.2] }, cip: { x: -0.32, y: 0.7, z: -0.36 },
      vzmeti: { in: 0.2, top: 0.92 }, amortizerji: { in: 0.2, top: 0.92 }, stabilizatorji: { in: 0.2, floor: [0.4, 0.42] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the low body (its regions: the nose panel with the front deck's
    // middle; the deck's middle under the engine cover's spine; the front fenders, the rear ones with the deck's sides and the tail's
    // flanks (the quarters, their mudflaps with them): off, they bare the frame's front, the engine and the wheels), open over the cockpit
    // (an open top, lined in the outer shell); the tube frame over it and its rear bumper tube (in the stripe colour), the roof panel with
    // the light pod, the windscreen, the mirrors, the seats and the cabin (see 'inside' below) in 'body'; the engine cover's spine with its louvres, the
    // spare wheels in their bays behind the cabin, the snorkel up the right A-pillar, the blunt nose's lamps and skid plate in their
    // parts; the engine, the gearbox and the frame's front in the inner block. The livery: the paint, a stripe down the middle (bonnet,
    // roof, spine) and along the sides; the start number on the spine and on the cockpit's sides
    look: {
      frames: { unseen: '2300,609,547 2300,609,-547 2300,671,547 2300,671,-547' },   // (the nose's four triangles of no area)
      body: { len: 4.6, wid: 2.3, roofY: 1.66,
        //       x       w     yb    ybelt  wt    yt    cr     kind  tuck
        secs: [[-2.3, 0.78, 0.62, 0.9, 0.74, 0.95, 0.01, 'b', 0.08],      // the tail: narrow (the rear tyres stand out past it)
          [-2.16, 0.95, 0.54, 0.94, 0.91, 0.99, 0.01, 'b', 0.1],
          [-1.42, 1.04, 0.42, 0.96, 0.99, 1.02, 0.01, 'b', 0.1],          // over the rear axle: the rear fenders, the engine cover's spine between them
          [-0.9476, 1.04, 0.4, 0.96, 0.99, 1.02, 0.01, 'b', 0.1],         // the fenders' front face (at the arch's cut), down to the shelf
          [-0.8745, 1.0, 0.38, 0.68, 0.98, 0.7, 0, 'b', 0.18],            // the shelf behind the cabin: the spare wheels stand on it
          [-0.06, 1.0, 0.36, 0.68, 0.98, 0.7, 0, 'b', 0.2],
          [-0.03, 0.98, 0.36, 0.82, 0.96, 0.84, 0, 'r', 0.2],             // the cockpit: open over its sides (the cage over it); a tall dark sill
          [0.932, 0.98, 0.36, 0.84, 0.96, 0.86, 0, 'gf', 0.2],            // the firewall, just short of the front arch (the windscreen stands on the cowl)
          [1.0057, 0.98, 0.37, 0.92, 0.95, 1.0, 0.02, 'b', 0.1],          // the cowl
          [1.48, 1.04, 0.4, 0.98, 0.99, 1.03, 0.02, 'b', 0.1],            // the front fenders
          [1.9543, 0.97, 0.46, 0.9, 0.93, 0.96, 0.02, 'b', 0.1],          // the nose panel from here
          [2.24, 0.86, 0.5, 0.86, 0.83, 0.92, 0.02, 'b', 0.1],
          [2.3, 0.82, 0.52, 0.84, 0.79, 0.89, 0.01, 'b', 0.1]],            // the flat nose: a blunt face
        eye: { x: 0.2, y: 1.32, near: 0.2, tilt: 0.07, style: 'closed' },   // (under the roof panel: the pillars, the roof's edge, the cage's tubes)
        decalX: -1.5, decalY: 1.172, decalRz: 0.119, decalS: 0.9, decalPart: 'cover',   // (the start number on the engine cover's spine, over its stripe)
        engRear: true, cage: true, crush: { x0: 0.0, x1: 0.62, z: 0.68 },   // (the roof panel's footprint)
        engine: [-0.9, 0.94] },   // (the fire's and the smoke's seat: the V8's top under the cover's spine)
      wheels: { style: 'knob', w: 0.32, gap: 0.1, rim: [0.7, 0.71, 0.73] },
      // (budget.outer 2200, below: the open cockpit's cabin is in the outer shell: the dashboard with its dials, the wheel, the pedals, the levers, the buckets, the doors' cards over a car's 1400: the shell 1390 and the cabin 570, 1960 in all, so that the garage's largest part (+438 on Visoki) stays within Visoki's 2400; the inner block is the engine bay's and the underside's, 1279 / Visoki 1738)
      regions: 'none',
      // (the engine bay: the V8 with its manifolds, the radiator in the tail, the tanks and the hoses: the inner block over a car's 800;
      // Nastavitve · Detajli avtov: Visoki: the small parts on the engine in if (K.hi))
      hi: true, budget: { outer: 2200, inner: 1400 }, budgetHi: { inner: 1750 },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS;
        const DK = [0.11, 0.11, 0.12], FR = [0.2, 0.2, 0.22], AL = [0.58, 0.59, 0.62], SEAT = [0.13, 0.13, 0.14], RED = K.rgb(0xd8261c);
        // ---- the low body: open over the cockpit; the nose panel and the deck's middle under the spine (the cover's: off, it opens the
        //      engine bay) in their parts; the sills dark, black in the arches ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          const x = at.x;
          if (x > -0.03 && x < 0.932 && e >= 2 && e <= 6) return null;
          if (e === 0 || e === 8) return at.arch ? B : DK;
          if (e === 4 && x < -0.06) return DK;
          return P;
        }, { caps: { front: { col: P, colLow: DK, cut: 0.62, low: 'nose', high: 'nose' }, rear: { col: P, colLow: DK, cut: 0.72, low: 'body', high: 'body' } },
          regions: [{ part: 'nose', x: [1.9543, 2.6], bands: ['tuck', 'side', 'window', 'edge', 'crown'] }, { part: 'nose', x: [1.0057, 2.6], bands: ['crown'] },
            { part: 'cover', x: [-2.6, -0.06], bands: ['crown'] },
            { part: 'fenderL', x: [1.0057, 1.9543], bands: ['tuck', 'side', 'window', 'edge'], side: 'L' }, { part: 'fenderR', x: [1.0057, 1.9543], bands: ['tuck', 'side', 'window', 'edge'], side: 'R' },
            { part: 'quarterL', x: [-2.16, -0.8745], bands: ['tuck', 'side', 'window', 'edge'], side: 'L' }, { part: 'quarterR', x: [-2.16, -0.8745], bands: ['tuck', 'side', 'window', 'edge'], side: 'R' }] });
        const D = L.decal;
        D.side([[-0.86, 0.58], [0.93, 0.58], [0.93, 0.64], [-0.86, 0.64]], S, null, 0.006);        // the band along the sides, over the sill
        D.top([[1.02, -0.1], [2.29, -0.1], [2.29, 0.1], [1.02, 0.1]], S, 0.006);                   // the stripe down the bonnet (the roof's, the spine's)
        for (const s of [-1, 1]) D.top([[1.26, s * 0.58], [1.7, s * 0.58], [1.7, s * 0.84], [1.26, s * 0.84]], DK, 0.006);   // the vents over the front wheels
        // ---- the engine cover: a spine from behind the cabin to the tail, between the spare wheels and over the rear fenders (with the
        //      deck's middle under it: off, it opens the engine bay) ----
        K.part('cover', () => {
          const ring = (x, yt, hw) => [[x, 0.69, -hw], [x, yt - 0.09, -hw], [x, yt, -hw + 0.12], [x, yt, hw - 0.12], [x, yt - 0.09, hw], [x, 0.69, hw]];
          K.skin([ring(-0.07, 1.34, 0.52), ring(-2.24, 1.08, 0.5)], P, P, P);
          K.face([[-0.08, 1.346, 0.1], [-0.08, 1.346, -0.1], [-2.23, 1.086, -0.1], [-2.23, 1.086, 0.1]], S);   // (its stripe, facing up)
          const ys = (x) => 1.346 + (x + 0.08) * 0.1198;   // (the spine's top, 6 mm over it)
          for (const s of [-1, 1]) for (const x of [-0.3, -0.44, -0.58]) { const z0 = s * 0.16, z1 = s * 0.35, q = [[x, ys(x), z1], [x, ys(x), z0], [x - 0.07, ys(x - 0.07), z0], [x - 0.07, ys(x - 0.07), z1]];
            K.face(s > 0 ? q : [q[1], q[0], q[3], q[2]], DK); }   // the louvres over the engine
          K.deli('krilo', () => {});   // (the garage's wing on the spine's tail: mounts.krilo; none stock)
        }, { hinge: [[-2.24, 1.04, -0.6], [-2.24, 1.04, 0.6]] });
        // ---- the tube frame: the cage over the cockpit (A-pillars, roof frame, main hoop, the door X), the stays down to the tail ----
        const A0 = [0.97, 0.99, 0.82], A1 = [0.62, 1.6, 0.7], H0 = [0.0, 0.42, 0.84], H1 = [0.0, 1.61, 0.72];
        const mz = (p, s) => [p[0], p[1], p[2] * s];
        const bars = [[mz(A1, -1), A1], [mz(H1, -1), H1]];
        for (const s of [-1, 1]) bars.push([mz(A0, s), mz(A1, s)], [mz(A1, s), mz(H1, s)], [mz(H0, s), mz(H1, s)],
          [[0.92, 0.88, s * 0.84], [0.02, 1.36, s * 0.82]], [[0.02, 0.88, s * 0.84], [0.76, 1.37, s * 0.77]], [mz(H1, s), [-2.05, 1.02, s * 0.68]]);
        K.cage(bars, 0.028, S, { part: 'body', inner: false, noCrush: true, noDent: true, n: 5 });   // (in the stripe colour: it stands out on any paint; rigid)
        // ---- the roof panel (its stripe; a crushed roof caves in between the cage's tubes), the windscreen (one-sided, facing out); the
        //      light pod on the roof (it goes down whole with the panel under it) ----
        K.part('body', () => {
          K.plate([[0.66, 1.645, -0.74], [0.66, 1.645, 0.74], [-0.04, 1.65, 0.76], [-0.04, 1.65, -0.76]], 0.03, P);
          K.face([[0.48, 1.664, -0.1], [-0.02, 1.667, -0.1], [-0.02, 1.667, 0.1], [0.48, 1.664, 0.1]], S);
          K.face([[0.96, 1.0, 0.78], [0.96, 1.0, -0.78], [0.625, 1.585, -0.68], [0.625, 1.585, 0.68]], G);
          K.deli('antena', () => {});   // (none stock: the garage's on the panel, mounts.antena; it caves in with it)
        });
        const RL = K.fitted.relijske_luci || 0;   // (the garage's roof bar, mounts.relijske_luci 9, 11, 12, in the light pod's place)
        if (RL !== 9 && RL !== 11 && RL !== 12) K.part('body', () => {
          K.box(0.57, 1.665, 0, 0.16, 0.1, 1.04, 0, B);
          for (const z of [-0.39, -0.13, 0.13, 0.39]) K.discX(0.652, 1.715, z, 0.044, 8, K.lampHead, 1);
        }, { noCrush: true });
        K.deli('ogledala', () => { for (const s of [-1, 1]) K.mirror(0.82, 1.22, s * 0.97, { w: 0.06, h: 0.11, d: 0.17, col: B, arm: B, z0: s * 0.78 }); });   // the mirrors on the A-pillars (the garage's: mounts.ogledala)
        // ---- the snorkel up the right A-pillar, its intake over the roof ----
        K.part('snorkel', () => {
          const hex = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 0.055, Math.sin(i * Math.PI / 3) * 0.055]);
          K.sweep(hex, [[1.12, 0.98, 0.93], [0.66, 1.62, 0.88], [0.65, 1.76, 0.88]], B, { capA: B, capB: B });
          K.box(0.67, 1.75, 0.88, 0.2, 0.1, 0.13, 0, B);
          K.rect(0.771, 1.8, 0.88, 0.11, 0.08, DK);
          K.bar([0.84, 1.38, 0.9], [0.83, 1.38, 0.78], 0.015, FR, { n: 4 });
        }, { noCrush: true, hinge: [[1.12, 0.98, 0.85], [1.12, 0.98, 1.0]] });
        // ---- the spare wheels standing on the shelf, on their carriers ----
        for (const s of [-1, 1]) K.part(s < 0 ? 'spareL' : 'spareR', () => {
          K.tyre(-0.5, 1.05, s * 0.9, { axis: 'z', face: s });
          K.bar([-0.5, 1.05, s * 0.6], [-0.5, 1.05, s * 0.76], 0.035, DK, { n: 4 });
        }, { noCrush: true, noDent: true, hinge: [[-0.95, 0.7, s * 0.9], [-0.05, 0.7, s * 0.9]] });
        // ---- the nose panel (the front deck's middle with it, between the fenders): two lamps a side in black pods in its flat face, the
        //      intake between them, the skid plate under it with its towing eyes ----
        // (each side's pod with its lamps a part of its own, on the nose panel: headL, headR; the garage's lamp in the pod: K.deli, mounts.zarometi)
        for (const s of [-1, 1]) K.rect(2.302, 0.73, s * 0.46, 0.46, 0.2, B, { host: s < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const s of [-1, 1]) { const h = s < 0 ? 'headL' : 'headR';
          K.headLamp(2.306, 0.73, s * 0.58, 0.084, { ring: null, n: 10, host: h }); K.headLamp(2.306, 0.73, s * 0.35, 0.066, { ring: null, n: 8, host: h }); } });
        K.part('nose', () => {
          K.deli('vlecne_kljuke', () => { for (const s of [-1, 1]) K.rect(2.307, 0.565, s * 0.44, 0.07, 0.05, RED);   // (the towing eyes, the tail's on the bumper
            K.rect(-2.314, 0.57, 0.3, 0.06, 0.07, RED, { dir: '-x', part: 'body' }); });                     // tube; the garage's: mounts.vlecne_kljuke)
          K.deli('maska', () => K.rect(2.302, 0.73, 0, 0.32, 0.1, DK));   // (the intake; the garage's grille in it: mounts.maska)
          K.plate([[2.3, 0.56, -0.66], [2.3, 0.56, 0.66], [1.95, 0.4, 0.72], [1.95, 0.4, -0.72]], 0.03, AL);
          K.deli('hauba', () => {});   // (none stock: the garage's bonnet top over the front deck, mounts.hauba)
          K.deli('relijske_luci', () => {});   // (none stock: the garage's on the skid plate's edge, the nose's face, over its edge, the roof: mounts.relijske_luci)
        }, { hinge: [[1.0057, 1.0, -0.6], [1.0057, 1.0, 0.6]] });   // (with the deck's middle over the front: it droops from the cowl)
        // ---- the tail: the lamps, the cooling outlet between them, the plate, the exhaust, the frame's bumper tube under it with its
        //      towing eye, the skid plate, the mudflaps; the start numbers on the cockpit's sides ----
        K.part('body', () => {
          const NZ = [7, 8, 13].includes(K.fitted.crte) ? 0.988 : 0.982;   // (the garage's stripes along the sides, mounts.crte: the numbers over them)
          for (const s of [-1, 1]) K.number(0.5, 0.69, s * NZ, 0.24, { dir: s < 0 ? '-z' : 'z' });
          K.grille(-2.302, 0.83, 0, 0.56, 0.13, { dir: -1, slats: 2 });                                // the cooling outlet between the lamps
          K.deli('auspuh', () => K.exhaust(-2.315, 0.66, -0.36, 0.05, 0.2, { n: 6 }));                // (the garage's: mounts.auspuh)
          K.cyl([-2.27, 0.57, -0.8], [-2.27, 0.57, 0.8], 0.042, S, { n: 6 });                          // the frame's rear bumper tube (under the tail), its brackets
          for (const s of [-1, 1]) K.bar([-2.27, 0.57, s * 0.42], [-2.1, 0.53, s * 0.42], 0.025, S, { n: 4 });
          K.plate([[-2.3, 0.6, 0.6], [-2.3, 0.6, -0.6], [-1.98, 0.44, -0.66], [-1.98, 0.44, 0.66]], 0.03, AL);   // the skid plate under the tail
        });
        K.deli('lovilci_blata', () => { for (const s of [-1, 1]) K.rect(-2.0, 0.45, s * 0.98, 0.3, 0.46, B, { dir: '-x', part: s < 0 ? 'quarterL' : 'quarterR' }); });   // the mudflaps (with the rear fenders; the garage's: mounts.lovilci_blata)
        // (the tail lamps, each with its black surround, parts of their own: tailL, tailR; the plate a part of its own, its top 4 mm further
        // back: its piece on the road not flat)
        for (const s of [-1, 1]) K.rect(-2.303, 0.83, s * 0.56, 0.28, 0.16, B, { dir: '-x', host: s < 0 ? 'tailL' : 'tailR' });
        K.deli('zadnje_luci', () => { for (const s of [-1, 1]) K.tailLamp(-2.305, 0.83, s * 0.56, 0.24, 0.12, { host: s < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in the surrounds: mounts.zadnje_luci)
        K.face([[-2.303, 0.635, -0.11], [-2.303, 0.635, 0.23], [-2.307, 0.725, 0.23], [-2.307, 0.725, -0.11]], [0.93, 0.93, 0.9], { part: 'plate' });   // (facing back)
        // ---- inside (the cockpit is open: all of it in the outer shell, in 'body'): a marathon buggy's bare cabin. The floor's plates, the
        //      tunnel with the tall sequential lever and the hydraulic hand brake, the dashboard with the driver's pod (the rev counter and
        //      two small dials under a visor, the shift lamps), the switch panel, the co-driver's two trip meters, the road book's holder
        //      and the grab handle; the wheel on its column, the three pedals, the doors' cards with their pockets and pull straps, the
        //      buckets (bolsters, wings, head restraints with their ears, the red harnesses), the extinguisher between the seats. No
        //      mirror and nothing under the roof. The engine and the gearbox: the inner block (seen once the cover is off) ----
        for (const s of [-1, 1]) K.seat(0.45, 0.52, s * 0.37, { w: 0.46, l: 0.44, back: 0.72, tilt: 0.24, col: SEAT, inner: false });
        K.part('body', () => {
          const AL2 = [0.4, 0.41, 0.43], PAD = [0.18, 0.18, 0.19], RIM = [0.08, 0.08, 0.085], WH = [0.9, 0.9, 0.87], CH = K.chrome;
          const GRN = K.rgb(0x35b04a), AMB = K.rgb(0xe8a020), LCD = [0.62, 0.7, 0.52], PAPER = [0.9, 0.89, 0.83];
          const Q = (pts, col, nx, ny, nz) => {   // a face seen from the side (nx, ny, nz) points to
            const a = pts[0], b = pts[1], e = pts[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2];
            K.face((uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz < 0 ? pts.slice().reverse() : pts, col);
          };
          // the floor: a painted plate each side of the tunnel, the driver's heel mat, the co-driver's foot rest
          for (const s of [-1, 1]) K.rect(0.45, 0.396, s * 0.49, 0.94, 0.7, [0.23, 0.24, 0.26], { dir: 'y' });
          K.rect(0.74, 0.399, -0.38, 0.34, 0.42, DK, { dir: 'y' });
          Q([[0.8, 0.4, 0.17], [0.8, 0.4, 0.6], [0.92, 0.6, 0.6], [0.92, 0.6, 0.17]], PAD, -1, 1, 0);
          K.box(0.45, 0.38, 0, 0.96, 0.15, 0.24, 0, FR, null, true);   // the tunnel
          Q([[0.752, 0.8, -0.12], [0.752, 0.8, 0.12], [0.84, 0.53, 0.12], [0.84, 0.53, -0.12]], FR, -1, -0.3, 0);   // (the console down to it: the face to the crew)
          // the dashboard: one skin across (its face to the crew upright at x 0.75), the driver's pod on it under a visor
          const dash = [[0.93, 0.985], [0.79, 0.985], [0.75, 0.95], [0.75, 0.79], [0.8, 0.74], [0.93, 0.72]];
          K.skin([-0.81, 0.81].map(z => dash.map(p => [p[0], p[1], z])), DK, DK, DK);
          K.box(0.81, 0.98, -0.37, 0.12, 0.125, 0.42, 0, DK, null, true);
          for (const [y, ny] of [[1.117, 1], [1.103, -1]]) Q([[0.72, y, -0.59], [0.72, y, -0.15], [0.87, y, -0.15], [0.87, y, -0.59]], B, 0, ny, 0);   // (the visor: its top and its underside)
          const dial = (y, z, r, n, ang) => {   // a black face, the scale's ticks, the red needle (ang: clockwise from the top, as the driver sees it)
            K.discX(0.746, y, z, r + 0.004, r < 0.04 ? 6 : 8, B, -1);
            for (let i = 0; i < n; i++) {
              const t = (-0.75 + 1.5 * i / (n - 1)) * Math.PI, c = Math.cos(t), sn = Math.sin(t), w = r * 0.09;
              Q([[0.744, y + c * r * 0.62, z + sn * r * 0.62], [0.744, y + c * r * 0.94 - sn * w, z + sn * r * 0.94 + c * w], [0.744, y + c * r * 0.94 + sn * w, z + sn * r * 0.94 - c * w]], WH, -1, 0, 0);
            }
            const c = Math.cos(ang), sn = Math.sin(ang), w = r * 0.1;
            Q([[0.742, y + c * r * 0.86, z + sn * r * 0.86], [0.742, y - c * r * 0.12 - sn * w, z - sn * r * 0.12 + c * w], [0.742, y - c * r * 0.12 + sn * w, z - sn * r * 0.12 - c * w]], RED, -1, 0, 0);
          };
          dial(1.043, -0.37, 0.05, 6, 0.9); dial(1.043, -0.5, 0.03, 3, -0.7); dial(1.043, -0.24, 0.03, 3, 0.4);
          K.rect(0.73, 1.126, -0.37, 0.13, 0.018, B, { dir: '-x' });   // the shift lamps on the visor's edge
          [GRN, AMB, RED].forEach((c, i) => K.rect(0.7295, 1.126, -0.41 + i * 0.04, 0.028, 0.011, c, { dir: '-x' }));
          // the switch panel in the middle: the toggles with their lamps, the start button, the red master switch
          K.rect(0.748, 0.87, 0, 0.26, 0.13, AL2, { dir: '-x' });
          for (let i = 0; i < 3; i++) {
            const z = -0.09 + i * 0.04;
            K.bar([0.748, 0.838, z], [0.716, 0.856, z], 0.008, CH, { n: 3 });
            K.rect(0.7465, 0.872, z, 0.013, 0.013, [GRN, AMB, RED][i], { dir: '-x' });
          }
          K.discX(0.7465, 0.908, -0.07, 0.015, 6, GRN, -1);
          K.bar([0.748, 0.875, 0.085], [0.72, 0.875, 0.085], 0.017, RED, { n: 6 }); K.discX(0.72, 0.875, 0.085, 0.017, 6, RED, -1);
          // the co-driver's side: two trip meters (a lit display each), the road book's holder on the dashboard, the grab handle
          for (const z of [0.26, 0.43]) {
            K.box(0.735, 0.835, z, 0.05, 0.085, 0.15, 0, B, null, true);
            K.rect(0.7085, 0.888, z, 0.11, 0.032, LCD, { dir: '-x' });
          }
          K.box(0.8, 0.985, 0.345, 0.09, 0.12, 0.27, 0, FR, null, true);
          K.rect(0.753, 1.045, 0.345, 0.21, 0.085, PAPER, { dir: '-x' });
          K.bar([0.75, 0.87, 0.58], [0.7, 0.87, 0.58], 0.011, AL, { n: 3 }); K.bar([0.7, 0.87, 0.58], [0.7, 0.87, 0.76], 0.011, AL, { n: 3 });
          K.bar([0.7, 0.87, 0.76], [0.75, 0.87, 0.76], 0.011, AL, { n: 3 });
          // the wheel: a round rim about the column's axis (20 degrees down forward), three spokes, the hub, the yellow mark at the top
          const C = [0.6, 0.98, -0.37], ca = Math.cos(0.35), sa = Math.sin(0.35), R = 0.17, rr = 0.017;
          const at = (ax, up, z) => [C[0] + ca * ax + sa * up, C[1] - sa * ax + ca * up, C[2] + z];   // along the column, up across it, sideways
          const ring = [];
          for (let i = 0; i <= 10; i++) {
            const t = i * Math.PI / 5, c = Math.cos(t), sn = Math.sin(t);
            ring.push([at(rr * 0.5, c * (R + rr), sn * (R + rr)), at(rr * 0.5, c * (R - rr), sn * (R - rr)), at(-rr, c * R, sn * R)]);   // (three sides: the flat one to the dashboard)
          }
          K.skin(ring, RIM);
          for (const t of [-1.75, 1.75, Math.PI]) K.bar(at(0.03, 0, 0), at(0, Math.cos(t) * (R - rr), Math.sin(t) * (R - rr)), 0.011, AL, { n: 3 });
          K.cyl(at(-0.012, 0, 0), at(0.04, 0, 0), 0.04, RIM, { n: 5, capB: null });
          K.bar(at(0.04, 0, 0), at(0.19, 0, 0), 0.022, FR, { n: 3 });
          K.bar(at(0, R, -0.016), at(0, R, 0.016), rr + 0.003, K.rgb(0xe8c020), { n: 3 });
          // the pedals (clutch, brake, the tall throttle: a face each, hinged at the floor, narrower there); the sequential lever in its gaiter and the hand brake on the tunnel
          for (const [z, w, y1] of [[-0.53, 0.035, 0.57], [-0.38, 0.04, 0.57], [-0.235, 0.024, 0.6]]) {
            Q([[0.83, 0.398, z - w * 0.6], [0.83, 0.398, z + w * 0.6], [0.885, y1, z + w], [0.885, y1, z - w]], AL, -1, 0.3, 0);   // (a face to the crew: the footwell is closed ahead)
          }
          K.bar([0.52, 0.53, -0.03], [0.52, 0.615, -0.03], 0.05, RIM, { n: 4, r2: 0.018 });
          K.bar([0.52, 0.6, -0.03], [0.465, 0.9, -0.045], 0.011, CH, { n: 3 });
          K.cyl([0.465, 0.9, -0.045], [0.458, 0.94, -0.047], 0.024, AL, { n: 4, capA: null });
          K.bar([0.37, 0.55, 0.055], [0.335, 0.84, 0.055], 0.012, CH, { n: 3 });
          K.cyl([0.335, 0.84, 0.055], [0.322, 0.95, 0.055], 0.019, RED, { n: 4, capA: null });
          // the doors' cards on the cockpit's walls: a pocket and a red pull strap each
          for (const s of [-1, 1]) {
            const dir = s < 0 ? 'z' : '-z';
            K.rect(0.36, 0.69, s * 0.938, 0.72, 0.2, FR, { dir });
            K.box(0.38, 0.585, s * 0.915, 0.4, 0.085, 0.045, 0, PAD, null, true);
            K.rect(0.5, 0.755, s * 0.936, 0.18, 0.024, RED, { dir });
          }
          // the buckets over K.seat's cushion and back: the cushion's bolsters, the back's wings, the head restraint with its ears, the
          // harness (two shoulder straps on the back, the lap belt with its buckle)
          const bk = (t, off) => [0.28 - 0.2377 * t + 0.9713 * off, 0.5 + 0.9713 * t + 0.2377 * off];   // along the back from its foot, out of its middle forward
          for (const s of [-1, 1]) {
            const zc = s * 0.37;
            for (const e of [-1, 1]) {
              const z = zc + e * 0.2;
              K.box(0.46, 0.5, z, 0.4, 0.075, 0.06, 0, PAD, null, true);
              K.plate([bk(0.06, 0.05), bk(0.06, 0.14), bk(0.4, 0.15), bk(0.5, 0.05)].map(p => [p[0], p[1], z]), 0.05, PAD);
              K.plate([[0.16, 1.18], [0.3, 1.2], [0.3, 1.33], [0.16, 1.35]].map(p => [p[0], p[1], zc + e * 0.135]), 0.035, PAD);
              const a = bk(0.2, 0.056), b = bk(0.66, 0.056), zs = zc + e * 0.075;
              Q([[a[0], a[1], zs - 0.022], [a[0], a[1], zs + 0.022], [b[0], b[1], zs + 0.022], [b[0], b[1], zs - 0.022]], RED, 1, 0.25, 0);
            }
            K.box(0.125, 1.16, zc, 0.1, 0.2, 0.3, 0, SEAT, null, true);
            K.rect(0.365, 0.5235, zc, 0.05, 0.3, RED, { dir: 'y' }); K.rect(0.365, 0.525, zc, 0.06, 0.05, AL, { dir: 'y' });
          }
          // the extinguisher upright between the seats' backs: the red bottle in its band, the valve
          K.cyl([0.04, 0.53, 0], [0.04, 0.83, 0], 0.055, RED, { n: 6, capA: null });
          K.bar([0.04, 0.66, 0], [0.04, 0.69, 0], 0.059, AL, { n: 6 });
          K.bar([0.04, 0.83, 0], [0.04, 0.875, 0], 0.02, B, { n: 3 });

        });
        K.cage([[[0.95, 0.5, -0.5], [2.2, 0.56, -0.5]], [[0.95, 0.5, 0.5], [2.2, 0.56, 0.5]], [[2.2, 0.56, -0.5], [2.2, 0.56, 0.5]],   // the frame's front under the
          [[1.3, 0.52, -0.5], [1.48, 0.92, -0.6]], [[1.3, 0.52, 0.5], [1.48, 0.92, 0.6]], [[1.48, 0.92, -0.6], [1.48, 0.92, 0.6]],      // nose: the rails, the shock
          [[0.95, 0.92, -0.6], [1.48, 0.92, -0.6]], [[0.95, 0.92, 0.6], [1.48, 0.92, 0.6]]], 0.03, [0.62, 0.63, 0.66], { inner: true, part: 'body' });   // towers
        K.part('body', () => K.box(-1.62, 0.44, 0, 0.5, 0.3, 0.44, 0, [0.3, 0.31, 0.33], null, false, { inner: true, part: 'body' }), { inner: true, bay: true });
        for (const id of ['aero', 'zmigavci', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});   // (none stock: mounts)
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
        // ---- the underside (the garage's lift: the car seen from below). A buggy's: aluminium skid pans under the cockpit, the fuel cell
        //      and the engine, the nose bay open round the steering rack, the transaxle with its half shafts between the rear wishbones.
        //      In the inner block (drawn with the bay's: the engine, its collectors and the silencer across the tail are the bay's own),
        //      the same with every garage part. All of it down-facing sheets under the cockpit (open from above: nothing there to be
        //      seen through it), tubes only under the closed nose and engine cover; the hidden parts' places kept free (the
        //      anti-roll bars at x 1.36 and -1.30, the springs over the wishbones' outer ends, the garage's pipes over the transaxle)
        K.part('body', () => {
          const hi = K.hi, n = 3, m = 4, FX = K.arches[0].x, AX = K.arches[1].x;
          const PAN = [0.5, 0.51, 0.53], PAN2 = [0.42, 0.43, 0.45], BAY = [0.085, 0.085, 0.09], STL = [0.24, 0.24, 0.26], CAST = [0.36, 0.37, 0.39],
            CAST2 = [0.3, 0.31, 0.33], RUB = [0.05, 0.05, 0.055];
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(q[0] * out[0] + q[1] * out[1] + q[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          // a sheet facing down: from (x0, y0) to (x1, y1), across z0 .. z1
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);
          // an open-topped trough hanging under the floor: its foot x0 .. x1, half width w at y0, its four walls flaring by e up to y1
          // (y1 below y0: a box standing on the floor, its lid up)
          const tub = (x0, x1, w, y0, y1, e, col, colB) => { const a = [[x0, y0, -w], [x1, y0, -w], [x1, y0, w], [x0, y0, w]],
            b = [[x0 - e, y1, -w - e], [x1 + e, y1, -w - e], [x1 + e, y1, w + e], [x0 - e, y1, w + e]];
            fc(a, colB || col, [0, y1 < y0 ? 1 : -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2]); } };
          // the bays' dark, over everything (no seeing through the shell from below): under the bonnet, under the engine cover's deck
          // (that one down to the shelf, close over the garage's pipes)
          pan(1.0057, 0.94, 1.9543, 0.86, -0.77, 0.77, BAY); pan(1.9543, 0.86, 2.24, 0.8, -0.77, 0.77, BAY);
          pan(-1.98, 0.682, -0.9476, 0.648, -0.77, 0.77, BAY); for (const s of [-1, 1]) pan(-2.24, 0.682, -1.98, 0.682, s * 0.6, s * 0.77, BAY);
          // the skid pans: under the cockpit (flat, sill to sill), rising under the shelf to the engine's guard, under the nose to the rack
          pan(-0.06, 0.376, 1.0057, 0.376, -0.91, 0.91); pan(-0.54, 0.396, -0.06, 0.376, -0.91, 0.91);
          for (const s of [-1, 1]) pan(-0.9476, 0.412, -0.54, 0.396, s * 0.33, s * 0.91);
          pan(1.0057, 0.376, 1.5, 0.398, -0.5, 0.5);
          fc([[1.8, 0.41, -0.5], [1.955, 0.4, -0.7], [1.955, 0.4, 0.7], [1.8, 0.41, 0.5]], PAN, [0, -1, 0]);   // (on to the nose's skid plate)
          tub(-0.46, -0.12, 0.44, 0.371, 0.395, 0.02, PAN2);                    // the fuel cell's guard, under the shelf behind the seats
          tub(-1.33, -0.54, 0.3, 0.4, 0.44, 0.03, PAN, PAN2);                   // the engine's guard under the sump
          tub(-1.88, -1.36, 0.225, 0.432, 0.5, 0.01, CAST);                     // the transaxle's case (round the gearbox in the bay)
          tub(AX - 0.12, AX + 0.12, 0.13, 0.418, 0.434, 0.012, CAST2);          // (the differential's bulge under it, on the axle's line)
          // the rear: a frame rail each side from the shelf to the tail, the lower wishbones from it to the hub, the half shafts (on the
          // bay's own line, round them) from the transaxle down to the hubs, a brake hose to each wheel behind the axle
          const ry = (x) => 0.43 + (-0.95 - x) * 0.044;
          for (const s of [-1, 1]) { const U = [AX, 0.41, s * 0.8], A = [-1.1, ry(-1.1), s * 0.42], B = [-1.74, ry(-1.74), s * 0.42];
            K.bar([-0.95, 0.43, s * 0.42], [-1.86, ry(-1.86), s * 0.42], 0.02, STL, { n: m });
            K.bar(A, U, 0.018, STL, { n }); K.bar(B, U, 0.018, STL, { n });
            K.bar([AX, 0.563, s * 0.2], [AX, 0.47, s * 0.82], 0.024, STL, { n: m });
            K.bar([-1.56, ry(-1.56) + 0.02, s * 0.42], [-1.5, 0.5, s * 0.8], 0.009, RUB, { n: 3 });
            if (hi) { const md = (P, t) => [P[0] + (U[0] - P[0]) * t, P[1] + (U[1] - P[1]) * t, P[2] + (U[2] - P[2]) * t];
              K.bar(md(A, 0.45), md(B, 0.45), 0.013, STL, { n: 3 });                                           // (the wishbone's brace)
              K.cyl([AX, 0.488, s * 0.7], [AX, 0.473, s * 0.8], 0.03, RUB, { n: 4, r2: 0.05, capA: null, capB: null }); } }   // (the hub joint's boot)
          if (hi) { for (const x of [-1.76, -1.64, -1.52]) pan(x - 0.012, 0.43, x + 0.012, 0.43, -0.2, 0.2, CAST2);   // (the case's ribs)
            for (const z of [-0.17, 0, 0.17]) pan(-1.28, 0.398, -0.6, 0.398, z - 0.018, z + 0.018, PAN2);     // (the guard's pressed ribs)
            for (const x of [-0.37, -0.21]) pan(x - 0.025, 0.369, x + 0.025, 0.369, -0.45, 0.45, STL);        // (the fuel cell's straps)
            for (const z of [-0.6, -0.3, 0, 0.3, 0.6]) pan(-0.02, 0.374, 0.97, 0.374, z - 0.02, z + 0.02, PAN2);   // (the cockpit pan's ribs)
            for (const z of [-0.3, 0, 0.3]) pan(1.04, 0.3755, 1.46, 0.3945, z - 0.018, z + 0.018, PAN2); }
          // the bay's pipes (the collectors back to the silencer across the tail) hung in rubber from the deck
          for (const s of [-1, 1]) K.bar([-1.7, 0.64, s * 0.34], [-1.7, 0.682, s * 0.34], 0.012, RUB, { n: 3 });
          // the front: the lower wishbones from the frame's rails down to the hubs, the steering rack ahead of the axle with a track rod
          // to each upright, a brake hose from the rail to each wheel
          for (const s of [-1, 1]) { const U = [FX, 0.39, s * 0.8], A = [1.2, 0.415, s * 0.5], B = [1.74, 0.42, s * 0.5];
            K.bar(A, U, 0.018, STL, { n }); K.bar(B, U, 0.018, STL, { n });
            K.bar([1.66, 0.47, s * 0.3], [1.6, 0.46, s * 0.8], 0.011, STL, { n: 3 });
            K.bar([1.58, 0.53, s * 0.5], [1.56, 0.5, s * 0.8], 0.009, RUB, { n: 3 });
            if (hi) { const md = (P, t) => [P[0] + (U[0] - P[0]) * t, P[1] + (U[1] - P[1]) * t, P[2] + (U[2] - P[2]) * t];
              K.bar(md(A, 0.45), md(B, 0.45), 0.013, STL, { n: 3 }); } }
          K.bar([1.66, 0.47, -0.3], [1.66, 0.47, 0.3], 0.026, CAST, { n: m });
        }, { sub: 'dno', inner: true, noCrush: true });
        // ---- the engine bay (the inner block: seen once the cover is off or open): a 90 degree V8 along the car behind the cabin, its
        //      front (the belt) to the cabin, the gearbox behind it at the rear axle. Each bank's head and valve cover lean 45 degrees
        //      out of the block; the intake in the V (the plenum, a runner a cylinder, the throttle to the cabin: the duct from the
        //      filter on the deck's left); the exhaust under the heads (a stub a cylinder into each side's collector, back to the
        //      silencer across the tail). The radiator stands in the tail ahead of the cooling outlet, its fan
        //      on the engine's side, its hoses over and beside the gearbox; the dry sump's oil tank on the deck's right, the coolant's
        //      tank in the tail, the battery ahead of the engine. The garage's hidden parts' places (mounts) stay free: the turbo's snails
        //      beside the valve covers over the collectors, the intercooler over the gearbox, the control box ahead of the filter ----
        // (bay: true: the car's own engine bay behind the cabin; the garage lifts the engine cover over it as others' bonnet)
        K.part('body', () => { const IN = { inner: true, part: 'body' }, io = (x) => Object.assign({}, IN, x), q = Math.SQRT1_2, Y0 = 0.54;
          const EB = [0.36, 0.37, 0.39], VC = [0.6, 0.12, 0.1], PL = [0.7, 0.71, 0.74], HOT = [0.44, 0.31, 0.25], HS = [0.09, 0.09, 0.1], TK = [0.85, 0.84, 0.76], ST = [0.5, 0.51, 0.54];
          const ib = (x, y, z, l, h, w, col, top, nb) => K.box(x, y, z, l, h, w, 0, col, top || null, !!nb, IN);
          const tube = (a, b, r, col, n) => K.bar(a, b, r, col, io({ n: n || 4 }));
          // a bank's point at x: t up the bank's axis from the crank (45 degrees out), u across it (toward the V's middle)
          const bp = (x, s, t, u) => [x, Y0 + (t + u) * q, s * (t - u) * q];
          const bank = (s, x0, x1, t0, t1, hw, col) => K.skin([x0, x1].map(x => [bp(x, s, t0, -hw), bp(x, s, t1, -hw), bp(x, s, t1, hw), bp(x, s, t0, hw)]), col, col, col, IN);
          const CX = [-0.57, -0.79, -1.01, -1.23], st = (s) => s > 0 ? -0.02 : 0;   // (the cylinders; the right bank 2 cm behind the left: two rods a crank pin)
          ib(-0.9, 0.42, 0, 0.7, 0.07, 0.24, [0.15, 0.15, 0.16]);   // the sump
          K.skin([-0.46, -1.34].map(x => [[x, 0.49, -0.14], [x, 0.49, 0.14], [x, 0.61, 0.21], [x, 0.734, 0.088], [x, 0.734, -0.088], [x, 0.61, -0.21]]), EB, EB, EB, IN);   // the block: its decks 45 degrees
          for (const s of [-1, 1]) {
            bank(s, -0.47 + st(s), -1.31 + st(s), 0.198, 0.3, 0.075, AL);     // the head
            bank(s, -0.49 + st(s), -1.29 + st(s), 0.3, 0.345, 0.062, VC);     // the valve cover
            tube(bp(-0.5 + st(s), s, 0.352, 0.035), bp(-1.28 + st(s), s, 0.352, 0.035), 0.009, HS, 3);   // the coils' loom along it
            for (const cx of CX) { const x = cx + st(s);
              tube([x, 0.86, s * 0.1], bp(x, s, 0.26, 0.07), 0.028, PL);                  // the intake runner: from the plenum into the head's inner side
              tube(bp(x, s, 0.25, -0.06), [x - 0.03, 0.6, s * 0.35], 0.024, HOT); }       // the exhaust stub: out of its outer side down into the collector
            K.cyl([-0.52 + st(s), 0.6, s * 0.35], [-1.36, 0.585, s * 0.35], 0.038, HOT, io({ n: 6 }));   // the collector
            ib(-0.94, 0.66, s * 0.355, 0.78, 0.012, 0.13, [0.66, 0.67, 0.7], null, true);                 // the heat shield over it
            ib(-1.2, 0.672, s * 0.35, 0.08, 0.053, 0.06, ST, null, true);                                 // the bracket on it (the garage's turbo's snail sits here: mounts.turbo)
          }
          ib(-0.9, 0.84, 0, 0.7, 0.09, 0.24, PL);   // the plenum in the V
          // the silencer across the tail's bay, a pipe to it from each bank's collector (a garage's exhaust's drum and pipes lie in them:
          // a visible part leaves the inner block as it is)
          for (const s of [-1, 1]) tube([-1.36, 0.585, s * 0.35], [-2.0, 0.63, s * 0.33], 0.032, [0.4, 0.41, 0.43], 5);
          K.cyl([-2.045, 0.63, -0.42], [-2.045, 0.63, 0.42], 0.07, [0.4, 0.41, 0.43], io({ n: 6 }));
          K.cyl([-0.55, 0.885, 0], [-0.48, 0.885, 0], 0.045, ST, io({ n: 6, capA: null, capB: HS }));   // the throttle
          K.discX(-0.445, 0.54, 0, 0.07, 8, HS, 1, IN);    // the crank's pulley, the water pump's over it, the alternator beside
          K.discX(-0.445, 0.69, 0, 0.05, 6, AL, 1, IN);
          K.cyl([-0.47, 0.67, 0.2], [-0.38, 0.67, 0.2], 0.05, AL, io({ n: 6, capA: null, capB: HS }));
          K.cyl([-1.34, 0.57, 0], [-1.39, 0.57, 0], 0.15, EB, io({ n: 8, r2: 0.13, capA: null, capB: null }));   // the bell housing to the gearbox
          // the garage's wrap round the stock ones (mounts.akumulator, mounts.filter_zraka): the battery ahead of the engine (its lead to
          // the alternator), the filter's drum on the deck's left, its duct over the head's front end into the throttle
          K.deli('akumulator', () => { ib(-0.25, 0.7, 0.3, 0.2, 0.17, 0.14, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true);
            tube([-0.25, 0.86, 0.26], [-0.42, 0.71, 0.2], 0.008, RED, 3);
            if (K.hi) { for (const dz of [-0.04, 0.04]) K.cyl([-0.25, 0.87, 0.3 + dz], [-0.25, 0.89, 0.3 + dz], 0.012, dz < 0 ? RED : HS, io({ n: 4, capA: null }));   // (its terminals, the earth lead, the strap over it)
              tube([-0.25, 0.88, 0.34], [-0.12, 0.7, 0.36], 0.008, HS, 3);
              ib(-0.25, 0.87, 0.3, 0.03, 0.006, 0.15, ST, null, true); } });
          K.deli('filter_zraka', () => { K.cyl([-0.6, 0.7, -0.37], [-0.6, 0.84, -0.37], 0.085, [0.1, 0.1, 0.11], io({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }));
            tube([-0.6, 0.83, -0.37], [-0.455, 0.9, -0.2], 0.035, HS, 5);
            K.cyl([-0.455, 0.9, -0.2], [-0.455, 0.885, 0.03], 0.035, HS, io({ n: 5, capA: null })); });
          // the dry sump's oil tank on the deck's right (its line to the pump at the block's front), the coolant's tank in the tail
          K.cyl([-0.64, 0.7, 0.41], [-0.64, 0.92, 0.41], 0.07, [0.62, 0.63, 0.66], io({ n: 6, capA: null }));
          tube([-0.58, 0.74, 0.41], [-0.47, 0.5, 0.14], 0.012, HS, 3);
          ib(-2.045, 0.82, 0.26, 0.12, 0.13, 0.1, TK, null, true);   // (on the radiator's face, beside its fan)
          // the radiator across the tail ahead of the cooling outlet: its core's fins and its fan on the engine's side; the upper hose from
          // the block's rear over the gearbox, the lower one beside it
          ib(-2.13, 0.72, 0, 0.05, 0.25, 0.62, [0.42, 0.44, 0.47], [0.2, 0.2, 0.22], true);
          for (const y of K.hi ? [0.75, 0.785, 0.82, 0.855, 0.89, 0.925] : [0.76, 0.845, 0.93]) K.rect(-2.1035, y, 0, 0.58, 0.014, [0.12, 0.12, 0.13], io({ dir: 'x' }));
          K.discX(-2.099, 0.845, 0, 0.1, 8, [0.1, 0.1, 0.11], 1, IN);
          tube([-1.33, 0.76, -0.06], [-1.62, 0.93, -0.2], 0.026, HS, 5); tube([-1.62, 0.93, -0.2], [-2.105, 0.93, -0.2], 0.026, HS, 5);
          tube([-2.105, 0.76, -0.26], [-1.34, 0.6, -0.26], 0.024, HS, 5);
          // ---- Visoki: the small parts on the engine ----
          if (K.hi) {
            for (const s of [-1, 1]) { for (const cx of CX) K.cyl(bp(cx + st(s), s, 0.34, 0), bp(cx + st(s), s, 0.385, 0), 0.018, HS, io({ n: 4, capA: null, capB: [0.2, 0.2, 0.22] }));   // a coil over each plug
              tube([-0.55 + st(s), 0.815, s * 0.145], [-1.25 + st(s), 0.815, s * 0.145], 0.009, ST, 3);        // the fuel rail over the runners
              ib(s < 0 ? -0.7 : -1.08, 0.47, s * 0.235, 0.08, 0.05, 0.13, [0.2, 0.2, 0.22], null, true);      // the engine's mount
              tube([K.arches[1].x, 0.56, s * 0.22], [K.arches[1].x, 0.5, s * 0.62], 0.02, ST, 5);             // the drive shaft, its boot at the gearbox
              K.cyl([K.arches[1].x, 0.56, s * 0.22], [K.arches[1].x, 0.548, s * 0.3], 0.045, HS, io({ n: 6, r2: 0.024, capA: null, capB: null })); }
            K.cyl(bp(-0.62, -1, 0.34, 0), bp(-0.62, -1, 0.365, 0), 0.028, HS, io({ n: 6, capA: null }));       // the oil filler's cap on the left cover
            K.face([[-0.452, 0.74, -0.05], [-0.452, 0.72, 0.25], [-0.452, 0.47, 0.07], [-0.452, 0.47, -0.07]], HS, IN);   // the belt round the pulleys
            K.cyl([-1.33, 0.52, 0.2], [-1.18, 0.52, 0.2], 0.04, ST, io({ n: 6, capA: null }));                 // the starter at the bell housing
            K.cyl([-0.56, 0.52, -0.22], [-0.56, 0.42, -0.22], 0.04, [0.86, 0.86, 0.84], io({ n: 6, capA: null }));   // the oil filter under the block's front
            tube([-0.95, 0.6, -0.21], [-0.95, 0.76, -0.33], 0.006, ST, 3); ib(-0.95, 0.755, -0.335, 0.03, 0.012, 0.03, [0.9, 0.78, 0.1], null, true);   // the dipstick, its handle
            K.cyl([-0.64, 0.92, 0.41], [-0.64, 0.94, 0.41], 0.035, HS, io({ n: 6, capA: null })); tube([-0.7, 0.86, 0.41], [-1.0, 0.6, 0.2], 0.012, HS, 3);   // the oil tank's cap, its return line
            K.cyl([-2.045, 0.95, 0.26], [-2.045, 0.97, 0.26], 0.03, HS, io({ n: 5, capA: null })); tube([-2.045, 0.93, 0.21], [-2.11, 0.955, 0.12], 0.008, HS, 3);   // the coolant tank's cap, its hose to the radiator
            K.discX(-2.097, 0.845, 0, 0.035, 6, ST, 1, IN); K.cyl([-2.13, 0.97, -0.24], [-2.13, 0.985, -0.24], 0.025, HS, io({ n: 4, capA: null }));   // the fan's hub, the radiator's cap
            ib(-0.5, 0.93, 0, 0.05, 0.03, 0.06, HS, null, true);                                             // the throttle's sensor
            tube([-0.08, 0.72, -0.2], [-0.5, 0.815, -0.22], 0.008, HS, 3);                                    // the loom from the bulkhead to the coils
            tube([-1.4, 0.76, 0.05], [-0.44, 0.785, 0.05], 0.008, ST, 3); tube([-0.44, 0.785, 0.05], [-0.08, 0.72, 0.05], 0.008, ST, 3);   // the gear linkage's rod forward through the V under the plenum
            K.discX(-1.871, 0.59, 0, 0.1, 6, ST, -1, IN);                                                     // the gearbox's end cover
          }
        }, { inner: true, bay: true });
      },
    },
  });
})();
