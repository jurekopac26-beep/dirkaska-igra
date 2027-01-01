/* Vehicle 'sakal' — ŠAKAL D: a modern professional drift coupe (invented; no real model). Signature features: 1) the wide bolted-on
   arches front and rear, dark, the dark skirts between them, 2) the big black wing high over the boot lid on two tall uprights, with big
   endplates, 3) the low front bumper with a wide mouth, the splitter and the dive planes on its corners, the slim lamps over it, 4) the
   dark vent in the middle of the long bonnet, 5) the livery: the paint over the top, a dark side from the door back, the start number on
   the roof and on both doors, 6) the tail: slim lamps on the corners, a dark bar between them, the finned diffuser, one big pipe, the
   orange tow strap. L 4.50 W 2.00 H 1.28, wheelbase 2.58, overhangs F 0.98 R 0.94 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'sakal', name: 'ŠAKAL D', cat: 'sportni', ord: 7, drive: 'FR',
    desc: 'Sodoben tekmovalni drift kupe: široki blatniki, veliko krilo in velik zasuk koles.',
    // the FR layer turned up for sliding: a big slide for the same turn (tv), held long (out), swung round by the power (pwr) and by a
    // lift (liftP); a tight lock (rmin, w; steerMax: the wheels' angle, 40 % over the SOKOL R's). spinK at the roster's 0.3 (above 300
    // W/kg: else the rear wheels would spin all the time; the slide comes from pwr). The best of the fleet in the driving school's
    // drift. Short gears: the redline in sixth is at 257 km/h. No speed limiter: the drag alone (cDrag 0.56, the wide body and the big
    // wing) holds the top speed there, so the engine's upgrades take it on (263 / 270 / 277 km/h)
    phys: { mass: 1350, a: 1.26, b: 1.32, kI: 1.15, kw: 560, redline: 8200, idle: 950, gears: [2.9, 2.05, 1.58, 1.28, 1.07, 0.92], final: 4.45, rw: 0.34, cDrag: 0.56, len: 4.5, wid: 2.0, steerMax: 0.87,
      tracK: 1.1, brakeK: 1.08, spinK: 0.3 },
    arc: { amax: 1.76, kv: 2.0, rmin: 3.9 },
    csp: { bx: 0.18, coast: -0.035, thr: 0.04, liftP: 0.18, pwr: 0.16, out: 1.5, turn: 1.08, w: 1.04, tv: 1.25 },
    stats: { power: 10, grip: 7, weight: 6, drift: 10 },
    price: 180000, pk: 'unl', field: ['sakal'],
    sipe: [{ id: 'W', g: 0, lx: 0.24, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.64, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.06, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.06, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.28, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.28, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i6', hz: 1.1, turbo: 1, loud: 1.15 },
    expect: { t100: [3.05, 3.45], vmax: [246, 262], latG: [2.2, 2.3], d100: [21.6, 23.4] },   // (measured 3.27 / 257 / 2.25 / 22.1)
    partNames: { splitter: 'front splitter', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the race set (the wing a part of its own) and its own: the splitter under the nose, each head lamp and each tail lamp a part of its own
    parts: { set: 'race', ht: 1.28, y0: 0.2,
      extra: {
        splitter: { z: 0, th: 0.45, m: 3, rW: 0.42, h: 0.04, lx: 0.98, lz: 0, y: 0.18 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.6, y: 0.5 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.6, y: 0.5 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.64, y: 0.78 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.64, y: 0.78 },
      },
      over: { trunk: { lx: -0.91, y: 0.86 },
        quarterL: { h: 0.11 }, quarterR: { h: 0.11 }, wing: { h: 0.13 } } },   // (the pieces' real thickness lying on the road: a quarter with its flare, the wing with its uprights and endplates)   // (the boot lid: the short deck behind the rear glass)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's trailing edge, in the wing's part (in place of the
    // big wing on its uprights); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.21, w: 0.84, front: -1.76, part: 'wing' },
      zarometi: { x: 2.243, y0: 0.5, lean: 0, zc: 0.6, yc: 0.5, s: 0.34, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
      // the kit round the foot of the nose and the tail (the splitter's part; the diffuser and the dive planes stay with the options that
      // have none of their own), the bonnet's top from the cowl to the nose in place of the vent, the grille in the mouth, the indicators
      // over the mouth's corners, on the front wings ahead of the wheels, on the mirrors and under the tail lamps; the rally lamps
      aero: { xf: 2.243, xr: -2.262, w: 0.8, yf: 0.2, yr: 0.262, sill: [-0.82, 0.76], ws: 0.93, wsF: 0.93, wsR: 0.93, archIn: -0.006, ys: 0.25, lipF: [2.16, 0.17, 0.32, 0.025, 1.9], exh: [0.38, 0.06], partF: 'splitter' },
      hauba: { x0: 0.96, x1: 2.02, w: 0.6, rel: true, cells: 3 },
      maska: { x: 2.243, y0: 0.32, lean: 0, yc: 0.32, w: 1.2, h: 0.19, comb: 1.4, part: 'bumperF' },
      zmigavci: { front: { x: 2.243, y: 0.42, z: 0.74, w: 0.1, h: 0.025, part: 'bumperF' }, side: { x: 1.9, y: 0.5, z: 0.93, host: 'body' },
        rear: { x: -2.264, y: 0.68, z: 0.6, part: 'bumperR' }, mirror: { x: 0.7155, y: 0.92, z: 1.0, w: 0.06, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.243, 0.32, 0.3], nose: [2.2, 0.62], intake: [2.243, 0.32, 1.2, 0.2], roof: [0.02, 0.5], pod: [2.2, 0.58, 0.68, 0.6], foot: 0.34, part: 'bumperF' },
      // the tail lamps in the slim lamps' surrounds; the exhaust where the big pipe is, on the right (its drum behind the fuel cell, the
      // pipes beside the differential); the tow points in front in the dark corner of the bumper, behind where the orange strap is; the
      // flaps behind the wheels and the sills' guards
      zadnje_luci: { x: -2.247, zc: 0.6, yc: 0.78, w: 0.14, h: 0.3, s: 0.6, shape: [[-0.17, -0.045], [-0.17, 0.045], [0.17, 0.045], [0.17, -0.045]], hosts: ['tailL', 'tailR'] },
      auspuh: { x: -2.3, y: 0.335, z: -0.38, r: 0.055, len: 0.22, part: 'bumperR', valve: true, drum: 0.2, pipe: 0.19, pipeX: 0.4, round: { x: [-1.9, -1.1], z: 0.28 } },
      vlecne_kljuke: { f: [2.243, 0.3, -0.74], r: [-2.258, 0.47, -0.62], behindLamps: true },
      lovilci_blata: { x: [0.82, -1.76], z: [0.8, 0.98], y: [0.38, 0.08], sill: [-0.8, 0.74, 0.25, 0.86], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // the aerials on the roof beside its start number, the louvres on the rear glass; the sunroof, the roof scoop and
      // the deck behind the glass as the lid (K115, below; no lip of its own under the garage's wing)
      antena: { x: -0.75, z: 0.42, fin: [-0.92, 0.42], front: [-0.2, 0.45], whip: -0.6, part: 'body' },
      zaluzije: { x0: -1.72, y0: 0.9876, x1: -1.06, y1: 1.1949, w: 0.5, part: 'trunk' },
      // (K115) the roof hatch and scoop (the number goes with a hatch: render.js), the short lid behind the glass under the wing's uprights
      streha: { x0: -0.98, x1: 0.1, xf: 0.07, xr: -0.45, back: -0.95, wr: 0.52 },
      stresna_zajemalka: { x: 0.05, z: 0, back: -0.95, wr: 0.52 },
      prtljaznik: { x: [-2.2, -1.86], w: 0.7, wing: true, part: 'trunk' },
      // the mirrors, the doors (their start number stays; no glass of the garage's: the windows lean in with the tumblehome), the fuel
      // cap on the left quarter behind the wheel, the brakes, the nuts
      ogledala: { x: 0.66, y: 0.92, z: 1.0, w: 0.14, h: 0.09, d: 0.12, z0: 0.9 },
      vrata: { x: [-0.7, 0.76], y: [0.33, 0.78], handle: [-0.62, 0.8, 0.94, 0.13, 0.025], win: null },
      zamasek: { x: -2.0, y: 0.6, z: 0.94, r: 0.045 },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 },
      // the car's look; the stripes over the deck, the roof and the bonnet beside the number and the vent, the decals on the doors, the
      // quarters and the bonnet, the sun strip along the windscreen's top, the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { sx: [-0.92, 0.92], z: [0.34, 0.5], x: [[-2.18, -1.88], [-0.94, 0.06], [0.94, 2.04]], fit: true },
      nalepke: { lift: 0.0045, num: [0.063, 0.437, 0.455, 0.745], side: [[-0.36, 0.06], [0.44, 0.76], [-2.18, -1.86]], y: [0.46, 0.7], hood: { x: [1.0, 1.66], z: [0.34, 0.6] } },
      soncni_pas: { x: [0.12, 0.24] },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // under the bonnet: the filter ahead of the turbo beside the head, on the right rail; the turbo on the manifold, its bigger intercooler
      // between the radiator and the stock one; the control box and the battery on the left rail; the struts behind the wide wheels, the
      // bars under the sump and up in the rear axle's channel
      filter_zraka: { x: 1.4, y: 0.45, z: 0.46 }, akumulator: { x: 1.0, y: 0.35, z: -0.5 }, turbo: { x: 1.2, y: 0.52, z: 0.33, twin: [-0.07, 0.08], ic: [2.0, 0.3, 0] }, cip: { x: 1.22, y: 0.35, z: -0.45 },
      vzmeti: { in: 0.22, top: 0.68 }, amortizerji: { in: 0.22, top: 0.68 }, stabilizatorji: { in: 0.22, floor: [0.19, 0.325] }, dim_gum: { w: 0.29 },
    },
    // the look: a loft through the sections below (look units = metres: the centre of mass at x 0, the axles at 1.26 / -1.32), the standard
    // regions split it into the parts (bumpers, bonnet, boot lid, fenders, quarters, doors with their glass), the details on top (KIT API v1,
    // render.js). Seen from the chase camera: the wing over the boot lid, the wide dark arches, the number on the roof, the lamps
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small things under the bonnet, at the end of build)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its engine bay and its cabin: the dashboard with its dials, the wheel, the buckets, the cage's bars, the doors' cards: the inner block over a car's 800; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 4.5, wid: 2.0, roofY: 1.28, engine: [1.35, 0.82],   // (engine: where a hurt engine smokes, over the six's cover)
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.26, 0.86, 0.27, 0.74, 0.76, 0.84, 0.02, 'b', 0.1],    // the tail's face: the lamps along its top, the diffuser under it
          [-2.21, 0.92, 0.26, 0.79, 0.84, 0.9, 0.02, 'b', 0.1],          // the boot lid's trailing edge (a small lip)
          [-1.84, 0.95, 0.25, 0.82, 0.76, 0.95, 0.03, 'gr', 0.1],        // the rear glass's foot; the haunches over the rear wheels
          [-0.98, 0.94, 0.25, 0.85, 0.58, 1.22, 0.04, 'r', 0.1],         // the roof's rear edge
          [-0.38, 0.93, 0.25, 0.86, 0.58, 1.24, 0.04, 'r', 0.1],         // the roof's top
          [0.1, 0.93, 0.25, 0.85, 0.6, 1.22, 0.04, 'gf', 0.1],           // the windscreen's top
          [0.9, 0.94, 0.26, 0.8, 0.77, 0.85, 0.04, 'b', 0.1],            // its base (the cowl)
          [1.72, 0.95, 0.25, 0.74, 0.79, 0.78, 0.04, 'b', 0.09],         // the long bonnet over the front wheels
          [2.08, 0.91, 0.22, 0.66, 0.74, 0.7, 0.03, 'b', 0.08],          // the nose's top
          [2.24, 0.84, 0.19, 0.56, 0.66, 0.6, 0.02, 'b', 0.07]],         // the nose's face: the mouth
        eye: { x: -0.42, y: 1.04 },
      },
      // (face: the deep style's own five spokes and cap; hub: on a front wheel (the narrower one) its hub inboard, with a garage's rims too:
      // it turns with the wheel, so it closes the gap to the lower arm, which has to stop short of the wheel at full lock)
      wheels: { style: 'deep', w: 0.27, wR: 0.29, rim: [0.62, 0.48, 0.26], gap: 0.03, face: (h) => {
        const { rr, zd } = h, RIM = [0.62, 0.48, 0.26];
        for (let k = 0; k < 5; k++) h.spokeQ(k / 5 * Math.PI * 2, rr * 0.1, rr * 0.18, h.r1, RIM, h.z0, h.top - 0.03);
        h.capF(rr * 0.2, 6, RIM.map(v => Math.min(1, v * 1.15)), zd + 0.008, 0.012);
      }, hub: (h) => {
        const { zo } = h, T = Math.PI / 3, H = [0.3, 0.3, 0.32], q = (i, r, z) => [Math.cos(i * T) * r, Math.sin(i * T) * r, z];
        if (h.full && zo < 0.14) for (let i = 0; i < 6; i++) { const a = -zo, b = -0.226;
          h.g.quadO(q(i, 0.085, a), q(i, 0.05, b), q(i + 1, 0.05, b), q(i + 1, 0.085, a), H, [0, 0, (a + b) / 2]); h.g.triO([0, 0, b], q(i, 0.05, b), q(i + 1, 0.05, b), H, [0, 0, 5]); } } },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13];
        // the shell: the paint; the glass (the windscreen, the side windows along the roof, the rear glass); the sills dark between the
        // arches, the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the livery: the side dark from the door back (a slash rising forward over the door), the dark skirts from arch to arch, the
        // B-pillar black, the start number on both doors; the doors' handles
        DC.side([[-1.72, 0.36], [0.38, 0.36], [0.86, 0.79], [-1.72, 0.79]], DK, null, 0.008);
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.38], [XA + 0.03, 0.38]], B, null, 0.006);
        DC.band([[-0.95, 0], [-0.84, 0], [-0.84, 1], [-0.95, 1]], B, null, 0.01);
        for (const sd of [-1, 1]) {
          K.number(0.25, 0.6, sd * 0.955, 0.28, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
        }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.66, 0.8, sd * 0.94, 0.13, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // (the garage's doors: mounts.vrata)
        // the wide bolted-on arches, dark, front and rear
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.37, 0.47, sd * 0.88, sd * 1.0, DK);
        // the long bonnet: the dark vent in its middle (the heat out of the bay), its louvres
        K.part('hood', () => K.deli('hauba', () => {   // (the garage's bonnet in its place: mounts.hauba)
          DC.top([[1.12, -0.3], [1.56, -0.3], [1.56, 0.3], [1.12, 0.3]], DK, 0.004);
          for (let i = 0; i < 4; i++) { const x = 1.18 + i * 0.1; DC.top([[x, -0.27], [x + 0.03, -0.27], [x + 0.03, 0.27], [x, 0.27]], [0.2, 0.2, 0.21], 0.006); }
        }));
        // the nose: the slim lamps on its corners (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.243, 0.5, sd * 0.6, 0.05, { shape: 'rect', w: 0.34, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(2.242, 0.5, 0, 0.82, 0.04, B);
        // the front bumper: the wide mouth, the dive planes on its corners (the garage's canards in their place, its diffuser in the stock
        // one's below: the kits of mounts.aero that have them)
        const kit = K.fitted || {}, canard = [4, 9, 11, 12, 14, 16].includes(kit.spojler_spredaj), diffuser = kit.spojler_zadaj > 2 && ![5, 6, 10, 13].includes(kit.spojler_zadaj);
        K.part('bumperF', () => {
          K.deli('maska', () => K.grille(2.243, 0.32, 0, 1.24, 0.2, { slats: 3 }));   // (the garage's grille in its place: mounts.maska)
          for (const sd of [-1, 1]) { K.rect(2.243, 0.3, sd * 0.74, 0.12, 0.16, B); if (!canard) K.box(2.12, 0.36, sd * 0.86, 0.22, 0.02, 0.16, 0, DK); }
        }, { hinge: [[2.16, 0.3, -0.75], [2.16, 0.3, 0.75]] });
        // the splitter under the nose (a part of its own)
        K.part('splitter', () => K.deli('aero', () => K.box(2.16, 0.17, 0, 0.32, 0.025, 1.9, 0, DK)), { hinge: [[2.0, 0.19, -0.8], [2.0, 0.19, 0.8]] });
        // the tail: the slim lamps on the corners in black surrounds (each a part of its own), the dark bar between them, the rain light
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.265, 0.78, sd * 0.6, 0.36, 0.1, B, { dir: '-x', part: tp }); }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.27, 0.78, sd * 0.6, 0.32, 0.06, { host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in their place: mounts.zadnje_luci)
        K.rect(-2.265, 0.78, 0, 0.84, 0.05, B, { dir: '-x', part: 'trunk' });
        // the big wing: black, high over the boot lid on two tall uprights, its big endplates (a part of its own; the garage's wing in its
        // place: K.deli, mounts.krilo)
        K.part('wing', () => K.deli('krilo', () => {
          K.wingPlank(-1.98, 1.17, -2.34, 1.2, 0.035, -0.9, 0.9, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.94, 1.06], [-2.39, 1.06], [-2.39, 1.29], [-1.94, 1.26]], sd * 0.91, 0.012, B);
            K.endplate([[-2.0, 0.9], [-2.17, 0.89], [-2.2, 1.17], [-2.08, 1.18]], sd * 0.42, 0.016, DK);
          }
        }), { noCrush: true, noDent: true, hinge: [[-2.08, 0.9, -0.45], [-2.08, 0.9, 0.45]] });
        // the rear bumper: the finned diffuser, the big pipe on the right, the orange tow strap on the left
        let exG = 0;   // (the garage's exhaust in the big pipe's place, its option: mounts.auspuh; the underside's own pipe, silencer and fuel cell make room for it)
        K.part('bumperR', () => {
          if (!diffuser) { const tail = () => { K.box(-2.2, 0.17, 0, 0.16, 0.14, 1.5, 0, DK);
            for (const z of [-0.45, -0.15, 0.15]) K.box(-2.22, 0.17, z, 0.2, 0.13, 0.02, 0, DK); }; if (kit.spojler_zadaj) tail(); else K.stock('spojler_zadaj', tail); }
          exG = K.deli('auspuh', () => K.exhaust(-2.3, kit.spojler_zadaj ? 0.335 : 0.3, 0.38, 0.06, 0.2)) || 0;
          K.deli('vlecne_kljuke', () => K.rect(-2.267, 0.42, -0.62, 0.05, 0.13, K.rgb(0xff7a12), { dir: '-x' }));   // (the garage's tow points in its place and in front: mounts.vlecne_kljuke)
        }, { hinge: [[-2.2, 0.3, -0.7], [-2.2, 0.3, 0.7]] });
        // the small black mirrors
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.66, 0.92, sd * 1.0, { col: B }); });   // (the garage's: mounts.ogledala)
        // the garage's parts this car has none of stock (mounts)
        K.part('trunk', () => { K.deli('zaluzije', () => {}); K.deli('prtljaznik', () => {}); });
        K.part('body', () => { K.deli('antena', () => {}); K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        for (const id of ['zmigavci', 'relijske_luci', 'lovilci_blata', 'zamasek', 'crte', 'nalepke', 'soncni_pas', 'celjusti', 'cip', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
        K.hinge('hood', [0.92, 0.86, -0.6], [0.92, 0.86, 0.6]);
        K.hinge('trunk', [-1.84, 0.95, -0.6], [-1.84, 0.95, 0.6]);
        K.hinge('doorL', [0.86, 0.4, -0.92], [0.86, 0.82, -0.92]); K.hinge('doorR', [0.86, 0.4, 0.92], [0.86, 0.82, 0.92]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a competition cabin, stripped to the
        //      painted metal: the buckets with their harnesses, the cage with its door bars and the harness bar, the dashboard with the
        //      rev counter, the display and the row of small dials, the dished wheel, the pedal box, the tall lever and the tall hand
        //      brake on the tunnel, the extinguisher, the doors' flat cards (the engine bay has its own block below). Nothing hangs from the roof and
        //      nothing stands higher than the old seats' backs and the cage (the roof's room to cave in: crash.test.mjs's roof field) ----
        { const IN = { inner: true, part: 'body' }, PL = [0.1, 0.1, 0.11], PL2 = [0.16, 0.16, 0.17], PL3 = [0.24, 0.24, 0.25], MET = [0.36, 0.37, 0.39], ALU = [0.62, 0.63, 0.65];
          const SH = [0.07, 0.07, 0.08], CL = [0.17, 0.17, 0.19], RED = K.rgb(0xb8140e), BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], TUBE = [0.85, 0.85, 0.86];
          const BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.38;   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the bare floor, the tunnel up the middle, the bulkhead behind the seats and the shelf under the rear glass; the driver's heel plate
          face([[-1.3, 0.272, 0.78], [0.86, 0.272, 0.78], [0.86, 0.272, -0.78], [-1.3, 0.272, -0.78]], MET, [0, 1, 0], IN);
          K.box(-0.2, 0.27, 0, 2.0, 0.11, 0.26, 0, MET, MET, true, IN);
          face([[-1.3, 0.272, -0.78], [-1.3, 0.272, 0.78], [-1.3, 0.82, 0.8], [-1.3, 0.82, -0.8]], MET, [1, 0, 0], IN);
          face([[-1.3, 0.82, -0.8], [-1.3, 0.82, 0.8], [-1.8, 0.82, 0.74], [-1.8, 0.82, -0.74]], PL2, [0, 1, 0], IN);
          face([[0.36, 0.276, DZ - 0.2], [0.78, 0.276, DZ - 0.2], [0.78, 0.276, DZ + 0.2], [0.36, 0.276, DZ + 0.2]], ALU, [0, 1, 0], IN);
          // the dashboard: one flat dark skin across under the cowl; the binnacle on the driver's side (the rev counter: its rim and
          // needle; the lit display beside it); the switch panel in the middle. Visoki: the shift lights, the three small dials, the
          // red master switch (the inner block's limit, 1400 / Visoki 1750 with the engine bay and the underside: docs/deli.md)
          const prof = (z) => [[0.86, 0.83], [0.62, 0.815], [0.5, 0.79], [0.46, 0.71], [0.49, 0.58], [0.66, 0.54], [0.84, 0.6]].map(([x, y]) => [x, y, z]);
          K.skin([-0.84, 0.84].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          K.box(0.49, 0.715, DZ, 0.12, 0.125, 0.32, 0, PL, PL, true, IN);
          { const z = DZ - 0.06, y = 0.775, r = 0.05, x = 0.428;
            K.discX(x, y, z, r + 0.007, 8, ALU, -1, IN); K.discX(x - 0.002, y, z, r, 8, BLK, -1, IN);
            face([[x - 0.005, y - 0.004, z - 0.003], [x - 0.005, y + 0.004, z + 0.003], [x - 0.005, y + 0.03, z + 0.028]], [0.95, 0.5, 0.1], BK, IN);
            const zs = DZ + 0.075;   // (the display: dark, its lit rows)
            face([[x, 0.74, zs - 0.06], [x, 0.74, zs + 0.06], [x, 0.815, zs + 0.06], [x, 0.815, zs - 0.06]], BLK, BK, IN);
            face([[x - 0.002, 0.795, zs - 0.05], [x - 0.002, 0.795, zs + 0.02], [x - 0.002, 0.806, zs + 0.02], [x - 0.002, 0.806, zs - 0.05]], [0.25, 0.85, 0.35], BK, IN);
            face([[x - 0.002, 0.795, zs + 0.024], [x - 0.002, 0.795, zs + 0.05], [x - 0.002, 0.806, zs + 0.05], [x - 0.002, 0.806, zs + 0.024]], RED, BK, IN);
            if (K.hi) for (let i = 0; i < 5; i++) { const z = DZ - 0.04 + i * 0.02; face([[x, 0.823, z - 0.006], [x, 0.823, z + 0.006], [x, 0.834, z + 0.006], [x, 0.834, z - 0.006]], i < 2 ? [0.2, 0.85, 0.3] : i < 4 ? [0.95, 0.8, 0.15] : RED, BK, IN); } }
          K.box(0.455, 0.585, 0, 0.06, 0.215, 0.3, 0, PL2, PL2, true, IN);
          face([[0.424, 0.655, -0.12], [0.424, 0.655, 0.06], [0.424, 0.7, 0.06], [0.424, 0.7, -0.12]], ALU, BK, IN);
          if (K.hi) { for (const dz of [-0.085, 0, 0.085]) { K.discX(0.421, 0.755, dz, 0.028, 6, BLK, -1, IN);
              face([[0.419, 0.752, dz - 0.003], [0.419, 0.758, dz + 0.003], [0.419, 0.775, dz + (dz < 0 ? 0.012 : -0.01)]], [0.95, 0.5, 0.1], BK, IN); }
            K.discX(0.422, 0.675, 0.105, 0.02, 6, RED, -1, IN); }
          // the wheel: small and dished (the rim a skin round the column's axis, three flat spokes back to the hub deep in the dish), the column
          { const C = [0.2, 0.83, DZ], ax = [0.92, -0.39], R = 0.16, rr = 0.017, e2 = [-ax[1], ax[0]], TD = [-ax[0], -ax[1], 0];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) { const t = [Math.cos(a) * e2[0] * 0.013, Math.cos(a) * e2[1] * 0.013, -Math.sin(a) * 0.013], p = at(a, 0.035, 0.075), q = at(a, R - rr, 0), ad = (v, s) => [v[0] + s * t[0], v[1] + s * t[1], v[2] + s * t[2]];
              face([ad(p, -1), ad(p, 1), ad(q, 1), ad(q, -1)], ALU, TD, IN); }
            K.cyl(at(0, 0, 0.06), at(0, 0, 0.1), 0.04, PL, inn({ n: 6, capA: PL3, capB: null }));
            face([at(Math.PI / 2, R + rr, -0.016), at(Math.PI / 2 - 0.12, R + rr, -0.016), at(Math.PI / 2 - 0.12, R - rr, -0.016), at(Math.PI / 2, R - rr, -0.016)], [0.95, 0.8, 0.15], TD, IN);   // (the mark at the rim's top)
            K.cyl(at(0, 0, 0.1), [0.5, 0.705, DZ], 0.026, PL2, inn({ capA: null, capB: null })); }
          // the buckets: a dark shell, the cloth down the middle, the shoulder wings (Visoki: the side bolsters); the harness: red, two
          // straps over the back (Visoki: on to the bar behind), the lap belt across
          for (const sd of [-1, 1]) { const z = sd * 0.38, x0 = -0.48;
            K.seat(x0, 0.42, z, { w: 0.48, back: 0.75, col: CL });   // (the seat as before, to the millimetre: the roof's field measures its room over this back)
            for (const s2 of [-1, 1]) { if (K.hi) K.box(x0 + 0.01, 0.34, z + s2 * 0.255, 0.5, 0.13, 0.05, 0, SH, SH, true, IN);
              K.plate([[x0 - 0.1, 0.45, z + s2 * 0.245], [x0 - 0.24, 0.45, z + s2 * 0.245], [x0 - 0.39, 1.06, z + s2 * 0.22], [x0 - 0.28, 1.06, z + s2 * 0.22]], 0.05, SH, IN); }
            for (const s2 of [-1, 1]) { K.bar([x0 + 0.0, 0.45, z + s2 * 0.045], [x0 - 0.3, 1.04, z + s2 * 0.075], 0.014, RED, inn({ n: 3 }));
              if (K.hi) { const zc = z + s2 * 0.075; face([[x0 - 0.3, 1.04, zc - 0.014], [x0 - 0.3, 1.04, zc + 0.014], [-0.9, 0.93, zc + 0.014], [-0.9, 0.93, zc - 0.014]], RED, [0, 1, 0], IN); } }
            K.bar([x0 - 0.04, 0.44, z - 0.23], [x0 - 0.04, 0.44, z + 0.23], 0.014, RED, inn({ n: 3 })); }
          // the cage: the main hoop behind the seats and the bars along the roof (as before); the harness bar across, the stays back to
          // the rear arches, the front legs down to the floor; Visoki: a bar across each door's opening
          K.cage([[[-0.9, 0.35, -0.7], [-0.9, 1.15, -0.55]], [[-0.9, 0.35, 0.7], [-0.9, 1.15, 0.55]], [[-0.9, 1.15, -0.55], [-0.9, 1.15, 0.55]],
            [[-0.9, 1.15, -0.55], [0.3, 1.09, -0.58]], [[-0.9, 1.15, 0.55], [0.3, 1.09, 0.58]]], 0.02, TUBE);
          K.bar([-0.9, 0.93, -0.6], [-0.9, 0.93, 0.6], 0.02, TUBE, inn({ n: 3 }));
          for (const sd of [-1, 1]) {
            K.bar([-0.9, 1.1, sd * 0.56], [-1.62, 0.6, sd * 0.56], 0.02, TUBE, inn({ n: 3 }));
            K.bar([0.3, 1.09, sd * 0.58], [0.74, 0.86, sd * 0.69], 0.02, TUBE, inn({ n: 3 })); K.bar([0.74, 0.86, sd * 0.69], [0.8, 0.28, sd * 0.76], 0.02, TUBE, inn({ n: 3 }));
            if (K.hi) K.bar([-0.9, 0.38, sd * 0.7], [0.79, 0.62, sd * 0.78], 0.02, TUBE, inn({ n: 3 })); }
          // on the tunnel: the tall lever (its base, the knob) and the tall hand brake beside it (its grip); Visoki: the extinguisher
          // across the passenger's floor
          K.box(0.06, 0.38, -0.02, 0.2, 0.03, 0.16, 0, PL2, ALU, true, IN);
          K.bar([0.08, 0.4, -0.04], [0.02, 0.74, -0.06], 0.011, ALU, inn({ n: 3 }));
          K.cyl([0.022, 0.73, -0.06], [0.012, 0.79, -0.062], 0.024, WH, inn({ capA: null, capB: WH }));
          K.bar([-0.02, 0.4, 0.06], [-0.1, 0.72, 0.06], 0.012, ALU, inn({ n: 3 }));
          K.cyl([-0.085, 0.66, 0.06], [-0.11, 0.76, 0.06], 0.02, RED, inn({ capA: null, capB: RED }));
          if (K.hi) K.cyl([0.22, 0.335, 0.22], [0.22, 0.335, 0.56], 0.055, RED, inn({ n: 5, capA: BLK, capB: RED }));
          // the pedal box (three pedals), the passenger's foot rest
          for (const dz of [-0.11, 0, 0.11]) face([[0.7, 0.3, DZ + dz - 0.032], [0.7, 0.3, DZ + dz + 0.032], [0.725, 0.4, DZ + dz + 0.032], [0.725, 0.4, DZ + dz - 0.032]], ALU, [-0.9, 0.3, 0], IN);
          face([[0.6, 0.275, 0.2], [0.6, 0.275, 0.6], [0.76, 0.36, 0.6], [0.76, 0.36, 0.2]], ALU, [-0.5, 0.8, 0], IN);
          // the doors' cards (inside each door, going with it): a flat dark panel, its light edge, the red pull strap
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.865, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.02, 0.6, z, 1.5, 0.38, PL, Object.assign({ dir }, oo));
            K.rect(0.02, 0.775, z - sd * 0.002, 1.5, 0.02, PL3, Object.assign({ dir }, oo));
            K.rect(0.25, 0.66, z - sd * 0.003, 0.26, 0.035, RED, Object.assign({ dir }, oo)); }
          }
        // ---- under the bonnet (docs/deli.md; seen once it opens, hangs or is off): ŠAKAL's own engine, the long straight six along the
        //      car behind the front axle's line: the iron block on its sump, the alloy head, the two red cam covers; the intake's plenum
        //      with its six runners on the left, the throttle and the charge pipe forward to the intercooler behind the mouth; on the
        //      right the six-branch manifold up to one big turbo, its cone filter ahead of it, the downpipe back along the bulkhead; the
        //      radiator with its shroud and fan and both hoses, the rails with the crash bar, the strut towers, the bulkhead with the
        //      pedal box's two brake cylinders, the small battery by it, the header tank, the catch can, the steering's bottle. The
        //      garage's hidden parts take the places of the stock ones (K.deli); on High the small things too (look.hi: the last block) ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (dir) => Object.assign({ dir }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], IR = [0.27, 0.28, 0.3], HO = [0.1, 0.1, 0.11], HO2 = [0.17, 0.17, 0.18], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], ST = [0.15, 0.15, 0.16];
          const CV = [0.6, 0.12, 0.1], BL = [0.14, 0.3, 0.62], RL = K.shade(P, 0.55), RL2 = K.shade(P, 0.7);
          const pipe = (pts, r, c, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, c, ob(n || 5)); };
          const XS = [1.07, 1.182, 1.294, 1.406, 1.518, 1.63];   // (the six cylinders, back to front)
          // the bulkhead; Visoki: the gearbox's bell behind the block, down into the tunnel
          K.rect(0.885, 0.55, 0, 1.5, 0.5, K.shade(P, 0.6), od('x'));
          if (K.hi) K.cyl([0.98, 0.42, 0], [0.89, 0.38, 0], 0.15, AL2, ob(6, { r2: 0.11, capA: null, capB: null }));
          // the straight six: the sump, the iron block, the head, the red cam cover (Visoki: the two covers, the front cover with the crank's pulley)
          K.box(1.35, 0.25, 0, 0.66, 0.06, 0.2, 0, AL2, AL2, false, o);
          K.box(1.35, 0.31, 0, 0.74, 0.25, 0.23, 0, IR, IR, true, o);
          K.box(1.35, 0.56, 0, 0.74, 0.1, 0.26, 0, AL, AL2, true, o);
          if (K.hi) { for (const sd of [-1, 1]) K.box(1.35, 0.66, sd * 0.07, 0.7, 0.05, 0.1, 0, CV, K.shade(CV, 1.15), true, o);
            K.box(1.735, 0.3, 0, 0.03, 0.38, 0.22, 0, AL2, AL, true, o);
            K.cyl([1.75, 0.36, 0], [1.78, 0.36, 0], 0.07, HO, ob(6, { capA: null, capB: IR })); }
          else K.box(1.35, 0.66, 0, 0.7, 0.05, 0.24, 0, CV, K.shade(CV, 1.15), true, o);
          // the intake on the left: the plenum along the head, the bank of its six runners (one piece), the charge pipe from the intercooler
          K.cyl([1.02, 0.62, -0.31], [1.66, 0.62, -0.31], 0.055, AL, ob(5, { capA: AL2, capB: AL2 }));
          K.box(1.35, 0.588, -0.2, 0.62, 0.05, 0.15, 0, AL2, AL2, true, o);
          pipe([[1.66, 0.62, -0.31], [1.9, 0.58, -0.42], [2.04, 0.41, -0.42]], 0.035, AL, 3);
          // the exhaust on the right: the six branches' bank (one piece) out to the turbo, the downpipe back under the floor
          K.box(1.35, 0.53, 0.19, 0.6, 0.07, 0.13, 0, EX, EX, true, o);
          pipe([[1.37, 0.6, 0.33], [1.0, 0.42, 0.36], [0.9, 0.31, 0.3]], 0.045, EX, 3);
          // the one big turbo along the car (the hot half behind, the cold half ahead), its pipe down and forward to the intercooler
          K.deli('turbo', () => {
            K.cyl([1.36, 0.6, 0.33], [1.44, 0.6, 0.33], 0.075, EX, ob(5, { capA: EX, capB: EX }));
            K.cyl([1.44, 0.6, 0.33], [1.55, 0.6, 0.33], 0.085, AL, ob(5, { capA: AL2, capB: AL2 }));
            pipe([[1.515, 0.53, 0.38], [1.8, 0.4, 0.43], [2.04, 0.41, 0.42]], 0.035, AL, 3); });
          // the cone filter on the turbo's mouth, behind the radiator's right end
          K.deli('filter_zraka', () => K.cyl([1.55, 0.6, 0.33], [1.83, 0.6, 0.35], 0.06, [0.7, 0.2, 0.13], ob(5, { r2: 0.085, capA: null, capB: AL })));
          // the small racing battery low by the bulkhead on the left, on the rail
          K.deli('akumulator', () => K.box(1.0, 0.35, -0.5, 0.18, 0.15, 0.13, 0, HO, HO2, true, o));
          // the nose: the radiator with its shroud and fan; the intercooler across behind the mouth
          K.box(1.9, 0.3, 0, 0.045, 0.36, 0.72, 0, AL2, HO, true, o);
          K.rect(1.874, 0.48, 0, 0.66, 0.32, HO2, od('-x'));
          K.discX(1.87, 0.48, 0.16, 0.135, 6, HO, -1, o);
          K.box(2.06, 0.3, 0, 0.07, 0.2, 0.92, 0, AL, AL2, true, o);
          // the shell round it: the rails, the support's top over the radiator; Visoki: the strut towers, the crash bar on the rails' ends
          for (const sd of [-1, 1]) { K.box(1.45, 0.27, sd * 0.5, 1.14, 0.08, 0.07, 0, RL, RL2, true, o);
            if (K.hi) K.box(1.26, 0.42, sd * 0.62, 0.16, 0.3, 0.11, 0, K.shade(P, 0.6), K.shade(P, 0.8), true, o); }
          K.rect(1.925, 0.672, 0, 0.06, 1.3, RL2, od('y'));
          // Visoki: the crash bar, the coolant's header tank (right, by the radiator), the radiator's two hoses
          if (K.hi) { K.box(2.14, 0.3, 0, 0.04, 0.1, 1.2, 0, ST, null, true, o);
            K.cyl([1.72, 0.46, 0.52], [1.72, 0.62, 0.52], 0.045, AL, ob(5, { capA: null, capB: TK }));
            pipe([[1.74, 0.61, 0.05], [1.82, 0.655, 0.2], [1.88, 0.62, 0.27]], 0.02, HO, 3);
            pipe([[1.88, 0.34, -0.25], [1.8, 0.31, -0.16], [1.75, 0.42, -0.08]], 0.02, HO, 3); } }
        // ---- the underside (the inner block; seen from below on the garage's lift): a front engine and rear drive. The painted floor
        //      each side of the tunnel, open under the engine (the sump, the rails), the channel over the rear axle, the boot's floor;
        //      the flat tray under the nose back from the splitter. In the tunnel the gearbox on its cross member and the propshaft to
        //      the differential in its subframe, the half shafts out to the hubs, the lower arms; the front cross member under the sump
        //      with its arms, the steering rack ahead of it (the big lock's long track rods); the exhaust on from the downpipe along
        //      the right of the tunnel, under the right half shaft, through the small silencer (drum) and up into the big pipe in the
        //      rear bumper (pipe), on its rubber hangers (hang); the alloy fuel cell under the boot; the brake lines. The garage's
        //      exhaust and springs take the places of these (mounts.auspuh, mounts.vzmeti). Visoki: the small things (the end of the block) ----
        { const o = { inner: true, part: 'body' }, hi = K.hi, ob = (n, x) => Object.assign({ n }, x || {}, o), nb = hi ? 6 : 4, nt = hi ? 4 : 3;
          const FL = K.shade(P, 0.42), FL2 = K.shade(P, 0.55), ST = [0.17, 0.17, 0.18], ST2 = [0.3, 0.3, 0.32], AL = [0.6, 0.61, 0.64], AL2 = [0.46, 0.47, 0.5], EX = [0.44, 0.32, 0.24], SL = [0.52, 0.5, 0.47], CU = [0.5, 0.38, 0.22], RB = [0.06, 0.06, 0.07], RED = K.rgb(0xb8140e);
          const A = K.arches, xr0 = A[1].x - A[1].half, xf1 = A[0].x + A[0].half, RX = A[1].x, FX = A[0].x;   // (XA, XB: the cabin's floor between the arches)
          const Y0 = 0.258, TW = 0.13, TY = 0.372, WC = 0.82, WR = 0.6, XM = 0.88, XT = -2.12, DN = [0, -1, 0], EZ = 0.3;   // (the floor, the tunnel's half width and roof, the half widths, the bulkhead, the tail; EZ: the exhaust's line)
          const F = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const pan = (x0, x1, z0, z1, y, col, y1) => F([[x0, y, z0], [x1, y1 == null ? y : y1, z0], [x1, y1 == null ? y : y1, z1], [x0, y, z1]], col || FL, DN);   // (a strip of the floor from x0 to x1, seen from below)
          const run = (pts, r, col, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, col, ob(n)); };
          K.part('body', () => {
            // the floor each side of the tunnel, the tunnel's walls and roof
            for (const s of [-1, 1]) { pan(XA, XM, s * TW, s * WC, Y0);
              F([[XA, Y0, s * TW], [XM, Y0, s * TW], [XM, TY, s * TW], [XA, TY, s * TW]], FL2, [0, 0, -s]); }
            pan(XA, XM, -TW, TW, TY, FL2);
            // the channel over the rear axle (its two walls across), the boot's floor between the quarters
            F([[XA, Y0, -WR], [XA, Y0, -TW], [XA, TY, -TW], [XA, TY, -WR]], FL2, [-1, 0, 0]); F([[XA, Y0, TW], [XA, Y0, WR], [XA, TY, WR], [XA, TY, TW]], FL2, [-1, 0, 0]);
            pan(xr0, XA, -WR, WR, TY, FL2);
            F([[xr0, Y0, -WR], [xr0, Y0, WR], [xr0, TY, WR], [xr0, TY, -WR]], FL2, [1, 0, 0]);
            pan(XT, xr0, -WC, WC, Y0);
            // the flat tray under the nose, from behind the splitter up to the front wheels
            pan(xf1 + 0.03, 2.14, -0.72, 0.72, 0.25, DK, 0.2);
          }, { noCrush: true, inner: true });
          // the gearbox behind the bell, tapering into the tunnel; its cross member under the tunnel's mouth
          K.cyl([0.89, 0.31, 0], [0.42, 0.3, 0], 0.07, AL2, ob(5, { r2: 0.052, capA: null }));
          K.box(0.52, 0.224, 0, 0.06, 0.03, 0.48, 0, ST, null, false, o);
          // the propshaft along the tunnel; the differential across in the channel, its nose
          K.bar([0.42, 0.3, 0], [RX + 0.22, 0.3, 0], 0.027, ST2, ob(3));
          K.cyl([RX, 0.3, -0.1], [RX, 0.3, 0.1], 0.092, AL2, ob(5));
          K.cyl([RX + 0.22, 0.3, 0], [RX + 0.08, 0.3, 0], 0.036, AL2, ob(3, { r2: 0.05, capB: null }));
          // the half shafts up to the hubs; Visoki: the rear subframe (two tubes across, a rail each side), the lower arms, the red springs
          for (const s of [-1, 1]) { K.bar([RX, 0.3, s * 0.1], [RX, 0.335, s * 0.72], 0.02, ST2, ob(3));
            if (hi) { K.box(RX, 0.288, s * 0.4, 0.42, 0.04, 0.05, 0, ST, null, false, o);
              for (const dx of [-0.13, 0.13]) K.bar([RX + dx, 0.285, s * 0.42], [RX + dx * 0.3, 0.24, s * 0.72], 0.016, AL, ob(3));
            } }
          K.deli('vzmeti', () => { if (hi) for (const s of [-1, 1]) K.bar([RX - 0.052, 0.4, s * 0.593], [RX - 0.068, 0.6, s * 0.554], 0.042, RED, ob(3)); });   // (the garage's at all four wheels in their place)
          if (hi) for (const dx of [-0.19, 0.19]) K.bar([RX + dx, 0.31, -0.42], [RX + dx, 0.31, 0.42], 0.022, ST, ob(3));
          // the front cross member under the sump, the lower arms to the uprights (clear of the wheel at full lock; the wheel's hub, wheels.face, meets them); the rack ahead of the axle (Visoki: its track rods)
          K.box(FX, 0.2, 0, 0.1, 0.04, 0.84, 0, ST, null, false, o);
          K.cyl([FX + 0.25, 0.225, -0.3], [FX + 0.25, 0.225, 0.3], 0.02, AL2, ob(3, { capA: null, capB: null }));
          for (const s of [-1, 1]) { K.bar([FX, 0.222, s * 0.42], [FX, 0.27, s * 0.625], 0.018, AL, ob(3));
            if (hi) {   // (the track rod ends on the upright's steering arm, inside the wheel's turn: clear of the wheel at full lock)
              K.bar([FX + 0.25, 0.225, s * 0.3], [FX + 0.065, 0.275, s * 0.54], 0.009, ST2, ob(3));
              K.bar([FX, 0.225, s * 0.615], [FX, 0.36, s * 0.615], 0.016, AL, ob(3)); K.bar([FX, 0.285, s * 0.615], [FX + 0.07, 0.275, s * 0.535], 0.011, AL, ob(3)); } }
          // the exhaust: on from the downpipe, along the right of the tunnel under the floor, under the half shaft, the small silencer
          // under the boot, up into the big pipe in the bumper; Visoki: its rubber hangers, the alloy heat shield over the pipe
          // (the garage's exhaust: the downpipe on into its drum behind the fuel cell, options 6 and 9 to 16 into its own pipes' front ends)
          if (!exG) { run([[0.9, 0.31, EZ], [0.74, 0.222, EZ], [XA, 0.222, EZ], [RX, 0.222, EZ], [RX - 0.32, 0.24, 0.38]], 0.042, SL, 3);
            K.cyl([RX - 0.32, 0.24, 0.38], [RX - 0.64, 0.24, 0.38], 0.066, SL, ob(5));
            K.bar([RX - 0.64, 0.24, 0.38], [-2.1, 0.3, 0.38], 0.05, SL, ob(3)); }
          else { const own = exG >= 9, z6 = 0.152;   // (z6: the garage pipes' front ends, 0.4 of the tips' z)
            run([[0.9, 0.31, EZ], [0.74, 0.222, EZ]].concat(own ? [[0.45, 0.215, EZ], [0.4, 0.19, z6]] : exG === 6 ? [[0.45, 0.215, EZ], [-0.2, 0.19, z6]] : [[RX, 0.216, EZ], [-2.0, 0.2, EZ]]), 0.036, SL, 3);
            if (own && exG !== 9) K.bar([0.4, 0.19, z6], [0.4, 0.19, -z6], 0.03, SL, ob(3));   // (across to the left one's)
            K.cyl([0.7, 0.222, EZ], [0.5, 0.218, EZ], 0.052, SL, ob(5));   // (its front silencer and the straps that carry it from the floor)
            for (const x of exG > 9 ? [0.6] : [0.67, 0.53]) K.bar([x, 0.2, EZ + 0.055], [x, Y0, EZ + 0.055], 0.01, RB, ob(3)); }
          if (hi) { for (const [x, z] of exG ? [] : [[-0.1, EZ + 0.05], [RX - 0.48, 0.455]]) K.bar([x, 0.2, z], [x, Y0, z], 0.013, RB, ob(3));
            pan(XA + 0.02, 0.72, EZ - 0.075, EZ + 0.075, Y0 - 0.001, AL); }
          // the alloy fuel cell under the boot's floor, left of the silencer
          if (exG) K.box(-1.84, 0.198, 0, 0.18, Y0 - 0.198, 0.4, 0, AL, null, false, o);   // (the garage's drum behind it, its pipes on both sides: a smaller one)
          else K.box(-1.92, 0.198, -0.14, 0.32, Y0 - 0.198, 0.6, 0, AL, null, false, o);
          // Visoki: the brake lines along the floor, over the channel out to the rear wheels
          if (hi) for (const s of [-1, 1]) run([[XM - 0.02, 0.25, s * 0.2], [XA + 0.02, 0.25, s * 0.2], [RX + 0.03, 0.335, s * 0.67]], 0.006, CU, 3); }
      },
    },
  });
})();
