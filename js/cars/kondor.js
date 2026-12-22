/* Vehicle 'kondor' — KONDOR GT: a long grand tourer with a V12 at the front and rear drive (invented; no real model). Signature features:
   1) the very long bonnet with its two rows of dark louvres, the cabin set far back, 2) the fastback roof falling to a short ducktail,
   3) the gill vents behind the front wheels, 4) the slim lamp line across the tail between the corners, four pipes in two pairs, 5) the
   wide egg-crate grille low in the nose, the slim swept lamps over it. L 4.78 W 1.98 H 1.30, wheelbase 2.85, overhangs F 1.08 R 0.85 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'kondor', name: 'KONDOR GT', cat: 'super', ord: 4, drive: 'FR',
    desc: 'Dolg turni avto z V12 spredaj in zadnjim pogonom: miren v dolgih ovinkih, štirje izpuhi.',
    // the FR layer of the big front-engined cars (TIGER GT, JELEN GT): stable and fast in long corners, the tail steps out on the power
    phys: { mass: 1720, a: 1.3, b: 1.55, kI: 1.2, kw: 530, redline: 8200, idle: 900, gears: [3.1, 2.1, 1.6, 1.28, 1.05, 0.88], final: 3.5, rw: 0.35, cDrag: 0.34, len: 4.78, wid: 1.98, steerMax: 0.7,
      tracK: 1.05, spinK: 0.3 },
    arc: { amax: 1.86, kv: 2.0, rmin: 4.5 },
    csp: { bx: 0.12, coast: -0.035, thr: 0.03, liftP: 0.12, pwr: 0.12, out: 1.25, turn: 1.0, w: 1.0, tv: 1.15 },
    stats: { power: 10, grip: 8, weight: 3, drift: 7 },
    price: 320000, pk: 'ppo', field: ['kondor'],
    paint: 0xc8281e,   // (ruby red: the user's choice 4. 12. 2026, option 1)
    expect: { t100: [3.15, 3.6], vmax: [265, 283], latG: [2.38, 2.48], d100: [23.0, 24.9] },   // (measured 3.38 / 274 / 2.43 / 24.0)
    snd: { kind: 'v12', hz: 1.0, loud: 1.15 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'car', ht: 1.3, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.96, lz: -0.66, y: 0.6 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.96, lz: 0.66, y: 0.6 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.74, y: 0.8 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.74, y: 0.8 },
      },
      over: { trunk: { lx: -0.86, y: 0.96 }, mirrorL: { lx: 0.3 }, mirrorR: { lx: 0.3 },
        quarterL: { lx: -0.494, lz: -0.94, y: 0.67, h: 0.12 }, quarterR: { lx: -0.494, lz: 0.94, y: 0.68, h: 0.12 } } },   // (the boot lid: the short deck behind the rear glass)
    mounts: {
      krilo: { x: -2.3, w: 0.84, part: 'trunk', front: -1.93 },
      zarometi: { x: 2.38, y0: 0.6, lean: 0, zc: 0.68, yc: 0.6, s: 0.34, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
      // (js/deli/spredaj.js) the kit round the nose and the tail (in place of the splitter and the tail's under-box), its skirts between
      // the arches; the bonnet from the cowl to the knee over the front wheels (in place of the two rows of louvres); the grille in the
      // wide mouth; the indicators beside it, ahead of the front wheels, on the tail's face and the mirrors; the rally lamps
      aero: { xf: 2.38, xr: -2.4, w: 0.78, yf: 0.23, yr: 0.3, sill: [-1.12, 0.87], ws: 0.98, ys: 0.28, exh: [0.5, 0.045] },
      hauba: { x0: 0.98, x1: 1.92, w: 0.8, bulge: 0.8, cells: 3 },
      maska: { x: 2.383, y0: 0.38, lean: 0, yc: 0.38, w: 1.1, h: 0.22, comb: 1.4, part: 'bumperF' },
      zmigavci: { front: { x: 2.383, y: 0.47, z: 0.68, w: 0.14, h: 0.03, part: 'bumperF' }, side: { x: 1.85, y: 0.62, z: 0.99, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.402, y: 0.5, z: 0.68, part: 'bumperR' }, mirror: { x: 0.7555, y: 0.92, z: 0.99, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.385, 0.38, 0.3], nose: [2.364, 0.64], intake: [2.385, 0.38, 1.1, 0.22], roof: [0.14, 0.6], pod: [2.36, 0.64, 0.86, 0.62], part: 'bumperF' },
      // (js/deli/zadaj.js) the lamps' outline, the four pipes' place (the silencer up against the floor), the lid on the short deck, the hooks, the mudflaps
      zadnje_luci: { x: -2.385, zc: 0.7, yc: 0.8, w: 0.14, h: 0.3, s: 0.84, shape: [[-0.13, -0.045], [-0.13, 0.045], [0.13, 0.045], [0.13, -0.045]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.402, y: 0.8, w: 0.55, part: 'trunk' } },
      auspuh: { x: -2.44, y: 0.26, z: 0.56, r: 0.045, len: 0.2, part: 'bumperR', drum: 0.262, pipe: 0.264 },
      prtljaznik: { x: [-2.16, -1.88], w: 0.74, part: 'trunk' },
      vlecne_kljuke: { f: [2.383, 0.36, -0.66], r: [-2.402, 0.42, 0.25] },
      lovilci_blata: { x: [0.9, -1.95], z: [0.68, 0.96], y: [0.36, 0.07], sill: [-1.1, 0.86, 0.28, 0.96], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (js/deli/streha.js) the short flat roof between the windscreen's top and the fastback's glass, the louvres on that glass
      streha: { x0: -0.82, x1: 0.13, xf: 0.13, xr: -0.8, back: -0.85, wr: 0.55 },
      stresna_zajemalka: { x: 0.09, z: 0, back: -0.79 },
      antena: { x: -0.75, z: 0.5, fin: [-0.72, 0], front: [0.05, 0.48], whip: -0.35 },
      zaluzije: { x0: -1.76, y0: 0.9925, x1: -1.0, y1: 1.1825, w: 0.55, part: 'body' },
      // (js/deli/bok.js) the mirrors, the doors (as drawn, hinged behind the gills), the calipers, the nuts
      ogledala: { x: 0.7, y: 0.92, z: 0.99, w: 0.11, h: 0.085, d: 0.15 },
      vrata: { x: [-0.85, 0.55], y: [0.41, 0.82], handle: [-0.75, 0.8, 0.985, 0.12, 0.022], win: [[-0.8, 0.06], [0.16, 0.06], [0.16, 0.92], [-0.8, 0.92]], frame: [-0.84, -0.81, 0.92, 1.0] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },
      // (js/deli/barve.js) the paint, the stripes and the stickers (bonnet, roof, tail deck, the sides beside the start number), the sun strip, the filler
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.29, 0.47], x: [[-2.16, -1.88], [-0.82, 0.14], [0.96, 2.22]] },
      nalepke: { side: [[-0.2, 0.5], [1.72, 1.94], [-2.25, -1.98]], y: [0.46, 0.72], hood: { x: [1.0, 1.9], z: [0.31, 0.6] }, roof: { x: [-0.8, -0.27] } },
      soncni_pas: { x: [0.2, 0.32] }, zamasek: { x: -1.3, y: 0.8, z: 0.976, r: 0.045 },
      celjusti: { r: [0.075, 0.15], a: [70, 125] },
      // (js/deli/skriti.js) on the engine's block (the air filter, the turbo, the chip), on the boot's floor (the battery), at the wheels
      filter_zraka: { x: 1.25, y: 0.6656, z: -0.25 }, akumulator: { x: -2.04, y: 0.32, z: 0.42 }, turbo: { x: 1.22, y: 0.6656, z: 0.1 }, cip: { x: 1.5, y: 0.6656, z: 0.25 },
      vzmeti: { in: 0.182, top: 0.72 }, amortizerji: { in: 0.182, top: 0.72 }, stabilizatorji: { in: 0.17, floor: 0.27 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.30 / -1.55). Seen from the chase
    // camera: the long bonnet and its louvres, the fastback, the lamp line across the tail, the four pipes
    look: {
      body: { len: 4.78, wid: 1.98, roofY: 1.3,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.4, 0.86, 0.3, 0.78, 0.76, 0.86, 0.02, 'b', 0.11],     // the tail's face: the lamp line, the diffuser under it
          [-2.32, 0.93, 0.29, 0.82, 0.84, 0.93, 0.03, 'b', 0.1],        // the ducktail's end
          [-1.85, 0.97, 0.28, 0.85, 0.78, 0.97, 0.03, 'gr', 0.1],       // the rear glass's foot (the fastback's long glass)
          [-0.85, 0.98, 0.28, 0.87, 0.6, 1.22, 0.05, 'r', 0.1],         // the roof's rear edge
          [-0.25, 0.98, 0.28, 0.87, 0.6, 1.25, 0.05, 'r', 0.1],         // the roof's top
          [0.18, 0.98, 0.28, 0.86, 0.62, 1.2, 0.05, 'gf', 0.1],         // the windscreen's top
          [0.92, 0.99, 0.29, 0.83, 0.84, 0.9, 0.05, 'b', 0.1],          // its base (the cowl: the long bonnet from here)
          [1.95, 0.99, 0.28, 0.77, 0.86, 0.82, 0.05, 'b', 0.09],        // the bonnet over the front wheels
          [2.26, 0.94, 0.25, 0.67, 0.8, 0.72, 0.03, 'b', 0.08],         // the nose's top
          [2.38, 0.86, 0.23, 0.57, 0.72, 0.62, 0.02, 'b', 0.07]],       // the nose's face: the lamps, the grille
        eye: { x: -0.5, y: 1.0 },
      },
      budget: { inner: 1900 }, budgetHi: { inner: 2300 },   // (the cabin and the engine bay: the inner block over a car's 800, as KOLIBRI's; drawn only once a door opens, a pane breaks or a part is off)
      wheels: { style: 'deep', w: 0.27, wR: 0.31, rim: [0.78, 0.79, 0.8], gap: 0.03 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], RED = [0.62, 0.04, 0.06];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the dark sills, the start number on the doors; the gill vents behind the front wheels (three dark slots)
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.4], [XA + 0.03, 0.4]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          K.number(-0.35, 0.6, sd * 0.985, 0.28, { dir: sd < 0 ? '-z' : 'z' });
          for (let i = 0; i < 3; i++) K.rect(0.62 + i * 0.09, 0.6, sd * 0.99, 0.04, 0.16, B, { dir: sd < 0 ? '-z' : 'z' });
        }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.75, 0.8, sd * 0.985, 0.12, 0.022, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // the handles (the garage's doors with their own: mounts.vrata)
        // the long bonnet: two rows of dark louvres (the garage's bonnet in their place: mounts.hauba)
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 1.2 + i * 0.13;
          DC.top([[x, sd * 0.3], [x + 0.07, sd * 0.3], [x + 0.07, sd * 0.5], [x, sd * 0.5]], DK, 0.004); } }));
        // the nose: the slim swept lamps (each a part of its own), the wide egg-crate grille low in the nose, the splitter
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.38, 0.6, sd * 0.68, 0.05, { shape: 'rect', w: 0.34, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        let lip = false;   // (the stock splitter drawn: no garage kit fitted, so the stock under-box of the tail too)
        K.part('bumperF', () => {
          K.deli('maska', () => K.grille(2.383, 0.38, 0, 1.1, 0.22, { slats: 5, frame: [0.7, 0.71, 0.73] }));   // (the garage's grille in the mouth: mounts.maska)
          K.deli('aero', () => { K.box(2.3, 0.15, 0, 0.28, 0.025, 1.9, 0, DK); lip = true; });   // (the garage's kit in its place: mounts.aero)
          K.deli('relijske_luci', () => {});   // (stock: none)
        }, { hinge: [[2.25, 0.3, -0.8], [2.25, 0.3, 0.8]] });
        K.deli('zmigavci', () => {});   // (stock: none)
        // the ducktail (the garage's wing in its place), the slim lamp line across the tail between the corners
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.18, 0.97, -2.42, 1.0, 0.025, -0.84, 0.84, P)));
        K.deli('zadnje_luci', () => { K.rect(-2.402, 0.8, 0, 1.06, 0.025, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.402, 0.8, sd * 0.74, 0.3, 0.07, B, { dir: '-x', part: tp }); K.tailLamp(-2.406, 0.8, sd * 0.74, 0.26, 0.045, { host: tp }); } });
        K.part('bumperR', () => {
          if (lip) K.box(-2.34, 0.15, 0, 0.14, 0.14, 1.4, 0, DK);
          K.deli('auspuh', () => { for (const z of [-0.62, -0.5, 0.5, 0.62]) K.exhaust(-2.44, 0.26, z, 0.045, 0.2); });   // (the garage's in their place: mounts.auspuh)
        }, { hinge: [[-2.3, 0.3, -0.8], [-2.3, 0.3, 0.8]] });
        K.part('trunk', () => K.deli('prtljaznik', () => {}));   // (stock: none; the garage's lid on the short deck)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });   // (stock: none; the garage's on the roof and the rear glass)
        for (const id of ['vlecne_kljuke', 'lovilci_blata', 'crte', 'nalepke', 'celjusti', 'zamasek', 'soncni_pas']) K.deli(id, () => {});   // (stock: none)
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.7, 0.92, sd * 0.99, { col: P }); });   // (the garage's in their place: mounts.ogledala)
        K.hinge('hood', [0.92, 0.9, -0.6], [0.92, 0.9, 0.6]);
        K.hinge('trunk', [-1.85, 0.97, -0.6], [-1.85, 0.97, 0.6]);
        K.hinge('doorL', [0.55, 0.42, -0.97], [0.55, 0.84, -0.97]); K.hinge('doorR', [0.55, 0.42, 0.97], [0.55, 0.84, 0.97]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a grand tourer's cabin for two: tan leather
        //      over black, five small dials over the high console, a wood-rimmed wheel, the luggage deck with its straps under the long glass ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], TAN = [0.5, 0.29, 0.14], TAN2 = [0.38, 0.21, 0.1];
          const CARP = [0.08, 0.078, 0.075], BLK = [0.04, 0.04, 0.045], CHR = [0.62, 0.63, 0.66], WOOD = [0.36, 0.17, 0.07], WH = [0.92, 0.92, 0.88], BK = [-1, 0, 0], UP = [0, 1, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (its corners turned so that it faces out)
            const n = (u[1] * v[2] - u[2] * v[1]) * out[0] + (u[2] * v[0] - u[0] * v[2]) * out[1] + (u[0] * v[1] - u[1] * v[0]) * out[2]; K.face(n < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor, the high tunnel between the seats with its leather lid
          face([[-0.98, 0.325, 0.82], [0.78, 0.325, 0.82], [0.78, 0.325, -0.82], [-0.98, 0.325, -0.82]], CARP, UP, IN);
          K.box(-0.12, 0.32, 0, 1.2, 0.2, 0.26, 0, CARP, PL2, true, IN);
          K.box(-0.5, 0.52, 0, 0.4, 0.05, 0.22, 0, TAN2, TAN, true, IN);
          // the dashboard: one skin across, its face falling to the knees, a tan band along it; the binnacle over the two big dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), five small ones in the middle turned to him, the glovebox's lid
          const prof = (z) => [[0.75, 0.755], [0.66, 0.77], [0.51, 0.745], [0.46, 0.665], [0.48, 0.555], [0.65, 0.5], [0.75, 0.51]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 3 ? TAN2 : e === 2 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.4;
          K.box(0.6, 0.755, 0, 0.3, 0.025, 1.6, 0, PL, PL, true, IN);
          face([[0.448, 0.575, DZ - 0.19], [0.448, 0.575, DZ + 0.19], [0.448, 0.775, DZ + 0.19], [0.448, 0.775, DZ - 0.19]], PL, BK, IN);
          for (const dz of [-0.085, 0.085]) { const z = DZ + dz, r = 0.06, y = 0.703;
            K.discX(0.445, y, z, r + 0.008, 12, CHR, -1, IN); K.discX(0.442, y, z, r, 12, BLK, -1, IN);
            for (let i = 0; i < 7; i++) { const a = Math.PI * (1.25 - i * 0.25), c = Math.cos(a), sn = Math.sin(a), q = r * 0.72, t = r * 0.94;
              face([[0.439, y + sn * q - c * 0.003, z + c * q + sn * 0.003], [0.439, y + sn * q + c * 0.003, z + c * q - sn * 0.003], [0.439, y + sn * t, z + c * t]], i > 5 ? [0.85, 0.12, 0.08] : WH, BK, IN); }
            face([[0.437, y - 0.004, z - 0.004], [0.437, y - 0.004, z + 0.004], [0.437, y + 0.046, z + (dz < 0 ? -0.026 : 0.014)]], [0.95, 0.5, 0.1], BK, IN); }
          // the middle: its panel down to the tunnel, the three small dials in a row, two under them; the radio with its lit display, the knobs
          K.box(0.55, 0.395, 0, 0.24, 0.34, 0.3, 0, PL2, PL, true, IN);
          for (const [y, zs] of [[0.69, [-0.095, 0, 0.095]], [0.605, [-0.05, 0.05]]]) for (const z of zs) { K.discX(0.427, y, z, 0.036, 8, CHR, -1, IN); K.discX(0.424, y, z, 0.03, 8, BLK, -1, IN);
            face([[0.421, y - 0.014, z - 0.004], [0.421, y - 0.014, z + 0.004], [0.421, y + 0.02, z + 0.012]], WH, BK, IN); }
          face([[0.427, 0.505, -0.1], [0.427, 0.505, 0.1], [0.427, 0.55, 0.1], [0.427, 0.55, -0.1]], BLK, BK, IN);
          face([[0.424, 0.517, -0.055], [0.424, 0.517, 0.055], [0.424, 0.538, 0.055], [0.424, 0.538, -0.055]], [0.95, 0.55, 0.12], BK, IN);
          for (const z of [-0.08, 0.08]) K.discX(0.424, 0.527, z, 0.012, 6, CHR, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.452, 0.695, sd * 0.72, 0.045, 8, CHR, -1, IN); K.discX(0.449, 0.695, sd * 0.72, 0.036, 8, BLK, -1, IN); }   // (the vents at the ends)
          face([[0.46, 0.565, 0.2], [0.46, 0.565, 0.62], [0.452, 0.655, 0.62], [0.452, 0.655, 0.2]], TAN, BK, IN);
          face([[0.448, 0.63, 0.38], [0.448, 0.63, 0.44], [0.446, 0.642, 0.44], [0.446, 0.642, 0.38]], CHR, BK, IN);
          // the steering wheel: a round wooden rim (a skin round the column's axis, its face tilted back), three metal spokes, the hub, the column
          { const C = [0.2, 0.655, DZ], ax = [0.8, -0.6], R = 0.16, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, WOOD, null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0), at(a, R - rr, 0), 0.011, CHR, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.042, PL, inn({ n: 8, capB: PL3 }));
            K.cyl(at(0, 0, 0.02), [0.48, 0.5, DZ], 0.028, PL, inn({ n: 6 })); }
          // the two seats: tan buckets with darker bolsters, the high backs in one with their headrests; the belts across. The backs' plates
          // are the old K.seat's to the millimetre, the dash's lid the old dash's top, the doors' cards under 0.78 m: the roof caves in as far as what stands under it lets it (the roof field, the same at every point as before)
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.5, tl = 0.22, bh = 0.68, bx = (t) => x0 - 0.2 - Math.sin(tl) * bh * t, by = (t) => 0.38 + Math.cos(tl) * bh * t;
            K.box(x0, 0.33, z, 0.5, 0.11, 0.42, 0, TAN2, TAN, true, IN);
            for (const s2 of [-1, 1]) K.box(x0, 0.39, z + s2 * 0.215, 0.48, 0.1, 0.07, 0, TAN2, TAN2, true, IN);
            K.plate([[bx(0), by(0), z - 0.25], [bx(1), by(1), z - 0.22], [bx(1), by(1), z + 0.22], [bx(0), by(0), z + 0.25]], 0.1, TAN2, IN);
            for (const [t0, t1, w0, w1] of [[0.1, 0.72, 0.17, 0.15], [0.77, 0.96, 0.15, 0.13]]) face([[bx(t0) + 0.056, by(t0), z - w0], [bx(t0) + 0.056, by(t0), z + w0], [bx(t1) + 0.056, by(t1), z + w1], [bx(t1) + 0.056, by(t1), z - w1]], TAN, [1, 0.2, 0], IN);
            for (const s2 of [-1, 1]) K.plate([[bx(0.1) + 0.11, by(0.1), z + s2 * 0.21], [bx(0.1), by(0.1), z + s2 * 0.21], [bx(0.72), by(0.72), z + s2 * 0.2], [bx(0.72) + 0.09, by(0.72), z + s2 * 0.2]], 0.065, TAN2, IN);
            K.bar([bx(0.72) + 0.07, by(0.74), z + sd * 0.16], [x0 - 0.02, 0.47, z - sd * 0.16], 0.012, [0.3, 0.3, 0.32], inn({ n: 3 })); }
          // behind them: the step up to the luggage deck, its two leather straps with their buckles
          K.box(-1.36, 0.32, 0, 0.76, 0.26, 1.06, 0, CARP, [0.11, 0.105, 0.1], true, IN);
          for (const z of [-0.3, 0.3]) { face([[-1.72, 0.585, z - 0.025], [-0.99, 0.585, z - 0.025], [-0.99, 0.585, z + 0.025], [-1.72, 0.585, z + 0.025]], TAN, UP, IN);
            face([[-1.3, 0.59, z - 0.035], [-1.22, 0.59, z - 0.035], [-1.22, 0.59, z + 0.035], [-1.3, 0.59, z + 0.035]], CHR, UP, IN); }
          // the console: the gear lever (its gaiter, the wooden knob), the hand brake
          K.cyl([0.06, 0.52, 0], [0.06, 0.575, 0], 0.055, TAN2, inn({ n: 6, r2: 0.018 }));
          K.bar([0.06, 0.56, 0], [0.03, 0.69, 0], 0.008, CHR, inn());
          K.box(0.028, 0.685, 0, 0.042, 0.042, 0.042, 0, WOOD, WOOD, true, IN);
          K.bar([-0.06, 0.52, 0.07], [-0.27, 0.65, 0.07], 0.013, CHR, inn()); K.bar([-0.21, 0.613, 0.07], [-0.3, 0.669, 0.07], 0.018, BLK, inn({ n: 6 }));
          // the pedals (no interior mirror: hanging from the roof it held KOLIBRI's roof up, crash.test.mjs's roof field)
          for (const dz of [-0.11, 0, 0.11]) face([[0.66, 0.36, DZ + dz - 0.032], [0.66, 0.36, DZ + dz + 0.032], [0.69, 0.45, DZ + dz + 0.032], [0.69, 0.45, DZ + dz - 0.032]], CHR, [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a tan insert, the arm rest, the handle, the speaker, the pull
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.9, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', q = (e) => Object.assign({ dir }, oo, e);
            K.rect(0.13, 0.61, z, 0.72, 0.34, PL, q());
            K.rect(0.12, 0.67, z - sd * 0.003, 0.64, 0.13, TAN, q());
            K.box(0.02, 0.53, z - sd * 0.01, 0.44, 0.05, 0.02, 0, TAN2, TAN, true, oo);
            K.rect(0.2, 0.72, z - sd * 0.006, 0.1, 0.028, CHR, q());
            K.rect(0.36, 0.51, z - sd * 0.003, 0.14, 0.13, BLK, q());
            K.bar([-0.16, 0.67, z - sd * 0.004], [-0.08, 0.63, z - sd * 0.02], 0.009, CHR, { n: 3, inner: true, host });
            for (const [y, h, col, d] of [[0.61, 0.34, PL, 0], [0.67, 0.13, TAN, 0.003]]) K.rect(-0.59, y, z - sd * d, h > 0.2 ? 0.64 : 0.6, h, col, Object.assign({ dir }, IN)); } }   // (behind the door: the body's side, trimmed alike)
        // ---- under the bonnet (the inner block: seen once the bonnet opens or is off): a long V12 behind the front axle, breathing freely: two
        //      banks of six under black cam covers, the plenum between them with twelve runners, six pipes a side into a collector and back
        //      under the floor, the radiator with its two fans in the nose, the servo on the bulkhead; the battery in the boot ----
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({}, IN, x), ALU = [0.6, 0.61, 0.63], ALU2 = [0.4, 0.41, 0.43], CRK = [0.13, 0.13, 0.14], PNL = [0.16, 0.16, 0.17];
          const EX = [0.44, 0.32, 0.24], RUB = [0.07, 0.07, 0.075], WHT = [0.82, 0.84, 0.8], RED = [0.7, 0.1, 0.08], BLU = [0.2, 0.4, 0.75], YEL = [0.85, 0.7, 0.1], CYL = [0, 1, 2, 3, 4, 5].map(i => 1.2 + i * 0.14);
          K.engine(1.55, 0.32, 0, { l: 0.95, w: 0.66, h: 0.48, col: ALU2, cover: ALU });   // (the block; its cover the plenum between the banks)
          for (const sd of [-1, 1]) {
            K.box(1.55, 0.6656, sd * 0.265, 0.86, 0.035, 0.11, 0, CRK, CRK, true, IN);   // a bank's cam cover
            for (const x of CYL) { K.bar([x, 0.735, sd * 0.16], [x, 0.695, sd * 0.25], 0.022, ALU, inn({ n: 3 }));   // the runner from the plenum
              K.bar([x, 0.6, sd * 0.32], [x - 0.04, 0.47, sd * 0.4], 0.02, EX, inn({ n: 3 })); }   // the pipe out of the head
            K.bar([1.92, 0.46, sd * 0.405], [1.1, 0.45, sd * 0.405], 0.035, EX, inn({ n: 5 }));   // the collector along the block
            K.bar([1.1, 0.45, sd * 0.405], [0.86, 0.27, sd * 0.39], 0.032, EX, inn({ n: 5 }));   // down past the bulkhead
            K.bar([0.86, 0.27, sd * 0.39], [-1.9, 0.262, sd * 0.39], 0.028, EX, inn({ n: 4 }));   // and back under the floor
            K.rect(1.5, 0.51, sd * 0.56, 1.1, 0.38, PNL, inn({ dir: sd > 0 ? '-z' : 'z' }));   // the inner wing
            K.box(1.3, 0.69, sd * 0.66, 0.5, 0.012, 0.2, 0, PNL, PNL, true, IN);   // the shelf over the wheel
            K.cyl([1.3, 0.7, sd * 0.66], [1.3, 0.728, sd * 0.66], 0.07, ALU2, inn({ n: 6, capA: null }));   // the strut's top
          }
          K.cyl([1.85, 0.7, 0.265], [1.85, 0.725, 0.265], 0.03, RUB, inn({ n: 6, capA: null }));   // the oil filler
          K.rect(0.94, 0.58, 0, 1.5, 0.5, PNL, inn({ dir: 'x' }));   // the bulkhead
          K.cyl([0.945, 0.7, -0.42], [1.06, 0.7, -0.42], 0.085, CRK, inn({ n: 8, capA: null }));   // the brake servo, its cylinder and its reservoir
          K.bar([1.06, 0.7, -0.42], [1.16, 0.7, -0.42], 0.025, ALU, inn({ n: 4 }));
          K.box(1.11, 0.72, -0.42, 0.07, 0.055, 0.06, 0, WHT, CRK, true, IN);
          K.bar([0.96, 0.77, -0.3], [0.96, 0.77, 0.46], 0.012, RUB, inn({ n: 3 }));   // the loom along the bulkhead
          K.box(2.2, 0.3, 0, 0.05, 0.36, 0.9, 0, ALU2, CRK, false, IN);   // the radiator, its two fans, the panel over it
          for (const sd of [-1, 1]) K.discX(2.172, 0.48, sd * 0.215, 0.15, 8, CRK, -1, IN);
          K.box(2.27, 0.66, 0, 0.04, 0.025, 1.2, 0, PNL, PNL, true, IN);
          K.bar([2.18, 0.62, 0.3], [2.02, 0.62, 0.12], 0.022, RUB, inn({ n: 4 }));   // the hoses: the top one, the bottom one
          K.bar([2.18, 0.36, -0.3], [2.02, 0.4, -0.15], 0.022, RUB, inn({ n: 4 }));
          K.box(1.95, 0.5, 0.48, 0.14, 0.14, 0.12, 0, WHT, WHT, false, IN);   // the coolant's header tank and the hose to the radiator
          K.cyl([1.95, 0.64, 0.48], [1.95, 0.66, 0.48], 0.025, CRK, inn({ n: 5, capA: null }));
          K.bar([2.0, 0.6, 0.44], [2.18, 0.64, 0.36], 0.012, RUB, inn({ n: 3 }));
          K.box(1.95, 0.46, -0.5, 0.12, 0.17, 0.12, 0, WHT, WHT, false, IN);   // the washer bottle
          K.cyl([1.95, 0.63, -0.5], [1.95, 0.648, -0.5], 0.022, BLU, inn({ n: 5, capA: null }));
          K.deli('filter_zraka', () => { K.box(1.25, 0.6656, -0.25, 0.22, 0.06, 0.18, 0, CRK, CRK, true, IN);   // the air box on its bank and the trunk from the nose
            K.bar([1.36, 0.7, -0.3], [2.14, 0.6, -0.4], 0.035, RUB, inn({ n: 5 })); });
          K.deli('cip', () => K.box(0.975, 0.62, 0.4, 0.05, 0.1, 0.15, 0, ALU2, ALU2, false, IN));   // the engine's control box on the bulkhead
          K.deli('akumulator', () => { K.box(-2.04, 0.32, 0.42, 0.2, 0.17, 0.14, 0, CRK, PNL, true, IN);   // in the boot, over the driven wheels
            K.bar([-2.1, 0.49, 0.42], [-2.1, 0.505, 0.42], 0.012, RED, inn({ n: 3 })); K.bar([-1.98, 0.49, 0.42], [-1.98, 0.505, 0.42], 0.012, CRK, inn({ n: 3 }));
            K.bar([-2.1, 0.5, 0.42], [-1.8, 0.34, 0.5], 0.008, RED, inn({ n: 3 })); });
          K.deli('turbo', () => {});   // (stock: none: it breathes freely)
          if (K.hi) {   // the player's car: the small things
            for (const sd of [-1, 1]) {
              K.box(1.55, 0.7006, sd * 0.265, 0.8, 0.006, 0.018, 0, ALU, ALU, true, IN);   // the cover's bright rib
              K.cyl([1.97, 0.69, sd * 0.13], [2.06, 0.69, sd * 0.13], 0.042, CRK, inn({ n: 6 }));   // a bank's distributor and its six leads
              K.bar([2.0, 0.745, sd * 0.2], [1.2, 0.752, sd * 0.215], 0.009, RUB, inn({ n: 3 }));
              for (const x of CYL) K.bar([x, 0.7, sd * 0.3], [x + 0.05, 0.752, sd * 0.215], 0.006, RED, inn({ n: 3 }));
              K.bar([0.95, 0.6, sd * 0.1], [1.08, 0.62, sd * 0.1], 0.012, RUB, inn({ n: 3 }));   // the heater's hoses
              K.discX(2.26, 0.34, sd * 0.3, 0.05, 6, CRK, 1, IN);   // the horns ahead of the radiator
            }
            K.cyl([2.03, 0.44, 0.24], [2.13, 0.44, 0.24], 0.055, ALU, inn({ n: 8 }));   // the alternator, the pulleys, the belt
            K.discX(2.04, 0.4, 0, 0.08, 8, CRK, 1, IN); K.discX(2.14, 0.44, 0.24, 0.035, 6, CRK, 1, IN);
            K.bar([2.045, 0.47, 0.03], [2.135, 0.475, 0.24], 0.006, RUB, inn({ n: 3 })); K.bar([2.045, 0.33, 0.03], [2.135, 0.405, 0.24], 0.006, RUB, inn({ n: 3 }));
            K.bar([1.12, 0.76, -0.2], [1.12, 0.76, 0.2], 0.007, ALU, inn({ n: 3 }));   // the throttles' rod
            K.bar([1.6, 0.55, 0.34], [1.64, 0.71, 0.36], 0.005, ALU, inn({ n: 3 })); K.bar([1.63, 0.71, 0.36], [1.66, 0.71, 0.36], 0.008, YEL, inn({ n: 3 }));   // the dipstick
            K.cyl([1.3, 0.38, 0.33], [1.3, 0.38, 0.41], 0.04, BLU, inn({ n: 6 }));   // the oil filter
            K.box(0.975, 0.64, 0.14, 0.05, 0.08, 0.16, 0, CRK, CRK, false, IN);   // the fuses, two relays, the wiper's motor
            for (const z of [0.61, 0.67]) K.box(0.97, 0.7, z, 0.035, 0.04, 0.035, 0, RUB, RUB, false, IN);
            K.box(0.975, 0.73, -0.12, 0.06, 0.05, 0.1, 0, ALU2, ALU2, false, IN); K.cyl([0.975, 0.755, -0.07], [0.975, 0.755, 0.0], 0.022, CRK, inn({ n: 5 }));
            K.bar([0.95, 0.52, -0.32], [1.38, 0.36, -0.36], 0.012, ALU2, inn({ n: 3 }));   // the steering's shaft
            K.bar([1.16, 0.69, -0.42], [1.3, 0.6, -0.55], 0.005, ALU, inn({ n: 3 })); K.bar([1.16, 0.69, -0.4], [1.2, 0.5, 0.52], 0.005, ALU, inn({ n: 3 }));   // the brake pipes
            K.cyl([2.2, 0.66, 0.3], [2.2, 0.675, 0.3], 0.025, ALU, inn({ n: 6, capA: null }));   // the radiator's cap, its ribs, the bonnet's catch
            for (let i = -2; i <= 2; i++) K.rect(2.226, 0.48, i * 0.17, 0.012, 0.34, ALU, inn({ dir: 'x' }));
            K.box(2.27, 0.685, 0, 0.04, 0.02, 0.06, 0, ALU, ALU, true, IN);
          } }
        for (const id of ['vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts, stock: none)
      },
    },
  });
})();
