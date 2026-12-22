/* Vehicle 'medved' — MEDVED 4x4: a boxy luxury off-roader dressed for the outback. Signature features: 1) a tall slab-sided box with flat
   glass, 2) a spare wheel on the side-hinged tailgate, a ladder beside it up to the roof, 3) a roof rack the length of the roof, a light bar
   across its front, its load (two sand boards, a bag under a tarp), 4) round headlamps and a slatted grille behind a bull bar
   with a winch and two spot lamps, 5) flared arches over big all-terrain tyres, a snorkel up the right A-pillar, rock sliders under the
   doors. L 4.80 W 1.98 H 1.95, wheelbase 2.85, overhangs F 0.90 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the round lamp in each fender's pod (its lens and chrome ring; u out from the car's middle, v up;
  // metres round z 0.69, y 0.88): every option takes this outline
  const ROUND = Array.from({ length: 12 }, (_, i) => [0.112 * Math.cos(i * Math.PI / 6), 0.112 * Math.sin(i * Math.PI / 6)]);
  VEHICLE_DEFS.push({
    id: 'medved', name: 'MEDVED 4x4', cat: 'teren', ord: 2, drive: 'AWD',
    desc: 'Škatlast luksuzni terenec z rezervnim kolesom na zadnjih vratih in strešnim nosilcem.',
    phys: { mass: 2300, a: 1.5, b: 1.35, kI: 1.4, kw: 430, redline: 6200, idle: 700, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 5.53, rw: 0.38, cDrag: 0.62, len: 4.8, wid: 1.98, steerMax: 0.6,
      tracK: 0.85, brakeK: 0.85, spinK: 0.4, loose: 1.15, looseDrag: 0.5, landV: 16, landK: 0.6, sway: 1.6 },
    arc: { amax: 1.56, kv: 1.85, rmin: 5.6 },
    csp: { bx: 0.12, coast: -0.07, thr: -0.015, liftP: 0, pwr: 0.03, out: 1.05, turn: 0.85, w: 0.95, tv: 1.15 },   // (the AWD layer: steady, straightens quickly; its own coast, turn, out, w, tv)
    stats: { power: 9, grip: 4, weight: 1, drift: 8 },
    price: 50000, pk: 'open', field: ['medved'],
    snd: { kind: 'v8', hz: 0.8, loud: 1.1 },
    expect: { t100: [3.18, 3.73], vmax: [184, 195], latG: [1.99, 2.09], d100: [25.8, 28.5] },
    partNames: { tailgate: 'tailgate', spare: 'spare wheel', roofRack: 'roof rack', bullBar: 'bull bar', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wipers', wiperRear: 'rear wiper' },
    parts: { set: 'car', ht: 1.95, y0: 0.32, drop: ['trunk'],
      extra: {
        tailgate: { z: 1, th: 0.78, m: 12, rW: 0.4, h: 0.11, lx: -0.94, lz: 0, y: 1.11 },   // (with the ladder on it, its spare wheel a part of its own on it)
        spare: { z: 1, th: 1, m: 10, r: 0.38, h: 0.23, lx: -0.958, lz: 0, y: 1.06, on: 'tailgate', spare: 1 },   // (Core's spare: it wobbles from 50 % of the damage, off at 80 %; with the gate)
        roofRack: { z: 1, th: 0.7, m: 6, rW: 0.4, h: 0.15, lx: -0.24, lz: 0, y: 1.88 },     // (with its light bar and its load)
        bullBar: { z: 0, th: 0.45, m: 10, rW: 0.22, h: 0.15, lx: 0.985, lz: 0, y: 0.97 },    // (steel: it takes the first knock, before the bumper)
        // (as KOLIBRI's: the round lamps in the fenders' pods parts of their own, mounted on the fenders (they go with them); a hit on their
        // corner knocks one out. The tail lamps up the corners likewise, each with its black surround, on the quarters; the number plate on
        // the rear bumper, the wipers on the cowl, the rear wiper on the tailgate)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.13, h: 0.06, lx: 0.95, lz: -0.7, y: 0.88, on: 'fenderL' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.13, h: 0.06, lx: 0.95, lz: 0.7, y: 0.88, on: 'fenderR' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -0.9, lz: -0.81, y: 0.9, on: 'quarterL' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -0.9, lz: 0.81, y: 0.9, on: 'quarterR' },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.94, lz: 0, y: 0.47, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.45, lz: -0.07, y: 1.23 },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.9, lz: 0.18, y: 1.53, on: 'tailgate' },
      },
      // (where the look has them: the mirrors on the doors' front corners, the bonnet's middle, the bumpers' and the tailgate's faces; a
      // lost one flies off from there. The fenders lie as thick as their pods over the lamps)
      over: { mirrorL: { lx: 0.395, y: 1.31 }, mirrorR: { lx: 0.395, y: 1.31 }, hood: { lx: 0.655, y: 1.17 }, bumperF: { lx: 0.94 }, bumperR: { lx: -0.89 },
        fenderL: { h: 0.17 }, fenderR: { h: 0.17 } },
    },
    // where the garage's parts go (js/deli.js, look units): the head lamps in the place of the round lamps in the fenders' pods (every option
    // in their outline, ROUND; the dark socket with the lamp), in the lamps' parts; the rims. No wing: the roof rack covers the roof to its
    // rear edge
    mounts: {
      zarometi: { x: 2.282, y0: 0.88, lean: 0, zc: 0.69, yc: 0.88, s: 0.45, hosts: ['headL', 'headR'], socket: 'host', shape: ROUND, bulge: 0, ringW: 0.01 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit's lips under the bumpers' boxes (no skirts: the rock sliders take the sills; options
      // 2, 3 the tail's corner lips), its flares out from the stock ones, the canards on the bumper's corners; the bonnet's top from the
      // cowl to the nose (the bulge and the vents with it); the grille between the fenders' pods (the honeycomb's cells bigger: a tall
      // grille); the indicators on the pods under the lamps, the repeaters on the front fenders over the arches, the rear ones on the
      // bumper, the mirrors' fronts; the extra lamps on the bumper's face, four on the bull bar's top bar, the LED bar over the plate, the
      // roof bar in place of the rack's light bar, the pod behind the bull bar's hoop: all in the bull bar's part but the roof bar (the
      // stock spot lamps on the bull bar's top go with any of them, the rack's light bar with a roof bar)
      aero: { xf: 2.4, xr: -2.26, w: 0.9, yf: 0.36, yr: 0.36, ws: 0.995, canY: 0.42 },
      hauba: { x0: 1.08, x1: 2.22, w: 0.86, rel: true },
      maska: { x: 2.252, y0: 0.87, lean: 0, yc: 0.87, w: 0.78, h: 0.36, comb: 1.7, parts: ['fenderL', 'fenderR'] },   // (parts: its triangles the fenders' by the regions, as the stock grille's: it goes with them)
      zmigavci: { front: { x: 2.282, y: 0.725, z: 0.69, w: 0.18, h: 0.05, parts: ['fenderL', 'fenderR'] }, side: { x: 1.15, y: 0.88, z: 0.93, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.262, y: 0.52, z: 0.72, part: 'bumperR' }, mirror: { x: 0.9905, y: 1.33, z: 0.97, w: 0.08, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.4, 0.5, 0.6], nose: [2.35, 1.235], intake: [2.4, 0.605, 0.84, 0.05], roof: [0.69, 0.86], pod: [2.256, 0.8, 1.04, 0.34], foot: 1.11, feet: 0.3, part: 'bullBar' },
      // (js/deli/zadaj.js) the tail lamps' room up the corners in the black surrounds (x: their lit faces 5 mm proud of them), the band across the tailgate under its window (over
      // the spare); the exhaust's tip on the left low under the rear bumper (under the kit's corner lips; none stock: the silencer up under the floor, each tip on a hanger
      // up to it); no lid (the side-hinged tailgate carries the spare in its middle, the ladder on its left); the tow points on the
      // bumpers' faces beside the plates; the flaps where the stock ones are (no sill guards: the rock sliders)
      zadnje_luci: { x: -2.145, zc: 0.8, yc: 0.92, w: 0.13, h: 0.36, hosts: ['tailL', 'tailR'], bar: { x: -2.163, y: 1.43, w: 0.69, h: 0.03, part: 'tailgate' } },
      auspuh: { x: -2.25, y: 0.26, z: 0.55, r: 0.045, len: 0.16, part: 'body', drum: 0.412, pipe: 0.442, valve: true, hang: 0.636 },
      vlecne_kljuke: { f: [2.4, 0.5, 0.42], r: [-2.26, 0.5, 0.45] },
      lovilci_blata: { x: [1.03, -1.8], z: [0.715, 0.985], y: [0.44, 0.1], part: 'body' },
      // (js/deli/streha.js) no sunroof, roof scoop or aerial: the rack over the whole roof; the louvres over the tailgate's window between
      // the ladder's rails (the rear wiper goes with them)
      zaluzije: { x0: -2.163, y0: 1.47, x1: -2.163, y1: 1.73, w: 0.43, part: 'tailgate' },
      // (js/deli/bok.js) the mirrors where the stock ones are; the doors' skins over both doors (one part a side), the front door's glass
      // from the B-pillar to the A-pillar's foot (the quarter-light under the windscreen's edge: the band's decals off its long triangles), its handle (the rear door's stays), the rubbing strip on its own height (the stock one
      // goes with the garage's doors)
      ogledala: { x: 0.95, y: 1.33, z: 0.97, w: 0.08, h: 0.17, d: 0.12, z0: 0.925 },
      vrata: { x: [-0.86, 1.05], y: [0.5, 1.2], handle: [0.16, 1.06, 0.937, 0.17, 0.035], win: [[0.05, 0.01], [0.79, 0.01], [0.79, 0.99], [0.05, 0.99]], frame: [0.01, 0.05, 0.95, 1.0], rub: 0.835, crease: [0.7, 0.98], rubSide: true },
      zavore: { s: 1 },
      matice: { k: 6, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet between its bulge and the vents (the roof in the stripe colour, under
      // the rack: none), along the sides between the arches; the decals over the rubbing strip on the doors (behind the A-pillar's
      // segment), the front fenders (over the arch's forward half) and the rear quarters ahead of the fuel flap (each within the room:
      // the loft's slices round the arch and the pillar cut them up), on the bonnet outboard of the vents (none on the roof: the rack); the sun strip under the
      // windscreen's header; the fuel cap where the stock flap is; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.28, 0.42], x: [[1.08, 2.24]], sx: [-0.8, 0.95] },
      nalepke: { side: [[0.07, 0.78], [1.33, 2.1], [-1.66, -0.92]], y: [0.94, 1.17], hood: { x: [1.1, 2.15], z: [0.63, 0.86] } },
      soncni_pas: { x: [0.84, 0.885], w: 0.78 }, zamasek: { x: -1.76, y: 1.02, z: 0.93, r: 0.055 },
      celjusti: { r: [0.11, 0.19], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the V8's bay under the bonnet, on its floor: the filter behind the block's left, the turbo
      // beside its right, the battery ahead of the left front wheel, the control box behind the block's right; the struts and bars at the
      // wheels (the bars under the bay's and the cabin's floor)
      filter_zraka: { x: 1.26, y: 0.8, z: -0.44 }, akumulator: { x: 2.07, y: 0.49, z: -0.5 }, turbo: { x: 1.6, y: 0.75, z: 0.45, twin: [-0.825, 0] }, cip: { x: 1.25, y: 0.8, z: 0.42 },
      vzmeti: { in: 0.2, top: 0.8, seat: 0.44 }, amortizerji: { in: 0.2, top: 0.8 }, stabilizatorji: { in: 0.2, floor: [0.48, 0.47] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the box: slab sides, flat glass leaning in a little, a flat roof (the
    // stripe colour: a two-tone roof), an upright windscreen, a flat bonnet; its end caps the grille's panel (front) and the tailgate (rear,
    // over the bumper). Each side: the fender, both doors (one part, their glass with them; the sill under them stays), the quarter under
    // the belt (its long window and the pillars stay with the roof). The bumpers, the bull bar in front of the grille, the tailgate with the
    // spare and the ladder on it, the roof rack with the light bar and the load, the black flares over the tyres (with the fenders and the
    // quarters), the snorkel (with the right fender) in their parts. What the two cameras see first (from above, from behind) gets the
    // triangles: the rack's load, the bonnet, the bull bar's top. The underside (the frame, the two solid axles, the garage's view from below)
    // hangs no lower between the wheels than the rock sliders do: nothing of it shows from the side
    look: {
      body: { len: 4.8, wid: 1.98,
        //       x      w      yb    ybelt  wt     yt     cr    kind  tuck
        secs: [[-2.16, 0.905, 0.47, 1.19, 0.835, 1.775, 0.012, 'b', 0.1],   // the tail: its face the tailgate, a little in (the corners rounded)
          [-2.11, 0.93, 0.44, 1.2, 0.86, 1.8, 0.018, 'r', 0.12],            // the roof's rear edge (a flat roof)
          [0.8, 0.93, 0.44, 1.2, 0.86, 1.8, 0.018, 'gf', 0.12],             // the windscreen's top: upright, flat
          [1.06, 0.93, 0.44, 1.18, 0.905, 1.19, 0.012, 'b', 0.12],          // its base (the cowl)
          [2.19, 0.925, 0.46, 1.15, 0.9, 1.16, 0.012, 'b', 0.12],           // the flat bonnet's front edge
          [2.25, 0.9, 0.5, 1.12, 0.875, 1.13, 0.008, 'b', 0.12]],           // the nose: the grille's panel
        eye: { x: 0.25, y: 1.6, near: 0.25, tilt: 0.06, style: 'closed' },   // (sitting high, close behind the upright windscreen)
        crush: { x0: -2.08, x1: 1.0, z: 0.86 },
        engine: [1.68, 1.08] },   // (the fire's and the smoke's seat: the V8's top under the bonnet)
      wheels: { style: 'knob', w: 0.27, rimK: 0.58, rim: [0.66, 0.67, 0.7], cap: [0.28, 0.28, 0.3], gap: 0.06 },
      budget: { outer: 1480, inner: 1400 }, budgetHi: { inner: 1750 },   // (the cabin in the inner block: its own budget, as KOLIBRI's)
      // the parts' regions (look units): the doors from behind the front arch to the rear door's edge (side, window: their glass), the
      // fenders forward of them, the quarters behind them under the belt (the long window, the C- and D-pillars stay with the roof), the
      // bonnet over the fenders' tops. (The doors' front edge at the cowl's section: no sliver of a segment between them)
      regions: [
        { part: 'doorL', x: [-0.86, 1.06], bands: ['side', 'window'], side: 'L', y: [0.5, 1.85] },
        { part: 'doorR', x: [-0.86, 1.06], bands: ['side', 'window'], side: 'R', y: [0.5, 1.85] },
        { part: 'fenderL', x: [1.06, 2.3], bands: ['tuck', 'side', 'window'], side: 'L', y: [-1, 1.3] },
        { part: 'fenderR', x: [1.06, 2.3], bands: ['tuck', 'side', 'window'], side: 'R', y: [-1, 1.3] },
        { part: 'quarterL', x: [-2.3, -0.86], bands: ['tuck', 'side'], side: 'L', y: [-1, 1.25] },
        { part: 'quarterR', x: [-2.3, -0.86], bands: ['tuck', 'side'], side: 'R', y: [-1, 1.25] },
        { part: 'hood', x: [1.06, 2.3], bands: ['window', 'edge', 'crown'], top: true },
      ],
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.12, 0.12, 0.13], DK = [0.07, 0.07, 0.075], AL = [0.6, 0.61, 0.64];
        const T = [0.17, 0.17, 0.18];   // (the steel tubes: the bull bar, the sliders, the ladder: dark grey)
        // a flat convex polygon turned to face n (K.face shows only the side its points run counter-clockwise from)
        const faceTo = (pts, n, col, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          K.face(m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: the paint; the glass (the windscreen, the side windows door to tail); the roof in the stripe colour; dark sills ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : D;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : (e === 2 || e === 6) && at.x < 1.04 ? G : P;
          if (kind === 'r') return e >= 3 && e <= 5 ? S : e === 2 || e === 6 ? G : P;
          if (at.x < 0 && e >= 3 && e <= 5) return S;                       // (the roof's rounded rear edge)
          return P;
        }, { caps: { front: { col: P, cut: 0.64, low: 'bumperF', high: 'body' }, rear: { col: P, cut: 0.64, low: 'bumperR', high: 'tailgate' } } });
        const LD = L.decal;
        // the pillars over the glass (paint): the B-pillar between the doors (the body's: it stays when the doors go), the C-pillar behind the
        // rear door, the broad D-pillar at the tail; the windscreen's frame up its sides (on the top's edge)
        LD.band([[-0.03, 0], [0.05, 0], [0.05, 1], [-0.03, 1]], P, null, 0.008, { part: 'body' });
        LD.band([[-0.94, 0], [-0.86, 0], [-0.86, 1], [-0.94, 1]], P, null, 0.008);
        LD.band([[-2.11, 0], [-1.88, 0], [-1.88, 1], [-2.11, 1]], P, null, 0.008);
        for (const sd of [-1, 1]) LD.top([[0.8, sd * 0.79], [1.06, sd * 0.835], [1.06, sd * 0.905], [0.8, sd * 0.86]], P, 0.006);
        for (const [z0, z1] of [[-0.865, -0.33], [-0.33, 0.33], [0.33, 0.865]]) LD.top([[0.8, z0], [0.835, z0], [0.835, z1], [0.8, z1]], P, 0.006);   // (its header)
        // the side: a black rubbing strip along the doors, the shut lines, the handles
        for (const x of [0.01, -0.86, 1.05]) LD.side([[x - 0.008, 0.58], [x + 0.008, 0.58], [x + 0.008, 1.19], [x - 0.008, 1.19]], DK, null, 0.01);
        K.deli('vrata', () => { LD.side([[-0.84, 0.8], [1.02, 0.8], [1.02, 0.87], [-0.84, 0.87]], B, null, 0.008);   // (the strip and the front doors' handles: the garage's doors in their place, mounts.vrata)
          for (const sd of [-1, 1]) K.rect(0.16, 1.06, sd * 0.942, 0.17, 0.035, CH, { dir: sd < 0 ? '-z' : 'z' }); });
        for (const sd of [-1, 1]) K.rect(-0.72, 1.06, sd * 0.942, 0.17, 0.035, CH, { dir: sd < 0 ? '-z' : 'z' });   // (the rear doors' handles)
        K.deli('zamasek', () => K.rect(-1.76, 1.02, 0.938, 0.11, 0.11, DK, { dir: 'z' }));   // the fuel filler's flap (right quarter; the garage's cap: mounts.zamasek)
        // ---- the flares over the big tyres (black), the arch's ledge under them ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.44, 0.54, sd * 0.86, sd * 0.995, D, { n: 5 });
        // ---- the nose: the slatted grille between two round head lamps (in the fenders: they go with them), the indicators under them ----
        K.deli('maska', () => K.grille(2.256, 0.87, 0, 0.78, 0.36, { slats: 4, slatCol: [0.78, 0.79, 0.82], slatH: 0.034, frame: CH, frameH: 0.018 }));   // (the garage's in its place: mounts.maska)
        for (const sd of [-1, 1]) K.box(2.265, 0.68, sd * 0.69, 0.03, 0.41, 0.4, 0, P, null, true, { part: sd < 0 ? 'fenderL' : 'fenderR' });   // (the fender's front: a pod proud of the grille)
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.282, 0.725, sd * 0.69, 0.18, 0.05, K.rgb(0xff9a1e), { host: sd < 0 ? 'fenderL' : 'fenderR' }); });   // (the garage's: mounts.zmigavci)
        // (the lamps parts of their own, on the fenders: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const h = sd < 0 ? 'headL' : 'headR';
          K.headLamp(2.284, 0.88, sd * 0.69, 0.105, { ring: null, n: 8, host: h });
          K.discX(2.285, 0.88, sd * 0.69, 0.122, 8, CH, 1, { host: h }); } });                // (a chrome ring round the lens)
        // the wipers parked on the cowl (flat strips)
        for (const z of [-0.42, 0.28]) { const a = [1.09, 1.215, z - 0.3], b = [1.075, 1.24, z + 0.3], o = [0.0101, -0.0044, 0];
          faceTo([[a[0] + o[0], a[1] + o[1], a[2]], [b[0] + o[0], b[1] + o[1], b[2]], [b[0] - o[0], b[1] - o[1], b[2]], [a[0] - o[0], a[1] - o[1], a[2]]], [0.4, 0.92, 0], B, { part: 'wiperFront' }); }
        // the mirrors: big, on the doors' front corners
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.95, 1.33, sd * 0.97, { w: 0.08, h: 0.17, d: 0.12, z0: sd * 0.925, col: P, arm: B, crack: 1 }); });   // (crack: its glass breaks, it folds in: Razbijanje · nov način; the garage's: mounts.ogledala)
        // ---- the bonnet (seen from above): a low bulge down its middle rising to the cowl, a vent grille each side of it, louvres across ----
        K.part('hood', () => K.deli('hauba', () => {   // (the garage's bonnet top in their place: mounts.hauba)
          K.skin([[2.02, 0.004, 0.2], [1.16, 0.032, 0.26]].map(([x, h, w]) => { const y = L.topY(x, 0) - 0.004; return [[x, y, -w], [x, y + h, -w * 0.82], [x, y + h, w * 0.82], [x, y, w]]; }), P, null, P, { part: 'hood' });
          const onTop = (x0, x1, z0, z1, lift) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [x, L.topY(x, z) + lift, z]);
          for (const sd of [-1, 1]) {
            faceTo(onTop(1.3, 1.72, sd * 0.45, sd * 0.62, 0.006), [0, 1, 0], B, { part: 'hood' });
            for (const x of [1.44, 1.58]) faceTo(onTop(x - 0.022, x + 0.022, sd * 0.455, sd * 0.615, 0.009), [0, 1, 0], [0.3, 0.3, 0.32], { part: 'hood' });
          }
        }));
        // ---- the front bumper: black, square, wrapped round the corners; the plate (the bull bar's spot lamps light the way) ----
        K.part('bumperF', () => {
          K.box(2.31, 0.36, 0, 0.18, 0.28, 1.8, 0, D, null, true);
          for (const sd of [-1, 1]) K.box(2.13, 0.38, sd * 0.88, 0.2, 0.24, 0.1, 0, D, null, true);
          K.rect(2.403, 0.5, 0, 0.5, 0.11, [0.93, 0.93, 0.9]);
        }, { hinge: [[2.3, 0.36, -0.9], [2.3, 0.36, 0.9]] });
        // ---- the bull bar (its own part): a hoop over the grille standing on the bumper, its wings out under the head lamps to the bumper's
        //      corners, the winch's drum on the bumper inside the hoop, two round spot lamps on its top bar (it tips forward off the car) ----
        K.part('bullBar', () => {
          K.sweep([[-0.03, -0.03], [0.03, -0.03], [0.03, 0.03], [-0.03, 0.03]], [[2.37, 0.62, -0.38], [2.38, 1.08, -0.38], [2.38, 1.08, 0.38], [2.37, 0.62, 0.38]], T);
          for (const sd of [-1, 1]) K.bar([2.38, 0.95, sd * 0.38], [2.35, 0.64, sd * 0.86], 0.026, T, { n: 4 });
          K.cyl([2.33, 0.71, -0.17], [2.33, 0.71, 0.17], 0.06, [0.42, 0.42, 0.44], { n: 6, capA: T, capB: T });   // (the cable on the drum)
          K.deli('relijske_luci', () => { for (const sd of [-1, 1]) K.cyl([2.34, 1.18, sd * 0.22], [2.42, 1.18, sd * 0.22], 0.068, B, { n: 6, capB: K.lampHead }); });   // (the garage's in their place: mounts.relijske_luci)
        }, { hinge: [[2.37, 0.62, -0.38], [2.37, 0.62, 0.38]] });
        // ---- the snorkel up the right A-pillar (from the right front wing: it goes with it), its intake facing forward over the roof line ----
        K.hinge('fenderR', [1.06, 0.44, 0.995], [1.06, 1.25, 0.995]);   // (as the left one: at its edge by the door, the snorkel's top behind it)
        K.part('fenderR', () => K.sweep([[-0.04, -0.04], [0.04, -0.04], [0.04, 0.04], [-0.04, 0.04]], [[1.2, 0.98, 0.975], [1.12, 1.24, 0.972], [0.84, 1.9, 0.93], [0.96, 1.97, 0.93]], B, { capB: [0.26, 0.26, 0.28] }));
        // ---- the tail: the lamps up the corners (their black surrounds on the quarters), the bumper, the tailgate (its window, hinges on the
        //      right, handle, the ladder on its left) ----
        for (const sd of [-1, 1]) K.rect(-2.163, 0.9, sd * 0.8, 0.17, 0.44, B, { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' });   // (each a part of its own with its surround, on the quarter)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.17, 0.92, sd * 0.8, 0.13, 0.36, { host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in the surrounds: mounts.zadnje_luci)
        K.part('bumperR', () => {
          K.box(-2.19, 0.36, 0, 0.14, 0.28, 1.8, 0, D, null, true);
          for (const sd of [-1, 1]) K.box(-2.06, 0.38, sd * 0.88, 0.2, 0.24, 0.1, 0, D, null, true);
          K.rect(-2.262, 0.62, 0, 0.9, 0.04, AL, { dir: '-x' });                              // (the step plate along its top)
        }, { hinge: [[-2.2, 0.36, -0.9], [-2.2, 0.36, 0.9]] });
        K.box(-2.259, 0.415, 0, 0.006, 0.11, 0.5, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the number plate: a thin plate, a part of its own on the bumper)
        K.part('tailgate', () => {
          K.rect(-2.163, 1.6, 0, 1.24, 0.26, G, { dir: '-x' });                               // the window over the spare
          for (const y of [0.9, 1.5]) K.rect(-2.163, y, 0.67, 0.08, 0.07, B, { dir: '-x' });   // the hinges (on the right)
          K.rect(-2.163, 1.0, -0.6, 0.05, 0.14, B, { dir: '-x' });                            // the handle (on the left, between the ladder's rungs)
          for (const sd of [-1, 1]) K.rect(-2.162, 1.2, sd * 0.705, 0.014, 1.1, DK, { dir: '-x' });   // (its shut lines)
          K.deli('zaluzije', () => {}, (n) => faceTo(n ? [[-2.167, 1.497, -0.1], [-2.17, 1.497, 0.37], [-2.17, 1.509, 0.37], [-2.167, 1.509, -0.1]]   // the wiper (flat on the glass, its tip 3 mm off it: a part
            : [[-2.167, 1.494, -0.1], [-2.17, 1.554, 0.45], [-2.17, 1.566, 0.45], [-2.167, 1.506, -0.1]], [-1, 0, 0], B, { part: 'wiperRear' }));   // of its own, on the gate; the garage's louvres over the glass: parked across under them, inside their rails)
          // the ladder left of the spare, up to the roof rack: two square rails standing off the gate, the rungs between them
          for (const z of [-0.46, -0.68]) K.bar([-2.205, 0.7, z], [-2.175, 1.95, z], 0.016, T, { n: 4 });
          for (const y of [0.86, 1.13, 1.4, 1.67]) K.rect(-2.205 + (y - 0.7) * 0.024, y, -0.57, 0.22, 0.026, T, { dir: '-x' });
        }, { hinge: [[-2.17, 0.66, 0.84], [-2.17, 1.74, 0.84]] });
        // ---- the spare wheel on the tailgate (its carrier on the gate's frame): the tyre, a cover over the rim in the paint; a part of its own on
        //      the gate (parts.extra.spare, on: 'tailgate'): it swings open and leaves with the gate, or by itself (Core's spare: at 80 % of the
        //      damage, wobbling from 50 %) ----
        K.part('spare', () => {
          const TY = [0.045, 0.045, 0.05], ring = (x) => { const R = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 0.35 : 0.38; R.push([x, 1.06 + Math.sin(a) * r, Math.cos(a) * r]); } return R; };
          K.skin([ring(-2.18), ring(-2.41)], TY, null, TY);                                  // the tyre: its tread in blocks (its face to the gate unseen)
          K.discX(-2.412, 1.06, 0, 0.235, 10, [0.66, 0.67, 0.7], -1);                       // the rim's edge round
          K.discX(-2.417, 1.06, 0, 0.2, 10, P, -1);                                         // a cover over it, in the paint
          K.bar([-2.2, 0.98, 0], [-2.17, 0.66, 0], 0.03, B, { n: 4 });                       // the carrier's arm down to the frame
        });
        // ---- the roof rack the length of the roof (never crushed): the frame on its feet, a slat either side of the start number; the light bar
        //      as its front member (four round lamps); the load on it, seen from above: two orange sand boards along its sides, a bag under
        //      a tarp strapped down at its front (no jerrycans: the user's decision of 9. 11. 2026, docs/avti-kolibri.md) ----
        K.part('roofRack', () => {
          for (const sd of [-1, 1]) K.box(-0.68, 1.865, sd * 0.8, 2.68, 0.095, 0.05, 0, B, null, true);   // the frame: its sides, its rear end
          K.box(-2.015, 1.865, 0, 0.05, 0.095, 1.65, 0, B, null, true);
          for (const x of [-0.18, -1.13]) K.box(x, 1.865, 0, 0.05, 0.035, 1.56, 0, B, null, true);   // the slats across (clear of the number)
          for (const sd of [-1, 1]) for (const x of [0.5, -0.65, -1.85]) K.rect(x, 1.828, sd * 0.826, 0.07, 0.076, D, { dir: sd < 0 ? '-z' : 'z' });   // its feet
          const RL = K.fitted.relijske_luci || 0;   // (the garage's roof bar, mounts.relijske_luci 9-12, in the light bar's place)
          if (!(RL >= 9 && RL <= 12)) { K.box(0.675, 1.86, 0, 0.1, 0.12, 1.65, 0, B, null, true);   // the light bar
            for (const z of [-0.5, -0.17, 0.17, 0.5]) K.discX(0.727, 1.92, z, 0.042, 6, K.lampHead, 1); }
          const OR = K.rgb(0xf08a1c), ORD = [0.6, 0.29, 0.05], TP = [0.52, 0.48, 0.36];
          for (const sd of [-1, 1]) {   // the sand boards (their studded tread darker)
            K.box(-1.37, 1.9, sd * 0.6, 1.15, 0.04, 0.32, 0, OR, null, true);
            for (const x of [-1.75, -1.37, -0.99]) K.rect(x, 1.942, sd * 0.6, 0.2, 0.2, ORD, { dir: 'y' });
          }
          const bag = [[-0.4, 0], [-0.43, 0.12], [-0.34, 0.24], [0.34, 0.24], [0.43, 0.12], [0.4, 0]];
          K.skin([0.0, 0.55].map(x => bag.map(([z, h]) => [x, 1.9 + h, z])), TP, TP, TP);   // the bag under its tarp, its two straps
          for (const x of [0.13, 0.42]) K.rect(x, 2.143, 0, 0.045, 0.66, B, { dir: 'y' });
        }, { noCrush: true, hinge: [[-2.0, 1.85, -0.8], [-2.0, 1.85, 0.8]] });
        // ---- the rock sliders under the doors (square tubes along the sills, their ends at the flares), the mud flaps behind the wheels ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.bar([-0.84, 0.45, sd * 0.95], [0.97, 0.45, sd * 0.95], 0.034, T, { n: 4 });
          K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) for (const x of [1.03, -1.8]) K.rect(x, 0.27, sd * 0.85, 0.27, 0.34, B, { dir: '-x' }); });   // (the garage's: mounts.lovilci_blata)
        });
        // ---- the underside (the garage's view from below, over the lift): the floor, the ladder frame's rails and cross-members, the two solid
        // axles with their heads left of the middle, the shafts to them from the transfer case, the arms, the tank outside the right rail, the
        // skid plate, the stock exhaust. Between the wheels nothing under the rock sliders' foot (y 0.416); the axles and their arms are behind the wheels.
        // Clear of the garage's pipes (mounts.auspuh: from z 0.55 at the tail to 0.22, or 0.09 either side of the middle) ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], FR = [0.13, 0.13, 0.14], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const hi = K.hi, fit = K.fitted || {}, AF = K.arches[0].x, AR = K.arches[1].x, WZ = 0.655, HZ = -0.205, SZ = -0.17;   // (WZ: the wheel houses' inner walls; HZ, SZ: the axles' heads, the shafts)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, w, col, zc = 0) => fc([[x0, y0, zc - w], [x1, y1, zc - w], [x1, y1, zc + w], [x0, y0, zc + w]], col || PAN, [0, -1, 0]);   // (a strip from x0 to x1, half width w round zc, seen from below)
          // (an open-topped trough under the floor: its foot x0 .. x1, half width w round zc, at y0; its walls flare by e up to y1; ax 'x' or 'z': only the two walls along it)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB, ax) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) if (!ax || (ax === 'x') === (i % 2 === 0)) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          K.part('body', () => {
            pan(1.94, 0.472, 2.2, 0.478, 0.84); pan(1.06, 0.472, 1.94, 0.472, WZ); pan(-0.91, 0.472, 1.06, 0.472, 0.86);   // the floor: the nose's, between the front wheel houses, the cabin's
            pan(-1.79, 0.472, -0.91, 0.472, WZ); pan(-2.13, 0.476, -1.79, 0.472, 0.84);   // between the rear ones, the tail's
            for (const sd of [-1, 1]) tub(-2.1, 2.16, sd * 0.42, 0.035, 0.424, 0.472, 0, FR, null, 'x');   // the frame's rails
            for (const x of hi ? [-1.72, -0.82, 0.62, 1.98] : [-0.82, 0.62]) tub(x - 0.04, x + 0.04, 0, 0.385, 0.436, 0.472, 0, FR, null, 'z');   // its cross-members
            for (const [x, s] of [[AF, -1], [AR, 1]]) {   // the solid axles; their heads, the shafts' side towards the middle; the arms from the rails to them
              K.bar([x, 0.38, -0.7], [x, 0.38, 0.7], 0.038, STL, { n: hi ? 6 : 3 });
              tub(x - 0.1, x + 0.1, HZ, 0.08, 0.29, 0.43, 0.012, STL, PAN2);
              K.bar([x + s * 0.11, 0.39, SZ], [0.02 - s * 0.16, 0.442, SZ], 0.021, ALU2, { n: hi ? 6 : 3 });
              for (const sd of [-1, 1]) {
                if (hi) K.bar([x, 0.345, sd * 0.53], [x + s * 0.68, 0.434, sd * 0.42], 0.019, STL, { n: 4 });
                else pan(x, 0.342, x + s * 0.68, 0.42, 0.022, STL, sd * 0.5); }
            }
            tub(-0.14, 0.18, -0.09, 0.15, 0.417, 0.472, 0.02, ALU, ALU2);   // the transfer case (the gearbox ahead of it on High)
            tub(-0.78, 0.0, 0.655, 0.15, 0.418, 0.472, 0.02, PAN2, [0.12, 0.12, 0.13]);   // the fuel tank, outside the right rail
            pan(1.64, 0.416, 2.2, 0.392, 0.36, ALU2);   // the skid plate from the bumper's foot to the front axle
            if (hi) {
              for (const sd of [-1, 1]) fc([[1.64, 0.416, sd * 0.36], [2.2, 0.392, sd * 0.36], [2.2, 0.43, sd * 0.385], [1.64, 0.436, sd * 0.385]], ALU2, [0, 0, sd]);   // its turned-up edges, the pressed ribs, the bolts
              for (const z of [-0.2, 0, 0.2]) tub(1.72, 2.12, z, 0.02, 0.388, 0.406, 0.006, ALU, null, 'x');
              for (const x of [1.68, 2.15]) for (const z of [-0.3, -0.1, 0.1, 0.3]) pan(x - 0.011, x < 2 ? 0.412 : 0.392, x + 0.011, x < 2 ? 0.411 : 0.391, 0.011, FR, z);
              tub(0.2, 1.02, 0, 0.11, 0.422, 0.472, 0.02, ALU2, ALU);   // the gearbox and its bell towards the engine, the sump behind the axle
              tub(0.86, 1.04, 0, 0.16, 0.426, 0.472, 0.02, ALU, ALU2); tub(1.12, 1.36, 0.06, 0.13, 0.418, 0.472, 0.02, [0.16, 0.16, 0.17], [0.19, 0.19, 0.2]);
              for (const x of [0.32, 0.42, 0.52, 0.72, 0.82]) K.rect(x, 0.4205, 0, 0.012, 0.2, ALU2, { dir: '-y' });   // its fins
              for (const [x, s] of [[AF, -1], [AR, 1]]) {
                K.cyl([x - s * 0.1, 0.362, HZ], [x - s * 0.125, 0.362, HZ], 0.07, PAN2, { n: 6, capA: null, r2: 0.05 });   // the heads' covers, the shafts' joints, the ends' flanges
                K.cyl([x + s * 0.112, 0.39, SZ], [x + s * 0.17, 0.393, SZ], 0.033, STL, { n: 5, capA: null, capB: null }); K.cyl([0.02 - s * 0.22, 0.436, SZ], [0.02 - s * 0.165, 0.44, SZ], 0.03, STL, { n: 5, capA: null, capB: null });
                for (const sd of [-1, 1]) {
                  K.cyl([x, 0.38, sd * 0.62], [x, 0.38, sd * 0.66], 0.062, FR, { n: 6, [sd < 0 ? 'capA' : 'capB']: null });
                  K.cyl([x + s * 0.65, 0.43, sd * 0.425], [x + s * 0.71, 0.438, sd * 0.415], 0.027, RUB, { n: 5, capA: null, capB: null });   // the arms' bushes at the frame
                  K.bar([x - s * 0.045, 0.385, 0.02], [x - s * 0.045, 0.385, sd * 0.62], 0.005, CU, { n: 3 });   // the brake lines along the axles
                  if (!fit.vzmeti) for (const y of [0.424, 0.446]) K.cyl([x, y, sd * 0.545], [x, y + 0.01, sd * 0.545], 0.052, STL, { n: 7, capA: null, capB: null });   // the stock springs' coils
                  if (!fit.amortizerji) { K.bar([x - s * 0.13, 0.35, sd * 0.57], [x - s * 0.17, 0.472, sd * 0.6], 0.022, PAN2, { n: 4 }); K.bar([x, 0.36, sd * 0.57], [x - s * 0.13, 0.35, sd * 0.57], 0.012, STL, { n: 3 }); } }   // the stock dampers, their feet on the axle
                if (!fit.stabilizatorji) { K.bar([x - s * 0.24, 0.425, -0.5], [x - s * 0.24, 0.425, 0.5], 0.012, STL, { n: 4 });   // the stock anti-roll bars, their ends to the axle
                  for (const sd of [-1, 1]) K.bar([x - s * 0.24, 0.425, sd * 0.5], [x - s * 0.02, 0.37, sd * 0.58], 0.012, STL, { n: 3 }); }
                K.bar([x - s * 0.17, 0.4, -0.44], [x - s * 0.15, 0.372, 0.5], 0.014, STL, { n: 4 });   // the Panhard rods
                K.bar([x - s * 0.045, 0.385, 0.02], [x + s * 0.3, 0.43, 0.37], 0.006, RUB, { n: 3 });   // the brake hoses to the frame
              }
              K.bar([AF + 0.19, 0.36, -0.62], [AF + 0.19, 0.36, 0.62], 0.013, STL, { n: 4 }); for (const sd of [-1, 1]) K.bar([AF + 0.19, 0.36, sd * 0.62], [AF, 0.37, sd * 0.66], 0.014, STL, { n: 3 });   // the track rod, its arms, the steering damper
              K.cyl([AF + 0.215, 0.376, 0.1], [AF + 0.215, 0.376, 0.36], 0.02, ALU2, { n: 5 });
              for (const x of [-0.62, -0.16]) tub(x - 0.014, x + 0.014, 0.655, 0.156, 0.4155, 0.472, 0.02, STL);   // the tank's straps
              K.bar([-1.9, 0.43, -0.37], [1.8, 0.43, -0.37], 0.005, CU, { n: 3 }); K.bar([-0.4, 0.43, 0.37], [1.3, 0.43, 0.37], 0.006, FR, { n: 3 });   // the brake line and the fuel line along the rails
              for (const sd of [-1, 1]) { for (const x of [-1.95, -0.55, 1.0]) K.cyl([x, 0.44, sd * 0.49], [x, 0.472, sd * 0.49], 0.03, RUB, { n: 5, capB: null });   // the body's mounts on the frame
                for (const z of [0.56, 0.68]) if (sd < 0) tub(-0.7, 0.85, -z, 0.02, 0.463, 0.472, 0.01, PAN2); }   // the floor's pressed ribs
            }
          }, { sub: 'dno', noCrush: true });
          if (!fit.auspuh) K.part('body', () => {   // the stock exhaust: over the rear axle, the silencer across the tail behind the bumper
            K.bar([1.0, 0.442, 0.25], [-1.95, 0.442, 0.25], 0.022, EXH, { n: hi ? 6 : 3 });
            K.cyl([-1.98, 0.412, -0.5], [-1.98, 0.412, 0.3], 0.055, EXH, hi ? { n: 8 } : { n: 4, capB: null });
            if (hi) {
              K.cyl([0.5, 0.445, 0.25], [0.16, 0.445, 0.25], 0.03, ALU2, { n: 6 });   // the catalyst, the hangers, the silencer's strap, the tail pipe over the bumper's foot
              for (const x of [-0.45, -1.1]) K.box(x, 0.43, 0.25, 0.014, 0.042, 0.06, 0, RUB, null, true);
              K.cyl([-1.98, 0.412, -0.17], [-1.98, 0.412, -0.14], 0.058, STL, { n: 8, capA: null, capB: null });
              K.bar([-1.98, 0.4, -0.5], [-2.12, 0.392, -0.6], 0.022, EXH, { n: 5 });
            } }, { sub: 'dno', noCrush: true }); }
        K.hinge('hood', [1.08, 1.19, -0.8], [1.08, 1.19, 0.8]);
        K.hinge('doorL', [1.05, 0.6, -0.93], [1.05, 1.2, -0.93]); K.hinge('doorR', [1.05, 0.6, 0.93], [1.05, 1.2, 0.93]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin: the carpet with its mats, the sills,
        //      the tunnel, the dashboard with its binnacle (four dials) and the wood band, the centre stack (vents, the display, the heater's
        //      knobs, the three lock switches), the glovebox under the grab handle, the wheel, the leather seats and the bench (bolsters,
        //      headrests, belts), the console with the gear and the transfer levers and the hand brake, the pedals, the doors' cards (with the
        //      doors); the B-pillars' feet; the V8. Nothing over the old seats' backs and nothing hanging from the roof (no interior mirror,
        //      no visors: the roof's room to cave in, crash.test.mjs) ----
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), BK = [-1, 0, 0], UP = [0, 1, 0], SZ = -0.42;
          const PL = [0.13, 0.13, 0.14], PL2 = [0.2, 0.2, 0.22], PL3 = [0.3, 0.31, 0.33], CP = [0.23, 0.21, 0.19], MAT = [0.1, 0.1, 0.11], BLK = [0.04, 0.04, 0.045];
          const LE = [0.62, 0.42, 0.24], LE2 = [0.44, 0.29, 0.16], WD = [0.38, 0.21, 0.1], RED = [0.8, 0.12, 0.08], WH = [0.92, 0.92, 0.89], AMB = [0.95, 0.55, 0.12], BELT = [0.25, 0.25, 0.27];
          const fc = (pts, col, out) => faceTo(pts, out, col, IN);
          // the floor: the carpet door to door, the rubber mat of the load bay between the wheels' housings, the four foot mats, the sills' tread plates, the tunnel, the toe boards
          fc([[-0.9, 0.485, -0.87], [1.035, 0.485, -0.87], [1.035, 0.485, 0.87], [-0.9, 0.485, 0.87]], CP, UP);
          fc([[-2.08, 0.485, -0.62], [-0.9, 0.485, -0.62], [-0.9, 0.485, 0.62], [-2.08, 0.485, 0.62]], MAT, UP);
          for (const sd of [-1, 1]) {
            for (const [x0, x1] of [[0.56, 0.93], [-0.33, -0.03]]) fc([[x0, 0.49, sd * 0.2], [x1, 0.49, sd * 0.2], [x1, 0.49, sd * 0.66], [x0, 0.49, sd * 0.66]], MAT, UP);
            K.box(0.09, 0.47, sd * 0.865, 1.9, 0.07, 0.05, 0, PL2, AL, true, IN);
            fc([[0.93, 0.487, sd * 0.13], [1.035, 0.64, sd * 0.13], [1.035, 0.64, sd * 0.87], [0.93, 0.487, sd * 0.87]], MAT, [-0.8, 0.6, 0]);
          }
          K.box(0.07, 0.47, 0, 1.92, 0.12, 0.26, 0, CP, null, true, IN);
          fc([[1.036, 0.47, -0.88], [1.036, 0.47, 0.88], [1.036, 0.82, 0.88], [1.036, 0.82, -0.88]], PL, BK);
          // the dashboard under the upright windscreen: a flat face, the wood band along it, a padded brow; its middle a shade lighter
          const prof = (z) => [[1.04, 0.8], [0.84, 0.8], [0.74, 0.88], [0.725, 1.0], [0.72, 1.08], [0.745, 1.165], [0.84, 1.195], [1.04, 1.195]].map(([x, y]) => [x, y, z]);
          K.skin([-0.875, -0.17, 0.17, 0.875].map(prof), (k, e) => e === 3 ? WD : e === 2 ? PL2 : PL, PL, PL, IN);
          // the binnacle over the column: the speedometer and the rev counter (white ticks, the last two red), the fuel and the temperature between them
          K.box(0.76, 1.1, SZ, 0.16, 0.155, 0.38, 0, PL, PL, true, IN);
          for (const [dz, dy, r, big] of [[-0.098, 0.078, 0.06, 1], [0.098, 0.078, 0.06, 1], [0, 0.118, 0.027, 0], [0, 0.04, 0.027, 0]]) { const y = 1.1 + dy, z = SZ + dz;
            K.discX(0.679, y, z, r + 0.006, big ? 10 : 8, AL, -1, IN); K.discX(0.677, y, z, r, big ? 10 : 8, BLK, -1, IN);
            const P = (a, q) => [0.675, y + Math.cos(a) * q, z + Math.sin(a) * q];
            if (big) for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.7; fc([P(a - 0.07, r * 0.68), P(a + 0.07, r * 0.68), P(a + 0.05, r * 0.92), P(a - 0.05, r * 0.92)], i > 4 ? RED : WH, BK); }
            const a = big ? (dz < 0 ? -0.9 : 0.5) : dy > 0.1 ? 0.6 : -0.5; fc([P(a + 1.57, r * 0.1), P(a - 1.57, r * 0.1), P(a, r * 0.8)].map(p => [0.674, p[1], p[2]]), RED, BK);
          }
          // the centre stack up from the console: two vents, the display (lit: a map's blue, an amber bar), the heater's three knobs, the three locks' switches (their lamps)
          K.box(0.735, 0.8, 0, 0.09, 0.3, 0.3, 0, PL2, PL2, true, IN);
          for (const sd of [-1, 1]) { K.rect(0.689, 1.065, sd * 0.07, 0.11, 0.04, BLK, Object.assign({ dir: '-x' }, IN)); K.rect(0.688, 1.065, sd * 0.07, 0.11, 0.006, AL, Object.assign({ dir: '-x' }, IN)); }
          K.rect(0.689, 0.975, 0, 0.25, 0.11, BLK, Object.assign({ dir: '-x' }, IN)); K.rect(0.688, 0.978, 0, 0.23, 0.085, [0.1, 0.27, 0.4], Object.assign({ dir: '-x' }, IN));
          K.rect(0.687, 0.943, 0, 0.23, 0.012, AMB, Object.assign({ dir: '-x' }, IN));
          for (const dz of [-0.085, 0, 0.085]) { K.discX(0.688, 0.89, dz, 0.02, 6, AL, -1, IN); K.rect(0.687, 0.9, dz, 0.006, 0.018, RED, Object.assign({ dir: '-x' }, IN));
            K.rect(0.689, 0.835, dz, 0.055, 0.032, PL3, Object.assign({ dir: '-x' }, IN)); K.rect(0.688, 0.842, dz, 0.02, 0.008, dz ? AMB : RED, Object.assign({ dir: '-x' }, IN)); }
          // the side vents in the wood band; the glovebox's lid and its latch, the grab handle over it (the passenger's)
          for (const sd of [-1, 1]) { K.rect(0.7195, 1.04, sd * 0.75, 0.15, 0.05, BLK, Object.assign({ dir: '-x' }, IN)); K.rect(0.7185, 1.04, sd * 0.75, 0.15, 0.006, AL, Object.assign({ dir: '-x' }, IN)); }
          fc([[0.7365, 0.895, 0.24], [0.7365, 0.895, 0.8], [0.7245, 0.99, 0.8], [0.7245, 0.99, 0.24]], PL3, BK);
          K.rect(0.7225, 0.975, 0.52, 0.06, 0.014, AL, Object.assign({ dir: '-x' }, IN));
          K.bar([0.685, 1.04, 0.3], [0.685, 1.04, 0.62], 0.012, PL, inn());
          for (const z of [0.3, 0.62]) K.bar([0.724, 1.04, z], [0.685, 1.04, z], 0.01, AL, inn({ n: 3 }));
          // the wheel: a thick rim on three spokes, a padded hub, the column into the binnacle, the two stalks
          { const C = [0.6, 1.2, SZ], ax = [0.94, -0.34], R = 0.185, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.08, 0.08, 0.085], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, AL, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capA: PL2 }));
            K.cyl(at(0, 0, 0.02), at(0, 0, 0.2), 0.03, PL2, inn({ n: 6 }));
            for (const s of [-1, 1]) K.bar(at(0, 0, 0.07), at(0, s * 0.15, 0.05), 0.008, PL3, inn({ n: 3 })); }
          // the seats: tan leather, darker bolsters; the base, the cushion between its bolsters, the back (its panel, the belt across it), the headrest, the buckle at the console
          const back = (x0, tl, h) => (t, z, off) => [x0 - Math.sin(tl) * h * t + Math.cos(tl) * (off || 0), 0.93 + Math.cos(tl) * h * t + Math.sin(tl) * (off || 0), z];
          for (const sd of [-1, 1]) { const z0 = sd * 0.42, bk = back(0.02, 0.2, 0.56);
            K.box(0.25, 0.485, z0, 0.44, 0.32, 0.42, 0, PL, null, true, IN);
            K.box(0.26, 0.8, z0, 0.5, 0.14, 0.4, 0, LE, LE, true, IN);
            for (const s of [-1, 1]) K.box(0.26, 0.8, z0 + s * 0.23, 0.5, 0.18, 0.07, 0, LE2, LE2, true, IN);
            K.plate([bk(0, z0 - 0.25), bk(1, z0 - 0.22), bk(1, z0 + 0.22), bk(0, z0 + 0.25)], 0.08, LE2, IN);
            fc([bk(0.08, z0 - 0.15, 0.042), bk(0.08, z0 + 0.15, 0.042), bk(0.93, z0 + 0.14, 0.042), bk(0.93, z0 - 0.14, 0.042)], LE, [1, 0.2, 0]);
            K.plate([bk(1.02, z0 - 0.12, 0.005), bk(1.19, z0 - 0.11, 0.005), bk(1.19, z0 + 0.11, 0.005), bk(1.02, z0 + 0.12, 0.005)], 0.07, LE2, IN);
            fc([bk(0.98, z0 + sd * 0.2, 0.046), bk(0.98, z0 + sd * 0.15, 0.046), bk(0.04, z0 - sd * 0.22, 0.046), bk(0.1, z0 - sd * 0.24, 0.046)], BELT, [1, 0.2, 0]);
            K.box(0.05, 0.88, z0 - sd * 0.275, 0.05, 0.1, 0.025, 0, PL3, RED, true, IN);
          }
          { const bk = back(-0.85, 0.2, 0.5);   // (the bench: its back under the old one's top, the two outer headrests, the folded arm rest in its middle)
            K.box(-0.62, 0.485, 0, 0.46, 0.32, 1.44, 0, PL, null, true, IN);
            K.box(-0.62, 0.8, 0, 0.52, 0.14, 1.5, 0, LE, LE, true, IN);
            K.plate([bk(0, -0.75), bk(1, -0.73), bk(1, 0.73), bk(0, 0.75)], 0.08, LE2, IN);
            fc([bk(0.1, -0.1, 0.042), bk(0.1, 0.1, 0.042), bk(0.9, 0.1, 0.042), bk(0.9, -0.1, 0.042)], PL2, [1, 0.2, 0]);
            for (const sd of [-1, 1]) { const z0 = sd * 0.42;
              fc([bk(0.08, z0 - 0.24, 0.042), bk(0.08, z0 + 0.24, 0.042), bk(0.93, z0 + 0.23, 0.042), bk(0.93, z0 - 0.23, 0.042)], LE, [1, 0.2, 0]);
              K.plate([bk(1.02, z0 - 0.12, 0.005), bk(1.2, z0 - 0.11, 0.005), bk(1.2, z0 + 0.11, 0.005), bk(1.02, z0 + 0.12, 0.005)], 0.07, LE2, IN);
              fc([bk(0.98, z0 + sd * 0.26, 0.046), bk(0.98, z0 + sd * 0.21, 0.046), bk(0.04, z0 - sd * 0.2, 0.046), bk(0.1, z0 - sd * 0.22, 0.046)], BELT, [1, 0.2, 0]);
              K.box(-0.8, 0.94, z0 - sd * 0.26, 0.05, 0.05, 0.025, 0, PL3, RED, true, IN);
            } }
          // the console between the front seats: the padded arm rest behind, the gear lever in its gaiter, the short transfer lever (a red knob), the hand brake
          K.box(0.13, 0.59, 0, 0.34, 0.31, 0.24, 0, PL2, LE2, true, IN);
          K.box(0.5, 0.59, 0, 0.4, 0.21, 0.24, 0, PL2, PL3, true, IN);
          K.cyl([0.57, 0.8, 0], [0.555, 0.87, 0], 0.045, PL, inn({ n: 5, r2: 0.018 }));
          K.bar([0.555, 0.87, 0], [0.53, 0.99, 0], 0.01, AL, inn({ n: 3 }));
          K.box(0.53, 0.98, 0, 0.05, 0.045, 0.045, 0, PL, PL3, false, IN);
          K.bar([0.45, 0.8, 0.06], [0.43, 0.9, 0.06], 0.009, AL, inn({ n: 3 }));
          K.box(0.43, 0.895, 0.06, 0.04, 0.035, 0.04, 0, RED, null, false, IN);
          K.bar([0.33, 0.815, -0.07], [0.46, 0.875, -0.07], 0.015, PL, inn());
          // the pedals (the clutch, the brake, the accelerator) on their arms from under the dashboard, the foot rest beside them
          for (const [dz, w, h] of [[-0.13, 0.07, 0.07], [0, 0.08, 0.07], [0.13, 0.05, 0.12]]) { const z = SZ + dz;
            fc([[0.93, 0.6, z - w / 2], [0.93, 0.6, z + w / 2], [0.93 + h * 0.3, 0.6 + h, z + w / 2], [0.93 + h * 0.3, 0.6 + h, z - w / 2]], PL3, [-0.9, 0.3, 0]);
            K.bar([0.94, 0.65, z], [1.0, 0.81, z], 0.008, AL, inn({ n: 3 })); }
          fc([[0.9, 0.5, SZ - 0.32], [0.9, 0.5, SZ - 0.22], [0.99, 0.66, SZ - 0.22], [0.99, 0.66, SZ - 0.32]], PL3, [-0.9, 0.3, 0]);
          // the doors' cards (inside both doors of a side, going with them): the panel, the leather insert under the wood strip, the arm rest and its pull, the latch, the speaker and the pocket
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.885, oo = { inner: true, host }, od = () => ({ dir: sd < 0 ? 'z' : '-z', inner: true, host });
            for (const [xc, w, front] of [[0.54, 0.92, 1], [-0.44, 0.76, 0]]) {
              K.rect(xc, 0.86, z, w, 0.6, PL2, od());
              K.rect(xc, 1.0, z - sd * 0.002, w - 0.1, 0.17, LE, od());
              K.rect(xc, 1.125, z - sd * 0.002, w - 0.04, 0.035, WD, od());
              K.box(xc - 0.06, 0.84, z - sd * 0.035, w * 0.6, 0.05, 0.07, 0, LE2, LE2, true, oo);
              K.bar([xc + 0.02, 0.95, z - sd * 0.006], [xc + 0.16, 0.9, z - sd * 0.045], 0.009, AL, { n: 3, inner: true, host });
              K.rect(xc + w / 2 - 0.12, 1.0, z - sd * 0.004, 0.08, 0.03, AL, od());
              K.rect(xc - 0.05, 0.66, z - sd * 0.002, w * 0.55, 0.11, PL, od());
              if (front) K.rect(xc + 0.33, 0.68, z - sd * 0.003, 0.15, 0.15, BLK, od());
            } }
        }
        for (const sd of [-1, 1]) K.box(0.01, 0.5, sd * 0.89, 0.08, 0.7, 0.06, 0, P, null, false, { inner: true, part: 'body' });   // (the B-pillars' feet)
        // the load behind the rear bench (what the chase camera sees once the tailgate is gone): a crate; the housings over the
        // rear wheels (the tubs are seen from outside only: from the load bay they would show the tyres)
        for (const sd of [-1, 1]) K.box(-1.35, 0.46, sd * 0.75, 0.92, 0.42, 0.26, 0, K.lining, null, true, { inner: true, part: 'body' });
        K.box(-1.62, 0.47, -0.36, 0.48, 0.34, 0.5, 0, [0.42, 0.33, 0.22], null, true, { inner: true, part: 'body' });   // (clear of the wheel's tub)
        // ---- the engine bay (the inner block: seen once the bonnet is open or off): a 90 degree V8 along the car, its belt drive to the
        //      grille, its two banks leaning 45 degrees out of the block (the valve covers on top), the intake's plenum in the V; the
        //      radiator across the nose behind the grille, the battery ahead of the left front wheel, the air filter's box behind the left
        //      bank (the garage's wrap round both: mounts.akumulator, mounts.filter_zraka). The turbo's place beside the right bank and
        //      the control box's behind it stay free. Visoki (K.hi): the small parts ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), rd = (dir) => Object.assign({ dir }, IN), hi = K.hi, q = Math.SQRT1_2;
          const EB = [0.36, 0.37, 0.39], HD = [0.56, 0.57, 0.6], VC = [0.6, 0.12, 0.1], PL = [0.7, 0.71, 0.74], HOT = [0.44, 0.31, 0.25], HS = [0.08, 0.08, 0.09], ST = [0.48, 0.49, 0.52], TK = [0.86, 0.85, 0.78], RED = [0.7, 0.1, 0.08];
          const X0 = 1.37, X1 = 1.95, CX = [1.45, 1.59, 1.73, 1.87];   // (the engine's ends, its cylinders)
          const bp = (x, s, t, u) => [x, 0.64 + (t + u) * q, s * (t - u) * q];   // (a bank's point at x: t up the bank's axis from the crank, u across it toward the V's middle)
          const ib = (x, y, z, l, h, w, col, top) => K.box(x, y, z, l, h, w, 0, col, top || null, true, IN);
          const fc = (p, o, col) => { const [a, b, c] = p, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);          // (a face turned toward o)
            K.face((u[1] * w[2] - u[2] * w[1]) * o[0] + (u[2] * w[0] - u[0] * w[2]) * o[1] + (u[0] * w[1] - u[1] * w[0]) * o[2] < 0 ? p.slice().reverse() : p, col, IN); };
          fc([[X1, 0.5, 0.13], [X1, 0.5, -0.13], [X1, 0.705, -0.165], [X1, 0.8, 0], [X1, 0.705, 0.165]], [1, 0, 0], EB);   // the block's front
          for (const s of [-1, 1]) { K.rect(1.6, 0.815, s * 0.34, 0.66, 0.14, PL, rd('y'));   // the heat shield over the exhaust, on the bank's side (the garage's filters, turbos and control boxes stand on it)
            if (hi) fc([[X0, 0.5, s * 0.13], [X1, 0.5, s * 0.13], [X1, 0.705, s * 0.165], [X0, 0.705, s * 0.165]], [0, 0, s], EB);   // the block's side (under the shield)
            const E = [[0.16, -0.07], [0.36, -0.07], [0.36, 0.07], [0.16, 0.07]];                                               // the bank with its valve cover (its foot is in the block)
            [[0, -q, s * q], [0, q, s * q], [0, q, -s * q]].forEach((o, i) => fc([bp(X1, s, ...E[i]), bp(X1, s, ...E[i + 1]), bp(X0, s, ...E[i + 1]), bp(X0, s, ...E[i])], o, VC));
            for (const [x, d] of [[X1, 1], [X0, -1]]) fc(E.map(e => bp(x, s, ...e)), [d, 0, 0], HD); }
          ib(1.66, 0.93, 0, 0.52, 0.1, 0.22, PL);                                                                                  // the intake's plenum in the V
          K.rect(2.12, 0.83, 0, 0.76, 0.44, [0.2, 0.2, 0.21], rd('-x')); K.rect(2.155, 1.05, 0, 0.07, 0.76, [0.42, 0.44, 0.47], rd('y'));   // the radiator: its core, its top tank
          K.deli('akumulator', () => { ib(2.07, 0.49, -0.5, 0.2, 0.17, 0.14, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18]);
            if (hi) { for (const dz of [-0.04, 0.04]) K.rect(2.07, 0.664, -0.5 + dz, 0.03, 0.03, dz < 0 ? RED : ST, rd('y'));   // (its terminals, the lead to the fuse box, the earth strap)
              K.bar([2.07, 0.675, -0.54], [1.7, 0.88, -0.7], 0.008, RED, inn(3)); K.bar([2.07, 0.675, -0.46], [2.0, 0.5, -0.36], 0.008, HS, inn(3)); } });
          K.deli('filter_zraka', () => { ib(1.26, 0.8, -0.44, 0.26, 0.14, 0.2, HS, [0.16, 0.16, 0.18]);
            if (hi) K.bar([1.29, 0.9, -0.35], [1.29, 0.975, -0.03], 0.034, HS, inn(4)); });                                       // (its duct to the throttle)
          if (hi) {
            for (const s of [-1, 1]) {
              for (const x of CX) { const a = bp(x, s, 0.22, -0.07), r0 = [x, 1.0, s * 0.1], r1 = bp(x, s, 0.362, 0.055), dn = (p, d) => [p[0] + d, p[1] - 0.03, p[2]];
                fc([[x - 0.025, a[1], a[2]], [x + 0.025, a[1], a[2]], [x + 0.005, 0.68, s * 0.3], [x - 0.045, 0.68, s * 0.3]], [0, q, s * q], HOT);   // the exhaust manifold: a pipe a cylinder
                for (const d of [-0.026, 0.026]) fc([r0, r1, dn(r1, d), dn(r0, d)], [d, 0.01, 0], PL);                            // the intake's runner
                fc([[-0.02, -0.035], [0.02, -0.035], [0.02, 0.005], [-0.02, 0.005]].map(([k, u]) => bp(x + k, s, 0.364, u)), [0, q, s * q], HS); }   // the coil on its plug
              K.cyl([1.9, 0.665, s * 0.29], [1.36, 0.655, s * 0.29], 0.034, HOT, inn(4, { capB: null }));                         // the collector
              K.bar([1.36, 0.655, s * 0.29], [1.14, 0.5, s * 0.24], 0.032, HOT, inn(4));                                          // the down pipe to the bulkhead
              K.bar(bp(X1 - 0.03, s, 0.372, -0.045), bp(X0 + 0.03, s, 0.372, -0.045), 0.008, HS, inn(3)); }                      // the coils' loom
            // the belt drive: the crank's pulley, the water pump's, the alternator, the belt round them; the fan on the radiator
            K.discX(2.03, 0.62, 0, 0.075, 8, HS, 1, IN); K.discX(2.03, 0.82, 0, 0.05, 6, HD, 1, IN);
            K.cyl([1.96, 0.8, 0.2], [2.03, 0.8, 0.2], 0.055, HD, inn(5, { capA: null, capB: HS }));
            K.face([[2.02, 0.545, 0], [2.02, 0.62, -0.08], [2.02, 0.875, -0.01], [2.02, 0.86, 0.215], [2.02, 0.75, 0.24]], [0.14, 0.14, 0.15], IN);
            K.discX(2.105, 0.84, 0, 0.18, 8, HS, -1, IN); K.discX(2.1, 0.84, 0, 0.05, 6, ST, -1, IN);
            ib(2.15, 1.05, 0.2, 0.045, 0.02, 0.045, HS);                                                                         // the radiator's cap
            // the hoses: the upper from the thermostat over the left bank's end, the lower to the water pump
            K.bar([1.93, 0.93, 0], [2.02, 1.0, -0.24], 0.024, HS, inn(3)); K.bar([2.02, 1.0, -0.24], [2.13, 1.0, -0.28], 0.024, HS, inn(3));
            K.bar([1.97, 0.72, 0.08], [2.13, 0.64, 0.3], 0.024, HS, inn(4));
            // the throttle behind the plenum, the oil filler's cap on the left cover, the dipstick by the right bank's front
            K.cyl([X0 + 0.03, 0.98, 0], [1.25, 0.98, 0], 0.045, ST, inn(5, { capA: null }));
            K.cyl(bp(1.52, -1, 0.355, 0.035), bp(1.52, -1, 0.385, 0.035), 0.026, HS, inn(4, { capA: null }));
            K.bar([1.92, 0.6, 0.15], [1.94, 0.93, 0.31], 0.006, [0.9, 0.78, 0.1], inn(3));
            // the snorkel's duct along the bulkhead from the right wing down into the filter's box
            K.bar([1.115, 1.03, 0.86], [1.115, 1.03, -0.44], 0.04, HS, inn(3)); K.bar([1.115, 1.045, -0.44], [1.18, 0.9, -0.44], 0.04, HS, inn(3));
            // the brake servo on the bulkhead before the driver, its cylinder's reservoir; the coolant's tank on the right inner wing, the
            // washer's bottle ahead of the wheel; the fuse box on the left inner wing, its loom to the engine
            K.cyl([1.075, 0.86, -0.68], [1.16, 0.86, -0.68], 0.085, HS, inn(6, { capA: null })); ib(1.21, 0.87, -0.68, 0.1, 0.08, 0.06, TK, HS);
            ib(1.68, 0.815, 0.74, 0.18, 0.14, 0.12, TK); ib(1.68, 0.955, 0.74, 0.05, 0.02, 0.05, HS);
            K.bar([1.76, 0.93, 0.7], [2.14, 1.03, 0.34], 0.009, HS, inn(3));
            ib(2.06, 0.49, 0.6, 0.16, 0.2, 0.12, TK, [0.15, 0.3, 0.6]);
            ib(1.62, 0.815, -0.74, 0.2, 0.08, 0.13, HS, [0.18, 0.18, 0.2]);
            K.bar([1.52, 0.86, -0.7], [1.4, 0.9, -0.3], 0.01, HS, inn(3));
          }
        }
        // (none stock: the garage's exhaust, tow points, kit, stripes, decals, sun strip and calipers where mounts has them; the hidden parts)
        for (const id of ['auspuh', 'vlecne_kljuke', 'aero', 'crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
      },
    },
  });
})();
