/* Vehicle 'tornado' — TORNADO V8: an American oval-track stock car. Signature features: 1) a long saloon silhouette on a stock-car
   chassis, 2) big numbers on the doors and the roof, 3) window nets in the side windows, 4) a blade spoiler across the tail, 5) a flat
   splitter and roof flaps. L 5.05 W 2.00 H 1.30, wheelbase 2.79, overhangs F 1.12 R 1.14 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the lamp sticker in its black surround (u out from the car's middle, v up; metres round z 0.545,
  // y 0.457): every option takes this outline, swept up at its outer end as the surround is
  const NOSE = [[-0.17, -0.06], [0.17, -0.051], [0.17, 0.062], [-0.17, 0.047]];
  VEHICLE_DEFS.push({
    id: 'tornado', name: 'TORNADO V8', cat: 'dirkalni', ord: 3, drive: 'FR',
    desc: 'Ameriški dirkalnik za ovale z velikimi številkami in mrežami na oknih.',
    phys: { mass: 1550, a: 1.4, b: 1.39, kI: 1.38, kw: 560, redline: 8800, idle: 900, gears: [2.2, 1.6, 1.25, 1], final: 4.2, rw: 0.34, cDrag: 0.5, len: 5.05, wid: 2, steerMax: 0.58,
      tracK: 1.1, brakeK: 1.05, spinK: 0.3, aero: 0.00004, loose: 0.78, aiGap: 7.5, aiPass: 4 },   // (aiGap / aiPass: its AI follows further back and passes wider: fewer pile-ups on the Nordschleife, tests/fleet.test.js 8b)
    arc: { amax: 1.78, kv: 2.2, rmin: 5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.12, pwr: 0.1, out: 1.15, turn: 1, w: 1, tv: 0.9 },   // (the FR layer: lift-off and power rotation; its own pwr, liftP, out, tv)
    stats: { power: 10, grip: 9, weight: 4, drift: 7 },
    price: 65000, pk: 'unl', field: ['tornado'],
    // (its six panes (core.js PANE): the raked windscreen, the long flat rear glass, each door's window (behind its net) and the quarter glass behind it; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.1, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.55, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0, lz: -0.85, k: 'DL' }, { id: 'DR', g: 3, lx: 0, lz: 0.85, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.4, lz: -0.85, k: 'QL' }, { id: 'QR', g: 3, lx: -0.4, lz: 0.85, k: 'QR' }],
    snd: { kind: 'v8', hz: 0.85, loud: 1.3 },
    expect: { t100: [2.97, 3.49], vmax: [247, 262], latG: [2.35, 2.45], d100: [21.6, 23.9] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail light', tailR: 'right tail light' },
    parts: { set: 'race', ht: 1.3, y0: 0.12,
      over: {
        wing: { f: 0.62, lx: -0.97, m: 4 },
        trunk: { lx: -0.83, y: 1.02 },   // (the deck lid behind the long rear glass, where the look has it)
        fenderL: { h: 0.14 }, fenderR: { h: 0.14 },   // (the piece's real thickness lying on the road: the front fender with its wheel tub)
      },
      extra: {
        // (as KOLIBRI's: the head lamps with their black surrounds parts of their own, mounted on the nose cover (they go with it); a hit on
        // their corner knocks one out. Each half of the tail's black panel with its lamp likewise)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.98, lz: -0.57, y: 0.46, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.22, h: 0.06, lx: 0.98, lz: 0.57, y: 0.46, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.36, h: 0.05, lx: -1.0, lz: -0.45, y: 0.8 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.36, h: 0.05, lx: -1.0, lz: 0.45, y: 0.8 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the deck lid's trailing edge, in the wing's part (in place of the
    // blade spoiler); the head lamps in the place of the stickers (every option in their outline, NOSE, in their black surrounds), in the
    // lamps' parts; the rims
    mounts: {
      krilo: { x: -2.3, w: 0.8, part: 'wing' },
      zarometi: { x: 2.4705, y0: 0.457, lean: 0, zc: 0.545, yc: 0.457, s: 0.45, hosts: ['headL', 'headR'], shape: NOSE, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj) the kit round the nose and the tail (in place of the splitter: the options without a front piece keep it), the
      // hood's top (in place of the spear), the grille in the lower mouth (in place of its slats), the indicators in place of the stock
      // ones past the lamps, on the front fenders and on the tail's panel; the rally lamps on the face, in the mouth, at the roof's front
      // edge, a pod on the nose
      aero: { xf: 2.47, xr: -2.53, w: 0.8, yf: 0.085, yr: 0.2, sill: [-1.0, 1.01], ws: 0.99, ys: 0.11, lipF: [2.415, 0.05, 0.23, 0.035, 1.72], partF: 'bumperF', partR: 'bumperR' },
      hauba: { x0: 0.6, x1: 2.25, w: 0.55 },
      maska: { x: 2.472, y0: 0.235, lean: 0, yc: 0.235, w: 0.92, h: 0.16, part: 'bumperF' },
      zmigavci: { front: { x: 2.473, y: 0.46, z: 0.765, w: 0.06, h: 0.025, part: 'bumperF' }, side: { x: 0.62, y: 0.62, z: 0.995, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.532, y: 0.62, z: 0.6, part: 'bumperR' } },
      relijske_luci: { bumper: [2.47, 0.33, 0.3], nose: [2.44, 0.6], intake: [2.472, 0.235, 0.92, 0.16], roof: [-0.15, 0.6], pod: [2.38, 0.62, 0.78, 0.6], foot: 0.35, part: 'bumperF' },
      // (sklop 2 · zadaj) the tail lamps in the place of the stock ones in the black panel; no exhaust at the tail (its pipes out of the
      // right side ahead of the rear wheel); the tow points on the nose's face and the rear
      // bumper; the flaps behind the wheels (no sills' guards: the side pipes)
      zadnje_luci: { x: -2.511, zc: 0.52, yc: 0.8, w: 0.14, h: 0.3, s: 0.8, shape: [[-0.23, -0.05], [-0.23, 0.05], [0.23, 0.05], [0.23, -0.05]], hosts: ['tailL', 'tailR'] },
      vlecne_kljuke: { f: [2.472, 0.36, 0.3], r: [-2.533, 0.4, 0.4], behindLamps: true },
      lovilci_blata: { x: [1.0, -1.78], z: [0.75, 0.98], y: [0.4, 0.1], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (sklop 2 · streha) the sunroof and the roof scoop ahead of the flaps (K115, below); the aerials on the roof's back by the
      // flaps, the louvres on the rear glass
      antena: { x: -0.8, z: 0.5, fin: [-0.85, 0.42], front: [-0.2, 0.5], whip: -0.25 },
      zaluzije: { x0: -1.62, y0: 1.0671, x1: -1.3, y1: 1.2043, w: 0.55, part: 'body' },
      // (K115) the roof hatch and scoop ahead of the roof flaps (back) and between the roof rails (wr), the deck lid ahead of the blade
      streha: { x0: -1.1, x1: -0.1, xf: -0.13, xr: -0.55, back: -0.8, wr: 0.5 },
      stresna_zajemalka: { x: -0.15, z: 0, back: -0.8, wr: 0.5 },
      prtljaznik: { x: [-2.4, -1.7], w: 0.78, wing: true, part: 'trunk' },
      // (sklop 2 · bok) the mirrors, the doors (no glass of the garage's: the nets in the windows), the brakes and the nuts
      ogledala: { x: 0.4, y: 0.97, z: 0.975, w: 0.08, h: 0.065, d: 0.11 },
      vrata: { x: [-0.56, 0.55], y: [0.3, 0.86], handle: [-0.45, 0.8, 0.995, 0.1, 0.02], win: null },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 },
      // (sklop 3 · barve) the stripes over the deck lid and the hood (not over the roof's number); the decals on the doors ahead of the
      // number, the front fenders over the stickers, the rear quarters ahead of the slashes, on the hood beside the spear; the banner
      // across the windscreen in place of the stock one; the fuel cap in place of the filler on the left rear quarter; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[-2.4, -1.7], [0.6, 2.25]], fit: true },
      nalepke: { side: [[0.4, 0.55], [1.05, 1.84], [-1.08, -0.6]], y: [0.5, 0.84], hood: { x: [1.0, 1.75], z: [0.38, 0.6] } },
      soncni_pas: { x: [-0.1, 0.02] }, zamasek: { x: -2.28, y: 0.79, z: -0.984, r: 0.055 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli) the V8 under the hood: the filter beside its round air cleaner (in its place), the turbo on its front, the control box
      // on its top; the battery in the tail on the fuel cell (no floor under the cabin and the bay), behind the seat; the struts at the
      // wheels, the bars on the floor
      filter_zraka: { x: 1.55, y: 0.5, z: 0.18 }, akumulator: { x: -2.05, y: 0.62, z: -0.3 }, turbo: { x: 1.96, y: 0.35, z: 0.1 }, cip: { x: 1.25, y: 0.64, z: 0.12 },
      vzmeti: { in: 0.17, top: 0.75 }, amortizerji: { in: 0.17, top: 0.72 }, stabilizatorji: { in: 0.17, floor: 0.13 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): a long two-door saloon on one loft, low and slab-sided, the wheels flush under
    // tight arches; a short roof between the raked windscreen and a long flat rear glass, a high flat deck with the blade spoiler across its
    // trailing edge, a blunt nose over the flat splitter. The standard regions cut it: the hood and the deck lid (their tops), the front
    // fenders, the rear quarters (with the quarter glass), the doors with their glass, nets and numbers, the nose cover (bumperF: the whole
    // nose from the hood's leading edge, the grilles, the lamps, the splitter), the rear bumper, the mirrors
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the engine bay's small details at the end of build; outside the same car)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block: Normalni 1398 in all, the underside 20 of them, Visoki 1716, the underside 54; only the faces somebody sees; never drawn while the car is whole)
      body: { len: 5.05, wid: 2.0, roofY: 1.3,
        //       x      w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.53, 0.9, 0.2, 0.8, 0.84, 0.99, 0.01, 'b', 0.06],      // the tail's face (the lamps along its top, the bumper under them)
          [-2.43, 0.975, 0.15, 0.86, 0.885, 1.015, 0.015, 'b', 0.06],    // the deck lid's trailing edge (the spoiler on it); the corners round in plan
          [-1.66, 0.99, 0.11, 0.89, 0.875, 1.04, 0.02, 'gr', 0.07],      // the rear glass's base: the deck lid's front edge
          [-1.1, 0.99, 0.11, 0.875, 0.72, 1.268, 0.032, 'r', 0.07],      // the roof's back edge (the long flat rear glass up to it)
          [-0.1, 0.99, 0.11, 0.87, 0.72, 1.268, 0.032, 'gf', 0.07],      // the windscreen's top
          [0.55, 0.99, 0.11, 0.86, 0.86, 0.935, 0.025, 'b', 0.07],       // the cowl: the windscreen's base, the doors' front edge
          [1.85, 0.99, 0.11, 0.755, 0.93, 0.81, 0.035, 'b', 0.07],       // the hood over the front wheels (the fenders' tops square)
          [2.28, 0.955, 0.1, 0.69, 0.9, 0.735, 0.025, 'b', 0.06],        // the hood's leading edge (the nose cover from here on: bumperF)
          [2.41, 0.895, 0.09, 0.585, 0.82, 0.645, 0.01, 'b', 0.05],      // the nose's rounded top
          [2.47, 0.83, 0.085, 0.5, 0.76, 0.555, 0.005, 'b', 0.045]],     // the nose's face: the grilles, the lamps (the splitter under it)
        eye: { x: -0.55, y: 1.05, style: 'closed' }, cage: true,        // (low and far back, the cage round the driver)
        engine: [1.55, 0.64], door: [0.55, -0.56], bumpF: 0.19, bumpR: 0.1, bumpY: [0.42, 0.48], crush: { x0: -1.62, x1: 0.12, z: 0.74 },   // (the roof's footprint)
        decalX: -0.47, decalY: 1.3, decalRz: 0, decalS: 0.85 },         // (the roof number: in front of the roof flaps)
      wheels: { style: 'std', spokes: 0, w: 0.28, rimK: 0.58, rim: [0.3, 0.3, 0.32], cap: [0.18, 0.18, 0.19], gap: 0.05 },
      // the nose cover takes the whole nose from the hood's leading edge; the lids take their tops only (the shoulders stay with the
      // fenders and the quarters)
      regions: (std) => [{ part: 'bumperF', x: [2.28, 3.2], bands: ['tuck', 'side', 'window', 'edge', 'crown'] }]
        .concat(std.map(r => r.part === 'hood' || r.part === 'trunk' ? Object.assign({}, r, { bands: ['edge', 'crown'] }) : r)),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CF = [0.05, 0.05, 0.055], D = [0.1, 0.1, 0.11], CH = K.chrome, NET = [0.03, 0.03, 0.033];
        const LR = (n, sd) => n + (sd < 0 ? 'L' : 'R'), dirZ = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, nr, o) => {   // a flat polygon turned to face nr (its points in either order)
          const a = pts[0], u = [0, 1, 2].map(i => pts[1][i] - a[i]), v = [0, 1, 2].map(i => pts[2][i] - a[i]);
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          K.face(n[0] * nr[0] + n[1] * nr[1] + n[2] * nr[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const XF = K.arches[0].x - K.arches[0].half, XR = K.arches[1].x + K.arches[1].half;   // (the front arch's rear end, the rear arch's front end)
        // ---- the shell: the paint, the roof in the stripe colour; the glass (the windscreen, the side windows from the A-pillar to the
        //      C-pillar, the rear glass); the sills black between the arches (the skirts), the arches' ledges black ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XR && at.x < XF ? CF : K.shade(P, 0.6);
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? G : e >= 3 && e <= 5 ? S : P;   // (the roof in the stripe colour: the number on it)
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P } }, floor: false });
        const DL = L.decal;
        // the glass's black frames (along the belt, under the roof's edge, the quarter glass's back edge), the B-pillar in the paint with
        // the driver's name plate (blank), the A-pillars in the paint (four pieces: the pillar keeps its width down to the cowl); the pillars
        // stay with the body when a door or a quarter goes (the windscreen keeps its frame)
        DL.band([[-1.1, 0], [0.55, 0], [0.55, 0.06], [-1.1, 0.06]], B, null, 0.006);
        DL.band([[-1.1, 0.93], [-0.1, 0.93], [-0.1, 1], [-1.1, 1]], B, null, 0.006);
        DL.band([[-1.1, 0], [-1.06, 0], [-1.06, 1], [-1.1, 1]], B, null, 0.007);
        const BD = { part: 'body' };
        DL.band([[-0.66, 0], [-0.56, 0], [-0.56, 1], [-0.66, 1]], P, null, 0.008, BD);
        DL.band([[-0.648, 0.3], [-0.572, 0.3], [-0.572, 0.62], [-0.648, 0.62]], [0.95, 0.95, 0.93], null, 0.01, BD);
        const uP = [[-0.1, 0.824], [0.1, 0.766], [0.25, 0.688], [0.4, 0.532], [0.55, 0]];   // (the A-pillar's lower edge, band u: about 7 cm of pillar)
        for (let i = 0; i < uP.length - 1; i++) DL.band([uP[i], uP[i + 1], [uP[i + 1][0], 1], [uP[i][0], 1]], P, null, 0.008, BD);
        // the window nets in the side windows (the doors' glass, from the B-pillar to under the A-pillar): straps across and up, a frame;
        // its top under the A-pillar (a straight edge under the pillar's bend)
        const xn0 = -0.545, xn1 = 0.28, un0 = 0.08, uTop = (x) => { if (x <= uP[0][0]) return 0.8;
          for (let i = 0; i < uP.length - 1; i++) if (x <= uP[i + 1][0]) return Math.min(0.8, uP[i][1] + (uP[i + 1][1] - uP[i][1]) * (x - uP[i][0]) / (uP[i + 1][0] - uP[i][0]) - 0.02);
          return 0; };
        for (const [u0, u1] of [[un0, un0 + 0.05], [0.31, 0.35], [0.54, 0.58]]) DL.band([[xn0, u0], [xn1, u0], [xn1, u1], [xn0, u1]], NET, null, 0.01);
        DL.band([[xn0, 0.75], [-0.1, 0.75], [-0.1, 0.8], [xn0, 0.8]], NET, null, 0.01); DL.band([[-0.1, 0.75], [xn1, uTop(xn1) - 0.05], [xn1, uTop(xn1)], [-0.1, 0.8]], NET, null, 0.01);
        for (let i = 0; i <= 7; i++) { const x = xn0 + (xn1 - xn0) * i / 7, h = i === 0 || i === 7 ? 0.03 : 0.018; DL.band([[x - h / 2, un0], [x + h / 2, un0], [x + h / 2, uTop(x)], [x - h / 2, uTop(x)]], NET, null, 0.011); }
        // the rear glass's corners at its base in the paint (the C-pillars come down to the deck: the glass narrower there)
        for (const sd of [-1, 1]) DL.top([[-1.66, sd * 0.875], [-1.66, sd * 0.6], [-1.1, sd * 0.68], [-1.1, sd * 0.72]], P, 0.004);
        for (const z of [-0.2, 0.2]) DL.top([[-1.64, z - 0.02], [-1.12, z - 0.02], [-1.12, z + 0.02], [-1.64, z + 0.02]], B, 0.004);   // (the rear glass's two braces)
        // the livery: a spear in the stripe colour down the hood, two slashes on each rear quarter behind the wheel, the windscreen's
        // banner (split at the crown's edges: a flat piece would sink under the crest); the numbers on the doors (big, on panels in the
        // stripe colour); the sponsors' stickers on the front fenders behind the wheels (plain blocks, no marks)
        K.part('hood', () => K.deli('hauba', () => { DL.top([[0.7, -0.27], [2.25, 0], [0.7, 0.27]], B, 0.005); DL.top([[0.745, -0.235], [2.19, 0], [0.745, 0.235]], S, 0.007); }));   // (a black edge round it; the garage's hood in its place: mounts.hauba)
        DL.side([[-2.36, 0.3], [-2.2, 0.3], [-1.96, 0.84], [-2.12, 0.84]], S, null, 0.006);
        DL.side([[-2.14, 0.3], [-2.08, 0.3], [-1.84, 0.84], [-1.9, 0.84]], S, null, 0.006);
        K.deli('soncni_pas', () => { for (const [z0, z1] of [[-0.72, -0.275], [-0.275, 0.275], [0.275, 0.72]]) DL.top([[-0.1, z0], [0.02, z0], [0.02, z1], [-0.1, z1]], S, 0.006); });   // (the garage's in its place: mounts.soncni_pas)
        for (const sd of [-1, 1]) K.number(-0.03, 0.5, sd * 0.992, 0.52, { dir: dirZ(sd), w: 0.84, bg: S, slant: 0.14, host: LR('door', sd) });
        const STK = [[0.95, 0.95, 0.93], [0.98, 0.78, 0.08], [0.85, 0.12, 0.1], [0.08, 0.08, 0.09], [0.16, 0.36, 0.82], [0.95, 0.95, 0.93]];
        for (const sd of [-1, 1]) STK.forEach((c, i) => K.rect(0.705 + (i % 2) * 0.165, 0.42 - Math.floor(i / 2) * 0.065, sd * 0.996, 0.15, 0.05, c, { dir: dirZ(sd) }));
        // the roof flaps (two panels on the roof's back, the right one turned: a dark seam round each) and the roof rails along its edges
        const flap = (cx, cz, a, h) => { const c = Math.cos(a), s = Math.sin(a); return [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [cx + u * c - v * s, cz + u * s + v * c]); };
        for (const [cx, cz, a] of [[-0.95, -0.15, 0], [-0.95, 0.13, 0.5]]) { DL.top(flap(cx, cz, a, 0.105), B, 0.004); DL.top(flap(cx, cz, a, 0.09), K.shade(S, 0.82), 0.006); }
        for (const sd of [-1, 1]) K.box(-0.6, L.topY(-0.6, 0.56) - 0.006, sd * 0.56, 0.96, 0.028, 0.012, 0, K.shade(S, 0.75), null, false, { part: 'body' });
        // the cowl's intake across the windscreen's base (split at the crown's edges), the hood pins
        for (const [z0, z1] of [[-0.62, -0.32], [-0.32, 0.32], [0.32, 0.62]]) DL.top([[0.565, z0], [0.64, z0], [0.64, z1], [0.565, z1]], B, 0.005);
        for (const x of [0.75, 2.1]) for (const sd of [-1, 1]) K.rect(x, L.topY(x, sd * 0.6) + 0.004, sd * 0.6, 0.04, 0.04, B, { dir: 'y' });
        // ---- the nose: a blunt face with the lower mouth, the upper grille between the lamps (stickers, as the oval racers have), the
        //      flat splitter under it all; the nose cover (bumperF) ----
        K.part('bumperF', () => {
          K.deli('maska', () => K.grille(2.472, 0.235, 0, 0.94, 0.17, { slats: 2, slatCol: [0.2, 0.2, 0.21] }));   // (the garage's grille in its place: mounts.maska)
          K.grille(2.472, 0.45, 0, 0.44, 0.07, { slats: 1 });
          K.deli('aero', () => K.box(2.415, 0.05, 0, 0.23, 0.035, 1.72, 0, CF));            // the splitter, out past the face (the garage's kit in its place: mounts.aero)
          for (const sd of [-1, 1]) { K.box(2.44, 0.085, sd * 0.6, 0.06, 0.06, 0.012, 0, CF); K.rect(2.472, 0.32, sd * 0.66, 0.12, 0.05, B); }   // (its stays; the brake ducts)
        });
        for (const sd of [-1, 1]) {   // (the lamps: stickers in black surrounds at the face's upper corners, the indicators past them)
          face([[2.471, 0.385, sd * 0.36], [2.471, 0.4, sd * 0.81], [2.471, 0.535, sd * 0.81], [2.471, 0.512, sd * 0.36]], B, [1, 0, 0], { host: sd < 0 ? 'headL' : 'headR' });   // (swept up at the corner)
        }
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.473, 0.46, sd * 0.765, 0.06, 0.09, K.rgb(0xff9a1e), { host: 'bumperF' }); });   // (the garage's in their place: mounts.zmigavci)
        // (the lamps parts of their own with their surrounds, on the nose cover: headL, headR; the garage's in the sticker's place, in the
        // surround: K.deli, mounts.zarometi; the indicators stay on the nose)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.474, 0.45, sd * 0.54, 0.05, { shape: 'rect', w: 0.31, h: 0.1, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the tail: a black panel across its top with the lamps; the rear bumper's black valance; the exhaust out of the right side
        //      ahead of the rear wheel ----
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z0 = sd < 0 ? -0.78 : 0, z1 = z0 + 0.78;   // (each half of the panel with its lamp a part of its own; its top 4 mm further back: the piece on the road has a volume)
          K.face([[-2.532, 0.735, z0], [-2.532, 0.735, z1], [-2.536, 0.865, z1], [-2.536, 0.865, z0]], B, { host: tp }); }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.534, 0.8, sd * 0.52, 0.46, 0.1, { host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in their place: mounts.zadnje_luci)
        K.rect(-2.532, 0.705, 0, 1.6, 0.035, S, { dir: '-x', part: 'body' });
        K.part('bumperR', () => {
          K.box(-2.47, 0.12, 0, 0.12, 0.14, 1.6, 0, CF);
          for (const sd of [-1, 1]) K.rect(-2.533, 0.4, sd * 0.7, 0.12, 0.04, [0.6, 0.05, 0.04], { dir: '-x' });   // (the reflectors)
        });
        for (const x of [-0.78, -0.88]) K.cyl([x, 0.17, 0.93], [x, 0.17, 1.005], 0.042, CH, { n: 8, capA: null, capB: [0.03, 0.03, 0.035], part: 'body' });
        // the fuel filler on the left rear quarter (behind the slashes)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-2.28 - Math.cos(i * Math.PI / 4) * 0.055, 0.79 + Math.sin(i * Math.PI / 4) * 0.055, -(L.prop(-2.28, 'w') + 0.006)]), D, { part: 'quarterL' }));   // (the garage's cap in its place: mounts.zamasek)
        // ---- the blade spoiler across the deck lid's trailing edge, its braces behind it (never crushed with the roof) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.plate([[-2.448, 1.02, -0.84], [-2.448, 1.02, 0.84], [-2.54, 1.23, 0.84], [-2.54, 1.23, -0.84]], 0.012, CF);
          for (const z of [-0.55, 0, 0.55]) K.box(-2.505, 0.99, z, 0.05, 0.13, 0.012, 0, CF);
        }), { noCrush: true, noDent: true });
        // ---- the mirrors (small, black) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.4, 0.97, sd * 0.975, { w: 0.08, h: 0.065, d: 0.11, col: B }); });   // (the garage's: mounts.ogledala)
        K.part('body', () => { K.deli('antena', () => {}); K.deli('zaluzije', () => {}); K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.part('trunk', () => K.deli('prtljaznik', () => {}));   // (K115: none stock)
          // (the garage's aerials on the roof, louvres on the rear glass: none stock)
        for (const id of ['relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'vrata', 'crte', 'nalepke', 'celjusti']) K.deli(id, () => {});   // (stock: none)
        // ---- the underside, for the garage's view from below (the lift): in the inner block (the view draws it; the shell and its budget as
        //      they were), sub-range 'dno' of the body, no paint on it, never crushed. The inner block's budget leaves it little (Normalni 20
        //      triangles, Visoki 54), so only faces seen from below. A stock car: the flat sheet floor between the wheels, the engine's
        //      bay in the nose open (its sump, headers and frame rails are seen), the tail's pan from the floor to the valance.
        //      Visoki: the nose pan, the tunnel with the prop shaft, the live axle with its differential in its channel, the
        //      exhaust: a line a bank with its flat silencer, both to the tips in the right sill. No springs, dampers or
        //      anti-roll bars: the garage's stand in their places (mounts.vzmeti, amortizerji, stabilizatorji) ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35];
          const FX = K.arches[0].x, RX = K.arches[1].x, XN = FX + K.arches[0].half, XT = RX - K.arches[1].half, WZ = 0.66;   // (XN, XT: the front arch's front end, the rear arch's rear end; WZ: the wheel houses' inner walls)
          const FY = 0.145, TY = 0.262, TW = 0.085, RY = 0.46, CY = 0.36, EY = 0.135;   // (the heights of the floor, the tunnel's roof, the axle's channel, the tail's pan, the exhaust's underside; TW: the tunnel's half width)
          const pan = (x0, y0, x1, y1, z0, z1, col) => face([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, from z0 to z1, seen from below)
          const duct = (p, q, w, w2, col) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, c = (r, k) => [r[0] + nx * k, EY, r[1] + nz * k];   // (a flat duct's underside from [x, z] to [x, z], half width w at the first, w2 at the second)
            face([c(p, -w), c(q, -w2), c(q, w2), c(p, w)], col, [0, -1, 0]); };
          K.part('body', () => {
            const ex = (sd) => { duct([0.58, sd * 0.27], [-0.2, sd * 0.3], 0.05, 0.11, ALU2); duct([-0.2, sd * 0.3], sd > 0 ? [-0.78, 0.93] : [-0.88, 0.93], 0.045, 0.045, EXH); };   // the exhaust: the flat silencer, wider to its end, across to its tip
            face([[XR, FY, -WZ], [XR, FY, WZ], [XR, RY, WZ], [XR, RY, -WZ]], PAN2, [-1, 0, 0]);   // the floor's kick-up before the axle (the prop shaft through it)
            pan(XT, RY, XR, RY, -WZ, WZ, PAN2);   // the channel over the rear axle
            face([[-2.51, CY, -0.9], [XT, CY, -0.95], [XT, CY, 0.95], [-2.51, CY, 0.9]], PAN, [0, -1, 0]);   // the tail's pan, to the valance
            if (!K.hi) { pan(XR, FY, XF, FY, -0.95, 0.95); for (const sd of [-1, 1]) ex(sd);   // (Normalni: the floor in one sheet, the axle from below only)
              pan(RX - 0.045, 0.3, RX + 0.045, 0.3, -0.71, 0.71, STL); pan(RX - 0.12, 0.22, RX + 0.12, 0.22, -0.1, 0.1, ALU2); return; }
            face([[XN, 0.12, -0.925], [2.325, 0.102, -0.872], [2.325, 0.102, 0.872], [XN, 0.12, 0.925]], PAN2, [0, -1, 0]);   // the pan under the nose, to the splitter
            for (const sd of [-1, 1]) { pan(XR, FY, XF, FY, sd * TW, sd * 0.95);   // the sheet floor, each side of the tunnel
              face([[XR, FY, sd * TW], [XF, FY, sd * TW], [XF, TY, sd * TW], [XR, TY, sd * TW]], PAN, [0, 0, -sd]); ex(sd); }   // (the tunnel's walls)
            pan(XR, TY, XF, TY, -TW, TW, PAN2);   // the tunnel's roof
            K.bar([XF, 0.2, 0], [RX + 0.1, 0.31, 0], 0.035, STL, { n: 3 });   // the prop shaft
            K.cyl([RX, 0.34, -0.1], [RX, 0.34, 0.1], 0.125, ALU2, { n: 4 });   // the axle's differential
            K.bar([RX, 0.34, -0.71], [RX, 0.34, 0.71], 0.045, STL, { n: 3 });   // the axle's tubes
          }, { sub: 'dno', noCrush: true, inner: true }); }
        // ---- inside (the inner block: seen once a part is off, a door hangs or a pane breaks): the stripped cabin of an oval racer.
        //      The sheet floor with the gearbox's hump and the shaft's tunnel, the firewall, the bulkhead and the shelf behind the seat;
        //      the sheet dashboard with the gauge panel (the big rev counter, four small gauges), the switch panel beside it; the wheel
        //      close to the driver on its long column; the containment seat on the left with its harness; the pedals, the tall gear
        //      lever, the extinguisher; the doors' inner panels (in each door, going with it); the cage (the door bars on both sides) ----
        // (bx: a box as K.box with only the sides named: f front, b back, l left, r right, t top, u under; slab: a plate as K.plate, both its
        //  faces and only the edges named, edge i from point i to the next; up: its upper face alone)
        const bx = (x, y, z, l, h, w, sides, col, top, o) => K.at(x, y + h / 2, z, () => { const a = x - l / 2, b = x + l / 2, c = y + h, d = z - w / 2, e = z + w / 2;
          for (const q of sides) q === 'f' || q === 'b' ? ((v) => face([[v, y, d], [v, y, e], [v, c, e], [v, c, d]], col, [q === 'f' ? 1 : -1, 0, 0]))(q === 'f' ? b : a)
            : q === 'l' || q === 'r' ? ((v) => face([[a, y, v], [b, y, v], [b, c, v], [a, c, v]], col, [0, 0, q === 'r' ? 1 : -1]))(q === 'r' ? e : d)
            : ((v) => face([[a, v, d], [b, v, d], [b, v, e], [a, v, e]], q === 't' && top || col, [0, q === 't' ? 1 : -1, 0]))(q === 't' ? c : y); }, o);
        const slab = (pts, th, col, edges, o, up) => { const m = [0, 1, 2].map(i => pts.reduce((t, q) => t + q[i], 0) / pts.length), sb = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], u = sb(pts[1], pts[0]), v = sb(pts[2], pts[0]);
          let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = (n[1] < 0 ? -1 : 1) * Math.hypot(...n); n = n.map(q => q / l);
          const at = (q, k) => q.map((c, i) => c + n[i] * th / 2 * k);
          K.at(m[0], m[1], m[2], () => { if (up !== 0) face(pts.map(q => at(q, 1)), col, n); if (up == null) face(pts.map(q => at(q, -1)), col, n.map(q => -q));
            for (const i of edges) { const a = pts[i], b = pts[(i + 1) % pts.length]; face([at(a, 1), at(b, 1), at(b, -1), at(a, -1)], col, sb([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], m)); } }, o); };
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), UP = [0, 1, 0], BK = [-1, 0, 0];
          const ALU = [0.66, 0.67, 0.7], ALU2 = [0.5, 0.51, 0.54], FLR = [0.38, 0.39, 0.42], FLR2 = [0.3, 0.31, 0.34], PNL = [0.1, 0.1, 0.11], PAD = [0.13, 0.13, 0.15];
          const WH = [0.93, 0.93, 0.9], RED = [0.8, 0.12, 0.08], BLK = [0.04, 0.04, 0.045], BELT = [0.78, 0.1, 0.08], DZ = -0.3;
          // the floor's sheet, the heel plate under the pedals, the gearbox's hump and the shaft's tunnel; the firewall, the bulkhead
          // behind the seat with the shelf under the rear glass
          face([[-1.02, 0.15, -0.975], [0.62, 0.15, -0.975], [0.62, 0.15, 0.975], [-1.02, 0.15, 0.975]], FLR, UP, IN);   // (out to the sills: no gap to the road with a door off)
          face([[0.14, 0.153, DZ - 0.2], [0.56, 0.153, DZ - 0.2], [0.56, 0.153, DZ + 0.2], [0.14, 0.153, DZ + 0.2]], ALU, UP, IN);
          bx(0.34, 0.15, 0, 0.56, 0.2, 0.3, 'btlr', FLR2, FLR, IN);
          bx(-0.48, 0.15, 0, 1.08, 0.12, 0.18, 'tlr', FLR2, FLR, IN);
          face([[0.62, 0.15, -0.9], [0.62, 0.15, 0.9], [0.6, 0.9, 0.9], [0.6, 0.9, -0.9]], ALU2, BK, IN);
          face([[-1.02, 0.15, -0.9], [-1.02, 0.15, 0.9], [-1.02, 0.87, 0.9], [-1.02, 0.87, -0.9]], ALU2, [1, 0, 0], IN);
          face([[-1.02, 0.87, -0.9], [-1.02, 0.87, 0.9], [-1.64, 0.87, 0.9], [-1.64, 0.87, -0.9]], ALU2, UP, IN);
          // the dashboard: bent sheet from the cowl back and down; the black gauge panel on the driver's side: the rev counter (a white
          // face, its ticks, the needle, the shift lamp over it), two small gauges at each side of it
          const prof = [[0.57, 0.9], [0.3, 0.895], [0.26, 0.86], [0.27, 0.68], [0.33, 0.67]];
          K.at(0.35, 0.8, 0, () => { for (let i = 0; i < 5; i++) { const [a, b] = [prof[i], prof[(i + 1) % 5]]; face([[a[0], a[1], -0.86], [b[0], b[1], -0.86], [b[0], b[1], 0.86], [a[0], a[1], 0.86]], i === 2 ? ALU : ALU2, [b[1] - a[1], a[0] - b[0], 0]); }
            for (const sd of [-1, 1]) face(prof.map(([x, y]) => [x, y, sd * 0.86]), ALU2, [0, 0, sd]); }, IN);
          bx(0.25, 0.695, DZ, 0.03, 0.155, 0.52, 'btlr', PNL, null, IN);
          { const X = 0.235, tick = (y0, z0, r, a, col) => { const c = Math.cos(a), sn = Math.sin(a), q = X - 0.0055;
              face([[q, y0 + sn * r * 0.64, z0 + c * r * 0.64], [q, y0 + sn * r * 0.95 + c * 0.005, z0 + c * r * 0.95 - sn * 0.005], [q, y0 + sn * r * 0.95 - c * 0.005, z0 + c * r * 0.95 + sn * 0.005]], col, BK, IN); };
            const dial = (y0, z0, r, n, nt, a1) => { if (r > 0.04) K.discX(X - 0.002, y0, z0, r + 0.007, n, CH, -1, IN); K.discX(X - 0.004, y0, z0, r, n, WH, -1, IN);
              for (let i = 0; i < nt; i++) tick(y0, z0, r, Math.PI * (1.25 - i * 1.5 / (nt - 1)), BLK);
              face([[X - 0.006, y0 - 0.004, z0 - 0.004], [X - 0.006, y0 + 0.004, z0 + 0.004], [X - 0.006, y0 + Math.sin(a1) * r * 0.85, z0 + Math.cos(a1) * r * 0.85]], RED, BK, IN); };
            dial(0.772, DZ, 0.056, 10, 7, 0.6);
            for (const [dz, a1] of [[-0.205, 2.2], [-0.115, 1.3], [0.115, 2.6], [0.205, 0.9]]) dial(0.772, DZ + dz, 0.031, 6, 0, a1);
            K.discX(X - 0.002, 0.842, DZ, 0.011, 4, [1, 0.62, 0.1], -1, IN); }
          // the switch panel in the middle: five toggles under their lamps, the red master switch
          face([[0.262, 0.7, 0.0], [0.262, 0.7, 0.34], [0.256, 0.84, 0.34], [0.256, 0.84, 0.0]], PNL, BK, IN);
          for (let i = 0; i < 5; i++) { const z = 0.045 + i * 0.05;
            face([[0.256, 0.77, z - 0.005], [0.256, 0.77, z + 0.005], [0.242, 0.8, z + 0.005], [0.242, 0.8, z - 0.005]], CH, BK, IN);
            K.rect(0.2545, 0.817, z, 0.014, 0.014, i < 2 ? [0.2, 0.8, 0.25] : i < 4 ? [1, 0.62, 0.1] : RED, Object.assign({ dir: '-x' }, IN)); }
          K.discX(0.257, 0.735, 0.285, 0.024, 6, ALU, -1, IN); K.discX(0.255, 0.735, 0.285, 0.017, 6, RED, -1, IN);
          bx(0.25, 0.723, 0.285, 0.022, 0.024, 0.008, 'btlr', RED, null, IN);
          // the steering wheel: a round rim (a skin round the column's axis), three flat spokes, the release hub, the long column
          // under the dashboard to the firewall
          { const C = [-0.18, 0.85, DZ], ax = [0.92, -0.39], R = 0.18, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.07, 0.07, 0.075], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) for (const k of [-1, 1]) face([at(a - 0.35, 0.035, 0.005), at(a + 0.35, 0.035, 0.005), at(a + 0.07, R - rr, 0), at(a - 0.07, R - rr, 0)], ALU, [k * ax[0], k * ax[1], 0], IN);
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.05), 0.042, ALU2, inn({ n: 6, capA: ALU, capB: null }));
            K.bar(at(0, 0, 0.05), at(0, 0, 0.84), 0.02, ALU2, inn()); }
          // the containment seat (left): the shell's sides round the thighs, the ribs, the shoulders and the helmet, its padding; no
          // higher than the old seat's back (the roof's room to cave in, crash.test.mjs); the harness to its buckle
          { const x0 = -0.62, z = DZ;
            bx(x0, 0.22, z, 0.46, 0.12, 0.4, 'ft', ALU2, PAD, IN);
            slab([[x0 - 0.18, 0.32, z - 0.2], [x0 - 0.18, 0.32, z + 0.2], [x0 - 0.3, 1.0, z + 0.19], [x0 - 0.3, 1.0, z - 0.19]], 0.07, PAD, [1, 2, 3], IN);
            slab([[x0 - 0.285, 0.98, z - 0.13], [x0 - 0.285, 0.98, z + 0.13], [x0 - 0.31, 1.14, z + 0.12], [x0 - 0.31, 1.14, z - 0.12]], 0.05, PAD, [1, 2, 3], IN);
            for (const s2 of [-1, 1]) { const zs = z + s2 * 0.22;
              bx(x0 + 0.01, 0.22, zs, 0.48, 0.2, 0.04, 'ftlr', ALU, null, IN);
              slab([[x0 - 0.2, 0.42, zs], [x0 - 0.02, 0.44, zs], [x0 - 0.1, 0.76, zs], [x0 - 0.27, 0.78, zs]], 0.035, ALU, [1], IN);
              slab([[x0 - 0.27, 0.8, zs + s2 * 0.02], [x0 - 0.07, 0.8, zs + s2 * 0.02], [x0 - 0.11, 0.98, zs + s2 * 0.02], [x0 - 0.3, 0.98, zs + s2 * 0.02]], 0.035, ALU, [1, 2], IN);
              slab([[x0 - 0.29, 1.0, z + s2 * 0.15], [x0 - 0.09, 1.0, z + s2 * 0.15], [x0 - 0.11, 1.13, z + s2 * 0.15], [x0 - 0.31, 1.13, z + s2 * 0.15]], 0.03, ALU, [1, 2], IN);
              face([[x0 - 0.23, 0.97, z + s2 * 0.045], [x0 - 0.23, 0.97, z + s2 * 0.095], [x0 + 0.02, 0.4, z + s2 * 0.045], [x0 + 0.02, 0.4, z]], BELT, [0.9, 0.4, 0], IN);   // (the harness: flat webbing)
              face([[x0 + 0.025, 0.39, z], [x0 - 0.025, 0.39, z], [x0 - 0.145, 0.37, zs - s2 * 0.02], [x0 - 0.095, 0.37, zs - s2 * 0.02]], BELT, UP, IN); }
            face([[x0, 0.39, z - 0.022], [x0, 0.39, z + 0.022], [x0 + 0.2, 0.345, z + 0.022], [x0 + 0.2, 0.345, z - 0.022]], BELT, UP, IN);
            bx(x0, 0.375, z, 0.05, 0.03, 0.06, 'ftlr', CH, null, IN); }
          // the pedals hanging under the dashboard (the clutch, the brake, the throttle), the gear lever on the tunnel (its boot, the
          // white knob), the extinguisher on the floor at the right of the tunnel
          for (const [dz, w] of [[-0.12, 0.035], [-0.01, 0.035], [0.1, 0.022]]) { const z = DZ + dz;
            face([[0.48, 0.2, z - w], [0.48, 0.2, z + w], [0.51, 0.3, z + w], [0.51, 0.3, z - w]], ALU, [-0.95, 0.3, 0], IN);
            face([[0.5, 0.27, z - 0.008], [0.5, 0.27, z + 0.008], [0.44, 0.67, z + 0.008], [0.44, 0.67, z - 0.008]], ALU2, BK, IN); }
          K.cyl([-0.14, 0.27, 0], [-0.15, 0.33, 0], 0.05, PAD, inn({ n: 5, r2: 0.012, capA: null, capB: null }));
          K.bar([-0.15, 0.31, 0], [-0.25, 0.64, -0.03], 0.009, CH, inn({ n: 3 }));
          K.box(-0.25, 0.63, -0.03, 0.045, 0.045, 0.045, 0, WH, WH, true, IN);
          K.cyl([-0.55, 0.225, 0.3], [-0.17, 0.225, 0.3], 0.065, RED, inn({ n: 5 }));
          K.cyl([-0.17, 0.225, 0.3], [-0.11, 0.225, 0.3], 0.025, CH, inn({ n: 3, capA: null }));
          // the doors' inner panels (inside each door, going with it): bare sheet, the pad along the bars, the pull strap, the latch
          for (const sd of [-1, 1]) { const host = LR('door', sd), z = sd * 0.93, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.0, 0.59, z, 1.06, 0.5, ALU, Object.assign({ dir }, oo));
            bx(-0.24, 0.42, z - sd * 0.012, 0.52, 0.26, 0.02, sd < 0 ? 'rtfb' : 'ltfb', PAD, null, oo);
            K.rect(0.3, 0.72, z - sd * 0.003, 0.2, 0.03, BELT, Object.assign({ dir }, oo));
            K.rect(0.46, 0.6, z - sd * 0.003, 0.06, 0.09, ALU2, Object.assign({ dir }, oo)); }
          const cg = [0.78, 0.79, 0.8], yH = 1.2;
          K.cage([   // (the hoops and the windscreen's legs)
            [[-0.95, 0.15, -0.86], [-0.95, yH, -0.64]], [[-0.95, 0.15, 0.86], [-0.95, yH, 0.64]], [[-0.95, yH, -0.64], [-0.95, yH, 0.64]],
            [[0.5, 0.25, -0.88], [-0.12, yH, -0.64]], [[0.5, 0.25, 0.88], [-0.12, yH, 0.64]], [[-0.12, yH, -0.64], [-0.12, yH, 0.64]],
          ], 0.024, cg, { n: 4 });
          K.cage([   // (the roof's rails, the door bars, the stays: three sides do)
            [[-0.12, yH, -0.64], [-0.95, yH, -0.64]], [[-0.12, yH, 0.64], [-0.95, yH, 0.64]],
            [[0.45, 0.35, -0.88], [-0.95, 0.35, -0.88]], [[0.45, 0.5, -0.88], [-0.95, 0.5, -0.88]], [[0.45, 0.65, -0.88], [-0.95, 0.65, -0.88]],
            [[0.45, 0.4, 0.88], [-0.95, 0.4, 0.88]], [[0.45, 0.6, 0.88], [-0.95, 0.6, 0.88]],
            [[-0.95, yH, -0.6], [-1.85, 0.6, -0.6]], [[-0.95, yH, 0.6], [-1.85, 0.6, 0.6]], [[-0.95, yH, -0.6], [-0.95, 0.2, 0.8]],
          ], 0.026, cg, { n: 3 }); }
        // ---- under the hood and the deck (the inner block too) ----
        // The bay of an oval racer, front to back: the radiator with its shroud and hoses, the belt drive with the fan, the big V8 lengthwise
        // (the block, two banks with their heads and red valve covers, the intake and the carburettor in the valley, the round air cleaner
        // with its duct from the cowl), four header pipes a side into a collector under the floor, the distributor and its leads at the back,
        // the bell housing to the firewall; the dry sump's oil tank, the water's and the brakes' tanks by the firewall; the frame's rails.
        // In the tail the fuel cell with its filler, the battery on it. Kept free for the garage's hidden parts: the room
        // over the right bank (filter_zraka), before the block (turbo: the belt drive is its stock), behind the intake (cip), at the wheels
        // (vzmeti, amortizerji, stabilizatorji). The fire's seat: body.engine.
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x, o), AL = [0.6, 0.61, 0.64], AL2 = [0.46, 0.47, 0.5], IR = [0.3, 0.31, 0.33], HO = [0.07, 0.07, 0.075],
            EX = [0.56, 0.5, 0.44], TK = [0.82, 0.83, 0.78], RD = [0.72, 0.1, 0.08], BL = [0.12, 0.25, 0.55], YE = [0.85, 0.68, 0.1], TB = [0.24, 0.25, 0.27], CY = [1.28, 1.46, 1.64, 1.82];
          bx(1.55, 0.2, 0, 0.72, 0.26, 0.36, 'fblru', IR, null, o);   // the block and the sump
          bx(1.6, 0.13, 0, 0.56, 0.07, 0.28, 'ufblr', AL2, null, o);
          for (const sd of [-1, 1]) {
            slab([[1.879, 0.52, sd * 0.09], [1.221, 0.52, sd * 0.09], [1.221, 0.42, sd * 0.29], [1.879, 0.42, sd * 0.29]], 0.1, AL, [1, 2, 3], o, 0);   // a bank's head (under its cover: the ends and the side)
            slab([[1.88, 0.6, sd * 0.1], [1.22, 0.6, sd * 0.1], [1.22, 0.5, sd * 0.3], [1.88, 0.5, sd * 0.3]], 0.06, RD, [0, 1, 2, 3], o, 1);   // its valve cover
            for (const x of CY) {   // the headers: a pipe from each port, down and back into the collector
              if (!K.hi) { K.bar([x, 0.41, sd * 0.28], [x - 0.2, 0.23, sd * 0.25], 0.027, EX, ob(3)); continue; }
              K.bar([x, 0.41, sd * 0.28], [x - 0.04, 0.35, sd * 0.36], 0.026, EX, ob(4)); K.bar([x - 0.04, 0.35, sd * 0.36], [x - 0.22, 0.23, sd * 0.25], 0.026, EX, ob(4));   // (Visoki: bent, and the plug's lead off the loom)
              face([[x + 0.053, 0.465, sd * 0.322], [x + 0.067, 0.465, sd * 0.322], [x + 0.037, 0.39, sd * 0.317], [x + 0.023, 0.39, sd * 0.317]], YE, [0, 0, sd], o); }
            K.bar([1.64, 0.228, sd * 0.25], [0.66, 0.218, sd * 0.265], 0.038, EX, ob(4));
            face([[1.9, 0.476, sd * 0.31], [1.17, 0.476, sd * 0.31], [1.17, 0.456, sd * 0.33], [1.9, 0.456, sd * 0.33]], YE, [0, 0.7, sd * 0.7], o); face([[1.158, 0.466, sd * 0.32], [1.182, 0.466, sd * 0.32], [1.212, 0.62, sd * 0.02 - 0.06], [1.188, 0.62, sd * 0.02 - 0.06]], YE, [0, 0.9, sd * 0.4], o);   // the leads' loom to the distributor
            K.bar([0.62, 0.33, sd * 0.46], [2.14, 0.33, sd * 0.46], 0.03, TB, ob(4));   // the frame
          }
          bx(1.55, 0.46, 0, 0.62, 0.1, 0.16, 'fbt', AL2, AL, o); bx(1.55, 0.56, 0, 0.18, 0.08, 0.15, 'fblr', AL, null, o);   // the intake in the valley, the carburettor
          K.deli('filter_zraka', () => { K.cyl([1.55, 0.64, 0], [1.55, 0.71, 0], 0.17, B, { n: K.hi ? 14 : 8, capA: null, capB: CH, inner: true, part: 'body' });   // the round air cleaner, its duct from the cowl (the garage's filter in their place: mounts.filter_zraka)
            bx(1.02, 0.65, -0.1, 0.78, 0.055, 0.16, 'tlr', CF, null, o);
            if (K.hi) K.cyl([1.55, 0.71, 0], [1.55, 0.728, 0], 0.018, AL, { n: 4, capA: null, inner: true, part: 'body' }); });   // (its nut)
          K.cyl([1.2, 0.5, -0.06], [1.2, 0.63, -0.06], 0.04, BL, { n: 4, capA: null, inner: true, part: 'body' });   // the distributor
          K.cyl([1.19, 0.32, 0], [0.8, 0.32, 0], 0.19, AL2, { n: 5, r2: 0.11, capA: null, capB: null, inner: true, part: 'body' }); K.bar([0.8, 0.32, 0], [0.62, 0.32, 0], 0.11, AL2, ob(4));   // the bell housing, the gearbox
          K.deli('turbo', () => {   // the belt drive: the crank's and the pump's pulleys, the belt, the fan (the garage's turbo in their place: mounts.turbo)
            K.cyl([1.91, 0.26, 0], [1.96, 0.26, 0], 0.075, AL2, { n: 6, capA: null, inner: true, part: 'body' }); K.cyl([1.91, 0.42, 0], [1.96, 0.42, 0], 0.06, AL, { n: 5, capA: null, inner: true, part: 'body' });
            for (const sd of [-1, 1]) face([[1.918, 0.26, sd * 0.08], [1.955, 0.26, sd * 0.08], [1.955, 0.42, sd * 0.066], [1.918, 0.42, sd * 0.066]], HO, [0, 0, sd], o);
            for (const [y, z] of [[1, 0.35], [-0.35, 1], [-1, -0.35], [0.35, -1]]) for (const k of [-1, 1]) face([[2.0, 0.42 + y * 0.03, z * 0.03], [2.0, 0.42 + y * 0.17, z * 0.17], [2.03, 0.42 + y * 0.15 - z * 0.08, z * 0.15 + y * 0.08]], YE, [k, 0, 0], o); });
          bx(2.18, 0.14, 0, 0.06, 0.42, 1.3, 'ft', D, null, o);   // the radiator: the core, its side tanks, the shroud's ring
          K.rect(2.149, 0.35, 0, 1.14, 0.36, AL2, Object.assign({ dir: '-x' }, o)); for (const sd of [-1, 1]) bx(2.18, 0.13, sd * 0.61, 0.08, 0.45, 0.09, sd < 0 ? 'fbtl' : 'fbtr', AL, null, o);
          K.cyl([2.145, 0.4, 0], [2.09, 0.4, 0], 0.19, HO, { n: 8, capA: null, capB: null, inner: true, part: 'body' });
          K.bar([1.88, 0.47, -0.2], [2.0, 0.55, -0.3], 0.026, HO, ob(4)); K.bar([2.0, 0.55, -0.3], [2.15, 0.52, -0.56], 0.026, HO, ob(4));   // the hoses: the top one from the head, the bottom one to the pump
          K.bar([1.9, 0.2, 0.15], [2.02, 0.18, 0.34], 0.026, HO, ob(3)); K.bar([2.02, 0.18, 0.34], [2.15, 0.2, 0.56], 0.026, HO, ob(3));
          K.cyl([0.84, 0.28, -0.64], [0.84, 0.64, -0.64], 0.095, AL, { n: 6, capA: null, inner: true, part: 'body' });   // the oil tank
          bx(0.8, 0.44, 0.63, 0.2, 0.18, 0.16, 'fblrt', TK, null, o);   // the water's tank
          for (const z of K.hi ? [-0.3, -0.21] : [-0.3]) K.cyl([0.67, 0.56, z], [0.67, 0.64, z], 0.032, TK, { n: 4, capA: null, capB: B, inner: true, part: 'body' });   // the brakes' fluid (Visoki: the clutch's too)
          // the floors of the bay and the tail (the loft's own is off: most of it lay unseen under the cabin's sheet), the rear wheel houses'
          // walls to the tail, inner and rear (the tubs show only to the wheel: without them the tail was open to the road)
          { const LN = [0.16, 0.15, 0.14], A1 = K.arches[1], x1 = -1.02, x0 = A1.x - A1.half, up = (a, b, w0, w1, y0, y1) => face([[a, y0, -w0], [b, y1, -w1], [b, y1, w1], [a, y0, w0]], LN, [0, 1, 0], o);
            up(0.62, 2.41, 0.9, 0.81, 0.15, 0.12); up(-2.5, -1, 0.9, 0.93, 0.19, 0.14);
            for (const sd of [-1, 1]) { face([[x0, 0.16, sd * 0.66], [x1, 0.16, sd * 0.66], [x1, 0.87, sd * 0.66], [x0, 0.87, sd * 0.66]], LN, [0, 0, -sd], o);
              face([[x0, 0.16, sd * 0.66], [x0, 0.16, sd * 0.93], [x0, 0.87, sd * 0.9], [x0, 0.87, sd * 0.66]], LN, [-1, 0, 0], o);
              face([[x0, 0.16, sd * 0.93], [x0, 0.5, sd * 0.93], [-2.46, 0.18, sd * 0.9]], LN, [0, 0, -sd], o); } }   // (under the quarter's edge, cut up to the arch)
          // the tail: the fuel cell, the filler; the battery on it
          bx(-2.05, 0.28, 0, 0.5, 0.34, 0.9, 'fblrt', [0.14, 0.14, 0.15], null, o);
          K.cyl([-2.15, 0.62, 0.22], [-2.15, 0.68, 0.22], 0.06, RD, { n: 4, capA: null, capB: AL, inner: true, part: 'body' });
          K.deli('akumulator', () => { K.box(-2.05, 0.62, -0.3, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], RD, true, o); if (K.hi) K.bar([-1.99, 0.79, -0.26], [-1.79, 0.6, -0.26], 0.009, RD, ob(3)); });   // (the garage's in its place: mounts.akumulator)
          if (K.hi) {   // (Visoki: the small details)
            for (const sd of [-1, 1]) {
              for (const k of [0.25, 0.5, 0.75]) { const y = 0.6325 - k * 0.1, z = 0.115 + k * 0.2; face([[1.86, y + 0.004, sd * (z - 0.008)], [1.24, y + 0.004, sd * (z - 0.008)], [1.24, y - 0.004, sd * (z + 0.008)], [1.86, y - 0.004, sd * (z + 0.008)]], AL, [0, 0.9, sd * 0.45], o); }   // the valve covers' fins
              K.bar([0.62, 0.7, sd * 0.43], [2.12, 0.62, sd * 0.43], 0.022, TB, ob(4)); K.bar([2.12, 0.62, sd * 0.43], [2.14, 0.33, sd * 0.46], 0.022, TB, ob(4)); K.bar([1.3, 0.665, sd * 0.43], [0.64, 0.36, sd * 0.46], 0.014, TB, ob(4));   // the frame's upper tubes, their uprights by the radiator, their braces
              bx(-2.05, 0.62, sd * 0.12 + 0.02, 0.5, 0.008, 0.035, 't', AL2, null, o);   // the fuel cell's straps
              K.box(1.55, 0.57, sd * 0.09, 0.14, 0.04, 0.03, 0, AL2, null, true, o);   // the carburettor's float bowls
            }
            K.cyl([0.84, 0.64, -0.64], [0.84, 0.665, -0.64], 0.035, RD, { n: 6, capA: null, inner: true, part: 'body' }); K.cyl([0.8, 0.62, 0.63], [0.8, 0.64, 0.63], 0.03, RD, { n: 6, capA: null, inner: true, part: 'body' });   // the tanks' caps
            K.bar([0.84, 0.31, -0.55], [1.24, 0.25, -0.17], 0.018, HO, ob(4));   // the oil tank's hose to the engine
            K.bar([0.9, 0.58, 0.59], [2.16, 0.56, 0.59], 0.01, HO, ob(3)); K.bar([0.62, 0.285, 0.46], [1.5, 0.54, 0.075], 0.008, BL, ob(3));   // the water tank's hose to the radiator, the fuel's line to the carburettor
          }
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: none stock)
        }
      },
    },
  });
})();
