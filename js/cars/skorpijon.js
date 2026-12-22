/* Vehicle 'skorpijon' — ŠKORPIJON H: a 2010s hybrid hypercar. Signature features: 1) a low teardrop canopy over the cabin, 2) exhausts
   exiting at the top of the engine cover, 3) a long tail with an active rear wing, 4) deep side intakes behind the doors, 5) a front
   splitter and big front air ducts. L 4.70 W 1.98 H 1.12, wheelbase 2.73, overhangs F 0.92 R 1.05 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the slim stock lamp in the bonnet's leading edge: its outline (u out from the car's middle, v up;
  // metres round z 0.62, y 0.53): every option takes it
  const SLIT = [[-0.14, -0.025], [0.14, -0.025], [0.14, 0.025], [-0.14, 0.025]];
  VEHICLE_DEFS.push({
    id: 'skorpijon', name: 'ŠKORPIJON H', cat: 'super', ord: 2, drive: 'AWD',
    desc: 'Hibridni hiperšportnik: izpuha na vrhu, nizka kabina, krila ga držijo ob cesti.',
    phys: { mass: 1550, a: 1.43, b: 1.3, kI: 1.3, kw: 680, redline: 9000, idle: 1000, gears: [3.3, 2.5, 2, 1.66, 1.42, 1.24, 1.1], final: 3.19, rw: 0.34, cDrag: 0.33, len: 4.7, wid: 1.98, steerMax: 0.58,
      tracK: 1.25, brakeK: 1.15, spinK: 0.2, aero: 0.00004, loose: 0.8, aiGap: 7.5, aiPass: 4 },   // (aiGap / aiPass: its AI follows further back and passes wider: fewer pile-ups on the Nordschleife, tests/fleet.test.js 8b)
    arc: { amax: 1.88, kv: 2.2, rmin: 4.8 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.03, out: 0.95, turn: 1.1, w: 0.98 },   // (the AWD layer: steady, straightens quickly; its own turn, w)
    stats: { power: 10, grip: 10, weight: 4, drift: 4 },
    price: 150000, pk: 'unl', field: ['skorpijon'],
    snd: { kind: 'hybrid', hz: 1, loud: 1.1 },
    expect: { t100: [2.07, 2.43], vmax: [302, 321], latG: [2.48, 2.58], d100: [20.2, 22.3] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail light', tailR: 'right tail light' },
    parts: { set: 'race', ht: 1.12, y0: 0.14,
      // (as KOLIBRI's: the slim lamps in the bonnet's leading edge parts of their own, mounted on the front lid (they go with it); a hit on
      // their corner knocks one out. Each half of the light bar across the tail likewise, with its half of the black strip)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.07, lx: 0.94, lz: -0.63, f: 0.4, on: 'hood' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.07, lx: 0.94, lz: 0.63, f: 0.4, on: 'hood' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.4, h: 0.05, lx: -1.0, lz: -0.39, f: 0.69 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.4, h: 0.05, lx: -1.0, lz: 0.39, f: 0.69 },
      },
      over: { hood: { lx: 0.72 }, trunk: { y: 0.9 }, quarterL: { h: 0.14 }, quarterR: { h: 0.14 }, doorL: { h: 0.15 }, doorR: { h: 0.15 } } },   // (where the look has them: the front lid from the cowl to the nose's step, the engine cover on top; the quarters with the haunches' shoulders and the doors with the canopy's side glass lie as thick as they are)
    // where the garage's parts go (js/deli.js, look units): the wing on the tail's deck, in the wing's part (in place of the active wing on
    // its struts); the head lamps in the place of the slim stock lamps in the bonnet's leading edge (every option in their outline, SLIT),
    // in the lamps' parts; the rims
    mounts: {
      krilo: { x: -2.2, w: 0.78, part: 'wing' },
      zarometi: { x: 2.199, y0: 0.53, lean: 0.18, zc: 0.62, yc: 0.53, s: 0.3, hosts: ['headL', 'headR'], shape: SLIT, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit round the nose's face and the tail (in place of the splitter and the diffuser; the
      // skirts between the arches); the front lid's top from the cowl to the ducts before its leading edge; the grille in the nose's middle
      // duct; the indicators in the bonnet's leading edge inside the lamps, on the front wings ahead of the arches, on the tail's face
      // under the light bar, the mirrors' noses; the rally lamps on the nose's face over the ducts, on a bar before the bonnet's edge, in
      // the middle duct, at the roof's front edge, a pod over the lower nose (stock: no indicators, no rally lamps)
      aero: { xf: 2.353, xr: -2.355, w: 0.72, yf: 0.2, yr: 0.36, sill: [-0.86, 0.98], ws: 0.875, ys: 0.15, lipF: [2.14, 0.146, 0.48, 0.054, 1.64],
        lipR: [-2.27, 0.31, 0.16, 0.05, 1.5], exh: [0.3, 0.035], archIn: 0 },
      hauba: { x0: 1.0, x1: 1.84, w: 0.36, rel: true, cells: 3 },
      maska: { x: 2.353, y0: 0.272, lean: 0, yc: 0.272, w: 0.4, h: 0.11, part: 'bumperF' },
      zmigavci: { front: { x: 2.19, y: 0.5, z: 0.36, w: 0.08, h: 0.04, part: 'hood' }, side: { x: 2.05, y: 0.45, z: 0.912, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.352, y: 0.56, z: 0.76, part: 'bumperR' }, mirror: { x: 0.6655, y: 0.8, z: 0.96, w: 0.07, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.345, 0.3, 0.5], nose: [2.12, 0.53], intake: [2.353, 0.272, 0.4, 0.11], roof: [-0.02, 0.18], pod: [2.27, 0.425, 0.62, 0.6], foot: 0.42, roofFeet: 0.18,
        part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of each half of the light bar; the exhaust's tips at the tail's foot under the mesh
      // (in place of the top-exit pipes); no lid: the engine cover with its louvres and the top exits; the tow points on the faces (in front
      // on the nose's face, none behind rally lamps before it; behind under the mesh); the mudflaps behind the wheels, the sills' guards
      zadnje_luci: { x: -2.332, zc: 0.4, yc: 0.745, w: 0.56, h: 0.1, hosts: ['tailL', 'tailR'] },
      auspuh: { x: -2.36, y: 0.395, z: 0.3, r: 0.035, len: 0.2, valve: true, part: 'bumperR', pipe: 0.23, pipeX: -1.2 },
      vlecne_kljuke: { f: [2.353, 0.3, -0.5], r: [-2.355, 0.45, -0.76], behindLamps: true },
      lovilci_blata: { x: [1.0, -1.72], z: [0.62, 0.88], y: [0.32, 0.07], sill: [-0.82, 0.94, 0.15, 0.875], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) the sunroof and the scoop on the carbon roof (between the rear glass's top and the windscreen's), the aerials on
      // it (the rod by its right edge, the fin at its rear middle, the stub and the whip at its front), the louvres on the rear glass
      streha: { x0: -0.52, x1: 0.04, xf: -0.05, xr: -0.35, back: -0.55, wr: 0.22, part: 'body' },
      stresna_zajemalka: { x: 0.05, z: 0, back: -0.52, wr: 0.2, part: 'body' },
      antena: { x: -0.4, z: 0.2, fin: [-0.42, 0], front: [0.05, 0.2], whip: -0.3, part: 'body' },
      zaluzije: { x0: -0.85, y0: 1.0117, x1: -0.62, y1: 1.049, w: 0.18, part: 'body' },

      // (js/deli/bok.js) the mirrors (the stock ones on stalks), the doors (dihedral: inside their shut lines over the carbon scoop to the
      // belt; a handle; the glass in the canopy's side), the brakes, the wheel nuts (centre lock: one)
      ogledala: { x: 0.62, y: 0.8, z: 0.96, w: 0.09, h: 0.065, d: 0.15, z0: 0.8 },
      vrata: { x: [-0.4, 0.93], y: [0.31, 0.7], handle: [-0.3, 0.68, 0.893, 0.12, 0.024], win: [[-0.4, 0.07], [0.08, 0.07], [0.08, 0.93], [-0.4, 0.93]],
        netIn: -0.009, lexOut: 0.008 },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2, lock: true },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the roof and the front lid (not over the glass, nor the engine cover's louvres); the
      // decals on the doors over the carbon scoop, on the front lid, on the roof; the sun strip across the windscreen's top; the calipers;
      // the fuel cap on the right rear quarter (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.06, 0.19], x: [[-0.53, 0.08], [1.0, 1.84]] },
      nalepke: { side: [[-0.2, 0.6]], y: [0.62, 0.71], hood: { x: [1.0, 1.8], z: [0.05, 0.3] }, roof: { x: [-0.5, 0.05] } },
      soncni_pas: { x: [0.12, 0.25], lift: 0.003, w: 0.24 }, zamasek: { x: -1.6, y: 0.75, z: 0.9845, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) on the V8 behind the seats: the filter on its top's left front, the ECU on its right
      // rear, the turbos on its rear; the battery in the front boot by the left wheel's housing; the struts and bars at the wheels
      filter_zraka: { x: -1.5, y: 0.7, z: -0.1 }, akumulator: { x: 1.95, y: 0.42, z: -0.4 }, turbo: { x: -1.75, y: 0.55, z: 0.36, twin: [-0.06, 0.03] },
      cip: { x: -1.6, y: 0.8, z: 0.2 },
      vzmeti: { in: 0.23, top: 0.6 }, amortizerji: { in: 0.23, top: 0.6 }, stabilizatorji: { in: 0.18, floor: [0.2, 0.275] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the body and the canopy in one: the fenders' crests over the front
    // wheels with the bonnet's valley between them, the canopy (windscreen, side glass, the carbon roof, the rear glass) narrowing back to
    // the engine cover's spine between the haunches, the body pinched behind the doors (the side intakes' black mouths face forward); the
    // standard regions (race) cut it into the parts: the front lid (hood), the engine cover (trunk), the doors with their glass, the fenders,
    // the quarters with the haunches, the nose and the tail (bumpers). On top: the nose's ducts and lamps, the splitter, the top-exit
    // exhausts, the active wing on its struts (wing), the light bar, the diffuser. Livery: the paint, carbon below and on the roof, a pin line
    look: { hi: true, budget: { inner: 2050 }, budgetHi: { inner: 2450 },   // (the inner block, drawn only once a lid opens or a part is off: the cabin as KOLIBRI's (1400 / 1750), the V8, the hybrid's parts and the front's bay; Visoki adds only to it)
      body: { len: 4.7, wid: 1.98, roofY: 1.12, wz: 0.16,
        //       x      w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.35, 0.83, 0.38, 0.76, 0.78, 0.88, 0, 'b', 0.05],      // the tail's face: the light bar, the black mesh under it
          [-2.27, 0.9, 0.32, 0.81, 0.82, 0.91, 0, 'b', 0.06],
          [-2.05, 0.955, 0.22, 0.83, 0.8, 0.91, 0.03, 'b', 0.08],      // the tail's deck: the spine fades into it
          [-1.8, 0.98, 0.16, 0.82, 0.7, 0.89, 0.06, 'b', 0.08],
          [-1.3, 0.99, 0.15, 0.8, 0.66, 0.88, 0.1, 'b', 0.08],          // the rear axle: the haunches (window band), the engine cover's spine
          [-0.85, 0.985, 0.15, 0.76, 0.62, 0.86, 0.15, 'gr', 0.08],     // the haunch's front (the intake's back wall); the rear glass's foot
          [-0.55, 0.84, 0.15, 0.73, 0.58, 0.83, 0.23, 'r', 0.08],       // the roof's rear edge; the intake's deepest point
          [-0.42, 0.89, 0.15, 0.72, 0.62, 0.83, 0.26, 'r', 0.08],       // the door's rear edge
          [-0.2, 0.895, 0.15, 0.72, 0.65, 0.84, 0.28, 'r', 0.08],        // the roof's peak
          [0.1, 0.9, 0.15, 0.72, 0.66, 0.84, 0.26, 'gf', 0.08],         // the windscreen's top
          [0.95, 0.915, 0.16, 0.72, 0.78, 0.78, 0.04, 'b', 0.08],       // the windscreen's base (the cowl: its glass's corners tilted away from the driver)
          [1.43, 0.985, 0.16, 0.76, 0.86, 0.86, -0.03, 'b', 0.08],      // the front axle: the fenders' crests, the bonnet's valley between them (shallow
          [2.0, 0.94, 0.15, 0.6, 0.84, 0.7, -0.07, 'b', 0.07],           //  over the arch: a deeper one there would face its panels down), deeper ahead
          [2.18, 0.9, 0.15, 0.53, 0.81, 0.6, -0.05, 'b', 0.06],         // the bonnet's leading edge: the lamps in its face
          [2.2, 0.895, 0.15, 0.42, 0.8, 0.48, -0.03, 'b', 0.06],
          [2.35, 0.8, 0.2, 0.36, 0.73, 0.42, -0.01, 'b', 0.05]],       // the nose's face: the ducts, the splitter under it
        eye: { x: -0.36, y: 0.92, near: 0.2, tilt: 0.06, style: 'closed' },   // (low in the canopy)
        door: [0.95, -0.42], bumpF: 0.15, bumpR: 0.3, bumpY: [0.58, 0.62],    // (the lower nose ahead of the bonnet's edge the front clip; the tail's lower half the rear one)
        engine: [-1.4, 0.8], engRear: true, crush: { x0: -0.7, x1: 0.3, z: 0.56 } },               // (the V8 behind the seats; only the canopy's roof crushes)
      wheels: { style: 'std', spokes: 10, w: 0.25, wR: 0.31, rim: [0.12, 0.12, 0.13], cap: [0.8, 0.81, 0.84], gap: 0.05 },   // (black rims, the silver centre lock)
      // the standard regions, the front clip also taking the lower nose's top (ahead of the bonnet's leading edge), the doors the canopy's
      // side glass (its edge band, behind the windscreen's top)
      regions: (std) => { const i = std.findIndex(r => r.part === 'hood');
        return std.slice(0, i).concat([{ part: 'bumperF', x: [2.2, 3], bands: ['window', 'edge', 'crown'] }], std.slice(i),
          ['L', 'R'].map(sd => ({ part: 'door' + sd, x: [-0.42, 0.1], bands: ['edge'], y: [0.78, 1.2], side: sd }))); },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CF = [0.11, 0.11, 0.115], DK = [0.2, 0.2, 0.22], TI = [0.7, 0.7, 0.72];
        // a flat convex polygon facing d (its winding put right whatever the order of the points)
        const fc = (pts, col, d, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          K.face(n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: carbon under it all round (the sills, under the nose and the tail), the arches' ledges black; the shoulders (the window
        //      band) painted, the canopy over them: the windscreen wrapping round, the side glass in the door, the carbon roof and C-pillars, the
        //      rear glass; the intakes' mouths black ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          const x = at.x;
          if (e === 0 || e === 8) return at.arch ? B : CF;
          if (e === 1 || e === 7) return x > -0.85 && x < -0.55 ? B : P;
          if (e === 2 || e === 6) return P;                                            // (the shoulders: the fenders' tops, the cabin's, the haunches')
          if (kind === 'gf' || kind === 'gr') return G;                                // (the windscreen wrapping round, the rear glass)
          if (kind === 'r') return e === 4 || x < -0.42 ? CF : G;                      // (the side glass in the door; the roof and the C-pillars carbon)
          return P;
        }, { caps: { front: { col: P, colLow: CF, cut: 0.27, low: 'bumperF', high: 'bumperF' }, rear: { col: P, colLow: B, cut: 0.62, low: 'bumperR', high: 'body' } } });
        const D = L.decal, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        // ---- the A-pillars across the wrapped glass; the intakes' lower edge and the doors' scoop into them; the doors' shut lines; the carbon
        //      skirt between the arches with a pin line over it (the stripe's colour); the vents behind the rear wheels ----
        for (const sd of [-1, 1]) D.top([[0.95, sd * 0.72], [0.1, sd * 0.23], [0.1, sd * 0.28], [0.95, sd * 0.78]], B, 0.008);   // the A-pillars
        D.side([[-0.85, 0.2], [-0.55, 0.2], [-0.55, 0.46], [-0.85, 0.34]], P, null, 0.006);   // (the intakes' mouths: their lower edge rising to the door)
        D.side([[0.9, 0.32], [-0.55, 0.46], [-0.55, 0.66], [0.9, 0.37]], CF, null, 0.005);   // the doors' carbon scoop sweeping back into the intakes
        D.side([[-0.43, 0.2], [-0.415, 0.2], [-0.415, 0.76], [-0.43, 0.76]], B, null, 0.008);
        D.side([[0.945, 0.2], [0.96, 0.2], [0.96, 0.76], [0.945, 0.76]], B, null, 0.008);
        D.side([[XA, 0.2], [XB, 0.2], [XB, 0.3], [XA, 0.3]], CF, null, 0.006);
        D.side([[XA, 0.303], [XB, 0.303], [XB, 0.316], [XA, 0.316]], S, null, 0.006);
        D.side([[-1.74, 0.46], [-2.03, 0.5], [-2.03, 0.68], [-1.79, 0.68]], B, null, 0.006);
        // ---- the nose: the splitter under it, the big ducts and the middle one in its face; the slim lamps in the bonnet's leading edge, its two ducts ----
        let chin = false;   // (the stock splitter drawn: no garage kit fitted, K.deli('aero'); so the stock diffuser too, in its place in the tail)
        K.part('bumperF', () => {
          K.deli('aero', () => { K.box(2.14, 0.13, 0, 0.48, 0.022, 1.64, 0, B); chin = true; });   // (the garage's kit in its place: mounts.aero)
          for (const sd of [-1, 1]) fc([[2.353, 0.37, sd * 0.31], [2.353, 0.385, sd * 0.72], [2.353, 0.235, sd * 0.68], [2.353, 0.22, sd * 0.31]], B, [1, 0, 0]);
          K.deli('maska', () => fc([[2.353, 0.33, -0.22], [2.353, 0.33, 0.22], [2.353, 0.215, 0.2], [2.353, 0.215, -0.2]], B, [1, 0, 0]));   // (the garage's grille in the duct: mounts.maska)
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's on the face, before the bonnet's edge, in the duct, the roof: mounts.relijske_luci)
        }, { hinge: [[2.2, 0.2, -0.8], [2.2, 0.2, 0.8]] });
        // (in the bonnet's leading edge: parts of their own on the front lid, headL, headR; the garage's in their place: K.deli, mounts.zarometi,
        // in the stock lamp's black frame: around)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.205, 0.53, sd * 0.62, 0.03, { shape: 'rect', w: 0.28, h: 0.05, ring: B, host: sd < 0 ? 'headL' : 'headR' }); },
          (n) => { if (n) for (const sd of [-1, 1]) K.box(2.193, 0.493, sd * 0.62, 0.02, 0.074, 0.304, 0, B, null, false, { host: sd < 0 ? 'headL' : 'headR' }); });
        for (const sd of [-1, 1]) D.top([[1.86, sd * 0.2], [2.1, sd * 0.24], [2.1, sd * 0.42], [1.86, sd * 0.46]], B, 0.006);
        K.deli('zmigavci', () => {});   // (stock: none; the garage's in the bonnet's edge, on the front wings, the tail's face, the mirrors)
        K.part('hood', () => K.deli('hauba', () => {}));   // (stock: none; the garage's lid top from the cowl to the ducts: mounts.hauba)
        // ---- the engine cover's louvres (on the spine, behind the exhausts) ----
        D.top([[-1.22, -0.17], [-1.22, 0.17], [-1.82, 0.17], [-1.82, -0.17]], B, 0.006);
        for (const x of [-1.32, -1.44, -1.56, -1.68]) D.top([[x, -0.17], [x, 0.17], [x - 0.04, 0.17], [x - 0.04, -0.17]], P, 0.01);
        // ---- the top-exit exhausts through the engine cover behind the cabin: two big titanium pipes standing proud of it (over the roof's
        //      line seen from the front and the rear), their carbon collars (the engine's: they stay when the cover goes) ----
        let pipes = false;   // (the stock exhausts drawn: no silencer under the tail)
        K.deli('auspuh', () => { pipes = true; for (const sd of [-1, 1]) K.part('body', () => {   // (the garage's at the tail's foot in their place: mounts.auspuh)
          K.cyl([-0.95, 0.9, sd * 0.2], [-1.05, 1.09, sd * 0.2], 0.09, TI, { n: 8, capA: null, capB: B });   // (their mouths' top edge at 1.13)
          K.cyl([-0.985, 0.966, sd * 0.2], [-1.012, 1.018, sd * 0.2], 0.12, CF, { n: 8, capA: null, capB: CF });
        }); });
        // ---- the active wing raised on its struts over the tail (never crushed, never dented) ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          K.wingPlank(-2.06, 1.03, -2.36, 1.07, 0.028, -0.8, 0.8, CF);
          for (const sd of [-1, 1]) {
            K.box(-2.2, 0.93, sd * 0.36, 0.16, 0.115, 0.035, 0, B);
            K.endplate([[-2.05, 1.02], [-2.37, 1.055], [-2.38, 1.1], [-2.08, 1.07]], sd * 0.815, 0.012, CF);
          }
        }), { noCrush: true, noDent: true });
        // ---- the tail: the light bar right across (the lit lenses are the tail mesh; each half with its half of the black strip a part of
        //      its own: tailL, tailR), the mesh in the bumper, the diffuser with its strakes ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (the garage's in their place: mounts.zadnje_luci)
          K.rect(-2.352, 0.82, sd * 0.39, 0.78, 0.1, B, { dir: '-x', host: tp }); K.tailLamp(-2.354, 0.82, sd * 0.4, 0.76, 0.05, { host: tp }); } });
        K.grille(-2.352, 0.52, 0, 1.36, 0.18, { dir: -1, slats: 4, col: B, slatCol: CF, slatH: 0.018, part: 'bumperR' });
        K.part('bumperR', () => { if (!chin) return;   // (the diffuser a ramp under the tail, rising with it to its face; the strakes fins under the ramp; with the splitter, K.deli('aero'))
          K.plate([[-1.9, 0.15, -0.75], [-1.9, 0.15, 0.75], [-2.34, 0.36, 0.75], [-2.34, 0.36, -0.75]], 0.02, B);
          for (const z of [-0.5, -0.17, 0.17, 0.5]) K.plate([[-1.95, 0.17, z], [-2.34, 0.36, z], [-2.34, 0.22, z]], 0.03, B);
        });
        // ---- the door mirrors on their stalks ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.62, 0.8, sd * 0.96, { col: P, arm: B, w: 0.09, h: 0.065, d: 0.15, z0: sd * 0.8 }); });   // (the garage's in their place: mounts.ogledala)
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's tow points, mudflaps and sills' guards)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });   // (stock: none; the garage's on the roof and the rear glass)
        K.deli('vrata', () => {});   // (stock: no handles (dihedral doors); the garage's doors: mounts.vrata)
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek', 'soncni_pas']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, the fuel cap, the windscreen's top)
        // ---- hinges: the front lid at the cowl, the engine cover at the cabin, the doors up the A-pillar (dihedral) ----
        K.hinge('hood', [0.97, 0.78, -0.5], [0.97, 0.78, 0.5]);
        K.hinge('trunk', [-0.86, 0.98, -0.4], [-0.86, 0.98, 0.4]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.95, 0.25, sd * 0.96], [0.6, 0.95, sd * 0.7]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (the body's sub-range 'dno'). A
        //      mid-engined hybrid's flat carbon floor from the splitter's heel to the diffuser's throat. From the nose: the open bay between the
        //      front wheels (the axle's own motor with its reduction gear, the half shafts, the lower wishbones), the traction battery's tray
        //      under the cabin with the orange lead beside it, the tank's hatch behind it, the engine's guard, the bay between the rear wheels
        //      (the dry sump, the motor in the bell housing, the gearbox with its differential, the half shafts, the wishbones). The exhausts
        //      leave through the engine cover, so there is none under here. Visoki: the rack and its rods, the anti-roll bars (clear of the
        //      garage's, DELI.build's), the toe links, the boots, the uprights' feet, the brake lines, the guard's slots and drains, the coolant
        //      pipes' covers along the sills, the tray's bolts, the skid blocks, the jacks' feet, the joints and fasteners. Nothing under the
        //      shell's foot, nothing over the cabin's floor but in the two bays ----
        { const CFL = [0.085, 0.085, 0.095], CFL2 = [0.12, 0.12, 0.13], PLK = [0.33, 0.23, 0.14], STL = [0.22, 0.22, 0.235], RUB = [0.05, 0.05, 0.055], CU = [0.5, 0.3, 0.16], ORG = [0.95, 0.45, 0.08],
            AL = [0.48, 0.49, 0.51], AL2 = [0.38, 0.39, 0.41], AL3 = [0.27, 0.28, 0.3];
          const hi = K.hi, XF = K.arches[0].x, XR = K.arches[1].x, HF = K.hw - 0.25, HR = K.hw - 0.31, WZ = 0.62;   // (HF, HR: the tyres' inner faces, front and rear; WZ: the floor's half width between the wheels)
          const FL = [[1.9, 0.158], [1.66, 0.163], [1.04, 0.17], [0.1, 0.164], [-1.9, 0.158]];   // (the floor's height along the car: just over the shell's foot)
          const fy = (x) => { for (let i = 1; i < FL.length; i++) if (x >= FL[i][0]) { const [a, b] = [FL[i - 1], FL[i]]; return b[1] + (a[1] - b[1]) * Math.min(1, (x - b[0]) / (a[0] - b[0])); } return 0.158; };
          const fo = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const DN = [0, -1, 0], at = (x0, x1, y0, y1, z0, z1, col) => fo([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || CFL, DN);
          const pan = (x0, x1, z0, z1, col, d) => at(x0, x1, fy(x0) - (d || 0), fy(x1) - (d || 0), z0, z1, col);   // (a strip of the floor from x0 to x1, from z0 to z1, d under it)
          const run = (L) => { for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]]; fo([[a[0], a[1], -a[2]], [b[0], b[1], -b[2]], [b[0], b[1], b[2]], [a[0], a[1], a[2]]], CFL, DN); } };   // (right across: x, y, the half width)
          const wall = (x, y0, y1, w, s) => fo([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], CFL, [s, 0, 0]);
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fo(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fo([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a round case seen from below, up to the bay's roof: along the car or across it, from a to b, r to r2 round the axis at y; ends: its faces)
          const belly = (along, a, b, y, r, r2, top, col, n, ends) => { const e = Math.asin((top - y) / Math.max(r, r2));
            const pt = (q, rr, t) => along ? [q, y - rr * Math.sin(t), rr * Math.cos(t)] : [XF + rr * Math.cos(t), y - rr * Math.sin(t), q], T = Array.from({ length: n + 1 }, (_, i) => -e + (Math.PI + 2 * e) * i / n);
            for (let i = 0; i < n; i++) { const m = (T[i] + T[i + 1]) / 2; fo([pt(a, r, T[i]), pt(b, r2, T[i]), pt(b, r2, T[i + 1]), pt(a, r, T[i + 1])], col, along ? [0, -Math.sin(m), Math.cos(m)] : [Math.cos(m), -Math.sin(m), 0]); }
            if (ends) for (const [q, rr, s] of [[a, r, Math.sign(a - b)], [b, r2, Math.sign(b - a)]]) if (ends === 2 || q === a) fo(T.map(t => pt(q, rr, t)), col, along ? [s, 0, 0] : [0, 0, s]); };
          const blade = (a, b, w) => fo([[a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]], STL, DN);
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col || STL, { n: n || 3 }), tube = (a, b, r, col, n, r2) => K.cyl(a, b, r, col, { n, r2, capA: null, capB: null });
          const F0 = 1.18, F1 = 1.66, R0 = -1.5, R1 = -1.08, TOP = 0.43;   // (the two bays along the car, their roofs)
          K.part('body', () => {
            // the floor: the nose over the splitter, beside the front bay, the cabin, the engine, behind the rear bay; the tail over the diffuser
            run([[2.33, 0.2, 0.68], [1.9, 0.162, 0.82]]); run([[1.9, fy(1.9), 0.84], [1.82, fy(1.82), 0.84]]); pan(F1, 1.82, -WZ, WZ); pan(1.04, F0, -WZ, WZ);
            run([[1.04, fy(1.04), 0.825], [0.1, fy(0.1), 0.82], [-0.25, fy(-0.25), 0.812], [-0.55, fy(-0.55), 0.765], [-0.91, fy(-0.91), 0.8]]);
            pan(R1, -0.91, -WZ, WZ); pan(-1.69, R0, -WZ, WZ); pan(-1.9, -1.69, -0.74, 0.74); wall(-1.9, 0.158, 0.2, 0.74, -1);
            run([[-1.69, 0.164, 0.86], [-1.8, 0.172, 0.88], [-2.05, 0.234, 0.87]].concat(chin ? [[-2.27, 0.337, 0.815], [-2.33, 0.39, 0.77]] : []));   // (the garage's kit: its own diffuser and the pipes through it from here on)
            if (!pipes) at(-2.155, -1.92, 0.438, 0.438, -0.42, 0.42, AL2);   // (the garage's exhaust: the heat shield over its silencer)
            // the bays' roofs and ends
            for (const [a, b] of [[F0, F1], [R0, R1]]) { at(a, b, TOP, TOP, -WZ, WZ, CFL2); wall(a, fy(a), TOP, WZ, 1); wall(b, fy(b), TOP, WZ, -1); }
            for (const [a, b] of [[1.04, F0], [F1, 1.82], [R1, -0.91], [-1.69, R0]]) at(a, b, 0.335, 0.335, -WZ, WZ, CFL2);   // (over the floor's corners beside the wheels, at the wheel tubs' foot: seen only from below)
            // the front axle's motor across the car, its reduction gear, the orange lead to it
            belly(false, -0.205, 0.205, 0.34, 0.132, 0.132, TOP, AL2, hi ? 8 : 6, 2); tub(XF - 0.09, XF + 0.09, 0.03, 0.05, 0.185, 0.3, 0.02, AL3, AL2);
            rod([F0, 0.2, 0.34], [XF - 0.06, 0.25, 0.17], 0.013, ORG, hi ? 6 : 3);
            // the battery's tray and its ribs, the lead's cover along it, the tank's hatch, the engine's guard
            tub(-0.2, 0.8, 0, 0.3, 0.158, 0.166, 0.006, AL3, AL2); for (const x of [0.05, 0.3, 0.55]) at(x - 0.018, x + 0.018, 0.1565, 0.1565, -0.3, 0.3, AL3);
            pan(-0.68, F0, 0.335, 0.36, ORG, 0.004); pan(-0.62, -0.26, -0.26, 0.26, CFL2, 0.002);
            pan(R1, -0.68, -0.31, 0.31, AL3, 0.002); pan(R1 + 0.03, -0.71, -0.27, 0.27, AL2, 0.004);
            // the dry sump, the motor in the bell housing, the gearbox, the differential's case under it
            tub(-1.21, R1, 0, 0.125, 0.178, TOP, 0, AL3, AL2); belly(true, -1.215, -1.32, 0.36, 0.193, 0.193, TOP, ORG, hi ? 8 : 6, 2);
            belly(true, -1.32, R0, 0.36, 0.174, 0.16, TOP, AL2, hi ? 8 : 6); tub(XR - 0.13, XR - 0.03, 0, 0.09, 0.172, 0.26, 0.02, AL3, AL2);
            for (const s of [-1, 1]) {
              // the half shafts, the lower wishbones
              rod([XF, 0.34, s * 0.2], [XF, 0.34, s * HF], 0.027, STL, hi ? 6 : 4); rod([XR, 0.34, s * 0.16], [XR, 0.34, s * HR], 0.029, STL, hi ? 6 : 4);
              blade([F0 + 0.03, 0.195, s * 0.3], [XF - 0.01, 0.185, s * HF], 0.018); blade([F1 - 0.03, 0.195, s * 0.3], [XF + 0.01, 0.185, s * HF], 0.018);
              blade([R1 - 0.03, 0.195, s * 0.26], [XR + 0.01, 0.185, s * HR], 0.018); blade([R0 + 0.03, 0.195, s * 0.26], [XR - 0.01, 0.185, s * HR], 0.018); }
            if (hi) {
              // the rack behind the front axle, the anti-roll bars (front ahead of the axle, rear behind it), the bays' cross-members
              tube([1.22, 0.27, -0.3], [1.22, 0.27, 0.3], 0.027, AL2, 6);
              rod([F1 - 0.07, 0.225, -0.5], [F1 - 0.07, 0.225, 0.5], 0.012, STL, 4); rod([R0 + 0.06, 0.225, -0.5], [R0 + 0.06, 0.225, 0.5], 0.012, STL, 4);
              tub(F1 - 0.05, F1 - 0.01, 0, 0.32, 0.18, 0.21, 0.004, STL); tub(R0 + 0.008, R0 + 0.038, 0, 0.28, 0.18, 0.21, 0.004, STL);
              for (const x of [-1.38, -1.45]) belly(true, x + 0.008, x - 0.008, 0.36, 0.178, 0.178, TOP, AL3, 6);   // (the gearbox's ribs)
              for (const x of [-0.76, -0.84, -0.92, -1.0]) pan(x - 0.014, x + 0.014, -0.2, 0.2, RUB, 0.006);   // the guard's cooling slots
              for (const [x, z, y] of [[-0.8, 0.24, fy(-0.8) - 0.004], [-0.96, -0.24, fy(-0.96) - 0.004], [-0.44, 0.12, fy(-0.44) - 0.002], [-1.15, 0.06, 0.178]]) K.cyl([x, y - 0.004, z], [x, y, z], 0.014, STL, { n: 6, capB: null });   // the dry sump's two drains, the tank's, the engine's
              pan(-0.6, -0.28, 0.236, 0.244, RUB, 0.003); pan(-0.6, -0.28, -0.244, -0.236, RUB, 0.003);   // the tank hatch's seal
              for (const z of [-0.55, 0, 0.55]) pan(1.68, 1.8, z - 0.045, z + 0.045, PLK, 0.006);   // the skid blocks
              for (const x of [1.07, 1.12]) pan(x - 0.012, x + 0.012, -0.26, 0.26, RUB, 0.002);   // the front bay's outlet
              for (const [z, col] of [[-0.4, CU], [-0.42, RUB]]) { for (const [a, b] of [[0.93, F0], [R1, -0.82]]) pan(a, b, z - 0.004, z + 0.004, col, 0.003); rod([0.93, fy(0.93) - 0.002, z], [0.1, fy(0.1) - 0.002, z], 0.004, col); rod([0.1, fy(0.1) - 0.002, z], [-0.82, fy(-0.82) - 0.002, z], 0.004, col); }   // the brake line to the rear, the fuel tank's breather beside it
              for (const x of [0.9, 0.45, 0, -0.75]) pan(x - 0.008, x + 0.008, -0.43, -0.39, AL3, 0.0075);   // their clips
              for (const s of [-1, 1]) {
                tube([1.22, 0.27, s * 0.3], [1.22, 0.268, s * 0.42], 0.034, RUB, 6, 0.014); rod([1.22, 0.268, s * 0.42], [1.27, 0.255, s * HF], 0.01);   // the rack's boot, the track rod
                rod([F1 - 0.07, 0.225, s * 0.5], [XF + 0.05, 0.21, s * 0.64], 0.012, STL, 4); rod([R0 + 0.06, 0.225, s * 0.5], [XR - 0.05, 0.21, s * 0.61], 0.012, STL, 4);   // the bars' arms
                for (const x of [F1 - 0.07, R0 + 0.06]) at(x - 0.024, x + 0.024, 0.212, 0.212, s * 0.42 - 0.016, s * 0.42 + 0.016, AL2);
                rod([R1 - 0.05, 0.24, s * 0.26], [XR + 0.11, 0.24, s * HR], 0.009);   // the toe link
                for (const [x, z0, z1] of [[XF, 0.21, HF], [XR, 0.18, HR]]) { tube([x, 0.34, s * z0], [x, 0.34, s * (z0 + 0.08)], 0.05, RUB, 6, 0.03); tube([x, 0.34, s * (z1 - 0.1)], [x, 0.34, s * (z1 - 0.03)], 0.03, RUB, 6, 0.05);   // the shafts' boots
                  tub(x - 0.05, x + 0.05, s * (z1 - 0.012), 0.012, 0.178, 0.3, 0.002, AL2); }   // the uprights' feet
                rod([F0 + 0.02, 0.2, s * 0.54], [XF - 0.05, 0.27, s * HF], 0.004, CU); rod([R1 - 0.02, 0.2, s * 0.54], [XR + 0.05, 0.27, s * HR], 0.004, CU);   // the brake lines to the callipers
                tub(-0.62, 0.8, s * 0.56, 0.04, 0.158, 0.166, 0.01, CFL2);   // the coolant pipes' cover from the nose to the engine
                for (const x of [0.77, -0.17]) for (const z of [0.08, 0.27]) at(x - 0.009, x + 0.009, 0.157, 0.157, s * z - 0.009, s * z + 0.009, STL);   // the tray's bolts
                for (const x of [0.86, -0.78]) { pan(x - 0.07, x + 0.07, s * 0.62, s * 0.755, CFL2, 0.002); K.cyl([x, fy(x) - 0.007, s * 0.69], [x, fy(x), s * 0.69], 0.036, AL, { n: 6, capB: null }); }   // the jacks' feet
                for (const x of [0.6, 0.25, -0.1, -0.45]) pan(x - 0.009, x + 0.009, s * 0.72 - 0.009, s * 0.72 + 0.009, AL, 0.002);   // the floor's fasteners
                for (const x of [-1.6, 1.74]) for (const z of [0.2, 0.42]) pan(x - 0.009, x + 0.009, s * z - 0.009, s * z + 0.009, AL, 0.002);
              }
              for (const x of [0.92, -0.235, -0.655]) pan(x - 0.003, x + 0.003, -0.5, 0.5, RUB, 0.001);   // the floor panels' joints
            }
          }, { sub: 'dno', noCrush: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin, a block of its own below; the V8
        //      behind the bulkhead with the hybrid's orange cables, the front axle's electric motor and the radiators in the nose ----
        fc([[0.3, 0.56, -0.72], [0.3, 0.56, 0.72], [0.93, 0.765, 0.72], [0.93, 0.765, -0.72]], K.lining, [-0.3, 1, 0], { part: 'body' });   // the dashboard's top under the windscreen
        //   (the outer shell, one-sided, sloping to the driver; the lining's colour: matte, no clear coat's sky on it, which a dark painted
        //   face turned up this far still shows as a white glare): from the seat it closes the view under the low cowl; the glass hides it
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.46, 0.09, 0.07], SEAT2 = [0.12, 0.12, 0.13];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], ALU = [0.6, 0.61, 0.64], WH = [0.92, 0.92, 0.9], OR = [0.95, 0.45, 0.08], RED = [0.85, 0.12, 0.08];
          const BK = [-1, 0, 0], DZ = -0.37, inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          // the carpet over the tub's floor, the footwells' end wall, the tub's wide sills inside the doors, the tunnel between the seats
          K.face([[-0.64, 0.176, 0.8], [1.04, 0.176, 0.8], [1.04, 0.176, -0.8], [-0.64, 0.176, -0.8]], CARP, IN);
          fc([[1.04, 0.176, -0.58], [1.04, 0.176, 0.58], [1.04, 0.42, 0.58], [1.04, 0.42, -0.58]], PL, BK, IN);
          for (const sd of [-1, 1]) K.box(0.26, 0.174, sd * 0.745, 1.36, 0.115, 0.13, 0, PL, PL2, true, IN);
          K.box(-0.08, 0.174, 0, 1.12, 0.2, 0.24, 0, PL, PL2, true, IN);
          // the dashboard: one low skin across under the cowl's top (the outer shell's face above), its face to the knees; the binnacle
          // behind the wheel with the rev counter in its middle and a small dial each side (their rims, the scales' ticks, the needles),
          // the round vents at its ends
          const prof = (z) => [[0.9, 0.74], [0.3, 0.545], [0.27, 0.52], [0.27, 0.4], [0.44, 0.36], [0.9, 0.4]].map(([x, y]) => [x, y, z]);
          K.skin([-0.78, -0.13, 0.13, 0.78].map(prof), (k, e) => e === 1 || e === 2 ? PL2 : PL, PL, PL, IN);
          K.box(0.4, 0.55, DZ, 0.16, 0.135, 0.4, 0, PL, PL, true, IN);
          const dial = (z, r, n, turn, ndl) => { const y = 0.622;
            K.discX(0.318, y, z, r + 0.007, r > 0.04 ? 10 : 8, ALU, -1, IN); K.discX(0.316, y, z, r, r > 0.04 ? 10 : 8, BLK, -1, IN);
            for (let i = 0; i < n; i++) { const a = Math.PI * (1.25 - i * 1.5 / (n - 1)), c = Math.cos(a), sn = Math.sin(a);
              fc([[0.3145, y + sn * r * 0.7, z + c * r * 0.7 - sn * 0.003], [0.3145, y + sn * r * 0.7, z + c * r * 0.7 + sn * 0.003], [0.3145, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.3145, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]],
                i === n - 1 && n > 4 ? RED : WH, BK, IN); }
            const a = Math.PI * (1.25 - turn * 1.5), c = Math.cos(a), sn = Math.sin(a);
            fc([[0.314, y - c * 0.004, z + sn * 0.004], [0.314, y + c * 0.004, z - sn * 0.004], [0.314, y + sn * r * 0.85, z + c * r * 0.85]], ndl, BK, IN); };
          dial(DZ, 0.05, 6, 0.3, RED); dial(DZ - 0.115, 0.034, 4, 0.2, RED); dial(DZ + 0.115, 0.034, 4, 0.7, OR);   // (the revs; the speed; the battery's charge)
          for (const z of [-0.68, 0.68]) { K.discX(0.268, 0.46, z, 0.042, 8, PL3, -1, IN); K.discX(0.266, 0.46, z, 0.031, 8, [0.03, 0.03, 0.035], -1, IN); }
          fc([[0.268, 0.42, 0.2], [0.268, 0.42, 0.6], [0.268, 0.5, 0.6], [0.268, 0.5, 0.2]], PL2, BK, IN);   // (the glovebox's lid, its catch)
          fc([[0.266, 0.485, 0.36], [0.266, 0.485, 0.44], [0.266, 0.493, 0.44], [0.266, 0.493, 0.36]], ALU, BK, IN);
          // the console rising from the tunnel to the dashboard: its screen (lit, the battery's bar on it), a row of switches under it, the
          // red start button; on the tunnel the short gear selector in its gate (the gaiter, the lever, the knob), the drive modes' dial
          K.skin([-0.115, 0.115].map(z => [[0.02, 0.37], [0.4, 0.37], [0.4, 0.6], [0.3, 0.6]].map(([x, y]) => [x, y, z])), (k, e) => e === 3 ? PL2 : PL, PL, PL, IN);
          { const on = (x0, x1, z0, z1, col, lift) => { const y = (x) => 0.37 + (x - 0.02) * 0.8214 + lift * 0.77;   // (on the console's slope, lift above it)
              fc([[x0 - lift * 0.63, y(x0), z0], [x0 - lift * 0.63, y(x0), z1], [x1 - lift * 0.63, y(x1), z1], [x1 - lift * 0.63, y(x1), z0]], col, [-0.63, 0.77, 0], IN); };
            on(0.15, 0.285, -0.075, 0.075, BLK, 0.004); on(0.16, 0.275, -0.065, 0.065, [0.1, 0.3, 0.5], 0.006);
            for (let i = 0; i < 4; i++) on(0.17, 0.19, -0.055 + i * 0.022, -0.038 + i * 0.022, i < 3 ? OR : PL3, 0.008);
            for (const z of [-0.06, -0.02, 0.02, 0.06]) on(0.105, 0.13, z - 0.014, z + 0.014, PL3, 0.004);
            on(0.055, 0.085, -0.016, 0.016, RED, 0.004); }
          K.box(-0.16, 0.372, 0, 0.2, 0.012, 0.14, 0, PL3, ALU, true, IN);
          K.cyl([-0.16, 0.38, 0], [-0.16, 0.42, 0], 0.04, PL, inn({ n: 5, r2: 0.018 }));
          K.bar([-0.16, 0.4, 0], [-0.185, 0.5, 0], 0.008, ALU, inn());
          K.box(-0.187, 0.495, 0, 0.04, 0.035, 0.04, 0, BLK, ALU, true, IN);
          K.cyl([-0.34, 0.374, 0.04], [-0.34, 0.392, 0.04], 0.028, PL3, inn({ n: 8, capB: OR }));
          K.box(-0.52, 0.374, 0, 0.2, 0.05, 0.2, 0, SEAT2, SEAT2, true, IN);   // (the arm rest's pad)
          // the steering wheel: a round rim (a skin round the column's axis, its face nearly upright), three spokes, the hub, the shift
          // paddles behind it, the column into the dashboard
          { const C = [0.13, 0.6, DZ], ax = [0.94, -0.34], R = 0.15, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capA: PL3 }));
            for (const sd of [-1, 1]) fc([at(sd * 1.2, 0.06, 0.035), at(sd * 1.2, 0.135, 0.035), at(sd * 1.95, 0.135, 0.035), at(sd * 1.95, 0.06, 0.035)], ALU, [-ax[0], -ax[1], 0], IN);
            K.cyl(at(0, 0, 0.02), [0.31, 0.535, DZ], 0.026, PL, inn({ n: 6 })); }
          // the bucket seats: one-piece carbon shells low in the tub, red pads, dark bolsters, the head rest in the shell (no higher than the
          // old seats' backs: the roof's room to cave in, crash.test.mjs); the harness' two straps over each
          for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = -0.24;
            K.box(x0, 0.2, z, 0.46, 0.12, 0.4, 0, PL, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.01, 0.3, z + s2 * 0.2, 0.46, 0.085, 0.055, 0, PL, SEAT2, true, IN);
            K.plate([[x0 - 0.2, 0.34, z - 0.175], [x0 - 0.2, 0.34, z + 0.175], [x0 - 0.335, 0.72, z + 0.19], [x0 - 0.335, 0.72, z - 0.19]], 0.07, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.15, 0.38, z + s2 * 0.2], [x0 - 0.23, 0.38, z + s2 * 0.2], [x0 - 0.365, 0.72, z + s2 * 0.215], [x0 - 0.27, 0.72, z + s2 * 0.215]], 0.05, PL, IN);
            K.plate([[x0 - 0.33, 0.7, z - 0.12], [x0 - 0.33, 0.7, z + 0.12], [x0 - 0.38, 0.85, z + 0.1], [x0 - 0.38, 0.85, z - 0.1]], 0.065, SEAT2, IN);
            for (const s2 of [-1, 1]) K.bar([x0 - 0.315, 0.74, z + s2 * 0.07], [x0 - 0.02, 0.335, z + s2 * 0.05], 0.014, [0.5, 0.5, 0.52], inn({ n: 3 })); }
          // the pedals (floor-hinged: the brake and the throttle, the foot rest left of them; no interior mirror: hanging from the roof it
          // would hold the roof up, crash.test.mjs's roof field); the passenger's foot plate
          for (const [dz, w] of [[-0.14, 0.04], [-0.01, 0.035], [0.09, 0.025]]) fc([[0.88, 0.2, DZ + dz - w], [0.88, 0.2, DZ + dz + w], [0.93, 0.33, DZ + dz + w], [0.93, 0.33, DZ + dz - w]], dz < -0.1 ? PL3 : ALU, [-0.9, 0.35, 0], IN);
          fc([[0.86, 0.19, 0.2], [0.86, 0.19, 0.54], [0.96, 0.33, 0.54], [0.96, 0.33, 0.2]], PL3, [-0.9, 0.35, 0], IN);
          // the bulkhead behind the seats, the window to the engine in it
          K.box(-0.66, 0.17, 0, 0.04, 0.68, 1.5, 0, K.lining, null, false, IN);
          fc([[-0.638, 0.6, -0.3], [-0.638, 0.6, 0.3], [-0.638, 0.8, 0.26], [-0.638, 0.8, -0.26]], [0.2, 0.26, 0.32], [1, 0, 0], IN);
          // the doors' cards (inside each door, going up with it): carbon, a red insert, the arm rest, the pull strap, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.83, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.26, 0.51, z, 1.3, 0.4, PL, Object.assign({ dir }, oo));
            K.rect(0.2, 0.6, z - sd * 0.002, 0.95, 0.1, SEAT, Object.assign({ dir }, oo));
            K.box(0.1, 0.47, z - sd * 0.035, 0.55, 0.045, 0.07, 0, PL2, SEAT2, true, oo);
            K.rect(0.62, 0.42, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([0.3, 0.6, z - sd * 0.004], [0.2, 0.53, z - sd * 0.05], 0.01, OR, { n: 3, inner: true, host }); } }
        // ---- the engine bays (KOLIBRI's level, this car's own engine). Behind the cabin the V8 lengthwise right behind the bulkhead: the two
        //      banks leaned 45 degrees out, the plenum with its eight runners in the V between them, each side's four headers rising into a
        //      silencer under the top exits; behind it the hybrid's motor in the bell housing and the gearbox on the rear axle, the inverter
        //      on the gearbox with its orange leads; the side intakes' coolers, the dry sump's oil tank, the coolant's bottle. In front the
        //      front axle's motor, the radiator with its fans and hoses, the brake servo, the washer's bottle. The garage's hidden parts keep
        //      their places (mounts: K.deli, js/deli/skriti.js): nothing of the bays in the room of an air filter, a battery, a turbo or a chip ----
        { const o = { inner: true, part: 'body' }, od = (d) => Object.assign({ dir: d }, o), ob = (n, x) => Object.assign({ n }, x || {}, o), open = { capA: null, capB: null };
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], AL3 = [0.36, 0.37, 0.4], HO = [0.1, 0.1, 0.11], EX = [0.5, 0.4, 0.3], TK = [0.86, 0.86, 0.8], OR = [0.95, 0.45, 0.08], RD = [0.72, 0.1, 0.07], CF = [0.13, 0.13, 0.14];
          const X0 = -1.23, X1 = -0.72, Y0 = 0.36, q = Math.SQRT1_2;   // (the V8's rear and front, its crank's height)
          // (a bank's box along the engine: r0 .. r1 out from the crank at 45 degrees, h half its width)
          const bank = (sd, x0, x1, r0, r1, h, col, top) => { const c = [[r0, -h], [r1, -h], [r1, h], [r0, h]].map(([r, t]) => [Y0 + (r - t) * q, sd * (r + t) * q]);
            K.skin([x0, x1].map(x => c.map(([y, z]) => [x, y, z])), (k, i) => i === 1 ? top : col, col, col, o); };
          K.box((X0 + X1) / 2, 0.19, 0, 0.44, 0.08, 0.22, 0, AL3, null, false, o);   // (the sump, the block)
          K.box((X0 + X1) / 2, 0.27, 0, X1 - X0, 0.23, 0.3, 0, AL2, AL3, false, o);
          for (const sd of [-1, 1]) { bank(sd, X0, X1, 0.16, 0.31, 0.075, AL, AL2); bank(sd, X0 + 0.015, X1 - 0.015, 0.31, 0.37, 0.062, RD, [0.8, 0.14, 0.09]);   // (a head, its red cover)
            for (let i = 0; i < 4; i++) { const x = X0 + 0.07 + i * 0.123, m = (X0 + X1) / 2;
              K.bar([x, 0.655, sd * 0.06], [x, 0.585, sd * 0.155], 0.026, AL, ob(3));                                        // (an intake runner)
              K.bar([x, 0.47, sd * 0.235], [m + (x - m) * 0.3, 0.6, sd * 0.4], 0.022, EX, ob(3)); }                            // (a header)
            K.bar([-0.975, 0.58, sd * 0.4], [-0.99, 0.72, sd * 0.31], 0.05, EX, ob(6));                                        // (the collector, the silencer under the exit)
            K.cyl([-0.99, 0.72, sd * 0.31], [-1, 0.85, sd * 0.21], 0.07, [0.66, 0.66, 0.68], ob(8, { capA: null, capB: DK }));
            K.bar([-1.3, 0.34, sd * 0.12], [-1.3, 0.34, sd * 0.62], 0.024, HO, ob(4));                                         // (a half shaft)
            K.box(-0.92, 0.27, sd * 0.6, 0.34, 0.26, 0.05, 0, AL2, AL3, false, o);                                             // (the side intake's cooler, its hose to the engine)
            K.bar([-1.05, 0.32, sd * 0.58], [-1.16, 0.3, sd * 0.14], 0.024, HO, ob(4)); }
          K.box((X0 + X1) / 2, 0.6, 0, 0.45, 0.095, 0.13, 0, CF, [0.18, 0.18, 0.19], false, o);                                // (the plenum in the V, the throttle at its rear)
          K.cyl([-1.2, 0.648, 0], [-1.27, 0.655, 0], 0.042, AL, ob(6, { capA: null, capB: AL2 }));
          K.bar([-1.245, 0.67, 0], [-1.19, 0.8, -0.04], 0.034, HO, ob(6));                                                     // (its elbow up to the air filter's duct, the garage's too)
          K.cyl([X0, 0.36, 0], [-1.31, 0.36, 0], 0.185, OR, ob(10, { capA: null, capB: AL3 }));                                 // (the hybrid's motor in the bell housing, the gearbox and its end cover)
          K.cyl([-1.31, 0.36, 0], [-1.84, 0.36, 0], 0.165, AL2, ob(8, { r2: 0.125, capA: null, capB: AL3 }));
          K.box(-1.53, 0.5, 0.02, 0.24, 0.2, 0.36, 0, AL, AL2, false, o);                                                      // (the inverter on it, its leads to the motor and forward to the battery and the front axle)
          for (const sd of [-1, 1]) { K.bar([-1.42, 0.55, sd * 0.09], [-1.28, 0.53, sd * 0.06], 0.016, OR, ob(4));
            K.bar([-0.68, 0.24, sd * 0.3], [-1.32, 0.24, sd * 0.24], 0.02, OR, ob(4)); }
          K.cyl([-1.5, 0.24, -0.46], [-1.5, 0.56, -0.46], 0.075, AL, ob(8, { capA: null, capB: HO }));                         // (the oil's tank, the coolant's bottle)
          K.box(-1.5, 0.4, 0.45, 0.13, 0.17, 0.13, 0, TK, [0.74, 0.74, 0.68], false, o);
          K.box(-2.06, 0.42, 0, 0.05, 0.09, 1.1, 0, AL3, null, true, o);                                                       // (the tail's cross beam)
          K.deli('filter_zraka', () => { K.box(-1.5, 0.7, -0.08, 0.24, 0.12, 0.2, 0, CF, [0.18, 0.18, 0.19], false, o);      // (the air filter's box over the inverter, its duct to the throttle)
            K.bar([-1.38, 0.765, -0.06], [-1.17, 0.815, -0.04], 0.042, HO, ob(6)); });
          K.box(-1.6, 0.7, 0.2, 0.07, 0.1, 0.05, 0, AL2, null, true, o);                                                       // (the control box's stand on the inverter; the gearbox's bracket, where a garage's turbo sits)
          K.deli('cip', () => K.box(-1.6, 0.8, 0.2, 0.1, 0.035, 0.07, 0, [0.06, 0.06, 0.065], AL3, false, o));
          K.bar([-1.75, 0.42, 0.08], [-1.75, 0.555, 0.36], 0.022, AL3, ob(4)); K.box(-1.75, 0.545, 0.36, 0.1, 0.018, 0.08, 0, AL3, null, false, o);
          // (in front) the front axle's motor with its shafts and its orange box, the lead back through the bulkhead; the wheels' housings
          K.cyl([1.43, 0.34, -0.2], [1.43, 0.34, 0.2], 0.12, AL2, ob(8, { capA: AL3, capB: AL3 }));
          K.bar([1.43, 0.34, -0.57], [1.43, 0.34, 0.57], 0.024, HO, ob(4));
          K.box(1.43, 0.46, 0, 0.22, 0.07, 0.28, 0, AL, OR, false, o);
          K.bar([1.33, 0.48, 0.09], [1.05, 0.38, 0.12], 0.02, OR, ob(4));
          for (const sd of [-1, 1]) K.box(1.43, 0.2, sd * 0.6, 0.74, 0.5, 0.04, 0, DK, null, true, o);
          K.rect(1.045, 0.47, 0, 1.3, 0.56, K.lining, od('x'));                                                                // (the bulkhead before the feet: the brake servo and the fluid's reservoir on it, the washer's bottle)
          K.cyl([1.05, 0.58, -0.37], [1.13, 0.58, -0.37], 0.095, HO, ob(8, { capA: null, capB: [0.22, 0.22, 0.24] }));
          K.box(1.18, 0.58, -0.37, 0.09, 0.08, 0.06, 0, [0.9, 0.82, 0.4], HO, false, o);
          K.box(1.14, 0.38, 0.45, 0.13, 0.24, 0.14, 0, [0.8, 0.84, 0.88], [0.2, 0.35, 0.7], false, o);
          K.box(1.99, 0.18, 0, 0.05, 0.24, 1.2, 0, [0.42, 0.44, 0.47], DK, false, o);                                          // (the radiator, its fans behind it, the two hoses back to the engine along the sills)
          for (const sd of [-1, 1]) { K.discX(1.962, 0.3, sd * 0.3, 0.115, 8, HO, -1, o);
            K.bar([1.96, 0.24, sd * 0.5], [1.07, 0.22, sd * 0.53], 0.028, HO, ob(4)); }
          K.box(1.95, 0.4, -0.4, 0.24, 0.02, 0.18, 0, AL3, null, false, o);                                                    // (the battery's tray)
          K.deli('akumulator', () => { K.box(1.95, 0.42, -0.4, 0.2, 0.16, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            if (K.hi) { K.box(1.9, 0.58, -0.4, 0.03, 0.02, 0.03, 0, RD, null, true, o); K.box(2, 0.58, -0.4, 0.03, 0.015, 0.03, 0, AL, null, true, o);
              K.bar([1.89, 0.585, -0.4], [1.54, 0.5, -0.1], 0.01, RD, ob(3)); } });
          // (Visoki) the coils on the covers and their looms, the oil's cap and the dipstick; the plenum's ribs; the headers' flanges, the
          // silencers' clamps; the gearbox's ribs, the inverter's fins and plugs; the oil's pipe, the bottles' caps, the coolers' fins; in
          // front the fans' hubs, the brake lines and their hydraulic block, the steering rack, the fuse box, the radiator's cap
          if (K.hi) { for (const sd of [-1, 1]) { const yc = Y0 + 0.372 * q, zc = sd * 0.372 * q;
              for (let i = 0; i < 4; i++) K.bar([X0 + 0.07 + i * 0.123, yc - 0.004, zc - sd * 0.004], [X0 + 0.07 + i * 0.123, yc + 0.018, zc + sd * 0.018], 0.024, HO, ob(4, { r2: 0.02 }));
              K.bar([X0 + 0.04, yc + 0.02, zc + sd * 0.02], [X1 - 0.04, yc + 0.02, zc + sd * 0.02], 0.009, [0.12, 0.22, 0.52], ob(3));
              K.bar([X0 + 0.03, 0.47, sd * 0.236], [X1 - 0.03, 0.47, sd * 0.236], 0.028, AL3, ob(4));
              K.bar([-0.9925, 0.76, sd * 0.281], [-0.9945, 0.785, sd * 0.262], 0.075, AL3, ob(8));
              K.bar([1.18, 0.6, -0.34 + sd * 0.02], [1.2, 0.43, -0.12 + sd * 0.03], 0.006, AL, ob(3));
              K.discX(1.958, 0.3, sd * 0.3, 0.035, 6, AL2, -1, o);
              for (const y of [0.34, 0.4, 0.46]) K.rect(-0.92, y, sd * 0.573, 0.32, 0.012, AL, od(sd > 0 ? '-z' : 'z')); }
            K.cyl([-0.83, 0.62, 0.2585], [-0.83, 0.655, 0.29], 0.026, [0.9, 0.75, 0.1], ob(6, { capA: null })); K.bar([-0.77, 0.45, -0.24], [-0.77, 0.69, -0.3], 0.006, [0.9, 0.75, 0.1], ob(3));
            for (const x of [-1.12, -0.975, -0.83]) K.rect(x, 0.6965, 0, 0.02, 0.12, AL3, od('y'));
            for (const x of [-1.42, -1.6, -1.76]) K.bar([x - 0.01, 0.36, 0], [x + 0.01, 0.36, 0], 0.172 - (-1.31 - x) * 0.075, AL, ob(8));
            for (const z of [-0.12, -0.04, 0.04, 0.12]) K.rect(-1.652, 0.59, z, 0.02, 0.14, AL3, od('-x'));
            K.box(-1.405, 0.53, 0.14, 0.03, 0.05, 0.06, 0, OR, null, true, o);
            K.bar([-1.43, 0.3, -0.45], [-1.16, 0.23, -0.12], 0.016, AL, ob(4)); K.cyl([-1.5, 0.56, -0.46], [-1.5, 0.585, -0.46], 0.03, AL, ob(6, { capA: null, capB: AL2 }));
            K.cyl([-1.5, 0.57, 0.45], [-1.5, 0.595, 0.45], 0.03, HO, ob(6, { capA: null, capB: [0.2, 0.2, 0.22] })); K.bar([-1.44, 0.45, 0.43], [-1.16, 0.32, 0.14], 0.014, HO, ob(4));
            K.box(1.22, 0.36, -0.12, 0.1, 0.08, 0.12, 0, AL, AL2, false, o);
            K.bar([1.22, 0.27, -0.57], [1.22, 0.27, 0.57], 0.022, AL, ob(4));
            K.box(1.1, 0.62, 0.12, 0.1, 0.06, 0.2, 0, HO, [0.2, 0.2, 0.22], false, o); K.bar([1.056, 0.66, -0.26], [1.056, 0.66, 0.4], 0.011, HO, ob(3));
            K.cyl([1.99, 0.42, 0.35], [1.99, 0.445, 0.35], 0.026, AL, ob(6, { capA: null, capB: AL2 })); }
          for (const id of ['turbo', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }   // (the hidden parts: mounts)
      },
    },
  });
})();
