/* Vehicle 'hrosc' — SKAKAČ 1600: a Baja-style cut-down beetle, rear air-cooled flat four. Signature features: 1) the round beetle cabin on
   a raised long-travel chassis, 2) an exo-cage over the roof and down to the bumpers, 3) cut-away short wings over big off-road tyres, 4)
   a light bar on the roof hoop, 5) the exposed engine at the rear. L 3.90 W 1.80 H 1.55, wheelbase 2.40, overhangs F 0.62 R 0.88 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the round lamp on each front wing's pod (its lens and chrome ring; u out from the car's middle,
  // v up; metres round z 0.69, y 0.865): every option takes this outline
  const ROUND = Array.from({ length: 12 }, (_, i) => [0.1 * Math.cos(i * Math.PI / 6), 0.1 * Math.sin(i * Math.PI / 6)]);
  VEHICLE_DEFS.push({
    id: 'hrosc', name: 'SKAKAČ 1600', cat: 'teren', ord: 3, drive: 'RR',
    desc: 'Puščavski skakač z motorjem zadaj: dolg hod vzmetenja, zunanja kletka in luči na strehi.',
    phys: { mass: 850, a: 1.33, b: 1.07, kI: 1.05, kw: 110, redline: 6000, idle: 850, gears: [3.4, 2.1, 1.42, 1], final: 4.51, rw: 0.38, cDrag: 0.5, len: 3.9, wid: 1.8, steerMax: 0.62,
      tracK: 0.95, brakeK: 0.9, spinK: 0.6, loose: 1.2, looseDrag: 0.45, landV: 18, landK: 0.5, sway: 1.5 },
    arc: { amax: 1.55, kv: 1.85, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.04, thr: 0.01, liftP: 0.2, pwr: 0.07, out: 1.3, turn: 1.08, w: 1, tv: 1.12 },   // (the RR layer: the engine behind the rear axle, a pendulum on a lift; its own out, tv)
    stats: { power: 2, grip: 4, weight: 10, drift: 9 },
    price: 16000, pk: 'ta1', field: ['hrosc'],
    sipe: [{ id: 'W', g: 0, lx: 0.35, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.53, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.06, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.06, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.19, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.19, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'flat4', hz: 1.05, loud: 1 },
    expect: { t100: [3.36, 3.94], vmax: [174, 185], latG: [1.98, 2.08], d100: [24.8, 27.4] },
    partNames: { cover: 'engine lid', lightbar: 'light bar', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 1.55, y0: 0.42,
      extra: {
        hood: { lx: 0.74, f: 0.41 },
        cover: { z: 1, th: 0.72, m: 6, rW: 0.36, h: 0.06, lx: -0.68, lz: 0, f: 0.45 },
        fenderL: { h: 0.135 },   // (the standard entries; the short wings lie as thick as their curl (the front ones without their lamps), the doors where they hang)
        fenderR: { h: 0.135 },
        quarterL: { lx: -0.52, lz: -0.77, y: 0.82, h: 0.13 },
        quarterR: { lx: -0.52, lz: 0.77, y: 0.82, h: 0.13 },
        doorL: { lx: 0.08, lz: -0.73, y: 0.88 },
        doorR: { lx: 0.08, lz: 0.73, y: 0.88 },
        lightbar: { z: 0, th: 0.45, m: 3, rW: 0.3, h: 0.12, lx: 0.3, lz: 0, f: 1 },
        // (as KOLIBRI's: the round lamps on the front wings' pods parts of their own, mounted on the wings (they go with them); a hit on their
        // corner knocks one out. The tail lamps in their pods on the rear wings likewise)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.9, lz: -0.77, y: 0.865, on: 'fenderL' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.9, lz: 0.77, y: 0.865, on: 'fenderR' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.1, h: 0.06, lx: -0.73, lz: -0.79, y: 0.86, on: 'quarterL' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.1, h: 0.06, lx: -0.73, lz: 0.79, y: 0.86, on: 'quarterR' },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the cut-down engine lid (its crown, top: a ducktail's place), in the
    // lid (it goes with it; the prototype's fin up to the rear window's louvres, front); the head lamps in the place of the round lamps on the wings' pods (every option in their outline, ROUND; the
    // dark socket with the lamp), in the lamps' parts; the rims
    mounts: {
      krilo: { x: -1.5, w: 0.4, part: 'cover', front: -1.21, top: [[-1.57, 0.38, 0.795, 0.065], [-1.5, 0.4, 0.85, 0.08], [-1.41, 0.415, 0.905, 0.095], [-1.3, 0.43, 0.955, 0.11], [-1.18, 0.44, 1.0, 0.12]] },
      zarometi: { x: 1.748, y0: 0.865, lean: 0, zc: 0.69, yc: 0.865, s: 0.4, hosts: ['headL', 'headR'], socket: 'host', shape: ROUND, bulge: 0, ringW: 0.01 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) no kit (the cage's tube bumpers, the bare engine: no bumpers' faces for its lips; the
      // wheels open under the short wings), no grille (the engine at the rear); the front lid's top from the cowl to the nose (its louvres in
      // three cells along: the lid falls to the nose, bent at its sections); the
      // indicators on the nose's face, the repeaters on the front wings behind the wheels, the rear's on the engine lid's tail; the extra
      // lamps over the tube bumper, before the nose, as a bar behind the bumper, on the roof behind the hoop, in a pod on the nose
      hauba: { x0: 1.0, x1: 1.8, w: 0.4, rel: true, cells: 3 },
      zmigavci: { front: { x: 1.82, y: 0.66, z: 0.3, w: 0.1, h: 0.04, part: 'body' }, side: { x: 0.95, y: 0.76, z: 0.864, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -1.57, y: 0.79, z: 0.29, part: 'cover' } },
      relijske_luci: { bumper: [1.93, 0.7, 0.3], nose: [1.82, 0.66], intake: [1.82, 0.6, 0.4, 0.03], roof: [0.3, 0.3], pod: [1.82, 0.6, 0.71, 0.6], foot: 0.632, part: 'body' },
      // (js/deli/zadaj.js) the tail lamps' room on the pods' faces (a square inside the round lamp, the lit faces just proud of the pods), the band across the engine lid's tail between them; the exhaust's tips
      // out behind the engine in the stinger's place (the silencer against the crank's pulley, the pipes from under the crankcase); no
      // lid (the front trunk's lid is the bonnet's); the flaps hung from the short wings' tails (the front pair's low behind the wheels: zF,
      // yF; the rear pair's high, under the tail lamps' pods: z, y), each in its wing; the tow points on the cage's tube bumpers (the front
      // arrow on the nose's face, none at the rear: the bare engine)
      zadnje_luci: { x: -1.473, zc: 0.71, yc: 0.86, w: 0.14, h: 0.3, s: 0.25, shape: [[-0.035, -0.035], [0.035, -0.035], [0.035, 0.035], [-0.035, 0.035]], hosts: ['tailL', 'tailR'], bar: { x: -1.57, y: 0.8, w: 0.19, h: 0.03, part: 'cover' } },
      auspuh: { x: -1.94, y: 0.52, z: 0.2, r: 0.045, len: 0.16, part: 'body', drum: 0.45, drumX: -1.81, pipe: 0.3, pipeX: -1.62 },
      lovilci_blata: { x: [0.728, -1.462], z: [0.58, 0.86], y: [0.815, 0.34], zF: [0.56, 0.84], yF: [0.545, 0.22], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      vlecne_kljuke: { f: [1.962, 0.6, 0.12], r: [-1.962, 0.36, 0.3], tube: [1.82, null], partF: 'body', partR: 'body' },
      // (js/deli/streha.js) the louvres over the small rear window; on the roof between the cage's tubes (behind the front hoop, ahead of
      // the cross tube: back), a sunroof and a scoop no wider than the room between them (wr); the aerials beside them on the right: the
      // rod, the stub behind the rally lamps' bar, the whip; the fins beside the start number ahead of the cross tube
      zaluzije: { x0: -1.17, y0: 1.12, x1: -0.91, y1: 1.305, w: 0.16, part: 'body' },
      streha: { x0: -0.74, x1: 0.45, xf: 0.4, xr: -0.45, back: -0.74, wr: 0.28, part: 'body' },
      stresna_zajemalka: { x: 0.4, z: 0, back: -0.74, wr: 0.25, part: 'body' },
      antena: { x: -0.3, z: 0.29, fin: [-0.7, -0.27], side: true, front: [0.18, 0.29], whip: 0.1, part: 'body' },
      // (js/deli/bok.js) the mirrors at the windscreen's foot, on the doors' front top corners: the place and the size of the paint-coloured
      // ones js/avti-realizem.js adds to this car (K.mirror(0.72, 1.03, +-0.71), 0.11 x 0.085 x 0.15; the look itself draws none); no parts
      // of their own: each in its door, it goes with it; the arm in to the cowl, z0); the doors inside their shut lines (the glass from the B-pillar to the A-pillar; the light
      // glass 2 mm further out: the window band falls to the windscreen, its skin's triangles bulge past the band's line on the left)
      ogledala: { x: 0.72, y: 1.03, z: 0.71, w: 0.11, h: 0.085, d: 0.15, z0: 0.585, parts: ['doorL', 'doorR'] },
      vrata: { x: [-0.28, 0.8], y: [0.47, 0.96], handle: [-0.21, 0.88, 0.707, 0.14, 0.026], win: [[-0.28, 0.03], [0.54, 0.03], [0.54, 0.95], [-0.28, 0.95]],
        frame: [-0.36, -0.28, 0.93, 1.0], netIn: 0.003, rub: 0.72, crease: [0.7, 0.82], lexOut: 0.002, rubSide: true },
      zavore: { s: 0.95 },
      matice: { k: 5, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the front lid (the stock twin's place) and the roof, those along the sides
      // between the wings; the decals on the doors' middles (one of the loft's sections inside them: the flames cut at
      // each, over the room), the lid beside its stripes and the roof; the sun strip over the windscreen's flat middle
      // (its sides twisted: the loft's triangles stand up to 2.7 cm off the top's line, the left above it, the right below); the filler on the right cowl behind the wing; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.07, 0.17], x: [[1.0, 1.79], [-0.88, 0.5]], sx: [-0.55, 0.85] },
      nalepke: { side: [[-0.1, 0.54]], y: [0.68, 0.9], hood: { x: [1.05, 1.7], z: [0.2, 0.36] }, roof: { x: [-0.8, 0.45] } },
      soncni_pas: { x: [0.545, 0.6], w: 0.21 }, zamasek: { x: 0.87, y: 0.88, z: 0.633, r: 0.035 },
      celjusti: { r: [0.09, 0.16], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the battery in the front trunk against the tank, beside the spare wheel, on the floor; the bare flat four has no bay: the
      // filter on the right bank's head beside the fan shroud and the turbo on the left one's, in the outer shell with the engine (out: in
      // sight; the twin snails side by side, the turbo's pipe into the shroud, to; the bigger intercooler across behind the fan); the control box on the dashboard; the springs and dampers at the stock shocks, the bars under the floor
      filter_zraka: { x: -1.42, y: 0.52, z: 0.42, out: 'body' }, turbo: { x: -1.42, y: 0.52, z: -0.42, twin: [-0.05, 0.05], to: [-1.58, 0.68, -0.22], ic: [-1.63, 0.62, 0], out: 'body' },
      akumulator: { x: 1.17, y: 0.566, z: -0.4, back: true }, cip: { x: 0.64, y: 0.92, z: -0.35 },
      vzmeti: { in: 0.2, top: 0.88 }, amortizerji: { in: 0.2, top: 0.88 }, stabilizatorji: { in: 0.2, floor: [0.475, 0.414] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): the beetle one loft (the round roof from the upright windscreen back to the
    // small rear window, the cowl, the front lid falling to a short nose; the rear wheel's arch cut in it, its tub; its doors doorL / doorR
    // between the B-pillar and the cowl), the cut-down engine lid a skin of its own behind it (cover), the four short wings round the hubs
    // (skins: the front pair with their lamp pods fenderL / fenderR, the rear pair with the tail lamps quarterL / quarterR: off, the arch's
    // tub, the wheel and the shock behind them), the exo-cage (a tube each side from the front bumper over the roof to the rear
    // frame, the front hoop under the light bar, the cross tubes), the light bar (lightbar), the flat four bare under the lid, the shocks
    // in the wheels' gaps, the bumpers and the skid plate
    look: {
      frames: { unseen: '-900,1020,-627 -900,1090,-573 -900,1020,627 -900,1090,573 800,966,-647 800,973,-629 800,966,647 800,973,629 -1370,413,-380 -1470,467,-380 -1470,413,380 -1370,467,380 -1457,540,110 -280,1074,-659 -280,1179,-607 540,1202,-576 540,1216,-568 -280,1074,659 -280,1179,607 540,1202,576 540,1216,568', max: 31 },   // (room for the panes' frames: tools/okvirji-sip.js)
      body: { len: 3.9, wid: 1.8, wz: 0.16,
        //       x      w     yb    ybelt  wt    yt    cr     kind  tuck
        secs: [[-1.18, 0.6, 0.5, 0.9, 0.44, 1.0, 0.12, 'gr', 0.12],      // the rear window's base (the engine lid goes on from here)
          [-0.9, 0.67, 0.45, 0.95, 0.51, 1.16, 0.15, 'r', 0.12],           // the roof's back: the round dome
          [-0.52, 0.7, 0.43, 0.97, 0.54, 1.26, 0.16, 'r', 0.12],
          [-0.1, 0.7, 0.42, 0.97, 0.55, 1.3, 0.17, 'r', 0.12],
          [0.28, 0.7, 0.42, 0.97, 0.55, 1.28, 0.165, 'r', 0.12],
          [0.54, 0.7, 0.43, 0.97, 0.55, 1.23, 0.15, 'gf', 0.12],           // the windscreen's top: short and nearly upright
          [0.8, 0.68, 0.44, 0.95, 0.6, 0.98, 0.04, 'b', 0.12],             // the cowl
          [0.98, 0.56, 0.5, 0.87, 0.5, 0.93, 0.06, 'b', 0.12],             // the front lid between the wings, round, falling to the nose
          [1.36, 0.54, 0.53, 0.83, 0.48, 0.88, 0.06, 'b', 0.12],
          [1.62, 0.52, 0.55, 0.78, 0.45, 0.82, 0.05, 'b', 0.12],
          [1.77, 0.5, 0.56, 0.72, 0.42, 0.75, 0.04, 'b', 0.1],
          [1.82, 0.47, 0.57, 0.68, 0.38, 0.7, 0.03, 'b', 0.08]],           // the short nose
        eye: { x: -0.06, y: 1.22, style: 'closed' },
        lamps: [[1.75, 0.865, 0.69], [-1.47, 0.86, 0.71]],
        engine: [-1.4, 0.76], engRear: true },
      wheels: { style: 'knob', w: 0.26, wR: 0.3, rim: [0.86, 0.86, 0.84], cap: [0.24, 0.24, 0.26] },
      // the regions (look units): the front lid between the wings; the doors (their side from behind the B-pillar to the cowl, their glass to
      // the A-pillar: the pillars stay)
      regions: [{ part: 'hood', x: [0.98, 1.9], bands: ['edge', 'crown'] },
        { part: 'doorL', x: [-0.28, 0.8], bands: ['side'], side: 'L' }, { part: 'doorL', x: [-0.28, 0.54], bands: ['window'], side: 'L' },
        { part: 'doorR', x: [-0.28, 0.8], bands: ['side'], side: 'R' }, { part: 'doorR', x: [-0.28, 0.54], bands: ['window'], side: 'R' }],
      budget: { outer: 1480, inner: 1400 }, budgetHi: { inner: 1750 },   // (the cabin's detail: the inner block over a car's 800 / 1200, drawn only once a part is off; the shell as it was)
      build(K) {
        const P = K.paint, S = K.strp, G = K.GLASS, B = K.black, D = [0.16, 0.16, 0.165], CG = [0.1, 0.1, 0.105], AL = [0.62, 0.63, 0.65], RB = [0.1, 0.1, 0.11];
        const SH = K.shade(P, 0.55), SP = [0.95, 0.72, 0.1];
        // ---- the body: the paint, the glass (the windscreen, the side windows, a small rear window), dark under its lower edge; the firewall
        //      behind the rear seat (the loft's tail: under the engine lid) dark; the rear wheel's arch (the front wheels stand clear of it) ----
        const L = K.loft(K.body.secs, (k, e, kind) => {
          if (e === 0 || e === 8) return SH;
          if (e === 2 || e === 6) return kind === 'r' || kind === 'gf' ? G : P;
          if (kind === 'gf' && e >= 3 && e <= 5) return G;
          if (kind === 'gr' && e === 4) return G;
          return P;
        }, { caps: { front: { col: P, cut: 0 }, rear: { col: D, cut: 0 } }, arches: [{ x: K.rx, r: 0.5 }] });
        const DL = L.decal, top = (x, z) => L.topY(x, z);
        DL.band([[-0.36, 0], [-0.28, 0], [-0.28, 1], [-0.36, 1]], P, null, 0.01);               // the B-pillar
        DL.band([[-0.9, 0], [-0.74, 0], [-0.84, 1], [-0.9, 1]], P, null, 0.01);                 // the C-pillar's lean (the quarter window's back)
        DL.band([[0.54, 0.84], [0.8, 0.3], [0.8, 1], [0.54, 1]], P, null, 0.01);                 // the A-pillar's foot
        K.hinge('hood', [0.99, 0.98, -0.4], [0.99, 0.98, 0.4]);                                   // (the front lid hinges at the cowl)
        K.deli('crte', () => { for (const sd of [-1, 1]) DL.top([[0.99, sd * 0.07], [1.79, sd * 0.07], [1.79, sd * 0.17], [0.99, sd * 0.17]], S, 0.006); });   // the livery: twin stripes along the front lid (the garage's: mounts.crte)
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's front lid: mounts.hauba; none stock)
        // ---- the engine lid: cut short over the engine (the lower lid and the apron gone), its louvres ----
        const deck = [[-1.18, 0.6, 0.9, 0.44, 1.0, 0.12], [-1.3, 0.585, 0.88, 0.43, 0.955, 0.11], [-1.41, 0.565, 0.85, 0.415, 0.905, 0.095],
          [-1.5, 0.54, 0.81, 0.4, 0.85, 0.08], [-1.57, 0.51, 0.77, 0.38, 0.795, 0.065]];
        K.part('cover', () => {
          K.skin(deck.map(([x, w, yl, wt, yt, cr]) => [[x, yl, -w], [x, yt, -wt], [x, yt + cr, -0.38 * wt], [x, yt + cr, 0.38 * wt], [x, yt, wt], [x, yl, w]]),
            (k, e) => e === 5 ? D : P, null, P);
          for (const sd of [-1, 1]) { const q = [[-1.22, 1.107, sd * 0.04], [-1.33, 1.06, sd * 0.04], [-1.33, 1.06, sd * 0.15], [-1.22, 1.107, sd * 0.15]]; K.face(sd > 0 ? q : q.reverse(), B); }   // the louvres
          K.deli('krilo', () => {});   // (the garage's wing on the lid: mounts.krilo; none stock)
        }, { hinge: [[-1.18, 1.1, -0.4], [-1.18, 1.1, 0.4]] });
        // ---- the wings: short bands round the hubs, cut high over the big tyres; the front pair (fenderL / fenderR) with the lamp pods, the
        //      rear pair (quarterL / quarterR) with the tail lamps ----
        const wing = (cx, t0, t1, n, prof, sd) => { const R = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; R.push(prof.map(([r, z]) => [cx + r * Math.cos(t), K.rw + r * Math.sin(t), sd * z])); } return R; };
        const wcol = (k, e) => e === 5 ? D : e === 0 ? K.shade(P, 0.7) : e === 4 ? K.shade(P, 0.9) : P;
        for (const sd of [-1, 1]) {
          K.part(sd < 0 ? 'fenderL' : 'fenderR', () => {
            K.skin(wing(K.fx, 0.56, 2.88, 5, [[0.5, 0.5], [0.575, 0.505], [0.625, 0.6], [0.635, 0.71], [0.59, 0.84], [0.505, 0.885]], sd), wcol, P, P);
            K.cyl([1.52, 0.865, sd * 0.69], [1.745, 0.865, sd * 0.69], 0.105, P, { n: 6, capA: null, capB: null });   // the lamp's pod on the wing's nose
          }, { hinge: [[0.95, 0.86, sd * 0.52], [1.7, 0.86, sd * 0.52]] });
          K.part(sd < 0 ? 'quarterL' : 'quarterR', () => {
            K.skin(wing(K.rx, 0.24, 2.27, 5, [[0.515, 0.5], [0.59, 0.505], [0.64, 0.61], [0.65, 0.73], [0.605, 0.865], [0.52, 0.915]], sd), wcol, P, P);
          }, { hinge: [[-1.45, 0.9, sd * 0.52], [-0.6, 0.9, sd * 0.52]] });
          // (the tail lamp a part of its own with its pod, on the rear wing: tailL, tailR)
          const tp = sd < 0 ? 'tailL' : 'tailR';
          K.cyl([-1.33, 0.86, sd * 0.71], [K.fitted && K.fitted.zadnje_luci ? -1.489 : -1.465, 0.86, sd * 0.71], 0.058, B, { n: 5, capA: null, capB: B, host: tp });   // the tail lamp's pod on the wing's tail (under the garage's lamp to the wing's tip, so the glass clears the wing)
        }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-1.47, 0.86, sd * 0.71, 0.1, 0.1, { round: true, host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's on the pods: mounts.zadnje_luci)
        // (the head lamps on the pods: parts of their own, headL, headR, on the wings; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.75, 0.865, sd * 0.69, 0.092, { host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the running boards, the livery's stripe along the sides (the doors' on them), the doors' handles, the shocks in the wheels' gaps;
        //      the doors hinge at the cowl ----
        for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', door = sd < 0 ? 'doorL' : 'doorR';
          K.rect(0.14, 0.62, sd * 0.706, 0.84, 0.06, S, { dir: f, host: door });
          K.hinge(door, [0.78, 0.55, sd * 0.69], [0.78, 0.95, sd * 0.69]); }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.21, 0.88, sd * 0.707, 0.14, 0.026, K.chrome, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // the handles (the garage's doors: mounts.vrata)
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            const f = sd < 0 ? '-z' : 'z';
            K.box(0.14, 0.42, sd * 0.73, 1.28, 0.04, 0.22, 0, RB);
            K.rect(-0.37, 0.62, sd * 0.706, 0.18, 0.06, S, { dir: f });
            K.bar([1.28, 0.46, sd * 0.57], [1.16, 0.92, sd * 0.56], 0.035, SP, { n: 5 });
            K.bar([-1.0, 0.46, sd * 0.53], [-0.84, 0.98, sd * 0.5], 0.035, SP, { n: 5 });
          }
        });
        // ---- the exo-cage: a tube each side from the front bumper up the lid's edge and the A-pillar, over the roof, down the rear window's
        //      edge and the lid to the rear frame; the front hoop (the light bar's), the cross tube at the roof's back, the rear frame,
        //      the front bumper (never crushed with the roof, never dented) ----
        const pent = [0, 1, 2, 3, 4].map(i => [Math.cos(i * Math.PI * 0.4) * 0.026, Math.sin(i * Math.PI * 0.4) * 0.026]);
        const yH = top(0.5, 0.36) + 0.05, yR = top(-0.8, 0.4) + 0.05;
        const cage = [[1.93, 0.6, 0.44], [1.72, 0.9, 0.5], [0.88, 1.05, 0.61], [0.58, 1.31, 0.56], [-0.1, top(-0.1, 0.36) + 0.05, 0.36], [-0.8, yR, 0.4], [-1.18, 1.05, 0.5], [-1.56, 0.86, 0.52], [-1.9, 0.77, 0.48]];   // (a side's tube, z on the right; straight between its points)
        K.part('body', () => {
          for (const sd of [-1, 1]) K.sweep(pent, cage.map(([x, y, z]) => [x, y, sd * z]), CG);
          K.bar([0.5, yH, -0.37], [0.5, yH, 0.37], 0.026, CG, { n: 5 });   // the front hoop
          K.bar([-0.8, yR, -0.41], [-0.8, yR, 0.41], 0.026, CG, { n: 5 });
          K.bar([-1.9, 0.77, -0.48], [-1.9, 0.77, 0.48], 0.026, CG, { n: 5 });                  // the rear frame round the engine
          for (const sd of [-1, 1]) K.bar([-1.9, 0.77, sd * 0.48], [-1.93, 0.36, sd * 0.48], 0.026, CG, { n: 5 });
          K.bar([-1.93, 0.36, -0.64], [-1.93, 0.36, 0.64], 0.032, CG, { n: 6 });               // the rear bumper
          K.bar([1.93, 0.6, -0.64], [1.93, 0.6, 0.64], 0.032, CG, { n: 6 });                   // the front bumper
          K.plate([[1.94, 0.5, -0.42], [1.94, 0.5, 0.42], [1.66, 0.36, 0.42], [1.66, 0.36, -0.42]], 0.012, AL);   // the skid plate under the nose, its two brackets up to the bumper
          for (const sd of [-1, 1]) K.bar([1.93, 0.585, sd * 0.3], [1.935, 0.5, sd * 0.3], 0.014, CG, { n: 3 });
        }, { noCrush: true, noDent: true });
        // ---- the light bar on the front hoop: four round lamps in a black housing ----
        K.part('lightbar', () => {
          K.box(0.545, yH + 0.1, 0, 0.09, 0.09, 1.0, 0, CG);
          for (const sd of [-1, 1]) { K.bar([0.5, yH, sd * 0.3], [0.54, yH + 0.1, sd * 0.3], 0.018, CG, { n: 4 }); for (const z of [0.125, 0.375]) K.headLamp(0.592, yH + 0.145, sd * z, 0.042, { ring: null, n: 6 }); }
        }, { noCrush: true, noDent: true, hinge: [[0.5, yH, -0.4], [0.5, yH, 0.4]] });
        // ---- the flat four, bare behind the rear axle (the body's outer shell: in sight): the crankcase, the finned cylinders and the heads
        //      each side, twin air cleaners, the fan shroud over them with its round fan housing and the generator's pulley, the belt down to
        //      the crank pulley, the stinger ----
        K.part('body', () => {
          K.box(-1.46, 0.32, 0, 0.5, 0.22, 0.3, 0, [0.46, 0.47, 0.49]);
          for (const sd of [-1, 1]) {
            K.box(-1.42, 0.34, sd * 0.28, 0.34, 0.2, 0.2, 0, CG);
            K.box(-1.42, 0.36, sd * 0.42, 0.3, 0.16, 0.08, 0, AL);
            K.cyl([-1.32, 0.72, sd * 0.3], [-1.32, 0.81, sd * 0.3], 0.08, K.chrome, { n: 5, capA: null });
          }
          K.box(-1.4, 0.54, 0, 0.34, 0.18, 0.66, 0, CG);                                           // the fan shroud over both banks
          K.cyl([-1.46, 0.69, 0], [-1.6, 0.69, 0], 0.12, CG, { n: 8, capA: null, capB: AL });      // its round fan housing, the generator's pulley
          K.bar([-1.62, 0.64, 0], [-1.755, 0.48, 0], 0.014, B, { n: 3 });                          // the fan belt
          K.cyl([-1.72, 0.43, 0], [-1.76, 0.43, 0], 0.1, [0.2, 0.2, 0.21], { n: 8, capA: null });   // the crank pulley
          K.deli('auspuh', () => K.cyl([-1.66, 0.28, 0], [-1.94, 0.5, 0], 0.035, [0.35, 0.3, 0.27], { n: 6, r2: 0.062, capA: null, capB: B }));   // the stinger (the garage's: mounts.auspuh)
        });
        // ---- inside (seen once a part is off): the cabin of a road car turned desert racer, the stock parts where they stayed (the painted
        //      metal dashboard with its one round dial, the floor's rubber mat over the backbone tunnel, the doors' vinyl cards) and the
        //      racer's (the low-back buckets with their harnesses, the three-spoke wheel, two more gauges, the long gear lever, the
        //      extinguisher, the bare shelf where the rear seat was); the roll bar behind the seats; the fuel tank and the spare wheel under
        //      the front lid. Nothing hangs from the roof or stands under it higher than the old seats' backs (the roof's room to cave in) ----
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), BK = [-1, 0, 0], UP = [0, 1, 0], DZ = -0.33;
          const VN = [0.1, 0.1, 0.11], VN2 = [0.17, 0.17, 0.18], CL = [0.36, 0.35, 0.33], MAT = [0.07, 0.07, 0.075], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], CR = [0.6, 0.61, 0.64], BELT = [0.1, 0.2, 0.48];
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the floor: the ribbed rubber mat from the seats to the toe board, the backbone tunnel down the middle; behind the roll bar the
          // step and the bare shelf over the gearbox (no rear seat: the roll bar's stay stands on it)
          { const fl = [[-0.47, 0.468, 0.6], [0.54, 0.468, 0.6], [0.8, 0.48, 0.58], [0.9, 0.514, 0.53]];
            for (let i = 0; i < 3; i++) { const a = fl[i], b = fl[i + 1]; face([[a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[0], b[1], -b[2]], [a[0], a[1], -a[2]]], MAT, UP, IN); }
            K.box(0.2, 0.46, 0, 1.36, 0.075, 0.15, 0, [0.12, 0.12, 0.13], [0.14, 0.14, 0.15], true, IN);
            face([[-0.47, 0.46, -0.6], [-0.47, 0.46, 0.6], [-0.47, 0.6, 0.6], [-0.47, 0.6, -0.6]], [0.12, 0.12, 0.13], [1, 0, 0], IN);
            face([[-0.47, 0.6, -0.6], [-0.47, 0.6, 0.6], [-1.12, 0.71, 0.55], [-1.12, 0.71, -0.55]], [0.15, 0.15, 0.16], UP, IN); }
          // the toe board up to the dashboard's lower edge and the hinge posts beside it (the doors open: no painted outer skin at the
          // feet, no gap past the dashboard's ends)
          face([[0.9, 0.514, -0.6], [0.9, 0.514, 0.6], [0.8, 0.77, 0.6], [0.8, 0.77, -0.6]], MAT, BK, IN);
          for (const sd of [-1, 1]) face([[0.8, 0.468, sd * 0.56], [0.8, 0.468, sd * 0.7], [0.8, 0.935, sd * 0.625], [0.8, 0.935, sd * 0.56]], VN, BK, IN);
          // the dashboard: flat painted metal under a padded top, across the cabin under the windscreen
          { const prof = (z) => [[0.8, 0.935], [0.62, 0.925], [0.585, 0.905], [0.575, 0.775], [0.6, 0.745], [0.8, 0.77]].map(([x, y]) => [x, y, z]);
            K.skin([-0.64, -0.12, 0.12, 0.64].map(prof), (k, e) => e === 1 || e === 2 || e === 3 ? P : VN, VN, VN, IN);
            const xf = (y) => 0.573 + (y - 0.775) / 13, df = (y0, y1, z0, z1, col, dx) => face([[xf(y0) - (dx || 0), y0, z0], [xf(y0) - (dx || 0), y0, z1], [xf(y1) - (dx || 0), y1, z1], [xf(y1) - (dx || 0), y1, z0]], col, BK, IN);
            // the dials ahead of the driver: the big speedometer (its ticks, its needle at rest), a small gauge either side of it
            const dial = (z, r, n, ticks) => { K.cyl([0.595, 0.85, z], [0.568, 0.85, z], r + 0.008, CR, inn({ n, capA: null, capB: CR })); K.discX(0.567, 0.85, z, r, n, BLK, -1, IN);
              for (let i = 0; i < ticks; i++) { const a = Math.PI * (1.25 - i * 1.5 / (ticks - 1)), c = Math.cos(a), s = Math.sin(a), q = (rr, t) => [0.566, 0.85 + s * rr + c * t, z + c * rr - s * t];
                face([q(r * 0.7, -0.0035), q(r * 0.7, 0.0035), q(r * 0.92, 0.0035), q(r * 0.92, -0.0035)], WH, BK, IN); }
              const a = Math.PI * 1.25, c = Math.cos(a), s = Math.sin(a); face([[0.5655, 0.85 + c * 0.005, z - s * 0.005], [0.5655, 0.85 - c * 0.005, z + s * 0.005], [0.5655, 0.85 + s * r * 0.85, z + c * r * 0.85]], [0.85, 0.12, 0.08], BK, IN); };
            dial(DZ, 0.05, 12, 7); dial(DZ + 0.125, 0.027, 8, 3); dial(DZ - 0.125, 0.027, 8, 3);
            // the middle: the speaker's grille, three pull knobs under it; the passenger's glovebox lid with its knob, the grab handle over it
            df(0.83, 0.895, -0.11, 0.11, VN2, 0.001); for (let i = 0; i < 5; i++) df(0.838, 0.887, -0.092 + i * 0.04, -0.068 + i * 0.04, BLK, 0.002);
            for (const dz of [-0.07, 0, 0.07]) K.cyl([0.585, 0.795, dz], [0.552, 0.795, dz], 0.011, BLK, inn({ n: 5, capA: null }));
            df(0.795, 0.89, 0.2, 0.57, VN, 0.001); df(0.8, 0.885, 0.205, 0.565, K.shade(P, 0.86), 0.002); K.discX(0.569, 0.87, 0.385, 0.011, 6, CR, -1, IN);
            for (const z of [0.25, 0.52]) K.bar([0.59, 0.908, z], [0.555, 0.915, z], 0.007, CR, inn({ n: 3 }));
            K.bar([0.555, 0.915, 0.25], [0.555, 0.915, 0.52], 0.009, VN, inn()); }
          // the steering wheel: a thin round rim (a skin round the column's axis), three dished light-alloy spokes, the hub with its horn
          // button, the column down under the dashboard's edge; the indicator stalk
          { const C = [0.3, 0.97, DZ], ax = [0.836, -0.549], R = 0.185, rr = 0.013, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.03, 0.04), at(a, R - rr, 0.004), 0.01, AL, inn());
            K.cyl(at(0, 0, 0.02), at(0, 0, 0.06), 0.042, VN, inn({ n: 8, capA: VN2 }));
            K.cyl(at(0, 0, 0.06), at(0, 0, 0.385), 0.022, VN, inn({ n: 6, capA: null, capB: null }));   // (its ends in the hub and in the dashboard)
            K.bar(at(0, 0, 0.11), at(Math.PI, 0.13, 0.1), 0.006, BLK, inn({ n: 3 })); }
          // the seats: low-back buckets on their frames, black vinyl round a cloth middle, a small headrest each (no higher than the old
          // seats' backs); the harness's shoulder straps down the back, the lap belt across
          for (const sd of [-1, 1]) { const z = sd * 0.33, x0 = -0.05, bx = (y, f) => x0 - 0.2 - (y - 0.62) * 0.22 + (f || 0) * 0.977, by = (y, f) => y + (f || 0) * 0.215;
            K.box(x0, 0.468, z, 0.38, 0.07, 0.3, 0, VN2, VN2, true, IN);
            K.box(x0, 0.535, z, 0.46, 0.095, 0.38, 0, VN, CL, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.01, 0.56, z + s2 * 0.2, 0.44, 0.1, 0.055, 0, VN, VN, true, IN);
            K.plate([[bx(0.62), 0.62, z - 0.17], [bx(0.62), 0.62, z + 0.17], [bx(0.98), 0.98, z + 0.185], [bx(1.09), 1.09, z + 0.14], [bx(1.09), 1.09, z - 0.14], [bx(0.98), 0.98, z - 0.185]], 0.08, VN, IN);
            face([[bx(0.67, 0.041), by(0.67, 0.041), z - 0.11], [bx(0.67, 0.041), by(0.67, 0.041), z + 0.11], [bx(1.0, 0.041), by(1.0, 0.041), z + 0.11], [bx(1.0, 0.041), by(1.0, 0.041), z - 0.11]], CL, [1, 0.2, 0], IN);
            for (const s2 of [-1, 1]) K.plate([[bx(0.64, 0.03), 0.64, z + s2 * 0.185], [bx(0.64, 0.115), 0.665, z + s2 * 0.185], [bx(0.98, 0.1), 1.0, z + s2 * 0.185], [bx(0.98, 0.03), 0.985, z + s2 * 0.185]], 0.05, VN, IN);
            K.plate([[bx(1.07, 0.01), by(1.07, 0.01), z - 0.11], [bx(1.07, 0.01), by(1.07, 0.01), z + 0.11], [bx(1.185, 0.01), by(1.185, 0.01), z + 0.095], [bx(1.185, 0.01), by(1.185, 0.01), z - 0.095]], 0.07, VN, IN);
            for (const s2 of [-1, 1]) face([[bx(0.66, 0.046), by(0.66, 0.046), z + s2 * 0.07 - 0.021], [bx(0.66, 0.046), by(0.66, 0.046), z + s2 * 0.07 + 0.021], [bx(1.06, 0.046), by(1.06, 0.046), z + s2 * 0.07 + 0.021], [bx(1.06, 0.046), by(1.06, 0.046), z + s2 * 0.07 - 0.021]], BELT, [1, 0.2, 0], IN);
            face([[x0 - 0.13, 0.633, z - 0.17], [x0 - 0.13, 0.633, z + 0.17], [x0 - 0.085, 0.633, z + 0.17], [x0 - 0.085, 0.633, z - 0.17]], BELT, UP, IN);
            K.box(x0 - 0.107, 0.633, z, 0.05, 0.012, 0.05, 0, CR, CR, true, IN); }
          // on the tunnel: the long gear lever in its rubber boot, the handbrake between the seats; the extinguisher by the passenger's feet
          K.cyl([0.2, 0.535, 0], [0.188, 0.6, 0], 0.04, BLK, inn({ n: 5, r2: 0.014 }));
          K.bar([0.188, 0.6, 0], [0.1, 0.86, 0], 0.007, CR, inn()); K.box(0.1, 0.845, 0, 0.042, 0.042, 0.042, 0, BLK, VN2, true, IN);
          K.bar([-0.22, 0.54, 0], [-0.03, 0.625, 0], 0.01, VN2, inn()); K.bar([-0.03, 0.625, 0], [0.05, 0.66, 0], 0.015, BLK, inn({ n: 5 }));
          K.cyl([0.3, 0.535, 0.135], [0.52, 0.535, 0.135], 0.045, [0.72, 0.08, 0.06], inn({ n: 6 })); K.cyl([0.52, 0.535, 0.135], [0.565, 0.535, 0.135], 0.018, BLK, inn({ capA: null }));
          // the pedals, hinged at the floor: the clutch and the brake on their arms, the long accelerator by the tunnel
          for (const dz of [-0.11, -0.01]) { K.bar([0.78, 0.478, DZ + dz], [0.715, 0.645, DZ + dz], 0.008, VN2, inn({ n: 3 }));
            face([[0.722, 0.625, DZ + dz - 0.032], [0.722, 0.625, DZ + dz + 0.032], [0.7, 0.685, DZ + dz + 0.032], [0.7, 0.685, DZ + dz - 0.032]], [0.22, 0.22, 0.23], [-0.9, 0.3, 0], IN); }
          face([[0.7, 0.482, DZ + 0.09], [0.7, 0.482, DZ + 0.135], [0.775, 0.66, DZ + 0.135], [0.775, 0.66, DZ + 0.09]], [0.22, 0.22, 0.23], [-0.9, 0.3, 0], IN);
          // the doors' cards (each in its door): black vinyl under the painted sill, a cloth panel, the map pocket, the armrest, the window
          // crank and the release handle
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.66, oo = { inner: true, host }, od = Object.assign({ dir: sd < 0 ? 'z' : '-z' }, oo), zi = (d) => z - sd * d;
            K.rect(0.26, 0.74, z, 1.0, 0.36, VN, od); K.rect(0.26, 0.935, z, 1.0, 0.03, P, od);
            K.rect(0.2, 0.8, zi(0.002), 0.8, 0.14, CL, od); K.rect(0.47, 0.635, zi(0.002), 0.42, 0.1, VN2, od);
            K.box(0.12, 0.7, zi(0.03), 0.34, 0.035, 0.06, 0, VN2, VN2, true, oo);
            K.bar([0.5, 0.84, zi(0.004)], [0.5, 0.84, zi(0.03)], 0.012, CR, { n: 4, inner: true, host }); K.bar([0.5, 0.84, zi(0.03)], [0.43, 0.79, zi(0.034)], 0.007, CR, { n: 3, inner: true, host });
            K.bar([-0.04, 0.87, zi(0.018)], [-0.14, 0.87, zi(0.018)], 0.008, CR, { n: 3, inner: true, host }); }
        }
        K.cage([[[-0.45, 0.48, -0.56], [-0.45, 1.22, -0.44]], [[-0.45, 0.48, 0.56], [-0.45, 1.22, 0.44]], [[-0.45, 1.22, -0.44], [-0.45, 1.22, 0.44]], [[-0.45, 1.22, 0], [-1.0, 0.7, 0]]], 0.022, CG, { part: 'body' });
        K.box(1.02, 0.56, 0, 0.3, 0.26, 0.84, 0, [0.3, 0.3, 0.32], null, true, { inner: true, part: 'body' });
        K.face([[0.9, 0.5, 0.55], [0.9, 0.5, -0.55], [0.9, 0.87, -0.55], [0.9, 0.94, -0.2], [0.9, 0.94, 0.2], [0.9, 0.87, 0.55]], K.lining, { inner: true, part: 'body' });   // (the front trunk's back wall)
        K.tyre(1.48, 0.66, 0, { axis: 'y', r: 0.3, w: 0.18, inner: true, part: 'body' });
        // ---- underneath (the garage's view from below; in the inner block, drawn with the cabin and the engine, never crushed with the
        //      roof; nothing of it lower than the stinger): the floor pan from the rear frame to the nose, and, on Visoki, the backbone
        //      under it, the frame head with the front axle's two torsion tubes, their trailing arms, the steering box and the tie rods,
        //      the rear torsion tube with its spring plates and diagonal arms, the frame's fork round the gearbox, the final drive and
        //      the gear case, the half-shafts, the engine's sump plate, the push rod tubes, the four header pipes to the stinger (gone
        //      with a garage exhaust). The garage's bars, springs and pipes keep their room: the rear bar runs between the gear case and
        //      the pan, the long pipe of its sixth exhaust beside the gear case. (The inner block is shared with the cabin and the
        //      engine's bay, 1400 / Visoki 1750: the fuel and brake lines, the boots, the tank's bottom, the strainer are left out) ----
        K.part('body', () => {
          const PAN = [0.2, 0.2, 0.21], FRM = [0.27, 0.27, 0.285], ST = [0.42, 0.43, 0.45], CAST = [0.52, 0.53, 0.55];
          const dn = (x0, y0, w0, x1, y1, w1, col) => K.face([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col);   // (a strip of the floor, facing down)
          dn(-1.18, 0.506, 0.44, -0.57, 0.446, 0.625, PAN); dn(-0.57, 0.446, 0.625, 0.8, 0.446, 0.625, PAN);
          dn(0.8, 0.446, 0.625, 0.98, 0.506, 0.515, PAN); dn(0.98, 0.506, 0.515, 1.82, 0.576, 0.43, PAN);
          if (!K.hi) {
            // the front axle's beam ahead of the hubs, its trailing arms back to them (their ends on the steering axis at the wheels' inner faces: at full lock inside the rims, clear of the tyres)
            K.bar([1.5, 0.42, -0.44], [1.5, 0.42, 0.44], 0.045, FRM, { n: 3 });
            for (const sd of [-1, 1]) K.bar([1.5, 0.42, sd * 0.355], [K.fx, 0.39, sd * 0.61], 0.028, FRM, { n: 3, r2: 0.012 });
            K.bar([K.rx, 0.39, -0.588], [K.rx, 0.39, 0.588], 0.04, ST, { n: 3 });    // the half-shafts through the final drive, to the wheels
            return;
          }
          // the backbone
          K.box(0.105, 0.433, 0, 1.35, 0.013, 0.15, 0, FRM);
          // the front: the frame head, the axle's tubes, the trailing arms, the steering
          K.box(1.26, 0.41, 0, 0.48, 0.075, 0.16, 0, FRM);
          for (const y of [0.37, 0.48]) K.bar([1.5, y, -0.445], [1.5, y, 0.445], 0.026, ST, { n: 3 });
          for (const sd of [-1, 1]) {
            K.bar([1.5, 0.37, sd * 0.355], [K.fx, 0.35, sd * 0.61], 0.022, FRM, { n: 3, r2: 0.012 }); K.bar([1.5, 0.48, sd * 0.355], [K.fx, 0.42, sd * 0.61], 0.022, FRM, { n: 3, r2: 0.012 });
            K.bar([K.fx, 0.335, sd * 0.597], [K.fx, 0.435, sd * 0.597], 0.013, ST, { n: 3 });   // (the upright: the arms and the tie rod end on it, at the wheel's inner face)
            K.bar([1.42, 0.395, -0.16], [1.35, 0.39, sd * 0.597], 0.011, ST, { n: 3 });   // (the tie rods)
          }
          K.box(1.44, 0.45, -0.2, 0.07, 0.07, 0.09, 0, CAST); K.bar([1.44, 0.45, -0.2], [1.42, 0.395, -0.16], 0.012, ST, { n: 3 });
          // the rear: the torsion tube, the spring plates and the diagonal arms to the hubs, the frame's fork
          K.bar([-0.74, 0.46, -0.53], [-0.74, 0.46, 0.53], 0.03, FRM, { n: 3 });
          for (const sd of [-1, 1]) {
            K.bar([-0.74, 0.46, sd * 0.545], [K.rx, 0.38, sd * 0.575], 0.03, FRM, { n: 3 });
            K.bar([-0.76, 0.45, sd * 0.2], [-1.04, 0.37, sd * 0.54], 0.022, FRM, { n: 3 });
            K.bar([-0.74, 0.43, sd * 0.1], [-1.02, 0.385, sd * 0.16], 0.028, FRM, { n: 3 });
          }
          // the gearbox: the final drive at the axle, the gear case ahead of it, the half-shafts
          K.cyl([-1.21, 0.4, 0], [-1.0, 0.4, 0], 0.09, CAST, { n: 6, capA: null });
          K.cyl([-1.0, 0.375, 0], [-0.78, 0.365, 0], 0.055, CAST, { n: 6, r2: 0.042, capA: null });
          K.bar([K.rx, 0.4, -0.12], [K.rx, 0.4, 0.12], 0.05, ST, { n: 3 });
          for (const sd of [-1, 1]) K.bar([K.rx, 0.4, sd * 0.12], [K.rx, 0.38, sd * 0.588], 0.02, ST, { n: 3 });
          // the engine from below: the sump's plate, the push rod tubes
          K.box(-1.46, 0.317, 0, 0.44, 0.006, 0.26, 0, ST);
          for (const sd of [-1, 1]) for (const x of [-1.34, -1.5]) K.bar([x, 0.337, sd * 0.15], [x, 0.345, sd * 0.4], 0.013, AL, { n: 3 });
          // the four header pipes from the heads under the cylinders to the stinger (with a garage exhaust: its own pipes)
          if (!K.fitted.auspuh) for (const sd of [-1, 1]) { const EX = [0.35, 0.3, 0.27];
            K.bar([-1.31, 0.345, sd * 0.43], [-1.55, 0.34, sd * 0.17], 0.018, EX, { n: 3 }); K.bar([-1.53, 0.345, sd * 0.43], [-1.55, 0.34, sd * 0.17], 0.018, EX, { n: 3 });
            K.bar([-1.55, 0.34, sd * 0.17], [-1.665, 0.336, sd * 0.03], 0.017, EX, { n: 3 }); }
        }, { inner: true, noCrush: true });
        // ---- the engine's bay (the inner block: drawn once a part is off). The flat four itself stands bare in the outer shell above; here
        //      what a lid off shows on and round it: the exhaust's header pipes from under the heads back to the stinger's collector, the
        //      twin carburettors' manifolds from under the air cleaners down to the heads, the desert racer's outside oil cooler on the
        //      firewall under the lid (an air-cooled engine: no water radiator); in the front trunk the battery by the tank (the
        //      garage's: mounts.akumulator), the brake fluid's reservoir on the back wall. Visoki: the cooler's two hoses down to the
        //      crankcase, the distributor with its cap, the coil on the fan shroud, the plug leads (the far bank's over the fan housing,
        //      clear of the belt), the oil filler, the firewall's board, the battery's cable, the washer bottle. The header pipes on
        //      Visoki, the pushrod tubes, the gearbox and the half-shafts are the underneath's above (one set for both views) ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), EX = [0.35, 0.3, 0.27], RD = [0.62, 0.1, 0.08], HT = [0.07, 0.07, 0.08], hi = K.hi;
          for (const sd of [-1, 1]) {
            if (!hi) K.bar([-1.3, 0.34, sd * 0.42], [-1.67, 0.29, sd * 0.05], 0.022, EX, inn(3));                          // the front cylinder's header pipe (Visoki: the four of the underneath)
            K.bar([-1.32, 0.73, sd * 0.35], [-1.36, 0.51, sd * 0.42], 0.028, AL, inn(4));                                  // the carburettor's manifold
            if (hi) { K.bar([-1.205, 0.77, sd * 0.1], [-1.21, 0.5, sd * 0.1], 0.014, B, inn(3));                           // the oil cooler's hose
              for (const x of [-1.5, -1.34]) K.bar([-1.585, 0.56, sd * 0.36], [x, 0.53, sd * 0.42], 0.007, HT, inn(3)); }   // the plug leads along the bank
          }
          K.box(-1.215, 0.76, 0, 0.04, 0.14, 0.3, 0, [0.2, 0.2, 0.21], null, false, IN);                                  // the oil cooler
          K.deli('akumulator', () => { K.box(1.27, 0.566, -0.4, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN); });
          if (hi) K.bar([1.27, 0.74, -0.44], [0.905, 0.8, -0.47], 0.008, RD, inn(3));                                     // its cable back to the wall
          K.box(0.935, 0.68, 0.49, 0.06, 0.1, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, IN);                   // the brake fluid's reservoir
          if (hi) {
            K.cyl([-1.645, 0.54, -0.09], [-1.645, 0.6, -0.09], 0.03, B, inn(4, { capA: null, capB: null }));              // the distributor
            K.cyl([-1.645, 0.6, -0.09], [-1.645, 0.64, -0.09], 0.034, [0.42, 0.18, 0.1], inn(4, { r2: 0.02, capA: null }));   // its cap
            K.cyl([-1.5, 0.72, -0.21], [-1.5, 0.81, -0.21], 0.028, B, inn(4, { capA: null, capB: [0.42, 0.18, 0.1] }));   // the coil on the fan shroud
            K.bar([-1.645, 0.635, -0.09], [-1.585, 0.56, -0.36], 0.009, HT, inn(3));                                      // the near bank's leads
            K.bar([-1.645, 0.635, -0.09], [-1.612, 0.815, 0], 0.009, HT, inn(3)); K.bar([-1.612, 0.815, 0], [-1.585, 0.56, 0.36], 0.009, HT, inn(3));   // the far bank's, over the fan housing
            K.cyl([-1.65, 0.54, 0.09], [-1.65, 0.66, 0.09], 0.022, CG, inn(4, { capA: null, capB: B }));                  // the oil filler
            K.rect(-1.186, 0.86, 0, 0.8, 0.26, [0.13, 0.13, 0.14], { dir: '-x', inner: true, part: 'body' });             // the firewall's board under the lid
            K.box(0.945, 0.62, -0.49, 0.08, 0.16, 0.07, 0, [0.88, 0.89, 0.86], [0.1, 0.1, 0.11], true, IN);               // the washer bottle
          }
        }
        // (the garage's parts that have no stock piece: in their mounts' parts)
        K.part('body', () => { for (const id of ['zaluzije', 'streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });   // (the garage's on the roof and the rear window: none stock)
        for (const id of ['ogledala', 'zmigavci', 'relijske_luci', 'vlecne_kljuke', 'nalepke', 'soncni_pas', 'celjusti', 'zamasek', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum', 'filter_zraka', 'turbo', 'lovilci_blata']) K.deli(id, () => {});
      },
    },
  });
})();
