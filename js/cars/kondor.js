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
      antena: { x: -0.75, z: 0.5, fin: [-0.72, -0.34], side: true, front: [0.05, 0.48], whip: -0.35 },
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
        for (const sd of [-1, 1]) K.seat(-0.5, 0.4, sd * 0.4, { w: 0.5, back: 0.68 });
        K.box(0.6, 0.58, 0, 0.3, 0.2, 1.6, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.55, 0.32, 0, { l: 0.95, w: 0.66, h: 0.48 });
        for (const id of ['filter_zraka', 'akumulator', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts, stock: none)
      },
    },
  });
})();
