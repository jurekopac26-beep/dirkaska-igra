/* Vehicle 'vidra' — VIDRA E: a big electric fastback with a motor on each axle, set up for sliding (invented; no real model). Signature
   features: 1) the glass roof from the windscreen to the rear glass, 2) the closed nose with a light bar across it, slim lamps on its
   corners, 3) the dark sills (the battery's) with a thin turquoise line over them, 4) the short ducktail, the light bar across the tail,
   the diffuser's turquoise fins, 5) the camera pods for mirrors. L 4.86 W 1.98 H 1.41, wheelbase 2.92, overhangs F 1.01 R 0.93 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'vidra', name: 'VIDRA E', cat: 'elektricni', ord: 4, drive: 'AWD',
    desc: 'Električni fastback z dvema motorjema za drift: steklena streha, svetlobna pasova.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the rear motor swings it round (pwr), a big slide for the turn (tv),
    // held long (out), a lift and the brakes help (liftP, bx); heavy, so a little lazier to turn in (kI). The driving school's drift
    // (tools/novi-avti-2/drift.js): Jezero 2207, Spa 449, Bathurst 839 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 2050, a: 1.42, b: 1.5, kI: 1.25, kw: 480, redline: 16000, idle: 0, gears: [1], final: 8.0, rw: 0.35, cDrag: 0.36, len: 4.86, wid: 1.98, steerMax: 0.72,
      ev: true, tracK: 1.0, spinK: 0.3 },
    arc: { amax: 1.84, kv: 2.1, rmin: 4.4 },
    csp: { bx: 0.15, coast: -0.05, thr: 0.02, liftP: 0.1, pwr: 0.14, out: 1.35, turn: 1.0, w: 1.0, tv: 1.35 },
    stats: { power: 10, grip: 9, weight: 1, drift: 9 },
    // (its six panes, core.js PANE, where they are on the body: a saloon under one glass roof: the windscreen, the roof's glass down to the tail in one piece, each door's window and the small one behind it; a big knock breaks the one nearest to it, all of them
    // broken before the vehicle is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.24, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.43, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.02, lz: -0.82, k: 'DL' }, { id: 'DR', g: 3, lx: 0.02, lz: 0.82, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.26, lz: -0.8, k: 'QL' }, { id: 'QR', g: 3, lx: -0.26, lz: 0.8, k: 'QR' }],
    price: 90000, pk: 'open', field: ['vidra'],
    snd: { kind: 'ev', hz: 0.9, loud: 0.9 },
    expect: { t100: [2.67, 3.07], vmax: [237, 253], latG: [2.3, 2.4], d100: [23.1, 24.9] },   // (measured 2.87 / 245 / 2.35 / 24.0)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.41, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.7, y: 0.64 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.7, y: 0.64 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.76, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.76, y: 0.86 },
      },
      over: { hood: { lx: 0.74, y: 0.83 }, trunk: { lx: -0.95, y: 0.97 } } },   // (the long bonnet to the closed nose; the boot lid: the short deck behind the rear glass)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's end, in the boot lid's part (in place of the
    // ducktail; far back and a little smaller, its pylons behind the lid's lip); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.41, w: 0.82, s: 0.8, front: -2.15, part: 'trunk' },
      zarometi: { x: 2.43, y0: 0.64, lean: 0, zc: 0.7, yc: 0.64, s: 0.24, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
      // (js/deli/spredaj.js) the kit under the bumpers (in place of the splitter and the diffuser's box: a kit that keeps the diffuser's box
      // keeps its turquoise fins too, build) and along the dark sills; the long bonnet from the cowl to the nose's top; the grille's face on
      // the closed panel between the light bar and the intake; the indicators (stock: none) beside the intake, on the fenders under the
      // turquoise line's height, on the tail's face, on the camera pods; the rally lamps (stock: none) in front of the panel, in the intake,
      // on a bar along the glass roof's front edge (its feet glued on, on the roof's flat middle), a pod over the nose
      aero: { xf: 2.43, xr: -2.43, w: 0.82, yf: 0.24, yr: 0.3, sill: [-1.07, 0.99], ws: 0.955, ys: 0.24, lipF: [2.36, 0.2, 0.26, 0.085, 1.8], lipR: [-2.38, 0.16, 0.12, 0.14, 1.5] },
      hauba: { x0: 1.11, x1: 2.26, w: 0.7, bulge: 0.6, rel: true, cells: 3 },
      maska: { x: 2.432, y0: 0.535, lean: 0, yc: 0.535, w: 1.1, h: 0.13, part: 'bumperF' },
      zmigavci: { front: { x: 2.432, y: 0.45, z: 0.71, w: 0.13, h: 0.04, part: 'bumperF' }, side: { x: 1.95, y: 0.68, z: 0.9695, host: 'body' },
        rear: { x: -2.433, y: 0.62, z: 0.62, part: 'bumperR' }, mirror: { x: 0.77, y: 0.98, z: 0.97, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.43, 0.44, 0.3], nose: [2.4, 0.6], intake: [2.436, 0.36, 1.0, 0.1], roof: [0, 0.6, 1.4145], roofFeet: 0.19, pod: [2.42, 0.5, 0.72, 0.62], foot: 0.45, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps in the stock ones' places, the band over the light bar between them; the boot lid's short strip
      // between the rear glass and the ducktail, the garnish under the light bar; the tow points at the intake's end and low on the tail;
      // the mudflaps behind the wheels, the sills' guards between the arches
      zadnje_luci: { x: -2.412, zc: 0.76, yc: 0.86, w: 0.14, h: 0.3, s: 0.3, shape: [[-0.12, -0.04], [0.12, -0.04], [0.12, 0.04], [-0.12, 0.04]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.436, y: 0.86, w: 0.63, part: 'trunk' } },
      prtljaznik: { x: [-2.24, -2.1], w: 0.68, part: 'trunk', garnish: [-2.434, 0.76, 1.2, 0.05] },
      vlecne_kljuke: { f: [2.433, 0.4, -0.5], r: [-2.433, 0.42, 0.5] },
      lovilci_blata: { x: [1.0, -1.93], z: [0.7, 0.94], y: [0.33, 0.07], sill: [-1.05, 0.97, 0.26, 0.94], part: 'body' },
      // (js/deli/streha.js) the roof is glass from the windscreen to the tail: no sunroof, no roof scoop (the electric takes in no air); the
      // aerials glued on the glass beside the roof's number, clear of its disc (r 0.27 at x -0.35): the rods on its right, the fins on its
      // left, with any wing (side); y: just over the glass there, the longest too (it falls 2.5 cm a metre to the tail, 13 cm a metre to the
      // sides); on the paint there is no room: the boot lid's strip is 20 cm long; the louvres on the rear glass
      antena: { x: -0.1, z: 0.31, fin: [-0.26, -0.31], side: true, front: [-0.05, 0.31], whip: -0.15, y: 1.4062, part: 'body' },
      zaluzije: { x0: -1.95, y0: 1.072, x1: -1.3, y1: 1.242, w: 0.5, part: 'trunk' },
      // (js/deli/bok.js) the mirrors in the camera pods' places; the long doors inside their shut lines, their flush handles, their glass (a
      // net, a light pane) up to the roof's front edge, the slanting corner ahead of it left as it is; brakes, nuts
      ogledala: { x: 0.72, y: 0.98, z: 0.97, w: 0.1, h: 0.06, d: 0.13, fwd: 0, up: 0.02 },
      vrata: { x: [-0.48, 0.98], y: [0.33, 0.86], rub: 0.48, handle: [-0.3, 0.86, 0.976, 0.14, 0.022], win: [[-0.47, 0.07], [0.04, 0.07], [0.04, 0.88], [-0.47, 0.88]], frame: [-0.5, -0.46, 0.88, 0.97] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },
      // (js/deli/barve.js) the stripes and the decals on the bonnet (the roof is glass) and along the sides over the turquoise line; the sun
      // strip; the charge flap on the right rear quarter behind the wheel; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.47], x: [[1.08, 2.27]] },
      nalepke: { num: [0.063, 0.437, 0.515, 0.805], side: [[0.42, 0.97], [-0.46, 0.06], [-1.06, -0.64]], y: [0.5, 0.8], hood: { x: [1.12, 1.7], z: [0.3, 0.62] } },
      soncni_pas: { x: [0.12, 0.26] }, zamasek: { x: -2.02, y: 0.7, z: 0.951, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (js/deli/skriti.js: no air filter, no turbo) the 12 V battery in the stock one's place, the control unit on the bulkhead, the
      // springs, the dampers, the bars at the wheels
      akumulator: { x: 1.2, y: 0.525, z: 0.44 }, cip: { x: 1.07, y: 0.6, z: 0.25 },
      vzmeti: { in: 0.15, top: 0.7 }, amortizerji: { in: 0.15, top: 0.7 }, stabilizatorji: { in: 0.15, floor: 0.24 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.42 / -1.50): one loft, the standard
    // regions split it into the parts (the long doors to the B-pillar). Seen from the chase camera: the glass roof, the light bar across
    // the tail, the turquoise fins
    look: {
      body: { len: 4.86, wid: 1.98, roofY: 1.41,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.43, 0.86, 0.3, 0.82, 0.74, 0.92, 0.02, 'b', 0.11],    // the tail's face: the light bar along its top, the diffuser under it
          [-2.33, 0.92, 0.29, 0.86, 0.8, 0.98, 0.03, 'b', 0.1],          // the boot lid's end (under the ducktail)
          [-2.05, 0.95, 0.28, 0.88, 0.74, 1.02, 0.03, 'gr', 0.1],        // the rear glass's foot
          [-0.75, 0.97, 0.28, 0.92, 0.62, 1.34, 0.05, 'r', 0.1],         // the glass roof from here
          [0.05, 0.97, 0.28, 0.92, 0.62, 1.36, 0.05, 'gf', 0.1],         // the windscreen's top
          [1.05, 0.97, 0.29, 0.86, 0.8, 0.93, 0.05, 'b', 0.1],           // its base (the cowl)
          [1.9, 0.97, 0.28, 0.8, 0.82, 0.84, 0.05, 'b', 0.09],           // the bonnet over the front wheels
          [2.28, 0.92, 0.25, 0.7, 0.76, 0.74, 0.03, 'b', 0.08],          // the nose's top
          [2.43, 0.84, 0.24, 0.6, 0.66, 0.62, 0.02, 'b', 0.07]],         // the closed nose: the light bar, the low intake
        eye: { x: -0.25, y: 1.1 }, engine: [1.6, 0.74],   // (engine: where a damaged one smokes and a burning one's fire is)
        door: [1.0, -0.5],
      },
      wheels: { style: 'std', spokes: 5, w: 0.27, rim: [0.2, 0.21, 0.23], cap: [0.1, 0.1, 0.11], gap: 0.04 },
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin first, the two motor bays with what it leaves, build's end; the cabin: the dashboard with its displays, the wheel, the seats, the console, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], TEAL = [0.06, 0.72, 0.74], LED = [0.95, 0.96, 1.0], RED = [0.62, 0.04, 0.06];
        // the shell: the paint; the glass (the windscreen, the side windows, the roof, the rear glass); the sills dark between the arches,
        // the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && e >= 2 && e <= 6) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B-pillar black; the dark sills (the battery's) and the thin turquoise line over them; the start number, the flush handles
        DC.band([[-0.62, 0], [-0.5, 0], [-0.5, 1], [-0.62, 1]], B, null, 0.01);
        DC.side([[-1.95, 0.32], [1.75, 0.32], [1.75, 0.44], [-1.95, 0.44]], DK, null, 0.006);
        DC.side([[-1.95, 0.45], [1.75, 0.45], [1.75, 0.47], [-1.95, 0.47]], TEAL, null, 0.007);
        for (const sd of [-1, 1]) {
          K.number(0.25, 0.66, sd * 0.975, 0.28, { dir: sd < 0 ? '-z' : 'z' });
        }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.3, 0.86, sd * 0.975, 0.14, 0.022, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});   // (stock: none; the garage's: mounts)
        // the closed nose: the light bar across it, the slim lamps on its corners (each a part of its own; the garage's lamps in their
        // place: K.deli, mounts.zarometi); the front bumper: the low intake, the splitter
        K.rect(2.432, 0.64, 0, 1.0, 0.03, LED);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.43, 0.64, sd * 0.7, 0.04, { shape: 'rect', w: 0.24, h: 0.045, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.grille(2.432, 0.36, 0, 1.2, 0.16, { slats: 2 });
          for (const id of ['maska', 'relijske_luci']) K.deli(id, () => {});
        }, { hinge: [[2.3, 0.3, -0.8], [2.3, 0.3, 0.8]] });
        // the tail: the short ducktail on the boot lid's end (the garage's wing in its place: K.deli, mounts.krilo), the light bar across
        // the boot lid, the lamps on the corners (each a part of its own)
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.26, 0.99, -2.45, 1.04, 0.02, -0.82, 0.82, P)));
        K.rect(-2.433, 0.86, 0, 1.3, 0.035, RED, { dir: '-x', part: 'trunk' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.433, 0.86, sd * 0.76, 0.24, 0.07, B, { dir: '-x', part: tp }); K.tailLamp(-2.435, 0.86, sd * 0.76, 0.2, 0.05, { host: tp }); } });
        // the rear bumper: the diffuser with its turquoise fins
        K.part('bumperR', () => {
          // (the garage's kit in place of the splitter and the diffuser: mounts.aero; the fins stay with the kits that keep the diffuser's box)
          K.deli('aero', () => { K.box(2.36, 0.24, 0, 0.26, 0.04, 1.8, 0, DK, null, false, { part: 'bumperF' }); K.box(-2.38, 0.16, 0, 0.12, 0.14, 1.5, 0, DK); },
            (n) => { if ([0, 1, 2, 3, 5, 6, 10, 13].includes(n)) for (const z of [-0.45, -0.15, 0.15, 0.45]) K.box(-2.42, 0.16, z, 0.16, 0.13, 0.02, 0, TEAL); });
        }, { hinge: [[-2.3, 0.3, -0.8], [-2.3, 0.3, 0.8]] });
        K.part('hood', () => K.deli('hauba', () => {}));
        for (const id of ['prtljaznik', 'zaluzije']) K.part('trunk', () => K.deli(id, () => {}));
        for (const id of ['zmigavci', 'vlecne_kljuke', 'lovilci_blata', 'antena']) K.deli(id, () => {});   // (stock: none)
        // the camera pods for mirrors
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.72, 0.98, sd * 0.97, { col: B, w: 0.1, h: 0.06 }); });
        K.hinge('hood', [1.05, 0.96, -0.6], [1.05, 0.96, 0.6]);
        K.hinge('trunk', [-2.05, 1.02, -0.6], [-2.05, 1.02, 0.6]);
        K.hinge('doorL', [1.0, 0.42, -0.95], [1.0, 0.88, -0.95]); K.hinge('doorR', [1.0, 0.42, 0.95], [1.0, 0.88, 0.95]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (the body's sub-range 'dno'). An
        //      electric car's: the flat battery pack between the axles in its frame, the sills' floor beside it, a drive unit in the open bay
        //      between each pair of wheels (the motor's belly round the inner block's own, its gear, the half shafts), the subframes' cross
        //      members and the lower arms, the aero tray to the splitter, the pan to the diffuser, the brake pipes. Visoki: the pack's ribs
        //      and valves, the cooling pipes, the high-voltage leads, the steering rack, the anti-roll bars, the toe links, the boots,
        //      the uprights, the jacks' feet, the trays' slots. Nothing under the shell's foot (from the side it looks as
        //      before), nothing over the cabin's carpet ----
        { const PAN = [0.085, 0.085, 0.095], PAN2 = [0.12, 0.12, 0.13], PK = [0.36, 0.37, 0.39], PK2 = [0.29, 0.3, 0.32], FRM = [0.5, 0.51, 0.53], STL = [0.21, 0.21, 0.225], AL = [0.5, 0.51, 0.53], AL2 = [0.38, 0.39, 0.41], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2], HV = [0.95, 0.42, 0.05];
          const hi = K.hi, XF = K.arches[0].x, XR = K.arches[1].x, WZ = 0.65, HZ = K.hw - 0.145;   // (WZ: a bay's half width between the wheel tubs; HZ: just inboard of the tyres)
          const FT = [[2.43, 0.24], [2.28, 0.25], [1.9, 0.28], [1.05, 0.29], [0.05, 0.28], [-2.05, 0.28], [-2.33, 0.29], [-2.43, 0.3]];   // (the shell's foot along the car: the body's yb)
          const ft = (x) => { for (let i = 1; i < FT.length; i++) if (x >= FT[i][0]) { const a = FT[i - 1], b = FT[i]; return b[1] + (a[1] - b[1]) * Math.min(1, (x - b[0]) / (a[0] - b[0])); } return 0.3; };
          const py = (x) => ft(x) + 0.004, fy = (x) => Math.min(0.298, ft(x) + 0.014);   // (the pack's and the trays' height, the floor's over it)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const DN = [0, -1, 0], at = (x0, x1, y0, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col, DN);
          const pan = (h, x0, x1, z0, z1, col, d) => at(x0, x1, h(x0) - (d || 0), h(x1) - (d || 0), z0, z1, col);   // (a strip at the height h (py, fy), d under it)
          const wall = (x, z0, z1, y0, y1, s, col) => fc([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col, [s, 0, 0]);
          // (an open-topped trough: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a motor's belly: the lower part of a drum across the car, up to yt, with its two ends)
          const belly = (x, y, r, z0, z1, yt, col, colE) => { const n = hi ? 7 : 5, t = Math.asin(Math.min(1, (y - yt) / r)), P2 = [];
            for (let i = 0; i <= n; i++) { const a = Math.PI + t + (Math.PI - 2 * t) * i / n; P2.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
            for (let i = 0; i < n; i++) { const [a, b] = [P2[i], P2[i + 1]]; fc([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], col, [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y, 0]); }
            if (colE) { fc(P2.map(p => [p[0], p[1], z0]), colE, [0, 0, -1]); fc(P2.map(p => [p[0], p[1], z1]), colE, [0, 0, 1]); } };
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col || STL, { n: n || (hi ? 4 : 3) }), tube = (a, b, r, col, n, r2) => K.cyl(a, b, r, col, { n, r2, capA: null, capB: null });
          const rods = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) rod(pts[i - 1], pts[i], r, col, n || 3); };
          const F0 = XF - 0.36, F1 = XF + 0.38, R1 = XR + 0.38, R0 = XR - 0.36, RY = 0.4, B0 = -1.02, B1 = 0.92, BW = 0.68, SW = 0.845;   // (the bays and their roof; the pack's ends and half width, the sills')
          K.part('body', () => {
            // the pack: its plate, its frame's rails down the sides and across the ends, its edges up to the floor
            for (const [x0, x1] of [[B0, 0.05], [0.05, B1]]) { pan(py, x0, x1, -BW, BW, PK);
              for (const s of [-1, 1]) { pan(py, x0, x1, s * BW, s * (BW + 0.05), FRM); fc([[x0, py(x0), s * (BW + 0.05)], [x1, py(x1), s * (BW + 0.05)], [x1, fy(x1), s * (BW + 0.05)], [x0, fy(x0), s * (BW + 0.05)]], AL2, [0, 0, s]);
                pan(fy, x0, x1, s * (BW + 0.05), s * SW, PAN); } }
            for (const [x0, x1, s] of [[B1, B1 + 0.04, 1], [B0 - 0.04, B0, -1]]) { const x = s > 0 ? x1 : x0; pan(py, x0, x1, -BW - 0.05, BW + 0.05, FRM); wall(x, -BW - 0.05, BW + 0.05, py(x), fy(x), s, AL2); }
            // the floor before and behind it, the sills' ends; the aero tray under the nose, the pan under the boot
            pan(fy, B1 + 0.04, F0, -WZ, WZ, PAN); pan(fy, R1, B0 - 0.04, -WZ, WZ, PAN);
            for (const s of [-1, 1]) { pan(fy, B1, XB, s * (BW + 0.05), s * SW, PAN); pan(fy, XA, B0, s * (BW + 0.05), s * SW, PAN);
              pan(fy, B1 + 0.04, XB, s * WZ, s * (BW + 0.05), PAN); pan(fy, XA, B0 - 0.04, s * WZ, s * (BW + 0.05), PAN); }
            pan(py, F1, 1.9, -WZ, WZ, PAN); pan(py, 1.9, 2.28, -0.8, 0.8, PAN); pan(py, 2.28, 2.41, -0.74, 0.74, PAN);
            pan(py, -2.05, R0, -WZ, WZ, PAN); pan(py, -2.325, -2.05, -0.8, 0.8, PAN);
            // the bays: their roofs, their ends
            for (const [x0, x1] of [[F0, F1], [R0, R1]]) { at(x0, x1, RY, RY, -WZ, WZ, PAN2); wall(x0, -WZ, WZ, 0.29, RY, 1, PAN); wall(x1, -WZ, WZ, 0.29, RY, -1, PAN); }
            // the drive units: the motor's belly, its turquoise band behind, the gear beside it
            belly(XF + 0.04, 0.43, 0.127, -0.34, 0.1, RY, AL, AL2); tub(XF - 0.13, XF + 0.19, 0.18, 0.08, 0.294, RY, 0.006, AL2, AL);
            belly(XR - 0.06, 0.44, 0.152, -0.36, 0.12, RY, AL, AL2); belly(XR - 0.06, 0.44, 0.156, -0.2, -0.14, RY, TEAL); tub(XR - 0.2, XR + 0.12, 0.21, 0.085, 0.29, RY, 0.006, AL2, AL);
            // the subframes' cross members before and behind each
            for (const x of [XF - 0.29, XF + 0.3, XR - 0.31, XR + 0.29]) tub(x - 0.028, x + 0.028, 0, 0.56, 0.293, 0.345, 0.006, STL);
            for (const s of [-1, 1]) for (const [x, y, z] of [[XF, 0.37, s > 0 ? 0.26 : -0.34], [XR, 0.38, s > 0 ? 0.295 : -0.36]]) {
              // the half shafts, the lower arms (a wishbone), the subframe's rails
              rod([x, y, z], [x, 0.35, s * HZ], 0.0255, STL, hi ? 6 : 4);
              for (const d of [-1, 1]) rod([x + d * 0.27, 0.318, s * 0.44], [x + d * 0.02, 0.303, s * HZ], 0.016, AL2);
              at(x - 0.29, x + 0.29, 0.31, 0.31, s * 0.43 - 0.022, s * 0.43 + 0.022, STL); }
            // the brake pipes: back along the left sill, across to the rear bay
            rods([[0.98, fy(0.98) - 0.004, -0.5], [0.94, fy(0.9) - 0.004, -0.77], [0.05, fy(0.05) - 0.004, -0.77], [-1.05, fy(-1) - 0.004, -0.77], [-1.1, fy(-1) - 0.004, -0.5]], 0.0045, CU);
            if (hi) {
              const o6 = (x, y, z, r, col, h) => K.cyl([x, y - h, z], [x, y, z], r, col, { n: 6, capB: null });   // (a plug standing out)
              const hx = (x, y, z, r, col) => fc([[x + r, y - 0.0015, z], [x, y - 0.0015, z + r], [x - r, y - 0.0015, z], [x, y - 0.0015, z - r]], col, DN);   // (a small flat lid)
              // the pack: the ribs pressed across it, the two joints, the breather valves, the service lid
              for (const x of [-0.86, -0.62, -0.38, -0.14, 0.22, 0.46, 0.7]) pan(py, x - 0.03, x + 0.03, -0.6, 0.6, PK2, 0.0012);
              for (const z of [-0.23, 0.23]) for (const [x0, x1] of [[B0, 0.05], [0.05, B1]]) pan(py, x0, x1, z - 0.006, z + 0.006, STL, 0.002);
              for (const [x, z] of [[-0.74, -0.42], [-0.74, 0.42], [0.58, -0.42], [0.58, 0.42]]) hx(x, py(x), z, 0.022, RUB);
              pan(py, -0.05, 0.13, -0.15, 0.15, AL, 0.0015);
              // the sills: the jacks' rubber feet on their plates, the cooling pipes down the right one
              for (const s of [-1, 1]) { for (const x of [0.78, -0.88]) { pan(fy, x - 0.07, x + 0.07, s * 0.735, s * 0.84, PAN2, 0.002); K.cyl([x, ft(x) + 0.002, s * 0.79], [x, fy(x), s * 0.79], 0.032, RUB, { n: 6, capB: null }); } }
              for (const z of [0.752, 0.768]) rods([[0.94, fy(0.94) - 0.005, z], [0.05, fy(0.05) - 0.005, z], [-1.03, fy(-1) - 0.005, z]], 0.006, z > 0.76 ? RUB : AL2);
              // the leads: orange from the pack's ends up to the two motors; the hoses beside them
              rods([[B1 + 0.05, 0.302, -0.1], [F0 + 0.03, 0.33, -0.12], [XF - 0.08, 0.36, -0.2]], 0.011, HV); rods([[B1 + 0.05, 0.302, -0.06], [F0 + 0.03, 0.33, -0.08], [XF - 0.08, 0.36, -0.14]], 0.011, HV);
              rods([[B0 - 0.05, 0.302, -0.1], [R1 - 0.03, 0.33, -0.12], [XR + 0.09, 0.36, -0.26]], 0.013, HV); rods([[B0 - 0.05, 0.302, -0.05], [R1 - 0.03, 0.33, -0.07], [XR + 0.09, 0.36, -0.1]], 0.013, HV);
              rods([[F0 + 0.02, 0.34, 0.34], [XF - 0.1, 0.35, 0.32], [XF + 0.24, 0.35, 0.33], [F1 - 0.01, 0.34, 0.3]], 0.012, RUB); rods([[R1 - 0.02, 0.35, 0.36], [XR + 0.06, 0.36, 0.33]], 0.012, RUB);
              // the gears' drain plugs
              for (const [x, y, z] of [[XF + 0.03, 0.294, 0.18], [XR - 0.04, 0.29, 0.21]]) { o6(x, y, z, 0.016, STL, 0.004); }
              // the steering rack behind the front axle, its boots and rods; the anti-roll bars with their clamps and links; the toe links behind
              tube([XF - 0.2, 0.352, -0.34], [XF - 0.2, 0.352, 0.34], 0.024, AL2, 6); tub(XF - 0.235, XF - 0.165, -0.2, 0.05, 0.322, 0.35, 0.004, AL);
              for (const [xb, y, l] of [[XF + 0.235, 0.315, XF + 0.05], [XR + 0.225, 0.315, XR + 0.05]]) { rod([xb, y, -0.52], [xb, y, 0.52], 0.012, RUB, 5);
                for (const s of [-1, 1]) { rod([xb, y, s * 0.52], [l, y + 0.012, s * 0.61], 0.011, RUB, 4); at(xb - 0.024, xb + 0.024, 0.3015, 0.3015, s * 0.36 - 0.018, s * 0.36 + 0.018, AL); } }
              for (const s of [-1, 1]) {
                tube([XF - 0.2, 0.352, s * 0.34], [XF - 0.2, 0.35, s * 0.47], 0.032, RUB, 5, 0.014); rod([XF - 0.2, 0.35, s * 0.47], [XF - 0.14, 0.34, s * HZ], 0.01, STL, 4);
                rod([XR - 0.25, 0.34, s * 0.4], [XR - 0.15, 0.335, s * HZ], 0.011, AL2, 4);
                for (const [x, y, z] of [[XF, 0.37, s > 0 ? 0.266 : -0.341], [XR, 0.38, s > 0 ? 0.301 : -0.361]]) {
                  tube([x, y, z], [x, y - 0.004, z + s * 0.09], 0.054, RUB, 5, 0.031); tube([x, 0.352, s * (HZ - 0.09)], [x, 0.35, s * (HZ - 0.02)], 0.03, RUB, 5, 0.048);   // the shafts' boots
                  tub(x - 0.06, x + 0.06, s * (HZ - 0.01), 0.012, 0.297, 0.375, 0.002, AL2); }   // the uprights
                // the trays' slots, the pan's ribs to the diffuser
                for (let i = 0; i < 4; i++) pan(py, 1.94 + i * 0.055, 1.965 + i * 0.055, s * 0.42, s * 0.62, RUB, 0.0015);   // (the radiator's outlets)
                for (const z of [0.15, 0.45]) pan(py, -2.31, -2.06, s * z - 0.012, s * z + 0.012, PAN2, 0.0015); }
              pan(py, 1.93, 2.2, -0.16, 0.16, PAN2, 0.0015); pan(py, -2.03, -1.89, -0.24, 0.24, PAN2, 0.0015); }
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin, a block of its own (nothing
        //      of the shell, the crash or the mounts in it); the front motor in the bay. No interior mirror, nothing hung from the roof
        //      and no seat higher than the old seats' backs (1.10 front, 1.0 rear): the roof's room to cave in (crash.test.mjs) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.13, 0.13, 0.14], PL2 = [0.2, 0.2, 0.21], PL3 = [0.3, 0.3, 0.32], MET = [0.58, 0.59, 0.62];
          const SEAT = [0.56, 0.55, 0.53], SEATT = [0.36, 0.37, 0.39], SEAT2 = [0.17, 0.17, 0.18], CARP = [0.1, 0.1, 0.11], BLK = [0.04, 0.04, 0.045], SCR = [0.05, 0.09, 0.13], WH = [0.9, 0.93, 0.95];
          const BK = [-1, 0, 0], UP = [0, 1, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.4;   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          // a flat polygon facing out (its winding turned to the side out points to); a quad facing back at x: y0..y1, z0..z1
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const back = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);
          // the carpet over the floor (between the arches), the bulkhead under the dashboard, a mat in each front footwell
          K.face([[-1.1, 0.3, 0.84], [0.98, 0.3, 0.84], [0.98, 0.3, -0.84], [-1.1, 0.3, -0.84]], CARP, IN);
          back(0.98, 0.3, 0.68, -0.84, 0.84, CARP);
          for (const sd of [-1, 1]) face([[0.25, 0.303, sd * 0.2], [0.9, 0.303, sd * 0.2], [0.9, 0.303, sd * 0.72], [0.25, 0.303, sd * 0.72]], PL2, UP, IN);
          // the dashboard: one low skin across, its face falling to the knees; the vent's slit and the turquoise light line along it
          const prof = (z) => [[1.02, 0.9], [0.7, 0.895], [0.6, 0.87], [0.57, 0.8], [0.6, 0.68], [0.78, 0.62], [1.0, 0.66]].map(([x, y]) => [x, y, z]);
          K.skin([-0.9, -0.3, 0.3, 0.9].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          face([[0.584, 0.85, -0.86], [0.584, 0.85, 0.86], [0.575, 0.828, 0.86], [0.575, 0.828, -0.86]], BLK, BK, IN);
          face([[0.567, 0.806, -0.88], [0.567, 0.806, 0.88], [0.567, 0.797, 0.88], [0.567, 0.797, -0.88]], TEAL, BK, IN);
          // the driver's display behind the wheel: two round dials on it (their lit rims, the scales' ticks, the needles), the speed's
          // figure as a lit block between them, the battery's bar under it
          K.box(0.625, 0.875, DZ, 0.06, 0.1, 0.36, 0, PL, PL, true, IN);
          back(0.593, 0.885, 0.967, DZ - 0.17, DZ + 0.17, SCR);
          for (const dz of [-0.105, 0.105]) { const z = DZ + dz, r = 0.031, y = 0.926;
            K.discX(0.5915, y, z, r + 0.005, 10, dz < 0 ? TEAL : WH, -1, IN); K.discX(0.59, y, z, r, 10, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.589, y + sn * r * 0.68, z + c * r * 0.68 - sn * 0.0025], [0.589, y + sn * r * 0.68, z + c * r * 0.68 + sn * 0.0025], [0.589, y + sn * r * 0.94 + c * 0.0025, z + c * r * 0.94], [0.589, y + sn * r * 0.94 - c * 0.0025, z + c * r * 0.94]], WH, BK, IN); }
            face([[0.5885, y - 0.003, z - 0.0025], [0.5885, y + 0.003, z + 0.0025], [0.5885, y + 0.022, z + (dz < 0 ? 0.016 : -0.012)]], dz < 0 ? WH : [0.95, 0.5, 0.12], BK, IN); }
          back(0.59, 0.925, 0.95, DZ - 0.022, DZ + 0.022, WH);
          back(0.59, 0.9, 0.908, DZ - 0.045, DZ + 0.045, [0.16, 0.2, 0.24]); back(0.589, 0.9, 0.908, DZ - 0.045, DZ + 0.02, [0.25, 0.8, 0.45]);
          // the wide screen in the middle, standing off the dashboard: the map with its route, three tiles, the row of keys along its foot
          K.box(0.555, 0.775, 0.02, 0.022, 0.215, 0.42, 0, BLK, BLK, false, IN);
          back(0.5425, 0.79, 0.975, -0.175, 0.215, SCR);
          back(0.5415, 0.828, 0.965, -0.165, 0.07, [0.1, 0.3, 0.33]);
          face([[0.5405, 0.84, -0.14], [0.5405, 0.846, -0.146], [0.5405, 0.953, 0.04], [0.5405, 0.947, 0.046]], WH, BK, IN);
          face([[0.54, 0.943, 0.033], [0.54, 0.957, 0.033], [0.54, 0.95, 0.053]], [0.95, 0.5, 0.12], BK, IN);
          for (let i = 0; i < 3; i++) back(0.5415, 0.828 + i * 0.047, 0.866 + i * 0.047, 0.085, 0.205, [[0.2, 0.42, 0.72], [0.85, 0.55, 0.15], [0.26, 0.66, 0.4]][i]);
          for (let i = 0; i < 6; i++) back(0.5415, 0.798, 0.816, -0.16 + i * 0.066, -0.125 + i * 0.066, i === 2 ? TEAL : PL3);
          for (const sd of [-1, 1]) { K.discX(0.5725, 0.76, sd * 0.78, 0.04, 8, PL3, -1, IN); K.discX(0.571, 0.76, sd * 0.78, 0.03, 8, BLK, -1, IN); }   // (the round vents at the ends)
          face([[0.585, 0.7, 0.3], [0.585, 0.7, 0.72], [0.572, 0.79, 0.72], [0.572, 0.79, 0.3]], PL2, BK, IN);   // (the glovebox's lid, its catch)
          face([[0.5735, 0.775, 0.47], [0.5735, 0.775, 0.55], [0.5725, 0.783, 0.55], [0.5725, 0.783, 0.47]], MET, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub with its pad,
          // the keys on the two side spokes, the stalks, the column
          { const C = [0.36, 0.9, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, a < 0 ? MET : PL2, inn());
            for (const a of [0, Math.PI]) K.bar(at(a, 0.075, -0.004), at(a, 0.115, -0.004), 0.013, a ? TEAL : PL3, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capA: PL2 }));
            for (const sd of [-1, 1]) K.bar(at(0, 0, 0.06), at(sd > 0 ? 0 : Math.PI, 0.2, 0.05), 0.008, PL3, inn({ n: 3 }));
            K.cyl(at(0, 0, 0.02), [0.6, 0.74, DZ], 0.03, PL, inn({ n: 6, capA: null, capB: null })); }
          // the front seats: light upholstery, dark bolsters, the head rest one with the back, a turquoise line down the back; the belts
          // across, their buckles by the console
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.2;
            K.box(x0, 0.31, z, 0.5, 0.13, 0.44, 0, SEAT2, SEATT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.41, z + s2 * 0.225, 0.46, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.27, 0.47, z - 0.2], [x0 - 0.27, 0.47, z + 0.2], [x0 - 0.41, 0.98, z + 0.17], [x0 - 0.41, 0.98, z - 0.17]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.24, 0.5, z + s2 * 0.22], [x0 - 0.32, 0.52, z + s2 * 0.22], [x0 - 0.43, 0.94, z + s2 * 0.2], [x0 - 0.35, 0.94, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.395, 0.95, z - 0.13], [x0 - 0.395, 0.95, z + 0.13], [x0 - 0.43, 1.085, z + 0.1], [x0 - 0.43, 1.085, z - 0.1]], 0.08, SEAT2, IN);
            face([[x0 - 0.228, 0.5, z - 0.02], [x0 - 0.228, 0.5, z + 0.02], [x0 - 0.354, 0.96, z + 0.02], [x0 - 0.354, 0.96, z - 0.02]], TEAL, [1, 0.3, 0], IN);
            K.bar([x0 - 0.36, 1.02, z + sd * 0.19], [x0 + 0.06, 0.5, z - sd * 0.15], 0.012, [0.34, 0.34, 0.36], inn({ n: 3 }));
            K.box(x0 - 0.1, 0.42, z - sd * 0.255, 0.03, 0.07, 0.02, 0, PL2, [0.75, 0.12, 0.1], true, IN); }
          // the rear bench (its cushion, its back with the arm rest folded up in the middle, two head rests), the shelf under the rear glass
          K.box(-1.12, 0.31, 0, 0.5, 0.13, 1.36, 0, SEAT2, SEATT, true, IN);
          K.plate([[-1.35, 0.46, -0.68], [-1.35, 0.46, 0.68], [-1.48, 0.95, 0.66], [-1.48, 0.95, -0.66]], 0.09, SEAT, IN);
          face([[-1.316, 0.5, -0.11], [-1.316, 0.5, 0.11], [-1.411, 0.86, 0.11], [-1.411, 0.86, -0.11]], SEAT2, [1, 0.3, 0], IN);
          for (const sd of [-1, 1]) K.plate([[-1.465, 0.9, sd * 0.38 - 0.1], [-1.465, 0.9, sd * 0.38 + 0.1], [-1.49, 0.995, sd * 0.38 + 0.09], [-1.49, 0.995, sd * 0.38 - 0.09]], 0.06, SEAT2, IN);
          K.face([[-1.52, 0.95, 0.7], [-1.52, 0.95, -0.7], [-2.0, 0.965, -0.66], [-2.0, 0.965, 0.66]], PL, IN);
          // the console between the seats: the drive selector (its plate, the short lever, the knob), the two cup holders, the phone's
          // tray, the arm rest's lid; its bridge up to the dashboard
          K.box(0.1, 0.3, 0, 1.1, 0.17, 0.22, 0, PL2, PL, true, IN);
          K.plate([[0.63, 0.46, -0.1], [0.63, 0.46, 0.1], [0.61, 0.72, 0.09], [0.61, 0.72, -0.09]], 0.05, PL2, IN);
          K.box(-0.26, 0.47, 0, 0.36, 0.05, 0.2, 0, SEAT2, SEATT, true, IN);
          face([[0.26, 0.472, -0.05], [0.4, 0.472, -0.05], [0.4, 0.472, 0.05], [0.26, 0.472, 0.05]], BLK, UP, IN);
          K.cyl([0.34, 0.47, 0], [0.34, 0.485, 0], 0.03, MET, inn({ n: 6, capA: null }));
          K.bar([0.34, 0.48, 0], [0.32, 0.56, 0], 0.01, MET, inn());
          K.box(0.317, 0.55, 0, 0.05, 0.035, 0.045, 0, PL, TEAL, true, IN);
          for (const dz of [-0.048, 0.048]) K.cyl([0.12, 0.462, dz], [0.12, 0.476, dz], 0.036, PL3, inn({ n: 8, capA: null, capB: BLK }));
          face([[0.46, 0.472, -0.07], [0.6, 0.472, -0.07], [0.6, 0.472, 0.07], [0.46, 0.472, 0.07]], [0.07, 0.07, 0.075], UP, IN);
          face([[0.49, 0.4725, -0.04], [0.57, 0.4725, -0.04], [0.57, 0.4725, 0.04], [0.49, 0.4725, 0.04]], PL3, UP, IN);
          // the pedals: the accelerator, the wide brake, the foot rest by the door
          for (const [dz, w, y0, y1] of [[0.13, 0.05, 0.33, 0.47], [-0.01, 0.11, 0.4, 0.47], [-0.31, 0.09, 0.32, 0.5]])
            face([[0.88, y0, DZ + dz - w / 2], [0.88, y0, DZ + dz + w / 2], [0.88 + (y1 - y0) * 0.35, y1, DZ + dz + w / 2], [0.88 + (y1 - y0) * 0.35, y1, DZ + dz - w / 2]], dz < -0.2 ? PL3 : MET, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a light insert, the light line under it, the arm rest with the window's
          // keys, the pull, the speaker, the pocket
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.91, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', rc = (x, y, dz, w, h, col) => K.rect(x, y, z - sd * dz, w, h, col, Object.assign({ dir }, oo));
            rc(0.25, 0.62, 0, 1.4, 0.46, PL);
            rc(0.2, 0.74, 0.002, 1.1, 0.13, SEAT);
            rc(0.2, 0.668, 0.002, 1.1, 0.008, TEAL);
            K.box(0.15, 0.58, z - sd * 0.035, 0.7, 0.05, 0.07, 0, PL2, PL2, true, oo);
            for (let i = 0; i < 2; i++) K.rect(0.36 + i * 0.05, 0.6305, z - sd * 0.04, 0.03, 0.03, PL3, Object.assign({ dir: 'y' }, oo));
            rc(0.6, 0.77, 0.003, 0.1, 0.028, MET);
            rc(0.7, 0.47, 0.003, 0.16, 0.13, BLK);
            rc(0.05, 0.45, 0.003, 0.7, 0.07, PL2);
            K.bar([-0.2, 0.7, z - sd * 0.004], [-0.14, 0.64, z - sd * 0.05], 0.009, PL3, { n: 3, inner: true, host }); } }
        // ---- the motor bays (this car's own drive: no engine but a motor on each axle; seen once the bonnet, the boot lid or a bumper is
        //      off), what the cabin leaves of the inner block's limit: 146 triangles, Visoki 482; only the faces one can see. In front: the
        //      drive unit with its inverter, the on-board charger beside it, the orange high-voltage cable back through the bulkhead to the
        //      battery in the floor, the 12 V battery, the brakes' reservoir, the radiator with its two fans, the bottles, the strut
        //      towers, the crash bar; at the rear the second drive unit. Visoki: the motors themselves, the booster, the
        //      compressor, the pump, the hoses, the rails, the fans' blades ----
        { const o = { inner: true, part: 'body' }, hi = K.hi, AL = [0.66, 0.67, 0.7], AL2 = [0.5, 0.51, 0.54], AL3 = [0.36, 0.37, 0.4], HV = [0.95, 0.42, 0.05], HO = [0.09, 0.09, 0.1], CS = [0.14, 0.14, 0.15], CS2 = [0.22, 0.22, 0.24], ST = [0.26, 0.27, 0.29];
          const PS = K.shade(P, 0.55), PS2 = K.shade(P, 0.7), YL = [0.95, 0.78, 0.12], TK = [0.86, 0.87, 0.83];
          const rc = (x, y, z, w, h, col, dir) => K.rect(x, y, z, w, h, col, Object.assign({ dir }, o));
          // a box of the faces named only (t top, f front, b back, r right, l left; y its foot): the hidden ones are not drawn
          const bf = (s, x, y, z, l, h, w, col, top) => { for (const c of s) { if (c === 't') rc(x, y + h, z, l, w, top || col, 'y'); else if (c === 'f') rc(x + l / 2, y + h / 2, z, w, h, col, 'x');
            else if (c === 'b') rc(x - l / 2, y + h / 2, z, w, h, col, '-x'); else rc(x, y + h / 2, z + (c === 'r' ? w / 2 : -w / 2), l, h, col, c === 'r' ? 'z' : '-z'); } };
          const tb = (pts, r, col, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, Object.assign({ n: n || 3 }, o)); };   // (a cable or a hose through its points)
          const cy = (a, b, r, col, ca, cb, n) => K.cyl(a, b, r, col, Object.assign({ n: n || 8, capA: ca || null, capB: cb || null }, o));
          // the bay's shell: the bulkhead, the tray under it, the strut towers, the beam over the radiator, the crash bar behind the bumper
          rc(1.035, 0.59, 0, 1.3, 0.56, PS, 'x');
          rc(1.62, 0.292, 0, 1.12, 1.28, CS, 'y');
          for (const sd of [-1, 1]) { const q = sd < 0 ? 'r' : 'l';
            bf('tf' + q + (hi ? 'b' : ''), 1.42, 0.52, sd * 0.585, 0.17, 0.22, 0.13, PS, PS2);
            if (hi) { rc(1.42, 0.7415, sd * 0.585, 0.09, 0.08, AL3, 'y'); bf('t' + q, 1.67, 0.43, sd * 0.6, 1.26, 0.09, 0.08, PS, PS2); } }   // (the towers' tops, the rails)
          bf(hi ? 'tfb' : 'tf', 2.24, 0.62, 0, 0.06, 0.04, 1.46, PS, PS2);
          bf('tf', 2.32, 0.42, 0, 0.05, 0.1, 1.36, AL2, AL);
          // the front drive unit: one casing down to the tray with its turquoise band, the fins on its top, the phase box; Visoki: the
          // inverter on the motor lying across, the reduction gear, the half shafts, the phase box's warning triangle
          if (!hi) { bf('tfbrl', 1.46, 0.3, 0.02, 0.38, 0.39, 0.42, AL2, AL); rc(1.46, 0.692, 0.2, 0.38, 0.05, TEAL, 'y'); }
          else {
            cy([1.46, 0.43, -0.34], [1.46, 0.43, 0.1], 0.125, AL2, CS2, null); cy([1.46, 0.43, -0.2], [1.46, 0.43, -0.15], 0.129, TEAL);
            bf('tfbr', 1.45, 0.305, 0.18, 0.3, 0.23, 0.16, AL, AL2);
            for (const sd of [-1, 1]) tb([[1.42, 0.37, sd > 0 ? 0.26 : -0.34], [1.42, 0.35, sd * 0.655]], 0.022, ST);
            bf('tfbrl', 1.46, 0.56, 0.02, 0.38, 0.13, 0.42, AL2, AL); K.face([[1.7315, 0.56, 0.0], [1.7315, 0.56, -0.07], [1.7315, 0.62, -0.035]], YL, o); }
          for (let i = 0; i < 5; i++) rc(1.46, 0.692, -0.12 + i * 0.07, 0.3, 0.022, AL2, 'y'); bf('tfrl', 1.69, 0.5, 0.02, 0.08, 0.15, 0.3, CS, CS2);
          // the on-board charger on the left, the high-voltage cables: from the inverter back through the bulkhead (Visoki: a pair, the
          // charger's, the one between them, the one forward to the compressor)
          bf('tfbl', 1.38, 0.57, -0.37, 0.4, 0.11, 0.24, CS2, AL3);
          for (const z of hi ? [0.1, 0.17] : [0.13]) tb([[1.28, 0.62, z], [1.15, 0.6, z], [1.04, 0.44, z]], 0.017, HV);
          if (hi) { rc(1.38, 0.6825, -0.37, 0.26, 0.13, CS, 'y'); for (let i = 0; i < 3; i++) rc(1.38, 0.684, -0.41 + i * 0.04, 0.22, 0.012, AL2, 'y');
            tb([[1.19, 0.62, -0.34], [1.04, 0.5, -0.3]], 0.015, HV); tb([[1.52, 0.62, -0.26], [1.52, 0.62, -0.18]], 0.017, HV);
            tb([[1.72, 0.55, 0.16], [1.82, 0.52, 0.24], [1.86, 0.45, 0.3]], 0.014, HV); }
          // the 12 V battery (the garage's in its place, should the car get one; Visoki: its tray), the brakes' reservoir
          // on the bulkhead (Visoki: on the master cylinder of the electric booster)
          K.deli('akumulator', () => { bf('tfbrl', 1.2, 0.525, 0.44, 0.2, 0.17, 0.14, HO, CS2);
            rc(1.13, 0.6965, 0.44, 0.035, 0.035, [0.7, 0.1, 0.08], 'y'); rc(1.27, 0.6965, 0.44, 0.035, 0.035, AL, 'y'); });
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (stock: none)
          bf(hi ? 'tfrl' : '', 1.2, 0.5, 0.44, 0.24, 0.025, 0.18, ST);
          bf('tfrl', hi ? 1.18 : 1.08, 0.78, -0.4, 0.09, 0.055, 0.07, [0.9, 0.84, 0.5], HO);
          if (hi) { cy([1.04, 0.76, -0.4], [1.14, 0.76, -0.4], 0.075, CS, null, CS2, 7); bf('tfrl', 1.18, 0.73, -0.4, 0.09, 0.05, 0.05, AL2); }
          // the cooling: the radiator's core, its two fans (Visoki: round, with blades, the pump, the hose to the inverter, the climate's
          // compressor); the coolant's and the washer's bottles
          bf('tfb', 2.2, 0.31, 0, 0.05, 0.31, 1.16, AL3, AL2);
          for (const sd of [-1, 1]) { if (!hi) { rc(2.17, 0.465, sd * 0.26, 0.24, 0.24, HO, '-x'); continue; }
            K.discX(2.165, 0.465, sd * 0.26, 0.13, 10, HO, -1, o); K.discX(2.16, 0.465, sd * 0.26, 0.045, 6, CS2, -1, o);
            for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, y = 0.465, z = sd * 0.26; K.face([[2.163, y + Math.sin(a) * 0.04, z + Math.cos(a) * 0.04], [2.163, y + Math.sin(a) * 0.125, z + Math.cos(a) * 0.125], [2.163, y + Math.sin(a + 0.45) * 0.125, z + Math.cos(a + 0.45) * 0.125]], AL3, o); } }
          if (hi) { bf('tfbr', 1.97, 0.32, -0.3, 0.12, 0.1, 0.1, AL2, AL3); cy([1.88, 0.4, 0.22], [1.88, 0.4, 0.44], 0.065, AL, null, CS2, 6);
            tb([[2.17, 0.58, -0.48], [2.02, 0.64, -0.42], [1.75, 0.655, -0.2], [1.64, 0.63, -0.14]], 0.021, HO, 4); }
          for (const [sd, y, h, c, t, cap] of [[-1, 0.5, 0.16, TK, [0.74, 0.76, 0.72], HO], [1, 0.46, 0.19, [0.8, 0.85, 0.9], [0.7, 0.75, 0.8], [0.12, 0.3, 0.72]]]) {
            bf('tfb' + (sd < 0 ? 'r' : 'l'), 1.98, y, sd * 0.57, 0.17, h, 0.14, c, t);
            if (hi) cy([1.98, y + h, sd * 0.57], [1.98, y + h + 0.025, sd * 0.57], 0.03, cap, null, cap, 5); }
          // the rear drive unit under the boot (Visoki: the bigger motor, its gear, its inverter), its cable forward, the fins
          if (!hi) { bf('tbrl', -1.6, 0.3, 0, 0.36, 0.42, 0.46, AL2, AL); rc(-1.6, 0.722, 0.19, 0.36, 0.05, TEAL, 'y'); tb([[-1.44, 0.64, -0.2], [-1.2, 0.36, -0.3]], 0.02, HV); }
          else {
            cy([-1.56, 0.44, -0.36], [-1.56, 0.44, 0.12], 0.15, AL2, CS2, null); cy([-1.56, 0.44, -0.2], [-1.56, 0.44, -0.14], 0.154, TEAL);
            bf('tfbr', -1.54, 0.3, 0.21, 0.34, 0.27, 0.18, AL, AL2);
            bf('tfbrl', -1.66, 0.6, 0, 0.32, 0.12, 0.46, AL2, AL);
            tb([[-1.62, 0.66, -0.21], [-1.62, 0.64, -0.4], [-1.38, 0.34, -0.42], [-1.2, 0.34, -0.3]], 0.02, HV); }
          for (let i = 0; i < 4; i++) rc(hi ? -1.66 : -1.6, 0.722, -0.12 + i * 0.08, 0.26, 0.024, AL2, 'y'); }
      },
    },
  });
})();
