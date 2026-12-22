/* Vehicle 'miska' — MIŠKA: a tuned 1957-75 Italian micro city car, rear engine with its lid propped open. Signature features: 1) a tiny
   round two-box body with a short bonnet and a near-vertical tail, 2) the engine lid at the rear propped open on its stays, 3) round
   headlamps in the front wings and a chrome strip down the nose, 4) small wheels pushed to the corners under flared arches, 5) a canvas
   fold-back roof panel. L 2.97 W 1.32 H 1.33, wheelbase 1.84, overhangs F 0.50 R 0.63 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'miska', name: 'MIŠKA', cat: 'mali', ord: 1, drive: 'RR',
    desc: 'Italijanski mestni malček iz 60-ih, predelan za dirke: pokrov motorja vedno priprt.',
    phys: { mass: 560, a: 0.99, b: 0.85, kI: 0.85, kw: 38, redline: 6800, idle: 900, gears: [3.4, 2.1, 1.42, 1], final: 4.18, rw: 0.26, cDrag: 0.45, len: 2.97, wid: 1.32, steerMax: 0.66,
      spinK: 0.5, sway: 1.1 },
    arc: { amax: 1.62, kv: 2, rmin: 3.6 },
    csp: { bx: 0.15, coast: -0.04, thr: 0.01, liftP: 0.16, pwr: 0.04, out: 1.25, turn: 1.1, w: 1 },   // (the RR layer: the engine behind the rear axle, a pendulum on a lift; its own turn, liftP, pwr)
    stats: { power: 1, grip: 5, weight: 10, drift: 7 },
    price: 6000, pk: 'ta1', field: ['miska'],
    snd: { kind: 'i2', hz: 1.3, loud: 0.8 },
    expect: { t100: [4.94, 5.8], vmax: [144, 153], latG: [2.05, 2.15], d100: [22.7, 25] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wiper' },
    parts: { set: 'car', ht: 1.33, y0: 0.18,
      extra: {
        // (the head lamps parts of their own, out of their nacelles in the wings (the nacelles and their chrome bezels stay); the tail lamps
        // with their chrome rims out of the tail's face; the wipers on the cowl)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 1.02, lz: -0.62, y: 0.6 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 1.02, lz: 0.62, y: 0.6 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.12, h: 0.04, lx: -1.0, lz: -0.68, y: 0.47 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.12, h: 0.04, lx: -1.0, lz: 0.68, y: 0.47 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.3, h: 0.03, lx: 0.43, lz: -0.05, y: 0.88 },
      },
      // (where the look has them: the bullet mirrors on the front wings, the engine lid propped open behind the tail)
      over: { mirrorL: { lx: 0.66, lz: -0.79, y: 0.84 }, mirrorR: { lx: 0.66, lz: 0.79, y: 0.84 }, trunk: { lx: -0.9, y: 0.76 },
        fenderL: { h: 0.11 }, fenderR: { h: 0.11 } } },   // (a wing wraps round the nose's end and carries the lamp's nacelle: an L lying 0.31 m tall)
    // where the garage's parts go (js/deli.js, js/deli/*.js, look units; docs/deli.md): the wing over the roof's back edge (over the rear
    // window; no part of its own: the body's), its proto fin up to the roof's crest (front); the head lamps set into the nacelles' fronts
    // (each option its own shape, nearly flush with the face: the stock lamp and its chrome bezel gone, the face in the paint), in the
    // lamps' parts; the rims on its wheels. None for the grille (it has none) nor the boot lid (the engine lid propped open)
    mounts: {
      krilo: { x: -0.584, w: 0.5, part: 'body', s: 0.9, front: -0.35 },
      zarometi: { x: 1.516, y0: 0.6, lean: 0, zc: 0.41, yc: 0.6, s: 0.4, hosts: ['headL', 'headR'], socket: 'host' },
      platisca: {},
      // (the front: the lip under the nose, the skirts between the arches, the rear's under the tail; the front lid (the louvres and
      // scoops where KOLIBRI's are from its front edge, as wide for its width); the indicators under the lamps in the wings, the repeaters
      // on the wings behind the arches, the rear's on the bumper; the rally lamps on the bumper's blade, before the nose on a tube, on it as
      // a bar, on the roof's front edge, in a pod on the blade under the lamps)
      aero: { xf: 1.49, xr: -1.48, w: 0.49, yf: 0.25, yr: 0.26, sill: [-0.54, 0.68], ws: 0.645, ys: 0.2, exh: [-0.16, 0.042], archIn: 0 },
      hauba: { x0: 0.66, x1: 1.43, w: 0.46, bulge: 0.55, rel: true, cells: 4 },
      zmigavci: { front: { x: 1.493, y: 0.47, z: 0.43, w: 0.075, h: 0.035, parts: ['fenderL', 'fenderR'] }, side: { x: 0.72, y: 0.62, z: 0.647 },
        rear: { x: -1.5205, y: 0.33, z: 0.36, part: 'bumperR' } },
      relijske_luci: { bumper: [1.49, 0.44, 0.13], nose: [1.49, 0.52], intake: [1.554, 0.385, 0.5, 0.05], roof: [0.225, 0.5], pod: [1.5, 0.36, 0.5, 0.46],
        foot: 0.36, part: 'bumperF' },
      // (the rear: the tail lamps' room either side of the tail's face, the band between them; the exhaust out under the tail on the left;
      // the tow points on the right overriders, the front arrow none with the rally lamps over it; the flaps behind the arches)
      zadnje_luci: { x: -1.463, zc: 0.45, yc: 0.47, w: 0.14, h: 0.3, s: 0.57, shape: [[-0.045, -0.085], [0.045, -0.085], [0.045, 0.085], [-0.045, 0.085]],
        hosts: ['tailL', 'tailR'], bar: { x: -1.484, y: 0.47, w: 0.36, h: 0.03, part: 'body' } },
      auspuh: { x: -1.545, y: 0.2, z: 0.16, r: 0.042, len: 0.23, part: 'body', drum: 0.185 },   // (drum: the silencer up against the bay's floor; len: the tips into it)
      vlecne_kljuke: { f: [1.5355, 0.33, 0.25], r: [-1.5305, 0.33, 0.26], underLamps: true },   // (on the right overriders: the straps clear of aero 5-8's lip and the tips, the arrows on the chrome; the rally lamps cover the front one's)
      lovilci_blata: { x: [0.66, -1.18], z: [0.5, 0.66], y: [0.3, 0.07], sill: [-0.53, 0.67, 0.21, 0.645], part: 'body' },
      // (the top: the louvres on the rear window, between the engine lid's hinge and the roof's back edge; on the roof between the
      // windscreen and the wing (back: all three end ahead of the proto fin's front), a sunroof in the canvas's place (wr: its panes no
      // wider than the canvas) and a scoop at its front, either with a hard top in the canvas's place; the aerials: the rod and the stub
      // on the right rail beside the canvas (behind the rally lamps' bar), the whip from the rail's front, the fins on the canvas's middle)
      zaluzije: { x0: -1.0, y0: 1.072, x1: -0.65, y1: 1.23, w: 0.27, part: 'body' },
      streha: { x0: -0.33, x1: 0.255, xf: 0.22, xr: -0.28, back: -0.33, wr: 0.4, part: 'body' },
      stresna_zajemalka: { x: 0.2, z: 0, back: -0.33, wr: 0.4, part: 'body' },
      antena: { x: 0.1, z: 0.42, fin: [-0.31, 0], front: [0.12, 0.42], whip: 0.25, part: 'body' },
      // (the sides: door mirrors at the doors' front corners (the stock bullets on the wings gone); the doors inside their shut lines,
      // the glass from the B-pillar to the A-pillar, its frame the pillar's; the brakes and nuts for its small wheels)
      ogledala: { x: 0.52, y: 0.79, z: 0.7, w: 0.085, h: 0.065, d: 0.1, z0: 0.61 },
      vrata: { x: [-0.354, 0.612], y: [0.31, 0.8], handle: [0.5, 0.75, 0.645, 0.1, 0.022],
        win: [[-0.345, 0.045], [0.45, 0.045], [0.265, 0.93], [-0.345, 0.93]], frame: [-0.36, -0.345, 0.93, 1.0], netIn: 0.003 },
      zavore: { s: 0.95 },
      matice: { k: 4, r: 0.2 },
      // (the paint: the stripes over the front lid and behind the rear window (not over the open bay nor the canvas); the decals on the
      // doors' back halves (their roundels gone), the wings over the arches, the lid beside its number; the sun strip; the filler on the
      // right front wing; the calipers for its wheels)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.24, 0.365], x: [[-1.157, -0.584], [0.27, 9]] },
      nalepke: { side: [[-0.34, 0.25], [0.78, 1.4], [-1.15, -0.4]], y: [0.62, 0.76], hood: { x: [0.7, 1.3], z: [0.27, 0.45] } },
      soncni_pas: { x: [0.275, 0.32], lift: 0.009 }, zamasek: { x: 1.15, y: 0.65, z: 0.64, r: 0.04 },
      celjusti: { r: [0.072, 0.135], a: [70, 125] },
      // (the hidden ones in the engine bay beside the twin: the battery on its floor on the left, the filter on the twin's left (beside it
      // the gap at the propped lid's front edge), the turbo low on the right; the chip behind the rear seat, its loom through the firewall;
      // the springs and dampers in the arches)
      akumulator: { x: -1.36, y: 0.255, z: -0.46, back: true }, filter_zraka: { x: -1.3, y: 0.4, z: -0.18 }, turbo: { x: -1.3, y: 0.3, z: 0.33, twin: [-0.04, 0.055] }, cip: { x: -1.06, y: 0.45, z: 0.3 },
      vzmeti: { in: 0.13, top: 0.6 }, amortizerji: { in: 0.13, top: 0.6 }, stabilizatorji: { in: 0.13 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): a round bubble lofted through the sections below. The standard regions cut it
    // into the front lid (the bonnet over the luggage well), the front wings with their lamps, the (rear-hinged) doors with their glass, the
    // rear wings and the bumpers; the engine bay under the lid is open (its top panels null: lined, floored, the firewall a bulkhead) with
    // the twin in it, and the lid itself ('trunk') stands propped open on its stays over it (the trunk's region moved off the loft: the lid
    // alone). The canvas is the roof's crown with strips laid over its edges (its bows, the folded canvas at the back; with the garage's
    // sunroof or scoop a hard top in its place, the crown in the paint), the rear window
    // the crown of its segment with glass strips on the edges; the start number on the front lid, roundels on the doors
    look: {
      budget: { outer: 1480, inner: 2420 }, budgetHi: { inner: 3120 },   // (its cabin, its engine bay and its underbody (1750 / 2100 before it): the dash with its dial, the wheel, the seats, the doors' cards: the inner block over a car's 800 / 1200; drawn only once a door opens, a pane breaks or a part is off. The outer: as js/avti-realizem.js gave it before the car had a budget of its own: 1400 + 80 for the reflectors, the plate and the mirror)
      body: { len: 2.97, wid: 1.32, roofY: 1.33, wz: 0.07,
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-1.48, 0.49, 0.26, 0.54, 0.42, 0.58, 0.012, 'b', 0.07],      // the tail: its face (the lamps), the bumper
          [-1.43, 0.565, 0.235, 0.58, 0.37, 0.6, 0.015, 'b', 0.08],         // the engine bay's lower edge (the lid's, closed)
          [-1.33, 0.615, 0.215, 0.66, 0.36, 0.72, 0.02, 'b', 0.09],         // the lid's bend (the louvres over it)
          [-1.157, 0.64, 0.205, 0.77, 0.35, 0.9, 0.025, 'b', 0.1],          // the lid's hinge (the rear arch's end)
          [-1.004, 0.645, 0.2, 0.8, 0.44, 1.03, 0.04, 'gr', 0.1],           // the rear window's foot
          [-0.584, 0.645, 0.2, 0.81, 0.5, 1.16, 0.1, 'r', 0.1],             // the roof's back edge (the rear arch's front end)
          [-0.36, 0.645, 0.2, 0.81, 0.51, 1.19, 0.14, 'r', 0.1],            // the roof's crest (the doors' back edge)
          [0.27, 0.645, 0.2, 0.8, 0.5, 1.15, 0.11, 'gf', 0.1],              // the windscreen's top
          [0.62, 0.64, 0.2, 0.77, 0.57, 0.82, 0.05, 'b', 0.1],              // its base (the cowl; the doors' front edge)
          [1.1435, 0.64, 0.205, 0.74, 0.55, 0.78, 0.055, 'b', 0.1],         // the front lid's dome (on the front arch's cut)
          [1.2967, 0.625, 0.215, 0.72, 0.52, 0.755, 0.05, 'b', 0.09],       // (the front arch's end)
          [1.43, 0.585, 0.23, 0.69, 0.46, 0.72, 0.04, 'b', 0.08],           // the wings' round ends (the bumper's depth)
          [1.49, 0.5, 0.25, 0.66, 0.37, 0.685, 0.025, 'b', 0.07]],          // the nose: the lamps' face, the lid's lip over it
        eye: { x: -0.3, y: 1.08, style: 'closed' },
        decalX: 0.92, decalY: 0.851, decalRz: -0.067, decalS: 0.47, decalPart: 'hood',   // (the start number on the front lid, as the old racers had it)
        door: [0.62, -0.36], bumpY: [0.37, 0.37], bumpR: 0.05, engine: [-1.29, 0.7], engRear: true },
      wheels: { style: 'deep', spokes: 8, w: 0.15, gap: 0.05, rim: [0.78, 0.79, 0.82], cap: [0.3, 0.3, 0.32] },
      // (the standard regions, the boot's moved off the loft: the propped lid is drawn whole in 'trunk'; the bay under it stays the body's)
      regions: (std) => std.map(r => r.part === 'trunk' ? Object.assign({}, r, { x: [-2.4, -1.9] }) : r),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, CH = K.chrome, G = K.GLASS, WH = [0.95, 0.95, 0.93], SH = K.shade(P, 0.42);
        const CV = [0.15, 0.145, 0.14], SEAM = [0.3, 0.29, 0.27], AL = [0.6, 0.61, 0.63], EB = [0.16, 0.16, 0.17];
        const HARD = !!(K.fitted.streha || K.fitted.stresna_zajemalka);   // (the garage's sunroof or scoop: a hard top in the canvas's place)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (the sills between the arches)
        // the shell: the paint; the glass (the windscreen with the vent windows, the side windows, the rear window's middle); the canvas
        // the roof's crown; the engine bay's top open under the lid (e 3..5 null); the sills dark, the arches' ledges black
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.5) : K.shade(P, 0.62);
          if (k >= 1 && k <= 2 && e >= 3 && e <= 5) return null;                               // (the engine bay, open under the lid)
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'r' && e === 4) return HARD ? P : CV;                                    // (the canvas: the crown, the edges' strips below)
          if (kind === 'gr' && e === 4) return G;                                               // (the rear window: the crown, its sides below)
          return P;
        }, { glass: (k, e, kind) => kind === 'gr' && (e === 3 || e === 5), caps: { front: { col: P }, rear: { col: P } } });
        const D = L.decal, top = (x, z) => L.topY(x, z);
        // ---- the greenhouse: the rear window's sides (glass on the painted edges, marked), the pillars, the window's chrome sill ----
        for (const sd of [-1, 1]) D.top([[-1.0, sd * 0.16], [-0.59, sd * 0.18], [-0.59, sd * 0.31], [-1.0, sd * 0.26]], G, 0.006);
        D.band([[-0.39, 0], [-0.345, 0], [-0.345, 1], [-0.39, 1]], P, null, 0.008);            // the B-pillar (the door's back edge)
        D.band([[-0.6, 0], [0.61, 0], [0.61, 0.045], [-0.6, 0.045]], CH, null, 0.006);           // the window's chrome sill line
        D.band([[-0.6, 0.93], [0.27, 0.93], [0.27, 1], [-0.6, 1]], P, null, 0.007);           // under the roof's edge (the drip rail)
        for (const sd of [-1, 1]) K.bar([0.615, 0.82, sd * 0.572], [0.268, 1.155, sd * 0.502], 0.022, P, { n: 4, part: 'body' });   // the A-pillars
        // the doors' shut lines (front and back edges, down the flat side)
        for (const x of [0.618, -0.36]) D.side([[x - 0.006, 0.31], [x + 0.006, 0.31], [x + 0.006, 0.9], [x - 0.006, 0.9]], SH, null, 0.004);
        // ---- the canvas roof: the crown and the edges' strips (the painted rails either side), its bows, the folded canvas at the back ----
        if (!HARD) {
          for (const sd of [-1, 1]) D.top([[-0.584, sd * 0.185], [0.255, sd * 0.185], [0.255, sd * 0.37], [-0.584, sd * 0.37]], CV, 0.006);
          for (const x of [-0.3, -0.06, 0.16]) D.top([[x - 0.015, -0.18], [x + 0.015, -0.18], [x + 0.015, 0.18], [x - 0.015, 0.18]], SEAM, 0.006);
          for (const sd of [-1, 1]) K.cyl([-0.56, top(-0.56, 0) + 0.022, 0], [-0.56, top(-0.56, 0.37) + 0.02, sd * 0.37], 0.03, CV, { n: 6, capA: null, part: 'body' });
        }
        // ---- the front: the lid's chrome strip down the nose (along the crown, on down the face), the lamps in the wings' round ends ----
        //   (the garage's front lid in its place, in the lid's part: K.deli, mounts.hauba; the strip goes with the stock lid)
        K.part('hood', () => K.deli('hauba', () => { const xs = [0.66, 1.1435, 1.2967, 1.43, 1.49];
          for (let i = 0; i < 4; i++) { const x0 = xs[i], x1 = xs[i + 1], y0 = top(x0, 0) + 0.005, y1 = top(x1, 0) + 0.005;
            K.face([[x0, y0, -0.014], [x0, y0, 0.014], [x1, y1, 0.014], [x1, y1, -0.014]], CH); }
          K.rect(1.493, 0.545, 0, 0.028, 0.33, CH, { part: 'body' }); }));   // (down the nose's face: the body's, below the lid)
        //   (the lamps parts of their own; the garage's lamps in their place, set into the nacelle's face: K.deli, mounts.zarometi; with one
        //   the nacelle's face is the paint, no chrome bezel)
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.493, 0.47, sd * 0.43, 0.075, 0.035, K.rgb(0xff9a1e), { host: sd < 0 ? 'fenderL' : 'fenderR' }); });   // the indicator under the lamp (the garage's: mounts.zmigavci)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(1.524, 0.6, sd * 0.41, 0.066, { host: sd < 0 ? 'headL' : 'headR', ring: null, n: 8 }); },
          (zn) => { for (const sd of [-1, 1]) K.cyl([1.44, 0.6, sd * 0.41], [1.52, 0.6, sd * 0.41], 0.085, P, { n: 8, part: sd < 0 ? 'fenderL' : 'fenderR', capA: null, capB: zn ? P : CH }); });   // the lamp's nacelle out of the wing, its chrome bezel
        for (const z of [-0.3, 0.12]) K.bar([0.66, 0.876, z - 0.2], [0.63, 0.886, z + 0.2], 0.009, B, { n: 4, part: 'wiperFront' });   // the wipers (a part: both blades come off together)
        // ---- the bullet mirrors on the front wings (mirrorL / mirrorR): chrome, the glass their back face, on stalks (the garage's on the
        //      doors in their place: K.deli, mounts.ogledala) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) { const part = sd < 0 ? 'mirrorL' : 'mirrorR', y0 = top(0.99, 0.52), y = y0 + 0.075, z = sd * 0.52;
          K.cyl([1.03, y, z], [0.95, y, z], 0.018, CH, { r2: 0.034, n: 6, capB: [0.42, 0.47, 0.54], part });
          K.bar([0.99, y0 - 0.01, z], [0.985, y - 0.02, z], 0.01, CH, { n: 4, part }); } });
        // ---- the flares over the wheels pushed to the corners (paint, riveted on) ----
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.31, 0.37, sd * 0.6, sd * 0.685, P, { n: 5 });
        // ---- the livery: a stripe along the sills, a roundel with the number on each (rear-hinged) door, its handle at the front edge (the
        //      garage's decals in the roundels' place, its doors' handles in the handles': K.deli, mounts.nalepke, vrata) ----
        D.side([[XA + 0.03, 0.32], [XB - 0.03, 0.32], [XB - 0.03, 0.385], [XA + 0.03, 0.385]], S, null, 0.006);
        K.deli('nalepke', () => { for (const sd of [-1, 1]) {
          const d = sd < 0 ? 'doorL' : 'doorR', dir = sd < 0 ? '-z' : 'z', z = sd * 0.651, ring = [];
          for (let i = 0; i < 12; i++) { const a = (sd > 0 ? i : -i) * Math.PI / 6; ring.push([0.1 + Math.cos(a) * 0.165, 0.6 + Math.sin(a) * 0.165, z]); }
          K.face(ring, WH, { host: d });
          K.number(0.1, 0.6, sd * 0.654, 0.19, { dir, w: 0.24, bg: WH, host: d }); } });
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.5, 0.75, sd * 0.652, 0.1, 0.022, CH, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [-0.36, 0.3, sd * 0.645], [-0.36, 0.84, sd * 0.645]);   // (suicide doors: hinged at the B-pillar)
        // ---- the bumpers: thin chrome blades, two overriders each ----
        for (const [part, x, s] of [['bumperF', 1.505, 1], ['bumperR', -1.5, -1]]) K.part(part, () => {
          K.box(x, 0.3, 0, 0.04, 0.06, 1.0, 0, CH);
          for (const sd of [-1, 1]) K.box(x + s * 0.008, 0.25, sd * 0.25, 0.045, 0.16, 0.05, 0, CH);
        });
        // ---- the tail: the lamps either side of its face (chrome rims), the exhaust's tip ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (parts of their own: the rim and the lit lens leave together)
          K.rect(-1.482, 0.47, sd * 0.45, 0.09, 0.17, CH, { dir: '-x', part: tp }); K.tailLamp(-1.484, 0.47, sd * 0.45, 0.07, 0.14, { host: tp }); } });
        const exG = K.deli('auspuh', () => K.exhaust(-1.545, 0.2, -0.16, 0.042, 0.2, { n: 8, part: 'body' }));   // (the garage's: mounts.auspuh)
        // ---- the engine lid ('trunk'): hinged under the rear window, propped open by 34 degrees on two stays; louvres in its upper half ----
        const H = [-1.157, 0.925], th = -34 * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th);
        const rot = (p) => { const dx = p[0] - H[0], dy = p[1] - H[1]; return [H[0] + dx * ct - dy * st, H[1] + dx * st + dy * ct, p[2]]; };
        const lidC = [[-1.157, 0.928], [-1.33, 0.743], [-1.435, 0.618]], LW = [0.3, 0.34, 0.355], T = 0.03;   // (the closed lid's crest line, its half widths)
        const nrm = (i) => { const a = lidC[Math.max(0, i - 1)], b = lidC[Math.min(2, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; };   // (outward: up and back)
        const ringAt = (i) => { const c = lidC[i], n = nrm(i), w = LW[i]; return [[c[0], c[1], -w], [c[0], c[1], w], [c[0] - n[0] * T, c[1] - n[1] * T, w * 0.98], [c[0] - n[0] * T, c[1] - n[1] * T, -w * 0.98]].map(rot); };
        K.part('trunk', () => {
          K.skin([0, 1, 2].map(ringAt), (k, e) => e === 2 ? K.shade(P, 0.7) : P, P, P);
          // the louvres: dark slots across the upper half (on its outer face, facing up and back)
          const n = nrm(0), a = lidC[0], b = lidC[1], N = [n[0] * ct - n[1] * st, n[0] * st + n[1] * ct], on = (t, z) => rot([a[0] + (b[0] - a[0]) * t + n[0] * 0.003, a[1] + (b[1] - a[1]) * t + n[1] * 0.003, z]);
          for (let i = 0; i < 5; i++) { const t0 = 0.14 + i * 0.16, t1 = t0 + 0.08, pts = [on(t0, -0.22), on(t0, 0.22), on(t1, 0.22), on(t1, -0.22)];
            const u = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]], v = [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]];
            K.face((u[1] * v[2] - u[2] * v[1]) * N[0] + (u[2] * v[0] - u[0] * v[2]) * N[1] >= 0 ? pts : pts.reverse(), B); }
          // the stays: from the lid's lower corners down to the bay's edge
          for (const sd of [-1, 1]) { const q = rot([lidC[2][0] + 0.03, lidC[2][1] + 0.01, sd * 0.3]); K.bar(q, [-1.425, 0.61, sd * 0.31], 0.01, CH, { n: 4 }); }
        }, { hinge: [[H[0], H[1], -0.3], [H[0], H[1], 0.3]] });
        K.part('body', () => K.deli('krilo', () => {}));   // (the garage's wing over the roof's back edge: mounts.krilo; none stock)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });   // (the garage's on the roof: mounts.streha ...; none stock)
        // (the garage's parts with nothing stock in their place: K.deli, mounts; the louvres on the rear window the body's, as the window)
        for (const id of ['aero', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'crte', 'soncni_pas', 'celjusti', 'zamasek']) K.deli(id, () => {});
        K.part('body', () => K.deli('zaluzije', () => {}));
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
        // ---- the twin in the open bay (the outer shell: in sight under the lid): its block, the cooling shroud, the air filter, the coil ----
        K.part('body', () => {
          K.box(-1.29, 0.26, 0, 0.2, 0.22, 0.5, 0, AL, null, true);                           // the crankcase, the finned sump
          K.box(-1.29, 0.48, 0.02, 0.2, 0.16, 0.44, 0, EB, null, true);                       // the cooling shroud over the cylinders
          K.cyl([-1.29, 0.64, -0.08], [-1.29, 0.7, -0.08], 0.115, CH, { n: 8, capA: null });   // the air filter, chrome
          K.box(-1.3, 0.64, 0.17, 0.09, 0.07, 0.1, 0, [0.72, 0.1, 0.08], null, true);        // the coil (red)
        });
        // ---- hinges: the front lid at the cowl ----
        K.hinge('hood', [0.63, 0.87, -0.45], [0.63, 0.87, 0.45]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a small plain cabin of its years: the rubber
        //      mat over the floor and its low tunnel, the toe board; the painted dash with the one round dial in front of the driver (its
        //      rim, the scale's ticks, the needle, the warning lamps beside it), the row of switches, the ashtray, the open shelf under it;
        //      the thin two-spoke wheel on its column; the two low seats and the bench behind in two-tone vinyl; on the tunnel the long
        //      lever, the hand brake and the two small levers behind it (the starter, the choke); the three pedals; the doors' cards (going
        //      with the doors); the roll hoop behind the seats; the luggage well (the spare lying in it, the fuel tank) ----
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), BK = [-1, 0, 0], DZ = -0.28;   // (DZ: the driver's side, left-hand drive; BK: facing back, towards the seats)
          const MAT = [0.17, 0.17, 0.18], VIN = [0.58, 0.14, 0.11], VIN2 = [0.86, 0.82, 0.71], IV = [0.9, 0.87, 0.77], BLK = [0.05, 0.05, 0.055], MET = [0.72, 0.73, 0.75], RED = [0.85, 0.12, 0.08];
          const F = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the floor: the black rubber mat from the toe board to the bench, the low tunnel up the middle (the cables and the rod to the
          // engine behind), the toe board under the cowl
          F([[-0.98, 0.225, 0.54], [0.68, 0.225, 0.54], [0.68, 0.225, -0.54], [-0.98, 0.225, -0.54]], MAT, [0, 1, 0], IN);
          K.box(-0.12, 0.2, 0, 1.56, 0.075, 0.14, 0, MAT, MAT, true, IN);
          F([[0.68, 0.225, -0.54], [0.68, 0.225, 0.54], [0.8, 0.46, 0.54], [0.8, 0.46, -0.54]], MAT, [-0.9, 0.45, 0], IN);
          // the dashboard: one pressing in the body's paint across the cabin, its face falling to the lip; in front of the driver the one
          // round dial in its chromed pod (the ivory face, the scale's ticks, the red needle), the two warning lamps beside it; in the
          // middle the row of ivory switches and the key; the ashtray's chromed lid on the top; under it the open shelf with its lip
          K.skin([-0.58, 0.58].map(z => [[0.66, 0.8], [0.5, 0.79], [0.47, 0.73], [0.485, 0.665], [0.66, 0.65]].map(([x, y]) => [x, y, z])), P, P, P, IN);
          { const y = 0.737, r = 0.052;
            K.cyl([0.53, y, DZ], [0.446, y, DZ], r + 0.012, P, inn({ n: 8, capA: null, capB: CH }));
            K.discX(0.4445, y, DZ, r, 8, IV, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              F([[0.443, y + sn * r * 0.68, DZ + c * r * 0.68 - sn * 0.004], [0.443, y + sn * r * 0.68, DZ + c * r * 0.68 + sn * 0.004], [0.443, y + sn * r * 0.94 + c * 0.004, DZ + c * r * 0.94], [0.443, y + sn * r * 0.94 - c * 0.004, DZ + c * r * 0.94]], BLK, BK, IN); }
            F([[0.4425, y - 0.005, DZ - 0.004], [0.4425, y + 0.005, DZ + 0.004], [0.4425, y + 0.038, DZ - 0.022]], RED, BK, IN);
            K.discX(0.472, 0.75, DZ + 0.105, 0.011, 6, RED, -1, IN); K.discX(0.472, 0.75, DZ + 0.14, 0.011, 6, [0.2, 0.62, 0.3], -1, IN); }
          for (const z of [-0.02, 0.035, 0.09]) K.bar([0.482, 0.735, z], [0.452, 0.722, z], 0.0065, IV, inn({ n: 3 }));
          K.discX(0.47, 0.745, 0.16, 0.014, 6, CH, -1, IN);
          K.bar([0.47, 0.745, 0.16], [0.445, 0.745, 0.16], 0.004, MET, inn({ n: 3 }));
          K.box(0.56, 0.798, 0, 0.07, 0.01, 0.11, 0, CH, CH, true, IN);
          K.box(0.6, 0.5, 0, 0.2, 0.014, 1.08, 0, MAT, MAT, false, IN);
          F([[0.5, 0.5, -0.54], [0.5, 0.5, 0.54], [0.495, 0.545, 0.54], [0.495, 0.545, -0.54]], P, BK, IN);
          // the steering wheel: big and thin, two spokes (the rim a skin round the column's axis, ivory as the switches), the hub with
          // its black horn push, the column into the dash
          { const C = [0.27, 0.8, DZ], ax = [0.9, -0.435], R = 0.17, rr = 0.011, e2 = [-ax[1], ax[0]], N = K.hi ? 10 : 8;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, IV, null, null, IN);
            for (const a of [0, Math.PI]) K.bar(at(a, 0.03, 0.035), at(a, R - rr, 0), 0.009, IV, inn({ n: 3 }));
            K.cyl(at(0, 0, 0.012), at(0, 0, 0.055), 0.036, IV, inn({ n: 6, capA: BLK }));
            K.cyl(at(0, 0, 0.055), at(0, 0, 0.25), 0.017, [0.3, 0.3, 0.32], inn()); }
          // the two low seats on their runners: the cushion and the back red vinyl, the sides and the back's middle panel ivory (no
          // higher than the old seats' backs: the roof's room to cave in, crash.test.mjs); the bench behind the same
          for (const sd of [-1, 1]) { const z = sd * 0.28, x0 = -0.22;
            K.box(x0, 0.225, z, 0.36, 0.105, 0.3, 0, BLK, BLK, true, IN);
            K.box(x0, 0.33, z, 0.44, 0.13, 0.42, 0, VIN2, VIN, true, IN);
            K.plate([[x0 - 0.19, 0.44, z - 0.2], [x0 - 0.19, 0.44, z + 0.2], [x0 - 0.315, 0.97, z + 0.185], [x0 - 0.315, 0.97, z - 0.185]], 0.09, VIN, IN);
            K.plate([[x0 - 0.172, 0.5, z - 0.12], [x0 - 0.172, 0.5, z + 0.12], [x0 - 0.262, 0.89, z + 0.11], [x0 - 0.262, 0.89, z - 0.11]], 0.04, VIN2, IN); }
          K.box(-0.78, 0.31, 0, 0.34, 0.13, 0.94, 0, VIN2, VIN, true, IN);
          K.plate([[-0.9, 0.42, -0.47], [-0.9, 0.42, 0.47], [-0.99, 0.83, 0.45], [-0.99, 0.83, -0.45]], 0.09, VIN, IN);
          K.plate([[-0.882, 0.47, -0.36], [-0.882, 0.47, 0.36], [-0.953, 0.79, 0.35], [-0.953, 0.79, -0.35]], 0.04, VIN2, IN);
          // the tunnel's furniture: the long lever (its rubber gaiter, the rod, the black knob), the hand brake between the seats, behind
          // it the two small levers (the starter, the choke)
          K.cyl([0.14, 0.275, 0], [0.14, 0.325, 0], 0.04, BLK, inn({ n: 5, r2: 0.014 }));
          K.bar([0.14, 0.32, 0], [0.03, 0.58, 0], 0.008, MET, inn());
          K.box(0.03, 0.57, 0, 0.042, 0.042, 0.042, 0, BLK, BLK, true, IN);
          K.bar([-0.3, 0.28, 0], [-0.1, 0.385, 0], 0.01, MET, inn());
          K.cyl([-0.1, 0.385, 0], [-0.03, 0.42, 0], 0.015, BLK, inn({ n: 5 }));
          for (const z of [-0.035, 0.035]) K.bar([-0.42, 0.275, z], [-0.39, 0.345, z], 0.006, IV, inn({ n: 3 }));
          // the pedals: three small pads on the toe board
          for (const dz of [-0.085, 0, 0.085]) F([[0.69, 0.27, DZ + dz - 0.026], [0.69, 0.27, DZ + dz + 0.026], [0.725, 0.345, DZ + dz + 0.026], [0.725, 0.345, DZ + dz - 0.026]], [0.4, 0.4, 0.42], [-0.9, 0.45, 0], IN);
          // the doors' cards (inside each door, going with it; the doors hinged at the back): a flat panel in the two vinyls, the
          // chromed pull at the front edge, the window's crank, the pocket along the bottom
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.608, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.13, 0.55, z, 0.9, 0.44, VIN2, Object.assign({ dir }, oo));
            K.rect(0.13, 0.62, z - sd * 0.003, 0.82, 0.2, VIN, Object.assign({ dir }, oo));
            K.box(0.1, 0.36, z - sd * 0.022, 0.6, 0.1, 0.04, 0, VIN, BLK, true, oo);
            K.bar([0.5, 0.7, z - sd * 0.006], [0.38, 0.7, z - sd * 0.03], 0.008, CH, { n: 3, inner: true, host });
            K.bar([0.22, 0.6, z - sd * 0.004], [0.17, 0.56, z - sd * 0.035], 0.007, CH, { n: 3, inner: true, host }); }
        }
        K.cage([[[-0.5, 0.3, -0.52], [-0.5, 1.1, -0.44]], [[-0.5, 1.1, -0.44], [-0.5, 1.1, 0.44]], [[-0.5, 1.1, 0.44], [-0.5, 0.3, 0.52]], [[-0.5, 1.08, -0.4], [-0.95, 0.62, -0.42]], [[-0.5, 1.08, 0.4], [-0.95, 0.62, 0.42]]], 0.022, [0.85, 0.86, 0.88]);
        K.tyre(1.12, 0.36, -0.12, { axis: 'y', inner: true, part: 'body' });
        K.box(1.0, 0.3, 0.33, 0.3, 0.32, 0.22, 0, [0.42, 0.43, 0.45], null, false, { inner: true, part: 'body' });
        // ---- the engine bay (the inner block: seen once the lid opens or is off), round the twin's block and shroud of the outer shell:
        //      the crankcase's cooling fins, the fan with its dynamo and belt on the left end, the valve cover on the head, the carburettor
        //      under the filter, the plugs, the coil's and the distributor's leads, the exhaust's two pipes on the right, the battery, the
        //      air duct and the heater's hose to the firewall. An air-cooled twin: no radiator, no coolant. All of it under the closed lid (its crest 0.67 at x -1.39, 0.89 at -1.19) ----
        { const o = { inner: true, part: 'body' }, c = (n, x) => Object.assign({ n }, o, x), CAST = [0.5, 0.51, 0.53], ST = [0.3, 0.3, 0.32], BLK = [0.05, 0.05, 0.055], RUB = [0.09, 0.09, 0.1], IRON = [0.36, 0.25, 0.19], LEAD = [0.13, 0.12, 0.12], YEL = [0.86, 0.72, 0.2];
          const pipe = (pts, r, col, n = 5) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, col, c(n)); };
          // the crankcase: the fins round its back and its ends, the head's flange; Visoki: the rubber mounts on the bay's floor
          for (const y of K.hi ? [0.285, 0.315, 0.345, 0.375, 0.405] : [0.29, 0.33, 0.37]) K.box(-1.29, y, 0, 0.226, 0.009, 0.524, 0, CAST, CAST, true, o);
          K.box(-1.29, 0.452, 0, 0.216, 0.022, 0.514, 0, ST, ST, true, o);
          if (K.hi) for (const sd of [-1, 1]) K.box(-1.29, 0.242, sd * 0.19, 0.09, 0.03, 0.07, 0, RUB, RUB, true, o);
          // the cooling fan on the left end: its drum on the shroud, the dynamo through its middle, the two pulleys and the belt
          { const X = -1.29, Y = 0.56, y2 = 0.35, z = -0.306;
            K.cyl([X, Y, -0.198], [X, Y, -0.236], 0.082, EB, c(8, { capA: null, capB: [0.24, 0.24, 0.25] }));
            K.cyl([X, Y, -0.236], [X, Y, -0.297], 0.046, ST, c(8, { capA: null, capB: CAST }));
            K.cyl([X, Y, -0.297], [X, Y, -0.315], 0.04, AL, c(8, { capA: null, capB: AL }));
            K.cyl([X, y2, -0.25], [X, y2, -0.315], 0.056, ST, c(8, { capA: null, capB: AL }));
            K.bar([X - 0.053, y2, z], [X - 0.04, Y, z], 0.0065, BLK, c(4)); K.bar([X + 0.053, y2, z], [X + 0.04, Y, z], 0.0065, BLK, c(4));
            if (K.hi) for (const y of [y2, Y]) K.cyl([X, y, -0.315], [X, y, -0.323], 0.013, CH, c(5, { capA: null }));
            if (K.hi) for (let i = 0; i < 6; i++) { const q = i / 6 * Math.PI * 2, u = Math.cos(q), v = Math.sin(q);   // (the drum's cooling slots)
              K.face([[X + u * 0.054 - v * 0.005, Y + v * 0.054 + u * 0.005, -0.2375], [X + u * 0.054 + v * 0.005, Y + v * 0.054 - u * 0.005, -0.2375], [X + u * 0.076 + v * 0.007, Y + v * 0.076 - u * 0.007, -0.2375], [X + u * 0.076 - v * 0.007, Y + v * 0.076 + u * 0.007, -0.2375]], BLK, o); } }
          // the head's valve cover at the back of the shroud: ribbed, its two nuts, the oil filler's cap; the plugs above it, their caps
          K.box(-1.4, 0.492, 0.115, 0.036, 0.092, 0.22, 0, AL, CAST, true, o);
          for (const z of K.hi ? [0.045, 0.08, 0.15, 0.185] : [0.06, 0.17]) K.box(-1.4205, 0.505, z, 0.009, 0.066, 0.012, 0, CAST, CAST, true, o);
          K.cyl([-1.416, 0.538, 0.115], [-1.428, 0.538, 0.115], 0.02, BLK, c(6, { capA: null }));
          for (const z of [0.045, 0.2]) { K.cyl([-1.365, K.hi ? 0.652 : 0.636, z], [-1.365, 0.668, z], 0.011, BLK, c(5, { capA: null })); if (K.hi) K.cyl([-1.365, 0.636, z], [-1.365, 0.652, z], 0.013, [0.9, 0.9, 0.87], c(5, { capA: null })); }   // (Visoki: the white insulators)
          // the ignition: the distributor with its cap on the shroud's front corner, the leads to the plugs, the coil's lead and wires
          if (K.hi) K.cyl([-1.222, 0.638, 0.04], [-1.222, 0.672, 0.04], 0.026, ST, c(6, { capA: null, capB: null }));
          K.cyl([-1.222, K.hi ? 0.672 : 0.638, 0.04], [-1.222, 0.702, 0.04], 0.029, IRON, c(6, { r2: 0.021, capA: null }));
          pipe([[-1.222, 0.7, 0.03], [-1.29, 0.722, 0.046], [-1.365, 0.667, 0.045]], 0.0045, LEAD, 3);
          pipe([[-1.222, 0.7, 0.052], [-1.26, 0.728, 0.105], [-1.362, 0.692, 0.105], [-1.365, 0.667, 0.2]], 0.0045, LEAD, 3);
          pipe([[-1.222, 0.702, 0.04], [-1.225, 0.735, 0.1], [-1.27, 0.71, 0.155]], 0.0045, LEAD, 3);
          K.cyl([-1.3, 0.71, 0.17], [-1.3, 0.722, 0.17], 0.02, BLK, c(6, { capA: null }));
          // the carburettor at the back under the filter: its body and float bowl, the elbow over the shroud's edge, the pipe to the head
          K.deli('filter_zraka', () => {
            K.cyl([-1.405, 0.505, -0.13], [-1.405, 0.56, -0.13], 0.021, CAST, c(6));
            if (K.hi) K.cyl([-1.4, 0.468, -0.13], [-1.4, 0.505, -0.13], 0.017, AL, c(6, { capB: null }));
            K.box(-1.403, 0.497, -0.172, 0.036, 0.05, 0.045, 0, AL, CAST, true, o);
            pipe([[-1.4, 0.556, -0.13], [-1.385, 0.632, -0.12], [-1.35, 0.662, -0.1]], 0.021, RUB);
            pipe([[-1.405, 0.53, -0.112], [-1.405, 0.53, 0.008]], 0.014, CAST);
            if (K.hi) { K.cyl([-1.29, 0.7, -0.08], [-1.29, 0.712, -0.08], 0.013, ST, c(5, { capA: null })); K.bar([-1.29, 0.708, -0.1], [-1.29, 0.708, -0.06], 0.004, ST, c(3)); K.cyl([-1.29, 0.662, -0.08], [-1.29, 0.672, -0.08], 0.118, ST, c(8, { capA: null, capB: null }));
              pipe([[-1.41, 0.545, -0.155], [-1.39, 0.6, -0.25], [-1.25, 0.585, -0.335], [-1.16, 0.5, -0.3]], 0.004, BLK, 3); } });   // (the wing nut and the band on the filter, the throttle's cable to the firewall)
          // the fuel pump on the block's front left corner, its pipe across the back; Visoki: the oil's dipstick
          K.box(-1.35, 0.4, -0.272, 0.05, 0.05, 0.036, 0, AL, CAST, true, o);
          K.cyl([-1.35, 0.45, -0.274], [-1.35, 0.472, -0.274], 0.02, ST, c(6, { capA: null }));
          pipe([[-1.36, 0.455, -0.29], [-1.412, 0.48, -0.25], [-1.41, 0.51, -0.193]], 0.005, YEL, 3);
          if (K.hi) { pipe([[-1.402, 0.44, 0.235], [-1.405, 0.56, 0.252]], 0.004, CH, 3); K.cyl([-1.405, 0.555, 0.252], [-1.405, 0.578, 0.252], 0.009, YEL, c(4, { capA: null })); }
          // the exhaust on the right: the two short pipes out of the head's end into the collector, down through the floor; the heat shield
          K.deli('turbo', () => {
            for (const x of [-1.34, -1.24]) { K.box(x, 0.4, 0.262, 0.056, 0.05, 0.02, 0, ST, ST, true, o); pipe([[x, 0.425, 0.27], [x, 0.415, 0.325], [x === -1.34 ? -1.31 : -1.27, 0.34, 0.345]], 0.017, IRON); }
            K.cyl([-1.29, 0.365, 0.345], [-1.29, 0.255, 0.335], 0.036, IRON, c(6, { r2: 0.026, capB: null }));
            K.plate([[-1.37, 0.455, 0.29], [-1.21, 0.455, 0.29], [-1.21, 0.44, 0.385], [-1.37, 0.44, 0.385]], 0.006, [0.55, 0.55, 0.57], o); });
          // the battery on the floor on the left: the case, its lid, the terminals, the strap over it, its leads
          K.deli('akumulator', () => {
            K.box(-1.26, 0.25, -0.46, 0.2, 0.15, 0.13, 0, BLK, BLK, true, o); K.box(-1.26, 0.4, -0.46, 0.206, 0.022, 0.136, 0, [0.16, 0.16, 0.18], [0.16, 0.16, 0.18], true, o);
            for (const [x, col] of [[-1.33, [0.72, 0.1, 0.08]], [-1.19, ST]]) K.cyl([x, 0.422, -0.46], [x, 0.442, -0.46], 0.014, col, c(5, { capA: null }));
            K.box(-1.26, 0.421, -0.46, 0.03, 0.006, 0.142, 0, CH, CH, true, o);
            pipe([[-1.33, 0.44, -0.46], [-1.34, 0.462, -0.38], [-1.35, 0.42, -0.29]], 0.007, [0.62, 0.09, 0.07], 3);
            pipe([[-1.19, 0.44, -0.46], [-1.168, 0.48, -0.44]], 0.007, BLK, 3);
            if (K.hi) for (const x of [-1.295, -1.225]) for (const z of [-0.485, -0.435]) K.face([[x - 0.011, 0.4235, z + 0.011], [x + 0.011, 0.4235, z + 0.011], [x + 0.011, 0.4235, z - 0.011], [x - 0.011, 0.4235, z - 0.011]], YEL, o); });   // (Visoki: the cells' caps)
          // to the firewall: the cooling air's rubber duct out of the shroud, the heater's hose from its right end; on the firewall the
          // voltage regulator, the fuse box, the loom between them
          K.box(-1.175, 0.5, 0, 0.034, 0.12, 0.3, 0, RUB, RUB, true, o);
          if (K.hi) for (const y of [0.53, 0.56, 0.59]) K.box(-1.175, y, 0, 0.04, 0.008, 0.308, 0, BLK, BLK, true, o);
          pipe([[-1.29, 0.56, 0.236], [-1.28, 0.572, 0.33], [-1.23, 0.6, 0.41], [-1.158, 0.62, 0.43]], 0.03, [0.62, 0.6, 0.55], K.hi ? 7 : 5);
          K.box(-1.17, 0.66, -0.36, 0.024, 0.085, 0.1, 0, ST, ST, true, o); K.box(-1.17, 0.67, -0.2, 0.024, 0.06, 0.12, 0, YEL, YEL, true, o);
          if (K.hi) for (const z of [-0.24, -0.213, -0.187, -0.16]) K.rect(-1.1825, 0.7, z, 0.01, 0.038, [0.72, 0.1, 0.08], Object.assign({ dir: '-x' }, o));
          pipe([[-1.168, 0.652, -0.44], [-1.168, 0.645, -0.1], [-1.168, 0.72, 0.1], [-1.25, 0.712, 0.158]], 0.006, BLK, 3);
          if (K.hi) pipe([[-1.168, 0.652, -0.36], [-1.2, 0.62, -0.32], [-1.27, 0.585, -0.29]], 0.006, BLK, 3);
          // in the front well: the fuel tank's filler neck and cap, the brake fluid's reservoir by the cowl with its pipe
          K.cyl([0.94, 0.62, 0.33], [0.94, 0.65, 0.33], 0.034, ST, c(6, { capA: null, capB: null })); K.cyl([0.94, 0.65, 0.33], [0.94, 0.664, 0.33], 0.042, BLK, c(6, { capA: null }));
          K.box(0.86, 0.52, -0.32, 0.07, 0.06, 0.09, 0, [0.88, 0.84, 0.7], [0.88, 0.84, 0.7], true, o); K.cyl([0.86, 0.58, -0.32], [0.86, 0.598, -0.32], 0.026, BLK, c(6, { capA: null }));
          if (K.hi) pipe([[0.86, 0.525, -0.3], [0.88, 0.4, -0.28], [0.86, 0.3, -0.25]], 0.005, ST, 3);
        }
        // ---- the underbody (the inner block; seen from below on the garage's lift): a rear-engined little car's: the pressed floor with
        //      its ribs, the sills' rails and the open tunnel down the middle (the gear rod, the heater's tube, the hand brake's cables; no
        //      propshaft), in front the transverse leaf spring that is the lower arm too, the steering box with its rods, at the back the
        //      gearbox with the differential ahead of the engine, the two short half shafts, the trailing arms, the engine's tin with the
        //      finned sump, the silencer across under the tail. No radiator, no hoses ----
        { const A = K.arches, xr0 = A[1].x - A[1].half, xr1 = A[1].x + A[1].half, xf0 = A[0].x - A[0].half, xf1 = A[0].x + A[0].half, wn = K.hw - 0.12, XA = A[1].x, XF = A[0].x, hi = K.hi;
          const Y0 = 0.212, TW = 0.068, TY = 0.268, YR = 0.3, YE = 0.247, WC = 0.6, DN = [0, -1, 0], DZ = -0.28, PAN = [0.1, 0.1, 0.105], TIN = [0.15, 0.15, 0.16];
          const F = (pts, col, out, x) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, x); };
          K.part('body', () => {
            const pan = (x0, x1, z0, z1, y, col, w1, y1) => { const k = w1 == null ? 1 : w1; F([[x0, y, z0], [x1, y1 == null ? y : y1, z0 * k], [x1, y1 == null ? y : y1, z1 * k], [x0, y, z1]], col || PAN, DN); };   // (w1: the far end's width over the near one's)
            const wx = (x, z0, z1, y0, y1, d) => F([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], PAN, [d, 0, 0]), wz = (z, x0, x1, y0, y1, d) => F([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], PAN, [0, 0, d]);
            // the floor either side of the tunnel, the tunnel, the front well's floor between the wheels and under the nose
            for (const s of [-1, 1]) { pan(xr1, xf0, s * TW, s * WC, Y0); wz(s * TW, xr1, 0.66, Y0, TY, -s); }
            pan(xr1, 0.66, -TW, TW, TY); wx(0.66, -TW, TW, Y0, TY, -1); pan(0.66, xf0, -TW, TW, Y0);
            pan(xf0, xf1, -wn, wn, Y0); pan(xf1, 1.47, -0.575, 0.575, 0.226, PAN, 0.8, 0.25);
            // over the gearbox under the bench, then the engine's tin (it closes the bay round the block) out to the tail
            for (const s of [-1, 1]) wx(xr1, s * TW, s * wn, Y0, YR, -1);
            wx(xr1, -TW, TW, TY, YR, -1); pan(xr0, xr1, -wn, wn, YR); wx(xr0, -wn, wn, YE, YR, 1);
            pan(xr0, -1.4, -0.585, 0.585, YE, TIN, 0.93); pan(-1.4, -1.465, -0.544, 0.544, YE, TIN, 0.88, 0.262);
          }, { noCrush: true, inner: true });
          const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), nb = hi ? 5 : 4, nt = hi ? 4 : 3;   // (the bars' sides)
          const ST = [0.2, 0.2, 0.22], ST2 = [0.33, 0.33, 0.36], AL = [0.6, 0.61, 0.64], AL2 = [0.48, 0.49, 0.52], EX = [0.44, 0.32, 0.24], SL = [0.5, 0.5, 0.52], CU = [0.5, 0.38, 0.22], RB = [0.07, 0.07, 0.08];
          const strap = (x0, x1, z0, z1, y, col) => F([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, DN, o), run = (pts, r, col, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, col, ob(n)); };
          // a box hung under the floor without its hidden top: its bottom and the two sides along its longer edge, with e the two ends too
          const hang = (cx, y, cz, lx, h, wz, col, e) => { const x0 = cx - lx / 2, x1 = cx + lx / 2, z0 = cz - wz / 2, z1 = cz + wz / 2, lz = wz > lx, Y = y + h; strap(x0, x1, z0, z1, y, col);
            const X = (x, d) => F([[x, y, z0], [x, y, z1], [x, Y, z1], [x, Y, z0]], col, [d, 0, 0], o), Z = (z, d) => F([[x0, y, z], [x1, y, z], [x1, Y, z], [x0, Y, z]], col, [0, 0, d], o);
            if (lz || e) { X(x0, -1); X(x1, 1); } if (!lz || e) { Z(z0, -1); Z(z1, 1); } };
          const plug = (x, y, z, r, col) => F([0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(i * Math.PI / 3) * r, y - 0.003, z + Math.sin(i * Math.PI / 3) * r]), col, DN, o);   // (a plug or a bolt's head: flat, just under what it sits in)
          // the floor's pressings: the sills' rails with the jacking sockets, a cross member under the seats, the ribs along; Visoki: more ribs, the drain plugs
          for (const s of [-1, 1]) { hang(0.07, 0.2, s * 0.572, 1.16, 0.013, 0.055, ST); hang(0.02, 0.198, s * 0.322, 0.075, 0.015, 0.44, ST);
            for (const x of [-0.42, 0.5]) hang(x, 0.19, s * 0.572, 0.05, 0.011, 0.045, ST2);
            for (const z of hi ? [0.16, 0.27, 0.38, 0.49] : [0.21, 0.43]) { strap(-0.46, -0.05, s * z - 0.014, s * z + 0.014, Y0 - 0.002, ST); strap(0.09, 0.6, s * z - 0.014, s * z + 0.014, Y0 - 0.002, ST); }
            if (hi) for (const x of [-0.5, 0.64]) plug(x, Y0, s * 0.36, 0.022, RB); }
          // in the tunnel: the gear rod to the box, the heater's tube, the hand brake's two cables, out to the rear hubs
          K.bar([0.12, 0.24, -0.022], [-0.6, 0.245, -0.012], 0.009, ST2, ob(nt)); K.bar([0.6, 0.246, 0.04], [-0.56, 0.246, 0.04], 0.02, AL2, ob(nb));
          for (const s of [-1, 1]) run([[-0.52, 0.226, s * 0.012 - 0.03], [-0.82, 0.225, s * (wn - 0.02)]], 0.004, RB, 3);
          if (hi) for (const x of [-0.35, 0.1, 0.45]) hang(x, 0.215, 0, 0.022, 0.006, 0.134, ST2);   // (the straps across it)
          // the front: the transverse leaf spring, clamped under the floor in the middle, its eyes at the kingpins
          for (const [y, l, w] of hi ? [[0.196, 0.94, 0.056], [0.187, 0.7, 0.054], [0.178, 0.45, 0.052]] : [[0.194, 0.94, 0.056], [0.18, 0.55, 0.052]]) hang(XF, y, 0, w, 0.008, l, y > 0.19 ? ST2 : ST);
          for (const s of [-1, 1]) { hang(XF, 0.162, s * 0.1, 0.085, 0.05, 0.035, ST); K.cyl([XF, 0.33, s * 0.487], [XF, 0.176, s * 0.487], 0.019, ST2, ob(nb, { capA: null }));
            K.bar([XF + 0.075, 0.2, s * 0.485], [XF + 0.075, 0.33, s * 0.487], 0.016, AL2, ob(nt));   // (the damper, outside the well's side)
            if (hi) { for (const dx of [-0.034, 0.034]) plug(XF + dx, 0.162, s * 0.1, 0.008, AL); K.cyl([XF - 0.032, 0.2, s * 0.44], [XF + 0.032, 0.2, s * 0.44], 0.014, RB, ob(4, { capA: null, capB: null })); } }
          // the steering: the box on the driver's side, the idler across from it, the three rods to the hubs' arms
          { const x = 0.84, y = 0.186; hang(x + 0.01, 0.182, DZ, 0.085, 0.032, 0.07, AL2, 1); hang(x, 0.19, -DZ, 0.05, 0.024, 0.05, ST);
            for (const s of [-1, 1]) { K.bar([x, y + 0.004, s * 0.28], [x - 0.07, y, s * 0.2], 0.011, ST2, ob(nt)); K.bar([x - 0.07, y, s * 0.2], [XF - 0.1, 0.205, s * 0.47], 0.008, ST2, ob(nt)); if (hi) K.cyl([x - 0.07, y + 0.012, s * 0.2], [x - 0.07, y - 0.013, s * 0.2], 0.014, RB, ob(4, { capA: null })); }
            K.bar([x - 0.07, y, -0.2], [x - 0.07, y, 0.2], 0.008, ST2, ob(nt)); }
          // the nose: the round pressing under the spare wheel, the tow eye; Visoki: its drain
          F([0, 1, 2, 3, 4, 5, 6, 7].map(i => [1.2 + Math.cos(i * Math.PI / 4) * 0.092, Y0 - 0.003, -0.12 + Math.sin(i * Math.PI / 4) * 0.13]), ST, DN, o);
          hang(1.43, 0.222, 0.3, 0.06, 0.022, 0.016, ST2); if (hi) plug(1.2, Y0 - 0.003, -0.12, 0.022, RB);
          // the brake pipes along the floor and to the wheels, the fuel pipe from the tank to the pump on the block
          run([[0.86, 0.206, -0.2], [0.7, 0.206, -0.105], [-0.53, 0.206, -0.105], [-0.74, 0.292, -0.2], [-0.8, 0.27, 0.12 - wn]], 0.004, CU, 3); K.bar([-0.74, 0.292, -0.2], [-0.8, 0.27, wn - 0.1], 0.004, CU, ob(3));
          for (const s of [-1, 1]) K.bar([0.86, 0.206, -0.2], [0.93, 0.206, s * 0.46], 0.004, CU, ob(3));
          run([[1.0, 0.207, 0.33], [0.72, 0.206, 0.105], [-0.53, 0.206, 0.105], [-1.13, 0.285, 0.15]], 0.005, AL2, 3); if (hi) run([[-1.17, 0.242, 0.15], [-1.18, 0.24, -0.29], [-1.34, 0.243, -0.285]], 0.005, AL2, 3);
          if (hi) for (const s of [-1, 1]) for (const x of [-0.3, 0.2, 0.55]) strap(x - 0.008, x + 0.008, s * 0.105 - 0.013, s * 0.105 + 0.013, 0.2005, RB);   // (their clips)
          // the gearbox with the differential ahead of the engine: the bell housing, the ribbed case, the nose with the gear rod's joint
          { const y = 0.262, n = hi ? 10 : 8; K.cyl([-1.19, y, 0], [-1.09, y, 0], 0.098, AL2, ob(n, { r2: 0.082, capA: null, capB: null })); K.cyl([-1.09, y, 0], [-0.77, y, 0], 0.08, AL, ob(n, { capA: null, capB: AL2 }));
            K.cyl([-0.77, y, 0], [-0.63, y - 0.005, 0], 0.052, AL2, ob(hi ? 8 : 6, { r2: 0.038, capA: null })); if (hi) K.cyl([-0.63, 0.252, -0.006], [-0.59, 0.247, -0.01], 0.02, RB, ob(4, { capA: null }));
            for (const x of hi ? [-1.05, -1.01, -0.97, -0.79] : [-1.03, -0.97]) hang(x, 0.176, 0, 0.01, 0.02, 0.1, AL2);
            if (hi) { plug(-0.91, 0.183, 0, 0.016, ST2); } }
          // each side: the differential's flange, the short half shaft between its rubber boots, the trailing arm on its two bushes with the spring's cup, the damper
          for (const s of [-1, 1]) { const z1 = wn - 0.01;
            K.cyl([XA, 0.262, s * 0.07], [XA, 0.262, s * 0.115], 0.056, AL2, ob(hi ? 8 : 5, { capA: null })); K.cyl([XA, 0.262, s * 0.115], [XA, 0.262, s * 0.17], 0.042, RB, ob(hi ? 8 : 5, { r2: 0.024, capA: null, capB: null }));
            K.bar([XA, 0.262, s * 0.165], [XA, 0.26, s * z1], 0.015, ST2, ob(nb)); K.cyl([XA, 0.26, s * (z1 - 0.075)], [XA, 0.26, s * z1], 0.024, RB, ob(hi ? 7 : 5, { r2: 0.04, capA: null, capB: null }));
            F([[-0.6, 0.204, s * 0.2], [-0.6, 0.204, s * 0.44], [XA - 0.06, 0.2, s * z1], [XA - 0.09, 0.2, s * (z1 - 0.1)], [XA + 0.03, 0.2, s * (z1 - 0.15)]], ST, DN, o);
            K.bar([-0.59, 0.21, s * 0.2], [XA - 0.08, 0.207, s * (z1 - 0.1)], 0.016, ST2, ob(nt)); K.bar([-0.59, 0.21, s * 0.44], [XA - 0.06, 0.207, s * z1], 0.016, ST2, ob(nt));
            for (const z of [0.2, 0.44]) K.cyl([-0.585, 0.212, s * z - 0.028], [-0.585, 0.212, s * z + 0.028], 0.022, RB, ob(nt, { capA: null, capB: null }));
            K.cyl([XA, 0.21, s * (z1 - 0.07)], [XA, 0.19, s * (z1 - 0.07)], 0.045, ST2, ob(hi ? 7 : 5, { r2: 0.034, capA: null })); K.bar([XA - 0.09, 0.21, s * (z1 - 0.06)], [XA - 0.12, 0.31, s * (z1 - 0.09)], 0.017, AL2, ob(nb)); }
          // the engine: its cross member either side of the bell housing, the finned sump with its drain plug, the bolts of the tin
          for (const s of [-1, 1]) hang(-1.165, 0.213, s * 0.26, 0.045, 0.034, 0.34, ST);
          hang(-1.29, 0.232, 0, 0.215, 0.03, 0.49, AL, 1); for (const z of hi ? [-0.2, -0.15, -0.1, 0.1, 0.15, 0.2] : [-0.19, -0.12, 0.12, 0.19]) hang(-1.29, 0.224, z, 0.2, 0.009, 0.01, AL2);
          if (hi) { plug(-1.225, 0.232, -0.05, 0.016, ST2); for (const s of [-1, 1]) for (const x of [-1.2, -1.38]) plug(x, YE, s * 0.42, 0.01, AL2); }
          // the exhaust: the collector's pipe into the silencer across under the tail, the tip straight out of it (above: 'auspuh'). Under a garage's exhaust the
          // same triangles (a visible part leaves the inner block's count as it is: tests/deli.test.js): the silencer shrinks into the garage's drum
          { const sx = exG ? -1.275 : -1.4, sy = 0.185, z0 = exG ? -0.07 : -0.215, z1 = exG ? 0.035 : 0.235, r = exG ? 0.045 : 0.048;
            run([[-1.29, 0.258, 0.335], [-1.3, 0.215, 0.325], [sx, sy, z1 - 0.03]], 0.024, EX, nb); K.cyl([sx, sy, z0], [sx, sy, z1], r, SL, ob(hi ? 10 : 8));
            for (const q of [0.2, 0.8]) hang(sx, sy + 0.03, z0 + (z1 - z0) * q, 0.02, 0.034, 0.025, RB);
            if (hi) for (const q of [0.12, 0.88]) K.cyl([sx, sy, z0 + (z1 - z0) * q - 0.006], [sx, sy, z0 + (z1 - z0) * q + 0.006], r + 0.003, ST2, ob(8, { capA: null, capB: null })); }
        }
      },
    },
  });
})();
